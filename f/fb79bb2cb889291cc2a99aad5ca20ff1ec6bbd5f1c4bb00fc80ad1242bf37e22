/* W2 Apps — Royal Lounge Castle: het dorp bij het kasteel, zonder scherm (werkt ook in node voor de tests).

   Iedereen heeft een eigen huis met een vast huisnummer, in straten van zes. Het voorbeeld is Roombeek in Enschede:
   nieuwe straten waar de bewoners zelf bepalen hoe hun huis eruitziet. Achter de voordeur zit je eigen kamer.

   Huisnummers staan in /kas/huisnr/n<nummer> = speler (eenmaal vergeven blijft vergeven), het uiterlijk in
   /kas/huis/<speler>/g als 8 tekens, één per onderdeel van HUIS. Wie nog niets koos heeft een huis dat bij zijn
   spelerscode hoort, dus geen twee huizen zien er zomaar hetzelfde uit.

   window.W2KasteelDorp (browser) / module.exports (node). */
(function (root) {
  'use strict';
  const PER_STRAAT = 6, MAX_NR = 999;
  const STRATEN = ['Weverslaan', 'Spinnersstraat', 'Garenpad', 'Museumhof', 'Bleekveld', 'Kleurenlaan', 'Beekpad', 'Vlinderhof', 'Katoenplein', 'Spoelersgang', 'Lindenhof', 'Muzenlaan'];

  // ------------------------------------------------------------------ zo mag je huis eruitzien
  /** Per onderdeel: sleutel, naam en keuzes [naam, extra]. De volgorde (ook van de keuzes) ligt vast: hij staat zo in de database. */
  const HUIS = [
    { k: 'vorm', naam: 'Vorm', l: [['Plat dak'], ['Puntdak'], ['Zadeldak'], ['Schuin dak'], ['Rond dak'], ['Trapgevel'], ['Zaagtanddak'], ['Gestapeld']] },
    { k: 'hoogte', naam: 'Hoogte', l: [['Laag', 1.45], ['Gewoon', 2.15], ['Hoog', 2.75]] },
    { k: 'gevel', naam: 'Gevel', l: [['Baksteen', '#a4523c'], ['Hout', '#8a5c36'], ['Zink', '#8c98a4'], ['Cortenstaal', '#a5552a'], ['Glas', '#6fa9c4'], ['Stucwerk', '#efe9dc'], ['Leisteen', '#4a515c'], ['Bamboe', '#c9a45c']] },
    { k: 'kleur', naam: 'Kleur', l: [['Van het materiaal', ''], ['Wit', '#f4f1ea'], ['Zwart', '#2c2c34'], ['Rood', '#c8403a'], ['Oranje', '#e8813a'], ['Geel', '#f0c23c'], ['Limoen', '#a6c64a'], ['Groen', '#3f8a55'], ['Turkoois', '#38a8a0'], ['Blauw', '#3f74c8'], ['Paars', '#7d58b8'], ['Roze', '#e88aae']] },
    { k: 'ramen', naam: 'Ramen', l: [['Grote pui'], ['Raster'], ['Lange strook'], ['Rond'], ['Kriskras'], ['Smal en hoog']] },
    { k: 'deur', naam: 'Voordeur', l: [['Rood', '#d03a34'], ['Geel', '#f2c53a'], ['Blauw', '#3a6fd0'], ['Groen', '#2f8f55'], ['Wit', '#f2f0ea'], ['Zwart', '#23232a'], ['Oranje', '#ec7f2e'], ['Paars', '#8450c0']] },
    { k: 'extra', naam: 'Extra', l: [['Niets'], ['Schoorsteen'], ['Zonnepanelen'], ['Klimop'], ['Balkon'], ['Daktuin'], ['Kunst op de gevel'], ['Vlag']] },
    { k: 'tuin', naam: 'Voortuin', l: [['Gras'], ['Bloemen'], ['Boom'], ['Haag'], ['Grind met keien'], ['Moestuin'], ['Vijver']] }
  ];
  const LENGTE = HUIS.length;

  /** 32-bits getal uit een tekst (FNV-1a met een extra roering). */
  function getal(t) { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; }
  /** Klopt deze code (juiste lengte, elke keuze bestaat)? */
  const codeOk = c => typeof c === 'string' && c.length === LENGTE && HUIS.every((o, n) => /^[0-9a-z]$/.test(c[n]) && parseInt(c[n], 36) < o.l.length);
  /** Het huis dat je krijgt zolang je nog niets koos: altijd hetzelfde voor dezelfde speler. */
  const codeVan = pid => HUIS.map((o, n) => { const g = getal(pid + '/' + o.k + n); return (o.k === 'kleur' && g % 5 < 3 ? 0 : g % o.l.length).toString(36); }).join('');   // meestal de kleur van het materiaal zelf
  const willekeurig = rnd => HUIS.map(o => Math.floor((rnd || Math.random)() * o.l.length).toString(36)).join('');
  /** Code → { vorm: 1, hoogte: 2, … }; een kapotte code wordt het standaardhuis van die speler. */
  function huisLees(code, pid) { const c = codeOk(code) ? code : codeVan(pid || ''); return Object.fromEntries(HUIS.map((o, n) => [o.k, parseInt(c[n], 36)])); }
  const zetKeuze = (code, k, i) => { const n = HUIS.findIndex(o => o.k === k); const c = n < 0 ? code : code.slice(0, n) + Number(i).toString(36) + code.slice(n + 1); return codeOk(c) ? c : code; };
  /** Hoofdkleur van de gevel. */
  const gevelKleur = h => HUIS[3].l[h.kleur][1] || HUIS[2].l[h.gevel][1];

  // ------------------------------------------------------------------ huisnummers en straten
  const isPid = p => /^[a-z0-9]{16}$/.test(String(p || ''));
  const nrUit = k => (/^n[1-9][0-9]{0,2}$/.test(k) ? +k.slice(1) : 0);
  /** Vaste nummers uit de database (bij twee nummers telt het laagste), en wie er nog geen heeft krijgt alvast het volgende
      vrije nummer. Geeft { van: { speler: nr }, wie: { nr: speler }, nieuw: [[nr, speler], …] (nog vast te leggen) }. */
  function nummers(boom, pids) {
    const van = {}, wie = {}, bezet = new Set(), nieuw = [];
    for (const nr of Object.keys(boom || {}).map(nrUit).filter(Boolean).sort((a, b) => a - b)) {
      const p = boom['n' + nr]; bezet.add(nr);
      if (isPid(p) && !van[p]) { van[p] = nr; wie[nr] = p; }
    }
    let nr = 1;
    for (const p of pids || []) {
      if (!isPid(p) || van[p]) continue;
      while (bezet.has(nr)) nr++;
      if (nr > MAX_NR) break;
      van[p] = nr; wie[nr] = p; bezet.add(nr); nieuw.push([nr, p]);
    }
    return { van, wie, nieuw };
  }
  const straatVan = nr => Math.floor((Math.max(1, nr | 0) - 1) / PER_STRAAT) + 1;
  /** Hoeveel straten er zijn: er is altijd minstens één vrije kavel. */
  const straten = nrs => straatVan(Math.max(0, ...Object.keys(nrs.wie).map(Number)) + 1);
  const straatNaam = n => STRATEN[n - 1] || STRATEN[(n - 1) % STRATEN.length] + ' ' + (Math.floor((n - 1) / STRATEN.length) + 1);
  /** Zelf gekozen straatnaam opschonen: 2 tot 24 tekens, anders ''. */
  const schoneNaam = t => { const s = String(t || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24).trim(); return s.length < 2 ? '' : s; };
  /** De naam op het straatbord: wat de bewoners kozen (namen = { 'd-3': { n } } uit /kas/straat), anders de vaste naam. */
  const naamVanStraat = (n, namen) => schoneNaam(((namen || {})['d-' + n] || {}).n) || straatNaam(n);
  /** Elke straat zijn eigen bestrating en bomen: { steen, voeg, band, boom }. */
  const STIJL = [
    { steen: '#b5a596', band: '#d9d2c4', boom: 'straatboom' }, { steen: '#b98d78', band: '#e3d6c6', boom: 'bloesem' },
    { steen: '#a3a6ad', band: '#dcdde0', boom: 'beuk' }, { steen: '#c2ab84', band: '#e8dfc9', boom: 'straatboom' },
    { steen: '#a78f9c', band: '#ded3da', boom: 'bloesem' }, { steen: '#98a394', band: '#d6dccf', boom: 'beuk' }
  ];
  const stijl = n => STIJL[(Math.max(1, n) - 1) % STIJL.length];
  const straatId = s => { const m = /^d-([1-9][0-9]{0,2})$/.exec(String(s || '')); return m ? +m[1] : 0; };
  /** Wat er in straat n staat: zes plekken { nr, p (speler of null) }. */
  const straatHuizen = (nrs, n) => Array.from({ length: PER_STRAAT }, (_, i) => { const nr = (n - 1) * PER_STRAAT + i + 1; return { nr, p: nrs.wie[nr] || null }; });

  // ------------------------------------------------------------------ de straat als zaal
  // De straat loopt recht naar beneden over het scherm (in tegels dus schuin): alle tegels waar x en y dicht bij elkaar liggen.
  // Links en rechts drie vrijstaande huizen, met om de RIJ tegels een nieuw paar; zo staat er nooit een huis voor een ander.
  const MAAT = 23, BREED = 2, RIJ = 8, PAREN = 3;
  /** Plek i (0…5): x, y = tegel voor de voordeur; vx, vy = hoek van de kavel aan de straatkant. */
  const PLEK = Array.from({ length: PER_STRAAT }, (_, i) => { const links = i % 2 === 0, r = Math.floor(i / 2) * RIJ; return links ? { links, vx: r, vy: r + 3, x: r, y: r + 4 } : { links, vx: r + 3, vy: r, x: r + 4, y: r }; });
  const VAST = [['koets', 10, 8, { actie: 'koets' }], ['dorpsbord', 6, 7, { actie: 'dorp' }], ['parkbank', 13, 15], ['lantaarn', 6, 8], ['lantaarn', 8, 6], ['lantaarn', 14, 16], ['lantaarn', 16, 14], ['bloembak', 0, 2], ['bloembak', 2, 0], ['bloembak', 15, 17], ['bloembak', 17, 15]];
  const BOMEN = [[3, 5], [5, 3], [11, 13], [13, 11]];
  /** Straat n. huizen: [{ nr, p, naam, g (code), ik, thuis, vr }], op volgorde van de plekken. */
  function straatDef(n, huizen, namen) {
    const kaart = Array.from({ length: MAAT }, (_, y) => Array.from({ length: MAAT }, (_, x) => (Math.abs(x - y) <= BREED ? '.' : ' '))), l = [];
    PLEK.forEach((q, i) => {
      const h = (huizen || [])[i] || {}, nr = (n - 1) * PER_STRAAT + i + 1, p = isPid(h.p) ? h.p : null;
      if (p) for (let k = 0; k <= 1; k++) kaart[q.y + (q.links ? 0 : k)][q.x + (q.links ? k : 0)] = k ? '.' : 'R';   // tuinpad naar de straat
      l.push(Object.assign({ nr, p, naam: p ? String(h.naam || 'Iemand') : '', h: p ? huisLees(h.g, p) : null, ik: !!h.ik, thuis: !!h.thuis, vr: !!h.vr }, q));
    });
    return { def: { naam: naamVanStraat(n, namen), vloer: 'straat', muur: '#4b6b3a', kaart: kaart.map(r => r.join('')), start: [12, 12] },
      meubels: VAST.concat(BOMEN.map(([x, y]) => [stijl(n).boom, x, y])).map((v, i) => ({ i: v[0], x: v[1], y: v[2], r: 0, slot: 'v' + i, extra: v[3] || null })), huizen: l };
  }

  const api = { PER_STRAAT, MAX_NR, STRATEN, HUIS, codeOk, codeVan, willekeurig, huisLees, zetKeuze, gevelKleur, nummers, straatVan, straten, straatNaam, schoneNaam, naamVanStraat, stijl, straatId, straatHuizen, straatDef, PLEK, RIJ, PAREN, BREED };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2KasteelDorp = api;
})(typeof window !== 'undefined' ? window : globalThis);
