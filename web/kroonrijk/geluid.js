/* Kroonrijk — korte geluidjes, ter plekke gemaakt (niets van buiten). KGeluid.speel(naam) */
(function (root) {
  'use strict';
  let ac = null, aan = true; const laatst = {};
  function toon(f, t, d, soort, hard, naar) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = soort; o.frequency.setValueAtTime(f, n); if (naar) o.frequency.exponentialRampToValueAtTime(naar, n + d); g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(hard, n + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + 0.02); }
  function ruis(d, hard, f) { const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; g.gain.value = hard; s.buffer = b; s.connect(q).connect(g).connect(ac.destination); s.start(); }
  const G = {
    tik: () => toon(620, 0, 0.06, 'triangle', 0.06), ok: () => { toon(440, 0, 0.08, 'triangle', 0.07); toon(660, 0.06, 0.09, 'triangle', 0.07); }, nee: () => toon(190, 0, 0.16, 'square', 0.035, 130),
    slag: () => { ruis(0.09, 0.1, 2600); toon(900, 0, 0.05, 'square', 0.015); }, pijl: () => ruis(0.12, 0.06, 1500), hak: () => ruis(0.05, 0.05, 700), klaar: () => [523, 659, 784].forEach((f, i) => toon(f, i * 0.08, 0.16, 'triangle', 0.07)),
    nieuw: () => { toon(587, 0, 0.1, 'triangle', 0.06); toon(784, 0.09, 0.13, 'triangle', 0.06); }, hoorn: () => { toon(233, 0, 0.45, 'sawtooth', 0.05); toon(311, 0.3, 0.7, 'sawtooth', 0.05); }, plof: () => { ruis(0.5, 0.2, 240); toon(120, 0, 0.4, 'sine', 0.12, 45); },
    feest: () => [392, 523, 659, 784, 1047].forEach((f, i) => toon(f, i * 0.13, 0.4, 'triangle', 0.08)), jammer: () => [392, 349, 311, 233].forEach((f, i) => toon(f, i * 0.2, 0.4, 'triangle', 0.07))
  };
  function speel(n) {
    if (!aan) return; const nu = Date.now(); if (nu - (laatst[n] || 0) < (n === 'slag' || n === 'pijl' || n === 'hak' ? 130 : 60)) return; laatst[n] = nu;
    try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); G[n](); } catch (e) { /* geen geluid op dit toestel: niet erg */ }
  }
  root.KGeluid = { speel, zet: v => { aan = v; } };
})(window);
