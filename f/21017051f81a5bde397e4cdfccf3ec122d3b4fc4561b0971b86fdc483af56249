/* W2 Apps — Ontsnap uit het kasteel: zeven kamers voor twee telefoons. Per kamer staat de een aan de knoppen (de doener) en heeft de ander
   de aanwijzingen (de lezer); wie wat is wisselt elke kamer. Elke keer andere oplossingen. Los te testen: tests/ontsnap.test.js.
   Een kamer: { id, naam, e, verhaal, hint: [doener, lezer], maak(r) → d, doe(d, rol, a) → 'goed' | 'fout' | 'ok' | null } (rol 0 = doener, 1 = lezer) */
(function (root) {
  'use strict';
  const rng = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kies = (r, l) => l[Math.floor(r() * l.length)], schud = (r, l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, reeks = n => Array.from({ length: n }, (_, i) => i);
  const zelfde = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  // ---------------------------------------------------------------- 3. de boeken: aanwijzingen die samen maar één volgorde overlaten
  const KLEUREN = ['rode', 'blauwe', 'groene', 'gele', 'witte', 'paarse'];
  function volgordes(l) { return l.length < 2 ? [l] : l.flatMap((x, i) => volgordes(l.slice(0, i).concat(l.slice(i + 1))).map(q => [x].concat(q))); }
  const klopt = (t, v) => { const p = t.map(x => (typeof x === 'number' ? v.indexOf(x) : x)); switch (t[2]) { case 'direct-links': return p[0] + 1 === p[1]; case 'links': return p[0] < p[1]; case 'naast': return Math.abs(p[0] - p[1]) === 1; case 'niet-naast': return Math.abs(p[0] - p[1]) !== 1; case 'rand': return p[0] === 0 || p[0] === v.length - 1; case 'niet-rand': return p[0] > 0 && p[0] < v.length - 1; case 'midden': return p[0] === 2; case 'tussen': return Math.abs(p[0] - p[1]) === 2; default: return false; } };
  const zinBoek = t => { const a = 'Het ' + KLEUREN[t[0]] + ' boek', b = 'het ' + KLEUREN[t[1]] + ' boek'; return { 'direct-links': `${a} staat direct links van ${b}.`, links: `${a} staat ergens links van ${b}.`, naast: `${a} staat naast ${b}.`, 'niet-naast': `${a} staat niet naast ${b}.`, rand: `${a} staat aan een van de uiteinden.`, 'niet-rand': `${a} staat niet aan een uiteinde.`, midden: `${a} staat precies in het midden.`, tussen: `Tussen ${a.toLowerCase()} en ${b} staat precies één boek.` }[t[2]]; };
  function boeken(r) {
    const boek = schud(r, reeks(6)).slice(0, 5), v = schud(r, boek), alle = volgordes(boek), l = [];
    for (const a of boek) { for (const s of ['rand', 'niet-rand']) if (klopt([a, a, s], v)) l.push([a, a, s]); for (const b of boek) if (a !== b) for (const s of ['links', 'naast', 'niet-naast', 'tussen']) if (klopt([a, b, s], v) && (s === 'links' || a < b)) l.push([a, b, s]); }
    let over = alle; const gekozen = []; for (const t of schud(r, l)) { const n = over.filter(q => klopt(t, q)); if (n.length < over.length) { gekozen.push(t); over = n; } if (over.length === 1) break; }
    for (let i = gekozen.length - 1; i >= 0; i--) { const z = gekozen.filter((_, k) => k !== i); if (alle.filter(q => z.every(t => klopt(t, q))).length === 1) gekozen.splice(i, 1); }
    const tips = schud(r, gekozen), h = Math.ceil(tips.length / 2); return { boek: schud(r, boek), v, tips: [tips.slice(h), tips.slice(0, h)], rij: [] };
  }
  // ---------------------------------------------------------------- 2. de galerij
  const KENMERK = { hoofd: ['een kroon', 'een hoed', 'niets op het hoofd'], baard: ['een baard', 'geen baard'], bril: ['een bril', 'geen bril'], mantel: ['een rode mantel', 'een blauwe mantel', 'een groene mantel'], dier: ['een kat', 'een uil', 'een hond'] };
  const zinKop = ([k, w, ja]) => { const x = KENMERK[k][w]; if (k === 'hoofd') return ja ? (w === 2 ? 'De verrader draagt niets op het hoofd.' : `De verrader draagt ${x}.`) : w === 2 ? 'De verrader draagt iets op het hoofd.' : `De verrader draagt geen ${x.slice(4)}.`; if (k === 'baard' || k === 'bril') return `De verrader heeft ${x}.`; if (k === 'mantel') return ja ? `De verrader draagt ${x}.` : `De mantel van de verrader is niet ${x.split(' ')[1].replace('rode', 'rood').replace('blauwe', 'blauw').replace('groene', 'groen')}.`; return ja ? `De verrader heeft ${x} bij zich.` : `De verrader heeft geen ${x.slice(4)} bij zich.`; };
  function galerij(r) {
    const soort = Object.keys(KENMERK), kop = () => Object.fromEntries(soort.map(k => [k, Math.floor(r() * KENMERK[k].length)])), l = [], gezien = new Set(); while (l.length < 9) { const k = kop(), s = JSON.stringify(k); if (!gezien.has(s)) { gezien.add(s); l.push(k); } }
    const wie = Math.floor(r() * 9), v = l[wie], pool = []; for (const k of soort) KENMERK[k].forEach((_, w) => { if (v[k] === w) pool.push([k, w, true]); else if (KENMERK[k].length > 2) pool.push([k, w, false]); });
    let over = l; const tips = []; for (const t of schud(r, pool).sort((a, b) => a[2] - b[2])) { const n = over.filter(q => (q[t[0]] === t[1]) === t[2]); if (n.length < over.length) { tips.push(t); over = n; } if (over.length === 1) break; }
    return { koppen: l, wie, tips: schud(r, tips) };
  }
  // ---------------------------------------------------------------- 4. de kelder: een doolhof, open[i] = [rechts, onder]
  const M = 6;
  function doolhof(r) {
    const open = reeks(M * M).map(() => [0, 0]), bezocht = new Set([0]), st = [0]; while (st.length) { const c = st[st.length - 1], x = c % M, y = Math.floor(c / M), b = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, d]) => [x + a, y + d, a, d]).filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < M && q[1] < M && !bezocht.has(q[1] * M + q[0])); if (!b.length) { st.pop(); continue; } const q = kies(r, b), n = q[1] * M + q[0]; if (q[2]) open[q[2] > 0 ? c : n][0] = 1; else open[q[3] > 0 ? c : n][1] = 1; bezocht.add(n); st.push(n); }
    for (let k = 0; k < 4; k++) open[Math.floor(r() * M) * M + Math.floor(r() * (M - 1))][0] = 1;
    const ver = afstand(open, 0), hoeken = reeks(M * M), start = kies(r, hoeken), d = afstand(open, start), eind = hoeken.slice().sort((a, b) => d[b] - d[a])[Math.floor(r() * 3)]; return ver && { open, start, eind, plek: start, botst: [] };
  }
  const kan = (open, c, dx, dy) => { const x = c % M + dx, y = Math.floor(c / M) + dy; if (x < 0 || y < 0 || x >= M || y >= M) return -1; const n = y * M + x; return dx ? (open[dx > 0 ? c : n][0] ? n : -1) : open[dy > 0 ? c : n][1] ? n : -1; };
  function afstand(open, van) { const d = new Array(M * M).fill(-1), q = [van]; d[van] = 0; while (q.length) { const c = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = kan(open, c, a, b); if (n >= 0 && d[n] < 0) { d[n] = d[c] + 1; q.push(n); } } } return d; }
  // ---------------------------------------------------------------- 5. de heksenkeuken
  const KETEL = ['groen', 'paars', 'oranje'], DIER = ['kat', 'uil', 'raaf'], SPUL = ['paddenstoel', 'kristal', 'veer', 'maanbloem', 'botje', 'drakenschub', 'kikker', 'honing'];
  function keuken(r) {
    const zien = { ketel: Math.floor(r() * 3), dier: Math.floor(r() * 3), kaars: 2 + Math.floor(r() * 4), regen: r() < 0.5 }, sp = schud(r, reeks(8)), regels = [], op = [];
    const vraag = schud(r, [['ketel', Math.floor(r() * 3)], ['dier', Math.floor(r() * 3)], ['kaars', 3 + Math.floor(r() * 2)], ['regen']]);
    vraag.forEach((v, i) => { const ja = v[0] === 'ketel' ? zien.ketel === v[1] : v[0] === 'dier' ? zien.dier === v[1] : v[0] === 'kaars' ? zien.kaars > v[1] : zien.regen, a = sp[i * 2], b = sp[i * 2 + 1]; regels.push([v, a, b]); op.push(ja ? a : b); });
    return { zien, regels, op, rij: [], spul: schud(r, reeks(8)) };
  }
  const zinRegel = ([v]) => ({ ketel: `Is het drankje in de ketel ${KETEL[v[1]]}?`, dier: `Zit er een ${DIER[v[1]]} in de keuken?`, kaars: `Branden er meer dan ${v[1]} kaarsen?`, regen: 'Regent het buiten?' })[v[0]];
  // ---------------------------------------------------------------- de kamers
  const KAMERS = [
    { id: 'slot', naam: 'De kelderdeur', e: '🗝️', verhaal: 'Het Zwarte Hof heeft jullie opgesloten, ieder in een eigen kerker. Door de muur kunnen jullie praten. Op de deur zit een slot met vier vreemde tekens; aan de andere kant hangt een vergeeld papier met wat ze betekenen.',
      hint: ['Beschrijf de tekens van buiten naar binnen: eerst de vorm, dan wat erin staat.', 'Er zijn drie vormen met elk vier tekens. Vraag eerst naar de vorm.'],
      maak(r) { const cijfer = reeks(12).map(() => Math.floor(r() * 10)), t = schud(r, reeks(12)).slice(0, 4); return { teken: t, boek: schud(r, reeks(12)), cijfer, wiel: [0, 0, 0, 0] }; },
      doe(d, rol, a) { if (rol) return null; if (a.k === 'wiel' && a.i >= 0 && a.i < 4) { d.wiel[a.i] = (d.wiel[a.i] + (a.d > 0 ? 1 : 9)) % 10; return 'ok'; } if (a.k === 'open') return d.wiel.every((w, i) => w === d.cijfer[d.teken[i]]) ? 'goed' : 'fout'; return null; } },
    { id: 'galerij', naam: 'De galerij', e: '🖼️', verhaal: 'Jullie staan in een lange gang vol portretten. Een van deze negen is de verrader die de sleutel van de kelder heeft. Er ligt een brief met wat de getuigen zagen.',
      hint: ['Lees voor wat je bij één portret ziet, dan kan de ander wegstrepen.', 'Lees alle zinnen voor. Samen blijft er maar één portret over.'],
      maak: galerij, doe(d, rol, a) { return rol || a.k !== 'kop' ? null : a.i === d.wie ? 'goed' : 'fout'; } },
    { id: 'kelder', naam: 'De donkere gangen', e: '🕯️', verhaal: 'Achter het portret begint een doolhof. Wie loopt, heeft alleen een kaars en ziet geen muren. De ander vond een oude plattegrond, maar weet niet waar jullie zijn.',
      hint: ['Zeg eerst in welk vak je staat en waar de kroon is, bijvoorbeeld B3.', 'Zoek de weg terug vanaf de kroon, dat gaat vaak sneller.'],
      maak: doolhof, doe(d, rol, a) { if (rol || a.k !== 'loop') return null; const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][a.r] || [0, 0]; if (!dx && !dy) return null; const n = kan(d.open, d.plek, dx, dy); if (n < 0) { d.botst.push([d.plek, a.r]); return 'fout'; } d.plek = n; return n === d.eind ? 'goed' : 'ok'; } },
    { id: 'boeken', naam: 'De bibliotheek', e: '📚', verhaal: 'Een muur vol boeken. Vijf ervan horen op een lege plank, in de goede volgorde. Jullie hebben allebei een helft van de aanwijzingen gevonden.',
      hint: ['Lees jouw aanwijzingen ook voor: zonder die van jou komt de ander er niet uit.', 'Teken vijf vakjes op papier en schuif met de kleuren.'],
      maak: boeken, doe(d, rol, a) { if (rol) return null; if (a.k === 'boek' && d.boek.includes(a.i)) { if (d.rij.includes(a.i)) d.rij = d.rij.filter(x => x !== a.i); else d.rij.push(a.i); return 'ok'; } if (a.k === 'klaar' && d.rij.length === 5) { if (zelfde(d.rij, d.v)) return 'goed'; d.rij = []; return 'fout'; } return null; } },
    { id: 'keuken', naam: 'De heksenkeuken', e: '🧪', verhaal: 'Het ruikt hier naar kikker. Met het goede drankje smelt het hek voor de trap. De ene ziet de keuken, de ander heeft het receptenboek.',
      hint: ['Kijk goed: de kleur van het drankje, welk dier er zit, hoeveel kaarsen er branden en of het regent.', 'Stel de vragen een voor een en onthoud de volgorde van boven naar beneden.'],
      maak: keuken, doe(d, rol, a) { if (rol || a.k !== 'spul' || !(a.i >= 0 && a.i < 8) || d.rij.includes(a.i)) return null; d.rij.push(a.i); if (d.op[d.rij.length - 1] !== a.i) { d.rij = []; return 'fout'; } return d.rij.length === 4 ? 'goed' : 'ok'; } },
    { id: 'toren', naam: 'De klokkentoren', e: '🕰️', verhaal: 'Twee torens, twee klokken. Met jouw hendels draai je vooral de klok van de ander. Pas als allebei de wijzers op hun merkteken staan, gaat de poort omhoog.',
      hint: ['Zeg steeds hoeveel uur jouw wijzer nog van het merkteken af staat.', 'De ene hendel draait alleen de klok van de ander, de andere hendel draait ze allebei.'],
      maak(r) { const d = { klok: [0, 0], doel: [0, 0], stap: [kies(r, [5, 7]), kies(r, [5, 7])], beide: [kies(r, [2, 3, 4]), kies(r, [2, 3, 4])] }; do { d.klok = [Math.floor(r() * 12), Math.floor(r() * 12)]; d.doel = [Math.floor(r() * 12), Math.floor(r() * 12)]; } while (d.klok[0] === d.doel[0] || d.klok[1] === d.doel[1]); return d; },
      doe(d, rol, a) { if (a.k === 'hendel') d.klok[1 - rol] = (d.klok[1 - rol] + d.stap[rol]) % 12; else if (a.k === 'beide') d.klok = d.klok.map(x => (x + d.beide[rol]) % 12); else return null; return zelfde(d.klok, d.doel) ? 'goed' : 'ok'; } },
    { id: 'raam', naam: 'Het glas-in-loodraam', e: '🌈', verhaal: 'De laatste zaal. Het maanlicht springt over de ruiten van een groot raam. Aan de andere kant zit hetzelfde raam, maar dan in spiegelbeeld. Tik de ruiten aan in de goede volgorde: drie keer, en jullie zijn vrij.',
      hint: ['Jouw raam is het spiegelbeeld: links bij de ander is rechts bij jou.', 'Noem de kleur en de rij, bijvoorbeeld: rood, bovenste rij.'],
      maak(r) { return { kleur: schud(r, [0, 0, 0, 1, 1, 1, 2, 2, 2]), liedjes: [4, 5, 6].map(n => { const l = []; while (l.length < n) { const x = Math.floor(r() * 9); if (x !== l[l.length - 1]) l.push(x); } return l; }), ronde: 0, rij: [] }; },
      doe(d, rol, a) { if (rol || a.k !== 'ruit' || !(a.i >= 0 && a.i < 9)) return null; const l = d.liedjes[d.ronde]; d.rij.push(a.i); if (l[d.rij.length - 1] !== a.i) { d.rij = []; return 'fout'; } if (d.rij.length < l.length) return 'ok'; d.rij = []; d.ronde++; return d.ronde > 2 ? 'goed' : 'ok'; } }
  ];
  const LENGTE = { kort: { naam: 'Kort', ids: ['slot', 'kelder', 'keuken', 'toren'], min: 12 }, lang: { naam: 'Lang', ids: KAMERS.map(k => k.id), min: 22 } }, STRAF = 15, TIP = 30;
  const kamer = id => KAMERS.find(k => k.id === id);

  // ---------------------------------------------------------------- een potje
  function nieuw(lengte, zaad, nu) { const L = LENGTE[lengte] || LENGTE.kort, S = { lengte, zaad, ids: L.ids, i: 0, fase: 'verhaal', begin: nu, t0: 0, straf: 0, fouten: 0, tips: 0, tipOpen: [false, false], wissel: zaad % 2, uit: null, laatst: null, nr: 0 }; zetKamer(S); return S; }
  function zetKamer(S) { S.d = kamer(S.ids[S.i]).maak(rng(S.zaad * 31 + S.i * 977 + 5)); S.tipOpen = [false, false]; }
  /** Rol van speler p in deze kamer: 0 = aan de knoppen, 1 = met de aanwijzingen. */
  const rol = (S, p) => (S.i + S.wissel + p) % 2;
  /** Hoeveel seconden zijn er op (met straf)? */
  const op = (S, nu) => (S.uit ? S.uit.t : S.t0 ? Math.max(0, Math.round((nu - S.t0) / 1000)) + S.straf : 0);
  const over = (S, nu) => LENGTE[S.lengte].min * 60 - op(S, nu);
  /** Een actie van speler p. Geeft true als er iets veranderde. */
  function doe(S, p, a, nu) {
    if (S.uit || !a) return false;
    if (S.fase === 'verhaal') { if (a.k !== 'binnen') return false; S.fase = 'kamer'; S.laatst = null; if (!S.t0) S.t0 = nu; return true; }
    if (a.k === 'tip') { if (S.tipOpen[p]) return false; S.tipOpen[p] = true; S.tips++; S.straf += TIP; return true; }
    const u = kamer(S.ids[S.i]).doe(S.d, rol(S, p), a); if (!u) return false; S.nr++; S.laatst = { u, nr: S.nr, p };
    if (u === 'fout') { S.fouten++; S.straf += STRAF; }
    if (u === 'goed') { if (S.i + 1 >= S.ids.length) { const t = op(S, nu); S.uit = { t, optijd: t <= LENGTE[S.lengte].min * 60 }; } else { S.i++; S.fase = 'verhaal'; zetKamer(S); } }
    return true;
  }
  /** Sterren: 1 voor ontsnappen, 1 voor op tijd, 1 voor hooguit twee fouten zonder hints. */
  const sterren = S => (S.uit ? 1 + (S.uit.optijd ? 1 : 0) + (S.fouten <= 2 && !S.tips ? 1 : 0) : 0);
  const API = { KAMERS, LENGTE, STRAF, TIP, M, KLEUREN, KENMERK, KETEL, DIER, SPUL, kamer, nieuw, rol, op, over, doe, sterren, zinBoek, zinKop, zinRegel, kan, afstand, klopt, volgordes, rng };
  root.ONTS = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
