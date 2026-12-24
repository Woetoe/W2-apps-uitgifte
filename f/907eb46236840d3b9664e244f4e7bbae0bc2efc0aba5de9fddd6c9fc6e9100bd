// pressure: Pressure: geluid en muziek (Web Audio) (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global G, S, view -- namen uit de andere scripts van deze pagina */
/* exported musicFor, poof */
let ac = null, noiseBuf = null, master = null;
function audio() {
if (!S.sound) return null;
try {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
} catch (e) { return null; }
}
function noise(a) {
if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
const n = a.createBufferSource(); n.buffer = noiseBuf; return n;
}
function tone(f, d, type, vol, delay, f2, out) {
const a = audio(); if (!a) return;
try {
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out || master); o.start(t); o.stop(t + d + 0.02);
} catch (e) { /* geluid kan niet: niet erg */ }
}
function poof(size) {          // rookwolk knapt: ruis door een dalend filter + een plopje
const a = audio(); if (!a) return;
try {
  const t = a.currentTime, n = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.setValueAtTime(2400 - size * 260, t); f.frequency.exponentialRampToValueAtTime(220, t + 0.25);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + 0.32);
} catch (e) { /* geluid kan niet: niet erg */ }
tone(520 - size * 55, 0.12, 'sine', 0.12, 0, 160 - size * 12);
}
/** Muziek hoort nu: geluid en muziek aan, een level loopt (niet op pauze) en de pagina is te zien. */
function muziekGewenst() {
return S.sound && S.music && !W2.radio.aan() && view === 'game' && G && !G.paused && (G.phase === 'play' || G.phase === 'count' || G.phase === 'clear') && !document.hidden;
}
function musicFor() {   // muziek alleen tijdens een level
const want = muziekGewenst();
if (want && !MUS.on) MUS.start(); else if (!want && MUS.on) MUS.stop();
}
/* ---------- eigen reggae-deuntje: one drop, skank op 2 en 4, rollende bas (zelf bedacht) ---------- */
const MUS = {
on: false, next: 0, step: 0, timer: 0, bus: null,
BPM: 76,
// akkoorden per maat (4 maten): grondtoon bas (Hz) en drieklank voor de skank
CH: [
  { b: 55.0, c: [220.0, 261.6, 329.6] },     // Am
  { b: 73.42, c: [293.7, 349.2, 440.0] },    // Dm
  { b: 49.0, c: [196.0, 246.9, 293.7] },     // G
  { b: 41.2, c: [329.6, 392.0, 493.9] }      // Em
],
// baslijn per maat: [16e-stap, halve tonen boven de grondtoon, lengte in 16en]
BASS: [[0, 0, 3], [3, 0, 1], [6, 3, 2], [8, 7, 2], [11, 5, 1], [12, 7, 2], [14, 10, 2]],
start() {
  const a = audio(); if (!a || !S.music || this.on) return;
  this.on = true; this.step = 0; this.next = a.currentTime + 0.08;
  this.bus = a.createGain(); this.bus.gain.value = 0.55; this.bus.connect(master);
  const tick = () => { if (!this.on) return; this.schedule(); this.timer = setTimeout(tick, 60); };
  tick();
},
stop() {
  this.on = false; clearTimeout(this.timer);
  if (this.bus && ac) { try { const g = this.bus; g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); setTimeout(() => { try { g.disconnect(); } catch (e) { /* was al gesloten: niet erg */ } }, 400); } catch (e) { /* was al gesloten: niet erg */ } }
  this.bus = null;
},
schedule() {
  const a = ac; if (!a) return;
  const s16 = 60 / this.BPM / 4;
  while (this.next < a.currentTime + 0.25) {
    this.play(this.step, this.next, s16);
    this.next += s16; this.step = (this.step + 1) % 64;
  }
},
play(st, t, s16) {
  const bar = Math.floor(st / 16), s = st % 16, C = this.CH[bar], out = this.bus;
  if (!out) return;
  // hihat op de achtsten, iets harder op de tussentellen
  if (s % 2 === 0) this.hat(t, s % 4 === 2 ? 0.05 : 0.025);
  // one drop: kick + rimshot op tel 3
  if (s === 8) { this.kick(t); this.rim(t); }
  if (bar === 3 && s === 14) this.rim(t, 0.04);
  // skank op 2 en 4
  if (s === 4 || s === 12) C.c.forEach((f, i) => this.skank(f, t + i * 0.004, s16 * 1.2));
  // orgel-bubble zachtjes op de achtste tussentellen
  if (s === 2 || s === 6 || s === 10 || s === 14) this.skank(C.c[1] * 2, t, s16 * 0.6, 0.012, 'sine');
  // bas
  for (const [bs, semi, len] of this.BASS) if (bs === s) this.bass(C.b * Math.pow(2, semi / 12), t, s16 * len * 0.92);
},
osc(f, type, t, d, vol, filt) {
  const a = ac, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  if (filt) { o.connect(filt); filt.connect(g); } else o.connect(g);
  g.connect(this.bus); o.start(t); o.stop(t + d + 0.03);
},
bass(f, t, d) {
  const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 420; f2.Q.value = 2;
  this.osc(f, 'triangle', t, d, 0.32, f2);
  this.osc(f * 2, 'sine', t, d * 0.6, 0.05);
},
skank(f, t, d, vol, type) {
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8;
  this.osc(f, type || 'square', t, d, vol || 0.035, bp);
},
kick(t) {
  const a = ac, o = a.createOscillator(), g = a.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.32);
},
rim(t, vol) {
  const a = ac, n = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 4;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.09, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  n.connect(f); f.connect(g); g.connect(this.bus); n.start(t); n.stop(t + 0.07);
  this.osc(820, 'triangle', t, 0.04, 0.03);
},
hat(t, vol) {
  const a = ac, n = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  n.connect(f); f.connect(g); g.connect(this.bus); n.start(t); n.stop(t + 0.05);
}
};
