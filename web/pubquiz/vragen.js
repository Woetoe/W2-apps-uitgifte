/* W2 Apps — Pubquiz: de vragen. Alleen dingen die vaststaan en niet veranderen.
   Per onderwerp: 'vraag|goed|fout|fout|fout'. SCHAT: 'vraag|getal|eenheid' (wie er het dichtst bij zit krijgt de meeste punten). */
(function (root) {
  'use strict';
  const R = String.raw;
  const ONDERWERP = {
    nl: ['Nederland', '🇳🇱', R`
Wat is de hoofdstad van Drenthe?|Assen|Emmen|Meppel|Hoogeveen
Welke provincie is het laatst ontstaan?|Flevoland|Limburg|Zeeland|Drenthe
Hoe heet de hoogste heuvel op het vasteland van Nederland?|Vaalserberg|Sint-Pietersberg|Cauberg|Grebbeberg
Welk Waddeneiland hoort bij Noord-Holland?|Texel|Vlieland|Terschelling|Ameland
In welke stad staat de Domtoren?|Utrecht|Groningen|Delft|Breda
Welke stad heet ook wel de Sleutelstad?|Leiden|Haarlem|Gouda|Zwolle
In welke stad staat de Erasmusbrug?|Rotterdam|Nijmegen|Arnhem|Den Haag
Welk eiland is het grootste van de Waddeneilanden?|Texel|Terschelling|Ameland|Schiermonnikoog
In welke provincie ligt Middelburg?|Zeeland|Zuid-Holland|Noord-Brabant|Utrecht
Welke ramp trof Zeeland in 1953?|De watersnoodramp|Een aardbeving|Een grote brand|Een vliegramp
Welke stad kreeg in 1839 het eerste treinstation, samen met Haarlem?|Amsterdam|Rotterdam|Utrecht|Den Haag
Hoe heet de dijk tussen Noord-Holland en Friesland?|Afsluitdijk|Houtribdijk|Hondsbossche dijk|Brouwersdam
In welke stad ligt museum Boerhaave, over de geschiedenis van de wetenschap?|Leiden|Delft|Utrecht|Haarlem
Welke rivier stroomt door Maastricht?|De Maas|De Rijn|De IJssel|De Waal
In welke stad staat de Martinitoren?|Groningen|Leeuwarden|Zwolle|Deventer
Welke stad is wereldberoemd om blauw-wit aardewerk?|Delft|Tilburg|Gouda|Alkmaar`],
    wereld: ['De wereld', '🌍', R`
Wat is de hoofdstad van Australië?|Canberra|Sydney|Melbourne|Perth
Wat is de hoofdstad van Canada?|Ottawa|Toronto|Montreal|Vancouver
Welk land heeft de vorm van een laars?|Italië|Griekenland|Portugal|Kroatië
Door welke stad stroomt de Seine?|Parijs|Lyon|Brussel|Wenen
In welk land ligt Machu Picchu?|Peru|Mexico|Bolivia|Chili
Wat is de grootste oceaan?|De Grote Oceaan|De Atlantische Oceaan|De Indische Oceaan|De Noordelijke IJszee
Hoe heet de hoogste berg ter wereld boven zeeniveau?|Mount Everest|K2|Kilimanjaro|Mont Blanc
Welke stad ligt in twee werelddelen?|Istanbul|Athene|Caïro|Moskou
In welk land staan de piramides van Gizeh?|Egypte|Soedan|Jordanië|Marokko
Wat is de hoofdstad van Portugal?|Lissabon|Porto|Madrid|Faro
In welk land ligt de vulkaan de Vesuvius?|Italië|IJsland|Griekenland|Spanje
Welk kanaal verbindt de Middellandse Zee met de Rode Zee?|Suezkanaal|Panamakanaal|Kielerkanaal|Kanaal van Korinthe
In welke stad zit de regering van Zwitserland?|Bern|Zürich|Genève|Basel
Bij welk land hoort het eiland Madeira?|Portugal|Spanje|Italië|Frankrijk
In welk land ligt de stad Marrakech?|Marokko|Tunesië|Algerije|Egypte
Welke kleur zit niet in de vlag van Italië?|Blauw|Groen|Wit|Rood`],
    toen: ['Vroeger', '📜', R`
In welk jaar viel de Berlijnse Muur?|1989|1985|1991|1979
Wie zette als eerste mens een voet op de maan?|Neil Armstrong|Buzz Aldrin|Joeri Gagarin|John Glenn
In welk jaar begon de Eerste Wereldoorlog?|1914|1905|1918|1939
Welk schip zonk in april 1912 na een botsing met een ijsberg?|Titanic|Lusitania|Bismarck|Batavia
Welke keizer werd verslagen bij Waterloo?|Napoleon|Caesar|Wilhelm II|Karel de Grote
Welk volk bouwde het Colosseum?|De Romeinen|De Grieken|De Egyptenaren|De Vikingen
In welke stad werd Willem van Oranje in 1584 vermoord?|Delft|Breda|Den Haag|Leiden
In welke stad schreef Anne Frank haar dagboek in het Achterhuis?|Amsterdam|Haarlem|Rotterdam|Den Haag
Wat betekent de afkorting VOC?|Verenigde Oostindische Compagnie|Verbond van Overzeese Contacten|Vereniging Oude Curiositeiten|Vlaamse Oost-Compagnie
In welk jaar eindigde in Nederland de Tweede Wereldoorlog?|1945|1944|1946|1943
Welke koningin regeerde in Engeland van 1837 tot 1901?|Victoria|Elizabeth I|Anne|Mary
Wie zaten er volgens het verhaal verstopt in het paard van Troje?|Griekse soldaten|Romeinse slaven|Egyptische priesters|Perzische ruiters
Welke Romeinse stad verdween in het jaar 79 onder de as?|Pompeii|Carthago|Ravenna|Ostia
Met welke uitvinding wordt Johannes Gutenberg verbonden?|De boekdrukkunst|De stoommachine|Het buskruit|De telescoop
Welke ontdekkingsreiziger bereikte in 1492 Amerika?|Christoffel Columbus|Vasco da Gama|Ferdinand Magellaan|James Cook`],
    eten: ['Eten en drinken', '🍽️', R`
Waar is guacamole vooral van gemaakt?|Avocado|Erwten|Komkommer|Kiwi
Uit welk land komt feta?|Griekenland|Turkije|Italië|Bulgarije
Waarvan wordt tofu gemaakt?|Sojabonen|Rijst|Kikkererwten|Amandelen
Welke noot zit er in marsepein?|Amandel|Walnoot|Hazelnoot|Cashewnoot
Welke kruiderij is de duurste, gemeten per gram?|Saffraan|Vanille|Kardemom|Nootmuskaat
Wat is de basis van hummus?|Kikkererwten|Linzen|Witte bonen|Aubergine
Uit welk land komt pho, een soep met noedels?|Vietnam|Thailand|Japan|China
Uit welk land komt echte champagne?|Frankrijk|Italië|Spanje|Duitsland
Welke groente zit er in tzatziki?|Komkommer|Courgette|Paprika|Selderij
Wat betekent al dente?|Nog een beetje stevig bij het bijten|Helemaal zacht gekookt|Met tomatensaus|Goed gezouten
Van welke plant komt tequila?|Agave|Cactusvijg|Suikerriet|Maïs
Welke vis is een Hollandse Nieuwe?|Haring|Makreel|Sardine|Sprot
Hoe heet Japanse rijstwijn?|Sake|Soju|Mirin|Baijiu
Wat geeft pesto alla genovese zijn groene kleur?|Basilicum|Peterselie|Spinazie|Rucola
Welke smaak heeft de drank cassis?|Zwarte bes|Kers|Bosbes|Braam`],
    natuur: ['Dieren en natuur', '🦉', R`
Hoeveel harten heeft een octopus?|Drie|Eén|Twee|Vijf
Wat is het grootste dier dat ooit heeft geleefd, voor zover we weten?|Blauwe vinvis|Afrikaanse olifant|Megalodon|Tyrannosaurus rex
Welke vogel kan achteruit vliegen?|Kolibrie|Zwaluw|Uil|IJsvogel
Hoeveel poten heeft een spin?|Acht|Zes|Tien|Twaalf
Hoe heet een mannetjeseend?|Woerd|Gent|Doffer|Haan
Van welke boom komt een eikel?|Eik|Beuk|Kastanje|Berk
Wat eet een koala vooral?|Eucalyptusbladeren|Bamboe|Insecten|Gras
Welk zoogdier kan echt vliegen?|Vleermuis|Vliegende eekhoorn|Suikereekhoorn|Egel
Hoe noem je een groep wolven?|Roedel|Kudde|Zwerm|School
Welk dier slaapt vaak staand?|Paard|Hond|Egel|Kat
Welke kleur heeft de tong van een giraffe meestal?|Donkerpaars tot zwart|Fel oranje|Wit|Groen
Wat voor dier is een axolotl?|Een salamander|Een vis|Een hagedis|Een slak
Waarmee ruikt een slang vooral?|Met zijn tong|Met zijn staart|Met zijn ogen|Met zijn schubben
Welk landdier is het snelst?|Cheeta|Leeuw|Struisvogel|Hazewindhond
Hoe heet het proces waarmee planten van licht suiker maken?|Fotosynthese|Osmose|Verdamping|Gisting`],
    sport: ['Sport', '🏅', R`
Met hoeveel spelers staat een voetbalteam op het veld?|11|10|12|9
Hoeveel punten is de roos (het midden) bij darts waard?|50|25|60|100
Wat is de hoogste score met drie darts?|180|170|150|301
Welke kleur heeft de band van een judoka die net begint?|Wit|Geel|Oranje|Blauw
Uit welk land komt judo?|Japan|China|Korea|Brazilië
Hoeveel ringen staan er in het logo van de Olympische Spelen?|Vijf|Vier|Zes|Zeven
Hoe lang is een marathon ongeveer?|42 kilometer|40 kilometer|45 kilometer|50 kilometer
Welke trui draagt de leider van de Tour de France?|De gele|De groene|De witte|De bolletjestrui
Hoeveel holes heeft een gewone golfronde?|18|9|12|20
Hoe heet een score van nul punten bij tennis?|Love|Zero|Blank|Miss
Hoeveel minuten duurt een voetbalwedstrijd, zonder extra tijd?|90|80|100|120
In welke sport kun je een hole-in-one maken?|Golf|Biljart|Bowlen|Cricket
Hoeveel spelers van één ploeg staan er bij volleybal in het veld?|Zes|Vijf|Zeven|Acht
Hoe heet een punt bij judo waarmee je meteen wint?|Ippon|Waza-ari|Hajime|Randori
In welke stad waren in 1928 de Olympische Zomerspelen?|Amsterdam|Antwerpen|Parijs|Londen`],
    muziek: ['Muziek', '🎵', R`
Hoeveel toetsen heeft een gewone piano?|88|76|92|64
Uit welke stad kwamen The Beatles?|Liverpool|Londen|Manchester|Birmingham
Wie zong Thriller?|Michael Jackson|Prince|Stevie Wonder|Lionel Richie
Uit welk land komt ABBA?|Zweden|Noorwegen|Denemarken|Finland
Met welk liedje won ABBA in 1974 het Eurovisie Songfestival?|Waterloo|Dancing Queen|Fernando|Mamma Mia
Welke componist werd doof en schreef toch zijn negende symfonie?|Beethoven|Mozart|Bach|Chopin
Hoeveel snaren heeft een viool?|Vier|Vijf|Zes|Drie
Wie was de zanger van Queen?|Freddie Mercury|Brian May|Roger Taylor|David Bowie
Met welk lied won Nederland in 2019 het Eurovisie Songfestival?|Arcade|Birds|Calm After the Storm|Outlaw in 'Em
Wie won het songfestival van 2019 voor Nederland?|Duncan Laurence|Waylon|Anouk|Douwe Bob
Welke band maakte het album The Dark Side of the Moon?|Pink Floyd|Genesis|Led Zeppelin|The Who
Welke Nederlandse band had een wereldhit met Radar Love?|Golden Earring|Shocking Blue|Doe Maar|Focus
Wie schreef Het Zwanenmeer?|Tsjaikovski|Strauss|Vivaldi|Verdi
Van wie zijn De vier jaargetijden?|Vivaldi|Bach|Händel|Haydn
Welke zangeres heeft als achternaam Knowles?|Beyoncé|Rihanna|Shakira|Adele`],
    film: ['Film en tv', '🎬', R`
Wie regisseerde Jurassic Park?|Steven Spielberg|James Cameron|George Lucas|Ridley Scott
Hoe heet de tovenaarsschool van Harry Potter in het Nederlands?|Zweinstein|Beauxbatons|Klammfels|Zweinsveld
Welke acteur speelde Jack in Titanic?|Leonardo DiCaprio|Brad Pitt|Matt Damon|Johnny Depp
Hoe heet de leeuw in De Leeuwenkoning die als welp zijn vader verliest?|Simba|Mufasa|Scar|Nala
In welke filmreeks komt Darth Vader voor?|Star Wars|Star Trek|Alien|The Matrix
Welke prijs is een gouden beeldje en wordt in Hollywood uitgereikt?|Oscar|Gouden Palm|Gouden Beer|Emmy
Welke stripheld komt uit het dorp in Gallië dat dapper weerstand blijft bieden?|Asterix|Lucky Luke|Kuifje|Suske
Hoe heet het hondje van Kuifje?|Bobbie|Idefix|Snoopy|Rataplan
Hoe heet de ring waar het in In de ban van de ring om gaat?|De Ene Ring|De Zwarte Ring|De Gouden Ring|De Verloren Ring
Welke geheim agent heeft nummer 007?|James Bond|Ethan Hunt|Jason Bourne|Austin Powers
Wie speelde de Terminator in de film uit 1984?|Arnold Schwarzenegger|Sylvester Stallone|Bruce Willis|Dolph Lundgren
In welke stad speelt de serie Friends zich af?|New York|Chicago|Los Angeles|Boston
Hoe heet de vis waar het in Finding Nemo om draait?|Nemo|Dory|Bubbel|Bruce
Welk filmfestival reikt de Gouden Palm uit?|Cannes|Venetië|Berlijn|Rotterdam
Hoe heet de koningin van ijs en sneeuw in Frozen?|Elsa|Anna|Aurora|Belle`],
    weten: ['Wetenschap en techniek', '🔬', R`
Welke planeet staat het dichtst bij de zon?|Mercurius|Venus|Mars|Aarde
Wat is de scheikundige afkorting van goud?|Au|Go|Ag|Gd
Wat is de scheikundige formule van water?|H₂O|CO₂|O₂|NaCl
Welke planeet heeft de opvallendste ringen?|Saturnus|Jupiter|Mars|Venus
Hoeveel botten heeft een volwassen mens ongeveer?|206|186|256|306
Welk orgaan pompt je bloed rond?|Het hart|De longen|De lever|De nieren
Waar staat de afkorting www voor?|World Wide Web|World Web Wire|Wide World Web|Web World Wide
Welk gas ademen we in dat ons lichaam nodig heeft?|Zuurstof|Stikstof|Koolstofdioxide|Helium
Bij hoeveel graden Celsius bevriest zoet water?|0|4|-4|10
Wie bedacht de relativiteitstheorie?|Albert Einstein|Isaac Newton|Marie Curie|Galileo Galilei
Welke Nederlander zag als een van de eersten bacteriën met zijn eigen microscoop?|Antoni van Leeuwenhoek|Christiaan Huygens|Simon Stevin|Herman Boerhaave
Wat meet je met een barometer?|Luchtdruk|Windsnelheid|Temperatuur|Regenval
Hoeveel bits zitten er in een byte?|8|4|16|10
Welk metaal is bij kamertemperatuur vloeibaar?|Kwik|Lood|Tin|Zink
Welke kleur licht buigt in een regenboog het minst en zit dus buitenop?|Rood|Paars|Groen|Geel`],
    taal: ['Taal en boeken', '📖', R`
Wie schreef Romeo en Julia?|William Shakespeare|Charles Dickens|Jane Austen|Oscar Wilde
Wie schreef Jip en Janneke?|Annie M.G. Schmidt|Dick Bruna|Paul van Loon|Thea Beckman
Wie bedacht Nijntje?|Dick Bruna|Annie M.G. Schmidt|Max Velthuijs|Marten Toonder
Wat is een palindroom?|Een woord dat achterstevoren hetzelfde is|Een woord zonder klinkers|Een gedicht van drie regels|Een woord dat klinkt als wat het is
Wat betekent carpe diem?|Pluk de dag|Tijd is geld|Ken jezelf|Haast je langzaam
Welke letter komt in het Nederlands het vaakst voor?|E|N|A|T
Hoe zeg je dank je wel in het Italiaans?|Grazie|Gracias|Merci|Obrigado
Hoe heet de beroemde speurder uit Baker Street?|Sherlock Holmes|Hercule Poirot|Jules Maigret|Miss Marple
Wie schreef Max Havelaar?|Multatuli|Louis Couperus|Harry Mulisch|Willem Elsschot
Hoeveel letters heeft het Griekse alfabet?|24|26|22|28
Wat is het meervoud van museum volgens het woordenboek, naast museums?|Musea|Museën|Musei|Museumen
Hoe heet het boek van Harry Mulisch dat begint met een aanslag in Haarlem?|De aanslag|De ontdekking van de hemel|Het stenen bruidsbed|Twee vrouwen
Wat is een synoniem van gelukkig?|Fortuinlijk|Droevig|Haastig|Kortaf
Welke taal wordt in Brazilië het meest gesproken?|Portugees|Spaans|Frans|Engels
Hoe heet een gedicht van drie regels met 5, 7 en 5 lettergrepen?|Haiku|Sonnet|Limerick|Elfje`],
    kasteel: ['Koningen en kastelen', '👑', R`
Hoe heet de brug die je bij een kasteel kunt ophalen?|Ophaalbrug|Loopbrug|Hangbrug|Vlotbrug
Hoe heet het water rond een kasteel?|Gracht|Beek|Wal|Ven
In welk schaakstuk herken je een kasteel?|Toren|Loper|Paard|Koning
In welk paleis in Den Haag werkt de Nederlandse koning?|Paleis Noordeinde|Paleis Soestdijk|Paleis Het Loo|Muiderslot
In welke plaats staat Paleis Het Loo?|Apeldoorn|Baarn|Den Haag|Wassenaar
Welk slot staat bij Amsterdam aan de monding van de Vecht?|Muiderslot|Slot Loevestein|Slot Zeist|Slot Doddendael
Hoe ontsnapte Hugo de Groot uit Slot Loevestein?|In een boekenkist|Verkleed als monnik|Door een tunnel|In een wijnvat
Welk paleis liet Lodewijk XIV tot het grootste van Frankrijk uitbouwen?|Versailles|Louvre|Fontainebleau|Chambord
In welk land staat kasteel Neuschwanstein?|Duitsland|Oostenrijk|Zwitserland|Tsjechië
Hoe heet de raad van ridders van koning Arthur?|De Ronde Tafel|De Gouden Zaal|Het Witte Zwaard|De Hoge Raad
Hoe heet het beroemde zwaard van koning Arthur?|Excalibur|Glamdring|Durendal|Joyeuse
Welk schaakstuk kan nooit geslagen worden?|De koning|De dame|De toren|De loper
Hoe heet het deel van een helm dat je voor je ogen klapt?|Vizier|Borstplaat|Schild|Pluim
Wat was een nar aan het hof?|Een grappenmaker|Een kok|Een lijfwacht|Een schrijver
Voor welk paleis in Londen kijken toeristen naar het wisselen van de wacht?|Buckingham Palace|Kensington Palace|Hampton Court|Lambeth Palace`]
  };
  const SCHAT = R`
Hoeveel treden heeft de Domtoren in Utrecht?|465|treden
Hoe hoog is de Eiffeltoren, met antenne?|330|meter
In welk jaar werd het Rijksmuseum in Amsterdam geopend op de huidige plek?|1885|
Hoe hoog is de Mount Everest?|8849|meter
Hoeveel dagen duurt het voor de maan één rondje om de aarde maakt?|27|dagen
In welk jaar ging de eerste iPhone in de verkoop?|2007|
Hoe diep is het diepste punt van de oceaan ongeveer?|10935|meter
In welk jaar werd de Eiffeltoren geopend?|1889|
Hoeveel kilometer is het van de aarde naar de maan, gemiddeld?|384400|kilometer
Hoeveel vakjes heeft een dambord (internationaal, 10 bij 10)?|100|vakjes
Hoe lang is de Afsluitdijk?|32|kilometer
In welk jaar was de laatste Elfstedentocht op de schaats?|1997|
Hoeveel seconden zitten er in een dag?|86400|seconden
Hoe hoog is de Vaalserberg?|322|meter
Hoeveel eilanden heeft de Waddenzee waar je in Nederland permanent kunt wonen?|5|eilanden
In welk jaar werd Rembrandt geboren?|1606|
Hoe oud werd Vincent van Gogh?|37|jaar
Hoe snel gaat geluid door de lucht, ongeveer, in kilometer per uur?|1235|km per uur
In welk jaar kwam de eerste euro uit de geldautomaat?|2002|
Hoeveel stukken staan er aan het begin op een schaakbord?|32|stukken
Hoeveel minuten duurt het voor zonlicht de aarde bereikt?|8|minuten
In welk jaar begon de Tachtigjarige Oorlog?|1568|
Hoe hoog is de Martinitoren in Groningen?|97|meter
Hoeveel tanden en kiezen heeft een volwassene met alle verstandskiezen?|32|`;
  const lees = t => t.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
  const VRAGEN = {}; for (const k in ONDERWERP) VRAGEN[k] = lees(ONDERWERP[k][2]).map(([v, ...a], i) => ({ id: k + i, v, a }));
  VRAGEN.schat = lees(SCHAT).map(([v, n, e], i) => ({ id: 'schat' + i, v, n: +n, e: e || '' }));
  const LIJST = Object.keys(ONDERWERP).map(k => ({ id: k, naam: ONDERWERP[k][0], e: ONDERWERP[k][1] })).concat([{ id: 'schat', naam: 'Schatten', e: '🎯' }]);
  const API = { VRAGEN, LIJST }; root.QVRAAG = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
