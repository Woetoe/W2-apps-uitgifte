/* W2 Apps — Wat is er nieuw (Instellingen › Wat is er nieuw). Nieuwste uitgave bovenaan.
   Voor Claude-sessies: zet bij elke uitgave naar main een nieuw blok bovenaan, in gewoon Nederlands, voor iedereen
   (niets dat alleen voor Wouter is, geen techniek). datum = 'YYYY-MM-DD'; per punt: [emoji, onderdeel, wat er nieuw is]. */
(function (root) {
  'use strict';
  const NIEUW = [
    {
      datum: '2027-01-01', titel: 'Praten tijdens het spelen, samen door Mokum, en je eigen account',
      punten: [
        ['🎙️', 'Praten terwijl je samen speelt', 'Speel je via internet met iemand, dan staat er een microfoon aan de rand van je scherm. Tik erop en jullie horen elkaar, in elk spel met een spelcode. Nog een tik zet je microfoon uit. Je kunt de knop verslepen. Op Android heb je hiervoor de nieuwe app-versie nodig.'],
        ['🚗', 'Mokum: zelf autorijden', 'Ga naast een geparkeerde auto stilstaan en tik op Instappen. Er zijn vier soorten, van bestelbus tot sportsedan. Met de nieuwe lichtknop wissel je tussen dimlicht en groot licht.'],
        ['💫', 'Mokum: voorbijgangers vallen om', 'Rijd je iemand aan, dan valt hij om, ziet sterretjes, staat op en moppert. Het kost je twee euro.'],
        ['🏛️', 'Mokum: park Frankendael', 'Het grote huis met zijn stijltuin en trouwzaal, de kas, de kerk aan de Middenweg en de supermarkt aan de Nobelweg zijn nagebouwd. Het huis en de supermarkt kun je in.'],
        ['👥', 'Mokum: samen rijden', 'Kies in het menu Samen rijden en deel je stad. Met hooguit zes koeriers rijden jullie door dezelfde straten, elk op je eigen telefoon. Race tegen elkaar door vijf poorten.'],
        ['🏁', 'Mokum: nieuwe opdrachten', 'Race tegen Sem, breng iemand achterop weg zonder te hobbelen, haal de tassendief in of zoek een weggelopen hond. Je vindt ze in het menu bij Opdrachten.'],
        ['🛠️', 'Mokum: sparen in de Garage', 'Koop met je verdiende geld een snellere motor, betere remmen, een kleur, een helm, een toeter of een eigen boot.'],
        ['💨', 'Mokum: glijden met turbo', 'Houd gas en rem samen vast in de bocht en laat dan los: je schiet weg. Met bandensporen, een beter motorgeluid en een telefoon die meetrilt.'],
        ['🚪', 'Mokum: naar binnen', 'Bij het groene bordje kun je naar binnen: praat met Sjaan in het café, bespeel het orgel in de Muiderkerk of bekijk je scooter in de zaak van Rijk.'],
        ['🏘️', 'Mokum: gevels van Oost', 'De Dapperstraat heeft nu zijn witte erkers en balkons, de Javastraat zijn brede ramen, de Linnaeusstraat zijn deftige gevels, en het grote museum zijn twee torens.'],
        ['🗣️', 'Mokum: mensen die praten', 'Je hoort de mensen nu ook praten. Voorbijgangers zwaaien, zitten op een bankje, laten hun hond uit en hebben overal iets over te zeggen.'],
        ['🟡', 'Mokum: judobanden', 'Win twee partijtjes en je krijgt een nieuwe band, met een nieuwe worp erbij. Er zijn nu zes worpen, meer tegenstanders, en je kunt een houdgreep winnen.'],
        ['✌️', 'Vingerspel', 'Over elkaar heen schuiven haalt niemand meer uit het spel. Iedereen blijft meedoen en het aftellen loopt door.'],
        ['🪪', 'Je speler is je account', 'Heb je een naam en een avatar, dan ben je vanzelf aangemeld. Geen wachtwoord, geen e-mail. Alles blijft werken zoals je gewend bent.'],
        ['🔒', '18+ gaat open via Wouter', 'Het pakket Pikant 18+ in Explosie werkt pas als Wouter dat voor jou heeft aangezet. Vraag het hem even.'],
        ['🧒', 'Toestel van een kind', 'Speelt er een kind op dit toestel? Zet dat aan bij Jouw speler. Dan verdwijnt alles voor 18+ en gaat de chat in het kasteel uit.'],
        ['🏺', 'Mokum: Ludo en zijn antiek', 'Rij naar de kop van het KNSM-eiland (kies op de kaart: Kop KNSM). Daar staat Ludo met een tafel vol oude spullen. Doe een potje van vijf vragen, of luister naar zijn speech.'],
        ['🏢', 'Mokum: het KNSM-eiland in het echt', 'Het grote ronde gebouw op de kop, met de binnentuin waar je in kunt rijden en de witte huizen langs het water. Ook de andere bekende gebouwen hebben hun eigen gevel.'],
        ['🧭', 'Mokum: kaart met navigatie', 'Tik op het kaartje, kies een plek of straat en tik op Navigeer. De pijl wijst de weg en je ziet waar je links- of rechtsaf moet. De tijd van je klus staat zolang stil.'],
        ['🥋', 'Mokum: judo boven in het Oosterparkhuis', 'Ga naar binnen, neem de trap en stap de mat op bij Ed van Fuyiama. Oefen je worpen met Daan, of doe een partijtje: kijk wat hij doet en kies de worp die past.'],
        ['🌳', 'Mokum: het Oosterpark', 'De bomen staan op hun echte plek, met hun echte hoogte en kroon. Met parkpaden, struiken, banken, gevallen blad, de fontein en hardlopers.'],
        ['🚊', 'Mokum: pak de tram', 'Ga bij een halte staan, tik op Pak tram en kies waar je heen wilt, ook naar het KNSM-eiland. Je kijkt voorin mee.'],
        ['🏝️', 'Mokum: Java-eiland en KNSM-eiland', 'Rij over de Panamalaan en de Verbindingsdam naar de eilanden, langs de schepen aan de kade. Je kunt er ook varen.'],
        ['⛵', 'Mokum: varen over de grachten', 'Rij naar een blauw steigerbord en stap met scooter en al aan boord. Vaar over de Singelgracht, de Nieuwe Vaart en de Ringvaart, onder de bruggen door, en bezorg bij woonboten.'],
        ['⛪', 'Mokum: Linnaeusstraat en Middenweg', 'Met de Muiderkerk, alle cafés met hun terras, de tramhaltes, het Linnaeushof en park Frankendael.'],
        ['🚲', 'Mokum: echte Nederlandse straten', 'Rijbaan, rood fietspad en stoep met een stoeprand, precies zoals ze in Amsterdam-Oost liggen. Auto’s blijven op de rijbaan en fietsers op het fietspad. De stad is ook groter: van het OLVG en de Javastraat tot Oostpoort en de Watergraafsmeer.'],
        ['📦', 'Mokum: een verhaal', 'De kaasmeisjes van de Dappermarkt geven je een doos mee, en die komt overal terecht behalve waar hij hoort. Praat met de buurt, kies zelf je antwoord en ontdek een van de twee eindes. Je komt ook langs Ed van judo Fuyiama, in het Oosterparkhuis.'],
        ['🐟', 'Mokum: de echte markt', 'Vis op het Dapperplein, kaas op de hoek van de Commelinstraat, döner bij de Mauritskade. Elke kraam heeft zijn eigen waar, en er staat iemand achter.'],
        ['🛵', 'Mokum: ronder en soepeler', 'De scooter, de auto’s en de tram zijn niet meer hoekig, het beeld is scherper en je haalt je spullen op bij winkels die er echt zitten. Je kijkt nergens meer door een huis heen.'],
        ['🛍️', 'Mokum: winkelen in Oostpoort', 'Rij door de winkelstraatjes van Oostpoort, met etalages en lantaarns. De winkels zitten op hun echte plek.']
      ]
    },
    {
      datum: '2026-12-30', titel: 'Mokum bij Nacht, je hardlooproute op de kaart en recept naar lijst',
      punten: [
        ['🛵', 'Nieuw spel: Mokum bij Nacht', 'Rij op je scooter door het echte Amsterdam-Oost: Dappermarkt, Oosterpark en Muiderpoort. Begin als krantenbezorger en werk je in vijf levels omhoog. Het laatste level is de onderwereld; dat zet je op het startscherm uit voor kinderen.'],
        ['🏘️', 'Kasteel: het dorp opgeknapt', 'Elke straat heeft nu zijn eigen bestrating en bomen, en onderaan een dwarsstraat met borden naar de straat ernaast. De knoppen staan bovenin, zodat er niets meer over de huizen ligt.'],
        ['🪧', 'Kies zelf je straatnaam', 'Woon je in een straat, dan mag je de naam veranderen. Tik bovenin op de straatnaam en dan op Naam van jouw straat veranderen.'],
        ['🚪', 'Een poort naar het dorp', 'In de Grote Hal zit nu een brede groene poort met Naar het dorp erop.'],
        ['🗺️', 'Hardlopen: je route op de kaart', 'Liep je met gps? Open een run en haal je route op. De lijn kleurt mee met je tempo, je hartslag of allebei samen, met een bolletje per kilometer. Tik op de kaart voor het hele scherm.'],
        ['❤️', 'Hardlopen: hartslag en tempo samen', 'Zie welke hartslag bij welk tempo hoort, en of je hetzelfde tempo nu met een lagere hartslag loopt dan een maand geleden.'],
        ['🏃', 'Hardlopen: je horloge beter gelezen', 'De app kon het eerste stukje van je run missen, en soms de hele hartslag. Dat is aangepast. Installeer daarvoor de nieuwe app-versie; je runs van de laatste 30 dagen worden dan nagekeken.'],
        ['🏰', 'Oude speler terugzetten', 'Nieuwe of gewiste telefoon en geen back-up? Vraag Wouter om je spelercode en vul die in bij Jouw speler. Je kamer, spullen, punten en dieren in het kasteel zijn dan weer van jou.'],
        ['🛒', 'Nieuw: Recept naar lijst', 'Plak een of meer receptlinks, of een heel WhatsApp-bericht. Je krijgt één boodschappenlijst voor alle recepten samen, voor het aantal personen dat je kiest. Je vindt het bij Samen, Eten & drinken.'],
        ['🇺🇸', 'Ook Amerikaanse recepten', 'Cups, pounds en ounces worden gram en milliliter, en bekende ingrediënten staan er in het Nederlands.'],
        ['👩‍🍳', 'Koken in stappen', 'Na de boodschappen zie je per recept een genummerd stappenplan dat je kunt afvinken.'],
        ['📋', 'Boodschappenlijst plakken', 'Plak een heel lijstje in het invulveld van een lijst en elke regel wordt een eigen item.']
      ]
    },
    {
      datum: '2026-12-29', titel: 'Eenhoorn kleurboek, Wereldprik op straatniveau en een updateknop op tv',
      punten: [
        ['🎪', 'W2 TV: gerepareerd', 'Hoffeest stond op sommige tv\'s te groot in beeld, en bij Barricade lag er een wit vlak over het bord. Allebei opgelost, en alle spellen op de tv zijn nagekeken.'],
        ['📺', 'W2 TV: knop Update', 'Voortaan werk je W2 TV bij met één druk op de knop, rechtsboven op het startscherm. Installeer hem daarvoor nog één keer zelf via Downloader.'],
        ['🦄', 'Nieuw: Eenhoorn kleurboek', 'Een kleurspel voor peuters en kleuters. Kies een verftube en tik op het vlak dat erbij hoort. Het begint met kleuren en gaat via tellen, cijfers en letters naar sommetjes. Je telefoon leest alles voor. Je vindt het bij Spellen, Voor jezelf.'],
        ['🌍', 'Wereldprik: veel meer detail', 'Zoom in en de kaart wordt steeds preciezer: kust, meren, bos, steden, wegen en uiteindelijk straten en huizen. De kaart komt van OpenStreetMap. Zonder internet speel je gewoon door met de kaart die je had.'],
        ['📍', 'Wereldprik: namen na je prik', 'Heb je geprikt, dan verschijnen de namen van plaatsen, wateren en straten. Zo zie je precies waar je zat.'],
        ['🌙', 'W2 TV: Huisscherm', 'Ook ’s nachts open je de instellingen nu gewoon met OK.']
      ]
    },
    {
      datum: '2026-12-28', titel: 'Tv kijken, negen dingen speciaal voor de tv, en al je spellen op tv',
      punten: [
        ['🎤', 'Voor de tv: met een groep', 'W2 Quizavond, De Veiling, Wie van ons? en Proeverij. De tv is het grote scherm, je telefoon je geheime scherm. Eén keer de code scannen en je blijft de hele avond meedoen.'],
        ['🦹', 'Voor de tv: met z’n tweeën', 'Samen Kraken (jullie weten elk maar de helft), Kasteelkeuken (samen koken met controllers) en Wat kijken we? (vegen tot jullie het eens zijn).'],
        ['🎪', 'Voor de tv: Hoffeest', 'Een bordspel vol minispellen voor één tot vier spelers met een controller. Dobbel over drie borden, verzamel kronen en versla elkaar in 18 korte spelletjes. Computers vullen lege plekken aan.'],
        ['🏡', 'Voor de tv: Huisscherm', 'Klok, weer, weekmenu, boodschappen, aftellen en je eigen foto’s als de tv even niets doet. Foto’s stuur je vanaf je telefoon.'],
        ['🍿', 'Ook zonder tv', 'Samen kiezen wat je kijkt vind je in Filmscore, blind proeven in Bierkeuze en de Wijnkelder.'],
        ['📺', 'Alles op je tv', 'Op W2 TV staan nu alle spellen, Samen en je persoonlijke onderdelen. Installeer W2 TV opnieuw voor de nieuwste versie.'],
        ['🔑', 'Inloggen op je tv', 'Ga op je telefoon naar Instellingen › W2 op tv en typ de code die op je tv staat. Je lijsten en je voortgang in spellen gaan mee, versleuteld. Je Kluis blijft op je telefoon.'],
        ['🎮', 'Spelen met controllers', 'Koppel een PS5- of Xbox-controller aan je Chromecast. In Dampoe Wars en Kronkel speel je met twee controllers tegen elkaar. In het kasteel loop je met de stick. In andere spellen beweeg je er een aanwijzer mee.'],
        ['📡', 'Kijken in W2 TV', 'Eén scherm met je zenders, het voetbal, je kijklijst uit Filmscore en je apps. Plak je IPTV-link op je telefoon bij Instellingen › W2 op tv; dubbele zenders worden samengevoegd. Netflix, Viaplay en andere diensten openen in hun eigen app. Installeer W2 TV hiervoor opnieuw.'],
        ['💥', 'Kasteel: een zweep', 'Te koop in de winkel bij Avatar. Doe hem aan bij Spullen en tik op 😀 › Zweep knallen. Iedereen in de zaal ziet het, en hoort de knal als zijn geluid aan staat.'],
        ['📱', 'Samen voor de tv', 'Kronkel, Teken & Raad en Weerwolven: de tv is het grote scherm. Scan de code en je doet mee met je telefoon.'],
        ['🚧', 'Nieuw spel: Barricade', 'Loop met je pion naar de kroon, stuur anderen naar huis en zet barricades op hun weg. Met 2 tot 4 spelers: tegen de computer, samen op één telefoon of ieder op zijn eigen telefoon.'],
        ['🃏', 'Nieuw spel: Pesten', 'Het bekende kaartspel voor 2 tot 8 spelers. Zeven is kleven, acht is wacht, en vergeet niet "Laatste kaart!" te roepen. De huisregels pas je aan met het tandwiel.'],
        ['⛸️', 'Sport live: schaatsen', 'Je ziet nu per afstand wie er op het podium staat, met de tijden. Dat komt van Wikipedia, waar vrijwilligers het tijdens het toernooi bijhouden. In de Android-app staan ook de laatste schaatskoppen van de NOS erbij.'],
        ['🔔', 'Melding bij elke uitslag', 'Zet hem aan bij Sport live, tabblad Schaatsen. Je telefoon kijkt ongeveer elk kwartier of er een uitslag bij is. Alleen op Android, en installeer eerst de nieuwe app-versie.'],
        ['🎱', 'Sport live: snooker', 'De hele kalender van het seizoen, met wat nu bezig is, wat eraan komt en wie er won. Tik op een toernooi voor het schema.'],
        ['🟡', 'Sport live: biljart', 'Driebanden met beurten, moyenne en hoogste serie, en ook kader, artistiek, pool en Engels biljart. Het zijn uitslagen, niet live. Een knop brengt je naar de live standen.'],
        ['🔍', 'Bolwerk: wat werkt tegen wie?', 'Tik op een vijand (in de lijst Vijanden, bij de volgende golf of op het veld) en je ziet welke torens goed tegen hem zijn, en welk pad je tot welke stap volgt.'],
        ['👑', 'Bolwerk: symbolen', 'Vliegende, verborgen en gepantserde vijanden en bazen dragen nu een symbool. Zie je hetzelfde symbool bij een toren, dan kan die er iets tegen. Bij een upgrade zie je welk symbool erbij komt.']
      ]
    },
    {
      datum: '2026-12-27', titel: 'W2 op je tv, een dorp bij het kasteel en drie nieuwe kaartspellen',
      punten: [
        ['📱', 'Eerst even bijwerken', 'Installeer de nieuwe app-versie voor de verjaardagen in de widget. De app is ook een stuk kleiner: ongeveer 46 in plaats van 63 MB.'],
        ['📺', 'W2 op je tv', 'Er is nu een aparte app voor tv\'s met Google TV. De tv stelt de vragen van de Pubquiz, jullie scannen de code en antwoorden op je telefoon. En je speelt de Retrokelder met je afstandsbediening.'],
        ['🏘️', 'Kasteel: het dorp', 'Iedereen heeft nu een eigen huis met een vast huisnummer en zijn hele naam erop. In elke straat staan zes huizen, en voor nieuwe mensen is er altijd plek. Binnen is je kamer gewoon zoals je hem had.'],
        ['🎨', 'Kasteel: jouw huis', 'Bepaal zelf hoe je huis eruitziet: vorm, hoogte, gevel, kleur, ramen, voordeur, voortuin en iets extra\'s zoals een balkon of kunst op de gevel.'],
        ['🐴', 'Kasteel: paard en wagen', 'In elke straat staat een paard en wagen klaar. Eén tik en je bent in het kasteel.'],
        ['🔨', 'Bolwerk: bouwen', 'Door de torens scrollen gaat nu gewoon goed en er blijft niets meer hangen. De torens staan in groepen, met bovenaan wat je het laatst bouwde. Houd een toren even vast om hem naar het veld te slepen.'],
        ['⚖️', 'Bolwerk: torens', 'Eén soort toren wint niet meer alles. De Ballista is nu echt voor bazen, en elke volgende kost meer. De Kraken grijpt meer vijanden en maakt ze nat, zodat je andere torens harder raken.'],
        ['👻', 'Bolwerk: verborgen vijanden', 'Een Boogschutter met Valkenoog ziet ze nu ook, en een Vaandeldrager met Uitkijkpost laat alle torens om zich heen ze zien.'],
        ['🌍', 'Wereldprik', 'Een nieuwe kaart: echte satellietfoto’s, zonder getekende boompjes en bergen, met een strakke kust. De bol draait en zoomt vloeiend, ook als je dichtbij bent. Staat je speld net verkeerd? Sleep hem naar de goede plek. Twee keer snel tikken zoomt in.'],
        ['🏰', 'Bolwerk', 'Zoom in met twee vingers of het vergrootglas, handig als je je telefoon rechtop houdt. Bij de golfknop zie je wat eraan komt, met een waarschuwing als je er nog geen toren tegen hebt. Verkopen gaat niet meer per ongeluk.'],
        ['🔤', 'Woordbord', 'Tik op een vakje en dan je letters achter elkaar: ze komen vanzelf op hun plek. Je kunt de letters in je rek nu ook verschuiven.'],
        ['🐉', 'Aetherium', 'Sleep je kaart naar het bord en zie per vak hoeveel kaarten je pakt (uit te zetten met 💡). Je kunt halverwege weg zonder op te geven, en een gewonnen kaart raak je niet meer kwijt.'],
        ['🕹️', 'Retrokelder', 'Na een pauze telt het spel eerst af. Bij Blokkenval zie je de volgende drie blokken en kun je met je vinger op het veld spelen. Python glijdt nu soepel over het scherm.'],
        ['👉', 'Wie is er aan de beurt?', 'Elk spel waarin je om de beurt speelt heeft nu bovenaan een balk. Groen is jij, grijs is wachten op de ander. Speel je tegen andere mensen, dan zie je het ook groot in beeld zodra je aan de beurt bent.'],
        ['🕹️', 'Arcadehal in het kasteel', 'De Arcadehal in de kelder is groter en heeft acht duelkasten. Ga zitten, en zodra er iemand aanschuift begint het spel vanzelf: IJshockey, Blokkenduel, Python-duel, Kronkel, Dampoe Wars, Biljart, Backgammon en Kroonrijk.'],
        ['🏒', 'Arcadeduel', 'Drie nieuwe snelle spellen tegen elkaar: IJshockey, Blokkenduel (volle rijen sturen rijen naar de ander) en Python-duel (twee slangen in één veld). Met twee telefoons of tegen de computer. IJshockey en Python-duel kunnen ook samen op één telefoon.'],
        ['🎨', 'Teken & Raad', 'Vlakken opvullen, zelf de dikte kiezen, een stift, een spuitbus, vormen, 45 kleuren en zelf kleuren mengen. Per ongeluk gewist? Met Terug haal je je tekening terug.'],
        ['🖼️', 'Vrij tekenen', 'Nieuw in Teken & Raad: teken zonder klok en zonder woord. Je tekening blijft staan en je bewaart hem als foto.'],
        ['⌨️', 'Raden op één scherm', 'Typ je een antwoord in Teken & Raad, dan blijven het woord, de tekening en het invulvak samen in beeld.'],
        ['🃏', 'Drie nieuwe kaartspellen', 'FreeCell (alles ligt open, elk potje is te winnen), TriPeaks (lekker snel) en Veertig Rovers (voor doorzetters).'],
        ['👍', 'Kaartspellen met één hand', 'Bij Spider en Patience staan de knoppen nu onderin en liggen de kaarten lager. Ook bij Klaverjassen en Eenhoornkudde heb je je kaarten bij je duim.'],
        ['🔗', 'Onderdelen werken samen', 'Hebben je planten over 3 dagen voeding nodig, dan staat het op de boodschappenlijst. Bij Taken staan je to-do\'s uit Samen, bonnetjes, abonnementen en judo-examen er vanzelf bij.'],
        ['🧳', 'Op reis', 'Planten zegt wie er water nodig heeft voor je gaat en maakt een briefje voor de oppas. Het Weekmenu slaat die dagen over.'],
        ['🎂', 'Verjaardagen', 'Verjaardagen tellen niet meer af. Op de dag zelf zie je het groot op het Overzicht en in de widget.'],
        ['🍺', 'Bierkeuze', 'Kies een recept uit Recepten of plak de tekst, en zie welk bier erbij past, wat er nog lekker bij is en welk bier je kunt kopen, ook bij je eigen speciaalbierwinkel.'],
        ['🧂', 'Smaakmatrix', 'Je eigen combinaties worden nu echt gedeeld in Samen.'],
        ['🎬', 'Filmscore', 'Ontbreekt Rotten Tomatoes of Metacritic, dan zoekt de app ze nu ook op.'],
        ['🏋️', 'Fitness', 'Zet je gewicht van de weegschaal er met één tik in, via een Opdracht op je iPhone (uitleg onder het tandwiel).'],
      ],
    },
    {
      datum: '2026-12-25', titel: 'Zeilen in Sport live',
      punten: [
        ['⛵', 'Sport live', 'Nieuw tabblad Zeilen: de uitslagen van Thies Bosch in de O-jol, de Sneekweek, de jaarranglijst en alle O-jolwedstrijden van 2027.'],
      ],
    },
    {
      datum: '2026-12-24', titel: 'Pubquiz, Biljart, Aetherium, Vrije Trap, Aandelen en nog veel meer',
      punten: [
        ['📱', 'Eerst even bijwerken', 'Voor de radio en een deel van het gereedschap heb je de nieuwe app-versie nodig. De app vraagt er vanzelf om, of ga naar Instellingen › Updates.'],
        ['🐉', 'Aetherium', 'Hofkaarten heet nu Aetherium: 220 nieuwe getekende wezens en 20 tegenstanders. Vóór elk potje kies je met welke 5 kaarten je speelt. Je oude kaarten en hoe ver je was gaan vanzelf mee.'],
        ['⚽', 'Vrije Trap', 'Nieuw spel: veeg vanaf de bal en krul hem over de muur, langs de keeper. Eindeloos, een toernooi of vrij oefenen.'],
        ['📈', 'Aandelen', 'Nieuw bij Persoonlijk: houd je eigen portefeuille bij, met wat hij waard is en wat je erop wint of verliest, een volglijst en de markt. Alles blijft op je eigen telefoon. Voor de koersen heb je de nieuwe app-versie nodig.'],
        ['🏰', 'Kasteelpunten in elk spel', 'Elk spel levert nu kasteelpunten op, ook Snakemunch, High Pressure, de Pubquiz en de partyspellen.'],
        ['🤸', 'Salto met je huisdier', 'Doe je in het kasteel een salto, dan doet je huisdier mee.'],
        ['🍻', 'Pubquiz', 'Eén telefoon stelt de vragen, de rest antwoordt op de eigen telefoon. Elf onderwerpen en een schatronde, of schrijf zelf vragen over jullie eigen familie. Dichtbij of via internet, met hooguit zestien telefoons.'],
        ['🎱', 'Biljart', 'Pool, libre en driebanden. Tegen de computer, samen op één telefoon, of ieder op zijn eigen telefoon. Richt met je vinger, trek de balk naar beneden en laat los.'],
        ['🏰', 'Ontsnap uit het kasteel', 'Een escaperoom voor twee telefoons. Jullie zien allebei iets anders en komen er alleen uit door te praten. Kort met vier kamers, of lang met zeven. De oplossingen zijn elke keer anders.'],
        ['📱', 'Kroonrijk tegen elkaar', 'Bouw allebei tegelijk aan je rijk, ieder op de eigen telefoon. Je ziet alleen wat jouw mensen zien. Kies Met twee telefoons in het menu van Kroonrijk.'],
        ['📅', 'Prikker en Uit eten', 'Nieuw bij Samen. Prik een datum of laat iedereen stemmen, en houd bij waar jullie nog willen eten en hoe het was.'],
        ['🧾', 'Bonnetjes en Abonnementen', 'Bewaar je kassabon met een foto en zie tot wanneer je kunt ruilen en garantie hebt (bij Samen). Bij Persoonlijk zet je je abonnementen op een rij, met wat ze per maand kosten en wanneer je moet opzeggen.'],
        ['🎆', 'Jouw jaar in W2', 'Je jaar in het kort: wat je speelde, liep, keek en dronk. Staat tot half januari op Overzicht, en daarna bij Persoonlijk.'],
        ['🎯', 'Dartbord in het kasteel', 'Hang een dartbord in je kamer. Bezoek ziet je dartcijfers.'],
        ['⚔️', 'Kroonrijk: je leger sturen', 'Drie nieuwe knoppen: Alles, Helft 1 en Helft 2. Stuur je hele leger in één keer weg, of de ene helft naar links en de andere naar rechts. Kies je zelf een groepje, dan deel je dat groepje in tweeën.'],
        ['🎯', 'Darts', 'Acht nieuwe spellen naast 501: Cricket, Rondje bord, Shanghai, Killer, Halveren, Bob’s 27, Hoogste score en Drie op een rij. Tik op het dartbord waar je pijl zit, speel tegen de computer op vijf niveaus en bekijk jullie cijfers. Staat bij Gereedschap.'],
        ['🧰', 'Nog meer gereedschap', 'Nieuw: toernooi maken, scoreblad per ronde, judoklok met houdgreep, stemapparaat voor je gitaar, datums uitrekenen, korting en voordeligste pak, en hoeveel verf, behang of tegels je nodig hebt. De Kiezer maakt nu ook teams.'],
        ['📻', 'Radio', 'Vijftien zenders die doorspelen terwijl je een spel doet of je scherm uitzet, met een balk onderin voor pauze, volgende en uit. Alleen op wifi, dus het kost geen bundel. Je vindt hem bij Persoonlijk, en op iPhone bij Samen.'],
        ['⚽', 'Sport live', 'Nieuw bij Persoonlijk, en op iPhone en laptop bij Samen: voetbal en judo live, F1 met kwalificatie en snelste ronde, en de uitslagen van de grote dartstoernooien. Bekers en toernooien zie je als schema van links naar rechts.'],
        ['🎧', 'Raad de hit', 'Vijf liedjes die op dat moment echt op de radio zijn. Wie hoor je, en hoe heet het? Hoe sneller, hoe meer punten. Je kiest zelf welke zenders meedoen. Staat bij Spellen en werkt nu ook op iPhone en laptop.'],
        ['🎚️', 'Jaarband', 'Uit welk jaar komt het liedje dat nu op de radio is? Draai de naald naar het goede jaar en vul je eigen band. Alleen met drie radiobuizen, of met z\'n achten op één telefoon, waarbij je elkaar kunt storen. Staat bij Spellen › Feest.'],
        ['🧰', 'Gereedschap', 'Allerlei hulpjes bij elkaar: timer, schaaktimer, stopwatch, kompas, waterpas, rekenmachine, rekening delen, darts en scorebord, zaklamp, en een QR-code waarmee bezoek zo op je wifi zit.'],
        ['🔥', 'Spellen', 'Geen winstreeks meer bij spellen waarin het om ver komen gaat: Kroonrijk, Bolwerk, Kroonkogels, Legioen en Mollenoorlog. Bij puzzels en patience heet hij nu Op rij gewonnen. Je kasteelpunten houd je gewoon.'],
        ['👑', 'Kroonrijk', 'Nieuw strategiespel. Laat je hofknechten verzamelen, bouw een rijk op, roep een held op en versla de Molratten en het Zwarte Hof. Tien levels, en losse potjes waarin je zelf je volk kiest. Pas op voor de draak! Installeer de nieuwe app-versie om liggend te spelen.'],
        ['🔮', 'Kroonkogels', 'Schiet parels vanaf de kasteelmuur en houd de blokken tegen. Kronen geven een extra parel. Hoe ver kom jij?'],
        ['🕷️', 'Spider', 'Het bekende kaartspel met acht rijen van heer tot aas. Tik op een kaart of sleep hem, en draai je telefoon voor extra grote kaarten (met de nieuwste app-versie).'],
        ['🖼️', 'Kunstkamer', 'De tweede wereld is open: Oud-Egypte, met vijftien nieuwe levels en vijftien werken voor je museum. Pas op voor de losse vloer: die draagt je maar één keer.'],
        ['🌍', 'Wereldprik', 'Nieuwe werelden: eilanden in de Cariben en beroemde veldslagen. En je kunt de reizen van Darwin, Marco Polo en James Cook volgen.'],
        ['↩️', 'Terug', 'De terugknop brengt je nu overal naar de pagina waar je vandaan kwam, op dezelfde plek. Ook uit een lijst, een spel of het kasteel.'],
        ['🎁', 'Spullen', 'Nieuw bij Samen: wat je ergens hebt gevonden of gezien en wie het zou willen hebben. Een verrassing blijft op je eigen telefoon staan.'],
        ['📋', 'Samen', 'Jullie lijsten staan nu als kleine tegels onder het kopje waar ze bij horen, met het aantal erop. Dat geldt nu ook voor je groepen met anderen. Oude lijsten die al in de Voorraadkast staan, ruim je met één knop op.'],
        ['🔤', 'Woordbord', 'Is de ander aan zet, dan kun je alvast letters op het bord uitproberen. Is de ander even weg, dan speel je gewoon door: je zet komt aan als jullie weer verbonden zijn. En je ziet altijd de laatste zet met de punten.'],
        ['🏰', 'Royal Lounge Castle', 'Zet een echte radiozender op de jukebox in je kamer; bezoek hoort hem ook. Op vrijdagavond draait de feestzender in de Troonzaal. In de winkel staan een buizenradio, een kaarttafel met spin en een rek met kroonkogels.']
      ]
    },
    {
      datum: '2026-12-23', titel: 'Nieuw startscherm, judo-examens, Bak Yourself en Planten',
      punten: [
        ['📱', 'Startscherm', 'Alles staat nu in groepen, dus je scrolt veel minder. Kies zelf je symbolen (Rustig of Plaatjes), zoek een onderdeel met het vergrootglas en zet je vier favorieten bij Snel naar. Een favoriet spel kies je nu door het ingedrukt te houden en op ☆ te tikken.'],
        ['🥋', 'Judo', 'Oefen voor je 1e, 2e of 3e dan. Zie per techniek hoe je ervoor staat, zet er opmerkingen bij, laat een schema maken tot je examen en leer de Japanse termen met kaartjes en vragen.'],
        ['🌍', 'Wereldprik', 'Een veel duidelijkere kaart. Je ziet nu rivieren, bossen, woestijnen en bergen, en hoe verder je inzoomt, hoe meer er verschijnt.'],
        ['📅', 'Planten', 'De app schat de grootte van je pot uit de foto, je kunt je planten in je agenda zetten en er is een widget die laat zien wie water nodig heeft. Installeer daarvoor de nieuwe app-versie.'],
        ['🧁', 'Bak Yourself', 'Zet er een bakrecept in en zie hoeveel je nodig hebt voor jouw eigen bakvorm. Cups worden grammen en alles is afgerond op maten die je gewoon kunt afmeten, ook in de bereiding. Je vindt het bij Samen.'],
        ['🔗', 'Bak Yourself', 'Deel een recept vanuit je browser naar W2 Apps en kies "Bakken in mijn eigen vorm" (in de Android-app).'],
        ['🪴', 'Planten', 'Maak een foto, zet je plant op zijn plek in huis en zie wanneer hij water nodig heeft. Je kiest zelf hoe je herinnerd wilt worden.'],
        ['🍺', 'Bierkeuze en Voorraadkast', 'Opgelost: een link van een recept ophalen werkt nu ook op je telefoon. Installeer daarvoor de nieuwe app-versie als de app erom vraagt.'],
        ['🧱', 'Blokkenval', 'Vier rijen tegelijk geeft nu een flits in regenboogkleuren met je punten in beeld.'],
        ['🏃', 'Hardlopen', 'Runs van je Garmin of Fitbit komen vanzelf in het logboek (Android 14 of nieuwer, met de nieuwste app-versie). Met kilometertijden, hartslag, records en vergelijken met eerdere runs.'],
        ['🏹', 'Bolwerk', 'Sleep torens uit de balk naar het veld, verplaats ze en kies hun richting na het bouwen.'],
        ['🔧', 'Bolwerk', 'Opgelost: het spel liep vast bij de Magiër en de Vulkaan.'],
        ['🎯', 'De Dagelijkse Dosis', 'Bij de dagelijkse challenges telt nu altijd je eerste poging.'],
        ['🐾', 'Royal Lounge Castle', 'Van elk huisdier heb je er nu hooguit één. Had je er twee gekocht, dan krijg je de punten van het dubbele dier terug.'],
        ['💾', 'Back-up', 'De foto\'s van je Drankkast gaan nu ook mee.']
      ]
    },
    {
      datum: '2026-12-22', titel: 'Nieuw kaartspel Hofkaarten, slimmere Bierkeuze en een grotere kamer',
      punten: [
        ['🃏', 'Hofkaarten', 'Nieuw kaartspel op een bord van 3 bij 3: leg je kaart naast die van de ander, en is jouw getal aan die kant hoger, dan wordt zijn kaart van jou. Versla tien hovelingen, van Staljongen Pim tot de Koning van het Kasteel, en verzamel alle 110 kaarten.'],
        ['🍺', 'Bierkeuze', 'Bij je gerecht kijkt de app nu ook naar de geuren uit de Smaakmatrix, zoals citroen, kruiden of noot. Je ziet ze als knopjes die je zelf uit kunt zetten.'],
        ['🛒', 'Bierkeuze', 'Onder het advies thuis staat welk supermarktbier nog beter past, en of het in de aanbieding is bij de Vomar.'],
        ['🔗', 'Bierkeuze', 'Plak een link van een recept en krijg er meteen een bier bij (in de app).'],
        ['🕵️', 'Infiltrant', 'Na het kijken tik je eerst zelf op Klaar, pas dan geef je de telefoon door.'],
        ['🏆', 'De Dagelijkse Dosis', 'Je ziet nu meteen de top 3 per challenge. Tik door voor de top 10 en iedereen die meedeed.'],
        ['📷', 'Bierkeuze en Voorraadkast', 'Na een foto kun je een verkeerd herkend product nu op 0 zetten.'],
        ['🏰', 'Royal Lounge Castle', 'Een biertap, aftelklok, wijnrek of reiskoffers in je kamer laat bezoekers iets van jou zien. Per meubel zet je zelf aan of uit wat ze zien; de reiskoffers staan standaard uit.'],
        ['📐', 'Royal Lounge Castle', 'Kamer te klein? Bij Inrichten koop je voor 500 kasteelpunten een uitbreiding naar 11 bij 11 vakjes, met ruimte voor 80 dingen.'],
        ['🔥', 'Spellen', 'Een gelijkspel tegen de computer breekt je winstreeks niet meer. Verliezen en opgeven nog wel.'],
        ['🧺', 'Voorraadkast', 'Opgelost: bij "Gekocht: in de voorraad" gaf de knop onderaan een foutmelding. Nu gaat wat aan staat gewoon de voorraad in.'],
        ['🍽️', 'Weekmenu', 'Opgelost: bij Weekplan maken zette de knop Maken soms per ongeluk een avond aan of uit.'],
        ['🏰', 'Royal Lounge Castle', 'Is je kasteel op een ander toestel geclaimd, dan zie je dat nu in een melding en kan Wouter het vrijgeven.'],
        ['🧹', 'App', 'Achter de schermen opgeruimd: de app werkt hetzelfde, maar fouten komen nu in het logboek en de code is beter te onderhouden.']
      ]
    },
    {
      datum: '2026-12-20', titel: 'Nieuw feestspel Infiltrant, en Bolwerk met acht nieuwe torens en meesters',
      punten: [
        ['🕵️', 'Infiltrant', 'Nieuw feestspel op één telefoon: iedereen krijgt een geheim woord, maar de infiltrant heeft een net ander woord en Blanco helemaal geen. Zeg om de beurt één woord, stem wie eruit moet en ontmasker de infiltrant. Met ruim 300 woordparen, ook voor kinderen, en je eigen woorden.'],
        ['🔨', 'Bolwerk', 'Bouwen doe je nu via de knop Bouwen. Tikken op het veld zet niets meer neer, zodat je gewoon het hele veld ziet. Na één toren ben je weer uit de bouwstand.'],
        ['🗼', 'Bolwerk', 'Nieuwe torens: de Woudloper in het bos, de Torenwacht op rotsen en muren, en in de smidse een Raketwerper (jij kiest waar hij neerkomt), een Repeteerboog (jij kiest de richting), klemmen op de weg, een Magiër, een Luchtschip en een Tovenaar die torens om hem heen sterker maakt.'],
        ['🥷', 'Bolwerk', 'Verborgen vijanden: daar mikken alleen torens op die ze zien. En op een paar latere kaarten mag je maar een deel van de torens gebruiken.'],
        ['🎖️', 'Bolwerk', 'Meesters: versla genoeg vijanden met een toren, over al je potjes samen, en je speelt een extra sterke laatste upgrade vrij.'],
        ['💎', 'Bolwerk', 'Nieuwe stand Legende (100 golven) voor wie een kaart op moeilijk heeft gewonnen. De late golven zijn zwaarder, goudmijnen leveren minder op naarmate je er meer hebt, en Sterkste schiet nu op de voorste van de sterkste vijanden.']
      ]
    },
    {
      datum: '2026-12-19', titel: 'Spellen ingedeeld, Bolwerk met 20 levels en huisdieren die groeien',
      punten: [
        ['🗼', 'Bolwerk', 'Zes torens vanaf het begin, plus het Griffioennest dat rondvliegt, de Kraken die je op het water bouwt en de Vulkaan op de lava.'],
        ['🗺️', 'Bolwerk', 'Tien nieuwe levels, elk met een eigen draai: een zee langs de kust, een luchtaanval, mist, glad ijs, drie poorten en een drakenburcht. Nieuwe vijanden erbij, en de bazen en upgrades zijn eerlijker afgesteld.'],
        ['🎯', 'Bolwerk', 'De Ballista is nu een echte sluipschutter: hij schiet door pantser en steen en is de beste toren tegen bazen.'],
        ['🕹️', 'Retrokelder', 'Elk spel heeft nu de bediening van de oude kast: een joystick, een draaiknop of een kruis met knoppen. En wie vanuit de Arcadehal speelt, blijft in het kasteel bij de kast staan met zijn score erbij.'],
        ['🗂️', 'Spellen', 'De Spellen-tab is ingedeeld in groepen, met filters en je eigen favorieten bovenaan.'],
        ['🏯', 'Bolwerk', 'Bolwerk ziet er veel mooier uit: liggend vult het veld je hele scherm, en een toren bouw je nu via een pop-up met voorbeeld, zodat je nooit meer per ongeluk iets neerzet.'],
        ['🔄', 'Bolwerk', 'Bolwerk kun je nu ook echt liggend spelen: draai je telefoon en het veld vult je hele scherm. Op Android heb je daarvoor de nieuwe app nodig (Instellingen › Updates).'],
        ['🧔', 'Avatar', 'Avatars hebben geen schaduw meer onder de kin die op een baard leek: geen baard gekozen is nu ook echt geen baard.'],
        ['🐾', 'Royal Lounge Castle', 'Elk huisdier groeit nu op zijn eigen manier. Eerst krijgen ze allemaal een staart, daarna gaat elke soort zijn eigen kant op: de kikker begint als kikkervisje, het draakje gaat vuurspuwen, de uil krijgt een leesbrilletje en de hond een superheldencape.'],
        ['🌱', 'Royal Lounge Castle', 'Tik op je huisdier: je ziet hem nu zoals hij er echt uitziet, met eronder zijn hele groeipad. Tik op een niveau om te zien wat hij dan krijgt en hoeveel dagen verzorgen dat nog is.']
      ]
    },
    {
      datum: '2026-12-18', titel: 'Explosie, de Retrokelder en een grotere Smaakmatrix',
      punten: [
        ['🧨', 'Explosie', 'Nieuw op de Spellen-tab: een partyspel voor 2 tot 16 spelers op één telefoon die rondgaat. Wie het minst ontploft, is Bomvrij.'],
        ['👉', 'Explosie', 'Wie zou…?: na 3, 2, 1 wijst iedereen tegelijk iemand aan, of jullie stemmen om de beurt geheim op de telefoon.'],
        ['💣', 'Explosie', 'Hete bom: noem iets uit de categorie en geef de bom door. Hoe lang de lont is, weet niemand. En in de Teamstrijd noemen twee teams om het hardst.'],
        ['🎉', 'Explosie', 'Vijf pakketten met vragen (Vrienden, Familie, Werk, Gek en Pikant 18+), je eigen vragen, en een kleine opdracht voor wie ontploft. In de kasteelwinkel (📱 Apps) staat een Kruitvat met bom voor je kamer.'],
        ['🕹️', 'Retrokelder', 'Nieuw op de Spellen-tab: de oude computer uit de kelder start op met acht klassiekers: Python, Blokkenval, Ruimtevloot, Tonnenklimmer, Kaasdoolhof, Muurbreker, Eendensprong en Ruimterotsen. Spelen met de pijltjes en knoppen, of door te vegen.'],
        ['🏆', 'Retrokelder', 'Kelderrecords: per spel de beste score van iedereen. Je eigen record verbeteren levert 5 kasteelpunten op, het record van een ander verbreken 15.'],
        ['🏰', 'Royal Lounge Castle', 'Achter de Kerker zit nu de Arcadehal, met een kast per spel. In de winkel (📱 Apps) koop je een oude computer voor je kamer: bezoekers zien daar jouw records.'],
        ['🧪', 'Smaakmatrix', 'Twee keer zoveel ingrediënten, ook veel vegetarisch. Bolletjes laten zien hoe goed iets past, je ziet wat nu in seizoen is, en je kunt zelf combinaties en ingrediënten toevoegen.']
      ]
    },
    {
      datum: '2026-12-14', titel: 'Bolwerk, zes nieuwe spellen, de Smaakmatrix, een vol kasteel en Fitness update 2',
      punten: [
        ['🏯', 'Bolwerk', 'Nieuw spel: verdedig je kasteel tegen slijm, goblins en draken. Bouw torens langs de weg en maak ze sterker, golf na golf. 10 kaarten, 3 moeilijkheden, en in de smidse speel je met sterren nieuwe torens vrij. Je medailles komen in je kamer in Royal Lounge Castle.'],
        ['🎮', 'Spellen', 'Zes nieuwe spellen: Mijnenveger, Patience, Sudoku, Moordoku (los een moord in het kasteel op als een sudoku), Mollenoorlog (molratten met wortelraketten) en Legioen (een Romeinse veldtocht als kaartspel).'],
        ['🔥', 'Spellen', 'Bij spellen tegen de computer zie je je winstreeks, met een ranglijst. Verlies, gelijkspel of opgeven breekt de reeks.'],
        ['🏰', 'Kasteel', 'Elk potje tegen de computer levert kasteelpunten op, winnen meer.'],
        ['🧪', 'Smaakmatrix', 'Nieuw in Samen: welke ingrediënten passen bij elkaar, in procenten, als lijst en mindmap, en wat past bij wat je in huis hebt.'],
        ['🧺', 'Weekmenu', 'Ingrediënten pakken voor je gerecht: de ander ziet in de Voorraadkast dat ze al gebruikt worden.'],
        ['🔔', 'Samen', 'Meldingen per lijst aan of uit, en nu ook op de iPhone (zet de webversie op je beginscherm).'],
        ['🏋️', 'Fitness', 'Een oefening in een schema aanpassen, en sets op tijd, bijvoorbeeld voor planken.'],
        ['🎬', 'Filmscore', 'Rustiger scores, en een knop naar Rotten Tomatoes als die score ontbreekt.'],
        ['🦄', 'Eenhoornkudde', 'Met drie of meer spelers past alles op het scherm van een iPhone.'],
        ['🤝', 'Samen', 'Verdwijnt er ineens veel tegelijk uit een gedeelde lijst, dan vraagt de app eerst of je het wilt terugzetten.'],
        ['🔒', 'Privé', 'Wat je traint, loopt of kijkt is niet meer zichtbaar voor anderen; in het kasteel tellen alleen de punten.'],
        ['📋', 'Fitness', 'Je oude logboek uit je notities plakken: Fitness › tandwiel › Logboek plakken. Je ziet eerst wat er herkend is voordat je importeert.'],
        ['🏅', 'Kasteel', 'Een fitnessmedaille is nu 1 kasteelpunt. Bij Je punten staan de Kroonschuiver, de medailles en de potjes tegen de computer elk op een eigen regel.'],
        ['💾', 'Back-up', 'De automatische back-up raakt je kluis niet meer kwijt als die op slot zit.'],
        ['🏰', 'Royal Lounge Castle', 'Samen spelen aan een speltafel in je kamer: Vijfworp met maximaal 6 spelers, schaken, dammen, Chinees dammen, Woordbord, Zeeslag en Slagveld met z\'n tweeën.'],
        ['🎡', 'Royal Lounge Castle', 'Rad van fortuin in de Kasteeltuin: elke dag één keer draaien voor 5 tot 75 punten.'],
        ['😀', 'Royal Lounge Castle', 'Nieuw bij Doe iets: springen, salto, the worm, boksen, kusje, shotje en een scheetje (vijf verschillende geluiden). Dansen duurt nu tot je gaat lopen.'],
        ['💬', 'Royal Lounge Castle', 'Chatgeschiedenis: 💬 laat alles van vandaag in de zaal zien, met de tijd erbij, en ook gisteren. Een rood getal zegt hoeveel berichten je miste.'],
        ['🎮', 'Royal Lounge Castle', 'Lopen met pijltjes: tik op 🎮 naast de chat. Eén tik is één stap, ingedrukt houden is doorlopen.'],
        ['🐶', 'Royal Lounge Castle', 'Huisdieren groeien zichtbaar mee per niveau, het hondje lijkt nu echt op een hond, en ze zeggen af en toe iets.'],
        ['📝', 'Royal Lounge Castle', 'Feedback geven vanuit het kasteel: tik op jezelf of op de naam van de zaal bovenin.'],
        ['🏋️', 'Fitness', 'Dagcheck voor spierpijn en vermoeidheid op een lichaamsfiguur, subcategorieën bij spiergroepen, tips, Hoe sterk ben je?, 105 medailles (ook kasteelpunten) en een feestje bij een record. Een extra schema telt mee in de training van die dag, en je schema houdt zijn naam.'],
        ['🥃', 'Drankkast', 'Nieuw onder Samen: whisky, rum, gin en alles wat geen wijn of bier is, met foto van het etiket, eigen sterren en hoe vol de fles nog is.'],
        ['📅', 'Woord van de dag', 'Tik op een vakje om daar te typen of een letter te veranderen. Met ␣ laat je een vakje open.'],
        ['📱', 'iPhone', 'Een eigen icoon op je beginscherm: ✎ Aanpassen › 📌 op een tegel.'],
        ['🆕', 'Instellingen', 'Dit lijstje: hier zie je na elke update wat er nieuw is.']
      ]
    },
    {
      datum: '2026-12-13', titel: 'Kroonschuiver in 3D',
      punten: [
        ['👑', 'Kroonschuiver', 'Een echte kast in 3D met fiches van 1, 2 en 5 kasteelpunten. Schud je telefoon om tegen de kast te tikken, maar niet te vaak: TILT!']
      ]
    },
    {
      datum: '2026-12-11', titel: 'Weer, Kroonschuiver en meubels voor elke app',
      punten: [
        ['🌦️', 'Weer', 'Het weer bovenaan het overzicht en als widget, met de regen per kwartier. Weerman Wim vertelt het in het kasteel.'],
        ['👑', 'Kroonschuiver', 'Een muntenschuiver die je wél kunt winnen: elke kroon over de rand is een kasteelpunt.'],
        ['🛋️', 'Royal Lounge Castle', 'Bij 📱 Apps in de winkel een meubel voor elk onderdeel van de app, een fitnessruimte en een halterbank met je zwaarste gewichten.'],
        ['🎤', 'Inspreken', 'Inspreken werkt nu ook op de iPhone.']
      ]
    }
  ];
  const CSS = `.nw h3{margin:0;font-size:16px}.nw .dt{color:var(--muted);font-size:13px;margin:2px 0 8px}
.nw ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px}
.nw li{display:flex;gap:10px;line-height:1.4;font-size:15px}.nw li .e{flex:none;width:24px;text-align:center;font-size:18px}
.nw li b{display:block;font-size:13px;color:var(--muted);font-weight:700}
.nw details{border-top:1px solid var(--line);margin-top:12px;padding-top:10px}.nw summary{cursor:pointer;font-weight:700}
.nw details .uitg{margin-top:12px}`;
  const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const dag = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (x) { return d; } };
  const blok = u => `<div class="uitg"><h3>${e(u.titel)}</h3><div class="dt">${e(dag(u.datum))}</div><ul>${u.punten.map(([em, wat, tekst]) => `<li><span class="e">${e(em)}</span><span><b>${e(wat)}</b>${e(tekst)}</span></li>`).join('')}</ul></div>`;
  /** Zet de lijst in el (Instellingen in de app, instellingen.html in de webversie): nieuwste open, oudere onder "Eerdere updates". */
  function toon(el) {
    if (!el || !root.document) return;
    if (!root.document.getElementById('w2-nieuw-css')) { const st = root.document.createElement('style'); st.id = 'w2-nieuw-css'; st.textContent = CSS; root.document.head.appendChild(st); }
    el.classList.add('nw');
    el.innerHTML = NIEUW.length ? blok(NIEUW[0]) + (NIEUW.length > 1 ? `<details><summary>Eerdere updates</summary>${NIEUW.slice(1).map(blok).join('')}</details>` : '') : '';
  }
  const api = { NIEUW, toon };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.W2Nieuw = api;
})(typeof window !== 'undefined' ? window : globalThis);
