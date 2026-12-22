/* W2 Apps — Tegeltjetegeltje: eigen versie van het tegellegspel Azul (naam bewust zonder merknaam), met tegels uit de hele wereld.

   Regels (zoals het origineel):
   - 100 tegels in 5 soorten (20 per soort) in een zak. Werkplaatsen: 5 bij 2 spelers, 7 bij 3, 9 bij 4; elk 4 tegels.
   - Om de beurt pak je álle tegels van één soort: uit een werkplaats (de rest gaat naar het midden) of uit het midden
     (wie daar als eerste pakt, krijgt ook de startsteen: die gaat naar de vloer, maar je begint de volgende ronde).
   - Leg ze op één van je 5 patroonrijen (1 t/m 5 plekken): de rij moet leeg zijn of al die soort hebben, en die soort mag
     nog niet in de bijbehorende rij van je muur liggen. Wat niet past valt op de vloer (−1 −1 −2 −2 −2 −3 −3).
   - Zijn alle werkplaatsen en het midden leeg, dan gaat van elke volle patroonrij één tegel naar de muur (vaste plek) en
     de rest weg. Punten: losse tegel 1, anders de lengte van de aaneengesloten rij en/of kolom waar hij in komt.
   - Het spel eindigt na de ronde waarin iemand een hele muurrij vol heeft. Bonus: +2 per volle rij, +7 per volle kolom,
     +10 per soort die 5 keer op de muur ligt. Gelijk? Wie meer volle rijen heeft. */
(function (root) {
  'use strict';
  const SOORTEN = 5, PER_SOORT = 20, RIJEN = 5;
  const VLOER = [-1, -1, -2, -2, -2, -3, -3];
  const START = 'S';
  const muurKolom = (rij, soort) => (soort + rij) % 5;
  const muurSoort = (rij, kol) => (kol - rij + 5) % 5;
  const werkplaatsen = n => ({ 2: 5, 3: 7, 4: 9 })[n] || 5;

  function schud(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function leegBord() {
    return { rijen: Array.from({ length: RIJEN }, () => ({ s: -1, n: 0 })), muur: Array.from({ length: RIJEN }, () => Array(5).fill(false)), vloer: [], score: 0, laatst: null };
  }
  function nieuwSpel(spelers, opt, rnd) {
    rnd = rnd || Math.random;
    const zak = [];
    for (let s = 0; s < SOORTEN; s++) for (let i = 0; i < PER_SOORT; i++) zak.push(s);
    const M = {
      v: 1, gid: Date.now().toString(36) + Math.floor(rnd() * 1e8).toString(36), opt: opt || {}, spelers,
      borden: spelers.map(leegBord), fabrieken: Array.from({ length: werkplaatsen(spelers.length) }, () => []),
      midden: [], startInMidden: true, zak: schud(zak, rnd), doos: [], beurt: Math.floor(rnd() * spelers.length), startSpeler: null,
      ronde: 0, over: false, seq: 0, laatste: null, rondeUitslag: null
    };
    vul(M, rnd);
    return M;
  }
  function trek(M, rnd) {
    if (!M.zak.length) { if (!M.doos.length) return null; M.zak = schud(M.doos, rnd); M.doos = []; }
    return M.zak.pop();
  }
  function vul(M, rnd) {
    M.ronde++;
    M.startInMidden = true; M.midden = [];
    for (const f of M.fabrieken) { f.length = 0; for (let i = 0; i < 4; i++) { const t = trek(M, rnd || Math.random); if (t == null) break; f.push(t); } }
  }
  const leeg = M => M.fabrieken.every(f => !f.length) && !M.midden.length;

  /** Mag soort s op patroonrij r van bord B? (r = -1: vloer, mag altijd) */
  function past(B, r, s) {
    if (r === -1) return true;
    const rij = B.rijen[r];
    if (rij.n >= r + 1) return false;
    if (rij.n > 0 && rij.s !== s) return false;
    return !B.muur[r][muurKolom(r, s)];
  }
  /** Alle zetten voor speler p: {bron: index werkplaats of -1 = midden, s, rij} */
  function zetten(M, p) {
    if (M.over) return [];
    const B = M.borden[p], uit = [];
    const bronnen = M.fabrieken.map((f, i) => [i, f]).concat([[-1, M.midden]]);
    for (const [bron, tegels] of bronnen) {
      const soorten = [...new Set(tegels)];
      for (const s of soorten) for (let r = -1; r < RIJEN; r++) if (past(B, r, s)) uit.push({ bron, s, rij: r });
    }
    return uit;
  }
  function geldig(M, p, z) {
    if (!z || M.over || p !== M.beurt) return false;
    const tegels = z.bron === -1 ? M.midden : M.fabrieken[z.bron];
    if (!tegels || !tegels.includes(z.s)) return false;
    return Number.isInteger(z.rij) && z.rij >= -1 && z.rij < RIJEN && past(M.borden[p], z.rij, z.s);
  }
  function opVloer(M, B, t) { if (B.vloer.length < VLOER.length) B.vloer.push(t); else if (t !== START) M.doos.push(t); }

  /** Zet uitvoeren. Geeft {aantal, vloer, rondeKlaar} of null. */
  function doe(M, p, z, rnd) {
    if (!geldig(M, p, z)) return null;
    const B = M.borden[p];
    let gepakt;
    let start = false;
    if (z.bron === -1) {
      gepakt = M.midden.filter(t => t === z.s);
      M.midden = M.midden.filter(t => t !== z.s);
      if (M.startInMidden) { M.startInMidden = false; start = true; M.startSpeler = p; opVloer(M, B, START); }
    } else {
      const f = M.fabrieken[z.bron];
      gepakt = f.filter(t => t === z.s);
      M.midden.push(...f.filter(t => t !== z.s));
      f.length = 0;
    }
    let naarVloer = 0;
    if (z.rij === -1) { gepakt.forEach(t => opVloer(M, B, t)); naarVloer = gepakt.length; }
    else {
      const rij = B.rijen[z.rij], ruimte = z.rij + 1 - rij.n, erin = Math.min(ruimte, gepakt.length);
      rij.s = z.s; rij.n += erin;
      for (let i = erin; i < gepakt.length; i++) { opVloer(M, B, z.s); naarVloer++; }
    }
    M.laatste = { p, bron: z.bron, s: z.s, rij: z.rij, aantal: gepakt.length, vloer: naarVloer, start };
    M.seq++;
    let rondeKlaar = false;
    if (leeg(M)) { rondeKlaar = true; eindeRonde(M, rnd); }
    else M.beurt = (M.beurt + 1) % M.spelers.length;
    return { aantal: gepakt.length, vloer: naarVloer, start, rondeKlaar };
  }
  /** Punten voor een tegel op (r, k) van de muur (die er al op ligt). */
  /** Aaneengesloten tegels vanaf (r, k) in richting (dr, dk), zonder (r, k) zelf. */
  function opRij(muur, r, k, dr, dk) {
    let n = 0;
    for (let y = r + dr, x = k + dk; y >= 0 && y < 5 && x >= 0 && x < 5 && muur[y][x]; y += dr, x += dk) n++;
    return n;
  }
  function tegelPunten(muur, r, k) {
    const h = 1 + opRij(muur, r, k, 0, -1) + opRij(muur, r, k, 0, 1);
    const v = 1 + opRij(muur, r, k, -1, 0) + opRij(muur, r, k, 1, 0);
    if (h === 1 && v === 1) return 1;
    return (h > 1 ? h : 0) + (v > 1 ? v : 0);
  }
  function vloerStraf(vloer) { let s = 0; for (let i = 0; i < vloer.length && i < VLOER.length; i++) s += VLOER[i]; return s; }
  /** Einde ronde: muur betegelen, punten, nieuwe ronde of einde spel. */
  function eindeRonde(M, rnd) {
    const uitslag = [];
    M.borden.forEach((B, p) => {
      const gelegd = [];
      for (let r = 0; r < RIJEN; r++) {
        const rij = B.rijen[r];
        if (rij.n === r + 1) {
          const k = muurKolom(r, rij.s);
          B.muur[r][k] = true;
          const pt = tegelPunten(B.muur, r, k);
          B.score += pt; gelegd.push({ r, k, s: rij.s, pt });
          for (let i = 0; i < r; i++) M.doos.push(rij.s);
          B.rijen[r] = { s: -1, n: 0 };
        }
      }
      const straf = vloerStraf(B.vloer);
      B.score = Math.max(0, B.score + straf);
      B.vloer.forEach(t => { if (t !== START) M.doos.push(t); });
      B.vloer = [];
      B.laatst = { gelegd, straf };
      uitslag.push({ p, gelegd, straf });
    });
    M.rondeUitslag = { ronde: M.ronde, spelers: uitslag };
    const klaar = M.borden.some(B => B.muur.some(rij => rij.every(Boolean)));
    if (klaar) {
      M.borden.forEach(B => { B.bonus = bonus(B); B.score += B.bonus.totaal; });
      M.over = true;
      return;
    }
    M.beurt = M.startSpeler != null ? M.startSpeler : M.beurt;
    M.startSpeler = null;
    vul(M, rnd);
  }
  function bonus(B) {
    const rijen = B.muur.filter(r => r.every(Boolean)).length;
    let kolommen = 0; for (let k = 0; k < 5; k++) if (B.muur.every(r => r[k])) kolommen++;
    let soorten = 0; for (let s = 0; s < 5; s++) { let n = 0; for (let r = 0; r < 5; r++) if (B.muur[r][muurKolom(r, s)]) n++; if (n === 5) soorten++; }
    return { rijen, kolommen, soorten, totaal: rijen * 2 + kolommen * 7 + soorten * 10 };
  }
  function uitslag(M) {
    return M.borden.map((B, i) => ({ i, score: B.score, rijen: B.muur.filter(r => r.every(Boolean)).length }))
      .sort((a, b) => b.score - a.score || b.rijen - a.rijen);
  }
  /** Hoeveel tegels van soort s liggen er op de muur? */
  function opMuur(B, s) { let n = 0; for (let r = 0; r < 5; r++) if (B.muur[r][muurKolom(r, s)]) n++; return n; }

  // ------------------------------------------------------------------ de computer
  function kloon(o) { return JSON.parse(JSON.stringify(o)); }
  /** Verwachte waarde van een bord: punten nu + wat de patroonrijen waarschijnlijk opleveren − vloer. */
  const TUNE = {
    easy: { dec: 0.22, part: 0.85, blok: 0.15, kol: 0, srt: 0, rij: 0, start: 0, gift: 0 },
    normal: { dec: 0.22, part: 0.85, blok: 0.15, kol: 1.1, srt: 1.4, rij: 0.6, start: 0.8, gift: 0 },
    strong: { dec: 0.3, part: 0.6, blok: 0.5, kol: 1.1, srt: 3, rij: 0.6, start: 0.8, gift: 0.5 }
  };
  /** Verwachte punten van een half gevulde patroonrij (min wat hij blokkeert voor andere soorten). */
  function halveRij(muur, r, rij, T, w) {
    const k = muurKolom(r, rij.s);
    const tekort = r + 1 - rij.n;
    const kans = Math.max(0.15, 1 - tekort * T.dec);
    const tmp = muur.map(x => x.slice()); tmp[r][k] = true;
    w += kans * tegelPunten(tmp, r, k) * T.part;
    return w - tekort * T.blok;
  }
  /** Eindbonus in zicht: kolommen en soorten met minstens 3, rijen met minstens 4. */
  function bonusInZicht(muur, M, T, w) {
    const fase = Math.min(1, M.ronde / 5);
    for (let k = 0; k < 5; k++) { const n = muur.filter(x => x[k]).length; w += fase * (n >= 3 ? (n - 2) * T.kol : 0); }
    for (let s = 0; s < 5; s++) { let n = 0; for (let r = 0; r < 5; r++) if (muur[r][muurKolom(r, s)]) n++; w += fase * (n >= 3 ? (n - 2) * T.srt : 0); }
    for (let r = 0; r < 5; r++) { const n = muur[r].filter(Boolean).length; w += n >= 4 ? T.rij : 0; }
    return w;
  }
  function waarde(B, M, lvl) {
    const T = TUNE[lvl] || TUNE.normal;
    const muur = B.muur.map(r => r.slice());
    let w = B.score + vloerStraf(B.vloer);
    // volle rijen: echt uitrekenen (van boven naar beneden, zoals bij het betegelen)
    for (let r = 0; r < RIJEN; r++) {
      const rij = B.rijen[r];
      if (rij.n === r + 1) { const k = muurKolom(r, rij.s); muur[r][k] = true; w += tegelPunten(muur, r, k); }
    }
    for (let r = 0; r < RIJEN; r++) {
      const rij = B.rijen[r];
      if (rij.n > 0 && rij.n < r + 1) w = halveRij(muur, r, rij, T, w);
    }
    // eindbonus (alleen als het spel er lang genoeg voor duurt)
    if (T.kol || T.srt || T.rij) w = bonusInZicht(muur, M, T, w);
    return w;
  }
  function computer(M, p, lvl, rnd) {
    rnd = rnd || Math.random; lvl = lvl || 'normal';
    const opties = zetten(M, p);
    if (!opties.length) return null;
    const ruis = RUIS[lvl] == null ? 0 : RUIS[lvl];   // eigen afstelling in TUNE
    const nu = waarde(M.borden[p], M, lvl);
    let beste = null, bw = -Infinity;
    for (const z of opties) {
      let w = zetWaarde(M, p, z, lvl, nu);
      if (ruis) w += (rnd() - 0.5) * 2 * ruis;
      if (w > bw) { bw = w; beste = z; }
    }
    return beste;
  }
  const RUIS = { easy: 3, normal: 0.6 };
  /** Zet z op een kopie uitproberen, zonder de ronde te laten aflopen (de muur moet het bord van nu blijven). */
  function proefZet(M, p, z) {
    const T = kloon(M);
    const B = T.borden[p];
    const tegels = z.bron === -1 ? T.midden : T.fabrieken[z.bron];
    const n = tegels.filter(t => t === z.s).length;
    if (z.bron === -1 && T.startInMidden) B.vloer.push(START);
    if (z.rij === -1) for (let i = 0; i < n; i++) B.vloer.push(z.s);
    else { const rij = B.rijen[z.rij], erin = Math.min(z.rij + 1 - rij.n, n); rij.s = z.s; rij.n += erin; for (let i = erin; i < n; i++) B.vloer.push(z.s); }
    if (B.vloer.length > 7) B.vloer.length = 7;
    return T;
  }
  /** Waarde van het bord na zet z, met wat vuistregels erbij. */
  function zetWaarde(M, p, z, lvl, nu) {
    const T = proefZet(M, p, z);
    let w = waarde(T.borden[p], T, lvl) - nu;
    const TT = TUNE[lvl] || TUNE.normal;
    if (z.bron === -1 && M.startInMidden) w += TT.start;   // volgende ronde beginnen is wat waard
    if (z.rij === -1) w -= 0.5;
    // sterk: wat laat ik over voor de volgende speler?
    if (TT.gift && M.spelers.length > 1 && z.bron !== -1) w -= cadeauVoorVolgende(M, p, z) * TT.gift;
    return w;
  }
  /** Hoe mooi wordt het midden voor de volgende speler als ik deze werkplaats leeghaal? */
  function cadeauVoorVolgende(M, p, z) {
    const Bq = M.borden[(p + 1) % M.spelers.length];
    const midden = M.midden.concat(M.fabrieken[z.bron].filter(t => t !== z.s));
    let gift = 0;
    for (let s = 0; s < 5; s++) {
      const k = midden.filter(t => t === s).length; if (!k) continue;
      for (let r = 0; r < 5; r++) if (past(Bq, r, s) && Bq.rijen[r].n + k === r + 1) { gift = Math.max(gift, 1.2 + r * 0.3); }
    }
    return gift;
  }

  const api = { SOORTEN, RIJEN, VLOER, START, muurKolom, muurSoort, werkplaatsen, nieuwSpel, zetten, geldig, past, doe, tegelPunten, vloerStraf, bonus, uitslag, opMuur, computer, waarde, TUNE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TEGELTJE = api;
})(typeof window !== 'undefined' ? window : globalThis);
