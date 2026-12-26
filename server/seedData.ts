import type { GateInfo, HistoricalFootfallRecord, ParkZone, ParkZoneId, GateId } from './types.js';

export const PARK_ZONES: ParkZone[] = [
  {
    id: 'safari',
    name: 'Savannah Safari Park',
    tagline: 'Open-air trails, big cats & guided tram decks',
    description:
      'High-demand morning wildlife corridor featuring lion terraces, giraffe feeding decks, and zero-stop express tram boarding.',
    capacityPerSlot: 180,
    basePriceAdult: 24,
    basePriceChild: 14,
    basePriceSenior: 16,
    fastLaneFee: 10,
    recommendedGate: 'east-express',
    highlights: ['Lion Ridge Overlook', 'Giraffe Boardwalk', 'Electric Safari Tram'],
    accentColor: '#15803d',
  },
  {
    id: 'botanical',
    name: 'Emerald Botanical Conservatory',
    tagline: 'Glass rainforest domes & shaded canopy walks',
    description:
      'Climate-controlled glass biomes and tranquil lakeside gardens with low wait times all afternoon.',
    capacityPerSlot: 140,
    basePriceAdult: 18,
    basePriceChild: 10,
    basePriceSenior: 12,
    fastLaneFee: 7,
    recommendedGate: 'south-family',
    highlights: ['Cloud Forest Bridge', 'Orchid Pavilion', 'Lotus Mirror Pond'],
    accentColor: '#0f766e',
  },
  {
    id: 'nocturnal',
    name: 'Twilight Nocturnal House',
    tagline: 'Bioluminescent habitats & rare dusk wildlife',
    description:
      'Controlled-lighting indoor reserve where timed slots prevent crowding inside narrow viewing tunnels.',
    capacityPerSlot: 100,
    basePriceAdult: 21,
    basePriceChild: 12,
    basePriceSenior: 14,
    fastLaneFee: 8,
    recommendedGate: 'west-safari',
    highlights: ['Fruit Bat Atrium', 'Owl Sound Gallery', 'Firefly Corridor'],
    accentColor: '#3730a3',
  },
  {
    id: 'aquadome',
    name: 'Coral Coast Aqua Dome',
    tagline: '360° reef tunnel & penguin splash cove',
    description:
      'Family-favorite aquatic exhibit with dynamic gate routing to eliminate weekend bottleneck lines.',
    capacityPerSlot: 160,
    basePriceAdult: 26,
    basePriceChild: 16,
    basePriceSenior: 18,
    fastLaneFee: 11,
    recommendedGate: 'north-main',
    highlights: ['Shark Walk Tunnel', 'Penguin Cove', 'Touch Tide Pools'],
    accentColor: '#0369a1',
  },
];

export const GATES: GateInfo[] = [
  {
    id: 'north-main',
    name: 'North Main Plaza',
    shortName: 'North Main',
    lanes: 8,
    qrLanes: 5,
    maxThroughputPerHour: 960,
    walkinWaitBase: 26,
    locationNote: 'Main bus drop-off & Aqua Dome entrance',
    servesZones: ['aquadome', 'safari'],
  },
  {
    id: 'east-express',
    name: 'East Express QR Gate',
    shortName: 'East Express',
    lanes: 6,
    qrLanes: 6,
    maxThroughputPerHour: 1080,
    walkinWaitBase: 14,
    locationNote: 'QR-only turnstiles beside Metro Parking P2',
    servesZones: ['safari', 'botanical'],
  },
  {
    id: 'south-family',
    name: 'South Family Promenade',
    shortName: 'South Family',
    lanes: 6,
    qrLanes: 4,
    maxThroughputPerHour: 760,
    walkinWaitBase: 19,
    locationNote: 'Stroller-friendly lanes & Botanical Gardens',
    servesZones: ['botanical', 'aquadome'],
  },
  {
    id: 'west-safari',
    name: 'West Canopy Gate',
    shortName: 'West Canopy',
    lanes: 5,
    qrLanes: 4,
    maxThroughputPerHour: 680,
    walkinWaitBase: 17,
    locationNote: 'Direct shortcut to Nocturnal & Safari West',
    servesZones: ['nocturnal', 'safari'],
  },
];

export const TIME_SLOTS_TEMPLATE = [
  { id: '09:00-10:00', label: '09:00 – 10:00 AM', startHour: 9, endHour: 10, discountPct: 10 },
  { id: '10:00-11:00', label: '10:00 – 11:00 AM', startHour: 10, endHour: 11, discountPct: 0 },
  { id: '11:00-12:00', label: '11:00 AM – 12:00 PM', startHour: 11, endHour: 12, discountPct: 0 },
  { id: '12:00-13:00', label: '12:00 – 01:00 PM', startHour: 12, endHour: 13, discountPct: 5 },
  { id: '13:00-14:00', label: '01:00 – 02:00 PM', startHour: 13, endHour: 14, discountPct: 10 },
  { id: '14:00-15:00', label: '02:00 – 03:00 PM', startHour: 14, endHour: 15, discountPct: 10 },
  { id: '15:00-16:00', label: '03:00 – 04:00 PM', startHour: 15, endHour: 16, discountPct: 15 },
  { id: '16:00-17:00', label: '04:00 – 05:00 PM', startHour: 16, endHour: 17, discountPct: 15 },
];

export function generateSeedHistoricalFootfall(): HistoricalFootfallRecord[] {
  const zones: ParkZoneId[] = ['safari', 'botanical', 'nocturnal', 'aquadome'];
  const records: HistoricalFootfallRecord[] = [];
  const baseDates = [
    { date: '2026-12-19', type: 'WEEKEND' as const, mult: 1.48 },
    { date: '2026-12-20', type: 'WEEKEND' as const, mult: 1.56 },
    { date: '2026-12-21', type: 'WEEKDAY' as const, mult: 0.88 },
    { date: '2026-12-22', type: 'WEEKDAY' as const, mult: 0.92 },
    { date: '2026-12-23', type: 'WEEKDAY' as const, mult: 1.05 },
    { date: '2026-12-24', type: 'HOLIDAY' as const, mult: 1.38 },
    { date: '2026-12-25', type: 'HOLIDAY' as const, mult: 1.72 },
  ];

  let idx = 1;
  for (const d of baseDates) {
    for (const z of zones) {
      const zoneBase =
        z === 'safari' ? 1120 : z === 'aquadome' ? 980 : z === 'botanical' ? 680 : 540;
      const noise = 0.94 + ((idx * 17) % 13) / 100;
      const total = Math.round(zoneBase * d.mult * noise);
      const waitBase =
        z === 'safari' ? 29 : z === 'aquadome' ? 27 : z === 'botanical' ? 17 : 21;
      records.push({
        record_id: `HIST-${String(idx).padStart(4, '0')}`,
        visit_date: d.date,
        park_zone: z,
        day_type: d.type,
        visitor_total: total,
        avg_walkin_wait_min: Math.round(waitBase * d.mult),
        peak_hour: d.type === 'WEEKEND' || d.type === 'HOLIDAY' ? '11:00-12:00' : '10:00-11:00',
        source_file: `s3://gateflow-raw/incoming/historical_footfall/footfall_${d.date}.parquet`,
      });
      idx++;
    }
  }
  return records;
}

export const SAMPLE_VISITOR_NAMES = [
  'Aarav Mehta',
  'Maya Lin',
  'Noah Patel',
  'Sophia Rivera',
  'Liam O’Connor',
  'Priya Nair',
  'Ethan Kim',
  'Zara Hassan',
  'Lucas Silva',
  'Ananya Rao',
  'Oliver Grant',
  'Chloe Brooks',
  'Rohan Sharma',
  'Elena Petrova',
  'Marcus Chen',
  'Ishaan Verma',
];

export const GATE_ZONE_DEFAULT: Record<ParkZoneId, GateId> = {
  safari: 'east-express',
  botanical: 'south-family',
  nocturnal: 'west-safari',
  aquadome: 'north-main',
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
