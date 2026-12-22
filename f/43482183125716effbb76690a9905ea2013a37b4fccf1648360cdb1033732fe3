// Fitness update 2 (dec 2026): medailles, tips en je kracht vergelijken. Los te testen (tests/fitness-meer.test.js).
// In de pagina window.FitMeer; gebruikt window.Fit (logica.js).
//
// Gekozen door Wouter:
//   - Tips over het schema (frequentie, rust, balans) én over progressie (stagnatie, tijd om te verhogen); allebei uit te zetten.
//   - Vergelijken met bekende krachtstandaarden per geslacht en lichaamsgewicht, met geschatte 1RM én echte max naast elkaar.
//     Bron: Strength Level (strengthlevel.com, tabellen in kg, opgehaald december 2026), gebaseerd op tientallen miljoenen
//     gelogde lifts. 'Normale mens' = hun niveau Beginner (sterker dan ±5% van de mensen die trainen; vergelijkbaar met
//     'ongetraind' bij ExRx: iemand die de oefening goed kan uitvoeren maar niet traint). 'Sporter' = hun niveau
//     Intermediate: de middelste van de mensen die trainen (sterker dan ±50%).
//   - Medailles in vier soorten: consistentie, records en mijlpalen, volume, grappig en verborgen.
(function (root) {
  'use strict';
  const F = typeof module === 'object' && module.exports ? require('./logica.js') : root.Fit;
  const { sleutel, fmt, gem, dagKey, weekKey, maandKey, DAG } = F;

  // ---------------------------------------------------------------- krachtstandaarden
  const STD_TAB = {
    man: { bw0: 50, rijen: { bench: '27 41 58 78 101|32 47 65 87 110|37 53 72 95 119|42 59 79 102 128|47 64 85 110 136|51 70 92 117 144|56 75 98 124 151|60 80 104 130 158|65 85 109 137 165|69 90 115 143 172|73 95 120 149 179|77 99 125 155 185|81 104 131 160 191|85 108 135 166 197|89 113 140 171 203|93 117 145 176 209|97 121 150 181 214|100 125 154 186 220|104 129 158 191 225', squat: '36 55 78 106 137|43 63 88 118 150|49 71 98 129 162|56 79 107 139 174|62 86 116 149 185|69 94 124 159 196|75 101 132 168 206|81 108 140 177 216|87 115 148 186 226|93 121 156 194 235|98 128 163 203 244|104 134 170 211 253|109 140 177 218 261|115 147 184 226 270|120 152 191 233 278|125 158 197 240 285|130 164 203 247 293|135 169 209 254 300|140 175 215 261 307', deadlift: '46 68 96 129 164|54 77 107 141 178|61 86 117 153 191|68 95 127 164 204|75 103 137 175 216|82 111 146 186 228|89 119 155 196 239|96 127 164 205 250|102 134 172 215 260|108 141 180 224 270|114 148 188 232 279|120 155 195 241 289|126 161 203 249 298|132 168 210 257 306|137 174 217 265 315|143 180 224 272 323|148 186 231 280 331|153 192 237 287 339|159 198 243 294 346', ohp: '15 24 36 51 67|18 28 41 56 73|21 32 45 62 79|24 35 50 67 85|27 39 54 72 90|30 43 58 76 96|33 46 62 81 101|36 49 66 85 106|38 53 70 90 111|41 56 74 94 115|44 59 77 98 120|47 62 81 102 124|49 65 84 105 128|52 68 87 109 132|54 71 90 113 136|56 73 94 116 140|59 76 97 119 144|61 79 100 123 147|63 81 102 126 151', curl: '11 19 30 43 58|13 22 33 47 62|15 24 36 50 66|17 26 39 54 70|18 28 41 57 74|20 31 44 60 77|22 33 46 63 80|23 35 49 65 84|25 36 51 68 87|26 38 53 71 89|28 40 55 73 92|29 42 57 75 95|31 44 60 78 97|32 45 61 80 100|34 47 63 82 102|35 49 65 84 105|36 50 67 86 107|38 52 69 88 109|39 53 71 90 111', row: '23 36 52 72 94|27 41 59 80 103|31 46 65 87 111|36 51 71 94 119|40 56 77 101 127|44 61 83 107 134|48 66 88 114 141|52 71 93 120 147|56 75 99 125 154|59 79 104 131 160|63 84 108 136 166|67 88 113 142 172|70 92 118 147 178|74 96 122 152 183|77 100 127 157 188|80 103 131 161 194|84 107 135 166 199|87 111 139 170 203|90 114 143 175 208' } },
    vrouw: { bw0: 40, rijen: { bench: '10 19 33 49 68|12 22 36 54 74|14 25 40 58 79|17 28 44 62 84|19 31 47 66 88|21 33 50 70 92|22 36 53 74 96|24 38 56 77 100|26 40 59 80 104|28 43 61 83 107|30 45 64 86 111|31 47 66 89 114|33 49 69 92 117|35 51 71 94 120|36 53 73 97 123|38 54 75 99 126|39 56 77 102 128', squat: '19 34 53 76 102|23 38 58 82 110|26 42 63 88 116|29 46 68 94 123|32 49 72 99 129|35 53 76 104 134|37 56 80 109 140|40 59 84 113 145|42 62 88 117 149|45 65 91 121 154|47 68 94 125 158|49 71 98 129 162|52 74 101 132 166|54 76 104 136 170|56 79 107 139 174|58 81 109 142 177|60 83 112 145 181', deadlift: '26 43 65 92 121|30 48 71 99 129|34 52 76 105 136|37 56 81 111 143|40 60 86 116 149|43 64 90 121 155|46 68 95 126 160|49 71 99 131 166|52 74 102 135 170|54 77 106 139 175|57 80 109 143 180|59 83 113 147 184|61 86 116 151 188|64 89 119 154 192|66 91 122 158 196|68 94 125 161 200|70 96 128 164 203', ohp: '7 13 22 33 45|9 15 24 36 48|10 17 27 38 51|11 19 29 41 54|12 20 31 43 57|14 22 32 45 59|15 23 34 47 62|16 25 36 49 64|17 26 37 51 66|18 27 39 53 68|19 28 40 54 70|20 30 42 56 72|21 31 43 58 74|22 32 45 59 75|23 33 46 61 77|24 34 47 62 79|24 35 48 64 80', curl: '4 10 17 27 38|5 11 19 29 41|6 12 20 31 43|7 13 22 33 45|8 14 23 34 47|8 15 24 36 49|9 16 26 37 51|10 17 27 39 52|11 18 28 40 54|11 19 29 41 55|12 20 30 43 57|12 21 31 44 58|13 21 32 45 59|14 22 33 46 61|14 23 34 47 62|15 24 35 48 63|15 24 36 49 64', row: '12 21 33 48 65|14 23 36 51 69|15 25 38 54 72|17 27 41 57 75|18 29 43 59 78|19 30 44 62 80|20 32 46 64 83|22 33 48 66 85|23 35 50 68 87|24 36 51 69 89|25 37 53 71 91|26 38 54 73 93|27 40 56 74 95|28 41 57 76 97|29 42 58 78 99|29 43 60 79 100|30 44 61 80 102' } }
  };
  const NIVEAUS = ['Beginner', 'Gevorderde beginner', 'Gemiddelde sporter', 'Gevorderd', 'Elite'];
  const PERC = [5, 20, 50, 80, 95];
  const LIFTS = [
    { id: 'bench', naam: 'Bankdrukken', voorbeeld: 'Bench press', past: n => /bench|bankdruk/.test(n) && !/incline|decline|dumbbell|dumbell|\bdb\b|hellend|schuin|close|smal|machine|smith|floor|board|pause/.test(n) },
    { id: 'squat', naam: 'Squat', voorbeeld: 'Squat', past: n => /squat|kniebuig/.test(n) && !/front|goblet|split|hack|bulgar|sissy|box|zercher|smith|pistol|jump|overhead|leg press|belt|safety|pause|machine|cossack/.test(n) },
    { id: 'deadlift', naam: 'Deadlift', voorbeeld: 'Deadlift', past: n => /dead.?lift|doodtrek/.test(n) && !/romanian|rdl|roemeens|stiff|single|deficit|rack|trap|hex|snatch|block/.test(n) },
    { id: 'ohp', naam: 'Overhead press', voorbeeld: 'Overhead press', past: n => /overhead press|\bohp\b|military|shoulder press|schouderdruk|strict press/.test(n) && !/dumbbell|dumbell|\bdb\b|machine|seated|zittend|arnold|landmine|smith|behind/.test(n) },
    { id: 'row', naam: 'Barbell row', voorbeeld: 'Barbell row', past: n => /row|roei/.test(n) && /barbell|bent|pendlay|stang|halter/.test(n) && !/dumbbell|dumbell|\bdb\b|machine|cable|seal|t-bar|upright|kabel/.test(n) },
    { id: 'curl', naam: 'Barbell curl', voorbeeld: 'Barbell curl', past: n => /curl/.test(n) && /barbell|stang|ez/.test(n) && !/preacher|wrist|reverse|pols|spider|drag/.test(n) }
  ];
  const LIFT = Object.fromEntries(LIFTS.map(l => [l.id, l]));
  /** Standaard op een lichaamsgewicht: [beginner, novice, intermediate, advanced, elite] in kg (lineair tussen de rijen). */
  function standaard(lift, geslacht, bw) {
    const tab = STD_TAB[geslacht === 'vrouw' ? 'vrouw' : 'man'], s = tab.rijen[lift];
    if (!s || !(bw > 0)) return null;
    const rij = s.split('|').map(r => r.split(' ').map(Number));
    const x = Math.max(0, Math.min(rij.length - 1, (bw - tab.bw0) / 5)), i = Math.floor(x), f = x - i;
    const a = rij[i], b = rij[Math.min(rij.length - 1, i + 1)];
    return a.map((v, k) => v + (b[k] - v) * f);
  }
  /** Hoeveel procent van de mensen die trainen (zelfde geslacht en gewicht) je ongeveer verslaat, en je niveau. */
  function plek(kg, std) {
    if (!(kg > 0) || !std) return null;
    let p;
    if (kg <= std[0]) p = Math.max(1, PERC[0] * kg / std[0]);
    else if (kg >= std[4]) p = Math.min(99, 95 + 4 * Math.min(1, (kg - std[4]) / (std[4] * 0.15)));
    else { let i = 0; while (kg > std[i + 1]) i++; p = PERC[i] + (PERC[i + 1] - PERC[i]) * (kg - std[i]) / (std[i + 1] - std[i]); }
    let n = -1; std.forEach((v, i) => { if (kg >= v) n = i; });
    return { pct: Math.round(p), niveau: n < 0 ? 'Onder beginner' : NIVEAUS[n], n };
  }
  /** Welke oefening telt voor een lift: zelf gekoppeld (koppel[lift] = naam) of herkend aan de naam (de vaakst gedane). */
  function oefVoorLift(trainingen, lift, koppel) {
    const oefs = F.oefeningen(trainingen);
    if (koppel && koppel[lift]) { const k = oefs.find(o => sleutel(o.naam) === sleutel(koppel[lift])); if (k) return k.naam; }
    const l = LIFT[lift]; if (!l) return null;
    const kand = oefs.filter(o => l.past(' ' + sleutel(o.naam) + ' ')).sort((a, b) => b.n - a.n);
    return kand.length ? kand[0].naam : null;
  }
  /** Vergelijking per lift. opties = { geslacht, koppel, nu }. Geschatte 1RM: beste van de laatste 3 maanden (anders
      ooit, met oud: true). Echte max: zwaarste set van 1 herhaling ooit (volledige ROM). */
  function vergelijk(trainingen, metingen, opties) {
    opties = opties || {};
    const nu = opties.nu || Date.now(), bw = F.gewichtOp(metingen, nu), geslacht = opties.geslacht === 'vrouw' ? 'vrouw' : 'man';
    const rec = F.records(trainingen, metingen).huidig.oef;
    return LIFTS.map(l => {
      const naam = oefVoorLift(trainingen, l.id, opties.koppel);
      const uit = { lift: l.id, liftNaam: l.naam, oef: naam, bw, geslacht, e1: null, max: null, oud: false };
      const std = standaard(l.id, geslacht, bw);
      uit.std = std; uit.normaal = std ? std[0] : null; uit.sporter = std ? std[2] : null;
      if (!naam) return uit;
      const h = F.historie(trainingen, metingen, naam).filter(x => x.telt && x.e1);
      const recent = h.filter(x => x.t >= nu - 91 * DAG);
      const best = xs => xs.length ? Math.max(...xs.map(x => x.e1)) : null;
      uit.e1 = best(recent); if (uit.e1 == null && h.length) { uit.e1 = best(h); uit.oud = true; }
      const r = rec[sleutel(naam)]; uit.max = r && r.max1 ? r.max1 : null;
      uit.plekE1 = plek(uit.e1, std); uit.plekMax = plek(uit.max, std);
      uit.xNormaal = uit.e1 && uit.normaal ? uit.e1 / uit.normaal : null;
      uit.xSporter = uit.e1 && uit.sporter ? uit.e1 / uit.sporter : null;
      uit.rel = uit.e1 && bw ? uit.e1 / bw : null;
      return uit;
    });
  }
  /** Ranglijst per lift met de mensen uit je Samen-groepen (deel = [{naam, ik, geslacht, lifts:{id:{e1, max, rel}}}]). */
  function ranglijst(deel, lift) {
    return (deel || []).filter(p => p && p.lifts && p.lifts[lift] && p.lifts[lift].rel > 0)
      .map(p => ({ naam: p.naam, ik: !!p.ik, geslacht: p.geslacht, e1: p.lifts[lift].e1, max: p.lifts[lift].max, rel: p.lifts[lift].rel }))
      .sort((a, b) => b.rel - a.rel);
  }

  // ---------------------------------------------------------------- medailles
  // Elke medaille: { id (vast, wordt bewaard), e, naam, uitleg, soort, doel, tel(ctx) → getal, verborgen (pas zichtbaar als je hem hebt) }
  const SOORTEN = { cons: 'Consistentie', rec: 'Records en mijlpalen', vol: 'Volume', fun: 'Grappig en verborgen' };
  const M = [];
  const m = (soort, id, e, naam, uitleg, doel, tel, verborgen) => M.push({ soort, id, e, naam, uitleg, doel, tel, verborgen: !!verborgen });

  // consistentie
  m('cons', 'eerste', '🎉', 'Eerste stap', 'Je eerste training gelogd', 1, c => c.nDagen);
  [[3, '🥉', 'Drie op een rij'], [4, '🥈', 'Vier in een week'], [5, '🥇', 'Vijf in een week'], [6, '💪', 'Rustdag? Wat is dat']].forEach(([n, e, naam]) =>
    m('cons', 'week' + n, e, naam, `${n} keer trainen in één week`, n, c => c.maxWeek));
  [[10, '📅', 'Maand vol'], [15, '🗓️', 'Vaste klant'], [20, '🏟️', 'Woont in de sportschool']].forEach(([n, e, naam]) =>
    m('cons', 'maand' + n, e, naam, `${n} keer trainen in één kalendermaand`, n, c => c.maxMaand));
  [[4, '🔥', 'Op stoom'], [8, '🚂', 'Niet te stoppen'], [12, '⛓️', 'Ijzeren discipline'], [26, '🌗', 'Half jaar standvastig'], [52, '🌍', 'Een jaar lang']].forEach(([n, e, naam]) =>
    m('cons', 'reeks' + n, e, naam, `${n} weken op rij minstens 2 keer getraind`, n, c => c.reeks));
  [[10, '🔟'], [25, '🎖️'], [50, '🏅'], [100, '💯'], [250, '🏛️'], [500, '👑']].forEach(([n, e]) =>
    m('cons', 'tot' + n, e, n + ' trainingen', `In totaal ${n} trainingen`, n, c => c.nDagen));
  m('cons', 'maanden3', '📈', 'Kwartaal van ijzer', '3 maanden op rij minstens 8 trainingen per maand', 3, c => c.maandReeks);
  m('cons', 'comeback', '🦅', 'Comeback kid', 'Weer trainen na 3 weken of langer niets', 1, c => c.comeback);
  m('cons', 'dagcheck7', '🩺', 'Lijf in de gaten', '7 dagen op rij de dagcheck ingevuld', 7, c => c.checkReeks);
  m('cons', 'dagcheck30', '🧘', 'Luistert naar zijn lijf', '30 dagen op rij de dagcheck ingevuld', 30, c => c.checkReeks);
  m('cons', 'weeg30', '⚖️', 'Weegschaalvriend', '30 keer je lichaamsgewicht ingevuld', 30, c => c.nMetingen);

  // records en mijlpalen
  [[1, '🏆', 'Eerste record'], [10, '🏆', 'Recordjager'], [25, '🏆', 'Recordmachine'], [50, '🏆', 'Recordfabriek'], [100, '🏆', 'Recordkoning'], [250, '🏆', 'Legende']].forEach(([n, e, naam]) =>
    m('rec', 'pr' + n, e, naam, n === 1 ? 'Je eerste persoonlijke record gebroken' : `${n} persoonlijke records gebroken`, n, c => c.nPr));
  m('rec', 'prdag3', '⚡', 'Op dreef', '3 records in één training', 3, c => c.prDag);
  m('rec', 'prdag5', '🌩️', 'Onweer in de sportschool', '5 records in één training', 5, c => c.prDag);
  m('rec', 'prreeks3', '🎯', 'Recordreeks', '3 trainingen op rij minstens één record', 3, c => c.prReeks);
  m('rec', 'prreeks5', '🚀', 'Raket', '5 trainingen op rij minstens één record', 5, c => c.prReeks);
  m('rec', 'max1', '🧨', 'Alles of niets', 'Je eerste echte max: een set van 1 herhaling', 1, c => c.nMax1);
  const LIFTDOEL = [
    ['bench', 60, '🔵', 'Eén schijf aan elke kant', 'Bankdrukken met 60 kg'], ['bench', 100, '🔵', 'Twee schijven bankdrukken', 'Bankdrukken met 100 kg'], ['bench', 140, '🔵', 'Drie schijven bankdrukken', 'Bankdrukken met 140 kg'],
    ['squat', 100, '🟢', 'Twee schijven squat', 'Squat met 100 kg'], ['squat', 140, '🟢', 'Drie schijven squat', 'Squat met 140 kg'], ['squat', 180, '🟢', 'Vier schijven squat', 'Squat met 180 kg'],
    ['deadlift', 140, '🔴', 'Drie schijven deadlift', 'Deadlift met 140 kg'], ['deadlift', 180, '🔴', 'Vier schijven deadlift', 'Deadlift met 180 kg'], ['deadlift', 220, '🔴', 'Vijf schijven deadlift', 'Deadlift met 220 kg'],
    ['ohp', 40, '🟡', 'Boven je hoofd', 'Overhead press met 40 kg'], ['ohp', 60, '🟡', 'Eén schijf boven je hoofd', 'Overhead press met 60 kg'], ['ohp', 80, '🟡', 'Atlas', 'Overhead press met 80 kg']
  ];
  LIFTDOEL.forEach(([l, kg, e, naam, uitleg]) => m('rec', l + kg, e, naam, uitleg + ' (echt getild, volledige ROM)', kg, c => c.lift[l] || 0));
  [['bench', 1, 'Je eigen gewicht gedrukt', 'Bankdrukken met je lichaamsgewicht'], ['squat', 1.5, 'Anderhalve jij', 'Squat met 1,5× je lichaamsgewicht'],
    ['deadlift', 2, 'Dubbel jezelf', 'Deadlift met 2× je lichaamsgewicht'], ['ohp', 0.75, 'Driekwart jij omhoog', 'Overhead press met 0,75× je lichaamsgewicht']].forEach(([l, x, naam, uitleg]) =>
    m('rec', l + 'bw', '🦍', naam, uitleg, 100, c => c.bw > 0 && c.lift[l] ? Math.floor(c.lift[l] / (c.bw * x) * 100) : 0));
  [[300, 'Club van 300'], [400, 'Club van 400'], [454, 'Duizendponder'], [500, 'Club van 500']].forEach(([kg, naam]) =>
    m('rec', 'totaal' + kg, '🏋️', naam, `Bankdrukken + squat + deadlift samen ${kg} kg`, kg, c => c.totaal));
  [[10, '🌱', 'Groeispurt'], [25, '🌿', 'Flink sterker'], [50, '🌳', 'Anderhalf keer zo sterk'], [100, '🌲', 'Verdubbelaar']].forEach(([p, e, naam]) =>
    m('rec', 'groei' + p, e, naam, `Geschatte 1RM van een oefening ${p}% omhoog sinds je begon`, p, c => Math.floor(c.groei)));
  m('rec', 'allround', '🧩', 'Allrounder', 'In één week borst, rug, schouders, armen, benen (voor en achter) en buik getraind', 1, c => c.allround);

  // volume
  [[1000, '🪨', 'Ton getild', '1.000 kg volume in één training'], [5000, '🧱', 'Vijf ton', '5.000 kg in één training'], [10000, '🏗️', 'Hijskraan', '10.000 kg in één training']].forEach(([kg, e, naam, uitleg]) =>
    m('vol', 'sessie' + kg, e, naam, uitleg, kg, c => Math.round(c.maxSessie)));
  [[1000, '🚗', 'Een auto getild'], [6000, '🐘', 'Een olifant getild'], [40000, '🚛', 'Een vrachtwagen getild'], [150000, '🐋', 'Een blauwe vinvis getild'],
    [225000, '🗽', 'Het Vrijheidsbeeld getild'], [400000, '✈️', 'Een Boeing 747 getild'], [7300000, '🗼', 'De Eiffeltoren getild']].forEach(([kg, e, naam]) =>
    m('vol', 'ton' + kg, e, naam, `In totaal ${fmt(kg / 1000, 0)} ton getild`, kg, c => Math.round(c.ton)));
  [100, 500, 1000, 5000].forEach(n => m('vol', 'sets' + n, '🔁', fmt(n, 0) + ' sets', `In totaal ${fmt(n, 0)} sets`, n, c => c.sets));
  [1000, 10000, 50000].forEach(n => m('vol', 'reps' + n, '🔂', fmt(n, 0) + ' herhalingen', `In totaal ${fmt(n, 0)} herhalingen`, n, c => c.reps));
  m('vol', 'spierweek20', '🎯', 'Volle bak', '20 sets voor één spiergroep in één week', 20, c => Math.floor(c.maxSpierWeek));
  [10, 50, 100, 250].forEach(u => m('vol', 'uur' + u, '⏱️', u + ' uur getraind', `In totaal ${u} uur in de sportschool`, u, c => Math.floor(c.uren)));

  // grappig en verborgen
  m('fun', 'vroeg', '🐓', 'Vroege vogel', 'Een training begonnen vóór half zeven', 1, c => c.vroeg, 1);
  m('fun', 'laat', '🦉', 'Nachtuil', 'Een training begonnen na tien uur ’s avonds', 1, c => c.laat, 1);
  m('fun', 'nieuwjaar', '🎆', 'Goede voornemens', 'Getraind op 1 januari', 1, c => c.datum('01-01'), 1);
  m('fun', 'kerst', '🎄', 'Kerstpudding verbranden', 'Getraind met kerst (24–26 december)', 1, c => c.datum('12-24') + c.datum('12-25') + c.datum('12-26'), 1);
  m('fun', 'koningsdag', '👑', 'Oranje boven', 'Getraind op Koningsdag', 1, c => c.datum('04-27'), 1);
  m('fun', 'halloween', '🎃', 'Spookachtig sterk', 'Getraind op Halloween', 1, c => c.datum('10-31'), 1);
  m('fun', 'pi', '🥧', 'Pi-dag', 'Getraind op 14 maart (3,14)', 1, c => c.datum('03-14'), 1);
  m('fun', 'midzomer', '☀️', 'Midzomerkracht', 'Getraind op de langste dag (21 juni)', 1, c => c.datum('06-21'), 1);
  m('fun', 'schrikkel', '🐸', 'Schrikkelspringer', 'Getraind op 29 februari', 1, c => c.datum('02-29'), 1);
  m('fun', 'vrijdag13', '🐈‍⬛', 'Bijgelovig? Nooit van gehoord', 'Getraind op vrijdag de 13e', 1, c => c.vrijdag13, 1);
  m('fun', 'zondag10', '⛪', 'Zondagsrust? Nee hoor', '10 keer op zondag getraind', 10, c => c.zondag, 1);
  m('fun', 'weekend', '🛡️', 'Weekendstrijder', 'Zaterdag én zondag in hetzelfde weekend getraind', 1, c => c.weekend, 1);
  m('fun', 'marathon', '🐢', 'Marathonsessie', 'Een training van 2 uur of langer', 1, c => c.lang, 1);
  m('fun', 'snel', '⚡', 'Snelkookpan', 'Minstens 8 sets in 25 minuten of minder', 1, c => c.snel, 1);
  m('fun', 'legday', '🍗', 'Never skip leg day', '4 weken op rij benen getraind', 4, c => c.benenReeks, 1);
  m('fun', 'antwoord', '🌌', 'Het antwoord op alles', 'Precies 42 herhalingen van één oefening in een training', 1, c => c.tweeenveertig, 1);
  m('fun', 'palindroom', '🔄', 'Palindroom', 'Een trainingsvolume dat je ook achterstevoren kunt lezen (bv. 12.321 kg)', 1, c => c.palindroom, 1);
  m('fun', 'trouw', '💍', 'Trouwe fan', 'Eén oefening in 50 trainingen gedaan', 50, c => c.trouw, 1);
  m('fun', 'ontdekker', '🧭', 'Ontdekkingsreiziger', '30 verschillende oefeningen gedaan', 30, c => c.nOef, 1);
  m('fun', 'drop', '🍬', 'Dropkoning', '10 drop sets gedaan', 10, c => c.drops, 1);
  m('fun', 'tempo', '🎼', 'Tempomaker', '20 sets met een tempo erbij', 20, c => c.tempo, 1);
  m('fun', 'dagboek', '📓', 'Dagboekschrijver', '10 trainingen met een notitie', 10, c => c.notities, 1);
  m('fun', 'precies100', '💯', 'Rond getal', 'Een set met precies 100 kg', 1, c => c.honderd, 1);

  /** Het langste aantal weken op rij (van de eerste tot de laatste week in wkn) waarin ok(weeksleutel) klopt. */
  function weekenOpRij(wkn, ok) {
    let reeks = 0;
    if (!wkn.length) return 0;
    let cur = 0, w = F.dagMs(wkn[0]);
    const laatste = F.dagMs(wkn[wkn.length - 1]);
    while (w <= laatste + DAG) { cur = ok(weekKey(w)) ? cur + 1 : 0; reeks = Math.max(reeks, cur); w += 7 * DAG; }
    return reeks;
  }
  /** Het langste aantal maanden op rij met minstens 8 trainingen. */
  function maandenOpRij(perMaand) {
    const mnd = Object.keys(perMaand).sort();
    let maandReeks = 0;
    if (!mnd.length) return 0;
    let cur = 0, [y, mm] = mnd[0].split('-').map(Number);
    const eind = mnd[mnd.length - 1];
    for (let i = 0; i < 1200; i++) {
      const k = y + '-' + String(mm).padStart(2, '0');
      cur = (perMaand[k] || 0) >= 8 ? cur + 1 : 0; maandReeks = Math.max(maandReeks, cur);
      if (k >= eind) break;
      mm++; if (mm > 12) { mm = 1; y++; }
    }
    return maandReeks;
  }
  /** Getraind op vrijdag de 13e, en een heel weekend (zaterdag én zondag)? */
  function bijzondereDagen(dagSet) {
    let vrijdag13 = 0, weekend = 0;
    dagSet.forEach(k => {
      const d = new Date(F.dagMs(k));
      if (d.getDay() === 5 && d.getDate() === 13) vrijdag13 = 1;
      if (d.getDay() === 6 && dagSet.includes(dagKey(F.dagMs(k) + DAG))) weekend = 1;
    });
    return { vrijdag13, weekend };
  }
  /** Alles wat de medailles tellen, in één keer uitgerekend. */
  function teller(trainingen, metingen, dagen, opties) {
    opties = opties || {};
    const trs = F.trainingenOp(trainingen).filter(t => t.klaar !== false || (t.oefeningen || []).some(o => (o.sets || []).some(F.geldigeSet)));
    const dagSet = [...new Set(trs.map(t => dagKey(t.start)))].sort();
    const perWeek = {}, perMaand = {};
    dagSet.forEach(k => { const t = F.dagMs(k); perWeek[weekKey(t)] = (perWeek[weekKey(t)] || 0) + 1; perMaand[maandKey(t)] = (perMaand[maandKey(t)] || 0) + 1; });
    // weken op rij met minstens 2 trainingen
    const wkn = Object.keys(perWeek).sort();
    const reeks = weekenOpRij(wkn, k => (perWeek[k] || 0) >= 2);
    const maandReeks = maandenOpRij(perMaand);
    let comeback = 0;
    for (let i = 1; i < dagSet.length; i++) if (F.dagMs(dagSet[i]) - F.dagMs(dagSet[i - 1]) >= 21 * DAG) comeback = 1;
    // dagcheck op rij (alleen echte dagchecks)
    const checks = [...new Set((dagen || []).filter(d => d && d.datum && (Object.keys(d.pijn || {}).length || Object.keys(d.moe || {}).length || d.alg != null)).map(d => d.datum))].sort();
    let checkReeks = 0, cur = 0;
    checks.forEach((k, i) => { cur = i && Math.round((F.dagMs(k) - F.dagMs(checks[i - 1])) / DAG) === 1 ? cur + 1 : 1; checkReeks = Math.max(checkReeks, cur); });

    const rec = F.records(trs, metingen);
    const prPer = {}; rec.events.forEach(e => { prPer[e.training] = (prPer[e.training] || 0) + 1; });
    let prReeks = 0; cur = 0;
    trs.forEach(t => { cur = prPer[t.id] ? cur + 1 : 0; prReeks = Math.max(prReeks, cur); });
    const nMax1 = Object.values(rec.huidig.oef).filter(o => o.max1 > 0).length;

    // lifts: zwaarste echt getilde gewicht (volledige ROM)
    const lift = {};
    LIFTS.forEach(l => { const naam = oefVoorLift(trs, l.id, opties.koppel); const r = naam && rec.huidig.oef[sleutel(naam)]; lift[l.id] = r ? r.kg : 0; });
    const bw = F.gewichtOp(metingen, opties.nu || Date.now());
    const groei = Math.max(0, ...F.alleProgressie(trs, metingen, 0).filter(p => p.n > 1 && p.e1.pct != null).map(p => p.e1.pct));

    let ton = 0, sets = 0, reps = 0, duur = 0, maxSessie = 0, vroeg = 0, laat = 0, lang = 0, snel = 0, zondag = 0, tweeenveertig = 0, palindroom = 0, drops = 0, tempo = 0, notities = 0, honderd = 0;
    const datums = new Set(), oefTel = {}, perWeekSpier = {}, perWeekGroepen = {}, benenWeek = new Set();
    trs.forEach(t => {
      const s = F.sessie(t, F.gewichtOp(metingen, t.start)), d = new Date(t.start), du = F.duur(t);
      ton += s.ton; sets += s.sets; reps += s.reps; duur += du; maxSessie = Math.max(maxSessie, s.ton);
      const min = d.getHours() * 60 + d.getMinutes();
      if (min < 390) vroeg = 1; if (min >= 22 * 60) laat = 1;
      if (du >= 2 * 3600e3) lang = 1; if (du > 0 && du <= 25 * 60000 && s.sets >= 8) snel = 1;
      if (d.getDay() === 0) zondag++;
      datums.add(dagKey(t.start).slice(5));
      const r = String(Math.round(s.ton)); if (r.length >= 4 && r === r.split('').reverse().join('')) palindroom = 1;
      Object.values(s.perOef).forEach(o => { if (o.reps === 42) tweeenveertig = 1; });
      new Set((t.oefeningen || []).filter(o => (o.sets || []).some(F.geldigeSet)).map(o => sleutel(o.naam))).forEach(k => { oefTel[k] = (oefTel[k] || 0) + 1; });
      (t.oefeningen || []).forEach(o => (o.sets || []).filter(F.geldigeSet).forEach(x => { if ((x.drop || []).length) drops++; if (x.tempo) tempo++; if (F.num(x.kg) === 100 && F.setReps(x) > 0) honderd = 1; }));
      if (String(t.notitie || '').trim()) notities++;
      const wk = weekKey(t.start);
      const ws = perWeekSpier[wk] = perWeekSpier[wk] || {}, wg = perWeekGroepen[wk] = perWeekGroepen[wk] || new Set();
      Object.entries(s.perSpier).forEach(([g, v]) => { ws[g] = (ws[g] || 0) + v.sets; if (v.sets) wg.add(g); });
      if (['quadriceps', 'hamstrings', 'billen'].some(g => s.perSpier[g] && s.perSpier[g].sets)) benenWeek.add(wk);
    });
    const maxSpierWeek = Math.max(0, ...Object.values(perWeekSpier).flatMap(w => Object.values(w)));
    const allround = Object.values(perWeekGroepen).some(g => ['borst', 'rug', 'schouders', 'quadriceps', 'hamstrings', 'buik'].every(x => g.has(x)) && (g.has('biceps') || g.has('triceps'))) ? 1 : 0;
    const benenReeks = weekenOpRij(wkn, k => benenWeek.has(k));
    const { vrijdag13, weekend } = bijzondereDagen(dagSet);
    return {
      nDagen: dagSet.length, maxWeek: Math.max(0, ...Object.values(perWeek)), maxMaand: Math.max(0, ...Object.values(perMaand)), reeks, maandReeks, comeback, checkReeks,
      nMetingen: F.metingenOp(metingen).length, nPr: rec.events.length, prDag: Math.max(0, ...Object.values(prPer)), prReeks, nMax1, lift, bw,
      totaal: (lift.bench || 0) + (lift.squat || 0) + (lift.deadlift || 0), groei, allround,
      ton, sets, reps, uren: duur / 3600e3, maxSessie, maxSpierWeek, vroeg, laat, lang, snel, zondag, weekend, vrijdag13, benenReeks, tweeenveertig, palindroom,
      trouw: Math.max(0, ...Object.values(oefTel)), nOef: Object.keys(oefTel).length, drops, tempo, notities, honderd,
      datum: md => datums.has(md) ? 1 : 0
    };
  }
  /** Alle medailles met je stand: [{ id, e, naam, uitleg, soort, verborgen, doel, nu, heb }]. */
  function medailles(trainingen, metingen, dagen, opties) {
    const c = teller(trainingen, metingen, dagen, opties);
    return M.map(d => { const n = Math.max(0, +d.tel(c) || 0); return { id: d.id, e: d.e, naam: d.naam, uitleg: d.uitleg, soort: d.soort, verborgen: d.verborgen, doel: d.doel, nu: Math.min(n, d.doel), heb: n >= d.doel }; });
  }
  /** Nieuw behaalde medailles ten opzichte van wat al bewaard is (bewaard = {id: tijd}). */
  function nieuweMedailles(lijst, bewaard) {
    return lijst.filter(x => x.heb && !(bewaard && bewaard[x.id]));
  }

  // ---------------------------------------------------------------- tips
  // Gebaseerd op het gangbare onderzoek naar spiergroei: per spiergroep ongeveer 2× per week trainen geeft meer groei dan
  // 1× (Schoenfeld e.a. 2016), en ±10–20 harde sets per week is een goed bereik (Schoenfeld e.a. 2017; boven de 20 levert
  // weinig extra op en lijdt het herstel). Omdat je elke set tot falen traint, zit je met minder sets al snel goed.
  const SUB_TIP = {
    'schouders.achter': 'face pulls of reverse flyes', 'schouders.zij': 'lateral raises', 'borst.boven': 'incline bench press',
    'rug.lats': 'lat pulldown of pull-ups', 'rug.midden': 'rows', 'rug.erectors': 'back extensions', 'biceps.brachialis': 'hammer curls',
    'triceps.lang': 'overhead triceps extensions', 'billen.medius': 'abductie of side-lying leg raises', 'kuiten.soleus': 'seated calf raises',
    'buik.schuin': 'pallof press of side plank', 'heup.adductoren': 'de adductormachine of een copenhagen plank'
  };
  const GROOT = ['borst', 'rug', 'schouders', 'quadriceps', 'hamstrings', 'billen'];
  /** Tips over je schema: pauze, sets per spiergroep, balans en rust. */
  function tipsSchema(c) {
    const { trainingen, trs, dagen, nu, eerste, laatste, SP, tip } = c;
    const vier = trs.filter(t => t.start >= nu - 28 * DAG);
    const genoeg = nu - eerste >= 14 * DAG;
    if (nu - laatste > 10 * DAG) tip('schema', 'pauze', '⏰', 'Al even niet getraind', `Je laatste training was ${Math.floor((nu - laatste) / DAG)} dagen geleden. Na een pauze is een iets lichtere eerste training slim.`, 2);
    if (!genoeg) tip('schema', 'wacht', '🌱', 'Tips over je schema komen eraan', 'Na twee weken trainen kijkt de app naar je frequentie, sets per spiergroep en balans.', 1);
    else if (vier.length) tipsSets(c, vier);
    // rust: dagen op rij en trainen met veel spierpijn of vermoeidheid
    const td = [...new Set(trs.filter(t => t.start >= nu - 7 * DAG).map(t => dagKey(t.start)))];
    if (td.length >= 7) tip('schema', 'rustdag', '🛌', 'Neem een rustdag', '7 dagen op rij getraind. Spieren groeien tijdens herstel; plan minstens één rustdag per week.', 3);
    const st = F.dagStaten(trainingen, dagen), recent = trs.filter(t => t.start >= nu - 14 * DAG);
    const zwaar = new Set(), opRij = new Set();
    recent.forEach(t => {
      const k = dagKey(t.start), d = st[k], s = F.sessie(t, 0);
      Object.entries(s.perSpier).forEach(([g, v]) => {
        if (!v.sets) return;
        if (d && (F.groepStand(d.pijn, g) === 2 || F.groepStand(d.moe, g) === 2)) zwaar.add(g);
        const gisteren = trs.find(x => dagKey(x.start) === dagKey(F.dagMs(k) - DAG));
        if (gisteren && v.sets >= 5) { const sv = F.sessie(gisteren, 0).perSpier[g]; if (sv && sv.sets >= 5) opRij.add(g); }
      });
    });
    if (zwaar.size) tip('schema', 'zwaar', '🔋', 'Getraind terwijl je moe was', `${[...zwaar].map(g => SP[g]).join(', ')}: getraind op een dag met veel spierpijn of vermoeidheid. Een dag later of een andere spiergroep geeft vaak een betere training.`, 2);
    if (opRij.size) tip('schema', 'oprij', '📆', 'Twee dagen achter elkaar', `${[...opRij].map(g => SP[g]).join(', ')}: twee dagen op rij met 5+ sets. Meestal is 48 uur tussen zware trainingen van dezelfde spiergroep beter voor herstel.`, 1);
  }
  /** Sets, frequentie en balans per spiergroep over de laatste 4 weken. */
  function tipsSets(c, vier) {
    const { nu, eerste, SP, tip } = c;
    const sets = {}, dagenPer = {}, sub = {};
    vier.forEach(t => {
      const s = F.sessie(t, 0), k = dagKey(t.start);
      Object.entries(s.perSpier).forEach(([g, v]) => { sets[g] = (sets[g] || 0) + v.sets + v.ind / 2; if (v.sets) (dagenPer[g] = dagenPer[g] || new Set()).add(k); });
      Object.entries(s.perSub).forEach(([k2, v]) => { sub[k2] = (sub[k2] || 0) + v.sets; });
    });
    const weken = Math.min(4, Math.max(1, (nu - Math.max(eerste, nu - 28 * DAG)) / (7 * DAG)));
    const perWk = g => (sets[g] || 0) / weken, freq = g => (dagenPer[g] ? dagenPer[g].size : 0) / weken;
    const nooit = GROOT.filter(g => !sets[g]);
    if (nooit.length) tip('schema', 'nooit', '🕳️', 'Spiergroepen die je overslaat', `${nooit.map(g => SP[g]).join(', ')}: de afgelopen 4 weken niet getraind.`, 2);
    const weinigF = Object.keys(dagenPer).filter(g => GROOT.includes(g) && freq(g) < 1.5);
    if (weinigF.length) tip('schema', 'freq', '🔁', 'Vaker per week', `${weinigF.map(g => `${SP[g]} ${fmt(freq(g), 1)}×`).join(', ')} per week. Onderzoek laat zien dat een spiergroep ongeveer 2× per week trainen meer groei geeft dan 1×, bij hetzelfde aantal sets. Verdeel je sets over twee dagen.`, 2);
    const weinig = Object.keys(sets).filter(g => GROOT.includes(g) && perWk(g) < 6), veel = Object.keys(sets).filter(g => perWk(g) > 20);
    if (weinig.length) tip('schema', 'weinig', '📉', 'Weinig sets', `${weinig.map(g => `${SP[g]} ${fmt(perWk(g), 1)}`).join(', ')} sets per week. Rond de 10 harde sets per week per spiergroep is een goed doel; tot falen telt elke set zwaar, dus 6–10 is voor jou al een flinke stap.`, 1);
    if (veel.length) tip('schema', 'veel', '📈', 'Erg veel sets', `${veel.map(g => `${SP[g]} ${fmt(perWk(g), 1)}`).join(', ')} sets per week. Boven de 20 harde sets levert weinig extra groei op en kan je herstel eronder lijden, zeker als elke set tot falen gaat.`, 2);
    const push = (sets.borst || 0) + (sets.schouders || 0) * 0.5, pull = sets.rug || 0;
    if (push > 4 && pull > 0 && push / pull > 1.5) tip('schema', 'balans', '⚖️', 'Meer trekken dan duwen', `Je doet ${fmt(push / pull, 1)}× zoveel duwwerk (borst, schouders) als trekwerk (rug). Ongeveer gelijk houden is beter voor je houding en schouders: voeg rows of pulldowns toe.`, 2);
    else if (push > 4 && !pull) tip('schema', 'balans', '⚖️', 'Geen rugtraining', 'Je traint wel borst en schouders, maar geen rug. Voeg rows of pulldowns toe voor je houding en schouders.', 3);
    const q = sets.quadriceps || 0, h = sets.hamstrings || 0;
    if (q > 4 && h / q < 0.5) tip('schema', 'benen', '🦵', 'Achterkant benen', `Je doet ${fmt(q, 0)} sets voorkant benen en ${fmt(h, 0)} achterkant. Meer hamstrings (bv. leg curls of Romanian deadlifts) houdt je knieën en benen in balans.`, 1);
    // subcategorieën die je overslaat (alleen in groepen waar je subcategorieën gebruikt)
    const mist = Object.entries(SUB_TIP).filter(([k]) => { const g = F.groepVan(k); return (sets[g] || 0) >= 8 && Object.keys(sub).some(x => F.groepVan(x) === g) && !sub[k]; });
    if (mist.length) tip('schema', 'sub', '🔍', 'Vergeten hoekjes', mist.slice(0, 3).map(([k, vb]) => `${F.subNaam(k)} (${SP[F.groepVan(k)].toLowerCase()}): de afgelopen 4 weken niet direct getraind, bv. met ${vb}`).join('. ') + '.', 1);
  }
  /** Tips over vooruitgang: gewicht omhoog, daling, stilstand, sprong in volume. */
  function tipsProg(c) {
    const { trs, metingen, dagen, nu, tip } = c;
    F.oefeningen(trs).forEach(o => {
      const h = F.historie(trs, metingen, o.naam).filter(x => x.telt);
      if (!h.length || h[h.length - 1].t < nu - 42 * DAG) return;
      // tijd om te verhogen: de laatste 2 keer 12+ herhalingen op je zwaarste gewicht
      const laatst = h.slice(-2);
      const top = laatst.map(x => { const kg = x.topKg; return { kg, reps: x.repsBij[String(Math.round(kg * 10) / 10)] || 0 }; });
      if (laatst.length === 2 && top[1].kg >= top[0].kg && top.every(x => x.kg > 0 && x.reps >= 12)) {
        const kg = top[1].kg, naar = kg < 20 ? Math.max(kg + 1, Math.round(kg * 1.05)) : Math.max(kg + 2.5, Math.round(kg * 1.05 / 2.5) * 2.5);
        tip('prog', 'omhoog-' + sleutel(o.naam), '⬆️', `${o.naam}: gewicht omhoog`, `Twee keer op rij 12 of meer herhalingen met ${fmt(kg)} kg. Tijd om te verhogen naar ongeveer ${fmt(naar)} kg (2,5–5% erbij); dan zak je weer naar zo'n 8 herhalingen.`, 2);
      }
      const e = h.filter(x => x.e1);
      if (e.length >= 6) {
        const nuB = Math.max(...e.slice(-2).map(x => x.e1)), eerder = Math.max(...e.slice(-6, -2).map(x => x.e1));
        if (nuB < eerder * 0.95) tip('prog', 'daling-' + sleutel(o.naam), '📉', `${o.naam}: daling`, `Je geschatte 1RM is ${fmt((1 - nuB / eerder) * 100, 0)}% lager dan een paar trainingen terug (${fmt(nuB, 1)} tegen ${fmt(eerder, 1)} kg). Vaak is dat vermoeidheid: een lichtere week of een extra rustdag helpt meestal.`, 3);
      }
    });
    const st = F.verbanden(trs, metingen, 0, dagen).find(x => x.id === 'stil');
    if (st && st.stil.length) tip('prog', 'stil', '🧱', 'Stilstand doorbreken', st.stil.slice(0, 3).join('. ') + '. Probeer een andere herhalingsrange (bv. 6–8 als je nu 10–12 doet), een variant van de oefening, of een week lichter trainen.', 2);
    const wk = F.perPeriode(trs, metingen, 'week', nu - 35 * DAG);
    if (wk.length >= 4) {
      const l = wk[wk.length - 1], v = wk.slice(-4, -1), g = gem(v.map(x => x.ton));
      if (g > 0 && l.ton > g * 1.3 && weekKey(nu) === l.k) tip('prog', 'sprong', '🚧', 'Grote sprong in volume', `Deze week al ${fmt(l.ton / g * 100 - 100, 0)}% meer volume dan gemiddeld de weken ervoor. Rustig opbouwen (±10% per week) verkleint de kans op blessures.`, 2);
    }
  }
  function tips(trainingen, metingen, dagen, opties) {
    opties = Object.assign({ schema: true, prog: true, nu: Date.now() }, opties || {});
    const nu = opties.nu, trs = F.trainingenOp(trainingen).filter(t => (t.oefeningen || []).some(o => (o.sets || []).some(F.geldigeSet)));
    const uit = [];
    const tip = (soort, id, e, titel, tekst, ernst) => uit.push({ soort, id, e, titel, tekst, ernst: ernst || 1 });
    if (!trs.length) return uit;
    const eerste = trs[0].start, laatste = trs[trs.length - 1].start;
    const SP = F.SPIER;

    const c = { trainingen, trs, metingen, dagen, nu, eerste, laatste, SP, tip };
    if (opties.schema) tipsSchema(c);
    if (opties.prog) tipsProg(c);
    return uit.sort((a, b) => b.ernst - a.ernst);
  }

  const api = { LIFTS, LIFT, NIVEAUS, PERC, standaard, plek, oefVoorLift, vergelijk, ranglijst, SOORTEN, MEDAILLES: M, teller, medailles, nieuweMedailles, tips, SUB_TIP };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FitMeer = api;
})(typeof window !== 'undefined' ? window : this);
