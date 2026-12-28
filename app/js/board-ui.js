// Tactical board windows: list of boards (#board) and the editor (#board/<id>).
import * as B from './board.js';
import * as M from './media.js';
import * as L from './logic.js';

const TOOLS = [
  ['move', 'Zhvendos'], ['p:a', 'Skuadra A'], ['p:b', 'Skuadra B'], ['p:n', 'Neutral'], ['p:g', 'Portier'], ['ball', 'Top'],
  ...Object.entries(B.LINES).map(([k, n]) => ['l:' + k, n]),
  ...Object.entries(B.GEAR).filter(([k]) => k !== 'ball'), ['rect', 'Zonë'], ['ell', 'Rreth'], ['t', 'Tekst'],
];
const toolIcon = (b, t) => {
  if (t === 'move') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 2-2 6z"/></svg>';
  const [k, s] = t.split(':');
  const o = k === 'l' ? { k, s, x: -1.7, y: 1, x2: 1.7, y2: -1 } : k === 'rect' || k === 'ell' ? { k, x: -1.5, y: -1, w: 3, h: 2 } : k === 'goal' ? { k: 'mini', x: 0, y: 0 } : { k, team: s, x: 0, y: 0, label: s === 'n' ? 'N' : s === 'g' ? '1' : s ? s.toUpperCase() : '', text: 'T' };
  const big = k === 'ladder' ? 3 : k === 'goal' ? 1.4 : 2;
  return `<svg class="ti" viewBox="${-big} ${-big} ${big * 2} ${big * 2}" aria-hidden="true">${B.drawObj(b, o, 1)}</svg>`;
};

export function boardWindows(ctx) {
  const { $, esc, num, view, S, state, persist, render, toast, openDialog, confirmBox, saveFile, badge } = ctx;
  const find = (id) => state().boards.find((b) => b.id === id);
  const clean = (s) => s.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'tabela';

  // ---------- New board ----------
  function create(opts = {}) {
    const ssg = state().ssg;
    openDialog(`<h3>Tabelë e re</h3>
      <label>Emri<input name="name" value="${esc(opts.name || '')}" placeholder="p.sh. Dalja nga presioni" required></label>
      <label>Dosja (opsionale)<input name="folder" list="bdF" value="${esc(opts.folder || '')}"><datalist id="bdF">${folders().map((x) => `<option value="${esc(x)}">`).join('')}</datalist></label>
      <label>Fusha<select name="pitch">${Object.entries(B.PITCHES).map(([k, p]) => `<option value="${k}" ${k === (opts.pitch || 'full') ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label>
      <label>Ose nis nga një SSG i tabelës tënde<select name="ssg"><option value="">Jo</option>${ssg.map((v) => `<option value="${esc(v.id)}" ${v.id === opts.ssg ? 'selected' : ''}>${esc(v.format)} ${esc(v.variant)} · ${v.length}x${v.width}m</option>`).join('')}</select></label>
      <div class="row"><button class="btn" value="ok">Krijo</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button></div>`,
    (fd) => {
      const v = ssg.find((x) => x.id === fd.get('ssg'));
      const b = v ? fromSSG(v) : B.newBoard({ id: S.uid(), pitch: fd.get('pitch'), ...(fd.get('pitch') === 'grid' && opts.size ? opts.size : {}) });
      if (!v && opts.format && b.pitch === 'grid') b.frames[0].objs = B.placeTeams(b, opts.format.a, opts.format.b);
      b.name = fd.get('name').trim(); b.folder = fd.get('folder').trim();
      state().boards.unshift(b); opts.onCreate?.(b); persist();
      location.hash = 'board/' + b.id;
    });
  }
  function fromSSG(v) {
    const b = B.newBoard({ id: S.uid(), name: `${v.format} ${v.variant}`, pitch: 'grid', len: v.length, wid: v.width });
    const s = B.parseFormat(v.format), tot = v.players;
    b.frames[0].objs = B.placeTeams(b, s ? s.a : Math.ceil(tot / 2), s ? s.b : Math.floor(tot / 2), v.neutrals || 0);
    return b;
  }
  const createFromSSG = (v) => create({ name: `${v.format} ${v.variant}`, ssg: v.id, folder: 'SSG' });
  // From a library exercise: its size and format fill the first picture.
  const createForExercise = (e) => {
    const size = B.parseSize(e.size), format = B.parseFormat(e.format) || B.parseFormat(e.name);
    create({ name: e.name, pitch: size ? 'grid' : 'half', size, format, onCreate: (b) => { e.board = b.id; } });
  };
  const folders = () => [...new Set(state().boards.map((b) => b.folder).filter(Boolean))].sort();

  // ---------- List ----------
  const ui = { q: '', folder: '' };
  function listHTML() {
    const all = state().boards, q = ui.q.toLowerCase();
    if (ui.folder && !folders().includes(ui.folder)) ui.folder = '';
    const list = all.filter((b) => (!ui.folder || b.folder === ui.folder) && (!q || `${b.name} ${b.folder} ${b.note}`.toLowerCase().includes(q)));
    return `<div class="row"><button class="btn" id="bNew">Tabelë e re</button>${all.length ? `<input id="bQ" type="search" aria-label="Kërko tabelë" placeholder="Kërko" value="${esc(ui.q)}" style="flex:1;min-width:150px">` : ''}</div>
    ${folders().length ? `<div class="chips"><button data-f="" aria-pressed="${!ui.folder}">Të gjitha (${all.length})</button>${folders().map((x) => `<button data-f="${esc(x)}" aria-pressed="${ui.folder === x}">${esc(x)}</button>`).join('')}</div>` : ''}
    ${list.length ? `<div class="boards">${list.map((b) => `<a href="#board/${esc(b.id)}">${B.thumb(b)}<b>${esc(b.name)}</b><span class="small muted">${b.frames.length > 1 ? `Animacion, ${b.frames.length} kuadro${b.vars.length ? `, ${b.vars.length} ${b.vars.length > 1 ? 'variante' : 'variant'}` : ''}` : 'Diagram'}</span></a>`).join('')}</div>`
      : `<p class="muted">${all.length ? 'Asnjë tabelë nuk përputhet me kërkimin.' : 'Ende asnjë tabelë. Krijo një të re: fushë bosh, ose nis nga një SSG yt me përmasat dhe lojtarët e vendosur.'}</p>`}
    <details class="explain"><summary>Si përdoret tabela</summary>
      <p><b>Vizato:</b> zgjidh një mjet dhe prek fushën. Për shigjetat dhe zonat, tërhiq nga fillimi te fundi. Me "Zhvendos" lëviz çdo gjë; pika në mes të shigjetës e bën të lakuar.</p>
      <p><b>Animo:</b> vizato shigjetat e lëvizjes, pastaj prek "Kuadër i ri". Lojtarët dhe topi kalojnë vetë te fundi i shigjetave të tyre. Prek "Luaj" për ta parë.</p>
      <p><b>Variante:</b> nga çdo kuadër mund të nisësh një vazhdim tjetër, p.sh. nëse kundërshtari shtyp ose jo.</p>
      <p><b>Dërgo:</b> figurë, GIF ose video për lojtarët. Tabelat futen edhe te ushtrimet e Bibliotekës dhe te plani i seancës.</p>
    </details>`;
  }
  function bindList() {
    $('#bNew').onclick = () => create();
    const q = $('#bQ'); if (q) q.oninput = () => { ui.q = q.value; const p = q.selectionStart; render(); $('#bQ').focus(); $('#bQ').setSelectionRange(p, p); };
    view.querySelectorAll('[data-f]').forEach((x) => x.onclick = () => { ui.folder = x.dataset.f; render(); });
  }

  // ---------- Editor ----------
  let ed = null, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const line = () => B.lineFrames(ed.b, ed.v);
  const cur = () => line()[ed.i];
  const sel = () => cur().objs.find((o) => o.id === ed.sel);

  function editorHTML(id) {
    const b = find(id); if (!b) return '<p class="muted">Kjo tabelë nuk ekziston më.</p><a class="btn" href="#board">Te tabelat</a>';
    if (ed?.b.id !== id) ed = { b, v: -1, i: 0, sel: null, tool: 'move', undo: [], redo: [] };
    ed.b = b;
    return `<div class="tools" role="toolbar" aria-label="Mjetet">${TOOLS.map(([t, n]) => `<button data-tool="${t}" aria-pressed="${ed.tool === t}">${toolIcon(b, t)}<span>${n}</span></button>`).join('')}</div>
    <div class="stage"><svg id="stage" class="pitch" role="application" aria-label="Fusha: ${esc(b.name)}" tabindex="0"></svg></div>
    <div class="row tight"><button class="btn" id="play">Luaj</button><button class="btn ghost" id="undo">Zhbëj</button><button class="btn ghost" id="redo">Ribëj</button><button class="btn ghost" id="fAdd">Kuadër i ri</button></div>
    <div id="vars"></div><div class="chips" id="frames" role="group" aria-label="Kuadrot"></div>
    <div id="panel"></div><div id="info"></div>
    <div class="row"><button class="btn ghost" data-out="png">Figurë</button><button class="btn ghost" data-out="gif">GIF</button><button class="btn ghost" data-out="video">Video</button><span id="prog" class="small muted" role="status"></span></div>
    <details class="explain"><summary>Fusha, ngjyrat dhe formacioni</summary>
      <div class="grid"><label>Emri<input id="bName" value="${esc(b.name)}"></label><label>Dosja<input id="bFolder" value="${esc(b.folder)}"></label></div>
      ${b.pitch === 'grid' ? `<div class="grid" style="margin-top:10px"><label>Gjatësia (m)<input id="bLen" type="number" inputmode="decimal" min="3" max="120" value="${b.len}"></label><label>Gjerësia (m)<input id="bWid" type="number" inputmode="decimal" min="3" max="120" value="${b.wid}"></label></div>` : ''}
      <div class="grid" style="margin-top:10px"><label>Ngjyra e skuadrës A<input id="colA" type="color" value="${esc(b.col.a)}"></label><label>Ngjyra e skuadrës B<input id="colB" type="color" value="${esc(b.col.b)}"></label></div>
      <div class="row"><label style="flex:1;min-width:130px">Formacioni<select id="fmN">${Object.keys(B.FORMATIONS).map((x) => `<option>${x}</option>`).join('')}</select></label><label style="flex:1;min-width:130px">Skuadra<select id="fmT"><option value="a">A</option><option value="b">B</option></select></label></div>
      <button class="btn ghost" id="fmGo">Vendos formacionin</button>
      <label style="margin-top:14px">Shënime<textarea id="bNote">${esc(b.note)}</textarea></label>
      <div class="row"><button class="btn ghost" id="bDup">Bëj kopje</button><button class="btn danger" id="bDel">Fshi tabelën</button></div>
    </details>`;
  }

  function draw(objs) {
    const svg = $('#stage'); if (!svg) return;
    svg.setAttribute('viewBox', B.viewBox(ed.b).join(' '));
    svg.innerHTML = B.inner(ed.b, objs || cur().objs, objs ? null : ed.sel);
  }
  // One undo step per user action: call before changing the board.
  function mark(snap = JSON.stringify(ed.b)) { ed.undo.push(snap); if (ed.undo.length > 60) ed.undo.shift(); ed.redo = []; }
  function restore(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(ed.b));
    const o = JSON.parse(from.pop()), list = state().boards;
    list[list.findIndex((x) => x.id === o.id)] = o; ed.b = o;
    if (!o.vars[ed.v]) ed.v = -1;
    ed.i = Math.min(ed.i, line().length - 1);
    persist(); render();
  }
  const commit = () => { ed.b.updated = new Date().toISOString(); persist(); refresh(); };
  const forEverywhere = (id, fn) => B.allFrames(ed.b).forEach((fr) => fr.objs.forEach((o) => { if (o.id === id) fn(o); }));
  // New objects also appear in the later frames; arrows belong only to their own frame.
  function add(o) {
    cur().objs.push(o);
    if (o.k !== 'l') B.laterFrames(ed.b, ed.v, ed.i).forEach((fr) => fr.objs.push(B.clone(o)));
    ed.sel = o.id;
  }
  function removeSel() {
    if (!sel()) return;
    mark(); const id = ed.sel;
    [cur(), ...B.laterFrames(ed.b, ed.v, ed.i)].forEach((fr) => { fr.objs = fr.objs.filter((o) => o.id !== id); });
    ed.sel = null; commit();
  }

  function refresh() {
    if (!$('#stage')) return;
    draw(); frames(); panel(); info();
    $('#undo').disabled = !ed.undo.length; $('#redo').disabled = !ed.redo.length;
  }

  function frames() {
    const fs = line(), b = ed.b, x = b.vars[ed.v];
    $('#play').disabled = fs.length < 2;
    $('#frames').innerHTML = fs.map((_, i) => `<button data-fr="${i}" aria-pressed="${i === ed.i}">${i + 1}${x && i > x.at ? esc(' ' + x.name) : ''}</button>`).join('')
      + (fs.length > 1 ? `<label class="inline small">Zgjat <input id="fSec" class="cell" type="number" min="0.3" max="10" step="0.1" value="${cur().sec || 1.5}"> s</label><button id="fDel">Fshi kuadrin</button>` : '');
    $('#vars').innerHTML = b.frames.length > 1 || b.vars.length ? `<div class="chips" role="group" aria-label="Variantet"><button data-v="-1" aria-pressed="${ed.v < 0}">Kryesore</button>${b.vars.map((v, i) => `<button data-v="${i}" aria-pressed="${ed.v === i}">${esc(v.name)} (pas kuadrit ${v.at + 1})</button>`).join('')}<button id="vAdd">+ Variant nga kuadri ${Math.min(ed.i, x ? x.at : ed.i) + 1}</button>${x ? '<button id="vDel">Fshi variantin</button>' : ''}</div>` : '';
    view.querySelectorAll('[data-fr]').forEach((e) => e.onclick = () => { stopPlay(); ed.i = Number(e.dataset.fr); ed.sel = null; refresh(); });
    view.querySelectorAll('[data-v]').forEach((e) => e.onclick = () => { stopPlay(); ed.v = Number(e.dataset.v); ed.i = ed.v < 0 ? Math.min(ed.i, b.frames.length - 1) : b.vars[ed.v].at + 1; ed.sel = null; refresh(); });
    if ($('#fSec')) $('#fSec').onchange = (e) => { mark(); cur().sec = Math.min(10, Math.max(.3, num(e.target.value, 1.5))); commit(); };
    if ($('#fDel')) $('#fDel').onclick = () => {
      const v = ed.b.vars[ed.v];
      if (!(v && ed.i > v.at) && ed.b.vars.some((y) => y.at >= ed.i) && (ed.b.frames.length < 2 || ed.b.vars.some((y) => y.at === ed.i))) return toast('Nga ky kuadër nis një variant. Fshi variantin fillimisht.');
      mark();
      if (v && ed.i > v.at) { v.frames.splice(ed.i - v.at - 1, 1); if (!v.frames.length) { ed.b.vars.splice(ed.v, 1); ed.v = -1; } }
      else { if (ed.b.frames.length < 2) return ed.undo.pop() && toast('Kjo tabelë ka vetëm një kuadër kryesor.'); ed.b.frames.splice(ed.i, 1); ed.b.vars.forEach((y) => { if (y.at > ed.i) y.at--; }); }
      ed.i = Math.max(0, ed.i - 1); ed.sel = null; commit();
    };
    if ($('#vAdd')) $('#vAdd').onclick = () => {
      const at = Math.min(ed.i, x ? x.at : ed.i);
      mark(); b.vars.push({ id: B.oid(), name: String.fromCharCode(65 + (b.vars.length % 26)), at, frames: [B.nextFrame(b, b.frames[at])] });
      ed.v = b.vars.length - 1; ed.i = at + 1; ed.sel = null; commit(); toast('Varianti u krijua. Lëvizi lojtarët si duhet të vazhdojë.');
    };
    if ($('#vDel')) $('#vDel').onclick = () => { mark(); b.vars.splice(ed.v, 1); ed.v = -1; ed.i = Math.min(ed.i, b.frames.length - 1); ed.sel = null; commit(); };
  }

  function panel() {
    const o = sel(), P = $('#panel');
    if (!o) { P.innerHTML = ''; return; }
    const colr = !['p', 'ball', 'goal', 'mini'].includes(o.k), rot = !['p', 'ball', 'l', 'rect', 'ell', 't', 'disc', 'cone'].includes(o.k);
    P.innerHTML = `<div class="card"><div class="grid">
      ${o.k === 'p' ? `<label>Numri<input id="oLabel" maxlength="3" value="${esc(o.label)}"></label><label>Emri<input id="oName" maxlength="16" list="sqL" value="${esc(o.name)}"><datalist id="sqL">${state().players.map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist></label>
        <label>Skuadra<select id="oTeam">${Object.entries(B.TEAMS).map(([k, n]) => `<option value="${k}" ${k === o.team ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      ${o.k === 't' ? `<label>Teksti<input id="oText" maxlength="60" value="${esc(o.text)}"></label>` : ''}
      ${o.k === 'l' ? `<label>Lloji<select id="oLine">${Object.entries(B.LINES).map(([k, n]) => `<option value="${k}" ${k === o.s ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      ${rot ? `<label>Rrotullimi<input id="oRot" type="range" min="0" max="345" step="15" value="${o.rot || 0}"></label>` : ''}
      ${colr ? `<label>Ngjyra<input id="oCol" type="color" value="${esc(o.color || (['cone'].includes(o.k) ? '#ff8a1f' : ['disc', 'hurdle', 'ladder', 'mann'].includes(o.k) ? '#ffd43b' : '#ffffff'))}"></label>` : ''}
      </div><div class="row">${o.k === 'l' && o.cx != null ? '<button class="btn ghost sm" id="oStr">Drejto</button>' : ''}<button class="btn ghost sm" id="oDup">Kopjo</button><button class="btn danger sm" id="oDel">Fshi</button></div></div>`;
    const set = (id, fn) => { const e = $(id); if (e) e.onchange = () => { mark(); fn(e.value); commit(); }; };
    set('#oLabel', (v) => forEverywhere(o.id, (x) => { x.label = v.trim(); }));
    set('#oName', (v) => { const n = v.trim(), p = state().players.find((x) => x.name === n); forEverywhere(o.id, (x) => { x.name = n; if (p?.nr) x.label = String(p.nr); }); });
    set('#oTeam', (v) => forEverywhere(o.id, (x) => { x.team = v; }));
    set('#oText', (v) => forEverywhere(o.id, (x) => { x.text = v.trim() || 'Tekst'; }));
    set('#oLine', (v) => { o.s = v; });
    set('#oRot', (v) => { [cur(), ...B.laterFrames(ed.b, ed.v, ed.i)].forEach((fr) => fr.objs.forEach((x) => { if (x.id === o.id) x.rot = Number(v); })); });
    set('#oCol', (v) => forEverywhere(o.id, (x) => { x.color = v; }));
    if ($('#oStr')) $('#oStr').onclick = () => { mark(); delete o.cx; delete o.cy; commit(); };
    $('#oDel').onclick = removeSel;
    $('#oDup').onclick = () => { mark(); const d = B.unit(ed.b) * 2, n = { ...B.clone(o), id: B.oid(), x: o.x + d, y: o.y + d }; if (o.k === 'l') { n.x2 += d; n.y2 += d; if (n.cx != null) { n.cx += d; n.cy += d; } } add(n); commit(); };
  }

  // Player count, m² per player and the closest variant of the coach's SSG table.
  function info() {
    const b = ed.b, c = B.countPlayers(cur()), box = $('#info');
    if (!c.all) { box.innerHTML = ''; return; }
    if (b.pitch !== 'grid') { box.innerHTML = `<p class="small muted">Në fushë: A ${c.a}, B ${c.b}${c.n ? `, neutralë ${c.n}` : ''}${c.g ? `, portierë ${c.g}` : ''}.</p>`; return; }
    const m2 = Math.round(b.len * b.wid / c.all), cfg = state().config.ssg;
    const near = c.a === c.b ? state().ssg.filter((v) => { const s = B.parseFormat(v.format); return s && s.a === c.a && s.b === c.b && (v.neutrals || 0) === c.n; })
      .map((v) => ({ v, m2: L.m2PerPlayer(v.length, v.width, v.players, v.neutrals) })).sort((p, q) => Math.abs(p.m2 - m2) - Math.abs(q.m2 - m2))[0] : null;
    const idx = near && L.ssgIndex(near.v.cod, near.v.neuro), r = near && L.ssgVerdict(idx, true, cfg);
    box.innerHTML = `<div class="kv"><div><span>Përmasat</span><b>${b.len}x${b.wid} m</b></div><div><span>Lojtarë gjithsej</span><b>${c.all}</b></div><div><span>m²/lojtar</span><b>${m2}</b></div></div>
      ${near ? `<div class="result ${r.code}">${badge(r)}<p>Pas stimuli të rëndë. Varianti më i afërt në tabelën tënde është ${esc(near.v.format)} ${esc(near.v.variant)} (${Math.round(near.m2)} m²/lojtar), me indeks COD + Neuro ${idx}. ${esc(r.reason || '')}</p></div>` : ''}
      <p class="small muted">m²/lojtar numëron të gjithë lojtarët në fushë, edhe neutralët e portierët.</p>`;
  }

  // ---------- Playback ----------
  function stopPlay() { if (!raf) return; stop(); const p = $('#play'); if (p) p.textContent = 'Luaj'; draw(); }
  function play() {
    if (raf) return stopPlay();
    const fs = line(), t0 = performance.now(), len = B.duration(fs);
    ed.sel = null; panel(); $('#play').textContent = 'Ndalo';
    const tick = (now) => {
      if (!$('#stage')) return stop();
      const t = (now - t0) / 1000;
      if (t >= len) { stop(); $('#play').textContent = 'Luaj'; ed.i = fs.length - 1; refresh(); return; }
      draw(B.sceneAt(ed.b, fs, Math.max(0, t)).objs); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  // ---------- Pointer ----------
  function bindStage() {
    const svg = $('#stage'); let act = null;
    const pt = (e) => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y, px: Math.abs(m.a) }; };
    const lim = (p) => { const q = B.pad(ed.b) * .8; return { x: Math.round(Math.min(ed.b.len + q, Math.max(-q, p.x)) * 10) / 10, y: Math.round(Math.min(ed.b.wid + q, Math.max(-q, p.y)) * 10) / 10 }; };
    // Arrows start exactly on the player or ball they are drawn from.
    const snap = (p) => { const o = cur().objs.filter((x) => ['p', 'ball'].includes(x.k)).sort((a, c) => B.dist(a, p) - B.dist(c, p))[0]; return o && B.dist(o, p) < B.unit(ed.b) * 1.6 ? { x: o.x, y: o.y } : p; };
    svg.onpointerdown = (e) => {
      if (e.button || act) return;
      stopPlay(); svg.setPointerCapture(e.pointerId);
      const raw = pt(e), p = lim(raw), reach = raw.px * 20, [k, s] = ed.tool.split(':'), before = JSON.stringify(ed.b);
      if (k === 'move') {
        const cs = sel(), h = cs && B.handles(cs).map((x) => ({ ...x, d: B.dist(x, raw) })).sort((a, c) => a.d - c.d)[0];
        if (h && h.d < Math.max(reach * .9, B.unit(ed.b) * .7)) { act = { m: 'handle', h: h.h, o: cs, before }; return; }
        const o = B.hit(ed.b, cur().objs, raw, reach);
        ed.sel = o?.id || null; draw();
        act = o ? { m: 'drag', o, from: raw, orig: { ...o }, before } : { m: 'none' };
        return;
      }
      if (k === 'l') { const q = snap(p), o = { id: B.oid(), k, s, ...q, x2: q.x, y2: q.y }; act = { m: 'line', o, before }; return; }
      if (k === 'rect' || k === 'ell') { act = { m: 'shape', o: { id: B.oid(), k, x: p.x, y: p.y, w: 0, h: 0 }, p, before }; return; }
      const o = { id: B.oid(), k, x: p.x, y: p.y };
      if (k === 'p') { o.team = s; o.label = s === 'n' ? 'N' : String(1 + Math.max(0, ...cur().objs.filter((x) => x.k === 'p' && (x.team === s)).map((x) => Number(x.label) || 0))); }
      if (k === 't') o.text = 'Tekst';
      mark(before); add(o); if (k === 't') setTool('move');
      act = { m: 'none' }; commit(); if (k === 't') { $('#oText')?.focus(); $('#oText')?.select(); }
    };
    svg.onpointermove = (e) => {
      if (!act || act.m === 'none') return;
      const raw = pt(e), p = lim(raw), o = act.o; act.moved = true;
      if (act.m === 'drag') {
        const dx = raw.x - act.from.x, dy = raw.y - act.from.y, g = act.orig;
        if (Math.hypot(dx, dy) < raw.px * 3 && !act.live) { act.moved = false; return; }
        act.live = true;
        const to = lim({ x: g.x + dx, y: g.y + dy }); o.x = to.x; o.y = to.y;
        if (o.k === 'l') { const ddx = to.x - g.x, ddy = to.y - g.y; o.x2 = g.x2 + ddx; o.y2 = g.y2 + ddy; if (g.cx != null) { o.cx = g.cx + ddx; o.cy = g.cy + ddy; } }
      } else if (act.m === 'handle') {
        if (act.h === 's') { const q = snap(p); o.x = q.x; o.y = q.y; } else if (act.h === 'e') { o.x2 = p.x; o.y2 = p.y; } else if (act.h === 'm') Object.assign(o, B.bendTo(o, p));
        else { o.w = Math.max(1, p.x - o.x); o.h = Math.max(1, p.y - o.y); }
      } else if (act.m === 'line') { o.x2 = p.x; o.y2 = p.y; draw([...cur().objs, o]); return; }
      else if (act.m === 'shape') { o.x = Math.min(p.x, act.p.x); o.y = Math.min(p.y, act.p.y); o.w = Math.abs(p.x - act.p.x); o.h = Math.abs(p.y - act.p.y); draw([...cur().objs, o]); return; }
      draw();
    };
    const end = (e) => {
      if (!act) return;
      const a = act; act = null;
      if (e.type === 'pointercancel') { if (a.moved && (a.m === 'drag' || a.m === 'handle')) { ed.undo.push(a.before); restore(ed.undo, []); } else draw(); return; }
      const min = B.unit(ed.b) * .8;
      if (a.m === 'line' && B.dist(a.o, { x: a.o.x2, y: a.o.y2 }) > min) { mark(a.before); add(a.o); commit(); }
      else if (a.m === 'shape' && a.o.w > min && a.o.h > min) { mark(a.before); add(a.o); commit(); }
      else if ((a.m === 'drag' || a.m === 'handle') && a.moved) { mark(a.before); commit(); }
      else refresh();
    };
    svg.onpointerup = end; svg.onpointercancel = end;
    svg.onkeydown = (e) => {
      const k = e.key, o = sel(), step = e.shiftKey ? 5 : 1, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? restore(ed.redo, ed.undo) : restore(ed.undo, ed.redo); }
      else if ((k === 'Delete' || k === 'Backspace') && o) { e.preventDefault(); removeSel(); }
      else if (d && o) { e.preventDefault(); mark(); o.x += d[0] * step; o.y += d[1] * step; if (o.k === 'l') { o.x2 += d[0] * step; o.y2 += d[1] * step; if (o.cx != null) { o.cx += d[0] * step; o.cy += d[1] * step; } } commit(); }
    };
  }
  function setTool(t) { ed.tool = t; view.querySelectorAll('[data-tool]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.tool === t)); }

  async function output(kind, btn) {
    const b = ed.b, fs = line(), prog = $('#prog'), name = clean(b.name), show = (p) => { prog.textContent = `${Math.round(p * 100)}%`; };
    if (kind !== 'png' && fs.length < 2) return toast('Shto të paktën një kuadër për ta animuar.');
    stopPlay(); const all = view.querySelectorAll('[data-out]'); all.forEach((x) => { x.disabled = true; }); prog.textContent = 'Po përgatitet…';
    try {
      const blob = kind === 'png' ? await M.boardPNG(b, cur().objs) : kind === 'gif' ? await M.boardGIF(b, fs, show) : await M.boardVideo(b, fs, show);
      const ext = kind === 'video' ? (blob.type.includes('mp4') ? 'mp4' : 'webm') : kind;
      await saveFile(`${name}.${ext}`, blob);
    } catch (e) { toast(e.message || 'Skedari nuk u krijua.'); }
    all.forEach((x) => { x.disabled = false; }); prog.textContent = '';
  }

  function bindEditor() {
    if (!$('#stage')) return;
    bindStage(); refresh();
    view.querySelectorAll('[data-tool]').forEach((x) => x.onclick = () => { stopPlay(); setTool(x.dataset.tool); });
    view.querySelectorAll('[data-out]').forEach((x) => x.onclick = () => output(x.dataset.out, x));
    $('#play').onclick = play;
    $('#undo').onclick = () => { stopPlay(); restore(ed.undo, ed.redo); };
    $('#redo').onclick = () => { stopPlay(); restore(ed.redo, ed.undo); };
    $('#fAdd').onclick = () => {
      stopPlay(); mark();
      const v = ed.b.vars[ed.v], own = v && ed.i > v.at, list = own ? v.frames : ed.b.frames, at = own ? ed.i - v.at : ed.i + 1;
      if (v && ed.i === v.at) { v.frames.unshift(B.nextFrame(ed.b, cur())); }
      else { list.splice(at, 0, B.nextFrame(ed.b, cur())); if (!own) ed.b.vars.forEach((y) => { if (y.at > ed.i) y.at++; }); }
      ed.i++; ed.sel = null; commit();
    };
    const set = (id, fn, full) => { const e = $(id); if (e) e.onchange = () => { mark(); fn(e.value, e); commit(); if (full) render(); }; };
    set('#bName', (v, e) => { ed.b.name = v.trim() || ed.b.name; e.value = ed.b.name; }, true);
    set('#bFolder', (v) => { ed.b.folder = v.trim(); });
    set('#bNote', (v) => { ed.b.note = v; });
    set('#colA', (v) => { ed.b.col.a = v; }, true); set('#colB', (v) => { ed.b.col.b = v; }, true);
    // Changing the area rescales positions so the picture keeps its shape.
    const size = (key, ax) => (v, e) => {
      const n = Math.min(120, Math.max(3, num(v, ed.b[key]))), k = n / ed.b[key]; e.value = n; ed.b[key] = n;
      B.allFrames(ed.b).forEach((fr) => fr.objs.forEach((o) => (ax === 'x' ? ['x', 'x2', 'cx', 'w'] : ['y', 'y2', 'cy', 'h']).forEach((c) => { if (o[c] != null) o[c] = Math.round(o[c] * k * 10) / 10; })));
    };
    set('#bLen', size('len', 'x')); set('#bWid', size('wid', 'y'));
    $('#fmGo').onclick = () => {
      const t = $('#fmT').value; mark();
      const old = new Set(cur().objs.filter((o) => o.k === 'p' && (o.team === t || (o.team === 'g' && (t === 'a' ? o.x < ed.b.len / 2 : o.x >= ed.b.len / 2)))).map((o) => o.id));
      [cur(), ...B.laterFrames(ed.b, ed.v, ed.i)].forEach((fr) => { fr.objs = fr.objs.filter((o) => !old.has(o.id)); });
      B.formation(ed.b, $('#fmN').value, t).forEach(add); ed.sel = null; commit(); $('#stage').scrollIntoView({ block: 'center' });
    };
    $('#bDup').onclick = () => { const c = { ...B.clone(ed.b), id: S.uid(), name: ed.b.name + ' (kopje)' }; state().boards.unshift(c); persist(); location.hash = 'board/' + c.id; };
    $('#bDel').onclick = () => confirmBox('Ta fshij këtë tabelë? Hiqet edhe nga ushtrimet dhe seancat ku është vendosur.', 'Fshi', () => {
      const id = ed.b.id, s = state(); s.boards = s.boards.filter((x) => x.id !== id);
      s.exercises.forEach((e) => { if (e.board === id) delete e.board; });
      Object.values(s.week.days).forEach((d) => { d.items = (d.items || []).filter((it) => it.ex || it.board !== id); d.items.forEach((it) => { if (it.board === id) delete it.board; }); });
      ed = null; persist(); location.hash = 'board';
    });
  }

  return {
    title: (id) => (id && find(id)?.name) || 'Tabela Taktike',
    html: (id) => { stop(); return id ? editorHTML(id) : listHTML(); },
    bind: (id) => (id ? bindEditor() : bindList()),
    leave: stop, create, createFromSSG, createForExercise, find,
  };
}
