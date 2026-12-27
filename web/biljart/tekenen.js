/* W2 Apps — Biljart: de tafel, de ballen (echt rollend) en de keu. Rechtop op een telefoon, liggend op een breed scherm. */
(function (root) {
  'use strict';
  const B = root.BIL, KLEUR = ['', '#f2b705', '#1f5fd1', '#d8322c', '#6a35a8', '#f2761d', '#1c8a4a', '#8e2b23', '#17171b'];
  const kleur = (soort, n) => (soort !== 'pool' ? ['#fbf6e8', '#f3c62c', '#cf2a27'][n] : n === 0 ? '#fbf6e8' : KLEUR[n > 8 ? n - 8 : n]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  root.BILTeken = function (cv) {
    const c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, s = 1, ox = 0, oy = 0, recht = true, M = B.POOL, soort = 'pool', tafel = null, plaat = new Map(), balk = null;
    const T = {
      /** Maat van het scherm; laat ruimte voor de krachtbalk en de knoppen. */
      maat(so) {
        soort = so; M = B.maten(so); dpr = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; recht = H >= W; const rand = 7.5;
        const st = getComputedStyle(document.documentElement).getPropertyValue('--boven'), beurt = document.querySelector('.w2b:not([hidden])'), top = 66 + (parseFloat(st) || 0) + (recht && beurt ? 42 : 0), l = recht ? 8 : 12, r = recht ? 62 : 96, onder = recht ? 74 : 12, vw = W - l - r, vh = H - (recht ? top : 66) - onder, tb = (recht ? M.h : M.b) + rand * 2, th = (recht ? M.b : M.h) + rand * 2;
        s = Math.min(vw / tb, vh / th); ox = l + (vw - tb * s) / 2 + rand * s; oy = (recht ? top : 66) + (vh - th * s) / 2 + rand * s; plaat = new Map(); tafel = null;
        balk = recht ? { x: W - 46, y: oy, b: 34, h: Math.min(M.b * s, 420) } : { x: W - 62, y: oy, b: 38, h: M.h * s };
        T.knop = recht ? { x: W - 29, y: Math.min(H - 40, balk.y + balk.h + 46), r: 23 } : { x: W - 110 < ox + M.b * s ? W - 43 : W - 110, y: 34, r: 22 };
      },
      balk: () => balk, schaal: () => s, knop: null,
      naarScherm: (x, y) => (recht ? [ox + y * s, oy + (M.b - x) * s] : [ox + x * s, oy + y * s]),
      naarTafel: (a, b) => (recht ? [M.b - (b - oy) / s, (a - ox) / s] : [(a - ox) / s, (b - oy) / s]),
      onder: () => oy + (recht ? M.b : M.h) * s, boven: () => oy
    };
    function rr(k, x, y, b, h, r) { k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + b, y, x + b, y + h, r); k.arcTo(x + b, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + b, y, r); k.closePath(); }
    function maakTafel() {
      tafel = document.createElement('canvas'); tafel.width = cv.width; tafel.height = cv.height; const k = tafel.getContext('2d'); k.scale(dpr, dpr); const [x0, y0] = [ox, oy], b = (recht ? M.h : M.b) * s, h = (recht ? M.b : M.h) * s, q = 7.5 * s, e = 2.6 * s;
      k.shadowColor = '#000a'; k.shadowBlur = 24; k.shadowOffsetY = 8; const hout = k.createLinearGradient(x0 - q, y0, x0 + b + q, y0 + h * 0.3); hout.addColorStop(0, '#6b3f1f'); hout.addColorStop(0.5, '#8a5429'); hout.addColorStop(1, '#5a3318'); k.fillStyle = hout; rr(k, x0 - q, y0 - q, b + 2 * q, h + 2 * q, 5 * s); k.fill(); k.shadowColor = 'transparent';
      k.strokeStyle = '#d6a64a'; k.lineWidth = 1.3; rr(k, x0 - q + 2, y0 - q + 2, b + 2 * q - 4, h + 2 * q - 4, 4.5 * s); k.stroke();
      const laken = soort === 'pool' ? ['#1d7f56', '#12603f'] : ['#2468a8', '#184c80']; k.fillStyle = laken[1]; k.fillRect(x0 - e, y0 - e, b + 2 * e, h + 2 * e);
      const g = k.createRadialGradient(x0 + b / 2, y0 + h / 2, 10, x0 + b / 2, y0 + h / 2, Math.max(b, h) * 0.62); g.addColorStop(0, laken[0]); g.addColorStop(1, laken[1]); k.fillStyle = g; k.fillRect(x0, y0, b, h); k.strokeStyle = '#0003'; k.lineWidth = 2; k.strokeRect(x0, y0, b, h);
      const punt = (x, y, r, f) => { const p = T.naarScherm(x, y); k.fillStyle = f; k.beginPath(); k.arc(p[0], p[1], r, 0, 7); k.fill(); };
      for (let i = 1; i < 8; i++) if (i !== 4 || soort !== 'pool') { punt(M.b * i / 8, -5.2, 1.7, '#f0dfb4'); punt(M.b * i / 8, M.h + 5.2, 1.7, '#f0dfb4'); } for (let i = 1; i < 4; i++) { punt(-5.2, M.h * i / 4, 1.7, '#f0dfb4'); punt(M.b + 5.2, M.h * i / 4, 1.7, '#f0dfb4'); }
      if (soort === 'pool') { k.strokeStyle = '#ffffff2e'; k.lineWidth = 1; k.beginPath(); k.moveTo(...T.naarScherm(M.b / 4, 0)); k.lineTo(...T.naarScherm(M.b / 4, M.h)); k.stroke(); punt(M.b * 0.73, M.h / 2, 1.6, '#ffffff44'); B.zakken.forEach((z, i) => { const m = i % 3 === 1; punt(z[0], z[1] + (m ? (z[1] < 0 ? -1.2 : 1.2) : 0), (m ? M.zak : M.hoekzak) * s * 0.93, '#0b0705'); }); }
      else [[0.25, 0.5], [0.5, 0.5], [0.75, 0.5]].forEach(q2 => punt(M.b * q2[0], M.h * q2[1], 1.4, '#ffffff55'));
    }
    // ---------------------------------------------------------------- ballen: elke bal onthoudt hoe hij gedraaid ligt
    const stand = new Map();
    function houding(b) { let h = stand.get(b.n); if (!h) { const a = b.n * 2.4; h = { u: [Math.sin(a) * 0.35, Math.cos(a) * 0.3, 0.88], v: [0, 1, -0.34], x: b.x, y: b.y, vers: true }; norm(h.u); recht90(h); stand.set(b.n, h); } return h; }
    const norm = a => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; };
    const recht90 = h => { const d = h.u[0] * h.v[0] + h.u[1] * h.v[1] + h.u[2] * h.v[2]; for (let i = 0; i < 3; i++) h.v[i] -= d * h.u[i]; norm(h.v); };
    function draai(h, b) {
      const p = T.naarScherm(h.x, h.y), q = T.naarScherm(b.x, b.y), dx = (q[0] - p[0]) / s, dy = (q[1] - p[1]) / s, d = Math.sqrt(dx * dx + dy * dy); h.x = b.x; h.y = b.y; if (d < 0.001) return; h.vers = true; if (d > 40) return;
      const as = [-dy / d, dx / d, 0], a = d / M.r, co = Math.cos(a), si = Math.sin(a), rot = v => { const k = (as[0] * v[0] + as[1] * v[1]) * (1 - co), x = as[1] * v[2], y = -as[0] * v[2], z = as[0] * v[1] - as[1] * v[0]; return [v[0] * co + x * si + as[0] * k, v[1] * co + y * si + as[1] * k, v[2] * co + z * si]; }; h.u = rot(h.u); h.v = rot(h.v); recht90(h);
    }
    function bal(b, x, y, straal) {
      const h = houding(b); draai(h, b); const r = straal || M.r * s, N = Math.max(8, Math.ceil(r * dpr)) * 2; let p = plaat.get(b.n); if (!p || p.width !== N) { p = document.createElement('canvas'); p.width = p.height = N; plaat.set(b.n, p); h.vers = true; }
      if (h.vers) {
        h.vers = false; const k = p.getContext('2d'), im = k.createImageData(N, N), d = im.data, kl = hex(kleur(soort, b.n)), half = soort === 'pool' && b.n > 8, stip = soort === 'pool' && b.n > 0, u = h.u, v = h.v, R = N / 2;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const nx = (i + 0.5 - R) / R, ny = (j + 0.5 - R) / R, q = nx * nx + ny * ny; if (q >= 1) continue; const nz = Math.sqrt(1 - q), du = nx * u[0] + ny * u[1] + nz * u[2], dv = nx * v[0] + ny * v[1] + nz * v[2]; let f = kl; if (stip && Math.abs(du) > 0.86) f = [250, 246, 235]; else if (half && Math.abs(dv) > 0.58) f = [250, 246, 235]; else if (!stip && soort !== 'pool' && (du > 0.985 || du < -0.985)) f = [120, 40, 30]; const l = 0.42 + 0.66 * Math.max(0, -nx * 0.42 - ny * 0.52 + nz * 0.74), g = Math.max(0, -nx * 0.42 - ny * 0.52 + nz * 0.74), gl = g > 0.955 ? (g - 0.955) * 18 : 0, o = (j * N + i) * 4, a = Math.min(1, (1 - Math.sqrt(q)) * R * 0.9); for (let z = 0; z < 3; z++) d[o + z] = Math.min(255, f[z] * l + 255 * gl); d[o + 3] = 255 * a; }
        k.putImageData(im, 0, 0);
        if (stip && r > 5) for (const kant of [1, -1]) { const z = u[2] * kant; if (z < 0.45) continue; k.save(); k.translate(R + u[0] * kant * R, R + u[1] * kant * R); k.scale(1, Math.max(0.5, z)); k.fillStyle = '#1b1613'; k.font = '800 ' + Math.round(R * 0.62) + 'px Figtree,system-ui'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(b.n, 0, R * 0.04); k.restore(); }
      }
      c.fillStyle = '#0004'; c.beginPath(); c.ellipse(x + r * 0.22, y + r * 0.34, r * 1.02, r * 0.95, 0, 0, 7); c.fill(); c.drawImage(p, x - r, y - r, 2 * r, 2 * r);
    }
    /** o = { ballen, wit, richt: {dx, dy} | null, kracht, trek, hand, effect: [ex, ey], lijn, mij } */
    T.teken = o => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if (!tafel) maakTafel(); c.drawImage(tafel, 0, 0, W, H); const r = M.r * s, w = o.ballen.find(b => b.n === o.wit);
      if (o.richt && w && !w.uit) {
        const q = o.straal, a = T.naarScherm(w.x, w.y);
        if (q) { const e = T.naarScherm(q.x, q.y); c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(...a); c.lineTo(...e); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(e[0], e[1], r, 0, 7); c.stroke(); if (q.n != null && o.lijn) { const lijn = (x, y, dx, dy, l, k) => { const p = T.naarScherm(x, y), z = T.naarScherm(x + dx * l, y + dy * l); c.strokeStyle = k; c.beginPath(); c.moveTo(...p); c.lineTo(...z); c.stroke(); }; const m = o.lijn; lijn(q.x + q.bx * 2 * M.r, q.y + q.by * 2 * M.r, q.bx, q.by, 6 + m * q.dik, '#ffe08a'); lijn(q.x, q.y, q.wx, q.wy, m * 0.7, '#ffffff88'); } }
      }
      for (const b of o.ballen) if (!b.uit) { const p = T.naarScherm(b.x, b.y); bal(b, p[0], p[1]); }
      if (o.hand && w) { const p = T.naarScherm(w.x, w.y); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], r + 7 + Math.sin(performance.now() / 260) * 2, 0, 7); c.stroke(); }
      if (o.richt && w && !w.uit) { const p = T.naarScherm(w.x, w.y), z = T.naarScherm(w.x + o.richt.dx, w.y + o.richt.dy), dx = (z[0] - p[0]) / s, dy = (z[1] - p[1]) / s, d = r * 1.5 + (o.trek || 0) * 70; keu(p[0] - dx * d, p[1] - dy * d, -dx, -dy); }
      if (o.mij) { kracht(o.trek || 0); effect(o.effect); }
    };
    function keu(x, y, dx, dy) { const l = 230, x2 = x + dx * l, y2 = y + dy * l, nx = -dy, ny = dx, vlak = (a, b, w1, w2, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(x + dx * a + nx * w1, y + dy * a + ny * w1); c.lineTo(x + dx * b + nx * w2, y + dy * b + ny * w2); c.lineTo(x + dx * b - nx * w2, y + dy * b - ny * w2); c.lineTo(x + dx * a - nx * w1, y + dy * a - ny * w1); c.fill(); }; c.save(); c.shadowColor = '#0008'; c.shadowBlur = 6; c.shadowOffsetX = 3; c.shadowOffsetY = 5; vlak(0, l, 2, 4.6, '#e2b877'); c.restore(); vlak(0, 4, 2, 2, '#4c86c9'); vlak(4, 11, 2, 2.1, '#fbf6e8'); vlak(130, l, 3.5, 4.6, '#4a2413'); vlak(126, 131, 3.4, 3.5, '#d6a64a'); return [x2, y2]; }
    function kracht(t) { const b = balk; c.fillStyle = '#120c08d0'; rr(c, b.x, b.y, b.b, b.h, 12); c.fill(); c.strokeStyle = '#6a4d30'; c.lineWidth = 1; c.stroke(); const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#8fdc8a'); g.addColorStop(0.5, '#e7b955'); g.addColorStop(1, '#e2503b'); c.save(); rr(c, b.x + 4, b.y + 4, b.b - 8, b.h - 8, 9); c.clip(); c.globalAlpha = 0.22; c.fillStyle = g; c.fillRect(b.x, b.y, b.b, b.h); c.globalAlpha = 1; c.fillRect(b.x, b.y, b.b, 4 + (b.h - 30) * t); c.restore(); const y = b.y + 6 + (b.h - 34) * t; c.fillStyle = '#fbf3e6'; rr(c, b.x - 3, y, b.b + 6, 22, 8); c.fill(); c.strokeStyle = '#8a7350'; c.lineWidth = 2; for (const q of [8, 14]) { c.beginPath(); c.moveTo(b.x + 9, y + q); c.lineTo(b.x + b.b - 9, y + q); c.stroke(); } if (!t && recht) { c.save(); c.translate(b.x + b.b / 2, b.y + b.h * 0.58); c.rotate(Math.PI / 2); c.fillStyle = '#fbf3e6b0'; c.font = '700 13px Figtree,system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('trek en laat los', 0, 0); c.restore(); } }
    function effect(e) { const k = T.knop, g = c.createRadialGradient(k.x - 7, k.y - 8, 2, k.x, k.y, k.r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#cbbd9c'); c.fillStyle = g; c.beginPath(); c.arc(k.x, k.y, k.r, 0, 7); c.fill(); c.fillStyle = '#c22f2f'; c.beginPath(); c.arc(k.x + e[0] * k.r * 0.62, k.y - e[1] * k.r * 0.62, 5, 0, 7); c.fill(); }
    T.kleur = kleur; T.vers = () => { stand.clear(); plaat = new Map(); };
    return T;
  };
  root.BILTeken.kleur = kleur;
})(window);
