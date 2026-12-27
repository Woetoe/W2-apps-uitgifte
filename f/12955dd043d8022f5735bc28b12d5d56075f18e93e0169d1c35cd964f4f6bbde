/* W2 Apps — Bolwerk: torenverdediging rond je kasteel (december 2026).

   De spelregels, los van het scherm (ook te gebruiken in node voor tests):
     Bolwerk.nieuw({ kaart, moeilijk, smidse }) → staat S
     Bolwerk.magHier(S, x, y) / plaats(S, soort, x, y) / upgrade(S, toren, pad) / verkoop(S, toren)
     Bolwerk.startGolf(S) en Bolwerk.stap(S, dt) laten de tijd lopen.
   Het veld is 960 × 540 (32 × 18 vakjes van 30). Vijanden lopen over een pad van punten; torens schieten erop.
   Upgrades: 3 paden van 5 stappen; één pad mag tot 5, een tweede tot 2, het derde blijft dicht. */
(function (root) {
  'use strict';

  // Het veld, de kaarten, vijanden, smidse en golven staan in kaarten.js.
  const {
    KAARTEN, VOLG, THEMA, MOEILIJK, STARTGELD, VIJANDEN, WAARDE, MAXGROEP, VANAF, W,
    H, G, PADBREED, TORENR, SMIDSE, ALTIJD, torenOpen, afst2, segAfst,
    punt, langste, paden, kust, inZee, inPlas, deco,
    BAASGOLF, baasHp, schaal, golf
  } = typeof module === 'object' && module.exports ? require('./kaarten.js') : root.BolwerkKaarten;

  // ------------------------------------------------------------------ torens
  // De torens zelf (naam, prijs, upgradepaden) staan in torens.js.
  const { TORENS } = typeof module === 'object' && module.exports ? require('./torens.js') : root.BolwerkTorens;
  const VOLGORDE = ['boog', 'kanon', 'ijs', 'vuur', 'ballista', 'griffioen', 'woud', 'wacht', 'kraken', 'vulkaan', 'raket', 'repeteer', 'valstrik', 'magier', 'schip', 'goudmijn', 'vaandel', 'tovenaar', 'bliksem'];
  const ZET = new Set(['multi', 'cluster', 'verdoof', 'baasx', 'korting', 'buffTempo', 'buffBereik', 'terug', 'luchtx', 'zegen', 'nat']);
  const MIN = new Set(['traagF', 'auraTraag', 'plasTraag']);

  // ------------------------------------------------------------------ staat
  function nieuw(o) {
    o = o || {};
    const M = MOEILIJK[o.moeilijk] || MOEILIJK.n, sm = o.smidse || {};
    const levens = Math.round(M.levens * (sm.muur ? 1.2 : 1) * (sm.muur2 ? 1.2 : 1));
    return {
      kaart: o.kaart || 0, moeilijk: MOEILIJK[o.moeilijk] ? o.moeilijk : 'n', smidse: Object.assign({}, sm),
      geld: startGeld(sm, o.kaart), levens, maxLevens: levens,
      golf: 0, laatste: M.golven, vrij: false, fase: 'bouw', t: 0,
      torens: [], vijanden: [], kogels: [], fx: [], plassen: [], vallen: [], wacht: [], volgId: 1, padBeurt: 0, gelekt: 0, gedood: 0, golfT: 0,
      kills: {}, meester: Object.assign({}, o.meester || {})   // kills per torensoort in dit potje; welke meester-upgrades vrijgespeeld zijn
    };
  }
  /** Startgeld: vast bedrag, plus de schatkisten uit de smidse en wat de kaart extra geeft. */
  function startGeld(sm, kaart) {
    const K = KAARTEN[kaart || 0] || KAARTEN[0], rg = K.regel || {};
    return STARTGELD + (sm.geld1 ? 150 : 0) + (sm.geld2 ? 250 : 0) + (sm.geld3 ? 350 : 0) + (rg.geld || 0);
  }
  const M_ = S => MOEILIJK[S.moeilijk];
  /** Prijs na moeilijkheid en korting, afgerond op 5. */
  function prijs(S, basis, extraKorting) {
    const k = (S.smidse.korting ? 0.94 : 1) * (1 - (extraKorting || 0));
    return Math.max(5, Math.round(basis * M_(S).prijs * k / 5) * 5);
  }
  /** Wat een nieuwe toren kost. Bij torens met `duurder` (de Ballista) kost elke volgende meer: een veld vol sluipschutters loont niet. */
  const torenPrijs = (S, soort) => {
    const T = TORENS[soort], n = T.duurder ? S.torens.filter(t => t.soort === soort).length : 0;
    return prijs(S, T.prijs * Math.pow(T.duurder || 1, n));
  };

  /** Wat voor grond er op (x, y) ligt: 'water', 'lava' (helemaal erin, er past een toren), 'land' (vrij), 'deco' (boom, rots, muur, of de rand van een plas) of null (weg, kasteel, buiten het veld). */
  const BOS = new Set(['boom', 'den', 'palm', 'riet']), HOOG = new Set(['rots', 'muur', 'huis', 'molen']);
  const DECO = new Set(['deco', 'bos', 'hoog']);
  function terrein(kaart, x, y) {
    if (geenGrond(kaart, x, y)) return null;
    let soort = 'land';
    for (const d of deco(kaart)) {
      const nat = d.s === 'zee' ? inZee : d.s === 'vijver' || d.s === 'lava' ? inPlas : null;
      if (nat) {
        if (nat(d, x, y, TORENR - 4)) return d.s === 'lava' ? 'lava' : 'water';
        if (nat(d, x, y, -TORENR + 4)) soort = 'deco';
      } else soort = bijDeco(d, x, y, soort);
    }
    return soort;
  }
  /** Buiten het veld, op of naast de weg, of bij je kasteel: daar is geen grond om op te bouwen. */
  function geenGrond(kaart, x, y) {
    if (x < TORENR || x > W - TORENR || y < TORENR || y > H - TORENR) return true;
    for (const P of paden(kaart)) for (let i = 1; i < P.pt.length; i++) if (segAfst(x, y, P.pt[i - 1][0], P.pt[i - 1][1], P.pt[i][0], P.pt[i][1]) < PADBREED / 2 + TORENR - 2) return true;
    const P0 = paden(kaart)[0], eind = P0.pt[P0.pt.length - 1];
    return afst2(x, y, eind[0], eind[1]) < 44 * 44;   // je kasteel
  }
  /** Wat een boom, rots of ander versiersel van de grond op (x, y) maakt (soort is wat er tot nu toe gevonden is). */
  function bijDeco(d, x, y, soort) {
    const a = Math.hypot(d.x - x, d.y - y);
    if (a >= d.r + TORENR - 4) return soort;
    const sub = BOS.has(d.s) ? 'bos' : HOOG.has(d.s) ? 'hoog' : 'deco';
    // midden in een boom of rots: dat telt; aan de rand van iets anders blijft het gewoon 'deco'
    if (sub !== 'deco' && a < Math.max(d.r, TORENR - 2)) return soort !== 'bos' && soort !== 'hoog' ? sub : soort;
    return soort === 'land' ? 'deco' : soort;
  }
  /** Mag torensoort `soort` op dit terrein? Gewone torens op land, Kraken op water, Vulkaan op lava, het Griffioennest overal (ook op bomen, rotsen en water). */
  function past(soort, ter) {
    if (!ter) return false;
    const T = TORENS[soort], wil = (T && T.terrein) || 'land';
    if (wil === 'lucht') return true;
    return wil === ter;
  }
  /** Kan er op (x, y) een toren staan? Zonder soort: past hier wel íéts (land, water of lava; een nest kan overal). */
  function magHier(S, x, y, soort) {
    const ter = terrein(S.kaart, x, y);
    if (!ter) return false;
    for (const t of S.torens) if (afst2(t.x, t.y, x, y) < (TORENR * 2 - 2) ** 2) return false;
    if (soort) return past(soort, ter);
    return !DECO.has(ter) || kaartTorens(S.kaart).some(k => torenOpen(k, S.smidse) && past(k, ter));
  }
  /** Welke torensoorten deze kaart heeft (Kraken alleen met water, Vulkaan alleen met lava). */
  const kaartTorens = kaart => VOLGORDE.filter(k => {
    const ter = TORENS[k].terrein, rg = KAARTEN[kaart].regel || {};
    if (rg.alleen && !rg.alleen.includes(k)) return false;   // latere kaarten: alleen een vaste set torens
    if (rg.niet && rg.niet.includes(k)) return false;
    if (ter === 'bos') return deco(kaart).some(d => BOS.has(d.s));
    if (ter === 'hoog') return deco(kaart).some(d => HOOG.has(d.s));
    if (ter === 'water') return deco(kaart).some(d => d.s === 'vijver' || d.s === 'zee');
    if (ter === 'lava') return deco(kaart).some(d => d.s === 'lava');
    return true;
  });
  const voorbij = S => S.fase === 'gewonnen' || S.fase === 'verloren';
  function plaats(S, soort, x, y) {
    const T = TORENS[soort];
    if (!T || !torenOpen(soort, S.smidse) || voorbij(S)) return null;
    const p = torenPrijs(S, soort);
    if (S.geld < p || !magHier(S, x, y, soort)) return null;
    S.geld -= p;
    const t = { id: S.volgId++, soort, x: Math.round(x), y: Math.round(y), up: [0, 0, 0], doel: T.st.doel || 'eerste', besteed: p, schade: 0, cd: 0, hoek: -Math.PI / 2 };
    if (T.st.mik || T.st.richting) { const q = dichtstePad(S.kaart, t.x, t.y); t.mik = { x: Math.round(q[0]), y: Math.round(q[1]) }; t.richting = Math.atan2(q[1] - t.y, q[0] - t.x); }
    if (T.st.schip) { t.sx = t.x; t.sy = t.y; }
    S.torens.push(t);
    herbereken(S);
    return t;
  }
  /** Het punt op de weg het dichtst bij (x, y). */
  function dichtstePad(kaart, x, y) {
    let best = null, bd = Infinity;
    for (const P of paden(kaart)) for (let d = 0; d <= P.tot; d += 8) { const q = punt(P, d), a = afst2(q[0], q[1], x, y); if (a < bd) { bd = a; best = q; } }
    return best;
  }
  /** Raketwerper: waar de raketten neerkomen. Repeteerboog: de richting naar dat punt. */
  function richt(S, t, x, y) {
    if (!t) return false;
    const T = TORENS[t.soort];
    if (!T.st.mik && !T.st.richting) return false;
    t.mik = { x: Math.round(Math.max(0, Math.min(W, x))), y: Math.round(Math.max(0, Math.min(H, y))) };
    t.richting = Math.atan2(t.mik.y - t.y, t.mik.x - t.x);
    return true;
  }
  /** Een toren verplaatsen naar (x, y), gratis. Raketwerper en Repeteerboog houden hun doelpunt. */
  function verplaats(S, t, x, y) {
    const i = S.torens.indexOf(t); if (i < 0 || voorbij(S)) return false;
    S.torens.splice(i, 1); const ok = magHier(S, x, y, t.soort); S.torens.splice(i, 0, t);
    if (!ok) return false;
    t.x = Math.round(x); t.y = Math.round(y); if (t.schip) { t.sx = t.x; t.sy = t.y; }
    if (t.mik) t.richting = Math.atan2(t.mik.y - t.y, t.mik.x - t.x);
    herbereken(S); return true;
  }
  /** Mag pad p (0-2) nog een stap omhoog? Eén pad tot 5, een tweede tot 2. */
  function padOpen(up, p) {
    if (up[p] >= 5) return false;
    const na = up.slice(); na[p]++;
    const aan = na.filter(x => x > 0).length, s = na.slice().sort((a, b) => b - a);
    return aan <= 2 && s[1] <= 2;
  }
  function korting(S, t) {
    let k = 0;
    for (const m of S.torens) if (m.soort === 'goudmijn' && m !== t && m.st && m.st.korting && afst2(m.x, m.y, t.x, t.y) <= m.st.bereik * m.st.bereik) k = Math.max(k, m.st.korting);
    return k;
  }
  /** Balans (19 dec 2026): hogere stappen geven per goud minstens zoveel als een kale toren, want de golven groeien sneller dan je goud.
      Daarom korting op de prijs per stap (stap 1 tot 5). Zie tools/bolwerk/balans.js. */
  const STAPKORTING = [1, 0.9, 0.75, 0.6, 0.5];
  /** Wat de volgende stap op pad p kost en of het mag: { ok, prijs, u, reden }. */
  function volgende(S, t, p) {
    const pad = TORENS[t.soort].paden[p], u = pad.u[t.up[p]];
    if (!u) return { ok: false, reden: 'Helemaal klaar' };
    if (!padOpen(t.up, p)) return { ok: false, u, reden: 'Pad dicht' };
    const pr = prijs(S, u.p * (t.soort === 'goudmijn' ? 1 : STAPKORTING[t.up[p]]), korting(S, t));   // geen stapkorting op de goudmijn: die werd een geldprinter
    return { ok: S.geld >= pr, u, prijs: pr, reden: S.geld >= pr ? '' : 'Te weinig goud' };
  }
  function upgrade(S, t, p) {
    const v = volgende(S, t, p);
    if (!v.ok) return false;
    S.geld -= v.prijs; t.besteed += v.prijs; t.up[p]++;
    herbereken(S);
    return true;
  }
  /** Meester-upgrade: een zesde, dure stap. Drempel = verslagen vijanden met die toren over alle potjes, zo gekozen dat het
      ± 8 à 12 potjes op normaal kost waarin de toren echt meedoet (een potje normaal ≈ 8.300 kills; zie tools/bolwerk/balans.js). */
  /** Meester-upgrade: een zesde, dure stap. Vrij te spelen met genoeg kills met die toren (over alle potjes), en pas te kopen als één pad op 5 staat. */
  function meesterVolgende(S, t) {
    const T = TORENS[t.soort], M = T && T.meester;
    if (!M) return { ok: false, reden: 'Geen meester' };
    if (t.meester) return { ok: false, m: M, reden: 'Al meester' };
    if (!S.meester || !S.meester[t.soort]) return { ok: false, m: M, reden: 'Nog niet vrijgespeeld', dicht: true };
    if (!t.up.some(x => x >= 5)) return { ok: false, m: M, reden: 'Eerst één pad helemaal af' };
    const pr = prijs(S, M.p, korting(S, t));
    return { ok: S.geld >= pr, m: M, prijs: pr, reden: S.geld >= pr ? '' : 'Te weinig goud' };
  }
  function meesterUpgrade(S, t) {
    const v = meesterVolgende(S, t);
    if (!v.ok) return false;
    S.geld -= v.prijs; t.besteed += v.prijs; t.meester = true;
    herbereken(S);
    return true;
  }
  /** Welke meester-upgrades zijn vrij met deze kills over alle potjes ({ soort: aantal })? */
  const meesterVrij = kills => { const uit = {}; for (const k of VOLGORDE) if (TORENS[k].meester && (kills && kills[k] || 0) >= TORENS[k].meester.drempel) uit[k] = true; return uit; };
  const verkoopWaarde = (S, t) => Math.floor(t.besteed * (S.smidse.verkoop ? 0.85 : 0.7));
  function verkoop(S, t) {
    const i = S.torens.indexOf(t); if (i < 0) return 0;
    const w = verkoopWaarde(S, t);
    S.torens.splice(i, 1); S.geld += w; herbereken(S);
    return w;
  }

  /** Eigen waarden van een toren (zonder hulp van vaandels). */
  function eigen(t) {
    const T = TORENS[t.soort], st = Object.assign({}, T.st);
    T.paden.forEach((pad, p) => { for (let i = 0; i < t.up[p]; i++) pas(st, pad.u[i].m); });
    if (t.meester && T.meester) pas(st, T.meester.m);
    return st;
  }
  function pas(st, m) {
    for (const [k, v] of Object.entries(m)) {
      if (typeof v === 'boolean') st[k] = st[k] || v;
      else if (typeof v === 'string') st[k] = v;
      else if (k.endsWith('X')) { const b = k.slice(0, -1); st[b] = (st[b] || 0) * v; }
      else st[k] = telOp(st[k], k, v);
    }
  }
  /** Een getal uit een upgrade bij een waarde optellen; bij sommige sleutels telt de hoogste of de laagste. */
  function telOp(oud, k, v) {
    if (ZET.has(k)) return Math.max(oud || 0, v);
    if (MIN.has(k)) return Math.min(oud == null ? 1 : oud, v);
    return (oud || 0) + v;
  }
  /** Alle torens opnieuw doorrekenen (na bouwen, upgraden of verkopen): eigen waarden plus de hulp van vaandels en smederijen. */
  function herbereken(S) {
    for (const t of S.torens) t.st = eigen(t);
    for (const t of S.torens) {
      if (TORENS[t.soort].geenAanval) continue;
      const b = hulpVoor(S, t);
      metHulp(t.st, b);
      const mist = KAARTEN[S.kaart].regel && KAARTEN[S.kaart].regel.mist;
      if (mist && t.st.bereik < 1000) t.st.bereik = Math.round(t.st.bereik * mist);
    }
  }
  /** De hulp die toren t krijgt van vaandels, smederijen en torens die verborgen vijanden laten zien. */
  function hulpVoor(S, t) {
    const b = { tempo: 1, bereik: 0, schade: 0, lucht: false, pantser: false, door: 0, zegen: 1, ziet: false };
    for (const h of S.torens) {
      if (h === t || afst2(h.x, h.y, t.x, t.y) > h.st.bereik * h.st.bereik) continue;
      if (h.st.buffZiet) b.ziet = true;   // ook van aanvalstorens (Woudloper, Torenwacht)
      if (TORENS[h.soort].geenAanval) neemHulp(b, h.st);
    }
    return b;
  }
  function neemHulp(b, hs) {
    b.zegen = Math.max(b.zegen, hs.zegen || 1);
    b.tempo = Math.max(b.tempo, hs.buffTempo || 1); b.bereik = Math.max(b.bereik, hs.buffBereik || 0);
    b.schade = Math.max(b.schade, hs.buffSchade || 0); b.door = Math.max(b.door, hs.buffDoor || 0);
    b.lucht = b.lucht || !!hs.buffLucht; b.pantser = b.pantser || !!hs.buffPantser;
  }
  /** De hulp b verwerken in de waarden s van een toren. */
  function metHulp(s, b) {
    s.tempo *= b.tempo; if (s.bereik < 1000) s.bereik = Math.round(s.bereik * (1 + b.bereik)); s.schade += b.schade && s.schade > 0 ? b.schade : 0;
    if (!s.golf && !s.keten) s.door += b.door;
    hulpVlaggen(s, b);
  }
  function hulpVlaggen(s, b) {
    s.lucht = s.lucht || b.lucht; s.pantser = s.pantser || b.pantser;
    if (b.zegen > 1) { s.schade *= b.zegen; if (s.brandDps) s.brandDps *= b.zegen; }
    s.ziet = s.ziet || b.ziet;
    s.hulp = b;
  }

  // ------------------------------------------------------------------ golven starten
  function startGolf(S) {
    if (S.fase !== 'bouw') return false;
    S.golf++; S.fase = 'golf'; S.golfT = 0; S.lekDezeGolf = 0;
    for (const g of golf(S.golf, KAARTEN[S.kaart])) for (let i = 0; i < g.n; i++) S.wacht.push({ v: g.v, t: g.start + i * g.tus });
    S.wacht.sort((a, b) => a.t - b.t);
    return true;
  }
  /** Levenspunten van een nieuwe vijand: sterker naarmate de golf en de moeilijkheid hoger zijn. */
  function vijandHp(S, soort) {
    const V = VIJANDEN[soort], M = M_(S), mh = Math.pow(M.hp, Math.min(1, S.golf / 15)) * (1 + (M.laat || 0) * Math.max(0, S.golf - 40));   // moeilijk: pas na de eerste golven sterker, en na golf 40 elke golf wat taaier
    if (!V.baas) return Math.max(1, Math.round(V.hp * schaal(S.golf) * mh * 10) / 10);
    // op een kaart waar elke baas een draak is, is de draak op golf 10, 30, 50 … een jonge draak (iets taaier dan een trol)
    const jong = soort === 'draak' && S.golf % 20 !== 0;
    return Math.round((jong ? baasHp('trol', S.golf) * 1.25 : baasHp(soort, S.golf)) * mh * (M.baas || 1));
  }
  /** Snelheid van een nieuwe vijand (na golf 10 en 60 sneller; op een gladde kaart glijden lopers harder). */
  function vijandSnel(S, V) {
    const M = M_(S), rg = KAARTEN[S.kaart].regel || {};
    return V.snel * (S.golf > 10 ? M.snel : 1) * (S.golf > 60 ? 1.1 : 1) * (rg.glad && !V.vliegt ? rg.glad : 1);
  }
  function maakVijand(S, soort, pad, d) {
    const V = VIJANDEN[soort], hp = vijandHp(S, soort);
    const e = { id: S.volgId++, v: soort, hp, max: hp, d: d || 0, pad, snel: vijandSnel(S, V), traag: 1, traagT: 0, verdoof: 0, brand: 0, brandT: 0, brandBron: 0, bros: 0, brosT: 0, nat: 0, natT: 0, heelT: 2, x: 0, y: 0 };
    const p = punt(paden(S.kaart)[pad], e.d); e.x = p[0]; e.y = p[1];
    S.vijanden.push(e);
    return e;
  }

  // ------------------------------------------------------------------ de tijd
  const STAP = 1 / 40;
  function stap(S, dt) {
    if (S.fase !== 'golf') return;
    while (dt > 1e-6) { const h = Math.min(STAP, dt); tik(S, h); dt -= h; if (S.fase !== 'golf') break; }
  }
  /** Vijanden die volgens het golfschema nu aan de beurt zijn, op hun pad zetten. */
  function nieuweVijanden(S, P) {
    while (S.wacht.length && S.wacht[0].t <= S.golfT) {
      const w = S.wacht.shift();
      if (VIJANDEN[w.v].baas && P.length > 1) maakVijand(S, w.v, langste(S.kaart), 0);   // een baas neemt altijd de langste weg
      else maakVijand(S, w.v, S.padBeurt++ % P.length, 0);
    }
  }
  /** Brandende lavaplassen op de weg: branden (en eventueel afremmen of bros maken) wie erin loopt. */
  function plassenTik(S, dt) {
    if (!S.plassen || !S.plassen.length) return;
    for (const pl of S.plassen) {
      pl.t -= dt;
      for (const e of S.vijanden) inPlasTik(S, pl, e, dt);
    }
    S.plassen = S.plassen.filter(pl => pl.t > 0);
  }
  function inPlasTik(S, pl, e, dt) {
    const V = VIJANDEN[e.v];
    if (e.hp <= 0 || V.vliegt || V.vuurvast || afst2(e.x, e.y, pl.x, pl.y) > pl.r * pl.r) return;
    raakDirect(S, e, pl.dps * dt, pl.bron, true);
    plasGevolg(pl, e, V);
  }
  /** Een plas kan ook afremmen (niet bij bazen en golems) en bros maken. */
  function plasGevolg(pl, e, V) {
    if (pl.traag && !V.baas && !V.ijsvast) { if (pl.traag <= e.traag || e.traagT <= 0) e.traag = pl.traag; e.traagT = Math.max(e.traagT, 0.3); }
    if (pl.bros) { e.bros = Math.max(e.bros, pl.bros); e.brosT = Math.max(e.brosT, 0.3); }
  }
  /** Klemmen op de weg (Valstrikbouwer): elke klem raakt een paar vijanden, elke vijand één keer. */
  function vallenTik(S) {
    if (!S.vallen || !S.vallen.length) return;
    for (const val of S.vallen) {
      for (const e of S.vijanden) {
        if (val.n <= 0) break;
        if (!klemRaakt(val, e)) continue;
        val.raak.push(e.id); val.n--;
        const tw = S.torens.find(x => x.id === val.bron) || { id: val.bron, schade: 0, x: val.x, y: val.y };
        if (val.st.splash) ontplof(S, e.x, e.y, val.st, tw, e); else treffer(S, e, val.st, tw);
      }
    }
    S.vallen = S.vallen.filter(v => v.n > 0);
  }
  /** Raakt klem val vijand e (nog niet eerder geraakt, loopt over de grond, staat erop)? */
  function klemRaakt(val, e) {
    const V = VIJANDEN[e.v];
    return !(e.hp <= 0 || V.vliegt || val.raak.includes(e.id) || afst2(e.x, e.y, val.x, val.y) > (10 + V.r) ** 2);
  }
  /** Eén vijand een stap verder: afremmen en bros aflopen, branden, genezen, aura's en verdoven. */
  function vijandTik(S, e, dt, P, aura) {
    const V = VIJANDEN[e.v];
    if (e.traagT > 0) { e.traagT -= dt; if (e.traagT <= 0) e.traag = 1; }
    if (e.brosT > 0) { e.brosT -= dt; if (e.brosT <= 0) e.bros = 0; }
    if (e.natT > 0) { e.natT -= dt; if (e.natT <= 0) e.nat = 0; }
    if (e.brandT > 0) {
      e.brandT -= dt;
      raakDirect(S, e, e.brand * dt, e.brandBron, true);
    }
    if (V.heelt) genees(S, e, dt);
    let f = auraTik(e, V, aura);
    if (e.verdoof > 0) { e.verdoof -= dt; f = 0; }
    e.d += e.snel * f * dt;
    const p = punt(P[e.pad], e.d); e.x = p[0]; e.y = p[1];
  }
  /** Sjamaan: geneest om de 2,5 s de vijanden om zich heen. */
  function genees(S, e, dt) {
    e.heelT -= dt;
    if (e.heelT > 0) return;
    e.heelT = 2.5;
    // genezen stapelt niet: een vijand krijgt hooguit één keer per 2,4 s levens terug, hoeveel sjamanen er ook zijn (balans 19 dec)
    for (const o of S.vijanden) if (o !== e && !VIJANDEN[o.v].baas && o.hp > 0 && afst2(o.x, o.y, e.x, e.y) < 75 * 75 && !(o.geheeld > S.t - 2.4)) { o.hp = Math.min(o.max, o.hp + o.max * 0.15); o.geheeld = S.t; }
    S.fx.push({ s: 'heel', x: e.x, y: e.y, r: 75 });
  }
  /** Aura's van torens (afremmen, bros maken): geeft de snelheidsfactor terug en zet e.auraBros. */
  function auraTik(e, V, aura) {
    let f = e.traag, auraBros = 0;
    for (const a of aura) if (afst2(a.x, a.y, e.x, e.y) <= a.st.bereik * a.st.bereik) { if (a.st.auraTraag && !V.baas) f = Math.min(f, e.traag * a.st.auraTraag); auraBros = Math.max(auraBros, a.st.auraBros || 0); }
    e.auraBros = auraBros;
    return f;
  }
  /** Vijanden die bij je kasteel zijn: weg, en levens eraf. */
  function lekken(S, P) {
    for (let i = S.vijanden.length - 1; i >= 0; i--) {
      const e = S.vijanden[i];
      if (e.hp <= 0) continue;
      if (e.d >= P[e.pad].tot) {
        S.vijanden.splice(i, 1);
        const lek = lekWaarde(e);
        S.levens -= lek; S.gelekt += lek; S.lekDezeGolf += lek;
        S.fx.push({ s: 'lek', x: e.x, y: e.y, n: lek });
      }
    }
  }
  function tik(S, dt) {
    S.t += dt; S.golfT += dt;
    const P = paden(S.kaart);
    nieuweVijanden(S, P);
    plassenTik(S, dt);
    vallenTik(S);
    // aura's van vaandels (afremmen, bros)
    const aura = S.torens.filter(t => t.st && (t.st.auraTraag || t.st.auraBros));
    // vijanden bewegen
    for (const e of S.vijanden) vijandTik(S, e, dt, P, aura);
    lekken(S, P);
    if (S.levens <= 0) { S.levens = 0; S.fase = 'verloren'; return; }
    // torens
    for (const t of S.torens) vuur(S, t, dt);
    // kogels
    for (let i = S.kogels.length - 1; i >= 0; i--) if (!kogel(S, S.kogels[i], dt)) S.kogels.splice(i, 1);
    // opruimen
    if (S.vijanden.some(e => e.hp <= 0)) S.vijanden = S.vijanden.filter(e => e.hp > 0);
    if (S.fx.length > 400) S.fx.splice(0, S.fx.length - 400);
    // golf klaar?
    if (!S.wacht.length && !S.vijanden.length) golfKlaar(S);
  }
  /** Hoeveel levens een vijand kost als hij doorkomt (een slijm telt ook zijn kinderen). */
  function lekWaarde(e) {
    const V = VIJANDEN[e.v];
    if (V.baas) return 1000;
    let l = V.lek;
    if (V.splits) { const k = VIJANDEN[V.splits[0]]; l = V.lek + V.splits[1] * (k.splits ? k.lek + k.splits[1] * VIJANDEN[k.splits[0]].lek : k.lek); l = Math.round(l / 2); }
    return l;
  }
  /** Hoeveel elke volgende goudmijn nog oplevert: de beste mijn alles, de tweede 80%, de derde 60% … (19 dec avond). */
  const MIJNF = [1, 0.8, 0.6, 0.45, 0.35, 0.25];
  const mijnFactor = i => MIJNF[Math.min(i, MIJNF.length - 1)];
  /** Map toren → { goud, levens } na deze golf. Alle torens met inkomen of levens per golf, de rijkste telt eerst (een leven telt als 20 goud);
      ook de levens uit de Herberg krijgen die korting, anders liep het uit de hand (19 dec, Wouter). */
  function mijnOpbrengst(S) {
    const w = t => (t.st.inkomen || 0) + (t.st.levensGolf || 0) * 20;
    const mijnen = S.torens.filter(t => t.st && (t.st.inkomen || t.st.levensGolf)).sort((a, b) => w(b) - w(a) || a.id - b.id);
    return new Map(mijnen.map((t, i) => [t, { goud: Math.round((t.st.inkomen || 0) * mijnFactor(i)), levens: Math.round((t.st.levensGolf || 0) * mijnFactor(i)), f: mijnFactor(i) }]));
  }
  /** Map toren → goud na deze golf. */
  const mijnInkomen = S => new Map([...mijnOpbrengst(S)].filter(([, o]) => o.goud > 0).map(([t, o]) => [t, o.goud]));
  function golfKlaar(S) {
    const rg = KAARTEN[S.kaart].regel || {};
    const bonus = Math.round((100 + S.golf) * (S.smidse.golfgeld ? 1.25 : 1) * (rg.golfgeld || 1));
    let inkomen = 0, levens = 0;
    const mo = mijnOpbrengst(S), mi = mijnInkomen(S);
    for (const o of mo.values()) { inkomen += o.goud; levens += o.levens; }
    levens = Math.max(0, Math.min(levens, S.maxLevens - S.levens));   // nooit meer levens dan je begon
    S.geld += bonus + inkomen; S.levens += levens;
    S.laatsteBonus = { bonus, inkomen, levens };
    S.kogels = []; S.plassen = [];
    S.vallen = (S.vallen || []).filter(v => v.st.blijf).map(v => Object.assign(v, { raak: [] }));   // Blijvende klemmen blijven liggen
    for (const [t, n] of mi) S.fx.push({ s: 'geld', x: t.x, y: t.y - 20, n });
    if (S.golf >= S.laatste && !S.vrij) { S.fase = 'gewonnen'; return; }
    S.fase = 'bouw';
  }

  // ------------------------------------------------------------------ schieten
  function kanRaken(st, e) {
    const V = VIJANDEN[e.v];
    if (V.vliegt && !st.lucht) return false;
    if (V.pantser && !st.pantser && st.soort === 'scherp' && !st.brandDps) return false;
    if (V.vuurvast && (st.soort === 'vuur' || st.soort === 'lava')) return false;
    return true;
  }
  /** Doel kiezen. 'sterkste' = de vijand met de meeste volle levens (bazen eerst), en bij gelijke sterkte de voorste:
      niet wie nu toevallig de meeste levens over heeft (19 dec 2026, Wouter). */
  function kies(S, t, st, cx, cy, rr, niet) {
    const mx = cx == null ? t.x : cx, my = cy == null ? t.y : cy, r = rr || st.bereik, r2 = r * r;
    let best = null, bw = -Infinity;
    for (const e of S.vijanden) {
      if (!binnenBereik(e, st, mx, my, r2) || (niet && niet.includes(e))) continue;
      const w = doelWaarde(t.doel, e, mx, my);
      if (w > bw) { bw = w; best = e; }
    }
    return best;
  }
  /** Leeft e, staat hij binnen bereik en kan deze toren hem raken (verborgen vijanden alleen als de toren ze ziet)? */
  function binnenBereik(e, st, mx, my, r2) {
    if (e.hp <= 0 || afst2(e.x, e.y, mx, my) > r2 || !kanRaken(st, e)) return false;
    return !VIJANDEN[e.v].verborgen || !!st.ziet;
  }
  /** Hoe graag een toren met doelkeuze `doel` op vijand e mikt (hoger = liever). */
  function doelWaarde(doel, e, mx, my) {
    if (doel === 'laatste') return -e.d;
    if (doel === 'sterkste') return (VIJANDEN[e.v].baas ? 1e9 : 0) + Math.round(e.max) * 1e4 + e.d;
    if (doel === 'dichtbij') return -afst2(e.x, e.y, mx, my);
    return e.d;
  }
  /** Waar de griffioenen van nest t vliegen op tijdstip tijd (s): [[x, y], …]. */
  function vliegPos(t, tijd, st) {
    st = st || t.st || eigen(t);
    const n = st.multi || 1, R = st.bereik * 0.5, uit = [];
    for (let i = 0; i < n; i++) { const a = tijd * 1.1 + t.id * 1.7 + i * Math.PI * 2 / n; uit.push([t.x + Math.cos(a) * R, t.y + Math.sin(a) * R * 0.75]); }
    return uit;
  }
  /** Griffioenen: elk duikt op een vijand bij zichzelf in de buurt. */
  function griffioenAanval(S, t, st) {
    let raak = 0; const al = [];
    for (const [gx, gy] of vliegPos(t, S.t, st)) {
      const doel = kies(S, t, st, gx, gy, st.klauw, al);
      if (!doel) continue;
      raak++; al.push(doel);
      S.fx.push({ s: 'klauw', x1: gx, y1: gy, x2: doel.x, y2: doel.y });
      treffer(S, doel, st, t);
    }
    if (!raak) { t.cd = 0; return; }
    t.cd = 1;
  }
  /** Kraken: één of meer tentakels. */
  function krakenAanval(S, t, st) {
    const al = [];
    for (let i = 0; i < (st.multi || 1); i++) { const doel = kies(S, t, st, null, null, null, al); if (!doel) break; al.push(doel); }
    if (!al.length) { t.cd = 0; return; }
    t.cd = 1; t.hoek = Math.atan2(al[0].y - t.y, al[0].x - t.x);
    for (const e of al) { S.fx.push({ s: 'tentakel', x1: t.x, y1: t.y, x2: e.x, y2: e.y }); treffer(S, e, st, t); }
  }
  /** Ring om de toren heen (ijs of vuur): raakt iedereen binnen bereik. */
  function golfAanval(S, t, st) {
    const r2 = st.bereik * st.bereik; let raak = 0;
    for (const e of S.vijanden) if (e.hp > 0 && afst2(e.x, e.y, t.x, t.y) <= r2 && kanRaken(st, e)) { raak++; treffer(S, e, st, t); }
    if (!raak) { t.cd = 0; return; }
    t.cd = 1;
    S.fx.push({ s: t.soort === 'ijs' ? 'koud' : 'vlam', x: t.x, y: t.y, r: st.bereik });
  }
  /** Lavabommen; met Uitbarsting meerdere, elk op een andere vijand. */
  function lavaBommen(S, t, st, doel, px, py) {
    const doelen = [[px, py]], al = [doel];
    for (let i = 1; i < (st.multi || 1); i++) {
      const e = kies(S, t, st, null, null, null, al); if (!e) break; al.push(e);
      const tijd2 = Math.sqrt(afst2(e.x, e.y, t.x, t.y)) / st.kogelSnel, v2 = e.verdoof > 0 ? 0 : e.snel * e.traag;
      doelen.push(punt(paden(S.kaart)[e.pad], e.d + v2 * tijd2));
    }
    for (const [qx, qy] of doelen) S.kogels.push({ k: 'bal', lava: true, x: t.x, y: t.y, sx: t.x, sy: t.y, tx: qx, ty: qy, snel: st.kogelSnel, st, bron: t.id });
  }
  /** Torens met een eigen manier van aanvallen, in deze volgorde: de eerste eigenschap die de toren heeft, telt. */
  const AANVAL = [['mik', raketten], ['richting', salvo], ['valstrik', legVal], ['schip', schipVuur], ['vlieg', griffioenAanval], ['grijp', krakenAanval], ['golf', golfAanval]];
  function vuur(S, t, dt) {
    const st = t.st, T = TORENS[t.soort];
    if (T.geenAanval) return;
    if (st.schip) vaar(S, t, st, dt);
    t.cd -= dt * st.tempo;
    if (t.cd > 0) return;
    const eigenAanval = AANVAL.find(([k]) => st[k]);
    if (eigenAanval) { eigenAanval[1](S, t, st); return; }
    const doel = kies(S, t, st);
    if (!doel) { t.cd = 0; return; }
    t.cd = 1;
    t.hoek = Math.atan2(doel.y - t.y, doel.x - t.x);
    if (st.keten) { bliksem(S, t, st, doel); return; }
    if (st.direct) { schicht(S, t, st, doel); return; }
    schiet(S, t, st, doel);
  }
  /** Kogel of pijl: richten op waar de vijand straks is. */
  function schiet(S, t, st, doel) {
    const P = paden(S.kaart)[doel.pad];
    const tijd = Math.sqrt(afst2(doel.x, doel.y, t.x, t.y)) / st.kogelSnel;
    const v = doel.verdoof > 0 ? 0 : doel.snel * doel.traag;
    const [px, py] = punt(P, doel.d + v * tijd);
    const hoek = Math.atan2(py - t.y, px - t.x);
    t.hoek = hoek;
    if (st.kogel === 'bal') {
      S.kogels.push({ k: 'bal', x: t.x, y: t.y, tx: px, ty: py, snel: st.kogelSnel, st, bron: t.id });
      return;
    }
    if (st.kogel === 'lava') { lavaBommen(S, t, st, doel, px, py); return; }
    pijlen(S, t, st, hoek, st.magie ? doel.id : 0);
  }
  /** Eén pijl, of een waaier van pijlen (Meervoudig schot). */
  function pijlen(S, t, st, hoek, zoek) {
    const n = st.multi || 1, spreid = n > 1 ? (n > 2 ? 0.5 : 0.18) : 0;
    for (let i = 0; i < n; i++) {
      const h = hoek + (n > 1 ? -spreid / 2 + spreid * i / (n - 1) : 0);
      S.kogels.push({ k: 'pijl', x: t.x, y: t.y, vx: Math.cos(h) * st.kogelSnel, vy: Math.sin(h) * st.kogelSnel, door: st.door, geraakt: [], leef: (st.bereik * (zoek ? 3 : 1.6)) / st.kogelSnel, st, bron: t.id, zoek });
    }
  }
  /** Een getal tussen 0 en 1 dat voor elke toren en elk schot anders is, maar wel vast (zelfde potje = zelfde uitkomst). */
  function toeval(t) { t.schot = (t.schot || 0) + 1; const x = Math.sin(t.id * 127.1 + t.schot * 311.7) * 43758.5453; return x - Math.floor(x); }
  /** Raketwerper: raketten naar het gekozen punt (of met Zoekkop naar de voorste vijand). */
  /** Waar de raketten heen gaan: het gekozen punt als daar iets loopt, of met Zoekkop de voorste vijand; null = niets te raken. */
  function raketDoel(S, t, st) {
    const mx = t.mik ? t.mik.x : t.x, my = t.mik ? t.mik.y : t.y;
    if (!st.volgt) {
      const r = st.splash + 40, r2 = r * r;
      return S.vijanden.some(e => e.hp > 0 && afst2(e.x, e.y, mx, my) <= r2 && kanRaken(st, e)) ? [mx, my] : null;
    }
    const e = kies(S, t, Object.assign({}, st, { ziet: true }));
    if (!e) return null;
    const tijd = Math.sqrt(afst2(e.x, e.y, t.x, t.y)) / st.kogelSnel, v = e.verdoof > 0 ? 0 : e.snel * e.traag;
    return punt(paden(S.kaart)[e.pad], e.d + v * tijd);
  }
  function raketten(S, t, st) {
    const doel = raketDoel(S, t, st);
    if (!doel) { t.cd = 0; return; }
    const [mx, my] = doel;
    t.cd = 1; t.hoek = Math.atan2(my - t.y, mx - t.x);
    for (let i = 0; i < (st.multi || 1); i++) {
      const a = toeval(t) * Math.PI * 2, d = Math.max(0, st.spreid || 0) * Math.sqrt(toeval(t)) * (i ? 1.3 : 1);
      S.kogels.push({ k: 'bal', raket: true, x: t.x, y: t.y, sx: t.x, sy: t.y, tx: mx + Math.cos(a) * d, ty: my + Math.sin(a) * d, snel: st.kogelSnel, st, bron: t.id });
    }
  }
  /** Repeteerboog: bouten rechtdoor in de gekozen richting, alleen als daar een vijand loopt. */
  function salvo(S, t, st) {
    const h = t.richting == null ? -Math.PI / 2 : t.richting, cs = Math.cos(h), sn = Math.sin(h);
    const raak = S.vijanden.some(e => {
      if (e.hp <= 0 || (VIJANDEN[e.v].vliegt && !st.lucht)) return false;
      const dx = e.x - t.x, dy = e.y - t.y, langs = dx * cs + dy * sn, dwars = Math.abs(-dx * sn + dy * cs);
      return langs > 0 && dwars < 26 + VIJANDEN[e.v].r;
    });
    if (!raak) { t.cd = 0; return; }
    t.cd = 1; t.hoek = h;
    const n = st.multi || 1, spreid = n > 1 ? 0.1 * (n - 1) : 0;
    for (let i = 0; i < n; i++) {
      const hh = h + (n > 1 ? -spreid / 2 + spreid * i / (n - 1) : 0);
      S.kogels.push({ k: 'pijl', bout: true, x: t.x, y: t.y, vx: Math.cos(hh) * st.kogelSnel, vy: Math.sin(hh) * st.kogelSnel, door: st.door, geraakt: [], leef: 3, st, bron: t.id });
    }
  }
  /** Valstrikbouwer: legt een klem op een plek van de weg binnen zijn bereik. */
  function legVal(S, t, st) {
    S.vallen = S.vallen || [];
    if (S.fase !== 'golf' || S.vallen.filter(v => v.bron === t.id).length >= st.valMax) { t.cd = 0; return; }
    if (!t._vp) t._vp = valPlekken(S, t, st);
    if (!t._vp.length) { t.cd = 0; return; }
    const q = t._vp[Math.floor(toeval(t) * t._vp.length)];
    t.cd = 1; t.hoek = Math.atan2(q[1] - t.y, q[0] - t.x);
    S.vallen.push({ x: q[0] + (toeval(t) - 0.5) * 10, y: q[1] + (toeval(t) - 0.5) * 10, n: st.val, st, bron: t.id, raak: [] });
  }
  /** Plekken op de weg binnen bereik van de Valstrikbouwer (alleen op het zichtbare stuk van de weg). */
  function valPlekken(S, t, st) {
    const uit = [], r2 = st.bereik * st.bereik, binnen = q => q[0] > 14 && q[0] < W - 14 && q[1] > 14 && q[1] < H - 14;
    for (const P of paden(S.kaart)) for (let d = 0; d <= P.tot; d += 9) { const q = punt(P, d); if (afst2(q[0], q[1], t.x, t.y) <= r2 && binnen(q)) uit.push(q); }
    return uit;
  }
  /** Luchtschip: vliegt naar de voorste vijand (of terug naar huis). */
  function vaar(S, t, st, dt) {
    if (t.sx == null) { t.sx = t.x; t.sy = t.y; }
    const e = kies(S, t, Object.assign({}, st, { bereik: 5000 }), t.x, t.y, 5000);
    const doelX = e ? e.x - Math.cos(t.hoek || 0) * 30 : t.x, doelY = e ? e.y - 26 : t.y;
    const dx = doelX - t.sx, dy = doelY - t.sy, d = Math.hypot(dx, dy), v = (st.vaar || 70) * dt;
    if (d > 1) { t.sx += dx / d * Math.min(d, v); t.sy += dy / d * Math.min(d, v); t.vaarHoek = Math.atan2(dy, dx); }
  }
  function schipVuur(S, t, st) {
    const doel = kies(S, t, st, t.sx, t.sy);
    if (!doel) { t.cd = 0; return; }
    t.cd = 1;
    const P = paden(S.kaart)[doel.pad], tijd = Math.sqrt(afst2(doel.x, doel.y, t.sx, t.sy)) / st.kogelSnel, v = doel.verdoof > 0 ? 0 : doel.snel * doel.traag;
    const [px, py] = punt(P, doel.d + v * tijd), hoek = Math.atan2(py - t.sy, px - t.sx);
    t.hoek = hoek;
    if (st.bom) S.kogels.push({ k: 'bal', x: t.sx, y: t.sy, tx: px, ty: py, snel: 260, st, bron: t.id });
    const n = st.multi || 1, spreid = n > 1 ? (n > 2 ? 0.5 : 0.18) : 0, pst = st.bom ? Object.assign({}, st, { splash: 0 }) : st;
    for (let i = 0; i < n; i++) {
      const h = hoek + (n > 1 ? -spreid / 2 + spreid * i / (n - 1) : 0);
      S.kogels.push({ k: 'pijl', x: t.sx, y: t.sy, vx: Math.cos(h) * st.kogelSnel, vy: Math.sin(h) * st.kogelSnel, door: st.door, geraakt: [], leef: (st.bereik * 1.8) / st.kogelSnel, st: pst, bron: t.id });
    }
  }
  /** Ballista: raakt meteen, en kaatst eventueel door naar vijanden vlakbij. */
  const KAATS = 0.5;
  function schicht(S, t, st, doel) {
    const geraakt = [doel];
    let laatst = doel;
    for (let i = 1; i < st.door; i++) {
      let nb = null, nd = 90 * 90;
      for (const e of S.vijanden) if (e.hp > 0 && !geraakt.includes(e) && kanRaken(st, e)) { const d = afst2(e.x, e.y, laatst.x, laatst.y); if (d < nd) { nd = d; nb = e; } }
      if (!nb) break; geraakt.push(nb); laatst = nb;
    }
    let van = [t.x, t.y];
    geraakt.forEach((e, i) => {
      S.fx.push({ s: 'schicht', x1: van[0], y1: van[1], x2: e.x, y2: e.y });
      van = [e.x, e.y];
      const s2 = i ? Object.assign({}, st, { schade: st.schade * Math.pow(KAATS, i) }) : st;   // elke kaats is half zo hard: tegen drommen heb je andere torens nodig
      if (s2.splash) ontplof(S, e.x, e.y, s2, t, e); else treffer(S, e, s2, t);
    });
  }
  function bliksem(S, t, st, doel) {
    const geraakt = [doel]; let laatst = doel;
    for (let i = 1; i < st.door; i++) {
      let nb = null, nd = 80 * 80;
      for (const e of S.vijanden) if (e.hp > 0 && !geraakt.includes(e)) { const d = afst2(e.x, e.y, laatst.x, laatst.y); if (d < nd) { nd = d; nb = e; } }
      if (!nb) break; geraakt.push(nb); laatst = nb;
    }
    const pts = [[t.x, t.y - 14]].concat(geraakt.map(e => [e.x, e.y]));
    S.fx.push({ s: 'zap', pts });
    for (const e of geraakt) treffer(S, e, st, t);
  }
  function ontplof(S, x, y, st, t, alGeraakt) {
    const r = st.splash, r2 = r * r;
    let n = 0;
    if (alGeraakt && alGeraakt.hp > 0) { treffer(S, alGeraakt, st, t); n++; }
    for (const e of S.vijanden) {
      if (n >= (st.door || 99)) break;
      if (e === alGeraakt || e.hp <= 0 || afst2(e.x, e.y, x, y) > (r + VIJANDEN[e.v].r) ** 2 || !kanRaken(st, e)) continue;
      treffer(S, e, st, t); n++;
    }
    S.fx.push({ s: 'boem', x, y, r });
    return r2;
  }
  /** Een kogel één stap verder. false = weg. */
  /** Eén kogel een stap verder; false = de kogel is op (geraakt, uit beeld of uitgevlogen). */
  function kogel(S, k, dt) {
    const t = S.torens.find(x => x.id === k.bron) || { id: k.bron, schade: 0, x: k.x, y: k.y };
    return k.k === 'bal' ? balVliegt(S, k, dt, t) : pijlVliegt(S, k, dt, t);
  }
  /** Kanonskogel, raket of lavabom: vliegt naar een punt en ontploft daar. */
  function balVliegt(S, k, dt, t) {
    const dx = k.tx - k.x, dy = k.ty - k.y, d = Math.hypot(dx, dy), s = k.snel * dt;
    if (d > s) { k.x += dx / d * s; k.y += dy / d * s; return true; }
    ontplof(S, k.tx, k.ty, k.st, t);
    if (k.lava && k.st.plas) S.plassen.push(nieuwePlas(k));
    if (k.st.cluster && !k.klein) {
      const kl = Object.assign({}, k.st, { splash: 22, cluster: 0 });
      for (let i = 0; i < k.st.cluster; i++) { const h = i / k.st.cluster * Math.PI * 2; ontplof(S, k.tx + Math.cos(h) * 30, k.ty + Math.sin(h) * 30, kl, t); }
    }
    return false;
  }
  /** Een lavaplas waar een lavabom neerkwam. */
  function nieuwePlas(k) {
    const st = k.st;
    return { x: k.tx, y: k.ty, r: st.plasR || 22, t: st.plasDuur || 2.5, duur: st.plasDuur || 2.5, dps: st.plasDps || 1, traag: st.plasTraag || 0, bros: st.plasBros || 0, bron: k.bron };
  }
  /** Pijl of bout: vliegt rechtdoor en raakt wat hij tegenkomt (door = hoeveel vijanden hij doorboort). */
  function pijlVliegt(S, k, dt, t) {
    k.leef -= dt; if (k.leef <= 0) return false;
    const z = k.zoek && S.vijanden.find(e => e.id === k.zoek && e.hp > 0);   // toverbal van de Magiër: stuurt bij naar zijn doel
    if (z) { const d = Math.hypot(z.x - k.x, z.y - k.y) || 1, v = Math.hypot(k.vx, k.vy); k.vx = (z.x - k.x) / d * v; k.vy = (z.y - k.y) / d * v; }
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.x < -20 || k.x > W + 20 || k.y < -20 || k.y > H + 20) return false;
    for (const e of S.vijanden) {
      if (!pijlRaakt(k, e)) continue;
      k.geraakt.push(e.id);
      if (k.st.splash) ontplof(S, e.x, e.y, k.st, t, e); else treffer(S, e, k.st, t);
      if (--k.door <= 0) return false;
    }
    return true;
  }
  function pijlRaakt(k, e) {
    if (e.hp <= 0 || k.geraakt.includes(e.id)) return false;
    const r = VIJANDEN[e.v].r + 5;
    if (afst2(e.x, e.y, k.x, k.y) > r * r) return false;
    return !(VIJANDEN[e.v].vliegt && !k.st.lucht);
  }
  // Geraakt worden en sterven staan in treffer.js.
  const { treffer, raakDirect } = (typeof module === 'object' && module.exports ? require('./treffer.js') : root.BolwerkTreffer)({ VIJANDEN, TORENS, afst2, maakVijand });
  /** Geld afronden voor het scherm. */
  const geldTekst = g => String(Math.floor(g));

  // ------------------------------------------------------------------ bewaren
  /** Wat er bewaard wordt tussen twee golven (om later verder te spelen). */
  function bewaarStaat(S) {
    if (S.fase !== 'bouw') return null;
    return { kaart: S.kaart, moeilijk: S.moeilijk, smidse: S.smidse, geld: S.geld, levens: S.levens, maxLevens: S.maxLevens, golf: S.golf, laatste: S.laatste, vrij: S.vrij, gelekt: S.gelekt, gedood: S.gedood, volgId: S.volgId, padBeurt: S.padBeurt,
      meester: S.meester || {},
      torens: S.torens.map(t => ({ id: t.id, soort: t.soort, x: t.x, y: t.y, up: t.up, doel: t.doel, besteed: t.besteed, schade: Math.round(t.schade || 0), kills: t.kills || 0, meester: !!t.meester, mik: t.mik || null })) };
  }
  function laadStaat(o) {
    if (!o || !KAARTEN[o.kaart] || !MOEILIJK[o.moeilijk] || !Array.isArray(o.torens)) return null;
    const S = nieuw({ kaart: o.kaart, moeilijk: o.moeilijk, smidse: o.smidse || {}, meester: o.meester || {} });
    Object.assign(S, getallenUit(o, S));
    S.torens = o.torens.filter(t => TORENS[t.soort]).map(laadToren);
    for (const t of S.torens) richtBijLaden(S, t, o.torens.find(x => x.id === t.id).mik);
    herbereken(S);
    return S;
  }
  /** De getallen van een bewaard potje, met veilige waarden als er iets ontbreekt. */
  function getallenUit(o, S) {
    const getal = (k, anders) => +o[k] || anders;
    return { geld: getal('geld', 0), levens: getal('levens', 1), maxLevens: getal('maxLevens', S.maxLevens), golf: getal('golf', 0), laatste: getal('laatste', S.laatste), vrij: !!o.vrij, gelekt: getal('gelekt', 0), gedood: getal('gedood', 0), volgId: getal('volgId', 1), padBeurt: getal('padBeurt', 0) };
  }
  function laadToren(t) {
    return { id: t.id, soort: t.soort, x: t.x, y: t.y, up: (t.up || [0, 0, 0]).slice(0, 3), doel: t.doel || 'eerste', besteed: t.besteed || 0, schade: t.schade || 0, kills: +t.kills || 0, meester: !!t.meester, cd: 0, hoek: -Math.PI / 2 };
  }
  /** Raketwerper en Repeteerboog: hun richtpunt terugzetten; het Luchtschip begint thuis. */
  function richtBijLaden(S, t, m) {
    const T = TORENS[t.soort];
    if (T.st.mik || T.st.richting) { const q = m && isFinite(m.x) && isFinite(m.y) ? [m.x, m.y] : dichtstePad(S.kaart, t.x, t.y); t.mik = { x: q[0], y: q[1] }; t.richting = Math.atan2(q[1] - t.y, q[0] - t.x); }
    if (T.st.schip) { t.sx = t.x; t.sy = t.y; }
  }

  /** Sterren uit gehaalde medailles: { 'kaart-moeilijk': 1 }. */
  function sterren(medailles) {
    let s = 0;
    for (const k of Object.keys(medailles || {})) { const m = k.split('-')[1]; if (MOEILIJK[m]) s += MOEILIJK[m].sterren; }
    return s;
  }
  const uitgegeven = smidse => SMIDSE.reduce((s, x) => s + (smidse && smidse[x.id] ? x.p : 0), 0);
  /** Code van een medaille voor het kasteel (bv. bw3n = kaart 3, normaal). */
  const medailleCode = (kaart, moeilijk) => 'bw' + (kaart + 1) + moeilijk;
  /** Is een kaart open? De eerste altijd; de volgende zodra je op de vorige een medaille hebt. */
  const heeft = (k, medailles) => Object.keys(MOEILIJK).some(m => medailles && medailles[k + '-' + m]);
  const kaartOpen = (i, medailles) => {
    const plek = VOLG.indexOf(i);
    if (plek <= 0) return i === VOLG[0] || plek < 0;
    return heeft(VOLG[plek - 1], medailles) || heeft(i, medailles) || (i >= 1 && i <= 9 && heeft(i - 1, medailles));   // oude volgorde (kaart 1–10) blijft gelden
  };
  /** Mag je op kaart i deze stand spelen? Legende pas als je de kaart op moeilijk hebt gewonnen. */
  const standOpen = (i, m, medailles) => !MOEILIJK[m] || !MOEILIJK[m].na || !!(medailles && medailles[i + '-' + MOEILIJK[m].na]);
  /** De kaart die na kaart i komt in het menu (of null). */
  const volgendeKaart = i => { const p = VOLG.indexOf(i); return p >= 0 && p + 1 < VOLG.length ? VOLG[p + 1] : null; };
  /** Nummer in het menu (1–20). */
  const kaartNr = i => VOLG.indexOf(i) + 1;

  const api = { W, H, G, PADBREED, TORENR, KAARTEN, VOLG, THEMA, MOEILIJK, VIJANDEN, VANAF, WAARDE, MAXGROEP, TORENS, VOLGORDE, SMIDSE, ALTIJD, STARTGELD,
    terrein, past, kaartTorens, inZee, inPlas, kust, vliegPos, volgendeKaart, kaartNr,
    nieuw, magHier, plaats, upgrade, volgende, padOpen, verkoop, verkoopWaarde, torenPrijs, prijs, korting, startGolf, stap, golf, schaal, baasHp, paden, punt, deco, eigen, herbereken,
    torenOpen, bewaarStaat, laadStaat, sterren, uitgegeven, medailleCode, kaartOpen, geldTekst, lekWaarde, BAASGOLF,
    meesterVolgende, meesterUpgrade, meesterVrij, mijnInkomen, mijnOpbrengst, mijnFactor, standOpen, richt, verplaats, dichtstePad, BOS, HOOG };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.Bolwerk = api;
})(typeof window !== 'undefined' ? window : globalThis);
