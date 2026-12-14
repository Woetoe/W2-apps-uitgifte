/* Smaakmatrix — de gegevens (eigen samenstelling uit algemene keukenkennis, geen tekst uit boeken).
   Per ingrediënt: [id, naam, emoji, groep, smaak, aroma, ook-bekend-als]
   smaak: z zoet, u zuur, o zout, b bitter, m umami, v vet, h heet/pikant, met sterkte 1-3 (bv. 'z2u1').
   aroma (geurfamilies): ci citrus, gr groen/fris, fr fruitig, bl bloemig, aa aards, no nootachtig, ge geroosterd,
     ro romig/boterig, wa warme specerij, sc scherp, an anijs, mu munt/koel, zw look/ui/kool, um hartig, rk rokerig,
     ka karamel, ze zilt/zee, hz hars (rozemarijn, den).
   KLASSIEK: combinaties die keukens al lang samen gebruiken. BOTST: wat je beter niet combineert. */
(function (root) {
  'use strict';
  const GROEPEN = { groente: 'Groente', fruit: 'Fruit', vlees: 'Vlees', vis: 'Vis en zeevruchten', zuivel: 'Zuivel en ei', kruid: 'Verse kruiden', specerij: 'Specerijen', noot: 'Noten en zaden', graan: 'Granen en peulvruchten', overig: 'Voorraadkast' };
  const ING = [
    // groente
    ['tomaat', 'Tomaat', '🍅', 'groente', 'z1u2m2', 'gr fr um', 'tomaten,cherrytomaat,tomatenpuree,passata'],
    ['ui', 'Ui', '🧅', 'groente', 'z1h1', 'zw ka', 'uien,sjalot,rode ui'],
    ['knoflook', 'Knoflook', '🧄', 'groente', 'h2m1', 'zw sc', ''],
    ['wortel', 'Wortel', '🥕', 'groente', 'z2', 'aa gr', 'wortels,winterpeen,peen'],
    ['aardappel', 'Aardappel', '🥔', 'groente', 'z1', 'aa no', 'aardappelen,krieltjes'],
    ['paprika', 'Paprika', '🫑', 'groente', 'z2', 'gr fr', 'paprika\'s'],
    ['courgette', 'Courgette', '🥒', 'groente', 'z1', 'gr', ''],
    ['aubergine', 'Aubergine', '🍆', 'groente', 'b1', 'aa rk', ''],
    ['champignon', 'Champignon', '🍄', 'groente', 'm2', 'aa um', 'champignons,paddenstoelen,kastanjechampignon'],
    ['spinazie', 'Spinazie', '🥬', 'groente', 'b1m1', 'gr aa', ''],
    ['broccoli', 'Broccoli', '🥦', 'groente', 'b1', 'gr zw', ''],
    ['bloemkool', 'Bloemkool', '🥦', 'groente', 'z1', 'zw no', ''],
    ['spruitjes', 'Spruitjes', '🥬', 'groente', 'b2', 'zw no', 'spruiten'],
    ['prei', 'Prei', '🥬', 'groente', 'z1', 'zw gr', ''],
    ['biet', 'Rode biet', '🟣', 'groente', 'z2', 'aa', 'bieten,rode bieten'],
    ['pompoen', 'Pompoen', '🎃', 'groente', 'z2', 'no aa ka', 'flespompoen,butternut'],
    ['zoeteaardappel', 'Zoete aardappel', '🍠', 'groente', 'z3', 'ka aa', 'bataat'],
    ['maïs', 'Maïs', '🌽', 'groente', 'z2', 'ro ge', 'mais'],
    ['erwt', 'Doperwten', '🟢', 'groente', 'z2', 'gr', 'erwten,doperwtjes'],
    ['sperzieboon', 'Sperziebonen', '🫛', 'groente', '', 'gr', 'boontjes,sperziebonen'],
    ['asperge', 'Asperge', '🌱', 'groente', 'b1', 'gr zw', 'asperges'],
    ['venkel', 'Venkel', '🌿', 'groente', 'z1', 'an gr', ''],
    ['selderij', 'Bleekselderij', '🥬', 'groente', 'o1', 'gr', 'selderij,selder'],
    ['komkommer', 'Komkommer', '🥒', 'groente', '', 'gr mu', ''],
    ['avocado', 'Avocado', '🥑', 'groente', 'v3', 'gr ro no', ''],
    ['sla', 'Sla', '🥗', 'groente', 'b1', 'gr', 'rucola,ijsbergsla,veldsla'],
    ['rodekool', 'Rode kool', '🟣', 'groente', 'z1', 'zw', ''],
    ['zuurkool', 'Zuurkool', '🥬', 'groente', 'u3o1', 'zw', ''],
    ['chili', 'Rode peper', '🌶️', 'groente', 'h3', 'fr sc gr', 'chilipeper,peper rood,jalapeño,sambal'],
    ['gember', 'Gember', '🫚', 'groente', 'h2', 'ci sc wa', ''],
    ['olijf', 'Olijf', '🫒', 'groente', 'o3b1v2', 'fr gr', 'olijven'],
    ['kappertjes', 'Kappertjes', '🟢', 'groente', 'o2u2', 'gr bl', ''],
    // fruit
    ['citroen', 'Citroen', '🍋', 'fruit', 'u3', 'ci bl', 'citroenen,citroensap'],
    ['limoen', 'Limoen', '🍋', 'fruit', 'u3', 'ci gr', 'limoenen,limoensap'],
    ['sinaasappel', 'Sinaasappel', '🍊', 'fruit', 'z2u2', 'ci fr bl', 'sinaasappels,jus d\'orange'],
    ['appel', 'Appel', '🍎', 'fruit', 'z2u1', 'fr gr', 'appels'],
    ['peer', 'Peer', '🍐', 'fruit', 'z2', 'fr bl', 'peren'],
    ['banaan', 'Banaan', '🍌', 'fruit', 'z3', 'fr ro', 'bananen'],
    ['aardbei', 'Aardbei', '🍓', 'fruit', 'z2u1', 'fr bl gr', 'aardbeien'],
    ['framboos', 'Framboos', '🫐', 'fruit', 'z2u2', 'fr bl', 'frambozen'],
    ['blauwebes', 'Blauwe bes', '🫐', 'fruit', 'z2u1', 'fr bl', 'blauwe bessen,bosbessen'],
    ['mango', 'Mango', '🥭', 'fruit', 'z3u1', 'fr bl hz', ''],
    ['ananas', 'Ananas', '🍍', 'fruit', 'z2u2', 'fr ka', ''],
    ['kokos', 'Kokos', '🥥', 'fruit', 'z1v3', 'no ro', 'kokosmelk,kokosnoot'],
    ['vijg', 'Vijg', '🟤', 'fruit', 'z3', 'fr ka no', 'vijgen'],
    ['druif', 'Druif', '🍇', 'fruit', 'z2u1', 'fr bl', 'druiven,rozijnen'],
    ['granaatappel', 'Granaatappel', '🔴', 'fruit', 'z1u2', 'fr', ''],
    ['perzik', 'Perzik', '🍑', 'fruit', 'z2u1', 'fr bl', 'perziken,nectarine,abrikoos'],
    ['kers', 'Kers', '🍒', 'fruit', 'z2u1', 'fr no', 'kersen'],
    ['watermeloen', 'Watermeloen', '🍉', 'fruit', 'z2', 'fr gr', 'meloen'],
    ['dadel', 'Dadel', '🟤', 'fruit', 'z3', 'ka fr', 'dadels'],
    // vlees
    ['kip', 'Kip', '🍗', 'vlees', 'm1', 'um ro', 'kipfilet,kippendij,kippenpoot'],
    ['rund', 'Rundvlees', '🥩', 'vlees', 'm3v2', 'um ge', 'biefstuk,gehakt,rundergehakt,riblap'],
    ['varken', 'Varkensvlees', '🥓', 'vlees', 'm2v2', 'um', 'varkenshaas,karbonade,speklap'],
    ['spek', 'Spek', '🥓', 'vlees', 'o3v3m2', 'rk um', 'bacon,spekjes,pancetta'],
    ['lam', 'Lamsvlees', '🍖', 'vlees', 'm2v2', 'um aa', 'lamsrack,lamskotelet'],
    ['eend', 'Eend', '🦆', 'vlees', 'm2v3', 'um ge', 'eendenborst'],
    ['ham', 'Ham', '🍖', 'vlees', 'o2m2', 'um rk', 'prosciutto,serranoham,parmaham'],
    ['worst', 'Rookworst', '🌭', 'vlees', 'o2v2m2', 'rk wa', 'chorizo,worst,salami'],
    // vis
    ['zalm', 'Zalm', '🐟', 'vis', 'v2m1', 'ze ro', ''],
    ['kabeljauw', 'Witte vis', '🐟', 'vis', 'm1', 'ze', 'kabeljauw,koolvis,pangasius,tilapia'],
    ['tonijn', 'Tonijn', '🐟', 'vis', 'm2', 'ze um', ''],
    ['garnaal', 'Garnalen', '🦐', 'vis', 'z1m2', 'ze', 'scampi,gamba'],
    ['mosselen', 'Mosselen', '🦪', 'vis', 'o1m2', 'ze', ''],
    ['ansjovis', 'Ansjovis', '🐟', 'vis', 'o3m3', 'ze um', ''],
    ['makreel', 'Makreel', '🐟', 'vis', 'v2m2', 'ze rk', 'haring,sardines'],
    // zuivel en ei
    ['ei', 'Ei', '🥚', 'zuivel', 'm1v1', 'ro zw', 'eieren'],
    ['boter', 'Boter', '🧈', 'zuivel', 'v3', 'ro no', 'roomboter'],
    ['room', 'Room', '🥛', 'zuivel', 'v3z1', 'ro', 'slagroom,kookroom,crème fraîche,creme fraiche'],
    ['yoghurt', 'Yoghurt', '🥛', 'zuivel', 'u2v1', 'ro gr', 'griekse yoghurt,kwark'],
    ['parmezaan', 'Parmezaan', '🧀', 'zuivel', 'o2m3v2', 'no um fr', 'parmigiano,grana padano'],
    ['geitenkaas', 'Geitenkaas', '🧀', 'zuivel', 'u2o1v2', 'ro aa', ''],
    ['feta', 'Feta', '🧀', 'zuivel', 'o3u1v2', 'ro', ''],
    ['mozzarella', 'Mozzarella', '🧀', 'zuivel', 'v2', 'ro', 'burrata'],
    ['blauwekaas', 'Blauwe kaas', '🧀', 'zuivel', 'o3v3m2', 'aa um', 'gorgonzola,roquefort'],
    ['goudse', 'Belegen kaas', '🧀', 'zuivel', 'o2v2m2', 'no ro', 'kaas,cheddar,gruyère,gouda'],
    // kruiden
    ['basilicum', 'Basilicum', '🌿', 'kruid', '', 'gr an bl', ''],
    ['peterselie', 'Peterselie', '🌿', 'kruid', 'b1', 'gr', ''],
    ['koriander', 'Koriander (blad)', '🌿', 'kruid', '', 'gr ci', 'koriander'],
    ['munt', 'Munt', '🌿', 'kruid', '', 'mu gr', ''],
    ['dille', 'Dille', '🌿', 'kruid', '', 'gr an', ''],
    ['rozemarijn', 'Rozemarijn', '🌿', 'kruid', 'b1', 'hz gr', ''],
    ['tijm', 'Tijm', '🌿', 'kruid', '', 'hz gr aa', ''],
    ['salie', 'Salie', '🌿', 'kruid', 'b1', 'hz aa', ''],
    ['bieslook', 'Bieslook', '🌿', 'kruid', '', 'zw gr', ''],
    ['dragon', 'Dragon', '🌿', 'kruid', '', 'an gr', ''],
    ['oregano', 'Oregano', '🌿', 'kruid', 'b1', 'hz aa', ''],
    // specerijen
    ['zwartepeper', 'Zwarte peper', '⚫', 'specerij', 'h1', 'sc hz', 'peper'],
    ['kaneel', 'Kaneel', '🟤', 'specerij', 'z1', 'wa', ''],
    ['komijn', 'Komijn', '🟤', 'specerij', 'b1', 'wa aa', 'djinten'],
    ['paprikapoeder', 'Gerookte paprika', '🔴', 'specerij', 'z1', 'rk fr', 'paprikapoeder,pimentón'],
    ['kerrie', 'Kerrie', '🟡', 'specerij', 'h1', 'wa sc aa', 'kerriepoeder,currypoeder,garam masala'],
    ['nootmuskaat', 'Nootmuskaat', '🟤', 'specerij', '', 'wa no', ''],
    ['vanille', 'Vanille', '🟤', 'specerij', 'z1', 'bl ro ka', 'vanillesuiker'],
    ['steranijs', 'Steranijs', '⭐', 'specerij', 'z1', 'an wa', 'anijs'],
    ['kardemom', 'Kardemom', '🟢', 'specerij', '', 'ci wa mu', ''],
    ['kurkuma', 'Kurkuma', '🟡', 'specerij', 'b1', 'aa wa', 'geelwortel'],
    ['saffraan', 'Saffraan', '🟠', 'specerij', 'b1', 'bl aa', ''],
    ['mosterd', 'Mosterd', '🟡', 'specerij', 'h2u1', 'sc', ''],
    // noten en zaden
    ['walnoot', 'Walnoot', '🌰', 'noot', 'b1v2', 'no aa', 'walnoten'],
    ['amandel', 'Amandel', '🌰', 'noot', 'z1v2', 'no bl', 'amandelen'],
    ['hazelnoot', 'Hazelnoot', '🌰', 'noot', 'v2', 'no ge', 'hazelnoten'],
    ['pinda', 'Pinda', '🥜', 'noot', 'v2o1', 'no ge', 'pindakaas,pinda\'s,satésaus'],
    ['pijnboompit', 'Pijnboompitten', '🌰', 'noot', 'v2', 'no hz', ''],
    ['sesam', 'Sesam', '⚪', 'noot', 'v2', 'no ge', 'sesamolie,tahin'],
    ['pistache', 'Pistache', '🟢', 'noot', 'v2', 'no gr', 'pistachenoten'],
    // granen en peulvruchten
    ['rijst', 'Rijst', '🍚', 'graan', '', 'no', 'risottorijst,basmati,zilvervliesrijst'],
    ['pasta', 'Pasta', '🍝', 'graan', '', 'no', 'spaghetti,penne,macaroni,tagliatelle'],
    ['brood', 'Brood', '🍞', 'graan', '', 'ge no', 'stokbrood,toast'],
    ['linzen', 'Linzen', '🟤', 'graan', 'm1', 'aa', ''],
    ['kikkererwt', 'Kikkererwten', '🟡', 'graan', '', 'no aa', 'hummus'],
    ['witteboon', 'Witte bonen', '⚪', 'graan', '', 'ro aa', 'bonen,kidneybonen,zwarte bonen'],
    ['couscous', 'Couscous', '🟡', 'graan', '', 'no', 'bulgur,quinoa'],
    ['havermout', 'Havermout', '🌾', 'graan', 'z1', 'no ro', 'havervlokken'],
    // voorraadkast
    ['chocolade', 'Pure chocolade', '🍫', 'overig', 'b2z1v2', 'ge ka fr', 'chocolade,cacao'],
    ['honing', 'Honing', '🍯', 'overig', 'z3', 'bl ka', ''],
    ['ahornsiroop', 'Ahornsiroop', '🍁', 'overig', 'z3', 'ka hz', 'maple'],
    ['sojasaus', 'Sojasaus', '🟤', 'overig', 'o3m3', 'um ge', 'ketjap,soja'],
    ['vissaus', 'Vissaus', '🟤', 'overig', 'o3m3', 'ze um', ''],
    ['balsamico', 'Balsamico', '🟤', 'overig', 'z2u2', 'fr ka', 'balsamicoazijn'],
    ['azijn', 'Azijn', '⚪', 'overig', 'u3', 'fr', 'wijnazijn'],
    ['olijfolie', 'Olijfolie', '🫒', 'overig', 'v3b1', 'gr fr', ''],
    ['koffie', 'Koffie', '☕', 'overig', 'b3', 'ge ka aa', 'espresso'],
    ['rodewijn', 'Rode wijn', '🍷', 'overig', 'u1b1', 'fr aa', 'wijn'],
    ['bier', 'Bier', '🍺', 'overig', 'b2', 'ge gr', ''],
    ['suiker', 'Bruine suiker', '🟫', 'overig', 'z3', 'ka', 'suiker,basterdsuiker']
  ];
  // Klassiekers: [a, b]. Gebruik ids. Algemeen bekende combinaties uit de Europese, Aziatische en Midden-Oosterse keuken.
  const KLASSIEK = `tomaat-basilicum tomaat-mozzarella tomaat-knoflook tomaat-olijfolie tomaat-ui tomaat-oregano tomaat-parmezaan tomaat-pasta tomaat-aubergine tomaat-feta tomaat-olijf tomaat-kappertjes tomaat-ansjovis tomaat-paprika tomaat-chili tomaat-rund
  basilicum-mozzarella basilicum-pijnboompit basilicum-parmezaan basilicum-knoflook basilicum-aardbei basilicum-pasta
  ui-rund ui-boter ui-tijm ui-goudse ui-spek ui-worst ui-aardappel ui-knoflook ui-champignon ui-rodewijn
  knoflook-olijfolie knoflook-rozemarijn knoflook-lam knoflook-kip knoflook-champignon knoflook-garnaal knoflook-mosselen knoflook-spinazie knoflook-gember knoflook-chili knoflook-peterselie knoflook-boter knoflook-brood knoflook-sperzieboon
  wortel-gember wortel-sinaasappel wortel-komijn wortel-honing wortel-dille wortel-erwt wortel-ui wortel-kaneel
  aardappel-boter aardappel-rozemarijn aardappel-ui aardappel-spek aardappel-room aardappel-nootmuskaat aardappel-prei aardappel-ei aardappel-dille aardappel-goudse aardappel-zuurkool aardappel-worst aardappel-bieslook aardappel-kabeljauw
  paprika-ui paprika-knoflook paprika-feta paprika-worst paprika-kip
  courgette-tomaat courgette-munt courgette-feta courgette-citroen courgette-basilicum aubergine-yoghurt aubergine-sesam aubergine-komijn aubergine-knoflook aubergine-feta aubergine-munt
  champignon-tijm champignon-room champignon-boter champignon-peterselie champignon-rund champignon-kip champignon-ei champignon-rijst
  spinazie-ei spinazie-nootmuskaat spinazie-feta spinazie-room spinazie-geitenkaas spinazie-pijnboompit spinazie-zalm
  broccoli-knoflook broccoli-sesam broccoli-parmezaan broccoli-citroen broccoli-goudse broccoli-chili broccoli-ansjovis
  bloemkool-kerrie bloemkool-goudse bloemkool-nootmuskaat bloemkool-kurkuma bloemkool-boter bloemkool-amandel
  spruitjes-spek spruitjes-walnoot spruitjes-balsamico prei-aardappel prei-goudse prei-room prei-ei prei-boter
  biet-geitenkaas biet-walnoot biet-dille biet-sinaasappel biet-appel biet-feta
  pompoen-salie pompoen-nootmuskaat pompoen-kaneel pompoen-gember pompoen-feta pompoen-boter pompoen-kokos pompoen-pijnboompit pompoen-ahornsiroop
  zoeteaardappel-kaneel zoeteaardappel-limoen zoeteaardappel-chili zoeteaardappel-kokos zoeteaardappel-feta
  maïs-boter maïs-limoen maïs-chili maïs-koriander erwt-munt erwt-ham erwt-spek erwt-boter sperzieboon-amandel sperzieboon-spek
  asperge-ei asperge-ham asperge-boter asperge-citroen asperge-parmezaan asperge-dragon venkel-sinaasappel venkel-zalm venkel-citroen venkel-varken venkel-parmezaan selderij-appel selderij-walnoot
  komkommer-dille komkommer-yoghurt komkommer-munt komkommer-zalm komkommer-azijn avocado-limoen avocado-koriander avocado-tomaat avocado-chili avocado-ei avocado-garnaal avocado-brood
  sla-balsamico sla-parmezaan sla-peer sla-geitenkaas rodekool-appel rodekool-kaneel rodekool-azijn zuurkool-worst zuurkool-spek zuurkool-aardappel
  chili-limoen chili-koriander chili-gember chili-knoflook chili-chocolade chili-mango chili-pinda chili-kokos
  gember-sojasaus gember-limoen gember-sesam gember-honing gember-kip gember-zalm gember-kurkuma gember-knoflook
  olijf-feta olijf-sinaasappel olijf-rozemarijn olijf-ansjovis kappertjes-zalm kappertjes-citroen kappertjes-boter kappertjes-ansjovis
  citroen-kip citroen-zalm citroen-kabeljauw citroen-boter citroen-tijm citroen-rozemarijn citroen-peterselie citroen-garnaal citroen-yoghurt citroen-blauwebes citroen-framboos citroen-honing citroen-dille citroen-olijfolie
  limoen-koriander limoen-kokos limoen-vissaus limoen-garnaal limoen-mango limoen-munt limoen-chili
  sinaasappel-chocolade sinaasappel-eend sinaasappel-kaneel sinaasappel-dadel sinaasappel-steranijs sinaasappel-kardemom
  appel-kaneel appel-walnoot appel-varken appel-goudse appel-boter appel-vanille appel-druif appel-suiker appel-blauwekaas
  peer-blauwekaas peer-walnoot peer-chocolade peer-kaneel peer-vanille peer-rodewijn peer-gember
  banaan-chocolade banaan-kaneel banaan-pinda banaan-honing banaan-havermout banaan-vanille banaan-kokos
  aardbei-room aardbei-balsamico aardbei-chocolade aardbei-vanille aardbei-munt aardbei-zwartepeper
  framboos-chocolade framboos-room framboos-amandel framboos-vanille blauwebes-yoghurt blauwebes-havermout blauwebes-vanille blauwebes-citroen
  mango-limoen mango-kokos mango-chili mango-koriander mango-rijst ananas-ham ananas-kokos ananas-chili ananas-varken ananas-munt
  kokos-kerrie kokos-limoen kokos-gember kokos-kip kokos-garnaal kokos-rijst kokos-chocolade
  vijg-geitenkaas vijg-ham vijg-honing vijg-walnoot vijg-blauwekaas druif-goudse druif-blauwekaas granaatappel-lam granaatappel-munt granaatappel-yoghurt granaatappel-aubergine
  perzik-room perzik-vanille perzik-ham perzik-amandel kers-chocolade kers-amandel kers-eend kers-vanille watermeloen-feta watermeloen-munt watermeloen-limoen dadel-spek dadel-lam dadel-amandel dadel-geitenkaas
  kip-tijm kip-rozemarijn kip-dragon kip-kerrie kip-champignon kip-pinda kip-sojasaus kip-paprikapoeder kip-honing kip-rijst kip-mosterd kip-room
  rund-rodewijn rund-zwartepeper rund-mosterd rund-blauwekaas rund-rozemarijn rund-champignon rund-tijm rund-ui rund-bier rund-sojasaus rund-paprikapoeder rund-knoflook
  varken-appel varken-salie varken-mosterd varken-paprikapoeder varken-honing varken-sojasaus varken-zuurkool varken-venkel varken-ananas
  spek-ei spek-ahornsiroop spek-spruitjes spek-erwt spek-dadel ham-watermeloen ham-watermeloen ham-asperge ham-goudse ham-ananas ham-vijg ham-mosterd
  lam-rozemarijn lam-knoflook lam-munt lam-komijn lam-yoghurt lam-granaatappel lam-dadel lam-tijm eend-sinaasappel eend-kers eend-steranijs eend-honing eend-gember
  worst-zuurkool worst-mosterd worst-aardappel worst-paprika
  zalm-dille zalm-citroen zalm-sojasaus zalm-gember zalm-honing zalm-mosterd zalm-avocado zalm-komkommer zalm-kappertjes zalm-room zalm-spinazie
  kabeljauw-citroen kabeljauw-boter kabeljauw-peterselie kabeljauw-aardappel kabeljauw-spek kabeljauw-tomaat tonijn-sesam tonijn-sojasaus tonijn-olijf tonijn-ei tonijn-kappertjes tonijn-sperzieboon
  garnaal-knoflook garnaal-chili garnaal-limoen garnaal-kokos garnaal-avocado garnaal-citroen mosselen-knoflook mosselen-room mosselen-bier mosselen-peterselie mosselen-selderij mosselen-rodewijn
  ansjovis-tomaat ansjovis-broccoli ansjovis-ei ansjovis-olijf ansjovis-kappertjes makreel-biet makreel-mosterd makreel-citroen
  ei-bieslook ei-spek ei-goudse ei-parmezaan ei-spinazie ei-asperge ei-zalm ei-avocado
  boter-salie boter-citroen boter-knoflook room-vanille room-aardbei yoghurt-honing yoghurt-munt yoghurt-komkommer yoghurt-blauwebes yoghurt-walnoot
  parmezaan-pasta parmezaan-basilicum parmezaan-zwartepeper parmezaan-balsamico geitenkaas-honing geitenkaas-biet geitenkaas-tijm geitenkaas-vijg feta-watermeloen feta-olijf feta-oregano feta-munt
  mozzarella-basilicum mozzarella-tomaat blauwekaas-peer blauwekaas-walnoot blauwekaas-honing blauwekaas-vijg goudse-mosterd goudse-appel goudse-brood
  rozemarijn-olijfolie tijm-champignon salie-boter salie-pompoen munt-chocolade munt-erwt dille-komkommer dragon-mosterd oregano-tomaat bieslook-room
  kaneel-appel kaneel-suiker kaneel-chocolade komijn-linzen komijn-kikkererwt kerrie-linzen kerrie-kokos nootmuskaat-spinazie vanille-room vanille-chocolade kardemom-koffie kardemom-sinaasappel saffraan-rijst saffraan-mosselen kurkuma-rijst mosterd-honing
  walnoot-honing walnoot-chocolade amandel-chocolade hazelnoot-chocolade hazelnoot-koffie pinda-sojasaus pinda-limoen pinda-chocolade sesam-sojasaus sesam-honing pistache-chocolade pijnboompit-druif
  rijst-sojasaus pasta-knoflook brood-olijfolie brood-boter linzen-ui kikkererwt-sesam kikkererwt-citroen kikkererwt-komijn witteboon-tomaat witteboon-rozemarijn witteboon-salie couscous-munt couscous-granaatappel havermout-kaneel havermout-honing
  chocolade-koffie chocolade-vanille chocolade-room honing-citroen sojasaus-honing sojasaus-gember vissaus-limoen balsamico-aardbei balsamico-parmezaan koffie-vanille koffie-room rodewijn-rund bier-rund suiker-kaneel`;
  // Beter van niet (te veel van hetzelfde, of ze vechten om de hoofdrol)
  const BOTST = `zalm-chocolade kabeljauw-chocolade mosselen-chocolade vissaus-chocolade koffie-zalm koffie-mosselen garnaal-blauwekaas zalm-blauwekaas kabeljauw-blauwekaas tonijn-room
  blauwekaas-vissaus blauwekaas-sojasaus munt-blauwekaas munt-ui munt-knoflook vanille-knoflook vanille-ui vanille-vissaus kaneel-vissaus kaneel-ansjovis koffie-ansjovis
  zuurkool-chocolade zuurkool-banaan banaan-knoflook banaan-vissaus watermeloen-knoflook citroen-room limoen-room yoghurt-vissaus spruitjes-chocolade kardemom-ansjovis`;
  const paren = s => s.trim().split(/\s+/).map(x => x.split('-')).filter(p => p.length === 2);
  const api = { GROEPEN, ING, KLASSIEK: paren(KLASSIEK), BOTST: paren(BOTST) };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SmaakData = api;
})(typeof window !== 'undefined' ? window : globalThis);
