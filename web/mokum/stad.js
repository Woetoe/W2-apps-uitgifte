/* Mokum bij Nacht — de plattegrond en de rekenregels (geen beeld).
   De kaart is echt: panden uit de BAG (Kadaster), straten en water uit OpenStreetMap, groen uit de PDOK-luchtfoto.
   Midden van de wereld = RD 123550, 486100. x = oost, z = zuid, alles in meters, 1200 x 1200 m. */
export const HALF = 600, WATERPEIL = -1.5;
const N = 2400, S = .5;
let K1, K2;            // de twee kaartplaten: [weg, groen, water] en [dicht, asfalt, brughoogte]
export let D = null;   // panden, wegen, bomen ... (oost.json)
export const platen = [];
async function plaat(u) { const im = new Image(); im.src = u; await im.decode(); platen.push(im); const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, N, N).data; }
export async function laad() { const j = fetch('oost.json').then(r => r.json()); K1 = await plaat('kaart1.png'); K2 = await plaat('kaart2.png'); D = await j; D.kramen = D.kramen.filter((k, i) => (i >> 1) % 6 !== 5); D.wegen = D.wegen.map(w => { const p = []; for (let i = 2; i < w.length; i += 2) p.push([w[i] / 10, w[i + 1] / 10]); const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { naam: D.namen[w[0]], groot: !!w[1], p, s, L: s[s.length - 1] }; }).filter(w => w.L > 3); vakken(); }
const ix = (x, z) => { const i = Math.floor((x + HALF) / S), j = Math.floor((z + HALF) / S); return i < 0 || j < 0 || i >= N || j >= N ? -1 : (j * N + i) * 4; };
const dicht = (x, z) => { const i = ix(x, z); return i < 0 || K2[i] > 127; };
export const nat = (x, z) => { const i = ix(x, z); return i >= 0 && K1[i + 2] > 127; };
export const groen = (x, z) => { const i = ix(x, z); return i >= 0 && K1[i + 1] > 127; };
export const rijbaan = (x, z) => { const i = ix(x, z); return i >= 0 && K1[i] > 127; };
export const kleur = (x, z) => { const i = ix(x, z); return i < 0 ? [0, 0, 0, 1] : [K1[i], K1[i + 1], K1[i + 2], K2[i]]; };
const RING = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.sin(i * Math.PI / 4), Math.cos(i * Math.PI / 4)]);
/** 'weg', 'water' of 'dicht' (huizen, spoordijk, tuinen, buiten de kaart). ruim = halve breedte van de scooter. */
export function soort(x, z, ruim = 0) {
  if (dicht(x, z)) return 'dicht';
  if (ruim) for (const [a, b] of RING) if (dicht(x + a * ruim, z + b * ruim)) return 'dicht';
  return nat(x, z) ? 'water' : 'weg';
}
const h0 = (i, j) => { i = Math.max(0, Math.min(N - 1, i)); j = Math.max(0, Math.min(N - 1, j)); return K2[(j * N + i) * 4 + 2] / 150; };
/** Hoogte van de straat: vlak, met een bult op elke brug. */
export function hoogte(x, z) { const a = (x + HALF) / S - .5, b = (z + HALF) / S - .5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (h0(i, j) * (1 - u) + h0(i + 1, j) * u) * (1 - v) + (h0(i, j + 1) * (1 - u) + h0(i + 1, j + 1) * u) * v; }
/** Dichtstbijzijnde droge plek (na een plons). */
export function droog(x, z) { for (let r = 2; r < 80; r += 1) for (let i = 0; i < 24; i++) { const a = x + Math.sin(i * .2618) * r, b = z + Math.cos(i * .2618) * r; if (soort(a, b, 1.6) === 'weg' && !nat(a + 1.5, b) && !nat(a - 1.5, b) && !nat(a, b + 1.5) && !nat(a, b - 1.5) && veld0(a, b)) return [a, b]; } return [128, -100]; }
/** Toeval dat elke keer dezelfde stad geeft. */
export function toeval(zaad) { let a = zaad >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- welke straat is dit? (stukjes weg in vakken van 40 m)
const vak = new Map(), V = 40, sl = (i, j) => i * 1000 + j;
function vakken() { D.wegen.forEach(w => { for (let i = 1; i < w.p.length; i++) { const [a, b] = w.p[i - 1], [c, d] = w.p[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 20)); for (let k = 0; k <= n; k++) { const s = sl(Math.floor((a + (c - a) * k / n + HALF) / V), Math.floor((b + (d - b) * k / n + HALF) / V)); let l = vak.get(s); if (!l) vak.set(s, l = []); const q = l[l.length - 1]; if (!q || q.w !== w || q.i !== i) l.push({ w, i }); } } }); }
export function straat(x, z) { let best = null, bd = 1e9; const I = Math.floor((x + HALF) / V), J = Math.floor((z + HALF) / V); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const { w, i: k } of vak.get(sl(i, j)) || []) { if (!w.naam) continue; const [a, b] = w.p[k - 1], [c, d] = w.p[k], l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), q = Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); if (q < bd) { bd = q; best = { w, d: q, s: w.s[k - 1] + t * Math.sqrt(l) }; } } return best; }
/** Punt op s meter langs een weg, met de rijrichting. */
export function langs(w, s) { s = Math.max(0, Math.min(w.L, s)); let i = 1; while (i < w.s.length - 1 && w.s[i] < s) i++; const [a, b] = w.p[i - 1], [c, d] = w.p[i], l = w.s[i] - w.s[i - 1] || 1, t = (s - w.s[i - 1]) / l; return [a + (c - a) * t, b + (d - b) * t, (c - a) / l, (d - b) / l]; }

// ---- de weg vinden: afstand over straat naar een doel, op ruiten van 3 m
const R3 = 3, M = HALF * 2 / R3; let open = null;
function maakOpen() { open = new Uint8Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = i * R3 - HALF + 1.5, z = j * R3 - HALF + 1.5; open[j * M + i] = soort(x, z, 1) === 'weg' ? (rijbaan(x, z) ? 2 : 3) : 0; } for (const [x, z] of D.kramen) { const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HALF) / R3); for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) if (open[j * M + i] && Math.hypot(i * R3 - HALF + 1.5 - x, j * R3 - HALF + 1.5 - z) < 2.1) open[j * M + i] = 60; } for (const [x, z] of D.autos) { const k = Math.floor((z + HALF) / R3) * M + Math.floor((x + HALF) / R3); if (open[k] && open[k] < 9) open[k] = 9; } }   // 2 = rijbaan, 3 = stoep (iets duurder), 60 = kraam (alleen als het echt niet anders kan)
export function veld(x, z, max = 1e9) {
  if (!open) maakOpen(); const f = new Float32Array(M * M).fill(1e9), q = new Int32Array(M * M * 6); let a = 0, b = 0; const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HALF) / R3);
  for (let j = J - 2; j <= J + 2; j++) for (let i = I - 2; i <= I + 2; i++) { const k = j * M + i; if (open[k]) { f[k] = Math.hypot(i - I, j - J) * R3; q[b++] = k; } }
  while (a < b) { const k = q[a++], i = k % M, j = (k - i) / M, d = f[k]; if (d > max) continue; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const n = (j + dj) * M + i + di; if (i + di < 0 || i + di >= M || j + dj < 0 || j + dj >= M || !open[n]) continue; if (di && dj && (!open[j * M + i + di] || !open[(j + dj) * M + i])) continue; const e = d + (di && dj ? 2.121 : 1.5) * open[n]; if (e < f[n] - .01 && b < q.length) { f[n] = e; q[b++] = n; } } }
  return f;
}
export function lezen(f, x, z) { const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HALF) / R3); let m = 1e9; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) if (f[j * M + i] < m) m = f[j * M + i]; return m; }
/** Volg het veld n stappen: geeft een punt verderop op de route. */
export function verder(f, x, z, n) { let i = Math.floor((x + HALF) / R3), j = Math.floor((z + HALF) / R3), d = f[j * M + i]; if (!(d < 1e8)) { let g = null; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const k = (j + b) * M + i + a; if (f[k] < 1e8 && (!g || f[k] < g[2])) g = [i + a, j + b, f[k]]; } if (!g) return null; [i, j, d] = g; } while (n-- > 0) { let p = null; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const e = f[(j + b) * M + i + a]; if (e < d) { d = e; p = [i + a, j + b]; } } if (!p) break; [i, j] = p; } return [i * R3 - HALF + 1.5, j * R3 - HALF + 1.5, d]; }
let thuis = null; const veld0 = (x, z) => { if (!thuis) thuis = veld(128, -100); return lezen(thuis, x, z) < 1e8; }; export const bereikbaar = veld0;

/** De scooter een stapje verder. st = { x, z, y, yaw, vx, vz, vy, hang }, inp = { stuur, gas, rem, hand }. Geeft { klap, plons, lucht }. */
export function stap(st, inp, dt) {
  const uit = { klap: 0, plons: false, lucht: false };
  let fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), v = st.vx * fx + st.vz * fz, zij = st.vx * fz - st.vz * fx;
  const vast = st.y <= hoogte(st.x, st.z) + .03;
  if (vast) {
    v += inp.gas * 9.5 * (1 - Math.max(0, v) / (st.top || 18.5)) * dt;
    if (inp.rem) v = v > .3 ? Math.max(0, v - inp.rem * 17 * dt) : Math.max(-3.2, v - inp.rem * 4 * dt);
    if (inp.hand) v = v > 0 ? Math.max(0, v - 5 * dt) : v;
    v *= Math.exp(-(inp.gas ? .02 : .35) * dt);
  }
  const a = Math.abs(v), draai = inp.stuur * (a / (a + 2.6)) * 2.5 / (1 + a * .045) * (inp.hand ? 1.45 : 1) * (vast ? 1 : .35) * Math.sign(v || 1);
  st.yaw -= draai * dt;
  zij *= Math.exp(-(inp.hand ? 1.3 : 7) * (vast ? 1 : .1) * dt);
  st.slip = zij; st.v = v;
  // de snelheid blijft de oude kant op wijzen: zo ga je met de handrem door de bocht glijden
  const vx = v * fx + zij * fz, vz = v * fz - zij * fx;
  st.vx = vx; st.vz = vz;
  st.hang += (Math.max(-.62, Math.min(.62, draai * a * .034)) - st.hang) * Math.min(1, dt * 9);
  let nx = st.x + st.vx * dt, nz = st.z + st.vz * dt;
  const R = .42;
  if (soort(nx, nz, R) === 'dicht') {
    // welke kant is vrij? daar duwen we heen, en de snelheid de muur in valt weg
    let ax = 0, az = 0; for (let i = 0; i < 16; i++) { const h = i / 16 * 2 * Math.PI, px = Math.sin(h), pz = Math.cos(h); if (soort(nx + px * 1.1, nz + pz * 1.1, R) !== 'dicht') { ax += px; az += pz; } }
    const l = Math.hypot(ax, az);
    if (l > .01) { ax /= l; az /= l; const in_ = -(st.vx * ax + st.vz * az); if (in_ > 0) { st.vx += ax * in_ * 1.25; st.vz += az * in_ * 1.25; st.vx *= .86; st.vz *= .86; uit.klap = in_; } } else { st.vx *= -.3; st.vz *= -.3; uit.klap = 3; }
    nx = st.x + st.vx * dt; nz = st.z + st.vz * dt;
    if (soort(nx, nz, R) === 'dicht') { nx = st.x + ax * 1.5 * dt; nz = st.z + az * 1.5 * dt; if (soort(nx, nz, 0) === 'dicht') { nx = st.x; nz = st.z; } }
  }
  const g0 = hoogte(st.x, st.z), g1 = hoogte(nx, nz); st.x = nx; st.z = nz;
  st.y += st.vy * dt; st.vy -= 11 * dt;
  if (soort(nx, nz, 0) === 'water') { if (st.y < .1) uit.plons = true; uit.lucht = true; return uit; }
  if (st.y <= g1) { st.y = g1; st.vy = dt > 0 ? Math.max(-6, Math.min(7, (g1 - g0) / dt)) : 0; } else if (st.y > g1 + .15) uit.lucht = true;
  return uit;
}
