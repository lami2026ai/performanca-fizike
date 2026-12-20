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
