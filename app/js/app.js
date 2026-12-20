import * as L from './logic.js';
import { MENU, PLANNED } from './defaults.js';
import * as S from './store.js';

let state = S.load();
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
  return false;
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
      <td class="num">${v.rsa}%</td><td class="num">${v.speed}%</td><td class="num"><b>${idx}</b></td><td>${badge(r)}</td></tr>`;
    }).join('');
    const notes = state.ssg.filter((v) => v.notes);
    return `
    <label class="check"><input type="checkbox" id="ssgHeavy" ${heavy ? 'checked' : ''}> Pas stimuli të rëndë (ekscentrik, forcë maksimale, speed, RSA)</label>
    <div class="scroll"><table><thead><tr><th>Format</th><th>Përmasat (m²/lj)</th><th class="num">Aer.</th><th class="num">Neuro</th><th class="num">COD</th><th class="num">RSA</th><th class="num">Speed</th><th class="num">Indeksi</th><th>Verdikti</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="row"><button class="btn ghost" id="ssgAdd">Shto variant</button><span class="muted small">${state.ssg.length} variante. Prek një rresht për ta ndryshuar.</span></div>
    ${state.ssg.length < 33 ? `<p class="notice">Excel v4 kishte 33 variante; këtu janë ${state.ssg.length} nga CLAUDE.md. Përqindjet janë vlerësimet e tua: shtoji ose ndryshoji.</p>` : ''}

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
      <p><b>Përqindjet</b>: sa pjesë e stimulit është aerobik, neuromuskular (shpërthime), COD (ndryshim drejtimi), RSA dhe speed. Janë vlerësime të pavarura, nuk mblidhen në 100%.</p>
      <p><b>Indeksi</b> = %COD + %Neuro: sa rëndë ngarkohen këmbët me frenime dhe shpërthime.</p>
      <p><b>Verdikti</b> vlen vetëm pas stimuli të rëndë: ≥${c.no} Jo, ${c.limited}–${c.no - 1} Kufizuar (gjysma e vëllimit), nën ${c.limited} Po. Pragjet ndryshohen te Cilësimet.</p>
    </details>
    <details class="explain"><summary>Shpjegime sipas formatit</summary>
      ${notes.length ? notes.map((v) => `<h3>${esc(v.format)} ${esc(v.variant)}</h3><p style="white-space:pre-wrap">${esc(v.notes)}</p>`).join('') : '<p class="muted">Ende pa shënime. Hap një variant dhe shkruaj çfarë punon, çfarë rrit, çfarë rrezikon dhe kur bëhet në javë.</p>'}
    </details>`;
  },

  // ----- Library -----
  library() {
    const q = (state.ui?.libQ || '').toLowerCase(), cat = state.ui?.libCat || '';
    const catName = (id) => state.categories.find((c) => c.id === id)?.name || '—';
    const list = state.exercises.filter((e) => (!cat || e.cat === cat) && (!q || (e.name + ' ' + e.load + ' ' + e.how).toLowerCase().includes(q)));
    const F = [['how', 'Zbatimi'], ['load', 'Çfarë ngarkon'], ['care', 'Kujdes'], ['md', 'Vendi në javë'], ['rec', 'Rikuperimi'], ['src', 'Burimi']];
    return `
    <div class="grid"><label>Kërko<input id="libQ" type="search" value="${esc(state.ui?.libQ || '')}" placeholder="Emri ose çfarë ngarkon"></label></div>
    <div class="chips"><button data-cat="" aria-pressed="${!cat}">Të gjitha (${state.exercises.length})</button>${state.categories.map((c) => `<button data-cat="${esc(c.id)}" aria-pressed="${cat === c.id}">${esc(c.name)} (${state.exercises.filter((e) => e.cat === c.id).length})</button>`).join('')}</div>
    <div class="row"><button class="btn" id="exAdd">Shto ushtrim</button></div>
    ${list.length ? list.map((e) => `<details class="ex"><summary><span>${esc(e.name)}</span><span class="muted small">${esc(catName(e.cat))}${e.md ? ' · ' + esc(e.md) : ''}</span></summary>
      <dl>${F.filter(([k]) => e[k]).map(([k, t]) => `<dt>${t}</dt><dd>${esc(e[k])}</dd>`).join('')}</dl>
      <div class="row"><button class="btn ghost" data-edit="${esc(e.id)}">Ndrysho</button><button class="btn danger" data-del="${esc(e.id)}">Fshi</button></div></details>`).join('')
      : `<p class="muted">${state.exercises.length ? 'Asnjë ushtrim nuk përputhet me kërkimin.' : 'Biblioteka është bosh. Shto ushtrimin e parë; kartela ka zbatimin, çfarë ngarkon, kujdesin, ditën në javë (MD) dhe rikuperimin.'}</p>`}

    <details class="explain"><summary>Kategoritë (${state.categories.length})</summary>
      <p class="small muted">Kategoria përcakton stimulin, ditën e përshtatshme (MD-N) dhe rikuperimin minimal. Plotësoji sipas metodës tënde.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Kategoria</th><th>Stimuli</th><th>MD</th><th>Rikuperimi</th></tr></thead><tbody>
      ${state.categories.map((c) => `<tr class="click" data-cat-edit="${esc(c.id)}"><td><b>${esc(c.name)}</b></td><td>${esc(c.stimulus) || '<span class="muted">plotëso</span>'}</td><td>${esc(c.md)}</td><td>${esc(c.recovery)}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn ghost" id="catAdd">Shto kategori</button></div>
    </details>`;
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
    </details>`;
  },

  // ----- Prevention (muscle state + eccentric rule) -----
  prevention() {
    const m = state.config.eccentric.minDays;
    return `
    <div class="scroll"><table class="stack"><thead><tr><th>Gjendja e muskulit</th><th>Çfarë lejohet</th><th>Vendimi</th></tr></thead><tbody>
      <tr><td><b>I freskët</b></td><td>Ekscentrik i plotë (vetëm MD-${m} ose më herët)</td><td><span class="v po">Po</span></td></tr>
      <tr><td><b>I ngarkuar</b></td><td>Izometrik me 40–50% përpjekje</td><td><span class="v kufizuar">Kufizuar</span></td></tr>
      <tr><td><b>Dhimbje e fortë</b></td><td>Pushim i zonës, stafi mjekësor</td><td><span class="v jo">Jo</span></td></tr>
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
    <p class="notice">Biomekanika e ijes dhe seancat sipas lodhjes shtohen kur të kemi përmbajtjen tënde.</p>`;
  },

  // ----- Settings -----
  settings() {
    const c = state.config;
    const f = (grp, key, lbl, step = 1) => `<label>${lbl}<input type="number" step="${step}" inputmode="decimal" data-cfg="${grp}.${key}" id="cfg-${grp}-${key}" value="${c[grp][key]}"></label>`;
    return `
    <p class="muted">Këto janë vlerësimet e tua praktike. Ndryshimet ruhen menjëherë në këtë pajisje.</p>
    <h3>SSG</h3><div class="grid">${f('ssg', 'no', 'Indeksi "Jo" nga')}${f('ssg', 'limited', 'Indeksi "Kufizuar" nga')}${f('ssg', 'ratioMin', 'Raporti gjat.:gjer. min', 0.05)}${f('ssg', 'ratioMax', 'Raporti gjat.:gjer. max', 0.05)}</div>
    <h3>Distanca</h3><div class="grid">${f('distance', 'accelMax', 'Akselerim nën (m)')}${f('distance', 'maxSpeedFrom', 'Shpejtësi maks. nga (m)')}</div>
    <h3>ACWR</h3><div class="grid">${f('acwr', 'low', 'E ulët nën', 0.05)}${f('acwr', 'safe', 'E sigurt deri', 0.05)}${f('acwr', 'caution', 'Kujdes deri', 0.05)}${f('acwr', 'acuteDays', 'Ditë akute')}${f('acwr', 'chronicDays', 'Ditë kronike')}</div>
    <h3>Ekscentrik</h3><div class="grid">${f('eccentric', 'minDays', 'Ekscentrik i plotë nga MD-')}</div>

    <h2>Kopja rezervë</h2>
    <p class="small">Të dhënat ruhen vetëm në këtë telefon. Bëj kopje rezervë herë pas here dhe ruaje në Drive ose email.</p>
    <div class="row"><button class="btn" id="bkSave">Shkarko kopjen</button><button class="btn ghost" id="bkCopy">Kopjo tekstin</button>
      <label class="btn ghost" style="display:inline-flex;flex-direction:row;align-items:center;color:var(--ink);font-weight:600">Rikthe nga skedari<input id="bkLoad" type="file" accept="application/json,.json" hidden></label></div>
    <div class="row"><button class="btn danger" id="reset">Kthe vlerat fillestare</button></div>
    <p class="small muted">Versioni 0.1 · ${state.exercises.length} ushtrime · ${state.ssg.length} SSG · ${state.players.length} lojtarë · ${state.loads.length} regjistrime</p>`;
  },
};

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
      <div class="kv"><div><span>Aer.</span><b>${near.aer}%</b></div><div><span>Neuro</span><b>${near.neuro}%</b></div><div><span>COD</span><b>${near.cod}%</b></div><div><span>RSA</span><b>${near.rsa}%</b></div><div><span>Speed</span><b>${near.speed}%</b></div></div>
      <div class="result ${r.code}"><span class="big">Indeksi ${idx}</span> ${badge(r)}<p>Pas stimuli të rëndë: ${esc(r.reason)}</p></div>`;
    }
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
  const v = state.ssg.find((x) => x.id === id) || { format: '', variant: 'Standard', players: 8, neutrals: 0, length: 30, width: 25, aer: 0, neuro: 0, cod: 0, rsa: 0, speed: 0, notes: '' };
  const n = (k, lbl) => `<label>${lbl}<input name="${k}" type="number" inputmode="decimal" min="0" value="${esc(v[k])}" required></label>`;
  openDialog(`<h3>${id ? 'Ndrysho variantin' : 'Variant i ri'}</h3>
    <div class="grid"><label>Format<input name="format" value="${esc(v.format)}" placeholder="4v4" required></label><label>Varianti<input name="variant" value="${esc(v.variant)}"></label>
    ${n('players', 'Lojtarë')}${n('neutrals', 'Neutralë')}${n('length', 'Gjatësia m')}${n('width', 'Gjerësia m')}
    ${n('aer', 'Aer. %')}${n('neuro', 'Neuro %')}${n('cod', 'COD %')}${n('rsa', 'RSA %')}${n('speed', 'Speed %')}</div>
    <label>Shënime: çfarë punon, rrit, rrezikon, kur në javë<textarea name="notes">${esc(v.notes)}</textarea></label>
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${id ? '<button class="btn danger" value="del" formnovalidate>Fshi</button>' : ''}</div>`,
  (fd, act) => {
    if (act === 'del') { state.ssg = state.ssg.filter((x) => x.id !== id); persist(); render(); return; }
    const o = { id: id || S.uid(), format: fd.get('format').trim(), variant: fd.get('variant').trim(), notes: fd.get('notes').trim() };
    for (const k of ['players', 'neutrals', 'length', 'width', 'aer', 'neuro', 'cod', 'rsa', 'speed']) o[k] = num(fd.get(k));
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
  view.querySelectorAll('[data-cat-edit]').forEach((tr) => tr.onclick = () => editCategory(tr.dataset.catEdit));
  $('#catAdd').onclick = () => editCategory();
}

function editExercise(id) {
  const e = state.exercises.find((x) => x.id === id) || { name: '', cat: state.ui?.libCat || state.categories[0]?.id, how: '', load: '', care: '', md: '', rec: '', src: '' };
  const t = (k, lbl) => `<label>${lbl}<textarea name="${k}">${esc(e[k])}</textarea></label>`;
  openDialog(`<h3>${id ? 'Ndrysho ushtrimin' : 'Ushtrim i ri'}</h3>
    <label>Emri<input name="name" value="${esc(e.name)}" required></label>
    <label>Kategoria<select name="cat">${state.categories.map((c) => `<option value="${esc(c.id)}" ${c.id === e.cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    ${t('how', 'Zbatimi')}${t('load', 'Çfarë ngarkon')}${t('care', 'Kujdes')}
    <div class="grid"><label>Vendi në javë (MD)<input name="md" value="${esc(e.md)}" placeholder="MD-4"></label><label>Rikuperimi<input name="rec" value="${esc(e.rec)}" placeholder="72 orë"></label></div>
    <label>Burimi (dokumenti yt ose parafrazim me burim)<input name="src" value="${esc(e.src)}"></label>
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button></div>`,
  (fd) => {
    const o = { id: id || S.uid() };
    for (const k of ['name', 'cat', 'how', 'load', 'care', 'md', 'rec', 'src']) o[k] = String(fd.get(k) || '').trim();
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
    <div class="row"><button class="btn" value="save">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${id && !used ? '<button class="btn danger" value="del" formnovalidate>Fshi</button>' : ''}</div>`,
  (fd, act) => {
    if (act === 'del') { state.categories = state.categories.filter((x) => x.id !== id); persist(); render(); return; }
    const o = { id: id || S.uid(), name: fd.get('name').trim(), stimulus: fd.get('stimulus').trim(), md: fd.get('md').trim(), recovery: fd.get('recovery').trim() };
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
  view.querySelectorAll('[data-pdel]').forEach((b) => b.onclick = () => confirmBox('Ta heq lojtarin dhe ngarkesat e tij?', 'Hiq', () => {
    state.players = state.players.filter((p) => p.id !== b.dataset.pdel); state.loads = state.loads.filter((x) => x.player !== b.dataset.pdel); persist(); render();
  }));
  view.querySelectorAll('[data-ldel]').forEach((b) => b.onclick = () => { state.loads = state.loads.filter((x) => x.id !== b.dataset.ldel); persist(); render(); });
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
  $('#bkSave').onclick = () => {
    const blob = new Blob([S.exportJSON(state)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `performanca-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#bkCopy').onclick = async () => { try { await navigator.clipboard.writeText(S.exportJSON(state)); toast('U kopjua.'); } catch { toast('Kopjimi nuk u lejua.'); } };
  $('#bkLoad').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const s = S.importJSON(await f.text()); confirmBox('Të zëvendësoj të gjitha të dhënat me kopjen?', 'Rikthe', () => { state = s; persist(); toast('U rikthye.'); render(); }); }
    catch (err) { toast(err.message); }
    e.target.value = '';
  };
  $('#reset').onclick = () => confirmBox('Të kthej pragjet dhe SSG-të fillestare? Ushtrimet dhe ngarkesat mbeten.', 'Kthe', () => {
    const d = S.resetDefaults(); state.config = d.config; state.ssg = d.ssg; persist(); render();
  });
}

const BIND = { ssg: bindSSG, library: bindLibrary, load: bindLoad, prevention: bindPrevention, settings: bindSettings };

// ---------- Router ----------
function render() {
  const id = location.hash.slice(1) || 'home';
  const m = MENU.find((x) => x.id === id);
  const known = id === 'home' || id === 'settings' || m;
  const key = known ? id : 'home';
  $('#title').textContent = key === 'home' ? 'Performanca fizike' : key === 'settings' ? 'Cilësimet' : m.name;
  $('#back').hidden = key === 'home';
  view.innerHTML = VIEWS[key] ? VIEWS[key]() : planned(key);
  BIND[key]?.();
}

$('#back').onclick = () => { location.hash = ''; };
$('#settings').onclick = () => { location.hash = 'settings'; };
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
render();
S.askPersistent();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
