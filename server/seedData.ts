import type {
  GateId,
  GateInfo,
  HistoricalFootfallRecord,
  ParkZone,
  ParkZoneId,
  RideOption,
} from './types.js';

export const RIDE_CATALOG: Record<RideOption['id'], RideOption> = {
  'boat-riding': {
    id: 'boat-riding',
    name: 'Boat Riding',
    pricePerGuest: 50,
    durationLabel: '20 min',
    tagline: 'Paddle & motor boats across the calm lake',
  },
  'bull-ride': {
    id: 'bull-ride',
    name: 'Bull Ride',
    pricePerGuest: 40,
    durationLabel: '5 min',
    tagline: 'Mechanical rodeo bull thrill arena',
  },
  'rope-ascending': {
    id: 'rope-ascending',
    name: 'Rope Ascending',
    pricePerGuest: 60,
    durationLabel: '15 min',
    tagline: 'Harnessed climbing & sky-rope adventure',
  },
  'toy-train': {
    id: 'toy-train',
    name: 'Mowgli Express',
    pricePerGuest: 20,
    durationLabel: '15 min',
    tagline: 'Miniature zoo train around animal enclosures',
  },
};

export const PARK_ZONES: ParkZone[] = [
  {
    id: 'jn-zoo',
    category: 'ZOO',
    name: 'Jawaharlal Nehru Biological Park',
    sector: 'Sector 4',
    tagline: "Jharkhand's largest zoo — ₹30 entry + boating & train.",
    description:
      'Managed by Bokaro Steel Plant (SAIL). Home to lions, royal tigers, deer, leopards, artificial lake boating, and the Mowgli Express toy train.',
    capacityPerSlot: 200,
    basePriceAdult: 30,
    basePriceChild: 15,
    basePriceSenior: 15,
    fastLaneFee: 15,
    recommendedGate: 'sector4-main',
    highlights: ['Big Cat Enclosures', 'Mowgli Express Train', 'Artificial Lake Boating'],
    rides: [RIDE_CATALOG['boat-riding'], RIDE_CATALOG['bull-ride'], RIDE_CATALOG['toy-train']],
    accentColor: '#C6F61E',
  },
  {
    id: 'city-park',
    category: 'PARK',
    name: 'City Park',
    sector: 'Sector 3',
    tagline: 'Three lake islands — ₹20 entry + bull, boat & rope rides.',
    description:
      'Bokaro’s signature waterfront park designed around a sprawling artificial lake with three islands, walking tracks, and adventure rides.',
    capacityPerSlot: 180,
    basePriceAdult: 20,
    basePriceChild: 10,
    basePriceSenior: 10,
    fastLaneFee: 10,
    recommendedGate: 'citypark-north',
    highlights: ['Three Artificial Islands', 'Lakefront Promenade', 'Adventure Ride Zone'],
    rides: [RIDE_CATALOG['boat-riding'], RIDE_CATALOG['bull-ride'], RIDE_CATALOG['rope-ascending']],
    accentColor: '#C6F61E',
  },
  {
    id: 'garga-dam',
    category: 'PARK',
    name: 'Garga Dam Eco Park',
    sector: 'NH-23 Outskirts',
    tagline: 'Sunset reservoir & picnic lawns — ₹20 entry.',
    description:
      'Scenic dam getaway on the outskirts of Bokaro Steel City featuring calm water views, birdwatching, boating, and rope climbing.',
    capacityPerSlot: 140,
    basePriceAdult: 20,
    basePriceChild: 10,
    basePriceSenior: 10,
    fastLaneFee: 10,
    recommendedGate: 'garga-south',
    highlights: ['Dam Sunset Point', 'Birdwatching Trail', 'Family Picnic Lawns'],
    rides: [RIDE_CATALOG['boat-riding'], RIDE_CATALOG['rope-ascending']],
    accentColor: '#C6F61E',
  },
  {
    id: 'sec11-park',
    category: 'PARK',
    name: 'Surya Surovar Park',
    sector: 'Sector 1',
    landmark: 'Near Judge Colony & Camp 2',
    hours: '11:00 AM – 8:00 PM',
    tagline: 'Sector 1 family park near Judge Colony & Camp 2 — ₹20 entry.',
    description:
      'Well-known family park in Bokaro Sector 1 near Judge Colony & Camp 2 with easy transport access, courteous staff, and evening park & ride experiences. Open 11:00 AM – 8:00 PM.',
    capacityPerSlot: 120,
    basePriceAdult: 20,
    basePriceChild: 10,
    basePriceSenior: 10,
    fastLaneFee: 10,
    recommendedGate: 'east-qr-express',
    highlights: ['Near Judge Colony & Camp 2', 'Open 11:00 AM – 8:00 PM', 'Bull Ride & Rope Ascending'],
    rides: [RIDE_CATALOG['bull-ride'], RIDE_CATALOG['rope-ascending'], RIDE_CATALOG['boat-riding']],
    accentColor: '#C6F61E',
  },
];

export const GATES: GateInfo[] = [
  {
    id: 'sector4-main',
    name: 'Sector 4 Zoo Main Gate',
    shortName: 'Sec-4 Zoo',
    lanes: 8,
    qrLanes: 5,
    maxThroughputPerHour: 980,
    walkinWaitBase: 28,
    locationNote: 'Primary Jawaharlal Nehru Biological Park entrance',
    servesZones: ['jn-zoo', 'city-park'],
  },
  {
    id: 'citypark-north',
    name: 'City Park Island Gate',
    shortName: 'City Park',
    lanes: 6,
    qrLanes: 6,
    maxThroughputPerHour: 1060,
    walkinWaitBase: 16,
    locationNote: 'QR turnstiles beside Sector 3 Lake Parking',
    servesZones: ['city-park', 'jn-zoo'],
  },
  {
    id: 'garga-south',
    name: 'Garga Dam Picnic Gate',
    shortName: 'Garga Dam',
    lanes: 5,
    qrLanes: 4,
    maxThroughputPerHour: 720,
    walkinWaitBase: 19,
    locationNote: 'NH-23 Dam road express entry & boating pier',
    servesZones: ['garga-dam', 'city-park'],
  },
  {
    id: 'east-qr-express',
    name: 'East QR Express Gate',
    shortName: 'East QR',
    lanes: 6,
    qrLanes: 5,
    maxThroughputPerHour: 840,
    walkinWaitBase: 14,
    locationNote: 'Zero-cash lane serving Sector 1 (Surya Surovar Park)',
    servesZones: ['sec11-park', 'jn-zoo'],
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
  const zones: ParkZoneId[] = ['jn-zoo', 'city-park', 'garga-dam', 'sec11-park'];
  const records: HistoricalFootfallRecord[] = [];
  const baseDates = [
    { date: '2026-12-19', type: 'WEEKEND' as const, mult: 1.52 },
    { date: '2026-12-20', type: 'WEEKEND' as const, mult: 1.61 },
    { date: '2026-12-21', type: 'WEEKDAY' as const, mult: 0.85 },
    { date: '2026-12-22', type: 'WEEKDAY' as const, mult: 0.90 },
    { date: '2026-12-23', type: 'WEEKDAY' as const, mult: 1.04 },
    { date: '2026-12-24', type: 'HOLIDAY' as const, mult: 1.42 },
    { date: '2026-12-25', type: 'HOLIDAY' as const, mult: 1.78 },
  ];

  let idx = 1;
  for (const d of baseDates) {
    for (const z of zones) {
      const zoneBase =
        z === 'jn-zoo' ? 1280 : z === 'city-park' ? 1040 : z === 'garga-dam' ? 710 : 560;
      const noise = 0.94 + ((idx * 17) % 13) / 100;
      const total = Math.round(zoneBase * d.mult * noise);
      const waitBase =
        z === 'jn-zoo' ? 31 : z === 'city-park' ? 24 : z === 'garga-dam' ? 18 : 16;
      records.push({
        record_id: `HIST-${String(idx).padStart(4, '0')}`,
        visit_date: d.date,
        park_zone: z,
        day_type: d.type,
        visitor_total: total,
        avg_walkin_wait_min: Math.round(waitBase * d.mult),
        peak_hour: d.type === 'WEEKEND' || d.type === 'HOLIDAY' ? '11:00-12:00' : '10:00-11:00',
        source_file: `s3://gateflow-raw/incoming/historical_footfall/bokaro_${d.date}.parquet`,
      });
      idx++;
    }
  }
  return records;
}

export const SAMPLE_VISITOR_NAMES = [
  'Aarav Kumar',
  'Shreya Sinha',
  'Rohan Verma',
  'Ananya Kumari',
  'Priya Sharma',
  'Aditya Narayan',
  'Komal Prasad',
  'Vikram Mahto',
  'Neha Tiwari',
  'Ishaan Pandey',
  'Ritika Singh',
  'Saurabh Das',
  'Tanvi Jha',
  'Harshvardhan Roy',
  'Sneha Gupta',
  'Aman Raj',
];

export const GATE_ZONE_DEFAULT: Record<ParkZoneId, GateId> = {
  'jn-zoo': 'sector4-main',
  'city-park': 'citypark-north',
  'garga-dam': 'garga-south',
  'sec11-park': 'east-qr-express',
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
