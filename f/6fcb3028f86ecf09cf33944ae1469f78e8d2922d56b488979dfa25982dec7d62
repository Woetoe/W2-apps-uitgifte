/* Kroonkogels — alles op het canvas: het kasteel, stenen, daken, kronen, de nar, de ridder en de parels. */
(function (root) {
  'use strict';
  const K = root.Kogels, B = K.B, H = K.H;
  /** Kleur van een steen: van zandsteen via koper en robijn naar koningsblauw. Hoe sterker, hoe rijker. */
  const TRAP = [[0, 201, 164, 107], [.35, 199, 112, 58], [.7, 168, 39, 58], [1, 58, 72, 168]];
  function kleur(f, licht) {
    const x = Math.max(0, Math.min(1, f)); let i = 0; while (i < TRAP.length - 2 && x > TRAP[i + 1][0]) i++;
    const a = TRAP[i], b = TRAP[i + 1], t = (x - a[0]) / (b[0] - a[0]);
    return `rgb(${[1, 2, 3].map(j => Math.round(Math.min(255, (a[j] + (b[j] - a[j]) * t) * licht))).join()})`;
  }
  function pad(g, p, k) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.closePath(); }
  function steen(g, d, k, golf, flits) {
    const p = K.hoekpunten(d), f = d.n / Math.max(12, golf * 1.6), mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length;
    pad(g, p, k); g.fillStyle = flits ? '#fff3cf' : kleur(f, .82); g.fill();
    g.save(); g.clip();
    // metselwerk, zodat je ziet dat het van steen is
    g.strokeStyle = 'rgba(20,6,10,.28)'; g.lineWidth = Math.max(1, k * .025); g.beginPath();
    for (let i = 1; i < 3; i++) { const y = (d.r + i / 3) * k; g.moveTo(d.c * k, y); g.lineTo((d.c + 1) * k, y); }
    [[.5, 0], [.28, 1], [.74, 1], [.5, 2]].forEach(([x, r]) => { g.moveTo((d.c + x) * k, (d.r + r / 3) * k); g.lineTo((d.c + x) * k, (d.r + (r + 1) / 3) * k); });
    g.stroke(); g.restore();
    pad(g, p.map(([x, y]) => [mx + (x - mx) * .93, my + (y - my) * .93]), k); g.strokeStyle = d.n > golf ? '#ffe27a' : kleur(f, 1.45); g.lineWidth = k * (d.n > golf ? .075 : .045); g.stroke();
    const t = String(d.n), px = k * (d.t === 'dak' ? .28 : .4) * (t.length > 2 ? .8 : 1);
    g.font = `800 ${px}px "Bricolage Grotesque",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * .24; g.strokeStyle = 'rgba(30,8,14,.75)';
    g.strokeText(t, mx * k, my * k + px * .06); g.fillStyle = '#fff'; g.fillText(t, mx * k, my * k + px * .06);
  }
  function schijf(g, x, y, r, c1, c2) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c1; g.fill(); g.lineWidth = r * .16; g.strokeStyle = c2; g.stroke(); }
  function kroon(g, x, y, r, c) {
    g.beginPath(); g.moveTo(x - r, y + r * .6); g.lineTo(x - r, y - r * .45); g.lineTo(x - r * .45, y + r * .05); g.lineTo(x, y - r * .8); g.lineTo(x + r * .45, y + r * .05); g.lineTo(x + r, y - r * .45); g.lineTo(x + r, y + r * .6); g.closePath(); g.fillStyle = c; g.fill();
    [[-1, -.45], [0, -.8], [1, -.45]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * r, y + b * r, r * .16, 0, 7); g.fill(); });
  }
  function bijzonder(g, d, k, t) {
    const x = (d.c + .5) * k, y = (d.r + .5) * k, r = k * .33;
    if (d.t === 'kroon') { schijf(g, x, y, r * (1 + Math.sin(t * 3 + d.c) * .04), '#5a1f38', '#f2c230'); kroon(g, x, y + r * .08, r * .5, '#f2c230'); g.fillStyle = '#e0425a'; g.beginPath(); g.arc(x, y + r * .2, r * .1, 0, 7); g.fill(); }
    else if (d.t === 'nar') {   // narrenkap met drie punten en belletjes
      schijf(g, x, y, r, '#1f5a4a', '#8ff0c4'); g.save(); g.translate(x, y + r * .12); g.rotate(Math.sin(t * 2.4 + d.c) * .14);
      [['#e0425a', -1], ['#f2c230', 0], ['#7b8cff', 1]].forEach(([c, a]) => { g.beginPath(); g.moveTo(-r * .42 + a * r * .1, r * .3); g.quadraticCurveTo(a * r * .4, -r * .6, a * r * .66, a ? -r * .1 : -r * .74); g.quadraticCurveTo(a * r * .3, -r * .1, r * .42 + a * r * .1, r * .3); g.closePath(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(a * r * .66, a ? -r * .06 : -r * .76, r * .11, 0, 7); g.fillStyle = '#fff'; g.fill(); });
      g.restore();
    } else {   // helm van de zwarte ridder
      schijf(g, x, y, r, '#2a2630', '#e2553f'); g.fillStyle = '#0c0a10'; g.beginPath(); g.moveTo(x - r * .48, y + r * .5); g.lineTo(x - r * .48, y - r * .1); g.arc(x, y - r * .1, r * .48, Math.PI, 0); g.lineTo(x + r * .48, y + r * .5); g.lineTo(x, y + r * .68); g.closePath(); g.fill();
      g.fillStyle = '#ff6b52'; g.fillRect(x - r * .36, y - r * .12, r * .72, r * .14); g.fillStyle = '#5b5566'; g.fillRect(x - r * .04, y - r * .56, r * .08, r * 1.1);
    }
  }
  function parel(g, x, y, r) { const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.6, '#fbeecb'); q.addColorStop(1, '#d9a94a'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  /** De achtergrond: avondlucht, kasteelmuur opzij en onderaan de borstwering. Eén keer tekenen per formaat. */
  function achtergrond(g, w, h, k, ox, oy) {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#4a1830'); v.addColorStop(.55, '#2d1024'); v.addColorStop(1, '#1a0b12'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,214,120,.05)'; for (let i = 0; i < B; i += 2) g.fillRect(ox + i * k, oy, k, H * k);
    g.fillStyle = 'rgba(12,4,10,.45)';   // torens in de verte
    [[.4, 3.1, 1.1], [2.2, 4.2, .8], [4.1, 3.5, 1.3], [6, 4.4, .8]].forEach(([x, y, b]) => { g.fillRect(ox + x * k, oy + y * k, b * k, h); g.beginPath(); g.moveTo(ox + (x - .12) * k, oy + y * k); g.lineTo(ox + (x + b / 2) * k, oy + (y - 1.1) * k); g.lineTo(ox + (x + b + .12) * k, oy + y * k); g.fill(); });
    const muur = oy + H * k; g.fillStyle = '#7a5a4a'; g.fillRect(0, muur, w, h - muur); g.fillStyle = '#f2c230'; g.fillRect(0, muur, w, Math.max(2, k * .05));
    g.strokeStyle = 'rgba(20,6,10,.4)'; g.lineWidth = Math.max(1, k * .03); const s = k * .5; g.beginPath();
    for (let y = muur + s, r = 0; y < h + s; y += s, r++) { g.moveTo(0, y); g.lineTo(w, y); for (let x = r % 2 ? 0 : s; x < w; x += s * 2) { g.moveTo(x, y - s); g.lineTo(x, y); } } g.stroke();
    if (ox > 1) { g.fillStyle = '#120710'; g.fillRect(0, 0, ox, muur); g.fillRect(w - ox, 0, ox, muur); g.fillStyle = '#6e3a45'; g.fillRect(ox - 2, 0, 2, muur); g.fillRect(w - ox, 0, 2, muur); }
    g.setLineDash([k * .12, k * .12]); g.strokeStyle = 'rgba(255,107,82,.45)'; g.beginPath(); g.moveTo(ox, oy + (K.RIJEN - 1) * k); g.lineTo(ox + B * k, oy + (K.RIJEN - 1) * k); g.stroke(); g.setLineDash([]);
  }
  /** Klein plaatje van één ding, voor de uitleg. */
  function plaatje(cv, d) { const n = 120; cv.width = cv.height = n; const g = cv.getContext('2d'); if (d.t === 'parel') parel(g, 60, 60, 30); else if (d.n) steen(g, Object.assign({ r: 0, c: 0 }, d), n, 8, false); else bijzonder(g, Object.assign({ r: 0, c: 0 }, d), n, 0); }
  root.KogelsTeken = { steen, bijzonder, parel, kroon, achtergrond, plaatje };
})(window);
