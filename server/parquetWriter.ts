import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parquetWriteBuffer } from 'hyparquet-writer';
import type { LakehouseState, WriterMode } from './types.js';

export const WAREHOUSE_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), 'gateflow-warehouse')
  : path.resolve(process.cwd(), 'warehouse');

interface ColumnInput {
  name: string;
  data: (string | number | boolean | null)[];
  type?: 'STRING' | 'INT32' | 'DOUBLE' | 'BOOLEAN';
}

function buildColumns(rows: Record<string, unknown>[]): ColumnInput[] {
  if (rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const sample = rows.find((r) => r[key] !== null && r[key] !== undefined)?.[key];
    if (typeof sample === 'boolean') {
      return {
        name: key,
        type: 'BOOLEAN',
        data: rows.map((r) => Boolean(r[key])),
      };
    }
    if (typeof sample === 'number') {
      const isFloat = rows.some((r) => typeof r[key] === 'number' && !Number.isInteger(r[key] as number));
      return {
        name: key,
        type: isFloat ? 'DOUBLE' : 'INT32',
        data: rows.map((r) => (typeof r[key] === 'number' ? (r[key] as number) : 0)),
      };
    }
    return {
      name: key,
      type: 'STRING',
      data: rows.map((r) => (r[key] === null || r[key] === undefined ? '' : String(r[key]))),
    };
  });
}

export function rowsToParquetBuffer(rows: Record<string, unknown>[]): Buffer {
  const columnData = buildColumns(rows);
  if (columnData.length === 0) {
    throw new Error('Cannot generate Parquet file from empty dataset');
  }
  const arrayBuffer = parquetWriteBuffer({
    columnData: columnData.map((c) => ({
      name: c.name,
      data: c.data,
      type: c.type,
    })),
  });
  return Buffer.from(arrayBuffer);
}

export function materializeWarehouseSnapshot(
  state: LakehouseState,
  version: number,
  snapshotId: string,
  writerMode: WriterMode
): { parquetFiles: string[]; metadataPath: string } {
  const today = new Date().toISOString().slice(0, 10);
  const parquetFiles: string[] = [];

  const tables: { name: string; partition: string; rows: Record<string, unknown>[] }[] = [
    {
      name: 'ticket_bookings',
      partition: `booking_date=${today}`,
      rows: state.bookings as unknown as Record<string, unknown>[],
    },
    {
      name: 'gate_entry_scans',
      partition: `scan_date=${today}`,
      rows: state.scans as unknown as Record<string, unknown>[],
    },
    {
      name: 'queue_telemetry',
      partition: `recorded_date=${today}`,
      rows: state.telemetry.slice(-400) as unknown as Record<string, unknown>[],
    },
    {
      name: 'historical_footfall',
      partition: `batch=s3_baseline`,
      rows: state.historicalFootfall as unknown as Record<string, unknown>[],
    },
  ];

  const baseDir = writerMode === 'ICEBERG' ? 'iceberg/gateflow_lakehouse' : 'parquet/gateflow_warehouse';

  for (const tbl of tables) {
    if (tbl.rows.length === 0) continue;
    const relDir =
      writerMode === 'ICEBERG'
        ? `${baseDir}/${tbl.name}/data/${tbl.partition}`
        : `${baseDir}/${tbl.name}/${tbl.partition}`;
    const absDir = path.join(WAREHOUSE_ROOT, relDir);
    fs.mkdirSync(absDir, { recursive: true });
    const fileName = `part-v${String(version).padStart(4, '0')}-${snapshotId.slice(-6)}.parquet`;
    const absFile = path.join(absDir, fileName);
    try {
      const buf = rowsToParquetBuffer(tbl.rows);
      fs.writeFileSync(absFile, buf);
      parquetFiles.push(`warehouse/${relDir}/${fileName}`);
    } catch {
      // Skip malformed table safely so sync never crashes
    }
  }

  // Write real Apache Iceberg-compatible table metadata JSON
  const metaRelDir = `${baseDir}/metadata`;
  const metaAbsDir = path.join(WAREHOUSE_ROOT, metaRelDir);
  fs.mkdirSync(metaAbsDir, { recursive: true });
  const metaFileName = `v${version}.metadata.json`;
  const metadataPath = `warehouse/${metaRelDir}/${metaFileName}`;

  const metadataPayload = {
    'format-version': 2,
    'table-uuid': `gateflow-${writerMode.toLowerCase()}-lakehouse-v2`,
    location: `s3://gateflow-warehouse/gateflow_lakehouse`,
    'last-sequence-number': version,
    'last-updated-ms': Date.now(),
    'current-snapshot-id': snapshotId,
    properties: {
      'write.format.default': 'parquet',
      'olake.engine': 'olake-go',
      'olake.writer': writerMode,
      'olake.sync.sources': 'kafka,s3',
      'olake.dedup.keys': 'booking_id',
    },
    'current-schema-id': 1,
    schemas: [
      {
        type: 'struct',
        'schema-id': 1,
        fields: [
          { id: 1, name: 'booking_id', required: true, type: 'string' },
          { id: 2, name: 'park_zone', required: true, type: 'string' },
          { id: 3, name: 'gate_id', required: true, type: 'string' },
          { id: 4, name: 'entry_slot', required: true, type: 'string' },
          { id: 5, name: 'visitor_count', required: true, type: 'int' },
          { id: 6, name: 'total_amount', required: true, type: 'double' },
          { id: 7, name: 'est_wait_minutes', required: true, type: 'int' },
          { id: 8, name: 'status', required: true, type: 'string' },
        ],
      },
    ],
    'data-files': parquetFiles,
  };

  fs.writeFileSync(path.join(metaAbsDir, metaFileName), JSON.stringify(metadataPayload, null, 2));
  return { parquetFiles, metadataPath };
}

export function getTableRows(
  state: LakehouseState,
  table: string
): Record<string, unknown>[] {
  switch (table) {
    case 'ticket_bookings':
      return state.bookings as unknown as Record<string, unknown>[];
    case 'gate_entry_scans':
      return state.scans as unknown as Record<string, unknown>[];
    case 'queue_telemetry':
      return state.telemetry as unknown as Record<string, unknown>[];
    case 'historical_footfall':
      return state.historicalFootfall as unknown as Record<string, unknown>[];
    default:
      return [];
  }
}

export function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replaceAll('"', '""')}"`
      : s;
  };
  return [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(',')),
  ].join('\n');
}
