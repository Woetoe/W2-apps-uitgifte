/* Infiltrant — alle woordparen (eigen lijst, niets overgenomen).
   Elk paar lijkt op elkaar maar is net anders: de burgers krijgen het ene woord, de infiltranten het andere.
   Welk woord van het paar bij de burgers hoort, kiest het spel elke keer opnieuw.
   Per regel: "woord | woord". In de browser: window.INFILTRANT_DATA. In node: module.exports. */
(function (root) {
  'use strict';
  const L = s => s.split('\n').map(x => x.trim()).filter(Boolean).map(x => x.split('|').map(w => w.trim()));

  const PAKKETTEN = [
    { id: 'alledaags', naam: 'Alledaags', emoji: '🏠', uitleg: 'Dingen om je heen',
      paren: L(`
Kussen | Deken
Douche | Bad
Lift | Roltrap
Bril | Lenzen
Fiets | Brommer
Paraplu | Regenjas
Wekker | Horloge
Sleutel | Pasje
Tandenborstel | Flosdraad
Koelkast | Vriezer
Bank | Fauteuil
Gordijn | Rolluik
Kaars | Lantaarn
Spiegel | Raam
Trap | Ladder
Krant | Tijdschrift
Brief | Ansichtkaart
Stoel | Kruk
Laptop | Tablet
Oortjes | Koptelefoon
Rugzak | Koffer
Sjaal | Muts
Sokken | Pantoffels
Slippers | Sandalen
Strijkijzer | Föhn
Stofzuiger | Bezem
Wasmachine | Vaatwasser
Schaar | Mes
Pen | Potlood
Plakband | Lijm
Kapper | Barbier
Bakker | Slager
Supermarkt | Markt
Bus | Tram
Trein | Metro
Auto | Taxi
Vliegtuig | Helikopter
Boot | Veerpont
Hotel | Camping
Tent | Caravan
Verjaardag | Bruiloft
Kerstboom | Paasei
Vuurwerk | Sterretje
Ziekenhuis | Huisarts
Tandarts | Orthodontist
Bibliotheek | Boekhandel
Bioscoop | Theater
Museum | Galerie
Kerk | Kasteel
Brug | Tunnel
Postbode | Bezorger
Buren | Collega's
Selfie | Pasfoto
Wifi | Bluetooth
Appje | Mailtje
Wachtwoord | Pincode
Kassabon | Factuur
Boodschappenlijst | Takenlijstje
`) },
    { id: 'eten', naam: 'Eten & drinken', emoji: '🍕', uitleg: 'Van ontbijt tot borrel',
      paren: L(`
Koffie | Thee
Bier | Wijn
Cola | Sinas
Pizza | Lasagne
Patat | Kroket
Frikandel | Bitterbal
Pannenkoek | Poffertjes
Wafel | Stroopwafel
Hagelslag | Pindakaas
Kaas | Boter
Brood | Croissant
Beschuit | Cracker
Appel | Peer
Banaan | Mango
Aardbei | Framboos
Citroen | Limoen
Sinaasappel | Mandarijn
Druif | Rozijn
Tomaat | Paprika
Komkommer | Courgette
Wortel | Pastinaak
Aardappel | Zoete aardappel
Ui | Knoflook
Rijst | Couscous
Spaghetti | Macaroni
Soep | Saus
Ketchup | Mayonaise
Mosterd | Wasabi
Zout | Peper
Suiker | Honing
Chocola | Drop
IJs | Sorbet
Taart | Cake
Koekje | Muffin
Popcorn | Chips
Sushi | Poké bowl
Hamburger | Hotdog
Taco | Burrito
Kip | Kalkoen
Zalm | Tonijn
Garnaal | Kreeft
Mossel | Oester
Haring | Kibbeling
Ei | Omelet
Yoghurt | Kwark
Melk | Karnemelk
Smoothie | Milkshake
Champagne | Prosecco
Whisky | Rum
Gin-tonic | Mojito
Ontbijt | Brunch
Lunch | Picknick
Barbecue | Gourmetten
Fondue | Raclette
Snackbar | Eetcafé
`) },
    { id: 'dieren', naam: 'Dieren & natuur', emoji: '🦊', uitleg: 'Beesten, bloemen en het weer',
      paren: L(`
Hond | Kat
Konijn | Cavia
Hamster | Muis
Paard | Ezel
Koe | Stier
Schaap | Geit
Varken | Everzwijn
Kip | Eend
Uil | Vleermuis
Adelaar | Valk
Duif | Meeuw
Papegaai | Parkiet
Pinguïn | IJsbeer
Leeuw | Tijger
Olifant | Neushoorn
Giraffe | Zebra
Aap | Gorilla
Wolf | Vos
Beer | Panda
Kangoeroe | Koala
Dolfijn | Walvis
Haai | Rog
Krokodil | Alligator
Slang | Hagedis
Kikker | Pad
Schildpad | Slak
Vlinder | Libel
Bij | Wesp
Mier | Termiet
Spin | Schorpioen
Mug | Vlieg
Roos | Tulp
Zonnebloem | Madeliefje
Eik | Beuk
Cactus | Vetplant
Strand | Duin
Bos | Jungle
Berg | Vulkaan
Rivier | Kanaal
Meer | Zee
Regen | Hagel
Sneeuw | IJzel
Onweer | Storm
Regenboog | Zonsondergang
Maan | Ster
`) },
    { id: 'nederland', naam: 'Echt Nederlands', emoji: '🇳🇱', uitleg: 'Dingen die iedereen hier kent',
      paren: L(`
Sinterklaas | Kerstman
Zwarte Piet | Rudolf
Pepernoot | Kruidnoot
Oliebol | Appelflap
Koningsdag | Bevrijdingsdag
Elfstedentocht | Schaatsen
Klompen | Laarzen
Molen | Vuurtoren
Gracht | Sloot
Dijk | Duin
Amsterdam | Rotterdam
Utrecht | Den Haag
Groningen | Friesland
Limburg | Brabant
Texel | Terschelling
Carnaval | Koningsnacht
Kermis | Pretpark
Efteling | Walibi
Rookworst | Gehaktbal
Stamppot | Hutspot
Erwtensoep | Bruine bonen
Drop | Salmiak
Tompouce | Moorkop
Jenever | Advocaat
Fietspad | Stoep
Rijbewijs | Paspoort
Belastingdienst | Gemeente
Bakfiets | Omafiets
Vrijmibo | Borrel
Verjaardagskring | Familiefeest
Gezellig | Knus
Afspraak | Agenda
Polder | Weiland
Haringkar | Frietkraam
Vierdaagse | Marathon
`) },
    { id: 'sport', naam: 'Sport & judo', emoji: '🥋', uitleg: 'Sport, spel en de mat',
      paren: L(`
Judo | Karate
Worp | Houdgreep
Judopak | Kimono
Mat | Ring
Band | Gordel
Scheidsrechter | Coach
Toernooi | Training
Voetbal | Rugby
Tennis | Padel
Badminton | Squash
Hockey | IJshockey
Basketbal | Volleybal
Golf | Midgetgolf
Zwemmen | Duiken
Hardlopen | Wandelen
Fietsen | Spinning
Skiën | Snowboarden
Schaatsen | Skaten
Surfen | Kitesurfen
Boksen | Kickboksen
Yoga | Pilates
Fitness | Crossfit
Dumbbell | Kettlebell
Goal | Basket
Penalty | Vrije trap
Medaille | Beker
Keeper | Verdediger
Stadion | Sporthal
Darten | Biljarten
Schaken | Dammen
Bowlen | Jeu de boules
Formule 1 | Karten
Olympische Spelen | WK
Supporter | Sporter
Warming-up | Cooling-down
`) },
    { id: 'vrijetijd', naam: 'Vrije tijd', emoji: '🎉', uitleg: 'Uitgaan, vakantie en hobby\'s',
      paren: L(`
Festival | Concert
Disco | Kroeg
Karaoke | Open podium
Bordspel | Kaartspel
Puzzel | Kruiswoordpuzzel
Escaperoom | Speurtocht
Film | Serie
Netflix | YouTube
Podcast | Radio
Boek | Luisterboek
Gitaar | Ukelele
Piano | Keyboard
Drums | Djembé
Tekenen | Schilderen
Fotograferen | Filmen
Breien | Haken
Tuinieren | Klussen
Koken | Bakken
Vissen | Varen
Kamperen | Glamping
Strandvakantie | Stedentrip
Wintersport | Zonvakantie
Cruise | Rondreis
Rondvaart | Excursie
Zwembad | Sauna
Massage | Spa
Dierentuin | Aquarium
Kinderboerderij | Hertenkamp
Pretpark | Waterpark
Achtbaan | Reuzenrad
Speeltuin | Klimbos
Picknick | Barbecue
Verkleedfeest | Gala
Vrijgezellenfeest | Bruiloft
Housewarming | Tuinfeest
Videogame | App
Spelcomputer | Gamecomputer
Instagram | TikTok
Influencer | Vlogger
Duiken | Snorkelen
`) },
    { id: 'kinderen', naam: 'Met kinderen', emoji: '🧸', uitleg: 'Makkelijke woorden, ook voor kleintjes',
      paren: L(`
Knuffel | Pop
Lego | Duplo
Glijbaan | Schommel
Zandbak | Strand
Fiets | Step
Bal | Ballon
IJsje | Lolly
Snoep | Chocolaatje
Taart | Cupcake
Prinses | Koningin
Ridder | Piraat
Draak | Dinosaurus
Heks | Tovenaar
Spook | Monster
Robot | Astronaut
Brandweer | Politie
Ambulance | Brandweerauto
Trein | Bus
School | Kinderdagverblijf
Juf | Meester
Krijt | Stift
Schoolplein | Gymzaal
Pyjama | Badjas
Bed | Wieg
Tandenpoetsen | Handen wassen
Verjaardag | Kinderfeestje
Cadeau | Verrassing
Zon | Maan
Sneeuwpop | Sneeuwbal
Kikker | Vis
Poes | Hond
Kuiken | Eendje
Vlinder | Lieveheersbeestje
Appel | Banaan
Zwembad | Badje
`) },
    { id: 'lastig', naam: 'Lastig', emoji: '🧠', uitleg: 'Bijna hetzelfde: voor gevorderden',
      paren: L(`
Jaloezie | Afgunst
Moed | Lef
Geluk | Toeval
Droom | Nachtmerrie
Herinnering | Heimwee
Vriendschap | Liefde
Leugen | Geheim
Ruzie | Discussie
Belofte | Afspraak
Verveling | Geduld
Nieuwsgierig | Bemoeizuchtig
Verlegen | Stil
Zuinig | Gierig
Eerlijk | Direct
Stress | Haast
Regel | Wet
Kunst | Ambacht
Mode | Trend
Wetenschap | Uitvinding
Toekomst | Verleden
Ochtend | Avond
Maandag | Vrijdag
Lente | Herfst
Zomer | Winter
Gefluister | Geroddel
Applaus | Gejuich
Spiegelbeeld | Schaduw
Echo | Galm
Mist | Rook
Vonk | Bliksem
Rimpel | Litteken
Handtekening | Vingerafdruk
Kompas | Landkaart
Sleutel | Slot
Gewicht | Zwaartekracht
`) }
  ];

  const API = { PAKKETTEN };
  root.INFILTRANT_DATA = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
