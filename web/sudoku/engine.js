/* Sudoku — puzzels maken en controleren (geen scherm).
   Raster = array van 81 getallen (0 = leeg). Elke puzzel heeft precies één oplossing.
   Niveaus: hoeveel cijfers er al staan, en bij Makkelijk en Normaal moet hij met eenvoudige logica (enige
   mogelijkheid in een vakje of in een rij/kolom/blok) helemaal op te lossen zijn.
   In node: module.exports = { NIVEAUS, maak, oplossingen, los, logisch, kandidaten, fouten, vol, rng, buren }. */
(function (root) {
  'use strict';
  const NIVEAUS = {
    makkelijk: { naam: 'Makkelijk', doel: 40, logisch: true },
    normaal: { naam: 'Normaal', doel: 32, logisch: true },
    moeilijk: { naam: 'Moeilijk', doel: 25, logisch: false }
  };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const BUREN = [];
  for (let i = 0; i < 81; i++) {
    const r = (i / 9) | 0, c = i % 9, s = new Set();
    for (let k = 0; k < 9; k++) { s.add(r * 9 + k); s.add(k * 9 + c); }
    const br = r - r % 3, bc = c - c % 3;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s.add((br + y) * 9 + bc + x);
    s.delete(i); BUREN.push([...s]);
  }
  const EENHEDEN = [];
  for (let k = 0; k < 9; k++) {
    EENHEDEN.push(Array.from({ length: 9 }, (_, j) => k * 9 + j));
    EENHEDEN.push(Array.from({ length: 9 }, (_, j) => j * 9 + k));
    const br = ((k / 3) | 0) * 3, bc = (k % 3) * 3;
    EENHEDEN.push(Array.from({ length: 9 }, (_, j) => (br + ((j / 3) | 0)) * 9 + bc + j % 3));
  }
  const buren = i => BUREN[i];
  function mogelijk(g, i) { let m = 0x3fe; for (const j of BUREN[i]) if (g[j]) m &= ~(1 << g[j]); return m; }
  const bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
  /** Het lege vak met de minste mogelijkheden (stopt bij 0 of 1). */
  function minsteKeuze(g) {
    let best = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!g[i]) { const m = mogelijk(g, i), c = bits(m); if (c < bc) { bc = c; best = i; bm = m; if (c <= 1) break; } }
    return { best, bm, bc };
  }
  /** De cijfers in bitmasker bm, met r door elkaar geschud. */
  function cijfersVan(bm, r) {
    const cijfers = []; for (let d = 1; d <= 9; d++) if (bm & (1 << d)) cijfers.push(d);
    if (r) for (let i = cijfers.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cijfers[i], cijfers[j]] = [cijfers[j], cijfers[i]]; }
    return cijfers;
  }
  /** Aantal oplossingen (tot 'max'); vult 'uit' met de eerste. */
  function oplossingen(g, max, uit, r) {
    g = g.slice(); let n = 0;
    (function zoek() {
      if (n >= max) return;
      const { best, bm, bc } = minsteKeuze(g);
      if (best < 0) { n++; if (uit && n === 1) uit.splice(0, 81, ...g); return; }
      if (!bc) return;
      for (const d of cijfersVan(bm, r)) { g[best] = d; zoek(); if (n >= max) return; }
      g[best] = 0;
    })();
    return n;
  }
  function los(g) { const uit = []; return oplossingen(g, 1, uit) ? uit : null; }
  /** Op te lossen met alleen enkelvoudige stappen? */
  /** Vakjes met nog één mogelijkheid invullen. null = een vakje kan niets meer (tegenspraak). */
  function enkeleStap(g) {
    let iets = false;
    for (let i = 0; i < 81; i++) if (!g[i]) { const m = mogelijk(g, i); if (!m) return null; if (bits(m) === 1) { g[i] = Math.log2(m); iets = true; } }
    return iets;
  }
  /** Een cijfer dat in een rij, kolom of blok maar op één plek kan. */
  function verborgenStap(g) {
    let iets = false;
    for (const E of EENHEDEN) for (let d = 1; d <= 9; d++) {
      if (E.some(i => g[i] === d)) continue;
      const plek = E.filter(i => !g[i] && (mogelijk(g, i) & (1 << d)));
      if (plek.length === 1) { g[plek[0]] = d; iets = true; }
    }
    return iets;
  }
  function logisch(g) {
    g = g.slice();
    for (;;) {
      const enkel = enkeleStap(g);
      if (enkel === null) return false;
      const iets = enkel || verborgenStap(g);
      if (g.every(Boolean)) return true;
      if (!iets) return false;
    }
  }
  function maak(niveau, seed) {
    const N = NIVEAUS[niveau] || NIVEAUS.makkelijk, r = rng(seed || 1);
    const opl = []; oplossingen(new Array(81).fill(0), 1, opl, r);
    const g = opl.slice(), volgorde = Array.from({ length: 81 }, (_, i) => i);
    for (let i = 80; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [volgorde[i], volgorde[j]] = [volgorde[j], volgorde[i]]; }
    let over = 81;
    for (const i of volgorde) {
      if (over <= N.doel) break;
      const v = g[i]; g[i] = 0;
      if (oplossingen(g, 2) !== 1 || (N.logisch && !logisch(g))) g[i] = v; else over--;
    }
    return { niveau: NIVEAUS[niveau] ? niveau : 'makkelijk', start: g, oplossing: opl, seed };
  }
  /** Vakjes met een cijfer dat botst met een ander in dezelfde rij, kolom of blok. */
  function fouten(g) { const uit = new Set(); for (let i = 0; i < 81; i++) if (g[i]) for (const j of BUREN[i]) if (g[j] === g[i]) uit.add(i); return uit; }
  const vol = g => g.every(Boolean) && !fouten(g).size;
  function kandidaten(g, i) { const m = mogelijk(g, i), u = []; for (let d = 1; d <= 9; d++) if (m & (1 << d)) u.push(d); return u; }
  const api = { NIVEAUS, maak, oplossingen, los, logisch, kandidaten, fouten, vol, rng, buren };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Sudoku = api;
})(typeof window !== 'undefined' ? window : globalThis);
