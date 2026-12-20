// Device storage (single user, offline). One versioned key; export/import JSON as backup.
import { DEFAULT_CONFIG, DEFAULT_SSG, DEFAULT_CATEGORIES } from './defaults.js';

const KEY = 'fps.v1';
const clone = (x) => JSON.parse(JSON.stringify(x));

function fresh() {
  return { config: clone(DEFAULT_CONFIG), ssg: clone(DEFAULT_SSG), categories: clone(DEFAULT_CATEGORIES),
           exercises: [], players: [], loads: [] };
}

// Fill keys that a newer version added, keep everything the coach saved.
function merge(saved) {
  const base = fresh();
  const s = { ...base, ...saved };
  s.config = { ...base.config };
  for (const k of Object.keys(base.config)) s.config[k] = { ...base.config[k], ...(saved.config?.[k] || {}) };
  return s;
}

export function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? merge(JSON.parse(raw)) : fresh(); }
  catch { return fresh(); }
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
