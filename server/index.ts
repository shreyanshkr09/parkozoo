import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { store } from './store.js';
import { GATES, PARK_ZONES } from './seedData.js';
import { PRESET_QUERIES, runLakehouseQuery } from './sqlEngine.js';
import { getTableRows, rowsToCsv, rowsToParquetBuffer } from './parquetWriter.js';
import type { GateId, ParkZoneId, WriterMode } from './types.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'gateflow-olake-api', timestamp: new Date().toISOString() });
});

// Static reference data
app.get('/api/parks', (_req, res) => {
  res.json({
    zones: PARK_ZONES,
    gates: GATES,
  });
});

// Smart entry time slots for a zone/date
app.get('/api/slots', (req, res) => {
  const zoneId = String(req.query.zone || 'jn-zoo') as ParkZoneId;
  const date = req.query.date ? String(req.query.date) : undefined;
  res.json({ slots: store.getSlots(zoneId, date) });
});

// Live operations metrics & gate recommendations
app.get('/api/metrics', (_req, res) => {
  res.json(store.getDashboardMetrics());
});

// Bookings list & create
app.get('/api/bookings', (req, res) => {
  const limit = Number(req.query.limit) || 40;
  const bookings = store.getState().bookings.slice(0, limit);
  res.json({ bookings });
});

app.get('/api/bookings/:id', (req, res) => {
  const booking = store.getState().bookings.find(
    (b) => b.booking_id.toUpperCase() === req.params.id.toUpperCase()
  );
  if (!booking) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  res.json({ booking });
});

app.post('/api/bookings', (req, res) => {
  try {
    const booking = store.createBooking({
      visitor_name: String(req.body.visitor_name || ''),
      visitor_email: String(req.body.visitor_email || ''),
      park_zone: (req.body.park_zone || 'jn-zoo') as ParkZoneId,
      booking_date: req.body.booking_date ? String(req.body.booking_date) : undefined,
      entry_slot: String(req.body.entry_slot || '10:00-11:00'),
      adult_count: Number(req.body.adult_count ?? 1),
      child_count: Number(req.body.child_count ?? 0),
      senior_count: Number(req.body.senior_count ?? 0),
      selected_rides: Array.isArray(req.body.selected_rides)
        ? req.body.selected_rides.map(String)
        : [],
      fast_lane: Boolean(req.body.fast_lane),
      gate_id: req.body.gate_id ? (String(req.body.gate_id) as GateId) : undefined,
    });
    res.status(201).json({ booking });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Gate QR Scanner
app.post('/api/gate/scan', (req, res) => {
  const code = String(req.body.code || '');
  const gateId = (req.body.gate_id || 'citypark-north') as GateId;
  if (!code.trim()) {
    res.status(400).json({ error: 'QR code or Booking ID is required' });
    return;
  }
  const result = store.scanGateTicket({ code, gate_id: gateId });
  res.json(result);
});

app.get('/api/gate/scans', (_req, res) => {
  res.json({ scans: store.getState().scans.slice(0, 40) });
});

// Rush-hour / rebalance simulator
app.post('/api/simulator/burst', (req, res) => {
  const intensity = (req.body.intensity || 'rush') as 'normal' | 'rush' | 'rebalance';
  const result = store.simulateBurst(intensity);
  res.json({
    ...result,
    metrics: store.getDashboardMetrics(),
  });
});

// Reset demo state
app.post('/api/reset', (_req, res) => {
  store.resetDemo();
  res.json({ ok: true, metrics: store.getDashboardMetrics() });
});

// OLake Pipeline Studio status
app.get('/api/pipeline/status', (_req, res) => {
  const s = store.getState();
  const kafkaLag = {
    ticket_bookings: s.kafkaOffsets.ticket_bookings - s.committedOffsets.ticket_bookings,
    gate_entry_scans: s.kafkaOffsets.gate_entry_scans - s.committedOffsets.gate_entry_scans,
    queue_telemetry: s.kafkaOffsets.queue_telemetry - s.committedOffsets.queue_telemetry,
  };
  res.json({
    writerMode: s.writerMode,
    lastSyncAt: s.lastSyncAt,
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
  const mode = req.body.writerMode === 'PARQUET' ? 'PARQUET' : 'ICEBERG';
  store.setWriterMode(mode);
  res.json({ ok: true, writerMode: mode });
});

// Trigger OLake sync (Kafka + S3 -> Iceberg or Parquet)
app.post('/api/pipeline/sync', (req, res) => {
  const mode = req.body.writerMode as WriterMode | undefined;
  const snapshot = store.triggerSync(mode);
  res.json({ snapshot, writerMode: store.getState().writerMode });
});

// Stage a new S3 batch file
app.post('/api/pipeline/s3/upload', (req, res) => {
  const file = store.uploadS3Batch({
    name: req.body.name ? String(req.body.name).replace(/[^a-zA-Z0-9_-]/g, '_') : undefined,
    rows: Number(req.body.rows || 12),
    format: (req.body.format || 'PARQUET') as 'PARQUET' | 'JSON' | 'CSV',
  });
  res.status(201).json({ file });
});

// Analytical SQL query over synced Iceberg/Parquet snapshot
app.post('/api/pipeline/query', (req, res) => {
  const sql = String(req.body.sql || PRESET_QUERIES[0].sql);
  const presetId = req.body.presetId ? String(req.body.presetId) : undefined;
  const result = runLakehouseQuery(store.getState(), sql, presetId);
  res.json(result);
});

// Preview table rows
app.get('/api/pipeline/table/:table', (req, res) => {
  const rows = getTableRows(store.getState(), req.params.table);
  res.json({
    table: req.params.table,
    totalRows: rows.length,
    rows: rows.slice(0, 50),
  });
});

// Export real binary Parquet, CSV, or JSON from any lakehouse table
app.get('/api/pipeline/export/:table', (req, res) => {
  const table = req.params.table;
  const format = String(req.query.format || 'parquet').toLowerCase();
  const rows = getTableRows(store.getState(), table);
  if (rows.length === 0) {
    res.status(404).json({ error: `Table '${table}' has no rows or does not exist.` });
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

// Return actual production OLake JSON configs & Docker Compose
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

// Serve production frontend if built
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`GateFlow OLake API running at http://localhost:${PORT}`);
});
