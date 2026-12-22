/* Legioen — een Romeinse veldtocht als kaartspel tegen de computer (eigen spel).
   Je bent een centurio met een stapel kaarten. Trek door drie gebieden (Gallië, Germanië, Rome), kies je route,
   vecht met je kaarten, verbeter je stapel en versla aan het eind van elk gebied de aanvoerder.
   Alles zonder scherm (ook te testen in node). De stand is gewone JSON, zodat hij bewaard kan worden. */
(function (root) {
  'use strict';
  // ------------------------------------------------------------------ toeval met bewaarbare stand
  function r(S) { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const kies = (S, a) => a[Math.floor(r(S) * a.length)];
  const schud = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ------------------------------------------------------------------ kaarten
  // k: kosten, s: soort (aanval/verdediging/kunde/kracht), z: zeldzaam 0 gewoon 1 bijzonder 2 zeldzaam
  // effect-velden: dmg, keer, alle, blok, trek, kracht, kwets, zwak, energie, heal, doorns, perBeurtBlok, perBeurtKracht, schild (dmg = je blok), goud, uitput
  const KAARTEN = {
    stoot: { naam: 'Gladiusstoot', k: 1, s: 'aanval', z: -1, dmg: 6, plus: { dmg: 9 } },
    scutum: { naam: 'Scutum', k: 1, s: 'verdediging', z: -1, blok: 5, plus: { blok: 8 } },
    pilum: { naam: 'Pilumworp', k: 2, s: 'aanval', z: -1, dmg: 9, kwets: 2, plus: { dmg: 12, kwets: 3 } },
    dubbel: { naam: 'Dubbele stoot', k: 1, s: 'aanval', z: 0, dmg: 4, keer: 2, plus: { dmg: 6 } },
    testudo: { naam: 'Testudo', k: 2, s: 'verdediging', z: 0, blok: 13, plus: { blok: 17 } },
    schildslag: { naam: 'Schildslag', k: 1, s: 'aanval', z: 0, schild: 1, plus: { k: 0 } },
    mars: { naam: 'Mars!', k: 0, s: 'verdediging', z: 0, blok: 3, trek: 1, plus: { blok: 5 } },
    kreet: { naam: 'Strijdkreet', k: 1, s: 'kunde', z: 1, kracht: 2, uitput: 1, plus: { kracht: 3 } },
    ballista: { naam: 'Ballista', k: 2, s: 'aanval', z: 0, dmg: 15, plus: { dmg: 20 } },
    formatie: { naam: 'Formatie', k: 1, s: 'verdediging', z: 0, blok: 8, plus: { blok: 11 } },
    storm: { naam: 'Zwaardstorm', k: 1, s: 'aanval', z: 1, dmg: 5, alle: 1, plus: { dmg: 8 } },
    hinderlaag: { naam: 'Hinderlaag', k: 0, s: 'aanval', z: 0, dmg: 3, zwak: 2, plus: { dmg: 5, zwak: 3 } },
    moed: { naam: 'Moed', k: 0, s: 'kunde', z: 1, energie: 1, trek: 1, uitput: 1, plus: { trek: 2 } },
    triomf: { naam: 'Triomftocht', k: 2, s: 'aanval', z: 2, dmg: 22, uitput: 1, plus: { dmg: 30 } },
    senaat: { naam: 'Senaatsbesluit', k: 1, s: 'kunde', z: 1, trek: 3, plus: { k: 0 } },
    adelaar: { naam: 'Legioensadelaar', k: 1, s: 'kracht', z: 2, perBeurtBlok: 3, plus: { perBeurtBlok: 5 } },
    discipline: { naam: 'Discipline', k: 2, s: 'kracht', z: 2, perBeurtKracht: 1, plus: { k: 1 } },
    plunder: { naam: 'Plunderen', k: 1, s: 'aanval', z: 1, dmg: 8, goud: 10, plus: { dmg: 11 } },
    arts: { naam: 'Veldarts', k: 1, s: 'kunde', z: 1, heal: 5, uitput: 1, plus: { heal: 8 } },
    contubernium: { naam: 'Contubernium', k: 1, s: 'verdediging', z: 0, blok: 4, trek: 2, plus: { blok: 7 } },
    speerwand: { naam: 'Speerwand', k: 1, s: 'verdediging', z: 1, blok: 6, doorns: 3, plus: { doorns: 5 } },
    gladiator: { naam: 'Gladiatorenslag', k: 2, s: 'aanval', z: 1, dmg: 7, keer: 3, plus: { dmg: 9 } },
    katapult: { naam: 'Katapult', k: 3, s: 'aanval', z: 2, dmg: 14, alle: 1, kwets: 2, plus: { dmg: 19 } },
    rantsoen: { naam: 'Dubbel rantsoen', k: 1, s: 'kunde', z: 0, energie: 2, uitput: 1, plus: { k: 0 } }
  };
  function waarde(c) { const K = KAARTEN[c.id]; return c.plus ? Object.assign({}, K, K.plus) : K; }
  /** Per effect van een kaart een zinnetje (in deze volgorde). kr = je kracht (telt bij de schade). */
  const KAART_ZIN = [
    ['schild', () => 'Doe schade gelijk aan je blok.'],
    ['dmg', (K, kr) => `${K.alle ? 'Alle vijanden: ' : ''}${K.dmg + kr} schade${K.keer ? ' × ' + K.keer : ''}.`],
    ['blok', K => `${K.blok} blok.`],
    ['kwets', K => `${K.kwets}× kwetsbaar.`],
    ['zwak', K => `${K.zwak}× verzwakt.`],
    ['kracht', K => `+${K.kracht} kracht.`],
    ['energie', K => `+${K.energie} energie.`],
    ['trek', K => `Trek ${K.trek} kaart${K.trek > 1 ? 'en' : ''}.`],
    ['heal', K => `Herstel ${K.heal} leven.`],
    ['doorns', K => `Wie je deze beurt aanvalt, krijgt ${K.doorns} schade terug.`],
    ['goud', K => `Valt hij om: +${K.goud} goud.`],
    ['perBeurtBlok', K => `Blijvend: elke beurt ${K.perBeurtBlok} blok.`],
    ['perBeurtKracht', K => `Blijvend: elke beurt +${K.perBeurtKracht} kracht.`],
    ['uitput', () => 'Daarna weg voor dit gevecht.']
  ];
  function kaartTekst(c, S) {
    const K = waarde(c), kr = S && S.gev ? S.gev.ik.kracht || 0 : 0;
    return KAART_ZIN.filter(([veld]) => K[veld]).map(([, zin]) => zin(K, kr)).join(' ');
  }
  const BEELD = { aanval: '⚔️', verdediging: '🛡️', kunde: '📜', kracht: '🦅' };

  // ------------------------------------------------------------------ eretekens (relieken)
  const ERE = {
    lauwer: { naam: 'Lauwerkrans', e: '🌿', uitleg: 'Na elk gevecht 6 leven terug.' },
    helm: { naam: 'Bronzen helm', e: '⛑️', uitleg: 'Begin elk gevecht met 8 blok.' },
    buidel: { naam: 'Muntbuidel', e: '👛', uitleg: '+12 goud na elk gevecht.' },
    veer: { naam: 'Adelaarsveer', e: '🪶', uitleg: 'Trek de eerste beurt 2 kaarten extra.' },
    banier: { naam: 'Strijdbanier', e: '🚩', uitleg: 'Begin elk gevecht met 1 kracht.' },
    wolf: { naam: 'Wolvenvacht', e: '🐺', uitleg: '+12 maximaal leven.' },
    sandaal: { naam: 'Snelle sandalen', e: '👡', uitleg: 'Elke 3e beurt 1 energie extra.' },
    amulet: { naam: 'Amulet van Mars', e: '🔱', uitleg: 'Vijanden beginnen met 1× kwetsbaar.' }
  };

  // ------------------------------------------------------------------ vijanden
  // patroon: lijst zetten die rondgaan: { a: aanval, x: keer, b: blok, kr: kracht, zw: zwak op jou, kw: kwetsbaar op jou, h: heel bondgenoten }
  const VIJ = {
    galliër: { naam: 'Gallische krijger', e: '🪓', hp: [40, 46], p: [{ a: 8 }, { a: 6, b: 6 }, { kr: 2 }] },
    boog: { naam: 'Boogschutter', e: '🏹', hp: [26, 30], p: [{ a: 6 }, { a: 4, zw: 1 }] },
    wolf: { naam: 'Wolf', e: '🐺', hp: [18, 22], p: [{ a: 4, x: 2 }, { a: 7 }] },
    druïde: { naam: 'Druïde', e: '🧙', hp: [32, 36], p: [{ h: 8 }, { a: 5, kw: 2 }, { a: 9 }] },
    bijl: { naam: 'Germaanse bijlman', e: '🪓', hp: [48, 54], p: [{ a: 11 }, { a: 5, x: 2 }, { b: 8, kr: 1 }] },
    beer: { naam: 'Berserker', e: '🐻', hp: [50, 56], p: [{ kr: 2 }, { a: 6, x: 2 }, { a: 12 }] },
    speer: { naam: 'Speerwerper', e: '🗡️', hp: [34, 38], p: [{ a: 9, zw: 1 }, { b: 8 }, { a: 11 }] },
    sluip: { naam: 'Sluipmoordenaar', e: '🥷', hp: [40, 44], p: [{ a: 3, x: 3 }, { kw: 1, b: 6 }, { a: 13 }] },
    prae: { naam: 'Verraderlijke praetoriaan', e: '💂', hp: [56, 62], p: [{ a: 9, b: 7 }, { a: 14 }, { kr: 1, b: 10 }] },
    senator: { naam: 'Omgekochte senator', e: '🧑‍⚖️', hp: [44, 48], p: [{ h: 10, b: 6 }, { zw: 2, kw: 2 }, { a: 10 }] },
    // elites
    kampioen: { naam: 'Gladiatorkampioen', e: '🏆', hp: [74, 80], elite: 1, p: [{ a: 12 }, { b: 10, kr: 2 }, { a: 5, x: 3 }] },
    olifant: { naam: 'Strijdolifant', e: '🐘', hp: [96, 102], elite: 1, p: [{ b: 12 }, { a: 20 }, { a: 7, kw: 1 }] },
    // aanvoerders
    brennix: { naam: 'Hoofdman Brennix', e: '🧔', hp: [100, 100], baas: 1, p: [{ a: 12 }, { a: 4, x: 3 }, { b: 14, kr: 2 }, { a: 8, zw: 1 }] },
    ragna: { naam: 'Koningin Ragna', e: '👑', hp: [130, 130], baas: 1, p: [{ a: 8, x: 2 }, { kw: 2, b: 14 }, { a: 20 }, { kr: 2, h: 12 }] },
    malus: { naam: 'Keizer Malus', e: '🏛️', hp: [170, 170], baas: 1, p: [{ a: 16, b: 10 }, { a: 5, x: 4 }, { kr: 2, kw: 2 }, { a: 26 }] }
  };
  const ACTS = [
    { naam: 'Gallië', e: '🌲', gewoon: [['galliër'], ['boog', 'wolf'], ['wolf', 'wolf'], ['druïde', 'galliër'], ['galliër', 'boog']], elite: ['kampioen'], baas: 'brennix' },
    { naam: 'Germanië', e: '🏔️', gewoon: [['bijl'], ['beer'], ['speer', 'wolf'], ['druïde', 'bijl'], ['speer', 'speer']], elite: ['kampioen', 'olifant'], baas: 'ragna' },
    { naam: 'Rome', e: '🏛️', gewoon: [['prae'], ['sluip', 'senator'], ['prae', 'speer'], ['sluip', 'sluip'], ['senator', 'beer']], elite: ['olifant', 'kampioen'], baas: 'malus' }
  ];
  const PLEK = { strijd: { e: '⚔️', naam: 'Gevecht' }, elite: { e: '💀', naam: 'Zwaar gevecht' }, rust: { e: '⛺', naam: 'Legerkamp' }, forum: { e: '🏺', naam: 'Forum (winkel)' }, raad: { e: '❓', naam: 'Onderweg' }, schat: { e: '💰', naam: 'Buit' }, baas: { e: '👑', naam: 'Aanvoerder' } };
  const VERD = 9;   // verdiepingen per gebied (laatste = aanvoerder)

  function maakKaart(S) {
    const rijen = [];
    for (let v = 0; v < VERD; v++) {
      const n = v === VERD - 1 ? 1 : v === 0 ? 3 : 2 + Math.floor(r(S) * 2);
      const rij = [];
      for (let i = 0; i < n; i++) rij.push({ soort: plekSoort(S, v), naar: [] });
      rijen.push(rij);
    }
    // verbindingen: elke knoop naar 1-2 knopen in de volgende rij die er ongeveer onder liggen; elke knoop bereikbaar
    for (let v = 0; v < VERD - 1; v++) verbind(S, rijen[v], rijen[v + 1]);
    return rijen;
  }
  /** Wat er op een plek op verdieping v is (laatste: aanvoerder, ervoor: legerkamp, eerste: gevecht). */
  function plekSoort(S, v) {
    if (v === VERD - 1) return 'baas';
    if (v === VERD - 2) return 'rust';
    if (v === 0) return 'strijd';
    const x = r(S);
    if (x < 0.45) return 'strijd';
    if (x < 0.58) return v >= 3 ? 'elite' : 'strijd';
    return x < 0.72 ? 'raad' : x < 0.82 ? 'forum' : x < 0.92 ? 'rust' : 'schat';
  }
  function verbind(S, a, b) {
    a.forEach((k, i) => {
      const pos = a.length === 1 ? 0.5 : i / (a.length - 1), j = Math.round(pos * (b.length - 1));
      k.naar.push(j);
      if (b.length > 1 && r(S) < 0.5) { const j2 = Math.min(b.length - 1, Math.max(0, j + (r(S) < 0.5 ? -1 : 1))); if (!k.naar.includes(j2)) k.naar.push(j2); }
    });
    b.forEach((_, j) => { if (!a.some(k => k.naar.includes(j))) { const i = Math.min(a.length - 1, Math.round(j / Math.max(1, b.length - 1) * (a.length - 1))); a[i].naar.push(j); } });
  }

  // ------------------------------------------------------------------ tocht
  function nieuweTocht(seed, ere) {
    const S = { rs: seed >>> 0 || 1, ere: !!ere, hp: 80, max: 80, goud: 99, act: 0, v: -1, i: -1, deck: [], eretekens: ['lauwer'], fase: 'kaart', gev: null, beloning: null, log: [], verslagen: 0, uid: 0 };
    for (let i = 0; i < 5; i++) S.deck.push(nieuweKaart(S, 'stoot'));
    for (let i = 0; i < 4; i++) S.deck.push(nieuweKaart(S, 'scutum'));
    S.deck.push(nieuweKaart(S, 'pilum'));
    S.kaart = maakKaart(S);
    return S;
  }
  function nieuweKaart(S, id, plus) { return { u: ++S.uid, id, plus: !!plus }; }
  /** Waar je nu heen kunt op de kaart: [[v, i]]. */
  function opties(S) {
    if (S.v < 0) return S.kaart[0].map((_, i) => [0, i]);
    return S.kaart[S.v][S.i].naar.map(j => [S.v + 1, j]);
  }
  function ga(S, v, i) {
    if (S.fase !== 'kaart' || !opties(S).some(([a, b]) => a === v && b === i)) return false;
    S.v = v; S.i = i;
    const soort = S.kaart[v][i].soort;
    if (soort === 'strijd' || soort === 'elite' || soort === 'baas') startGevecht(S, soort);
    else if (soort === 'rust') S.fase = 'rust';
    else if (soort === 'forum') { S.fase = 'forum'; S.winkel = winkel(S); }
    else if (soort === 'schat') { S.fase = 'beloning'; S.beloning = { goud: 40 + Math.floor(r(S) * 30), kaarten: [], ere: nieuwEre(S) }; }
    else { S.fase = 'raad'; S.raad = raadsel(S); }
    return true;
  }
  function nieuwEre(S) { const vrij = Object.keys(ERE).filter(k => !S.eretekens.includes(k)); return vrij.length ? kies(S, vrij) : null; }
  function trekKaarten(S, n, zeldzamer) {
    const uit = [];
    const pool = Object.keys(KAARTEN).filter(k => KAARTEN[k].z >= 0);
    while (uit.length < n) {
      const x = r(S), z = x < (zeldzamer ? 0.4 : 0.6) ? 0 : x < (zeldzamer ? 0.8 : 0.93) ? 1 : 2;
      const k = kies(S, pool.filter(p => KAARTEN[p].z === z));
      if (!uit.includes(k)) uit.push(k);
    }
    return uit;
  }
  function winkel(S) {
    const prijs = id => [50, 75, 140][KAARTEN[id].z] + Math.floor(r(S) * 15);
    const ere = nieuwEre(S);
    return { kaarten: trekKaarten(S, 5).map(id => ({ id, prijs: prijs(id) })), ere: ere ? { id: ere, prijs: 150 + Math.floor(r(S) * 30) } : null, weg: 75 };
  }
  function koop(S, wat, idx) {
    const W = S.winkel; if (S.fase !== 'forum' || !W) return false;
    const f = Object.prototype.hasOwnProperty.call(KOOP, wat) ? KOOP[wat] : null;
    return f ? f(S, W, idx) : false;
  }
  const KOOP = {
    kaart(S, W, idx) { const c = W.kaarten[idx]; if (!c || c.weg || S.goud < c.prijs) return false; S.goud -= c.prijs; S.deck.push(nieuweKaart(S, c.id)); c.weg = 1; return true; },
    ere(S, W) { const e = W.ere; if (!e || e.weg || S.goud < e.prijs) return false; S.goud -= e.prijs; krijgEre(S, e.id); e.weg = 1; return true; },
    weg(S, W, idx) {
      if (W.weggedaan || S.goud < W.weg || S.deck.length <= 5) return false;
      const i = S.deck.findIndex(c => c.u === idx); if (i < 0) return false;
      S.goud -= W.weg; S.deck.splice(i, 1); W.weggedaan = 1; return true;
    }
  };
  function krijgEre(S, id) { if (!id || S.eretekens.includes(id)) return; S.eretekens.push(id); if (id === 'wolf') { S.max += 12; S.hp += 12; } }
  function rust(S, keuze, u) {
    if (S.fase !== 'rust') return false;
    if (keuze === 'slaap') S.hp = Math.min(S.max, S.hp + Math.round(S.max * 0.35));
    else if (keuze === 'oefen') { const c = S.deck.find(x => x.u === u && !x.plus); if (!c) return false; c.plus = true; }
    else return false;
    S.fase = 'kaart'; volgendeGebied(S); return true;
  }
  const RAADSELS = [
    { t: 'Een tempel van Mars langs de weg. De priester vraagt een offer.', a: [{ t: 'Offer 8 leven voor een zeldzame kaart', hp: -8, kaart: 2 }, { t: 'Loop door', niets: 1 }] },
    { t: 'Een gewonde legionair ligt langs de weg.', a: [{ t: 'Geef hem 25 goud (hij sluit zich aan: Contubernium)', goud: -25, vaste: 'contubernium' }, { t: 'Neem zijn buidel mee (+40 goud, maar je schaamt je: −5 leven)', goud: 40, hp: -5 }] },
    { t: 'Een heldere bron in het bos.', a: [{ t: 'Drink (+12 leven)', hp: 12 }, { t: 'Vul je kruiken en verkoop ze (+25 goud)', goud: 25 }] },
    { t: 'Een handelaar uit Alexandrië biedt een vreemd voorwerp aan.', a: [{ t: 'Koop het voor 60 goud (een ereteken)', goud: -60, ere: 1 }, { t: 'Nee dank je', niets: 1 }] },
    { t: 'Een oude veteraan wil je trainen.', a: [{ t: 'Train (een willekeurige kaart wordt beter)', plus: 1 }, { t: 'Vertel hem verhalen (+10 leven)', hp: 10 }] },
    { t: 'Een kist in een verlaten Gallisch dorp.', a: [{ t: 'Openbreken (+50 goud, maar een val: −10 leven)', goud: 50, hp: -10 }, { t: 'Laten staan', niets: 1 }] }
  ];
  function raadsel(S) { return Math.floor(r(S) * RAADSELS.length); }
  function kiesRaad(S, k) {
    if (S.fase !== 'raad') return false;
    const a = RAADSELS[S.raad].a[k]; if (!a) return false;
    if (a.goud && S.goud + a.goud < 0) return false;
    raadGevolg(S, a);
    S.fase = 'kaart'; volgendeGebied(S); return true;
  }
  /** Wat een keuze onderweg oplevert (of kost). */
  function raadGevolg(S, a) {
    if (a.hp) S.hp = Math.max(1, Math.min(S.max, S.hp + a.hp));
    if (a.goud) S.goud += a.goud;
    if (a.vaste) S.deck.push(nieuweKaart(S, a.vaste));
    if (a.kaart) { const pool = Object.keys(KAARTEN).filter(x => KAARTEN[x].z === 2); S.deck.push(nieuweKaart(S, kies(S, pool))); }
    if (a.ere) krijgEre(S, nieuwEre(S));
    if (a.plus) { const c = schud(S, S.deck.filter(x => !x.plus))[0]; if (c) c.plus = true; }
  }
  function volgendeGebied(S) {
    if (S.v === VERD - 1 && S.fase === 'kaart') {
      if (S.act === ACTS.length - 1) { S.fase = 'gewonnen'; return; }
      S.act++; S.v = -1; S.i = -1; S.kaart = maakKaart(S); S.hp = Math.min(S.max, S.hp + Math.round((S.max - S.hp) * 0.5));
    }
  }

  // ------------------------------------------------------------------ gevecht
  function maakVijand(S, id) {
    const V = VIJ[id], f = (S.ere ? 1.2 : 1) * (1 + S.act * 0.05);
    const hp = Math.round((V.hp[0] + Math.floor(r(S) * (V.hp[1] - V.hp[0] + 1))) * (V.baas ? (S.ere ? 1.2 : 1) : f));
    return { id, hp, max: hp, blok: 0, kracht: 0, kwets: S.eretekens.includes('amulet') ? 1 : 0, zwak: 0, p: Math.floor(r(S) * V.p.length) % V.p.length, dood: false };
  }
  function startGevecht(S, soort) {
    const A = ACTS[S.act];
    let groep;
    if (soort === 'baas') groep = [A.baas];
    else if (soort === 'elite') groep = [kies(S, A.elite)];
    else { const vroeg = S.v < 3; groep = kies(S, vroeg ? A.gewoon.slice(0, 3) : A.gewoon); }
    const G = { soort, vijanden: groep.map(id => maakVijand(S, id)), trek: schud(S, S.deck.map(c => Object.assign({}, c))), hand: [], af: [], weg: [], krachten: [],
      ik: { blok: 0, kracht: S.eretekens.includes('banier') ? 1 : 0, kwets: 0, zwak: 0, doorns: 0 }, energie: 3, beurt: 0 };
    if (soort === 'baas') G.vijanden[0].p = 0;
    S.gev = G; S.fase = 'gevecht';
    if (S.eretekens.includes('helm')) G.ik.blok = 8;
    nieuweBeurt(S);
  }
  function trek(S, n) {
    const G = S.gev;
    for (let i = 0; i < n; i++) {
      if (!G.trek.length) { if (!G.af.length) return; G.trek = schud(S, G.af); G.af = []; }
      if (G.hand.length >= 10) { G.af.push(G.trek.pop()); continue; }
      G.hand.push(G.trek.pop());
    }
  }
  function nieuweBeurt(S) {
    const G = S.gev; G.beurt++;
    G.ik.blok = G.beurt === 1 ? G.ik.blok : 0; G.ik.doorns = 0;
    G.energie = 3 + (S.eretekens.includes('sandaal') && G.beurt % 3 === 0 ? 1 : 0);
    for (const k of G.krachten) { const K = waarde(k); if (K.perBeurtBlok) G.ik.blok += K.perBeurtBlok; if (K.perBeurtKracht && G.beurt > 1) G.ik.kracht += K.perBeurtKracht; }
    trek(S, 5 + (G.beurt === 1 && S.eretekens.includes('veer') ? 2 : 0));
  }
  /** Wat een vijand van plan is (voor het scherm). */
  function plan(S, v) { const V = VIJ[v.id]; const z = V.p[v.p % V.p.length]; return Object.assign({}, z, z.a ? { a: schadeVan(z.a + v.kracht, v.zwak, S.gev.ik.kwets) } : {}); }
  function schadeVan(basis, zwak, kwets) { let d = basis; if (zwak) d = Math.floor(d * 0.75); if (kwets) d = Math.floor(d * 1.5); return Math.max(0, d); }
  function raakVijand(S, v, d) {
    if (v.dood) return 0;
    const weg = Math.min(v.blok, d); v.blok -= weg; v.hp -= d - weg;
    if (v.hp <= 0) { v.hp = 0; v.dood = true; }
    return d - weg;
  }
  const kosten = c => waarde(c).k;
  function kanSpelen(S, h) { const G = S.gev, c = G && G.hand[h]; return !!c && S.fase === 'gevecht' && kosten(c) <= G.energie; }
  const heeftDoel = c => { const K = waarde(c); return !!(K.dmg || K.schild || K.kwets || K.zwak) && !K.alle; };
  /** Speel kaart h uit je hand op vijand d (index). */
  function speel(S, h, d) {
    const G = S.gev; if (!kanSpelen(S, h)) return false;
    const c = G.hand[h], K = waarde(c);
    let doel = G.vijanden[d];
    if (heeftDoel(c) && (!doel || doel.dood)) { doel = G.vijanden.find(v => !v.dood); if (!doel) return false; }
    G.energie -= K.k; G.hand.splice(h, 1);
    kaartAanval(S, K, doel);
    kaartVoorJezelf(S, K);
    if (K.s === 'kracht') G.krachten.push(c); else if (K.uitput) G.weg.push(c); else G.af.push(c);
    if (G.vijanden.every(v => v.dood)) gewonnenGevecht(S);
    return true;
  }
  /** Eén keer de schade van de kaart: op alle vijanden, of op het doel als dat nog staat. */
  function slagRonde(G, K, doel, slag) {
    if (K.alle) G.vijanden.forEach(v => slag(v, K.dmg));
    else if (doel && !doel.dood) slag(doel, K.dmg);
  }
  /** Schade, kwetsbaar en verzwakt van een kaart op de vijand(en). */
  function kaartAanval(S, K, doel) {
    const G = S.gev, kr = G.ik.kracht;
    const slag = (v, basis) => { const was = v.dood; raakVijand(S, v, schadeVan(basis + kr, G.ik.zwak, v.kwets)); if (!was && v.dood && K.goud) S.goud += K.goud; };
    if (K.schild && doel) slag(doel, G.ik.blok - kr);
    if (K.dmg) for (let x = 0; x < (K.keer || 1); x++) slagRonde(G, K, doel, slag);
    if (K.kwets) (K.alle ? G.vijanden : [doel]).forEach(v => { if (v && !v.dood) v.kwets += K.kwets; });
    if (K.zwak && doel) doel.zwak += K.zwak;
  }
  /** Blok, kracht, energie, leven, doorns en kaarten trekken. */
  function kaartVoorJezelf(S, K) {
    const G = S.gev;
    if (K.blok) G.ik.blok += K.blok;
    if (K.kracht) G.ik.kracht += K.kracht;
    if (K.energie) G.energie += K.energie;
    if (K.heal) S.hp = Math.min(S.max, S.hp + K.heal);
    if (K.doorns) G.ik.doorns += K.doorns;
    if (K.trek) trek(S, K.trek);
  }
  function eindeBeurt(S) {
    const G = S.gev; if (S.fase !== 'gevecht') return false;
    G.af.push(...G.hand); G.hand = [];
    if (G.ik.kwets) G.ik.kwets--; if (G.ik.zwak) G.ik.zwak--;
    G.acties = [];
    for (const v of G.vijanden) {
      if (v.dood) continue;
      if (vijandZet(S, v)) return true;
    }
    if (G.vijanden.every(v => v.dood)) { gewonnenGevecht(S); return true; }
    nieuweBeurt(S);
    return true;
  }
  /** Blok, kracht, genezen en jou verzwakken of kwetsbaar maken (vóór de aanval). */
  function vijandVoorbereiding(G, v, z) {
    if (z.b) v.blok += z.b;
    if (z.kr) v.kracht += z.kr;
    if (z.h) G.vijanden.forEach(w => { if (!w.dood) w.hp = Math.min(w.max, w.hp + z.h); });
    if (z.zw) G.ik.zwak += z.zw;
    if (z.kw) G.ik.kwets += z.kw;
  }
  /** Vijand v doet zijn zet uit het patroon. Geeft true als jij daarbij verliest. */
  function vijandZet(S, v) {
    const G = S.gev;
    v.blok = 0;
    const z = VIJ[v.id].p[v.p % VIJ[v.id].p.length];
    vijandVoorbereiding(G, v, z);
    if (z.a) for (let x = 0; x < (z.x || 1); x++) if (vijandSlag(S, v, z)) return true;
    if (v.kwets) v.kwets--; if (v.zwak) v.zwak--;
    v.p++;
    return false;
  }
  /** Eén klap van een vijand (je blok vangt eerst op; doorns slaan terug). true = je bent verslagen. */
  function vijandSlag(S, v, z) {
    const G = S.gev;
    const d = schadeVan(z.a + v.kracht, v.zwak, G.ik.kwets), weg = Math.min(G.ik.blok, d);
    G.ik.blok -= weg; S.hp -= d - weg;
    G.acties.push({ v: v.id, d: d - weg });
    if (G.ik.doorns) raakVijand(S, v, G.ik.doorns);
    if (S.hp > 0) return false;
    S.hp = 0; S.fase = 'verloren';
    return true;
  }
  function gewonnenGevecht(S) {
    const G = S.gev; S.verslagen++;
    if (S.eretekens.includes('lauwer')) S.hp = Math.min(S.max, S.hp + 6);
    let goud = G.soort === 'baas' ? 100 : G.soort === 'elite' ? 35 + Math.floor(r(S) * 10) : 12 + Math.floor(r(S) * 10);
    if (S.eretekens.includes('buidel')) goud += 12;
    S.beloning = { goud, kaarten: trekKaarten(S, 3, G.soort !== 'strijd'), ere: G.soort === 'elite' || G.soort === 'baas' ? nieuwEre(S) : null };
    S.gev = null; S.fase = 'beloning';
  }
  /** Beloning ophalen: kaart = id of null (overslaan). */
  function neemBeloning(S, kaart) {
    if (S.fase !== 'beloning') return false;
    const B = S.beloning;
    S.goud += B.goud || 0;
    if (kaart && B.kaarten.includes(kaart)) S.deck.push(nieuweKaart(S, kaart));
    if (B.ere) krijgEre(S, B.ere);
    S.beloning = null; S.fase = 'kaart'; volgendeGebied(S);
    return true;
  }
  const api = { KAARTEN, ERE, VIJ, ACTS, PLEK, VERD, BEELD, nieuweTocht, opties, ga, speel, eindeBeurt, kanSpelen, heeftDoel, plan, neemBeloning, koop, rust, kiesRaad, RAADSELS, waarde, kaartTekst, startGevecht, r };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Legioen = api;
})(typeof window !== 'undefined' ? window : globalThis);
