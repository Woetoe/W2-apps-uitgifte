/* W2 Apps — Bolwerk: alle torens met hun drie upgradepaden en meesterupgrade (gegevens, geen rekenwerk).
   Hoort bij engine.js (laad dit ervóór); in node haalt engine.js het zelf op met require. */
(function (root) {
  'use strict';
  // Een upgrade is { n: naam, p: prijs, t: uitleg, m: wijziging }. In m: getallen tellen op, behalve de sleutels in ZET (hoogste telt) en X (vermenigvuldigen).
  const TORENS = {
    boog: {
      naam: 'Boogschutter', e: '🏹', prijs: 200, kl: '#8a5a2a', uitleg: 'Schiet snel pijlen. Raakt ook vliegende vijanden.',
      meester: { n: 'Meesterschutter', p: 15000, t: '2× zo zware pijlen, 50% sneller, door pantser', m: { schadeX: 2, tempoX: 1.5, pantser: true }, drempel: 20000 },
      st: { bereik: 115, tempo: 1.3, schade: 1, door: 2, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520 },
      paden: [
        { n: 'Scherpe punten', u: [
          { n: 'Stalen punten', p: 140, t: '+1 schade', m: { schade: 1 } },
          { n: 'Doorboorders', p: 220, t: 'Pijlen gaan door 2 vijanden extra', m: { door: 2 } },
          { n: 'Pantserbrekers', p: 600, t: 'Raakt ook gepantserde ridders, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Meesterschutter', p: 1400, t: '+3 schade, pijlen gaan nog verder door', m: { schade: 3, door: 3 } },
          { n: 'Woudlegende', p: 5200, t: 'Enorme pijlen: +8 schade en veel sneller', m: { schade: 8, door: 6, tempoX: 1.5 } }] },
        { n: 'Snelle handen', u: [
          { n: 'Snelle handen', p: 120, t: 'Schiet 25% sneller', m: { tempoX: 1.25 } },
          { n: 'Nog sneller', p: 200, t: 'Schiet nog 30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele pijl', p: 700, t: 'Schiet 2 pijlen tegelijk', m: { multi: 2 } },
          { n: 'Pijlenregen', p: 1600, t: 'Een waaier van 5 pijlen', m: { multi: 5, tempoX: 1.2 } },
          { n: 'Stormboog', p: 6000, t: 'Een storm van pijlen: 2,5× zo snel', m: { tempoX: 2.5, schade: 2 } }] },
        { n: 'Valkenoog', u: [
          { n: 'Hoge toren', p: 100, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Valkenoog', p: 180, t: 'Ziet verborgen vijanden, nog groter bereik', m: { bereik: 25, kogelSnelX: 1.4, ziet: true } },
          { n: 'Brandpijlen', p: 550, t: 'Pijlen steken vijanden in brand (ook ridders)', m: { brandDps: 1.5, brandDuur: 3 } },
          { n: 'Vuurregen', p: 1500, t: 'Fellere brand en +2 schade', m: { brandDps: 4, schade: 2 } },
          { n: 'Zonneschutter', p: 5500, t: 'Pijlen van zonnevuur', m: { schade: 6, brandDps: 12, bereik: 40 } }] }
      ]
    },
    kanon: {
      naam: 'Kanon', e: '💣', prijs: 450, kl: '#4a4a52', uitleg: 'Kogels ontploffen en raken een groepje. Werkt tegen pantser, niet tegen vliegende vijanden.',
      meester: { n: 'Belegeringskanon', p: 18000, t: 'Kogels 2,6× zo zwaar', m: { schadeX: 2.6 }, drempel: 25000 },
      st: { bereik: 110, tempo: 0.85, schade: 1.2, door: 14, splash: 36, soort: 'boem', pantser: true, kogel: 'bal', kogelSnel: 380 },
      paden: [
        { n: 'Grotere kogels', u: [
          { n: 'Grotere kogels', p: 300, t: 'Grotere ontploffing', m: { splash: 12, door: 8 } },
          { n: 'Zwaarder kruit', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Clusterbom', p: 900, t: 'Elke kogel valt uiteen in 4 kleine bommen', m: { cluster: 4 } },
          { n: 'Verwoester', p: 2600, t: '+4 schade, nog grotere klap', m: { schade: 4, splash: 15, door: 15 } },
          { n: 'Vuurberg', p: 9000, t: 'Vernietigend: +12 schade, dubbel tegen bazen', m: { schade: 12, splash: 20, baasx: 2, door: 20 } }] },
        { n: 'Snel laden', u: [
          { n: 'Snel laden', p: 250, t: 'Schiet 30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele loop', p: 450, t: 'Schiet nog 40% sneller', m: { tempoX: 1.4 } },
          { n: 'Luchtafweer', p: 700, t: 'Raakt nu ook vliegende vijanden', m: { lucht: true } },
          { n: 'Kanonnade', p: 2200, t: 'Schiet 2× zo snel', m: { tempoX: 2 } },
          { n: 'Donderbatterij', p: 7500, t: 'Weer 2× zo snel en +4 schade', m: { tempoX: 2, schade: 4 } }] },
        { n: 'Schokgolf', u: [
          { n: 'Verder schieten', p: 200, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Schokgolf', p: 350, t: 'Geraakte vijanden lopen even langzamer', m: { traagF: 0.7, traagDuur: 1 } },
          { n: 'Verdovende knal', p: 1100, t: 'Geraakte vijanden staan even stil', m: { verdoof: 0.6 } },
          { n: 'Aardbeving', p: 3000, t: 'Langer verdoofd, grotere klap, +2 schade', m: { verdoof: 1, splash: 20, schade: 2 } },
          { n: 'Bergsplijter', p: 8500, t: '+8 schade en lang verdoofd', m: { verdoof: 1.5, schade: 8 } }] }
      ]
    },
    ijs: {
      naam: 'IJskristal', e: '❄️', prijs: 350, kl: '#5aa8d8', uitleg: 'Een koude golf remt alle vijanden in de buurt af.',
      meester: { n: 'Eeuwige winter', p: 16000, t: 'Bijna stilstand, vijanden worden bros, ook bazen worden trager', m: { traagF: 0.3, bros: 3, baasTraag: true, schadeX: 2, tempoX: 1.3 }, drempel: 8000 },
      st: { bereik: 80, tempo: 0.6, schade: 0, door: 40, soort: 'ijs', golf: true, lucht: true, pantser: true, traagF: 0.55, traagDuur: 1.6 },
      paden: [
        { n: 'Diepvries', u: [
          { n: 'Kouder', p: 200, t: 'Remt sterker en langer af', m: { traagF: 0.42, traagDuur: 0.5 } },
          { n: 'IJspegels', p: 350, t: 'De kou doet ook schade', m: { schade: 0.5 } },
          { n: 'Bevriezen', p: 900, t: 'Vijanden vriezen even helemaal vast', m: { verdoof: 0.8 } },
          { n: 'Poolstorm', p: 2500, t: '+3 schade, groter bereik', m: { schade: 3, bereik: 20 } },
          { n: 'Eeuwige winter', p: 8000, t: '+8 schade, lang bevroren, heel groot bereik', m: { schade: 8, verdoof: 1.6, bereik: 50 } }] },
        { n: 'IJsscherven', u: [
          { n: 'Grotere kristal', p: 180, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Snelle golven', p: 300, t: 'Koude golven 40% vaker', m: { tempoX: 1.4 } },
          { n: 'Bros ijs', p: 1000, t: 'Afgeremde vijanden krijgen +1 schade van álle torens', m: { bros: 1, schade: 1 } },
          { n: 'Scherven', p: 2200, t: '+3 schade, vaker', m: { schade: 3, tempoX: 1.3 } },
          { n: 'Kristalkoning', p: 7000, t: 'Heel bros: +3 extra schade van alle torens', m: { bros: 3, schade: 6 } }] },
        { n: 'IJsmuur', u: [
          { n: 'Lang koud', p: 150, t: 'Afremmen duurt langer', m: { traagDuur: 1 } },
          { n: 'Koude adem', p: 400, t: 'Koude golven 25% vaker', m: { tempoX: 1.25 } },
          { n: 'Mammoetijs', p: 1100, t: 'Remt ook bazen en golems af', m: { baasTraag: true } },
          { n: 'IJsvlakte', p: 2600, t: 'Remt veel sterker af, groter bereik', m: { traagF: 0.3, bereik: 25 } },
          { n: 'Gletsjer', p: 6500, t: 'Bijna stilstand, +4 schade', m: { traagF: 0.18, traagDuur: 2, schade: 4 } }] }
      ]
    },
    vuur: {
      naam: 'Vuurpot', e: '🔥', prijs: 500, kl: '#c8502a', uitleg: 'Een vlammenzee rond de toren. Werkt tegen pantser en vliegende vijanden.',
      meester: { n: 'Drakenadem', p: 18000, t: 'Vuur 2× zo heet, groter bereik, smelt pantser', m: { schadeX: 2, brandDpsX: 2, tempoX: 1.3, bereik: 30, smelt: true }, drempel: 40000 },
      st: { bereik: 68, tempo: 2, schade: 0.3, door: 40, soort: 'vuur', golf: true, lucht: true, pantser: true, brandDps: 0.5, brandDuur: 2 },
      paden: [
        { n: 'Heter', u: [
          { n: 'Heter vuur', p: 250, t: 'Meer schade', m: { schade: 0.3 } },
          { n: 'Blauwe vlam', p: 450, t: 'Nog heter, fellere brand', m: { schade: 0.5, brandDps: 1 } },
          { n: 'Lavapot', p: 1100, t: 'Gloeiende lava: +1 schade', m: { schade: 1 } },
          { n: 'Inferno', p: 3200, t: '+2 schade, felle brand', m: { schade: 2, brandDps: 4 } },
          { n: 'Zonnevlam', p: 10000, t: 'Vuur van de zon', m: { schade: 6, brandDps: 12 } }] },
        { n: 'Grote vlam', u: [
          { n: 'Lange vlam', p: 200, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Blaasbalg', p: 400, t: '30% vaker', m: { tempoX: 1.3 } },
          { n: 'Vuurring', p: 1000, t: 'Nog groter bereik', m: { bereik: 25 } },
          { n: 'Vuurstorm', p: 2800, t: '50% vaker, groter bereik', m: { tempoX: 1.5, bereik: 20 } },
          { n: 'Feniks', p: 9000, t: 'Een vurige vogel: alles groter', m: { bereik: 40, schade: 3, tempoX: 1.5 } }] },
        { n: 'Gloed', u: [
          { n: 'Gloeiende kolen', p: 180, t: 'Brand duurt langer', m: { brandDuur: 1.5 } },
          { n: 'Smeltend pantser', p: 500, t: 'Dubbele schade tegen gepantserde vijanden', m: { smelt: true } },
          { n: 'Gouden vlam', p: 900, t: '+2 goud voor elke vijand die hier sneuvelt', m: { goudKill: 2 } },
          { n: 'Drakenadem', p: 2500, t: 'Felle, lange brand', m: { brandDps: 3, brandDuur: 1 } },
          { n: 'Hart van de vulkaan', p: 8000, t: '3× schade tegen bazen, +3 schade', m: { baasx: 3, schade: 3 } }] }
      ]
    },
    ballista: {
      naam: 'Ballista', e: '🎯', prijs: 400, duurder: 1.6, kl: '#6a4a2a', uitleg: 'Bazenjager: raakt de sterkste vijand op de hele kaart, dwars door pantser en steen. Zwak tegen drommen. Elke volgende Ballista is duurder.',
      meester: { n: 'Koningsschicht', p: 22000, t: '2× zo zware schichten, 4× tegen bazen, kaatst door', m: { schadeX: 1.9, baasx: 4, door: 2 }, drempel: 6000 },
      st: { bereik: 2000, tempo: 0.5, schade: 7, door: 1, soort: 'scherp', lucht: true, direct: true, doel: 'sterkste', pantser: true, zwaar: true },   // balans 19 dec: was 4 schade, zonder pantser
      paden: [
        { n: 'Zware schichten', u: [
          { n: 'Zware schicht', p: 300, t: '+5 schade', m: { schade: 5 } },
          { n: 'Stalen punt', p: 550, t: '+7 schade', m: { schade: 7 } },
          { n: 'Reuzenschicht', p: 1600, t: '+14 schade, de klap verdooft even', m: { schade: 14, verdoof: 0.3 } },
          { n: 'Drakendoder', p: 4000, t: '+35 schade, dubbel tegen bazen', m: { schade: 35, baasx: 2 } },
          { n: 'Godenspeer', p: 12000, t: '+80 schade, 3× tegen bazen', m: { schade: 80, baasx: 3 } }] },
        { n: 'Herladen', u: [
          { n: 'Snel spannen', p: 250, t: '35% sneller', m: { tempoX: 1.35 } },
          { n: 'Dubbel spannen', p: 450, t: 'Nog 35% sneller', m: { tempoX: 1.35 } },
          { n: 'Repeteerballista', p: 1400, t: '40% sneller, +4 schade', m: { tempoX: 1.4, schade: 4 } },
          { n: 'Schichtenmachine', p: 4200, t: '50% sneller, +10 schade', m: { tempoX: 1.5, schade: 10 } },
          { n: 'Schichtenkanon', p: 11000, t: '50% sneller, +20 schade', m: { tempoX: 1.5, schade: 20 } }] },
        { n: 'Jager', u: [
          { n: 'Kaatsende schicht', p: 300, t: 'Kaatst door naar een tweede vijand (half zo hard)', m: { door: 1 } },
          { n: 'Splijtschicht', p: 600, t: 'Raakt 3 vijanden, +1 schade', m: { door: 1, schade: 1 } },
          { n: 'Premiejager', p: 1200, t: '+3 goud voor elke vijand die hij velt', m: { goudKill: 3 } },
          { n: 'Ontploffende schicht', p: 2800, t: 'Schichten ontploffen', m: { splash: 40, schade: 3 } },
          { n: 'Elitejager', p: 9000, t: '+10 schade, 50% sneller', m: { schade: 10, tempoX: 1.5 } }] }
      ]
    },
    griffioen: {
      naam: 'Griffioennest', e: '🦅', prijs: 400, kl: '#b8863a', terrein: 'lucht',
      meester: { n: 'Griffioenkoningin', p: 20000, t: 'Zes griffioenen, 2× zo scherpe klauwen, dubbel tegen vliegers', m: { multi: 6, schadeX: 2.1, luchtx: 2 }, drempel: 15000 },
      uitleg: 'Griffioenen vliegen rondjes boven het nest en duiken op alles wat in de buurt komt, ook op vliegende vijanden. Het nest mag ook op rotsen, tussen de bomen of op het water.',
      st: { bereik: 115, tempo: 1.8, schade: 2.5, door: 1, soort: 'scherp', lucht: true, vlieg: true, klauw: 60, multi: 1 },
      paden: [
        { n: 'Scherpe klauwen', u: [
          { n: 'Scherpe klauwen', p: 180, t: '+1 schade', m: { schade: 1 } },
          { n: 'IJzeren klauwen', p: 320, t: 'Raakt ook gepantserde ridders, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Tweede griffioen', p: 900, t: 'Er vliegt een tweede griffioen mee', m: { multi: 2 } },
          { n: 'Griffioenenzwerm', p: 2600, t: 'Vier griffioenen, +3 schade', m: { multi: 4, schade: 3 } },
          { n: 'Griffioenkoning', p: 8000, t: 'Enorme klauwen: +12 schade, dubbel tegen bazen', m: { schade: 12, baasx: 2 } }] },
        { n: 'Vleugelslag', u: [
          { n: 'Snelle vleugels', p: 150, t: 'Duikt 25% vaker', m: { tempoX: 1.25 } },
          { n: 'Windvlaag', p: 280, t: 'Blaast vijanden een stukje terug', m: { terug: 14 } },
          { n: 'Wervelwind', p: 950, t: 'Duikt 50% vaker en blaast verder terug', m: { tempoX: 1.5, terug: 24 } },
          { n: 'Storm', p: 2400, t: 'Heel ver terugblazen, +2 schade', m: { terug: 36, schade: 2 } },
          { n: 'Orkaan', p: 7000, t: '2× zo vaak, enorme windstoten, +4 schade', m: { tempoX: 2, terug: 50, schade: 4 } }] },
        { n: 'Arendsoog', u: [
          { n: 'Wijde kring', p: 120, t: 'Vliegt een grotere kring', m: { bereik: 30 } },
          { n: 'Arendsoog', p: 220, t: 'Langere klauwen, groter bereik', m: { klauw: 15, bereik: 15 } },
          { n: 'Luchtjager', p: 700, t: 'Dubbele schade tegen vliegende vijanden', m: { luchtx: 2 } },
          { n: 'Hemelheer', p: 2000, t: '+3 schade, nog grotere kring', m: { schade: 3, bereik: 30 } },
          { n: 'Zonnegriffioen', p: 6500, t: 'Klauwen van zonnevuur: +6 schade en brand', m: { schade: 6, brandDps: 8, brandDuur: 3 } }] }
      ]
    },
    kraken: {
      naam: 'Kraken', e: '🐙', prijs: 450, kl: '#7a4aa8', terrein: 'water',
      meester: { n: 'Krakenkoning', p: 20000, t: 'Acht tentakels, 3× zo hard, sleurt verder terug, ook bazen', m: { multi: 8, schadeX: 3, terug: 30, baasTerug: true, verdoof: 0.4 }, drempel: 12000 },
      uitleg: 'Alleen op water. Sleurt vijanden een stuk terug en maakt ze nat: natte vijanden krijgen 25% meer schade van je andere torens. Raakt geen vliegers. Dubbel tegen vuursalamanders.',
      st: { bereik: 125, tempo: 1, schade: 4, door: 1, soort: 'water', pantser: true, grijp: true, multi: 2, terug: 24, nat: 1.25 },
      paden: [
        { n: 'Grijparmen', u: [
          { n: 'Lange armen', p: 160, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Vier armen', p: 380, t: 'Grijpt 4 vijanden tegelijk', m: { multi: 4 } },
          { n: 'Zes armen', p: 1100, t: 'Grijpt 6 vijanden tegelijk, +2 schade', m: { multi: 6, schade: 2 } },
          { n: 'Acht armen', p: 3200, t: 'Grijpt 8 vijanden, +4 schade', m: { multi: 8, schade: 4 } },
          { n: 'Zeemonster', p: 8500, t: 'Grijpt 12 vijanden, +12 schade', m: { multi: 12, schade: 12 } }] },
        { n: 'Draaikolk', u: [
          { n: 'Sterke zuiging', p: 200, t: 'Sleurt verder terug', m: { terug: 32 } },
          { n: 'Kolk', p: 400, t: 'Gegrepen vijanden lopen even langzamer', m: { traagF: 0.6, traagDuur: 1.5 } },
          { n: 'Draaikolk', p: 1200, t: 'Nog verder terug, 30% vaker, +3 schade', m: { terug: 45, tempoX: 1.3, schade: 3 } },
          { n: 'Maalstroom', p: 3000, t: 'Sleurt ook bazen en golems een stukje terug, +8 schade', m: { baasTerug: true, terug: 60, schade: 8 } },
          { n: 'Zeegod', p: 8000, t: '2× zo vaak, +15 schade', m: { tempoX: 2, schade: 15 } }] },
        { n: 'Diepzee', u: [
          { n: 'Zuignappen', p: 150, t: '+2 schade', m: { schade: 2 } },
          { n: 'Inktwolk', p: 350, t: 'Gegrepen vijanden staan even stil. Nat telt nu voor 40% meer schade', m: { verdoof: 0.5, nat: 1.4 } },
          { n: 'Diepzeedruk', p: 1000, t: '+6 schade', m: { schade: 6 } },
          { n: 'Leviathan', p: 2800, t: '+12 schade, dubbel tegen bazen. Nat telt voor 60% meer', m: { schade: 12, baasx: 2, nat: 1.6 } },
          { n: 'Oermonster', p: 7500, t: '+30 schade, langer stil. Nat telt dubbel', m: { schade: 30, verdoof: 1, nat: 2 } }] }
      ]
    },
    vulkaan: {
      naam: 'Vulkaan', e: '🌋', prijs: 550, kl: '#c8401a', terrein: 'lava',
      meester: { n: 'Wereldbrand', p: 22000, t: 'Vijf lavabommen tegelijk, 2× zo heet, hetere plassen', m: { multi: 5, schadeX: 1.9, plasDpsX: 2, plasR: 10 }, drempel: 25000 },
      uitleg: 'Alleen op lava. Spuwt lavabommen die ontploffen; waar ze landen, blijft de weg even branden. Werkt tegen pantser, niet tegen vliegende vijanden of salamanders.',
      st: { bereik: 125, tempo: 0.55, schade: 2, door: 12, splash: 34, soort: 'lava', pantser: true, kogel: 'lava', kogelSnel: 300, plas: true, plasR: 22, plasDuur: 2.5, plasDps: 1.2 },
      paden: [
        { n: 'Magma', u: [
          { n: 'Hete stenen', p: 250, t: '+1 schade', m: { schade: 1 } },
          { n: 'Grote bommen', p: 450, t: 'Grotere ontploffing', m: { splash: 14, door: 8 } },
          { n: 'Uitbarsting', p: 1100, t: 'Spuwt 3 bommen tegelijk', m: { multi: 3 } },
          { n: 'Pyroclast', p: 3000, t: '+5 schade, nog grotere klap', m: { schade: 5, splash: 16, door: 12 } },
          { n: 'Supervulkaan', p: 9500, t: '+14 schade, dubbel tegen bazen', m: { schade: 14, baasx: 2, splash: 20 } }] },
        { n: 'Lavastroom', u: [
          { n: 'Lange gloed', p: 200, t: 'De weg brandt langer', m: { plasDuur: 2 } },
          { n: 'Brede stroom', p: 380, t: 'Grotere plassen', m: { plasR: 10 } },
          { n: 'Smeltkroes', p: 1000, t: 'Dubbel tegen gepantserde vijanden', m: { smelt: true } },
          { n: 'Vuurzee', p: 2600, t: 'Veel heter: plassen doen 4× zoveel', m: { plasDpsX: 4 } },
          { n: 'Lavarivier', p: 7000, t: 'Enorme plassen die lang branden', m: { plasR: 18, plasDuur: 4, plasDpsX: 2 } }] },
        { n: 'Rookpluim', u: [
          { n: 'Hoge krater', p: 150, t: 'Groter bereik', m: { bereik: 30 } },
          { n: 'Snel spuwen', p: 300, t: '30% vaker', m: { tempoX: 1.3 } },
          { n: 'Asregen', p: 900, t: 'Wie door een plas loopt, loopt langzamer', m: { plasTraag: 0.6 } },
          { n: 'Obsidiaan', p: 2200, t: 'Vijanden in een plas krijgen +2 schade van alle torens', m: { plasBros: 2 } },
          { n: 'Vuurberg', p: 6500, t: '2× zo vaak, +4 schade', m: { tempoX: 2, schade: 4 } }] }
      ]
    },
    woud: {
      naam: 'Woudloper', e: '🌿', prijs: 300, kl: '#3f7a32', terrein: 'bos', uitleg: 'Verstopt zich in een bosje. Ziet verborgen vijanden en schiet ver.',
      meester: { n: 'Woudgod', p: 16000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 15000 },
      st: { bereik: 135, tempo: 1.4, schade: 2, door: 1, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520, ziet: true },
      paden: [
        { n: 'Giftige pijlen', u: [
          { n: 'Giftige punt', p: 250, t: 'Gif: schade over tijd, ook op salamanders', m: { brandDps: 0.6, brandDuur: 3, gif: true } },
          { n: 'Slangengif', p: 500, t: 'Sterker gif, +1 schade', m: { brandDps: 0.6, schade: 1 } },
          { n: 'Nachtschade', p: 1400, t: 'Dodelijk gif, vijanden worden bros', m: { brandDps: 2, bros: 1 } },
          { n: 'Pijlgifkikker', p: 3600, t: 'Gif ×3, +3 schade, door pantser', m: { brandDps: 6, schade: 3, pantser: true } },
          { n: 'Doodskruid', p: 9000, t: 'Verschrikkelijk gif, +10 schade', m: { brandDps: 20, schade: 10 } }] },
        { n: 'Valkenier', u: [
          { n: 'Snelle pees', p: 250, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele pijl', p: 600, t: 'Twee pijlen tegelijk', m: { multi: 2 } },
          { n: 'Valk', p: 1500, t: '50% sneller', m: { tempoX: 1.5 } },
          { n: 'Pijlenstorm', p: 3800, t: 'Vier pijlen, nog 40% sneller', m: { multi: 4, tempoX: 1.4 } },
          { n: 'Woudkoning', p: 9500, t: '2× zo snel, +6 schade', m: { tempoX: 2, schade: 6 } }] },
        { n: 'Bosgeest', u: [
          { n: 'Hoog in de boom', p: 200, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Schaduwogen', p: 450, t: 'Torens in de buurt zien ook verborgen vijanden', m: { buffZiet: true } },
          { n: 'Wortels', p: 1300, t: 'Wortels houden vijanden even vast', m: { verdoof: 0.4 } },
          { n: 'Oude eik', p: 3500, t: 'Nog meer bereik, +3 schade, door 2 vijanden', m: { bereik: 40, schade: 3, door: 1 } },
          { n: 'Geest van het woud', p: 9000, t: 'Houdt langer vast, +8 schade, twee pijlen', m: { verdoof: 0.8, schade: 8, multi: 2 } }] }
      ]
    },
    wacht: {
      naam: 'Torenwacht', e: '🏯', prijs: 400, kl: '#7a6a5a', terrein: 'hoog', uitleg: 'Staat hoog op een rots, muur of dak. Ziet heel ver, raakt ook vliegers.',
      meester: { n: 'Koningswacht', p: 16000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 15000 },
      st: { bereik: 165, tempo: 0.8, schade: 3, door: 2, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 640 },
      paden: [
        { n: 'Kruisbogen', u: [
          { n: 'Zware kruisboog', p: 300, t: '+2 schade', m: { schade: 2 } },
          { n: 'Pantserbouten', p: 550, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Wallbreker', p: 1600, t: '+5 schade, door 1 vijand meer', m: { schade: 5, door: 1 } },
          { n: 'Belegeringsboog', p: 4000, t: '+12 schade', m: { schade: 12 } },
          { n: 'Heldenwacht', p: 10000, t: '+25 schade, dubbel tegen bazen', m: { schade: 25, baasx: 2 } }] },
        { n: 'Wachtpost', u: [
          { n: 'Tweede wachter', p: 300, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Hoornblazer', p: 600, t: 'Twee pijlen, 15% sneller', m: { multi: 2, tempoX: 1.15 } },
          { n: 'Garnizoen', p: 1700, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Pijlenregen', p: 4200, t: 'Vier pijlen tegelijk', m: { multi: 4 } },
          { n: 'Citadel', p: 10000, t: '2× zo snel, +4 schade', m: { tempoX: 2, schade: 4 } }] },
        { n: 'Uitkijk', u: [
          { n: 'Wachtvuur', p: 200, t: 'Ziet verborgen vijanden', m: { ziet: true } },
          { n: 'Verrekijker', p: 400, t: 'Nog groter bereik', m: { bereik: 40 } },
          { n: 'Signaalvuur', p: 1200, t: 'Torens in de buurt zien ook verborgen vijanden', m: { buffZiet: true } },
          { n: 'Arendsnest', p: 3500, t: '+4 schade, dubbel tegen vliegers, meer bereik', m: { bereik: 40, schade: 4, luchtx: 2 } },
          { n: 'Hemelwacht', p: 9000, t: '+12 schade, door 3 vijanden meer', m: { schade: 12, door: 3 } }] }
      ]
    },
    raket: {
      naam: 'Raketwerper', e: '🚀', prijs: 650, kl: '#8a3a2a', uitleg: 'Jij kiest waar de raketten neerkomen, overal op de kaart. Ontploffen tussen de vijanden.',
      meester: { n: 'Hemelvuur', p: 22000, t: 'Raketten 2,2× zo zwaar', m: { schadeX: 2.2 }, drempel: 25000 },
      st: { bereik: 2000, tempo: 0.5, schade: 3.5, splash: 42, door: 25, soort: 'boem', pantser: true, kogel: 'raket', kogelSnel: 340, mik: true, spreid: 26 },
      paden: [
        { n: 'Zware raketten', u: [
          { n: 'Grotere lading', p: 450, t: '+2 schade', m: { schade: 2 } },
          { n: 'Brandraket', p: 700, t: 'Vijanden vliegen in brand', m: { brandDps: 1, brandDuur: 2 } },
          { n: 'Zware kop', p: 2000, t: '+6 schade, grotere klap', m: { schade: 6, splash: 12 } },
          { n: 'Napalm', p: 4800, t: 'Heet vuur, +6 schade', m: { brandDps: 5, schade: 6 } },
          { n: 'Vuurstorm', p: 12000, t: '+20 schade, enorme klap, dubbel tegen bazen', m: { schade: 20, splash: 20, baasx: 2 } }] },
        { n: 'Snelvuur', u: [
          { n: 'Snellader', p: 400, t: '35% sneller', m: { tempoX: 1.35 } },
          { n: 'Dubbele buis', p: 800, t: 'Twee raketten tegelijk', m: { multi: 2 } },
          { n: 'Batterij', p: 2200, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Salvo', p: 5000, t: 'Vier raketten tegelijk', m: { multi: 4 } },
          { n: 'Raketregen', p: 12000, t: 'Zeven raketten, 40% sneller', m: { multi: 7, tempoX: 1.4 } }] },
        { n: 'Precisie', u: [
          { n: 'Vizier', p: 300, t: 'Komen preciezer neer', m: { spreid: -14 } },
          { n: 'Schokgolf', p: 700, t: 'De klap verdooft even', m: { verdoof: 0.3 } },
          { n: 'Zoekkop', p: 1800, t: 'Raketten zoeken zelf de voorste vijand, heel precies', m: { volgt: true, spreid: -12 } },
          { n: 'Luchtafweer', p: 4200, t: 'Raakt ook vliegers (dubbel), +4 schade', m: { lucht: true, luchtx: 2, schade: 4 } },
          { n: 'Kruisraket', p: 11000, t: '+30 schade, 3× tegen bazen', m: { schade: 30, baasx: 3 } }] }
      ]
    },
    repeteer: {
      naam: 'Repeteerboog', e: '⚙️', prijs: 600, kl: '#5a4a3a', uitleg: 'Schiet razendsnel rechtdoor in de richting die jij kiest, dwars door alles op die lijn.',
      meester: { n: 'Oorlogsmachine', p: 20000, t: '2× zo zware bouten, 40% sneller', m: { schadeX: 2, tempoX: 1.4 }, drempel: 30000 },
      st: { bereik: 2000, tempo: 5, schade: 1, door: 3, soort: 'scherp', kogel: 'pijl', kogelSnel: 720, richting: true },
      paden: [
        { n: 'Zware bouten', u: [
          { n: 'IJzeren bouten', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Pantserbouten', p: 700, t: 'Door pantser', m: { pantser: true } },
          { n: 'Brandbouten', p: 2000, t: 'Vijanden vliegen in brand, +1 schade', m: { brandDps: 1.5, schade: 1 } },
          { n: 'Ontploffende bouten', p: 5000, t: 'Bouten ontploffen, +2 schade', m: { splash: 14, schade: 2 } },
          { n: 'Drakenvuur', p: 12000, t: '+5 schade, grotere ontploffing', m: { schade: 5, splash: 6 } }] },
        { n: 'Snelvuur', u: [
          { n: 'Smeerolie', p: 350, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Dubbele loop', p: 800, t: 'Twee bouten tegelijk', m: { multi: 2 } },
          { n: 'Raderwerk', p: 2200, t: '60% sneller', m: { tempoX: 1.6 } },
          { n: 'Vierloop', p: 5000, t: 'Vier bouten tegelijk', m: { multi: 4 } },
          { n: 'Stormkruisboog', p: 12000, t: '60% sneller, +2 schade', m: { tempoX: 1.6, schade: 2 } }] },
        { n: 'Doorboring', u: [
          { n: 'Lange bouten', p: 300, t: 'Door 2 vijanden meer', m: { door: 2 } },
          { n: 'Luchtbouten', p: 600, t: 'Raakt ook vliegers', m: { lucht: true } },
          { n: 'Doorboorder', p: 1600, t: 'Door 4 vijanden meer, +1 schade', m: { door: 4, schade: 1 } },
          { n: 'Lichtbundel', p: 4500, t: 'Door bijna alles, +3 schade', m: { door: 20, schade: 3 } },
          { n: 'Zonnestraal', p: 11000, t: '+10 schade, door pantser, door alles', m: { schade: 10, door: 40, pantser: true } }] }
      ]
    },
    valstrik: {
      naam: 'Valstrikbouwer', e: '🪤', prijs: 450, kl: '#6a5a4a', uitleg: 'Legt klemmen óp de weg. Elke klem raakt een paar vijanden. Raakt ook verborgen vijanden, geen vliegers.',
      meester: { n: 'Vallenmeester', p: 18000, t: 'Klemmen 2,2× zo hard', m: { schadeX: 2.2 }, drempel: 20000 },
      st: { bereik: 80, tempo: 0.5, schade: 2, val: 5, valMax: 10, soort: 'scherp', valstrik: true },
      paden: [
        { n: 'Scherpe klemmen', u: [
          { n: 'IJzeren klem', p: 300, t: '+2 schade', m: { schade: 2 } },
          { n: 'Stalen klem', p: 600, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Berenklem', p: 1800, t: '+6 schade, houdt even vast', m: { schade: 6, verdoof: 0.5 } },
          { n: 'Dodelijke klem', p: 4500, t: '+14 schade', m: { schade: 14 } },
          { n: 'Drakenklem', p: 11000, t: '+35 schade, dubbel tegen bazen', m: { schade: 35, baasx: 2 } }] },
        { n: 'Meer vallen', u: [
          { n: 'Snel smeden', p: 300, t: '40% sneller klemmen leggen', m: { tempoX: 1.4 } },
          { n: 'Grote voorraad', p: 600, t: 'Elke klem raakt 4 vijanden meer, meer klemmen tegelijk', m: { val: 4, valMax: 6 } },
          { n: 'Vallenfabriek', p: 1800, t: '80% sneller', m: { tempoX: 1.8 } },
          { n: 'Mijnenveld', p: 4500, t: 'Nog veel meer klemmen', m: { val: 8, valMax: 15 } },
          { n: 'Vallenkoning', p: 11000, t: '2× zo snel, nog grotere klemmen', m: { tempoX: 2, val: 10 } }] },
        { n: 'Slimme vallen', u: [
          { n: 'Blijvende klemmen', p: 250, t: 'Klemmen blijven na de golf liggen', m: { blijf: true } },
          { n: 'Kleefval', p: 600, t: 'Vijanden lopen langzamer', m: { traagF: 0.5, traagDuur: 2 } },
          { n: 'Springval', p: 1700, t: 'Klemmen ontploffen (raakt tot 4 vijanden)', m: { splash: 20, door: 4 } },
          { n: 'Kruitval', p: 4200, t: 'Grotere ontploffing (tot 6 vijanden), +6 schade', m: { splash: 8, door: 2, schade: 6 } },
          { n: 'Vuurval', p: 10000, t: 'Vijanden vliegen in brand, +10 schade', m: { brandDps: 6, schade: 10 } }] }
      ]
    },
    schip: {
      naam: 'Luchtschip', e: '🎈', prijs: 650, kl: '#a8743a', uitleg: 'Vliegt zelf over de kaart achter de voorste vijand aan en schiet vanuit de lucht.',
      meester: { n: 'Hemelvloot', p: 22000, t: '2× zo hard, 50% sneller', m: { schadeX: 2, tempoX: 1.5 }, drempel: 20000 },
      st: { bereik: 95, tempo: 2.5, schade: 2, door: 1, soort: 'scherp', lucht: true, kogel: 'pijl', kogelSnel: 520, schip: true, vaar: 70 },
      paden: [
        { n: 'Boordkanonnen', u: [
          { n: 'Zwaardere kogels', p: 400, t: '+1 schade', m: { schade: 1 } },
          { n: 'Kanonsluiken', p: 900, t: 'Door pantser, +1 schade', m: { pantser: true, schade: 1 } },
          { n: 'Bommenluik', p: 2400, t: 'Gooit ook bommen, +3 schade', m: { bom: true, splash: 34, schade: 3 } },
          { n: 'Brandbommen', p: 5500, t: 'Vijanden vliegen in brand, +4 schade', m: { brandDps: 3, schade: 4 } },
          { n: 'Vliegend fort', p: 13000, t: '+12 schade, grotere bommen', m: { schade: 12, splash: 16 } }] },
        { n: 'Snelheid', u: [
          { n: 'Grotere zeilen', p: 300, t: 'Vliegt sneller, 20% sneller schieten', m: { vaar: 40, tempoX: 1.2 } },
          { n: 'Dubbele geschutsrij', p: 800, t: 'Twee schoten tegelijk', m: { multi: 2 } },
          { n: 'Stoomschip', p: 2200, t: '60% sneller, vliegt nog sneller', m: { tempoX: 1.6, vaar: 40 } },
          { n: 'Breedzijde', p: 5000, t: 'Vier schoten tegelijk', m: { multi: 4 } },
          { n: 'Admiraalsschip', p: 12000, t: '2× zo snel, +3 schade', m: { tempoX: 2, schade: 3 } }] },
        { n: 'Bemanning', u: [
          { n: 'Uitkijk in de mast', p: 300, t: 'Ziet verborgen vijanden, iets meer bereik', m: { ziet: true, bereik: 20 } },
          { n: 'Enterhaken', p: 700, t: 'Trekt vijanden een stukje terug', m: { terug: 15 } },
          { n: 'Kaapvaarders', p: 1800, t: '+2 goud voor elke vijand die hij velt', m: { goudKill: 2 } },
          { n: 'Kraaiennest', p: 4000, t: 'Meer bereik, dubbel tegen vliegers, +2 schade', m: { bereik: 40, luchtx: 2, schade: 2 } },
          { n: 'Vlaggenschip', p: 10000, t: '+8 schade, drie schoten tegelijk', m: { schade: 8, multi: 3 } }] }
      ]
    },
    magier: {
      naam: 'Magiër', e: '🧙', prijs: 550, kl: '#5a3a8a', uitleg: 'Toverballen die door pantser gaan en ook vliegers raken. Kan vuur, bliksem of schaduw leren.',
      meester: { n: 'Aartsmagiër', p: 20000, t: 'Spreuken 2,2× zo sterk, 30% sneller', m: { schadeX: 2.2, tempoX: 1.3 }, drempel: 20000 },
      st: { bereik: 120, tempo: 1.1, schade: 2, door: 2, soort: 'magie', lucht: true, pantser: true, kogel: 'pijl', kogelSnel: 420, magie: true },
      paden: [
        { n: 'Vuurmagie', u: [
          { n: 'Hete vonken', p: 350, t: '+1 schade', m: { schade: 1 } },
          { n: 'Vuurbal', p: 800, t: 'Vuurballen die ontploffen (tot 4 vijanden)', m: { kogel: 'bal', splash: 26, door: 2 } },
          { n: 'Vlammenzee', p: 2000, t: 'Vijanden vliegen in brand, +2 schade', m: { brandDps: 2, schade: 2 } },
          { n: 'Meteoor', p: 5000, t: '+8 schade, grotere klap (tot 8 vijanden)', m: { schade: 8, splash: 14, door: 4 } },
          { n: 'Feniks', p: 12000, t: '+16 schade, heter vuur, 50% sneller', m: { schade: 16, brandDps: 6, tempoX: 1.5 } }] },
        { n: 'Stormmagie', u: [
          { n: 'Snelle spreuk', p: 300, t: '30% sneller', m: { tempoX: 1.3 } },
          { n: 'Kettingbliksem', p: 900, t: 'Bliksem springt naar 1 vijand meer', m: { keten: true, door: 1 } },
          { n: 'Donder', p: 2200, t: 'Verdooft even, 40% sneller', m: { verdoof: 0.3, tempoX: 1.4 } },
          { n: 'Onweer', p: 5000, t: 'Springt naar 2 vijanden meer, +3 schade', m: { door: 2, schade: 3 } },
          { n: 'Stormheer', p: 12000, t: '2× zo snel, +8 schade', m: { tempoX: 2, schade: 8 } }] },
        { n: 'Schaduwmagie', u: [
          { n: 'Derde oog', p: 250, t: 'Ziet verborgen vijanden', m: { ziet: true } },
          { n: 'Wegtoveren', p: 700, t: 'Tovert vijanden een stuk terug', m: { terug: 30 } },
          { n: 'Zielenroof', p: 1600, t: '+1 goud per vijand die hij velt, +2 schade', m: { goudKill: 1, schade: 2 } },
          { n: 'Vloek', p: 4000, t: 'Vijanden worden bros, groter bereik', m: { bros: 2, bereik: 30 } },
          { n: 'Schimmenheer', p: 10000, t: '+14 schade, drie toverballen tegelijk', m: { schade: 14, multi: 3 } }] }
      ]
    },
    tovenaar: {
      naam: 'Tovenaar', e: '🔮', prijs: 700, kl: '#7a3aa8', geenAanval: true, uitleg: 'Valt niet aan, maar betovert: torens in de buurt doen meer schade, en hij kan goud maken.',
      st: { bereik: 110, zegen: 1.15 },
      paden: [
        { n: 'Zegen', u: [
          { n: 'Krachtdrank', p: 500, t: 'Torens in de buurt 25% meer schade', m: { zegen: 1.25 } },
          { n: 'Toverstaf', p: 900, t: '35% meer schade, 10% sneller', m: { zegen: 1.35, buffTempo: 1.1 } },
          { n: 'Grote zegen', p: 2500, t: '50% meer schade', m: { zegen: 1.5 } },
          { n: 'Toverkring', p: 6000, t: '70% meer schade, 20% sneller', m: { zegen: 1.7, buffTempo: 1.2 } },
          { n: 'Opperzegen', p: 15000, t: '2× zo veel schade, 35% sneller', m: { zegen: 2.1, buffTempo: 1.35 } }] },
        { n: 'Ziener', u: [
          { n: 'Glazen bol', p: 300, t: 'Torens in de buurt zien verborgen vijanden', m: { buffZiet: true } },
          { n: 'Helderziend', p: 600, t: 'Torens in de buurt 15% meer bereik', m: { buffBereik: 0.15, bereik: 15 } },
          { n: 'Toverspiegel', p: 1500, t: 'Torens in de buurt raken vliegers', m: { buffLucht: true } },
          { n: 'Ontpantseren', p: 3500, t: 'Torens in de buurt raken gepantserde vijanden', m: { buffPantser: true } },
          { n: 'Alziende toren', p: 9000, t: '30% meer bereik, 30% meer schade', m: { buffBereik: 0.3, zegen: 1.3 } }] },
        { n: 'Alchemie', u: [
          { n: 'Goudstof', p: 400, t: 'Vijanden die in de buurt sneuvelen geven +1 goud', m: { goudAura: 1 } },
          { n: 'Steen der wijzen', p: 900, t: '+2 goud per vijand in de buurt', m: { goudAura: 1 } },
          { n: 'Vloekdrank', p: 2000, t: 'Vijanden in de buurt krijgen +1 schade van alles', m: { auraBros: 1 } },
          { n: 'Gouden kelk', p: 4500, t: '+4 goud per vijand, +2 schade van alles', m: { goudAura: 2, auraBros: 1 } },
          { n: 'Koning Midas', p: 11000, t: '+8 goud per vijand, 20% meer schade', m: { goudAura: 4, zegen: 1.2 } }] }
      ]
    },
    goudmijn: {
      naam: 'Goudmijn', e: '💰', prijs: 900, kl: '#c8a030', geenAanval: true, uitleg: 'Valt niet aan, maar geeft na elke golf goud.',
      st: { bereik: 100, inkomen: 90 },
      paden: [
        { n: 'Diepere schacht', u: [
          { n: 'Extra mijnwerkers', p: 400, t: '+40 goud per golf', m: { inkomen: 40 } },
          { n: 'Diepere schacht', p: 800, t: '+70 goud per golf', m: { inkomen: 70 } },
          { n: 'Goudader', p: 2000, t: '+160 goud per golf', m: { inkomen: 160 } },
          { n: 'Koninklijke mijn', p: 5000, t: '+350 goud per golf', m: { inkomen: 350 } },
          { n: 'Schatkamer', p: 12000, t: '+750 goud per golf', m: { inkomen: 750 } }] },   // 19 dec avond: elke stap verdient zich langzamer terug (10 → 16 golven)
        { n: 'Herberg', u: [
          { n: 'Herberg', p: 400, t: '+1 leven na elke golf', m: { levensGolf: 1 } },
          { n: 'Hospitaal', p: 700, t: '+3 levens na elke golf', m: { levensGolf: 2 } },
          { n: 'Burchtherstellers', p: 1800, t: '+8 levens na elke golf', m: { levensGolf: 5 } },
          { n: 'Koninklijk hof', p: 4500, t: '+20 levens en +100 goud per golf', m: { levensGolf: 12, inkomen: 100 } },
          { n: 'Gouden stad', p: 11000, t: '+40 levens en +400 goud per golf', m: { levensGolf: 20, inkomen: 300 } }] },
        { n: 'Smederij', u: [
          { n: 'Smidse', p: 500, t: 'Upgrades van torens in de buurt 5% goedkoper', m: { korting: 0.05 } },
          { n: 'Grote smidse', p: 900, t: 'Upgrades in de buurt 10% goedkoper', m: { korting: 0.1 } },
          { n: 'Meestersmid', p: 2000, t: '15% korting, torens in de buurt 10% sneller', m: { korting: 0.15, buffTempo: 1.1 } },
          { n: 'Wapenkamer', p: 4500, t: '20% korting, groter bereik', m: { korting: 0.2, bereik: 40 } },
          { n: 'Koninklijke smederij', p: 10000, t: '25% korting, torens in de buurt +1 schade', m: { korting: 0.25, buffSchade: 1 } }] }
      ]
    },
    vaandel: {
      naam: 'Vaandeldrager', e: '🚩', prijs: 750, kl: '#b83a3a', geenAanval: true, uitleg: 'Valt niet aan, maar maakt torens in de buurt sterker.',
      st: { bereik: 110, buffTempo: 1.15 },
      paden: [
        { n: 'Strijdkreet', u: [
          { n: 'Trommels', p: 500, t: 'Torens in de buurt 25% sneller', m: { buffTempo: 1.25 } },
          { n: 'Strijdkreet', p: 900, t: 'Torens in de buurt 35% sneller', m: { buffTempo: 1.35 } },
          { n: 'Ridderorde', p: 2500, t: 'Torens in de buurt +1 schade', m: { buffSchade: 1 } },
          { n: 'Kruistocht', p: 6000, t: '50% sneller, +2 schade', m: { buffTempo: 1.5, buffSchade: 1 } },
          { n: 'Koninklijke banier', p: 15000, t: '70% sneller, +4 schade', m: { buffTempo: 1.7, buffSchade: 2 } }] },
        { n: 'Uitkijk', u: [
          { n: 'Uitkijkpost', p: 400, t: 'Torens in de buurt zien verborgen vijanden, 10% meer bereik', m: { buffBereik: 0.1, buffZiet: true } },
          { n: 'Verrekijker', p: 700, t: 'Torens in de buurt 20% meer bereik', m: { buffBereik: 0.2, bereik: 20 } },
          { n: 'Valkeniers', p: 1500, t: 'Alle torens in de buurt raken vliegende vijanden', m: { buffLucht: true, bereik: 20 } },
          { n: 'Wapensmeden', p: 3500, t: 'Alle torens in de buurt raken gepantserde vijanden', m: { buffPantser: true } },
          { n: 'Alziend oog', p: 9000, t: '35% meer bereik en +1 schade', m: { buffBereik: 0.35, buffSchade: 1, bereik: 30 } }] },
        { n: 'Kampement', u: [
          { n: 'Veldkeuken', p: 300, t: 'Groter bereik', m: { bereik: 20 } },
          { n: 'Wapenmeester', p: 800, t: 'Pijlen en kogels van torens in de buurt gaan door 1 vijand extra', m: { buffDoor: 1 } },
          { n: 'Krijgsrumoer', p: 1500, t: 'Vijanden in de buurt krijgen +1 schade van alles', m: { auraBros: 1 } },
          { n: 'Vestingmuur', p: 4000, t: 'Vijanden in de buurt lopen 25% langzamer', m: { auraTraag: 0.75 } },
          { n: 'Legeraanvoerder', p: 12000, t: 'Vijanden +2 extra schade, torens 20% sneller', m: { auraBros: 2, buffTempo: 1.2 } }] }
      ]
    },
    bliksem: {
      naam: 'Bliksemtoren', e: '⚡', prijs: 1300, kl: '#6a5ad8', uitleg: 'Zware toren: bliksem springt over van vijand naar vijand. Raakt alles.',
      meester: { n: 'Stormgod', p: 25000, t: '60% meer schade, springt naar 2 vijanden meer, 40% sneller', m: { schadeX: 1.6, door: 2, tempoX: 1.4 }, drempel: 20000 },
      st: { bereik: 120, tempo: 0.9, schade: 3, door: 4, soort: 'magie', lucht: true, pantser: true, keten: true },
      paden: [
        { n: 'Hoogspanning', u: [
          { n: 'Koperen spoel', p: 600, t: '+2 schade', m: { schade: 2 } },
          { n: 'Hoogspanning', p: 1000, t: '+3 schade', m: { schade: 3 } },
          { n: 'Donderslag', p: 2500, t: '+6 schade', m: { schade: 6 } },
          { n: 'Stormheer', p: 7000, t: '+15 schade', m: { schade: 15 } },
          { n: 'Godenbliksem', p: 20000, t: '+40 schade, dubbel tegen bazen', m: { schade: 40, baasx: 2 } }] },
        { n: 'Kettingbliksem', u: [
          { n: 'Langere keten', p: 500, t: 'Springt naar 2 vijanden extra', m: { door: 2 } },
          { n: 'Vertakking', p: 900, t: 'Springt naar 3 vijanden extra', m: { door: 3 } },
          { n: 'Bolbliksem', p: 2200, t: '50% sneller', m: { tempoX: 1.5 } },
          { n: 'Onweer', p: 6000, t: 'Nog 6 vijanden extra, 50% sneller', m: { door: 6, tempoX: 1.5 } },
          { n: 'Wervelstorm', p: 18000, t: 'Raakt bijna alles: 15 extra, 2× zo snel', m: { door: 15, tempoX: 2 } }] },
        { n: 'Statisch', u: [
          { n: 'Hogere mast', p: 400, t: 'Groter bereik', m: { bereik: 25 } },
          { n: 'Statische lading', p: 800, t: 'Geraakte vijanden staan even stil', m: { verdoof: 0.3 } },
          { n: 'Magnetisch', p: 2000, t: 'Duwt vijanden een stukje terug', m: { terug: 18 } },
          { n: 'Elektrisch veld', p: 5500, t: '+5 schade, langer verdoofd', m: { schade: 5, verdoof: 0.5 } },
          { n: 'Hemelse toorn', p: 16000, t: '+20 schade, enorm bereik', m: { schade: 20, bereik: 60 } }] }
      ]
    }
  };

  const api = { TORENS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.BolwerkTorens = api;
})(typeof window !== 'undefined' ? window : globalThis);
