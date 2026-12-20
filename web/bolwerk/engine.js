/* W2 Apps — Bolwerk: torenverdediging rond je kasteel (december 2026).

   De spelregels, los van het scherm (ook te gebruiken in node voor tests):
     Bolwerk.nieuw({ kaart, moeilijk, smidse }) → staat S
     Bolwerk.magHier(S, x, y) / plaats(S, soort, x, y) / upgrade(S, toren, pad) / verkoop(S, toren)
     Bolwerk.startGolf(S) en Bolwerk.stap(S, dt) laten de tijd lopen.
   Het veld is 960 × 540 (32 × 18 vakjes van 30). Vijanden lopen over een pad van punten; torens schieten erop.
   Upgrades: 3 paden van 5 stappen; één pad mag tot 5, een tweede tot 2, het derde blijft dicht. */
(function (root) {
  'use strict';
  const W = 960, H = 540, G = 30, PADBREED = 36, TORENR = 15;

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
    { id: 'vulkaan', naam: 'De Vulkaan', niveau: 'Expert', thema: 'lava', twist: '🦎 Een spiraal rond het lavameer, vol vuursalamanders',
      regel: { vuur: 4, vuurVanaf: 8 }, paden: [[[-1, 1], [30, 1], [30, 16], [2, 16], [2, 5], [26, 5], [26, 12], [7, 12], [7, 9], [13, 9]]],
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
    n: { naam: 'Normaal', golven: 60, levens: 150, prijs: 1, hp: 1, laat: 0.005, snel: 1, sterren: 2, e: '🥈' },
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

  // ------------------------------------------------------------------ torens
  // Een upgrade is { n: naam, p: prijs, t: uitleg, m: wijziging }. In m: getallen tellen op, behalve de sleutels in ZET (hoogste telt) en X (vermenigvuldigen).
  const TORENS = {
    boog: {
      naam: 'Boogschutter', e: '🏹', prijs: 200, kl: '#8a5a2a', uitleg: 'Schiet snel pijlen. Raakt ook vliegende vijanden.',
      meester: { n: 'Meesterschutter', p: 15000, t: '2× zo zware pijlen, 50% sneller, door pantser', m: { schadeX: 2, tempoX: 1.5, pantser: true }, drempel: 20000 },
      st: { bereik: 115, tempo: 1.3, schade: 1, door: 2, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520 },
      paden: [
        { n: 'Scherpe punten', u: [
          { n: 'Stalen punten', p: 140, t: '+1 schade', m: { schade: 1 } },
          { n: 'Doorboorders', p: 220, t: 'Pijlen gaan door 2 vijanden extra', m: { door: 2 } },
          { n: 'Pantserbrekers', p: 480, t: 'Raakt ook gepantserde ridders, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Meesterschutter', p: 1400, t: '+3 schade, pijlen gaan nog verder door', m: { schade: 3, door: 3 } },
          { n: 'Woudlegende', p: 5200, t: 'Enorme pijlen: +8 schade en veel sneller', m: { schade: 8, door: 6, tempoX: 1.5 } }] },
        { n: 'Snelle handen', u: [
          { n: 'Snelle handen', p: 120, t: 'Schiet 25% sneller', m: { tempoX: 1.25 } },
          { n: 'Nog sneller', p: 200, t: 'Schiet nog 30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele pijl', p: 600, t: 'Schiet 2 pijlen tegelijk', m: { multi: 2 } },
          { n: 'Pijlenregen', p: 1600, t: 'Een waaier van 5 pijlen', m: { multi: 5, tempoX: 1.2 } },
          { n: 'Stormboog', p: 6000, t: 'Een storm van pijlen: 2,5× zo snel', m: { tempoX: 2.5, schade: 2 } }] },
        { n: 'Valkenoog', u: [
          { n: 'Hoge toren', p: 100, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Valkenoog', p: 180, t: 'Nog groter bereik, snellere pijlen', m: { bereik: 25, kogelSnelX: 1.4 } },
          { n: 'Brandpijlen', p: 550, t: 'Pijlen steken vijanden in brand (ook ridders)', m: { brandDps: 1.5, brandDuur: 3 } },
          { n: 'Vuurregen', p: 1500, t: 'Fellere brand en +2 schade', m: { brandDps: 4, schade: 2 } },
          { n: 'Zonneschutter', p: 5500, t: 'Pijlen van zonnevuur', m: { schade: 6, brandDps: 12, bereik: 40 } }] }
      ]
    },
    kanon: {
      naam: 'Kanon', e: '💣', prijs: 450, kl: '#4a4a52', uitleg: 'Kogels ontploffen en raken een groepje. Werkt tegen pantser, niet tegen vliegende vijanden.',
      meester: { n: 'Belegeringskanon', p: 18000, t: 'Kogels 2,6× zo zwaar', m: { schadeX: 2.6 }, drempel: 25000 },
      st: { bereik: 105, tempo: 0.75, schade: 1, door: 14, splash: 36, soort: 'boem', pantser: true, kogel: 'bal', kogelSnel: 380 },
      paden: [
        { n: 'Grotere kogels', u: [
          { n: 'Grotere kogels', p: 300, t: 'Grotere ontploffing', m: { splash: 12, door: 8 } },
          { n: 'Zwaarder kruit', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Clusterbom', p: 900, t: 'Elke kogel valt uiteen in 4 kleine bommen', m: { cluster: 4 } },
          { n: 'Verwoester', p: 2600, t: '+4 schade, nog grotere klap', m: { schade: 4, splash: 15, door: 15 } },
          { n: 'Vuurberg', p: 9000, t: 'Vernietigend: +12 schade, dubbel tegen bazen', m: { schade: 12, splash: 20, baasx: 2, door: 20 } }] },
        { n: 'Snel laden', u: [
          { n: 'Snel laden', p: 250, t: 'Schiet 30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele loop', p: 450, t: 'Schiet nog 40% sneller', m: { tempoX: 1.4 } },
          { n: 'Luchtafweer', p: 700, t: 'Raakt nu ook vliegende vijanden', m: { lucht: true } },
          { n: 'Kanonnade', p: 2200, t: 'Schiet 2× zo snel', m: { tempoX: 2 } },
          { n: 'Donderbatterij', p: 7500, t: 'Weer 2× zo snel en +4 schade', m: { tempoX: 2, schade: 4 } }] },
        { n: 'Schokgolf', u: [
          { n: 'Verder schieten', p: 200, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Schokgolf', p: 350, t: 'Geraakte vijanden lopen even langzamer', m: { traagF: 0.7, traagDuur: 1 } },
          { n: 'Verdovende knal', p: 1100, t: 'Geraakte vijanden staan even stil', m: { verdoof: 0.6 } },
          { n: 'Aardbeving', p: 3000, t: 'Langer verdoofd, grotere klap, +2 schade', m: { verdoof: 1, splash: 20, schade: 2 } },
          { n: 'Bergsplijter', p: 8500, t: '+8 schade en lang verdoofd', m: { verdoof: 1.5, schade: 8 } }] }
      ]
    },
    ijs: {
      naam: 'IJskristal', e: '❄️', prijs: 350, kl: '#5aa8d8', uitleg: 'Een koude golf remt alle vijanden in de buurt af.',
      meester: { n: 'Eeuwige winter', p: 16000, t: 'Bijna stilstand, vijanden worden bros, ook bazen worden trager', m: { traagF: 0.3, bros: 3, baasTraag: true, schadeX: 2, tempoX: 1.3 }, drempel: 8000 },
      st: { bereik: 80, tempo: 0.6, schade: 0, door: 40, soort: 'ijs', golf: true, lucht: true, pantser: true, traagF: 0.55, traagDuur: 1.6 },
      paden: [
        { n: 'Diepvries', u: [
          { n: 'Kouder', p: 200, t: 'Remt sterker en langer af', m: { traagF: 0.42, traagDuur: 0.5 } },
          { n: 'IJspegels', p: 350, t: 'De kou doet ook schade', m: { schade: 0.5 } },
          { n: 'Bevriezen', p: 900, t: 'Vijanden vriezen even helemaal vast', m: { verdoof: 0.8 } },
          { n: 'Poolstorm', p: 2500, t: '+3 schade, groter bereik', m: { schade: 3, bereik: 20 } },
          { n: 'Eeuwige winter', p: 8000, t: '+8 schade, lang bevroren, heel groot bereik', m: { schade: 8, verdoof: 1.6, bereik: 50 } }] },
        { n: 'IJsscherven', u: [
          { n: 'Grotere kristal', p: 180, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Snelle golven', p: 300, t: 'Koude golven 40% vaker', m: { tempoX: 1.4 } },
          { n: 'Bros ijs', p: 1000, t: 'Afgeremde vijanden krijgen +1 schade van álle torens', m: { bros: 1, schade: 1 } },
          { n: 'Scherven', p: 2200, t: '+3 schade, vaker', m: { schade: 3, tempoX: 1.3 } },
          { n: 'Kristalkoning', p: 7000, t: 'Heel bros: +3 extra schade van alle torens', m: { bros: 3, schade: 6 } }] },
        { n: 'IJsmuur', u: [
          { n: 'Lang koud', p: 150, t: 'Afremmen duurt langer', m: { traagDuur: 1 } },
          { n: 'Koude adem', p: 400, t: 'Koude golven 25% vaker', m: { tempoX: 1.25 } },
          { n: 'Mammoetijs', p: 1100, t: 'Remt ook bazen en golems af', m: { baasTraag: true } },
          { n: 'IJsvlakte', p: 2600, t: 'Remt veel sterker af, groter bereik', m: { traagF: 0.3, bereik: 25 } },
          { n: 'Gletsjer', p: 6500, t: 'Bijna stilstand, +4 schade', m: { traagF: 0.18, traagDuur: 2, schade: 4 } }] }
      ]
    },
    vuur: {
      naam: 'Vuurpot', e: '🔥', prijs: 500, kl: '#c8502a', uitleg: 'Een vlammenzee rond de toren. Werkt tegen pantser en vliegende vijanden.',
      meester: { n: 'Drakenadem', p: 18000, t: 'Vuur 2× zo heet, groter bereik, smelt pantser', m: { schadeX: 2, brandDpsX: 2, tempoX: 1.3, bereik: 30, smelt: true }, drempel: 40000 },
      st: { bereik: 68, tempo: 2, schade: 0.3, door: 40, soort: 'vuur', golf: true, lucht: true, pantser: true, brandDps: 0.5, brandDuur: 2 },
      paden: [
        { n: 'Heter', u: [
          { n: 'Heter vuur', p: 250, t: 'Meer schade', m: { schade: 0.3 } },
          { n: 'Blauwe vlam', p: 450, t: 'Nog heter, fellere brand', m: { schade: 0.5, brandDps: 1 } },
          { n: 'Lavapot', p: 1100, t: 'Gloeiende lava: +1 schade', m: { schade: 1 } },
          { n: 'Inferno', p: 3200, t: '+2 schade, felle brand', m: { schade: 2, brandDps: 4 } },
          { n: 'Zonnevlam', p: 10000, t: 'Vuur van de zon', m: { schade: 6, brandDps: 12 } }] },
        { n: 'Grote vlam', u: [
          { n: 'Lange vlam', p: 200, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Blaasbalg', p: 400, t: '30% vaker', m: { tempoX: 1.3 } },
          { n: 'Vuurring', p: 1000, t: 'Nog groter bereik', m: { bereik: 25 } },
          { n: 'Vuurstorm', p: 2800, t: '50% vaker, groter bereik', m: { tempoX: 1.5, bereik: 20 } },
          { n: 'Feniks', p: 9000, t: 'Een vurige vogel: alles groter', m: { bereik: 40, schade: 3, tempoX: 1.5 } }] },
        { n: 'Gloed', u: [
          { n: 'Gloeiende kolen', p: 180, t: 'Brand duurt langer', m: { brandDuur: 1.5 } },
          { n: 'Smeltend pantser', p: 500, t: 'Dubbele schade tegen gepantserde vijanden', m: { smelt: true } },
          { n: 'Gouden vlam', p: 900, t: '+2 goud voor elke vijand die hier sneuvelt', m: { goudKill: 2 } },
          { n: 'Drakenadem', p: 2500, t: 'Felle, lange brand', m: { brandDps: 3, brandDuur: 1 } },
          { n: 'Hart van de vulkaan', p: 8000, t: '3× schade tegen bazen, +3 schade', m: { baasx: 3, schade: 3 } }] }
      ]
    },
    ballista: {
      naam: 'Ballista', e: '🎯', prijs: 400, kl: '#6a4a2a', uitleg: 'Scherpschutter: raakt de sterkste vijand op de hele kaart. Zware schichten gaan dwars door pantser en steen.',
      meester: { n: 'Koningsschicht', p: 22000, t: '2× zo zware schichten, 4× tegen bazen, kaatst door', m: { schadeX: 1.9, baasx: 4, door: 2 }, drempel: 6000 },
      st: { bereik: 2000, tempo: 0.5, schade: 7, door: 1, soort: 'scherp', lucht: true, direct: true, doel: 'sterkste', pantser: true, zwaar: true },   // balans 19 dec: was 4 schade, zonder pantser
      paden: [
        { n: 'Zware schichten', u: [
          { n: 'Zware schicht', p: 300, t: '+5 schade', m: { schade: 5 } },
          { n: 'Stalen punt', p: 550, t: '+7 schade', m: { schade: 7 } },
          { n: 'Reuzenschicht', p: 1600, t: '+14 schade, de klap verdooft even', m: { schade: 14, verdoof: 0.3 } },
          { n: 'Drakendoder', p: 4000, t: '+35 schade, dubbel tegen bazen', m: { schade: 35, baasx: 2 } },
          { n: 'Godenspeer', p: 12000, t: '+80 schade, 3× tegen bazen', m: { schade: 80, baasx: 3 } }] },
        { n: 'Herladen', u: [
          { n: 'Snel spannen', p: 250, t: '50% sneller', m: { tempoX: 1.5 } },
          { n: 'Dubbel spannen', p: 450, t: 'Nog 50% sneller', m: { tempoX: 1.5 } },
          { n: 'Repeteerballista', p: 1400, t: '2× zo snel', m: { tempoX: 2 } },
          { n: 'Schichtenmachine', p: 4200, t: 'Weer 2× zo snel, +3 schade', m: { tempoX: 2, schade: 3 } },
          { n: 'Schichtenkanon', p: 11000, t: '2× zo snel, +6 schade', m: { tempoX: 2, schade: 6 } }] },
        { n: 'Jager', u: [
          { n: 'Kaatsende schicht', p: 300, t: 'Kaatst door naar een tweede vijand', m: { door: 1 } },
          { n: 'Splijtschicht', p: 600, t: 'Raakt 3 vijanden, +1 schade', m: { door: 1, schade: 1 } },
          { n: 'Premiejager', p: 1200, t: '+3 goud voor elke vijand die hij velt', m: { goudKill: 3 } },
          { n: 'Ontploffende schicht', p: 2800, t: 'Schichten ontploffen', m: { splash: 40, schade: 3 } },
          { n: 'Elitejager', p: 9000, t: '+10 schade, 50% sneller', m: { schade: 10, tempoX: 1.5 } }] }
      ]
    },
    griffioen: {
      naam: 'Griffioennest', e: '🦅', prijs: 400, kl: '#b8863a', terrein: 'lucht',
      meester: { n: 'Griffioenkoningin', p: 20000, t: 'Zes griffioenen, 2× zo scherpe klauwen, dubbel tegen vliegers', m: { multi: 6, schadeX: 2.1, luchtx: 2 }, drempel: 15000 },
      uitleg: 'Griffioenen vliegen rondjes boven het nest en duiken op alles wat in de buurt komt, ook op vliegende vijanden. Het nest mag ook op rotsen, tussen de bomen of op het water.',
      st: { bereik: 115, tempo: 1.6, schade: 2, door: 1, soort: 'scherp', lucht: true, vlieg: true, klauw: 60, multi: 1 },
      paden: [
        { n: 'Scherpe klauwen', u: [
          { n: 'Scherpe klauwen', p: 180, t: '+1 schade', m: { schade: 1 } },
          { n: 'IJzeren klauwen', p: 320, t: 'Raakt ook gepantserde ridders, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Tweede griffioen', p: 900, t: 'Er vliegt een tweede griffioen mee', m: { multi: 2 } },
          { n: 'Griffioenenzwerm', p: 2600, t: 'Vier griffioenen, +3 schade', m: { multi: 4, schade: 3 } },
          { n: 'Griffioenkoning', p: 8000, t: 'Enorme klauwen: +12 schade, dubbel tegen bazen', m: { schade: 12, baasx: 2 } }] },
        { n: 'Vleugelslag', u: [
          { n: 'Snelle vleugels', p: 150, t: 'Duikt 25% vaker', m: { tempoX: 1.25 } },
          { n: 'Windvlaag', p: 280, t: 'Blaast vijanden een stukje terug', m: { terug: 14 } },
          { n: 'Wervelwind', p: 950, t: 'Duikt 50% vaker en blaast verder terug', m: { tempoX: 1.5, terug: 24 } },
          { n: 'Storm', p: 2400, t: 'Heel ver terugblazen, +2 schade', m: { terug: 36, schade: 2 } },
          { n: 'Orkaan', p: 7000, t: '2× zo vaak, enorme windstoten, +4 schade', m: { tempoX: 2, terug: 50, schade: 4 } }] },
        { n: 'Arendsoog', u: [
          { n: 'Wijde kring', p: 120, t: 'Vliegt een grotere kring', m: { bereik: 30 } },
          { n: 'Arendsoog', p: 220, t: 'Langere klauwen, groter bereik', m: { klauw: 15, bereik: 15 } },
          { n: 'Luchtjager', p: 700, t: 'Dubbele schade tegen vliegende vijanden', m: { luchtx: 2 } },
          { n: 'Hemelheer', p: 2000, t: '+3 schade, nog grotere kring', m: { schade: 3, bereik: 30 } },
          { n: 'Zonnegriffioen', p: 6500, t: 'Klauwen van zonnevuur: +6 schade en brand', m: { schade: 6, brandDps: 8, brandDuur: 3 } }] }
      ]
    },
    kraken: {
      naam: 'Kraken', e: '🐙', prijs: 450, kl: '#7a4aa8', terrein: 'water',
      meester: { n: 'Krakenkoning', p: 20000, t: 'Acht tentakels, 3× zo hard, sleurt verder terug, ook bazen', m: { multi: 8, schadeX: 3, terug: 30, baasTerug: true, verdoof: 0.4 }, drempel: 12000 },
      uitleg: 'Alleen op water. Grijpt een vijand met zijn tentakel en sleurt hem een stuk terug. Raakt geen vliegende vijanden. Dubbel tegen vuursalamanders.',
      st: { bereik: 105, tempo: 0.9, schade: 3, door: 1, soort: 'water', pantser: true, grijp: true, multi: 1, terug: 22 },
      paden: [
        { n: 'Grijparmen', u: [
          { n: 'Lange armen', p: 160, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Twee armen', p: 380, t: 'Grijpt 2 vijanden tegelijk', m: { multi: 2 } },
          { n: 'Vier armen', p: 1100, t: 'Grijpt 4 vijanden tegelijk', m: { multi: 4 } },
          { n: 'Acht armen', p: 3200, t: 'Grijpt 8 vijanden, +2 schade', m: { multi: 8, schade: 2 } },
          { n: 'Zeemonster', p: 8500, t: 'Grijpt 12 vijanden, +6 schade', m: { multi: 12, schade: 6 } }] },
        { n: 'Draaikolk', u: [
          { n: 'Sterke zuiging', p: 200, t: 'Sleurt verder terug', m: { terug: 32 } },
          { n: 'Kolk', p: 400, t: 'Gegrepen vijanden lopen even langzamer', m: { traagF: 0.6, traagDuur: 1.5 } },
          { n: 'Draaikolk', p: 1200, t: 'Nog verder terug en 30% vaker', m: { terug: 45, tempoX: 1.3 } },
          { n: 'Maalstroom', p: 3000, t: 'Sleurt ook bazen en golems een stukje terug', m: { baasTerug: true, terug: 60 } },
          { n: 'Zeegod', p: 8000, t: '2× zo vaak, +5 schade', m: { tempoX: 2, schade: 5 } }] },
        { n: 'Diepzee', u: [
          { n: 'Zuignappen', p: 150, t: '+1 schade', m: { schade: 1 } },
          { n: 'Inktwolk', p: 350, t: 'Gegrepen vijanden staan even stil', m: { verdoof: 0.5 } },
          { n: 'Diepzeedruk', p: 1000, t: '+3 schade', m: { schade: 3 } },
          { n: 'Leviathan', p: 2800, t: '+5 schade, dubbel tegen bazen', m: { schade: 5, baasx: 2 } },
          { n: 'Oermonster', p: 7500, t: '+14 schade, langer stil', m: { schade: 14, verdoof: 1 } }] }
      ]
    },
    vulkaan: {
      naam: 'Vulkaan', e: '🌋', prijs: 550, kl: '#c8401a', terrein: 'lava',
      meester: { n: 'Wereldbrand', p: 22000, t: 'Vijf lavabommen tegelijk, 2× zo heet, hetere plassen', m: { multi: 5, schadeX: 1.9, plasDpsX: 2, plasR: 10 }, drempel: 25000 },
      uitleg: 'Alleen op lava. Spuwt lavabommen die ontploffen; waar ze landen, blijft de weg even branden. Werkt tegen pantser, niet tegen vliegende vijanden of salamanders.',
      st: { bereik: 125, tempo: 0.55, schade: 2, door: 12, splash: 34, soort: 'lava', pantser: true, kogel: 'lava', kogelSnel: 300, plas: true, plasR: 22, plasDuur: 2.5, plasDps: 1.2 },
      paden: [
        { n: 'Magma', u: [
          { n: 'Hete stenen', p: 250, t: '+1 schade', m: { schade: 1 } },
          { n: 'Grote bommen', p: 450, t: 'Grotere ontploffing', m: { splash: 14, door: 8 } },
          { n: 'Uitbarsting', p: 1100, t: 'Spuwt 3 bommen tegelijk', m: { multi: 3 } },
          { n: 'Pyroclast', p: 3000, t: '+5 schade, nog grotere klap', m: { schade: 5, splash: 16, door: 12 } },
          { n: 'Supervulkaan', p: 9500, t: '+14 schade, dubbel tegen bazen', m: { schade: 14, baasx: 2, splash: 20 } }] },
        { n: 'Lavastroom', u: [
          { n: 'Lange gloed', p: 200, t: 'De weg brandt langer', m: { plasDuur: 2 } },
          { n: 'Brede stroom', p: 380, t: 'Grotere plassen', m: { plasR: 10 } },
          { n: 'Smeltkroes', p: 1000, t: 'Dubbel tegen gepantserde vijanden', m: { smelt: true } },
          { n: 'Vuurzee', p: 2600, t: 'Veel heter: plassen doen 4× zoveel', m: { plasDpsX: 4 } },
          { n: 'Lavarivier', p: 7000, t: 'Enorme plassen die lang branden', m: { plasR: 18, plasDuur: 4, plasDpsX: 2 } }] },
        { n: 'Rookpluim', u: [
          { n: 'Hoge krater', p: 150, t: 'Groter bereik', m: { bereik: 30 } },
          { n: 'Snel spuwen', p: 300, t: '30% vaker', m: { tempoX: 1.3 } },
          { n: 'Asregen', p: 900, t: 'Wie door een plas loopt, loopt langzamer', m: { plasTraag: 0.6 } },
          { n: 'Obsidiaan', p: 2200, t: 'Vijanden in een plas krijgen +2 schade van alle torens', m: { plasBros: 2 } },
          { n: 'Vuurberg', p: 6500, t: '2× zo vaak, +4 schade', m: { tempoX: 2, schade: 4 } }] }
      ]
    },
    woud: {
      naam: 'Woudloper', e: '🌿', prijs: 300, kl: '#3f7a32', terrein: 'bos', uitleg: 'Verstopt zich in een bosje. Ziet verborgen vijanden en schiet ver.',
      meester: { n: 'Woudgod', p: 16000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 15000 },
      st: { bereik: 135, tempo: 1.4, schade: 2, door: 1, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520, ziet: true },
      paden: [
        { n: 'Giftige pijlen', u: [
          { n: 'Giftige punt', p: 250, t: 'Gif: schade over tijd, ook op salamanders', m: { brandDps: 0.6, brandDuur: 3, gif: true } },
          { n: 'Slangengif', p: 500, t: 'Sterker gif, +1 schade', m: { brandDps: 0.6, schade: 1 } },
          { n: 'Nachtschade', p: 1400, t: 'Dodelijk gif, vijanden worden bros', m: { brandDps: 2, bros: 1 } },
          { n: 'Pijlgifkikker', p: 3600, t: 'Gif ×3, +3 schade, door pantser', m: { brandDps: 6, schade: 3, pantser: true } },
          { n: 'Doodskruid', p: 9000, t: 'Verschrikkelijk gif, +10 schade', m: { brandDps: 20, schade: 10 } }] },
        { n: 'Valkenier', u: [
          { n: 'Snelle pees', p: 250, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele pijl', p: 600, t: 'Twee pijlen tegelijk', m: { multi: 2 } },
          { n: 'Valk', p: 1500, t: '50% sneller', m: { tempoX: 1.5 } },
          { n: 'Pijlenstorm', p: 3800, t: 'Vier pijlen, nog 40% sneller', m: { multi: 4, tempoX: 1.4 } },
          { n: 'Woudkoning', p: 9500, t: '2× zo snel, +6 schade', m: { tempoX: 2, schade: 6 } }] },
        { n: 'Bosgeest', u: [
          { n: 'Hoog in de boom', p: 200, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Schaduwogen', p: 450, t: 'Torens in de buurt zien ook verborgen vijanden', m: { buffZiet: true } },
          { n: 'Wortels', p: 1300, t: 'Wortels houden vijanden even vast', m: { verdoof: 0.4 } },
          { n: 'Oude eik', p: 3500, t: 'Nog meer bereik, +3 schade, door 2 vijanden', m: { bereik: 40, schade: 3, door: 1 } },
          { n: 'Geest van het woud', p: 9000, t: 'Houdt langer vast, +8 schade, twee pijlen', m: { verdoof: 0.8, schade: 8, multi: 2 } }] }
      ]
    },
    wacht: {
      naam: 'Torenwacht', e: '🏯', prijs: 350, kl: '#7a6a5a', terrein: 'hoog', uitleg: 'Staat hoog op een rots, muur of dak. Ziet heel ver, raakt ook vliegers.',
      meester: { n: 'Koningswacht', p: 16000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 15000 },
      st: { bereik: 175, tempo: 0.9, schade: 3, door: 2, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 640 },
      paden: [
        { n: 'Kruisbogen', u: [
          { n: 'Zware kruisboog', p: 300, t: '+2 schade', m: { schade: 2 } },
          { n: 'Pantserbouten', p: 550, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Wallbreker', p: 1600, t: '+6 schade, door 1 vijand meer', m: { schade: 6, door: 1 } },
          { n: 'Belegeringsboog', p: 4000, t: '+12 schade', m: { schade: 12 } },
          { n: 'Heldenwacht', p: 10000, t: '+25 schade, dubbel tegen bazen', m: { schade: 25, baasx: 2 } }] },
        { n: 'Wachtpost', u: [
          { n: 'Tweede wachter', p: 300, t: '40% sneller', m: { tempoX: 1.4 } },
          { n: 'Hoornblazer', p: 600, t: 'Twee pijlen, 30% sneller', m: { multi: 2, tempoX: 1.3 } },
          { n: 'Garnizoen', p: 1700, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Pijlenregen', p: 4200, t: 'Vier pijlen tegelijk', m: { multi: 4 } },
          { n: 'Citadel', p: 10000, t: '2× zo snel, +4 schade', m: { tempoX: 2, schade: 4 } }] },
        { n: 'Uitkijk', u: [
          { n: 'Wachtvuur', p: 200, t: 'Ziet verborgen vijanden', m: { ziet: true } },
          { n: 'Verrekijker', p: 400, t: 'Nog groter bereik', m: { bereik: 40 } },
          { n: 'Signaalvuur', p: 1200, t: 'Torens in de buurt zien ook verborgen vijanden', m: { buffZiet: true } },
          { n: 'Arendsnest', p: 3500, t: '+4 schade, dubbel tegen vliegers, meer bereik', m: { bereik: 40, schade: 4, luchtx: 2 } },
          { n: 'Hemelwacht', p: 9000, t: '+12 schade, door 3 vijanden meer', m: { schade: 12, door: 3 } }] }
      ]
    },
    raket: {
      naam: 'Raketwerper', e: '🚀', prijs: 650, kl: '#8a3a2a', uitleg: 'Jij kiest waar de raketten neerkomen, overal op de kaart. Ontploffen tussen de vijanden.',
      meester: { n: 'Hemelvuur', p: 22000, t: 'Raketten 2,2× zo zwaar', m: { schadeX: 2.2 }, drempel: 25000 },
      st: { bereik: 2000, tempo: 0.4, schade: 3, splash: 42, door: 25, soort: 'boem', pantser: true, kogel: 'raket', kogelSnel: 340, mik: true, spreid: 26 },
      paden: [
        { n: 'Zware raketten', u: [
          { n: 'Grotere lading', p: 450, t: '+2 schade', m: { schade: 2 } },
          { n: 'Brandraket', p: 700, t: 'Vijanden vliegen in brand', m: { brandDps: 1, brandDuur: 2 } },
          { n: 'Zware kop', p: 2000, t: '+6 schade, grotere klap', m: { schade: 6, splash: 12 } },
          { n: 'Napalm', p: 4800, t: 'Heet vuur, +6 schade', m: { brandDps: 5, schade: 6 } },
          { n: 'Vuurstorm', p: 12000, t: '+20 schade, enorme klap, dubbel tegen bazen', m: { schade: 20, splash: 20, baasx: 2 } }] },
        { n: 'Snelvuur', u: [
          { n: 'Snellader', p: 400, t: '35% sneller', m: { tempoX: 1.35 } },
          { n: 'Dubbele buis', p: 800, t: 'Twee raketten tegelijk', m: { multi: 2 } },
          { n: 'Batterij', p: 2200, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Salvo', p: 5000, t: 'Vier raketten tegelijk', m: { multi: 4 } },
          { n: 'Raketregen', p: 12000, t: 'Zeven raketten, 40% sneller', m: { multi: 7, tempoX: 1.4 } }] },
        { n: 'Precisie', u: [
          { n: 'Vizier', p: 300, t: 'Komen preciezer neer', m: { spreid: -14 } },
          { n: 'Schokgolf', p: 700, t: 'De klap verdooft even', m: { verdoof: 0.3 } },
          { n: 'Zoekkop', p: 1800, t: 'Raketten zoeken zelf de voorste vijand, heel precies', m: { volgt: true, spreid: -12 } },
          { n: 'Luchtafweer', p: 4200, t: 'Raakt ook vliegers (dubbel), +4 schade', m: { lucht: true, luchtx: 2, schade: 4 } },
          { n: 'Kruisraket', p: 11000, t: '+30 schade, 3× tegen bazen', m: { schade: 30, baasx: 3 } }] }
      ]
    },
    repeteer: {
      naam: 'Repeteerboog', e: '⚙️', prijs: 600, kl: '#5a4a3a', uitleg: 'Schiet razendsnel rechtdoor in de richting die jij kiest, dwars door alles op die lijn.',
      meester: { n: 'Oorlogsmachine', p: 20000, t: '2× zo zware bouten, 40% sneller', m: { schadeX: 2, tempoX: 1.4 }, drempel: 30000 },
      st: { bereik: 2000, tempo: 5, schade: 1, door: 3, soort: 'scherp', kogel: 'pijl', kogelSnel: 720, richting: true },
      paden: [
        { n: 'Zware bouten', u: [
          { n: 'IJzeren bouten', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Pantserbouten', p: 700, t: 'Door pantser', m: { pantser: true } },
          { n: 'Brandbouten', p: 2000, t: 'Vijanden vliegen in brand, +1 schade', m: { brandDps: 1.5, schade: 1 } },
          { n: 'Ontploffende bouten', p: 5000, t: 'Bouten ontploffen, +2 schade', m: { splash: 14, schade: 2 } },
          { n: 'Drakenvuur', p: 12000, t: '+5 schade, grotere ontploffing', m: { schade: 5, splash: 6 } }] },
        { n: 'Snelvuur', u: [
          { n: 'Smeerolie', p: 350, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele loop', p: 800, t: 'Twee bouten tegelijk', m: { multi: 2 } },
          { n: 'Raderwerk', p: 2200, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Vierloop', p: 5000, t: 'Vier bouten tegelijk', m: { multi: 4 } },
          { n: 'Stormkruisboog', p: 12000, t: '60% sneller, +2 schade', m: { tempoX: 1.6, schade: 2 } }] },
        { n: 'Doorboring', u: [
          { n: 'Lange bouten', p: 300, t: 'Door 2 vijanden meer', m: { door: 2 } },
          { n: 'Luchtbouten', p: 600, t: 'Raakt ook vliegers', m: { lucht: true } },
          { n: 'Doorboorder', p: 1600, t: 'Door 4 vijanden meer, +1 schade', m: { door: 4, schade: 1 } },
          { n: 'Lichtbundel', p: 4500, t: 'Door bijna alles, +3 schade', m: { door: 20, schade: 3 } },
          { n: 'Zonnestraal', p: 11000, t: '+10 schade, door pantser, door alles', m: { schade: 10, door: 40, pantser: true } }] }
      ]
    },
    valstrik: {
      naam: 'Valstrikbouwer', e: '🪤', prijs: 450, kl: '#6a5a4a', uitleg: 'Legt klemmen óp de weg. Elke klem raakt een paar vijanden. Raakt ook verborgen vijanden, geen vliegers.',
      meester: { n: 'Vallenmeester', p: 18000, t: 'Klemmen 2,2× zo hard', m: { schadeX: 2.2 }, drempel: 20000 },
      st: { bereik: 80, tempo: 0.5, schade: 2, val: 5, valMax: 10, soort: 'scherp', valstrik: true },
      paden: [
        { n: 'Scherpe klemmen', u: [
          { n: 'IJzeren klem', p: 300, t: '+2 schade', m: { schade: 2 } },
          { n: 'Stalen klem', p: 600, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Berenklem', p: 1800, t: '+6 schade, houdt even vast', m: { schade: 6, verdoof: 0.5 } },
          { n: 'Dodelijke klem', p: 4500, t: '+14 schade', m: { schade: 14 } },
          { n: 'Drakenklem', p: 11000, t: '+35 schade, dubbel tegen bazen', m: { schade: 35, baasx: 2 } }] },
        { n: 'Meer vallen', u: [
          { n: 'Snel smeden', p: 300, t: '40% sneller klemmen leggen', m: { tempoX: 1.4 } },
          { n: 'Grote voorraad', p: 600, t: 'Elke klem raakt 4 vijanden meer, meer klemmen tegelijk', m: { val: 4, valMax: 6 } },
          { n: 'Vallenfabriek', p: 1800, t: '80% sneller', m: { tempoX: 1.8 } },
          { n: 'Mijnenveld', p: 4500, t: 'Nog veel meer klemmen', m: { val: 8, valMax: 15 } },
          { n: 'Vallenkoning', p: 11000, t: '2× zo snel, nog grotere klemmen', m: { tempoX: 2, val: 10 } }] },
        { n: 'Slimme vallen', u: [
          { n: 'Blijvende klemmen', p: 250, t: 'Klemmen blijven na de golf liggen', m: { blijf: true } },
          { n: 'Kleefval', p: 600, t: 'Vijanden lopen langzamer', m: { traagF: 0.5, traagDuur: 2 } },
          { n: 'Springval', p: 1700, t: 'Klemmen ontploffen (raakt tot 4 vijanden)', m: { splash: 20, door: 4 } },
          { n: 'Kruitval', p: 4200, t: 'Grotere ontploffing (tot 6 vijanden), +6 schade', m: { splash: 8, door: 2, schade: 6 } },
          { n: 'Vuurval', p: 10000, t: 'Vijanden vliegen in brand, +10 schade', m: { brandDps: 6, schade: 10 } }] }
      ]
    },
    schip: {
      naam: 'Luchtschip', e: '🎈', prijs: 650, kl: '#a8743a', uitleg: 'Vliegt zelf over de kaart achter de voorste vijand aan en schiet vanuit de lucht.',
      meester: { n: 'Hemelvloot', p: 22000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 20000 },
      st: { bereik: 95, tempo: 2.5, schade: 2, door: 1, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520, schip: true, vaar: 70 },
      paden: [
        { n: 'Boordkanonnen', u: [
          { n: 'Zwaardere kogels', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Kanonsluiken', p: 900, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Bommenluik', p: 2400, t: 'Gooit ook bommen, +3 schade', m: { bom: true, splash: 34, schade: 3 } },
          { n: 'Brandbommen', p: 5500, t: 'Vijanden vliegen in brand, +4 schade', m: { brandDps: 3, schade: 4 } },
          { n: 'Vliegend fort', p: 13000, t: '+12 schade, grotere bommen', m: { schade: 12, splash: 16 } }] },
        { n: 'Snelheid', u: [
          { n: 'Grotere zeilen', p: 300, t: 'Vliegt sneller, 20% sneller schieten', m: { vaar: 40, tempoX: 1.2 } },
          { n: 'Dubbele geschutsrij', p: 800, t: 'Twee schoten tegelijk', m: { multi: 2 } },
          { n: 'Stoomschip', p: 2200, t: '60% sneller, vliegt nog sneller', m: { tempoX: 1.6, vaar: 40 } },
          { n: 'Breedzijde', p: 5000, t: 'Vier schoten tegelijk', m: { multi: 4 } },
          { n: 'Admiraalsschip', p: 12000, t: '2× zo snel, +3 schade', m: { tempoX: 2, schade: 3 } }] },
        { n: 'Bemanning', u: [
          { n: 'Uitkijk in de mast', p: 300, t: 'Ziet verborgen vijanden, iets meer bereik', m: { ziet: true, bereik: 20 } },
          { n: 'Enterhaken', p: 700, t: 'Trekt vijanden een stukje terug', m: { terug: 15 } },
          { n: 'Kaapvaarders', p: 1800, t: '+2 goud voor elke vijand die hij velt', m: { goudKill: 2 } },
          { n: 'Kraaiennest', p: 4000, t: 'Meer bereik, dubbel tegen vliegers, +2 schade', m: { bereik: 40, luchtx: 2, schade: 2 } },
          { n: 'Vlaggenschip', p: 10000, t: '+8 schade, drie schoten tegelijk', m: { schade: 8, multi: 3 } }] }
      ]
    },
    magier: {
      naam: 'Magiër', e: '🧙', prijs: 550, kl: '#5a3a8a', uitleg: 'Toverballen die door pantser gaan en ook vliegers raken. Kan vuur, bliksem of schaduw leren.',
      meester: { n: 'Aartsmagiër', p: 20000, t: 'Spreuken 2,2× zo sterk, 30% sneller', m: { schadeX: 2.2, tempoX: 1.3 }, drempel: 20000 },
      st: { bereik: 120, tempo: 1.1, schade: 2, door: 2, soort: 'magie', lucht: true, pantser: true, kogel: 'pijl', kogelSnel: 420, magie: true },
      paden: [
        { n: 'Vuurmagie', u: [
          { n: 'Hete vonken', p: 350, t: '+1 schade', m: { schade: 1 } },
          { n: 'Vuurbal', p: 800, t: 'Vuurballen die ontploffen (tot 4 vijanden)', m: { kogel: 'bal', splash: 26, door: 2 } },
          { n: 'Vlammenzee', p: 2000, t: 'Vijanden vliegen in brand, +2 schade', m: { brandDps: 2, schade: 2 } },
          { n: 'Meteoor', p: 5000, t: '+8 schade, grotere klap (tot 8 vijanden)', m: { schade: 8, splash: 14, door: 4 } },
          { n: 'Feniks', p: 12000, t: '+16 schade, heter vuur, 50% sneller', m: { schade: 16, brandDps: 6, tempoX: 1.5 } }] },
        { n: 'Stormmagie', u: [
          { n: 'Snelle spreuk', p: 300, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Kettingbliksem', p: 900, t: 'Bliksem springt naar 1 vijand meer', m: { keten: true, door: 1 } },
          { n: 'Donder', p: 2200, t: 'Verdooft even, 40% sneller', m: { verdoof: 0.3, tempoX: 1.4 } },
          { n: 'Onweer', p: 5000, t: 'Springt naar 2 vijanden meer, +3 schade', m: { door: 2, schade: 3 } },
          { n: 'Stormheer', p: 12000, t: '2× zo snel, +8 schade', m: { tempoX: 2, schade: 8 } }] },
        { n: 'Schaduwmagie', u: [
          { n: 'Derde oog', p: 250, t: 'Ziet verborgen vijanden', m: { ziet: true } },
          { n: 'Wegtoveren', p: 700, t: 'Tovert vijanden een stuk terug', m: { terug: 30 } },
          { n: 'Zielenroof', p: 1600, t: '+1 goud per vijand die hij velt, +2 schade', m: { goudKill: 1, schade: 2 } },
          { n: 'Vloek', p: 4000, t: 'Vijanden worden bros, groter bereik', m: { bros: 2, bereik: 30 } },
          { n: 'Schimmenheer', p: 10000, t: '+14 schade, drie toverballen tegelijk', m: { schade: 14, multi: 3 } }] }
      ]
    },
    tovenaar: {
      naam: 'Tovenaar', e: '🔮', prijs: 700, kl: '#7a3aa8', geenAanval: true, uitleg: 'Valt niet aan, maar betovert: torens in de buurt doen meer schade, en hij kan goud maken.',
      st: { bereik: 110, zegen: 1.15 },
      paden: [
        { n: 'Zegen', u: [
          { n: 'Krachtdrank', p: 500, t: 'Torens in de buurt 25% meer schade', m: { zegen: 1.25 } },
          { n: 'Toverstaf', p: 900, t: '35% meer schade, 10% sneller', m: { zegen: 1.35, buffTempo: 1.1 } },
          { n: 'Grote zegen', p: 2500, t: '50% meer schade', m: { zegen: 1.5 } },
          { n: 'Toverkring', p: 6000, t: '70% meer schade, 20% sneller', m: { zegen: 1.7, buffTempo: 1.2 } },
          { n: 'Opperzegen', p: 15000, t: '2× zo veel schade, 35% sneller', m: { zegen: 2.1, buffTempo: 1.35 } }] },
        { n: 'Ziener', u: [
          { n: 'Glazen bol', p: 300, t: 'Torens in de buurt zien verborgen vijanden', m: { buffZiet: true } },
          { n: 'Helderziend', p: 600, t: 'Torens in de buurt 15% meer bereik', m: { buffBereik: 0.15, bereik: 15 } },
          { n: 'Toverspiegel', p: 1500, t: 'Torens in de buurt raken vliegers', m: { buffLucht: true } },
          { n: 'Ontpantseren', p: 3500, t: 'Torens in de buurt raken gepantserde vijanden', m: { buffPantser: true } },
          { n: 'Alziende toren', p: 9000, t: '30% meer bereik, 30% meer schade', m: { buffBereik: 0.3, zegen: 1.3 } }] },
        { n: 'Alchemie', u: [
          { n: 'Goudstof', p: 400, t: 'Vijanden die in de buurt sneuvelen geven +1 goud', m: { goudAura: 1 } },
          { n: 'Steen der wijzen', p: 900, t: '+2 goud per vijand in de buurt', m: { goudAura: 1 } },
          { n: 'Vloekdrank', p: 2000, t: 'Vijanden in de buurt krijgen +1 schade van alles', m: { auraBros: 1 } },
          { n: 'Gouden kelk', p: 4500, t: '+4 goud per vijand, +2 schade van alles', m: { goudAura: 2, auraBros: 1 } },
          { n: 'Koning Midas', p: 11000, t: '+8 goud per vijand, 20% meer schade', m: { goudAura: 4, zegen: 1.2 } }] }
      ]
    },
    goudmijn: {
      naam: 'Goudmijn', e: '💰', prijs: 900, kl: '#c8a030', geenAanval: true, uitleg: 'Valt niet aan, maar geeft na elke golf goud.',
      st: { bereik: 100, inkomen: 90 },
      paden: [
        { n: 'Diepere schacht', u: [
          { n: 'Extra mijnwerkers', p: 400, t: '+40 goud per golf', m: { inkomen: 40 } },
          { n: 'Diepere schacht', p: 800, t: '+70 goud per golf', m: { inkomen: 70 } },
          { n: 'Goudader', p: 2000, t: '+160 goud per golf', m: { inkomen: 160 } },
          { n: 'Koninklijke mijn', p: 5000, t: '+350 goud per golf', m: { inkomen: 350 } },
          { n: 'Schatkamer', p: 12000, t: '+750 goud per golf', m: { inkomen: 750 } }] },   // 19 dec avond: elke stap verdient zich langzamer terug (10 → 16 golven)
        { n: 'Herberg', u: [
          { n: 'Herberg', p: 400, t: '+1 leven na elke golf', m: { levensGolf: 1 } },
          { n: 'Hospitaal', p: 700, t: '+3 levens na elke golf', m: { levensGolf: 2 } },
          { n: 'Burchtherstellers', p: 1800, t: '+8 levens na elke golf', m: { levensGolf: 5 } },
          { n: 'Koninklijk hof', p: 4500, t: '+20 levens en +100 goud per golf', m: { levensGolf: 12, inkomen: 100 } },
          { n: 'Gouden stad', p: 11000, t: '+40 levens en +400 goud per golf', m: { levensGolf: 20, inkomen: 300 } }] },
        { n: 'Smederij', u: [
          { n: 'Smidse', p: 500, t: 'Upgrades van torens in de buurt 5% goedkoper', m: { korting: 0.05 } },
          { n: 'Grote smidse', p: 900, t: 'Upgrades in de buurt 10% goedkoper', m: { korting: 0.1 } },
          { n: 'Meestersmid', p: 2000, t: '15% korting, torens in de buurt 10% sneller', m: { korting: 0.15, buffTempo: 1.1 } },
          { n: 'Wapenkamer', p: 4500, t: '20% korting, groter bereik', m: { korting: 0.2, bereik: 40 } },
          { n: 'Koninklijke smederij', p: 10000, t: '25% korting, torens in de buurt +1 schade', m: { korting: 0.25, buffSchade: 1 } }] }
      ]
    },
    vaandel: {
      naam: 'Vaandeldrager', e: '🚩', prijs: 750, kl: '#b83a3a', geenAanval: true, uitleg: 'Valt niet aan, maar maakt torens in de buurt sterker.',
      st: { bereik: 110, buffTempo: 1.15 },
      paden: [
        { n: 'Strijdkreet', u: [
          { n: 'Trommels', p: 500, t: 'Torens in de buurt 25% sneller', m: { buffTempo: 1.25 } },
          { n: 'Strijdkreet', p: 900, t: 'Torens in de buurt 35% sneller', m: { buffTempo: 1.35 } },
          { n: 'Ridderorde', p: 2500, t: 'Torens in de buurt +1 schade', m: { buffSchade: 1 } },
          { n: 'Kruistocht', p: 6000, t: '50% sneller, +2 schade', m: { buffTempo: 1.5, buffSchade: 1 } },
          { n: 'Koninklijke banier', p: 15000, t: '70% sneller, +4 schade', m: { buffTempo: 1.7, buffSchade: 2 } }] },
        { n: 'Uitkijk', u: [
          { n: 'Uitkijkpost', p: 400, t: 'Torens in de buurt 10% meer bereik', m: { buffBereik: 0.1 } },
          { n: 'Verrekijker', p: 700, t: 'Torens in de buurt 20% meer bereik', m: { buffBereik: 0.2, bereik: 20 } },
          { n: 'Valkeniers', p: 1500, t: 'Alle torens in de buurt raken vliegende vijanden', m: { buffLucht: true, bereik: 20 } },
          { n: 'Wapensmeden', p: 3500, t: 'Alle torens in de buurt raken gepantserde vijanden', m: { buffPantser: true } },
          { n: 'Alziend oog', p: 9000, t: '35% meer bereik en +1 schade', m: { buffBereik: 0.35, buffSchade: 1, bereik: 30 } }] },
        { n: 'Kampement', u: [
          { n: 'Veldkeuken', p: 300, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Wapenmeester', p: 800, t: 'Pijlen en kogels van torens in de buurt gaan door 1 vijand extra', m: { buffDoor: 1 } },
          { n: 'Krijgsrumoer', p: 1500, t: 'Vijanden in de buurt krijgen +1 schade van alles', m: { auraBros: 1 } },
          { n: 'Vestingmuur', p: 4000, t: 'Vijanden in de buurt lopen 25% langzamer', m: { auraTraag: 0.75 } },
          { n: 'Legeraanvoerder', p: 12000, t: 'Vijanden +2 extra schade, torens 20% sneller', m: { auraBros: 2, buffTempo: 1.2 } }] }
      ]
    },
    bliksem: {
      naam: 'Bliksemtoren', e: '⚡', prijs: 1300, kl: '#6a5ad8', uitleg: 'Zware toren: bliksem springt over van vijand naar vijand. Raakt alles.',
      meester: { n: 'Stormgod', p: 25000, t: '60% meer schade, springt naar 2 vijanden meer, 40% sneller', m: { schadeX: 1.6, door: 2, tempoX: 1.4 }, drempel: 20000 },
      st: { bereik: 120, tempo: 0.9, schade: 3, door: 4, soort: 'magie', lucht: true, pantser: true, keten: true },
      paden: [
        { n: 'Hoogspanning', u: [
          { n: 'Koperen spoel', p: 600, t: '+2 schade', m: { schade: 2 } },
          { n: 'Hoogspanning', p: 1000, t: '+3 schade', m: { schade: 3 } },
          { n: 'Donderslag', p: 2500, t: '+6 schade', m: { schade: 6 } },
          { n: 'Stormheer', p: 7000, t: '+15 schade', m: { schade: 15 } },
          { n: 'Godenbliksem', p: 20000, t: '+40 schade, dubbel tegen bazen', m: { schade: 40, baasx: 2 } }] },
        { n: 'Kettingbliksem', u: [
          { n: 'Langere keten', p: 500, t: 'Springt naar 2 vijanden extra', m: { door: 2 } },
          { n: 'Vertakking', p: 900, t: 'Springt naar 3 vijanden extra', m: { door: 3 } },
          { n: 'Bolbliksem', p: 2200, t: '50% sneller', m: { tempoX: 1.5 } },
          { n: 'Onweer', p: 6000, t: 'Nog 6 vijanden extra, 50% sneller', m: { door: 6, tempoX: 1.5 } },
          { n: 'Wervelstorm', p: 18000, t: 'Raakt bijna alles: 15 extra, 2× zo snel', m: { door: 15, tempoX: 2 } }] },
        { n: 'Statisch', u: [
          { n: 'Hogere mast', p: 400, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Statische lading', p: 800, t: 'Geraakte vijanden staan even stil', m: { verdoof: 0.3 } },
          { n: 'Magnetisch', p: 2000, t: 'Duwt vijanden een stukje terug', m: { terug: 18 } },
          { n: 'Elektrisch veld', p: 5500, t: '+5 schade, langer verdoofd', m: { schade: 5, verdoof: 0.5 } },
          { n: 'Hemelse toorn', p: 16000, t: '+20 schade, enorm bereik', m: { schade: 20, bereik: 60 } }] }
      ]
    }
  };
  const VOLGORDE = ['boog', 'kanon', 'ijs', 'vuur', 'ballista', 'griffioen', 'woud', 'wacht', 'kraken', 'vulkaan', 'raket', 'repeteer', 'valstrik', 'magier', 'schip', 'goudmijn', 'vaandel', 'tovenaar', 'bliksem'];
  const ZET = new Set(['multi', 'cluster', 'verdoof', 'baasx', 'korting', 'buffTempo', 'buffBereik', 'terug', 'luchtx', 'zegen']);
  const MIN = new Set(['traagF', 'auraTraag', 'plasTraag']);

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
    const K = KAARTEN[kaart], P = paden(kaart), uit = [], R = rng(1000 + kaart * 77);
    const zeeen = (K.deco && K.deco.zee || []).map(([kant, diep]) => ({ s: 'zee', kant, diep: diep * G, x: 0, y: 0, r: 0 }));
    uit.push(...zeeen);
    const vrij = (x, y, r) => x > r && x < W - r && y > r && y < H - r && !zeeen.some(z => inZee(z, x, y, -r - 4)) && P.every(p => p.pt.every((a, i) => i === 0 || segAfst(x, y, a[0], a[1], p.pt[i - 1][0], p.pt[i - 1][1]) > PADBREED / 2 + r + 4))
      && afst2(x, y, P[0].pt[P[0].pt.length - 1][0], P[0].pt[P[0].pt.length - 1][1]) > 60 * 60 && uit.every(d => Math.hypot(d.x - x, d.y - y) > d.r + r + 2);
    for (const [s, v] of Object.entries(K.deco || {})) {
      if (s === 'zee') continue;
      if (Array.isArray(v)) { for (const [x, y, r] of v) uit.push({ s, x: x * G + G / 2, y: y * G + G / 2, r: (r || 1) * G }); continue; }
      let n = 0, poging = 0;
      const r = s === 'rots' ? 11 : s === 'riet' ? 9 : s === 'cactus' ? 10 : s === 'palm' ? 12 : 13;
      while (n < v && poging++ < 600) { const x = 20 + R() * (W - 40), y = 20 + R() * (H - 40); if (vrij(x, y, r)) { uit.push({ s, x, y, r }); n++; } }
    }
    decoCache.set(kaart, uit);
    return uit;
  }

  // ------------------------------------------------------------------ golven
  const BAASGOLF = n => n % 10 === 0;
  /** Levens van een baas op golf n (tussen de vaste punten in rekenen we door). */
  // Balans (19 dec 2026): bazen ± ×1,7 per tien golven, afgestemd op wat een sterke speler aan schade op een baas kan zetten (was ×2,5). Zie tools/bolwerk/balans.js.
  const BAASHP = { trol: [[10, 40], [30, 300], [40, 490], [50, 1000], [70, 3000], [90, 7500]], draak: [[20, 150], [40, 550], [60, 1900], [80, 5000], [100, 11000]] };   // 19 dec: na golf 40 taaier, nu de Ballista een echte bazenjager is
  function baasHp(soort, n) {
    const l = BAASHP[soort];
    if (n <= l[0][0]) return l[0][1];
    for (let i = 1; i < l.length; i++) if (n <= l[i][0]) { const [a, ha] = l[i - 1], [b, hb] = l[i]; return Math.round(ha * Math.pow(hb / ha, (n - a) / (b - a))); }
    const [a, ha] = l[l.length - 1]; return Math.round(ha * Math.pow(1.05, n - a));
  }
  function schaal(n) { return 1 + Math.max(0, n - 25) * 0.04 + Math.max(0, n - 45) * 0.06 + Math.max(0, n - 65) * 0.07; }   // balans 19 dec: na golf 65 was 0,1
  /** De vijanden van golf n: [{ v: soort, n: aantal, tus: seconden ertussen, start: seconden }]. Vast per golfnummer. */
  function golf(n, K) {
    const R = rng(n * 7919 + 13), uit = [], rg = (K && K.regel) || {};
    const vast = { 1: [['slijm', 14, 0.9]], 2: [['slijm', 22, 0.7]], 3: [['slijm', 14, 0.6], ['rat', 6, 1.2]], 4: [['goblin', 6, 1.4], ['slijm', 16, 0.5]], 5: [['rat', 18, 0.5], ['goblin', 6, 1.2]] };
    if (vast[n]) { vast[n].forEach(([v, a, t], i) => uit.push({ v, n: a, tus: t, start: i * 3 })); return uit; }
    let budget = 6 + 3.5 * n + 0.38 * n * n;
    if (BAASGOLF(n)) {
      const baas = rg.baas || (n % 20 === 0 ? 'draak' : 'trol');
      uit.push({ v: baas, n: 1 + (n >= 70 ? 1 : 0), tus: 6, start: 8 });
      budget *= 0.55;
    }
    if (rg.veel) budget *= rg.veel;
    // op sommige kaarten komen vliegers of salamanders eerder en vaker
    const vanaf = v => Math.min(VANAF[v], VIJANDEN[v].vliegt && rg.luchtVanaf ? (v === 'wyvern' ? rg.luchtVanaf + 14 : rg.luchtVanaf) : 99, VIJANDEN[v].vuurvast && rg.vuurVanaf ? rg.vuurVanaf : 99);
    const gewicht = v => (VIJANDEN[v].vliegt ? rg.lucht || 1 : 1) * (VIJANDEN[v].vuurvast ? rg.vuur || 1 : 1);
    const trek = lijst => { let som = lijst.reduce((a, v) => a + gewicht(v), 0), x = R() * som; for (const v of lijst) { x -= gewicht(v); if (x <= 0) return v; } return lijst[lijst.length - 1]; };
    const soorten = Object.keys(VANAF).filter(v => vanaf(v) <= n);
    const nieuwste = soorten.filter(v => vanaf(v) > n - 8);
    const groepen = n < 12 ? 2 : n < 30 ? 3 : 4;
    const rush = n % 7 === 0;   // af en toe een golf met heel veel snelle vijanden
    for (let g = 0; g < groepen && budget > 2; g++) {
      let v;
      if (rush && g === 0) v = n >= 8 ? 'warg' : 'rat';
      else if (g === 0 && nieuwste.length && R() < 0.6) v = rg.lucht || rg.vuur ? trek(nieuwste) : nieuwste[Math.floor(R() * nieuwste.length)];
      else v = rg.lucht || rg.vuur ? trek(soorten) : soorten[Math.floor(R() * soorten.length)];
      const deel = g === groepen - 1 ? budget : budget * (0.3 + R() * 0.35);
      const aantal = Math.max(1, Math.min(MAXGROEP[v] || 140, Math.round(deel / WAARDE[v])));
      const tus = Math.max(0.12, Math.min(1.6, (rush && g === 0 ? 14 : 26) / aantal + 0.08)) * (VIJANDEN[v].hp > 40 ? 2 : 1);
      uit.push({ v, n: aantal, tus: Math.min(tus, 2.5), start: g * (2 + R() * 4) });
      budget -= aantal * WAARDE[v];
    }
    return uit;
  }

  // ------------------------------------------------------------------ staat
  function nieuw(o) {
    o = o || {};
    const M = MOEILIJK[o.moeilijk] || MOEILIJK.n, sm = o.smidse || {}, K = KAARTEN[o.kaart || 0] || KAARTEN[0], rg = K.regel || {};
    const levens = Math.round(M.levens * (sm.muur ? 1.2 : 1) * (sm.muur2 ? 1.2 : 1));
    return {
      kaart: o.kaart || 0, moeilijk: MOEILIJK[o.moeilijk] ? o.moeilijk : 'n', smidse: Object.assign({}, sm),
      geld: STARTGELD + (sm.geld1 ? 150 : 0) + (sm.geld2 ? 250 : 0) + (sm.geld3 ? 350 : 0) + (rg.geld || 0), levens, maxLevens: levens,
      golf: 0, laatste: M.golven, vrij: false, fase: 'bouw', t: 0,
      torens: [], vijanden: [], kogels: [], fx: [], plassen: [], vallen: [], wacht: [], volgId: 1, padBeurt: 0, gelekt: 0, gedood: 0, golfT: 0,
      kills: {}, meester: Object.assign({}, o.meester || {})   // kills per torensoort in dit potje; welke meester-upgrades vrijgespeeld zijn
    };
  }
  const M_ = S => MOEILIJK[S.moeilijk];
  /** Prijs na moeilijkheid en korting, afgerond op 5. */
  function prijs(S, basis, extraKorting) {
    const k = (S.smidse.korting ? 0.94 : 1) * (1 - (extraKorting || 0));
    return Math.max(5, Math.round(basis * M_(S).prijs * k / 5) * 5);
  }
  const torenPrijs = (S, soort) => prijs(S, TORENS[soort].prijs);

  /** Wat voor grond er op (x, y) ligt: 'water', 'lava' (helemaal erin, er past een toren), 'land' (vrij), 'deco' (boom, rots, muur, of de rand van een plas) of null (weg, kasteel, buiten het veld). */
  const BOS = new Set(['boom', 'den', 'palm', 'riet']), HOOG = new Set(['rots', 'muur', 'huis', 'molen']);
  const DECO = new Set(['deco', 'bos', 'hoog']);
  function terrein(kaart, x, y) {
    if (x < TORENR || x > W - TORENR || y < TORENR || y > H - TORENR) return null;
    for (const P of paden(kaart)) for (let i = 1; i < P.pt.length; i++) if (segAfst(x, y, P.pt[i - 1][0], P.pt[i - 1][1], P.pt[i][0], P.pt[i][1]) < PADBREED / 2 + TORENR - 2) return null;
    const P0 = paden(kaart)[0], eind = P0.pt[P0.pt.length - 1];
    if (afst2(x, y, eind[0], eind[1]) < 44 * 44) return null;   // je kasteel
    let soort = 'land';
    for (const d of deco(kaart)) {
      if (d.s === 'zee') { if (inZee(d, x, y, TORENR - 4)) return 'water'; if (inZee(d, x, y, -TORENR + 4)) soort = 'deco'; continue; }
      if (d.s === 'vijver' || d.s === 'lava') { if (inPlas(d, x, y, TORENR - 4)) return d.s === 'vijver' ? 'water' : 'lava'; if (inPlas(d, x, y, -TORENR + 4)) soort = 'deco'; continue; }
      const a = Math.hypot(d.x - x, d.y - y);
      if (a < d.r + TORENR - 4) {
        const sub = BOS.has(d.s) ? 'bos' : HOOG.has(d.s) ? 'hoog' : 'deco';
        // midden in een boom of rots: dat telt; aan de rand van iets anders blijft het gewoon 'deco'
        if (sub !== 'deco' && a < Math.max(d.r, TORENR - 2)) { if (soort !== 'bos' && soort !== 'hoog') soort = sub; }
        else if (soort === 'land') soort = 'deco';
      }
    }
    return soort;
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
  function plaats(S, soort, x, y) {
    const T = TORENS[soort];
    if (!T || !torenOpen(soort, S.smidse) || S.fase === 'gewonnen' || S.fase === 'verloren') return null;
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
      else if (ZET.has(k)) st[k] = Math.max(st[k] || 0, v);
      else if (MIN.has(k)) st[k] = Math.min(st[k] == null ? 1 : st[k], v);
      else st[k] = (st[k] || 0) + v;
    }
  }
  /** Alle torens opnieuw doorrekenen (na bouwen, upgraden of verkopen): eigen waarden plus de hulp van vaandels en smederijen. */
  function herbereken(S) {
    for (const t of S.torens) t.st = eigen(t);
    for (const t of S.torens) {
      if (TORENS[t.soort].geenAanval) continue;
      const b = { tempo: 1, bereik: 0, schade: 0, lucht: false, pantser: false, door: 0, zegen: 1, ziet: false };
      for (const h of S.torens) {
        if (h === t || afst2(h.x, h.y, t.x, t.y) > h.st.bereik * h.st.bereik) continue;
        if (h.st.buffZiet) b.ziet = true;   // ook van aanvalstorens (Woudloper, Torenwacht)
        if (!TORENS[h.soort].geenAanval) continue;
        b.zegen = Math.max(b.zegen, h.st.zegen || 1);
        b.tempo = Math.max(b.tempo, h.st.buffTempo || 1); b.bereik = Math.max(b.bereik, h.st.buffBereik || 0);
        b.schade = Math.max(b.schade, h.st.buffSchade || 0); b.door = Math.max(b.door, h.st.buffDoor || 0);
        b.lucht = b.lucht || !!h.st.buffLucht; b.pantser = b.pantser || !!h.st.buffPantser;
      }
      const s = t.st;
      s.tempo *= b.tempo; if (s.bereik < 1000) s.bereik = Math.round(s.bereik * (1 + b.bereik)); s.schade += b.schade && s.schade > 0 ? b.schade : 0;
      if (!s.golf && !s.keten) s.door += b.door;
      s.lucht = s.lucht || b.lucht; s.pantser = s.pantser || b.pantser;
      if (b.zegen > 1) { s.schade *= b.zegen; if (s.brandDps) s.brandDps *= b.zegen; }
      s.ziet = s.ziet || b.ziet;
      s.hulp = b;
      const mist = KAARTEN[S.kaart].regel && KAARTEN[S.kaart].regel.mist;
      if (mist && s.bereik < 1000) s.bereik = Math.round(s.bereik * mist);
    }
  }

  // ------------------------------------------------------------------ golven starten
  function startGolf(S) {
    if (S.fase !== 'bouw') return false;
    S.golf++; S.fase = 'golf'; S.golfT = 0; S.lekDezeGolf = 0;
    for (const g of golf(S.golf, KAARTEN[S.kaart])) for (let i = 0; i < g.n; i++) S.wacht.push({ v: g.v, t: g.start + i * g.tus });
    S.wacht.sort((a, b) => a.t - b.t);
    return true;
  }
  function maakVijand(S, soort, pad, d) {
    const V = VIJANDEN[soort], M = M_(S), mh = Math.pow(M.hp, Math.min(1, S.golf / 15)) * (1 + (M.laat || 0) * Math.max(0, S.golf - 40));   // moeilijk: pas na de eerste golven sterker, en na golf 40 elke golf wat taaier
    // op een kaart waar elke baas een draak is, is de draak op golf 10, 30, 50 … een jonge draak (iets taaier dan een trol)
    const jong = V.baas && soort === 'draak' && S.golf % 20 !== 0;
    const hp = V.baas ? Math.round((jong ? baasHp('trol', S.golf) * 1.25 : baasHp(soort, S.golf)) * mh * (M.baas || 1)) : Math.max(1, Math.round(V.hp * schaal(S.golf) * mh * 10) / 10);
    const rg = KAARTEN[S.kaart].regel || {};
    const e = { id: S.volgId++, v: soort, hp, max: hp, d: d || 0, pad, snel: V.snel * (S.golf > 10 ? M.snel : 1) * (S.golf > 60 ? 1.1 : 1) * (rg.glad && !V.vliegt ? rg.glad : 1), traag: 1, traagT: 0, verdoof: 0, brand: 0, brandT: 0, brandBron: 0, bros: 0, brosT: 0, heelT: 2, x: 0, y: 0 };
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
  function tik(S, dt) {
    S.t += dt; S.golfT += dt;
    const P = paden(S.kaart);
    // nieuwe vijanden
    while (S.wacht.length && S.wacht[0].t <= S.golfT) {
      const w = S.wacht.shift();
      if (VIJANDEN[w.v].baas && P.length > 1) maakVijand(S, w.v, langste(S.kaart), 0);   // een baas neemt altijd de langste weg
      else maakVijand(S, w.v, S.padBeurt++ % P.length, 0);
    }
    // brandende lavaplassen op de weg
    if (S.plassen && S.plassen.length) {
      for (const pl of S.plassen) {
        pl.t -= dt;
        for (const e of S.vijanden) {
          const V = VIJANDEN[e.v];
          if (e.hp <= 0 || V.vliegt || V.vuurvast || afst2(e.x, e.y, pl.x, pl.y) > pl.r * pl.r) continue;
          raakDirect(S, e, pl.dps * dt, pl.bron, true);
          if (pl.traag && !V.baas && !V.ijsvast) { if (pl.traag <= e.traag || e.traagT <= 0) e.traag = pl.traag; e.traagT = Math.max(e.traagT, 0.3); }
          if (pl.bros) { e.bros = Math.max(e.bros, pl.bros); e.brosT = Math.max(e.brosT, 0.3); }
        }
      }
      S.plassen = S.plassen.filter(pl => pl.t > 0);
    }
    // klemmen op de weg (Valstrikbouwer): elke klem raakt een paar vijanden, elke vijand één keer
    if (S.vallen && S.vallen.length) {
      for (const val of S.vallen) {
        for (const e of S.vijanden) {
          const V = VIJANDEN[e.v];
          if (val.n <= 0) break;
          if (e.hp <= 0 || V.vliegt || val.raak.includes(e.id) || afst2(e.x, e.y, val.x, val.y) > (10 + V.r) ** 2) continue;
          val.raak.push(e.id); val.n--;
          const tw = S.torens.find(x => x.id === val.bron) || { id: val.bron, schade: 0, x: val.x, y: val.y };
          if (val.st.splash) ontplof(S, e.x, e.y, val.st, tw, e); else treffer(S, e, val.st, tw);
        }
      }
      S.vallen = S.vallen.filter(v => v.n > 0);
    }
    // aura's van vaandels (afremmen, bros)
    const aura = S.torens.filter(t => t.st && (t.st.auraTraag || t.st.auraBros));
    // vijanden bewegen
    for (const e of S.vijanden) {
      const V = VIJANDEN[e.v];
      if (e.traagT > 0) { e.traagT -= dt; if (e.traagT <= 0) e.traag = 1; }
      if (e.brosT > 0) { e.brosT -= dt; if (e.brosT <= 0) e.bros = 0; }
      if (e.brandT > 0) {
        e.brandT -= dt;
        raakDirect(S, e, e.brand * dt, e.brandBron, true);
      }
      if (V.heelt) {
        e.heelT -= dt;
        if (e.heelT <= 0) {
          e.heelT = 2.5;
          // genezen stapelt niet: een vijand krijgt hooguit één keer per 2,4 s levens terug, hoeveel sjamanen er ook zijn (balans 19 dec)
          for (const o of S.vijanden) if (o !== e && !VIJANDEN[o.v].baas && o.hp > 0 && afst2(o.x, o.y, e.x, e.y) < 75 * 75 && !(o.geheeld > S.t - 2.4)) { o.hp = Math.min(o.max, o.hp + o.max * 0.15); o.geheeld = S.t; }
          S.fx.push({ s: 'heel', x: e.x, y: e.y, r: 75 });
        }
      }
      let f = e.traag, auraBros = 0;
      for (const a of aura) if (afst2(a.x, a.y, e.x, e.y) <= a.st.bereik * a.st.bereik) { if (a.st.auraTraag && !V.baas) f = Math.min(f, e.traag * a.st.auraTraag); auraBros = Math.max(auraBros, a.st.auraBros || 0); }
      e.auraBros = auraBros;
      if (e.verdoof > 0) { e.verdoof -= dt; f = 0; }
      e.d += e.snel * f * dt;
      const p = punt(P[e.pad], e.d); e.x = p[0]; e.y = p[1];
    }
    // lekken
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
      if (e.hp <= 0 || afst2(e.x, e.y, mx, my) > r2 || !kanRaken(st, e) || (niet && niet.includes(e))) continue;
      if (VIJANDEN[e.v].verborgen && !st.ziet) continue;   // verborgen: alleen torens die ze zien mikken erop
      const w = t.doel === 'laatste' ? -e.d : t.doel === 'sterkste' ? (VIJANDEN[e.v].baas ? 1e9 : 0) + Math.round(e.max) * 1e4 + e.d : t.doel === 'dichtbij' ? -afst2(e.x, e.y, mx, my) : e.d;
      if (w > bw) { bw = w; best = e; }
    }
    return best;
  }
  /** Waar de griffioenen van nest t vliegen op tijdstip tijd (s): [[x, y], …]. */
  function vliegPos(t, tijd, st) {
    st = st || t.st || eigen(t);
    const n = st.multi || 1, R = st.bereik * 0.5, uit = [];
    for (let i = 0; i < n; i++) { const a = tijd * 1.1 + t.id * 1.7 + i * Math.PI * 2 / n; uit.push([t.x + Math.cos(a) * R, t.y + Math.sin(a) * R * 0.75]); }
    return uit;
  }
  function vuur(S, t, dt) {
    const st = t.st, T = TORENS[t.soort];
    if (T.geenAanval) return;
    if (st.schip) vaar(S, t, st, dt);
    t.cd -= dt * st.tempo;
    if (t.cd > 0) return;
    if (st.mik) return raketten(S, t, st);
    if (st.richting) return salvo(S, t, st);
    if (st.valstrik) return legVal(S, t, st);
    if (st.schip) return schipVuur(S, t, st);
    if (st.vlieg) {   // griffioenen: elk duikt op een vijand bij zichzelf in de buurt
      let raak = 0; const al = [];
      for (const [gx, gy] of vliegPos(t, S.t, st)) {
        const doel = kies(S, t, st, gx, gy, st.klauw, al);
        if (!doel) continue;
        raak++; al.push(doel);
        S.fx.push({ s: 'klauw', x1: gx, y1: gy, x2: doel.x, y2: doel.y });
        treffer(S, doel, st, t);
      }
      if (!raak) { t.cd = 0; return; }
      t.cd = 1; return;
    }
    if (st.grijp) {   // kraken: één of meer tentakels
      const al = [];
      for (let i = 0; i < (st.multi || 1); i++) { const doel = kies(S, t, st, null, null, null, al); if (!doel) break; al.push(doel); }
      if (!al.length) { t.cd = 0; return; }
      t.cd = 1; t.hoek = Math.atan2(al[0].y - t.y, al[0].x - t.x);
      for (const e of al) { S.fx.push({ s: 'tentakel', x1: t.x, y1: t.y, x2: e.x, y2: e.y }); treffer(S, e, st, t); }
      return;
    }
    if (st.golf) {
      const r2 = st.bereik * st.bereik; let raak = 0;
      for (const e of S.vijanden) if (e.hp > 0 && afst2(e.x, e.y, t.x, t.y) <= r2 && kanRaken(st, e)) { raak++; treffer(S, e, st, t); }
      if (!raak) { t.cd = 0; return; }
      t.cd = 1;
      S.fx.push({ s: t.soort === 'ijs' ? 'koud' : 'vlam', x: t.x, y: t.y, r: st.bereik });
      return;
    }
    const doel = kies(S, t, st);
    if (!doel) { t.cd = 0; return; }
    t.cd = 1;
    t.hoek = Math.atan2(doel.y - t.y, doel.x - t.x);
    if (st.keten) { bliksem(S, t, st, doel); return; }
    if (st.direct) { schicht(S, t, st, doel); return; }
    // kogel of pijl: richten op waar de vijand straks is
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
    if (st.kogel === 'lava') {   // lavabommen; met Uitbarsting meerdere, elk op een andere vijand
      const doelen = [[px, py]], al = [doel];
      for (let i = 1; i < (st.multi || 1); i++) {
        const e = kies(S, t, st, null, null, null, al); if (!e) break; al.push(e);
        const tijd2 = Math.sqrt(afst2(e.x, e.y, t.x, t.y)) / st.kogelSnel, v2 = e.verdoof > 0 ? 0 : e.snel * e.traag;
        doelen.push(punt(paden(S.kaart)[e.pad], e.d + v2 * tijd2));
      }
      for (const [qx, qy] of doelen) S.kogels.push({ k: 'bal', lava: true, x: t.x, y: t.y, sx: t.x, sy: t.y, tx: qx, ty: qy, snel: st.kogelSnel, st, bron: t.id });
      return;
    }
    const n = st.multi || 1, spreid = n > 1 ? (n > 2 ? 0.5 : 0.18) : 0;
    for (let i = 0; i < n; i++) {
      const h = hoek + (n > 1 ? -spreid / 2 + spreid * i / (n - 1) : 0);
      S.kogels.push({ k: 'pijl', x: t.x, y: t.y, vx: Math.cos(h) * st.kogelSnel, vy: Math.sin(h) * st.kogelSnel, door: st.door, geraakt: [], leef: (st.bereik * 1.6) / st.kogelSnel, st, bron: t.id });
    }
  }
  /** Een getal tussen 0 en 1 dat voor elke toren en elk schot anders is, maar wel vast (zelfde potje = zelfde uitkomst). */
  function toeval(t) { t.schot = (t.schot || 0) + 1; const x = Math.sin(t.id * 127.1 + t.schot * 311.7) * 43758.5453; return x - Math.floor(x); }
  /** Raketwerper: raketten naar het gekozen punt (of met Zoekkop naar de voorste vijand). */
  function raketten(S, t, st) {
    let mx = t.mik ? t.mik.x : t.x, my = t.mik ? t.mik.y : t.y;
    if (st.volgt) {
      const e = kies(S, t, Object.assign({}, st, { ziet: true }));
      if (!e) { t.cd = 0; return; }
      const tijd = Math.sqrt(afst2(e.x, e.y, t.x, t.y)) / st.kogelSnel, v = e.verdoof > 0 ? 0 : e.snel * e.traag;
      [mx, my] = punt(paden(S.kaart)[e.pad], e.d + v * tijd);
    } else {
      const r = st.splash + 40, r2 = r * r;
      if (!S.vijanden.some(e => e.hp > 0 && afst2(e.x, e.y, mx, my) <= r2 && kanRaken(st, e))) { t.cd = 0; return; }
    }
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
    if (!t._vp) {
      t._vp = [];
      const r2 = st.bereik * st.bereik;
      for (const P of paden(S.kaart)) for (let d = 0; d <= P.tot; d += 9) { const q = punt(P, d); if (afst2(q[0], q[1], t.x, t.y) <= r2 && q[0] > 14 && q[0] < W - 14 && q[1] > 14 && q[1] < H - 14) t._vp.push(q); }   // alleen op het zichtbare stuk van de weg
    }
    if (!t._vp.length) { t.cd = 0; return; }
    const q = t._vp[Math.floor(toeval(t) * t._vp.length)];
    t.cd = 1; t.hoek = Math.atan2(q[1] - t.y, q[0] - t.x);
    S.vallen.push({ x: q[0] + (toeval(t) - 0.5) * 10, y: q[1] + (toeval(t) - 0.5) * 10, n: st.val, st, bron: t.id, raak: [] });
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
  function schicht(S, t, st, doel) {
    const geraakt = [doel];
    let laatst = doel;
    for (let i = 1; i < st.door; i++) {
      let nb = null, nd = 90 * 90;
      for (const e of S.vijanden) if (e.hp > 0 && !geraakt.includes(e) && kanRaken(st, e)) { const d = afst2(e.x, e.y, laatst.x, laatst.y); if (d < nd) { nd = d; nb = e; } }
      if (!nb) break; geraakt.push(nb); laatst = nb;
    }
    let van = [t.x, t.y];
    for (const e of geraakt) {
      S.fx.push({ s: 'schicht', x1: van[0], y1: van[1], x2: e.x, y2: e.y });
      van = [e.x, e.y];
      if (st.splash) ontplof(S, e.x, e.y, st, t, e); else treffer(S, e, st, t);
    }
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
  function kogel(S, k, dt) {
    const t = S.torens.find(x => x.id === k.bron) || { id: k.bron, schade: 0, x: k.x, y: k.y };
    if (k.k === 'bal') {
      const dx = k.tx - k.x, dy = k.ty - k.y, d = Math.hypot(dx, dy), s = k.snel * dt;
      if (d <= s) {
        ontplof(S, k.tx, k.ty, k.st, t);
        if (k.lava && k.st.plas) S.plassen.push({ x: k.tx, y: k.ty, r: k.st.plasR || 22, t: k.st.plasDuur || 2.5, duur: k.st.plasDuur || 2.5, dps: k.st.plasDps || 1, traag: k.st.plasTraag || 0, bros: k.st.plasBros || 0, bron: k.bron });
        if (k.st.cluster && !k.klein) {
          const kl = Object.assign({}, k.st, { splash: 22, cluster: 0 });
          for (let i = 0; i < k.st.cluster; i++) { const h = i / k.st.cluster * Math.PI * 2; ontplof(S, k.tx + Math.cos(h) * 30, k.ty + Math.sin(h) * 30, kl, t); }
        }
        return false;
      }
      k.x += dx / d * s; k.y += dy / d * s;
      return true;
    }
    k.leef -= dt; if (k.leef <= 0) return false;
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.x < -20 || k.x > W + 20 || k.y < -20 || k.y > H + 20) return false;
    for (const e of S.vijanden) {
      if (e.hp <= 0 || k.geraakt.includes(e.id)) continue;
      const r = VIJANDEN[e.v].r + 5;
      if (afst2(e.x, e.y, k.x, k.y) > r * r) continue;
      if (VIJANDEN[e.v].vliegt && !k.st.lucht) continue;
      k.geraakt.push(e.id);
      if (k.st.splash) ontplof(S, e.x, e.y, k.st, t, e); else treffer(S, e, k.st, t);
      if (--k.door <= 0) return false;
    }
    return true;
  }
  /** Een vijand wordt geraakt door toren t (met waarden st). */
  function treffer(S, e, st, t) {
    const V = VIJANDEN[e.v];
    const pantserDicht = V.pantser && !st.pantser && st.soort === 'scherp';
    if (pantserDicht) { if (!st.brandDps) { S.fx.push({ s: 'tink', x: e.x, y: e.y }); return; } }
    else if (st.schade > 0) {
      let s = st.schade + e.bros + (e.auraBros || 0);
      if (V.baas && st.baasx) s *= st.baasx;
      if (V.scherpHalf && st.soort === 'scherp' && !st.zwaar) s /= 2;   // zware schichten (Ballista) gaan door steen
      if (st.smelt && V.pantser) s *= 2;
      if (V.vuurvast && st.soort === 'water') s *= 2;
      if (V.vliegt && st.luchtx) s *= st.luchtx;
      raakDirect(S, e, s, t.id, false, t);
    }
    if (e.hp <= 0) return;
    if (st.terug) {   // terugslaan (bliksem, griffioen) of terugsleuren (kraken); bazen en golems alleen met Maalstroom, en minder ver
      const zwaar = V.baas || V.ijsvast;
      if (!zwaar || st.baasTerug) e.d = Math.max(0, e.d - st.terug * (zwaar ? 0.3 : 1));
    }
    if (!V.ijsvast || st.baasTraag) {
      if (st.traagF && st.traagF < 1) {
        let f = st.traagF;
        if ((V.baas || V.ijsvast) && !st.baasTraag) f = 1 - (1 - f) * 0.5;
        if (V.baas && st.baasTraag) f = 1 - (1 - f) * 0.75;
        if (f <= e.traag || e.traagT <= 0) { e.traag = f; }
        e.traagT = Math.max(e.traagT, st.traagDuur || 1);
        if (st.bros) { e.bros = Math.max(e.bros, st.bros); e.brosT = Math.max(e.brosT, st.traagDuur || 1); }
      }
      if (st.verdoof && !V.ijsvast) e.verdoof = Math.max(e.verdoof, V.baas ? st.verdoof * 0.2 : st.verdoof);
    }
    if (st.brandDps && (!V.vuurvast || st.gif)) {
      const dps = st.brandDps * (st.smelt && V.pantser ? 2 : 1);
      if (dps >= e.brand || e.brandT <= 0) { e.brand = dps; e.brandBron = t.id; }
      e.brandT = Math.max(e.brandT, st.brandDuur || 2);
    }
  }
  function raakDirect(S, e, s, bronId, isBrand, t) {
    if (e.hp <= 0) return;
    const echt = Math.min(e.hp, s);
    e.hp -= s;
    const tw = t || S.torens.find(x => x.id === bronId);
    if (tw) tw.schade = (tw.schade || 0) + echt;
    if (e.hp <= 0.0001) { e.hp = 0; dood(S, e, tw); }
  }
  function dood(S, e, t) {
    const V = VIJANDEN[e.v];
    let g = V.geld * (S.golf > 60 ? 0.5 : S.golf > 40 ? 0.9 : 1);   // balans 19 dec: na golf 40 was 0,75
    if (t && t.st && t.st.goudKill) g += t.st.goudKill;
    let ga = 0; for (const a of S.torens) if (a.st && a.st.goudAura && afst2(a.x, a.y, e.x, e.y) <= a.st.bereik * a.st.bereik) ga = Math.max(ga, a.st.goudAura);
    g += ga;
    if (t && TORENS[t.soort]) { S.kills = S.kills || {}; S.kills[t.soort] = (S.kills[t.soort] || 0) + 1; t.kills = (t.kills || 0) + 1; }
    S.geld += Math.round(g * 10) / 10;
    S.gedood++;
    if (V.baas) S.fx.push({ s: 'boem', x: e.x, y: e.y, r: 60 });
    if (V.splits) {
      for (let i = 0; i < V.splits[1]; i++) {
        const k = maakVijand(S, V.splits[0], e.pad, Math.max(0, e.d - 6 - i * 10));
        k.traag = e.traag; k.traagT = e.traagT * 0.5;
      }
    }
  }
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
    Object.assign(S, { geld: +o.geld || 0, levens: +o.levens || 1, maxLevens: +o.maxLevens || S.maxLevens, golf: +o.golf || 0, laatste: +o.laatste || S.laatste, vrij: !!o.vrij, gelekt: +o.gelekt || 0, gedood: +o.gedood || 0, volgId: +o.volgId || 1, padBeurt: +o.padBeurt || 0 });
    S.torens = o.torens.filter(t => TORENS[t.soort]).map(t => ({ id: t.id, soort: t.soort, x: t.x, y: t.y, up: (t.up || [0, 0, 0]).slice(0, 3), doel: t.doel || 'eerste', besteed: t.besteed || 0, schade: t.schade || 0, kills: +t.kills || 0, meester: !!t.meester, cd: 0, hoek: -Math.PI / 2 }));
    for (const t of S.torens) {
      const T = TORENS[t.soort], m = o.torens.find(x => x.id === t.id).mik;
      if (T.st.mik || T.st.richting) { const q = m && isFinite(m.x) && isFinite(m.y) ? [m.x, m.y] : dichtstePad(S.kaart, t.x, t.y); t.mik = { x: q[0], y: q[1] }; t.richting = Math.atan2(q[1] - t.y, q[0] - t.x); }
      if (T.st.schip) { t.sx = t.x; t.sy = t.y; }
    }
    herbereken(S);
    return S;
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
    meesterVolgende, meesterUpgrade, meesterVrij, mijnInkomen, mijnOpbrengst, mijnFactor, standOpen, richt, dichtstePad, BOS, HOOG };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Bolwerk = api;
})(typeof window !== 'undefined' ? window : globalThis);
