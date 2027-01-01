/* Mokum bij Nacht — het KNSM-eiland: het ronde gebouw op de kop, de witte villa's langs het water, en de bekende blokken in hun eigen steen.
   Plek, maat en hoogte komen uit de BAG, de BGT en het AHN; de gevels zijn zelf getekend. */
import * as T from './three.js';
import { D, STOEP } from './stad.js';
import { doek, plaat } from './gevel.js';

export const KOP = { x: 1693.6, z: -1791.2 };   // het midden van het ronde gebouw
const G = 256, A = 1024, TG = Object.fromEntries(['loggia', 'loggia2', 'binnen', 'plint', 'pir', 'pirTop', 'barca', 'barcaVoet', 'toren', 'torenZij', 'blok', 'blokBalkon', 'villa', 'villaVoet', 'loods', 'mix'].map((n, i) => [n, [i % 4, i >> 2]]));
const e = 2 / A, uvT = (n, a = 0, b = 0, w = 1, h = 1) => { const [X, Y] = TG[n]; return [(X + a) / 4 + e, 1 - (Y + b + h) / 4 + e, (X + a + w) / 4 - e, 1 - (Y + b) / 4 - e]; };
const WIT = uvT('mix', 0, 0, .5, .5), STEEN = uvT('mix', .5, 0, .5, .5), GRIND = uvT('mix', 0, .5, .5, .5), HEK = uvT('mix', .5, .5, .5, .5);

function platen() {
  const [c, x] = doek(A, A), [q, y] = doek(A, A); y.fillStyle = '#000'; y.fillRect(0, 0, A, A); let ox = 0, oy = 0; const R = Math.random;
  const vak = (k, X, Y, w, h) => { x.fillStyle = k; x.fillRect(ox + X, oy + Y, w, h); }, zwart = (X, Y, w, h) => { y.fillStyle = '#000'; y.fillRect(ox + X, oy + Y, w, h); };
  const steen = (k, X = 0, Y = 0, w = G, h = G) => { vak(k, X, Y, w, h); for (let r = 0; r * 6 < h; r++) for (let s = 0; s * 16 < w; s++) { const v = R(); vak(v < .5 ? `rgba(0,0,0,${v * .4})` : `rgba(255,225,200,${(v - .5) * .22})`, X + s * 16, Y + r * 6, 15, 5); } };
  const raam = (X, Y, w, h, k = '#eceae2', stijl = [.5], aan = .45) => { vak('rgba(0,0,0,.45)', X - 5, Y - 5, w + 10, h + 10); vak(k, X - 4, Y - 4, w + 8, h + 8); const g = x.createLinearGradient(0, oy + Y, w * .4, oy + Y + h); g.addColorStop(0, '#7f97ac'); g.addColorStop(.5, '#3c4a58'); g.addColorStop(1, '#222b35'); x.fillStyle = g; x.fillRect(ox + X, oy + Y, w, h); if (R() < .5) vak('rgba(235,225,205,.35)', X, Y, w * .3, h);
    if (R() < aan) { const l = y.createLinearGradient(0, oy + Y, 0, oy + Y + h); l.addColorStop(0, '#ffdf9e'); l.addColorStop(1, '#a86428'); y.fillStyle = l; y.fillRect(ox + X, oy + Y, w, h); y.fillStyle = 'rgba(60,25,10,.6)'; y.fillRect(ox + X, oy + Y, w * .16, h); y.fillRect(ox + X + w * (.3 + R() * .5), oy + Y + h * .5, w * .14, h * .5); }
    for (const s of stijl) { vak(k, X + w * s - 2, Y, 4, h); zwart(X + w * s - 2, Y, 4, h); } };
  const T1 = (n, f) => { [ox, oy] = TG[n].map(v => v * G); f(); };
  for (const [n, kant] of [['loggia', '#e8e6cf'], ['loggia2', '#b9d8cd']]) T1(n, () => { vak('#d8d9d2', 0, 0, G, G); vak(kant, 0, 0, 46, G); raam(58, 30, 126, 222, '#f1f1ea', [.33, .66], .55); vak(n === 'loggia' ? '#26343f' : '#e8e6cf', 196, 0, 60, G); });
  T1('binnen', () => { vak('#5c5450', 0, 0, G, G); for (const X of [10, 138]) { vak('#d9cfae', X, 60, 44, 196); raam(X + 52, 76, 50, 90, '#efe9da', [], .4); } vak('#a9d6cf', 0, 168, G, 74); vak('#cfe9e3', 0, 164, G, 6); vak('#e6ece8', 0, 240, G, 16); for (let i = 0; i < 4; i++) { vak('#dfe8e4', i * 64, 0, 7, G); zwart(i * 64, 0, 7, G); } zwart(0, 164, G, 92); });
  T1('plint', () => { steen('#643a31'); raam(26, 56, 132, 150, '#eee6d6', [.35, .68]); vak('#e6dfd0', 188, 70, 42, 186); vak('#54697a', 194, 76, 30, 174); });
  T1('pir', () => { steen('#5b3a34'); for (const X of [34, 158]) { raam(X, 52, 58, 138, '#e9e6de', [.62], .42); vak('rgba(0,0,0,.35)', X - 6, 196, 70, 5); } });
  T1('pirTop', () => { steen('#5b3a34'); vak('#1c1a1b', 14, 40, 228, 150); raam(40, 60, 80, 126, '#c8c4bc', [.5], .5); raam(150, 60, 70, 126, '#c8c4bc', [], .4); vak('#3a2622', 122, 40, 16, 150); vak('#77706c', 14, 132, 228, 8); });
  T1('barca', () => { for (let r = 0; r < 22; r++) vak(r % 2 ? '#7b4335' : '#dcc7a0', 0, r * 11.7, G, 12); for (let r = 0; r < 22; r++) for (let s = 0; s < 9; s++) if (R() < .3) vak('rgba(0,0,0,.10)', s * 29, r * 11.7, 28, 11); raam(72, 22, 112, 222, '#f3f1ea', [.5], .45); vak('#f3f1ea', 72, 104, 112, 7); zwart(72, 104, 112, 7); vak('#cfc8b8', 46, 242, 164, 14); });
  T1('barcaVoet', () => { steen('#7c4a3a'); raam(60, 40, 150, 212, '#e8e4da', [.33, .66], .5); vak('#a9a59c', 60, 104, 150, 22); zwart(60, 104, 150, 22); vak('#e3d9c0', 0, 0, G, 22); });
  T1('toren', () => { steen('#5a5b5d'); raam(18, 70, 220, 92, '#8d9194', [.25, .5, .75], .5); vak('#6c6d6f', 0, 226, G, 8); });
  T1('torenZij', () => { steen('#4c4d50'); vak('#17191c', 40, 34, 176, 196); raam(60, 52, 80, 160, '#8d9194', [.5], .5); vak('#7c8083', 40, 150, 176, 8); });
  T1('blok', () => { steen('#7c4a3d'); for (const X of [30, 152]) { raam(X, 60, 72, 118, '#efece4', [.5], .45); vak('#d8cdb8', X - 6, 186, 84, 7); } });
  T1('blokBalkon', () => { steen('#7c4a3d'); vak('#2a2624', 24, 24, 208, 200); raam(44, 44, 104, 180, '#efece4', [.5], .5); vak('#c9d2d4', 20, 146, 216, 76); vak('#eef0ee', 20, 140, 216, 8); zwart(20, 140, 216, 84); });
  T1('villa', () => { vak('#e9e9e6', 0, 0, G, G); for (let i = 0; i < 60; i++) vak('rgba(120,120,120,.04)', R() * 220, R() * 220, 40, 30); raam(28, 74, 116, 104, '#c9d3d6', [.35, .7], .5); vak('#8fb0b2', 186, 30, 34, 200); vak('#d2d2ce', 0, 250, G, 6); });
  T1('villaVoet', () => { steen('#4a2e29'); vak('#d9d4c8', 18, 66, 122, 190); for (let r = 0; r < 8; r++) vak('rgba(0,0,0,.14)', 18, 66 + r * 24, 122, 3); vak('#e9e4d8', 168, 52, 58, 204); raam(178, 62, 38, 90, '#e9e4d8', [], .6); });
  T1('loods', () => { steen('#7b4a38'); raam(20, 40, 216, 150, '#dfe2e0', [.2, .4, .6, .8], .35); vak('#dfe2e0', 20, 112, 216, 5); zwart(20, 112, 216, 5); vak('#b9b2a4', 0, 214, G, 16); });
  T1('mix', () => { vak('#ffffff', 0, 0, 128, 128); steen('#c9c4c0', 128, 0, 128, 128); vak('#a9a7a2', 0, 128, 128, 128); for (let i = 0; i < 900; i++) vak(R() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.12)', R() * 124, 128 + R() * 124, 4, 4); x.clearRect(ox + 128, oy + 128, 128, 128); for (let i = 0; i < 8; i++) vak('#50565c', 128 + i * 16 + 4, 128, 7, 128); vak('#50565c', 128, 128, 128, 14); });
  return [plaat(c), plaat(q)];
}

/** Bouwt alles op het eiland dat een eigen gezicht heeft. */
export function bouwEiland(wereld, uit) {
  const p = [], n = [], u = [], cc = [], K = new T.Color(), kl = k => { K.set(k); return [K.r, K.g, K.b]; }, W = kl('#ffffff'), rad = Math.PI / 180;
  const drie = (l, uv, k) => { const [a, b, c] = l, v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]], L = Math.hypot(...N) || 1; l.forEach((q, i) => { p.push(...q); n.push(N[0] / L, N[1] / L, N[2] / L); u.push(...uv[i]); cc.push(...k); }); };
  /** Vlak a-b (onder) tot c-d (boven), tegen de klok in gezien van buiten. */
  const vlak = (a, b, c, d, t, k = W) => { drie([a, b, c], [[t[0], t[1]], [t[2], t[1]], [t[2], t[3]]], k); drie([a, c, d], [[t[0], t[1]], [t[2], t[3]], [t[0], t[3]]], k); };
  const muur = (a, b, y0, ya, yb, t, k) => vlak([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], t, k);
  const doos = (x, z, w, d, y0, y1, g, k, t = WIT, dk = k) => { const C = Math.cos(g), S = Math.sin(g), P = (a, b) => [x + a * C - b * S, z + a * S + b * C], h = [P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2)]; for (let i = 0; i < 4; i++) muur(h[i], h[(i + 1) % 4], y0, y1, y1, t, k); vlak(...h.map(q => [q[0], y1, q[1]]), GRIND, dk); if (y0 > .5) vlak(...[...h].reverse().map(q => [q[0], y0, q[1]]), WIT, k.map(v => v * .5)); };

  // ---- de bekende blokken: de omtrek uit de BAG, maar met hun eigen gevel. h = dakhoogte per hoekpunt (AHN)
  const blok = (nr, o) => {
    const P = D.panden[nr], punt = l => { const r = []; for (let i = 0; i < l.length; i += 2) r.push([l[i] / 10, l[i + 1] / 10]); return r; }, rand = punt(P[3]), gaten = P[5].map(punt), H = P[1] / 10, hh = o.h ? q => { let b = 0, d = 1e9; rand.forEach((r, i) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < d) { d = l; b = i; } }); return o.h[b]; } : () => H;
    const opp = l => l.reduce((a, q, i) => { const w = l[(i + 1) % l.length]; return a + q[0] * w[1] - w[0] * q[1]; }, 0), ring = (l, uitw) => { if ((opp(l) > 0) !== uitw) l = [...l].reverse(); for (let i = 0; i < l.length; i++) { const b = l[i], a = l[(i + 1) % l.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ha = hh(a), hb = hh(b); if (L < .05) continue;
      const m = Math.max(1, Math.round(L / o.w)), v = Math.max(1, Math.floor((Math.min(ha, hb) - o.g + .02) / o.v)), op = (Math.min(ha, hb) - o.g) / v, vh = o.h ? o.v : op, at = s => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], smal = L < 2.6;
      for (let k = 0; k < m; k++) { const q = at(k / m), w = at((k + 1) / m), y = s => ha + (hb - ha) * s, y0 = y(k / m), y1 = y((k + 1) / m); if (smal) { muur(q, w, 0, y0, y1, STEEN, o.k); continue; } muur(q, w, 0, o.g, o.g, uvT(o.voet(k, m, L))); let j = 0; for (; o.g + (j + 1) * vh <= Math.min(y0, y1) + .03; j++) muur(q, w, o.g + j * vh, o.g + (j + 1) * vh, o.g + (j + 1) * vh, uvT(o.gevel(j, k, m, L, Math.floor((Math.min(y0, y1) - o.g) / vh)))); muur(q, w, o.g + j * vh, y0, y1, STEEN, o.k); } } };
    ring(rand, true); for (const g of gaten) ring(g, false);
    const v = rand.map(q => new T.Vector2(...q)), ga = gaten.map(g => g.map(q => new T.Vector2(...q))), alle = [...rand, ...gaten.flat()]; for (const t of T.ShapeUtils.triangulateShape(v, ga)) { let [a, b, c] = t.map(i => alle[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; drie([a, b, c].map(q => [q[0], hh(q), q[1]]), [a, b, c].map(q => [GRIND[0] + (((q[0] * .1) % 1 + 1) % 1) * .11, GRIND[1] + (((q[1] * .1) % 1 + 1) % 1) * .11]), o.dak || kl('#b9b6b0')); }
  };
  const STIJL = {
    piraeus: { w: 3.6, v: 2.75, g: 3.1, k: kl('#6a463f'), voet: k => k % 7 === 3 ? 'pirTop' : 'pir', gevel: (j, k, m, L, t) => j >= t - 2 && L > 12 ? 'pirTop' : 'pir', h: [24.4, 22.8, 21.6, 21.2, 16.3, 16.1, 13.4, 12.7, 12.5, 16.1, 21.6, 23.6, 23.6, 23.6, 23.6, 24.7] },
    barcelona: { w: 3.1, v: 3.1, g: 3.7, k: kl('#8a5a48'), voet: () => 'barcaVoet', gevel: j => j < 1 ? 'barcaVoet' : 'barca' },
    skydome: { w: 5.2, v: 2.84, g: 3.2, k: kl('#58595c'), voet: () => 'torenZij', gevel: (j, k, m, L) => L > 7 ? 'toren' : 'torenZij' },
    laan: { w: 4.6, v: 2.8, g: 3.4, k: kl('#7e5043'), voet: () => 'blok', gevel: (j, k, m, L) => L > 30 && k % 3 === 1 ? 'blokBalkon' : 'blok' },
    loods: { w: 6, v: 4, g: 4.4, k: kl('#855241'), voet: () => 'loods', gevel: () => 'loods' }
  };
  D.eigen.forEach(([nr, s]) => STIJL[s] && blok(nr, STIJL[s]));

  const bij = (m, r, a) => [m[0] + Math.cos(a * rad) * r, m[1] + Math.sin(a * rad) * r];
  /** Gebogen muur van hoek a0 tot a1 (graden, met de klok mee van boven gezien); buiten = naar buiten gericht. */
  const boog = (m, r, a0, a1, y0, y1, t, k, st = 7.5, buiten = true) => { const s = Math.max(1, Math.round((a1 - a0) / st)); for (let i = 0; i < s; i++) { const A1 = bij(m, r, a0 + (a1 - a0) * i / s), B1 = bij(m, r, a0 + (a1 - a0) * (i + 1) / s), tt = typeof t === 'function' ? t(i) : t; buiten ? muur(B1, A1, y0, y1, y1, tt, k) : muur(A1, B1, y0, y1, y1, tt, k); } };
  const plak = (m, r0, r1, a0, a1, y, k, op = true, st = 7.5, t = WIT) => { const s = Math.max(1, Math.round((a1 - a0) / st)); for (let i = 0; i < s; i++) { const [a, b, c, d] = [[r0, 0], [r1, 0], [r1, 1], [r0, 1]].map(([r, o]) => { const q = bij(m, r, a0 + (a1 - a0) * (i + o) / s); return [q[0], y, q[1]]; }); op ? vlak(d, c, b, a, t, k) : vlak(a, b, c, d, t, k); } };

  { // het ronde plein in het blok met de gestreepte steen: de ring is hoger dan de vleugels, en naar het water toe staat een hoog hek
    const m = [1488.6, -1748.6]; boog(m, 30.1, 108, 432, 18.6, 23.2, uvT('barca'), W, 6); boog(m, 18.3, 108, 432, 18.6, 23.2, uvT('barca'), W, 9, false); plak(m, 18.3, 30.1, 108, 432, 23.2, kl('#b9b6b0'), true, 9, GRIND); for (const a of [108, 72]) { const q = bij(m, 18.3, a), w = bij(m, 30.1, a); muur(q, w, 18.6, 23.2, 23.2, STEEN, kl('#8a5a48')); }
    boog(m, 18.15, 262, 278, .1, 9.6, WIT, kl('#15171b'), 8, false); boog(m, 30.25, 266, 274, .1, 9.6, WIT, kl('#15171b'), 8);
    const a = bij(m, 28.4, 105), b = bij(m, 28.4, 75), g = kl('#2c3034'); for (let i = 0; i <= 12; i++) { if (i > 4 && i < 8) continue; const x = a[0] + (b[0] - a[0]) * i / 12, z = a[1] + (b[1] - a[1]) * i / 12; doos(x, z, .14, .14, 0, 17.6, 0, g); } for (const y of [4.2, 8.6, 13, 17.4]) doos((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), .14, y, y + .16, 0, g);
  }

  { // het ronde gebouw op de kop: plint van donkere steen, vijf lagen loggia's, daarboven witte dakhuizen en vijf blauwe liftschachten
    const m = [KOP.x, KOP.z], V = 2.65, P0 = 5.2, wit = kl('#f0f0ea'), mint = kl('#b7d8cc'), creme = kl('#ecead0'), nacht = kl('#2b3a47'), blauw = kl('#46607a'), steen = kl('#6e4339'), POORT = [162, 191], N = 48, st = 360 / N, inPoort = a => a > POORT[0] - .1 && a < POORT[1] + .1, top = a => { a = ((a % 360) + 360) % 360; return a < 45 || a >= 199 ? 0 : a < 66 || a >= 131 ? 1 : 2; };   // 0 = dakhuizen, 1 = een laag meer, 2 = plat
    for (const [a0, a1] of [[191, 522]]) { boog(m, 47.2, a0, a1, 0, 2.6, i => uvT('plint'), W, 5.2); boog(m, 47.2, a0, a1, 2.6, P0, i => uvT(i % 3 ? 'plint' : 'loggia'), W, 5.2); boog(m, 31.6, a0, a1, 0, 2.6, STEEN, steen, 7.5, false); boog(m, 31.6, a0, a1, 2.6, P0, i => uvT('plint'), W, 7.5, false); }
    plak(m, 30.8, 48.9, 0, 360, P0, wit, false); boog(m, 48.9, 0, 360, P0, P0 + .26, WIT, wit); plak(m, 46.9, 48.9, 0, 360, P0 + .26, wit);
    for (let v = 0; v < 5; v++) { const y = P0 + .13 + v * V; boog(m, 47, 0, 360, y, y + V, i => uvT((i * 7 + v * 3) % 5 < 3 ? 'loggia' : 'loggia2'), W, st); boog(m, 31, 0, 360, y, y + V, uvT('binnen'), W, st, false); const y1 = y + V; boog(m, 48.7, 0, 360, y1 - .13, y1 + .13, WIT, wit); plak(m, 46.9, 48.7, 0, 360, y1 - .13, kl('#c9ccc6'), false); plak(m, 46.9, 48.7, 0, 360, y1 + .13, wit); boog(m, 48.62, 0, 360, y + .13, y + 1.05, i => HEK, W, st); }
    for (let i = 0; i < N; i++) { const a = i * st, q = bij(m, 46.9, a), w = bij(m, 48.7, a), y0 = P0 + .13, y1 = P0 + .13 + 5 * V, d = .24, k = [creme, mint, wit, nacht, creme, wit][(i * 5) % 6], t = a * rad, dx = -Math.sin(t) * d / 2, dz = Math.cos(t) * d / 2; muur([w[0] - dx, w[1] - dz], [q[0] - dx, q[1] - dz], y0, y1, y1, WIT, k); muur([q[0] + dx, q[1] + dz], [w[0] + dx, w[1] + dz], y0, y1, y1, WIT, k); muur([w[0] + dx, w[1] + dz], [w[0] - dx, w[1] - dz], y0, y1, y1, WIT, wit); }
    const D0 = P0 + .13 + 5 * V, grijs = kl('#b4b2ac'); plak(m, 31, 48.7, 0, 360, D0, grijs, true, st, GRIND); boog(m, 48.6, 0, 360, D0 + .1, D0 + 1.05, HEK, W, st);
    for (const [a0, a1] of [[131, 199], [45, 66], [199, 405]]) { const lang = a1 - a0 > 100, r1 = lang ? 43 : 46.4, h = D0 + (lang ? 3.4 : 3); boog(m, r1, a0, a1, D0, h, i => uvT(i % 2 ? 'loggia' : 'villa'), W, 6); boog(m, 32.2, a0, a1, D0, h, uvT('villa'), W, 7, false); plak(m, 31.8, r1 + (lang ? 0 : 1.6), a0, a1, h, grijs, true, 6, GRIND); plak(m, r1, r1 + (lang ? 0 : 1.6), a0, a1, h - .01, wit, false, 6); for (const a of [a0, a1]) muur(bij(m, 32, a), bij(m, r1, a), D0, h, h, WIT, wit); }
    const SCHACHT = [[131.5, 24.6], [218.5, 29], [287, 28.4], [361, 28.4], [422, 24.6]];
    for (let a = 206; a < 402; a += 11.6) { if (SCHACHT.some(s => Math.abs(s[0] - a) < 4.5)) continue; const q = bij(m, 40.6, a); doos(q[0], q[1], 13.6, 3.5, D0 + 3.1, D0 + 7.2, a * rad, wit, WIT, grijs); const f = bij(m, 47.43, a), t = a * rad, s = 1.35; muur([f[0] - Math.sin(t) * s, f[1] + Math.cos(t) * s], [f[0] + Math.sin(t) * s, f[1] - Math.cos(t) * s], D0 + 3.7, D0 + 6.7, D0 + 6.7, uvT('loggia', .22, .1, .52, .9)); }
    for (const [a, h] of SCHACHT) { const q = bij(m, 37.4, a), w = bij(m, 38.4, a); doos(q[0], q[1], 17.4, 2.5, 0, h, a * rad, blauw); doos(w[0], w[1], 20.4, 3.3, h, h + .3, a * rad, wit); }
    // de poort: open onder het gebouw door, met een wit afdak op brede schijven
    for (const a of POORT) muur(bij(m, 31, a), bij(m, 48.4, a), 0, P0, P0, uvT('plint'), W); for (const r of [34.5, 41, 47.4]) for (const a of [168.5, 176.5, 184.5]) { const q = bij(m, r, a); doos(q[0], q[1], .5, .5, 0, P0, a * rad, blauw); }
    plak(m, 48.4, 56.6, 156, 205, P0 + .5, wit, true, 6); plak(m, 48.4, 56.6, 156, 205, P0 + .1, wit, false, 6); boog(m, 56.6, 156, 205, P0 + .1, P0 + .5, WIT, wit, 6); for (const a of [156, 205]) muur(bij(m, 48.4, a), bij(m, 56.6, a), P0 + .1, P0 + .5, P0 + .5, WIT, wit); for (const a of [158, 199.5, 204]) { const q = bij(m, 53, a); doos(q[0], q[1], 6.4, .45, 0, P0 + .1, a * rad, wit); }
    // de verhoogde tuin rondom, met een lage muur en doorgangen naar de portieken
    const gras = kl('#6c7a3c'), PAD = [-74, -2, 60, 133, 223].map(a => (a + 360) % 360).sort((a, b) => a - b), rand = [...PAD.flatMap(a => [a - 2.3, a + 2.3]), 157, 197].sort((a, b) => a - b); for (let i = 0; i < rand.length; i++) { const a0 = rand[i], a1 = i + 1 < rand.length ? rand[i + 1] : rand[0] + 360, h = (a0 + a1) / 2 % 360; if (PAD.some(q => Math.abs(q - h) < 2) || h > 158 && h < 196) continue; boog(m, 58.6, a0, a1, 0, .95, STEEN, steen, 6); plak(m, 58.1, 58.6, a0, a1, .95, kl('#4a4644'), true, 6); plak(m, 51, 58.1, a0, a1, .9, gras, true, 6, GRIND); boog(m, 51, a0, a1, 0, .9, STEEN, steen, 6, false); for (const [a, s] of [[a0, 1], [a1, -1]]) s > 0 ? muur(bij(m, 51, a), bij(m, 58.6, a), 0, .92, .92, STEEN, steen) : muur(bij(m, 58.6, a), bij(m, 51, a), 0, .92, .92, STEEN, steen); }
    for (const [x, z] of D.kop.paal) { doos(x, z, .2, .2, 0, 1.15, 0, kl('#17181b')); } D.kop.paal.forEach(([x, z], i) => { const q = D.kop.paal[i + 1]; if (!q || Math.hypot(q[0] - x, q[1] - z) > 6) return; const k = kl('#17181b'), a = [x, z], b = [(x + q[0]) / 2, (z + q[1]) / 2]; for (const [c, d, y0, y1] of [[a, b, .98, .72], [b, q, .72, .98]]) vlak([c[0], y0, c[1]], [d[0], y1, d[1]], [d[0], y1 + .05, d[1]], [c[0], y0 + .05, c[1]], WIT, k); });
  }

  // de villa's langs het water: donkere onderkant met garage, twee witte lagen daarboven, met een sleuf in het midden
  for (const v of D.kop.villa) { const cx = v.reduce((a, q) => a + q[0], 0) / 4, cz = v.reduce((a, q) => a + q[1], 0) / 4, groot = f => v.map(q => [cx + (q[0] - cx) * f, cz + (q[1] - cz) * f]), kant = (l, y0, y1, t) => { for (let i = 0; i < 4; i++) { const a = l[(i + 1) % 4], b = l[i]; for (let k = 0; k < 2; k++) muur([a[0] + (b[0] - a[0]) * k / 2, a[1] + (b[1] - a[1]) * k / 2], [a[0] + (b[0] - a[0]) * (k + 1) / 2, a[1] + (b[1] - a[1]) * (k + 1) / 2], y0, y1, y1, uvT(t)); } };
    const l = v.reduce((a, q, i) => { const w = v[(i + 1) % 4]; return a + q[0] * w[1] - w[0] * q[1]; }, 0) > 0 ? v : [...v].reverse(), b = groot(1.06); if (l !== v) b.reverse(); kant(l, 0, 3, 'villaVoet'); kant(b, 3, 6, 'villa'); kant(b, 6, 9, 'villa'); muurDak(b, 9, kl('#c4c2bc')); muurDak(b, 3, kl('#8d8d88'), false); for (let i = 0; i < 4; i++) { const a = b[(i + 1) % 4], c = b[i]; muur(a, c, 9, 9.35, 9.35, WIT, kl('#dcdcd8')); } }
  function muurDak(l, y, k, op = true) { const q = l.map(s => [s[0], y, s[1]]); op ? vlak(q[3], q[2], q[1], q[0], GRIND, k) : vlak(...q, WIT, k); }
  for (const [x, z, g] of D.kop.schuur) doos(x, z, 5, 3.4, 0, 2.6, g, kl('#8a7058'), STEEN);

  { // de mast op het pleintje bij de keerlus
    const [x, z] = D.kop.mast, k = kl('#6a5038'); doos(x, z, .34, .34, 0, 19, .3, k); doos(x, z, .2, .2, 19, 21, .3, k); for (let i = 0; i < 6; i++) { const a = i * 60 * rad, q = [x + Math.cos(a) * 4.2, z + Math.sin(a) * 4.2]; vlak([q[0], .1, q[1]], [q[0] + .05, .1, q[1] + .05], [x + .05, 18.6, z], [x, 18.6, z], WIT, kl('#3a3a3c')); }
  }
  const g = new T.BufferGeometry(); for (const [a, l, k] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', cc, 3]]) g.setAttribute(a, new T.Float32BufferAttribute(l, k)); g.computeBoundingSphere(); const [map, licht] = platen(); uit.eiland = new T.MeshLambertMaterial({ map, emissiveMap: licht, emissive: 0xffffff, vertexColors: true, side: T.DoubleSide, shadowSide: T.BackSide, alphaTest: .4 }); const b = new T.Mesh(g, uit.eiland); b.position.y = STOEP; b.castShadow = b.receiveShadow = true; wereld.add(b);
}
