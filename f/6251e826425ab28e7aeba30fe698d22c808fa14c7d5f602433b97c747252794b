/* ARTIS-speurtocht: de gebieden van ARTIS-Park (schematisch, ongeveer zoals in het park) en de dieren die er nu zijn,
   elk met een leuk feitje voor de kinderen.
   Bron: artis.nl (Te zien in ARTIS-Park) en de persmap van het nieuwe ARTIS-Aquarium (juni 2026). Het Aquarium heeft
   zo'n 250 soorten; hier staan de soorten die ARTIS zelf noemt. De rest kun je in de app zelf toevoegen.

   Voor Claude-sessies: `bijzonder` is de laag met dieren die maar een tijdje te vinden zijn (jongen, zwanger, seizoen).
   Elk item heeft een begin- en einddatum (JJJJ-MM-DD); na `tot` verdwijnt het uit de lijst, maar wie het gevonden heeft
   houdt het in zijn verzamelboek. Ids nooit hergebruiken, want afvinken wordt per id onthouden. */
(function (root) {
  'use strict';

  // Plattegrond: viewBox 0 0 360 260. r = [x, y, breedte, hoogte]. Volgorde = de looproute vanaf de ingang.
  const GEBIEDEN = [
    { id: 'flamingo', naam: "Flamingo's", lang: 'Flamingovijver bij de ingang', emoji: '🦩', r: [40, 138, 62, 40], kleur: '#ff8fab', thema: 'water' },
    { id: 'reptielen', naam: 'Reptielen', lang: 'Reptielenhuis', emoji: '🐊', r: [14, 84, 58, 44], kleur: '#7bc47f', thema: 'binnen', gebouw: true },
    { id: 'vogels', naam: 'Vogelhuis', lang: 'Vogelhuis', emoji: '🦜', r: [14, 26, 72, 46], kleur: '#4fc3f7', thema: 'binnen', gebouw: true },
    { id: 'insecten', naam: 'Insecten', lang: 'Insectarium', emoji: '🐛', r: [78, 84, 42, 44], kleur: '#c0ca33', thema: 'binnen', gebouw: true },
    { id: 'apen', naam: 'Apenhuis', lang: 'Apenhuis en apenverblijven', emoji: '🐵', r: [94, 26, 70, 46], kleur: '#ffb74d', thema: 'jungle', gebouw: true },
    { id: 'madagaskar', naam: "Maki's & co", lang: "Kerbertterras: maki's en kleine zoogdieren", emoji: '🐒', r: [128, 84, 68, 44], kleur: '#f06292', thema: 'gras' },
    { id: 'gorilla', naam: "Gorilla's", lang: 'Gorillahuis', emoji: '🦍', r: [172, 26, 52, 46], kleur: '#a1887f', thema: 'jungle', gebouw: true },
    { id: 'roofdieren', naam: 'Roofdieren', lang: 'Jaguars, leeuwen en wolven', emoji: '🐆', r: [232, 26, 60, 46], kleur: '#ff7043', thema: 'rots' },
    { id: 'olifanten', naam: 'Olifanten', lang: 'Olifanten en Azië', emoji: '🐘', r: [300, 26, 50, 46], kleur: '#90a4ae', thema: 'zand' },
    { id: 'savanne', naam: 'Savanne', lang: 'Savanne', emoji: '🦒', r: [270, 84, 80, 112], kleur: '#e0b23f', thema: 'zand' },
    { id: 'bergen', naam: 'Bergen', lang: 'Bergdieren', emoji: '🐐', r: [234, 206, 116, 38], kleur: '#9e9e9e', thema: 'rots' },
    { id: 'zuidamerika', naam: 'Zuid-Amerika', lang: 'Zuid-Amerika', emoji: '🦫', r: [182, 138, 80, 40], kleur: '#66bb6a', thema: 'gras' },
    { id: 'vijvers', naam: 'Vijvers', lang: 'Vijvers en de Ruïne', emoji: '🦢', r: [204, 84, 58, 44], kleur: '#4dd0e1', thema: 'water' },
    { id: 'pinguins', naam: 'Pinguïns', lang: 'Pinguïns en zeeleeuwen', emoji: '🐧', r: [110, 138, 64, 40], kleur: '#5c9ded', thema: 'water' },
    { id: 'australie', naam: 'Australië', lang: 'Australië', emoji: '🦘', r: [172, 188, 54, 56], kleur: '#d4885a', thema: 'zand' },
    { id: 'vlinders', naam: 'Vlinders', lang: 'Vlinderpaviljoen', emoji: '🦋', r: [106, 188, 58, 56], kleur: '#ba68c8', thema: 'binnen', gebouw: true },
    { id: 'aquarium', naam: 'Aquarium', lang: 'ARTIS-Aquarium', emoji: '🐠', r: [14, 188, 84, 56], kleur: '#29b6f6', thema: 'diepzee', gebouw: true,
      zalen: [
        { id: 'stroomt', naam: 'Alles stroomt', emoji: '💧', thema: 'water' },
        { id: 'thuis', naam: 'Water als thuis', lang: 'Rode Zee, Noordzee, Sulawesi en Mexico', emoji: '🌊', thema: 'diepzee' },
        { id: 'gestapeld', naam: 'Gestapelde werelden', lang: 'Caribische kust met zeegras en koraal', emoji: '🏝️', thema: 'water' },
        { id: 'rivier', naam: 'Het ritme van de rivier', lang: 'Amazone', emoji: '🌿', thema: 'jungle' },
        { id: 'rif', naam: 'Rifwereld', lang: 'Koraalrif', emoji: '🪸', thema: 'diepzee' },
        { id: 'buren', naam: 'Onze onderwaterburen', lang: 'Sloten en rivieren in Nederland', emoji: '🇳🇱', thema: 'water' },
        { id: 'overal', naam: 'Ergens in het Aquarium', lang: 'Waar precies? Zoek maar!', emoji: '🔎', thema: 'diepzee' }
      ] }
  ];

  // k = klasse: zoogdier, vogel, reptiel, amfibie, vis, ongewerveld. p = punten (10 gewoon, 20 lastig te vinden).
  const D = (id, gebied, naam, emoji, k, feit, extra) => Object.assign({ id, gebied, naam, emoji, k, feit, p: 10 }, extra || {});
  const LASTIG = { p: 20, lastig: true };

  const DIEREN = [
    // Flamingovijver
    D('flamingo', 'flamingo', 'Chileense flamingo', '🦩', 'vogel', "Flamingo's zijn roze door wat ze eten: kleine kreeftjes en algen vol kleurstof. Zonder dat eten worden ze bijna wit."),

    // Reptielenhuis
    D('gaviaal', 'reptielen', 'Onechte gaviaal', '🐊', 'reptiel', 'Deze krokodil heeft een heel smalle, lange snuit. Daarmee klapt hij onder water bliksemsnel dicht op een vis.'),
    D('dwerggekko', 'reptielen', 'Williams dwerggekko', '🦎', 'reptiel', 'Hij is niet groter dan je pink. De mannetjes zijn felblauw, de vrouwtjes groenbruin.', LASTIG),
    D('pijlgifkikker', 'reptielen', 'Blauwe pijlgifkikker', '🐸', 'amfibie', 'In het wild is hij giftig door de mieren die hij eet. In de dierentuin krijgt hij ander eten en is hij niet giftig.'),
    D('schilderskikker', 'reptielen', 'Schilderskikker', '🐸', 'amfibie', 'Hij ziet eruit alsof iemand met een kwast vlekken op zijn rug heeft geschilderd.', LASTIG),
    D('scheltopusik', 'reptielen', 'Scheltopusik', '🐍', 'reptiel', 'Lijkt een slang, maar is een hagedis zonder poten. Hij kan met zijn ogen knipperen; een slang kan dat niet.', LASTIG),
    D('reuzenschildpad', 'reptielen', 'Aldabra-reuzenschildpad', '🐢', 'reptiel', 'Hij kan meer dan 100 jaar oud worden en weegt soms meer dan 200 kilo: zo zwaar als drie volwassenen.'),

    // Vogelhuis
    D('kroonduif', 'vogels', 'Victoria-kroonduif', '🕊️', 'vogel', 'Een van de grootste duiven ter wereld, met een kroon van kanten veertjes op zijn kop.'),
    D('jaarvogel', 'vogels', 'Gewone jaarvogel', '🐦', 'vogel', 'Het vrouwtje metselt zichzelf met modder in een boomholte in. Het mannetje geeft haar eten door een smal spleetje.'),
    D('toekan', 'vogels', 'Reuzentoekan', '🐦', 'vogel', 'Zijn enorme snavel is hol en licht, en werkt als airco: als het warm is, geeft hij er warmte mee af.'),
    D('arassari', 'vogels', 'Groene arassari', '🐦', 'vogel', 'Een klein familielid van de toekan. Ze slapen met een paar tegelijk in een boomholte, met hun staart over hun rug geklapt.', LASTIG),
    D('hop', 'vogels', 'Hop', '🐦', 'vogel', 'Als hij schrikt of opgewonden is, zet hij de veren op zijn kop open als een waaier.'),
    D('tureluur', 'vogels', 'Tureluur', '🐦', 'vogel', 'Hij heet zo omdat hij "tjuu-luu" roept. Je kunt hem ook gewoon in Nederland in de wei zien, herken hem aan zijn rode poten.'),
    D('ara', 'vogels', 'Blauwkeelara', '🦜', 'vogel', 'In het wild leven er nog maar een paar honderd, alleen in Bolivia. Dierentuinen helpen ze te redden.'),

    // Insectarium
    D('wandelendetak', 'insecten', 'Reuzenwandelende tak', '🦗', 'ongewerveld', 'Lijkt op een droog, stekelig blad. Als hij schrikt, krult hij zijn achterlijf omhoog alsof hij een schorpioen is.', LASTIG),

    // Apenhuis en apenverblijven
    D('slingeraap', 'apen', 'Zwarte slingeraap', '🐒', 'zoogdier', 'Zijn staart werkt als een vijfde hand: hij kan er zelfs een pinda mee oppakken.'),
    D('kuifmakaak', 'apen', 'Zwarte kuifmakaak', '🐒', 'zoogdier', 'Hij komt alleen voor op het eiland Sulawesi en heeft een echte punkkuif op zijn kop.'),
    D('gibbon', 'apen', 'Goudwanggibbon', '🐒', 'zoogdier', 'Alle jongen worden goudgeel geboren en worden dan zwart. De vrouwtjes worden later weer goudkleurig. Elke ochtend zingen ze samen een lied.'),
    D('mandril', 'apen', 'Mandril', '🐒', 'zoogdier', 'Het mannetje heeft de kleurrijkste snuit van alle apen: knalrood en blauw.'),
    D('chimpansee', 'apen', 'Chimpansee', '🐒', 'zoogdier', 'Chimpansees maken gereedschap: met een stokje vissen ze termieten uit een termietenheuvel.'),
    D('luiaard', 'apen', 'Tweevingerige luiaard', '🦥', 'zoogdier', 'Hij slaapt zo’n 15 uur per dag en gaat maar ongeveer één keer per week naar de wc. Goed zoeken, hij hangt vaak stil hoog in de bomen!', LASTIG),

    // Kerbertterras / Madagaskar en kleine zoogdieren
    D('ringstaartmaki', 'madagaskar', 'Ringstaartmaki', '🐒', 'zoogdier', 'Mannetjes wrijven geurtjes op hun gestreepte staart en zwaaien die naar elkaar: een echt stinkgevecht!'),
    D('vari', 'madagaskar', 'Rode vari', '🐒', 'zoogdier', 'Een van de luidste dieren van het regenwoud: je hoort zijn geroep van heel ver.'),
    D('stokstaartje', 'madagaskar', 'Stokstaartje', '🐾', 'zoogdier', 'Er staat altijd eentje op wacht op een hoog plekje terwijl de rest naar eten zoekt. Ziet hij gevaar, dan piept hij.'),
    D('grootoorvos', 'madagaskar', 'Grootoorvos', '🦊', 'zoogdier', 'Met zijn enorme oren hoort hij kevers en termieten onder de grond kruipen.', LASTIG),
    D('kleinepanda', 'madagaskar', 'Kleine panda', '🐾', 'zoogdier', 'Hij heeft een extra "duim" (een verlengd botje in zijn pols) om bamboe vast te houden.'),
    D('wasbeer', 'madagaskar', 'Wasbeer', '🦝', 'zoogdier', 'Hij wast zijn eten niet echt: hij betast het in het water, omdat zijn voorpootjes nat nog beter voelen wat het is.'),
    D('otter', 'madagaskar', 'Kleinklauwotter', '🦦', 'zoogdier', 'De kleinste otter ter wereld. Ze jongleren graag met steentjes, gewoon voor de lol.'),

    // Gorillahuis
    D('gorilla', 'gorilla', 'Westelijke laaglandgorilla', '🦍', 'zoogdier', 'Een volwassen mannetje heet een zilverrug, door de grijze haren op zijn rug. Hij is de baas van de groep.'),

    // Roofdieren
    D('jaguar', 'roofdieren', 'Jaguar', '🐆', 'zoogdier', 'De jaguar heeft de sterkste beet van alle katten en is, anders dan de meeste katten, dol op zwemmen.'),
    D('leeuw', 'roofdieren', 'Leeuw', '🦁', 'zoogdier', 'Het brullen van een leeuw hoor je tot wel 8 kilometer ver.'),
    D('wolf', 'roofdieren', 'Hudson Bay wolf', '🐺', 'zoogdier', 'Wolven huilen om de rest van hun roedel te laten weten waar ze zijn.'),

    // Olifanten en Azië
    D('olifant', 'olifanten', 'Aziatische olifant', '🐘', 'zoogdier', 'Een olifant is bijna twee jaar zwanger: langer dan elk ander dier op het land.'),
    D('wrattenzwijn', 'olifanten', 'Visaya-wrattenzwijn', '🐗', 'zoogdier', 'Mannetjes krijgen in de paartijd een lange haarkuif op hun rug, net een punker. Ze komen van de Filipijnen.'),
    D('anoa', 'olifanten', 'Anoa', '🐃', 'zoogdier', 'Het kleinste wilde rund ter wereld, ongeveer zo groot als een grote hond. Hij komt van Sulawesi.'),
    D('kantjil', 'olifanten', 'Kleine kantjil', '🦌', 'zoogdier', 'Een van de kleinste hoefdieren ter wereld, niet groter dan een konijn. Hij verstopt zich graag.', LASTIG),

    // Savanne
    D('giraffe', 'savanne', 'Netgiraffe', '🦒', 'zoogdier', 'Een giraffe heeft net zoveel nekwervels als jij: zeven! Ze zijn alleen heel erg lang.'),
    D('zebra', 'savanne', 'Zebra', '🦓', 'zoogdier', "Er zijn geen twee zebra's met precies dezelfde strepen, net als jouw vingerafdruk."),
    D('koedoe', 'savanne', 'Grote koedoe', '🦌', 'zoogdier', 'Het mannetje heeft lange gedraaide hoorns, als een kurkentrekker.'),
    D('springbok', 'savanne', 'Springbok', '🦌', 'zoogdier', 'Soms springt hij met vier stijve poten recht omhoog. Dat heet "pronken".'),
    D('algazel', 'savanne', 'Algazel', '🦌', 'zoogdier', 'Hij was in het wild helemaal uitgestorven. Dankzij dierentuinen lopen er nu weer algazellen in Afrika.'),
    D('struisvogel', 'savanne', 'Struisvogel', '🐦', 'vogel', 'De grootste vogel ter wereld. Zijn oog is groter dan zijn hersenen!'),
    D('hoornraaf', 'savanne', 'Zuidelijke hoornraaf', '🐦', 'vogel', 'In ARTIS kreeg een hoornraaf een nieuwe snavel uit de 3D-printer.'),
    D('gier', 'savanne', 'Vale gier', '🦅', 'vogel', 'Met zijn scherpe ogen ziet hij van heel hoog in de lucht waar eten ligt.'),

    // Bergen
    D('steenbok', 'bergen', 'Alpensteenbok', '🐐', 'zoogdier', 'Hij klimt op bijna loodrechte rotswanden, dankzij hoeven met een zachte zool die goed grip geeft.'),
    D('vicuna', 'bergen', 'Vicuña', '🦙', 'zoogdier', 'Familie van de lama, met een van de zachtste wollen vachten ter wereld. Hij leeft hoog in de Andes.'),

    // Zuid-Amerika
    D('tapir', 'zuidamerika', 'Zuid-Amerikaanse tapir', '🐗', 'zoogdier', 'Zijn neus en bovenlip vormen samen een kort slurfje waarmee hij blaadjes plukt.'),
    D('capibara', 'zuidamerika', 'Capibara', '🦫', 'zoogdier', 'Het grootste knaagdier ter wereld. Hij kan minutenlang onder water blijven.'),

    // Vijvers en de Ruïne
    D('kraanvogel', 'vijvers', 'Japanse kraanvogel', '🦢', 'vogel', 'Kraanvogels dansen samen: ze springen, buigen en fladderen. Ze wonen bij de Ruïne.'),
    D('pelikaan', 'vijvers', 'Roze pelikaan', '🦤', 'vogel', 'In zijn keelzak past meer dan 10 liter water, een hele emmer vol!'),

    // Pinguïns en zeeleeuwen
    D('pinguin', 'pinguins', 'Afrikaanse pinguïn', '🐧', 'vogel', 'Hij balkt als een ezel. Sinds augustus 2026 wonen ze in een nieuw verblijf.'),
    D('zeeleeuw', 'pinguins', 'Californische zeeleeuw', '🦭', 'zoogdier', 'Hij kan zijn achterflippers naar voren draaien en zo op het land lopen. Een zeehond kan dat niet.'),

    // Australië
    D('wallaby', 'australie', 'Bennett-wallaby', '🦘', 'zoogdier', 'Een pasgeboren wallaby is zo klein als een boon en kruipt meteen naar de buidel van zijn moeder.'),
    D('kasuaris', 'australie', 'Helmkasuaris', '🐦', 'vogel', 'Hij heeft een harde "helm" op zijn kop en kan niet vliegen, maar wel heel hard rennen.'),

    // Vlinderpaviljoen
    D('morpho', 'vlinders', 'Blauwe morpho', '🦋', 'ongewerveld', 'Zijn vleugels zijn eigenlijk niet blauw: piepkleine schubjes kaatsen het licht zo terug dat jij blauw ziet.'),

    // Aquarium
    D('grottenvis', 'aquarium', 'Blinde grottenvis', '🐟', 'vis', 'Hij heeft geen ogen en voelt zijn weg met de trillingen in het water.', { zaal: 'stroomt' }),
    D('maranon', 'aquarium', 'Marañon-pijlgifkikker', '🐸', 'amfibie', 'Zijn felle kleuren betekenen: pas op, ik ben giftig! Zo laten vijanden hem met rust.', { zaal: 'stroomt', p: 20, lastig: true }),
    D('keizersvis', 'aquarium', 'Keizersvis', '🐠', 'vis', 'Jonge keizersvissen hebben een heel ander kleurtje dan de volwassenen, zodat die ze niet wegjagen.', { zaal: 'thuis' }),
    D('poetsgarnaal', 'aquarium', 'Poetsgarnaal', '🦐', 'ongewerveld', 'Hij poetst andere vissen schoon en eet zelfs beestjes uit hun bek. De vissen komen er gewoon voor langs.', { zaal: 'thuis', p: 20, lastig: true }),
    D('zebramurene', 'aquarium', 'Zebramurene', '🐍', 'vis', 'Hij heeft geen scherpe tanden maar platte, om schelpen en krabben te kraken.', { zaal: 'thuis' }),
    D('platvis', 'aquarium', 'Platvis', '🐟', 'vis', 'Een platvis begint als een gewone vis. Later schuift één oog naar de andere kant van zijn kop en gaat hij plat op de bodem liggen.', { zaal: 'thuis' }),
    D('zeester', 'aquarium', 'Zeester', '⭐', 'ongewerveld', 'Raakt een zeester een arm kwijt, dan groeit er een nieuwe aan.', { zaal: 'thuis' }),
    D('kreeft', 'aquarium', 'Kreeft', '🦞', 'ongewerveld', 'Kreeften hebben blauwig bloed in plaats van rood.', { zaal: 'thuis' }),
    D('krab', 'aquarium', 'Krab', '🦀', 'ongewerveld', 'Een krab loopt zijwaarts, omdat zijn poten zo het makkelijkst buigen.', { zaal: 'thuis' }),
    D('zeekat', 'aquarium', 'Zeekat', '🦑', 'ongewerveld', 'Een zeekat heeft drie harten en verandert in een flits van kleur. In het nieuwe Aquarium hebben ze al eitjes gelegd.', { zaal: 'thuis' }),
    D('verpleegsterhaai', 'aquarium', 'Kleine verpleegsterhaai', '🦈', 'vis', 'Ze legt eieren in een leerachtig zakje, dat ook wel een zeemeerminnenbeursje heet.', { zaal: 'thuis' }),
    D('rijstvis', 'aquarium', 'Evers’ rijstvis', '🐟', 'vis', 'Het vrouwtje draagt haar eitjes aan haar buik mee tot ze uitkomen. ARTIS helpt deze zeldzame vis in Indonesië.', { zaal: 'thuis', p: 20, lastig: true }),
    D('halfsnavel', 'aquarium', 'Halfsnavelbekje', '🐟', 'vis', 'Zijn onderkaak is veel langer dan zijn bovenkaak: het lijkt alsof hij maar een halve snavel heeft.', { zaal: 'thuis' }),
    D('salamander', 'aquarium', 'Patzcuaro-salamander', '🦎', 'amfibie', 'Hij blijft zijn hele leven in het water, met pluizige kieuwen buiten aan zijn kop. Hij is ernstig bedreigd.', { zaal: 'thuis' }),
    D('neerkijker', 'aquarium', 'Neerkijker', '🐟', 'vis', 'Zijn voorhoofd is zo steil dat het lijkt of hij altijd naar beneden kijkt. Hij is zilverglanzend en heel plat.', { zaal: 'gestapeld' }),
    D('doktersvis', 'aquarium', 'Blauwe doktersvis', '🐠', 'vis', 'Bij zijn staart zit een vlijmscherp mesje, net als het mesje van een dokter.', { zaal: 'gestapeld' }),
    D('meerval', 'aquarium', 'Roodstaartmeerval', '🐟', 'vis', 'Een reus uit de Amazone: hij kan langer worden dan een volwassen mens.', { zaal: 'rivier' }),
    D('pacu', 'aquarium', 'Zwarte pacu', '🐟', 'vis', 'Hij heeft tanden die op mensentanden lijken. Daarmee kraakt hij noten en zaden die in de rivier vallen.', { zaal: 'rivier' }),
    D('regenboogboa', 'aquarium', 'Braziliaanse regenboogboa', '🐍', 'reptiel', 'Zijn schubben glanzen in het licht in alle kleuren van de regenboog.', { zaal: 'rivier' }),
    D('spatzalm', 'aquarium', 'Spatzalm', '🐟', 'vis', 'Hij springt uit het water om eitjes op een blad te leggen, en spat ze daarna nat met zijn staart.', { zaal: 'rivier', p: 20, lastig: true }),
    D('maanvis', 'aquarium', 'Maanvis', '🐠', 'vis', 'Vader en moeder bewaken samen hun eitjes en wapperen er vers water overheen.', { zaal: 'rivier' }),
    D('trekkervis', 'aquarium', 'Luipaardtrekkervis', '🐠', 'vis', 'Hij kan een stekel op zijn rug vastzetten als een slot, zodat niemand hem uit een rotsspleet kan trekken.', { zaal: 'rif' }),
    D('murene', 'aquarium', 'Murene', '🐍', 'vis', 'Een murene doet de hele tijd zijn bek open en dicht. Dat is niet boos: zo ademt hij.', { zaal: 'rif' }),
    D('pincetvis', 'aquarium', 'Pincetvis', '🐠', 'vis', 'Met zijn lange snuit pikt hij eten uit de kleinste gaatjes in het koraal.', { zaal: 'rif' }),
    D('koraalvlinder', 'aquarium', 'Koraalvlinder', '🐠', 'vis', 'Veel koraalvlinders hebben een nep-oog bij hun staart om vijanden te foppen.', { zaal: 'rif' }),
    D('paling', 'aquarium', 'Europese paling', '🐍', 'vis', 'Om eitjes te leggen zwemt hij duizenden kilometers, helemaal naar de Sargassozee bij Amerika.', { zaal: 'buren' }),
    D('voorn', 'aquarium', 'Voorn', '🐟', 'vis', 'Een van de gewoonste vissen in Nederlandse sloten. Herken hem aan zijn rode ogen.', { zaal: 'buren' }),
    D('boomkikker', 'aquarium', 'Boomkikker', '🐸', 'amfibie', 'Felgroen en met zuignapjes aan zijn tenen, waarmee hij zelfs tegen glas op klimt.', { zaal: 'buren' }),
    D('bittervoorn', 'aquarium', 'Bittervoorn', '🐟', 'vis', 'Hij legt zijn eitjes in een levende zoetwatermossel. Daar zijn ze veilig.', { zaal: 'buren', p: 20, lastig: true }),
    D('kogelvis', 'aquarium', 'Mbu-kogelvis', '🐡', 'vis', 'Een van de grootste kogelvissen uit zoet water. Bij gevaar blaast hij zich op als een ballon.', { zaal: 'overal' }),
    D('zeeegel', 'aquarium', 'Zee-egel', '🦔', 'ongewerveld', 'Hij loopt over de bodem op honderden piepkleine zuigvoetjes.', { zaal: 'overal' })
  ];

  // Dieren die maar een tijdje te vinden zijn: jongen, zwangere dieren, seizoen. Extra punten.
  const BIJZONDER = [
    { id: 'b-olifantkalf-2026', gebied: 'olifanten', naam: 'De olifantenkalfjes', emoji: '🐘', soort: 'jong', p: 40, van: '2026-01-01', tot: '2027-03-31', k: 'zoogdier',
      feit: 'Rond de jaarwisseling 2025-2026 kreeg de kudde twee kalfjes, het eerste op kerstavond. Een babyolifant weegt bij de geboorte zo’n 100 kilo.',
      tip: 'Kijk tussen de poten van de grote olifanten: daar lopen ze vaak.' },
    { id: 'b-scheltopusik-winter-2026', gebied: 'reptielen', naam: 'Scheltopusik in winterrust', emoji: '❄️', soort: 'seizoen', p: 30, van: '2026-12-01', tot: '2027-02-28', k: 'reptiel',
      feit: 'In de winter verstopt de scheltopusik zich en lijkt hij verdwenen. Reptielen kunnen zelf geen warmte maken en houden dan winterrust.',
      tip: 'Lastig! Zoek goed onder bladeren en tussen stenen.' }
  ];

  root.ARTIS_DATA = { GEBIEDEN, DIEREN, BIJZONDER };
  if (typeof module !== 'undefined') module.exports = root.ARTIS_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
