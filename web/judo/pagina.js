// judo: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, app = $('#app');
const { PROGRAMMAS, STATUS, BLOKKEN } = JudoEisen;
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
$('#menu').innerHTML = icon('more');
D.recent('judo');

const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const KORT = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const SOORT = { training: '🥋 Training', randori: '🤼 Randori', kata: '📐 Kata', wedstrijd: '🏆 Wedstrijd', kracht: '💪 Kracht/conditie' };
const FACES = ['😫', '😕', '😐', '🙂', '🤩'];

const data = JudoEisen.migreer(Object.assign({ programma: 'dan2', examen: { datum: '', punten: 0 }, status: {}, notities: {}, geoefend: {}, extra: {}, weg: {}, rooster: [], doel: 2, log: [], open: {} }, D.get('judo', null) || {}));
// opm = opmerkingen per techniek, keuze = wat jij laat zien, kan = rechts/links/richtingen, kata = keuze per dan,
// eigen = eigen onderdelen, los = geoefend buiten het logboek (schema, proefexamen), plan = examenschema, proef = proefexamens
Object.entries({ opm: {}, keuze: {}, kan: {}, kata: {}, eigen: [], los: {}, plan: null, proef: [], blok: 'tachi' }).forEach(([k, v]) => { if (data[k] === undefined) data[k] = v; });
const save = () => { D.set('judo', data); dash(); };
let view = ['#training', '#termen', '#log'].includes(location.hash) ? location.hash.slice(1) : 'examen';
let filter = 'alles';

// ---------------------------------------------------------------- programma
const prog = () => PROGRAMMAS[data.programma] || PROGRAMMAS.dan2;
const keyOf = (deel, n) => deel + ':' + n;
const delen = () => JudoEisen.delenVan(data);
const st = k => data.status[k] || 0;
const techDelen = () => delen().filter(d => d.id !== 'regel');
function telling(list) {
  const c = [0, 0, 0, 0];
  list.forEach(d => d.items.forEach(it => c[st(keyOf(d.id, it.n))]++));
  return c;
}
const somVan = c => c[0] + c[1] + c[2] + c[3];
const pctVan = c => somVan(c) ? Math.round((c[2] + c[3]) / somVan(c) * 100) : 0;
const stack = c => { const tot = somVan(c) || 1; return `<div class="stack">${[3, 2, 1].map(i => `<i style="width:${c[i] / tot * 100}%;background:${STATUS[i].kleur}"></i>`).join('')}</div>`; };

/** Wat je het langst niet geoefend hebt en nog niet beheerst. */
function focusVeld(n) {
  const w = planNu(), nu = w ? w.k.filter(k => !w.af[k]) : [], out = [];
  techDelen().forEach(d => d.items.forEach(it => {
    const k = keyOf(d.id, it.n);
    if (nu.length ? nu.includes(k) : st(k) < 2) out.push({ d, it, k, last: data.geoefend[k] || '' });
  }));
  out.sort((a, b) => (a.last || '0') < (b.last || '0') ? -1 : (a.last || '0') > (b.last || '0') ? 1 : st(b.k) - st(a.k));
  return out.slice(0, n);
}

// ---------------------------------------------------------------- weergave
function setView(v) { view = v; $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); history.replaceState(null, '', '#' + v); render(); }
$('#seg').onclick = e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); };
function render() {
  $('#fab').hidden = view === 'termen';
  ({ examen: renderExamen, training: renderTraining, termen: renderTermen, log: renderLog })[view]();
}

/** Regel onder een techniek: wat je laat zien, kanten en richtingen. */
function itemSub(d, it, k, metDeel) {
  const kan = data.kan[k] || {}, kant = [kan.r && 'rechts', kan.l && 'links'].filter(Boolean).join(' + ');
  return [metDeel ? d.naam : '', it.sub, kant, kan.n && it.richt ? `${kan.n}${kan.n === 3 ? '+' : ''} van ${it.richt} ${it.richt === 1 ? 'richting' : 'richtingen'}` : ''].filter(Boolean).join(' · ');
}
const itemRow = (d, it, opts) => {
  const k = keyOf(d.id, it.n), s = st(k), last = data.geoefend[k], opm = data.opm[k] || [], sub = itemSub(d, it, k, opts && opts.deel), t = termBij(it.n);
  return `<div class="it" data-k="${esc(k)}"><button type="button" class="grow open" data-note="${esc(k)}"><b>${esc(it.n)}</b>${data.keuze[k] ? `<em>${esc(data.keuze[k])}</em>` : ''}${t ? `<span>${esc(t.nl)}</span>` : ''}${sub ? `<span>${esc(sub)}</span>` : ''}${opm.length ? `<em class="op">💬 ${esc(opm[opm.length - 1].t)}${opm.length > 1 ? ` (+${opm.length - 1})` : ''}</em>` : ''}${last ? `<span>Geoefend ${esc(D.date.rel(D.date.days(last)))}</span>` : ''}</button>
    <button class="st s${s}" data-st="${esc(k)}" type="button">${STATUS[s].naam}</button></div>`;
};

/** Groot getal bovenaan: dagen tot het examen (? zonder datum, ✓ als het geweest is). */
function dagenTot(d) {
  if (d == null) return '<b>?</b><span>datum</span>';
  return d < 0 ? '<b>✓</b><span>geweest</span>' : `<b>${d}</b><span>${d === 1 ? 'dag' : 'dagen'}</span>`;
}
const FILTER = { alles: ['Alles', () => true], open: ['Nog oefenen', s => s < 2], kan: ['Kan ik', s => s >= 2] };
/** Kaart bovenaan: welke dan, hoelang nog, en hoe je ervoor staat. */
function examenKop() {
  const c = telling(techDelen()), d = data.examen.datum ? D.date.days(data.examen.datum) : null, pts = +data.examen.punten || 0, lp = data.proef.filter(p => p.dan === data.programma).slice(-1)[0];
  return `<div class="seg" id="dan">${Object.entries(PROGRAMMAS).map(([k, p]) => `<button type="button" data-dan="${k}" class="${k === data.programma ? 'on' : ''}">${p.naam}</button>`).join('')}</div>
    <div class="card"><div class="hero"><div class="num">${dagenTot(d)}</div>
      <div class="t"><b>${esc(prog().kort)}</b><span class="muted small">${data.examen.datum ? 'Examen ' + esc(D.date.nice(data.examen.datum, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) : 'Nog geen examendatum'} · <a href="#" data-act="exam">aanpassen</a></span></div></div>
      ${stack(c)}<div class="legend">${[3, 2, 1, 0].map(i => `<span style="--c:${STATUS[i].kleur}">${c[i]} ${STATUS[i].naam.toLowerCase()}</span>`).join('')}</div>
      <div class="muted small" style="margin-top:8px">Wedstrijdpunten: <b style="color:var(--text)">${pts}</b>/100${lp ? ` · laatste proefexamen ${lp.goed}/${lp.tot}` : ''}</div>
      <div class="btns" style="margin-top:12px"><button class="btn q" data-act="proef" type="button">🎯 Proefexamen</button></div></div>`;
}
function deelHtml(dl) {
  const cc = telling([dl]), f = FILTER[filter][1], items = dl.items.filter(it => f(st(keyOf(dl.id, it.n))));
  if (filter !== 'alles' && !items.length) return '';
  return `<div class="part${data.open[dl.id] ? ' open' : ''}" data-part="${esc(dl.id)}"><div class="hd" data-toggle="${esc(dl.id)}"><div class="grow"><b>${esc(dl.naam)}</b>${stack(cc)}</div><span class="cnt">${cc[2] + cc[3]}/${somVan(cc)}</span></div>
    <div class="body"><p class="uit">${esc(dl.uitleg || '')}</p>${items.map(it => itemRow(dl, it)).join('')}
    <div class="btns" style="margin-top:8px"><button class="btn q" data-addto="${esc(dl.id)}" type="button">${icon('plus')}Toevoegen</button>${dl.blok === 'regel' ? '' : `<button class="btn danger smal" data-deelweg="${esc(dl.id)}" type="button" aria-label="Onderdeel weghalen">${icon('trash')}</button>`}</div></div></div>`;
}
function renderExamen() {
  const all = delen(), l = all.filter(d => d.blok === data.blok), kk = JudoEisen.kataKeuze(data.programma, data.kata[data.programma]);
  const html = l.map(deelHtml).join('');
  app.innerHTML = `${examenKop()}
    <div class="blokken">${Object.entries(BLOKKEN).map(([b, n]) => { const c = telling(all.filter(d => d.blok === b)); return `<button type="button" data-blok="${b}" class="${b === data.blok ? 'on' : ''}"><b>${n}</b><span>${pctVan(c)}%</span>${stack(c)}</button>`; }).join('')}</div>
    ${data.blok === 'kata' ? `<div class="card rij"><div class="grow"><small class="muted">Jij loopt</small><b class="kop">${esc(kk.naam)}</b></div><button class="btn q" data-act="kata" type="button">Kiezen</button></div>` : ''}
    ${data.blok === 'regel' ? '' : `<div class="seg" id="filt">${Object.entries(FILTER).map(([k, [n]]) => `<button type="button" data-f="${k}" class="${k === filter ? 'on' : ''}">${n}</button>`).join('')}</div>`}
    ${html || `<div class="empty"><b>${filter === 'kan' ? 'Nog niets op groen' : filter === 'open' ? 'Alles zit erin 🎉' : 'Hier staat niets'}</b>${filter === 'alles' ? 'Voeg zelf een onderdeel toe.' : ''}</div>`}
    ${data.blok === 'regel' ? '' : `<button class="btn q" data-act="deel" type="button">${icon('plus')}Eigen onderdeel</button>`}
    <p class="muted small">Bron: ${esc(prog().bron)}. Kijk vóór je examen op jbn.nl of er een nieuwere is. Tik op een techniek voor uitleg en je opmerkingen, en op de knop rechts om je stand te wisselen.</p>`;
}

function renderFocus() {
  const f = focusVeld(4);
  if (!f.length) return `<div class="card acc"><b>Alles zit erin 🎉</b><div class="muted small">Blijf het onderhouden, en oefen de kata met je uke.</div></div>`;
  return `<div class="card focus"><b class="kop">Volgende training: werk aan</b><div class="muted small" style="margin-bottom:4px">Wat het langst niet geoefend is en nog niet zit.</div>
    ${f.map(x => itemRow(x.d, x.it, { deel: true })).join('')}
    <div class="btns" style="margin-top:8px"><button class="btn" data-act="logfocus" type="button">${icon('check')}Vandaag geoefend</button></div></div>`;
}

function weekInfo() {
  const t = D.date.parse(D.date.today()), dow = (t.getDay() + 6) % 7;
  const days = [...Array(7)].map((_, i) => { const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() - dow + i); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); });
  const done = new Set(data.log.filter(l => days.includes(l.datum)).map(l => l.datum));
  const plan = new Set(data.rooster.map(r => r.dag - 1));
  return { days, done, plan, dow, n: data.log.filter(l => days.includes(l.datum) && l.soort !== 'kracht').length };
}

function volgende() {
  if (!data.rooster.length) return null;
  const now = new Date(), dow = (now.getDay() + 6) % 7, hm = now.toTimeString().slice(0, 5);
  let best = null;
  data.rooster.forEach(r => {
    let diff = (r.dag - 1 - dow + 7) % 7;
    if (diff === 0 && (r.tot || r.tijd || '23:59') < hm) diff = 7;
    if (!best || diff < best.diff || (diff === best.diff && r.tijd < best.r.tijd)) best = { r, diff };
  });
  return best;
}

/** Regel met de volgende vaste training (leeg als er geen is). */
function volgendeTraining(nx) {
  if (!nx) return '';
  const dag = nx.diff === 0 ? 'vandaag' : nx.diff === 1 ? 'morgen' : DAGEN[nx.r.dag - 1];
  return `<div class="muted small" style="margin-top:10px">Volgende: <b style="color:var(--text)">${dag} ${esc(nx.r.tijd || '')}</b>${nx.r.waar ? ' · ' + esc(nx.r.waar) : ''}${nx.r.wat ? ' · ' + esc(nx.r.wat) : ''}</div>`;
}
function renderTraining() {
  const w = weekInfo(), nx = volgende();
  const af = (D.get('aftellen', null) || {}).events || [];
  const toer = af.filter(e => e.emoji === '🥋' || /judo|toernooi/i.test(e.naam)).filter(e => D.date.days(e.datum) >= 0).sort((a, b) => a.datum < b.datum ? -1 : 1);
  app.innerHTML = `${schemaKaart()}
    <div class="card"><b class="kop">Op de mat deze week</b> <span class="muted small">${w.n}/${data.doel} trainingen · <a href="#" data-act="doel">doel</a></span>
      <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, w.n / (data.doel || 1) * 100)}%"></i></div>
      <div class="wk">${KORT.map((k, i) => `<div>${k}<i class="${w.done.has(w.days[i]) ? 'on' : w.plan.has(i) && i >= w.dow ? 'plan' : ''}${i === w.dow ? ' today' : ''}">${w.done.has(w.days[i]) ? '✓' : ''}</i></div>`).join('')}</div>
      ${volgendeTraining(nx)}
    </div>
    <h2>Vaste trainingen</h2>
    <div class="list">${data.rooster.slice().sort((a, b) => a.dag - b.dag || (a.tijd < b.tijd ? -1 : 1)).map(r => `<button class="row" data-r="${r.id}" type="button"><span class="ico">🥋</span><span class="grow"><b>${DAGEN[r.dag - 1]} ${esc(r.tijd || '')}${r.tot ? '–' + esc(r.tot) : ''}</b><span class="sub">${esc([r.waar, r.wat].filter(Boolean).join(' · ') || 'Training')}</span></span></button>`).join('') ||
      `<div class="empty"><b>Nog geen vaste trainingen</b>Zet je vaste avonden erin, dan zie je wanneer de volgende is.<br><button class="btn" data-act="rooster" type="button">${icon('plus')}Vaste training</button></div>`}
      ${data.rooster.length ? `<button class="btn q" data-act="rooster" type="button">${icon('plus')}Vaste training</button>` : ''}</div>
    ${data.plan ? '' : renderFocus()}
    <h2>Toernooien</h2>
    <div class="list">${toer.map(e => { const d = D.date.days(e.datum); return `<a class="row" href="../aftellen/index.html#${e.id}"><span class="ico">${e.emoji || '🥋'}</span><span class="grow"><b>${esc(e.naam)}</b><span class="sub">${esc(D.date.nice(e.datum, { weekday: 'short', day: 'numeric', month: 'long' }))}${e.waar ? ' · ' + esc(e.waar) : ''}</span></span><span class="end">${d === 0 ? 'vandaag' : 'over ' + d + ' d'}</span></a>`; }).join('')}
      <a class="btn q" href="../aftellen/index.html#nieuw">${icon('plus')}Toernooi in Aftellen</a></div>`;
}

function renderLog() {
  if (!data.log.length) {
    app.innerHTML = `<div class="empty"><b>Nog niets bijgeschreven</b>Schrijf na elke training kort op wat je deed en waar je aan werkte. Dan weet de app wat je het langst niet geoefend hebt.<br><button class="btn" data-act="new" type="button">${icon('plus')}Training bijschrijven</button></div>`;
    return;
  }
  const list = data.log.slice().sort((a, b) => a.datum < b.datum ? 1 : -1);
  const all = {}; delen().forEach(d => d.items.forEach(it => { all[keyOf(d.id, it.n)] = it.n; }));
  let lastMo = '', html = '';
  const totMin = data.log.reduce((s, l) => s + (+l.duur || 0), 0);
  html += `<div class="card"><div class="grid2"><div><b style="font:800 26px var(--f-display)">${data.log.length}</b><div class="muted small">keer getraind</div></div><div><b style="font:800 26px var(--f-display)">${Math.round(totMin / 60)}</b><div class="muted small">uur op de mat</div></div></div></div>`;
  list.forEach(l => {
    const mo = D.date.parse(l.datum).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });
    if (mo !== lastMo) { html += `<div class="mo">${esc(mo)}</div>`; lastMo = mo; }
    const wat = (l.items || []).map(k => all[k] || k.split(':').slice(1).join(':')).join(', ');
    html += `<button class="row" data-l="${l.id}" type="button"><span class="ico">${(SOORT[l.soort] || '🥋').split(' ')[0]}</span><span class="grow"><b>${esc(D.date.nice(l.datum, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${esc((SOORT[l.soort] || 'Training').split(' ').slice(1).join(' '))}${l.duur ? ' · ' + l.duur + ' min' : ''}</b><span class="sub">${esc(wat || l.notitie || '')}</span></span><span class="end">${l.gevoel ? FACES[l.gevoel - 1] : ''}</span></button>`;
  });
  app.innerHTML = `<div class="list">${html}</div>`;
}

// ---------------------------------------------------------------- bewerken
async function logForm(l, pre) {
  const isNew = !l;
  l = l || { datum: D.date.today(), soort: 'training', duur: 90, gevoel: 0, items: pre || [], notitie: '' };
  const sel = new Set(l.items || []);
  let soort = l.soort, gevoel = l.gevoel || 0;
  const tech = techDelen();
  const s = sheet(isNew ? 'Training bijschrijven' : 'Training', `
    <div class="grid2"><label class="f">Datum<input class="in" type="date" name="datum" value="${esc(l.datum)}"></label><label class="f">Minuten<input class="in" type="number" inputmode="numeric" name="duur" value="${esc(l.duur || '')}"></label></div>
    <div class="chips" id="soort">${Object.entries(SOORT).map(([k, v]) => `<button type="button" class="chip${k === soort ? ' on' : ''}" data-s="${k}">${v}</button>`).join('')}</div>
    <div><div class="muted small" style="margin-bottom:6px;font-weight:600">Hoe ging het?</div><div class="faces" id="faces">${FACES.map((f, i) => `<button type="button" data-g="${i + 1}" class="${gevoel === i + 1 ? 'on' : ''}">${f}</button>`).join('')}</div></div>
    <div><div class="muted small" style="margin-bottom:6px;font-weight:600">Waar heb je aan gewerkt? <span id="nsel">${sel.size ? '(' + sel.size + ')' : ''}</span></div>
      <input class="in" id="zoek" placeholder="Zoeken, bv. uchi-mata" style="margin-bottom:8px">
      <div class="pick" id="pick">${tech.map(d => `<div data-grp><h4>${esc(d.naam)}</h4><div class="chips">${d.items.map(it => { const k = keyOf(d.id, it.n); return `<button type="button" class="chip${sel.has(k) ? ' on' : ''}" data-k="${esc(k)}" data-z="${esc((it.n + ' ' + (it.sub || '') + ' ' + d.naam).toLowerCase())}">${esc(it.n)}</button>`; }).join('')}</div></div>`).join('')}</div></div>
    <label class="f">Notitie<textarea class="in" name="notitie" placeholder="Bv. o-uchi-gari naar links gaat nog stroef; sensei: heupen lager.">${esc(l.notitie || '')}</textarea></label>`,
  (isNew ? [{ label: 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => !f.datum ? 'Kies een datum.' : '' }]));
  s.el.addEventListener('click', e => {
    const c = e.target.closest('[data-k]'), so = e.target.closest('[data-s]'), g = e.target.closest('[data-g]');
    if (c) { const k = c.dataset.k; sel.has(k) ? sel.delete(k) : sel.add(k); c.classList.toggle('on', sel.has(k)); $('#nsel', s.el).textContent = sel.size ? '(' + sel.size + ')' : ''; }
    if (so) { soort = so.dataset.s; $$('[data-s]', s.el).forEach(x => x.classList.toggle('on', x === so)); }
    if (g) { gevoel = +g.dataset.g; $$('[data-g]', s.el).forEach(x => x.classList.toggle('on', x === g)); }
  });
  $('#zoek', s.el).addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    $$('[data-z]', s.el).forEach(c => { c.hidden = !!q && !c.dataset.z.includes(q); });
    $$('[data-grp]', s.el).forEach(g => { g.hidden = !$$('[data-z]', g).some(c => !c.hidden); });
  });
  const r = await s.done;
  if (r.value === 'del') {
    if (!(await bevestig('Deze training verwijderen?', 'Verwijderen', true))) return;
    data.log = data.log.filter(x => x !== l); herbereken(); save(); return render();
  }
  if (r.value !== 'ok') return;
  Object.assign(l, { datum: r.form.datum, duur: +r.form.duur || 0, soort, gevoel, items: [...sel], notitie: r.form.notitie.trim() });
  if (isNew) { l.id = D.uid(); data.log.push(l); }
  // eerste keer geoefend: van "nog niet" naar "oefenen"
  l.items.forEach(k => { if (!st(k)) data.status[k] = 1; });
  const pw = data.plan && JudoSchema.dezeWeek(data.plan, l.datum);   // en het vinkt de week in je schema af
  if (pw) l.items.forEach(k => { if (pw.k.includes(k)) pw.af[k] = 1; });
  herbereken(); save(); render();
  if (isNew) toast(`Bijgeschreven${l.items.length ? ', ' + l.items.length + (l.items.length === 1 ? ' onderdeel' : ' onderdelen') + ' geoefend' : ''}.`);
}
function herbereken() {
  data.geoefend = {};
  const zet = (k, d) => { if (!data.geoefend[k] || data.geoefend[k] < d) data.geoefend[k] = d; };
  data.log.forEach(l => (l.items || []).forEach(k => zet(k, l.datum)));
  Object.entries(data.los).forEach(([k, d]) => zet(k, d));
}

async function examForm() {
  const r = await sheet('Examen', `<label class="f">Examendatum<input class="in" type="date" name="datum" value="${esc(data.examen.datum || '')}"></label>
    <label class="f">Wedstrijdpunten<input class="in" type="number" inputmode="numeric" name="punten" value="${esc(data.examen.punten || 0)}"></label>
    <div class="muted small">Met 100 wedstrijdpunten heb je vrijstelling voor (een deel van) de kata. Kies dat bij Kata › Kiezen.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  data.examen = { datum: r.form.datum, punten: Math.max(0, +r.form.punten || 0) };
  save(); render();
}

async function roosterForm(x) {
  const isNew = !x;
  x = x || { dag: 2, tijd: '20:00', tot: '21:30', waar: '', wat: '' };
  const r = await sheet(isNew ? 'Vaste training' : 'Vaste training', `
    <label class="f">Dag<select class="in" name="dag">${DAGEN.map((d, i) => `<option value="${i + 1}" ${x.dag === i + 1 ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f">Van<input class="in" type="time" name="tijd" value="${esc(x.tijd)}"></label><label class="f">Tot<input class="in" type="time" name="tot" value="${esc(x.tot || '')}"></label></div>
    <label class="f">Waar<input class="in" name="waar" value="${esc(x.waar || '')}" placeholder="Bv. eigen club"></label>
    <label class="f">Wat (optioneel)<input class="in" name="wat" value="${esc(x.wat || '')}" placeholder="Bv. selectietraining, kata-uur"></label>`,
  (isNew ? [{ label: 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok' }])).done;
  if (r.value === 'del') { data.rooster = data.rooster.filter(y => y !== x); save(); return render(); }
  if (r.value !== 'ok') return;
  Object.assign(x, { dag: +r.form.dag, tijd: r.form.tijd, tot: r.form.tot, waar: r.form.waar.trim(), wat: r.form.wat.trim() });
  if (isNew) { x.id = D.uid(); data.rooster.push(x); }
  save(); render();
}

async function menu() {
  const weg = Object.keys(data.weg);
  const r = await sheet('Judo', `<div class="list">
    <button class="row" data-m="exam" type="button"><span class="ico">📅</span><span class="grow"><b>Examendatum en punten</b></span></button>
    <button class="row" data-m="weg" type="button" ${weg.length ? '' : 'disabled style="opacity:.5"'}><span class="ico">👁️</span><span class="grow"><b>Weggehaalde onderdelen</b><span class="sub">${weg.length} weggehaald; tik om alles terug te zetten</span></span></button>
    <button class="row" data-m="reset" type="button"><span class="ico">↺</span><span class="grow"><b>Stand opnieuw beginnen</b><span class="sub">Alles terug op "nog niet"; logboek en opmerkingen blijven</span></span></button></div>`, []);
  r.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && !b.disabled) r.close(b.dataset.m); });
  const v = (await r.done).value;
  if (v === 'exam') return examForm();
  if (v === 'weg') { data.weg = {}; save(); render(); toast(weg.length + ' onderdelen weer zichtbaar.'); }
  if (v === 'reset' && await bevestig('Alle onderdelen terug op <b>nog niet</b>?', 'Opnieuw beginnen', true)) { data.status = {}; save(); render(); }
}

/** Knoppen met data-act. */
const ACTIE = {
  exam: examForm, rooster: () => roosterForm(), new: () => logForm(), logfocus: () => logForm(null, focusVeld(4).map(x => x.k)),
  kata: () => kataBlad(), proef: () => proefexamen(), deel: () => deelToevoegen(data.blok), plan: () => schemaMaak(),
  async planopnieuw() { if (await bevestig('Alles wat nog niet zit opnieuw over de weken verdelen? Wat je zelf in de weken zette, vervalt. Je stand en opmerkingen blijven.', 'Opnieuw verdelen')) schemaMaak(); },
  async planweg() { if (await bevestig('Je schema weghalen? Je stand en logboek blijven.', 'Weghalen', true)) { data.plan = null; save(); render(); } },
  async doel() {
    const r = await sheet('Weekdoel', `<label class="f">Trainingen per week<input class="in" type="number" inputmode="numeric" name="n" value="${data.doel}"></label>`, [{ label: 'Bewaren', value: 'ok' }]).done;
    if (r.value === 'ok') { data.doel = Math.max(1, Math.min(14, +r.form.n || 2)); save(); render(); }
  }
};
function statusTik(t, k) {
  data.status[k] = (st(k) + 1) % 4; save();
  const s = st(k); t.className = 'st s' + s; t.textContent = STATUS[s].naam;
  clearTimeout(render.t); render.t = setTimeout(() => { if (view !== 'termen') render(); }, 1200);
}
/** Per soort knop (data-…) wat hij doet. */
const TIK = {
  st: (v, t) => statusTik(t, v), note: v => techniekBlad(v), addto: v => itemToevoegen(v), deelweg: v => deelWeg(v), wk: v => weekVink(v), week: v => weekBlad(v),
  toggle: (v, t) => { data.open[v] = !data.open[v]; save(); t.parentElement.classList.toggle('open'); },
  r: v => roosterForm(data.rooster.find(x => x.id === v)), l: v => logForm(data.log.find(x => x.id === v)),
  f: v => { filter = v; render(); }, blok: v => { data.blok = v; filter = 'alles'; save(); render(); }, dan: v => { data.programma = v; save(); render(); },
  termen: () => setView('termen'), act: v => ACTIE[v] && ACTIE[v]()
};
app.addEventListener('click', e => {
  const t = e.target.closest('button,a,[data-toggle]');
  if (!t || t.disabled) return;
  if (view === 'termen' && termKlik(t.dataset)) return;
  const k = Object.keys(TIK).find(x => t.dataset[x] !== undefined);
  if (!k) return;
  if (t.tagName === 'A') e.preventDefault();
  TIK[k](t.dataset[k], t);
});
$('#fab').onclick = () => logForm();
$('#menu').onclick = menu;

// Samenvatting voor het overzicht (en de widget)
function dash() {
  const c = telling(techDelen()), tot = somVan(c), w = weekInfo(), nx = volgende();
  const regel = delen().filter(d => d.id === 'regel').flatMap(d => d.items).filter(it => st(keyOf('regel', it.n)) < 2).map(it => ({ k: keyOf('regel', it.n), n: it.n }));   // voor de Takenlijst
  D.set('dash-judo', { regel, naam: prog().naam, examen: data.examen.datum || '', pct: tot ? (c[2] + c[3]) / tot : 0, klaar: c[2] + c[3], tot, week: w.n, doel: data.doel,
    volgende: nx ? (nx.diff === 0 ? 'vandaag' : nx.diff === 1 ? 'morgen' : DAGEN[nx.r.dag - 1]) + ' ' + (nx.r.tijd || '') + (nx.r.waar ? ' · ' + nx.r.waar : '') : '' });
}
dash();
setView(view);
