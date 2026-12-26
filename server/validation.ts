import type { GateId, ParkZoneId } from './types.js';
import { GATES, PARK_ZONES, TIME_SLOTS_TEMPLATE } from './seedData.js';

export class HttpError extends Error {
  status: number;
  details?: Record<string, unknown>;

  constructor(status: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const VALID_ZONES = new Set<string>(PARK_ZONES.map((z) => z.id));
const VALID_GATES = new Set<string>(GATES.map((g) => g.id));
const VALID_SLOTS = new Set<string>(TIME_SLOTS_TEMPLATE.map((s) => s.id));

export interface ValidatedBookingInput {
  visitor_name: string;
  visitor_email: string;
  park_zone: ParkZoneId;
  booking_date?: string;
  entry_slot: string;
  adult_count: number;
  child_count: number;
  senior_count: number;
  selected_rides: string[];
  fast_lane: boolean;
  gate_id?: GateId;
}

export function validateBookingInput(body: Record<string, unknown>): ValidatedBookingInput {
  const visitorName = String(body.visitor_name ?? '').trim();
  if (visitorName.length < 2 || visitorName.length > 80) {
    throw new HttpError(400, 'visitor_name must be between 2 and 80 characters.');
  }

  const visitorEmail = String(body.visitor_email ?? '').trim();
  if (!EMAIL_RE.test(visitorEmail)) {
    throw new HttpError(400, 'Please provide a valid visitor_email address.');
  }

  const parkZone = String(body.park_zone ?? '');
  if (!VALID_ZONES.has(parkZone)) {
    throw new HttpError(400, `Invalid park_zone '${parkZone}'. Valid: ${[...VALID_ZONES].join(', ')}`);
  }

  const bookingDate = body.booking_date ? String(body.booking_date).trim() : undefined;
  if (bookingDate && !DATE_RE.test(bookingDate)) {
    throw new HttpError(400, 'booking_date must use YYYY-MM-DD format.');
  }

  const entrySlot = String(body.entry_slot ?? '');
  if (!VALID_SLOTS.has(entrySlot)) {
    throw new HttpError(400, `Invalid entry_slot '${entrySlot}'. Valid: ${[...VALID_SLOTS].join(', ')}`);
  }

  const adultCount = Math.trunc(Number(body.adult_count ?? 0));
  const childCount = Math.trunc(Number(body.child_count ?? 0));
  const seniorCount = Math.trunc(Number(body.senior_count ?? 0));

  for (const [label, value] of [
    ['adult_count', adultCount],
    ['child_count', childCount],
    ['senior_count', seniorCount],
  ] as const) {
    if (!Number.isFinite(value) || value < 0 || value > 25) {
      throw new HttpError(400, `${label} must be an integer between 0 and 25.`);
    }
  }

  const totalGuests = adultCount + childCount + seniorCount;
  if (totalGuests < 1 || totalGuests > 30) {
    throw new HttpError(400, 'Total guests per booking must be between 1 and 30.');
  }

  const gateRaw = body.gate_id ? String(body.gate_id).trim() : undefined;
  if (gateRaw && !VALID_GATES.has(gateRaw)) {
    throw new HttpError(400, `Invalid gate_id '${gateRaw}'. Valid: ${[...VALID_GATES].join(', ')}`);
  }

  const selectedRides = Array.isArray(body.selected_rides)
    ? body.selected_rides.map((r) => String(r).trim()).filter(Boolean)
    : [];

  return {
    visitor_name: visitorName,
    visitor_email: visitorEmail,
    park_zone: parkZone as ParkZoneId,
    booking_date: bookingDate,
    entry_slot: entrySlot,
    adult_count: adultCount,
    child_count: childCount,
    senior_count: seniorCount,
    selected_rides: selectedRides,
    fast_lane: Boolean(body.fast_lane),
    gate_id: gateRaw as GateId | undefined,
  };
}

export function validateZoneQuery(raw: unknown): ParkZoneId {
  const z = String(raw ?? 'jn-zoo');
  if (!VALID_ZONES.has(z)) {
    throw new HttpError(400, `Invalid park zone '${z}'.`);
  }
  return z as ParkZoneId;
}

export function validateGateId(raw: unknown): GateId {
  const g = String(raw ?? 'citypark-north');
  if (!VALID_GATES.has(g)) {
    throw new HttpError(400, `Invalid gate_id '${g}'.`);
  }
  return g as GateId;
}

export function validateSlotId(raw: unknown): string {
  const s = String(raw ?? '');
  if (!VALID_SLOTS.has(s)) {
    throw new HttpError(400, `Invalid entry_slot '${s}'.`);
  }
  return s;
}

export function parseCsvRows(csvText: string): Record<string, string>[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new HttpError(400, 'CSV content must include a header row and at least one data row.');
  }
  const splitLine = (line: string) =>
    line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));
  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? '';
    });
    return row;
  });
}
