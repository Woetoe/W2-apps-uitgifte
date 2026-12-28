// weekmenu: het script van de pagina (stond eerder in index.html).
/* global afboeken, drawAanb, haalAanb, pakken, renderKook, zelfAanb -- uit pagina-aanb.js en pagina-kast.js */
/* exported ideeenMet */
const { esc, $, $$, icon, sheet, toast } = UI;
const D = W2D, B = Boodschappen, P = WMPlan;
const recepten = D.idb('w2-recepten'), fotos = D.idb('w2-recepten-foto');
$('#back').innerHTML = icon('back');
$('#prev').innerHTML = icon('back');
$('#inst').innerHTML = icon('gear');
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
$('#next').innerHTML = CHEV;
D.recent('weekmenu');

const DAG = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const VRIJ = ['🍕 Pizza', '🍽️ Uit eten', '🥡 Afhalen', '♻️ Restjes', '🥪 Brood', '🍳 Iets snels', '🎉 Bij vrienden'];
let data = Object.assign({ dagen: {}, porties: 2, aanb: null, smaak: {}, inst: {} }, D.get('weekmenu', null) || {});
data.smaak = data.smaak || {}; data.inst = Object.assign({ snel: 45 }, data.inst || {});
let rec = [], offset = 0, pool = [], byId = {}, aanb = [], tab = 'week';
const save = () => { D.set('weekmenu', data); if (deel) deel.push(); publish(); };

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => D.date.today();
function weekDays(off) {
  const t = D.date.parse(today()), dow = (t.getDay() + 6) % 7;
  return [...Array(7)].map((_, i) => iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() - dow + i + off * 7)));
}
function weekNr(s) {
  const d = D.date.parse(s), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y) / 864e5 + 1) / 7);
}
const leden = () => window.Samen && Samen.cfg ? Object.entries(Samen.data.leden || {}).map(([id, m]) => ({ id, ...m })) : [];
const recOf = id => rec.find(r => r.id === id);
const soortEmoji = o => o && o.soort ? (P.SOORT[o.soort[0]] || {}).emoji || '🍽️' : '🍽️';
const soortNaam = o => o && o.soort ? o.soort.map(s => (P.SOORT[s] || {}).naam).filter(Boolean).join(' + ') : '';

// ---------------------------------------------------------------- opties: receptenlijst + eigen recepten
function bouwPool() {
  const perBron = {};
  rec.forEach(r => { if (r.bron) perBron[r.bron.replace(/[?#].*$/, '').replace(/\/$/, '')] = r; });
  const cat = WMCatalogus.lijst.map(c => {
    const r = perBron[c.url.replace(/\/$/, '')];
    return P.optie(Object.assign({}, c, r ? { rid: r.id, fav: !!r.fav, heeftFoto: !!r.heeftFoto } : {}));
  });
  const gekoppeld = new Set(cat.filter(c => c.rid).map(c => c.rid));
  const eigen = rec.filter(r => !gekoppeld.has(r.id)).map(r => P.optie({
    id: 'r-' + r.id, rid: r.id, titel: r.titel, ingr: r.ingr || [], tijd: r.tijd || null, bron: 'eigen', bronNaam: r.boek || 'Eigen recepten',
    url: r.bron || '', eigen: true, fav: !!r.fav, heeftFoto: !!r.heeftFoto, sv5: false
  }));
  pool = eigen.concat(cat);
  byId = Object.fromEntries(pool.map(o => [o.id, o]));
  aanb = P.aanbiedingen(data.aanb && aanbGeldig() ? data.aanb.items : []);
}
function aanbGeldig() { const a = data.aanb; return !!(a && a.items && a.items.length && (!a.tot || D.date.days(a.tot) >= 0)); }

/** De optie bij een dag uit het menu (of een losse optie voor vrije tekst). */
function optVan(m) {
  if (!m) return null;
  const bekend = bekendeOpt(m);
  if (bekend) return bekend;
  const t = String(m.tekst || m.titel || '');
  if (!t) return null;
  if (VRIJ.includes(t)) return { id: null, titel: t.replace(/^\S{1,2}\s/, ''), vrij: true, emoji: t.split(' ')[0] };
  const ts = P.termen(t);
  return { id: null, titel: t, vrij: true, termen: ts, soort: ts.length ? P.soortVan(ts) : null, basis: '' };
}
/** Het recept uit de lijst bij een dag (via optie-id of recept-id), of undefined. */
function bekendeOpt(m) {
  if (m.opt && byId[m.opt]) return byId[m.opt];
  return m.recept ? pool.find(x => x.rid === m.recept) : undefined;
}
const weekOpts = days => days.map(d => { const o = optVan(data.dagen[d]); return o && o.soort ? o : null; });
const gebruikt = () => new Set(Object.entries(data.dagen).filter(([d]) => Math.abs(D.date.days(d)) <= 21).map(([, m]) => { const o = optVan(m); return o && o.id; }).filter(Boolean));

function zet(d, o, extra) {
  const oud = data.dagen[d] || {};
  data.dagen[d] = Object.assign({ datum: d, opt: o.id, recept: o.rid || '', titel: o.titel, tekst: '', porties: oud.porties || data.porties, kok: oud.kok || '' }, extra || {});
  kasteelPunt(d);
}
/** Kasteelpunten: één keer per week dat je het menu plant. */
function kasteelPunt(d) {
  try { const x = D.date.parse(d), ma = new Date(x.getFullYear(), x.getMonth(), x.getDate() - (x.getDay() + 6) % 7); if (window.W2Doe) W2Doe.verdien('weekmenu', ma.toISOString().slice(0, 10)); } catch (e) { stilFout(e, 'scores bijwerken'); }
}
/** Een fout die niet hoeft te storen: alleen bewaren voor Ontwikkeling. */
function stilFout(e, soort) { if (window.W2 && W2.stil) W2.stil(e, soort); }

// ---------------------------------------------------------------- delen via Samen
let deel = null;
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'weekmenu',
    lees: async () => {
      const out = Object.fromEntries(Object.entries(data.dagen).filter(([d]) => D.date.days(d) >= -21));
      if (data.aanb) out.aanbiedingen = data.aanb;
      if (Object.keys(data.smaak).length) out.smaak = data.smaak;
      out.instellingen = data.inst;
      return out;
    },
    schrijf: async map => {
      const m = JSON.parse(JSON.stringify(map));
      data.aanb = m.aanbiedingen || data.aanb; delete m.aanbiedingen;
      data.smaak = m.smaak || {}; delete m.smaak;
      if (m.instellingen) data.inst = Object.assign({ snel: 45 }, m.instellingen); delete m.instellingen;
      data.dagen = m;
      D.set('weekmenu', data); bouwPool(); render();
    }
  });
  W2Deel.badge();
}

// ---------------------------------------------------------------- tekenen: week
function sub(m, o) {
  const kok = m && m.kok ? leden().find(l => l.id === m.kok) : null;
  const hits = o && o.termen ? P.inAanbieding(o, aanb).hits : [];
  const delen = optDelen(o).concat([kok ? kok.naam + ' kookt' : '', portiesTekst(m)]).filter(Boolean);
  return `${kok ? `<i class="kok" style="background:${esc(kok.kleur || 'var(--acc)')}"></i>` : ''}${hits.length ? '<em class="tag">🏷️ </em>' : ''}${esc(delen.join(' · '))}`;
}
/** "4 pers." als het aantal personen afwijkt van het gewone aantal. */
const portiesTekst = m => (m && m.porties && m.porties !== data.porties ? m.porties + ' pers.' : '');
/** Soort, tijd en bron van een gerecht (lege stukken vallen later weg). */
function optDelen(o) {
  if (!o) return ['', '', ''];
  return [o.soort && !o.vrij ? soortNaam(o) : '', o.tijd ? o.tijd + ' min' : '', o.bronNaam ? o.bronNaam : ''];
}
async function render() {
  const days = weekDays(offset), t = today();
  $('#wk').innerHTML = `Week ${weekNr(days[0])}<small>${esc(D.date.nice(days[0], { day: 'numeric', month: 'short' }))} – ${esc(D.date.nice(days[6], { day: 'numeric', month: 'short' }))}${offset === 0 ? ' · deze week' : offset === 1 ? ' · volgende week' : ''}</small>`;
  $('#days').innerHTML = days.map((d, i) => dagRij(d, i, t)).join('');
  maakKnop(days);
  renderS5(days);
  const n = days.filter(d => { const o = optVan(data.dagen[d]); return o && (o.rid || o.url); }).length;
  $('#shop').innerHTML = `${icon('plus')}Boodschappen voor ${n ? n + ' recept' + (n === 1 ? '' : 'en') : 'deze week'}`;
  $('#shop').disabled = !n;
  $('#hint').textContent = !(window.Samen && Samen.cfg) ? 'Koppel Samen om het weekmenu met je partner te delen en de boodschappen op jullie gedeelde lijst te zetten.' : '';
  renderKook();
  const vm = optVan(data.dagen[t]);
  $('#wat-sub').textContent = vm ? 'Vanavond: ' + vm.titel : 'Drie voorstellen voor vanavond';
  for (const img of $$('img[data-foto]')) { const v = await fotos.get(img.dataset.foto); if (v) img.src = v; }
}

/** De reis waarvoor je die avond weg bent (dash-reizen), of null. De dag van thuiskomst telt niet mee: dan eet je weer thuis. */
const opReis = d => (D.get('dash-reizen', []) || []).find(r => r && r.van && d >= r.van && (d < r.tot || d === r.van)) || null;
/** Het plaatje of de emoji van een dag (+ als er niets gepland is). */
function dagPlaatje(m, o) {
  if (o && o.rid && o.heeftFoto) return `<img data-foto="${esc(o.rid)}" alt="">`;
  if (!m) return '+';
  return esc(o && o.vrij && o.emoji ? o.emoji : soortEmoji(o));
}
/** Eén dag in de week: datum, plaatje, gerecht, en (vanaf vandaag) de knop voor een ander voorstel. */
function dagRij(d, i, t) {
  const m = data.dagen[d], o = optVan(m), weg = m ? null : opReis(d);
  if (weg) return `<div class="day weg"><button class="hit" data-d="${d}" type="button"><div class="dt"><span>${DAG[i]}</span><b>${D.date.parse(d).getDate()}</b></div><div class="ph">${esc(weg.emoji || '✈️')}</div><div class="grow"><b>${esc(weg.naam)}</b><span>Jullie zijn weg</span></div></button></div>`;
  return `<div class="day${d === t ? ' today' : ''}${m ? '' : ' empty0'}"><button class="hit" data-d="${d}" type="button"><div class="dt"><span>${DAG[i]}</span><b>${D.date.parse(d).getDate()}</b></div>
      <div class="ph">${dagPlaatje(m, o)}</div>
      <div class="grow"><b>${m && o ? esc(o.titel) : 'Nog niets gepland'}</b>${m ? `<span>${sub(m, o)}</span>` : ''}</div></button>
      ${D.date.days(d) >= 0 ? `<button class="swap" data-swap="${d}" type="button" aria-label="Ander voorstel">${icon('refresh')}</button>` : ''}</div>`;
}
/** De knop Weekplan maken (za/zo: voor volgende week; weg als de hele week voorbij is). */
function maakKnop(days) {
  const leeg = days.filter(d => !data.dagen[d] && D.date.days(d) >= 0 && !opReis(d)).length;
  const bijnaOm = days.filter(d => D.date.days(d) >= 0).length <= 2;   // za/zo: dan de volgende week plannen
  $('#maak').innerHTML = `✨ ${bijnaOm ? 'Weekplan voor volgende week maken' : leeg ? `Weekplan maken (${leeg} ${leeg === 1 ? 'dag' : 'dagen'} leeg)` : 'Weekplan opnieuw maken'}`;
  $('#maak').dataset.volgende = bijnaOm ? '1' : '';
  $('#maak').hidden = days.every(d => D.date.days(d) < 0);
}
/** Schijf van Vijf van de week. */
function renderS5(days) {
  const b = P.balans(weekOpts(days));
  $('#s5').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>Schijf van Vijf · week ${weekNr(days[0])}</b><span class="muted small">${b.aantal} van 7 gepland</span></div>
    <div class="s5">${b.regels.map(r => `<span class="pill ${r.ok ? 'ok' : 'warn'}" data-regel="${r.k}">${esc(r.emoji)} ${esc(r.tekst)} ${r.ok ? '✓' : '!'}</span>`).join('')}</div>
    ${b.aantal ? `<div class="muted small" style="margin-top:8px">${b.sv5} van ${b.aantal} recepten passen volgens de bron in de Schijf van Vijf. Tik op een vakje voor uitleg.</div>` : ''}`;
}

// ---------------------------------------------------------------- context voor voorstellen
/** De voorraadkast voor de voorstellen: wat in huis is (en wat bijna over de datum gaat) telt mee. */
const kastCtx = () => window.Voorraad ? Voorraad.voorWeekmenu(Voorraad.items, today(), P.termen, Voorraad.ik().door) : [];
function ctxVoor(d) {
  const days = weekDays(Math.floor(Math.round((D.date.parse(d) - D.date.parse(weekDays(0)[0])) / 864e5) / 7));
  const i = days.indexOf(d);
  const week = weekOpts(days); week[i] = null;
  return { week, i, gebruikt: gebruikt(), aanb, kast: kastCtx(), smaak: data.smaak, doordeweeks: i < 5, snel: data.inst.snel || 0, rng: null };
}
const kiesbaar = () => pool.filter(o => data.smaak[o.id] !== -1);

// ---------------------------------------------------------------- Wat eten we?
async function watEtenWe(d) {
  d = d || today();
  const m = data.dagen[d], huidig = optVan(m);
  let n = 0;
  const lijst = () => P.voorstellen(kiesbaar().filter(o => !huidig || o.id !== huidig.id), Object.assign(ctxVoor(d), { rng: P.rngVan(Date.now() + n * 7919) }), 3);
  let vs = lijst();
  const kaart = x => `<button class="opt" type="button" data-kies="${esc(x.o.id)}"><span class="e">${soortEmoji(x.o)}</span><span class="grow"><b>${esc(x.o.titel)}</b><span class="sub">${esc([soortNaam(x.o), x.o.tijd ? x.o.tijd + ' min' : '', x.o.bronNaam].filter(Boolean).join(' · '))}</span></span>
      <span class="why">${x.waarom.slice(0, 3).map(w => `<span class="pill acc">${esc(w)}</span>`).join('')}</span></button>`;
  const titel = d === today() ? 'Wat eten we vanavond?' : 'Wat eten we op ' + D.date.nice(d, { weekday: 'long' }) + '?';
  const s = sheet(titel, `
    ${huidig ? `<div class="card acc"><div class="muted small">Op het menu</div><b style="font-size:17px">${esc(huidig.titel)}</b>
      <div class="btns" style="margin-top:8px">${huidig.id ? `<button class="btn q" type="button" data-x="recept">${icon('open')}Recept</button>` : ''}</div></div>
      <div class="muted small">Of liever iets anders:</div>` : '<div class="muted small">Gekozen op afwisseling, de Schijf van Vijf en wat er in de aanbieding is:</div>'}
    <div class="voorstel" id="vs">${vs.map(kaart).join('')}</div>
    <button class="btn wide q" type="button" data-x="ander">${icon('refresh')}Andere voorstellen</button>
    <button class="btn wide q" type="button" data-x="zoek">${icon('search')}Zelf zoeken in alle recepten</button>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]);
  s.el.addEventListener('click', e => {
    const k = e.target.closest('[data-kies]'), x = e.target.closest('[data-x]');
    if (k) s.close('kies:' + k.dataset.kies);
    if (x && x.dataset.x === 'ander') { n++; vs = lijst(); $('#vs', s.el).innerHTML = vs.map(kaart).join(''); }
    if (x && x.dataset.x === 'zoek') s.close('zoek');
    if (x && x.dataset.x === 'recept') s.close('recept');
  });
  const r = await s.done;
  if (!r.value) return;
  if (r.value === 'zoek') { naarTab('ideeen'); $('#q').focus(); return; }
  if (r.value === 'recept') return openRecept(huidig);
  const o = byId[r.value.slice(5)];
  if (!o) return;
  zet(d, o); save(); render();
  toast(`${o.titel} staat op ${d === today() ? 'vanavond' : D.date.nice(d, { weekday: 'long' })}`, 3000);
}

// ---------------------------------------------------------------- ander voorstel (🔄)
const wissels = {};
function wissel(d) {
  const m = data.dagen[d], huidig = optVan(m);
  const ctx = Object.assign(ctxVoor(d), { rng: P.rngVan(1 + (wissels[d] || 0)) });
  const vs = P.voorstellen(kiesbaar().filter(o => !huidig || o.id !== huidig.id), ctx, 6);
  if (!vs.length) return toast('Geen ander voorstel gevonden');
  const x = vs[(wissels[d] = (wissels[d] || 0) + 1) % vs.length];
  zet(d, x.o, { auto: true }); save(); render();
  toast(`${DAG[(D.date.parse(d).getDay() + 6) % 7]}: ${x.o.titel}`, 2500);
}

// ---------------------------------------------------------------- weekplan maken
async function weekplan() {
  const days = weekDays(offset);
  const open = days.map((d, i) => ({ d, i })).filter(x => D.date.days(x.d) >= 0);
  const autoN = open.filter(x => data.dagen[x.d] && data.dagen[x.d].auto).length;
  const aan = new Set(open.filter(x => !data.dagen[x.d] && !opReis(x.d)).map(x => x.i)), weg = open.filter(x => opReis(x.d));
  const s = sheet('Weekplan maken', `
    <div class="muted">De app kiest recepten van het Voedingscentrum, de Vomar, Allerhande en je eigen recepten. Met de Schijf van Vijf als leidraad (1× vis, 2× peulvruchten, hooguit 1× rood vlees), afwisselend, en waar het kan met de aanbiedingen${aanb.length ? ' van deze week' : ''}.</div>
    <div class="muted small">Welke avonden?</div>
    <div class="chips" id="pd">${open.map(x => `<button type="button" class="chip${aan.has(x.i) ? ' on' : ''}" data-i="${x.i}">${DAG[x.i]} ${D.date.parse(x.d).getDate()}${data.dagen[x.d] ? ' •' : ''}</button>`).join('')}</div>
    <div class="muted small">• staat al iets. Dat vervangt de app alleen als je die dag aanzet.${weg.length ? ` ${weg.map(x => DAG[x.i]).join(', ')} ${weg.length === 1 ? 'staat' : 'staan'} uit: dan zijn jullie op reis (${esc(opReis(weg[0].d).naam)}).` : ''}</div>
    ${!aanb.length ? `<div class="notice">Nog geen aanbiedingen van deze week. Haal ze eerst op bij Aanbiedingen, dan kiest de app daar ook op.</div>` : ''}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: '✨ Maken', value: 'ok' }]);
  s.el.addEventListener('click', e => {
    const c = e.target.closest('.chip[data-i]'); if (!c) return;   // alleen de avonden: de knoppen onderin hebben ook een data-i
    const i = +c.dataset.i; aan.has(i) ? aan.delete(i) : aan.add(i); c.classList.toggle('on', aan.has(i));
  });
  const r = await s.done;
  if (r.value !== 'ok' || !aan.size) return;
  const week = weekOpts(days);
  aan.forEach(i => { week[i] = null; });
  const vrij = [...Array(7).keys()].filter(i => !aan.has(i) && !week[i]);
  const uit = P.plan(kiesbaar(), { week, vrij, gebruikt: gebruikt(), aanb, kast: kastCtx(), smaak: data.smaak, snel: data.inst.snel || 0, seed: Date.now() });
  aan.forEach(i => { if (uit[i]) zet(days[i], uit[i], { auto: true }); });
  save(); render();
  const b = P.balans(weekOpts(days));
  toast(b.ok ? 'Weekplan klaar ✓ Past in de Schijf van Vijf' : 'Weekplan klaar. Kijk even bij de Schijf van Vijf hieronder.', 3500);
}

// ---------------------------------------------------------------- dag kiezen
async function dagSheet(d) {
  const m = data.dagen[d], huidig = optVan(m);
  const titel = D.date.nice(d, { weekday: 'long', day: 'numeric', month: 'long' });
  const tips = D.date.days(d) >= 0 ? P.voorstellen(kiesbaar().filter(o => !huidig || o.id !== huidig.id), ctxVoor(d), 3) : [];
  let gekozen = huidig && huidig.id ? huidig.id : null;
  const s = sheet(titel, `
    <input class="in" id="zoek" placeholder="Zoek een recept of typ zelf iets" value="${esc(m && !gekozen ? m.tekst || '' : '')}" autocomplete="off">
    <div class="chips">${VRIJ.map(v => `<button type="button" class="chip" data-vrij="${esc(v)}">${esc(v)}</button>`).join('')}</div>
    ${tips.length ? `<div class="muted small">Voorstellen: ${tips.map(t => `<a href="#" data-rid="${esc(t.o.id)}">${esc(t.o.titel)}</a>`).join(' · ')}</div>` : ''}
    <div class="rlist" id="rl"></div>
    ${dagVelden(m)}
    ${m ? dagVerplaats(d) + dagKnoppen(huidig, d) : ''}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }], { focus: !m });
  const zoek = $('#zoek', s.el), rl = $('#rl', s.el);
  const draw = () => {
    const q = P.N(zoek.value.trim());
    const list = (q ? pool.filter(x => P.N(x.titel + ' ' + (x.ingr || []).join(' ') + ' ' + (x.bronNaam || '')).includes(q)) : pool.filter(x => x.eigen || x.id === gekozen || data.smaak[x.id] === 1))
      .sort((a, b) => (b.id === gekozen) - (a.id === gekozen) || (b.eigen ? 1 : 0) - (a.eigen ? 1 : 0) || a.titel.localeCompare(b.titel, 'nl')).slice(0, 40);
    rl.innerHTML = list.map(x => `<button type="button" class="opt${x.id === gekozen ? ' on' : ''}" data-rid="${esc(x.id)}"><span class="e">${soortEmoji(x)}</span><span class="grow"><b>${esc(x.titel)}</b><span class="sub">${esc([x.bronNaam, x.tijd ? x.tijd + ' min' : ''].filter(Boolean).join(' · '))}</span></span></button>`).join('') ||
      `<div class="muted small">${q ? 'Geen recept gevonden: wat je typt wordt het menu.' : 'Typ om te zoeken in alle recepten.'}</div>`;
  };
  draw();
  zoek.addEventListener('input', () => { gekozen = null; draw(); });
  s.el.addEventListener('click', e => {
    const rb = e.target.closest('[data-rid]'), vb = e.target.closest('[data-vrij]'), x = e.target.closest('[data-x]');
    if (rb) { e.preventDefault(); gekozen = rb.dataset.rid; zoek.value = byId[gekozen].titel; draw(); }
    if (vb) { gekozen = null; zoek.value = vb.dataset.vrij; draw(); }
    if (x) s.close(x.dataset.x);
  });
  const res = await s.done;
  return naDagblad(d, res, huidig, gekozen, zoek.value.trim());
}
/** Personen en wie er kookt (als je met meer bent). */
function dagVelden(m) {
  const ls = leden();
  return `<div class="grid2"><label class="f">Personen<input class="in" name="porties" type="number" inputmode="numeric" min="1" value="${(m && m.porties) || data.porties}"></label>
      ${ls.length ? `<label class="f">Wie kookt<select class="in" name="kok"><option value="">–</option>${ls.map(l => `<option value="${esc(l.id)}" ${m && l.id === m.kok ? 'selected' : ''}>${esc(l.naam)}</option>`).join('')}</select></label>` : '<span></span>'}</div>`;
}
/** Wat er na het dagblad gebeurt: recept, afboeken, pakken, weghalen of bewaren. */
function naDagblad(d, res, huidig, gekozen, tekst) {
  if (res.value === 'recept') return openRecept(huidig);
  if (res.value === 'afboeken') return afboeken(d);
  if (res.value === 'pakken') return pakken(d);
  if (res.value === 'bier') { location.href = W2Brug.naarBier(huidig.titel, huidig.ingr); return; }
  if (res.value === 'weg') { delete data.dagen[d]; save(); return render(); }
  if (res.value !== 'ok') return;
  return dagBewaren(d, res.form, gekozen, tekst);
}

/** Kies voor de dag in het blad: verplaatsen of ruilen met een andere dag. */
function dagVerplaats(d) {
  const andereDagen = [...weekDays(offset), ...weekDays(offset + 1)].filter(x => x !== d && D.date.days(x) >= -1);
  return `<label class="f">Verplaatsen of ruilen met<select class="in" name="naar"><option value="">–</option>${andereDagen.map(x => `<option value="${x}">${esc(D.date.nice(x, { weekday: 'long', day: 'numeric', month: 'short' }))}${data.dagen[x] ? ' (ruilen)' : ''}</option>`).join('')}</select></label>
      `;
}

/** Knoppen onder in het dagblad (recept, afboeken, pakken, weghalen). */
function dagKnoppen(huidig, d) {
  return `<div class="btns">${huidig && huidig.id ? `<button class="btn q" data-x="recept" type="button">${icon('open')}Recept</button>` : ''}${huidig && huidig.id && D.date.days(d) <= 0 && window.Voorraad ? `<button class="btn q" data-x="afboeken" type="button">🍳 Afboeken</button>` : ''}${huidig && D.date.days(d) >= 0 && window.Voorraad ? `<button class="btn q" data-x="pakken" type="button">🧺 Ingrediënten pakken</button>` : ''}${huidig && !huidig.vrij ? '<button class="btn q" data-x="bier" type="button">🍺 Bier hierbij</button>' : ''}<button class="btn danger" data-x="weg" type="button">${icon('trash')}Weghalen</button></div>`;
}

/** Wat in het dagblad gekozen is bewaren, en eventueel verplaatsen of ruilen. */
function dagBewaren(d, form, gekozen, tekst) {
  if (!gekozen && !tekst) { delete data.dagen[d]; save(); return render(); }
  if (!gekozen) { const ex = pool.find(x => x.titel.toLowerCase() === tekst.toLowerCase()); if (ex) gekozen = ex.id; }
  const porties = Math.max(1, +form.porties || data.porties), kok = form.kok || '';
  if (gekozen) zet(d, byId[gekozen], { porties, kok });
  else data.dagen[d] = { datum: d, opt: '', recept: '', titel: '', tekst, porties, kok };
  data.porties = porties;
  const naar = form.naar;
  if (naar) { const a = data.dagen[d], b = data.dagen[naar]; data.dagen[naar] = Object.assign({}, a, { datum: naar }); if (b) data.dagen[d] = Object.assign({}, b, { datum: d }); else delete data.dagen[d]; }
  save(); render();
}

// ---------------------------------------------------------------- recept openen of ophalen
async function openRecept(o) {
  if (!o) return;
  if (o.rid && recOf(o.rid)) { location.href = '../recepten/index.html#' + o.rid; return; }
  if (!o.url) return toast('Bij dit gerecht hoort geen recept');
  const r = await receptKeuze(o);
  if (r.value === 'web') { if (!W2.openLink(o.url)) toast('Openen lukte niet'); return; }
  if (r.value !== 'get') return;
  toast('Recept ophalen…', 45000);
  const rid = await ophalen(o);
  toast('');
  if (rid) location.href = '../recepten/index.html#' + rid;
}

/** Website of ophalen (ophalen kan alleen in de app). */
function receptKeuze(o) {
  const kan = W2.page.available();
  return sheet(o.titel, `<div class="muted">Recept van ${esc(o.bronNaam || WebRecept.host(o.url))}.${kan ? ' Ophalen zet het in Recepten (ook offline te lezen, met kookmodus), en dan kunnen de ingrediënten met hoeveelheden op de boodschappenlijst.' : ''}</div>`,
    [{ label: 'Website', value: 'web', kind: 'q' }].concat(kan ? [{ label: 'Ophalen', value: 'get' }] : [])).done;
}
const nietGelukt = res => !res.status || res.status >= 400 || res.body == null;
/** Het opgehaalde recept zoals het in Recepten komt. */
function nieuwRecept(r, o, id) {
  const out = Object.assign({}, r, { id, titel: r.titel && r.titel !== 'Recept' ? r.titel : o.titel, boek: o.bronNaam || 'Van internet', bron: o.url, fav: data.smaak[o.id] === 1, added: Date.now(), heeftFoto: false });
  if (!out.personen && o.bron === 'vc') out.personen = 2;
  return out;
}
/** Recept van de website halen en bewaren in Recepten. Geeft het id, of null (met melding als stil uit staat). */
async function ophalen(o, stil) {
  const meld = (t, ms) => { if (!stil) toast(t, ms); };
  if (!W2.page.available()) { meld(W2.inApp ? 'Hiervoor is de nieuwe app-versie nodig: Instellingen › Updates.' : 'Recepten ophalen kan alleen in de app op je telefoon.', 5000); return null; }
  const res = await W2.page.get(o.url);
  if (nietGelukt(res)) { meld('Ophalen lukte niet: ' + (res.fout || 'fout ' + res.status), 4000); return null; }
  let r;
  try { r = WebRecept.parse(res.body, res.url || o.url); } catch (e) { meld(e.message, 5000); return null; }
  delete r.fotoUrl;
  const id = D.uid();
  const out = nieuwRecept(r, o, id);
  await recepten.put(id, out);
  rec = (await recepten.all()) || [];
  Object.values(data.dagen).forEach(m => { if (m.opt === o.id) m.recept = id; });
  bouwPool();
  D.set('weekmenu', data); if (deel) deel.push();
  return id;
}

// ---------------------------------------------------------------- een optie bekijken (Ideeën, widget)
async function optieSheet(id) {
  const o = byId[id];
  if (!o) return;
  const hits = P.inAanbieding(o, aanb).hits;
  const dagen = [...weekDays(0), ...weekDays(1)].filter(x => D.date.days(x) >= 0);
  const s = sheet(o.titel, `
    <div class="chips">${optiePills(o)}</div>
    ${aanbKaart(hits)}
    ${o.ingr && o.ingr.length ? `<div class="muted small">Met o.a. ${esc(o.ingr.slice(0, 8).join(', '))}</div>` : ''}
    <label class="f">Op het menu zetten<select class="in" name="dag">${dagen.map(dagOptie).join('')}</select></label>
    <div class="chips">${smaakKnoppen(o)}</div>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Op het menu', value: 'zet' }]);
  s.el.addEventListener('click', e => {
    const sm = e.target.closest('[data-sm]'), x = e.target.closest('[data-x]');
    if (sm) zetSmaak(o, +sm.dataset.sm, s.el);
    if (x) s.close('recept');
  });
  const r = await s.done;
  if (r.value === 'recept') return openRecept(o);
  if (r.value === 'zet' && r.form.dag) opMenu(o, r.form.dag);
}
/** Het gerecht op een dag zetten en die week laten zien. */
function opMenu(o, dag) {
  zet(dag, o); save();
  const nu = weekDays(0).includes(dag) ? 0 : 1;
  offset = nu; naarTab('week');
  toast(`${o.titel} op ${dag === today() ? 'vanavond' : D.date.nice(dag, { weekday: 'long' })}`, 2500);
}
/** Wat er van dit gerecht in de aanbieding is ('' = niets). */
const aanbKaart = hits => (hits.length ? `<div class="card acc"><b>🏷️ In de aanbieding</b><div class="muted small">${hits.map(h => esc(h.n) + (h.p ? ' €' + h.p.toFixed(2).replace('.', ',') : '')).join(' · ')}</div></div>` : '');
/** 👍, 👎 en het recept. */
function smaakKnoppen(o) {
  const smaak = data.smaak[o.id] || 0;
  return `<button class="chip${smaak === 1 ? ' on' : ''}" type="button" data-sm="1">👍 Lekker</button><button class="chip${smaak === -1 ? ' on' : ''}" type="button" data-sm="-1">👎 Liever niet</button>
      <button class="chip" type="button" data-x="recept">${o.rid ? '📖 Recept' : '🌐 Recept bekijken'}</button>`;
}

/** Soort, tijd, Schijf van Vijf en bron van een gerecht. */
const optiePills = o => `<span class="pill">${soortEmoji(o)} ${esc(soortNaam(o))}</span>${o.tijd ? `<span class="pill">⏱️ ${o.tijd} min</span>` : ''}${o.sv5 ? '<span class="pill ok">✓ Schijf van Vijf</span>' : ''}<span class="pill">${esc(o.bronNaam || '')}</span>`;
/** Een dag om het gerecht op te zetten (met wat er dan vervangen wordt). */
function dagOptie(x) {
  const oud = data.dagen[x] ? optVan(data.dagen[x]) : null;
  return `<option value="${x}">${esc(D.date.nice(x, { weekday: 'long', day: 'numeric', month: 'short' }))}${x === today() ? ' (vanavond)' : ''}${data.dagen[x] ? ' · vervangt ' + esc(oud ? oud.titel : '') : ''}</option>`;
}
/** 👍 of 👎 aan- of uitzetten (geldt voor jullie allebei). */
function zetSmaak(o, v, el) {
  if (data.smaak[o.id] === v) delete data.smaak[o.id]; else data.smaak[o.id] = v;
  $$('[data-sm]', el).forEach(b => b.classList.toggle('on', data.smaak[o.id] === +b.dataset.sm));
  save();
  if (v === -1 && data.smaak[o.id] === -1) toast('Komt niet meer voor in de voorstellen');
}

// ---------------------------------------------------------------- plan uit de Voorraadkast (Gerechten › Wat moet er op?, of iets uit de vriezer)
// plan = "<optie-id>@<datum>|t:<vrije tekst>@<datum>|…"
async function planVanVoorraad(s) {
  const regels = String(s || '').split('|').map(x => { const i = x.lastIndexOf('@'); return i > 0 ? { wat: x.slice(0, i), d: x.slice(i + 1) } : null; })
    .filter(x => x && /^\d{4}-\d\d-\d\d$/.test(x.d) && D.date.days(x.d) >= 0)
    .map(x => x.wat.startsWith('t:') ? { d: x.d, tekst: x.wat.slice(2).slice(0, 80) } : byId[x.wat] ? { d: x.d, o: byId[x.wat] } : null).filter(Boolean);
  if (!regels.length) return toast('Er viel niets op het menu te zetten.');
  const r = await sheet('Op het weekmenu', `<div class="muted small">Uit de Voorraadkast. Staat er al iets op die dag, dan wordt dat vervangen.</div>
    <div class="card">${regels.map(x => `<div class="row" style="padding:6px 0"><div class="grow"><b>${esc(x.o ? x.o.titel : x.tekst)}</b><span class="sub">${esc(x.d === today() ? 'vanavond' : D.date.nice(x.d, { weekday: 'long', day: 'numeric', month: 'short' }))}${data.dagen[x.d] && optVan(data.dagen[x.d]) ? ' · vervangt ' + esc(optVan(data.dagen[x.d]).titel) : ''}</span></div></div>`).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Op het menu', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  regels.forEach(x => {
    if (x.o) zet(x.d, x.o);
    else { const oud = data.dagen[x.d]; data.dagen[x.d] = { datum: x.d, opt: '', recept: '', titel: '', tekst: x.tekst, porties: (oud && oud.porties) || data.porties, kok: (oud && oud.kok) || '' }; }
  });
  save();
  offset = weekDays(0).includes(regels[0].d) ? 0 : 1;
  naarTab('week'); render();
  toast(regels.length === 1 ? 'Staat op het menu.' : `${regels.length} dagen op het menu.`);
}

// ---------------------------------------------------------------- Ideeën
const FILTERS = [
  { k: 'aanb', l: '🏷️ Aanbieding', f: o => P.inAanbieding(o, aanb).score > 0 },
  { k: 'vis', l: '🐟 Vis', f: o => o.soort.includes('vis') }, { k: 'kip', l: '🍗 Kip', f: o => o.soort.includes('kip') },
  { k: 'rood', l: '🥩 Vlees', f: o => o.soort.includes('rood') }, { k: 'peul', l: '🫘 Peulvruchten', f: o => o.soort.includes('peul') },
  { k: 'ei', l: '🥚 Ei', f: o => o.soort.includes('ei') }, { k: 'vega', l: '🌱 Vega', f: o => !o.soort.some(s => s === 'vis' || s === 'kip' || s === 'rood') },
  { k: 'snel', l: '⏱️ ≤ 30 min', f: o => o.tijd && o.tijd <= 30 }, { k: 'fav', l: '👍 Lekker', f: o => data.smaak[o.id] === 1 || o.fav },
  { k: 'sv5', l: '✓ Schijf van Vijf', f: o => o.sv5 },
  { k: 'b-vc', l: 'Voedingscentrum', f: o => o.bron === 'vc' }, { k: 'b-vo', l: 'Vomar', f: o => o.bron === 'vo' },
  { k: 'b-ah', l: 'Allerhande', f: o => o.bron === 'ah' }, { k: 'b-eigen', l: 'Eigen recepten', f: o => o.bron === 'eigen' }
];
const filt = new Set();
let product = null, toon = 60;
/** Ideeën tonen met dit aanbiedingsproduct als filter. */
function ideeenMet(it) { product = it; filt.clear(); $('#q').value = ''; naarTab('ideeen'); }
function drawFilters() {
  $('#filters').innerHTML = (product ? `<button class="chip on" type="button" data-prod="x">🏷️ ${esc(product.n)} ✕</button>` : '') +
    FILTERS.filter(f => f.k !== 'aanb' || aanb.length).map(f => `<button class="chip${filt.has(f.k) ? ' on' : ''}" type="button" data-f="${f.k}">${esc(f.l)}</button>`).join('');
}
function drawIdeeen() {
  const q = P.N($('#q').value.trim());
  const ctx = ctxVoor(today());
  let list = pool.filter(o => data.smaak[o.id] !== -1 || filt.has('fav'));
  if (q) list = list.filter(o => P.N(o.titel + ' ' + (o.ingr || []).join(' ') + ' ' + (o.bronNaam || '')).includes(q));
  const bronF = FILTERS.filter(f => f.k.startsWith('b-') && filt.has(f.k));
  const andereF = FILTERS.filter(f => !f.k.startsWith('b-') && filt.has(f.k));
  if (bronF.length) list = list.filter(o => bronF.some(f => f.f(o)));
  andereF.forEach(f => { list = list.filter(f.f); });
  if (product) list = list.filter(o => product.termen.some(t => o.termen.includes(t)));
  const sc = new Map(list.map(o => [o, P.inAanbieding(o, aanb)]));
  list.sort((a, b) => (q ? 0 : sc.get(b).score - sc.get(a).score) || (data.smaak[b.id] === 1) - (data.smaak[a.id] === 1) || (b.sv5 - a.sv5) || a.titel.localeCompare(b.titel, 'nl'));
  $('#q-n').textContent = `${list.length} ${list.length === 1 ? 'recept' : 'recepten'}${q || filt.size || product ? '' : ' om uit te kiezen'}`;
  $('#opties').innerHTML = list.slice(0, toon).map(o => {
    const h = sc.get(o).hits;
    return `<button class="opt" type="button" data-o="${esc(o.id)}"><span class="e">${soortEmoji(o)}</span><span class="grow"><b>${data.smaak[o.id] === 1 ? '👍 ' : ''}${esc(o.titel)}</b><span class="sub">${h.length ? `<span class="tag">🏷️ ${esc(h.slice(0, 2).map(x => x.n).join(', '))}</span> · ` : ''}${esc([o.bronNaam, o.tijd ? o.tijd + ' min' : '', o.sv5 ? '✓ Schijf van Vijf' : ''].filter(Boolean).join(' · '))}</span></span></button>`;
  }).join('') || '<div class="muted">Niets gevonden. Probeer een ander woord of zet een filter uit.</div>';
  $('#meer').hidden = list.length <= toon;
  void ctx;
}

// ---------------------------------------------------------------- boodschappen voor de week
/** Recepten van de dagen (alleen dagen met een recept of website). */
const receptDagen = days => days.map(d => ({ d, m: data.dagen[d], o: optVan(data.dagen[d]) })).filter(x => x.o && (x.o.rid || x.o.url));
/** Samen staat nog niet aan: daarheen sturen. */
async function eerstSamen() {
  const r = await sheet('Boodschappenlijst', `<div class="muted">De boodschappenlijst staat in <b style="color:var(--text)">Samen</b>. Zet Samen eerst aan (ook als je hem alleen voor jezelf gebruikt).</div>`, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar Samen', value: 'go' }]).done;
  if (r.value === 'go') location.href = '../samen/index.html';
}
/** Recepten die nog niet in Recepten staan eerst ophalen (dan komen de hoeveelheden mee). Geeft wat niet lukte. */
async function haalOntbrekend(opts) {
  const nodig = opts.filter(x => !(x.o.rid && recOf(x.o.rid)));
  if (!nodig.length || !W2.page.available()) return nodig.map(x => x.o);
  const mislukt = [];
  for (let i = 0; i < nodig.length; i++) {
    toast(`Recept ${i + 1} van ${nodig.length} ophalen: ${nodig[i].o.titel}`, 45000);
    const rid = await ophalen(nodig[i].o, true);
    if (!rid) mislukt.push(nodig[i].o);
  }
  toast('');
  return mislukt;
}
/** Alle ingrediënten: uit Recepten met hoeveelheden (naar personen), anders alleen de hoofdingrediënten. */
function ruweIngr(opts) {
  const ruw = [];
  opts.forEach(({ m, o }) => {
    const r = o.rid && recOf(o.rid);
    if (r) { const f = r.personen && m.porties ? m.porties / r.personen : 1; (r.ingr || []).forEach(x => { const t = B.fromRecipe(B.scaleText(x, f)); if (t) ruw.push(t); }); }
    else (o.ingr || []).forEach(x => ruw.push(x));   // alleen de hoofdingrediënten (zonder hoeveelheid)
  });
  return ruw;
}
/** Eén regel: in de aanbieding (a) en al in de voorraadkast (h). */
const boodschapRegel = (t, i) => ({ i, t, a: aanb.length ? P.inAanbieding({ termen: P.termen(t) }, aanb).hits[0] : null, h: window.Voorraad ? Voorraad.zoek(B.parseQty(t).tekst, { zonderBier: true }) : null });
const VINKJE = () => icon('check', 'width="16" height="16" stroke-width="3"');
/** Een regel in het boodschappenblad, aan of uit. */
function pickRij(x, aan) {
  return `<div class="check pick${aan ? ' on' : ''}" data-pi="${x.i}"><span class="box">${aan ? VINKJE() : ''}</span><span class="t">${esc(x.t)}${x.a ? ` <span class="tag">🏷️${x.a.p ? ' €' + x.a.p.toFixed(2).replace('.', ',') : ''}</span>` : ''}${x.h ? ` <em class="inh">🏠 ${esc(x.h.naam)}${x.h.aantal > 1 ? ' ×' + x.h.aantal : ''}</em>` : ''}</span></div>`;
}
const misluktTekst = mislukt => (mislukt.length ? `<div class="notice">Van ${mislukt.map(o => esc(o.titel)).join(', ')} staan alleen de hoofdingrediënten erbij, zonder hoeveelheden${W2.page.available() ? ' (het recept ophalen lukte niet)' : ' (recepten ophalen kan in de app)'}.</div>` : '');
const lijstKeuze = lists => (lists.length > 1 ? `<label class="f">Lijst<select class="in" name="lijst">${lists.map(l => `<option value="${esc(l.id)}">${esc((l.emoji || '') + ' ' + l.naam)}</option>`).join('')}</select></label>` : '');
async function boodschappen() {
  const days = weekDays(offset).filter(d => D.date.days(d) >= 0 || offset > 0);
  let opts = receptDagen(days);
  if (!opts.length) return toast('Er staan deze week (vanaf vandaag) geen recepten op het menu.');
  const S = window.Samen;
  if (!S || !S.cfg) { await eerstSamen(); return; }
  const lists = B.lists();
  if (!lists.length) return toast('Er is nog geen boodschappenlijst in Samen. Maak er daar een.');
  const mislukt = await haalOntbrekend(opts);
  opts = receptDagen(days);
  const lines = B.combine(ruweIngr(opts)).map(boodschapRegel);
  // Wat al in de voorraadkast staat, staat uit (aanzetten kan altijd).
  const pick = new Set(lines.filter(x => !B.isStaple(x.t) && !x.h).map(x => x.i));
  const nHuis = lines.filter(x => x.h).length;
  const sh = sheet('Boodschappen voor het weekmenu', `
    <div class="muted small">${opts.map(x => esc(x.o.titel)).join(' · ')}</div>
    ${misluktTekst(mislukt)}
    ${lijstKeuze(lists)}
    <div class="card ing">${lines.map(x => pickRij(x, pick.has(x.i))).join('')}</div>
    <div class="muted small">Zelfde ingrediënten uit verschillende recepten zijn opgeteld. Zout, peper en olie staan uit. 🏷️ = in de aanbieding bij de Vomar.${nHuis ? ' 🏠 = staat al in de voorraadkast, dus uit.' : ''}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Erop zetten', value: 'ok' }]);
  sh.el.addEventListener('click', e => {
    const c = e.target.closest('[data-pi]'); if (!c) return;
    const i = +c.dataset.pi, on = !pick.has(i);
    on ? pick.add(i) : pick.delete(i);
    c.classList.toggle('on', on);
    c.querySelector('.box').innerHTML = on ? VINKJE() : '';
  });
  const res = await sh.done;
  if (res.value === 'ok') await zetOpLijst(S, lists.find(l => l.id === res.form.lijst) || lists[0], lines.filter(x => pick.has(x.i)).map(x => x.t));
}
/** De aangevinkte regels op de gekozen lijst in Samen. */
async function zetOpLijst(S, L, regels) {
  try { await S.start(); } catch (e) { stilFout(e, 'verbinding'); }
  const out = B.addLines(L.id, regels, 'Weekmenu');
  toast(out.added ? `${out.added} dingen op ${(L.emoji || '') + ' ' + L.naam}${out.dup ? ` (${out.dup} stond${out.dup === 1 ? '' : 'en'} er al op)` : ''}` : 'Alles stond er al op.', 3500);
}

// ---------------------------------------------------------------- instellingen
async function instellingen() {
  const r = await sheet('Weekmenu', `
    <label class="f">Standaard aantal personen<input class="in" name="porties" type="number" inputmode="numeric" min="1" value="${data.porties}"></label>
    <label class="f">Doordeweeks hooguit<select class="in" name="snel">${[[0, 'geen grens'], [30, '30 minuten'], [45, '45 minuten'], [60, '1 uur']].map(([v, l]) => `<option value="${v}" ${+data.inst.snel === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <div class="muted small">${Object.values(data.smaak).filter(v => v === -1).length} recepten op "liever niet" en ${Object.values(data.smaak).filter(v => v === 1).length} op "lekker". Die gelden voor jullie allebei.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  data.porties = Math.max(1, +r.form.porties || 2);
  data.inst.snel = +r.form.snel || 0;
  save(); render();
}

// ---------------------------------------------------------------- doorgeven aan de widget en het overzicht
function publish() {
  W2.publish('weekmenu', weekDays(0).map(d => { const o = optVan(data.dagen[d]); return o ? { datum: d, titel: o.titel } : null; }).filter(Boolean));
  try {
    const rijen = [], t = today();
    rijen.push({ k: 'kop', t: 'Komende dagen' });
    weekDays(0).concat(weekDays(1)).filter(d => D.date.days(d) >= 0).slice(0, 7).forEach(d => {
      const o = optVan(data.dagen[d]), i = (D.date.parse(d).getDay() + 6) % 7;
      rijen.push({ k: 'dag', t: o ? o.titel : 'Nog niets gepland', s: (d === t ? 'Vanavond' : DAG[i] + ' ' + D.date.parse(d).getDate()) + (o && o.soort && !o.vrij ? ' · ' + soortEmoji(o) + ' ' + soortNaam(o) : ''), o: 'dag=' + d, nu: d === t });
    });
    const ctx = Object.assign(ctxVoor(t), { rng: P.rngVan(+t.replace(/-/g, '')) });
    const vs = P.voorstellen(kiesbaar(), ctx, 40);
    const metAanb = vs.filter(x => x.aanb && x.aanb.length).slice(0, 12);
    if (metAanb.length) {
      rijen.push({ k: 'kop', t: '🏷️ Met aanbiedingen' });
      metAanb.forEach(x => rijen.push({ k: 'optie', t: x.o.titel, s: soortEmoji(x.o) + ' ' + x.aanb.slice(0, 2).map(h => h.n).join(', '), o: 'optie=' + x.o.id }));
    }
    rijen.push({ k: 'kop', t: '💡 Ideeën voor vanavond' });
    vs.filter(x => !metAanb.includes(x)).slice(0, 30).forEach(x => rijen.push({ k: 'optie', t: x.o.titel, s: [soortEmoji(x.o) + ' ' + soortNaam(x.o), x.o.tijd ? x.o.tijd + ' min' : '', x.o.bronNaam].filter(Boolean).join(' · '), o: 'optie=' + x.o.id }));
    const vm = optVan(data.dagen[t]);
    W2.publish('weekmenu-opties', { datum: t, vanavond: vm ? vm.titel : '', rijen });
  } catch (e) { console.error('widget', e); }
}

// ---------------------------------------------------------------- tabs en knoppen
function naarTab(k) {
  tab = k;
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
  $('#t-week').hidden = k !== 'week'; $('#t-ideeen').hidden = k !== 'ideeen'; $('#t-aanb').hidden = k !== 'aanb';
  if (k === 'week') render();
  if (k === 'ideeen') { toon = 60; drawFilters(); drawIdeeen(); }
  if (k === 'aanb') drawAanb();
  window.scrollTo(0, 0);
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) naarTab(b.dataset.tab); });
$('#days').addEventListener('click', e => {
  const sw = e.target.closest('[data-swap]'); if (sw) return wissel(sw.dataset.swap);
  const b = e.target.closest('[data-d]'); if (b) dagSheet(b.dataset.d);
});
$('#s5').addEventListener('click', e => {
  const p = e.target.closest('[data-regel]'); if (!p) return;
  const r = P.balans(weekOpts(weekDays(offset))).regels.find(x => x.k === p.dataset.regel);
  sheet(r.emoji + ' ' + r.tekst, `<div>${esc(r.uitleg)}</div><div class="muted small">Bron: Schijf van Vijf van het Voedingscentrum (2026), aanbevolen hoeveelheden per week voor volwassenen.</div>`, [{ label: 'OK', value: null }]);
});
$('#prev').onclick = () => { offset--; render(); };
$('#next').onclick = () => { offset++; render(); };
$('#shop').onclick = boodschappen;
$('#maak').onclick = () => { if ($('#maak').dataset.volgende) { offset++; render(); } weekplan(); };
$('#wat').onclick = () => watEtenWe();
$('#inst').onclick = instellingen;
$('#q').addEventListener('input', () => { toon = 60; drawIdeeen(); });
$('#filters').addEventListener('click', e => {
  if (e.target.closest('[data-prod]')) { product = null; drawFilters(); return drawIdeeen(); }
  const c = e.target.closest('[data-f]'); if (!c) return;
  filt.has(c.dataset.f) ? filt.delete(c.dataset.f) : filt.add(c.dataset.f);
  toon = 60; drawFilters(); drawIdeeen();
});
$('#opties').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) optieSheet(b.dataset.o); });
$('#meer').onclick = () => { toon += 60; drawIdeeen(); };
$('#a-ververs').onclick = () => haalAanb(false);
$('#a-zelf').onclick = zelfAanb;
$('#kook').addEventListener('click', e => { const b = e.target.closest('[data-afb]'); if (b) afboeken(b.dataset.afb); });
window.UIback = () => { if (tab !== 'week') { naarTab('week'); return true; } return false; };

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return;
  history.replaceState(null, '', location.pathname);
  const vast = VASTE_ROUTES.get(h);
  if (vast) vast(h);
  else routeMetWaarde(h);
}
/** Adressen zonder waarde (#volgende, #wat, …). */
const VASTE_ROUTES = new Map([
  ['volgende', () => { offset = 1; render(); }],
  ['wat', () => watEtenWe()],
  ['afboeken', () => { const t = window.Voorraad ? Voorraad.teAfboeken(data.dagen, today(), new Date().getHours()) : []; if (t.length) afboeken(t[t.length - 1]); else toast('Er is niets meer af te boeken.'); }],
  ['zoek', () => { naarTab('ideeen'); setTimeout(() => $('#q').focus(), 50); }],
  ['ideeen', h => naarTab(h)], ['aanb', h => naarTab(h)]
]);
/** #optie=…, #plan=… en #dag=…. */
function routeMetWaarde(h) {
  if (h.startsWith('optie=')) optieSheet(h.slice(6));
  else if (h.startsWith('plan=')) planVanVoorraad(h.slice(5));
  else if (h.startsWith('dag=')) { const d = h.slice(4); if (data.dagen[d]) dagSheet(d); else watEtenWe(d); }
}
window.addEventListener('hashchange', route);

(async () => {
  try { rec = (await recepten.all()) || []; } catch (e) { rec = []; }
  // Oude menu's (alleen recept-id) krijgen een optie-id.
  Object.values(data.dagen).forEach(m => { if (m && m.recept && !m.opt) m.opt = ''; });
  bouwPool();
  koppelDeel();
  if (window.Voorraad) Voorraad.koppel(() => { if (tab === 'week') renderKook(); });
  publish();
  render();
  route();
  const poging = D.get('weekmenu-aanb-poging', 0) || 0;
  if (W2.page.available() && !aanbGeldig() && Date.now() - poging > 6 * 3600e3) haalAanb(true);
})();
