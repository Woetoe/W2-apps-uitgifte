// film: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, toast } = UI;
const D = W2D, F = FILM, app = $('#app');
$('#back').innerHTML = icon('back');
$('#gear').innerHTML = icon('gear');
$('#zoek .btn').innerHTML = icon('search');
if (D.recent) D.recent('film');
if (!D.inApp) $('#back').href = '../index.html#samen';

const KEY = 'film';
let data = Object.assign({ sleutel: '', lijst: [], recent: [], cache: {} }, D.get(KEY, null) || {});
const save = () => D.set(KEY, data);
let soort = '', view = { k: 'thuis', tab: 'kijk' }, bezig = 0;

// ------------------------------------------------------------------ ophalen (tussenstation of eigen sleutel)
function bron() {
  const code = window.W2AI && W2AI.leesCode((W2AI.get() || {}).code);
  if (code) return { soort: 'code', code };
  if (data.sleutel) return { soort: 'sleutel' };
  return null;
}
/** Via het tussenstation van Wouter, of rechtstreeks bij OMDb met je eigen sleutel. */
function haalOmdb(b, q, signal) {
  if (b.soort === 'code') return fetch(W2AI.proxyUrl(b.code.sub) + '/film?' + q.toString(), { headers: { 'x-w2-code': b.code.code }, signal });
  return fetch('https://www.omdbapi.com/?apikey=' + encodeURIComponent(data.sleutel) + '&' + q.toString(), { signal });
}
function netFout(e) {
  if (e && e.name === 'AbortError') return 'Dat duurde te lang. Probeer het opnieuw.';
  return navigator.onLine === false ? 'Geen internet.' : 'Kon de filmgegevens niet bereiken. Heb je internet?';
}
async function omdb(params) {
  const b = bron();
  if (!b) throw new Error('GEEN_BRON');
  const q = new URLSearchParams();
  for (const k in params) if (params[k]) q.set(k, params[k]);
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  let r;
  try { r = await haalOmdb(b, q, ctl.signal); }
  catch (e) { throw new Error(netFout(e)); }
  finally { clearTimeout(timer); }
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.Response === 'False') throw new Error(F.foutTekst(r.status, j, b.soort === 'code'));
  return j;
}
const VERS = 7 * 86400000;
async function details(id, vers) {
  const c = data.cache[id];
  if (c && !vers && Date.now() - c.t < VERS) return c.d;
  const j = await omdb({ i: id, plot: 'short' });
  const d = F.titel(j);
  data.cache[id] = { t: Date.now(), d };
  // cache klein houden
  const ids = Object.keys(data.cache).sort((a, b) => data.cache[b].t - data.cache[a].t);
  ids.slice(80).forEach(x => { delete data.cache[x]; });
  bijwerkenInLijst(d);
  save();
  return d;
}
function bijwerkenInLijst(d) {
  const x = data.lijst.find(l => l.id === d.id);
  if (x) Object.assign(x, { titel: d.titel, jaar: d.jaar, soort: d.soort, poster: d.poster, c: d.c, s: d.s, t: Date.now() });
}
function onthoud(d) {
  data.recent = [d.id].concat(data.recent.filter(x => x !== d.id)).slice(0, 20);
  save();
}

// ------------------------------------------------------------------ tekenen
const posterHTML = (d, cls) => d.poster ? `<img class="poster ${cls || ''}" src="${esc(d.poster)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'poster ${cls || ''}',textContent:'🎬'}))">` : `<div class="poster ${cls || ''}">🎬</div>`;
const soortTekst = d => F.SOORT[d.soort] || '';
function filmHTML(d) {
  const c = d.c, o = F.oordeel(d.s), l = data.lijst.find(x => x.id === d.id);
  const sub = [d.jaar, soortTekst(d), d.duur, d.keuring, d.seizoenen ? d.seizoenen + ' seizoenen' : ''].filter(Boolean).map(esc).join(' · ');
  const oneens = F.oneens(c);
  return `<div class="card film">
    <div class="kop">${posterHTML(d)}<div><h2>${esc(d.titel)}</h2><div class="sub">${sub}</div>${d.genre ? `<div class="sub">${esc(d.genre)}</div>` : ''}</div></div>
    ${filmScores(d, c)}
    <div class="samen ${o.kleur}"><b>${d.s == null ? '?' : d.s}</b><span><em>${esc(o.tekst)}</em>Samen-score: IMDb en Rotten Tomatoes gemiddeld (op 100)</span></div>
    ${oneens ? `<div class="uitleg">⚖️ ${esc(oneens)}</div>` : ''}
    ${d.plot ? `<div class="plot">${esc(d.plot)} <small>(Engels, van OMDb)</small></div>` : ''}
    ${d.regie || d.spelers ? `<div class="meta">${d.regie ? `<b>Regie</b> ${esc(d.regie)}<br>` : ''}${d.spelers ? `<b>Met</b> ${esc(d.spelers)}` : ''}</div>` : ''}
    ${window.W2TVApp && window.W2TVApp.zoekTitel ? `<a class="btn" data-tv-eerst href="../iptv/index.html#film=${esc(d.id)}">▶ Kijken</a>` : ''}
    ${filmLijst(d, l)}
    <div class="btns k"><button class="btn q" data-a="imdb" data-id="${esc(d.id)}">IMDb ↗</button><button class="btn q" data-a="rt" data-t="${esc(d.titel)}">Rotten Tomatoes ↗</button><button class="btn q ic" data-a="ververs" data-id="${esc(d.id)}" aria-label="Opnieuw ophalen">${icon('refresh')}</button></div>
  </div>`;
}

/** IMDb- en Rotten Tomatoes-score van een film, met Metacritic eronder. */
function filmScores(d, c) {
  const sc = (cls, naam, waarde, klein) => `<div class="sc ${cls}${waarde == null ? ' leeg' : ''}"><span>${naam}</span><b>${waarde == null ? '–' : waarde}</b><small>${klein || ''}</small></div>`;
  const rtW = c.rt == null ? null : (c.rt >= 60 ? '🍅' : '🟢') + c.rt + '%';
  const via = c.via || {}, wdKlein = k => (via[k] === 'wikidata' ? ' · <i class="via">via Wikidata</i>' : '');
  // OMDb heeft bij series en nieuwere films vaak geen Rotten Tomatoes: dan zoeken we het bij Wikidata, en anders de knop om het daar te bekijken
  const zoekt = wdBezig.has(d.id);
  return `<div class="scores">${sc('imdb', 'IMDb', c.imdb == null ? null : c.imdb.toFixed(1).replace('.', ','), c.stemmen ? F.kort(c.stemmen) + ' stemmen' : 'publiek')}${c.rt != null ? sc('rt', 'Rotten T.', rtW, (c.rt >= 60 ? 'vers' : 'rot') + (via.rt ? '' : ' · critici') + wdKlein('rt'))
      : `<button type="button" class="sc rt zoek" data-a="rt" data-t="${esc(d.titel)}"><span>Rotten T.</span><b>Bekijk op Rotten Tomatoes ↗</b><small>${zoekt ? 'even zoeken bij Wikidata…' : 'niet bij OMDb'}</small></button>`}</div>
    ${c.mc != null ? `<div class="mc-klein">Metacritic <b>${c.mc}</b> · critici${wdKlein('mc')}</div>` : ''}`;
}

// ------------------------------------------------------------------ Rotten Tomatoes en Metacritic uit Wikidata
// Ontbreekt een van beide bij OMDb, dan kijken we (één keer per titel, daarna in de cache) bij Wikidata.
const wdBezig = new Set(), wdMislukt = new Set();
async function vulAan(d) {
  if (!F.wikidataNodig(d) || wdBezig.has(d.id) || wdMislukt.has(d.id)) return;
  wdBezig.add(d.id);
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 10000);
  let nieuw = null;
  try { nieuw = F.aanvullen(d, await F.haalWikidata(d.id, (u, o) => fetch(u, o), ctl.signal)); }
  catch (e) { wdMislukt.add(d.id); }      // geen internet of Wikidata even weg: deze keer de knop, de volgende keer opnieuw
  finally { clearTimeout(timer); wdBezig.delete(d.id); }
  if (nieuw) {
    if (data.cache[d.id]) data.cache[d.id].d = nieuw;
    bijwerkenInLijst(nieuw);
    save();
  }
  if (view.k === 'film' && view.d && view.d.id === d.id) { view.d = nieuw || view.d; render(); }
}

/** Kijklijst-, gezien- en favorietknoppen, en je eigen cijfer als je hem gezien hebt. */
/** Jouw eigen score (alleen bij Gezien). */
function mijnScoreHTML(d, l) {
  return `<div class="mijn"><span>Jouw score${l.mijn ? ': ' + l.mijn + '/10' : ''}</span><div class="cijfers">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button type="button" data-a="mijn" data-id="${esc(d.id)}" data-n="${n}" class="${l.mijn === n ? 'on' : ''}" aria-label="${n} van 10">${n}</button>`).join('')}</div></div>`;
}
function filmLijst(d, l) {
  const st = l ? l.status : '', fav = Boolean(l && l.fav);
  return `<div class="btns k"><button class="btn ${st === 'kijk' ? 'on' : 'q'}" data-a="kijk" data-id="${esc(d.id)}">${st === 'kijk' ? '✓ Op kijklijst' : '＋ Kijklijst'}</button><button class="btn ${st === 'gezien' ? 'on' : 'q'}" data-a="gezien" data-id="${esc(d.id)}">${st === 'gezien' ? '✓ Gezien' : '👁 Gezien'}</button></div>
    <div class="btns k"><button class="btn q fav ${fav ? 'on' : ''}" data-a="fav" data-id="${esc(d.id)}">${fav ? '★ Favoriet' : '☆ Favoriet'}</button></div>
    ${st === 'gezien' ? mijnScoreHTML(d, l) : ''}`;
}
/** Kleine cijfers rechts in een rij: IMDb, Rotten Tomatoes en de samengestelde score. */
function miniHTML(d) {
  if (!d.c) return '';
  const c = d.c;
  return `<span class="mini">${c.imdb != null ? `<i class="i">${c.imdb.toFixed(1).replace('.', ',')}</i>` : ''}${c.rt != null ? `<i class="r">${c.rt}%</i>` : ''}<b>${d.s == null ? '' : d.s}</b></span>`;
}
function eigenExtra(l, extra) {
  if (!l || !(l.fav || l.mijn)) return extra;
  return [l.fav ? '★' : '', l.mijn ? 'jij ' + l.mijn + '/10' : '', extra].filter(Boolean).join(' · ');
}
function rijHTML(d, extra) {
  const l = data.lijst.find(x => x.id === d.id);
  extra = eigenExtra(l, extra);
  return `<button class="row" data-a="open" data-id="${esc(d.id)}" type="button">${posterHTML(d)}<div class="grow"><b>${esc(d.titel)}</b><span class="sub">${[d.jaar, soortTekst(d)].filter(Boolean).map(esc).join(' · ')}${extra ? ' · ' + esc(extra) : ''}</span></div>
    ${miniHTML(d)}</button>`;
}
const laden = t => `<div class="laden"><i></i>${esc(t || 'Ophalen…')}</div>`;
function geenBronHTML() {
  return `<div class="empty"><b>Nog even instellen</b>Filmscore haalt de cijfers op bij OMDb. Heb je een code van Wouter (Instellingen › Claude), dan werkt het meteen${bron() ? '' : '; die staat nog niet op deze telefoon'}. Of vul een eigen gratis OMDb-sleutel in.<br><button class="btn" data-a="instellen" type="button">Instellen</button></div>`;
}
function thuis() {
  const tab = view.tab;
  const kijk = data.lijst.filter(x => x.status === 'kijk').sort((a, b) => (b.s == null ? -1 : b.s) - (a.s == null ? -1 : a.s));
  const gezien = data.lijst.filter(x => x.status === 'gezien').sort((a, b) => (b.wanneer || 0) - (a.wanneer || 0));
  const recent = data.recent.map(id => data.cache[id] && data.cache[id].d).filter(Boolean);
  const favs = data.lijst.filter(x => x.fav).sort((a, b) => (b.mijn || 0) - (a.mijn || 0) || (b.s || 0) - (a.s || 0));
  const lijst = { kijk, gezien, fav: favs }[tab] || recent;
  const leegTekst = LEEG_TEKST[tab];
  app.innerHTML = `${bron() ? '' : geenBronHTML()}
    <a class="card" href="../tvavond/index.html#kijken" style="display:block;color:inherit;text-decoration:none"><b>🍿 Samen kiezen wat we kijken</b><div class="muted small">Veeg allebei op je eigen telefoon. Zeggen jullie allebei ja, dan is het een match.</div></a>
    ${tabsHTML(tab, kijk, favs)}
    ${lijst.length ? `<div class="list">${lijst.map(d => rijHTML(d)).join('')}</div>` : `<div class="empty"><b>${leegTekst[0]}</b>${leegTekst[1]}</div>`}`;
}
const LEEG_TEKST = { fav: ['Nog geen favorieten', 'Tik bij een film of serie op ☆ Favoriet. Heb je een tv in je kamer in het kasteel, dan zien bezoekers je favorieten en kijklijst.'], kijk: ['Je kijklijst is leeg', 'Zoek een film of serie en tik op ＋ Kijklijst. Hier staan ze dan op volgorde van score: bovenaan wat je vanavond het beste kunt kijken.'], gezien: ['Nog niets gezien', 'Tik bij een film op 👁 Gezien.'], recent: ['Nog niets opgezocht', 'Typ hierboven een titel. Je ziet meteen IMDb, Rotten Tomatoes en Metacritic naast elkaar.'] };
function tabsHTML(tab, kijk, favs) {
  return `<div class="seg" id="tabs"><button type="button" data-tab="kijk" class="${tab === 'kijk' ? 'on' : ''}">Kijklijst${kijk.length ? ' (' + kijk.length + ')' : ''}</button><button type="button" data-tab="gezien" class="${tab === 'gezien' ? 'on' : ''}">Gezien</button><button type="button" data-tab="fav" class="${tab === 'fav' ? 'on' : ''}">★${favs.length ? ' ' + favs.length : ''}</button><button type="button" data-tab="recent" class="${tab === 'recent' ? 'on' : ''}">Opgezocht</button></div>`;
}
function render() {
  if (view.k === 'thuis') return thuis();
  if (view.k === 'laden') { app.innerHTML = laden(view.tekst); return; }
  if (view.k === 'fout') { app.innerHTML = `<div class="empty"><b>Dat lukte niet</b>${esc(view.tekst)}<br><button class="btn q" data-a="thuis" type="button">Terug</button></div>`; return; }
  if (view.k === 'film') {
    vulAan(view.d);   // loopt op de achtergrond; tot dan staat er 'even zoeken bij Wikidata…'
    const rest = (view.lijst || []).filter(x => x.id !== view.d.id);
    app.innerHTML = filmHTML(view.d) + (rest.length ? `<div class="kopje"><h3>Of bedoel je…</h3><span class="muted small">tik voor de cijfers</span></div><div class="list">${rest.map(d => rijHTML(d)).join('')}</div>` : '')
      + '<button class="btn q wide" data-a="thuis" type="button">Naar je lijsten</button>';
    return;
  }
  if (view.k === 'resultaten') {
    app.innerHTML = `<div class="kopje"><h3>Gevonden</h3><span class="muted small">tik voor de cijfers</span></div><div class="list">${view.lijst.map(d => rijHTML(d)).join('')}</div>`;
  }
}

// ------------------------------------------------------------------ zoeken
/** Wat je na het zoeken ziet: de beste film (met andere titels), alleen de lijst, of waarom het niet lukte. */
function zoekUitslag(beste, lijst) {
  const anderen = lijst.status === 'fulfilled' ? (lijst.value.Search || []).map(F.titel).filter(d => d.id) : [];
  if (beste.status === 'fulfilled') {
    const d = F.titel(beste.value);
    data.cache[d.id] = { t: Date.now(), d }; bijwerkenInLijst(d); onthoud(d);
    return { k: 'film', d, lijst: anderen.slice(0, 8) };
  }
  if (anderen.length) return { k: 'resultaten', lijst: anderen };
  if (beste.reason && beste.reason.message === 'GEEN_BRON') return { k: 'fout', tekst: 'Filmscore is nog niet ingesteld.' };
  return { k: 'fout', tekst: (beste.reason || lijst.reason || {}).message || 'Niets gevonden.' };
}
async function zoek(tekst) {
  const z = F.leesZoek(tekst);
  if (!z.titel) return;
  if (!bron()) { const ok = await instellen(); if (!ok || !bron()) return; }
  const nr = ++bezig;
  view = { k: 'laden', tekst: 'Zoeken naar ' + z.titel + '…' }; render();
  const p = { y: z.jaar, type: soort };
  // tegelijk: de beste match met alle cijfers, en de lijst met andere titels
  let [beste, lijst] = await Promise.allSettled([omdb(Object.assign({ t: z.titel, plot: 'short' }, p)), omdb(Object.assign({ s: z.titel }, p))]);
  // jaartal hoorde misschien bij de titel ("Wonder Woman 1984"): dan zonder jaartal
  if (beste.status === 'rejected' && z.jaar && beste.reason.message !== 'GEEN_BRON') [beste] = await Promise.allSettled([omdb({ t: tekst.trim(), type: soort, plot: 'short' })]);
  if (nr !== bezig) return;
  view = zoekUitslag(beste, lijst);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
async function openFilm(id, vers) {
  const nr = ++bezig;
  const vorige = view.k === 'film' || view.k === 'resultaten' ? view.lijst : null;
  const c = data.cache[id];
  if (!c || vers) { view = { k: 'laden', tekst: 'Cijfers ophalen…' }; render(); }
  try {
    const d = await details(id, vers);
    if (nr !== bezig) return;
    onthoud(d);
    view = { k: 'film', d, lijst: vorige || [] };
  } catch (e) { if (nr !== bezig) return; view = { k: 'fout', tekst: e.message === 'GEEN_BRON' ? 'Filmscore is nog niet ingesteld.' : e.message }; }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function bekendeFilm(id) {
  if (data.cache[id] && data.cache[id].d) return data.cache[id].d;
  return view.d && view.d.id === id ? view.d : null;
}
function zet(id, status) {
  const d = bekendeFilm(id);
  if (!d) return;
  const l = data.lijst.find(x => x.id === id);
  if (l && l.status === status) { data.lijst = data.lijst.filter(x => x !== l); toast(status === 'kijk' ? 'Van je kijklijst gehaald' : 'Niet meer bij Gezien'); }
  else zetOp(l, id, d, status);
  save(); render();
}
/** Op de kijklijst of bij Gezien zetten (Gezien levert kasteelpunten op). */
function zetOp(l, id, d, status) {
  if (!l) { l = { id }; data.lijst.push(l); }
  Object.assign(l, { titel: d.titel, jaar: d.jaar, soort: d.soort, poster: d.poster, c: d.c, s: d.s, status, t: Date.now() });
  if (status === 'gezien') l.wanneer = Date.now();
  toast(status === 'kijk' ? 'Op je kijklijst' : 'Bij Gezien gezet');
  if (status === 'gezien' && window.W2Doe) W2Doe.verdien('film', id);
}
/** Favoriet aan/uit. Nog niet in je lijst? Dan komt hij bij Gezien. */
function fav(id) {
  const d = (data.cache[id] && data.cache[id].d) || (view.d && view.d.id === id ? view.d : null);
  let l = data.lijst.find(x => x.id === id);
  if (!l) {
    if (!d) return;
    l = { id, status: 'gezien', wanneer: Date.now() }; data.lijst.push(l);
    Object.assign(l, { titel: d.titel, jaar: d.jaar, soort: d.soort, poster: d.poster, c: d.c, s: d.s, t: Date.now() });
  }
  l.fav = !l.fav;
  toast(l.fav ? '★ Bij je favorieten' : 'Niet meer bij je favorieten');
  save(); render();
}
/** Jouw eigen score (1–10). Nog een keer op hetzelfde cijfer = weghalen. */
function mijnScore(id, n) {
  const l = data.lijst.find(x => x.id === id);
  if (!l) return;
  l.mijn = l.mijn === n ? 0 : n;
  if (l.mijn && window.W2Doe) W2Doe.verdien('film', id);
  save(); render();
}

// ------------------------------------------------------------------ instellen
/** De link naar OMDb en de knop naar Claude in het instelblad. */
function instelKnoppen(s) {
  const l = $('#omdblink', s.el); if (l) l.onclick = e => { if (window.W2 && W2.openLink && W2.openLink(l.href)) e.preventDefault(); };
  const cb = $('#claude', s.el); if (cb) cb.onclick = async () => { s.close(null); if (await W2AI.instellen('Met de code van Wouter zoekt Filmscore via zijn tussenstation; Claude leest ook foto\'s in andere onderdelen.')) render(); };
}
async function instellen() {
  const code = window.W2AI && W2AI.leesCode((W2AI.get() || {}).code);
  const s = sheet('Filmscore instellen', `
    <div class="uitleg">De cijfers komen van <b>OMDb</b>, een gratis filmdatabase met IMDb, Rotten Tomatoes en Metacritic erin. Mist daar Rotten Tomatoes of Metacritic (vaak bij series en nieuwe films), dan kijkt Filmscore bij <b>Wikidata</b> (open gegevens, zonder sleutel).</div>
    <div class="card"><b>1. Code van Wouter</b><div class="uitleg">${code ? '✅ Staat op deze telefoon. Je zoekt via het tussenstation van Wouter (200 keer per dag).' : 'Nog niet ingesteld. Heb je er een gekregen? Zet hem bij Instellingen › Claude (of bij het tandwiel van Voorraadkast/Bierkeuze).'}</div>${code ? '' : '<button class="btn q wide" type="button" id="claude" style="margin-top:8px">Code invullen</button>'}</div>
    <div class="card"><b>2. Of een eigen gratis sleutel</b><div class="uitleg">Vraag er een aan op <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noopener" id="omdblink">omdbapi.com/apikey.aspx</a> (kies FREE, 1000 per dag), klik op de link in de mail en plak de sleutel hier.${code ? ' Wordt alleen gebruikt als er geen code van Wouter is.' : ''}</div>
      <input class="in" name="sleutel" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="bv. 1a2b3c4d" value="${esc(data.sleutel)}" style="margin-top:8px"></div>
    <div class="card"><b>📺 Tv in het kasteel</b><label class="tvreg" style="margin-top:6px"><input type="checkbox" name="tv" ${data.tv === false ? '' : 'checked'}><span>Staat er een tv in je kamer in Royal Lounge Castle, dan zien bezoekers daarop je favorieten (met jouw score) en je kijklijst. Niet wat je verder gezien hebt. Zonder tv ziet niemand iets.</span></label></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.sleutel.trim() && !/^[a-z0-9]{6,12}$/i.test(f.sleutel.trim()) ? 'Een OMDb-sleutel is 8 letters/cijfers, bv. 1a2b3c4d' : '' }]);
  instelKnoppen(s);
  const r = await s.done;
  if (r.value !== 'ok') return false;
  await instellingBewaren(r.form, code);
  render();
  return true;
}
/** Sleutel en tv-keuze bewaren; een nieuwe eigen sleutel meteen even proberen. */
async function instellingBewaren(form, code) {
  data.sleutel = (form.sleutel || '').trim();
  data.tv = !!form.tv;
  save();
  if (code || !data.sleutel) return;
  toast('Controleren…', 6000);
  try { await omdb({ i: 'tt0111161' }); toast('De sleutel werkt'); } catch (e) { toast(e.message, 4500); }
}

// ------------------------------------------------------------------ bediening
$('#zoek').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); zoek($('#q').value); });
$('#soort').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  soort = b.dataset.v; $$('#soort button').forEach(x => x.classList.toggle('on', x === b));
  if ($('#q').value.trim() && view.k !== 'thuis') zoek($('#q').value);
});
$('#gear').onclick = () => instellen();
const linkOpen = url => { if (!(window.W2 && W2.openLink && W2.openLink(url))) window.open(url, '_blank', 'noopener'); };
/** Knoppen (data-a) op de pagina. */
const KLIK = {
  open: id => openFilm(id),
  ververs: id => openFilm(id, true),
  kijk: id => zet(id, 'kijk'),
  gezien: id => zet(id, 'gezien'),
  fav: id => fav(id),
  mijn: (id, el) => mijnScore(id, +el.dataset.n),
  imdb: id => linkOpen(F.imdbUrl(id)),
  rt: (id, el) => linkOpen(F.rtUrl(el.dataset.t)),
  instellen: () => instellen(),
  thuis: () => { view = { k: 'thuis', tab: view.tab || 'kijk' }; render(); },
};
app.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { view = { k: 'thuis', tab: t.dataset.tab }; render(); return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a;
  if (Object.prototype.hasOwnProperty.call(KLIK, a)) KLIK[a](el.dataset.id, el);
});
window.UIback = function () {
  if (view.k !== 'thuis') { view = { k: 'thuis', tab: 'kijk' }; render(); return true; }
  return false;
};
render();
