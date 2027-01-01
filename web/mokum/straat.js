/* Mokum bij Nacht — de straat zelf: de rijbaan en het fietspad laag, de stoep een rand hoger, met trottoirbanden, strepen en zebra's.
   En langs het water: de echte boten en steigers (plek en maat uit de hoogtekaart van Nederland). */
import * as T from './three.js';
import { plak, zet } from './model.js';
import { buis } from './wagen.js';
import { D, DEEL, HALF, OOST, HZ, ZZ, WATERPEIL, STOEP, hoogte, erin, rijbaan, fietspad, trambaan, vaarbaar, versper, langs, toeval } from './stad.js';

const R = toeval(77), kies = l => l[Math.floor(R() * l.length)];
/** Eigen bakje voor losse vlakken met een kleur; tekent per stuk van 200 m. */
class Bak {
  constructor() { this.m = new Map(); }
  vak(x, z) { const k = Math.floor((x + HALF) / 200) * 100 + Math.floor((z + HZ) / 200); let b = this.m.get(k); if (!b) this.m.set(k, b = { p: [], n: [], i: [] }); return b; }
  /** Strook langs a-b: vier hoogtepunten dwars erop, elk stuk met zijn eigen kant van het licht. */
  strook(a, b, pr) { const v = this.vak(a[0], a[2]), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l; for (let k = 1; k < pr.length; k++) { const [o0, h0] = pr[k - 1], [o1, h1] = pr[k], q = Math.hypot(o1 - o0, h1 - h0) || 1, up = (o1 - o0) / q, zij = -(h1 - h0) / q, s = v.p.length / 3; for (const [e, o, h] of [[a, o0, h0], [b, o0, h0], [b, o1, h1], [a, o1, h1]]) { v.p.push(e[0] + nx * o, e[1] + h, e[2] + nz * o); v.n.push(nx * zij, up, nz * zij); } v.i.push(s, s + 1, s + 2, s, s + 2, s + 3); } }
  plat(q, h) { const v = this.vak(q[0][0], q[0][1]), s = v.p.length / 3; for (const [x, z] of q) { v.p.push(x, hoogte(x, z) + h, z); v.n.push(0, 1, 0); } v.i.push(s, s + 1, s + 2, s, s + 2, s + 3); }
  klaar(wereld, mat, uit) { for (const b of this.m.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setIndex(b.i); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.receiveShadow = true; wereld.add(m); uit.push(m); } this.m = null; }
}

/** De grond: per deel van de kaart één laag voor de rijbaan en één voor de stoep. Welke waar te zien is, zegt de kaartplaat (zie glans in spel.js). */
export function bouwGrond(wereld, spiegel, uit) {
  uit.grond = []; const B = 26;
  DEEL.forEach((d, nr) => {
    const hopen = new Map(), rij = (van, tot) => { const l = []; for (let v = van; v < tot - .01; v += B) l.push([v, Math.min(tot, v + B)]); return l; };
    const X = [...(nr < 2 ? rij(d.x - 104, d.x) : []), ...rij(d.x, d.x + d.bx), ...(nr < 2 ? rij(d.x + d.bx, d.x + d.bx + 104) : [])], Z = [...(nr ? [] : rij(d.z - 78, d.z)), ...rij(d.z, d.z + d.bz), ...(nr ? [] : rij(d.z + d.bz, d.z + d.bz + 104))];
    for (const [z0, z1] of Z) for (const [x0, x1] of X) {
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (DEEL.some(o => o !== d && mx > o.x - 1 && mx < o.x + o.bx + 1 && mz > o.z && mz < o.z + o.bz)) continue;
      let vlak = true; for (let a = x0; a <= x1 && vlak; a += 2) for (let b = z0; b <= z1; b += 2) if (hoogte(a, b) > .02) { vlak = false; break; }
      const n = vlak ? 1 : 16, k = vlak ? 'vlak' : Math.floor(mx / 180) + ',' + Math.floor(mz / 180), id = []; if (!hopen.has(k)) hopen.set(k, { P: [], ix: [] }); const { P, ix } = hopen.get(k), pt = (x, z) => { P.push(x, hoogte(x, z), z); return P.length / 3 - 1; }; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) id.push(pt(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * j / n)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; ix.push(id[q], id[q + n + 1], id[q + 1], id[q + 1], id[q + n + 1], id[q + n + 2]); }
    }
    // de vlakke stukken zijn één plaat; bruggen en hellingen liggen per wijk, zodat alleen getekend wordt wat in beeld is
    const M = [0, 1].map(hoog => { const mat = new T.MeshStandardMaterial({ roughness: .6, side: T.DoubleSide, shadowSide: T.FrontSide }); uit.grond.push({ mat, nr, hoog }); return mat; });
    for (const [k, { P, ix }] of hopen) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); for (const hoog of [0, 1]) { const m = new T.Mesh(g, M[hoog]); m.position.y = hoog * STOEP; m.receiveShadow = true; m.frustumCulled = k !== 'vlak'; m.renderOrder = hoog ? -2 : -1; spiegel.push(m); wereld.add(m); } }
  });
}

/** Trottoirbanden langs elke rand tussen straat en stoep. */
export function bouwRanden(wereld, uit) {
  const bak = new Bak(); let kant = 0; const lijnen = D.randen.map(q => { const p = [[q[0] * .05, q[1] * .05]]; for (let i = 2; i < q.length; i += 2) p.push([p[p.length - 1][0] + q[i] * .05, p[p.length - 1][1] + q[i + 1] * .05]); return p; });
  for (const p of lijnen.slice(0, 400)) for (let i = 1; i < p.length; i += 7) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b) || 1, x = (a + c) / 2, z = (b + d) / 2, nx = -(d - b) / l, nz = (c - a) / l; kant += (rijbaan(x + nx, z + nz) ? -1 : 1) + (rijbaan(x - nx, z - nz) ? 1 : -1); }
  const k = kant > 0 ? 1 : -1, pr = [[-.02, -.02], [0, STOEP - .012], [.018, STOEP + .006], [.17, STOEP + .006], [.176, STOEP - .03]];
  for (const l of lijnen) { const p = k > 0 ? l : l.reverse(); for (let i = 1; i < p.length; i++) { let [a, b] = p[i - 1]; const [c, d] = p[i], L = Math.hypot(c - a, d - b), n = hoogte(a, b) > .02 || hoogte(c, d) > .02 || hoogte((a + c) / 2, (b + d) / 2) > .02 ? Math.ceil(L / 1.3) : 1; for (let j = 1; j <= n; j++) { const e = p[i - 1][0] + (c - p[i - 1][0]) * j / n, f = p[i - 1][1] + (d - p[i - 1][1]) * j / n; bak.strook([a, hoogte(a, b), b], [e, hoogte(e, f), f], pr); a = e; b = f; } } }
  D.randen = null; uit.randen = []; bak.klaar(wereld, uit.randMat = new T.MeshStandardMaterial({ color: 0xa9a59c, roughness: .78, side: T.DoubleSide }), uit.randen);
}

/** Witte strepen op het asfalt: middenstreep, zebra vlak voor een kruising, haaientanden waar een zijstraat uitkomt. */
export function bouwStrepen(wereld, uit) {
  const bak = new Bak(), H = .012, vrij = (x, z) => rijbaan(x, z) && !fietspad(x, z) && !trambaan(x, z), blok = (x, z, dx, dz, l, b) => { const a = dx * l / 2, c = dz * l / 2, e = -dz * b / 2, f = dx * b / 2; bak.plat([[x - a - e, z - c - f], [x - a + e, z - c + f], [x + a + e, z + c + f], [x + a - e, z + c - f]], H); };
  const zebras = [];
  for (const w of D.rij) {
    if (w.groot && w.half > 2.7) for (let s = 7; s < w.L - 7; s += 6) { const [x, z, dx, dz] = langs(w, s); if (vrij(x, z) && vrij(x - dz * 1.6, z + dx * 1.6) && vrij(x + dz * 1.6, z - dx * 1.6)) blok(x, z, dx, dz, 2.6, .11); }
    if (w.L > 34 && w.half > 1.9) for (const s of [6.5, w.L - 6.5]) {
      const [x, z, dx, dz] = langs(w, s); if (zebras.some(q => Math.hypot(q[0] - x, q[1] - z) < 26)) continue; let a = 0, b = 0; while (a < 9 && rijbaan(x - dz * a, z + dx * a)) a += .2; while (b < 9 && rijbaan(x + dz * b, z - dx * b)) b += .2;
      if (w.groot) { if (a + b > 11 || a > 8 || b > 8) continue; zebras.push([x, z]); for (let o = -b + .35; o < a - .3; o += .95) { const X = x - dz * o, Z = z + dx * o; if (vrij(X, Z) && vrij(X + dx * 1.3, Z + dz * 1.3) && vrij(X - dx * 1.3, Z - dz * 1.3)) blok(X, Z, dx, dz, 3, .5); } }
    }
  }
  // blokjes langs de oversteek van een fietspad, en een fiets op het rood
  for (const [ax, az, bx, bz, l, r] of D.oversteek || []) { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; for (let s = .5; s < L - .3; s += 1.1) for (const o of [l + .28, -r - .28]) { const x = ax + dx * s - dz * o, z = az + dz * s + dx * o; if (rijbaan(x, z) && !fietspad(x, z) && !trambaan(x, z)) blok(x, z, dx, dz, .5, .5); } }
  const RAD = Array.from({ length: 10 }, (_, i) => [Math.cos(i * .628), Math.sin(i * .628)]), lijn = (x, z, dx, dz, a, b) => { const P = q => [x + dx * q[0] - dz * q[1], z + dz * q[0] + dx * q[1]], A = P(a), B = P(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]); blok((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (B[0] - A[0]) / l, (B[1] - A[1]) / l, l + .05, .07); };
  for (const w of D.fietspad) for (let s = 9; s < w.L - 4; s += 46) { const [x, z, dx, dz] = langs(w, s); if (![[1, .5], [1, -.5], [-1, .5], [-1, -.5]].every(([a, b]) => fietspad(x + dx * a - dz * b, z + dz * a + dx * b))) continue; const X = dx, Z = dz, V = (a, b) => [b * 1.05 - .1, a * 1.05];   // de fiets staat dwars op de rijrichting, zoals hij op straat geverfd is
    for (const c of [-.42, .42]) RAD.forEach((q, i) => { const n = RAD[(i + 1) % 10]; lijn(x, z, X, Z, V(c + q[0] * .25, q[1] * .25), V(c + n[0] * .25, n[1] * .25)); }); for (const [a, b] of [[[-.42, 0], [-.18, .42]], [[-.18, .42], [.3, .42]], [[.3, .42], [0, 0]], [[0, 0], [-.42, 0]], [[-.18, .42], [0, 0]], [[.42, 0], [.27, .58]], [[.18, .6], [.34, .58]], [[-.3, .5], [-.1, .5]]]) lijn(x, z, X, Z, V(...a), V(...b)); }
  uit.strepen = []; uit.zebras = zebras; bak.klaar(wereld, new T.MeshStandardMaterial({ color: 0xd8d6cc, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }), uit.strepen); for (const m of uit.strepen) m.renderOrder = 0;
}

/** Iemand op een fiets: lijf los van de fiets, zodat de fiets zijn eigen kleur krijgt. */
export const fietserslijf = (zitter, o) => zitter(o).rotateX(.18).translate(0, .5, -.16).rotateY(Math.PI / 2);

const doos = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
/** De echte boten: [x, z, richting, lengte, breedte, hoogte]. Klein = sloep, breed = woonark, lang = oud vrachtschip. Alle modellen 10 lang en 3 breed; elke boot rekt mee. */
export function bouwBoten(veel, lak) {
  const romp = (h, k, dek, punt = 1) => { const st = [[-5, .55, .8], [-4.6, .82, 1], [-3, 1, 1], [1.6, 1, 1], [3.4, .78, 1.03], [4.5, .36, 1.12], [5, .04, 1.2]].map(([x, b, y]) => [x, 1 - (1 - b) * punt, y * h]), p = [], ix = [], n = 9; for (const [x, b, y] of st) for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, c = Math.cos(a), s = Math.sin(a); p.push(x, y - Math.pow(s, .5) * (y + .35), Math.sign(c) * Math.pow(Math.abs(c), .55) * 1.5 * b); } for (let j = 0; j < st.length - 1; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const d = [], dx = []; st.forEach(([x, b, y]) => d.push(x, y - .06, -1.46 * b, x, y - .06, 1.46 * b)); for (let j = 0; j < st.length - 1; j++) { const q = j * 2; dx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(d, 3)); e.setIndex(dx); e.computeVertexNormals(); return [[g.toNonIndexed(), k], [e.toNonIndexed(), dek]]; };
  const schoon = l => l.map(([g, k, m]) => { g.deleteAttribute && g.deleteAttribute('uv'); return [g, k, m, { vast: k !== '#ffffff' }]; });   // alleen wit krijgt de kleur van de boot
  const raam = (x0, x1, n, y, b, h, l) => Array.from({ length: n }, (_, i) => [doos(l, h, b, x0 + (x1 - x0) * i / Math.max(1, n - 1), y, 0), '#ffc56a']);
  const M = {
    sloep: [plak(schoon([...romp(.55, '#ffffff', '#8a6a48'), [doos(2, .1, 2.4, -2.6, .62, 0), '#6a4a30'], [doos(1.6, .1, 2.6, .6, .62, 0), '#6a4a30'], [doos(.5, .5, .8, -4.6, .8, 0), '#26282c']])), null],
    ark: [plak(schoon([[doos(10, .8, 3, 0, .1, 0), '#3a3632'], [doos(8.8, 1.7, 2.6, -.2, 1.3, 0), '#ffffff'], [doos(9.1, .12, 2.85, -.2, 2.2, 0), '#33302e'], [doos(.8, .5, .7, 2.6, 2.5, .5), '#2f4a2c'], [doos(.25, .6, .25, -3, 2.5, -.5), '#5a4a44']])), plak(raam(-3.8, 3.2, 5, 1.45, 2.64, .8, .95))],
    schip: [plak(schoon([...romp(1.05, '#ffffff', '#5a4a3a', 1), [doos(5.2, .55, 2.1, .6, 1.25, 0), '#4a4440'], [doos(4.9, .1, 2.25, .6, 1.56, 0), '#2a2826'], [doos(1.5, 1.15, 1.9, -3.4, 1.55, 0), '#e6dfcc'], [doos(1.75, .1, 2.15, -3.4, 2.16, 0), '#6a4028'], [new T.CylinderGeometry(.05, .07, 3.4, 8).translate(2.9, 2.6, 0), '#7a5230'], [doos(.3, .25, .5, 4.2, 1.35, 0), '#1c1c1e']])), plak([...raam(-1.3, 2.5, 6, 1.25, 2.14, .2, .24), [doos(1.1, .5, 1.94, -3.4, 1.75, 0), '#ffc56a'], [doos(1.54, .5, 1.5, -3.4, 1.75, 0), '#ffc56a']])]
  };
  const soort = b => b[3] < 9.5 ? 'sloep' : b[4] > 3.6 && b[3] / b[4] < 4.3 && b[3] < 24 ? 'ark' : b[3] < 12 ? 'sloep' : 'schip', KL = { sloep: ['#2a4a6a', '#e6e0d2', '#5a2a24', '#24382e', '#c8b48a'], ark: ['#2f5a4c', '#7a3a2c', '#33486a', '#c9b27a', '#8a8d90', '#4a4a50', '#a85a3a'], schip: ['#3f6290', '#3c7a5c', '#a8453a', '#767a84', '#33709e', '#a87048', '#e2dac8'] }, lijst = D.boten.map(b => { const [x, z, y, l, br, h] = b, t = soort(b), hs = t === 'sloep' ? 1 : t === 'ark' ? Math.min(1.5, Math.max(.8, (h + 1.5) / 3)) : Math.min(1.7, Math.max(.85, l / 26)); return { x, z, y, l, b: br, t, k: kies(KL[t]), m: zet(x, WATERPEIL, z, 0, y - Math.PI / 2 + (R() < .5 ? Math.PI : 0), 0, [l / 10, hs, br / 3]) }; });
  const gloei = new T.MeshBasicMaterial({ color: 0xffbe6a });
  for (const t in M) { const l = lijst.filter(b => b.t === t); veel(M[t][0], l, Math.min(l.length, 110), 420, lak({ roughness: .5, metalness: .1 }, false)); if (M[t][1]) veel(M[t][1], l, Math.min(l.length, 110), 300, gloei, false, false); }
  for (const b of lijst) versper(b.x, b.z, Math.sin(b.y), Math.cos(b.y), b.l, b.b + .4);
  // aan welke kant kan een bootje langszij komen?
  for (const b of lijst) { b.nx = Math.cos(b.y); b.nz = -Math.sin(b.y); const v = k => { let n = 0; for (let o = 1.6; o < 8; o += .8) if (vaarbaar(b.x + b.nx * k * (b.b / 2 + o), b.z + b.nz * k * (b.b / 2 + o))) n++; return n; }; const p = v(1), q = v(-1); if (q > p) { b.nx *= -1; b.nz *= -1; } b.vrij = Math.max(p, q); }
  return lijst;
}

/** Houten steigers en vlonders (echte vorm uit de kaart). */
export function bouwVlonders(wereld, uit) {
  const P = [], N = [], K = [], y = WATERPEIL + .55, vl = (a, b, c, n, k) => { for (const q of [a, b, c]) { P.push(...q); N.push(...n); K.push(...k); } };
  for (const f of D.vlonders) { const p = []; for (let i = 0; i < f.length; i += 2) p.push(new T.Vector2(f[i] / 10, f[i + 1] / 10)); let ix = []; try { ix = T.ShapeUtils.triangulateShape(p, []); } catch (e) { continue; } for (const t of ix) { let [a, b, c] = t.map(i => p[i]); if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) [b, c] = [c, b]; const v = .2 + R() * .05; vl([a.x, y, a.y], [b.x, y, b.y], [c.x, y, c.y], [0, 1, 0], [v * 1.5, v * 1.15, v * .85]); }
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = a.distanceTo(b) || 1, n = [(b.y - a.y) / l, 0, -(b.x - a.x) / l], k = [.12, .085, .06], q = y - .35; vl([a.x, q, a.y], [b.x, q, b.y], [b.x, y, b.y], n, k); vl([a.x, q, a.y], [b.x, y, b.y], [a.x, y, a.y], n, k); for (let s = 0; s < l; s += .5) versper(a.x + (b.x - a.x) * s / l, a.y + (b.y - a.y) * s / l, 1, 0, .8, .8); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.receiveShadow = true; wereld.add(m); uit.vlonders = m;
  // gele boeien waar het vaarwater ophoudt
  const b = []; for (const d of DEEL) for (const [x0, z0, x1, z1] of [[d.x, d.z, d.x + d.bx, d.z], [d.x, d.z + d.bz, d.x + d.bx, d.z + d.bz], [d.x, d.z, d.x, d.z + d.bz], [d.x + d.bx, d.z, d.x + d.bx, d.z + d.bz]]) { const l = Math.hypot(x1 - x0, z1 - z0); for (let s = 12; s < l; s += 24) { const x = x0 + (x1 - x0) * s / l, z = z0 + (z1 - z0) * s / l, cx = d.x + d.bx / 2, cz = d.z + d.bz / 2, X = x + Math.sign(cx - x) * (x0 === x1 ? 3 : 0), Z = z + Math.sign(cz - z) * (z0 === z1 ? 3 : 0), bu = [2 * x - X, 2 * z - Z]; if (vaarbaar(X, Z) && !erin(...bu)) b.push({ x: X, z: Z, m: zet(X, WATERPEIL, Z) }); } }
  return b;
}
export const boei = () => plak([[new T.CylinderGeometry(.55, .7, .7, 14).translate(0, .15, 0), '#f2c21e'], [new T.CylinderGeometry(.12, .4, 1.5, 12).translate(0, 1.2, 0), '#f2c21e'], [new T.SphereGeometry(.22, 10, 8).translate(0, 2.05, 0), '#ffe58a']]);
void OOST; void ZZ; void buis;
