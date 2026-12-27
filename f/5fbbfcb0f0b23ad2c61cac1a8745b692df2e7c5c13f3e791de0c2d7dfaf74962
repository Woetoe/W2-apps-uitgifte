/* W2 Apps — Bolwerk: het veld, de kaarten, moeilijkheden, vijanden, smidse en golven (gegevens en de rekensommen eromheen).
   Hoort bij engine.js (laad dit ervóór); in node haalt engine.js het zelf op met require. */
(function (root) {
  'use strict';
  // ------------------------------------------------------------------ kaarten
  // pad: lijst met paden (elk een lijst punten in vakjes). Vijanden verdelen zich om de beurt over de paden.
  const KAARTEN = [
    { id: 'weiland', naam: 'Het Weiland', niveau: 'Beginner', thema: 'gras', paden: [[[-1, 3], [8, 3], [8, 14], [16, 14], [16, 4], [24, 4], [24, 14], [30, 14], [30, 9], [31, 9]]], deco: { molen: [[4, 9]], boom: 14, rots: 4 } },
    { id: 'molenbeek', naam: 'De Molenbeek', niveau: 'Beginner', thema: 'gras', paden: [[[-1, 9], [5, 9], [5, 2], [12, 2], [12, 15], [19, 15], [19, 6], [26, 6], [26, 12], [31, 12]]], deco: { vijver: [[8.5, 8, 1.8], [22.5, 10.5, 1.6]], boom: 12, rots: 3 } },
    { id: 'dennenbos', naam: 'Het Dennenbos', niveau: 'Beginner', thema: 'bos', paden: [[[-1, 15], [6, 15], [6, 4], [14, 4], [14, 12], [22, 12], [22, 3], [28, 3], [28, 15], [31, 15]]], deco: { den: 34, rots: 3 } },
    { id: 'kruising', naam: 'De Kruising', niveau: 'Gemiddeld', thema: 'gras', paden: [[[-1, 6], [22, 6], [22, 15], [11, 15], [11, 2], [17, 2], [17, 11], [31, 11]]], deco: { boom: 12, rots: 5, huis: [[4, 12], [27, 4]] } },
    { id: 'delta', naam: 'De Rivierdelta', niveau: 'Gemiddeld', thema: 'gras', regel: { golfgeld: 1.1 }, paden: [
      [[-1, 3], [9, 3], [9, 9], [20, 9], [20, 4], [27, 4], [27, 13], [31, 13]],
      [[-1, 15], [9, 15], [9, 9], [20, 9], [20, 4], [27, 4], [27, 13], [31, 13]]], deco: { vijver: [[6, 9, 1.6], [15, 12.2, 1.6]], boom: 10, rots: 3 } },
    { id: 'moeras', naam: 'Het Moeras', niveau: 'Gemiddeld', thema: 'moeras', paden: [[[-1, 2], [26, 2], [26, 8], [4, 8], [4, 14], [31, 14]]], deco: { vijver: [[10, 11, 1.4], [20, 11, 1.4], [29, 5, 1.2], [14, 5, 1]], riet: 18, boom: 4 } },
    { id: 'sneeuwpas', naam: 'De Sneeuwpas', niveau: 'Gevorderd', thema: 'sneeuw', paden: [[[-1, 14], [8, 14], [8, 4], [18, 4], [18, 13], [31, 13]]], deco: { den: 16, rots: 10 } },
    { id: 'bruggen', naam: 'Twee Bruggen', niveau: 'Gevorderd', thema: 'gras', regel: { golfgeld: 1.15 }, paden: [
      [[16, -1], [16, 5], [8, 5], [8, 9], [31, 9]],
      [[16, 19], [16, 13], [24, 13], [24, 9], [31, 9]]], deco: { vijver: [[10, 12, 1.6], [24, 5.8, 1.5]], boom: 10, rots: 4 } },
    { id: 'woestijn', naam: 'De Woestijnvesting', niveau: 'Expert', thema: 'zand', beperk: '🔒 Te heet voor ijs: geen IJskristal', regel: { niet: ['ijs'] }, paden: [[[-1, 9], [10, 9], [10, 3], [20, 3], [20, 9], [31, 9]]], deco: { cactus: 14, rots: 8 } },
    { id: 'kloof', naam: 'De Drakenkloof', niveau: 'Expert', thema: 'lava', regel: { golfgeld: 1.15 }, paden: [
      [[-1, 3], [14, 3], [14, 9], [31, 9]],
      [[-1, 15], [14, 15], [14, 9], [31, 9]]], deco: { lava: [[24, 5.8, 1.4], [24, 12.2, 1.4], [6, 6.8, 1.6], [6, 11.2, 1.2]], rots: 16 } },
    // ---- 19 dec 2026: tien nieuwe kaarten, elk met een eigen draai (regel; zie golf, maakVijand, herbereken, golfKlaar)
    { id: 'strand', naam: 'Het Zonnestrand', niveau: 'Beginner', thema: 'strand', twist: '🌊 Een hele zee langs de kust: zet er je Kraken in',
      paden: [[[-1, 4], [7, 4], [7, 10], [15, 10], [15, 3], [23, 3], [23, 10], [29, 10]]], deco: { zee: [['onder', 4.6]], palm: 12, rots: 3 } },
    { id: 'herfst', naam: 'De Herfstheuvels', niveau: 'Beginner', thema: 'herfst', twist: '🍂 Een lange slingerweg, maar de vijanden komen in grote horden',
      regel: { veel: 1.4 }, paden: [[[-1, 2], [28, 2], [28, 6], [3, 6], [3, 10], [28, 10], [28, 14], [8, 14]]], deco: { boom: 9, rots: 3 } },
    { id: 'eilanden', naam: 'De Eilanden', niveau: 'Gemiddeld', thema: 'eiland', twist: '🏝️ Overal water langs de weg: bouw ook óp het water',
      regel: { geld: 100 }, paden: [[[-1, 15], [4, 15], [4, 11], [9, 11], [9, 7], [14, 7], [14, 3], [20, 3], [20, 8], [25, 8], [25, 13], [30, 13]]],
      deco: { vijver: [[4.5, 4, 3.3], [14, 12.5, 3], [27, 5, 2.2], [8.5, 15.6, 1.8], [28, 16.4, 1.4], [12, 4.6, 1.2], [22.5, 15.8, 1.3], [1.4, 9.5, 1.2]], palm: 6 } },
    { id: 'poorten', naam: 'De Drie Poorten', niveau: 'Gevorderd', thema: 'gras', twist: '🚪 De vijanden komen van drie kanten tegelijk (meer goud om mee te beginnen en na elke golf)', beperk: '🔒 Alleen schutters: geen kanonnen, vuur, ijs of raketten', regel: { golfgeld: 1.2, geld: 150, alleen: ['boog', 'ballista', 'griffioen', 'woud', 'wacht', 'repeteer', 'magier', 'goudmijn', 'vaandel', 'tovenaar'] },
      paden: [
        [[4, -1], [4, 3], [12, 3], [12, 6], [17, 6], [17, 2], [22, 2], [22, 9], [29, 9]],
        [[-1, 9], [3, 9], [3, 12], [9, 12], [9, 9], [29, 9]],
        [[4, 18], [4, 15], [12, 15], [12, 12], [17, 12], [17, 16], [22, 16], [22, 9], [29, 9]]], deco: { boom: 10, rots: 4, huis: [[26, 3.5], [26, 14.5]] } },
    { id: 'wolkenpas', naam: 'De Wolkenpas', niveau: 'Gemiddeld', thema: 'berg', twist: '🦅 Luchtaanval: al vroeg veel vliegende vijanden',
      regel: { lucht: 4, luchtVanaf: 6 }, paden: [[[-1, 14], [9, 14], [9, 9], [3, 9], [3, 4], [16, 4], [16, 13], [24, 13], [24, 4], [29, 4]]], deco: { rots: 12, den: 8 } },
    { id: 'ijsmeren', naam: 'De IJsmeren', niveau: 'Gevorderd', thema: 'ijs', twist: '⛸️ Glad ijs: alle lopende vijanden zijn sneller',
      regel: { glad: 1.2 }, paden: [[[-1, 8], [12, 8], [12, 2], [24, 2], [24, 15], [8, 15], [8, 12], [29, 12]]],
      deco: { vijver: [[4, 3.5, 2.2], [18, 4.4, 1.6], [5, 13.5, 1.5], [28.5, 6, 2]], den: 10, rots: 4 } },
    { id: 'nachtbos', naam: 'Het Nachtbos', niveau: 'Gevorderd', thema: 'nacht', twist: '🌫️ Mist: je torens zien 15% minder ver (de Ballista niet)',
      beperk: '🔒 Stil in het bos: geen Kanon, Raketwerper of Vuurpot', regel: { mist: 0.85, niet: ['kanon', 'raket', 'vuur'] }, paden: [[[-1, 4], [5, 4], [5, 14], [11, 14], [11, 4], [17, 4], [17, 14], [23, 14], [23, 4], [29, 4], [29, 10]]], deco: { den: 18, boom: 6, rots: 4 } },
    { id: 'ruine', naam: 'De Oude Ruïne', niveau: 'Gevorderd', thema: 'ruine', twist: '🧱 Weinig plek tussen de muren, maar 30% meer goud na elke golf',
      beperk: '🔒 Oude wapens: alleen Boogschutter, Kanon, Ballista, Torenwacht en Valstrikbouwer', regel: { golfgeld: 1.3, alleen: ['boog', 'kanon', 'ballista', 'wacht', 'valstrik', 'goudmijn', 'vaandel'] }, paden: [[[-1, 13], [7, 13], [7, 4], [14, 4], [14, 13], [21, 13], [21, 4], [27, 4], [27, 9], [29, 9]]],
      deco: { muur: [[3, 4, 1.4], [3, 9, 1.4], [3.5, 15.5, 1.2], [10.5, 6.5, 1.5], [10.5, 10.5, 1.5], [10.5, 1.3, 1], [10.5, 15.5, 1.2], [17.5, 1.5, 1.2], [17.5, 6.5, 1.5], [17.5, 10.5, 1.5], [14, 16.3, 1], [24, 7, 1.4], [24, 11, 1.2], [24.3, 1.3, 1], [24.5, 15.5, 1.3], [30, 14.5, 1.2], [29.8, 3, 1], [6.5, 1.2, 1]], boom: 5, rots: 3 } },
    { id: 'vulkaan', naam: 'De Vulkaan', niveau: 'Expert', thema: 'lava', twist: '🦎 Een spiraal rond het lavameer, vol vuursalamanders, met 30% meer vijanden',
      regel: { vuur: 4, vuurVanaf: 8, veel: 1.3 }, paden: [[[-1, 1], [30, 1], [30, 16], [2, 16], [2, 5], [26, 5], [26, 12], [7, 12], [7, 9], [13, 9]]],
      deco: { lava: [[19.5, 8.5, 2.3], [16, 14, 0.9], [16, 3, 0.9], [28.3, 8.5, 0.6]], vijver: [[4.5, 8.5, 1.1]], rots: 10 } },
    { id: 'burcht', naam: 'De Drakenburcht', niveau: 'Expert', thema: 'burcht', twist: '🐉 Elke baas is een draak (op golf 10 een jonge), en er vliegt van alles',
      beperk: '🔒 Zware wapens tegen draken: geen Boogschutter, IJskristal, Vuurpot of Woudloper', regel: { baas: 'draak', lucht: 2, golfgeld: 1.15, alleen: ['ballista', 'kanon', 'wacht', 'griffioen', 'vulkaan', 'raket', 'repeteer', 'magier', 'valstrik', 'bliksem', 'goudmijn', 'vaandel', 'tovenaar'] }, paden: [
        [[-1, 2], [9, 2], [9, 7], [18, 7], [18, 9], [28, 9]],
        [[-1, 16], [9, 16], [9, 11], [18, 11], [18, 9], [28, 9]]],
      deco: { lava: [[4, 5.2, 1.6], [4, 12.8, 1.6], [14, 3.4, 1.2], [14, 14.6, 1.2]], vijver: [[23.5, 6, 1.6], [23.5, 12, 1.6]], rots: 8 } }
  ];
  /** Volgorde in het menu (van makkelijk naar moeilijk) en welke kaart de volgende opent. Index = plek in KAARTEN (blijft vast: medailles). */
  const VOLG = [0, 1, 10, 2, 11, 3, 12, 4, 5, 14, 6, 15, 7, 13, 16, 17, 8, 18, 9, 19];
  const THEMA = {
    gras: { grond: ['#6fae4a', '#63a142', '#7bba52'], pad: '#c9a46a', rand: '#a8834a' },
    bos: { grond: ['#4f8a3a', '#467f33', '#5a9843'], pad: '#b89462', rand: '#8a6a3a' },
    moeras: { grond: ['#5d7d43', '#53723b', '#6a8a4c'], pad: '#8f7a52', rand: '#6a5a3a' },
    sneeuw: { grond: ['#e8eef4', '#dbe4ee', '#f4f7fa'], pad: '#a9b4c2', rand: '#8794a6' },
    zand: { grond: ['#e2c27c', '#d8b56c', '#ecd08e'], pad: '#b8905a', rand: '#96703e' },
    lava: { grond: ['#4a3a36', '#40322e', '#56443f'], pad: '#8a6a54', rand: '#5e463a' },
    strand: { grond: ['#ecd9a4', '#e4cf96', '#f3e3b5'], pad: '#b08356', rand: '#7a5530' },
    herfst: { grond: ['#b8943e', '#aa8638', '#c6a24c'], pad: '#9a7a52', rand: '#6e5232' },
    eiland: { grond: ['#7cbc56', '#70ae4c', '#88c862'], pad: '#d9c08a', rand: '#a88c58' },
    berg: { grond: ['#8a9a7a', '#7f8f70', '#96a686'], pad: '#b0a48c', rand: '#857a64' },
    ijs: { grond: ['#dcecf6', '#cfe2ef', '#e8f3fa'], pad: '#9fb4c8', rand: '#7a92aa' },
    nacht: { grond: ['#2e4a3a', '#284234', '#355342'], pad: '#6a5e4c', rand: '#4a4134' },
    ruine: { grond: ['#7f9a5e', '#748f56', '#8aa668'], pad: '#a89c86', rand: '#7a705e' },
    burcht: { grond: ['#4b4650', '#433e48', '#55505a'], pad: '#8a7f72', rand: '#5e554c' }
  };
  const MOEILIJK = {
    m: { naam: 'Makkelijk', golven: 40, levens: 200, prijs: 0.85, hp: 1, baas: 0.75, snel: 1, sterren: 1, e: '🥉' },   // baas: bazen iets minder taai, zodat een beginner de laatste baas ook haalt
    n: { naam: 'Normaal', golven: 60, levens: 150, prijs: 1, hp: 1, laat: 0.006, snel: 1, sterren: 2, e: '🥈' },
    z: { naam: 'Moeilijk', golven: 80, levens: 100, prijs: 1.08, hp: 1.1, laat: 0.015, snel: 1.06, sterren: 3, e: '🥇' },   // laat: vanaf golf 40 per golf zoveel taaier (Wouter haalde golf 80 zonder iets te veranderen)
    // vierde stand (19 dec 2026): pas open als je de kaart op moeilijk hebt gewonnen
    l: { naam: 'Legende', golven: 100, levens: 60, prijs: 1.15, hp: 1.3, laat: 0.02, snel: 1.1, sterren: 4, e: '💎', na: 'z' }
  };
  const STARTGELD = 650;

  // ------------------------------------------------------------------ vijanden
  // hp = levenspunten op golf 1 (later sterker), snel = beeldpunten per seconde, lek = levens die je verliest als hij je kasteel haalt.
  const VIJANDEN = {
    slijm: { naam: 'Slijmpje', hp: 2, snel: 55, geld: 2, lek: 1, r: 9, uitleg: 'Zwak en traag. Komen in grote groepen.' },
    rat: { naam: 'Reuzenrat', hp: 3, snel: 95, geld: 2, lek: 1, r: 9, e: '🐀', uitleg: 'Snel, maar valt makkelijk om.' },
    goblin: { naam: 'Goblin', hp: 8, snel: 60, geld: 4, lek: 2, r: 11, e: '👺', uitleg: 'De gewone soldaat van het leger.' },
    warg: { naam: 'Warg', hp: 9, snel: 112, geld: 5, lek: 2, r: 11, e: '🐺', uitleg: 'Snelle wolf. Zet er iets tegen dat afremt.' },
    vleer: { naam: 'Vleermuis', hp: 7, snel: 85, geld: 5, lek: 2, r: 10, e: '🦇', vliegt: true, uitleg: 'Vliegt. Kanonnen raken hem niet.' },
    slijmbal: { naam: 'Slijmbal', hp: 6, snel: 52, geld: 2, lek: 3, r: 12, splits: ['slijm', 2], uitleg: 'Valt uit elkaar in 2 slijmpjes.' },
    reuzenslijm: { naam: 'Reuzenslijm', hp: 14, snel: 44, geld: 3, lek: 7, r: 16, splits: ['slijmbal', 2], uitleg: 'Valt uit elkaar in 2 slijmballen, die weer uit elkaar vallen.' },
    ridder: { naam: 'Zwarte ridder', hp: 22, snel: 50, geld: 8, lek: 4, r: 12, e: '🛡️', pantser: true, uitleg: 'Pantser: pijlen en schichten ketsen af. Kanon, vuur, ijs en bliksem werken wel.' },
    ork: { naam: 'Ork', hp: 45, snel: 42, geld: 10, lek: 5, r: 13, e: '👹', uitleg: 'Taai. Heeft veel schade nodig.' },
    sjamaan: { naam: 'Goblin-sjamaan', hp: 20, snel: 48, geld: 10, lek: 3, r: 11, e: '🧙', heelt: true, uitleg: 'Geneest de vijanden om zich heen. Eerst uitschakelen!' },
    stormvogel: { naam: 'Stormvogel', hp: 10, snel: 108, geld: 5, lek: 2, r: 10, e: '🐦', vliegt: true, uitleg: 'Snelle vliegende vijand die in zwermen komt. Alleen torens die de lucht raken, helpen.' },
    salamander: { naam: 'Vuursalamander', hp: 24, snel: 66, geld: 8, lek: 3, r: 12, e: '🦎', vuurvast: true, uitleg: 'Vuur en lava doen hem niets. Water (de Kraken) doet dubbel.' },
    sluiper: { naam: 'Sluipgoblin', hp: 14, snel: 62, geld: 5, lek: 2, r: 10, e: '🥷', verborgen: true, uitleg: 'Verborgen: alleen torens die verborgen vijanden zien mikken op hem (Woudloper, Torenwacht met Wachtvuur, Magiër met Derde oog …). Ontploffingen, klemmen, ijs en vuur raken hem wel.' },
    schim: { naam: 'Schim', hp: 34, snel: 48, geld: 10, lek: 4, r: 12, e: '👻', vliegt: true, verborgen: true, uitleg: 'Verborgen én vliegend. Je hebt een toren nodig die verborgen vijanden ziet en vliegers raakt.' },
    wyvern: { naam: 'Wyvern', hp: 60, snel: 46, geld: 15, lek: 6, r: 15, e: '🐲', vliegt: true, uitleg: 'Taaie vliegende draak. Je hebt sterke torens tegen de lucht nodig.' },
    golem: { naam: 'Steengolem', hp: 170, snel: 30, geld: 25, lek: 10, r: 16, e: '🗿', ijsvast: true, scherpHalf: true, uitleg: 'Heel taai, niet af te remmen of te bevriezen, pijlen doen maar half zoveel.' },
    trol: { naam: 'Bergtrol', hp: 70, snel: 26, geld: 250, lek: 1000, r: 22, e: '🧌', baas: true, uitleg: 'Baas. Laat je hem door, dan is het spel voorbij.' },
    draak: { naam: 'Draak', hp: 300, snel: 23, geld: 700, lek: 1000, r: 26, e: '🐉', baas: true, uitleg: 'De grote baas. Laat je hem door, dan is het spel voorbij.' }
  };
  // Hoe sterk een vijand telt bij het samenstellen van een golf.
  // Balans (19 dec 2026): ± 2 levenspunten per waardepunt, met een toeslag voor lastige eigenschappen
  // (vliegt/pantser/geneest +30%, niet af te remmen/half van pijlen +25%, vuurvast +20%, heel snel +20%). Zie tools/bolwerk/balans.js.
  const WAARDE = { slijm: 1, rat: 1.6, goblin: 4, warg: 5, vleer: 4.5, slijmbal: 5, reuzenslijm: 16, ridder: 13, ork: 21, sjamaan: 12, golem: 150, stormvogel: 6.5, salamander: 14, wyvern: 36, sluiper: 5, schim: 14 };
  /** Hoeveel er hooguit in één groep zitten (genezers en golems in drommen zijn niet leuk meer). */
  const MAXGROEP = { sjamaan: 15, golem: 6, wyvern: 20, sluiper: 40, schim: 20 };
  const VANAF = { slijm: 1, rat: 3, goblin: 4, warg: 8, vleer: 10, slijmbal: 6, reuzenslijm: 13, ridder: 15, ork: 18, sjamaan: 22, golem: 28, stormvogel: 14, salamander: 19, wyvern: 32, sluiper: 21, schim: 42 };

  const W = 960, H = 540, G = 30, PADBREED = 36, TORENR = 15;

  // ------------------------------------------------------------------ smidse (blijvende verbeteringen met sterren)
  const SMIDSE = [
    { id: 'geld1', n: 'Volle schatkist', e: '🪙', p: 3, t: 'Begin elk spel met 150 goud extra' },
    { id: 'goudmijn', n: 'Goudmijn vrijspelen', e: '💰', p: 4, t: 'De Goudmijn kun je bouwen' },
    { id: 'muur', n: 'Dikke muren', e: '🧱', p: 4, t: '20% meer levens' },
    { id: 'verkoop', n: 'Eerlijke handel', e: '⚖️', p: 4, t: 'Verkopen geeft 85% terug in plaats van 70%' },
    { id: 'vaandel', n: 'Vaandeldrager vrijspelen', e: '🚩', p: 5, t: 'De Vaandeldrager kun je bouwen' },
    { id: 'golfgeld', n: 'Oorlogskas', e: '📯', p: 5, t: '25% meer goud na elke golf' },
    { id: 'geld2', n: 'Rijke schatkist', e: '👑', p: 6, t: 'Nog eens 250 goud extra bij de start', na: 'geld1' },
    { id: 'raket', n: 'Raketwerper vrijspelen', e: '🚀', p: 5, t: 'Raketten die neerkomen waar jij wilt' },
    { id: 'valstrik', n: 'Valstrikbouwer vrijspelen', e: '🪤', p: 4, t: 'Klemmen op de weg, ook tegen verborgen vijanden' },
    { id: 'magier', n: 'Magiër vrijspelen', e: '🧙', p: 5, t: 'Toverballen door pantser, vuur, bliksem of schaduw' },
    { id: 'repeteer', n: 'Repeteerboog vrijspelen', e: '⚙️', p: 5, t: 'Razendsnel rechtdoor in jouw richting' },
    { id: 'schip', n: 'Luchtschip vrijspelen', e: '🎈', p: 6, t: 'Vliegt zelf achter de vijanden aan' },
    { id: 'tovenaar', n: 'Tovenaar vrijspelen', e: '🔮', p: 6, t: 'Betovert torens in de buurt en maakt goud' },
    { id: 'bliksem', n: 'Bliksemtoren vrijspelen', e: '⚡', p: 8, t: 'De zware Bliksemtoren kun je bouwen' },
    { id: 'korting', n: 'Gildekorting', e: '🔨', p: 8, t: 'Alle torens en upgrades 6% goedkoper' },
    { id: 'muur2', n: 'Stenen wallen', e: '🏰', p: 7, t: 'Nog eens 20% meer levens', na: 'muur' },
    { id: 'geld3', n: 'Koninklijke schatkist', e: '💎', p: 9, t: 'Nog eens 350 goud extra bij de start', na: 'geld2' }
  ];
  const ALTIJD = ['boog', 'kanon', 'ijs', 'vuur', 'ballista', 'griffioen', 'woud', 'wacht', 'kraken', 'vulkaan'];   // de rest via de smidse
  const torenOpen = (soort, smidse) => ALTIJD.includes(soort) || !!(smidse && smidse[soort]);

  // ------------------------------------------------------------------ hulp
  function rng(seed) {
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const afst2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
  function segAfst(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  /** Paden van een kaart in beeldpunten, met lengtes. */
  function bouwPaden(K) {
    return K.paden.map(p => {
      const pt = p.map(([x, y]) => [x * G + G / 2, y * G + G / 2]);
      const len = [0];
      for (let i = 1; i < pt.length; i++) len.push(len[i - 1] + Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]));
      return { pt, len, tot: len[len.length - 1] };
    });
  }
  function punt(P, d) {
    if (d <= 0) return P.pt[0];
    if (d >= P.tot) return P.pt[P.pt.length - 1];
    let i = 1; while (P.len[i] < d) i++;
    const f = (d - P.len[i - 1]) / (P.len[i] - P.len[i - 1]), a = P.pt[i - 1], b = P.pt[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  /** De langste weg van een kaart (daar loopt een baas). */
  const langste = kaart => { const P = paden(kaart); let b = 0; P.forEach((p, i) => { if (p.tot > P[b].tot) b = i; }); return b; };
  const padCache = new Map();
  function paden(kaart) { if (!padCache.has(kaart)) padCache.set(kaart, bouwPaden(KAARTEN[kaart])); return padCache.get(kaart); }
  /** Golvende kustlijn van een zee: hoe ver de zee op plek t (x of y) de kaart in komt. */
  const kust = (z, t) => z.diep + Math.sin(t / 47) * 9 + Math.sin(t / 19 + 1) * 4;
  /** Ligt (x, y) in zee z? marge > 0: zoveel beeldpunten ván de kust af (de zee in). */
  function inZee(z, x, y, marge) {
    const m = marge || 0;
    if (z.kant === 'onder') return y > H - kust(z, x) + m;
    if (z.kant === 'boven') return y < kust(z, x) - m;
    if (z.kant === 'links') return x < kust(z, y) - m;
    return x > W - kust(z, y) + m;
  }
  /** Ligt (x, y) in een vijver of lavaplas d (ovaal zoals getekend), met marge beeldpunten van de rand af? */
  const inPlas = (d, x, y, marge) => { const r = d.r - (marge || 0); return r > 0 && (x - d.x) ** 2 + ((y - d.y) / 0.8) ** 2 <= r * r; };
  /** Bomen, rotsen en water (vast per kaart): [{ s, x, y, r }] in beeldpunten. r = waar je niet mag bouwen. */
  const decoCache = new Map();
  function deco(kaart) {
    if (decoCache.has(kaart)) return decoCache.get(kaart);
    const K = KAARTEN[kaart], uit = [], R = rng(1000 + kaart * 77);
    const zeeen = (K.deco && K.deco.zee || []).map(([kant, diep]) => ({ s: 'zee', kant, diep: diep * G, x: 0, y: 0, r: 0 }));
    uit.push(...zeeen);
    const vrij = vrijTest(kaart, zeeen, uit);
    for (const [s, v] of Object.entries(K.deco || {})) {
      if (s === 'zee') continue;
      if (Array.isArray(v)) { for (const [x, y, r] of v) uit.push({ s, x: x * G + G / 2, y: y * G + G / 2, r: (r || 1) * G }); continue; }
      strooi(uit, s, v, R, vrij);
    }
    decoCache.set(kaart, uit);
    return uit;
  }
  /** Straal van een los versiersel dat willekeurig over de kaart gestrooid wordt. */
  const DECO_R = { rots: 11, riet: 9, cactus: 10, palm: 12 };
  /** v stuks van soort s op vrije plekken neerzetten (hooguit 600 pogingen). */
  function strooi(uit, s, v, R, vrij) {
    let n = 0, poging = 0;
    const r = DECO_R[s] || 13;
    while (n < v && poging++ < 600) { const x = 20 + R() * (W - 40), y = 20 + R() * (H - 40); if (vrij(x, y, r)) { uit.push({ s, x, y, r }); n++; } }
  }
  /** Toets voor een vrije plek met straal r: binnen het veld, niet in zee, niet op de weg, niet bij het kasteel en niet op ander versiersel. */
  function vrijTest(kaart, zeeen, uit) {
    const P = paden(kaart), eind = P[0].pt[P[0].pt.length - 1];
    const binnen = (x, y, r) => x > r && x < W - r && y > r && y < H - r;
    const naastWeg = (x, y, r) => P.every(p => p.pt.every((a, i) => i === 0 || segAfst(x, y, a[0], a[1], p.pt[i - 1][0], p.pt[i - 1][1]) > PADBREED / 2 + r + 4));
    return (x, y, r) => binnen(x, y, r) && !zeeen.some(z => inZee(z, x, y, -r - 4)) && naastWeg(x, y, r)
      && afst2(x, y, eind[0], eind[1]) > 60 * 60 && uit.every(d => Math.hypot(d.x - x, d.y - y) > d.r + r + 2);
  }

  // ------------------------------------------------------------------ golven
  const BAASGOLF = n => n % 10 === 0;
  /** Levens van een baas op golf n (tussen de vaste punten in rekenen we door). */
  // Balans (19 dec 2026): bazen ± ×1,7 per tien golven, afgestemd op wat een sterke speler aan schade op een baas kan zetten (was ×2,5). Zie tools/bolwerk/balans.js.
  const BAASHP = { trol: [[10, 40], [30, 300], [40, 440], [50, 760], [70, 2400], [90, 6600]], draak: [[20, 150], [40, 550], [60, 1380], [80, 4400], [100, 10000]] };   // 27 dec: na golf 40 iets minder taai, zodat een baas ook zonder Ballista te doen is
  function baasHp(soort, n) {
    const l = BAASHP[soort];
    if (n <= l[0][0]) return l[0][1];
    for (let i = 1; i < l.length; i++) if (n <= l[i][0]) { const [a, ha] = l[i - 1], [b, hb] = l[i]; return Math.round(ha * Math.pow(hb / ha, (n - a) / (b - a))); }
    const [a, ha] = l[l.length - 1]; return Math.round(ha * Math.pow(1.05, n - a));
  }
  function schaal(n) { return 1 + Math.max(0, n - 25) * 0.04 + Math.max(0, n - 45) * 0.06 + Math.max(0, n - 65) * 0.07; }   // balans 19 dec: na golf 65 was 0,1
  /** De vijanden van golf n: [{ v: soort, n: aantal, tus: seconden ertussen, start: seconden }]. Vast per golfnummer. */
  /** De eerste vijf golven liggen vast: [soort, aantal, seconden ertussen] per groep. */
  const VASTE_GOLF = { 1: [['slijm', 14, 0.9]], 2: [['slijm', 22, 0.7]], 3: [['slijm', 14, 0.6], ['rat', 6, 1.2]], 4: [['goblin', 6, 1.4], ['slijm', 16, 0.5]], 5: [['rat', 18, 0.5], ['goblin', 6, 1.2]] };
  function golf(n, K) {
    if (VASTE_GOLF[n]) return VASTE_GOLF[n].map(([v, a, t], i) => ({ v, n: a, tus: t, start: i * 3 }));
    const R = rng(n * 7919 + 13), uit = [], rg = (K && K.regel) || {};
    let budget = startBudget(n, rg, uit);
    const rush = n % 7 === 0;   // af en toe een golf met heel veel snelle vijanden
    const kiesSoort = soortKiezer(n, rg, R, rush);
    const groepen = n < 12 ? 2 : n < 30 ? 3 : 4;
    for (let g = 0; g < groepen && budget > 2; g++) {
      const v = kiesSoort(g);
      const deel = g === groepen - 1 ? budget : budget * (0.3 + R() * 0.35);
      const groep = golfGroep(v, deel, rush && g === 0, g, R);
      uit.push(groep);
      budget -= groep.n * WAARDE[v];
    }
    return uit;
  }
  /** Hoeveel 'waarde' aan vijanden golf n krijgt; op een baasgolf gaat de baas er eerst in (en blijft er minder over). */
  function startBudget(n, rg, uit) {
    let budget = 6 + 3.5 * n + 0.38 * n * n;
    if (BAASGOLF(n)) {
      const baas = rg.baas || (n % 20 === 0 ? 'draak' : 'trol');
      uit.push({ v: baas, n: 1 + (n >= 70 ? 1 : 0), tus: 6, start: 8 });
      budget *= 0.55;
    }
    return rg.veel ? budget * rg.veel : budget;
  }
  /** Kiest de soort voor groep g van golf n: de eerste groep vaak een van de nieuwste soorten. Op sommige kaarten komen
      vliegers of salamanders eerder en vaker. */
  function soortKiezer(n, rg, R, rush) {
    const vanaf = v => Math.min(VANAF[v], VIJANDEN[v].vliegt && rg.luchtVanaf ? (v === 'wyvern' ? rg.luchtVanaf + 14 : rg.luchtVanaf) : 99, VIJANDEN[v].vuurvast && rg.vuurVanaf ? rg.vuurVanaf : 99);
    const gewicht = v => (VIJANDEN[v].vliegt ? rg.lucht || 1 : 1) * (VIJANDEN[v].vuurvast ? rg.vuur || 1 : 1);
    const trek = lijst => { let som = lijst.reduce((a, v) => a + gewicht(v), 0), x = R() * som; for (const v of lijst) { x -= gewicht(v); if (x <= 0) return v; } return lijst[lijst.length - 1]; };
    const uitLijst = lijst => (rg.lucht || rg.vuur ? trek(lijst) : lijst[Math.floor(R() * lijst.length)]);
    const soorten = Object.keys(VANAF).filter(v => vanaf(v) <= n);
    const nieuwste = soorten.filter(v => vanaf(v) > n - 8);
    return g => {
      if (rush && g === 0) return n >= 8 ? 'warg' : 'rat';
      return g === 0 && nieuwste.length && R() < 0.6 ? uitLijst(nieuwste) : uitLijst(soorten);
    };
  }
  /** Eén groep van soort v voor een budget `deel`; in een rush-groep komen ze dichter op elkaar. */
  function golfGroep(v, deel, rush, g, R) {
    const aantal = Math.max(1, Math.min(MAXGROEP[v] || 140, Math.round(deel / WAARDE[v])));
    const tus = Math.max(0.12, Math.min(1.6, (rush ? 14 : 26) / aantal + 0.08)) * (VIJANDEN[v].hp > 40 ? 2 : 1);
    return { v, n: aantal, tus: Math.min(tus, 2.5), start: g * (2 + R() * 4) };
  }

  const api = { KAARTEN, VOLG, THEMA, MOEILIJK, STARTGELD, VIJANDEN, WAARDE, MAXGROEP, VANAF, W, H, G, PADBREED, TORENR, SMIDSE, ALTIJD, torenOpen, afst2, segAfst, punt, langste, paden, kust, inZee, inPlas, deco, BAASGOLF, baasHp, schaal, golf };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.BolwerkKaarten = api;
})(typeof window !== 'undefined' ? window : globalThis);
