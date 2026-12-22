/* Moordoku — een moord in het kasteel, opgelost als een sudoku (eigen spel, geen bestaande puzzels).
   Een plattegrond van N × N vakjes, verdeeld in kamers. In elke rij en elke kolom stond precies één persoon.
   Op tafels en kasten kan niemand staan. Met de aanwijzingen zet je iedereen op zijn plek.
   De dader is de enige die alleen met het slachtoffer in een kamer was.
   Elke puzzel wordt hier gemaakt en heeft precies één oplossing.
   In node: module.exports = { NIVEAUS, maak, oplossingen, controleer, dader, tekst, rng, MENSEN, KAMERS, DINGEN }. */
(function (root) {
  'use strict';
  const NIVEAUS = {
    makkelijk: { naam: 'Makkelijk', n: 5, kamers: 4, soorten: ['kamer', 'niet', 'rij', 'kolom', 'op', 'naast', 'samen', 'alleen', 'hoek'] },
    normaal: { naam: 'Normaal', n: 6, kamers: 5, soorten: ['kamer', 'niet', 'op', 'naast', 'samen', 'alleen', 'links', 'boven', 'hoek', 'rij', 'kolom'] },
    moeilijk: { naam: 'Moeilijk', n: 6, kamers: 6, soorten: ['niet', 'op', 'naast', 'samen', 'alleen', 'links', 'boven', 'hoek', 'kamer'] }
  };
  const MENSEN = [
    { id: 'A', naam: 'Gravin Agaat', e: '👸' }, { id: 'B', naam: 'Butler Bas', e: '🤵' }, { id: 'C', naam: 'Kok Corrie', e: '👩‍🍳' },
    { id: 'D', naam: 'Dokter Dirk', e: '🧑‍⚕️' }, { id: 'E', naam: 'Ridder Evert', e: '🛡️' }, { id: 'F', naam: 'Freule Fien', e: '💃' },
    { id: 'G', naam: 'Tuinman Gijs', e: '🧑‍🌾' }, { id: 'H', naam: 'Hofnar Hugo', e: '🃏' }
  ];
  const KAMERS = ['Hal', 'Keuken', 'Bibliotheek', 'Wapenkamer', 'Kapel', 'Wijnkelder', 'Troonzaal', 'Serre'];
  const KLEUR = ['#e8c48a', '#a9d18e', '#9cc3e6', '#e6a3a3', '#c9b3e6', '#e6d38a', '#8fd1c4', '#f0b98a'];
  // op = mag erop staan (stoel, tapijt), blok = niemand kan er staan (tafel, kast); naast-aanwijzingen gaan over alles
  const DINGEN = { stoel: { e: '🪑', op: 1, zin: 'zat op een stoel' }, tapijt: { e: '🟫', op: 1, zin: 'stond op een tapijt' },
    plant: { e: '🪴', blok: 1, zin: 'een plant' }, tafel: { e: '🍽️', blok: 1, zin: 'een tafel' }, kast: { e: '📚', blok: 1, zin: 'een kast' }, harnas: { e: '🗡️', blok: 1, zin: 'een harnas' } };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const schud = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rangtel = ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde', 'zevende'];

  function maakKamers(n, k, r) {
    const kamer = new Array(n * n).fill(-1), rand = [];
    const zaad = schud(Array.from({ length: n * n }, (_, i) => i), r).slice(0, k);
    zaad.forEach((c, i) => { kamer[c] = i; rand.push(c); });
    const nb = c => { const x = c % n, y = (c / n) | 0, u = []; if (x) u.push(c - 1); if (x < n - 1) u.push(c + 1); if (y) u.push(c - n); if (y < n - 1) u.push(c + n); return u; };
    let leeg = n * n - k;
    while (leeg > 0) {
      const c = rand[Math.floor(r() * rand.length)], vrij = nb(c).filter(j => kamer[j] < 0);
      if (!vrij.length) { rand.splice(rand.indexOf(c), 1); continue; }
      const j = vrij[Math.floor(r() * vrij.length)]; kamer[j] = kamer[c]; rand.push(j); leeg--;
    }
    // elke kamer minstens 3 vakjes
    const tel = new Array(k).fill(0); kamer.forEach(x => tel[x]++);
    return tel.every(t => t >= 3) ? kamer : null;
  }
  const buren4 = (n, c) => { const x = c % n, y = (c / n) | 0, u = []; if (x) u.push(c - 1); if (x < n - 1) u.push(c + 1); if (y) u.push(c - n); if (y < n - 1) u.push(c + n); return u; };

  /** Klopt aanwijzing a bij posities pos (persoon-index → vakje, of -1 = nog niet)? null = nog niet te zeggen. */
  const inHoek = (n, p) => { const x = p % n, y = (p / n) | 0; return (x === 0 || x === n - 1) && (y === 0 || y === n - 1); };
  /** Aanwijzing over twee mensen: null zolang de tweede nog nergens staat. */
  const paar = f => (P, a, p, q) => (q < 0 ? null : f(P, p, q));
  const PAST = {
    kamer: (P, a, p) => P.kamer[p] === a.k,
    niet: (P, a, p) => P.kamer[p] !== a.k,
    rij: (P, a, p) => ((p / P.n) | 0) === a.r,
    kolom: (P, a, p) => p % P.n === a.r,
    op: (P, a, p) => P.ding[p] === a.d,
    naast: (P, a, p) => buren4(P.n, p).some(j => P.ding[j] === a.d),
    hoek: (P, a, p) => inHoek(P.n, p),
    samen: paar((P, p, q) => P.kamer[p] === P.kamer[q]),
    links: paar((P, p, q) => p % P.n < q % P.n),
    boven: paar((P, p, q) => ((p / P.n) | 0) < ((q / P.n) | 0)),
    alleen: (P, a, p, q, pos) => (pos.some(x => x < 0) ? null : pos.every((x, i) => i === a.p || P.kamer[x] !== P.kamer[p])),
  };
  function past(P, a, pos) {
    const p = pos[a.p], q = a.q != null ? pos[a.q] : null;
    if (p < 0) return null;
    const f = Object.prototype.hasOwnProperty.call(PAST, a.s) ? PAST[a.s] : null;
    return f ? f(P, a, p, q, pos) : false;
  }
  const geblokt = (P, c) => DINGEN[P.ding[c]] && DINGEN[P.ding[c]].blok;
  /** De vakjes waar persoon i kan staan volgens de eigen aanwijzingen. */
  function kandidaten(P, A, pos, i) {
    const n = P.n, eigen = A.filter(a => a.p === i && a.q == null && a.s !== 'alleen'), l = [];
    for (let c = 0; c < n * n; c++) {
      if (geblokt(P, c)) continue;
      pos[i] = c; if (eigen.every(a => past(P, a, pos))) l.push(c);
    }
    pos[i] = -1;
    return l;
  }
  /** Aantal oplossingen (tot max) voor puzzel P met aanwijzingen A. */
  function oplossingen(P, A, max, uit) {
    const n = P.n, m = P.mensen.length, pos = new Array(m).fill(-1), rijVol = new Array(n).fill(0), kolVol = new Array(n).fill(0);
    const kand = [];
    for (let i = 0; i < m; i++) kand.push(kandidaten(P, A, pos, i));
    const volgorde = Array.from({ length: m }, (_, i) => i).sort((a, b) => kand[a].length - kand[b].length);
    const z = { P, A, n, m, pos, rijVol, kolVol, kand, volgorde, max, uit, tel: 0 };
    zoek(z, 0);
    return z.tel;
  }
  const kloptNog = z => z.A.every(a => past(z.P, a, z.pos) !== false);
  /** Iedereen geplaatst: telt als oplossing als alle aanwijzingen kloppen (de eerste gaat in z.uit). */
  function gevonden(z) {
    if (!kloptNog(z)) return;
    z.tel++;
    if (z.uit && z.tel === 1) z.uit.splice(0, z.m, ...z.pos);
  }
  /** Persoon nummer d (in volgorde) op elk mogelijk vakje proberen: één per rij en kolom. */
  function zoek(z, d) {
    if (z.tel >= z.max) return;
    if (d === z.m) { gevonden(z); return; }
    const i = z.volgorde[d];
    for (const c of z.kand[i]) {
      const r = (c / z.n) | 0, k = c % z.n;
      if (z.rijVol[r] || z.kolVol[k]) continue;
      z.pos[i] = c; z.rijVol[r] = 1; z.kolVol[k] = 1;
      if (kloptNog(z)) zoek(z, d + 1);
      z.pos[i] = -1; z.rijVol[r] = 0; z.kolVol[k] = 0;
      if (z.tel >= z.max) return;
    }
  }
  /** Wie was alleen met het slachtoffer in een kamer? (index, of -1) */
  function dader(P, pos) {
    const k = P.kamer[pos[P.slachtoffer]], mee = pos.map((c, i) => (i !== P.slachtoffer && P.kamer[c] === k ? i : -1)).filter(i => i >= 0);
    return mee.length === 1 ? mee[0] : -1;
  }
  function alleWaar(P, pos) {
    const n = P.n, uit = [];
    pos.forEach((c, i) => {
      const x = c % n, y = (c / n) | 0;
      uit.push({ s: 'kamer', p: i, k: P.kamer[c] });
      const andere = [...new Set(P.kamer)].filter(k => k !== P.kamer[c]);
      andere.forEach(k => uit.push({ s: 'niet', p: i, k }));
      uit.push({ s: 'rij', p: i, r: y }, { s: 'kolom', p: i, r: x });
      if (DINGEN[P.ding[c]] && DINGEN[P.ding[c]].op) uit.push({ s: 'op', p: i, d: P.ding[c] });
      new Set(buren4(n, c).map(j => P.ding[j]).filter(Boolean)).forEach(d => uit.push({ s: 'naast', p: i, d }));
      if ((x === 0 || x === n - 1) && (y === 0 || y === n - 1)) uit.push({ s: 'hoek', p: i });
      pos.forEach((c2, j) => {
        if (j === i) return;
        if (P.kamer[c] === P.kamer[c2] && i < j) uit.push({ s: 'samen', p: i, q: j });
        if (x < c2 % n) uit.push({ s: 'links', p: i, q: j });
        if (y < ((c2 / n) | 0)) uit.push({ s: 'boven', p: i, q: j });
      });
      if (pos.every((c2, j) => j === i || P.kamer[c2] !== P.kamer[c])) uit.push({ s: 'alleen', p: i });
    });
    return uit;
  }
  /** Dingen in de kamers: blokkades en stoelen/tapijten. */
  function maakDingen(n, r) {
    const ding = new Array(n * n).fill('');
    const vakken = schud(Array.from({ length: n * n }, (_, i) => i), r);
    const blokSoort = ['tafel', 'kast', 'plant', 'harnas'], opSoort = ['stoel', 'tapijt'];
    vakken.slice(0, n - 1).forEach((c, i) => { ding[c] = blokSoort[i % blokSoort.length]; });
    vakken.slice(n - 1, 2 * n).forEach((c, i) => { ding[c] = opSoort[i % 3 === 2 ? 1 : 0]; });
    return ding;
  }
  /** Aanwijzingen: willekeurig uit de ware, tot er één oplossing is; daarna overbodige weg. null als het niet lukt. */
  function kiesAanwijzingen(P, pool) {
    const A = [];
    let gelukt = false;
    for (const a of pool) {
      A.push(a);
      if (A.length >= 3 && oplossingen(P, A, 2) === 1) { gelukt = true; break; }
      if (A.length > 40) break;
    }
    if (!gelukt) return null;
    for (let i = A.length - 1; i >= 0; i--) { const weg = A.splice(i, 1)[0]; if (oplossingen(P, A, 2) !== 1) A.splice(i, 0, weg); }
    return A;
  }
  /** Eén poging om een puzzel te maken; null als het niet lukt. */
  function poging(niveau, N, r, seed) {
    const n = N.n;
    const kamer = maakKamers(n, N.kamers, r);
    if (!kamer) return null;
    const ding = maakDingen(n, r);
    // oplossing: één per rij en kolom, niet op een blokkade
    const perm = schud(Array.from({ length: n }, (_, i) => i), r);
    const pos = perm.map((x, y) => y * n + x);
    if (pos.some(c => DINGEN[ding[c]] && DINGEN[ding[c]].blok)) return null;
    const mensen = schud(MENSEN.slice(), r).slice(0, n);
    const volgordeMensen = schud(Array.from({ length: n }, (_, i) => i), r);
    const posP = new Array(n); volgordeMensen.forEach((m, i) => { posP[m] = pos[i]; });
    const P = { n, kamer, ding, mensen, kamerNamen: schud(KAMERS.slice(), r).slice(0, N.kamers), slachtoffer: Math.floor(r() * n) };
    if (dader(P, posP) < 0) return null;
    const pool = schud(alleWaar(P, posP).filter(a => N.soorten.includes(a.s) && a.p !== P.slachtoffer || a.s === 'kamer' && a.p === P.slachtoffer && niveau === 'makkelijk'), r);
    const A = kiesAanwijzingen(P, pool);
    if (!A) return null;
    // het slachtoffer zelf ook vinden moet kunnen: dat volgt uit de rest (één per rij/kolom)
    return Object.assign(P, { niveau: NIVEAUS[niveau] ? niveau : 'makkelijk', aanw: A, oplossing: posP, dader: dader(P, posP), seed });
  }
  function maak(niveau, seed) {
    const N = NIVEAUS[niveau] || NIVEAUS.makkelijk, r = rng(seed || 1);
    for (let k = 0; k < 200; k++) {
      const P = poging(niveau, N, r, seed);
      if (P) return P;
    }
    return null;
  }
  /** Tekst van een aanwijzing. */
  const TEKST = {
    kamer: (a, naam, kn) => `${naam(a.p)} was in de ${kn(a.k)}.`,
    niet: (a, naam, kn) => `${naam(a.p)} was niet in de ${kn(a.k)}.`,
    rij: (a, naam) => `${naam(a.p)} stond in de ${rangtel[a.r]} rij van boven.`,
    kolom: (a, naam) => `${naam(a.p)} stond in de ${rangtel[a.r]} kolom van links.`,
    op: (a, naam) => `${naam(a.p)} ${DINGEN[a.d].zin}.`,
    naast: (a, naam) => `${naam(a.p)} stond direct naast een ${a.d} (boven, onder, links of rechts).`,
    hoek: (a, naam) => `${naam(a.p)} stond in een hoek van de plattegrond.`,
    samen: (a, naam) => `${naam(a.p)} en ${naam(a.q)} waren in dezelfde kamer.`,
    links: (a, naam) => `${naam(a.p)} stond ergens links van ${naam(a.q)}.`,
    boven: (a, naam) => `${naam(a.p)} stond ergens boven ${naam(a.q)} (hoger op de plattegrond).`,
    alleen: (a, naam) => `${naam(a.p)} was helemaal alleen in een kamer.`,
  };
  function tekst(P, a) {
    const naam = i => P.mensen[i].naam, kn = k => P.kamerNamen[k];
    const f = Object.prototype.hasOwnProperty.call(TEKST, a.s) ? TEKST[a.s] : null;
    return f ? f(a, naam, kn) : '';
  }
  /** Fouten in een (deels) ingevulde plattegrond: persoon-indexen die niet op hun plek staan. */
  function controleer(P, pos) { return pos.map((c, i) => (c >= 0 && c !== P.oplossing[i] ? i : -1)).filter(i => i >= 0); }
  const api = { NIVEAUS, maak, oplossingen, controleer, dader, tekst, rng, MENSEN, KAMERS, KLEUR, DINGEN, past };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Moordoku = api;
})(typeof window !== 'undefined' ? window : globalThis);
