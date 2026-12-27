// bier: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global aromaRegels, izOordeel, izZoekKnop, renderInzicht, beheerInstellen, bewerkBier, bierErbij, drink, feedback, gerechtFoto, isBeheerder, receptLink,
   leerGerecht, opLijst, profielSheet, publiceer, renderBeheer, renderKaart, renderKast, renderScoring,
   scoringGewijzigd, stelBierVoor, stuurOordeel, verstuurBesluiten -- namen uit de andere scripts van deze pagina */
/* exported besluitBezig, HEX, KENM, mijnSleutel, pickFoto */
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, S = BierScore, BD = BierData, BB = BierBeheer, BC = BierClaude;
const TESSA = BB.BEHEER.naam;
// Kennis van Tessa (ondertekende besluiten uit Firebase /b/k). Telt altijd, ook als je zelf niet meedoet met delen.
let kennisNu = BB.kennis([]);
async function laadKennis(raw) {
  const k = BB.kennis(await BB.geldig(raw && raw.k, BB.BEHEER.sleutel));
  BB.bibliotheek(BD, k);
  kennisNu = k;
  data.kast = kastUitVoorraad();
}
/** Scoring: die van Tessa is de standaard, jullie eigen aanpassingen gaan daaroverheen (alleen voor jullie). */
function mengInst(a, b) {
  a = a || {}; b = b || {};
  const o = {};
  ['max', 'zeshoek', 'drempel', 'ko', 'bruggen', 'botsingen'].forEach(k => { if (a[k] || b[k]) o[k] = Object.assign({}, a[k] || {}, b[k] || {}); });
  return o;
}
const instNu = () => mengInst(kennisNu.scoring, data.inst);
$('#back').innerHTML = icon('back');
$('#inst').innerHTML = icon('gear');
$('#kast-plus').innerHTML = icon('plus') + 'Bier toevoegen';
D.recent('bier');

// ---------------------------------------------------------------- opslag
// Gedeeld via Samen: bewaarde bierkaarten (c:), instellingen van de scoring (inst), wat je dronk (l:),
// aangepaste smaakprofielen van gerechten (g:) en je 👍/👎 bij een bier en gerecht (e:).
// De bieren in huis staan sinds november 2026 in de Voorraadkast (voorraad/kast.js, soort 'voorraad', cat 'bier');
// data.kast is daar een kopie van in de vorm die Bierkeuze gewend is. Oude voorraad (k:) verhuist vanzelf.
// Alleen op dit apparaat: het gerecht en de bierkaart van nu.
let data = Object.assign({ kast: [], kaarten: [], inst: {}, log: [], geleerd: {}, ervaring: {} }, D.get('bier', null) || {});
const VK = window.Voorraad;
/** Bieren uit de Voorraadkast → {id, naam, stijl, bierId, profiel, aantal}. */
const kastUitVoorraad = () => VK.items.filter(it => it.cat === 'bier' && (it.aantal || 0) > 0).map(it => {
  const k = bierVanItem(it);
  return tessaProfiel(k, k);
});
function bierVanItem(it) {
  const b = it.bier || {};
  return Object.assign({ id: it.id, naam: it.naam, aantal: it.aantal || 0 },
    { stijl: b.stijl || '', profiel: b.profiel || null }, b.bierId ? { bierId: b.bierId } : {}, b.eigen ? { eigen: true } : {});
}
/** Profiel van Tessa gaat voor, behalve als je het bier zelf aanpaste (b = het bier zoals het binnenkwam, k = de kopie). */
function tessaProfiel(k, b) {
  const t = !b.eigen && BB.bierVanTessa(kennisNu, b);
  if (t) { k.profiel = S.bierP(t.profiel); if (BD.STIJL[t.stijl]) k.stijl = t.stijl; k.tessa = true; }
  return k;
}
/** data.kast terug naar de Voorraadkast (nieuw, gewijzigd, weg). Bewaart alleen als er iets veranderde. */
function kastNaarVoorraad() {
  const ids = new Set(data.kast.map(k => k.id));
  let anders = false;
  const items = VK.items.filter(it => { const blijf = it.cat !== 'bier' || ids.has(it.id); if (!blijf) anders = true; return blijf; }).map(it => Object.assign({}, it));
  for (const k of data.kast) if (bierNaarItem(items, k)) anders = true;
  if (anders) VK.bewaar(items.filter(it => it.cat !== 'bier' || it.aantal > 0));
}
function bierDeel(k) {
  const bier = { stijl: k.stijl || '', profiel: k.profiel || null }; if (k.bierId) bier.bierId = k.bierId; if (k.eigen) bier.eigen = true;
  return bier;
}
/** Eén bier uit data.kast in de lijst van de Voorraadkast zetten (nieuw of bijgewerkt); true als er iets veranderde. */
function bierNaarItem(items, k) {
  const bier = bierDeel(k);
  const it = items.find(x => x.id === k.id);
  if (!it) { items.push({ id: k.id, naam: k.naam, cat: 'bier', plek: 'drank', aantal: k.aantal || 0, bier, t: Date.now(), door: VK.door() }); return true; }
  const nu = { naam: k.naam, aantal: k.aantal || 0, bier };
  if (JSON.stringify([it.naam, it.aantal, it.bier || null]) === JSON.stringify([nu.naam, nu.aantal, bier])) return false;
  Object.assign(it, nu, { t: Date.now(), door: VK.door() });
  return true;
}
const verhuis = oud => VK.verhuisBier(oud);   // oude voorraad (k:) → Voorraadkast; de eigen kopie verhuist al bij het laden van kast.js
data.kast = kastUitVoorraad();
let nu = Object.assign({ tekst: '', p: null, naam: '', zeker: false, eigen: false, kaart: { naam: '', bieren: [], rest: [] } }, D.get('bier-nu', null) || {});
let tab = 'thuis', vorigeTab = 'thuis';
const cfg = () => S.config(instNu());
const save = () => { data.log = data.log.slice(-60); kastNaarVoorraad(); D.set('bier', Object.assign({}, data, { kast: [] })); if (deel) deel.push(); };
const saveNu = () => D.set('bier-nu', nu);
/** Het gerecht van nu voor je ervaring (👍/👎): sleutel van de tekst en de soort gerecht. */
const ctx = () => ({ sleutel: S.gerechtSleutel(nu.tekst || nu.naam), basis: nu.basis || '' });
const kies = (kand, modus) => S.kies(kand, nu.p, instNu(), modus === 'thuis' ? 'thuis' : 'restaurant', BD.STIJLEN, { ervaring: data.ervaring, gerecht: ctx(), iedereen: ied() });

// ---------------------------------------------------------------- leren van iedereen (anoniem, Firebase /b)
// Jouw aanpassingen van een gerecht en je 👍/👎 gaan zonder naam naar de database; de app haalt die van alle gebruikers op
// en rekent ermee: per gerecht, per soort gerecht en per bier. Uit te zetten via het tandwiel › Leren van iedereen.
const DB = String(window.W2_SAMEN_URL || 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app').replace(/\/+$/, '');
const APPARAAT = D.get('bier-apparaat', '') || (() => {
  const a = crypto.getRandomValues(new Uint8Array(16));
  const id = Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  D.set('bier-apparaat', id); return id;
})();
const meedoen = () => D.get('bier-iedereen-aan', true) !== false;
let iedereen = S.iedereenUit((D.get('bier-iedereen', null) || {}).raw, APPARAAT);
const ied = () => BB.voorScoring(meedoen() ? iedereen : null, kennisNu);
async function haalIedereen(nu2) {
  if (navigator.onLine === false) return false;
  const was = D.get('bier-iedereen', null) || {};
  if (!nu2 && Date.now() - (was.t || 0) < 30 * 60000) return false;
  try {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 10000);
    const r = await fetch(DB + '/b.json', { signal: ac.signal }); clearTimeout(to);
    if (!r.ok) return false;
    const raw = await r.json();
    D.set('bier-iedereen', { t: Date.now(), raw });
    iedereen = S.iedereenUit(raw, APPARAAT);
    await laadKennis(raw);
    render();
    return true;
  } catch (e) { return false; }
}
/** Eigen bijdrage sturen (body) of weghalen (null). Gaat via een wachtrij, zodat het zonder internet later alsnog gaat. */
function stuurIedereen(soort, item, body) {
  if (!meedoen() || !item) return;
  const w = D.get('bier-iedereen-wacht', {}) || {}, mijn = D.get('bier-iedereen-mijn', {}) || {};
  w[soort + '/' + item] = body;
  if (body) mijn[soort + '/' + item] = 1; else delete mijn[soort + '/' + item];
  D.set('bier-iedereen-wacht', w); D.set('bier-iedereen-mijn', mijn);
  verstuurIedereen();
}
/** Waar een bijdrage staat: s (scoring) per telefoon, n (notities) per telefoon en id, de rest per onderwerp en telefoon. */
function urlVoor(pad) {
  const i = pad.indexOf('/'), soort = i < 0 ? pad : pad.slice(0, i), item = i < 0 ? '' : pad.slice(i + 1);
  return soort === 's' ? `${DB}/b/s/${APPARAAT}.json` : soort === 'n' ? `${DB}/b/n/${APPARAAT}/${item}.json` : `${DB}/b/${soort}/${item}/${APPARAAT}.json`;
}
let bezig = false;
async function verstuurIedereen() {
  if (bezig || navigator.onLine === false) return;
  bezig = true;
  try {
    const w = D.get('bier-iedereen-wacht', {}) || {};
    for (const [pad, body] of Object.entries(w)) {
      if (!(await verstuurEen(pad, body))) break;
    }
  } finally { bezig = false; }
}
/** Eén bijdrage versturen; false als er geen verbinding is (dan stoppen). */
async function verstuurEen(pad, body) {
  const url = urlVoor(pad);
  let ok = false;
  try {
    const r = await fetch(url, body ? { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, body, { t: { '.sv': 'timestamp' } })) } : { method: 'DELETE' });
    ok = r.ok || r.status === 401;   // 401: database-regels voor /b nog niet geplakt of ongeldig; niet eindeloos opnieuw
  } catch (e) { return false; }
  if (ok) uitWachtrij(pad, body);
  return true;
}
/** Verstuurd: uit de wachtrij, tenzij er intussen iets nieuws voor dezelfde plek klaarstaat. */
function uitWachtrij(pad, body) {
  const n = D.get('bier-iedereen-wacht', {}) || {};
  if (n[pad] === body || JSON.stringify(n[pad]) === JSON.stringify(body)) { delete n[pad]; D.set('bier-iedereen-wacht', n); }
}
async function stopMetIedereen() {
  // Uitzetten: al je eigen bijdragen weer weghalen.
  const mijn = D.get('bier-iedereen-mijn', {}) || {}, w = {};
  Object.keys(mijn).forEach(k => { w[k] = null; });
  D.set('bier-iedereen-wacht', w); D.set('bier-iedereen-mijn', {});
  D.set('bier-iedereen-aan', true); await verstuurIedereen(); D.set('bier-iedereen-aan', false);
}
addEventListener('online', () => { verstuurIedereen(); haalIedereen(); });

let deel = null;
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'bier',
    lees: async () => Object.fromEntries([
      ...data.kaarten.map(c => ['c:' + c.id, c]),
      ...data.log.map(l => ['l:' + l.id, l]), ['inst', Object.assign({ id: 'inst' }, data.inst)],
      ...Object.values(data.geleerd).map(g => ['g:' + g.id, g]), ...Object.values(data.ervaring).map(x => ['e:' + x.id, x])
    ]),
    schrijf: async map => {
      const pick = pre => Object.entries(map).filter(([k]) => k.startsWith(pre)).map(([, v]) => JSON.parse(JSON.stringify(v)));
      // Oude voorraad (k:) van een telefoon die nog niet bijgewerkt is: naar de Voorraadkast (en hier niet meer gedeeld).
      if (verhuis(pick('k:'))) data.kast = kastUitVoorraad();
      data.kaarten = pick('c:');
      data.log = pick('l:').sort((a, b) => (a.t || 0) - (b.t || 0));
      data.geleerd = Object.fromEntries(pick('g:').map(g => [g.id, g]));
      data.ervaring = Object.fromEntries(pick('e:').map(x => [x.id, x]));
      const ins = map.inst ? JSON.parse(JSON.stringify(map.inst)) : {}; delete ins.id; data.inst = ins;
      D.set('bier', Object.assign({}, data, { kast: [] }));
      render();
    }
  });
  W2Deel.badge();
  // Bieren die de ander in de Voorraadkast zette of dronk
  VK.koppel(() => { data.kast = kastUitVoorraad(); render(); });
}

// ---------------------------------------------------------------- hulpjes
const komma = v => String(Math.round(v * 10) / 10).replace('.', ',');
const stijlNaam = id => (BD.STIJL[id] || {}).naam || 'Eigen bier';
const sub = b => [stijlNaam(b.stijl), b.profiel ? komma(b.profiel.abv) + '%' : ''].filter(Boolean).join(' · ');
const smaakChips = p => S.SMAKEN.map(s => `<span class="sm${p[s] ? '' : ' leeg'}"><i style="background:${esc(S.SMAAK[s].kleur)}"></i>${S.SMAAK[s].naam} ${p[s]}</span>`).join('');

function pickFoto(camera) {
  return new Promise(res => {
    const inp = $('#file');
    inp.value = '';
    if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
    inp.onchange = async () => {
      const f = inp.files[0];
      if (!f) return res(null);
      try {
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(f));
        const sc = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas');
        c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', .9));
      } catch (e) { toast('Deze foto kon niet gelezen worden.'); res(null); }
    };
    inp.click();
  });
}

// ---------------------------------------------------------------- tabbladen
function toon(t) {
  if (t === 'beheer' && !isBeheerder()) t = 'score';
  if (t !== 'score' && t !== 'beheer') vorigeTab = t;
  tab = t;
  ['thuis', 'rest', 'kast', 'inzicht', 'score', 'beheer'].forEach(x => { $('#t-' + x).hidden = x !== t; });
  $('#tabs').hidden = t === 'score' || t === 'beheer';
  $$('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#titel').textContent = t === 'score' ? 'Scoring' : t === 'beheer' ? 'Beheer' : 'Bierkeuze';
  history.replaceState(null, '', '#' + t);
  render();
  if (t === 'beheer' || t === 'score') haalIedereen(t === 'beheer');
  window.scrollTo(0, 0);
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) toon(b.dataset.tab); });
$('#inst').onclick = () => toon(tab === 'score' ? vorigeTab : 'score');
window.UIback = () => { if (tab === 'beheer') { toon('score'); return true; } if (tab === 'score') { toon(vorigeTab); return true; } return false; };

function render() {
  if (tab === 'thuis') { renderGerecht($('#g-thuis')); renderUitslag('thuis'); }
  else if (tab === 'rest') { renderKaart(); renderGerecht($('#g-rest')); renderUitslag('rest'); }
  else if (tab === 'kast') renderKast();
  else if (tab === 'beheer') renderBeheer();
  else if (tab === 'inzicht') renderInzicht();
  else renderScoring();
}

// ---------------------------------------------------------------- gerecht
$('#gerechten').innerHTML = BD.GERECHTEN.map(g => `<option value="${esc(g.naam)}">`).join('');

function zetGerecht(tekst, ing) {
  tekst = String(tekst || '').trim();
  if (!tekst) return;
  ing = String(ing || '').trim();
  // Van een recept-link: de naam eerst; niet herkend, dan helpen de ingrediënten (room, citroen, chili …) mee.
  const r = ing ? S.gerechtMetIngredienten(tekst, ing, BD.GERECHTEN) : S.gerechtUitTekst(tekst, BD.GERECHTEN);
  const m = S.metGeleerd(data.geleerd, tekst, r, ied());
  Object.assign(nu, { tekst, p: m.p, naam: r.naam, zeker: r.zeker || m.bron === 'zelf', gevonden: r.gevonden, eigen: false,
    basis: m.basis || r.gevonden[0] || '', bron: m.bron, bronN: m.n, bronWat: m.wat, bronMensen: m.mensen || 0, bronZelf: m.zelf || 0, bronTessa: !!m.tessa });
  smaakAroma(m.bron === 'zelf' ? '' : tekst, ing);
  nu.ing = ing.slice(0, 1200); nu.ingVan = tekst;
  saveNu();
  render();
  if (!r.zeker) aanpassenGerecht();
  else setTimeout(naarAdvies, 80);
}

/** Aroma's uit de Smaakmatrix (ingrediënten in de tekst): vanzelf aan als kenmerk, als chip uit te zetten. */
function smaakAroma(tekst, ing) {
  const gevonden = window.SmaakData ? S.aromaUitSmaak(tekst + (ing ? ' ' + ing : ''), SmaakData.ING) : [];
  nu.smaakAlle = gevonden.map(a => ({ id: a.id, door: a.door }));   // ook wat de tekst zelf al gaf (citroen → citrus), voor "Beter bier om te kopen"
  nu.smaakAroma = gevonden.filter(a => !nu.p.ken.includes(a.id)).map(a => ({ id: a.id, door: a.door, aan: true }));
  nu.p.ken = nu.p.ken.concat(nu.smaakAroma.map(a => a.id));
  nu.smaakTekst = nu.tekst;
}
/** De aroma's uit de Smaakmatrix die bij het huidige gerecht horen (leeg na zelf aanpassen). */
const smaakAromaNu = () => nu.p && nu.smaakTekst === nu.tekst && !nu.eigen && nu.smaakAroma || [];
function smaakAromaChips() {
  const l = smaakAromaNu();
  if (!l.length) return '';
  return `<div class="muted small" style="margin-top:8px">Aroma uit de Smaakmatrix (tik om uit of aan te zetten)</div>
    <div class="chips" style="margin-top:4px">${l.map(a => `<button type="button" class="chip${a.aan ? ' on' : ''}" data-act="sa" data-k="${esc(a.id)}">${esc(S.kenNaam(a.id))} <small>(${esc(a.door.join(', ').toLowerCase())})</small></button>`).join('')}</div>`;
}
/** Chip van een aroma uit de Smaakmatrix aan- of uitzetten. */
function wisselSmaakAroma(id) {
  const x = (nu.smaakAroma || []).find(y => y.id === id); if (!x) return;
  x.aan = !x.aan;
  nu.p.ken = x.aan ? [...new Set(nu.p.ken.concat(x.id))] : nu.p.ken.filter(k => k !== x.id);
  saveNu(); render();
}

/** Vanuit Uit eten: de bewaarde bierkaart van dit restaurant klaarzetten, anders een lege met de naam erop. */
function kaartVan(naam) {
  const gelijk = c => S.norm(c.naam || '') === S.norm(naam);
  if (gelijk(nu.kaart)) return;
  const c = data.kaarten.find(gelijk);
  nu.kaart = c ? { naam: c.naam, bieren: JSON.parse(JSON.stringify(c.bieren || [])), rest: [] } : { naam, bieren: [], rest: [] };
  saveNu();
}

function renderGerecht(host) {
  const p = nu.p;
  host.innerHTML = `
    <div class="gq"><input class="in" id="gq-${esc(host.id)}" list="gerechten" placeholder="Wat eet je? Bv. spareribs met BBQ-saus" value="${esc(nu.tekst)}" enterkeyhint="go" autocomplete="off"><button class="btn q" type="button" data-act="link" aria-label="Recept-link plakken">🔗</button><button class="btn q" type="button" data-act="foto" aria-label="Foto van je gerecht">${icon('camera')}</button><button class="btn" type="button" data-act="zoek">${icon('search')}</button></div>
    ${p ? gerechtProfiel(host, p)
    : `<div class="muted small" style="margin-top:10px">Typ wat je eet (of gaat bestellen). De app zoekt het smaakprofiel erbij; dat kun je daarna aanpassen.</div>`}`;
  const inp = $('input', host);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); zetGerecht(inp.value); } });
  inp.addEventListener('change', () => { if (BD.GERECHTEN.some(g => g.naam === inp.value)) zetGerecht(inp.value); });
  host.onclick = e => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'zoek') zetGerecht(inp.value);
    if (a.dataset.act === 'pas') aanpassenGerecht();
    if (a.dataset.act === 'foto') gerechtFoto();
    if (a.dataset.act === 'link') receptLink();
    if (a.dataset.act === 'naar') naarAdvies();
    if (a.dataset.act === 'sa') wisselSmaakAroma(a.dataset.k);
    if (a.dataset.act === 'vergeet') vergeetGerecht();
  };
}

/** Titel, herkomst en smaakprofiel van het gekozen gerecht. */
function gerechtProfiel(host, p) {
  return `<div style="margin-top:12px" class="gtitel"><b>${esc(nu.naam || 'Gerecht')}</b><button class="lnk" type="button" data-act="pas">Aanpassen</button></div>
       ${gerechtBron(p)}
      ${(nu.eigen || nu.bron === 'zelf') ? `<button class="lnk" type="button" data-act="vergeet" style="font-size:14px">Standaardprofiel gebruiken</button>` : ''}
      <div class="prof">${smaakChips(p)}</div>
      ${kenPillen(p)}
      ${smaakAromaChips()}
      ${smaakErbij()}
      ${kortAdvies(host.id === 'g-thuis' ? 'thuis' : 'rest')}`;
}

/** De Smaakmatrix met jullie eigen combinaties; één keer opbouwen. */
let smaakM = null;
const matrix = () => smaakM || (smaakM = window.Smaak ? Smaak.maak(window.SmaakData, D.get('smaak-eigen', null) || {}) : null);
/** Wat er volgens de Smaakmatrix nog bij het gerecht past (in huis eerst), met door naar de Smaakmatrix. */
function smaakErbij() {
  const SM = matrix(); if (!SM) return '';
  const wat = nu.tekst || nu.naam, ids = W2Brug.ids(SM, wat, nu.ingVan === nu.tekst && nu.ing ? nu.ing.split('. ') : []);
  if (!ids.length) return '';
  const l = W2Brug.erbij(SM, ids, W2Brug.inHuis(SM, VK.items), 5);
  return `<a class="advies" href="${esc(W2Brug.naarSmaak(ids, wat))}">🧂 <span>${l.length ? 'Lekker erbij: ' + l.map(x => `${esc(x.e)} ${esc(x.naam.toLowerCase())}${x.heb ? ' <b>(in huis)</b>' : ''}`).join(', ') : 'Wat past er nog bij?'}</span><em>Smaakmatrix ›</em></a>`;
}

/** Kenmerken van het gerecht als pillen (de aroma's uit de Smaakmatrix staan apart als chip). */
function kenPillen(p) {
  const sa = smaakAromaNu(), ken = p.ken.filter(k => !sa.some(a => a.id === k));
  return ken.length ? `<div class="kens">${ken.map(k => `<span class="pill">${esc(S.kenNaam(k))}</span>`).join('')}</div>` : '';
}
/** Waar het smaakprofiel van het gerecht vandaan komt. */
function gerechtBron(p) {
  const r = nu.eigen ? ['', '', '', '', ''] : bronRegels();
  return `<div class="muted small">${bronHoofd()} · intensiteit ${p.i} van 5</div>
      ${r[0]}
      ${r[1]}
      ${r[2]}
      ${r[3]}
      ${r[4]}`;
}
function bronHoofd() {
  if (nu.eigen) return 'Zelf ingesteld en onthouden';
  if (nu.bron === 'zelf') return `Jouw profiel van eerder (${nu.bronN}× aangepast)`;
  if (nu.bron === 'claude') return 'Van je foto';
  return nu.zeker ? 'Herkend als ' + esc((nu.gevonden || []).slice(0, 2).join(' + ')) : 'Niet herkend: stel het smaakprofiel zelf in';
}
/** Uitleg bij een profiel dat niet zelf is ingesteld: van Tessa, van je foto, van anderen of van de soort gerecht. */
function bronRegels() {
  const wat = esc((nu.bronWat || []).join(', '));
  return [
    nu.bron === 'tessa' ? `<div class="muted small">✔ Smaakprofiel volgens ${TESSA}: ${wat}</div>` : '',
    nu.bron === 'claude' ? `<div class="muted small">📷 Ingeschat door Claude van je foto. Klopt het niet? Tik op Aanpassen.</div>` : '',
    nu.bron === 'iedereen' ? `<div class="muted small">👥 Bijgesteld met wat ${nu.bronMensen === 1 ? 'iemand anders bij dit gerecht aanpaste' : nu.bronMensen + ' anderen bij dit gerecht aanpasten'}: ${wat}</div>` : '',
    nu.bron === 'soort' && nu.bronTessa ? `<div class="muted small">✔ Bijgesteld volgens ${TESSA} bij ${esc(nu.basis)}: ${wat}</div>` : '',
    nu.bron === 'soort' && !nu.bronTessa ? soortBron(wat) : ''
  ];
}
function soortBron(wat) {
  return `<div class="muted small">${nu.bronMensen ? '👥 ' : ''}Bijgesteld met wat ${nu.bronMensen && nu.bronZelf ? 'jij en anderen' : nu.bronMensen ? 'anderen' : 'je eerder'} bij ${esc(nu.basis)} ${nu.bronMensen ? 'aanpasten' : 'aanpaste'}: ${wat}</div>`;
}

/** Zelf aangepast profiel vergeten en het standaardprofiel terugzetten. */
function vergeetGerecht() {
  const id = S.gerechtSleutel(nu.tekst || nu.naam);
  if (data.geleerd[id]) { delete data.geleerd[id]; save(); }
  stuurIedereen('g', id, null);
  const t = nu.tekst || nu.naam; nu.tekst = ''; zetGerecht(t);
  toast('Standaardprofiel staat er weer; je aanpassing is vergeten.');
}

/** Het bier dat nu bovenaan staat (aangeboden, of in een restaurant de noodoptie), of null. */
function besteNu() {
  if (!nu.p) return null;
  const modus = tab === 'thuis' ? 'thuis' : 'rest', kand = kandidaten(modus);
  if (!kand.length) return null;
  const r = kies(kand, modus);
  return r.aangeboden[0] || r.noodoptie || null;
}

/** Eén regel met het advies, meteen onder het gerecht (de kaarten met de scores staan verder naar beneden). */
function kortAdvies(modus) {
  if (!nu.p) return '';
  const kand = kandidaten(modus);
  let t;
  if (!kand.length) t = modus === 'thuis' ? 'Voorraad leeg: zie hieronder welk soort bier past' : 'Nog geen bierkaart: zie hieronder welk soort bier past';
  else {
    const r = kies(kand, modus);
    const a = r.aangeboden;
    if (a.length) t = `Beste keuze: <b>${esc(a[0].naam)}</b> (${a[0].s.totaal})${a.length > 1 ? ` · nog ${a.length - 1} andere` : ''}`;
    else if (r.noodoptie) t = `Niets past echt goed; het dichtst bij: <b>${esc(r.noodoptie.naam)}</b> (${r.noodoptie.s.totaal})`;
    else t = modus === 'thuis' ? 'Niets in je voorraad past goed: zie hieronder wat je kunt kopen' : 'Geen bier op de kaart past';
  }
  return `<button class="advies" type="button" data-act="naar">🍺 <span>${t}</span><em>Bekijk ↓</em></button>`;
}
function naarAdvies() {
  const el = $(tab === 'thuis' ? '#r-thuis' : '#r-rest');
  if (el && el.firstElementChild) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const rng = (name, label, v, min, max, step) => `<label class="rng"><span>${label}</span><input type="range" name="${name}" min="${min}" max="${max}" step="${step || 1}" value="${v}"><output>${String(v).replace('.', ',')}</output></label>`;
function liveRng(el) { el.addEventListener('input', e => { if (e.target.type === 'range') e.target.nextElementSibling.textContent = String(e.target.value).replace('.', ','); }); }

async function aanpassenGerecht() {
  const p = nu.p || S.gerechtP({});
  const ken = new Set(p.ken);
  const s = sheet('Smaakprofiel van het gerecht', `
    <label class="f">Naam<input class="in" name="naam" value="${esc(nu.naam || nu.tekst)}"></label>
    ${rng('i', 'Intensiteit', p.i, 1, 5)}
    <div class="muted small">1 = salade of witte vis · 3 = kip, pasta · 5 = stoofvlees, wild, oude kaas</div>
    ${S.SMAKEN.map(x => rng(x, `<i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${esc(S.SMAAK[x].kleur)};margin-right:5px"></i>${S.SMAAK[x].naam}`, p[x], 0, 5)).join('')}
    <div class="muted small">Kenmerken (voor het aroma)</div>
    <div class="chips" id="kens">${S.KENMERKEN.map(([id, n]) => `<button type="button" class="chip${ken.has(id) ? ' on' : ''}" data-k="${id}">${esc(n)}</button>`).join('')}
      ${S.AROMAS.map(a => `<button type="button" class="chip${ken.has(a.id) ? ' on' : ''}" data-k="${esc(a.id)}">${esc(a.naam)}</button>`).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Opslaan', value: 'ok' }]);
  liveRng(s.el);
  $('#kens', s.el).addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; const k = c.dataset.k; if (ken.has(k)) ken.delete(k); else ken.add(k); c.classList.toggle('on', ken.has(k)); });
  const r = await s.done;
  if (r.value !== 'ok') return;
  const f = r.form;
  const voor = besteNu();
  nu.p = S.gerechtP({ i: +f.i, zoet: +f.zoet, zuur: +f.zuur, zout: +f.zout, pikant: +f.pikant, vet: +f.vet, bitter: +f.bitter, ken: [...ken] });
  nu.naam = f.naam.trim() || nu.naam; nu.eigen = true; nu.zeker = true; nu.smaakAroma = [];
  if (!nu.tekst) nu.tekst = nu.naam;
  // Onthouden (gedeeld via Samen): dit gerecht krijgt de volgende keer dit profiel, vergelijkbare gerechten schuiven mee.
  leerGerecht();   // onthouden; voor anderen als voorstel aan Tessa
  nu.basis = S.gerechtUitTekst(nu.tekst, BD.GERECHTEN).gevonden[0] || nu.basis || '';
  save(); saveNu(); render();
  // Het bieradvies is opnieuw berekend met het nieuwe profiel: laat zien of het veranderde.
  adviesToast(voor, besteNu());
  setTimeout(naarAdvies, 80);
}
function adviesToast(voor, na) {
  const wat = !na ? 'geen bier haalt de drempel' : `nu ${na.naam} (${na.s.totaal})`;
  toast(voor && na && voor.naam === na.naam ? `Advies opnieuw berekend: nog steeds ${na.naam} (${na.s.totaal}). Profiel onthouden.`
    : `Advies opnieuw berekend: ${wat}${voor ? `, was ${voor.naam}` : ''}. Profiel onthouden.`, 4500);
}

// ---------------------------------------------------------------- uitslag
function kandidaten(modus) {
  if (modus === 'thuis') return data.kast.filter(k => (k.aantal || 0) > 0 && k.profiel).map(k => Object.assign({}, k));   // zonder stijl (van een foto) eerst een stijl kiezen
  return (nu.kaart.bieren || []).map((b, i) => tessaProfiel(Object.assign({ id: 'm' + i }, b), b));
}

function scoreKaart(k, modus, extra) {
  const s = k.s, c = cfg();
  const cls = s.label.id;
  const duim = duimKnoppen(k);
  return `<div class="bc${cls === 'top' ? ' best' : ''}${extra === 'nood' ? ' nood' : ''}">
    <div class="kop"><div class="grow"><b>${esc(k.naam)}</b>${kaartSub(k, modus)}</div>
      <div class="sc l-${cls}">${s.totaal}<small>${esc(s.label.naam)}</small></div></div>
    <div class="delen">${s.delen.map(d => `<span>${esc(d.naam)}</span><div class="bar"><i style="width:${d.max ? Math.round(d.punten / d.max * 100) : 0}%"></i></div><em>${komma(d.punten)}/${d.max}</em>`).join('')}</div>
    ${s.ko.length ? `<div class="ko">✗ ${s.ko.map(esc).join(' · ')}</div>` : ''}
    ${ervaringRegel(s)}
    <details class="why"><summary>Waarom?</summary>
      ${waaromErvaring(s)}
      ${s.delen.map(d => `<h4>${esc(d.naam)} ${komma(d.punten)} van ${d.max}</h4><ul>${d.uitleg.map(u => `<li>${esc(u)}</li>`).join('')}</ul>`).join('')}
      <div class="muted small" style="margin-top:8px">Totaal = punten ÷ ${Object.values(c.max).reduce((a, b) => a + b, 0)} × 100. Aanbieden vanaf ${c.drempel.goed}, topmatch vanaf ${c.drempel.top}. Aanpassen via het tandwiel.</div>
    </details>
    ${kaartActie(k, modus, extra)}
    ${duim}
  </div>`;
}
/** Scorekaart: 👍/👎 bij dit bier en dit gerecht. */
function duimKnoppen(k) {
  const mijn = oordeelVan(k);
  return `<div class="duim"><span>Klopt dit bij ${esc(nu.naam || 'dit gerecht')}?</span>
    <button type="button" class="${mijn === 1 ? 'on' : ''}" data-oordeel="1" data-bier="${esc(k.naam)}" data-stijl="${esc(k.stijl || '')}" aria-label="Past goed">👍</button>
    <button type="button" class="${mijn === -1 ? 'on' : ''}" data-oordeel="-1" data-bier="${esc(k.naam)}" data-stijl="${esc(k.stijl || '')}" aria-label="Past niet">👎</button></div>`;
}
/** Scorekaart: stijl en alcohol (of de stijl met voorbeelden), en hoeveel er nog in huis is. */
function kaartSub(k, modus) {
  return `<span>${esc(!k.id && BD.STIJL[k.stijl] ? BD.STIJL[k.stijl].kort + ' · ± ' + komma(k.profiel.abv) + '%' : sub(k))}${modus === 'thuis' && k.aantal ? ' · nog ' + k.aantal : ''}</span>${!k.id && voorbeelden(k.stijl).length ? `<span>Bijvoorbeeld ${esc(voorbeelden(k.stijl).join(', '))}</span>` : ''}`;
}
function ervaringRegel(s) {
  if (!(s.ervaring && s.ervaring.punten)) return '';
  const e = s.ervaring;
  return `<div class="erv">${e.anderen ? (e.anderen === e.punten ? '👥 Ervaring van anderen' : '👥 Ervaring van jou en anderen') : 'Jouw ervaring'}: ${e.punten > 0 ? '+' : '−'}${Math.abs(e.punten)}</div>`;
}
function waaromErvaring(s) {
  if (!(s.ervaring && s.ervaring.regels.length)) return '';
  const e = s.ervaring;
  return `<h4>Ervaring ${e.punten > 0 ? '+' : e.punten < 0 ? '−' : ''}${Math.abs(e.punten)}</h4><ul>${e.regels.map(u => `<li>${esc(u)}</li>`).join('')}</ul>`;
}
/** Scorekaart: kopen, of "Deze drink ik" / "Deze neem ik". */
function kaartActie(k, modus, extra) {
  if (extra === 'kopen') return `<div class="acts"><button class="btn q" type="button" data-koop="${esc(k.naam)}">${icon('plus')}Op de boodschappenlijst</button></div>`;
  if (extra === 'geen') return '';
  return `<div class="acts"><button class="btn${k.s.ok ? '' : ' q'}" type="button" data-drink="${esc(k.id)}">🍺 ${modus === 'thuis' ? 'Deze drink ik' : 'Deze neem ik'}</button></div>`;
}

// ---------------------------------------------------------------- jouw ervaring: 👍 / 👎
const ervId = (bier, sleutel) => (S.gerechtSleutel(sleutel) + '--' + S.gerechtSleutel(bier)).slice(0, 120);
function oordeelVan(k) { const e = data.ervaring[ervId(k.naam, ctx().sleutel)]; return e ? e.oordeel : 0; }
function zetOordeel(b) {
  const c = ctx(), id = ervId(b.dataset.bier, c.sleutel), o = +b.dataset.oordeel;
  const voor = besteNu();
  if (data.ervaring[id] && data.ervaring[id].oordeel === o) { delete data.ervaring[id]; stuurIedereen('e', id, null); toast('Oordeel weggehaald.'); }
  else {
    data.ervaring[id] = { id, bier: b.dataset.bier, stijl: b.dataset.stijl || '', gerecht: c.sleutel, gerechtNaam: nu.naam || nu.tekst, basis: c.basis, oordeel: o, t: Date.now() };
    stuurOordeel(data.ervaring[id]);
    window.W2Doe && W2Doe.verdien('bier', id);
    oordeelToast(b, o, voor);
  }
  save(); render();
}
function oordeelToast(b, o, voor) {
  const na = besteNu();
  toast((o > 0 ? `👍 Onthouden: ${b.dataset.bier} past bij ${nu.naam || 'dit gerecht'}` : `👎 Onthouden: ${b.dataset.bier} past niet bij ${nu.naam || 'dit gerecht'}`) +
    (na && (!voor || voor.naam !== na.naam) ? `. Advies is nu ${na.naam}.` : '.') + ' Telt ook bij vergelijkbare gerechten' + (meedoen() ? `; ${TESSA} beslist of het voor iedereen telt.` : '.'), 4500);
}

/** Beste bierstijlen bij het gerecht (om te kopen of op de kaart te zoeken); haalt niets de drempel, dan toch de beste 3. */
function koopAdvies() {
  const r = kies([], 'thuis');
  if (r.kopen.length) return r.kopen;
  return BD.STIJLEN.map(st => S.metErvaring({ naam: st.naam, stijl: st.id, profiel: st.p, s: S.score(st.p, nu.p, instNu()) }, data.ervaring, ctx(), instNu(), ied()))
    .filter(k => !k.s.ko.length).sort((a, b) => b.s.totaal - a.s.totaal).slice(0, 3);
}
/** Kaart "Beter bier om te kopen": de beste 1–3 bekende bieren die je nog niet hebt, met hun smaakprofiel, de smaken uit
    de Smaakmatrix die erbij passen, waar je ze meestal vindt (een schatting) en de aanbiedingen uit Weekmenu. */
function koopBieren() {
  const wm = D.get('weekmenu', null), a = wm && wm.aanb;
  const geldig = !!(a && Array.isArray(a.items) && a.items.length && (!a.tot || D.date.days(a.tot) >= 0));
  const bieren = BD.BIEREN.map(b => ({ id: b.id, naam: b.naam, alias: b.alias, stijl: b.stijl, waar: S.waarTeKoop(b, BD.SUPER, BD.BIEREN), profiel: BD.profielVan(b) }));
  const lijst = S.beterKopen(bieren, nu.p, instNu(), { kast: data.kast.filter(k => (k.aantal || 0) > 0).map(k => ({ naam: k.naam, bierId: k.bierId })),
    aanb: geldig ? a.items : [], ervaring: data.ervaring, gerecht: ctx(), iedereen: ied() });
  return { lijst, geldig };
}
const mijnWinkel = () => String(D.get('bier-winkel', '') || '').trim();
function superKaart() {
  if (!nu.p) return '';
  const { lijst, geldig } = koopBieren();
  if (!lijst.length) return '';
  const open = D.get('bier-super-open', false) ? ' open' : '';
  return `<details class="card koopsuper"${open}><summary><b>🛒 Beter bier om te kopen</b> <span class="muted small">${lijst.length === 1 ? 'een bier' : lijst.length + ' bieren'} die je nog niet hebt${lijst.some(k => k.aanb) ? ' · 🏷️ in de aanbieding' : ''}</span></summary>
    ${lijst.map(koopBierHtml).join('')}
    <div class="muted small" style="margin-top:10px">Waar je het vindt is een schatting. <button class="lnk" type="button" data-winkel="1" style="font-size:13px;padding:0">${mijnWinkel() ? 'Winkel wijzigen' : 'Je eigen speciaalbierwinkel invullen'}</button></div>
    ${geldig || !lijst.some(k => k.waar === 'super') ? '' : '<div class="muted small" style="margin-top:6px">Tip: haal in Weekmenu de aanbiedingen van deze week op, dan zie je hier welk bier in de aanbieding is.</div>'}
  </details>`;
}
/** Eén bier in "Beter bier om te kopen". */
function koopBierHtml(k) {
  const st = BD.STIJL[k.stijl], fam = S.smaakVoorBier(k.profiel.aroma);
  const inGerecht = smaakInGerecht().filter(x => (k.profiel.aroma || {})[x.id]).flatMap(x => x.door.map(d => d.toLowerCase()));
  const winkel = mijnWinkel();
  return `<div class="koopbier"><div class="gtitel"><b>${esc(k.naam)}</b><span class="pill">${k.s.totaal}</span></div>
    <div class="muted small">${esc(st ? st.naam : '')}${st && st.kort ? ' · ' + esc(st.kort) : ''}</div>
    ${fam.length ? `<div class="small" style="margin-top:4px">Smaakmatrix: ${esc(fam.map(f => f.naam).join(', '))}${inGerecht.length ? ` <span class="muted">· past bij de ${esc([...new Set(inGerecht)].slice(0, 3).join(' en '))} in je gerecht</span>` : ''}</div>` : ''}
    <div class="small" style="margin-top:4px">${k.waar === 'super' ? '🛒 Meestal in de supermarkt' : `🏪 Meestal bij een speciaalbierwinkel${winkel ? ' (' + esc(winkel) + ')' : ''}`}</div>
    ${k.aanb ? `<div class="small" style="margin-top:4px">🏷️ In de aanbieding bij de Vomar${k.aanb.actie ? ': <b>' + esc(k.aanb.actie) + '</b>' : ''}${typeof k.aanb.p === 'number' ? ` (${esc(k.aanb.n)}, €${k.aanb.p.toFixed(2).replace('.', ',')})` : ''}</div>` : ''}
    <div class="prof">${S.SMAKEN.filter(s => k.profiel[s]).map(s => `<span class="sm"><i style="background:${esc(S.SMAAK[s].kleur)}"></i>${S.SMAAK[s].naam} ${k.profiel[s]}</span>`).join('')}</div>
    <div class="acts"><button class="btn q" type="button" data-koop="${esc(k.naam)}">${icon('plus')}Op de boodschappenlijst</button></div></div>`;
}
/** Aroma's uit de Smaakmatrix die nu bij het gerecht aanstaan, met de ingrediënten waar ze vandaan komen. */
const smaakInGerecht = () => (nu.p && nu.smaakTekst === nu.tekst && !nu.eigen && nu.smaakAlle || []).filter(a => nu.p.ken.includes(a.id));
function superOnthouden(host) {
  const d = $('.koopsuper', host); if (!d) return;
  d.addEventListener('toggle', () => D.set('bier-super-open', d.open));
  d.addEventListener('click', e => { if (e.target.closest('[data-winkel]')) winkelInstellen(); });
}
/** Eigen speciaalbierwinkel (alleen op deze telefoon, niet gedeeld): staat als naam bij "speciaalbierwinkel". */
function zetWinkel(naam) { D.set('bier-winkel', String(naam || '').replace(/\s+/g, ' ').trim().slice(0, 40)); }
async function winkelInstellen() {
  const r = await sheet('Je speciaalbierwinkel', `<label class="f">Naam van de winkel<input class="in" name="winkel" maxlength="40" placeholder="Bijvoorbeeld Buurtbier" value="${esc(mijnWinkel())}"></label>
    <div class="muted small">Staat bij "Beter bier om te kopen" achter speciaalbierwinkel. Alleen op deze telefoon; ook te vinden onder het tandwiel.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  zetWinkel(r.form.winkel); render();
}
const voorbeelden = stijl => BD.BIEREN.filter(b => b.stijl === stijl).slice(0, 3).map(b => b.naam);

function renderUitslag(modus) {
  const host = $(modus === 'thuis' ? '#r-thuis' : '#r-rest');
  if (!nu.p) { host.innerHTML = ''; return; }
  const kand = kandidaten(modus);
  if (!kand.length) return geenKandidaten(host, modus);
  const r = kies(kand, modus);
  const rest = r.alle.filter(k => !k.s.ok && k !== r.noodoptie);
  host.innerHTML = uitslagHtml(r, rest, modus);
  superOnthouden(host);
  host.onclick = async e => {
    const o = e.target.closest('[data-oordeel]'); if (o) return zetOordeel(o);
    const d = e.target.closest('[data-drink]');
    if (d) return drink(modus, r.alle.find(k => k.id === d.dataset.drink));
    const kp = e.target.closest('[data-koop]');
    if (kp) return opLijst(kp.dataset.koop);
    if (e.target.closest('[data-fb]')) return feedback(modus);
  };
}
/** Niets in de voorraad / nog geen kaart: toch zeggen welk soort bier je zoekt. */
function geenKandidaten(host, modus) {
  const advies = koopAdvies();
  host.innerHTML = (modus === 'thuis'
    ? data.kast.some(k => k.aantal > 0 && !k.profiel) ? `<div class="notice"><b>Kies eerst de stijl van je bieren.</b> Bij bieren van een foto weet de app nog niet wat voor bier het is. Tik ze aan in de <button class="lnk" type="button" data-naar="kast">voorraad</button>.</div>`
    : `<div class="notice"><b>Je voorraad is leeg.</b> Dit soort bier past bij ${esc(nu.naam || 'dit gerecht')}; koop er een of zet je bieren in de <button class="lnk" type="button" data-naar="kast">voorraad</button>.</div>`
    : `<div class="notice"><b>Nog geen bierkaart.</b> Zoek op de kaart naar dit soort bier, of maak hierboven een foto van de bierkaart.</div>`)
    + advies.map(k => scoreKaart(k, modus, modus === 'thuis' ? 'kopen' : 'geen')).join('') + (modus === 'thuis' ? superKaart() : '');
  superOnthouden(host);
  host.onclick = e => {
    const o = e.target.closest('[data-oordeel]'); if (o) return zetOordeel(o);
    const b = e.target.closest('[data-naar]'); if (b) return toon(b.dataset.naar);
    const kp = e.target.closest('[data-koop]'); if (kp) return opLijst(kp.dataset.koop);
  };
}
/** De uitslag: wat aangeboden wordt (of wat je kunt kopen, of de noodoptie), en wat niet. */
function uitslagHtml(r, rest, modus) {
  let h = '';
  if (r.aangeboden.length) {
    h += `<h2>${modus === 'thuis' ? 'Uit je voorraad' : 'Van de kaart'}</h2>` + r.aangeboden.map(k => scoreKaart(k, modus)).join('');
  } else if (modus === 'thuis') {
    h += `<div class="notice"><b>Niets in je voorraad past goed bij ${esc(nu.naam || 'dit gerecht')}.</b> Geen enkel bier haalt ${cfg().drempel.goed} punten. Deze biertypes zouden wel passen:</div>`;
    h += koopAdvies().map(k => scoreKaart(k, modus, 'kopen')).join('');
  } else if (r.noodoptie) {
    h += `<div class="notice"><b>Geen bier op de kaart past echt goed.</b> Dit komt het dichtst bij, maar haalt de ${cfg().drempel.goed} punten niet.${r.kopen[0] ? ` Vraag eventueel of ze een <b>${esc(r.kopen[0].naam)}</b> hebben.` : ''}</div>`;
    h += scoreKaart(r.noodoptie, modus, 'nood');
  }
  if (rest.length) h += `<details><summary>Niet aangeboden (${rest.length})</summary><div class="res">${rest.map(k => scoreKaart(k, modus, 'geen')).join('')}</div></details>`;
  if (modus === 'thuis') h += superKaart();
  h += `<button class="btn q wide" type="button" data-fb="1">${UI.spraak && UI.spraak.kan() ? '🎤 Feedback inspreken' : '💬 Feedback geven'}</button>`;
  return h;
}










$('#kast-ai').addEventListener('click', e => { const b = e.target.closest('[data-ai]'); if (b) bierErbij(b.dataset.ai === 'stem'); });
$('#kastlijst').addEventListener('click', e => {
  const mi = e.target.closest('[data-min]'), pl = e.target.closest('[data-plus]');
  if (mi || pl) return telBier(mi, pl);
  const row = e.target.closest('[data-k]');
  if (!row) return;
  return bewerkKastBier(data.kast.find(x => x.id === row.dataset.k));
});
/** − of + bij een bier in de voorraad; bij 0 eerst vragen of het weg mag. */
async function telBier(mi, pl) {
  const k = data.kast.find(x => x.id === (mi || pl).dataset[mi ? 'min' : 'plus']);
  k.aantal = Math.max(0, (k.aantal || 0) + (pl ? 1 : -1));
  if (!k.aantal && !(await bevestig(`${esc(k.naam)} is op. Uit de voorraad halen?`, 'Weghalen'))) { k.aantal = 1; return renderKast(); }
  if (!k.aantal) data.kast = data.kast.filter(x => x !== k);
  save(); return renderKast();
}
async function bewerkKastBier(k) {
  const nieuw = await bewerkBier(k, true);
  if (!nieuw) return;
  if (nieuw.aantal && profielAnders(k, nieuw)) { nieuw.eigen = true; stelBierVoor(nieuw); }
  if (!nieuw.aantal) data.kast = data.kast.filter(x => x.id !== k.id);
  else Object.assign(k, nieuw);
  save(); renderKast();
}

$('#kast-plus').onclick = async () => {
  const s = sheet('Bier toevoegen', `
    <input class="in" id="zoekbier" placeholder="Zoek een bier of stijl, bv. Duvel of tripel" autocomplete="off">
    <div class="list" id="bierres" style="max-height:46vh;overflow:auto;gap:6px"></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }], { focus: true });
  const zoek = () => {
    const q = S.norm($('#zoekbier', s.el).value);
    const bieren = BD.BIEREN.filter(b => !q || S.norm(b.naam).includes(q) || (b.alias || []).some(a => S.norm(a).includes(q))).slice(0, 25);
    const stijlen = BD.STIJLEN.filter(st => !q || S.norm(st.naam).includes(q) || st.w.some(w => S.norm(w).includes(q))).slice(0, 10);
    $('#bierres', s.el).innerHTML = (q ? `<div class="row" data-eigen="1"><div class="ico">✏️</div><div class="grow"><b>"${esc($('#zoekbier', s.el).value.trim())}"</b><span class="sub">Eigen bier, stijl zelf kiezen</span></div></div>` : '') +
      bieren.map(b => `<div class="row" data-b="${esc(b.id)}"><div class="ico">🍺</div><div class="grow"><b>${esc(b.naam)}</b><span class="sub">${esc(stijlNaam(b.stijl))} · ${komma(BD.profielVan(b).abv)}%</span></div></div>`).join('') +
      stijlen.map(st => `<div class="row" data-st="${esc(st.id)}"><div class="ico">🏷️</div><div class="grow"><b>${esc(st.naam)}</b><span class="sub">${esc(st.kort)}</span></div></div>`).join('');
  };
  $('#zoekbier', s.el).addEventListener('input', zoek);
  zoek();
  let keuze = null;
  s.el.addEventListener('click', e => {
    const r = e.target.closest('[data-b],[data-st],[data-eigen]'); if (!r) return;
    keuze = keuzeVanRij(r, $('#zoekbier', s.el).value.trim());
    s.close('ok');
  });
  await s.done;
  if (keuze) return bierToevoegen(keuze);
};
/** Het gekozen bier nog even laten nakijken en dan in de voorraad zetten (of erbij tellen). */
async function bierToevoegen(keuze) {
  const al = data.kast.find(k => S.norm(k.naam) === S.norm(keuze.naam));
  const nieuw = await bewerkBier(Object.assign({ aantal: al ? (al.aantal || 0) + 1 : 1 }, al || keuze), true);
  if (!nieuw || !nieuw.aantal) return;
  if (!nieuw.bierId) stelBierVoor(Object.assign({ nieuw: true }, nieuw));          // nieuw voor de app: voorstel aan Tessa
  else if (profielAnders(al || keuze, nieuw)) { nieuw.eigen = true; stelBierVoor(nieuw); }
  if (al) Object.assign(al, nieuw);
  else data.kast.push(Object.assign({ id: D.uid() }, nieuw));
  save(); renderKast(); toast(nieuw.naam + ' staat in de voorraad.');
}
/** Bier toevoegen: een bekend bier, een stijl (met je eigen naam als je die typte) of een eigen bier. */
function keuzeVanRij(r, naam) {
  if (r.dataset.b) { const b = BD.BIEREN.find(x => x.id === r.dataset.b); return { naam: b.naam, stijl: b.stijl, bierId: b.id, profiel: S.bierP(BD.profielVan(b)) }; }
  if (r.dataset.st) { const st = BD.STIJL[r.dataset.st]; return { naam: naam && !st.w.some(w => S.norm(w) === S.norm(naam)) ? naam : st.naam, stijl: st.id, profiel: S.bierP(st.p) }; }
  const g = S.bierUitRegel(naam, BD.BIEREN, BD.STIJLEN);
  return g ? Object.assign(g, { naam }) : { naam, stijl: '', profiel: null };
}



// ---------------------------------------------------------------- inzicht: per gerecht en per bier, om te zien of je het eens bent
// Per gerecht: welke biertypes en bekende bieren het best en het minst passen. Per bier: bij welke gerechten het best en het minst.
// Bij elke combinatie: de score met uitleg, wat anderen (👥) en Tessa (✔) ervan vonden, en jouw 👍/👎 (gaat als voorstel naar Tessa).
let iz = Object.assign({ modus: 'gerecht', gerecht: '', bier: '', open: '' }, D.get('bier-inzicht', null) || {});
const izSave = () => D.set('bier-inzicht', iz);
$('#t-inzicht').addEventListener('click', e => {
  const m = e.target.closest('[data-izm]');
  if (m) { iz.modus = m.dataset.izm; iz.open = ''; izSave(); return renderInzicht(); }
  const z = e.target.closest('[data-izzoek]');
  if (z) return izZoekKnop(z.dataset.izzoek);
  const o = e.target.closest('[data-izo]');
  if (o) return izOordeel(o);
  if (e.target.closest('details, .iz-open')) return;
  const r = e.target.closest('[data-iz]');
  if (r) { iz.open = iz.open === r.dataset.iz ? '' : r.dataset.iz; izSave(); renderInzicht(); }
});

// ---------------------------------------------------------------- Claude: foto's en inspreken
const KENM = S.KENMERKEN.map(x => x[0]).concat(S.AROMAS.map(a => a.id));




/** Is het profiel anders dan je begon (stijl of een smaak)? */
const profielAnders = (a, b) => !a || !b || a.stijl !== b.stijl || JSON.stringify(S.bierP(a.profiel || {})) !== JSON.stringify(S.bierP(b.profiel || {}));


// ---------------------------------------------------------------- scoring bekijken en aanpassen
const HEX = { zoet: -90, zuur: -30, zout: 30, pikant: 90, vet: 150, bitter: 210 };

$('#t-score').addEventListener('click', async e => {
  const z = e.target.closest('[data-z]');
  if (z) return zeshoekStap(z);
  const ko = e.target.closest('[data-ko]');
  if (ko) return koOmzetten(ko);
  const ar = e.target.closest('[data-ar]');
  if (ar) return aromaRegels(ar.dataset.ar);
  const vg = e.target.closest('[data-wg],[data-we]');
  if (vg) return vergeetKnop(vg);
  if (e.target.closest('#ied-sw')) return iedereenSchakelen().then(aan => { if (aan) renderScoring(); });
  if (e.target.closest('#ied-nu')) return bijwerken().then(renderScoring);
  if (e.target.id === 'reset') return scoringTerug();
  if (e.target.closest('#beheer-open')) { toon('beheer'); haalIedereen(true); return; }
  if (e.target.closest('#beheer-ik')) return beheerInstellen();
});
async function bijwerken() { toast(await haalIedereen(true) ? 'Bijgewerkt.' : 'Bijwerken lukte niet (geen internet?).'); }
/** Scoring: een smaak op de zeshoek een stap verschuiven (tussen −3 en 3). */
function zeshoekStap(z) {
  const ins = data.inst, c = cfg(), k = z.dataset.z;
  ins.zeshoek = Object.assign({}, ins.zeshoek || {}, { [k]: Math.max(-3, Math.min(3, (c.zeshoek[k] || 0) + parseFloat(z.dataset.d))) });
  scoringGewijzigd(); return renderScoring();
}
function koOmzetten(ko) {
  const ins = data.inst, c = cfg();
  ins.ko = Object.assign({}, ins.ko || {}, { [ko.dataset.ko]: !c.ko[ko.dataset.ko] });
  scoringGewijzigd(); return renderScoring();
}
/** Een aangepast gerecht (data-wg) of een 👍/👎 (data-we) vergeten. */
function vergeetKnop(el) {
  if (el.hasAttribute('data-wg')) { delete data.geleerd[el.dataset.wg]; stuurIedereen('g', el.dataset.wg, null); }
  else { delete data.ervaring[el.dataset.we]; stuurIedereen('e', el.dataset.we, null); }
  save(); toast('Vergeten.'); return renderScoring();
}
/** Leren van iedereen aan of uit (uit: eerst vragen, en je eigen bijdragen weghalen). false = toch niet. */
async function iedereenSchakelen() {
  if (meedoen()) {
    if (!await bevestig('Niet meer leren van iedereen? Je eigen aanpassingen en duimen worden dan ook bij anderen weggehaald. Wat je zelf aanpaste blijft op je telefoon.', 'Uitzetten')) return false;
    await stopMetIedereen(); iedereen = S.iedereenUit(null, APPARAAT); toast('Uit. De app rekent nu alleen met wat jij aanpaste.');
    return true;
  }
  D.set('bier-iedereen-aan', true);
  Object.values(data.geleerd).forEach(g => stuurIedereen('g', g.id, S.naarIedereenG(g)));
  Object.values(data.ervaring).forEach(x => stuurIedereen('e', x.id, S.naarIedereenE(x)));
  await haalIedereen(true); toast('Aan. Je leert van iedereen en anderen van jou.');
  return true;
}
async function scoringTerug() {
  if (!await bevestig(`Jullie eigen aanpassingen van de scoring weghalen? Dan geldt weer de standaard${kennisNu.scoring ? ' van ' + TESSA : ''}. Ook bij je partner.`, 'Terugzetten', true)) return;
  data.inst = {}; scoringGewijzigd(); renderScoring(); toast('Standaard staat er weer.');
}
$('#t-score').addEventListener('change', e => {
  if (e.target.id === 'winkel') { zetWinkel(e.target.value); toast(mijnWinkel() ? 'Bewaard: ' + mijnWinkel() + '.' : 'Winkelnaam weggehaald.'); return; }
  const ins = data.inst, v = parseInt(e.target.value, 10);
  if (!Number.isFinite(v)) return;
  if (e.target.dataset.max) ins.max = Object.assign({}, cfg().max, ins.max || {}, { [e.target.dataset.max]: Math.max(0, Math.min(100, v)) });
  else if (e.target.dataset.dr) ins.drempel = Object.assign({}, cfg().drempel, ins.drempel || {}, { [e.target.dataset.dr]: Math.max(0, Math.min(100, v)) });
  else return;
  scoringGewijzigd(); renderScoring();
});



// ---------------------------------------------------------------- beheer door Tessa
// Op Tessa's telefoon staat haar sleutel (bier-beheer: {pub, priv}); de publieke helft zit in de app (BierBeheer.BEHEER.sleutel).
// Haar besluiten worden ondertekend en in /b/k gezet; iedereen rekent alleen met wat met haar sleutel ondertekend is.
const mijnSleutel = () => D.get('bier-beheer', null);
const directVoorIedereen = () => D.get('bier-beheer-direct', true) !== false;
let besluitBezig = false;
addEventListener('online', verstuurBesluiten);




/** Het beheer (alleen op Tessa's telefoon): wat langs haar moet, en de wachtrij met voorstellen. */
let wachtNu = [];
$('#t-beheer').addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('#bh-ververs')) { await bijwerken(); return renderBeheer(); }
  if (t.closest('#bh-sleutel')) return beheerInstellen();
  if (t.closest('#bh-direct')) { D.set('bier-beheer-direct', !directVoorIedereen()); return renderBeheer(); }
  const lg = t.closest('[data-langs]');
  if (lg) return langsOmzetten(lg.dataset.langs);
  const ok = t.closest('[data-ok]'), af = t.closest('[data-af]'), o = t.closest('[data-o]'), pas = t.closest('[data-pas]');
  const it = wachtItem(ok, af, pas, o);
  if (!it) return;
  if (!(await beslis(it, ok, af, o, pas))) return;
  toast('Vastgelegd voor iedereen.');
  renderBeheer();
});
async function langsOmzetten(soort) {
  const langs = Object.assign({}, kennisNu.langs, { [soort]: !kennisNu.langs[soort] });
  await publiceer(BB.regelsBesluit(langs)); toast('Opgeslagen voor iedereen.'); return renderBeheer();
}
/** Het voorstel uit de wachtrij bij de aangetikte knop. */
function wachtItem(ok, af, pas, o) {
  if (ok) return wachtNu[+ok.dataset.ok];
  if (af) return wachtNu[+af.dataset.af];
  if (pas) return wachtNu[+pas.dataset.pas];
  return o ? wachtNu[+o.dataset.i] : null;
}
const metOordeel = (it, o) => Object.assign({}, it, { plus: +o.dataset.o > 0 ? 1 : 0, min: +o.dataset.o < 0 ? 1 : 0 });
/** Tessa's besluit over een voorstel vastleggen; false als ze het aanpassen afbrak. */
async function beslis(it, ok, af, o, pas) {
  if (af) await publiceer(BB.besluit(it, false));
  else if (o) await publiceer(BB.besluit(metOordeel(it, o), true));
  else if (ok && it.soort === 'scoring') { await publiceer(BB.scoringOfficieel(mengInst(kennisNu.scoring, it.inst))); await publiceer(BB.besluit(it, false)); }
  else if (ok) await publiceer(BB.besluit(it, true));
  else if (pas && it.soort === 'bier') return pasBierAan(it);
  else if (pas && it.soort === 'g') return pasGerechtAan(it);
  return true;
}
async function pasBierAan(it) {
  const b = await bewerkBier({ naam: it.naam, stijl: it.stijl, bierId: it.bierId, profiel: S.bierP(it.profiel) }, false, it.naam);
  if (!b) return false;
  await publiceer(BB.besluit(Object.assign({}, it, { naam: b.naam, stijl: b.stijl, profiel: BB.compact(b.profiel) }), true));
  return true;
}
async function pasGerechtAan(it) {
  const tekst = it.sleutel.replace(/-/g, ' '), auto = S.gerechtUitTekst(tekst, BD.GERECHTEN);
  const voor = S.gerechtP(Object.assign({}, BC.bijgesteld(auto.p, it.d), { ken: auto.p.ken.concat(it.kp).filter(k => !it.km.includes(k)) }));
  const p2 = await profielSheet(tekst, voor);
  if (!p2) return false;
  const d = {}; ['i'].concat(S.SMAKEN).forEach(f => { const v = p2[f] - auto.p[f]; if (v) d[f] = v; });
  await publiceer(BB.besluit(Object.assign({}, it, { d, kp: p2.ken.filter(k => !auto.p.ken.includes(k)), km: auto.p.ken.filter(k => !p2.ken.includes(k)), tekst }), true));
  return true;
}

// ---------------------------------------------------------------- start
koppelDeel();
const start = (location.hash || '').slice(1), binnen = W2Brug.lees(location.hash);
if (binnen.restaurant) kaartVan(binnen.restaurant);
toon(binnen.restaurant ? 'rest' : binnen.gerecht ? 'thuis' : ['thuis', 'rest', 'kast', 'inzicht', 'score', 'beheer'].includes(start) ? start : (data.kast.length ? 'thuis' : 'kast'));
if (binnen.gerecht) zetGerecht(binnen.gerecht, binnen.ing);   // doorgegeven door Recepten, Weekmenu of de Smaakmatrix
laadKennis((D.get('bier-iedereen', null) || {}).raw).then(render);
setTimeout(() => { verstuurIedereen(); verstuurBesluiten(); haalIedereen(); }, 300);
