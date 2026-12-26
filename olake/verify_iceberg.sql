-- Verify GateFlow Apache Iceberg & Parquet tables using DuckDB
INSTALL iceberg;
INSTALL httpfs;
LOAD iceberg;
LOAD httpfs;

SET s3_endpoint = 'localhost:9000';
SET s3_access_key_id = 'admin';
SET s3_secret_access_key = 'password123';
SET s3_use_ssl = false;
SET s3_url_style = 'path';

-- 1. Live gate queue congestion (average wait time per gate)
SELECT
  gate_id,
  COUNT(*) AS telemetry_pings,
  ROUND(AVG(queue_length), 1) AS avg_queue_len,
  ROUND(AVG(est_wait_minutes), 1) AS avg_wait_min,
  MAX(est_wait_minutes) AS peak_wait_min
FROM iceberg_scan('s3://gateflow-warehouse/gateflow_lakehouse/queue_telemetry')
GROUP BY gate_id
ORDER BY avg_wait_min ASC;

-- 2. Ticket bookings by zone & entry slot
SELECT
  park_zone,
  entry_slot,
  SUM(visitor_count) AS visitors_booked,
  ROUND(SUM(total_amount), 2) AS revenue_usd
FROM iceberg_scan('s3://gateflow-warehouse/gateflow_lakehouse/ticket_bookings')
GROUP BY park_zone, entry_slot
ORDER BY visitors_booked DESC;

-- 3. Historical S3 baseline vs. today's express QR throughput
SELECT
  park_zone,
  AVG(avg_walkin_wait_min) AS baseline_wait_min,
  SUM(visitor_total) AS historical_visitors
FROM iceberg_scan('s3://gateflow-warehouse/gateflow_lakehouse/historical_footfall')
GROUP BY park_zone;
