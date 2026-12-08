/* W2 Apps — Voorraadkast: vaste kennis (december 2026).

   - HOOFD en SUBS: de vijf hoofdcategorieën (diepvries, koelkast, berging voedsel, berging drank, berging overig)
     met hun subcategorieën, kleur en icoon, en woorden om een product vanzelf in de goede subcategorie te zetten.
   - BEWAAR: hoe lang iets na openen goed blijft in de koelkast. Getallen uit de Bewaarwijzer van het Voedingscentrum
     (voedingscentrum.nl › Hoelang kun je … bewaren); bij een bereik altijd het laagste getal. Staat een product er niet
     in, dan een algemeen voorzichtig advies van 2 dagen. De app stelt nooit iets langers voor.
   - GROEPEN: namen die hetzelfde product zijn (pangasius ~ witvis, paprika ~ puntpaprika, vodka ~ wodka).
   - VERVANGERS: wat je in een recept kunt gebruiken als iets er niet is (kippendij → drumstick, slagroom → kookroom),
     met of het gelijkwaardig is of het recept een beetje verandert.
   - COCKTAILS: klassieke cocktails met hun ingrediënten (voor de cocktailassistent).

   Los te laden in node (tests) en in de pagina als window.VoorraadKennis. */
(function (root) {
  'use strict';
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  // ---------------------------------------------------------------- hoofdcategorieën
  // id 'kast' heet nu Berging voedsel (zo blijven oude items van vóór december 2026 gewoon kloppen).
  const HOOFD = [
    { id: 'vriezer', naam: 'Diepvries', emoji: '🧊', kleur: '#7fd1ff', uitleg: 'Ingevroren producten en zelfgemaakte maaltijden' },
    { id: 'koelkast', naam: 'Koelkast', emoji: '🥬', kleur: '#8fd694', uitleg: 'Vers, beleg, zuivel, vlees en vis' },
    { id: 'kast', naam: 'Berging voedsel', emoji: '🥫', kleur: '#f2b53a', uitleg: 'Houdbaar, droog, brood en snacks' },
    { id: 'drank', naam: 'Berging drank', emoji: '🍷', kleur: '#e0577a', uitleg: 'Bier, wijn, sterke drank en fris' },
    { id: 'overig', naam: 'Berging overig', emoji: '🧹', kleur: '#b39ddb', uitleg: 'Schoonmaak, hygiëne en huishouden' }
  ];

  // [id, naam, emoji, kleur, afdeling op de boodschappenlijst, herkenwoorden (op de genormaliseerde naam)]
  const S = (id, naam, emoji, kleur, cat, re) => ({ id, naam, emoji, kleur, cat, re });
  const SUBS = {
    koelkast: [
      S('beleg', 'Beleg', '🧀', '#f6c453', 'zuivel', /\b(kaas|plakken|ham|beenham|achterham|salami|chorizo|cervelaat|rosbief|fricandeau|boterhamworst|leverworst|smeerworst|pate|rookvlees|pastrami|filet americain|kipfilet beleg|gerookte kip|kalkoen|hummus|humus|zuivelspread|roomkaas|smeerkaas|philadelphia|eiersalade|kip kerrie|kipkerrie|tonijnsalade|zalmsalade|komkommersalade|selderijsalade|huzarensalade|brie|camembert|geitenkaas|old amsterdam|gouda|beemster|leerdammer)\b/),
      S('saus', 'Saus', '🥫', '#ff8a3d', 'voorraad', /\b(saus|sauzen|pesto|mayonaise|mayo|ketchup|mosterd|dressing|pastasaus|tomatensaus|passata|tomatenpuree|sambal|curry ?pasta|currypasta|aioli|tzatziki|dip|dipsaus|jus|gravy|bolognese|satesaus|pindasaus)\b/),
      S('drinken', 'Drinken', '🧃', '#4fc3f7', 'drinken', /\b(sap|jus d orange|sinaasappelsap|appelsap|smoothie|frisdrank|cola|water|ice ?tea|limonade|bier|pils|wijn|prosecco|tonic|ginger|kombucha|chocomel|chocolademelk|drinkyoghurt|yakult|vitaminwater)\b/),
      S('vleesvis', 'Vlees en vis', '🥩', '#ef5350', 'vlees', /\b(vlees|gehakt|kip|kipfilet|kippendij|kippendijen|kipdij|dijfilet|drumsticks?|kippenpoot|biefstuk|steak|varken|varkenshaas|rund|runder|lam|lams|speklap|speklappen|spekjes|spekblokjes|spekreepjes|bacon|pancetta|worst|worstjes|rookworst|braadworst|hamburgers?|shoarma|gyros|schnitzel|karbonade|spareribs|riblappen|stoofvlees|sukade|vis|visfilet|zalm|kabeljauw|pangasius|koolvis|tilapia|schol|heek|wijting|schelvis|tonijn|garnalen|gamba|mosselen|makreel|haring|forel|paling|tofu|tempeh|tempe|vegaburger|vegagehakt|kipstukjes|falafel)\b/),
      S('zuivel', 'Zuivel', '🥛', '#e3f2fd', 'zuivel', /\b(melk|karnemelk|yoghurt|kwark|skyr|vla|pap|room|slagroom|kookroom|creme fraiche|zure room|boter|roomboter|margarine|halvarine|eieren|ei|mozzarella|feta|mascarpone|ricotta|parmezaan|parmezaanse|geraspte|cottage|griekse)\b/),
      S('groente', 'Groente en fruit', '🥦', '#66bb6a', 'groente', /\b(groente|groenten|sla|ijsbergsla|rucola|spinazie|andijvie|tomaat|tomaten|cherrytomaten|snoeptomaten|komkommer|paprika|puntpaprika|courgette|aubergine|broccoli|bloemkool|wortel|wortels|winterpeen|prei|champignons?|paddenstoelen|kastanjechampignons|sperziebonen|peultjes|spruitjes|boerenkool|witlof|radijs|bleekselderij|selderij|venkel|asperges|avocado|druiven|aardbeien|frambozen|bessen|blauwe bessen|meloen|ananas|mango|kiwi|appel|appels|peer|peren|citroen|limoen|gember|lente ui|bosui|peterselie|koriander|basilicum|bieslook|munt|dille|verse kruiden|roerbakgroente|soepgroente|salade|maaltijdsalade)\b/),
      S('overig', 'Overig', '📦', '#9e9e9e', 'overig', null)
    ],
    vriezer: [
      S('maaltijd', 'Maaltijden en restjes', '🍲', '#ffb74d', 'diepvries', /maaltijd|soep\b|stamppot|\b(restje|restjes|soep|stoof|stoofpot|stamppot|chili|curry|lasagne|bolognese|nasi|bami|ovenschotel|zelfgemaakt|pastasaus|saus)\b/),
      S('vleesvis', 'Vlees en vis', '🥩', '#ef5350', 'diepvries', /\b(vlees|gehakt|kip|kipfilet|kippendij|drumsticks?|biefstuk|varken|rund|lam|worst|hamburgers?|schnitzel|vis|visfilet|zalm|kabeljauw|pangasius|garnalen|vissticks|kibbeling|tonijn)\b/),
      S('groente', 'Groente en fruit', '🥦', '#66bb6a', 'diepvries', /\b(groente|groenten|spinazie|erwten|doperwten|sperziebonen|broccoli|bloemkool|wokgroente|roerbakgroente|spinazie|fruit|aardbeien|frambozen|bessen|mango|smoothie|edamame|mais)\b/),
      S('brood', 'Brood en gebak', '🍞', '#d7a86e', 'diepvries', /\b(brood|broodjes|bolletjes|stokbrood|croissants?|pistolets|afbak|taart|gebak|cake|pannenkoeken|wraps)\b/),
      S('snack', 'Snacks en friet', '🍟', '#ffd54f', 'diepvries', /\b(patat|friet|frites|kroket|kroketten|bitterballen|frikandel|frikandellen|loempia|loempias|pizza|pizzas|snacks?|nuggets|kipnuggets|bamischijf|kaassouffle)\b/),
      S('ijs', 'IJs', '🍨', '#f48fb1', 'diepvries', /\b(ijs|ijsjes|roomijs|sorbet|magnum|raket|ijsblokjes)\b/),
      S('overig', 'Overig', '🧊', '#9e9e9e', 'diepvries', null)
    ],
    kast: [
      S('pasta', 'Pasta', '🍝', '#ffcc80', 'voorraad', /\b(pasta|spaghetti|spaghettini|macaroni|penne|fusilli|farfalle|rigatoni|tagliatelle|linguine|lasagnebladen|lasagne|orzo|gnocchi|noedels|mie|mienestje|ramen|tortellini|ravioli|vermicelli)\b/),
      S('rijst', 'Rijst en granen', '🍚', '#fff3e0', 'voorraad', /\b(rijst|basmati|basmatirijst|pandanrijst|jasmijnrijst|zilvervliesrijst|risotto|risottorijst|sushirijst|couscous|quinoa|bulgur|parelcouscous|polenta)\b/),
      S('brood', 'Brood', '🍞', '#d7a86e', 'brood', /\b(brood|bruinbrood|witbrood|volkoren|volkorenbrood|meergranen|tijgerbrood|stokbrood|baguette|afbakbrood|afbakbroodjes|afbak|broodjes|bolletjes|pistolets|croissants?|krentenbol|krentenbollen|wraps?|tortillas?|pita|pitabroodjes|naan|focaccia|ciabatta|desembrood|spelt)\b/),
      S('kruiden', 'Kruiden en specerijen', '🌿', '#9ccc65', 'voorraad', /\b(zout|peper|zwarte peper|kruiden|kruidenmix|specerijen|paprikapoeder|gerookte paprika|kerrie|kerriepoeder|currypoeder|komijn|djinten|koenjit|kurkuma|kaneel|nootmuskaat|oregano|tijm|rozemarijn|basilicum gedroogd|laurier|chilivlokken|cayennepeper|gemberpoeder|knoflookpoeder|uienpoeder|italiaanse kruiden|provencaalse|ras el hanout|garam masala|bouillon|bouillonblokjes?|bouillonpoeder|fond|ketoembar|sereh|kruidnagel|vanille)\b/),
      S('olie', 'Oliën, azijnen en sauzen', '🫒', '#c0ca33', 'voorraad', /\b(olie|olijfolie|zonnebloemolie|arachideolie|sesamolie|bakolie|frituurolie|azijn|balsamico|wijnazijn|ketchup|mayonaise|mayo|mosterd|sojasaus|ketjap|sambal|sriracha|tabasco|worcestershire|pesto|tomatenpuree|passata|pastasaus|saus|sauzen|satesaus|vissaus|oestersaus|teriyaki|bbq saus|barbecuesaus|currypasta|kokosmelk)\b/),
      S('blik', 'Blik en pot', '🥫', '#90a4ae', 'voorraad', /\b(blik|blikje|pot|kikkererwten|linzen|kidneybonen|bruine bonen|witte bonen|zwarte bonen|bonen in tomatensaus|mais|doperwten|tomatenblokjes|gepelde tomaten|tomaten in blik|soep|tonijn|sardines|makreel in|knakworst|rode kool|zuurkool|augurken|olijven|kappertjes|zilveruitjes|appelmoes|perziken)\b/),
      S('bakken', 'Bakken', '🧁', '#f8bbd0', 'voorraad', /\b(bloem|meel|tarwebloem|zelfrijzend|bakmeel|suiker|basterdsuiker|kristalsuiker|poedersuiker|rietsuiker|bakpoeder|baksoda|gist|vanillesuiker|maizena|maizena|custard|cacao|cacaopoeder|pure chocolade om te bakken|hagelslag om te bakken|cakemix|taartbodem|paneermeel|gelatine|amandelmeel|kokosrasp)\b/),
      S('snacks', 'Snacks', '🍿', '#ffb300', 'snacks', /\b(chips|nootjes|borrelnootjes|pinda s|pindas|cashewnoten|amandelen|walnoten|noten|popcorn|zoutjes|toastjes|crackers voor|tortillachips|nachos|pretzels|rijstwafels|mueslirepen|repen)\b/),
      S('ontbijt', 'Ontbijt', '🥣', '#ffe082', 'voorraad', /\b(muesli|cruesli|granola|cornflakes|havermout|ontbijtgranen|brinta|beschuit|crackers|knackebrod|rijstwafels|ontbijtkoek|pindakaas|jam|honing|hagelslag|vlokken|chocopasta|nutella|appelstroop|speculoos pasta|ontbijt)\b/),
      S('fruit', 'Fruit', '🍎', '#e57373', 'groente', /\b(fruit|appel|appels|banaan|bananen|sinaasappel|sinaasappels|mandarijn|mandarijnen|clementines?|peer|peren|citroen|citroenen|limoen|limoenen|kiwi|mango|ananas|meloen|granaatappel|perzik|nectarine|pruimen|grapefruit|avocado|druiven)\b/),
      S('knol', 'Aardappelen, uien en knoflook', '🧅', '#a1887f', 'groente', /\b(aardappel|aardappels|aardappelen|krieltjes|zoete aardappel|ui|uien|rode ui|rode uien|sjalot|sjalotten|knoflook|knolselderij|pompoen|flespompoen)\b/),
      S('koffie', 'Koffie en thee', '☕', '#8d6e63', 'voorraad', /\b(koffie|koffiebonen|koffiepads|pads|koffiecups|cups|capsules|nespresso|senseo|oploskoffie|espresso|thee|theezakjes|groene thee|rooibos|kruidenthee|chai|chocolademelkpoeder|chocomelpoeder)\b/),
      S('zoet', 'Zoetigheid', '🍫', '#ba68c8', 'snacks', /\b(chocolade|chocola|reep|repen|snoep|drop|winegums|zuurtjes|koek|koekjes|stroopwafels|speculaas|kruidnoten|pepernoten|taart|cake|gebak|marsepein|bonbons|lollies|kauwgom|spekkies|eierkoeken|biscuits?)\b/),
      S('overig', 'Overig', '📦', '#9e9e9e', 'overig', null)
    ],
    drank: [
      S('bier', 'Bier', '🍺', '#f4b400', 'bier', /\b(bier|biertje|biertjes|pils|pilsener|ipa|tripel|dubbel|blond|weizen|witbier|bok|stout|porter|radler|lager|heineken|amstel|grolsch|hertog jan|brand|bavaria|jupiler|leffe|affligem|la chouffe|westmalle|duvel|karmeliet|corona|desperados|polar|balashi|kriek|saison|quadrupel|alcoholvrij bier|0 0)\b/),
      S('wijn', 'Wijn', '🍷', '#c2185b', 'drinken', /\b(wijn|rode wijn|witte wijn|rose|prosecco|cava|champagne|cremant|port|sherry|merlot|cabernet|chardonnay|sauvignon|pinot|rioja|chianti|malbec|shiraz|syrah|tempranillo|riesling|primitivo|lambrusco|moscato|glühwein|gluhwein)\b/),
      S('sterk', 'Sterke drank', '🥃', '#ff7043', 'drinken', /\b(wodka|vodka|gin|rum|witte rum|bruine rum|whisky|whiskey|bourbon|cognac|brandy|jenever|tequila|mezcal|likeur|amaretto|baileys|licor 43|triple sec|cointreau|grand marnier|campari|aperol|vermouth|vermout|martini|limoncello|sambuca|ouzo|jagermeister|absint|calvados|kahlua|malibu|passoa|bitter|angostura|pisco|cachaca)\b/),
      S('fris', 'Alcoholvrije dranken', '🧃', '#4fc3f7', 'drinken', /\b(cola|fanta|sprite|sinas|7up|frisdrank|tonic|bitter lemon|ginger ale|ginger beer|water|spa|bruiswater|sodawater|mineraalwater|sap|jus|appelsap|sinaasappelsap|cranberrysap|ananassap|tomatensap|limonade|siroop|ranja|ice ?tea|energiedrank|red bull|monster|kombucha|alcoholvrij|0 0)\b/)
    ],
    overig: [
      S('schoon', 'Schoonmaak', '🧽', '#4dd0e1', 'huishouden', /\b(afwasmiddel|vaatwastabletten|vaatwasblokjes|vaatwaszout|glansspoelmiddel|wasmiddel|wasverzachter|vlekkenmiddel|allesreiniger|schoonmaakmiddel|schoonmaakazijn|bleek|glorix|wc reiniger|wc eend|wc blokjes|ontkalker|ontvetter|glasreiniger|sponsjes|spons|vaatdoek|vaatdoekjes|microvezel|dweil|schuurmiddel|cif|ovenreiniger|ontstopper)\b/),
      S('hygiene', 'Hygiëne', '🧴', '#f06292', 'verzorging', /\b(tandpasta|tandenborstel|mondwater|flosdraad|shampoo|conditioner|douchegel|zeep|handzeep|deodorant|deo|scheermesjes|scheerschuim|maandverband|tampons|inlegkruisjes|wattenschijfjes|wattenstaafjes|bodylotion|creme|zonnebrand|pleisters|paracetamol|ibuprofen|vitamines|lenzenvloeistof|luiers|billendoekjes|haargel|nagellak|desinfectie)\b/),
      S('huishouden', 'Huishouden', '🧻', '#90caf9', 'huishouden', /\b(wc papier|toiletpapier|keukenpapier|keukenrol|tissues|zakdoekjes|vuilniszakken|afvalzakken|pedaalemmerzakken|aluminiumfolie|vershoudfolie|bakpapier|diepvrieszakjes|boterhamzakjes|batterijen|lampjes|lampje|kaarsen|waxinelichtjes|lucifers|aansteker|filters|koffiefilters|stofzuigerzakken)\b/),
      S('overig', 'Overig', '📦', '#9e9e9e', 'huishouden', null)
    ]
  };
  const SUB = {};
  Object.entries(SUBS).forEach(([p, l]) => l.forEach(s => { SUB[p + '/' + s.id] = Object.assign({ plek: p }, s); }));

  /** Subcategorie bij een naam op een plek (of '' als niets past, dan 'overig' of de eerste). */
  function subVoor(naam, plek, cat) {
    const l = SUBS[plek];
    if (!l) return '';
    const n = ' ' + N(naam) + ' ';
    for (const s of l) if (s.re && s.re.test(n)) return s.id;
    // Op afdeling van de boodschappenlijst
    const opCat = { koelkast: { zuivel: 'zuivel', vlees: 'vleesvis', groente: 'groente', drinken: 'drinken', bier: 'drinken' },
      vriezer: { vlees: 'vleesvis', groente: 'groente', brood: 'brood', snacks: 'snack' },
      kast: { brood: 'brood', snacks: 'snacks', groente: 'fruit', voorraad: 'blik' },
      drank: { bier: 'bier', drinken: 'fris' }, overig: { huishouden: 'huishouden', verzorging: 'hygiene' } }[plek] || {};
    if (opCat[cat]) return opCat[cat];
    return l.some(s => s.id === 'overig') ? 'overig' : l[l.length - 1].id;
  }

  // ---------------------------------------------------------------- na openen (koelkast)
  // [woorden, dagen, omschrijving]. Volgorde telt: het eerste dat past, wint.
  // Bron: Bewaarwijzer Voedingscentrum (geopend, in de koelkast op 4 °C); bij een bereik het laagste getal.
  const BEWAAR = [
    [/\b(gerookte?|gestoomde) (zalm|makreel|paling|forel|heilbot)|\b(zalm|makreel|paling|forel) gerookt/, 2, 'gerookte vis'],
    [/\b(filet americain|tartaar|carpaccio|ossenworst|rauwe ham)\b/, 0, 'rauw vlees als beleg'],
    [/\b(salami|chorizo|cervelaat|bacon|ontbijtspek|rookvlees|serranoham|parmaham|coppa|droge worst|fuet)\b/, 5, 'gezouten of gedroogde vleeswaren'],
    [/\b(ham|beenham|achterham|rosbief|fricandeau|boterhamworst|leverworst|smeerworst|leverkaas|gebraden gehakt|pastrami|kalkoenfilet|kipfilet beleg|gerookte kip|gerookte kipfilet|vleeswaren|pate)\b/, 3, 'vleeswaren'],
    [/(bolognese|\bpastasaus met (vlees|gehakt)|gehaktsaus|vleessaus|ragu)/, 2, 'pastasaus met vlees'],
    [/\b(gehakt|kip|kipfilet|kippendij|kippendijen|kipdij|drumsticks?|biefstuk|steak|varken|varkenshaas|rund|runder|lam|speklap|speklappen|spekjes|spekblokjes|spekreepjes|worst|worstjes|braadworst|hamburgers?|schnitzel|shoarma|gyros|karbonade|vlees|vis|visfilet|zalm|kabeljauw|pangasius|koolvis|tilapia|schol|heek|schelvis|tonijnsteak|garnalen|gamba|mosselen|makreel|haring|forel)\b/, 0, 'vers vlees of verse vis'],
    [/\b(karnemelk|melk|chocolademelk|chocomel|drinkyoghurt|havermelk|sojamelk|amandelmelk)\b/, 3, 'melk'],
    [/\b(yoghurt|kwark|skyr|vla|pap|griekse yoghurt)\b/, 4, 'yoghurt, kwark of vla'],
    [/\b(slagroom|kookroom|room|creme fraiche|zure room|mascarpone)\b/, 3, 'room'],
    [/\b(pastasaus|tomatensaus|passata|pizzasaus)\b/, 3, 'pastasaus zonder vlees'],
    [/\b(sap|jus d orange|sinaasappelsap|appelsap|smoothie|vruchtensap|tomatensap)\b/, 3, 'vruchtensap'],
    [/\b(blik|kikkererwten|kidneybonen|bruine bonen|witte bonen|zwarte bonen|mais|doperwten|tomatenblokjes|gepelde tomaten|kokosmelk|tonijn|sardines|knakworst|soep)\b/, 2, 'uit blik of pot'],
    [/\b(sla|ijsbergsla|rucola|veldsla|spinazie|andijvie|salade|maaltijdsalade|roerbakgroente|soepgroente|gesneden|wokgroente|rauwkost)\b/, 1, 'voorgesneden groente of sla']
  ];
  const ALGEMEEN = 2;   // als niets past: een gekoeld product na openen, voorzichtig

  /** Advies voor een geopend product. Geeft {dagen, wat, bron, algemeen} of null (openen maakt niet uit, bv. pasta).
      plek = waar het geopende product staat (bij openen hoort bederfelijk spul in de koelkast). */
  function naOpenen(naam, plek, sub) {
    const n = ' ' + N(naam) + ' ';
    if (plek === 'vriezer') return null;
    for (const [re, dagen, wat] of BEWAAR) if (re.test(n)) return { dagen, wat, bron: 'Bewaarwijzer Voedingscentrum', algemeen: false };
    if (plek === 'koelkast') return { dagen: ALGEMEEN, wat: 'gekoeld product', bron: 'algemeen voorzichtig advies', algemeen: true };
    return null;   // houdbaar (kast, drank, overig): openen verkort de houdbaarheid niet wezenlijk
  }
  /** Moet dit na openen de koelkast in? (sauzen, potten, blik) */
  const naOpenenKoel = naam => /\b(saus|pesto|mayonaise|mayo|ketchup|mosterd|sambal|tomatenpuree|passata|kokosmelk|blik|pot|jam|appelmoes|augurken|olijven|kappertjes|currypasta|sap|jus)\b/.test(' ' + N(naam) + ' ');
  /** Te gebruiken tot (TGT, na de datum niet meer eten) of ten minste houdbaar tot (THT, kijk-ruik-proef)? */
  const isTgt = (naam, sub) => /\b(vlees|gehakt|kip|kipfilet|kippendij|vis|zalm|kabeljauw|pangasius|garnalen|filet americain|tartaar|ham|vleeswaren|rosbief|leverworst|boterhamworst|gerookte|mosselen|haring|makreel|shoarma|worst|speklap)\b/.test(' ' + N(naam) + ' ') || sub === 'vleesvis';

  // ---------------------------------------------------------------- dezelfde productgroep
  const GROEPEN = [
    ['witvis', 'pangasius', 'pangasiusfilet', 'kabeljauw', 'kabeljauwfilet', 'koolvis', 'koolvisfilet', 'tilapia', 'schol', 'heek', 'wijting', 'schelvis', 'visfilet', 'witte vis'],
    ['gehakt', 'rundergehakt', 'half om half gehakt', 'half om half', 'varkensgehakt', 'mager rundergehakt'],
    ['paprika', 'puntpaprika', 'rode paprika', 'gele paprika', 'groene paprika', 'oranje paprika', 'paprikamix'],
    ['koriander', 'verse koriander', 'korianderblaadjes', 'verse korianderblaadjes'],
    ['peterselie', 'verse peterselie', 'platte peterselie', 'krulpeterselie'],
    ['roomkaas', 'zuivelspread', 'philadelphia', 'smeerkaas', 'verse roomkaas'],
    ['tomaat', 'tomaten', 'trostomaten', 'romatomaten', 'vleestomaten', 'cherrytomaten', 'snoeptomaten', 'kerstomaten'],
    ['spekjes', 'spekblokjes', 'spekreepjes', 'pancetta', 'guanciale', 'gerookte spekjes'],
    ['parmezaanse kaas', 'parmezaan', 'parmigiano', 'parmigiano reggiano', 'grana padano'],
    ['kookroom', 'koksroom', 'culinaire room', 'kookroom light'],
    ['creme fraiche', 'creme fraiche light'],
    ['kipfilet', 'kipfiletreepjes', 'kipreepjes', 'kipblokjes', 'kipfiletblokjes', 'kippenborst', 'kipfilet naturel'],
    ['kippendij', 'kippendijen', 'kipdij', 'kipdijfilet', 'kippendijfilet', 'dijfilet'],
    ['drumstick', 'drumsticks', 'kippenpoot', 'kippenpoten', 'kippenbouten'],
    ['spaghetti', 'spaghettini', 'linguine'],
    ['penne', 'macaroni', 'fusilli', 'farfalle', 'rigatoni', 'elleboogjes'],
    ['noedels', 'mie', 'mienestjes', 'mie nestjes', 'eiermie', 'wokmie', 'volkoren noedels', 'volkoren mie', 'mihoen'],
    ['rijst', 'witte rijst', 'basmatirijst', 'basmati', 'pandanrijst', 'jasmijnrijst', 'langkorrelige rijst'],
    ['aardappel', 'aardappelen', 'aardappels', 'kruimige aardappelen', 'vastkokende aardappelen', 'krieltjes'],
    ['ui', 'uien', 'gele ui', 'gele uien', 'rode ui', 'rode uien'],
    ['knoflook', 'knoflookteen', 'teentjes knoflook', 'knoflookteentjes'],
    ['bouillon', 'bouillonblokje', 'bouillonblokjes', 'bouillonpoeder', 'groentebouillon', 'kippenbouillon', 'runderbouillon'],
    ['sinaasappelsap', 'jus d orange', 'sinaasappel sap', 'verse jus'],
    ['bruiswater', 'spa rood', 'sodawater', 'spuitwater', 'club soda', 'mineraalwater bruisend'],
    ['wodka', 'vodka'],
    ['triple sec', 'cointreau', 'grand marnier'],
    ['witte rum', 'rum', 'lichte rum'],
    ['limoen', 'limoenen', 'limoensap'],
    ['citroen', 'citroenen', 'citroensap'],
    ['eieren', 'ei', 'scharreleieren', 'vrije uitloop eieren', 'biologische eieren'],
    ['melk', 'halfvolle melk', 'volle melk', 'magere melk'],
    ['boter', 'roomboter', 'ongezouten roomboter', 'gezouten roomboter'],
    ['champignons', 'kastanjechampignons', 'champignon', 'witte champignons'],
    ['broccoli', 'broccoliroosjes'],
    ['tonijn', 'tonijn in blik', 'tonijnstukken', 'tonijn op water', 'tonijn in olie'],
    ['kikkererwten', 'kikkererwten in blik'],
    ['tomatenblokjes', 'gepelde tomaten', 'tomaten in blik', 'tomatenblokjes in blik'],
    ['geraspte kaas', 'kaas', 'jonge kaas', 'belegen kaas', 'jong belegen kaas', 'goudse kaas', 'gouda'],
    ['zalm', 'zalmfilet', 'zalmmoot', 'zalmmoten'],
    ['garnalen', 'gamba s', 'gambas', 'grote garnalen', 'tijgergarnalen'],
    ['suiker', 'kristalsuiker', 'witte suiker', 'fijne kristalsuiker'],
    ['bloem', 'tarwebloem', 'patentbloem'],
    ['olijfolie', 'extra vierge olijfolie', 'olijfolie extra vierge'],
    ['tortilla', 'tortillas', 'wraps', 'wrap'],
    ['ijsblokjes', 'ijs blokjes'],
    ['cola', 'coca cola', 'pepsi'],
    ['tonic', 'tonic water', 'indian tonic'],
    ['ginger beer', 'gemberbier'],
    ['suikersiroop', 'simple syrup', 'rietsuikersiroop']
  ];

  // ---------------------------------------------------------------- vervangers in een recept
  // [gevraagd (een of meer namen), vervanger(s), 'gelijk' (gelijkwaardig) of 'aanpassen', tip]
  const VERVANGERS = [
    [['kippendij', 'kipdij'], ['drumstick', 'kippenpoot', 'kippenbouten'], 'aanpassen', 'Met bot duurt het langer: reken op 10–15 minuten extra en gaar tot het vlees bij het bot niet meer roze is.'],
    [['kippendij', 'kipdij'], ['kipfilet'], 'aanpassen', 'Kipfilet is magerder: korter bakken, anders wordt hij droog.'],
    [['kipfilet'], ['kippendij', 'kipdij'], 'gelijk', 'Kippendij is sappiger; een paar minuten langer bakken.'],
    [['kipfilet'], ['kalkoenfilet'], 'gelijk', 'Zelfde bereiding.'],
    [['drumstick', 'kippenpoot'], ['kippendij'], 'gelijk', 'Zonder bot: iets korter garen.'],
    [['slagroom'], ['kookroom'], 'aanpassen', 'Kookroom kun je niet opkloppen; in sauzen en soepen gaat het prima.'],
    [['kookroom'], ['slagroom'], 'gelijk', 'In sauzen goed te gebruiken, alleen iets romiger.'],
    [['kookroom', 'room'], ['creme fraiche'], 'gelijk', 'Geeft een iets frissere saus.'],
    [['creme fraiche'], ['zure room'], 'gelijk', 'Iets zuurder.'],
    [['creme fraiche', 'zure room'], ['griekse yoghurt', 'volle yoghurt'], 'aanpassen', 'Yoghurt niet laten koken: pas aan het eind en van het vuur erdoor, anders schift het.'],
    [['zure room'], ['creme fraiche'], 'gelijk', 'Iets romiger.'],
    [['spekjes', 'pancetta', 'spekblokjes'], ['bacon', 'ontbijtspek'], 'gelijk', 'In stukjes snijden en uitbakken.'],
    [['spekjes', 'pancetta', 'spekblokjes'], ['hamblokjes', 'ham', 'chorizo'], 'aanpassen', 'Minder vet en een andere smaak; kort meebakken.'],
    [['parmezaanse kaas', 'parmezaan'], ['pecorino'], 'gelijk', 'Iets zouter: wees zuinig met extra zout.'],
    [['parmezaanse kaas', 'parmezaan', 'pecorino'], ['oude kaas', 'belegen kaas'], 'aanpassen', 'Smaakt minder pittig en smelt anders.'],
    [['boter', 'roomboter'], ['margarine', 'bakboter', 'halvarine'], 'gelijk', 'Om in te bakken prima.'],
    [['boter', 'roomboter'], ['olijfolie', 'zonnebloemolie'], 'aanpassen', 'Om in te bakken prima; in deeg of saus verandert de smaak.'],
    [['ui', 'uien'], ['sjalot', 'sjalotten'], 'gelijk', 'Neem 2 sjalotten per ui.'],
    [['sjalot', 'sjalotten'], ['ui', 'rode ui'], 'gelijk', 'Neem ½ ui per 2 sjalotten.'],
    [['ui', 'uien'], ['prei', 'lente ui', 'bosui'], 'aanpassen', 'Mildere smaak.'],
    [['rundergehakt', 'gehakt'], ['kipgehakt', 'vegagehakt', 'vegetarisch gehakt'], 'aanpassen', 'Minder vet: een scheutje extra olie en wat meer kruiden.'],
    [['spaghetti', 'linguine'], ['tagliatelle', 'pasta', 'penne', 'fusilli', 'macaroni', 'farfalle', 'rigatoni'], 'gelijk', 'Kooktijd van de verpakking aanhouden.'],
    [['penne', 'macaroni', 'fusilli', 'farfalle'], ['spaghetti', 'pasta', 'rigatoni', 'tagliatelle', 'linguine'], 'gelijk', 'Kooktijd van de verpakking aanhouden.'],
    [['tagliatelle', 'pappardelle', 'fettuccine'], ['spaghetti', 'linguine', 'pasta', 'penne', 'fusilli', 'macaroni', 'farfalle', 'rigatoni'], 'gelijk', 'Andere pastavorm: kooktijd van de verpakking aanhouden.'],
    [['pasta'], ['spaghetti', 'penne', 'fusilli', 'macaroni', 'farfalle', 'rigatoni', 'tagliatelle', 'linguine'], 'gelijk', 'Elke pastasoort werkt; kooktijd van de verpakking aanhouden.'],
    [['noedels', 'mie', 'mienestjes', 'eiermie'], ['instant ramen', 'instant noedels', 'ramen', 'udon', 'rijstnoedels'], 'aanpassen', 'Kook alleen de noedels; het smaakzakje kun je weglaten of zuinig gebruiken.'],
    [['basmatirijst', 'rijst', 'pandanrijst'], ['zilvervliesrijst'], 'aanpassen', 'Zilvervliesrijst moet langer koken (± 25–30 min).'],
    [['rijst'], ['couscous', 'bulgur', 'quinoa'], 'aanpassen', 'Andere bereiding: kijk op de verpakking.'],
    [['citroensap', 'citroen'], ['limoen', 'limoensap'], 'gelijk', 'Iets frisser.'],
    [['limoensap', 'limoen'], ['citroen', 'citroensap'], 'gelijk', 'Iets minder fris.'],
    [['tomatenblokjes', 'gepelde tomaten'], ['passata', 'tomatensaus'], 'gelijk', 'Gladder resultaat.'],
    [['passata'], ['tomatenblokjes', 'gepelde tomaten'], 'gelijk', 'Even pureren of laten inkoken voor een gladde saus.'],
    [['verse tomaten', 'tomaat', 'tomaten'], ['tomatenblokjes', 'gepelde tomaten'], 'aanpassen', 'Voor sauzen en stoofpotten prima, niet voor salades.'],
    [['witte wijn'], ['bouillon'], 'aanpassen', 'Met een scheutje azijn of citroensap erbij voor het zuurtje.'],
    [['karnemelk'], ['melk'], 'aanpassen', 'Met 1 eetlepel citroensap per 250 ml, 10 minuten laten staan.'],
    [['mozzarella'], ['geraspte kaas', 'kaas'], 'aanpassen', 'Smelt anders en smaakt sterker.'],
    [['broccoli'], ['bloemkool', 'sperziebonen', 'courgette'], 'aanpassen', 'Andere groente: kooktijd aanpassen.'],
    [['bloemkool'], ['broccoli'], 'aanpassen', 'Broccoli is sneller gaar.'],
    [['spinazie'], ['andijvie', 'boerenkool', 'snijbiet'], 'aanpassen', 'Iets langer laten slinken.'],
    [['courgette'], ['aubergine', 'paprika'], 'aanpassen', 'Andere groente, zelfde bereiding.'],
    [['champignons'], ['oesterzwammen', 'shiitake', 'paddenstoelen'], 'gelijk', 'Zelfde bereiding.'],
    [['zalm', 'zalmfilet'], ['makreel', 'forel'], 'aanpassen', 'Andere vette vis: kortere bereidingstijd.'],
    [['witvis', 'kabeljauw', 'pangasius', 'koolvis'], ['zalm'], 'aanpassen', 'Vettere vis met meer smaak; iets langer garen.'],
    [['tonijn'], ['makreel in blik', 'zalm uit blik'], 'aanpassen', 'Andere smaak.'],
    [['kikkererwten'], ['witte bonen', 'kidneybonen', 'linzen'], 'aanpassen', 'Andere peulvrucht, zelfde idee.'],
    [['kidneybonen'], ['bruine bonen', 'zwarte bonen'], 'gelijk', 'Zelfde bereiding.'],
    [['basilicum', 'peterselie', 'koriander', 'dille', 'tijm', 'oregano', 'rozemarijn'], ['gedroogde kruiden', 'italiaanse kruiden', 'provencaalse kruiden'], 'aanpassen', 'Gedroogd is sterker: gebruik ongeveer een derde van de hoeveelheid.'],
    [['verse gember', 'gember'], ['gemberpoeder'], 'aanpassen', 'Neem ¼ theelepel poeder per cm verse gember.'],
    [['knoflook'], ['knoflookpoeder'], 'aanpassen', 'Neem ⅛ theelepel poeder per teentje.'],
    [['suiker', 'kristalsuiker'], ['rietsuiker', 'basterdsuiker', 'honing'], 'aanpassen', 'Honing is zoeter en vloeibaar: iets minder nemen.'],
    [['zelfrijzend bakmeel'], ['bloem'], 'aanpassen', 'Met 1 theelepel bakpoeder per 100 g bloem.'],
    [['parmezaanse kaas'], ['geraspte kaas'], 'aanpassen', 'Minder pittig.'],
    [['tortilla', 'wraps'], ['pita', 'naan'], 'aanpassen', 'Ander soort brood, zelfde vulling.'],
    // drank (cocktails)
    [['wodka', 'vodka'], ['gin'], 'aanpassen', 'Gin heeft meer kruidensmaak.'],
    [['gin'], ['wodka', 'vodka'], 'aanpassen', 'Neutraler: minder kruidig.'],
    [['witte rum'], ['bruine rum'], 'aanpassen', 'Voller en zoeter van smaak.'],
    [['bruine rum'], ['witte rum'], 'aanpassen', 'Lichter van smaak.'],
    [['tequila'], ['mezcal'], 'aanpassen', 'Rokeriger.'],
    [['whisky', 'bourbon'], ['whiskey', 'bourbon', 'whisky'], 'gelijk', 'Ander karakter, zelfde idee.'],
    [['bruiswater', 'sodawater'], ['tonic', 'sprite', '7up'], 'aanpassen', 'Zoeter: minder suikersiroop.'],
    [['ginger beer'], ['ginger ale'], 'aanpassen', 'Minder pittig.'],
    [['suikersiroop'], ['suiker'], 'aanpassen', 'Los 1 deel suiker op in 1 deel heet water.'],
    [['prosecco'], ['cava', 'champagne', 'cremant'], 'gelijk', 'Elke droge mousserende wijn werkt.'],
    [['sinaasappelsap'], ['mandarijnsap', 'verse sinaasappels'], 'gelijk', 'Zelf persen kan ook.'],
    [['cranberrysap'], ['granaatappelsap', 'rode bessensap'], 'aanpassen', 'Andere smaak, zelfde kleur.']
  ];

  // ---------------------------------------------------------------- soorten (december 2026, idee uit de feedback)
  // Producten van dezelfde soort kunnen elkaar in een recept vervangen als er niets beters is: geen chinese kool, wel
  // rode kool → "Zelfde soort: kool". Het eerste dat past, wint (dus ramen is noedels, ook "Instant ramen kip").
  // Het huishouden kan de soort per product aanpassen; dat onthoudt de app (inst.soorten) en gebruikt het ook in recepten.
  // [id, naam, emoji, woorden]
  const SOORTEN = [
    ['noedels', 'Noedels en mie', '🍜', ['noedels', 'noodles', 'mie', 'mienestjes', 'mie nestjes', 'eiermie', 'wokmie', 'ramen', 'instant ramen', 'instant noedels', 'udon', 'soba', 'rijstnoedels', 'mihoen', 'glasnoedels', 'volkoren noedels', 'volkoren mie']],
    ['pasta', 'Pasta', '🍝', ['pasta', 'spaghetti', 'spaghettini', 'macaroni', 'penne', 'fusilli', 'farfalle', 'rigatoni', 'tagliatelle', 'linguine', 'pappardelle', 'fettuccine', 'orzo', 'elleboogjes', 'conchiglie', 'volkoren pasta', 'volkoren spaghetti']],
    ['rijst', 'Rijst', '🍚', ['rijst', 'witte rijst', 'basmati', 'basmatirijst', 'pandanrijst', 'jasmijnrijst', 'zilvervliesrijst', 'risottorijst', 'sushirijst', 'langkorrelige rijst']],
    ['granen', 'Couscous en granen', '🌾', ['couscous', 'parelcouscous', 'bulgur', 'quinoa']],
    ['kool', 'Kool', '🥬', ['kool', 'rode kool', 'rodekool', 'witte kool', 'wittekool', 'chinese kool', 'spitskool', 'puntkool', 'savooiekool', 'savooie kool', 'groene kool']],
    ['zoeteaardappel', 'Zoete aardappel', '🍠', ['zoete aardappel', 'zoete aardappelen', 'zoete aardappels', 'bataat']],
    ['aardappel', 'Aardappelen', '🥔', ['aardappel', 'aardappelen', 'aardappels', 'krieltjes', 'kruimige aardappelen', 'vastkokende aardappelen']],
    ['ui', 'Ui', '🧅', ['ui', 'uien', 'rode ui', 'rode uien', 'gele ui', 'gele uien', 'sjalot', 'sjalotten']],
    ['kip', 'Kip', '🍗', ['kip', 'kipfilet', 'kippendij', 'kippendijen', 'kipdij', 'kipdijfilet', 'kippendijfilet', 'drumstick', 'drumsticks', 'kippenpoot', 'kippenbouten', 'kipreepjes', 'kipblokjes', 'kipgehakt', 'kalkoenfilet', 'kalkoen']],
    ['gehakt', 'Gehakt', '🥩', ['gehakt', 'rundergehakt', 'half om half gehakt', 'varkensgehakt', 'vegagehakt', 'vegetarisch gehakt']],
    ['spek', 'Spek', '🥓', ['spekjes', 'spekblokjes', 'spekreepjes', 'bacon', 'ontbijtspek', 'pancetta', 'guanciale']],
    ['witvis', 'Witte vis', '🐟', ['witvis', 'witte vis', 'kabeljauw', 'kabeljauwfilet', 'pangasius', 'pangasiusfilet', 'koolvis', 'koolvisfilet', 'tilapia', 'schol', 'heek', 'wijting', 'schelvis', 'visfilet']],
    ['vettevis', 'Vette vis', '🐟', ['zalm', 'zalmfilet', 'zalmmoot', 'makreel', 'forel', 'haring', 'sardines']],
    ['hardekaas', 'Harde kaas', '🧀', ['kaas', 'geraspte kaas', 'jonge kaas', 'belegen kaas', 'oude kaas', 'gouda', 'goudse kaas', 'parmezaan', 'parmezaanse kaas', 'pecorino', 'grana padano', 'emmentaler', 'gruyere', 'cheddar']],
    ['room', 'Room', '🥛', ['room', 'slagroom', 'kookroom', 'koksroom', 'creme fraiche', 'zure room']],
    ['yoghurt', 'Yoghurt en kwark', '🥣', ['yoghurt', 'griekse yoghurt', 'volle yoghurt', 'magere yoghurt', 'kwark', 'skyr']],
    ['tomaatblik', 'Tomaten uit blik', '🥫', ['tomatenblokjes', 'gepelde tomaten', 'tomaten in blik', 'passata', 'tomatensaus']],
    ['tomaat', 'Tomaat', '🍅', ['tomaat', 'tomaten', 'trostomaten', 'romatomaten', 'vleestomaten', 'cherrytomaten', 'snoeptomaten', 'kerstomaten']],
    ['paprika', 'Paprika', '🫑', ['paprika', 'puntpaprika', 'rode paprika', 'gele paprika', 'groene paprika', 'oranje paprika']],
    ['sla', 'Sla', '🥗', ['sla', 'ijsbergsla', 'rucola', 'veldsla', 'kropsla', 'romaine', 'eikenbladsla', 'little gem', 'slamix', 'babyleaf']],
    ['bonen', 'Bonen en peulvruchten', '🫘', ['kidneybonen', 'bruine bonen', 'witte bonen', 'zwarte bonen', 'borlotti', 'kikkererwten', 'linzen', 'rode linzen']],
    ['champignon', 'Paddenstoelen', '🍄', ['champignons', 'champignon', 'kastanjechampignons', 'paddenstoelen', 'oesterzwammen', 'shiitake']],
    ['pesto', 'Pesto', '🌿', ['pesto', 'groene pesto', 'rode pesto', 'basilicumpesto']],
    ['wrap', 'Wraps en platbrood', '🫓', ['wrap', 'wraps', 'tortilla', 'tortillas', 'pita', 'pitabroodjes', 'naan']],
    ['currypasta', 'Currypasta', '🍛', ['currypasta', 'rode currypasta', 'groene currypasta', 'gele currypasta']]
  ].map(([id, naam, emoji, woorden]) => ({ id, naam, emoji, woorden, re: new RegExp('(^| )(' + woorden.map(w => w.replace(/ /g, '\\s+')).join('|') + ')( |$)') }));
  const SOORT = Object.fromEntries(SOORTEN.map(x => [x.id, x]));

  // ---------------------------------------------------------------- cocktails
  // [naam, emoji, [ingrediënten], bereiding]. Basis (ijs) telt niet mee. 'garnering' = optioneel.
  const COCKTAILS = [
    ['Screwdriver', '🍊', ['wodka', 'sinaasappelsap'], 'Glas vol ijs, 5 cl wodka, aanvullen met sinaasappelsap, roeren.'],
    ['Vodka soda', '🫧', ['wodka', 'bruiswater', 'limoen'], 'Glas vol ijs, 5 cl wodka, aanvullen met bruiswater, partje limoen erin.'],
    ['Harvey Wallbanger', '🍊', ['wodka', 'sinaasappelsap', 'galliano'], 'Wodka en sap op ijs, Galliano er voorzichtig bovenop.'],
    ['Moscow mule', '🫚', ['wodka', 'ginger beer', 'limoen'], 'Koperen beker of glas vol ijs, 5 cl wodka, 1,5 cl limoensap, aanvullen met ginger beer.'],
    ['Cosmopolitan', '🍸', ['wodka', 'triple sec', 'cranberrysap', 'limoen'], '4 cl wodka, 1,5 cl triple sec, 3 cl cranberrysap, 1,5 cl limoensap; shaken met ijs, afschenken in een coupe.'],
    ['Sea breeze', '🌊', ['wodka', 'cranberrysap', 'grapefruitsap'], 'Op ijs: 4 cl wodka, 12 cl cranberrysap, 3 cl grapefruitsap.'],
    ['Bloody Mary', '🍅', ['wodka', 'tomatensap', 'citroen', 'worcestershire', 'tabasco'], '5 cl wodka, 10 cl tomatensap, 1,5 cl citroensap, scheutje worcestershire en tabasco, peper en zout; roeren op ijs.'],
    ['Espresso martini', '☕', ['wodka', 'koffielikeur', 'espresso'], '5 cl wodka, 3 cl koffielikeur, 3 cl verse espresso; hard shaken met ijs.'],
    ['White Russian', '🥛', ['wodka', 'koffielikeur', 'slagroom'], 'Op ijs: 5 cl wodka, 2 cl koffielikeur, een laagje room erop.'],
    ['Gin-tonic', '🍸', ['gin', 'tonic', 'limoen'], 'Glas vol ijs, 5 cl gin, aanvullen met tonic, partje limoen of komkommer.'],
    ['Tom Collins', '🍋', ['gin', 'citroen', 'suikersiroop', 'bruiswater'], '5 cl gin, 2,5 cl citroensap, 1,5 cl suikersiroop; op ijs, aanvullen met bruiswater.'],
    ['Negroni', '🔴', ['gin', 'campari', 'rode vermouth'], 'Gelijke delen (3 cl) gin, campari en rode vermouth; roeren op ijs, sinaasappelschil.'],
    ['Gimlet', '🍈', ['gin', 'limoen', 'suikersiroop'], '6 cl gin, 2 cl limoensap, 1,5 cl suikersiroop; shaken met ijs.'],
    ['French 75', '🥂', ['gin', 'citroen', 'suikersiroop', 'prosecco'], '3 cl gin, 1,5 cl citroensap, 1 cl suikersiroop shaken; afschenken en aanvullen met bubbels.'],
    ['Mojito', '🌿', ['witte rum', 'limoen', 'munt', 'suiker', 'bruiswater'], 'Munt, ½ limoen en 2 tl suiker kneuzen, 5 cl witte rum, crushed ijs, aanvullen met bruiswater.'],
    ['Daiquiri', '🍹', ['witte rum', 'limoen', 'suikersiroop'], '6 cl witte rum, 2,5 cl limoensap, 1,5 cl suikersiroop; shaken met ijs.'],
    ['Cuba libre', '🥤', ['rum', 'cola', 'limoen'], 'Glas vol ijs, 5 cl rum, aanvullen met cola, partje limoen.'],
    ['Dark ’n stormy', '⛈️', ['bruine rum', 'ginger beer', 'limoen'], 'Glas vol ijs, ginger beer, 5 cl bruine rum erbovenop, partje limoen.'],
    ['Piña colada', '🍍', ['witte rum', 'kokosmelk', 'ananassap'], '5 cl rum, 3 cl kokosmelk (of kokoscrème), 9 cl ananassap; blenden met ijs.'],
    ['Margarita', '🧂', ['tequila', 'triple sec', 'limoen'], '5 cl tequila, 2 cl triple sec, 2,5 cl limoensap; shaken met ijs, rand met zout.'],
    ['Paloma', '🩷', ['tequila', 'grapefruitsap', 'limoen', 'bruiswater'], '5 cl tequila, 1,5 cl limoensap, 6 cl grapefruitsap op ijs, aanvullen met bruiswater.'],
    ['Tequila sunrise', '🌅', ['tequila', 'sinaasappelsap', 'grenadine'], 'Op ijs: 5 cl tequila, 10 cl sinaasappelsap, 1,5 cl grenadine erin laten zakken.'],
    ['Whisky sour', '🥃', ['whisky', 'citroen', 'suikersiroop'], '5 cl whisky, 2,5 cl citroensap, 2 cl suikersiroop (eiwit mag); shaken met ijs.'],
    ['Old fashioned', '🥃', ['whisky', 'suiker', 'angostura'], 'Suikerklontje met 2 scheutjes angostura en een beetje water oplossen, 6 cl whisky, groot ijsblok, sinaasappelschil.'],
    ['Whisky cola', '🥤', ['whisky', 'cola'], 'Glas vol ijs, 5 cl whisky, aanvullen met cola.'],
    ['Aperol spritz', '🍊', ['aperol', 'prosecco', 'bruiswater'], 'Glas vol ijs: 3 delen prosecco, 2 delen aperol, scheutje bruiswater, schijfje sinaasappel.'],
    ['Campari spritz', '🔴', ['campari', 'prosecco', 'bruiswater'], 'Glas vol ijs: 3 delen prosecco, 2 delen campari, scheutje bruiswater.'],
    ['Hugo', '🌸', ['prosecco', 'vlierbloesemsiroop', 'bruiswater', 'munt', 'limoen'], 'Glas met ijs, 2 cl vlierbloesemsiroop, munt en limoen, 10 cl prosecco, scheutje bruiswater.'],
    ['Mimosa', '🥂', ['prosecco', 'sinaasappelsap'], 'Half sinaasappelsap, half bubbels.'],
    ['Kir royal', '🍇', ['prosecco', 'cassislikeur'], '1 cl crème de cassis, aanvullen met bubbels.'],
    ['Sangria', '🍷', ['rode wijn', 'sinaasappelsap', 'sinaasappel', 'suiker', 'bruiswater'], 'Rode wijn met sap, stukjes fruit en een beetje suiker een uur laten trekken; op ijs met een scheut bruiswater.'],
    ['Amaretto sour', '🍑', ['amaretto', 'citroen', 'suikersiroop'], '5 cl amaretto, 2,5 cl citroensap, 1 cl suikersiroop; shaken met ijs.'],
    ['Licor 43 milk', '🥛', ['licor 43', 'melk'], 'Op ijs: 4 cl Licor 43, aanvullen met koude melk.'],
    ['Baileys op ijs', '🧋', ['baileys'], 'Gewoon op ijs, eventueel met een scheutje koffie.'],
    // alcoholvrij
    ['Virgin mojito', '🌿', ['limoen', 'munt', 'suiker', 'bruiswater'], 'Munt, ½ limoen en 2 tl suiker kneuzen, crushed ijs, aanvullen met bruiswater.'],
    ['Shirley Temple', '🍒', ['ginger ale', 'grenadine'], 'Glas met ijs, ginger ale (of sprite), 1,5 cl grenadine.'],
    ['Nojito-tonic', '🍸', ['tonic', 'limoen', 'komkommer'], 'Glas vol ijs, tonic, limoen en plakjes komkommer: gin-tonic zonder gin.'],
    ['Sunrise zonder alcohol', '🌅', ['sinaasappelsap', 'grenadine', 'bruiswater'], 'Op ijs: sinaasappelsap, scheut bruiswater, grenadine erin laten zakken.']
  ].map(([naam, emoji, ingr, bereiding]) => ({ naam, emoji, ingr, bereiding, alcoholvrij: !ingr.some(x => /wodka|gin|rum|tequila|whisky|aperol|campari|prosecco|wijn|amaretto|licor|baileys|likeur|triple|vermouth|galliano|cassis/.test(x)) }));

  // Woorden die de app kent (voor "Bedoel je …?" bij het invoeren).
  const WOORDEN = [...new Set([...SOORTEN.flatMap(x => x.woorden), ...GROEPEN.flat(), ...VERVANGERS.flatMap(v => v[0].concat(v[1]))].map(N).join(' ').split(' ').filter(w => w.length >= 4))];

  const api = { N, HOOFD, SUBS, SUB, subVoor, BEWAAR, naOpenen, naOpenenKoel, isTgt, GROEPEN, VERVANGERS, COCKTAILS, SOORTEN, SOORT, WOORDEN };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VoorraadKennis = api;
})(typeof window !== 'undefined' ? window : this);
