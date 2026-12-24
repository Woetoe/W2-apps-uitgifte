/* W2 Apps — Royal Lounge Castle: de regels en gegevens zonder scherm (werkt ook in node voor de tests).

   Een Habbo-achtig kasteel rond De Dagelijkse Dosis. Wie een speler heeft (naam + avatar) loopt rond in het kasteel,
   heeft een eigen kamer, ziet wie er online is, chat, koopt meubels/avatar-spullen/huisdieren met punten uit de
   dagelijkse challenges en ruilt met anderen.

   Hier staat: de catalogus, de zalen, het rekenwerk voor schuin-van-boven (isometrisch), looppaden, punten,
   bezit (kopen + ruilen), zeldzame spullen van de week, ranglijsten, chat opschonen en de spelletjes aan tafel.

   window.W2Kasteel (browser) / module.exports (node). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ catalogus (kleuren, meubels, spullen, dieren, zalen: zie catalogus.js)
  const laad = (bestand, naam) => (typeof module === 'object' && module.exports ? require(bestand) : root[naam]);
  const { K, M, APPS, A, D, EVOLUTIE, GROEI, evolutie, ARCADE, DEUR, BORD, ZALEN } = laad('./catalogus.js', 'W2KasteelCatalogus');
  // chat, wat bezoekers in je kamer zien, feestavond, emotes, judobanden en de tafels in de speelzaal: zie wereld-samen.js
  const SAMEN = laad('./wereld-samen.js', 'W2KasteelSamen');
  const { schoon, feestNu } = SAMEN;
  const CAT = {};
  for (const [id, x] of Object.entries(M)) CAT[id] = Object.assign({ id, soort: 'm', f: [1, 1] }, x);
  for (const [id, x] of Object.entries(A)) CAT[id] = Object.assign({ id, soort: 'a' }, x);
  for (const [id, x] of Object.entries(D)) CAT[id] = Object.assign({ id, soort: 'd' }, x);
  const SOORT = { m: 'Meubels', a: 'Avatar-spullen', d: 'Huisdieren' };
  /** In de winkel (niet: zeldzaam, alleen-feest of vaste dingen van de zalen). */
  const TE_KOOP = i => CAT[i] && !CAT[i].zeld && !CAT[i].feest && !CAT[i].vast && CAT[i].soort !== 'u';
  // Kameruitbreiding: geen meubel maar een aankoop; met de uitbreiding is je kamer 11×11 en mogen er 80 dingen in
  // (anders 9×9 en 60). Bewaard als gewone aankoop in /kas/koop, dus de kamer zelf verandert niet van vorm in de database.
  CAT.kameruitbreiding = { id: 'kameruitbreiding', soort: 'u', naam: 'Kameruitbreiding', e: '📐', p: 500, een: 1 };
  const KAMER = { klein: 9, groot: 11, max: 60, maxGroot: 80 };
  /** Heeft deze speler (bezit uit bezit()) de uitbreiding? */
  const kamerGroot = bez => !!(bez && bez.spullen && bez.spullen.kameruitbreiding > 0);
  const ZELD = Object.keys(CAT).filter(k => CAT[k].zeld);
  const ZELD_VOORRAAD = 5;

  /** Verdiepingen voor de lift (hoog eerst). */
  const VERDIEPING = [
    { n: 3, naam: 'Toren', zalen: ['toren'] },
    { n: 2, naam: '2e verdieping', zalen: ['troon', 'vleugel'] },
    { n: 1, naam: '1e verdieping', zalen: ['speelzaal'] },
    { n: 0, naam: 'Begane grond', zalen: ['hal', 'taverne', 'tuin'] },
    { n: -1, naam: 'Kelder', zalen: ['kerker', 'arcade'] }
  ];
  const verdiepingVan = id => { id = String(id || ''); if (id.startsWith('k-')) return 2; const v = VERDIEPING.find(v => v.zalen.includes(id)); return v ? v.n : 0; };

  // ------------------------------------------------------------------ thema van de week (zelfde als Wist je dat?)
  // Week 1 begint op maandag 30 november 2026; elke week het volgende thema (de volgorde staat in wistjedat/weetjes.js,
  // een test bewaakt dat ze gelijk is). Per thema: kleur en spullen die in de gedeelde zalen komen te staan.
  const THEMA_START = '2026-11-30';
  const THEMA = [
    { id: 'koningen', k: '#e8c26a', d: ['kroonsokkel', 'wapenschild'] }, { id: 'feest', k: '#ff8fb1', d: ['taart', 'cadeaus'] },
    { id: 'geld', k: '#7fd08e', d: ['geldstapel', 'koersbord'] }, { id: 'ongeluk', k: '#ffd25e', d: ['gloeilamp', 'labtafel'] },
    { id: 'nederland', k: '#ff9a3c', d: ['tulpen', 'molen'] }, { id: 'oudheid', k: '#c9a26b', d: ['zuil', 'piramide'] },
    { id: 'sport', k: '#5b9bff', d: ['judomat', 'podium'] }, { id: 'reizen', k: '#5eead4', d: ['globe', 'roer'] },
    { id: 'wetenschap', k: '#9d8cff', d: ['raket', 'telescoop'] }, { id: 'vreemd', k: '#ff6b5b', d: ['ufo', 'paddenstoel'] },
    { id: 'eten', k: '#f4b400', d: ['kaasstapel', 'fruitmand'] }, { id: 'woorden', k: '#c58cff', d: ['lessenaar', 'perkament'] }
  ];
  for (const t of THEMA) CAT['vaan' + t.id] = { id: 'vaan' + t.id, soort: 'm', f: [1, 1], naam: 'Themavaan', vast: 1, v: [['b', .47, .47, 0, .06, .06, 1.7, K.hout2], ['b', .2, .5, .7, .6, .03, .9, t.k], ['b', .3, .52, 1.0, .4, .01, .3, '#ffffff'], ['o', .5, .54, 1.7, .08, K.goud]] };
  /** Thema van de week op een datum ('2026-12-09' of Date). */
  function themaVanDatum(d) {
    const s = typeof d === 'string' ? d : datum(d);
    const dag = x => { const [j, m, dd] = x.split('-').map(Number); return Math.round(Date.UTC(j, m - 1, dd) / 864e5); };
    const w = Math.floor(Math.max(0, dag(s) - dag(THEMA_START)) / 7);
    return THEMA[w % THEMA.length];
  }
  // Waar de themaspullen staan (per gedeelde zaal): [x, y] voor spul 1, spul 2 en de vaan.
  const THEMA_PLEK = {
    hal: [[9, 2], [2, 7], [7, 0]], troon: [[1, 6], [8, 2], [5, 0]], tuin: [[2, 2], [9, 8], [6, 0]], taverne: [[1, 6], [7, 3], [9, 0]],
    kerker: [[6, 1], [2, 5], [6, 0]], arcade: [[1, 5], [7, 5], [5, 2]], speelzaal: [[1, 1], [10, 7], [8, 0]], toren: [[6, 2], [2, 4], [4, 0]], vleugel: [[2, 9], [9, 10], [11, 8]]
  };
  // de deur van een kamer (G) gaat terug naar de Gastenvleugel
  const KAMER_KAART = ['.........', '.........', '.........', '.........', 'G........', '.........', '.........', '.........', '.........'];
  const KAMER_KAART_GROOT = Array.from({ length: 11 }, (_, y) => (y === 5 ? 'G' : '.') + '.'.repeat(10));
  const KAMER_VLOER = ['hout', 'steen', 'marmer', 'gras', 'tegel', 'tapijt', 'kerker', 'ijs'];
  const KAMER_MUUR = ['#6b4a2e', '#5a4a6a', '#6a2430', '#2f5a6a', '#4b6b3a', '#3a3a48', '#b0708a', '#d0b070'];
  const zaalId = s => /^(hal|troon|tuin|taverne|kerker|arcade|speelzaal|toren|vleugel|k-[a-z0-9]{16})$/.test(String(s || '')) ? String(s) : null;

  /** Zaal als object: { id, naam, w, h, cel(x,y) → '.'|' '|deurletter, meubels: [{i, x, y, r, slot, extra}] }.
      opts: { thema (id van het weekthema: aankleding in de gedeelde zalen), feest (feestavond: discobal in de troonzaal),
              kamers (Gastenvleugel: [{ p: speler, t: tekst op het bordje }], in volgorde van de deuren),
              groot (kamer met de kameruitbreiding: 11×11 in plaats van 9×9) }.
      Extra: deurNaar(x, y) → speler van die kamerdeur; bord(x, y) → tekst op het bordje boven een deur. */
  /** Eigen kamer: vloer en muur naar keuze, meubels uit de database; groot = met de kameruitbreiding (11×11). */
  function kamerZaal(kamer, groot) {
    kamer = kamer || {};
    const vi = Math.abs(+kamer.v | 0) % KAMER_VLOER.length, mi = Math.abs(+kamer.mu | 0) % KAMER_MUUR.length;
    return { def: { naam: kamerNaam(kamer), vloer: KAMER_VLOER[vi], muur: KAMER_MUUR[mi], kaart: groot ? KAMER_KAART_GROOT : KAMER_KAART, start: groot ? [1, 5] : [1, 4] }, meubels: leesMeubels(kamer.m) };
  }
  /** Gedeelde zaal: vaste meubels, de aankleding van het weekthema en op de feestavond de discobal. */
  function vasteZaal(id, opts) {
    const def = ZALEN[id];
    const meubels = def.vast.map((v, n) => ({ i: v[0], x: v[1], y: v[2], r: 0, slot: 'v' + n, extra: v[3] || null }));
    const th = opts.thema && THEMA.find(t => t.id === opts.thema), plek = THEMA_PLEK[id];
    if (th && plek) [th.d[0], th.d[1], 'vaan' + th.id].forEach((i, n) => { if (plek[n]) meubels.push({ i, x: plek[n][0], y: plek[n][1], r: 0, slot: 't' + n, extra: { thema: th.id } }); });
    if (opts.feest && id === 'troon') meubels.push({ i: 'discobal', x: 4, y: 4, r: 0, slot: 'f0', extra: { feest: 1 } });
    return { def, meubels };
  }
  /** Gastenvleugel: kamerdeuren (R) op de deurplekken, met wie erachter woont en de tekst op het bordje. */
  function kamerDeuren(def, kamers) {
    let kaart = def.kaart;
    const kamerDeur = {}, kamerBord = {};
    if (def.deuren) {
      kaart = kaart.map(r => r.split(''));
      (kamers || []).filter(k => k && /^[a-z0-9]{16}$/.test(k.p)).slice(0, def.deuren.length).forEach((k, n) => {
        const [x, y] = def.deuren[n]; kaart[y][x] = 'R'; kamerDeur[x + ',' + y] = k.p; kamerBord[x + ',' + y] = schoon(k.t, 16) || '🚪 Kamer';
      });
      kaart = kaart.map(r => r.join(''));
    }
    return { kaart, kamerDeur, kamerBord };
  }
  function zaal(id, kamer, opts) {
    opts = opts || {};
    id = zaalId(id) || 'hal';
    const { def, meubels } = id.startsWith('k-') ? kamerZaal(kamer, opts.groot) : vasteZaal(id, opts);
    const { kaart, kamerDeur, kamerBord } = kamerDeuren(def, opts.kamers);
    const h = kaart.length, w = kaart[0].length;
    const cel = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? kaart[y][x] : ' ');
    const terug = id.startsWith('k-') ? '🚪 Gastenvleugel' : null;
    const bord = (x, y) => { const c = cel(x, y); if (c === 'R') return kamerBord[x + ',' + y] || ''; if (c === 'G' && terug) return terug; return BORD[c] || ''; };
    const deurNaar = (x, y) => kamerDeur[x + ',' + y] || null;
    return { id, naam: def.naam, vloer: def.vloer, muur: def.muur, w, h, cel, meubels, start: def.start.slice(), eigen: id.startsWith('k-') ? id.slice(2) : null, bord, deurNaar, deurVan: p => { const k = Object.keys(kamerDeur).find(k => kamerDeur[k] === p); return k ? k.split(',').map(Number) : null; } };
  }
  const kamerNaam = k => (k && typeof k.n === 'string' && k.n.trim() ? schoon(k.n, 30) : 'Kamer');

  /** Meubels uit de database: m = { slot: "item,x,y,r" }. Onbekende of rare regels vallen weg. */
  function leesMeubels(m) {
    if (!m || typeof m !== 'object') return [];
    return Object.entries(m).map(([slot, s]) => meubelRegel(slot, s)).filter(Boolean).sort((a, b) => a.slot < b.slot ? -1 : 1);
  }
  const opRaster = (X, Y) => Number.isInteger(X) && Number.isInteger(Y) && X >= 0 && Y >= 0 && X <= 30 && Y <= 30;
  /** Eén regel "item,x,y,r" → meubel, of null als hij niet klopt. */
  function meubelRegel(slot, s) {
    if (!/^[a-z0-9]{1,8}$/.test(slot) || typeof s !== 'string') return null;
    const [i, x, y, r] = s.split(',');
    if (!CAT[i] || CAT[i].soort !== 'm') return null;
    const X = +x, Y = +y;
    if (!opRaster(X, Y)) return null;
    return { i, x: X, y: Y, r: +r === 1 ? 1 : 0, slot };
  }
  const meubelCode = m => [m.i, m.x, m.y, m.r ? 1 : 0].join(',');
  /** Voetafdruk van een meubel (gedraaid = breed en diep omgewisseld). */
  const maat = m => { const f = (CAT[m.i] && CAT[m.i].f) || [1, 1]; return m.r ? [f[1], f[0]] : [f[0], f[1]]; };
  function tegelsVan(m) { const [w, d] = maat(m), t = []; for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < d; dy++) t.push([m.x + dx, m.y + dy]); return t; }

  /** Raster: 0 = vrij, 1 = bezet/geen vloer, 2 = zitplek, 3 = deur. */
  function raster(z) {
    const g = [];
    for (let y = 0; y < z.h; y++) { g.push([]); for (let x = 0; x < z.w; x++) g[y].push(celWaarde(z.cel(x, y))); }
    for (const m of z.meubels) meubelInRaster(g, m);
    return g;
  }
  const celWaarde = c => (c === ' ' ? 1 : c === '.' ? 0 : 3);
  /** Een meubel bezet zijn tegels (zitplek: 2); tapijt en deuren blijven vrij. */
  function meubelInRaster(g, m) {
    const c = CAT[m.i];
    if (!c || c.plat) return;
    for (const [x, y] of tegelsVan(m)) if (g[y] && g[y][x] !== undefined && g[y][x] !== 3) g[y][x] = c.zit ? 2 : 1;
  }
  /** Mag dit meubel hier staan (binnen de vloer, niet op een deur of een ander meubel; tapijt mag onder dingen)? */
  function pastHier(z, m, zonderSlot) {
    const c = CAT[m.i];
    if (!c || c.soort !== 'm') return false;
    const bezet = {};
    for (const o of z.meubels) {
      if (o.slot === zonderSlot) continue;
      const oc = CAT[o.i];
      if (!oc || (!!oc.plat) !== (!!c.plat)) continue;   // tapijt en meubels zitten elkaar niet in de weg
      for (const [x, y] of tegelsVan(o)) bezet[x + ',' + y] = 1;
    }
    return tegelsVan(m).every(([x, y]) => z.cel(x, y) === '.' && !bezet[x + ',' + y]);
  }
  /** Eerste vrije plek voor een nieuw meubel, het liefst dicht bij (x, y). */
  function vrijePlek(z, i, x, y) {
    const opties = [];
    for (let yy = 0; yy < z.h; yy++) for (let xx = 0; xx < z.w; xx++) opties.push([xx, yy, Math.abs(xx - x) + Math.abs(yy - y)]);
    opties.sort((a, b) => a[2] - b[2]);
    for (const [xx, yy] of opties) for (const r of [0, 1]) if (pastHier(z, { i, x: xx, y: yy, r })) return { x: xx, y: yy, r };
    return null;
  }

  // ------------------------------------------------------------------ looppad (A*, ook schuin, niet langs hoeken snijden)
  const BUREN = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function pad(g, van, naar) {
    const H = g.length, W = H ? g[0].length : 0;
    const ok = (x, y) => y >= 0 && y < H && x >= 0 && x < W && g[y][x] !== 1;
    const [sx, sy] = van, [tx, ty] = naar;
    if (!ok(tx, ty)) return null;
    if (sx === tx && sy === ty) return [];
    const k = (x, y) => y * W + x;
    const hh = (x, y) => Math.max(Math.abs(x - tx), Math.abs(y - ty)) + .4 * Math.min(Math.abs(x - tx), Math.abs(y - ty));
    const st = { g, ok, k, hh, tx, ty, open: [[sx, sy]], g0: { [k(sx, sy)]: 0 }, vorige: {}, f: { [k(sx, sy)]: 0 }, dicht: new Set() };
    while (st.open.length) {
      const [x, y] = st.open.splice(besteOpen(st), 1)[0];
      if (x === tx && y === ty) return padTerug(st.vorige, k(x, y), k(sx, sy), W);
      st.dicht.add(k(x, y));
      for (const [dx, dy] of BUREN) buurBekijken(st, x, y, dx, dy);
    }
    return null;
  }
  /** Looppad: het open punt met de laagste schatting. */
  function besteOpen({ open, f, k }) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (f[k(...open[i])] < f[k(...open[bi])]) bi = i;
    return bi;
  }
  /** Looppad: terug van het doel naar het begin (zonder het begin zelf). */
  function padTerug(vorige, c, begin, W) {
    const uit = [];
    while (c !== begin) { uit.unshift([c % W, Math.floor(c / W)]); c = vorige[c]; }
    return uit;
  }
  /** Looppad: schuin langs een hoek of een zitplek snijden mag niet. */
  const snijdtHoek = ({ g, ok }, x, y, dx, dy) => !ok(x + dx, y) || !ok(x, y + dy) || g[y][x + dx] === 2 || g[y + dy][x] === 2;
  /** Looppad: mag je deze stap zetten? Tussenstappen alleen naar zitplekken en deuren als het het doel is. */
  function magStap(st, x, y, dx, dy) {
    const { g, tx, ty } = st, nx = x + dx, ny = y + dy;
    if ((g[ny][nx] === 2 || g[ny][nx] === 3) && !(nx === tx && ny === ty)) return false;
    if (dx && dy && snijdtHoek(st, x, y, dx, dy)) return false;
    return true;
  }
  /** Looppad: buurpunt bekijken; korter erheen dan we wisten, dan onthouden. */
  function buurBekijken(st, x, y, dx, dy) {
    const { ok, k, g0, f, vorige, open } = st, nx = x + dx, ny = y + dy;
    if (!ok(nx, ny) || st.dicht.has(k(nx, ny)) || !magStap(st, x, y, dx, dy)) return;
    const ng = g0[k(x, y)] + (dx && dy ? 1.414 : 1);
    if (g0[k(nx, ny)] !== undefined && !(ng < g0[k(nx, ny)])) return;
    g0[k(nx, ny)] = ng; f[k(nx, ny)] = ng + st.hh(nx, ny); vorige[k(nx, ny)] = k(x, y);
    if (!open.some(([a, b]) => a === nx && b === ny)) open.push([nx, ny]);
  }

  // ------------------------------------------------------------------ schuin van boven
  const TW = 64, TH = 32, HZ = 40;
  /** Tegel (x, y) met hoogte z → beeldpunt (midden van de tegel bij z = 0). */
  const naarScherm = (x, y, z) => [(x - y) * TW / 2, (x + y) * TH / 2 - (z || 0) * HZ];
  /** Beeldpunt → tegel (afgerond). */
  function vanScherm(px, py) {
    const a = px / (TW / 2), b = py / (TH / 2);
    return [Math.floor((a + b) / 2 + .5), Math.floor((b - a) / 2 + .5)];
  }

  // ------------------------------------------------------------------ datums en kleine hulpjes
  const pad2 = n => String(n).padStart(2, '0');
  const datum = d => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  /** ISO-weeknummer als "2026-w49": de zeldzame spullen wisselen op maandag. */
  function week(d) {
    d = d ? new Date(d) : new Date();
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dag = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dag);
    const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-w' + pad2(Math.ceil(((t - j) / 864e5 + 1) / 7));
  }
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  /** De twee zeldzame spullen van deze week (vast per week, voor iedereen hetzelfde). */
  function zeldzaam(wk) {
    wk = wk || week();
    const n = ZELD.length, a = hash(wk) % n;
    let b = hash(wk + '!') % (n - 1); if (b >= a) b++;
    return [ZELD[a], ZELD[b]];
  }
  /** Buit uit de schatkist in de kerker: elke dag één keer, 10–40 punten, vast per speler per dag. */
  const schatBuit = (pid, d) => 10 + hash(pid + '/' + d) % 31;
  /** Rad van fortuin in de Kasteeltuin: elke dag één keer, vast per speler per dag (gemiddeld ±25, zoals de schatkist). */
  const RAD = [5, 10, 40, 15, 20, 10, 75, 25];
  const radVak = (pid, d) => hash('rad/' + pid + '/' + d) % RAD.length;
  const radBuit = (pid, d) => RAD[radVak(pid, d)];
  const nieuwId = (lengte) => { const c = (root.crypto || globalThis.crypto), a = new Uint8Array(lengte || 12); if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; }); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); };
  /** Berichtsleutel die op tijd sorteert. */
  const berichtId = (t) => Math.floor(t || Date.now()).toString(36).padStart(9, '0') + nieuwId(5);

  // ------------------------------------------------------------------ punten
  const WELKOM = 250;
  const PLEK = { 1: 50, 2: 25, 3: 10 };
  const POTJE = 10, POTJES_PER_DAG = 5;
  /** Potjes tegen de computer (speler/potje.js, /kas/pc): per dag +1 voor de eerste 5 gespeelde potjes en +3 voor de
      eerste 10 gewonnen (moeilijkste niveau ×2). Zelfde getallen als W2Potje.PC (een test bewaakt dat). */
  const PC = { gespeeld: 1, gespeeldPerDag: 5, winst: 3, winstPerDag: 10, moeilijk: 2 };
  /** Spellen waarin het om ver komen gaat, en de partyspellen: geen winstreeks (zelfde lijst als in speler/potje.js, een test bewaakt dat). */
  const ZONDER_REEKS = ['kroonrijk', 'bolwerk', 'kogels', 'legioen', 'molrat', 'slangen', 'pressure',
    'explosie', 'infiltrant', 'legtuit', 'tekenen', 'weerwolven', 'vingerspel', 'vrijetrap', 'ontsnap', 'pubquiz'];
  /** Potjes tegen de computer van een speler (zoals ze in de database staan). */
  const pcLijst = (pid, alles) => Object.values(((alles && alles.pc) || {})[pid] || {});
  const opTijd = (a, b) => (+a.t || 0) - (+b.t || 0);
  /** Langste reeks gewonnen potjes achter elkaar (op tijd). Verlies of opgeven breekt hem, gelijkspel niet. */
  function langsteReeks(l) {
    let nu = 0, best = 0;
    for (const x of l.sort(opTijd)) { if (x.u === 'w') { nu++; best = Math.max(best, nu); } else if (x.u !== 'g') nu = 0; }
    return best;
  }
  /** Langste winstreeks tegen de computer van een speler, over alle spellen: { best, spel }. Verlies of opgeven breekt hem, gelijkspel niet. */
  function pcReeks(pid, alles) {
    const per = {};
    for (const v of pcLijst(pid, alles)) if (v && /^[a-z]{3,16}$/.test(v.s || '') && !ZONDER_REEKS.includes(v.s) && /^[wvgo]$/.test(v.u)) (per[v.s] = per[v.s] || []).push(v);
    let best = 0, spel = '';
    for (const [s, l] of Object.entries(per)) { const r = langsteReeks(l); if (r > best) { best = r; spel = s; } }
    return { best, spel };
  }
  /** Punten van één dag tegen de computer: de eerste potjes voor het spelen, de eerste winsten voor het winnen. */
  function pcDagPunten(l) {
    l.sort(opTijd);
    let w = 0, p = 0;
    l.forEach((x, i) => {
      if (i < PC.gespeeldPerDag) p += PC.gespeeld;
      if (x.u === 'w' && w < PC.winstPerDag) { w++; p += PC.winst * (x.m === 1 ? PC.moeilijk : 1); }
    });
    return p;
  }
  function pcPunten(pid, alles) {
    const perDag = {};
    for (const v of pcLijst(pid, alles)) {
      if (v && typeof v.d === 'string' && isDag(v.d) && /^[wvgo]$/.test(v.u)) (perDag[v.d] = perDag[v.d] || []).push(v);
    }
    let p = 0;
    for (const l of Object.values(perDag)) p += pcDagPunten(l);
    return p;
  }
  /** Punten uit de dagelijkse challenges: per uitslag score/10, plus 50/25/10 voor plek 1/2/3 (vanaf 2 deelnemers).
      h = { spel: { datum: { pid: { s, t } } } } (zoals /h in de database). Geeft { pid: { punten, dagen, winst } }. */
  function challengePunten(h) {
    const uit = {};
    for (const spel of Object.keys(h || {})) {
      for (const [d, dag] of Object.entries(h[spel] || {})) {
        if (!dag || typeof dag !== 'object') continue;
        const lijst = Object.entries(dag).filter(([pid, v]) => /^[a-z0-9]{16}$/.test(pid) && v && typeof v.s === 'number')
          .map(([pid, v]) => ({ pid, s: Math.max(0, Math.min(1000, v.s)), t: +v.t || 0 })).sort((a, b) => b.s - a.s || a.t - b.t);
        let plek = 0, vorige = null;
        lijst.forEach((m, i) => {
          if (m.s !== vorige) { plek = i + 1; vorige = m.s; }
          const p = uit[m.pid] || (uit[m.pid] = { punten: 0, dagen: 0, winst: 0 });
          p.punten += Math.floor(m.s / 10) + (lijst.length >= 2 && m.s > 0 ? (PLEK[plek] || 0) : 0);
          p.dagen++;
          if (plek === 1 && lijst.length >= 2 && m.s > 0) p.winst++;
          void d;
        });
      }
    }
    return uit;
  }
  /** Verdiende punten van één speler: welkom + challenges + schatkist + gewonnen potjes (max 5 per dag). */
  const isDag = d => /^20\d\d-\d\d-\d\d$/.test(d);
  /** Wat van één speler is in een deel van de database (/kas/<soort>/<speler>). */
  const vanSpeler = (deel, pid) => (deel || {})[pid] || {};
  /** Schatkist of rad: de buit van elke dag dat je hem opende. */
  function buitPunten(pid, dagen, buit) {
    let p = 0;
    for (const [d, v] of Object.entries(dagen)) if (v && isDag(d)) p += buit(pid, d);
    return p;
  }
  /** Gewonnen potjes: de eerste 5 per dag tellen; op de feestavond dubbel. */
  function potjesPunten(pid, alles) {
    const perDag = {};
    for (const v of Object.values(vanSpeler(alles.potje, pid))) if (v && typeof v.d === 'string') (perDag[v.d] = perDag[v.d] || []).push(+v.t || 0);
    let p = 0;
    for (const l of Object.values(perDag)) l.sort((a, b) => a - b).slice(0, POTJES_PER_DAG).forEach(t => { p += POTJE * (t && feestNu(t) ? 2 : 1); });
    return p;
  }
  /** Zelf je huisdier verzorgd: +5 per dag. */
  function zorgPunten(pid, alles) {
    let p = 0;
    for (const [d, wie] of Object.entries(vanSpeler(alles.zorg, pid))) if (isDag(d) && wie && wie[pid]) p += ZORG_BONUS;
    return p;
  }
  function verdiend(pid, alles) {
    alles = alles || {};
    const ch = (alles.challenges || {})[pid];
    let p = WELKOM + (ch ? ch.punten : 0);
    p += buitPunten(pid, vanSpeler(alles.schat, pid), schatBuit);
    p += buitPunten(pid, vanSpeler(alles.rad, pid), radBuit);
    p += potjesPunten(pid, alles);
    p += zorgPunten(pid, alles);
    // de rest van de app gebruiken (film beoordelen, rekening vereffenen …): vaste punten per actie, geen maximum
    p += doePunten(pid, alles);
    // potjes tegen de computer (max per dag)
    p += pcPunten(pid, alles);
    return p;
  }
  /** Punten per actie buiten de spellen (/kas/doe/<speler>/<id> = { a, t }). Elke actie telt één keer (de id hoort
      bij dat ene ding: dezelfde film twee keer beoordelen geeft niets extra). */
  const DOE = {
    film: { p: 5, naam: 'Film of serie beoordeeld' }, boek: { p: 5, naam: 'Boek beoordeeld' },
    vereffen: { p: 10, naam: 'Rekening vereffend' }, kosten: { p: 2, naam: 'Uitgave in Kosten delen' },
    weekmenu: { p: 10, naam: 'Weekmenu gepland' }, voorraad: { p: 2, naam: 'Voorraad bijgewerkt' },
    bier: { p: 5, naam: 'Bierkeuze-feedback' }, training: { p: 10, naam: 'Training gelogd' }, run: { p: 10, naam: 'Hardloopronde' },
    taak: { p: 2, naam: 'Taak afgevinkt' }, recept: { p: 3, naam: 'Recept toegevoegd' }, wijn: { p: 5, naam: 'Wijn beoordeeld' }, drank: { p: 5, naam: 'Drank beoordeeld' },
    kroon: { p: 1, naam: 'Kroon uit de Kroonschuiver' }, medaille: { p: 1, naam: 'Medaille behaald (Fitness of Bolwerk)' },
    arcade: { p: 5, naam: 'Eigen record in de Retrokelder' }, arcadetop: { p: 15, naam: 'Kelderrecord verbroken (Retrokelder)' }
  };
  /** Fitnessmedailles van een speler, nieuwste eerst: [{ m, t }] (m = id van de medaille; ouder zonder m: m = ''). */
  const BW_MED = /^bw(20|1[0-9]|[1-9])[mnzl]$/;   // 20 kaarten sinds 19 dec 2026   // medailles uit Bolwerk (bw<kaart><moeilijkheid>) staan ook als 'medaille' in /kas/doe
  function fitMedailles(pid, alles) {
    return Object.values(((alles && alles.doe) || {})[pid] || {}).filter(v => v && v.a === 'medaille' && !BW_MED.test(v.m || ''))
      .map(v => ({ m: typeof v.m === 'string' && /^[a-z0-9]{2,20}$/.test(v.m) ? v.m : '', t: +v.t || 0 })).sort((a, b) => b.t - a.t);
  }
  /** Bolwerk-medailles van een speler: { 'kaart-moeilijkheid': tijd } (kaart vanaf 0, zoals in bolwerk/engine.js). */
  function bwMedailles(pid, alles) {
    const uit = {};
    for (const v of Object.values(((alles && alles.doe) || {})[pid] || {})) {
      const m = bwMedaille(v);
      if (m) uit[(+m[1] - 1) + '-' + m[2]] = +v.t || 1;
    }
    return uit;
  }
  const bwMedaille = v => v && v.a === 'medaille' && BW_MED.exec(v.m || '') && /^bw(\d+)([mnzl])$/.exec(v.m);
  /** Punten van één actie: een bekende soort, of een neutrale privé-actie p<punten> (alleen de waarden die bestaan). */
  const PRIVE_P = new Set([1, 2, 3, 5, 10, 15]);
  function doeWaarde(a) {
    if (Object.prototype.hasOwnProperty.call(DOE, a)) return DOE[a].p;
    const m = /^p(\d{1,2})$/.exec(String(a || ''));
    return m && PRIVE_P.has(+m[1]) ? +m[1] : 0;
  }
  function doePunten(pid, alles) {
    let p = 0;
    for (const v of Object.values(((alles && alles.doe) || {})[pid] || {})) if (v) p += doeWaarde(v.a);
    return p;
  }

  // ------------------------------------------------------------------ bezit: kopen en ruilen
  const lijstUit = s => String(s || '').split(',').filter(i => CAT[i]);
  /** Rekent voor iedereen tegelijk het bezit uit, op volgorde van tijd: kopen en geaccepteerde ruilen.
      Een ruil die op dat moment niet kan (spullen of punten weg, bv. twee keer hetzelfde weggegeven) telt niet.
      Een aankoop telt alleen als er punten genoeg waren en het geen zeldzaam ding buiten zijn week was.
      alles = { koop: {pid:{id:{i,t,w?}}}, ruil: {id:{v,n,gi,gp,wi,wp,t,a:{s,t}}}, challenges, schat, potje }.
      Geeft { pid: { punten, spullen: {item: n}, uitgegeven, ruilen } }. */
  function bezit(alles) {
    alles = alles || {};
    const st = {};
    const ik = pid => st[pid] || (st[pid] = { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 });
    const { ev } = bezitGebeurtenissen({ alles });
    const gelukt = new Set();
    Object.defineProperty(st, '__ruilOk', { value: gelukt, enumerable: false });
    for (const e of ev) {
      if (e.soort === 'loon') bezitLoon(e, ik);
      else if (e.soort === 'asiel') { const a = ik(e.pid); a.punten -= Math.min(a.punten, ASIEL); a.asiel = (a.asiel || 0) + 1; }
      else if (e.soort === 'koop') bezitKoop(e, ik);
      else bezitRuil(e, ik, gelukt);
    }
    for (const s of Object.values(st)) for (const i of Object.keys(s.spullen)) if (!s.spullen[i]) delete s.spullen[i];
    return st;
  }
  /** bezit: alle kopen, geaccepteerde ruilen, oppasloon en asiel als gebeurtenissen, op volgorde van tijd. */
  function bezitGebeurtenissen({ alles }) {
    const ev = [];
    evKoop(alles, ev); evRuil(alles, ev); evLoon(alles, ev); evAsiel(alles, ev);
    ev.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    return { ev };
  }
  const isPid = x => /^[a-z0-9]{16}$/.test(x);
  function evKoop(alles, ev) {
    for (const [pid, l] of Object.entries(alles.koop || {})) {
      if (!isPid(pid)) continue;
      for (const [id, k] of Object.entries(l || {})) if (k && CAT[k.i]) ev.push({ t: +k.t || 0, id, soort: 'koop', pid, k });
    }
  }
  /** Een ruil telt op het moment dat hij werd geaccepteerd. */
  function evRuil(alles, ev) {
    for (const [id, r] of Object.entries(alles.ruil || {})) if (ruilStatus(r) === 'j' && isPid(r.v) && isPid(r.n) && r.v !== r.n) ev.push({ t: +r.a.t || 0, id, soort: 'ruil', r });
  }
  /** Oppas: per dag dat de oppas echt verzorgde betaalt de eigenaar het afgesproken loon. */
  function evLoon(alles, ev) {
    for (const [id, o] of Object.entries(alles.oppas || {})) {
      if (!geldigeOppas(o)) continue;
      const p = Math.max(0, Math.min(100, +o.p | 0)); if (!p) continue;
      for (const [d, wie] of Object.entries((alles.zorg || {})[o.v] || {})) if (oppasZorgde(o, d, wie)) ev.push({ t: +wie[o.n].t || 0, id: id + d, soort: 'loon', v: o.v, n: o.n, p });
    }
  }
  /** Geaccepteerde oppas tussen twee verschillende spelers. */
  const geldigeOppas = o => o && ruilStatus(o) === 'j' && isPid(o.v) && isPid(o.n) && o.v !== o.n;
  /** Verzorgde de oppas op die dag (binnen de afgesproken periode)? */
  const oppasZorgde = (o, d, wie) => d >= o.van && d <= o.tot && wie && wie[o.n];
  function evAsiel(alles, ev) {
    for (const [pid, l] of Object.entries(alles.asiel || {})) {
      if (!isPid(pid)) continue;
      for (const [id, a] of Object.entries(l || {})) if (a) ev.push({ t: +a.t || 0, id, soort: 'asiel', pid });
    }
  }
  /** bezit: heeft s alle spullen uit de lijst (een ding kan er meer keren in staan)? */
  function heeft(s, lijst) { const nodig = {}; lijst.forEach(i => { nodig[i] = (nodig[i] || 0) + 1; }); return Object.entries(nodig).every(([i, n]) => (s.spullen[i] || 0) >= n); }
  /** bezit: een dag oppasloon van de eigenaar (v) naar de oppas (n), als de eigenaar punten genoeg heeft. */
  function bezitLoon(e, ik) {
    const a = ik(e.v), b = ik(e.n);
    if (a.punten < e.p) return;
    a.punten -= e.p; b.punten += e.p; a.oppasBetaald = (a.oppasBetaald || 0) + e.p; b.oppasVerdiend = (b.oppasVerdiend || 0) + e.p;
  }
  /** Hiervan heb je er hooguit één: een kameruitbreiding, of een huisdier (per soort is er één naam, verzorging en niveau). */
  const eenPerSpeler = c => !!c.een || c.soort === 'd';
  /** Het eerste huisdier dat iemand na een ruil dubbel zou hebben (spullen = wat hij nu heeft), of undefined. */
  const dubbelDier = (spullen, weg, erbij) => erbij.find(i => CAT[i].soort === 'd'
    && (spullen[i] || 0) - weg.filter(x => x === i).length + erbij.filter(x => x === i).length > 1);
  /** bezit: een aankoop telt als er punten genoeg zijn en het ding op dat moment te koop was. */
  function bezitKoop(e, ik) {
    const s = ik(e.pid), c = CAT[e.k.i], prijs = c.p;
    if (s.punten < prijs) return;
    if (c.zeld && !(e.k.w && zeldzaam(e.k.w).includes(c.id))) return;
    if (c.feest && !feestNu(e.t)) return;
    if (c.vast) return;
    if (eenPerSpeler(c) && s.spullen[c.id]) return;   // een tweede kameruitbreiding of zelfde huisdier kost niets en doet niets
    s.punten -= prijs; s.uitgegeven += prijs; s.spullen[c.id] = (s.spullen[c.id] || 0) + 1;
  }
  /** bezit: een geaccepteerde ruil telt als beide nog hebben wat ze weggeven en niemand een dubbel huisdier krijgt. */
  function bezitRuil(e, ik, gelukt) {
    const r = e.r, a = ik(r.v), b = ik(r.n);
    const gi = lijstUit(r.gi), wi = lijstUit(r.wi), gp = Math.max(0, +r.gp | 0), wp = Math.max(0, +r.wp | 0);
    if (a.punten < gp || b.punten < wp || !heeft(a, gi) || !heeft(b, wi)) return;
    if (dubbelDier(a.spullen, gi, wi) || dubbelDier(b.spullen, wi, gi)) return;
    a.punten += wp - gp; b.punten += gp - wp;
    gi.forEach(i => { a.spullen[i]--; b.spullen[i] = (b.spullen[i] || 0) + 1; });
    wi.forEach(i => { b.spullen[i]--; a.spullen[i] = (a.spullen[i] || 0) + 1; });
    a.ruilen++; b.ruilen++;
    gelukt.add(e.id);
  }
  function mijnBezit(pid, alles) { const b = bezit(alles); return b[pid] || { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 }; }
  /** Status van een ruilvoorstel: 'o' open, 'j' geaccepteerd, 'n' geweigerd, 'w' ingetrokken. */
  const ruilStatus = r => (r && r.a && /^[jnw]$/.test(r.a.s) ? r.a.s : 'o');
  /** Hoeveel er van een zeldzaam ding deze week nog te koop is. zeld = { week: { item: { pid: t } } }. */
  const zeldOver = (zeld, wk, i) => Math.max(0, ZELD_VOORRAAD - Object.keys(((zeld || {})[wk] || {})[i] || {}).length);
  /** Kan ik dit kopen? Geeft null (ja) of de reden. */
  function magKopen(i, mijn, zeld, wk) {
    const c = CAT[i];
    if (!c) return 'Dit bestaat niet.';
    wk = wk || week();
    const zf = c.zeld ? zeldFout(i, mijn, zeld, wk) : null;
    if (zf) return zf;
    if (c.een && mijn.spullen[i]) return 'Die heb je al.';
    if (c.soort === 'd' && mijn.spullen[i]) return 'Je hebt er al een. Van elk huisdier kun je er één hebben.';
    if (c.vast) return 'Dit hoort bij het kasteel.';
    if (c.feest && !feestNu()) return 'Alleen te koop op de feestavond (vrijdag vanaf 20:00).';
    if (mijn.punten < c.p) return 'Nog ' + (c.p - mijn.punten) + ' punten tekort.';
    return null;
  }
  /** Zeldzaam ding: alleen in zijn week, zolang de voorraad strekt, en één per persoon. */
  function zeldFout(i, mijn, zeld, wk) {
    if (!zeldzaam(wk).includes(i)) return 'Alleen te koop in de week dat het in de winkel ligt.';
    if (zeldOver(zeld, wk, i) <= 0) return 'Uitverkocht! Misschien wil iemand ruilen.';
    if (mijn.spullen[i]) return 'Je hebt er al een. Laat er ook een voor een ander over.';
    return null;
  }
  /** Hoeveel van een meubel staan er al in je kamer (meer neerzetten dan je hebt mag niet). */
  const neergezet = (kamer, i) => leesMeubels(kamer && kamer.m).filter(m => m.i === i).length;

  /** Ruilvoorstel nakijken vóór versturen of accepteren. Geeft null (goed) of de reden. */
  function ruilFout(r, bezVan, bezNaar) {
    const gi = lijstUit(r.gi), wi = lijstUit(r.wi), gp = +r.gp | 0, wp = +r.wp | 0;
    if (!gi.length && !wi.length && !gp && !wp) return 'Er staat nog niets in de ruil.';
    if (gp < 0 || wp < 0) return 'Punten kunnen niet negatief.';
    if (gp && wp) return 'Punten geven én vragen tegelijk kan niet.';
    if (gi.concat(wi).some(i => CAT[i] && CAT[i].soort === 'u')) return 'Een kameruitbreiding kun je niet ruilen.';
    return ruilSpullenFout(r, gi, wi, bezVan, bezNaar) || ruilPuntenFout(r, gp, wp, bezVan, bezNaar);
  }
  const telSpullen = l => l.reduce((o, i) => { o[i] = (o[i] || 0) + 1; return o; }, {});
  /** Hebben beiden de spullen die ze geven, en krijgt niemand een huisdier dat hij al heeft? */
  function ruilSpullenFout(r, gi, wi, bezVan, bezNaar) {
    for (const [i, n] of Object.entries(telSpullen(gi))) if ((bezVan.spullen[i] || 0) < n) return (r.vn || 'De ander') + ' heeft niet genoeg ' + CAT[i].naam + '.';
    for (const [i, n] of Object.entries(telSpullen(wi))) if ((bezNaar.spullen[i] || 0) < n) return (r.nn || 'De ander') + ' heeft geen ' + CAT[i].naam + ' (meer).';
    const vanDubbel = dubbelDier(bezVan.spullen, gi, wi), naarDubbel = dubbelDier(bezNaar.spullen, wi, gi);
    if (vanDubbel) return (r.vn || 'De ander') + ' heeft al een ' + CAT[vanDubbel].naam + '.';
    if (naarDubbel) return (r.nn || 'De ander') + ' heeft al een ' + CAT[naarDubbel].naam + '.';
    return null;
  }
  /** Hebben beiden de punten die ze geven? */
  function ruilPuntenFout(r, gp, wp, bezVan, bezNaar) {
    if (bezVan.punten < gp) return (r.vn || 'De ander') + ' heeft niet genoeg punten.';
    if (bezNaar.punten < wp) return (r.nn || 'De ander') + ' heeft niet genoeg punten.';
    return null;
  }

  // ------------------------------------------------------------------ huisdieren verzorgen (à la Tamagotchi)
  // Per dier: tijdstip van de laatste keer eten (e), spelen (s) en wassen (w). Elke behoefte zakt in u uur van 100 naar 0.
  // Een automaat in de kamer van de eigenaar houdt die behoefte op 60 of meer (voor als je op vakantie bent).
  const ZORG = {
    e: { naam: 'Eten', doe: 'Voeren', emoji: '🍖', u: 30 },
    s: { naam: 'Plezier', doe: 'Spelen', emoji: '🎾', u: 40 },
    w: { naam: 'Schoon', doe: 'Wassen', emoji: '🛁', u: 60 }
  };
  const ZORG_BONUS = 5, ASIEL = 50, WEG_NA = 48 * 3600e3, AUTO_MIN = 60, VOL = 85;
  /** Behoeften van dit dier: de gewone drie, of die van zijn soort (sterschildpad, konijn). Sleutels blijven e, s, w. */
  function zorgVan(i) {
    const eigen = (CAT[i] && CAT[i].z) || {}, uit = {};
    for (const k of Object.keys(ZORG)) uit[k] = Object.assign({}, ZORG[k], eigen[k] || {});
    return uit;
  }
  /** Welke automaat werkt voor deze behoefte van dit dier? Een soort met eigen automaten (auto: [...]) gebruikt alleen die;
      automaten voor één soort (voor: [...]) werken alleen bij die soort. */
  function automaatWerkt(mi, k, i) {
    const c = CAT[mi], z = zorgVan(i)[k];
    if (!c || c.auto !== k) return false;
    if (z.auto) return z.auto.includes(mi);
    return !c.voor || c.voor.includes(i);
  }
  const automaten = (kamer, i) => { const a = {}; for (const m of leesMeubels(kamer && kamer.m)) if (CAT[m.i].auto && (!i || automaatWerkt(m.i, CAT[m.i].auto, i))) a[CAT[m.i].auto] = m.i; return a; };
  /** Staat het verblijf van dit dier (terrarium, konijnenhok) in de kamer? true als hij er geen nodig heeft. */
  const heeftHuis = (kamer, i) => !(CAT[i] && CAT[i].huis) || leesMeubels(kamer && kamer.m).some(m => m.i === CAT[i].huis);
  /** Hoe gaat het met het dier? rec = { e, s, w, n, x, l }; kamer = kamer van de eigenaar.
      Geeft { e, s, w (0–100), auto, gem, stemming, verdrietig (alles op 0: loopt niet mee), weg (in het asiel), niveau, naam }. */
  function dierStand(rec, nu, kamer, i) {
    // nog nooit verzorgd (net gekocht, nog geen gegevens): dan is hij nog helemaal tevreden
    rec = metTijden(rec, nu);
    const auto = automaten(kamer, i), uit = { auto, huis: heeftHuis(kamer, i) };
    let nulSinds = 0;
    for (const [k, z] of Object.entries(zorgVan(i))) {
      const b = behoefte(+rec[k] || 0, z, nu, auto[k]);
      uit[k] = b.v;
      nulSinds = Math.max(nulSinds, b.nulOp);
    }
    uit.gem = Math.round((uit.e + uit.s + uit.w) / 3);
    uit.verdrietig = uit.e === 0 && uit.s === 0 && uit.w === 0;
    uit.weg = uit.verdrietig && nulSinds !== Infinity && nu - nulSinds > WEG_NA;
    uit.stemming = stemmingVan(uit);
    Object.assign(uit, groeiVan(rec.x));
    uit.naam = rec.n ? schoon(rec.n, 16) : (CAT[i] ? CAT[i].naam : 'Huisdier');
    return uit;
  }
  /** Nog nooit verzorgd (net gekocht, nog geen gegevens): dan is hij nog helemaal tevreden. */
  const metTijden = (rec, nu) => (rec && (rec.e || rec.s || rec.w) ? rec : Object.assign({}, rec, { e: nu, s: nu, w: nu }));
  /** Eén behoefte (0–100): zakt in z.u uur naar 0, met een automaat nooit onder AUTO_MIN; nulOp = wanneer hij op 0 komt. */
  function behoefte(t, z, nu, metAuto) {
    let v = t ? Math.max(0, Math.min(100, 100 - (nu - t) / (z.u * 36e3))) : 0;
    if (metAuto) v = Math.max(v, AUTO_MIN);
    return { v: Math.round(v), nulOp: metAuto ? Infinity : t + z.u * 3600e3 };
  }
  function stemmingVan(uit) {
    if (uit.weg) return '🏚️';
    if (uit.verdrietig) return '😢';
    return uit.gem > 70 ? '😄' : uit.gem > 40 ? '🙂' : uit.gem > 15 ? '😟' : '😢';
  }
  /** Niveau (elke 5 verzorgingen één hoger, tot 10) en hoeveel er nog nodig zijn voor het volgende. */
  function groeiVan(xp) {
    const x = Math.max(0, +xp | 0), niveau = Math.min(10, 1 + Math.floor(x / 5));
    return { niveau, naarVolgend: niveau >= 10 ? 0 : 5 - (x % 5) };
  }
  /** Wat het dier het meest nodig heeft (voor het wolkje boven zijn kop), of null. */
  const nodig = (st, i) => { const k = Object.keys(ZORG).filter(k => st[k] < 30).sort((a, b) => st[a] - st[b])[0]; return k ? zorgVan(i)[k].emoji : null; };
  /** Kan deze behoefte nu verzorgd worden? Niet als hij daarvoor zijn verblijf nodig heeft en dat staat er niet. */
  const kanZorg = (st, i, k) => !zorgVan(i)[k].huis || st.huis;
  /** Mag ik dit dier vandaag verzorgen? Eigen dier, of ik pas op (geaccepteerd en vandaag in de periode). */
  function magVerzorgen(ik, eigenaar, i, oppassen, d) {
    if (ik === eigenaar) return true;
    return !!oppasVoor(ik, eigenaar, i, oppassen, d);
  }
  function oppasVoor(ik, eigenaar, i, oppassen, d) {
    for (const [id, o] of Object.entries(oppassen || {})) if (o && o.v === eigenaar && o.n === ik && o.d === i && ruilStatus(o) === 'j' && o.van <= d && d <= o.tot) return Object.assign({ id }, o);
    return null;
  }
  const dagPlus = (d, n) => { const [j, m, dd] = d.split('-').map(Number); return datum(new Date(j, m - 1, dd + n)); };
  /** Oppasvoorstel nakijken. Geeft null (goed) of de reden. */
  function oppasFout(o, vandaag) {
    if (!o.d || !CAT[o.d] || CAT[o.d].soort !== 'd') return 'Kies een huisdier.';
    const dagenFout = oppasDagenFout(o, vandaag);
    if (dagenFout) return dagenFout;
    const p = +o.p;
    if (!Number.isInteger(p) || p < 0 || p > 100) return 'Betaal 0 tot 100 punten per dag.';
    if (!o.n || o.n === o.v) return 'Kies iemand anders.';
    return null;
  }

  /** Oppasdagen: geldige dagen, op volgorde, niet in het verleden en hooguit een maand. */
  function oppasDagenFout(o, vandaag) {
    if (!isDag(o.van || '') || !isDag(o.tot || '')) return 'Kies de dagen.';
    if (o.tot < o.van) return 'De laatste dag ligt vóór de eerste.';
    if (o.van < (vandaag || datum())) return 'De eerste dag is al voorbij.';
    if (o.tot > dagPlus(o.van, 30)) return 'Maximaal een maand.';
    return null;
  }

  // ------------------------------------------------------------------ ranglijsten
  /** spelers = { pid: { naam, av } }. Geeft { rijk, verzamel, populair, ruil }: [{ pid, naam, av, w }] hoog eerst. */
  function ranglijsten(alles, spelers) {
    const b = bezit(alles);
    const pids = new Set([...Object.keys(spelers || {}), ...Object.keys(b)]);
    const rij = f => [...pids].map(pid => ({ pid, naam: ((spelers || {})[pid] || {}).naam || '?', av: ((spelers || {})[pid] || {}).av || '', w: f(pid) }))
      .filter(x => x.naam !== '?' && x.w > 0).sort((x, y) => y.w - x.w || (x.naam < y.naam ? -1 : 1));
    const waarde = pid => Object.entries((b[pid] || {}).spullen || {}).reduce((s, [i, n]) => s + CAT[i].p * n, 0);
    return {
      rijk: rij(pid => (b[pid] || { punten: verdiend(pid, alles) }).punten),
      verzamel: rij(waarde),
      populair: rij(pid => Object.keys((alles.bez || {})[pid] || {}).filter(x => x !== pid).length),
      ruil: rij(pid => (b[pid] || {}).ruilen || 0),
      reeks: rij(pid => pcReeks(pid, alles).best)
    };
  }

  // ------------------------------------------------------------------ spelletjes aan tafel
  // Zetten als korte tekst: bke = vakjes 0–8, vier = kolommen 0–6. Speler a begint; a = X/rood, b = O/geel.
  const SPEL = {
    bke: { naam: 'Boter, kaas en eieren', w: 3, h: 3 },
    vier: { naam: 'Vier op een rij', w: 7, h: 6 }
  };
  function bord(spel, z) {
    const S = SPEL[spel], b = Array(S.w * S.h).fill(0);
    let beurt = 1;
    for (const ch of String(z || '')) {
      const n = parseInt(ch, 36);
      beurt = spel === 'bke' ? bkeZet(b, n, beurt) : vierZet(S, b, n, beurt);
    }
    return { b, beurt, uitslag: uitslag(spel, b) };
  }
  /** Een zet zetten (als hij mag); geeft wie er daarna aan de beurt is. */
  function bkeZet(b, n, beurt) {
    if (!(n >= 0 && n < 9 && !b[n])) return beurt;
    b[n] = beurt; return 3 - beurt;
  }
  /** Vier op een rij: de schijf valt naar de laagste vrije plek in kolom n. */
  function vierZet(S, b, n, beurt) {
    for (let r = S.h - 1; r >= 0; r--) if (n >= 0 && n < S.w && !b[r * S.w + n]) { b[r * S.w + n] = beurt; return 3 - beurt; }
    return beurt;
  }
  /** Hoeveel gelijke op een rij vanaf (x, y) in richting (dx, dy), hooguit nodig. */
  function opEenRij(S, b, x, y, [dx, dy], nodig) {
    const v = b[y * S.w + x];
    let n = 1;
    while (n < nodig) { const xx = x + dx * n, yy = y + dy * n; if (xx < 0 || yy < 0 || xx >= S.w || yy >= S.h || b[yy * S.w + xx] !== v) break; n++; }
    return n;
  }
  /** 0 = bezig, 1/2 = gewonnen door a/b, 3 = gelijk. */
  function uitslag(spel, b) {
    const S = SPEL[spel], need = spel === 'bke' ? 3 : 4;
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      const v = b[y * S.w + x]; if (!v) continue;
      for (const richting of [[1, 0], [0, 1], [1, 1], [1, -1]]) if (opEenRij(S, b, x, y, richting, need) === need) return v;
    }
    return b.every(Boolean) ? 3 : 0;
  }
  /** Mag deze zet? Geeft de nieuwe zettenreeks of null. */
  function zet(spel, z, n) {
    const st = bord(spel, z), S = SPEL[spel];
    if (st.uitslag) return null;
    if (spel === 'bke' ? (n < 0 || n > 8 || st.b[n]) : (n < 0 || n >= S.w || st.b[n])) return null;
    return String(z || '') + n.toString(36);
  }
  /** Computerzet (voor als je alleen aan tafel zit): winnen, blokkeren, anders midden/willekeurig. */
  function computerZet(spel, z) {
    const st = bord(spel, z), S = SPEL[spel], wie = st.beurt;
    const opties = spel === 'bke' ? [...Array(9).keys()].filter(i => !st.b[i]) : [...Array(S.w).keys()].filter(c => !st.b[c]);
    // eerst zelf winnen, dan de ander blokkeren
    for (const doel of [wie, 3 - wie]) for (const o of opties) { const nb = simuleer(spel, st.b, o, doel); if (nb && uitslag(spel, nb) === doel) return o; }
    const voorkeur = spel === 'bke' ? [4, 0, 2, 6, 8, 1, 3, 5, 7] : [3, 2, 4, 1, 5, 0, 6];
    const goed = voorkeur.filter(o => opties.includes(o));
    return goed.length ? goed[Math.random() < .7 ? 0 : Math.floor(Math.random() * goed.length)] : -1;
  }
  function simuleer(spel, b, o, wie) {
    const S = SPEL[spel]; b = b.slice();
    if (spel === 'bke') { if (b[o]) return null; b[o] = wie; return b; }
    for (let r = S.h - 1; r >= 0; r--) if (!b[r * S.w + o]) { b[r * S.w + o] = wie; return b; }
    return null;
  }

  // ------------------------------------------------------------------ emotes (de lijst: zie wereld-samen.js)
  /** "Python · 1.230" voor boven je hoofd terwijl je in de Retrokelder speelt. */
  const speelTekst = (sp, sc) => { const a = ARCADE.find(x => x[0] === sp); if (!a) return 'Retrokelder'; return a[1] + (Number.isFinite(+sc) && +sc > 0 ? ' · ' + Math.floor(+sc).toLocaleString('nl-NL') : ''); };


  // ------------------------------------------------------------------ judo (de banden: zie wereld-samen.js)
  /** Korte samenvatting uit de judoplanner (W2D 'judo') voor op je mat: examen, trainingen deze maand, wedstrijdpunten. */
  function judoTekst(jd, nu, programmaNaam) {
    if (!jd || typeof jd !== 'object') return '';
    nu = nu ? new Date(nu) : new Date();
    const maand = datum(nu).slice(0, 7), log = Array.isArray(jd.log) ? jd.log : [];
    const deze = log.filter(l => l && typeof l.datum === 'string' && l.datum.slice(0, 7) === maand && l.soort !== 'kracht').length;
    const delen = [];
    if (programmaNaam) delen.push(opWegNaar(jd, nu, programmaNaam));
    delen.push(deze + (deze === 1 ? ' training' : ' trainingen') + ' deze maand');
    if (+((jd.examen || {}).punten) > 0) delen.push((+jd.examen.punten | 0) + ' wedstrijdpunten');
    return schoon(delen.join(' · '), 300);
  }

  /** "Op weg naar … (examen …)" als het examen nog komt, anders "Traint voor …". */
  function opWegNaar(jd, nu, programmaNaam) {
    const ex = jd.examen;
    if (ex && ex.datum && ex.datum >= datum(nu)) return 'Op weg naar ' + programmaNaam + ' (examen ' + ex.datum.split('-').reverse().join('-') + ')';
    return 'Traint voor ' + programmaNaam;
  }

  // ------------------------------------------------------------------ badges en titels
  /** Alle badges met of je hem hebt: [{ id, e, naam, uitleg, titel, heb, nu, doel }]. extra = { kamer, feest, judo }. */
  const BADGES = [
    { id: 'koper', e: '🛍️', naam: 'Eerste aankoop', uitleg: 'Koop iets in de winkel', titel: 'Shopper', doel: 1, tel: x => x.b.uitgegeven > 0 ? 1 : 0 },
    { id: 'verzamel', e: '💎', naam: 'Verzamelaar', uitleg: 'Heb 15 spullen', titel: 'Verzamelaar', doel: 15, tel: x => Object.values(x.b.spullen).reduce((a, n) => a + n, 0) },
    { id: 'rijk', e: '🪙', naam: 'Rijke stinkerd', uitleg: 'Heb 1000 punten', titel: 'Rijke stinkerd', doel: 1000, tel: x => x.b.punten },
    { id: 'zeld', e: '✨', naam: 'Zeldzaam', uitleg: 'Heb een zeldzaam ding', titel: 'Kenner', doel: 1, tel: x => Object.keys(x.b.spullen).filter(i => CAT[i] && CAT[i].zeld).length },
    { id: 'ruil1', e: '🤝', naam: 'Eerste ruil', uitleg: 'Ruil één keer met iemand', titel: 'Handelaar', doel: 1, tel: x => x.b.ruilen },
    { id: 'ruil10', e: '👑', naam: 'Ruilmeester', uitleg: 'Ruil 10 keer', titel: 'Ruilmeester', doel: 10, tel: x => x.b.ruilen },
    { id: 'dier7', e: '🐾', naam: 'Dierenvriend', uitleg: 'Verzorg 7 dagen je huisdier', titel: 'Dierenvriend', doel: 7, tel: x => x.zorg },
    { id: 'dier30', e: '🦄', naam: 'Dierenfluisteraar', uitleg: 'Verzorg 30 dagen je huisdier', titel: 'Dierenfluisteraar', doel: 30, tel: x => x.zorg },
    { id: 'potje', e: '🏆', naam: 'Tafelkampioen', uitleg: 'Win 10 potjes aan tafel', titel: 'Tafelkampioen', doel: 10, tel: x => x.potjes },
    { id: 'schat', e: '🗝️', naam: 'Schatzoeker', uitleg: 'Open 7 keer de schatkist', titel: 'Graaf van de kerker', doel: 7, tel: x => x.schat },
    { id: 'gast', e: '🚪', naam: 'Gastvrij', uitleg: '10 verschillende bezoekers in je kamer', titel: 'Gastvrij', doel: 10, tel: x => x.bezoekers },
    { id: 'reis', e: '🧭', naam: 'Kamerreiziger', uitleg: 'Bezoek 10 kamers van anderen', titel: 'Wereldreiziger', doel: 10, tel: x => x.bezocht },
    { id: 'chal', e: '🥇', naam: 'Dagwinnaar', uitleg: 'Win een dagelijkse challenge', titel: 'Dagwinnaar', doel: 1, tel: x => x.ch.winst },
    { id: 'chal25', e: '🔥', naam: 'Volhouder', uitleg: 'Speel 25 dagelijkse challenges', titel: 'Volhouder', doel: 25, tel: x => x.ch.dagen },
    { id: 'inricht', e: '🛋️', naam: 'Binnenhuisarchitect', uitleg: 'Zet 20 dingen in je kamer', titel: 'Binnenhuisarchitect', doel: 20, tel: x => x.meubels },
    { id: 'feest', e: '🪩', naam: 'Feestbeest', uitleg: 'Wees erbij op de feestavond', titel: 'Feestbeest', doel: 1, tel: x => x.feest ? 1 : 0 },
    { id: 'judo', e: '🥋', naam: 'Judoka', uitleg: 'Leg een judomat in je kamer', titel: 'Judoka', doel: 1, tel: x => x.judo ? 1 : 0 },
    // medailles uit Fitness (elke medaille staat als actie in /kas/doe, zonder wat het precies was)
    { id: 'fit1', e: '🏅', naam: 'Sporter', uitleg: 'Haal een medaille in Fitness', titel: 'Sporter', doel: 1, tel: x => x.fit },
    { id: 'fit10', e: '🏋️', naam: 'Atleet', uitleg: 'Haal 10 medailles in Fitness', titel: 'Atleet', doel: 10, tel: x => x.fit },
    { id: 'fit25', e: '🦾', naam: 'Krachtpatser', uitleg: 'Haal 25 medailles in Fitness', titel: 'Krachtpatser', doel: 25, tel: x => x.fit },
    { id: 'fit50', e: '🏛️', naam: 'Olympiër', uitleg: 'Haal 50 medailles in Fitness', titel: 'Olympiër', doel: 50, tel: x => x.fit },
    // medailles uit Bolwerk
    { id: 'bw1', e: '🏯', naam: 'Verdediger', uitleg: 'Haal een medaille in Bolwerk', titel: 'Verdediger', doel: 1, tel: x => x.bw },
    { id: 'bw10', e: '🧱', naam: 'Vestingbouwer', uitleg: 'Haal 10 medailles in Bolwerk', titel: 'Vestingbouwer', doel: 10, tel: x => x.bw },
    { id: 'bw30', e: '👑', naam: 'Onneembaar', uitleg: 'Haal alle 30 medailles in Bolwerk', titel: 'Onneembaar', doel: 30, tel: x => x.bw }
  ];
  function badges(pid, alles, extra) {
    alles = alles || {}; extra = extra || {};
    const b = bezit(alles)[pid] || { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 };
    const meubels = leesMeubels(vanSpeler(alles.kamers, pid).m);
    const x = {
      b, ch: (alles.challenges || {})[pid] || { dagen: 0, winst: 0 },
      zorg: Object.values(vanSpeler(alles.zorg, pid)).filter(w => w && w[pid]).length,
      potjes: Object.keys(vanSpeler(alles.potje, pid)).length,
      schat: Object.keys(vanSpeler(alles.schat, pid)).length,
      bezoekers: Object.keys(vanSpeler(alles.bez, pid)).filter(q => q !== pid).length,
      bezocht: Object.entries(alles.bez || {}).filter(([k, l]) => k !== pid && l && l[pid]).length,
      meubels: meubels.length,
      feest: !!extra.feest, judo: meubels.some(m => m.i === 'judomat'),
      fit: fitMedailles(pid, alles).length, bw: Object.keys(bwMedailles(pid, alles)).length
    };
    return BADGES.map(d => { const nu = Math.max(0, +d.tel(x) || 0); return { id: d.id, e: d.e, naam: d.naam, uitleg: d.uitleg, titel: d.titel, doel: d.doel, nu: Math.min(nu, d.doel), heb: nu >= d.doel }; });
  }
  const titelOk = t => /^[A-Za-zÀ-ÿ' -]{2,24}$/.test(String(t || '')) && BADGES.some(b => b.titel === t);

  const api = Object.assign({}, SAMEN, {
    K, CAT, SOORT, TE_KOOP, KAMER, kamerGroot, BORD, APPS, VERDIEPING, verdiepingVan, THEMA, THEMA_PLEK, themaVanDatum, speelTekst,
    ZONDER_REEKS, ARCADE, judoTekst, EVOLUTIE, GROEI, evolutie, BADGES, badges, titelOk, ZELD, ZELD_VOORRAAD, ZALEN, DEUR, KAMER_VLOER, KAMER_MUUR, TW, TH, HZ, WELKOM, POTJE, POTJES_PER_DAG, PC, pcPunten, pcReeks, SPEL,
    zaal, zaalId, leesMeubels, meubelCode, maat, tegelsVan, raster, pastHier, vrijePlek, pad, naarScherm, vanScherm,
    datum, week, zeldzaam, schatBuit, RAD, radVak, radBuit, hash, nieuwId, berichtId, kamerNaam,
    challengePunten, verdiend, DOE, doePunten, fitMedailles, bwMedailles, bezit, mijnBezit, zeldOver, magKopen, neergezet, ruilFout, ruilStatus, ranglijsten, lijstUit,
    bord, uitslag, zet, computerZet,
    ZORG, ZORG_BONUS, ASIEL, WEG_NA, AUTO_MIN, VOL, automaten, zorgVan, automaatWerkt, heeftHuis, kanZorg, dierStand, nodig, magVerzorgen, oppasVoor, oppasFout, dagPlus
  });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2Kasteel = api;
})(typeof window !== 'undefined' ? window : globalThis);
