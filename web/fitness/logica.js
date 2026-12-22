// Fitness (Persoonlijk): alle rekenregels, los te testen (tests/fitness.test.js). In de pagina window.Fit.
//
// Gegevens (opslag.js bewaart ze versleuteld in Firebase, met een kopie op het apparaat):
//   training = { naam, start, eind, klaar, alg:'uitgerust'|'moe'|'', moe:{spiergroep:'uitgerust'|'moe'},
//                pijn:{spiergroep:0..10} (vóór), pijnNa:{…}, notitie,
//                oefeningen:[{ id, naam, spier, spier2:[…], rom:'vol'|'deel'|'aangepast', romNote, lg (lichaamsgewicht telt mee),
//                              notitie, sets:[{ kg, reps, rir, tempo, drop:[{kg,reps}], cheat, pauze, half, halfDeel, notitie }] }],
//                hist:[eerdere versies] }
//   meting   = { datum (ms), kg, taille, borst, arm, been, heup, training }
//   schema   = { naam, oefeningen:[{ naam, spier, spier2, rom, lg, sets }] }
//
// Afspraken (gekozen door Wouter):
//   - Elke set is een zware set (tot technisch falen). RIR is optioneel (instelling); staat hij uit, dan telt RIR 0.
//   - Geschatte 1RM: formule van Wathan (1994), in vergelijkend onderzoek (LeSuer e.a. 1997) een van de nauwkeurigste.
//     Met RIR: herhalingen + RIR (herhalingen tot falen). Alleen sets tot en met 12 herhalingen; daarboven is geen
//     formule betrouwbaar. 1 herhaling = het gewicht zelf.
//   - ROM: alleen oefeningen met volledige ROM tellen voor records, e1RM en progressie (keuze A). Deel-ROM en
//     aangepaste ROM blijven zichtbaar in de historie en tellen wel mee in het trainingsvolume.
//   - Cheat reps en half reps tellen nergens mee als herhaling (alleen vastgelegd). Drop-set-stappen tellen mee in het
//     volume (tonnage, herhalingen), niet in e1RM of records voor gewicht.
//   - Indirecte belasting (tweede spiergroep) telt als een halve set.
//   - Verbanden zijn samenhang, geen oorzaak; ze worden getoond vanaf het eerste datapunt, met het aantal erbij.
(function (root) {
  'use strict';

  const SPIEREN = [
    ['borst', 'Borst'], ['rug', 'Rug'], ['schouders', 'Schouders'], ['biceps', 'Biceps'], ['triceps', 'Triceps'],
    ['onderarmen', 'Onderarmen'], ['buik', 'Buikspieren'], ['quadriceps', 'Quadriceps'], ['hamstrings', 'Hamstrings'],
    ['billen', 'Bilspieren'], ['kuiten', 'Kuiten'], ['trapezius', 'Trapezius'], ['heup', 'Heup en lies']
  ];
  const SPIER = Object.fromEntries(SPIEREN);
  // Subcategorieën per spiergroep (vaste lijst; zelf aanvullen kan in de instellingen: sleutels 'groep.e-…').
  // Sleutel van een subcategorie = 'groep.sub', bv. 'rug.lats'.
  const SUBS = {
    borst: [['boven', 'Bovenkant borst'], ['midden', 'Midden borst'], ['onder', 'Onderkant borst']],
    rug: [['lats', 'Lats (breedte)'], ['midden', 'Midden rug (rhomboïden)'], ['erectors', 'Onderrug (spinal erectors)'], ['teres', 'Teres major']],
    schouders: [['voor', 'Voorkant (front delt)'], ['zij', 'Zijkant (side delt)'], ['achter', 'Achterkant (rear delt)']],
    biceps: [['lang', 'Lange kop'], ['kort', 'Korte kop'], ['brachialis', 'Brachialis']],
    triceps: [['lang', 'Lange kop'], ['lateraal', 'Laterale kop'], ['mediaal', 'Mediale kop']],
    onderarmen: [['flexoren', 'Buigers (binnenkant)'], ['extensoren', 'Strekkers (buitenkant)'], ['brachioradialis', 'Brachioradialis']],
    buik: [['recht', 'Rechte buikspier'], ['onder', 'Onderbuik'], ['schuin', 'Schuine buikspieren'], ['diep', 'Diepe buikspieren']],
    quadriceps: [['rectus', 'Rectus femoris'], ['lateralis', 'Buitenkant (vastus lateralis)'], ['medialis', 'Binnenkant (vastus medialis)']],
    hamstrings: [['buiten', 'Buitenkant (biceps femoris)'], ['binnen', 'Binnenkant (semitendinosus)']],
    billen: [['maximus', 'Gluteus maximus'], ['medius', 'Gluteus medius'], ['minimus', 'Gluteus minimus']],
    kuiten: [['gastro', 'Gastrocnemius'], ['soleus', 'Soleus'], ['tibialis', 'Scheenbeenspier (tibialis)']],
    trapezius: [['boven', 'Bovenkant'], ['midden', 'Midden'], ['onder', 'Onderkant']],
    heup: [['adductoren', 'Adductoren (binnenkant dij)'], ['abductoren', 'Abductoren (buitenkant heup)'], ['buigers', 'Heupbuigers']]
  };
  /** Alle subcategorieën van een groep: vaste + eigen ({groep:[[sleutel, naam]]}). Geeft [[volledige sleutel, naam]]. */
  function subsVan(g, eigen) {
    return (SUBS[g] || []).concat((eigen && eigen[g]) || []).map(([k, n]) => [k.includes('.') ? k : g + '.' + k, n]);
  }
  function subNaam(k, eigen) {
    if (!k) return '';
    const g = String(k).split('.')[0], x = subsVan(g, eigen).find(s => s[0] === k);
    return x ? x[1] : '';
  }
  const groepVan = k => String(k || '').split('.')[0];
  const TYPES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full Body'];
  const DAG = 864e5;

  // Eerste gok voor de spiergroep bij een nieuwe naam (daarna onthoudt de app wat je zelf koos).
  const GOK = [
    [/adduct|binnenkant dij|copenhagen/i, 'heup', []],
    [/hip flex|heupbuig|psoas/i, 'heup', ['buik']],
    [/bench|borst|chest|fly|flye|pec|dip|push.?up|opdrukk/i, 'borst', ['triceps', 'schouders']],
    [/squat|leg press|beenpers|lunge|split|hack|leg ext|extension|step.?up|quad/i, 'quadriceps', ['billen']],
    [/rdl|roemeens|romanian|leg curl|hamstring|nordic|good morning/i, 'hamstrings', ['billen']],
    [/deadlift|dead lift/i, 'hamstrings', ['rug', 'billen']],
    [/hip thrust|glute|bil|kickback|abduct/i, 'billen', ['hamstrings']],
    [/calf|kuit/i, 'kuiten', []],
    [/shrug/i, 'trapezius', []],
    [/row|roei|pull.?up|chin|lat(?!er)|pulldown|pullover|rug/i, 'rug', ['biceps']],
    [/curl|bicep/i, 'biceps', ['onderarmen']],
    [/tricep|pushdown|skull|french|kickback|extension/i, 'triceps', []],
    [/press|ohp|schouder|shoulder|lateral|raise|delt|face pull/i, 'schouders', ['triceps']],
    [/crunch|plank|buik|ab |abs|sit.?up|leg raise|core/i, 'buik', []],
    [/wrist|pols|grip|farmer|onderarm/i, 'onderarmen', []]
  ];
  // Subcategorie raden (alleen als die bij de geraden spiergroep hoort; bij twijfel geen).
  const GOKSUB = [
    [/incline|hellend|schuin.*(bank|druk)|low.?to.?high|reverse.?grip bench/i, 'borst.boven'],
    [/decline|dip|high.?to.?low/i, 'borst.onder'],
    [/bench|flat|fly|flye|chest press|push.?up|opdruk|pec deck|borst/i, 'borst.midden'],
    [/pull.?up|chin|pulldown|lat |lat-|lats|pullover|straight.?arm|optrek/i, 'rug.lats'],
    [/row|roei|seal|t-bar|face pull/i, 'rug.midden'],
    [/back ext|hyperext|good morning|rugstrek|superman|rack pull/i, 'rug.erectors'],
    [/lateral|zijwaarts|side raise|upright|y.?raise/i, 'schouders.zij'],
    [/face pull|rear|reverse fly|reverse pec|achterkant/i, 'schouders.achter'],
    [/press|ohp|front raise|arnold|military|schouderdruk/i, 'schouders.voor'],
    [/hammer|reverse curl|zottman/i, 'biceps.brachialis'],
    [/incline.*curl|drag curl|bayesian/i, 'biceps.lang'],
    [/preacher|spider|concentrat|scott/i, 'biceps.kort'],
    [/overhead.*(tricep|ext)|french|skull|boven het hoofd/i, 'triceps.lang'],
    [/pushdown|kickback|push.?down/i, 'triceps.lateraal'],
    [/reverse.?grip push|single.?arm push/i, 'triceps.mediaal'],
    [/reverse wrist|wrist ext|pols.?strek/i, 'onderarmen.extensoren'],
    [/wrist curl|pols|grip|farmer/i, 'onderarmen.flexoren'],
    [/leg raise|knee raise|reverse crunch|hanging|onderbuik/i, 'buik.onder'],
    [/twist|woodchop|oblique|side plank|pallof|schuin/i, 'buik.schuin'],
    [/plank|vacuum|dead.?bug|hollow/i, 'buik.diep'],
    [/crunch|sit.?up|ab wheel|rollout/i, 'buik.recht'],
    [/leg ext|sissy|been.?strek/i, 'quadriceps.rectus'],
    [/nordic|glute.?ham/i, 'hamstrings.binnen'],
    [/hip thrust|glute bridge|bil.?brug|kickback/i, 'billen.maximus'],
    [/abduct|clam|side.?lying|monster walk/i, 'billen.medius'],
    [/seated calf|zittend.*kuit|soleus/i, 'kuiten.soleus'],
    [/tibialis|tib raise|scheen/i, 'kuiten.tibialis'],
    [/calf|kuit/i, 'kuiten.gastro'],
    [/shrug/i, 'trapezius.boven'],
    [/adduct|copenhagen|binnenkant dij/i, 'heup.adductoren'],
    [/hip flex|heupbuig|psoas/i, 'heup.buigers']
  ];
  function gokSpier(naam) {
    const t = ' ' + naam + ' ';
    for (const [re, s, s2] of GOK) if (re.test(t)) {
      const sub = (GOKSUB.find(([r, k]) => groepVan(k) === s && r.test(t)) || [])[1] || '';
      return { spier: s, spier2: s2.slice(), sub };
    }
    return { spier: '', spier2: [], sub: '' };
  }

  // ---------------------------------------------------------------- kleine hulpjes
  const num = v => { const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; };
  const sleutel = naam => String(naam || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const r1 = n => Math.round(n * 10) / 10;
  function fmt(n, dec) {
    if (n == null || !isFinite(n)) return '–';
    const d = dec == null ? (Math.abs(n) >= 100 || Number.isInteger(n) ? 0 : 1) : dec;
    return n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  const pctTekst = (p, dec) => p == null || !isFinite(p) ? '–' : (p > 0 ? '+' : p < 0 ? '−' : '±') + fmt(Math.abs(p), dec == null ? 1 : dec) + '%';
  const pct = (van, naar) => van > 0 && naar != null ? (naar - van) / van * 100 : null;
  const gem = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  function mediaan(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function dagKey(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /** Maandag van de week (lokale tijd) als 'YYYY-MM-DD'. */
  function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dagKey(d.getTime()); }
  function weekNr(t) {
    const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const w1 = new Date(d.getFullYear(), 0, 4, 12);
    return 1 + Math.round(((d - w1) / DAG - 3 + ((w1.getDay() + 6) % 7)) / 7);
  }
  const maandKey = t => dagKey(t).slice(0, 7);
  const PERIODES = { '1m': ['1 maand', 1], '3m': ['3 maanden', 3], '6m': ['6 maanden', 6], '1j': ['1 jaar', 12], alles: ['Alles', 0] };
  function sinds(periode, nu) {
    const p = PERIODES[periode]; if (!p || !p[1]) return 0;
    const d = new Date(nu || Date.now()); d.setMonth(d.getMonth() - p[1]); return d.getTime();
  }

  // ---------------------------------------------------------------- per set
  /** Geschatte 1RM (Wathan). reps = schone herhalingen, rir = herhalingen over (0 bij falen). Null als niet betrouwbaar. */
  function e1rm(kg, reps, rir) {
    kg = num(kg); reps = Math.floor(num(reps));
    if (kg <= 0 || reps < 1) return null;
    const r = reps + Math.max(0, Math.floor(num(rir)));
    if (r > 12) return null;
    if (r === 1) return kg;
    return kg * 100 / (48.8 + 53.8 * Math.exp(-0.075 * r));
  }
  const telt = oef => (oef && (oef.rom || 'vol')) === 'vol';
  /** Gewicht dat echt bewogen werd: plus lichaamsgewicht bij oefeningen als dips of optrekken. */
  const last = (oef, kg, bw) => num(kg) + (oef && oef.lg ? num(bw) : 0);
  const setReps = s => Math.max(0, Math.floor(num(s.reps)));
  const dropReps = s => (s.drop || []).reduce((n, d) => n + Math.max(0, Math.floor(num(d.reps))), 0);
  function setTon(oef, s, bw) {
    let t = last(oef, s.kg, bw) * setReps(s);
    (s.drop || []).forEach(d => { t += last(oef, d.kg, bw) * Math.max(0, Math.floor(num(d.reps))); });
    return t;
  }
  // Sets op tijd (bv. plank, hangen): de oefening heeft tijd: true en een set heeft sec (seconden), eventueel met kg.
  // Een tijd-set telt als set, maar niet als herhalingen, volume of 1RM. Record = langste tijd (bij hetzelfde gewicht).
  const setSec = s => Math.max(0, Math.round(num(s && s.sec)));
  const geldigeSet = s => setReps(s) > 0 || dropReps(s) > 0 || setSec(s) > 0;
  /** '1:20' → 80, '0:54' → 54, '45' → 45, '1.5' → 90 (minuten met een punt of komma). */
  function secUit(t) {
    const x = String(t == null ? '' : t).trim().replace(',', '.');
    if (!x) return 0;
    const m = /^(\d+):(\d{1,2})$/.exec(x);
    if (m) return +m[1] * 60 + Math.min(59, +m[2]);
    const n = parseFloat(x);
    if (!isFinite(n) || n <= 0) return 0;
    return /\./.test(x) ? Math.round(n * 60) : Math.round(n);
  }
  /** 80 → '1:20' */
  const tijdTekst = sec => { sec = Math.max(0, Math.round(num(sec))); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

  // ---------------------------------------------------------------- lichaamsgewicht
  function metingenOp(metingen) {
    return (metingen || []).filter(m => m && num(m.kg) > 0 && m.datum).sort((a, b) => a.datum - b.datum);
  }
  /** Lichaamsgewicht op moment t: laatste meting ervoor, anders de eerste erna. */
  function gewichtOp(metingen, t) {
    const m = metingenOp(metingen);
    if (!m.length) return 0;
    let best = null;
    for (const x of m) { if (x.datum <= t + 6 * 3600e3) best = x; else break; }
    return num((best || m[0]).kg);
  }
  function gewichtGemiddelden(metingen, soort) {
    const per = {};
    const tijden = {};
    metingenOp(metingen).forEach(m => { const k = soort === 'maand' ? maandKey(m.datum) : weekKey(m.datum); (per[k] = per[k] || []).push(num(m.kg)); (tijden[k] = tijden[k] || []).push(m.datum); });
    return Object.keys(per).sort().map(k => ({ k, kg: gem(per[k]), n: per[k].length, min: Math.min(...per[k]), max: Math.max(...per[k]), t: gem(tijden[k]) }));
  }

  // ---------------------------------------------------------------- per training
  const trainingenOp = trs => (trs || []).filter(t => t && t.start).sort((a, b) => a.start - b.start);
  const duur = t => t.eind && t.eind > t.start ? t.eind - t.start : 0;
  function nieuwSpier() { return { sets: 0, ind: 0, reps: 0, ton: 0 }; }
  /** Samenvatting van één training. bw = lichaamsgewicht (voor oefeningen met lichaamsgewicht). */
  function sessie(tr, bw) {
    const out = { sets: 0, reps: 0, ton: 0, oef: 0, perSpier: {}, perOef: {}, perSub: {} };
    (tr.oefeningen || []).forEach(o => {
      const sets = (o.sets || []).filter(geldigeSet);
      if (!sets.length) return;
      out.oef++;
      const po = { naam: o.naam, sets: sets.length, reps: 0, ton: 0, e1: null, topKg: 0, max1: 0, repsMax: 0, telt: telt(o), repsBij: {}, secMax: 0, secBij: {} };
      sets.forEach(s => setTellen(po, o, s, bw));
      out.sets += po.sets; out.reps += po.reps; out.ton += po.ton;
      const k = sleutel(o.naam);
      if (out.perOef[k]) oefErbij(out.perOef[k], po);
      else out.perOef[k] = po;
      spierTellen(out, o, po);
    });
    return out;
  }
  const hoger = (a, b) => (b != null && (a == null || b > a) ? b : a);
  /** Eén set meetellen in de samenvatting po van een oefening. */
  function setTellen(po, o, s, bw) {
    const reps = setReps(s) + dropReps(s);
    po.reps += reps; po.ton += setTon(o, s, bw);
    const kg = last(o, s.kg, bw);
    if (setSec(s) > 0 && !(setReps(s) > 0)) {
      po.secMax = Math.max(po.secMax, setSec(s));
      const kk = r1(kg); po.secBij[kk] = Math.max(po.secBij[kk] || 0, setSec(s));
    }
    if (setReps(s) > 0) {
      po.topKg = Math.max(po.topKg, kg);
      po.repsMax = Math.max(po.repsMax, setReps(s));
      if (setReps(s) === 1) po.max1 = Math.max(po.max1, kg);
      const kk = r1(kg); po.repsBij[kk] = Math.max(po.repsBij[kk] || 0, setReps(s));
      po.e1 = hoger(po.e1, e1rm(kg, setReps(s), s.rir));
    }
  }
  /** Dezelfde oefening kwam al eerder in de training voor: optellen bij a. */
  function oefErbij(a, po) {
    a.sets += po.sets; a.reps += po.reps; a.ton += po.ton; a.topKg = Math.max(a.topKg, po.topKg); a.max1 = Math.max(a.max1, po.max1); a.repsMax = Math.max(a.repsMax, po.repsMax);
    a.e1 = hoger(a.e1, po.e1); a.telt = a.telt && po.telt;
    Object.entries(po.repsBij).forEach(([kg, r]) => { a.repsBij[kg] = Math.max(a.repsBij[kg] || 0, r); }); a.secMax = Math.max(a.secMax, po.secMax);
    Object.entries(po.secBij).forEach(([kg, r]) => { a.secBij[kg] = Math.max(a.secBij[kg] || 0, r); });
  }
  /** Sets, herhalingen en volume per spiergroep en subcategorie (indirecte spiergroepen tellen als ind). */
  function spierTellen(out, o, po) {
    const erbij = (map, k) => { const g = map[k] = map[k] || nieuwSpier(); g.sets += po.sets; g.reps += po.reps; g.ton += po.ton; };
    if (o.spier && o.sub && groepVan(o.sub) === o.spier) erbij(out.perSub, o.sub);
    if (o.spier) erbij(out.perSpier, o.spier);
    (o.spier2 || []).filter(g2 => g2 && g2 !== o.spier).forEach(g2 => { const g = out.perSpier[g2] = out.perSpier[g2] || nieuwSpier(); g.ind += po.sets; });
  }

  // ---------------------------------------------------------------- historie per oefening
  /** Alle oefeningen die ooit gedaan zijn, met laatste spiergroep/ROM/lichaamsgewicht-keuze (voor aanvullen bij typen). */
  function oefeningen(trainingen) {
    const m = {};
    trainingenOp(trainingen).forEach(t => (t.oefeningen || []).forEach(o => {
      const k = sleutel(o.naam); if (!k) return;
      const x = m[k] = m[k] || { naam: o.naam.trim(), n: 0, laatst: 0 };
      x.naam = o.naam.trim(); x.spier = o.spier || x.spier || ''; x.sub = o.spier ? (o.sub || '') : (x.sub || ''); x.spier2 = (o.spier2 || []).slice(); x.rom = o.rom || 'vol'; x.lg = !!o.lg;
      x.n++; x.laatst = t.start;
    }));
    return Object.values(m).sort((a, b) => b.laatst - a.laatst);
  }
  /** Per training waarin de oefening voorkomt: beste e1RM, topgewicht, volume, herhalingen per gewicht. */
  function historie(trainingen, metingen, naam) {
    const k = sleutel(naam), uit = [];
    trainingenOp(trainingen).forEach(t => {
      const os = (t.oefeningen || []).filter(o => sleutel(o.naam) === k);
      if (!os.length) return;
      const bw = gewichtOp(metingen, t.start);
      const s = sessie({ oefeningen: os }, bw).perOef[k];
      if (!s) return;
      uit.push({ t: t.start, id: t.id, training: t.naam, bw, telt: s.telt, rom: os[0].rom || 'vol', e1: s.e1, topKg: s.topKg, ton: s.ton, reps: s.reps, sets: s.sets, repsBij: s.repsBij, rel: s.e1 && bw ? s.e1 / bw : null, oef: os });
    });
    return uit;
  }

  // ---------------------------------------------------------------- persoonlijke records
  const PR_SOORT = {
    kg: 'Zwaarste gewicht', max1: 'Echte max (1 herhaling)', reps: 'Meeste herhalingen bij dit gewicht', repsSet: 'Meeste herhalingen in één set',
    repsOef: 'Meeste herhalingen in één training', e1: 'Hoogste geschatte 1RM', rel: 'Sterkste per kilo lichaamsgewicht',
    sec: 'Langste tijd', secKg: 'Langste tijd bij dit gewicht', volOef: 'Hoogste volume (oefening)', volSessie: 'Hoogste volume (training)', spier: 'Hoogste volume per spiergroep', weekVol: 'Hoogste volume in een week'
  };
  /** Records van één oefening in een training bijwerken (en melden wat verbeterde). */
  function oefRecords(huidig, k, o, t, bw, ev) {
    const h = huidig.oef[k], eerste = !h;
    const r = huidig.oef[k] = h || { naam: o.naam, kg: 0, e1: 0, volOef: 0, max1: 0, repsSet: 0, repsOef: 0, rel: 0, reps: {}, sec: 0, secs: {}, sinds: t.start };
    r.naam = o.naam;
    if (!r.secs) r.secs = {};
    tijdRecords(r, o, ev);
    const beter = (veld, waarde, soort, eenheid, extra) => {
      if (!(waarde > (r[veld] || 0) + 1e-9)) return;
      if (!eerste && r[veld]) ev(soort, Object.assign({ oef: o.naam, waarde, vorige: r[veld], eenheid }, extra || {}));
      r[veld] = waarde;
    };
    if (o.topKg > r.kg) { if (!eerste) ev('kg', { oef: o.naam, waarde: o.topKg, vorige: r.kg, eenheid: 'kg' }); r.kg = o.topKg; }
    beter('max1', o.max1, 'max1', 'kg');
    if (o.e1 != null) beter('e1', o.e1, 'e1', 'kg');
    if (o.e1 != null && bw > 0) beter('rel', o.e1 / bw, 'rel', '× lichaamsgewicht');
    beter('repsSet', o.repsMax, 'repsSet', 'herh.');
    beter('repsOef', o.reps, 'repsOef', 'herh.');
    if (o.ton > r.volOef) { if (!eerste) ev('volOef', { oef: o.naam, waarde: o.ton, vorige: r.volOef, eenheid: 'kg' }); r.volOef = o.ton; }
    Object.entries(o.repsBij).forEach(([kg, n]) => {
      const v = r.reps[kg];
      if (v != null && n > v) ev('reps', { oef: o.naam, kg: +kg, waarde: n, vorige: v, eenheid: 'herh.' });
      if (v == null || n > v) r.reps[kg] = n;
    });
  }
  /** Tijd-sets: langste tijd, en langste tijd per gewicht (de eerste keer is een beginstand). */
  function tijdRecords(r, o, ev) {
    const langer = o.secMax > (r.sec || 0);
    if (langer) { if (r.sec) ev('sec', { oef: o.naam, waarde: o.secMax, vorige: r.sec, eenheid: 's' }); r.sec = o.secMax; }
    Object.entries(o.secBij).forEach(([kg, n]) => {
      const v = r.secs[kg];
      if (v != null && n > v && !(langer && n === o.secMax)) ev('secKg', { oef: o.naam, kg: +kg, waarde: n, vorige: v, eenheid: 's' });
      if (v == null || n > v) r.secs[kg] = n;
    });
  }
  /** Loopt alle trainingen op volgorde door. Geeft de huidige records en alle momenten waarop een record verbeterd werd.
      De eerste keer is een beginstand, geen record. Alleen volledige ROM telt (behalve volume per training/spiergroep/week). */
  function records(trainingen, metingen) {
    const huidig = { oef: {}, sessie: null, spier: {}, week: null }, events = [];
    const weekTon = {}, weekGemeld = {};
    trainingenOp(trainingen).forEach(t => {
      if (!t.oefeningen || !t.oefeningen.length) return;
      const bw = gewichtOp(metingen, t.start), s = sessie(t, bw);
      const ev = (soort, extra) => events.push(Object.assign({ t: t.start, training: t.id, trainingNaam: t.naam, soort, label: PR_SOORT[soort] }, extra));
      Object.entries(s.perOef).forEach(([k, o]) => { if (o.telt) oefRecords(huidig, k, o, t, bw, ev); });
      if (huidig.sessie == null) huidig.sessie = s.ton;
      else if (s.ton > huidig.sessie) { ev('volSessie', { waarde: s.ton, vorige: huidig.sessie, eenheid: 'kg' }); huidig.sessie = s.ton; }
      Object.entries(s.perSpier).forEach(([g, v]) => {
        if (!v.ton) return;
        const h = huidig.spier[g];
        if (h == null) huidig.spier[g] = v.ton;
        else if (v.ton > h) { ev('spier', { spier: g, oef: SPIER[g] || g, waarde: v.ton, vorige: h, eenheid: 'kg' }); huidig.spier[g] = v.ton; }
      });
      // weekvolume: de eerste week is de beginstand; per week hooguit één melding (als hij de beste week voorbijgaat)
      const wk = weekKey(t.start);
      weekTon[wk] = (weekTon[wk] || 0) + s.ton;
      const eerder = Object.entries(weekTon).filter(([k]) => k < wk).map(([, v]) => v);
      if (eerder.length) {
        const best = Math.max(...eerder);
        if (weekTon[wk] > best && !weekGemeld[wk]) { weekGemeld[wk] = 1; ev('weekVol', { waarde: weekTon[wk], vorige: best, eenheid: 'kg' }); }
      }
      huidig.week = Math.max(huidig.week || 0, weekTon[wk]);
    });
    return { huidig, events };
  }
  const PR_TEKST = new Map([
    ['sec', e => `${e.oef}: ${tijdTekst(e.waarde)} (was ${tijdTekst(e.vorige)})`],
    ['secKg', e => `${e.oef}: ${tijdTekst(e.waarde)} met ${fmt(e.kg)} kg (was ${tijdTekst(e.vorige)})`],
    ['reps', e => `${e.oef}: ${e.waarde}× ${fmt(e.kg)} kg (was ${e.vorige}×)`],
    ['volSessie', e => `Training ${e.trainingNaam || ''}: ${fmt(e.waarde, 0)} kg volume (was ${fmt(e.vorige, 0)})`.replace('  ', ' ')],
    ['weekVol', e => `Deze week ${fmt(e.waarde, 0)} kg getild (beste week was ${fmt(e.vorige, 0)})`],
    ['spier', e => `${e.oef}: ${fmt(e.waarde, 0)} kg in één training (was ${fmt(e.vorige, 0)})`],
    ['volOef', e => `${e.oef}: ${fmt(e.waarde, 0)} kg volume (was ${fmt(e.vorige, 0)})`],
    ['e1', e => `${e.oef}: e1RM ${fmt(e.waarde, 1)} kg (was ${fmt(e.vorige, 1)})`],
    ['max1', e => `${e.oef}: echte max ${fmt(e.waarde)} kg (was ${fmt(e.vorige)})`],
    ['rel', e => `${e.oef}: ${fmt(e.waarde, 2)}× je lichaamsgewicht (was ${fmt(e.vorige, 2)}×)`],
    ['repsSet', e => `${e.oef}: ${e.waarde} herhalingen in één set (was ${e.vorige})`],
    ['repsOef', e => `${e.oef}: ${e.waarde} herhalingen in één training (was ${e.vorige})`]
  ]);
  function prTekst(e) {
    const f = PR_TEKST.get(e.soort);
    return f ? f(e) : `${e.oef}: ${fmt(e.waarde)} kg (was ${fmt(e.vorige)})`;
  }

  // ---------------------------------------------------------------- progressie
  /** Progressie van één oefening sinds `vanaf` (ms). Alleen trainingen met volledige ROM.
      Begin = beste van de eerste (2) trainingen, nu = beste van de laatste (2): minder ruis dan één dag. */
  function progressie(trainingen, metingen, naam, vanaf) {
    const h = historie(trainingen, metingen, naam).filter(x => x.telt && x.t >= (vanaf || 0));
    if (!h.length) return null;
    const k = h.length >= 6 ? 2 : 1;
    const a = h.slice(0, k), b = h.slice(-k);
    const best = (xs, f) => { const v = xs.map(f).filter(x => x != null && x > 0); return v.length ? Math.max(...v) : null; };
    const maak = f => { const van = best(a, f), naar = best(b, f); return { van, naar, abs: van != null && naar != null ? naar - van : null, pct: h.length > 1 ? pct(van, naar) : null }; };
    // Herhalingen bij hetzelfde gewicht: het zwaarste gewicht dat in begin én eind voorkomt.
    const gewA = new Set(a.flatMap(x => Object.keys(x.repsBij))), gewB = b.flatMap(x => Object.keys(x.repsBij)).filter(kg => gewA.has(kg));
    let reps = null;
    if (gewB.length && h.length > 1) {
      const kg = Math.max(...gewB.map(Number)), sk = String(r1(kg));
      const van = Math.max(...a.map(x => x.repsBij[sk] || 0)), naar = Math.max(...b.map(x => x.repsBij[sk] || 0));
      reps = { kg, van, naar, abs: naar - van, pct: pct(van, naar) };
    }
    return { naam: h[h.length - 1].oef[0].naam, n: h.length, van: h[0].t, tot: h[h.length - 1].t, e1: maak(x => x.e1), kg: maak(x => x.topKg), ton: maak(x => x.ton), rel: maak(x => x.rel), reps, punten: h };
  }
  /** Progressie van alle oefeningen met minstens één training in de periode, beste stijgers eerst. */
  function alleProgressie(trainingen, metingen, vanaf) {
    return oefeningen(trainingen).map(o => progressie(trainingen, metingen, o.naam, vanaf)).filter(Boolean)
      .sort((x, y) => (y.e1.pct == null ? -1e9 : y.e1.pct) - (x.e1.pct == null ? -1e9 : x.e1.pct));
  }

  // ---------------------------------------------------------------- per week / maand / spiergroep / type
  function perPeriode(trainingen, metingen, soort, vanaf) {
    const per = {};
    trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0)).forEach(t => {
      const k = soort === 'maand' ? maandKey(t.start) : weekKey(t.start);
      const p = per[k] = per[k] || { k, trainingen: 0, duur: 0, sets: 0, reps: 0, ton: 0, perSpier: {}, dagen: {}, perType: {}, spierDagen: {}, perSub: {}, tDagen: new Set() };
      const s = sessie(t, gewichtOp(metingen, t.start));
      p.tDagen.add(dagKey(t.start)); p.trainingen = p.tDagen.size; p.duur += duur(t); p.sets += s.sets; p.reps += s.reps; p.ton += s.ton;
      const dag = (new Date(t.start).getDay() + 6) % 7; p.dagen[dag] = (p.dagen[dag] || 0) + s.sets;
      const ty = t.naam || 'Training'; p.perType[ty] = (p.perType[ty] || 0) + s.ton;
      Object.entries(s.perSpier).forEach(([g, v]) => {
        const x = p.perSpier[g] = p.perSpier[g] || nieuwSpier();
        x.sets += v.sets; x.ind += v.ind; x.reps += v.reps; x.ton += v.ton;
        if (v.sets > 0) (p.spierDagen[g] = p.spierDagen[g] || new Set()).add(dagKey(t.start));
      });
      Object.entries(s.perSub).forEach(([k, v]) => { const x = p.perSub[k] = p.perSub[k] || nieuwSpier(); x.sets += v.sets; x.reps += v.reps; x.ton += v.ton; });
    });
    return Object.keys(per).sort().map(k => { const p = per[k]; p.freq = Object.fromEntries(Object.entries(p.spierDagen).map(([g, s]) => [g, s.size])); delete p.spierDagen; delete p.tDagen; return p; });
  }
  /** Volume per trainingstype (naam van de training): per training het volume, voor de grafiek per type. */
  function perType(trainingen, metingen, vanaf) {
    const m = {};
    trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0)).forEach(t => {
      const ty = (t.naam || 'Training').trim();
      const s = sessie(t, gewichtOp(metingen, t.start));
      (m[ty] = m[ty] || []).push({ t: t.start, ton: s.ton, sets: s.sets, reps: s.reps, duur: duur(t) });
    });
    return Object.entries(m).map(([naam, punten]) => ({ naam, punten, n: punten.length, pct: punten.length > 1 ? pct(punten[0].ton, punten[punten.length - 1].ton) : null }))
      .sort((a, b) => b.n - a.n);
  }

  // ---------------------------------------------------------------- dagcheck: spierpijn en vermoeidheid per dag
  // Sinds update 2 (dec 2026) vul je één keer per dag in, ook op rustdagen: per plek (spiergroep of subcategorie)
  // spierpijn en vermoeidheid in drie standen (0 = geen, 1 = gemiddeld, 2 = veel), plus algemeen vermoeid.
  //   dag = { datum:'YYYY-MM-DD', pijn:{plek:0..2}, moe:{plek:0..2}, alg:0..2 }   (opslag: soort 'dagen', id = datum)
  // Oudere trainingen hadden het per training (uitgerust/moe, spierpijn 0–10): die tellen mee als dagcheck van die dag,
  // tenzij er voor die dag al een echte dagcheck is.
  const STAND = ['geen', 'gemiddeld', 'veel'];
  const dagMs = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
  const stand = v => v === '' || v == null || !isFinite(+v) ? null : Math.max(0, Math.min(2, Math.round(+v)));
  const oudPijn = v => v === '' || v == null ? null : num(v) <= 0 ? 0 : num(v) <= 4 ? 1 : 2;
  const oudMoe = v => v === 'moe' ? 2 : v === 'uitgerust' ? 0 : null;
  /** Alle dagstanden: { datum: { pijn, moe, alg, oud } } (oud = overgenomen uit een oudere training). */
  function dagStaten(trainingen, dagen) {
    const uit = {};
    trainingenOp(trainingen).forEach(t => {
      const pijn = {}, moe = {};
      Object.entries(t.pijn || {}).forEach(([g, v]) => { const x = oudPijn(v); if (x != null) pijn[g] = x; });
      Object.entries(t.moe || {}).forEach(([g, v]) => { const x = oudMoe(v); if (x != null) moe[g] = x; });
      const alg = oudMoe(t.alg);
      if (!Object.keys(pijn).length && !Object.keys(moe).length && alg == null) return;
      const k = dagKey(t.start), x = uit[k] = uit[k] || { pijn: {}, moe: {}, alg: null, oud: true };
      Object.assign(x.pijn, pijn); Object.assign(x.moe, moe); if (alg != null) x.alg = alg;
    });
    (dagen || []).forEach(d => {
      if (!d || !/^\d{4}-\d\d-\d\d$/.test(d.datum || '')) return;
      const pijn = {}, moe = {};
      Object.entries(d.pijn || {}).forEach(([g, v]) => { const x = stand(v); if (x != null) pijn[g] = x; });
      Object.entries(d.moe || {}).forEach(([g, v]) => { const x = stand(v); if (x != null) moe[g] = x; });
      uit[d.datum] = { pijn, moe, alg: stand(d.alg), oud: false };
    });
    return uit;
  }
  /** Stand van een spiergroep op een dag: het hoogste van de groep zelf en zijn subcategorieën (null = niet ingevuld). */
  function groepStand(map, g) {
    let m = null;
    Object.entries(map || {}).forEach(([k, v]) => { if ((k === g || groepVan(k) === g) && v != null) m = Math.max(m == null ? 0 : m, v); });
    return m;
  }
  /** Dagen (YYYY-MM-DD) waarop een spiergroep direct getraind werd. */
  function trainDagen(trainingen) {
    const uit = {};
    trainingenOp(trainingen).forEach(t => (t.oefeningen || []).forEach(o => {
      if (o.spier && (o.sets || []).some(geldigeSet)) (uit[o.spier] = uit[o.spier] || new Set()).add(dagKey(t.start));
    }));
    return Object.fromEntries(Object.entries(uit).map(([g, s]) => [g, [...s].sort()]));
  }

  // ---------------------------------------------------------------- herstel en spierpijn
  /** Per spiergroep: hoeveel dagen na de vorige training van die groep je hem geen / gemiddeld / veel vermoeid noemde,
      en de spierpijn per dag tegen die dagen. uitgerust = gemiddeld bij 'geen', moe = bij 'veel'. */
  function herstel(trainingen, dagen) {
    const st = dagStaten(trainingen, dagen), td = trainDagen(trainingen), uit = {};
    SPIEREN.forEach(([g]) => { uit[g] = { moe: [[], [], []], pijn: [] }; });
    Object.keys(st).sort().forEach(k => {
      SPIEREN.forEach(([g]) => {
        const m = groepStand(st[k].moe, g), p = groepStand(st[k].pijn, g);
        if (m == null && p == null) return;
        const voor = (td[g] || []).filter(d => d < k);
        if (!voor.length) return;
        const n = Math.round((dagMs(k) - dagMs(voor[voor.length - 1])) / DAG);
        if (m != null) uit[g].moe[m].push(n);
        if (p != null) uit[g].pijn.push({ dagen: n, pijn: p, t: dagMs(k), datum: k });
      });
    });
    const trs = trainingenOp(trainingen);
    return SPIEREN.map(([g, naam]) => {
      const x = uit[g];
      const laatst = trs.filter(t => (t.oefeningen || []).some(o => o.spier === g && (o.sets || []).some(geldigeSet))).map(t => t.start).pop() || 0;
      return { spier: g, naam, uitgerust: gem(x.moe[0]), gemiddeld: gem(x.moe[1]), moe: gem(x.moe[2]), nU: x.moe[0].length, nG: x.moe[1].length, nM: x.moe[2].length, pijn: x.pijn, laatst };
    });
  }
  /** Spierpijn van een spiergroep per dag (0–2). */
  function pijnReeks(trainingen, spier, vanaf, dagen) {
    const st = dagStaten(trainingen, dagen);
    return Object.keys(st).sort().map(k => ({ t: dagMs(k), datum: k, pijn: groepStand(st[k].pijn, spier), moe: groepStand(st[k].moe, spier) }))
      .filter(p => p.t >= (vanaf || 0) && (p.pijn != null || p.moe != null));
  }
  const PIJN = ['Geen spierpijn', 'Zeer licht', 'Zeer licht', 'Licht', 'Licht', 'Matig', 'Matig', 'Ernstig', 'Ernstig', 'Zeer ernstig', 'Zeer ernstig'];

  // ---------------------------------------------------------------- verbanden (in gewone taal)
  const n2 = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);
  /** 1. Lichaamsgewicht en kracht. */
  function verbandGewicht(c, uit) {
    const { metingen, vanaf, prog } = c;
    const m = metingenOp(metingen).filter(x => x.datum >= (vanaf || 0));
    if (!m.length) return;
    const bwP = m.length > 1 ? pct(num(m[0].kg), num(m[m.length - 1].kg)) : null;
    const kP = prog.length ? gem(prog.map(p => p.e1.pct)) : null;
    const relP = prog.filter(p => p.rel.pct != null);
    let tekst;
    if (bwP == null || kP == null) tekst = `Nog te weinig om te vergelijken: ${n2(m.length, 'meting', 'metingen')} van je gewicht en ${n2(prog.length, 'oefening', 'oefeningen')} met minstens twee trainingen.`;
    else {
      tekst = `Je lichaamsgewicht ging ${pctTekst(bwP)} (${fmt(num(m[0].kg))} → ${fmt(num(m[m.length - 1].kg))} kg), je geschatte 1RM gemiddeld ${pctTekst(kP)} over ${n2(prog.length, 'oefening', 'oefeningen')}.`;
      if (relP.length) tekst += ` Je relatieve kracht (kracht per kilo lichaamsgewicht) ging gemiddeld ${pctTekst(gem(relP.map(p => p.rel.pct)))}.`;
      tekst += kP > bwP ? ' Je kracht groeide harder dan je gewicht.' : kP < bwP ? ' Je gewicht groeide harder dan je kracht.' : '';
    }
    uit.push({ id: 'gewicht', titel: 'Lichaamsgewicht en kracht', tekst, n: m.length + prog.length });
  }

  /** 2. Volume en spierpijn: sets in een training tegen de spierpijn van die groep in de 3 dagen erna (dagcheck). */
  function verbandPijn(c, uit) {
    const { trainingen, vanaf, st } = c;
    const paren = [];
    trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0)).forEach(t => {
      const s = sessie(t, 0), k0 = dagKey(t.start);
      Object.entries(s.perSpier).forEach(([g, v]) => {
        if (!v.sets) return;
        let p = null;
        for (let i = 1; i <= 3; i++) { const d = st[dagKey(dagMs(k0) + i * DAG)]; const x = d ? groepStand(d.pijn, g) : null; if (x != null) p = Math.max(p == null ? 0 : p, x); }
        if (p != null) paren.push({ g, sets: v.sets + v.ind / 2, pijn: p });
      });
    });
    if (paren.length) {
      const md = mediaan(paren.map(p => p.sets));
      const hoog = paren.filter(p => p.sets > md), laag = paren.filter(p => p.sets <= md);
      let tekst;
      if (!hoog.length || !laag.length) tekst = `Spierpijn in de 3 dagen na een training van een spiergroep: gemiddeld ${fmt(gem(paren.map(p => p.pijn)), 1)} op een schaal van 0 (geen) tot 2 (veel), ${n2(paren.length, 'keer', 'keer')} gemeten. Zodra je volume verschilt, vergelijkt de app meer en minder sets.`;
      else {
        const ph = gem(hoog.map(p => p.pijn)), pl = gem(laag.map(p => p.pijn));
        tekst = `Na meer dan ${fmt(md, 1)} sets voor een spiergroep had je de 3 dagen erna gemiddeld ${fmt(ph, 1)} spierpijn (0 = geen, 2 = veel), na minder ${fmt(pl, 1)}` +
          (pl > 0 ? ` (${pctTekst(pct(pl, ph), 0)}).` : '.') + ` ${hoog.length + laag.length} keer gemeten.`;
      }
      uit.push({ id: 'pijn', titel: 'Trainingsvolume en spierpijn', tekst, n: paren.length });
    }
  }

  /** 3. Vermoeidheid tegen prestatie: e1RM tegenover je beste stand tot dan toe, per stand van de dagcheck. */
  /** Hoe moe was je (de spiergroep, anders algemeen) volgens de dagcheck? null = niet ingevuld. */
  function moeToestand(d, spier) {
    if (!d) return null;
    const x = groepStand(d.moe, spier);
    return x == null ? d.alg : x;
  }
  function verbandMoe(c, uit) {
    const { trainingen, metingen, vanaf, st } = c;
    const best = {}, bak = [[], [], []];
    trainingenOp(trainingen).forEach(t => {
      const bw = gewichtOp(metingen, t.start), s = sessie(t, bw), d = st[dagKey(t.start)];
      (t.oefeningen || []).forEach(o => {
        const k = sleutel(o.naam), x = s.perOef[k];
        if (!x || !x.telt || x.e1 == null) return;
        const toestand = moeToestand(d, o.spier);
        if (best[k] && t.start >= (vanaf || 0) && toestand != null) bak[toestand].push((x.e1 / best[k] - 1) * 100);
        best[k] = Math.max(best[k] || 0, x.e1);
      });
    });
    if (bak.some(b => b.length)) {
      const g = bak.map(gem), naam = ['Niet vermoeid', 'Gemiddeld vermoeid', 'Erg vermoeid'];
      let tekst = g.map((x, i) => x == null ? '' : `${naam[i]}: je geschatte 1RM lag gemiddeld ${pctTekst(x)} ten opzichte van je beste stand tot dan toe (${n2(bak[i].length, 'oefening', 'oefeningen')}).`).filter(Boolean).join(' ');
      if (g[0] != null && g[2] != null) tekst += Math.abs(g[0] - g[2]) < 0.5 ? ' Weinig verschil tussen niet en erg vermoeid.' : ` Verschil tussen niet en erg vermoeid: ${fmt(Math.abs(g[0] - g[2]), 1)} procentpunt.`;
      uit.push({ id: 'moe', titel: 'Vermoeidheid en prestatie', tekst, n: bak.reduce((a, b) => a + b.length, 0) });
    }
  }

  /** 4. Hersteltijd per spiergroep */
  function verbandHerstel(c, uit) {
    const { trainingen, dagen } = c;
    const h = herstel(trainingen, dagen).filter(x => x.nU || x.nG || x.nM);
    if (h.length) {
      const regels = h.map(x => `${x.naam}: ` + [x.uitgerust != null ? `niet vermoeid na gemiddeld ${fmt(x.uitgerust, 1)} dagen` : '', x.gemiddeld != null ? `gemiddeld vermoeid na ${fmt(x.gemiddeld, 1)} dagen` : '', x.moe != null ? `erg vermoeid na ${fmt(x.moe, 1)} dagen` : ''].filter(Boolean).join(', '));
      uit.push({ id: 'herstel', titel: 'Hoe lang herstel duurt', tekst: 'Dagen sinds de vorige training van die spiergroep, op de dag dat je vermoeidheid invulde. ' + regels.join('. ') + '.', regels, n: h.reduce((s, x) => s + x.nU + x.nG + x.nM, 0) });
    }
  }

  /** 5. Frequentie en progressie: per spiergroep keer per week tegen de gemiddelde e1RM-groei van de oefeningen. */
  function verbandFreq(c, uit) {
    const { trainingen, metingen, vanaf, prog } = c;
    const weken = perPeriode(trainingen, metingen, 'week', vanaf);
    if (weken.length && prog.length) {
      const oefs = oefeningen(trainingen);
      const rij = SPIEREN.map(([g, naam]) => {
        const ws = weken.filter(w => w.freq[g]);
        if (!ws.length) return null;
        const f = gem(weken.map(w => w.freq[g] || 0));
        const ps = prog.filter(p => { const o = oefs.find(x => sleutel(x.naam) === sleutel(p.naam)); return o && o.spier === g; }).map(p => p.e1.pct);
        return ps.length ? { g, naam, f, p: gem(ps) } : null;
      }).filter(Boolean);
      if (rij.length) {
        const vaak = rij.filter(r => r.f >= 1.75), weinig = rij.filter(r => r.f < 1.75);
        let tekst = rij.map(r => `${r.naam} ${fmt(r.f, 1)}× per week: ${pctTekst(r.p)}`).join('; ') + '.';
        if (vaak.length && weinig.length) tekst += ` Spiergroepen die je ongeveer 2× per week of vaker trainde gingen gemiddeld ${pctTekst(gem(vaak.map(r => r.p)))}, de rest ${pctTekst(gem(weinig.map(r => r.p)))}.`;
        uit.push({ id: 'freq', titel: 'Trainingsfrequentie en progressie', tekst, n: rij.length });
      }
    }
  }

  /** 6. Stagnatie: drie trainingen zonder hogere e1RM terwijl het volume gelijk bleef. */
  function verbandStil(c, uit) {
    const { trainingen, metingen } = c;
    const stil = [];
    oefeningen(trainingen).forEach(o => {
      const h = historie(trainingen, metingen, o.naam).filter(x => x.telt && x.e1 != null);
      if (h.length < 4) return;
      const laatst = h.slice(-3), ervoor = h.slice(0, -3);
      const bestVoor = Math.max(...ervoor.map(x => x.e1)), bestNu = Math.max(...laatst.map(x => x.e1));
      if (bestNu > bestVoor * 1.01) return;
      const vNu = gem(laatst.map(x => x.ton)), vVoor = gem(ervoor.slice(-3).map(x => x.ton));
      const dv = pct(vVoor, vNu);
      if (dv != null && Math.abs(dv) <= 15) stil.push(`${o.naam}: al 3 trainingen geen hogere e1RM (beste ${fmt(bestNu, 1)} kg, eerder ${fmt(bestVoor, 1)} kg) bij een gelijk volume (${pctTekst(dv, 0)})`);
    });
    uit.push({ id: 'stil', titel: 'Stagnatie', tekst: stil.length ? stil.join('. ') + '.' : 'Geen oefening staat stil: overal ging de geschatte 1RM de laatste 3 trainingen nog omhoog, of het volume veranderde.', stil, n: stil.length });
  }
  /** Alle verbanden in gewone taal (alleen als er trainingen in de periode zijn). */
  function verbanden(trainingen, metingen, vanaf, dagen) {
    const trs = trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0));
    const uit = [];
    if (!trs.length) return uit;
    const prog = alleProgressie(trainingen, metingen, vanaf).filter(p => p.n > 1 && p.e1.pct != null);
    const c = { trainingen, metingen, vanaf, dagen, prog, st: dagStaten(trainingen, dagen) };
    [verbandGewicht, verbandPijn, verbandMoe, verbandHerstel, verbandFreq, verbandStil].forEach(f => f(c, uit));
    return uit;
  }

  // ---------------------------------------------------------------- dashboard
  /** Laatste dagcheck (vandaag of eerder): per spiergroep spierpijn en vermoeidheid, plus algemeen. */
  function dagOverzicht(trainingen, dagen, nu) {
    const st = dagStaten(trainingen, dagen), vd = dagKey(nu || Date.now());
    const k = Object.keys(st).filter(x => x <= vd).sort().pop();
    if (!k) return null;
    const d = st[k];
    const lijst = soort => SPIEREN.map(([g, naam]) => ({ g, naam, v: groepStand(d[soort], g) })).filter(x => x.v != null && x.v > 0).sort((a, b) => b.v - a.v);
    return { datum: k, vandaag: k === vd, alg: d.alg, pijn: lijst('pijn'), moe: lijst('moe'), oud: d.oud };
  }

  function dashboard(trainingen, metingen, nu, dagen) {
    nu = nu || Date.now();
    const trs = trainingenOp(trainingen);
    const wk = weekKey(nu), mk = maandKey(nu);
    const dezeWeek = trs.filter(t => weekKey(t.start) === wk), dezeMaand = trs.filter(t => maandKey(t.start) === mk);
    const stat = ts => { const d = new Set(); const a = ts.reduce((a, t) => { const s = sessie(t, gewichtOp(metingen, t.start)); a.duur += duur(t); a.ton += s.ton; a.sets += s.sets; d.add(dagKey(t.start)); return a; }, { n: 0, duur: 0, ton: 0, sets: 0 }); a.n = d.size; return a; };
    const m = metingenOp(metingen);
    const week7 = m.filter(x => x.datum > nu - 7 * DAG);
    const vier = trs.filter(t => t.start > nu - 28 * DAG);
    const spierWeek = {};
    dezeWeek.forEach(t => Object.entries(sessie(t, 0).perSpier).forEach(([g, v]) => { spierWeek[g] = (spierWeek[g] || 0) + v.sets + v.ind / 2; }));
    const rec = records(trainingen, metingen);
    return {
      week: stat(dezeWeek), maand: stat(dezeMaand), totaal: stat(trs),
      gewicht: m.length ? num(m[m.length - 1].kg) : null, gewichtDatum: m.length ? m[m.length - 1].datum : 0,
      gewichtGem: week7.length ? gem(week7.map(x => num(x.kg))) : null, gewichtN: week7.length,
      freq: new Set(vier.map(t => dagKey(t.start))).size / 4,
      progressie: alleProgressie(trainingen, metingen, nu - 28 * DAG).filter(p => p.n > 1 && p.e1.pct != null).slice(0, 4),
      prs: rec.events.slice(-8).reverse(),
      spieren: Object.entries(spierWeek).sort((a, b) => b[1] - a[1]).map(([g, sets]) => ({ g, naam: SPIER[g] || g, sets })),
      dag: dagOverzicht(trainingen, dagen, nu),
      recent: trs.slice(-5).reverse()
    };
  }

  // ---------------------------------------------------------------- invoer
  /** Nieuwe training, eventueel op basis van een eerdere training of schema (zonder de gewichten over te nemen als
      sets, maar wel als voorbeeld: `vorig` bij elke oefening). */
  function nieuweTraining(naam, bron, uid, nu) {
    nu = nu || Date.now();
    const t = { naam: naam || 'Training', start: nu, eind: 0, klaar: false, notitie: '', oefeningen: [] };
    if (bron && bron.oefeningen) t.oefeningen = oefUit(bron, uid);
    return t;
  }
  /** Oefeningen uit een schema of eerdere training, klaar om in te vullen. */
  function oefUit(bron, uid, uit) {
    return (bron.oefeningen || []).map(o => {
      const x = {
        id: uid(), naam: o.naam, spier: o.spier || '', spier2: (o.spier2 || []).slice(), rom: o.rom || 'vol', romNote: o.romNote || '', lg: !!o.lg, notitie: '',
        // Zelf invullen: gewicht en herhalingen blijven leeg, de vorige keer staat er grijs als voorbeeld (vb).
        sets: Array.isArray(o.sets) ? o.sets.filter(geldigeSet).map(s => ({ kg: '', reps: '', vb: Object.assign({ kg: s.kg, reps: s.reps }, setSec(s) ? { sec: setSec(s) } : {}) })) :
          Array.from({ length: Math.max(1, num(o.sets) || 3) }, () => ({ kg: '', reps: '' }))
      };
      if (o.sub) x.sub = o.sub;
      if (o.tijd) x.tijd = true;
      if (uit) x.uit = uit;
      return x;
    });
  }
  /** Extra oefeningen uit een ander schema bij de training van vandaag: één training per dag (telt als één training). */
  function voegSchemaToe(tr, schema, uid, trainingen) {
    const nieuw = oefUit(schema, uid, schema.naam || 'Schema');
    nieuw.forEach(o => {
      if (o.sets.some(s => s.vb)) return;
      const v = vorigeKeer(trainingen || [], o.naam, tr.start);
      const vb = v ? v.oef.sets.filter(geldigeSet) : [];
      if (vb.length) o.sets.forEach((s, i) => { const w = vb[i] || vb[vb.length - 1]; s.vb = Object.assign({ kg: w.kg, reps: w.reps }, setSec(w) ? { sec: setSec(w) } : {}); });
    });
    tr.oefeningen = (tr.oefeningen || []).concat(nieuw);
    tr.extra = [...new Set((tr.extra || []).concat(schema.naam || 'Schema'))];
    return tr;
  }
  /** Training van dezelfde dag (om extra oefeningen aan toe te voegen). */
  function trainingVanDag(trainingen, t) {
    const k = dagKey(t || Date.now());
    return trainingenOp(trainingen).filter(x => dagKey(x.start) === k).pop() || null;
  }
  function schemaUit(tr) {
    return { naam: tr.naam || 'Schema', oefeningen: (tr.oefeningen || []).map(o => Object.assign({ naam: o.naam, spier: o.spier || '', spier2: (o.spier2 || []).slice(), rom: o.rom || 'vol', lg: !!o.lg, sets: Math.max(1, (o.sets || []).length) }, o.sub ? { sub: o.sub } : {}, o.tijd ? { tijd: true } : {})) };
  }
  /** Een aangepaste schema-oefening opschonen: naam ingevuld, geldige spiergroepen, 1–12 sets. */
  function schemaOefNet(oud, nieuw) {
    const o = Object.assign({}, oud, nieuw);
    o.naam = String(o.naam || '').trim() || oud.naam;
    o.spier2 = (o.spier2 || []).filter(g => g && g !== o.spier && SPIER[g]);
    if (!o.sub || groepVan(o.sub) !== o.spier) delete o.sub;
    if (!o.romNote) delete o.romNote;
    o.sets = Math.min(12, Math.max(1, Math.round(num(o.sets)) || 3));
    return o;
  }
  /** Oefening i in een schema aanpassen (naam, spiergroep, subcategorie, indirect, ROM, sets). Geeft een nieuw schema;
      trainingen die al gedaan zijn houden wat ze hadden, de volgende training met dit schema krijgt het nieuwe mee. */
  function pasSchemaOefAan(schema, i, nieuw) {
    const os = ((schema && schema.oefeningen) || []).map(o => Object.assign({}, o, { spier2: (o.spier2 || []).slice() }));
    if (!os[i] || !nieuw) return Object.assign({}, schema, { oefeningen: os });
    os[i] = schemaOefNet(os[i], nieuw);
    return Object.assign({}, schema, { oefeningen: os });
  }
  /** Laatste keer dat je deze oefening deed: sets als voorbeeld bij het invullen. */
  function vorigeKeer(trainingen, naam, voor) {
    const k = sleutel(naam);
    const trs = trainingenOp(trainingen).filter(t => t.start < (voor || Infinity)).reverse();
    for (const t of trs) {
      const o = (t.oefeningen || []).find(x => sleutel(x.naam) === k && (x.sets || []).some(geldigeSet));
      if (o) return { t: t.start, oef: o };
    }
    return null;
  }

  // ---------------------------------------------------------------- export (rijen voor Excel)
  const exportSpier = g => SPIER[g] || g || '';
  const ROM_NAAM = { vol: 'Volledig', deel: 'Gedeeltelijk', aangepast: 'Aangepast' };
  const leegOfGetal = v => (v === '' || v == null ? '' : num(v));
  const halfTekst = x => (num(x.half) ? num(x.half) + (x.halfDeel ? ' (' + x.halfDeel + ')' : '') : '');
  /** Eén rij op het blad Sets. */
  function setExportRij(t, o, x, i, bw, metRir) {
    const kg = last(o, x.kg, bw), e = telt(o) ? e1rm(kg, setReps(x), metRir ? x.rir : 0) : null;
    return [new Date(t.start), t.naam || '', o.naam, exportSpier(o.spier), subNaam(o.sub), (o.spier2 || []).map(exportSpier).join(', '), ROM_NAAM[o.rom || 'vol'] + (o.romNote ? ' (' + o.romNote + ')' : ''), telt(o) ? 'ja' : 'nee', i + 1, kg, setReps(x)]
      .concat(metRir ? [leegOfGetal(x.rir)] : [])
      .concat([e ? r1(e) : '', Math.round(setTon(o, x, bw))], setExtra(o, x));
  }
  /** Tempo, drop-set, cheat/pause/half reps, notitie en tijd van een set. */
  function setExtra(o, x) {
    return [x.tempo || '', (x.drop || []).map(dd => fmt(num(dd.kg)) + '×' + num(dd.reps)).join(' → '), num(x.cheat) || '', num(x.pauze) || '', halfTekst(x), x.notitie || o.notitie || '', setSec(x) ? tijdTekst(setSec(x)) : ''];
  }
  function exportRijen(trainingen, metingen, metRir, dagen) {
    const trs = trainingenOp(trainingen);
    const d = t => new Date(t);
    const tijd = t => t ? d(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
    const trainingRij = [['Datum', 'Training', 'Start', 'Eind', 'Duur (min)', 'Oefeningen', 'Sets', 'Herhalingen', 'Volume (kg)', 'Lichaamsgewicht (kg)', 'Algemeen', 'Notitie']];
    const setRij = [['Datum', 'Training', 'Oefening', 'Spiergroep', 'Subcategorie', 'Indirect', 'ROM', 'Telt voor progressie', 'Set', 'Gewicht (kg)', 'Herhalingen'].concat(metRir ? ['RIR'] : []).concat(['Geschatte 1RM (kg)', 'Volume (kg)', 'Tempo', 'Drop-set', 'Cheat reps', 'Pause reps', 'Half reps', 'Notitie', 'Tijd (m:ss)'])];
    trs.forEach(t => {
      const bw = gewichtOp(metingen, t.start), s = sessie(t, bw);
      trainingRij.push([d(t.start), t.naam || '', tijd(t.start), tijd(t.eind), duur(t) ? Math.round(duur(t) / 60000) : '', s.oef, s.sets, s.reps, Math.round(s.ton), bw || '', t.alg || '', t.notitie || '']);
      (t.oefeningen || []).forEach(o => (o.sets || []).filter(geldigeSet).forEach((x, i) => setRij.push(setExportRij(t, o, x, i, bw, metRir))));
    });
    const lichaam = [['Datum', 'Tijd', 'Gewicht (kg)', 'Taille (cm)', 'Borst (cm)', 'Arm (cm)', 'Been (cm)', 'Heup (cm)']];
    metingenOp(metingen).forEach(m => lichaam.push([d(m.datum), tijd(m.datum), num(m.kg), num(m.taille) || '', num(m.borst) || '', num(m.arm) || '', num(m.been) || '', num(m.heup) || '']));
    const gemW = [['Week (maandag)', 'Gemiddeld gewicht (kg)', 'Laagste', 'Hoogste', 'Metingen']];
    gewichtGemiddelden(metingen, 'week').forEach(w => gemW.push([w.k, r1(w.kg), w.min, w.max, w.n]));
    const herst = [['Datum', 'Algemeen vermoeid'].concat(SPIEREN.map(([, n]) => n + ' spierpijn'), SPIEREN.map(([, n]) => n + ' vermoeid'))];
    const st = dagStaten(trainingen, dagen), sw = v => v == null ? '' : STAND[v];
    Object.keys(st).sort().forEach(k => herst.push([new Date(dagMs(k)), sw(st[k].alg)].concat(SPIEREN.map(([g]) => sw(groepStand(st[k].pijn, g))), SPIEREN.map(([g]) => sw(groepStand(st[k].moe, g))))));
    const rec = records(trainingen, metingen);
    const prs = [['Datum', 'Soort record', 'Oefening / spiergroep', 'Nieuw', 'Was', 'Eenheid']];
    rec.events.forEach(e => prs.push([d(e.t), e.label + (e.soort === 'reps' ? ' (' + fmt(e.kg) + ' kg)' : ''), e.oef || e.trainingNaam || '', r1(e.waarde), r1(e.vorige), e.eenheid]));
    const weken = [['Week (maandag)', 'Trainingen', 'Duur (min)', 'Sets', 'Herhalingen', 'Volume (kg)'].concat(SPIEREN.map(([, n]) => n + ' sets'))];
    perPeriode(trainingen, metingen, 'week').forEach(w => weken.push([w.k, w.trainingen, Math.round(w.duur / 60000), w.sets, w.reps, Math.round(w.ton)].concat(SPIEREN.map(([g]) => w.perSpier[g] ? w.perSpier[g].sets + w.perSpier[g].ind / 2 : 0))));
    return [
      { naam: 'Trainingen', rijen: trainingRij }, { naam: 'Sets', rijen: setRij }, { naam: 'Per week', rijen: weken },
      { naam: 'Lichaam', rijen: lichaam }, { naam: 'Gewicht per week', rijen: gemW }, { naam: 'Dagcheck', rijen: herst }, { naam: 'Records', rijen: prs }
    ];
  }

  const api = {
    SPIEREN, SPIER, SUBS, TYPES, PERIODES, PR_SOORT, PIJN, DAG, STAND, subsVan, subNaam, groepVan,
    dagStaten, groepStand, trainDagen, dagMs, dagOverzicht, oefUit, voegSchemaToe, trainingVanDag,
    num, sleutel, fmt, pct, pctTekst, gem, mediaan, dagKey, weekKey, weekNr, maandKey, sinds, gokSpier,
    e1rm, telt, last, setTon, setReps, setSec, secUit, tijdTekst, geldigeSet, gewichtOp, metingenOp, gewichtGemiddelden, trainingenOp, duur,
    sessie, oefeningen, historie, records, prTekst, progressie, alleProgressie, perPeriode, perType, herstel, pijnReeks,
    verbanden, dashboard, nieuweTraining, schemaUit, pasSchemaOefAan, vorigeKeer, exportRijen
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Fit = api;
})(typeof window !== 'undefined' ? window : this);
