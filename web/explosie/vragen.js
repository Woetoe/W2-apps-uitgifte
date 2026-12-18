/* Explosie — alle vragen, categorieën en opdrachten (eigen tekst, niets overgenomen).
   Per pakket:  wie = vragen voor "Wie zou…?" (iedereen wijst of stemt),  cat = categorieën voor de Hete bom en de Teamstrijd.
   Opdrachten krijgt wie ontploft, als "Opdracht bij ontploffen" aan staat.
   In de browser: window.EXPLOSIE_DATA. In node: module.exports. */
(function (root) {
  'use strict';
  const L = s => s.split('\n').map(x => x.trim()).filter(Boolean);

  const PAKKETTEN = [
    { id: 'vrienden', naam: 'Vrienden', emoji: '🍻', kleur: '#ff8a2a', uitleg: 'Voor een avond met je vrienden',
      wie: L(`
Wie zou het eerst verdwalen in een stad waar hij of zij al tien keer was?
Wie stuurt een appje naar de verkeerde groep?
Wie zou het langst overleven in een zombiefilm?
Wie zou als eerste afhaken bij een survivalweekend?
Wie zou een tatoeage laten zetten waar hij of zij later spijt van krijgt?
Wie vertelt hetzelfde verhaal voor de derde keer zonder het door te hebben?
Wie zou zomaar een week naar het buitenland vertrekken zonder het iemand te zeggen?
Wie vergeet zijn of haar eigen verjaardagsfeest?
Wie zou meedoen aan een datingprogramma op tv?
Wie belt nog steeds liever dan dat hij of zij appt?
Wie zou een week zonder telefoon het zwaarst vinden?
Wie zou per ongeluk de bruiloft van een vreemde binnenlopen en blijven?
Wie heeft de meeste ongelezen berichten?
Wie zou een karaokeavond winnen?
Wie zou zijn of haar sleutels in de vriezer leggen?
Wie zou het snelst rijk worden, en het snelst weer alles kwijt zijn?
Wie zou op vakantie elke dag naar hetzelfde restaurant gaan?
Wie zegt "nog eentje dan" en gaat pas om vier uur naar huis?
Wie zou een kat adopteren en hem een mensennaam geven?
Wie zou het eerst in slaap vallen tijdens een film?
Wie zou zich als eerste verkleden op een feest waar dat niet hoefde?
Wie zou een rondje voor de hele kroeg geven?
Wie zou een spelletje verliezen en dan de regels de schuld geven?
Wie zou een beroemdheid tegenkomen en het niet doorhebben?
Wie heeft de raarste zoekgeschiedenis?
Wie zou met een loterijprijs eerst een boot kopen?
Wie zou een complete IKEA-kast in elkaar zetten zonder handleiding, en er twee schroeven over hebben?
Wie zou als laatste horen dat er een feestje was?
Wie zou zijn of haar ex nog een berichtje sturen na een avond stappen?
Wie zou een groepsreis organiseren en alles in een spreadsheet zetten?
Wie zou het eerst toegeven dat hij of zij ongelijk had?
Wie zou een uur te laat komen en dan nog boodschappen bij zich hebben?
Wie zou een eigen podcast beginnen?
Wie zou een week lang alleen maar friet eten als het mocht?
Wie zou het hardst gillen in een spookhuis?
Wie zou een selfie maken met een politieagent?
Wie zou per ongeluk iets heel duurs kapotmaken in een winkel?
Wie zou in een quiz de meeste vragen goed hebben?
Wie zou zich laten overhalen om mee te doen aan een marathon?
Wie zou een verrassingsfeest per ongeluk verklappen?
Wie zou het eerst trouwen?
Wie zou een spontane roadtrip voorstellen om twee uur 's nachts?
Wie zou een eigen kookprogramma krijgen?
Wie zou de meeste vrienden maken op een camping?
Wie zou een huisdier hebben dat beroemd wordt op internet?`),
      cat: L(`
Noem een biermerk
Noem een cocktail
Noem een festival
Noem een kroegspel
Noem iets wat je in een rugzak meeneemt naar een festival
Noem een smoes om eerder naar huis te gaan
Noem een land waar je op vakantie kunt
Noem een Nederlandse zanger of zangeres
Noem een serie op een streamingdienst
Noem een dansje of dansstijl
Noem een gezelschapsspel
Noem iets wat je in een snackbar bestelt
Noem een automerk
Noem een app op je telefoon
Noem een stad in Nederland
Noem een eiland
Noem een sport met een bal
Noem iets wat je kunt doen op een zondag
Noem een kaassoort
Noem een bekende Nederlander
Noem een emoji
Noem iets wat je op een vrijgezellenfeest doet
Noem een voetbalclub
Noem iets wat je kunt huren
Noem een tv-programma van vroeger
Noem iets wat in een kampeertent ligt
Noem iets wat je op een terras bestelt
Noem een woord dat eindigt op -heid
Noem een merk kleding of schoenen
Noem een kaartspel
Noem iets wat je kunt winnen
Noem een hoofdstad
Noem een liedje dat iedereen meezingt
Noem iets met wielen
Noem iets wat je in de supermarkt vergeet`) },

    { id: 'familie', naam: 'Familie', emoji: '🏡', kleur: '#36c47a', uitleg: 'Ook leuk met kinderen erbij',
      wie: L(`
Wie zou het snelst een hele zak drop leegeten?
Wie zou het liefst een dag lang in pyjama blijven?
Wie zou een hond kunnen leren praten?
Wie zou op de kermis het eerst in de achtbaan willen?
Wie zou op een onbewoond eiland het eerst een hut bouwen?
Wie zingt het hardst mee in de auto?
Wie zou zijn of haar bord nooit leegeten als er spruitjes op liggen?
Wie zou het liefst een eigen snoepwinkel hebben?
Wie zou als eerste de weg kwijt zijn in een doolhof?
Wie zou een draak als huisdier nemen?
Wie lacht het hardst om zijn of haar eigen grapjes?
Wie zou het langst onder water kunnen blijven?
Wie zou het eerst een sneeuwpop maken als het sneeuwt?
Wie zou op Sinterklaasavond het snelst al zijn of haar cadeautjes openmaken?
Wie zou een eigen dierentuin beginnen?
Wie zou astronaut kunnen worden?
Wie zou het eerst wakker zijn op Kerstochtend?
Wie zou de beste juf of meester zijn?
Wie zou een week zonder snoep het moeilijkst vinden?
Wie zou het hardst schrikken van een spin?
Wie zou de mooiste tekening maken?
Wie zou de grootste zandkasteel bouwen op het strand?
Wie zou het liefst in een boomhut wonen?
Wie zou het eerst in slaap vallen in de auto?
Wie zou een uitvinding doen die de hele wereld kent?
Wie zou het langst kunnen hinkelen?
Wie zou de grappigste dans doen op een feestje?
Wie zou een geheim het slechtst kunnen bewaren?
Wie zou het liefst elke dag pannenkoeken eten?
Wie zou een record willen breken, en welke?
Wie zou een spookverhaal het engst kunnen vertellen?
Wie zou met dieren kunnen praten als dat kon?
Wie zou het snelst zijn kamer opruimen?
Wie zou de beste kok van de familie zijn?
Wie zou altijd het laatste koekje pakken?
Wie zou de beste piraat zijn?
Wie zou op vakantie het eerst het zwembad in springen?
Wie zou een hele dag kunnen stilzitten?
Wie zou het vaakst "Zijn we er bijna?" vragen?
Wie zou een prinses of prins kunnen zijn?`),
      cat: L(`
Noem een dier op de boerderij
Noem een dier in de dierentuin
Noem een kleur
Noem een fruitsoort
Noem een groente
Noem iets wat je in de klas vindt
Noem een sprookje
Noem een tekenfilm
Noem iets wat rond is
Noem iets wat geel is
Noem een speelgoed
Noem een vogel
Noem een beroep
Noem iets in de keuken
Noem een ijssmaak
Noem een snoepje
Noem iets wat je aantrekt als het koud is
Noem een vervoermiddel
Noem een lichaamsdeel
Noem een dier dat kan zwemmen
Noem iets wat in de badkamer ligt
Noem een spel op het schoolplein
Noem iets wat je op het strand ziet
Noem een feestdag
Noem een insect
Noem iets in de tuin
Noem een muziekinstrument
Noem iets wat je in de lucht ziet
Noem een sport
Noem een naam die begint met een S
Noem iets met een knop
Noem een dier met vier poten
Noem iets wat je op brood doet
Noem iets wat kan vliegen
Noem een vorm, zoals een vierkant`) },

    { id: 'werk', naam: 'Werk', emoji: '💼', kleur: '#3f8cff', uitleg: 'Voor de borrel met collega\'s',
      wie: L(`
Wie zou tijdens een online vergadering vergeten dat de microfoon aan staat?
Wie heeft de meeste tabbladen tegelijk open?
Wie zou een vergadering voorstellen die ook een mail had kunnen zijn?
Wie zou als eerste de baas worden?
Wie zou op vrijdagmiddag al om drie uur aan de borrel staan?
Wie zou de printer kapotmaken en stilletjes weglopen?
Wie zou zijn of haar lunch het vaakst vergeten?
Wie zou op de personeelsuitje het hardst meezingen?
Wie zou per ongeluk "allen beantwoorden" klikken?
Wie zou het eerst zijn of haar baan opzeggen om een wereldreis te maken?
Wie zou een eigen bedrijf beginnen?
Wie zou de meeste koffie drinken op een dag?
Wie zou een mail van drie zinnen sturen met vijf bijlagen?
Wie zou op kantoor een plant verzorgen die al lang dood is?
Wie zou het vaakst te laat komen bij de stand-up?
Wie zou een presentatie houden zonder één dia?
Wie zou een eigen kantoorhond meenemen?
Wie zou de grootste verzameling pennen hebben die niet van hem of haar zijn?
Wie zou een spreadsheet maken voor de boodschappen thuis?
Wie zou de verjaardag van de baas vergeten?
Wie zou op een congres alle gratis spullen meenemen?
Wie zou zichzelf het vaakst horen praten in een vergadering?
Wie zou zijn of haar camera de hele dag uit laten?
Wie zou het snelst een nieuwe collega bij de bijnaam noemen?
Wie zou bij een brandoefening het eerst buiten staan?
Wie zou zijn of haar bureau het netst houden?
Wie zou een koekje uit de la van een ander pakken?
Wie zou het langst in de lift blijven praten?
Wie zou een sollicitatiegesprek doen in een pak met korte broek eronder?
Wie zou op de kerstborrel de dansvloer openen?
Wie zou een week vakantie nemen en toch elke dag zijn of haar mail lezen?
Wie zou een eigen afkorting verzinnen die niemand begrijpt?
Wie zou de koffieautomaat repareren?
Wie zou als eerste met pensioen willen?
Wie zou het eerst een nieuw gadget op kantoor uitproberen?`),
      cat: L(`
Noem een woord dat je in een vergadering hoort
Noem een kantoorartikel
Noem een beroep
Noem een programma op de computer
Noem een smoes om te laat te komen
Noem iets in de kantine
Noem een Engels woord dat we op het werk gebruiken
Noem een bekend bedrijf
Noem iets wat je op een bureau vindt
Noem een afkorting
Noem iets wat je doet op een personeelsuitje
Noem een functietitel
Noem een vervoermiddel naar je werk
Noem iets wat je in je laptoptas hebt
Noem een dag- of weekblad
Noem een bank of verzekeraar
Noem iets wat je ziet op een bedrijventerrein
Noem een reden om een taart te trakteren
Noem een koffiesoort
Noem een bekend logo
Noem iets wat stuk kan gaan op kantoor
Noem een stad met een groot kantoor
Noem iets wat je plant voor na je werk
Noem een vaardigheid die op een cv staat
Noem iets wat je in de agenda zet`) },

    { id: 'gek', naam: 'Gek', emoji: '🤪', kleur: '#b27ae6', uitleg: 'Absurde vragen om om te lachen',
      wie: L(`
Wie zou een wedstrijd winnen tegen een eend, en hoe?
Wie zou als eerste worden ontvoerd door aliens, en teruggebracht omdat ze hem of haar niet aankonden?
Wie zou in een vorig leven een middeleeuwse ridder zijn geweest?
Wie zou een week lang als een kat kunnen leven?
Wie zou ruzie krijgen met een navigatiesysteem?
Wie zou een liefdesbrief schrijven aan een tosti?
Wie zou een jaar in een vuurtoren gaan wonen?
Wie zou per ongeluk koning van een klein land worden?
Wie zou met een paard naar de supermarkt gaan?
Wie zou een gesprek met een plant beginnen, en het winnen?
Wie zou een tijdmachine gebruiken om alleen een broodje terug te halen?
Wie zou een spookhuis opknappen en er een B&B van maken?
Wie zou zichzelf in een film spelen, maar slecht?
Wie zou een uur lang kunnen praten over een stoeptegel?
Wie zou een dinosaurus als huisdier willen, en hem Henk noemen?
Wie zou een record halen in het langst niet knipperen?
Wie zou in een musical gaan zingen bij de bakker?
Wie zou een hele dag achteruit lopen als iemand het vroeg?
Wie zou een eigen religie beginnen rond kaas?
Wie zou een robot bouwen die alleen afwast?
Wie zou een vriendschap sluiten met een duif?
Wie zou per ongeluk lid worden van een geheim genootschap?
Wie zou voor de grap solliciteren als astronaut, en worden aangenomen?
Wie zou op de maan een snackbar beginnen?
Wie zou een week lang alleen in rijm kunnen praten?
Wie zou zijn of haar eigen standbeeld laten maken?
Wie zou een zwerm bijen kunnen dirigeren?
Wie zou een gevecht met een gans verliezen?
Wie zou een complete opera zingen onder de douche?
Wie zou als eerste een selfie maken met een bigfoot?
Wie zou een hele dag in een kast verstoppen bij verstoppertje, en vergeten worden?
Wie zou een appel verwarren met een honkbal en er een homerun mee slaan?
Wie zou een rare uitvinding patenteren, zoals een paraplu voor je boterham?
Wie zou een wereldkampioenschap kussengevecht winnen?
Wie zou een sprekende papegaai hebben die al zijn of haar geheimen verklapt?
Wie zou een ruimteschip besturen met de handleiding ondersteboven?
Wie zou op een feest als enige verkleed zijn als banaan?
Wie zou in een spelshow alles winnen en dan de koelkast kiezen?
Wie zou een wolk proberen te vangen met een vlindernetje?
Wie zou een eigen taal verzinnen die alleen zijn of haar hond begrijpt?`),
      cat: L(`
Noem iets wat je niet in je mond moet stoppen
Noem iets wat piept
Noem iets wat je in een heksenketel gooit
Noem een superkracht
Noem een naam voor een goudvis
Noem iets wat plakt
Noem iets wat je meeneemt naar de maan
Noem een geluid dat een dier maakt
Noem iets wat te groot is voor een broekzak
Noem iets wat je nooit cadeau moet geven
Noem een slechte plek om te slapen
Noem iets wat stinkt
Noem een monster
Noem iets wat kan smelten
Noem een woord met dubbel o, zoals boot
Noem iets wat je niet in de wasmachine stopt
Noem een rare pizzatopping
Noem iets wat stuitert
Noem een naam voor een robot
Noem iets wat je onder een bed vindt
Noem iets wat je niet op een eerste date zegt
Noem iets wat krult
Noem een verzonnen ziekte die grappig klinkt
Noem een woord dat rijmt op kat
Noem iets wat je kunt opblazen`) },

    { id: 'pikant', naam: 'Pikant 18+', emoji: '🌶️', kleur: '#ff5a4f', uitleg: 'Ondeugend, alleen met volwassenen', volw: true,
      wie: L(`
Wie zou op een eerste date te veel over zijn of haar ex praten?
Wie zou een date hebben met iemand die hij of zij online leerde kennen, die anders bleek dan op de foto?
Wie zou het eerst verliefd worden op vakantie?
Wie zou een liefdesbrief schrijven en hem nooit versturen?
Wie zou flirten met de ober om korting te krijgen?
Wie zou als eerste zoenen op een feestje?
Wie zou per ongeluk een flirterig berichtje naar zijn of haar moeder sturen?
Wie zou op een bruiloft met een getuige zoenen?
Wie zou de meest gênante datingprofielfoto hebben?
Wie zou een geheime crush hebben op iemand in deze kamer?
Wie zou een date verzinnen om onder een afspraak uit te komen?
Wie zou zijn of haar eerste kus het mooist kunnen navertellen?
Wie zou op een dansvloer iemand het best kunnen versieren?
Wie zou een liefdesliedje zingen onder iemands raam?
Wie zou het langst vrijgezel blijven, en het daar prima mee hebben?
Wie zou op een vrijgezellenfeest het verst gaan?
Wie zou zijn of haar eigen trouwfeest vergeten te plannen?
Wie zou een romantisch weekend weg boeken en het verkeerde weekend kiezen?
Wie zou met een ex weer bij elkaar komen?
Wie zou het eerst op een datingapp swipen tijdens een feestje?
Wie zou een sexy foto per ongeluk in de familiegroep zetten?
Wie zou een wilde vakantieliefde hebben gehad?
Wie zou een date meenemen naar een dure zaak en dan zijn of haar pinpas vergeten?
Wie zou het snelst blozen bij een compliment?
Wie zou een bijnaam hebben voor zijn of haar lief die niemand mag weten?
Wie zou de spannendste plek kiezen om te zoenen?
Wie zou zich het eerst verkleden voor een rollenspel?
Wie zou een openingszin gebruiken die nooit werkt, en het toch blijven proberen?
Wie zou een avond stappen eindigen met een telefoonnummer op zijn of haar arm?
Wie zou het eerst een liefdesverklaring doen na twee wijntjes?
Wie zou een blind date afspreken met iemand die hij of zij al kende?
Wie zou op een eerste date al over kinderen beginnen?
Wie zou het best kunnen flirten met alleen zijn of haar ogen?
Wie zou het eerst toegeven dat hij of zij een romantische film mooi vond?
Wie zou een date beoordelen met een cijfer in de groepsapp?`),
      cat: L(`
Noem een plek voor een eerste date
Noem een openingszin om iemand te versieren
Noem een romantische film
Noem iets wat je op een eerste date beter niet doet
Noem een koosnaampje
Noem een romantische stad
Noem iets wat je meeneemt naar een picknick voor twee
Noem een liefdesliedje
Noem een datingapp of manier om iemand te leren kennen
Noem iets wat je aantrekt voor een date
Noem een reden om het uit te maken
Noem een plek om te zoenen
Noem iets wat je cadeau geeft op Valentijnsdag
Noem een bekend stel uit film, tv of muziek
Noem iets wat je zegt als je iemand leuk vindt
Noem iets wat je doet op een vrijgezellenfeest
Noem een gerecht voor een romantisch diner
Noem een slechte smoes om iemand niet terug te bellen
Noem iets wat je in een hotelkamer vindt
Noem iets wat je in bed doet, behalve slapen (netjes houden!)`) }
  ];

  // Opdrachten voor wie ontploft. Kort, onschuldig, binnen een minuut te doen.
  const OPDRACHTEN = L(`
Doe tien seconden een kip na, met geluid.
Praat tot je volgende beurt met een Belgisch of Limburgs accent.
De groep geeft je een nieuwe bijnaam voor de rest van het spel.
Vertel een mop. Lacht er niemand, dan nog een.
Zing het refrein van een liedje dat de persoon links van je kiest.
Doe vijf squats terwijl je je naam spelt.
Geef de persoon rechts van je een gemeend compliment.
Laat de anderen raden welk dier je nadoet, zonder geluid.
Praat de volgende ronde als een sportverslaggever.
Vertel in drie zinnen het gênantste wat je deze maand overkwam.
Laat de persoon links van je een selfie met jou maken, met de gekste bek.
Doe twintig seconden een robotdansje.
Noem in tien seconden vijf dingen die blauw zijn.
Zeg het alfabet zo snel mogelijk. De groep telt de seconden.
Houd tot je volgende beurt je pink omhoog. Vergeten? Nog een opdracht.
Imiteer iemand in deze kamer. De rest raadt wie het is.
Vertel welke superkracht je zou kiezen en waarom.
Spreek de groep toe als koning of koningin, met een korte troonrede.
Doe een reclame voor het ding dat het dichtst bij je ligt.
Sta op één been tot de volgende ronde begint.
Zeg tegen iedereen om de beurt iets wat je leuk aan hem of haar vindt.
Fluit of neurie een liedje. Wie het als eerste raadt, mag de volgende opdracht kiezen.
Vertel je beste herinnering aan iemand in deze kamer.
Praat tot je volgende beurt alleen in vragen.
Doe een catwalk door de kamer en weer terug.
Laat de groep een woord kiezen dat je de rest van het spel niet mag zeggen.
Doe dertig seconden een mime: opgesloten in een glazen doos.
Bedenk een gedichtje van vier regels over de bom.
Laat iemand je haar of je kraag 'stylen' voor de rest van het spel.
Vertel welk beroep je als kind wilde en doe het tien seconden na.
Ruil van plek met iemand naar keuze.
Laat de persoon rechts van je een emoji kiezen die je met je gezicht nadoet.
Zeg drie keer snel achter elkaar: de kat krabt de krullen van de trap.
Doe een stemmetje van een tekenfilmfiguur tot je volgende beurt.
Kies iemand die met jou een high five van tien seconden doet.`);
  const OPDRACHTEN_PIKANT = L(`
Vertel over je slechtste date ooit, in dertig seconden.
Geef je beste openingszin, en probeer hem op de persoon links van je.
Doe tien seconden je meest verleidelijke blik naar iemand naar keuze.
Vertel wie je eerste crush was.
Lees het laatste berichtje voor dat je aan je lief of crush stuurde. Of doe vijf push-ups.
Geef iemand naar keuze een handkus, zoals een ridder.
Beschrijf je ideale date in drie woorden.
Zeg welke beroemdheid je zou kiezen voor een etentje met z'n tweeën.
Fluister iemand naar keuze een compliment in het oor.
Doe vijftien seconden een slowdans met een kussen.
Vertel het gekste dat je ooit deed om iemand te versieren.
Laat de groep raden: wat is je verborgen talent op een feestje?`);

  const DATA = { PAKKETTEN, OPDRACHTEN, OPDRACHTEN_PIKANT };
  root.EXPLOSIE_DATA = DATA;
  if (typeof module === 'object' && module.exports) module.exports = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
