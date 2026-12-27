/* W2 Apps — Planten: rekenwerk (wanneer water, hoeveel licht, voeding, verpotten), herinneringen en de vragen aan Claude.

   Gegevens (W2D 'planten', gedeeld via Samen):
     planten: [{ id, naam, soort, latijn, emoji, foto, kamer, rx, ry, raam, afstand, licht (zelf gekozen), warm, pot, terra,
                 zorg: {licht, zomer, winter, droog, mest, verpot, gif, sproei, plek, tip, bron}, corr, sinds, diag }]
     kamers:  [{ id, naam, emoji, ramen: ['N','O','Z','W'], v (verdieping), x, y, w, h (vakjes van een halve meter), buiten }]
     beurten: [{ plant, wie, naam, water: [datum], nat: [{d, n}], mest: [datum], verpot: [datum] }]  — per persoon een eigen
              stukje, zodat twee mensen tegelijk water kunnen geven zonder elkaars vinkje te overschrijven.
     huis:    { noord: 0..3 }  — welke kant van de plattegrond het noorden is (0 boven, 1 rechts, 2 onder, 3 links)
   Herinnering (W2D 'planten-herinnering', met agenda: {id, naam} als hij aan een agenda gekoppeld is) is van dit toestel en gaat nooit mee met Samen.

   In Node (tests) via require; in de app na soorten.js laden. */
(function (root) {
  'use strict';
  const SOORTEN = root.W2Plantsoorten || (typeof require === 'function' ? require('./soorten.js') : []);
  const LICHT = { 1: 'Donker', 2: 'Halfschaduw', 3: 'Licht, geen felle zon', 4: 'Volle zon' };
  const DROOG = { nat: 'Houd de aarde licht vochtig', boven: 'Geef water als de bovenste 2 cm droog is', half: 'Geef water als de halve pot droog is', heel: 'Geef pas water als de aarde helemaal droog is' };
  const RAMEN = { N: 'noorden', O: 'oosten', Z: 'zuiden', W: 'westen', geen: 'geen raam' };
  const AFSTAND = { op: 'Op de vensterbank', m1: 'Ongeveer 1 meter', m2: '2 tot 3 meter', ver: 'Verder weg' };
  const GIF = ['niet bekend als giftig', 'kan irriteren of misselijk maken', 'giftig'];
  const KANT = ['N', 'O', 'Z', 'W'];

  // ---------------------------------------------------------------- hulpjes
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const str = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 120);
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const getal = (v, a, b, anders) => { const n = Math.round(+v); return v == null || v === '' || !Number.isFinite(n) ? anders : clamp(n, a, b); };
  const naarDag = iso => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5);
  const naarIso = dag => new Date(dag * 864e5).toISOString().slice(0, 10);
  const plus = (iso, n) => naarIso(naarDag(iso) + n);
  const verschil = (a, b) => naarDag(b) - naarDag(a);   // dagen van a tot b
  const maand = iso => +iso.slice(5, 7);
  const isDatum = d => /^\d{4}-\d\d-\d\d$/.test(d || '');

  // ---------------------------------------------------------------- soort zoeken
  /** Soort bij een (Nederlandse of Latijnse) naam: precies, of dezelfde Latijnse soort. null = niet in de lijst. */
  function soortBij(naam, latijn) {
    const l = N(latijn), n = N(naam), twee = l.split(' ').slice(0, 2).join(' ');
    const namen = s => [s.latijn].concat(s.namen).map(N);
    return (l && SOORTEN.find(s => namen(s).includes(l) || namen(s).includes(twee))) ||
      (!l && n && SOORTEN.find(s => N(s.naam) === n || namen(s).includes(n))) || null;
  }
  function zoekSoort(q) {
    const n = N(q);
    if (!n) return SOORTEN.slice();
    return SOORTEN.filter(s => N([s.naam, s.latijn].concat(s.namen).join(' ')).includes(n));
  }
  const zorgVan = s => ({ licht: s.licht.slice(), zomer: s.zomer, winter: s.winter, droog: s.droog, mest: s.mest, verpot: s.verpot, gif: Object.assign({}, s.gif), sproei: s.sproei, plek: s.plek, tip: s.tip, bron: 'lijst' });
  const ONBEKEND = { licht: [2, 3], zomer: 8, winter: 14, droog: 'boven', mest: 4, verpot: 2, gif: { kind: null, kat: null, hond: null }, sproei: 0, plek: '', tip: '', bron: 'zelf' };

  // ---------------------------------------------------------------- licht
  const BASISLICHT = { Z: 4, W: 3.4, O: 3.2, N: 2.4, geen: 1 };
  const MINDER = { op: 0, m1: 0.6, m2: 1.3, ver: 2 };
  const lichtBij = (raam, afstand) => raam === 'geen' ? 1 : clamp(BASISLICHT[raam] - (MINDER[afstand] || 0), 1, 4);
  /** Hoeveel licht krijgt de plant (1–4)? Zelf gekozen gaat voor; null = nog niet ingevuld. */
  function lichtVan(p) {
    if (p.licht) return p.licht;
    return p.raam && Object.prototype.hasOwnProperty.call(BASISLICHT, p.raam) ? lichtBij(p.raam, p.afstand || 'm1') : null;
  }
  /** Past het licht bij de plant? 'goed' | 'donker' | 'licht' | null */
  function lichtOordeel(p) {
    const n = lichtVan(p), z = p.zorg || ONBEKEND;
    if (n == null) return null;
    return n < z.licht[0] - 0.45 ? 'donker' : n > z.licht[1] + 0.45 ? 'licht' : 'goed';
  }
  function lichtFactor(n, [a, b]) {
    if (n == null) return 1;
    if (n < a) return Math.min(1.9, 1 + 0.3 * (a - n));
    return n > b ? Math.max(0.6, 1 - 0.2 * (n - b)) : 1;
  }
  /** Betere plekken in huis voor deze plant: [{kamer, raam, afstand}], eigen kamer eerst. Leeg = niets bekend. */
  function beterePlek(p, kamers) {
    const [a, b] = (p.zorg || ONBEKEND).licht, uit = [];
    const volgorde = kamers.slice().sort((x, y) => (y.id === p.kamer) - (x.id === p.kamer));
    for (const k of volgorde) {
      if (k.buiten) continue;
      const kan = (k.ramen || []).flatMap(r => Object.keys(AFSTAND).map(f => ({ kamer: k, raam: r, afstand: f, n: lichtBij(r, f) }))).filter(x => x.n >= a - 0.2 && x.n <= b + 0.2);
      if (kan.length) uit.push(kan.sort((x, y) => Math.abs(x.n - (a + b) / 2) - Math.abs(y.n - (a + b) / 2))[0]);
    }
    return uit.slice(0, 3);
  }

  // ---------------------------------------------------------------- water
  // Groeiseizoen per maand: 0 = winterrust, 1 = volle groei
  const GROEI = [0, 0.1, 0.5, 0.8, 1, 1, 1, 1, 0.7, 0.4, 0.1, 0];
  /** Weer van de komende dagen → wat de planten ervan merken: {warm (gemiddelde max), regen (mm vandaag)} of null. */
  function weerVan(l, vandaag) {
    const dagen = ((l && l.w && l.w.dagen) || []).filter(d => d.d >= vandaag).slice(0, 3);
    if (!dagen.length || dagen[0].d !== vandaag) return null;   // te oud: niet meer op rekenen
    return { warm: dagen.reduce((s, d) => s + (+d.max || 0), 0) / dagen.length, regen: +dagen[0].mm || 0 };
  }
  // Kleine potten drogen sneller uit dan grote: 10 cm = 20% vaker, 17 cm = gewoon, 26 cm of meer = 20% minder vaak
  const POT = [10, 17, 26];
  const potFactor = cm => cm <= POT[1] ? Math.max(0.8, 1 - 0.2 * (POT[1] - cm) / (POT[1] - POT[0])) : Math.min(1.2, 1 + 0.2 * (cm - POT[1]) / (POT[2] - POT[1]));
  /** Richtlijn voor hoeveel water: ongeveer een vijfde van wat er aan aarde in de pot zit. '' als de potmaat onbekend is. */
  function hoeveel(p) {
    if (!p.pot) return '';
    const liter = 0.6 * Math.pow(p.pot, 3) / 1000 * 0.2;
    return liter < 0.095 ? `${Math.max(10, Math.round(liter * 100) * 10)} ml` : `${String(liter < 1 ? Math.round(liter * 10) / 10 : Math.round(liter * 2) / 2).replace('.', ',')} liter`;
  }
  const pct = f => { const n = Math.round((f - 1) * 100); return n === 0 ? '' : n > 0 ? 'minder vaak water' : 'vaker water'; };
  /** Alles wat meetelt voor het aantal dagen tussen twee keer water: [{t, f}] (f > 1 = minder vaak). */
  function factoren(p, kamer, vandaag, weer) {
    const z = p.zorg || ONBEKEND, n = lichtVan(p), uit = [], m = maand(vandaag);
    const voeg = (t, f) => { if (Math.abs(f - 1) > 0.02) uit.push({ t, f, effect: pct(f) }); };
    voeg(n != null && n < z.licht[0] ? 'Staat donkerder dan ideaal' : 'Staat lichter dan ideaal', lichtFactor(n, z.licht));
    if (p.pot) voeg(p.pot < POT[1] ? `Kleine pot (${p.pot} cm)` : `Grote pot (${p.pot} cm)`, potFactor(p.pot));
    if (p.terra) voeg('Pot van terracotta droogt sneller', 0.85);
    if (p.warm && (m >= 10 || m <= 3)) voeg('Naast de verwarming', 0.85);
    if (weer && weer.warm >= 25) voeg('Warm weer', weer.warm >= 30 ? 0.75 : 0.85);
    if (kamer && kamer.buiten && weer && weer.warm < 10) voeg('Buiten is het koud', 1.3);
    if (p.corr && p.corr !== 1) voeg(p.corr > 1 ? 'Jij merkte dat hij vaak nog nat was' : 'Jij merkte dat hij snel droog was', p.corr);
    return uit;
  }
  /** Dagen tussen twee keer water, nu: {dagen, basis, redenen}. */
  function interval(p, kamer, vandaag, weer) {
    const z = p.zorg || ONBEKEND;
    const basis = z.winter + (z.zomer - z.winter) * GROEI[maand(vandaag) - 1];
    const redenen = factoren(p, kamer, vandaag, weer);
    return { dagen: clamp(Math.round(redenen.reduce((d, r) => d * r.f, basis)), 1, 90), basis: Math.round(basis), redenen };
  }
  const beurtenVan = (data, id) => data.beurten.filter(b => b.plant === id);
  /** Laatste keer (van wie dan ook) voor 'water', 'mest' of 'verpot': {d, wie, naam} of null. */
  function laatste(data, id, wat) {
    let uit = null;
    beurtenVan(data, id).forEach(b => (b[wat] || []).forEach(d => { if (isDatum(d) && (!uit || d > uit.d)) uit = { d, wie: b.wie, naam: b.naam }; }));
    return uit;
  }
  function uitgesteldTot(data, id, na) {
    let tot = '';
    beurtenVan(data, id).forEach(b => (b.nat || []).forEach(x => { if (isDatum(x.d) && x.d >= na) { const d = plus(x.d, x.n || 2); if (d > tot) tot = d; } }));
    return tot;
  }
  /** Wanneer weer water? {datum, over (dagen), laatst, dagen, basis, redenen, onbekend, regen} */
  function waterStatus(data, p, vandaag, weer) {
    const kamer = data.kamers.find(k => k.id === p.kamer) || null;
    const i = interval(p, kamer, vandaag, weer), l = laatste(data, p.id, 'water');
    let datum = l ? plus(l.d, i.dagen) : vandaag;
    const uitstel = uitgesteldTot(data, p.id, l ? l.d : '');
    if (uitstel > datum) datum = uitstel;
    const regen = !!(kamer && kamer.buiten && weer && weer.regen >= 5 && datum <= vandaag);
    if (regen) datum = plus(vandaag, 1);
    return Object.assign(i, { datum, over: verschil(vandaag, datum), laatst: l, onbekend: !l, regen });
  }

  // ---------------------------------------------------------------- voeding en verpotten
  const inGroei = iso => maand(iso) >= 3 && maand(iso) <= 9;
  const naarGroei = iso => inGroei(iso) ? iso : (maand(iso) > 9 ? +iso.slice(0, 4) + 1 : iso.slice(0, 4)) + '-03-01';
  /** Volgende keer voeding (alleen maart t/m september) of null als de plant geen voeding nodig heeft. */
  function mestStatus(data, p, vandaag) {
    const w = (p.zorg || ONBEKEND).mest;
    if (!w) return null;
    const l = laatste(data, p.id, 'mest'), v = laatste(data, p.id, 'verpot');
    let d = l ? plus(l.d, w * 7) : plus(p.sinds || vandaag, 14);
    if (v && plus(v.d, 42) > d) d = plus(v.d, 42);   // verse potgrond heeft de eerste zes weken genoeg voeding
    d = naarGroei(d < vandaag && !inGroei(vandaag) ? vandaag : d);
    return { datum: d, over: verschil(vandaag, d), laatst: l, weken: w };
  }
  /** Volgende keer verpotten: altijd in het voorjaar. null = nog nooit ingevuld. */
  function verpotStatus(data, p, vandaag) {
    const l = laatste(data, p.id, 'verpot'), jaren = (p.zorg || ONBEKEND).verpot;
    if (!l || !jaren) return null;
    let d = (+l.d.slice(0, 4) + jaren) + '-03-15';
    if (d < vandaag && maand(vandaag) > 6) d = (+vandaag.slice(0, 4) + 1) + '-03-15';
    return { datum: d, over: verschil(vandaag, d), laatst: l, jaren };
  }

  // ---------------------------------------------------------------- op reis (dash-reizen van Reizen)
  /** De reis waar je nu op moet letten: hij is bezig of begint binnen een week, en duurt minstens twee nachten. */
  const reisNu = (reizen, vandaag) => (reizen || []).filter(r => r && isDatum(r.van) && isDatum(r.tot) && r.tot >= vandaag && verschil(vandaag, r.van) <= 7 && verschil(r.van, r.tot) >= 2).sort((a, b) => a.van.localeCompare(b.van))[0] || null;
  /** Wat elke plant nodig heeft als je weg bent. vooraf = water op de dag dat je gaat is genoeg; oppas = ook dan droog voor je terug bent
      (met de dagen waarop iemand water moet geven); rest = redt het vanzelf. */
  function vakantie(data, reis, vandaag, weer) {
    const uit = { vooraf: [], oppas: [], rest: [] }, start = reis.van < vandaag ? vandaag : reis.van;
    data.planten.forEach(p => {
      const s = waterStatus(data, p, vandaag, weer), kamer = data.kamers.find(k => k.id === p.kamer) || null;
      if (s.datum > reis.tot) { uit.rest.push({ p }); return; }
      // onderweg al: tel vanaf de volgende beurt; anders geef je water vlak voor vertrek
      const dagen = []; let d = reis.van < vandaag ? (s.datum < vandaag ? vandaag : s.datum) : plus(start, interval(p, kamer, start, null).dagen);
      while (d < reis.tot && dagen.length < 60) { dagen.push(d); d = plus(d, interval(p, kamer, d, null).dagen); }
      (dagen.length ? uit.oppas : uit.vooraf).push({ p, dagen });
    });
    uit.oppas.sort((a, b) => a.dagen[0].localeCompare(b.dagen[0]));
    return uit;
  }
  /** Briefje voor de oppas, om te versturen. dag = datum → tekst. */
  function oppasBrief(data, reis, v, dag) {
    return [`Planten water geven, ${dag(reis.van)} tot ${dag(reis.tot)}`, ''].concat(v.oppas.map(({ p, dagen }) => `• ${p.naam}${waar(data, p) ? ' (' + waar(data, p) + ')' : ''}: ${dagen.map(dag).join(', ')}${hoeveel(p) ? ', ongeveer ' + hoeveel(p) : ''}. ${DROOG[(p.zorg || ONBEKEND).droog]}.`),
      ['', 'Voel eerst even aan de aarde. Nog nat? Dan een paar dagen later.']).join('\n');
  }

  // ---------------------------------------------------------------- iets gedaan
  /** Het stukje van deze persoon voor deze plant (maakt het zo nodig). */
  function mijnBeurt(data, plant, ik) {
    let b = data.beurten.find(x => x.plant === plant && x.wie === ik.id);
    if (!b) { b = { plant, wie: ik.id, naam: ik.naam, water: [], nat: [], mest: [], verpot: [] }; data.beurten.push(b); }
    ['water', 'nat', 'mest', 'verpot'].forEach(k => { b[k] = b[k] || []; });
    b.naam = ik.naam;
    return b;
  }
  function gedaan(data, plant, wat, datum, ik) {
    const b = mijnBeurt(data, plant, ik);
    if (!b[wat].includes(datum)) b[wat] = b[wat].concat(datum).sort().slice(-40);
  }
  function ongedaan(data, plant, wat, datum, ik) {
    const b = mijnBeurt(data, plant, ik);
    b[wat] = b[wat].filter(d => d !== datum);
  }
  /** De aarde was nog nat: later opnieuw kijken en de volgende keren iets langer wachten. */
  function nogNat(data, p, vandaag, ik) {
    const b = mijnBeurt(data, p.id, ik), n = Math.max(1, Math.round(interval(p, null, vandaag, null).dagen / 4));
    b.nat = b.nat.filter(x => x.d !== vandaag).concat({ d: vandaag, n }).slice(-20);
    p.corr = Math.round(clamp((p.corr || 1) * 1.1, 0.5, 2) * 100) / 100;
    return n;
  }
  const wasDroog = p => { p.corr = Math.round(clamp((p.corr || 1) * 0.9, 0.5, 2) * 100) / 100; };
  /** Beurten van vóór Samen (wie = 'ik') horen bij jou zodra je gekoppeld bent. Geeft true als er iets veranderde. */
  function verhuisIk(data, ik) {
    const oud = ik.id === 'ik' ? [] : data.beurten.filter(b => b.wie === 'ik');
    oud.forEach(b => {
      const mijn = mijnBeurt(data, b.plant, ik);
      ['water', 'mest', 'verpot'].forEach(k => { mijn[k] = [...new Set(mijn[k].concat(b[k] || []))].sort(); });
      mijn.nat = mijn.nat.concat(b.nat || []);
    });
    if (oud.length) data.beurten = data.beurten.filter(b => b.wie !== 'ik');
    return oud.length > 0;
  }

  // ---------------------------------------------------------------- plattegrond
  const COLS = 16, RIJEN = 20;   // vakjes van een halve meter
  /** Kompasrichting → kant op de tekening (0 boven, 1 rechts, 2 onder, 3 links). */
  const kantVan = (richting, noord) => (KANT.indexOf(richting) + (noord || 0)) % 4;
  const botst = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** Eerste vrije plek voor een nieuwe kamer op deze verdieping. */
  function vrijePlek(kamers, v, w, h) {
    const hier = kamers.filter(k => (k.v || 0) === v);
    for (let y = 0; y <= RIJEN - h; y++) for (let x = 0; x <= COLS - w; x++) if (!hier.some(k => botst(k, { x, y, w, h }))) return { x, y };
    return { x: 0, y: 0 };
  }
  /** Raam en afstand die horen bij een plek (rx, ry van 0 tot 1) in een kamer: het raam dat het meeste licht geeft. */
  function raamBij(k, rx, ry, noord) {
    const meters = [ry * k.h, (1 - rx) * k.w, (1 - ry) * k.h, rx * k.w].map(c => c / 2);
    const afst = m => m <= 0.6 ? 'op' : m <= 1.6 ? 'm1' : m <= 3.2 ? 'm2' : 'ver';
    const opties = (k.ramen || []).map(r => ({ raam: r, afstand: afst(meters[kantVan(r, noord)]) }));
    opties.sort((a, b) => lichtBij(b.raam, b.afstand) - lichtBij(a.raam, a.afstand));
    return opties[0] || { raam: 'geen', afstand: 'ver' };
  }
  /** Plek op de tekening bij een gekozen raam en afstand (andersom), zodat lijst en plattegrond gelijk blijven. */
  function plekBij(k, raam, afstand, noord, i) {
    const m = { op: 0.4, m1: 1.1, m2: 2.4, ver: 3.6 }[afstand] || 1.1, langs = 0.2 + ((i || 0) * 0.23) % 0.65;
    if (!KANT.includes(raam)) return { rx: langs, ry: 0.5 };
    const kant = kantVan(raam, noord), diep = clamp(m * 2 / (kant % 2 ? k.w : k.h), 0.06, 0.94);
    return [{ rx: langs, ry: diep }, { rx: 1 - diep, ry: langs }, { rx: langs, ry: 1 - diep }, { rx: diep, ry: langs }][kant];
  }

  // ---------------------------------------------------------------- herinneringen (per toestel)
  const HERINNER = { modus: '', tijd: '09:00', dagen: [6], mest: true, per: {} };   // dagen: 0 = maandag … 6 = zondag
  const TIJD = /^(0[6-9]|1\d|2[01]):[0-5]\d$/;
  const instelling = o => { const i = Object.assign({}, HERINNER, o || {}); if (!TIJD.test(i.tijd)) i.tijd = HERINNER.tijd; return i; };
  const weekdag = iso => (naarDag(iso) + 3) % 7;
  /** Dichtstbijzijnde waterdag, hooguit drie dagen eerder of later en nooit in het verleden. */
  function waterdag(datum, dagen, vandaag) {
    if (!dagen.length) return datum;
    for (const n of [0, -1, 1, -2, 2, -3, 3, 4, 5, 6, 7]) { const d = plus(datum, n); if (d >= vandaag && dagen.includes(weekdag(d))) return d; }
    return datum;
  }
  const opsomming = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
  const namenKort = l => l.length > 4 ? l.slice(0, 3).join(', ') + ` en nog ${l.length - 3}` : opsomming(l);
  /** Op welke dagen er een melding komt: op de dag zelf, en als er niets gebeurt na 1, 3 en 7 dagen nog eens. */
  function meldDagen(datum, vandaag) {
    const komend = [0, 1, 3, 7].map(n => plus(datum, n)).filter(d => d >= vandaag);
    return komend.length ? komend : [0, 7].map(n => plus(vandaag, n));
  }
  /** De dag waarop je het echt doet: met een vaste waterdag schuift hij daarheen; dorstige planten kunnen daar niet op wachten. */
  const opWaterdag = (datum, om, inst, vandaag) => inst.modus !== 'week' || om < 6 ? datum : waterdag(datum < vandaag ? vandaag : datum, inst.dagen, vandaag);
  function wanneer(data, p, inst, vandaag, weer) {
    const s = waterStatus(data, p, vandaag, weer);
    return opWaterdag(s.datum, s.dagen, inst, vandaag);
  }
  /** Meldingen voor de app (W2.publish 'herinneringen-planten'): [{id, titel, tekst, datum, tijd, open}]. */
  function herinneringen(data, instRuw, vandaag, weer) {
    const inst = instelling(instRuw), uit = [], perDag = {};
    if (!inst.modus || inst.modus === 'uit') return uit;
    data.planten.forEach(p => {
      const eigen = inst.per[p.id] || {};
      if (inst.modus === 'plant' && eigen.uit) return;
      const m = inst.mest ? mestStatus(data, p, vandaag) : null;
      meldDagen(wanneer(data, p, inst, vandaag, weer), vandaag).forEach(d => {
        const voeding = !!(m && m.datum <= d);
        if (inst.modus === 'plant') uit.push({ id: 'plant-' + p.id, titel: `💧 ${p.naam}`, tekst: 'Voel even aan de aarde en geef water' + (voeding ? ', met voeding' : ''), datum: d, tijd: TIJD.test(eigen.tijd) ? eigen.tijd : inst.tijd, open: 'planten/index.html' });
        else (perDag[d] = perDag[d] || []).push(p.naam + (voeding ? ' (met voeding)' : ''));
      });
    });
    Object.keys(perDag).sort().forEach(d => uit.push({ id: 'planten-dag', titel: perDag[d].length === 1 ? '💧 1 plant heeft water nodig' : `💧 ${perDag[d].length} planten hebben water nodig`, tekst: namenKort(perDag[d]), datum: d, tijd: inst.tijd, open: 'planten/index.html' }));
    if (inst.mest) data.planten.forEach(p => { const v = verpotStatus(data, p, vandaag); if (v && v.over >= 0) uit.push({ id: 'verpot-' + p.id, titel: `🪴 ${p.naam} verpotten`, tekst: `De vorige keer was in ${v.laatst.d.slice(0, 4)}. Nu is een goed moment.`, datum: v.datum, tijd: inst.tijd, open: 'planten/index.html' }); });
    return uit.sort((a, b) => a.datum.localeCompare(b.datum)).slice(0, 150);
  }
  // ---------------------------------------------------------------- agenda en widget (native 25)
  const AGENDA_DAGEN = 56;
  /** Alle waterbeurten van één plant tot en met 'eind': [{d, voeding}]. Na de eerste keer rekent hij door met het schema van die dag. */
  function beurtenVooruit(data, p, inst, vandaag, weer, eind) {
    const kamer = data.kamers.find(k => k.id === p.kamer) || null, uit = [];
    const m = inst.mest ? mestStatus(data, p, vandaag) : null;
    let mest = m ? m.datum : null, d = wanneer(data, p, inst, vandaag, weer);
    if (d < vandaag) d = vandaag;
    while (d <= eind) {
      const voeding = !!mest && inGroei(d) && mest <= d;
      if (voeding) mest = plus(d, m.weken * 7);
      uit.push({ d, voeding });
      const om = interval(p, kamer, d, null).dagen, na = opWaterdag(plus(d, om), om, inst, plus(d, 1));
      d = na;
    }
    return uit;
  }
  /** Afspraken voor de komende acht weken: [{k, titel, tekst, datum, tijd}]; één per dag, met alle planten van die dag. */
  function agendaPlan(data, instRuw, vandaag, weer) {
    const inst = instelling(instRuw), eind = plus(vandaag, AGENDA_DAGEN), dagen = {}, uit = [];
    data.planten.forEach(p => beurtenVooruit(data, p, inst, vandaag, weer, eind).forEach(b => (dagen[b.d] = dagen[b.d] || []).push({ p, voeding: b.voeding })));
    Object.keys(dagen).sort().forEach(d => uit.push({
      k: 'water@' + d, datum: d, tijd: inst.tijd, titel: '💧 Water: ' + namenKort(dagen[d].map(x => x.p.naam)),
      tekst: dagen[d].map(({ p, voeding }) => [p.naam, waar(data, p), hoeveel(p) && 'ongeveer ' + hoeveel(p), voeding && 'met voeding'].filter(Boolean).join(', ')).join('\n')
    }));
    if (inst.mest) data.planten.forEach(p => { const v = verpotStatus(data, p, vandaag); if (v && v.datum >= vandaag && v.datum <= eind) uit.push({ k: 'verpot-' + p.id, datum: v.datum, tijd: inst.tijd, titel: `🪴 ${p.naam} verpotten`, tekst: waar(data, p) }); });
    return uit;
  }
  const waar = (data, p) => (data.kamers.find(k => k.id === p.kamer) || {}).naam || '';
  /** Voor de widget: [{i, n, d, s}] op volgorde van wat het eerst water moet. De widget rekent zelf uit hoeveel dagen dat nog is. */
  const widgetRijen = (data, vandaag, weer) => data.planten.map(p => ({ i: p.id, n: p.naam, d: waterStatus(data, p, vandaag, weer).datum, s: [waar(data, p), hoeveel(p)].filter(Boolean).join(' · ') })).sort((a, b) => a.d.localeCompare(b.d) || a.n.localeCompare(b.n, 'nl')).slice(0, 80);
  /** Voor de kaart op het overzicht: [{naam, datum}] van wat het eerst water moet. */
  const samenvatting = (data, vandaag, weer) => data.planten.map(p => ({ naam: p.naam, datum: waterStatus(data, p, vandaag, weer).datum })).sort((a, b) => a.datum.localeCompare(b.datum)).slice(0, 30);

  // ---------------------------------------------------------------- Claude: welke plant is dit?
  const GIFNIV = { type: 'integer', description: '0 niet bekend als giftig, 1 kan irriteren of misselijk maken, 2 giftig. Weglaten als je het niet zeker weet.' };
  const POTVELDEN = {
    pot_cm: { type: 'integer', description: 'Geschatte doorsnee van de pot aan de bovenrand, in hele centimeters. Vergelijk met iets waarvan je de maat kent (pen, bankpas, blikje, tegel, stopcontact), anders met de gebruikelijke bladmaat van deze soort. Weglaten als de pot niet te zien is.' },
    pot_waaraan: { type: 'string', description: 'Waarmee je de pot vergeleek, in een paar woorden ("de pen ernaast", "de bladeren").' },
    pot_zeker: { type: 'number', description: 'Hoe zeker ben je van de potmaat, van 0 tot 1? Zonder voorwerp ernaast hooguit 0,5.' },
    pot_terracotta: { type: 'boolean', description: 'Staat de plant rechtstreeks in een ongeglazuurde pot van terracotta?' }
  };
  const POT_TOOL = { name: 'pot', description: 'Hoe groot de pot op de foto is.', input_schema: { type: 'object', properties: POTVELDEN } };
  const potVraag = p => `Op de foto staat een ${[p.soort, p.latijn && `(${p.latijn})`].filter(Boolean).join(' ')}. Hoe groot is de pot? Vul de tool "pot" in. Is de pot niet te zien, laat pot_cm dan weg.`;
  /** Potmaat uit het antwoord: {cm, zeker, waaraan, terra} of null als de pot niet te zien was. */
  function potUit(inp) {
    const cm = getal(inp && inp.pot_cm, 4, 80, null);
    if (cm == null) return null;
    return { cm, zeker: Number.isFinite(+inp.pot_zeker) ? clamp(+inp.pot_zeker, 0, 1) : 0.4, waaraan: str(inp.pot_waaraan, 60), terra: inp.pot_terracotta === true };
  }
  const PLANT_TOOL = {
    name: 'plant', description: 'Welke plant er op de foto staat en hoe je hem verzorgt.',
    input_schema: { type: 'object', properties: {
      is_plant: { type: 'boolean', description: 'Staat er een levende plant op de foto?' },
      naam: { type: 'string', description: 'Gangbare Nederlandse naam ("Gatenplant").' },
      latijn: { type: 'string', description: 'Latijnse naam: geslacht en soort, zonder cultivar.' },
      zeker: { type: 'number', description: 'Hoe zeker ben je, van 0 tot 1? Wees eerlijk.' },
      andere: { type: 'array', items: { type: 'object', properties: { naam: { type: 'string' }, latijn: { type: 'string' } }, required: ['naam', 'latijn'] }, description: 'Tot 3 andere planten die het ook kunnen zijn.' },
      gezien: { type: 'string', description: 'Eén zin: waaraan herken je hem?' },
      licht_van: { type: 'integer', description: '1 donker, 2 halfschaduw, 3 licht zonder felle zon, 4 volle zon: het minste licht waar hij het goed doet.' },
      licht_tot: { type: 'integer', description: 'Het meeste licht waar hij het goed doet (1–4).' },
      water_zomer: { type: 'integer', description: 'Dagen tussen twee keer water in de zomer, in een gewone pot in een Nederlandse woonkamer.' },
      water_winter: { type: 'integer', description: 'Hetzelfde in de winter.' },
      droog: { type: 'string', enum: Object.keys(DROOG), description: 'nat = niet laten uitdrogen, boven = bovenste laag droog, half = halve pot droog, heel = helemaal droog.' },
      voeding_weken: { type: 'integer', description: 'Weken tussen twee keer voeding in het groeiseizoen; 0 = niet nodig.' },
      verpot_jaren: { type: 'integer', description: 'Om de hoeveel jaar verpotten.' },
      sproeien: { type: 'integer', description: '0 niet nodig, 1 vindt hij fijn, 2 graag.' },
      ...POTVELDEN,
      plek: { type: 'string', description: 'Beste plek in huis, één korte zin.' },
      tip: { type: 'string', description: 'Eén handige tip, kort.' },
      giftig_kind: GIFNIV, giftig_kat: GIFNIV, giftig_hond: GIFNIV
    }, required: ['is_plant', 'naam', 'latijn', 'zeker'] }
  };
  const plantVraag = () => 'Welke kamer-, balkon- of tuinplant staat er op deze foto? Kijk naar bladvorm, tekening, stengel, bloem en groeiwijze. Vul de tool "plant" in, in gewoon Nederlands. Twijfel je, zet zeker dan laag en noem de andere mogelijkheden. Schat ook hoe groot de pot is, als die te zien is.';
  /** Vraag als de gebruiker zelf een naam typt die niet in de lijst staat. */
  const naamVraag = naam => `Iemand heeft deze plant in huis: «${str(naam, 80)}». Vul de tool "plant" in met de verzorging, in gewoon Nederlands. Bestaat er geen plant met die naam, zet is_plant dan op false.`;
  const gifUit = v => v == null ? null : getal(v, 0, 2, null);
  /** Verzorging uit het antwoord van Claude. Staat de soort in onze eigen lijst, dan gaat die lijst voor. */
  function zorgUit(inp) {
    const s = soortBij('', inp.latijn);
    if (s) return zorgVan(s);
    const a = getal(inp.licht_van, 1, 4, 2), b = getal(inp.licht_tot, 1, 4, 3);
    const zomer = getal(inp.water_zomer, 1, 60, ONBEKEND.zomer);
    return {
      licht: [Math.min(a, b), Math.max(a, b)], zomer, winter: getal(inp.water_winter, 1, 90, Math.round(zomer * 1.7)),
      droog: Object.prototype.hasOwnProperty.call(DROOG, inp.droog) ? inp.droog : 'boven', mest: getal(inp.voeding_weken, 0, 26, 4), verpot: getal(inp.verpot_jaren, 1, 10, 2),
      gif: { kind: gifUit(inp.giftig_kind), kat: gifUit(inp.giftig_kat), hond: gifUit(inp.giftig_hond) },
      sproei: getal(inp.sproeien, 0, 2, 0), plek: str(inp.plek, 160), tip: str(inp.tip, 200), bron: 'claude'
    };
  }
  function plantUit(inp) {
    inp = inp || {};
    const s = soortBij('', inp.latijn), zeker = Number.isFinite(+inp.zeker) ? clamp(+inp.zeker, 0, 1) : 0.5;
    return {
      isPlant: inp.is_plant !== false && !!(str(inp.naam) || str(inp.latijn)), zeker, soort: s ? s.naam : str(inp.naam, 60) || str(inp.latijn, 60), latijn: str(inp.latijn, 80),
      emoji: s ? s.emoji : '🪴', gezien: str(inp.gezien, 200), zorg: zorgUit(inp), pot: potUit(inp),
      andere: (Array.isArray(inp.andere) ? inp.andere : []).map(a => ({ naam: str(a && a.naam, 60), latijn: str(a && a.latijn, 80) })).filter(a => a.naam).slice(0, 3)
    };
  }

  // ---------------------------------------------------------------- Claude: wat is er mis?
  const MIS_TOOL = {
    name: 'diagnose', description: 'Wat er met de plant aan de hand is en wat je kunt doen.',
    input_schema: { type: 'object', properties: {
      gezond: { type: 'boolean', description: 'Ziet de plant er gezond uit?' },
      kop: { type: 'string', description: 'De waarschijnlijkste oorzaak in een paar woorden ("Te veel water", "Spint").' },
      zeker: { type: 'number', description: '0 tot 1.' },
      uitleg: { type: 'string', description: 'Wat je ziet en waarom dat hierop wijst, 2 of 3 zinnen.' },
      doen: { type: 'array', items: { type: 'string' }, description: 'Stappen die je nu doet, hooguit 5, kort.' },
      nakijken: { type: 'string', description: 'Waaraan kan de eigenaar zelf controleren of dit klopt?' },
      water: { type: 'string', enum: ['minder', 'gelijk', 'meer'], description: 'Moet er voortaan minder, even veel of meer water?' },
      besmettelijk: { type: 'boolean', description: 'Moet hij apart van andere planten staan?' }
    }, required: ['gezond', 'kop', 'zeker', 'uitleg', 'doen', 'water'] }
  };
  function misVraag(data, p, vandaag, klacht) {
    const n = lichtVan(p), i = interval(p, null, vandaag, null);
    const water = beurtenVan(data, p.id).flatMap(b => b.water || []).sort().slice(-6);
    return ['Op de foto staat een ' + [p.soort, p.latijn && `(${p.latijn})`].filter(Boolean).join(' ') + '. Kijk of er iets mis is.',
      `Vandaag: ${vandaag}. Licht op zijn plek: ${n == null ? 'onbekend' : LICHT[Math.round(n)].toLowerCase()}.`,
      `Laatste keren water: ${water.length ? water.join(', ') : 'onbekend'}. Schema nu: om de ${i.dagen} dagen.`,
      p.warm ? 'Hij staat naast de verwarming.' : '', p.pot ? `Pot: ${p.pot} cm.` : '',
      klacht ? `De eigenaar zegt: «${str(klacht, 400)}»` : '',
      'Vul de tool "diagnose" in, in gewoon Nederlands. Is het niet goed te zien, zet zeker dan laag en zeg wat je nog zou willen zien.'].filter(Boolean).join('\n');
  }
  function misUit(inp, vandaag) {
    inp = inp || {};
    return {
      d: vandaag, gezond: inp.gezond === true, kop: str(inp.kop, 80) || 'Niet duidelijk', zeker: Number.isFinite(+inp.zeker) ? clamp(+inp.zeker, 0, 1) : 0.5, uitleg: str(inp.uitleg, 600),
      doen: (Array.isArray(inp.doen) ? inp.doen : []).map(x => str(x, 160)).filter(Boolean).slice(0, 5), nakijken: str(inp.nakijken, 240),
      water: ['minder', 'meer'].includes(inp.water) ? inp.water : 'gelijk', besmettelijk: inp.besmettelijk === true
    };
  }

  // ---------------------------------------------------------------- opslag en delen
  const leegData = o => { const d = Object.assign({}, o || {}); ['planten', 'kamers', 'beurten'].forEach(k => { d[k] = Array.isArray(d[k]) ? d[k] : []; }); d.huis = Object.assign({ noord: 0 }, d.huis); return d; };
  /** Gegevens → losse stukjes voor Samen (en terug): p: plant, k: kamer, b: beurten van één persoon bij één plant, huis. */
  const naarStukjes = d => Object.fromEntries([].concat(d.planten.map(p => ['p:' + p.id, p]), d.kamers.map(k => ['k:' + k.id, k]), d.beurten.map(b => [`b:${b.plant}:${b.wie}`, b]), d.kamers.length ? [['huis', d.huis]] : []));
  function uitStukjes(map) {
    const van = k => Object.entries(map).filter(([id, v]) => id.startsWith(k + ':') && v).map(([, v]) => JSON.parse(JSON.stringify(v)));
    const planten = van('p'), ids = new Set(planten.map(p => p.id));
    return leegData({ planten, kamers: van('k'), beurten: van('b').filter(b => ids.has(b.plant)), huis: map.huis ? Object.assign({}, map.huis) : undefined });
  }
  /** Beurten van de anderen erbij (startscherm: Samen is opgehaald, maar Planten is niet geopend). Verandert niets aan data. */
  function metAnderen(data, uitSamen) {
    const beurten = new Map(data.beurten.map(b => [b.plant + ':' + b.wie, b]));
    Object.entries(uitSamen || {}).forEach(([id, w]) => { const b = w && w.o; if (id.startsWith('b:') && b && !beurten.has(b.plant + ':' + b.wie)) beurten.set(b.plant + ':' + b.wie, b); else if (id.startsWith('b:') && b) { const h = beurten.get(b.plant + ':' + b.wie); beurten.set(b.plant + ':' + b.wie, Object.assign({}, h, { water: [...new Set((h.water || []).concat(b.water || []))], mest: [...new Set((h.mest || []).concat(b.mest || []))] })); } });
    return Object.assign({}, data, { beurten: [...beurten.values()] });
  }

  // ---------------------------------------------------------------- doorstroom naar de boodschappenlijst (samen/stroom.js)
  const VOORAF = { voeding: 3, potgrond: 7 };   // zoveel dagen van tevoren op de lijst
  const VOEDING = { key: 'planten:voeding', tekst: 'Plantenvoeding', van: 'planten', cat: 'overig', lijkt: /planten ?(voeding|mest)|pokon/ };
  /** Welke planten hebben binnen zoveel dagen voeding nodig: [{p, over}], eerste eerst. */
  const mestBinnen = (data, vandaag, dagen) => data.planten.map(p => ({ p, m: mestStatus(data, p, vandaag) })).filter(x => x.m && x.m.over <= dagen).map(x => ({ p: x.p, over: x.m.over })).sort((a, b) => a.over - b.over);
  const voorWie = l => namenKort(l.map(x => x.p.naam));
  const voedingWens = l => Object.assign({ reden: l.length ? 'Voeding voor ' + voorWie(l) : 'Is op' }, VOEDING);
  /** Wat Planten binnenkort nodig heeft uit de winkel. Verpotten is eens per jaar, dus potgrond heeft een eigen stand per jaar. */
  function boodschappen(data, vandaag) {
    const uit = [], mest = mestBinnen(data, vandaag, VOORAF.voeding);
    if (mest.length) uit.push(voedingWens(mest));
    const pot = data.planten.map(p => ({ p, v: verpotStatus(data, p, vandaag) })).filter(x => x.v && x.v.over <= VOORAF.potgrond);
    if (pot.length) uit.push({ key: 'planten:potgrond:' + vandaag.slice(0, 4), tekst: 'Potgrond', reden: voorWie(pot) + ' verpotten', van: 'planten', cat: 'overig', lijkt: /potgrond|potaarde/ });
    return uit;
  }

  /** Kaart op het overzicht en meldingen bijwerken (planten-pagina en startscherm). */
  function bijwerken(uitSamen) {
    const D = root.W2D;
    if (!D || !D.get('planten', null)) return;
    const vandaag = D.date.today(), weer = root.W2Weer ? weerVan(root.W2Weer.laatste(D), vandaag) : null;
    const data = metAnderen(leegData(D.get('planten', null)), uitSamen);
    D.set('dash-planten', samenvatting(data, vandaag, weer));
    if (root.W2Stroom && root.Samen) root.W2Stroom.nodig(root.Samen, boodschappen(data, vandaag), vandaag);
    if (!(root.W2 && root.W2.publish)) return;
    const nu = new Date(), klok = String(nu.getHours()).padStart(2, '0') + ':' + String(nu.getMinutes()).padStart(2, '0');
    const eerder = new Set(D.get('planten-gemeld', []) || []);
    // Wat nu pas voor vandaag klaargezet wordt terwijl de tijd al voorbij is, niet meteen melden: je zit al in de app.
    const lijst = herinneringen(data, D.get('planten-herinnering', null), vandaag, weer).filter(h => h.datum !== vandaag || h.tijd > klok || eerder.has(h.id + '@' + h.datum));
    D.set('planten-gemeld', lijst.map(h => h.id + '@' + h.datum));
    root.W2.publish('herinneringen-planten', lijst);
    root.W2.publish('planten', { rijen: widgetRijen(data, vandaag, weer) });
    const her = D.get('planten-herinnering', null) || {};
    if (her.agenda && root.W2.agenda && root.W2.agenda.status() === 'ok') root.W2.agenda.zet(her.agenda.id, agendaPlan(data, her, vandaag, weer));
  }

  const api = { SOORTEN, LICHT, DROOG, RAMEN, AFSTAND, GIF, KANT, COLS, RIJEN, ONBEKEND, HERINNER, N, plus, verschil, soortBij, zoekSoort, zorgVan, lichtBij, lichtVan, lichtOordeel, lichtFactor, beterePlek,
    weerVan, interval, laatste, waterStatus, reisNu, vakantie, oppasBrief, mestStatus, verpotStatus, mijnBeurt, gedaan, ongedaan, nogNat, wasDroog, verhuisIk, kantVan, vrijePlek, raamBij, plekBij, instelling, waterdag, weekdag, herinneringen, samenvatting,
    potFactor, hoeveel, POT_TOOL, potVraag, potUit, agendaPlan, widgetRijen,
    PLANT_TOOL, plantVraag, naamVraag, plantUit, MIS_TOOL, misVraag, misUit, leegData, naarStukjes, uitStukjes, metAnderen, bijwerken, boodschappen, mestBinnen, voedingWens, VOEDING };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  const W = () => root.W2AI;
  api.ai = {
    klaar: () => !!(W() && W().klaar()),
    instellen: () => W() ? W().instellen('Claude herkent je planten op een foto en kijkt mee als er iets mis is. ± 1 à 2 cent per foto.') : false,
    herken: async foto => plantUit(await W().tool({ tool: PLANT_TOOL, tekst: plantVraag(), foto, max_tokens: 1200 })),
    opNaam: async naam => plantUit(await W().tool({ tool: PLANT_TOOL, tekst: naamVraag(naam), max_tokens: 1200 })),
    pot: async (p, foto) => potUit(await W().tool({ tool: POT_TOOL, tekst: potVraag(p), foto, max_tokens: 400 })),
    mis: async (data, p, vandaag, foto, klacht) => misUit(await W().tool({ tool: MIS_TOOL, tekst: misVraag(data, p, vandaag, klacht), foto, max_tokens: 1400 }), vandaag)
  };
  root.Planten = api;
})(typeof window !== 'undefined' ? window : globalThis);
