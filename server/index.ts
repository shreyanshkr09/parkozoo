import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { store } from './store.js';
import { GATES, PARK_ZONES } from './seedData.js';
import { PRESET_QUERIES, runLakehouseQuery } from './sqlEngine.js';
import { getTableRows, rowsToCsv, rowsToParquetBuffer } from './parquetWriter.js';
import { probeConnectors } from './connectors.js';
import {
  HttpError,
  parseCsvRows,
  validateBookingInput,
  validateGateId,
  validateSlotId,
  validateZoneQuery,
} from './validation.js';
import type { WriterMode } from './types.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Security headers & core middleware
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Lightweight API request logger
app.use('/api', (req, res, next) => {
  const start = performance.now();
  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
    }
  });
  next();
});

// Lightweight in-memory rate limiter for write endpoints (120 req/min/IP)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const key = req.ip || 'local';
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  entry.count += 1;
  if (entry.count > 120) {
    res.status(429).json({ error: 'Too many write requests. Please slow down.' });
    return;
  }
  next();
});

// Health & connector probe
app.get('/api/health', async (_req, res) => {
  const connectors = await probeConnectors();
  res.json({
    ok: true,
    service: 'gateflow-olake-api',
    mode: connectors.mode,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/connectors', async (_req, res) => {
  const connectors = await probeConnectors();
  res.json(connectors);
});

// Static reference data
app.get('/api/parks', (_req, res) => {
  res.json({ zones: PARK_ZONES, gates: GATES });
});

// Smart entry time slots for a zone/date
app.get('/api/slots', (req, res, next) => {
  try {
    const zoneId = validateZoneQuery(req.query.zone);
    const date = req.query.date ? String(req.query.date) : undefined;
    res.json({ slots: store.getSlots(zoneId, date) });
  } catch (err) {
    next(err);
  }
});

// Live operations metrics & gate recommendations
app.get('/api/metrics', (_req, res) => {
  res.json(store.getDashboardMetrics());
});

// Bookings CRUD: list/search, get, create, reschedule, cancel
app.get('/api/bookings', (req, res) => {
  const result = store.searchBookings({
    q: req.query.q ? String(req.query.q) : undefined,
    status: req.query.status ? String(req.query.status) : undefined,
    zone: req.query.zone ? String(req.query.zone) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : 40,
  });
  res.json(result);
});

app.get('/api/bookings/:id', (req, res, next) => {
  const booking = store.getState().bookings.find(
    (b) => b.booking_id.toUpperCase() === req.params.id.toUpperCase()
  );
  if (!booking) {
    next(new HttpError(404, `Booking '${req.params.id}' not found.`));
    return;
  }
  res.json({ booking });
});

app.post('/api/bookings', (req, res, next) => {
  try {
    const validated = validateBookingInput(req.body ?? {});
    const booking = store.createBooking(validated);
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/bookings/:id', (req, res, next) => {
  try {
    const entrySlot = validateSlotId(req.body?.entry_slot);
    const bookingDate = req.body?.booking_date ? String(req.body.booking_date) : undefined;
    const booking = store.rescheduleBooking(req.params.id, {
      entry_slot: entrySlot,
      booking_date: bookingDate,
    });
    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/bookings/:id', (req, res, next) => {
  try {
    const result = store.cancelBooking(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Gate QR Scanner
app.post('/api/gate/scan', (req, res, next) => {
  try {
    const code = String(req.body?.code || '').trim();
    if (!code) {
      throw new HttpError(400, 'QR code or Booking ID is required.');
    }
    const gateId = validateGateId(req.body?.gate_id);
    const result = store.scanGateTicket({ code, gate_id: gateId });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/gate/scans', (_req, res) => {
  res.json({ scans: store.getState().scans.slice(0, 40) });
});

// Rush-hour / rebalance simulator
app.post('/api/simulator/burst', (req, res) => {
  const raw = String(req.body?.intensity || 'rush');
  const intensity = raw === 'normal' || raw === 'rebalance' ? raw : 'rush';
  const result = store.simulateBurst(intensity);
  res.json({ ...result, metrics: store.getDashboardMetrics() });
});

// Reset demo state
app.post('/api/reset', (_req, res) => {
  store.resetDemo();
  res.json({ ok: true, metrics: store.getDashboardMetrics() });
});

// OLake Pipeline Studio status
app.get('/api/pipeline/status', async (_req, res) => {
  const s = store.getState();
  const connectors = await probeConnectors();
  const kafkaLag = {
    ticket_bookings: s.kafkaOffsets.ticket_bookings - s.committedOffsets.ticket_bookings,
    gate_entry_scans: s.kafkaOffsets.gate_entry_scans - s.committedOffsets.gate_entry_scans,
    queue_telemetry: s.kafkaOffsets.queue_telemetry - s.committedOffsets.queue_telemetry,
  };
  res.json({
    writerMode: s.writerMode,
    lastSyncAt: s.lastSyncAt,
    connectors,
    kafkaOffsets: s.kafkaOffsets,
    committedOffsets: s.committedOffsets,
    kafkaLag,
    totalLag: kafkaLag.ticket_bookings + kafkaLag.gate_entry_scans + kafkaLag.queue_telemetry,
    kafkaEvents: s.kafkaLog.slice(0, 40),
    s3Files: s.s3Files,
    snapshots: s.snapshots,
    syncLogs: s.syncLogs.slice(0, 50),
    tableCounts: {
      ticket_bookings: s.bookings.length,
      gate_entry_scans: s.scans.length,
      queue_telemetry: s.telemetry.length,
      historical_footfall: s.historicalFootfall.length,
    },
    presetQueries: PRESET_QUERIES,
  });
});

// Switch writer (ICEBERG / PARQUET)
app.post('/api/pipeline/writer', (req, res) => {
  const mode: WriterMode = req.body?.writerMode === 'PARQUET' ? 'PARQUET' : 'ICEBERG';
  store.setWriterMode(mode);
  res.json({ ok: true, writerMode: mode });
});

// Trigger OLake sync (Kafka + S3 -> Iceberg or Parquet)
app.post('/api/pipeline/sync', (req, res) => {
  const mode = req.body?.writerMode as WriterMode | undefined;
  const snapshot = store.triggerSync(mode);
  res.json({ snapshot, writerMode: store.getState().writerMode });
});

// Inspect specific Iceberg snapshot + parent delta
app.get('/api/pipeline/snapshots/:id', (req, res, next) => {
  try {
    res.json(store.getSnapshotById(req.params.id));
  } catch (err) {
    next(err);
  }
});

// Stage synthetic S3 batch file
app.post('/api/pipeline/s3/upload', (req, res) => {
  const file = store.uploadS3Batch({
    name: req.body?.name ? String(req.body.name).replace(/[^a-zA-Z0-9_-]/g, '_') : undefined,
    rows: Number(req.body?.rows || 12),
    format: (req.body?.format || 'PARQUET') as 'PARQUET' | 'JSON' | 'CSV',
  });
  res.status(201).json({ file });
});

// Ingest REAL CSV or JSON data into S3 raw batch buffer
app.post('/api/pipeline/s3/upload-raw', (req, res, next) => {
  try {
    const fileName = String(req.body?.fileName || 'uploaded_footfall');
    const format = String(req.body?.format || 'CSV').toUpperCase() === 'JSON' ? 'JSON' : 'CSV';
    const content = req.body?.content;

    let rows: Record<string, unknown>[] = [];
    if (format === 'CSV') {
      if (typeof content !== 'string' || !content.trim()) {
        throw new HttpError(400, 'CSV upload requires a non-empty string in `content`.');
      }
      rows = parseCsvRows(content);
    } else if (Array.isArray(content)) {
      rows = content as Record<string, unknown>[];
    } else if (typeof content === 'string') {
      const parsed = JSON.parse(content);
      rows = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      throw new HttpError(400, 'JSON upload requires an array or JSON string in `content`.');
    }

    if (rows.length === 0) {
      throw new HttpError(400, 'Uploaded file contains zero rows.');
    }

    const file = store.ingestRawS3Rows({ fileName, format, rows });
    res.status(201).json({ file });
  } catch (err) {
    if (err instanceof SyntaxError) {
      next(new HttpError(400, `Malformed JSON payload: ${err.message}`));
      return;
    }
    next(err);
  }
});

// Analytical SQL query over synced Iceberg/Parquet snapshot
app.post('/api/pipeline/query', (req, res) => {
  const sql = String(req.body?.sql || PRESET_QUERIES[0].sql);
  const presetId = req.body?.presetId ? String(req.body.presetId) : undefined;
  const result = runLakehouseQuery(store.getState(), sql, presetId);
  res.json(result);
});

// Preview table rows
app.get('/api/pipeline/table/:table', (req, res, next) => {
  const allowed = new Set([
    'ticket_bookings',
    'gate_entry_scans',
    'queue_telemetry',
    'historical_footfall',
  ]);
  if (!allowed.has(req.params.table)) {
    next(new HttpError(404, `Unknown lakehouse table '${req.params.table}'.`));
    return;
  }
  const rows = getTableRows(store.getState(), req.params.table);
  res.json({ table: req.params.table, totalRows: rows.length, rows: rows.slice(0, 50) });
});

// Export real binary Parquet, CSV, or JSON from any lakehouse table
app.get('/api/pipeline/export/:table', (req, res, next) => {
  const table = req.params.table;
  const format = String(req.query.format || 'parquet').toLowerCase();
  const rows = getTableRows(store.getState(), table);
  if (rows.length === 0) {
    next(new HttpError(404, `Table '${table}' has no rows or does not exist.`));
    return;
  }

  if (format === 'parquet') {
    const buf = rowsToParquetBuffer(rows);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${table}.parquet"`);
    res.send(buf);
    return;
  }
  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${table}.csv"`);
    res.send(rowsToCsv(rows));
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${table}.json"`);
  res.send(JSON.stringify(rows, null, 2));
});

// Return production OLake JSON configs & DuckDB SQL
app.get('/api/pipeline/configs', (_req, res) => {
  const root = process.cwd();
  const readSafe = (rel: string) => {
    const p = path.join(root, rel);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : '';
  };

  res.json({
    files: [
      {
        id: 'kafka-source',
        label: 'olake/kafka/source.json',
        description: 'OLake Go Kafka source connector (KRaft / PLAINTEXT or SASL)',
        content: readSafe('olake/kafka/source.json'),
      },
      {
        id: 'kafka-streams',
        label: 'olake/kafka/selected_streams.json',
        description: 'strict_cdc stream catalog with dedup upsert keys & partitioning',
        content: readSafe('olake/kafka/selected_streams.json'),
      },
      {
        id: 's3-source',
        label: 'olake/s3/source.json',
        description: 'OLake Go S3/MinIO Parquet source with streaming range requests',
        content: readSafe('olake/s3/source.json'),
      },
      {
        id: 'dest-iceberg',
        label: 'olake/destinations/iceberg-rest.json',
        description: 'Apache Iceberg REST catalog destination backed by S3/MinIO',
        content: readSafe('olake/destinations/iceberg-rest.json'),
      },
      {
        id: 'dest-parquet',
        label: 'olake/destinations/parquet-s3.json',
        description: 'Direct columnar Parquet destination on S3/MinIO',
        content: readSafe('olake/destinations/parquet-s3.json'),
      },
      {
        id: 'duckdb-sql',
        label: 'olake/verify_iceberg.sql',
        description: 'DuckDB queries to inspect synced Apache Iceberg tables',
        content: readSafe('olake/verify_iceberg.sql'),
      },
    ],
  });
});

// Unknown API routes -> clean JSON 404
app.use('/api', (req, _res, next) => {
  next(new HttpError(404, `API endpoint not found: ${req.method} ${req.originalUrl}`));
});

// Serve production frontend if built
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Structured JSON error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  console.error('[API ERROR]', err);
  res.status(500).json({ error: message });
});

const server = app.listen(PORT, () => {
  console.log(`GateFlow OLake API running at http://localhost:${PORT}`);
});

// Graceful shutdown
function shutdown(signal: string) {
  console.log(`\nReceived ${signal}, shutting down GateFlow API cleanly...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
