// Fitness: een logboek uit je notities plakken en importeren (idee van Robin, feedback 14 dec 2026).
// Los te testen (tests/fitness-import.test.js). In de pagina window.FitImport; gebruikt window.Fit (logica.js) als die er is.
//
// Wat hij leest (zoals mensen het in hun notities bijhouden):
//   Day 1                      ← kopje: wordt de naam van de training (Cycle 16, Extra … worden overgeslagen)
//   Incline bench              ← een regel zonder datum = de naam van een oefening
//   4/10 91,4: 7!x91,3 finally - 6x91,3 - 13!x71,3
//     datum (d/m, d-m, d/m/jj of d/m/jjjj), dan je lichaamsgewicht of ?, een : of ;, en de sets: herhalingen x gewicht,
//     gescheiden door een streepje. Een ! (record) mag overal staan; 7,75 herhalingen = 7 hele en 1 halve.
//     "dropset 5x51,3" hoort bij de set ervoor; "cr" of "cheat" = cheat reps (genoteerd, tellen niet mee).
//     Sets die hij niet snapt (x86, ?x81,3, tfx20, 2xtf) slaat hij over; ze staan in het overzicht vóór je importeert.
//   Measurements               ← vanaf hier metingen: een datum op een eigen regel, daaronder Weight/Gewicht, Waist/Taille,
//   21/9/24                      Chest/Borst, Arm, Thigh/Been, Hip/Heup (eerste getal telt) of alleen een gewicht (bv. 90,5kg).
//   Waist: 95cm
// Een datum zonder jaar is de laatste keer dat die dag voorbijkwam (nooit in de toekomst); in de metingen loopt het
// jaar door vanaf de vorige datum met een jaar erbij.
(function (root) {
  'use strict';
  const MAAND = { jan: 1, feb: 2, mrt: 3, mar: 3, maa: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12 };
  const num = s => parseFloat(String(s).replace(',', '.'));
  const pad = n => String(n).padStart(2, '0');
  const dagKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const geldigeDag = (j, m, d) => { const x = new Date(j, m - 1, d, 12); return x.getFullYear() === j && x.getMonth() === m - 1 && x.getDate() === d ? x : null; };

  const geldigDM = (d, m) => d >= 1 && d <= 31 && m >= 1 && m <= 12;
  /** Datum met of zonder jaar → Date (12:00), of null. jaarHint: het jaar van de vorige datum (metingen). */
  function maakDatum(d, m, j, nu, hint) {
    d = +d; m = +m;
    if (!geldigDM(d, m)) return null;
    const vandaag = new Date(nu);
    const voorbij = y => { const x = geldigeDag(y, m, d); return x && x <= vandaag ? x : null; };   // nooit in de toekomst (tikfout)
    if (j != null && j !== '') { j = +j; return voorbij(j < 100 ? j + 2000 : j); }
    return (hint && voorbij(hint.j + (m < hint.m ? 1 : 0))) || voorbij(vandaag.getFullYear()) || voorbij(vandaag.getFullYear() - 1);
  }
  // "26/8", "25-9", "21/9/24", "29/1/26" aan het begin van een regel
  const DATUM_RE = /^\s*(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2}|\d{4}))?(?![\d,.])/;
  // "13 feb" aan het begin van een regel
  const DATUM_WOORD_RE = /^\s*(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s*(\d{4})?\s*$/i;

  /** Eén set-stuk ("7!x91,3 finally", "cr 8x60", "11,75!x71,3") → { reps, half, kg, cheat, notitie } of null. */
  function leesSet(stuk) {
    const s = stuk.replace(/!/g, '').replace(/(\d)\?/g, '$1');
    const m = /(\d+(?:[.,]\d+)?)\s*(?:\(\s*\d+\s*\))?\s*[x×*]\s*(\d+(?:[.,]\d+)?)/i.exec(s);
    if (!m) return null;
    const r = num(m[1]), kg = num(m[2]);
    if (!(r > 0 && r <= 200) || !(kg >= 0 && kg <= 1000)) return null;
    const set = maakSet(r, kg, s);
    const rest = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
    if (rest) set.notitie = rest.slice(0, 80);
    if (/!/.test(stuk)) set.pr = 1;
    return set.reps > 0 ? set : null;
  }
  /** Herhalingen (7,75 = 7 hele en een halve) en gewicht; cr/cheat = cheat reps. */
  function maakSet(r, kg, s) {
    const heel = Math.floor(r), deel = r - heel;
    const set = { kg: Math.round(kg * 100) / 100, reps: heel };
    if (deel >= .25) { set.half = 1; set.halfDeel = Math.round(deel * 100) + '%'; }
    if (/\b(cr|cheat)/i.test(s)) set.cheat = 1;
    return set;
  }

  /** Wat vóór de : of ; staat: je lichaamsgewicht (30–300), een ? (onbekend) of een notitie. */
  function regelKop(rest) {
    const k = /^\s*([^:;]*?)\s*[:;]\s*(.*)$/.exec(rest);
    if (!k) return { lg: null, tekst: rest, kop: '' };
    const g = /^(\d{2,3}(?:[.,]\d+)?)$/.exec(k[1].trim());
    if (g && num(g[1]) >= 30 && num(g[1]) <= 300) return { lg: num(g[1]), tekst: k[2], kop: '' };
    return { lg: null, tekst: k[2], kop: k[1].trim() === '?' ? '' : k[1] };
  }
  /** Een trainingsregel na de datum: "91,4: 7!x91,3 - 6x91,3" → { kg, sets, notitie, fout:[…] }. */
  function leesRegel(rest) {
    const { lg, tekst, kop } = regelKop(rest);
    const sets = [], fout = [], notities = [];
    if (kop.trim()) notities.push(kop.trim());
    for (const stuk of tekst.split(/\s+-\s*|\s*-\s+|\s*–\s*/).map(x => x.trim()).filter(Boolean)) {
      const set = leesSet(stuk);
      if (!set) { if (/\d|tf/i.test(stuk)) fout.push(stuk); else notities.push(stuk); continue; }
      if (/drop/i.test(stuk) && sets.length) { const v = sets[sets.length - 1]; (v.drop = v.drop || []).push({ kg: set.kg, reps: set.reps }); continue; }
      sets.push(set);
    }
    return { lg, sets, notitie: notities.join(' · ').slice(0, 200), fout };
  }

  const KOP_OVERSLAAN = /^(cycle|cyclus|week|blok|block|extra|notes?|notities?|prs?|ffmi)\b/i;
  const KOP_DAG = /^(day|dag)\s*\d+\b/i;
  const KOP_METING = /^(measurements?|metingen|maten|omvang|body)\b/i;
  const BEREIK = { kg: [30, 300], taille: [40, 200], borst: [50, 200], arm: [15, 80], been: [30, 120], heup: [50, 200] };
  const MAAT = [
    ['kg', /^(weight|gewicht|week average|weekgemiddelde|day weight)\b/i], ['taille', /^(waist|taille|middel)\b/i], ['borst', /^(chest|borst)\b/i],
    ['arm', /^(arms?|bovenarm)\b/i], ['been', /^(thighs?|tigh|tights|bovenbeen|been|dij)\b/i], ['heup', /^(hips?|heup)/i]
  ];

  /**
   * Lees een geplakt logboek. Geeft { trainingen:[{dag, naam, lg, oefeningen:[{naam, sets, notitie}]}],
   * metingen:[{dag, kg?, taille?, …}], overgeslagen:[regel], namen:{naam: aantal keer} }.
   */
  function lees(tekst, opt) {
    opt = opt || {};
    const regels = String(tekst || '').replace(/\r/g, '').split('\n');
    const z = { nu: opt.nu || Date.now(), perDag: new Map(), metingen: new Map(), overgeslagen: [], namen: {}, oef: '', dagNaam: '', modus: 'training', mDag: null, hint: null };
    z.meting = (dag, veld, w) => { const m = z.metingen.get(dag) || { dag }; if (m[veld] == null) m[veld] = w; z.metingen.set(dag, m); };
    for (const ruw of regels) {
      const r = ruw.replace(/\u00a0/g, ' ').trim();
      if (!r) continue;
      if (KOP_METING.test(r) && !DATUM_RE.test(r)) { z.modus = 'meting'; z.mDag = null; continue; }
      if (z.modus === 'meting') leesMetingRegel(z, r);
      else leesTrainingRegel(z, r);
    }
    const trainingen = [...z.perDag.values()].sort((a, b) => a.dag < b.dag ? -1 : 1)
      .map(t => ({ dag: t.dag, naam: t.namen.join(' + ') || 'Training', lg: t.lg, oefeningen: t.oefeningen }));
    return { trainingen, metingen: [...z.metingen.values()].sort((a, b) => a.dag < b.dag ? -1 : 1), overgeslagen: z.overgeslagen, namen: z.namen };
  }
  /** Een datumregel in het metingen-deel: zet z.mDag. Geeft true als de regel daarmee af is. */
  function metingDatum(z, r) {
    const dm = DATUM_RE.exec(r), dw = DATUM_WOORD_RE.exec(r);
    let d = null;
    if (dm && !/[a-z]{3,}/i.test(r.slice(dm[0].length).replace(/^\s*$/, '')) && /^[\s\d/.,-]*$/.test(r)) d = maakDatum(dm[1], dm[2], dm[3], z.nu, z.hint);
    else if (dw && MAAND[dw[2].toLowerCase().slice(0, 3)]) d = maakDatum(dw[1], MAAND[dw[2].toLowerCase().slice(0, 3)], dw[3], z.nu, z.hint);
    if (dm && !d && /^[\s\d/.,-]*$/.test(r)) { z.overgeslagen.push(r); z.mDag = null; return true; }
    if (d) { z.mDag = dagKey(d); z.hint = { j: d.getFullYear(), m: d.getMonth() + 1 }; return true; }
    return false;
  }
  const alleenGewicht = r => { const a = /^(\d{2,3}(?:[.,]\d+)?)\s*(kg)?\s*!*$/i.exec(r); return a && num(a[1]) >= 30 && num(a[1]) <= 300 ? num(a[1]) : 0; };
  /** Een regel in het metingen-deel (datum, gewicht of een maat). */
  function leesMetingRegel(z, r) {
    if (metingDatum(z, r)) return;
    if (!z.mDag) { if (/\d/.test(r)) z.overgeslagen.push(r); return; }
    // "90,5kg" of "91,3" op een eigen regel = gewicht
    const kg = alleenGewicht(r);
    if (kg) { z.meting(z.mDag, 'kg', kg); return; }
    if (/\d\s*mm\b/i.test(r) || /%/.test(r)) { z.overgeslagen.push(r); return; }
    if (maatRegel(z, r)) return;
    if (/\d/.test(r)) z.overgeslagen.push(r);
  }
  /** "Waist: 95cm" en dergelijke: de maat bewaren als het getal binnen het bereik ligt. true = bewaard. */
  function maatRegel(z, r) {
    const maat = MAAT.find(([, re]) => re.test(r));
    const getal = /(\d{2,3}(?:[.,]\d+)?)/.exec(r.replace(/^[^:]*?(\d)/, '$1'));
    if (!maat || !getal) return false;
    const w = num(/(\d{2,3}(?:[.,]\d+)?)/.exec(r.slice(r.search(/\d/)))[1]);
    const [lo, hi] = BEREIK[maat[0]];
    if (!(w >= lo && w <= hi)) return false;
    z.meting(z.mDag, maat[0], w);
    return true;
  }
  /** Een regel in het trainingsdeel: kop, oefening of een datum met sets. */
  function leesTrainingRegel(z, r) {
    const dm = DATUM_RE.exec(r);
    if (!dm) { kopOfOefening(z, r); return; }
    const d = maakDatum(dm[1], dm[2], dm[3], z.nu);
    if (!d) { z.overgeslagen.push(r); return; }
    const x = leesRegel(r.slice(dm[0].length));
    const dag = dagKey(d), oef = z.oef;
    if (x.lg) z.meting(dag, 'kg', x.lg);
    x.fout.forEach(f => z.overgeslagen.push(dag + ' ' + (oef || '?') + ': ' + f));
    if (!oef || !x.sets.length) { if (!x.sets.length && !x.lg && !x.fout.length) z.overgeslagen.push(r); return; }
    oefeningErbij(z, dag, oef, x);
  }
  /** Een regel zonder datum: een kopje (Day 1), iets om over te slaan, of de naam van een oefening. */
  function kopOfOefening(z, r) {
    if (KOP_DAG.test(r)) { z.dagNaam = r.replace(/\s+/g, ' ').slice(0, 30); z.oef = ''; return; }
    if (KOP_OVERSLAAN.test(r) || r.length > 60) return;
    z.oef = r.replace(/\s+/g, ' ').replace(/[:.]$/, '').slice(0, 50);
  }
  function oefeningErbij(z, dag, oef, x) {
    const t = z.perDag.get(dag) || { dag, namen: [], lg: null, oefeningen: [] };
    if (z.dagNaam && !t.namen.includes(z.dagNaam)) t.namen.push(z.dagNaam);
    if (x.lg && !t.lg) t.lg = x.lg;
    t.oefeningen.push({ naam: oef, sets: x.sets, notitie: x.notitie });
    z.perDag.set(dag, t);
    z.namen[oef] = (z.namen[oef] || 0) + 1;
  }

  function importMeting(m, datum, uid, metingen, zonderKg) {
    const x = { datum };
    ['kg', 'taille', 'borst', 'arm', 'been', 'heup'].forEach(k => { if (m[k] != null) x[k] = m[k]; });
    // zonder gewicht toont Fitness een meting niet (grafieken rekenen met kg): niet bedenken, wel melden
    if (x.kg != null) metingen.push({ id: uid(), m: x });
    else if (Object.keys(x).length > 1) zonderKg.push(m.dag);
  }
  /** De dagen met al een training of meting (die worden overgeslagen). */
  function alBewaard(opt) {
    const dagVan = ms => dagKey(new Date(ms));
    return { heb: new Set((opt.bestaand || []).map(t => dagVan(t.start))), hebM: new Set((opt.metBestaand || []).map(m => dagVan(m.datum))) };
  }
  /** Een gelezen oefening zoals Fitness hem bewaart (spiergroep gegokt uit de naam). */
  function importOefening(o, hernoem, F, uid) {
    const naam = (hernoem[o.naam] || o.naam).trim() || o.naam;
    const gok = F && F.gokSpier ? F.gokSpier(naam) : { spier: '', spier2: [], sub: '' };
    const x = { id: uid(), naam, spier: gok.spier, spier2: gok.spier2, rom: 'vol', romNote: '', lg: false, notitie: o.notitie || '',
      sets: o.sets.map(s => { const y = { kg: s.kg, reps: s.reps }; ['half', 'halfDeel', 'cheat', 'notitie', 'drop'].forEach(k => { if (s[k] != null) y[k] = s[k]; }); return y; }) };
    if (gok.sub) x.sub = gok.sub;
    return x;
  }
  /**
   * Klaar om te bewaren. hernoem: {oude naam: nieuwe naam}; bestaand: trainingen die er al zijn (die dagen worden
   * overgeslagen, zodat twee keer importeren niets dubbel zet); metBestaand: metingen die er al zijn (zelfde dag = overslaan).
   * Geeft { trainingen:[{id, t}], metingen:[{id, m}], dubbel:[dag], zonderKg:[dag] } (metingen zonder gewicht worden niet bewaard).
   */
  function maakKlaar(gelezen, opt) {
    opt = opt || {};
    const F = opt.Fit || root.Fit;
    const uid = opt.uid || (() => 'i' + Math.random().toString(36).slice(2, 12));
    const hernoem = opt.hernoem || {};
    const { heb, hebM } = alBewaard(opt);
    const ms = dag => { const [j, m, d] = dag.split('-').map(Number); return new Date(j, m - 1, d, 12).getTime(); };
    const trainingen = [], metingen = [], dubbel = [], zonderKg = [];
    for (const g of gelezen.trainingen) {
      if (heb.has(g.dag)) { dubbel.push(g.dag); continue; }
      const start = ms(g.dag);
      const oefeningen = g.oefeningen.map(o => importOefening(o, hernoem, F, uid));
      trainingen.push({ id: uid(), t: { naam: g.naam, start, eind: 0, klaar: true, notitie: 'Geïmporteerd uit je logboek', oefeningen, import: 1 } });
    }
    for (const m of gelezen.metingen) if (!hebM.has(m.dag)) importMeting(m, ms(m.dag), uid, metingen, zonderKg);
    return { trainingen, metingen, dubbel, zonderKg };
  }

  const api = { lees, maakKlaar, leesSet, leesRegel, maakDatum };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FitImport = api;
})(typeof window !== 'undefined' ? window : this);
