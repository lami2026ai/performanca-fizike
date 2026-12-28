// Pure formulas and rules. No DOM, no storage: every threshold comes in as an argument
// so the coach's values (config) are never hard-coded here.

const round = (x, d = 0) => { const f = 10 ** d; return Math.round(x * f) / f; };

// ---------- SSG ----------
export const ssgArea = (length, width) => length * width;

// m²/player uses ALL players on the pitch, neutrals included.
export const m2PerPlayer = (length, width, players, neutrals = 0) => {
  const n = Number(players) + Number(neutrals || 0);
  return n > 0 ? ssgArea(length, width) / n : NaN;
};

export const ssgIndex = (codPct, neuroPct) => Number(codPct) + Number(neuroPct);

// thr = { no: 80, limited: 50 } from config.
export function ssgVerdict(index, afterHeavy, thr) {
  if (!afterHeavy) {
    return { code: 'po', label: 'Po', reason: 'Nuk ka stimul të rëndë (ekscentrik ose eksploziv) para kësaj loje, ndaj indeksi nuk e kufizon.' };
  }
  if (index >= thr.no) {
    return { code: 'jo', label: 'Jo', reason: `Indeksi ${index} ≥ ${thr.no}: shumë frenime dhe shpërthime për këmbë që sapo kanë bërë stimul të rëndë.` };
  }
  if (index >= thr.limited) {
    return { code: 'kufizuar', label: 'Kufizuar', reason: `Indeksi ${index} është ${thr.limited}–${thr.no - 1}: lejohet me gjysmën e vëllimit.` };
  }
  return { code: 'po', label: 'Po', reason: `Indeksi ${index} < ${thr.limited}: ngarkesa neuromuskulare dhe COD është e moderuar.` };
}

// Pitch size from a target m²/player, for each length:width ratio in [rMin, rMax].
export function dimsFromTarget(targetM2, totalPlayers, rMin, rMax, steps = 2) {
  const area = targetM2 * totalPlayers;
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const r = rMin + (rMax - rMin) * (i / steps);
    const width = Math.sqrt(area / r);
    const length = r * width;
    const L = Math.round(length), W = Math.round(width);
    out.push({ ratio: round(r, 2), length: L, width: W, area: L * W, m2pp: round((L * W) / totalPlayers, 1) });
  }
  return out;
}

// ---------- Distance: acceleration vs max speed ----------
// thr = { accelMax: 25, maxSpeedFrom: 30 }
export function distanceType(meters, thr) {
  if (meters < thr.accelMax) return { code: 'accel', label: 'Akselerim', reason: `${meters} m < ${thr.accelMax} m: lojtari nuk arrin shpejtësinë maksimale.` };
  if (meters < thr.maxSpeedFrom) return { code: 'transition', label: 'Shpejtësi maksimale (kufi)', reason: `${meters} m është mes ${thr.accelMax} dhe ${thr.maxSpeedFrom} m: fillon shpejtësia maksimale, por me pak kohë në të.` };
  return { code: 'maxspeed', label: 'Shpejtësi maksimale', reason: `${meters} m ≥ ${thr.maxSpeedFrom} m: ka hapësirë për të arritur dhe mbajtur shpejtësinë maksimale.` };
}

// ---------- Load ----------
export const srpe = (rpe, minutes) => Number(rpe) * Number(minutes);

const dayNum = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };

// Rolling-average ACWR: acute = total load of the last `acuteDays` days (ending `onDate`),
// chronic = average load per `acuteDays` block over the last `chronicDays` days.
export function acwr(entries, onDate, acuteDays = 7, chronicDays = 28) {
  const t = dayNum(onDate);
  let acute = 0, chronic = 0, span = 0;
  for (const e of entries) {
    const age = t - dayNum(e.date);
    if (age < 0) continue;
    span = Math.max(span, age + 1);
    const load = srpe(e.rpe, e.minutes);
    if (age < acuteDays) acute += load;
    if (age < chronicDays) chronic += load;
  }
  const chronicAvg = chronic / (chronicDays / acuteDays);
  // `complete` is false until there are `chronicDays` days of history: the ratio is then not reliable.
  return { acute, chronic: round(chronicAvg, 1), ratio: chronicAvg > 0 ? round(acute / chronicAvg, 2) : null, days: Math.min(span, chronicDays), complete: span >= chronicDays };
}

export function acwrSignal(r, thr, chronicDays) {
  if (r.ratio != null && !r.complete) {
    return { code: 'none', label: `${r.days}/${chronicDays} ditë`, reason: `Vetëm ${r.days} ditë të dhëna; ACWR bëhet i besueshëm pas ${chronicDays} ditësh.` };
  }
  return acwrZone(r.ratio, thr);
}

// thr = { low: 0.8, safe: 1.3, caution: 1.5 }
export function acwrZone(ratio, thr) {
  if (ratio == null) return { code: 'none', label: 'Pa të dhëna', reason: 'Nuk ka ngarkesë kronike (28 ditë) për ta krahasuar.' };
  if (ratio < thr.low) return { code: 'low', label: 'E ulët', reason: `ACWR ${ratio} < ${thr.low}: ngarkesa e javës është shumë nën mesataren; rrezik i nënpërgatitjes.` };
  if (ratio <= thr.safe) return { code: 'safe', label: 'E sigurt', reason: `ACWR ${ratio} brenda ${thr.low}–${thr.safe}.` };
  if (ratio <= thr.caution) return { code: 'caution', label: 'Kujdes', reason: `ACWR ${ratio} mes ${thr.safe} dhe ${thr.caution}: rritje e shpejtë e ngarkesës.` };
  return { code: 'high', label: 'Rrezik i lartë', reason: `ACWR ${ratio} > ${thr.caution}: kërcim i madh i ngarkesës kundrejt muajit të fundit.` };
}

// ---------- Eccentric / muscle state ----------
// daysToMatch: N in MD-N. minDays from config (4 = ≥72 h).
export function eccentricCheck(daysToMatch, muscle, minDays) {
  if (muscle === 'pain') {
    return { code: 'jo', label: 'Jo', reason: 'Dhimbje e fortë: pushim i zonës dhe vlerësim nga stafi mjekësor. Aplikacioni nuk zëvendëson diagnozën.' };
  }
  if (daysToMatch < minDays) {
    return { code: 'kufizuar', label: 'Kufizuar', reason: `MD-${daysToMatch}: më pak se ${minDays} ditë (72 orë) para ndeshjes. Vetëm izometrik, koncentrik i lehtë, aktivizim.` };
  }
  if (muscle === 'loaded') {
    return { code: 'kufizuar', label: 'Kufizuar', reason: `MD-${daysToMatch} lejon ekscentrik, por muskuli është i ngarkuar: izometrik me 40–50% përpjekje.` };
  }
  return { code: 'po', label: 'Po', reason: `MD-${daysToMatch} (≥ ${minDays} ditë) dhe muskul i freskët: ekscentrik i plotë.` };
}

// ---------- Microcycle ----------
// Offset of a date from match day in days: -4 = MD-4, 0 = MD, +1 = MD+1.
// ---------- Attendance and session plan ----------
// att codes: p present, v late, m missing, a excused, l injured. Rate = (present + late) / marked sessions.
export function attendance(days, playerId) {
  const c = { p: 0, v: 0, m: 0, a: 0, l: 0, total: 0, rate: 0 };
  for (const d of Object.values(days)) { const s = d.att?.[playerId]; if (s in c && s.length === 1) { c[s]++; c.total++; } }
  c.rate = c.total ? Math.round((c.p + c.v) / c.total * 100) : 0;
  return c;
}
// Who gets the session's load: everyone except players marked missing, excused or injured.
export const trained = (players, att = {}) => players.filter((p) => !['m', 'a', 'l'].includes(att[p.id]));
export const sessionMinutes = (items) => (items || []).reduce((s, it) => s + (Number(it.min) || 0), 0);

export const mdOffset = (dateIso, matchIso) => dayNum(dateIso) - dayNum(matchIso);
export const mdLabel = (off) => (off === 0 ? 'MD' : off < 0 ? `MD${off}` : `MD+${off}`);

// Reads a library "vendi në javë" text ("MD-4 / MD-3", "Deri MD-1", "Çdo ditë", "MD-4 ose më herët")
// and says whether day N (as in MD-N, N > 0) fits it. null = text gives no rule.
export function mdFits(mdText, n) {
  const t = String(mdText || '').toLowerCase();
  if (!t.trim()) return null;
  if (t.includes('çdo ditë') || t.includes('cdo dite')) return true;
  const nums = [...t.matchAll(/md-(\d+)/g)].map((m) => Number(m[1]));
  if (!nums.length) return null;
  if (t.includes('deri')) return n >= Math.min(...nums);
  if (t.includes('më herët') || t.includes('me heret')) return n >= Math.min(...nums);
  return nums.includes(n);
}

const RANK = { po: 0, kufizuar: 1, jo: 2 };
export const worst = (list) => list.reduce((w, r) => (RANK[r.code] > RANK[w.code] ? r : w), { code: 'po', label: 'Po', reason: 'Asnjë kundërshti me rregullat.' });

// Check one exercise placed on a day. cat = its category, minDays = eccentric rule.
export function placeCheck(exercise, category, off, minDays, eccentricCatId) {
  const name = exercise.name, ecc = exercise.ecc || exercise.cat === eccentricCatId;
  if (off === 0) return { code: 'kufizuar', label: 'Kufizuar', reason: `${name}: dita e ndeshjes, vetëm aktivizim.` };
  if (off > 0) {
    if (ecc) return { code: 'jo', label: 'Jo', reason: `${name}: ekscentrik ditën pas ndeshjes, kur muskuli është ende i ngarkuar.` };
    return { code: 'po', label: 'Po', reason: `${name}: pas ndeshjes, zgjidh dozë sipas minutave të luajtura.` };
  }
  const n = -off;
  if (ecc && n < minDays) {
    return { code: 'jo', label: 'Jo', reason: `${name}: ekscentrik në MD-${n}, më pak se ${minDays} ditë (72 orë) para ndeshjes.` };
  }
  const fit = mdFits(exercise.md || category?.md, n);
  if (fit === false) return { code: 'kufizuar', label: 'Kufizuar', reason: `${name}: Biblioteka e vendos në "${exercise.md || category?.md}", jo në MD-${n}.` };
  return { code: 'po', label: 'Po', reason: `${name}: përshtatet me MD-${n}.` };
}

// ---------- Sequencing (coach's matrices) ----------
const LABEL = { po: 'Po', kufizuar: 'Kufizuar', jo: 'Jo' };
// matrix: { "i|j": {v, why} }, i = yesterday (or first stimulus), j = today (or second).
export function seqVerdict(matrix, i, j) {
  const c = matrix?.[`${i}|${j}`];
  return c ? { code: c.v, label: LABEL[c.v], reason: c.why || '' } : null;
}

// Checks a day's stimuli against the day before, the match the day after, and each other (same day).
// y, t = stimulus indexes of yesterday's and today's work; matchIdx = index of "Ndeshje".
export function dayChecks({ next, same, types }, y, t, { matchYesterday = false, matchTomorrow = false, matchIdx = 13 } = {}) {
  const out = [], seen = new Set(), add = (r, pre) => {
    if (!r || r.code === 'po') return; const k = pre + r.reason; if (seen.has(k)) return; seen.add(k);
    out.push({ ...r, reason: `${pre}: ${r.reason}` });
  };
  const ys = [...new Set(matchYesterday ? [...y, matchIdx] : y)], ts = [...new Set(t)];
  for (const a of ys) for (const b of ts) add(seqVerdict(next, a, b), `Dje ${types[a]} → sot ${types[b]}`);
  if (matchTomorrow) for (const a of ts) add(seqVerdict(next, a, matchIdx), `Sot ${types[a]} → nesër ndeshje`);
  for (let i = 0; i < ts.length; i++) for (let k = i + 1; k < ts.length; k++) add(seqVerdict(same, ts[i], ts[k]), `Në të njëjtën ditë ${types[ts[i]]} + ${types[ts[k]]}`);
  return out;
}

// SSG "reasonable limit" (coach's SSG doc, section 6): too much space for the format.
// variants = SSG list; perSide = players per team; m2 = m² per player of the pitch being checked.
export function ssgLimit(variants, perSide, m2, maxSmall = 200) {
  const out = [];
  if (perSide < 6 && m2 > maxSmall) out.push(`Mbi ${maxSmall} m²/lojtar te një format nën 6v6: loja shpërndahet dhe humbet kontakti.`);
  const up = variants.find((v) => v.format === `${perSide + 2}v${perSide + 2}` && /standard/i.test(v.variant));
  if (up) {
    const ref = m2PerPlayer(up.length, up.width, up.players, up.neutrals);
    if (m2 > ref) out.push(`Më shumë hapësirë se ${up.format} Standard (${Math.round(ref)} m²/lj), dy kategori më lart: zgjidh formatin më të madh.`);
  }
  return out;
}

// ---------- Preseason ----------
// Weekly sRPE targets from a reference week and the coach's volume curve (% of reference).
export const weeklyTargets = (refLoad, curve) => curve.map((w) => Math.round((refLoad * w.vol) / 100));

// ---------- Tests ----------
export function testChange(prev, cur, lowerIsBetter) {
  if (prev == null || !Number.isFinite(prev) || prev === 0) return null;
  const pct = ((cur - prev) / Math.abs(prev)) * 100;
  return { pct: round(pct, 1), better: lowerIsBetter ? pct < 0 : pct > 0 };
}

// CSV: date,player,test,value (comma or semicolon; header row optional).
export function parseCSV(text) {
  const rows = [];
  for (const line of String(text).split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sep = line.includes(';') ? ';' : line.includes('\t') ? '\t' : ',';
    const c = line.split(sep).map((x) => x.trim());
    if (c.length < 4 || !/^\d{4}-\d{2}-\d{2}$/.test(c[0])) continue;
    const v = parseFloat(c[3].replace(',', '.'));
    if (Number.isFinite(v)) rows.push({ date: c[0], player: c[1], test: c[2], value: v });
  }
  return rows;
}
