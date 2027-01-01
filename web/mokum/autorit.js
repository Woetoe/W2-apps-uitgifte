/* Mokum bij Nacht — zelf autorijden: hoe een auto stuurt, remt en botst, het model met losse wielen en lampen,
   en wat er met een voorbijganger gebeurt die je aantikt: omvallen, even liggen, opstaan en mopperen. */
import * as T from './three.js';
import { soort, vloer as hoogte, diep } from './stad.js';
import { auto, autoWiel, MATEN } from './wagen.js';

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
/** Per soort: naam, topsnelheid (m/s), trekkracht, halve lengte, halve breedte, wielbasis. */
export const WAGEN = [['Hatchback', 22, 6.2, 2, .86], ['Bestelbus', 18.5, 4.8, 2.45, .92], ['Stationwagen', 24, 6.6, 2.25, .88], ['Beierse sportsedan', 33, 10.5, 2.35, .9]].map(([naam, top, kracht, len, half], i) => ({ naam, top, kracht, len, half, basis: MATEN[i].wa * 2 }));
/** De drie rondjes waarmee een auto botst: voor, midden en achter. */
export const rondjes = W => [0, W.len - W.half, W.half - W.len];

/** De auto een stapje verder; zelfde afspraken als stap() van de scooter. botsen(x, z) geeft palen, bomen en auto's in de buurt. */
export function autoStap(st, inp, dt, W, botsen) {
  const uit = { klap: 0, plons: false, lucht: false }; let fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), v = st.vx * fx + st.vz * fz, zij = st.vx * fz - st.vz * fx; const vast = st.y <= hoogte(st.x, st.z) + .03;
  if (vast) { v += inp.gas * W.kracht * (1 - Math.max(0, v) / W.top) * dt; if (inp.rem) v = v > .3 ? Math.max(0, v - inp.rem * 15 * dt) : Math.max(-6, v - inp.rem * 4.2 * dt); if (inp.hand) v -= Math.sign(v) * Math.min(Math.abs(v), 6.5 * dt); v *= Math.exp(-(inp.gas ? .015 : .3) * dt); }
  // sturen via de voorwielen: stapvoets een krappe bocht, hard rijden een ruime; met de handrem breekt de achterkant uit
  const a = Math.abs(v), hoek = inp.stuur * .66 / (1 + a * .06), grip = (inp.hand ? 15 : 10.5) / Math.max(a, 1.5), draai = vast ? klem(v / W.basis * Math.tan(hoek) * (inp.hand ? 1.5 : 1), -grip, grip) : 0;
  st.yaw -= draai * dt; zij *= Math.exp(-(inp.hand ? 1.05 : 6) * (vast ? 1 : .1) * dt); st.slip = zij; st.v = v; st.vx = v * fx + zij * fz; st.vz = v * fz - zij * fx;
  st.hang += (klem(-draai * a * .006, -.07, .07) - st.hang) * Math.min(1, dt * 7); st.x += st.vx * dt; st.z += st.vz * dt; fx = Math.sin(st.yaw); fz = Math.cos(st.yaw);
  const duw = (nx, nz, diep, o) => { st.x += nx * diep; st.z += nz * diep; const i = -(st.vx * nx + st.vz * nz); if (i > 0) { st.vx += nx * i * 1.22; st.vz += nz * i * 1.22; st.vx *= .985; st.vz *= .985; uit.klap = Math.max(uit.klap, i); st.yaw += klem(o * (fz * nx - fx * nz) * i * .035, -.05, .05); } else st.yaw += klem(o * (fz * nx - fx * nz) * .006, -.01, .01); };
  for (const o of rondjes(W)) {
    const X = () => st.x + fx * o, Z = () => st.z + fz * o;
    for (let n = 0; n < 3 && soort(X(), Z(), W.half) === 'dicht'; n++) { let ax = 0, az = 0; for (let i = 0; i < 16; i++) { const h = i * .3927, p = Math.sin(h), q = Math.cos(h); for (const r of [.5, 1.1]) if (soort(X() + p * r, Z() + q * r, W.half) !== 'dicht') { ax += p; az += q; } if (soort(X() + p * W.half, Z() + q * W.half, .05) === 'dicht') { ax -= p; az -= q; } } const l = Math.hypot(ax, az); if (l < .01) { st.x -= st.vx * dt * 1.5; st.z -= st.vz * dt * 1.5; st.vx *= -.3; st.vz *= -.3; uit.klap = Math.max(uit.klap, 3); break; } duw(ax / l, az / l, .05, o); }
    for (const [x, z, r] of botsen(X(), Z())) { const dx = X() - x, dz = Z() - z, d = r + W.half; if (Math.abs(dx) < d && Math.abs(dz) < d && st.y < 1.6) { const l = Math.hypot(dx, dz) || .01; if (l < d) duw(dx / l, dz / l, d - l, o); } }
  }
  st.y += st.vy * dt; st.vy -= 13 * dt; const g1 = hoogte(st.x, st.z); if (diep(st.x, st.z)) { if (st.y < .1) uit.plons = true; uit.lucht = true; return uit; }
  if (st.y <= g1) { const g0 = hoogte(st.x - st.vx * dt, st.z - st.vz * dt); st.y = g1; st.vy = dt > 0 ? klem((g1 - g0) / dt, -6, 5) : 0; } else if (st.y > g1 + .15) uit.lucht = true; return uit;
}

/** Het model waar je in rijdt: vier soorten met losse, sturende wielen en lampen. */
export function bouwWagen(lak, GL, vlek) {
  const g = new T.Group(), romp = new T.Group(), kist = new Map(), kk = new T.Color(); g.add(romp); const gloed = (k, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: GL, color: k, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); m.scale.setScalar(s); romp.add(m); return m; };
  const voor = [gloed(0xfff0cc, .8), gloed(0xfff0cc, .8)], achter = [gloed(0xff2a1a, .5), gloed(0xff2a1a, .5)], W = []; const schaduw = new T.Mesh(vlek.g.clone().rotateY(Math.PI / 2), vlek.m); schaduw.position.y = .03; schaduw.renderOrder = 1; g.add(schaduw); let nu = null, rol = 0;
  return { g, romp, voor, achter,
    kies(s, kleur) { if (!kist.has(s)) { const m = new T.InstancedMesh(auto(s, { zonderWiel: true }).rotateY(-Math.PI / 2), lak, 1); m.setMatrixAt(0, new T.Matrix4()); m.castShadow = true; m.frustumCulled = false; m.setColorAt(0, kk.set('#fff')); romp.add(m); const wg = autoWiel(s), M = MATEN[s], w = []; for (const q of [1, -1]) for (const k of [1, -1]) { const d = new T.Group(), r = new T.Mesh(wg, lak); r.castShadow = true; d.position.set(-k * M.spoor[q > 0 ? 0 : 1], M.wr, q * M.wa); const as = new T.Group(); as.add(r); if (k > 0) r.rotation.y = Math.PI; d.add(as); g.add(d); w.push({ d, as, voor: q > 0 }); } kist.set(s, { m, w }); }
      for (const [k, q] of kist) { q.m.visible = k === s; for (const r of q.w) r.d.visible = k === s; } nu = kist.get(s); nu.m.setColorAt(0, kk.set(kleur)); nu.m.instanceColor.needsUpdate = true; W[0] = WAGEN[s]; const M = MATEN[s]; for (const i of [0, 1]) { voor[i].position.set((i ? 1 : -1) * M.lamp, s === 1 ? .9 : .7, W[0].len - .02); achter[i].position.set((i ? 1 : -1) * (M.lamp + .06), s === 1 ? 1.15 : .79, -W[0].len); } },
    /** Elk beeldje: plek, helling van de straat, duiken bij remmen, draaiende wielen en remlichten. */
    stap(dt, st, o) { const s = Math.sin(st.yaw), c = Math.cos(st.yaw), w = W[0], L = w.basis / 2, a = hoogte(st.x + s * L, st.z + c * L), b = hoogte(st.x - s * L, st.z - c * L), los = st.y > hoogte(st.x, st.z) + .15; g.position.set(st.x, los || o.nat ? st.y : Math.max(st.y, (a + b) / 2), st.z); g.rotation.set(o.nat ? .25 : los ? -klem(st.vy * .04, -.2, .2) : -Math.atan2(a - b, w.basis), st.yaw, 0, 'YXZ'); romp.rotation.set(-o.duik * .0042, 0, st.hang); romp.position.y = Math.sin(performance.now() / 23) * .0015 - Math.abs(o.duik) * .0012; rol += st.v * dt / MATEN[WAGEN.indexOf(w)].wr; for (const q of nu.w) { q.d.rotation.y = q.voor ? -o.stuur * .6 / (1 + Math.abs(st.v) * .05) : 0; if (!(o.hand && !q.voor)) q.as.rotation.x = rol % 6.2832; } for (const q of voor) { q.scale.setScalar(o.groot ? 1.7 : .85); q.material.opacity = o.dag ? .55 : 1; } for (const q of achter) { q.scale.setScalar(o.rem ? 1.25 : .5); q.material.color.set(o.achteruit ? 0xfff4e0 : 0xff2a1a); } } };
}

// ---- voorbijgangers die omvallen
export const AU = ['Au! Mijn stroopwafel!', 'Hé! Ik loop hier!', 'Mijn pak komt net van de stomerij.', 'Niks gebeurd. Alleen mijn trots.', 'Kijk uit je doppen, joh!', 'En dat op de stoep…', 'Zo lig je, zo sta je weer.', 'Ik zag sterretjes. Mooi wel.', 'Dat wordt een blauwe plek.', 'Daar gaat mijn koffie.'], AUFIETS = ['Mijn bel doet het nog!', 'Slag in mijn wiel. Lekker dan.', 'Ik had voorrang!', 'Alweer een geschaafde knie.', 'Zo leer ik ook vallen.'];
const LIG = 1.5, OP = 2.9, KLAAR = 3.6;
/** Tik iemand om. v = [vx, vz] van wat hem raakt. Niemand raakt gewond: hij zweeft een stukje, ligt even en staat weer op. */
export function valOm(m, vx, vz) { const s = Math.hypot(vx, vz) || 1, k = Math.min(6.5, 1.2 + s * .3); m.val = { t: 0, vx: vx / s * k, vz: vz / s * k, naar: Math.atan2(vx, vz), h: Math.min(1.5, .35 + s * .055), gezegd: false }; m.op = 0; m.sta = m.zwaai = 0; }
/** Hoe ligt hij er nu bij? Geeft { klaar, kantel (0 staat, 1 ligt), y, schuif: [dx, dz], zwaai, zeg }. */
export function valStap(m, dt) { const q = m.val; q.t += dt; const t = q.t, lucht = t < .55, glij = lucht ? 1 : Math.exp(-(t - .55) * 6), zacht = x => x * x * (3 - 2 * x); const kantel = t < .42 ? zacht(t / .42) : t < OP ? 1 : t < KLAAR ? 1 - zacht((t - OP) / (KLAAR - OP)) : 0; const zeg = !q.gezegd && t > LIG; if (zeg) q.gezegd = true; return { klaar: t >= KLAAR, kantel, y: lucht ? Math.sin(t / .55 * Math.PI) * q.h : t < .85 ? Math.sin((t - .55) / .3 * Math.PI) * .1 * q.h : 0, schuif: [q.vx * glij * dt, q.vz * glij * dt], zwaai: t < .7 || t > OP, sterren: t > .5 && t < OP, zeg }; }
/** Draaiende sterretjes boven wie er ligt. */
export function sterretjes(max = 8) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .045 : .11, a = i * .6283; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const m = new T.InstancedMesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0xffd23f, side: T.DoubleSide, fog: false }), max * 4), M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), e = new T.Vector3(1, 1, 1), Y = new T.Vector3(0, 1, 0); m.frustumCulled = false; m.count = 0; let n = 0; return { m, begin() { n = 0; }, bij(x, y, z, t) { if (n >= max * 4) return; for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.571; m.setMatrixAt(n++, M.compose(v.set(x + Math.sin(a) * .3, y + Math.sin(a * 2) * .05, z + Math.cos(a) * .3), q.setFromAxisAngle(Y, a), e)); } }, klaar() { m.count = n; m.instanceMatrix.needsUpdate = true; } }; }
