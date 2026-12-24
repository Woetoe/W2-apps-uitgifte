/* Kroonrijk — de plaatjes: gebouwen, mensen, bomen en grond, allemaal zelf getekend op canvas en daarna bewaard.
   Schuin van boven: vakje (x, y) op hoogte z staat op [(x-y)*32, (x+y)*16 - z*32]. */
(function (root) {
  'use strict';
  const R = root.KRegels;
  const P = (x, y, z) => [(x - y) * 32, (x + y) * 16 - (z || 0) * 32];
  const PALET = {
    hof: { muur: ['#fbf3e3', '#e8dac2', '#c9b698'], dak: ['#9a6bf0', '#7b4fd8', '#56339f'], hout: '#8a5a34', accent: '#f2c84b', vlag: '#8a5be0', kleed: '#8a5be0', kleed2: '#5b35a8', huid: '#f3c9a5' },
    mol: { muur: ['#d9ab78', '#bd8a57', '#8f6238'], dak: ['#f0915a', '#d96c34', '#9a4318'], hout: '#6a4326', accent: '#ffd9c9', vlag: '#e0703a', kleed: '#d8652f', kleed2: '#8f3d14', huid: '#f4b3a9' },
    zwart: { muur: ['#8a8698', '#676375', '#454252'], dak: ['#e2495c', '#b92b40', '#6f1322'], hout: '#3d3038', accent: '#d9d4e6', vlag: '#d2364a', kleed: '#b92b40', kleed2: '#2e2a38', huid: '#e2d3cf' },
    wild: { muur: ['#aaa', '#888', '#666'], dak: ['#5bd19a', '#3fae7a', '#1f6b48'], hout: '#555', accent: '#ffd65a', vlag: '#3fae7a', kleed: '#3fae7a', kleed2: '#1f6b48', huid: '#8fe0b5' }
  };
  let cx = null;                                                          // het canvas waar nu op getekend wordt

  // ---------------------------------------------------------------- vormen
  function vorm(pt, kleur, lijn) { cx.beginPath(); pt.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); if (kleur) { cx.fillStyle = kleur; cx.fill(); } if (lijn) { cx.strokeStyle = lijn; cx.lineWidth = 0.8; cx.lineJoin = 'round'; cx.stroke(); } }
  const RAND = 'rgba(40,20,50,.35)';
  function doos(x, y, z, w, d, h, k) {
    vorm([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], k[1], RAND);
    vorm([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], k[2], RAND);
    vorm([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], k[0], RAND);
  }
  /** Zadeldak met de nok langs x. */
  function zadel(x, y, z, w, d, h, k, gevel) {
    const o = 0.1, m = y + d / 2;
    vorm([P(x - o, y - o, z), P(x + w + o, y - o, z), P(x + w + o, m, z + h), P(x - o, m, z + h)], k[2], RAND);
    vorm([P(x + w, y, z), P(x + w, y + d, z), P(x + w, m, z + h)], gevel, RAND);
    vorm([P(x - o, y + d + o, z - 0.08), P(x + w + o, y + d + o, z - 0.08), P(x + w + o, m, z + h), P(x - o, m, z + h)], k[1], RAND);
    cx.strokeStyle = k[0]; cx.lineWidth = 2; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(...P(x - o, m, z + h)); cx.lineTo(...P(x + w + o, m, z + h)); cx.stroke();
    cx.strokeStyle = 'rgba(0,0,0,.13)'; cx.lineWidth = 0.9;               // rijen dakpannen
    for (let r = 1; r < 5; r++) { const t = r / 5, yy = y + d + o - (d / 2 + o) * t, zz = z - 0.08 + (h + 0.08) * t; cx.beginPath(); cx.moveTo(...P(x - o, yy, zz)); cx.lineTo(...P(x + w + o, yy, zz)); cx.stroke(); }
  }
  function tent(x, y, z, w, d, h, k) {
    const o = 0.1, t = P(x + w / 2, y + d / 2, z + h);
    vorm([P(x - o, y - o, z), P(x + w + o, y - o, z), t], k[2], RAND); vorm([P(x - o, y - o, z), P(x - o, y + d + o, z), t], k[1], RAND);
    vorm([P(x - o, y + d + o, z), P(x + w + o, y + d + o, z), t], k[1], RAND); vorm([P(x + w + o, y - o, z), P(x + w + o, y + d + o, z), t], k[2], RAND);
  }
  function rond(x, y, z, r, h, k) {
    const [a, b] = P(x, y, z), rx = r * 45, ry = r * 22, hh = h * 32, g = cx.createLinearGradient(a - rx, 0, a + rx, 0);
    g.addColorStop(0, k[1]); g.addColorStop(0.35, k[0]); g.addColorStop(1, k[2]);
    cx.fillStyle = g; cx.strokeStyle = RAND; cx.lineWidth = 0.8; cx.beginPath(); cx.ellipse(a, b, rx, ry, 0, 0, Math.PI); cx.lineTo(a - rx, b - hh); cx.ellipse(a, b - hh, rx, ry, 0, Math.PI, 0, true); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = k[0]; cx.beginPath(); cx.ellipse(a, b - hh, rx, ry, 0, 0, 7); cx.fill(); cx.stroke();
  }
  function kegel(x, y, z, r, h, k) {
    const [a, b] = P(x, y, z), rx = r * 45, ry = r * 22, g = cx.createLinearGradient(a - rx, 0, a + rx, 0);
    g.addColorStop(0, k[1]); g.addColorStop(0.35, k[0]); g.addColorStop(1, k[2]);
    cx.fillStyle = g; cx.strokeStyle = RAND; cx.lineWidth = 0.8; cx.beginPath(); cx.ellipse(a, b, rx, ry, 0, 0, Math.PI); cx.lineTo(a, b - h * 32); cx.closePath(); cx.fill(); cx.stroke();
  }
  function kantelen(x, y, z, r, k) { for (let i = 0; i < 10; i++) { const a = -0.3 + i / 9 * (Math.PI + 0.6), [px, py] = P(x, y, z); if (Math.sin(a) > -0.6) { cx.fillStyle = Math.cos(a) > 0.5 ? k[2] : k[1]; cx.strokeStyle = RAND; cx.lineWidth = 0.8; cx.fillRect(px + Math.cos(a) * r * 43 - 2.6, py + Math.sin(a) * r * 20 - 6, 5.2, 7); cx.strokeRect(px + Math.cos(a) * r * 43 - 2.6, py + Math.sin(a) * r * 20 - 6, 5.2, 7); } } }
  /** Raam of deur op de linker (l) of rechter (r) muur; a..b langs de muur, z0..z1 hoogte. */
  function gat(kant, vast, a, b, z0, z1, kleur, boog) {
    const p = (t, z) => (kant === 'l' ? P(t, vast, z) : P(vast, t, z)), m = (a + b) / 2;
    vorm(boog ? [p(a, z0), p(b, z0), p(b, z1), p(m, z1 + (b - a) * 0.45), p(a, z1)] : [p(a, z0), p(b, z0), p(b, z1), p(a, z1)], kleur, 'rgba(40,20,30,.55)');
  }
  function vlag(x, y, z, h, kleur, goud) {
    const [a, b] = P(x, y, z), t = b - h * 32;
    cx.strokeStyle = '#5b4a3a'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(a, b); cx.lineTo(a, t); cx.stroke();
    cx.fillStyle = kleur; cx.beginPath(); cx.moveTo(a, t); cx.quadraticCurveTo(a + 7, t - 3, a + 15, t + 3); cx.lineTo(a + 11, t + 6); cx.lineTo(a + 15, t + 10); cx.quadraticCurveTo(a + 7, t + 6, a, t + 10); cx.fill();
    cx.fillStyle = goud; cx.beginPath(); cx.arc(a, t - 1, 1.8, 0, 7); cx.fill();
  }
  function grondje(w, kleur) { vorm([P(0.06, 0.06), P(w - 0.06, 0.06), P(w - 0.06, w - 0.06), P(0.06, w - 0.06)], kleur || 'rgba(140,112,78,.75)'); }
  function schaduw(w) { vorm([P(w - 0.1, 0.1), P(w + 0.45, 0.35), P(w + 0.4, w + 0.25), P(w - 0.1, w - 0.1)], 'rgba(20,20,40,.18)'); }
  const LICHT = '#ffe08a', DEUR = '#5a3820';

  // ---------------------------------------------------------------- gebouwen
  const TEKEN = {
    slot(k) {
      grondje(3, 'rgba(178,160,130,.95)');
      rond(0.55, 0.55, 0, 0.42, 2, k.muur); kegel(0.55, 0.55, 2, 0.52, 1, k.dak);
      doos(0.5, 0.5, 0, 2, 2, 1.05, k.muur);
      rond(2.45, 0.55, 0, 0.42, 1.75, k.muur); kegel(2.45, 0.55, 1.75, 0.52, 0.95, k.dak);
      rond(0.55, 2.45, 0, 0.42, 1.75, k.muur); kegel(0.55, 2.45, 1.75, 0.52, 0.95, k.dak);
      doos(1, 1, 1.05, 1, 1, 0.95, k.muur); tent(1, 1, 2, 1, 1, 1.05, k.dak);
      for (const [a, b] of [[1.18, 1.38], [1.6, 1.8]]) { gat('l', 2, a, b, 1.35, 1.65, LICHT, true); gat('r', 2, a, b, 1.35, 1.65, LICHT, true); }
      gat('l', 2.5, 1.25, 1.85, 0, 0.55, DEUR, true); gat('l', 2.5, 1.02, 1.14, 0.45, 0.72, LICHT, true); gat('l', 2.5, 1.98, 2.1, 0.45, 0.72, LICHT, true);
      gat('r', 2.5, 1.02, 1.2, 0.42, 0.72, LICHT, true); gat('r', 2.5, 1.7, 1.88, 0.42, 0.72, LICHT, true);
      rond(2.45, 2.45, 0, 0.42, 1.45, k.muur); kantelen(2.45, 2.45, 1.5, 0.42, k.muur); vlag(2.45, 2.45, 1.45, 1.1, k.vlag, k.accent);
      vlag(1.5, 1.5, 2.95, 0.75, k.vlag, k.accent);
    },
    huis(k) {
      grondje(2); schaduw(1.8);
      doos(0.3, 0.35, 0, 1.4, 1.2, 0.62, k.muur); zadel(0.3, 0.35, 0.62, 1.4, 1.2, 0.72, k.dak, k.muur[2]);
      gat('l', 1.55, 0.85, 1.15, 0, 0.42, DEUR, true); gat('l', 1.55, 0.45, 0.68, 0.22, 0.45, LICHT); gat('l', 1.55, 1.32, 1.55, 0.22, 0.45, LICHT); gat('r', 1.7, 0.82, 1.08, 0.3, 0.55, LICHT);
      doos(0.55, 0.62, 1, 0.18, 0.18, 0.5, ['#a08878', '#8a7264', '#6d584c']);
      cx.fillStyle = '#e96f9b'; for (const x of [0.4, 0.62, 1.3, 1.52]) { const [a, b] = P(x, 1.7); cx.beginPath(); cx.arc(a, b, 2.1, 0, 7); cx.fill(); }
    },
    schuur(k) {
      grondje(2); schaduw(1.8);
      const h = ['#c89a62', '#a97a45', '#80582f'];
      doos(0.3, 0.3, 0, 1.3, 1.3, 0.6, h); zadel(0.3, 0.3, 0.6, 1.3, 1.3, 0.62, k.dak, h[2]);
      cx.strokeStyle = 'rgba(60,35,15,.4)'; cx.lineWidth = 0.8; for (let i = 1; i < 6; i++) { const a = P(0.3 + i * 0.217, 1.6, 0), b = P(0.3 + i * 0.217, 1.6, 0.6); cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.stroke(); }
      gat('l', 1.6, 0.6, 1.25, 0, 0.5, '#3b2415');
      doos(1.55, 1.45, 0, 0.3, 0.3, 0.26, ['#e0b478', '#c39254', '#9a6d38']); doos(1.68, 1.05, 0, 0.26, 0.26, 0.22, ['#e0b478', '#c39254', '#9a6d38']);
      rond(0.35, 1.8, 0, 0.13, 0.28, ['#c99a5c', '#a97a45', '#7a542c']);
    },
    akker(k) {
      vorm([P(0.05, 0.05), P(1.95, 0.05), P(1.95, 1.95), P(0.05, 1.95)], '#8a5f38', 'rgba(60,35,15,.5)');
      const gewas = [['#7fc24a', '#5b9a30'], ['#f0c24a', '#c9962a'], ['#8fd05a', '#6aa83a'], ['#e98a3a', '#5b9a30']];
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
        const [a, b] = P(0.28 + i * 0.29, 0.3 + r * 0.46);
        cx.fillStyle = '#6d4825'; cx.beginPath(); cx.ellipse(a, b + 1.5, 6, 2.8, 0, 0, 7); cx.fill();
        cx.fillStyle = gewas[r][1]; cx.beginPath(); cx.ellipse(a, b - 2, 4.2, 4.2, 0, 0, 7); cx.fill(); cx.fillStyle = gewas[r][0]; cx.beginPath(); cx.ellipse(a - 1, b - 3.4, 2.8, 2.8, 0, 0, 7); cx.fill();
      }
      cx.strokeStyle = '#c69a62'; cx.lineWidth = 1.6; for (const [p, q] of [[[0.03, 1.97], [1.97, 1.97]], [[1.97, 0.03], [1.97, 1.97]]]) { for (const z of [0.12, 0.22]) { cx.beginPath(); cx.moveTo(...P(...p, z)); cx.lineTo(...P(...q, z)); cx.stroke(); } }
      vlag(0.08, 0.08, 0, 0.55, k.vlag, k.accent);
    },
    kazerne(k) {
      grondje(3); schaduw(2.8);
      doos(0.3, 0.3, 0, 2.3, 1.3, 0.85, k.muur); zadel(0.3, 0.3, 0.85, 2.3, 1.3, 0.75, k.dak, k.muur[2]);
      gat('l', 1.6, 1.15, 1.7, 0, 0.55, DEUR, true); for (const x of [0.5, 0.85, 1.95, 2.3]) gat('l', 1.6, x - 0.08, x + 0.1, 0.35, 0.65, LICHT, true);
      doos(2.05, 0.2, 0, 0.7, 0.7, 1.55, k.muur); tent(2.05, 0.2, 1.55, 0.7, 0.7, 0.7, k.dak); gat('l', 0.9, 2.3, 2.5, 1, 1.28, LICHT, true); gat('r', 2.75, 0.45, 0.65, 1, 1.28, LICHT, true);
      vlag(2.4, 0.55, 2.2, 0.6, k.vlag, k.accent);
      for (const [x, y] of [[0.6, 2.35], [1.4, 2.5]]) { const [a, b] = P(x, y); cx.strokeStyle = '#7a5230'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(a, b); cx.lineTo(a, b - 20); cx.moveTo(a - 8, b - 14); cx.lineTo(a + 8, b - 14); cx.stroke(); cx.fillStyle = '#d9b36c'; cx.beginPath(); cx.ellipse(a, b - 12, 4.5, 7, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(a, b - 22, 3.6, 0, 7); cx.fill(); }
      const [a, b] = P(2.5, 2.2); cx.strokeStyle = '#7a5230'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(a - 9, b); cx.lineTo(a - 9, b - 12); cx.moveTo(a + 9, b); cx.lineTo(a + 9, b - 12); cx.moveTo(a - 11, b - 10); cx.lineTo(a + 11, b - 10); cx.stroke(); cx.strokeStyle = '#cfd6e2'; for (const d of [-6, 0, 6]) { cx.beginPath(); cx.moveTo(a + d, b); cx.lineTo(a + d + 1, b - 20); cx.stroke(); }
    },
    schietbaan(k) {
      grondje(3, 'rgba(126,160,78,.9)'); schaduw(1.6);
      doos(0.25, 0.25, 0, 1.25, 2.3, 0.7, k.muur); cx.save(); zadel(0.25, 0.25, 0.7, 1.25, 2.3, 0.8, k.dak, k.muur[2]); cx.restore();
      gat('l', 2.55, 0.65, 1.1, 0, 0.5, DEUR, true); for (const y of [0.6, 1.25, 1.9]) gat('r', 1.5, y, y + 0.3, 0.25, 0.52, LICHT);
      for (const [x, y] of [[2.45, 0.5], [2.45, 1.4], [2.45, 2.3]]) { const [a, b] = P(x, y); cx.strokeStyle = '#7a5230'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(a - 5, b + 2); cx.lineTo(a, b - 16); cx.lineTo(a + 6, b); cx.stroke(); for (const [r, c] of [[8, '#f5ead2'], [6, k.vlag], [3.6, '#f5ead2'], [1.7, '#e2333f']]) { cx.fillStyle = c; cx.beginPath(); cx.ellipse(a, b - 13, r * 0.8, r, 0, 0, 7); cx.fill(); } }
      vlag(0.3, 0.3, 1.2, 1, k.vlag, k.accent);
    },
    stal(k) {
      grondje(3); schaduw(2.8); const h = ['#d6a86c', '#b9864c', '#8b6033'];
      doos(0.3, 0.3, 0, 2.3, 1.25, 0.72, h); zadel(0.3, 0.3, 0.72, 2.3, 1.25, 0.75, k.dak, h[2]);
      for (const x of [0.5, 1.22, 1.94]) { gat('l', 1.55, x, x + 0.48, 0, 0.52, '#2f1d12', true); const [a, b] = P(x + 0.24, 1.6, 0.36); cx.fillStyle = x > 1.5 ? '#f3ead8' : x > 1 ? '#5a3a22' : '#a86b3a'; cx.beginPath(); cx.ellipse(a - 1, b, 4, 6, 0.4, 0, 7); cx.fill(); cx.fillStyle = '#1d120b'; cx.beginPath(); cx.arc(a - 1, b - 2, 0.9, 0, 7); cx.fill(); }
      cx.strokeStyle = '#c69a62'; cx.lineWidth = 2; for (const z of [0.16, 0.32]) { cx.beginPath(); cx.moveTo(...P(0.3, 2.75, z)); cx.lineTo(...P(2.75, 2.75, z)); cx.lineTo(...P(2.75, 1.7, z)); cx.stroke(); } for (const x of [0.3, 1.1, 1.95, 2.75]) { cx.beginPath(); cx.moveTo(...P(x, 2.75, 0)); cx.lineTo(...P(x, 2.75, 0.42)); cx.stroke(); }
      const [a, b] = P(1, 2.3); cx.fillStyle = '#e6c25a'; cx.beginPath(); cx.ellipse(a, b - 3, 13, 8, 0, 0, 7); cx.fill(); cx.fillStyle = '#f3d77c'; cx.beginPath(); cx.ellipse(a - 2, b - 6, 8, 4.5, 0, 0, 7); cx.fill();
      vlag(2.5, 0.9, 1.4, 0.7, k.vlag, k.accent);
    },
    toren(k) {
      grondje(1); rond(0.5, 0.5, 0, 0.4, 0.35, k.muur); rond(0.5, 0.5, 0.35, 0.32, 1.6, k.muur); rond(0.5, 0.5, 1.9, 0.42, 0.25, k.muur); kantelen(0.5, 0.5, 2.2, 0.4, k.muur);
      const [a, b] = P(0.5, 0.5, 1.2); cx.fillStyle = '#3a2a30'; cx.fillRect(a - 7, b + 4, 3, 9); cx.fillRect(a + 6, b + 2, 3, 9); kegel(0.5, 0.5, 2.35, 0.36, 0.85, k.dak); vlag(0.5, 0.5, 3.1, 0.55, k.vlag, k.accent);
    }
  };

  Object.assign(TEKEN, {
    smederij(k) {
      grondje(2); schaduw(1.8); const h = ['#b7aca6', '#958a85', '#6f6561'];
      doos(0.3, 0.3, 0, 1.35, 1.2, 0.6, h); zadel(0.3, 0.3, 0.6, 1.35, 1.2, 0.6, k.dak, h[2]);
      doos(0.42, 0.4, 0.7, 0.36, 0.36, 1.15, ['#8b7f7a', '#6f6460', '#524946']); const r = P(0.6, 0.58, 1.95); ei(r[0] + 3, r[1] - 5, 7, 5, 'rgba(90,84,96,.55)'); ei(r[0] + 9, r[1] - 13, 5, 4, 'rgba(90,84,96,.35)');
      gat('l', 1.5, 0.65, 1.3, 0, 0.45, '#2a1712', true); const g = P(0.98, 1.52, 0.18); ei(g[0], g[1], 9, 6, '#ff8a2e'); ei(g[0], g[1] + 1, 5, 3.4, '#ffd65a');
      const a = P(1.65, 1.72); cx.fillStyle = '#6d4a2c'; cx.fillRect(a[0] - 5, a[1] - 7, 10, 8); vorm([[a[0] - 11, a[1] - 13], [a[0] + 9, a[1] - 13], [a[0] + 5, a[1] - 7], [a[0] - 5, a[1] - 7]], '#4b505c', '#22252c');
      vlag(1.55, 0.4, 1, 0.8, k.vlag, k.accent);
    },
    muur(k) { doos(0.04, 0.04, 0, 0.92, 0.92, 0.78, k.muur); for (const [x, y] of [[0.04, 0.04], [0.66, 0.04], [0.04, 0.66], [0.66, 0.66]]) doos(x, y, 0.78, 0.3, 0.3, 0.2, k.muur); cx.strokeStyle = 'rgba(40,20,50,.22)'; cx.lineWidth = 0.8; for (const z of [0.26, 0.52]) { cx.beginPath(); cx.moveTo(...P(0.04, 0.96, z)); cx.lineTo(...P(0.96, 0.96, z)); cx.lineTo(...P(0.96, 0.04, z)); cx.stroke(); } },
    poort(k) {
      doos(0.02, 0.02, 0, 0.96, 0.96, 1.1, k.muur); gat('l', 0.98, 0.24, 0.76, 0, 0.55, '#3a2416', true); gat('r', 0.98, 0.24, 0.76, 0, 0.55, '#2c1a10', true);
      cx.strokeStyle = '#b9b2a6'; cx.lineWidth = 1; for (const t of [0.34, 0.5, 0.66]) { cx.beginPath(); cx.moveTo(...P(t, 0.98, 0.2)); cx.lineTo(...P(t, 0.98, 0.68)); cx.moveTo(...P(0.98, t, 0.2)); cx.lineTo(...P(0.98, t, 0.68)); cx.stroke(); }
      tent(0.02, 0.02, 1.1, 0.96, 0.96, 0.5, k.dak); vlag(0.5, 0.5, 1.55, 0.5, k.vlag, k.accent);
    },
    werkplaats(k) {
      grondje(3); schaduw(2.8); const h = ['#d6a86c', '#b9864c', '#8b6033'];
      doos(0.3, 0.3, 0, 2.2, 1.35, 0.95, h); zadel(0.3, 0.3, 0.95, 2.2, 1.35, 0.7, k.dak, h[2]); gat('l', 1.65, 0.6, 1.6, 0, 0.72, '#2f1d12'); gat('l', 1.65, 1.85, 2.2, 0.4, 0.68, LICHT);
      for (const [x, y, r] of [[0.7, 2.35, 9], [1.3, 2.55, 7]]) { const a = P(x, y); cx.strokeStyle = '#6d4a2c'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(a[0], a[1] - r + 2, r * 0.8, r, 0.2, 0, 7); cx.stroke(); cx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const t = i * 1.05; cx.beginPath(); cx.moveTo(a[0] - Math.cos(t) * r * 0.75, a[1] - r + 2 - Math.sin(t) * r * 0.95); cx.lineTo(a[0] + Math.cos(t) * r * 0.75, a[1] - r + 2 + Math.sin(t) * r * 0.95); cx.stroke(); } }
      doos(2, 2.1, 0, 0.7, 0.35, 0.16, h); doos(2.05, 2.14, 0.16, 0.6, 0.28, 0.14, h); vlag(2.4, 0.5, 1.5, 0.8, k.vlag, k.accent);
    },
    kroontoren(k) {
      grondje(2, 'rgba(178,160,130,.95)'); rond(1, 1, 0, 0.82, 0.4, k.muur); rond(1, 1, 0.4, 0.66, 2.1, k.muur); rond(1, 1, 2.4, 0.8, 0.3, k.muur); kantelen(1, 1, 2.76, 0.78, k.muur);
      for (const [d, z] of [[-13, 1.1], [6, 1.5], [-4, 2]]) { const a = P(1, 1, z); cx.fillStyle = LICHT; cx.strokeStyle = 'rgba(40,20,30,.55)'; cx.lineWidth = 0.8; cx.beginPath(); cx.roundRect(a[0] + d, a[1] + 8, 6, 11, 3); cx.fill(); cx.stroke(); }
      kegel(1, 1, 2.75, 0.6, 1.1, k.dak); const t = P(1, 1, 3.85); vorm([[t[0] - 9, t[1] + 1], [t[0] - 10, t[1] - 9], [t[0] - 4.5, t[1] - 4], [t[0], t[1] - 12], [t[0] + 4.5, t[1] - 4], [t[0] + 10, t[1] - 9], [t[0] + 9, t[1] + 1]], '#ffd23f', '#a87400');
    }
  });

  // ---------------------------------------------------------------- mensen (voeten op 0, 0)
  function ei(x, y, rx, ry, kleur) { cx.fillStyle = kleur; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, 7); cx.fill(); }
  function streep(x0, y0, x1, y1, b, kleur) { cx.strokeStyle = kleur; cx.lineWidth = b; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
  function hoofd(k, volk, x, y) {
    if (volk === 'mol') { ei(x, y, 5.6, 5, k.huid); ei(x + 4, y + 1.3, 3, 2.6, '#f9cdc5'); cx.fillStyle = '#fff'; cx.fillRect(x + 4.2, y + 3, 1.5, 2.8); cx.fillRect(x + 6, y + 3, 1.5, 2.6); ei(x + 6.6, y + 0.3, 1, 0.9, '#c4574f'); ei(x - 3.4, y - 3.6, 2, 2, '#e79a90'); ei(x + 1.8, y - 1.2, 0.9, 1, '#2a1512'); return; }
    ei(x, y, 4.9, 5, k.huid); ei(x + 1.4, y - 0.2, 0.75, 1, '#2a1a20'); ei(x + 4, y - 0.2, 0.75, 1, '#2a1a20'); ei(x + 3.9, y + 1.8, 1, 0.6, '#e79a90');
  }
  function lijf(k, f, y, broek) {                                         // benen (lopen in 2 standen) en romp
    const s = f === 1 ? 2.6 : f === 2 ? -2.6 : 0;
    streep(-1.8, y + 9, -1.8 + s, -0.5, 3, broek); streep(1.8, y + 9, 1.8 - s, -0.5, 3, broek);
    cx.fillStyle = k.kleed; cx.beginPath(); cx.roundRect(-4.8, y, 9.6, 11, 3.5); cx.fill(); cx.fillStyle = k.kleed2; cx.fillRect(-4.8, y + 6.6, 9.6, 1.9);
  }
  const MENS = {
    knecht(k, volk, f, draagt) {
      const slag = f === 3;
      lijf(k, f, -17, '#6b5138'); ei(-0.5, -11, 3, 3.6, '#f1e6cf'); hoofd(k, volk, 0.4, -21.5);
      ei(0, -25.4, 7, 2.1, '#d9b04e'); ei(0, -26.8, 4.2, 2.6, '#e8c568');
      if (draagt) { const c = { v: '#d63f52', h: '#9a6537', g: '#f2c84b', s: '#a9adb8' }[draagt]; if (draagt === 'h') { for (const d of [0, 2.8]) streep(-9, -13 - d, 3, -17 - d, 2.8, c); } else { ei(-5.6, -13, 4.4, 5, '#c39a63'); ei(-5.6, -16.6, 3, 1.9, c); } streep(3, -14, 6, -11, 2.4, k.huid); return; }
      if (slag) { streep(3, -14, 8, -11, 2.4, k.huid); streep(5, -9, 12.5, -12, 1.8, '#7a5230'); streep(11, -15, 13.5, -8.5, 2.8, '#c8ced9'); } else { streep(3, -14, 6.4, -17, 2.4, k.huid); streep(4, -10, 8, -25, 1.8, '#7a5230'); streep(4.6, -25.6, 11.4, -24, 2.8, '#c8ced9'); }
    },
    hellebaardier(k, volk, f) {
      lijf(k, f, -18, k.kleed2); hoofd(k, volk, 0.4, -22.5);
      cx.fillStyle = '#c9cfdb'; cx.beginPath(); cx.arc(0, -24, 5.4, Math.PI, 0); cx.fill(); streep(-6, -24, 6.4, -24, 1.7, '#9aa1b0'); ei(0, -30, 1.7, 2.8, k.vlag);
      if (f === 3) { streep(3, -14, 7, -12, 2.4, k.huid); streep(-7, -9, 18, -14, 1.9, '#7a5230'); vorm([[18, -17], [25, -15.4], [18, -11.6]], '#dfe5ef', '#8a90a0'); vorm([[14, -13], [19, -7.5], [19, -12.5]], '#dfe5ef'); }
      else { streep(3, -14, 7, -13, 2.4, k.huid); streep(7.4, -1, 7.4, -34, 1.9, '#7a5230'); vorm([[5.4, -33], [7.4, -41], [9.4, -33]], '#dfe5ef', '#8a90a0'); vorm([[8, -33], [13.4, -35], [12.8, -28.4], [8, -29.4]], '#dfe5ef', '#8a90a0'); }
    },
    gardist(k, volk, f) {
      lijf(k, f, -18.5, '#4a4654'); cx.fillStyle = '#cfd5e0'; cx.beginPath(); cx.roundRect(-4.8, -18.5, 9.6, 6, 3); cx.fill(); hoofd(k, volk, 0.4, -23);
      cx.fillStyle = '#d5dbe6'; cx.beginPath(); cx.arc(0, -24, 5.7, Math.PI * 0.92, Math.PI * 0.05); cx.fill(); streep(0, -30, -4, -34, 3, k.vlag); streep(-0.5, -29, 1, -33.4, 2.4, k.vlag);
      if (f === 3) { streep(3, -15, 9, -14, 2.6, k.huid); streep(9, -14, 20, -10, 2.7, '#eef2f8'); streep(9, -17, 10, -11, 2, k.accent); } else { streep(3, -15, 7.4, -13, 2.6, k.huid); streep(8, -13, 12, -26, 2.7, '#eef2f8'); streep(5.4, -14.6, 10.6, -12.6, 2, k.accent); }
      cx.fillStyle = k.kleed; cx.strokeStyle = k.accent; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(-9.5, -17); cx.lineTo(-1.6, -17); cx.lineTo(-1.6, -10); cx.quadraticCurveTo(-2, -6, -5.5, -4.6); cx.quadraticCurveTo(-9.2, -6, -9.5, -10); cx.closePath(); cx.fill(); cx.stroke(); ei(-5.5, -12, 1.7, 1.7, k.accent);
    },
    schutter(k, volk, f) {
      lijf(k, f, -17.5, '#5a4a36'); hoofd(k, volk, 0.4, -22);
      cx.fillStyle = k.kleed2; cx.beginPath(); cx.moveTo(-6, -20); cx.quadraticCurveTo(-7, -29, 1, -29); cx.quadraticCurveTo(6, -28.4, 5.2, -24); cx.quadraticCurveTo(-1, -26.4, -2.4, -19); cx.fill(); streep(0, -28, -5.5, -32.5, 1.6, k.accent);
      streep(-6.6, -9, -3.4, -19, 3.4, '#8a5a34'); for (const d of [0, 1.8]) streep(-4 + d, -19, -3.4 + d, -23, 1, '#f1e6cf');
      streep(3, -14, 9, -14, 2.4, k.huid); cx.strokeStyle = '#8a5a2c'; cx.lineWidth = 2.1; cx.beginPath(); cx.arc(5, -14, 9, -1.15, 1.15); cx.stroke();
      cx.strokeStyle = '#f5efe0'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(8.7, -22.2); cx.lineTo(f === 3 ? 2 : 8.7, -14); cx.lineTo(8.7, -5.8); cx.stroke(); if (f === 3) streep(2, -14, 16, -14, 1.1, '#6b4a2a');
    },
    ridder(k, volk, f) {
      const p = volk === 'zwart' ? ['#4b4656', '#2b2732'] : volk === 'mol' ? ['#a8713f', '#5f3c1e'] : ['#fbf6ec', '#d9cfc0'], s = f === 1 ? 3.4 : f === 2 ? -3.4 : 0;
      for (const [x, d] of [[-8, s], [-5, -s], [6, -s], [9, s]]) streep(x, -9, x + d, -0.5, 2.8, p[1]);
      streep(-12, -14, -16, -6, 3, k.accent === '#f2c84b' ? '#e9c1f2' : p[1]); ei(0, -12.5, 12.5, 6, p[0]); streep(9, -14, 14, -23, 6, p[0]); ei(16.4, -24, 5.2, 3.2, p[0]); streep(12.6, -27, 7.6, -17, 2.4, k.accent === '#f2c84b' ? '#e9c1f2' : p[1]); ei(16, -25, 0.9, 1, '#221'); vorm([[13, -26.5], [13.6, -30], [15.6, -27]], p[0]);
      vorm([[-8, -17], [6, -17], [7, -7.5], [-9, -7.5]], k.kleed); streep(-9, -8, 7, -8, 1.4, k.accent);
      cx.fillStyle = '#cfd5e0'; cx.beginPath(); cx.roundRect(-5.4, -28, 9.4, 12, 3.4); cx.fill(); ei(-1, -21, 2.4, 2.9, k.kleed); cx.save(); hoofd(k, volk, -0.6, -32); cx.restore(); cx.fillStyle = '#dde3ed'; cx.beginPath(); cx.arc(-0.8, -33, 5.7, Math.PI * 0.92, Math.PI * 0.05); cx.fill(); streep(-1, -38.6, -6, -43, 3.2, k.vlag);
      if (f === 3) { streep(2, -24, 8, -21, 2.6, '#cfd5e0'); streep(-6, -23, 29, -17, 2.3, k.accent); vorm([[28, -19.6], [35, -16.2], [28, -14.6]], '#eef2f8'); } else { streep(2, -24, 6, -22, 2.6, '#cfd5e0'); streep(4, -12, 10, -46, 2.3, k.accent); vorm([[8, -45], [11, -52], [12, -44.6]], '#eef2f8'); }
    }
  };

  function paard(p, s, manen) { for (const [x, d] of [[-8, s], [-5, -s], [6, -s], [9, s]]) streep(x, -9, x + d, -0.5, 2.8, p[1]); streep(-12, -14, -16, -6, 3, manen); ei(0, -12.5, 12.5, 6, p[0]); streep(9, -14, 14, -23, 6, p[0]); ei(16.4, -24, 5.2, 3.2, p[0]); streep(12.6, -27, 7.6, -17, 2.6, manen); ei(16, -25, 0.9, 1, '#221'); vorm([[13, -26.5], [13.6, -30], [15.6, -27]], p[0]); }
  const wiel = (x, y, r) => { cx.strokeStyle = '#5b3a20'; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); cx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; cx.beginPath(); cx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); cx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); cx.stroke(); } };
  const kroon = (x, y, s) => vorm([[x - 5 * s, y], [x - 5.6 * s, y - 6 * s], [x - 2.4 * s, y - 3 * s], [x, y - 7.4 * s], [x + 2.4 * s, y - 3 * s], [x + 5.6 * s, y - 6 * s], [x + 5 * s, y]], '#ffd23f', '#a87400');
  Object.assign(MENS, {
    kruisboog(k, volk, f) {
      lijf(k, f, -18, '#3f3a4a'); cx.fillStyle = '#aeb5c4'; cx.beginPath(); cx.roundRect(-4.8, -18, 9.6, 6.5, 3); cx.fill(); hoofd(k, volk, 0.4, -22.5); cx.fillStyle = k.kleed; cx.beginPath(); cx.ellipse(0, -25.4, 7.4, 2.4, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(0, -25.6, 4.6, Math.PI, 0); cx.fill(); streep(-2, -29, -6.5, -34, 1.7, '#f1e6cf');
      const y = f === 3 ? -15 : -12; streep(2, -14, 7, y, 2.4, k.huid); streep(1, y, 15, y, 2.8, '#7a5230'); cx.strokeStyle = '#4a4f5c'; cx.lineWidth = 2.2; cx.beginPath(); cx.moveTo(10, y - 8); cx.quadraticCurveTo(16.5, y, 10, y + 8); cx.stroke(); cx.strokeStyle = '#f5efe0'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(10, y - 8); cx.lineTo(f === 3 ? 10 : 5, y); cx.lineTo(10, y + 8); cx.stroke();
    },
    stormram(k, volk, f) {
      const s = f === 3 ? 7 : 0; wiel(-13, -5, 5); wiel(12, -5, 5); streep(-20 + s, -11, 24 + s, -11, 6, '#7a5230'); vorm([[22 + s, -15.4], [32 + s, -13], [32 + s, -9], [22 + s, -6.6]], '#a7adba', '#4b505c');
      vorm([[-19, -14], [17, -14], [12, -29], [-14, -29]], k.dak[1], 'rgba(30,15,40,.5)'); vorm([[-14, -29], [12, -29], [9, -32.5], [-11, -32.5]], k.dak[0], 'rgba(30,15,40,.5)'); cx.strokeStyle = 'rgba(0,0,0,.18)'; cx.lineWidth = 1; for (const x of [-10, -2, 6]) { cx.beginPath(); cx.moveTo(x - 2, -14); cx.lineTo(x, -29); cx.stroke(); } kroon(-1, -18, 0.7);
    },
    katapult(k, volk, f) {
      wiel(-13, -5, 5); wiel(13, -5, 5); streep(-18, -9, 19, -9, 4.4, '#8b6033'); streep(-6, -9, 2, -25, 3.4, '#6d4a2c'); streep(10, -9, 2, -25, 3.4, '#6d4a2c'); ei(2, -25, 3, 3, '#4b505c');
      if (f === 3) { streep(2, -22, 12, -42, 3.4, '#a9784a'); ei(13, -44, 5, 3.6, '#6d4a2c'); } else { streep(4, -22, -19, -15, 3.4, '#a9784a'); ei(-20, -16.5, 5.6, 3.6, '#6d4a2c'); ei(-20, -20, 4.4, 4.2, '#b9bdc8'); } vorm([[14, -12], [14, -27], [24, -22], [14, -18]], k.vlag);
    },
    griffioen(k, volk, f) {
      const w = f === 1 ? -9 : f === 2 ? 9 : 0; streep(-13, -12, -22, -6, 3, '#b07a3a'); ei(-23, -5, 3, 2.4, '#7a5230');
      for (const x of [-8, -4]) streep(x, -9, x - 2, -2, 3, '#b07a3a'); for (const x of [6, 9]) streep(x, -10, x + 2, -3, 2.4, '#e9b93c'); ei(-1, -13, 13, 6.4, '#c98f48'); ei(9, -18, 7, 7, '#f6eee0'); ei(15, -25, 5.6, 5, '#f6eee0'); vorm([[19, -27], [26, -23.6], [19, -21.6]], '#f2b233', '#a87400'); ei(16.6, -26, 1, 1.2, '#221');
      vorm([[-8, -18], [6, -18], [6, -9], [-9, -9]], k.kleed); cx.fillStyle = '#cfd5e0'; cx.beginPath(); cx.roundRect(-5.4, -30, 9.4, 13, 3.4); cx.fill(); hoofd(k, volk, -0.6, -34); cx.fillStyle = k.kleed; cx.beginPath(); cx.arc(-0.8, -35, 5.6, Math.PI * 0.92, Math.PI * 0.05); cx.fill(); streep(2, -25, 8, -23, 2.4, '#cfd5e0'); if (f === 3) { streep(4, -22, 29, -16, 2.2, k.accent); vorm([[28, -19], [35, -14.6], [27, -13]], '#eef2f8'); } else { streep(7, -12, 12, -44, 2.2, k.accent); vorm([[10, -43], [13, -50], [14, -42.6]], '#eef2f8'); }
      vorm([[3, -18], [-7, -21], [-30, -34 + w * 1.7], [-24, -23 + w], [-27, -20 + w], [-17, -15 + w * 0.6], [-18, -11 + w * 0.5], [-6, -12]], '#f6eee0', 'rgba(90,60,30,.6)'); cx.strokeStyle = 'rgba(150,110,60,.5)'; cx.lineWidth = 1; for (const q of [[-24, -29], [-18, -21]]) { cx.beginPath(); cx.moveTo(-3, -16); cx.lineTo(q[0], q[1] + w); cx.stroke(); }
    },
    koning(k, volk, f) {
      vorm([[-5, -20], [4, -20], [3, -1], [-11, -1]], k.kleed2); streep(-11, -1.4, 3, -1.4, 2.4, '#fff6e4'); lijf(k, f, -20, '#4a4654'); streep(0, -19, 0, -10, 2, k.accent); cx.fillStyle = '#fff6e4'; cx.beginPath(); cx.ellipse(0, -19.4, 6.4, 2.6, 0, 0, 7); cx.fill(); hoofd(k, volk, 0.4, -25); ei(2.4, -21.4, 3.6, 3, '#e9dcc8'); kroon(0.4, -28.6, 1.05); ei(0.4, -31, 1, 1, '#e2333f');
      if (f === 3) { streep(3, -17, 10, -15, 2.8, k.huid); streep(10, -15, 25, -10, 3.4, '#f4f7fc'); streep(10, -19, 11, -11, 2.4, '#ffd23f'); } else { streep(3, -17, 8, -14, 2.8, k.huid); streep(8, -14, 13, -32, 3.4, '#f4f7fc'); streep(5, -16, 11.6, -13.4, 2.4, '#ffd23f'); }
    },
    tovenares(k, volk, f) {
      vorm([[-4, -20], [4, -20], [8, -1], [-8, -1]], '#4b6fd8', 'rgba(20,20,70,.4)'); streep(-7.4, -1.6, 7.4, -1.6, 2, '#ffe08a'); for (const [x, y] of [[-3, -8], [2, -12], [4, -5]]) ei(x, y, 1, 1, '#ffe08a'); vorm([[-6, -24], [-8, -10], [-3, -12], [-2, -22]], '#8a4b2a'); hoofd(k, volk, 0.4, -24.5);
      ei(0, -28, 8, 2.4, '#3a56b4'); vorm([[-5, -28], [5, -28], [-4, -44]], '#4b6fd8', 'rgba(20,20,70,.4)'); ei(0, -32, 1.3, 1.3, '#ffe08a'); if (f === 3) { streep(3, -16, 10, -20, 2.4, k.huid); streep(6, -8, 13, -32, 2, '#7a5230'); ei(13.6, -34, 6, 6, 'rgba(160,220,255,.5)'); ei(13.6, -34, 3.4, 3.4, '#dff4ff'); } else { streep(3, -16, 8, -14, 2.4, k.huid); streep(8, -1, 8, -31, 2, '#7a5230'); ei(8, -33, 3.2, 3.2, '#9fe0ff'); }
    },
    nar(k, volk, f) {
      const s = f === 1 ? 2.6 : f === 2 ? -2.6 : 0; streep(-1.8, -9, -1.8 + s, -0.5, 3, '#f2c230'); streep(1.8, -9, 1.8 - s, -0.5, 3, '#d8342c'); cx.fillStyle = '#d8342c'; cx.beginPath(); cx.roundRect(-4.8, -18, 5, 11, 2); cx.fill(); cx.fillStyle = '#f2c230'; cx.beginPath(); cx.roundRect(0, -18, 4.8, 11, 2); cx.fill(); for (let i = -4; i < 6; i += 3) vorm([[i - 1.6, -18.4], [i + 1.6, -18.4], [i, -14.6]], i % 2 ? '#3fa36b' : '#7b4fd8'); hoofd(k, volk, 0.4, -23); ei(4.6, -22, 1.5, 1.5, '#e2333f');
      vorm([[-5, -25], [0, -27], [-10, -35], [-12, -29]], '#7b4fd8'); vorm([[5, -25], [0, -27], [9, -36], [12, -29]], '#3fa36b'); vorm([[-4, -26], [4, -26], [0, -36]], '#d8342c'); for (const [x, y] of [[-12, -29], [12, -29], [0, -37]]) ei(x, y, 1.9, 1.9, '#ffd23f'); if (f === 3) { streep(3, -15, 9, -16, 2.4, k.huid); streep(9, -16, 18, -20, 2, '#7a5230'); ei(20, -21, 3.6, 3.6, '#d8342c'); } else { streep(3, -15, 7, -18, 2.4, k.huid); streep(7, -14, 8.6, -27, 2, '#7a5230'); ei(8.8, -29, 3.4, 3.4, '#d8342c'); }
    },
    eenhoorn(k, volk, f) { const s = f === 1 ? 3.4 : f === 2 ? -3.4 : 0; paard(['#ffffff', '#e6dcf2'], s, '#ff9fd0'); streep(-12, -13, -17, -9, 2, '#8fd3ff'); streep(11, -26, 6.6, -19, 1.6, '#8fd3ff'); vorm([[15.4, -28], [18, -28], [21, -38]], '#ffd23f', '#c99a1a'); if (volk !== 'wild') vorm([[-6, -17.6], [4, -17.6], [4, -12], [-6, -12]], k.kleed); },
    koets(k, volk, f) {
      cx.save(); cx.translate(24, 0); cx.scale(0.86, 0.86); paard(['#fbf6ec', '#d9cfc0'], f === 1 ? 3.4 : f === 2 ? -3.4 : 0, '#e9c1f2'); cx.restore(); streep(6, -12, 22, -12, 1.6, '#5b3a20'); vorm([[-26, -34], [6, -34], [9, -20], [2, -9], [-22, -9], [-29, -20]], k.kleed, k.accent); vorm([[-29, -34], [9, -34], [3, -41], [-23, -41]], k.accent, '#a87400'); kroon(-10, -41, 1.1); cx.fillStyle = '#fff3c8'; cx.beginPath(); cx.roundRect(-19, -30, 9, 10, 2); cx.roundRect(-6, -30, 9, 10, 2); cx.fill(); streep(-28, -20, 8, -20, 1.4, k.accent); wiel(-19, -7, 7); wiel(2, -6, 6);
    },
    draak(k, volk, f) {
      const w = f === 1 ? -12 : f === 2 ? 12 : f === 3 ? -4 : 5, D = ['#54c78f', '#2f9465', '#1c6544'];
      vorm([[-6, -34], [-26, -62 + w], [-52, -52 + w], [-42, -42 + w * 0.7], [-46, -30 + w * 0.6], [-30, -30], [-12, -22]], D[2], '#123f2c'); streep(-22, -18, -44, -8, 8, D[1]); streep(-44, -8, -56, -14, 4.6, D[1]); vorm([[-54, -18], [-66, -18], [-56, -9]], D[2]);
      for (const [x, d] of [[-16, -2], [-9, 2], [12, -2], [18, 2]]) { streep(x, -14, x + d, -3, 7, D[d < 0 ? 2 : 1]); for (const q of [-2, 1, 4]) ei(x + d + q, -1.4, 1.5, 1.8, '#f6eee0'); } ei(0, -21, 26, 13, D[1]); ei(2, -16, 20, 8, '#e9dfa0'); streep(18, -26, 32, -46, 12, D[1]); streep(22, -25, 35, -43, 5, '#e9dfa0'); ei(38, -50, 11, 8, D[0]); ei(47, -48, 7, 5, D[0]); ei(51, -50, 1.2, 1.2, '#123f2c'); ei(40, -53, 2.4, 2.8, '#fff3b0'); ei(40.8, -53, 1, 2.2, '#221'); vorm([[33, -55], [28, -67], [38, -57]], '#f6eee0', '#a89a70'); vorm([[39, -57], [38, -68], [44, -56]], '#f6eee0', '#a89a70');
      for (let i = 0; i < 6; i++) { const x = -26 + i * 9; vorm([[x - 4, -30 - (i > 1 && i < 5 ? 3 : 0)], [x + 4, -30 - (i > 1 && i < 5 ? 3 : 0)], [x - 1, -40]], '#ffb23f'); } vorm([[4, -32], [-10, -68 + w], [-38, -70 + w], [-30, -56 + w * 0.8], [-36, -46 + w * 0.6], [-20, -42], [-22, -32], [-6, -24]], D[0], '#123f2c'); cx.strokeStyle = D[2]; cx.lineWidth = 1.6; for (const q of [[-34, -68], [-34, -47], [-21, -33]]) { cx.beginPath(); cx.moveTo(0, -30); cx.lineTo(q[0], q[1] + w * 0.8); cx.stroke(); }
      if (f === 3) { vorm([[52, -48], [74, -56], [70, -47], [80, -42], [68, -40], [70, -33]], '#ff7a2e'); vorm([[52, -47], [67, -50], [64, -45], [70, -42], [62, -40]], '#ffd65a'); } else streep(48, -45, 54, -45.4, 1.2, D[2]);
    }
  });
  const VONDST = {
    kist(k) { ei(3, 1, 15, 6, 'rgba(20,20,35,.25)'); vorm([[-12, -10], [12, -10], [11, 1], [-11, 1]], '#9a6537', '#4a2c14'); vorm([[-13, -10], [13, -10], [11, -19], [-11, -19]], '#b98046', '#4a2c14'); for (const x of [-7.5, 7.5]) streep(x, -18.4, x, 0.4, 2.4, '#f2c84b'); streep(-12.4, -10, 12.4, -10, 1.8, '#f2c84b'); cx.fillStyle = '#ffd23f'; cx.fillRect(-2.6, -12.6, 5.2, 6); ei(0, -9.4, 1, 1.4, '#4a2c14'); },
    kooi() { ei(3, 1, 18, 7, 'rgba(20,20,35,.28)'); cx.strokeStyle = '#3c3f4a'; cx.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const x = -14 + i * 5.6; cx.beginPath(); cx.moveTo(x, 1); cx.lineTo(x, -36); cx.stroke(); } cx.lineWidth = 3.4; cx.beginPath(); cx.moveTo(-16, 1); cx.lineTo(16, 1); cx.moveTo(-16, -37); cx.lineTo(16, -37); cx.stroke(); ei(0, -43, 3.4, 3.4, '#f2c84b'); }
  };

  // ---------------------------------------------------------------- bomen en grondstoffen (vakje 0..1)
  const NATUUR = {
    t(v) {
      const [a, b] = P(0.5, 0.5); ei(a + 6, b + 1, 17, 7, 'rgba(20,30,20,.2)');
      if (v === 1) { streep(a, b, a, b - 12, 4.4, '#6d4a2c'); for (const [y, w, c] of [[-8, 16, '#2f7048'], [-20, 13, '#378456'], [-32, 9.5, '#439866']]) vorm([[a - w, b + y], [a + w, b + y], [a, b + y - 20]], c, 'rgba(10,40,25,.3)'); vorm([[a - 9, b - 32], [a - 2, b - 32], [a, b - 52]], 'rgba(255,255,255,.12)'); return; }
      const c = v === 2 ? ['#d977a8', '#ee9cc4', '#fbc3dc'] : v === 3 ? ['#5d8f2e', '#79ad3f', '#9acb58'] : ['#3f8440', '#549e4d', '#74b962'];
      streep(a, b, a, b - 18, 5, '#7a5433'); streep(a, b - 12, a + 6, b - 20, 2.6, '#7a5433');
      ei(a + 2, b - 25, 17, 13, c[0]); ei(a - 6, b - 29, 11.5, 10, c[1]); ei(a + 7, b - 32, 11, 10, c[1]); ei(a - 1, b - 38, 11, 9, c[1]); ei(a - 5, b - 39, 6.4, 5, c[2]); ei(a - 11, b - 31, 4.4, 3.6, c[2]); ei(a + 6, b - 36, 4.4, 3.4, c[2]);
    },
    b() { const [a, b] = P(0.5, 0.5); ei(a + 3, b + 1, 15, 6, 'rgba(20,30,20,.2)'); ei(a, b - 7, 14.5, 10, '#39793c'); ei(a - 5, b - 11, 8.5, 7, '#4c9448'); ei(a + 6, b - 10, 7, 6, '#4c9448'); for (const [x, y] of [[-9, -8], [-4, -4], [2, -9], [7, -5], [10, -10], [-3, -14], [4, -15], [-8, -14]]) { ei(a + x, b + y, 2.5, 2.5, '#d6304a'); ei(a + x - 0.8, b + y - 0.8, 0.8, 0.8, '#ffb9c4'); } },
    g() { rots(['#a99d92', '#887c74', '#665b57'], '#ffd65a'); },
    s() { rots(['#c9cdd6', '#a3a8b4', '#7d8290'], null); }
  };
  function rots(k, goud) {
    const [a, b] = P(0.5, 0.5); ei(a + 4, b + 2, 19, 8, 'rgba(20,20,30,.22)');
    for (const [x, y, s] of [[-8, -2, 0.8], [8, -1, 0.75], [0, 3, 1]]) { const p = (u, v) => [a + x + u * s, b + y + v * s]; vorm([p(-12, 2), p(-8, -14), p(1, -20), p(2, -4)], k[0]); vorm([p(1, -20), p(10, -12), p(13, 2), p(2, -4)], k[2]); vorm([p(-12, 2), p(2, -4), p(13, 2), p(2, 7)], k[1]); if (goud) { for (const [u, v, r] of [[-6, -6, 2.6], [5, -9, 2.4], [1, 1, 2.8], [-1, -13, 2]]) { const q = p(u, v); vorm([[q[0] - r, q[1]], [q[0], q[1] - r * 1.2], [q[0] + r, q[1]], [q[0], q[1] + r]], goud, 'rgba(150,90,0,.6)'); } } }
  }

  // ---------------------------------------------------------------- bewaren als plaatje
  const voorraad = new Map(), SCH = 2.5;
  function plaat(sleutel, b, h, ox, oy, teken) {
    let p = voorraad.get(sleutel);
    if (!p) { const c = document.createElement('canvas'); c.width = Math.ceil(b * SCH); c.height = Math.ceil(h * SCH); cx = c.getContext('2d'); cx.scale(SCH, SCH); cx.translate(ox, oy); teken(); p = { c, b, h, ox, oy }; voorraad.set(sleutel, p); }
    return p;
  }
  const gebouw = (t, volk) => { const w = R.GEBOUW[t].w; return plaat('g' + t + volk, w * 64 + 40, w * 32 + 150, w * 32 + 12, 142, () => TEKEN[t](PALET[volk])); };
  const MAAT = { draak: [160, 110, 72, 92], koets: [110, 70, 40, 60], griffioen: [84, 74, 38, 60], stormram: [72, 54, 30, 46], katapult: [68, 60, 32, 52] };
  const vondst = s => plaat('v' + s, 48, 56, 22, 48, () => VONDST[s]());
  const mens = (t, volk, f, draagt) => plaat('m' + t + volk + f + (draagt || ''), ...(MAAT[t] || [72, 66, 32, 58]), () => MENS[t](PALET[volk], volk, f, draagt));
  const natuur = (s, v) => plaat('n' + s + v, 64, 84, 32, 66, () => NATUUR[s](v));

  // ---------------------------------------------------------------- de grond (één groot plaatje)
  function ruis(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function zacht(x, y) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (ruis(a, b) * (1 - s) + ruis(a + 1, b) * s) * (1 - t) + (ruis(a, b + 1) * (1 - s) + ruis(a + 1, b + 1) * s) * t; }
  function mix(a, b, t) { return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')'; }
  function grond(S) {
    const n = S.n, sch = n > 46 ? 1.2 : 1.5, c = document.createElement('canvas');
    c.width = n * 64 * sch; c.height = (n * 32 + 8) * sch;
    cx = c.getContext('2d'); cx.scale(sch, sch); cx.translate(n * 32, 0);
    const water = (x, y) => x >= 0 && y >= 0 && x < n && y < n && S.ter[y * n + x] !== '.';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const z = zacht(x / 5, y / 5), f = ruis(x, y) * 0.16, ruit = [P(x - 0.02, y - 0.02), P(x + 1.02, y - 0.02), P(x + 1.02, y + 1.02), P(x - 0.02, y + 1.02)];
      if (!water(x, y)) { vorm(ruit, mix([112, 168, 74], [152, 196, 96], Math.min(1, z * 0.9 + f))); sprietjes(x, y, S.rt[y * n + x] === 't'); } else vorm(ruit, mix([52, 132, 190], [78, 164, 212], z));
    }
    oevers(S, water); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (S.ter[y * n + x] === 'b') planken(S, x, y);
    return { c, sch };
  }
  function sprietjes(x, y, bos) {
    if (bos) { const [a, b] = P(x + 0.5, y + 0.5); ei(a, b, 24, 11, 'rgba(50,86,36,.35)'); return; }
    for (let i = 0; i < 3; i++) {
      const r = ruis(x * 7 + i, y * 11 + i * 3), [a, b] = P(x + ruis(x + i * 31, y), y + ruis(x, y + i * 17));
      if (r < 0.45) { cx.strokeStyle = r < 0.2 ? 'rgba(66,120,44,.55)' : 'rgba(200,226,130,.5)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a - 2, b - 3); cx.lineTo(a, b); cx.lineTo(a + 1, b - 4); cx.moveTo(a, b); cx.lineTo(a + 3, b - 2.6); cx.stroke(); }
      else if (r > 0.965) { ei(a, b, 1.7, 1.4, r > 0.985 ? '#fff6d8' : '#e7a6ea'); ei(a, b, 0.7, 0.6, '#f2c84b'); }
    }
  }
  function oevers(S, water) {
    const n = S.n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!water(x, y)) continue;
      for (const [dx, dy, a, b] of [[-1, 0, [x, y], [x, y + 1]], [1, 0, [x + 1, y], [x + 1, y + 1]], [0, -1, [x, y], [x + 1, y]], [0, 1, [x, y + 1], [x + 1, y + 1]]]) {
        if (water(x + dx, y + dy) || x + dx < 0 || y + dy < 0 || x + dx >= n || y + dy >= n) continue;
        cx.lineCap = 'round'; for (const [w, k] of [[13, '#d9c58a'], [6, '#c2dfe6']]) { cx.strokeStyle = k; cx.lineWidth = w; const s = w === 6 ? 0.16 : 0, q = p => P(p[0] - dx * s, p[1] - dy * s); cx.beginPath(); cx.moveTo(...q(a)); cx.lineTo(...q(b)); cx.globalAlpha = w === 6 ? 0.55 : 1; cx.stroke(); cx.globalAlpha = 1; }
      }
    }
  }
  function planken(S, x, y) {
    vorm([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], '#a9784a');
    cx.strokeStyle = 'rgba(70,40,18,.45)'; cx.lineWidth = 1.1; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(...P(x + i / 4, y)); cx.lineTo(...P(x + i / 4, y + 1)); cx.stroke(); }
    const n = S.n, w = (a, b) => S.ter[b * n + a] === 'w';
    cx.strokeStyle = '#6f4826'; cx.lineWidth = 3; if (w(x, y - 1)) { cx.beginPath(); cx.moveTo(...P(x, y, 0.1)); cx.lineTo(...P(x + 1, y, 0.1)); cx.stroke(); } if (w(x, y + 1)) { cx.beginPath(); cx.moveTo(...P(x, y + 1, 0.1)); cx.lineTo(...P(x + 1, y + 1, 0.1)); cx.stroke(); } if (w(x - 1, y)) { cx.beginPath(); cx.moveTo(...P(x, y, 0.1)); cx.lineTo(...P(x, y + 1, 0.1)); cx.stroke(); } if (w(x + 1, y)) { cx.beginPath(); cx.moveTo(...P(x + 1, y, 0.1)); cx.lineTo(...P(x + 1, y + 1, 0.1)); cx.stroke(); }
  }
  root.KPlaat = { P, PALET, gebouw, mens, vondst, natuur, grond, ruis };
})(window);
