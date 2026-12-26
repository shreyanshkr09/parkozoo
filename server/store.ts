import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  BookingRecord,
  GateId,
  GateMetricsSnapshot,
  GateScanRecord,
  IcebergSnapshot,
  KafkaEventEnvelope,
  LakehouseState,
  ParkZoneId,
  QueueTelemetryRecord,
  RebalanceRecommendation,
  S3BatchFile,
  SyncLogEntry,
  TimeSlot,
  WriterMode,
} from './types.js';
import {
  GATES,
  GATE_ZONE_DEFAULT,
  PARK_ZONES,
  SAMPLE_VISITOR_NAMES,
  TIME_SLOTS_TEMPLATE,
  generateSeedHistoricalFootfall,
  todayIso,
} from './seedData.js';
import { materializeWarehouseSnapshot } from './parquetWriter.js';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function randId(prefix: string, len = 6): string {
  return `${prefix}-${crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len).toUpperCase()}`;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function pushKafkaEvent(
  state: LakehouseState,
  topic: KafkaEventEnvelope['topic'],
  key: string,
  payload: Record<string, unknown>
): number {
  state.kafkaOffsets[topic] += 1;
  const offset = state.kafkaOffsets[topic];
  const partition = Math.abs(
    key.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  ) % 3;

  state.kafkaLog.unshift({
    topic,
    partition,
    offset,
    key,
    timestamp: new Date().toISOString(),
    payload,
  });

  if (state.kafkaLog.length > 180) {
    state.kafkaLog.length = 180;
  }
  return offset;
}

function addSyncLog(
  state: LakehouseState,
  level: SyncLogEntry['level'],
  stage: SyncLogEntry['stage'],
  message: string
): void {
  state.syncLogs.unshift({
    timestamp: new Date().toISOString(),
    level,
    stage,
    message,
  });
  if (state.syncLogs.length > 120) {
    state.syncLogs.length = 120;
  }
}

function buildInitialState(): LakehouseState {
  const today = todayIso();
  const state: LakehouseState = {
    version: 1,
    writerMode: 'ICEBERG',
    autoSyncEnabled: true,
    lastSyncAt: null,
    kafkaOffsets: {
      ticket_bookings: 0,
      gate_entry_scans: 0,
      queue_telemetry: 0,
    },
    committedOffsets: {
      ticket_bookings: 0,
      gate_entry_scans: 0,
      queue_telemetry: 0,
    },
    kafkaLog: [],
    s3Files: [
      {
        key: 'incoming/historical_footfall/footfall_2026-12-19_25.parquet',
        bucket: 'gateflow-raw',
        stream: 'historical_footfall',
        format: 'PARQUET',
        rows: 28,
        sizeBytes: 42810,
        uploadedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        synced: true,
      },
      {
        key: 'incoming/weather_context/weather_2026-12-26.json',
        bucket: 'gateflow-raw',
        stream: 'weather_context',
        format: 'JSON',
        rows: 24,
        sizeBytes: 6420,
        uploadedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
        synced: true,
      },
    ],
    bookings: [],
    scans: [],
    telemetry: [],
    historicalFootfall: generateSeedHistoricalFootfall(),
    snapshots: [],
    syncLogs: [],
  };

  // Seed realistic bookings spread across zones, slots & gates
  const seededConfigs: Array<{
    zone: ParkZoneId;
    slot: string;
    adults: number;
    children: number;
    seniors: number;
    fast: boolean;
    checkedIn: boolean;
    gate: GateId;
  }> = [
    { zone: 'safari', slot: '09:00-10:00', adults: 2, children: 2, seniors: 0, fast: true, checkedIn: true, gate: 'east-express' },
    { zone: 'safari', slot: '10:00-11:00', adults: 3, children: 1, seniors: 1, fast: false, checkedIn: true, gate: 'north-main' },
    { zone: 'safari', slot: '10:00-11:00', adults: 2, children: 0, seniors: 0, fast: true, checkedIn: false, gate: 'east-express' },
    { zone: 'aquadome', slot: '10:00-11:00', adults: 2, children: 3, seniors: 0, fast: false, checkedIn: true, gate: 'north-main' },
    { zone: 'aquadome', slot: '11:00-12:00', adults: 4, children: 2, seniors: 0, fast: false, checkedIn: false, gate: 'north-main' },
    { zone: 'botanical', slot: '11:00-12:00', adults: 2, children: 1, seniors: 2, fast: false, checkedIn: true, gate: 'south-family' },
    { zone: 'nocturnal', slot: '13:00-14:00', adults: 2, children: 0, seniors: 0, fast: true, checkedIn: false, gate: 'west-safari' },
    { zone: 'safari', slot: '11:00-12:00', adults: 2, children: 2, seniors: 0, fast: false, checkedIn: false, gate: 'east-express' },
    { zone: 'aquadome', slot: '12:00-13:00', adults: 3, children: 2, seniors: 1, fast: true, checkedIn: false, gate: 'south-family' },
    { zone: 'botanical', slot: '14:00-15:00', adults: 2, children: 2, seniors: 0, fast: false, checkedIn: false, gate: 'south-family' },
    { zone: 'nocturnal', slot: '15:00-16:00', adults: 2, children: 1, seniors: 0, fast: false, checkedIn: false, gate: 'west-safari' },
    { zone: 'safari', slot: '14:00-15:00', adults: 4, children: 0, seniors: 0, fast: true, checkedIn: false, gate: 'east-express' },
    { zone: 'aquadome', slot: '11:00-12:00', adults: 2, children: 1, seniors: 0, fast: false, checkedIn: false, gate: 'north-main' },
    { zone: 'botanical', slot: '09:00-10:00', adults: 2, children: 0, seniors: 2, fast: false, checkedIn: true, gate: 'south-family' },
    { zone: 'safari', slot: '10:00-11:00', adults: 2, children: 2, seniors: 0, fast: false, checkedIn: true, gate: 'north-main' },
    { zone: 'aquadome', slot: '13:00-14:00', adults: 2, children: 2, seniors: 0, fast: false, checkedIn: false, gate: 'north-main' },
    { zone: 'nocturnal', slot: '12:00-13:00', adults: 3, children: 0, seniors: 0, fast: false, checkedIn: false, gate: 'west-safari' },
    { zone: 'safari', slot: '15:00-16:00', adults: 2, children: 1, seniors: 1, fast: false, checkedIn: false, gate: 'east-express' },
  ];

  seededConfigs.forEach((cfg, idx) => {
    const zone = PARK_ZONES.find((z) => z.id === cfg.zone)!;
    const visitors = cfg.adults + cfg.children + cfg.seniors;
    const total =
      cfg.adults * zone.basePriceAdult +
      cfg.children * zone.basePriceChild +
      cfg.seniors * zone.basePriceSenior +
      (cfg.fast ? visitors * zone.fastLaneFee : 0);
    const id = `GF-${String(1041 + idx)}`;
    const qr = `GATEFLOW|${id}|${cfg.zone}|${cfg.gate}|${cfg.slot}`;
    const createdAt = new Date(Date.now() - (seededConfigs.length - idx) * 60000 * 7).toISOString();
    const waitMin = cfg.fast ? 2 : cfg.gate === 'north-main' ? 9 : 4;
    const savedMin = cfg.gate === 'north-main' ? 24 : 19;

    const offset = pushKafkaEvent(state, 'ticket_bookings', id, {
      booking_id: id,
      park_zone: cfg.zone,
      gate_id: cfg.gate,
      entry_slot: cfg.slot,
      visitor_count: visitors,
      total_amount: total,
      fast_lane: cfg.fast,
      status: cfg.checkedIn ? 'CHECKED_IN' : 'BOOKED',
    });

    const booking: BookingRecord = {
      booking_id: id,
      qr_code: qr,
      visitor_name: SAMPLE_VISITOR_NAMES[idx % SAMPLE_VISITOR_NAMES.length],
      visitor_email: `${SAMPLE_VISITOR_NAMES[idx % SAMPLE_VISITOR_NAMES.length].toLowerCase().replace(/[^a-z]/g, '.')}@example.com`,
      park_zone: cfg.zone,
      booking_date: today,
      entry_slot: cfg.slot,
      gate_id: cfg.gate,
      adult_count: cfg.adults,
      child_count: cfg.children,
      senior_count: cfg.seniors,
      fast_lane: cfg.fast,
      visitor_count: visitors,
      total_amount: total,
      est_wait_minutes: waitMin,
      time_saved_minutes: savedMin,
      status: cfg.checkedIn ? 'CHECKED_IN' : 'BOOKED',
      created_at: createdAt,
      checked_in_at: cfg.checkedIn
        ? new Date(Date.now() - (seededConfigs.length - idx) * 60000 * 3).toISOString()
        : null,
      _kafka_offset: offset,
    };
    state.bookings.push(booking);

    if (cfg.checkedIn) {
      const scanId = `SCN-${String(500 + idx)}`;
      const scanOffset = pushKafkaEvent(state, 'gate_entry_scans', scanId, {
        scan_id: scanId,
        booking_id: id,
        gate_id: cfg.gate,
        visitor_count: visitors,
        lane_type: cfg.fast ? 'FAST_LANE' : 'QR_EXPRESS',
        status: 'GRANTED',
      });
      state.scans.push({
        scan_id: scanId,
        booking_id: id,
        gate_id: cfg.gate,
        park_zone: cfg.zone,
        lane_type: cfg.fast ? 'FAST_LANE' : 'QR_EXPRESS',
        visitor_count: visitors,
        scan_duration_ms: cfg.fast ? 420 : 780 + (idx % 4) * 90,
        status: 'GRANTED',
        scanned_at: booking.checked_in_at!,
        _kafka_offset: scanOffset,
      });
    }
  });

  // Seed realistic queue telemetry across the 4 gates
  const baseLoads: Record<GateId, { queue: number; wait: number; tpm: number; load: number }> = {
    'north-main': { queue: 42, wait: 11, tpm: 16, load: 78 },
    'east-express': { queue: 11, wait: 3, tpm: 21, load: 34 },
    'south-family': { queue: 19, wait: 5, tpm: 13, load: 49 },
    'west-safari': { queue: 14, wait: 4, tpm: 12, load: 41 },
  };

  for (let step = 8; step >= 0; step--) {
    const ts = new Date(Date.now() - step * 1000 * 60 * 12).toISOString();
    for (const gate of GATES) {
      const b = baseLoads[gate.id];
      const wave = Math.round(Math.sin((step + gate.lanes) * 0.8) * 6);
      const q = Math.max(4, b.queue + wave);
      const w = Math.max(2, Math.round(b.wait + wave * 0.25));
      const load = clamp(Math.round(b.load + wave * 1.6), 18, 96);
      const tid = `TEL-${randId('P', 5)}`;
      const tOffset = pushKafkaEvent(state, 'queue_telemetry', gate.id, {
        telemetry_id: tid,
        gate_id: gate.id,
        queue_length: q,
        est_wait_minutes: w,
        load_pct: load,
      });
      state.telemetry.push({
        telemetry_id: tid,
        gate_id: gate.id,
        queue_length: q,
        est_wait_minutes: w,
        throughput_per_min: b.tpm,
        active_lanes: gate.qrLanes,
        load_pct: load,
        recorded_at: ts,
        _kafka_offset: tOffset,
      });
    }
  }

  // Run initial OLake snapshot commit so warehouse/ has real Parquet + Iceberg metadata immediately
  runOlakeSyncOnState(state, 'ICEBERG', true);
  return state;
}

function runOlakeSyncOnState(
  state: LakehouseState,
  writerMode?: WriterMode,
  isBootstrap = false
): IcebergSnapshot {
  const start = performance.now();
  const mode = writerMode ?? state.writerMode;
  state.writerMode = mode;

  const pendingBookings = state.kafkaOffsets.ticket_bookings - state.committedOffsets.ticket_bookings;
  const pendingScans = state.kafkaOffsets.gate_entry_scans - state.committedOffsets.gate_entry_scans;
  const pendingTel = state.kafkaOffsets.queue_telemetry - state.committedOffsets.queue_telemetry;
  const pendingS3 = state.s3Files.filter((f) => !f.synced);
  const s3RowsAdded = pendingS3.reduce((s, f) => s + f.rows, 0);
  const recordsAdded = pendingBookings + pendingScans + pendingTel + s3RowsAdded;

  addSyncLog(state, 'INFO', 'CHECK', `Checking Kafka broker (kafka:9092) and S3 bucket (s3://gateflow-raw)`);
  addSyncLog(
    state,
    'INFO',
    'DISCOVER',
    `Discovered 3 Kafka topics (strict_cdc) & ${state.s3Files.length} S3 batch files (${pendingS3.length} unsynced)`
  );

  if (recordsAdded > 0 || isBootstrap) {
    addSyncLog(
      state,
      'INFO',
      'READ',
      `Reading delta offsets: bookings +${pendingBookings}, scans +${pendingScans}, telemetry +${pendingTel}, s3_rows +${s3RowsAdded}`
    );
    addSyncLog(
      state,
      'INFO',
      'NORMALIZE',
      `Normalized JSON payloads & applied dedup key [booking_id] for Iceberg upsert consistency`
    );
  } else {
    addSyncLog(
      state,
      'INFO',
      'READ',
      `No new Kafka/S3 delta records; refreshing ${mode} checkpoint metadata`
    );
  }

  const nextVersion = (state.snapshots[0]?.version ?? 0) + 1;
  const snapshotId = `snap-${Date.now()}-${randId('OL', 4).slice(-4)}`;
  const parentSnapshotId = state.snapshots[0]?.snapshot_id ?? null;

  const { parquetFiles, metadataPath } = materializeWarehouseSnapshot(
    state,
    nextVersion,
    snapshotId,
    mode
  );

  addSyncLog(
    state,
    'SUCCESS',
    mode === 'ICEBERG' ? 'ICEBERG' : 'PARQUET',
    `Wrote ${parquetFiles.length} columnar Parquet file(s) & ${metadataPath}`
  );

  state.committedOffsets = { ...state.kafkaOffsets };
  state.s3Files.forEach((f) => {
    f.synced = true;
  });

  const totalRecords =
    state.bookings.length +
    state.scans.length +
    state.telemetry.length +
    state.historicalFootfall.length;

  const snapshot: IcebergSnapshot = {
    snapshot_id: snapshotId,
    version: nextVersion,
    parent_snapshot_id: parentSnapshotId,
    committed_at: new Date().toISOString(),
    writer_mode: mode,
    sources_synced: ['kafka://ticket_bookings', 'kafka://gate_entry_scans', 'kafka://queue_telemetry', 's3://gateflow-raw'],
    records_added: isBootstrap ? totalRecords : recordsAdded,
    total_records: totalRecords,
    summary: {
      ticket_bookings: state.bookings.length,
      gate_entry_scans: state.scans.length,
      queue_telemetry: state.telemetry.length,
      historical_footfall: state.historicalFootfall.length,
    },
    parquet_files: parquetFiles,
    metadata_path: metadataPath,
    sync_duration_ms: Math.max(18, Math.round(performance.now() - start + 24)),
  };

  state.snapshots.unshift(snapshot);
  if (state.snapshots.length > 30) {
    state.snapshots.length = 30;
  }
  state.lastSyncAt = snapshot.committed_at;

  addSyncLog(
    state,
    'SUCCESS',
    'COMMIT',
    `Committed snapshot ${snapshotId} (v${nextVersion}) — ${totalRecords} total lakehouse rows in ${snapshot.sync_duration_ms} ms`
  );

  return snapshot;
}

class GateFlowStore {
  private state: LakehouseState;

  constructor() {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(STORE_PATH)) {
      try {
        this.state = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as LakehouseState;
      } catch {
        this.state = buildInitialState();
        this.persist();
      }
    } else {
      this.state = buildInitialState();
      this.persist();
    }
  }

  private persist(): void {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(this.state, null, 2));
  }

  getState(): LakehouseState {
    return this.state;
  }

  resetDemo(): LakehouseState {
    this.state = buildInitialState();
    this.persist();
    return this.state;
  }

  getGateMetrics(): GateMetricsSnapshot[] {
    return GATES.map((gate) => {
      const gateTelemetry = this.state.telemetry.filter((t) => t.gate_id === gate.id);
      const latest = gateTelemetry[gateTelemetry.length - 1];
      const scansToday = this.state.scans
        .filter((s) => s.gate_id === gate.id && s.status === 'GRANTED')
        .reduce((sum, s) => sum + s.visitor_count, 0);

      const loadPct = latest?.load_pct ?? 35;
      const waitMin = latest?.est_wait_minutes ?? 4;
      const walkinWait = Math.round(gate.walkinWaitBase * (0.75 + loadPct / 120));

      return {
        gate_id: gate.id,
        name: gate.name,
        shortName: gate.shortName,
        queue_length: latest?.queue_length ?? 12,
        est_wait_minutes: waitMin,
        walkin_wait_minutes: Math.max(waitMin + 8, walkinWait),
        throughput_per_min: latest?.throughput_per_min ?? Math.round(gate.maxThroughputPerHour / 60),
        active_lanes: gate.lanes,
        qr_lanes: gate.qrLanes,
        load_pct: loadPct,
        scans_today: scansToday,
        status: loadPct >= 78 ? 'CONGESTED' : loadPct >= 52 ? 'BUSY' : 'FLOWING',
      };
    });
  }

  getBestGateForZone(zoneId: ParkZoneId): GateId {
    const metrics = this.getGateMetrics();
    const candidates = metrics.filter((m) => {
      const g = GATES.find((gt) => gt.id === m.gate_id);
      return g?.servesZones.includes(zoneId);
    });
    const pool = candidates.length > 0 ? candidates : metrics;
    pool.sort((a, b) => a.est_wait_minutes - b.est_wait_minutes || a.load_pct - b.load_pct);
    return pool[0]?.gate_id ?? GATE_ZONE_DEFAULT[zoneId];
  }

  getSlots(zoneId: ParkZoneId, date?: string): TimeSlot[] {
    const zone = PARK_ZONES.find((z) => z.id === zoneId) ?? PARK_ZONES[0];
    const targetDate = date || todayIso();
    const bestGate = this.getBestGateForZone(zoneId);

    return TIME_SLOTS_TEMPLATE.map((tpl) => {
      const slotBookings = this.state.bookings.filter(
        (b) => b.park_zone === zoneId && b.entry_slot === tpl.id && b.booking_date === targetDate
      );
      const bookedVisitors = slotBookings.reduce((s, b) => s + b.visitor_count, 0);
      // Add realistic background demand curve (morning peak 10-12)
      const peakDemandFactor =
        tpl.startHour === 10 ? 0.68 :
        tpl.startHour === 11 ? 0.74 :
        tpl.startHour === 12 ? 0.52 :
        tpl.startHour === 13 ? 0.36 :
        tpl.startHour === 9 ? 0.44 :
        tpl.startHour === 14 ? 0.34 : 0.24;

      const totalBooked = Math.min(
        zone.capacityPerSlot,
        Math.round(zone.capacityPerSlot * peakDemandFactor) + bookedVisitors
      );
      const loadPct = Math.round((totalBooked / zone.capacityPerSlot) * 100);
      const congestionLevel: TimeSlot['congestionLevel'] =
        loadPct >= 76 ? 'HIGH' : loadPct >= 48 ? 'MODERATE' : 'LOW';
      const estWaitMinutes =
        congestionLevel === 'HIGH' ? 8 : congestionLevel === 'MODERATE' ? 4 : 2;
      const walkinWaitMinutes =
        congestionLevel === 'HIGH' ? 38 : congestionLevel === 'MODERATE' ? 24 : 15;

      return {
        id: tpl.id,
        label: tpl.label,
        startHour: tpl.startHour,
        endHour: tpl.endHour,
        capacity: zone.capacityPerSlot,
        booked: totalBooked,
        loadPct,
        congestionLevel,
        estWaitMinutes,
        walkinWaitMinutes,
        recommendedGate: bestGate,
        discountPct: tpl.discountPct,
      };
    });
  }

  getRecommendations(): RebalanceRecommendation[] {
    const metrics = this.getGateMetrics().sort((a, b) => b.load_pct - a.load_pct);
    const recs: RebalanceRecommendation[] = [];
    const busiest = metrics[0];
    const lightest = metrics[metrics.length - 1];

    if (busiest && lightest && busiest.gate_id !== lightest.gate_id) {
      const gap = busiest.est_wait_minutes - lightest.est_wait_minutes;
      if (gap >= 4) {
        recs.push({
          id: `rec-${busiest.gate_id}-${lightest.gate_id}`,
          severity: busiest.load_pct >= 80 ? 'CRITICAL' : 'WARNING',
          title: `Route arrivals from ${busiest.shortName} → ${lightest.shortName}`,
          description: `${busiest.shortName} is at ${busiest.load_pct}% load (${busiest.est_wait_minutes} min wait, ${busiest.queue_length} queued). Diverting QR passes to ${lightest.shortName} (${lightest.load_pct}% load) clears congestion immediately.`,
          fromGate: busiest.gate_id,
          toGate: lightest.gate_id,
          estimatedSavingsMin: gap,
        });
      }
    }

    const secondBusy = metrics[1];
    const secondLight = metrics[metrics.length - 2];
    if (
      secondBusy &&
      secondLight &&
      secondBusy.gate_id !== secondLight.gate_id &&
      secondBusy.load_pct >= 55
    ) {
      recs.push({
        id: `rec-${secondBusy.gate_id}-${secondLight.gate_id}`,
        severity: 'INFO',
        title: `Open extra QR lane at ${secondBusy.shortName}`,
        description: `OLake telemetry shows ${secondBusy.shortName} averaging ${secondBusy.throughput_per_min} visitors/min. Shifting 1 cash desk to QR Express increases throughput by ~32%.`,
        fromGate: secondBusy.gate_id,
        toGate: secondLight.gate_id,
        estimatedSavingsMin: Math.max(3, Math.round((secondBusy.est_wait_minutes - secondLight.est_wait_minutes) / 2)),
      });
    }

    if (recs.length === 0) {
      recs.push({
        id: 'rec-balanced',
        severity: 'INFO',
        title: 'All gates flowing smoothly',
        description: 'Queue load is evenly balanced across North, East, South, and West gates. Continue express QR routing.',
        fromGate: 'north-main',
        toGate: 'east-express',
        estimatedSavingsMin: 0,
      });
    }

    return recs;
  }

  createBooking(input: {
    visitor_name: string;
    visitor_email: string;
    park_zone: ParkZoneId;
    booking_date?: string;
    entry_slot: string;
    adult_count: number;
    child_count: number;
    senior_count: number;
    fast_lane: boolean;
    gate_id?: GateId;
  }): BookingRecord {
    const zone = PARK_ZONES.find((z) => z.id === input.park_zone) ?? PARK_ZONES[0];
    const date = input.booking_date || todayIso();
    const slots = this.getSlots(zone.id, date);
    const slotInfo = slots.find((s) => s.id === input.entry_slot) ?? slots[0];
    const assignedGate = input.gate_id ?? this.getBestGateForZone(zone.id);

    const adultCount = clamp(Number(input.adult_count) || 0, 0, 20);
    const childCount = clamp(Number(input.child_count) || 0, 0, 20);
    const seniorCount = clamp(Number(input.senior_count) || 0, 0, 20);
    const visitorCount = Math.max(1, adultCount + childCount + seniorCount);

    const subtotal =
      adultCount * zone.basePriceAdult +
      childCount * zone.basePriceChild +
      seniorCount * zone.basePriceSenior;
    const discounted = subtotal * (1 - slotInfo.discountPct / 100);
    const total = Number(
      (discounted + (input.fast_lane ? visitorCount * zone.fastLaneFee : 0)).toFixed(2)
    );

    const estWait = input.fast_lane ? 1 : slotInfo.estWaitMinutes;
    const saved = Math.max(8, slotInfo.walkinWaitMinutes - estWait);
    const bookingId = randId('GF', 6);
    const qrCode = `GATEFLOW|${bookingId}|${zone.id}|${assignedGate}|${slotInfo.id}`;

    const offset = pushKafkaEvent(this.state, 'ticket_bookings', bookingId, {
      booking_id: bookingId,
      park_zone: zone.id,
      gate_id: assignedGate,
      entry_slot: slotInfo.id,
      visitor_count: visitorCount,
      total_amount: total,
      fast_lane: input.fast_lane,
      status: 'BOOKED',
    });

    const record: BookingRecord = {
      booking_id: bookingId,
      qr_code: qrCode,
      visitor_name: input.visitor_name.trim() || 'Guest Visitor',
      visitor_email: input.visitor_email.trim() || 'guest@gateflow.local',
      park_zone: zone.id,
      booking_date: date,
      entry_slot: slotInfo.id,
      gate_id: assignedGate,
      adult_count: adultCount,
      child_count: childCount,
      senior_count: seniorCount,
      fast_lane: Boolean(input.fast_lane),
      visitor_count: visitorCount,
      total_amount: total,
      est_wait_minutes: estWait,
      time_saved_minutes: saved,
      status: 'BOOKED',
      created_at: new Date().toISOString(),
      checked_in_at: null,
      _kafka_offset: offset,
    };

    this.state.bookings.unshift(record);
    this.persist();
    return record;
  }

  scanGateTicket(input: { code: string; gate_id: GateId }): {
    scan: GateScanRecord;
    booking: BookingRecord | null;
    message: string;
  } {
    const raw = input.code.trim();
    const extractedId = raw.includes('|') ? raw.split('|')[1] : raw;
    const booking =
      this.state.bookings.find(
        (b) =>
          b.booking_id.toUpperCase() === extractedId.toUpperCase() ||
          b.qr_code.toUpperCase() === raw.toUpperCase()
      ) ?? null;

    const scanId = randId('SCN', 6);
    let status: GateScanRecord['status'] = 'INVALID';
    let message = 'Ticket code not found in active GateFlow registry.';
    let visitorCount = 0;
    let laneType: GateScanRecord['lane_type'] = 'QR_EXPRESS';
    let zone: ParkZoneId = 'safari';

    if (booking) {
      zone = booking.park_zone;
      visitorCount = booking.visitor_count;
      laneType = booking.fast_lane ? 'FAST_LANE' : 'QR_EXPRESS';
      if (booking.status === 'CHECKED_IN') {
        status = 'DUPLICATE';
        message = `Pass ${booking.booking_id} was already scanned at ${booking.checked_in_at?.slice(11, 19) ?? 'earlier'}.`;
      } else {
        status = 'GRANTED';
        booking.status = 'CHECKED_IN';
        booking.checked_in_at = new Date().toISOString();
        message = `Gate opened! Welcome ${booking.visitor_name} (${booking.visitor_count} visitor${booking.visitor_count > 1 ? 's' : ''}) — cleared in under 1 second.`;

        // Emit booking upsert status update to Kafka (demonstrates OLake dedup upsert!)
        pushKafkaEvent(this.state, 'ticket_bookings', booking.booking_id, {
          booking_id: booking.booking_id,
          park_zone: booking.park_zone,
          gate_id: input.gate_id,
          status: 'CHECKED_IN',
          checked_in_at: booking.checked_in_at,
        });
      }
    }

    const offset = pushKafkaEvent(this.state, 'gate_entry_scans', scanId, {
      scan_id: scanId,
      booking_id: booking?.booking_id ?? raw,
      gate_id: input.gate_id,
      visitor_count: visitorCount,
      lane_type: laneType,
      status,
    });

    const scan: GateScanRecord = {
      scan_id: scanId,
      booking_id: booking?.booking_id ?? raw,
      gate_id: input.gate_id,
      park_zone: zone,
      lane_type: laneType,
      visitor_count: visitorCount,
      scan_duration_ms: status === 'GRANTED' ? (laneType === 'FAST_LANE' ? 380 : 690) : 1120,
      status,
      scanned_at: new Date().toISOString(),
      _kafka_offset: offset,
    };

    this.state.scans.unshift(scan);

    // Update telemetry for that gate
    const gateMetrics = this.getGateMetrics().find((m) => m.gate_id === input.gate_id);
    if (gateMetrics && status === 'GRANTED') {
      const nextQueue = Math.max(2, gateMetrics.queue_length - Math.min(3, visitorCount));
      const nextLoad = clamp(gateMetrics.load_pct - 2, 14, 98);
      const nextWait = Math.max(1, Math.round(nextQueue / 4));
      const tid = randId('TEL', 5);
      const tOffset = pushKafkaEvent(this.state, 'queue_telemetry', input.gate_id, {
        telemetry_id: tid,
        gate_id: input.gate_id,
        queue_length: nextQueue,
        est_wait_minutes: nextWait,
        load_pct: nextLoad,
      });
      this.state.telemetry.push({
        telemetry_id: tid,
        gate_id: input.gate_id,
        queue_length: nextQueue,
        est_wait_minutes: nextWait,
        throughput_per_min: gateMetrics.throughput_per_min + 1,
        active_lanes: gateMetrics.qr_lanes,
        load_pct: nextLoad,
        recorded_at: new Date().toISOString(),
        _kafka_offset: tOffset,
      });
    }

    this.persist();
    return { scan, booking, message };
  }

  simulateBurst(intensity: 'normal' | 'rush' | 'rebalance' = 'rush'): {
    bookingsCreated: number;
    scansCreated: number;
    telemetryPings: number;
  } {
    let bookingsCreated = 0;
    let scansCreated = 0;
    let telemetryPings = 0;

    if (intensity === 'rebalance') {
      // Smooth queues across all gates
      for (const gate of GATES) {
        const q = 8 + Math.floor(Math.random() * 10);
        const load = 28 + Math.floor(Math.random() * 16);
        const wait = Math.max(2, Math.round(q / 4));
        const tid = randId('TEL', 5);
        const offset = pushKafkaEvent(this.state, 'queue_telemetry', gate.id, {
          telemetry_id: tid,
          gate_id: gate.id,
          queue_length: q,
          est_wait_minutes: wait,
          load_pct: load,
          action: 'SMART_REBALANCE',
        });
        this.state.telemetry.push({
          telemetry_id: tid,
          gate_id: gate.id,
          queue_length: q,
          est_wait_minutes: wait,
          throughput_per_min: Math.round(gate.maxThroughputPerHour / 52),
          active_lanes: gate.lanes,
          load_pct: load,
          recorded_at: new Date().toISOString(),
          _kafka_offset: offset,
        });
        telemetryPings++;
      }
      this.persist();
      return { bookingsCreated, scansCreated, telemetryPings };
    }

    const count = intensity === 'rush' ? 6 : 3;
    for (let i = 0; i < count; i++) {
      const zone = PARK_ZONES[Math.floor(Math.random() * PARK_ZONES.length)];
      const slot = TIME_SLOTS_TEMPLATE[1 + Math.floor(Math.random() * 3)].id;
      const gateId: GateId =
        intensity === 'rush' && i < 3 ? 'north-main' : this.getBestGateForZone(zone.id);
      const created = this.createBooking({
        visitor_name: SAMPLE_VISITOR_NAMES[Math.floor(Math.random() * SAMPLE_VISITOR_NAMES.length)],
        visitor_email: 'visitor@gateflow.local',
        park_zone: zone.id,
        entry_slot: slot,
        adult_count: 1 + Math.floor(Math.random() * 3),
        child_count: Math.floor(Math.random() * 2),
        senior_count: 0,
        fast_lane: Math.random() > 0.65,
        gate_id: gateId,
      });
      bookingsCreated++;

      if (Math.random() > 0.45) {
        this.scanGateTicket({ code: created.booking_id, gate_id: gateId });
        scansCreated++;
      }
    }

    // Push realistic rush-hour queue spikes
    for (const gate of GATES) {
      const prev = this.getGateMetrics().find((m) => m.gate_id === gate.id)!;
      const delta = gate.id === 'north-main' ? 14 : Math.floor(Math.random() * 7) - 1;
      const q = clamp(prev.queue_length + delta, 5, 95);
      const load = clamp(prev.load_pct + (gate.id === 'north-main' ? 10 : delta), 20, 97);
      const wait = Math.max(2, Math.round(q / 3.8));
      const tid = randId('TEL', 5);
      const offset = pushKafkaEvent(this.state, 'queue_telemetry', gate.id, {
        telemetry_id: tid,
        gate_id: gate.id,
        queue_length: q,
        est_wait_minutes: wait,
        load_pct: load,
      });
      this.state.telemetry.push({
        telemetry_id: tid,
        gate_id: gate.id,
        queue_length: q,
        est_wait_minutes: wait,
        throughput_per_min: prev.throughput_per_min,
        active_lanes: gate.qrLanes,
        load_pct: load,
        recorded_at: new Date().toISOString(),
        _kafka_offset: offset,
      });
      telemetryPings++;
    }

    if (this.state.telemetry.length > 500) {
      this.state.telemetry = this.state.telemetry.slice(-500);
    }

    this.persist();
    return { bookingsCreated, scansCreated, telemetryPings };
  }

  uploadS3Batch(input?: { name?: string; rows?: number; format?: 'PARQUET' | 'JSON' | 'CSV' }): S3BatchFile {
    const format = input?.format ?? 'PARQUET';
    const rowCount = clamp(Number(input?.rows) || 12, 4, 100);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const fileKey = `incoming/historical_footfall/${input?.name || `footfall_batch_${stamp}`}.${format.toLowerCase()}`;

    const zones: ParkZoneId[] = ['safari', 'botanical', 'nocturnal', 'aquadome'];
    for (let i = 0; i < Math.min(rowCount, 12); i++) {
      const z = zones[i % zones.length];
      this.state.historicalFootfall.unshift({
        record_id: `HIST-${randId('S3', 5)}`,
        visit_date: todayIso(),
        park_zone: z,
        day_type: i % 3 === 0 ? 'HOLIDAY' : 'WEEKEND',
        visitor_total: 620 + Math.floor(Math.random() * 980),
        avg_walkin_wait_min: 22 + Math.floor(Math.random() * 26),
        peak_hour: '11:00-12:00',
        source_file: `s3://gateflow-raw/${fileKey}`,
      });
    }

    const file: S3BatchFile = {
      key: fileKey,
      bucket: 'gateflow-raw',
      stream: 'historical_footfall',
      format,
      rows: rowCount,
      sizeBytes: rowCount * (format === 'PARQUET' ? 1420 : 2890),
      uploadedAt: new Date().toISOString(),
      synced: false,
    };
    this.state.s3Files.unshift(file);
    addSyncLog(
      this.state,
      'INFO',
      'DISCOVER',
      `Staged new S3 batch s3://${file.bucket}/${file.key} (${file.rows} rows, ${file.format}) awaiting OLake sync`
    );
    this.persist();
    return file;
  }

  triggerSync(writerMode?: WriterMode): IcebergSnapshot {
    const snap = runOlakeSyncOnState(this.state, writerMode, false);
    this.persist();
    return snap;
  }

  setWriterMode(mode: WriterMode): void {
    this.state.writerMode = mode;
    addSyncLog(this.state, 'INFO', 'CHECK', `Destination writer switched to ${mode}`);
    this.persist();
  }

  getDashboardMetrics() {
    const gates = this.getGateMetrics();
    const totalVisitorsBooked = this.state.bookings.reduce((s, b) => s + b.visitor_count, 0);
    const totalCheckedIn = this.state.bookings
      .filter((b) => b.status === 'CHECKED_IN')
      .reduce((s, b) => s + b.visitor_count, 0);
    const avgWaitMin = Number(
      (gates.reduce((s, g) => s + g.est_wait_minutes, 0) / gates.length).toFixed(1)
    );
    const avgWalkinWaitMin = Number(
      (gates.reduce((s, g) => s + g.walkin_wait_minutes, 0) / gates.length).toFixed(1)
    );
    const congestionReliefPct = Math.round(
      Math.max(12, ((avgWalkinWaitMin - avgWaitMin) / Math.max(1, avgWalkinWaitMin)) * 100)
    );
    const totalRevenue = Number(
      this.state.bookings.reduce((s, b) => s + b.total_amount, 0).toFixed(2)
    );
    const unsyncedKafka =
      this.state.kafkaOffsets.ticket_bookings - this.state.committedOffsets.ticket_bookings +
      this.state.kafkaOffsets.gate_entry_scans - this.state.committedOffsets.gate_entry_scans +
      this.state.kafkaOffsets.queue_telemetry - this.state.committedOffsets.queue_telemetry;
    const unsyncedS3 = this.state.s3Files.filter((f) => !f.synced).length;

    const hourlyTrend = TIME_SLOTS_TEMPLATE.map((tpl) => {
      const slotBooked = this.state.bookings
        .filter((b) => b.entry_slot === tpl.id)
        .reduce((s, b) => s + b.visitor_count, 0);
      const baseline =
        tpl.startHour === 10 ? 185 :
        tpl.startHour === 11 ? 210 :
        tpl.startHour === 12 ? 150 :
        tpl.startHour === 13 ? 118 :
        tpl.startHour === 9 ? 132 :
        tpl.startHour === 14 ? 112 : 84;
      const walkinWait = Math.round(baseline * 0.16);
      const qrWait = Math.max(2, Math.round(walkinWait * 0.24));
      return {
        slot: tpl.id.slice(0, 5),
        label: tpl.label,
        walkinWait,
        qrWait,
        visitors: baseline + slotBooked,
      };
    });

    return {
      kpis: {
        avgWaitMin,
        avgWalkinWaitMin,
        congestionReliefPct,
        totalVisitorsBooked,
        totalCheckedIn,
        totalBookings: this.state.bookings.length,
        totalRevenue,
        unsyncedEvents: unsyncedKafka,
        unsyncedS3Files: unsyncedS3,
      },
      gates,
      recommendations: this.getRecommendations(),
      hourlyTrend,
      zones: PARK_ZONES.map((z) => {
        const booked = this.state.bookings
          .filter((b) => b.park_zone === z.id)
          .reduce((s, b) => s + b.visitor_count, 0);
        return {
          ...z,
          bookedToday: booked,
          bestGate: this.getBestGateForZone(z.id),
        };
      }),
    };
  }
}

export const store = new GateFlowStore();
