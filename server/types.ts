export type ParkZoneId = 'jn-zoo' | 'city-park' | 'garga-dam' | 'sec11-park';
export type GateId = 'sector4-main' | 'citypark-north' | 'garga-south' | 'east-qr-express';
export type WriterMode = 'ICEBERG' | 'PARQUET';
export type TicketStatus = 'BOOKED' | 'CHECKED_IN' | 'CANCELLED' | 'EXPIRED';

export interface RideOption {
  id: 'bull-ride' | 'boat-riding' | 'rope-ascending' | 'toy-train';
  name: string;
  pricePerGuest: number;
  durationLabel: string;
  tagline: string;
}

export interface ParkZone {
  id: ParkZoneId;
  category: 'ZOO' | 'PARK';
  name: string;
  sector: string;
  landmark?: string;
  hours?: string;
  tagline: string;
  description: string;
  capacityPerSlot: number;
  basePriceAdult: number;
  basePriceChild: number;
  basePriceSenior: number;
  fastLaneFee: number;
  recommendedGate: GateId;
  highlights: string[];
  rides: RideOption[];
  accentColor: string;
}

export interface GateInfo {
  id: GateId;
  name: string;
  shortName: string;
  lanes: number;
  qrLanes: number;
  maxThroughputPerHour: number;
  walkinWaitBase: number;
  locationNote: string;
  servesZones: ParkZoneId[];
}

export interface TimeSlot {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
  capacity: number;
  booked: number;
  loadPct: number;
  congestionLevel: 'LOW' | 'MODERATE' | 'HIGH';
  estWaitMinutes: number;
  walkinWaitMinutes: number;
  recommendedGate: GateId;
  discountPct: number;
}

export interface BookingRecord {
  booking_id: string;
  qr_code: string;
  visitor_name: string;
  visitor_email: string;
  park_zone: ParkZoneId;
  booking_date: string;
  entry_slot: string;
  gate_id: GateId;
  adult_count: number;
  child_count: number;
  senior_count: number;
  selected_rides: string[];
  rides_amount: number;
  fast_lane: boolean;
  visitor_count: number;
  total_amount: number;
  est_wait_minutes: number;
  time_saved_minutes: number;
  status: TicketStatus;
  created_at: string;
  checked_in_at: string | null;
  _kafka_offset: number;
}

export interface GateScanRecord {
  scan_id: string;
  booking_id: string;
  gate_id: GateId;
  park_zone: ParkZoneId;
  lane_type: 'QR_EXPRESS' | 'FAST_LANE' | 'WALK_IN';
  visitor_count: number;
  scan_duration_ms: number;
  status: 'GRANTED' | 'DUPLICATE' | 'INVALID' | 'WRONG_SLOT';
  scanned_at: string;
  _kafka_offset: number;
}

export interface QueueTelemetryRecord {
  telemetry_id: string;
  gate_id: GateId;
  queue_length: number;
  est_wait_minutes: number;
  throughput_per_min: number;
  active_lanes: number;
  load_pct: number;
  recorded_at: string;
  _kafka_offset: number;
}

export interface HistoricalFootfallRecord {
  record_id: string;
  visit_date: string;
  park_zone: ParkZoneId;
  day_type: 'WEEKDAY' | 'WEEKEND' | 'HOLIDAY';
  visitor_total: number;
  avg_walkin_wait_min: number;
  peak_hour: string;
  source_file: string;
}

export interface KafkaEventEnvelope {
  topic: 'ticket_bookings' | 'gate_entry_scans' | 'queue_telemetry';
  partition: number;
  offset: number;
  key: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface S3BatchFile {
  key: string;
  bucket: string;
  stream: 'historical_footfall' | 'weather_context';
  format: 'PARQUET' | 'JSON' | 'CSV';
  rows: number;
  sizeBytes: number;
  uploadedAt: string;
  synced: boolean;
}

export interface SyncLogEntry {
  timestamp: string;
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';
  stage: 'CHECK' | 'DISCOVER' | 'READ' | 'NORMALIZE' | 'COMMIT' | 'PARQUET' | 'ICEBERG';
  message: string;
}

export interface IcebergSnapshot {
  snapshot_id: string;
  version: number;
  parent_snapshot_id: string | null;
  committed_at: string;
  writer_mode: WriterMode;
  sources_synced: string[];
  records_added: number;
  total_records: number;
  summary: Record<string, number>;
  parquet_files: string[];
  metadata_path: string;
  sync_duration_ms: number;
}

export interface GateMetricsSnapshot {
  gate_id: GateId;
  name: string;
  shortName: string;
  queue_length: number;
  est_wait_minutes: number;
  walkin_wait_minutes: number;
  throughput_per_min: number;
  active_lanes: number;
  qr_lanes: number;
  load_pct: number;
  scans_today: number;
  status: 'FLOWING' | 'BUSY' | 'CONGESTED';
}

export interface RebalanceRecommendation {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  description: string;
  fromGate: GateId;
  toGate: GateId;
  estimatedSavingsMin: number;
}

export interface LakehouseState {
  version: number;
  writerMode: WriterMode;
  autoSyncEnabled: boolean;
  lastSyncAt: string | null;
  kafkaOffsets: {
    ticket_bookings: number;
    gate_entry_scans: number;
    queue_telemetry: number;
  };
  committedOffsets: {
    ticket_bookings: number;
    gate_entry_scans: number;
    queue_telemetry: number;
  };
  kafkaLog: KafkaEventEnvelope[];
  s3Files: S3BatchFile[];
  bookings: BookingRecord[];
  scans: GateScanRecord[];
  telemetry: QueueTelemetryRecord[];
  historicalFootfall: HistoricalFootfallRecord[];
  snapshots: IcebergSnapshot[];
  syncLogs: SyncLogEntry[];
}
