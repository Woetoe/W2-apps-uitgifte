/* W2 Apps — Hoffeest: de regels van het bordspel, zonder scherm (tests/hoffeest.test.js). De stand S is gewone JSON en kan dus bewaard worden.

   S.fase: 'auto'   → verder(S): de volgende gebeurtenis. S.gebeurt vertelt het scherm wat er te laten zien is.
           'vraag'  → S.vraag = { p, soort, kop, tekst, opties: [{ id, em, naam, sub, uit, plek }] }; antwoord(S, id) of bot(S) voor een computer.
           'mini'   → S.mini = { id, wie: [spelers], teams, duel, inzet }; na het minispel uitslag(S, waarden), hoger is beter.
           'einde'  → S.eind = { bonus, volgorde }. */
(function (root) {
  'use strict';
  const BORDEN = typeof module !== 'undefined' ? require('./borden.js') : root.HOFBORDEN;
  const PRIJS = 20, MAX = 3, OGEN = 8, RAAF = 5, RAAFKROON = 30;
  const SPUL = {
    dubbel: ['🎲', 'Dubbele dobbelsteen', 'Gooi er twee tegelijk', 6], goud: ['✨', 'Gouden dobbelsteen', 'Kies zelf je worp, 1 tot en met 8', 9],
    stroop: ['🍯', 'Pot stroop', 'Iemand komt volgende beurt hooguit 3 vakjes ver', 5], spiegel: ['🪞', 'Ruilspiegel', 'Wissel van plek met iemand', 8],
    grijper: ['🧤', 'Lange vingers', 'Pak 8 dukaten van iemand', 10], koets: ['🐎', 'Kroonkoets', 'Rijd tot vlak voor de kroon', 18]
  };
  const RAD = [['Jackpot! 20 dukaten', '💰'], ['10 dukaten erbij', '🪙'], ['5 dukaten kwijt', '🕳️'], ['Een cadeautje', '🎁'], ['Iedereen geeft jou 3 dukaten', '🤲'], ['Jij geeft iedereen 3 dukaten', '🎈']];
  let lijst = [];   // de minispellen, van minispellen.js
  const bord = S => BORDEN[S.bord], kies = (l, r) => l[Math.floor(r() * l.length)];

  function nieuw(o) {
    const S = { v: 1, bord: o.bord || 0, rondes: o.rondes || 8, ronde: 1, beurt: 0, extra: o.extra !== false, kroon: 0, fase: 'auto', staat: 'ronde', gebeurt: null, vraag: null, mini: null, over: 0, gehad: [],
      sp: o.spelers.map(s => ({ naam: s.naam, kar: s.kar, mens: !!s.mens, d: 10, kr: 0, plek: 0, spul: [], stroop: false, st: { mini: 0, geld: 0, pech: 0, loop: 0 } })) };
    S.kroon = nieuweKroon(S, o.rnd || Math.random); return S;
  }
  /** Een andere plek voor de kroon, niet vlak voor iemands neus. */
  function nieuweKroon(S, r) { const l = bord(S).kroon.filter(k => k !== S.kroon), ver = l.filter(k => S.sp.every(s => afstand(S, s.plek, k) > 3)); return kies(ver.length ? ver : l, r); }
  function afstand(S, van, naar) { const v = bord(S).vak, had = { [van]: 0 }, rij = [van]; while (rij.length) { const a = rij.shift(); if (a === naar) return had[a]; for (const b of v[a].naar) if (!(b in had)) { had[b] = had[a] + 1; rij.push(b); } } return 99; }
  function geld(s, n) { const oud = s.d; s.d = Math.max(0, s.d + n); if (s.d > oud) s.st.geld += s.d - oud; return s.d - oud; }
  /** Dukaten van de een naar de ander; geeft terug hoeveel het er echt waren. */
  function pak(van, naar, n) { const h = Math.min(van.d, n); geld(van, -h); geld(naar, h); return h; }
  const meld = (S, tekst, em, meer) => { S.gebeurt = Object.assign({ soort: 'meld', p: S.beurt, tekst, em }, meer); };
  const slot = S => S.rondes >= 5 && S.ronde > S.rondes - 2;
  const anderen = S => S.sp.map((s, i) => i).filter(i => i !== S.beurt);
  function vraag(S, soort, kop, opties, tekst) { S.fase = 'vraag'; S.gebeurt = null; S.vraag = { p: S.beurt, soort, kop, tekst: tekst || '', opties }; }

  // ---------------------------------------------------------------- gebeurtenissen per bord
  const GEBEURT = {
    bijen(S, s) { const v = bord(S).vak; let n = 3; while (n--) { const l = v.findIndex(x => x.naar.includes(s.plek)); s.plek = l; } meld(S, `Bijen! ${s.naam} rent drie vakjes terug.`, '🐝'); },
    vijver(S, s) { geld(s, 8); meld(S, `${s.naam} vist 8 dukaten uit de vijver.`, '⛲'); },
    tuinman(S, s, r) { S.kroon = nieuweKroon(S, r); meld(S, 'De tuinman harkt de kroon weg. Hij ligt nu ergens anders!', '🧑‍🌾', { kroon: true }); },
    deur(S, s) { const l = bord(S).vak.map((x, i) => i).filter(i => bord(S).vak[i].t === 'e'), i = l.indexOf(s.plek); s.plek = l[(i + 1) % l.length]; meld(S, `Een geheime deur! ${s.naam} komt ergens anders uit.`, '🚪'); },
    spook(S, s) { const rijk = anderen(S).map(i => S.sp[i]).sort((a, b) => b.d - a.d)[0], n = pak(rijk, s, 8); meld(S, n ? `Het spook brengt ${s.naam} ${n} dukaten van ${rijk.naam}.` : 'Het spook vindt nergens een dukaat.', '👻'); },
    instorting(S) { S.sp.forEach(x => geld(x, -4)); meld(S, 'Het plafond brokkelt af. Iedereen verliest 4 dukaten.', '🪨'); },
    glijden(S, s) { for (let i = 0; i < 4; i++) s.plek = bord(S).vak[s.plek].naar[0]; meld(S, `Glad! ${s.naam} glijdt vier vakjes door.`, '⛸️'); },
    sneeuwpop(S, s, r) { krijgSpul(S, s, r, 'De sneeuwpop'); },
    noorderlicht(S) { S.sp.forEach(x => geld(x, 6)); meld(S, 'Noorderlicht! Iedereen krijgt 6 dukaten.', '🌌'); }
  };
  function krijgSpul(S, s, r, wie) {
    if (s.spul.length >= MAX) { geld(s, 5); meld(S, `${s.naam} heeft zijn zakken vol en krijgt 5 dukaten.`, '🪙'); return; }
    const k = kies(['dubbel', 'dubbel', 'goud', 'stroop', 'stroop', 'spiegel', 'grijper', 'koets'], r); s.spul.push(k); meld(S, `${wie} geeft ${s.naam}: ${SPUL[k][1]}.`, SPUL[k][0]);
  }
  function rad(S, s, r) {
    const i = kies([0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5], r);
    if (i === 0) geld(s, 20); else if (i === 1) geld(s, 10); else if (i === 2) geld(s, -5); else if (i === 3) krijgSpul(S, s, r, 'Het rad');
    else if (i === 4) anderen(S).forEach(j => pak(S.sp[j], s, 3)); else anderen(S).forEach(j => pak(s, S.sp[j], 3));
    const g = i === 3 ? S.gebeurt : { tekst: RAD[i][0], em: RAD[i][1] }; S.gebeurt = { soort: 'rad', p: S.beurt, tekst: g.tekst, em: g.em };
  }

  // ---------------------------------------------------------------- een beurt, stap voor stap
  const STAAT = {
    ronde(S) { S.beurt = 0; S.staat = 'beurt'; S.gebeurt = { soort: 'ronde', tekst: S.ronde === S.rondes ? 'Laatste ronde!' : `Ronde ${S.ronde} van ${S.rondes}`, sub: slot(S) ? 'Slotspurt: groene en paarse vakjes tellen dubbel.' : '' }; },
    beurt(S) {
      const s = S.sp[S.beurt]; S.gebruikt = S.gebruikt || false;
      const o = [{ id: 'gooi', em: '🎲', naam: 'Gooien', sub: s.stroop ? 'Vast in de stroop: hooguit 3' : '1 tot en met ' + OGEN }];
      if (!S.gebruikt) s.spul.forEach((k, i) => o.push({ id: 'spul:' + i, em: SPUL[k][0], naam: SPUL[k][1], sub: SPUL[k][2], uit: k === 'goud' && s.stroop }));
      vraag(S, 'beurt', s.naam + ' is aan de beurt', o);
    },
    stap(S, r) {
      const s = S.sp[S.beurt], v = bord(S).vak[s.plek]; if (S.over <= 0) { S.staat = 'land'; verder(S, r); return; }
      if (v.naar.length > 1) vraag(S, 'splitsing', 'Welke kant op?', v.naar.map((n, i) => ({ id: String(n), em: i ? '↪️' : '⬆️', naam: i ? 'Zijpad' : 'Rondweg', sub: `Kroon: nog ${afstand(S, n, S.kroon) + 1} vakjes`, plek: n })), `Nog ${S.over} te gaan`); else zet(S, v.naar[0]);
    },
    aankomst(S, r) {
      const s = S.sp[S.beurt], v = bord(S).vak[s.plek]; S.staat = 'stap';
      if (s.plek === S.kroon) {
        if (s.d >= PRIJS) { vraag(S, 'kroon', 'Een kroon te koop!', [{ id: 'ja', em: '👑', naam: 'Kopen', sub: PRIJS + ' dukaten' }, { id: 'nee', em: '👋', naam: 'Nee, doorlopen' }], `Je hebt ${s.d} dukaten`); return; }
        meld(S, `${s.naam} komt ${PRIJS - s.d} dukaten tekort voor de kroon.`, '👑'); return;
      }
      if (v.t === 'w') {
        if (s.spul.length >= MAX || s.d < 5) { meld(S, s.spul.length >= MAX ? 'De winkel: je zakken zitten al vol.' : 'De winkel: te weinig dukaten.', '🛍️'); return; }
        vraag(S, 'winkel', 'De hofwinkel', [...Object.keys(SPUL).map(k => ({ id: k, em: SPUL[k][0], naam: SPUL[k][1], sub: `${SPUL[k][3]} dukaten. ${SPUL[k][2]}`, uit: s.d < SPUL[k][3] })), { id: 'nee', em: '👋', naam: 'Niets kopen' }], `Je hebt ${s.d} dukaten`); return;
      }
      if (v.t === 'r') {
        const o = []; for (const i of anderen(S)) { const x = S.sp[i]; if (x.d && s.d >= RAAF) o.push({ id: 'geld:' + i, em: '🪙', naam: 'Dukaten van ' + x.naam, sub: `kost ${RAAF}, pakt 6 tot 14` }); if (x.kr && s.d >= RAAFKROON) o.push({ id: 'kroon:' + i, em: '👑', naam: 'Kroon van ' + x.naam, sub: `kost ${RAAFKROON}` }); }
        if (!o.length) { meld(S, 'De raaf krast en vliegt weg. Hier valt niets te halen.', '🪶'); return; }
        vraag(S, 'raaf', 'De raaf wil wel iets stelen', [...o, { id: 'nee', em: '👋', naam: 'Nee, dank je' }], `Je hebt ${s.d} dukaten`); return;
      }
      verder(S, r);
    },
    land(S, r) {
      const s = S.sp[S.beurt], v = bord(S).vak[s.plek], x = slot(S) ? 2 : 1; S.staat = 'na';
      if (v.t === 'p') { s.st.pech++; const n = -geld(s, -3 * x); meld(S, n ? `Pech: ${n} dukaten kwijt.` : 'Pech, maar je beurs was al leeg.', '🕳️', { slecht: true }); }
      else if (v.t === 'i') krijgSpul(S, s, r, 'De lakei');
      else if (v.t === 'k') rad(S, s, r);
      else if (v.t === 'e') { s.st.pech++; GEBEURT[kies(bord(S).gebeurt, r)](S, s, r); }
      else if (v.t === 'd' && s.d && anderen(S).some(i => S.sp[i].d)) vraag(S, 'duel', 'Duel! Wie daag je uit?', anderen(S).filter(i => S.sp[i].d).map(i => ({ id: String(i), em: '⚔️', naam: S.sp[i].naam, sub: `om ${Math.min(10, s.d, S.sp[i].d)} dukaten` })));
      else { geld(s, 3 * x); meld(S, `${3 * x} dukaten erbij.`, '🪙'); }
    },
    na(S, r) { S.sp[S.beurt].stroop = false; S.gebruikt = false; if (S.beurt + 1 < S.sp.length) { S.beurt++; S.staat = 'beurt'; verder(S, r); return; } kiesMini(S, r); },
    rondeaf(S, r) { S.mini = null; if (S.ronde >= S.rondes) { einde(S); return; } S.ronde++; S.staat = 'ronde'; verder(S, r); }
  };
  function zet(S, n) { const s = S.sp[S.beurt], van = s.plek; s.plek = n; s.st.loop++; if (!'wr'.includes(bord(S).vak[n].t)) S.over--; S.gebeurt = { soort: 'stap', p: S.beurt, van, naar: n }; S.staat = 'aankomst'; }
  function verder(S, r) { S.fase = 'auto'; S.vraag = null; S.gebeurt = null; STAAT[S.staat](S, r || Math.random); }

  function gooi(S, r, vast) { const s = S.sp[S.beurt], ogen = s.stroop ? 3 : OGEN, w = vast ? [vast] : Array.from({ length: S.dubbel && !s.stroop ? 2 : 1 }, () => 1 + Math.floor(r() * ogen)); S.dubbel = false; S.over = w.reduce((a, b) => a + b, 0); S.fase = 'auto'; S.staat = 'stap'; S.gebeurt = { soort: 'gooi', p: S.beurt, worp: w }; }
  const doelen = (S, kop) => vraag(S, 'doel', kop, anderen(S).map(i => ({ id: String(i), em: '🎯', naam: S.sp[i].naam, sub: `${S.sp[i].kr} kronen, ${S.sp[i].d} dukaten`, plek: S.sp[i].plek })));
  function gebruik(S, r, i) {
    const s = S.sp[S.beurt], k = s.spul[i]; S.gebruikt = true; S.fase = 'auto'; S.staat = 'beurt';
    if (k === 'stroop' || k === 'spiegel' || k === 'grijper') { S.met = i; doelen(S, { stroop: 'Wie krijgt de stroop?', spiegel: 'Met wie wissel je van plek?', grijper: 'Van wie pak je dukaten?' }[k]); return; }
    s.spul.splice(i, 1);
    if (k === 'dubbel') { S.dubbel = true; gooi(S, r); } else if (k === 'goud') vraag(S, 'getal', 'Kies je worp', Array.from({ length: OGEN }, (_, n) => ({ id: String(n + 1), em: '', naam: String(n + 1) })), `Kroon: nog ${afstand(S, s.plek, S.kroon)} vakjes`);
    else { s.plek = bord(S).vak.findIndex(v => v.naar.includes(S.kroon)); meld(S, `De koets zet ${s.naam} vlak voor de kroon af.`, '🐎'); }
  }
  const DOE = {
    beurt(S, id, r) { if (id === 'gooi') gooi(S, r); else gebruik(S, r, +id.split(':')[1]); },
    getal(S, id, r) { gooi(S, r, +id); },
    doel(S, id) {
      const s = S.sp[S.beurt], x = S.sp[+id], k = s.spul.splice(S.met, 1)[0]; S.staat = 'beurt';
      if (k === 'stroop') { x.stroop = true; meld(S, `${x.naam} zit vast in de stroop.`, '🍯'); } else if (k === 'spiegel') { [s.plek, x.plek] = [x.plek, s.plek]; meld(S, `${s.naam} en ${x.naam} wisselen van plek.`, '🪞'); } else meld(S, `${s.naam} pakt ${pak(x, s, 8)} dukaten van ${x.naam}.`, '🧤');
    },
    splitsing(S, id) { zet(S, +id); },
    kroon(S, id, r) { const s = S.sp[S.beurt]; S.staat = 'stap'; if (id !== 'ja') { verder(S, r); return; } geld(s, -PRIJS); s.kr++; S.kroon = nieuweKroon(S, r); S.gebeurt = { soort: 'kroon', p: S.beurt, tekst: `${s.naam} heeft een kroon!`, em: '👑', sub: 'De volgende ligt alweer ergens anders.' }; },
    winkel(S, id, r) { const s = S.sp[S.beurt]; S.staat = 'stap'; if (id === 'nee') { verder(S, r); return; } geld(s, -SPUL[id][3]); s.spul.push(id); meld(S, `${s.naam} koopt: ${SPUL[id][1]}.`, SPUL[id][0]); },
    raaf(S, id, r) {
      const s = S.sp[S.beurt]; S.staat = 'stap'; if (id === 'nee') { verder(S, r); return; } const [w, i] = id.split(':'), x = S.sp[+i];
      if (w === 'kroon') { geld(s, -RAAFKROON); x.kr--; s.kr++; S.gebeurt = { soort: 'kroon', p: S.beurt, tekst: `De raaf steelt een kroon van ${x.naam}!`, em: '🪶' }; } else { geld(s, -RAAF); meld(S, `De raaf brengt ${pak(x, s, 6 + Math.floor(r() * 9))} dukaten van ${x.naam}.`, '🪶'); }
    },
    duel(S, id, r) { const t = +id, l = lijst.filter(m => m.duel); S.mini = { id: vers(S, l, r), wie: [S.beurt, t], teams: null, duel: true, inzet: Math.min(10, S.sp[S.beurt].d, S.sp[t].d) }; S.fase = 'mini'; S.staat = 'na'; }
  };
  function antwoord(S, id, r) { const v = S.vraag; if (!v || !v.opties.some(o => o.id === id && !o.uit)) return false; S.vraag = null; S.gebeurt = null; S.fase = 'auto'; DOE[v.soort](S, id, r || Math.random); return true; }

  // ---------------------------------------------------------------- minispellen
  
  /** Een minispel dat het langst niet geweest is. */
  function vers(S, l, r) { let k = l.filter(m => !S.gehad.includes(m.id)); if (!k.length) { S.gehad = S.gehad.filter(i => !l.some(m => m.id === i)).concat(S.gehad.slice(-1)); k = l.filter(m => !S.gehad.includes(m.id)); if (!k.length) k = l; } const m = kies(k, r); S.gehad.push(m.id); return m.id; }
  function verdeelTeams(n, soort, r) { const p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } const t = Array(n).fill(1); t[p[0]] = 0; if (soort === 'twee') t[p[1]] = 0; return t; }
  function kiesMini(S, r) { const n = S.sp.length, w = r(), soort = n < 4 || w < 0.58 ? 'allen' : w < 0.82 ? 'twee' : 'een', l = lijst.filter(m => m.soort === soort); S.mini = { id: vers(S, l, r), wie: S.sp.map((s, i) => i), teams: soort === 'allen' ? null : verdeelTeams(n, soort, r), duel: false }; S.fase = 'mini'; S.staat = 'rondeaf'; S.gebeurt = null; }
  /** waarden: per speler van S.mini.wie een getal, hoger is beter. Zet S.mini.prijs en S.mini.rang. */
  function uitslag(S, waarden) {
    const m = S.mini, hoog = Math.max(...waarden), gelijk = waarden.every(w => w === hoog); m.rang = waarden.map(w => waarden.filter(x => x > w).length);
    if (m.duel) { m.prijs = m.rang.map(k => (gelijk ? 0 : k ? -m.inzet : m.inzet)); if (!gelijk) pak(S.sp[m.wie[m.rang.indexOf(1)]], S.sp[m.wie[m.rang.indexOf(0)]], m.inzet); }
    else { const solo = m.teams && m.teams.filter(t => t === 0).length === 1; m.prijs = m.rang.map((k, i) => (!m.teams ? (gelijk ? 5 : [10, 6, 3, 1][k]) : gelijk ? 5 : k ? 1 : solo ? (m.teams[i] === 0 ? 14 : 8) : 10)); m.prijs.forEach((n, i) => geld(S.sp[m.wie[i]], n)); }
    if (!gelijk) m.rang.forEach((k, i) => { if (!k) S.sp[m.wie[i]].st.mini++; }); S.fase = 'auto'; S.gebeurt = null;
  }
  function einde(S) {
    const bonus = []; if (S.extra) for (const [k, naam, wat] of [['mini', 'De Speelvogel', 'won de meeste spelletjes'], ['geld', 'De Schatbewaarder', 'verdiende de meeste dukaten'], ['pech', 'De Brokkenpiloot', 'beleefde de meeste pech en avontuur']]) { const h = Math.max(...S.sp.map(s => s.st[k])); if (!h) continue; const wie = S.sp.map((s, i) => i).filter(i => S.sp[i].st[k] === h); wie.forEach(i => S.sp[i].kr++); bonus.push({ naam, wat, wie, n: h }); }
    S.eind = { bonus, volgorde: S.sp.map((s, i) => i).sort((a, b) => S.sp[b].kr - S.sp[a].kr || S.sp[b].d - S.sp[a].d) }; S.fase = 'einde'; S.gebeurt = null;
  }

  // ---------------------------------------------------------------- de computer kiest
  const BOT = {
    beurt(S, s, o, r) {
      const heb = k => { const i = s.spul.indexOf(k), a = o.find(x => x.id === 'spul:' + i); return i >= 0 && a && !a.uit ? a.id : null; }, ver = afstand(S, s.plek, S.kroon), rijk = s.d >= PRIJS;
      if (rijk && ver > 6 && heb('koets')) return heb('koets'); if (rijk && ver <= OGEN && heb('goud')) return heb('goud'); if (rijk && ver > 5 && heb('dubbel')) return heb('dubbel');
      const dicht = anderen(S).some(i => afstand(S, S.sp[i].plek, S.kroon) + 4 < ver); if (rijk && dicht && heb('spiegel')) return heb('spiegel'); if (r() < 0.6 && heb('grijper')) return heb('grijper'); if (r() < 0.5 && heb('stroop')) return heb('stroop'); return 'gooi';
    },
    getal(S, s) { return String(Math.max(1, Math.min(OGEN, afstand(S, s.plek, S.kroon)))); },
    doel(S, s) { const k = s.spul[S.met], l = anderen(S).map(i => [i, S.sp[i]]); l.sort((a, b) => (k === 'grijper' ? b[1].d - a[1].d : k === 'spiegel' ? afstand(S, a[1].plek, S.kroon) - afstand(S, b[1].plek, S.kroon) : b[1].kr * 30 + b[1].d - a[1].kr * 30 - a[1].d)); return String(l[0][0]); },
    splitsing(S, s, o, r) { return s.d >= PRIJS - 5 ? o.slice().sort((a, b) => afstand(S, a.plek, S.kroon) - afstand(S, b.plek, S.kroon))[0].id : kies(o, r).id; },
    kroon: () => 'ja',
    winkel(S, s, o, r) { const l = o.filter(x => !x.uit && x.id !== 'nee' && s.d - SPUL[x.id][3] >= (s.d >= PRIJS ? PRIJS : 0)); return l.length && r() < 0.75 ? kies(l, r).id : 'nee'; },
    raaf(S, s, o) { const k = o.find(x => /^kroon/.test(x.id)); if (k) return k.id; const l = o.filter(x => /^geld/.test(x.id)).sort((a, b) => S.sp[+b.id.slice(5)].d - S.sp[+a.id.slice(5)].d); return l.length && S.sp[+l[0].id.slice(5)].d > 8 && (s.d < PRIJS || s.d >= PRIJS + RAAF) ? l[0].id : 'nee'; },
    duel(S, s, o, r) { return kies(o, r).id; }
  };
  const bot = (S, r) => BOT[S.vraag.soort](S, S.sp[S.vraag.p], S.vraag.opties, r || Math.random);

  const API = { BORDEN, SPUL, RAD, PRIJS, nieuw, verder, antwoord, bot, uitslag, afstand, slot, verdeelTeams, zetMini(l) { lijst = l; } };
  if (typeof module !== 'undefined') module.exports = API; else root.HOFSPEL = API;
})(typeof window !== 'undefined' ? window : globalThis);
