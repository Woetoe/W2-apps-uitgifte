/* Mokum bij Nacht — het spel: beeld, besturing, klussen en geluid. De stad staat in bouw.js, het rijden in stad.js. */
import * as T from './three.js';
import { D, HALF, WATERPEIL, laad, soort, nat, rijbaan, kleur, hoogte, droog, straat, langs, veld, lezen, verder, bereikbaar, stap } from './stad.js';
import { bouwStad, bouwScooter, zet } from './bouw.js';

const $ = id => document.getElementById(id), klem = (x, a, b) => Math.max(a, Math.min(b, x)), meng = (a, b, t) => a + (b - a) * t;
try { await laad(); } catch (e) { $('laad').textContent = 'De kaart kon niet geladen worden. Kijk of je internet hebt en open het spel opnieuw.'; await new Promise(() => {}); }
try { await Promise.all([document.fonts.load('italic 800 40px "Bricolage Grotesque"'), document.fonts.load('600 20px Figtree')]); } catch (e) { /* ander lettertype op de borden: niet erg */ }
await new Promise(r => setTimeout(r, 30));
const canvas = $('c');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('laad').textContent = 'Dit toestel kan geen 3D tekenen. Probeer het op een andere telefoon of laptop.'; await new Promise(() => {}); }   // hier stopt het spel, zonder foutmelding
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(66, 1, .1, 900), wereld = new T.Group(); scene.add(wereld);
scene.fog = new T.FogExp2(0xffffff, .004);

// ------------------------------------------------------------------ sfeer
const SFEER = {
  zon: { naam: 'Zonsondergang', boven: 0x3b3f86, midden: 0xff7a4a, onder: 0xffc56a, mist: 0xe58a62, dicht: .0036, zon: 0xff9a55, kracht: 3.1, zonY: .2, lucht: 0x9a86c8, grond: 0x7a4a3c, om: 1.5, ramen: .75, lamp: .6, plas: .28, nat: .42, regen: 0, ster: 0, belicht: 1.02 },
  nacht: { naam: 'Nacht', boven: 0x070818, midden: 0x1d1c46, onder: 0x5a2f62, mist: 0x241c42, dicht: .0052, zon: 0x8fa4ff, kracht: .55, zonY: .55, lucht: 0x4a55a0, grond: 0x3a2c44, om: 1.7, ramen: 1.5, lamp: 1, plas: .62, nat: .62, regen: 0, ster: 1, belicht: 1.12 },
  regen: { naam: 'Regen', boven: 0x10131f, midden: 0x2a3148, onder: 0x4a4560, mist: 0x2b3044, dicht: .0085, zon: 0x9fb0d8, kracht: .45, zonY: .7, lucht: 0x6272a0, grond: 0x34343f, om: 1.6, ramen: 1.5, lamp: 1, plas: .7, nat: .92, regen: 1, ster: 0, belicht: 1.15 }
};
const ZON = new T.Vector3(-.62, .2, .76), zon = new T.DirectionalLight(0xffffff, 1), hemel = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(zon, zon.target, hemel);
zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); Object.assign(zon.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 }); zon.shadow.bias = -.0012; zon.shadow.normalBias = .12;
const lucht = new T.Mesh(new T.SphereGeometry(700, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, zk: { value: new T.Color() }, zd: { value: new T.Vector3() }, ster: { value: 0 }, wolk: { value: 1 } },
  vertexShader: 'varying vec3 d; void main(){ d = position / 700.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 a, b, c, zk, zd; uniform float ster, wolk;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec3 q = normalize(d); float y = max(q.y, 0.); vec3 k = mix(c, b, smoothstep(0., .16, y)); k = mix(k, a, smoothstep(.12, .62, y));
      float z = max(dot(q, normalize(zd)), 0.); k += zk * (pow(z, 900.) * 6. + pow(z, 24.) * .38 + pow(z, 5.) * .16);
      vec2 p = q.xz / (y + .16) * vec2(1.1, 2.6); float w = n(p) * .55 + n(p * 2.3) * .3 + n(p * 5.) * .15; w = smoothstep(.52, .86, w) * smoothstep(.02, .2, y) * wolk; k = mix(k, mix(b * 1.25 + zk * .25, c, .35), w * .75);
      if (ster > 0.) { vec2 s = floor(q.xz / (y + .3) * 160.); k += step(.9975, h(s)) * smoothstep(.12, .4, y) * ster; }
      gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
lucht.frustumCulled = false; lucht.renderOrder = -10; wereld.add(lucht);

// ------------------------------------------------------------------ natte straat en water: de stad gespiegeld
const spiegels = [], U = { beeld: { value: null }, maat: { value: new T.Vector2(1, 1) }, tijd: { value: 0 }, nat: { value: .5 }, aan: { value: 1 }, mist: { value: new T.Color() } };
const stad = bouwStad(wereld, spiegels);
const doel = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType }); U.beeld.value = doel.texture;
function glans(mat, water) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uBeeld: U.beeld, uMaat: U.maat, uTijd: U.tijd, uNat: U.nat, uAan: U.aan, uMist: U.mist }); if (!water) Object.assign(s.uniforms, { uK1: stad.kaarten.k1, uK2: stad.kaarten.k2, uKlinker: stad.kaarten.klinker, uStoep: stad.kaarten.stoep, uAsfalt: stad.kaarten.asfalt, uGras: stad.kaarten.gras });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; uniform sampler2D uBeeld; uniform vec2 uMaat; uniform float uTijd, uNat, uAan; uniform vec3 uMist; ${water ? '' : 'uniform sampler2D uK1, uK2, uKlinker, uStoep, uAsfalt, uGras;'}
      float hh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', water ? '' : `
      vec2 kp = (vWp.xz + 600.) / 1200.; vec4 k1 = texture2D(uK1, kp), k2 = texture2D(uK2, kp); if (k1.b > .5) discard;
      float baan = smoothstep(.42, .58, k1.r), gr = smoothstep(.4, .6, k1.g + (nn(vWp.xz * 1.7) - .5) * .35) * (1. - baan), asf = smoothstep(.42, .58, k2.g), rand = smoothstep(.2, .34, k1.r) * (1. - smoothstep(.46, .54, k1.r)) * (1. - gr);
      vec3 kn = texture2D(uKlinker, vWp.xz / 3.4).rgb, ks = texture2D(uStoep, vWp.xz / 2.4).rgb, kst = mix(kn, texture2D(uAsfalt, vWp.xz / 4.).rgb, asf);
      vec3 kg = mix(ks, kst, baan); kg = mix(kg, texture2D(uGras, vWp.xz / 5.).rgb, gr); kg = mix(kg, vec3(.42, .4, .37), rand * .7); diffuseColor.rgb = kg * (.86 + .28 * nn(vWp.xz * .21));`)
      .replace('#include <opaque_fragment>', `
      vec3 oog = normalize(cameraPosition - vWp); float schuin = pow(1. - max(oog.y, 0.), ${water ? '3.' : '4.'});
      ${water ? 'vec2 g = vec2(nn(vWp.xz * 1.1 + uTijd * .5) + nn(vWp.xz * 2.7 - uTijd * .8) * .5 - .75, nn(vWp.zx * 1.3 - uTijd * .45) - .5) * vec2(.022, .05); float sterk = .4 + .55 * schuin;'
        : 'float plasje = smoothstep(.74 - uNat * .3, .84 - uNat * .26, nn(vWp.xz * .3) * .72 + nn(vWp.xz * 1.4) * .28); vec2 g = (vec2(nn(vWp.xz * 9.), nn(vWp.zx * 9.)) - .5) * mix(vec2(.012, .05), vec2(.003, .004), plasje); float sterk = (.06 + .62 * schuin) * mix(.3, 1.2, plasje) * smoothstep(0., .6, uNat) * (1. - gr * .9); outgoingLight *= mix(1., mix(.86, .5, plasje * (1. - gr)), uNat);'}
      vec2 sp = gl_FragCoord.xy / uMaat + g * min(1., 14. / length(cameraPosition - vWp)) ; vec3 sb = texture2D(uBeeld, clamp(sp, .002, .998)).rgb;
      outgoingLight = mix(outgoingLight, mix(uMist, sb, uAan), clamp(sterk, 0., .92));
      #include <opaque_fragment>`);
  };
}
glans(stad.weg, false); glans(stad.water, true);
const snij = [new T.Plane(new T.Vector3(0, -1, 0), -.04)], geen = [];

const speler = bouwScooter(stad.gloedPlaat); wereld.add(speler.g);
const koplamp = new T.SpotLight(0xfff0cc, 60, 34, .5, .7, 1.4); scene.add(koplamp, koplamp.target);

// regen: korte streepjes die met je mee bewegen
const RN = 900, rg = new T.BufferGeometry(), rp = new Float32Array(RN * 6), rz = Array.from({ length: RN }, () => [Math.random() * 40 - 20, Math.random() * 16, Math.random() * 40 - 20, 15 + Math.random() * 7]); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
const regen = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xb8c8ee, transparent: true, opacity: .34, fog: false })); regen.frustumCulled = false; scene.add(regen);
// doel: een lichtbundel op de kade
const bundel = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 26, 24, 1, true).translate(0, 13, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: U.tijd }, vertexShader: 'varying float y; void main(){ y = position.y / 26.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; uniform float t; void main(){ float a = pow(1. - y, 2.2) * (.55 + .2 * sin(y * 40. - t * 6.)); gl_FragColor = vec4(1., .78, .2, a * .75); }' })); bundel.renderOrder = 8; scene.add(bundel);

let nu = 'zon';
function sfeer(k) {
  nu = k; const s = SFEER[k], u = lucht.material.uniforms; u.a.value.set(s.boven); u.b.value.set(s.midden); u.c.value.set(s.onder); u.zk.value.set(s.zon); ZON.y = s.zonY; u.zd.value.copy(ZON).normalize(); u.ster.value = s.ster; u.wolk.value = k === 'regen' ? 1.3 : 1;
  scene.fog.color.set(s.mist); scene.fog.density = s.dicht; U.mist.value.set(s.mist); zon.color.set(s.zon); zon.intensity = s.kracht; hemel.color.set(s.lucht); hemel.groundColor.set(s.grond); hemel.intensity = s.om;
  stad.huizen.emissiveIntensity = s.ramen; stad.gloed.material.opacity = s.lamp * .62; stad.plas.opacity = s.plas; stad.halo.opacity = s.plas * .8; stad.brug.material.opacity = Math.min(1, s.lamp + .1); stad.peer.material.opacity = Math.min(1, s.lamp + .1); stad.kap.color.set(0xffdca0).multiplyScalar(.8 + s.lamp); U.nat.value = s.nat; regen.visible = !!s.regen; koplamp.intensity = k === 'zon' ? 26 : 70; renderer.toneMappingExposure = s.belicht;
  stad.bodem.material.color.set(s.mist).multiplyScalar(.3); $('sfeer').textContent = s.naam; geluid.regen(s.regen);
}

// ------------------------------------------------------------------ geluid (alles berekend, geen bestanden)
const geluid = (() => {
  let c = null, motor, mg, filter, ruis, rg2, hoofd, uit = false, wilRegen = 0;
  const start = () => { if (c) { c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); hoofd = c.createGain(); hoofd.gain.value = uit ? 0 : .5; hoofd.connect(c.destination); motor = c.createOscillator(); motor.type = 'sawtooth'; const m2 = c.createOscillator(); m2.type = 'square'; m2.detune.value = -1190; filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 400; mg = c.createGain(); mg.gain.value = .0; motor.connect(filter); m2.connect(filter); filter.connect(mg); mg.connect(hoofd); motor.start(); m2.start(); motor._2 = m2;
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruis = b; const n = c.createBufferSource(); n.buffer = b; n.loop = true; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2600; rg2 = c.createGain(); rg2.gain.value = wilRegen * .07; n.connect(f); f.connect(rg2); rg2.connect(hoofd); n.start(); };
  const toon = (f, t, duur, vol, soortG = 'sine') => { if (!c) return; const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + t; o.type = soortG; o.frequency.value = f; g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + duur); o.connect(g); g.connect(hoofd); o.start(n); o.stop(n + duur); };
  const plof = (f, duur, vol) => { if (!c) return; const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), n = c.currentTime; s.buffer = ruis; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, n); fl.frequency.exponentialRampToValueAtTime(90, n + duur); g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + duur); s.connect(fl); fl.connect(g); g.connect(hoofd); s.start(n, Math.random()); s.stop(n + duur); };
  let si = null; return { pauze(p) { if (c) { if (p) c.suspend(); else c.resume(); } }, sirene(k, t) { if (!c) return; if (!si) { si = c.createOscillator(); si.type = 'triangle'; si.g = c.createGain(); si.g.gain.value = 0; si.connect(si.g); si.g.connect(hoofd); si.start(); } si.frequency.setTargetAtTime(Math.sin(t * 5) > 0 ? 580 : 440, c.currentTime, .02); si.g.gain.setTargetAtTime(k * .12, c.currentTime, .1); }, start, regen(a) { wilRegen = a; if (rg2) rg2.gain.value = a * .07; }, motor(v, gas) { if (!c) return; const f = 42 + Math.abs(v) * 7.5 + gas * 12, n = c.currentTime; motor.frequency.setTargetAtTime(f, n, .06); motor._2.frequency.setTargetAtTime(f, n, .06); filter.frequency.setTargetAtTime(260 + gas * 520 + Math.abs(v) * 26, n, .08); mg.gain.setTargetAtTime(.06 + gas * .07, n, .1); },
    toeter() { toon(392, 0, .32, .2, 'square'); toon(494, 0, .32, .16, 'square'); }, klap(k) { plof(900, .3, klem(k * .07, .08, .7)); }, plons() { plof(3200, 1.1, .8); }, rinkel() { toon(1900 + Math.random() * 1500, 0, .18, .05, 'triangle'); plof(2600, .12, .12); }, goed() { [523, 659, 784, 1047].forEach((f, i) => toon(f, i * .08, .3, .16, 'triangle')); }, fout() { toon(220, 0, .25, .16, 'triangle'); toon(165, .18, .4, .16, 'triangle'); }, uit(u) { uit = u; if (hoofd) hoofd.gain.value = u ? 0 : .5; } };
})();

// ------------------------------------------------------------------ besturing: toetsen, duimen en controller
const toets = {}, duim = { stuur: 0, gas: 0, rem: 0 }; let bezig = false, padVorig = {};
const KEY = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'g', w: 'g', W: 'g', ArrowDown: 'b', s: 'b', S: 'b', ' ': 'h' };
addEventListener('keydown', e => { if (KEY[e.key]) { toets[KEY[e.key]] = 1; if (bezig) e.preventDefault(); } if ((e.key === 'h' || e.key === 'H') && !e.repeat) toeter(); if (!bezig && (e.key === 'Enter' || e.key === ' ') && !$('rij').hidden && document.activeElement !== $('rij')) begin(); });
addEventListener('keyup', e => { if (KEY[e.key]) toets[KEY[e.key]] = 0; });
addEventListener('blur', () => { for (const k in toets) toets[k] = 0; duim.gas = duim.rem = duim.stuur = 0; });
document.addEventListener('contextmenu', e => e.preventDefault());
{ const el = $('stuur'), knop = el.firstElementChild; let id = null, x0 = 0;
  const zetS = v => { duim.stuur = v; knop.style.transform = `translateX(${v * 40}px)`; };
  el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); const r = el.getBoundingClientRect(); x0 = r.left + r.width / 2; zetS(klem((e.clientX - x0) / 48, -1, 1)); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) zetS(klem((e.clientX - x0) / 48, -1, 1)); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (e.pointerId === id) { id = null; zetS(0); } });
  for (const k of ['gas', 'rem']) { const b = $(k); b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); duim[k] = 1; b.classList.add('in'); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { duim[k] = 0; b.classList.remove('in'); }); }
  $('bel').addEventListener('pointerdown', toeter); }
function invoer() {
  let stuur = (toets.r || 0) - (toets.l || 0) + duim.stuur, gas = Math.max(toets.g || 0, duim.gas), rem = Math.max(toets.b || 0, duim.rem), hand = !!toets.h;
  if (duim.gas && duim.rem) { hand = true; rem = 0; }   // op de telefoon: gas en rem samen = glijden
  const pads = navigator.getGamepads ? [...navigator.getGamepads()] : [], p = pads.find(q => q && q.connected && q.axes.length > 1);
  if (p) { const b = i => (p.buttons[i] ? p.buttons[i].value : 0), a = p.axes[0]; if (Math.abs(a) > .12) stuur += Math.sign(a) * ((Math.abs(a) - .12) / .88) ** 1.4; stuur += b(15) - b(14); gas = Math.max(gas, b(7)); rem = Math.max(rem, b(6)); hand = hand || b(0) > .5; if (b(1) > .5 && !padVorig[1]) toeter(); if (b(3) > .5 && !padVorig[3]) $('sfeer').click(); if (!bezig && !$('rij').hidden && (b(0) > .5 || b(9) > .5)) begin(); padVorig = { 1: b(1) > .5, 3: b(3) > .5 }; if (gas || Math.abs(a) > .3) document.body.classList.add('pad'); }
  return { stuur: klem(stuur, -1, 1), gas: klem(gas, 0, 1), rem: klem(rem, 0, 1), hand };
}

// ------------------------------------------------------------------ klussen
const st = { x: 0, z: 0, y: 0, yaw: 0, vx: 0, vz: 0, vy: 0, hang: 0, v: 0, slip: 0, top: 15.5 };
// je werkt je omhoog: naam, vanaf hoeveel bezorgingen, topsnelheid (m/s), beloning x, wat je bezorgt
const RANG = [
  ['Krantenbezorger', 0, 15, 1, ['Ochtendkrant', 'Avondkrant', 'Stapel folders', 'Buurtkrantje']],
  ['Flitsbezorger', 3, 17, 1.5, ['Pizza', 'Halfje wit', 'Vergeten sleutels', 'Bitterballen', 'Melk voor de koffie']],
  ['Marktkoopman', 7, 18.5, 2, ['Bos tulpen', 'Kist mango’s', 'Kaasplank', 'Verse stroopwafels', 'Rol stof', 'Kilo haring']],
  ['Baas van de koeriers', 12, 20, 3, ['Schilderij', 'Bruidstaart', 'Kat in een mandje', 'Viool', 'Trouwringen']],
  ['Dealer', 18, 22, 6, ['Zakje “oregano”', 'Verdacht pakje', 'Doos zonder afzender', 'Sporttas, niet openmaken']]
], BRAAF = ['Koning van Oost', 18, 22, 5, ['Gouden bakfiets', 'Koningstaart', 'Lintje van de burgemeester', 'Sleutel van de buurt']];
const bewaar = { lees() { try { return JSON.parse(localStorage.getItem('mokum') || '{}'); } catch (e) { return {}; } }, schrijf() { try { localStorage.setItem('mokum', JSON.stringify({ geld, bezorgd, onder })); } catch (e) { /* zonder opslag begin je gewoon opnieuw */ } } };
const oudSpel = bewaar.lees(); let klus = null, geld = oudSpel.geld | 0, reeks = 0, bezorgd = oudSpel.bezorgd | 0, onder = oudSpel.onder !== false, rang = 0, route = null;
const rangen = () => (onder ? RANG : [...RANG.slice(0, 4), BRAAF]), welkeRang = () => { let k = 0; rangen().forEach((r, i) => { if (bezorgd >= r[1]) k = i; }); return k; }, isDealer = () => onder && rang === 4;
function zetRang(meld) { const n = welkeRang(), hoger = n > rang; rang = n; const r = rangen()[rang], v = rangen()[rang + 1]; st.top = r[2]; $('rang').textContent = v ? `Level ${rang + 1} · ${r[0]} · nog ${v[1] - bezorgd}` : `Level ${rang + 1} · ${r[0]}`; if (hoger && meld) { window.mokumPunten(true); roep(`Level ${rang + 1}: ${r[0]}!`, 2.6); if (isDealer() && nu === 'zon') sfeer('nacht'); } speler.verf(isDealer() ? .22 : 1); }
function nieuweKlus() {
  const r = rangen()[rang], ver = [150, 220, 300, 420, 520][rang];
  for (let i = 0; i < 300; i++) {
    const w = D.wegen[Math.floor(Math.random() * D.wegen.length)]; if (!w.naam) continue; const s = Math.random() * w.L, [a, b, dx, dz] = langs(w, s), k = Math.random() < .5 ? -1 : 1, o = w.groot ? 5.6 : 4.9, x = a - dz * k * o, z = b + dx * k * o, d = Math.hypot(x - st.x, z - st.z);
    if (d < 70 || d > ver + i || Math.max(Math.abs(x), Math.abs(z)) > 560 || soort(x, z, 1.3) !== 'weg' || rijbaan(x, z) || !bereikbaar(x, z)) continue;
    const f = veld(x, z), l = lezen(f, st.x, st.z); if (l > 1e8) continue; route = f;
    klus = { x, z, tijd: Math.round(12 + l / (r[2] * .46)), wat: r[4][Math.floor(Math.random() * r[4].length)], waar: `${w.naam} ${2 * Math.floor(s / 6) + (k > 0 ? 1 : 2)}`, a: l }; break;
  }
  bundel.position.set(klus.x, 0, klus.z); $('wat').textContent = `${klus.wat} naar ${klus.waar}`;
  if (isDealer()) politie.start(6);
}
let roepT = 0; function roep(t, d = 1.3) { $('roep').textContent = t; $('roep').classList.add('aan'); roepT = d; }

// ------------------------------------------------------------------ domino's, mensen, boten
const mat = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = new T.Vector3(), een = new T.Vector3(1, 1, 1), YAS = new T.Vector3(0, 1, 0), XAS = new T.Vector3(1, 0, 0);
function fietsen(dt) {
  let anders = false;
  for (const f of stad.fietsG.wie) {
    const dx = f.x - st.x, dz = f.z - st.z;
    if (!f.kant && dx * dx + dz * dz < .8 && st.y < 1 && Math.hypot(st.vx, st.vz) > 1.2) { f.kant = (st.vx * Math.sin(f.yaw) + st.vz * Math.cos(f.yaw)) >= 0 ? 1 : -1; f.snel = 2; st.vx *= .9; st.vz *= .9; geluid.rinkel(); if (!stad.vielen) roep('Domino!', .9); stad.vielen = 2; }
    if (f.kant && f.val < 1.36) { f.snel += 9 * dt; f.val = Math.min(1.36, f.val + f.snel * dt); anders = true; if (f.val > .42) for (const o of stad.fietsG.wie) if (!o.kant && o.rij === f.rij && Math.abs(o.i - f.i) === 1 && ((o.x - f.x) * Math.sin(f.yaw) + (o.z - f.z) * Math.cos(f.yaw)) * f.kant > 0) { o.kant = f.kant; o.snel = 1.2; if (Math.random() < .5) geluid.rinkel(); }
      mat.compose(v1.set(f.x, .02, f.z), q1.setFromAxisAngle(YAS, f.yaw).multiply(q2.setFromAxisAngle(XAS, f.val * f.kant)), een); f.m.copy(mat); if (f.n >= 0) stad.fietsG.m.setMatrixAt(f.n, mat); }
  }
  if (stad.vielen) stad.vielen = Math.max(0, stad.vielen - dt); if (anders) stad.fietsG.m.instanceMatrix.needsUpdate = true;
}
const willekeurig = (min, max) => { for (let i = 0; i < 40; i++) { const w = D.wegen[Math.floor(Math.random() * D.wegen.length)], s = Math.random() * w.L, [x, z] = langs(w, s), d = Math.hypot(x - st.x, z - st.z); if (d > min && d < max && Math.max(Math.abs(x), Math.abs(z)) < 585) return { w, s }; } return null; };
function mensen(dt, t) {
  stad.mensen.forEach((m, i) => {
    let ver = Math.hypot(m.x - st.x, m.z - st.z); if (!m.w || ver > 130) { const n = willekeurig(m.w ? 70 : 8, 125); if (n) { m.w = n.w; m.s = n.s; m.o = (Math.random() < .5 ? -1 : 1) * (n.w.naam === 'Dapperstraat' ? Math.random() * 1.6 : (n.w.groot ? 5.4 : 4.9)); m.dx = m.dz = m.op = 0; } if (!m.w) return; }
    m.s += m.v * dt; if (m.s > m.w.L || m.s < 0) { m.v *= -1; m.s = klem(m.s, 0, m.w.L); }
    const [a, b, dx, dz] = langs(m.w, m.s), px = a - dz * m.o + m.dx, pz = b + dx * m.o + m.dz, ax = px - st.x, az = pz - st.z, l = Math.hypot(ax, az), snel = Math.hypot(st.vx, st.vz); m.x = px; m.z = pz;
    if (l < 1.5 + snel * .28 && snel > 2 && (ax * st.vx + az * st.vz) > -1 && !m.op) { const s = Math.sign(ax * st.vz - az * st.vx) || 1; m.sx = st.vz / snel * s; m.sz = -st.vx / snel * s; if (soort(px + m.sx * 1.9, pz + m.sz * 1.9, .2) !== 'weg') { m.sx *= -1; m.sz *= -1; } m.op = .55; if (Math.random() < .35) roep(['Hé!', 'Kijk uit!', 'Fietspad!', 'Rustig aan!', 'Hallo zeg!'][Math.floor(Math.random() * 5)], .8); }
    let y = Math.abs(Math.sin(t * 6 * Math.abs(m.v) + m.fase)) * .06;
    if (m.op) { m.op = Math.max(0, m.op - dt); m.dx += m.sx * 3.6 * dt; m.dz += m.sz * 3.6 * dt; y = Math.sin((1 - m.op / .55) * Math.PI) * .7; } else { m.dx *= Math.exp(-dt * .5); m.dz *= Math.exp(-dt * .5); }
    if (soort(px, pz) !== 'weg') mat.makeScale(0, 0, 0); else mat.compose(v1.set(px, hoogte(px, pz) + y, pz), q1.setFromAxisAngle(YAS, Math.atan2(dx, dz) + (m.v > 0 ? 0 : Math.PI)), een); stad.mensMesh.setMatrixAt(i, mat);
  }); stad.mensMesh.instanceMatrix.needsUpdate = true;
}
// verkeer: auto's rijden rechts over de echte straten en kiezen op elke kruising een nieuwe weg
const eind = new Map(), ek = (x, z) => Math.round(x / 6) + ',' + Math.round(z / 6); D.wegen.forEach(w => { if (w.naam === 'Dapperstraat') return; for (const [p, k] of [[w.p[0], 1], [w.p[w.p.length - 1], -1]]) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = ek(p[0] + i * 6, p[1] + j * 6); if (!eind.has(q)) eind.set(q, []); eind.get(q).push({ w, k }); } });
for (let i = 0; i < 34; i++) stad.verkeer.push({ w: null, s: 0, k: 1, v: 0, x: 9999, z: 9999, dx: 0, dz: 1 });
function verkeer(dt) {
  stad.verkeer.forEach((c, i) => {
    if (!c.w || Math.hypot(c.x - st.x, c.z - st.z) > 190) { const n = willekeurig(c.w ? 100 : 25, 180); if (!n || n.w.naam === 'Dapperstraat' || n.w.L < 12) return; c.w = n.w; c.s = n.s; c.k = Math.random() < .5 ? 1 : -1; c.v = 4; const [a, b, dx, dz] = langs(c.w, c.s); c.dx = dx * c.k; c.dz = dz * c.k; c.x = a; c.z = b; }
    let max = c.w.groot ? 10 : 6.5; for (const o of [st, ...stad.verkeer]) { if (o === c) continue; const ax = o.x - c.x, az = o.z - c.z, voor = ax * c.dx + az * c.dz, zij = Math.abs(ax * c.dz - az * c.dx); if (voor > 0 && voor < 5 + c.v * 1.1 && zij < 1.7 && (o === st || o.dx * c.dx + o.dz * c.dz > -.4)) max = Math.min(max, Math.max(0, voor - 5.2)); }
    c.v += klem(max - c.v, -14 * dt, 4 * dt); c.s += c.v * c.k * dt;
    if (c.s > c.w.L || c.s < 0) { const e = c.k > 0 ? c.w.p[c.w.p.length - 1] : c.w.p[0], l = (eind.get(ek(...e)) || []).filter(q => q.w !== c.w && Math.hypot((q.k > 0 ? q.w.p[0] : q.w.p[q.w.p.length - 1])[0] - e[0], (q.k > 0 ? q.w.p[0] : q.w.p[q.w.p.length - 1])[1] - e[1]) < 7).filter(q => { const n = langs(q.w, q.k > 0 ? 1 : q.w.L - 1); return n[2] * q.k * c.dx + n[3] * q.k * c.dz > -.6; }); if (l.length) { const n = l[Math.floor(Math.random() * l.length)]; c.w = n.w; c.k = n.k; c.s = n.k > 0 ? 0 : n.w.L; } else { c.k *= -1; c.s = klem(c.s, 0, c.w.L); } }
    const [a, b, dx, dz] = langs(c.w, c.s), o = c.w.groot ? 1.5 : 1.05, X = a - dz * c.k * o, Z = b + dx * c.k * o, z1 = 1 - Math.exp(-dt * 5); c.x = Math.hypot(X - c.x, Z - c.z) > 9 ? X : meng(c.x, X, z1 + .1); c.z = Math.hypot(X - c.x, Z - c.z) > 9 ? Z : meng(c.z, Z, z1 + .1); c.dx = meng(c.dx, dx * c.k, z1); c.dz = meng(c.dz, dz * c.k, z1); const h = Math.hypot(c.dx, c.dz) || 1; c.dx /= h; c.dz /= h;
    mat.compose(v1.set(c.x, hoogte(c.x, c.z), c.z), q1.setFromAxisAngle(YAS, Math.atan2(c.dx, c.dz) - Math.PI / 2), een); stad.verkeerMesh.setMatrixAt(i, mat);
  }); stad.verkeerMesh.instanceMatrix.needsUpdate = true;
}
const lang = D.wegen.filter(w => w.naam === 'Linnaeusstraat').sort((a, b) => b.L - a.L)[0], tram = { s: 60, k: 1, stil: 0 };
function boten(dt, t) {
  for (const b of stad.boten) { b.s += b.v * dt; if (b.s > b.w.L || b.s < 0) { b.v *= -1; b.s = klem(b.s, 0, b.w.L); } const [x, z, dx, dz] = langs(b.w, b.s), g = Math.sign(b.v), y = Math.atan2(-dz * g, dx * g); b.g.position.set(x, WATERPEIL + Math.sin(t * .8 + b.w.L) * .05, z); b.g.rotation.y += Math.atan2(Math.sin(y - b.g.rotation.y), Math.cos(y - b.g.rotation.y)) * Math.min(1, dt * .7); }
  if (stad.wieken) stad.wieken.rotation.z = t * .5;
  for (const q of stad.treinen) { q.s += q.v * dt; const T0 = q.w.L + 700; if (q.s > T0) q.s = -200; if (q.s < -200) q.s = T0; q.bak.forEach((g, i) => { const s = q.s - i * 25 * Math.sign(q.v); g.visible = s > 12 && s < q.w.L - 12; if (!g.visible) return; const [a, b] = langs(q.w, s - 11), [c, d] = langs(q.w, s + 11), l = Math.hypot(c - a, d - b) || 1; g.position.set((a + c) / 2 - (d - b) / l * q.d, 5.35, (b + d) / 2 + (c - a) / l * q.d); g.rotation.y = Math.atan2(c - a, d - b); }); }
  { const v = tram.stil > 0 ? 0 : 7; tram.stil -= dt; const vx = st.x - tram.x, vz = st.z - tram.z, voor = vx * tram.dx + vz * tram.dz; if (!(voor > 0 && voor < 20 && Math.abs(vx * tram.dz - vz * tram.dx) < 1.9)) tram.s += v * tram.k * dt; if (tram.s > lang.L - 14 || tram.s < 14) { tram.k *= -1; tram.s = klem(tram.s, 14, lang.L - 14); tram.stil = 5; } stad.tram.children.forEach((g, i) => { const s = tram.s + (i - 1) * 9, [a, b] = langs(lang, s - 4), [c, d] = langs(lang, s + 4), l = Math.hypot(c - a, d - b) || 1, o = 1.5 * tram.k; g.position.set((a + c) / 2 - (d - b) / l * o, .1, (b + d) / 2 + (c - a) / l * o); g.rotation.y = Math.atan2(c - a, d - b); if (i === 1) { tram.x = g.position.x; tram.z = g.position.z; tram.dx = (c - a) / l * tram.k; tram.dz = (d - b) / l * tram.k; } }); }
}
// politie (alleen in het laatste level): volgt de kortste weg naar jou; stilstaan naast een wagen = opgepakt
const politie = { t: 0, f: null, ft: 0, pak: 0, weg: 0,
  start(na) { if (stad.politie.some(p => p.aan) || this.t > 0) return; this.t = na; },
  stop() { this.t = 0; this.pak = 0; for (const p of stad.politie) { p.aan = false; p.g.visible = false; } $('hud').classList.remove('jacht'); },
  stap(dt, t) {
    if (this.t > 0 && (this.t -= dt) <= 0) { roep('Politie! Wegwezen!', 1.8); $('hud').classList.add('jacht'); this.weg = 0; const n = Math.min(3, 1 + Math.floor((bezorgd - 18) / 3)); stad.politie.forEach((p, i) => { if (i >= n) return; for (let k = 0; k < 30; k++) { const q = willekeurig(70, 140); if (!q) continue; const [x, z] = langs(q.w, q.s); if (!bereikbaar(x, z) || soort(x, z, 1) !== 'weg') continue; Object.assign(p, { x, z0: z, yaw: 0, v: 0, aan: true }); break; } }); }
    const er = stad.politie.filter(p => p.aan); if (!er.length) return; this.ft -= dt; if (this.ft <= 0 || !this.f) { this.f = veld(st.x, st.z, 420); this.ft = .8; } let dichtbij = 1e9;
    for (const p of er) { const d = Math.hypot(st.x - p.x, st.z - p.z0); dichtbij = Math.min(dichtbij, d); const n = d < 9 ? [st.x, st.z] : verder(this.f, p.x, p.z0, 3) || [st.x, st.z]; let y = Math.atan2(n[0] - p.x, n[1] - p.z0) - p.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); p.yaw += klem(y, -3.2 * dt, 3.2 * dt); p.v = meng(p.v, (d < 4 ? 2 : 13.5 + rang * .4) * (Math.abs(y) > .9 ? .4 : 1), 1 - Math.exp(-dt * 1.6)); let vx = Math.sin(p.yaw) * p.v, vz = Math.cos(p.yaw) * p.v; for (const o of er) if (o !== p) { const a = p.x - o.x, b = p.z0 - o.z0, l = Math.hypot(a, b); if (l < 4 && l > .01) { vx += a / l * 3; vz += b / l * 3; } } const nx = p.x + vx * dt, nz = p.z0 + vz * dt; if (soort(nx, nz, .8) === 'weg') { p.x = nx; p.z0 = nz; } else { if (soort(nx, p.z0, .8) === 'weg') p.x = nx; else if (soort(p.x, nz, .8) === 'weg') p.z0 = nz; p.v *= .9; p.vast = (p.vast || 0) + dt; if (p.vast > 1.5) { const q = verder(this.f, p.x, p.z0, 2); if (q) { p.x = q[0]; p.z0 = q[1]; } p.vast = 0; } }
      p.g.visible = true; p.g.position.set(p.x, hoogte(p.x, p.z0), p.z0); p.g.rotation.y = p.yaw; p.z.material.color.set(Math.sin(t * 14 + p.x) > 0 ? 0x2a6aff : 0xff2a3a); p.z.material.opacity = .9; if (d < 1.9) { const a = (st.x - p.x) / (d || 1), b = (st.z - p.z0) / (d || 1); st.vx += a * 2.5; st.vz += b * 2.5; } }
    geluid.sirene(klem(1 - dichtbij / 120, 0, 1), t);
    this.weg = dichtbij > 115 ? this.weg + dt : 0; if (this.weg > 6) { this.stop(); geluid.sirene(0, t); roep('Afgeschud!', 1.6); geld += 10; return; }
    this.pak = dichtbij < 3.4 && Math.abs(st.v) < 3.5 && plonsT <= 0 ? this.pak + dt : Math.max(0, this.pak - dt); if (this.pak > 1) { const b = Math.min(geld, Math.max(20, Math.round(geld * .3))); geld -= b; reeks = 0; this.stop(); geluid.sirene(0, t); geluid.fout(); roep(`Opgepakt! Boete €${b}`, 2.8); st.vx = st.vz = 0; nieuweKlus(); bewaar.schrijf(); }
  } };

function toeter() { if (!bezig) return; geluid.toeter(); for (const m of stad.mensen) { if (!m.op && Math.hypot(m.x - st.x, m.z - st.z) < 9) { m.sx = m.sz = 0; m.op = .5; } } }

// ------------------------------------------------------------------ rijden
let plonsT = 0, schok = 0, luchtT = 0;
function rijden(dt) {
  const inp = bezig ? invoer() : { stuur: 0, gas: 0, rem: 0, hand: false };
  if (plonsT > 0) { plonsT -= dt; st.y = Math.max(-3.2, st.y - dt * 1.7); st.x += st.vx * dt * .3; st.z += st.vz * dt * .3; if (plonsT <= 0) { const [x, z] = droog(st.x, st.z); st.x = x; st.z = z; Object.assign(st, { y: hoogte(x, z), vx: 0, vz: 0, vy: 0, v: 0, hang: 0, yaw: richting() }); kam.los = 1; } geluid.motor(0, 0); return inp; }
  const u = stap(st, inp, dt);
  if (u.plons) { plonsT = 1.5; geluid.plons(); roep('Plons!', 1.4); schok = .5; if (klus) klus.tijd -= 3; }
  if (u.klap > 2) { geluid.klap(u.klap); schok = Math.min(1, u.klap * .06); }
  luchtT = u.lucht ? luchtT + dt : (luchtT > .42 ? (roep('Vliegende koerier!', .9), 0) : 0);
  // rijdende auto's en de tram duwen je opzij
  for (const c of [...stad.verkeer, tram]) { const ax = st.x - c.x, az = st.z - c.z; if (!(ax * ax + az * az < 260)) continue; const L = c === tram ? 13.4 : 2.1, B = c === tram ? 1.3 : .95, l = ax * c.dx + az * c.dz, q = ax * c.dz - az * c.dx; if (Math.abs(l) < L + .4 && Math.abs(q) < B + .4 && st.y < 1.6) { let nx, nz, diep; if (B + .4 - Math.abs(q) < L + .4 - Math.abs(l)) { const k = Math.sign(q) || 1; nx = c.dz * k; nz = -c.dx * k; diep = B + .4 - Math.abs(q); } else { const k = Math.sign(l) || 1; nx = c.dx * k; nz = c.dz * k; diep = L + .4 - Math.abs(l); } if (soort(st.x + nx * diep, st.z + nz * diep, .3) !== 'dicht') { st.x += nx * diep; st.z += nz * diep; } const vv = (c.v || 0), i = -((st.vx - c.dx * vv) * nx + (st.vz - c.dz * vv) * nz); if (i > 0) { st.vx += nx * i * 1.4; st.vz += nz * i * 1.4; if (i > 2) { geluid.klap(i); schok = Math.min(1, i * .07); } } } }
  // bomen, lantaarns, kramen en geparkeerde auto's
  for (const [x, z, r] of stad.botsen(st.x, st.z)) { const dx = st.x - x, dz = st.z - z, a = r + .38; if (Math.abs(dx) < a && Math.abs(dz) < a && st.y < 1.6) { const l = Math.hypot(dx, dz) || .01; if (l < a) { const nx = dx / l, nz = dz / l, i = -(st.vx * nx + st.vz * nz); st.x = x + nx * a; st.z = z + nz * a; if (i > 0) { st.vx += nx * i * 1.3; st.vz += nz * i * 1.3; if (i > 2) { geluid.klap(i); schok = Math.min(1, i * .06); } } } } }
  geluid.motor(st.v, inp.gas); return inp;
}

/** Neus in de richting van de route. */
function richting() { const q = route && verder(route, st.x, st.z, 6); return q ? Math.atan2(q[0] - st.x, q[1] - st.z) : 0; }

// ------------------------------------------------------------------ camera
const kam = { yaw: 0, x: 0, z: 0, y: 3, los: 1, fov: 66 }, kijk = new T.Vector3();
function camera(dt, t) {
  const snel = Math.max(0, st.v), staand = cam.aspect < .8;
  if (!bezig) { const a = t * .045 + 2.4; cam.position.set(140 + Math.sin(a) * 120, 34, -75 + Math.cos(a) * 120); cam.lookAt(140 - Math.sin(a) * 30, staand ? -8 : 6, -75 - Math.cos(a) * 30); cam.fov = staand ? 74 : 56; cam.updateProjectionMatrix(); return; }
  let dy = Math.atan2(Math.sin(st.yaw - kam.yaw), Math.cos(st.yaw - kam.yaw)); kam.yaw += dy * (kam.los ? 1 : 1 - Math.exp(-dt * (3.2 + snel * .12)));
  let af = 4.7 + snel * .085; const fx = Math.sin(kam.yaw), fz = Math.cos(kam.yaw); while (af > 1.6 && soort(st.x - fx * af, st.z - fz * af, .25) === 'dicht') af -= .3;
  const w = kam.los ? 1 : 1 - Math.exp(-dt * 9); kam.af = kam.los ? af : meng(kam.af, af, af < kam.af ? w : w * .35);
  const gx = st.x - fx * kam.af, gz = st.z - fz * kam.af, gy = Math.max(st.y, plonsT > 0 ? -.4 : st.y) + 2.45 + snel * .012 + (kam.markt = meng(kam.markt || 0, onderweg === 'Dapperstraat' ? 1.1 : 0, .04)); kam.y = kam.los ? gy : meng(kam.y, gy, 1 - Math.exp(-dt * 7)); kam.los = 0;
  schok = Math.max(0, schok - dt * 1.8); const s = schok * schok * .5;
  cam.position.set(gx + (Math.random() - .5) * s, Math.max(kam.y, hoogte(gx, gz) + 1) + (Math.random() - .5) * s, gz + (Math.random() - .5) * s);
  kijk.set(st.x + fx * 3.2, st.y + 1.25, st.z + fz * 3.2); cam.up.set(Math.cos(kam.yaw) * st.hang * -.1, 1, -Math.sin(kam.yaw) * st.hang * -.1); cam.lookAt(kijk);
  kam.fov = meng(kam.fov, (staand ? 74 : 60) + snel * .95, 1 - Math.exp(-dt * 4)); cam.fov = kam.fov; cam.updateProjectionMatrix();
}

// ------------------------------------------------------------------ kaartje en cijfers
const kc = $('kaart'), kx = kc.getContext('2d');
const groot = document.createElement('canvas'); groot.width = groot.height = 1200;
{ const x = groot.getContext('2d'), im = x.createImageData(1200, 1200), d = im.data; for (let j = 0; j < 1200; j++) for (let i = 0; i < 1200; i++) { const [w, g, b, v] = kleur(i - HALF + .5, j - HALF + .5), k = (j * 1200 + i) * 4, c = b > 127 ? [47, 127, 154] : w > 127 ? [238, 222, 200] : v > 127 ? [64, 46, 84] : g > 127 ? [70, 120, 74] : [140, 124, 132]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } x.putImageData(im, 0, 0);
  x.strokeStyle = '#e8b84a'; x.lineWidth = 5; for (const w of stad.spoor) { x.beginPath(); w.p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + HALF, b + HALF)); x.stroke(); } }
function kaartje() {
  const S = 224, sch = .9, c = S / 2, m = 98; kx.setTransform(1, 0, 0, 1, 0, 0); kx.clearRect(0, 0, S, S); kx.save(); kx.beginPath(); kx.arc(c, c, c - 2, 0, 7); kx.clip(); kx.translate(c, c + 20); kx.rotate(kam.yaw + Math.PI); kx.scale(sch, sch); kx.drawImage(groot, -st.x - HALF, -st.z - HALF);
  if (route && klus) { kx.strokeStyle = '#ffd23f'; kx.lineWidth = 6; kx.lineJoin = 'round'; kx.beginPath(); kx.moveTo(0, 0); let x = st.x, z = st.z; for (let i = 0; i < 22; i++) { const q = verder(route, x, z, 3); if (!q || q[0] === x && q[1] === z) break; [x, z] = q; kx.lineTo(x - st.x, z - st.z); } kx.stroke(); }
  kx.restore(); const a = kam.yaw + Math.PI, stip = (px, pz, r, k) => { const dx = px - st.x, dz = pz - st.z, l = Math.hypot(dx, dz) * sch; let X = (dx * Math.cos(a) - dz * Math.sin(a)) * sch, Y = (dx * Math.sin(a) + dz * Math.cos(a)) * sch + 20; const n = Math.hypot(X, Y); if (n > m) { X *= m / n; Y *= m / n; } kx.beginPath(); kx.arc(c + X, c + Y, r, 0, 7); kx.fillStyle = k; kx.fill(); kx.lineWidth = 4; kx.strokeStyle = '#1a1030'; kx.stroke(); };
  for (const p of stad.politie) if (p.aan) stip(p.x, p.z0, 9, '#3a7aff'); if (klus) stip(klus.x, klus.z, 11, '#ffd23f');
  kx.translate(c, c + 20); kx.rotate(Math.atan2(Math.sin(kam.yaw - st.yaw), Math.cos(kam.yaw - st.yaw))); kx.beginPath(); kx.moveTo(0, -15); kx.lineTo(10, 11); kx.lineTo(0, 6); kx.lineTo(-10, 11); kx.closePath(); kx.fillStyle = '#ff4f8b'; kx.fill(); kx.strokeStyle = '#fff'; kx.lineWidth = 3; kx.stroke();
}

// ------------------------------------------------------------------ beeldkwaliteit: vanzelf zo mooi als het toestel aankan
const STAND = ['vanzelf', 'licht', 'mooi']; let stand = 0, trap = 3, teller = 0, telT = 0, fps = 0, rust = 3;
const TRAP = [[.55, 0, 0], [.7, 256, 0], [.85, 384, 1], [1, 512, 1], [1.35, 640, 1], [1.8, 768, 1]];   // [scherpte, spiegelbeeld, schaduw]
function kwaliteit() {
  const [p, s, sch] = TRAP[stand === 1 ? 1 : stand === 2 ? 5 : trap]; renderer.setPixelRatio(Math.min(p, window.devicePixelRatio || 1)); const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.getDrawingBufferSize(U.maat.value);
  U.aan.value = s ? 1 : 0; if (s) { const f = s / Math.max(w, h); doel.setSize(Math.round(w * f), Math.round(h * f)); } if (zon.castShadow !== !!sch) zon.castShadow = !!sch;
  $('beeld').textContent = 'Beeld: ' + STAND[stand];
}
addEventListener('resize', kwaliteit);
$('beeld').onclick = () => { stand = (stand + 1) % 3; if (!stand) trap = 3; kwaliteit(); };
$('sfeer').onclick = () => { const k = Object.keys(SFEER); sfeer(k[(k.indexOf(nu) + 1) % k.length]); };
let stil = false; $('geluid').onclick = () => { stil = !stil; geluid.uit(stil); $('geluid').textContent = stil ? 'Geluid uit' : 'Geluid aan'; };
function meet(dt) {
  teller++; telT += dt; if (telT < 1) return; fps = teller / telT; teller = telT = 0; $('fps').textContent = `${Math.round(fps)} beelden per seconde`;
  if (rust > 0) { rust--; return; } if (stand) return;
  if (fps < 45 && trap > 0) { trap--; rust = 2; kwaliteit(); } else if (fps > 57 && trap < 5 && !meet.top) { trap++; rust = 3; meet.op = 1; kwaliteit(); } if (fps < 45 && meet.op) meet.top = 1;
}

// ------------------------------------------------------------------ de lus
let vorig = 0, hudT = 0, onderweg = ''; const near = [1e9, 0, -1];
function teken() {
  if (U.aan.value) {
    wereld.scale.y = -1; renderer.clippingPlanes = snij; for (const m of spiegels) m.visible = false; bundel.visible = false; const r = regen.visible; regen.visible = false; stad.plasMesh.visible = false; for (const w of stad.wijken) if (w.halo) w.halo.visible = false; stad.bodem.visible = false;
    renderer.setRenderTarget(doel); renderer.toneMapping = T.NoToneMapping; renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.toneMapping = T.ACESFilmicToneMapping;
    wereld.scale.y = 1; renderer.clippingPlanes = geen; for (const m of spiegels) m.visible = true; bundel.visible = !!klus && bezig; regen.visible = r; stad.plasMesh.visible = true; for (const w of stad.wijken) if (w.halo) w.halo.visible = true; stad.bodem.visible = true;
  } else bundel.visible = !!klus && bezig;
  renderer.shadowMap.needsUpdate = zon.castShadow; renderer.render(scene, cam);
}
function beeldje(ms) {
  requestAnimationFrame(beeldje); const echt = (ms - vorig) / 1000 || .016; vorig = ms; if (document.hidden) return; const dt = Math.min(.05, echt), t = ms / 1000; U.tijd.value = t % 1000;
  let inp; for (let i = 0, n = Math.max(1, Math.ceil(dt / .017)); i < n; i++) inp = rijden(dt / n);
  fietsen(dt); mensen(dt, t); verkeer(dt); boten(dt, t); if (bezig) politie.stap(dt, t); camera(dt, t);
  { const x = bezig ? st.x : cam.position.x, z = bezig ? st.z : cam.position.z; if (Math.hypot(x - near[0], z - near[1]) > 9 || near[2] !== trap + stand * 10) { near[0] = x; near[1] = z; near[2] = trap + stand * 10; stad.naderen(x, z, [.4, .55, .75, .9, 1, 1][stand === 1 ? 1 : stand === 2 ? 5 : trap]); } }
  speler.g.visible = bezig; speler.g.position.set(st.x, st.y, st.z); speler.g.rotation.set(0, st.yaw - klem(st.slip * .05, -.5, .5), 0); const vx = Math.sin(st.yaw), vz = Math.cos(st.yaw), hl = hoogte(st.x + vx * .6, st.z + vz * .6) - hoogte(st.x - vx * .6, st.z - vz * .6); speler.romp.rotation.set(-Math.atan2(hl, 1.2) * (st.y <= hoogte(st.x, st.z) + .1 ? 1 : 0) + (plonsT > 0 ? .7 : 0), 0, st.hang); speler.rem.scale.setScalar(inp.rem || inp.hand ? 1.3 : .45);
  koplamp.position.set(st.x + vx * .6, st.y + .95, st.z + vz * .6); koplamp.target.position.set(st.x + vx * 12, st.y - .2, st.z + vz * 12); koplamp.visible = bezig;
  const mx = bezig ? st.x : cam.position.x, mz = bezig ? st.z : cam.position.z; zon.target.position.set(Math.round(mx / 4) * 4 + (bezig ? Math.round(vx * 3) * 5 : 0), 0, Math.round(mz / 4) * 4 + (bezig ? Math.round(vz * 3) * 5 : 0)); zon.position.copy(ZON).normalize().multiplyScalar(130).add(zon.target.position); lucht.position.copy(cam.position); lucht.position.y = 0;
  if (regen.visible) { for (let i = 0; i < RN; i++) { const r = rz[i]; r[1] -= r[3] * dt; if (r[1] < -1) r[1] += 16; const X = ((r[0] - cam.position.x) % 40 + 60) % 40 - 20 + cam.position.x, Z = ((r[2] - cam.position.z) % 40 + 60) % 40 - 20 + cam.position.z, Y = r[1]; rp.set([X, Y, Z, X + .03 + st.vx * .012, Y + .42, Z + st.vz * .012], i * 6); } rg.attributes.position.needsUpdate = true; }
  if (bezig && klus) {
    klus.tijd -= dt; const a = Math.hypot(klus.x - st.x, klus.z - st.z), q = a > 14 && verder(route, st.x, st.z, 7) || [klus.x, klus.z];
    if (a < 3.4) { const f = Math.max(0, Math.round(klus.tijd)), e = Math.round((5 + f) * rangen()[rang][3]); reeks++; bezorgd++; geld += e; if (bezorgd % 5 === 0) window.mokumPunten(false); geluid.goed(); roep(reeks > 2 ? `${reeks} op rij! +€${e}` : `Bezorgd! +€${e}`, 1.6); if (isDealer()) { politie.stop(); geluid.sirene(0, t); } zetRang(true); nieuweKlus(); bewaar.schrijf(); }
    else if (klus.tijd <= 0) { reeks = 0; geluid.fout(); roep('Te laat!', 1.4); if (isDealer()) { politie.stop(); geluid.sirene(0, t); } nieuweKlus(); }
    $('wijs').style.transform = `rotate(${-Math.atan2(q[0] - st.x, q[1] - st.z) + kam.yaw}rad)`;
  }
  if (roepT > 0 && (roepT -= dt) <= 0) $('roep').classList.remove('aan');
  if (bezig && (hudT += dt) > .08) { hudT = 0; $('kmu').textContent = Math.round(Math.abs(st.v) * 3.6); $('tijd').textContent = Math.max(0, Math.ceil(klus.tijd)) + ' s'; $('tijd').className = klus.tijd < 8 ? 'laat' : ''; $('geld').textContent = '€' + geld; const w = straat(st.x, st.z); onderweg = w && w.d < 7 ? w.w.naam : ''; $('straat').textContent = w && w.d < 16 ? w.w.naam : ''; kaartje(); }
  teken(); meet(echt);
}
function begin() { if (bezig) return; bezig = true; onder = $('onder').checked; geluid.start(); $('start').hidden = true; $('hud').hidden = false; Object.assign(st, { x: 127, z: -104, y: 0, yaw: .28 }); rang = welkeRang(); zetRang(false); nieuweKlus(); st.yaw = richting(); kam.yaw = st.yaw; kam.los = 1; roep('Rijden maar!', 1.4); rust = 2; bewaar.schrijf(); document.activeElement && document.activeElement.blur(); }
$('onder').checked = onder; $('opnieuw').hidden = !bezorgd; $('opnieuw').onclick = () => { geld = bezorgd = 0; bewaar.schrijf(); $('opnieuw').hidden = true; };
$('rij').onclick = begin;
sfeer('zon'); kwaliteit();
renderer.compile(scene, cam); $('laad').textContent = 'Dit is Amsterdam-Oost, op de echte kaart. Je begint als krantenbezorger op de Dappermarkt en werkt je omhoog.'; $('rij').hidden = $('uitleg').hidden = $('keus').hidden = false;
requestAnimationFrame(beeldje);
addEventListener('visibilitychange', () => geluid.pauze(document.hidden));
window.mokumLoopt = () => bezig;   // voor de tv: de controller is dan van het spel
window.__mokum = { st, cam, sfeer, renderer, stad, kam, begin, zet, soort, verder, politie, straat, droog, veld, get route() { return route; }, zetBezorgd(n) { bezorgd = n; zetRang(true); nieuweKlus(); }, get rang() { return rang; }, get geld() { return geld; }, get klus() { return klus; }, get fps() { return fps; }, zetStand(n) { stand = n; kwaliteit(); } };
