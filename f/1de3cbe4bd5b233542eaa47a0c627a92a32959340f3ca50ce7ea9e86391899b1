/* W2 Apps — Tv-avond: W2 Quizavond. Vijf rondes die allemaal anders spelen, met een presentator. Los te testen: tests/tvavond.test.js.
   Vragen komen uit de Pubquiz (pubquiz/vragen.js), de schilderijen uit Kunstkamer (rechtenvrij). */
(function (root) {
  'use strict';
  const NODE = typeof require !== 'undefined' && typeof module !== 'undefined';
  const T = root.TVK || require('./kern.js'), Q = root.QUIZ || (NODE ? require('../pubquiz/engine.js') : null);
  /** Schilderijen waarvan de titel te raden is aan wat je ziet: [bestand, titel, maker]. */
  const WERK = [
    ['melkmeisje', 'Het melkmeisje', 'Johannes Vermeer'], ['drinker', 'De vrolijke drinker', 'Judith Leyster'], ['winter', 'Winterlandschap', 'Esaias van de Velde'], ['liefdesbrief', 'De liefdesbrief', 'Johannes Vermeer'],
    ['dansend', 'Het dansende paar', 'Jan Steen'], ['geograaf', 'De geograaf', 'Johannes Vermeer'], ['weegschaal', 'Vrouw met weegschaal', 'Johannes Vermeer'], ['cavalier', 'De lachende cavalier', 'Frans Hals'],
    ['astronoom', 'De astronoom', 'Johannes Vermeer'], ['nachtwacht', 'De Nachtwacht', 'Rembrandt'], ['zelfportret', 'Zelfportret met baret', 'Rembrandt'], ['storm', 'Het IJ bij stormweer', 'Jacob van Ruisdael'],
    ['tulp', 'Tulp', 'Judith Leyster'], ['glaswijn', 'Het glas wijn', 'Johannes Vermeer'], ['alkmaar', 'Gezicht op Alkmaar', 'Jacob van Ruisdael'], ['vissersjongen', 'Vissersjongen', 'Frans Hals'], ['flora', 'Flora', 'Rembrandt']
  ];
  const RONDE = {
    zoom: { naam: 'Van dichtbij', em: '🔍', uitleg: 'We zitten met de neus op een schilderij en zoomen langzaam uit. Hoe eerder je het weet, hoe meer punten.', zeg: 'Ronde één. Van dichtbij. Welk schilderij is dit?' },
    buzz: { naam: 'Wie drukt het eerst', em: '🚨', uitleg: 'Weet je het? Druk! De snelste krijgt vier antwoorden te zien. Goed is 150 punten, fout kost je er 50.', zeg: 'Ronde twee. Wie drukt het eerst? Maar pas op: een fout antwoord kost punten.' },
    schat: { naam: 'Ongeveer dan', em: '🎯', uitleg: 'Niemand weet het precies. Wie er het dichtst bij zit krijgt 150 punten, daarna 100 en 50. Precies goed: 50 extra.', zeg: 'Ronde drie. Ongeveer dan. Schat maar raak.' },
    inzet: { naam: 'Durf je?', em: '🎲', uitleg: 'Je ziet eerst alleen het onderwerp. Zet punten in: goed is erbij, fout is eraf.', zeg: 'Ronde vier. Durf je? Eerst inzetten, dan pas de vraag.' },
    finale: { naam: 'De finale', em: '👑', uitleg: 'Alles telt dubbel. Snel en goed kan je nog van de laatste plek naar de kroon brengen.', zeg: 'De finale! Alles telt dubbel.' }
  };
  const VOLG = Object.keys(RONDE), INZET = [0, 50, 100, 200];
  const LENGTE = { kort: { zoom: 3, buzz: 4, schat: 3, inzet: 3, finale: 4 }, lang: { zoom: 6, buzz: 9, schat: 6, inzet: 6, finale: 8 } };
  const ONDERWERP = () => Q.LIJST.filter(x => x.id !== 'schat').map(x => x.id);

  function maakVragen(S, geheugen) {
    const r = S.rnd, gehad = (geheugen && geheugen.gehad) || [], n = S.aantal, nieuw = [];
    const werk = T.schud(WERK.filter(w => !gehad.includes('w:' + w[0])), r).concat(T.schud(WERK.filter(w => gehad.includes('w:' + w[0])), r)).slice(0, n.zoom);
    const v = { zoom: werk.map(w => { nieuw.push('w:' + w[0]); const o = T.schud([w].concat(T.schud(WERK.filter(x => x !== w), r).slice(0, 3)), r); return { soort: 'zoom', v: 'Welk schilderij is dit?', beeld: w[0], x: 25 + Math.round(r() * 50), y: 25 + Math.round(r() * 45), o: o.map(x => x[1]), goed: o.indexOf(w), na: w[1] + ', ' + w[2] }; }) };
    // vragen uit wisselende onderwerpen; wat al langskwam pas weer als de rest op is
    let bak = []; const pak = k => { if (!bak.length) bak = T.schud(ONDERWERP(), r); const id = bak.pop(), q = Q.kies(id, 1, gehad.concat(nieuw), r)[0]; nieuw.push(q.id); const l = Q.LIJST.find(x => x.id === id); return Object.assign(Q.maakVraag(q, r), { soort: k, thema: l.e + ' ' + l.naam }); };
    for (const k of ['buzz', 'inzet', 'finale']) v[k] = Array.from({ length: n[k] }, () => pak(k));
    v.schat = Q.kies('schat', n.schat, gehad, r).map(q => { nieuw.push(q.id); return Object.assign(Q.maakVraag(q, r), { soort: 'schat' }); });
    if (geheugen) geheugen.gehad = gehad.filter(x => !nieuw.includes(x)).concat(nieuw).slice(-170);
    return v;
  }
  function nieuw(spelers, keuze, rnd, nu, geheugen) {
    const S = T.basis('quiz', spelers, rnd); S.aantal = LENGTE[keuze.lengte] || LENGTE.lang;
    Object.assign(S, { p: spelers.map(() => 0), goed: spelers.map(() => 0), r: 0, i: 0, antw: {}, inz: {}, uit: [], buzz: {}, aan: null, win: null, q: null });
    S.v = maakVragen(S, geheugen); T.naar(S, 'ronde', 14, nu); return S;
  }
  const soort = S => VOLG[S.r];
  function stel(S, nu) {
    S.q = S.v[soort(S)][S.i]; S.antw = {}; S.uit = []; S.buzz = {}; S.aan = null; S.win = null;
    if (soort(S) === 'inzet' && S.fase !== 'inzetten') { S.inz = {}; return T.naar(S, 'inzetten', 20, nu); }
    return T.naar(S, soort(S) === 'buzz' ? 'buzz' : 'vraag', { zoom: 24, buzz: 20, schat: 40, inzet: 25, finale: 18 }[soort(S)], nu);
  }
  const geef = (S, p, n, ok) => { const voor = S.p[p]; S.p[p] = Math.max(0, voor + n); S.win[p] = { n: S.p[p] - voor, ok: !!ok }; if (ok) S.goed[p]++; };
  function nakijken(S, nu) {
    const k = soort(S), q = S.q; S.win = S.win || {};
    if (k === 'schat') {
      const l = Object.keys(S.antw).map(p => ({ p: +p, d: Math.abs(S.antw[p].x - q.n) })), maten = [...new Set(l.map(x => x.d))].sort((a, b) => a - b);
      l.forEach(x => geef(S, x.p, ([150, 100, 50][maten.indexOf(x.d)] || 0) + (x.d === 0 ? 50 : 0), x.d === maten[0]));
    } else if (k !== 'buzz') for (const p of Object.keys(S.antw).map(Number)) {
      const a = S.antw[p], ok = a.x === q.goed, snel = Math.max(0, 1 - a.t / S.duur);
      if (k === 'inzet') geef(S, p, ok ? S.inz[p] || 0 : -(S.inz[p] || 0), ok); else geef(S, p, ok ? (k === 'finale' ? 2 : 1) * (100 + Math.round((k === 'zoom' ? 100 : 50) * snel)) : 0, ok);
    }
    if (k === 'inzet') S.sp.forEach((_, p) => { if (!S.antw[p]) geef(S, p, -(S.inz[p] || 0), false); });
    return T.naar(S, 'antwoord', 9, nu);
  }
  /** Wie drukte het eerst? Iedereen meet zelf hoe lang hij de vraag zag, zodat een trage verbinding geen nadeel is. */
  function snelste(S, nu) { const l = Object.keys(S.buzz).map(Number).sort((a, b) => S.buzz[a] - S.buzz[b]); S.aan = l[0]; return T.naar(S, 'druk', 10, nu); }
  function mis(S, nu) {
    S.win = S.win || {}; geef(S, S.aan, -50, false); S.uit.push(S.aan); S.aan = null; S.buzz = {};
    return S.sp.every((_, p) => S.uit.includes(p) || S.weg.includes(p)) ? nakijken(S, nu) : T.naar(S, 'buzz', 12, nu);
  }
  function act(S, p, a, nu) {
    if (!T.plek(S, p) || !a) return false;
    if (S.fase === 'inzetten') { if (!INZET.includes(a.inzet) || S.inz[p] != null) return false; S.inz[p] = Math.min(a.inzet, Math.max(100, S.p[p])); return check(S, nu) || true; }
    if (S.fase === 'buzz') { if (a.buzz == null || !(a.buzz >= 0) || S.uit.includes(p) || S.buzz[p] != null) return false; const eerst = !Object.keys(S.buzz).length; S.buzz[p] = Math.max(120, a.buzz); if (eerst) S.tot = Math.min(S.tot, nu + 500); return true; }
    if (S.fase === 'druk') { if (p !== S.aan || !Number.isInteger(a.x) || a.x < 0 || a.x > 3) return false; if (a.x === S.q.goed) { S.win = S.win || {}; geef(S, p, 150, true); return nakijken(S, nu); } return mis(S, nu); }
    if (S.fase !== 'vraag') return false;
    const getal = soort(S) === 'schat'; if (getal ? !Number.isFinite(a.x) || typeof a.x !== 'number' : !Number.isInteger(a.x) || a.x < 0 || a.x > 3 || S.antw[p]) return false;
    S.antw[p] = { x: a.x, t: S.duur - (S.tot - nu) / 1000 }; return check(S, nu) || true;
  }
  function check(S, nu) { if (S.fase === 'vraag' && T.iedereen(S, S.antw)) return nakijken(S, nu); if (S.fase === 'inzetten' && T.iedereen(S, S.inz)) return stel(S, nu); if (S.fase === 'druk' && S.weg.includes(S.aan)) return mis(S, nu); return false; }
  function verder(S, nu) {
    if (S.fase === 'ronde') return stel(S, nu);
    if (S.fase === 'antwoord') { if (S.i + 1 < S.v[soort(S)].length) { S.i++; return stel(S, nu); } if (S.r + 1 === VOLG.length) { S.klaar = true; return T.naar(S, 'klaar', 0, nu); } return T.naar(S, 'stand', 12, nu); }
    if (S.fase === 'stand') { S.r++; S.i = 0; return T.naar(S, 'ronde', 14, nu); }
    return false;
  }
  function tijd(S, nu) {
    if (S.fase === 'vraag') return nakijken(S, nu); if (S.fase === 'inzetten') return stel(S, nu); if (S.fase === 'druk') return mis(S, nu);
    if (S.fase === 'buzz') return Object.keys(S.buzz).length ? snelste(S, nu) : nakijken(S, nu); return verder(S, nu);
  }
  const door = (S, nu) => (/^(ronde|antwoord|stand)$/.test(S.fase) ? verder(S, nu) : false);
  function kijk(S, p) {
    const q = S.q, open = S.fase === 'antwoord', k = soort(S), tv = p == null, k1 = { fase: S.fase, k, i: S.i, van: S.v[k].length, r: S.r, ronde: RONDE[k], aan: S.aan, sp: S.sp, rang: T.rang(S, S.p), win: open ? S.win : null, gedaan: Object.keys(S.fase === 'inzetten' ? S.inz : S.antw).map(Number) };
    if (q && /^(vraag|buzz|druk|antwoord)$/.test(S.fase)) {
      k1.q = { v: q.v, thema: q.thema, e: q.e, beeld: tv ? q.beeld : null, x: q.x, y: q.y };
      if (k !== 'buzz' || open || (S.fase === 'druk' && (tv || p === S.aan))) k1.q.o = q.o;
      if (open) Object.assign(k1.q, { goed: q.goed, n: q.n, na: q.na, wie: Object.fromEntries(Object.keys(S.antw).map(x => [x, S.antw[x].x])) });
    }
    if (S.fase === 'inzetten') k1.thema = q.thema;
    if (!tv) Object.assign(k1, { ik: p, mijn: S.antw[p] ? S.antw[p].x : null, inzet: S.inz[p] == null ? null : S.inz[p], uit: S.uit.includes(p), gedrukt: S.buzz[p] != null, ptn: S.p[p] });
    return k1;
  }

  // ---------------------------------------------------------------- schermen
  const L4 = 'ABCD', nl = n => (n >= 10000 ? n.toLocaleString('nl-NL') : String(n).replace('.', ','));
  const kop = k => `<div class="tvkop"><b>${k.ronde.em} ${k.ronde.naam}</b><span>${k.fase === 'ronde' || k.fase === 'stand' ? 'ronde ' + (k.r + 1) + ' van 5' : k.i + 1 + ' van ' + k.van}</span></div>`;
  function opties(k, X, groot) { const q = k.q; return `<div class="ant ${groot ? '' : 'smal'}">${q.o.map((o, i) => `<div class="a${i} ${q.goed == null ? '' : i === q.goed ? 'ok' : 'dof'}"><span class="lt">${L4[i]}</span><span class="g">${X.esc(o)}${q.wie ? `<small>${Object.keys(q.wie).filter(p => q.wie[p] === i).map(p => X.esc(k.sp[p])).join(', ')}</small>` : ''}</span></div>`).join('')}</div>`; }
  const winst = (k, X) => `<div class="chips">${k.sp.map((n, p) => (k.win[p] ? `<span class="chip" style="--c:${X.kl(p)}">${X.esc(n)} <b>${k.win[p].n > 0 ? '+' : ''}${k.win[p].n}</b></span>` : '')).join('')}</div>`;
  function tv(k, X) {
    if (k.fase === 'ronde') return `<div class="midden kaart"><div class="reus">${k.ronde.em}</div><p class="oog">Ronde ${k.r + 1} van 5</p><h1>${k.ronde.naam}</h1><p class="lead">${k.ronde.uitleg}</p></div>${X.door('Beginnen')}`;
    if (k.fase === 'stand') return `${kop(k)}<h1>Tussenstand</h1>${X.rang(k.rang)}${X.door('Volgende ronde')}`;
    if (k.fase === 'klaar') return X.podium(k.rang, 'punten');
    if (k.fase === 'inzetten') return `${kop(k)}${X.balk}<div class="midden kaart"><p class="oog">Het onderwerp is</p><h1>${k.thema}</h1><p class="lead">Hoeveel durf je in te zetten? Kies op je telefoon.</p></div>${X.wacht(k.gedaan)}`;
    const q = k.q, open = k.fase === 'antwoord', aan = k.aan != null ? `<p class="roep" style="--c:${X.kl(k.aan)}">${X.esc(k.sp[k.aan])}, zeg het maar!</p>` : '';
    if (k.k === 'zoom') return `${kop(k)}${open ? '' : X.balk}<div class="zoomvak"><div class="lijst"><img src="../kunstkamer/werken/${q.beeld}.jpg" alt="" style="transform-origin:${q.x}% ${q.y}%;${open ? '' : `animation:uitzoom 24s linear both;animation-delay:-${X.bezig(24)}s`}"></div><div class="g">${opties(k, X)}${open ? `<p class="lead">${X.esc(q.na)}</p>` : ''}</div></div>${open ? winst(k, X) + X.door('Verder') : X.wacht(k.gedaan)}`;
    const v = `<p class="vraag">${X.esc(q.v)}</p>`;
    if (k.k === 'schat') return `${kop(k)}${open ? '' : X.balk}${v}${open ? `<div class="reuscijfer">${nl(q.n)} <small>${X.esc(q.e || '')}</small></div><div class="chips">${Object.keys(q.wie).sort((a, b) => Math.abs(q.wie[a] - q.n) - Math.abs(q.wie[b] - q.n)).map(p => `<span class="chip" style="--c:${X.kl(p)}">${X.esc(k.sp[p])}: ${nl(q.wie[p])} <b>+${k.win[p] ? k.win[p].n : 0}</b></span>`).join('')}</div>${X.door('Verder')}` : `<p class="lead">Typ je schatting op je telefoon${q.e ? ', in ' + X.esc(q.e) : ''}.</p>${X.wacht(k.gedaan)}`}`;
    if (k.fase === 'buzz') return `${kop(k)}${X.balk}${v}<p class="lead">Weet je het? Druk op je telefoon!</p>`;
    return `${kop(k)}${open ? '' : X.balk}${v}${aan}${opties(k, X, true)}${open ? winst(k, X) + X.door('Verder') : k.k === 'buzz' ? '' : X.wacht(k.gedaan)}`;
  }
  function tel(k, X) {
    const keus = () => `<div class="ant">${k.q.o.map((o, i) => `<button class="a${i}" data-z='{"x":${i}}'><span class="lt">${L4[i]}</span><span class="g">${X.esc(o)}</span></button>`).join('')}</div>`;
    if (k.fase === 'inzetten') return k.inzet != null ? X.klaar(`Je zet ${k.inzet} in.`) : `<p class="oog">Onderwerp</p><h2>${k.thema}</h2><p>Je hebt ${k.ptn} punten. Hoeveel zet je in?</p><div class="rooster">${INZET.map(n => `<button class="btn ${n > Math.max(100, k.ptn) ? 'quiet' : ''}" data-z='{"inzet":${n}}' ${n > Math.max(100, k.ptn) ? 'disabled' : ''}>${n || 'Niets'}</button>`).join('')}</div>`;
    if (k.fase === 'buzz') return k.uit ? X.klaar('Jij hebt al gegokt. De rest mag nog.') : k.gedrukt ? X.klaar('Gedrukt!') : `<p class="vraagje">${X.esc(k.q.v)}</p><button class="zoemer" data-z='{"buzz":"#ms"}'>Druk!</button>`;
    if (k.fase === 'druk') return k.aan === k.ik ? `<h2>Jij was het snelst!</h2><p class="vraagje">${X.esc(k.q.v)}</p>${keus()}` : X.klaar(X.esc(k.sp[k.aan]) + ' mag het zeggen.');
    if (k.fase === 'vraag') { if (k.k === 'schat') return `<p class="vraagje">${X.esc(k.q.v)}</p><input class="in groot" data-inv="n" inputmode="decimal" autocomplete="off" placeholder="${X.esc(k.q.e || 'Jouw schatting')}" value="${X.esc(X.inv('n'))}"><button class="btn" data-z='{"x":"#n"}'>${k.mijn == null ? 'Insturen' : 'Aanpassen'}</button>${k.mijn != null ? `<p class="midden">Ingestuurd: <b>${nl(k.mijn)}</b></p>` : ''}`; return k.mijn != null ? X.klaar('Antwoord ' + L4[k.mijn]) : `<p class="vraagje">${X.esc(k.q.v)}</p>${keus()}`; }
    if (k.fase === 'antwoord') { const w = k.win[k.ik]; return `<div class="uitslag ${w && w.n > 0 ? 'goed' : w && w.n < 0 ? 'fout' : ''}"><b>${w ? (w.n > 0 ? '+' : '') + w.n : '0'}</b><span>${w && w.ok ? 'Goed!' : w ? 'Helaas' : 'Geen antwoord'}</span></div>${X.mijnPlek(k)}`; }
    return X.mijnPlek(k) + `<p class="midden muted">Kijk naar de tv.</p>`;
  }
  function zeg(k) {
    if (k.fase === 'ronde') return k.ronde.zeg; if (k.fase === 'inzetten') return 'Het onderwerp is ' + k.thema.replace(/^\S+\s/, '') + '. Hoeveel durf je?';
    if (k.fase === 'buzz' || (k.fase === 'vraag' && k.k !== 'zoom')) return k.q.v; if (k.fase === 'druk') return k.sp[k.aan] + '?';
    if (k.fase === 'antwoord') return k.k === 'schat' ? 'Het goede antwoord is ' + nl(k.q.n) + ' ' + (k.q.e || '') : 'Het was ' + (k.q.na || k.q.o[k.q.goed]) + '.';
    if (k.fase === 'klaar') return 'En de winnaar van de quizavond is: ' + T.enLijst(T.winnaars(k.rang)) + '!'; if (k.fase === 'stand') return 'Aan kop: ' + T.enLijst(T.winnaars(k.rang)) + '.'; return '';
  }
  root.TVM.quiz = {
    id: 'quiz', naam: 'W2 Quizavond', em: '🎤', kleur: '#7a2f6b', kort: 'Een spelshow met vijf rondes en een presentator', min: 1, max: 12,
    opties: [{ k: 'lengte', naam: 'Hoe lang?', w: [['kort', 'Kort, ± 10 min'], ['lang', 'Lang, ± 20 min']], std: 'lang' }],
    nieuw, act, tijd, door, check, kijk, tv, tel, zeg, uitslag: S => S.p, WERK, VOLG
  };
  if (NODE) module.exports = root.TVM.quiz;
})(typeof window !== 'undefined' ? window : globalThis);
