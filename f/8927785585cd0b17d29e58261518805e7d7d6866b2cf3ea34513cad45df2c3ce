/* Mijnenveger — spelregels (geen scherm). Eigen draai:
   - "Nooit gokken": het veld wordt zo gelegd dat het vanaf je eerste tik helemaal met logica op te lossen is
     (de oplosser hieronder probeert het eerst; lukt het na veel pogingen niet, dan krijg je een gewoon veld).
   - Peilstok: één keer per potje een vakje veilig onderzoeken (is het een mijn, dan komt er vanzelf een vlag op).
   - Kronen: onder drie veilige vakjes ligt een kroon. Alles gevonden én alle kronen = een gouden potje.
   In node: module.exports = { NIVEAUS, maak, open, vlag, akkoord, peil, oplosbaar, buren, rng }. */
(function (root) {
  'use strict';
  const NIVEAUS = {
    makkelijk: { naam: 'Makkelijk', b: 9, h: 9, n: 10 },
    normaal: { naam: 'Normaal', b: 10, h: 14, n: 24 },
    moeilijk: { naam: 'Moeilijk', b: 12, h: 18, n: 44 }
  };
  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function buren(b, h, i) {
    const x = i % b, y = (i / b) | 0, uit = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < b && ny < h) uit.push(ny * b + nx);
    }
    return uit;
  }
  /** Nieuw potje. Mijnen komen pas bij de eerste tik (die is altijd veilig, met een open plekje eromheen). */
  function maak(niveau, seed) {
    const N = NIVEAUS[niveau] || NIVEAUS.makkelijk;
    const t = N.b * N.h;
    return { niveau: NIVEAUS[niveau] ? niveau : 'makkelijk', b: N.b, h: N.h, n: N.n, seed: seed >>> 0, mijn: null, getal: null,
      open: new Array(t).fill(0), vlag: new Array(t).fill(0), kroon: new Array(t).fill(0), kronen: 0, peil: 1,
      status: 'klaar', zetten: 0, nooitGokken: false, boem: -1 };
  }
  function legMijnen(s, eerste, r) {
    const t = s.b * s.h, vrij = new Set([eerste, ...buren(s.b, s.h, eerste)]);
    const plekken = []; for (let i = 0; i < t; i++) if (!vrij.has(i)) plekken.push(i);
    for (let i = plekken.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [plekken[i], plekken[j]] = [plekken[j], plekken[i]]; }
    const mijn = new Array(t).fill(0);
    plekken.slice(0, s.n).forEach(i => { mijn[i] = 1; });
    return mijn;
  }
  function getallen(b, h, mijn) { return mijn.map((m, i) => (m ? -1 : buren(b, h, i).reduce((a, j) => a + mijn[j], 0))); }

  /** Kan een speler dit veld vanaf 'eerste' oplossen zonder te gokken? (enkelvoudige regels + deelverzamelingen) */
  function oplosbaar(b, h, mijn, eerste) {
    const t = b * h, g = getallen(b, h, mijn), open = new Array(t).fill(0), vlag = new Array(t).fill(0);
    const B = []; for (let i = 0; i < t; i++) B.push(buren(b, h, i));
    let nOpen = 0; const doel = t - mijn.reduce((a, m) => a + m, 0);
    const doeOpen = i => {
      const stapel = [i];
      while (stapel.length) {
        const k = stapel.pop();
        if (open[k] || vlag[k]) continue;
        if (mijn[k]) return false;
        open[k] = 1; nOpen++;
        if (g[k] === 0) for (const j of B[k]) if (!open[j]) stapel.push(j);
      }
      return true;
    };
    // zeker: een getal met evenveel vlaggen (rest open) of evenveel dichte vakjes (allemaal mijn)
    const zekerStap = () => {
      let iets = false;
      const grens = [];
      for (let i = 0; i < t; i++) {
        if (!open[i] || g[i] <= 0) continue;
        const dicht = B[i].filter(j => !open[j] && !vlag[j]), vl = B[i].filter(j => vlag[j]).length;
        if (!dicht.length) continue;
        const rest = g[i] - vl;
        if (rest === 0) { dicht.forEach(doeOpen); iets = true; }
        else if (rest === dicht.length) { dicht.forEach(j => { vlag[j] = 1; }); iets = true; }
        else grens.push({ c: new Set(dicht), r: rest });
      }
      return { iets, grens };
    };
    // deelverzamelingen: A ⊂ B → B∖A bevat (rB − rA) mijnen
    const deelPaar = (A, C) => {
      if (A.c.size >= C.c.size) return false;
      for (const x of A.c) if (!C.c.has(x)) return false;
      const verschil = [...C.c].filter(x => !A.c.has(x)), r = C.r - A.r;
      if (r === 0) { verschil.forEach(doeOpen); return true; }
      if (r === verschil.length) { verschil.forEach(j => { vlag[j] = 1; }); return true; }
      return false;
    };
    const deelStap = grens => {
      for (let a = 0; a < grens.length; a++) for (let c = 0; c < grens.length; c++) if (a !== c && deelPaar(grens[a], grens[c])) return true;
      return false;
    };
    // tellen: als alle mijnen gevonden zijn, is de rest veilig
    const telStap = () => {
      if (vlag.reduce((x, v) => x + v, 0) !== t - doel) return false;
      for (let i = 0; i < t; i++) if (!open[i] && !vlag[i]) doeOpen(i);
      return true;
    };
    doeOpen(eerste);
    for (let ronde = 0; ronde < 4000 && nOpen < doel; ronde++) {
      const { iets, grens } = zekerStap();
      if (iets) continue;
      if (!deelStap(grens) && !telStap()) return false;
    }
    return nOpen === doel;
  }

  /** Mijnen leggen; liefst (300 pogingen) zo dat je nooit hoeft te gokken. */
  function mijnenLeggen(s, eerste, r) {
    for (let p = 0; p < 300; p++) {
      const m = legMijnen(s, eerste, r);
      if (oplosbaar(s.b, s.h, m, eerste)) { s.nooitGokken = true; return m; }
    }
    return legMijnen(s, eerste, r);
  }
  /** Veilige vakjes met een getal, niet bij de eerste tik: daar kan een kroon onder. */
  function kroonPlekken(s, mijn, eerste) {
    const kand = [], weg = buren(s.b, s.h, eerste);
    for (let i = 0; i < mijn.length; i++) if (!mijn[i] && s.getal[i] > 0 && i !== eerste && !weg.includes(i)) kand.push(i);
    return kand;
  }
  function start(s, eerste) {
    const r = rng(s.seed || 1);
    const mijn = mijnenLeggen(s, eerste, r);
    s.mijn = mijn; s.getal = getallen(s.b, s.h, mijn);
    // drie kronen onder veilige vakjes met een getal (niet bij de eerste tik)
    const kand = kroonPlekken(s, mijn, eerste);
    for (let k = 0; k < 3 && kand.length; k++) s.kroon[kand.splice(Math.floor(r() * kand.length), 1)[0]] = 1;
    s.status = 'bezig';
  }
  function klaarCheck(s) {
    const dicht = s.open.reduce((a, o) => a + (o ? 0 : 1), 0);
    if (dicht === s.n && s.status === 'bezig') { s.status = 'gewonnen'; s.mijn.forEach((m, i) => { if (m) s.vlag[i] = 1; }); }
  }
  function openEen(s, i) {
    const stapel = [i];
    while (stapel.length) {
      const k = stapel.pop();
      if (s.open[k] || s.vlag[k]) continue;
      if (s.mijn[k]) { s.status = 'boem'; s.boem = k; s.open[k] = 1; return; }
      s.open[k] = 1;
      if (s.kroon[k] === 1) { s.kroon[k] = 2; s.kronen++; }
      if (s.getal[k] === 0) for (const j of buren(s.b, s.h, k)) if (!s.open[j]) stapel.push(j);
    }
  }
  /** Een vakje openen. Geeft true als er iets veranderde. */
  function open(s, i) {
    if (s.status === 'gewonnen' || s.status === 'boem' || s.vlag[i]) return false;
    if (s.status === 'klaar') start(s, i);
    if (s.open[i]) return akkoord(s, i);
    s.zetten++; openEen(s, i); klaarCheck(s);
    return true;
  }
  /** Tik op een open getal met evenveel vlaggen eromheen: de rest eromheen gaat open. */
  function akkoord(s, i) {
    if (s.status !== 'bezig' || !s.open[i] || s.getal[i] <= 0) return false;
    const B = buren(s.b, s.h, i);
    if (B.filter(j => s.vlag[j]).length !== s.getal[i]) return false;
    const dicht = B.filter(j => !s.open[j] && !s.vlag[j]);
    if (!dicht.length) return false;
    s.zetten++;
    for (const j of dicht) { openEen(s, j); if (s.status === 'boem') return true; }
    klaarCheck(s);
    return true;
  }
  function vlag(s, i) {
    if (s.status !== 'bezig' || s.open[i]) return false;
    s.vlag[i] = s.vlag[i] ? 0 : 1;
    return true;
  }
  /** Peilstok: veilig onderzoeken (één keer per potje). Mijn → vlag erop; anders gaat het open. */
  function peil(s, i) {
    if (s.status !== 'bezig' || !s.peil || s.open[i]) return null;
    s.peil = 0;
    if (s.mijn[i]) { s.vlag[i] = 1; return 'mijn'; }
    s.vlag[i] = 0; openEen(s, i); klaarCheck(s);
    return 'veilig';
  }
  const vlaggen = s => s.vlag.reduce((a, v) => a + v, 0);

  const api = { NIVEAUS, maak, open, vlag, akkoord, peil, oplosbaar, buren, rng, vlaggen, getallen };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Mijnen = api;
})(typeof window !== 'undefined' ? window : globalThis);
