/* W2 Apps — Hoffeest: alles wat getekend wordt: de acht gasten, de tekenhulp voor de minispellen en het bord. Eigen ontwerpen, geen plaatjes van buiten. */
(function () {
  'use strict';
  const KLEUR = ['#ffc933', '#4da3ff', '#ff6f6f', '#55cf78'], TEAM = ['#ff9d3c', '#a48dff'], INKT = '#2a1d3a';
  // naam, vacht, licht, oren, snuit, hoed
  const GASTEN = [
    ['Graaf Vos', '#e2783a', '#fff1de', 'punt', 'spits', 'baret'], ['Barones Uil', '#8a6bb0', '#e9dcf5', 'pluim', 'snavel', 'monocle'], ['Prins Kikker', '#6fb845', '#dff2b8', 'oog', 'breed', 'kroontje'], ['Ridder Das', '#59606e', '#f4f4f4', 'rond', 'streep', 'helm'],
    ['Lakei Eend', '#f4ecd8', '#ffffff', 'kuif', 'bek', 'hoge'], ['Hertogin Haas', '#c9a58a', '#fbeade', 'lang', 'klein', 'strik'], ['Nar Axolotl', '#f09ab6', '#ffe1ea', 'kieuw', 'lach', 'nar'], ['Kok Beer', '#96623c', '#e8c79f', 'rond', 'dik', 'kok']
  ];
  const vol = (c, k, f) => { c.fillStyle = k; c.beginPath(); f(); c.fill(); }, rond = (c, k, x, y, r) => vol(c, k, () => c.arc(x, y, r, 0, 7)), ov = (c, k, x, y, a, b, h) => vol(c, k, () => c.ellipse(x, y, a, b, h || 0, 0, 7)), veel = (c, k, p) => vol(c, k, () => p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
  const OREN = {
    punt(c, v, l) { [-1, 1].forEach(z => { veel(c, v, [[z * 4, -58], [z * 17, -76], [z * 18, -50]]); veel(c, l, [[z * 9, -59], [z * 15, -69], [z * 15, -55]]); }); }, pluim(c, v) { [-1, 1].forEach(z => veel(c, v, [[z * 3, -60], [z * 19, -72], [z * 17, -48]])); },
    oog(c, v) { [-1, 1].forEach(z => rond(c, v, z * 10, -60, 9)); }, rond(c, v, l) { [-1, 1].forEach(z => { rond(c, v, z * 14, -59, 7); rond(c, l, z * 14, -59, 3.5); }); }, kuif(c) { ov(c, '#f0a92e', 2, -65, 3, 8, 0.4); },
    lang(c, v, l) { [-1, 1].forEach(z => { ov(c, v, z * 8, -74, 6, 18, z * 0.16); ov(c, l, z * 8, -73, 3, 12, z * 0.16); }); }, kieuw(c) { [-1, 1].forEach(z => [-0.5, 0, 0.5].forEach(h => ov(c, '#d6456f', z * 23, -45 + h * 22, 9, 3, z * h))); }
  };
  const SNUIT = {
    spits(c, l) { ov(c, l, 5, -38, 12, 8); rond(c, INKT, 15, -41, 3); }, snavel(c, l) { rond(c, l, -4, -46, 9); rond(c, l, 11, -46, 9); veel(c, '#f0a92e', [[0, -42], [9, -42], [5, -33]]); }, breed(c) { c.strokeStyle = INKT; c.lineWidth = 2; c.beginPath(); c.arc(3, -44, 11, 0.4, 2.7); c.stroke(); },
    streep(c, l) { vol(c, l, () => c.roundRect(-1, -61, 9, 30, 4)); ov(c, l, 5, -36, 10, 6); rond(c, INKT, 12, -39, 3); }, bek(c) { ov(c, '#f0a92e', 14, -40, 11, 5); }, klein(c, l) { ov(c, l, 5, -38, 8, 6); rond(c, '#d6607a', 8, -41, 2.5); c.fillStyle = '#fff'; c.fillRect(4, -35, 5, 5); },
    lach(c) { c.strokeStyle = '#a02c50'; c.lineWidth = 2; c.beginPath(); c.arc(4, -42, 7, 0.3, 2.8); c.stroke(); }, dik(c, l) { ov(c, l, 6, -38, 11, 8); ov(c, INKT, 9, -42, 4, 3); }
  };
  const HOED = {
    baret(c, k) { ov(c, k, -3, -62, 17, 6, -0.15); rond(c, k, -3, -68, 3); }, monocle(c, k) { c.strokeStyle = '#e8bb55'; c.lineWidth = 2; c.beginPath(); c.arc(11, -47, 7, 0, 7); c.stroke(); vol(c, k, () => c.roundRect(-10, -69, 20, 9, 3)); c.fillStyle = k; c.fillRect(-15, -62, 30, 3); },
    kroontje(c) { veel(c, '#ffd23f', [[-8, -62], [-10, -74], [-4, -68], [0, -77], [4, -68], [10, -74], [8, -62]]); }, helm(c, k) { vol(c, '#c7ced9', () => c.arc(0, -52, 17, Math.PI * 1.02, Math.PI * 1.98)); ov(c, k, -4, -73, 9, 5, -0.4); }, hoge(c, k) { vol(c, INKT, () => c.roundRect(-10, -78, 20, 18, 3)); c.fillStyle = k; c.fillRect(-10, -65, 20, 4); c.fillStyle = INKT; c.fillRect(-15, -61, 30, 3); },
    strik(c, k) { veel(c, k, [[-14, -64], [-2, -58], [-14, -52]]); veel(c, k, [[10, -64], [-2, -58], [10, -52]]); rond(c, '#fff', -2, -58, 3); }, nar(c, k) { veel(c, k, [[-14, -56], [-24, -72], [0, -63]]); veel(c, '#7b4bc4', [[14, -56], [24, -72], [0, -63]]); rond(c, '#ffd23f', -24, -72, 3.5); rond(c, '#ffd23f', 24, -72, 3.5); }, kok(c) { [-9, 0, 9].forEach(x => rond(c, '#fff', x, -71, 8)); vol(c, '#fff', () => c.roundRect(-11, -70, 22, 12, 2)); }
  };
  const plaat = {};
  /** Eén gast, met de voeten op (0, 0). Wordt één keer getekend en daarna gekopieerd: dat scheelt een tv veel werk. */
  function gast(kar, kleur, stap) {
    const s = [kar, kleur, stap].join(); if (plaat[s]) return plaat[s]; const p = plaat[s] = document.createElement('canvas'); p.width = 160; p.height = 208; const c = p.getContext('2d'), [, v, l, o, sn, h] = GASTEN[kar]; c.scale(2, 2); c.translate(40, 98); const z = stap === 1 ? 4 : stap === 2 ? -4 : 0;
    ov(c, INKT, -8 + z, -3, 8, 5); ov(c, INKT, 8 - z, -3, 8, 5); ov(c, v, -17, -19 + z / 2, 5, 9, 0.5); ov(c, v, 17, -19 - z / 2, 5, 9, -0.5);
    vol(c, kleur, () => c.roundRect(-15, -33, 30, 30, 12)); c.fillStyle = '#ffffff55'; c.fillRect(-2, -30, 4, 25); c.fillStyle = '#0002'; c.fillRect(-14, -12, 28, 4); OREN[o](c, v, l); ov(c, v, 0, -47, 20, 17); SNUIT[sn](c, l);
    const oy = o === 'oog' ? -60 : -48; [-5, 11].forEach(x => { const X = o === 'oog' ? (x < 0 ? -9 : 11) : x; rond(c, '#fff', X, oy, 4.6); rond(c, INKT, X + 1.2, oy, 2.6); }); HOED[h](c, kleur); return p;
  }

  /** De tekenhulp. wie[i] = { kar, kleur, naam } van speler i in het minispel. */
  function maak(schaal) {
    const T = { c: null, wie: [], schaal }, em = {}, achter = {};
    T.leeg = () => { for (const k of Object.keys(achter)) delete achter[k]; };
    T.em = (e, x, y, m) => { const s = e + m; let p = em[s]; if (!p) { p = em[s] = document.createElement('canvas'); p.width = p.height = Math.ceil(m * 1.5 * T.schaal); const c = p.getContext('2d'); c.scale(T.schaal, T.schaal); c.font = m + 'px system-ui,"Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(e, m * 0.75, m * 0.8); } T.c.drawImage(p, x - m * 0.75, y - m * 0.75, m * 1.5, m * 1.5); };
    T.vlak = (x, y, w, h, r) => { T.c.beginPath(); T.c.roundRect(x, y, w, h, r); T.c.fill(); }; T.rond = (x, y, r) => { T.c.beginPath(); T.c.arc(x, y, r, 0, 7); T.c.fill(); }; T.ovaal = (x, y, a, b) => { T.c.beginPath(); T.c.ellipse(x, y, a, b, 0, 0, 7); T.c.fill(); };
    T.paneel = (x, y, w, h) => { T.c.fillStyle = '#1b1430d9'; T.vlak(x, y, w, h, 24); };
    T.tekst = (t, x, y, m, k, kaal) => { const c = T.c; c.textAlign = 'center'; c.font = `800 ${m}px "Bricolage Grotesque",sans-serif`; if (!kaal) { c.lineWidth = Math.max(3, m / 7); c.lineJoin = 'round'; c.strokeStyle = '#1b1430'; c.strokeText(t, x, y); } c.fillStyle = k || '#fff'; c.fillText(t, x, y); };
    T.tegels = (c, a, b, m) => { for (let y = 0; y < 540; y += m) for (let x = 0; x < 960; x += m) { c.fillStyle = (x / m + y / m) % 2 ? a : b; c.fillRect(x, y, m, m); } };
    T.pijl = (x, y, d, m, k) => { const c = T.c; c.save(); c.translate(x, y); c.rotate(d * Math.PI / 2); veel(c, k, [[0, -m], [m, 0], [m * 0.42, 0], [m * 0.42, m], [-m * 0.42, m], [-m * 0.42, 0], [-m, 0]]); c.restore(); };
    /** Een achtergrond die niet verandert: één keer tekenen. */
    T.achter = (naam, f) => { let p = achter[naam]; if (!p) { T.leeg(); p = achter[naam] = document.createElement('canvas'); p.width = 960 * T.schaal; p.height = 540 * T.schaal; const c = p.getContext('2d'), oud = T.c; c.scale(T.schaal, T.schaal); T.c = c; f(c); T.c = oud; } T.c.drawImage(p, 0, 0, 960, 540); };
    T.kleur = i => KLEUR[T.wie[i].kleur]; T.teamkleur = t => TEAM[t];
    T.gast = (kar, kleur, x, y, m, kant, stap) => { const c = T.c, p = gast(kar, KLEUR[kleur], stap || 0); if (kant < 0) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(p, -40 * m, -98 * m, 80 * m, 104 * m); c.restore(); } else c.drawImage(p, x - 40 * m, y - 98 * m, 80 * m, 104 * m); };
    T.pop = (s, o) => {
      o = o || {}; const c = T.c, w = T.wie[s.i], m = o.maat || 0.86, y = s.y + 10 * m, t = T.t || 0; c.fillStyle = '#0004'; T.ovaal(s.x, y, 17 * m, 7 * m); if (T.teams) { c.strokeStyle = TEAM[s.team]; c.lineWidth = 4; c.beginPath(); c.ellipse(s.x, y, 23 * m, 11 * m, 0, 0, 7); c.stroke(); }
      if (o.kussen) { c.fillStyle = '#fff6'; T.ovaal(s.x, y - 13, 29, 17); c.fillStyle = KLEUR[w.kleur]; T.ovaal(s.x, y - 9, 28, 15); }
      if (s.dof) c.globalAlpha = 0.4; T.gast(w.kar, w.kleur, s.x, y - (s.h || 0) - (o.kussen ? 9 : 0), m, s.kant, s.loopt ? 1 + Math.floor(t * 9 + s.i) % 2 : 0); c.globalAlpha = 1; if (s.duizel || s.straf || s.stil > 0) T.em('💫', s.x, s.y - 74 * m, 26);
      if (s.mens && t < 3) { c.fillStyle = KLEUR[w.kleur]; const b = s.y - 88 * m - (s.h || 0) + Math.sin(t * 7) * 4; veel(c, KLEUR[w.kleur], [[s.x - 11, b - 14], [s.x + 11, b - 14], [s.x, b]]); }
    };
    T.poppen = (M, o) => M.sp.filter(s => !s.verborgen && (!s.af || (o && o.af))).sort((a, b) => a.y - b.y).forEach(s => T.pop(s, o));
    return T;
  }

  // ---------------------------------------------------------------- het bord
  const VAK = { g: ['#43b768', '+'], p: ['#8a52c7', '−'], e: ['#f08a2c', '!'], i: ['#3f8fe0', '🎁'], k: ['#e65aa0', '🎡'], d: ['#d8434b', '⚔️'], w: ['#fff3d6', '🛍️'], r: ['#33304a', '🪶'] };
  const DECOR = { tuin: ['🌷', '🌳', '🌻', '🌹', '🦋', '🌳', '🪻'], kerker: ['🕯️', '🕸️', '🦇', '🗝️', '🪨', '🍄', '⛓️'], ijs: ['🌲', '⛄', '❄️', '🌲', '🐧', '🧊', '🌲'] };
  function bord(T, B) {
    T.achter('bord-' + B.id, c => {
      const g = c.createLinearGradient(0, 0, 960, 540), kl = { tuin: ['#7cc661', '#3f8f52'], kerker: ['#565074', '#2b2740'], ijs: ['#dff3fb', '#8fc3e2'] }[B.id]; g.addColorStop(0, kl[0]); g.addColorStop(1, kl[1]); c.fillStyle = g; c.fillRect(0, 0, 960, 540); let z = 7; const r = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
      c.fillStyle = B.id === 'kerker' ? '#ffffff0a' : '#ffffff22'; for (let i = 0; i < 36; i++) { c.beginPath(); c.ellipse(210 + r() * 750, r() * 540, 20 + r() * 55, 12 + r() * 26, 0, 0, 7); c.fill(); }
      const vrij = (x, y, m) => B.vak.every(v => Math.hypot(v.x - x, v.y - y) > m), staat = []; for (let i = 0; i < 700 && staat.length < 24; i++) { const x = 225 + r() * 710, y = 30 + r() * 490; if (vrij(x, y, 46) && staat.every(s => Math.hypot(s[0] - x, s[1] - y) > 54)) staat.push([x, y]); } staat.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => T.em(DECOR[B.id][i % 7], x, y, 28 + r() * 16));
      const pad = (br, k) => { c.strokeStyle = k; c.lineWidth = br; c.lineCap = 'round'; c.beginPath(); B.vak.forEach(v => v.naar.forEach(n => { c.moveTo(v.x, v.y); c.lineTo(B.vak[n].x, B.vak[n].y); })); c.stroke(); }; pad(20, '#0003'); pad(14, B.id === 'kerker' ? '#8f86ad' : '#fff4dc');
      B.vak.forEach(v => { if (v.naar.length > 1) v.naar.forEach(n => { const w = B.vak[n], h = Math.atan2(w.y - v.y, w.x - v.x); c.save(); c.translate(v.x + Math.cos(h) * 27, v.y + Math.sin(h) * 27); c.rotate(h); veel(c, '#e0402f', [[7, 0], [-5, -8], [-5, 8]]); c.restore(); }); });
      B.vak.forEach((v, i) => { const [k, t] = VAK[v.t]; rond(c, '#0004', v.x, v.y + 4, 18); rond(c, '#fff', v.x, v.y, 18); rond(c, k, v.x, v.y, 15); if (t.length === 1 && t < '\u2fff') { c.fillStyle = '#fff'; c.font = '800 22px "Bricolage Grotesque",sans-serif'; c.textAlign = 'center'; c.fillText(t, v.x, v.y + 8); } else T.em(t, v.x, v.y, 18); if (!i) { c.fillStyle = B.id === 'kerker' ? '#fff' : '#1b1430'; c.font = '800 13px Figtree,sans-serif'; c.textAlign = 'center'; c.fillText('START', v.x, v.y + 34); } });
    });
  }
  window.HOFTEKEN = { KLEUR, TEAM, GASTEN, maak, bord, gast };
})();
