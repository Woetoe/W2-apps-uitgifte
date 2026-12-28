/* W2 Apps — Tv-avond: De Veiling. Iedereen biedt geheim; de tv onthult wat het ding echt waard was. Alle stukken zijn verzonnen.
   Ieder krijgt per stuk een eigen tip die altijd klopt. Praten, bluffen en liegen over je tip hoort erbij. */
(function (root) {
  'use strict';
  const T = root.TVK || require('./kern.js');
  const SOORT = { kroon: ['👑', 'Kroonjuwelen'], kunst: ['🖼️', 'Kunst'], dier: ['🐾', 'Hofdieren'], keuken: ['🍲', 'Kasteelkeuken'], oud: ['🏺', 'Oude troep'] };
  /** [soort, plaatje, naam, wat de veilingmeester ervan zegt] */
  const STUK = [
    ['kroon', '👑', 'De Reservekroon', 'Gedragen op dagen dat de echte in de was zat.'], ['kroon', '💍', 'Ring van een geheime verloving', 'Aan de binnenkant staat: "niet tegen moeder zeggen".'], ['kroon', '🪄', 'De Scepter met de knik', 'Eén keer gebruikt om een wesp dood te slaan.'], ['kroon', '🧥', 'Mantel van de Zevende Hertog', 'Hij was de vierde, maar kon niet tellen.'], ['kroon', '🗝️', 'Sleutel van de schatkamer', 'De schatkamer zelf zit er niet bij.'],
    ['kunst', '🖼️', 'Portret van een onbekende neef', 'Niemand in de familie wil weten wie het is.'], ['kunst', '🗿', 'Beeld zonder neus', 'De neus wordt volgend jaar apart geveild.'], ['kunst', '🎻', 'Viool met drie snaren', 'De eigenaar vond vier overdreven.'], ['kunst', '🧵', 'Wandkleed met een foutje', 'Zoek de ridder met twee linkerhanden.'], ['kunst', '🎭', 'Masker van het laatste bal', 'De drager is nooit gevonden.'],
    ['dier', '🦚', 'Pauw met plankenkoorts', 'Doet zijn staart alleen open als niemand kijkt.'], ['dier', '🐎', 'Paard dat alleen linksaf gaat', 'Prima voor rondjes.'], ['dier', '🦉', 'Uil die overdag wakker is', 'Hij vindt zelf ook dat er iets niet klopt.'], ['dier', '🐐', 'Geit met een adellijke titel', 'U spreekt haar aan met gravin.'], ['dier', '🦢', 'Twee zwanen met ruzie', 'Alleen samen te koop.'],
    ['keuken', '🍯', 'Pot honing uit het jaar van de draak', 'De draak is niet meegeleverd.'], ['keuken', '🍷', 'Wijn uit de verboden kelder', 'Het etiket zegt alleen: "nee".'], ['keuken', '🧀', 'Kaas met een eigen kamer', 'Uit voorzorg.'], ['keuken', '🥄', 'De Grote Soeplepel', 'Past in geen enkele pan.'], ['keuken', '🌶️', 'Peper die de koning liet huilen', 'Ze noemden het ontroering.'],
    ['oud', '🏺', 'Vaas die al drie keer gelijmd is', 'De vierde keer is gratis.'], ['oud', '🕰️', 'Klok die twee keer per dag gelijkloopt', 'En dat al tachtig jaar.'], ['oud', '🗺️', 'Schatkaart zonder kruis', 'Dat houdt het spannend.'], ['oud', '🪞', 'Spiegel die te eerlijk is', 'Drie eigenaren brachten hem terug.'], ['oud', '📜', 'Oorkonde vol spelfouten', 'Rechtsgeldig, vrezen wij.']
  ];
  const START = 1000, SET = 150;
  function maakStuk(s, r, n) {
    const nep = r() < 0.12, waarde = nep ? 0 : 60 + Math.round(r() * r() * 54) * 10, tips = [];
    const af = x => Math.max(0, Math.round(x / 10) * 10);
    for (let i = 0; i < n; i++) {
      const k = Math.floor(r() * 5);
      tips.push(nep && k === 0 ? 'Het is nep! Niets waard.' : !nep && k === 0 ? 'Het is in elk geval echt.' : k === 1 ? `Het is hooguit ${af(waarde + 20 + r() * 130)} waard.` : k === 2 && !nep ? `Het is minstens ${af(waarde * (0.45 + r() * 0.5))} waard.` : k === 3 ? (waarde >= 200 ? 'Het is 200 of meer waard.' : 'Het is minder dan 200 waard.') : k === 4 && !nep ? `Tussen ${af(waarde - 20 - r() * 60)} en ${af(waarde + 20 + r() * 60)}.` : `Het is hooguit ${af(waarde + 60 + r() * 200)} waard.`);
    }
    return { s: s[0], em: s[1], naam: s[2], t: s[3], waarde, tips };
  }
  function nieuw(spelers, keuze, rnd, nu, geheugen) {
    const S = T.basis('veiling', spelers, rnd), n = keuze.n === 6 ? 6 : 10, gehad = (geheugen && geheugen.stuk) || [], l = T.schud(STUK, S.rnd).sort((a, b) => gehad.includes(a[2]) - gehad.includes(b[2])).slice(0, n);
    if (geheugen) geheugen.stuk = gehad.concat(l.map(x => x[2])).slice(-15);
    Object.assign(S, { stuk: l.map(s => maakStuk(s, S.rnd, spelers.length)), i: 0, goud: spelers.map(() => START), bezit: spelers.map(() => []), bod: {}, uit: null }); T.naar(S, 'bieden', 45, nu); return S;
  }
  /** Verzamelbonus: elk tweetal van dezelfde soort (nep telt niet mee). */
  const bonus = l => Object.keys(SOORT).reduce((n, k) => n + Math.floor(l.filter(x => x.s === k && x.waarde > 0).length / 2) * SET, 0);
  const totaal = S => S.sp.map((_, p) => S.goud[p] + S.bezit[p].reduce((n, x) => n + x.waarde, 0) + bonus(S.bezit[p]));
  function hamer(S, nu) {
    const l = Object.keys(S.bod).map(p => ({ p: +p, b: S.bod[p].b, t: S.bod[p].t })).filter(x => x.b > 0).sort((a, b) => b.b - a.b || a.t - b.t), st = S.stuk[S.i], w = l[0];
    S.uit = { boden: l.map(x => [x.p, x.b]), p: w ? w.p : null, b: w ? w.b : 0, gelijk: !!(w && l[1] && l[1].b === w.b) };
    if (w) { S.goud[w.p] -= w.b; S.bezit[w.p].push(st); } return T.naar(S, 'hamer', 6, nu);
  }
  function act(S, p, a, nu) {
    if (S.fase !== 'bieden' || !T.plek(S, p) || !a || !Number.isInteger(a.bod) || a.bod < 0 || a.bod > S.goud[p]) return false;
    S.bod[p] = { b: a.bod, t: S.bod[p] && S.bod[p].b === a.bod ? S.bod[p].t : nu }; return check(S, nu) || true;
  }
  const check = (S, nu) => (S.fase === 'bieden' && T.iedereen(S, S.bod) ? hamer(S, nu) : false);
  function verder(S, nu) {
    if (S.fase === 'hamer') return T.naar(S, 'waarde', 12, nu);
    if (S.fase === 'waarde') { if (S.i + 1 < S.stuk.length) { S.i++; S.bod = {}; S.uit = null; return T.naar(S, 'bieden', 45, nu); } S.klaar = true; return T.naar(S, 'klaar', 0, nu); } return false;
  }
  const tijd = (S, nu) => (S.fase === 'bieden' ? hamer(S, nu) : verder(S, nu)), door = (S, nu) => (S.fase === 'bieden' ? false : verder(S, nu));
  function kijk(S, p) {
    const st = S.stuk[S.i], k = { fase: S.fase, i: S.i, van: S.stuk.length, sp: S.sp, stuk: { s: st.s, em: st.em, naam: st.naam, t: st.t }, gedaan: Object.keys(S.bod).map(Number), uit: S.uit, bezit: S.bezit.map(l => l.map(x => x.em + SOORT[x.s][0])), rang: null };
    if (S.fase === 'waarde' || S.fase === 'klaar') { k.stuk.waarde = st.waarde; k.rang = T.rang(S, totaal(S)); k.bonus = S.bezit.map(bonus); if (S.uit && S.uit.p != null) { const l = S.bezit[S.uit.p]; k.set = bonus(l) > bonus(l.slice(0, -1)); } }
    if (p != null) Object.assign(k, { ik: p, goud: S.goud[p], tip: st.tips[p], bod: S.bod[p] ? S.bod[p].b : null, soorten: S.bezit[p].map(x => x.s) });
    return k;
  }
  const kop = k => `<div class="tvkop"><b>🔨 De Veiling</b><span>stuk ${k.i + 1} van ${k.van}</span></div>`;
  function tv(k, X) {
    if (k.fase === 'klaar') return X.podium(k.rang, 'goudstukken');
    const st = k.stuk, u = k.uit, naam = u && u.p != null ? X.esc(k.sp[u.p]) : '';
    const uit = !u ? `<p class="lead">Bied geheim op je telefoon. Iedereen heeft een eigen tip. Of je die eerlijk vertelt, mag je zelf weten.</p>` : k.fase === 'hamer' ? (u.p == null ? '<h2>Niemand wil het hebben.</h2>' : `<h2>Verkocht aan <span style="color:${X.kl(u.p)}">${naam}</span> voor ${u.b}!</h2><div class="chips">${u.boden.map(([p, b]) => `<span class="chip" style="--c:${X.kl(p)}">${X.esc(k.sp[p])} <b>${b}</b></span>`).join('')}</div>${u.gelijk ? '<p class="muted">Gelijk bod: wie het eerst bood wint.</p>' : ''}`)
      : `<div class="reuscijfer">${st.waarde ? st.waarde : 'NEP!'}</div>${u.p == null ? '' : `<h2>${st.waarde - u.b >= 0 ? `${naam} verdient ${st.waarde - u.b}` : `${naam} betaalde ${u.b - st.waarde} te veel`}</h2>`}${k.set ? `<p class="lead">Tweede van dezelfde soort: ${SET} extra!</p>` : ''}`;
    return `${kop(k)}${u ? '' : X.balk}<div class="stuk"><div class="sokkel"><span>${st.em}</span></div><div class="g"><p class="oog">${SOORT[st.s][0]} ${SOORT[st.s][1]}</p><h1>${X.esc(st.naam)}</h1><p class="lead">“${X.esc(st.t)}”</p>${uit}</div></div>${k.fase === 'waarde' ? X.rang(k.rang, true) : ''}${u ? X.door(k.fase === 'hamer' ? 'Wat is het waard?' : k.i + 1 < k.van ? 'Volgende stuk' : 'Eindstand') : `<div class="chips">${k.sp.map((n, p) => (k.bezit[p].length ? `<span class="chip" style="--c:${X.kl(p)}">${X.esc(n)} ${k.bezit[p].map(b => [...b][0]).join('')}</span>` : '')).join('')}</div>${X.wacht(k.gedaan)}`}`;
  }
  function tel(k, X) {
    if (k.fase === 'bieden') {
      const b = Math.min(k.goud, Math.max(0, parseInt(X.inv('bod', k.bod || 0), 10) || 0));
      return `<div class="beurs"><span>Jouw goud</span><b>${k.goud}</b></div><h2>${k.stuk.em} ${X.esc(k.stuk.naam)}</h2><div class="tip"><small>Jouw geheime tip</small>${X.esc(k.tip)}</div>
        <div class="bodrij"><button class="kn" data-std="${b}" data-plus="bod" data-n="-50">−50</button><button class="kn" data-std="${b}" data-plus="bod" data-n="-10">−10</button><b>${b}</b><button class="kn" data-std="${b}" data-plus="bod" data-n="10" data-max="${k.goud}">+10</button><button class="kn" data-std="${b}" data-plus="bod" data-n="50" data-max="${k.goud}">+50</button></div>
        <button class="btn" data-z='{"bod":${b}}'>${k.bod == null ? (b ? `Bied ${b}` : 'Ik bied niet') : k.bod === b ? 'Geboden: ' + (b || 'niets') : `Verander naar ${b || 'niets'}`}</button>${k.soorten.length ? `<p class="muted">Je hebt: ${k.soorten.map(s => SOORT[s][0]).join(' ')}. Twee dezelfde levert ${SET} extra op.</p>` : ''}`;
    }
    const mij = k.uit && k.uit.p === k.ik; if (k.fase === 'klaar') return X.mijnPlek(k);
    return `<div class="uitslag ${mij ? 'goed' : ''}"><b>${mij ? k.stuk.em : '🔨'}</b><span>${mij ? 'Het is van jou!' : k.uit && k.uit.p != null ? X.esc(k.sp[k.uit.p]) + ' heeft het.' : 'Niet verkocht.'}</span></div><div class="beurs"><span>Jouw goud</span><b>${k.goud}</b></div>`;
  }
  function zeg(k) {
    const st = k.stuk; if (k.fase === 'bieden') return st.naam + '. ' + st.t; if (k.fase === 'hamer') return k.uit.p == null ? 'Niemand? Jammer.' : `Verkocht aan ${k.sp[k.uit.p]}, voor ${k.uit.b}!`;
    if (k.fase === 'waarde') return !st.waarde ? 'Het is nep!' : k.uit.p == null ? 'Het was ' + st.waarde + ' waard.' : st.waarde >= k.uit.b ? 'Het is ' + st.waarde + ' waard. Goed gekocht!' : 'Het is maar ' + st.waarde + ' waard. Au.'; return 'De rijkste van de avond: ' + T.enLijst(T.winnaars(k.rang)) + '!';
  }
  root.TVM.veiling = { id: 'veiling', naam: 'De Veiling', em: '🔨', kleur: '#8c5a22', kort: 'Bied geheim op de gekste stukken en bluf over je tip', min: 2, max: 10, opties: [{ k: 'n', naam: 'Hoeveel stukken?', w: [[6, '6 stukken, ± 5 min'], [10, '10 stukken, ± 9 min']], std: 10 }], nieuw, act, tijd, door, check, kijk, tv, tel, zeg, uitslag: totaal, bonus, STUK, SET };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVM.veiling;
})(typeof window !== 'undefined' ? window : globalThis);
