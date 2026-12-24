/* W2 Apps — Aetherium (voorheen Hofkaarten): kaartspel op een bord van 3×3 tegen de computer (december 2026).
   Alle wezens, namen en tekeningen zijn eigen ontwerp (de tekeningen maakt kunst.js).

   Regels:
   - Elke kaart heeft vier getallen (boven, rechts, onder, links; 1 t/m 10, 10 heet A).
   - Om de beurt leg je een kaart op een leeg vak. Grenst je kaart aan een kaart van de ander en is jouw getal aan
     die kant hoger dan het getal aan de kant die ertegenaan ligt, dan wordt die kaart van jou (hij draait om).
   - Na negen kaarten telt het: jouw kaarten op het bord plus wat je nog in je hand hebt. Meer dan 5 = gewonnen.
   - Win je, dan kies je één kaart uit de hand van de ander voor je verzameling. Verliezen kost niets.
   - 220 kaarten in 20 niveaus (11 per niveau); 20 tegenstanders. Tegenstander n speelt met kaarten van niveau n
     en lager, en denkt pas verderop goed vooruit: zo is elke tegenstander te verslaan met de kaarten die je van de
     vorige kunt winnen (tests/hofkaarten.test.js legt dat vast met een simulatie).

   De map en de interne naam blijven 'hofkaarten' (kasteelpunten, ranglijst, opslag op de telefoon).
   Oude verzamelingen (110 kaarten, 10 tegenstanders) zet zetOm() eenmalig om.

   In de pagina window.Hofkaarten; in node module.exports. */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- de 220 wezens
  // 'Naam/vorm/rijk' per niveau (1 zwak … 20 sterk).
  // Vormen: kn knager, vv viervoeter, vo vogel, dr draak, sl slang, ge geest, in insect, kw zweefwezen, ho hoeder,
  //         pl plantwezen, go kolos, zw zeewezen, re reus, el elementaal.
  // Rijken: v Sintelrijk (vuur), w Diepzee, b Mosrijk (woud), s Kloofrijk (steen), l Wolkenrijk (storm), i Rijpland (ijs),
  //         n Nachtrijk (schaduw), e Aetherhof (licht).
  const LIJST = [
    'Mosmuis/kn/b, Sintelmijt/in/v, Druppelkwal/kw/w, Kiezelkever/in/s, Wolkenpluis/kn/l, Rijpmotje/in/i, Schimmelzwam/pl/n, Vonkvink/vo/e, Kroosadder/sl/b, Nevelflard/ge/n, Zoutvisje/zw/w',
    'Rookwezel/vv/v, Doornegel/kn/b, Stormmus/vo/l, Grotkever/in/s, Pegelrat/kn/i, Dwaallichtje/el/e, Bubbelrog/zw/w, Nachtuiltje/vo/n, Zwamkabouter/pl/b, Asgeestje/ge/v, Rijpspin/in/i',
    'Veenvos/vv/b, Gloedsalamander/sl/v, Schelpklauw/in/w, Wervelwind/el/l, Steenknots/go/s, Sneeuwhaas/kn/i, Schaduwkat/vv/n, Zonnekolibrie/vo/e, Distelwachter/pl/b, Inktkwal/kw/n, Rimpelaal/zw/w',
    'Vlamvlinder/in/v, Mosbeer/vv/b, Golfslang/sl/w, Donderhaan/vo/l, Rotskruiper/in/s, Vorstwolfje/vv/i, Spiegelgeest/ge/e, Nachtwever/in/n, Wortelknaap/pl/b, Sintelwelp/dr/v, Parelkwal/kw/w',
    'Kloofzwijn/vv/s, Smeltsalamander/sl/v, Rijpuil/vo/i, Bliksemvos/vv/l, Diepzeelantaarn/zw/w, Dwaalridder/ho/n, Lichtdrager/ho/e, Bramengeest/ge/b, IJzelkever/in/i, Schemerkwal/kw/n, Kristalknager/kn/s',
    'Vlammenlynx/vv/v, Getijdenrog/zw/w, Eikenhoeder/pl/b, Granietwachter/go/s, Stormvalk/vo/l, Sneeuwgeest/ge/i, Maanmot/in/n, Glansadder/sl/e, Moerasheks/ho/b, Vonkenwerveling/el/v, Nevelhert/vv/n',
    'Basaltbuffel/vv/s, Koraalkolos/go/w, Wolkenslang/sl/l, IJsklauw/vv/i, Schimmenjager/ho/n, Hemelreiger/vo/e, Doornwolf/vv/b, Askever/in/v, Diepzeeoog/kw/w, Stilteschim/ge/n, Zandwerveling/el/s',
    'Gloedtijger/vv/v, Tentakelwelp/kw/w, Mosreus/re/b, Kwartsknuist/go/s, Donderarend/vo/l, Vorstheks/ho/i, Schaduwros/vv/n, Goudschildkever/in/e, Rietdraak/dr/b, Poolgeest/ge/i, Springvloed/el/w',
    'Vlammenhoeder/ho/v, Diepzeeslang/sl/w, Woudwachter/pl/b, Bergtrol/re/s, Stormklauwier/vo/l, Gletsjerbeer/vv/i, Schemerdraak/dr/n, Stralenmagier/ho/e, Lavakolos/go/v, Zandschorpioen/in/s, Kwalkoningin/kw/w',
    'Sintelwolf/vv/v, Parelmoeradder/sl/w, Bosdraak/dr/b, Obsidiaanreus/re/s, Orkaanhart/el/l, Rijpridder/ho/i, Schaduwvorstin/ho/n, Hemelhert/vv/e, Reuzenrog/zw/w, Bliksemkever/in/l, Grafschim/ge/n',
    'Magmadraak/dr/v, Getijdengeest/ge/w, Wortelkoning/pl/b, Rotsenvreter/vv/s, Wolkenreus/re/l, Prismaspin/in/i, Schaduwwolf/vv/n, Zonnevogel/vo/e, Vlammenziel/el/v, Zeeheks/ho/w, Gloedoog/kw/n',
    'Vulkaanreus/re/v, Draakvis/zw/w, Doornslang/sl/b, Geodehart/go/s, Stormdraak/dr/l, Vorstvrouwe/ho/i, Maanvlinder/in/n, Stralenziel/ge/e, Veenkolos/pl/b, Bliksemros/vv/l, Kwartsuil/vo/s',
    'Asvogel/vo/v, Golfslurper/zw/w, Oerwoudreus/re/b, Bevingskever/in/s, Donderhart/el/l, Gletsjerdraak/dr/i, Schimmenkoning/ho/n, Aetherleeuw/vv/e, Lavaslang/sl/v, Wrakkolos/go/w, Spookruiter/ge/n',
    'Vlammenkolos/go/v, Getijdendraak/dr/w, Groenvorst/ho/b, Kloofslang/sl/s, Orkaanvogel/vo/l, Rijpreus/re/i, Nachtmerrie/ge/n, Zonnekolos/go/e, Vlammantis/in/v, Afgrondoog/kw/w, Woudjager/vv/b',
    'Vuurdraak/dr/v, Golfvorst/sl/w, Eikenreus/re/b, Steendraak/dr/s, Bliksemgigant/re/l, Vorstleeuw/vv/i, Leegteziener/kw/n, Aethermagier/ho/e, Magmaziel/el/v, Parelrog/zw/w, Nachtruiter/ho/n',
    'Vulkaanwolf/vv/v, Zeevorst/ho/w, Wortelslang/sl/b, Bergkoning/re/s, Wolkendraak/dr/l, Kristalstorm/el/i, Nachtdraak/dr/n, Zonneklauw/vo/e, Askolos/go/v, Stormkwal/kw/w, Sterrenspin/in/n',
    'Zonnevuurdraak/dr/v, Dieptevorst/zw/w, Wereldwortel/pl/b, Granietgigant/re/s, Donderdraak/dr/l, Poolwolf/vv/i, Nachtvorst/ho/n, Aethervogel/vo/e, Vlammenslang/sl/v, Getijdenreus/re/w, Leegtegeest/ge/n',
    'Sintelvorst/re/v, Oceaandraak/dr/w, Woudvorstin/ho/b, Kristaldraak/dr/s, Stormheer/ho/l, Gletsjerkolos/go/i, Duisterslang/sl/n, Sterrenleeuw/vv/e, Vuurstormhart/el/v, Oeroog/kw/w, Maanschim/ge/n',
    'Zonnedraak/dr/e, Maalstroomvorst/el/w, Oerwoudvorst/re/b, Aardvorst/go/s, Hemelslang/sl/l, Vorstdraak/dr/i, Leegtevorst/kw/n, Aetherridder/ho/e, Vlammenvogel/vo/v, Dieptereus/zw/w, Melkwegwolf/vv/n',
    'Aetherdraak/dr/e, Oceaanhart/zw/w, Oerboom/pl/b, Wereldkolos/go/s, Stormvorst/re/l, Eeuwvorst/el/i, Nachtkeizerin/ho/n, Hemelvorst/vo/e, Gloedkeizer/dr/v, Sterrenkwal/kw/n, Aetherwachter/ge/e'
  ];
  const RIJKEN = {
    v: { naam: 'Sintelrijk', e: '🔥' }, w: { naam: 'Diepzee', e: '🌊' }, b: { naam: 'Mosrijk', e: '🌿' }, s: { naam: 'Kloofrijk', e: '⛰️' },
    l: { naam: 'Wolkenrijk', e: '⚡' }, i: { naam: 'Rijpland', e: '❄️' }, n: { naam: 'Nachtrijk', e: '🌙' }, e: { naam: 'Aetherhof', e: '✨' }
  };
  const VORMEN = { kn: 'knager', vv: 'viervoeter', vo: 'vogel', dr: 'draak', sl: 'slang', ge: 'geest', in: 'insect', kw: 'zweefwezen', ho: 'hoeder', pl: 'plantwezen', go: 'kolos', zw: 'zeewezen', re: 'reus', el: 'elementaal' };
  const NIVEAUS = LIJST.map(r => r.split(',').map(s => s.trim().split('/')));

  // Vaste toevalsgenerator, zodat de getallen van elke kaart altijd hetzelfde zijn.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /** Getallen voor een kaart van niveau n (1–20), nr = plek binnen het niveau. De som groeit 1 per niveau. */
  function getallen(n, nr) {
    const r = rng(n * 1000 + nr * 37 + 11);
    const som = 12 + n + [0, 2, 1, 0, 2, 1, 1, 0, 2, 1, 0][nr % 11];  // niveau 1: 13–15 … niveau 20: 32–34, elk niveau even sterk verdeeld
    const hoog = Math.min(10, 4 + Math.ceil(n / 2));               // hoogste getal op een kaart van dit niveau
    const w = [1, 1, 1, 1];
    let over = som - 4;
    while (over > 0) { const i = Math.floor(r() * 4); if (w[i] < hoog) { w[i]++; over--; } else if (w.every(x => x >= hoog)) break; }
    return w;
  }

  const KAARTEN = [];
  NIVEAUS.forEach((lijst, i) => lijst.forEach(([naam, vorm, rijk], nr) => KAARTEN.push({ id: slug(naam), naam, n: i + 1, nr, vorm, rijk, w: getallen(i + 1, nr), e: RIJKEN[rijk].e })));
  { const tel = {}; KAARTEN.forEach(k => { const x = k.vorm + k.rijk; k.vi = tel[x] = (tel[x] || 0) + 1; }); }   // vi: hoeveelste van deze vorm in dit rijk (voor de tekening)
  const KAART = Object.fromEntries(KAARTEN.map(k => [k.id, k]));
  const tekst = v => (v >= 10 ? 'A' : String(v));

  // ---------------------------------------------------------------- de computer: hoe goed speelt hij
  // fout = kans op een willekeurige zet; diepte = zoveel zetten vooruit (1 = pakt wat hij kan);
  // eind = vanaf zoveel gelegde kaarten rekent hij het potje helemaal uit (0 = nooit).
  const AI = {
    makkelijk: { fout: 0.6, diepte: 1, eind: 0 },
    normaal: { fout: 0, diepte: 1, eind: 0 },
    slim: { fout: 0, diepte: 3, eind: 4 }
  };

  // ---------------------------------------------------------------- tegenstanders
  // k = het wezen dat bij hem/haar hoort (een kaart van het eigen niveau).
  const T = (naam, k, ai, stijl) => ({ naam, k, ai, stijl });
  const TEGEN = [
    T('Mosjongen Pip', 'mosmuis', { fout: 0.7, diepte: 1, eind: 0 }, 'speelt los'),
    T('Asmeisje Fenna', 'asgeestje', { fout: 0.6, diepte: 1, eind: 0 }, 'speelt los'),
    T('Veenhoeder Ot', 'veenvos', { fout: 0.5, diepte: 1, eind: 0 }, 'speelt los'),
    T('Vlindervanger Lotte', 'vlamvlinder', { fout: 0.4, diepte: 1, eind: 0 }, 'pakt soms wat ze kan'),
    T('Lantaarnvisser Joost', 'diepzeelantaarn', { fout: 0.3, diepte: 1, eind: 0 }, 'pakt wat hij kan'),
    T('Stormwachter Ida', 'stormvalk', { fout: 0.25, diepte: 1, eind: 0 }, 'pakt wat ze kan'),
    T('Nachtjager Bram', 'stilteschim', { fout: 0.2, diepte: 1, eind: 0 }, 'pakt wat hij kan'),
    T('Draakfluisteraar Noor', 'rietdraak', { fout: 0.15, diepte: 1, eind: 0 }, 'pakt wat ze kan'),
    T('Kloofmeester Gerrit', 'bergtrol', { fout: 0.15, diepte: 2, eind: 0 }, 'kijkt een zet vooruit'),
    T('Orkaanheks Saar', 'orkaanhart', { fout: 0.12, diepte: 2, eind: 0 }, 'kijkt een zet vooruit'),
    T('Wortelvorst Ewald', 'wortelkoning', { fout: 0.1, diepte: 2, eind: 0 }, 'kijkt een zet vooruit'),
    T('IJsheks Ylva', 'vorstvrouwe', { fout: 0.08, diepte: 2, eind: 6 }, 'rekent het einde uit'),
    T('Schaduwvorst Mor', 'schimmenkoning', { fout: 0.08, diepte: 2, eind: 7 }, 'rekent het einde uit'),
    T('Golfkapitein Rik', 'getijdendraak', { fout: 0.08, diepte: 2, eind: 6 }, 'rekent het einde uit'),
    T('Sterrenlezer Selma', 'aethermagier', { fout: 0.08, diepte: 2, eind: 6 }, 'rekent het einde uit'),
    T('Wolkenkoning Arend', 'wolkendraak', { fout: 0.1, diepte: 2, eind: 6 }, 'rekent het einde uit'),
    T('Duistermeester Vaal', 'nachtvorst', { fout: 0.06, diepte: 3, eind: 5 }, 'denkt ver vooruit'),
    T('Kristalvorstin Ilse', 'kristaldraak', { fout: 0.05, diepte: 3, eind: 5 }, 'denkt ver vooruit'),
    T('Zonnehoeder Thijs', 'zonnedraak', { fout: 0.08, diepte: 3, eind: 5 }, 'denkt ver vooruit'),
    T('De Hoeder van het Aetherium', 'aetherdraak', { fout: 0.05, diepte: 3, eind: 4 }, 'denkt ver vooruit, bijna foutloos')
  ].map((t, i) => Object.assign(t, { id: 't' + (i + 1), n: i + 1, e: RIJKEN[KAART[t.k].rijk].e }));

  /** Vijf kaarten voor een tegenstander: de helft van zijn eigen niveau, de rest een of twee niveaus lager. */
  function handVan(t, seed) {
    const r = rng(seed);
    const van = n => KAARTEN.filter(k => k.n === Math.max(1, n));
    const uit = [];
    while (uit.length < 5) {
      const x = r(), n = x < 0.5 ? t.n : x < 0.85 ? t.n - 1 : t.n - 2;
      const lijst = van(n), k = lijst[Math.floor(r() * lijst.length)];
      if (!uit.includes(k.id)) uit.push(k.id);
    }
    return uit;
  }
  /** Startverzameling: 7 kaarten van niveau 1 en 3 van niveau 2. */
  function startVerzameling(seed) {
    const r = rng(seed), kies = (n, aantal) => KAARTEN.filter(k => k.n === n).map(k => [r(), k.id]).sort((a, b) => a[0] - b[0]).slice(0, aantal).map(x => x[1]);
    const coll = {};
    kies(1, 7).concat(kies(2, 3)).forEach(id => { coll[id] = 1; });
    return coll;
  }
  const kracht = id => (KAART[id] ? KAART[id].w.reduce((a, b) => a + b, 0) : 0);
  /** De beste 5 uit je verzameling (hoogste som). */
  const beste5 = coll => Object.keys(coll || {}).filter(id => KAART[id] && coll[id] > 0).sort((a, b) => kracht(b) - kracht(a) || (a < b ? -1 : 1)).slice(0, 5);

  // ---------------------------------------------------------------- oude verzamelingen (Hofkaarten: 110 kaarten, 10 tegenstanders)
  const OUD = [
    'kasteelmuis pad jonge-molrat tuinslak hofkip wesp egeltje mug lieveheersbeestje mol rups',
    'staljongen kraai gans rat-met-hoed vos krab vleermuis schildpad uil bever kwal',
    'hofnar kok bakkersvrouw wortelmolrat wild-zwijn das havik kreeft pony schorpioen bijenkoningin',
    'schildknaap boogschutter minstreel molratsergeant wolf eland octopus kameel sneeuwuil veenspook klokkenluider',
    'jonkvrouw valkenier smid knolbommolrat beer tijger haai eenhoornveulen gargouille kraken-jong heksenkat',
    'ridder hofdame alchemist raketmolrat leeuw gorilla krokodil regenboogeenhoorn golem zeeslang spookridder',
    'tovenares kapitein-der-wacht kasteelvrouwe molratgeneraal mammoet neushoorn walvis sterreneenhoorn griffioen vuurvogel ijsreus',
    'hofmagier zwarte-ridder hertogin molratkoning olifant sabeltandtijger kraken maaneenhoorn wyvern feniks lich',
    'aartsmagier paladijn koningin molratkeizer draak zonne-eenhoorn titaan leviathan stormreus schaduwvorst kristalgolem',
    'koning-van-het-kasteel oermolrat eenhoornkoningin oerdraak tijdmagier hemelridder zeegod wereldboom sterrenwolf gouden-griffioen de-laatste-kroon'
  ].map(r => r.split(' '));
  /** Oude kaart → nieuwe kaart: oud niveau n wordt nieuw niveau 2n−1 (even plekken) of 2n (oneven plekken), zelfde plek. */
  const OUD_NAAR = {};
  OUD.forEach((rij, i) => rij.forEach((id, nr) => { const n = 2 * (i + 1) - 1 + (nr % 2); OUD_NAAR[id] = KAARTEN[(n - 1) * 11 + nr].id; }));
  /** Zet de opslag van de pagina eenmalig om naar Aetherium (v: 2). Geeft true als er iets veranderd is. */
  function zetOm(o) {
    if (!o || typeof o !== 'object' || o.v === 2) return false;
    const naar = id => (KAART[id] && !OUD_NAAR[id] ? id : OUD_NAAR[id] || null);
    const coll = {};
    Object.keys(o.coll || {}).forEach(id => { const n = naar(id), x = +o.coll[id] || 0; if (n && x > 0) coll[n] = (coll[n] || 0) + x; });
    o.coll = coll;
    o.versl = Math.min(TEGEN.length, 2 * (o.versl | 0));
    if (Array.isArray(o.stapel)) { o.stapel = o.stapel.map(naar).filter(Boolean); if (o.stapel.length !== 5) delete o.stapel; }
    o.spel = null;                                                   // een lopend potje met oude kaarten vervalt (zonder strafpunten)
    if (o.uitslag && Array.isArray(o.uitslag.buit) && o.uitslag.buit.length) o.uitslag = { u: 'w', t: Math.min(TEGEN.length - 1, 2 * (o.uitslag.t | 0) + 1), stand: o.uitslag.stand || [0, 0], buit: o.uitslag.buit.map(naar).filter(Boolean) };
    else o.uitslag = null;
    o.v = 2;
    return true;
  }

  // ---------------------------------------------------------------- het spel
  // Vakken 0..8 (rij voor rij). Buren: [vak, mijn kant, hun kant] met kanten 0 boven, 1 rechts, 2 onder, 3 links.
  const BUREN = Array.from({ length: 9 }, (_, v) => {
    const x = v % 3, y = Math.floor(v / 3), b = [];
    if (y > 0) b.push([v - 3, 0, 2]); if (x < 2) b.push([v + 1, 1, 3]); if (y < 2) b.push([v + 3, 2, 0]); if (x > 0) b.push([v - 1, 3, 1]);
    return b;
  });

  /** Nieuw potje. handen: [jouw 5 ids, hun 5 ids]. begin: 0 (jij) of 1 (computer). */
  function nieuw(handen, begin) {
    return { bord: Array(9).fill(null), hand: [handen[0].slice(), handen[1].slice()], beurt: begin ? 1 : 0, zetten: 0 };
  }
  /** Leg kaart (index in de hand) van wie aan de beurt is op vak v. Geeft { ok, om: [omgedraaide vakken] }. */
  function leg(st, h, v) {
    const p = st.beurt;
    if (st.zetten >= 9 || st.bord[v] || h < 0 || h >= st.hand[p].length) return { ok: false, om: [] };
    const id = st.hand[p].splice(h, 1)[0];
    st.bord[v] = { id, van: p };
    const om = [];
    const mijn = KAART[id].w;
    for (const [b, mk, hk] of BUREN[v]) {
      const o = st.bord[b];
      if (o && o.van !== p && mijn[mk] > KAART[o.id].w[hk]) { o.van = p; om.push(b); }
    }
    st.zetten++;
    st.beurt = 1 - p;
    return { ok: true, om };
  }
  /** Zet terugdraaien (voor het vooruitdenken): h, v en om zoals bij leg. */
  function terug(st, h, v, om) {
    const p = 1 - st.beurt, c = st.bord[v];
    st.hand[p].splice(h, 0, c.id);
    st.bord[v] = null;
    for (const b of om) st.bord[b].van = 1 - p;
    st.zetten--; st.beurt = p;
  }
  const klaar = st => st.zetten >= 9;
  /** Stand: [jij, computer] = kaarten op het bord + in de hand. */
  function stand(st) {
    const s = [st.hand[0].length, st.hand[1].length];
    st.bord.forEach(c => { if (c) s[c.van]++; });
    return s;
  }
  /** Uitslag voor speler 0: 'w', 'v' of 'g'. */
  function uitslag(st) { const [a, b] = stand(st); return a > b ? 'w' : a < b ? 'v' : 'g'; }
  const kopie = st => ({ bord: st.bord.map(c => (c ? { id: c.id, van: c.van } : null)), hand: [st.hand[0].slice(), st.hand[1].slice()], beurt: st.beurt, zetten: st.zetten });
  function zetten(st) { const z = []; st.hand[st.beurt].forEach((_, h) => st.bord.forEach((c, v) => { if (!c) z.push([h, v]); })); return z; }

  // ---------------------------------------------------------------- vooruitdenken
  /** Hoe goed staat het voor speler p: kaarten op het bord, plus hoe kwetsbaar ze liggen. */
  function waarde(st, p) {
    let s = 0;
    for (let v = 0; v < 9; v++) {
      const c = st.bord[v]; if (!c) continue;
      const w = KAART[c.id].w;
      let zwak = 0;                                                  // open kanten met een laag getal zijn kwetsbaar
      for (const [b, mk] of BUREN[v]) if (!st.bord[b]) zwak += (10 - w[mk]) / 40;
      s += c.van === p ? 1 - zwak : -(1 - zwak);
    }
    return s;
  }
  function minimax(st, diepte, p, a, b) {
    if (st.zetten >= 9 || diepte === 0) { const [x, y] = stand(st); return (p === 0 ? x - y : y - x) * 10 + waarde(st, p); }
    const mij = st.beurt === p, hand = st.hand[st.beurt];
    let best = mij ? -Infinity : Infinity;
    const gezien = {};
    for (let h = 0; h < hand.length; h++) {
      const id = hand[h]; if (gezien[id]) continue; gezien[id] = 1;  // twee dezelfde kaarten: één keer proberen
      for (let v = 0; v < 9; v++) {
        if (st.bord[v]) continue;
        const r = leg(st, h, v);
        const w = minimax(st, diepte - 1, p, a, b);
        terug(st, h, v, r.om);
        if (mij) { if (w > best) best = w; if (best > a) a = best; } else { if (w < best) best = w; if (best < b) b = best; }
        if (b <= a) return best;
      }
    }
    return best;
  }
  /** Zet van de computer: [handindex, vak]. ai: 'makkelijk' | 'normaal' | 'slim' of { fout, diepte, eind }. */
  function computerZet(st, ai, rand) {
    rand = rand || Math.random;
    const A = typeof ai === 'string' ? (AI[ai] || AI.normaal) : (ai || AI.normaal);
    const z = zetten(st), p = st.beurt;
    if (!z.length) return null;
    if (A.fout && rand() < A.fout) return z[Math.floor(rand() * z.length)];
    const diepte = A.eind && st.zetten >= A.eind ? 9 : A.diepte;
    let best = null, bw = -Infinity;
    for (const [h, v] of z) {
      const k = kopie(st); const r = leg(k, h, v);
      const w = diepte <= 1 ? r.om.length * 10 + waarde(k, p) : minimax(k, diepte - 1, p, -Infinity, Infinity);
      const ww = w + rand() * 0.01;
      if (ww > bw) { bw = ww; best = [h, v]; }
    }
    return best;
  }

  const api = { NIVEAUS, KAARTEN, KAART, TEGEN, RIJKEN, VORMEN, AI, BUREN, OUD, OUD_NAAR, tekst, getallen, handVan, startVerzameling, kracht, beste5, zetOm, nieuw, leg, klaar, stand, uitslag, kopie, zetten, computerZet, rng };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Hofkaarten = api;
})(typeof window !== 'undefined' ? window : globalThis);
