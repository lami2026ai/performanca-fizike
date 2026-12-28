import * as L from './logic.js';
import { MENU, PLANNED } from './defaults.js';
import * as S from './store.js';
import { PAGES, PRESEASON } from './content.js';
import { DOCS, MANUAL, PLAN4, SSG_OVER } from './coach-data.js';
import { thumb } from './board.js';
import { boardWindows } from './board-ui.js';
import { teamWindows } from './team-ui.js';

let state = S.load();
// Inside the Android app (Capacitor) the files ship with the APK; native plugins replace browser downloads.
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const APK_URL = 'https://github.com/lami2026ai/performanca-fizike/releases/latest/download/performanca-fizike.apk';
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : d; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const persist = () => { if (!S.save(state)) toast('Ruajtja dështoi: memoria e pajisjes mund të jetë plot.'); };
const badge = (r) => `<span class="v ${r.code}">${esc(r.label)}</span>`;

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2600);
}

const ICONS = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  book: '<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z"/>',
  pitch: '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/>',
  board: '<rect x="3" y="4" width="18" height="14" rx="1"/><circle cx="8" cy="13" r="1.6"/><path d="M10.5 11.5L16 8M13 8h3v3M9 21l3-3 3 3"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5.2a3 3 0 010 5.6M17.5 14.4c2.2.7 3.5 2.6 3.5 5.6"/>',
  arrows: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  flame: '<path d="M12 3c1 4 5 6 5 11a5 5 0 01-10 0c0-3 2-4 2-7 2 1 3 3 3 5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  weight: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  gauge: '<path d="M4 16a8 8 0 1116 0"/><path d="M12 16l4-5"/>',
  return: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="M7 12.5l3 3 7-7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
};
const icon = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${ICONS[k]}</svg>`;

// iPhone and iPad (iPadOS reports itself as a Mac with a touch screen).
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Saves a file: download in the browser, share sheet inside the Android app and on iPhone (installed web apps there cannot download).
async function saveFile(name, blob) {
  if (NATIVE) {
    const { Filesystem, Share } = window.Capacitor.Plugins;
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => no(new Error('Skedari nuk u lexua.')); r.readAsDataURL(blob); });
    const { uri } = await Filesystem.writeFile({ path: name, data, directory: 'CACHE' });
    try { await Share.share({ title: name, files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message || '')) throw e; }
    return;
  }
  if (IOS) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (e) {
        if (e.name === 'AbortError') return;
        // A long export outlives the tap that started it; iOS then wants a new tap before it opens the share sheet.
        openDialog(`<h3>Skedari është gati</h3><p>${esc(name)}</p><div class="row"><button class="btn" value="ok">Ruaj ose dërgo</button><button class="btn ghost" value="cancel">Anulo</button></div>`,
          () => { navigator.share({ files: [file] }).catch((x) => { if (x.name !== 'AbortError') toast('Skedari nuk u dërgua.'); }); });
        return;
      }
    }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

// ---------- Dialog helper (no alert/confirm) ----------
function openDialog(html, onSubmit) {
  const dlg = $('#dlg'), form = $('#dlgForm');
  form.innerHTML = html;
  form.onsubmit = (e) => {
    e.preventDefault();
    const act = e.submitter?.value;
    if (act === 'cancel') return dlg.close();
    if (onSubmit(new FormData(form), act) !== false) dlg.close();
  };
  dlg.showModal();
}
function confirmBox(text, yes, onYes) {
  openDialog(`<h3>${esc(text)}</h3><div class="row"><button class="btn danger" value="ok">${esc(yes)}</button><button class="btn ghost" value="cancel">Anulo</button></div>`, () => onYes());
}

// ---------- Status for the home list ----------
function done(id) {
  if (id === 'load') return state.loads.some((e) => e.date === today());
  if (id === 'microcycle') return !!state.week.days[today()]?.done;
  if (id === 'tests') { const mon = addDays(today(), -((new Date().getDay() + 6) % 7)); return state.tests.some((t) => t.date >= mon); }
  return false;
}

// Local-date helpers (never toISOString for "today").
function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number); const x = new Date(y, m - 1, d + n);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
const WD = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'];
const MO = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'kor', 'gus', 'sht', 'tet', 'nën', 'dhj'];
const dayName = (iso) => { const [y, m, d] = iso.split('-').map(Number); const x = new Date(y, m - 1, d); return `${WD[x.getDay()]} ${d} ${MO[m - 1]}`; };

// Generic reference page: table on top, explanations below.
function pageHTML(p) {
  const cell = (c) => { const m = /^(po|kuf|jo):(.*)$/.exec(c); return m ? `<span class="v ${m[1] === 'kuf' ? 'kufizuar' : m[1]}">${esc(m[2])}</span>` : esc(c); };
  return `${p.intro ? `<p>${esc(p.intro)}</p>` : ''}
    ${p.cols ? `<div class="scroll"><table class="stack"><thead><tr>${p.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${p.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i ? cell(c) : `<b>${esc(c)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
    ${p.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((x) => `<p>${x}</p>`).join('')}`).join('')}
    <p class="small muted"><span class="tag">draft</span> ${esc(p.src)}. Dozimet janë pikënisje, jo recetë.</p>`;
}

// The coach's own documents (coach-data.js): headings, paragraphs and tables in reading order.
function docHTML(blocks) {
  const tbl = (t) => `<div class="scroll"><table class="stack"><thead><tr>${t[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${t.slice(1).map((r) => `<tr>${r.map((c, i) => `<td>${i ? esc(c) : `<b>${esc(c)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return blocks.map((b) => (b.h ? `<h3>${esc(b.h)}</h3>` : b.p ? `<p>${esc(b.p)}</p>` : tbl(b.t))).join('');
}
const docBox = (title, blocks, src) => `<details class="explain"><summary>${esc(title)}</summary>${docHTML(blocks)}<p class="small muted">Burimi: ${esc(src)}.</p></details>`;
const MAN_SRC = 'Manuali i Përgatitjes Atletike në Futboll (dokumenti yt)';
const manual = (...ns) => ns.map((n) => MANUAL.find((c) => c.n === n)).filter(Boolean)
  .map((c) => docBox(`Manuali, kap. ${c.n}: ${c.title}`, c.blocks, MAN_SRC)).join('');
// Claude's draft text, shown only as a filler below the coach's material.
const draftBox = (p, title = 'Plotësim nga Claude (draft)') => `<details class="explain"><summary>${esc(title)}</summary>${pageHTML(p)}</details>`;
// Labels for stacked tables on narrow screens.
function labelTables(root) {
  root.querySelectorAll('table.stack').forEach((t) => {
    const h = [...t.querySelectorAll('thead th')].map((th) => th.textContent);
    t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (h[i] && !td.dataset.l) td.dataset.l = h[i]; }));
  });
}
const seqName = (i) => state.sequence.types[i] ?? '—';
const MATCH = () => { const i = state.sequence.types.findIndex((t) => /ndeshje/i.test(t)); return i < 0 ? 13 : i; };

// ---------- Session checks (microcycle and session plan) ----------
const catOf = (e) => state.categories.find((c) => c.id === e.cat);
const stim = (e) => e.seq ?? catOf(e)?.seq;
const exOf = (date) => (state.week.days[date]?.items || []).map((it) => state.exercises.find((e) => e.id === it.ex)).filter(Boolean);
// Day in the match week, or null when the date is outside MD-6 to MD+1.
const weekOff = (date) => { const m = state.week.matchDate; if (!m) return null; const o = L.mdOffset(date, m); return o >= -6 && o <= 1 ? o : null; };
const checkExercise = (e, date) => { const off = weekOff(date); return off == null ? null : L.placeCheck(e, catOf(e), off, state.config.eccentric.minDays, ''); };
function checksFor(date) {
  const off = weekOff(date);
  const rows = (state.week.days[date]?.items || []).map((it) => { const e = state.exercises.find((x) => x.id === it.ex); return { it, e, r: e ? checkExercise(e, date) : null }; });
  // The coach's matrices: day after (yesterday -> today, today -> match) and same day.
  const ys = exOf(addDays(date, -1)).map(stim).filter(Number.isInteger), ts = rows.filter((x) => x.e).map((x) => stim(x.e)).filter(Number.isInteger);
  const extra = ts.length ? L.dayChecks(state.sequence, ys, ts, { matchYesterday: off === 1, matchTomorrow: off === -1, matchIdx: MATCH() }) : [];
  const all = [...rows.map((x) => x.r).filter(Boolean), ...extra];
  return { rows, extra, w: all.length ? L.worst(all) : null };
}

// ---------- Views ----------
const VIEWS = {
  home() {
    const n = new Date(), DAYS = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'],
      MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
    const d = `${DAYS[n.getDay()]}, ${n.getDate()} ${MONTHS[n.getMonth()]}`;
    return `<div class="hero"><span class="small">${esc(d)}</span><b>Çfarë do të planifikosh sot?</b></div>
    <ul class="menu">${MENU.map((m) => `<li><a href="#${m.id}">
      <span class="ic">${icon(m.icon)}</span>
      <span class="nm">${esc(m.name)}${m.ready ? '' : '<br><span class="st">Në plan</span>'}</span>
      ${done(m.id) ? icon('check', 'ok') : ''}${icon('chev', 'chev')}</a></li>`).join('')}</ul>`;
  },

  // ----- SSG -----
  ssg() {
    const c = state.config.ssg, heavy = state.ui?.ssgHeavy ?? true;
    const rows = state.ssg.map((v) => {
      const tot = v.players + (v.neutrals || 0), m2 = Math.round(L.m2PerPlayer(v.length, v.width, v.players, v.neutrals));
      const idx = L.ssgIndex(v.cod, v.neuro), r = L.ssgVerdict(idx, heavy, c);
      return `<tr class="click" data-id="${esc(v.id)}"><td><b>${esc(v.format)}</b> ${esc(v.variant)}${v.neutrals ? ` +${v.neutrals}N` : ''}</td>
      <td>${v.length}x${v.width}m (${m2})</td><td class="num">${v.aer}%</td><td class="num">${v.neuro}%</td><td class="num">${v.cod}%</td>
      <td class="num">${v.rsa}%</td><td class="num">${v.speed}%</td><td class="num">${v.force ?? '—'}${v.force == null ? '' : '%'}</td><td class="num"><b>${idx}</b></td><td>${badge(r)}</td></tr>`;
    }).join('');
    const notes = state.ssg.filter((v) => v.notes);
    return `
    <label class="check"><input type="checkbox" id="ssgHeavy" ${heavy ? 'checked' : ''}> Pas stimuli të rëndë (ekscentrik, forcë maksimale, speed, RSA)</label>
    <div class="scroll"><table><thead><tr><th>Format</th><th>Përmasat (m²/lj)</th><th class="num">Aer.</th><th class="num">Neuro</th><th class="num">COD</th><th class="num">RSA</th><th class="num">Speed</th><th class="num">Forcë</th><th class="num">Indeksi</th><th>Verdikti</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="row"><button class="btn ghost" id="ssgAdd">Shto variant</button><span class="muted small">${state.ssg.length} variante. Prek një rresht për ta ndryshuar ose vizatuar.</span></div>
    <p class="small muted">Variantet Compact / Standard / Extended dhe përqindjet janë nga dokumenti yt "LSG/MSG/SSG: formatet dhe përmasat" (seksioni 5B). Janë vlerësime praktike: ndryshoji këtu.</p>

    <h2>Formate me epërsi numerike (rondo)</h2>
    <p class="small muted">Grupi me epërsi dhe grupi që shtyp kanë profil të ndryshëm, ndaj indeksi jepet për secilin rol (Sekuencimi, 10.2).</p>
    <div class="scroll"><table><thead><tr><th>Format</th><th>Roli</th><th>Përmasat</th><th class="num">COD</th><th class="num">Neuro</th><th class="num">Indeksi</th><th>Verdikti</th></tr></thead><tbody>
    ${SSG_OVER.map((o) => { const idx = L.ssgIndex(o.cod, o.neuro), r = L.ssgVerdict(idx, heavy, c); return `<tr><td><b>${esc(o.format)}</b></td><td>${esc(o.role)}</td><td>${esc(o.size)}</td><td class="num">${o.cod}%</td><td class="num">${o.neuro}%</td><td class="num"><b>${idx}</b></td><td>${badge(r)}</td></tr>`; }).join('')}
    </tbody></table></div>

    <h2>Llogaritësi</h2>
    <div class="card"><div class="grid">
      <label>Lojtarë (pa neutralët)<input id="cP" type="number" inputmode="numeric" min="2" value="8"></label>
      <label>Neutralë<input id="cN" type="number" inputmode="numeric" min="0" value="0"></label>
      <label>Gjatësia (m)<input id="cL" type="number" inputmode="decimal" min="1" value="30"></label>
      <label>Gjerësia (m)<input id="cW" type="number" inputmode="decimal" min="1" value="25"></label>
    </div><div id="cOut"></div></div>

    <h2>Përmasat nga m²/lojtar</h2>
    <div class="card"><div class="grid">
      <label>Të gjithë lojtarët (me neutralët)<input id="dP" type="number" inputmode="numeric" min="2" value="10"></label>
      <label>m²/lojtar i dëshiruar<input id="dM" type="number" inputmode="decimal" min="1" value="100"></label>
    </div><div id="dOut"></div></div>

    <h2>Akselerim apo shpejtësi maksimale?</h2>
    <div class="card"><div class="grid"><label>Distanca e vrapit (m)<input id="sD" type="number" inputmode="decimal" min="1" value="20"></label></div><div id="sOut"></div></div>

    <details class="explain"><summary>Si lexohet tabela</summary>
      <p><b>Format</b>: numri i lojtarëve dhe varianti. Compact është hapësirë më e ngushtë, Standard baza, Extended më e gjerë.</p>
      <p><b>Përmasat</b>: gjatësi × gjerësi; në kllapa m² për çdo lojtar, të gjithë lojtarët bashkë me neutralët. Sa më shumë m² për lojtar, aq më aerobike loja.</p>
      <p><b>Përqindjet</b>: sa pjesë e stimulit është aerobik, neuromuskular (shpërthime), COD (ndryshim drejtimi), RSA, speed dhe forcë (kontakt, mbrojtje topi, frenime). Janë vlerësime të pavarura, nuk mblidhen në 100%.</p>
      <p><b>Indeksi</b> = %COD + %Neuro: sa rëndë ngarkohen këmbët me frenime dhe shpërthime.</p>
      <p><b>Verdikti</b> vlen vetëm pas stimuli të rëndë: ≥${c.no} Jo, ${c.limited}–${c.no - 1} Kufizuar (gjysma e vëllimit), nën ${c.limited} Po. Pragjet ndryshohen te Cilësimet.</p>
    </details>
    <details class="explain"><summary>Shpjegime sipas formatit</summary>
      ${notes.length ? notes.map((v) => `<h3>${esc(v.format)} ${esc(v.variant)}</h3><p style="white-space:pre-wrap">${esc(v.notes)}</p>`).join('') : '<p class="muted">Ende pa shënime. Hap një variant dhe shkruaj çfarë punon, çfarë rrit, çfarë rrezikon dhe kur bëhet në javë.</p>'}
    </details>
    ${docBox('Dokumenti yt: formatet, përmasat dhe formulat', DOCS.ssg, 'L_M_SSG_Formatet_dhe_Permasat (dokumenti yt)')}`;
  },

  // ----- Library -----
  library() {
    const q = (state.ui?.libQ || '').toLowerCase(), cat = state.ui?.libCat || '';
    const catName = (id) => state.categories.find((c) => c.id === id)?.name || '—';
    const list = state.exercises.filter((e) => (!cat || e.cat === cat) && (!q || [e.name, e.notes, e.format, e.load, e.how].join(' ').toLowerCase().includes(q)));
    const cOf = (e) => state.categories.find((c) => c.id === e.cat);
    return `
    <div class="grid"><label>Kërko<input id="libQ" type="search" value="${esc(state.ui?.libQ || '')}" placeholder="Emri ose çfarë ngarkon"></label></div>
    <div class="chips"><button data-cat="" aria-pressed="${!cat}">Të gjitha (${state.exercises.length})</button>${state.categories.map((c) => `<button data-cat="${esc(c.id)}" aria-pressed="${cat === c.id}">${esc(c.name)} (${state.exercises.filter((e) => e.cat === c.id).length})</button>`).join('')}</div>
    <div class="row"><button class="btn" id="exAdd">Shto ushtrim</button></div>
    ${state.exercises.some((e) => e.draft) ? `<p class="small muted">Baza janë ushtrimet e Bibliotekës tënde. ${state.exercises.filter((e) => e.draft).length} të shënuara <span class="tag">draft</span> i shtoi Claude vetëm aty ku dokumenti nuk kishte asgjë të ngjashme (izometrik, ekscentrik, mobilitet). Kur ruan një ushtrim, shenja "draft" hiqet.</p>` : ''}
    ${list.length ? list.map((e) => { const k = cOf(e), sq = e.seq ?? k?.seq; return `<details class="ex"><summary><span>${esc(e.name)}${e.draft ? ' <span class="tag">draft</span>' : ''}${e.ecc ? ' <span class="tag">ekscentrik</span>' : ''}</span><span class="muted small">${esc(catName(e.cat))}${e.md || k?.md ? ' · ' + esc(e.md || k.md) : ''}</span></summary>
      <dl>${EX_FIELDS.filter(([f]) => e[f]).map(([f, t]) => `<dt>${t}</dt><dd>${esc(e[f])}</dd>`).join('')}
      ${!e.md && k?.md ? `<dt>Vendi në javë (nga kategoria)</dt><dd>${esc(k.md)}</dd>` : ''}${!e.rec && k?.recovery ? `<dt>Rikuperimi (nga kategoria)</dt><dd>${esc(k.recovery)}</dd>` : ''}
      ${Number.isInteger(sq) ? `<dt>Stimuli në matricë</dt><dd>${esc(seqName(sq))}</dd>` : ''}</dl>
      ${boards.find(e.board) ? `<a class="exb" href="#board/${esc(e.board)}" aria-label="Hap tabelën taktike">${thumb(boards.find(e.board))}</a>` : ''}
      <div class="row">${boards.find(e.board) ? `<button class="btn ghost" data-unboard="${esc(e.id)}">Hiq tabelën</button>` : `<button class="btn ghost" data-draw="${esc(e.id)}">Vizato</button>`}<button class="btn ghost" data-edit="${esc(e.id)}">Ndrysho</button><button class="btn danger" data-del="${esc(e.id)}">Fshi</button></div></details>`; }).join('')
      : `<p class="muted">${state.exercises.length ? 'Asnjë ushtrim nuk përputhet me kërkimin.' : 'Biblioteka është bosh. Shto ushtrimin e parë; kartela ka zbatimin, çfarë ngarkon, kujdesin, ditën në javë (MD) dhe rikuperimin.'}</p>`}

    <details class="explain"><summary>Kategoritë (${state.categories.length})</summary>
      <p class="small muted">Përshkrimi i stimulit është nga Biblioteka jote. Dita (MD) dhe rikuperimi janë marrë nga Skema Stërvitore, Palestra dhe Rregullat e Sekuencimit; "Matrica" lidh kategorinë me stimulin e matricës 14×14. Prek një rresht për ta ndryshuar.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Kategoria</th><th>Stimuli</th><th>MD</th><th>Rikuperimi</th><th>Matrica</th></tr></thead><tbody>
      ${state.categories.map((c) => `<tr class="click" data-cat-edit="${esc(c.id)}"><td><b>${esc(c.name)}</b></td><td>${esc(c.stimulus) || '<span class="muted">plotëso</span>'}</td><td>${esc(c.md)}</td><td>${esc(c.recovery)}</td><td>${Number.isInteger(c.seq) ? esc(seqName(c.seq)) : '—'}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn ghost" id="catAdd">Shto kategori</button></div>
    </details>
    ${docBox('Forcë Funksionale: nënkategoritë dhe shembull seance', DOCS.library, 'Biblioteka e Ushtrimeve (dokumenti yt)')}
    ${manual(23)}`;
  },

  // ----- Load Monitor -----
  load() {
    const a = state.config.acwr, t = today();
    const rows = state.players.map((p) => {
      const mine = state.loads.filter((e) => e.player === p.id);
      const day = mine.filter((e) => e.date === t).reduce((s, e) => s + L.srpe(e.rpe, e.minutes), 0);
      const r = L.acwr(mine, t, a.acuteDays, a.chronicDays), z = L.acwrSignal(r, a, a.chronicDays);
      return `<tr><td><b>${esc(p.name)}</b></td><td class="num">${day || '—'}</td><td class="num">${r.acute}</td><td class="num">${r.chronic}</td><td class="num"><b>${r.ratio ?? '—'}</b></td><td>${badge(z)}</td></tr>`;
    }).join('');
    const recent = [...state.loads].sort((x, y) => (y.date + y.ts).localeCompare(x.date + x.ts)).slice(0, 15);
    const pname = (id) => state.players.find((p) => p.id === id)?.name || '?';
    return `
    ${state.players.length ? `<div class="scroll"><table><thead><tr><th>Lojtari</th><th class="num">Sot</th><th class="num">${a.acuteDays} ditë</th><th class="num">Kronike</th><th class="num">ACWR</th><th>Sinjali</th></tr></thead><tbody>${rows}</tbody></table></div>`
      : '<p class="muted">Shto lojtarët për të filluar.</p>'}
    <h2>Regjistro seancën</h2>
    <form id="loadForm" class="card"><div class="grid">
      <label>Data<input id="lDate" name="date" type="date" value="${t}" required></label>
      <label>Lojtari<select id="lPlayer" name="player"><option value="*">Të gjithë</option>${state.players.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>
      <label>RPE (1–10)<input id="lRpe" name="rpe" type="number" inputmode="decimal" min="0" max="10" step="0.5" required></label>
      <label>Minuta<input id="lMin" name="minutes" type="number" inputmode="numeric" min="1" required></label>
    </div><p id="lCalc" class="muted small">sRPE = RPE × minuta</p>
    <div class="row"><button class="btn">Ruaj</button></div></form>

    <h3>Lojtarët</h3>
    <form id="playerForm" class="row"><input id="pName" name="name" placeholder="Emri i lojtarit" style="flex:1;min-width:180px" required><button class="btn ghost">Shto</button></form>
    ${state.players.length ? `<p class="small">${state.players.map((p) => `${esc(p.name)} <button class="btn ghost" style="min-height:32px;padding:0 8px" data-pdel="${esc(p.id)}" aria-label="Hiq ${esc(p.name)}">×</button>`).join(' ')}</p>` : ''}

    ${recent.length ? `<h3>Regjistrimet e fundit</h3><div class="scroll"><table><thead><tr><th>Data</th><th>Lojtari</th><th class="num">RPE</th><th class="num">Min</th><th class="num">sRPE</th><th></th></tr></thead><tbody>
      ${recent.map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(pname(e.player))}</td><td class="num">${e.rpe}</td><td class="num">${e.minutes}</td><td class="num">${L.srpe(e.rpe, e.minutes)}</td><td><button class="btn ghost" style="min-height:32px;padding:0 8px" data-ldel="${esc(e.id)}" aria-label="Fshi">×</button></td></tr>`).join('')}
    </tbody></table></div>` : ''}

    <details class="explain"><summary>Si llogaritet</summary>
      <p><b>sRPE</b> = RPE × minuta e seancës.</p>
      <p><b>Ngarkesa akute</b>: shuma e sRPE në ${a.acuteDays} ditët e fundit (përfshirë sot). <b>Kronike</b>: mesatarja për ${a.acuteDays} ditë gjatë ${a.chronicDays} ditëve të fundit. <b>ACWR</b> = akute ÷ kronike.</p>
      <p>Pragjet: &lt;${a.low} e ulët, ${a.low}–${a.safe} e sigurt, ${a.safe}–${a.caution} kujdes, &gt;${a.caution} rrezik i lartë. ACWR është udhëzues dhe diskutohet në literaturë, nuk është e vërtetë absolute. Në 4 javët e para të dhënat kronike janë të paplota.</p>
    </details>
    ${manual(20)}`;
  },

  // ----- Prevention (muscle state + eccentric rule) -----
  prevention() {
    const m = state.config.eccentric.minDays;
    return `
    <div class="scroll"><table class="stack"><thead><tr><th>Gjendja e muskulit</th><th>Çfarë lejohet</th><th>Vendimi</th></tr></thead><tbody>
      <tr><td><b>Asnjë / E lehtë (i freskët)</b></td><td>Punë normale, edhe ndërtim rezistence; ekscentrik i plotë vetëm MD-${m} ose më herët</td><td><span class="v po">Po</span></td></tr>
      <tr><td><b>Mesatare (i ngarkuar)</b></td><td>Ndrysho llojin e kontraktimit: izometrik 40–50%, mos e hiq punën</td><td><span class="v kufizuar">Kufizuar</span></td></tr>
      <tr><td><b>E fortë / Dhimbje</b></td><td>Pushim i plotë i zonës, edhe pa izometrik; stafi mjekësor</td><td><span class="v jo">Jo</span></td></tr>
    </tbody></table></div>
    <h2>A lejohet ekscentriku sot?</h2>
    <div class="card"><div class="grid"><label>Ditë deri te ndeshja (MD-N)<select id="eD">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${n === 4 ? 'selected' : ''}>MD-${n}</option>`).join('')}</select></label></div>
      <div class="seg" role="radiogroup" aria-label="Gjendja e muskulit" style="margin-top:10px">
        <label><input type="radio" name="eM" id="eM1" value="fresh" checked> I freskët</label>
        <label><input type="radio" name="eM" id="eM2" value="loaded"> I ngarkuar</label>
        <label><input type="radio" name="eM" id="eM3" value="pain"> Dhimbje e fortë</label>
      </div><div id="eOut"></div></div>
    <details class="explain"><summary>Pse 72 orë</summary>
      <p>Ekscentriku i plotë lë dëmtim mikroskopik dhe dhimbje muskulore që zgjat 48–72 orë. Prandaj bëhet vetëm ≥72 orë para ndeshjes (MD-${m} ose më herët). Nga MD-${m - 1} punohet vetëm izometrik, koncentrik i lehtë dhe aktivizim, që këmbët të jenë të freskëta në ndeshje.</p>
      <p>Dozimet janë pikënisje, jo recetë. Dhimbja e fortë kërkon stafin mjekësor; aplikacioni nuk jep diagnozë.</p>
    </details>
    <p class="small muted">Tabela është nga Protokolli yt i Prevention (seksioni 1).</p>
    ${docBox('Protokolli i Prevention: zonat, seancat sipas nivelit, gjuajtjet', DOCS.prevention, 'Prevention_Protokolli (dokumenti yt)')}
    ${docBox('Biomekanika e ijes: 6 lëvizjet, muskujt, ushtrimet', DOCS.hip, 'Biomekanika_Ijes (dokumenti yt)')}
    ${manual(11, 12)}
    ${draftBox(PAGES.preventionMore)}`;
  },

  // ----- Settings -----
  settings() {
    const c = state.config;
    const f = (grp, key, lbl, step = 1) => `<label>${lbl}<input type="number" step="${step}" inputmode="decimal" data-cfg="${grp}.${key}" id="cfg-${grp}-${key}" value="${c[grp][key]}"></label>`;
    return `
    <p class="muted">Këto janë vlerësimet e tua praktike. Ndryshimet ruhen menjëherë në këtë pajisje.</p>
    <h3>SSG</h3><div class="grid">${f('ssg', 'no', 'Indeksi "Jo" nga')}${f('ssg', 'limited', 'Indeksi "Kufizuar" nga')}${f('ssg', 'ratioMin', 'Raporti gjat.:gjer. min', 0.05)}${f('ssg', 'ratioMax', 'Raporti gjat.:gjer. max', 0.05)}${f('ssg', 'maxSmall', 'Kufiri m²/lojtar nën 6v6')}</div>
    <h3>Distanca</h3><div class="grid">${f('distance', 'accelMax', 'Akselerim nën (m)')}${f('distance', 'maxSpeedFrom', 'Shpejtësi maks. nga (m)')}</div>
    <h3>ACWR</h3><div class="grid">${f('acwr', 'low', 'E ulët nën', 0.05)}${f('acwr', 'safe', 'E sigurt deri', 0.05)}${f('acwr', 'caution', 'Kujdes deri', 0.05)}${f('acwr', 'acuteDays', 'Ditë akute')}${f('acwr', 'chronicDays', 'Ditë kronike')}</div>
    <h3>Ekscentrik</h3><div class="grid">${f('eccentric', 'minDays', 'Ekscentrik i plotë nga MD-')}</div>

    <h2>Kopja rezervë</h2>
    <p class="small">Të dhënat ruhen vetëm në këtë telefon. Bëj kopje rezervë herë pas here dhe ruaje në Drive ose email.</p>
    <div class="row"><button class="btn" id="bkSave">${NATIVE ? 'Ruaj / dërgo kopjen' : 'Shkarko kopjen'}</button><button class="btn ghost" id="bkCopy">Kopjo tekstin</button>
      <label class="btn ghost" style="display:inline-flex;flex-direction:row;align-items:center;color:var(--ink);font-weight:600">Rikthe nga skedari<input id="bkLoad" type="file" accept="application/json,.json" hidden></label></div>
    <div class="row"><button class="btn danger" id="reset">Kthe vlerat fillestare</button></div>
    <h2>Aplikacioni Android</h2>
    <p class="small">${NATIVE ? 'Je te aplikacioni Android. Versionet e reja nuk vijnë vetë: shkarko APK-në e fundit dhe instaloje sipër kësaj; të dhënat mbeten.' : 'Aplikacion i pavarur për Android, punon pa internet. Të dhënat e tij janë të ndara nga ky shfletues: kalo me "Shkarko kopjen" këtu dhe "Rikthe nga skedari" atje.'}</p>
    <div class="row"><a class="btn ghost" href="${APK_URL}" target="_blank" rel="noopener">Shkarko APK-në e fundit</a></div>
    <p class="small muted">Versioni 0.3 · ${state.boards.length} tabela · ${state.exercises.length} ushtrime · ${state.ssg.length} SSG · ${state.players.length} lojtarë · ${state.loads.length} regjistrime</p>`;
  },
};

const VERD = { po: 'Po', kufizuar: 'Kufizuar', jo: 'Jo' };
const EX_FIELDS = [['format', 'Format / Lojtarë'], ['size', 'Përmasat'], ['sets', 'Sete x Kohë/Përs.'], ['rest', 'Pushimi'], ['intensity', 'Intensiteti'], ['notes', 'Shënime'],
  ['how', 'Zbatimi'], ['load', 'Çfarë ngarkon'], ['care', 'Kujdes'], ['md', 'Vendi në javë'], ['rec', 'Rikuperimi'], ['src', 'Burimi']];
// 4-week preseason plan from the coach's Excel: merged cells are filled down.
const plan4Rows = (() => {
  let last = [];
  return PLAN4.slice(2).filter((r) => r.some(Boolean)).map((r) => {
    const x = r.map((c, i) => (i < 5 && !c && !r[0] ? last[i] || '' : c)); if (r[0]) last = x; return x;
  });
})();
const vb = (code) => `<span class="v ${code}">${VERD[code]}</span>`;

Object.assign(VIEWS, {
  warmup: () => `${pageHTML(PAGES.warmup)}<p class="small muted">Dokumentet e tua nuk kanë ende një kapitull të veçantë për ngrohjen; kjo faqe është draft. Aktivizimi para ndeshjes dhe rutina RAMP përmenden te plani 4-javësh dhe te Manuali.</p>${manual(14, 18)}`,
  strength: () => `${docHTML(DOCS.gym)}<p class="small muted">Burimi: Palestra_Ushtrimet_Pesha_Dita (dokumenti yt). Dozimet janë pikënisje, jo recetë.</p>${manual(9, 10)}${draftBox(PAGES.strength)}`,
  speed: () => `${docHTML(DOCS.energy)}<p class="small muted">Burimi: Skema Stërvitore, Sistemet Energjitike (dokumenti yt). Dozimet janë pikënisje, jo recetë.</p>${manual(2, 3, 4, 5, 6, 7, 8)}${draftBox(PAGES.speed)}`,
  rtp: () => `<p class="notice">Çdo vendim kthimi merret nga stafi mjekësor. Aplikacioni nuk zëvendëson diagnozën.</p>${pageHTML(PAGES.rtp)}<p class="small muted">Dokumentet e tua e prekin Return-to-Play vetëm te Manuali, kap. 15.5 (grupimi i lojtarëve në kthim); fazat më sipër janë draft.</p>${manual(15)}`,

  // ----- Microcycle + Session Builder -----
  microcycle() {
    const w = state.week, m = w.matchDate, minD = state.config.eccentric.minDays;
    if (!m) return `<div class="card"><label>Data e ndeshjes së radhës<input id="mMatch" type="date"></label></div>
      <p class="muted">Vendos datën e ndeshjes dhe aplikacioni ndërton javën MD-6 deri MD+1.</p>`;
    const offs = [-6, -5, -4, -3, -2, -1, 0, 1];
    const sel = state.ui?.mDay && offs.includes(L.mdOffset(state.ui.mDay, m)) ? state.ui.mDay : (offs.map((o) => addDays(m, o)).find((d) => d >= today()) || addDays(m, -4));
    const rows = offs.map((o) => {
      const d = addDays(m, o), c = checksFor(d), day = w.days[d];
      return `<tr class="click${d === sel ? ' sel' : ''}" data-day="${d}"><td><b>${L.mdLabel(o)}</b></td><td>${esc(dayName(d))}</td>
        <td>${c.rows.length ? `${day?.title ? esc(day.title) + ' · ' : ''}${c.rows.length} ushtrime${day?.minutes ? ` · ${day.minutes} min` : ''}` : '<span class="muted">—</span>'}</td>
        <td>${c.w ? vb(c.w.code) : ''}</td><td>${day?.done ? icon('check', 'okc') : ''}</td></tr>`;
    }).join('');
    const off = L.mdOffset(sel, m), day = w.days[sel] || { items: [] }, c = checksFor(sel);
    const cat = state.ui?.mCat || state.categories[0]?.id;
    const opts = state.exercises.filter((e) => e.cat === cat).map((e) => {
      const r = L.placeCheck(e, catOf(e), off, minD, '');
      return `<option value="${esc(e.id)}">${r.code === 'po' ? '✓ ' : r.code === 'jo' ? '✗ ' : '~ '}${esc(e.name)}</option>`;
    }).join('');
    return `
    <div class="row"><label style="flex:1">Data e ndeshjes<input id="mMatch" type="date" value="${m}"></label></div>
    <div class="scroll"><table><thead><tr><th>Dita</th><th>Data</th><th>Seanca</th><th>Kontrolli</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <h2>${L.mdLabel(off)} · ${esc(dayName(sel))}</h2>
    <div class="card">
      ${c.rows.length ? c.rows.map(({ it, e, r }, i) => `<div class="item"><div><b>${esc(e?.name || boards.find(it.board)?.name || 'Ushtrim i fshirë')}</b> ${r ? vb(r.code) : ''}<br><span class="small muted">${esc(r?.reason || 'Vetëm tabelë taktike, pa kontroll ngarkese.')}</span></div><button class="btn ghost sm" data-rm="${i}" aria-label="Hiq">×</button></div>`).join('')
        : '<p class="muted">Seanca është bosh. Shto ushtrime nga Biblioteka.</p>'}
      ${c.extra.map((x) => `<div class="result ${x.code}">${vb(x.code)}<p>${esc(x.reason)}</p></div>`).join('')}
      <div class="row"><a class="btn ghost" href="#session/${sel}">Hap planin, prezencën dhe PDF</a></div>
      <div class="grid" style="margin-top:10px">
        <label>Kategoria<select id="mCat">${state.categories.map((k) => `<option value="${esc(k.id)}" ${k.id === cat ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>
        <label>Ushtrimi<select id="mEx">${opts || '<option value="">Asnjë ushtrim</option>'}</select></label>
      </div>
      <div class="row"><button class="btn ghost" id="mAdd">Shto në seancë</button><span class="small muted">✓ përshtatet · ~ jo dita e sugjeruar · ✗ nuk lejohet</span></div>
      <div class="grid"><label>RPE e planifikuar / reale<input id="mRpe" type="number" inputmode="decimal" min="0" max="10" step="0.5" value="${day.rpe ?? ''}"></label>
        <label>Minuta<input id="mMin" type="number" inputmode="numeric" min="0" value="${day.minutes ?? ''}"></label></div>
      <p class="small muted">${day.rpe && day.minutes ? `sRPE e seancës: ${L.srpe(day.rpe, day.minutes)} për lojtar` : 'sRPE = RPE × minuta'}</p>
      <div class="row">${day.done ? `<span class="v po">Seanca u krye</span><button class="btn ghost" id="mUndo">Anulo kryerjen</button>` : `<button class="btn" id="mDone">Seanca u krye: regjistro ngarkesën</button>`}</div>
    </div>
    <details class="explain"><summary>Si kontrollohet seanca</summary>
      <p>Çdo ushtrim krahasohet me "vendin në javë" në Bibliotekë (ose të kategorisë së tij). Ekscentriku në më pak se ${minD} ditë para ndeshjes merr <b>Jo</b> (rregulli 72 orë); ushtrimi jashtë ditës së sugjeruar merr <b>Kufizuar</b>.</p>
      <p>Pastaj çdo ushtrim kthehet në stimulin e matricës tënde 14×14 (nga kategoria, ose i vendosur te ushtrimi) dhe kontrollohet me <b>matricën "ditën pas"</b>: dje → sot, ndeshja dje (MD+1) → sot, sot → ndeshja nesër (MD-1). Stimujt e së njëjtës ditë kontrollohen me <b>matricën "brenda ditës"</b>. Shfaqen vetëm Kufizuar dhe Jo, me shpjegimin tënd nga Rregullat e Sekuencimit.</p>
      <p>"Seanca u krye" regjistron RPE × minuta te Load Monitor për çdo lojtar, përveç atyre që te prezenca janë shënuar mungon, me leje ose i lënduar. Ndrysho aty RPE-në individuale nëse ndryshon.</p>
    </details>
    ${manual(1, 14, 16, 19)}`;
  },

  // ----- Preseason -----
  preseason() {
    const p = state.preseason, t = L.weeklyTargets(p.refLoad, p.curve);
    const done = (i) => {
      if (!p.start || !state.players.length) return null;
      const a = addDays(p.start, i * 7), b = addDays(p.start, i * 7 + 6);
      const sum = state.loads.filter((e) => e.date >= a && e.date <= b).reduce((s, e) => s + L.srpe(e.rpe, e.minutes), 0);
      return Math.round(sum / state.players.length);
    };
    const max = Math.max(...p.curve.map((w) => Math.max(w.vol, w.int)), 100), psW = state.ui?.psW || 1;
    return `
    <div class="grid"><label>Fillimi i fazës (e hënë e javës 1)<input id="psStart" type="date" value="${p.start}"></label>
      <label>Java referencë (sRPE/lojtar)<input id="psRef" type="number" inputmode="numeric" value="${p.refLoad}"></label></div>
    <div class="scroll"><table><thead><tr><th>Java</th><th class="num">Vëllimi %</th><th class="num">Intens. %</th><th class="num">Synimi sRPE</th><th class="num">Realizuar</th></tr></thead><tbody>
    ${p.curve.map((w, i) => { const r = done(i); return `<tr><td><b>${w.week}</b>${p.start ? `<br><span class="small muted">${esc(dayName(addDays(p.start, i * 7)))}</span>` : ''}</td>
      <td class="num"><input class="cell" type="number" inputmode="numeric" data-ps="${i}.vol" id="ps-${i}-vol" value="${w.vol}"></td>
      <td class="num"><input class="cell" type="number" inputmode="numeric" data-ps="${i}.int" id="ps-${i}-int" value="${w.int}"></td>
      <td class="num">${t[i]}</td><td class="num">${r == null ? '—' : r}</td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="curve" aria-label="Kurba vëllim/intensitet">${p.curve.map((w) => `<div><i style="height:${(w.vol / max) * 100}%" class="vol"></i><i style="height:${(w.int / max) * 100}%" class="int"></i><span>J${w.week}</span></div>`).join('')}</div>
    <p class="small muted">Shtylla e errët: vëllimi · e çelët: intensiteti. "Realizuar" = mesatarja për lojtar nga Load Monitor.</p>

    <h2>Plani 4-javësh</h2>
    <p class="small muted">Nga Excel-i yt "4Jave_Ushtrime": ${plan4Rows.length} rreshta, seancat AM/PM për çdo ditë.</p>
    <div class="chips">${[1, 2, 3, 4].map((n) => `<button data-psw="${n}" aria-pressed="${n === psW}">Java ${n}</button>`).join('')}</div>
    <div class="scroll"><table class="stack"><thead><tr><th>Dita</th><th>Ushtrimi</th><th>Formacioni / Fusha</th><th>Dozimi</th><th>Sistemi / Intensiteti</th><th>Kriteri i suksesit</th></tr></thead><tbody>
    ${plan4Rows.filter((r) => r[0] === String(psW)).map((r) => /^PUSHIM/i.test(r[3]) ? `<tr><td><b>${esc(r[1])}</b></td><td colspan="5">${esc(r[3])}</td></tr>`
      : `<tr><td><b>${esc(r[1])}</b> ${esc(r[3])}<br><span class="small muted">${esc(r[4])}</span></td><td>${esc(r[5])}. <b>${esc(r[6])}</b><br><span class="small muted">${esc(r[7])}</span></td>
        <td>${esc(r[8])}${r[9] && r[9] !== '—' ? `<br>${esc(r[9])}` : ''}</td><td>${esc(r[10])}${r[11] && r[11] !== '—' ? ` · punë ${esc(r[11])}` : ''}${r[12] && r[12] !== '—' ? ` · pushim ${esc(r[12])}` : ''}</td>
        <td>${esc(r[13])}${r[14] && r[14] !== 'N/A' ? ` (${esc(r[14])})` : ''}<br><b>${esc(r[15])}</b></td><td>${esc(r[16])}</td></tr>`).join('')}</tbody></table></div>

    <h2>Teste në fillim dhe në fund</h2>
    <p>${PRESEASON.tests.map(esc).join(' · ')}</p>
    <p class="small">Regjistroji te <a href="#tests">Teste, GPS, VALD</a>; ndryshimi fillim-fund llogaritet aty.</p>

    <h2>Logjika vëllim / intensitet</h2>
    <p>Në javët e para rritet vëllimi me intensitet të moderuar, që indet të përshtaten. Pasi vëllimi arrin kulmin (java 4), ulet gradualisht ndërsa intensiteti rritet drejt kërkesave të ndeshjes. Rritja e ngarkesës nga java në javë mbahet afër ACWR 0.8–1.3.</p>
    <h2>Forcë dhe aerobik në të njëjtën ditë</h2>
    <p>Kur të dyja bëhen në një ditë, forca bëhet para kondicionit, ose me ≥6 orë ndarje. Intervalet e gjata vrapimi pas forcës së rëndë ulin cilësinë e forcës; SSG-të aerobike ngarkojnë më pak se vrapimi linear i gjatë.</p>
    <p class="small muted"><span class="tag">draft</span> Kurba 7-javëshe dhe dy paragrafët e fundit janë draft nga Claude (parafrazim i literaturës së periodizimit, p.sh. Bompa, Issurin), sepse dokumentet e tua nuk kanë kurbë numerike. Ndryshoji vlerat në tabelë.</p>
    ${manual(17)}`;
  },

  // ----- Sequencing (coach's matrices) -----
  sequence() {
    const q = state.sequence, mode = state.ui?.qMode === 'same' ? 'same' : 'next', M = q[mode];
    const y = state.ui?.qY ?? 0, t = state.ui?.qT ?? 5, cell = M[`${y}|${t}`];
    const [l1, l2] = mode === 'next' ? ['Dje bëra', 'Sot dua të bëj'] : ['Stimuli i parë', 'Në të njëjtën ditë me'];
    return `
    <div class="seg" role="radiogroup" aria-label="Matrica">
      <label><input type="radio" name="qMode" value="next" ${mode === 'next' ? 'checked' : ''}> Ditën pas</label>
      <label><input type="radio" name="qMode" value="same" ${mode === 'same' ? 'checked' : ''}> Brenda së njëjtës ditë</label></div>
    <div class="card"><div class="grid">
      <label>${l1}<select id="qY">${q.types.map((n, i) => `<option value="${i}" ${i == y ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>${l2}<select id="qT">${q.types.map((n, i) => `<option value="${i}" ${i == t ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
      ${cell ? `<div class="result ${cell.v}">${vb(cell.v)}<p>${esc(cell.why || 'Pa shpjegim.')}</p></div>`
        : `<div class="result"><b>${mode === 'same' && y == t ? 'I njëjti stimul' : 'Pa rregull'}</b><p>${mode === 'same' && y == t ? 'Matrica brenda ditës nuk krahason një stimul me veten.' : 'Kjo kombinim nuk është plotësuar në matricë.'}</p></div>`}
      <div class="row"><span class="small muted">Ndrysho:</span>${['po', 'kufizuar', 'jo'].map((v) => `<button class="btn ghost sm" data-setv="${v}">${VERD[v]}</button>`).join('')}${cell ? '<button class="btn ghost sm" data-setv="">Fshi</button>' : ''}</div>
      <label>Pse (shpjegimi që shfaqet)<textarea id="qWhy">${esc(cell?.why || '')}</textarea></label>
    </div>
    <h2>Matrica ${mode === 'next' ? '"ditën pas"' : '"brenda ditës"'} ${q.types.length}×${q.types.length}</h2>
    <p class="small muted">${mode === 'next' ? 'Rreshti = dje, kolona = sot' : 'Rreshti = stimuli i parë, kolona = i dyti'}. Prek një qelizë për ta hapur.</p>
    <div class="scroll"><table class="matrix"><thead><tr><th></th>${q.types.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>
      ${q.types.map((n, i) => `<tr><th data-ren="${i}" title="Riemërto">${i + 1}. ${esc(n)}</th>${q.types.map((_, j) => { const c = M[`${i}|${j}`]; return `<td class="mc ${c ? c.v : ''}${i == y && j == t ? ' sel' : ''}" data-ij="${i}|${j}" title="${esc(n)} → ${esc(q.types[j])}">${c ? VERD[c.v][0] : ''}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div>
    <p class="small muted">Të dyja matricat, 14 stimujt dhe rregullat janë nga dokumenti yt "Rregullat e Sekuencimit Javor". Mikrocikli i përdor për të kontrolluar çdo ditë.</p>
    <h2>Rregullat (${q.rules.length})</h2>
    ${q.rules.map((r, i) => `<details class="ex"><summary><span><b>${i + 1}.</b> ${esc(r.t || r.p)}</span></summary><p style="white-space:pre-wrap">${esc(r.p)}</p>
      <div class="row"><button class="btn ghost sm" data-rule="${i}">Ndrysho</button></div></details>`).join('')}
    <div class="row"><button class="btn ghost" id="ruleAdd">Shto rregull</button></div>
    ${docBox('Profili i çdo stimuli dhe rikuperimi', DOCS.seqIntro, 'Rregullat_Sekuencimit_Javor (dokumenti yt)')}
    ${docBox('Shembuj javësh, indeksi i kombinuar, filtri i plasimit', DOCS.seqRest, 'Rregullat_Sekuencimit_Javor (dokumenti yt)')}
    ${manual(13, 22)}`;
  },

  // ----- Tests / GPS / VALD -----
  tests() {
    const names = [...new Set([...PRESEASON.tests, ...state.tests.map((x) => x.test)])];
    const pn = (id) => state.players.find((p) => p.id === id)?.name || '?';
    const latest = {};
    [...state.tests].sort((a, b) => a.date.localeCompare(b.date)).forEach((x) => { const k = x.player + '|' + x.test; latest[k] = { prev: latest[k]?.cur, cur: x }; });
    const rows = Object.values(latest).sort((a, b) => pn(a.cur.player).localeCompare(pn(b.cur.player)) || a.cur.test.localeCompare(b.cur.test)).map(({ prev, cur }) => {
      const ch = L.testChange(prev?.value, cur.value, /\(s\)/.test(cur.test));
      return `<tr><td><b>${esc(pn(cur.player))}</b></td><td>${esc(cur.test)}</td><td class="num">${cur.value}</td><td>${esc(cur.date)}</td>
        <td class="num">${ch ? `${ch.pct > 0 ? '+' : ''}${ch.pct}% ${ch.better ? '▲' : '▼'}` : '—'}</td></tr>`;
    }).join('');
    return `
    ${rows ? `<div class="scroll"><table><thead><tr><th>Lojtari</th><th>Testi</th><th class="num">Vlera</th><th>Data</th><th class="num">Ndryshimi</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small muted">▲ përmirësim, ▼ rënie kundrejt matjes së mëparshme. Për testet me (s) më pak është më mirë.</p>` : '<p class="muted">Ende pa rezultate.</p>'}
    <h2>Regjistro rezultat</h2>
    ${state.players.length ? `<form id="tForm" class="card"><div class="grid">
      <label>Data<input id="tDate" name="date" type="date" value="${today()}" required></label>
      <label>Lojtari<select id="tPlayer" name="player">${state.players.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>
      <label>Testi<input id="tTest" name="test" list="tList" required placeholder="CMJ (cm)"></label>
      <label>Vlera<input id="tVal" name="value" type="number" inputmode="decimal" step="any" required></label></div>
      <datalist id="tList">${names.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="row"><button class="btn">Ruaj</button></div></form>` : '<p class="notice">Shto lojtarët te Load Monitor fillimisht.</p>'}
    <h2>Import nga GPS / VALD (CSV)</h2>
    <p class="small">Ngjit rreshta në formatin <code>data,lojtari,testi,vlera</code>, p.sh. <code>2026-12-20,Lojtar A,GPS distanca (m),9850</code>. Emri i lojtarit duhet të jetë si te Load Monitor.</p>
    <textarea id="tCsv" placeholder="2026-12-20;Lojtar A;Nordic VALD (N);412"></textarea>
    <div class="row"><button class="btn ghost" id="tImport">Importo</button></div>
    ${state.tests.length ? `<h3>Regjistrimet e fundit</h3><div class="scroll"><table><tbody>${[...state.tests].slice(-10).reverse().map((x) => `<tr><td>${esc(x.date)}</td><td>${esc(pn(x.player))}</td><td>${esc(x.test)}</td><td class="num">${x.value}</td><td><button class="btn ghost sm" data-tdel="${esc(x.id)}" aria-label="Fshi">×</button></td></tr>`).join('')}</tbody></table></div>` : ''}
    <details class="explain"><summary>GPS dhe VALD</summary>
      <p>Eksportet e GPS-it (distanca totale, HSR, sprinte, shpejtësia maksimale) dhe të VALD-it (ForceDecks, NordBord, ForceFrame) kanë kolona të ndryshme sipas markës. Kthe kolonat që të duhen në formatin e mësipërm, një metrikë për rresht.</p>
      <p>Kur të më dërgosh një skedar shembull nga pajisjet e tua, e lidh importin drejtpërdrejt me formatin e tyre.</p>
    </details>
    ${manual(21, 20)}`;
  },
});

function planned(id) {
  return `<p class="notice">Kjo dritare është në plan.</p><p>${esc(PLANNED[id] || '')}</p>`;
}

// ---------- Live parts of views ----------
function bindSSG() {
  $('#ssgHeavy').onchange = (e) => { state.ui = { ...state.ui, ssgHeavy: e.target.checked }; persist(); render(); };
  $('#ssgAdd').onclick = () => editSSG();
  view.querySelectorAll('tr[data-id]').forEach((tr) => tr.onclick = () => editSSG(tr.dataset.id));
  const c = state.config;
  const calc = () => {
    const P = num($('#cP').value), N = num($('#cN').value), Lg = num($('#cL').value), W = num($('#cW').value);
    const m2 = L.m2PerPlayer(Lg, W, P, N);
    if (!(m2 > 0)) { $('#cOut').innerHTML = ''; return; }
    const same = state.ssg.filter((v) => v.players === P);
    const pool = same.length ? same : state.ssg;
    const near = pool.reduce((b, v) => { const d = Math.abs(L.m2PerPlayer(v.length, v.width, v.players, v.neutrals) - m2); return !b || d < b.d ? { v, d } : b; }, null)?.v;
    let out = `<div class="kv"><div><span>Sipërfaqja</span><b>${L.ssgArea(Lg, W)} m²</b></div><div><span>m²/lojtar</span><b>${m2.toFixed(1)}</b></div><div><span>Lojtarë gjithsej</span><b>${P + N}</b></div></div>`;
    if (near) {
      const idx = L.ssgIndex(near.cod, near.neuro), r = L.ssgVerdict(idx, true, c.ssg);
      out += `<p class="small muted">Profili merret nga varianti më i afërt: <b>${esc(near.format)} ${esc(near.variant)}</b> (${Math.round(L.m2PerPlayer(near.length, near.width, near.players, near.neutrals))} m²/lj)${same.length ? '' : ', me numër tjetër lojtarësh'}.</p>
      <div class="kv"><div><span>Aer.</span><b>${near.aer}%</b></div><div><span>Neuro</span><b>${near.neuro}%</b></div><div><span>COD</span><b>${near.cod}%</b></div><div><span>RSA</span><b>${near.rsa}%</b></div><div><span>Speed</span><b>${near.speed}%</b></div>${near.force != null ? `<div><span>Forcë</span><b>${near.force}%</b></div>` : ''}</div>
      <div class="result ${r.code}"><span class="big">Indeksi ${idx}</span> ${badge(r)}<p>Pas stimuli të rëndë: ${esc(r.reason)}</p></div>`;
    }
    const lim = L.ssgLimit(state.ssg, Math.round(P / 2), m2, c.ssg.maxSmall);
    if (lim.length) out += `<div class="notice"><b>Jashtë kufirit të arsyeshëm.</b> ${lim.map(esc).join(' ')}</div>`;
    const diag = Math.sqrt(Lg * Lg + W * W);
    out += `<p class="small muted">Diagonalja e fushës: ${diag.toFixed(1)} m (për sprint diagonal: ${esc(L.distanceType(diag, c.distance).label)}).</p>`;
    $('#cOut').innerHTML = out;
  };
  const dims = () => {
    const P = num($('#dP').value), M = num($('#dM').value);
    if (!(P > 0 && M > 0)) { $('#dOut').innerHTML = ''; return; }
    const d = L.dimsFromTarget(M, P, c.ssg.ratioMin, c.ssg.ratioMax);
    $('#dOut').innerHTML = `<table><thead><tr><th>Raporti</th><th>Përmasat</th><th class="num">m²</th><th class="num">m²/lj</th></tr></thead><tbody>${d.map((x) => `<tr><td>${x.ratio}</td><td><b>${x.length} x ${x.width} m</b></td><td class="num">${x.area}</td><td class="num">${x.m2pp}</td></tr>`).join('')}</tbody></table>
      <p class="small muted">Sipërfaqja e synuar ${Math.round(M * P)} m², me raport gjatësi:gjerësi ${c.ssg.ratioMin}–${c.ssg.ratioMax}. Përmasat rrumbullakohen në metër.</p>`;
  };
  const dist = () => {
    const D = num($('#sD').value); if (!(D > 0)) { $('#sOut').innerHTML = ''; return; }
    const r = L.distanceType(D, c.distance);
    $('#sOut').innerHTML = `<div class="result"><b>${esc(r.label)}</b><p>${esc(r.reason)}</p></div>`;
  };
  ['cP', 'cN', 'cL', 'cW'].forEach((i) => $('#' + i).oninput = calc);
  ['dP', 'dM'].forEach((i) => $('#' + i).oninput = dims);
  $('#sD').oninput = dist;
  calc(); dims(); dist();
}

function editSSG(id) {
  const v = state.ssg.find((x) => x.id === id) || { format: '', variant: 'Standard', players: 8, neutrals: 0, length: 30, width: 25, aer: 0, neuro: 0, cod: 0, rsa: 0, speed: 0, force: 0, notes: '' };
  const n = (k, lbl) => `<label>${lbl}<input name="${k}" type="number" inputmode="decimal" min="0" value="${esc(v[k])}" required></label>`;
  openDialog(`<h3>${id ? 'Ndrysho variantin' : 'Variant i ri'}</h3>
    <div class="grid"><label>Format<input name="format" value="${esc(v.format)}" placeholder="4v4" required></label><label>Varianti<input name="variant" value="${esc(v.variant)}"></label>
    ${n('players', 'Lojtarë')}${n('neutrals', 'Neutralë')}${n('length', 'Gjatësia m')}${n('width', 'Gjerësia m')}
    ${n('aer', 'Aer. %')}${n('neuro', 'Neuro %')}${n('cod', 'COD %')}${n('rsa', 'RSA %')}${n('speed', 'Speed %')}${n('force', 'Forcë %')}</div>
    <label>Shënime: çfarë punon, rrit, rrezikon, kur në javë<textarea name="notes">${esc(v.notes)}</textarea></label>
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${id ? '<button class="btn ghost" value="draw" formnovalidate>Vizato në tabelë</button><button class="btn danger" value="del" formnovalidate>Fshi</button>' : ''}</div>`,
  (fd, act) => {
    if (act === 'draw') { setTimeout(() => boards.createFromSSG(v)); return; }
    if (act === 'del') { state.ssg = state.ssg.filter((x) => x.id !== id); persist(); render(); return; }
    const o = { id: id || S.uid(), format: fd.get('format').trim(), variant: fd.get('variant').trim(), notes: fd.get('notes').trim() };
    for (const k of ['players', 'neutrals', 'length', 'width', 'aer', 'neuro', 'cod', 'rsa', 'speed', 'force']) o[k] = num(fd.get(k));
    state.ssg = id ? state.ssg.map((x) => (x.id === id ? o : x)) : [...state.ssg, o];
    persist(); render();
  });
}

function bindLibrary() {
  const q = $('#libQ');
  q.oninput = () => { state.ui = { ...state.ui, libQ: q.value }; const pos = q.selectionStart; render(); const n = $('#libQ'); n.focus(); n.setSelectionRange(pos, pos); };
  view.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => { state.ui = { ...state.ui, libCat: b.dataset.cat }; render(); });
  $('#exAdd').onclick = () => editExercise();
  view.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => editExercise(b.dataset.edit));
  view.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => confirmBox('Ta fshij këtë ushtrim?', 'Fshi', () => { state.exercises = state.exercises.filter((e) => e.id !== b.dataset.del); persist(); render(); }));
  view.querySelectorAll('[data-draw]').forEach((b) => b.onclick = () => boards.createForExercise(state.exercises.find((e) => e.id === b.dataset.draw)));
  view.querySelectorAll('[data-unboard]').forEach((b) => b.onclick = () => { delete state.exercises.find((e) => e.id === b.dataset.unboard).board; persist(); render(); toast('Tabela u hoq nga ushtrimi, por mbetet te Tabela Taktike.'); });
  view.querySelectorAll('[data-cat-edit]').forEach((tr) => tr.onclick = () => editCategory(tr.dataset.catEdit));
  $('#catAdd').onclick = () => editCategory();
}

const seqOptions = (cur, none) => `<option value="">${none}</option>${state.sequence.types.map((n, i) => `<option value="${i}" ${cur === i ? 'selected' : ''}>${i + 1}. ${esc(n)}</option>`).join('')}`;
const seqVal = (v) => (v === '' || v == null ? undefined : Number(v));

function editExercise(id) {
  const e = state.exercises.find((x) => x.id === id) || { name: '', cat: state.ui?.libCat || state.categories[0]?.id };
  const t = (k, lbl) => `<label>${lbl}<textarea name="${k}">${esc(e[k])}</textarea></label>`;
  openDialog(`<h3>${id ? 'Ndrysho ushtrimin' : 'Ushtrim i ri'}</h3>
    <label>Emri<input name="name" value="${esc(e.name)}" required></label>
    <label>Kategoria<select name="cat">${state.categories.map((c) => `<option value="${esc(c.id)}" ${c.id === e.cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <div class="grid">${['format', 'size', 'sets', 'rest', 'intensity'].map((k) => `<label>${EX_FIELDS.find((f) => f[0] === k)[1]}<input name="${k}" value="${esc(e[k])}"></label>`).join('')}</div>
    ${t('notes', 'Shënime')}${t('how', 'Zbatimi')}${t('load', 'Çfarë ngarkon')}${t('care', 'Kujdes')}
    <div class="grid"><label>Vendi në javë (MD)<input name="md" value="${esc(e.md)}" placeholder="MD-4"></label><label>Rikuperimi<input name="rec" value="${esc(e.rec)}" placeholder="72 orë"></label></div>
    <label>Stimuli në matricën e sekuencimit<select name="seq">${seqOptions(e.seq, 'Si kategoria')}</select></label>
    <label class="check"><input type="checkbox" name="ecc" ${e.ecc ? 'checked' : ''}> Ekscentrik i plotë (rregulli 72 orë para ndeshjes)</label>
    <label>Burimi (dokumenti yt ose parafrazim me burim)<input name="src" value="${esc(e.src)}"></label>
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button></div>`,
  (fd) => {
    const o = { ...e, id: id || S.uid(), seq: seqVal(fd.get('seq')), ecc: !!fd.get('ecc') };
    delete o.draft;
    for (const k of ['name', 'cat', 'format', 'size', 'sets', 'rest', 'intensity', 'notes', 'how', 'load', 'care', 'md', 'rec', 'src']) o[k] = String(fd.get(k) || '').trim();
    state.exercises = id ? state.exercises.map((x) => (x.id === id ? o : x)) : [...state.exercises, o];
    persist(); render();
  });
}

function editCategory(id) {
  const c = state.categories.find((x) => x.id === id) || { name: '', stimulus: '', md: '', recovery: '' };
  const used = id && state.exercises.some((e) => e.cat === id);
  openDialog(`<h3>${id ? 'Ndrysho kategorinë' : 'Kategori e re'}</h3>
    <label>Emri<input name="name" value="${esc(c.name)}" required></label>
    <label>Stimuli<textarea name="stimulus">${esc(c.stimulus)}</textarea></label>
    <div class="grid"><label>Dita e përshtatshme (MD-N)<input name="md" value="${esc(c.md)}"></label><label>Rikuperimi minimal<input name="recovery" value="${esc(c.recovery)}"></label></div>
    <label>Stimuli në matricën e sekuencimit<select name="seq">${seqOptions(c.seq, 'Pa lidhje')}</select></label>
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${id && !used ? '<button class="btn danger" value="del" formnovalidate>Fshi</button>' : ''}</div>`,
  (fd, act) => {
    if (act === 'del') { state.categories = state.categories.filter((x) => x.id !== id); persist(); render(); return; }
    const o = { ...c, id: id || S.uid(), name: fd.get('name').trim(), stimulus: fd.get('stimulus').trim(), md: fd.get('md').trim(), recovery: fd.get('recovery').trim(), seq: seqVal(fd.get('seq')) };
    state.categories = id ? state.categories.map((x) => (x.id === id ? o : x)) : [...state.categories, o];
    persist(); render();
  });
}

function bindLoad() {
  const upd = () => { const r = num($('#lRpe').value), m = num($('#lMin').value); $('#lCalc').textContent = r && m ? `sRPE = ${r} × ${m} = ${L.srpe(r, m)}` : 'sRPE = RPE × minuta'; };
  $('#lRpe').oninput = upd; $('#lMin').oninput = upd;
  $('#loadForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), who = fd.get('player');
    const ids = who === '*' ? state.players.map((p) => p.id) : [who];
    if (!ids.length) { toast('Shto lojtarët fillimisht.'); return; }
    const ts = new Date().toISOString();
    for (const p of ids) state.loads.push({ id: S.uid() + p, player: p, date: fd.get('date'), rpe: num(fd.get('rpe')), minutes: num(fd.get('minutes')), ts });
    persist(); toast(`U ruajt për ${ids.length} lojtar${ids.length > 1 ? 'ë' : ''}.`); render();
  };
  $('#playerForm').onsubmit = (e) => {
    e.preventDefault(); const n = $('#pName').value.trim(); if (!n) return;
    state.players.push({ id: S.uid(), name: n }); persist(); render(); $('#pName').focus();
  };
  view.querySelectorAll('[data-pdel]').forEach((b) => b.onclick = () => removePlayer(b.dataset.pdel, render));
  view.querySelectorAll('[data-ldel]').forEach((b) => b.onclick = () => { state.loads = state.loads.filter((x) => x.id !== b.dataset.ldel); persist(); render(); });
}

// Removes the player with everything recorded about them (loads, tests, attendance, injuries).
function removePlayer(id, then) {
  confirmBox('Ta fshij lojtarin me ngarkesat, testet, prezencën dhe dëmtimet e tij?', 'Fshi', () => {
    state.players = state.players.filter((p) => p.id !== id); state.loads = state.loads.filter((x) => x.player !== id); state.tests = state.tests.filter((x) => x.player !== id);
    Object.values(state.week.days).forEach((d) => { if (d.att) delete d.att[id]; });
    persist(); then();
  });
}

function bindPrevention() {
  const go = () => {
    const d = num($('#eD').value), m = view.querySelector('input[name=eM]:checked').value;
    const r = L.eccentricCheck(d, m, state.config.eccentric.minDays);
    $('#eOut').innerHTML = `<div class="result ${r.code}">${badge(r)}<p>${esc(r.reason)}</p></div>`;
  };
  $('#eD').onchange = go; view.querySelectorAll('input[name=eM]').forEach((i) => i.onchange = go); go();
}

function bindSettings() {
  view.querySelectorAll('[data-cfg]').forEach((inp) => inp.onchange = () => {
    const [g, k] = inp.dataset.cfg.split('.'); const v = num(inp.value, NaN);
    if (!Number.isFinite(v)) { inp.value = state.config[g][k]; return; }
    state.config[g][k] = v; persist(); toast('U ruajt.');
  });
  $('#bkSave').onclick = async () => {
    try { await saveFile(`performanca-${today()}.json`, new Blob([S.exportJSON(state)], { type: 'application/json' })); }
    catch (err) { toast('Kopja nuk u ruajt: ' + (err?.message || 'gabim')); }
  };
  $('#bkCopy').onclick = async () => { try { await navigator.clipboard.writeText(S.exportJSON(state)); toast('U kopjua.'); } catch { toast('Kopjimi nuk u lejua.'); } };
  $('#bkLoad').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const s = S.importJSON(await f.text()); confirmBox('Të zëvendësoj të gjitha të dhënat me kopjen?', 'Rikthe', () => { state = s; persist(); toast('U rikthye.'); render(); }); }
    catch (err) { toast(err.message); }
    e.target.value = '';
  };
  $('#reset').onclick = () => confirmBox('Të kthej pragjet dhe 33 SSG-të e dokumentit tënd? Ushtrimet dhe ngarkesat mbeten.', 'Kthe', () => {
    const d = S.resetDefaults(); state.config = d.config; state.ssg = d.ssg; persist(); render();
  });
}

function bindMicro() {
  const w = state.week;
  $('#mMatch').onchange = (e) => { w.matchDate = e.target.value; state.ui = { ...state.ui, mDay: '' }; persist(); render(); };
  if (!w.matchDate) return;
  const sel = view.querySelector('tr.sel')?.dataset.day;
  const dayObj = () => (w.days[sel] ||= { items: [] });
  view.querySelectorAll('tr[data-day]').forEach((tr) => tr.onclick = () => { state.ui = { ...state.ui, mDay: tr.dataset.day }; render(); });
  $('#mCat').onchange = (e) => { state.ui = { ...state.ui, mCat: e.target.value, mDay: sel }; render(); };
  $('#mAdd').onclick = () => { const id = $('#mEx').value; if (!id) return; dayObj().items.push({ ex: id }); state.ui = { ...state.ui, mDay: sel }; persist(); render(); };
  view.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => { dayObj().items.splice(Number(b.dataset.rm), 1); state.ui = { ...state.ui, mDay: sel }; persist(); render(); });
  const num2 = (id, k) => { $(id).onchange = (e) => { dayObj()[k] = e.target.value === '' ? undefined : num(e.target.value); state.ui = { ...state.ui, mDay: sel }; persist(); render(); }; };
  num2('#mRpe', 'rpe'); num2('#mMin', 'minutes');
  $('#mDone')?.addEventListener('click', () => {
    const d = dayObj();
    if (!(d.rpe > 0 && d.minutes > 0)) { toast('Vendos RPE dhe minutat.'); return; }
    if (!state.players.length) { toast('Shto lojtarët te Load Monitor.'); return; }
    const ts = new Date().toISOString(), who = L.trained(state.players, d.att);
    if (!who.length) { toast('Asnjë lojtar nuk është prezent te kjo seancë.'); return; }
    who.forEach((p) => state.loads.push({ id: S.uid() + p.id, player: p.id, date: sel, rpe: d.rpe, minutes: d.minutes, ts, session: sel }));
    d.done = true; state.ui = { ...state.ui, mDay: sel }; persist(); toast(`Ngarkesa u regjistrua për ${who.length} lojtar${who.length > 1 ? 'ë' : ''}.`); render();
  });
  $('#mUndo')?.addEventListener('click', () => confirmBox('Të anuloj kryerjen dhe të heq ngarkesat e kësaj seance?', 'Anulo kryerjen', () => {
    state.loads = state.loads.filter((x) => x.session !== sel); dayObj().done = false; state.ui = { ...state.ui, mDay: sel }; persist(); render();
  }));
}

function bindPreseason() {
  const p = state.preseason;
  $('#psStart').onchange = (e) => { p.start = e.target.value; persist(); render(); };
  $('#psRef').onchange = (e) => { p.refLoad = num(e.target.value, p.refLoad); persist(); render(); };
  view.querySelectorAll('[data-psw]').forEach((b) => b.onclick = () => { state.ui = { ...state.ui, psW: Number(b.dataset.psw) }; render(); });
  view.querySelectorAll('[data-ps]').forEach((i) => i.onchange = () => { const [w, k] = i.dataset.ps.split('.'); p.curve[w][k] = num(i.value, p.curve[w][k]); persist(); render(); });
}

function bindSequence() {
  const q = state.sequence, M = () => q[state.ui?.qMode === 'same' ? 'same' : 'next'];
  const pick = () => { state.ui = { ...state.ui, qY: Number($('#qY').value), qT: Number($('#qT').value) }; render(); };
  $('#qY').onchange = pick; $('#qT').onchange = pick;
  view.querySelectorAll('input[name=qMode]').forEach((r) => r.onchange = () => { state.ui = { ...state.ui, qMode: r.value }; render(); });
  view.querySelectorAll('[data-setv]').forEach((b) => b.onclick = () => {
    const k = `${$('#qY').value}|${$('#qT').value}`;
    if (!b.dataset.setv) delete M()[k]; else M()[k] = { v: b.dataset.setv, why: $('#qWhy').value.trim() };
    persist(); render();
  });
  $('#qWhy').onchange = () => { const k = `${$('#qY').value}|${$('#qT').value}`; if (M()[k]) { M()[k].why = $('#qWhy').value.trim(); persist(); } };
  view.querySelectorAll('[data-ij]').forEach((td) => td.onclick = () => { const [i, j] = td.dataset.ij.split('|').map(Number); state.ui = { ...state.ui, qY: i, qT: j }; render(); scrollTo(0, 0); });
  view.querySelectorAll('[data-ren]').forEach((th) => th.onclick = () => {
    const i = Number(th.dataset.ren);
    openDialog(`<h3>Riemërto stimulin ${i + 1}</h3><label>Emri<input name="n" value="${esc(q.types[i])}" required></label><div class="row"><button class="btn" value="ok">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button></div>`,
      (fd) => { q.types[i] = fd.get('n').trim(); persist(); render(); });
  });
  const editRule = (i) => { const r = i == null ? { t: '', p: '' } : q.rules[i]; openDialog(`<h3>${i == null ? 'Rregull i ri' : `Rregulli ${i + 1}`}</h3>
    <label>Titulli<input name="t" value="${esc(r.t)}" required></label><label>Shpjegimi<textarea name="p">${esc(r.p)}</textarea></label>
    <div class="row"><button class="btn" value="ok">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${i == null ? '' : '<button class="btn danger" value="del" formnovalidate>Fshi</button>'}</div>`,
  (fd, act) => { const o = { t: fd.get('t').trim(), p: fd.get('p').trim() }; if (act === 'del') q.rules.splice(i, 1); else if (i == null) q.rules.push(o); else q.rules[i] = o; persist(); render(); }); };
  $('#ruleAdd').onclick = () => editRule(null);
  view.querySelectorAll('[data-rule]').forEach((b) => b.onclick = () => editRule(Number(b.dataset.rule)));
}

function bindTests() {
  $('#tForm')?.addEventListener('submit', (e) => {
    e.preventDefault(); const fd = new FormData(e.target);
    state.tests.push({ id: S.uid(), date: fd.get('date'), player: fd.get('player'), test: fd.get('test').trim(), value: num(fd.get('value')) });
    persist(); toast('U ruajt.'); render();
  });
  $('#tImport').onclick = () => {
    const rows = L.parseCSV($('#tCsv').value), byName = Object.fromEntries(state.players.map((p) => [p.name.toLowerCase(), p.id]));
    let ok = 0, miss = new Set();
    for (const r of rows) { const id = byName[r.player.toLowerCase()]; if (!id) { miss.add(r.player); continue; } state.tests.push({ id: S.uid() + ok, date: r.date, player: id, test: r.test, value: r.value }); ok++; }
    persist(); toast(`U importuan ${ok} rreshta${miss.size ? `; lojtarë të panjohur: ${[...miss].join(', ')}` : ''}.`); render();
  };
  view.querySelectorAll('[data-tdel]').forEach((b) => b.onclick = () => { state.tests = state.tests.filter((x) => x.id !== b.dataset.tdel); persist(); render(); });
}

const BIND = { ssg: bindSSG, library: bindLibrary, load: bindLoad, prevention: bindPrevention, settings: bindSettings,
  microcycle: bindMicro, preseason: bindPreseason, sequence: bindSequence, tests: bindTests };

// ---------- Windows kept in their own files ----------
const ctx = { $, esc, num, view, S, state: () => state, persist, render: () => render(), toast, openDialog, confirmBox, saveFile, badge, vb, dayName, today, checksFor, checkExercise, removePlayer, EX_FIELDS };
const boards = boardWindows(ctx); ctx.boards = boards;
const WIN = { board: boards, ...teamWindows(ctx) };

// ---------- Router ----------
function render() {
  const [id, arg] = (location.hash.slice(1) || 'home').split('/').map(decodeURIComponent);
  const m = MENU.find((x) => x.id === id);
  const known = id === 'home' || id === 'settings' || m;
  const key = known ? id : 'home';
  $('#title').textContent = key === 'home' ? 'Performanca fizike' : key === 'settings' ? 'Cilësimet' : WIN[key] ? WIN[key].title(arg) : m.name;
  $('#back').hidden = key === 'home';
  boards.leave();
  view.innerHTML = WIN[key] ? WIN[key].html(arg) : VIEWS[key] ? VIEWS[key]() : planned(key);
  labelTables(view);
  WIN[key] ? WIN[key].bind(arg) : BIND[key]?.();
}

// Detail pages (#board/id) go back to their list, lists go home.
$('#back').onclick = () => { const [id, arg] = location.hash.slice(1).split('/'); location.hash = arg ? id : ''; };
$('#settings').onclick = () => { location.hash = 'settings'; };
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
render();
S.askPersistent();

if (!NATIVE && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
