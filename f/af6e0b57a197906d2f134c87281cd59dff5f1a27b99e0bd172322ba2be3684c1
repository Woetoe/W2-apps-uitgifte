/* W2 Apps — Bak Yourself: de rekenkern (geen scherm). Los te testen in node (tests/bak.test.js); in de pagina window.Bak.

   - vindVorm(teksten): welke bakvorm hoort bij het recept ("springvorm van 26 cm", "9x13-inch pan").
   - factor(van, naar): hoeveel keer het recept, zodat het in de andere vorm past.
   - plan(ingr, f): elke ingrediëntregel omgerekend, op maten die je echt kunt afmeten. Regels van Wouter:
       * Amerikaanse maten worden grammen (of ml); een cup blijft alleen staan als het hele cups zijn;
       * theelepels en eetlepels alleen als hele lepels, anders grammen;
       * geen 6,661 g maar 7 g, en geen 1,3 ei maar 1 ei en 1 dooier. */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- getallen lezen
  const FR = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 1 / 8, '⅜': 3 / 8, '⅝': 5 / 8, '⅞': 7 / 8, '⅙': 1 / 6, '⅕': 1 / 5 };
  const TEKEN = Object.keys(FR).join('');
  // "1 1/2", "1-1/2" (Amerikaans), "1½", "3/4", "½", "1,5", "200"
  const GETAL = `(?:\\d+(?:\\s+|-)\\d+\\s*[/⁄]\\s*\\d+|\\d+\\s*[/⁄]\\s*\\d+|\\d+\\s*[${TEKEN}]|[${TEKEN}]|\\d+(?:[.,]\\d+)?)`;
  function getal(s) {
    s = String(s).trim().replace('⁄', '/');
    let m = /^(\d+)(?:\s+|-)(\d+)\s*\/\s*(\d+)$/.exec(s); if (m) return +m[3] ? +m[1] + m[2] / m[3] : NaN;
    m = /^(\d+)\s*\/\s*(\d+)$/.exec(s); if (m) return +m[2] ? m[1] / m[2] : NaN;
    m = new RegExp(`^(\\d*)\\s*([${TEKEN}])$`).exec(s); if (m) return (+m[1] || 0) + FR[m[2]];
    return /^\d+(?:[.,]\d+)?$/.test(s) ? parseFloat(s.replace(',', '.')) : NaN;
  }
  const komma = n => String(n).replace('.', ',');

  // ---------------------------------------------------------------- maten
  // soort g/ml: v = hoeveel gram of ml; soort tl: v = hoeveel theelepels (5 ml)
  const MATEN = [
    ['kg', 'g', 1000, 'kg|kilo(?:gram)?s?|kilograms?'],
    ['g', 'g', 1, 'g|gr|grams?|grammen'],
    ['ml', 'ml', 1, 'ml|milliliters?|millilitres?'],
    ['cl', 'ml', 10, 'cl|centiliters?'],
    ['dl', 'ml', 100, 'dl|deciliters?'],
    ['l', 'ml', 1000, 'l|liters?|litres?'],
    ['floz', 'ml', 29.57, 'fl\\.?\\s*oz\\.?|fluid\\s+ounces?'],
    ['oz', 'g', 28.35, 'oz\\.?|ounces?'],
    ['lb', 'g', 453.6, 'lbs?\\.?|pounds?'],
    ['pint', 'ml', 473, 'pints?'],
    ['cup', 'cup', 1, 'cups?'],
    ['stick', 'stick', 1, 'sticks?'],
    ['el', 'tl', 3, 'el|eetl\\.?|eetlepels?|tbsps?\\.?|tbs\\.?|tablespoons?'],
    ['tl', 'tl', 1, 'tl|theel\\.?|theelepels?|tsps?\\.?|teaspoons?'],
    ['zakje', 'zakje', 1, 'zakjes?|sachets?|envelopes?']
  ].map(([id, soort, v, re]) => ({ id, soort, v, re }));
  const MAAT_RE = MATEN.map(m => `(?:${m.re})`).join('|');
  const maatVan = s => MATEN.find(m => new RegExp(`^(?:${m.re})$`, 'i').test(s.trim()));
  // Hoeveelheid met (misschien) een tweede getal ("2-3") en een maat
  const HOEV = new RegExp(`^\\s*(?:ca\\.?|circa|ongeveer|about|±)?\\s*(${GETAL})(?:\\s*(?:-|–|—|tot|à|to|or|of)\\s*(${GETAL}))?\\s*(?:-?\\s*(${MAAT_RE})(?![a-zà-ÿ]))?\\s*`, 'i');

  // ---------------------------------------------------------------- ingrediënten: gewicht van een cup (236 ml), in gram
  // [Nederlandse naam, gram per cup, herkennen, opties]. Volgorde telt: de eerste die past wint.
  // nat = met een maatbeker of lepel (ml); rijs = nauwkeurig (bakpoeder, zout); zakje = gram per zakje; stuk = gram per stick.
  const ING = [
    ['zuiveringszout', 230, 'baking soda|bicarbonate of soda|zuiveringszout|baksoda|natriumbicarbonaat', { rijs: 1 }],
    ['bakpoeder', 192, 'baking powder|bakpoeder', { rijs: 1, zakje: 16 }],
    ['wijnsteenpoeder', 160, 'cream of tartar|wijnsteen\\w*', { rijs: 1 }],
    ['gist', 150, '(?:active |instant )*(?:dry |dried )?yeast|(?:gedroogde |instant)?gist', { rijs: 1, zakje: 7 }],
    ['vanillesuiker', 200, 'vanilla sugar|vanillesuiker', { zakje: 8 }],
    ['vanille-extract', 208, 'vanilla(?: bean paste| extract| essence)?|vanille(?:-|\\s)?(?:extract|essence|aroma|pasta)', { nat: 1, smaak: 1 }],
    ['amandelextract', 208, 'almond (?:extract|essence)|amandel(?:-|\\s)?(?:extract|essence|aroma)', { nat: 1, smaak: 1 }],
    ['karnemelk', 240, 'butter\\s?milk|karnemelk', { nat: 1 }],
    ['pindakaas', 258, 'peanut butter|pindakaas'],
    ['amandelmeel', 96, 'almond (?:flour|meal)|ground almonds|amandelmeel|gemalen amandelen'],
    ['kokosmeel', 112, 'coconut flour|kokosmeel'],
    ['volkorenmeel', 120, 'whole[- ]?(?:wheat|meal) (?:pastry )?flour|volkoren(?:tarwe)?meel|volkorenbloem'],
    ['zelfrijzend bakmeel', 120, 'self[- ]?(?:raising|rising) flour|zelfrijzend(?: bakmeel)?'],
    ['patentbloem', 114, 'cake flour|patentbloem'],
    ['broodbloem', 124, 'bread flour|strong (?:white )?flour|broodbloem'],
    ['bloem', 120, '(?:all[- ]purpose |plain |white |wheat )*flour|tarwebloem|bloem'],
    ['maizena', 120, 'corn\\s?(?:starch|flour)|ma[iï]zena'],
    ['custardpoeder', 128, 'custard powder|custardpoeder|custard'],
    ['cacaopoeder', 85, '(?:unsweetened |dutch[- ]process(?:ed)? |natural )*(?:cocoa|cacao)(?: ?powder)?|cacaopoeder'],
    ['poedersuiker', 120, "(?:powdered|confectioners?['’]?s?|icing) sugar|poedersuiker"],
    ['bruine basterdsuiker', 200, '(?:light |dark |soft )*brown sugar|(?:licht|donker)?bruine (?:basterd)?suiker|(?:donker)?bruine basterdsuiker|basterdsuiker|rietsuiker|muscovado\\w*'],
    ['suiker', 200, '(?:granulated |caster |castor |superfine |white |cane )*sugar|(?:krist|fijne krist|tafel|witte )?suiker'],
    ['boter', 227, '(?:unsalted |salted |sweet )*butter|(?:room|bak)?boter|margarine', { stuk: 113.4 }],
    ['bakvet', 190, 'shortening|bakvet'],
    ['roomkaas', 232, 'cream cheese|roomkaas|philadelphia|monchou'],
    ['zure room', 240, 'sour cream|zure room|cr[eè]me fra[iî]che'],
    ['mascarpone', 232, 'mascarpone'],
    ['ricotta', 246, 'ricotta'],
    ['kwark', 240, 'quark|kwark'],
    ['yoghurt', 245, '(?:greek |plain )*yogh?urt|(?:griekse )?yoghurt'],
    ['gecondenseerde melk', 306, '(?:sweetened )?condensed milk|gecondenseerde melk'],
    ['kokosmelk', 240, 'coconut milk|kokosmelk', { nat: 1 }],
    ['slagroom', 236, '(?:heavy |double |whipping |heavy whipping |single )+cream|slagroom|kookroom|room', { nat: 1 }],
    ['melk', 240, '(?:whole |skim |almond |oat )*milk|(?:halfvolle |volle |amandel|haver)?melk', { nat: 1 }],
    ['honing', 340, 'honey|honing'],
    ['ahornsiroop', 315, 'maple syrup|ahornsiroop'],
    ['stroop', 335, 'molasses|treacle|golden syrup|corn syrup|(?:schenk|keuken)?stroop'],
    ['olie', 218, '(?:vegetable |canola |sunflower |olive |neutral |coconut )*oil|(?:zonnebloem|olijf|arachide|kokos)?olie', { nat: 1 }],
    ['citroensap', 240, 'lemon juice|citroensap', { nat: 1 }],
    ['sinaasappelsap', 240, 'orange juice|sinaasappelsap', { nat: 1 }],
    ['koffie', 236, '(?:brewed |strong |hot )*coffee|koffie', { nat: 1 }],
    ['chocoladestukjes', 170, '(?:semi-?sweet |dark |milk |white |bittersweet )*choc(?:olate)? (?:chips|chunks)|chocolade(?:stukjes|druppels|chips)|chocolate chips'],
    ['havermout', 90, '(?:rolled |old[- ]fashioned |quick |porridge )*oats|havermout|havervlokken'],
    ['geraspte kokos', 85, '(?:shredded |desiccated |flaked |sweetened )*coconut|geraspte kokos|kokosrasp'],
    ['walnoten', 113, 'walnuts?|walnoten'],
    ['pecannoten', 110, 'pecans?(?: nuts)?|pecannoten'],
    ['amandelen', 140, '(?:sliced |slivered |whole )*almonds|amandel(?:en|schaafsel)'],
    ['hazelnoten', 135, 'hazelnuts?|hazelnoten'],
    ['rozijnen', 150, 'raisins|sultanas|rozijnen'],
    ['blauwe bessen', 148, 'blueberries|blauwe bessen'],
    ['frambozen', 125, 'raspberries|frambozen'],
    ['aardbeien', 150, 'strawberries|aardbeien'],
    ['koekkruimels', 100, '(?:graham cracker|biscuit|cookie|digestive) crumbs|koekkruimels'],
    ['pompoenpuree', 245, 'pumpkin(?: pur[eé]e)?|pompoenpuree'],
    ['appelmoes', 245, 'apple\\s?sauce|appelmoes'],
    ['geprakte banaan', 230, 'mashed (?:ripe |very ripe |overripe )*bananas?|geprakte banan?en|geprakte banaan'],
    ['geraspte wortel', 110, '(?:grated|shredded) carrots?|geraspte (?:winter)?(?:wortel|peen)\\w*'],
    ['maanzaad', 145, 'poppy seeds?|maanzaad'],
    ['zout', 288, '(?:fine |sea |table |kosher |coarse )*salt|(?:zee|keuken|tafel)?zout', { rijs: 1 }],
    ['kaneel', 125, '(?:ground )?cinnamon|kaneel', { smaak: 1 }],
    ['nootmuskaat', 110, '(?:ground |grated )*nutmeg|nootmuskaat', { smaak: 1 }],
    ['gemberpoeder', 96, 'ground ginger|gemberpoeder', { smaak: 1 }],
    ['kruidnagel', 100, 'ground cloves|(?:gemalen )?kruidnagel', { smaak: 1 }],
    ['kardemom', 96, '(?:ground )?cardamom|kardemom', { smaak: 1 }],
    ['speculaaskruiden', 100, 'pumpkin (?:pie )?spice|mixed spice|speculaaskruiden|koekkruiden', { smaak: 1 }],
    ['citroenrasp', 96, 'lemon zest|citroenrasp', { smaak: 1 }],
    ['water', 236, '(?:warm |lukewarm |cold |ice |boiling |hot )*water', { nat: 1 }]
  ].map(([naam, cup, re, o]) => Object.assign({ naam, cup, re: new RegExp(`(?<![a-zà-ÿ])(?:${re})(?![a-zà-ÿ])`, 'i') }, o));
  /** Welk ingrediënt staat er? Staan er meer in ("butter, for the pan"), dan het vroegste (bij gelijk de eerste in de lijst). */
  function ingredient(tekst) {
    const t = String(tekst || '').split(/\s*[,(]/)[0] || String(tekst || '');
    let best = null, plek = 1e9;
    for (const i of ING) { const m = i.re.exec(t); if (m && m.index < plek) { best = i; plek = m.index; } }
    return best;
  }
  // Engelse bewerkingen, zodat een Amerikaans recept leesbaar is zonder Engels
  const WOORD = [['at room temperature|room temperature', 'op kamertemperatuur'], ['softened|soft', 'zacht'], ['melted', 'gesmolten'], ['unsalted', 'ongezouten'], ['cold', 'koud'],
    ['warm|lukewarm', 'lauw'], ['boiling', 'kokend'], ['sifted', 'gezeefd'], ['(?:firmly |lightly )?packed', 'aangedrukt'], ['toasted', 'geroosterd'], ['finely chopped', 'fijngehakt'],
    ['chopped', 'gehakt'], ['mashed', 'geprakt'], ['grated|shredded', 'geraspt'], ['beaten', 'losgeklopt'], ['divided', 'in delen gebruiken'], ['optional', 'mag ook zonder'], ['ripe', 'rijp']];
  const ENGELS = /\b(?:cups?|cans?|ounces?|oz|pints?|cocoa|powder|extract|cinnamon|nutmeg|ground|oil|honey|syrup|oats|walnuts?|pecans?|almonds?|raisins|blueberries|raspberries|strawberries|lemons?|bananas?|apples?|oranges?|limes?|zest|juice|yeast|sour|heavy|tbsps?|tsps?|teaspoons?|tablespoons?|flour|sugar|butter|eggs?|salt|milk|baking|chocolate|cream|yolks?|whites?|softened|melted|large|vanilla extract)\b/i;
  /** Naam zoals hij op het scherm komt: Engels wordt Nederlands (als we het kennen), Nederlands blijft staan. */
  function naamVan(rest, ing, engels) {
    if (!ing || !(engels || ENGELS.test(rest))) return rest;
    const bij = [];
    let t = rest.replace(ing.re, ' ');
    for (const [re, nl] of WOORD) { const r = new RegExp(`\\b(?:${re})\\b`, 'i'); if (r.test(rest)) { bij.push(nl); t = t.replace(r, ' '); } }
    return ing.naam + (bij.length ? ', ' + bij.join(', ') : '');
  }

  // ---------------------------------------------------------------- afronden
  /** Gram of ml op een maat die je kunt afwegen: tot 20 op 1, tot 100 op 5, daarboven op 10. */
  function rond(n) {
    if (n < 20) return Math.max(1, Math.round(n));
    return n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
  }
  const gewicht = (n, u) => `${rond(n)} ${u}`;
  const DOOIER = 0.36;   // een dooier is ± 18 van de 50 gram van een ei
  /** Aantal eieren → {ei, dooier}: 1,3 → 1 ei + 1 dooier. */
  function eieren(n) {
    const heel = Math.floor(n + 1e-9), r = n - heel;
    if (!heel) return n < .55 ? { ei: 0, dooier: 1 } : { ei: 1, dooier: 0 };
    if (r < .18) return { ei: heel, dooier: 0 };
    return r < .7 ? { ei: heel, dooier: 1 } : { ei: heel + 1, dooier: 0 };
  }
  const eiTekst = e => [e.ei ? `${e.ei} ${e.ei === 1 ? 'ei' : 'eieren'}` : '', e.dooier ? '1 dooier' : ''].filter(Boolean).join(' en ');
  /** Theelepels (5 ml) → hele el of hele tl als dat (bijna) klopt, anders null. */
  function lepels(t, marge) {
    const kand = [];
    if (t >= 2.5) { const k = Math.max(1, Math.round(t / 3)); if (k <= 8) kand.push([Math.abs(3 * k - t) / t, `${k} el`]); }
    if (t < 4.5) { const k = Math.max(1, Math.round(t)); kand.push([Math.abs(k - t) / t + .001, `${k} tl`]); }
    kand.sort((a, b) => a[0] - b[0]);
    return kand.length && kand[0][0] <= marge ? kand[0][1] : null;
  }

  // ---------------------------------------------------------------- één regel lezen
  const EI = /(?<![a-zà-ÿ])(?:[a-z]*-?eieren|ei|eitjes?|scharrelei|eggs?)(?![a-zà-ÿ])/i;
  const EIDEEL = [[/eidooiers?|dooiers?|(?:egg )?yolks?/i, ['dooier', 'dooiers']], [/eiwit(?:ten)?|egg whites?/i, ['eiwit', 'eiwitten']]];
  /** Een gewicht dat er al bij staat: "1 cup (120 g) flour", "1 cup / 225g butter". Geeft {n, u, tekst zonder}. */
  function erbij(rest) {
    const m = new RegExp(`\\(?\\s*[/|]?\\s*(?:ca\\.?|about|±)?\\s*(${GETAL})\\s*(kg|grams?|gr|g|ml)(?![a-zà-ÿ])[^)a-z]*\\)?`, 'i').exec(rest);
    if (!m || (m.index > 0 && !/[(/|]/.test(m[0]))) return null;
    const mt = maatVan(m[2]);
    return { n: getal(m[1]) * mt.v, u: mt.soort, tekst: (rest.slice(0, m.index) + ' ' + rest.slice(m.index + m[0].length)).trim() };
  }
  const schoonNaam = s => s.replace(/^\s*(?:of|van)\s+(?=[a-z])/i, '').replace(/^[\s,/.)-]+/, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();

  /** Regel → {n, maat, rest, extra (tl bij "1 cup plus 2 tbsp")} of null als er geen hoeveelheid staat. */
  function lees(regel) {
    const s = String(regel || '').trim();
    const m = HOEV.exec(s);
    if (!m) return null;
    const a = getal(m[1]), b = m[2] ? getal(m[2]) : NaN;
    if (!isFinite(a)) return null;
    const r = { n: isFinite(b) && b > a ? (a + b) / 2 : a, maat: m[3] ? maatVan(m[3]) : null, rest: s.slice(m[0].length), extra: 0, engels: /^(?:cups?|oz|ounce|lb|pound|pint|stick|tb|tablesp|tsp|teasp|fl)/i.test(m[3] || '') };
    // "1 (14 oz) can condensed milk": aantal × inhoud van het blik
    const blik = r.maat ? null : new RegExp(`^\\(\\s*(${GETAL})\\s*-?\\s*(${MAAT_RE})\\s*\\)\\s*`, 'i').exec(r.rest);
    if (blik) { r.n *= getal(blik[1]); r.maat = maatVan(blik[2]); r.rest = r.rest.slice(blik[0].length); }
    if (r.maat) r.rest = r.rest.replace(/^(?:cans?|packages?|bars?|jars?|blikken|blik|pakjes?|pakken|pak)\s+(?:of\s+)?/i, '');
    // "1 cup plus 2 tbsp", "1 cup + 2 tablespoons"
    const p = new RegExp(`^(?:\\+|plus|and|en)\\s*(${GETAL})\\s*(${MATEN.filter(x => x.soort === 'tl').map(x => `(?:${x.re})`).join('|')})(?![a-zà-ÿ])\\s*`, 'i').exec(r.rest);
    if (p && r.maat) { r.extra = getal(p[1]) * maatVan(p[2]).v; r.rest = r.rest.slice(p[0].length); }
    return r;
  }

  // ---------------------------------------------------------------- één regel omrekenen
  const uit = (hoev, naam, regel, opm) => ({ hoev, naam, origineel: regel, anders: true, opm: opm || '' });
  function cupRegel(x, regel, ing, bij) {
    const c = x.n + x.extra / 48, naam = naamVan(schoonNaam(bij ? bij.tekst : x.rest), ing, x.engels);
    const hele = Math.round(c), heel = hele >= 1 && Math.abs(c - hele) / c < .03;
    const g = bij ? { v: bij.n, u: bij.u } : ing ? (ing.nat ? { v: c * 236.6, u: 'ml' } : { v: c * ing.cup, u: 'g' }) : null;
    const cups = heel ? `${hele} ${hele === 1 ? 'cup' : 'cups'}` : '';
    if (!g) return uit(cups || gewicht(c * 236.6, 'ml'), naam, regel, 'Gewicht onbekend: afmeten met een maatbeker.');
    return uit(cups ? `${cups} (${gewicht(g.v, g.u)})` : gewicht(g.v, g.u), naam, regel);
  }
  function lepelRegel(x, regel, ing) {
    const t = x.n * x.maat.v + x.extra, naam = naamVan(schoonNaam(x.rest), ing, x.engels);
    const heel = lepels(t, .15);
    if (heel) return uit(heel, naam, regel);
    if (ing && ing.smaak) return uit(t < .4 ? 'snufje' : lepels(t, 9), naam, regel);   // bij kruiden en vanille komt het niet zo nauw
    if (ing && !ing.nat) { const g = t * ing.cup / 48; return uit(g < .75 ? 'snufje' : gewicht(g, 'g'), naam, regel); }
    if (t * 5 >= 12) return uit(gewicht(t * 5, 'ml'), naam, regel);
    return uit(t < .4 ? 'paar druppels' : lepels(t, 9), naam, regel);
  }
  function stuksRegel(x, regel) {
    const deel = EIDEEL.find(([re]) => re.test(x.rest));
    if (deel) { const k = Math.max(1, Math.round(x.n)); return uit(String(k), deel[1][k === 1 ? 0 : 1], regel); }
    if (EI.test(x.rest)) return uit(eiTekst(eieren(x.n)), '', regel);
    const k = Math.max(1, Math.round(x.n));
    return uit(String(k), stuksNaam(schoonNaam(x.rest), k), regel, x.n <= .6 ? 'Eigenlijk iets meer dan je nodig hebt: de helft is genoeg.' : '');
  }
  // Losse stuks: enkelvoud en meervoud, ook uit het Engels
  const STUKS = [['banaan', 'bananen', 'bananas?|bananen|banaan'], ['citroen', 'citroenen', 'lemons?|citroen(?:en)?'], ['limoen', 'limoenen', 'limes?|limoen(?:en)?'],
    ['appel', 'appels', 'apples?|appels?'], ['peer', 'peren', 'pears?|peren|peer'], ['sinaasappel', 'sinaasappels', 'oranges?|sinaasappels?'],
    ['vanillestokje', 'vanillestokjes', 'vanilla (?:beans?|pods?)|vanillestokjes?']].map(([een, meer, re]) => ({ een, meer, re: new RegExp(`(?<![a-zà-ÿ])(?:${re})(?![a-zà-ÿ])`, 'i') }));
  function stuksNaam(rest, k) {
    const s = STUKS.find(x => x.re.test(rest));
    return s ? rest.replace(s.re, k === 1 ? s.een : s.meer) : rest;
  }
  /** Eén ingrediëntregel × f. Geeft {hoev, naam, origineel, anders, opm}. */
  function regel(r, f) {
    const x = lees(r);
    if (!x) return { hoev: '', naam: String(r || '').trim(), origineel: r, anders: false, opm: '' };
    const zelfde = f === 1;
    x.n *= f; x.extra *= f;
    const ing = ingredient(x.rest);
    const bij = erbij(x.rest);
    if (bij) bij.n *= f;
    const soort = x.maat ? x.maat.soort : '';
    // Al in gram, ml of hele stuks, en niets te vermenigvuldigen: precies laten staan.
    if (zelfde && (/^(?:kg|g|ml|cl|dl|l)$/.test(x.maat ? x.maat.id : '') || (!x.maat && Number.isInteger(x.n) && !ENGELS.test(x.rest)))) {
      return { hoev: '', naam: String(r).trim(), origineel: r, anders: false, opm: '' };
    }
    if (soort === 'cup') return cupRegel(x, r, ing, bij);
    if (soort === 'tl') return lepelRegel(x, r, ing);
    const naam = naamVan(schoonNaam(bij ? bij.tekst : x.rest), ing, x.engels);
    if (soort === 'stick') return uit(gewicht(bij ? bij.n : x.n * 113.4, 'g'), naam, r);
    if (soort === 'zakje') {
      const k = Math.round(x.n);
      if (k >= 1 && Math.abs(x.n - k) / x.n < .1) return uit(`${k} ${k === 1 ? 'zakje' : 'zakjes'}`, naam, r);
      return ing && ing.zakje ? uit(gewicht(x.n * ing.zakje, 'g'), naam, r) : uit(`${Math.max(1, k)} ${k > 1 ? 'zakjes' : 'zakje'}`, naam, r);
    }
    if (soort) return uit(gewicht(x.n * x.maat.v, soort), naam, r);
    return stuksRegel(x, r);
  }

  /** Hele eieren in het recept (dooiers en eiwitten tellen niet mee). */
  function aantalEieren(ingr) {
    return ingr.reduce((s, r) => { const x = lees(r); return x && !x.maat && EI.test(x.rest) && !EIDEEL.some(([re]) => re.test(x.rest)) ? s + x.n : s; }, 0);
  }
  /** Factor een klein beetje bijstellen (hooguit 8%) zodat de eieren uitkomen; dan blijft de verhouding kloppen. */
  function stelBij(ingr, f) {
    const e = aantalEieren(ingr);
    if (!e || f === 1) return f;
    const doel = e * f, kand = [];
    for (let k = 0; k <= Math.ceil(doel) + 1; k++) { if (k) kand.push(k); kand.push(k + DOOIER); }
    const best = kand.sort((a, b) => Math.abs(a - doel) - Math.abs(b - doel))[0];
    return Math.abs(best / doel - 1) <= .08 ? best / e : f;
  }
  /** Alle ingrediënten × f. Geeft {f (na bijstellen), gevraagd, regels}. */
  function plan(ingr, f) {
    const g = stelBij(ingr, f);
    return { f: g, gevraagd: f, regels: ingr.map(r => regel(r, g)) };
  }

  // ---------------------------------------------------------------- bakvormen
  // hoog = gewone hoogte als je niets invult; vul = welk deel van de "doos" echt inhoud is; tijd = baktijd vergeleken met een springvorm
  const VORMEN = {
    springvorm: { naam: 'Springvorm', maat: 'rond', d: 24, hoog: 7, vul: 1, tijd: 1 },
    rond: { naam: 'Ronde bakvorm', maat: 'rond', d: 20, hoog: 5, vul: 1, tijd: .9 },
    taart: { naam: 'Taart- of quichevorm', maat: 'rond', d: 28, hoog: 3, vul: .95, tijd: .9 },
    cake: { naam: 'Cakevorm', maat: 'recht', l: 25, b: 11, hoog: 7, vul: .85, tijd: 1.2 },
    vierkant: { naam: 'Vierkante vorm', maat: 'vierkant', l: 20, hoog: 5, vul: 1, tijd: .9 },
    recht: { naam: 'Rechthoekige vorm', maat: 'recht', l: 33, b: 23, hoog: 5, vul: 1, tijd: .9 },
    plaat: { naam: 'Bakplaat', maat: 'recht', l: 40, b: 30, hoog: 2, vul: 1, tijd: .6 },
    tulband: { naam: 'Tulbandvorm', maat: 'rond', d: 24, hoog: 10, vul: .55, tijd: 1.1 },
    muffin: { naam: 'Muffinvorm', maat: 'gaten', n: 12, ml: 80, hoog: 3, vul: 1, tijd: .45 },
    minimuffin: { naam: 'Mini-muffinvorm', maat: 'gaten', n: 24, ml: 30, hoog: 2, vul: 1, tijd: .3 }
  };
  const VLAK = new Set(['springvorm', 'rond', 'vierkant', 'recht']);
  const grens = (v, laag, hoog, std) => { v = +String(v == null ? '' : v).replace(',', '.'); return v >= laag && v <= hoog ? v : std; };
  /** Vorm netjes maken (ook wat via Samen binnenkomt): bekende soort, geldige maten, ontbrekende aangevuld. */
  function vorm(v) {
    v = v || {};
    const soort = Object.prototype.hasOwnProperty.call(VORMEN, v.soort) ? v.soort : 'springvorm', S = VORMEN[soort];
    const o = { soort, hoog: grens(v.hoog, 1, 30, S.hoog), aantal: grens(v.aantal, 1, 6, 1) };
    if (S.maat === 'rond') o.d = grens(v.d, 5, 60, S.d);
    if (S.maat === 'recht' || S.maat === 'vierkant') o.l = grens(v.l, 5, 60, S.l);
    if (S.maat === 'recht') o.b = grens(v.b, 5, 60, S.b);
    if (S.maat === 'gaten') { o.n = Math.round(grens(v.n, 1, 48, S.n)); o.ml = grens(v.ml, 10, 400, S.ml); }
    return o;
  }
  /** Bodem in cm² (alle vormen samen), of 0 bij muffins. */
  function bodem(v) {
    v = vorm(v);
    const S = VORMEN[v.soort], een = S.maat === 'rond' ? Math.PI * v.d * v.d / 4 : S.maat === 'recht' ? v.l * v.b : S.maat === 'vierkant' ? v.l * v.l : 0;
    return een * v.aantal;
  }
  /** Inhoud in ml. */
  function inhoud(v) {
    v = vorm(v);
    const S = VORMEN[v.soort];
    return S.maat === 'gaten' ? v.n * v.ml * v.aantal : bodem(v) * v.hoog * S.vul;
  }
  /** Zelfde soort, of twee vlakke vormen: het beslag blijft even hoog en alleen de bodem telt. Anders de inhoud. */
  const opBodem = (a, b) => VORMEN[a.soort].maat !== 'gaten' && (a.soort === b.soort || (VLAK.has(a.soort) && VLAK.has(b.soort)));
  function factor(van, naar) {
    van = vorm(van); naar = vorm(naar);
    return opBodem(van, naar) ? bodem(naar) / bodem(van) : inhoud(naar) / inhoud(van);
  }
  const cm = n => komma(Math.round(n * 10) / 10);
  function vormTekst(v, kort) {
    v = vorm(v);
    const S = VORMEN[v.soort];
    const m = S.maat === 'rond' ? `${cm(v.d)} cm` : S.maat === 'recht' ? `${cm(v.l)} × ${cm(v.b)} cm` : S.maat === 'vierkant' ? `${cm(v.l)} × ${cm(v.l)} cm` : `${v.n} holtes`;
    return kort ? m : `${v.aantal > 1 ? v.aantal + '× ' : ''}${S.naam} ${m}`;
  }
  /** Je eigen vormen, best passende eerst: zo min mogelijk omrekenen. */
  const passend = (van, vormen) => vormen.map(v => ({ v, f: factor(van, v) })).sort((a, b) => Math.abs(Math.log(a.f)) - Math.abs(Math.log(b.f)));

  /** Waarschuwingen bij een vorm: te laag, of heel veel minder of meer. */
  function letOp(van, naar, f) {
    van = vorm(van); naar = vorm(naar);
    const w = [];
    if (opBodem(van, naar) && naar.hoog < van.hoog - 1.5) w.push(`Je vorm is lager (${cm(naar.hoog)} cm in plaats van ${cm(van.hoog)} cm). Vul hem hooguit voor twee derde, anders loopt hij over.`);
    if (f < .35 || f > 3) w.push('Dit is een groot verschil met het recept. De verhoudingen kloppen, maar houd het bakken extra in de gaten.');
    if ((van.soort === 'taart') !== (naar.soort === 'taart')) w.push('Een taart met deegbodem past niet zomaar in een andere soort vorm: reken op wat deeg over of tekort.');
    return w;
  }

  // ---------------------------------------------------------------- vorm uit de tekst halen
  const G = '(\\d{1,2}(?:[.,]\\d+)?)', INCH = '(?:-?\\s*(?:inch(?:es)?|in\\b\\.?|["”″]))';
  const X = '\\s*(?:x|×|bij|by)\\s*';
  const SOORT = [
    ['minimuffin', /mini[- ]?muffin/i], ['muffin', /muffin(?:vorm|blik|bakvorm|plaat|\s*(?:tin|pan|cups?))|cupcake(?:vorm|blik|\s*(?:tin|pan|liners?))/i],
    ['tulband', /tulband|bundt/i], ['springvorm', /spring\s?-?vorm|springform/i],
    ['cake', /cake\s?-?(?:vorm|blik)|loaf (?:pan|tin)|broodvorm|broodblik/i], ['taart', /taart\s?-?vorm|quiche\s?-?vorm|vlaaivorm|(?:pie|tart|quiche) (?:pan|tin|plate|dish)|pie dish/i],
    ['vierkant', /vierkante?\s+(?:\w+\s+)?(?:bak|brownie)?(?:vorm|blik)|square (?:\w+ )?(?:pan|tin)|brownie(?:vorm|blik)/i],
    ['plaat', /bakplaat|baking (?:sheet|tray)|sheet pan|jelly roll pan/i],
    ['rond', /round (?:\w+ )?(?:pans?|tins?)|(?:layer |round )cake (?:pans?|tins?)/i],
    ['recht', /rechthoekige|ovenschaal|(?:baking|rectangular) (?:pan|dish|tin)|bakblik/i],
    ['rond', /ronde?\s+(?:\w+\s+)?(?:bak)?vorm|round (?:\w+ )?(?:pans?|tins?)|(?:layer )?cake (?:pans?|tins?)/i], ['springvorm', /bakvorm/i]
  ];
  const AANTAL = [[/\b(?:two|twee|2)\s+(?!\d*\s*(?:x|×|bij|cm|eggs?|eieren|cups?|el|tl))/i, 2], [/\b(?:three|drie|3)\s+(?!\d*\s*(?:x|×|bij|cm|eggs?|eieren|cups?|el|tl))/i, 3]];
  function maten(t) {
    const twee = new RegExp(`${G}(?:\\s*cm|${INCH})?${X}${G}(?:${X}${G})?\\s*(cm|centimeters?|${INCH})?`, 'i').exec(t);
    if (twee) {
      const m = twee[4] ? (/^cm|^cent/i.test(twee[4]) ? 1 : 2.54) : (+twee[1] < 16 && +twee[2] < 16 ? 2.54 : 1);
      const [a, b] = [twee[1], twee[2]].map(x => parseFloat(x.replace(',', '.')) * m).sort((p, q) => q - p);
      return { l: Math.round(a), b: Math.round(b) };
    }
    const c = new RegExp(`${G}(?:\\s*(?:-|–|tot|à)\\s*\\d{1,2})?\\s*-?\\s*(?:cm|centimeter)`, 'i').exec(t);
    if (c) return { d: parseFloat(c[1].replace(',', '.')) };
    const i = new RegExp(`${G}${INCH}`, 'i').exec(t);
    return i ? { d: Math.round(parseFloat(i[1].replace(',', '.')) * 2.54) } : null;
  }
  /** Eén zin: staat er een bakvorm in? */
  function vormUitZin(z) {
    const s = SOORT.find(([, re]) => re.test(z)); if (!s) return null;
    let soort = s[0];
    const plek = s[1].exec(z), van = Math.max(0, plek.index - 45), stuk = z.slice(van, plek.index + plek[0].length + 45);
    const m = maten(stuk), v = { soort };
    if (soort === 'muffin' || soort === 'minimuffin') { const n = /\b(6|12|24)\b/.exec(stuk); return { vorm: vorm({ soort, n: n ? n[1] : undefined }), zeker: !!n }; }
    if (m && m.b && VORMEN[soort].maat === 'rond') { soort = v.soort = m.l === m.b ? 'vierkant' : 'recht'; }   // "bakvorm van 20 x 20 cm"
    if (m && m.b && soort === 'recht' && m.l === m.b) soort = v.soort = 'vierkant';
    if (m && m.b && soort === 'vierkant' && m.l !== m.b) soort = v.soort = 'recht';
    if (m && m.d && soort === 'recht') soort = v.soort = 'vierkant';   // "8-inch baking pan": vierkant
    if (m) { if (VORMEN[soort].maat === 'rond') v.d = m.d; else { v.l = m.l || m.d; v.b = m.b; } }
    const voor = z.slice(Math.max(0, plek.index - 30), plek.index), k = AANTAL.find(([re]) => re.test(voor));
    if (k && soort === 'rond') v.aantal = k[1];
    return { vorm: vorm(v), zeker: !!m && soort !== 'plaat' };
  }
  /** Alle teksten van een recept → {vorm, zeker}. zeker = met maat gevonden; anders is het een gok die je bevestigt. */
  function vindVorm(teksten) {
    let gok = null;
    for (const t of (teksten || [])) for (const z of String(t || '').split(/\n|(?<=[a-z)])[.!?]\s+/i)) {
      const v = vormUitZin(z);
      if (v && v.zeker) return v;
      if (v && (!gok || gok.vorm.soort === 'plaat')) gok = v;
    }
    return gok || { vorm: vorm({ soort: 'springvorm' }), zeker: false, niets: true };
  }

  // ---------------------------------------------------------------- bereiding: graden, inches en baktijd
  const vijf = n => Math.round(n / 5) * 5;
  /** Fahrenheit → Celsius en inch → cm in een stap. */
  function stap(s) {
    return String(s || '')
      .replace(/(\d{3})\s*(?:°|º|degrees?|graden)?\s*F(?:ahrenheit)?\b(?:\s*[(/]\s*\d{2,3}\s*(?:°|º|degrees?)?\s*C(?:elsius)?\b\s*\)?)?/g, (m, f) => `${vijf((f - 32) * 5 / 9)} °C`)
      .replace(new RegExp(`${G}(?:${INCH})?${X}${G}\\s*-?(?:inch(?:es)?|["”″])`, 'gi'), (m, a, b) => `${Math.round(a * 2.54)} × ${Math.round(b * 2.54)} cm`)
      .replace(new RegExp(`(${GETAL})\\s*-?\\s*(?:inch(?:es)?\\b|["”″])`, 'gi'), (m, a) => `${cm(Math.max(.5, Math.round(getal(a) * 5.08) / 2))} cm`);
  }
  // Hoeveelheid midden in een zin: "voeg 100 g suiker toe", "klop 3 eieren los"
  const IN_ZIN = new RegExp(`(?<![\\d.,/⁄×a-zà-ÿ${TEKEN}-])(${GETAL})(?:\\s*(?:-|–|tot|à|to)\\s*${GETAL})?(?:\\s*-?\\s*(?:${MAAT_RE})(?![a-zà-ÿ])|\\s+(?:(?:hele|grote|losgeklopte|large|whole|beaten)\\s+)?(?:eieren|ei|eggs?|eidooiers?|dooiers?|egg yolks?|yolks?|eiwit(?:ten)?|egg whites?)(?![a-zà-ÿ]))`, 'gi');
  // Geen hoeveelheid van het recept: "bolletjes van 30 g", "50 g per stuk", "een vorm van 2 liter", "12-cup muffin tin", "1 ei tegelijk"
  const NIET_VOOR = /(?:bol(?:letje|len)?s?|bal(?:letje|len)?s?|stuk(?:je|ken)?s?|plak(?:je|ken)?s?|porties?|koek(?:je|en)?s?|vorm|schaal|inhoud|balls?|pieces?|portions?|cookies?|pan|tin)\s+(?:van|of|with)\s+(?:(?:ongeveer|circa|ca\.?|about)\s+)?$/i;
  const NIET_NA = /^\s*(?:per\b|elk\b|each\b|tegelijk|at a time|voor\b\s*\d|(?:\w+ )?(?:muffin|bundt|pan\b|tin\b|vorm))/i;
  /** Eén stap × f, in stukjes: [{t, om}]. om = een hoeveelheid die is omgerekend (staat dikgedrukt). */
  function stapDelen(s, f) {
    s = String(s || '');
    const uitv = [], zet = (t, om) => { if (t) uitv.push({ t: om ? t : stap(t), om: !!om }); };
    let vanaf = 0;
    for (const m of s.matchAll(IN_ZIN)) {
      const eind = m.index + m[0].length, na = s.slice(eind);
      if (NIET_VOOR.test(s.slice(0, m.index)) || NIET_NA.test(na)) continue;
      const bij = na.split(/[,.;:()]|\s(?:en|and|met|with|toe|door|in|aan|to|into)\s/i)[0].split(/\s+/).slice(0, 5).join(' ');
      if (/cups?$/i.test(m[0]) && !ingredient(bij)) continue;   // zonder ingrediënt weten we het gewicht niet
      const h = regel(m[0] + ' ' + bij, f), deel = EIDEEL.some(([re]) => re.test(m[0]));
      if (!h.hoev) continue;
      zet(s.slice(vanaf, m.index)); zet(deel ? `${h.hoev} ${h.naam}` : h.hoev, true);
      vanaf = eind;
    }
    zet(s.slice(vanaf));
    return uitv;
  }
  /** Baktijd in minuten uit de stappen: de langste tijd in een zin over bakken of de oven. */
  function baktijd(stappen) {
    let best = 0;
    for (const s of stappen || []) for (const z of String(s).split(/[.!;]\s+/)) {
      if (!/\bbak\b|\bbakken\b|\bgebakken\b|\boven\b|\bbake\b/i.test(z) || /voorverwarm|preheat|koelkast|afkoelen/i.test(z)) continue;
      for (const m of z.matchAll(/(\d{1,3})(?:\s*(?:-|–|tot|à|to)\s*(\d{1,3}))?\s*(min|uur|hours?)/gi)) {
        const n = (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) * (/^min/i.test(m[3]) ? 1 : 60);
        if (n >= 5 && n <= 240 && n > best) best = n;
      }
    }
    return best || null;
  }
  /** Advies: {min (richttijd), prik (vanaf wanneer prikken), tekst}. Zonder baktijd in het recept alleen tekst. */
  function tijdAdvies(van, naar, stappen) {
    van = vorm(van); naar = vorm(naar);
    const t = baktijd(stappen), k = VORMEN[naar.soort].tijd / VORMEN[van.soort].tijd;
    const kleiner = opBodem(van, naar) && bodem(naar) / naar.aantal < bodem(van) / van.aantal * .97;
    const tekst = k > 1.05 ? 'In deze vorm staat het beslag hoger, dus het duurt langer. Wordt de bovenkant te donker, leg er dan folie op.'
      : k < .95 ? 'In deze vorm is het sneller gaar.'
        : kleiner ? 'Het beslag staat even hoog, dus de tijd verandert weinig. Een kleinere vorm is wel iets eerder klaar.' : 'Het beslag staat even hoog, dus de tijd blijft ongeveer gelijk.';
    if (!t) return { min: null, prik: null, tekst };
    const min = Math.max(5, vijf(t * k));
    return { min, prik: Math.max(5, Math.min(min - 2, Math.floor(min * .85 / 5) * 5)), tekst };
  }

  /** Geplakte tekst → {titel, ingr, stappen}. Kopjes Ingrediënten/Bereiding (ook Engels) helpen; anders: regels met een getal vooraan. */
  function uitTekst(t) {
    const l = String(t || '').split(/\r?\n/).map(x => x.replace(/^\s*[-•*▢☐·]\s*/, '').trim()).filter(Boolean);
    const kop = re => l.findIndex(x => x.length < 45 && re.test(x));
    const a = kop(/^(?:ingredi[eë]nt(?:en|s)?|dit heb je nodig|benodigdheden)\b/i), b = kop(/^(?:bereiding\w*|werkwijze|zo maak je het|instructions?|directions?|method|preparation|aan de slag)\b/i);
    const nr = x => x.replace(/^(?:stap\s*)?\d{1,2}\s*[.):]\s+/i, '');
    if (a >= 0 && b > a) return { titel: a > 0 ? l[0] : '', ingr: l.slice(a + 1, b), stappen: l.slice(b + 1).map(nr) };
    const rest = l.slice(), titel = rest.length && !lees(rest[0]) ? rest.shift() : '';
    const isIngr = x => x.length < 90 && !!lees(x) && !/^\d{1,2}\s*[.):]\s+/.test(x);
    return { titel, ingr: rest.filter(isIngr), stappen: rest.filter(x => !isIngr(x)).map(nr) };
  }

  const api = { getal, lees, ingredient, rond, eieren, eiTekst, lepels, regel, plan, stelBij, aantalEieren, VORMEN, vorm, bodem, inhoud, factor, vormTekst, passend, letOp, vindVorm, stap, stapDelen, baktijd, tijdAdvies, uitTekst };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Bak = api;
})(typeof window !== 'undefined' ? window : this);
