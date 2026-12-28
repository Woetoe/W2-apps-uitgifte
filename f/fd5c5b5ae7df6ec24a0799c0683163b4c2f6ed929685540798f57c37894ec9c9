/* W2 Apps — Tv-avond: Proeverij. Blind proeven: iedereen geeft cijfers op zijn telefoon en raadt welk glas wat is; de tv onthult van laag naar hoog.
   Eén iemand schenkt en typt de namen in (alleen op zijn telefoon te zien). De uitslag blijft bewaard (uitslagen.js) voor Bierkeuze en Wijnkelder. */
(function (root) {
  'use strict';
  const T = root.TVK || require('./kern.js');
  const WAT = { bier: ['🍺'], wijn: ['🍷'], anders: ['🥤'] };
  const SMAAK = { bier: ['Fris', 'Bitter', 'Zoet', 'Fruitig', 'Kruidig', 'Vol', 'Droog', 'Zuur'], wijn: ['Fris', 'Droog', 'Zoet', 'Fruitig', 'Kruidig', 'Vol', 'Stroef', 'Hout'], anders: ['Fris', 'Bitter', 'Zoet', 'Fruitig', 'Kruidig', 'Vol', 'Zout', 'Zuur'] };
  const LT = 'ABCDEFGH';
  function nieuw(spelers, keuze, rnd, nu) {
    const S = T.basis('proeverij', spelers, rnd), n = [2, 3, 4, 5, 6, 8].includes(keuze.n) ? keuze.n : 4;
    Object.assign(S, { wat: WAT[keuze.wat] ? keuze.wat : 'bier', aantal: n, schenker: null, namen: [], i: 0, cijfer: {}, smaak: {}, raad: {}, volgorde: [], open: 0 }); T.naar(S, 'schenker', 0, nu); return S;
  }
  const allen = (S, map) => S.sp.every((_, p) => S.weg.includes(p) || (map[p] && Object.keys(map[p]).length > S.i));
  /** Gemiddeld cijfer per glas; null als niemand er een gaf. */
  const gemiddeld = S => Array.from({ length: S.aantal }, (_, g) => { const l = Object.values(S.cijfer).map(x => x[g]).filter(x => x != null); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length * 10) / 10 : null; });
  const goedGeraden = S => S.sp.map((_, p) => (p === S.schenker ? 0 : S.namen.filter((_, g) => S.raad[p] && S.raad[p][g] === g).length));
  function act(S, p, a, nu) {
    if (!T.plek(S, p) || !a) return false;
    if (S.fase === 'schenker') { if (!a.schenk) return false; S.schenker = p; return T.naar(S, 'namen', 0, nu); }
    if (S.fase === 'namen') {
      if (p !== S.schenker) return false; if (a.niet) { S.schenker = null; return T.naar(S, 'schenker', 0, nu); }
      if (!Array.isArray(a.namen)) return false; const l = Array.from({ length: S.aantal }, (_, i) => T.schoon(a.namen[i], 40)); if (l.some(x => !x) || new Set(l.map(x => x.toLowerCase())).size < l.length) return false;
      S.namen = l; S.lijst = T.schud(l.map((_, i) => i), S.rnd); return T.naar(S, 'proef', 0, nu);
    }
    if (S.fase === 'proef') { const c = Number(a.cijfer); if (a.g !== S.i || !(c >= 1 && c <= 10)) return false; (S.cijfer[p] = S.cijfer[p] || {})[S.i] = Math.round(c * 2) / 2; (S.smaak[p] = S.smaak[p] || {})[S.i] = (Array.isArray(a.smaak) ? a.smaak : []).filter(x => SMAAK[S.wat].includes(x)).slice(0, 4); return true; }
    if (S.fase === 'raad') { if (p === S.schenker || !Array.isArray(a.raad) || a.raad.length !== S.aantal || !a.raad.every(x => Number.isInteger(x) && x >= 0 && x < S.aantal)) return false; S.raad[p] = a.raad.slice(); return true; }
    return false;
  }
  function onthul(S, nu) { const g = gemiddeld(S); S.volgorde = g.map((_, i) => i).sort((a, b) => (g[a] || 0) - (g[b] || 0) || b - a); S.open = 0; return T.naar(S, 'onthul', 0, nu); }
  function door(S, nu) {
    if (S.fase === 'proef') { if (S.i + 1 < S.aantal) { S.i++; return T.naar(S, 'proef', 0, nu); } return T.naar(S, 'raad', 0, nu); }
    if (S.fase === 'raad') return onthul(S, nu);
    if (S.fase === 'onthul') { if (S.open + 1 < S.aantal) { S.open++; return T.naar(S, 'onthul', 0, nu); } S.klaar = true; return T.naar(S, 'klaar', 0, nu); } return false;
  }
  function check(S, nu) { if ((S.fase === 'namen' && S.weg.includes(S.schenker))) { S.schenker = null; return T.naar(S, 'schenker', 0, nu); } return false; }
  /** Meest genoemde smaken van een glas. */
  function top(S, g) { const t = {}; Object.values(S.smaak).forEach(x => (x[g] || []).forEach(s => { t[s] = (t[s] || 0) + 1; })); return Object.keys(t).sort((a, b) => t[b] - t[a]).slice(0, 3); }
  /** Wat er bewaard wordt: zonder wie welk cijfer gaf. */
  function bewaar(S, datum) { const g = gemiddeld(S); return { d: datum, wat: S.wat, n: S.sp.length, glas: S.volgorde.slice().reverse().map(i => ({ naam: S.namen[i], c: g[i], s: top(S, i) })) }; }
  function kijk(S, p) {
    const k = { fase: S.fase, wat: S.wat, aantal: S.aantal, i: S.i, sp: S.sp, schenker: S.schenker, gedaan: [], ik: p };
    if (S.fase === 'proef') { k.gedaan = S.sp.map((_, q) => q).filter(q => S.cijfer[q] && S.cijfer[q][S.i] != null); k.alle = allen(S, S.cijfer); }
    if (S.fase === 'raad') { k.gedaan = Object.keys(S.raad).map(Number); k.lijst = S.lijst.map(i => [i, S.namen[i]]); if (p != null) k.mijn = S.raad[p] || null; }
    if (S.fase === 'namen' && p === S.schenker) k.namen = S.namen;
    if (S.fase === 'proef' && p != null) { k.cijfer = S.cijfer[p] && S.cijfer[p][S.i] != null ? S.cijfer[p][S.i] : null; k.smaak = (S.smaak[p] && S.smaak[p][S.i]) || []; if (p === S.schenker) k.naam = S.namen[S.i]; }
    if (/^(onthul|klaar)$/.test(S.fase)) { const g = gemiddeld(S); k.open = S.open; k.glas = S.volgorde.map((i, n) => (n <= S.open ? { g: i, naam: S.namen[i], c: g[i], s: top(S, i), per: S.sp.map((_, q) => (S.cijfer[q] ? S.cijfer[q][i] : null)) } : null)); if (S.fase === 'klaar') { k.goed = goedGeraden(S); k.rang = T.rang(S, k.goed).filter(x => x.p !== S.schenker); } }
    return k;
  }
  const c1 = c => (c == null ? '–' : c.toFixed(1).replace('.', ','));
  function tv(k, X) {
    const kop = `<div class="tvkop"><b>${WAT[k.wat][0]} Proeverij</b><span>${k.fase === 'proef' ? `glas ${k.i + 1} van ${k.aantal}` : k.aantal + ' glazen'}</span></div>`, glazen = (aan, op) => `<div class="glazen">${Array.from({ length: k.aantal }, (_, i) => `<div class="${i === aan ? 'aan' : op && i < aan ? 'op' : ''}"><span>${WAT[k.wat][0]}</span><b>${LT[i]}</b></div>`).join('')}</div>`;
    if (k.fase === 'schenker') return `${kop}<div class="midden kaart"><h1>Wie schenkt er in?</h1><p class="lead">Eén iemand weet wat er in de glazen zit. Tik op je telefoon op <b>Ik schenk</b>.</p>${glazen(-1)}</div>`;
    if (k.fase === 'namen') return `${kop}<div class="midden kaart"><h1><span style="color:${X.kl(k.schenker)}">${X.esc(k.sp[k.schenker])}</span> schenkt in</h1><p class="lead">Zet glas ${LT[0]} tot en met ${LT[k.aantal - 1]} klaar en typ op je telefoon wat waar in zit. De rest kijkt even weg.</p>${glazen(-1)}</div>`;
    if (k.fase === 'proef') return `${kop}<div class="midden kaart">${glazen(k.i, true)}<h1>Proef glas ${LT[k.i]}</h1><p class="lead">Kijk, ruik, proef, en geef op je telefoon een cijfer.</p></div>${X.wacht(k.gedaan)}${X.door(k.i + 1 < k.aantal ? 'Volgend glas' : 'Nu raden', !k.alle)}`;
    if (k.fase === 'raad') return `${kop}<div class="midden kaart"><h1>Welk glas is wat?</h1><p class="lead">Dit stond er op tafel. Kies op je telefoon wat in welk glas zat.</p><div class="chips">${k.lijst.map(([, n]) => `<span class="chip">${X.esc(n)}</span>`).join('')}</div></div>${X.wacht(k.gedaan.concat(k.schenker == null ? [] : [k.schenker]))}${X.door('Onthullen')}`;
    const n = k.open, x = k.glas[n], laatste = n + 1 === k.aantal;
    if (k.fase === 'onthul') return `${kop}<div class="midden kaart"><p class="oog">${laatste ? '🏆 De winnaar' : 'Plek ' + (k.aantal - n)} · glas ${LT[x.g]}</p><h1>${X.esc(x.naam)}</h1><div class="reuscijfer">${c1(x.c)}</div>${x.s.length ? `<p class="lead">Jullie proefden: ${x.s.join(', ').toLowerCase()}</p>` : ''}</div><div class="chips">${x.per.map((c, p) => (c == null ? '' : `<span class="chip" style="--c:${X.kl(p)}">${X.esc(k.sp[p])} <b>${c1(c)}</b></span>`)).join('')}</div>${X.door(laatste ? 'Wie proefde het best?' : n + 2 === k.aantal ? 'En de winnaar is…' : 'Volgende')}`;
    const best = k.rang.filter(r => r.nr === 1 && r.punten > 0).map(r => X.esc(r.naam));
    return `<div class="tweekol"><div><p class="oog">De uitslag</p>${k.glas.slice().reverse().map((g, i) => `<div class="regel"><b>${i ? i + 1 : '🏆'}</b><span class="g">${X.esc(g.naam)}<small>glas ${LT[g.g]}${g.s.length ? ' · ' + g.s.join(', ').toLowerCase() : ''}</small></span><b>${c1(g.c)}</b></div>`).join('')}</div><div><p class="oog">Beste neus van de avond</p><h1>${best.length ? T.enLijst(best) : 'Niemand'}</h1><p class="lead">${best.length ? k.rang[0].punten + ' van de ' + k.aantal + ' goed geraden.' : 'Er is niets goed geraden. Nog een rondje dan maar.'}</p><p class="muted">Bewaard. ${k.wat === 'anders' ? '' : `Na inloggen op de tv zie je de uitslag ook op je telefoon bij ${k.wat === 'bier' ? 'Bierkeuze' : 'de Wijnkelder'}.`}</p></div></div>${X.einde()}`;
  }
  function tel(k, X) {
    if (k.fase === 'schenker') return '<h2>Wie schenkt er in?</h2><p>De schenker weet wat er in de glazen zit. Meeproeven mag, maar raden niet.</p><button class="btn" data-z=\'{"schenk":1}\'>Ik schenk</button>';
    if (k.fase === 'namen') return k.schenker !== k.ik ? X.klaar(X.esc(k.sp[k.schenker]) + ' schenkt in. Niet kijken!') : `<h2>Wat zit er in elk glas?</h2><p class="muted">Alleen jij ziet dit.</p>${Array.from({ length: k.aantal }, (_, i) => `<label class="glasrij"><b>${LT[i]}</b><input class="in" data-inv="g${i}" maxlength="40" autocomplete="off" value="${X.esc(X.inv('g' + i))}" placeholder="${{ bier: 'Naam van het bier', wijn: 'Naam van de wijn', anders: 'Wat is het?' }[k.wat]}"></label>`).join('')}<button class="btn" data-z='{"namen":[${Array.from({ length: k.aantal }, (_, i) => `"$g${i}"`).join(',')}]}' data-moet="Vul bij elk glas een andere naam in.">Klaar, proeven maar</button><button class="btn quiet" data-z='{"niet":1}'>Toch iemand anders</button>`;
    if (k.fase === 'proef') {
      const c = parseFloat(X.inv('c' + k.i, k.cijfer || 7)), sm = X.inv('s' + k.i, k.smaak.join('|')).split('|').filter(Boolean), gelijk = k.cijfer === c && k.smaak.join('|') === sm.join('|');
      return `<h2>Glas ${LT[k.i]}${k.naam ? ` <small class="muted">${X.esc(k.naam)}</small>` : ''}</h2><div class="cijferkeus"><button class="kn" data-plus="c${k.i}" data-n="-0.5" data-min="1" data-std="${c}">−</button><b>${c1(c)}</b><button class="kn" data-plus="c${k.i}" data-n="0.5" data-max="10" data-std="${c}">+</button></div><p class="muted">Wat proef je?</p><div class="smaken">${SMAAK[k.wat].map(s => `<button data-wissel="s${k.i}" data-w="${s}" data-std="${k.smaak.join('|')}" class="${sm.includes(s) ? 'aan' : ''}">${s}</button>`).join('')}</div><button class="btn" data-z='${JSON.stringify({ g: k.i, cijfer: c, smaak: sm })}' ${gelijk ? 'disabled' : ''}>${k.cijfer == null ? 'Dit is mijn cijfer' : gelijk ? 'Ingestuurd' : 'Aanpassen'}</button>`;
    }
    if (k.fase === 'raad') { if (k.schenker === k.ik) return X.klaar('Jij weet het al. Mond houden!'); const nu = i => X.inv('r' + i, k.mijn ? k.mijn[i] : ''); return `<h2>Welk glas is wat?</h2>${Array.from({ length: k.aantal }, (_, i) => `<label class="glasrij"><b>${LT[i]}</b><select class="in" data-inv="r${i}"><option value="">Kies…</option>${k.lijst.map(([v, n]) => `<option value="${v}" ${String(nu(i)) === String(v) ? 'selected' : ''}>${X.esc(n)}</option>`).join('')}</select></label>`).join('')}<button class="btn" data-z='{"raad":[${Array.from({ length: k.aantal }, (_, i) => `"#r${i}"`).join(',')}]}' data-moet="Kies bij elk glas iets.">${k.mijn ? 'Aanpassen' : 'Insturen'}</button>${k.mijn ? '<p class="midden">Ingestuurd ✓</p>' : ''}`; }
    if (k.fase === 'klaar') return `<div class="uitslag goed"><b>${k.ik === k.schenker ? '🍾' : k.goed[k.ik] + '/' + k.aantal}</b><span>${k.ik === k.schenker ? 'Goed geschonken!' : 'goed geraden'}</span></div>${k.glas.slice().reverse().map((g, i) => `<div class="regel"><b>${i + 1}</b><span class="g">${X.esc(g.naam)}</span><b>${c1(g.c)}</b></div>`).join('')}`;
    return '<p class="midden muted groot">Kijk naar de tv.</p>';
  }
  function zeg(k) { if (k.fase === 'proef') return 'Proef glas ' + LT[k.i] + '.'; if (k.fase === 'raad') return 'Welk glas is wat?'; if (k.fase === 'onthul') { const x = k.glas[k.open]; return (k.open + 1 === k.aantal ? 'De winnaar is ' : '') + x.naam + ', met een ' + c1(x.c) + '.'; } return ''; }
  root.TVM.proeverij = { id: 'proeverij', naam: 'Proeverij', em: '🍷', kleur: '#6a2f3f', kort: 'Blind proeven: cijfers geven, raden en onthullen', min: 1, max: 12, mobiel: true, opties: [{ k: 'wat', naam: 'Wat proeven jullie?', w: [['bier', '🍺 Bier'], ['wijn', '🍷 Wijn'], ['anders', '🥤 Iets anders']], std: 'bier' }, { k: 'n', naam: 'Hoeveel glazen?', w: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [8, '8']], std: 4 }], nieuw, act, tijd: () => false, door, check, kijk, tv, tel, zeg, bewaar, gemiddeld, goedGeraden };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVM.proeverij;
})(typeof window !== 'undefined' ? window : globalThis);
