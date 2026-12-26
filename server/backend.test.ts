import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';

const TEST_PORT = 4199;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function waitForServer(timeoutMs = 8000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Test server did not start in time');
}

describe('GateFlow Bokaro Backend API', () => {
  let proc: ChildProcess;
  let createdBookingId = '';
  let createdQr = '';
  let snapshotId = '';

  before(async () => {
    proc = spawn('node', [path.resolve(process.cwd(), 'dist-server', 'index.js')], {
      env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: 'test' },
      stdio: 'ignore',
    });
    await waitForServer();
    await fetch(`${BASE_URL}/api/reset`, { method: 'POST' });
  });

  after(() => {
    proc.kill('SIGTERM');
  });

  it('serves health, connectors & security headers', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.mode, 'LOCAL_ENGINE');

    const connRes = await fetch(`${BASE_URL}/api/connectors`);
    assert.equal(connRes.status, 200);
    const conn = await connRes.json();
    assert.equal(typeof conn.kafka.reachable, 'boolean');
    assert.equal(typeof conn.s3.reachable, 'boolean');
  });

  it('returns clean Bokaro parks & zoo catalog (INR ₹20 / ₹30)', async () => {
    const res = await fetch(`${BASE_URL}/api/parks`);
    assert.equal(res.status, 200);
    const { zones, gates } = await res.json();
    assert.equal(zones.length, 4);
    assert.equal(gates.length, 4);
    const zoo = zones.find((z: { id: string }) => z.id === 'jn-zoo');
    const surya = zones.find((z: { id: string }) => z.id === 'sec11-park');
    assert.equal(zoo.basePriceAdult, 30);
    assert.equal(surya.name, 'Surya Surovar Park');
    assert.equal(surya.basePriceAdult, 20);
  });

  it('rejects invalid booking inputs with HTTP 400', async () => {
    const badEmail = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_name: 'Test',
        visitor_email: 'not-an-email',
        park_zone: 'jn-zoo',
        entry_slot: '13:00-14:00',
        adult_count: 1,
      }),
    });
    assert.equal(badEmail.status, 400);

    const zeroGuests = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_name: 'Zero Guest',
        visitor_email: 'zero@bokaro.in',
        park_zone: 'city-park',
        entry_slot: '13:00-14:00',
        adult_count: 0,
        child_count: 0,
        senior_count: 0,
      }),
    });
    assert.equal(zeroGuests.status, 400);
  });

  it('creates booking with accurate Bokaro ride pricing & emits Kafka offset', async () => {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_name: 'Backend Tester',
        visitor_email: 'tester@bokaro.in',
        park_zone: 'jn-zoo',
        entry_slot: '10:00-11:00', // 0% discount -> deterministic math
        adult_count: 2, // 2 * 30 = 60
        child_count: 1, // 1 * 15 = 15
        senior_count: 0,
        selected_rides: ['boat-riding', 'bull-ride'], // (50 + 40) * 3 = 270
        fast_lane: false,
      }),
    });
    assert.equal(res.status, 201);
    const { booking } = await res.json();
    createdBookingId = booking.booking_id;
    createdQr = booking.qr_code;
    assert.equal(booking.rides_amount, 270);
    assert.equal(booking.total_amount, 60 + 15 + 270);
    assert.ok(booking._kafka_offset > 0);
  });

  it('searches and reschedules a booking', async () => {
    const search = await fetch(`${BASE_URL}/api/bookings?q=Backend%20Tester&status=BOOKED`);
    assert.equal(search.status, 200);
    const sBody = await search.json();
    assert.ok(sBody.bookings.some((b: { booking_id: string }) => b.booking_id === createdBookingId));

    const patch = await fetch(`${BASE_URL}/api/bookings/${createdBookingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entry_slot: '14:00-15:00' }),
    });
    assert.equal(patch.status, 200);
    const pBody = await patch.json();
    assert.equal(pBody.booking.entry_slot, '14:00-15:00');
    createdQr = pBody.booking.qr_code;
  });

  it('validates QR scan and detects duplicate entry', async () => {
    const first = await fetch(`${BASE_URL}/api/gate/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: createdQr, gate_id: 'sector4-main' }),
    });
    assert.equal(first.status, 200);
    assert.equal((await first.json()).scan.status, 'GRANTED');

    const second = await fetch(`${BASE_URL}/api/gate/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: createdQr, gate_id: 'sector4-main' }),
    });
    assert.equal(second.status, 200);
    assert.equal((await second.json()).scan.status, 'DUPLICATE');
  });

  it('cancels a booking with 90% refund & blocks gate scan afterward', async () => {
    const created = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_name: 'Cancel Test',
        visitor_email: 'cancel@bokaro.in',
        park_zone: 'city-park',
        entry_slot: '11:00-12:00',
        adult_count: 2,
        child_count: 0,
        senior_count: 0,
        fast_lane: false,
      }),
    });
    const { booking } = await created.json();
    assert.equal(created.status, 201);

    const del = await fetch(`${BASE_URL}/api/bookings/${booking.booking_id}`, {
      method: 'DELETE',
    });
    assert.equal(del.status, 200);
    const delBody = await del.json();
    assert.equal(delBody.booking.status, 'CANCELLED');
    assert.equal(delBody.refund_amount, Math.round(booking.total_amount * 0.9));

    const scanCancelled = await fetch(`${BASE_URL}/api/gate/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: booking.booking_id, gate_id: 'citypark-north' }),
    });
    assert.equal((await scanCancelled.json()).scan.status, 'INVALID');
  });

  it('ingests raw CSV into S3 buffer, syncs Iceberg snapshot & returns delta', async () => {
    const csv = [
      'visit_date,park_zone,day_type,visitor_total,avg_walkin_wait_min,peak_hour',
      '2026-12-26,city-park,WEEKEND,1420,29,11:00-12:00',
      '2026-12-26,garga-dam,WEEKEND,890,21,15:00-16:00',
    ].join('\n');

    const upload = await fetch(`${BASE_URL}/api/pipeline/s3/upload-raw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'test_bokaro_csv', format: 'CSV', content: csv }),
    });
    assert.equal(upload.status, 201);
    assert.equal((await upload.json()).file.rows, 2);

    const sync = await fetch(`${BASE_URL}/api/pipeline/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ writerMode: 'ICEBERG' }),
    });
    assert.equal(sync.status, 200);
    const syncBody = await sync.json();
    snapshotId = syncBody.snapshot.snapshot_id;
    assert.ok(syncBody.snapshot.parquet_files.length >= 4);

    const snapDetail = await fetch(`${BASE_URL}/api/pipeline/snapshots/${snapshotId}`);
    assert.equal(snapDetail.status, 200);
    const detail = await snapDetail.json();
    assert.equal(detail.delta.historical_footfall, 2);
  });

  it('exports valid binary Apache Parquet (PAR1 magic bytes)', async () => {
    const res = await fetch(`${BASE_URL}/api/pipeline/export/ticket_bookings?format=parquet`);
    assert.equal(res.status, 200);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.length > 200);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'PAR1');
    assert.equal(buf.subarray(buf.length - 4).toString('ascii'), 'PAR1');
  });

  it('returns clean JSON 404 for unknown API routes', async () => {
    const res = await fetch(`${BASE_URL}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.match(body.error, /not found/i);
  });
});
