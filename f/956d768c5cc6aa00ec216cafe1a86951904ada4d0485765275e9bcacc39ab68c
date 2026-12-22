// boek: het script van de pagina (stond eerder in index.html).
const { esc, $, icon, sheet, toast } = UI;
const D = W2D, B = BOEK, app = $('#app');
$('#back').innerHTML = icon('back');
$('#gear').innerHTML = icon('gear');
$('#zoek .btn').innerHTML = icon('search');
if (D.recent) D.recent('boek');
if (!D.inApp) $('#back').href = '../index.html#samen';

const KEY = 'boek';
let data = Object.assign({ lijst: [], recent: [], cache: {}, kast: true }, D.get(KEY, null) || {});
const save = () => D.set(KEY, data);
let view = { k: 'thuis', tab: 'lees' }, bezig = 0;

// ------------------------------------------------------------------ ophalen (Open Library en Google Books, zonder sleutel)
async function haal(url) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('fout ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}
function onthoud(b) {
  data.cache[b.id] = { t: Date.now(), d: b };
  const ids = Object.keys(data.cache).sort((x, y) => data.cache[y].t - data.cache[x].t);
  ids.slice(120).forEach(x => { if (!data.lijst.some(l => l.id === x)) delete data.cache[x]; });
  data.recent = [b.id].concat(data.recent.filter(x => x !== b.id)).slice(0, 20);
  const l = data.lijst.find(x => x.id === b.id);
  if (l) Object.assign(l, { titel: b.titel, auteur: b.auteur, jaar: b.jaar, cover: b.cover, s: b.s });
  save();
}
const boekVan = id => (data.cache[id] && data.cache[id].d) || data.lijst.find(x => x.id === id) || null;

// ------------------------------------------------------------------ tekenen
const coverHTML = (b, cls) => b.cover ? `<img class="cover ${cls || ''}" src="${esc(b.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'cover ${cls || ''}',textContent:'📖'}))">` : `<div class="cover ${cls || ''}">📖</div>`;
/** Eén scorevakje (Open Library of Google Books). */
function scoreVak(cls, naam, x) {
  const heeft = x && x.score != null;
  return `<div class="sc ${cls}${heeft ? '' : ' leeg'}"><span>${naam}</span><b>${heeft ? '★ ' + B.op5(x.score) : '–'}</b><small>${x && x.stemmen ? B.kort(x.stemmen) + ' stemmen' : 'geen score'}</small></div>`;
}
/** Hoeveel mensen het willen lezen of gelezen hebben (Open Library). */
function lezers(ol) {
  if (!ol || !(ol.wil || ol.gelezen)) return '';
  return `<div class="uitleg">📚 ${ol.wil ? B.kort(ol.wil) + ' mensen willen het lezen' : ''}${ol.wil && ol.gelezen ? ', ' : ''}${ol.gelezen ? B.kort(ol.gelezen) + ' hebben het gelezen' : ''} (Open Library)</div>`;
}
function boekHTML(b) {
  const o = B.oordeel(b.s), l = data.lijst.find(x => x.id === b.id);
  const sub = [b.auteur, b.jaar, b.blz ? b.blz + ' blz' : ''].filter(Boolean).map(esc).join(' · ');
  return `<div class="card boek">
    <div class="kop">${coverHTML(b)}<div><h2>${esc(b.titel)}</h2><div class="sub">${sub}</div>${b.genre ? `<div class="sub">${esc(b.genre)}</div>` : ''}</div></div>
    <div class="scores">${scoreVak('ol', 'Open Library', b.ol)}${scoreVak('gb', 'Google Books', b.gb)}</div>
    <div class="samen ${o.kleur}"><b>${b.s == null ? '?' : b.s}</b><span><em>${esc(o.tekst)}</em>Samen-score: de lezerscijfers gemiddeld (op 100)</span></div>
    ${lezers(b.ol)}
    ${b.plot ? `<div class="plot">${esc(b.plot)} <small>(van Google Books)</small></div>` : ''}
    ${boekLijst(b, l)}
    <div class="btns k"><button class="btn q" data-a="goodreads" data-id="${esc(b.id)}">Goodreads ↗</button><button class="btn q" data-a="ol" data-id="${esc(b.id)}">Open Library ↗</button></div>
  </div>`;
}

/** Leeslijst-, gelezen- en favorietknoppen, en je eigen cijfer als je het gelezen hebt. */
function boekLijst(b, l) {
  l = l || {};
  const lees = l.status === 'lees', gelezen = l.status === 'gelezen';
  return `<div class="btns k"><button class="btn ${lees ? 'on' : 'q'}" data-a="lees" data-id="${esc(b.id)}">${lees ? '✓ Op leeslijst' : '＋ Leeslijst'}</button><button class="btn ${gelezen ? 'on' : 'q'}" data-a="gelezen" data-id="${esc(b.id)}">${gelezen ? '✓ Gelezen' : '📖 Gelezen'}</button></div>
    <div class="btns k"><button class="btn q fav ${l.fav ? 'on' : ''}" data-a="fav" data-id="${esc(b.id)}">${l.fav ? '★ Favoriet' : '☆ Favoriet'}</button></div>
    ${gelezen ? `<div class="mijn"><span>Jouw score${l.mijn ? ': ' + l.mijn + '/10' : ''}</span><div class="cijfers">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button type="button" data-a="mijn" data-id="${esc(b.id)}" data-n="${n}" class="${l.mijn === n ? 'on' : ''}" aria-label="${n} van 10">${n}</button>`).join('')}</div></div>` : ''}`;
}
function rijHTML(b) {
  const l = data.lijst.find(x => x.id === b.id);
  const extra = [l && l.fav ? '★' : '', l && l.mijn ? 'jij ' + l.mijn + '/10' : ''].filter(Boolean).join(' · ');
  return `<button class="row" data-a="open" data-id="${esc(b.id)}" type="button">${coverHTML(b)}<div class="grow"><b>${esc(b.titel)}</b><span class="sub">${[b.auteur, b.jaar].filter(Boolean).map(esc).join(' · ')}${extra ? ' · ' + esc(extra) : ''}</span></div>
    <span class="mini"><b>${b.s == null ? '' : b.s}</b></span></button>`;
}
const laden = t => `<div class="laden"><i></i>${esc(t || 'Ophalen…')}</div>`;
const scoreOf = (x, d) => (x.s == null ? d : x.s);
const LEEG = { lees: ['Je leeslijst is leeg', 'Zoek een boek en tik op ＋ Leeslijst. Hier staan ze dan op volgorde van score.'], gelezen: ['Nog niets gelezen', 'Tik bij een boek op 📖 Gelezen en geef het je eigen cijfer.'], fav: ['Nog geen favorieten', 'Tik bij een boek op ☆ Favoriet. Heb je een boekenkast in je kamer in het kasteel, dan zien bezoekers je favorieten en leeslijst.'], recent: ['Nog niets opgezocht', 'Typ hierboven een titel, schrijver of ISBN. Je ziet de lezerscijfers van Open Library en Google Books naast elkaar.'] };
/** De vier lijsten: leeslijst (hoogste score eerst), gelezen (laatst eerst), favorieten en opgezocht. */
function lijsten() {
  return {
    lees: data.lijst.filter(x => x.status === 'lees').sort((a, b) => scoreOf(b, -1) - scoreOf(a, -1)),
    gelezen: data.lijst.filter(x => x.status === 'gelezen').sort((a, b) => (b.wanneer || 0) - (a.wanneer || 0)),
    fav: data.lijst.filter(x => x.fav).sort((a, b) => (b.mijn || 0) - (a.mijn || 0) || (b.s || 0) - (a.s || 0)),
    recent: data.recent.map(boekVan).filter(Boolean)
  };
}
function thuis() {
  const tab = view.tab;
  const L = lijsten(), lees = L.lees, favs = L.fav;
  const lijst = Object.prototype.hasOwnProperty.call(L, tab) && tab !== 'recent' ? L[tab] : L.recent;
  const leeg = LEEG[tab];
  app.innerHTML = `<div class="seg" id="tabs"><button type="button" data-tab="lees" class="${tab === 'lees' ? 'on' : ''}">Leeslijst${lees.length ? ' (' + lees.length + ')' : ''}</button><button type="button" data-tab="gelezen" class="${tab === 'gelezen' ? 'on' : ''}">Gelezen</button><button type="button" data-tab="fav" class="${tab === 'fav' ? 'on' : ''}">★${favs.length ? ' ' + favs.length : ''}</button><button type="button" data-tab="recent" class="${tab === 'recent' ? 'on' : ''}">Opgezocht</button></div>
    ${lijst.length ? `<div class="list">${lijst.map(rijHTML).join('')}</div>` : `<div class="empty"><b>${leeg[0]}</b>${leeg[1]}</div>`}`;
}
function render() {
  if (view.k === 'thuis') return thuis();
  if (view.k === 'laden') { app.innerHTML = laden(view.tekst); return; }
  if (view.k === 'fout') { app.innerHTML = `<div class="empty"><b>Dat lukte niet</b>${esc(view.tekst)}<br><button class="btn q" data-a="thuis" type="button">Terug</button></div>`; return; }
  if (view.k === 'boek') {
    const rest = (view.lijst || []).filter(x => x.id !== view.d.id);
    app.innerHTML = boekHTML(view.d) + (rest.length ? `<div class="kopje"><h3>Of bedoel je…</h3><span class="muted small">tik voor de cijfers</span></div><div class="list">${rest.map(rijHTML).join('')}</div>` : '')
      + '<button class="btn q wide" data-a="thuis" type="button">Naar je lijsten</button>';
  }
}

// ------------------------------------------------------------------ zoeken
const gelukt = (p, veld) => (p.status === 'fulfilled' ? p.value[veld] : []);
/** Wat er na het zoeken te zien is: het eerste boek (de rest bewaard), of wat er mis ging. */
function gevonden(ol, gb) {
  const lijst = B.samenvoegen(gelukt(ol, 'docs'), gelukt(gb, 'items'));
  if (lijst.length) {
    onthoud(lijst[0]); lijst.slice(1).forEach(b => { data.cache[b.id] = { t: Date.now(), d: b }; }); save();
    return { k: 'boek', d: lijst[0], lijst: lijst.slice(0, 9) };
  }
  if (ol.status === 'rejected' && gb.status === 'rejected') return { k: 'fout', tekst: navigator.onLine === false ? 'Geen internet.' : 'Kon de boekensites niet bereiken. Probeer het zo nog eens.' };
  return { k: 'fout', tekst: 'Niets gevonden. Probeer de schrijver erbij, of het ISBN van de achterkant.' };
}
async function zoek(tekst) {
  const q = String(tekst || '').trim();
  if (!q) return;
  const nr = ++bezig;
  view = { k: 'laden', tekst: 'Zoeken naar ' + q + '…' }; render();
  const isbn = q.replace(/[^0-9Xx]/g, '');
  const vraag = /^(97[89])?\d{9}[\dXx]$/.test(isbn) && isbn.length >= 10 ? isbn : q;
  const [ol, gb] = await Promise.allSettled([haal(B.olUrl(vraag)), haal(B.gbUrl(vraag === isbn ? 'isbn:' + isbn : q))]);
  if (nr !== bezig) return;
  view = gevonden(ol, gb);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function openBoek(id) {
  const b = boekVan(id);
  if (!b) return;
  const vorige = view.k === 'boek' ? view.lijst : null;
  onthoud(b);
  view = { k: 'boek', d: b, lijst: vorige || [] };
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function inLijst(id, status) {
  const b = boekVan(id);
  let l = data.lijst.find(x => x.id === id);
  if (!l && b) { l = Object.assign({ id }, { titel: b.titel, auteur: b.auteur, jaar: b.jaar, cover: b.cover, s: b.s }); data.lijst.push(l); }
  if (l && status) l.status = status;
  return l;
}
function zet(id, status) {
  let l = data.lijst.find(x => x.id === id);
  if (l && l.status === status) { data.lijst = data.lijst.filter(x => x !== l); toast(status === 'lees' ? 'Van je leeslijst gehaald' : 'Niet meer bij Gelezen'); }
  else {
    l = inLijst(id, status);
    if (!l) return;
    l.t = Date.now();
    if (status === 'gelezen') { l.wanneer = Date.now(); if (window.W2Doe) W2Doe.verdien('boek', id); }
    toast(status === 'lees' ? 'Op je leeslijst' : 'Bij Gelezen gezet');
  }
  save(); render();
}
function fav(id) {
  const l = data.lijst.find(x => x.id === id) || inLijst(id, 'gelezen');
  if (!l) return;
  if (!l.status) l.status = 'gelezen';
  l.fav = !l.fav;
  toast(l.fav ? '★ Bij je favorieten' : 'Niet meer bij je favorieten');
  save(); render();
}
function mijnScore(id, n) {
  const l = data.lijst.find(x => x.id === id);
  if (!l) return;
  l.mijn = l.mijn === n ? 0 : n;
  if (l.mijn && window.W2Doe) W2Doe.verdien('boek', id);
  save(); render();
}
async function instellen() {
  const r = await sheet('Boekenscore', `
    <div class="uitleg">De cijfers komen van <b>Open Library</b> en <b>Google Books</b>: wat lezers het boek gemiddeld gaven (op 5). Goodreads deelt zijn cijfers niet meer met apps; de knop Goodreads ↗ opent het boek daar.</div>
    <div class="card"><b>📚 Boekenkast in het kasteel</b><label class="tvreg" style="margin-top:6px"><input type="checkbox" name="kast" ${data.kast === false ? '' : 'checked'}><span>Staat er een boekenkast in je kamer in Royal Lounge Castle, dan zien bezoekers daarin je favorieten (met jouw score) en je leeslijst. Niet wat je verder gelezen hebt. Zonder boekenkast ziet niemand iets.</span></label></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  data.kast = !!r.form.kast; save(); render();
}

// ------------------------------------------------------------------ bediening
$('#zoek').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); zoek($('#q').value); });
$('#gear').onclick = () => instellen();
const linkOpen = url => { if (!(window.W2 && W2.openLink && W2.openLink(url))) window.open(url, '_blank', 'noopener'); };
app.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { view = { k: 'thuis', tab: t.dataset.tab }; render(); return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a;
  if (Object.prototype.hasOwnProperty.call(DOE, a)) DOE[a](el.dataset.id, el);
});
const linkVan = (id, maak) => { const b = boekVan(id); if (b) linkOpen(maak(b)); };
/** Wat een knop doet, per data-a. */
const DOE = {
  open: id => openBoek(id),
  lees: id => zet(id, 'lees'),
  gelezen: id => zet(id, 'gelezen'),
  fav: id => fav(id),
  mijn: (id, el) => mijnScore(id, +el.dataset.n),
  goodreads: id => linkVan(id, B.goodreadsUrl),
  ol: id => linkVan(id, B.olLink),
  thuis: () => { view = { k: 'thuis', tab: view.tab || 'lees' }; render(); }
};
window.UIback = function () {
  if (view.k !== 'thuis') { view = { k: 'thuis', tab: 'lees' }; render(); return true; }
  return false;
};
render();
