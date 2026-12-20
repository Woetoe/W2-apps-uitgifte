/* W2 Apps — Royal Lounge Castle: de regels en gegevens zonder scherm (werkt ook in node voor de tests).

   Een Habbo-achtig kasteel rond De Dagelijkse Dosis. Wie een speler heeft (naam + avatar) loopt rond in het kasteel,
   heeft een eigen kamer, ziet wie er online is, chat, koopt meubels/avatar-spullen/huisdieren met punten uit de
   dagelijkse challenges en ruilt met anderen.

   Hier staat: de catalogus, de zalen, het rekenwerk voor schuin-van-boven (isometrisch), looppaden, punten,
   bezit (kopen + ruilen), zeldzame spullen van de week, ranglijsten, chat opschonen en de spelletjes aan tafel.

   window.W2Kasteel (browser) / module.exports (node). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ kleuren
  const K = {
    hout: '#9a6436', hout2: '#6e4424', donker: '#4a2d17', steen: '#8f93a3', steen2: '#6b6f80', goud: '#f2c230', rood: '#c4373a',
    groen: '#3f9a4a', groen2: '#2d7337', blauw: '#3c78c8', wit: '#f1ede4', zwart: '#24212a', zilver: '#c9d1dc', oranje: '#ff8a2a',
    paars: '#8a4fd6', roze: '#ff7eb6', terra: '#c8693c', water: '#5ab8f0', geel: '#ffd84a'
  };

  // ------------------------------------------------------------------ catalogus
  // v = vormen, in tegel-eenheden vanaf de hoek van het voorwerp: ['b', x, y, z, breed, diep, hoog, kleur] = blok,
  // ['o', x, y, z, straal, kleur] = bol, ['g', x, y, z, straal, kleur] = gloed (licht).
  // f = [breed, diep] in tegels; zit = hoogte waarop je zit; plat = je kunt eroverheen lopen.
  const poten = (x0, y0, x1, y1, h, c) => [['b', x0, y0, 0, .07, .07, h, c], ['b', x1, y0, 0, .07, .07, h, c], ['b', x0, y1, 0, .07, .07, h, c], ['b', x1, y1, 0, .07, .07, h, c]];
  const M = {
    kruk: { naam: 'Kruk', p: 25, v: [['b', .3, .3, 0, .4, .4, .42, K.hout2], ['b', .26, .26, .42, .48, .48, .08, K.hout]], zit: .5 },
    stoel: { naam: 'Stoel', p: 40, v: [...poten(.26, .26, .68, .68, .4, K.hout2), ['b', .25, .25, .4, .5, .5, .08, K.hout], ['b', .25, .25, .48, .08, .5, .55, K.hout]], zit: .48 },
    tafel: { naam: 'Tafel', p: 60, v: [...poten(.14, .14, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .08, K.hout]] },
    bank: { naam: 'Bank', p: 120, f: [2, 1], v: [['b', .06, .2, 0, 1.88, .62, .38, K.rood], ['b', .06, .2, .38, 1.88, .16, .42, '#a82c2f'], ['b', .06, .2, .38, .16, .62, .2, '#a82c2f'], ['b', 1.78, .2, .38, .16, .62, .2, '#a82c2f']], zit: .4 },
    bed: { naam: 'Hemelbed', p: 180, f: [1, 2], v: [['b', .08, .06, 0, .84, 1.88, .32, K.hout2], ['b', .12, .1, .32, .76, 1.8, .14, K.wit], ['b', .12, .7, .46, .76, 1.2, .06, K.blauw], ['b', .2, .14, .46, .6, .4, .1, '#ffffff'], ['b', .08, .06, 0, .1, .1, 1.3, K.hout2], ['b', .82, .06, 0, .1, .1, 1.3, K.hout2], ['b', .08, .06, 1.3, .84, .1, .12, K.paars]], zit: .46 },
    boekenkast: { naam: 'Boekenkast', p: 140, v: [['b', .1, .1, 0, .8, .4, 1.6, K.donker], ['b', .14, .46, .1, .18, .06, .4, K.rood], ['b', .34, .46, .1, .14, .06, .36, K.blauw], ['b', .5, .46, .1, .2, .06, .42, K.groen], ['b', .14, .46, .6, .26, .06, .4, K.goud], ['b', .42, .46, .6, .14, .06, .38, K.paars], ['b', .58, .46, .6, .2, .06, .4, K.oranje], ['b', .14, .46, 1.1, .2, .06, .38, K.groen], ['b', .36, .46, 1.1, .38, .06, .32, K.wit]] },
    kist: { naam: 'Kist', p: 70, v: [['b', .15, .25, 0, .7, .5, .4, K.hout], ['b', .13, .23, .4, .74, .54, .14, K.hout2], ['b', .45, .76, .2, .1, .02, .14, K.goud]] },
    vat: { naam: 'Vat', p: 50, v: [['b', .24, .24, 0, .52, .52, .12, K.hout], ['b', .22, .22, .12, .56, .56, .04, '#3a3640'], ['b', .2, .2, .16, .6, .6, .34, K.hout], ['b', .22, .22, .5, .56, .56, .04, '#3a3640'], ['b', .24, .24, .54, .52, .52, .14, K.hout], ['b', .3, .3, .68, .4, .4, .01, K.hout2]] },
    plant: { naam: 'Plant', p: 35, v: [['b', .32, .32, 0, .36, .36, .3, K.terra], ['o', .5, .5, .55, .26, K.groen], ['o', .38, .55, .75, .16, K.groen2], ['o', .6, .42, .8, .14, '#58b85f']] },
    boom: { naam: 'Boom', p: 150, v: [['b', .4, .4, 0, .2, .2, .9, K.hout2], ['o', .5, .5, 1.2, .48, K.groen2], ['o', .3, .6, 1.0, .3, K.groen], ['o', .66, .36, 1.5, .3, '#58b85f']] },
    lamp: { naam: 'Staande lamp', p: 60, v: [['b', .38, .38, 0, .24, .24, .05, K.zwart], ['b', .47, .47, 0, .06, .06, 1.1, K.zwart], ['o', .5, .5, 1.2, .2, K.geel], ['g', .5, .5, 1.2, 1.1, 'rgba(255,220,120,.18)']] },
    kandelaar: { naam: 'Kandelaar', p: 75, v: [['b', .4, .4, 0, .2, .2, .06, K.goud], ['b', .47, .47, 0, .06, .06, .7, K.goud], ['b', .25, .47, .7, .5, .06, .05, K.goud], ['b', .25, .47, .75, .06, .06, .2, K.wit], ['b', .47, .47, .75, .06, .06, .24, K.wit], ['b', .69, .47, .75, .06, .06, .2, K.wit], ['o', .28, .5, 1.0, .05, K.oranje], ['o', .5, .5, 1.04, .05, K.oranje], ['o', .72, .5, 1.0, .05, K.oranje], ['g', .5, .5, 1, .8, 'rgba(255,170,60,.16)']] },
    haard: { naam: 'Open haard', p: 260, v: [['b', .05, .1, 0, .9, .55, 1.1, K.steen], ['b', .2, .6, 0, .6, .08, .6, K.zwart], ['b', 0, .05, 1.1, 1, .65, .1, K.steen2], ['o', .5, .62, .18, .14, K.oranje], ['o', .42, .62, .14, .1, K.geel], ['g', .5, .8, .3, 1.4, 'rgba(255,140,40,.2)']] },
    tapijt: { naam: 'Tapijt', p: 90, f: [2, 2], plat: 1, v: [['b', .05, .05, 0, 1.9, 1.9, .03, '#9b2d50'], ['b', .25, .25, .03, 1.5, 1.5, .01, K.goud], ['b', .35, .35, .04, 1.3, 1.3, .01, '#9b2d50']] },
    harnas: { naam: 'Ridderharnas', p: 220, v: [['b', .35, .35, 0, .3, .3, .06, K.steen2], ['b', .38, .42, .06, .1, .12, .5, K.zilver], ['b', .52, .42, .06, .1, .12, .5, K.zilver], ['b', .33, .38, .56, .34, .24, .42, K.zilver], ['b', .25, .42, .6, .08, .14, .36, K.zilver], ['b', .67, .42, .6, .08, .14, .36, K.zilver], ['o', .5, .5, 1.1, .14, K.zilver], ['b', .44, .62, 1.06, .12, .02, .03, K.zwart]] },
    ezel: { naam: 'Schildersezel', p: 110, v: [['b', .3, .5, 0, .06, .06, 1.1, K.hout], ['b', .64, .5, 0, .06, .06, 1.1, K.hout], ['b', .2, .44, .45, .6, .08, .55, K.wit], ['b', .26, .52, .55, .48, .01, .35, '#4f8fd0'], ['o', .4, .54, .8, .07, K.geel], ['b', .26, .52, .55, .48, .01, .12, '#3f9a4a']] },
    fontein: { naam: 'Fontein', p: 340, f: [2, 2], v: [['b', .1, .1, 0, 1.8, 1.8, .3, K.steen], ['b', .2, .2, .3, 1.6, 1.6, .02, K.water], ['b', .85, .85, 0, .3, .3, .9, K.steen2], ['b', .7, .7, .9, .6, .6, .08, K.steen], ['o', 1, 1, 1.15, .14, K.water], ['g', 1, 1, .6, 1.2, 'rgba(90,184,240,.12)']] },
    aquarium: { naam: 'Aquarium', p: 240, v: [['b', .1, .2, 0, .8, .6, .45, K.zwart], ['b', .12, .22, .45, .76, .56, .5, 'rgba(80,170,240,.55)'], ['o', .35, .5, .7, .06, K.oranje], ['o', .62, .46, .62, .05, K.geel], ['b', .1, .2, .95, .8, .6, .05, K.zwart]] },
    jukebox: { naam: 'Jukebox', p: 200, v: [['b', .15, .25, 0, .7, .5, 1.0, '#7d1f4a'], ['b', .22, .76, .3, .56, .01, .45, K.goud], ['o', .5, .55, 1.0, .35, K.roze], ['g', .5, .7, .7, 1.0, 'rgba(255,126,182,.18)']] },
    arcade: { naam: 'Arcadekast', p: 280, v: [['b', .15, .2, 0, .7, .55, 1.4, K.zwart], ['b', .2, .76, .7, .6, .01, .4, '#2bd4a0'], ['b', .2, .7, .5, .6, .1, .12, K.rood], ['b', .15, .2, 1.4, .7, .55, .12, K.paars], ['g', .5, .8, .9, .8, 'rgba(43,212,160,.18)']] },
    zitzak: { naam: 'Zitzak', p: 45, v: [['o', .5, .5, .22, .32, K.oranje], ['o', .5, .45, .4, .22, '#ff9f4a']], zit: .3 },
    kerstboom: { naam: 'Kerstboom', p: 160, v: [['b', .45, .45, 0, .1, .1, .2, K.hout2], ['b', .15, .15, .2, .7, .7, .3, K.groen2], ['b', .25, .25, .5, .5, .5, .3, K.groen], ['b', .35, .35, .8, .3, .3, .3, K.groen2], ['o', .5, .5, 1.2, .08, K.geel], ['o', .3, .86, .4, .04, K.rood], ['o', .78, .5, .65, .04, K.blauw], ['o', .5, .66, .95, .04, K.goud]] },
    standbeeld: { naam: 'Standbeeld', p: 300, v: [['b', .2, .2, 0, .6, .6, .4, K.steen2], ['b', .38, .4, .4, .24, .2, .5, '#d8d8d0'], ['o', .5, .5, 1.05, .13, '#d8d8d0'], ['b', .3, .44, .7, .08, .1, .3, '#d8d8d0'], ['b', .62, .44, .8, .08, .1, .4, '#d8d8d0']] },
    banier: { naam: 'Banier', p: 55, v: [['b', .47, .47, 0, .06, .06, 1.7, K.hout2], ['b', .2, .5, .7, .6, .03, .9, K.rood], ['o', .5, .54, 1.2, .1, K.goud]] },
    toog: { naam: 'Bar', p: 190, f: [2, 1], v: [['b', .05, .25, 0, 1.9, .5, .8, K.hout2], ['b', 0, .2, .8, 2, .6, .08, K.hout], ['b', .3, .35, .88, .08, .08, .2, K.groen], ['b', 1.2, .35, .88, .1, .1, .16, K.goud]] },
    piano: { naam: 'Vleugelpiano', p: 450, f: [2, 1], v: [['b', .1, .1, 0, .08, .08, .55, K.zwart], ['b', 1.7, .1, 0, .08, .08, .55, K.zwart], ['b', .05, .05, .55, 1.9, .9, .3, K.zwart], ['b', .1, .7, .7, .9, .2, .04, K.wit], ['b', .05, .05, .85, 1.2, .9, .05, '#3a3640']] },
    lavalamp: { naam: 'Lavalamp', p: 85, v: [['b', .4, .4, 0, .2, .2, .12, K.zilver], ['b', .42, .42, .12, .16, .16, .45, 'rgba(255,90,140,.7)'], ['o', .5, .5, .35, .06, K.geel], ['g', .5, .5, .4, .7, 'rgba(255,90,140,.18)']] },
    bloembak: { naam: 'Bloembak', p: 40, v: [['b', .15, .3, 0, .7, .4, .25, K.terra], ['o', .3, .5, .35, .09, K.roze], ['o', .5, .5, .38, .09, K.geel], ['o', .7, .5, .35, .09, K.paars], ['o', .5, .5, .28, .2, K.groen]] },
    // tv: met een tv in je kamer zien bezoekers je favoriete films en series en je kijklijst (uit Filmscore); de boekenkast doet
    // hetzelfde met Boekenscore. Zonder tv of boekenkast ziet niemand iets.
    // halterbank: bezoekers zien je zwaarste gewicht per oefening uit Fitness (echt getild, niet geschat)
    halterbank: { naam: 'Halterbank', p: 180, f: [2, 1], zit: .46, v: [['b', .3, .38, 0, .12, .24, .38, K.zwart], ['b', 1.3, .38, 0, .12, .24, .38, K.zwart], ['b', .2, .33, .38, 1.36, .34, .1, K.rood],
      ['b', 1.56, .1, 0, .07, .07, .95, K.zilver], ['b', 1.56, .83, 0, .07, .07, .95, K.zilver], ['b', 1.5, .02, .95, .1, .96, .04, K.zilver], ['b', 1.44, .06, .8, .22, .07, .34, K.zwart], ['b', 1.44, .87, .8, .22, .07, .34, K.zwart]] },
    tv: { naam: 'Tv', p: 160, v: [['b', .1, .3, 0, .8, .4, .45, K.hout2], ['b', .12, .45, .45, .76, .08, .55, K.zwart], ['b', .16, .54, .5, .68, .01, .45, '#3cc4ff'], ['g', .5, .7, .75, .9, 'rgba(60,196,255,.16)']] },
    schaaktafel: { naam: 'Schaaktafel', p: 120, v: [['b', .4, .4, 0, .2, .2, .55, K.hout2], ['b', .12, .12, .55, .76, .76, .06, K.zwart], ['b', .16, .16, .61, .34, .34, .01, K.wit], ['b', .5, .5, .61, .34, .34, .01, K.wit]] },
    // automaten voor als je op vakantie bent: staan ze in je kamer, dan zakt die behoefte nooit onder de 60
    voerbak: { naam: 'Automatische voerbak', p: 450, auto: 'e', v: [['b', .2, .2, 0, .6, .6, .18, K.zilver], ['b', .26, .26, .18, .48, .48, .02, '#a0642a'], ['b', .52, .22, .18, .26, .3, .7, K.zilver], ['b', .54, .24, .88, .22, .26, .08, K.blauw], ['o', .65, .38, .55, .05, '#5ee07a']] },
    ballenwerper: { naam: 'Ballenwerper', p: 400, auto: 's', v: [['b', .22, .22, 0, .56, .56, .5, K.oranje], ['b', .3, .76, .25, .4, .02, .18, K.zwart], ['o', .4, .4, .62, .1, '#c8f04a'], ['o', .58, .5, .6, .1, '#c8f04a'], ['o', .5, .62, .64, .1, '#c8f04a']] },
    // verblijven: sommige huisdieren hebben hun eigen huisje nodig voor een deel van de verzorging (ze lopen wel gewoon mee)
    terrarium: { naam: 'Terrarium', p: 280, f: [2, 1], v: [['b', .04, .12, 0, 1.92, .76, .16, K.hout2], ['b', .08, .16, .16, 1.84, .68, .06, '#d9b878'], ['o', 1.45, .45, .26, .1, '#8a8478'], ['o', .45, .55, .3, .13, '#4f9a3c'], ['o', .32, .4, .36, .09, '#6dbb4a'], ['b', .04, .12, .16, 1.92, .76, .62, 'rgba(170,225,245,.26)'], ['b', .55, .4, .78, .5, .12, .05, K.zwart], ['o', .8, .46, .72, .07, '#ffb347'], ['g', .8, .46, .45, .8, 'rgba(255,170,60,.2)']] },
    konijnenhok: { naam: 'Konijnenhok', p: 180, f: [2, 1], v: [['b', .06, .14, 0, 1.88, .72, .12, K.hout2], ['b', .1, .18, .12, 1.8, .64, .05, '#e8cf7a'], ['b', .06, .14, .12, .6, .72, .6, K.hout], ['b', .1, .84, .2, .5, .02, .36, '#3a2a1a'], ['b', .66, .14, .12, 1.28, .72, .5, 'rgba(210,210,210,.28)'], ['b', .02, .1, .72, 1.96, .8, .08, K.rood], ['o', 1.3, .5, .24, .1, '#f08a2a'], ['o', 1.55, .4, .22, .12, '#d8c060']] },
    // automaten voor één soort dier
    warmtelamp: { naam: 'Warmtelamp met tijdklok', p: 380, auto: 's', voor: ['sterschildpad'], v: [['b', .4, .4, 0, .2, .2, .05, K.zwart], ['b', .47, .47, 0, .06, .06, 1.05, K.zwart], ['b', .38, .38, 1.05, .24, .24, .1, K.zwart], ['o', .5, .5, 1.0, .09, '#ff8a3a'], ['g', .5, .5, .9, 1.1, 'rgba(255,120,40,.2)'], ['b', .55, .6, .4, .12, .03, .12, '#5ee07a']] },
    vernevelaar: { naam: 'Vernevelaar', p: 340, auto: 'w', voor: ['sterschildpad'], v: [['b', .3, .3, 0, .4, .4, .4, K.wit], ['b', .44, .44, .4, .12, .12, .2, K.zilver], ['o', .5, .5, .75, .12, 'rgba(200,235,255,.6)'], ['o', .38, .48, .85, .08, 'rgba(200,235,255,.45)'], ['g', .5, .5, .8, .8, 'rgba(160,220,255,.16)']] },
    hooiautomaat: { naam: 'Hooiautomaat', p: 360, auto: 'e', voor: ['konijn'], v: [['b', .2, .2, 0, .6, .6, .7, K.hout], ['b', .24, .76, .2, .52, .02, .4, '#3a2a1a'], ['b', .26, .7, .22, .48, .08, .3, '#e8cf7a'], ['b', .2, .2, .7, .6, .6, .06, K.groen2], ['o', .5, .82, .12, .1, '#f08a2a']] },
    wasmand: { naam: 'Zelfwassende mand', p: 380, auto: 'w', v: [['b', .12, .12, 0, .76, .76, .22, K.hout], ['b', .2, .2, .22, .6, .6, .02, '#cfe8ff'], ['o', .36, .4, .32, .08, '#ffffff'], ['o', .56, .5, .36, .1, '#ffffff'], ['o', .48, .66, .3, .07, '#ffffff'], ['g', .5, .5, .3, .7, 'rgba(160,220,255,.18)']] },
    // zeldzaam: alleen in de week dat ze in de winkel liggen, op = op
    goudtroon: { naam: 'Gouden troon', p: 1200, zeld: 1, v: [['b', .15, .15, 0, .7, .7, .45, K.goud], ['b', .2, .2, .45, .6, .6, .08, K.rood], ['b', .15, .15, .45, .14, .7, 1.1, K.goud], ['o', .22, .22, 1.6, .08, '#7de0ff'], ['o', .22, .78, 1.6, .08, '#ff5a8a']], zit: .52 },
    kristalbol: { naam: 'Kristallen bol', p: 900, zeld: 1, v: [['b', .3, .3, 0, .4, .4, .3, K.paars], ['o', .5, .5, .55, .25, 'rgba(180,140,255,.75)'], ['g', .5, .5, .55, 1.2, 'rgba(160,110,255,.22)']] },
    drakenei: { naam: 'Drakenei', p: 1000, zeld: 1, v: [['b', .25, .25, 0, .5, .5, .12, K.hout2], ['o', .5, .5, .38, .22, '#3ec48a'], ['o', .5, .5, .58, .16, '#53dca0'], ['g', .5, .5, .45, .9, 'rgba(62,196,138,.2)']] },
    regenboogfontein: { naam: 'Regenboogfontein', p: 1500, zeld: 1, f: [2, 2], v: [['b', .1, .1, 0, 1.8, 1.8, .3, K.wit], ['b', .2, .2, .3, 1.6, 1.6, .02, '#9fe8ff'], ['b', .85, .85, 0, .3, .3, 1.0, K.wit], ['o', 1, 1, 1.15, .12, K.rood], ['o', 1, 1, 1.35, .1, K.geel], ['o', 1, 1, 1.52, .08, K.groen], ['o', 1, 1, 1.66, .06, K.blauw], ['g', 1, 1, 1, 1.5, 'rgba(255,255,255,.14)']] },
    spookharnas: { naam: 'Spookharnas', p: 1100, zeld: 1, v: [['b', .35, .35, 0, .3, .3, .06, K.steen2], ['b', .33, .38, .06, .34, .24, 1, 'rgba(170,230,255,.55)'], ['o', .5, .5, 1.12, .14, 'rgba(170,230,255,.7)'], ['g', .5, .5, .8, 1, 'rgba(120,220,255,.2)']] },
    minikasteel: { naam: 'Mini-kasteel', p: 1300, zeld: 1, v: [['b', .15, .15, 0, .7, .7, .5, K.steen], ['b', .12, .12, 0, .2, .2, .8, K.steen2], ['b', .68, .12, 0, .2, .2, .8, K.steen2], ['b', .12, .68, 0, .2, .2, .8, K.steen2], ['b', .68, .68, 0, .2, .2, .8, K.steen2], ['b', .38, .8, 0, .2, .06, .3, K.hout2], ['b', .76, .76, .8, .02, .02, .3, K.zwart], ['b', .78, .78, .98, .14, .01, .1, K.rood]] },
    // judomat: tatami om op te staan; tik erop en je ziet iemands band, club en judo (uit de judoplanner)
    judomat: { naam: 'Judomat', p: 160, f: [2, 2], plat: 1, v: [['b', .02, .02, 0, 1.96, 1.96, .06, '#e8b82e'], ['b', .2, .2, .06, 1.6, 1.6, .01, '#3f9a4a'], ['b', .98, .2, .07, .04, 1.6, .005, '#2d7337'], ['b', .2, .98, .07, 1.6, .04, .005, '#2d7337']] },
    // feestavond (vrijdagavond): alleen dan te koop
    discobal: { naam: 'Discobal', p: 350, feest: 1, v: [['b', .47, .47, 1.5, .06, .06, .5, K.zilver], ['o', .5, .5, 1.35, .22, '#dfe6ee'], ['g', .5, .5, 1.2, 1.6, 'rgba(255,120,220,.2)'], ['b', .3, .3, 0, .4, .4, .04, K.zwart]] },
    // vaste dingen in de gedeelde zalen (niet te koop)
    lift: { naam: 'Lift', vast: 1, v: [['b', .05, .1, 0, .9, .35, 2.2, '#b8a070'], ['b', .15, .42, .05, .7, .04, 1.9, '#d8c890'], ['b', .49, .44, .05, .02, .02, 1.9, '#8a7448'], ['o', .5, .48, 2.05, .07, '#ffd84a'], ['g', .5, .5, 2, .8, 'rgba(255,216,74,.16)']] },
    weetjesbord: { naam: 'Weetjesbord', vast: 1, v: [['b', .3, .4, 0, .08, .08, 1.0, K.hout2], ['b', .62, .4, 0, .08, .08, 1.0, K.hout2], ['b', .14, .38, .9, .72, .12, .62, K.hout], ['b', .18, .5, .95, .64, .01, .52, '#24384a'], ['o', .5, .52, 1.3, .06, K.geel]] },
    rangbord: { naam: 'Erebord', vast: 1, v: [['b', .1, .4, 0, .8, .2, .2, K.steen2], ['b', .12, .45, .2, .76, .1, 1.3, K.hout2], ['b', .16, .56, .3, .68, .01, 1.1, '#3a2a1a'], ['b', .2, .57, 1.15, .6, .01, .14, K.goud], ['b', .2, .57, .9, .45, .01, .1, K.zilver], ['b', .2, .57, .68, .3, .01, .1, '#c8803c']] },
    telescoop: { naam: 'Telescoop', vast: 1, v: [['b', .45, .45, 0, .1, .1, .7, K.hout2], ['b', .3, .3, 0, .4, .4, .04, K.hout2], ['b', .25, .44, .75, .6, .14, .14, K.goud], ['b', .78, .44, .82, .1, .16, .16, K.zwart]] },
    // Kroonschuiver (Taverne): muntenschuiver; tik = naar het spel (schuiver/). Kronen daaruit zijn kasteelpunten.
    kroonschuiver: { naam: 'Kroonschuiver', vast: 1, v: [['b', .08, .18, 0, .84, .64, .55, '#3b2866'], ['b', .1, .8, .12, .8, .02, .3, K.goud], ['b', .08, .18, .55, .84, .64, .5, 'rgba(160,220,255,.35)'],
      ['b', .14, .24, .58, .72, .52, .02, '#2b5a3c'], ['o', .35, .5, .62, .07, K.goud], ['o', .55, .42, .62, .07, K.goud], ['o', .62, .62, .62, .07, K.goud], ['b', .08, .18, 1.05, .84, .64, .22, '#5a2e9e'],
      ['b', .3, .78, 1.1, .4, .02, .12, K.goud], ['o', .5, .5, 1.42, .12, K.goud], ['g', .5, .7, .8, 1.0, 'rgba(242,194,48,.18)']] },
    // Rad van fortuin (Kasteeltuin): elke dag één keer draaien (idee van Julian, 14 dec). Niet te koop.
    rad: { naam: 'Rad van fortuin', vast: 1, v: [['b', .25, .3, 0, .5, .4, .12, K.hout2], ['b', .45, .47, .12, .1, .08, .6, K.hout], ['b', .05, .42, .62, .9, .06, .9, K.goud],
      ['b', .1, .41, .67, .4, .06, .4, K.rood], ['b', .5, .41, .67, .4, .06, .4, K.blauw], ['b', .1, .41, 1.07, .4, .06, .4, K.groen], ['b', .5, .41, 1.07, .4, .06, .4, K.geel],
      ['o', .5, .38, 1.07, .07, K.wit], ['b', .46, .4, 1.5, .08, .05, .14, K.wit]] },
    // Weerman Wim (Grote Hal): gele regenjas en zuidwester, met zijn weerkaart. Tik = hij vertelt het weer (weer/weer.js).
    weerman: { naam: 'Weerman Wim', vast: 1, f: [2, 1], v: [['b', 0.34, 0.42, 0.00, 0.12, 0.14, 0.11, '#2a2a30'], ['b', 0.54, 0.42, 0.00, 0.12, 0.14, 0.11, '#2a2a30'], ['b', 0.35, 0.43, 0.11, 0.11, 0.12, 0.53, '#3c5a8a'], ['b', 0.55, 0.43, 0.11, 0.11, 0.12, 0.53, '#3c5a8a'], ['b', 0.28, 0.36, 0.62, 0.44, 0.30, 0.67, K.geel], ['b', 0.20, 0.42, 0.70, 0.09, 0.18, 0.50, K.geel], ['b', 0.72, 0.42, 1.04, 0.26, 0.13, 0.11, K.geel], ['b', 0.44, 0.66, 0.73, 0.12, 0.02, 0.42, '#e8b82e'],
      ['o', 0.50, 0.50, 1.51, 0.17, '#f2c9a0'], ['o', 0.44, 0.66, 1.54, 0.03, K.zwart], ['o', 0.57, 0.66, 1.54, 0.03, K.zwart], ['b', 0.47, 0.67, 1.40, 0.07, 0.01, 0.03, '#c0504a'], ['b', 0.26, 0.30, 1.62, 0.48, 0.44, 0.06, K.geel], ['b', 0.38, 0.42, 1.67, 0.24, 0.20, 0.14, K.geel], ['b', 0.96, 0.46, 1.12, 0.20, 0.03, 0.04, K.wit],
      ['b', 1.3, .4, 0, .06, .06, 1.25, K.hout2], ['b', 1.7, .4, 0, .06, .06, 1.25, K.hout2], ['b', 1.06, .36, 1.0, .9, .1, .8, '#2a6fb0'], ['b', 1.28, .47, 1.1, .38, .01, .44, '#4f9a3c'], ['b', 1.42, .47, 1.42, .12, .01, .1, '#4f9a3c'],
      ['o', 1.74, .48, 1.62, .09, K.geel], ['o', 1.3, .48, 1.64, .08, K.wit], ['o', 1.42, .48, 1.66, .07, K.wit], ['b', 1.55, .48, 1.2, .02, .01, .14, K.water], ['b', 1.63, .48, 1.18, .02, .01, .14, K.water]] },
    kamerbord: { naam: 'Bord met alle kamers', vast: 1, v: [['b', .3, .4, 0, .08, .08, 1.0, K.hout2], ['b', .62, .4, 0, .08, .08, 1.0, K.hout2], ['b', .1, .38, .85, .8, .12, .75, K.hout], ['b', .16, .5, .92, .68, .01, .6, '#f1ede4'], ['b', .22, .51, 1.35, .3, .01, .06, K.rood], ['b', .22, .51, 1.2, .5, .01, .05, K.zwart], ['b', .22, .51, 1.08, .42, .01, .05, K.zwart], ['b', .22, .51, .98, .46, .01, .05, K.zwart]] },
    badgekast: { naam: 'Prijzenkast', vast: 1, v: [['b', .1, .2, 0, .8, .5, 1.5, K.hout2], ['b', .14, .66, .1, .72, .02, 1.3, 'rgba(170,225,245,.35)'], ['o', .3, .45, .35, .08, K.goud], ['o', .55, .45, .37, .09, K.zilver], ['o', .72, .45, .85, .08, '#c8803c'], ['o', .4, .45, .9, .1, K.goud], ['o', .62, .45, 1.32, .08, '#7de0ff']] },
    // spullen voor het thema van de week (zelfde thema als Wist je dat?)
    kroonsokkel: { naam: 'Kroon op een kussen', vast: 1, v: [['b', .25, .25, 0, .5, .5, .7, K.steen], ['b', .22, .22, .7, .56, .56, .1, K.rood], ['b', .32, .32, .8, .36, .36, .16, K.goud], ['o', .5, .5, 1.02, .05, K.rood], ['o', .34, .34, 1.0, .04, '#7de0ff'], ['o', .66, .66, 1.0, .04, '#7de0ff']] },
    wapenschild: { naam: 'Wapenschild', vast: 1, v: [['b', .45, .45, 0, .1, .1, 1.1, K.hout2], ['b', .2, .5, .8, .6, .06, .7, K.blauw], ['b', .3, .57, .95, .4, .01, .4, K.goud], ['o', .5, .58, 1.6, .08, K.goud]] },
    taart: { naam: 'Feesttaart', vast: 1, v: [['b', .1, .1, 0, .8, .8, .3, '#ffffff'], ['b', .15, .15, .3, .7, .7, .28, '#ff9cc0'], ['b', .25, .25, .58, .5, .5, .26, '#ffffff'], ['b', .48, .48, .84, .04, .04, .18, K.geel], ['o', .5, .5, 1.05, .04, K.oranje], ['o', .3, .7, .45, .04, K.rood], ['o', .7, .3, .45, .04, K.blauw]] },
    cadeaus: { naam: 'Stapel cadeaus', vast: 1, v: [['b', .1, .15, 0, .5, .5, .4, K.rood], ['b', .32, .15, 0, .06, .5, .41, K.goud], ['b', .5, .45, 0, .4, .4, .3, K.blauw], ['b', .67, .45, 0, .06, .4, .31, K.wit], ['b', .25, .3, .4, .35, .3, .3, K.groen], ['b', .4, .3, .4, .05, .3, .31, K.geel]] },
    geldstapel: { naam: 'Stapels goudstukken', vast: 1, v: [['b', .15, .2, 0, .25, .25, .5, K.goud], ['b', .5, .15, 0, .25, .25, .8, K.goud], ['b', .35, .55, 0, .25, .25, .3, K.goud], ['b', .62, .55, 0, .25, .25, .6, '#e0b020'], ['o', .3, .75, .05, .08, K.goud]] },
    koersbord: { naam: 'Koersbord', vast: 1, v: [['b', .4, .45, 0, .2, .1, .6, K.zwart], ['b', .05, .42, .6, .9, .12, .8, K.zwart], ['b', .1, .54, .7, .1, .01, .2, '#5ee07a'], ['b', .25, .54, .7, .1, .01, .35, '#5ee07a'], ['b', .4, .54, .7, .1, .01, .25, '#ff5a5a'], ['b', .55, .54, .7, .1, .01, .5, '#5ee07a'], ['b', .7, .54, .7, .1, .01, .6, '#5ee07a']] },
    gloeilamp: { naam: 'Reuzengloeilamp', vast: 1, v: [['b', .35, .35, 0, .3, .3, .3, K.zilver], ['b', .38, .38, .3, .24, .24, .15, '#9aa4b0'], ['o', .5, .5, .75, .3, 'rgba(255,240,150,.85)'], ['g', .5, .5, .8, 1.4, 'rgba(255,230,120,.22)']] },
    labtafel: { naam: 'Proefjestafel', vast: 1, f: [2, 1], v: [...poten(.1, .15, 1.82, .75, .6, K.zilver), ['b', .05, .1, .6, 1.9, .8, .06, K.wit], ['b', .3, .4, .66, .14, .14, .3, 'rgba(120,255,160,.7)'], ['b', .8, .35, .66, .1, .1, .4, 'rgba(255,120,200,.7)'], ['o', 1.4, .5, .78, .12, 'rgba(120,200,255,.75)'], ['g', 1.4, .5, .8, .6, 'rgba(120,200,255,.18)']] },
    tulpen: { naam: 'Tulpenbak', vast: 1, v: [['b', .1, .3, 0, .8, .4, .25, K.terra], ['b', .2, .48, .25, .02, .02, .3, K.groen], ['o', .21, .5, .58, .07, K.rood], ['b', .4, .48, .25, .02, .02, .36, K.groen], ['o', .41, .5, .64, .07, K.geel], ['b', .6, .48, .25, .02, .02, .3, K.groen], ['o', .61, .5, .58, .07, K.oranje], ['b', .78, .48, .25, .02, .02, .34, K.groen], ['o', .79, .5, .62, .07, K.roze]] },
    molen: { naam: 'Molentje', vast: 1, v: [['b', .3, .3, 0, .4, .4, 1.0, '#7a5a3a'], ['b', .26, .26, 1.0, .48, .48, .2, K.hout2], ['b', .48, .72, 1.08, .04, .02, .7, K.wit], ['b', .15, .72, .88, .7, .02, .04, K.wit], ['b', .2, .72, 1.08, .6, .02, .04, K.wit], ['b', .48, .72, .7, .04, .02, .5, K.wit]] },
    zuil: { naam: 'Griekse zuil', vast: 1, v: [['b', .2, .2, 0, .6, .6, .1, '#e8e2d4'], ['b', .3, .3, .1, .4, .4, 1.4, '#efe9dc'], ['b', .2, .2, 1.5, .6, .6, .12, '#e8e2d4']] },
    piramide: { naam: 'Mini-piramide', vast: 1, v: [['b', .1, .1, 0, .8, .8, .2, '#d9b878'], ['b', .2, .2, .2, .6, .6, .2, '#cfae6e'], ['b', .3, .3, .4, .4, .4, .2, '#d9b878'], ['b', .4, .4, .6, .2, .2, .2, '#cfae6e'], ['o', .5, .5, .85, .04, K.goud]] },
    podium: { naam: 'Erepodium', vast: 1, f: [2, 1], v: [['b', .05, .2, 0, .6, .6, .4, K.zilver], ['b', .65, .2, 0, .7, .6, .6, K.goud], ['b', 1.35, .2, 0, .6, .6, .28, '#c8803c'], ['o', 1, .5, .75, .08, K.goud]] },
    globe: { naam: 'Wereldbol', vast: 1, v: [['b', .35, .35, 0, .3, .3, .06, K.hout2], ['b', .47, .47, 0, .06, .06, .5, K.hout2], ['o', .5, .5, .85, .3, '#3c8ed0'], ['o', .42, .42, .92, .12, '#3f9a4a'], ['o', .6, .58, .76, .1, '#3f9a4a']] },
    roer: { naam: 'Scheepsroer', vast: 1, v: [['b', .45, .45, 0, .1, .1, .8, K.hout2], ['o', .5, .5, 1.0, .26, K.hout], ['o', .5, .5, 1.0, .12, K.hout2], ['b', .2, .5, 1.0, .6, .03, .03, K.hout2]] },
    raket: { naam: 'Raketje', vast: 1, v: [['b', .3, .3, 0, .4, .4, .12, K.zwart], ['b', .38, .38, .12, .24, .24, 1.0, K.wit], ['b', .36, .36, .4, .28, .28, .12, K.rood], ['o', .5, .5, 1.2, .12, K.rood], ['o', .5, .62, .8, .05, '#7de0ff'], ['g', .5, .5, .1, .6, 'rgba(255,140,40,.25)']] },
    ufo: { naam: 'Ufo', vast: 1, v: [['b', .45, .45, 0, .1, .1, .6, '#6a6f80'], ['b', .1, .1, .6, .8, .8, .12, K.zilver], ['o', .5, .5, .82, .2, 'rgba(120,255,160,.6)'], ['g', .5, .5, .6, 1.1, 'rgba(120,255,160,.18)']] },
    paddenstoel: { naam: 'Reuzenpaddenstoel', vast: 1, v: [['b', .4, .4, 0, .2, .2, .55, K.wit], ['o', .5, .5, .7, .34, K.rood], ['o', .38, .55, .88, .05, K.wit], ['o', .62, .42, .82, .05, K.wit], ['o', .5, .66, .72, .04, K.wit]] },
    kaasstapel: { naam: 'Kazen', vast: 1, v: [['b', .1, .2, 0, .5, .5, .2, '#ffc83a'], ['b', .4, .3, .2, .45, .45, .2, '#ffb820'], ['b', .2, .25, .4, .4, .4, .18, '#ffd050'], ['b', .1, .2, .2, .5, .5, .01, '#e8a020']] },
    fruitmand: { naam: 'Fruitmand', vast: 1, v: [['b', .2, .2, 0, .6, .6, .25, K.hout], ['o', .35, .4, .32, .1, K.rood], ['o', .55, .38, .34, .1, K.oranje], ['o', .45, .58, .32, .1, K.geel], ['o', .64, .6, .3, .09, K.groen], ['o', .5, .48, .46, .09, K.paars]] },
    lessenaar: { naam: 'Lessenaar met boek', vast: 1, v: [['b', .45, .45, 0, .1, .1, .8, K.hout2], ['b', .2, .3, .8, .6, .4, .08, K.hout], ['b', .24, .34, .88, .26, .32, .04, '#f4ecd8'], ['b', .5, .34, .88, .26, .32, .04, '#efe4cc'], ['b', .72, .3, .92, .02, .02, .3, K.wit]] },
    perkament: { naam: 'Perkamentrollen', vast: 1, v: [['b', .15, .2, 0, .6, .2, .2, '#efe2c0'], ['b', .25, .5, 0, .6, .2, .2, '#e8d8b0'], ['b', .2, .35, .2, .6, .2, .2, '#f4e8c8'], ['b', .3, .2, .05, .04, .2, .12, K.rood]] }
  };
  // Avatar-spullen (draag je in het kasteel, op je lijf); huisdieren lopen achter je aan.
  // ------------------------------------------------------------------ meubels bij de onderdelen van W2 Apps
  // app = map van het onderdeel in www/ (tik erop: naar dat onderdeel); zin = wat je erover ziet als je erop tikt.
  // In de winkel staan ze onder 📱 Apps. Fitnessspullen horen bij Fitness (de loopband bij Hardlopen; de halterbank zelf
  // komt uit de branch kasteel-hoed-halterbank en laat je echte gewichten zien).
  const APPMEUBELS = {
    // --- fitnessruimte
    dumbbellrek: { naam: 'Dumbbellrek', p: 180, f: [2, 1], app: 'fitness', zin: 'Van 2 tot 30 kilo.', v: [...poten(.15, .35, 1.78, .6, .55, K.zwart), ['b', .1, .3, .55, 1.8, .4, .06, '#3a3a44'], ...[.25, .6, .95, 1.3, 1.65].map((x, i) => ['b', x, .38, .61, .12, .24, .1 + i * .025, i % 2 ? '#c9302c' : '#1b1b1b']), ['b', .1, .3, .2, 1.8, .4, .05, '#3a3a44'], ['o', .4, .5, .3, .08, '#1b1b1b'], ['o', 1.4, .5, .3, .1, '#1b1b1b']] },
    kettlebells: { naam: 'Kettlebells', p: 90, app: 'fitness', zin: 'Swing, goblet squat en turkish get-up.', v: [['o', .3, .4, .14, .15, '#1b1b1b'], ['b', .24, .38, .28, .12, .04, .08, '#1b1b1b'], ['o', .66, .55, .12, .13, '#ff6a3d'], ['b', .6, .53, .24, .12, .04, .07, '#ff6a3d'], ['o', .45, .75, .1, .1, '#3c78c8']] },
    squatrek: { naam: 'Squatrek', p: 320, app: 'fitness', zin: 'Squats, met een halterstang in de haken.', v: [['b', .08, .08, 0, .08, .08, 2.0, K.zwart], ['b', .84, .08, 0, .08, .08, 2.0, K.zwart], ['b', .08, .84, 0, .08, .08, 2.0, K.zwart], ['b', .84, .84, 0, .08, .08, 2.0, K.zwart], ['b', .08, .08, 1.94, .84, .08, .06, K.zwart], ['b', .08, .84, 1.94, .84, .08, .06, K.zwart], ['b', .16, .1, 1.25, .04, .06, .08, K.zilver], ['b', .8, .1, 1.25, .04, .06, .08, K.zilver], ['b', .02, .5, 1.3, .96, .04, .04, K.zilver], ['o', .02, .52, 1.32, .14, '#1b1b1b'], ['o', .98, .52, 1.32, .14, '#1b1b1b']] },
    roeimachine: { naam: 'Roeimachine', p: 300, f: [2, 1], app: 'fitness', zin: 'Even cardio na de krachttraining.', v: [['b', .1, .42, 0, 1.8, .16, .12, K.zilver], ['b', .15, .3, .12, .3, .4, .06, K.zwart], ['o', 1.65, .5, .35, .28, '#2b2d42'], ['b', 1.4, .44, .4, .1, .12, .06, K.zwart], ['b', .55, .35, .12, .12, .3, .04, K.zwart]] },
    spinfiets: { naam: 'Spinningfiets', p: 240, app: 'fitness', zin: 'Trappen tot het zweet eraf druipt.', v: [['b', .15, .45, 0, .7, .1, .06, K.zwart], ['b', .3, .47, 0, .06, .06, .8, K.zwart], ['b', .22, .4, .8, .2, .2, .06, '#2b2d42'], ['o', .7, .5, .35, .22, K.zilver], ['b', .66, .47, .35, .06, .06, .65, K.zwart], ['b', .6, .3, 1.0, .1, .4, .04, K.zwart]] },
    boksbal: { naam: 'Bokszak', p: 150, app: 'fitness', zin: 'Even alles eruit slaan.', v: [['b', .45, .45, 1.7, .1, .1, .4, K.zwart], ['b', .3, .3, .5, .4, .4, 1.2, '#c9302c'], ['b', .3, .3, .5, .4, .4, .06, K.zwart], ['b', .3, .3, 1.64, .4, .4, .06, K.zwart], ['b', .2, .2, 0, .6, .6, .5, '#3a3a44']] },
    sportmat: { naam: 'Sportmatje', p: 60, plat: 1, app: 'fitness', zin: 'Voor buikspieren en rekken.', v: [['b', .1, .05, 0, .8, .9, .04, '#7b4fd1'], ['b', .1, .05, .04, .8, .12, .06, '#6a40bd']] },
    loopband: { naam: 'Loopband', p: 380, f: [2, 1], app: 'hardlopen', zin: 'Kilometers maken als het buiten regent.', v: [['b', .1, .25, 0, 1.6, .5, .14, K.zwart], ['b', .14, .3, .14, 1.5, .4, .02, '#2b2d42'], ['b', 1.6, .22, 0, .06, .06, 1.1, K.zilver], ['b', 1.6, .72, 0, .06, .06, 1.1, K.zilver], ['b', 1.5, .2, 1.05, .3, .6, .12, K.zwart], ['b', 1.55, .3, 1.12, .2, .4, .01, '#3cc4ff']] },
    // --- spellen
    backgammontafel: { naam: 'Backgammontafel', p: 220, app: 'backgammon', zin: 'Wie gooit er dubbel zes?', v: [...poten(.15, .15, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .08, K.hout], ['b', .12, .12, .68, .76, .76, .01, '#2e6b3e'], ['b', .48, .12, .68, .04, .76, .03, K.hout], ...[.16, .26, .36, .56, .66, .76].map(x => ['b', x, .14, .69, .06, .25, .01, '#f1e1b5']), ['o', .25, .7, .72, .04, K.wit], ['o', .7, .3, .72, .04, K.rood]] },
    halmabord: { naam: 'Chinees-dambord', p: 200, app: 'halma', zin: 'Een ster vol knikkers.', v: [...poten(.2, .2, .75, .75, .55, K.hout2), ['b', .1, .1, .55, .8, .8, .06, K.hout], ['o', .5, .5, .62, .3, '#e8d2a0'], ['o', .5, .3, .66, .04, K.rood], ['o', .35, .6, .66, .04, K.blauw], ['o', .65, .6, .66, .04, K.groen], ['o', .5, .7, .66, .04, K.geel], ['o', .32, .4, .66, .04, K.paars], ['o', .68, .4, .66, .04, K.oranje]] },
    woordbordtafel: { naam: 'Woordbordtafel', p: 200, app: 'woordbord', zin: 'Letterplankjes klaar voor een woord van 50 punten.', v: [...poten(.15, .15, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .06, K.hout], ['b', .14, .14, .66, .72, .72, .01, '#2fbf71'], ['b', .3, .3, .67, .08, .08, .03, '#f6e7c1'], ['b', .4, .3, .67, .08, .08, .03, '#f6e7c1'], ['b', .5, .3, .67, .08, .08, .03, '#f6e7c1'], ['b', .5, .4, .67, .08, .08, .03, '#f6e7c1'], ['b', .2, .82, .66, .6, .06, .1, K.hout2]] },
    kronkelkast: { naam: 'Kronkel-speelkast', p: 280, app: 'kronkel', zin: 'Kronkel tot je niemand meer raakt.', v: [['b', .15, .2, 0, .7, .55, 1.4, '#2b0f0f'], ['b', .2, .76, .7, .6, .01, .4, '#101018'], ['b', .25, .77, .8, .3, .01, .03, '#ff4d4d'], ['b', .5, .77, .9, .03, .01, .15, '#5ee07a'], ['b', .4, .77, .75, .25, .01, .03, '#3c78c8'], ['b', .2, .7, .5, .6, .1, .12, K.zwart], ['b', .15, .2, 1.4, .7, .55, .12, '#ff4d4d'], ['g', .5, .8, .9, .8, 'rgba(255,77,77,.16)']] },
    rummytafel: { naam: 'Tegelrummy-tafel', p: 180, app: 'tegelrummy', zin: 'Wie legt als eerste uit?', v: [...poten(.15, .15, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .06, '#22b5a4'], ['b', .12, .1, .66, .7, .1, .12, '#e8d2a0'], ['b', .12, .8, .66, .7, .1, .12, '#e8d2a0'], ['b', .35, .4, .66, .07, .1, .02, '#f6f1e4'], ['b', .43, .4, .66, .07, .1, .02, '#f6f1e4'], ['b', .51, .4, .66, .07, .1, .02, '#f6f1e4']] },
    zandloper: { naam: 'Reuzenzandloper', p: 120, app: 'legtuit', zin: '30 seconden: leg het uit!', v: [['b', .25, .25, 0, .5, .5, .08, K.hout2], ['b', .25, .25, 1.0, .5, .5, .08, K.hout2], ['b', .27, .27, 0, .04, .04, 1.08, K.hout2], ['b', .69, .69, 0, .04, .04, 1.08, K.hout2], ['o', .5, .5, .75, .17, 'rgba(200,230,255,.45)'], ['o', .5, .5, .32, .17, 'rgba(200,230,255,.45)'], ['o', .5, .5, .27, .12, '#e8c26a']] },
    kaarttafel: { naam: 'Kaarttafel', p: 200, app: 'klaverjassen', zin: 'Klaverjassen: wie roemt er?', v: [...poten(.15, .15, .78, .78, .62, K.hout2), ['b', .08, .08, .62, .84, .84, .06, K.hout], ['b', .12, .12, .68, .76, .76, .01, '#1f6b3a'], ['b', .3, .4, .69, .12, .17, .01, K.wit], ['b', .45, .36, .69, .12, .17, .01, K.wit], ['b', .6, .42, .69, .12, .17, .01, K.wit], ['o', .36, .48, .7, .03, K.rood], ['o', .66, .5, .7, .03, K.zwart]] },
    damtafel: { naam: 'Damtafel', p: 200, app: 'dammen', zin: 'Dam! (en dan blazen).', v: [...poten(.15, .15, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .06, K.hout], ...[0, 1, 2, 3].flatMap(r => [0, 1].map(c => ['b', .14 + c * .36 + (r % 2) * .18, .14 + r * .18, .66, .18, .18, .01, '#2a1d12'])), ['o', .3, .3, .69, .05, K.wit], ['o', .65, .6, .69, .05, K.zwart]] },
    flesschip: { naam: 'Schip in een fles', p: 140, app: 'zeeslag', zin: 'B5... raak!', v: [['b', .2, .35, 0, .6, .3, .2, K.hout2], ['b', .15, .38, .2, .7, .24, .26, 'rgba(180,230,255,.4)'], ['b', .3, .45, .22, .4, .1, .06, K.hout], ['b', .48, .48, .28, .02, .02, .16, K.wit], ['b', .4, .47, .32, .16, .01, .1, K.wit], ['b', .85, .46, .27, .1, .08, .1, K.hout]] },
    boombox: { naam: 'Reggae-boombox', p: 180, app: 'pressure', zin: 'Bass omhoog voor High Pressure.', v: [['b', .1, .3, 0, .8, .4, .5, '#1b1b1b'], ['o', .3, .71, .25, .13, '#3a3a44'], ['o', .7, .71, .25, .13, '#3a3a44'], ['b', .1, .3, .5, .8, .4, .04, '#e03c31'], ['b', .1, .3, .46, .8, .4, .04, '#f7d117'], ['b', .1, .3, .42, .8, .4, .04, '#3a9b3a'], ['b', .3, .4, .54, .4, .06, .12, K.zilver]] },
    museumlijst: { naam: 'Gouden museumlijst', p: 300, app: 'kunstkamer', zin: 'Een meesterwerk dat Robin Hood terughaalde.', v: [['b', .4, .45, 0, .2, .2, .2, K.steen2], ['b', .44, .48, .2, .1, .1, .5, K.hout2], ['b', .12, .45, .65, .76, .1, .85, K.goud], ['b', .18, .56, .71, .64, .01, .72, '#5a3a20'], ['o', .4, .57, 1.1, .1, '#d9a35a'], ['b', .2, .57, .73, .6, .01, .2, '#3a4a2a'], ['g', .5, .6, 1.1, .9, 'rgba(255,214,90,.12)']] },
    wereldbol: { naam: 'Wereldbol op standaard', p: 200, app: 'wereldprik', zin: 'Prik de plek zo dicht mogelijk.', v: [['b', .35, .35, 0, .3, .3, .06, K.hout2], ['b', .47, .47, 0, .06, .06, .5, K.hout2], ['o', .5, .5, .85, .3, '#3c8ed0'], ['o', .42, .42, .92, .12, '#3f9a4a'], ['o', .6, .58, .76, .1, '#3f9a4a'], ['b', .2, .48, .55, .04, .04, .6, K.goud]] },
    scheurkalender: { naam: 'Scheurkalender', p: 60, app: 'dagwoord', zin: 'Elke dag een nieuw woord.', v: [['b', .44, .48, 0, .12, .06, .9, K.hout2], ['b', .26, .45, .9, .48, .08, .55, K.wit], ['b', .26, .45, 1.3, .48, .08, .15, K.rood], ['b', .32, .54, 1.0, .36, .01, .05, K.zwart], ['b', .36, .54, 1.12, .28, .01, .1, K.zwart]] },
    woordenboek: { naam: 'Dik woordenboek', p: 120, app: 'raadwoord', zin: 'Bestaat dat woord echt?', v: [['b', .45, .45, 0, .1, .1, .85, K.hout2], ['b', .2, .3, .85, .6, .45, .06, K.hout], ['b', .22, .32, .91, .56, .4, .2, '#2a3f8a'], ['b', .24, .7, .93, .52, .03, .16, '#f4ecd8'], ['b', .3, .33, 1.11, .4, .1, .01, K.goud]] },
    dobbelstenen: { naam: 'Reuzendobbelstenen', p: 100, app: 'vijfworp', zin: 'Vijf dezelfde? Vijfworp!', v: [['b', .1, .15, 0, .38, .38, .38, K.wit], ['o', .29, .54, .19, .04, K.zwart], ['b', .52, .4, 0, .34, .34, .34, K.rood], ['o', .62, .75, .1, .035, K.wit], ['o', .76, .75, .24, .035, K.wit], ['b', .25, .55, 0, .3, .3, .3, '#2b2d42'], ['o', .4, .86, .15, .035, K.wit]] },
    eenhoornknuffel: { naam: 'Eenhoornknuffel', p: 180, app: 'kudde', zin: 'Hoort bij je kudde.', v: [['b', .2, .35, .2, .6, .3, .35, '#fbeaf6'], ...poten(.25, .38, .68, .58, .22, '#fbeaf6'), ['o', .78, .5, .7, .14, '#fbeaf6'], ['b', .76, .47, .82, .04, .04, .25, K.goud], ['b', .25, .4, .5, .2, .2, .2, '#c58cff'], ['o', .2, .5, .45, .08, '#ff8fd1']] },
    ontdekkerskist: { naam: 'Ontdekkerskist', p: 150, app: 'werelden', zin: 'Op zoek naar verloren werelden.', v: [['b', .12, .25, 0, .76, .5, .45, '#6a4a2a'], ['b', .12, .25, .45, .76, .5, .12, '#5a3a1a'], ['b', .12, .48, 0, .76, .04, .57, K.goud], ['b', .25, .3, .57, .5, .35, .02, '#e8d8b0'], ['b', .4, .4, .58, .08, .08, .01, K.rood]] },
    slangenmand: { naam: 'Slangenmand', p: 140, app: 'slangen', zin: 'Snakemunch: muizen, kikkers en eieren.', v: [['b', .2, .2, 0, .6, .6, .45, '#c9a26b'], ['b', .22, .22, .45, .56, .56, .04, '#a8834a'], ['b', .45, .45, .45, .1, .1, .5, '#4caf50'], ['o', .52, .5, 1.0, .09, '#4caf50'], ['o', .56, .58, 1.03, .02, K.zwart]] },
    tegeltableau: { naam: 'Tegeltableau', p: 220, app: 'tegeltje', zin: 'Tegels van over de hele wereld.', v: [['b', .1, .55, 0, .8, .12, .06, K.hout2], ['b', .12, .58, .06, .76, .08, 1.0, '#f4f0e6'], ...[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => ['b', .16 + c * .18, .67, .12 + r * .23, .16, .01, .2, ['#2a6fd1', '#e0a020', '#d94a38', '#2fa87a'][(r + c) % 4]]))] },
    popcorn: { naam: 'Popcornmachine', p: 160, app: 'film', zin: 'Film aan, popcorn erbij.', v: [['b', .2, .2, 0, .6, .6, .5, '#c9302c'], ['b', .22, .22, .5, .56, .56, .5, 'rgba(255,240,200,.35)'], ['o', .5, .5, .62, .18, '#fff2c4'], ['b', .2, .2, 1.0, .6, .6, .12, '#c9302c'], ['b', .3, .78, .1, .4, .02, .3, '#ffd84a']] },
    kampvuur: { naam: 'Kampvuur', p: 160, app: 'weerwolven', zin: 'Het wordt nacht in het dorp…', v: [['b', .2, .45, 0, .6, .1, .1, K.hout2], ['b', .45, .2, 0, .1, .6, .1, K.hout2], ['o', .5, .5, .25, .14, '#ff8a2a'], ['o', .5, .5, .4, .09, '#ffd84a'], ['g', .5, .5, .3, 1.4, 'rgba(255,140,40,.25)'], ...[[.15, .2], [.8, .25], [.2, .8], [.82, .8]].map(([x, y]) => ['b', x, y, 0, .12, .12, .1, K.steen2])] },
    veldkanon: { naam: 'Kanon', p: 250, f: [2, 1], app: 'slagveld', zin: 'Klaar voor het Slagveld.', v: [['o', .4, .25, .25, .25, K.hout2], ['o', .4, .75, .25, .25, K.hout2], ['b', .2, .35, .2, 1.6, .3, .3, '#2b2d42'], ['b', 1.6, .32, .2, .25, .36, .36, '#1b1b1b'], ['o', 1.9, .5, .38, .04, K.zwart], ['b', .1, .45, .1, .6, .1, .12, K.hout2]] },
    weetjesboek: { naam: 'Boek vol weetjes', p: 120, app: 'wistjedat', zin: 'Iets om op een verjaardag te vertellen.', v: [['b', .45, .45, 0, .1, .1, .8, K.hout2], ['b', .2, .3, .8, .6, .4, .08, K.hout], ['b', .24, .34, .88, .26, .32, .04, '#f4ecd8'], ['b', .5, .34, .88, .26, .32, .04, '#efe4cc'], ['o', .62, .45, 1.05, .06, K.geel], ['g', .62, .45, 1.05, .4, 'rgba(255,220,80,.2)']] },
    krantenrek: { naam: 'Krantenrek', p: 80, app: 'vandaag', zin: 'De Dagelijkse Dosis van vandaag.', v: [['b', .2, .4, 0, .6, .25, .7, K.hout2], ['b', .24, .5, .4, .52, .02, .5, '#f1ede4'], ['b', .28, .53, .75, .44, .01, .1, K.zwart], ['b', .28, .53, .55, .2, .01, .14, '#3c78c8'], ['b', .52, .53, .5, .2, .01, .2, '#888']] },
    mijnenbord: { naam: 'Mijnenveld-bord', p: 160, app: 'mijnenveger', zin: 'Nooit gokken, altijd nadenken.', v: [...poten(.15, .15, .78, .78, .6, K.hout2), ['b', .08, .08, .6, .84, .84, .06, K.hout], ...[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => ['b', .14 + c * .18, .14 + r * .18, .66, .16, .16, .02, (r + c) % 3 ? '#5fae3c' : '#e9d6a8'])), ['b', .5, .5, .68, .02, .02, .25, K.zwart], ['b', .52, .5, .82, .14, .01, .09, K.rood]] },
    kruitvat: { naam: 'Kruitvat met bom', p: 150, app: 'explosie', zin: 'Pas op, hij tikt! Tik erop voor een potje Explosie.', v: [['b', .22, .22, 0, .56, .56, .5, '#8a5a36'], ['b', .2, .2, .08, .6, .6, .04, '#4a3a2e'], ['b', .2, .2, .38, .6, .6, .04, '#4a3a2e'], ['b', .3, .3, .5, .4, .4, .03, '#6e4a2c'], ['o', .5, .5, .72, .19, '#26222b'], ['b', .56, .44, .86, .07, .07, .06, '#3a3540'], ['b', .6, .42, .92, .02, .02, .1, '#c9a46a'], ['o', .61, .42, 1.04, .04, '#ffd23f'], ['g', .61, .42, 1.04, .14, 'rgba(255,170,40,.35)']] },
    kapstok: { naam: 'Kapstok met trenchcoat', p: 150, app: 'infiltrant', zin: 'Wie draagt deze jas? Tik erop voor een potje Infiltrant.', v: [['b', .34, .34, 0, .32, .32, .04, '#26222b'], ['b', .48, .48, 0, .04, .04, 1.32, '#6e4a2c'], ['b', .36, .42, .42, .28, .16, .74, '#b08a5a'], ['b', .35, .41, .62, .3, .18, .05, '#6e5232'], ['b', .46, .41, .9, .08, .18, .26, '#9c784a'], ['b', .37, .39, 1.28, .26, .22, .03, '#26222b'], ['b', .42, .43, 1.31, .16, .14, .12, '#2b3350'], ['b', .42, .43, 1.31, .16, .14, .03, '#e0463b']] },
    retrocomputer: { naam: 'Oude computer', p: 200, app: 'retro', zin: 'De computer uit de kelder doet het nog: acht oude spellen. Bezoekers zien hier jouw records.', v: [...poten(.12, .12, .8, .8, .55, K.hout2), ['b', .06, .06, .55, .88, .88, .06, K.hout], ['b', .2, .64, .61, .6, .2, .05, '#d9cfb4'], ['b', .24, .67, .66, .52, .12, .01, '#8f8468'], ['b', .2, .16, .61, .6, .44, .5, '#d9cfb4'], ['b', .26, .6, .68, .48, .01, .36, '#062b10'], ['b', .3, .61, .94, .26, .005, .04, '#5dff7a'], ['b', .3, .61, .86, .16, .005, .04, '#5dff7a'], ['b', .3, .61, .76, .05, .005, .05, '#5dff7a'], ['g', .5, .66, .86, .7, 'rgba(93,255,122,.2)']] },
    patiencetafel: { naam: 'Patiencetafeltje', p: 140, app: 'patience', zin: 'Een rustig potje kaarten voor jezelf.', v: [...poten(.2, .2, .75, .75, .55, K.hout2), ['b', .12, .12, .55, .76, .76, .06, K.hout], ['b', .15, .15, .61, .7, .7, .01, '#17643a'], ...[0, 1, 2, 3].map(i => ['b', .2 + i * .16, .22, .62, .12, .17, .01 + i * .004, i % 2 ? '#fdfbf5' : '#7a1f2b']), ...[0, 1, 2, 3, 4].map(i => ['b', .2 + i * .12, .55, .62, .12, .17, .01, K.wit])] },
    sudokuboek: { naam: 'Puzzelboek met potlood', p: 80, app: 'sudoku', zin: 'Nog één vakje en hij is af.', v: [['b', .45, .45, 0, .1, .1, .8, K.hout2], ['b', .2, .3, .8, .6, .4, .06, K.hout], ['b', .24, .34, .86, .52, .32, .02, '#fbf7ee'], ...[1, 2].map(i => ['b', .24 + i * .173, .34, .88, .01, .32, .005, '#22324f']), ...[1, 2].map(i => ['b', .24, .34 + i * .107, .88, .52, .01, .005, '#22324f']), ['b', .7, .3, .88, .05, .35, .03, '#f2c230']] },
    moordbord: { naam: 'Rechercheursbord', p: 180, app: 'moordoku', zin: 'Wie was er alleen met het slachtoffer?', v: [['b', .2, .45, 0, .08, .08, 1.0, K.hout2], ['b', .72, .45, 0, .08, .08, 1.0, K.hout2], ['b', .1, .43, .8, .8, .1, .75, '#c9a26b'], ['b', .18, .54, 1.2, .22, .01, .26, '#f4ead2'], ['b', .5, .54, 1.25, .2, .01, .22, '#f4ead2'], ['b', .3, .54, .9, .24, .01, .22, '#f4ead2'], ['b', .2, .55, 1.1, .5, .005, .02, K.rood], ['b', .35, .55, 1.05, .02, .005, .3, K.rood]] },
    wortelkanon: { naam: 'Wortelkanon', p: 220, app: 'molrat', zin: 'Mikken, wind meerekenen en… vuur!', v: [['o', .3, .5, .12, .12, K.hout2], ['o', .7, .5, .12, .12, K.hout2], ['b', .2, .4, .12, .6, .2, .16, '#5a4a3a'], ['b', .45, .44, .28, .45, .12, .12, '#ff8a2a'], ['b', .88, .44, .3, .08, .12, .08, '#3fa34d'], ['b', .3, .6, .05, .2, .2, .1, '#f2b8a8']] },
    legioensadelaar: { naam: 'Legioensadelaar', p: 260, app: 'legioen', zin: 'Op naar Rome!', v: [['b', .35, .35, 0, .3, .3, .12, K.steen2], ['b', .47, .47, .12, .06, .06, 1.2, K.hout2], ['b', .3, .46, 1.0, .4, .08, .25, '#a8231e'], ['b', .32, .45, 1.02, .36, .01, .2, K.goud], ['o', .5, .5, 1.42, .1, K.goud], ['b', .3, .48, 1.4, .4, .04, .08, K.goud]] },
    bolwerkmaquette: { naam: 'Maquette van een bolwerk', p: 240, app: 'bolwerk', zin: 'Hier staan je medailles uit Bolwerk.', v: [['b', .1, .1, 0, .8, .8, .1, '#6fae4a'], ['b', .1, .42, .1, .8, .16, .01, '#c9a46a'], ['b', .3, .62, .1, .4, .2, .3, K.steen2], ['b', .22, .6, .1, .14, .14, .5, K.steen2], ['b', .64, .6, .1, .14, .14, .5, K.steen2], ['b', .4, .2, .1, .1, .1, .22, '#a7a9b0'], ['o', .45, .25, .38, .06, '#8a5a2a'], ['b', .7, .18, .1, .1, .1, .22, '#a7a9b0'], ['o', .75, .23, .38, .06, '#5aa8d8'], ['b', .7, .66, .6, .02, .02, .25, K.hout2], ['b', .72, .66, .76, .1, .01, .07, '#d8342c']] },
    // --- samen en persoonlijk
    boodschappenbord: { naam: 'Magneetbord met lijstjes', p: 90, app: 'samen', zin: 'Boodschappen, klusjes en to-do’s van jullie samen.', v: [['b', .3, .45, 0, .08, .08, 1.0, K.zilver], ['b', .62, .45, 0, .08, .08, 1.0, K.zilver], ['b', .1, .43, .85, .8, .1, .7, K.wit], ['b', .18, .54, 1.3, .3, .01, .15, '#ffe27a'], ['b', .52, .54, 1.2, .3, .01, .2, '#9fe0ff'], ['b', .25, .54, .95, .35, .01, .2, '#ffb3c7'], ['o', .33, .55, 1.44, .03, K.rood]] },
    reiskoffers: { naam: 'Reiskoffers', p: 150, app: 'reizen', zin: 'Ingepakt voor de volgende reis.', v: [['b', .1, .3, 0, .45, .3, .7, '#2ec4b6'], ['b', .25, .4, .7, .15, .1, .12, K.zwart], ['b', .55, .35, 0, .38, .28, .5, '#ff8a3d'], ['b', .66, .43, .5, .15, .08, .1, K.zwart], ['b', .12, .6, .3, .1, .01, .1, '#f1ede4']] },
    kluis: { naam: 'Kluis', p: 400, app: 'kluis', zin: 'Alles veilig achter slot en grendel.', v: [['b', .15, .2, 0, .7, .6, 1.0, '#3a3f48'], ['b', .2, .8, .1, .6, .01, .8, '#4a515c'], ['o', .5, .81, .55, .12, K.zilver], ['o', .5, .82, .55, .04, K.zwart], ['b', .7, .81, .4, .04, .02, .3, K.zilver]] },
    aftelklok: { naam: 'Aftelklok', p: 160, app: 'aftellen', zin: 'Nog zoveel nachtjes slapen…', v: [['b', .3, .4, 0, .4, .2, 1.4, K.hout], ['o', .5, .62, 1.55, .25, '#f6f1e4'], ['b', .48, .86, 1.5, .03, .01, .16, K.zwart], ['b', .5, .86, 1.53, .12, .01, .03, K.zwart], ['b', .36, .6, .3, .28, .01, .4, '#ff6b6b'], ['o', .5, .62, 1.55, .27, '#ff6b6b']] },
    fornuis: { naam: 'Fornuis', p: 350, app: 'recepten', zin: 'Er staat iets lekkers op het vuur.', v: [['b', .05, .1, 0, .9, .8, .85, K.wit], ['b', .1, .88, .15, .8, .02, .5, '#2b2d42'], ['b', .05, .1, .85, .9, .8, .04, K.zwart], ['o', .3, .35, .9, .12, '#3a3a44'], ['o', .7, .65, .9, .12, '#3a3a44'], ['b', .55, .2, .9, .3, .3, .25, K.zilver], ['g', .3, .35, .92, .3, 'rgba(255,120,40,.25)']] },
    weekmenubord: { naam: 'Krijtbord met weekmenu', p: 90, app: 'weekmenu', zin: 'Wat eten we deze week?', v: [['b', .25, .45, 0, .06, .06, 1.0, K.hout2], ['b', .69, .45, 0, .06, .06, 1.0, K.hout2], ['b', .15, .42, .75, .7, .12, .8, K.hout2], ['b', .2, .55, .8, .6, .01, .7, '#2b3a2b'], ...[0, 1, 2, 3, 4].map(i => ['b', .26, .56, .9 + i * .12, .35 + (i % 2) * .1, .01, .03, '#e8e8e0'])] },
    spaarvarken: { naam: 'Spaarvarken', p: 120, app: 'kosten', zin: 'Wie betaalt wat? Hier staat het netjes.', v: [['b', .3, .35, .15, .4, .3, .3, '#ff9cc0'], ...poten(.32, .37, .62, .57, .15, '#ff8ab5'), ['o', .73, .5, .32, .08, '#ff8ab5'], ['b', .45, .45, .45, .1, .1, .01, '#7a3050'], ['o', .52, .5, .5, .03, K.goud]] },
    biertap: { naam: 'Biertap', p: 300, app: 'bier', zin: 'Welk biertje past bij het eten?', v: [['b', .1, .2, 0, .8, .6, .9, K.hout2], ['b', .1, .2, .9, .8, .6, .06, K.hout], ['b', .45, .35, .96, .1, .1, .45, K.zilver], ['b', .5, .35, 1.3, .03, .25, .04, K.zilver], ['b', .43, .55, 1.3, .14, .04, .2, '#f4b400'], ['b', .2, .5, .96, .14, .14, .28, 'rgba(244,180,0,.75)'], ['b', .2, .5, 1.2, .14, .14, .05, '#fffbe8']] },
    drankkast: { naam: 'Drankkast', p: 280, app: 'drank', zin: 'Whisky, rum, gin en likeur, netjes op een rij.', v: [['b', .1, .3, 0, .8, .4, 1.5, K.hout2], ['b', .12, .32, .55, .76, .36, .04, K.hout], ['b', .12, .32, 1.05, .76, .36, .04, K.hout], ...[0, 1, 2].flatMap(r => [0, 1, 2].map(c => ['b', .2 + c * .24, .55, [.02, .59, 1.09][r], .1, .1, .32, ['#c98a2b', '#9fd6e0', '#c2407a', '#8b4a1c', '#e6d8a8', '#d2452c', '#a8541f', '#efe6cf', '#d9c27a'][r * 3 + c]]))] },
    wijnrek: { naam: 'Wijnrek', p: 260, app: 'wijn', zin: 'Een goed gevulde wijnkelder.', v: [['b', .1, .3, 0, .8, .4, 1.4, K.hout2], ...[0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => ['o', .25 + c * .25, .7, .2 + r * .32, .08, ['#5a0f1f', '#2a5a2a', '#e8d27a'][(r + c) % 3]]))] },
    koelkast: { naam: 'Koelkast', p: 280, app: 'voorraad', zin: 'Wat is er nog en wat moet op?', v: [['b', .15, .2, 0, .7, .6, 1.8, '#e9edf2'], ['b', .15, .8, .9, .7, .01, .02, '#b8c0ca'], ['b', .72, .81, 1.1, .04, .02, .4, K.zilver], ['b', .72, .81, .5, .04, .02, .3, K.zilver], ['b', .25, .81, 1.4, .15, .01, .15, '#ffe27a']] },
    kruidenrek: { naam: 'Kruidenrek', p: 140, app: 'smaak', zin: 'Wat past er bij elkaar?', v: [['b', .1, .42, .6, .8, .16, .05, K.hout], ['b', .1, .42, 1.0, .8, .16, .05, K.hout], ['b', .1, .42, .6, .05, .16, .45, K.hout2], ['b', .85, .42, .6, .05, .16, .45, K.hout2], ...[0, 1, 2, 3, 4].flatMap(i => [['b', .17 + i * .14, .46, .65, .08, .08, .14, ['#c0392b', '#e0a020', '#3f9a4a', '#8a5a2a', '#f4f0e6'][i]], ['b', .17 + i * .14, .46, 1.05, .08, .08, .14, ['#3f9a4a', '#e0a020', '#c0392b', '#f4f0e6', '#8a5a2a'][i]]])] },
    platenspeler: { naam: 'Platenspeler', p: 220, app: 'verzameling', zin: 'Een plaat uit de verzameling.', v: [...poten(.15, .2, .78, .7, .55, K.hout2), ['b', .1, .15, .55, .8, .65, .12, K.hout], ['o', .45, .5, .69, .26, '#151515'], ['o', .45, .5, .7, .08, '#e03c31'], ['b', .75, .25, .69, .04, .4, .04, K.zilver]] },
    kaartvitrine: { naam: 'Vitrine met kaarten', p: 260, app: 'verzameling', zin: 'De mooiste kaarten achter glas.', v: [['b', .1, .3, 0, .8, .4, .8, K.hout2], ['b', .1, .3, .8, .8, .4, .5, 'rgba(180,230,255,.3)'], ['b', .2, .5, .85, .14, .02, .2, '#ffd84a'], ['b', .4, .5, .85, .14, .02, .2, '#5b9bff'], ['b', .6, .5, .85, .14, .02, .2, '#ff6b5b'], ['b', .3, .5, 1.08, .14, .02, .2, '#5ee07a'], ['b', .5, .5, 1.08, .14, .02, .2, '#c58cff']] },
    gereedschap: { naam: 'Werkbank met gereedschap', p: 200, f: [2, 1], app: 'huis', zin: 'Klussen in en om het huis.', v: [...poten(.1, .3, 1.8, .65, .7, K.hout2), ['b', .05, .25, .7, 1.9, .5, .08, K.hout], ['b', .1, .2, .78, 1.8, .06, .8, '#7a8a5a'], ['b', .3, .26, 1.1, .06, .01, .3, K.rood], ['b', .7, .26, 1.2, .3, .01, .06, K.zilver], ['b', 1.2, .26, 1.0, .06, .01, .35, '#ffd84a'], ['b', 1.4, .35, .78, .3, .2, .15, '#c9302c']] },
    judogi: { naam: 'Judopakken aan de kapstok', p: 90, app: 'judo', zin: 'Klaar voor de training.', v: [['b', .45, .45, 0, .1, .1, 1.6, K.hout2], ['b', .2, .45, 1.55, .6, .1, .05, K.hout2], ['b', .2, .5, .9, .28, .1, .6, '#f6f4ee'], ['b', .52, .5, .95, .28, .1, .55, '#3c5fd0'], ['b', .2, .5, 1.1, .28, .11, .05, '#151515'], ['b', .52, .5, 1.12, .28, .11, .05, '#ffd84a']] },
    studiebureau: { naam: 'Studiebureau', p: 220, f: [2, 1], app: 'rai', zin: 'Studeren voor het RAI-examen.', v: [...poten(.1, .2, 1.8, .7, .7, K.hout2), ['b', .05, .15, .7, 1.9, .65, .06, K.hout], ['b', .2, .3, .76, .4, .3, .3, '#2a3f8a'], ['b', .2, .3, 1.06, .4, .3, .06, '#8a2a2a'], ['b', .9, .25, .76, .6, .4, .02, K.wit], ['b', 1.6, .3, .76, .06, .06, .5, K.zwart], ['o', 1.6, .4, 1.25, .12, '#ffe27a']] },
    takenbord: { naam: 'Takenbord', p: 100, app: 'taken', zin: 'Afvinken geeft een goed gevoel.', v: [['b', .3, .45, 0, .08, .08, 1.0, K.zilver], ['b', .62, .45, 0, .08, .08, 1.0, K.zilver], ['b', .1, .43, .85, .8, .1, .7, K.wit], ...[0, 1, 2].map(i => ['b', .18, .54, 1.35 - i * .18, .06, .01, .06, i ? '#5ee07a' : '#ccc']), ...[0, 1, 2].map(i => ['b', .3, .54, 1.36 - i * .18, .45, .01, .03, '#555'])] },
    projectbord: { naam: 'Projectbord met briefjes', p: 120, app: 'projecten', zin: 'Alle projecten op een rij.', v: [['b', .1, .45, 0, .08, .08, .9, K.hout2], ['b', .82, .45, 0, .08, .08, .9, K.hout2], ['b', .05, .43, .8, .9, .1, .8, '#c9a26b'], ...[[.12, 1.35, '#ffe27a'], [.4, 1.38, '#9fe0ff'], [.68, 1.33, '#ffb3c7'], [.2, 1.0, '#b8f0a0'], [.5, 1.05, '#ffe27a']].map(([x, z, c]) => ['b', x, .54, z, .2, .01, .2, c])] },
    giraf: { naam: 'Giraffenbeeld', p: 300, app: 'artis', zin: 'Op naar de volgende dierentuin-speurtocht.', v: [['b', .3, .35, .5, .4, .25, .3, '#e8b860'], ...poten(.32, .37, .62, .55, .5, '#e8b860'), ['b', .58, .42, .75, .1, .1, .9, '#e8b860'], ['b', .55, .4, 1.6, .25, .14, .14, '#e8b860'], ['o', .4, .45, .7, .05, '#9a6a2a'], ['o', .55, .48, .6, .05, '#9a6a2a'], ['o', .62, .47, 1.1, .03, '#9a6a2a'], ['b', .6, .44, 1.74, .03, .03, .1, '#9a6a2a']] }
  };
  Object.assign(M, APPMEUBELS);
  // Arcadehal (kelder): een kast per spel uit de Retrokelder (zelfde volgorde en kleuren als retro/score.js; een test bewaakt dat)
  const ARCADE = [['python', 'Python', '#3fd16a'], ['blokken', 'Blokkenval', '#47d7ff'], ['ruimtevloot', 'Ruimtevloot', '#ff6bd6'], ['tonnen', 'Tonnenklimmer', '#ff7a3d'],
    ['kaas', 'Kaasdoolhof', '#ffd23f'], ['muur', 'Muurbreker', '#ff9b3d'], ['eend', 'Eendensprong', '#5ee06a'], ['rotsen', 'Ruimterotsen', '#c9d1dc']];
  const rgba = (h, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
  for (const [id, naam, k] of ARCADE) M['ak' + id] = { naam: 'Kast: ' + naam, vast: 1, spel: id, v: [['b', .15, .2, 0, .7, .55, 1.4, '#1b1430'], ['b', .2, .76, .7, .6, .01, .42, k], ['b', .26, .77, .78, .2, .005, .06, '#0d0820'], ['b', .2, .7, .5, .6, .1, .12, '#2b2346'], ['o', .35, .78, .6, .04, K.rood], ['o', .6, .78, .6, .04, K.geel], ['b', .15, .2, 1.4, .7, .55, .14, k], ['b', .15, .74, 1.42, .7, .01, .1, '#ffffff'], ['g', .5, .85, .9, .9, rgba(k, .22)]] };
  // bestaande meubels die ook bij een onderdeel horen (die doen al iets eigens als je erop tikt)
  // (ook: blijven ook onder 🪑 Meubels staan)
  Object.assign(M.boekenkast, { app: 'boek', ook: 1 }); Object.assign(M.tv, { app: 'film', ook: 1 }); Object.assign(M.judomat, { app: 'judo', ook: 1 });
  // de halterbank (branch kasteel-hoed-halterbank) toont je gewichten uit Fitness: als hij er is, hoort hij ook bij 📱 Apps
  if (M.halterbank) Object.assign(M.halterbank, { app: 'fitness', ook: 1 });
  Object.assign(M.schaaktafel, { app: 'schaken', ook: 1 }); Object.assign(M.arcade, { app: 'retro', ook: 1, zin: 'Een echte arcadekast: speel de Retrokelder-spellen.' }); Object.assign(M.ezel, { app: 'tekenen', ook: 1, zin: 'Teken & Raad: wat stelt dit voor?' });
  /** Onderdelen van W2 Apps (naam en icoon voor de winkel en het blad). */
  const APPS = {
    fitness: ['Fitness', '🏋️'], hardlopen: ['Hardlopen', '🏃'], backgammon: ['Backgammon', '🎲'], halma: ['Chinees dammen', '⭐'], woordbord: ['Woordbord', '🔤'],
    kronkel: ['Kronkel', '🐍'], tegelrummy: ['Tegelrummy', '🀄'], legtuit: ["Leg 't Uit", '⏳'], klaverjassen: ['Klaverjassen', '🃏'], dammen: ['Dammen', '⚫'],
    zeeslag: ['Zeeslag', '🚢'], pressure: ['High Pressure', '🌴'], kunstkamer: ['Kunstkamer', '🖼️'], wereldprik: ['Wereldprik', '🌍'], dagwoord: ['Woord van de dag', '📅'],
    raadwoord: ['Raad het woord', '📖'], vijfworp: ['Vijfworp', '🎲'], kudde: ['Eenhoornkudde', '🦄'], werelden: ['Verloren Werelden', '🗺️'], slangen: ['Snakemunch', '🐍'],
    tegeltje: ['Tegeltjetegeltje', '🟦'], film: ['Filmscore', '🎬'], weerwolven: ['Weerwolven', '🐺'], slagveld: ['Slagveld', '⚔️'], wistjedat: ['Wist je dat?', '💡'],
    vandaag: ['De Dagelijkse Dosis', '📰'], samen: ['Samen', '💞'], reizen: ['Reizen', '🧳'], kluis: ['Kluis', '🔐'], aftellen: ['Aftellen', '⏰'], recepten: ['Recepten', '🍳'],
    weekmenu: ['Weekmenu', '🍽️'], kosten: ['Kosten delen', '🐷'], bier: ['Bierkeuze', '🍺'], wijn: ['Wijnkelder', '🍷'], drank: ['Drankkast', '🥃'], voorraad: ['Voorraadkast', '🥫'], smaak: ['Smaakmatrix', '🧪'],
    verzameling: ['Verzameling', '💿'], huis: ['Huis', '🔨'], judo: ['Judo', '🥋'], rai: ['RAI Quest', '🎓'], taken: ['Taken', '✅'], projecten: ['Projecten', '📌'],
    artis: ['ARTIS-speurtocht', '🦒'], boek: ['Boekenscore', '📚'], schaken: ['Schaken', '♟️'], tekenen: ['Teken & Raad', '🎨'], legioen: ['Legioen', '🦅'], bolwerk: ['Bolwerk', '🏯'], molrat: ['Mollenoorlog', '🐀'], moordoku: ['Moordoku', '🔪'], sudoku: ['Sudoku', '🔢'], patience: ['Patience', '🂡'], mijnenveger: ['Mijnenveger', '💣'], retro: ['Retrokelder', '🕹️'], explosie: ['Explosie', '🧨'], infiltrant: ['Infiltrant', '🕵️']
  };

  const A = {
    cape: { naam: 'Cape', p: 120, e: '🦸' }, vleugels: { naam: 'Engelenvleugels', p: 300, e: '👼' }, zwaard: { naam: 'Zwaard', p: 150, e: '⚔️' }, schild: { naam: 'Schild', p: 130, e: '🛡️' },
    toverstaf: { naam: 'Toverstaf', p: 160, e: '🪄' }, ballon: { naam: 'Ballon', p: 60, e: '🎈' }, gloed: { naam: 'Gouden gloed', p: 220, e: '✨' }, skateboard: { naam: 'Skateboard', p: 180, e: '🛹' },
    jetpack: { naam: 'Jetpack', p: 350, e: '🚀' }, paraplu: { naam: 'Paraplu', p: 80, e: '☂️' },
    kosmoscape: { naam: 'Kosmische cape', p: 1000, e: '🌌', zeld: 1 }, sterrenstof: { naam: 'Sterrenstof', p: 900, e: '💫', zeld: 1 },
    feesthoed: { naam: 'Feesthoedje', p: 150, e: '🥳', feest: 1 }
  };
  const D = {
    hond: { naam: 'Hondje', p: 200, e: '🐶', k: '#c8873e' }, kat: { naam: 'Kat', p: 200, e: '🐱', k: '#8d8d99' }, kikker: { naam: 'Kikker', p: 120, e: '🐸', k: '#4cbb4c' }, uil: { naam: 'Uil', p: 220, e: '🦉', k: '#9a7348' },
    draakje: { naam: 'Draakje', p: 450, e: '🐉', k: '#d94a3a' }, eenhoorn: { naam: 'Eenhoorn', p: 500, e: '🦄', k: '#ffffff' }, robotje: { naam: 'Robotje', p: 300, e: '🤖', k: '#9fb4cc' }, slijmpje: { naam: 'Slijmpje', p: 150, e: '🫧', k: '#7fe07a' },
    // eigen verzorging: andere behoeften (z) en een verblijf (huis) waar een deel van de zorg gebeurt; ze lopen wel gewoon mee
    sterschildpad: { naam: 'Indische sterschildpad', p: 320, e: '🐢', k: '#3d2e17', huis: 'terrarium', traag: 1,
      info: 'Komt uit India en Sri Lanka en heeft gele sterren op zijn schild. Eet gras, onkruid en bladgroente, wil elke dag een warm plekje onder de lamp en af en toe een lauw badje. Thuis zit hij in zijn terrarium; meelopen doet hij op zijn gemak.',
      z: { e: { doe: 'Gras en groente', emoji: '🥬', u: 48, auto: ['voerbak'] }, s: { naam: 'Warmte', doe: 'Onder de lamp', emoji: '☀️', u: 30, huis: 1, auto: ['warmtelamp'] }, w: { naam: 'Vocht', doe: 'Lauw badje', emoji: '💧', u: 72, auto: ['vernevelaar'] } } },
    konijn: { naam: 'Konijn', p: 220, e: '🐰', k: '#d9c7aa', huis: 'konijnenhok',
      info: 'Eet vooral hooi en wat groente, wil elke dag geknuffeld worden en een schoon hok. Thuis huppelt hij door je kamer.',
      z: { e: { doe: 'Hooi en groente', emoji: '🥕', u: 24, auto: ['hooiautomaat'] }, s: { doe: 'Knuffelen', emoji: '💕', u: 36 }, w: { naam: 'Schoon hok', doe: 'Hok verschonen', emoji: '🧹', u: 48, huis: 1 } } },
    ijsdraak: { naam: 'IJsdraak', p: 1400, e: '🐲', k: '#8fdcff', zeld: 1 }, feniks: { naam: 'Feniks', p: 1400, e: '🔥', k: '#ff7a1a', zeld: 1 }
  };
  /** Evolutie: wat een huisdier er bij elk niveau bij krijgt (getekend in teken.js; zichtbaar in de kamer en als hij meeloopt). */
  const EVOLUTIE = [
    null,
    { n: 1, wat: 'Eenvoudig getekend' },
    { n: 2, wat: 'Een staart' },
    { n: 3, wat: 'Pootjes' },
    { n: 4, wat: 'Neusje en oortjes van binnen' },
    { n: 5, wat: 'Lichte buik en glans in de ogen' },
    { n: 6, wat: 'Eigen tekening (vlekken, strepen of schubben)' },
    { n: 7, wat: 'Een gouden halsbandje' },
    { n: 8, wat: 'Groter en scherper getekend' },
    { n: 9, wat: 'Glinsteringen om hem heen' },
    { n: 10, wat: 'Kroontje en gouden gloed' }
  ];
  /** Eigen groeipad per soort: wat hij op niveau 1 t/m 10 krijgt. Niveau 2 is voor iedereen een staart (de kikker: een zwemstaart als kikkervisje),
      niveau 8 maakt iedereen groter en niveau 10 geeft een kroontje en gouden gloed. Getekend in teken.js (SOORT). */
  const GROEI = {
    hond: ['Puppy', 'Kwispelstaart', 'Grote flaporen', 'Volwassen hond met een blauwe halsband', 'Bot in zijn bek', 'Vlekken in zijn vacht', 'Rode halsband met een gouden penning', 'Grote hond', 'Superheldencape', 'Kroontje en gouden gloed'],
    kat: ['Kitten', 'Lange krulstaart', 'Pootjes met witte sokjes', 'Snorharen en roze oortjes', 'Groene kattenogen', 'Tijgerstrepen', 'Halsband met een belletje', 'Groter, met pluimpjes op de oren', 'Negen levens: zwevende hartjes', 'Kroontje en gouden gloed'],
    kikker: ['Kikkervisje', 'Een staart om mee te zwemmen', 'Achterpootjes', 'Echte kikker: voorpootjes, staart weg', 'Grote bolle ogen', 'Stippen op zijn rug', 'Vangt vliegjes met zijn tong', 'Groter, zit op een waterlelieblad', 'Kikkerprins met cape', 'Kikkerkoning: kroontje en gouden gloed'],
    uil: ['Uilskuiken', 'Staartveren', 'Klauwtjes', 'Oorpluimen', 'Grote gele ogen', 'Veertekening', 'Leesbrilletje', 'Groter, met brede vleugels', 'Maantje dat met hem meevliegt', 'Kroontje en gouden gloed'],
    draakje: ['Jong draakje', 'Stekelstaart', 'Klauwtjes', 'Hoorntjes', 'Stekels op zijn rug', 'Schubben', 'Rookwolkjes uit zijn neus', 'Groter, met grote vleugels', 'Spuwt vuur', 'Kroontje en gouden gloed'],
    ijsdraak: ['Jonge ijsdraak', 'Stekelstaart met een ijspunt', 'Klauwtjes', 'IJshoorntjes', 'IJspegels op zijn rug', 'Sneeuwvlokschubben', 'IJzige adem', 'Groter, met kristallen vleugels', 'Sneeuwbui om hem heen', 'Kroontje en gouden gloed'],
    feniks: ['Feniksjong', 'Vlammenstaart', 'Klauwtjes', 'Vlammenkuif', 'Gouden snavel en glans in de ogen', 'Vuurveren', 'Vonken die opstijgen', 'Groter, met vlammende vleugels', 'Vuurring om hem heen', 'Kroontje en gouden gloed'],
    eenhoorn: ['Veulen met een hoorntje-in-wording', 'Regenboogstaart', 'Gouden hoefjes', 'Gouden hoorn', 'Regenboogmanen', 'Glitterstippen', 'Bloemenkransje', 'Groter, met een glanzende hoorn', 'Vleugeltjes', 'Kroontje en gouden gloed'],
    robotje: ['Robotje', 'Kabelstaart', 'Voetjes', 'Oogjes op zijn scherm', 'Grijparmpjes', 'Knipperlampjes op zijn buik', 'Schotelantenne', 'Groter, zweeft op raketvoetjes', 'Hologramring', 'Kroontje en gouden gloed'],
    slijmpje: ['Klein klodderje', 'Slijmstaartje', 'Groeit uit tot een flinke klodder', 'Oogjes', 'Glans', 'Bubbels in het slijm', 'Voelsprietjes', 'Groter, met een baby-slijmpje', 'Regenboogslijm', 'Kroontje en gouden gloed'],
    konijn: ['Jong konijntje', 'Pluimstaartje', 'Pootjes', 'Snorharen', 'Lichte buik en glans in de ogen', 'Vlek in zijn vacht', 'Wortel in zijn bek', 'Groter, met lange oren', 'Klavertje vier boven zijn kop', 'Kroontje en gouden gloed'],
    sterschildpad: ['Jong schildpadje', 'Staartje', 'Stevige pootjes met nageltjes', 'Blaadje sla in zijn bek', 'Gele vlekjes op zijn kop', 'Extra sterren op zijn schild', 'Mos en een bloemetje op zijn schild', 'Groter schild', 'Gouden rand om zijn schild', 'Kroontje en gouden gloed']
  };
  /** Wat dier i op niveau n krijgt (tekst), of '' buiten 1–10. */
  const evolutie = (i, n) => (n >= 1 && n <= 10 ? (GROEI[i] ? GROEI[i][n - 1] : EVOLUTIE[n].wat) : '');
  const CAT = {};
  for (const [id, x] of Object.entries(M)) CAT[id] = Object.assign({ id, soort: 'm', f: [1, 1] }, x);
  for (const [id, x] of Object.entries(A)) CAT[id] = Object.assign({ id, soort: 'a' }, x);
  for (const [id, x] of Object.entries(D)) CAT[id] = Object.assign({ id, soort: 'd' }, x);
  const SOORT = { m: 'Meubels', a: 'Avatar-spullen', d: 'Huisdieren' };
  /** In de winkel (niet: zeldzaam, alleen-feest of vaste dingen van de zalen). */
  const TE_KOOP = i => CAT[i] && !CAT[i].zeld && !CAT[i].feest && !CAT[i].vast;
  const ZELD = Object.keys(CAT).filter(k => CAT[k].zeld);
  const ZELD_VOORRAAD = 5;

  // ------------------------------------------------------------------ zalen
  // Plattegrond: '.' vloer, ' ' niets; hoofdletters zijn deuren (H = terug naar de Grote Hal).
  // L = lift (kies een verdieping). Speelzaal en Toren bereik je alleen met de lift. R = deur naar iemands kamer (Gastenvleugel).
  const DEUR = { T: 'troon', U: 'tuin', V: 'taverne', K: 'kerker', A: 'arcade', G: 'vleugel', H: 'hal', L: 'lift', R: 'kamer' };
  /** Bordje boven een deur: icoon + waar hij heen gaat. */
  const BORD = { T: '👑 Troonzaal', U: '🌳 Tuin', V: '🍺 Taverne', K: '⛓️ Kerker', A: '🕹️ Arcadehal', G: '🚪 Gastenvleugel', H: '🏰 Grote Hal', L: '🛗 Lift' };
  const ZALEN = {
    hal: {
      naam: 'Grote Hal', vloer: 'steen', muur: '#5a4a6a', kaart: ['..T..L...V.G', '............', '............', 'U...........', '............', '............', '............', 'K...........', '............', '............'],
      vast: [['tapijt', 5, 4], ['tapijt', 5, 6], ['banier', 1, 0], ['banier', 4, 0], ['banier', 8, 0], ['kandelaar', 0, 1], ['kandelaar', 1, 9], ['standbeeld', 11, 9], ['plant', 11, 3], ['plant', 0, 9], ['harnas', 6, 0], ['harnas', 11, 6], ['weetjesbord', 3, 0, { actie: 'weetje' }], ['weerman', 8, 7, { actie: 'weer' }]],
      start: [6, 8]
    },
    troon: {
      naam: 'Troonzaal', vloer: 'marmer', muur: '#6a2430', kaart: ['..........', '..........', 'L.........', '..........', 'H.........', '..........', '..........', '..........'],
      vast: [['goudtroon', 4, 0], ['tapijt', 4, 2], ['tapijt', 4, 4], ['tapijt', 4, 6], ['banier', 2, 0], ['banier', 7, 0], ['harnas', 1, 0], ['harnas', 8, 0], ['kandelaar', 9, 3], ['kandelaar', 9, 6], ['standbeeld', 0, 7]],
      start: [1, 4]
    },
    tuin: {
      naam: 'Kasteeltuin', vloer: 'gras', muur: '#4b6b3a', kaart: ['............', '............', '............', '............', '............', 'H...........', '............', '............', '............', '............'],
      vast: [['fontein', 5, 4], ['boom', 0, 0], ['boom', 11, 0], ['boom', 11, 9], ['boom', 0, 9], ['bloembak', 4, 0], ['bloembak', 7, 0], ['plant', 3, 3], ['plant', 8, 7], ['schaaktafel', 9, 4, { spel: 'bke', tafel: 'tuin-bke' }], ['kruk', 9, 3], ['kruk', 9, 5], ['rad', 2, 0, { actie: 'rad' }]],
      start: [1, 5]
    },
    taverne: {
      naam: 'Taverne De Gouden Dosis', vloer: 'hout', muur: '#6b4a2e', kaart: ['..........', '..........', '..........', 'H.........', '..........', '..........', '..........', '..........'],
      vast: [['toog', 3, 0], ['vat', 1, 0], ['vat', 6, 0], ['vat', 7, 0], ['haard', 9, 3], ['tafel', 3, 4], ['kruk', 2, 4], ['kruk', 4, 4], ['tafel', 6, 6, { spel: 'vier', tafel: 'taverne-vier' }], ['kruk', 5, 6], ['kruk', 7, 6], ['jukebox', 9, 7], ['kandelaar', 0, 7], ['kroonschuiver', 8, 0, { actie: 'schuiver' }]],
      start: [1, 3]
    },
    kerker: {
      naam: 'Kerker', vloer: 'kerker', muur: '#2f2c38', kaart: ['..A......', '.........', 'H........', '.........', '.........', '.........', '.........', '.........'],
      vast: [['kist', 8, 7, { actie: 'schat' }], ['vat', 0, 7], ['vat', 1, 7], ['kandelaar', 4, 0], ['kandelaar', 8, 2], ['harnas', 8, 0], ['tafel', 4, 4, { spel: 'vier', tafel: 'kerker-vier' }], ['kruk', 3, 4], ['kruk', 5, 4]],
      start: [1, 2]
    },
    // kelder, achter de Kerker: een kast per spel uit de Retrokelder en het bord met de Kelderrecords (deur K = terug naar de Kerker)
    arcade: {
      naam: 'Arcadehal', vloer: 'tegel', muur: '#241a44', kaart: ['..........', '..........', '..........', '..........', 'K.........', '..........', '..........', '..........'],
      vast: [...ARCADE.map(([id], n) => ['ak' + id, n + 1, 0, { actie: 'arcade', spel: id }]), ['rangbord', 9, 3, { actie: 'arcrang' }], ['lamp', 0, 0], ['lamp', 9, 0], ['zitzak', 3, 6], ['zitzak', 6, 6], ['plant', 9, 7], ['plant', 0, 7]],
      start: [1, 4]
    },
    // 1e verdieping: aan elke tafel wacht je op een tegenstander; is de tafel vol, dan begint het spel via internet
    speelzaal: {
      naam: 'Speelzaal', vloer: 'tegel', muur: '#2f4a5a', kaart: ['............', '............', '............', '............', 'L...........', '............', '............', '............', '............', '............'],
      vast: [['schaaktafel', 3, 2, { lobby: 'schaken' }], ['kruk', 2, 2], ['kruk', 4, 2], ['tafel', 7, 2, { lobby: 'dammen' }], ['kruk', 6, 2], ['kruk', 8, 2], ['tafel', 3, 6, { lobby: 'woordbord' }], ['kruk', 2, 6], ['kruk', 4, 6],
        ['tafel', 7, 6, { lobby: 'zeeslag' }], ['kruk', 6, 6], ['kruk', 8, 6], ['tafel', 10, 4, { lobby: 'halma' }], ['kruk', 10, 3], ['kruk', 10, 5], ['tafel', 5, 9, { lobby: 'slagveld' }], ['kruk', 4, 9], ['kruk', 6, 9],
        ['arcade', 11, 0], ['arcade', 10, 0], ['lamp', 0, 0], ['lamp', 0, 9], ['banier', 5, 0], ['plant', 11, 9], ['zitzak', 9, 9], ['zitzak', 1, 8]],
      start: [1, 4]
    },
    // 2e verdieping: een vierkante gang met een deur naar ieders kamer (de deuren R vult zaal() met opts.kamers)
    vleugel: {
      naam: 'Gastenvleugel', vloer: 'hout', muur: '#5a3a4a', kaart: ['............', '............', '............', '............', '............', '............', '............', '............', '............', 'L...........', '............', 'H...........'],
      vast: [['tapijt', 4, 4], ['tapijt', 6, 4], ['tapijt', 4, 6], ['tapijt', 6, 6], ['standbeeld', 8, 8], ['plant', 11, 6], ['kandelaar', 11, 10], ['bank', 4, 11], ['kamerbord', 11, 3, { actie: 'kamers' }], ['zitzak', 9, 2], ['plant', 2, 2]],
      start: [2, 11], deuren: [[1, 0], [3, 0], [5, 0], [7, 0], [9, 0], [11, 0], [0, 1], [0, 3], [0, 5], [0, 7]]
    },
    // bovenin: uitzicht, het erebord met de ranglijsten en de prijzenkast met je badges
    toren: {
      naam: 'Toren', vloer: 'steen', muur: '#4a4a5c', kaart: ['  ....  ', ' ...... ', '........', 'L.......', '........', '........', ' ...... ', '  ....  '],
      vast: [['rangbord', 3, 0, { actie: 'rang' }], ['badgekast', 5, 1, { actie: 'badges' }], ['telescoop', 6, 5, { actie: 'uitzicht' }], ['banier', 1, 2], ['kandelaar', 2, 7], ['zitzak', 5, 6]],
      start: [1, 3]
    }
  };
  /** Verdiepingen voor de lift (hoog eerst). */
  const VERDIEPING = [
    { n: 3, naam: 'Toren', zalen: ['toren'] },
    { n: 2, naam: '2e verdieping', zalen: ['troon', 'vleugel'] },
    { n: 1, naam: '1e verdieping', zalen: ['speelzaal'] },
    { n: 0, naam: 'Begane grond', zalen: ['hal', 'taverne', 'tuin'] },
    { n: -1, naam: 'Kelder', zalen: ['kerker', 'arcade'] }
  ];
  const verdiepingVan = id => { id = String(id || ''); if (id.startsWith('k-')) return 2; const v = VERDIEPING.find(v => v.zalen.includes(id)); return v ? v.n : 0; };

  // ------------------------------------------------------------------ thema van de week (zelfde als Wist je dat?)
  // Week 1 begint op maandag 30 november 2026; elke week het volgende thema (de volgorde staat in wistjedat/weetjes.js,
  // een test bewaakt dat ze gelijk is). Per thema: kleur en spullen die in de gedeelde zalen komen te staan.
  const THEMA_START = '2026-11-30';
  const THEMA = [
    { id: 'koningen', k: '#e8c26a', d: ['kroonsokkel', 'wapenschild'] }, { id: 'feest', k: '#ff8fb1', d: ['taart', 'cadeaus'] },
    { id: 'geld', k: '#7fd08e', d: ['geldstapel', 'koersbord'] }, { id: 'ongeluk', k: '#ffd25e', d: ['gloeilamp', 'labtafel'] },
    { id: 'nederland', k: '#ff9a3c', d: ['tulpen', 'molen'] }, { id: 'oudheid', k: '#c9a26b', d: ['zuil', 'piramide'] },
    { id: 'sport', k: '#5b9bff', d: ['judomat', 'podium'] }, { id: 'reizen', k: '#5eead4', d: ['globe', 'roer'] },
    { id: 'wetenschap', k: '#9d8cff', d: ['raket', 'telescoop'] }, { id: 'vreemd', k: '#ff6b5b', d: ['ufo', 'paddenstoel'] },
    { id: 'eten', k: '#f4b400', d: ['kaasstapel', 'fruitmand'] }, { id: 'woorden', k: '#c58cff', d: ['lessenaar', 'perkament'] }
  ];
  for (const t of THEMA) CAT['vaan' + t.id] = { id: 'vaan' + t.id, soort: 'm', f: [1, 1], naam: 'Themavaan', vast: 1, v: [['b', .47, .47, 0, .06, .06, 1.7, K.hout2], ['b', .2, .5, .7, .6, .03, .9, t.k], ['b', .3, .52, 1.0, .4, .01, .3, '#ffffff'], ['o', .5, .54, 1.7, .08, K.goud]] };
  /** Thema van de week op een datum ('2026-12-09' of Date). */
  function themaVanDatum(d) {
    const s = typeof d === 'string' ? d : datum(d);
    const dag = x => { const [j, m, dd] = x.split('-').map(Number); return Math.round(Date.UTC(j, m - 1, dd) / 864e5); };
    const w = Math.floor(Math.max(0, dag(s) - dag(THEMA_START)) / 7);
    return THEMA[w % THEMA.length];
  }
  // Waar de themaspullen staan (per gedeelde zaal): [x, y] voor spul 1, spul 2 en de vaan.
  const THEMA_PLEK = {
    hal: [[9, 2], [2, 7], [7, 0]], troon: [[1, 6], [8, 2], [5, 0]], tuin: [[2, 2], [9, 8], [6, 0]], taverne: [[1, 6], [7, 3], [9, 0]],
    kerker: [[6, 1], [2, 5], [6, 0]], arcade: [[1, 5], [7, 5], [5, 2]], speelzaal: [[1, 1], [10, 7], [8, 0]], toren: [[6, 2], [2, 4], [4, 0]], vleugel: [[2, 9], [9, 10], [11, 8]]
  };
  // de deur van een kamer (G) gaat terug naar de Gastenvleugel
  const KAMER_KAART = ['.........', '.........', '.........', '.........', 'G........', '.........', '.........', '.........', '.........'];
  const KAMER_VLOER = ['hout', 'steen', 'marmer', 'gras', 'tegel', 'tapijt', 'kerker', 'ijs'];
  const KAMER_MUUR = ['#6b4a2e', '#5a4a6a', '#6a2430', '#2f5a6a', '#4b6b3a', '#3a3a48', '#b0708a', '#d0b070'];
  const zaalId = s => /^(hal|troon|tuin|taverne|kerker|arcade|speelzaal|toren|vleugel|k-[a-z0-9]{16})$/.test(String(s || '')) ? String(s) : null;

  /** Zaal als object: { id, naam, w, h, cel(x,y) → '.'|' '|deurletter, meubels: [{i, x, y, r, slot, extra}] }.
      opts: { thema (id van het weekthema: aankleding in de gedeelde zalen), feest (feestavond: discobal in de troonzaal),
              kamers (Gastenvleugel: [{ p: speler, t: tekst op het bordje }], in volgorde van de deuren) }.
      Extra: deurNaar(x, y) → speler van die kamerdeur; bord(x, y) → tekst op het bordje boven een deur. */
  function zaal(id, kamer, opts) {
    opts = opts || {};
    id = zaalId(id) || 'hal';
    let def, meubels = [];
    if (id.startsWith('k-')) {
      kamer = kamer || {};
      const vi = Math.abs(+kamer.v | 0) % KAMER_VLOER.length, mi = Math.abs(+kamer.mu | 0) % KAMER_MUUR.length;
      def = { naam: kamerNaam(kamer), vloer: KAMER_VLOER[vi], muur: KAMER_MUUR[mi], kaart: KAMER_KAART, start: [1, 4] };
      meubels = leesMeubels(kamer.m);
    } else {
      def = ZALEN[id];
      meubels = def.vast.map((v, n) => ({ i: v[0], x: v[1], y: v[2], r: 0, slot: 'v' + n, extra: v[3] || null }));
      const th = opts.thema && THEMA.find(t => t.id === opts.thema), plek = THEMA_PLEK[id];
      if (th && plek) [th.d[0], th.d[1], 'vaan' + th.id].forEach((i, n) => { if (plek[n]) meubels.push({ i, x: plek[n][0], y: plek[n][1], r: 0, slot: 't' + n, extra: { thema: th.id } }); });
      if (opts.feest && id === 'troon') meubels.push({ i: 'discobal', x: 4, y: 4, r: 0, slot: 'f0', extra: { feest: 1 } });
    }
    let kaart = def.kaart;
    const kamerDeur = {}, kamerBord = {};
    if (def.deuren) {
      kaart = kaart.map(r => r.split(''));
      (opts.kamers || []).filter(k => k && /^[a-z0-9]{16}$/.test(k.p)).slice(0, def.deuren.length).forEach((k, n) => {
        const [x, y] = def.deuren[n]; kaart[y][x] = 'R'; kamerDeur[x + ',' + y] = k.p; kamerBord[x + ',' + y] = schoon(k.t, 16) || '🚪 Kamer';
      });
      kaart = kaart.map(r => r.join(''));
    }
    const h = kaart.length, w = kaart[0].length;
    const cel = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? kaart[y][x] : ' ');
    const terug = id.startsWith('k-') ? '🚪 Gastenvleugel' : null;
    const bord = (x, y) => { const c = cel(x, y); if (c === 'R') return kamerBord[x + ',' + y] || ''; if (c === 'G' && terug) return terug; return BORD[c] || ''; };
    const deurNaar = (x, y) => kamerDeur[x + ',' + y] || null;
    return { id, naam: def.naam, vloer: def.vloer, muur: def.muur, w, h, cel, meubels, start: def.start.slice(), eigen: id.startsWith('k-') ? id.slice(2) : null, bord, deurNaar, deurVan: p => { const k = Object.keys(kamerDeur).find(k => kamerDeur[k] === p); return k ? k.split(',').map(Number) : null; } };
  }
  const kamerNaam = k => (k && typeof k.n === 'string' && k.n.trim() ? schoon(k.n, 30) : 'Kamer');

  /** Meubels uit de database: m = { slot: "item,x,y,r" }. Onbekende of rare regels vallen weg. */
  function leesMeubels(m) {
    const uit = [];
    if (!m || typeof m !== 'object') return uit;
    for (const [slot, s] of Object.entries(m)) {
      if (!/^[a-z0-9]{1,8}$/.test(slot) || typeof s !== 'string') continue;
      const [i, x, y, r] = s.split(',');
      if (!CAT[i] || CAT[i].soort !== 'm') continue;
      const X = +x, Y = +y;
      if (!Number.isInteger(X) || !Number.isInteger(Y) || X < 0 || Y < 0 || X > 30 || Y > 30) continue;
      uit.push({ i, x: X, y: Y, r: +r === 1 ? 1 : 0, slot });
    }
    return uit.sort((a, b) => a.slot < b.slot ? -1 : 1);
  }
  const meubelCode = m => [m.i, m.x, m.y, m.r ? 1 : 0].join(',');
  /** Voetafdruk van een meubel (gedraaid = breed en diep omgewisseld). */
  const maat = m => { const f = (CAT[m.i] && CAT[m.i].f) || [1, 1]; return m.r ? [f[1], f[0]] : [f[0], f[1]]; };
  function tegelsVan(m) { const [w, d] = maat(m), t = []; for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < d; dy++) t.push([m.x + dx, m.y + dy]); return t; }

  /** Raster: 0 = vrij, 1 = bezet/geen vloer, 2 = zitplek, 3 = deur. */
  function raster(z) {
    const g = [];
    for (let y = 0; y < z.h; y++) { g.push([]); for (let x = 0; x < z.w; x++) { const c = z.cel(x, y); g[y].push(c === ' ' ? 1 : c === '.' ? 0 : 3); } }
    for (const m of z.meubels) {
      const c = CAT[m.i];
      if (!c || c.plat) continue;
      for (const [x, y] of tegelsVan(m)) if (g[y] && g[y][x] !== undefined && g[y][x] !== 3) g[y][x] = c.zit ? 2 : 1;
    }
    return g;
  }
  /** Mag dit meubel hier staan (binnen de vloer, niet op een deur of een ander meubel; tapijt mag onder dingen)? */
  function pastHier(z, m, zonderSlot) {
    const c = CAT[m.i];
    if (!c || c.soort !== 'm') return false;
    const bezet = {};
    for (const o of z.meubels) {
      if (o.slot === zonderSlot) continue;
      const oc = CAT[o.i];
      if (!oc || (!!oc.plat) !== (!!c.plat)) continue;   // tapijt en meubels zitten elkaar niet in de weg
      for (const [x, y] of tegelsVan(o)) bezet[x + ',' + y] = 1;
    }
    return tegelsVan(m).every(([x, y]) => z.cel(x, y) === '.' && !bezet[x + ',' + y]);
  }
  /** Eerste vrije plek voor een nieuw meubel, het liefst dicht bij (x, y). */
  function vrijePlek(z, i, x, y) {
    const opties = [];
    for (let yy = 0; yy < z.h; yy++) for (let xx = 0; xx < z.w; xx++) opties.push([xx, yy, Math.abs(xx - x) + Math.abs(yy - y)]);
    opties.sort((a, b) => a[2] - b[2]);
    for (const [xx, yy] of opties) for (const r of [0, 1]) if (pastHier(z, { i, x: xx, y: yy, r })) return { x: xx, y: yy, r };
    return null;
  }

  // ------------------------------------------------------------------ looppad (A*, ook schuin, niet langs hoeken snijden)
  function pad(g, van, naar) {
    const H = g.length, W = H ? g[0].length : 0;
    const ok = (x, y) => y >= 0 && y < H && x >= 0 && x < W && g[y][x] !== 1;
    const [sx, sy] = van, [tx, ty] = naar;
    if (!ok(tx, ty)) return null;
    if (sx === tx && sy === ty) return [];
    const k = (x, y) => y * W + x;
    const open = [[sx, sy]], g0 = { [k(sx, sy)]: 0 }, vorige = {}, f = { [k(sx, sy)]: 0 };
    const hh = (x, y) => Math.max(Math.abs(x - tx), Math.abs(y - ty)) + .4 * Math.min(Math.abs(x - tx), Math.abs(y - ty));
    const dicht = new Set();
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (f[k(...open[i])] < f[k(...open[bi])]) bi = i;
      const [x, y] = open.splice(bi, 1)[0];
      if (x === tx && y === ty) {
        const uit = []; let c = k(x, y);
        while (c !== k(sx, sy)) { uit.unshift([c % W, Math.floor(c / W)]); c = vorige[c]; }
        return uit;
      }
      dicht.add(k(x, y));
      // tussenstappen: alleen naar zitplekken en deuren als het het doel is
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!ok(nx, ny) || dicht.has(k(nx, ny))) continue;
        if ((g[ny][nx] === 2 || g[ny][nx] === 3) && !(nx === tx && ny === ty)) continue;
        if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy) || g[y][x + dx] === 2 || g[y + dy][x] === 2)) continue;
        const ng = g0[k(x, y)] + (dx && dy ? 1.414 : 1);
        if (g0[k(nx, ny)] === undefined || ng < g0[k(nx, ny)]) {
          g0[k(nx, ny)] = ng; f[k(nx, ny)] = ng + hh(nx, ny); vorige[k(nx, ny)] = k(x, y);
          if (!open.some(([a, b]) => a === nx && b === ny)) open.push([nx, ny]);
        }
      }
    }
    return null;
  }

  // ------------------------------------------------------------------ schuin van boven
  const TW = 64, TH = 32, HZ = 40;
  /** Tegel (x, y) met hoogte z → beeldpunt (midden van de tegel bij z = 0). */
  const naarScherm = (x, y, z) => [(x - y) * TW / 2, (x + y) * TH / 2 - (z || 0) * HZ];
  /** Beeldpunt → tegel (afgerond). */
  function vanScherm(px, py) {
    const a = px / (TW / 2), b = py / (TH / 2);
    return [Math.floor((a + b) / 2 + .5), Math.floor((b - a) / 2 + .5)];
  }

  // ------------------------------------------------------------------ datums en kleine hulpjes
  const pad2 = n => String(n).padStart(2, '0');
  const datum = d => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  /** ISO-weeknummer als "2026-w49": de zeldzame spullen wisselen op maandag. */
  function week(d) {
    d = d ? new Date(d) : new Date();
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dag = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dag);
    const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-w' + pad2(Math.ceil(((t - j) / 864e5 + 1) / 7));
  }
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  /** De twee zeldzame spullen van deze week (vast per week, voor iedereen hetzelfde). */
  function zeldzaam(wk) {
    wk = wk || week();
    const n = ZELD.length, a = hash(wk) % n;
    let b = hash(wk + '!') % (n - 1); if (b >= a) b++;
    return [ZELD[a], ZELD[b]];
  }
  /** Buit uit de schatkist in de kerker: elke dag één keer, 10–40 punten, vast per speler per dag. */
  const schatBuit = (pid, d) => 10 + hash(pid + '/' + d) % 31;
  /** Rad van fortuin in de Kasteeltuin: elke dag één keer, vast per speler per dag (gemiddeld ±25, zoals de schatkist). */
  const RAD = [5, 10, 40, 15, 20, 10, 75, 25];
  const radVak = (pid, d) => hash('rad/' + pid + '/' + d) % RAD.length;
  const radBuit = (pid, d) => RAD[radVak(pid, d)];
  const nieuwId = (lengte) => { const c = (root.crypto || globalThis.crypto), a = new Uint8Array(lengte || 12); if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; }); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); };
  /** Berichtsleutel die op tijd sorteert. */
  const berichtId = (t) => Math.floor(t || Date.now()).toString(36).padStart(9, '0') + nieuwId(5);

  // ------------------------------------------------------------------ chat
  const SCHELD = ['kanker', 'kk', 'tering', 'tyfus', 'klootzak', 'kut', 'hoer', 'fuck', 'neuk', 'lul', 'eikel', 'mongool', 'debiel', 'kankerlijer', 'godverdomme', 'shit', 'bitch', 'slet'];
  const scheldRe = new RegExp('\\b(' + SCHELD.join('|') + ')\\w*', 'gi');
  function schoon(t, max) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 120); }
  const chatSchoon = t => schoon(t, 120).replace(scheldRe, w => w[0] + '*'.repeat(Math.max(2, w.length - 1)));

  // ------------------------------------------------------------------ punten
  const WELKOM = 250;
  const PLEK = { 1: 50, 2: 25, 3: 10 };
  const POTJE = 10, POTJES_PER_DAG = 5;
  /** Potjes tegen de computer (speler/potje.js, /kas/pc): per dag +1 voor de eerste 5 gespeelde potjes en +3 voor de
      eerste 10 gewonnen (moeilijkste niveau ×2). Zelfde getallen als W2Potje.PC (een test bewaakt dat). */
  const PC = { gespeeld: 1, gespeeldPerDag: 5, winst: 3, winstPerDag: 10, moeilijk: 2 };
  /** Langste winstreeks tegen de computer van een speler, over alle spellen: { best, spel }. Verlies, gelijk of opgeven breekt hem. */
  function pcReeks(pid, alles) {
    const per = {};
    for (const v of Object.values(((alles && alles.pc) || {})[pid] || {})) if (v && /^[a-z]{3,16}$/.test(v.s || '') && /^[wvgo]$/.test(v.u)) (per[v.s] = per[v.s] || []).push(v);
    let best = 0, spel = '';
    for (const [s, l] of Object.entries(per)) {
      let nu = 0;
      for (const x of l.sort((a, b) => (+a.t || 0) - (+b.t || 0))) { if (x.u === 'w') { nu++; if (nu > best) { best = nu; spel = s; } } else nu = 0; }
    }
    return { best, spel };
  }
  function pcPunten(pid, alles) {
    const perDag = {};
    for (const v of Object.values(((alles && alles.pc) || {})[pid] || {})) {
      if (v && typeof v.d === 'string' && /^20\d\d-\d\d-\d\d$/.test(v.d) && /^[wvgo]$/.test(v.u)) (perDag[v.d] = perDag[v.d] || []).push(v);
    }
    let p = 0;
    for (const l of Object.values(perDag)) {
      l.sort((a, b) => (+a.t || 0) - (+b.t || 0));
      let w = 0;
      l.forEach((x, i) => {
        if (i < PC.gespeeldPerDag) p += PC.gespeeld;
        if (x.u === 'w' && w < PC.winstPerDag) { w++; p += PC.winst * (x.m === 1 ? PC.moeilijk : 1); }
      });
    }
    return p;
  }
  /** Punten uit de dagelijkse challenges: per uitslag score/10, plus 50/25/10 voor plek 1/2/3 (vanaf 2 deelnemers).
      h = { spel: { datum: { pid: { s, t } } } } (zoals /h in de database). Geeft { pid: { punten, dagen, winst } }. */
  function challengePunten(h) {
    const uit = {};
    for (const spel of Object.keys(h || {})) {
      for (const [d, dag] of Object.entries(h[spel] || {})) {
        if (!dag || typeof dag !== 'object') continue;
        const lijst = Object.entries(dag).filter(([pid, v]) => /^[a-z0-9]{16}$/.test(pid) && v && typeof v.s === 'number')
          .map(([pid, v]) => ({ pid, s: Math.max(0, Math.min(1000, v.s)), t: +v.t || 0 })).sort((a, b) => b.s - a.s || a.t - b.t);
        let plek = 0, vorige = null;
        lijst.forEach((m, i) => {
          if (m.s !== vorige) { plek = i + 1; vorige = m.s; }
          const p = uit[m.pid] || (uit[m.pid] = { punten: 0, dagen: 0, winst: 0 });
          p.punten += Math.floor(m.s / 10) + (lijst.length >= 2 && m.s > 0 ? (PLEK[plek] || 0) : 0);
          p.dagen++;
          if (plek === 1 && lijst.length >= 2 && m.s > 0) p.winst++;
          void d;
        });
      }
    }
    return uit;
  }
  /** Verdiende punten van één speler: welkom + challenges + schatkist + gewonnen potjes (max 5 per dag). */
  function verdiend(pid, alles) {
    alles = alles || {};
    const ch = (alles.challenges || {})[pid];
    let p = WELKOM + (ch ? ch.punten : 0);
    for (const [d, v] of Object.entries((alles.schat || {})[pid] || {})) if (v && /^20\d\d-\d\d-\d\d$/.test(d)) p += schatBuit(pid, d);
    for (const [d, v] of Object.entries((alles.rad || {})[pid] || {})) if (v && /^20\d\d-\d\d-\d\d$/.test(d)) p += radBuit(pid, d);
    // gewonnen potjes: de eerste 5 per dag tellen; op de feestavond dubbel
    const perDag = {};
    for (const v of Object.values((alles.potje || {})[pid] || {})) if (v && typeof v.d === 'string') (perDag[v.d] = perDag[v.d] || []).push(+v.t || 0);
    for (const l of Object.values(perDag)) l.sort((a, b) => a - b).slice(0, POTJES_PER_DAG).forEach(t => { p += POTJE * (t && feestNu(t) ? 2 : 1); });
    // zelf je huisdier verzorgd: +5 per dag
    for (const [d, wie] of Object.entries((alles.zorg || {})[pid] || {})) if (/^20\d\d-\d\d-\d\d$/.test(d) && wie && wie[pid]) p += ZORG_BONUS;
    // de rest van de app gebruiken (film beoordelen, rekening vereffenen …): vaste punten per actie, geen maximum
    p += doePunten(pid, alles);
    // potjes tegen de computer (max per dag)
    p += pcPunten(pid, alles);
    return p;
  }
  /** Punten per actie buiten de spellen (/kas/doe/<speler>/<id> = { a, t }). Elke actie telt één keer (de id hoort
      bij dat ene ding: dezelfde film twee keer beoordelen geeft niets extra). */
  const DOE = {
    film: { p: 5, naam: 'Film of serie beoordeeld' }, boek: { p: 5, naam: 'Boek beoordeeld' },
    vereffen: { p: 10, naam: 'Rekening vereffend' }, kosten: { p: 2, naam: 'Uitgave in Kosten delen' },
    weekmenu: { p: 10, naam: 'Weekmenu gepland' }, voorraad: { p: 2, naam: 'Voorraad bijgewerkt' },
    bier: { p: 5, naam: 'Bierkeuze-feedback' }, training: { p: 10, naam: 'Training gelogd' }, run: { p: 10, naam: 'Hardloopronde' },
    taak: { p: 2, naam: 'Taak afgevinkt' }, recept: { p: 3, naam: 'Recept toegevoegd' }, wijn: { p: 5, naam: 'Wijn beoordeeld' }, drank: { p: 5, naam: 'Drank beoordeeld' },
    kroon: { p: 1, naam: 'Kroon uit de Kroonschuiver' }, medaille: { p: 1, naam: 'Medaille behaald (Fitness of Bolwerk)' },
    arcade: { p: 5, naam: 'Eigen record in de Retrokelder' }, arcadetop: { p: 15, naam: 'Kelderrecord verbroken (Retrokelder)' }
  };
  /** Wat bezoekers op je tv (Filmscore) of in je boekenkast (Boekenscore) zien: alleen favorieten (met jouw score) en
      de kijk-/leeslijst, nooit wat je verder gezien of gelezen hebt. lijst = de lijst uit Filmscore/Boekenscore.
      Geeft tekst (JSON) voor /kas/media, of '' als er niets te laten zien is. */
  function mediaTekst(lijst, soort) {
    const wil = soort === 'kast' ? 'lees' : 'kijk';
    const kort = (s, n) => schoon(s, n);
    const sub = x => soort === 'kast' ? [x.auteur, x.jaar].filter(Boolean).join(' · ') : [x.jaar, x.soort === 'series' ? 'serie' : ''].filter(Boolean).join(' · ');
    const L = Array.isArray(lijst) ? lijst.filter(x => x && x.titel) : [];
    const f = L.filter(x => x.fav).sort((a, b) => (b.mijn || 0) - (a.mijn || 0)).slice(0, 15).map(x => [kort(x.titel, 60), kort(sub(x), 50), Math.max(0, Math.min(10, x.mijn | 0))]);
    const k = L.filter(x => x.status === wil && !x.fav).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 15).map(x => [kort(x.titel, 60), kort(sub(x), 50)]);
    if (!f.length && !k.length) return '';
    return JSON.stringify({ f, k }).slice(0, 6000);
  }
  /** Terug van tekst naar { f: [[titel, sub, score]], k: [[titel, sub]] } (wat een ander erin zette: voorzichtig lezen). */
  function mediaLees(l) {
    let o = null;
    try { o = JSON.parse(String(l || '')); } catch (e) { o = null; }
    const rij = (r, n) => Array.isArray(r) ? [schoon(r[0], 60), schoon(r[1], 50)].concat(n ? [Math.max(0, Math.min(10, +r[2] | 0))] : []) : null;
    return { f: (o && Array.isArray(o.f) ? o.f : []).slice(0, 15).map(r => rij(r, true)).filter(r => r && r[0]), k: (o && Array.isArray(o.k) ? o.k : []).slice(0, 15).map(r => rij(r)).filter(r => r && r[0]) };
  }
  /** Wat bezoekers op je halterbank zien: per oefening het zwaarste gewicht dat je echt tilde (uit Fitness, alleen
      volledige ROM) met het aantal herhalingen op dat gewicht. oef = records(...).huidig.oef uit Fitness ({ naam, kg, reps }).
      Geeft tekst (JSON) voor /kas/media/<jij>/bank, of '' als er niets is. */
  function bankTekst(oef) {
    const r1 = n => Math.round(n * 10) / 10;
    const rijen = Object.values(oef || {}).filter(o => o && o.naam && +o.kg > 0)
      .map(o => { const kg = r1(+o.kg); const n = Math.max(0, Math.floor(+((o.reps || {})[kg]) || 0)); return [schoon(o.naam, 40), kg, n]; })
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 20);
    return rijen.length ? JSON.stringify({ r: rijen }).slice(0, 6000) : '';
  }
  /** Terug van tekst naar [[oefening, kg, herhalingen]] (wat een ander erin zette: voorzichtig lezen). */
  function bankLees(l) {
    let o = null;
    try { o = JSON.parse(String(l || '')); } catch (e) { o = null; }
    return (o && Array.isArray(o.r) ? o.r : []).slice(0, 20).filter(Array.isArray)
      .map(r => [schoon(r[0], 40), Math.max(0, Math.min(2000, Math.round((+r[1] || 0) * 10) / 10)), Math.max(0, Math.min(999, Math.floor(+r[2] || 0)))])
      .filter(r => r[0] && r[1] > 0);
  }
  /** Chess.com-gebruikersnaam (3–25 letters, cijfers, _ of -), of '' als hij niet klopt. Haalt een plakte link ook uit elkaar. */
  function ccNaam(s) {
    const m = /chess\.com\/(?:member|play)\/([A-Za-z0-9_-]+)/i.exec(String(s || ''));
    const u = (m ? m[1] : String(s || '')).trim().replace(/^@/, '');
    return /^[A-Za-z0-9_-]{3,25}$/.test(u) ? u : '';
  }
  const ccLinks = u => ({ uitdagen: 'https://www.chess.com/play/' + encodeURIComponent(u), profiel: 'https://www.chess.com/member/' + encodeURIComponent(u), api: 'https://api.chess.com/pub/player/' + encodeURIComponent(u.toLowerCase()) });
  /** Ratings uit /stats van Chess.com: [{ soort, rating }] (alleen wat er is). */
  function ccRatings(st) {
    const uit = [];
    for (const [k, naam] of [['chess_rapid', 'Rapid'], ['chess_blitz', 'Blitz'], ['chess_bullet', 'Bullet'], ['chess_daily', 'Daily']]) {
      const r = st && st[k] && st[k].last && st[k].last.rating;
      if (Number.isFinite(r)) uit.push({ soort: naam, rating: r });
    }
    return uit;
  }
  /** Fitnessmedailles van een speler, nieuwste eerst: [{ m, t }] (m = id van de medaille; ouder zonder m: m = ''). */
  const BW_MED = /^bw(20|1[0-9]|[1-9])[mnzl]$/;   // 20 kaarten sinds 19 dec 2026   // medailles uit Bolwerk (bw<kaart><moeilijkheid>) staan ook als 'medaille' in /kas/doe
  function fitMedailles(pid, alles) {
    return Object.values(((alles && alles.doe) || {})[pid] || {}).filter(v => v && v.a === 'medaille' && !BW_MED.test(v.m || ''))
      .map(v => ({ m: typeof v.m === 'string' && /^[a-z0-9]{2,20}$/.test(v.m) ? v.m : '', t: +v.t || 0 })).sort((a, b) => b.t - a.t);
  }
  /** Bolwerk-medailles van een speler: { 'kaart-moeilijkheid': tijd } (kaart vanaf 0, zoals in bolwerk/engine.js). */
  function bwMedailles(pid, alles) {
    const uit = {};
    for (const v of Object.values(((alles && alles.doe) || {})[pid] || {})) {
      const m = v && v.a === 'medaille' && BW_MED.exec(v.m || '') && /^bw(\d+)([mnzl])$/.exec(v.m);
      if (m) uit[(+m[1] - 1) + '-' + m[2]] = +v.t || 1;
    }
    return uit;
  }
  /** Punten van één actie: een bekende soort, of een neutrale privé-actie p<punten> (alleen de waarden die bestaan). */
  const PRIVE_P = new Set([1, 2, 3, 5, 10, 15]);
  function doeWaarde(a) {
    if (Object.prototype.hasOwnProperty.call(DOE, a)) return DOE[a].p;
    const m = /^p(\d{1,2})$/.exec(String(a || ''));
    return m && PRIVE_P.has(+m[1]) ? +m[1] : 0;
  }
  function doePunten(pid, alles) {
    let p = 0;
    for (const v of Object.values(((alles && alles.doe) || {})[pid] || {})) if (v) p += doeWaarde(v.a);
    return p;
  }

  // ------------------------------------------------------------------ bezit: kopen en ruilen
  const lijstUit = s => String(s || '').split(',').filter(i => CAT[i]);
  /** Rekent voor iedereen tegelijk het bezit uit, op volgorde van tijd: kopen en geaccepteerde ruilen.
      Een ruil die op dat moment niet kan (spullen of punten weg, bv. twee keer hetzelfde weggegeven) telt niet.
      Een aankoop telt alleen als er punten genoeg waren en het geen zeldzaam ding buiten zijn week was.
      alles = { koop: {pid:{id:{i,t,w?}}}, ruil: {id:{v,n,gi,gp,wi,wp,t,a:{s,t}}}, challenges, schat, potje }.
      Geeft { pid: { punten, spullen: {item: n}, uitgegeven, ruilen } }. */
  function bezit(alles) {
    alles = alles || {};
    const st = {};
    const ik = pid => st[pid] || (st[pid] = { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 });
    const ev = [];
    for (const [pid, l] of Object.entries(alles.koop || {})) {
      if (!/^[a-z0-9]{16}$/.test(pid)) continue;
      for (const [id, k] of Object.entries(l || {})) if (k && CAT[k.i]) ev.push({ t: +k.t || 0, id, soort: 'koop', pid, k });
    }
    // een ruil telt op het moment dat hij werd geaccepteerd
    for (const [id, r] of Object.entries(alles.ruil || {})) if (ruilStatus(r) === 'j' && /^[a-z0-9]{16}$/.test(r.v) && /^[a-z0-9]{16}$/.test(r.n) && r.v !== r.n) ev.push({ t: +r.a.t || 0, id, soort: 'ruil', r });
    // oppas: per dag dat de oppas echt verzorgde betaalt de eigenaar het afgesproken loon
    for (const [id, o] of Object.entries(alles.oppas || {})) {
      if (!o || ruilStatus(o) !== 'j' || !/^[a-z0-9]{16}$/.test(o.v) || !/^[a-z0-9]{16}$/.test(o.n) || o.v === o.n) continue;
      const p = Math.max(0, Math.min(100, +o.p | 0)); if (!p) continue;
      for (const [d, wie] of Object.entries((alles.zorg || {})[o.v] || {})) if (d >= o.van && d <= o.tot && wie && wie[o.n]) ev.push({ t: +wie[o.n].t || 0, id: id + d, soort: 'loon', v: o.v, n: o.n, p });
    }
    for (const [pid, l] of Object.entries(alles.asiel || {})) {
      if (!/^[a-z0-9]{16}$/.test(pid)) continue;
      for (const [id, a] of Object.entries(l || {})) if (a) ev.push({ t: +a.t || 0, id, soort: 'asiel', pid });
    }
    ev.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    const gelukt = new Set();
    Object.defineProperty(st, '__ruilOk', { value: gelukt, enumerable: false });
    const heeft = (s, lijst) => { const nodig = {}; lijst.forEach(i => { nodig[i] = (nodig[i] || 0) + 1; }); return Object.entries(nodig).every(([i, n]) => (s.spullen[i] || 0) >= n); };
    for (const e of ev) {
      if (e.soort === 'loon') {
        const a = ik(e.v), b = ik(e.n);
        if (a.punten < e.p) continue;
        a.punten -= e.p; b.punten += e.p; a.oppasBetaald = (a.oppasBetaald || 0) + e.p; b.oppasVerdiend = (b.oppasVerdiend || 0) + e.p;
        continue;
      }
      if (e.soort === 'asiel') { const a = ik(e.pid); a.punten -= Math.min(a.punten, ASIEL); a.asiel = (a.asiel || 0) + 1; continue; }
      if (e.soort === 'koop') {
        const s = ik(e.pid), c = CAT[e.k.i], prijs = c.p;
        if (s.punten < prijs) continue;
        if (c.zeld && !(e.k.w && zeldzaam(e.k.w).includes(c.id))) continue;
        if (c.feest && !feestNu(e.t)) continue;
        if (c.vast) continue;
        s.punten -= prijs; s.uitgegeven += prijs; s.spullen[c.id] = (s.spullen[c.id] || 0) + 1;
      } else {
        const r = e.r, a = ik(r.v), b = ik(r.n);
        const gi = lijstUit(r.gi), wi = lijstUit(r.wi), gp = Math.max(0, +r.gp | 0), wp = Math.max(0, +r.wp | 0);
        if (a.punten < gp || b.punten < wp || !heeft(a, gi) || !heeft(b, wi)) continue;
        a.punten += wp - gp; b.punten += gp - wp;
        gi.forEach(i => { a.spullen[i]--; b.spullen[i] = (b.spullen[i] || 0) + 1; });
        wi.forEach(i => { b.spullen[i]--; a.spullen[i] = (a.spullen[i] || 0) + 1; });
        a.ruilen++; b.ruilen++;
        gelukt.add(e.id);
      }
    }
    for (const s of Object.values(st)) for (const i of Object.keys(s.spullen)) if (!s.spullen[i]) delete s.spullen[i];
    return st;
  }
  function mijnBezit(pid, alles) { const b = bezit(alles); return b[pid] || { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 }; }
  /** Status van een ruilvoorstel: 'o' open, 'j' geaccepteerd, 'n' geweigerd, 'w' ingetrokken. */
  const ruilStatus = r => (r && r.a && /^[jnw]$/.test(r.a.s) ? r.a.s : 'o');
  /** Hoeveel er van een zeldzaam ding deze week nog te koop is. zeld = { week: { item: { pid: t } } }. */
  const zeldOver = (zeld, wk, i) => Math.max(0, ZELD_VOORRAAD - Object.keys(((zeld || {})[wk] || {})[i] || {}).length);
  /** Kan ik dit kopen? Geeft null (ja) of de reden. */
  function magKopen(i, mijn, zeld, wk) {
    const c = CAT[i];
    if (!c) return 'Dit bestaat niet.';
    wk = wk || week();
    if (c.zeld && !zeldzaam(wk).includes(i)) return 'Alleen te koop in de week dat het in de winkel ligt.';
    if (c.zeld && zeldOver(zeld, wk, i) <= 0) return 'Uitverkocht! Misschien wil iemand ruilen.';
    if (c.zeld && mijn.spullen[i]) return 'Je hebt er al een. Laat er ook een voor een ander over.';
    if (c.vast) return 'Dit hoort bij het kasteel.';
    if (c.feest && !feestNu()) return 'Alleen te koop op de feestavond (vrijdag vanaf 20:00).';
    if (mijn.punten < c.p) return 'Nog ' + (c.p - mijn.punten) + ' punten tekort.';
    return null;
  }
  /** Hoeveel van een meubel staan er al in je kamer (meer neerzetten dan je hebt mag niet). */
  const neergezet = (kamer, i) => leesMeubels(kamer && kamer.m).filter(m => m.i === i).length;

  /** Ruilvoorstel nakijken vóór versturen of accepteren. Geeft null (goed) of de reden. */
  function ruilFout(r, bezVan, bezNaar) {
    const gi = lijstUit(r.gi), wi = lijstUit(r.wi), gp = +r.gp | 0, wp = +r.wp | 0;
    if (!gi.length && !wi.length && !gp && !wp) return 'Er staat nog niets in de ruil.';
    if (gp < 0 || wp < 0) return 'Punten kunnen niet negatief.';
    if (gp && wp) return 'Punten geven én vragen tegelijk kan niet.';
    const tel = l => l.reduce((o, i) => { o[i] = (o[i] || 0) + 1; return o; }, {});
    for (const [i, n] of Object.entries(tel(gi))) if ((bezVan.spullen[i] || 0) < n) return (r.vn || 'De ander') + ' heeft niet genoeg ' + CAT[i].naam + '.';
    for (const [i, n] of Object.entries(tel(wi))) if ((bezNaar.spullen[i] || 0) < n) return (r.nn || 'De ander') + ' heeft geen ' + CAT[i].naam + ' (meer).';
    if (bezVan.punten < gp) return (r.vn || 'De ander') + ' heeft niet genoeg punten.';
    if (bezNaar.punten < wp) return (r.nn || 'De ander') + ' heeft niet genoeg punten.';
    return null;
  }

  // ------------------------------------------------------------------ huisdieren verzorgen (à la Tamagotchi)
  // Per dier: tijdstip van de laatste keer eten (e), spelen (s) en wassen (w). Elke behoefte zakt in u uur van 100 naar 0.
  // Een automaat in de kamer van de eigenaar houdt die behoefte op 60 of meer (voor als je op vakantie bent).
  const ZORG = {
    e: { naam: 'Eten', doe: 'Voeren', emoji: '🍖', u: 30 },
    s: { naam: 'Plezier', doe: 'Spelen', emoji: '🎾', u: 40 },
    w: { naam: 'Schoon', doe: 'Wassen', emoji: '🛁', u: 60 }
  };
  const ZORG_BONUS = 5, ASIEL = 50, WEG_NA = 48 * 3600e3, AUTO_MIN = 60, VOL = 85;
  /** Behoeften van dit dier: de gewone drie, of die van zijn soort (sterschildpad, konijn). Sleutels blijven e, s, w. */
  function zorgVan(i) {
    const eigen = (CAT[i] && CAT[i].z) || {}, uit = {};
    for (const k of Object.keys(ZORG)) uit[k] = Object.assign({}, ZORG[k], eigen[k] || {});
    return uit;
  }
  /** Welke automaat werkt voor deze behoefte van dit dier? Een soort met eigen automaten (auto: [...]) gebruikt alleen die;
      automaten voor één soort (voor: [...]) werken alleen bij die soort. */
  function automaatWerkt(mi, k, i) {
    const c = CAT[mi], z = zorgVan(i)[k];
    if (!c || c.auto !== k) return false;
    if (z.auto) return z.auto.includes(mi);
    return !c.voor || c.voor.includes(i);
  }
  const automaten = (kamer, i) => { const a = {}; for (const m of leesMeubels(kamer && kamer.m)) if (CAT[m.i].auto && (!i || automaatWerkt(m.i, CAT[m.i].auto, i))) a[CAT[m.i].auto] = m.i; return a; };
  /** Staat het verblijf van dit dier (terrarium, konijnenhok) in de kamer? true als hij er geen nodig heeft. */
  const heeftHuis = (kamer, i) => !(CAT[i] && CAT[i].huis) || leesMeubels(kamer && kamer.m).some(m => m.i === CAT[i].huis);
  /** Hoe gaat het met het dier? rec = { e, s, w, n, x, l }; kamer = kamer van de eigenaar.
      Geeft { e, s, w (0–100), auto, gem, stemming, verdrietig (alles op 0: loopt niet mee), weg (in het asiel), niveau, naam }. */
  function dierStand(rec, nu, kamer, i) {
    // nog nooit verzorgd (net gekocht, nog geen gegevens): dan is hij nog helemaal tevreden
    rec = rec && (rec.e || rec.s || rec.w) ? rec : Object.assign({}, rec, { e: nu, s: nu, w: nu });
    const auto = automaten(kamer, i), uit = { auto, huis: heeftHuis(kamer, i) };
    let nulSinds = 0;
    for (const [k, z] of Object.entries(zorgVan(i))) {
      const t = +rec[k] || 0;
      let v = t ? Math.max(0, Math.min(100, 100 - (nu - t) / (z.u * 36e3))) : 0;
      if (auto[k]) v = Math.max(v, AUTO_MIN);
      uit[k] = Math.round(v);
      const nulOp = auto[k] ? Infinity : t + z.u * 3600e3;
      nulSinds = Math.max(nulSinds, nulOp);
    }
    uit.gem = Math.round((uit.e + uit.s + uit.w) / 3);
    uit.verdrietig = uit.e === 0 && uit.s === 0 && uit.w === 0;
    uit.weg = uit.verdrietig && nulSinds !== Infinity && nu - nulSinds > WEG_NA;
    uit.stemming = uit.weg ? '🏚️' : uit.verdrietig ? '😢' : uit.gem > 70 ? '😄' : uit.gem > 40 ? '🙂' : uit.gem > 15 ? '😟' : '😢';
    const x = Math.max(0, +rec.x | 0);
    uit.niveau = Math.min(10, 1 + Math.floor(x / 5));
    uit.naarVolgend = uit.niveau >= 10 ? 0 : 5 - (x % 5);
    uit.naam = rec.n ? schoon(rec.n, 16) : (CAT[i] ? CAT[i].naam : 'Huisdier');
    return uit;
  }
  /** Wat het dier het meest nodig heeft (voor het wolkje boven zijn kop), of null. */
  const nodig = (st, i) => { const k = Object.keys(ZORG).filter(k => st[k] < 30).sort((a, b) => st[a] - st[b])[0]; return k ? zorgVan(i)[k].emoji : null; };
  /** Kan deze behoefte nu verzorgd worden? Niet als hij daarvoor zijn verblijf nodig heeft en dat staat er niet. */
  const kanZorg = (st, i, k) => !zorgVan(i)[k].huis || st.huis;
  /** Mag ik dit dier vandaag verzorgen? Eigen dier, of ik pas op (geaccepteerd en vandaag in de periode). */
  function magVerzorgen(ik, eigenaar, i, oppassen, d) {
    if (ik === eigenaar) return true;
    return !!oppasVoor(ik, eigenaar, i, oppassen, d);
  }
  function oppasVoor(ik, eigenaar, i, oppassen, d) {
    for (const [id, o] of Object.entries(oppassen || {})) if (o && o.v === eigenaar && o.n === ik && o.d === i && ruilStatus(o) === 'j' && o.van <= d && d <= o.tot) return Object.assign({ id }, o);
    return null;
  }
  const dagPlus = (d, n) => { const [j, m, dd] = d.split('-').map(Number); return datum(new Date(j, m - 1, dd + n)); };
  /** Oppasvoorstel nakijken. Geeft null (goed) of de reden. */
  function oppasFout(o, vandaag) {
    if (!o.d || !CAT[o.d] || CAT[o.d].soort !== 'd') return 'Kies een huisdier.';
    if (!/^20\d\d-\d\d-\d\d$/.test(o.van || '') || !/^20\d\d-\d\d-\d\d$/.test(o.tot || '')) return 'Kies de dagen.';
    if (o.tot < o.van) return 'De laatste dag ligt vóór de eerste.';
    if (o.van < (vandaag || datum())) return 'De eerste dag is al voorbij.';
    if (o.tot > dagPlus(o.van, 30)) return 'Maximaal een maand.';
    const p = +o.p;
    if (!Number.isInteger(p) || p < 0 || p > 100) return 'Betaal 0 tot 100 punten per dag.';
    if (!o.n || o.n === o.v) return 'Kies iemand anders.';
    return null;
  }

  // ------------------------------------------------------------------ ranglijsten
  /** spelers = { pid: { naam, av } }. Geeft { rijk, verzamel, populair, ruil }: [{ pid, naam, av, w }] hoog eerst. */
  function ranglijsten(alles, spelers) {
    const b = bezit(alles);
    const pids = new Set([...Object.keys(spelers || {}), ...Object.keys(b)]);
    const rij = f => [...pids].map(pid => ({ pid, naam: ((spelers || {})[pid] || {}).naam || '?', av: ((spelers || {})[pid] || {}).av || '', w: f(pid) }))
      .filter(x => x.naam !== '?' && x.w > 0).sort((x, y) => y.w - x.w || (x.naam < y.naam ? -1 : 1));
    const waarde = pid => Object.entries((b[pid] || {}).spullen || {}).reduce((s, [i, n]) => s + CAT[i].p * n, 0);
    return {
      rijk: rij(pid => (b[pid] || { punten: verdiend(pid, alles) }).punten),
      verzamel: rij(waarde),
      populair: rij(pid => Object.keys((alles.bez || {})[pid] || {}).filter(x => x !== pid).length),
      ruil: rij(pid => (b[pid] || {}).ruilen || 0),
      reeks: rij(pid => pcReeks(pid, alles).best)
    };
  }

  // ------------------------------------------------------------------ spelletjes aan tafel
  // Zetten als korte tekst: bke = vakjes 0–8, vier = kolommen 0–6. Speler a begint; a = X/rood, b = O/geel.
  const SPEL = {
    bke: { naam: 'Boter, kaas en eieren', w: 3, h: 3 },
    vier: { naam: 'Vier op een rij', w: 7, h: 6 }
  };
  function bord(spel, z) {
    const S = SPEL[spel], b = Array(S.w * S.h).fill(0);
    let beurt = 1;
    for (const ch of String(z || '')) {
      const n = parseInt(ch, 36);
      if (spel === 'bke') { if (n >= 0 && n < 9 && !b[n]) { b[n] = beurt; beurt = 3 - beurt; } }
      else { for (let r = S.h - 1; r >= 0; r--) if (n >= 0 && n < S.w && !b[r * S.w + n]) { b[r * S.w + n] = beurt; beurt = 3 - beurt; break; } }
    }
    return { b, beurt, uitslag: uitslag(spel, b) };
  }
  /** 0 = bezig, 1/2 = gewonnen door a/b, 3 = gelijk. */
  function uitslag(spel, b) {
    const S = SPEL[spel], need = spel === 'bke' ? 3 : 4;
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      const v = b[y * S.w + x]; if (!v) continue;
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        let n = 1;
        while (n < need) { const xx = x + dx * n, yy = y + dy * n; if (xx < 0 || yy < 0 || xx >= S.w || yy >= S.h || b[yy * S.w + xx] !== v) break; n++; }
        if (n === need) return v;
      }
    }
    return b.every(Boolean) ? 3 : 0;
  }
  /** Mag deze zet? Geeft de nieuwe zettenreeks of null. */
  function zet(spel, z, n) {
    const st = bord(spel, z), S = SPEL[spel];
    if (st.uitslag) return null;
    if (spel === 'bke' ? (n < 0 || n > 8 || st.b[n]) : (n < 0 || n >= S.w || st.b[n])) return null;
    return String(z || '') + n.toString(36);
  }
  /** Computerzet (voor als je alleen aan tafel zit): winnen, blokkeren, anders midden/willekeurig. */
  function computerZet(spel, z) {
    const st = bord(spel, z), S = SPEL[spel], wie = st.beurt;
    const opties = spel === 'bke' ? [...Array(9).keys()].filter(i => !st.b[i]) : [...Array(S.w).keys()].filter(c => !st.b[c]);
    // eerst zelf winnen, dan de ander blokkeren
    for (const doel of [wie, 3 - wie]) for (const o of opties) { const nb = simuleer(spel, st.b, o, doel); if (nb && uitslag(spel, nb) === doel) return o; }
    const voorkeur = spel === 'bke' ? [4, 0, 2, 6, 8, 1, 3, 5, 7] : [3, 2, 4, 1, 5, 0, 6];
    const goed = voorkeur.filter(o => opties.includes(o));
    return goed.length ? goed[Math.random() < .7 ? 0 : Math.floor(Math.random() * goed.length)] : -1;
  }
  function simuleer(spel, b, o, wie) {
    const S = SPEL[spel]; b = b.slice();
    if (spel === 'bke') { if (b[o]) return null; b[o] = wie; return b; }
    for (let r = S.h - 1; r >= 0; r--) if (!b[r * S.w + o]) { b[r * S.w + o] = wie; return b; }
    return null;
  }

  // ------------------------------------------------------------------ feestavond
  // Elke vrijdag van 20:00 tot middernacht (tijd van de telefoon): disco in de Troonzaal, gewonnen potjes tellen dubbel
  // en alleen dan liggen de discobal en het feesthoedje in de winkel.
  const FEEST = { dag: 5, van: 20, tot: 24 };
  const feestNu = d => { d = d ? new Date(d) : new Date(); return d.getDay() === FEEST.dag && d.getHours() >= FEEST.van && d.getHours() < FEEST.tot; };
  /** Wanneer is het volgende feest (Date van het begin)? */
  function volgendFeest(d) {
    d = d ? new Date(d) : new Date();
    const f = new Date(d.getFullYear(), d.getMonth(), d.getDate(), FEEST.van, 0, 0, 0);
    let n = (FEEST.dag - d.getDay() + 7) % 7;
    if (n === 0 && d.getHours() >= FEEST.tot) n = 7;
    f.setDate(f.getDate() + n);
    return f;
  }

  // ------------------------------------------------------------------ emotes
  // Staan in je aanwezigheid (/kas/on/<jij>/e); duur in seconden, 0 = tot je weer loopt.
  // Een id is hooguit 8 kleine letters (database-regel). Oudere versies kennen de nieuwe niet en laten ze gewoon weg.
  // Dansen duurt sinds 14 dec tot je loopt (zoals in Habbo, idee van Julian); springen t/m scheetje zijn ideeën van Robin.
  const EMOTE = {
    zwaai: { e: '👋', naam: 'Zwaaien', duur: 5 }, dans: { e: '💃', naam: 'Dansen', duur: 0 }, lach: { e: '😂', naam: 'Lachen', duur: 5 },
    klap: { e: '👏', naam: 'Applaus', duur: 5 }, hart: { e: '❤️', naam: 'Hartjes', duur: 5 }, denk: { e: '🤔', naam: 'Nadenken', duur: 8 },
    zit: { e: '🧘', naam: 'Op de grond zitten', duur: 0 }, slaap: { e: '😴', naam: 'Slapen', duur: 0 },
    spring: { e: '🦘', naam: 'Springen', duur: 4 }, salto: { e: '🤸', naam: 'Salto', duur: 3 }, worm: { e: '🐛', naam: 'The worm', duur: 6 },
    boks: { e: '🥊', naam: 'Boksen', duur: 4 }, kus: { e: '😘', naam: 'Kusje', duur: 5 }, shot: { e: '🥃', naam: 'Shotje', duur: 5 },
    scheet: { e: '💨', naam: 'Scheetje', duur: 3, geluid: 'scheet' },
    // niet in het menu: zo sta je bij de kast (of je oude computer) terwijl je in de Retrokelder speelt (sp = spel, sc = score)
    speel: { e: '🕹️', naam: 'Aan het spelen', duur: 0, menu: false }
  };
  /** "Python · 1.230" voor boven je hoofd terwijl je in de Retrokelder speelt. */
  const speelTekst = (sp, sc) => { const a = ARCADE.find(x => x[0] === sp); if (!a) return 'Retrokelder'; return a[1] + (Number.isFinite(+sc) && +sc > 0 ? ' · ' + Math.floor(+sc).toLocaleString('nl-NL') : ''); };
  const emoteId = s => (EMOTE[s] ? s : '');

  // ------------------------------------------------------------------ judo
  const BANDEN = [
    { naam: 'Witte band', k: '#f4f4f4' }, { naam: 'Gele band (5e kyu)', k: '#ffd84a' }, { naam: 'Oranje band (4e kyu)', k: '#ff8a2a' },
    { naam: 'Groene band (3e kyu)', k: '#3f9a4a' }, { naam: 'Blauwe band (2e kyu)', k: '#3c78c8' }, { naam: 'Bruine band (1e kyu)', k: '#7a4a24' },
    { naam: 'Zwarte band, 1e dan', k: '#151515' }, { naam: 'Zwarte band, 2e dan', k: '#151515' }, { naam: 'Zwarte band, 3e dan', k: '#151515' },
    { naam: 'Zwarte band, 4e dan', k: '#151515' }, { naam: 'Zwarte band, 5e dan', k: '#151515' }, { naam: 'Rood-wit, 6e dan', k: '#e04040', k2: '#ffffff' },
    { naam: 'Rood-wit, 7e dan', k: '#e04040', k2: '#ffffff' }, { naam: 'Rood-wit, 8e dan', k: '#e04040', k2: '#ffffff' }, { naam: 'Rode band, 9e dan', k: '#d02020' }, { naam: 'Rode band, 10e dan', k: '#d02020' }
  ];
  const bandVan = b => (Number.isInteger(+b) && BANDEN[+b]) ? BANDEN[+b] : null;
  /** Korte samenvatting uit de judoplanner (W2D 'judo') voor op je mat: examen, trainingen deze maand, wedstrijdpunten. */
  function judoTekst(jd, nu, programmaNaam) {
    if (!jd || typeof jd !== 'object') return '';
    nu = nu ? new Date(nu) : new Date();
    const maand = datum(nu).slice(0, 7), log = Array.isArray(jd.log) ? jd.log : [];
    const deze = log.filter(l => l && typeof l.datum === 'string' && l.datum.slice(0, 7) === maand && l.soort !== 'kracht').length;
    const delen = [];
    if (programmaNaam && jd.examen && jd.examen.datum && jd.examen.datum >= datum(nu)) delen.push('Op weg naar ' + programmaNaam + ' (examen ' + jd.examen.datum.split('-').reverse().join('-') + ')');
    else if (programmaNaam) delen.push('Traint voor ' + programmaNaam);
    delen.push(deze + (deze === 1 ? ' training' : ' trainingen') + ' deze maand');
    if (+((jd.examen || {}).punten) > 0) delen.push((+jd.examen.punten | 0) + ' wedstrijdpunten');
    return schoon(delen.join(' · '), 300);
  }

  // ------------------------------------------------------------------ speelzaal: wachten aan een tafel (lobby)
  // Spellen voor twee telefoons via internet; de map is die van het spel in www/.
  const LOBBY = {
    schaken: { naam: 'Schaken', e: '♟️' }, dammen: { naam: 'Dammen', e: '⚫' }, halma: { naam: 'Chinees dammen', e: '⭐' },
    woordbord: { naam: 'Woordbord', e: '🔤' }, zeeslag: { naam: 'Zeeslag', e: '🚢' }, slagveld: { naam: 'Slagveld', e: '⚔️' }
  };
  const LOBBY_OUD = 10 * 60000, LOBBY_START = 3000;
  /** Spellen die je in een kamer samen aan een meubel kunt spelen (meubel met app: …). max = zoveel stoelen;
      groep = groepsspel (w2groep.js, wie als eerste zat begint zodra er minstens twee zijn), anders twee telefoons (netgame.js, begint vanzelf). */
  const KAMERSPEL = {
    vijfworp: { max: 6, groep: 1 },
    schaken: { max: 2 }, dammen: { max: 2 }, halma: { max: 2 }, woordbord: { max: 2 }, zeeslag: { max: 2 }, slagveld: { max: 2 }
  };
  /** Wie zit er aan een kamertafel { s, a, an, m, c, n, g, t }: [{ p, n }], de eerste maakt het spel. */
  const kamerZitters = l => (l && l.a ? [{ p: l.a, n: l.an || '' }].concat(Object.entries(l.m || {}).filter(([p]) => p !== l.a).map(([p, n]) => ({ p, n }))) : []);
  /** Toestand van een kamertafel: 'leeg' | 'wacht' | 'vol' (alle stoelen bezet) | 'gestart'. */
  function kamerStand(l, nu, max) {
    if (!l || !l.s || !l.a || !(nu - (+l.t || 0) < LOBBY_OUD)) return 'leeg';
    if (l.g) return nu - l.g < 2 * 60000 ? 'gestart' : 'leeg';
    return kamerZitters(l).length >= (max || 2) ? 'vol' : 'wacht';
  }
  /** Toestand van een lobbytafel { s, a, an, b, bn, c, g, t }: 'leeg' | 'wacht' (één speler) | 'vol' (start zo) | 'gestart'. */
  function lobbyStand(l, nu) {
    if (!l || !l.s || !l.a || !(nu - (+l.t || 0) < LOBBY_OUD)) return 'leeg';
    if (l.g) return nu - l.g < 2 * 60000 ? 'gestart' : 'leeg';
    return l.b ? 'vol' : 'wacht';
  }
  const lobbyCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = (root.crypto || globalThis.crypto), a = new Uint8Array(6); if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; }); return Array.from(a, b => A[b % A.length]).join(''); };

  // ------------------------------------------------------------------ badges en titels
  /** Alle badges met of je hem hebt: [{ id, e, naam, uitleg, titel, heb, nu, doel }]. extra = { kamer, feest, judo }. */
  const BADGES = [
    { id: 'koper', e: '🛍️', naam: 'Eerste aankoop', uitleg: 'Koop iets in de winkel', titel: 'Shopper', doel: 1, tel: x => x.b.uitgegeven > 0 ? 1 : 0 },
    { id: 'verzamel', e: '💎', naam: 'Verzamelaar', uitleg: 'Heb 15 spullen', titel: 'Verzamelaar', doel: 15, tel: x => Object.values(x.b.spullen).reduce((a, n) => a + n, 0) },
    { id: 'rijk', e: '🪙', naam: 'Rijke stinkerd', uitleg: 'Heb 1000 punten', titel: 'Rijke stinkerd', doel: 1000, tel: x => x.b.punten },
    { id: 'zeld', e: '✨', naam: 'Zeldzaam', uitleg: 'Heb een zeldzaam ding', titel: 'Kenner', doel: 1, tel: x => Object.keys(x.b.spullen).filter(i => CAT[i] && CAT[i].zeld).length },
    { id: 'ruil1', e: '🤝', naam: 'Eerste ruil', uitleg: 'Ruil één keer met iemand', titel: 'Handelaar', doel: 1, tel: x => x.b.ruilen },
    { id: 'ruil10', e: '👑', naam: 'Ruilmeester', uitleg: 'Ruil 10 keer', titel: 'Ruilmeester', doel: 10, tel: x => x.b.ruilen },
    { id: 'dier7', e: '🐾', naam: 'Dierenvriend', uitleg: 'Verzorg 7 dagen je huisdier', titel: 'Dierenvriend', doel: 7, tel: x => x.zorg },
    { id: 'dier30', e: '🦄', naam: 'Dierenfluisteraar', uitleg: 'Verzorg 30 dagen je huisdier', titel: 'Dierenfluisteraar', doel: 30, tel: x => x.zorg },
    { id: 'potje', e: '🏆', naam: 'Tafelkampioen', uitleg: 'Win 10 potjes aan tafel', titel: 'Tafelkampioen', doel: 10, tel: x => x.potjes },
    { id: 'schat', e: '🗝️', naam: 'Schatzoeker', uitleg: 'Open 7 keer de schatkist', titel: 'Graaf van de kerker', doel: 7, tel: x => x.schat },
    { id: 'gast', e: '🚪', naam: 'Gastvrij', uitleg: '10 verschillende bezoekers in je kamer', titel: 'Gastvrij', doel: 10, tel: x => x.bezoekers },
    { id: 'reis', e: '🧭', naam: 'Kamerreiziger', uitleg: 'Bezoek 10 kamers van anderen', titel: 'Wereldreiziger', doel: 10, tel: x => x.bezocht },
    { id: 'chal', e: '🥇', naam: 'Dagwinnaar', uitleg: 'Win een dagelijkse challenge', titel: 'Dagwinnaar', doel: 1, tel: x => x.ch.winst },
    { id: 'chal25', e: '🔥', naam: 'Volhouder', uitleg: 'Speel 25 dagelijkse challenges', titel: 'Volhouder', doel: 25, tel: x => x.ch.dagen },
    { id: 'inricht', e: '🛋️', naam: 'Binnenhuisarchitect', uitleg: 'Zet 20 dingen in je kamer', titel: 'Binnenhuisarchitect', doel: 20, tel: x => x.meubels },
    { id: 'feest', e: '🪩', naam: 'Feestbeest', uitleg: 'Wees erbij op de feestavond', titel: 'Feestbeest', doel: 1, tel: x => x.feest ? 1 : 0 },
    { id: 'judo', e: '🥋', naam: 'Judoka', uitleg: 'Leg een judomat in je kamer', titel: 'Judoka', doel: 1, tel: x => x.judo ? 1 : 0 },
    // medailles uit Fitness (elke medaille staat als actie in /kas/doe, zonder wat het precies was)
    { id: 'fit1', e: '🏅', naam: 'Sporter', uitleg: 'Haal een medaille in Fitness', titel: 'Sporter', doel: 1, tel: x => x.fit },
    { id: 'fit10', e: '🏋️', naam: 'Atleet', uitleg: 'Haal 10 medailles in Fitness', titel: 'Atleet', doel: 10, tel: x => x.fit },
    { id: 'fit25', e: '🦾', naam: 'Krachtpatser', uitleg: 'Haal 25 medailles in Fitness', titel: 'Krachtpatser', doel: 25, tel: x => x.fit },
    { id: 'fit50', e: '🏛️', naam: 'Olympiër', uitleg: 'Haal 50 medailles in Fitness', titel: 'Olympiër', doel: 50, tel: x => x.fit },
    // medailles uit Bolwerk
    { id: 'bw1', e: '🏯', naam: 'Verdediger', uitleg: 'Haal een medaille in Bolwerk', titel: 'Verdediger', doel: 1, tel: x => x.bw },
    { id: 'bw10', e: '🧱', naam: 'Vestingbouwer', uitleg: 'Haal 10 medailles in Bolwerk', titel: 'Vestingbouwer', doel: 10, tel: x => x.bw },
    { id: 'bw30', e: '👑', naam: 'Onneembaar', uitleg: 'Haal alle 30 medailles in Bolwerk', titel: 'Onneembaar', doel: 30, tel: x => x.bw }
  ];
  function badges(pid, alles, extra) {
    alles = alles || {}; extra = extra || {};
    const b = bezit(alles)[pid] || { punten: verdiend(pid, alles), spullen: {}, uitgegeven: 0, ruilen: 0 };
    const x = {
      b, ch: (alles.challenges || {})[pid] || { dagen: 0, winst: 0 },
      zorg: Object.values((alles.zorg || {})[pid] || {}).filter(w => w && w[pid]).length,
      potjes: Object.keys((alles.potje || {})[pid] || {}).length,
      schat: Object.keys((alles.schat || {})[pid] || {}).length,
      bezoekers: Object.keys((alles.bez || {})[pid] || {}).filter(q => q !== pid).length,
      bezocht: Object.entries(alles.bez || {}).filter(([k, l]) => k !== pid && l && l[pid]).length,
      meubels: leesMeubels(((alles.kamers || {})[pid] || {}).m).length,
      feest: !!extra.feest, judo: leesMeubels(((alles.kamers || {})[pid] || {}).m).some(m => m.i === 'judomat'),
      fit: fitMedailles(pid, alles).length, bw: Object.keys(bwMedailles(pid, alles)).length
    };
    return BADGES.map(d => { const nu = Math.max(0, +d.tel(x) || 0); return { id: d.id, e: d.e, naam: d.naam, uitleg: d.uitleg, titel: d.titel, doel: d.doel, nu: Math.min(nu, d.doel), heb: nu >= d.doel }; });
  }
  const titelOk = t => /^[A-Za-zÀ-ÿ' -]{2,24}$/.test(String(t || '')) && BADGES.some(b => b.titel === t);

  const api = {
    K, CAT, SOORT, TE_KOOP, BORD, APPS, VERDIEPING, verdiepingVan, THEMA, THEMA_PLEK, themaVanDatum, FEEST, feestNu, volgendFeest, EMOTE, emoteId, speelTekst,
    ARCADE, BANDEN, bandVan, judoTekst, EVOLUTIE, GROEI, evolutie, LOBBY, KAMERSPEL, kamerZitters, kamerStand, LOBBY_OUD, LOBBY_START, lobbyStand, lobbyCode, BADGES, badges, titelOk, ZELD, ZELD_VOORRAAD, ZALEN, DEUR, KAMER_VLOER, KAMER_MUUR, TW, TH, HZ, WELKOM, POTJE, POTJES_PER_DAG, PC, pcPunten, pcReeks, SPEL,
    zaal, zaalId, leesMeubels, meubelCode, maat, tegelsVan, raster, pastHier, vrijePlek, pad, naarScherm, vanScherm,
    datum, week, zeldzaam, schatBuit, RAD, radVak, radBuit, hash, nieuwId, berichtId, schoon, chatSchoon, kamerNaam,
    challengePunten, verdiend, DOE, doePunten, fitMedailles, bwMedailles, mediaTekst, mediaLees, bankTekst, bankLees, ccNaam, ccLinks, ccRatings, bezit, mijnBezit, zeldOver, magKopen, neergezet, ruilFout, ruilStatus, ranglijsten, lijstUit,
    bord, uitslag, zet, computerZet,
    ZORG, ZORG_BONUS, ASIEL, WEG_NA, AUTO_MIN, VOL, automaten, zorgVan, automaatWerkt, heeftHuis, kanZorg, dierStand, nodig, magVerzorgen, oppasVoor, oppasFout, dagPlus
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2Kasteel = api;
})(typeof window !== 'undefined' ? window : globalThis);
