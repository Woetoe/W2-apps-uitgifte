/* W2 Apps — Barricade: bord, regels en computer (december 2026). Eigen bord en eigen tekeningen, naar het oude gezelschapsspel.

   Bord: BORD hieronder, van boven (de kroon, K) naar beneden (de onderste rij). o = vakje, B = vakje waar bij het begin een
   barricade staat. Vakjes die naast of onder elkaar liggen zijn verbonden. Een vakje is een nummer (volgorde van lezen).
   Regels:
   - Ieder vijf pionnen in zijn huis onder het bord. Een pion komt met elke worp naar buiten: het startvakje telt als één stap.
   - Je loopt met één pion precies zoveel stappen als je gooit, alle kanten op, maar in één beurt nooit twee keer over hetzelfde vakje.
   - Over pionnen spring je heen, over barricades niet. Kom je precies op een pion van een ander, dan gaat die naar huis.
   - Kom je precies op een barricade, dan pak je hem op en leg je hem ergens anders: op elk leeg vakje, behalve de onderste rij en de kroon.
   - Op je eigen pion mag je niet eindigen. Kun je niets, dan is je beurt voorbij. Wie precies op de kroon komt, wint.
   - Keuze: na een 6 mag je nog een keer (opt.zes).

   Stand M: { spelers, pion: [[vakje of -1 = thuis] × 5], bar: [vakjes], beurt, fase: 'gooi' | 'zet' | 'leg' | 'pas', worp, vorig (de worp ervoor), over, winnaar, laatste, seq }
   In node te testen. */
(function (root) {
  'use strict';
  const BORD = [
    '......K......',
    '......B......',
    '..ooooBoooo..',
    '..o.......o..',
    '..ooBoooBoo..',
    '....o...o....',
    '..oooBoBooo..',
    '..o...o...o..',
    'oooBoooooBooo',
    'o...o...o...o',
    'oBoooBoBoooBo',
    '..o...o...o..',
    'ooooooooooooo'
  ];
  const KOL = BORD[0].length, RIJ = BORD.length, THUIS = -1, PIONNEN = 5;
  const VAK = [], NR = {}, BEGIN = [];
  BORD.forEach((r, y) => [...r].forEach((t, x) => {
    if (t === '.') return;
    NR[x + ',' + y] = VAK.length;
    if (t === 'B') BEGIN.push(VAK.length);
    VAK.push({ x, y });
  }));
  const KROON = NR['6,0'];
  const BUREN = VAK.map(v => [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([a, b]) => NR[(v.x + a) + ',' + (v.y + b)]).filter(n => n != null));
  const ONDER = VAK.map(v => v.y === RIJ - 1);
  /** Startvakje per huis (vier huizen onder het bord, van links naar rechts). */
  const START = [1, 4, 8, 11].map(x => NR[x + ',' + (RIJ - 1)]);
  /** Welke huizen er meedoen bij 2, 3 of 4 spelers. */
  const HUIZEN = { 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] };

  const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  function nieuwSpel(spelers, opt, rnd) {
    const r = rnd || Math.random, n = spelers.length;
    return {
      v: 1, gid: uid(), seq: 0, opt: Object.assign({ zes: true }, opt),
      spelers: spelers.map((s, i) => Object.assign({}, s, { huis: HUIZEN[n][i] })),
      pion: spelers.map(() => Array(PIONNEN).fill(THUIS)), bar: BEGIN.slice(),
      beurt: Math.floor(r() * n), fase: 'gooi', worp: 0, over: false, winnaar: null, laatste: null
    };
  }

  /** Waar kan een pion van p vanaf vakje van met n stappen komen? { vakje: pad }, het pad is wat hij onderweg raakt. */
  function doelen(M, p, van, n) {
    const uit = {}, bar = new Set(M.bar), eigen = new Set(M.pion[p]);
    const loop = (v, over, pad) => {
      if (over === 0) { if (!eigen.has(v) && !uit[v]) uit[v] = pad; return; }
      if (bar.has(v) || v === KROON) return;           // hier kun je alleen eindigen
      for (const b of BUREN[v]) if (!pad.includes(b) && b !== van) loop(b, over - 1, pad.concat(b));
    };
    if (van === THUIS) loop(START[M.spelers[p].huis], n - 1, [START[M.spelers[p].huis]]);
    else for (const b of BUREN[van]) loop(b, n - 1, [b]);
    return uit;
  }
  /** Alle zetten van p: [{ i: pion, naar, pad }]. Pionnen die thuis staan zijn allemaal gelijk: alleen de eerste telt. */
  function zetten(M, p, n) {
    const uit = [];
    let thuis = false;
    M.pion[p].forEach((van, i) => {
      if (van === THUIS) { if (thuis) return; thuis = true; }
      const d = doelen(M, p, van, n);
      for (const k of Object.keys(d)) uit.push({ i, naar: +k, pad: d[k] });
    });
    return uit;
  }
  const bezet = (M, v) => M.pion.some(l => l.includes(v));
  /** Mag er op vakje v een barricade komen te staan? */
  const magLeggen = (M, v) => !!VAK[v] && v !== KROON && !ONDER[v] && !M.bar.includes(v) && !bezet(M, v);
  const legPlekken = M => VAK.map((_, v) => v).filter(v => magLeggen(M, v));

  function volgende(M) {
    if (!(M.opt.zes && M.worp === 6)) M.beurt = (M.beurt + 1) % M.spelers.length;
    M.fase = 'gooi'; M.vorig = M.worp; M.worp = 0;
  }
  const klaar = M => { M.seq++; return true; };
  /** De pion neerzetten: slaan, een barricade oppakken of winnen. */
  function zet(M, p, a) {
    const z = zetten(M, p, M.worp).find(x => x.i === a.i && x.naar === a.naar);
    if (!z) return false;
    const l = { k: 'zet', p, i: z.i, van: M.pion[p][z.i], naar: z.naar, pad: z.pad, worp: M.worp, n: M.seq + 1 };
    M.pion.forEach((lijst, q) => { const i = lijst.indexOf(z.naar); if (q !== p && i >= 0) { lijst[i] = THUIS; l.sla = q; } });
    M.pion[p][z.i] = z.naar;
    M.laatste = l;
    if (z.naar === KROON) { M.over = true; M.winnaar = p; M.fase = 'klaar'; return klaar(M); }
    const b = M.bar.indexOf(z.naar);
    if (b >= 0) { M.bar.splice(b, 1); l.pak = true; M.fase = 'leg'; return klaar(M); }
    volgende(M);
    return klaar(M);
  }
  /** Een actie van speler p uitvoeren; false als het niet mag. a = {k:'gooi'} | {k:'zet', i, naar} | {k:'leg', v} | {k:'pas'} */
  function doe(M, p, a, rnd) {
    if (!M || M.over || !a || p !== M.beurt) return false;
    if (a.k === 'gooi' && M.fase === 'gooi') {
      M.worp = 1 + Math.floor((rnd || Math.random)() * 6);
      M.fase = zetten(M, p, M.worp).length ? 'zet' : 'pas';
      M.laatste = { k: 'gooi', p, worp: M.worp, n: M.seq + 1 };
      return klaar(M);
    }
    if (a.k === 'zet' && M.fase === 'zet') return zet(M, p, { i: a.i | 0, naar: a.naar | 0 });
    if (a.k === 'leg' && M.fase === 'leg' && magLeggen(M, a.v)) {
      M.bar.push(a.v);
      M.laatste = { k: 'leg', p, v: a.v, n: M.seq + 1 };
      volgende(M);
      return klaar(M);
    }
    if (a.k === 'pas' && M.fase === 'pas') { M.laatste = { k: 'pas', p, worp: M.worp, n: M.seq + 1 }; volgende(M); return klaar(M); }
    return false;
  }

  // ------------------------------------------------------------------ de computer
  const BARKOST = 4;   // zoveel stappen extra telt een barricade op je weg ongeveer
  /** Afstand van elk vakje tot de kroon; barricades op de weg tellen als extra stappen. */
  function afstanden(bar) {
    const d = VAK.map(() => Infinity), b = new Set(bar), rij = [KROON];
    d[KROON] = 0;
    while (rij.length) {
      const v = rij.shift(), stap = d[v] + 1 + (b.has(v) ? BARKOST : 0);
      for (const w of BUREN[v]) if (stap < d[w]) { d[w] = stap; rij.push(w); }
    }
    return d;
  }
  /** Hoe goed staat p ervoor? Lager is beter: vooral de voorste pion telt, de rest een beetje. */
  function weg(M, p, d) {
    const l = M.pion[p].map(v => (v === THUIS ? d[START[M.spelers[p].huis]] + 2 : d[v])).sort((a, b) => a - b);
    return l[0] + l[1] * 0.25 + l[2] * 0.1;
  }
  const anderen = (M, p) => M.spelers.map((_, q) => q).filter(q => q !== p);
  /** Hoe groot is de kans (0..1) dat een ander mijn pion op v in zijn volgende beurt slaat? */
  function gevaar(M, p, v) {
    let veilig = 1;
    for (const q of anderen(M, p)) {
      let raak = 0;
      for (let n = 1; n <= 6; n++) if (M.pion[q].some(van => doelen(M, q, van, n)[v])) raak++;
      veilig *= 1 - raak / 6;
    }
    return 1 - veilig;
  }
  function waarde(M, p) {
    const d = afstanden(M.bar);
    const vijand = anderen(M, p).map(q => weg(M, q, d));
    return -weg(M, p, d) + Math.min(...vijand) * 0.7 + vijand.reduce((a, b) => a + b, 0) / vijand.length * 0.3;
  }
  const kloon = M => JSON.parse(JSON.stringify(M));
  /** Beste plek voor een barricade: anderen veel laten omlopen, jezelf niet. */
  function besteLeg(M, p, level, rnd) {
    const r = rnd || Math.random, plekken = legPlekken(M);
    if (level === 'easy') return plekken[Math.floor(r() * plekken.length)];
    let best = plekken[0], bw = -Infinity;
    for (const v of plekken) {
      M.bar.push(v);
      const w = waarde(M, p) + r() * (level === 'strong' ? 0.05 : 1.5);
      M.bar.pop();
      if (w > bw) { bw = w; best = v; }
    }
    return best;
  }
  function besteZet(M, p, level, rnd) {
    const r = rnd || Math.random, alle = zetten(M, p, M.worp);
    const win = alle.find(z => z.naar === KROON);
    if (win) return win;
    if (level === 'easy' && r() < 0.45) return alle[Math.floor(r() * alle.length)];
    let best = alle[0], bw = -Infinity;
    for (const z of alle) {
      const K = kloon(M);
      zet(K, p, z);
      if (K.fase === 'leg') K.bar.push(besteLeg(K, p, level === 'easy' ? 'easy' : 'strong', () => 0));
      let w = waarde(K, p) + r() * (level === 'strong' ? 0.05 : level === 'normal' ? 8 : 14);
      if (level === 'strong') w -= gevaar(K, p, z.naar) * Math.max(0, 26 - afstanden(K.bar)[z.naar]) * 0.35;
      if (w > bw) { bw = w; best = z; }
    }
    return best;
  }
  /** Wat doet de computer nu? */
  function computer(M, p, level, rnd) {
    if (M.fase === 'gooi') return { k: 'gooi' };
    if (M.fase === 'pas') return { k: 'pas' };
    if (M.fase === 'leg') return { k: 'leg', v: besteLeg(M, p, level, rnd) };
    const z = besteZet(M, p, level, rnd);
    return { k: 'zet', i: z.i, naar: z.naar };
  }

  const api = { BORD, KOL, RIJ, VAK, BUREN, BEGIN, KROON, START, ONDER, THUIS, PIONNEN, HUIZEN, nieuwSpel, doelen, zetten, magLeggen, legPlekken, doe, afstanden, gevaar, computer };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BARRICADE = api;
})(typeof window !== 'undefined' ? window : globalThis);
