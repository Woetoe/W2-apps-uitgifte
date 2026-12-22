// kosten: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, K = Kosten, app = $('#app');
// Extra groep: eigen kosten, los van je eerste Samen (zelfde sleutels met @<groep> erachter)
const GROEP = window.Samen && Samen.slot ? Samen.slot : '';
const KEY = n => (GROEP ? n + '@' + GROEP : n);
$('#fab').innerHTML = icon('plus');
$('#menu').innerHTML = icon('more');
D.recent('kosten');

const CATS = ['🛒', '🍽️', '🏨', '✈️', '🚗', '⛽', '🎟️', '🍹', '🏠', '🎁', '💊', '📦'];
const VALUTA = ['EUR', 'USD', 'GBP', 'NOK', 'SEK', 'DKK', 'CHF', 'XCG', 'ANG', 'AWG'];
// Alles wordt in euro afgerekend. Een uitgave in een andere munt kan, met een koers (euro voor 1 eenheid).
const START_KOERS = K.START_KOERS;
const NAAM_MUNT = { EUR: 'euro', USD: 'dollar', GBP: 'pond', NOK: 'Noorse kroon', SEK: 'Zweedse kroon', DKK: 'Deense kroon', CHF: 'Zwitserse frank', XCG: 'Caribische gulden', ANG: 'Antilliaanse gulden', AWG: 'florin (Aruba)' };
// Dagkoersen (ECB, via frankfurter.dev): euro per eenheid. Hooguit om de 6 uur opgehaald; zonder internet de laatste.
const KOERS_URL = 'https://api.frankfurter.dev/v1/latest?from=EUR';
let dag = D.get('kosten-dagkoersen', null);   // { t, datum, k: { USD: 0.91, ... } }
async function haalKoersen(nu) {
  if (!nu && dag && Date.now() - dag.t < 6 * 3600e3) return false;
  if (navigator.onLine === false) return false;
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    const r = await fetch(KOERS_URL, { cache: 'no-store', signal: ac.signal });
    clearTimeout(tm);
    if (!r.ok) return false;
    const j = await r.json(), k = K.dagkoersen(j);
    if (!k) return false;
    dag = { t: Date.now(), datum: j.date || D.date.today(), k };
    D.set('kosten-dagkoersen', dag);
    return true;
  } catch (e) { return false; }
}
const dagK = v => (dag && dag.k[v]) || 0;
const koersTxt = (g, v) => `1 ${v} = € ${K.koers(g, v).toLocaleString('nl-NL', { maximumFractionDigits: 4 })}`;
function koersen() { return data.groepen.map(g => K.koersenBijwerken(g, uitVan(g), dag && dag.k)).some(Boolean); }

let data = Object.assign({ groepen: [], uitgaven: [] }, D.get(KEY('kosten'), null) || {});
// Oude groepen in dollars e.d.: omzetten naar euro (bedragen blijven, met een koers erbij).
function allesInEuro() { return data.groepen.map(g => K.naarEuro(g, uitVan(g))).some(Boolean); }
let cur = null, view = 'uit';
const save = () => { D.set(KEY('kosten'), data); if (deel) deel.push(); };
const groep = id => data.groepen.find(g => g.id === id);
const uitVan = g => data.uitgaven.filter(u => u.groep === g.id);
const naam = (g, id) => ((g.mensen || []).find(m => m.id === id) || {}).naam || '?';
const ik = g => { const me = window.Samen && Samen.cfg && Samen.cfg.me ? Samen.cfg.me.naam : D.get(KEY('kosten-ik'), ''); return (g.mensen.find(m => m.naam.toLowerCase() === String(me).toLowerCase()) || {}).id || ''; };

// ---------------------------------------------------------------- delen via Samen: groepen en uitgaven los
let deel = null;
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'kosten',
    lees: async () => Object.fromEntries([...data.groepen.map(g => ['g:' + g.id, g]), ...data.uitgaven.map(u => ['u:' + u.id, u])]),
    schrijf: async map => {
      const pick = pre => Object.entries(map).filter(([k]) => k.startsWith(pre)).map(([, v]) => JSON.parse(JSON.stringify(v)));
      data.groepen = pick('g:'); data.uitgaven = pick('u:');
      const a = allesInEuro(), b = koersen();
      if (a || b) setTimeout(save, 0); else D.set(KEY('kosten'), data);
      if (cur && !groep(cur)) cur = null;
      render();
    }
  });
  W2Deel.badge();
}

// ---------------------------------------------------------------- tekenen
function openGroep(id) {
  cur = id; view = 'uit';
  history.replaceState(null, '', id ? '#' + id : '#');
  render();
  window.scrollTo(0, 0);
}
function render() {
  const g = cur && groep(cur);
  $('#seg').hidden = !g; $('#menu').hidden = !g;
  $('#title').textContent = g ? `${esc(g.emoji || '💶')} ${g.naam}` : GROEP ? 'Kosten · ' + Samen.naam : 'Kosten delen';
  $('#back').innerHTML = icon('back');
  $('#back').href = g ? '#' : GROEP ? '../samen/index.html?r=' + encodeURIComponent(GROEP) : '../index.html#samen';
  $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  if (!g) return renderGroepen();
  view === 'saldo' ? renderSaldo(g) : renderUitgaven(g);
}

function renderGroepen() {
  if (!data.groepen.length) {
    app.innerHTML = `<div class="empty"><b>Samen kosten bijhouden</b>Voor een reis, een weekendje weg of het huishouden: wie betaalde wat, en wie wie nog iets schuldig is. Alles in euro; een uitgave in dollars of kronen kan ook.<br><button class="btn" data-act="newg" type="button">${icon('plus')}Nieuwe groep</button></div>`;
    return;
  }
  app.innerHTML = `<div class="list">${data.groepen.slice().sort((a, b) => (b.t || 0) - (a.t || 0)).map(g => {
    const u = uitVan(g), tot = u.filter(x => x.soort !== 'terug').reduce((s, x) => s + K.inHoofd(x, g), 0);
    const s = K.saldi(g, u), me = ik(g), mijn = me ? s[me] || 0 : null;
    return `<button class="row gcard" data-g="${esc(g.id)}" type="button"><span class="ico">${esc(g.emoji || '💶')}</span><span class="grow"><b>${esc(g.naam)}</b><span class="sub">${u.length} uitgaven · ${K.geld(tot, g.valuta)} samen</span></span>
      <span class="end">${mijn == null ? '' : mijn === 0 ? '<b>quitte</b>' : `<b class="${mijn > 0 ? 'plus' : 'min'}">${K.geld(Math.abs(mijn), g.valuta)}</b>${mijn > 0 ? 'krijg je' : 'betaal je'}`}</span></button>`;
  }).join('')}</div>`;
}

function renderUitgaven(g) {
  const u = uitVan(g).sort((a, b) => (b.datum || '') < (a.datum || '') ? -1 : (b.datum || '') > (a.datum || '') ? 1 : (b.t || 0) - (a.t || 0));
  const echte = u.filter(x => x.soort !== 'terug');
  const tot = echte.reduce((s, x) => s + K.inHoofd(x, g), 0);
  const me = ik(g), mijnDeel = me ? echte.reduce((s, x) => s + (K.verdeel(K.inHoofd(x, g), x.voor || {})[me] || 0), 0) : null;
  if (!u.length) {
    app.innerHTML = `<div class="empty"><b>Nog geen uitgaven</b>Tik op + en vul in wat er betaald is, door wie en voor wie.<br><button class="btn" data-act="newu" type="button">${icon('plus')}Uitgave</button></div>`;
    return;
  }
  let last = '', html = `<div class="card sum"><div><b>${K.geld(tot, g.valuta)}</b><span>samen uitgegeven</span></div><div><b>${mijnDeel == null ? '–' : K.geld(mijnDeel, g.valuta)}</b><span>${mijnDeel == null ? 'kies wie jij bent (⋮)' : 'jouw deel'}</span></div></div>`;
  u.forEach(x => {
    if (x.datum !== last) { html += `<div class="day">${esc(x.datum ? D.date.nice(x.datum, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Zonder datum')}</div>`; last = x.datum; }
    const voor = Object.keys(x.voor || {}).filter(id => x.voor[id] > 0);
    const wie = x.soort === 'terug' ? `${esc(naam(g, x.betaald))} → ${esc(naam(g, voor[0]))}` : `${K.terugFout(x) ? '⚠️ ' : ''}${esc(naam(g, x.betaald))} betaalde · ${voor.length === g.mensen.length ? 'voor iedereen' : 'voor ' + voor.map(id => esc(naam(g, id))).join(', ')}`;
    html += `<button class="row u${x.soort === 'terug' ? ' terug' : ''}" data-u="${esc(x.id)}" type="button"><span class="ico">${x.soort === 'terug' ? '↩️' : x.cat || '💶'}</span><span class="grow"><b>${esc(x.soort === 'terug' ? 'Terugbetaald' : x.wat)}</b><span class="sub">${wie}</span></span>
      <span class="end"><b>${K.geld(x.bedrag, x.valuta || g.valuta)}</b>${x.valuta && x.valuta !== g.valuta ? K.geld(K.inHoofd(x, g), g.valuta) : ''}</span></button>`;
  });
  app.innerHTML = `<div class="list">${html}</div>`;
}

function renderSaldo(g) {
  const u = uitVan(g), s = K.saldi(g, u), tr = K.verrekenen(s), mx = Math.max(1, ...Object.values(s).map(Math.abs));
  const me = ik(g), ov = K.overzicht(g, u);
  const fout = u.filter(K.terugFout);
  const leeg = { betaald: 0, deel: 0, terugGegeven: 0, terugGekregen: 0 };
  const metTerug = u.some(x => x.soort === 'terug');
  const kol = (l, v, cls) => `<div><span>${l}</span><b class="${cls || ''}">${v}</b></div>`;
  app.innerHTML = `
    ${fout.length ? `<div class="card" style="border-color:var(--danger)"><b>⚠️ Klopt dit?</b><div class="muted small" style="margin-top:4px">${fout.map(x => `<b>${esc(x.wat)}</b>`).join(', ')} staat als gewone uitgave waar ${esc(naam(g, fout[0].betaald))} zelf ook een deel van draagt. Een terugbetaling telt dan maar half. Tik erop en maak er een terugbetaling van.</div></div>` : ''}
    <h2 style="margin-top:4px">Balans</h2>
    <div class="card">${g.mensen.map(m => {
      const c = s[m.id] || 0, o = ov[m.id] || leeg, t = o.terugGegeven - o.terugGekregen;
      return `<div class="bal"><div class="grow"><b>${esc(m.naam)}${m.id === me ? ' (jij)' : ''}</b>
        <div class="bt" style="grid-template-columns:repeat(${metTerug ? 4 : 3},1fr)">
          ${kol('Betaald', K.geld(o.betaald, g.valuta))}
          ${kol('Kosten', K.geld(o.deel, g.valuta))}
          ${metTerug ? kol(t < 0 ? 'Ontvangen' : 'Overgemaakt', t ? K.geld(Math.abs(t), g.valuta) : '–') : ''}
          ${kol('Saldo', c === 0 ? 'quitte' : (c > 0 ? '+' : '') + K.geld(c, g.valuta), c > 0 ? 'plus' : c < 0 ? 'min' : '')}
        </div>
        <div class="bar2"><i style="${c >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(c) / mx * 50}%;background:${c >= 0 ? 'var(--ok)' : 'var(--danger)'}"></i></div></div></div>`; }).join('')}</div>
    <p class="muted small"><b>Betaald</b>: wat iemand afrekende. <b>Kosten</b>: wat voor hem was (zijn deel van elke uitgave; iets <i>voor één persoon</i> telt helemaal voor die persoon). <b>Saldo</b> = betaald − kosten${metTerug ? ' + overgemaakt − ontvangen' : ''}. Reken het dus niet uit met "verschil in betaald gedeeld door twee".</p>
    <h2>Zo maak je het gelijk</h2>
    ${tr.length ? `<div class="card">${tr.map((t, i) => `<div class="tr"><div class="grow"><b>${esc(naam(g, t.van))}</b> betaalt <b>${esc(naam(g, t.naar))}</b><div style="font:800 20px var(--f-display);margin-top:2px">${K.geld(t.bedrag, g.valuta)}</div></div><button class="btn q" data-pay="${i}" type="button">${icon('check')}Betaald</button></div>`).join('')}</div>
      <p class="muted small">Tik op <b>Betaald</b> als het geld is overgemaakt; dan komt het als terugbetaling in de lijst.</p>` :
      `<div class="card acc"><b>Iedereen staat quitte 🎉</b></div>`}`;
  app._tr = tr;
}

// ---------------------------------------------------------------- wie voegde toe / wie wijzigde
function stempel(g, u, isNew) {
  const me = ik(g), wie = me ? naam(g, me) : '';
  if (isNew) u.van = wie;
  else { u.gewijzigdDoor = wie; u.gewijzigd = Date.now(); }
}
function wieWijzigde(g, u) {
  const t = [];
  if (u.van) t.push('toegevoegd door ' + esc(u.van));
  if (u.gewijzigd) t.push('laatst gewijzigd' + (u.gewijzigdDoor ? ' door ' + esc(u.gewijzigdDoor) : '') + ', ' + esc(new Date(u.gewijzigd).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })));
  return t.length ? `<div class="muted small">${t.join(' · ').replace(/^./, c => c.toUpperCase())}</div>` : '';
}

// ---------------------------------------------------------------- formulieren
async function groepForm(g) {
  const isNew = !g;
  const ls = window.Samen && Samen.cfg ? Object.values(Samen.data.leden || {}).map(m => m.naam) : [];
  const reizen = (D.get('dash-reizen', []) || []).filter(r => D.date.days(r.tot || r.van) >= -30);
  g = g || { naam: '', emoji: '✈️', valuta: 'EUR', koersen: {}, mensen: (ls.length ? ls : ['', '']).map(n => ({ id: D.uid(), naam: n })) };
  const s = sheet(isNew ? 'Nieuwe groep' : 'Groep', `
    ${isNew && reizen.length ? `<div class="who">${reizen.map(r => `<button type="button" data-reis="${esc(r.naam)}" data-em="${esc(r.emoji || '✈️')}">${esc((r.emoji || '✈️') + ' ' + r.naam)}</button>`).join('')}</div>` : ''}
    <div class="grid2" style="grid-template-columns:72px 1fr"><label class="f">Icoon<input class="in" name="emoji" value="${esc(g.emoji)}" maxlength="4" style="text-align:center;font-size:22px"></label><label class="f">Naam<input class="in" name="naam" value="${esc(g.naam)}" placeholder="Bv. Bonaire, Huishouden"></label></div>
    <div class="muted small">Afrekenen gaat in euro. Betaal je ergens in dollars of kronen, dan kies je dat bij de uitgave.</div>
    <div><div class="muted small" style="font-weight:600;margin-bottom:6px">Wie doen er mee?</div><div class="mens" id="mens">${g.mensen.map(m => `<div><input class="in" data-mid="${esc(m.id)}" value="${esc(m.naam)}" placeholder="Naam"></div>`).join('')}</div>
      <button class="btn q" data-x="plus" type="button" style="margin-top:6px">${icon('plus')}Nog iemand</button></div>`,
  (isNew ? [{ label: 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() ? 'Geef de groep een naam.' : $$('[data-mid]', s.el).filter(i => i.value.trim()).length < 2 ? 'Vul minstens twee namen in.' : '' }]), { focus: isNew && !reizen.length });
  s.el.addEventListener('click', e => {
    const b = e.target.closest('[data-x],[data-reis]'); if (!b) return;
    if (b.dataset.reis) { $('[name=naam]', s.el).value = b.dataset.reis; $('[name=emoji]', s.el).value = b.dataset.em; return; }
    const div = document.createElement('div'); div.innerHTML = `<input class="in" data-mid="${D.uid()}" placeholder="Naam">`; $('#mens', s.el).appendChild(div); div.firstChild.focus();
  });
  const r = await s.done;
  if (r.value === 'del') {
    if (!(await bevestig(`<b>${esc(g.naam)}</b> en alle uitgaven erin verwijderen?`, 'Verwijderen', true))) return;
    data.uitgaven = data.uitgaven.filter(u => u.groep !== g.id); data.groepen = data.groepen.filter(x => x !== g); save(); return openGroep(null);
  }
  if (r.value !== 'ok') return;
  const inp = $$('[data-mid]', s.el);
  const gebruikt = new Set(uitVan(g).flatMap(u => [u.betaald, ...Object.keys(u.voor || {})]));
  const mensen = inp.map(i => ({ id: i.dataset.mid, naam: i.value.trim() })).filter(m => m.naam || gebruikt.has(m.id)).map(m => ({ ...m, naam: m.naam || '?' }));
  Object.assign(g, { naam: r.form.naam.trim(), emoji: r.form.emoji.trim() || '💶', valuta: 'EUR', mensen });
  if (isNew) { g.id = D.uid(); g.t = Date.now(); data.groepen.push(g); }
  save();
  isNew ? openGroep(g.id) : render();
}

/** "Verrekenen", "Tikkie", "overgemaakt"…: eigenlijk een terugbetaling. Als uitgave voor iedereen telt het maar half: vragen. */
async function misschienTerug(g, u) {
  if (!K.lijktTerug(u)) return;
  const anderen = Object.keys(u.voor).filter(id => id !== u.betaald);
  const naar = anderen.length === 1 ? anderen[0] : g.mensen.length === 2 ? g.mensen.find(m => m.id !== u.betaald).id : '';
  if (naar && await bevestig(`<b>${esc(u.wat)}</b> lijkt een terugbetaling. Bewaren als terugbetaling van <b>${esc(naam(g, u.betaald))}</b> aan <b>${esc(naam(g, naar))}</b>? ${u.voor[u.betaald] ? 'Nu telt het maar voor de helft mee.' : 'Dan staat het ook zo in de lijst.'}`, 'Terugbetaling')) {
    Object.assign(u, { soort: 'terug', bedrag: K.inHoofd(u, g), valuta: g.valuta, voor: { [naar]: 1 } });
    delete u.cat;
  }
}
/** Uitgave in een andere munt: koers bijwerken (dagkoers, of een schatting zonder internet). */
function koersBij(g, u) {
  const nieuw = !((g.koersen || {})[u.valuta] > 0);
  if (K.koersenBijwerken(g, [u], dag && dag.k) || nieuw) {
    if (!((g.koersen || {})[u.valuta] > 0)) g.koersen = Object.assign({}, g.koersen, { [u.valuta]: START_KOERS[u.valuta] || 1 });
    toast(`${koersTxt(g, u.valuta)}${dagK(u.valuta) ? ' (dagkoers ' + D.date.nice(dag.datum, { day: 'numeric', month: 'short' }) + ')' : ' (geschat, geen internet)'}. Aanpassen via ⋮.`, 4500);
  }
}
/** Andere munt gekozen: knop, lijstje en de koersregel bijwerken. */
function kiesMunt(el, g, mk) {
  const m = mk.dataset.m;
  $('[name=valuta]', el).value = m; $('[data-munt]', el).textContent = (K.SYMBOOL[m] || m) + ' ' + m; $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === mk)); $('#munten', el).hidden = true;
  const kr = $('#koersregel', el); kr.hidden = m === 'EUR'; kr.textContent = m === 'EUR' ? '' : koersTxt(Object.assign({}, g, { koersen: Object.assign({}, g.koersen, dagK(m) && !(g.eigenKoers || {})[m] ? { [m]: dagK(m) } : {}) }), m);
}
async function uitForm(g, u) {
  const isNew = !u;
  const me = ik(g);
  u = u || { wat: '', bedrag: 0, valuta: 'EUR', betaald: me || g.mensen[0].id, voor: Object.fromEntries(g.mensen.map(m => [m.id, 1])), datum: D.date.today(), cat: '' };
  const voor = new Set(Object.keys(u.voor || {}).filter(id => u.voor[id] > 0));
  let betaald = u.betaald, cat = u.cat;
  if (u.soort === 'terug') return terugForm(g, u);
  const s = sheet(isNew ? 'Uitgave' : 'Uitgave', `
    <label class="f">Wat<input class="in" name="wat" value="${esc(u.wat)}" placeholder="Bv. boodschappen, huurauto"></label>
    <div class="amt"><input class="in" name="bedrag" inputmode="decimal" value="${u.bedrag ? (u.bedrag / 100).toFixed(2).replace('.', ',') : ''}" placeholder="0,00"><button class="in munt" type="button" data-munt="1">${esc(K.SYMBOOL[u.valuta || 'EUR'] || u.valuta)} ${esc(u.valuta || 'EUR')}</button><input type="hidden" name="valuta" value="${esc(u.valuta || 'EUR')}"></div>
    <div class="muted small" id="koersregel" ${(u.valuta || 'EUR') === 'EUR' ? 'hidden' : ''}>${(u.valuta || 'EUR') === 'EUR' ? '' : esc(koersTxt(g, u.valuta))}</div>
    <div class="who" id="munten" ${(u.valuta || 'EUR') === 'EUR' ? 'hidden' : ''}>${VALUTA.map(v => `<button type="button" data-m="${v}" class="${v === (u.valuta || 'EUR') ? 'on' : ''}">${esc((K.SYMBOOL[v] || v) + ' ' + NAAM_MUNT[v])}</button>`).join('')}</div>
    <div><div class="muted small" style="font-weight:600;margin-bottom:6px">Betaald door</div><div class="who" id="bet">${g.mensen.map(m => `<button type="button" data-b="${esc(m.id)}" class="${m.id === betaald ? 'on' : ''}">${esc(m.naam)}</button>`).join('')}</div></div>
    <div><div class="muted small" style="font-weight:600;margin-bottom:6px">Voor wie (gelijk verdeeld)</div><div class="who" id="voor">${g.mensen.map(m => `<button type="button" data-v="${esc(m.id)}" class="${voor.has(m.id) ? 'on' : ''}">${esc(m.naam)}</button>`).join('')}</div></div>
    <div class="cats">${CATS.map(c => `<button type="button" data-c="${c}" class="${c === cat ? 'on' : ''}">${c}</button>`).join('')}</div>
    <label class="f">Datum<input class="in" type="date" name="datum" value="${esc(u.datum || '')}"></label>
    ${wieWijzigde(g, u)}`,
  (isNew ? [{ label: 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => !f.wat.trim() ? 'Waar was het voor?' : !(K.leesBedrag(f.bedrag) > 0) ? 'Vul een bedrag in.' : !voor.size ? 'Kies voor wie het was.' : '' }]), { focus: isNew });
  s.el.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'), v = e.target.closest('[data-v]'), c = e.target.closest('[data-c]'), mu = e.target.closest('[data-munt]'), mk = e.target.closest('[data-m]');
    if (mu) { const l = $('#munten', s.el); l.hidden = !l.hidden; }
    if (mk) kiesMunt(s.el, g, mk);
    if (b) { betaald = b.dataset.b; $$('[data-b]', s.el).forEach(x => x.classList.toggle('on', x === b)); }
    if (v) { const id = v.dataset.v; voor.has(id) ? voor.delete(id) : voor.add(id); v.classList.toggle('on', voor.has(id)); }
    if (c) { cat = cat === c.dataset.c ? '' : c.dataset.c; $$('[data-c]', s.el).forEach(x => x.classList.toggle('on', x.dataset.c === cat)); }
  });
  const r = await s.done;
  if (r.value === 'del') { if (await bevestig(`<b>${esc(u.wat)}</b> verwijderen?`, 'Verwijderen', true)) { data.uitgaven = data.uitgaven.filter(x => x !== u); save(); render(); } return; }
  if (r.value !== 'ok') return;
  Object.assign(u, { wat: r.form.wat.trim(), bedrag: K.leesBedrag(r.form.bedrag), valuta: r.form.valuta, betaald, voor: Object.fromEntries([...voor].map(id => [id, 1])), datum: r.form.datum, cat });
  stempel(g, u, isNew);
  if (isNew) { u.id = D.uid(); u.groep = g.id; u.t = Date.now(); data.uitgaven.push(u); }
  await misschienTerug(g, u);
  if (u.valuta !== g.valuta) koersBij(g, u);
  save(); render();
}

/** Een nieuwe terugbetaling, eventueel al ingevuld met een voorstel (pre: van, naar, bedrag). */
function nieuweTerug(g, pre) {
  return { soort: 'terug', bedrag: pre ? pre.bedrag : 0, valuta: g.valuta, betaald: pre ? pre.van : g.mensen[0].id, voor: { [pre ? pre.naar : g.mensen[1].id]: 1 }, datum: D.date.today() };
}
async function terugForm(g, u, pre) {
  const isNew = !u;
  u = u || nieuweTerug(g, pre);
  const naar = Object.keys(u.voor)[0];
  const r = await sheet('Terugbetaling', `
    <div class="grid2"><label class="f">Van<select class="in" name="van">${g.mensen.map(m => `<option value="${esc(m.id)}" ${m.id === u.betaald ? 'selected' : ''}>${esc(m.naam)}</option>`).join('')}</select></label>
      <label class="f">Aan<select class="in" name="naar">${g.mensen.map(m => `<option value="${esc(m.id)}" ${m.id === naar ? 'selected' : ''}>${esc(m.naam)}</option>`).join('')}</select></label></div>
    <label class="f">Bedrag (${esc(g.valuta)})<input class="in" name="bedrag" inputmode="decimal" value="${(u.bedrag / 100).toFixed(2).replace('.', ',')}"></label>
    <label class="f">Datum<input class="in" type="date" name="datum" value="${esc(u.datum)}"></label>
    ${wieWijzigde(g, u)}`,
  (isNew ? [{ label: 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => f.van === f.naar ? 'Van en aan zijn dezelfde.' : !(K.leesBedrag(f.bedrag) > 0) ? 'Vul een bedrag in.' : '' }])).done;
  if (r.value === 'del') { data.uitgaven = data.uitgaven.filter(x => x !== u); save(); return render(); }
  if (r.value !== 'ok') return;
  Object.assign(u, { betaald: r.form.van, voor: { [r.form.naar]: 1 }, bedrag: K.leesBedrag(r.form.bedrag), valuta: g.valuta, datum: r.form.datum });
  stempel(g, u, isNew);
  if (isNew) { u.id = D.uid(); u.groep = g.id; u.t = Date.now(); data.uitgaven.push(u); }
  save(); render();
  if (isNew) { toast('Terugbetaling bijgeschreven.'); window.W2Doe && W2Doe.verdien('vereffen', u.id); }
}

async function menu(g) {
  const vreemd = [...new Set(uitVan(g).map(u => u.valuta).filter(v => v && v !== g.valuta))];
  const r = await sheet(g.naam, `
    <label class="f">Wie ben jij in deze groep?<select class="in" name="ik"><option value="">–</option>${g.mensen.map(m => `<option value="${esc(m.naam)}" ${m.id === ik(g) ? 'selected' : ''}>${esc(m.naam)}</option>`).join('')}</select></label>
    ${vreemd.length ? `<div class="muted small" style="font-weight:600">Koersen in euro${dag ? ' · dagkoers ECB van ' + esc(D.date.nice(dag.datum, { day: 'numeric', month: 'short' })) : ' · nog geen dagkoers (geen internet)'}</div>${vreemd.map(v => `<label class="f">1 ${v} = € ${(g.eigenKoers || {})[v] ? '(zelf gezet)' : ''}<input class="in" name="k_${v}" inputmode="decimal" value="${String(K.koers(g, v)).replace('.', ',')}"></label>`).join('')}
      ${Object.keys(g.eigenKoers || {}).length ? `<button class="btn q wide" data-x="dag" type="button">↻ Dagkoersen gebruiken</button>` : ''}` : ''}
    <button class="btn q wide" data-x="groep" type="button">${icon('edit')}Naam en mensen</button>
    <button class="btn q wide" data-x="terug" type="button">↩️ Terugbetaling bijschrijven</button>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]);
  r.el.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) r.close(b.dataset.x); });
  const res = await r.done;
  if (res.value === 'groep') return groepForm(g);
  if (res.value === 'terug') return terugForm(g);
  if (res.value === 'dag') { delete g.eigenKoers; await haalKoersen(true); K.koersenBijwerken(g, uitVan(g), dag && dag.k); save(); render(); toast(dag ? 'Dagkoersen overgenomen.' : 'Geen internet: koersen blijven zoals ze waren.'); return; }
  if (res.value !== 'ok') return;
  if (!(window.Samen && Samen.cfg)) D.set(KEY('kosten-ik'), res.form.ik);
  vreemd.forEach(v => {
    const k = parseFloat(String(res.form['k_' + v]).replace(',', '.'));
    if (!(k > 0) || Math.abs(k - K.koers(g, v)) < 1e-9) return;
    g.koersen = Object.assign({}, g.koersen, { [v]: k });
    g.eigenKoers = Object.assign({}, g.eigenKoers, { [v]: true });   // zelf gezet: dagkoers neemt het niet meer over
  });
  save(); render();
}

// ---------------------------------------------------------------- klikken
$('#seg').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { view = b.dataset.v; render(); } };
$('#back').addEventListener('click', e => { if (cur) { e.preventDefault(); openGroep(null); } });
app.addEventListener('click', e => {
  const t = e.target.closest('[data-g],[data-u],[data-act],[data-pay]'); if (!t) return;
  const g = cur && groep(cur);
  if (t.dataset.g) return openGroep(t.dataset.g);
  if (t.dataset.u) return uitForm(g, data.uitgaven.find(u => u.id === t.dataset.u));
  if (t.dataset.pay) return terugForm(g, null, app._tr[+t.dataset.pay]);
  if (t.dataset.act === 'newg') return groepForm();
  if (t.dataset.act === 'newu') return uitForm(g);
});
$('#fab').onclick = () => cur && groep(cur) ? uitForm(groep(cur)) : groepForm();
$('#menu').onclick = () => menu(groep(cur));
window.__w2back = () => { if (cur) { openGroep(null); return true; } return false; };

if (allesInEuro() | koersen()) D.set(KEY('kosten'), data);
koppelDeel();
haalKoersen().then(n => { if (n && koersen()) { save(); render(); } });
const h = location.hash.slice(1);
openGroep(h && groep(h) ? h : null);
