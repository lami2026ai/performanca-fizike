// Device storage (single user, offline). One versioned key; export/import JSON as backup.
// Base content = the coach's own documents (coach-data.js); Claude's drafts only fill gaps.
import { DEFAULT_CONFIG } from './defaults.js';
import { EXERCISE_DRAFT } from './library-data.js';
import { PRESEASON } from './content.js';
import { LIB_CATS, LIB_EX, SSG_V, SEQ } from './coach-data.js';

const SEED_VERSION = 2;
const KEY = 'fps.v1';
const clone = (x) => JSON.parse(JSON.stringify(x));
const COACH_SRC = 'Biblioteka e Ushtrimeve (dokumenti yt)';
// Old draft categories (v1) -> the coach's categories.
const CAT_MAP = { c1: 'k6', c2: 'k5', c3: 'k11', c4: 'k7', c5: 'k9', c6: 'k9', c7: 'k2', c8: 'k3', c9: 'k4', c10: 'k8', c11: 'k9' };
// Draft exercises kept because the coach's library has nothing like them (1-based, library-data order).
const GAP_DRAFTS = [7, 9, 18, 21, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 38, 39, 49, 50, 51, 54, 55, 56, 58, 60];

const coachSequence = () => ({ types: clone(SEQ.types), next: clone(SEQ.next), same: clone(SEQ.same), rules: clone(SEQ.rules) });
export const coachSSG = () => SSG_V.map((v) => ({ ...v }));

function fresh() {
  return { config: clone(DEFAULT_CONFIG), ssg: [], categories: [], exercises: [], players: [], loads: [], boards: [],
           week: { matchDate: '', days: {} },
           preseason: { refLoad: 2500, start: '', curve: clone(PRESEASON.curve) },
           sequence: coachSequence(), tests: [] };
}

// Fill keys that a newer version added, keep everything the coach saved.
function merge(saved) {
  const base = fresh();
  const s = { ...base, ...saved };
  s.config = { ...base.config };
  for (const k of Object.keys(base.config)) s.config[k] = { ...base.config[k], ...(saved.config?.[k] || {}) };
  return seed(s);
}

// Brings a store up to the coach's data once per SEED_VERSION. Never touches what the coach typed:
// untouched drafts (draft: true) are dropped unless they fill a gap; edited ones stay.
function seed(s) {
  if ((s.seed || 0) >= SEED_VERSION) return s;
  const keep = new Set(GAP_DRAFTS.map((n) => 'd' + n));
  s.exercises = s.exercises.filter((e) => !e.draft || keep.has(e.id));
  const have = new Set(s.exercises.map((e) => e.id));
  EXERCISE_DRAFT.forEach((e, i) => { const id = 'd' + (i + 1); if (keep.has(id) && !have.has(id)) s.exercises.push({ id, draft: true, ...e }); });
  s.exercises = s.exercises.map((e) => (CAT_MAP[e.cat] ? { ...e, cat: CAT_MAP[e.cat], ...(e.cat === 'c5' ? { ecc: true } : {}) } : e));
  const ids = new Set(s.exercises.map((e) => e.id));
  LIB_EX.forEach((e) => { if (!ids.has(e.id)) s.exercises.push({ ...e, src: COACH_SRC }); });
  s.categories = s.categories.filter((c) => !CAT_MAP[c.id]);
  const cids = new Set(s.categories.map((c) => c.id));
  s.categories = [...LIB_CATS.filter((c) => !cids.has(c.id)).map((c) => ({ ...c })), ...s.categories];
  // SSG: the coach's 33 variants replace the 4 CLAUDE.md examples (s1-s4); variants the coach added stay.
  s.ssg = s.ssg.filter((v) => !/^s[1-4]$/.test(v.id));
  const sids = new Set(s.ssg.map((v) => v.id));
  s.ssg = [...coachSSG().filter((v) => !sids.has(v.id)), ...s.ssg];
  // Sequencing: the coach's 14 stimuli, both matrices and 9 rules; rules the coach typed in v1 are kept.
  if (!s.sequence?.next) {
    const old = (s.sequence?.rules || []).filter((r) => typeof r === 'string' && r.trim()).map((r) => ({ t: r, p: '' }));
    s.sequence = coachSequence(); s.sequence.rules.push(...old);
  }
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

export const resetDefaults = () => ({ config: clone(DEFAULT_CONFIG), ssg: coachSSG() });

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export async function askPersistent() {
  try { return await navigator.storage?.persist?.(); } catch { return false; }
}
