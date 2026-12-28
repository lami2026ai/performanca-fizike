// Session plans with attendance (#session, #session/<date>) and the squad (#squad, #squad/<id>).
// Sessions are the same records the microcycle uses (state.week.days), so both windows always agree.
import * as B from './board.js';
import * as M from './media.js';
import * as L from './logic.js';

export const ATT = { p: 'Prezent', v: 'Me vonesë', m: 'Mungon', a: 'Me leje', l: 'I lënduar' };
const FIT = { ok: ['po', 'I gatshëm'], lim: ['kufizuar', 'I kufizuar'], out: ['jo', 'Jashtë'] };
const fitBadge = (p) => { const [c, n] = FIT[p.status] || FIT.ok; return `<span class="v ${c}">${n}</span>`; };

export function teamWindows(ctx) {
  const { $, esc, num, view, S, state, persist, render, toast, openDialog, confirmBox, saveFile, badge, vb, dayName, today, checksFor, boards, EX_FIELDS } = ctx;
  const days = () => state().week.days;
  const dayOf = (d) => (days()[d] ||= { items: [] });
  const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
  const used = (d) => d && ((d.items || []).length || d.title || d.goal || d.obs || d.done || Object.keys(d.att || {}).length);
  const md = (date) => { const m = state().week.matchDate; if (!m) return ''; const o = L.mdOffset(date, m); return o >= -6 && o <= 1 ? L.mdLabel(o) : ''; };
  const year = (d) => (d.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + d.slice(0, 4));

  // ---------- Sessions ----------
  function sessionList() {
    const t = today(), all = Object.keys(days()).filter((d) => used(days()[d])).sort();
    const row = (d) => { const x = days()[d], n = Object.values(x.att || {}), here = n.filter((s) => s === 'p' || s === 'v').length;
      return `<tr class="click" data-go="${d}"><td><a href="#session/${d}"><b>${esc(dayName(d))}${year(d)}</b></a></td><td>${md(d)}</td><td>${esc(x.title || `${(x.items || []).length} ushtrime`)}</td><td class="num">${x.minutes || '—'}</td><td class="num">${n.length ? `${here}/${n.length}` : '—'}</td><td>${x.done ? '<span class="okc">U krye</span>' : ''}</td></tr>`; };
    const table = (ds) => `<div class="scroll"><table><thead><tr><th>Data</th><th>Dita</th><th>Seanca</th><th class="num">Min</th><th class="num">Prezenca</th><th></th></tr></thead><tbody>${ds.map(row).join('')}</tbody></table></div>`;
    const next = all.filter((d) => d >= t), past = all.filter((d) => d < t).reverse();
    return `<form class="row" id="sNew"><label style="flex:1;min-width:170px">Data e seancës<input type="date" name="d" value="${t}" required></label><button class="btn" style="align-self:end">Hap seancën</button></form>
    ${next.length ? `<h2>Sot dhe në vazhdim</h2>${table(next)}` : ''}${past.length ? `<h2>Të kaluara</h2>${table(past)}` : ''}
    ${all.length ? '' : '<p class="muted">Ende asnjë seancë. Zgjidh datën dhe hape: shto ushtrime ose tabela taktike, vendos minutat, shëno prezencën dhe ruaje si PDF.</p>'}
    <p class="small muted">Seancat janë të njëjtat me ato të Mikrociklit. Çfarë shton këtu shfaqet edhe atje.</p>`;
  }
  function bindSessions() {
    $('#sNew').onsubmit = (e) => { e.preventDefault(); location.hash = 'session/' + new FormData(e.target).get('d'); };
    view.querySelectorAll('[data-go]').forEach((r) => r.onclick = () => { location.hash = 'session/' + r.dataset.go; });
  }

  let find = '';
  function sessionHTML(date) {
    if (!isDate(date)) return '<p class="muted">Data nuk është e saktë.</p><a class="btn" href="#session">Te seancat</a>';
    const d = days()[date] || { items: [] }, c = checksFor(date), sum = L.sessionMinutes(d.items), pl = state().players, att = d.att || {};
    const here = pl.filter((p) => ['p', 'v'].includes(att[p.id])).length, marked = pl.filter((p) => att[p.id]).length;
    return `<div class="kv"><div><span>Dita</span><b>${md(date) || '—'}</b></div><div><span>Minuta të planifikuara</span><b>${sum || '—'}</b></div><div><span>Prezenca</span><b>${marked ? `${here}/${marked}` : '—'}</b></div></div>
    <div class="grid"><label>Titulli<input id="sTitle" value="${esc(d.title)}" placeholder="p.sh. Pressing dhe tranzicion"></label></div>
    <label style="margin-top:10px">Objektivi<textarea id="sGoal">${esc(d.goal)}</textarea></label>
    <h2>Ushtrimet</h2>
    ${c.rows.length ? c.rows.map(({ it, e, r }, i) => { const b = boards.find(it.board || e?.board); return `<div class="drill">
      ${b ? `<a href="#board/${esc(b.id)}" aria-label="Hap tabelën ${esc(b.name)}">${B.thumb(b)}</a>` : ''}
      <div class="body"><b>${esc(e?.name || b?.name || 'Ushtrim i fshirë')}</b> ${r ? vb(r.code) : ''}${r && r.code !== 'po' ? `<br><span class="small muted">${esc(r.reason)}</span>` : ''}
      <div class="row tight"><label class="inline">Min <input class="cell" type="number" inputmode="numeric" min="0" data-min="${i}" value="${it.min ?? ''}"></label>
      <button class="btn ghost sm" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Ngjit lart">↑</button><button class="btn ghost sm" data-dn="${i}" ${i < c.rows.length - 1 ? '' : 'disabled'} aria-label="Zbrit poshtë">↓</button><button class="btn ghost sm" data-rm="${i}" aria-label="Hiq nga seanca">×</button></div>
      <input data-note="${i}" aria-label="Shënim për ushtrimin" placeholder="Shënim për këtë seancë" value="${esc(it.note)}"></div></div>`; }).join('') : '<p class="muted">Seanca është bosh.</p>'}
    ${c.extra.map((x) => `<div class="result ${x.code}">${vb(x.code)}<p>${esc(x.reason)}</p></div>`).join('')}
    <div class="card"><label>Shto ushtrim nga Biblioteka<input id="sFind" type="search" value="${esc(find)}" placeholder="Shkruaj emrin, p.sh. squat ose 4v4"></label><div id="sHits"></div>
      ${state().boards.length ? `<div class="row"><label style="flex:1;min-width:170px">Ose vetëm një tabelë taktike<select id="sBoard">${state().boards.map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('')}</select></label><button class="btn ghost" id="sAddB" style="align-self:end">Shto tabelën</button></div>` : ''}</div>
    <h2>Prezenca</h2>
    ${pl.length ? `<div class="row"><button class="btn ghost" id="aAll">Të gjithë prezentë</button></div>
      ${pl.map((p) => `<div class="item mid"><span>${p.nr ? `<b>${esc(p.nr)}</b> ` : ''}${esc(p.name)}${p.status && p.status !== 'ok' ? ' ' + fitBadge(p) : ''}</span><select data-att="${esc(p.id)}" aria-label="Prezenca: ${esc(p.name)}" style="width:auto"><option value="">—</option>${Object.entries(ATT).map(([k, n]) => `<option value="${k}" ${att[p.id] === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')}
      <p class="small muted">Kur seanca kryhet, ngarkesa regjistrohet vetëm për ata që janë prezentë, me vonesë, ose pa shënim.</p>`
      : '<p class="muted">Shto lojtarët te Skuadra për të mbajtur prezencën.</p><a class="btn ghost" href="#squad">Te Skuadra</a>'}
    <h2>Vëzhgime</h2><textarea id="sObs" aria-label="Vëzhgime pas seancës" placeholder="Çfarë funksionoi, çfarë ndryshon herën tjetër">${esc(d.obs)}</textarea>
    <div class="row"><button class="btn" id="sPdf">Shiko planin si PDF</button><button class="btn ghost" id="sCopy">Kopjo në një datë tjetër</button><button class="btn danger" id="sDel">Fshi planin</button></div>
    <div id="sheet"></div>
    <p class="small muted">RPE dhe butoni "Seanca u krye" janë te <a href="#microcycle">Mikrocikli</a>.</p>`;
  }

  // Keep the session length in step with the drills, unless the coach typed another length.
  function change(date, fn) {
    const d = dayOf(date), before = L.sessionMinutes(d.items);
    fn(d); const after = L.sessionMinutes(d.items);
    if (!d.done && (d.minutes == null || d.minutes === before)) d.minutes = after || undefined;
    persist(); render();
  }
  function sheetOf(date) {
    const d = dayOf(date), sum = L.sessionMinutes(d.items);
    const att = Object.values(d.att || {}), here = att.filter((s) => s === 'p' || s === 'v').length;
    return { title: d.title || 'Plani i seancës', sub: `${dayName(date)} ${date.slice(0, 4)}`,
      facts: [md(date) && ['Dita', md(date)], (sum || d.minutes) && ['Kohëzgjatja', `${sum || d.minutes} min`], ['Ushtrime', d.items.length], att.length && ['Prezenca', `${here}/${att.length}`]].filter(Boolean),
      goal: d.goal ? `Objektivi: ${d.goal}` : '', notes: d.obs || '',
      items: d.items.map((it) => { const e = state().exercises.find((x) => x.id === it.ex), b = boards.find(it.board || e?.board);
        const keys = ['format', 'size', 'sets', 'rest', 'intensity', 'how', 'care'];
        const lines = e ? EX_FIELDS.filter(([k]) => keys.includes(k) && e[k] && !/^[—–-]$/.test(e[k].trim())).map(([k, n]) => [n, e[k]]) : [];
        if (!e && b?.note) lines.push(['Përshkrimi', b.note]);
        if (it.note) lines.push(['Shënim', it.note]);
        return { name: e?.name || b?.name || 'Ushtrim i fshirë', min: it.min, board: b, lines }; }) };
  }
  function bindSession(date) {
    if (!isDate(date)) return;
    const text = (id, k) => { $(id).onchange = (e) => { dayOf(date)[k] = e.target.value.trim(); persist(); }; };
    text('#sTitle', 'title'); text('#sGoal', 'goal'); text('#sObs', 'obs');
    const at = (a, fn) => view.querySelectorAll(`[data-${a}]`).forEach((b) => { b.onclick = () => change(date, (d) => fn(d.items, Number(b.dataset[a]))); });
    at('up', (l, i) => l.splice(i - 1, 0, l.splice(i, 1)[0])); at('dn', (l, i) => l.splice(i + 1, 0, l.splice(i, 1)[0])); at('rm', (l, i) => l.splice(i, 1));
    view.querySelectorAll('[data-min]').forEach((x) => x.onchange = () => change(date, (d) => { const n = num(x.value, 0); d.items[x.dataset.min].min = n > 0 ? n : undefined; }));
    view.querySelectorAll('[data-note]').forEach((x) => x.onchange = () => { dayOf(date).items[x.dataset.note].note = x.value.trim(); persist(); });
    const hits = () => {
      const q = find.trim().toLowerCase();
      const list = q ? state().exercises.filter((e) => [e.name, e.format].join(' ').toLowerCase().includes(q)).slice(0, 8) : [];
      $('#sHits').innerHTML = q && !list.length ? '<p class="small muted">Asnjë ushtrim me këtë emër.</p>'
        : list.map((e) => { const r = ctx.checkExercise(e, date); return `<div class="item mid"><span>${esc(e.name)} ${r ? vb(r.code) : ''}</span><button class="btn ghost sm" data-add="${esc(e.id)}">Shto</button></div>`; }).join('');
      view.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => { find = ''; change(date, (d) => d.items.push({ ex: b.dataset.add })); });
    };
    $('#sFind').oninput = (e) => { find = e.target.value; hits(); }; hits();
    if ($('#sAddB')) $('#sAddB').onclick = () => change(date, (d) => d.items.push({ board: $('#sBoard').value }));
    const head = () => render();
    view.querySelectorAll('[data-att]').forEach((s) => s.onchange = () => { const a = (dayOf(date).att ||= {}); if (s.value) a[s.dataset.att] = s.value; else delete a[s.dataset.att]; persist(); head(); });
    if ($('#aAll')) $('#aAll').onclick = () => { const a = (dayOf(date).att ||= {}); state().players.forEach((p) => { a[p.id] ||= p.status === 'out' ? 'l' : 'p'; }); persist(); render(); };
    $('#sPdf').onclick = async (e) => {
      const btn = e.target; btn.disabled = true;
      try {
        const pages = await M.sheetPages(sheetOf(date)), box = $('#sheet'); if (!box) return;
        box.innerHTML = '<div class="row"><button class="btn" id="pdfGo">Ruaj PDF</button></div>';
        pages.forEach((c, i) => { c.className = 'sheet'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Plani, faqja ${i + 1}`); box.append(c); });
        $('#pdfGo').onclick = async () => { try { await saveFile(`seanca-${date}.pdf`, await M.pagesToPDF(pages)); } catch (x) { toast(x.message); } };
        box.scrollIntoView({ block: 'start' });
      } catch (x) { toast(x.message || 'Plani nuk u krijua.'); } finally { btn.disabled = false; }
    };
    $('#sCopy').onclick = () => openDialog(`<h3>Kopjo planin</h3><label>Data e re<input type="date" name="d" required></label><p class="small muted">Kopjohen titulli, objektivi dhe ushtrimet. Prezenca dhe vëzhgimet jo.</p><div class="row"><button class="btn" value="ok">Kopjo</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button></div>`, (fd) => {
      const to = fd.get('d'), d = dayOf(date);
      if (used(days()[to])) { toast('Ajo datë ka tashmë një seancë.'); return false; }
      days()[to] = { title: d.title, goal: d.goal, items: B.clone(d.items), minutes: d.minutes }; persist(); location.hash = 'session/' + to;
    });
    $('#sDel').onclick = () => confirmBox(days()[date]?.done ? 'Ta fshij këtë seancë? Hiqen edhe prezenca dhe ngarkesat e regjistruara prej saj.' : 'Ta fshij këtë seancë bashkë me prezencën?', 'Fshi', () => {
      const s = state(); s.loads = s.loads.filter((x) => x.session !== date); delete s.week.days[date]; persist(); location.hash = 'session';
    });
  }

  // ---------- Squad ----------
  const signal = (p) => { const a = state().config.acwr, r = L.acwr(state().loads.filter((e) => e.player === p.id), today(), a.acuteDays, a.chronicDays); return { r, z: L.acwrSignal(r, a, a.chronicDays) }; };
  const pct = (a) => (a.total ? `${a.rate}%` : '—');
  function squadList() {
    const pl = [...state().players].sort((a, b) => (Number(a.nr) || 999) - (Number(b.nr) || 999) || a.name.localeCompare(b.name, 'sq'));
    const n = (k) => pl.filter((p) => (p.status || 'ok') === k).length;
    return `${pl.length ? `<div class="kv"><div><span>Të gatshëm</span><b>${n('ok')}</b></div><div><span>Të kufizuar</span><b>${n('lim')}</b></div><div><span>Jashtë</span><b>${n('out')}</b></div></div>
    <div class="scroll"><table><thead><tr><th class="num">Nr</th><th>Lojtari</th><th>Pozicioni</th><th>Gjendja</th><th class="num">Prezenca</th><th>ACWR</th></tr></thead><tbody>
    ${pl.map((p) => { const { z } = signal(p); return `<tr class="click" data-pl="${esc(p.id)}"><td class="num">${esc(p.nr || '')}</td><td><a href="#squad/${esc(p.id)}"><b>${esc(p.name)}</b></a></td><td>${esc(p.pos || '—')}</td><td>${fitBadge(p)}</td><td class="num">${pct(L.attendance(days(), p.id))}</td><td>${badge(z)}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="muted">Ende asnjë lojtar. Shto të parin këtu; do të shfaqet edhe te Load Monitor, prezenca dhe testet.</p>'}
    <form id="qNew" class="row"><input name="name" aria-label="Emri i lojtarit" placeholder="Emri i lojtarit" style="flex:1;min-width:170px" required><button class="btn">Shto lojtar</button></form>
    <details class="explain"><summary>Si lexohet tabela</summary><p><b>Gjendja</b> vendoset nga ti te kartela e lojtarit, sipas vendimit të stafit mjekësor.</p><p><b>Prezenca</b> është pjesa e seancave të shënuara ku lojtari ishte prezent ose me vonesë.</p><p><b>ACWR</b> vjen nga Load Monitor dhe është udhëzues, jo diagnozë.</p></details>
    <p class="small muted">Të dhënat e lojtarëve, edhe ato shëndetësore, ruhen vetëm në këtë pajisje. Kopja rezervë i përmban, ndaj ruaje në vend të sigurt.</p>`;
  }
  function bindSquad() {
    $('#qNew').onsubmit = (e) => { e.preventDefault(); const name = new FormData(e.target).get('name').trim(); if (!name) return; const p = { id: S.uid(), name }; state().players.push(p); persist(); location.hash = 'squad/' + p.id; };
    view.querySelectorAll('[data-pl]').forEach((r) => r.onclick = () => { location.hash = 'squad/' + r.dataset.pl; });
  }
  const player = (id) => state().players.find((p) => p.id === id);
  function playerHTML(id) {
    const p = player(id); if (!p) return '<p class="muted">Ky lojtar nuk është më në listë.</p><a class="btn" href="#squad">Te Skuadra</a>';
    const a = L.attendance(days(), id), { r, z } = signal(p), open = (p.cases || []).filter((c) => !c.closed);
    const last = {}; state().tests.filter((t) => t.player === id).sort((x, y) => x.date.localeCompare(y.date)).forEach((t) => { (last[t.test] ||= []).push(t); });
    const inp = (k, l, type = 'text', extra = '') => `<label>${l}<input data-pf="${k}" type="${type}" value="${esc(p[k])}" ${extra}></label>`;
    return `<div class="kv"><div><span>Gjendja</span>${fitBadge(p)}</div><div><span>Prezenca</span><b>${pct(a)}</b></div><div><span>ACWR</span><b>${r.ratio ?? '—'}</b> ${badge(z)}</div></div>
    ${open.length ? `<p class="notice">${open.length === 1 ? 'Ka një rast të hapur' : `Ka ${open.length} raste të hapura`}. Kthimin në stërvitje e vendos stafi mjekësor.</p>` : ''}
    <h2>Profili</h2><div class="card"><div class="grid">${inp('name', 'Emri')}${inp('nr', 'Numri', 'number', 'min="1" max="99" inputmode="numeric"')}
      <label>Pozicioni<select data-pf="pos">${['', 'Portier', 'Qendërmbrojtës', 'Mbrojtës krahu', 'Mesfushor', 'Mesfushor sulmues', 'Krah', 'Sulmues'].map((x) => `<option ${p.pos === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label>Këmba<select data-pf="foot">${['', 'E djathta', 'E majta', 'Të dyja'].map((x) => `<option ${p.foot === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      ${inp('birth', 'Datëlindja', 'date')}${inp('height', 'Gjatësia (cm)', 'number', 'inputmode="numeric"')}${inp('weight', 'Pesha (kg)', 'number', 'inputmode="decimal" step="0.1"')}
      <label>Gjendja<select data-pf="status">${Object.entries(FIT).map(([k, [, n]]) => `<option value="${k}" ${(p.status || 'ok') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <label style="margin-top:10px">Shënime<textarea data-pf="note">${esc(p.note)}</textarea></label></div>
    <h2>Dëmtimet</h2>
    ${(p.cases || []).length ? `<div class="scroll"><table class="stack"><thead><tr><th>Data</th><th>Çfarë</th><th>Kthimi i pritur</th><th>Gjendja</th></tr></thead><tbody>${[...p.cases].sort((x, y) => y.date.localeCompare(x.date)).map((c) => `<tr class="click" data-case="${esc(c.id)}"><td>${esc(c.date)}</td><td><b>${esc(c.what)}</b>${c.note ? `<br><span class="small muted">${esc(c.note)}</span>` : ''}</td><td>${esc(c.back || '—')}</td><td>${c.closed ? 'I mbyllur' : 'I hapur'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Asnjë rast i regjistruar.</p>'}
    <div class="row"><button class="btn ghost" id="cNew">Regjistro dëmtim</button><a class="btn ghost" href="#rtp">Return-to-Play</a></div>
    <h2>Prezenca</h2>${a.total ? `<p>${Object.entries(ATT).filter(([k]) => a[k]).map(([k, n]) => `${n}: <b>${a[k]}</b>`).join(' · ')}</p>` : '<p class="muted">Ende pa prezencë të shënuar.</p>'}
    <h2>Testet</h2>${Object.keys(last).length ? `<div class="scroll"><table><thead><tr><th>Testi</th><th class="num">I fundit</th><th class="num">I pari</th><th>Data</th></tr></thead><tbody>${Object.entries(last).map(([n, l]) => `<tr><td><b>${esc(n)}</b></td><td class="num">${l.at(-1).value}</td><td class="num">${l.length > 1 ? l[0].value : '—'}</td><td>${esc(l.at(-1).date)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Ende pa teste. Regjistroji te <a href="#tests">Teste, GPS, VALD</a>.</p>'}
    <div class="row" style="margin-top:28px"><button class="btn danger" id="pDel">Fshi lojtarin</button></div>`;
  }
  function bindPlayer(id) {
    const p = player(id); if (!p) return;
    view.querySelectorAll('[data-pf]').forEach((x) => x.onchange = () => { const v = x.value.trim(); if (x.dataset.pf === 'name' && !v) { x.value = p.name; return; } p[x.dataset.pf] = v; persist(); if (['status', 'name'].includes(x.dataset.pf)) render(); else toast('U ruajt.'); });
    const edit = (c) => openDialog(`<h3>${c ? 'Ndrysho rastin' : 'Regjistro dëmtim'}</h3>
      <div class="grid"><label>Data<input type="date" name="date" value="${esc(c?.date || today())}" required></label><label>Kthimi i pritur<input type="date" name="back" value="${esc(c?.back)}"></label></div>
      <label>Çfarë dhe ku<input name="what" value="${esc(c?.what)}" placeholder="p.sh. Hamstring, majtas" required></label><label>Shënime nga stafi mjekësor<textarea name="note">${esc(c?.note)}</textarea></label>
      <label class="check"><input type="checkbox" name="closed" ${c?.closed ? 'checked' : ''}> Rasti u mbyll nga stafi mjekësor</label>
      <div class="row"><button class="btn" value="ok">Ruaj</button><button class="btn ghost" value="cancel" formnovalidate>Anulo</button>${c ? '<button class="btn danger" value="del" formnovalidate>Fshi</button>' : ''}</div>`, (fd, act) => {
      p.cases ||= [];
      if (act === 'del') p.cases = p.cases.filter((x) => x !== c);
      else { const o = { id: c?.id || S.uid(), date: fd.get('date'), back: fd.get('back'), what: fd.get('what').trim(), note: fd.get('note').trim(), closed: !!fd.get('closed') }; p.cases = c ? p.cases.map((x) => (x === c ? o : x)) : [...p.cases, o]; }
      persist(); render();
    });
    $('#cNew').onclick = () => edit();
    view.querySelectorAll('[data-case]').forEach((r) => r.onclick = () => edit(p.cases.find((c) => c.id === r.dataset.case)));
    $('#pDel').onclick = () => ctx.removePlayer(id, () => { location.hash = 'squad'; });
  }

  return {
    session: { title: (d) => (isDate(d) ? dayName(d) : 'Seancat dhe Prezenca'), html: (d) => (d ? sessionHTML(d) : sessionList()), bind: (d) => (d ? bindSession(d) : bindSessions()) },
    squad: { title: (id) => (id && player(id)?.name) || 'Skuadra', html: (id) => (id ? playerHTML(id) : squadList()), bind: (id) => (id ? bindPlayer(id) : bindSquad()) },
  };
}
