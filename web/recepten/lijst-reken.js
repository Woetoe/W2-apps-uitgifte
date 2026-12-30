/* W2 Apps — Recept naar lijst: de rekenkern (geen scherm). Los te testen in node (tests/receptlijst.test.js); in de pagina window.LijstReken.

   - links(tekst): alle receptlinks uit een geplakt (WhatsApp-)bericht.
   - doorstuur(html, adres): waar een korte link (share.google e.d.) echt heen gaat, als de pagina zelf doorstuurt.
   - samen(recepten): alle ingrediënten van een paar recepten als één boodschappenlijst: Engels wordt Nederlands,
     cups/pounds/ounces worden gram of ml, dezelfde dingen worden opgeteld. Lepels, teentjes en snufjes koop je niet los:
     die staan er als uitleg bij. Kruiden, olie, zout enz. komen bij "eerst thuis kijken" (basis).
   Gebruikt het lezen van maten uit bak/reken.js. */
(function (root) {
  'use strict';
  const Bak = typeof module === 'object' && module.exports ? require('../bak/reken.js') : root.Bak;

  // ---------------------------------------------------------------- links
  /** Alle links uit een tekst, zonder dubbele; http wordt https (de app haalt alleen https op). */
  function links(tekst) {
    const uit = [];
    for (const m of String(tekst || '').matchAll(/https?:\/\/[^\s<>"'`]+/gi)) {
      const u = m[0].replace(/[),.;!?*_]+$/, '').replace(/^http:/i, 'https:');
      if (!uit.includes(u)) uit.push(u);
    }
    return uit;
  }
  const hostVan = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const isGoogle = h => /(^|\.)(google\.[a-z.]+|goo\.gl|gstatic\.com|googleapis\.com|googleusercontent\.com|withgoogle\.com|youtube\.com|schema\.org|w3\.org)$/i.test(h) || h === 'share.google';
  const ontcijfer = s => s.replace(/&amp;/gi, '&').replace(/\\u003d/gi, '=').replace(/\\u0026/gi, '&').replace(/\\x3d/gi, '=').replace(/\\x26/gi, '&').replace(/\\\//g, '/');
  /** Het echte adres als dit een tussenpagina is, anders ''. */
  function doorstuur(html, adres) {
    const h = ontcijfer(String(html || '')), van = hostVan(adres);
    const goed = u => { const x = hostVan(u); return /^https?:\/\//i.test(u) && !!x && x !== van && !isGoogle(x); };
    const kand = [];
    const tag = /<meta\b[^>]*http-equiv\s*=\s*["']?refresh[^>]*>/i.exec(h), ver = tag && /url\s*=\s*['"]?\s*([^"'>\s]+)/i.exec(tag[0].replace(/http-equiv/i, ''));
    if (ver) kand.push(ver[1]);
    const js = /(?:location(?:\.href)?\s*=|location\.(?:replace|assign)\()\s*["'](https?:[^"']+)["']/i.exec(h);
    if (js) kand.push(js[1]);
    if (isGoogle(van)) {
      for (const m of (String(adres) + ' ' + h).matchAll(/[?&](?:url|q|continue)=(https?(?::|%3A)[^&"'\s<>]+)/gi)) { try { kand.push(decodeURIComponent(m[1])); } catch (e) { /* geen geldig adres: volgende */ } }
      for (const m of h.matchAll(/href\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) kand.push(m[1]);
    }
    return (kand.find(goed) || '').replace(/^http:/i, 'https:');
  }

  // ---------------------------------------------------------------- Engels → Nederlands
  // [Nederlands, Engels (regex)]. De langste treffer wint, dus de volgorde maakt niet uit.
  const WOORDEN = [
    ['kippendijfilet', 'chicken thighs?(?: fil+ets?)?'], ['kipfilet', 'chicken breasts?(?: fil+ets?)?|chicken tenders?'], ['kip', 'chicken|whole chicken'], ['drumsticks', '(?:chicken )?drumsticks'], ['kippenvleugels', 'chicken wings'],
    ['kippenbouillon', 'chicken (?:broth|stock|bouillon)'], ['runderbouillon', 'beef (?:broth|stock|bouillon)'], ['groentebouillon', 'vegetable (?:broth|stock|bouillon)'], ['bouillon', 'broth|stock|bouillon'],
    ['rundergehakt', '(?:ground|minced) beef|beef mince'], ['varkensgehakt', '(?:ground|minced) pork'], ['kipgehakt', '(?:ground|minced) chicken'], ['kalkoengehakt', '(?:ground|minced) turkey'], ['kalkoen', 'turkey'],
    ['varkensschouder', 'pork (?:shoulder|butt)'], ['varkenshaas', 'pork tenderloin'], ['varkenskarbonade', 'pork chops?'], ['varkensvlees', 'pork'], ['riblappen', 'chuck(?: roast)?|beef chuck|stew(?:ing)? (?:beef|meat)'], ['biefstuk', 'steaks?|sirloin|flank steak'], ['rundvlees', 'beef'], ['lamsvlees', 'lamb'],
    ['bacon', 'bacon'], ['ham', 'ham'], ['worst', 'sausages?'], ['chorizo', 'chorizo'], ['zalmfilet', 'salmon(?: fil+ets?)?'], ['kabeljauw', 'cod(?: fil+ets?)?'], ['tonijn', 'tuna'], ['garnalen', 'shrimps?|prawns?'], ['ansjovis', 'anchov(?:y|ies)'],
    ['tofu', 'tofu'], ['tempeh', 'tempeh'], ['koningsoesterzwammen', 'king oyster mushrooms?'], ['oesterzwammen', 'oyster mushrooms?'], ['kastanjechampignons', 'cremini(?: mushrooms?)?|baby bella(?: mushrooms?)?'], ['portobello', 'portobello(?: mushrooms?)?'], ['shiitake', 'shiitake(?: mushrooms?)?'], ['champignons', '(?:button |white )?mushrooms?'],
    ['ui', '(?:yellow |white |brown |sweet )?onions?'], ['rode ui', 'red onions?'], ['sjalotten', 'shallots?'], ['bosui', 'scallions?|green onions?|spring onions?'], ['ingelegde ui', 'pickled (?:red )?onions?'], ['knoflook', 'garlic(?: cloves?)?|cloves? (?:of )?garlic'], ['gember', '(?:fresh )?ginger(?: root)?'], ['prei', 'leeks?'],
    ['tomaten', 'tomato(?:es)?'], ['romatomaten', '(?:roma|plum) tomato(?:es)?'], ['cherrytomaten', '(?:cherry|grape) tomato(?:es)?'], ['tomatenblokjes (blik)', '(?:diced|crushed|chopped|canned|fire[- ]roasted) tomato(?:es)?|cans? (?:of )?tomato(?:es)?'], ['tomatenpuree', 'tomato paste'], ['passata', 'tomato (?:sauce|passata|pur[eé]e)|passata'], ['zongedroogde tomaten', 'sun[- ]?dried tomato(?:es)?'], ['ketchup', 'ketchup|catsup'],
    ['paprika', '(?:green |yellow |orange )?bell peppers?|capsicums?'], ['rode paprika', 'red (?:bell )?peppers?'], ['jalapeño', 'jalape[nñ]os?(?: peppers?)?'], ['chilipeper', '(?:red |green |fresh )?chil+[iey](?:es|s)?(?: peppers?)?|serranos?'], ['chipotle in adobosaus', 'chipotles?(?: peppers?| chil+[iey](?:es|s)?)?(?: in adobo(?: sauce)?)?'],
    ['wortels', 'carrots?'], ['bleekselderij', 'celery(?: stalks?| ribs?)?'], ['aardappelen', '(?:russet |yukon gold |baby )?potato(?:es)?'], ['zoete aardappel', 'sweet potato(?:es)?'], ['courgette', 'zucchinis?|courgettes?'], ['aubergine', 'eggplants?|aubergines?'], ['komkommer', 'cucumbers?'], ['broccoli', 'broccoli'], ['bloemkool', 'cauliflower'], ['spinazie', '(?:baby )?spinach'], ['boerenkool', 'kale'], ['witte kool', '(?:green |white )?cabbage'], ['rode kool', 'red cabbage'], ['koolsalade', 'coleslaw(?: mix)?'], ['sla', 'lettuce|salad greens'], ['ijsbergsla', 'iceberg(?: lettuce)?'], ['rucola', 'arugula|rocket'], ['sperziebonen', 'green beans'], ['doperwten', '(?:frozen )?peas'], ['maïs', '(?:sweet )?corn(?: kernels)?'], ['asperges', 'asparagus'], ['pompoen', 'pumpkin|butternut(?: squash)?|squash'], ['radijs', 'radish(?:es)?'], ['avocado', 'avocados?'], ['taugé', 'bean sprouts'],
    ['zwarte bonen', 'black beans'], ['kidneybonen', 'kidney beans'], ['witte bonen', 'white beans|cannellini(?: beans)?'], ['kikkererwten', 'chickpeas|garbanzo(?: beans)?'], ['linzen', '(?:red |green |brown )?lentils'], ['bruine bonen', 'pinto beans'],
    ['limoen', 'limes?'], ['limoensap', 'lime juice'], ['citroen', 'lemons?'], ['citroensap', 'lemon juice'], ['sinaasappel', 'oranges?'], ['sinaasappelsap', 'orange juice'], ['appel', 'apples?'], ['banaan', 'bananas?'], ['ananas', 'pineapple'], ['mango', 'mangos?|mangoes'], ['aardbeien', 'strawberries'], ['blauwe bessen', 'blueberries'],
    ['verse koriander', '(?:fresh )?(?:cilantro|coriander leaves)|fresh coriander'], ['peterselie', '(?:fresh |flat[- ]leaf |italian )?parsley'], ['basilicum', '(?:fresh )?basil'], ['munt', '(?:fresh )?mint'], ['bieslook', '(?:fresh )?chives'], ['dille', '(?:fresh )?dill'], ['verse tijm', 'fresh thyme'], ['verse rozemarijn', 'fresh rosemary'],
    ['tijm', '(?:dried )?thyme'], ['rozemarijn', '(?:dried )?rosemary'], ['oregano', '(?:dried |mexican )?oregano'], ['laurierblad', 'bay lea(?:f|ves)'], ['Italiaanse kruiden', 'italian seasoning'], ['tacokruiden', 'taco seasoning'], ['uienpoeder', 'onion powder|granulated onion'], ['knoflookpoeder', 'garlic powder|granulated garlic'], ['mosterdpoeder', '(?:ground |dry |dried )mustard|mustard powder'], ['paprikapoeder', '(?:sweet |ground )?paprika'], ['gerookte paprikapoeder', 'smoked paprika'], ['chilipoeder', 'chil+[iy] powder'], ['chilivlokken', '(?:red |crushed red )?(?:pepper|chil+[iy]) flakes|crushed red pepper'], ['cayennepeper', 'cayenne(?: pepper)?|(?:ground )?red pepper'], ['komijnpoeder', '(?:ground )?cumin'], ['gemalen koriander', 'ground coriander|coriander powder|coriander'], ['kurkuma', '(?:ground )?turmeric'], ['kerriepoeder', 'curry powder'], ['garam masala', 'garam masala'], ['gemberpoeder', 'ground ginger|ginger powder'], ['kaneel', '(?:ground )?cinnamon'], ['nootmuskaat', '(?:ground )?nutmeg'], ['kruidnagel', '(?:ground |whole )cloves'], ['piment', '(?:ground )?allspice'], ['sesamzaad', 'sesame seeds?'],
    ['zwarte peper', '(?:ground |cracked )*black pepper(?:corns)?|ground pepper|pepper'], ['witte peper', '(?:ground )?white pepper'], ['zout en peper', '(?:kosher |sea )?salt (?:and|&) (?:\\w+ )*pepper'], ['zout', '(?:kosher |sea |table |fine )*salt'],
    ['olijfolie', '(?:extra[- ]virgin )?olive oil'], ['sesamolie', '(?:toasted )?sesame oil'], ['zonnebloemolie', '(?:vegetable|canola|neutral|avocado|cooking|sunflower|peanut|grapeseed) oil|oil'], ['kokosolie', 'coconut oil'],
    ['boter', '(?:unsalted |salted )?butter'], ['bruine suiker', '(?:light |dark )?brown sugar'], ['suiker', '(?:granulated |white |caster )?sugar'], ['poedersuiker', '(?:powdered|icing|confectioners[\'’]?) sugar'], ['honing', 'honey'], ['ahornsiroop', 'maple syrup'], ['stroop', 'molasses'],
    ['bloem', '(?:all[- ]purpose |plain )?flour'], ['maizena', 'corn ?starch|corn ?flour'], ['bakpoeder', 'baking powder'], ['zuiveringszout', 'baking soda'], ['vanille-extract', 'vanilla(?: extract)?'], ['cacaopoeder', 'cocoa(?: powder)?'], ['panko', 'panko(?: bread ?crumbs)?'], ['paneermeel', 'bread ?crumbs'],
    ['appelazijn', '(?:apple )?cider vinegar'], ['witte wijnazijn', 'white wine vinegar'], ['rode wijnazijn', 'red wine vinegar'], ['rijstazijn', 'rice (?:wine )?vinegar'], ['balsamicoazijn', 'balsamic(?: vinegar)?'], ['azijn', '(?:white |distilled )*vinegar'],
    ['sojasaus', '(?:light |dark )?soy sauce|tamari'], ['worcestersaus', 'worcestershire(?: sauce)?'], ['liquid smoke', '(?:hickory )?liquid smoke'], ['barbecuesaus', '(?:bbq|barbecue|barbeque) sauce'], ['sriracha', 'sriracha(?: sauce)?'], ['hete saus', 'hot sauce|tabasco'], ['vissaus', 'fish sauce'], ['oestersaus', 'oyster sauce'], ['hoisinsaus', 'hoisin(?: sauce)?'], ['mosterd', '(?:dijon |yellow |whole[- ]grain )?mustard'], ['mayonaise', 'mayo(?:nnaise)?'], ['salsa', 'salsa'], ['pesto', 'pesto'], ['augurken', 'pickles?|gherkins?'], ['kappertjes', 'capers'], ['olijven', '(?:black |green |kalamata )?olives'], ['pindakaas', 'peanut butter'], ['tahin', 'tahini'],
    ['melk', '(?:whole |skim |2% )?milk'], ['karnemelk', 'buttermilk'], ['kokosmelk', '(?:full[- ]fat )?coconut milk'], ['slagroom', '(?:heavy |whipping |double )+cream|cream'], ['half-om-halfroom', 'half[- ]and[- ]half'], ['zure room', 'sour cream'], ['crème fraîche', 'cr[eè]me fra[iî]che'], ['roomkaas', 'cream cheese'], ['Griekse yoghurt', 'greek yogh?urt'], ['yoghurt', '(?:plain )?yogh?urt'],
    ['cheddar', '(?:sharp |mild )?cheddar(?: cheese)?'], ['mozzarella', 'mozzarella(?: cheese)?'], ['Parmezaan', 'parmesan(?: cheese)?|parmigiano(?:[- ]reggiano)?'], ['feta', 'feta(?: cheese)?|cotija(?: cheese)?|queso fresco'], ['geraspte kaas', '(?:shredded|grated|monterey jack|mexican blend|colby jack) cheese'], ['kaas', 'cheese'], ['eieren', 'eggs?'],
    ['rijst', '(?:white |long[- ]grain |jasmine |basmati |cooked )*rice'], ['pasta', 'pasta|penne|rigatoni|macaroni'], ['spaghetti', 'spaghetti|linguine|fettuccine'], ['noedels', '(?:egg |rice |ramen )?noodles'], ['quinoa', 'quinoa'], ['couscous', 'couscous'], ['havermout', '(?:rolled )?oats'], ['tortilla’s', '(?:corn |flour |small |soft |taco )*tortillas?'], ['tacoschelpen', 'taco shells?'], ['tortillachips', 'tortilla chips'], ['briochebroodjes', 'brioche (?:buns?|rolls?)'], ['hamburgerbroodjes', '(?:hamburger |burger |sandwich )?(?:buns?|rolls?)'], ['brood', 'bread'],
    ['pinda’s', 'peanuts?'], ['cashewnoten', 'cashews?'], ['amandelen', 'almonds?'], ['walnoten', 'walnuts?'], ['rode wijn', '(?:dry )?red wine'], ['witte wijn', '(?:dry )?white wine'], ['bier', 'beer|lager'], ['water', '(?:warm |cold |hot |boiling )?water'], ['ijsblokjes', 'ice(?: cubes)?']
  ].map(([nl, en]) => ({ nl, re: new RegExp(`(?<![a-z])(?:${en})(?![a-z])`, 'i') }));
  /** Engels ingrediënt → Nederlands, of '' als we het niet kennen. Bij "butter or oil" telt het eerste. */
  function vertaal(naam) {
    const t = String(naam || '').split(/\s+or\s+/i)[0];
    let best = null, lang = 0;
    for (const w of WOORDEN) { const m = w.re.exec(t); if (m && m[0].length > lang) { best = w.nl; lang = m[0].length; } }
    return best || '';
  }
  // Woorden die alleen in een Engels recept staan (niet "water" of "salsa": dat is ook Nederlands).
  const ENGELS = /\b(?:cups?|tsps?|tbsp?s?|teaspoons?|tablespoons?|lbs?|pounds?|ounces?|oz|cloves?|cans?|chopped|minced|diced|sliced|ground|fresh|boneless|skinless|shredded|large|and|of|or|to taste|salt|pepper|onions?|garlic|chicken|beef|pork|butter|sugar|flour|cheese|sauce|cream|eggs?|milk|oil|sprigs?)\b/i;
  const NEDERLANDS = /\b(?:el|tl|eetlepels?|theelepels?|gram|teentjes?|teen|snufje|scheutje|handje|blikjes?|blik|stuks?|gesnipperd|gehakt|fijngehakt|fijngesneden|in blokjes|verse?|gemalen|naar smaak|of|en|zout|peper|uien?|knoflook|kip|boter|suiker|bloem|kaas|saus|eieren)\b/i;
  /** Is dit recept in het Engels? Telt de regels die er Engels of Nederlands uitzien. */
  function isEngels(ingr) {
    let en = 0, nl = 0;
    for (const r of ingr || []) { const e = ENGELS.test(r.replace(/\bof\b/gi, '')), n = NEDERLANDS.test(r.replace(/\bof\b/gi, '')); if (e && !n) en++; else if (n && !e) nl++; }
    return en > nl;
  }

  // ---------------------------------------------------------------- één regel lezen
  // Kleine hoeveelheden die je niet los koopt: [vorm in het Nederlands, herkennen]
  const KLEIN = [['teentje', 'teentjes', 'teentjes?|teen|tenen|cloves?'], ['takje', 'takjes', 'takjes?|sprigs?'], ['blaadje', 'blaadjes', 'blaadjes?|leaves|leaf'], ['plakje', 'plakjes', 'plakjes?|slices?'], ['snufje', 'snufjes', 'snufjes?|snuf|mespunt(?:je)?|pinch(?:es)?|dash(?:es)?'], ['scheutje', 'scheutjes', 'scheutjes?|scheut|splash|drizzle'], ['handje', 'handjes', 'handjes?|handjevol|handvol|handfuls?'], ['stengel', 'stengels', 'stengels?|stalks?|ribs?'], ['druppel', 'druppels', 'druppels?|drops?'], ['cm', 'cm', 'cm|inch(?:es)?']]
    .map(([een, meer, re]) => ({ een, meer, re: new RegExp(`^(?:${re})\\.?(?![a-zà-ÿ])\\s*(?:of\\s+|van\\s+)?`, 'i') }));
  // Verpakkingen: die koop je wel als geheel
  const PAK = [['blik', 'blikken', 'blikjes?|blikken|blik|cans?|tins?'], ['pot', 'potten', 'potjes?|potten|pot|jars?'], ['pak', 'pakken', 'pakjes?|pakken|pak|packages?|packs?|packets?'], ['zakje', 'zakjes', 'zakjes?|sachets?'], ['zak', 'zakken', 'zakken|zak|bags?'], ['bosje', 'bosjes', 'bosjes?|bossen|bos|bunch(?:es)?'], ['fles', 'flessen', 'flesjes?|flessen|fles|bottles?'], ['bol', 'bollen', 'bolletjes?|bollen|bol|heads?|bulbs?']]
    .map(([een, meer, re]) => ({ een, meer, re: new RegExp(`^(?:${re})(?![a-zà-ÿ])\\s*(?:of\\s+|van\\s+)?`, 'i') }));
  const MAAT_VOOR = /^(?:(?:st|stuks?|x|×)\.?(?![a-zà-ÿ])|(?:kleine?|grote?|middelgrote?|flinke?|rijpe?|small|medium|large|big|ripe|extra[- ]large|whole)(?![a-zà-ÿ]))\s*/i;
  const VOORAF = /(?<![a-zà-ÿ])(?:boneless|skinless|skin-on|bone-in|freshly|finely|roughly|coarsely|thinly|chopped|minced|diced|sliced|peeled|crushed(?= garlic)|cubed|halved|quartered|packed|softened|melted|organic|low[- ]sodium|reduced[- ]sodium|unsalted(?= chicken| beef| veg)|fijngehakte?|fijngesneden|gesnipperde?|gehakte|gesneden|geperste?|gepelde(?! tomaten)|versgemalen|ongeveer|circa|optioneel)(?![a-zà-ÿ])\s*/gi;
  // Enkelvoud/meervoud van losse stuks: zo tellen "1 ui" en "2 uien" bij elkaar op, en staat er "4 tomaten".
  const STUKS = [['ui', 'uien'], ['rode ui', 'rode uien'], ['witte ui', 'witte uien'], ['sjalot', 'sjalotten'], ['bosui', 'bosuien'], ['lente-ui', 'lente-uien'], ['tomaat', 'tomaten'], ['romatomaat', 'romatomaten'], ['cherrytomaat', 'cherrytomaten'], ['wortel', 'wortels', 'wortelen'], ['winterpeen', 'winterpenen'], ['aardappel', 'aardappelen', 'aardappels'], ['zoete aardappel', 'zoete aardappelen', 'zoete aardappels'],
    ['paprika', 'paprika’s', "paprika's"], ['rode paprika', 'rode paprika’s', "rode paprika's"], ['gele paprika', 'gele paprika’s', "gele paprika's"], ['jalapeño', 'jalapeños', "jalapeño's"], ['chilipeper', 'chilipepers'], ['rode peper', 'rode pepers'], ['courgette', 'courgettes'], ['aubergine', 'aubergines'], ['komkommer', 'komkommers'], ['avocado', 'avocado’s', "avocado's"], ['prei', 'preien'], ['champignon', 'champignons'], ['portobello', 'portobello’s', "portobello's"],
    ['limoen', 'limoenen'], ['citroen', 'citroenen'], ['sinaasappel', 'sinaasappels'], ['appel', 'appels'], ['banaan', 'bananen'], ['mango', 'mango’s', "mango's"], ['ei', 'eieren'], ['kipfilet', 'kipfilets'], ['tortilla', 'tortilla’s', "tortilla's"], ['tacoschelp', 'tacoschelpen'], ['wrap', 'wraps'], ['briochebroodje', 'briochebroodjes'], ['hamburgerbroodje', 'hamburgerbroodjes'], ['broodje', 'broodjes'], ['laurierblad', 'laurierblaadjes', 'laurierbladeren']];
  const STUK = new Map(STUKS.flatMap(s => s.map(v => [v.toLowerCase(), s])));
  // Hetzelfde product onder een andere spelling
  const ZELFDE = { koningoesterzwammen: 'koningsoesterzwammen', koningsoesterzwam: 'koningsoesterzwammen', komijn: 'komijnpoeder', 'gemalen komijn': 'komijnpoeder', 'gemalen korianderzaad': 'gemalen koriander', ketoembar: 'gemalen koriander', peper: 'zwarte peper', 'extra vierge olijfolie': 'olijfolie', 'bruine basterdsuiker': 'bruine suiker', 'teentjes knoflook': 'knoflook', knoflookteentjes: 'knoflook', knoflookteentje: 'knoflook', knoflookteen: 'knoflook', 'peper en zout': 'zout en peper', cayenne: 'cayennepeper', tomatenpasta: 'tomatenpuree', korianderblaadjes: 'verse koriander', 'worcestershiresaus': 'worcestersaus', maïzena: 'maizena' };
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  /** Naam zonder bewerking, haakjes en maat: "witte ui, gesnipperd" → "witte ui". */
  function kaal(rest) {
    let t = String(rest || '').replace(/\([^)]*\)?/g, ' ').replace(/\s*[,;:].*$/, '').replace(/\s+[-–]\s+.*$/, '');
    t = t.replace(/\s+(?:naar smaak|to taste|optional|optioneel|om (?:te|in te) \S+|voor (?:de|het|erbij|erover|in de|garnering).*|for (?:the |serving|garnish|frying|topping).*|divided)\s*$/i, '');
    t = t.replace(VOORAF, '').replace(/^\s*(?:of|van|a|an|een|and|en)\s+/i, '');
    for (let i = 0; i < 3; i++) t = t.replace(MAAT_VOOR, '');
    return t.replace(/\s+/g, ' ').replace(/^[\s.\-*•]+|[\s.*]+$/g, '').trim();
  }
  const pakVan = (lijst, t) => { for (const p of lijst) { const m = p.re.exec(t); if (m) return { p, rest: t.slice(m[0].length) }; } return null; };
  /**
   * Eén ingrediëntregel → { naam, soort: 'g'|'ml'|'lepel'|'klein'|'pak'|'stuk'|'', n, woord, ca (omgerekend), onbekend, orig } of null (water, kopje, leeg).
   * lepel: n in theelepels. engels = het hele recept is Engels.
   */
  function regel(orig, factor, engels, extra) {
    const s = String(orig || '').replace(/\u00a0/g, ' ').replace(/^\s*[-•*▢☐·]\s*/, '').replace(/\s+/g, ' ').trim();
    if (!s || /:$/.test(s)) return null;
    const x = Bak.lees(s);
    const u = { soort: '', n: 0, woord: null, ca: false };
    let rest = x ? x.rest : s;
    if (x) rest = hoeveel(u, x, rest);
    else { const k = pakVan(KLEIN, rest); if (k) { u.soort = 'klein'; u.n = 1; u.woord = k.p; rest = k.rest; } }
    u.n *= factor || 1;
    const zout = /low[- ]sodium|reduced[- ]sodium|zoutarme?|minder zout/i.test(rest);
    let naam = kaal(rest), onbekend = false;
    if (!naam) return null;
    if (engels) {
      const bekend = vertaal(kaalEngels(rest)) || (extra && extra[naam.toLowerCase()]);
      if (bekend) naam = bekend; else onbekend = true;
    }
    if (x && u.soort === 'cup') cupMaat(u, x.rest);
    naam = ZELFDE[naam.toLowerCase()] || naam;
    if (/^(?:(?:warm|koud|lauw|heet|kokend|kook|kraan)\s*)?water$|^ijsblokjes$/i.test(naam)) return null;
    if (zout && /bouillon|sojasaus/i.test(naam)) naam = naam.replace(/\s*\(.*$/, '') + ' (minder zout)';
    return Object.assign(u, { naam, onbekend, orig: s });
  }
  // Voor het vertalen blijven woorden als "ground" en "crushed" staan: die maken uit welk product het is.
  const kaalEngels = r => String(r).replace(/\([^)]*\)/g, ' ').split(/,|;/)[0].replace(/\b(?:boneless|skinless|freshly|low[- ]sodium|reduced[- ]sodium|finely|roughly)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  /** Hoeveelheid van een gelezen regel in u zetten; geeft de rest van de regel (zonder verpakking of teentjes). */
  function hoeveel(u, x, rest) {
    const m = x.maat;
    u.n = x.n;
    if (m) {
      if (m.soort === 'g' || m.soort === 'ml') { u.soort = m.soort; u.n = x.n * m.v; u.ca = /^(?:oz|floz|lb|pint)$/.test(m.id); }
      else if (m.soort === 'tl') { u.soort = 'lepel'; u.n = x.n * m.v + x.extra; }
      else if (m.soort === 'stick') { u.soort = 'g'; u.n = x.n * 113.4; u.ca = true; }
      else if (m.soort === 'zakje') { u.soort = 'pak'; u.woord = PAK[3]; }
      else { u.soort = 'cup'; u.n = x.n + x.extra / 48; }
      return rest;
    }
    rest = rest.replace(MAAT_VOOR, '').replace(MAAT_VOOR, '');
    const k = pakVan(KLEIN, rest) || null, p = k ? null : pakVan(PAK, rest);
    u.soort = k ? 'klein' : p ? 'pak' : 'stuk';
    if (k || p) { u.woord = (k || p).p; return (k || p).rest; }
    if (/\bcloves?$/i.test(rest.split(',')[0].trim())) { u.soort = 'klein'; u.woord = KLEIN[0]; }   // "3 garlic cloves"
    else if (/^knoflook(?:teen|teentjes?|tenen)\b/i.test(rest)) { u.soort = 'klein'; u.woord = KLEIN[0]; }
    return rest;
  }
  /** Cups → gram of ml als we het gewicht kennen of als het vloeibaar is; anders geen hoeveelheid (de regel zelf staat erbij). */
  function cupMaat(u, rest) {
    const ing = Bak.ingredient(rest);
    u.ca = true;
    if (ing && !ing.nat) { u.soort = 'g'; u.n *= ing.cup; }
    else if (ing || /broth|stock|bouillon|wine|juice|sauce|vinegar|beer|milk|cream|water|salsa|syrup/i.test(rest)) { u.soort = 'ml'; u.n *= 236.6; }
    else { u.soort = ''; u.n = 0; }
  }

  // ---------------------------------------------------------------- alles bij elkaar
  // Wat je meestal al hebt. ALTIJD: ook in grote hoeveelheid; KLEIN_BASIS: alleen als er lepels van nodig zijn.
  const ALTIJD = /^(?:zout|(?:zwarte |witte )?peper|zout en peper|(?:olijf|zonnebloem|sesam|kokos|arachide|bak)?olie|.*poeder|komijn|(?:gerookte )?paprikapoeder|gemalen koriander|cayennepeper|chilivlokken|oregano|tijm|rozemarijn|laurierblad|Italiaanse kruiden|kurkuma|kaneel|nootmuskaat|kruidnagel|piment|garam masala|grof zout|zeezout|kerrie|zuiveringszout)$/i;
  const LEPEL_BASIS = /^(?:(?:bruine |poeder|riet|witte )?(?:basterd)?suiker|bloem|maizena|boter|sojasaus|worcestersaus|mosterd|mayonaise|ketchup|honing|stroop|ahornsiroop|.*azijn|melk|sambal|ketjap|vissaus|sesamzaad)$/i;
  const isBasis = r => ALTIJD.test(r.naam) || (LEPEL_BASIS.test(r.naam) && r.delen.every(d => d.soort === 'lepel' || d.soort === 'klein' || !d.soort));

  const komma = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const gewicht = (n, u, ca) => {
    if (ca && n >= 100) n = Math.round(n / 50) * 50; else if (ca && n >= 20) n = Math.round(n / 10) * 10; else n = Math.max(1, Math.round(n));
    return n >= 1000 ? `${komma(n / 1000)} ${u === 'g' ? 'kg' : 'l'}` : `${n} ${u}`;
  };
  const deelGetal = n => { const h = Math.floor(n + .01), r = n - h, b = [['', 0], ['¼', .25], ['⅓', .333], ['½', .5], ['⅔', .667], ['¾', .75]].sort((a, c) => Math.abs(a[1] - r) - Math.abs(c[1] - r))[0]; return r > .9 ? String(h + 1) : (h ? String(h) : '') + b[0] || '¼'; };
  const lepels = t => (t >= 3 && Math.abs(t / 3 - Math.round(t / 1.5) / 2) < .1 ? `${deelGetal(t / 3)} el` : `${deelGetal(t)} tl`);
  /** Tekst van de hoeveelheid: { koop (komt op de lijst), nodig (alleen als uitleg) }. */
  function deelTekst(d) {
    if (d.soort === 'g' || d.soort === 'ml') return { koop: gewicht(d.n, d.soort, d.ca), nodig: '' };
    if (d.soort === 'lepel') return { koop: '', nodig: lepels(d.n) };
    if (d.soort === 'klein') return { koop: '', nodig: `${deelGetal(d.n)} ${d.n > 1 ? d.woord.meer : d.woord.een}` };
    const k = Math.max(1, Math.ceil(d.n - .05));
    if (d.soort === 'pak') return { koop: `${k} ${k > 1 ? d.woord.meer : d.woord.een}`, nodig: '' };
    return d.soort === 'stuk' ? { koop: String(k), nodig: '', k } : { koop: '', nodig: '' };
  }
  const sleutelVan = naam => { const s = STUK.get(naam.toLowerCase()); return s ? s[0] : naam.toLowerCase(); };

  /**
   * recepten = [{ titel, ingr, factor }] → [{ id, naam, tekst (voor op de lijst), koop, nodig, basis, onbekend, uit: [titels], orig: [regels] }].
   * extra = eigen vertalingen { 'engels': 'nederlands' } (van Claude).
   */
  function samen(recepten, extra) {
    const per = new Map();
    (recepten || []).forEach(rc => {
      const en = isEngels(rc.ingr);
      (rc.ingr || []).forEach(r => { const x = regel(r, rc.factor, en, extra); if (x) voegToe(per, x, rc.titel); });
    });
    return [...per.values()].map(regelUit);
  }
  function voegToe(per, x, titel) {
    const id = sleutelVan(x.naam);
    let r = per.get(id);
    if (!r) { r = { id, naam: x.naam, delen: [], onbekend: x.onbekend, uit: [], orig: [] }; per.set(id, r); }
    if (titel && !r.uit.includes(titel)) r.uit.push(titel);
    r.orig.push(x.orig);
    const d = r.delen.find(y => y.soort === x.soort && y.woord === x.woord);
    if (d) { d.n += x.n; d.ca = d.ca || x.ca; } else r.delen.push({ soort: x.soort, n: x.n, woord: x.woord, ca: x.ca });
  }
  function regelUit(r) {
    const t = r.delen.map(deelTekst), koop = t.map(x => x.koop).filter(Boolean), nodig = t.map(x => x.nodig).filter(Boolean);
    const vorm = STUK.get(r.id), stuks = t.find(x => x.k);
    const naam = vorm ? (!stuks ? r.naam : stuks.k === 1 && koop.length === 1 ? vorm[0] : vorm[1]) : r.naam;
    // Op de boodschappenlijst past één hoeveelheid; staan er meer soorten (2 blikken en 300 g), dan komen ze achter de naam.
    const tekst = koop.length > 1 ? `${cap(naam)} (${koop.join(' + ')})` : koop.length ? `${koop[0]} ${naam}` : cap(naam);
    return { id: r.id, naam: cap(naam), tekst, koop: koop.join(' + '), nodig: nodig.join(' + '), basis: isBasis(r), onbekend: r.onbekend, uit: r.uit, orig: r.orig };
  }

  // ---------------------------------------------------------------- Claude: woorden die niet in de lijst hierboven staan
  const TOOL = { name: 'vertaling', description: 'Nederlandse namen van ingrediënten.', input_schema: { type: 'object', properties: { woorden: { type: 'array', items: { type: 'object', properties: { en: { type: 'string', description: 'Precies zoals gevraagd.' }, nl: { type: 'string', description: 'Korte Nederlandse naam zoals op een boodschappenlijst, kleine letters.' } }, required: ['en', 'nl'] } } }, required: ['woorden'] } };
  const vraag = namen => 'Vertaal deze ingrediënten uit een recept naar het Nederlands, zoals je ze in een Nederlandse supermarkt zoekt. Geef elk ingrediënt terug in de tool "vertaling":\n' + namen.map(n => '- ' + n).join('\n');
  const antwoord = x => Object.fromEntries((x && Array.isArray(x.woorden) ? x.woorden : []).filter(w => w && w.en && w.nl).map(w => [String(w.en).toLowerCase().slice(0, 80), String(w.nl).slice(0, 60)]));

  // Het stappenplan van een Engels recept
  const STAP_TOOL = { name: 'stappen', description: 'De bereiding in het Nederlands.', input_schema: { type: 'object', properties: { stappen: { type: 'array', items: { type: 'string' } } }, required: ['stappen'] } };
  const stapVraag = l => 'Vertaal deze bereiding naar gewoon Nederlands. Houd precies hetzelfde aantal stappen en dezelfde volgorde. Laat tijden staan en reken graden Fahrenheit om naar Celsius, en cups, pounds en ounces naar gram of ml. Geef ze terug in de tool "stappen".\n' + l.map((s, i) => (i + 1) + '. ' + s).join('\n');
  /** Vertaalde stappen, of null als het aantal niet klopt (dan zou er een stap kwijt zijn). */
  const stapAntwoord = (x, n) => { const l = (x && Array.isArray(x.stappen) ? x.stappen : []).map(s => String(s).replace(/^\d+[.)]\s*/, '').trim()).filter(Boolean); return l.length === n && !(x && x.__onvolledig) ? l : null; };

  const api = { STAP_TOOL, stapVraag, stapAntwoord, links, doorstuur, vertaal, isEngels, regel, samen, TOOL, vraag, antwoord };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LijstReken = api;
})(typeof window !== 'undefined' ? window : this);
