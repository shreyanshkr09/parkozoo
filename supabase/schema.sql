-- GateFlow Bokaro — Supabase PostgreSQL Schema
-- Run this once in your Supabase project's SQL Editor.

create table if not exists public.lakehouse_state (
  id integer primary key default 1 check (id = 1),
  writer_mode text not null default 'ICEBERG' check (writer_mode in ('ICEBERG', 'PARQUET')),
  last_sync_at timestamptz,
  kafka_offsets jsonb not null default '{"ticket_bookings":0,"gate_entry_scans":0,"queue_telemetry":0}'::jsonb,
  committed_offsets jsonb not null default '{"ticket_bookings":0,"gate_entry_scans":0,"queue_telemetry":0}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  booking_id text primary key,
  qr_code text not null unique,
  visitor_name text not null,
  visitor_email text not null,
  park_zone text not null check (park_zone in ('jn-zoo', 'city-park', 'garga-dam', 'sec11-park')),
  booking_date date not null,
  entry_slot text not null,
  gate_id text not null check (gate_id in ('sector4-main', 'citypark-north', 'garga-south', 'east-qr-express')),
  adult_count integer not null default 0,
  child_count integer not null default 0,
  senior_count integer not null default 0,
  selected_rides jsonb not null default '[]'::jsonb,
  rides_amount numeric(10,2) not null default 0,
  fast_lane boolean not null default false,
  visitor_count integer not null default 1,
  total_amount numeric(10,2) not null default 0,
  est_wait_minutes integer not null default 3,
  time_saved_minutes integer not null default 18,
  status text not null default 'BOOKED' check (status in ('BOOKED', 'CHECKED_IN', 'CANCELLED', 'EXPIRED')),
  created_at timestamptz not null default now(),
  checked_in_at timestamptz,
  kafka_offset integer not null default 0
);

create index if not exists idx_bookings_zone_date on public.bookings (park_zone, booking_date);
create index if not exists idx_bookings_status on public.bookings (status);

create table if not exists public.gate_scans (
  scan_id text primary key,
  booking_id text not null,
  gate_id text not null,
  park_zone text not null,
  lane_type text not null check (lane_type in ('QR_EXPRESS', 'FAST_LANE', 'WALK_IN')),
  visitor_count integer not null default 0,
  scan_duration_ms integer not null default 0,
  status text not null check (status in ('GRANTED', 'DUPLICATE', 'INVALID', 'WRONG_SLOT')),
  scanned_at timestamptz not null default now(),
  kafka_offset integer not null default 0
);

create index if not exists idx_gate_scans_scanned_at on public.gate_scans (scanned_at desc);

create table if not exists public.queue_telemetry (
  telemetry_id text primary key,
  gate_id text not null,
  queue_length integer not null,
  est_wait_minutes integer not null,
  throughput_per_min integer not null,
  active_lanes integer not null,
  load_pct integer not null,
  recorded_at timestamptz not null default now(),
  kafka_offset integer not null default 0
);

create index if not exists idx_telemetry_gate_time on public.queue_telemetry (gate_id, recorded_at desc);

create table if not exists public.historical_footfall (
  record_id text primary key,
  visit_date date not null,
  park_zone text not null,
  day_type text not null check (day_type in ('WEEKDAY', 'WEEKEND', 'HOLIDAY')),
  visitor_total integer not null,
  avg_walkin_wait_min integer not null,
  peak_hour text not null,
  source_file text not null
);

create table if not exists public.kafka_events (
  id bigserial primary key,
  topic text not null,
  partition_id integer not null,
  offset_num integer not null,
  event_key text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_kafka_events_topic_offset on public.kafka_events (topic, offset_num desc);

create table if not exists public.s3_batch_files (
  object_key text primary key,
  bucket text not null default 'gateflow-raw',
  stream text not null,
  format text not null check (format in ('PARQUET', 'JSON', 'CSV')),
  rows integer not null default 0,
  size_bytes integer not null default 0,
  synced boolean not null default false,
  uploaded_at timestamptz not null default now()
);

create table if not exists public.iceberg_snapshots (
  snapshot_id text primary key,
  version integer not null,
  parent_snapshot_id text,
  writer_mode text not null check (writer_mode in ('ICEBERG', 'PARQUET')),
  sources_synced jsonb not null default '[]'::jsonb,
  records_added integer not null default 0,
  total_records integer not null default 0,
  summary jsonb not null default '{}'::jsonb,
  parquet_files jsonb not null default '[]'::jsonb,
  metadata_path text not null,
  sync_duration_ms integer not null default 0,
  committed_at timestamptz not null default now()
);

-- Enable Row Level Security (server uses service_role key to manage writes)
alter table public.lakehouse_state enable row level security;
alter table public.bookings enable row level security;
alter table public.gate_scans enable row level security;
alter table public.queue_telemetry enable row level security;
alter table public.historical_footfall enable row level security;
alter table public.kafka_events enable row level security;
alter table public.s3_batch_files enable row level security;
alter table public.iceberg_snapshots enable row level security;

-- Optional read-only policy for public park telemetry dashboards
create policy "Public read queue telemetry"
  on public.queue_telemetry for select using (true);

create policy "Public read snapshots"
  on public.iceberg_snapshots for select using (true);
