// Starting data. Everything here is editable in the app (Cilësimet / each window);
// these are the coach's practical estimates from CLAUDE.md, not measurements.

export const DEFAULT_CONFIG = {
  ssg: { no: 80, limited: 50, ratioMin: 1.3, ratioMax: 1.5 },
  distance: { accelMax: 25, maxSpeedFrom: 30 },
  acwr: { low: 0.8, safe: 1.3, caution: 1.5, acuteDays: 7, chronicDays: 28 },
  eccentric: { minDays: 4 },
};

// Only the four variants given in CLAUDE.md. The other 29 from Excel v4 are added in the app.
export const DEFAULT_SSG = [
  { id: 's1', format: '3v3', variant: 'Compact',  players: 6,  neutrals: 0, length: 16, width: 13, aer: 9,  neuro: 42, cod: 52, rsa: 40, speed: 8 },
  { id: 's2', format: '3v3', variant: 'Standard', players: 6,  neutrals: 0, length: 20, width: 18, aer: 22, neuro: 35, cod: 45, rsa: 55, speed: 15 },
  { id: 's3', format: '4v4', variant: 'Standard', players: 8,  neutrals: 0, length: 30, width: 25, aer: 38, neuro: 25, cod: 35, rsa: 50, speed: 25 },
  { id: 's4', format: '5v5', variant: 'Standard', players: 10, neutrals: 0, length: 35, width: 30, aer: 55, neuro: 18, cod: 27, rsa: 40, speed: 35 },
];

// Category names only: stimulus, MD day and recovery are left for the coach to fill in.
export const DEFAULT_CATEGORIES = [
  'Forcë maksimale', 'Fuqi eksplozive', 'Forcë funksionale', 'Forcë-rezistencë', 'Ekscentrik',
  'Izometrik', 'Aerobik', 'RSA', 'Shpejtësi / Akselerim', 'COD', 'Mobilitet / Aktivizim',
].map((name, i) => ({ id: 'c' + (i + 1), name, stimulus: '', md: '', recovery: '' }));

export const MENU = [
  { id: 'microcycle', name: 'Mikrocikli dhe Session Builder', icon: 'calendar', ready: false },
  { id: 'load',       name: 'Load Monitor',                   icon: 'pulse',    ready: true },
  { id: 'library',    name: 'Biblioteka',                     icon: 'book',     ready: true },
  { id: 'ssg',        name: 'SSG dhe Përmasat',               icon: 'pitch',    ready: true },
  { id: 'sequence',   name: 'Rregullat e Sekuencimit',        icon: 'arrows',   ready: false },
  { id: 'warmup',     name: 'Ngrohja',                        icon: 'flame',    ready: false },
  { id: 'prevention', name: 'Prevention',                     icon: 'shield',   ready: true },
  { id: 'strength',   name: 'Forcë / Fuqi',                   icon: 'weight',   ready: false },
  { id: 'speed',      name: 'Shpejtësi / Kondicion',          icon: 'bolt',     ready: false },
  { id: 'preseason',  name: 'Faza Përgatitore',               icon: 'flag',     ready: false },
  { id: 'tests',      name: 'Teste, GPS, VALD',               icon: 'gauge',    ready: false },
  { id: 'rtp',        name: 'Return-to-Play',                 icon: 'return',   ready: false },
];

export const PLANNED = {
  microcycle: 'Plan javor MD-N dhe ndërtim seance nga ushtrimet e Bibliotekës; ngarkesa e seancës kalon te Load Monitor.',
  sequence: '"Dje bëra X, sot mund të bëj Y?" nga matrica 14×14 dhe 9 rregullat. Duhen teksti i rregullave dhe matrica.',
  warmup: 'Rutina ngrohjeje (RAMP, FIFA 11+ etj.) sipas ditës dhe cilësisë që vjen.',
  strength: 'Forcë maksimale, fuqi eksplozive, forcë funksionale, forcë-rezistencë: dozim dhe vendi në javë.',
  speed: 'Aerobik, fuqi aerobike, RSA, shpejtësi, akselerim, COD.',
  preseason: 'Qëllimi, volum/intensitet (kurbë 7 javë), planifikues sRPE, plani 4-javësh, teste fillim/fund.',
  tests: 'Rezultate testesh, ngarkesë e jashtme (GPS), forcë e matur (VALD). Duhet formati i importit.',
  rtp: 'Fazat e kthimit pas dëmtimit dhe kriteret e kalimit. Gjithmonë me stafin mjekësor.',
};
