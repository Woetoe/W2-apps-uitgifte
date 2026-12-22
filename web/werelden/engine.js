/* W2 Apps — Verloren Werelden: eigen dobbelspel in de geest van de bekende expeditie-dobbelspellen (naam bewust zonder
   merknaam). Idee van Robin: de levels zijn bekende werelden uit films, games en boeken (met eigen namen).

   Regels (eigen versie):
   - Zes paden per wereld, elk 9 vakjes van onder naar boven. Op een pad schrijf je steeds hetzelfde of een hoger getal
     (in de Ondersteboven-wereld juist lager).
   - Elke beurt gooit één speler 3 kleurstenen (zes kleuren = zes paden) en 3 getalstenen (0–9; 0 telt als 10).
     Hij kiest één kleursteen + één getalsteen en schrijft het getal op dat pad, of weigert. Daarna kiest iedere andere
     speler een kleursteen + getalsteen uit de stenen die over zijn (meerdere spelers mogen dezelfde kiezen), of weigert.
   - Inzet: is een pad nog leeg, dan mag je een 0 met de kleur van dat pad gebruiken om de inzet-cirkel te zetten.
     Het pad telt dan dubbel (in de Piratenbaai driedubbel), positief én negatief.
   - Vakjes met ⏩ (versnellen): je mag meteen een pad één vakje verder zetten: een leeg pad begint met 1, een begonnen pad
     krijgt zijn laatste getal nog een keer. Kom je weer op ⏩, dan mag het nog eens.
   - Vakjes met 🏺: je kleurt één schat in je schattenkolom. Is een pad vol (9 vakjes), dan levert een volgend passend
     getal op dat pad de schat bovenaan op (één keer).
   - Weigeren: je kleurt een vakje in je weigerkolom. Het 9e vakje = uitgeput: die kolom telt dan 0 (je speelt wel door).
   - Bruggen: bij het 7e vakje van elk pad, de schatten en de weigerkolom. Wie er in een beurt als eerste overheen
     gaat, krijgt de brugpunten (meerdere spelers in dezelfde beurt allemaal).
   - Einde na de beurt waarin alle 8 bruggen gepasseerd zijn of iedereen uitgeput is. Hoogste totaal wint. */
(function (root) {
  'use strict';
  const PADEN = 6, VAKKEN = 9, BRUG_VAK = 6;            // 7e vakje (index 6)
  const KLEUREN = ['#e5484d', '#ff8a2b', '#f2c94c', '#3fbf6a', '#3f8cff', '#a56bff'];
  const KLEURNAAM = ['rood', 'oranje', 'geel', 'groen', 'blauw', 'paars'];
  // punten per aantal vakjes op een pad (0..9)
  const PAD_PUNTEN = [0, -30, -20, -10, 5, 15, 25, 40, 55, 70];
  const PAD_ZWAAR = [0, -45, -35, -20, 0, 15, 30, 50, 70, 95];
  const SCHAT_PUNTEN = [0, 5, 10, 20, 30, 40, 55, 70, 85, 100];
  const WEIGER_PUNTEN = [0, 0, 0, 0, 5, 10, 20, 30, 45, 0];   // 9 = uitgeput
  const BRUGGEN = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'schat', 'weiger'];
  // standaard bijzondere vakjes per pad (index 0 = onderste vakje). A = versnellen, S = schat.
  const BORD = [
    { 1: 'A', 4: 'S', 7: 'A' },
    { 2: 'S', 5: 'A', 8: 'S' },
    { 0: 'S', 3: 'A', 7: 'S' },
    { 2: 'A', 5: 'S', 8: 'A' },
    { 1: 'S', 4: 'A', 7: 'S' },
    { 3: 'S', 5: 'A', 8: 'A' }
  ];

  // ------------------------------------------------------------------ werelden (de levels)
  // tegen: computers [niveau…]; sterren: score voor ★★ en ★★★ (★ = winnen).
  const W = (o) => Object.assign({ regels: {}, tegen: ['normal'], sterren: [120, 170] }, o);
  const WERELDEN = [
    W({ id: 'regenboog', naam: 'Regenboogbaan', knipoog: 'de racebaan door de ruimte', kort: 'Racen over een regenboog door de ruimte',
      paden: [['🍌', 'Bananenbocht'], ['⭐', 'Sterrensprint'], ['🐢', 'Schildpadschans'], ['🍄', 'Paddenstoelpad'], ['🌈', 'Regenboogbrug'], ['🚀', 'Turbotunnel']],
      kleur: { bg: '#0b0820', bg2: '#16123a', acc: '#ff7ad9', ink: '#2a0420' },
      regels: { snel: true }, twist: 'Turbo: extra ⏩-vakjes, dus vaker versnellen.', tegen: ['easy'], sterren: [430, 500] }),
    W({ id: 'grot', naam: 'De Vleermuisgrot', knipoog: 'het geheime hol onder het landhuis', kort: 'Gadgets, garages en een ondergrondse rivier',
      paden: [['🦇', 'Vleermuiskolonie'], ['🖥️', 'Computerzaal'], ['🏎️', 'Garage'], ['🧰', 'Gadgetkast'], ['🌊', 'Grotrivier'], ['🛗', 'Geheime lift']],
      kleur: { bg: '#07090d', bg2: '#141a24', acc: '#f2c94c', ink: '#231a02' },
      regels: { herworp: 2 }, twist: 'Gadgets: twee keer per spel mag je in je eigen beurt alle stenen opnieuw gooien.', tegen: ['easy', 'easy'], sterren: [370, 480] }),
    W({ id: 'zwartland', naam: 'Het Zwarte Land', knipoog: 'het land met de vuurberg en het oog', kort: 'Asvlaktes, spinnen en een berg vol vuur',
      paden: [['🌋', 'Vuurberg'], ['🗼', 'Donkere toren'], ['🕷️', 'Spinnenpas'], ['🪨', 'Asvlakte'], ['👁️', 'Zwarte poort'], ['💍', 'Gouden ring']],
      kleur: { bg: '#120806', bg2: '#25110b', acc: '#ff6a3d', ink: '#2a0a02' },
      regels: { zwaar: true }, twist: 'Zwaar: een half pad kost meer, een vol pad levert veel meer op.', tegen: ['normal'], sterren: [470, 610] }),
    W({ id: 'toverkasteel', naam: 'Het Toverkasteel', knipoog: 'de toverschool met de bewegende trappen', kort: 'Toverdrank, uilen en verboden boeken',
      paden: [['🧹', 'Bezemveld'], ['📚', 'Verboden boeken'], ['🧪', 'Toverdrankkelder'], ['🦉', 'Uilentoren'], ['🌲', 'Donker woud'], ['🗝️', 'Geheime kamer']],
      kleur: { bg: '#0c0b1c', bg2: '#1b1838', acc: '#c9a2ff', ink: '#1b0b3a' },
      regels: { schatten: true }, twist: 'Schatkamers: extra 🏺-vakjes op de paden.', tegen: ['normal', 'easy'], sterren: [345, 430] }),
    W({ id: 'woestijn', naam: 'De Woestijnplaneet', knipoog: 'de planeet met twee zonnen en zandwormen', kort: 'Twee zonnen, duinen en een zandworm',
      paden: [['🌅', 'Twee zonnen'], ['🏜️', 'Duinzee'], ['🛸', 'Sloperij'], ['🪱', 'Zandworm'], ['🏛️', 'Handelspost'], ['💧', 'Vochtboerderij']],
      kleur: { bg: '#1c1006', bg2: '#33200d', acc: '#ffb347', ink: '#2e1702' },
      regels: { brug: 30 }, twist: 'Oases: elke brug is 30 punten waard.', tegen: ['normal', 'normal'], sterren: [325, 410] }),
    W({ id: 'dino', naam: 'Dino-eiland', knipoog: 'het pretpark waar de dino\'s ontsnapten', kort: 'Raptors, varens en een hek onder stroom',
      paden: [['🦖', 'Raptorkooi'], ['🚙', 'Safaripad'], ['🌿', 'Varenwoud'], ['🥚', 'Broedstation'], ['⚡', 'Stroomhek'], ['🚁', 'Helikopterdak']],
      kleur: { bg: '#06130b', bg2: '#0f2617', acc: '#8fe36b', ink: '#0c2406' },
      regels: { getallen: 4 }, twist: 'Wildgroei: er rolt een vierde getalsteen mee.', tegen: ['normal', 'normal'], sterren: [400, 500] }),
    W({ id: 'chocolade', naam: 'De Chocoladefabriek', knipoog: 'de fabriek met de gouden kaartjes', kort: 'Een chocoladerivier, snoepweides en een glazen lift',
      paden: [['🍫', 'Chocoladerivier'], ['🍬', 'Snoepweide'], ['🥤', 'Bruiskamer'], ['🛗', 'Glazen lift'], ['🥜', 'Notenkamer'], ['🎫', 'Gouden kaartje']],
      kleur: { bg: '#1a0d08', bg2: '#2f1a10', acc: '#ffcf5a', ink: '#2b1a00' },
      regels: { snel: true, schatten: true }, twist: 'Suikerrush: extra ⏩- én 🏺-vakjes.', tegen: ['normal', 'strong'], sterren: [375, 460] }),
    W({ id: 'ondersteboven', naam: 'De Ondersteboven', knipoog: 'de gespiegelde wereld onder het stadje', kort: 'Alles is omgekeerd, ook de getallen',
      paden: [['💡', 'Lichtjesmuur'], ['🚲', 'Fietspad'], ['🧇', 'Wafelkraam'], ['🌀', 'Poort'], ['🧪', 'Lab'], ['👾', 'Schaduwmonster']],
      kleur: { bg: '#0d0306', bg2: '#22080e', acc: '#ff4d5e', ink: '#2a0208' },
      regels: { omlaag: true }, twist: 'Omgekeerd: op elk pad schrijf je steeds hetzelfde of een LAGER getal. Versnellen op een leeg pad geeft 10.', tegen: ['normal', 'strong'], sterren: [235, 335] }),
    W({ id: 'piraten', naam: 'De Piratenbaai', knipoog: 'de Caribische baai van de vervloekte piraten', kort: 'Schatkaarten, een kraken en vervloekt goud',
      paden: [['🏴‍☠️', 'Schedeleiland'], ['🗺️', 'Schatkaart'], ['🐙', 'Kraken'], ['⚓', 'Haven'], ['🦜', 'Papegaaienrots'], ['💰', 'Schatkist']],
      kleur: { bg: '#04121a', bg2: '#0b2533', acc: '#3fd2c7', ink: '#022422' },
      regels: { inzet: 3 }, twist: 'Alles of niets: een inzet telt driedubbel.', tegen: ['strong', 'normal'], sterren: [345, 480] }),
    W({ id: 'smaragd', naam: 'De Smaragdstad', knipoog: 'de groene stad aan het eind van de gele weg', kort: 'Een wervelwind, een gele weg en een groene stad',
      paden: [['🌪️', 'Wervelwind'], ['🧱', 'Gele weg'], ['🌾', 'Vogelverschrikkerveld'], ['🌲', 'Spookbos'], ['💚', 'Smaragdpoort'], ['🎈', 'Luchtballon']],
      kleur: { bg: '#04140c', bg2: '#0b2a1a', acc: '#3ee07f', ink: '#03240f' },
      regels: { herworp: 1, snel: true }, twist: 'Wervelwind: extra ⏩-vakjes en één keer opnieuw gooien.', tegen: ['strong', 'strong'], sterren: [340, 410] }),
    W({ id: 'blokken', naam: 'De Blokkenwereld', knipoog: 'de wereld waar alles van blokjes is', kort: 'Mijnen graven, \'s nachts overleven',
      paden: [['⛏️', 'Diepe mijn'], ['🧟', 'Nachtgrot'], ['🌳', 'Blokkenbos'], ['🔥', 'Onderwereld'], ['💎', 'Diamantlaag'], ['🏠', 'Basiskamp']],
      kleur: { bg: '#0b1408', bg2: '#182a12', acc: '#7ccf3a', ink: '#102404' },
      regels: { kleuren: 4 }, twist: 'Bouwen: er rolt een vierde kleursteen mee.', tegen: ['strong', 'strong', 'normal'], sterren: [330, 390] }),
    W({ id: 'atlantis', naam: 'Atlantis', knipoog: 'de verzonken stad (eindbaas)', kort: 'De eindbaas: drie sterke ontdekkers in de diepte',
      paden: [['🔱', 'Drietandtempel'], ['🐚', 'Parelrif'], ['🌊', 'Draaikolk'], ['🏛️', 'Zuilenhal'], ['🐋', 'Walvisweg'], ['💠', 'Kristalhart']],
      kleur: { bg: '#020c18', bg2: '#06203a', acc: '#4fc3ff', ink: '#021a2e' },
      regels: { zwaar: true, schatten: true, brug: 25 }, twist: 'Diepzee: zware paden, extra 🏺-vakjes en bruggen van 25.', tegen: ['strong', 'strong', 'strong'], sterren: [345, 455] })
  ];
  const wereld = id => WERELDEN.find(w => w.id === id) || WERELDEN[0];

  /** Het bord (bijzondere vakjes per pad) voor deze regels. */
  function bord(regels) {
    const b = BORD.map(x => Object.assign({}, x));
    if (regels.snel) { b[0][3] = 'A'; b[1][1] = 'A'; b[2][5] = 'A'; b[3][0] = 'A'; b[4][2] = 'A'; b[5][1] = 'A'; }
    if (regels.schatten) { b[0][2] = 'S'; b[1][7] = 'S'; b[2][1] = 'S'; b[3][4] = 'S'; b[4][5] = 'S'; b[5][7] = 'S'; }
    return b;
  }
  function instellingen(wid) {
    const w = wereld(wid), r = w.regels;
    return {
      wereld: w.id, omlaag: !!r.omlaag, brug: r.brug || 20, inzet: r.inzet || 2, herworp: r.herworp || 0,
      kleuren: r.kleuren || 3, getallen: r.getallen || 3, pad: r.zwaar ? PAD_ZWAAR : PAD_PUNTEN, bord: bord(r)
    };
  }

  // ------------------------------------------------------------------ spel
  const leegBlad = () => ({ pad: Array.from({ length: PADEN }, () => []), inzet: Array(PADEN).fill(null), top: Array(PADEN).fill(false), schat: 0, weiger: 0, brug: {} });
  function nieuwSpel(spelers, wid, opt) {
    const I = instellingen(wid);
    return {
      v: 1, gid: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), wereld: I.wereld, opt: opt || {},
      spelers, bladen: spelers.map(leegBlad), herworp: spelers.map(() => I.herworp),
      actief: 0, beurt: 1, fase: 'gooien', stenen: null, rij: [], keuzeActief: null, versnel: null,
      geclaimd: {}, over: false, seq: 0, log: []
    };
  }
  const I_ = M => instellingen(M.wereld);
  const waarde = n => n === 0 ? 10 : n;
  const uitgeput = b => b.weiger >= 9;
  const past = (I, v, laatste) => I.omlaag ? v <= laatste : v >= laatste;

  function gooi(M, rnd) {
    const I = I_(M), r = rnd || Math.random;
    M.stenen = {
      kleur: Array.from({ length: I.kleuren }, () => Math.floor(r() * 6)),
      getal: Array.from({ length: I.getallen }, () => Math.floor(r() * 10))
    };
  }
  /** Start de keuzes van deze beurt: eerst de actieve speler, dan de rest in volgorde. */
  function rol(M, rnd) {
    if (M.over || M.fase !== 'gooien') return false;
    gooi(M, rnd);
    M.fase = 'kiezen'; M.keuzeActief = null; M.versnel = null;
    M.rij = M.spelers.map((_, i) => (M.actief + i) % M.spelers.length);
    M.seq++;
    return true;
  }
  function herworp(M, p, rnd) {
    if (M.fase !== 'kiezen' || M.versnel || p !== M.actief || M.rij[0] !== p || !(M.herworp[p] > 0)) return false;
    M.herworp[p]--; gooi(M, rnd); M.seq++;
    return true;
  }
  /** Welke stenen mag speler p nu gebruiken? {kleur: [index…], getal: [index…]} */
  function vrijeStenen(M, p) {
    const k = M.stenen.kleur.map((_, i) => i), g = M.stenen.getal.map((_, i) => i);
    if (p === M.actief || !M.keuzeActief) return { kleur: k, getal: g };
    return { kleur: k.filter(i => i !== M.keuzeActief.ks), getal: g.filter(i => i !== M.keuzeActief.gs) };
  }
  /** Wat kan getal n op pad c? Geeft lijst van doelen: 'inzet' | 'pad' | 'top'. */
  function doelen(I, b, c, n) {
    const L = b.pad[c].length, v = waarde(n), uit = [];
    if (L === 0) {
      if (n === 0 && b.inzet[c] == null) uit.push('inzet');
      uit.push('pad');
    } else if (L < VAKKEN) { if (past(I, v, b.pad[c][L - 1])) uit.push('pad'); }
    else if (!b.top[c] && past(I, v, b.pad[c][L - 1])) uit.push('top');
    return uit;
  }
  /** Alle mogelijke keuzes voor speler p (zonder weigeren). [{ks, gs, c, n, doel}] */
  function opties(M, p) {
    if (M.fase !== 'kiezen') return [];
    const I = I_(M), b = M.bladen[p], vrij = vrijeStenen(M, p), uit = [], zie = new Set();
    for (const ks of vrij.kleur) for (const gs of vrij.getal) {
      const c = M.stenen.kleur[ks], n = M.stenen.getal[gs];
      for (const doel of doelen(I, b, c, n)) {
        const sleutel = c + ':' + n + ':' + doel;
        if (zie.has(sleutel)) continue;
        zie.add(sleutel);
        uit.push({ ks, gs, c, n, doel });
      }
    }
    return uit;
  }
  /** Kan pad c versneld worden? */
  function kanVersnellen(b, c) { const L = b.pad[c].length; return L < VAKKEN || !b.top[c]; }

  function brugGepasseerd(M, p, key, gebeurd) {
    const b = M.bladen[p];
    if (b.brug[key]) return;
    if (M.geclaimd[key] == null || M.geclaimd[key] === M.beurt) { M.geclaimd[key] = M.beurt; b.brug[key] = 'ja'; gebeurd.push({ k: 'brug', key, ja: true }); }
    else { b.brug[key] = 'nee'; gebeurd.push({ k: 'brug', key, ja: false }); }
  }
  function schat(M, p, gebeurd) {
    const b = M.bladen[p];
    if (b.schat >= VAKKEN) return;
    b.schat++; gebeurd.push({ k: 'schat' });
    if (b.schat === BRUG_VAK + 1) brugGepasseerd(M, p, 'schat', gebeurd);
  }
  /** Schrijf v op pad c (of de schat bovenaan) en voer de vakjes uit. Geeft aantal versnellingen. */
  function schrijf(M, p, c, v, gebeurd) {
    const I = I_(M), b = M.bladen[p], L = b.pad[c].length;
    if (L >= VAKKEN) { b.top[c] = true; gebeurd.push({ k: 'top', c }); schat(M, p, gebeurd); return 0; }
    if (L === 0 && b.inzet[c] == null) b.inzet[c] = '-';
    b.pad[c].push(v);
    let versnel = 0;
    const s = I.bord[c][L];
    if (s === 'A') { versnel++; gebeurd.push({ k: 'versnel' }); }
    if (s === 'S') schat(M, p, gebeurd);
    if (L === BRUG_VAK) brugGepasseerd(M, p, 'p' + c, gebeurd);
    return versnel;
  }

  /** Een keuze van speler p. a = {k:'kies', ks, gs, doel} | {k:'weiger'} | {k:'versnel', c} | {k:'stop'}.
      Geeft lijst van gebeurtenissen of null als het niet mag. */
  function doe(M, p, a) {
    if (M.over || M.fase !== 'kiezen' || !a) return null;
    if (M.versnel) return M.versnel.p === p ? doeVersnel(M, p, a) : null;
    if (M.rij[0] !== p) return null;
    if (a.k === 'weiger') return doeWeiger(M, p);
    return a.k === 'kies' ? doeKies(M, p, a) : null;
  }
  const nogVersnellen = b => b.pad.some((_, i) => kanVersnellen(b, i));
  /** Tijdens een versnelling: nog een vak schrijven op pad a.c, of stoppen. */
  function doeVersnel(M, p, a) {
    const I = I_(M), b = M.bladen[p], gebeurd = [];
    if (a.k === 'stop') { M.versnel = null; return volgende(M, gebeurd); }
    if (a.k !== 'versnel') return null;
    const c = a.c | 0;
    if (c < 0 || c >= PADEN || !kanVersnellen(b, c)) return null;
    const L = b.pad[c].length;
    const v = L === 0 ? (I.omlaag ? 10 : 1) : b.pad[c][L - 1];
    gebeurd.push({ k: 'versneld', c, v });
    const extra = schrijf(M, p, c, v, gebeurd);
    M.versnel.n = M.versnel.n - 1 + extra;
    if (M.versnel.n <= 0 || !nogVersnellen(b)) { M.versnel = null; return volgende(M, gebeurd); }
    M.seq++;
    return gebeurd;
  }
  function doeWeiger(M, p) {
    const b = M.bladen[p], gebeurd = [];
    if (p === M.actief) M.keuzeActief = null;
    if (b.weiger < VAKKEN) { b.weiger++; gebeurd.push({ k: 'weiger' }); if (b.weiger === BRUG_VAK + 1) brugGepasseerd(M, p, 'weiger', gebeurd); if (b.weiger === VAKKEN) gebeurd.push({ k: 'uitgeput' }); }
    else gebeurd.push({ k: 'weiger' });
    return volgende(M, gebeurd);
  }
  function doeKies(M, p, a) {
    const I = I_(M), b = M.bladen[p], gebeurd = [];
    const vrij = vrijeStenen(M, p);
    if (!vrij.kleur.includes(a.ks) || !vrij.getal.includes(a.gs)) return null;
    const c = M.stenen.kleur[a.ks], n = M.stenen.getal[a.gs];
    if (!doelen(I, b, c, n).includes(a.doel)) return null;
    if (p === M.actief) M.keuzeActief = { ks: a.ks, gs: a.gs };
    let versnel = 0;
    if (a.doel === 'inzet') { b.inzet[c] = 'x'; gebeurd.push({ k: 'inzet', c }); }
    else versnel = schrijf(M, p, c, waarde(n), gebeurd);
    gebeurd.unshift({ k: 'gekozen', c, n, doel: a.doel });
    if (versnel > 0 && nogVersnellen(b)) { M.versnel = { p, n: versnel }; M.seq++; return gebeurd; }
    return volgende(M, gebeurd);
  }
  /** Volgende in de rij, of de beurt afsluiten. */
  function volgende(M, gebeurd) {
    M.rij.shift();
    if (!M.rij.length) {
      const klaar = BRUGGEN.every(k => M.geclaimd[k] != null) || M.bladen.every(uitgeput) || M.beurt >= 250;
      if (klaar) { M.over = true; M.fase = 'over'; gebeurd.push({ k: 'einde' }); }
      else { M.actief = (M.actief + 1) % M.spelers.length; M.beurt++; M.fase = 'gooien'; M.stenen = null; M.keuzeActief = null; }
    }
    M.seq++;
    return gebeurd;
  }
  /** Wie moet er nu iets doen? (speler-index of -1) */
  function aanZet(M) {
    if (M.over) return -1;
    if (M.fase === 'gooien') return M.actief;
    if (M.versnel) return M.versnel.p;
    return M.rij.length ? M.rij[0] : -1;
  }

  // ------------------------------------------------------------------ telling
  function padScore(I, b, c) {
    const L = b.pad[c].length, x = b.inzet[c] === 'x';
    if (!L) return x ? I.pad[1] * I.inzet : 0;
    return I.pad[L] * (x ? I.inzet : 1);
  }
  function score(M, p, Iopt) {
    const I = Iopt || I_(M), b = M.bladen[p];
    const paden = b.pad.map((_, c) => padScore(I, b, c));
    const schatten = SCHAT_PUNTEN[b.schat];
    const weiger = WEIGER_PUNTEN[Math.min(9, b.weiger)];
    const bruggen = Object.values(b.brug).filter(x => x === 'ja').length * I.brug;
    return { paden, schatten, weiger, bruggen, totaal: paden.reduce((a, x) => a + x, 0) + schatten + weiger + bruggen };
  }
  function uitslag(M) {
    return M.spelers.map((s, i) => ({ i, totaal: score(M, i).totaal })).sort((a, b) => b.totaal - a.totaal);
  }
  /** Sterren in het avontuur: 0 = verloren, 1 = gewonnen, 2/3 = gewonnen met hoge score. */
  function sterren(M, p) {
    const u = uitslag(M), mijn = score(M, p).totaal;
    if (mijn < u[0].totaal) return 0;
    const s = wereld(M.wereld).sterren;
    return mijn >= s[1] ? 3 : mijn >= s[0] ? 2 : 1;
  }

  // ------------------------------------------------------------------ de computer
  // Waardering van een blad: wat staat er nu + een schatting van wat nog kan komen.
  const TUNE = { easy: { q: 0.8, r: 0.8, r0: 0.5, wr: 0.06 }, normal: { q: 0.8, r: 0.5, r0: 0.5, wr: 0.12 }, strong: { q: 1, r: 0.4, r0: 1, wr: 0.2 } };
  function verwachting(M) {
    // ruwe schatting van het aantal beurten dat nog komt (het spel stopt als alle bruggen gepasseerd zijn)
    const open = BRUGGEN.filter(k => M.geclaimd[k] == null).length;
    return Math.max(1, Math.min(34, open * 3.6 + 3 - M.beurt * 0.12));
  }
  /** Hoeveel vakken er op elk pad nog bij kunnen (geschat). */
  function padRuimte(I, b, T) {
    return b.pad.map(p => {
      if (!p.length) return 0;
      const last = p[p.length - 1], ruimte = I.omlaag ? last - 1 : 10 - last;
      return Math.min(VAKKEN - p.length, ruimte * T.r + (ruimte > 0 ? T.r0 : 0.5));
    });
  }
  /** Het pad waar een stapje erbij nu het meest oplevert (of -1). */
  function besteStap(I, L, x, cap, extra) {
    let beste = -1, bw = 0;
    for (let c = 0; c < PADEN; c++) {
      if (cap[c] - extra[c] <= 0.01) continue;
      const nu = L[c] + extra[c], lo = Math.min(VAKKEN - 1, Math.floor(nu));
      const w = (I.pad[lo + 1] - I.pad[lo]) * x[c];
      if (w > bw) { bw = w; beste = c; }
    }
    return beste;
  }
  /** Gulzig verdelen: de verwachte nuttige beurten steeds een stapje naar het pad waar dat het meest oplevert. */
  function verdeelAanbod(I, L, x, cap, aanbod) {
    const extra = Array(PADEN).fill(0);
    while (aanbod > 0.01) {
      const beste = besteStap(I, L, x, cap, extra);
      if (beste < 0) break;
      const stap = Math.min(1, aanbod, cap[beste] - extra[beste]);
      extra[beste] += stap; aanbod -= stap;
    }
    return extra;
  }
  /** Waarde van één pad (in o.tot) en de kans op schatten (in o.schatKans). */
  function padWaarde(o, c) {
    const { I, b, L, x, extra, rest, geclaimd } = o;
    if (!L[c]) {
      if (b.inzet[c] === 'x') { const t = Math.max(0, Math.min(1, (rest - 6) / 16)); o.tot += x[c] * (I.pad[1] * (1 - t) + 10 * t); }
      return;
    }
    const e = Math.min(VAKKEN, L[c] + extra[c]), lo = Math.floor(e), f = e - lo;
    o.tot += (I.pad[lo] * (1 - f) + I.pad[Math.min(VAKKEN, lo + 1)] * f) * x[c];
    for (let i = L[c]; i < Math.floor(e); i++) { const s = I.bord[c][i]; if (s === 'S') o.schatKans += 0.6; if (s === 'A') o.tot += 4; }
    if (brugHaalbaar(b, geclaimd, c, L[c], e)) o.tot += I.brug * (L[c] >= 5 ? 0.55 : 0.3);
    if (L[c] === VAKKEN && !b.top[c]) o.schatKans += 0.4;
  }
  /** Kan de brug van pad c (nog niet van jou, en door niemand geclaimd) met deze verwachting gehaald worden? */
  const brugHaalbaar = (b, geclaimd, c, L, e) => !b.brug['p' + c] && !(geclaimd && geclaimd['p' + c] != null) && L <= BRUG_VAK && e >= BRUG_VAK + 1;
  /** Weigerkolom: wat erin staat, tenzij je waarschijnlijk uitgeput raakt. */
  function weigerWaarde(b, rest, T) {
    const w = Math.min(9, b.weiger), verwachtWeiger = w + rest * T.wr;
    if (w >= 9) return 0;
    if (verwachtWeiger >= 9) return WEIGER_PUNTEN[w] * 0.2 - (w === 8 ? 15 : 0);
    return WEIGER_PUNTEN[w];
  }
  function waardeer(I, b, rest, lvl, geclaimd) {
    const T = TUNE[lvl] || TUNE.normal;
    const aanbod = rest * T.q;                         // q: deel van de beurten waarin je echt iets nuttigs kunt schrijven
    const L = b.pad.map(p => p.length), x = b.inzet.map(v => v === 'x' ? I.inzet : 1);
    const extra = verdeelAanbod(I, L, x, padRuimte(I, b, T), aanbod);
    const o = { I, b, L, x, extra, rest, geclaimd, tot: 0, schatKans: 0 };
    for (let c = 0; c < PADEN; c++) padWaarde(o, c);
    let tot = o.tot;
    const s = Math.min(VAKKEN, b.schat + o.schatKans);
    tot += SCHAT_PUNTEN[Math.floor(s)] + (s < VAKKEN ? (SCHAT_PUNTEN[Math.floor(s) + 1] - SCHAT_PUNTEN[Math.floor(s)]) * (s % 1) : 0);
    tot += weigerWaarde(b, rest, T);
    tot += Object.values(b.brug).filter(v => v === 'ja').length * I.brug;
    return tot;
  }
  const kloon = M => JSON.parse(JSON.stringify(M));
  /** Beste versnelling (gulzig). Geeft pad-index of -1 (stoppen). */
  function kiesVersnelling(M, p, lvl) {
    const I = I_(M), rest = verwachting(M);
    let beste = -1, bw = waardeer(I, M.bladen[p], rest, lvl, M.geclaimd);
    for (let c = 0; c < PADEN; c++) {
      if (!kanVersnellen(M.bladen[p], c)) continue;
      const T = kloon(M);
      if (!doe(T, p, { k: 'versnel', c })) continue;
      const w = waardeer(I, T.bladen[p], rest, lvl, T.geclaimd) + (T.versnel && T.versnel.p === p ? 4 : 0);
      if (w > bw + 0.5) { bw = w; beste = c; }
    }
    return beste;
  }
  const RUIS = { easy: 14, strong: 0 };
  function weigerKandidaat(M, p, lvl, I, rest) {
    const T = kloon(M); doe(T, p, { k: 'weiger' });
    let w = waardeer(I, T.bladen[p], rest, lvl, T.geclaimd);
    const b = M.bladen[p];
    if (b.weiger >= 8 && b.weiger < 9) w -= 25;
    return { a: { k: 'weiger' }, w };
  }
  /** Versnellingen meteen gulzig afhandelen. */
  function versnelGulzig(T, p, lvl) {
    let n = 0;
    while (T.versnel && T.versnel.p === p && n++ < 12) { const c = kiesVersnelling(T, p, lvl); doe(T, p, c < 0 ? { k: 'stop' } : { k: 'versnel', c }); }
  }
  /** Sterk: laat als actieve speler liever geen mooie stenen liggen voor de rest (klein effect). */
  function mooieSteenBonus(M, p, lvl, o, I) {
    if (!(lvl === 'strong' && p === M.actief && o.doel === 'pad')) return 0;
    const v = waarde(o.n);
    return (I.omlaag ? v >= 8 : v <= 3) ? 0.5 : 0;
  }
  /** Een keuze (twee stenen en een doel) uitproberen en waarderen; null als hij niet mag. */
  function kiesKandidaat(M, p, lvl, o, { I, rest }) {
    const T = kloon(M);
    const a = { k: 'kies', ks: o.ks, gs: o.gs, doel: o.doel };
    if (!doe(T, p, a)) return null;
    versnelGulzig(T, p, lvl);
    let w = waardeer(I, T.bladen[p], rest, lvl, T.geclaimd);
    w += mooieSteenBonus(M, p, lvl, o, I);
    return { a: { k: 'kies', ks: o.ks, gs: o.gs, doel: o.doel }, w };
  }
  /** Keuze van de computer voor speler p. Geeft een actie voor doe(). */
  function computer(M, p, lvl, rnd) {
    rnd = rnd || Math.random; lvl = lvl || 'normal';
    if (M.versnel && M.versnel.p === p) { const c = kiesVersnelling(M, p, lvl); return c < 0 ? { k: 'stop' } : { k: 'versnel', c }; }
    const I = I_(M), rest = verwachting(M);
    const kandidaten = [weigerKandidaat(M, p, lvl, I, rest)];
    for (const o of opties(M, p)) {
      const k = kiesKandidaat(M, p, lvl, o, { I, rest });
      if (k) kandidaten.push(k);
    }
    return metRuis(kandidaten, RUIS[lvl] == null ? 4 : RUIS[lvl], rnd);
  }
  /** De beste kandidaat, met wat ruis op de waardering. */
  function metRuis(kandidaten, ruis, rnd) {
    let beste = null, bw = -Infinity;
    for (const k of kandidaten) { const w = k.w + (ruis ? (rnd() - 0.5) * 2 * ruis : 0); if (w > bw) { bw = w; beste = k.a; } }
    return beste;
  }
  /** Moet de computer opnieuw gooien (gadgets)? Alleen als er niets goeds ligt. */
  function computerHerworp(M, p, lvl) {
    if (!(M.herworp[p] > 0) || lvl === 'easy') return false;
    const I = I_(M), rest = verwachting(M), nu = waardeer(I, M.bladen[p], rest, lvl, M.geclaimd);
    let best = -Infinity;
    for (const o of opties(M, p)) { const T = kloon(M); if (doe(T, p, { k: 'kies', ks: o.ks, gs: o.gs, doel: o.doel })) best = Math.max(best, waardeer(I, T.bladen[p], rest, lvl, T.geclaimd)); }
    return best - nu < 2;
  }

  const api = {
    PADEN, VAKKEN, BRUG_VAK, KLEUREN, KLEURNAAM, PAD_PUNTEN, PAD_ZWAAR, SCHAT_PUNTEN, WEIGER_PUNTEN, BRUGGEN, WERELDEN,
    wereld, instellingen, nieuwSpel, rol, herworp, vrijeStenen, doelen, opties, doe, aanZet, score, padScore, uitslag, sterren,
    waarde, uitgeput, kanVersnellen, computer, computerHerworp, TUNE
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WERELDEN = api;
})(typeof window !== 'undefined' ? window : globalThis);
