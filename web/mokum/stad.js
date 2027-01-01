/* Mokum bij Nacht — de plattegrond en de rekenregels (geen beeld).
   De kaart is echt: stoepen, rijbanen, trambaan, water en groen uit de BGT, panden uit de BAG, hoogtes uit het AHN, parkeervakken
   en bomen van de gemeente Amsterdam, straatnamen en winkels uit OpenStreetMap.
   Midden van de wereld = RD 123370, 486000. x = oost, z = zuid, alles in meters: x van -HALF tot OOST, z van -HZ (het IJ) tot ZZ (de Middenweg).
   Niet dat hele vlak bestaat: de stad ligt in drie delen, elk met eigen kaartplaten (DEEL). */
export const HALF = 930, OOST = 1800, HZ = 2136, ZZ = 1248, BREED = HALF + OOST, HOOG = HZ + ZZ, WATERPEIL = -1.5, STOEP = .12;
const N = 4550, NZ = 5640, S = .6;
/** a = Oost, b = de Panamalaan, c = Java en KNSM: plek in punten van .6 m (i, j), breedte en hoogte, en waar het deel in de lijsten begint. */
export const DEEL = [['a', 0, 2390, 3100, 3250], ['b', 2666, 960, 1034, 1430], ['c', 1360, 0, 3190, 960]].map(([n, i, j, w, h]) => ({ n, i, j, w, h, x: i * S - HALF, z: j * S - HZ, bx: w * S, bz: h * S })); { let o = 0; for (const d of DEEL) { d.o = o; o += d.w * d.h; } }
const AL = DEEL.reduce((a, d) => a + d.w * d.h, 0);
// De kaartplaten: 1 = [laag (rijbaan, fietspad, parkeren, trambaan), groen, water], 2 = [fietspad, trambaan, dicht], 3 (halve maat) = [parkeren, klinkers, brughoogte].
// In plaat 1 en 2 staat de afstand tot de rand (128 = de rand zelf), zodat elke rand in beeld strak blijft. Parkeren en klinkers samen = inrit.
// Voor het rekenen blijven er twee kleine lijsten over: SRT (1 laag, 2 groen, 4 water, 8 dicht, 16 onder een brug door, 32 versperd, 64 fietspad, 128 trambaan) en BRUG (hoogte).
const SRT = new Uint8Array(AL), BRUG = new Uint8Array(AL / 4);
export let D = null;   // panden, wegen, bomen ... (oost.json)
export const platen = [];
const haal = async u => { const im = new Image(); im.src = u; await im.decode(); return im; };
async function plaat(beeld, u, d, k, lees) { const im = await beeld.get(u); const w = d.w / k, h = d.h / k, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(im, 0, 0); for (let j = 0; j < h; j += 250) { const n = Math.min(250, h - j); lees(x.getImageData(0, j, w, n).data, d.o / k / k + j * w); } c.width = c.height = 1; return im; }
export async function laad() { const js = fetch('oost.json').then(r => r.json()), beeld = new Map(DEEL.flatMap(d => [1, 2, 3].map(q => `kaart${q}${d.n}.webp`)).map(u => [u, haal(u)])); for (const b of [js, ...beeld.values()]) b.catch(() => {});   // alles tegelijk ophalen
  for (const d of DEEL) platen.push([await plaat(beeld, `kaart1${d.n}.webp`, d, 1, (q, o) => { for (let i = 0; i < q.length; i += 4) SRT[o + i / 4] |= (q[i] > 127) | (q[i + 1] > 127) << 1 | (q[i + 2] > 127) << 2; }), await plaat(beeld, `kaart2${d.n}.webp`, d, 1, (q, o) => { for (let i = 0; i < q.length; i += 4) SRT[o + i / 4] |= (q[i] > 127) << 6 | (q[i + 1] > 127) << 7 | (q[i + 2] > 127) << 3; }), await plaat(beeld, `kaart3${d.n}.webp`, d, 2, (q, o) => { for (let i = 0; i < q.length; i += 4) BRUG[o + i / 4] = q[i + 2]; })]);
  D = await js; D.wegen = D.wegen.map(w => { const p = punten(w, 3); return { naam: D.namen[w[0]], groot: !!w[1], half: w[2] / 10, ...maat(p) }; }).filter(w => w.L > 3);
  D.stoepen = D.stoepen.map(w => maat(punten(w, 0))); D.markt = D.markt.map(w => maat(punten(w, 0)));
  for (const b of D.bruggen) { const p = punten(b, 0), X = p.map(q => q[0]), Z = p.map(q => q[1]); for (let z = Math.min(...Z); z < Math.max(...Z); z += S) { const kr = []; p.forEach(([a, c], i) => { const [e, f] = p[(i + 1) % p.length]; if ((c > z) !== (f > z)) kr.push(a + (z - c) / (f - c) * (e - a)); }); kr.sort((a, c) => a - c); for (let k = 0; k + 1 < kr.length; k += 2) for (let x = kr[k]; x < kr[k + 1]; x += S) { const i = ix(x, z); if (i >= 0) SRT[i] |= 16; } } void X; }
  // waar auto's echt kunnen rijden (alleen de rijbaan, al uitgezocht in maak.py) en waar de fietspaden lopen
  // stukken die van de kaart af lopen of waar een wagen niet past, knippen we eruit
  const knip = (p, b) => { const uit = []; let nu = []; const past = (a, c) => { if (b < .5) { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; return erin(...a) && erin(...c) && !dicht(...a) && !dicht(...m) && (rijbaan(...m) || rijbaan(...a) || rijbaan(...c)); } const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, dx = (c[0] - a[0]) / l * b, dz = (c[1] - a[1]) / l * b; for (let s = 0; s <= l; s += .8) { const x = a[0] + (c[0] - a[0]) * s / l, z = a[1] + (c[1] - a[1]) * s / l; if (!rijbaan(x, z) || !rijbaan(x - dz, z + dx) && !rijbaan(x + dz, z - dx) || !erin(x - dz * 3, z + dx * 3) || !erin(x + dz * 3, z - dx * 3)) return false; } return true; }; for (let i = 0; i + 1 < p.length; i++) if (past(p[i], p[i + 1])) { if (!nu.length) nu.push(p[i]); nu.push(p[i + 1]); } else if (nu.length) { uit.push(nu); nu = []; } if (nu.length) uit.push(nu); return uit.map(maat); };
  D.rij = D.rij.flatMap(w => knip(punten(w, 3), .8).map(q => ({ naam: w[0], groot: !!w[1], half: w[2], ...q }))).filter(w => w.L > 5); D.fietspad = D.fietspad.flatMap(w => knip(punten(w, 0), .3)).filter(w => w.L > 12);
  vakken(); }
const punten = (w, van) => { const p = []; for (let i = van; i < w.length; i += 2) p.push([w[i] / 10, w[i + 1] / 10]); return p; };
const maat = p => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, L: s[s.length - 1] }; };
const ix = (x, z) => { const i = Math.floor((x + HALF) / S), j = Math.floor((z + HZ) / S); return vakje(i, j); };
const vakje = (i, j) => { const d = j >= 2390 ? DEEL[0] : j >= 960 ? DEEL[1] : DEEL[2]; i -= d.i; j -= d.j; return i < 0 || j < 0 || i >= d.w || j >= d.h ? -1 : d.o + j * d.w + i; };
export const erin = (x, z) => ix(x, z) >= 0;
const dicht = (x, z) => { const i = ix(x, z); return i < 0 || !!(SRT[i] & 8); };
export const nat = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 4); };
/** Echt in het water, en niet op de rand van de kade: rondom moet het ook water zijn. */
export const diep = (x, z) => nat(x, z) && nat(x + .75, z) && nat(x - .75, z) && nat(x, z + .75) && nat(x, z - .75) && nat(x + .55, z + .55) && nat(x - .55, z - .55) && nat(x + .55, z - .55) && nat(x - .55, z + .55);
/** Kan hier een boot liggen? Water, of het water onder een brug. */
export const vaarbaar = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 20) && !(SRT[i] & 32); };
/** Een woonboot of steiger ligt in de weg: rechthoek van l bij b meter, lengte langs (dx, dz). */
export const versper = (x, z, dx, dz, l, b) => { for (let u = -l / 2; u <= l / 2; u += .4) for (let v = -b / 2; v <= b / 2; v += .4) { const i = ix(x + dx * u - dz * v, z + dz * u + dx * v); if (i >= 0) SRT[i] |= 32; } };
export const onderBrug = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 16); };
export const groen = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 2); };
/** Alles wat lager ligt dan de stoep: rijbaan, fietspad, parkeervak, trambaan, inrit. */
export const rijbaan = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 1); };
export const fietspad = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 64); };
export const trambaan = (x, z) => { const i = ix(x, z); return i >= 0 && !!(SRT[i] & 128); };
export const kleur = (x, z) => { const i = ix(x, z); return i < 0 ? [0, 0, 0, 1] : [1, 2, 4, 8].map(b => (SRT[i] & b ? 255 : 0)); };
const RING = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.sin(i * Math.PI / 4), Math.cos(i * Math.PI / 4)]);
/** 'weg', 'water' of 'dicht' (huizen, spoordijk, tuinen, buiten de kaart). ruim = halve breedte van de scooter. */
export function soort(x, z, ruim = 0) {
  if (dicht(x, z)) return 'dicht';
  if (ruim) for (const [a, b] of RING) if (dicht(x + a * ruim, z + b * ruim)) return 'dicht';
  return nat(x, z) ? 'water' : 'weg';
}
const h0 = (i, j) => { const d = j >= 1195 ? DEEL[0] : j >= 480 ? DEEL[1] : DEEL[2], w = d.w / 2; i = Math.max(0, Math.min(w - 1, i - d.i / 2)); j = Math.max(0, Math.min(d.h / 2 - 1, j - d.j / 2)); return BRUG[d.o / 4 + j * w + i] / 150; };
/** Hoogte van de straat: vlak, met een bult op elke brug. */
export function hoogte(x, z) { const a = (x + HALF) / (2 * S) - .5, b = (z + HZ) / (2 * S) - .5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (h0(i, j) * (1 - u) + h0(i + 1, j) * u) * (1 - v) + (h0(i, j + 1) * (1 - u) + h0(i + 1, j + 1) * u) * v; }
/** Waar iets op staat: de straat, of de stoep die een rand hoger ligt. */
export const vloer = (x, z) => { const i = ix(x, z); return hoogte(x, z) + (i >= 0 && SRT[i] & 5 ? 0 : STOEP); };
/** Dichtstbijzijnde droge plek (na een plons). */
export function droog(x, z) { for (let r = 2; r < 80; r += 1) for (let i = 0; i < 24; i++) { const a = x + Math.sin(i * .2618) * r, b = z + Math.cos(i * .2618) * r; if (soort(a, b, 1.6) === 'weg' && !nat(a + 1.5, b) && !nat(a - 1.5, b) && !nat(a, b + 1.5) && !nat(a, b - 1.5) && veld0(a, b)) return [a, b]; } return [307, -204]; }
/** Toeval dat elke keer dezelfde stad geeft. */
export function toeval(zaad) { let a = zaad >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- welke straat is dit? (stukjes weg in vakken van 40 m)
const vak = new Map(), V = 40, sl = (i, j) => i * 1000 + j;
function vakken() { D.wegen.forEach(w => { for (let i = 1; i < w.p.length; i++) { const [a, b] = w.p[i - 1], [c, d] = w.p[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 20)); for (let k = 0; k <= n; k++) { const s = sl(Math.floor((a + (c - a) * k / n + HALF) / V), Math.floor((b + (d - b) * k / n + HZ) / V)); let l = vak.get(s); if (!l) vak.set(s, l = []); const q = l[l.length - 1]; if (!q || q.w !== w || q.i !== i) l.push({ w, i }); } } }); }
export function straat(x, z) { let best = null, bd = 1e9; const I = Math.floor((x + HALF) / V), J = Math.floor((z + HZ) / V); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const { w, i: k } of vak.get(sl(i, j)) || []) { if (!w.naam) continue; const [a, b] = w.p[k - 1], [c, d] = w.p[k], l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), q = Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); if (q < bd) { bd = q; best = { w, d: q, s: w.s[k - 1] + t * Math.sqrt(l) }; } } return best; }
/** Punt op s meter langs een weg, met de rijrichting. */
export function langs(w, s) { s = Math.max(0, Math.min(w.L, s)); let i = 1; while (i < w.s.length - 1 && w.s[i] < s) i++; const [a, b] = w.p[i - 1], [c, d] = w.p[i], l = w.s[i] - w.s[i - 1] || 1, t = (s - w.s[i - 1]) / l; return [a + (c - a) * t, b + (d - b) * t, (c - a) / l, (d - b) / l]; }

// ---- de weg vinden: afstand over straat naar een doel, op ruiten van 3 m
const R3 = 3, M = BREED / R3, MZ = HOOG / R3; let open = null, vaarOpen = null, rijtje = null;
function maakVaarOpen() { vaarOpen = new Uint8Array(M * MZ); for (let j = 0; j < MZ; j++) for (let i = 0; i < M; i++) { const x = i * R3 - HALF + 1.5, z = j * R3 - HZ + 1.5; vaarOpen[j * M + i] = vaarbaar(x, z) && RING.every(([a, b]) => vaarbaar(x + a * 1.8, z + b * 1.8)) ? (RING.every(([a, b]) => vaarbaar(x + a * 4, z + b * 4)) ? 2 : 6) : 0; } }
function maakOpen() { open = new Uint8Array(M * MZ); for (let j = 0; j < MZ; j++) for (let i = 0; i < M; i++) { const x = i * R3 - HALF + 1.5, z = j * R3 - HZ + 1.5; open[j * M + i] = soort(x, z, 1) === 'weg' ? (rijbaan(x, z) ? 2 : groen(x, z) ? 9 : 6) : 0; } for (const [x, z] of D.kramen) { const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HZ) / R3); for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) if (open[j * M + i] && Math.hypot(i * R3 - HALF + 1.5 - x, j * R3 - HZ + 1.5 - z) < 2.1) open[j * M + i] = 250; } const duur = (x, z, r, p) => { const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HZ) / R3); for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const k = j * M + i; if (open[k] && open[k] < p && Math.hypot(i * R3 - HALF + 1.5 - x, j * R3 - HZ + 1.5 - z) < r) open[k] = p; } }; for (const [x, z, y] of D.autos) for (const o of [-1.25, 1.25]) duur(x + Math.sin(y) * o, z + Math.cos(y) * o, 1.9, 70); for (const b of D.bomen) if (!b[4]) duur(b[0], b[1], 1.3, 9); }   // 2 = rijbaan of fietspad, 6 = stoep (de route blijft op straat), 250 = kraam (alleen als het echt niet anders kan)
/** Met water = true: de vaarroute in plaats van de weg. */
export function veld(x, z, max = 1e9, water = false) {
  if (water ? !vaarOpen : !open) (water ? maakVaarOpen : maakOpen)(); const O = water ? vaarOpen : open; const f = new Float32Array(M * MZ).fill(1e9), q = rijtje || (rijtje = new Int32Array(M * MZ * 5)); let a = 0, b = 0; const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HZ) / R3);
  for (let j = J - 2; j <= J + 2; j++) for (let i = I - 2; i <= I + 2; i++) { const k = j * M + i; if (O[k]) { f[k] = Math.hypot(i - I, j - J) * R3; q[b++] = k; } }
  while (a < b) { const k = q[a++], i = k % M, j = (k - i) / M, d = f[k]; if (d > max) continue; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const n = (j + dj) * M + i + di; if (i + di < 0 || i + di >= M || j + dj < 0 || j + dj >= MZ || !O[n]) continue; if (di && dj && (!O[j * M + i + di] || !O[(j + dj) * M + i])) continue; const e = d + (di && dj ? 2.121 : 1.5) * O[n]; if (e < f[n] - .01 && b < q.length) { f[n] = e; q[b++] = n; } } }
  return f;
}
export function lezen(f, x, z) { const I = Math.floor((x + HALF) / R3), J = Math.floor((z + HZ) / R3); let m = 1e9; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) if (f[j * M + i] < m) m = f[j * M + i]; return m; }
/** Volg het veld n stappen: geeft een punt verderop op de route. */
export function verder(f, x, z, n) { let i = Math.floor((x + HALF) / R3), j = Math.floor((z + HZ) / R3), d = f[j * M + i]; if (!(d < 1e8)) { let g = null; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const k = (j + b) * M + i + a; if (f[k] < 1e8 && (!g || f[k] < g[2])) g = [i + a, j + b, f[k]]; } if (!g) return null; [i, j, d] = g; } while (n-- > 0) { let p = null; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const e = f[(j + b) * M + i + a]; if (e < d) { d = e; p = [i + a, j + b]; } } if (!p) break; [i, j] = p; } return [i * R3 - HALF + 1.5, j * R3 - HZ + 1.5, d]; }
let thuis = null; const veld0 = (x, z) => { if (!thuis) thuis = veld(307, -204); return lezen(thuis, x, z) < 1e8; }; export const bereikbaar = veld0;

/** De scooter een stapje verder. st = { x, z, y, yaw, vx, vz, vy, hang }, inp = { stuur, gas, rem, hand }. Geeft { klap, plons, lucht }. */
export function stap(st, inp, dt) {
  const uit = { klap: 0, plons: false, lucht: false };
  let fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), v = st.vx * fx + st.vz * fz, zij = st.vx * fz - st.vz * fx;
  const vast = st.y <= hoogte(st.x, st.z) + .03;
  if (vast) {
    v += inp.gas * 9.5 * (st.trek || 1) * (1 - Math.max(0, v) / (st.top || 18.5)) * dt;
    if (inp.rem) v = v > .3 ? Math.max(0, v - inp.rem * 17 * (st.remkracht || 1) * dt) : Math.max(-3.2, v - inp.rem * 4 * dt);
    if (inp.hand) v = v > 0 ? Math.max(0, v - 5 * dt) : v;
    v *= Math.exp(-(inp.gas ? .02 : .35) * dt);
  }
  const a = Math.abs(v), draai = inp.stuur * Math.max(a / (a + 2.6), inp.gas * .32) * 2.5 / (1 + a * .045) * (inp.hand ? 1.45 : 1) * (vast ? 1 : .35) * Math.sign(v || 1);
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
  if (diep(nx, nz)) { if (st.y < .1) uit.plons = true; uit.lucht = true; return uit; }
  if (st.y <= g1) { st.y = g1; st.vy = dt > 0 ? Math.max(-6, Math.min(7, (g1 - g0) / dt)) : 0; } else if (st.y > g1 + .15) uit.lucht = true;
  return uit;
}

/** Varen: een zware vlet met een buitenboordmotor. Geen grip, wel een kiel: dwars op de boot remt het water veel harder dan in de lengte. */
export const BOOT = { half: 3.1, breed: 1.25, top: 9.5 };
export function vaarStap(st, inp, dt) {
  const uit = { klap: 0 }, a = Math.sin(st.yaw), b = Math.cos(st.yaw); let v = st.vx * a + st.vz * b, zij = st.vx * b - st.vz * a;
  v += (inp.gas * 3.6 - inp.rem * (v > .2 ? 5 : 2.2)) * dt; v -= v * Math.abs(v) * (3.6 / BOOT.top ** 2) * dt + v * .1 * dt; zij *= Math.exp(-1.5 * dt); v = Math.max(-2.4, v);
  const kracht = inp.stuur * (.16 + Math.min(1, Math.abs(v) / 4) * .62 + inp.gas * .16) * (v < -.3 ? -1 : 1); st.draai = (st.draai || 0) + (kracht - (st.draai || 0)) * (1 - Math.exp(-dt * 2.6)); st.yaw -= st.draai * dt;
  st.vx = v * a + zij * b; st.vz = v * b - zij * a; const vast = (x, z, y) => { const p = Math.sin(y), q = Math.cos(y); let X = 0, Z = 0, n = 0; for (const [l, w] of [[1, 0], [.72, .75], [.72, -.75], [0, 1], [0, -1], [-.85, .9], [-.85, -.9]]) { const px = x + p * l * BOOT.half + q * w * BOOT.breed, pz = z + q * l * BOOT.half - p * w * BOOT.breed; if (!vaarbaar(px, pz)) { X += px - x; Z += pz - z; n++; } } return n ? [X, Z] : null; };
  let nx = st.x + st.vx * dt, nz = st.z + st.vz * dt; const k = vast(nx, nz, st.yaw);
  if (k) { let l = Math.hypot(...k) || 1; const c = -k[0] / l, d = -k[1] / l, in_ = -(st.vx * c + st.vz * d); if (in_ > 0) { st.vx += c * in_ * 1.3; st.vz += d * in_ * 1.3; st.vx *= .94; st.vz *= .94; uit.klap = in_; } st.draai += Math.sign(k[0] * b - k[1] * a) * .02; nx = st.x + st.vx * dt + c * 1.2 * dt; nz = st.z + st.vz * dt + d * 1.2 * dt; l = vast(nx, nz, st.yaw); if (l && Math.hypot(...l) > Math.hypot(...k) + .4) { nx = st.x + c * dt; nz = st.z + d * dt; } }
  st.x = nx; st.z = nz; st.v = st.vx * a + st.vz * b; st.slip = 0; st.y = WATERPEIL; st.hang += (Math.max(-.2, Math.min(.2, st.draai * st.v * .035)) - st.hang) * Math.min(1, dt * 3); return uit;
}
