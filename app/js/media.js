// Offline exports with no libraries: PNG, GIF, video, and an A4 session sheet as PDF.
// PDF pages are pictures of the sheet, so the preview and the file are identical (and it works inside the Android app, where window.print does not).
import * as B from './board.js';

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Figura nuk u krijua.'))), type, q));

function loadSVG(markup) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img); img.onerror = () => no(new Error('Vizatimi nuk u lexua.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
  });
}
const boardImage = (b, objs, width) => loadSVG(B.svg(b, objs, { width }));

export async function boardPNG(b, objs, width = 1600) {
  const img = await boardImage(b, objs, width), c = canvas(img.width, img.height);
  c.getContext('2d').drawImage(img, 0, 0);
  return toBlob(c, 'image/png');
}

// ---------- GIF ----------
export function lzw(min, px) {
  let out = new Uint8Array(px.length + 64), n = 0, cur = 0, bits = 0, size = min + 1;
  const clear = 1 << min, dict = new Map(); let next = clear + 2;
  const byte = (v) => { if (n === out.length) { const t = new Uint8Array(n * 2); t.set(out); out = t; } out[n++] = v; };
  const emit = (c) => { cur |= c << bits; bits += size; while (bits >= 8) { byte(cur & 255); cur >>>= 8; bits -= 8; } };
  emit(clear);
  let p = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = px[i], key = (p << 8) | k, d = dict.get(key);
    if (d !== undefined) { p = d; continue; }
    emit(p);
    if (next === 4096) { emit(clear); dict.clear(); size = min + 1; next = clear + 2; }
    else { if (next === 1 << size) size++; dict.set(key, next++); }
    p = k;
  }
  emit(p); emit(clear + 1); if (bits) byte(cur & 255);
  return out.subarray(0, n);
}

function palette(images) {
  const h = new Map();
  for (const d of images) for (let i = 0; i < d.length; i += 12) { const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3); h.set(k, (h.get(k) || 0) + 1); }
  const top = [...h.entries()].sort((a, b) => b[1] - a[1]).slice(0, 256).map(([k]) => [(k >> 10) << 3 | 4, ((k >> 5) & 31) << 3 | 4, (k & 31) << 3 | 4]);
  const cache = new Int16Array(32768).fill(-1);
  return { top, find(r, g, b) {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    if (cache[k] < 0) { let bd = Infinity; top.forEach((c, i) => { const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < bd) { bd = d; cache[k] = i; } }); }
    return cache[k];
  } };
}

export async function boardGIF(b, frames, onProgress, { width = 640, fps = 10 } = {}) {
  const total = Math.ceil(B.duration(frames) * fps); let c, g, pal; const chunks = [];
  const shot = async (i) => {
    const img = await boardImage(b, B.sceneAt(b, frames, i / fps).objs, width);
    if (!c) { c = canvas(img.width, img.height); g = c.getContext('2d', { willReadFrequently: true }); }
    g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data;
  };
  pal = palette([await shot(0), await shot(Math.floor(total / 2)), await shot(total - 1)]);
  const w16 = (v) => [v & 255, v >> 8];
  const table = new Uint8Array(768); pal.top.forEach((x, i) => table.set(x, i * 3));
  chunks.push(new Uint8Array([71, 73, 70, 56, 57, 97, ...w16(c.width), ...w16(c.height), 0xF7, 0, 0]), table,
    new Uint8Array([0x21, 0xFF, 11, ...[...'NETSCAPE2.0'].map((x) => x.charCodeAt(0)), 3, 1, 0, 0, 0]));
  for (let i = 0; i < total; i++) {
    const d = await shot(i), px = new Uint8Array(c.width * c.height);
    for (let j = 0, k = 0; j < px.length; j++, k += 4) px[j] = pal.find(d[k], d[k + 1], d[k + 2]);
    chunks.push(new Uint8Array([0x21, 0xF9, 4, 0, ...w16(Math.round(100 / fps)), 0, 0, 0x2C, 0, 0, 0, 0, ...w16(c.width), ...w16(c.height), 0, 8]));
    const z = lzw(8, px);
    for (let s = 0; s < z.length; s += 255) { const part = z.subarray(s, s + 255); chunks.push(new Uint8Array([part.length]), part.slice()); }
    chunks.push(new Uint8Array([0]));
    onProgress?.((i + 1) / total);
  }
  chunks.push(new Uint8Array([0x3B]));
  return new Blob(chunks, { type: 'image/gif' });
}

// ---------- Video ----------
export const videoType = () => (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream
  ? ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) : null) || null;

export async function boardVideo(b, frames, onProgress) {
  const type = videoType(); if (!type) throw new Error('Kjo pajisje nuk regjistron video. Përdor GIF.');
  const first = await boardImage(b, B.sceneAt(b, frames, 0).objs, 1280);
  const c = canvas(first.width & ~1, first.height & ~1), g = c.getContext('2d');
  g.drawImage(first, 0, 0);
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 5e6 }), parts = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const stopped = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = () => no(new Error('Regjistrimi dështoi.')); });
  rec.start();
  const len = B.duration(frames), t0 = performance.now();
  for (let t = 0; t < len; t = (performance.now() - t0) / 1000) {
    g.drawImage(await boardImage(b, B.sceneAt(b, frames, t).objs, 1280), 0, 0);
    onProgress?.(Math.min(1, t / len));
    await new Promise((ok) => setTimeout(ok, 15));
  }
  rec.stop(); await stopped;
  return new Blob(parts, { type: type.split(';')[0] });
}

// ---------- A4 sheet ----------
const PW = 1240, PH = 1754, M = 76;
const font = (w, s, cond) => `${w} ${s}px ${cond ? '"Barlow Condensed",' : ''}Barlow,system-ui,sans-serif`;

function wrap(g, text, width) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > width) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}

// sheet = { title, sub, facts: [[label, value]], goal, items: [{ name, min, board, lines: [[label, text]] }], notes }
export async function sheetPages(sheet) {
  await document.fonts?.ready;
  const pages = []; let c, g, y;
  const page = () => {
    c = canvas(PW, PH); g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH); g.textBaseline = 'top'; pages.push(c); y = M;
    if (pages.length > 1) { g.font = font(600, 22); g.fillStyle = '#5d6661'; g.fillText(sheet.title, M, y); y += 46; }
  };
  const room = (h) => { if (y + h > PH - M - 30) page(); };
  const text = (s, x, w, fnt, color, lh) => { g.font = fnt; for (const l of wrap(g, s, w)) { room(lh); g.font = fnt; g.fillStyle = color; g.fillText(l, x, y); y += lh; } };
  page();
  g.fillStyle = '#0b4d33'; g.fillRect(0, 0, PW, 176);
  g.fillStyle = '#fff'; let ts = 60; do { g.font = font(700, ts, true); ts -= 2; } while (g.measureText(sheet.title).width > PW - 2 * M && ts > 26);
  g.fillText(sheet.title, M, 44); g.font = font(500, 27); g.fillText(sheet.sub, M, 116); y = 204;
  const cw = (PW - 2 * M) / Math.max(1, sheet.facts.length);
  sheet.facts.forEach(([l, v], i) => { g.fillStyle = '#5d6661'; g.font = font(500, 21); g.fillText(l, M + i * cw, y); g.fillStyle = '#121614'; g.font = font(600, 30); g.fillText(String(v), M + i * cw, y + 26); });
  if (sheet.facts.length) y += 84;
  if (sheet.goal) { text(sheet.goal, M, PW - 2 * M, font(500, 26), '#121614', 35); y += 12; }

  for (const [i, it] of sheet.items.entries()) {
    let img = null, iw = 0, ih = 0;
    if (it.board) { img = await boardImage(it.board, it.board.frames[0].objs, 900); const k = Math.min(430 / img.width, 330 / img.height); iw = img.width * k; ih = img.height * k; }
    const tx = M + (img ? 460 : 0), tw = PW - M - tx;
    g.font = font(500, 23);
    const rows = it.lines.map(([l, t]) => wrap(g, `${l}: ${t}`, tw)), body = rows.reduce((s, r) => s + r.length * 31 + 4, 0);
    room(Math.min(70 + Math.max(ih, body), PH - 2 * M - 90));
    g.fillStyle = '#d5dbd7'; g.fillRect(M, y, PW - 2 * M, 2); y += 16;
    g.font = font(700, 34, true); const mw = it.min ? g.measureText(`${it.min} min`).width + 24 : 0;
    g.fillStyle = '#121614'; if (it.min) g.fillText(`${it.min} min`, PW - M - mw + 24, y);
    const names = wrap(g, `${i + 1}. ${it.name}`, PW - 2 * M - mw); names.forEach((n) => { g.fillText(n, M, y); y += 40; }); y += 8;
    const top = y, onPage = pages.length;
    if (img) g.drawImage(img, M, y, iw, ih);
    rows.forEach((r, k) => { r.forEach((l, n) => {
      room(31); g.font = font(500, 23);
      const lab = it.lines[k][0] + ':', isLab = n === 0;
      g.fillStyle = '#121614'; g.fillText(l, tx, y);
      if (isLab) { g.fillStyle = '#5d6661'; const lw = g.measureText(lab).width; g.clearRect(tx, y, lw, 30); g.fillStyle = '#fff'; g.fillRect(tx, y, lw, 30); g.fillStyle = '#5d6661'; g.fillText(lab, tx, y); }
      y += 31;
    }); y += 4; });
    if (pages.length === onPage) y = Math.max(y, top + ih);
    y += 20;
  }
  if (sheet.notes) { room(110); g.fillStyle = '#d5dbd7'; g.fillRect(M, y, PW - 2 * M, 2); y += 16; g.font = font(700, 34, true); g.fillStyle = '#121614'; g.fillText('Vëzhgime', M, y); y += 46; text(sheet.notes, M, PW - 2 * M, font(500, 24), '#121614', 33); }
  pages.forEach((p, i) => { const q = p.getContext('2d'); q.font = font(500, 20); q.fillStyle = '#5d6661'; q.fillText(`Faqja ${i + 1} nga ${pages.length}`, M, PH - 56); });
  return pages;
}

export async function pagesToPDF(pages) {
  const enc = new TextEncoder(), parts = [], offs = []; let pos = 0;
  const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); pos += u.length; };
  const obj = (n, head, data) => { offs[n] = pos; put(`${n} 0 obj\n${head}\n`); if (data) { put('stream\n'); put(data); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n');
  const N = pages.length, id = (i, k) => 3 + i * 3 + k;
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => `${id(i, 0)} 0 R`).join(' ')}]>>`);
  for (const [i, c] of pages.entries()) {
    const jpg = new Uint8Array(await (await toBlob(c, 'image/jpeg', .9)).arrayBuffer()), draw = enc.encode('q 595 0 0 842 0 0 cm /I Do Q');
    obj(id(i, 0), `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ${id(i, 1)} 0 R/Resources<</XObject<</I ${id(i, 2)} 0 R>>>>>>`);
    obj(id(i, 1), `<</Length ${draw.length}>>`, draw);
    obj(id(i, 2), `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
  }
  const xref = pos, count = 3 + N * 3;
  put(`xref\n0 ${count}\n0000000000 65535 f \n${Array.from({ length: count - 1 }, (_, i) => String(offs[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
