import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LakehouseState } from './types.js';

let cachedClient: SupabaseClient | null | undefined;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;

  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)?.trim();

  if (!url || !key) {
    cachedClient = null;
    return null;
  }

  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedClient;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim())
  );
}

/**
 * Syncs current in-memory lakehouse state to Supabase PostgreSQL tables
 * asynchronously (fire-and-forget safe so local latency is unaffected).
 */
export async function syncStateToSupabase(state: LakehouseState): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };

  try {
    const tasks: PromiseLike<unknown>[] = [
      client.from('lakehouse_state').upsert({
        id: 1,
        writer_mode: state.writerMode,
        last_sync_at: state.lastSyncAt,
        kafka_offsets: state.kafkaOffsets,
        committed_offsets: state.committedOffsets,
        updated_at: new Date().toISOString(),
      }),
    ];

    if (state.bookings.length > 0) {
      tasks.push(
        client.from('bookings').upsert(
          state.bookings.slice(0, 100).map((b) => ({
            booking_id: b.booking_id,
            qr_code: b.qr_code,
            visitor_name: b.visitor_name,
            visitor_email: b.visitor_email,
            park_zone: b.park_zone,
            booking_date: b.booking_date,
            entry_slot: b.entry_slot,
            gate_id: b.gate_id,
            adult_count: b.adult_count,
            child_count: b.child_count,
            senior_count: b.senior_count,
            selected_rides: b.selected_rides,
            rides_amount: b.rides_amount,
            fast_lane: b.fast_lane,
            visitor_count: b.visitor_count,
            total_amount: b.total_amount,
            est_wait_minutes: b.est_wait_minutes,
            time_saved_minutes: b.time_saved_minutes,
            status: b.status,
            created_at: b.created_at,
            checked_in_at: b.checked_in_at,
            kafka_offset: b._kafka_offset,
          })),
          { onConflict: 'booking_id' }
        )
      );
    }

    if (state.scans.length > 0) {
      tasks.push(
        client.from('gate_scans').upsert(
          state.scans.slice(0, 100).map((s) => ({
            scan_id: s.scan_id,
            booking_id: s.booking_id,
            gate_id: s.gate_id,
            park_zone: s.park_zone,
            lane_type: s.lane_type,
            visitor_count: s.visitor_count,
            scan_duration_ms: s.scan_duration_ms,
            status: s.status,
            scanned_at: s.scanned_at,
            kafka_offset: s._kafka_offset,
          })),
          { onConflict: 'scan_id' }
        )
      );
    }

    if (state.snapshots.length > 0) {
      tasks.push(
        client.from('iceberg_snapshots').upsert(
          state.snapshots.slice(0, 30).map((sn) => ({
            snapshot_id: sn.snapshot_id,
            version: sn.version,
            parent_snapshot_id: sn.parent_snapshot_id,
            writer_mode: sn.writer_mode,
            sources_synced: sn.sources_synced,
            records_added: sn.records_added,
            total_records: sn.total_records,
            summary: sn.summary,
            parquet_files: sn.parquet_files,
            metadata_path: sn.metadata_path,
            sync_duration_ms: sn.sync_duration_ms,
            committed_at: sn.committed_at,
          })),
          { onConflict: 'snapshot_id' }
        )
      );
    }

    if (state.s3Files.length > 0) {
      tasks.push(
        client.from('s3_batch_files').upsert(
          state.s3Files.slice(0, 50).map((f) => ({
            object_key: f.key,
            bucket: f.bucket,
            stream: f.stream,
            format: f.format,
            rows: f.rows,
            size_bytes: f.sizeBytes,
            synced: f.synced,
            uploaded_at: f.uploadedAt,
          })),
          { onConflict: 'object_key' }
        )
      );
    }

    await Promise.all(tasks);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export async function probeSupabase(): Promise<{
  configured: boolean;
  reachable: boolean;
  url: string;
}> {
  const configured = isSupabaseConfigured();
  const url = process.env.SUPABASE_URL?.trim() || 'not set (local JSON mode)';
  const client = getSupabaseClient();
  if (!client) return { configured: false, reachable: false, url };

  try {
    const { error } = await client.from('lakehouse_state').select('id').limit(1);
    return { configured: true, reachable: !error, url };
  } catch {
    return { configured: true, reachable: false, url };
  }
}
