/* W2 Apps — Kroonschuiver: de motor zonder scherm, nu met echte 3D-natuurkunde (Rapier, natuur.js).
   Werkt ook in node voor de tests.

   Een muntenschuiver die je wél kunt winnen, gebouwd als een echte kermiskast:
   - Je gooit een munt bovenin een PINNENBORD. Hij valt rechtop tussen twee glasplaten, ketst van pin naar pin en
     komt onderin op de BOVENPLAAT terecht (de bovenkant van de schuif). Onderin het bord schuift het paarse
     BONUSGAT heen en weer: valt je munt erdoor, dan krijg je een bonus.
   - De schuif gaat heen en weer. Trekt hij terug, dan veegt de achterwand de munten van de bovenplaat naar beneden
     op de tafel; gaat hij naar voren, dan duwt zijn voorkant de munten op de tafel naar de rand.
   - Valt er iets over de VOORRAND, dan is het van jou: munten gaan terug in je bakje, FICHES zijn kasteelpunten
     voor Royal Lounge Castle (een fiche van 1, 2 of 5 punten). Over de zijkant (alleen het laatste stuk, waar geen
     muurtje is) = weg; een fiche die over de zijkant valt komt terug.
   - Speelmunten (niet de kasteelpunten): je begint met START; heb je minder, dan komt er elke REGEN_MS één bij.
   - Fiches: elke KROON_ELKE gegooide munten valt er een fiche van bovenaf tussen de munten, en het bonusgat geeft
     soms een fiche. Hooguit KROON_MAX_DAG punten per dag aan nieuwe fiches (wat er ligt blijft liggen). Zo levert
     zes minuten spelen ± 7 kasteelpunten op en blijft het kasteel in balans.
   - Tik tegen de kast (telefoon schudden): alles op tafel springt een klein beetje op. Te vaak = TILT: dan staat
     de kast even stil.

   Eenheden: centimeters, seconden. x = links/rechts (0 = midden), y = omhoog (0 = tafel), z = naar voren
   (de voorrand ligt op z = L). window.W2Schuiver (browser) / module.exports (node). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ maten van de kast (cm)
  const W = 32, HW = W / 2, L = 44;              // tafel: breed, lang (voorrand op z = L)
  const R = { m: 1.3, f: 1.65 };                 // straal munt / fiche
  const H = { m: 0.3, f: 0.55 };                 // dikte munt / fiche
  const MASSA = { m: 1, f: 2.6 };                // een fiche is flink zwaarder
  const PH = 3;                                  // hoogte van de schuif (de bovenplaat ligt op y = PH)
  const PD = 34;                                 // diepte van de schuif
  const P0 = 6.5, P1 = 13.5, P1_DUW = 18;        // voorkant van de schuif: tussen P0 en P1 (grote duw: P1_DUW)
  const PERIODE = 3.4;                           // seconden heen en terug
  const WZ = 1.5;                                // voorkant van de achterwand (boven de schuif)
  const SLEUF = 0.75;                            // ruimte tussen de glasplaten van het pinnenbord
  const BORD_ONDER = 8, BORD_BOVEN = 28.5;         // pinnenbord: van onder tot boven (y)
  const PIN_R = 0.2;
  const GAT_LANG = 10;                           // laatste stuk van de zijkanten zonder muurtje
  const GAT_W = 3.4, GAT_PERIODE = 4.6, GAT_Y = 8.9;  // bonusgat onderin het bord
  const START = 40, REGEN_MS = 2 * 60000;
  const KROON_ELKE = 80, KROON_MAX_DAG = 50;     // fiche elke ... munten; hooguit zoveel punten per dag
  const FICHES = [[1, 70], [2, 22], [5, 8]];     // waarde en kans van een nieuwe fiche
  const BONUS = [['kroon', 6], ['regen', 4], ['muur', 55], ['duw', 35]];   // afgesteld dec 2026 (proef.js, 12 spelers): het gat wordt ± 1 op 10 keer geraakt
  const REGEN_N = 8;                            // muntenregen: zoveel gratis munten door het bord
  const STAP = 1 / 60;
  const MUNT_WRIJVING = +(root.__schuiverMunt || 0.22);   // munten op munten: glad, zo stapelen ze niet eindeloos
  const TAFEL_WRIJVING = +(root.__schuiverWrijving || 0.165);
  const TIK_RUST = 1.2, TILT_AANTAL = 3, TILT_BINNEN = 12, TILT_DUUR = 15;

  // pinnen: zes verspringende rijen; ook schuin tussen twee pinnen door past een munt altijd (anders blijft hij klem zitten).
  // Past er tussen een pin en de zijkant geen munt, dan staat die pin tegen de zijkant aan: zo ketst een munt
  // altijd naar binnen in plaats van klem te raken tussen pin en glas.
  const PINNEN = [];
  for (let rij = 0; rij < 6; rij++) pinRij(rij);
  function pinRij(rij) {
    const y = 10.6 + rij * 3, dx = 3.9, x0 = rij % 2 ? -HW + dx : -HW + dx / 2;
    for (let x = x0; x < HW - 0.8; x += dx) {
      const px = HW - Math.abs(x) < 2 * R.m + 0.6 ? Math.sign(x) * (HW - 0.35) : x;
      PINNEN.push([Math.round(px * 100) / 100, Math.round(y * 100) / 100]);
    }
  }

  // ------------------------------------------------------------------ natuurkunde laden
  let RA = root.W2Natuur || null;
  if (!RA && typeof require === 'function') { try { RA = require('./natuur.js'); } catch (e) { /* natuur.js ontbreekt (alleen in tests): zonder verder */ } }
  let klaarP = null;
  /** Eén keer wachten tot de natuurkunde geladen is (de rest werkt daarna gewoon synchroon). */
  function klaar() {
    if (!RA) RA = root.W2Natuur || null;
    if (!RA) return Promise.reject(new Error('natuur.js ontbreekt'));
    if (!klaarP) {
      // Rapier meldt een verouderde manier van laden op de console; die is hier precies wat we willen
      const w = console.warn; console.warn = () => {};
      klaarP = Promise.resolve(RA.init()).finally(() => { console.warn = w; });
    }
    return klaarP;
  }

  // ------------------------------------------------------------------ toeval (vast zaad voor de tests)
  function rng(zaad) {
    let a = (zaad >>> 0) || 1;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const nieuwId = r => Array.from({ length: 8 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(r() * 36)]).join('');
  const pad = n => String(n).padStart(2, '0');
  const dagVan = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const r3 = x => Math.round(x * 1000) / 1000;
  function trek(r, lijst) { let w = r() * lijst.reduce((a, b) => a + b[1], 0); for (const [k, g] of lijst) { if ((w -= g) < 0) return k; } return lijst[0][0]; }

  // ------------------------------------------------------------------ schuif en bonusgat
  /** Waar de voorkant van de schuif is (ts = klok van de schuif, die staat stil bij TILT). */
  function schuif(s, ts) {
    const top = s.kracht && s.kracht.actief ? P1_DUW : P1;
    return P0 + (top - P0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (ts == null ? s.ts : ts) / PERIODE));
  }
  /** Midden van het bonusgat (x) op tijd t. */
  const gat = t => (HW - GAT_W) * Math.sin(2 * Math.PI * t / GAT_PERIODE);
  const muurAan = s => !!(s.kracht && s.kracht.muur > s.t);
  const tiltAan = s => !!(s.tilt && s.tilt > s.t);

  // ------------------------------------------------------------------ de kast bouwen
  function bouwKast(s) {
    const wereld = new RA.World({ x: 0, y: -981, z: 0 });
    wereld.lengthUnit = 10;   // cm, maar met de rust-drempel van kleine dingen (anders vallen munten in slaap terwijl ze schuiven)
    wereld.timestep = STAP;
    wereld.numSolverIterations = 4;
    const vast = (x, y, z, hx, hy, hz, o) => {
      const d = RA.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction((o && o.wrijving) || 0.4).setRestitution((o && o.stuit) || 0.15);
      if (o && o.glad) d.setFrictionCombineRule(RA.CoefficientCombineRule.Min);
      return wereld.createCollider(d);
    };
    // tafel (gepolijst metaal, glad: zo schuift een volle tafel door als de schuif duwt) en de zijwanden (glas)
    vast(0, -1, (L - 34) / 2, HW, 1, (L + 34) / 2, { wrijving: TAFEL_WRIJVING, stuit: 0.12, glad: true });
    const dichtTot = L - GAT_LANG;
    for (const sx of [-1, 1]) vast(sx * (HW + 0.5), 15, (dichtTot - 34) / 2, 0.5, 16, (dichtTot + 34) / 2, { wrijving: 0.2 });
    // muurtjes (bonus) in het laatste stuk: alleen aan als de bonus loopt
    const muren = [-1, 1].map(sx => vast(sx * (HW + 0.5), 2, L - GAT_LANG / 2, 0.5, 2.5, GAT_LANG / 2, { wrijving: 0.2 }));
    // achterwand boven de schuif, van net boven de bovenplaat tot boven het bord
    vast(0, (PH + 0.04 + BORD_BOVEN + 2) / 2, WZ - 1, HW, (BORD_BOVEN + 2 - PH - 0.04) / 2, 1, { wrijving: 0.1 });
    // glas voor het pinnenbord (alleen het bordstuk; onderin is het open)
    vast(0, (BORD_ONDER + BORD_BOVEN + 3) / 2, WZ + SLEUF + 0.15, HW, (BORD_BOVEN + 3 - BORD_ONDER) / 2, 0.15, { wrijving: 0.1 });
    // pinnen (dwars door de sleuf)
    for (const [x, y] of PINNEN) {
      const d = RA.ColliderDesc.cylinder(SLEUF / 2 + 0.05, PIN_R).setTranslation(x, y, WZ + SLEUF / 2)
        .setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }).setRestitution(0.45).setFriction(0.15);
      wereld.createCollider(d);
    }
    // de schuif (bewogen, onwrikbaar)
    const schuifL = wereld.createRigidBody(RA.RigidBodyDesc.kinematicPositionBased().setTranslation(0, PH / 2 + 0.01, schuif(s) - PD / 2));
    wereld.createCollider(RA.ColliderDesc.cuboid(HW, PH / 2 - 0.01, PD / 2).setFriction(0.7).setFrictionCombineRule(RA.CoefficientCombineRule.Max).setRestitution(0.1), schuifL);
    s.wereld = wereld; s.schuifL = schuifL; s.muren = muren;
    for (const m of muren) m.setEnabled(muurAan(s));
    s.stukken = [];
  }

  /** Beginsnelheid en draaiing; in het bord blijft een munt netjes tussen de glasplaten (alleen draaien in het vlak van het bord). */
  function beginBeweging(b, o) {
    if (o.v) b.setLinvel(o.v, true);
    if (o.spin) b.setAngvel(o.spin, true);
    if (o.bord) { b.setEnabledRotations(false, false, true, true); b.setEnabledTranslations(true, true, false, true); b.setCanSleep?.(false); }
  }
  /** Een munt of fiche in de kast leggen. o = { k, w, id, x, y, z, q, v, spin, gooi } */
  function leg(s, o) {
    const k = o.k, desc = RA.RigidBodyDesc.dynamic().setTranslation(o.x, o.y, o.z).setCcdEnabled(!!o.snel)
      .setLinearDamping(0.05).setAngularDamping(0.25).setCanSleep(true);
    if (o.q) desc.setRotation(o.q);
    const b = s.wereld.createRigidBody(desc);
    const vol = Math.PI * R[k] * R[k] * H[k];
    s.wereld.createCollider(RA.ColliderDesc.cylinder(H[k] / 2, R[k]).setDensity(MASSA[k] / vol)
      .setFriction(k === 'f' ? 0.4 : MUNT_WRIJVING).setRestitution(k === 'f' ? 0.18 : 0.28), b);
    beginBeweging(b, o);
    const st = { k, w: k === 'f' ? (o.w || 1) : 0, id: o.id || '', b, gooi: !!o.gooi, snel: !!o.snel, bord: !!o.bord, vv: { x: 0, y: 0, z: 0 } };
    s.stukken.push(st);
    return st;
  }
  const rechtop = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };   // cilinder-as langs z: munt staat rechtop in het bord
  function kwart(r, kantel) {
    // willekeurige draaiing om de as, plus een beetje kantel
    const a = r() * Math.PI * 2, kx = (r() - .5) * kantel, kz = (r() - .5) * kantel;
    const c = Math.cos(a / 2), sn = Math.sin(a / 2);
    let q = { x: 0, y: sn, z: 0, w: c };
    const mul = (p, u) => ({ w: p.w * u.w - p.x * u.x - p.y * u.y - p.z * u.z, x: p.w * u.x + p.x * u.w + p.y * u.z - p.z * u.y, y: p.w * u.y - p.x * u.z + p.y * u.w + p.z * u.x, z: p.w * u.z + p.x * u.y - p.y * u.x + p.z * u.w });
    q = mul({ x: Math.sin(kx / 2), y: 0, z: 0, w: Math.cos(kx / 2) }, q);
    q = mul({ x: 0, y: 0, z: Math.sin(kz / 2), w: Math.cos(kz / 2) }, q);
    return q;
  }

  /** Iets uit de wachtrij de kast in: munten bovenin het bord, fiches van bovenaf boven de tafel. */
  function laatVallen(s, w, r) {
    if (w.k === 'f') {
      const p = schuif(s);
      return leg(s, { k: 'f', w: w.w, id: w.id, x: w.x, y: 13 + r() * 2, z: w.z != null ? w.z : p + 6 + r() * (L - 10 - p - 6), q: kwart(r, 1.6),
        v: { x: (r() - .5) * 20, y: -30, z: (r() - .5) * 20 }, spin: { x: (r() - .5) * 14, y: (r() - .5) * 10, z: (r() - .5) * 14 }, snel: true });
    }
    const x = Math.max(-HW + R.m + 0.1, Math.min(HW - R.m - 0.1, w.x + (r() - .5) * 0.3));
    return leg(s, { k: 'm', x, y: BORD_BOVEN - 1.2, z: WZ + SLEUF / 2, q: rechtop, v: { x: (r() - .5) * 10, y: -40, z: 0 }, spin: { x: 0, y: 0, z: (r() - .5) * 6 }, gooi: !w.gratis, snel: true, bord: true });
  }

  // ------------------------------------------------------------------ begin
  function leeg(nu, r) {
    return { v: 2, munten: START, regenT: nu, t: 0, ts: 0, dag: dagVan(nu), kronenDag: 0, gewonnenDag: 0, teller: 0,
      kracht: { muur: 0, duw: 0, actief: false }, wacht: [], totaal: { gegooid: 0, munten: 0, weg: 0, kronen: 0 },
      zaad: Math.floor(r() * 2147483646) + 1, fase: 0, tilt: 0, tikken: [], acc: 0 };
  }
  /** Laat de kast even tot rust komen zonder dat de tijd van het spel loopt (na bouwen of laden). */
  function rustig(s, sec) {
    s.schuifL.setNextKinematicTranslation({ x: 0, y: PH / 2 + 0.01, z: schuif(s) - PD / 2 });
    for (let i = 0; i < sec / STAP; i++) s.wereld.step();
    // wat daarbij over een rand ging telt niet
    s.stukken = s.stukken.filter(st => { const p = st.b.translation(); if (p.y > -1.5 && p.z < L + 1 && Math.abs(p.x) < HW + 1) return true; s.wereld.removeRigidBody(st.b); return false; });
  }

  /** De opgeslagen starttafel (starttafel.js), of null. */
  function startTafel() {
    if (root.W2SchuiverStart) return root.W2SchuiverStart;
    if (typeof require !== 'function') return null;
    try { return require('./starttafel.js'); } catch (e) { return null; }
  }
  /** Starttafel: per stuk 8 getallen (soort, plek ×1000, draaiing ×10000). */
  function legStartTafel(s, start) {
    const n = start.split(',').map(Number);
    for (let i = 0; i + 7 < n.length; i += 8) {
      const q = { x: n[i + 4] / 1e4, y: n[i + 5] / 1e4, z: n[i + 6] / 1e4, w: n[i + 7] / 1e4 }, l = Math.hypot(q.x, q.y, q.z, q.w) || 1;
      leg(s, { k: n[i] ? 'f' : 'm', x: n[i + 1] / 1e3, y: n[i + 2] / 1e3, z: n[i + 3] / 1e3, q: { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l } });
    }
  }
  /** Zonder starttafel: een dichte laag (in een honingraat, zoals munten vanzelf gaan liggen) met wat rommel,
      en hier en daar een tweede munt erbovenop; tot over de voorrand, zodat er al wat over de rand hangt. */
  function legVolleTafel(s, r) {
    let rij = 0;
    for (let z = P0 + 1.45; z < L - 0.2; z += 2.36, rij++) {
      for (let x = -HW + 1.4 + (rij % 2) * 1.36; x < HW - 1.3; x += 2.72) {
        if (r() < 0.04) continue;
        const px = x + (r() - .5) * 0.06, pz = z + (r() - .5) * 0.06;
        leg(s, { k: 'm', x: px, y: H.m / 2 + 0.005, z: pz, q: kwart(r, 0.02) });
        if (r() < 0.16) leg(s, { k: 'm', x: px + (r() - .5) * 1.4, y: H.m * 1.5 + 0.02, z: pz + (r() - .5) * 1.4, q: kwart(r, 0.04) });
      }
    }
    for (let z = WZ + 1.45; z < P0 - 1.2; z += 2.7) for (let x = -HW + 1.6; x < HW - 1.3; x += 2.8) if (r() < 0.8) leg(s, { k: 'm', x: x + (r() - .5) * .4, y: PH + H.m / 2 + 0.02, z, q: kwart(r, 0.05) });
  }
  /** Een volle tafel om mee te beginnen (zoals in de hal: er ligt al van alles, er hangt al wat over de rand).
      Normaal uit starttafel.js: een tafel die al een tijdje gespeeld is (vol en in balans, gemaakt met
      tools/schuiver-3d/starttafel.js). Zonder dat bestand: een dichte laag munten. */
  function nieuw(nu, zaad, zelf) {
    nu = nu || Date.now();
    const r = rng(zaad || (nu % 2147483647));
    const s = leeg(nu, r);
    bouwKast(s);
    const start = zelf ? null : startTafel();
    if (start && typeof start === 'string') legStartTafel(s, start);
    else legVolleTafel(s, r);
    // twee fiches van 1 punt al halverwege, zodat je meteen iets ziet om voor te spelen
    if (!zelf) for (const fx of [-0.28, 0.3]) { leg(s, { k: 'f', w: 1, id: nieuwId(r), x: W * fx, y: 2.2, z: L * .64, q: kwart(r, 0.1) }); s.kronenDag++; }
    rustig(s, 1.5);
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

  // ------------------------------------------------------------------ gooien en fiches
  /** Gooi een munt bovenin het bord op plek x (-HW..HW). Geeft { ok, fiche } of { ok: false, tilt? }. */
  function gooi(s, x) {
    if (tiltAan(s)) return { ok: false, tilt: true };
    if (s.munten < 1) return { ok: false };
    x = Math.max(-HW + R.m, Math.min(HW - R.m, Number.isFinite(+x) ? +x : 0));
    s.munten--; s.totaal.gegooid++; s.teller++;
    s.wacht.push({ x, k: 'm', op: s.t });
    const uit = { ok: true, fiche: 0 };
    if (s.teller >= KROON_ELKE && s.kronenDag < KROON_MAX_DAG) {
      s.teller = 0;
      const r = rng(s.zaad); s.zaad = Math.floor(r() * 2147483646) + 1;
      uit.fiche = ficheErbij(s, r, 0.9);
    }
    return uit;
  }
  /** Nieuwe fiche (van bovenaf op de tafel). Geeft de waarde, of 0 als het dagmaximum op is. */
  function ficheErbij(s, r, na) {
    const over = KROON_MAX_DAG - s.kronenDag;
    if (over < 1) return 0;
    let w = trek(r, FICHES);
    while (w > over) w = w === 5 ? 2 : 1;
    s.kronenDag += w;
    s.wacht.push({ x: -HW + 4 + r() * (W - 8), k: 'f', w, op: s.t + na, id: nieuwId(r) });
    return w;
  }
  function bonus(s, r) {
    let soort = trek(r, BONUS);
    if (soort === 'kroon' && s.kronenDag >= KROON_MAX_DAG) soort = 'regen';
    let w = 0;
    if (soort === 'kroon') w = ficheErbij(s, r, 0.6);
    if (soort === 'regen') for (let i = 0; i < REGEN_N; i++) s.wacht.push({ x: -HW + 2 + r() * (W - 4), k: 'm', op: s.t + 0.3 + i * 0.16, gratis: 1 });
    if (soort === 'muur') s.kracht.muur = Math.min(s.t + 60, Math.max(s.kracht.muur, s.t) + 30);
    if (soort === 'duw') s.kracht.duw += 6;
    return { soort, w };
  }

  // ------------------------------------------------------------------ tik tegen de kast
  /** Telefoon geschud: alles op tafel springt een beetje op. Te vaak achter elkaar = TILT (kast staat even stil). */
  function tik(s, sterk) {
    if (tiltAan(s)) return { ok: false, tilt: true };
    const laatst = s.tikken.length ? s.tikken[s.tikken.length - 1] : -99;
    if (s.t - laatst < TIK_RUST) return { ok: false };
    s.tikken = s.tikken.filter(t => s.t - t < TILT_BINNEN).concat([s.t]);
    const r = rng(s.zaad); s.zaad = Math.floor(r() * 2147483646) + 1;
    const f = Math.max(0.4, Math.min(1, +sterk || 0.7));
    for (const st of s.stukken) {
      const p = st.b.translation();
      if (p.y > PH + 2.5) continue;                 // in het bord: daar doet het niets
      const m = st.b.mass();
      st.b.applyImpulse({ x: (r() - .5) * 14 * f * m, y: (14 + r() * 14) * f * m, z: (r() - .35) * 10 * f * m }, true);
      st.b.applyTorqueImpulse({ x: (r() - .5) * 0.8 * f * m, y: 0, z: (r() - .5) * 0.8 * f * m }, true);
    }
    const tilt = s.tikken.length >= TILT_AANTAL;
    if (tilt) { s.tilt = s.t + TILT_DUUR; s.tikken = []; }
    return { ok: true, tilt };
  }

  // ------------------------------------------------------------------ tijd laten lopen
  /** dt in s. Geeft gebeurtenissen: [{ e: 'win'|'weg'|'land'|'bots'|'bonus', k, id, w, x, kracht, vilt, soort }]. */
  function stap(s, dt) {
    const uit = [];
    s.acc = Math.min(0.12, (s.acc || 0) + Math.max(0, Math.min(0.25, +dt || 0)));
    while (s.acc >= STAP - 1e-9) eenStap(s, uit);
    return uit;
  }

  /** Grote duw: alleen per hele slag aan of uit (op het moment dat de schuif helemaal achterin staat). */
  function grooteDuw(s) {
    const fase = Math.floor(s.ts / PERIODE);
    if (fase === s.fase) return;
    s.fase = fase; s.kracht.actief = s.kracht.duw > 0;
    if (s.kracht.actief) s.kracht.duw--;
  }
  /** Eén vaste natuurkundestap van STAP seconden; gebeurtenissen gaan in uit. */
  function eenStap(s, uit) {
    s.acc -= STAP;
    s.t += STAP;
    if (!tiltAan(s)) s.ts += STAP;
    grooteDuw(s);
    s.schuifL.setNextKinematicTranslation({ x: 0, y: PH / 2 + 0.01, z: schuif(s) - PD / 2 });
    const muur = muurAan(s);
    if (s.muren[0].isEnabled() !== muur) for (const m of s.muren) m.setEnabled(muur);
    // wat klaar staat de kast in
    if (s.wacht.some(w => w.op <= s.t)) {
      const r = rng(s.zaad); s.zaad = Math.floor(r() * 2147483646) + 1;
      s.wacht = s.wacht.filter(w => { if (w.op > s.t) return true; laatVallen(s, w, r); return false; });
    }
    const gatX = gat(s.t);
    for (const st of s.stukken) { const v = st.b.linvel(); st.vv.x = v.x; st.vv.y = v.y; st.vv.z = v.z; st.vy0 = st.b.translation().y; }
    s.wereld.step();
    // na de stap: bonusgat, botsingen (voor het geluid), eraf gevallen
    let bots = [];
    for (let i = s.stukken.length - 1; i >= 0; i--) naStap(s, i, gatX, uit, bots);
    if (bots.length > 6) bots = bots.sort((a, b) => b.kracht - a.kracht).slice(0, 6);
    for (const b of bots) uit.push(b);
  }

  /** Na de stap voor stuk i: bonusgat, losschudden, onder uit het bord, klem, botsing, eraf gevallen. */
  function naStap(s, i, gatX, uit, bots) {
    const st = s.stukken[i], p = st.b.translation();
    if (st.gooi) bonusGat(s, st, p, gatX, uit);
    if (st.bord) inHetBord(s, st, p);
    // klem tussen de schuif en een volle tafel: dan duwt de natuurkunde een munt soms ín de schuif (dat kan in
    // het echt niet). Zo'n munt komt weer boven op de bovenplaat, waar de achterwand hem straks terugveegt.
    if (!st.bord && inDeSchuif(s, p)) { uitDeSchuif(s, st, p); return; }
    // botsingen vangen voor snelle dingen (vallen door het bord, fiche van bovenaf) is duur: uit zodra hij ligt
    if (st.snel && p.y < PH + 1.2 && Math.abs(st.b.linvel().y) < 15) { st.snel = false; st.b.enableCcd(false); }
    if (!st.b.isSleeping()) botsing(st, p, bots);
    eraf(s, st, i, p, uit);
  }
  /** Een gegooide munt die door het bonusgat valt (net onder GAT_Y binnen het gat) geeft een bonus. */
  function bonusGat(s, st, p, gatX, uit) {
    if (st.vy0 >= GAT_Y && p.y < GAT_Y) {
      st.gooi = false;
      if (Math.abs(p.x - gatX) < GAT_W / 2) {
        const r = rng(s.zaad); s.zaad = Math.floor(r() * 2147483646) + 1;
        const b = bonus(s, r);
        uit.push({ e: 'bonus', soort: b.soort, w: b.w, x: p.x });
      }
    }
    if (st.gooi && p.y < BORD_ONDER - 1) st.gooi = false;
  }
  /** Ligt een munt in het bord stil (klem op een pin of op een andere munt), dan tikt de kast hem los; onderin het bord
      eruit: weer helemaal vrij, en een tikje naar voren zodat hij omvalt op de bovenplaat. */
  function inHetBord(s, st, p) {
    const v = st.b.linvel();
    st.stil = Math.hypot(v.x, v.y) < 3 ? (st.stil || 0) + STAP : 0;
    if (st.stil > 1.2) { st.stil = 0; st.b.setLinvel({ x: (p.x > 0 ? -1 : 1) * 14, y: 8, z: 0 }, true); }
    if (p.y < BORD_ONDER - R.m - 0.1) {
      st.bord = false;
      st.b.setEnabledRotations(true, true, true, true); st.b.setEnabledTranslations(true, true, true, true); st.b.setCanSleep?.(true);
      const w = st.b.angvel();
      st.b.setAngvel({ x: 2.5 + ((s.totaal.gegooid * 7) % 5) * 0.6, y: w.y, z: w.z }, true);
    }
  }
  const inDeSchuif = (s, p) => p.y < PH - 0.8 && p.z < schuif(s) - 0.4 && Math.abs(p.x) < HW + 0.5 && p.y > -1;
  function uitDeSchuif(s, st, p) {
    st.b.setTranslation({ x: Math.max(-HW + R[st.k], Math.min(HW - R[st.k], p.x)), y: PH + H[st.k] / 2 + 0.9, z: WZ + R[st.k] + 0.3 + ((s.onder || 0) * 2.3) % Math.max(0.1, schuif(s) - WZ - 2 * R[st.k] - 0.6) }, true);
    st.b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); st.b.setLinvel({ x: 0, y: 0, z: 0 }, true); st.b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    s.onder = (s.onder || 0) + 1;
  }
  /** Een flinke snelheidsverandering = een botsing (voor het geluid). */
  function botsing(st, p, bots) {
    const v = st.b.linvel(), dv = Math.hypot(v.x - st.vv.x, v.y - st.vv.y, v.z - st.vv.z);
    if (dv > 22) bots.push({ e: 'bots', k: st.k, kracht: dv * MASSA[st.k], vilt: p.y < 0.9 && p.z > P0, pin: p.y > BORD_ONDER - 0.5, x: p.x });
  }

  /** Is een stuk van de tafel: gewonnen, kwijt, of (kan niet) terug in je bakje. */
  function eraf(s, st, i, p, uit) {
    if (p.y < -4) {
      s.wereld.removeRigidBody(st.b);
      s.stukken.splice(i, 1);
      if (p.z > L - 0.5) {
        if (st.k === 'f') { s.totaal.kronen += st.w; s.gewonnenDag += st.w; } else { s.munten++; s.totaal.munten++; }
        uit.push({ e: 'win', k: st.k, id: st.id, w: st.w, x: p.x });
      } else {
        if (st.k === 'm') s.totaal.weg++;
        // een fiche die over de zijkant valt komt terug (een fiche ben je nooit kwijt)
        if (st.k === 'f') s.wacht.push({ x: 0, z: L * 0.55, k: 'f', w: st.w, op: s.t + 1, id: st.id });
        uit.push({ e: 'weg', k: st.k, id: st.id, w: st.w, x: p.x });
      }
    } else if (p.y > BORD_BOVEN + 6 || p.z < WZ - 3 || !Number.isFinite(p.y)) {
      // zou niet moeten kunnen; dan gewoon terug in je bakje
      s.wereld.removeRigidBody(st.b); s.stukken.splice(i, 1);
      if (st.k === 'm') s.munten++; else s.wacht.push({ x: 0, k: 'f', w: st.w, op: s.t + 1, id: st.id });
    }
  }

  // ------------------------------------------------------------------ bewaren
  /** Klein en zonder onzinnige getallen, voor localStorage. */
  function bewaar(s) {
    return { v: 2, munten: s.munten, regenT: s.regenT, t: r3(s.t), ts: r3(s.ts), dag: s.dag, kronenDag: s.kronenDag, gewonnenDag: s.gewonnenDag, teller: s.teller,
      kracht: { muur: Math.round(s.kracht.muur * 10) / 10, duw: s.kracht.duw, actief: !!s.kracht.actief }, totaal: s.totaal, zaad: s.zaad, fase: s.fase,
      tilt: Math.round((s.tilt || 0) * 10) / 10,
      wacht: s.wacht.map(w => { const o = { k: w.k, x: Math.round(w.x * 100) / 100, op: Math.round(w.op * 100) / 100 }; if (w.k === 'f') { o.w = w.w; o.id = w.id; if (w.z != null) o.z = w.z; } if (w.gratis) o.gratis = 1; return o; }),
      veld: s.stukken.map(st => {
        const p = st.b.translation(), q = st.b.rotation();
        const a = [st.k, r3(p.x), r3(p.y), r3(p.z), r3(q.x), r3(q.y), r3(q.z), r3(q.w)];
        if (st.k === 'f') a.push(st.w, st.id);
        return a;
      }) };
  }
  /** Terug uit localStorage; alles wat niet klopt wordt een nieuwe tafel. Een tafel uit de oude (platte)
      Kroonschuiver wordt omgezet: dezelfde munten en kronen op dezelfde plek, kronen worden fiches van 1 punt. */
  function laad(o, nu) {
    nu = nu || Date.now();
    try {
      if (!geldigeStand(o)) return nieuw(nu);
      const r0 = rng(getal(o.zaad, 7) | 0 || 7);
      const s = leeg(nu, r0);
      Object.assign(s, laadTellers(o, nu));
      s.ts = getal(o.ts, s.t);
      const okId = id => /^[a-z0-9]{8}$/.test(id || '') ? id : nieuwId(r0);
      s.wacht = (Array.isArray(o.wacht) ? o.wacht : []).filter(w => w && (w.k === 'm' || w.k === 'k' || w.k === 'f')).slice(0, 60).map(w => laadWacht(o, w, okId));
      bouwKast(s);
      laadVeld(s, o, okId);
      return s;
    } catch (e) { return nieuw(nu); }
  }
  const geldigeStand = o => !!o && (o.v === 1 || o.v === 2) && Array.isArray(o.veld);
  /** Alle bewaarde stukken terug op tafel, en even tot rust laten komen. */
  function laadVeld(s, o, okId) {
    let veld = o.veld.filter(c => Array.isArray(c)).slice(0, 450);
    if (o.v === 1) veld = oudVeld(s, veld);
    for (const c of veld) if (c[0] === 'm' || c[0] === 'f') leg(s, laadStuk(c, okId));
    rustig(s, o.v === 1 ? 2 : 0.6);
  }
  const getal = (x, d) => Number.isFinite(+x) ? +x : d;
  const telGetal = (x, d) => Math.max(0, getal(x, d) | 0);
  /** Munten, tijden, tellers en de krachten uit een bewaarde stand (wat niet klopt: de beginwaarde). */
  function laadTellers(o, nu) {
    const kr = o.kracht || {};
    return { munten: telGetal(o.munten, START), regenT: getal(o.regenT, nu), t: getal(o.t, 0), dag: String(o.dag || dagVan(nu)),
      kronenDag: telGetal(o.kronenDag, 0), gewonnenDag: telGetal(o.gewonnenDag, 0), teller: telGetal(o.teller, 0),
      kracht: { muur: getal(kr.muur, 0), duw: telGetal(kr.duw, 0), actief: !!kr.actief },
      totaal: Object.assign({ gegooid: 0, munten: 0, weg: 0, kronen: 0 }, o.totaal || {}), zaad: getal(o.zaad, 7) | 0 || 7, fase: getal(o.fase, 0) | 0, tilt: getal(o.tilt, 0) };
  }
  const ficheWaarde = w => ([1, 2, 5].includes(+w) ? +w : 1);
  /** Eén ding uit de wachtrij, gecontroleerd (oude tafel: andere maten). */
  function laadWacht(o, w, okId) {
    const x = o.v === 1 ? (getal(w.x, 160) - 160) / 10 : getal(w.x, 0);
    const n = { k: w.k === 'm' ? 'm' : 'f', x: Math.max(-HW + 2, Math.min(HW - 2, x)), op: getal(w.op, 0) };
    if (n.k === 'f') { n.w = ficheWaarde(w.w); n.id = okId(String(w.id || '')); if (w.z != null) n.z = Math.max(P1, Math.min(L - 6, getal(w.z, L / 2))); }
    if (w.gratis) n.gratis = 1;
    return n;
  }
  /** Oude tafel: 320 × 440 eenheden, munt r 13 → 32 × 44 cm; alles plat op tafel (of op de bovenplaat). */
  function oudVeld(s, veld) {
    const p = schuif(s);
    return veld.filter(c => c[2] === 'm' || c[2] === 'k').map((c, i) => {
      const k = c[2] === 'k' ? 'f' : 'm', x = Math.max(-HW + R[k], Math.min(HW - R[k], (getal(c[0], 160) - 160) / 10));
      const z = Math.max(p + R[k] + 0.1, Math.min(L - 0.2, getal(c[1], 220) / 10));
      const a = [k, x, H[k] / 2 + 0.02 + (i % 3 === 2 ? H.m : 0), z, 0, 0, 0, 1];
      if (k === 'f') a.push(1, String(c[3] || ''));
      return a;
    });
  }
  /** Eén bewaard stuk terug naar wat leg() wil (binnen de kast; een munt in de sleuf staat weer rechtop in het bord). */
  function laadStuk(c, okId) {
    const v = c.slice(1, 8).map(x => getal(x, 0));
    let q = { x: v[3], y: v[4], z: v[5], w: v[6] };
    const n = Math.hypot(q.x, q.y, q.z, q.w);
    q = n > 0.5 ? { x: q.x / n, y: q.y / n, z: q.z / n, w: q.w / n } : { x: 0, y: 0, z: 0, w: 1 };
    const x = Math.max(-HW - 2, Math.min(HW + 2, v[0])), y = Math.max(0, Math.min(BORD_BOVEN, v[1])), z = Math.max(WZ, Math.min(L + 1, v[2]));
    const o2 = { k: c[0], x, y, z, q };
    if (c[0] === 'm' && y > BORD_ONDER - R.m && z < WZ + SLEUF + 0.2) { o2.bord = true; o2.z = WZ + SLEUF / 2; o2.q = rechtop; }
    if (c[0] === 'f') { o2.w = ficheWaarde(c[8]); o2.id = okId(String(c[9] || '')); }
    return o2;
  }

  /** Een gewonnen fiche als kasteelpunten: één sleutel per punt (elk telt één keer, ook als je hem twee keer meldt). */
  const kroonSleutels = (id, w) => id ? Array.from({ length: [1, 2, 5].includes(+w) ? +w : 1 }, (_, i) => i ? id + ':' + i : id) : [];

  /** Voor het beeld: plek en draaiing van alles in de kast (zonder iets te kopiëren). */
  function elk(s, f) { for (const st of s.stukken) f(st, st.b.translation(), st.b.rotation()); }

  const api = { W, HW, L, R, H, MASSA, PH, PD, P0, P1, P1_DUW, PERIODE, WZ, SLEUF, BORD_ONDER, BORD_BOVEN, PIN_R, PINNEN, GAT_LANG, GAT_W, GAT_Y, GAT_PERIODE,
    START, REGEN_MS, KROON_ELKE, KROON_MAX_DAG, FICHES, BONUS, STAP, TILT_AANTAL, TILT_BINNEN, TILT_DUUR,
    klaar, rng, dagVan, schuif, gat, muurAan, tiltAan, nieuw, bij, volgende, gooi, bonus, tik, stap, bewaar, laad, elk, kroonSleutels };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.W2Schuiver = api;
})(typeof window !== 'undefined' ? window : globalThis);
