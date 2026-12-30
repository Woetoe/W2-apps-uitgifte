/* W2 Apps — Royal Lounge Castle: het dorp tekenen (huizen zoals de bewoners ze zelf kozen, voortuinen, naambordjes).
   Een huis wordt getekend met Q(t, d, z) → [px, py]: t langs de voorgevel (0…L), d diepte (0 = stoep, naar achteren
   groter), z hoogte. Zo werkt dezelfde tekening voor beide kanten van de straat en voor het voorbeeld bij het kiezen.
   window.W2KasteelDorpTeken = { straat, bordjes, raakHuis, voorbeeld }. */
(function (root) {
  'use strict';
  const L = 2.7, TUIN = .8, DIEP = 1.6;   // breedte van een huis, diepte van de voortuin en van het huis
  const W = () => root.W2Kasteel, D = () => root.W2KasteelDorp;
  const tint = (c, f) => root.W2KasteelDieren.tint(c, f);
  const LIJN = 'rgba(20,14,30,.4)';

  /** Tekenhulpjes op één context: vlakken in Q-coördinaten. */
  function pen(ctx, Q, dun) {
    const pad = pts => { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = Q(p[0], p[1], p[2]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); };
    const vlak = (pts, vul, lijn) => { pad(pts); if (vul) { ctx.fillStyle = vul; ctx.fill(); } if (lijn) { ctx.strokeStyle = lijn; ctx.lineWidth = dun; ctx.stroke(); } };
    /** Rechthoek op de voorgevel (diepte d), van (t, z) met breedte b en hoogte h. */
    const gevel = (t, z, b, h, vul, lijn, d) => vlak([[t, d, z], [t + b, d, z], [t + b, d, z + h], [t, d, z + h]], vul, lijn);
    const streep = (a, b, kl, dik) => { ctx.beginPath(); ctx.moveTo(...Q(...a)); ctx.lineTo(...Q(...b)); ctx.strokeStyle = kl; ctx.lineWidth = dik || dun; ctx.stroke(); };
    const stip = (t, d, z, r, kl) => { const [x, y] = Q(t, d, z), [x2] = Q(t + r, d, z); ctx.beginPath(); ctx.arc(x, y, Math.abs(x2 - x) * 1.1, 0, 7); ctx.fillStyle = kl; ctx.fill(); };
    /** Blok: voorkant, zijkant (rechts) en bovenkant. */
    const blok = (t, d, z, b, dp, h, kl) => { gevel(t, z, b, h, kl, LIJN, d); vlak([[t + b, d, z], [t + b, d + dp, z], [t + b, d + dp, z + h], [t + b, d, z + h]], tint(kl, -.25), LIJN); vlak([[t, d, z + h], [t + b, d, z + h], [t + b, d + dp, z + h], [t, d + dp, z + h]], tint(kl, .15), LIJN); };
    return { ctx, Q, pad, vlak, gevel, streep, stip, blok };
  }

  // ------------------------------------------------------------------ vormen: bovenrand van de voorgevel [[t, z], …] van links naar rechts
  const TOP = [
    H => [[0, H], [L, H]],
    H => [[0, H], [L / 2, H + 1.05], [L, H]],
    H => [[0, H], [L, H]],
    H => [[0, H - .15], [L, H + .9]],
    H => Array.from({ length: 11 }, (_, i) => [L * i / 10, H + Math.sin(Math.PI * i / 10) * .85]),
    H => [[0, H], [.35, H], [.35, H + .35], [.75, H + .35], [.75, H + .7], [1.1, H + .7], [1.1, H + 1.05], [1.6, H + 1.05], [1.6, H + .7], [1.95, H + .7], [1.95, H + .35], [2.35, H + .35], [2.35, H], [L, H]],
    H => [[0, H], [.9, H + .6], [.9, H], [1.8, H + .6], [1.8, H], [L, H + .6]],
    H => [[0, H], [L, H]]
  ];
  const DAK = ['#6a6e78', '#8a3f34', '#5a4a48', '#59616e', '#7d8894', '#8a3f34', '#6d7480', '#6a6e78'];

  // ------------------------------------------------------------------ gevelmateriaal (binnen de gevel, dus geknipt)
  function patroon(p, soort, kl, d, top) {
    const { streep, gevel, stip } = p, licht = tint(kl, .22), donker = tint(kl, -.25);
    if (soort === 0) for (let z = .14, r = 0; z < top; z += .14, r++) { streep([0, d, z], [L, d, z], 'rgba(255,255,255,.16)'); for (let t = r % 2 * .16 + .1; t < L; t += .32) streep([t, d, z - .14], [t, d, z], 'rgba(255,255,255,.13)'); }
    if (soort === 1) for (let t = .15; t < L; t += .15) streep([t, d, 0], [t, d, top], donker);
    if (soort === 2) for (let t = .3; t < L; t += .3) { streep([t, d, 0], [t, d, top], donker); streep([t + .04, d, 0], [t + .04, d, top], licht); }
    if (soort === 3) for (let i = 0; i < 26; i++) stip((i * 1.37) % L, d, (i * .83) % top, .05 + (i % 4) * .03, i % 2 ? 'rgba(70,25,10,.18)' : 'rgba(255,170,90,.16)');
    if (soort === 4) { gevel(0, 0, L, top, 'rgba(210,240,255,.28)', null, d); for (let t = .45; t < L; t += .45) streep([t, d, 0], [t, d, top], 'rgba(255,255,255,.55)'); for (let z = .5; z < top; z += .5) streep([0, d, z], [L, d, z], 'rgba(255,255,255,.45)'); }
    if (soort === 6) for (let z = .16, r = 0; z < top; z += .16, r++) for (let t = -(r % 2) * .12; t < L; t += .24) { streep([t, d, z], [t + .12, d, z - .08], donker); streep([t + .12, d, z - .08], [t + .24, d, z], licht); }
    if (soort === 7) for (let t = .06; t < L; t += .12) { streep([t, d, 0], [t, d, top], t % .24 < .12 ? donker : licht); for (let z = .3 + (t * 7 % .4); z < top; z += .55) streep([t - .05, d, z], [t + .05, d, z], donker); }
  }

  // ------------------------------------------------------------------ ramen: lijst van [t, z, breedte, hoogte] (of rond)
  const RAMEN = [
    H => [[.2, .3, .72, 1], [1.78, .3, .72, 1], ...(H > 2 ? [[.35, 1.62, 2, H - 1.85 > .3 ? Math.min(.95, H - 1.8) : .3]] : [])],
    H => { const l = []; for (let z = .3; z + .42 < H; z += .6) for (const t of [.2, .62, 1.78, 2.2]) l.push([t, z, .3, .42]); for (let z = 1.5; z + .42 < H; z += .6) l.push([1.2, z, .3, .42]); return l; },
    H => [[.15, .75, .82, .3], [1.73, .75, .82, .3], ...(H > 2 ? [[.15, 1.6, 2.4, .32]] : []), ...(H > 2.7 ? [[.15, 2.35, 2.4, .32]] : [])],
    H => [[.5, .8, .27, 0], [2.2, .8, .27, 0], ...(H > 2 ? [[.75, 1.75, .24, 0], [1.95, 1.75, .24, 0]] : []), ...(H > 2.7 ? [[1.35, 2.5, .3, 0]] : [])],
    H => [[.2, .25, .5, .7], [1.85, .7, .3, .3], [2.25, .3, .28, .5], ...(H > 2 ? [[.4, 1.4, .3, .5], [1.05, 1.6, .7, .35], [2, 1.35, .45, .6]] : []), ...(H > 2.7 ? [[.25, 2.2, .7, .4], [1.35, 2.3, .3, .5], [2.05, 2.2, .3, .3]] : [])],
    H => [.2, .5, .8, 1.78, 2.08, 2.38].map(t => [t, .35, .16, H - .65]).concat(H > 2 ? [[1.27, 1.5, .16, H - 1.75]] : [])
  ];
  function ramen(p, h, H, d, thuis) {
    const { ctx, Q, gevel, streep } = p, glas = thuis ? '#ffdc78' : '#33506e', rand = 'rgba(245,245,245,.85)';
    for (const [t, z, b, hg] of RAMEN[h.ramen](H)) {
      if (!hg) { const pts = Array.from({ length: 16 }, (_, i) => [t + Math.cos(i * Math.PI / 8) * b, d, z + Math.sin(i * Math.PI / 8) * b]); p.vlak(pts, glas, rand); continue; }
      gevel(t, z, b, hg, glas, rand, d);
      if (b > .6) for (let k = 1; k < Math.round(b / .4); k++) streep([t + b * k / Math.round(b / .4), d, z], [t + b * k / Math.round(b / .4), d, z + hg], rand);
      if (!thuis) p.vlak([[t + b * .1, d, z + hg * .55], [t + b * .45, d, z + hg * .95], [t + b * .25, d, z + hg * .95], [t + b * .1, d, z + hg * .75]], 'rgba(255,255,255,.22)');
    }
    if (thuis) { const [x, y] = Q(L / 2, d, H * .4), g = ctx.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, 'rgba(255,210,100,.22)'); g.addColorStop(1, 'rgba(255,210,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); }
  }

  // ------------------------------------------------------------------ voortuin
  const GRAS = '#6fae52';
  function struik(p, t, d, r, kl) { p.stip(t, d, r * .8, r, kl); p.stip(t - r * .3, d, r * 1.1, r * .55, tint(kl, .2)); }
  const TUINEN = [
    () => {},
    p => { for (let i = 0; i < 14; i++) { const t = i < 7 ? .15 + i * .13 : 1.7 + (i - 7) * .13; p.stip(t, .25 + (i * 5 % 7) * .08, .1, .06, ['#ff6fa3', '#ffd84a', '#ffffff', '#c58cff', '#ff7b54'][i % 5]); } },
    p => { p.blok(.45, .45, 0, .12, .12, .6, '#7a5230'); struik(p, .5, .45, .42, '#4c9a4a'); p.stip(.62, .45, 1, .28, '#6fbf5a'); },
    p => { p.blok(.05, .06, 0, 1, .16, .34, '#3f8044'); p.blok(1.65, .06, 0, 1, .16, .34, '#3f8044'); },
    p => { p.vlak([[.05, .1, 0], [1.02, .1, 0], [1.02, .9, 0], [.05, .9, 0]], '#c9c4b8'); p.vlak([[1.68, .1, 0], [2.65, .1, 0], [2.65, .9, 0], [1.68, .9, 0]], '#c9c4b8'); for (const [t, d, r] of [[.35, .5, .17], [.7, .35, .1], [2.1, .5, .19], [2.4, .3, .1]]) p.stip(t, d, r * .6, r, '#8b8f98'); },
    p => { for (const t0 of [.08, 1.72]) { p.vlak([[t0, .15, 0], [t0 + .9, .15, 0], [t0 + .9, .85, 0], [t0, .85, 0]], '#6b4a30'); for (let i = 0; i < 9; i++) p.stip(t0 + .15 + (i % 3) * .3, .75 - Math.floor(i / 3) * .23, .08, .08, ['#57b04a', '#e8762f', '#8fd05a'][Math.floor(i / 3)]); } },
    p => { const { ctx, Q } = p, [x, y] = Q(2.17, .5, 0), [x2] = Q(2.62, .5, 0), r = Math.abs(x2 - x) * 1.25; ctx.beginPath(); ctx.ellipse(x, y, r, r * .5, 0, 0, 7); ctx.fillStyle = '#4fa8d8'; ctx.fill(); ctx.strokeStyle = '#d8d2c2'; ctx.lineWidth = 2; ctx.stroke(); p.stip(2.05, .5, .02, .08, '#6fc36a'); struik(p, .5, .5, .22, '#4c9a4a'); }
  ];
  function tuin(p) {
    p.vlak([[0, 0, 0], [L, 0, 0], [L, TUIN, 0], [0, TUIN, 0]], GRAS, 'rgba(0,0,0,.15)');
    p.vlak([[1.08, 0, 0], [1.62, 0, 0], [1.62, TUIN, 0], [1.08, TUIN, 0]], '#cfc6b4', 'rgba(0,0,0,.15)');
  }

  /** Hoogte van het dak op plek t langs de gevel, dd achter de voorgevel: zo ligt alles op het dak en zweeft er niets. */
  function dakZ(h, H, t, dd) {
    if (h.vorm === 7) return H + 1;
    if (h.vorm === 2) return H + .98 * Math.max(0, 1 - Math.abs(dd - DIEP / 2) / (DIEP / 2));
    const l = h.vorm === 5 ? [[0, H], [L / 2, H + .9], [L, H]] : TOP[h.vorm](H);
    for (let i = 1; i < l.length; i++) if (t <= l[i][0] && l[i][0] > l[i - 1][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]);
    return H;
  }

  // ------------------------------------------------------------------ extra's
  const EXTRA = [
    () => {},
    (p, H, d, z) => { const b = z(2.42, .7) - .1, k = H + 1.25 - b; p.blok(2.1, d + .7, b, .32, .32, Math.max(.7, k), '#9a5240'); const t = performance.now() / 1400; for (let i = 0; i < 3; i++) { const a = (t + i / 3) % 1; p.stip(2.26 + a * .25, d + .8, b + Math.max(.7, k) + .1 + a * .9, .1 + a * .12, `rgba(235,235,240,${.5 - a * .5})`); } },
    (p, H, d, z) => { for (const [a, b] of [[1.45, 1.83], [1.89, 2.27]]) for (const [v, w] of [[.12, .42], [.46, .76]]) p.vlak([[a, d + v, z(a, v) + .05], [b, d + v, z(b, v) + .05], [b, d + w, z(b, w) + .05], [a, d + w, z(a, w) + .05]], '#1f3b70', '#a9c4ee'); },
    (p, H, d) => { for (let i = 0; i < 34; i++) { const z = (i * .37) % (H * .95), t = (i * .61 % 1) * (.75 - z / H * .35); p.stip(t, d, z, .1, i % 3 ? '#3f8a48' : '#63ad54'); } },
    (p, H, d) => { const z = Math.max(1.2, H - 1); p.blok(.55, d - .42, z, 1.6, .42, .07, '#e2e2e6'); for (let t = .6; t <= 2.12; t += .19) p.streep([t, d - .42, z + .07], [t, d - .42, z + .45], '#33343c', 1.4); p.streep([.55, d - .42, z + .45], [2.15, d - .42, z + .45], '#33343c', 2); },
    (p, H, d, z) => { for (let v = 1.3; v > 0; v -= .42) for (let t = .3; t < 2.6; t += .42) { const [x, y] = p.Q(t, d + v, z(t, v) + .1), [x2] = p.Q(t + .17, d + v, 0); p.ctx.beginPath(); p.ctx.arc(x, y, Math.abs(x2 - x) * 1.1, 0, 7); p.ctx.fillStyle = ['#4c9a4a', '#6fbf5a', '#3f8a48'][Math.round((t + v) * 7) % 3]; p.ctx.fill(); } p.stip(.9, d + .3, z(.9, .3) + .25, .07, '#ff6fa3'); p.stip(1.8, d + .3, z(1.8, .3) + .25, .07, '#ffd84a'); },
    (p, H, d) => { const k = ['#ff4f6d', '#ffd23f', '#2fb8ac', '#5b6bff']; k.forEach((kl, i) => p.vlak([[.1 + i * .62, d, H - .1], [.1 + i * .62 + .55, d, H - .1], [.1 + (i + 1) * .5, d, H * .52], [.1 + i * .5, d, H * .56]], kl)); p.stip(2.2, d, H * .75, .2, '#ffffff'); },
    (p, H, d) => { p.streep([.25, d + .1, H - .2], [.25, d + .1, H + 1.15], '#e9e9ee', 2.4); const g = Math.sin(performance.now() / 420) * .07; ['#d0312d', '#ffffff', '#2350a8'].forEach((kl, i) => p.vlak([[.25, d + .1, H + 1.08 - i * .18], [1.05, d + .1, H + 1.08 - i * .18 + g], [1.05, d + .1, H + .9 - i * .18 + g], [.25, d + .1, H + .9 - i * .18]], kl)); }
  ];

  // ------------------------------------------------------------------ het huis zelf
  function dak(p, h, H, d, kl) {
    const e = d + DIEP, kd = DAK[h.vorm];
    if (h.vorm === 2) {   // zadeldak: nok langs de straat
      const m = d + DIEP / 2;
      p.vlak([[L, d - .1, H], [L, e, H], [L, m, H + .95]], tint(kl, -.25), LIJN);
      p.vlak([[-.06, d - .12, H - .04], [L + .06, d - .12, H - .04], [L + .06, m, H + .98], [-.06, m, H + .98]], kd, LIJN);
      for (let i = 1; i < 6; i++) p.streep([-.06, d - .12 + (m - d + .12) * i / 6, H - .04 + 1.02 * i / 6], [L + .06, d - .12 + (m - d + .12) * i / 6, H - .04 + 1.02 * i / 6], 'rgba(0,0,0,.2)');
      return;
    }
    const top = h.vorm === 5 ? [[0, H], [L / 2, H + .9], [L, H]] : TOP[h.vorm](H);
    for (let i = 1; i < top.length; i++) { const [a, za] = top[i - 1], [b, zb] = top[i]; p.vlak([[a, d, za], [b, d, zb], [b, e, zb], [a, e, za]], tint(kd, zb > za ? .12 : -.12), LIJN); }
  }
  /** Volledig huis op zijn plek; thuis = licht achter de ramen. */
  function huis(ctx, Q, h, dun, thuis) {
    const p = pen(ctx, Q, dun), d = TUIN, H = D().HUIS[1].l[h.hoogte][1], kl = D().gevelKleur(h), top = TOP[h.vorm](H), e = d + DIEP;
    tuin(p);
    const zijH = top[top.length - 1][1];
    p.vlak([[L, d, 0], [L, e, 0], [L, e, zijH], [L, d, zijH]], tint(kl, -.3), LIJN);
    dak(p, h, H, d, kl);
    const rand = [[0, d, 0], [L, d, 0], ...top.slice().reverse().map(([t, z]) => [t, d, z])];
    p.vlak(rand, kl, LIJN);
    ctx.save(); p.pad(rand); ctx.clip(); patroon(p, h.gevel, kl, d, H + 1.1);
    if (h.extra === 6) EXTRA[6](p, H, d);
    ramen(p, h, H, d, thuis); ctx.restore();
    if (h.vorm === 7) {   // gestapeld: een tweede blok dat uitsteekt
      const k2 = tint(kl, kl === '#2c2c34' ? .3 : -.16); p.blok(.55, d - .18, H, L - .4, DIEP * .8, 1, k2); p.gevel(.85, H + .28, 1.6, .45, thuis ? '#ffdc78' : '#33506e', 'rgba(245,245,245,.85)', d - .18);
    }
    // voordeur met stoepje
    p.gevel(1.06, 0, .58, 1.22, tint(kl, -.4), null, d); p.gevel(1.11, 0, .48, 1.16, D().HUIS[5].l[h.deur][1], LIJN, d); p.stip(1.5, d, .55, .035, '#ffe08a');
    if (h.extra !== 6) EXTRA[h.extra](p, h.extra === 7 && h.vorm === 7 ? H + 1 : H, d, (t, dd) => dakZ(h, H, t, dd));
    TUINEN[h.tuin](p);
  }
  /** Bouwgrond waar nog niemand woont. */
  function kavel(ctx, Q, dun) {
    const p = pen(ctx, Q, dun), e = TUIN + DIEP;
    p.vlak([[0, 0, 0], [L, 0, 0], [L, e, 0], [0, e, 0]], '#b79a68', 'rgba(0,0,0,.2)');
    for (const [t, d] of [[.1, e - .1], [L - .1, e - .1], [.1, .1], [L - .1, .1]]) { p.streep([t, d, 0], [t, d, .5], '#f2f0ea', 2.4); }
    p.streep([.1, .1, .42], [L - .1, .1, .42], '#e0453a', 1.6); p.streep([L - .1, .1, .42], [L - .1, e - .1, .42], '#e0453a', 1.6); p.streep([.1, e - .1, .42], [L - .1, e - .1, .42], '#e0453a', 1.6);
    struik(p, .8, 1.7, .16, '#7fae4a'); struik(p, 1.9, 1.2, .13, '#8fbe5a');
  }
  const hoogte = h => { const H = D().HUIS[1].l[h.hoogte][1]; return Math.max(...TOP[h.vorm](H).map(q => q[1])) + (h.vorm === 7 ? 1 : h.vorm === 2 ? .95 : 0); };
  /** Q voor een huis in de straat: links kijkt de gevel naar rechtsvoor, rechts naar linksvoor. */
  const plek = (P, b) => (b.links ? (t, d, z) => P(b.vx - d, b.vy + .15 + t, z) : (t, d, z) => P(b.vx + .15 + t, b.vy - d, z));

  // ------------------------------------------------------------------ de straat (in plaats van muren en vloer)
  /** Aan het eind van de straat: het kasteel, met links de schoorsteen van de oude textielfabriek. */
  function verte(ctx, y, f) {
    const v = (x, b, h, kl, onder) => { ctx.fillStyle = kl; ctx.fillRect(x, y - (onder || 0) - h, b, h + 2); };
    const top = (x, b, h, basis, kl) => { ctx.fillStyle = kl; ctx.beginPath(); ctx.moveTo(x - 2, y - basis); ctx.lineTo(x + b / 2, y - basis - h); ctx.lineTo(x + b + 2, y - basis); ctx.fill(); };
    v(-68, 7, 66, '#a85a44'); v(-70, 11, 4, '#e9e2d2', 66); v(-61, 20, 15, '#9a5240'); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#b06550'; ctx.beginPath(); ctx.moveTo(-61 + i * 6.7, y - 15); ctx.lineTo(-54.3 + i * 6.7, y - 22); ctx.lineTo(-54.3 + i * 6.7, y - 15); ctx.fill(); }
    v(-30, 60, 26, '#b9bccb'); for (let x = -30; x < 30; x += 8) v(x, 4, 4, '#b9bccb', 26);
    for (const [x, b, h] of [[-38, 14, 42], [24, 14, 42], [-9, 18, 56]]) { v(x, b, h, '#a5a9bb'); v(x + b * .6, b * .4, h, '#8e92a6'); top(x, b, 17, h, '#7a4b8f'); v(x + b / 2 - 1.5, 3, 7, '#4b4f66', h - 15); }
    ctx.fillStyle = '#4b3a30'; ctx.beginPath(); ctx.arc(0, y - 8, 6, Math.PI, 0); ctx.lineTo(6, y); ctx.lineTo(-6, y); ctx.fill();
    const g = Math.sin(performance.now() / 420) * 1.5; ctx.strokeStyle = '#55586c'; ctx.lineWidth = Math.max(1, f); ctx.beginPath(); ctx.moveTo(0, y - 73); ctx.lineTo(0, y - 86); ctx.stroke(); ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.moveTo(0, y - 86); ctx.lineTo(12, y - 82 + g); ctx.lineTo(0, y - 78); ctx.fill();
  }
  /** Van waar tot waar een straat loopt (schermhoogte in de wereld): torens van het kasteel tot onder de dwarsstraat. */
  const HOOG = [-146, 716], DWARS = [642, 704];
  /** Gras met plukjes en bloemen, en naast de huizen een rij bomen (te zien op een breed scherm). */
  function groen(cs, x0, b, onder, gras) {
    const { ctx } = cs;
    for (let i = 0; i < 90; i++) {
      const x = -640 + (i * 379) % 1280, y = -30 + (i * 211) % 830; if (x < x0 || x > x0 + b || y > onder) continue;
      if (i % 4) { ctx.strokeStyle = tint(gras, -.18); ctx.lineWidth = 1.4; ctx.beginPath(); for (const d of [-3, 0, 3]) { ctx.moveTo(x + d, y); ctx.lineTo(x + d * 1.6, y - 5); } ctx.stroke(); }
      else { ctx.fillStyle = ['#ffffff', '#ffe05a', '#ff9dbf'][i % 3]; for (const [dx, dy] of [[0, 0], [5, 2], [-4, 3]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.6, 0, 7); ctx.fill(); } }
    }
    for (const kant of [-1, 1]) for (let i = 0; i < 8; i++) for (const rij of [0, 1]) {
      const x = kant * (318 + rij * 96), y = 40 + i * 84 + rij * 36, r = 24 + (i * 7 + rij * 5) % 9;
      if (x + r < x0 || x - r > x0 + b || Math.abs(y - (D().RIJ * 2 - .6) * W().TH) < 34 || y > DWARS[0] - 14) continue;
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y, r * .9, r * .35, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6e4c30'; ctx.fillRect(x - 3, y - 26, 6, 26);
      for (const [dx, dy, s, k] of [[0, -40, 1, -.12], [-r * .35, -36, .62, .04], [r * .25, -52, .6, .16]]) { ctx.fillStyle = tint('#4f9d4c', k); ctx.beginPath(); ctx.arc(x + dx, y + dy, r * s, 0, 7); ctx.fill(); }
    }
  }
  /** Straatborden op de dwarsstraat: tik en je loopt naar de straat hiervoor of hierna. */
  function wegwijzers(cs) {
    const { ctx, cam, T } = cs, z = T.zaal, f = 1 / cam.s, half = cs.bw / 2 * f, h = 26 * f, y = (DWARS[0] + DWARS[1]) / 2 - h / 2;
    z.wijzers = [];
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = `800 ${12.5 * f}px Figtree, system-ui, sans-serif`;
    for (const [kant, s] of [[-1, z.vorige], [1, z.volgende]]) {
      if (!s) continue;
      const ruim = Math.min(half, 330) - 8 * f; let naam = s.naam; while (naam.length > 4 && ctx.measureText(naam).width > ruim - 34 * f) naam = naam.slice(0, -2) + '…';
      const t = kant < 0 ? '‹ ' + naam : naam + ' ›', b = ctx.measureText(t).width + 18 * f, x = cam.x + (kant < 0 ? -ruim - 4 * f : ruim + 4 * f - b);
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, b, h, 5 * f) : ctx.rect(x, y, b, h);
      ctx.fillStyle = '#1f4fa3'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6 * f; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(t, x + b / 2, y + h / 2 + f);
      z.wijzers.push({ n: s.n, vak: [x - 6 * f, y - 9 * f, b + 12 * f, h + 18 * f] });
    }
    ctx.restore();
  }
  function straat(cs) {
    const { ctx, P, cam, T } = cs, z = T.zaal, f = 1 / cam.s, R = D(), TW = W().TW, TH = W().TH;
    // gras tot aan de horizon, met een heuvelrand
    const b = cs.bw * f, x0 = cam.x - b / 2, onder = cam.y + cs.bh * f, hy = -58, uur = new Date().getHours(), gras = uur >= 8 && uur < 17 ? '#7db75c' : uur >= 6 && uur < 21 ? '#6a9a52' : '#38663f';
    ctx.fillStyle = tint(gras, .14); ctx.beginPath(); ctx.moveTo(x0, hy + 40); for (let i = 0; i <= 24; i++) ctx.lineTo(x0 + b * i / 24, hy - 10 - Math.sin(i * .55 + 1) * 8 - Math.sin(i * .21) * 8); ctx.lineTo(x0 + b, hy + 40); ctx.fill();
    ctx.fillStyle = gras; ctx.fillRect(x0, hy, b, onder - hy);
    verte(ctx, hy + 2, f);
    // het beekje, dat onder de straat door loopt
    const beekY = (R.RIJ * 2 - .6) * TH + 6, golf = performance.now() / 900;
    ctx.fillStyle = '#9a8f7e'; ctx.fillRect(x0, beekY - 11, b, 22); ctx.fillStyle = '#5fb0d8'; ctx.fillRect(x0, beekY - 8, b, 16);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let x = x0 - 40 + (golf * 12) % 40; x < x0 + b; x += 40) { ctx.moveTo(x, beekY - 2); ctx.lineTo(x + 14, beekY - 2); ctx.moveTo(x + 20, beekY + 4); ctx.lineTo(x + 30, beekY + 4); } ctx.stroke();
    // tuinpaden eerst: de straat ligt eroverheen, dus ze houden netjes op bij de stoep
    for (const h of z.huizen) if (h.p) pen(ctx, plek(P, h), f).vlak([[1.08, 0, 0], [1.62, 0, 0], [1.62, -2.3, 0], [1.08, -2.3, 0]], '#cfc6b4');
    groen(cs, x0, b, onder, gras);
    // de dwarsstraat onderaan, naar de straat hiervoor en hierna
    const st = R.stijl(R.straatId(z.id)), [d1, d2] = DWARS;
    ctx.fillStyle = st.band; ctx.fillRect(x0, d1 - 7, b, d2 - d1 + 14); ctx.fillStyle = st.steen; ctx.fillRect(x0, d1, b, d2 - d1);
    // de straat zelf: klinkers met een lichte stoeprand, van het kasteel tot onderaan
    const half = (R.BREED + .5) * TW / 2, boven = 14, pad = (v, vul) => { ctx.beginPath(); ctx.moveTo(-v * .3, hy); ctx.lineTo(v * .3, hy); ctx.lineTo(v, boven); ctx.lineTo(v, onder); ctx.lineTo(-v, onder); ctx.lineTo(-v, boven); ctx.closePath(); ctx.fillStyle = vul; ctx.fill(); };
    pad(half + 7, st.band); pad(half, st.steen); ctx.fillStyle = st.steen; ctx.fillRect(-half - 8, d1, half * 2 + 16, d2 - d1);
    ctx.save(); ctx.beginPath(); ctx.rect(-half, boven, half * 2, onder - boven); ctx.clip(); ctx.strokeStyle = 'rgba(70,50,40,.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); for (let y = boven - 90; y < onder; y += 16) { ctx.moveTo(-half, y); ctx.lineTo(half, y + half); ctx.moveTo(half, y); ctx.lineTo(-half, y + half); } ctx.stroke(); ctx.restore();
    for (const v of [-half - 3, half + 3]) { ctx.strokeStyle = '#6b6f80'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(v, beekY - 15); ctx.lineTo(v, beekY + 15); ctx.stroke(); }   // brugleuningen
    // huizen, van achter naar voor
    for (const h of z.huizen) {
      const Q = plek(P, h);
      if (h.h) huis(ctx, Q, h.h, f, h.thuis); else kavel(ctx, Q, f);
    }
  }
  const tekstBreed = (ctx, t) => ctx.measureText(t).width;
  /** Naambordjes: huisnummer en de hele naam, altijd even groot en nooit over elkaar heen. */
  function bordjes(cs) {
    wegwijzers(cs);
    const { ctx, P, cam, T } = cs, z = T.zaal, f = 1 / cam.s, h = 23 * f, gezet = [];
    const links = cam.x - cs.bw / 2 * f + 4 * f, rechts = cam.x + cs.bw / 2 * f - 4 * f;
    ctx.save(); ctx.textBaseline = 'middle';
    // het bordje staat in de voortuin, midden onder het eigen huis
    const l = z.huizen.map(b => { const Q = plek(P, b), [x1] = Q(0, 0, 0), [x2] = Q(L, TUIN + DIEP, 0), y = Q(L, 0, 0)[1]; return { b, x: (x1 + x2) / 2, y: y + 18 * f }; });
    for (const { b, x, y } of l) {
      const naam = b.p ? (b.vr ? '⭐ ' : '') + b.naam + (b.thuis ? ' 🟢' : '') : 'Vrije kavel', nr = String(b.nr);
      ctx.font = `800 ${12.5 * f}px Figtree, system-ui, sans-serif`;
      const nb = Math.max(22 * f, tekstBreed(ctx, nr) + 12 * f), br = nb + tekstBreed(ctx, naam) + 15 * f;
      const buiten = x < links || x > rechts;
      const bx = buiten ? x - br / 2 : Math.max(links, Math.min(rechts - br, x - br / 2));
      const vrij = yy => !gezet.some(g => bx < g[0] + g[2] + 3 * f && bx + br + 3 * f > g[0] && yy < g[1] + h + 2 * f && yy + h + 2 * f > g[1]);
      let by = y - h; for (const s of [0, 1, -1, 2, -2, 3, -3]) if (vrij(y - h + s * (h + 3 * f))) { by = y - h + s * (h + 3 * f); break; }
      gezet.push([bx, by, br]); b.bord = [bx, by, br, h];
      const rond = (x0, b0, hoeken) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, by, b0, h, hoeken) : ctx.rect(x0, by, b0, h); };
      ctx.globalAlpha = b.p ? 1 : .8;
      rond(bx, br, 7 * f); ctx.fillStyle = b.ik ? '#ffd65a' : b.p ? 'rgba(250,248,242,.97)' : 'rgba(90,72,44,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,22,31,.55)'; ctx.lineWidth = f; ctx.stroke();
      rond(bx, nb, [7 * f, 0, 0, 7 * f]); ctx.fillStyle = b.p ? '#1f4fa3' : '#6b5634'; ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(nr, bx + nb / 2, by + h / 2 + f);
      ctx.textAlign = 'left'; ctx.fillStyle = b.p ? '#1b1c24' : '#f4ead6'; ctx.fillText(naam, bx + nb + 7 * f, by + h / 2 + f);
    }
    ctx.restore();
  }
  /** Huis (of bordje) onder de vinger, voorste eerst. */
  function raakHuis(cs, wx, wy) {
    const { P, T } = cs, l = (T.zaal && T.zaal.huizen) || [];
    const wijzer = ((T.zaal && T.zaal.wijzers) || []).find(({ vak: v }) => wx >= v[0] && wx <= v[0] + v[2] && wy >= v[1] && wy <= v[1] + v[3]);
    if (wijzer) return { soort: 'zijstraat', n: wijzer.n };
    const bord = l.find(b => b.bord && wx >= b.bord[0] && wx <= b.bord[0] + b.bord[2] && wy >= b.bord[1] && wy <= b.bord[1] + b.bord[3]);
    if (bord) return { soort: 'huis', b: bord };
    for (const b of l.slice().sort((a, c) => (c.x + c.y) - (a.x + a.y))) {
      const Q = plek(P, b), H = b.h ? hoogte(b.h) : .5, v = [Q(0, 0, 0), Q(L, 0, 0), Q(L, TUIN, 0), Q(L, TUIN, H), Q(0, TUIN, H), Q(0, TUIN, 0)];
      let in_ = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > wy) !== (v[j][1] > wy) && wx < (v[j][0] - v[i][0]) * (wy - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) in_ = !in_;
      if (in_) return { soort: 'huis', b };
    }
    return null;
  }
  /** Voorbeeld van een huis op een eigen canvas (bij het kiezen). */
  function voorbeeld(cv, code, thuis) {
    const r = root.devicePixelRatio || 1, b = cv.clientWidth || 300, hg = cv.clientHeight || 230, x = cv.getContext('2d');
    if (cv.width !== Math.round(b * r)) { cv.width = Math.round(b * r); cv.height = Math.round(hg * r); }
    x.setTransform(r, 0, 0, r, 0, 0);
    const lucht = x.createLinearGradient(0, 0, 0, hg); lucht.addColorStop(0, '#8cc8ee'); lucht.addColorStop(1, '#dff1fb'); x.fillStyle = lucht; x.fillRect(0, 0, b, hg);
    const s = Math.min(b / 215, hg / 262), P = (a, c, z) => { const [px, py] = W().naarScherm(a, c, z); return [b / 2 + (px - 78) * s, hg - 62 * s + (py - 14) * s]; };
    const q = pts => { x.beginPath(); pts.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v))); x.closePath(); };
    x.fillStyle = '#7db75c'; q([P(-3, -6, 0), P(7, -6, 0), P(7, 0, 0), P(-3, 0, 0)]); x.fill();
    x.fillStyle = '#b8a99a'; q([P(-3, 0, 0), P(7, 0, 0), P(7, 5, 0), P(-3, 5, 0)]); x.fill();
    huis(x, (t, d, z) => P(t, -d, z), D().huisLees(code), 1, thuis);
  }

  root.W2KasteelDorpTeken = { HOOG, straat, bordjes, raakHuis, voorbeeld };
})(typeof window !== 'undefined' ? window : globalThis);
