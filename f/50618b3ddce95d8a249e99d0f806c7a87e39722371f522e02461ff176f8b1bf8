/* Mokum bij Nacht — wat je voelt en ziet als je rijdt: bandensporen, rook en trillen. */
import * as T from './three.js';

/** Bandensporen: een vaste voorraad streepjes op straat, het oudste wordt hergebruikt. */
export function bandensporen(max = 260) {
  const g = new T.BufferGeometry(), p = new Float32Array(max * 18), a = new Float32Array(max * 6); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('sterk', new T.BufferAttribute(a, 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'attribute float sterk; varying float s; void main(){ s = sterk; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float s; void main(){ gl_FragColor = vec4(.03, .03, .035, s); }' })); m.frustumCulled = false; m.renderOrder = 1;
  let n = 0, oud = null; return { m, /** Nieuw stukje van de vorige plek naar (x, y, z); sterk 0 = band los van de grond. */
    trek(x, y, z, sterk) { if (sterk <= 0) { oud = null; return; } if (!oud) { oud = [x, y, z]; return; } const dx = x - oud[0], dz = z - oud[2], l = Math.hypot(dx, dz); if (l < .16) return; if (l < 3) { const b = .045, ox = -dz / l * b, oz = dx / l * b, q = [[oud[0] - ox, oud[1], oud[2] - oz], [oud[0] + ox, oud[1], oud[2] + oz], [x + ox, y, z + oz], [x - ox, y, z - oz]]; [0, 1, 2, 0, 2, 3].forEach((k, i) => { p.set(q[k], n * 18 + i * 3); a[n * 6 + i] = sterk; }); n = (n + 1) % max; g.attributes.position.needsUpdate = g.attributes.sterk.needsUpdate = true; } oud = [x, y, z]; },
    vervaag(f) { for (let i = 0; i < a.length; i++) a[i] *= f; g.attributes.sterk.needsUpdate = true; } };
}

/** Trillen op telefoon en controller; uit te zetten. */
export const tril = { aan: true, t: 0, doe(ms, kracht = .5) { const nu = performance.now(); if (!this.aan || nu - this.t < 90) return; this.t = nu; try { if (navigator.vibrate) navigator.vibrate(Math.round(ms)); } catch (e) { /* dit toestel trilt niet: niet erg */ }
  const p = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected && q.vibrationActuator) : null; if (p && p.vibrationActuator.playEffect) p.vibrationActuator.playEffect('dual-rumble', { duration: ms * 1.6, strongMagnitude: Math.min(1, kracht), weakMagnitude: Math.min(1, kracht * .7) }).catch(() => {}); } };

/** Glijden met de handrem laadt een duwtje op. Geeft bij het loslaten hoeveel m/s je erbij krijgt. */
export function drift() { let t = 0; return { get t() { return t; }, stap(glijdt, los, dt) { if (glijdt) { t = Math.min(2.2, t + dt); return 0; } if (los) { const k = t > .55 ? 1.6 + t * 1.7 : 0; t = 0; return k; } t = Math.max(0, t - dt * 2); return 0; } }; }
