/* Mokum bij Nacht — alles wat je ziet staan: de echte panden van Amsterdam-Oost, straten, spoor, markt, bomen, boten. */
import * as T from './three.js';
import { D, HALF, WATERPEIL, platen, soort, nat, rijbaan, kleur, hoogte, straat, langs, toeval } from './stad.js';

const R = toeval(1658), kies = l => l[Math.floor(R() * l.length)], tussen = (a, b) => a + R() * (b - a);
export const LICHT = { glas: { value: 0 } };   // hoe fel de ramen branden

/** Verzamelt losse vlakken tot één groot model per wijk (dat tekent veel sneller). */
class Hoop {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  vlak(a, b, c, d, uv, kl = [1, 1, 1]) {   // a b c d tegen de klok in, van buiten gezien
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1], q = [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]];
    for (const [w, uu, vv] of q) { this.p.push(...w); this.n.push(nx, ny, nz); this.u.push(uu, vv); this.c.push(...kl); }
  }
  drie(a, b, c, uv, kl) { this.vlak(a, b, c, c, uv, kl); }
  klaar() {
    const g = new T.BufferGeometry(), f = (n, l, k) => g.setAttribute(n, new T.Float32BufferAttribute(l, k));
    f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); g.computeBoundingSphere(); return g;
  }
}
/** Losse vormen aan elkaar plakken, elk met een eigen kleur. */
export function plak(delen) {
  const p = [], n = [], c = [], k = new T.Color();
  for (const [geo, kl, m] of delen) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m); k.set(kl);
    p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) c.push(k.r, k.g, k.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g;
}
export const zet = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
const doek = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const plaat = (c, kleur = true) => { const t = new T.CanvasTexture(c); if (kleur) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

// ------------------------------------------------------------------ gevels: 8 x 4 tegels van 256 x 480
// rij 0: oude woonhuizen, rij 1: oude huizen met winkel, rij 2: nieuwbouw (4 wonen, 4 winkel), rij 3: achterkanten, kap, daken, effen steen
const KOL = 8, CW = 256, CH = 480, AH = 2048;
const OUD = ['#5e2f25', '#6d392a', '#4c2822', '#7a4a33', '#643026', '#80553c', '#553028', '#70432f'], NIEUW = ['#8a5a44', '#a8937a', '#77706a', '#94503a', '#b5aa98', '#6a4a40', '#8f7a66', '#5c5a5e'];
function gevels() {
  const [c, x] = doek(2048, AH), [e, y] = doek(2048, AH); y.fillStyle = '#000'; y.fillRect(0, 0, 2048, AH);
  const steen = (X, Y, w, h, k) => { x.fillStyle = k; x.fillRect(X, Y, w, h); x.globalAlpha = .12; for (let q = 0; q < h; q += 5) { x.fillStyle = q % 10 ? '#000' : '#fff'; x.fillRect(X, Y + q, w, 1.4); } for (let q = 0; q < 40; q++) { x.fillStyle = R() < .5 ? '#000' : '#fff'; x.fillRect(X + R() * w, Y + R() * h, 8 + R() * 14, 4); } x.globalAlpha = 1; };
  const raam = (a, b, rw, rh, kans, o = {}) => {
    const kz = o.kozijn || '#efe7d4'; x.fillStyle = kz; x.fillRect(a - 4, b - 4, rw + 8, rh + 8); x.fillStyle = o.dorpel || '#cfc3a8'; x.fillRect(a - 7, b + rh + 4, rw + 14, 5);
    const aan = R() < kans; x.fillStyle = aan ? '#8a6a3c' : '#222b36'; x.fillRect(a, b, rw, rh);
    if (aan) { const g = y.createLinearGradient(0, b, 0, b + rh); g.addColorStop(0, kies(['#ffb45a', '#ffd08a', '#ff9a4a', '#ffe2b0', '#ffcf9a', '#cfe0ff'])); g.addColorStop(1, '#a8622a'); y.fillStyle = g; y.fillRect(a, b, rw, rh); const r = R(); if (r < .35) { y.fillStyle = 'rgba(40,14,8,.75)'; y.fillRect(a, b, rw * .28, rh); y.fillRect(a + rw * .72, b, rw * .28, rh); } else if (r < .5) { y.fillStyle = 'rgba(20,10,8,.8)'; y.fillRect(a, b, rw, rh * .5); } else if (r < .7) { y.fillStyle = '#1d1210'; y.fillRect(a + rw * .15, b + rh * .72, rw * .25, rh * .28); y.beginPath(); y.arc(a + rw * .28, b + rh * .66, rw * .12, 0, 7); y.fill(); } }
    else { x.fillStyle = 'rgba(170,200,230,.2)'; x.beginPath(); x.moveTo(a, b + rh * .6); x.lineTo(a + rw * .7, b); x.lineTo(a + rw, b); x.lineTo(a, b + rh); x.fill(); }
    x.fillStyle = kz; y.fillStyle = '#000'; const L = o.plat ? [[a + rw * .62, b, 3, rh]] : [[a + rw / 2 - 1.5, b + rh * .32, 3, rh * .68], [a, b + rh * .32, rw, 4]]; for (const l of L) { x.fillRect(...l); y.fillRect(...l); }
  };
  const winkel = (X, Y, k) => { x.fillStyle = k; x.fillRect(X, Y + 372, CW, 108); x.fillStyle = '#0006'; x.fillRect(X, Y + 372, CW, 4); raam(X + 14, Y + 402, 132, 62, 1, { plat: 1, kozijn: '#d9d4c8' }); x.fillStyle = '#cbb48a'; x.fillRect(X + 166, Y + 398, 62, 82); y.fillStyle = '#c98a48'; y.fillRect(X + 174, Y + 406, 46, 70); for (let q = 0; q < 9; q++) { y.fillStyle = kies(['#ff8a4a', '#ffe08a', '#8affc0', '#ff9ac0', '#fff2d0']); y.fillRect(X + 18 + q * 14, Y + 440 + R() * 10, 9, 14); } if (R() < .7) for (let q = 0; q < 12; q++) { x.fillStyle = q % 2 ? '#efe7d4' : kies(['#2f6a4a', '#a8322a', '#28508a']); x.fillRect(X + 8 + q * 12, Y + 384, 12, 15); } };
  const deur = (a, b, w, h) => { x.fillStyle = '#efe7d4'; x.fillRect(a - 6, b - 20, w + 12, h + 20); x.fillStyle = kies(['#0f3a2a', '#6a1a22', '#152a55', '#1a1a1c', '#4a2a18']); x.fillRect(a, b, w, h); x.fillStyle = '#ffd9a0'; x.fillRect(a, b - 15, w, 11); y.fillStyle = '#ffb860'; y.fillRect(a, b - 15, w, 11); x.fillStyle = '#0005'; x.fillRect(a + w / 2 - 1, b, 2, h); };
  for (let i = 0; i < 16; i++) {   // revolutiebouw van rond 1890: donkere baksteen, hoge ramen, witte banden, kroonlijst
    const X = (i % KOL) * CW, Y = Math.floor(i / KOL) * CH, n = i % 4 === 1 ? 2 : 3, rw = n === 2 ? 52 : 40, wit = i % 3 !== 2; steen(X, Y, CW, CH, OUD[i % 8]);
    for (let v = 0; v < 4; v++) { const b = Y + 40 + v * 84, h = 58 - v * -1; if (wit) { x.fillStyle = '#d9ccb0'; x.globalAlpha = .8; x.fillRect(X, b - 3, CW, 3); x.fillRect(X, b + 30, CW, 3); x.globalAlpha = 1; } for (let k = 0; k < n; k++) { const a = X + CW * (k + .5) / n - rw / 2; x.fillStyle = '#d9ccb0'; x.fillRect(a - 8, b - 12, rw + 16, 8); x.fillStyle = '#8a3a2a'; x.fillRect(a + rw / 2 - 5, b - 13, 10, 9); raam(a, b, rw, h, .48); } if (v < 3 && i % 5 === 2) { x.strokeStyle = '#1c1c1e'; x.lineWidth = 2; const a = X + CW / 2 - 34; x.strokeRect(a, b + 34, 68, 28); for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(a + k * 8, b + 34); x.lineTo(a + k * 8, b + 62); x.stroke(); } } }
    x.fillStyle = '#e9dfc8'; x.fillRect(X, Y, CW, 18); x.fillStyle = '#b9ad92'; x.fillRect(X, Y + 18, CW, 4); for (let k = 0; k < 8; k++) { x.fillStyle = '#d6cab0'; x.fillRect(X + 10 + k * 32, Y + 14, 9, 13); } x.fillStyle = '#2a2320'; x.fillRect(X + CW / 2 - 3, Y + 2, 6, 24);
    if (i < 8) { x.fillStyle = '#b9ad92'; x.fillRect(X, Y + 372, CW, 5); const s = i % 2; deur(X + (s ? 20 : 148), Y + 404, 38, 76); deur(X + (s ? 68 : 196), Y + 404, 38, 76); raam(X + (s ? 136 : 26), Y + 394, 92, 60, .65); x.fillStyle = '#4b4644'; x.fillRect(X, Y + 470, CW, 10); } else winkel(X, Y, kies(['#1f4a3c', '#6a1f2c', '#1f2f5a', '#2a2a2e', '#7a5a2a', '#3a3a40']));
  }
  for (let i = 0; i < 8; i++) {   // stadsvernieuwing en nieuwbouw
    const X = i * CW, Y = 2 * CH; steen(X, Y, CW, CH, NIEUW[i]); const kz = kies(['#e8e6e0', '#2f4a5e', '#b8bcc0', '#7a2f2a']);
    for (let v = 0; v < 4; v++) { const b = Y + 30 + v * 88; if (i % 2) { raam(X + 14, b, 100, 52, .5, { plat: 1, kozijn: kz }); x.fillStyle = '#0005'; x.fillRect(X + 136, b - 8, 106, 74); raam(X + 146, b, 84, 62, .5, { plat: 1, kozijn: kz }); x.fillStyle = kies(['#c9c4b8', '#9aa4a8', '#a8653f']); x.fillRect(X + 134, b + 42, 110, 26); x.fillStyle = '#0004'; x.fillRect(X + 134, b + 66, 110, 4); } else { raam(X + 16, b, 64, 54, .5, { plat: 1, kozijn: kz }); raam(X + 100, b, 64, 54, .5, { plat: 1, kozijn: kz }); raam(X + 186, b, 50, 54, .5, { plat: 1, kozijn: kz }); x.fillStyle = '#0003'; x.fillRect(X, b + 70, CW, 3); } }
    x.fillStyle = '#c9c4b8'; x.fillRect(X, Y, CW, 8);
    if (i < 4) { x.fillStyle = '#3a3634'; x.fillRect(X, Y + 380, CW, 100); deur(X + 30, Y + 408, 42, 72); raam(X + 100, Y + 398, 130, 48, .7, { plat: 1, kozijn: kz }); } else winkel(X, Y, kies(['#33383f', '#7a2a2a', '#23506a', '#2f5a44']));
  }
  const Z = 3 * CH;
  for (let i = 0; i < 4; i++) { const X = i * CW; steen(X, Z, CW, CH, ['#7a5a48', '#8f857a', '#6a5046', '#a09a8e'][i]); for (let v = 0; v < 5; v++) { raam(X + 24, Z + 26 + v * 90, 54, 52, .4, { plat: 1 }); raam(X + 100, Z + 20 + v * 90, 40, 64, .4, { plat: 1 }); raam(X + 172, Z + 26 + v * 90, 54, 52, .4, { plat: 1 }); if (i % 2 === 0) { x.fillStyle = '#4a4a4c'; x.fillRect(X + 86, Z + 82 + v * 90, 80, 6); x.strokeStyle = '#3a3a3c'; x.lineWidth = 2; for (let k = 0; k < 10; k++) { x.beginPath(); x.moveTo(X + 88 + k * 8, Z + 58 + v * 90); x.lineTo(X + 88 + k * 8, Z + 84 + v * 90); x.stroke(); } } } }
  for (const [i, k] of [[4, '#2f3138'], [5, '#a24a2a']]) { const X = i * CW; x.fillStyle = k; x.fillRect(X, Z, CW, 240); for (let r = 0; r < 24; r++) for (let q = 0; q < 17; q++) { x.fillStyle = R() < .5 ? '#0002' : '#ffffff10'; x.fillRect(X + q * 16 - (r % 2) * 8 + 1, Z + r * 10 + 1, 14, 8); } x.fillStyle = '#efe7d4'; x.fillRect(X + 80, Z + 40, 96, 176); raam(X + 92, Z + 66, 72, 132, .6); x.fillStyle = '#d6cab0'; x.fillRect(X + 70, Z + 28, 116, 16); }
  steen(4 * CW, Z + 260, 2 * CW, 220, '#ffffff');                       // steen zonder kleur: krijgt de kleur van het pand
  { const X = 6 * CW; x.fillStyle = '#e6e6e6'; x.fillRect(X, Z, 2 * CW, CH); for (let k = 0; k < 700; k++) { x.fillStyle = R() < .5 ? '#0000000c' : '#ffffff30'; x.fillRect(X + R() * 500, Z + R() * 470, 12, 8); } for (let k = 0; k < 480; k += 60) { x.fillStyle = '#0000001c'; x.fillRect(X, Z + k, 512, 2); } }   // dak
  return [plaat(c), plaat(e)];
}
const uvT = i => { const X = (i % KOL) * CW, Y = Math.floor(i / KOL) * CH; return [(X + 2) / 2048, 1 - (Y + CH - 1.5) / AH, (X + CW - 2) / 2048, 1 - (Y + 1.5) / AH]; };
const uvR = (X, Y, w, h) => [(X + 2) / 2048, 1 - (Y + h - 2) / AH, (X + w - 2) / 2048, 1 - (Y + 2) / AH], UV_KAP = [uvR(4 * CW, 3 * CH, CW, 240), uvR(5 * CW, 3 * CH, CW, 240)], UV_ST = uvR(4 * CW, 3 * CH + 262, 2 * CW, 214);
const STEENRGB = [...OUD, ...NIEUW].map(k => { const c = new T.Color(k); return [c.r, c.g, c.b]; });

const TEKST = [['TOKO', '#ff4f8b'], ['FRIETS', '#ffd23f'], ['BAZAAR', '#4fd8ff'], ['BLOEMEN', '#7dff9a'], ['KAAS', '#ffb02e'], ['CAFÉ', '#ff6a3c'], ['ROTI', '#ff5a5a'], ['FIETSEN', '#5ad0ff'], ['BAKKER', '#ffc36a'], ['KAPPER', '#c07dff'], ['STROOPWAFELS', '#ffa04a'], ['VIS', '#7de0ff']];
function borden() {
  const [c, x] = doek(1024, 1024); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  TEKST.forEach(([t, k], i) => {
    const X = (i % 2) * 512, Y = Math.floor(i / 2) * 170; let px = 104; x.font = `italic 800 ${px}px "Bricolage Grotesque", Arial, sans-serif`; while (x.measureText(t).width > 430) { px -= 4; x.font = `italic 800 ${px}px "Bricolage Grotesque", Arial, sans-serif`; }
    x.fillStyle = '#120a1c'; x.fillRect(X + 4, Y + 4, 504, 162); x.shadowColor = k; x.shadowBlur = 26; x.strokeStyle = k; x.lineWidth = 7; x.strokeRect(X + 16, Y + 16, 480, 138); x.lineWidth = 9; x.strokeText(t, X + 256, Y + 90); x.shadowBlur = 0; x.fillStyle = '#fff8ee'; x.fillText(t, X + 256, Y + 90);
  });
  return plaat(c);
}
// blauwe straatnaambordjes met de echte namen
const NB = { k: 4, h: 50, W: 2048, H: 1024 };
function naamborden() { const [c, x] = doek(NB.W, NB.H); x.textAlign = 'center'; x.textBaseline = 'middle'; D.namen.forEach((n, i) => { const X = (i % NB.k) * 512, Y = Math.floor(i / NB.k) * NB.h; x.fillStyle = '#f4f4f4'; x.fillRect(X, Y, 512, NB.h); x.fillStyle = '#12357e'; x.fillRect(X + 4, Y + 3, 504, NB.h - 6); let p = 34; do { x.font = `600 ${p--}px Figtree, Arial, sans-serif`; } while (x.measureText(n).width > 480); x.fillStyle = '#fff'; x.fillText(n, X + 256, Y + NB.h / 2 + 2); }); return plaat(c); }
function gloedPlaat() { const [c, x] = doek(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return plaat(c); }
function tegels() {   // links boven klinkers, rechts boven stoeptegels, onder asfalt en gras: vier losse platen
  const maak = (f, n = 256) => { const [c, x] = doek(n, n); f(x, n); const t = plaat(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  return {
    klinker: maak((x, n) => { x.fillStyle = '#4a3a36'; x.fillRect(0, 0, n, n); for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const v = 104 + R() * 56; x.fillStyle = `rgb(${v + 26},${v - 4},${v - 16})`; x.fillRect(j * 32 + (i % 2) * 16 + 1.5, i * 16 + 1.5, 29, 13); if (i % 2 && j === 7) x.fillRect(-14.5, i * 16 + 1.5, 29, 13); } }),
    stoep: maak((x, n) => { x.fillStyle = '#6b6864'; x.fillRect(0, 0, n, n); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 134 + R() * 26; x.fillStyle = `rgb(${v},${v - 3},${v - 9})`; x.fillRect((j * 32 + (i % 2) * 16) % n + 1, i * 32 + 1, 30, 30); if (i % 2 && j === 7) x.fillRect(-15, i * 32 + 1, 30, 30); } }),
    asfalt: maak((x, n) => { x.fillStyle = '#5a5a5e'; x.fillRect(0, 0, n, n); for (let k = 0; k < 9000; k++) { const v = 60 + R() * 70; x.fillStyle = `rgb(${v},${v},${v + 3})`; x.fillRect(R() * n, R() * n, 1.6, 1.6); } }),
    gras: maak((x, n) => { x.fillStyle = '#4d6b34'; x.fillRect(0, 0, n, n); for (let k = 0; k < 7000; k++) { x.fillStyle = kies(['#5f8040', '#3f5a2a', '#6d8a48', '#7a7a3a', '#48642e']); x.fillRect(R() * n, R() * n, 2, 4); } })
  };
}
const kaartplaat = im => { const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };

const WINKEL = new Set(['Dapperstraat', 'Javastraat', 'Eerste Van Swindenstraat', 'Linnaeusstraat', 'Wijttenbachstraat', 'Beukenplein', 'Pontanusstraat', 'Insulindeweg', 'Eerste Oosterparkstraat']);

// ------------------------------------------------------------------ de stad
export function bouwStad(wereld, spiegel) {
  const uit = { fietsen: [], wijken: [], naderen: null }, GL = gloedPlaat(); uit.gloedPlaat = GL;
  const [map, licht] = gevels(), hm = new T.MeshLambertMaterial({ map, emissiveMap: licht, emissive: 0xffffff, vertexColors: true }); uit.huizen = hm;
  const bordMat = new T.MeshBasicMaterial({ map: borden() }), naamMat = new T.MeshLambertMaterial({ map: naamborden(), emissive: 0x223044 }), halo = new T.MeshBasicMaterial({ map: GL, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }); uit.bord = bordMat; uit.halo = halo;
  const VAK = 100, hopen = new Map(), hoop = (x, z) => { const k = Math.floor((x + HALF) / VAK) + ',' + Math.floor((z + HALF) / VAK); let h = hopen.get(k); if (!h) hopen.set(k, h = { h: new Hoop(), bo: new Hoop(), nb: new Hoop(), ha: new Hoop(), x: (Math.floor((x + HALF) / VAK) + .5) * VAK - HALF, z: (Math.floor((z + HALF) / VAK) + .5) * VAK - HALF }); return h; };
  const kl = new T.Color(), W = [1, 1, 1], punt = l => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([l[i] / 10, l[i + 1] / 10]); return p; };
  D.panden.forEach(([vl, h10, rgb, pl, muur, gaten], nr) => {
    const p = punt(pl), H = h10 / 10, oud = vl & 1, man = vl & 2, zadel = vl & 4, merk = (vl >> 3) & 7, oranje = vl & 64, mx = p.reduce((a, q) => a + q[0], 0) / p.length, mz = p.reduce((a, q) => a + q[1], 0) / p.length, G = hoop(mx, mz), h = G.h, goot = man ? H - 1.9 : zadel ? H - 1.2 : H;
    const st = kies(oud ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7]), ks = STEENRGB[oud ? st : 8 + st]; kl.setHex(rgb, T.SRGBColorSpace); const dak = [kl.r * .9 + .02, kl.g * .9 + .02, kl.b * .9 + .02];
    let zicht = 0;
    for (let i = 0; i < p.length; i++) {
      const b = p[i], a = p[(i + 1) % p.length], m = muur[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue;   // van buiten gezien loopt de muur van a (links) naar b (rechts)
      const P = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
      if (m >= 0) { const o = m / 10; if (o < goot - .2) h.vlak(P(0, o), P(1, o), P(1, goot), P(0, goot), UV_ST, ks); continue; }
      const voor = m === -1, laag = H < 5;
      if (laag || L < 2.2 || merk === 2) h.vlak(P(0, 0), P(1, 0), P(1, goot), P(0, goot), UV_ST, ks);
      else {
        const n = Math.max(1, Math.round(L / (oud ? 6 : 6.4))), midden = [(a[0] + b[0]) / 2 + nx * 3, (a[1] + b[1]) / 2 + nz * 3], s = voor ? straat(...midden) : null, win = s && s.d < 13 && WINKEL.has(s.w.naam) && R() < .85 || voor && R() < .04;
        for (let k = 0; k < n; k++) {
          const t0 = k / n, t1 = (k + 1) / n, w = L / n; let q; if (!voor) q = 24 + (nr % 4); else if (oud) q = (win ? 8 : 0) + (st + k) % 8; else q = 16 + (win ? 4 : 0) + (st % 4);
          let u = uvT(q); if (w < 4.2) { const f = Math.max(.35, w / 5.6); u = [u[0], u[1], u[0] + (u[2] - u[0]) * f, u[3]]; }
          h.vlak(P(t0, 0), P(t1, 0), P(t1, goot), P(t0, goot), u, W);
          if (win && w > 3.4) {   // uithangbord en gekleurd licht op straat
            const j = Math.floor(R() * TEKST.length), g = w / goot, y0 = 480 - 480 * 0, y = goot * (108 / 480) - .1, bw = Math.min(w - .5, 3.6), t = (t0 + t1) / 2, c = P(t, 0), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, uu = [(j % 2) * .5 + .004, 1 - (Math.floor(j / 2) * 170 + 166) / 1024, (j % 2) * .5 + .496, 1 - (Math.floor(j / 2) * 170 + 4) / 1024];
            if (R() < .55) { const A = [c[0] - tx * bw / 2 + nx * .14, c[2] - tz * bw / 2 + nz * .14], B = [c[0] + tx * bw / 2 + nx * .14, c[2] + tz * bw / 2 + nz * .14], hg = bw * .3; G.bo.vlak([A[0], y, A[1]], [B[0], y, B[1]], [B[0], y + hg, B[1]], [A[0], y + hg, A[1]], uu); }
            else { const A = [c[0] + tx * w * .4 + nx * .2, c[2] + tz * w * .4 + nz * .2], B = [A[0] + nx * 1.7, A[1] + nz * 1.7], hg = .55; G.bo.vlak([A[0], y + .3, A[1]], [B[0], y + .3, B[1]], [B[0], y + .3 + hg, B[1]], [A[0], y + .3 + hg, A[1]], uu); G.bo.vlak([B[0], y + .3, B[1]], [A[0], y + .3, A[1]], [A[0], y + .3 + hg, A[1]], [B[0], y + .3 + hg, B[1]], uu); }
            if (R() < .6) { kl.set(TEKST[j][1]).multiplyScalar(.6); const gx = c[0] + nx * 2.6, gz = c[2] + nz * 2.6, r = 3.6; G.ha.vlak([gx - r, .05, gz + r], [gx + r, .05, gz + r], [gx + r, .05, gz - r], [gx - r, .05, gz - r], null, [kl.r, kl.g, kl.b]); }
          }
        }
        if (s && s.d < 14 && L > 3 && (zicht === 0) && nr % 5 === 0) { zicht = 1; const j = D.namen.indexOf(s.w.naam), u0 = (j % NB.k) / NB.k, v1 = 1 - Math.floor(j / NB.k) * NB.h / NB.H, uu = [u0, v1 - NB.h / NB.H, u0 + 1 / NB.k, v1], tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, A = [a[0] + tx * .25 + nx * .08, a[1] + tz * .25 + nz * .08], B = [A[0] + tx * 2.3, A[1] + tz * 2.3]; G.nb.vlak([A[0], 3.35, A[1]], [B[0], 3.35, B[1]], [B[0], 3.65, B[1]], [A[0], 3.65, A[1]], uu); }
      }
      if (man && voor && L > 2.2) h.vlak(P(0, goot), P(1, goot), [b[0] - nx * 1.1, H, b[1] - nz * 1.1], [a[0] - nx * 1.1, H, a[1] - nz * 1.1], UV_KAP[oranje ? 1 : 0], W);
      else if (man) h.vlak(P(0, goot), P(1, goot), P(1, H), P(0, H), UV_ST, ks);
    }
    // dak
    if (zadel) { // pannendak met de nok langs de lange kant
      let bi = 0, bl = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; bi = i; } } const a = p[bi], b = p[(bi + 1) % p.length], ux = (b[0] - a[0]) / bl, uz = (b[1] - a[1]) / bl; let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const q of p) { const s = (q[0] - a[0]) * ux + (q[1] - a[1]) * uz, t = -(q[0] - a[0]) * uz + (q[1] - a[1]) * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      const Q = (s, t, y) => [a[0] + ux * s - uz * t, y, a[1] + uz * s + ux * t], tm = (t0 + t1) / 2, nok = goot + Math.min(3.4, (t1 - t0) * .42), k = [.5, .17, .08], uv = uvR(6 * CW, 3 * CH, 2 * CW, CH), e = .35;
      h.vlak(Q(s0, t1 + e, goot - .1), Q(s1, t1 + e, goot - .1), Q(s1, tm, nok), Q(s0, tm, nok), uv, k); h.vlak(Q(s1, t0 - e, goot - .1), Q(s0, t0 - e, goot - .1), Q(s0, tm, nok), Q(s1, tm, nok), uv, k); h.drie(Q(s0, t0, goot), Q(s0, t1, goot), Q(s0, tm, nok), UV_ST, ks); h.drie(Q(s1, t1, goot), Q(s1, t0, goot), Q(s1, tm, nok), UV_ST, ks);
    }
    const v = p.map(q => new T.Vector2(q[0], q[1])), ga = gaten.map(g => punt(g).map(q => new T.Vector2(q[0], q[1]))), alle = [v, ...ga].flat(); let ix = []; try { ix = T.ShapeUtils.triangulateShape(v, ga); } catch (e) { /* een krom vlak: dan geen dak */ }
    const du = q => [(6 * CW + 20 + ((q.x * 8) % 460 + 460) % 460) / 2048, 1 - (3 * CH + 20 + ((q.y * 8) % 430 + 430) % 430) / AH];
    if (!zadel) for (const t of ix) { let [a, b, c] = t.map(i => alle[i]); if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) [b, c] = [c, b]; const u0 = du(a); for (const q of [a, b, c]) { h.p.push(q.x, H, q.y); h.n.push(0, 1, 0); h.u.push(u0[0], u0[1]); h.c.push(...dak); } }
    for (const g of gaten) { const q = punt(g); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; const A = [a[0], 0, a[1]], B = [b[0], 0, b[1]], f = (x, y) => [x[0], y, x[2]]; h.vlak(A, B, f(B, H), f(A, H), uvT(24 + nr % 4), W); h.vlak(B, A, f(A, H), f(B, H), uvT(24 + nr % 4), W); } }
    if (H > 9 && oud && R() < .75) { const s = .45, x = mx + tussen(-1, 1), z = mz + tussen(-1, 1), y = H + 1.3; for (const [q, w] of [[[-s, s], [s, s]], [[s, s], [s, -s]], [[s, -s], [-s, -s]], [[-s, -s], [-s, s]]]) h.vlak([x + q[0], H, z + q[1]], [x + w[0], H, z + w[1]], [x + w[0], y, z + w[1]], [x + q[0], y, z + q[1]], UV_ST, [.3, .14, .1]); }
    if (merk) bijzonder(merk, mx, mz, H, p);
  });
  function bijzonder(m, x, z, H, p) {
    const L = new T.MeshLambertMaterial({ vertexColors: true }), g = new T.Group(); g.position.set(x, 0, z); wereld.add(g); const zet1 = d => { const q = new T.Mesh(plak(d), L); q.castShadow = true; g.add(q); return q; };
    if (m === 1) { const hoek = [...p].sort((a, b) => Math.hypot(b[0] - x, b[1] - z) - Math.hypot(a[0] - x, a[1] - z)), gez = []; for (const q of hoek) if (gez.length < 6 && gez.every(w => Math.hypot(w[0] - q[0], w[1] - q[1]) > 24)) gez.push(q); zet1(gez.flatMap(q => { const X = (q[0] - x) * .93, Z = (q[1] - z) * .93; return [[new T.BoxGeometry(7, 7, 7).translate(X, H + 2, Z), '#7a4030'], [new T.ConeGeometry(5.6, 9, 4).rotateY(Math.PI / 4).translate(X, H + 10, Z), '#39424c']]; }).concat([[new T.BoxGeometry(26, 7, 14).translate(0, H + 3, 0), '#5d6e7c']])); }
    if (m === 2) { zet1([[new T.CylinderGeometry(7.2, 8.4, 9, 8).translate(0, 4.5, 0), '#7d4636'], [new T.CylinderGeometry(3.4, 6, 14, 8).translate(0, 17, 0), '#3b332c'], [new T.CylinderGeometry(9.4, 9.4, .3, 16).translate(0, 9.2, 0), '#d9ccb0'], [new T.SphereGeometry(3.5, 10, 6, 0, 7, 0, 1.6).scale(1, .9, 1.25).translate(0, 23.8, 0), '#2a4a3c'], [new T.BoxGeometry(1, 1.2, 9).translate(0, 25, 1), '#e9dfc8']]); const w = new T.Group(), d = []; for (let i = 0; i < 4; i++) { const r = zet(0, 0, 0, 0, 0, i * Math.PI / 2); d.push([new T.BoxGeometry(.4, 13, .4).translate(0, 6.5, 0), '#e9dfc8', r]); for (let k = 0; k < 9; k++) d.push([new T.BoxGeometry(1.9, .12, .1).translate(1, 3 + k * 1.15, 0), '#c9bda4', r]); d.push([new T.BoxGeometry(.12, 10, .1).translate(1.9, 7.8, 0), '#c9bda4', r]); d.push([new T.BoxGeometry(1.7, 9.4, .04).translate(1, 7.6, .06), '#a8322a', r]); } w.add(new T.Mesh(plak(d), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); w.position.set(0, 24.6, 5.8); g.add(w); g.rotation.y = -.7; uit.wieken = w; }
    if (m === 3) zet1([[new T.CylinderGeometry(3.4, 3.8, 3, 8).translate(0, H + 1.5, 0), '#cfc3a8'], [new T.SphereGeometry(3.5, 12, 8, 0, 7, 0, 1.6).translate(0, H + 3, 0), '#4a6a62'], [new T.CylinderGeometry(.8, 1, 2.2, 8).translate(0, H + 7, 0), '#e9dfc8'], [new T.ConeGeometry(1, 1.6, 8).translate(0, H + 8.8, 0), '#4a6a62']]);
    if (m === 4) zet1([[new T.BoxGeometry(4.5, 17, 4.5).translate(4, 8.5, 0), '#8a5a44'], [new T.CylinderGeometry(1.5, 1.5, .2, 20).rotateX(Math.PI / 2).translate(4, 14.6, 2.32), '#ffe9b0'], [new T.CylinderGeometry(1.5, 1.5, .2, 20).rotateZ(Math.PI / 2).translate(1.7, 14.6, 0), '#ffe9b0'], [new T.BoxGeometry(5, .4, 5).translate(4, 17.1, 0), '#cfc3a8']]);
  }
  for (const G of hopen.values()) { const g = new T.Group(), m = new T.Mesh(G.h.klaar(), hm); m.castShadow = m.receiveShadow = true; g.add(m); if (G.bo.p.length) { g.add(new T.Mesh(G.bo.klaar(), bordMat)); } if (G.nb.p.length) g.add(new T.Mesh(G.nb.klaar(), naamMat)); if (G.ha.p.length) { const q = new T.Mesh(G.ha.klaar(), halo); q.renderOrder = 5; g.add(q); G.halo = q; } wereld.add(g); uit.wijken.push({ g, x: G.x, z: G.z, halo: G.halo }); }

  // ---------------------------------------------------------------- de grond: één vlak, de kaartplaten zeggen wat waar ligt
  const TG = tegels(); uit.kaarten = { k1: { value: kaartplaat(platen[0]) }, k2: { value: kaartplaat(platen[1]) }, stoep: { value: TG.stoep }, asfalt: { value: TG.asfalt }, gras: { value: TG.gras }, klinker: { value: TG.klinker } };
  { const g = new T.BufferGeometry(), P = [], ix = [], B = 25, punt1 = (x, z) => { P.push(x, hoogte(x, z), z); return P.length / 3 - 1; };
    for (let z = -HALF; z < HALF; z += B) for (let x = -HALF; x < HALF; x += B) { let vlak = true; for (let a = 0; a <= B && vlak; a += 1.25) for (let b = 0; b <= B; b += 1.25) if (hoogte(x + a, z + b) > .02) { vlak = false; break; } const n = vlak ? 1 : 20, s = B / n, id = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) id.push(punt1(x + i * s, z + j * s)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; ix.push(id[q], id[q + n + 1], id[q + 1], id[q + 1], id[q + n + 1], id[q + n + 2]); } }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); uit.weg = new T.MeshStandardMaterial({ roughness: .6 }); const m = new T.Mesh(g, uit.weg); m.receiveShadow = true; m.frustumCulled = false; spiegel.push(m); wereld.add(m); }
  { const g = new T.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2).translate(0, WATERPEIL, 0); uit.water = new T.MeshStandardMaterial({ color: 0x0d2622, roughness: .18 }); const m = new T.Mesh(g, uit.water); spiegel.push(m); wereld.add(m); }
  // kademuren, brugranden met lampjes
  const bruglicht = [], wb = [], km = new Hoop(), zwart = new Hoop(), leun = new Hoop(), LK = [.1, .16, .13];
  for (const k of D.kade) { const p = punt(k); for (let i = 0; i < p.length; i++) {
    let a = p[i], b = p[(i + 1) % p.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .3) continue; let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (!nat(mx + nx * 1.4, mz + nz * 1.4)) { [a, b] = [b, a]; nx = -nx; nz = -nz; }   // n wijst naar het water; vanaf het water gezien loopt de muur van a naar b
    if (Math.max(Math.abs(mx), Math.abs(mz)) > 597) continue; const n = Math.max(1, Math.round(L / 2.5)), land = (x, z) => hoogte(x - nx * .5, z - nz * .5); [a, b] = [a, b].sort(() => 0); const vv = (b[0] - a[0]) * -nz + (b[1] - a[1]) * nx; if (vv > 0) [a, b] = [b, a];
    let brug = 0; for (let j = 0; j < n; j++) { const A = [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], C = [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n], ha = land(...A), hc = land(...C), o = [nx * .06, nz * .06], Q = (q, y) => [q[0] + o[0], y, q[1] + o[1]]; km.vlak(Q(A, -2.6), Q(C, -2.6), Q(C, hc), Q(A, ha), null, [.36, .22, .18]); km.vlak([A[0] + o[0] * 2, ha - .26, A[1] + o[1] * 2], [C[0] + o[0] * 2, hc - .26, C[1] + o[1] * 2], [C[0] + o[0] * 2, hc + .07, C[1] + o[1] * 2], [A[0] + o[0] * 2, ha + .07, A[1] + o[1] * 2], null, [.72, .68, .62]);
      if (ha > .35 && hc > .35) { brug++; const I = (q, y, d) => [q[0] - nx * (.35 + d), y, q[1] - nz * (.35 + d)]; for (const [y, d] of [[1.05, .08], [.6, .05]]) { leun.vlak(I(A, ha + y - d, 0), I(C, hc + y - d, 0), I(C, hc + y, 0), I(A, ha + y, 0), null, LK); leun.vlak(I(C, hc + y - d, .05), I(A, ha + y - d, .05), I(A, ha + y, .05), I(C, hc + y, .05), null, LK); leun.vlak(I(A, ha + y, 0), I(C, hc + y, 0), I(C, hc + y, .05), I(A, ha + y, .05), null, LK); } const u = [(C[0] - A[0]) * .03, (C[1] - A[1]) * .03]; leun.vlak(I(A, ha, 0), I([A[0] + u[0], A[1] + u[1]], ha, 0), I([A[0] + u[0], A[1] + u[1]], ha + 1.05, 0), I(A, ha + 1.05, 0), null, LK); leun.vlak(I([A[0] + u[0], A[1] + u[1]], ha, .05), I(A, ha, .05), I(A, ha + 1.05, .05), I([A[0] + u[0], A[1] + u[1]], ha + 1.05, .05), null, LK); } }
    if (brug * 2.5 > 7) { const bo = Math.max(1, Math.round(L / 13)); for (let q = 0; q < bo; q++) { const t = (q + .5) / bo, cx = a[0] + (b[0] - a[0]) * t, cz = a[1] + (b[1] - a[1]) * t, r = Math.min(5, L / bo * .4), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, top = Math.min(1.9, 1.5 + hoogte(cx - nx, cz - nz) - .3), B = (w, y) => [cx + ux * w + nx * .1, y, cz + uz * w + nz * .1]; for (let i = 0; i < 10; i++) { const f = Math.PI * (1 - i / 10), g = Math.PI * (1 - (i + 1) / 10); zwart.vlak(B(Math.cos(f) * r, -1.6), B(Math.cos(g) * r, -1.6), B(Math.cos(g) * r, -1.55 + Math.sin(g) * top), B(Math.cos(f) * r, -1.55 + Math.sin(f) * top), null, [.02, .015, .02]); } for (let i = 0; i <= 12; i++) { const f = Math.PI * i / 12; bruglicht.push(new T.Vector3(...B(Math.cos(f) * (r + .3), -1.45 + Math.sin(f) * (top + .2)))); } } }
    else if (L > 17 && !brug) for (let s = 9; s < L - 8; s += 17) { const x = a[0] + (b[0] - a[0]) * s / L + nx * 2.7, z = a[1] + (b[1] - a[1]) * s / L + nz * 2.7; if (nat(x + nx * 7, z + nz * 7) && nat(x + (b[0] - a[0]) / L * 7, z + (b[1] - a[1]) / L * 7) && nat(x - (b[0] - a[0]) / L * 7, z - (b[1] - a[1]) / L * 7) && (z < -430 && x > 0 ? R() < .9 : z > 0 ? 0 : R() < .3)) wb.push({ x, z, m: zet(x, WATERPEIL, z, 0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0), k: kies(['#2f5a4c', '#7a3a2c', '#33486a', '#c9b27a', '#8a8d90', '#4a4a50']) }); }
  } }
  const VK = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); for (const q of [km, leun]) wereld.add(new T.Mesh(q.klaar(), VK)); wereld.add(new T.Mesh(zwart.klaar(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  const punten = (l, maat, kleur1) => { const g = new T.BufferGeometry().setFromPoints(l), m = new T.Points(g, new T.PointsMaterial({ map: GL, size: maat, color: kleur1, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true })); m.renderOrder = 6; m.frustumCulled = false; wereld.add(m); return m; };
  uit.brug = punten(bruglicht, .95, 0xffc27a);

  // ---------------------------------------------------------------- spoordijk, viaducten en treinen
  { const dijk = new Hoop(), sp = new Hoop(), portaal = [], TOP = 5.3, [c, x] = doek(256, 256); x.fillStyle = '#4c443e'; x.fillRect(0, 0, 256, 256); for (let k = 0; k < 2600; k++) { const v = 50 + R() * 50; x.fillStyle = `rgb(${v + 8},${v},${v - 6})`; x.fillRect(R() * 256, R() * 256, 4, 4); } for (let k = 0; k < 8; k++) { x.fillStyle = '#77695c'; x.fillRect(48, k * 32 + 8, 160, 13); } x.fillStyle = '#b9b2a8'; x.fillRect(84, 0, 7, 256); x.fillRect(165, 0, 7, 256); const rt = plaat(c); rt.wrapS = rt.wrapT = T.RepeatWrapping; uit.spoor = [];
    for (const q of D.spoor) { const br = q[0] / 10, p = punt(q.slice(1)), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const w = { p, s, L: s[s.length - 1] }; uit.spoor.push(w); const n = Math.round(w.L / 4), st = []; for (let i = 0; i <= n; i++) { const l = langs(w, w.L * i / n), v = langs(w, w.L * i / n - 5), na = langs(w, w.L * i / n + 5); let dx = na[0] - v[0], dz = na[1] - v[1]; const g = Math.hypot(dx, dz) || 1; st.push([l[0], l[1], dx / g, dz / g]); }
      const B = (e, d, y) => [e[0] - e[3] * d, y, e[1] + e[2] * d], h1 = br / 2, h2 = br / 2 - 1.6;
      for (let i = 0; i < n; i++) { const e = st[i], f = st[i + 1], mx = (e[0] + f[0]) / 2, mz = (e[1] + f[1]) / 2, K = kleur(mx, mz), op = !(K[3] > 127), banen = Math.max(1, Math.round((br - 3) / 5)), b0 = -(banen * 4.6) / 2; if (Math.abs(mx) > 604 || Math.abs(mz) > 604) continue;
        dijk.vlak(B(f, -h2, TOP), B(e, -h2, TOP), B(e, h2, TOP), B(f, h2, TOP), null, [.16, .15, .14]);
        for (const z of [-1, 1]) { const a = z > 0 ? e : f, b = z > 0 ? f : e; if (op) { dijk.vlak(B(b, z * h2, TOP - 1.1), B(a, z * h2, TOP - 1.1), B(a, z * h2, TOP + .3), B(b, z * h2, TOP + .3), null, [.3, .36, .38]); } else dijk.vlak(B(b, z * h1, 0), B(a, z * h1, 0), B(a, z * h2, TOP), B(b, z * h2, TOP), null, [.09, .15, .06]); }
        if (op) dijk.vlak(B(e, -h2, TOP - 1.1), B(f, -h2, TOP - 1.1), B(f, h2, TOP - 1.1), B(e, h2, TOP - 1.1), null, [.12, .13, .14]);
        else for (const [j, g] of [[i - 1, e], [i + 1, f]]) { const r = st[j]; if (!r) continue; const k2 = kleur((r[0] + g[0]) / 2, (r[1] + g[1]) / 2); if (!(k2[3] > 127)) { const om = j > i; const Z = [B(g, -h1, 0), B(g, h1, 0), B(g, h2, TOP), B(g, -h2, TOP)]; dijk.vlak(...Z, null, [.42, .3, .25]); dijk.vlak(Z[1], Z[0], Z[3], Z[2], null, [.42, .3, .25]); } }
        for (let b = 0; b < banen; b++) { const d0 = b0 + b * 4.6; const t0 = i * 1.0, L0 = sp.u.length; sp.vlak(B(f, d0, TOP + .04), B(e, d0, TOP + .04), B(e, d0 + 4.6, TOP + .04), B(f, d0 + 4.6, TOP + .04)); const uv = [[0, 1], [0, 0], [1, 0], [0, 1], [1, 0], [1, 1]]; uv.forEach(([a, v], k) => { sp.u[L0 + k * 2] = a; sp.u[L0 + k * 2 + 1] = v; }); }
        if (i % 11 === 5) for (const z of [-1, 1]) portaal.push([B(e, z * (h2 - .3), TOP), e, h2]); }
    }
    const dm = new T.Mesh(dijk.klaar(), VK); dm.castShadow = dm.receiveShadow = true; wereld.add(dm); wereld.add(new T.Mesh(sp.klaar(), new T.MeshLambertMaterial({ map: rt, side: T.DoubleSide })));
    const pd = []; for (const [p, e, h2] of portaal) { pd.push([new T.BoxGeometry(.25, 7, .25).translate(p[0], p[1] + 3.5, p[2]), '#59615f']); const vv = Math.atan2(-e[2], -e[3]); pd.push([new T.BoxGeometry(h2 * 2, .25, .25), '#59615f', zet(e[0], TOP + 6.8, e[1], 0, Math.atan2(-e[2], -e[3]), 0)]); } if (pd.length) wereld.add(new T.Mesh(plak(pd), new T.MeshLambertMaterial({ vertexColors: true })));
    uit.treinen = [[0, 1, 22, 2.4], [0, 2, -20, -2.4], [0, 2, 24, 7]].map(([a, b, v, d], i) => { const p = [...uit.spoor[a].p, ...uit.spoor[b].p.slice(1)], s = [0]; for (let j = 1; j < p.length; j++) s.push(s[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); const bak = []; for (let j = 0; j < 5; j++) { const g = new T.Mesh(plak([[new T.BoxGeometry(2.8, 2.9, 24).translate(0, 2.1, 0), '#f2b81e'], [new T.BoxGeometry(2.84, .7, 24.1).translate(0, 1, 0), '#1d3f8f'], [new T.BoxGeometry(2.4, .5, 23).translate(0, 3.7, 0), '#8d9296']]), new T.MeshLambertMaterial({ vertexColors: true })), r = new T.Mesh(new T.BoxGeometry(2.88, .85, 22), new T.MeshBasicMaterial({ color: 0xffd9a0 })); r.position.y = 2.55; g.add(r); wereld.add(g); bak.push(g); } return { w: { p, s, L: s[s.length - 1] }, v, d, s: i * 260, bak }; }); }

  // ---------------------------------------------------------------- losse dingen: alleen wat dichtbij staat wordt getekend
  const groepen = [], nul = new T.Matrix4().makeScale(0, 0, 0), kk = new T.Color(), LM = () => new T.MeshLambertMaterial({ vertexColors: true });
  const veel = (geo, lijst, max, ver, mat, schaduw = true, metKleur = true) => { const m = new T.InstancedMesh(geo, mat || LM(), max); m.castShadow = schaduw; m.frustumCulled = false; if (metKleur) for (let i = 0; i < max; i++) m.setColorAt(i, kk.set('#fff')); m.count = 0; wereld.add(m); const g = { m, lijst, max, ver, wie: [] }; groepen.push(g); return g; };
  const bol = (r, x, y, z) => new T.IcosahedronGeometry(r, 1).translate(x, y, z), doos = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z), wiel = (r, b, x, y, z) => new T.CylinderGeometry(r, r, b, 12).rotateX(Math.PI / 2).translate(x, y, z);
  const boom = D.bomen.map(([x, z, t]) => { const s = tussen(.85, 1.35); return { x, z, t, m: zet(x, 0, z, 0, R() * 6, 0).scale(new T.Vector3(s, s * tussen(.95, 1.25), s)), k: kies(['#c8823a', '#a86a30', '#8a8a3a', '#d09a44', '#7a8a3a', '#b0702a']) }; });
  veel(plak([[new T.CylinderGeometry(.13, .22, 4.2, 6).translate(0, 2.1, 0), '#4a382c'], [bol(1.75, 0, 5.4, 0), '#ffffff'], [bol(1.25, 1.1, 4.6, .4), '#e2e2e2'], [bol(1.3, -.9, 4.9, -.7), '#efefef'], [bol(1.05, .1, 6.8, .3), '#ffffff']]), boom, 420, 230);
  const paal = D.lampen.map(([x, z, y]) => ({ x, z, m: zet(x, hoogte(x, z), z, 0, y, 0) })), hang = 4.9;
  veel(plak([[new T.CylinderGeometry(.05, .09, 5, 6).translate(0, 2.5, 0), '#26302d'], [new T.CylinderGeometry(.14, .17, .7, 6).translate(0, .35, 0), '#26302d'], [doos(.07, .07, .9, 0, 5, .45), '#26302d'], [new T.CylinderGeometry(.09, .27, .16, 8).translate(0, 5, .95), '#26302d']]), paal, 260, 190, null, false, false);
  uit.kap = new T.MeshBasicMaterial({ color: 0xffe0a8 }); veel(new T.SphereGeometry(.2, 8, 5).scale(1, .6, 1).translate(0, 4.88, .95), paal, 260, 190, uit.kap, false, false);
  const bolP = D.lampen.map(([x, z, y]) => new T.Vector3(x + Math.sin(y) * .95, hang, z + Math.cos(y) * .95)); uit.gloed = punten(bolP, 4.6, 0xffa850);
  uit.plas = new T.MeshBasicMaterial({ map: GL, color: 0xff9e48, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .4 }); const plasG = veel(new T.PlaneGeometry(11.5, 11.5).rotateX(-Math.PI / 2).translate(0, .06, 1.6), paal, 90, 85, uit.plas, false, false); plasG.m.renderOrder = 4; uit.plasMesh = plasG.m;
  const AUTO = plak([[doos(3.9, .62, 1.7, 0, .62, 0), '#ffffff'], [doos(2.1, .56, 1.5, -.15, 1.18, 0), '#1c2430'], [doos(1.8, .08, 1.44, -.15, 1.49, 0), '#ffffff'], ...[-1.2, 1.2].flatMap(x => [-.76, .76].map(z => [wiel(.33, .2, x, .33, z), '#111111'])), [doos(.06, .14, 1.3, -1.97, .7, 0), '#ff3a2a'], [doos(.06, .14, 1.3, 1.97, .7, 0), '#fff0c0'], [doos(.05, .16, .6, 1.98, .42, 0), '#f2c21e']]), LAK = ['#7a1f2a', '#24435e', '#c9c4b8', '#2a2d33', '#3d5a48', '#a8acb0', '#17181c', '#dcdad4', '#5a6a7a'];
  uit.geparkeerd = D.autos.map(([x, z, y]) => ({ x, z, y, m: zet(x, 0, z, 0, y - Math.PI / 2, 0), k: kies(LAK) })); veel(AUTO, uit.geparkeerd, 330, 130);
  uit.verkeer = []; uit.verkeerMesh = new T.InstancedMesh(AUTO, LM(), 34); uit.verkeerMesh.frustumCulled = false; uit.verkeerMesh.castShadow = true; for (let i = 0; i < 34; i++) uit.verkeerMesh.setColorAt(i, kk.set(kies([...LAK, '#e8b21e']))); wereld.add(uit.verkeerMesh);
  // marktkramen op de Dappermarkt
  const waar = ['#e8762a', '#c8322a', '#7ab83a', '#f2d23a', '#8a3a8a', '#e8a8b8', '#d8c8a8'], kraamG = kl2 => plak([[doos(3.1, .08, 1.5, 0, .92, 0), '#8a6a48'], [doos(3.1, .85, .05, 0, .5, .74), '#3a5a8a'], ...[-1.5, 1.5].flatMap(x => [-.8, .9].map(z => [doos(.06, 2.5, .06, x, 1.25, z), '#9a9a9a'])), ...[0, 1, 2, 3, 4, 5].map(i => [doos(.56, .05, 2.6, -1.4 + i * .56, 2.55, .2).applyMatrix4(zet(0, 0, 0, .1, 0, 0)), i % 2 ? '#ffffff' : kl2]), ...[0, 1, 2, 3, 4].flatMap(i => [0, 1].map(j => [doos(.5, .22, .5, -1.2 + i * .6, 1.08, -.3 + j * .6), waar[(i * 3 + j * 2) % 7]]))]);
  const kr = D.kramen.map(([x, z, y], i) => ({ x, z, m: zet(x, 0, z, 0, y, 0), i })); ['#c8322a', '#2a7a4a', '#2a5a9a'].forEach((k, j) => veel(kraamG(k), kr.filter(q => q.i % 3 === j), 60, 150, null, true, false));
  uit.peer = punten(D.kramen.flatMap(([x, z, y]) => [-1, 1].map(s => new T.Vector3(x + Math.cos(y) * s + Math.sin(y) * .6, 2.35, z - Math.sin(y) * s + Math.cos(y) * .6))), 1.5, 0xffcf80);
  // fietsen in rijen, vallen om als dominostenen
  const lijn = (a, b, d) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new T.CylinderGeometry(d, d, v.length(), 4); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
  const fiets = plak([[new T.TorusGeometry(.33, .025, 3, 11).translate(-.52, .34, 0), '#1a1a1a'], [new T.TorusGeometry(.33, .025, 3, 11).translate(.52, .34, 0), '#1a1a1a'], [lijn([-.52, .34, 0], [-.18, .34, 0], .022), '#fff'], [lijn([-.18, .34, 0], [-.28, .92, 0], .022), '#fff'], [lijn([-.18, .34, 0], [.34, .82, 0], .024), '#fff'], [lijn([-.26, .8, 0], [.33, .86, 0], .022), '#fff'], [lijn([.52, .34, 0], [.32, 1.02, 0], .022), '#fff'], [lijn([.22, 1.04, -.27], [.22, 1.04, .27], .02), '#222'], [doos(.24, .06, .15, -.3, .95, 0), '#2a1c14']]);
  D.fietsen.forEach(([x, z, y, n], rij) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .56, X = x + Math.sin(y - Math.PI / 2) * o, Z = z + Math.cos(y - Math.PI / 2) * o, w = y - Math.PI / 2; uit.fietsen.push({ x: X, z: Z, yaw: w, rij, i, val: 0, snel: 0, kant: 0, m: zet(X, 0, Z, 0, w, 0), k: kies(['#b8322a', '#2a5a8a', '#1c1c1e', '#3a6a4a', '#c9a23a', '#d8d4c8', '#7a3a6a', '#1c1c1e', '#3a3a3e']) }); } });
  uit.fietsG = veel(fiets, uit.fietsen, 420, 62, null, false);
  veel(plak([[doos(13, .9, 3.4, 0, .3, 0), '#2a2522'], [doos(10.5, 1.5, 2.9, -.5, 1.45, 0), '#ffffff'], [doos(11, .12, 3.2, -.5, 2.25, 0), '#33302e'], ...[-4, -2, 0, 2, 4].map(x => [doos(1.1, .6, 2.96, x - .5, 1.5, 0), '#ffc56a'])]), wb, 120, 260);
  // muziektent in het Oosterpark
  { const g = new T.Mesh(plak([[new T.CylinderGeometry(6, 6.3, .9, 10).translate(0, .45, 0), '#b9ad92'], ...Array.from({ length: 10 }, (_, i) => [new T.CylinderGeometry(.12, .12, 4, 6).translate(Math.sin(i * .628) * 5.3, 2.9, Math.cos(i * .628) * 5.3), '#e9dfc8']), [new T.ConeGeometry(6.6, 2.6, 10).translate(0, 6.1, 0), '#4a6a62'], [new T.SphereGeometry(.5, 8, 6).translate(0, 7.6, 0), '#ffd23f']]), LM()); g.position.set(-236, 0, 104); g.castShadow = true; wereld.add(g); }
  // tram en rondvaartboten
  { const g = uit.tram = new T.Group(); for (let i = 0; i < 3; i++) { const b = new T.Mesh(plak([[doos(2.4, 2.7, 8.6, 0, 1.75, 0), '#e8ecef'], [doos(2.44, .6, 8.7, 0, .7, 0), '#1d5fae'], [doos(2.2, .3, 8.2, 0, 3.2, 0), '#9aa0a4']]), LM()), r = new T.Mesh(new T.BoxGeometry(2.46, 1.05, 8), new T.MeshBasicMaterial({ color: 0xffe2b0 })); r.position.y = 2.1; b.add(r); g.add(b); } wereld.add(g); }
  uit.boten = [[[-600, -28], [-470, -40], [-395, -150], [-350, -168], [-245, -190], [-80, -330], [62, -470]], [[80, -520], [260, -515], [420, -505], [600, -512]]].map((p, i) => { const g = new T.Group(), m = new T.Mesh(plak([[doos(16, .8, 3.6, 0, .35, 0), '#e8e2d4'], [doos(16, .16, 3.66, 0, .55, 0), '#b8322a'], [doos(13, .1, 3.3, -.4, 2.1, 0), '#e8e2d4']]), LM()), gl = new T.Mesh(new T.BoxGeometry(13, 1.2, 3.2).translate(-.4, 1.4, 0), new T.MeshBasicMaterial({ color: 0xffb860, transparent: true, opacity: .62 })); g.add(m, gl); wereld.add(g); const s = [0]; for (let j = 1; j < p.length; j++) s.push(s[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); return { g, w: { p, s, L: s[s.length - 1] }, s: 200, v: 2.6 }; });
  // politie: twee wagens met zwaailicht, alleen in het laatste level
  uit.politie = [0, 1, 2].map(() => { const g = new T.Group(), m = new T.Mesh(plak([[doos(1.7, .62, 3.9, 0, .62, 0), '#f4f6f8'], [doos(1.74, .2, 3.6, 0, .62, 0), '#1d4fc8'], [doos(1.5, .56, 2.1, 0, 1.18, -.15), '#141c28'], [doos(1.44, .08, 1.8, 0, 1.49, -.15), '#f4f6f8'], ...[-1.2, 1.2].flatMap(z => [-.76, .76].map(x => [new T.CylinderGeometry(.33, .33, .2, 12).rotateZ(Math.PI / 2).translate(x, .33, z), '#111111']))]), LM()), z = new T.Sprite(new T.SpriteMaterial({ map: GL, color: 0x3a7aff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); z.position.y = 1.75; z.scale.setScalar(4); g.add(m, z); g.visible = false; wereld.add(g); return { g, z, x: 0, z0: 0, yaw: 0, v: 0, aan: false }; });
  const bodem = new T.Mesh(new T.CircleGeometry(900, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x120c1c })); bodem.position.y = -2.7; wereld.add(bodem); uit.bodem = bodem;
  // voetgangers
  const jas = ['#d8443a', '#3a6ad8', '#e8b83a', '#3a9a6a', '#8a4ad0', '#e87aa8', '#e8e4d8', '#38383f'], huid = ['#d9a57e', '#8a5a3c', '#5a3826', '#c08a62']; uit.mensen = []; for (let i = 0; i < 60; i++) uit.mensen.push({ w: null, s: 0, o: 0, v: tussen(.8, 1.5), fase: R() * 6, op: 0, dx: 0, dz: 0, sx: 0, sz: 0, x: 9999, z: 9999 });
  uit.mensMesh = new T.InstancedMesh(plak([[new T.CapsuleGeometry(.21, .5, 3, 8).translate(0, 1.12, 0), '#ffffff'], [new T.SphereGeometry(.16, 8, 6).translate(0, 1.72, 0), '#c08a62'], [doos(.14, .75, .16, -.1, .4, 0), '#26262e'], [doos(.14, .75, .16, .1, .4, 0), '#26262e']]), LM(), 60); uit.mensMesh.frustumCulled = false; uit.mensMesh.castShadow = true; for (let i = 0; i < 60; i++) uit.mensMesh.setColorAt(i, kk.set(kies(jas))); wereld.add(uit.mensMesh);

  // botsen: vakken van 8 m met palen, bomen, auto's en kramen
  const bots = new Map(), bk = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8), voeg = (x, z, r) => { const k = bk(x, z); let l = bots.get(k); if (!l) bots.set(k, l = []); l.push([x, z, r]); };
  for (const b of boom) if (!b.t) voeg(b.x, b.z, .4); for (const l of paal) voeg(l.x, l.z, .2); for (const a of uit.geparkeerd) for (const o of [-1.25, 0, 1.25]) voeg(a.x + Math.sin(a.y) * o, a.z + Math.cos(a.y) * o, .88); for (const [x, z, y] of D.kramen) for (const o of [-1.1, 0, 1.1]) voeg(x + Math.cos(y) * o, z - Math.sin(y) * o, .7); for (let i = 0; i < 12; i++) voeg(-236 + Math.sin(i * .5236) * 4.6, 104 + Math.cos(i * .5236) * 4.6, 1.6);
  uit.botsen = (x, z) => { const l = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = bots.get(bk(x + i * 8, z + j * 8)); if (q) l.push(...q); } return l; };
  /** Zet de losse dingen rond de speler klaar; ver = hoeveel van het zicht dit toestel aankan (0..1). */
  uit.naderen = (x, z, ver) => {
    for (const g of groepen) { const v = g.ver * (g.ver > 90 ? ver : Math.max(ver, .7)), l = []; for (const q of g.lijst) { const a = Math.abs(q.x - x), b = Math.abs(q.z - z); if (a < v && b < v) { const d = a * a + b * b; if (d < v * v) l.push([d, q]); } } if (l.length > g.max) { l.sort((a, b) => a[0] - b[0]); l.length = g.max; } l.forEach(([, q], i) => { g.m.setMatrixAt(i, q.m); q.n = i; if (g.m.instanceColor && q.k) g.m.setColorAt(i, kk.set(q.k)); }); for (const q of g.wie) if (!l.some(([, w]) => w === q)) q.n = -1; if (g === uit.fietsG) g.wie = l.map(q => q[1]); g.m.count = l.length; g.m.instanceMatrix.needsUpdate = true; if (g.m.instanceColor) g.m.instanceColor.needsUpdate = true; }
    const zicht = 340 * ver + 60; for (const w of uit.wijken) { const d = Math.hypot(Math.max(0, Math.abs(w.x - x) - 60), Math.max(0, Math.abs(w.z - z) - 60)); w.g.visible = d < zicht; }
  };
  return uit;
}

// ------------------------------------------------------------------ de scooter met koerier; vooruit = +z
export function bouwScooter(GL) {
  const g = new T.Group(), romp = new T.Group(), doos = (w, h, d, x, y, z, rx = 0) => new T.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), wl = z => new T.CylinderGeometry(.24, .24, .12, 14).rotateZ(Math.PI / 2).translate(0, .24, z), cap = (r, l, x, y, z, rx = 0, rz = 0) => new T.CapsuleGeometry(r, l, 3, 8).rotateX(rx).rotateZ(rz).translate(x, y, z);
  const Z = '#ff3f7a', C = '#f4e9d8', D = '#1a1a20', J = '#ffb52e', B = '#28324e';
  const m = new T.Mesh(plak([[wl(.68), D], [wl(-.58), D], [doos(.34, .1, .8, 0, .3, .1), D], [doos(.4, .62, .1, 0, .64, .5, -.22), Z], [doos(.3, .16, .3, 0, .47, .66), Z], [doos(.36, .34, .82, 0, .56, -.45), Z], [doos(.32, .1, .74, 0, .78, -.36), D], [doos(.08, .5, .08, 0, 1, .46, -.2), D], [doos(.66, .05, .05, 0, 1.17, .42), D], [doos(.2, .16, .12, 0, 1.08, .5), C],
    [doos(.44, .36, .42, 0, 1.0, -.84), J], [doos(.46, .06, .44, 0, 1.2, -.84), C], [doos(.26, .13, .01, 0, 1.0, -1.056), C],
    [new T.CapsuleGeometry(.17, .36, 3, 10).scale(1.28, 1, 1).rotateX(.12).translate(0, 1.2, -.26), B], [doos(.3, .05, .02, 0, 1.32, -.44), J], [cap(.075, .36, -.13, .84, 0, 1.45), D], [cap(.075, .36, .13, .84, 0, 1.45), D], [cap(.07, .3, -.13, .56, .2), D], [cap(.07, .3, .13, .56, .2), D], [cap(.06, .42, -.25, 1.24, .1, 1.35, .1), B], [cap(.06, .42, .25, 1.24, .1, 1.35, -.1), B],
    [new T.SphereGeometry(.19, 14, 10).translate(0, 1.66, -.2), C], [doos(.26, .12, .06, 0, 1.65, -.03), D], [doos(.05, .12, .4, 0, 1.82, -.2), Z]]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .05 }));
  m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * .22;\n#include <opaque_fragment>'); };
  m.castShadow = true; romp.add(m);
  const licht = (x, y, z, s, k) => { const q = new T.Sprite(new T.SpriteMaterial({ map: GL, color: k, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); q.position.set(x, y, z); q.scale.setScalar(s); romp.add(q); return q; };
  licht(0, .82, .6, .7, 0xfff2c8); const rem = licht(0, .66, -.92, .55, 0xff2030);
  const lens = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: 0xffffe8 })); lens.position.set(0, .82, .57); romp.add(lens); const achter = new T.Mesh(new T.BoxGeometry(.2, .07, .04), new T.MeshBasicMaterial({ color: 0xff2030 })); achter.position.set(0, .66, -.87); romp.add(achter);
  g.add(romp); return { g, romp, rem, verf(k) { m.material.color.setScalar(k); } };
}
