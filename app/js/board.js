// Tactical board: data model, animation maths and SVG drawing. No DOM access, so it can be unit tested.
// Coordinates are metres. A board has a main line of frames; each variation branches after main frame `at`.
//   board   { id, name, folder, note, pitch, len, wid, col: {a, b}, frames: [frame], vars: [{ id, name, at, frames }] }
//   frame   { sec, objs: [obj] }
//   obj     { id, k, x, y, ... }  k: p (player) | ball | cone | disc | pole | mann | goal | mini | hurdle | ladder | t | rect | ell | l (line)

export const PITCHES = {
  full: { name: 'Fushë e plotë', len: 105, wid: 68 },
  half: { name: 'Gjysmë fushe', len: 52.5, wid: 68 },
  box: { name: 'Zona e 16 metrave', len: 35, wid: 68 },
  grid: { name: 'Hapësirë me përmasa', len: 30, wid: 25 },
};
export const LINES = { pass: 'Pas', run: 'Vrapim', drib: 'Dribling', shot: 'Goditje', line: 'Vijë' };
export const TEAMS = { a: 'Skuadra A', b: 'Skuadra B', n: 'Neutral', g: 'Portier' };
export const GEAR = { ball: 'Top', cone: 'Kon', disc: 'Disk', pole: 'Shtyllë', mann: 'Manekin', mini: 'Portë e vogël', goal: 'Portë', hurdle: 'Pengesë', ladder: 'Shkallë' };
const SEC = 1.5, HOLD = 1;

// Formations as [depth 0-1 of own half, width 0-1]; keeper first.
export const FORMATIONS = {
  '4-3-3': [[.04, .5], [.3, .14], [.24, .37], [.24, .63], [.3, .86], [.55, .5], [.62, .28], [.62, .72], [.9, .15], [.94, .5], [.9, .85]],
  '4-4-2': [[.04, .5], [.3, .14], [.24, .37], [.24, .63], [.3, .86], [.62, .13], [.56, .38], [.56, .62], [.62, .87], [.92, .38], [.92, .62]],
  '4-2-3-1': [[.04, .5], [.3, .14], [.24, .37], [.24, .63], [.3, .86], [.5, .37], [.5, .63], [.74, .16], [.72, .5], [.74, .84], [.94, .5]],
  '3-5-2': [[.04, .5], [.25, .25], [.22, .5], [.25, .75], [.58, .08], [.5, .32], [.46, .5], [.5, .68], [.58, .92], [.92, .38], [.92, .62]],
};

const r1 = (n) => Math.round(n * 10) / 10;
let seq = 0;
export const oid = () => 'o' + Date.now().toString(36) + (seq++).toString(36);
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const unit = (b) => Math.max(b.len, b.wid) / 38;

export function newBoard({ id, name = 'Tabelë e re', pitch = 'full', len, wid, folder = '' }) {
  const p = PITCHES[pitch];
  return { id, name, folder, note: '', pitch, len: len || p.len, wid: wid || p.wid, col: { a: '#ff5a1f', b: '#1f4fd8' }, frames: [{ sec: SEC, objs: [] }], vars: [] };
}

export function formation(b, name, team) {
  const full = b.pitch === 'full', half = full ? b.len / 2 : b.len;
  return FORMATIONS[name].map(([d, w], i) => {
    const x = 1.5 + d * (half - 4), y = w * b.wid;
    return { id: oid(), k: 'p', team: i ? team : 'g', x: r1(team === 'b' ? b.len - x : x), y: r1(team === 'b' ? b.wid - y : y), label: String(i + 1) };
  });
}

// "4v4", "4v4+2", "5v5+GK": sides of a small-sided game; null when the text has no NvN.
export function parseFormat(s) {
  const m = /(\d+)\s*v\s*(\d+)/i.exec(s || '');
  return m ? { a: Number(m[1]), b: Number(m[2]) } : null;
}
export function parseSize(s) {
  const m = /(\d+(?:[.,]\d+)?)\s*(?:m\s*)?[x×]\s*(\d+(?:[.,]\d+)?)/i.exec(s || '');
  if (!m) return null;
  const [p, q] = [m[1], m[2]].map((v) => parseFloat(v.replace(',', '.')));
  return p >= 3 && q >= 3 && p <= 120 && q <= 120 ? { len: Math.max(p, q), wid: Math.min(p, q) } : null;
}

// Spread both teams and neutrals over a marked area (starting picture for an SSG).
export function placeTeams(b, na, nb, neutrals = 0, ball = true) {
  const col = (n, x0, x1, team) => Array.from({ length: n }, (_, i) => {
    const rows = Math.min(n, 4), cols = Math.ceil(n / rows), c = Math.floor(i / rows), inCol = Math.min(rows, n - c * rows);
    return { id: oid(), k: 'p', team, x: r1(b.len * (x0 + (x1 - x0) * ((c + .5) / cols))), y: r1(b.wid * ((i % rows) + 1) / (inCol + 1)), label: String(i + 1) };
  });
  const out = [...col(na, .06, .44, 'a'), ...col(nb, .56, .94, 'b')];
  for (let i = 0; i < neutrals; i++) out.push({ id: oid(), k: 'p', team: 'n', x: r1(b.len / 2), y: r1(b.wid * (i + 1) / (neutrals + 1)), label: 'N' });
  if (ball) out.push({ id: oid(), k: 'ball', x: r1(b.len / 2), y: r1(b.wid * .42) });
  return out;
}

export function countPlayers(frame) {
  const c = { a: 0, b: 0, n: 0, g: 0 };
  frame.objs.forEach((o) => { if (o.k === 'p') c[o.team]++; });
  return { ...c, all: c.a + c.b + c.n + c.g };
}

// ---------- Variations ----------
// The frames that play for a variation: main frames up to the branch point, then its own.
export function lineFrames(b, v = -1) {
  const x = b.vars[v];
  return x ? [...b.frames.slice(0, x.at + 1), ...x.frames] : b.frames;
}
// Frames that come after frame `i` of line `v`, on every line that passes through it.
export function laterFrames(b, v, i) {
  const x = b.vars[v];
  if (x && i > x.at) return x.frames.slice(i - x.at);
  return [...b.frames.slice(i + 1), ...b.vars.filter((y) => y.at >= i).flatMap((y) => y.frames)];
}
export const allFrames = (b) => [...b.frames, ...b.vars.flatMap((v) => v.frames)];

// ---------- Line geometry ----------
const quad = (l, t) => { const u = 1 - t, cx = l.cx ?? (l.x + l.x2) / 2, cy = l.cy ?? (l.y + l.y2) / 2; return { x: u * u * l.x + 2 * u * t * cx + t * t * l.x2, y: u * u * l.y + 2 * u * t * cy + t * t * l.y2 }; };
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lineMid = (l) => quad(l, .5);
// Control point that makes the curve pass through point m at its middle.
export const bendTo = (l, m) => ({ cx: r1(2 * m.x - (l.x + l.x2) / 2), cy: r1(2 * m.y - (l.y + l.y2) / 2) });

function carrier(frame, o, end, snap) {
  const ok = o.k === 'ball' ? ['pass', 'shot', 'drib'] : ['run', 'drib'];
  return frame.objs.filter((l) => l.k === 'l' && ok.includes(l.s) && dist(l, o) <= snap && (!end || dist({ x: l.x2, y: l.y2 }, end) <= snap))
    .sort((p, q) => dist(p, o) - dist(q, o))[0];
}

// Next frame: same picture, with players and ball already moved to the end of their arrows; arrows cleared.
export function nextFrame(b, frame) {
  const snap = unit(b) * 1.8;
  return { sec: frame.sec || SEC, objs: frame.objs.filter((o) => o.k !== 'l').map((o) => {
    const l = ['p', 'ball'].includes(o.k) && carrier(frame, o, null, snap);
    if (!l) return clone(o);
    // A ball that is carried stays beside the player instead of under them.
    const off = l.s === 'drib' && o.k === 'ball' ? { x: o.x - l.x, y: o.y - l.y } : { x: 0, y: 0 };
    return { ...clone(o), x: r1(l.x2 + off.x), y: r1(l.y2 + off.y) };
  }) };
}

export const duration = (frames) => frames.slice(0, -1).reduce((s, f) => s + (f.sec || SEC), 0) + HOLD;

// Picture at time t (seconds): objects move along their arrow when there is one, otherwise straight.
export function sceneAt(b, frames, t) {
  let i = 0;
  while (i < frames.length - 1 && t >= (frames[i].sec || SEC)) { t -= frames[i].sec || SEC; i++; }
  const A = frames[i], B = frames[i + 1];
  if (!B) return { i, objs: A.objs };
  const raw = Math.min(1, Math.max(0, t / (A.sec || SEC))), u = raw * raw * (3 - 2 * raw), snap = unit(b) * 1.8;
  const next = new Map(B.objs.filter((o) => o.k !== 'l').map((o) => [o.id, o]));
  const objs = A.objs.map((o) => {
    if (o.k === 'l') return { ...o, op: 1 - u * .75 };
    const n = next.get(o.id);
    if (!n) return { ...o, op: 1 - u };
    next.delete(o.id);
    const l = dist(o, n) > .2 && carrier(A, o, n, snap);
    const p = l ? quad(l, u) : null;
    // Keep the small offset between object and arrow at both ends.
    const x = p ? p.x + (o.x - l.x) * (1 - u) + (n.x - l.x2) * u : o.x + (n.x - o.x) * u;
    const y = p ? p.y + (o.y - l.y) * (1 - u) + (n.y - l.y2) * u : o.y + (n.y - o.y) * u;
    const mix = (k) => (n[k] == null ? {} : { [k]: (o[k] || 0) + (n[k] - (o[k] || 0)) * u });
    return { ...o, x, y, ...mix('rot'), ...mix('w'), ...mix('h') };
  });
  next.forEach((o) => objs.push({ ...o, op: u }));
  return { i, objs };
}

// ---------- Hit testing ----------
export function hit(b, objs, p, reach) {
  const u = unit(b); let best = null, bd = Infinity;
  for (const o of objs) {
    if (['l', 'rect', 'ell'].includes(o.k)) continue;
    const d = dist(o, p);
    if (d < Math.max(u * (o.k === 'goal' || o.k === 'ladder' ? 2.4 : 1.2), reach) && d < bd) { best = o; bd = d; }
  }
  if (best) return best;
  for (const o of objs) if (o.k === 'l') for (let t = 0; t <= 1; t += .05) { const d = dist(quad(o, t), p); if (d < Math.max(u * .7, reach * .8) && d < bd) { best = o; bd = d; } }
  if (best) return best;
  return [...objs].reverse().find((o) => ['rect', 'ell'].includes(o.k) && p.x >= o.x && p.x <= o.x + o.w && p.y >= o.y && p.y <= o.y + o.h) || null;
}

// ---------- SVG ----------
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
const f = (n) => Math.round(n * 100) / 100;
export function inkOn(c) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111' : '#fff';
}
export const teamColor = (b, t) => (t === 'n' ? '#ffd43b' : t === 'g' ? '#20242a' : hex(b.col?.[t], t === 'a' ? '#ff5a1f' : '#1f4fd8'));

function markings(b) {
  const L = b.len, W = b.wid, m = W / 2, out = [];
  const rect = (x, y, w, h) => out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`);
  rect(0, 0, L, W);
  if (b.pitch === 'grid') return out.join('');
  // Penalty area, goal area, spot, arc and goal at the end x = gx; s points into the pitch.
  const end = (gx, s) => {
    rect(s > 0 ? gx : gx - 16.5, m - 20.16, 16.5, 40.32); rect(s > 0 ? gx : gx - 5.5, m - 9.16, 5.5, 18.32);
    const px = gx + s * 11, ax = gx + s * 16.5;
    out.push(`<circle cx="${f(px)}" cy="${m}" r=".3" fill="#fff"/>`, `<path d="M${f(ax)} ${f(m - 7.31)}A9.15 9.15 0 0 ${s > 0 ? 1 : 0} ${f(ax)} ${f(m + 7.31)}"/>`);
    rect(s > 0 ? gx - 2 : gx, m - 3.66, 2, 7.32);
    [[0, 0], [0, W]].forEach(([, y]) => out.push(`<path d="M${f(gx + s)} ${y}A1 1 0 0 ${(s > 0) === (y === 0) ? 1 : 0} ${f(gx)} ${y ? y - 1 : 1}"/>`));
  };
  end(L, -1);
  if (b.pitch === 'full') {
    end(0, 1);
    out.push(`<path d="M${L / 2} 0V${W}"/><circle cx="${L / 2}" cy="${m}" r="9.15"/><circle cx="${L / 2}" cy="${m}" r=".3" fill="#fff"/>`);
  }
  if (b.pitch === 'half') out.push(`<path d="M0 ${m - 9.15}A9.15 9.15 0 0 1 0 ${m + 9.15}"/>`);
  return out.join('');
}

function drawLine(o, u, color = '#fff') {
  const N = 48, pts = Array.from({ length: N + 1 }, (_, i) => quad(o, i / N));
  let len = 0; for (let i = 1; i <= N; i++) len += dist(pts[i], pts[i - 1]);
  if (len < .3) return '';
  const w = u * (o.s === 'shot' ? .3 : .17), head = u * (o.s === 'shot' ? 1.05 : .85), e = pts[N], arrow = o.s !== 'line';
  let back = N; while (back > 0 && dist(pts[back], e) < head) back--;
  const q = pts[back], a = Math.atan2(e.y - q.y, e.x - q.x), stop = arrow ? { x: e.x - Math.cos(a) * head * .8, y: e.y - Math.sin(a) * head * .8 } : e;
  let body = pts.slice(0, back + 1);
  if (o.s === 'drib') {
    const waves = Math.max(2, Math.round(len / (u * 1.5))), fine = 160;
    body = [];
    for (let i = 0; i <= fine; i++) {
      const t = i / fine * (back / N), p = quad(o, t), p2 = quad(o, Math.min(1, t + .01)), n = Math.atan2(p2.y - p.y, p2.x - p.x) + Math.PI / 2;
      const amp = Math.sin(i / fine * waves * Math.PI * 2) * u * .32 * Math.min(1, (fine - i) / 12);
      body.push({ x: p.x + Math.cos(n) * amp, y: p.y + Math.sin(n) * amp });
    }
  }
  const d = 'M' + [...body, stop].map((p) => `${f(p.x)} ${f(p.y)}`).join('L');
  const tri = arrow ? `<path d="M${f(e.x)} ${f(e.y)}L${f(e.x - Math.cos(a - .42) * head)} ${f(e.y - Math.sin(a - .42) * head)}L${f(e.x - Math.cos(a + .42) * head)} ${f(e.y - Math.sin(a + .42) * head)}Z" fill="${color}" stroke="none"/>` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${o.s === 'run' ? ` stroke-dasharray="${f(u * .55)} ${f(u * .45)}"` : ''}/>${tri}`;
}

export function drawObj(b, o, u = unit(b)) {
  const at = (s) => `<g transform="translate(${f(o.x)} ${f(o.y)})${o.rot ? ` rotate(${f(o.rot)})` : ''}">${s}</g>`;
  const txt = (s, y, size, fill, extra = '') => `<text y="${f(y)}" font-size="${f(size)}" text-anchor="middle" fill="${fill}" stroke="none" font-weight="700" font-family="Barlow,system-ui,sans-serif" ${extra}>${esc(s)}</text>`;
  const c = hex(o.color, '');
  switch (o.k) {
    case 'p': { const k = teamColor(b, o.team), s = String(o.label || '');
      return at(`<circle r="${f(u)}" fill="${k}" stroke="#fff" stroke-width="${f(u * .16)}"/>${txt(s, u * .4, u * (s.length > 2 ? .85 : 1.15), inkOn(k))}${o.name ? txt(o.name, u * 2.05, u * .95, '#fff', `paint-order="stroke" style="paint-order:stroke;stroke:#14402a;stroke-width:${f(u * .22)}"`) : ''}`); }
    case 'ball': return at(`<circle r="${f(u * .5)}" fill="#fff" stroke="#111" stroke-width="${f(u * .12)}"/><circle r="${f(u * .17)}" fill="#111"/>`);
    case 'cone': return at(`<path d="M0 ${f(-u * .7)}L${f(u * .6)} ${f(u * .55)}H${f(-u * .6)}Z" fill="${c || '#ff8a1f'}" stroke="#fff" stroke-width="${f(u * .1)}" stroke-linejoin="round"/>`);
    case 'disc': return at(`<ellipse rx="${f(u * .55)}" ry="${f(u * .38)}" fill="${c || '#ffd43b'}" stroke="#7a5b00" stroke-width="${f(u * .1)}"/><ellipse rx="${f(u * .18)}" ry="${f(u * .12)}" fill="#7a5b00"/>`);
    case 'pole': return at(`<circle r="${f(u * .32)}" fill="${c || '#e03131'}" stroke="#fff" stroke-width="${f(u * .12)}"/><path d="M0 0L${f(u * .7)} ${f(-u * 1.1)}" stroke="${c || '#e03131'}" stroke-width="${f(u * .2)}" stroke-linecap="round"/>`);
    case 'mann': return at(`<circle cy="${f(-u * .72)}" r="${f(u * .32)}" fill="${c || '#ffe066'}"/><path d="M${f(-u * .55)} ${f(u * .8)}V${f(-u * .1)}Q0 ${f(-u * .55)} ${f(u * .55)} ${f(-u * .1)}V${f(u * .8)}Z" fill="${c || '#ffe066'}"/>`);
    case 'mini': return at(`<path d="M${f(u * .6)} ${f(-u)}H${f(-u * .4)}V${f(u)}H${f(u * .6)}" fill="#ffffff33" stroke="#fff" stroke-width="${f(u * .22)}" stroke-linejoin="round"/>`);
    case 'goal': return at(`<path d="M2 -3.66H0V3.66H2Z" fill="#ffffff40" stroke="#fff" stroke-width="${f(u * .24)}" stroke-linejoin="round"/>`);
    case 'hurdle': return at(`<path d="M${f(-u * .3)} ${f(-u * .9)}H0V${f(u * .9)}H${f(-u * .3)}" fill="none" stroke="${c || '#ffd43b'}" stroke-width="${f(u * .24)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    case 'ladder': { const n = 6, w = u * 5; return at(`<path d="M${f(-w / 2)} ${f(-u * .5)}H${f(w / 2)}M${f(-w / 2)} ${f(u * .5)}H${f(w / 2)}${Array.from({ length: n + 1 }, (_, i) => `M${f(-w / 2 + w * i / n)} ${f(-u * .5)}V${f(u * .5)}`).join('')}" fill="none" stroke="${c || '#ffd43b'}" stroke-width="${f(u * .14)}"/>`); }
    case 't': return at(txt(o.text, u * .4, u * 1.25, c || '#fff', `style="paint-order:stroke;stroke:#14402a;stroke-width:${f(u * .22)}"`));
    case 'rect': return `<rect x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${f(o.h)}" fill="${c || '#ffffff'}" fill-opacity=".18" stroke="${c || '#ffffff'}" stroke-width="${f(u * .13)}" stroke-dasharray="${f(u * .5)} ${f(u * .3)}"/>`;
    case 'ell': return `<ellipse cx="${f(o.x + o.w / 2)}" cy="${f(o.y + o.h / 2)}" rx="${f(o.w / 2)}" ry="${f(o.h / 2)}" fill="${c || '#ffffff'}" fill-opacity=".18" stroke="${c || '#ffffff'}" stroke-width="${f(u * .13)}"/>`;
    case 'l': return drawLine(o, u, c || '#fff');
    default: return '';
  }
}

const LAYER = { rect: 0, ell: 0, goal: 1, mini: 1, ladder: 1, l: 2, disc: 3, cone: 3, pole: 3, hurdle: 3, mann: 3, p: 4, ball: 5, t: 6 };
export const pad = (b) => Math.max(2.4, unit(b) * 1.1);
export const viewBox = (b) => { const p = pad(b); return [-p, -p, b.len + 2 * p, b.wid + 2 * p]; };

export function handles(o) {
  if (o.k === 'l') return [{ h: 's', x: o.x, y: o.y }, { h: 'm', ...lineMid(o) }, { h: 'e', x: o.x2, y: o.y2 }];
  if (o.k === 'rect' || o.k === 'ell') return [{ h: 'c', x: o.x + o.w, y: o.y + o.h }];
  return [];
}

function selection(b, o, u) {
  const ring = ['l', 'rect', 'ell'].includes(o.k) ? '' : `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="${f(u * (o.k === 'ladder' ? 2.9 : o.k === 'goal' ? 4 : 1.5))}" fill="none" stroke="#fff" stroke-width="${f(u * .14)}" stroke-dasharray="${f(u * .4)} ${f(u * .3)}"/>`;
  return ring + handles(o).map((h) => `<circle cx="${f(h.x)}" cy="${f(h.y)}" r="${f(u * .55)}" fill="#fff" stroke="#ff5a1f" stroke-width="${f(u * .2)}"/>`).join('');
}

// Inner SVG of a scene; `svg()` wraps it for thumbnails and exports.
export function inner(b, objs, selId) {
  const u = unit(b), [x, y, w, h] = viewBox(b), bands = Math.max(2, Math.round(b.len / 8) & ~1), bw = b.len / bands;
  const stripes = Array.from({ length: bands / 2 }, (_, i) => `<rect x="${f(i * 2 * bw)}" y="0" width="${f(bw)}" height="${f(b.wid)}" fill="#2a7a4b"/>`).join('');
  const sorted = objs.map((o, i) => [o, i]).sort((p, q) => (LAYER[p[0].k] ?? 3) - (LAYER[q[0].k] ?? 3) || p[1] - q[1]).map(([o]) => o);
  const s = selId && objs.find((o) => o.id === selId);
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#226b40"/>${stripes}
  <g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${f(Math.max(.12, u * .09))}">${markings(b)}</g>
  ${sorted.map((o) => (o.op != null && o.op < 1 ? `<g opacity="${f(o.op)}">${drawObj(b, o, u)}</g>` : drawObj(b, o, u))).join('')}${s ? selection(b, s, u) : ''}`;
}
export function svg(b, objs, { width, label } = {}) {
  const [x, y, w, h] = viewBox(b);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="pitch" viewBox="${f(x)} ${f(y)} ${f(w)} ${f(h)}"${width ? ` width="${width}" height="${Math.round(width * h / w)}"` : ''} role="img" aria-label="${esc(label || b.name)}">${inner(b, objs)}</svg>`;
}
export const thumb = (b) => svg(b, b.frames[0].objs);
