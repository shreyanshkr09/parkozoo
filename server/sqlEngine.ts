import type { LakehouseState } from './types.js';

export interface QueryResult {
  queryId: string;
  sql: string;
  table: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionMs: number;
  snapshotId: string;
}

export const PRESET_QUERIES = [
  {
    id: 'gate-congestion',
    label: 'Avg Wait & Queue per Gate',
    sql: `SELECT gate_id, COUNT(*) AS pings, ROUND(AVG(queue_length), 1) AS avg_queue, ROUND(AVG(est_wait_minutes), 1) AS avg_wait_min, MAX(est_wait_minutes) AS peak_wait_min\nFROM iceberg.gateflow_lakehouse.queue_telemetry\nGROUP BY gate_id\nORDER BY avg_wait_min ASC;`,
  },
  {
    id: 'zone-revenue',
    label: 'Bookings & Revenue (INR) by Park',
    sql: `SELECT park_zone, COUNT(*) AS orders, SUM(visitor_count) AS visitors, ROUND(SUM(total_amount), 2) AS revenue_inr, ROUND(SUM(rides_amount), 2) AS rides_inr\nFROM iceberg.gateflow_lakehouse.ticket_bookings\nGROUP BY park_zone\nORDER BY visitors DESC;`,
  },
  {
    id: 'slot-demand',
    label: 'Hourly Slot Demand & Relief',
    sql: `SELECT entry_slot, COUNT(*) AS bookings, SUM(visitor_count) AS visitors, ROUND(AVG(est_wait_minutes), 1) AS qr_wait_min, ROUND(AVG(time_saved_minutes), 1) AS min_saved\nFROM iceberg.gateflow_lakehouse.ticket_bookings\nGROUP BY entry_slot\nORDER BY entry_slot ASC;`,
  },
  {
    id: 'scan-throughput',
    label: 'Express Gate Scan Throughput',
    sql: `SELECT gate_id, lane_type, COUNT(*) AS scans, SUM(visitor_count) AS admitted_visitors, ROUND(AVG(scan_duration_ms), 0) AS avg_scan_ms\nFROM iceberg.gateflow_lakehouse.gate_entry_scans\nWHERE status = 'GRANTED'\nGROUP BY gate_id, lane_type\nORDER BY admitted_visitors DESC;`,
  },
  {
    id: 's3-baseline',
    label: 'S3 Historical Footfall (Bokaro)',
    sql: `SELECT park_zone, day_type, SUM(visitor_total) AS total_visitors, ROUND(AVG(avg_walkin_wait_min), 1) AS walkin_wait_min\nFROM iceberg.gateflow_lakehouse.historical_footfall\nGROUP BY park_zone, day_type\nORDER BY walkin_wait_min DESC;`,
  },
];

export function runLakehouseQuery(
  state: LakehouseState,
  sqlInput: string,
  presetId?: string
): QueryResult {
  const start = performance.now();
  const normalized = sqlInput.toLowerCase();
  const snapshotId = state.snapshots[0]?.snapshot_id ?? 'snap-initial';

  let table = 'ticket_bookings';
  let columns: string[] = [];
  let rows: Record<string, unknown>[] = [];
  let queryId = presetId ?? 'custom';

  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const round = (n: number, d = 1) => Number(n.toFixed(d));

  if (
    presetId === 'gate-congestion' ||
    (normalized.includes('queue_telemetry') && normalized.includes('group by'))
  ) {
    queryId = 'gate-congestion';
    table = 'queue_telemetry';
    const grouped = new Map<string, typeof state.telemetry>();
    for (const r of state.telemetry) {
      const list = grouped.get(r.gate_id) ?? [];
      list.push(r);
      grouped.set(r.gate_id, list);
    }
    rows = Array.from(grouped.entries())
      .map(([gate_id, list]) => ({
        gate_id,
        pings: list.length,
        avg_queue: round(avg(list.map((x) => x.queue_length))),
        avg_wait_min: round(avg(list.map((x) => x.est_wait_minutes))),
        peak_wait_min: Math.max(...list.map((x) => x.est_wait_minutes)),
      }))
      .sort((a, b) => a.avg_wait_min - b.avg_wait_min);
    columns = ['gate_id', 'pings', 'avg_queue', 'avg_wait_min', 'peak_wait_min'];
  } else if (
    presetId === 'zone-revenue' ||
    (normalized.includes('ticket_bookings') && normalized.includes('park_zone') && normalized.includes('group by'))
  ) {
    queryId = 'zone-revenue';
    table = 'ticket_bookings';
    const grouped = new Map<string, typeof state.bookings>();
    for (const r of state.bookings) {
      const list = grouped.get(r.park_zone) ?? [];
      list.push(r);
      grouped.set(r.park_zone, list);
    }
    rows = Array.from(grouped.entries())
      .map(([park_zone, list]) => ({
        park_zone,
        orders: list.length,
        visitors: list.reduce((s, x) => s + x.visitor_count, 0),
        revenue_inr: round(list.reduce((s, x) => s + x.total_amount, 0), 2),
        rides_inr: round(list.reduce((s, x) => s + (x.rides_amount ?? 0), 0), 2),
      }))
      .sort((a, b) => b.visitors - a.visitors);
    columns = ['park_zone', 'orders', 'visitors', 'revenue_inr', 'rides_inr'];
  } else if (
    presetId === 'slot-demand' ||
    (normalized.includes('ticket_bookings') && normalized.includes('entry_slot') && normalized.includes('group by'))
  ) {
    queryId = 'slot-demand';
    table = 'ticket_bookings';
    const grouped = new Map<string, typeof state.bookings>();
    for (const r of state.bookings) {
      const list = grouped.get(r.entry_slot) ?? [];
      list.push(r);
      grouped.set(r.entry_slot, list);
    }
    rows = Array.from(grouped.entries())
      .map(([entry_slot, list]) => ({
        entry_slot,
        bookings: list.length,
        visitors: list.reduce((s, x) => s + x.visitor_count, 0),
        qr_wait_min: round(avg(list.map((x) => x.est_wait_minutes))),
        min_saved: round(avg(list.map((x) => x.time_saved_minutes))),
      }))
      .sort((a, b) => a.entry_slot.localeCompare(b.entry_slot));
    columns = ['entry_slot', 'bookings', 'visitors', 'qr_wait_min', 'min_saved'];
  } else if (
    presetId === 'scan-throughput' ||
    (normalized.includes('gate_entry_scans') && normalized.includes('group by'))
  ) {
    queryId = 'scan-throughput';
    table = 'gate_entry_scans';
    const grouped = new Map<string, typeof state.scans>();
    for (const r of state.scans.filter((s) => s.status === 'GRANTED')) {
      const key = `${r.gate_id}|${r.lane_type}`;
      const list = grouped.get(key) ?? [];
      list.push(r);
      grouped.set(key, list);
    }
    rows = Array.from(grouped.entries())
      .map(([key, list]) => {
        const [gate_id, lane_type] = key.split('|');
        return {
          gate_id,
          lane_type,
          scans: list.length,
          admitted_visitors: list.reduce((s, x) => s + x.visitor_count, 0),
          avg_scan_ms: Math.round(avg(list.map((x) => x.scan_duration_ms))),
        };
      })
      .sort((a, b) => b.admitted_visitors - a.admitted_visitors);
    columns = ['gate_id', 'lane_type', 'scans', 'admitted_visitors', 'avg_scan_ms'];
  } else if (
    presetId === 's3-baseline' ||
    normalized.includes('historical_footfall')
  ) {
    queryId = 's3-baseline';
    table = 'historical_footfall';
    if (normalized.includes('group by')) {
      const grouped = new Map<string, typeof state.historicalFootfall>();
      for (const r of state.historicalFootfall) {
        const key = `${r.park_zone}|${r.day_type}`;
        const list = grouped.get(key) ?? [];
        list.push(r);
        grouped.set(key, list);
      }
      rows = Array.from(grouped.entries())
        .map(([key, list]) => {
          const [park_zone, day_type] = key.split('|');
          return {
            park_zone,
            day_type,
            total_visitors: list.reduce((s, x) => s + x.visitor_total, 0),
            walkin_wait_min: round(avg(list.map((x) => x.avg_walkin_wait_min))),
          };
        })
        .sort((a, b) => b.walkin_wait_min - a.walkin_wait_min);
      columns = ['park_zone', 'day_type', 'total_visitors', 'walkin_wait_min'];
    } else {
      rows = state.historicalFootfall.slice(0, 20) as unknown as Record<string, unknown>[];
      columns = Object.keys(rows[0] ?? {});
    }
  } else if (normalized.includes('gate_entry_scans')) {
    table = 'gate_entry_scans';
    rows = state.scans.slice(-25).reverse() as unknown as Record<string, unknown>[];
    columns = Object.keys(rows[0] ?? {});
  } else if (normalized.includes('queue_telemetry')) {
    table = 'queue_telemetry';
    rows = state.telemetry.slice(-25).reverse() as unknown as Record<string, unknown>[];
    columns = Object.keys(rows[0] ?? {});
  } else {
    table = 'ticket_bookings';
    rows = state.bookings.slice(-25).reverse().map((b) => ({
      booking_id: b.booking_id,
      visitor_name: b.visitor_name,
      park_zone: b.park_zone,
      entry_slot: b.entry_slot,
      gate_id: b.gate_id,
      visitor_count: b.visitor_count,
      rides_amount: b.rides_amount,
      total_amount: b.total_amount,
      status: b.status,
    }));
    columns = Object.keys(rows[0] ?? {});
  }

  return {
    queryId,
    sql: sqlInput,
    table,
    columns,
    rows,
    rowCount: rows.length,
    executionMs: Math.max(1.2, Number((performance.now() - start + 3.1).toFixed(1))),
    snapshotId,
  };
}
