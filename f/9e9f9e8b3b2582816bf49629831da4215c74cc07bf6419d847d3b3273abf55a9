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
    ['billen', 'Bilspieren'], ['kuiten', 'Kuiten'], ['trapezius', 'Trapezius']
  ];
  const SPIER = Object.fromEntries(SPIEREN);
  const TYPES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full Body'];
  const DAG = 864e5;

  // Eerste gok voor de spiergroep bij een nieuwe naam (daarna onthoudt de app wat je zelf koos).
  const GOK = [
    [/bench|borst|chest|fly|flye|pec|dip|push.?up|opdrukk/i, 'borst', ['triceps', 'schouders']],
    [/squat|leg press|beenpers|lunge|split|hack|leg ext|extension|step.?up|quad/i, 'quadriceps', ['billen']],
    [/rdl|roemeens|romanian|leg curl|hamstring|nordic|good morning/i, 'hamstrings', ['billen']],
    [/deadlift|dead lift/i, 'hamstrings', ['rug', 'billen']],
    [/hip thrust|glute|bil|kickback|abduct/i, 'billen', ['hamstrings']],
    [/calf|kuit/i, 'kuiten', []],
    [/shrug/i, 'trapezius', []],
    [/row|roei|pull.?up|chin|lat|pulldown|pullover|rug/i, 'rug', ['biceps']],
    [/curl|bicep/i, 'biceps', ['onderarmen']],
    [/tricep|pushdown|skull|french|kickback|extension/i, 'triceps', []],
    [/press|ohp|schouder|shoulder|lateral|raise|delt|face pull/i, 'schouders', ['triceps']],
    [/crunch|plank|buik|ab |abs|sit.?up|leg raise|core/i, 'buik', []],
    [/wrist|pols|grip|farmer|onderarm/i, 'onderarmen', []]
  ];
  function gokSpier(naam) {
    for (const [re, s, s2] of GOK) if (re.test(' ' + naam + ' ')) return { spier: s, spier2: s2.slice() };
    return { spier: '', spier2: [] };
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
  const geldigeSet = s => setReps(s) > 0 || dropReps(s) > 0;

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
    const out = { sets: 0, reps: 0, ton: 0, oef: 0, perSpier: {}, perOef: {} };
    (tr.oefeningen || []).forEach(o => {
      const sets = (o.sets || []).filter(geldigeSet);
      if (!sets.length) return;
      out.oef++;
      const po = { naam: o.naam, sets: sets.length, reps: 0, ton: 0, e1: null, topKg: 0, telt: telt(o), repsBij: {} };
      sets.forEach(s => {
        const reps = setReps(s) + dropReps(s);
        po.reps += reps; po.ton += setTon(o, s, bw);
        const kg = last(o, s.kg, bw);
        if (setReps(s) > 0) {
          po.topKg = Math.max(po.topKg, kg);
          const kk = r1(kg); po.repsBij[kk] = Math.max(po.repsBij[kk] || 0, setReps(s));
          const e = e1rm(kg, setReps(s), s.rir);
          if (e != null && (po.e1 == null || e > po.e1)) po.e1 = e;
        }
      });
      out.sets += po.sets; out.reps += po.reps; out.ton += po.ton;
      const k = sleutel(o.naam);
      if (out.perOef[k]) { const a = out.perOef[k]; a.sets += po.sets; a.reps += po.reps; a.ton += po.ton; a.topKg = Math.max(a.topKg, po.topKg); if (po.e1 != null && (a.e1 == null || po.e1 > a.e1)) a.e1 = po.e1; a.telt = a.telt && po.telt; Object.entries(po.repsBij).forEach(([kg, r]) => { a.repsBij[kg] = Math.max(a.repsBij[kg] || 0, r); }); }
      else out.perOef[k] = po;
      if (o.spier) { const g = out.perSpier[o.spier] = out.perSpier[o.spier] || nieuwSpier(); g.sets += po.sets; g.reps += po.reps; g.ton += po.ton; }
      (o.spier2 || []).filter(g2 => g2 && g2 !== o.spier).forEach(g2 => { const g = out.perSpier[g2] = out.perSpier[g2] || nieuwSpier(); g.ind += po.sets; });
    });
    return out;
  }

  // ---------------------------------------------------------------- historie per oefening
  /** Alle oefeningen die ooit gedaan zijn, met laatste spiergroep/ROM/lichaamsgewicht-keuze (voor aanvullen bij typen). */
  function oefeningen(trainingen) {
    const m = {};
    trainingenOp(trainingen).forEach(t => (t.oefeningen || []).forEach(o => {
      const k = sleutel(o.naam); if (!k) return;
      const x = m[k] = m[k] || { naam: o.naam.trim(), n: 0, laatst: 0 };
      x.naam = o.naam.trim(); x.spier = o.spier || x.spier || ''; x.spier2 = (o.spier2 || []).slice(); x.rom = o.rom || 'vol'; x.lg = !!o.lg;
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
  const PR_SOORT = { kg: 'Zwaarste gewicht', reps: 'Meeste herhalingen bij dit gewicht', e1: 'Hoogste geschatte 1RM', volOef: 'Hoogste volume (oefening)', volSessie: 'Hoogste volume (training)', spier: 'Hoogste volume per spiergroep' };
  /** Loopt alle trainingen op volgorde door. Geeft de huidige records en alle momenten waarop een record verbeterd werd.
      De eerste keer is een beginstand, geen record. Alleen volledige ROM telt (behalve volume per training/spiergroep). */
  function records(trainingen, metingen) {
    const huidig = { oef: {}, sessie: null, spier: {} }, events = [];
    trainingenOp(trainingen).forEach(t => {
      if (!t.oefeningen || !t.oefeningen.length) return;
      const bw = gewichtOp(metingen, t.start), s = sessie(t, bw);
      const ev = (soort, extra) => events.push(Object.assign({ t: t.start, training: t.id, trainingNaam: t.naam, soort, label: PR_SOORT[soort] }, extra));
      Object.entries(s.perOef).forEach(([k, o]) => {
        if (!o.telt) return;
        const h = huidig.oef[k], eerste = !h;
        const r = huidig.oef[k] = h || { naam: o.naam, kg: 0, e1: 0, volOef: 0, reps: {}, sinds: t.start };
        r.naam = o.naam;
        if (o.topKg > r.kg) { if (!eerste) ev('kg', { oef: o.naam, waarde: o.topKg, vorige: r.kg, eenheid: 'kg' }); r.kg = o.topKg; }
        if (o.e1 != null && o.e1 > r.e1 + 1e-9) { if (!eerste && r.e1) ev('e1', { oef: o.naam, waarde: o.e1, vorige: r.e1, eenheid: 'kg' }); r.e1 = o.e1; }
        if (o.ton > r.volOef) { if (!eerste) ev('volOef', { oef: o.naam, waarde: o.ton, vorige: r.volOef, eenheid: 'kg' }); r.volOef = o.ton; }
        Object.entries(o.repsBij).forEach(([kg, n]) => {
          const v = r.reps[kg];
          if (v != null && n > v) ev('reps', { oef: o.naam, kg: +kg, waarde: n, vorige: v, eenheid: 'herh.' });
          if (v == null || n > v) r.reps[kg] = n;
        });
      });
      if (huidig.sessie == null) huidig.sessie = s.ton;
      else if (s.ton > huidig.sessie) { ev('volSessie', { waarde: s.ton, vorige: huidig.sessie, eenheid: 'kg' }); huidig.sessie = s.ton; }
      Object.entries(s.perSpier).forEach(([g, v]) => {
        if (!v.ton) return;
        const h = huidig.spier[g];
        if (h == null) huidig.spier[g] = v.ton;
        else if (v.ton > h) { ev('spier', { spier: g, oef: SPIER[g] || g, waarde: v.ton, vorige: h, eenheid: 'kg' }); huidig.spier[g] = v.ton; }
      });
    });
    return { huidig, events };
  }
  function prTekst(e) {
    if (e.soort === 'reps') return `${e.oef}: ${e.waarde}× ${fmt(e.kg)} kg (was ${e.vorige}×)`;
    if (e.soort === 'volSessie') return `Training ${e.trainingNaam || ''}: ${fmt(e.waarde, 0)} kg volume (was ${fmt(e.vorige, 0)})`.replace('  ', ' ');
    if (e.soort === 'spier') return `${e.oef}: ${fmt(e.waarde, 0)} kg in één training (was ${fmt(e.vorige, 0)})`;
    if (e.soort === 'volOef') return `${e.oef}: ${fmt(e.waarde, 0)} kg volume (was ${fmt(e.vorige, 0)})`;
    if (e.soort === 'e1') return `${e.oef}: e1RM ${fmt(e.waarde, 1)} kg (was ${fmt(e.vorige, 1)})`;
    return `${e.oef}: ${fmt(e.waarde)} kg (was ${fmt(e.vorige)})`;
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
      const p = per[k] = per[k] || { k, trainingen: 0, duur: 0, sets: 0, reps: 0, ton: 0, perSpier: {}, dagen: {}, perType: {}, spierDagen: {} };
      const s = sessie(t, gewichtOp(metingen, t.start));
      p.trainingen++; p.duur += duur(t); p.sets += s.sets; p.reps += s.reps; p.ton += s.ton;
      const dag = (new Date(t.start).getDay() + 6) % 7; p.dagen[dag] = (p.dagen[dag] || 0) + s.sets;
      const ty = t.naam || 'Training'; p.perType[ty] = (p.perType[ty] || 0) + s.ton;
      Object.entries(s.perSpier).forEach(([g, v]) => {
        const x = p.perSpier[g] = p.perSpier[g] || nieuwSpier();
        x.sets += v.sets; x.ind += v.ind; x.reps += v.reps; x.ton += v.ton;
        if (v.sets > 0) (p.spierDagen[g] = p.spierDagen[g] || new Set()).add(dagKey(t.start));
      });
    });
    return Object.keys(per).sort().map(k => { const p = per[k]; p.freq = Object.fromEntries(Object.entries(p.spierDagen).map(([g, s]) => [g, s.size])); delete p.spierDagen; return p; });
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

  // ---------------------------------------------------------------- herstel en spierpijn
  /** Per spiergroep: dagen sinds de vorige training van die groep (direct) op het moment dat je aangaf uitgerust/moe te zijn,
      en spierpijn (vóór de training) uitgezet tegen die dagen. */
  function herstel(trainingen) {
    const trs = trainingenOp(trainingen), vorige = {}, uit = {};
    SPIEREN.forEach(([g]) => { uit[g] = { uitgerust: [], moe: [], pijn: [] }; });
    trs.forEach(t => {
      SPIEREN.forEach(([g]) => {
        const v = vorige[g];
        if (v != null) {
          const dagen = (t.start - v) / DAG;
          const st = t.moe && t.moe[g];
          if (st === 'uitgerust' || st === 'moe') uit[g][st].push(dagen);
          if (t.pijn && t.pijn[g] != null && t.pijn[g] !== '') uit[g].pijn.push({ dagen, pijn: num(t.pijn[g]), t: t.start });
        }
      });
      (t.oefeningen || []).forEach(o => { if (o.spier && (o.sets || []).some(geldigeSet)) vorige[o.spier] = Math.max(vorige[o.spier] || 0, t.start); });
    });
    return SPIEREN.map(([g, naam]) => {
      const x = uit[g];
      return { spier: g, naam, uitgerust: gem(x.uitgerust), moe: gem(x.moe), nU: x.uitgerust.length, nM: x.moe.length, pijn: x.pijn, laatst: vorige[g] || 0 };
    });
  }
  /** Spierpijn per spiergroep door de tijd (vóór en na de training). */
  function pijnReeks(trainingen, spier, vanaf) {
    return trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0)).map(t => ({
      t: t.start, voor: t.pijn && t.pijn[spier] != null && t.pijn[spier] !== '' ? num(t.pijn[spier]) : null,
      na: t.pijnNa && t.pijnNa[spier] != null && t.pijnNa[spier] !== '' ? num(t.pijnNa[spier]) : null
    })).filter(p => p.voor != null || p.na != null);
  }
  const PIJN = ['Geen spierpijn', 'Zeer licht', 'Zeer licht', 'Licht', 'Licht', 'Matig', 'Matig', 'Ernstig', 'Ernstig', 'Zeer ernstig', 'Zeer ernstig'];

  // ---------------------------------------------------------------- verbanden (in gewone taal)
  const n2 = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);
  function verbanden(trainingen, metingen, vanaf) {
    const trs = trainingenOp(trainingen).filter(t => t.start >= (vanaf || 0));
    const uit = [];
    if (!trs.length) return uit;
    const prog = alleProgressie(trainingen, metingen, vanaf).filter(p => p.n > 1 && p.e1.pct != null);

    // 1. Lichaamsgewicht en kracht
    const m = metingenOp(metingen).filter(x => x.datum >= (vanaf || 0));
    if (m.length) {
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

    // 2. Volume en spierpijn: sets in een training tegen de spierpijn bij de volgende training van die groep.
    {
      const paren = [];
      const all = trainingenOp(trainingen);
      SPIEREN.forEach(([g]) => {
        let vol = null;
        all.forEach(t => {
          if (vol != null && t.start >= (vanaf || 0) && t.pijn && t.pijn[g] != null && t.pijn[g] !== '') paren.push({ g, sets: vol, pijn: num(t.pijn[g]) });
          const s = sessie(t, 0).perSpier[g];
          if (s && s.sets) vol = s.sets + s.ind / 2;
        });
      });
      if (paren.length) {
        const md = mediaan(paren.map(p => p.sets));
        const hoog = paren.filter(p => p.sets > md), laag = paren.filter(p => p.sets <= md);
        let tekst;
        if (!hoog.length || !laag.length) tekst = `Gemiddelde spierpijn na een training van een spiergroep: ${fmt(gem(paren.map(p => p.pijn)), 1)} op 10 (${n2(paren.length, 'keer', 'keer')} gemeten). Zodra je volume verschilt, vergelijkt de app meer en minder sets.`;
        else {
          const ph = gem(hoog.map(p => p.pijn)), pl = gem(laag.map(p => p.pijn));
          tekst = `Na meer dan ${fmt(md, 1)} sets voor een spiergroep was je spierpijn de volgende keer gemiddeld ${fmt(ph, 1)} op 10, na minder ${fmt(pl, 1)}` +
            (pl > 0 ? ` (${pctTekst(pct(pl, ph), 0)}).` : '.') + ` ${hoog.length + laag.length} keer gemeten.`;
        }
        uit.push({ id: 'pijn', titel: 'Trainingsvolume en spierpijn', tekst, n: paren.length });
      }
    }

    // 3. Moe of uitgerust tegen prestatie: e1RM tegenover je beste stand tot dan toe.
    {
      const best = {}, st = { moe: [], uitgerust: [] };
      trainingenOp(trainingen).forEach(t => {
        const bw = gewichtOp(metingen, t.start), s = sessie(t, bw);
        (t.oefeningen || []).forEach(o => {
          const k = sleutel(o.naam), x = s.perOef[k];
          if (!x || !x.telt || x.e1 == null) return;
          const toestand = (t.moe && o.spier && t.moe[o.spier]) || t.alg || '';
          if (best[k] && t.start >= (vanaf || 0) && st[toestand]) st[toestand].push((x.e1 / best[k] - 1) * 100);
          best[k] = Math.max(best[k] || 0, x.e1);
        });
      });
      if (st.moe.length || st.uitgerust.length) {
        const gm = gem(st.moe), gu = gem(st.uitgerust);
        let tekst = '';
        if (gu != null) tekst += `Uitgerust lag je geschatte 1RM gemiddeld ${pctTekst(gu)} ten opzichte van je beste stand tot dan toe (${n2(st.uitgerust.length, 'oefening', 'oefeningen')}). `;
        if (gm != null) tekst += `Moe was dat ${pctTekst(gm)} (${n2(st.moe.length, 'oefening', 'oefeningen')}). `;
        if (gu != null && gm != null) tekst += Math.abs(gu - gm) < 0.5 ? 'Weinig verschil.' : `Verschil: ${fmt(Math.abs(gu - gm), 1)} procentpunt ${gm < gu ? 'lager als je moe was' : 'hoger als je moe was'}.`;
        uit.push({ id: 'moe', titel: 'Vermoeidheid en prestatie', tekst: tekst.trim(), n: st.moe.length + st.uitgerust.length });
      }
    }

    // 4. Hersteltijd per spiergroep
    {
      const h = herstel(trainingen).filter(x => x.nU || x.nM);
      if (h.length) {
        const regels = h.map(x => `${x.naam}: ` + [x.uitgerust != null ? `uitgerust na gemiddeld ${fmt(x.uitgerust, 1)} dagen` : '', x.moe != null ? `moe na ${fmt(x.moe, 1)} dagen` : ''].filter(Boolean).join(', '));
        uit.push({ id: 'herstel', titel: 'Hoe lang herstel duurt', tekst: 'Dagen sinds de vorige training van die spiergroep, op het moment dat je hem uitgerust of moe noemde. ' + regels.join('. ') + '.', regels, n: h.reduce((s, x) => s + x.nU + x.nM, 0) });
      }
    }

    // 5. Frequentie en progressie: per spiergroep keer per week tegen de gemiddelde e1RM-groei van de oefeningen.
    {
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

    // 6. Stagnatie: drie trainingen zonder hogere e1RM terwijl het volume gelijk bleef.
    {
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
    return uit;
  }

  // ---------------------------------------------------------------- dashboard
  function dashboard(trainingen, metingen, nu) {
    nu = nu || Date.now();
    const trs = trainingenOp(trainingen);
    const wk = weekKey(nu), mk = maandKey(nu);
    const dezeWeek = trs.filter(t => weekKey(t.start) === wk), dezeMaand = trs.filter(t => maandKey(t.start) === mk);
    const stat = ts => ts.reduce((a, t) => { const s = sessie(t, gewichtOp(metingen, t.start)); a.duur += duur(t); a.ton += s.ton; a.sets += s.sets; a.n++; return a; }, { n: 0, duur: 0, ton: 0, sets: 0 });
    const m = metingenOp(metingen);
    const week7 = m.filter(x => x.datum > nu - 7 * DAG);
    const vier = trs.filter(t => t.start > nu - 28 * DAG);
    const spierWeek = {};
    dezeWeek.forEach(t => Object.entries(sessie(t, 0).perSpier).forEach(([g, v]) => { spierWeek[g] = (spierWeek[g] || 0) + v.sets + v.ind / 2; }));
    const rec = records(trainingen, metingen);
    const laatsteTr = trs[trs.length - 1];
    return {
      week: stat(dezeWeek), maand: stat(dezeMaand), totaal: stat(trs),
      gewicht: m.length ? num(m[m.length - 1].kg) : null, gewichtDatum: m.length ? m[m.length - 1].datum : 0,
      gewichtGem: week7.length ? gem(week7.map(x => num(x.kg))) : null, gewichtN: week7.length,
      freq: vier.length / 4,
      progressie: alleProgressie(trainingen, metingen, nu - 28 * DAG).filter(p => p.n > 1 && p.e1.pct != null).slice(0, 4),
      prs: rec.events.slice(-5).reverse(),
      spieren: Object.entries(spierWeek).sort((a, b) => b[1] - a[1]).map(([g, sets]) => ({ g, naam: SPIER[g] || g, sets })),
      moe: laatsteTr ? { alg: laatsteTr.alg || '', per: laatsteTr.moe || {}, t: laatsteTr.start } : null,
      pijn: laatsteTr && laatsteTr.pijn ? Object.entries(laatsteTr.pijn).filter(([, v]) => v !== '' && v != null && num(v) > 0).map(([g, v]) => ({ g, naam: SPIER[g] || g, v: num(v) })).sort((a, b) => b.v - a.v) : [],
      recent: trs.slice(-5).reverse()
    };
  }

  // ---------------------------------------------------------------- invoer
  /** Nieuwe training, eventueel op basis van een eerdere training of schema (zonder de gewichten over te nemen als
      sets, maar wel als voorbeeld: `vorig` bij elke oefening). */
  function nieuweTraining(naam, bron, uid, nu) {
    nu = nu || Date.now();
    const t = { naam: naam || 'Training', start: nu, eind: 0, klaar: false, alg: '', moe: {}, pijn: {}, pijnNa: {}, notitie: '', oefeningen: [] };
    if (bron && bron.oefeningen) t.oefeningen = bron.oefeningen.map(o => ({
      id: uid(), naam: o.naam, spier: o.spier || '', spier2: (o.spier2 || []).slice(), rom: o.rom || 'vol', romNote: o.romNote || '', lg: !!o.lg, notitie: '',
      // Zelf invullen: gewicht en herhalingen blijven leeg, de vorige keer staat er grijs als voorbeeld (vb).
      sets: Array.isArray(o.sets) ? o.sets.filter(geldigeSet).map(s => ({ kg: '', reps: '', vb: { kg: s.kg, reps: s.reps } })) :
        Array.from({ length: Math.max(1, num(o.sets) || 3) }, () => ({ kg: '', reps: '' }))
    }));
    return t;
  }
  function schemaUit(tr) {
    return { naam: tr.naam || 'Schema', oefeningen: (tr.oefeningen || []).map(o => ({ naam: o.naam, spier: o.spier || '', spier2: (o.spier2 || []).slice(), rom: o.rom || 'vol', lg: !!o.lg, sets: Math.max(1, (o.sets || []).length) })) };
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
  function exportRijen(trainingen, metingen, metRir) {
    const trs = trainingenOp(trainingen);
    const d = t => new Date(t);
    const tijd = t => t ? d(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
    const sp = g => SPIER[g] || g || '';
    const trainingRij = [['Datum', 'Training', 'Start', 'Eind', 'Duur (min)', 'Oefeningen', 'Sets', 'Herhalingen', 'Volume (kg)', 'Lichaamsgewicht (kg)', 'Algemeen', 'Notitie']];
    const setRij = [['Datum', 'Training', 'Oefening', 'Spiergroep', 'Indirect', 'ROM', 'Telt voor progressie', 'Set', 'Gewicht (kg)', 'Herhalingen'].concat(metRir ? ['RIR'] : []).concat(['Geschatte 1RM (kg)', 'Volume (kg)', 'Tempo', 'Drop-set', 'Cheat reps', 'Pause reps', 'Half reps', 'Notitie'])];
    trs.forEach(t => {
      const bw = gewichtOp(metingen, t.start), s = sessie(t, bw);
      trainingRij.push([d(t.start), t.naam || '', tijd(t.start), tijd(t.eind), duur(t) ? Math.round(duur(t) / 60000) : '', s.oef, s.sets, s.reps, Math.round(s.ton), bw || '', t.alg || '', t.notitie || '']);
      (t.oefeningen || []).forEach(o => (o.sets || []).filter(geldigeSet).forEach((x, i) => {
        const kg = last(o, x.kg, bw), e = telt(o) ? e1rm(kg, setReps(x), metRir ? x.rir : 0) : null;
        setRij.push([d(t.start), t.naam || '', o.naam, sp(o.spier), (o.spier2 || []).map(sp).join(', '), { vol: 'Volledig', deel: 'Gedeeltelijk', aangepast: 'Aangepast' }[o.rom || 'vol'] + (o.romNote ? ' (' + o.romNote + ')' : ''), telt(o) ? 'ja' : 'nee', i + 1, kg, setReps(x)]
          .concat(metRir ? [x.rir === '' || x.rir == null ? '' : num(x.rir)] : [])
          .concat([e ? r1(e) : '', Math.round(setTon(o, x, bw)), x.tempo || '', (x.drop || []).map(dd => fmt(num(dd.kg)) + '×' + num(dd.reps)).join(' → '), num(x.cheat) || '', num(x.pauze) || '', num(x.half) ? num(x.half) + (x.halfDeel ? ' (' + x.halfDeel + ')' : '') : '', x.notitie || o.notitie || '']));
      }));
    });
    const lichaam = [['Datum', 'Tijd', 'Gewicht (kg)', 'Taille (cm)', 'Borst (cm)', 'Arm (cm)', 'Been (cm)', 'Heup (cm)']];
    metingenOp(metingen).forEach(m => lichaam.push([d(m.datum), tijd(m.datum), num(m.kg), num(m.taille) || '', num(m.borst) || '', num(m.arm) || '', num(m.been) || '', num(m.heup) || '']));
    const gemW = [['Week (maandag)', 'Gemiddeld gewicht (kg)', 'Laagste', 'Hoogste', 'Metingen']];
    gewichtGemiddelden(metingen, 'week').forEach(w => gemW.push([w.k, r1(w.kg), w.min, w.max, w.n]));
    const herst = [['Datum', 'Training', 'Algemeen'].concat(SPIEREN.map(([, n]) => n + ' vóór'), SPIEREN.map(([, n]) => n + ' spierpijn vóór'), SPIEREN.map(([, n]) => n + ' spierpijn na'))];
    trs.forEach(t => herst.push([d(t.start), t.naam || '', t.alg || ''].concat(
      SPIEREN.map(([g]) => (t.moe || {})[g] || ''),
      SPIEREN.map(([g]) => (t.pijn || {})[g] === undefined || (t.pijn || {})[g] === '' ? '' : num(t.pijn[g])),
      SPIEREN.map(([g]) => (t.pijnNa || {})[g] === undefined || (t.pijnNa || {})[g] === '' ? '' : num(t.pijnNa[g])))));
    const rec = records(trainingen, metingen);
    const prs = [['Datum', 'Soort record', 'Oefening / spiergroep', 'Nieuw', 'Was', 'Eenheid']];
    rec.events.forEach(e => prs.push([d(e.t), e.label + (e.soort === 'reps' ? ' (' + fmt(e.kg) + ' kg)' : ''), e.oef || e.trainingNaam || '', r1(e.waarde), r1(e.vorige), e.eenheid]));
    const weken = [['Week (maandag)', 'Trainingen', 'Duur (min)', 'Sets', 'Herhalingen', 'Volume (kg)'].concat(SPIEREN.map(([, n]) => n + ' sets'))];
    perPeriode(trainingen, metingen, 'week').forEach(w => weken.push([w.k, w.trainingen, Math.round(w.duur / 60000), w.sets, w.reps, Math.round(w.ton)].concat(SPIEREN.map(([g]) => w.perSpier[g] ? w.perSpier[g].sets + w.perSpier[g].ind / 2 : 0))));
    return [
      { naam: 'Trainingen', rijen: trainingRij }, { naam: 'Sets', rijen: setRij }, { naam: 'Per week', rijen: weken },
      { naam: 'Lichaam', rijen: lichaam }, { naam: 'Gewicht per week', rijen: gemW }, { naam: 'Herstel', rijen: herst }, { naam: 'Records', rijen: prs }
    ];
  }

  const api = {
    SPIEREN, SPIER, TYPES, PERIODES, PR_SOORT, PIJN, DAG,
    num, sleutel, fmt, pct, pctTekst, gem, mediaan, dagKey, weekKey, weekNr, maandKey, sinds, gokSpier,
    e1rm, telt, last, setTon, setReps, geldigeSet, gewichtOp, metingenOp, gewichtGemiddelden, trainingenOp, duur,
    sessie, oefeningen, historie, records, prTekst, progressie, alleProgressie, perPeriode, perType, herstel, pijnReeks,
    verbanden, dashboard, nieuweTraining, schemaUit, vorigeKeer, exportRijen
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Fit = api;
})(typeof window !== 'undefined' ? window : this);
