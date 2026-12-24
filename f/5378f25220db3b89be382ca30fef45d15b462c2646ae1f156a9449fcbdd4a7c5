/* Kroonrijk — alle getallen: grondstoffen, eenheden, gebouwen, tijdperken en de sterkte van de computer.
   Tijden in seconden, afstanden in vakjes, prijzen als { v: voedsel, h: hout, g: goud, s: steen }. */
(function (root) {
  'use strict';
  const TIK = 10;                       // rekenstappen per seconde
  const DRAAG = 10;                     // zoveel draagt een hofknecht
  const MAXVOLK = 60;                   // nooit meer eenheden dan dit
  const STOF = {
    v: { naam: 'voedsel', e: '🍖', tempo: 1.15 }, h: { naam: 'hout', e: '🪵', tempo: 1.3 },
    g: { naam: 'goud', e: '🪙', tempo: 1.4 }, s: { naam: 'steen', e: '🪨', tempo: 1.6 }
  };                                    // tempo: seconden per stuk
  const AKKERTEMPO = 1.45;
  // wat er in een vakje kan liggen: hoeveel erin zit en welke grondstof het geeft
  const BRON = { b: { r: 'v', n: 125, naam: 'Bessenstruik' }, t: { r: 'h', n: 90, naam: 'Boom' }, g: { r: 'g', n: 450, naam: 'Goudader' }, s: { r: 's', n: 300, naam: 'Steengroeve' } };

  const EENHEID = {
    knecht: { naam: 'Hofknecht', e: '🧑‍🌾', hp: 30, att: 3, wacht: 1.5, bereik: 0, v: 1.9, zicht: 6, p: { v: 50 }, tijd: 11, uit: 'slot', tijdperk: 1, zin: 'Verzamelt en bouwt.' },
    hellebaardier: { naam: 'Hellebaardier', e: '🔱', hp: 55, att: 5, wacht: 1.5, bereik: 0, v: 1.8, zicht: 6, pantser: 0, p: { v: 35, h: 25 }, tijd: 11, uit: 'kazerne', tijdperk: 1, bonus: { ridder: 3.5 }, zin: 'Goedkoop. Sterk tegen ridders.' },
    gardist: { naam: 'Gardist', e: '⚔️', hp: 70, att: 8, wacht: 1.5, bereik: 0, v: 1.8, zicht: 6, pantser: 1, p: { v: 55, g: 25 }, tijd: 14, uit: 'kazerne', tijdperk: 1, bonus: { gebouw: 1.6, hellebaardier: 1.25 }, zin: 'Sterk tegen voetvolk en gebouwen.' },
    schutter: { naam: 'Boogschutter', e: '🏹', hp: 38, att: 6, wacht: 1.7, bereik: 5, v: 1.9, zicht: 7, pantser: 0, p: { h: 30, g: 40 }, tijd: 14, uit: 'schietbaan', tijdperk: 1, bonus: { gebouw: 0.4 }, zin: 'Schiet van ver. Zwak tegen ridders.' },
    ridder: { naam: 'Ridder', e: '🐴', hp: 125, att: 11, wacht: 1.6, bereik: 0, v: 3, zicht: 7, pantser: 2, p: { v: 70, g: 70 }, tijd: 20, uit: 'stal', tijdperk: 2, bonus: { schutter: 1.3, kruisboog: 1.3, katapult: 1.5 }, zin: 'Snel en sterk. Pas op voor hellebaarden.' },
    kruisboog: { naam: 'Kruisboog', e: '🎯', hp: 52, att: 11, wacht: 2.4, bereik: 5.5, v: 1.7, zicht: 7, pantser: 1, p: { h: 45, g: 60 }, tijd: 17, uit: 'schietbaan', tijdperk: 3, bonus: { gebouw: 0.4, ridder: 1.3, griffioen: 1.8 }, zin: 'Langzaam, maar gaat dwars door een harnas.' },
    stormram: { naam: 'Stormram', e: '🐏', hp: 230, att: 7, wacht: 2.6, bereik: 0, v: 1.2, zicht: 5, pantser: 0, pp: 7, p: { h: 150, g: 50 }, tijd: 24, uit: 'werkplaats', tijdperk: 3, bonus: { gebouw: 9 }, tuig: true, alleenGebouw: true, zin: 'Beukt muren en gebouwen om. Pijlen doen hem weinig.' },
    katapult: { naam: 'Katapult', e: '☄️', hp: 95, att: 20, wacht: 5, bereik: 8, v: 1.2, zicht: 8, pantser: 0, p: { h: 160, g: 110 }, tijd: 30, uit: 'werkplaats', tijdperk: 3, bonus: { gebouw: 3.4 }, tuig: true, spat: 1.3, zin: 'Raakt iedereen op een kluitje. Laat hem niet alleen.' },
    griffioen: { naam: 'Griffioenruiter', e: '🦅', hp: 150, att: 15, wacht: 1.7, bereik: 0, v: 3.4, zicht: 9, pantser: 1, p: { v: 110, g: 120 }, tijd: 28, uit: 'stal', tijdperk: 4, bonus: { katapult: 2, stormram: 2, knecht: 1.3 }, vliegt: true, zin: 'Vliegt over muren en water. Kwetsbaar voor kruisbogen.' },
    koning: { naam: 'De Koning', e: '🤴', hp: 280, att: 15, wacht: 1.4, bereik: 0, v: 2.2, zicht: 8, pantser: 3, p: { v: 150, g: 120 }, tijd: 30, uit: 'slot', tijdperk: 2, held: true, bonus: {}, kracht: { naam: 'Voorwaarts!', e: '📯', straal: 6, duur: 12, rust: 60, zin: 'Je soldaten in de buurt slaan 12 seconden veel harder' }, zin: 'Vecht voorop. Kracht: je soldaten slaan veel harder.' },
    tovenares: { naam: 'De Tovenares', e: '🧙‍♀️', hp: 140, att: 13, wacht: 1.8, bereik: 5.5, v: 2, zicht: 8, pantser: 1, p: { v: 100, g: 160 }, tijd: 30, uit: 'slot', tijdperk: 2, held: true, bonus: {}, kracht: { naam: 'Genezen', e: '✨', straal: 5.5, rust: 45, zin: 'Geneest iedereen om haar heen' }, zin: 'Schiet vonken. Kracht: geneest iedereen om haar heen.' },
    nar: { naam: 'De Hofnar', e: '🤡', hp: 170, att: 9, wacht: 1.1, bereik: 0, v: 2.7, zicht: 9, pantser: 1, p: { v: 120, g: 110 }, tijd: 30, uit: 'slot', tijdperk: 2, held: true, bonus: {}, kracht: { naam: 'Dansen!', e: '💃', straal: 5, duur: 6, rust: 55, zin: 'Vijanden in de buurt moeten 6 seconden dansen' }, zin: 'Snel en brutaal. Kracht: vijanden moeten dansen.' },
    eenhoorn: { naam: 'Eenhoorn', e: '🦄', hp: 120, att: 6, wacht: 1.6, bereik: 0, v: 2.8, zicht: 8, pantser: 0, p: {}, tijd: 0, tijdperk: 9, bonus: {}, zin: 'Geneest langzaam iedereen die bij hem in de buurt blijft.' },
    koets: { naam: 'Koninklijke koets', e: '👑', hp: 420, att: 0, wacht: 9, bereik: 0, v: 1.25, zicht: 6, pantser: 1, pp: 2, p: {}, tijd: 0, tijdperk: 9, bonus: {}, vreedzaam: true, zin: 'Breng hem heel naar de overkant.' },
    draak: { naam: 'Draak', e: '🐲', hp: 700, att: 20, wacht: 1.9, bereik: 2.6, v: 1.9, zicht: 4.5, pantser: 2, p: {}, tijd: 0, tijdperk: 9, bonus: { gebouw: 1.5 }, vliegt: true, spat: 1.1, zin: 'Bewaakt zijn goud. Laat hem slapen, of kom met velen.' }
  };
  const LEGER = ['hellebaardier', 'gardist', 'schutter', 'ridder', 'kruisboog', 'stormram', 'katapult', 'griffioen'];
  const HELDEN = ['koning', 'tovenares', 'nar'];

  const GEBOUW = {
    slot: { naam: 'Slot', e: '🏰', w: 3, hp: 2400, tijd: 0, volk: 8, zicht: 9, p: {}, breng: true, schiet: { att: 7, bereik: 6, wacht: 1.4 }, maakt: ['knecht', 'koning', 'tovenares', 'nar'], tijdperk: 9, zin: 'Het hart van je rijk. Valt het, dan heb je verloren.' },
    huis: { naam: 'Huis', e: '🏠', w: 2, hp: 450, tijd: 14, volk: 6, zicht: 4, p: { h: 30 }, tijdperk: 1, zin: 'Plek voor 6 mensen meer.' },
    schuur: { naam: 'Schuur', e: '🛖', w: 2, hp: 450, tijd: 14, zicht: 5, p: { h: 60 }, breng: true, tijdperk: 1, zin: 'Hier leveren knechten hun spullen in. Zet hem bij bos of goud.' },
    akker: { naam: 'Moestuin', e: '🌾', w: 2, hp: 200, tijd: 9, zicht: 3, p: { h: 60 }, vlak: true, tijdperk: 1, zin: 'Eén knecht haalt hier voedsel, het raakt nooit op.' },
    kazerne: { naam: 'Kazerne', e: '🛡️', w: 3, hp: 1000, tijd: 28, zicht: 6, p: { h: 140 }, maakt: ['hellebaardier', 'gardist'], tijdperk: 1, zin: 'Leidt hellebaardiers en gardisten op.' },
    schietbaan: { naam: 'Schietbaan', e: '🎯', w: 3, hp: 900, tijd: 28, zicht: 6, p: { h: 150 }, maakt: ['schutter', 'kruisboog'], tijdperk: 1, zin: 'Leidt boogschutters en kruisbogen op.' },
    stal: { naam: 'Stal', e: '🐴', w: 3, hp: 1000, tijd: 30, zicht: 6, p: { h: 170 }, maakt: ['ridder', 'griffioen'], tijdperk: 2, zin: 'Leidt ridders en griffioenruiters op.' },
    smederij: { naam: 'Smederij', e: '⚒️', w: 2, hp: 800, tijd: 26, zicht: 5, p: { h: 120, g: 40 }, smeedt: true, tijdperk: 2, zin: 'Betere zwaarden, pijlen, harnassen en gereedschap.' },
    toren: { naam: 'Wachttoren', e: '🗼', w: 1, hp: 800, tijd: 28, zicht: 9, p: { h: 40, s: 110 }, schiet: { att: 9, bereik: 7, wacht: 1.2 }, tijdperk: 2, zin: 'Schiet op vijanden in de buurt.' },
    muur: { naam: 'Muur', e: '🧱', w: 1, hp: 620, tijd: 5, zicht: 2, p: { s: 5 }, lijn: true, wal: true, tijdperk: 2, zin: 'Houdt vijanden buiten. Sleep om een hele rij te bouwen.' },
    poort: { naam: 'Poort', e: '🚪', w: 1, hp: 750, tijd: 9, zicht: 3, p: { h: 20, s: 15 }, wal: true, tijdperk: 2, zin: 'Alleen jouw mensen kunnen erdoor. Zet hem in een muur.' },
    werkplaats: { naam: 'Werkplaats', e: '⚙️', w: 3, hp: 1000, tijd: 34, zicht: 6, p: { h: 200, g: 60 }, maakt: ['stormram', 'katapult'], tijdperk: 3, zin: 'Bouwt stormrammen en katapulten.' },
    kroontoren: { naam: 'Kroontoren', e: '🏯', w: 2, hp: 1700, tijd: 45, zicht: 11, p: { h: 60, g: 120, s: 220 }, schiet: { att: 17, bereik: 8.5, wacht: 0.9 }, tijdperk: 4, zin: 'De sterkste toren die er is.' }
  };
  const BOUWLIJST = ['huis', 'schuur', 'akker', 'kazerne', 'schietbaan', 'stal', 'smederij', 'toren', 'muur', 'poort', 'werkplaats', 'kroontoren'];

  const TIJDPERK = {
    1: { naam: 'Landgoed', e: '🏡' },
    2: { naam: 'Kasteeltijd', e: '🏰', p: { v: 350, g: 150 }, tijd: 45, nodig: ['kazerne', 'schietbaan'], zin: 'Nieuw: helden, ridders, smederij, torens en muren.' },
    3: { naam: 'Bloeitijd', e: '🌺', p: { v: 550, g: 300 }, tijd: 55, nodig: ['stal', 'smederij'], zin: 'Nieuw: werkplaats, stormram, katapult en kruisboog.' },
    4: { naam: 'Kroontijd', e: '👑', p: { v: 800, g: 550 }, tijd: 65, nodig: ['werkplaats'], zin: 'Nieuw: griffioenruiter en kroontoren.' }
  };
  const TIJDBONUS = [0, 0, 2, 3, 4];     // zoveel harder slaan soldaten per tijdperk

  const SMEDERIJ = {
    zwaard: { naam: 'Scherpe zwaarden', e: '🗡️', zin: 'Vechters slaan harder', stap: [{ p: { v: 100, g: 70 }, tijd: 30 }, { p: { v: 200, g: 160 }, tijd: 45 }] },
    pijl: { naam: 'Vuurpijlen', e: '🏹', zin: 'Schutters en torens raken harder', stap: [{ p: { h: 100, g: 70 }, tijd: 30 }, { p: { h: 200, g: 160 }, tijd: 45 }] },
    harnas: { naam: 'Harnassen', e: '🛡️', zin: 'Soldaten kunnen meer hebben', stap: [{ p: { v: 120, g: 90 }, tijd: 35 }, { p: { v: 220, g: 190 }, tijd: 50 }] },
    gereed: { naam: 'Goed gereedschap', e: '🪓', zin: 'Knechten werken sneller', stap: [{ p: { v: 90, h: 90 }, tijd: 25 }, { p: { v: 180, h: 180 }, tijd: 40 }] }
  };

  // kracht: wat alleen dit volk kan, te gebruiken bij het slot; rust in seconden
  const VOLK = {
    hof: { naam: 'Royal Lounge', e: '👑', kleur: '#8a5be0', donker: '#5b35a8', akker: 1.2, plus: 'Moestuinen geven een vijfde meer.', kracht: { naam: 'Feest!', e: '🎉', p: { v: 120 }, duur: 35, rust: 110, zin: 'Al je knechten werken 35 seconden anderhalf keer zo snel' } },
    mol: { naam: 'De Molratten', e: '🐀', kleur: '#e0703a', donker: '#9c4418', bouw: 1.35, plus: 'Bouwen gaat een derde sneller.', kracht: { naam: 'Tunnel', e: '🕳️', p: { h: 80, g: 60 }, max: 12, rust: 100, zin: 'Je gekozen soldaten (hooguit 12) graven zich onder alles door' } },
    zwart: { naam: 'Het Zwarte Hof', e: '🖤', kleur: '#d2364a', donker: '#7e1626', ruiter: 1.35, plus: 'Ruiters zijn een derde sneller klaar.', kracht: { naam: 'Spion', e: '🕵️', p: { g: 50 }, duur: 25, rust: 100, zin: 'Steelt spullen bij de rijkste vijand en laat zien wat hij doet' } },
    wild: { naam: 'De draak', e: '🐲', kleur: '#3fae7a', donker: '#1f6b48' }
  };

  // op: bij zoveel knechten wil hij naar de Kasteeltijd; top: verder dan dit tijdperk komt hij niet; eerste: na zoveel seconden de eerste aanval; groep: hoe groot; denk: om de zoveel seconden
  const NIVEAU = {
    makkelijk: { naam: 'Makkelijk', e: '🌱', knechten: 9, op: 8, top: 2, eerste: 560, groep: 4, groei: 2, max: 11, pauze: 180, denk: 4, leger: 11, zin: 'Rustig opbouwen, kleine aanvallen' },
    normaal: { naam: 'Normaal', e: '⚔️', knechten: 18, op: 14, top: 3, eerste: 390, groep: 7, groei: 3, max: 24, pauze: 120, denk: 1, leger: 28, zin: 'Bouwt goed door en valt vaker aan' },
    sterk: { naam: 'Sterk', e: '🔥', knechten: 27, op: 14, top: 4, eerste: 330, groep: 9, groei: 3, max: 32, pauze: 70, denk: 1, leger: 33, slim: true, extra: 1.35, zin: 'Groot leger, weinig rust, en zijn knechten halen een derde meer op' }
  };

  const api = { TIK, DRAAG, MAXVOLK, STOF, AKKERTEMPO, BRON, EENHEID, LEGER, HELDEN, GEBOUW, BOUWLIJST, TIJDPERK, TIJDBONUS, SMEDERIJ, VOLK, NIVEAU };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.KRegels = api;
})(typeof window !== 'undefined' ? window : globalThis);
