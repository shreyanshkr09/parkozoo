import type {
  BookingRecord,
  ConfigFileEntry,
  DashboardMetrics,
  GateId,
  GateInfo,
  GateScanRecord,
  IcebergSnapshot,
  ParkZone,
  ParkZoneId,
  PipelineStatus,
  QueryResult,
  TimeSlot,
  WriterMode,
} from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getParks: () => request<{ zones: ParkZone[]; gates: GateInfo[] }>('/api/parks'),
  getSlots: (zone: ParkZoneId, date?: string) =>
    request<{ slots: TimeSlot[] }>(
      `/api/slots?zone=${encodeURIComponent(zone)}${date ? `&date=${encodeURIComponent(date)}` : ''}`
    ),
  getMetrics: () => request<DashboardMetrics>('/api/metrics'),
  getBookings: (limit = 40) => request<{ bookings: BookingRecord[] }>(`/api/bookings?limit=${limit}`),
  createBooking: (payload: {
    visitor_name: string;
    visitor_email: string;
    park_zone: ParkZoneId;
    booking_date?: string;
    entry_slot: string;
    adult_count: number;
    child_count: number;
    senior_count: number;
    selected_rides?: string[];
    fast_lane: boolean;
    gate_id?: GateId;
  }) =>
    request<{ booking: BookingRecord }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  scanTicket: (code: string, gate_id: GateId) =>
    request<{ scan: GateScanRecord; booking: BookingRecord | null; message: string }>('/api/gate/scan', {
      method: 'POST',
      body: JSON.stringify({ code, gate_id }),
    }),
  getScans: () => request<{ scans: GateScanRecord[] }>('/api/gate/scans'),
  simulateBurst: (intensity: 'normal' | 'rush' | 'rebalance') =>
    request<{ bookingsCreated: number; scansCreated: number; telemetryPings: number; metrics: DashboardMetrics }>(
      '/api/simulator/burst',
      { method: 'POST', body: JSON.stringify({ intensity }) }
    ),
  getPipelineStatus: () => request<PipelineStatus>('/api/pipeline/status'),
  setWriterMode: (writerMode: WriterMode) =>
    request<{ ok: boolean; writerMode: WriterMode }>('/api/pipeline/writer', {
      method: 'POST',
      body: JSON.stringify({ writerMode }),
    }),
  triggerSync: (writerMode?: WriterMode) =>
    request<{ snapshot: IcebergSnapshot; writerMode: WriterMode }>('/api/pipeline/sync', {
      method: 'POST',
      body: JSON.stringify({ writerMode }),
    }),
  uploadS3Batch: (payload: { name?: string; rows: number; format: 'PARQUET' | 'JSON' | 'CSV' }) =>
    request<{ file: Record<string, unknown> }>('/api/pipeline/s3/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  runQuery: (sql: string, presetId?: string) =>
    request<QueryResult>('/api/pipeline/query', {
      method: 'POST',
      body: JSON.stringify({ sql, presetId }),
    }),
  getTablePreview: (table: string) =>
    request<{ table: string; totalRows: number; rows: Record<string, unknown>[] }>(
      `/api/pipeline/table/${encodeURIComponent(table)}`
    ),
  getConfigs: () => request<{ files: ConfigFileEntry[] }>('/api/pipeline/configs'),
  resetDemo: () => request<{ ok: boolean; metrics: DashboardMetrics }>('/api/reset', { method: 'POST' }),
};
