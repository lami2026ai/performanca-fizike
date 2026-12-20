// Device storage (single user, offline). One versioned key; export/import JSON as backup.
import { DEFAULT_CONFIG, DEFAULT_SSG, DEFAULT_CATEGORIES } from './defaults.js';
import { SEED_VERSION, CATEGORY_DRAFT, EXERCISE_DRAFT } from './library-data.js';
import { PRESEASON } from './content.js';

// 14 stimulus types for the sequencing matrix (draft: the 11 categories + 3). Editable in the app.
const SEQ_TYPES = [...DEFAULT_CATEGORIES.map((c) => c.name), 'SSG intensive (indeks ≥50)', 'Ndeshje', 'Pushim / rikuperim'];
// Only cells that follow from the rules in CLAUDE.md; the rest waits for the coach's matrix.
const HEAVY = ['Forcë maksimale', 'Fuqi eksplozive', 'Ekscentrik', 'RSA', 'Shpejtësi / Akselerim'];
const SEQ_MATRIX = Object.fromEntries(HEAVY.map((h) => [`${SEQ_TYPES.indexOf(h)}|${SEQ_TYPES.indexOf('SSG intensive (indeks ≥50)')}`,
  { v: 'kufizuar', why: 'Pas stimuli të rëndë: SSG me indeks ≥80 Jo, 50–79 me gjysmën e vëllimit, <50 Po (shih dritaren SSG).' }]));

const KEY = 'fps.v1';
const clone = (x) => JSON.parse(JSON.stringify(x));

function fresh() {
  return { config: clone(DEFAULT_CONFIG), ssg: clone(DEFAULT_SSG), categories: clone(DEFAULT_CATEGORIES),
           exercises: [], players: [], loads: [],
           week: { matchDate: '', days: {} },
           preseason: { refLoad: 2500, start: '', curve: clone(PRESEASON.curve) },
           sequence: { types: clone(SEQ_TYPES), matrix: clone(SEQ_MATRIX), rules: [] },
           tests: [] };
}

// Fill keys that a newer version added, keep everything the coach saved.
function merge(saved) {
  const base = fresh();
  const s = { ...base, ...saved };
  s.config = { ...base.config };
  for (const k of Object.keys(base.config)) s.config[k] = { ...base.config[k], ...(saved.config?.[k] || {}) };
  return seed(s);
}

// Adds the draft library once: fills only empty category fields, never overwrites the coach's work.
function seed(s) {
  if ((s.seed || 0) >= SEED_VERSION) return s;
  s.categories = s.categories.map((c) => {
    const d = CATEGORY_DRAFT[c.id]; if (!d) return c;
    return { ...c, stimulus: c.stimulus || d.stimulus, md: c.md || d.md, recovery: c.recovery || d.recovery };
  });
  const have = new Set(s.exercises.map((e) => e.id));
  EXERCISE_DRAFT.forEach((e, i) => { const id = 'd' + (i + 1); if (!have.has(id)) s.exercises.push({ id, draft: true, ...e }); });
  s.seed = SEED_VERSION;
  return s;
}

export function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? merge(JSON.parse(raw)) : seed(fresh()); }
  catch { return seed(fresh()); }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export const exportJSON = (state) => JSON.stringify({ app: 'fps', version: 1, saved: new Date().toISOString(), data: state }, null, 1);

export function importJSON(text) {
  const obj = JSON.parse(text);
  if (!obj || obj.app !== 'fps' || !obj.data) throw new Error('Skedari nuk është kopje rezervë e këtij aplikacioni.');
  return merge(obj.data);
}

export const resetDefaults = fresh;

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export async function askPersistent() {
  try { return await navigator.storage?.persist?.(); } catch { return false; }
}
