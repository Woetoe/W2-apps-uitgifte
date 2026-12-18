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
    ['ui', 'Ui', '🧅', 'groente', 'z1h1', 'zw ka', 'uien,rode ui,gele ui', '', '22', 'ba ka st ro'],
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
    ['sla', 'Sla', '🥗', 'groente', 'b1', 'gr', 'ijsbergsla,veldsla,kropsla,little gem', '5-10', '11', 'ra'],
    ['rodekool', 'Rode kool', '🟣', 'groente', 'z1', 'zw', ''],
    ['zuurkool', 'Zuurkool', '🥬', 'groente', 'u3o1', 'zw', ''],
    ['chili', 'Rode peper', '🌶️', 'groente', 'h3', 'fr sc gr', 'chilipeper,peper rood,jalapeño,sambal'],
    ['gember', 'Gember', '🫚', 'groente', 'h2', 'ci sc wa', ''],
    ['olijf', 'Olijf', '🫒', 'groente', 'o3b1v2', 'fr gr', 'olijven'],
    ['kappertjes', 'Kappertjes', '🟢', 'groente', 'o2u2', 'gr bl', ''],
    ['knolselderij', 'Knolselderij', '🥔', 'groente', 'z1', 'aa gr no', 'selderijknol', '10-3', '22', 'ro pu ko ra'],
    ['pastinaak', 'Pastinaak', '🥕', 'groente', 'z2', 'aa no wa', 'pastinaken', '10-3', '22', 'ro pu ba'],
    ['aardpeer', 'Aardpeer', '🥔', 'groente', 'z1', 'aa no', 'topinamboer,aardperen', '10-3', '22', 'ro pu'],
    ['schorseneer', 'Schorseneren', '🥕', 'groente', 'z1', 'aa no', 'schorseneer', '10-3', '22', 'ko ba'],
    ['cassave', 'Cassave', '🥔', 'groente', '', 'no aa', 'yuca,maniok,kasabi', '', '22', 'ko fr'],
    ['artisjok', 'Artisjok', '🌿', 'groente', 'b1', 'gr no', 'artisjokken,artisjokharten', '5-9', '22', 'ko gr st'],
    ['boerenkool', 'Boerenkool', '🥬', 'groente', 'b2', 'gr zw aa', 'palmkool,cavolo nero', '11-2', '23', 'ko st ro'],
    ['kool', 'Witte kool', '🥬', 'groente', 'z1', 'zw gr', 'spitskool,savooiekool,chinese kool,koolsla,groene kool', '9-4', '22', 'ra st ba ma'],
    ['koolrabi', 'Koolrabi', '🥬', 'groente', 'z1', 'zw gr', '', '6-10', '12', 'ra ba'],
    ['pakchoi', 'Paksoi', '🥬', 'groente', 'z1', 'gr zw', 'pak choi,paksoi,bok choy', '5-10', '11', 'ba sm'],
    ['witlof', 'Witlof', '🥬', 'groente', 'b2', 'gr', 'witloof', '10-4', '12', 'ra ba st'],
    ['andijvie', 'Andijvie', '🥬', 'groente', 'b1', 'gr', 'krulandijvie', '6-11', '12', 'ra ko'],
    ['radicchio', 'Radicchio', '🟣', 'groente', 'b3', 'gr', 'roodlof', '10-3', '12', 'ra gr'],
    ['rucola', 'Rucola', '🥗', 'groente', 'b1h1', 'gr sc no', 'raketsla', '5-10', '12', 'ra'],
    ['waterkers', 'Waterkers', '🥬', 'groente', 'h1b1', 'sc gr', 'tuinkers,kers sla', '4-10', '12', 'ra'],
    ['raapstelen', 'Raapstelen', '🥬', 'groente', 'b1h1', 'gr sc', '', '3-5', '12', 'ra ko'],
    ['radijs', 'Radijs', '🔴', 'groente', 'h1', 'sc gr', 'radijsjes', '4-9', '12', 'ra ma ro'],
    ['rabarber', 'Rabarber', '🌱', 'groente', 'u3', 'fr gr', '', '4-6', '12', 'st ba'],
    ['tuinboon', 'Tuinbonen', '🫛', 'groente', 'z1', 'gr no', 'tuinboon,favabonen', '6-8', '22', 'ko'],
    ['peultjes', 'Peultjes', '🫛', 'groente', 'z2', 'gr', 'sugarsnaps,sugar snaps,peulen', '6-8', '11', 'ba sm ra'],
    ['okra', 'Okra', '🌱', 'groente', '', 'gr', 'giambo,lady fingers', '', '12', 'st ba fr'],
    ['bosui', 'Bosui', '🌱', 'groente', 'h1', 'zw gr', 'lente-ui,lenteui', '', '12', 'ra ba gr'],
    ['sjalot', 'Sjalot', '🧅', 'groente', 'z1h1', 'zw fr', 'sjalotten,sjalotjes', '', '12', 'ba ka ra'],
    ['zeekraal', 'Zeekraal', '🌱', 'groente', 'o2', 'ze gr', 'lamsoor', '5-8', '12', 'ra sm'],
    ['shiitake', 'Shiitake', '🍄', 'groente', 'm3', 'aa um ge', 'shiitakes', '', '23', 'ba st sm'],
    ['oesterzwam', 'Oesterzwam', '🍄', 'groente', 'm2', 'aa no', 'oesterzwammen,koningsoesterzwam', '', '22', 'ba gr'],
    ['koolraap', 'Koolraap', '🥔', 'groente', 'z1', 'aa zw', 'knolraap,raap', '10-3', '22', 'ko pu'],
    ['postelein', 'Postelein', '🥬', 'groente', 'u1', 'gr', '', '5-9', '11', 'ra ba'],
    ['bospaddenstoel', 'Bospaddenstoelen', '🍄', 'groente', 'm2', 'aa no', 'eekhoorntjesbrood,cantharellen,cantharel,porcini,morieljes', '9-11', '23', 'ba st'],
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
    ['druif', 'Druif', '🍇', 'fruit', 'z2u1', 'fr bl', 'druiven', '8-10', '11', 'ra ro'],
    ['granaatappel', 'Granaatappel', '🔴', 'fruit', 'z1u2', 'fr', ''],
    ['perzik', 'Perzik', '🍑', 'fruit', 'z2u1', 'fr bl', 'perziken,nectarine,nectarines', '7-9', '12', 'ra gr po'],
    ['kers', 'Kers', '🍒', 'fruit', 'z2u1', 'fr no', 'kersen'],
    ['watermeloen', 'Watermeloen', '🍉', 'fruit', 'z2', 'fr gr', '', '6-9', '11', 'ra gr'],
    ['dadel', 'Dadel', '🟤', 'fruit', 'z3', 'ka fr', 'dadels'],
    ['abrikoos', 'Abrikoos', '🍑', 'fruit', 'z2u2', 'fr bl no', 'abrikozen', '7-8', '12', 'ra ba st'],
    ['pruim', 'Pruim', '🟣', 'fruit', 'z2u2', 'fr wa', 'pruimen,gedroogde pruimen', '8-9', '12', 'ra st ba'],
    ['braam', 'Braam', '🫐', 'fruit', 'z2u2', 'fr aa', 'bramen', '8-9', '11', 'ra'],
    ['rodebes', 'Rode bes', '🔴', 'fruit', 'u3z1', 'fr', 'rode bessen,aalbessen,zwarte bessen,cassis', '7-8', '11', 'ra st'],
    ['cranberry', 'Veenbes', '🔴', 'fruit', 'u3b1', 'fr', 'cranberry,cranberries,veenbessen', '10-12', '11', 'st ra'],
    ['kiwi', 'Kiwi', '🥝', 'fruit', 'z2u2', 'fr gr', "kiwi's", '', '11', 'ra'],
    ['passievrucht', 'Passievrucht', '🟣', 'fruit', 'u3z2', 'fr bl', 'passiefruit,maracuja', '', '12', 'ra'],
    ['papaja', 'Papaja', '🟠', 'fruit', 'z2', 'fr bl', 'papaya', '', '12', 'ra'],
    ['lychee', 'Lychee', '⚪', 'fruit', 'z3', 'bl fr', 'lychees,litchi', '', '12', 'ra'],
    ['grapefruit', 'Grapefruit', '🍊', 'fruit', 'u2b2', 'ci', 'pompelmoes', '', '12', 'ra gr'],
    ['mandarijn', 'Mandarijn', '🍊', 'fruit', 'z2u1', 'ci fr', 'mandarijnen,clementine,clementines', '11-2', '11', 'ra'],
    ['kweepeer', 'Kweepeer', '🍐', 'fruit', 'u2', 'fr bl', 'kweeperen,membrillo', '10-11', '22', 'st ba'],
    ['rozijn', 'Rozijn', '🍇', 'fruit', 'z3', 'ka fr', 'rozijnen,krenten,sultanarozijnen', '', '22', ''],
    ['meloen', 'Meloen', '🍈', 'fruit', 'z2', 'fr bl', 'galiameloen,cantaloupe,honingmeloen', '6-9', '11', 'ra'],
    ['bakbanaan', 'Bakbanaan', '🍌', 'fruit', 'z2', 'ka ro', 'bakbananen,plantain,banana hasi', '', '22', 'ba fr'],
    ['jackfruit', 'Jackfruit', '🟢', 'fruit', 'z1', 'fr', 'nangka', '', '12', 'st ba'],
    ['tamarinde', 'Tamarinde', '🟤', 'fruit', 'u3z2', 'fr ka', 'asem,tamarindepasta', '', '23', ''],
    // vlees
    ['kip', 'Kip', '🍗', 'vlees', 'm1', 'um ro', 'kipfilet,kippendij,kippenpoot'],
    ['rund', 'Rundvlees', '🥩', 'vlees', 'm3v2', 'um ge', 'biefstuk,gehakt,rundergehakt,riblap'],
    ['varken', 'Varkensvlees', '🥓', 'vlees', 'm2v2', 'um', 'varkenshaas,karbonade,speklap'],
    ['spek', 'Spek', '🥓', 'vlees', 'o3v3m2', 'rk um', 'bacon,spekjes,pancetta'],
    ['lam', 'Lamsvlees', '🍖', 'vlees', 'm2v2', 'um aa', 'lamsrack,lamskotelet'],
    ['eend', 'Eend', '🦆', 'vlees', 'm2v3', 'um ge', 'eendenborst'],
    ['ham', 'Ham', '🍖', 'vlees', 'o2m2', 'um rk', 'prosciutto,serranoham,parmaham'],
    ['worst', 'Rookworst', '🌭', 'vlees', 'o2v2m2', 'rk wa', 'worst,salami,braadworst', '', '33', 'ko gr'],
    ['kalkoen', 'Kalkoen', '🦃', 'vlees', 'm1', 'um', 'kalkoenfilet', '', '22', 'ro ba gr'],
    ['kalf', 'Kalfsvlees', '🥩', 'vlees', 'm2v1', 'um ro', 'kalfsoester,kalfslende,ossobuco,kalfsvlees', '', '22', 'ba st'],
    ['wild', 'Wild', '🦌', 'vlees', 'm3', 'aa um', 'hert,hertenbiefstuk,ree,hazenrug,fazant,wild zwijn', '10-1', '33', 'ba st ro'],
    ['konijn', 'Konijn', '🐇', 'vlees', 'm2', 'um aa', 'konijnenbout', '', '22', 'st ro'],
    ['geit', 'Geitenvlees', '🐐', 'vlees', 'm2v1', 'um aa', 'kabritu,geitenvlees,stoba', '', '33', 'st'],
    ['chorizo', 'Chorizo', '🌭', 'vlees', 'o2v2h2m2', 'rk wa sc', '', '', '33', 'ba gr st'],
    // vis
    ['zalm', 'Zalm', '🐟', 'vis', 'v2m1', 'ze ro', ''],
    ['kabeljauw', 'Witte vis', '🐟', 'vis', 'm1', 'ze', 'kabeljauw,koolvis,pangasius,tilapia'],
    ['tonijn', 'Tonijn', '🐟', 'vis', 'm2', 'ze um', ''],
    ['garnaal', 'Garnalen', '🦐', 'vis', 'z1m2', 'ze', 'scampi,gamba'],
    ['mosselen', 'Mosselen', '🦪', 'vis', 'o1m2', 'ze', ''],
    ['ansjovis', 'Ansjovis', '🐟', 'vis', 'o3m3', 'ze um', ''],
    ['makreel', 'Makreel', '🐟', 'vis', 'v2m2', 'ze rk', 'haring,maatjes,gerookte makreel', '5-9', '23', 'gr rk ma'],
    ['forel', 'Forel', '🐟', 'vis', 'v1m1', 'ze no', 'gerookte forel', '', '12', 'ba ro rk'],
    ['sardine', 'Sardine', '🐟', 'vis', 'v2m2o1', 'ze rk', 'sardines,sardientjes', '5-9', '22', 'gr ba'],
    ['zeebaars', 'Zeebaars', '🐟', 'vis', 'm1', 'ze', 'dorade,zeebrasem,red snapper,snapper,wahoo', '', '12', 'gr ba ro'],
    ['paling', 'Paling', '🐟', 'vis', 'v3m2', 'rk ze', 'gerookte paling,aal', '', '33', 'rk gr'],
    ['inktvis', 'Inktvis', '🦑', 'vis', 'z1m1', 'ze', 'calamares,octopus,pijlinktvis,sepia', '', '12', 'gr fr ba st'],
    ['kreeft', 'Kreeft', '🦞', 'vis', 'z1m2', 'ze ro', 'krab,langoustines,rivierkreeft', '', '22', 'ko gr po'],
    ['coquille', 'Sint-jakobsschelp', '🐚', 'vis', 'z2m2', 'ze ro', 'coquilles,sint jakobsschelpen,sint-jakobsschelpen', '10-4', '12', 'ba ra'],
    ['oester', 'Oester', '🦪', 'vis', 'o2m2', 'ze gr', 'oesters', '9-4', '12', 'ra gr'],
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
    ['ricotta', 'Ricotta', '🧀', 'zuivel', 'z1v1', 'ro', '', '', '11', 'ra ro'],
    ['mascarpone', 'Mascarpone', '🧀', 'zuivel', 'z1v3', 'ro', '', '', '23', 'ra'],
    ['halloumi', 'Halloumi', '🧀', 'zuivel', 'o3v2', 'ro ge', '', '', '22', 'gr ba'],
    ['paneer', 'Paneer', '🧀', 'zuivel', 'v2', 'ro', '', '', '21', 'ba st'],
    ['brie', 'Brie', '🧀', 'zuivel', 'o1v3m1', 'ro aa', 'camembert', '', '22', 'ra ro'],
    ['pecorino', 'Pecorino', '🧀', 'zuivel', 'o3m2v2', 'no um', '', '', '23', 'ra'],
    ['karnemelk', 'Karnemelk', '🥛', 'zuivel', 'u2', 'ro', 'buttermilk', '', '11', ''],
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
    ['kervel', 'Kervel', '🌿', 'kruid', '', 'an gr', '', '', '11', 'ra'],
    ['zuring', 'Zuring', '🌿', 'kruid', 'u2', 'ci gr', '', '4-9', '11', 'ra'],
    ['citroengras', 'Citroengras', '🌿', 'kruid', '', 'ci gr', 'sereh', '', '12', 'ko st'],
    ['limoenblad', 'Limoenblad', '🍃', 'kruid', '', 'ci bl', 'kaffirlimoenblad,djeroek poeroet', '', '12', 'ko st'],
    ['laurier', 'Laurier', '🍃', 'kruid', 'b1', 'hz wa', 'laurierblad,laurierblaadjes', '', '12', 'st ko'],
    ['marjolein', 'Marjolein', '🌿', 'kruid', '', 'hz bl', '', '', '11', 'ra st'],
    ['lavas', 'Lavas', '🌿', 'kruid', 'o1', 'gr um', 'maggiplant', '', '12', 'st ko'],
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
    ['korianderzaad', 'Korianderzaad', '🟤', 'specerij', '', 'ci wa bl', 'ketoembar,gemalen koriander', '', '12', 'ro'],
    ['venkelzaad', 'Venkelzaad', '🟢', 'specerij', 'z1', 'an wa', '', '', '12', 'ro'],
    ['karwij', 'Karwij', '🟤', 'specerij', '', 'an wa', 'karwijzaad', '', '12', ''],
    ['kruidnagel', 'Kruidnagel', '🟤', 'specerij', 'b1', 'wa sc', 'kruidnagels', '', '13', ''],
    ['piment', 'Piment', '🟤', 'specerij', '', 'wa sc', 'allspice', '', '12', ''],
    ['jeneverbes', 'Jeneverbes', '🫐', 'specerij', 'b1', 'hz fr', 'jeneverbessen', '', '12', ''],
    ['sumak', 'Sumak', '🔴', 'specerij', 'u2', 'ci fr', 'sumac', '', '12', ''],
    ['zaatar', "Za'atar", '🟢', 'specerij', 'u1', 'hz ci no', 'zaatar', '', '12', ''],
    ['fenegriek', 'Fenegriek', '🟤', 'specerij', 'b2', 'ka wa', 'methi', '', '13', 'ro'],
    ['mosterdzaad', 'Mosterdzaad', '🟡', 'specerij', 'h1', 'sc no', '', '', '12', 'ro'],
    ['szechuanpeper', 'Szechuanpeper', '🔴', 'specerij', 'h2', 'ci sc', 'sichuanpeper', '', '13', 'ro'],
    ['chipotle', 'Chipotle', '🌶️', 'specerij', 'h2', 'rk fr', 'ancho,gedroogde chili', '', '23', ''],
    ['wasabi', 'Wasabi', '🟢', 'specerij', 'h3', 'sc gr', 'mierikswortel', '', '13', 'ra'],
    // noten en zaden
    ['walnoot', 'Walnoot', '🌰', 'noot', 'b1v2', 'no aa', 'walnoten'],
    ['amandel', 'Amandel', '🌰', 'noot', 'z1v2', 'no bl', 'amandelen'],
    ['hazelnoot', 'Hazelnoot', '🌰', 'noot', 'v2', 'no ge', 'hazelnoten'],
    ['pinda', 'Pinda', '🥜', 'noot', 'v2o1', 'no ge', 'pindakaas,pinda\'s,satésaus'],
    ['pijnboompit', 'Pijnboompitten', '🌰', 'noot', 'v2', 'no hz', ''],
    ['sesam', 'Sesam', '⚪', 'noot', 'v2', 'no ge', 'sesamolie,sesamzaad', '', '12', 'ro'],
    ['pistache', 'Pistache', '🟢', 'noot', 'v2', 'no gr', 'pistachenoten'],
    ['cashew', 'Cashewnoot', '🌰', 'noot', 'z1v2', 'no ro', 'cashewnoten', '', '22', 'ro'],
    ['pecan', 'Pecannoot', '🌰', 'noot', 'z1v2', 'no ka', 'pecannoten', '', '22', 'ro ka'],
    ['macadamia', 'Macadamia', '🌰', 'noot', 'v3', 'no ro', 'macadamianoten', '', '22', 'ro'],
    ['kastanje', 'Kastanje', '🌰', 'noot', 'z2', 'no aa ka', 'kastanjes,tamme kastanje', '10-12', '22', 'ro ko pu'],
    ['pompoenpit', 'Pompoenpitten', '🟢', 'noot', 'v2', 'no gr', '', '', '12', 'ro'],
    ['zonnebloempit', 'Zonnebloempitten', '🌻', 'noot', 'v2', 'no', '', '', '12', 'ro'],
    ['maanzaad', 'Maanzaad', '⚫', 'noot', 'v1', 'no', 'blauwmaanzaad', '', '11', ''],
    ['chia', 'Chiazaad', '⚫', 'noot', 'v1', 'no', 'chia', '', '11', ''],
    ['lijnzaad', 'Lijnzaad', '🟤', 'noot', 'v2', 'no', 'lijnzaadjes', '', '11', ''],
    ['tahin', 'Tahin', '⚪', 'noot', 'b1v3', 'no ge', 'tahini,sesampasta', '', '22', ''],
    // granen en peulvruchten
    ['rijst', 'Rijst', '🍚', 'graan', '', 'no', 'risottorijst,basmati,zilvervliesrijst'],
    ['pasta', 'Pasta', '🍝', 'graan', '', 'no', 'spaghetti,penne,macaroni,tagliatelle'],
    ['brood', 'Brood', '🍞', 'graan', '', 'ge no', 'stokbrood,toast'],
    ['linzen', 'Linzen', '🟤', 'graan', 'm1', 'aa', ''],
    ['kikkererwt', 'Kikkererwten', '🟡', 'graan', '', 'no aa', 'hummus'],
    ['witteboon', 'Witte bonen', '⚪', 'graan', '', 'ro aa', 'bonen,cannellini,borlottibonen', '', '22', 'st ko pu'],
    ['couscous', 'Couscous', '🟡', 'graan', '', 'no', 'parelcouscous', '', '12', 'ko'],
    ['havermout', 'Havermout', '🌾', 'graan', 'z1', 'no ro', 'havervlokken'],
    ['quinoa', 'Quinoa', '🌾', 'graan', 'b1', 'no aa', '', '', '12', 'ko'],
    ['bulgur', 'Bulgur', '🌾', 'graan', '', 'no', '', '', '12', 'ko'],
    ['boekweit', 'Boekweit', '🌾', 'graan', 'b1', 'no aa ge', 'boekweitmeel', '', '22', 'ko ba'],
    ['parelgort', 'Parelgort', '🌾', 'graan', '', 'no ro', 'gerst,gort', '', '22', 'ko st'],
    ['polenta', 'Polenta', '🌽', 'graan', 'z1', 'ro', 'maïsmeel,funchi', '', '22', 'ko ba gr'],
    ['noedels', 'Noedels', '🍜', 'graan', '', 'no', 'mie,rijstnoedels,udon,soba,ramen', '', '12', 'ko ba'],
    ['kidneyboon', 'Kidneybonen', '🫘', 'graan', '', 'aa ro', 'kidneybonen,bruine bonen', '', '22', 'st ko'],
    ['zwarteboon', 'Zwarte bonen', '🫘', 'graan', 'm1', 'aa rk', '', '', '22', 'st ko'],
    ['spliterwt', 'Spliterwten', '🟢', 'graan', '', 'aa gr', 'erwtensoep,snert', '', '33', 'pu ko'],
    ['edamame', 'Edamame', '🫛', 'graan', 'z1', 'gr no', 'sojabonen', '', '12', 'ko sm'],
    ['tofu', 'Tofu', '⬜', 'graan', '', 'ro no', 'tahoe,zijden tofu', '', '11', 'ba fr ma sm'],
    ['tempeh', 'Tempeh', '🟫', 'graan', 'm1', 'no aa ge', 'tempé', '', '22', 'ba fr ma'],
    ['seitan', 'Seitan', '🟫', 'graan', 'm1', 'um', '', '', '22', 'ba ma st'],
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
    ['suiker', 'Bruine suiker', '🟫', 'overig', 'z3', 'ka', 'suiker,basterdsuiker'],
    ['miso', 'Miso', '🟤', 'overig', 'o3m3', 'um aa no', 'misopasta,witte miso', '', '23', ''],
    ['gochujang', 'Gochujang', '🌶️', 'overig', 'h2z1m2o2', 'um fr sc', '', '', '33', ''],
    ['harissa', 'Harissa', '🌶️', 'overig', 'h3', 'rk sc wa', '', '', '23', ''],
    ['zeewier', 'Zeewier', '🟩', 'overig', 'o2m2', 'ze um', 'nori,kombu,wakame', '', '12', 'ra ko'],
    ['worcester', 'Worcestersaus', '🟤', 'overig', 'o2u1m2', 'um fr wa', 'worcestershiresaus', '', '23', ''],
    ['mayonaise', 'Mayonaise', '⚪', 'overig', 'v3u1', 'ro', 'mayo,aioli', '', '22', ''],
    ['rijstazijn', 'Rijstazijn', '⚪', 'overig', 'u2z1', 'fr', '', '', '11', ''],
    ['mirin', 'Mirin', '🍶', 'overig', 'z2', 'fr ka', 'sake', '', '12', ''],
    ['wittewijn', 'Witte wijn', '🥂', 'overig', 'u2', 'fr ci bl', '', '', '12', ''],
    ['cider', 'Cider', '🍏', 'overig', 'u1z1', 'fr', 'appelcider', '', '12', ''],
    ['sherry', 'Sherry', '🍷', 'overig', 'u1', 'no fr', 'madeira,port', '', '23', ''],
    ['rum', 'Rum', '🥃', 'overig', 'z1', 'ka wa', '', '', '23', ''],
    ['witchoc', 'Witte chocolade', '🍫', 'overig', 'z3v3', 'ro bl', '', '', '23', ''],
    ['karamel', 'Karamel', '🟫', 'overig', 'z3b1', 'ka ro', 'dulce de leche,karamelsaus', '', '23', ''],
    ['appelstroop', 'Appelstroop', '🟤', 'overig', 'z3u1', 'ka fr', 'stroop,perenstroop', '', '23', ''],
    ['rozenwater', 'Rozenwater', '🌹', 'overig', '', 'bl', 'oranjebloesemwater', '', '12', '']
  ];
  // Seizoen (Nederland, vollegrond of bewaarseizoen), zwaarte+intensiteit en bereiding voor de eerste ingrediënten: [seizoen, zv, bereiding]
  const EXTRA = {
    tomaat: ['7-9', '12', 'ra ro st'], wortel: ['6-3', '12', 'ra ro ko pu'], aardappel: ['', '21', 'ko ba ro fr pu'], paprika: ['7-10', '12', 'ra ro gr'], courgette: ['6-10', '11', 'gr ba ro'],
    aubergine: ['7-10', '22', 'ro gr st fr'], champignon: ['', '22', 'ba ro st'], spinazie: ['4-6,9-11', '12', 'ra ba'], broccoli: ['6-10', '12', 'sm ro ba'], bloemkool: ['6-11', '12', 'ro ko pu'],
    spruitjes: ['10-3', '23', 'ro ba ko'], prei: ['9-4', '12', 'st ba ko'], biet: ['7-3', '22', 'ro ko ra'], pompoen: ['9-12', '22', 'ro pu st'], zoeteaardappel: ['', '22', 'ro fr pu'],
    maïs: ['8-9', '22', 'gr ko'], erwt: ['6-8', '11', 'ko pu'], sperzieboon: ['7-9', '12', 'ko ba'], asperge: ['4-6', '12', 'ko ro gr'], venkel: ['6-10', '12', 'ra ro st'],
    selderij: ['7-10', '12', 'ra st'], komkommer: ['6-9', '11', 'ra ma'], avocado: ['', '21', 'ra'], rodekool: ['9-3', '22', 'st ra'], zuurkool: ['', '23', 'st'],
    chili: ['', '13', 'ra ro'], gember: ['', '13', 'ra ba'], olijf: ['', '23', 'ra'], kappertjes: ['', '13', 'ra ba'], knoflook: ['', '13', 'ra ba ro'],
    appel: ['8-12', '12', 'ra ba st'], peer: ['8-12', '12', 'ra po st'], aardbei: ['5-8', '11', 'ra'], framboos: ['6-9', '11', 'ra'], blauwebes: ['7-9', '11', 'ra ba'],
    kers: ['6-7', '12', 'ra st'], banaan: ['', '12', 'ra ba'], mango: ['', '12', 'ra'], ananas: ['', '12', 'ra gr'], citroen: ['', '13', 'ra'], limoen: ['', '13', 'ra'],
    mosselen: ['7-4', '22', 'sm ko'], kabeljauw: ['', '11', 'ba po sm ro'], zalm: ['', '22', 'ba ro rk ra'], tonijn: ['', '22', 'ra gr ba'], garnaal: ['', '12', 'ba gr ko'], ansjovis: ['', '13', 'ra'],
    rund: ['', '33', 'ba gr st ro'], varken: ['', '22', 'ba gr st ro'], spek: ['', '33', 'ba ro'], lam: ['', '33', 'gr ro st'], eend: ['', '33', 'ba ro'], kip: ['', '21', 'ba gr ro st po'], ham: ['', '22', 'ra'],
    ei: ['', '21', 'ko ba po'], room: ['', '31', ''], blauwekaas: ['', '33', 'ra'], parmezaan: ['', '23', 'ra'],
    basilicum: ['6-9', '12', 'ra'], dille: ['6-9', '12', 'ra'], munt: ['5-9', '12', 'ra'], bieslook: ['4-9', '11', 'ra'], koriander: ['', '13', 'ra'],
    walnoot: ['9-11', '22', 'ro ra'], hazelnoot: ['9-10', '22', 'ro'], rodewijn: ['', '23', 'st'], bier: ['', '22', 'st'], koffie: ['', '33', '']
  };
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
  chocolade-koffie chocolade-vanille chocolade-room honing-citroen sojasaus-honing sojasaus-gember vissaus-limoen balsamico-aardbei balsamico-parmezaan koffie-vanille koffie-room rodewijn-rund bier-rund suiker-kaneel
  knolselderij-appel knolselderij-walnoot knolselderij-boter knolselderij-room knolselderij-mosterd knolselderij-tijm knolselderij-hazelnoot knolselderij-blauwekaas knolselderij-aardappel
  pastinaak-honing pastinaak-ahornsiroop pastinaak-kaneel pastinaak-nootmuskaat pastinaak-boter pastinaak-appel pastinaak-wortel pastinaak-tijm pastinaak-room pastinaak-peer
  aardpeer-hazelnoot aardpeer-boter aardpeer-tijm aardpeer-room aardpeer-spek aardpeer-citroen schorseneer-boter schorseneer-room schorseneer-nootmuskaat schorseneer-ham schorseneer-peterselie
  cassave-knoflook cassave-limoen cassave-kokos cassave-boter artisjok-citroen artisjok-knoflook artisjok-olijfolie artisjok-parmezaan artisjok-munt artisjok-boter artisjok-tijm
  boerenkool-aardappel boerenkool-worst boerenkool-spek boerenkool-knoflook boerenkool-chili boerenkool-citroen boerenkool-parmezaan boerenkool-mosterd
  kool-spek kool-worst kool-karwij kool-appel kool-mayonaise kool-azijn kool-wortel kool-sojasaus kool-gember kool-varken koolrabi-boter koolrabi-room koolrabi-appel koolrabi-dille koolrabi-peterselie
  pakchoi-gember pakchoi-sojasaus pakchoi-knoflook pakchoi-sesam pakchoi-shiitake pakchoi-chili witlof-ham witlof-goudse witlof-sinaasappel witlof-blauwekaas witlof-walnoot witlof-peer witlof-honing witlof-appel
  andijvie-aardappel andijvie-spek andijvie-goudse radicchio-balsamico radicchio-peer radicchio-blauwekaas radicchio-sinaasappel radicchio-walnoot radicchio-parmezaan radicchio-honing radicchio-rijst
  rucola-parmezaan rucola-peer rucola-tomaat rucola-citroen rucola-walnoot rucola-olijfolie rucola-ham rucola-pijnboompit rucola-balsamico waterkers-ei waterkers-zalm waterkers-aardappel waterkers-sinaasappel waterkers-citroen
  raapstelen-aardappel raapstelen-spek raapstelen-ei radijs-boter radijs-ei radijs-komkommer radijs-bieslook radijs-dille radijs-yoghurt
  rabarber-aardbei rabarber-gember rabarber-vanille rabarber-room rabarber-suiker rabarber-sinaasappel rabarber-yoghurt rabarber-kaneel
  tuinboon-munt tuinboon-spek tuinboon-pecorino tuinboon-citroen tuinboon-ricotta peultjes-sesam peultjes-munt peultjes-gember peultjes-citroen peultjes-garnaal peultjes-knoflook
  okra-tomaat okra-ui okra-knoflook okra-garnaal okra-chili bosui-gember bosui-sojasaus bosui-sesam bosui-ei bosui-chili bosui-kip
  sjalot-rodewijn sjalot-boter sjalot-tijm sjalot-azijn sjalot-rund sjalot-wittewijn zeekraal-zalm zeekraal-kabeljauw zeekraal-mosselen zeekraal-boter zeekraal-citroen
  shiitake-sojasaus shiitake-gember shiitake-knoflook shiitake-miso shiitake-sesam shiitake-bosui shiitake-noedels shiitake-tofu oesterzwam-knoflook oesterzwam-tijm oesterzwam-boter oesterzwam-sojasaus oesterzwam-peterselie
  bospaddenstoel-tijm bospaddenstoel-boter bospaddenstoel-knoflook bospaddenstoel-room bospaddenstoel-parmezaan bospaddenstoel-wild bospaddenstoel-rijst bospaddenstoel-ei bospaddenstoel-peterselie
  koolraap-boter koolraap-aardappel koolraap-nootmuskaat koolraap-spek postelein-ei postelein-aardappel postelein-spek postelein-knoflook
  abrikoos-amandel abrikoos-vanille abrikoos-lam abrikoos-honing abrikoos-room abrikoos-rozemarijn abrikoos-pistache abrikoos-kardemom pruim-kaneel pruim-varken pruim-amandel pruim-wild pruim-rodewijn pruim-steranijs pruim-room
  braam-appel braam-vanille braam-room braam-citroen braam-wild rodebes-wild rodebes-vanille rodebes-room rodebes-framboos cranberry-kalkoen cranberry-sinaasappel cranberry-appel cranberry-witchoc cranberry-walnoot cranberry-brie
  kiwi-limoen kiwi-munt kiwi-banaan kiwi-aardbei passievrucht-mango passievrucht-witchoc passievrucht-kokos passievrucht-room passievrucht-ananas papaja-limoen papaja-chili papaja-kokos
  lychee-rozenwater lychee-framboos lychee-kokos lychee-limoen grapefruit-avocado grapefruit-munt grapefruit-garnaal grapefruit-zalm grapefruit-venkel grapefruit-honing mandarijn-chocolade mandarijn-kaneel mandarijn-steranijs
  kweepeer-goudse kweepeer-lam kweepeer-kaneel kweepeer-vanille kweepeer-varken rozijn-kaneel rozijn-rum rozijn-appel rozijn-walnoot rozijn-couscous meloen-ham meloen-munt
  bakbanaan-kaneel bakbanaan-boter bakbanaan-zwarteboon bakbanaan-rijst bakbanaan-limoen jackfruit-chili jackfruit-knoflook jackfruit-kokos jackfruit-komijn tamarinde-suiker tamarinde-chili tamarinde-pinda tamarinde-garnaal tamarinde-noedels
  kalkoen-cranberry kalkoen-salie kalkoen-tijm kalkoen-sinaasappel kalkoen-kastanje kalf-citroen kalf-salie kalf-ham kalf-kappertjes kalf-wittewijn kalf-room kalf-tijm kalf-champignon
  wild-jeneverbes wild-rodewijn wild-rodebes wild-pruim wild-tijm wild-laurier wild-kastanje wild-chocolade wild-braam konijn-mosterd konijn-pruim konijn-tijm konijn-rozemarijn konijn-wittewijn konijn-laurier
  geit-komijn geit-knoflook geit-limoen geit-tomaat geit-ui geit-kerrie chorizo-tomaat chorizo-paprika chorizo-kikkererwt chorizo-ei chorizo-aardappel chorizo-inktvis chorizo-mosselen chorizo-witteboon
  forel-amandel forel-boter forel-citroen forel-dille forel-wasabi sardine-citroen sardine-tomaat sardine-peterselie sardine-olijfolie zeebaars-citroen zeebaars-venkel zeebaars-tijm zeebaars-limoen zeebaars-kappertjes zeebaars-olijf
  paling-ei paling-sojasaus paling-wasabi paling-brood inktvis-knoflook inktvis-citroen inktvis-chili inktvis-peterselie inktvis-tomaat kreeft-boter kreeft-citroen kreeft-dragon kreeft-wittewijn kreeft-mayonaise
  coquille-boter coquille-spek coquille-erwt coquille-bloemkool coquille-citroen oester-citroen oester-sjalot oester-wittewijn oester-komkommer
  ricotta-spinazie ricotta-citroen ricotta-honing ricotta-tomaat ricotta-basilicum ricotta-pasta mascarpone-koffie mascarpone-chocolade mascarpone-aardbei mascarpone-vijg halloumi-watermeloen halloumi-munt halloumi-citroen halloumi-granaatappel
  paneer-spinazie paneer-kerrie paneer-tomaat paneer-erwt brie-cranberry brie-honing brie-appel brie-walnoot brie-vijg pecorino-tuinboon pecorino-peer pecorino-honing pecorino-zwartepeper pecorino-pasta karnemelk-kip karnemelk-citroen
  kervel-ei kervel-aardappel kervel-kip zuring-zalm zuring-ei zuring-aardappel citroengras-kokos citroengras-gember citroengras-limoen citroengras-kip citroengras-garnaal limoenblad-kokos limoenblad-citroengras limoenblad-kip limoenblad-garnaal
  laurier-rund laurier-wild laurier-tomaat laurier-witteboon marjolein-tomaat marjolein-witteboon marjolein-ei lavas-aardappel lavas-tomaat lavas-kip
  korianderzaad-komijn korianderzaad-varken korianderzaad-wortel venkelzaad-varken venkelzaad-worst venkelzaad-tomaat karwij-kool karwij-zuurkool karwij-brood karwij-goudse karwij-aardappel
  kruidnagel-sinaasappel kruidnagel-kaneel kruidnagel-ham kruidnagel-rodewijn kruidnagel-appel piment-varken piment-kip piment-rum jeneverbes-zuurkool jeneverbes-rodekool
  sumak-ui sumak-lam sumak-kip sumak-yoghurt zaatar-brood zaatar-olijfolie zaatar-yoghurt zaatar-feta fenegriek-kerrie fenegriek-aardappel mosterdzaad-kerrie mosterdzaad-aardappel mosterdzaad-kool
  szechuanpeper-chili szechuanpeper-tofu szechuanpeper-varken szechuanpeper-eend chipotle-zwarteboon chipotle-limoen chipotle-avocado chipotle-tomaat wasabi-sojasaus wasabi-zalm wasabi-tonijn wasabi-avocado
  cashew-kip cashew-kerrie cashew-limoen pecan-ahornsiroop pecan-karamel pecan-pompoen pecan-bakbanaan macadamia-witchoc macadamia-kokos kastanje-wild kastanje-spruitjes kastanje-champignon kastanje-chocolade
  pompoenpit-pompoen pompoenpit-feta zonnebloempit-honing zonnebloempit-brood maanzaad-citroen maanzaad-brood chia-kokos chia-mango chia-blauwebes lijnzaad-havermout lijnzaad-brood
  tahin-kikkererwt tahin-aubergine tahin-citroen tahin-honing quinoa-avocado quinoa-feta quinoa-limoen bulgur-peterselie bulgur-munt bulgur-tomaat bulgur-citroen
  boekweit-spek boekweit-appel boekweit-appelstroop parelgort-champignon parelgort-prei parelgort-parmezaan polenta-parmezaan polenta-champignon polenta-boter polenta-tomaat
  noedels-sojasaus noedels-sesam noedels-gember noedels-pinda kidneyboon-chili kidneyboon-rijst kidneyboon-komijn kidneyboon-rund zwarteboon-rijst zwarteboon-komijn zwarteboon-koriander zwarteboon-limoen
  spliterwt-worst spliterwt-spek spliterwt-knolselderij spliterwt-prei edamame-zeewier edamame-sesam edamame-chili
  tofu-sojasaus tofu-gember tofu-sesam tofu-chili tofu-bosui tofu-miso tempeh-sojasaus tempeh-pinda tempeh-chili tempeh-knoflook seitan-sojasaus seitan-knoflook seitan-paprikapoeder
  miso-boter miso-aubergine miso-zalm miso-sesam gochujang-varken gochujang-sesam gochujang-rijst gochujang-kip harissa-lam harissa-kikkererwt harissa-wortel harissa-yoghurt harissa-citroen
  zeewier-rijst zeewier-sojasaus zeewier-zalm zeewier-komkommer zeewier-sesam worcester-rund worcester-tomaat mayonaise-aardappel mayonaise-ei rijstazijn-komkommer rijstazijn-rijst rijstazijn-sesam mirin-sojasaus mirin-zalm
  wittewijn-mosselen wittewijn-boter wittewijn-sjalot cider-varken cider-appel sherry-champignon rum-bakbanaan rum-ananas rum-karamel witchoc-framboos witchoc-kokos karamel-appel karamel-pecan karamel-banaan
  appelstroop-goudse rozenwater-pistache rozenwater-granaatappel rozenwater-framboos`;
  // Topcombinaties: de bekendste klassiekers van allemaal (eigen keuze). Tellen ook als klassieker.
  const TOP = `tomaat-basilicum tomaat-mozzarella basilicum-mozzarella appel-kaneel sinaasappel-chocolade aardbei-room framboos-chocolade banaan-chocolade
  zalm-dille kip-citroen aardappel-boter rund-rodewijn lam-rozemarijn lam-knoflook varken-appel eend-sinaasappel spek-ei meloen-ham peer-blauwekaas
  biet-geitenkaas pompoen-salie salie-boter asperge-ham erwt-munt avocado-limoen limoen-koriander chili-limoen knoflook-olijfolie rodekool-appel
  zuurkool-worst boerenkool-worst spliterwt-worst chocolade-koffie vanille-room citroen-boter mosselen-wittewijn gember-sojasaus kokos-limoen
  tuinboon-pecorino kalkoen-cranberry wild-jeneverbes witlof-ham mascarpone-koffie tofu-sojasaus bulgur-peterselie tahin-kikkererwt brie-cranberry`;
  // Beter van niet (te veel van hetzelfde, of ze vechten om de hoofdrol)
  const BOTST = `zalm-chocolade kabeljauw-chocolade mosselen-chocolade vissaus-chocolade koffie-zalm koffie-mosselen garnaal-blauwekaas zalm-blauwekaas kabeljauw-blauwekaas tonijn-room
  blauwekaas-vissaus blauwekaas-sojasaus munt-blauwekaas munt-ui munt-knoflook vanille-knoflook vanille-ui vanille-vissaus kaneel-vissaus kaneel-ansjovis koffie-ansjovis
  zuurkool-chocolade zuurkool-banaan banaan-knoflook banaan-vissaus watermeloen-knoflook citroen-room limoen-room yoghurt-vissaus spruitjes-chocolade kardemom-ansjovis
  oester-chocolade sardine-chocolade paling-vanille rozenwater-knoflook rozenwater-vissaus witchoc-knoflook witchoc-vissaus witchoc-ansjovis harissa-witchoc wasabi-kaneel`;
  const paren = s => s.trim().split(/\s+/).map(x => x.split('-')).filter(p => p.length === 2);
  const api = { GROEPEN, ING, EXTRA, KLASSIEK: paren(KLASSIEK), TOP: paren(TOP), BOTST: paren(BOTST) };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SmaakData = api;
})(typeof window !== 'undefined' ? window : globalThis);
