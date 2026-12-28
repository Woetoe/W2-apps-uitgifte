/* W2 Apps — Tv-avond: Wie van ons? Vier soorten rondes over je eigen groep, door elkaar:
   wie (stemmen, de tv draait de kaarten één voor één om), ken (hoe goed kennen jullie deze persoon), bom (Explosie), infil (Infiltrant).
   Vragen en woorden komen uit Explosie en Infiltrant; de keuzes hieronder zijn van dit spel zelf. */
(function (root) {
  'use strict';
  const NODE = typeof require !== 'undefined' && typeof module !== 'undefined';
  const T = root.TVK || require('./kern.js'), E = root.EXPLOSIE_DATA || (NODE ? require('../explosie/vragen.js') : null), I = root.INFILTRANT_DATA || (NODE ? require('../infiltrant/woorden.js') : null);
  const KEUS = 'Strand|Bergen;Koffie|Thee;Vroeg op|Uitslapen;Bellen|Appen;Hond|Kat;Bioscoop|Eigen bank;Zoet ontbijt|Hartig ontbijt;Nooit meer kaas|Nooit meer chocola;Een week zonder telefoon|Een week zonder douche;Te vroeg komen|Te laat komen;Verdwalen|De weg vragen;Karaoke zingen|Een speech houden;Altijd zomer|Altijd winter;Bier|Wijn;Pretpark|Museum;Zelf koken|Uit eten;Kunnen vliegen|Onzichtbaar zijn;Terug in de tijd|Vooruit in de tijd;Een spin in bed|Een muis in de keuken;Grote bruiloft|Stiekem trouwen;Raam|Gangpad;Boek|Serie;Alles plannen|We zien wel;Eerst het slechte nieuws|Eerst het goede nieuws;Patat|Pizza;Kamperen|Hotel;Meteen opruimen|Morgen opruimen;De laatste bitterbal pakken|De laatste bitterbal aanbieden;Horrorfilm|Romantische film;Nooit meer dansen|Nooit meer zingen;Een miljoen nu|Elke maand duizend euro;In het midden van het feest|Bij de hapjes staan'.split(';').map(x => x.split('|'));
  const PAK = [['vrienden', 'Vrienden'], ['familie', 'Familie'], ['gek', 'Gek']];
  const NAAM = { wie: ['🃏', 'Wie van ons?'], ken: ['💭', 'Ken je mij?'], bom: ['💣', 'De hete bom'], infil: ['🕵️', 'De infiltrant'] };

  /** De rondes van de avond: elk type komt langs; de infiltrant alleen vanaf vier spelers. */
  function volgorde(n, spelers) { const uit = ['wie', 'ken', 'bom', 'wie', 'infil', 'ken', 'wie', 'bom', 'ken', 'infil', 'wie', 'ken'].map(x => (x === 'infil' && spelers < 4 ? 'wie' : x)); return uit.slice(0, n); }
  function nieuw(spelers, keuze, rnd, nu, geheugen) {
    const S = T.basis('wie', spelers, rnd), r = S.rnd, pak = E.PAKKETTEN.find(x => x.id === keuze.pak && !x.volw) || E.PAKKETTEN[0], had = (geheugen && geheugen.wie) || [], rondes = volgorde(keuze.n === 12 ? 12 : 7, spelers.length);
    const vers = l => T.schud(l, r).sort((a, b) => had.includes(String(a)) - had.includes(String(b)));
    const wie = vers(pak.wie), cat = vers(pak.cat), keus = vers(KEUS), paren = vers(I.PAKKETTEN.filter(x => /alledaags|eten|dieren|vrijetijd/.test(x.id)).flatMap(x => x.paren)), beurt = T.schud(spelers.map((_, i) => i), r); let b = 0;
    S.rondes = rondes.map(k => { if (k === 'wie') return { k, v: wie.pop() }; if (k === 'bom') return { k, v: cat.pop(), van: Math.floor(r() * spelers.length) }; if (k === 'ken') return { k, o: keus.pop(), p: beurt[b++ % beurt.length] };
      const w = T.schud(paren.pop(), r); return { k, woord: w, p: Math.floor(r() * spelers.length), eerst: Math.floor(r() * spelers.length) }; });
    if (geheugen) geheugen.wie = had.concat(S.rondes.map(x => String(x.v || x.o || x.woord))).slice(-60);
    Object.assign(S, { p: spelers.map(() => 0), i: 0, antw: {}, open: 0, win: {} }); begin(S, nu); return S;
  }
  const R = S => S.rondes[S.i];
  function begin(S, nu) { S.antw = {}; S.open = 0; S.win = {}; S.drager = null; return T.naar(S, 'intro', 6, nu); }
  function start(S, nu) {
    const k = R(S).k; if (k === 'bom') { S.drager = R(S).van; if (S.weg.includes(S.drager)) geefDoor(S); S.laatst = nu; T.naar(S, 'bom', 25 + Math.floor(S.rnd() * 30), nu); return true; }
    return T.naar(S, k === 'infil' ? 'woord' : 'stem', k === 'infil' ? 15 : 30, nu);
  }
  function geefDoor(S) { const n = S.sp.length; for (let i = 1; i <= n; i++) { const p = (S.drager + i) % n; if (!S.weg.includes(p)) { S.drager = p; return true; } } return false; }
  const geef = (S, p, n) => { S.p[p] = Math.max(0, S.p[p] + n); S.win[p] = (S.win[p] || 0) + n; };
  function tel_(S) { const t = {}; Object.values(S.antw).forEach(x => { t[x] = (t[x] || 0) + 1; }); const top = Math.max(0, ...Object.values(t)); return { t, top, wie: Object.keys(t).filter(x => t[x] === top).map(Number) }; }
  /** Alle kaarten liggen open: punten tellen. */
  function punten(S, nu) {
    const r = R(S), u = tel_(S);
    if (r.k === 'wie' && u.top > 1) Object.keys(S.antw).forEach(p => { if (u.wie.includes(S.antw[p])) geef(S, +p, 100); });
    if (r.k === 'ken') { const echt = S.antw[r.p]; if (echt != null) Object.keys(S.antw).map(Number).forEach(p => { if (p !== r.p && S.antw[p] === echt) { geef(S, p, 100); geef(S, r.p, 50); } }); }
    if (r.k === 'infil') { S.gepakt = u.wie.length === 1 && u.wie[0] === r.p; if (S.gepakt) Object.keys(S.antw).forEach(p => { if (S.antw[p] === r.p) geef(S, +p, 100); }); else geef(S, r.p, 200); }
    return T.naar(S, 'uitslag', 12, nu);
  }
  function onthul(S, nu) { S.kaarten = T.schud(Object.keys(S.antw).filter(p => R(S).k !== 'ken' || +p !== R(S).p).map(p => S.antw[p]), S.rnd); S.open = 0; if (!S.kaarten.length) return punten(S, nu); return T.naar(S, 'onthul', 1.4, nu); }
  function act(S, p, a, nu) {
    if (!T.plek(S, p) || !a) return false; const r = R(S);
    if (S.fase === 'bom') { if (!a.door || p !== S.drager || nu - S.laatst < 800) return false; S.laatst = nu; return geefDoor(S); }
    if (S.fase !== 'stem' || !Number.isInteger(a.x) || S.antw[p] != null) return false;
    if (r.k === 'ken' ? a.x < 0 || a.x > 1 : !T.plek(S, a.x) || (r.k === 'infil' && a.x === p)) return false;
    S.antw[p] = a.x; return check(S, nu) || true;
  }
  function check(S, nu) { if (S.fase === 'stem' && T.iedereen(S, S.antw)) return onthul(S, nu); if (S.fase === 'bom' && S.weg.includes(S.drager)) return geefDoor(S); return false; }
  function verder(S, nu) {
    if (S.fase === 'intro') return start(S, nu);
    if (S.fase === 'woord') return T.naar(S, 'hints', 0, nu); if (S.fase === 'hints') return T.naar(S, 'stem', 40, nu);
    if (S.fase === 'onthul') { S.open++; return S.open < S.kaarten.length ? T.naar(S, 'onthul', 1.4, nu) : punten(S, nu); }
    if (S.fase === 'uitslag') { if (S.i + 1 < S.rondes.length) { S.i++; return begin(S, nu); } S.klaar = true; return T.naar(S, 'klaar', 0, nu); } return false;
  }
  function tijd(S, nu) { if (S.fase === 'stem') return onthul(S, nu); if (S.fase === 'bom') { S.win = {}; S.sp.forEach((_, p) => geef(S, p, p === S.drager ? -100 : 50)); return T.naar(S, 'uitslag', 12, nu); } return verder(S, nu); }
  const door = (S, nu) => (/^(intro|woord|hints|uitslag)$/.test(S.fase) ? verder(S, nu) : false);
  function kijk(S, p) {
    const r = R(S), uit = S.fase === 'uitslag', k = { fase: S.fase, k: r.k, i: S.i, van: S.rondes.length, sp: S.sp, v: r.k === 'infil' ? '' : r.v, o: r.o, gedaan: Object.keys(S.antw).map(Number), rang: T.rang(S, S.p), win: uit ? S.win : null, drager: S.drager };
    if (r.k === 'ken') { k.over_ = r.p; if (uit) k.echt = S.antw[r.p] == null ? null : S.antw[r.p]; }
    if (r.k === 'infil') { k.eerst = r.eerst; if (uit) Object.assign(k, { infil: r.p, woord: r.woord, gepakt: S.gepakt }); }
    if (S.fase === 'onthul' || (uit && r.k !== 'bom')) { k.kaarten = S.kaarten.map((x, i) => (uit || i <= S.open ? x : null)); k.top = uit ? tel_(S).wie : []; }
    if (p != null) { k.ik = p; k.mijn = S.antw[p] == null ? null : S.antw[p]; if (r.k === 'infil') k.mijnWoord = r.woord[p === r.p ? 1 : 0]; }
    return k;
  }
  const kop = k => `<div class="tvkop"><b>${NAAM[k.k][0]} ${NAAM[k.k][1]}</b><span>ronde ${k.i + 1} van ${k.van}</span></div>`;
  const UITLEG = { wie: 'Stem geheim. Kies je dezelfde als de meesten, dan krijg je 100 punten.', ken: 'Eén van jullie kiest. De rest raadt wat het werd.', bom: 'Noem om de beurt iets hardop en geef daarna de bom door op je telefoon.', infil: 'Iedereen krijgt een geheim woord, maar één van jullie krijgt een net iets ander woord. Die weet dat zelf niet.' };
  function kaart(k, x, X, i) { const naam = k.k === 'ken' ? k.o[x] : k.sp[x]; return x == null ? '<div class="flip"><span>?</span></div>' : `<div class="flip om ${k.fase === 'uitslag' && (k.k === 'ken' ? k.echt === x : k.top.includes(x)) ? 'top' : ''}" style="--c:${X.kl(k.k === 'ken' ? x : x)}" data-i="${i}"><span>${X.esc(naam)}</span></div>`; }
  function tv(k, X) {
    if (k.fase === 'klaar') return X.podium(k.rang, 'punten');
    const wie = k.over_ != null ? `<span style="color:${X.kl(k.over_)}">${X.esc(k.sp[k.over_])}</span>` : '';
    if (k.fase === 'intro') return `<div class="midden kaart"><div class="reus">${NAAM[k.k][0]}</div><p class="oog">Ronde ${k.i + 1} van ${k.van}</p><h1>${k.k === 'ken' ? 'Hoe goed kennen jullie ' + wie + '?' : NAAM[k.k][1]}</h1><p class="lead">${UITLEG[k.k]}</p></div>${X.door('Ga maar')}`;
    const winst = k.win ? `<div class="chips">${k.sp.map((n, p) => (k.win[p] ? `<span class="chip" style="--c:${X.kl(p)}">${X.esc(n)} <b>${k.win[p] > 0 ? '+' : ''}${k.win[p]}</b></span>` : '')).join('')}</div>` : '';
    if (k.k === 'bom') return k.fase === 'uitslag' ? `${kop(k)}<div class="midden kaart"><div class="reus">💥</div><h1>BOEM!</h1><p class="lead"><b style="color:${X.kl(k.drager)}">${X.esc(k.sp[k.drager])}</b> had de bom.</p></div>${winst}${X.door('Verder')}` : `${kop(k)}<div class="midden kaart"><div class="reus tik">💣</div><h1>${X.esc(k.v)}</h1><p class="roep" style="--c:${X.kl(k.drager)}">${X.esc(k.sp[k.drager])} heeft de bom!</p></div>`;
    if (k.fase === 'woord') return `${kop(k)}${X.balk}<div class="midden kaart"><h1>Kijk op je telefoon naar je woord</h1><p class="lead">Laat het aan niemand zien.</p></div>${X.door('Iedereen heeft het gezien')}`;
    if (k.fase === 'hints') { const n = k.sp.length; return `${kop(k)}<div class="midden kaart"><h1>Zeg om de beurt één woord dat bij jouw woord past</h1><p class="lead">Niet te duidelijk, want je weet niet wie de infiltrant is. Ga twee keer rond, in deze volgorde:</p><div class="chips">${k.sp.map((_, i) => (k.eerst + i) % n).map(p => `<span class="chip" style="--c:${X.kl(p)}">${X.esc(k.sp[p])}</span>`).join('')}</div></div>${X.door('Klaar, stemmen')}`; }
    const titel = k.k === 'ken' ? `Wat kiest ${wie}?` : k.k === 'infil' ? 'Wie is de infiltrant?' : X.esc(k.v), duel = k.k === 'ken' ? `<div class="duel"><b>${X.esc(k.o[0])}</b><i>of</i><b>${X.esc(k.o[1])}</b></div>` : '';
    if (k.fase === 'stem') return `${kop(k)}${X.balk}<div class="midden kaart"><h1>${titel}</h1>${duel}</div>${X.wacht(k.gedaan)}`;
    const eind = k.fase !== 'uitslag' ? '' : k.k === 'ken' ? `<h2>${k.echt == null ? wie + ' koos niet.' : wie + ' koos: ' + X.esc(k.o[k.echt])}</h2>` : k.k === 'infil' ? `<h2><span style="color:${X.kl(k.infil)}">${X.esc(k.sp[k.infil])}</span> was de infiltrant en ${k.gepakt ? 'is gepakt!' : 'komt ermee weg!'}</h2><p class="lead">De woorden waren ${X.esc(k.woord[0])} en ${X.esc(k.woord[1])}.</p>` : `<h2>${k.top.length === 1 ? `Duidelijk: ${X.esc(k.sp[k.top[0]])}!` : 'Jullie zijn het niet eens.'}</h2>`;
    return `${kop(k)}<h2 class="midden">${titel}</h2><div class="flips">${k.kaarten.map((x, i) => kaart(k, x, X, i)).join('')}</div><div class="midden">${eind}</div>${k.win ? winst + X.door('Verder') : ''}`;
  }
  function tel(k, X) {
    if (k.fase === 'bom') return k.drager === k.ik ? `<p class="vraagje">${X.esc(k.v)}</p><button class="zoemer" data-z='{"door":1}'>💣<br>Geef door!</button><p class="midden muted">Eerst iets hardop noemen.</p>` : `<div class="uitslag"><b>😮‍💨</b><span>${X.esc(k.sp[k.drager])} heeft de bom.</span></div><p class="vraagje">${X.esc(k.v)}</p>`;
    if (k.k === 'infil' && /^(woord|hints|stem)$/.test(k.fase) && k.mijn == null) { const w = `<div class="tip groot"><small>Jouw woord</small>${X.esc(k.mijnWoord)}</div>`; return w + (k.fase === 'stem' ? '<h2>Wie is het?</h2>' + namen(k, X, k.ik) : '<p class="midden muted">Laat het niet zien. Zeg één woord dat erbij past.</p>'); }
    if (k.fase === 'stem') return k.mijn != null ? X.klaar('Gekozen: ' + X.esc(k.k === 'ken' ? k.o[k.mijn] : k.sp[k.mijn])) : k.k === 'ken' ? `<h2>${k.over_ === k.ik ? 'Wat kies jij? Eerlijk zijn!' : 'Wat kiest ' + X.esc(k.sp[k.over_]) + '?'}</h2>${k.o.map((o, i) => `<button class="btn hoog" data-z='{"x":${i}}'>${X.esc(o)}</button>`).join('')}` : `<p class="vraagje">${X.esc(k.v)}</p>${namen(k, X)}`;
    if (k.fase === 'uitslag') { const w = k.win[k.ik] || 0; return `<div class="uitslag ${w > 0 ? 'goed' : w < 0 ? 'fout' : ''}"><b>${w > 0 ? '+' : ''}${w}</b><span>${w > 0 ? 'Lekker!' : w < 0 ? 'Boem.' : 'Deze keer niets.'}</span></div>${X.mijnPlek(k)}`; }
    return k.fase === 'klaar' ? X.mijnPlek(k) : '<p class="midden muted groot">Kijk naar de tv.</p>';
  }
  const namen = (k, X, niet) => `<div class="namen">${k.sp.map((n, p) => (p === niet ? '' : `<button style="--c:${X.kl(p)}" data-z='{"x":${p}}'>${X.esc(n)}</button>`)).join('')}</div>`;
  function zeg(k) {
    if (k.fase === 'intro') return k.k === 'ken' ? 'Hoe goed kennen jullie ' + k.sp[k.over_] + '?' : k.k === 'bom' ? 'De hete bom!' : k.k === 'infil' ? 'Er zit een infiltrant tussen.' : '';
    if (k.fase === 'stem') return k.k === 'ken' ? `${k.o[0]}, of ${k.o[1]}?` : k.k === 'infil' ? 'Wie is de infiltrant?' : k.v; if (k.fase === 'bom') return k.n1 ? '' : k.v;
    if (k.fase === 'uitslag') return k.k === 'bom' ? 'Boem! ' + k.sp[k.drager] + '!' : k.k === 'infil' ? `Het was ${k.sp[k.infil]}!` : k.k === 'ken' ? (k.echt == null ? '' : k.o[k.echt] + '!') : k.top.length === 1 ? k.sp[k.top[0]] + '!' : 'Daar zijn jullie nog niet over uit.';
    if (k.fase === 'klaar') return T.enLijst(T.winnaars(k.rang)) + ' kent jullie het best!'; return '';
  }
  root.TVM.wie = { id: 'wie', naam: 'Wie van ons?', em: '🃏', kleur: '#2f4f8c', kort: 'Vragen over jullie zelf, met de bom en een infiltrant ertussen', min: 3, max: 12, opties: [{ k: 'pak', naam: 'Met wie?', w: PAK, std: 'vrienden' }, { k: 'n', naam: 'Hoe lang?', w: [[7, '7 rondes, ± 8 min'], [12, '12 rondes, ± 14 min']], std: 7 }], nieuw, act, tijd, door, check, kijk, tv, tel, zeg, uitslag: S => S.p, volgorde, KEUS };
  if (NODE) module.exports = root.TVM.wie;
})(typeof window !== 'undefined' ? window : globalThis);
