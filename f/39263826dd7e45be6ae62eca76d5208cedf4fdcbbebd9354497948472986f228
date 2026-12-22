/* W2 Apps — Eenhoornkudde (eigen eenhoornversie van het bekende geheugen-kaartspel met vier dichte kaarten;
   naam en plaatjes bewust eigen).
   Regels (zoals het origineel):
   - 66 kaarten: 0 t/m 8 elk 4×, 9 negen keer (strafpunten), plus 7× Kristallen bol (kijken), 7× Toverstaf (ruilen)
     en 7× Dubbele regenboog (twee keer trekken).
   - Iedereen krijgt 4 dichte kaarten op een rij en mag aan het begin alleen de twee buitenste bekijken.
   - Beurt: pak de bovenste open kaart van de aflegstapel en ruil die met een van je kaarten, óf trek van de stapel en
     ruil hem, leg hem af, of gebruik hem als het een toverkaart is. Toverkaarten werken alleen van de trekstapel.
     · Kristallen bol: bekijk één van je eigen kaarten.
     · Toverstaf: ruil (blind) één van je kaarten met een kaart van een ander. Mag ook niet.
     · Dubbele regenboog: trek nog een kaart; gebruik hem of leg hem af en trek er nog één, die je moet gebruiken of
       afleggen. Is een van die kaarten weer een Dubbele regenboog, dan begint het opnieuw.
   - Aan het eind van je beurt mag je "Eenhoornkudde!" roepen: iedereen krijgt nog één beurt, dan gaan de kaarten open.
     Toverkaarten in een rij worden vervangen door een kaart van de stapel (net zo lang tot het een getal is).
   - Laagste totaal wint de ronde. Spel: een vast aantal rondes (laagste totaal wint) of tot 100 (wie 100 haalt valt af,
     de laatste die overblijft wint).
   - Kindervariant: de twee buitenste kaarten liggen open; de Toverstaf ruilt alleen de middelste twee. */
(function (root) {
  'use strict';
  const BOL = 10, STAF = 11, REGENBOOG = 12;
  const KAARTEN = [
    { naam: 'Goudhoorn', kleur: '#f5c542' }, { naam: 'Sterrenstof', kleur: '#b38cff' }, { naam: 'Wolkje', kleur: '#7cc8ff' },
    { naam: 'Suikerspin', kleur: '#ff8fc8' }, { naam: 'Muntje', kleur: '#5fe0b0' }, { naam: 'Perzikje', kleur: '#ffad7a' },
    { naam: 'Bosbes', kleur: '#5d6cff' }, { naam: 'Moddertje', kleur: '#a87b52' }, { naam: 'Stinkie', kleur: '#9aa84a' },
    { naam: 'Nep-eenhoorn', kleur: '#8c8c8c' }
  ];
  KAARTEN[BOL] = { naam: 'Kristallen bol', kleur: '#8fe3ff', uitleg: 'Bekijk één van je eigen kaarten' };
  KAARTEN[STAF] = { naam: 'Toverstaf', kleur: '#ff7ad9', uitleg: 'Ruil blind een kaart met iemand anders' };
  KAARTEN[REGENBOOG] = { naam: 'Dubbele regenboog', kleur: '#ffd24a', uitleg: 'Trek nog twee keer' };
  const isGetal = c => typeof c === 'number' && c >= 0 && c <= 9;
  const isKracht = c => c === BOL || c === STAF || c === REGENBOOG;
  const GEM = 5;
  const T = { sOnb: 0, sLaag: 12, sMax: 14, sVoor: 6, sPak: 4, sDrempel: 1 };   // sterk: afgesteld met duizenden potjes tegen normaal   // gemiddelde van alle getalkaarten: (4·36 + 81) / 45

  function stapel() {
    const s = [];
    for (let v = 0; v <= 8; v++) for (let i = 0; i < 4; i++) s.push(v);
    for (let i = 0; i < 9; i++) s.push(9);
    for (let i = 0; i < 7; i++) s.push(BOL, STAF, REGENBOOG);
    return s;
  }
  function schud(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sleutel = (q, i) => q + ':' + i;
  const buiten = i => i === 0 || i === 3;

  function nieuwSpel(spelers, opt) {
    return {
      v: 1, spelers, opt: Object.assign({ eind: 'rondes', rondes: 5, kind: false }, opt || {}),
      ronde: 0, scores: [], uit: spelers.map(() => false), over: false, winnaars: [], R: null
    };
  }
  const actief = (M, p) => !M.uit[p];
  const actieven = M => M.spelers.map((_, i) => i).filter(i => actief(M, i));
  function volgende(M, p) { const n = M.spelers.length; for (let k = 1; k <= n; k++) { const q = (p + k) % n; if (actief(M, q)) return q; } return p; }

  function nieuweRonde(M, rng) {
    M.ronde++;
    const s = schud(stapel(), rng), n = M.spelers.length;
    const rij = M.spelers.map((_, p) => actief(M, p) ? [s.pop(), s.pop(), s.pop(), s.pop()] : null);
    // eerste open kaart: geen toverkaart
    let top = s.pop();
    while (isKracht(top)) { s.unshift(top); top = s.pop(); }
    const kennis = M.spelers.map(() => ({}));
    const deler = (() => { let d = (M.ronde - 1) % n; while (!actief(M, d)) d = (d + 1) % n; return d; })();
    M.R = {
      fase: 'kijk', rij, stapel: s, aflg: [top], beurt: volgende(M, deler), deler, hand: null, toon: null,
      roep: false, klop: -1, klaar: M.spelers.map((_, p) => !actief(M, p)), kennis, zetten: 0, log: [], laatste: null, vervangen: [], uitslag: null
    };
    for (const p of actieven(M)) {
      for (const i of [0, 3]) {
        kennis[p][sleutel(p, i)] = rij[p][i];
        if (M.opt.kind) for (const r of actieven(M)) kennis[r][sleutel(p, i)] = rij[p][i];
      }
    }
  }

  function trek(R, rng) {
    if (!R.stapel.length) {
      const top = R.aflg.pop();
      R.stapel = schud(R.aflg, rng); R.aflg = top == null ? [] : [top];
      R.geschud = (R.geschud || 0) + 1;
    }
    return R.stapel.length ? R.stapel.pop() : null;
  }
  function log(R, p, t) { R.log.push({ p, t }); if (R.log.length > 8) R.log.shift(); }
  const KORT = c => isGetal(c) ? 'een ' + c : 'een ' + KAARTEN[c].naam;
  const plek = i => ['1e', '2e', '3e', '4e'][i];

  // Elke soort zet in een eigen functie: (M, p, a, z) met z = { R, rij, h, i, okI, rng }. Geeft true als hij mocht.
  const ZET = {
    klop(M, p, a, z) {
      if (z.R.klop >= 0) return false;
      z.R.roep = !z.R.roep; return true;
    },
    klaar(M, p, a, z) {
      if (!z.R.toon) return false;
      z.R.toon = null; einde(M, p); return true;
    },
    trek(M, p, a, z) {
      const R = z.R;
      if (z.h || R.toon) return false;
      const c = trek(R, z.rng);
      if (c == null) return false;
      R.hand = { c, van: 'stapel', t2: 0 };
      return true;
    },
    pak(M, p, a, z) {
      const R = z.R;
      if (z.h || R.toon || !R.aflg.length || !isGetal(R.aflg[R.aflg.length - 1])) return false;
      R.hand = { c: R.aflg.pop(), van: 'aflg', t2: 0 }; return true;
    },
    terug(M, p, a, z) {
      if (!z.h || z.h.van !== 'aflg') return false;
      z.R.aflg.push(z.h.c); z.R.hand = null; return true;
    },
    ruil(M, p, a, z) {
      const { R, rij, h, i } = z;
      if (!h || !z.okI) return false;
      const oud = rij[i];
      rij[i] = h.c; R.aflg.push(oud); R.hand = null;
      const open = h.van === 'aflg' || (M.opt.kind && buiten(i));
      for (const r of M.spelers.keys()) {
        if (open || r === p) R.kennis[r][sleutel(p, i)] = h.c;
        else delete R.kennis[r][sleutel(p, i)];
      }
      R.laatste = { k: 'ruil', p, i, van: h.van, oud, nieuw: open ? h.c : null, n: R.zetten };
      log(R, p, (h.van === 'aflg' ? 'pakte ' + KORT(h.c) + ' en legde ' : 'trok een kaart en legde ') + KORT(oud) + ' weg (' + plek(i) + ' kaart)');
      einde(M, p); return true;
    },
    weg(M, p, a, z) {
      const { R, h } = z;
      if (!h || h.van !== 'stapel') return false;
      R.aflg.push(h.c);
      R.laatste = { k: 'weg', p, c: h.c, n: R.zetten };
      if (h.t2 === 2) {
        const c = trek(R, z.rng);
        if (c == null) { R.hand = null; einde(M, p); return true; }
        R.hand = { c, van: 'stapel', t2: 1 };
        log(R, p, 'legde ' + KORT(h.c) + ' weg en trekt nog een kaart');
        return true;
      }
      R.hand = null; log(R, p, 'legde ' + KORT(h.c) + ' weg');
      einde(M, p); return true;
    },
    bol(M, p, a, z) {
      const { R, rij, h, i } = z;
      if (!h || h.c !== BOL || h.van !== 'stapel' || !z.okI) return false;
      R.aflg.push(h.c); R.hand = null;
      R.kennis[p][sleutel(p, i)] = rij[i];
      R.toon = { p, i };
      R.laatste = { k: 'bol', p, i, n: R.zetten };
      log(R, p, 'keek met de Kristallen bol naar de ' + plek(i) + ' kaart');
      return true;
    },
    staf(M, p, a, z) {
      const { R, h } = z;
      if (!h || h.c !== STAF || h.van !== 'stapel') return false;
      if (a.skip) {
        R.aflg.push(h.c); R.hand = null; R.laatste = { k: 'staf', p, skip: true, n: R.zetten };
        log(R, p, 'gebruikte de Toverstaf niet'); einde(M, p); return true;
      }
      const q = a.q | 0, j = a.j | 0;
      if (!stafMag(M, p, z, q, j)) return false;
      R.aflg.push(h.c); R.hand = null;
      wissel(R, p, z.i, q, j);
      R.laatste = { k: 'staf', p, i: z.i, q, j, n: R.zetten };
      log(R, p, 'ruilde met de Toverstaf de eigen ' + plek(z.i) + ' kaart met de ' + plek(j) + ' van ' + M.spelers[q].name);
      einde(M, p); return true;
    },
    regenboog(M, p, a, z) {
      const { R, h } = z;
      if (!h || h.c !== REGENBOOG || h.van !== 'stapel') return false;
      R.aflg.push(h.c);
      const c = trek(R, z.rng);
      log(R, p, 'speelt een Dubbele regenboog: twee keer trekken');
      R.laatste = { k: 'regenboog', p, n: R.zetten };
      if (c == null) { R.hand = null; einde(M, p); return true; }
      R.hand = { c, van: 'stapel', t2: 2 };
      return true;
    }
  };

  /** Mag de Toverstaf de eigen kaart i ruilen met kaart j van speler q? */
  function stafMag(M, p, z, q, j) {
    if (!z.okI || q === p || q < 0 || q >= M.spelers.length || !actief(M, q) || j < 0 || j > 3) return false;
    return !(M.opt.kind && (buiten(z.i) || buiten(j)));
  }

  /** Kaart i van p en kaart j van q wisselen; wat iedereen ervan wist, gaat mee. */
  function wissel(R, p, i, q, j) {
    const t = R.rij[q][j]; R.rij[q][j] = R.rij[p][i]; R.rij[p][i] = t;
    const a1 = sleutel(p, i), a2 = sleutel(q, j);
    for (const K of R.kennis) {
      const k1 = K[a1], k2 = K[a2];
      delete K[a1]; delete K[a2];
      if (k2 !== undefined) K[a1] = k2;
      if (k1 !== undefined) K[a2] = k1;
    }
  }

  /** Kijkfase en eind van de ronde; geeft true/false als de zet daar hoort, anders null. */
  function buitenBeurt(M, p, a, rng) {
    const R = M.R;
    if (R.fase === 'kijk') {
      if (a.k !== 'gezien' || !actief(M, p) || R.klaar[p]) return false;
      R.klaar[p] = true;
      if (R.klaar.every(Boolean)) R.fase = 'spel';
      return true;
    }
    if (R.fase === 'eind') {
      if (a.k !== 'verder' || M.over) return false;
      nieuweRonde(M, rng);
      return true;
    }
    return null;
  }

  /** Een zet van speler p. Geeft true als hij mocht. */
  function doe(M, p, a, rng) {
    const R = M.R;
    if (!R || M.over || !a) return false;
    rng = rng || Math.random;
    const fase = buitenBeurt(M, p, a, rng);
    if (fase !== null) return fase;
    if (p !== R.beurt) return false;
    return beurtZet(M, p, a, rng);
  }
  /** Een zet tijdens je beurt (uit de tabel ZET). */
  function beurtZet(M, p, a, rng) {
    const R = M.R, i = a.i | 0;
    const zet = Object.prototype.hasOwnProperty.call(ZET, a.k) ? ZET[a.k] : null;
    if (!zet) return false;
    return zet(M, p, a, { R, rij: R.rij[p], h: R.hand, i, okI: a.i != null && i >= 0 && i < 4, rng });
  }

  function einde(M, p) {
    const R = M.R;
    R.zetten++;
    if (R.roep && R.klop < 0) { R.klop = p; R.roep = false; R.laatste = Object.assign({}, R.laatste, { klop: true }); log(R, p, 'roept Eenhoornkudde!'); }
    R.roep = false;
    const nx = volgende(M, p);
    if (R.klop >= 0 && nx === R.klop) return eindeRonde(M);
    R.beurt = nx;
  }

  function telling(rij) { return rij.reduce((s, c) => s + (isGetal(c) ? c : 0), 0); }

  function eindeRonde(M) {
    const R = M.R;
    R.fase = 'eind'; R.hand = null; R.toon = null; R.vervangen = [];
    for (const p of actieven(M)) for (let i = 0; i < 4; i++) krachtVervangen(R, p, i);
    const punten = M.spelers.map((_, p) => actief(M, p) ? telling(R.rij[p]) : null);
    M.scores.push(punten);
    const tot = totalen(M);
    const laagste = Math.min(...punten.filter(x => x != null));
    R.uitslag = { punten, laagste, winnaars: punten.map((x, p) => x === laagste ? p : -1).filter(p => p >= 0), klopper: R.klop };
    if (M.opt.eind === 'honderd') eindeHonderd(M, tot);
    else if (M.ronde >= M.opt.rondes) {
      M.over = true;
      const mn = Math.min(...tot);
      M.winnaars = tot.map((t, p) => t === mn ? p : -1).filter(p => p >= 0);
    }
  }
  /** Krachtkaarten in de rij tellen niet: vervangen door een kaart van de stapel (op = aflegstapel schudden, dan 5). */
  function krachtVervangen(R, p, i) {
    while (isKracht(R.rij[p][i])) {
      const oud = R.rij[p][i];
      let c = R.stapel.length ? R.stapel.pop() : null;
      if (c == null) { const top = R.aflg.pop(); R.stapel = R.aflg.slice(); R.aflg = top == null ? [] : [top]; c = R.stapel.pop(); }
      if (c == null) c = GEM;
      R.rij[p][i] = c;
      R.vervangen.push({ p, i, oud, c });
    }
  }
  /** Spelen tot 100: wie erover gaat ligt eruit; de laatste die over is wint (of de laagste als niemand overblijft). */
  function eindeHonderd(M, tot) {
    const R = M.R, nieuwUit = [];
    for (const p of actieven(M)) if (tot[p] >= 100) { M.uit[p] = true; nieuwUit.push(p); }
    R.uitslag.uit = nieuwUit;
    const over = actieven(M);
    if (over.length > 1) return;
    M.over = true;
    if (over.length === 1) { M.winnaars = over; return; }
    const kand = nieuwUit.length ? nieuwUit : M.spelers.map((_, p) => p);
    const mn = Math.min(...kand.map(p => tot[p]));
    M.winnaars = kand.filter(p => tot[p] === mn);
  }
  function totalen(M) { return M.spelers.map((_, p) => M.scores.reduce((s, r) => s + (r[p] || 0), 0)); }

  /** Wat kijker mag zien (kijker -1 = niemand, alleen open dingen). Werkt ook op een al afgeschermde stand. */
  function zichtbaar(M, kijker, p, i) {
    const R = M.R;
    if (!R || !R.rij[p]) return null;
    const c = R.rij[p][i];
    return R.fase === 'eind' || (M.opt.kind && buiten(i)) || magKijken(R, kijker, p, i) ? c : null;
  }
  /** Mag kijker deze kaart zien: aan het begin je eigen buitenste twee, of een kaart die je net bekijkt. */
  function magKijken(R, kijker, p, i) {
    if (kijker === p && R.fase === 'kijk' && !R.klaar[p] && buiten(i)) return true;
    return !!(R.toon && R.toon.p === kijker && R.toon.p === p && R.toon.i === i);
  }
  function zicht(M, kijker) {
    const X = JSON.parse(JSON.stringify(M));
    const R = X.R;
    if (!R) return X;
    R.rij = R.rij.map((r, p) => r ? r.map((_, i) => zichtbaar(M, kijker, p, i)) : null);
    R.stapel = R.stapel.map(() => null);
    if (R.hand && R.beurt !== kijker) R.hand = Object.assign({}, R.hand, { c: null });
    R.kennis = R.kennis.map((k, r) => r === kijker ? k : {});
    return X;
  }

  // ------------------------------------------------------------------ computer
  /** Schatting van een onbekende kaart: gemiddelde van de getallen die p nog niet gezien heeft (sterk), anders 5. */
  function schatting(M, p, lvl) {
    if (lvl !== 'strong') return GEM;
    const R = M.R;
    let som = 225, n = 45;
    const tel = c => { if (isGetal(c)) { som -= c; n--; } };
    R.aflg.forEach(tel);
    Object.values(R.kennis[p]).forEach(tel);
    return n > 0 ? Math.max(0, som / n) : GEM;
  }
  function eigenWaarden(M, p, lvl, rng, E) {
    const K = M.R.kennis[p];
    return [0, 1, 2, 3].map(i => {
      let c = K[sleutel(p, i)];
      if (c !== undefined && lvl === 'easy' && rng() < 0.3) c = undefined;   // makkelijk vergeet weleens wat
      if (c === undefined) return { i, v: E, bekend: false };
      return { i, v: isGetal(c) ? c : E, bekend: true };
    });
  }
  function slechtste(W) {
    // hoogste waarde; bij gelijk liever een bekende hoge kaart dan een onbekende
    return W.slice().sort((a, b) => b.v - a.v || (b.bekend - a.bekend))[0];
  }
  function moetRoepen(M, p, lvl, rng, W, E) {
    const R = M.R;
    if (R.klop >= 0 || R.roep) return false;
    if (R.zetten < 2 * actieven(M).length) return false;   // eerst iedereen twee keer
    const tot = W.reduce((s, w) => s + w.v, 0), onbekend = W.filter(w => !w.bekend).length;
    if (lvl === 'easy') return tot <= 12 && rng() < 0.6;
    if (lvl === 'strong') return sterkRoepen(M, p, E, tot, onbekend);
    return onbekend <= 1 && tot <= 10;
  }
  /** Sterke computer: roepen als de eigen rij laag genoeg is, of duidelijk lager dan die van de anderen (geschat). */
  function sterkRoepen(M, p, E, tot, onbekend) {
    const K = M.R.kennis[p];
    const ander = actieven(M).filter(q => q !== p).map(q => [0, 1, 2, 3].reduce((s, j) => { const c = K[sleutel(q, j)]; return s + (isGetal(c) ? c : E); }, 0));
    const best = Math.min(...ander);
    return onbekend <= T.sOnb && (tot <= T.sLaag || (tot <= T.sMax && tot < best - T.sVoor));
  }
  /** Zoveel moet een ruil minstens schelen. */
  const drempelVan = lvl => (lvl === 'strong' ? T.sDrempel : lvl === 'easy' ? 2.5 : 1.5);
  /** Kies een zet voor computer p. */
  function cpuZet(M, p, rng) {
    rng = rng || Math.random;
    const R = M.R, lvl = (M.spelers[p] && M.spelers[p].level) || 'normal';
    if (R.fase === 'kijk') return { k: 'gezien' };
    if (R.fase !== 'spel' || R.beurt !== p) return null;
    if (R.toon) return { k: 'klaar' };
    const E = schatting(M, p, lvl);
    const W = eigenWaarden(M, p, lvl, rng, E), w = slechtste(W);
    const c = { M, p, rng, lvl, E, W, w, drempel: drempelVan(lvl) };
    return R.hand ? cpuMetKaart(c, R.hand) : cpuBegin(c);
  }
  /** Begin van de beurt: kloppen, de aflegstapel pakken of trekken. */
  function cpuBegin({ M, p, rng, lvl, E, W, w, drempel }) {
    const R = M.R;
    if (moetRoepen(M, p, lvl, rng, W, E)) return { k: 'klop' };
    const top = R.aflg[R.aflg.length - 1];
    if (isGetal(top) && w.v - top >= drempel + (lvl === 'easy' ? 0.5 : 0) && top <= (lvl === 'strong' ? T.sPak : 4)) return { k: 'pak' };
    if (isGetal(top) && top <= 1 && w.v - top >= 1) return { k: 'pak' };
    return { k: 'trek' };
  }
  /** Er is een kaart in de hand: ruilen, weggooien of de kracht gebruiken. */
  function cpuMetKaart(c, h) {
    const { rng, lvl, w, drempel } = c;
    if (h.van === 'aflg') return { k: 'ruil', i: w.i };
    if (isGetal(h.c)) {
      if (lvl === 'easy' && rng() < 0.12) return { k: 'weg' };
      return w.v - h.c >= drempel ? { k: 'ruil', i: w.i } : { k: 'weg' };
    }
    if (h.c === REGENBOOG) return { k: 'regenboog' };
    if (h.c === BOL) return cpuBol(c);
    if (h.c === STAF) return cpuStaf(c);
    return { k: 'weg' };
  }
  /** Kristallen bol: een eigen onbekende kaart bekijken. */
  function cpuBol({ M, rng, W }) {
    const onb = W.filter(x => !x.bekend && !(M.opt.kind && buiten(x.i)));
    if (onb.length) return { k: 'bol', i: onb[Math.floor(rng() * onb.length)].i };
    return { k: 'weg' };
  }
  /** Kaarten van anderen om mee te ruilen, met de geschatte waarde (makkelijk weet niets). */
  function stafDoelen(M, p, lvl, E, mag) {
    const K = M.R.kennis[p], doelen = [];
    for (const q of actieven(M)) if (q !== p) for (let j = 0; j < 4; j++) if (mag(j)) {
      const c = K[sleutel(q, j)];
      doelen.push({ q, j, v: lvl !== 'easy' && c !== undefined ? (isGetal(c) ? c : E) : E });
    }
    return doelen;
  }
  /** Toverstaf: een hoge eigen kaart ruilen met de laagste (geschatte) kaart van een ander. */
  function cpuStaf({ M, p, rng, lvl, E, W }) {
    const mag = i => !(M.opt.kind && buiten(i));
    const mijn = W.filter(x => x.bekend && mag(x.i)).sort((a, b) => b.v - a.v)[0];
    if (!mijn || mijn.v < (lvl === 'strong' ? 6 : 7)) return { k: 'staf', skip: true };
    const doelen = stafDoelen(M, p, lvl, E, mag);
    doelen.sort((a, b) => a.v - b.v || rng() - 0.5);
    const d = lvl === 'easy' ? doelen[Math.floor(rng() * doelen.length)] : doelen[0];
    if (!d || mijn.v - d.v < 2) return { k: 'staf', skip: true };
    return { k: 'staf', i: mijn.i, q: d.q, j: d.j };
  }

  const E = { BOL, STAF, REGENBOOG, KAARTEN, isGetal, isKracht, buiten, stapel, schud, nieuwSpel, nieuweRonde, doe, telling, totalen, zichtbaar, zicht, cpuZet, T, actief, actieven, volgende, sleutel };
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  else root.KUDDE = E;
})(typeof window !== 'undefined' ? window : this);
