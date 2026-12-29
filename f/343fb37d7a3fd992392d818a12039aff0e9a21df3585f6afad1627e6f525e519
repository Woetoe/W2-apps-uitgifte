// wereldprik: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global AardeGL, Bol, WPOsm, daagUit, laadStand, meldHs, nieuweUitdaging, openUitdaging, plaatsOpen, plakSheet, sluitSpel,
   tekenHs, tekenStand, titelVan, uitdagingLijst -- namen uit de andere scripts van deze pagina */
/* exported LINK, ST, standBezig, standData, standTab -- gebruikt door de andere scripts van deze pagina */
'use strict';
const E = window.WEPR, P = window.WP_PLEKKEN, G = window.WPGEO;
const app = document.getElementById('app');
const esc = window.W2Spel.esc;
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

// ------------------------------------------------------------------ opslag
const KEY = 'wereldprik';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || {};
S.dagen = S.dagen || {}; S.beste = S.beste || {}; S.uitdagingen = S.uitdagingen || {}; S.gepost = S.gepost || {};
if (S.delen == null) S.delen = true;
S.levels = S.levels || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };

function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 2200);
}

// ------------------------------------------------------------------ kaartgegevens
const K110 = window.WP_KAART110;
const LAND110 = G.feature(K110, K110.objects.countries);
const haal = src => new Promise((ja, nee) => { const s = document.createElement('script'); s.src = src; s.onload = ja; s.onerror = nee; document.head.appendChild(s); });
let LAND50 = null, laden50 = null;
function laad50() {
  if (LAND50) return Promise.resolve();
  if (laden50) return laden50;
  laden50 = new Promise((ok, fout) => {
    haal('kaart50.js').then(() => {
      const K = window.WP_KAART50; LAND50 = G.feature(K, K.objects.countries);
      ok(); bol && bol.teken();
    }, () => { laden50 = null; fout(new Error('kaart niet geladen')); });
  });
  return laden50;
}
let LANDLIJST = null;              // voor "Landen van de wereld": [{naam, f}]
// ------------------------------------------------------------------ in welk land ligt een punt? (landwijzer.js)
const LW = window.WPLandwijzer.maak(() => (LAND50 || LAND110).features);
const randVan = LW.randVan;

// ------------------------------------------------------------------ de aarde als kaart (gemaakt uit NASA Blue Marble en Natural Earth, publiek domein; tools/wereldprik/maak-kaart.py)
// Eén keer inladen als pixels; daarna tekent de bol elke pixel zelf (orthografische projectie terugrekenen).
let AARDE = null, aardeLaden = null;
/** Alleen als de grafische chip het niet kan (pagina-gl.js): de kaart als pixels, dan tekent de bol elke pixel zelf. */
function aardePixels(im) {
  try {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), hw = c.width >> 1, hh = c.height >> 1;
    const uit = { w: c.width, h: c.height, px: new Uint32Array(d.data.buffer), half: null };
    // de halve kaart voor als de hele bol in beeld is (anders gaat het fijne reliëf flikkeren)
    x.imageSmoothingQuality = 'high'; x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, 0, hw, hh);
    uit.half = { w: hw, h: hh, px: new Uint32Array(x.getImageData(0, 0, hw, hh).data.buffer) };
    c.width = c.height = 0;                    // geheugen meteen teruggeven
    return uit;
  } catch (e) { return null; /* plaatje lezen kan niet: dan de eenvoudige kaart */ }
}
function laadAarde() {
  if (aardeLaden) return aardeLaden;
  // rivieren en scherpe kust: lukt dat niet, dan blijft de kaart gewoon zonder
  for (const f of ['rivieren.js', 'oevers.js']) haal(f).then(() => bol && bol.teken(), () => {});
  aardeLaden = new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      const zelf = () => { AARDE = aardePixels(im); bol && bol.teken(); };
      AardeGL.kaart(im, zelf, () => bol && bol.teken()).then(goed => { if (!goed && !AARDE) zelf(); ok(); bol && bol.teken(); });
    };
    im.onerror = () => ok();
    im.src = 'aarde.jpg';
  });
  return aardeLaden;
}
let LANDGROOT = null;               // voor de levels: grootste landen eerst
function landenGroot() {
  if (!LANDGROOT) LANDGROOT = landen().slice().sort((a, b) => G.geoArea(b.f) - G.geoArea(a.f) || a.naam.localeCompare(b.naam));
  return LANDGROOT;
}
function landen() {
  if (!LANDLIJST) LANDLIJST = LAND50.features.filter(f => E.LANDEN[f.properties.n]).map(f => {
    const c = G.geoCentroid(f);
    return { naam: E.LANDEN[f.properties.n], land: 'Tik ergens in het land', lat: c[1], lon: c[0], f };
  }).sort((a, b) => a.naam.localeCompare(b.naam));
  return LANDLIJST;
}

let bol = null;

// ------------------------------------------------------------------ stand met je groepen
const ST = window.WPStand;
let standTab = 'vandaag', standData = null, standBezig = false;


// ------------------------------------------------------------------ uitdagingen
const LINK = 'https://woetoe.github.io/W2-apps-uitgifte/web/wereldprik/index.html#u=';

/** De kaart van de puzzel van vandaag: je uitslag, of een knop om (verder) te spelen. */
function dagKaart(vd, puz, r) {
  if (r && r.klaar) {
    return `<div class="k">Puzzel #${puz.nr} · gespeeld</div>
      <div class="big">${r.totaal}<small> / 1000</small></div>
      <div class="blocks">${r.uit.map(u => E.kleur(u ? u.p : 0)).join('')}</div>
      <div class="count" id="aftel"></div>
      <div class="btnrow"><button class="btn quiet" data-a="bekijk">Bekijk</button><button class="btn" data-a="deel">Delen</button></div>`;
  } else {
    const bezig = r && r.uit && r.uit.some(Boolean);
    return `<div class="k">Puzzel #${puz.nr} · ${esc(E.mooi(vd, true))}</div>
      <h2>Vijf plekken op de wereld</h2>
      <p class="d">${bezig ? 'Je bent bij ronde ' + (r.uit.filter(Boolean).length + 1) + ' van 5.' : 'Van makkelijk naar moeilijk. De laatste rondes tellen dubbel en driedubbel, samen maximaal 1000 punten.'}</p>
      <button class="btn" data-a="dag">${bezig ? 'Verder spelen' : 'Spelen'}</button>`;
  }
}

function thuis() {
  sluitSpel();
  const vd = E.vandaag(), puz = E.dagPuzzel(vd), r = S.dagen[vd];
  const stat = E.statistiek(S.dagen, vd);
  const kaart = dagKaart(vd, puz, r);
  const dagen = [];
  for (let i = 1; i <= 7; i++) {
    const d = E.plusDagen(vd, -i); if (E.nummer(d) < 1) break;
    const x = S.dagen[d];
    dagen.push(`<button class="day" data-a="oud" data-d="${d}"><b>#${E.nummer(d)}</b><span>${esc(E.mooi(d))}</span>${x && x.klaar ? '<i>' + x.totaal + '</i>' : '<span>spelen</span>'}</button>`);
  }
  app.innerHTML = `<div class="wrap">
    <div class="top"><button class="back" data-a="exit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>W2 Apps</button>
      <button class="iconbtn" data-a="uitleg" aria-label="Zo speel je"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.5"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg></button></div>
    <div class="hero"><div><h1>Wereldprik</h1><p>Elke dag vijf plekken, elk met een verhaal. Prik zo dichtbij als je kunt.</p></div>${LOGO}</div>
    <div class="today">${kaart}</div>
    <div id="hsrij"></div>
    <div id="groepstand"></div>
    ${stat.gespeeld ? `<button class="statrow" data-a="stats" style="border:0;background:none;padding:0">
      <div class="stat"><b>${stat.reeks}🔥</b><span>reeks</span></div><div class="stat"><b>${stat.gespeeld}</b><span>gespeeld</span></div>
      <div class="stat"><b>${stat.gemiddeld}</b><span>gemiddeld</span></div><div class="stat"><b>${stat.beste}</b><span>beste</span></div></button>` : ''}
    ${dagen.length ? `<div class="sec">Eerdere puzzels</div><div class="days">${dagen.join('')}</div>` : ''}
    <div class="sec">Levels</div>
    <div class="worlds">${LV.WERELDEN.map(w => { const v = wereldVoortgang(w); return `<button class="world" data-a="wereld" data-id="${esc(w.id)}"><span class="em">${esc(w.emoji)}</span><b>${esc(w.naam)}</b><span>⭐ ${v.sterren} / ${v.max}${v.klaar ? ' · klaar 👑' : ' · level ' + v.volgende}</span><i class="pb"><i style="width:${Math.round(100 * v.sterren / v.max)}%;background:${esc(w.kleur)}"></i></i></button>`; }).join('')}</div>
    <div class="sec">Uitdagen</div>
    <button class="choice" data-a="uitdaag"><span class="ic">⚔️</span><span><b>Daag iemand uit</b><span>Speel 5 nieuwe plekken en stuur ze door via WhatsApp</span></span></button>
    <button class="choice" data-a="plak"><span class="ic">📩</span><span><b>Uitdaging openen</b><span>Plak het bericht dat je kreeg</span></span></button>
    ${uitdagingLijst()}
    <div class="sec">Reizen door de geschiedenis</div>
    ${P.reizen.map(t => `<button class="trip" data-a="reis" data-id="${esc(t.id)}"><i class="stripe" style="background:${esc(t.kleur)}"></i><span class="tx"><b>${esc(t.naam)}</b><span>${esc(t.jaar)} · ${t.stops.length} stops</span>${S.beste['reis-' + t.id] != null ? `<em>Beste: ${S.beste['reis-' + t.id]} / ${t.stops.length * 100}</em>` : ''}</span></button>`).join('')}
    <div class="sec">Vrij oefenen</div>
    ${P.themas.map(t => `<button class="choice" data-a="oefen" data-id="${esc(t.id)}"><span class="ic">${ICON[t.id] || '🌍'}</span><span><b>${esc(t.naam)}</b><span>${esc(t.sub)}</span></span>${S.beste['oefen-' + t.id] != null ? `<em>${S.beste['oefen-' + t.id]}</em>` : ''}</button>`).join('')}
    <p class="note" style="text-align:center">Aarde: NASA Blue Marble. Landen: Natural Earth. Beide publiek domein. Ingezoomd: OpenStreetMap, via OpenFreeMap en OpenMapTiles. Zonder internet werkt alles ook, met een minder fijne kaart.</p>
  </div>`;
  aftellen();
  tekenStand(); laadStand();
  /** Wat een knop op het beginscherm doet, per data-a. */
  const THUIS = {
    exit: () => { W2.terug('../index.html'); },
    tab: b => { standTab = b.dataset.t; tekenStand(); },
    delen: () => { S.delen = !S.delen; save(); tekenStand(); if (S.delen) laadStand(); },
    uitdaag: () => nieuweUitdaging(),
    wereld: b => wereldScherm(b.dataset.id),
    plak: () => plakSheet(),
    ud: b => { const k = b.dataset.k, u = S.uitdagingen[k], tg = u.tegen.slice().sort((x, y) => y.t - x.t)[0]; openUitdaging({ k, naam: tg.naam, p: tg.p }); },
    uitleg: () => uitleg(),
    stats: () => stats(),
    dag: () => start(E.dagPuzzel(vd)),
    oud: b => { const d = b.dataset.d, x = S.dagen[d]; if (x && x.klaar) uitslag(E.dagPuzzel(d), x.uit); else start(E.dagPuzzel(d)); },
    bekijk: () => uitslag(puz, r.uit),
    deel: () => deel(puz, r.uit),
    reis: b => reisIntro(P.reizen.find(t => t.id === b.dataset.id)),
    oefen: b => oefen(P.themas.find(t => t.id === b.dataset.id))
  };
  app.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (Object.prototype.hasOwnProperty.call(THUIS, b.dataset.a)) THUIS[b.dataset.a](b);
  };
  tekenHs();
}
const ICON = { europa: '🏰', wereld: '🗺️', nederland: '🌷', wonderen: '🏛️', cariben: '🦜', veldslagen: '⚔️', landen: '🧭' };
const LOGO = `<svg viewBox="0 0 84 84" aria-hidden="true"><defs><radialGradient id="lg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#1d5a8f"/><stop offset="1" stop-color="#0a2542"/></radialGradient></defs>
  <circle cx="40" cy="44" r="32" fill="url(#lg)"/><path d="M18 34c6-6 14-4 18 0s4 10 10 10 10 6 8 12-10 8-14 4-10-2-14-6-12-14-8-20zM52 20c6 0 12 4 14 10-4 2-8-2-12-2s-6-6-2-8z" fill="#d8c79c"/>
  <circle cx="40" cy="44" r="32" fill="none" stroke="#9cc4f066" stroke-width="1.5"/>
  <path d="M60 16v22" stroke="#f4f4f4" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="13" r="8" fill="#ff6b4a" stroke="#7a1e0e" stroke-width="1.5"/><circle cx="57.5" cy="10.5" r="2.4" fill="#ffd0c4"/></svg>`;

let aftelTimer = 0;
function aftellen() {
  clearInterval(aftelTimer);
  const el = document.getElementById('aftel'); if (!el) return;
  const t = () => {
    if (!document.body.contains(el)) return clearInterval(aftelTimer);
    const nu = new Date(), m = new Date(nu); m.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.round((m - nu) / 1000));
    if (s === 0) return thuis();
    el.textContent = 'Nieuwe puzzel over ' + Math.floor(s / 3600) + ' u ' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ' min';
  };
  t(); aftelTimer = setInterval(t, 20000);
}

function sheet(html, bind) {
  const sc = document.createElement('div'); sc.className = 'scrim';
  sc.innerHTML = `<div class="sheet" role="dialog">${html}</div>`;
  document.body.appendChild(sc);
  const dicht = () => sc.remove();
  sc.addEventListener('click', e => { if (e.target === sc || e.target.closest('[data-x]')) dicht(); });
  bind && bind(sc, dicht);
  return dicht;
}
function uitleg() {
  sheet(`<div class="sheet-head"><h2>Zo speel je</h2><button class="iconbtn" data-x aria-label="Sluiten">✕</button></div>
    <p>Je krijgt een plek en het land. De wereldbol is een echte satellietfoto, zonder grenzen. Zoom je in, dan zie je steeds meer: steden, wegen en uiteindelijk straten. De namen verschijnen pas na je prik. <b>Draai de wereldbol</b> met één vinger, <b>zoom</b> met twee vingers (of de knoppen + en −) en <b>tik</b> waar je denkt dat hij ligt. Twee keer snel tikken zoomt daar in. Staat de speld net verkeerd? <b>Sleep</b> hem naar de goede plek. Klopt je speld? Tik op <b>Prik hier</b>. Daarna zie je hoe ver je ernaast zat en of je in het goede land prikte.</p>
    <p>Hoe dichterbij, hoe meer punten: binnen 25 km krijg je 100, op 250 km nog ruim 80, op 1000 km zo'n 50.</p>
    <p><b>Puzzel van de dag:</b> elke dag om middernacht vijf nieuwe plekken, voor iedereen dezelfde. Ronde 3 telt dubbel, ronde 4 en 5 driedubbel: maximaal 1000 punten. Speel je hem op de dag zelf, dan groeit je reeks 🔥.</p>
    <p>Na elke ronde lees je het verhaal achter de plek. Je uitslag kun je delen, zonder te verklappen waar de plekken liggen.</p>
    <p><b>Reizen door de geschiedenis</b> volgen echte reizen stop voor stop, zoals Nellie Bly in 72 dagen rond de wereld. Bij <b>Oefenen</b> speel je zo vaak je wilt.</p>
    <button class="btn" data-x>Begrepen</button>`);
}
function stats() {
  const s = E.statistiek(S.dagen, E.vandaag()), max = Math.max(1, ...s.verdeling);
  const lab = ['0–199', '200–399', '400–599', '600–799', '800+'];
  sheet(`<div class="sheet-head"><h2>Statistiek</h2><button class="iconbtn" data-x aria-label="Sluiten">✕</button></div>
    <div class="statrow"><div class="stat"><b>${s.gespeeld}</b><span>gespeeld</span></div><div class="stat"><b>${s.reeks}</b><span>reeks</span></div>
      <div class="stat"><b>${s.langste}</b><span>langste reeks</span></div><div class="stat"><b>${s.gemiddeld}</b><span>gemiddeld</span></div></div>
    <div class="hist">${s.verdeling.map((n, i) => `<div><b>${n}</b><i style="height:${Math.round(78 * n / max)}%"></i><span>${lab[i]}</span></div>`).join('')}</div>
    <p class="note">Beste score: ${s.beste}. Een reeks telt alleen puzzels die je op de dag zelf speelde; eerdere puzzels inhalen mag, maar telt niet mee voor je reeks.</p>
    <button class="btn" data-x>Sluiten</button>`);
}

function reisIntro(reis) {
  sheet(`<div class="sheet-head"><h2>${esc(reis.naam)}</h2><button class="iconbtn" data-x aria-label="Sluiten">✕</button></div>
    <p class="note">${esc(reis.jaar)} · ${reis.stops.length} stops</p><p>${esc(reis.intro)}</p>
    <p class="note">Zoek elke stop op de wereldbol, in de volgorde van de reis. Na elke stop lees je wat daar gebeurde.</p>
    <button class="btn" data-a="go">Vertrekken</button>`, (sc, dicht) => {
    sc.querySelector('[data-a="go"]').onclick = () => { dicht(); start(E.reisPuzzel(reis)); };
  });
}
async function oefen(thema) {
  if (thema.landen) {
    app.innerHTML = '<div class="wrap"><p class="note" style="text-align:center;margin-top:40vh">Kaart met alle landen laden…</p></div>';
    try { await laad50(); } catch (e) { toast('De kaart kon niet laden'); return thuis(); }
  }
  start(E.oefenPuzzel(thema, (Math.random() * 4294967296) >>> 0, thema.landen ? landen() : null));
}

// ------------------------------------------------------------------ levels
const LV = window.WP_LEVELS;
const LANDEN_IN_LEVELS = LV.WERELDEN.find(w => w.landen).aantal;
// Aantal levels per wereld kennen we ook zonder de landenkaart (landen: 100 landen = 20 levels + eindbaas).
function levelsVan(w) { return LV.levelsVan(w, w.landen ? (LAND50 ? landenGroot() : Array.from({ length: LANDEN_IN_LEVELS }, () => null)) : null); }
function wereldVoortgang(w) {
  const L = levelsVan(w), st = id => (S.levels[id] && S.levels[id].s) || 0;
  const sterren = L.reduce((a, l) => a + st(l.id), 0);
  let volgende = L.findIndex(l => st(l.id) === 0); if (volgende < 0) volgende = L.length - 1;
  return { sterren, max: L.length * 3, volgende: L[volgende].baas ? 'eindbaas' : volgende + 1, klaar: L.every(l => st(l.id) > 0) };
}
const sterTekst = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);
async function wereldScherm(id) {
  sluitSpel();
  const w = LV.wereld(id); if (!w) return thuis();
  if (w.landen && !LAND50) {
    app.innerHTML = '<div class="wrap"><p class="note" style="text-align:center;margin-top:40vh">Kaart met alle landen laden…</p></div>';
    try { await laad50(); } catch (e) { toast('De kaart kon niet laden'); return thuis(); }
  }
  const L = levelsVan(w), v = wereldVoortgang(w);
  const nu = L.findIndex((l, i) => LV.open(L, i, S.levels) && !((S.levels[l.id] || {}).s));
  app.innerHTML = `<div class="wrap">
    <div class="top"><button class="back" data-a="thuis"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>Wereldprik</button></div>
    <div class="hero"><div><h1 style="font-size:34px">${esc(w.emoji)} ${esc(w.naam)}</h1><p>⭐ ${v.sterren} van ${v.max} · ${L.length - 1} levels en een eindbaas</p></div></div>
    <p class="note">Elk level heeft ${w.landen ? '5 landen: tik erin' : '5 plekken'}. Met 1 ster speel je het volgende vrij, met ⭐⭐⭐ (85% van de punten) heb je het helemaal. De eindbaas: ${LV.BAAS} ${w.landen ? 'landen' : 'plekken'} uit deze hele wereld, en strenger.</p>
    <div class="lvgrid">${L.map((l, i) => levelKnop(L, l, i, nu)).join('')}</div>
  </div>`;
  app.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'thuis') return thuis();
    if (b.dataset.a === 'lv') {
      const i = +b.dataset.i;
      if (!LV.open(L, i, S.levels)) return toast(L[i].baas ? 'Haal eerst in elk level minstens 1 ster' : 'Haal eerst minstens 1 ster in level ' + (i));
      speelLevel(w, L[i]);
    }
  };
  const knop = app.querySelector('.lv.nu'); if (knop) knop.scrollIntoView({ block: 'center' });
}
function speelLevel(w, lv) { start(LV.puzzel(lv, w, (Math.random() * 4294967296) >>> 0)); }
function volgendLevel(puz) {
  const w = LV.wereld(puz.wereld), L = levelsVan(w), i = L.findIndex(l => l.id === puz.id);
  return i >= 0 && i + 1 < L.length && LV.open(L, i + 1, S.levels) ? { w, lv: L[i + 1] } : null;
}

// ------------------------------------------------------------------ spelen
/** Een knop in het levelrooster: het level met zijn sterren, de eindbaas, of op slot. */
function levelKnop(L, l, i, nu) {
  const o = LV.open(L, i, S.levels), x = S.levels[l.id] || {};
  const kl = `${o ? '' : ' dicht'}${i === nu ? ' nu' : ''}`;
  if (!l.baas) return `<button class="lv${kl}" data-a="lv" data-i="${i}"><b>${o ? l.nr : '🔒'}</b><span class="st3">${o ? sterTekst(x.s || 0) : ''}</span></button>`;
  return `<button class="lv baas${kl}" data-a="lv" data-i="${i}"><span style="font-size:30px">${o ? '👑' : '🔒'}</span><span style="text-align:left"><b>Eindbaas</b><br><span class="small">${baasTekst(o, x)}</span></span></button>`;
}
function baasTekst(o, x) {
  if (!o) return 'Eerst alle levels minstens 1 ster';
  return x.b != null ? 'Beste ' + x.b + ' · ' + sterTekst(x.s || 0) : LV.BAAS + ' plekken, strenger';
}
/** Wat er van deze puzzel al gespeeld is (de dagpuzzel wordt bewaard, de rest niet). */
function puzzelStand(puz, isDag) {
  if (!isDag) return { uit: puz.rondes.map(() => null) };
  return (S.dagen[puz.datum] = S.dagen[puz.datum] || { uit: [null, null, null, null, null], klaar: false, laat: puz.datum !== E.vandaag() });
}
const tegenVan = K => ((S.uitdagingen[K] || {}).tegen || []);
/** Waar de bol begint: zoals de puzzel zegt, anders ergens willekeurig rond de evenaar. */
function bolStart(puz) {
  const s0 = puz.start || {};
  return { lon: s0.lon != null ? s0.lon : -150 + Math.random() * 300, lat: s0.lat != null ? s0.lat : 20, zoom: s0.zoom || 1 };
}
function start(puz) {
  sluitSpel();
  const isDag = puz.soort === 'dag';
  const rec = puzzelStand(puz, isDag);
  if (isDag) save();
  const K = E.sleutel(puz), tegen = tegenVan(K);
  let ronde = Math.max(0, rec.uit.findIndex(u => !u));
  let gok = null, klaar = false;

  app.innerHTML = `<div class="game">
    <div class="gbar"><button class="iconbtn" data-a="stop" aria-label="Stoppen"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="dots" id="dots"></div><div class="tot" id="tot">0</div></div>
    <div class="prompt" id="prompt"></div>
    <div class="stage" id="stage"><canvas id="bol" aria-label="Wereldbol"></canvas>
      <div class="zoom"><button data-a="in" aria-label="Inzoomen">+</button><button data-a="uit" aria-label="Uitzoomen">−</button></div>
      <div class="bronosm" id="bronosm" hidden>OpenFreeMap © OpenMapTiles, gegevens van OpenStreetMap</div>
      <div class="hint" id="hint">Draai de bol en tik waar je denkt dat het ligt</div></div>
    <div class="gfoot"><button class="btn" id="prik" disabled>Prik hier</button></div>
  </div>`;
  const $ = id => document.getElementById(id);
  bol = Bol($('bol'), Object.assign(bolStart(puz), {
    tik: (ll, sleept) => {
      if (klaar) return;
      gok = ll; bol.lagen.gok = ll; bol.teken(); $('prik').disabled = false;
      $('hint').textContent = 'Niet goed? Sleep de speld of tik ergens anders';
      if (!sleept) buzz(8);
    },
    speldLos: () => !klaar && !!gok,
    namen: () => klaar,                  // plaatsnamen pas na je prik, anders staat het antwoord op de kaart
    osm: aan => { const b = $('bronosm'); if (b && b.hidden === aan) b.hidden = !aan; } }));
  laad50().catch(() => {});          // fijne kaart: ook nodig om te zien in welk land je klikte
  laadAarde();

  function balk() {
    $('dots').innerHTML = puz.rondes.map((r, i) => {
      const u = rec.uit[i]; if (u) { const p = u.p; return `<i class="${p >= 90 ? 'dg' : p >= 70 ? 'dy' : p >= 40 ? 'do' : 'dr'}"></i>`; }
      return `<i class="${i === ronde ? 'now' : ''}"></i>`;
    }).join('');
    $('tot').textContent = E.totaal(puz.rondes, rec.uit);
  }
  function vraag() {
    const r = puz.rondes[ronde];
    const kop = puz.soort === 'reis' ? 'Stop ' + (ronde + 1) + ' van ' + puz.rondes.length + ' · ' + esc(r.wanneer)
      : puz.landen ? 'Tik in het land' : (isDag ? 'Ronde ' + (ronde + 1) + ' van 5 · waar ligt' : 'Waar ligt');
    $('prompt').innerHTML = `<div class="q"><div class="s">${kop}</div><h2>${esc(r.naam)}</h2>${puz.landen || !r.land ? '' : `<div class="l">${esc(r.land)}</div>`}</div>${r.maal > 1 ? `<span class="mul">×${r.maal}</span>` : ''}`;
    gok = null; klaar = false; bol.wis();
    $('prik').disabled = true; $('prik').textContent = 'Prik hier'; $('hint').hidden = false; $('hint').textContent = 'Draai de bol en tik waar je denkt dat het ligt';
    balk();
  }
  function prik() {
    if (!gok || klaar) return;
    klaar = true; $('hint').hidden = true;
    const r = puz.rondes[ronde];
    // In welk land klikte je, en in welk land ligt het?
    const nlModus = !!(puz.start && puz.start.zoom >= 20);   // alles ligt in Nederland: alleen melden als je erbuiten klikte
    const { doel, klik, ok } = LW.beoordeel(gok, r, puz, nlModus);
    const { km, p } = prikScore(r);
    kleurLanden({ doel, klik, ok }, nlModus);
    rec.uit[ronde] = { lat: +gok.lat.toFixed(3), lon: +gok.lon.toFixed(3), km: Math.round(km * 10) / 10, p, in: klik.zee ? '' : klik.naam, ok };
    if (isDag) save();
    buzz(p >= 90 ? [20, 40, 20] : 12);
    const laatst = ronde === puz.rondes.length - 1;
    const res = document.createElement('div'); res.className = 'res';
    res.innerHTML = prikBlad(r, { km, p, doel, klik, ok, nlModus, laatst });
    $('stage').appendChild(res);
    $('prik').hidden = true;
    bol.onder(Math.min(res.offsetHeight, $('stage').offsetHeight * 0.62));
    prikFocus(r, { doel, klik, ok });
    balk();
    res.querySelector('[data-a="verder"]').onclick = () => verder(res, laatst);
  }
  // jouw land rood (als het fout is), het goede land goud
  function kleurLanden({ doel, klik, ok }, nlModus) {
    if (klik.f && !ok && !doel.fs.includes(klik.f)) bol.lagen.vlakken.push({ f: klik.f, kleur: '#ff6b4a66', rand: '#ff6b4a' });
    if (!(nlModus && ok)) for (const f of doel.fs) bol.lagen.vlakken.push({ f, kleur: '#f2c14e66', rand: '#f2c14e' });
  }
  // door naar de volgende ronde (of de uitslag)
  function verder(res, laatst) {
    res.remove(); $('prik').hidden = false; bol.onder(0);
    if (laatst) return einde();
    ronde++; vraag();
    if (puz.start) bol.naar(puz.start.lon, puz.start.lat, puz.start.zoom, 700);
    else bol.naar(bol.st.lon, Math.max(-40, Math.min(50, bol.st.lat)), 1, 700);
    return undefined;
  }
  // afstand en punten van je prik (bij landen: 0 km als je erin zit)
  function prikScore(r) {
    if (puz.landen) {
      const binnen = G.geoContains(r.f, [gok.lon, gok.lat]);
      const km = binnen ? 0 : E.afstandTotRand(gok, r.f.geometry);
      return { km, p: binnen ? 100 : E.punten(km, puz.schaal) };
    }
    const km = E.afstand(gok, r);
    bol.lagen.doel = { lon: r.lon, lat: r.lat }; bol.lagen.lijn = true;
    return { km, p: E.punten(km, puz.schaal) };
  }
  // in beeld brengen (boven het uitslagblad)
  function prikFocus(r, { doel, klik, ok }) {
    if (puz.landen) {
      const c = G.geoCentroid(r.f), b = G.geoBounds(r.f);
      const hoek = Math.max(G.geoDistance(c, [gok.lon, gok.lat]), G.geoDistance(c, b[0]), G.geoDistance(c, b[1]));
      const mid = G.geoDistance(c, [gok.lon, gok.lat]) > hoek * 0.9 ? G.geoInterpolate(c, [gok.lon, gok.lat])(0.5) : c;
      bol.naar(mid[0], mid[1], bol.pasZoom(Math.min(Math.PI / 2, hoek * (mid === c ? 1.05 : 0.6)), WPOsm.kan() ? 400 : 60), 900);
    } else {
      const a = [gok.lon, gok.lat], b = [r.lon, r.lat], d = G.geoDistance(a, b);
      const m = d > 3 ? b : G.geoInterpolate(a, b)(0.5);
      // fout land: ruim genoeg uitzoomen dat je beide landen ziet
      let hoek = d / 2 + 0.002;
      if (ok === false && klik.f) for (const f of [klik.f].concat(doel.fs)) { const bb = randVan(f); hoek = Math.max(hoek, Math.min(Math.PI / 2, Math.max(G.geoDistance(m, bb[0]), G.geoDistance(m, bb[1])) * 0.8)); }
      bol.naar(m[0], m[1], WPOsm.kan() ? bol.pasZoom(hoek, 400) : Math.min(bol.pasZoom(hoek), puz.start ? Math.max(40, puz.start.zoom) : 30), 900);
    }
  }
  // het blad met de uitslag van deze ronde
  function prikBlad(r, { km, p, doel, klik, ok, nlModus, laatst }) {
    return `<div class="hd"><div><div class="where">${esc(r.naam)}${!puz.landen && r.land ? ' · ' + esc(r.land) : ''}</div><h3>${E.oordeel(p, km)}</h3>
        <div class="km">${afstandTekst(puz, km)}</div></div>
      <div class="pt">${r.maal > 1 ? p * r.maal : p}<small>${r.maal > 1 ? p + ' × ' + r.maal : 'punten'}</small></div></div>
      ${landRegel(r, doel, klik, ok, nlModus)}
      <div class="bar"><i style="width:${p}%"></i></div>
      ${tegen.length ? `<div class="opp">${tegen.map(x => esc(x.naam) + ' had hier ' + (x.p[ronde] || 0) * (r.maal || 1)).join(' · ')}</div>` : ''}
      ${r.verhaal ? `<p class="story">${esc(r.verhaal)}</p>` : ''}
      <button class="btn" data-a="verder">${laatst ? 'Uitslag' : puz.soort === 'reis' ? 'Volgende stop' : 'Volgende'}</button>`;
  }
  function einde() {
    const tot = E.totaal(puz.rondes, rec.uit);
    if (isDag) { rec.klaar = true; rec.totaal = tot; save(); plaatsOpen().catch(() => {}); meldHs(); }
    else { bewaarUitslag(puz, K, rec, tot); save(); }
    uitslag(puz, rec.uit, true);
  }
  $('prik').onclick = prik;
  app.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'stop') {
      const terug = () => puz.soort === 'level' ? wereldScherm(puz.wereld) : thuis();
      if (isDag || rec.uit.every(u => !u)) terug();
      else sheet(`<h2>Stoppen?</h2><p>${puz.soort === 'level' ? 'Dit level telt dan niet.' : 'Je oefenronde wordt niet bewaard.'}</p><div class="btnrow"><button class="btn quiet" data-x>Doorgaan</button><button class="btn" data-a="weg">Stoppen</button></div>`, (sc, dicht) => { sc.querySelector('[data-a="weg"]').onclick = () => { dicht(); terug(); }; });
    }
    else if (b.dataset.a === 'in') bol.zoom(1.8);
    else if (b.dataset.a === 'uit') bol.zoom(1 / 1.8);
  };
  vraag();
}

const afstandTekst = (puz, km) => (puz.landen ? (km === 0 ? 'Precies in het land' : E.kmTekst(km) + ' van de grens') : E.kmTekst(km) + ' ernaast');
/** Welk land het is en waar jij klikte (niets als het goed was en alles in Nederland ligt). */
function landRegel(r, doel, klik, ok, nlModus) {
  if (doel.zee) return `<div class="lr">Dit ligt ver van elk land op de kaart${r.land ? ' (' + esc(r.land) + ')' : ''}.${klik.zee ? '' : ' Jij klikte in <b>' + esc(klik.naam) + '</b>.'}</div>`;
  if (ok) return nlModus ? '' : `<div class="lr ok">✓ Goed land: <b>${esc(doel.naam)}</b></div>`;
  return `<div class="lr fout">✗ Je klikte ${klik.zee ? 'in zee' + (klik.bij ? ' (bij ' + esc(klik.bij) + ')' : '') : 'in <b>' + esc(klik.naam) + '</b>'}, het is <b>${esc(doel.naam)}</b></div>`;
}
/** Uitslag van een oefenronde, reis, level of uitdaging bewaren (niet van de dagpuzzel). */
function bewaarUitslag(puz, K, rec, tot) {
  // Een eigen uitdaging (5 plekken) of een uitdaging van iemand anders: je uitslag bewaren om te vergelijken.
  if (S.uitdagingen[K] || puz.soort === 'mix') { S.uitdagingen[K] = Object.assign(S.uitdagingen[K] || { tegen: [] }, { mijn: rec.uit, t: Date.now() }); }
  if (puz.soort === 'level') bewaarLevel(puz, tot);
  else if (puz.soort !== 'mix') {
    const k = (puz.soort === 'reis' ? 'reis-' : 'oefen-') + puz.id;
    if (S.beste[k] == null || tot > S.beste[k]) S.beste[k] = tot;
  }
}
function bewaarLevel(puz, tot) {
  const oud = S.levels[puz.id] || {}, st = LV.sterren(tot, puz.max);
  S.levels[puz.id] = { b: Math.max(oud.b || 0, tot), s: Math.max(oud.s || 0, st), t: Date.now() };
  puz.nieuwSter = st > (oud.s || 0) ? st : 0; puz.sterNu = st;
}
const terugKnop = (puz, isLv) => (isLv ? { a: 'wereld', kort: esc(LV.wereld(puz.wereld).naam), lang: 'Terug naar ' + esc(LV.wereld(puz.wereld).naam) } : { a: 'thuis', kort: 'Wereldprik', lang: 'Terug naar Wereldprik' });
const sterrenNu = (puz, tot) => (puz.sterNu != null ? puz.sterNu : LV.sterren(tot, puz.max));
function uitslag(puz, uit, nieuw) {
  sluitSpel();
  const tot = E.totaal(puz.rondes, uit), isDag = puz.soort === 'dag';
  const titel = isDag ? 'Puzzel #' + puz.nr + ' · ' + E.mooi(puz.datum) : titelVan(puz);
  const tegen = tegenVan(E.sleutel(puz)).slice().sort((a, b) => E.somMaal(puz, b.p) - E.somMaal(puz, a.p));
  const rang = [{ naam: 'Jij', tot, ik: true }].concat(tegen.map(x => ({ naam: x.naam, tot: E.somMaal(puz, x.p) }))).sort((a, b) => b.tot - a.tot);
  const vsHtml = uitslagVs(tegen, rang, tot);
  const goed = tot / puz.max;
  const isLv = puz.soort === 'level', sterNu = isLv ? sterrenNu(puz, tot) : 0;
  const volg = isLv ? volgendLevel(puz) : null;
  const zin = uitslagZin(isLv, sterNu, goed, isDag);
  const terug = terugKnop(puz, isLv);
  app.innerHTML = `<div class="wrap">
    <div class="top"><button class="back" data-a="${terug.a}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>${terug.kort}</button></div>
    <div class="score"><div class="note">${esc(titel)}</div>${isLv ? `<div class="stars">${sterTekst(sterNu)}</div>` : ''}<div class="big">${tot}<small> / ${puz.max}</small></div><h2>${zin}</h2>
      ${isLv ? uitslagLevelTekst(puz, sterNu, volg) : ''}
      <div class="blocks">${uit.map(u => E.kleur(u ? u.p : 0)).join('')}</div>${isDag ? '<div class="count" id="aftel"></div>' : ''}</div>
    ${vsHtml}
    ${uitslagKnoppen(puz, { tegen, isLv, volg, sterNu, isDag })}
    <div class="rows">${puz.rondes.map((r, i) => uitslagRij(puz, uit, tegen, r, i)).join('')}</div>
    ${isDag ? `<button class="btn quiet" data-a="stats">Statistiek</button>` : ''}
    <button class="btn quiet" data-a="${terug.a}">${terug.lang}</button>
  </div>`;
  if (isDag) aftellen();
  if (nieuw) buzz([15, 50, 15]);
  app.onclick = e => uitslagKlik(e, puz, uit, isLv);
}

function uitslagKnoppen(puz, { tegen, isLv, volg, sterNu, isDag }) {
  return `${isLv ? levelKnoppen(volg, sterNu) : ''}
    <div class="btnrow"><button class="btn${isLv && !tegen.length ? ' quiet' : ''}" data-a="daag">${daagTekst(puz, tegen)}</button><button class="btn quiet" data-a="deel">Delen</button></div>
    ${!isDag && puz.soort !== 'mix' && !isLv ? '<button class="btn quiet" data-a="nog">Nog eens</button>' : ''}`;
}
const daagTekst = (puz, tegen) => (tegen.length ? 'Uitslag terugsturen' : puz.soort === 'mix' ? 'Daag iemand uit' : 'Uitdagen');
/** Na een level: door naar het volgende (met minstens 1 ster) en opnieuw. */
function levelKnoppen(volg, sterNu) {
  const door = volg && sterNu >= 1;
  return `<div class="btnrow">${door ? `<button class="btn" data-a="volgende">${volg.lv.baas ? 'Naar de eindbaas 👑' : 'Level ' + volg.lv.nr}</button>` : ''}<button class="btn${door ? ' quiet' : ''}" data-a="nog">Opnieuw</button></div>`;
}

function uitslagVs(tegen, rang, tot) {
  return tegen.length ? `<div class="vs"><h3>${rang[0].ik ? (rang.length > 1 && rang[1].tot === tot ? 'Gelijkspel!' : 'Jij wint! 🏆') : esc(rang[0].naam) + ' wint'}</h3>
    ${rang.map((m, i) => `<div class="pl${m.ik ? ' ik' : ''}"><span class="nr">${i + 1}</span><span class="nm">${esc(m.naam)}</span><span class="sc">${m.tot}</span></div>`).join('')}</div>` : '';
}

function uitslagZin(isLv, sterNu, goed, isDag) {
  return isLv ? (sterNu === 3 ? 'Perfect! 🧭' : sterNu === 2 ? 'Mooi gedaan' : sterNu === 1 ? 'Gehaald!' : 'Nog niet gehaald') : goed >= 0.9 ? 'Wereldreiziger! 🧭' : goed >= 0.75 ? 'Sterk geprikt' : goed >= 0.5 ? 'Netjes' : goed >= 0.3 ? 'De wereld is groot' : isDag ? 'Morgen beter' : 'Volgende keer beter';
}

function uitslagLevelTekst(puz, sterNu, volg) {
  return `<p class="small">${sterNu === 0 ? 'Haal minstens ' + Math.ceil(puz.max * 0.5) + ' punten voor 1 ster.' : sterNu < 3 ? 'Volgende ster bij ' + Math.ceil(puz.max * (sterNu === 1 ? 0.7 : 0.85)) + ' punten.' : 'Alle drie de sterren.'}${puz.nieuwSter && volg && sterNu >= 1 ? ' ' + (volg.lv.baas ? 'De eindbaas is vrij!' : 'Level ' + volg.lv.nr + ' is vrij!') : ''}</p>`;
}

function uitslagRij(puz, uit, tegen, r, i) {
  const u = uit[i] || { p: 0, km: 0 };
  return `<button class="r" data-a="open" style="text-align:left;color:inherit">
      <span class="e">${E.kleur(u.p)}</span><span class="n"><b>${esc(r.naam)}${!puz.landen && r.land ? ' <span style="display:inline;font-weight:400">· ' + esc(r.land) + '</span>' : ''}</b><span>${rijAfstand(puz, u)}${rijLand(puz, u)}${r.wanneer ? ' · ' + esc(r.wanneer) : ''}</span></span>
      ${rijPunten(u, r, tegen, i)}${r.verhaal ? `<span class="st" hidden>${esc(r.verhaal)}</span>` : ''}</button>`;
}
const rijAfstand = (puz, u) => (puz.landen ? (u.km === 0 ? 'erin' : E.kmTekst(u.km) + ' van de grens') : E.kmTekst(u.km) + ' ernaast');
function rijLand(puz, u) {
  if (u.ok === true && !puz.landen) return ' · ✓ goed land';
  return u.ok === false ? ' · ✗ jij: ' + (u.in ? esc(u.in) : 'in zee') : '';
}
function rijPunten(u, r, tegen, i) {
  const m = r.maal || 1;
  return `<span class="p">${u.p * m}${r.maal > 1 ? `<small>${u.p} × ${r.maal}</small>` : ''}${tegen.length ? `<small>${tegen.map(x => esc(x.naam.split(' ')[0]) + ' ' + (x.p[i] || 0) * m).join(' · ')}</small>` : ''}</span>`;
}

function uitslagKlik(e, puz, uit, isLv) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (Object.prototype.hasOwnProperty.call(NA_UITSLAG, a)) NA_UITSLAG[a](puz, uit, b, isLv);
}
/** Wat een knop onder de uitslag doet, per data-a. */
const NA_UITSLAG = {
  thuis: () => thuis(),
  wereld: puz => wereldScherm(puz.wereld),
  volgende: puz => { const v = volgendLevel(puz); if (v) speelLevel(v.w, v.lv); },
  deel: (puz, uit) => deel(puz, uit),
  daag: (puz, uit) => daagUit(puz, uit),
  stats: () => stats(),
  open: (puz, uit, b) => { const st = b.querySelector('.st'); if (st) { st.hidden = !st.hidden; b.classList.toggle('open', !st.hidden); } },
  nog: (puz, uit, b, isLv) => nogEens(puz, isLv)
};
function nogEens(puz, isLv) {
  if (isLv) { const w = LV.wereld(puz.wereld); speelLevel(w, levelsVan(w).find(l => l.id === puz.id)); }
  else if (puz.soort === 'reis') start(E.reisPuzzel(P.reizen.find(t => t.id === puz.id)));
  else oefen(P.themas.find(t => t.id === puz.id));
}

async function deel(puz, uit) {
  const tekst = E.deelTekst(puz, uit);
  const how = window.W2 && W2.sendText ? await W2.sendText(tekst) : (navigator.clipboard ? (await navigator.clipboard.writeText(tekst).then(() => 'klembord', () => false)) : false);
  if (how === 'klembord') toast('Gekopieerd, plak het in WhatsApp');
  else if (!how) toast('Delen lukte niet');
}

// Uitdaging via een link (webversie) of via Delen naar W2 (app): #u=<code>
function vanLink() {
  const i = E.leesCode(location.hash);
  if (!i) return false;
  history.replaceState(null, '', location.pathname);
  openUitdaging(i);
  return true;
}
// Vanaf het blok Dagelijkse challenges op het startscherm: #dag = meteen de puzzel van vandaag
function vanDag() {
  if (location.hash !== '#dag') return false;
  history.replaceState(null, '', location.pathname);
  const vd = E.vandaag(), r = S.dagen[vd];
  thuis();
  if (!(r && r.klaar)) start(E.dagPuzzel(vd));
  return true;
}
if (!vanLink() && !vanDag()) thuis();
window.addEventListener('hashchange', vanLink);
window.addEventListener('online', () => { if (document.getElementById('groepstand')) laadStand(); });
// Spel van een eerdere dag openlaten na middernacht? Dan blijft het gewoon die dag; bij terugkomen klopt het startscherm weer.
document.addEventListener('visibilitychange', () => { if (!document.hidden && !bol && document.querySelector('.today')) thuis(); });
