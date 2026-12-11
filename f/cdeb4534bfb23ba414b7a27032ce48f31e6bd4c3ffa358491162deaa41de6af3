/* W2 Apps — Kroonschuiver: de motor zonder scherm (werkt ook in node voor de tests).

   Een muntenschuiver die je wél kunt winnen. Je gooit speelmunten op een tafel; een schuif duwt ze heen en weer naar de
   rand. Valt er iets over de voorrand, dan is het van jou: munten gaan terug in je bakje (je kunt er langer mee spelen),
   KRONEN zijn kasteelpunten voor Royal Lounge Castle (1 kroon = 1 punt). Over de zijkanten vallen = weg.

   - Speelmunten (niet de kasteelpunten): je begint met START; heb je minder, dan komt er elke REGEN_MS één bij.
     Wat je wint mag boven START uitkomen. Gemiddeld win je iets meer munten terug dan je gooit (bonusgat, munten-
     regen), dus met de tijd groeit je bakje.
   - Kronen: elke KROON_ELKE gegooide munten valt er een kroon op tafel, en het bonusgat geeft soms een kroon.
     Hooguit KROON_MAX_DAG kronen per dag op tafel (wat er ligt blijft liggen tot het eraf valt). Zo levert een
     tijdje spelen ± 10 kasteelpunten op, en kun je grinden zonder dat het kasteel uit balans raakt.
   - Bonusgat: beweegt heen en weer over de gooilijn. Gooi je je munt erdoorheen: kroon, muntenregen, muurtjes
     (30 s geen munten over de zijkant) of grote duw (de schuif gaat 6 keer verder).

   Tafel in eigen eenheden: breed W, lang L; y = 0 achterin (bij de schuif), y = L de voorrand.
   window.W2Schuiver (browser) / module.exports (node). */
(function (root) {
  'use strict';

  const W = 320, L = 440;                 // tafel
  const R = { m: 13, k: 16 };             // straal munt / kroon
  const MASSA = { m: 1, k: 2.2 };
  const P0 = 58, P1 = 128, P1_DUW = 175;  // schuif: voorkant tussen P0 en P1 (grote duw: P1_DUW)
  const PERIODE = 3.4;                    // seconden heen en terug
  const GAT_LANG = 150;                   // laatste stuk van de zijkanten zonder muurtje
  const GAT_W = 36, GAT_PERIODE = 4.6;    // bonusgat
  const START = 40, REGEN_MS = 2 * 60000;
  const KROON_ELKE = 100, KROON_MAX_DAG = 50;
  const VAL_TIJD = 0.32;                  // zo lang valt een munt van de gooilijn op tafel (s)
  const BONUS = [['kroon', 8], ['regen', 42], ['muur', 28], ['duw', 22]];
  const SPREID = 0.35;                    // in het stuk zonder muurtjes waaieren geduwde munten naar buiten

  // ------------------------------------------------------------------ toeval (vast zaad voor de tests)
  function rng(zaad) {
    let a = (zaad >>> 0) || 1;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const nieuwId = r => Array.from({ length: 8 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(r() * 36)]).join('');
  const pad = n => String(n).padStart(2, '0');
  const dagVan = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  // ------------------------------------------------------------------ schuif en bonusgat
  /** Waar de voorkant van de schuif is op tijd t (s). */
  function schuif(s, t) {
    const top = s.kracht && s.kracht.actief ? P1_DUW : P1;
    return P0 + (top - P0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / PERIODE));
  }
  /** Midden van het bonusgat op tijd t (s). */
  const gat = t => W / 2 + (W / 2 - GAT_W) * Math.sin(2 * Math.PI * t / GAT_PERIODE);
  const muurAan = s => !!(s.kracht && s.kracht.muur > s.t);

  // ------------------------------------------------------------------ begin
  /** Een volle tafel om mee te beginnen (zoals in de hal: er ligt al van alles, er hangt al wat over de rand). */
  function nieuw(nu, zaad) {
    nu = nu || Date.now();
    const r = rng(zaad || (nu % 2147483647));
    const s = { v: 1, munten: START, regenT: nu, veld: [], t: 0, dag: dagVan(nu), kronenDag: 0, gewonnenDag: 0, teller: 0,
      kracht: { muur: 0, duw: 0, actief: false }, wacht: [], totaal: { gegooid: 0, munten: 0, weg: 0, kronen: 0 }, zaad: Math.floor(r() * 2147483646) + 1, fase: 0 };
    // rijen munten met een beetje rommel, vanaf de schuif tot vlak voor de rand
    for (let y = P1 + 16; y < L - 8; y += 21) {
      for (let x = 16; x < W - 10; x += 25) {
        if (r() < 0.86) s.veld.push({ x: x + (r() - .5) * 8, y: y + (r() - .5) * 8, k: 'm' });
      }
    }
    // twee kronen al halverwege, zodat je meteen iets ziet om voor te spelen
    for (const fx of [.35, .68]) { s.veld.push({ x: W * fx, y: L * .62, k: 'k', id: nieuwId(r) }); s.kronenDag++; }
    for (let i = 0; i < 40; i++) los(s);
    // wat bij het rechtleggen al over een rand kwam, ligt niet op tafel
    s.veld = s.veld.filter(c => c.y <= L && c.x >= R[c.k] && c.x <= W - R[c.k]);
    return s;
  }

  // ------------------------------------------------------------------ speelmunten erbij (tijd) en nieuwe dag
  function bij(s, nu) {
    nu = nu || Date.now();
    const d = dagVan(nu);
    if (d !== s.dag) { s.dag = d; s.kronenDag = 0; s.gewonnenDag = 0; }
    if (s.munten >= START) { s.regenT = nu; return 0; }
    const n = Math.min(START - s.munten, Math.floor((nu - s.regenT) / REGEN_MS));
    if (n > 0) { s.munten += n; s.regenT += n * REGEN_MS; }
    if (s.munten >= START) s.regenT = nu;
    return n;
  }
  /** Over hoeveel ms de volgende gratis munt komt (0 = je hebt er genoeg). */
  const volgende = (s, nu) => s.munten >= START ? 0 : Math.max(0, REGEN_MS - ((nu || Date.now()) - s.regenT));

  // ------------------------------------------------------------------ gooien
  /** Gooi een munt op plek x (0..W). Geeft { ok, bonus } of { ok: false } als je geen munten hebt. */
  function gooi(s, x) {
    if (s.munten < 1) return { ok: false };
    const r = rng(s.zaad); s.zaad = Math.floor(r() * 2147483646) + 1;
    x = Math.max(R.m, Math.min(W - R.m, +x || W / 2));
    s.munten--; s.totaal.gegooid++; s.teller++;
    s.wacht.push({ x, k: 'm', op: s.t + VAL_TIJD });
    const uit = { ok: true, bonus: null, kroon: false };
    // door het bonusgat?
    if (Math.abs(x - gat(s.t)) < GAT_W / 2) {
      let w = r() * BONUS.reduce((a, b) => a + b[1], 0), soort = BONUS[0][0];
      for (const [k, g] of BONUS) { if ((w -= g) < 0) { soort = k; break; } }
      if (soort === 'kroon' && s.kronenDag >= KROON_MAX_DAG) soort = 'regen';
      uit.bonus = soort;
      if (soort === 'kroon') kroonErbij(s, r, 0.5);
      if (soort === 'regen') for (let i = 0; i < 6; i++) s.wacht.push({ x: 20 + r() * (W - 40), k: 'm', op: s.t + 0.4 + i * 0.12, gratis: 1 });
      if (soort === 'muur') s.kracht.muur = Math.min(s.t + 60, Math.max(s.kracht.muur, s.t) + 30);
      if (soort === 'duw') s.kracht.duw += 6;
    }
    // elke KROON_ELKE munten een kroon
    if (s.teller >= KROON_ELKE && s.kronenDag < KROON_MAX_DAG) { s.teller = 0; kroonErbij(s, r, 0.9); uit.kroon = true; }
    return uit;
  }
  function kroonErbij(s, r, na) {
    if (s.kronenDag >= KROON_MAX_DAG) return false;
    s.kronenDag++;
    s.wacht.push({ x: 40 + r() * (W - 80), k: 'k', op: s.t + na, id: nieuwId(r) });
    return true;
  }

  // ------------------------------------------------------------------ natuurkunde
  // raster om alleen buren te bekijken (vast, wordt elke keer hergebruikt)
  const CEL = 34, KOL = Math.ceil(W / CEL) + 4, RIJ = Math.ceil(L / CEL) + 3;
  const CELLEN = Array.from({ length: KOL * RIJ }, () => []);
  /** Overlap oplossen: de schuif is onwrikbaar, munten duwen elkaar weg (kronen zijn zwaarder). */
  function los(s) {
    const p = schuif(s, s.t), muur = muurAan(s), v = s.veld, n = v.length;
    const vast = c => c.y - R[c.k] <= p + 0.01;
    for (const l of CELLEN) l.length = 0;
    const cel = c => { const cx = Math.max(0, Math.min(KOL - 1, Math.floor(c.x / CEL) + 2)), cy = Math.max(0, Math.min(RIJ - 1, Math.floor(c.y / CEL) + 1)); return cy * KOL + cx; };
    for (let i = 0; i < n; i++) CELLEN[cel(v[i])].push(i);
    for (let i = 0; i < n; i++) {
      const a = v[i], k0 = cel(a), cx = k0 % KOL, cy = (k0 / KOL) | 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const x2 = cx + dx, y2 = cy + dy;
        if (x2 < 0 || y2 < 0 || x2 >= KOL || y2 >= RIJ) continue;
        const l = CELLEN[y2 * KOL + x2]; if (!l.length) continue;
        for (const j of l) {
          if (j <= i) continue;
          const b = v[j], ex = b.x - a.x, ey = b.y - a.y, min = R[a.k] + R[b.k], d2 = ex * ex + ey * ey;
          if (d2 >= min * min) continue;
          let d = Math.sqrt(d2), nx, ny;
          if (d < 1e-6) { nx = 0; ny = 1; d = 0; } else { nx = ex / d; ny = ey / d; }
          const over = min - d;
          const va = vast(a), vb = vast(b);
          let wa = MASSA[b.k] / (MASSA[a.k] + MASSA[b.k]), wb = 1 - wa;
          if (va && !vb) { wa = 0; wb = 1; } else if (vb && !va) { wa = 1; wb = 0; }
          a.x -= nx * over * wa; a.y -= ny * over * wa;
          b.x += nx * over * wb; b.y += ny * over * wb;
        }
      }
    }
    // schuif en muren
    for (const c of v) {
      const r = R[c.k];
      if (c.y < p + r) c.y = p + r;
      const dicht = muur || c.y < L - GAT_LANG;
      if (dicht) { if (c.x < r) c.x = r; if (c.x > W - r) c.x = W - r; }
    }
  }

  /** Tijd laten lopen (dt in s). Geeft gebeurtenissen: [{ e: 'win'|'weg'|'land', k, id, x }]. */
  function stap(s, dt) {
    const uit = [];
    let rest = Math.min(0.25, Math.max(0, dt));
    while (rest > 1e-9) {
      const h = Math.min(1 / 60, rest); rest -= h;
      s.t += h;
      // grote duw: alleen per hele slag aan of uit (op het moment dat de schuif helemaal achterin staat)
      const fase = Math.floor(s.t / PERIODE);
      if (fase !== s.fase) { s.fase = fase; s.kracht.actief = s.kracht.duw > 0; if (s.kracht.actief) s.kracht.duw--; }
      const pNa = schuif(s, s.t);
      // vallende munten komen neer vlak voor de schuif
      for (let i = s.wacht.length - 1; i >= 0; i--) {
        const w = s.wacht[i];
        if (w.op > s.t) continue;
        s.wacht.splice(i, 1);
        const c = { x: w.x, y: pNa + R[w.k] + 1 + ((s.t * 997) % 5), k: w.k };
        if (w.id) c.id = w.id;
        s.veld.push(c);
        uit.push({ e: 'land', k: w.k, x: c.x });
      }
      const voor = s.veld.map(c => c.y);
      los(s); los(s); los(s);
      // waaieren: wat in het open stuk vooruit geduwd wordt, schuift ook iets naar de dichtstbijzijnde zijkant
      // en elke geduwde munt wiebelt een heel klein beetje opzij (anders schuiven ze als rails in rechte rijen)
      const muur = muurAan(s);
      for (let i = 0; i < s.veld.length; i++) {
        const c = s.veld[i], dy = c.y - (voor[i] == null ? c.y : voor[i]);
        if (dy <= 0.01) continue;
        c.x += (((i * 7919 + s.fase * 31 + Math.floor(s.t * 60)) % 17) / 8 - 1) * dy * 0.35;
        if (!muur && c.y > L - GAT_LANG) c.x += (c.x < W / 2 ? -1 : 1) * dy * SPREID * (0.3 + 0.7 * Math.abs(c.x - W / 2) / (W / 2));
      }
      // eraf gevallen?
      for (let i = s.veld.length - 1; i >= 0; i--) {
        const c = s.veld[i], r = R[c.k];
        if (c.y > L + r * 0.15) {
          s.veld.splice(i, 1);
          if (c.k === 'k') { s.totaal.kronen++; s.gewonnenDag++; } else { s.munten++; s.totaal.munten++; }
          uit.push({ e: 'win', k: c.k, id: c.id, x: c.x });
        } else if (c.x < -r * 0.2 || c.x > W + r * 0.2) {
          s.veld.splice(i, 1);
          if (c.k === 'm') s.totaal.weg++;
          // een kroon die over de zijkant valt komt terug achterin (een kroon ben je nooit kwijt)
          if (c.k === 'k') s.wacht.push({ x: W / 2, k: 'k', op: s.t + 1, id: c.id });
          uit.push({ e: 'weg', k: c.k, x: c.x });
        }
      }
    }
    return uit;
  }

  // ------------------------------------------------------------------ bewaren
  /** Klein en zonder onzinnige getallen, voor localStorage. */
  function bewaar(s) {
    return { v: 1, munten: s.munten, regenT: s.regenT, t: Math.round(s.t * 1000) / 1000, dag: s.dag, kronenDag: s.kronenDag, gewonnenDag: s.gewonnenDag, teller: s.teller,
      kracht: { muur: Math.round(s.kracht.muur * 10) / 10, duw: s.kracht.duw, actief: !!s.kracht.actief }, totaal: s.totaal, zaad: s.zaad, fase: s.fase,
      wacht: s.wacht.map(w => Object.assign({}, w, { x: Math.round(w.x * 10) / 10, op: Math.round(w.op * 100) / 100 })),
      veld: s.veld.map(c => c.id ? [Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10, c.k, c.id] : [Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10, c.k]) };
  }
  /** Terug uit localStorage; alles wat niet klopt wordt een nieuwe tafel. */
  function laad(o, nu) {
    nu = nu || Date.now();
    try {
      if (!o || o.v !== 1 || !Array.isArray(o.veld)) return nieuw(nu);
      const num = (x, d) => Number.isFinite(+x) ? +x : d;
      const s = { v: 1, munten: Math.max(0, num(o.munten, START) | 0), regenT: num(o.regenT, nu), t: num(o.t, 0), dag: String(o.dag || dagVan(nu)), kronenDag: num(o.kronenDag, 0) | 0,
        gewonnenDag: num(o.gewonnenDag, 0) | 0, teller: num(o.teller, 0) | 0, kracht: { muur: num(o.kracht && o.kracht.muur, 0), duw: num(o.kracht && o.kracht.duw, 0) | 0, actief: !!(o.kracht && o.kracht.actief) },
        totaal: Object.assign({ gegooid: 0, munten: 0, weg: 0, kronen: 0 }, o.totaal || {}), zaad: num(o.zaad, 7) | 0 || 7, fase: num(o.fase, 0) | 0,
        wacht: (Array.isArray(o.wacht) ? o.wacht : []).filter(w => w && (w.k === 'm' || w.k === 'k')).slice(0, 60).map(w => ({ x: num(w.x, W / 2), k: w.k, op: num(w.op, 0), id: w.k === 'k' ? String(w.id || '') : undefined, gratis: w.gratis })),
        veld: o.veld.filter(c => Array.isArray(c) && (c[2] === 'm' || c[2] === 'k')).slice(0, 400).map(c => { const x = { x: num(c[0], W / 2), y: num(c[1], L / 2), k: c[2] }; if (c[2] === 'k') x.id = String(c[3] || ''); return x; }) };
      // kronen zonder geldig id krijgen er een (anders tellen ze niet als kasteelpunt)
      const r = rng(s.zaad);
      for (const c of s.veld.concat(s.wacht)) if (c.k === 'k' && !/^[a-z0-9]{8}$/.test(c.id || '')) c.id = nieuwId(r);
      for (const w of s.wacht) if (w.k !== 'k') delete w.id;
      return s;
    } catch (e) { return nieuw(nu); }
  }

  const api = { SPREID, W, L, R, P0, P1, P1_DUW, PERIODE, GAT_LANG, GAT_W, START, REGEN_MS, KROON_ELKE, KROON_MAX_DAG, VAL_TIJD, BONUS,
    rng, dagVan, schuif, gat, muurAan, nieuw, bij, volgende, gooi, stap, los, bewaar, laad };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.W2Schuiver = api;
})(typeof window !== 'undefined' ? window : globalThis);
