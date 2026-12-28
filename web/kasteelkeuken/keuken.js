/* W2 Apps — Kasteelkeuken: samen koken op één scherm (W2 TV, twee controllers of één afstandsbediening). Zonder scherm te testen: tests/kasteelkeuken.test.js.

   Eén knop voor alles: pakken, neerleggen, op het bord doen, uitgeven. Snijden gaat vanzelf zolang je met lege handen voor de snijplank staat.
   Kaart: # aanrecht, s sla, t tomaat, u ui, w wortel, k kip, b brood (kisten), S snijplank, V vuur, B borden, X uitgifte, P prullenbak, . vloer,
   | aanrecht met z'n tweeën, vloer als je alleen speelt (anders kun je er niet langs).
   Ding: { t: 'ui', s: 'r' rauw | 'g' gesneden | 'b' gebakken | 'x' verbrand } of een bord { t: 'bord', op: ['ui:b', …] }. */
(function (root) {
  'use strict';
  const B = 13, H = 7, KIST = { s: 'sla', t: 'tomaat', u: 'ui', w: 'wortel', k: 'kip', b: 'brood' }, SNEL = 3.5, SNIJ = 2, BAK = 6, BRAND = 9, STRAAL = 0.32, ALLEEN = 0.6;
  const DING = { sla: ['🥬', true, false], tomaat: ['🍅', true, false], ui: ['🧅', true, true], wortel: ['🥕', true, true], kip: ['🍗', true, true], brood: ['🍞', false, false] };   // [plaatje, snijden, bakken]
  const GERECHT = {
    salade: ['Salade', ['sla:g', 'tomaat:g'], 20], brood: ['Broodje gezond', ['brood:r', 'sla:g', 'tomaat:g'], 30], soep: ['Uiensoep', ['ui:b', 'brood:r'], 30],
    kip: ['Kip met wortel', ['kip:b', 'wortel:b'], 40], burger: ['Broodje kip', ['brood:r', 'kip:b', 'sla:g'], 45], feest: ['Feestmaal', ['kip:b', 'ui:b', 'wortel:b'], 60]
  };
  const LEVEL = [
    { naam: 'De eerste dienst', uitleg: 'Snijden, op een bord en uitgeven. Rustig beginnen.', tijd: 120, menu: ['salade'], elke: 17, doel: [60, 120, 180], kaart: ['#s#t###S#S###', '#...........#', '#...........B', '#...........X', '#...........X', '#...........#', '######P######'] },
    { naam: 'Vuur aan', uitleg: 'Nieuw: bakken. Haal het van het vuur voordat het verbrandt!', tijd: 150, menu: ['salade', 'soep'], elke: 17, doel: [100, 190, 270], kaart: ['#s#t#u#S#S###', '#...........#', 'V...........B', 'V....###....X', '#...........X', '#...........#', '##b####P#####'] },
    { naam: 'De lange tafel', uitleg: 'Er staat een tafel dwars door de keuken. Geef elkaar dingen aan.', tijd: 160, menu: ['brood', 'kip'], elke: 19, doel: [120, 230, 330], kaart: ['#s#t#k|#V#V##', '#.....|.....#', 'w.....|.....B', '#.....#.....X', 'b.....|.....X', '#.....|.....#', '##S#S#|##P###'] },
    { naam: 'Lunch voor de hofhouding', uitleg: 'Drie gerechten tegelijk. Wie doet wat?', tijd: 180, menu: ['burger', 'soep', 'salade'], elke: 16, doel: [170, 310, 430], kaart: ['#k#u#S#S#s#t#', '#...........#', 'V..#.....#..B', 'V..#.....#..X', 'V..#.....#..X', '#...........#', '##b####P#####'] },
    { naam: 'Het koninklijke feestmaal', uitleg: 'Alles moet van het vuur, en de koning heeft haast.', tijd: 180, menu: ['feest', 'burger', 'kip', 'soep'], elke: 17, doel: [220, 400, 560], kaart: ['#V#V|#S#S#k##', '#...|.......#', 'u...|.......B', 'w...#.......X', 'b...|.......X', '#...|.......#', '#s#V|V#P#####'] }
  ];
  const KIST_OF_LEEG = c => KIST[c], idx = (x, y) => y * B + x;

  function nieuw(nr, spelers, rnd) {
    const L = LEVEL[nr] || LEVEL[0], n = spelers === 2 ? 2 : 1, kaart = L.kaart.map(r => (n === 1 ? r.replace(/\|/g, '.') : r.replace(/\|/g, '#')));
    // alleen: ook in de muren boven en onder dicht houden
    [0, H - 1].forEach(y => { kaart[y] = kaart[y].replace(/\./g, '#'); });
    const start = n === 1 ? [[6, 1]] : nr === 2 ? [[3, 3], [9, 3]] : [[2, 3], [8, 5]];
    return { nr, L, n, kaart, brand: n === 1 ? BRAND * 2 : BRAND, rnd: rnd || Math.random, t: L.tijd, punten: 0, goed: 0, mis: 0, op: {}, pan: {}, snij: {}, bon: [], volgende: 0.5, id: 1, klaar: false, meld: [], sp: start.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, dx: 0, dy: 1, hand: null, liep: 0, was: false, bezig: false })) };
  }
  const vak = (G, x, y) => (x < 0 || y < 0 || x >= B || y >= H ? '#' : G.kaart[y][x]);
  function vrij(G, x, y) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (vak(G, Math.floor(x + a * STRAAL), Math.floor(y + b * STRAAL)) !== '.') return false; return true; }
  /** Het vak waar een speler voor staat, of null. */
  function voor(G, s) { const x = Math.floor(s.x + s.dx * 0.75), y = Math.floor(s.y + s.dy * 0.75); return x < 0 || y < 0 || x >= B || y >= H || vak(G, x, y) === '.' ? null : [x, y, vak(G, x, y), idx(x, y)]; }
  const alsDeel = d => d.t + ':' + d.s, magOpBord = d => d && d.t !== 'bord' && d.s !== 'x' && (d.s !== 'r' || !DING[d.t][1]);
  function opBord(bord, d) { if (!magOpBord(d) || bord.op.length >= 4 || bord.op.includes(alsDeel(d))) return false; bord.op.push(alsDeel(d)); return true; }
  const roep = (G, soort, x, y, tekst) => { G.meld.push({ soort, x, y, tekst: tekst || '', t: 1.2 }); };

  const PLEK = {
    B(G, s) { if (!s.hand) s.hand = { t: 'bord', op: [] }; else if (s.hand.t !== 'bord') { const b = { t: 'bord', op: [] }; if (opBord(b, s.hand)) s.hand = b; else return false; } else return false; return true; },
    P(G, s) { if (!s.hand) return false; if (s.hand.t === 'bord' && s.hand.op.length) s.hand = { t: 'bord', op: [] }; else s.hand = null; return true; },
    X(G, s, v) {
      if (!s.hand || s.hand.t !== 'bord' || !s.hand.op.length) return false; const h = s.hand.op.slice().sort().join(), i = G.bon.findIndex(b => GERECHT[b.g][1].slice().sort().join() === h);
      if (i < 0) { roep(G, 'fout', v[0], v[1], 'Niet besteld'); G.mis++; return false; } const b = G.bon.splice(i, 1)[0], fooi = Math.round(10 * Math.max(0, b.t / b.van)); G.punten += GERECHT[b.g][2] + fooi; G.goed++; s.hand = null; roep(G, 'goed', v[0], v[1], '+' + (GERECHT[b.g][2] + fooi)); if (!G.bon.length) G.volgende = Math.min(G.volgende, 2); return true;
    },
    V(G, s, v) {
      const p = G.pan[v[3]]; if (!p) { if (!s.hand || s.hand.t === 'bord' || !DING[s.hand.t][2] || s.hand.s !== 'g') return false; G.pan[v[3]] = { d: s.hand, t: 0 }; s.hand = null; return true; }
      const d = { t: p.d.t, s: p.t >= BAK + G.brand ? 'x' : p.t >= BAK ? 'b' : 'g' }; if (d.s === 'g') return false; if (!s.hand) s.hand = d; else if (s.hand.t !== 'bord' || !opBord(s.hand, d)) return false; delete G.pan[v[3]]; return true;
    },
    leg(G, s, v) {
      const o = G.op[v[3]]; if (!s.hand) { if (!o) return false; s.hand = o; delete G.op[v[3]]; delete G.snij[v[3]]; return true; }
      if (!o) { if (v[2] === 'S' && s.hand.t === 'bord') return false; G.op[v[3]] = s.hand; s.hand = null; return true; }
      if (s.hand.t === 'bord' && o.t !== 'bord') { if (!opBord(s.hand, o)) return false; delete G.op[v[3]]; delete G.snij[v[3]]; return true; } if (o.t === 'bord' && opBord(o, s.hand)) { s.hand = null; return true; } return false;
    }
  };
  function actie(G, s) {
    const v = voor(G, s); if (!v) return false;
    if (KIST_OF_LEEG(v[2])) { const d = { t: KIST[v[2]], s: 'r' }; if (!s.hand) { s.hand = d; return true; } return s.hand.t === 'bord' && opBord(s.hand, d); }
    return (PLEK[v[2]] || PLEK.leg)(G, s, v);
  }
  function loop(G, s, i, dt) {
    const l = Math.hypot(i.x || 0, i.y || 0); if (l < 0.1) { s.liep = 0; return; } const dx = i.x / l, dy = i.y / l; if (Math.abs(dx) > Math.abs(dy)) { s.dx = Math.sign(dx); s.dy = 0; } else { s.dx = 0; s.dy = Math.sign(dy); }
    const d = SNEL * Math.min(1, l) * dt, nx = s.x + dx * d, ny = s.y + dy * d; const a = vrij(G, nx, s.y); if (a) s.x = nx; const b = vrij(G, s.x, ny); if (b) s.y = ny; s.liep += dt;
    // om een hoek heen helpen: loop je net tegen een rand, dan schuif je naar het midden van het vak
    if (!a && dx && !dy) schuif(G, s, 'y', s.dx, 0, d); if (!b && dy && !dx) schuif(G, s, 'x', 0, s.dy, d);
  }
  function schuif(G, s, as, dx, dy, d) { const m = Math.floor(s[as]) + 0.5, v = m - s[as]; if (vak(G, Math.floor(s.x + dx), Math.floor(s.y + dy)) !== '.' || Math.abs(v) < 0.01) return; s[as] += Math.sign(v) * Math.min(Math.abs(v), d); }
  /** Eén tijdstap. inv = per speler { x, y, a } (a = knop ingedrukt). */
  function stap(G, dt, inv) {
    if (G.klaar) return G; G.t -= dt;
    G.sp.forEach((s, i) => { const k = inv[i] || {}; loop(G, s, k, dt); if (k.a && !s.was) s.net = actie(G, s) ? 1 : -1; s.was = !!k.a; });
    // snijden: vanzelf, zolang iemand met lege handen voor de plank staat
    G.sp.forEach(s => { s.bezig = false; if (s.hand) return; const v = voor(G, s), o = v && v[2] === 'S' && G.op[v[3]]; if (!o || o.t === 'bord' || o.s !== 'r' || !DING[o.t][1]) return; s.bezig = true; G.snij[v[3]] = (G.snij[v[3]] || 0) + dt; if (G.snij[v[3]] >= SNIJ) { o.s = 'g'; delete G.snij[v[3]]; } });
    for (const k of Object.keys(G.pan)) { const p = G.pan[k], was = p.t; p.t += dt; if (was < BAK && p.t >= BAK) roep(G, 'pan', k % B, Math.floor(k / B), 'Klaar!'); if (was < BAK + G.brand && p.t >= BAK + G.brand) roep(G, 'brand', k % B, Math.floor(k / B), 'Verbrand'); }
    G.bon = G.bon.filter(b => { b.t -= dt; if (b.t > 0) return true; G.punten = Math.max(0, G.punten - 10); G.mis++; roep(G, 'fout', B - 1, 3, 'Te laat −10'); return false; });
    G.volgende -= dt; if (G.volgende <= 0 && G.bon.length < 5 && G.t > 12) { const van = G.n === 1 ? 75 : 60; G.bon.push({ id: G.id++, g: G.L.menu[Math.floor(G.rnd() * G.L.menu.length)], t: van, van }); G.volgende = G.L.elke * (G.n === 1 ? 1.5 : 1); }
    G.meld = G.meld.filter(m => (m.t -= dt) > 0); if (G.t <= 0) { G.t = 0; G.klaar = true; } return G;
  }
  /** Sterren; alleen is de lat lager. */
  const sterren = (nr, punten, spelers) => LEVEL[nr].doel.filter(d => punten >= d * (spelers === 1 ? ALLEEN : 1)).length;
  root.KEUKEN = { B, H, KIST, DING, GERECHT, LEVEL, SNIJ, BAK, BRAND, ALLEEN, nieuw, stap, actie, voor, vak, vrij, sterren };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.KEUKEN;
})(typeof window !== 'undefined' ? window : globalThis);
