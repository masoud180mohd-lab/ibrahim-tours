import type { TransferRoute } from './types';

export const TRANSFER_ROUTES: TransferRoute[] = [
  // Airport <-> Stone Town
  {
    id: 'trans-1',
    slug: 'zanzibar-airport-to-stone-town',
    origin: 'Zanzibar Airport (ZNZ)',
    destination: 'Stone Town',
    distanceKm: 10,
    durationEstimate: '20–30 min',
    pricing: {
      van1to3: 20,
      van4to6: 25,
      miniBus7to12: 35,
      bigBus13to25: 50,
    },
  },
  {
    id: 'trans-2',
    slug: 'stone-town-to-zanzibar-airport',
    origin: 'Stone Town',
    destination: 'Zanzibar Airport (ZNZ)',
    distanceKm: 10,
    durationEstimate: '20–30 min',
    pricing: {
      van1to3: 20,
      van4to6: 25,
      miniBus7to12: 35,
      bigBus13to25: 50,
    },
  },

  // Stone Town <-> Nungwi / Kendwa
  {
    id: 'trans-3',
    slug: 'stone-town-to-nungwi-kendwa',
    origin: 'Stone Town',
    destination: 'Nungwi / Kendwa',
    distanceKm: 55,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 40,
      van4to6: 45,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
  {
    id: 'trans-4',
    slug: 'nungwi-kendwa-to-stone-town',
    origin: 'Nungwi / Kendwa',
    destination: 'Stone Town',
    distanceKm: 55,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 40,
      van4to6: 45,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },

  // Stone Town <-> Paje / Jambiani
  {
    id: 'trans-5',
    slug: 'stone-town-to-paje-jambiani',
    origin: 'Stone Town',
    destination: 'Paje / Jambiani',
    distanceKm: 50,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 40,
      van4to6: 45,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
  {
    id: 'trans-6',
    slug: 'paje-jambiani-to-stone-town',
    origin: 'Paje / Jambiani',
    destination: 'Stone Town',
    distanceKm: 50,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 40,
      van4to6: 45,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },

  // Paje / Jambiani <-> Nungwi / Kendwa
  {
    id: 'trans-7',
    slug: 'paje-jambiani-to-nungwi-kendwa',
    origin: 'Paje / Jambiani',
    destination: 'Nungwi / Kendwa',
    distanceKm: 70,
    durationEstimate: '1.5–2 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
  {
    id: 'trans-8',
    slug: 'nungwi-kendwa-to-paje-jambiani',
    origin: 'Nungwi / Kendwa',
    destination: 'Paje / Jambiani',
    distanceKm: 70,
    durationEstimate: '1.5–2 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },

  // Airport <-> Paje / Jambiani
  {
    id: 'trans-9',
    slug: 'zanzibar-airport-to-paje-jambiani',
    origin: 'Zanzibar Airport (ZNZ)',
    destination: 'Paje / Jambiani',
    distanceKm: 50,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
  {
    id: 'trans-10',
    slug: 'paje-jambiani-to-zanzibar-airport',
    origin: 'Paje / Jambiani',
    destination: 'Zanzibar Airport (ZNZ)',
    distanceKm: 50,
    durationEstimate: '1–1.5 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },

  // Airport <-> Nungwi / Kendwa
  {
    id: 'trans-11',
    slug: 'zanzibar-airport-to-nungwi-kendwa',
    origin: 'Zanzibar Airport (ZNZ)',
    destination: 'Nungwi / Kendwa',
    distanceKm: 65,
    durationEstimate: '1.5 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
  {
    id: 'trans-12',
    slug: 'nungwi-kendwa-to-zanzibar-airport',
    origin: 'Nungwi / Kendwa',
    destination: 'Zanzibar Airport (ZNZ)',
    distanceKm: 65,
    durationEstimate: '1.5 h',
    pricing: {
      van1to3: 50,
      van4to6: 60,
      miniBus7to12: 75,
      bigBus13to25: 100,
    },
  },
];
