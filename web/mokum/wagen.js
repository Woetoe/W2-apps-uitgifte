/* Mokum bij Nacht — auto's en de scooter, als vloeiende vormen: doorsnedes langs de lengte met een glad oppervlak ertussen. */
import * as T from './three.js';
import { plak, glad, zet } from './model.js';

const klem = (x, a, b) => Math.max(a, Math.min(b, x)), zacht = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Vloeiende lijn door punten [x, y]: geen knikken en geen doorschieten. */
function lijn(p) { const n = p.length, h = [], d = []; for (let i = 1; i < n; i++) { h.push(p[i][0] - p[i - 1][0]); d.push((p[i][1] - p[i - 1][1]) / h[i - 1]); } const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]))); return x => { x = klem(x, p[0][0], p[n - 1][0]); let i = 0; while (i < n - 2 && x > p[i + 1][0]) i++; const t = (x - p[i][0]) / h[i], a = t * t * t, b = t * t; return (2 * a - 3 * b + 1) * p[i][1] + (a - 2 * b + t) * h[i] * m[i] + (3 * b - 2 * a) * p[i + 1][1] + (a - b) * h[i] * m[i + 1]; }; }

const SOORT = [
  { // hatchback
    len: 2, wa: 1.25, wr: .32, dak: [[-2, .84], [-1.94, .97], [-1.8, 1.08], [-1.36, 1.4], [-.9, 1.49], [-.2, 1.51], [.25, 1.45], [.5, 1.35], [1.06, 1], [1.25, .955], [1.6, .87], [1.86, .75], [2, .6]], breed: [[-2, .64], [-1.92, .77], [-1.7, .83], [-1.1, .865], [.9, .86], [1.4, .83], [1.7, .77], [1.9, .66], [2, .5]], gordel: .93, achter: [-1.84, -1.36], voor: [.46, 1.06], ramen: [-1.42, .72], stijl: [-.18], top: .6 },
  { // bestelbus
    len: 2.45, wa: 1.5, wr: .34, dak: [[-2.45, 1.72], [-2.4, 1.92], [-2.2, 2.0], [-.5, 2.04], [.9, 2.02], [1.2, 1.94], [1.36, 1.82], [1.92, 1.16], [2.1, 1.06], [2.3, .92], [2.45, .7]], breed: [[-2.45, .8], [-2.38, .89], [-2, .92], [1.4, .92], [1.9, .88], [2.2, .78], [2.45, .58]], gordel: 1.12, achter: null, voor: [1.36, 1.92], ramen: [.7, 1.46], stijl: [], top: .8 },
  { // stationwagen
    len: 2.25, wa: 1.36, wr: .33, dak: [[-2.25, .86], [-2.2, .98], [-2.1, 1.06], [-1.84, 1.38], [-1.4, 1.47], [-.3, 1.5], [.25, 1.44], [.5, 1.34], [1.12, .98], [1.35, .93], [1.8, .85], [2.1, .73], [2.25, .58]], breed: [[-2.25, .68], [-2.17, .79], [-1.9, .85], [-1.2, .875], [.9, .87], [1.5, .84], [1.9, .77], [2.13, .66], [2.25, .5]], gordel: .92, achter: [-2.12, -1.84], voor: [.46, 1.12], ramen: [-1.8, .76], stijl: [-.98, -.12], top: .61 },
  { // lage sportsedan
    len: 2.35, wa: 1.43, wr: .345, dak: [[-2.35, .76], [-2.3, .93], [-2.16, .99], [-1.74, 1.03], [-1.16, 1.35], [-.8, 1.41], [-.2, 1.42], [.22, 1.36], [.46, 1.26], [1.1, .95], [1.35, .91], [1.9, .82], [2.2, .7], [2.35, .54]], breed: [[-2.35, .7], [-2.27, .82], [-1.95, .895], [-1.4, .915], [-.5, .88], [.5, .88], [1.4, .905], [1.9, .85], [2.2, .72], [2.35, .52]], gordel: .9, achter: [-1.74, -1.16], voor: [.46, 1.1], ramen: [-1.3, .72], stijl: [-.24], top: .59 }
];
/** Auto; neus naar +x. o.kleur = vaste lak, o.politie = strepen, o.ver = eenvoudiger model voor in de verte. */
export function auto(soort = 0, o = {}) {
  const A = SOORT[soort], dak = lijn(A.dak), br = lijn(A.breed), { len, wa, wr } = A, R = wr + .055, xs = new Set(), bus = soort === 1, stap = o.ver ? .5 : .2;
  for (let x = -len; x <= len + .001; x += (2 * len) / Math.round(2 * len / stap)) xs.add(+x.toFixed(3)); for (const q of A.dak) if (!o.ver || Math.abs(q[0]) > len - .3) xs.add(q[0]); for (const e of [A.achter, A.voor, A.ramen]) if (e) for (const x of e) xs.add(x); for (const x of A.stijl) { xs.add(+(x - .045).toFixed(3)); xs.add(+(x + .045).toFixed(3)); }
  const bogen = []; for (const c of [-wa, wa]) for (let i = 0; i <= (o.ver ? 4 : 8); i++) { const x = +(c - R * Math.cos(Math.PI * i / (o.ver ? 4 : 8))).toFixed(3); bogen.push(x); }
  const lijst = [...bogen]; for (const x of xs) if (!lijst.some(q => Math.abs(q - x) < .03)) lijst.push(x); lijst.sort((a, b) => a - b); const vast = x => { let b = x; let d = 1; for (const q of lijst) if (Math.abs(q - x) < d) { d = Math.abs(q - x); b = q; } return b; };
  const ramen = A.ramen.map(vast), voor = A.voor.map(vast), achter = A.achter && A.achter.map(vast);
  const ring = x => {
    const h = dak(x), w = br(x), g = Math.min(A.gordel, h - .035), f = zacht(.05, .2, h - g), rand = zacht(len, len - .28, Math.abs(x)); let bodem = .2 + (1 - rand) * .16; for (const c of [-wa, wa]) { const q = R * R - (x - c) ** 2; if (q > 0) bodem = Math.max(bodem, wr + Math.sqrt(q) * .98); }
    const m = Math.max(.5, bodem + .03), top = A.top * (.55 + .45 * rand), mix = (a, b) => a + (b - a) * f;
    return [[bodem, 0], [bodem, w * .9], [Math.max(bodem + .012, Math.min(.33, bodem + .1)), w * .985], [Math.min(m, g - .1), w], [g - .07, w * .992], [g, w * .95], [mix(h - .025, g + .035), w * mix(.88, .905)], [mix(h - .008, h - .115), mix(w * .68, top)], [mix(h, h - .03), mix(w * .4, top * .86)], [h + .006, 0]];
  };
  const S = lijst.map(x => [x, ring(x)]), delen = { lak: [], glas: [], donker: [], a: [], b: [] }, p = [], wie = [];
  const vlak = (d, a, b, c, e) => { for (const q of [a, b, c, a, c, e]) p.push(...q); wie.push(d, d); };
  for (let i = 1; i < S.length; i++) { const [x0, r0] = S[i - 1], [x1, r1] = S[i], mx = (x0 + x1) / 2; for (let k = 0; k < 9; k++) {
    let d = k < 2 ? 'donker' : 'lak'; if (k === 6 && mx > ramen[0] && mx < ramen[1] && !A.stijl.some(s => Math.abs(mx - s) < .05)) d = 'glas'; if (k > 6 && (mx > voor[0] && mx < voor[1] || achter && mx > achter[0] && mx < achter[1])) d = 'glas'; if (o.politie && k === 3) d = 'a'; if (o.politie && k === 2) d = 'b';
    const P = (x, q, s) => [x, q[0], q[1] * s]; vlak(d, P(x0, r0[k], 1), P(x1, r1[k], 1), P(x1, r1[k + 1], 1), P(x0, r0[k + 1], 1)); vlak(d, P(x1, r1[k], -1), P(x0, r0[k], -1), P(x0, r0[k + 1], -1), P(x1, r1[k + 1], -1)); } }
  for (const [e, s] of [[S[0], -1], [S[S.length - 1], 1]]) { const [x, r] = e, m = [x + s * .03, .56, 0]; for (let k = 0; k < 9; k++) { const a = [x, r[k][0], r[k][1]], b = [x, r[k + 1][0], r[k + 1][1]], c = [x, r[k][0], -r[k][1]], d = [x, r[k + 1][0], -r[k + 1][1]]; for (const t of s > 0 ? [[m, b, a], [m, c, d]] : [[m, a, b], [m, d, c]]) { p.push(...t.flat()); wie.push(k < 3 ? 'donker' : 'lak'); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); glad(g, 42); const P = g.attributes.position.array, N = g.attributes.normal.array, los = {};
  wie.forEach((d, i) => { const l = los[d] || (los[d] = [[], []]); for (let j = i * 9; j < i * 9 + 9; j++) { l[0].push(P[j]); l[1].push(N[j]); } });
  const geo = l => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(l[0], 3)); q.setAttribute('normal', new T.Float32BufferAttribute(l[1], 3)); return q; }, V = { vast: 1 }, d = [[geo(los.lak), o.kleur || '#ffffff', null, o.kleur ? V : {}], [geo(los.glas), '#0b1017', null, V], [geo(los.donker), '#141417', null, V]]; if (los.a) d.push([geo(los.a), '#1d4fc8', null, V], [geo(los.b), '#e03a2a', null, V]);
  d.push([new T.BoxGeometry(2 * len - .5, .4, 1.1).translate(0, .42, 0), '#08080a', null, V]);
  const band = new T.LatheGeometry([[wr * .6, -.1], [wr * .92, -.1], [wr, -.055], [wr, .055], [wr * .92, .1], [wr * .6, .1]].map(q => new T.Vector2(...q)), o.ver ? 10 : 20).rotateX(Math.PI / 2), velg = new T.LatheGeometry([[0, .09], [wr * .16, .095], [wr * .5, .06], [wr * .63, .098]].map(q => new T.Vector2(...q)), o.ver ? 8 : 20);
  if (!o.zonderWiel) for (const x of [-wa, wa]) for (const s of [-1, 1]) { const z = s * (br(x) - .115); d.push([band.clone().translate(x, wr, z), '#101012', null, V], [velg.clone().rotateX(s * Math.PI / 2).translate(x, wr, z), '#9ba0a8', null, V]); if (!o.ver) for (let i = 0; i < 5; i++) { const a = i * 1.2566; d.push([new T.SphereGeometry(.052, 6, 5).scale(1, 1, .35), '#1a1a1e', zet(x + Math.cos(a) * wr * .4, wr + Math.sin(a) * wr * .4, z + s * .08), V]); } }
  const vy = bus ? .9 : .7, ax = bus ? 1.15 : .79; for (const s of [-1, 1]) { const lb = () => new T.SphereGeometry(1, o.ver ? 6 : 12, o.ver ? 4 : 8); d.push([lb().scale(.13, .075, .19), '#fff6dc', zet(len - .15, vy, s * br(len - .12) * .8, 0, s * .5), V], [lb().scale(.09, bus ? .2 : .085, .16), '#d81c1c', zet(-len + .07, ax, s * br(-len + .06) * .84, 0, -s * .4), V]); if (!o.ver) d.push([new T.SphereGeometry(1, 10, 8).scale(.09, .065, .1), o.kleur || '#ffffff', zet(bus ? 1.42 : .74, A.gordel + .1, s * (br(.7) + .05)), o.kleur ? V : {}]); }
  if (!o.ver) { const b = (x, y, w, h, k) => d.push([new T.CapsuleGeometry(h, w, 3, 8).rotateX(Math.PI / 2).scale(.25, 1, 1), k, zet(x, y, 0), V]); b(len + .02, .47, .62, .055, '#0e0e11'); b(len + .035, .47, .34, .042, '#f2c21e'); b(-len - .02, bus ? .62 : .56, .34, .045, '#f2c21e'); }
  return plak(d);
}

/** Maten voor wie er zelf in rijdt: wielbasis, wielstraal, hoe ver de wielen en de lampen uit het midden zitten. */
export const MATEN = SOORT.map(A => { const b = lijn(A.breed); return { wa: A.wa, wr: A.wr, spoor: [b(A.wa) - .115, b(-A.wa) - .115], lamp: b(A.len - .12) * .8 }; });
/** Eén los wiel met de velg aan de kant van +x, draait om x. */
export function autoWiel(soort) { const { wr } = SOORT[soort], V = { vast: 1 }, L = (p, n) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), d = [[L([[wr * .6, -.1], [wr * .92, -.1], [wr, -.055], [wr, .055], [wr * .92, .1], [wr * .6, .1]], 24).rotateZ(-Math.PI / 2), '#101012', null, V], [L([[0, .09], [wr * .16, .095], [wr * .5, .06], [wr * .63, .098]], 24).rotateZ(-Math.PI / 2), soort === 3 ? '#c8ccd2' : '#9ba0a8', null, V]]; for (let i = 0; i < 5; i++) { const a = i * 1.2566; d.push([new T.SphereGeometry(.052, 8, 6).scale(.35, 1, 1), '#1a1a1e', zet(.08, Math.sin(a) * wr * .4, Math.cos(a) * wr * .4), V]); } return plak(d); }

/** Vloeiende buis langs z (of y): doorsnedes [plek, dx, dy, halve breedte, halve hoogte]. n = hoe vierkant (2 = rond). */
export function buis(st, n = 2, as = 'z', seg = 20) {
  const p = [], R = st.map(([a, x, y, w, h]) => Array.from({ length: seg }, (_, i) => { const t = i / seg * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), X = x + Math.sign(c) * Math.abs(c) ** (2 / n) * w, Y = y + Math.sign(s) * Math.abs(s) ** (2 / n) * h; return as === 'z' ? [X, Y, a] : [X, a, Y]; })), om = as !== 'z';
  const drie = (a, b, c) => p.push(...a, ...(om ? c : b), ...(om ? b : c)); for (let i = 1; i < R.length; i++) for (let k = 0; k < seg; k++) { const l = (k + 1) % seg, a = R[i - 1][k], b = R[i - 1][l], c = R[i][l], d = R[i][k]; drie(a, b, c); drie(a, c, d); }
  for (const [r, om2] of [[R[0], 1], [R[R.length - 1], 0]]) { const m = [0, 1, 2].map(j => r.reduce((q, v) => q + v[j], 0) / seg); for (let k = 0; k < seg; k++) { const a = r[k], b = r[(k + 1) % seg]; om2 ? drie(m, b, a) : drie(m, a, b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return glad(g, 55);
}

/** De scooter met koerier; vooruit = +z. */
export function bouwScooter(GL) {
  const cap = (r, l, s = 12) => new T.CapsuleGeometry(r, l, 5, s), bol = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
  const g = new T.Group(), romp = new T.Group(), mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, metalness: .05, clearcoat: .8, clearcoatRoughness: .1 }), stof = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), Z = '#ff3f7a', C = '#f4e9d8', D = '#17171c', X = '#c8ccd2', B = '#2b3a5e', J = '#ffb52e';
  const M = (d, m, ouder) => { const q = new T.Mesh(plak(d), m); q.castShadow = true; ouder.add(q); return q; };
  const wiel = z => { const w = new T.Group(); w.position.set(0, .24, z); M([[new T.TorusGeometry(.178, .064, 14, 36).rotateY(Math.PI / 2), D], [new T.CylinderGeometry(.13, .13, .07, 28).rotateZ(Math.PI / 2), X], ...[0, 1, 2, 3, 4].map(i => [bol(.026, 8, 6).scale(1.7, 1, 1).translate(0, .085, 0), D, zet(0, 0, 0, i * 1.2566)])], mat, w); return w; };
  const voor = new T.Group(); voor.position.set(0, 0, .52); romp.add(voor); const wv = wiel(.2), wa = wiel(-.56); voor.add(wv); romp.add(wa);
  // achterkant als een druppel, met een treeplank die omhoog loopt naar het schild
  M([[buis([[-.93, 0, .66, .03, .03], [-.88, 0, .64, .1, .09], [-.76, 0, .62, .165, .15], [-.6, 0, .6, .2, .19], [-.42, 0, .59, .2, .2], [-.26, 0, .57, .175, .2], [-.12, 0, .55, .14, .19], [-.02, 0, .52, .1, .16]], 2.3), Z],
    [buis([[-.86, .15, .33, .025, .03], [-.84, .15, .33, .045, .05], [-.6, .15, .3, .045, .05], [-.42, .13, .27, .025, .03]], 2.2), '#3a3c42'], [buis([[-.1, 0, .3, .13, .035], [.1, 0, .29, .16, .035], [.3, 0, .3, .165, .035], [.42, 0, .34, .15, .035], [.5, 0, .42, .13, .035]], 3), D],
    [buis([[-.72, 0, .8, .06, .02], [-.66, 0, .815, .13, .05], [-.45, 0, .82, .15, .055], [-.25, 0, .805, .145, .055], [-.08, 0, .79, .11, .05], [-.01, 0, .775, .05, .02]], 2.6), '#2b1e1a'], [buis([[-1, 0, .845, .15, .014], [-.68, 0, .845, .16, .014]], 5), X]], mat, romp);
  // voorkant: schild, spatbord, stuur, koplamp (draaien mee met sturen)
  M([[buis([[.3, 0, .02, .1, .05], [.42, 0, .035, .16, .06], [.6, 0, .05, .185, .07], [.78, 0, .035, .165, .065], [.92, 0, .005, .115, .055], [1.0, 0, -.02, .07, .045]], 2.5, 'y'), Z], [buis([[-.07, 0, .3, .03, .03], [0, 0, .4, .075, .045], [.1, 0, .465, .095, .05], [.22, 0, .475, .098, .05], [.34, 0, .42, .085, .045], [.43, 0, .32, .05, .035]], 2.4), Z],
    [cap(.036, .4), D, zet(0, .98, -.02, -.2)], [buis([[-.08, 0, 1.08, .05, .05], [-.03, 0, 1.085, .115, .09], [.05, 0, 1.085, .125, .1], [.1, 0, 1.08, .1, .085], [.125, 0, 1.08, .085, .075]], 2.2), Z], [bol(.076).scale(1, 1, .45), '#fffbe8', zet(0, 1.08, .125)], [cap(.022, .56).rotateZ(Math.PI / 2), X, zet(0, 1.14, -.06)], ...[-1, 1].flatMap(s => [[cap(.033, .1).rotateZ(Math.PI / 2), D, zet(s * .31, 1.14, -.06)], [bol(.052).scale(1.3, 1, .35), X, zet(s * .26, 1.3, -.02)], [cap(.008, .12), X, zet(s * .26, 1.22, -.04)], [cap(.018, .1), X, zet(s * .055, .32, .2)]])], mat, voor);
  const bak = new T.Group(); romp.add(bak); M([[buis([[-1.065, 0, 1.04, .17, .15], [-1.045, 0, 1.04, .195, .175], [-1, 0, 1.04, .205, .185], [-.68, 0, 1.04, .205, .185], [-.64, 0, 1.04, .195, .175], [-.62, 0, 1.04, .17, .15]], 6, 'z', 32), J], [buis([[-1.08, 0, 1.215, .17, .018], [-1.05, 0, 1.22, .205, .03], [-.63, 0, 1.22, .205, .03], [-.6, 0, 1.215, .17, .018]], 4, 'z', 24), C], [cap(.05, .14).rotateZ(Math.PI / 2).scale(1, 1, .12), C, zet(0, 1.03, -1.066)]], mat, bak);
  M([-1, 1].flatMap(s => [[cap(.088, .34, 14), D, zet(s * .12, .87, -.02, 1.42, 0, s * .06)], [cap(.066, .34, 14), D, zet(s * .14, .6, .2, -.12)], [cap(.056, .14, 14).rotateX(Math.PI / 2), C, zet(s * .14, .37, .26)]]), stof, romp);
  const man = new T.Group(); man.position.set(0, .86, -.24); romp.add(man);
  M([[buis([[-.05, 0, -.02, .17, .13], [.08, 0, -.01, .185, .135], [.25, 0, .02, .19, .14], [.4, 0, .05, .215, .14], [.5, 0, .065, .17, .115], [.56, 0, .075, .09, .08], [.6, 0, .08, .055, .055]], 2.3, 'y', 24), B], [cap(.02, .26).rotateZ(Math.PI / 2), J, zet(0, .33, -.105)], ...[-1, 1].flatMap(s => [[cap(.062, .25, 14), B, zet(s * .245, .37, .13, -.95, 0, s * .16)], [cap(.052, .25, 14), B, zet(s * .29, .27, .36, -1.42, s * -.05, 0)], [bol(.056), D, zet(s * .3, .28, .52)]])], stof, man);
  const hoofd = new T.Group(); hoofd.position.set(0, .74, .08); man.add(hoofd); M([[bol(.168, 28, 20).scale(.96, 1.02, 1.08), C], [bol(.152, 24, 14).scale(1, .62, .82), '#0e1218', zet(0, -.01, .07)], [new T.TorusGeometry(.17, .02, 8, 28, Math.PI).rotateY(Math.PI / 2).scale(1.2, 1, 1.05), Z, zet(0, .01, 0)], [cap(.05, .08), '#c08a62', zet(0, -.15, -.02)]], mat, hoofd);
  const licht = (x, y, z, s, k, ou) => { const q = new T.Sprite(new T.SpriteMaterial({ map: GL, color: k, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); q.position.set(x, y, z); q.scale.setScalar(s); ou.add(q); return q; };
  licht(0, 1.08, .2, .6, 0xfff2c8, voor); const rem = licht(0, .68, -.97, .55, 0xff2030, romp), achter = new T.Mesh(cap(.032, .1).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff2030 })); achter.position.set(0, .7, -.9); romp.add(achter); g.add(romp);
  // de hond rijdt later in het verhaal mee, voor op de treeplank
  const mee = new T.Group(); mee.position.set(0, .33, .2); mee.visible = false; romp.add(mee);
  // welke punten horen bij de lak en bij de helm? Die kun je in de garage een andere kleur geven
  const zoek = (ouder, hex) => { const k = new T.Color(hex), l = []; ouder.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color) return; const c = o.geometry.attributes.color, i = []; for (let q = 0; q < c.count; q++) { const v = c.getX(q) >= 2 ? 2 : 0; if (Math.abs(c.getX(q) - v - k.r) + Math.abs(c.getY(q) - v - k.g) + Math.abs(c.getZ(q) - v - k.b) < .002) i.push(q); } if (i.length) l.push([c, i]); }); return l; };
  const lak1 = zoek(g, Z), helm = zoek(hoofd, C), zet1 = (l, hex) => { const k = new T.Color(hex); for (const [c, i] of l) { for (const q of i) c.setXYZ(q, k.r, k.g, k.b); c.needsUpdate = true; } };
  return { g, romp, rem, voor, man, hoofd, bak, mee, wielen: [wv, wa], verf(k) { mat.color.setScalar(k); }, kleur(hex) { zet1(lak1, hex); }, helm(hex) { zet1(helm, hex); } };
}
