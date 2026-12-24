/* W2 Apps — Gereedschap: dartspellen per pijl, zonder scherm (tests/dartspel.test.js).
   Een pijl is {n, m}: n = vak (1 t/m 20, 25 = bull, 0 = mis), m = 1 enkel, 2 dubbel, 3 triple. De stand is gewone JSON.
   501 en familie staan in reken.js (daar tik je de hele beurt in); de computer gooit ook daar met de pijlen van hier. */
(function (root) {
  'use strict';
  const BORD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const MIS = { n: 0, m: 1 };
  const waarde = p => p.n * p.m;
  const mag = p => !!p && Number.isInteger(p.n) && Number.isInteger(p.m) && p.n >= 0 && (p.n <= 20 || p.n === 25) && p.m >= 1 && p.m <= (p.n === 25 ? 2 : p.n ? 3 : 1);
  const naam = p => (!p.n ? 'Mis' : p.n === 25 ? (p.m === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][p.m] + p.n);
  const nietZelf = (st, f) => st.spelers.filter((x, i) => i !== st.beurt && f(x));
  const reeks = (van, tot) => Array.from({ length: tot - van + 1 }, (_, i) => van + i);

  // ================================================================ de spellen
  /* Per spel: naam, zin, uitleg, min/max spelers, opties, speler() = beginstand, pijl(st, s, p) = wat een pijl doet,
     na(st, s) = einde van de beurt, klaar(st) = winnaars na een beurt, doel(st) = waar je het beste op gooit, regel(st, s) = wat er onder je naam staat.
     Een spel kan ook middenin een beurt uit zijn: pijl() zet dan st.uit = [nummers]. */
  const CR = [20, 19, 18, 17, 16, 15, 25];
  const besten = (st, f) => { const l = st.spelers.map(f), top = Math.max(...l); return l.map((x, i) => (x === top ? i : -1)).filter(i => i >= 0); };
  const naRondes = (st, n) => (st.beurt === 0 && st.ronde > n ? besten(st, x => x.punten) : null);
  const HALVEER = [20, 16, 'D', 17, 14, 'T', 18, 19, 25];
  const halveerNaam = h => ({ D: 'een dubbel', T: 'een triple', 25: 'de bull' }[h] || 'de ' + h);
  const raakHalveer = (h, p) => p.n > 0 && (h === 'D' ? p.m === 2 : h === 'T' ? p.m === 3 : p.n === h);
  const RIJEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const stap = n => (n > 20 ? 25 : n);
  const SPEL = {
    cricket: {
      naam: 'Cricket', e: '🏏', min: 1, max: 6, zin: 'Dicht met 15 tot en met 20 en de bull.',
      uitleg: 'Raak 20, 19, 18, 17, 16, 15 en de bull elk drie keer: dan is dat getal dicht. Een dubbel telt voor twee, een triple voor drie. Is het bij jou dicht en bij een ander nog open, dan krijg je er punten voor. Je wint als alles dicht is en niemand meer punten heeft.',
      opties: { punten: { naam: 'Punten', keuze: [[1, 'Met punten'], [0, 'Alleen dichtgooien']], std: 1 } },
      speler: () => ({ punten: 0, dicht: CR.map(() => 0) }),
      pijl(st, s, p) {
        const i = CR.indexOf(p.n); if (i < 0) return;
        const erbij = Math.min(p.m, 3 - s.dicht[i]), over = p.m - erbij; s.dicht[i] += erbij;
        if (over && st.o.punten && nietZelf(st, x => x.dicht[i] < 3).length) s.punten += over * p.n;
        if (s.dicht.every(x => x > 2) && !nietZelf(st, x => x.punten > s.punten).length) st.uit = [st.beurt];
      },
      doel(st) {
        const s = st.spelers[st.beurt], achter = nietZelf(st, x => x.punten > s.punten).length > 0, open = i => nietZelf(st, x => x.dicht[i] < 3).length > 0;
        let i = achter && st.o.punten ? CR.findIndex((n, k) => s.dicht[k] > 2 && open(k)) : -1;
        if (i < 0) i = s.dicht.findIndex(x => x < 3); if (i < 0) i = CR.findIndex((n, k) => open(k)); if (i < 0) i = 0;
        return { n: CR[i], m: CR[i] === 25 ? 2 : 3 };
      },
      regel: (st, s) => `${s.dicht.filter(x => x > 2).length} van 7 dicht`
    },
    rondje: {
      naam: 'Rondje bord', e: '🕐', min: 1, max: 6, zin: 'Van 1 naar 20 en dan de bull. Wie is er het eerst?',
      uitleg: 'Raak eerst de 1, dan de 2, tot en met de 20, en sluit af met de bull. Met springen mag je bij een dubbel twee vakken vooruit en bij een triple drie. Raak je met alle drie je pijlen, dan mag je nog een keer.',
      opties: { spring: { naam: 'Dubbels en triples', keuze: [[0, 'Tellen gewoon'], [1, 'Springen vooruit']], std: 0 }, eis: { naam: 'Raken met', keuze: [[1, 'Alles'], [2, 'Dubbels'], [3, 'Triples']], std: 1 } },
      speler: () => ({ punten: 0, op: 1 }),
      pijl(st, s, p) {
        const bull = s.op > 20; if (p.n !== stap(s.op) || (st.o.eis > 1 && p.m !== (bull ? 2 : st.o.eis))) return;
        if (bull) { s.punten = 21; st.uit = [st.beurt]; return; }
        s.op = Math.min(21, s.op + (st.o.spring && st.o.eis < 2 ? p.m : 1)); s.punten = s.op - 1; st.raak = (st.raak || 0) + 1;
      },
      na(st) { const nog = st.raak === 3; st.raak = 0; return nog; },
      doel: st => { const n = st.spelers[st.beurt].op; return { n: stap(n), m: n > 20 ? 2 : st.o.eis > 1 ? st.o.eis : st.o.spring && n < 18 ? 3 : 1 }; },
      regel: (st, s) => (s.op > 20 ? 'Nog de bull' : `Nu de ${s.op}`)
    },
    shanghai: {
      naam: 'Shanghai', e: '🏯', min: 1, max: 6, zin: 'Elke ronde één getal. Enkel, dubbel en triple in één beurt wint meteen.',
      uitleg: 'In ronde 1 tellen alleen de enen, in ronde 2 alleen de tweeën, enzovoort. Dubbel en triple tellen dubbel en driedubbel. Raak je in één beurt de enkele, de dubbele én de triple van dat getal, dan heb je Shanghai en win je meteen.',
      opties: { rondes: { naam: 'Rondes', keuze: [[7, '7'], [10, '10'], [20, '20']], std: 7 } },
      speler: () => ({ punten: 0 }),
      pijl(st, s, p) { if (p.n !== st.ronde) return; s.punten += waarde(p); if (new Set(st.worp.filter(x => x.n === st.ronde).map(x => x.m)).size === 3) { st.uit = [st.beurt]; st.wat = 'Shanghai!'; } },
      klaar: st => naRondes(st, st.o.rondes),
      doel: st => { const w = st.worp.filter(x => x.n === st.ronde).map(x => x.m), rest = [3, 2, 1].filter(m => !w.includes(m)); return { n: st.ronde, m: w.length === st.worp.length ? rest[0] : 3 }; },
      regel: st => `Ronde ${Math.min(st.ronde, st.o.rondes)} van ${st.o.rondes}`
    },
    killer: {
      naam: 'Killer', e: '💀', min: 2, max: 6, zin: 'Word killer met je eigen getal en pak de levens van de rest.',
      uitleg: 'Iedereen krijgt een eigen getal. Raak eerst de dubbel van je eigen getal: dan ben je killer. Een killer pakt een leven af door de dubbel van een ander te raken. Pas op: raak je als killer je eigen dubbel, dan kost dat jou een leven. Wie als laatste overblijft wint.',
      opties: { levens: { naam: 'Levens', keuze: [[3, '3'], [5, '5']], std: 3 }, vak: { naam: 'Raken met', keuze: [[2, 'Dubbels'], [1, 'Het hele vak']], std: 2 } },
      speler: (o, i, loot) => ({ punten: o.levens, killer: false, getal: loot[i] }),
      pijl(st, s, p) {
        if (!p.n || (st.o.vak > 1 && p.m !== 2)) return;
        const wie = st.spelers.find(x => x.getal === p.n); if (!wie || !wie.punten) return;
        if (!s.killer) { if (wie === s) s.killer = true; return; }
        wie.punten--; const er = st.spelers.map((x, i) => (x.punten > 0 ? i : -1)).filter(i => i >= 0);
        if (er.length < 2) st.uit = er; else if (!s.punten) st.stop = true;
      },
      weg: s => !s.punten,
      doel: st => { const s = st.spelers[st.beurt], m = st.o.vak; if (!s.killer) return { n: s.getal, m }; const l = nietZelf(st, x => x.punten > 0).sort((a, b) => (b.killer - a.killer) || b.punten - a.punten); return { n: l[0].getal, m }; },
      regel: (st, s) => (!s.punten ? 'Ligt eruit' : `Getal ${s.getal}${s.killer ? ' · killer 💀' : ''}`)
    },
    halveer: {
      naam: 'Halveren', e: '✂️', min: 1, max: 6, zin: 'Mis je alle drie, dan gaat de helft van je punten eraf.',
      uitleg: 'Je begint met 40 punten. Elke ronde heeft een doel: ' + HALVEER.map(halveerNaam).join(', ') + '. Alles wat je daarin raakt komt erbij. Raak je het doel met geen enkele pijl, dan worden je punten gehalveerd. De meeste punten wint.',
      opties: {}, speler: () => ({ punten: 40 }),
      pijl(st, s, p) { if (raakHalveer(HALVEER[st.ronde - 1], p)) { s.punten += waarde(p); st.raak = 1; } },
      na(st, s) { if (!st.raak) { s.punten = Math.floor(s.punten / 2); st.wat = 'Gehalveerd!'; } st.raak = 0; },
      klaar: st => naRondes(st, HALVEER.length),
      doel: st => { const h = HALVEER[Math.min(st.ronde, 9) - 1]; return h === 'D' ? { n: 16, m: 2 } : h === 'T' ? { n: 20, m: 3 } : { n: h, m: h === 25 ? 2 : 3 }; },
      regel: st => `Doel: ${halveerNaam(HALVEER[Math.min(st.ronde, 9) - 1])}`
    },
    bob27: {
      naam: 'Bob’s 27', e: '🎓', min: 1, max: 4, zin: 'Dubbels oefenen. Hoe ver kom jij met 27 punten?',
      uitleg: 'Je begint met 27 punten en gooit drie pijlen op dubbel 1, dan drie op dubbel 2, tot en met dubbel 20 en de bull. Elke dubbel die raak is levert zijn waarde op. Mis je ze alle drie, dan gaat die waarde er één keer af. Op nul of minder lig je eruit.',
      opties: {}, speler: () => ({ punten: 27, af: false }),
      pijl(st, s, p) { if (p.n === stap(st.ronde) && p.m === 2) { s.punten += waarde(p); st.raak = 1; } },
      na(st, s) { if (!st.raak) { s.punten -= 2 * stap(st.ronde); if (s.punten <= 0) { s.punten = 0; s.af = true; st.wat = 'Op nul: dat was het.'; } } st.raak = 0; },
      weg: s => s.af,
      klaar(st) { if (st.spelers.every(x => x.af)) return st.spelers.length > 1 ? [st.laatste] : []; return st.beurt <= st.laatste && st.ronde > 21 ? besten(st, x => x.punten) : null; },
      doel: st => ({ n: stap(st.ronde), m: 2 }), regel: (st, s) => (s.af ? 'Ligt eruit' : st.ronde > 20 ? 'Op de bull' : `Op dubbel ${st.ronde}`)
    },
    hoogste: {
      naam: 'Hoogste score', e: '📈', min: 1, max: 6, zin: 'Zoveel mogelijk punten in tien beurten.',
      uitleg: 'Iedereen gooit evenveel beurten en alle punten tellen op. Fijn om warm te gooien, of met mensen die nog nooit gedart hebben.',
      opties: { rondes: { naam: 'Beurten', keuze: [[5, '5'], [10, '10'], [20, '20']], std: 10 } },
      speler: () => ({ punten: 0 }), pijl(st, s, p) { s.punten += waarde(p); }, klaar: st => naRondes(st, st.o.rondes),
      doel: () => ({ n: 20, m: 3 }), regel: st => `Beurt ${Math.min(st.ronde, st.o.rondes)} van ${st.o.rondes}`
    },
    ox: {
      naam: 'Drie op een rij', e: '⭕', min: 2, max: 2, zin: 'Boter, kaas en eieren op het dartbord.',
      uitleg: 'Op het scherm staan negen vakjes met een getal, de bull in het midden. Raak een getal en het vakje is van jou. Drie op een rij wint. Is alles vol zonder rij, dan wint wie de meeste vakjes heeft.',
      opties: { vak: { naam: 'Raken met', keuze: [[1, 'Het hele vak'], [2, 'Dubbels']], std: 1 } },
      speler: () => ({ punten: 0 }), begin: (st, loot) => { st.vak = loot.slice(0, 8); st.vak.splice(4, 0, 25); st.van = Array(9).fill(-1); },
      pijl(st, s, p) {
        const i = st.vak.indexOf(p.n); if (i < 0 || st.van[i] >= 0 || (st.o.vak > 1 && p.n !== 25 && p.m !== 2)) return;
        st.van[i] = st.beurt; s.punten++;
        if (RIJEN.some(r => r.every(k => st.van[k] === st.beurt))) st.uit = [st.beurt]; else if (!st.van.includes(-1)) st.uit = besten(st, x => x.punten);
      },
      doel(st) {
        const ik = st.beurt, tel = (r, w) => r.filter(k => st.van[k] === w).length; let best = -1, b = -1;
        for (let k = 0; k < 9; k++) { if (st.van[k] >= 0) continue; let w = k === 4 ? .5 : 0; for (const r of RIJEN) if (r.includes(k)) { const a = tel(r, ik), z = tel(r, 1 - ik); w += z && a ? 0 : a === 2 ? 50 : z === 2 ? 20 : a ? 3 : 1; } if (w > b) { b = w; best = k; } }
        return { n: st.vak[best], m: st.vak[best] === 25 ? 1 : st.o.vak };
      },
      regel: (st, s) => `${s.punten} ${s.punten === 1 ? 'vakje' : 'vakjes'}`
    }
  };

  // ================================================================ spelen
  function schud(l, rnd) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const metStd = (id, o) => { const uit = {}; for (const [k, x] of Object.entries(SPEL[id].opties)) uit[k] = o && x.keuze.some(q => q[0] === o[k]) ? o[k] : x.std; return uit; };
  /** spelers: [{naam, bot}] (bot = nummer van het niveau of null). */
  function nieuw(id, spelers, opties, rnd) {
    const g = SPEL[id], loot = schud(reeks(1, 20), rnd || Math.random), o = metStd(id, opties);
    const st = { spel: id, o, beurt: 0, ronde: 1, laatste: 0, worp: [], vorig: null, uit: null, wat: '', spelers: spelers.map((x, i) => Object.assign({ naam: x.naam, bot: x.bot == null ? null : x.bot, pijlen: 0 }, g.speler(o, i, loot))) };
    if (g.begin) g.begin(st, loot);
    return st;
  }
  /** Eén pijl. Geeft een nieuwe stand; de oude blijft zoals hij was (voor ongedaan maken). */
  function pijl(oud, p) {
    if (oud.uit || !mag(p)) return oud;
    const st = JSON.parse(JSON.stringify(oud)), g = SPEL[st.spel], s = st.spelers[st.beurt]; st.wat = ''; st.stop = false;
    st.worp.push({ n: p.n, m: p.m }); s.pijlen++; g.pijl(st, s, p);
    if (!st.uit && (st.worp.length > 2 || st.stop)) eindeBeurt(st, g, s);
    return st;
  }
  function eindeBeurt(st, g, s) {
    const nog = g.na && g.na(st, s) === true; st.vorig = { wie: st.beurt, worp: st.worp }; st.worp = []; st.laatste = st.beurt;
    if (nog) { st.wat = 'Drie raak: nog een keer!'; return; }
    const n = st.spelers.length;
    for (let k = 0; k < n; k++) { st.beurt++; if (st.beurt >= n) { st.beurt = 0; st.ronde++; } if (!(g.weg && g.weg(st.spelers[st.beurt]))) break; }
    if (g.klaar) { const w = g.klaar(st); if (w) st.uit = w; }
  }
  const doel = st => SPEL[st.spel].doel(st);

  // ================================================================ de computer gooit
  /* vak = kans op het goede vak, t/d/b = kans dat triple, dubbel of bull ook echt raak is. Gemiddeld op T20: ± 30, 45, 60, 80 en 100 per beurt. */
  const NIVEAU = [
    { naam: 'Eerste keer', e: '🐣', vak: .38, t: .05, d: .07, b: .04 }, { naam: 'Kroeg', e: '🍺', vak: .57, t: .09, d: .13, b: .08 }, { naam: 'Clubspeler', e: '🎯', vak: .72, t: .17, d: .24, b: .15 },
    { naam: 'Topper', e: '🏆', vak: .85, t: .29, d: .35, b: .26 }, { naam: 'Wereldtop', e: '👑', vak: .94, t: .42, d: .45, b: .4 }];
  /** Een pijl van de computer, gemikt op {n, m}. */
  function botPijl(naar, niveau, rnd) {
    const v = NIVEAU[niveau] || NIVEAU[0], r = rnd || Math.random;
    if (naar.n === 25) { const x = r(); return x < v.b ? { n: 25, m: 2 } : x < v.b * 2.1 ? { n: 25, m: 1 } : { n: BORD[Math.floor(r() * 20)], m: 1 }; }
    let n = naar.n; if (r() >= v.vak) { const i = BORD.indexOf(n), ver = r() < .85 ? 1 : 2; n = BORD[(i + (r() < .5 ? ver : 20 - ver)) % 20]; }
    const x = r();
    if (naar.m === 3) return { n, m: x < v.t ? 3 : 1 };
    if (naar.m === 2) return x < v.d ? { n, m: 2 } : x < v.d + (1 - v.d) * .55 ? { n, m: 1 } : MIS;
    return { n, m: x < .04 ? 3 : x < .06 ? 2 : 1 };
  }
  const leesVak = t => (t === 'Bull' ? { n: 25, m: 2 } : t === '25' ? { n: 25, m: 1 } : { n: +t.replace(/\D/g, ''), m: { T: 3, D: 2 }[t[0]] || 1 });
  /** Een beurt van de computer bij 501. uitgooi = Reken.uitgooi. Geeft {score, pijlen, worp}; dood = meer dan er nog stond. */
  function botBeurt(rest, dubbel, niveau, uitgooi, rnd) {
    const worp = []; let over = rest;
    for (let i = 0; i < 3; i++) {
      const u = uitgooi(over), kan = u && u.length <= 3 - i, laag = over <= 60 && over > 40 && dubbel;
      const p = botPijl(!dubbel && over <= 20 ? { n: over, m: 1 } : kan ? leesVak(u[0]) : laag ? { n: over - 40, m: 1 } : { n: over > 62 ? 20 : over > 40 ? 19 : Math.max(1, Math.min(20, over - 2)), m: over > 62 ? 3 : 1 }, niveau, rnd);
      worp.push(p); over -= waarde(p);
      if (over < 0 || (dubbel && (over === 1 || (over === 0 && p.m !== 2)))) return { dood: true, score: 0, pijlen: 3, worp };
      if (over === 0) return { score: rest, pijlen: i + 1, worp };
    }
    return { score: rest - over, pijlen: 3, worp };
  }

  const API = { BORD, CR, SPEL, NIVEAU, HALVEER, mag, naam, waarde, nieuw, pijl, doel, botPijl, botBeurt, metStd };
  root.DartSpel = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
