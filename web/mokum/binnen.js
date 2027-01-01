/* Mokum bij Nacht — binnen in het Oosterparkhuis: de hal, de trap naar boven en de judozaal van Fuyiama.
   Eigen kleine wereld (x en z in meters vanaf het midden van de hal, de voordeur zit op z = 6). De echte zaal ken ik niet: de indeling is verzonnen. */
import * as T from './three.js';
import { plak, zet } from './model.js';
import { doek, plaat } from './gevel.js';
import { figuur } from './markt.js';

const OP = 3.4, doos = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z), cap = (r, l, s = 10) => new T.CapsuleGeometry(r, l, 3, s), bol = (r, a = 12, b = 8) => new T.SphereGeometry(r, a, b);
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), meng = (a, b, t) => a + (b - a) * t, glad = p => p * p * (3 - 2 * p), in_ = (x, a, b) => x >= a && x <= b;
export const MAT = { x0: -6, x1: 6, z0: -19, z1: -9 };
export const opMat = (x, z) => in_(x, MAT.x0, MAT.x1) && in_(z, MAT.z0, MAT.z1);
/** Hoogte van de vloer waar je mag staan, of null (muur). y = hoe hoog je nu bent. */
export function vloerIn(x, z, y) {
  if (in_(x, 2.15, 3.72) && in_(z, -4.02, 2.02)) { const h = klem((2 - z) / 6, 0, 1) * OP; if (Math.abs(h - y) < .7) return h; }
  if (y > 2.6) {
    if (in_(z, -5.72, -4) && in_(x, -3.72, 3.72) || in_(z, -4, 5.7) && in_(x, -3.72, 1.72) && !(x < -2.2 && in_(z, -.9, 2.9)) || in_(z, -6.45, -5.7) && Math.abs(x) < 1.05) return OP;
    if (in_(z, -19.65, -6.4) && in_(x, -7.6, 7.6) && !(x > 6.75 && z < -7.4)) return OP; return null; }
  if (y < .9 && in_(x, -3.72, 3.72) && in_(z, -5.72, 6.6) && (z < 5.7 || Math.abs(x) < .85) && !(x > 1.75 && z < 2) && !(x < -1.55 && in_(z, -1.7, 1.9))) return 0;
  return null;
}
/** Past de camera hier? */
function ruimVoorCam(x, y, z) {
  if (z < -6.3) return Math.abs(x) < 7.6 && z > -19.7 && in_(y, OP + .3, OP + 4);
  if (z < -5.75) return Math.abs(x) < 1.1 && in_(y, OP + .3, OP + 2.3);
  if (z > 5.75 || Math.abs(x) > 3.75) return false;
  if (x > 1.95 && z > -4) return y < 6.1 && y > klem((2 - z) / 6, 0, 1) * OP + .5;
  return y < 2.95 && y > .3 || y > OP + .3 && y < 6.1;
}
/** Een mens met losse armen en benen. pak = judopak. */
export function mens(stof, o, pak = false, s = 1) {
  const g = new T.Group(), kern = new T.Group(), h = o.huid || '#d9a57e', b = o.broek || '#2a2c36', j = o.jas || '#3a5a7a', M = (d, ouder, x = 0, y = 0, z = 0) => { const m = new T.Mesh(plak(d), stof); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
  g.scale.setScalar(s); g.add(kern); kern.position.y = .95; const lijf = new T.Mesh(figuur({ ...o, los: 1 }), stof); lijf.castShadow = true; lijf.position.y = -.95; kern.add(lijf);
  if (pak) M([[new T.CylinderGeometry(.19, .235, .24, 18, 1, true).scale(1.05, 1, .82), j]], kern, 0, -.09, 0);
  const been = [-1, 1].map(k => { const d = new T.Group(); d.position.set(k * .092, -.13, 0); kern.add(d); M([[cap(pak ? .088 : .075, .27), b, zet(0, -.17, 0)]], d); const kn = new T.Group(); kn.position.y = -.38; d.add(kn); M([[pak ? new T.CylinderGeometry(.08, .092, .3, 12) : cap(.06, .27), b, zet(0, -.16, 0)], [cap(.036, .1), h, zet(0, -.33, 0)]], kn); const blote = M([[bol(.052).scale(.9, .62, 1.9), h, zet(0, -.4, .055)]], kn), schoen = M([[bol(.06).scale(.95, .85, 2), '#1c1a1c', zet(0, -.385, .05)]], kn); schoen.visible = !pak; blote.visible = pak; return { d, kn, blote, schoen }; });
  const arm = [-1, 1].map(k => { const a = new T.Group(); a.position.set(k * .225, .41, 0); a.rotation.z = k * .13; kern.add(a); M([[cap(pak ? .068 : .054, .2), j, zet(0, -.13, 0)]], a); const e = new T.Group(); e.position.y = -.27; a.add(e); M([[cap(pak ? .06 : .046, .15), j, zet(0, -.1, 0)], [bol(.046), h, zet(0, -.25, 0)]], e); return { a, e, k }; });
  return { g, kern, been, arm, fase: Math.random() * 6,
    /** v = loopsnelheid, houd = vastpakken (0..1) */
    beweeg(dt, v, houd = 0) { this.fase += dt * (2.2 + Math.abs(v) * 3.4) * Math.min(1, Math.abs(v) * 3); const u = Math.min(1, Math.abs(v) / 1.6) * .62, f = Math.sin(this.fase), w = [f, -f]; been.forEach((q, i) => { q.d.rotation.x = -w[i] * u; q.kn.rotation.x = Math.max(0, Math.cos(this.fase + i * Math.PI)) * u * 1.3 + .04; }); arm.forEach((q, i) => { q.a.rotation.x = meng(w[i] * u * .7, -1.2, houd); q.a.rotation.z = q.k * meng(.13, .05, houd); q.e.rotation.x = meng(-.25 - u * .4, -.45, houd); }); if (!this.val) kern.position.y = .95 - Math.abs(Math.cos(this.fase)) * u * .03; } };
}
/** De worpen. bij = wat de ander doet als je hem kunt gebruiken. */
export const WORPEN = [
  { naam: 'Ippon-seoi-nage', kort: 'over de schouder', bij: 'duwt', zin: 'duwt!' },
  { naam: 'O-soto-gari', kort: 'been achter been', bij: 'leunt', zin: 'leunt achterover!' },
  { naam: 'De-ashi-barai', kort: 'voetveeg', bij: 'stapt', zin: 'stapt opzij!' },
  { naam: 'Tomoe-nage', kort: 'over je heen', bij: 'buigt', zin: 'hangt voorover!' },
  { naam: 'O-goshi', kort: 'over de heup', bij: 'komt', zin: 'komt dichtbij!' },
  { naam: 'O-uchi-gari', kort: 'been binnendoor', bij: 'trekt', zin: 'trekt aan je!' }
];
/** Je begint met een witte band. Win twee keer van wie er bij jouw band hoort, dan krijg je de volgende. Bij elke band komt er een worp bij. */
export const BANDEN = [['witte', '#eeeade'], ['gele', '#e8c83a'], ['oranje', '#e07a2a'], ['groene', '#3a7a3a'], ['blauwe', '#2a4a9a'], ['bruine', '#6a3f22'], ['zwarte', '#16161a']];
export const TEGEN = [
  { naam: 'Noor', band: 1, haar: '#7a3a1c', lang: 1 }, { naam: 'Milan', band: 2, haar: '#1c1612', huid: '#a8744c' }, { naam: 'Fay', band: 3, haar: '#2a1c14', knot: 1, huid: '#8a5a3c' }, { naam: 'Joost', band: 4, haar: '#d0b070' },
  { naam: 'Daan', band: 5, haar: '#c89a4a' }, { naam: 'Vera', band: 6, haar: '#4a3424', knot: 1 }, { naam: 'Vera', band: 6, haar: '#4a3424', knot: 1 }
];
export const worpenBij = band => Math.min(WORPEN.length, 2 + band);
const armen = (m, a, e, z = .1) => { for (const w of m.arm) { w.a.rotation.x = a; w.a.rotation.z = w.k * z; w.e.rotation.x = e; } }, benen = (m, d, k) => { for (const b of m.been) { b.d.rotation.x = d; b.kn.rotation.x = k; } };
/** Een worp, p van 0 tot 1. (x, z) = waar de werper staat, (vx, vz) wijst van de ander naar de werper. */
function worp(soort, tori, uke, p, vx, vz, x, z, y) {
  const heup = soort === 4, binnendoor = soort === 5; if (heup) soort = 0; if (binnendoor) soort = 1;   // de heupworp lijkt op de schouderworp, maar lager en rechterop; binnendoor pak je het andere been
  const kijk = Math.atan2(vx, vz), q = klem((p - .22) / .78, 0, 1), a = glad(q), s1 = Math.sin(q * Math.PI), zet1 = (m, s, h, o = 0) => { m.g.position.set(x + vx * s - vz * o, y, z + vz * s + vx * o); m.g.rotation.y = h; m.val = 1; };
  if (soort === 0) {   // indraaien, over de rug, op zijn rug ervoor
    const in1 = glad(klem(p / .3, 0, 1)) * (1 - glad(klem((p - .72) / .28, 0, 1))); zet1(tori, 0, kijk + Math.PI + in1 * Math.PI); tori.kern.rotation.x = in1 * Math.sin(klem(p, 0, 1) * Math.PI) * (heup ? .6 : .95); tori.kern.position.y = .95 - in1 * (heup ? .22 : .14); if (heup) tori.arm[0].a.rotation.x = -.5; benen(tori, -in1 * .5 - tori.kern.rotation.x, in1 * .5); armen(tori, -1.3 - in1 * .4, -.5);
    zet1(uke, meng(-.62, 1.15, a), kijk); uke.kern.rotation.x = a * Math.PI * 1.5; uke.kern.position.y = meng(.95, .17, a) + s1 * .55; benen(uke, -s1 * .7 - a * .25, a * .55); armen(uke, -1.1 + a * .5, -.2, .1 + a * .8);
  } else if (soort === 1) {   // langs hem heen stappen en zijn been wegmaaien: hij valt recht achterover
    const st = glad(klem(p / .3, 0, 1)), m = glad(klem((p - .2) / .35, 0, 1)), terug = 1 - glad(klem((p - .75) / .25, 0, 1)); zet1(tori, -.3 * st, kijk + Math.PI, .16 * st); tori.kern.rotation.x = .5 * m * terug; tori.kern.position.y = .95 - .05 * m * terug; benen(tori, -tori.kern.rotation.x, .1); { const b = tori.been[binnendoor ? 1 : 0]; b.d.rotation.x = meng((binnendoor ? -.7 : -1.1) * st, binnendoor ? .7 : 1.15, m) * terug - tori.kern.rotation.x * terug; b.d.rotation.z = binnendoor ? -.35 * m * terug : 0; b.kn.rotation.x = .25; } armen(tori, -1.25, -.4);
    zet1(uke, meng(-.62, -1.45, a), kijk); uke.kern.rotation.x = -a * Math.PI / 2; uke.kern.position.y = meng(.95, .17, a * a); benen(uke, -s1 * .9 - a * .2, a * .4); armen(uke, -1.1 + a * .4, -.2, .1 + a * .9);
  } else if (soort === 2) {   // net als hij stapt zijn voet meenemen: hij valt opzij
    const m = Math.sin(klem(p / .7, 0, 1) * Math.PI); zet1(tori, 0, kijk + Math.PI); tori.kern.rotation.z = -.14 * m; tori.kern.position.y = .95; benen(tori, 0, .06); tori.been[1].d.rotation.z = .75 * m; tori.been[1].d.rotation.x = -.5 * m; armen(tori, -1.15 + m * .3, -.5, .1 + m * .3);
    zet1(uke, -.62 - a * .1, kijk, -a * .75); uke.kern.rotation.z = -a * Math.PI / 2; uke.kern.position.y = meng(.95, .2, a * a) + s1 * .12; benen(uke, -s1 * .5, a * .5); for (const b of uke.been) b.d.rotation.z = -s1 * .7; armen(uke, -1.1 + a * .6, -.3, .1 + a * .7);
  } else {   // zelf achterover, voet in zijn buik, en hij vliegt over je heen
    const op = 1 - glad(klem((p - .97) / .03, 0, 1)) * 0, l = glad(klem(p / .4, 0, 1)) * op; zet1(tori, .28 * l, kijk + Math.PI); tori.kern.rotation.x = -l * Math.PI / 2; tori.kern.position.y = meng(.95, .17, l); benen(tori, -l * .5, l * .9); tori.been[1].d.rotation.x = -l * 1.75 + a * .9 * l; tori.been[1].kn.rotation.x = .5 * (1 - q) * l; armen(tori, -1.5 - a * 1.1, -.2);
    zet1(uke, meng(-.62, 2.15, a), kijk); uke.kern.rotation.x = a * Math.PI * 1.5; uke.kern.position.y = meng(.95, .17, a) + s1 * .85; benen(uke, -s1 * .5 - a * .25, a * .55); armen(uke, -1.3 + a * .6, -.2, .1 + a * .8);
  }
}
const staan = m => { m.val = 0; m.kern.rotation.set(0, 0, 0); m.kern.position.y = .95; for (const b of m.been) b.d.rotation.z = 0; };

// ------------------------------------------------------------------ de ruimte zelf
function tegelplaat() {   // 12 × 10 m tatami, matten van 1 × 2 m
  const s = 100, [c, x] = doek(12 * s, 10 * s); for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) { const a = (i * 2 + (j % 2) - (j % 2 ? 2 : 0)) * s, rand = j < 2 || j > 7; for (const o of j % 2 && i === 5 ? [a, a + 2 * s] : [a]) { x.fillStyle = rand ? '#8c3b36' : '#4d7560'; x.fillRect(o, j * s, 2 * s, s); } }
  x.fillStyle = '#8c3b36'; x.fillRect(0, 0, 2 * s, 10 * s); x.fillRect(10 * s, 0, 2 * s, 10 * s);
  for (let i = 0; i < 26000; i++) { x.fillStyle = i & 1 ? '#0000000d' : '#ffffff0b'; x.fillRect(Math.random() * c.width, Math.random() * c.height, 7, 2); } x.strokeStyle = '#00000055'; x.lineWidth = 2; for (let j = 0; j <= 10; j++) { x.beginPath(); x.moveTo(0, j * s); x.lineTo(c.width, j * s); x.stroke(); for (let i = -1; i < 7; i++) { x.beginPath(); const a = (i * 2 + j % 2) * s; x.moveTo(a, j * s); x.lineTo(a, (j + 1) * s); x.stroke(); } } return plaat(c);
}
function houtplaat(k = [150, 104, 62], w = 1024, h = 1024) { const [c, x] = doek(w, h), b = 64; for (let i = 0; i < w / b; i++) { let y = -Math.random() * 400; while (y < h) { const l = 260 + Math.random() * 300, v = .86 + Math.random() * .24; x.fillStyle = `rgb(${k.map(q => q * v | 0)})`; x.fillRect(i * b, y, b, l); x.fillStyle = '#00000050'; x.fillRect(i * b, y, b, 2); y += l; } x.fillRect(i * b, 0, 2, h); } for (let i = 0; i < 2500; i++) { x.fillStyle = '#0000000c'; x.fillRect(Math.random() * w, Math.random() * h, 2, 40 + Math.random() * 90); } const t = plaat(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
function raamplaat() { const [c, x] = doek(1024, 512); return { c, x, t: plaat(c), teken(s) { const g = x.createLinearGradient(0, 0, 0, 512), k = s === 'zon' ? ['#5a4a86', '#f0835a', '#ffd08a'] : s === 'nacht' ? ['#0a0c22', '#1c1b40', '#4a2c5a'] : ['#161b2a', '#29324a', '#46465c']; k.forEach((q, i) => g.addColorStop(i / 2, q)); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9; i++) { const X = i * 118 - 10, h = 190 + (i * 53 % 70); x.fillStyle = i % 2 ? '#2a1a20' : '#33211f'; x.fillRect(X, 512 - h, 116, h); x.fillRect(X + 34, 512 - h - 22, 48, 24); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { x.fillStyle = (i * 7 + r * 3 + q * 5) % 3 ? '#120e18' : '#ffcf7a'; x.fillRect(X + 13 + q * 34, 512 - h + 20 + r * 58, 22, 36); } } if (s === 'regen') { x.strokeStyle = '#c8d6f044'; for (let i = 0; i < 260; i++) { const a = Math.random() * 1024, b = Math.random() * 512; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 4, b + 26); x.stroke(); } } this.t.needsUpdate = true; } }; }
const bord = (w, h, f) => { const [c, x] = doek(w, h); f(x, w, h); return plaat(c); };
const LET = '"Bricolage Grotesque", Arial, sans-serif';

export function bouwZaal(geluid, roep, praat, stand = {}) {
  let band = klem(stand.band | 0, 0, BANDEN.length - 1), winst = klem(stand.winst | 0, 0, 1);
  const sc = new T.Scene(); sc.background = new T.Color('#15101a'); const st = new T.MeshLambertMaterial({ vertexColors: true }), D = [], plat = (w, h, map, x, y, z, ry = 0, rx = 0, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new (o.licht ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map, ...(o.m || {}) })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = !o.licht; sc.add(m); return m; };
  const W = '#e6dcc8', L = '#7d8f86', H = '#8a6238', H2 = '#5c3d22', K = '#2b2a2e';
  // vloeren
  const hout = houtplaat(), steen = bord(512, 512, x => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#b9ad98' : '#6d5f58'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#00000033'; for (let i = 0; i < 9; i++) { x.strokeRect(i * 64, 0, .5, 512); x.strokeRect(0, i * 64, 512, .5); } }); steen.wrapS = steen.wrapT = T.RepeatWrapping; steen.repeat.set(3.75, 6);
  plat(7.5, 12, steen, 0, 0, 0, 0, -Math.PI / 2); const h1 = hout.clone(); h1.repeat.set(4, 3.5); plat(15.4, 13.6, h1, 0, OP, -13, 0, -Math.PI / 2); const h2 = hout.clone(); h2.repeat.set(1.5, 2.6); plat(5.65, 9.8, h2, -.95, OP, .9, 0, -Math.PI / 2); const h3 = hout.clone(); h3.repeat.set(2, .5); plat(7.6, 2.3, h3, 0, OP, -5.1, 0, -Math.PI / 2);
  const tat = plat(12, 10, tegelplaat(), 0, OP + .045, -14, 0, -Math.PI / 2); void tat; D.push([doos(12.1, .04, 10.1, 0, OP + .02, -14), '#6a2a26']);
  // verdiepingsvloer, muren hal (onder lambrisering), trapgat
  D.push([doos(5.7, .28, 9.85, -.95, OP - .15, .92), '#efe8da'], [doos(7.6, .28, 1.9, 0, OP - .15, -4.95), '#efe8da']);
  for (const [w, d, x, z, h] of [[.2, 12.2, -3.85, 0, 6.4], [.2, 12.2, 3.85, 0, 6.4]]) D.push([doos(w, h, d, x, h / 2, z), W], [doos(w + .04, 1.15, d - .1, x, .575, z), L], [doos(w + .08, .06, d - .1, x, 1.17, z), H2]);
  D.push([doos(2.9, 3.3, .2, -2.4, 1.65, 6), W], [doos(2.9, 3.3, .2, 2.4, 1.65, 6), W], [doos(2, .8, .2, 0, 2.9, 6), W], [doos(7.6, 3.2, .2, 0, 4.8, 6), W], [doos(7.6, 3.4, .2, 0, 1.7, -5.95), W], [doos(7.6, 1.15, .24, 0, .575, -5.95), L]);   // voor en achter
  D.push([doos(6.7, 4.4, .2, -4.55, OP + 2.2, -6.1), W], [doos(6.7, 4.4, .2, 4.55, OP + 2.2, -6.1), W], [doos(2.5, 1.9, .2, 0, OP + 3.45, -6.1), W]); for (const s of [-1, 1]) D.push([doos(.1, 2.5, .3, s * 1.2, OP + 1.25, -6.1), H2]); D.push([doos(2.5, .1, .3, 0, OP + 2.5, -6.1), H2], [doos(2.5, .06, .5, 0, OP - .02, -6.2), H2]);
  D.push([doos(7.7, .12, 12.2, 0, 6.35, 0), '#e8e0d0']); for (const x of [-1.2, 1.2]) D.push([doos(.14, 2.3, .26, x * .84, 1.15, 5.98), H2]);
  // judozaal: muren, plafond met balken
  D.push([doos(15.6, 4.4, .2, 0, OP + 2.2, -19.95), '#e9e2d2'], [doos(.2, 4.4, 13.9, 7.85, OP + 2.2, -13), '#e9e2d2'], [doos(15.6, .1, 13.9, 0, OP + 4.35, -13), '#d8d0c0']); for (let i = 0; i < 6; i++) D.push([doos(15.6, .3, .2, 0, OP + 4.15, -7.6 - i * 2.3), H]);
  D.push([doos(.2, 1, 13.9, -7.85, OP + .5, -13), '#e9e2d2'], [doos(.2, .5, 13.9, -7.85, OP + 4.1, -13), '#e9e2d2']); for (let i = 0; i <= 5; i++) D.push([doos(.24, 3, .5, -7.85, OP + 2.4, -6.35 - i * 2.66), '#e9e2d2']);
  for (const [w, z, x] of [[13.7, -13, -7.72], [13.7, -13, 7.72]]) D.push([doos(.04, .16, w, x, OP + .08, z), H2]); D.push([doos(15.4, .16, .04, 0, OP + .08, -19.83), H2]);
  for (let i = 0; i < 5; i++) { const z = -7.68 - i * 2.66; for (const o of [-.72, 0, .72]) D.push([doos(.08, 2.9, .06, -7.8, OP + 2.4, z + o * 1.4), '#f6f2e8']); for (const y of [1, 2.4, 3.84]) D.push([doos(.1, .08, 2.2, -7.8, OP + y, z), '#f6f2e8']); D.push([doos(.3, .06, 2.24, -7.68, OP + .98, z), '#f6f2e8'], [doos(.12, .5, 1.9, -7.66, OP + .42, z), '#d4ccbc']); for (let k = 0; k < 9; k++) D.push([doos(.14, .52, .05, -7.65, OP + .42, z - .85 + k * .21), '#c4bcac']); }
  // wandrekken en banken langs de rechtermuur
  for (let i = 0; i < 4; i++) { const z = -9.2 - i * 2.7; for (const o of [-.5, .5]) D.push([doos(.12, 2.6, .05, 7.62, OP + 1.4, z + o), H]); for (let k = 0; k < 13; k++) D.push([new T.CylinderGeometry(.018, .018, 1, 6).rotateX(Math.PI / 2).translate(7.58, OP + .3 + k * .19, z), '#b98a52']); }
  for (let i = 0; i < 3; i++) { const z = -9.8 - i * 3.3; D.push([doos(.34, .05, 2.6, 7.2, OP + .4, z), '#b98a52']); for (const o of [-1.1, 1.1]) D.push([doos(.3, .38, .06, 7.2, OP + .19, z + o), H]); D.push([doos(.3, .16, .42, 7.2, OP + .5, z + .5), ['#2a4a7a', '#8a2a3a', '#3a3a40'][i]], [doos(.05, .12, .26, 7.2, OP + .63, z + .5), '#1a1a1e']); }
  // trap met leuning, balie, prikbord, kapstok, bank en plant
  for (let i = 0; i < 20; i++) { const y = (i + 1) * OP / 20, z = 2 - (i + .5) * .3; D.push([doos(1.72, .05, .33, 2.92, y - .025, z), H], [doos(1.68, y, .3, 2.92, y / 2 - .03, z), '#d8cfbd']); if (i % 2) D.push([doos(.03, .95, .03, 2.1, y + .47, z), K]); }
  D.push([new T.BoxGeometry(.06, .06, 6.95).applyMatrix4(zet(2.1, OP / 2 + 1.02, -1, Math.atan2(OP, 6))), H2]); for (let i = 0; i < 14; i++) D.push([doos(.03, 1, .03, 1.88, OP + .5, -3.9 + i * .74), K]); D.push([doos(.07, .06, 9.7, 1.88, OP + 1.02, .9), H2]);
  D.push([doos(1.1, 1.05, 3, -2.6, .525, .1), H], [doos(1.3, .06, 3.2, -2.55, 1.08, .1), H2], [doos(.05, .3, .45, -2.5, 1.3, .7), K], [doos(.26, .03, .3, -2.4, 1.12, .7), K], [doos(.3, .12, .22, -2.4, 1.17, -.8), '#c23a4a']);
  D.push([doos(.3, .06, 2, -3.45, .45, 4), H], [doos(.26, .42, .06, -3.45, .21, 3.2), H2], [doos(.26, .42, .06, -3.45, .21, 4.8), H2], [new T.CylinderGeometry(.24, .18, .42, 14).translate(3.2, .21, 5.2), '#b5643a']); for (let i = 0; i < 9; i++) D.push([bol(.3, 8, 6).scale(.3, 1.5, .12), i % 2 ? '#3f7a44' : '#2f6238', zet(3.2 + Math.sin(i * .7) * .16, .85, 5.2 + Math.cos(i * .7) * .16, Math.cos(i * .7) * .5, 0, -Math.sin(i * .7) * .5)]);
  D.push([doos(1.3, .74, 2.6, -3, OP + .37, 1), H], [doos(1.4, .05, 2.7, -3, OP + .76, 1), H2]); for (const z of [.2, 1, 1.8]) D.push([new T.CylinderGeometry(.045, .036, .1, 10).translate(-2.7, OP + .84, z), '#f4efe4']); D.push([new T.CylinderGeometry(.13, .15, .34, 14).translate(-3.2, OP + .95, 1.5), '#b8bcc2']);
  D.push([doos(.06, .1, 3, 3.7, 1.75, 4), H2]); [['#7a2a34', 3], ['#2a4a6a', 3.6], ['#c8a03a', 4.2], ['#3a4a3a', 4.8]].forEach(([k, z]) => D.push([cap(.13, .5, 10).scale(.7, 1, 1.1), k, zet(3.6, 1.4, z)]));
  // schoenen naast de mat
  [[-3.4, '#1c1a1c'], [-2.9, '#e8e4da'], [-2.4, '#7a4a2a'], [-1.9, '#2a4a8a'], [1.6, '#8a2a3a'], [2.1, '#1c1a1c'], [2.6, '#d8d2c4']].forEach(([x, k]) => { for (const o of [-.08, .08]) D.push([bol(.055, 8, 6).scale(.9, .9, 2.1), k, zet(x + o, OP + .05, -8.62, 0, .1)]); });
  const huis = new T.Mesh(plak(D), st); huis.receiveShadow = true; sc.add(huis);
  // opschriften en platen
  plat(8.4, 2.1, bord(1680, 420, (x, w, h) => { x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8372e'; x.beginPath(); x.arc(250, 190, 132, 0, 7); x.fill(); x.fillStyle = '#5b6f94'; x.beginPath(); x.moveTo(20, 400); x.quadraticCurveTo(190, 300, 262, 150); x.lineTo(330, 150); x.quadraticCurveTo(400, 300, 580, 400); x.fill(); x.fillStyle = '#fbf8f0'; x.beginPath(); x.moveTo(262, 150); x.lineTo(330, 150); x.lineTo(372, 232); x.lineTo(338, 214); x.lineTo(312, 246); x.lineTo(286, 212); x.lineTo(250, 240); x.lineTo(218, 228); x.fill(); x.fillStyle = '#1d1a20'; x.font = `800 150px ${LET}`; x.textBaseline = 'middle'; x.fillText('FUYIAMA', 640, 160); x.font = `600 66px ${LET}`; x.fillText('judo in het Oosterparkhuis', 646, 288); }), 0, OP + 2.75, -19.83);
  plat(.7, 1.9, bord(210, 570, (x, w, h) => { x.fillStyle = '#f5efdf'; x.fillRect(0, 0, w, h); x.fillStyle = '#17141a'; x.font = '170px "Noto Serif CJK JP", "Hiragino Mincho ProN", "Yu Mincho", serif'; x.textAlign = 'center'; x.fillText('柔', w / 2, 230); x.fillText('道', w / 2, 440); x.fillStyle = '#b8302a'; x.fillRect(148, 490, 34, 34); }), 6.1, OP + 2.5, -19.82);
  const pr = bord(900, 600, (x, w, h) => { x.fillStyle = '#b98a58'; x.fillRect(0, 0, w, h); [['Judo: 1e verdieping', '#fff', 30, 30, 390, 120], ['Vrijwilligers gezocht!', '#ffe89a', 450, 40, 400, 110], ['Taalcafé, woensdag', '#bfe0ff', 40, 190, 340, 130], ['Soep op donderdag', '#ffd0c4', 420, 190, 420, 130], ['Fiets kwijt? Bel Henk', '#fff', 60, 360, 360, 90], ['Schaken: vol. Of niet?', '#d6f0c4', 470, 370, 370, 120], ['Wie heeft mijn thermosfles?', '#fff', 70, 480, 420, 90]].forEach(([t, k, X, Y, a, b]) => { x.fillStyle = k; x.fillRect(X, Y, a, b); x.fillStyle = '#c23a3a'; x.beginPath(); x.arc(X + a / 2, Y + 10, 7, 0, 7); x.fill(); x.fillStyle = '#231c28'; x.font = `600 ${a > 380 ? 32 : 28}px ${LET}`; x.fillText(t, X + 16, Y + b / 2 + 16, a - 30); }); }); plat(2.4, 1.6, pr, -3.73, 1.95, 3.6, Math.PI / 2);
  plat(1.9, .56, bord(570, 168, (x, w, h) => { x.fillStyle = '#16161a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `800 74px ${LET}`; x.fillText('JUDO', 30, 108); x.font = `600 46px ${LET}`; x.fillText('naar boven', 246, 104, 230); x.lineWidth = 10; x.strokeStyle = '#ffd23f'; x.beginPath(); x.moveTo(520, 130); x.lineTo(520, 44); x.moveTo(494, 72); x.lineTo(520, 42); x.lineTo(546, 72); x.stroke(); }), .75, 2.2, -5.83);
  const deur = bord(256, 320, (x, w, h) => { x.fillStyle = '#5c3d22'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a4a6a'); g.addColorStop(1, '#d08a5a'); x.fillStyle = g; for (const X of [18, 138]) { x.fillRect(X, 20, 100, 170); } x.fillStyle = '#4a2f1a'; for (const X of [18, 138]) x.fillRect(X, 214, 100, 84); x.fillStyle = '#e0b84a'; x.fillRect(116, 176, 8, 40); x.fillRect(132, 176, 8, 40); }); plat(1.9, 2.3, deur, 0, 1.15, 5.9, Math.PI);
  const ramen = raamplaat(); for (let i = 0; i < 5; i++) { const t = ramen.t.clone(); t.repeat.set(.2, 1); t.offset.set((4 - i) * .2, 0); (ramen.k ||= []).push(t); plat(2.2, 2.9, t, -7.9, OP + 2.4, -7.68 - i * 2.66, Math.PI / 2, 0, { licht: 1 }); }
  { const t = ramen.t.clone(); t.repeat.set(.4, .8); t.offset.set(.1, .1); ramen.k.push(t); plat(2.6, 1.7, t, -1.4, OP + 1.75, 5.88, Math.PI, 0, { licht: 1 }); }
  // lampen
  const buis = new T.MeshBasicMaterial({ color: 0xfff2dc }), lampen = []; for (const z of [-9.9, -14.5, -18]) for (const x of [-3.6, 3.6]) lampen.push(doos(2.6, .07, .22, x, OP + 3.95, z)); for (const z of [-3.6, 0, 3.8]) lampen.push(new T.CylinderGeometry(.24, .24, .07, 18).toNonIndexed().translate(-.4, 3.02, z), doos(.5, .06, .5, -.6, 6.24, z)); for (const g of lampen) sc.add(new T.Mesh(g, buis));
  const hemel = new T.HemisphereLight(0xfff0dc, 0x9a7458, 1.55), zon = new T.DirectionalLight(0xfff0d8, 1.7), avond = new T.DirectionalLight(0xff9a5a, .9), hal = new T.PointLight(0xffe0b0, 7, 13, 1.4); sc.add(hemel, zon, zon.target, avond, avond.target, hal); hal.position.set(-.4, 2.5, 1.5); avond.position.set(-10, OP + 4, -12); avond.target.position.set(2, OP, -14); zon.castShadow = true; Object.assign(zon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 14 }); zon.shadow.mapSize.set(1024, 1024); zon.shadow.normalBias = .03;

  // ---------------------------------------------------------------- mensen
  const wit = (o = {}) => ({ jas: '#eeeade', broek: '#eeeade', band: '#16161a', ...o }), blauw = (o = {}) => ({ jas: '#2a55a8', broek: '#2a55a8', band: '#16161a', ...o }), M = (o, x, z, yaw, pak = true, s = 1, y = OP + .045) => { const m = mens(st, o, pak, s); m.g.position.set(x, y, z); m.g.rotation.y = yaw; sc.add(m.g); return m; };
  const ed = M(wit({ haar: '#6a5a4c' }), -1.5, -10.1, .25), daan = M(blauw({ haar: '#c89a4a', band: '#6a3f22' }), 1.5, -10.4, -.3), straatkleren = M({ jas: '#d8375f', broek: '#2a2c3a', haar: '#3a2a20' }, 0, 5, Math.PI, false, 1, 0), maakPak = () => M(wit({ haar: '#3a2a20', band: BANDEN[band][1] }), 0, 5, Math.PI); let judopak = maakPak(), jij = straatkleren, tegen = daan; const anderen = new Map();
  const zetTegen = i => { const t = TEGEN[i]; let m = t.naam === 'Daan' ? daan : anderen.get(t.naam); if (!m) { m = M(blauw({ ...t, band: BANDEN[t.band][1] }), 1.5, -10.4, -.3); anderen.set(t.naam, m); } if (m !== tegen) { tegen.g.visible = false; m.g.visible = true; m.g.position.set(1.5, OP + .045, -10.4); tegen = m; } }, naamT = () => TEGEN[band].naam;
  const nieuweBand = () => { band++; winst = 0; const was = judopak, aan = jij === was; judopak = maakPak(); judopak.g.visible = aan; judopak.g.position.copy(was.g.position); judopak.g.rotation.copy(was.g.rotation); sc.remove(was.g); if (aan) jij = judopak; };
  const paren = [[wit({ haar: '#2a1c14', huid: '#8a5a3c' }), blauw({ haar: '#1a1614' }), -3.6, -15.6], [wit({ haar: '#7a3a1c', lang: 1, band: '#2a4a9a' }), wit({ haar: '#1c1612', huid: '#a8744c', band: '#3a7a3a' }), 3.5, -16.2], [blauw({ haar: '#d0b070', knot: 1 }), wit({ haar: '#4a3424' }), 3.9, -12.6]].map(([a, b, x, z], i) => ({ a: M(a, x, z, 0), b: M(b, x, z, 0), x, z, h: i * 2, t: 2 + i * 1.7, st: 'pak' }));
  const zit = [[-5.4, .92], [-4.6, .78], [5.3, .8]].map(([x, s], i) => { const m = M(wit({ haar: ['#2a1c14', '#c89a4a', '#8a3a1c'][i], band: ['#e8c83a', '#e8e4da', '#e07a2a'][i], huid: i ? undefined : '#6a4430' }), x, -9.7 - i * .1, Math.PI, true, s); m.val = 1; m.kern.position.y = .3; for (const b of m.been) { b.d.rotation.set(-1.45, 0, b.d.position.x > 0 ? .7 : -.7); b.kn.rotation.x = 2.1; } for (const a of m.arm) { a.a.rotation.x = -.6; a.e.rotation.x = -.7; } return m; }); void zit;
  const balie = M({ jas: '#6a4a7a', broek: '#2a2c36', haar: '#c8c4bc', bril: 1, lang: 1 }, -3.35, .1, Math.PI / 2, false, 1, 0);

  const p = { x: 0, y: 0, z: 2.6, yaw: Math.PI, v: 0, cam: Math.PI, los: 1 }; let duel = null, gegroet = false, schoen = true, gewonnen = 0, vorigeVoet = 0;
  const trekAan = pak => { schoen = !pak; const n = pak ? judopak : straatkleren; n.fase = jij.fase; n.g.position.copy(jij.g.position); n.g.rotation.copy(jij.g.rotation); jij.g.visible = false; jij = n; jij.g.visible = true; };
  const pakVast = (a, b, x, z, h, af = .62) => { a.g.position.set(x - Math.sin(h) * af / 2, OP + .045, z - Math.cos(h) * af / 2); a.g.rotation.y = h; b.g.position.set(x + Math.sin(h) * af / 2, OP + .045, z + Math.cos(h) * af / 2); b.g.rotation.y = h + Math.PI; };
  const ver = (x, z) => Math.hypot(x - p.x, z - p.z);
  /** Een worp laten zien tussen w (werpt) en g (valt); klaar() na het opstaan. */
  function gooi(soort, w, g, x, z, h) { const vx = Math.sin(h), vz = Math.cos(h); return { soort, w, g, x: x + vx * .31, z: z + vz * .31, vx, vz, t: 0 }; }
  function stapWorp(q, dt, hard) {
    const D1 = q.soort === 3 ? 1.05 : .85, oud = q.t; q.t += dt; const a = q.t / D1, doe = p => worp(q.soort, q.w, q.g, p, q.vx, q.vz, q.x, q.z, OP + .045); if (a < 1) { doe(a); return false; } if (oud / D1 < 1) { doe(1); if (q.soort !== 3) staan(q.w); q.van = [q.g, ...(q.soort === 3 ? [q.w] : [])].map(m => [m, m.kern.rotation.x, m.kern.rotation.z]); if (hard > 0) geluid.bons(hard); }
    const o = klem((q.t - D1 - .9) / .7, 0, 1), g1 = glad(o), sb = Math.sin(o * Math.PI); for (const [m, rx, rz] of q.van) { const k = m.kern; k.rotation.x = rx + g1 * ((rx > 3 ? Math.PI * 2 : 0) - rx); k.rotation.z = rz * (1 - g1); k.position.y = meng(.17, .95, g1); for (const b of m.been) { b.d.rotation.x = -(1 - o) * .3 - sb * .9; b.d.rotation.z = 0; b.kn.rotation.x = sb * 1.4; } } if (o < 1) return false; for (const [m] of q.van) staan(m); return true;
  }
  const api = {
    sc, ed: { position: ed.g.position, rotation: ed.g.rotation, scale: ed.kern.scale, visible: true }, daan: { position: daan.g.position, rotation: daan.g.rotation, scale: daan.kern.scale, visible: true }, p, get duel() { return duel; }, get gewonnen() { return gewonnen; }, vlak: vloerIn,
    binnen(s) { Object.assign(p, { x: 0, y: 0, z: 2.6, yaw: Math.PI, v: 0, cam: Math.PI, los: 1 }); duel = null; trekAan(false); staan(jij); zetTegen(4); staan(daan); daan.g.position.set(1.5, OP + .045, -10.4); this.sfeer(s); },
    get stand() { return { band, winst }; }, get tegen() { return naamT(); }, get worpen() { return duel && !duel.oefenen ? worpenBij(band) : WORPEN.length; }, zetBand(n) { band = n - 1; nieuweBand(); },
    sfeer(s) { ramen.teken(s); for (const t of ramen.k) t.needsUpdate = true; avond.intensity = s === 'zon' ? 1 : 0; },
    bijEd: () => p.y > 2.6 && Math.hypot(ed.g.position.x - p.x, ed.g.position.z - p.z) < 2.3, bijDeur: () => p.y < 1 && p.z > 4.2 && Math.abs(p.x) < 1.6, bijDaan: () => !duel && p.y > 2.6 && Math.hypot(daan.g.position.x - p.x, daan.g.position.z - p.z) < 2.1,
    /** oefenen = Daan werkt mee en je kiest gewoon een worp; anders een partijtje. */
    begin(oefenen = true) { zetTegen(oefenen ? 4 : band); const x = 0, z = -13.2; if (duel && duel.st !== 'pak') return; duel = { st: 'pak', t: 0, x: duel ? duel.x : x, z: duel ? duel.z : z, h: duel ? duel.h : 1.2, oefenen, jij: 0, daan: 0, cue: -1, ct: 1.2, venster: 1.7, lean: 0 }; p.v = 0; if (jij !== judopak) trekAan(true); staan(jij); staan(tegen); if (!oefenen) praat(naamT(), band >= BANDEN.length - 1 ? 'Zwarte band tegen zwarte band. Leuk!' : winst ? 'Nog één keer winnen, dan is die band van jou.' : `Van mij win je niet zomaar. Ik ga voor ${band ? 'mijn' : 'een'} mooie ippon.`, 3.5); roep(oefenen ? 'Kies een worp' : 'Hajime!', 1); },
    stop() { if (duel && (duel.st === 'pak' || duel.st === 'grond')) { duel.klaar = true; } },
    /** Worp nummer i. In een partijtje telt of hij past bij wat Daan doet, en of je er snel bij bent. */
    kies(i) {
      const d = duel; if (d && d.st === 'grond') { this.duw(i % 2); return; } if (!d || d.st !== 'pak' || d.toon || !WORPEN[i] || i >= this.worpen || d.t < .35) return; if (d.oefenen) { d.punt = ''; this.gooi(i, true); roep(WORPEN[i].naam, 1.2); return; }
      if (d.cue === i) { const ippon = d.ct > d.venster * .45; d.jij += ippon ? 2 : 1; d.punt = ippon ? 'Ippon!' : d.jij >= 2 ? 'Waza-ari, samen ippon!' : 'Waza-ari!'; roep(WORPEN[i].naam + '!', 1.1); this.gooi(i, true); }
      else { d.daan += 1; d.punt = d.cue < 0 ? 'Te vroeg. Wacht tot ' + naamT() + ' beweegt.' : `Dat past niet: ${WORPEN[d.cue].naam} was beter.`; roep(d.cue < 0 ? 'Te vroeg!' : 'Verkeerde worp!', 1.1); this.gooi(Math.floor(Math.random() * 3), false); }
    },
    /** In de houdgreep: om en om links (0) en rechts (1). */
    duw(zij) { const d = duel; if (!d || d.st !== 'grond' || d.zij === zij && d.eerste) return; d.eerste = 1; d.zij = zij; d.duw = 1; d.m = klem(d.m + .075, 0, 1); },
    gooi(i, goed) { const d = duel, [w, g] = goed ? [jij, tegen] : [tegen, jij]; d.st = 'worp'; d.goed = goed; d.cue = -1; staan(jij); staan(tegen); d.q = gooi(i, w, g, d.x, d.z, goed ? d.h + Math.PI : d.h); },
    /** Voor het verhaal: Daan gooit je, terwijl Ed praat. */
    laatZien() { if (duel) return; trekAan(true); zetTegen(4); duel = { st: 'pak', t: 0, x: 0, z: -12.4, h: .6, toon: 1, jij: 0, daan: 0, cue: -1 }; this.gooi(0, false); },
    stap(dt, t, inv, praten) {
      // lopen
      if (!duel && !praten) {
        const l = Math.hypot(inv.x, inv.y), snel = Math.min(1, l) * 3.4; if (l > .12) { const wil = p.cam + Math.atan2(-inv.x, inv.y), d = Math.atan2(Math.sin(wil - p.yaw), Math.cos(wil - p.yaw)); p.yaw += d * (1 - Math.exp(-dt * 10)); p.v = meng(p.v, snel * (Math.abs(d) > 1.6 ? .3 : 1), 1 - Math.exp(-dt * 9)); const a = Math.atan2(Math.sin(p.yaw - p.cam), Math.cos(p.yaw - p.cam)); if (Math.abs(a) < 2.3) p.cam += a * (1 - Math.exp(-dt * 1.9)); } else p.v = meng(p.v, 0, 1 - Math.exp(-dt * 12));
        const nx = p.x + Math.sin(p.yaw) * p.v * dt, nz = p.z + Math.cos(p.yaw) * p.v * dt; let h = vloerIn(nx, nz, p.y); if (h != null) { p.x = nx; p.z = nz; } else if ((h = vloerIn(nx, p.z, p.y)) != null) p.x = nx; else if ((h = vloerIn(p.x, nz, p.y)) != null) p.z = nz; else h = p.y;
        const mat = p.y > 2.6 && opMat(p.x, p.z); if (p.y > 2.6) for (const m of [ed, daan, ...zit, ...paren.flatMap(q => [q.a, q.b])]) { const a = p.x - m.g.position.x, b = p.z - m.g.position.z, l = Math.hypot(a, b) || .01; if (l < .55) { p.x += a / l * (.55 - l); p.z += b / l * (.55 - l); } }
        p.y = meng(p.y, h + (mat ? .045 : 0), 1 - Math.exp(-dt * 16)); if (mat === schoen) { trekAan(mat); if (mat && !gegroet) { gegroet = true; praat('Ed', 'Schoenen uit, pak aan. Goed zo! Loop naar Daan als je een partijtje wilt.', 5); } }
        jij.g.position.set(p.x, p.y, p.z); jij.g.rotation.y = p.yaw; jij.beweeg(dt, p.v); const vt = Math.floor(jij.fase / Math.PI); if (vt !== vorigeVoet && p.v > .6) geluid.voet && geluid.voet(mat); vorigeVoet = vt;
      } else if (!duel) jij.beweeg(dt, 0);
      // het duel
      const einde = d => { if (d.jij < 2 && d.daan < 2) { Object.assign(d, { st: 'pak', t: 0, cue: -1, ct: 1.2 }); return; } const n = d.jij >= 2; gewonnen = n ? gewonnen + 1 : 0; let zeg = ['Kijk naar de voeten, niet naar het gezicht.', 'Niet trekken. Wachten tot er iets beweegt!', 'Goed gevallen. Nu nog blijven staan.'][Math.floor(Math.random() * 3)]; d.punt = n ? 'Gewonnen!' : `${naamT()} wint deze.`;
        if (n && band < BANDEN.length - 1) { if (++winst >= 2) { nieuweBand(); zeg = `Kom hier. Deze ${BANDEN[band][0]} band is voor jou. ${worpenBij(band) > worpenBij(band - 1) ? `En je mag nu ${WORPEN[worpenBij(band) - 1].naam} gebruiken.` : 'Verdiend!'}`; geluid.goed(); roep(`${BANDEN[band][0][0].toUpperCase() + BANDEN[band][0].slice(1)} band!`, 2.6); d.punt = `Je hebt de ${BANDEN[band][0]} band!`; if (api.opBand) api.opBand(band); } else zeg = 'Ippon! Nog een keer winnen, dan krijg je een nieuwe band.'; } else if (n) zeg = 'Mooi! Een zwarte band moet je blijven verdienen.'; praat('Ed', zeg, 5); Object.assign(d, { st: 'pak', t: 0, jij: 0, daan: 0, cue: -1, ct: 2.4 }); zetTegen(band); staan(tegen); staan(jij); if (api.opStand) api.opStand(); };
      if (duel) { const d = duel, weg = () => { duel = null; staan(jij); staan(tegen); zetTegen(4); staan(daan); Object.assign(p, { x: d.x, z: d.z + 1, y: OP + .045, yaw: Math.PI, v: 0 }); daan.g.position.set(1.5, OP + .045, -10.4); daan.g.rotation.y = -.3; daan.beweeg(0, 0); if (vloerIn(p.x, p.z, p.y) == null) p.z = d.z; };
        if (d.klaar) weg(); else if (d.st === 'pak') {
          d.t += dt; if (!d.oefenen) { d.ct -= dt; if (d.ct <= 0) { if (d.cue >= 0) { d.cue = -1; d.ct = .7 + Math.random() * 1.3; } else { let n; do n = Math.floor(Math.random() * worpenBij(band)); while (n === d.vorig); d.cue = d.vorig = n; d.venster = d.ct = Math.max(.9, 2.15 - band * .19 - winst * .08); geluid.rinkel(); } } }
          const c = d.cue, l = 1 - Math.exp(-dt * 7), hx = Math.sin(d.h), hz = Math.cos(d.h), stapje = [-.5, .4, 0, -.15, -.35, .55][c] || 0, op = c === 2 ? .55 : 0; d.h += dt * .5 * Math.sin(d.t * 1.1 + 1) * (c < 0 ? 1 : .2); d.x = klem(d.x + (hx * stapje + hz * op + Math.sin(d.t * 1.1) * .3 * (c < 0)) * dt, -3.4, 3.4); d.z = klem(d.z + (hz * stapje - hx * op + Math.cos(d.t * .9) * .25 * (c < 0)) * dt, -16.5, -11.6);
          pakVast(jij, tegen, d.x, d.z, d.h, meng(d.af || .62, c === 4 ? .44 : .62, l)); d.af = meng(d.af || .62, c === 4 ? .44 : .62, l); jij.beweeg(dt, .8, 1); tegen.beweeg(dt, -.8, 1); const daan = tegen, k = tegen.kern; k.rotation.x = meng(k.rotation.x, [.3, -.3, 0, .72, .1, -.18][c] || 0, l); k.rotation.z = meng(k.rotation.z, c === 2 ? .24 : 0, l); if (c === 2) { daan.been[1].d.rotation.z = .45; daan.been[1].d.rotation.x = -.25; } else for (const b of daan.been) b.d.rotation.z = 0; if (c === 3 || c === 0) for (const b of daan.been) b.d.rotation.x -= k.rotation.x;
        } else if (d.st === 'grond') {   // de houdgreep: om en om links en rechts om vast te houden, of om eruit te komen
          d.gt += dt; d.m = klem(d.m - dt * (.17 + band * .018), 0, 1); const boven = d.goed ? jij : tegen, onder = d.goed ? tegen : jij, w = Math.sin(t * 9) * .04 * (1 + d.duw), hx = Math.sin(d.h), hz = Math.cos(d.h); d.duw = Math.max(0, d.duw - dt * 4);
          onder.val = boven.val = 1; onder.g.position.set(d.x, OP + .045, d.z); onder.g.rotation.y = d.h; onder.kern.rotation.set(-Math.PI / 2, 0, w); onder.kern.position.y = .17; benen(onder, -.35 - w * 4, .8 + w * 3); armen(onder, -1 + w * 3, -.8, .5); boven.g.position.set(d.x + hz * .3, OP + .045, d.z - hx * .3); boven.g.rotation.y = d.h - Math.PI / 2; boven.kern.rotation.set(Math.PI / 2 - .18, 0, -w); boven.kern.position.y = .38; benen(boven, .1, .35); boven.been[0].d.rotation.z = .5; boven.been[1].d.rotation.z = -.5; armen(boven, -1.2, -1, .5);
          const uit = d.m >= 1 ? 1 : d.m <= 0 || d.gt > 9 ? -1 : 0; if (uit) { if (d.goed && uit > 0) { d.jij = 2; d.punt = 'Houdgreep! Ippon!'; } else if (!d.goed && uit < 0) { d.daan = 2; d.punt = `${naamT()} houdt je vast. Ippon.`; } else d.punt = d.goed ? `${naamT()} is ontsnapt.` : 'Ontsnapt! Goed gedaan.'; staan(jij); staan(tegen); roep(d.punt, 1.6); d.na = 1; einde(d); }
        } else if (stapWorp(d.q, dt, 1)) {
          if (d.toon) weg(); else if (d.oefenen) { d.st = 'pak'; d.t = 0; } else if (d.jij < 2 && d.daan < 2) { Object.assign(d, { st: 'grond', gt: 0, m: .45, zij: 0, duw: 0 }); roep(d.goed ? 'Houdgreep!' : 'Kom eruit!', 1.2); } else einde(d); } }
      else tegen.beweeg(dt, 0); ed.beweeg(dt, 0); balie.beweeg(dt, 0); for (const [m, k] of [[ed, 0], [daan, 1], [balie, 2]]) m.kern.scale.y = 1 + Math.sin(t * 2 + k) * .006; if (!praten && !duel && p.y > 2.6 && ver(ed.g.position.x, ed.g.position.z) < 5) { const w = Math.atan2(p.x - ed.g.position.x, p.z - ed.g.position.z); ed.g.rotation.y += Math.atan2(Math.sin(w - ed.g.rotation.y), Math.cos(w - ed.g.rotation.y)) * (1 - Math.exp(-dt * 3)); }
      // de anderen oefenen
      for (const q of paren) { q.t -= dt; if (q.st === 'pak') { q.h += dt * .5; const x = q.x + Math.sin(t * .4 + q.z) * .5, z = q.z + Math.cos(t * .5 + q.x) * .4; pakVast(q.a, q.b, x, z, q.h); q.a.beweeg(dt, .7, 1); q.b.beweeg(dt, -.7, 1); if (q.t < 0) { q.st = 'worp'; q.q = gooi(Math.floor(Math.random() * WORPEN.length), q.a, q.b, x, z, q.h + Math.PI); } } else if (stapWorp(q.q, dt, p.y > 2.6 ? klem(1 - ver(q.x, q.z) / 16, 0, .5) : p.z < 6 ? .08 : 0)) { q.st = 'pak'; q.t = 3 + Math.random() * 5; [q.a, q.b] = [q.b, q.a]; } }
      zon.position.set(p.x + 1.5, OP + 8, klem(p.z, -14, 0) + 1.2); zon.target.position.set(p.x, OP, klem(p.z, -14, 0)); hal.visible = p.z > -7;
    },
    /** Camera: achter je, bij het judoën van opzij, en bij een gesprek voor de spreker. */
    camera(cam, dt, staand, spreker) {
      const v = cam.position, m = p.los ? 1 : 1 - Math.exp(-dt * 7), kijk = new T.Vector3(); let X, Y, Z; cam.up.set(0, 1, 0); cam.fov = staand ? 70 : 56;
      if (duel) { const a = duel.h + 1.57, r = staand ? 5.1 : 4; X = klem(duel.x + Math.sin(a) * r, -7, 7); Z = klem(duel.z + Math.cos(a) * r, -19, -7); if (duel.toon) { X = duel.x + 2.2; Z = duel.z + 3.4; } Y = OP + 1.75; const w = p.los ? 1 : 1 - Math.exp(-dt * 2.5); v.set(meng(v.x, X, w), meng(v.y, Y, w), meng(v.z, Z, w)); p.los = 0; kijk.set(duel.x, OP + (duel.toon && staand ? .3 : .85), duel.z); }
      else if (spreker) { const q = spreker === 'jij' ? { x: p.x, y: p.y, z: p.z, h: p.yaw } : { x: spreker.position.x, y: spreker.position.y, z: spreker.position.z, h: spreker.rotation.y }, a = staand ? 2.3 : 1.9, s = q.h + .4; v.set(meng(v.x, q.x + Math.sin(s) * a, m), q.y + 1.62, meng(v.z, q.z + Math.cos(s) * a, m)); kijk.set(q.x, q.y + (staand ? 1.26 : 1.4), q.z); cam.fov = staand ? 54 : 42; }
      else { const fx = Math.sin(p.cam), fz = Math.cos(p.cam); let r = .5; const hy = p.y + 1.95; for (let a = .5; a <= 3.4; a += .15) { if (!ruimVoorCam(p.x - fx * (a + .2), hy, p.z - fz * (a + .2))) break; r = a; } p.r = p.los ? r : r < p.r ? r : meng(p.r, r, 1 - Math.exp(-dt * 4)); v.set(p.x - fx * p.r, hy + Math.max(0, 1.6 - p.r) * .25, p.z - fz * p.r); p.los = 0; kijk.set(p.x + fx * 1.6, p.y + 1.25, p.z + fz * 1.6); }
      cam.lookAt(kijk); cam.updateProjectionMatrix(); jij.g.visible = duel || spreker === 'jij' || !spreker && (p.r || 3) > .8; if (duel) { straatkleren.g.visible = jij === straatkleren; }
    }
  };
  return api;
}
