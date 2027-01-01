/* Mokum bij Nacht — losse modellen: bomen en voorbijgangers, plus het gereedschap om vormen samen te voegen. Auto's en scooter: wagen.js; markt en verhaal: markt.js. */
import * as T from './three.js';
import { toeval } from './stad.js';
import { doek, plaat } from './gevel.js';
const R = toeval(77);
export const zet = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
/** Vormen samenvoegen. Per deel: [vorm, kleur, stand, { vast, been }]. vast = krijgt niet de kleur van het exemplaar (lampen, banden);
    been = [draaipunt hoogte, uitslag]: dat deel zwaait mee met lopen. */
export function plak(delen) {
  const p = [], n = [], c = [], b = [], k = new T.Color(); let been = false;
  for (const [geo, kl, m, o = {}] of delen) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); k.set(kl); const v = o.vast ? 2 : 0, P = g.attributes.position.array, N = g.attributes.normal.array; if (o.been) been = true;
    for (let i = 0; i < P.length; i += 3) { p.push(P[i], P[i + 1], P[i + 2]); n.push(N[i], N[i + 1], N[i + 2]); c.push(k.r + v, k.g + v, k.b + v); b.push(...(o.been || [0, 0])); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); if (been) g.setAttribute('aBeen', new T.Float32BufferAttribute(b, 2)); return g;
}
/** Zachte overgangen tussen vlakken die minder dan `graden` van elkaar af staan. */
export function glad(geo, graden = 50) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), cos = Math.cos(graden * Math.PI / 180), uit = new Float32Array(n.count * 3), s = i => Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500);
  for (let i = 0; i < p.count; i++) { const k = s(i); let l = m.get(k); if (!l) m.set(k, l = []); l.push(i); }
  for (let i = 0; i < p.count; i++) { let x = 0, y = 0, z = 0; const a = n.getX(i), b = n.getY(i), c = n.getZ(i); for (const j of m.get(s(i))) if (a * n.getX(j) + b * n.getY(j) + c * n.getZ(j) > cos) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); } const l = Math.hypot(x, y, z) || 1; uit.set([x / l, y / l, z / l], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(uit, 3)); return g;
}
/** Materiaal voor modellen met kleur per hoekpunt; kleuren boven 2 blijven zichzelf, ook als het exemplaar een kleur heeft. */
export function lak(opties = {}, standaard = true) {
  const { fase, ...o } = opties, m = standaard ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .1, ...o }) : new T.MeshLambertMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif (color.r > 1.5) vColor.rgb = color.rgb - 2.;');
    if (fase) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aBeen; attribute float aFase;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat zw = aFase > 999. ? step(1.3, aBeen.x) * step(aBeen.y, -.01) * (-2.75 + .4 * sin(aFase)) : sin(aFase) * aBeen.y, zc = cos(zw), zs = sin(zw); objectNormal.yz = mat2(zc, zs, -zs, zc) * objectNormal.yz;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec2 q = transformed.yz - vec2(aBeen.x, 0.); float kn = (aFase > 999. ? 0. : 1.) * max(0., -cos(aFase) * sign(aBeen.y)) * step(.01, abs(aBeen.y)) * smoothstep(-.35, -.8, q.x) * .16; transformed.yz = mat2(zc, zs, -zs, zc) * q + vec2(aBeen.x + kn, -kn * .6); }');
  }; m.customProgramCacheKey = () => 'lak' + !!fase + standaard; return m;
}
const doos = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z), cap = (r, l, s = 8) => new T.CapsuleGeometry(r, l, 3, s), bol = (r, a = 12, b = 8) => new T.SphereGeometry(r, a, b);
/** Boom van 8 m hoog met een kroon van 2,6 m straal: [stam, blad]. */
export function boom() {
  const tak = (h, a, l, r) => [new T.CylinderGeometry(r * .5, r, l, 5).translate(0, l / 2, 0), '#4d3b2f', new T.Matrix4().multiplyMatrices(zet(0, h, 0, 0, a, 0), zet(0, 0, 0, .75))];
  return [plak([[new T.CylinderGeometry(.11, .2, 4.6, 7).translate(0, 2.3, 0), '#4d3b2f'], tak(2.6, 0, 2.2, .09), tak(3, 2.2, 2.3, .08), tak(3.3, 4.2, 2, .08)]), gebladerte([[0, 5.3, 0, 2.15, 58, 1.05]], [0, 5.3, 0], 3, 7.6)];
}
/** Blad: per bol [x, y, z, straal, aantal takjes, hoogte] losse takjes op de rand en een donkere kern, zodat je er niet doorheen kijkt. */
function gebladerte(bollen, M0, laag, hoog, maat = 1.05, rep = 1) {
  const p = [], n = [], u = [], k = [], M = new T.Vector3(...M0), v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler();
  for (const [x, y, z, r, aantal, pl = .85] of bollen) {
    const B = new T.Vector3(x, y, z), kern = new T.IcosahedronGeometry(r * .68, 1).scale(1, pl, 1).translate(x, y, z).attributes.position.array;
    for (let i = 0; i < kern.length; i += 3) { p.push(kern[i], kern[i + 1], kern[i + 2]); v.set(kern[i], kern[i + 1], kern[i + 2]).sub(B).normalize(); n.push(v.x, v.y, v.z); u.push(.5, .5); const c = .34 + .16 * (v.y + 1) / 2; k.push(c, c, c); }
    for (let i = 0; i < aantal; i++) { const t = Math.acos(1 - 2 * (i + .5) / aantal), f = i * 2.39996 + x, rr = r * (.76 + R() * .3), c = new T.Vector3(Math.sin(t) * Math.cos(f) * rr, Math.cos(t) * rr * pl, Math.sin(t) * Math.sin(f) * rr).add(B), s = maat * (.92 + R() * .3); q.setFromEuler(e.set(R() * 6, R() * 6, R() * 6));
      for (const [a, b, U, W] of [[-s, -s, 0, 0], [s, -s, 1, 0], [s, s, 1, 1], [-s, -s, 0, 0], [s, s, 1, 1], [-s, s, 0, 1]]) { v.set(a, b, 0).applyQuaternion(q).add(c); p.push(v.x, v.y, v.z); w.copy(v).sub(B).normalize(); v.sub(M).normalize().lerp(w, .4); n.push(v.x * .8, v.y * .7 + .5, v.z * .8); u.push(U * rep, W * rep); const d = Math.max(.6, Math.min(1, .62 + .38 * (c.y + b * .3 - laag) / (hoog - laag))) * (.9 + R() * .1); k.push(d, d, d); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); return g;
}
/** Een oude parkboom van 18 m hoog met een kroon van 6,5 m straal: zware takken en een kroon uit losse bollen. v = welke vorm. */
export function boomGroot(v = 0) {
  const S = '#4a4038', d = [[new T.CylinderGeometry(.4, .62, 4.6, 10).translate(0, 2.3, 0), S], [new T.CylinderGeometry(.62, 1.05, .7, 10).translate(0, .3, 0), S]], tak = (h, a, sch, l, r, uit = 0) => { d.push([new T.CylinderGeometry(r * .45, r, l, 7).translate(0, l / 2, 0), S, new T.Matrix4().multiplyMatrices(zet(Math.sin(a) * uit, h, Math.cos(a) * uit, 0, a, 0), zet(0, 0, 0, sch))]); };
  const bollen = [], n = 6; for (let i = 0; i < n; i++) { const a = i * 6.283 / n + v * .7 + R() * .5, r = 3.5 + R() * .7, y = 10.6 + R() * 1.6 + (i % 2) * .8; bollen.push([Math.sin(a) * r, y, Math.cos(a) * r, 2.5 + R() * .6, 19, .82]); tak(4.6 + R() * .9, a, .52 + R() * .2, 7 + R(), .26); }
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1 + v; bollen.push([Math.sin(a) * 1.7, 14 + R() * 1, Math.cos(a) * 1.7, 2.7 + R() * .4, 19, .9]); } for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4 + v * 1.3, r = 4.6 + R() * .5; bollen.push([Math.sin(a) * r, 9.1 + R() * .9, Math.cos(a) * r, 1.7 + R() * .4, 11, .7]); tak(5.2, a, .9, 5.6, .15); }
  bollen.push([0, 11.3, 0, 3.1, 10, .9]); tak(4.4, 0, .06, 9, .36); return [plak(d), gebladerte(bollen, [0, 10, 0], 7.5, 16, 1.35, 2)];
}
/** Struik van 1,3 m hoog. */
export const struik = () => gebladerte(Array.from({ length: 5 }, (_, i) => [Math.sin(i * 1.257) * .55, .5 + (i % 2) * .16, Math.cos(i * 1.257) * .55, .55 + R() * .14, 9, .95]).concat([[0, .85, 0, .55, 9, .9]]), [0, .3, 0], 0, 1.4, .4);
/** Boom in de verte: een paar bollen, geen losse blaadjes. */
export function boomVer() { const d = [[new T.CylinderGeometry(.14, .2, 3, 5).translate(0, 1.5, 0), '#2e2620', null, { vast: 1 }]]; for (const [x, y, z, r] of [[-.8, 4.7, .4, 1.6], [.8, 4.8, -.4, 1.6], [0, 5.9, 0, 1.55]]) d.push([new T.IcosahedronGeometry(r, 1).scale(1, .9, 1).translate(x, y, z), y > 5 ? '#d8d8d8' : '#a8a8a8']); return plak(d); }
export function bladplaat(fijn = false) { const [c, x] = doek(256, 256), n = fijn ? 520 : 330, m = fijn ? .72 : 1; for (let i = 0; i < n; i++) { const a = R() * 6.3, r = Math.sqrt(R()) * 114, v = 130 + R() * 125; x.fillStyle = `rgb(${v},${v},${v * .9})`; x.beginPath(); x.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, (9 + R() * 3) * m, 5.5 * m, R() * 6, 0, 7); x.fill(); } x.fillStyle = '#c8c8b8'; x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill(); const t = plaat(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

const HUID = ['#d9a57e', '#8a5a3c', '#5a3826', '#c08a62'], HAAR = ['#2a1c14', '#6a4426', '#1a1412', '#b8893f', '#8a8580'];
/** Voetganger; kijkt naar +z. De jas krijgt de kleur van het exemplaar. */
export function mens(k) {
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 2, 6), bol = r => new T.SphereGeometry(r, 8, 6);
  const h = HUID[k % 4], hr = HAAR[(k * 2 + 1) % 5], br = ['#22242e', '#3a3f55', '#2e2620', '#4a4a50'][k % 4], jas = k % 2 ? .16 : 0, d = [];
  d.push([glad(new T.LatheGeometry([[0, .84 - jas], [.17 + jas * .25, .84 - jas], [.18 + jas * .1, 1], [.16, 1.12], [.2, 1.34], [.17, 1.43], [.07, 1.49], [0, 1.5]].map(q => new T.Vector2(...q)), 12), 60), '#ffffff', zet(0, 0, 0, 0, 0, 0, [1.12, 1, .78])]);
  d.push([bol(.105).scale(.92, 1.14, 1), h, zet(0, 1.63, .01), { vast: 1 }], [cap(.05, .06), h, zet(0, 1.5, 0), { vast: 1 }], [bol(.115, 12, 7).scale(1, 1.05, 1.06), hr, zet(0, 1.665, -.02), { vast: 1 }]); if (k % 3 === 0) d.push([cap(.075, .16), hr, zet(0, 1.53, -.075), { vast: 1 }]);
  for (const s of [-1, 1]) { const b = { vast: 1, been: [.88, .52 * s] }, a = { been: [1.4, -.42 * s] }; d.push([cap(.072, .3), br, zet(s * .085, .68, 0), b], [cap(.055, .32), br, zet(s * .085, .32, 0), b], [cap(.05, .13).rotateX(Math.PI / 2), '#16161a', zet(s * .085, .06, .045), b]); d.push([cap(.05, .24), '#ffffff', zet(s * .235, 1.23, 0, 0, 0, s * .1), a], [cap(.042, .2), '#ffffff', zet(s * .262, 1, .03, -.22), a], [bol(.045, 8, 6), h, zet(s * .268, .86, .06), { ...a, vast: 1 }]); }
  if (k === 1) d.push([doos(.1, .26, .3, .3, .82, .02), '#c8a060', null, { vast: 1 }]); if (k === 2) d.push([cap(.12, .18), '#7a2f2a', zet(0, 1.24, -.19, 0, 0, 0, [1, 1, .7]), { vast: 1 }]); return plak(d);
}


/** De tafel van Ludo met zijn oude spullen (volgorde als STUK in antiek.js). Voorkant = +z. */
export function antiekTafel() {
  const D = [], B = (w, h, d, k, x, y, z, ry = 0, o) => D.push([new T.BoxGeometry(w, h, d), k, zet(x, y, z, 0, ry, 0), o]), C = (r0, r1, h, k, x, y, z, rx = 0, rz = 0, n = 16) => D.push([new T.CylinderGeometry(r0, r1, h, n), k, zet(x, y, z, rx, 0, rz)]), S = (r, k, x, y, z, s = 1) => D.push([new T.SphereGeometry(r, 18, 12), k, zet(x, y, z, 0, 0, 0, s)]);
  B(3.1, .06, .85, '#6a4a30', 0, .78, 0); B(3.16, .3, .02, '#7a2430', 0, .64, .43); B(3.16, .02, .9, '#8a2a38', 0, .82, 0); for (const x of [-1.4, 1.4]) for (const z of [-.32, .32]) B(.07, .76, .07, '#4a3222', x, .38, z);
  const X = [-1.32, -.88, -.44, 0, 1.3, .86, .46], y = .83;
  { const x = X[0]; D.push([new T.BoxGeometry(.26, .26, .025), '#f4f2ea', zet(x, y + .14, 0, -.2)]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) D.push([new T.CircleGeometry(.032, 4), '#2a4a9a', zet(x + a * .1, y + .14 + b * .1, .015 - b * .02, -.2)]); D.push([new T.CircleGeometry(.05, 12, Math.PI, Math.PI), '#2a4a9a', zet(x, y + .13, .017, -.2)], [new T.CircleGeometry(.05, 3), '#4a6ab8', zet(x + .005, y + .175, .009, -.2, 0, .5)], [new T.PlaneGeometry(.17, .01), '#2a4a9a', zet(x, y + .075, .028, -.2)]); }
  { const x = X[1]; B(.27, .17, .24, '#8a5a34', x, y + .085, 0); B(.29, .02, .26, '#9a6a40', x, y + .18, 0); for (const [a, b] of [[0, 0], [-.07, -.06], [.07, -.06], [-.07, .06], [.07, .06]]) C(.017, .017, .006, '#1a100a', x + a, y + .192, b, 0, 0, 10); B(.12, .1, .01, '#20120a', x, y + .08, .121); C(.035, .03, .05, '#c84a1e', x, y + .055, .11); }
  { const x = X[2]; B(.2, .24, .13, '#5a2f1a', x, y + .6, 0); B(.13, .5, .1, '#6a3a22', x, y + .25, 0); B(.26, .03, .16, '#7a4a2a', x, y + .73, 0); D.push([new T.ConeGeometry(.13, .1, 4), '#7a4a2a', zet(x, y + .79, 0, 0, Math.PI / 4)]); C(.08, .08, .01, '#f4ead0', x, y + .61, .068, Math.PI / 2); B(.008, .055, .006, '#16120e', x, y + .635, .077); B(.04, .008, .006, '#16120e', x + .018, y + .61, .077); C(.035, .035, .01, '#d8a840', x, y + .13, .055, Math.PI / 2); B(.008, .28, .005, '#d8a840', x, y + .28, .053); S(.022, '#d8a840', x, y + .86, 0); }
  { const x = X[3]; S(.105, '#3a5a6a', x, y + .1, 0, [1.1, .9, 1.1]); C(.045, .05, .02, '#2f4a58', x, y + .195, 0); S(.018, '#d8b048', x, y + .22, 0); D.push([new T.CylinderGeometry(.014, .024, .13, 8), '#3a5a6a', zet(x + .14, y + .13, 0, 0, 0, -.9)], [new T.TorusGeometry(.075, .01, 6, 16, Math.PI), '#2a2420', zet(x, y + .19, 0)]); for (const [a, b] of [[.3, .4], [-.7, -.5], [1.5, .1]]) D.push([new T.TorusGeometry(.106, .0035, 5, 28), '#f0c850', zet(x, y + .1, 0, a, b, 0, [1.1, .9, 1.1])]); }
  { const x = X[4]; D.push([new T.CylinderGeometry(.13, .12, .07, 22), '#c87840', zet(x, y + .15, .02, 1.25)], [new T.CylinderGeometry(.115, .115, .012, 22), '#e09a58', zet(x, y + .16, .056, 1.25)], [new T.CylinderGeometry(.014, .014, .85, 8), '#4a3020', zet(x + .02, y + .66, -.06, -.12)]); S(.022, '#c87840', x + .02, y + 1.09, -.11); for (let i = 0; i < 8; i++) S(.008, '#3a1c0c', x + Math.sin(i * .785) * .07, y + .16 + Math.cos(i * .785) * .066, .064 - Math.cos(i * .785) * .022); }
  { const x = X[5]; S(.13, '#c8b078', x, y + .22, 0); for (const [a, b, s] of [[.4, .3, [.6, .8, .2]], [-.9, .2, [.45, .9, .2]], [1.5, .4, [.7, .5, .2]]]) S(.1, '#8a6a34', x + Math.sin(a) * .075, y + .22 + b * .06, Math.cos(a) * .075, s.map(v => v * .75)); D.push([new T.TorusGeometry(.15, .008, 6, 28), '#b88a34', zet(x, y + .22, 0, 0, .4)]); C(.012, .012, .09, '#b88a34', x, y + .05, 0); C(.08, .09, .02, '#5a3a20', x, y + .01, 0); }
  { const x = X[6]; B(.13, .035, .085, '#c8ccd0', x, y + .018, .05); B(.133, .012, .088, '#e8ecee', x, y + .04, .05); B(.07, .003, .04, '#9aa2a8', x, y + .0475, .05); for (let i = 0; i < 3; i++) B(.007, .007, .002, '#5a6268', x - .03 + i * .014, y + .018, .0935); }
  B(.62, .42, .45, '#7a5a38', -1.95, .21, .1, .2); B(.64, .03, .47, '#5a3f26', -1.95, .43, .1, .2); return plak(D);
}
export const STUK_PLEK = { tegel: [-1.32, 1], stoof: [-.88, .95], klok: [-.44, 1.3], theepot: [0, .97], beddenpan: [1.3, 1.15], globe: [.86, 1.06], doosje: [.46, .9] };
