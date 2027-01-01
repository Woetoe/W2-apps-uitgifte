/* Mokum bij Nacht — Ludo en zijn tafel met oude spullen, op de kop van het KNSM-eiland. Alleen tekst; het spel (spel.js) regelt beeld en geld.
   Ludo is verzonnen. De feiten over de spullen kloppen echt. */
export const LUDO = { x: 1742, z: -1843.5, yaw: -.68 };
/** De spullen op zijn tafel, van links naar rechts (zie antiekTafel in model.js). */
export const STUK = ['tegel', 'stoof', 'klok', 'theepot', 'doosje', 'globe', 'beddenpan'];
export const BEGIN = { vrij: 'begin', praat: [['ludo', 'Welkom op de kop! Verder naar het oosten is het zwemmen. Raak niks aan, behalve als je het mooi vindt.'], ['ludo', 'Ik heb oude spullen, en bij elk ding een verhaal. Waar heb je zin in?']],
  keus: [['Een potje', [['ludo', 'Vijf vragen. Kijk goed naar de tafel. Vijf euro voor elk goed antwoord.']], 'potje'], ['Een speech', [['ludo', 'Eindelijk iemand die erom vraagt! Zet je motor uit, dit duurt even.']], 'speech'], ['Straks misschien', [['ludo', 'Geen haast. Deze spullen wachten al honderd jaar.']], 'straks']] };
export const SPEECH = { vrij: 'speech', praat: [
  ['ludo', 'Kijk. Een ding heet meestal pas antiek als het honderd jaar oud is. Dus wij twee mogen nog even oefenen.'],
  ['ludo', 'Deze tegel. Vier hoekjes, één blauw bootje. Er heeft een kind naar gekeken dat zijn pap niet lustte. In 1700!', 'tegel'],
  ['ludo', 'De stoof. Kooltje erin, voeten erop. Zo zat je warm in een ijskoude kerk. En de preek duurde lang.', 'stoof'],
  ['ludo', 'Mensen vragen altijd: wat is het waard? Verkeerde vraag! Vraag: wie heeft het vastgehouden?', 'theepot'],
  ['ludo', 'Een kras is geen fout. Een kras is een dinsdagmiddag waarop iemand even niet oplette.', 'klok'],
  ['jij', 'Mijn scooter zit vol dinsdagmiddagen.'],
  ['ludo', 'Precies! Goed bewaren dus. Over tachtig jaar staat hij hier op tafel. Hier, een tientje, omdat je luisterde.']], geld: 10 };
/** [stuk op tafel, vraag, goede antwoord, twee foute, uitleg] */
export const VRAGEN = [
  ['tegel', 'Een Delfts blauwe tegel. Van wie keken de Delftse pottenbakkers dat blauw op wit af?', 'Van Chinees porselein', ['Van Spaanse tapijten', 'Van de lucht boven Delft'], 'Schepen brachten porselein uit China mee. Dat wilde iedereen, dus gingen ze het in Delft namaken.'],
  ['stoof', 'Een houten kistje met gaatjes bovenin. Wat deed je ermee?', 'Je voeten warmen', ['Kaas laten rijpen', 'Een kanarie vervoeren'], 'Een stoof! Er ging een potje met een gloeiend kooltje in, en dan je voeten erop.'],
  ['klok', 'Deze Friese hangklok heet een staartklok. Waarom?', 'Door de lange kast onderaan', ['Er zat een kat bij', 'Hij loopt altijd achter'], 'In dat lange stuk slingert de slinger. Onder de klok hangt het als een staart.'],
  ['theepot', 'Er lopen gouden naden over deze Japanse theepot. Hoe komt dat?', 'Hij was gebroken en is gelijmd', ['Hij is van een keizer', 'De schilder had een trillende hand'], 'Kintsugi heet dat: lijmen met lak en goud. De breuk mag je zien, want die hoort bij het verhaal.'],
  ['beddenpan', 'Een koperen pan met een deksel en een heel lange steel. Waarvoor was die?', 'Om het bed te verwarmen', ['Om pannenkoeken te keren', 'Om vissen te scheppen'], 'Een beddenpan. Hete kolen erin, en dan ermee heen en weer tussen de lakens. Wel blijven bewegen!'],
  ['globe', 'Deze globe is een kopie van een uit 1700. Welk werelddeel ontbreekt er nog?', 'Antarctica', ['Afrika', 'Zuid-Amerika'], 'Dat zag voor het eerst iemand in 1820. Tot die tijd tekenden ze er zeemonsters. Ook mooi.'],
  ['doosje', 'Een klein zilveren doosje, precies goed voor een vestzak. Wat zat erin?', 'Snuiftabak', ['Melktandjes', 'Schoensmeer'], 'Een snuifdoos. Een snufje tabak in je neus, flink niezen, en doen alsof het deftig is.'],
  ['doosje', 'Hoe zie je of iets echt zilver is?', 'Aan de kleine keurmerken', ['Het blijft altijd glimmen', 'Een magneet blijft eraan hangen'], 'Zoek de stempeltjes. En zilver wordt juist dof, dus wat altijd glimt vertrouw ik niet.'],
  ['klok', 'Onder deze klok ligt vers, licht poeder. Wat is er aan de hand?', 'Er zit houtworm in', ['De tijd vliegt eruit', 'Hij is pas gepoetst'], 'Vers boormeel! Dan zijn ze nog aan het eten. Zet hem apart, anders eten ze straks de tafel ook op.'],
  ['beddenpan', 'Oud koper krijgt een bruine of groene laag. Hoe heet die?', 'Patina', ['Panna cotta', 'Piccalilli'], 'Patina! Bij een oud beeldje poets je dat er nooit af. Dan poets je honderd jaar weg.'],
  ['tegel', 'Op een kist hier staat KNSM, net als op dit eiland. Wat vervoerden die schepen?', 'Mensen en vracht over zee', ['Alleen bloembollen', 'Trams naar het Dapperplein'], 'De Koninklijke Nederlandsche Stoomboot-Maatschappij. Hier vertrokken de boten, tot in de jaren zeventig.']
];
/** Kiest vijf vragen, en zet de antwoorden door elkaar. toeval geeft een getal van 0 tot 1. */
export function potje(toeval = Math.random) {
  const schud = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(toeval() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return schud(VRAGEN).slice(0, 5).map(([stuk, vraag, goed, fout, uitleg], i) => ({ vrij: 'vraag', praat: [['ludo', `Vraag ${i + 1}. ${vraag}`, stuk]], keus: schud([[goed, 1], ...fout.map(f => [f, 0])]).map(([t, ok]) => [t, [['ludo', (ok ? 'Goed! ' : 'Mis! ') + uitleg, stuk]], ok ? 'goed' : 'fout']) }));
}
export const SLOT = n => ({ vrij: 'slot', geld: n * 5, praat: [['ludo', n === 5 ? 'Vijf van de vijf! Jij mag hier achter de tafel staan. Ik ga wel op de scooter.' : n >= 3 ? `${n} van de 5. Keurig! Jij hebt vroeger opgelet bij je oma op zolder.` : n ? `${n} van de 5. Geeft niks. Antiek leer je langzaam, het gaat ook nergens heen.` : 'Nul van de 5. Knap, dat lukt bijna niemand. Kom morgen terug, dan zijn de spullen weer een dag ouder.']] });
