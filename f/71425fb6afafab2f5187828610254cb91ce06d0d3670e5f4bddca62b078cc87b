/* W2 Apps — judo: Japanse termen. Indeling van worpen en grondtechnieken volgens de Kodokan-lijst (68 worpen, 32 grondtechnieken),
   schrijfwijze zoals de JBN (barai in plaats van harai). Een regel: naam | betekenis | zo herken je hem | extra
   extra: o = ook overname, k = ook kanteltechniek, g = gangbare naam die niet op de officiële Kodokan-lijst staat, u:andere naam */
(function (root) {
  'use strict';
  const SOORTEN = {
    te: { naam: 'Armworp', jp: 'te-waza', t: 1 }, koshi: { naam: 'Heupworp', jp: 'koshi-waza', t: 1 }, ashi: { naam: 'Beenworp', jp: 'ashi-waza', t: 1 },
    ma: { naam: 'Offerworp achterover', jp: 'ma-sutemi-waza', t: 1 }, yoko: { naam: 'Offerworp zijwaarts', jp: 'yoko-sutemi-waza', t: 1 },
    osae: { naam: 'Houdgreep', jp: 'osae-komi-waza', t: 1 }, shime: { naam: 'Verwurging', jp: 'shime-waza', t: 1 }, kansetsu: { naam: 'Armklem', jp: 'kansetsu-waza', t: 1 },
    over: { naam: 'Overname', jp: 'kaeshi-waza', t: 1 }, kantel: { naam: 'Kantelen en naar de grond', jp: 'hikikomi-waza', t: 1 },
    groep: { naam: 'Techniekgroep', e: '🗂️' }, woord: { naam: 'Woorddeel', e: '🧩' }, prin: { naam: 'Principe', e: '💡' }, grip: { naam: 'Vastpakken', e: '✊' },
    pos: { naam: 'Houding en lopen', e: '🧍' }, val: { naam: 'Valbreken', e: '🤸' }, oef: { naam: 'Oefenvorm', e: '🔁' }, kata: { naam: 'Kata', e: '📐' },
    wed: { naam: 'Wedstrijd en commando', e: '📣' }, dojo: { naam: 'Dojo en mensen', e: '🥋' }, tel: { naam: 'Tellen', e: '🔢' }
  };
  const BRON = {
    te: `
seoi-nage|schouderworp, over de rug|Je draait in, neemt uke op je rug en werpt hem over je schouder.
ippon-seoi-nage|schouderworp met één arm|Je klemt uke's arm in de elleboogholte van je vrije arm en werpt over je schouder.
morote-seoi-nage|schouderworp met twee handen|Beide handen houden vast; je elleboog komt onder uke's oksel.
eri-seoi-nage|schouderworp aan de revers|Als de schouderworp met twee handen, maar trekarm en elleboog werken aan dezelfde revers.|g
seoi-otoshi|schouderval|Schouderworp waarbij je laag gaat: je knielt of zet één been uit in plaats van uke te dragen.
tai-otoshi|lichaamsval|Je zet je been gestrekt voor uke langs en trekt hem er met je handen overheen. Geen heupcontact.
kata-guruma|schouderwiel|Je neemt uke dwars over beide schouders en laat hem eroverheen rollen.
sukui-nage|schepworp|Je schept uke met je armen bij de benen of het zitvlak op en werpt hem achterover.
obi-otoshi|gordelval|Je pakt de band aan de voorkant, tilt uke op en werpt hem achterover.
uki-otoshi|zwevende val|Alleen met je handen: je stapt terug, knielt en trekt uke in een boog naar voren. Eerste worp van het nage-no-kata.
sumi-otoshi|hoekval|Alleen met je handen duw je uke over zijn hoek schuin naar achteren.
yama-arashi|bergstorm|Beide handen aan één kant van het pak, je been veegt laag langs uke's been.
obi-tori-gaeshi|omkeren aan de gordel|Je pakt de band over de rug en draait een gebogen uke over je heen.|k
morote-gari|maaien met twee handen|Je pakt beide benen achter de knieën en duwt uke met je schouder achterover.
kuchiki-taoshi|omduwen van een dode boom|Je pakt één been en duwt uke achterover.
kibisu-gaeshi|omkeren aan de hiel|Je pakt uke's hiel en duwt hem achterover.
uchi-mata-sukashi|de binnendijworp laten missen|Uke valt aan met een worp tussen je benen; je stapt weg en draait hem met je handen om.|o
ko-uchi-gaeshi|overname van de kleine binnenwaartse maai|Uke maait klein van binnen; je ontwijkt met je voet en draait hem om met je handen.|o`,
    koshi: `
uki-goshi|zwevende heupworp|Je arm ligt om uke's middel; je draait je heup maar weinig in en tilt nauwelijks.
o-goshi|grote heupworp|Arm om het middel, heup diep onder uke, en dan til je hem erover.
koshi-guruma|heupwiel|Je arm gaat om uke's nek en hij rolt over je ver ingedraaide heup.
tsurikomi-goshi|heupworp met tillen en trekken|Je tilt met de hand aan de revers, zakt diep door je knieën en trekt uke over je heup.
sode-tsurikomi-goshi|heupworp met tillen en trekken aan de mouw|Je duwt uke's mouw omhoog en werpt hem over je heup.
harai-goshi|vegende heupworp|Uke ligt tegen je heup en je veegt met je gestrekte been zijn benen weg.
tsuri-goshi|tillende heupworp|Je pakt uke's band op de rug en tilt hem daarmee over je heup.
hane-goshi|springende heupworp|Je gebogen been veert tegen de binnenkant van uke's been en tilt hem op.
utsuri-goshi|wisselende heupworp|Uke valt aan; je tilt hem op en wisselt hem naar je andere heup.|o
ushiro-goshi|heupworp achterwaarts|Uke draait in; je tilt hem van achteren op en laat hem achterover vallen.|o`,
    ashi: `
de-ashi-barai|vegen van de voorste voet|Je veegt uke's voet weg op het moment dat hij die naar voren zet.|u:de-ashi-harai
hiza-guruma|kniewiel|Je voetzool gaat tegen uke's knie en je draait hem eroverheen.
sasae-tsurikomi-ashi|tillen en trekken met geblokkeerde voet|Je blokkeert uke's enkel met je voetzool en trekt hem er tillend overheen.
o-soto-gari|grote buitenwaartse maai|Je stapt naast uke en maait zijn been van buitenaf aan de achterkant weg.
o-uchi-gari|grote binnenwaartse maai|Je been gaat tussen de benen en maait het been tegenover van binnenuit weg.
ko-uchi-gari|kleine binnenwaartse maai|Je voetzool maait uke's hiel van binnenuit weg.
ko-soto-gari|kleine buitenwaartse maai|Je voetzool maait uke's hiel van buitenaf weg.
ko-soto-gake|kleine buitenwaartse haak|Je haakt uke's hiel van buitenaf vast en duwt hem achterover.
okuri-ashi-barai|vegen van de volgende voet|Uke beweegt zijwaarts; je veegt beide voeten naar elkaar toe weg.|u:okuri-ashi-harai
uchi-mata|binnendijworp|Je been zwaait tussen uke's benen omhoog tegen de binnenkant van zijn dij.
harai-tsurikomi-ashi|vegen met tillen en trekken|Je tilt en trekt terwijl je voet het achterblijvende been wegveegt.
ashi-guruma|beenwiel|Je gestrekte been ligt schuin voor uke's knie en hij draait eroverheen, zonder je heup.
o-guruma|groot wiel|Je gestrekte been ligt hoog voor uke's onderbuik en hij draait daaroverheen.
o-soto-otoshi|grote buitenwaartse val|Je zet je been achter uke neer en duwt hem eroverheen, zonder te maaien.
o-soto-guruma|groot buitenwaarts wiel|Je been gaat achter beide benen van uke langs en hij draait eroverheen.
tsubame-gaeshi|zwaluwomkering|Uke veegt je voet; je trekt hem even in en veegt meteen terug.|o
o-soto-gaeshi|overname van de grote buitenwaartse maai|Uke maait groot van buiten; je houdt stand en maait hem zelf.|o
o-uchi-gaeshi|overname van de grote binnenwaartse maai|Uke maait groot van binnen; je draait hem over zijn eigen aanval om.|o
harai-goshi-gaeshi|overname van de vegende heupworp|Uke veegt met zijn been langs je heup; je werpt hem achterover.|o
hane-goshi-gaeshi|overname van de springende heupworp|Uke veert met gebogen been in; je maait zijn standbeen weg.|o
uchi-mata-gaeshi|overname van de binnendijworp|Uke zwaait zijn been tussen je benen; je blijft staan en werpt over zijn standbeen.|o`,
    ma: `
tomoe-nage|cirkelworp|Je gaat op je rug liggen met je voet in uke's buik en werpt hem over je heen.
sumi-gaeshi|omkeren over de hoek|Je laat je achterover vallen en tilt uke met je wreef aan de binnenkant van zijn dij over je heen.
hikikomi-gaeshi|naar de grond trekken en omkeren|Je pakt band of rug van een gebogen uke, trekt hem mee en rolt hem over je heen.|k
tawara-gaeshi|omkeren als een rijstbaal|Je omvat uke's romp van bovenaf en werpt hem achterover over je heen.|k
ura-nage|achterwaartse worp|Je slaat je armen om uke, tilt hem op en werpt hem achterover over je schouder.|o`,
    yoko: `
yoko-tomoe-nage|zijwaartse cirkelworp|Als de cirkelworp, maar je ligt dwars voor uke en werpt hem opzij.|g
yoko-otoshi|zijwaartse val|Je schuift één been langs de buitenkant van uke's voet en laat je op je zij vallen.
tani-otoshi|val in het dal|Je schuift je been achter beide benen van uke en trekt hem naar achteren mee.|o
uki-waza|zwevende techniek|Je zet je been opzij uit, valt op je zij en trekt uke schuin over zijn voorste hoek.
yoko-guruma|zijwaarts wiel|Je glijdt met je been tussen uke's benen en draait hem over je heen. Vaak als antwoord op een aanval.|o
yoko-gake|zijwaartse haak|Je veegt uke's voet weg en valt zelf mee op je zij.
yoko-wakare|zijwaarts scheiden|Je valt op je rug of zij met gestrekte benen voor uke langs en hij vliegt eroverheen.
soto-makikomi|buitenwaarts oprollen|Je arm gaat over uke's arm heen, je draait door en rolt hem mee naar de mat.
uchi-makikomi|binnenwaarts oprollen|Je arm gaat onder uke's oksel door en je rolt door met hem op je rug.
harai-makikomi|vegend oprollen|Je veegt als bij een heupworp, slaat je arm over en rolt mee naar de mat.
hane-makikomi|springend oprollen|Je veert met gebogen been, slaat je arm over en rolt mee.
uchi-mata-makikomi|binnendijworp met oprollen|Je been zwaait tussen de benen, je slaat je arm over en rolt mee.
o-soto-makikomi|grote buitenwaartse maai met oprollen|Je maait van buiten, slaat je arm over en rolt mee.
ko-uchi-makikomi|kleine binnenwaartse maai met oprollen|Je haakt van binnen, pakt met je arm het been en duikt mee naar achteren.
daki-wakare|omarmen en scheiden|Je omarmt uke van achteren, gaat liggen en rolt hem over je heen.
kani-basami|krabbenschaar|Je springt met een schaar van je benen om uke. Verboden.
kawazu-gake|verstrengelde beenhaak|Je slingert je been om uke's been en valt achterover. Verboden.`,
    osae: `
kesa-gatame|sjerphoudgreep|Je zit naast uke, arm om zijn hoofd en zijn arm onder je oksel geklemd.|u:hon-kesa-gatame
kuzure-kesa-gatame|gewijzigde sjerphoudgreep|Zelfde zit, maar je arm gaat onder uke's oksel in plaats van om het hoofd.
ushiro-kesa-gatame|omgekeerde sjerphoudgreep|Je zit naast uke met je gezicht naar zijn benen.
makura-kesa-gatame|kussen-sjerphoudgreep|Je pakt je eigen been vast, met uke's hoofd op je dij als op een kussen.|g
kata-gatame|schouderhoudgreep|Je klemt uke's hoofd en zijn eigen arm samen tussen jouw hoofd en armen.
kami-shiho-gatame|bovenste vierpuntshoudgreep|Je ligt bij het hoofd over uke's borst en pakt links en rechts zijn band.
kuzure-kami-shiho-gatame|gewijzigde bovenste vierpuntshoudgreep|Bij het hoofd, maar je arm gaat onder uke's schouder door naar zijn kraag.
yoko-shiho-gatame|zijwaartse vierpuntshoudgreep|Je ligt dwars over uke: één arm onder zijn nek, één tussen zijn benen.
tate-shiho-gatame|vierpuntshoudgreep in de lengte|Je zit schrijlings boven op uke en klemt je benen om hem heen.
mune-gatame|borsthoudgreep|Je ligt dwars op uke met borst op borst, je armen om schouder en arm.|g
uki-gatame|zwevende houdgreep|Je steunt met je knie op uke en controleert zijn arm.
ura-gatame|omgekeerde houdgreep|Je controleert uke met je rug naar hem toe, achterover op hem liggend.`,
    shime: `
nami-juji-jime|normale kruisverwurging|Handen gekruist, beide duimen in de kraag.
gyaku-juji-jime|omgekeerde kruisverwurging|Handen gekruist, beide handen met de vingers in de kraag en de duimen buiten.
kata-juji-jime|halve kruisverwurging|Handen gekruist, één duim in de kraag en één duim buiten.
hadaka-jime|naakte verwurging|Van achteren met alleen je armen; je gebruikt het pak niet.
okuri-eri-jime|schuivende kraagverwurging|Van achteren: één hand trekt de revers strak om de nek, de andere trekt de andere revers omlaag.
kataha-jime|enkele-vleugelverwurging|Van achteren aan de revers, terwijl je andere arm uke's arm optilt en achter zijn hoofd gaat.
katate-jime|verwurging met één hand|Eén hand in de kraag, je drukt met je onderarm over de keel.
morote-jime|verwurging met twee handen|Beide handen pakken de revers en draaien van opzij in de hals.|u:ryote-jime
sode-guruma-jime|mouwwielverwurging|Je pakt je eigen mouw vast en draait je armen als een wiel om de nek.
tsukomi-jime|duwende verwurging|Je duwt één revers dwars over de keel.|u:tsukkomi-jime
sankaku-jime|driehoeksverwurging|Je klemt nek en arm in een driehoek van je benen.
omote-sankaku-jime|driehoeksverwurging van voren|De driehoek van je benen vanaf de voorkant, bijvoorbeeld vanuit rugligging.|g
yoko-sankaku-jime|driehoeksverwurging van opzij|De driehoek van je benen, terwijl je op je zij langs uke ligt.|g
ushiro-sankaku-jime|driehoeksverwurging van achteren|De driehoek van je benen terwijl je achter uke zit.|g
ura-sankaku-jime|omgekeerde driehoeksverwurging|De driehoek van je benen, met jouw hoofd bij uke's benen.|g
do-jime|rompverwurging|Je knijpt met je benen in de zij. Verboden.`,
    kansetsu: `
ude-garami|verdraaide armklem|De arm is gebogen; je handen vormen een sleutel en draaien de schouder.
ude-hishigi-juji-gatame|kruisarmklem|Je ligt dwars op uke met zijn arm tussen je benen en strekt hem over je heup.|u:juji-gatame
ude-hishigi-ude-gatame|armklem met de armen|Je drukt met beide handen op de gestrekte elleboog, uke's hand bij je schouder.|u:ude-gatame
ude-hishigi-hiza-gatame|armklem met de knie|Je drukt met je knie op de gestrekte elleboog.|u:hiza-gatame
ude-hishigi-waki-gatame|armklem met de oksel|Je klemt de arm onder je oksel en drukt op de elleboog.|u:waki-gatame
ude-hishigi-hara-gatame|armklem met de buik|Je strekt de arm tegen je buik.|u:hara-gatame
ude-hishigi-ashi-gatame|armklem met het been|Je legt je been over de arm en strekt hem.|u:ashi-gatame
ude-hishigi-te-gatame|armklem met de hand|Je strekt of draait de arm alleen met je handen, vaak op de rug.|u:te-gatame
ude-hishigi-sankaku-gatame|armklem vanuit de driehoek|Je benen vormen een driehoek om nek en arm en je strekt die arm.|u:sankaku-gatame
ashi-garami|verdraaide beenklem|Je slingert je been om dat van uke. Verboden in wedstrijden, wel in het katame-no-kata.`,
    over: `
kaeshi-waza|overnametechniek|Je maakt van uke's aanval je eigen worp. Als woorddeel in een naam klinkt het als gaeshi.|u:gaeshi-waza
go-no-sen|overnemen na de aanval|Uke valt aan, jij vangt op en neemt daarna het initiatief over.
sen-no-sen|overnemen tijdens de aanval|Je bent uke's aanval net voor, op het moment dat hij begint.
sukashi|laten missen|Je stapt of draait weg zodat uke's aanval in de lucht belandt.`,
    kantel: `
hikikomi-waza|uke naar de grond brengen|Technieken om vanuit stand in het grondwerk te komen. In het JBN-document: hikomi-waza.|u:hikomi-waza
hikkuri-gaeshi|kantelen, uke omdraaien|Uke ligt op zijn buik of in bokzit en je draait hem op zijn rug.|g
hairi-kata|manier van inkomen op de grond|Hoe je een houdgreep, verwurging of klem inzet: vanuit bokzit, buikligging of tussen de benen.`,
    groep: `
nage-waza|werptechnieken|Alle worpen samen.
tachi-waza|technieken in stand|Staand judo: arm-, heup- en beenworpen.
te-waza|arm- en handtechnieken|Worpen waarbij je handen en armen het meeste werk doen.
koshi-waza|heuptechnieken|Worpen over je heup.
ashi-waza|been- en voettechnieken|Worpen waarbij je been of voet veegt, maait of blokkeert.
sutemi-waza|offertechnieken|Je geeft je eigen stand op om te werpen.
ma-sutemi-waza|offertechnieken recht achterover|Je laat je op je rug vallen.
yoko-sutemi-waza|offertechnieken op de zij|Je laat je op je zij vallen.
katame-waza|controletechnieken|Houdgrepen, verwurgingen en klemmen samen.
ne-waza|grondwerk|Alles wat je liggend of knielend doet.
osae-komi-waza|houdgreeptechnieken|Uke onder controle op zijn rug houden.
shime-waza|verwurgingstechnieken|Druk op de hals tot uke aftikt.
kansetsu-waza|klemtechnieken|Druk op het gewricht; in judo alleen op de elleboog.
renraku-waza|combinatietechnieken|Je eerste aanval roept een reactie op, en daarmee zet je de volgende in.
renzoku-waza|doorlopende reeks aanvallen|Meerdere aanvallen achter elkaar in dezelfde richting.
atemi-waza|slag- en stoottechnieken|Alleen in kata, niet in wedstrijden.
tokui-waza|favoriete techniek|De worp waar jij om bekendstaat.
gokyo-no-waza|de vijf groepen van werptechnieken|De klassieke leergang van 40 worpen in 5 groepen van 8.`,
    woord: `
o|groot|Zoals in de grote heupworp en de grote maaien.
ko|klein|Tegenhanger van groot.
soto|buiten|Aan de buitenkant van het been.
uchi|binnen|Aan de binnenkant, tussen de benen.
gari|maaien|Als met een zeis: het been wordt weggemaaid.
barai|vegen|Het been of de voet wordt weggeveegd.|u:harai
gake|haken|Je haakt vast in plaats van te maaien.
otoshi|laten vallen|Uke valt over een vast punt of alleen door je trekkracht.
guruma|wiel|Uke draait als een wiel om een punt.
nage|werpen|Het algemene woord voor een worp.
gaeshi|omkeren of overnemen|Einde van veel namen van overnames.|u:kaeshi
makikomi|oprollen, inwikkelen|Je rolt met uke mee naar de mat.
goshi|heup|Zo klinkt koshi achter in een naam.|u:koshi
te|hand|Ook de arm als geheel.
ashi|been of voet|Hetzelfde woord voor allebei.
hiza|knie|Zie het kniewiel en de klem met de knie.
kata|schouder of vorm|Twee woorden die hetzelfde klinken: schouder in namen van technieken, vorm bij de vastgelegde oefeningen. In kata-juji en katate betekent het: enkel, één kant.
ude|arm|Zie de armklemmen.
hara|buik|Ook je zwaartepunt.
mune|borst|Zie de borsthoudgreep.
waki|oksel|Zie de klem met de oksel.
kubi|nek|Het doel van een verwurging.
mata|dij|Zie de binnendijworp.
eri|kraag of revers|Hier pakt je liftende hand.
sode|mouw|Hier pakt je trekkende hand.
seoi|op de rug dragen|Zie de schouderworpen.
tsuri|tillen, vissen|Omhoog trekken.
tsurikomi|tillend intrekken|Omhoog én naar je toe.
sasae|steunen, blokkeren|Een voet die uke's stap tegenhoudt.
okuri|volgen, meesturen|De voet of kraag die erachteraan komt.
uki|zweven|Uke zweeft, je tilt nauwelijks.
yoko|zijwaarts|Op of langs de zij.
ushiro|achter|Achterkant of achterwaarts.
mae|voor|Voorkant of voorwaarts.
ura|achterkant, omgekeerd|De keerzijde.
sumi|hoek|De hoek waarover uke valt.
tani|dal|De val gaat de diepte in.
tomoe|cirkel, kommavorm|Uke beschrijft een boog.
morote|met twee handen|Tegenhanger van één hand.|u:ryote
ippon|één, een vol punt|In een naam: met één arm. In een wedstrijd: winst.
juji|kruis|Gekruiste handen, of lichamen haaks op elkaar.
gyaku|omgekeerd, tegengesteld|Andersom dan normaal.
nami|normaal, gewoon|Tegenhanger van omgekeerd.
hadaka|naakt|Zonder het pak te gebruiken.
sankaku|driehoek|De vorm van je benen.
shiho|vier richtingen, vier punten|Houdgrepen met vier steunpunten.
kesa|sjerp|Schuin over de borst.
kami|boven|Aan de kant van het hoofd.
tate|in de lengte, rechtop|Tegenhanger van dwars.
kuzure|gewijzigd, afwijkend|Een variatie op de basis.
gatame|vastzetten, controle|Einde van houdgrepen en klemmen.|u:katame
jime|verwurgen|Einde van alle verwurgingen.|u:shime
garami|verstrengelen|Gebogen of gewikkeld klemmen.
hishigi|breken, verpletteren|Gestrekte armklem.
waza|techniek|Achter elke groepsnaam.`,
    prin: `
kuzushi|balansverstoring|Eerste fase van elke worp: uke uit zijn evenwicht.
tsukuri|inkomen, plaatsen|Tweede fase: jezelf in de juiste positie brengen.
kake|uitvoering|Derde fase: de worp zelf.
kime|afmaken met beslistheid|De controle tot en met de landing.
debana|het moment waarop uke begint|Zijn eerste beweging is jouw kans.
happo-no-kuzushi|balansverstoring in acht richtingen|Voor, achter, opzij en de vier hoeken.
seiryoku-zenyo|zo goed mogelijk gebruik van energie|Het eerste principe van Jigoro Kano.
jita-kyoei|samen vooruit, wederzijds profijt|Het tweede principe van Jigoro Kano.
ju|zacht, meegevend|Het eerste deel van judo.
do|de weg|Het tweede deel van judo.
ma-ai|juiste afstand|De ruimte tussen jou en uke.
zanshin|blijvende aandacht|Alert blijven na de techniek.
shintai|verplaatsen|Hoe je over de mat beweegt.
fusegi|verdedigen|Je voorkomt dat uke zijn greep of techniek afmaakt.
nogare-kata|manier van ontsnappen|Hoe je loskomt uit een houdgreep, verwurging of klem.|g`,
    grip: `
kumi-kata|manier van vastpakken|Pakking, en het gevecht erom.
migi|rechts|Rechtse pakking of kant.
hidari|links|Linkse pakking of kant.
ai-yotsu|gelijke pakking|Allebei rechts of allebei links.
kenka-yotsu|tegengestelde pakking|De een rechts, de ander links.
hikite|trekkende hand|Meestal de hand aan de mouw.
tsurite|liftende hand|Meestal de hand aan de revers.
kumite-arasoi|strijd om de pakking|Wie zijn greep krijgt, heeft het initiatief.|g`,
    pos: `
shizen-tai|natuurlijke houding|Rechtop, voeten op schouderbreedte.
migi-shizen-tai|natuurlijke houding met rechts voor|Rechtervoet een stap naar voren.
hidari-shizen-tai|natuurlijke houding met links voor|Linkervoet een stap naar voren.
jigo-tai|verdedigende houding|Voeten wijd, door de knieën.
ayumi-ashi|gewoon lopen|Voeten gaan om en om.
tsugi-ashi|aansluitend lopen|De ene voet haalt de andere niet in.
suri-ashi|schuivend lopen|Je voeten blijven licht op de mat.
tai-sabaki|lichaamsverplaatsing door draaien|Wegdraaien of indraaien.
mae-sabaki|indraaien naar voren|Een kwart draai voor uke langs.
ushiro-sabaki|wegdraaien naar achteren|Een kwart draai met je achterste voet.
kyoshi|hoge knielstand|Eén knie op de mat; de uitgangshouding in het katame-no-kata.
seiza|knielzit|Zitten op je hielen.
za-rei|knielende groet|Groeten vanuit de knielzit.
ritsu-rei|staande groet|Groeten vanuit stand.`,
    val: `
ukemi|valbreken|Veilig landen.
ushiro-ukemi|achterwaarts valbreken|Kin op de borst en afslaan met beide armen.
yoko-ukemi|zijwaarts valbreken|Afslaan met één arm.
mae-ukemi|voorwaarts valbreken|Landen op je onderarmen.
zempo-kaiten-ukemi|voorwaartse judorol|Over je schouder doorrollen.|u:mae-mawari-ukemi`,
    oef: `
uchi-komi|herhaald inkomen|Steeds de inzet oefenen zonder te werpen.
nage-komi|herhaald werpen|De worp steeds helemaal afmaken.
tandoku-renshu|alleen oefenen|Bewegingen zonder partner.
sotai-renshu|oefenen met een partner|Tegenhanger van alleen oefenen.
yaku-soku-geiko|afgesproken oefenen|In beweging, met een meewerkende partner. Hiermee begint je danexamen.
kakari-geiko|aanvallend oefenen|De een valt steeds aan, de ander vangt op.
randori|vrij oefengevecht|Allebei aanvallen, zonder dat het om winst gaat.
shiai|wedstrijd|Nu gaat het wel om winst.
kata-geiko|kata oefenen|Trainen van vastgelegde vormen.|g
mokuso|stilte, concentratie|Ogen dicht, voor of na de training.`,
    kata: `
nage-no-kata|kata van de worpen|15 worpen in 5 series, elk rechts en links.
katame-no-kata|kata van de controletechnieken|15 technieken: houdgrepen, verwurgingen en klemmen.
kime-no-kata|kata van de beslissing|Klassieke zelfverdediging, knielend en staand.
ju-no-kata|kata van de zachtheid|Langzame vormen zonder te vallen, ook in gewone kleding.
kodokan-goshin-jutsu|kata van de moderne zelfverdediging|Tegen ongewapende en gewapende aanvallen.
koshiki-no-kata|kata van de oude vormen|Alsof je een harnas draagt.
itsutsu-no-kata|kata van de vijf vormen|Vijf naamloze bewegingen, geïnspireerd op de natuur.
gonosen-no-kata|kata van het overnemen na de aanval|Twaalf worpen, elk met een tegenworp.|g`,
    wed: `
hajime|begin|De scheidsrechter start het gevecht.
mate|stop, wacht|Loslaten en terug naar je plek.
sore-made|einde van het gevecht|De tijd is om of er is gewonnen.
osae-komi|houdgreep loopt|De scheidsrechter laat de tijd ingaan.
toketa|houdgreep verbroken|De tijd van de houdgreep stopt.
waza-ari|half punt|Goede worp, maar niet helemaal.
yuko|klein voordeel|Score onder het halve punt.
hiki-wake|onbeslist|Geen winnaar.
shido|lichte straf|Bijvoorbeeld voor passiviteit.
hansoku-make|diskwalificatie|Directe straf, of na te veel lichte straffen.
maitta|ik geef op|Je zegt het, of je tikt twee keer af.
sono-mama|niet bewegen|Allebei blijven precies liggen.
yoshi|ga verder|Na het stilliggen.
kiken-gachi|winst doordat de ander niet verder kan|De tegenstander trekt zich terug.
fusen-gachi|winst doordat de ander niet verschijnt|De tegenstander komt niet opdagen.
rei|groet|Buigen voor en na.`,
    dojo: `
dojo|oefenzaal|De plek waar je de weg oefent.
tatami|judomat|De mat zelf.
judogi|judopak|Jas, broek en band.
obi|band, gordel|Houdt je jas dicht en toont je graad.
sensei|leraar|Degene die les geeft.
sempai|oudere, ervaren leerling|Helpt de nieuwere leerlingen.
kohai|jongere leerling|Leert van de ervaren leerlingen.
judoka|judobeoefenaar|Jij dus.
tori|degene die de techniek uitvoert|Werpt of controleert.
uke|degene die de techniek ondergaat|Wordt geworpen of gecontroleerd.
kyu|leerlinggraad|De gekleurde banden.
dan|meestergraad|Vanaf de zwarte band.
shodan|eerste zwarte band|De eerste graad.
nidan|tweede zwarte band|De tweede graad.
sandan|derde zwarte band|De derde graad.
kodokan|de school van Jigoro Kano|Opgericht in 1882 in Tokio.
joseki|ereplaats in de zaal|Kant waar leraren en jury zitten; in kata sta je daar ten opzichte van.
shimoseki|kant tegenover de ereplaats|Waar de leerlingen staan.`,
    tel: `
ichi|een|1
ni|twee|2
san|drie|3
shi|vier|4, ook wel yon.|u:yon
go|vijf|5
roku|zes|6
shichi|zeven|7, ook wel nana.|u:nana
hachi|acht|8
ku|negen|9, ook wel kyu.|u:kyuu
ju (tellen)|tien|10`
  };
  const TERMEN = [];
  Object.entries(BRON).forEach(([s, tekst]) => tekst.trim().split('\n').forEach(r => {
    const [jp, nl, hoe, x] = r.split('|'), t = { id: jp.replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), jp, nl, s, hoe };
    if (/^o\b/.test(x || '')) t.ook = 'over';
    if (/^k\b/.test(x || '')) t.ook = 'kantel';
    if (/^g\b/.test(x || '')) t.gang = true;
    if (/^u:/.test(x || '')) t.alias = x.slice(2);
    TERMEN.push(t);
  }));

  const api = { SOORTEN, TERMEN };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JudoTermen = api;
})(typeof window !== 'undefined' ? window : globalThis);
