// Starting data. Everything here is editable in the app (Cilësimet / each window);
// these are the coach's practical estimates (CLAUDE.md and the coach's SSG document), not measurements.

export const DEFAULT_CONFIG = {
  ssg: { no: 80, limited: 50, ratioMin: 1.3, ratioMax: 1.5, maxSmall: 200 },
  distance: { accelMax: 25, maxSpeedFrom: 30 },
  acwr: { low: 0.8, safe: 1.3, caution: 1.5, acuteDays: 7, chronicDays: 28 },
  eccentric: { minDays: 4 },
};

export const MENU = [
  { id: 'microcycle', name: 'Mikrocikli dhe Session Builder', icon: 'calendar', ready: true },
  { id: 'session',    name: 'Seancat dhe Prezenca',           icon: 'clip',     ready: true },
  { id: 'board',      name: 'Tabela Taktike',                 icon: 'board',    ready: true },
  { id: 'squad',      name: 'Skuadra',                        icon: 'people',   ready: true },
  { id: 'load',       name: 'Load Monitor',                   icon: 'pulse',    ready: true },
  { id: 'library',    name: 'Biblioteka',                     icon: 'book',     ready: true },
  { id: 'ssg',        name: 'SSG dhe Përmasat',               icon: 'pitch',    ready: true },
  { id: 'sequence',   name: 'Rregullat e Sekuencimit',        icon: 'arrows',   ready: true },
  { id: 'warmup',     name: 'Ngrohja',                        icon: 'flame',    ready: true },
  { id: 'prevention', name: 'Prevention',                     icon: 'shield',   ready: true },
  { id: 'strength',   name: 'Forcë / Fuqi',                   icon: 'weight',   ready: true },
  { id: 'speed',      name: 'Shpejtësi / Kondicion',          icon: 'bolt',     ready: true },
  { id: 'preseason',  name: 'Faza Përgatitore',               icon: 'flag',     ready: true },
  { id: 'tests',      name: 'Teste, GPS, VALD',               icon: 'gauge',    ready: true },
  { id: 'rtp',        name: 'Return-to-Play',                 icon: 'return',   ready: true },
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
