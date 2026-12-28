/* W2 Apps — Hoffeest: de minispellen. Alles met de stick (of pijltjes) en één knop. Regels en computerspelers werken zonder scherm (tests/hoffeest.test.js);
   `teken` krijgt een tekenhulp T van pagina.js.

   Een minispel: { id, em, naam, soort: 'allen' | 'twee' (2 tegen 2) | 'een' (1 tegen 3, speler met team 0 is alleen), duel, tijd, uitleg, knoppen,
                   maak(M), stap(M, dt), bot(M, s) → { x, y, a }, waarde(M, s) (hoger is beter), teken(M, T, c), cijfer(M, s) }
   M: { n, sp, t, tijd, rnd, klaar, slim (0..1), fx }.  Speler s: { i, team, mens, x, y, h (hoogte), af, afT, in: { x, y, a, n (net ingedrukt), r (net die kant op: 0 op, 1 rechts, 2 neer, 3 links) } }
   Veld: 960 × 540, de bovenste 78 punten zijn voor de stand. */
(function (root) {
  'use strict';
  const DUUR = 0.62, hyp = Math.hypot, klem = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const leeft = M => M.sp.filter(s => !s.af), uit = (M, s, em) => { if (!s.af) { s.af = true; s.afT = M.t; fx(M, s.x, s.y, em || '💥', 'af'); } };
  function fx(M, x, y, em, geluid, tekst) { M.fx.push({ x, y, em, tekst, t: 0.9 }); if (geluid) M.klank.push(geluid); }
  /** Lopen met een beetje vaart, binnen een rechthoek. */
  function loop(s, v, dt, vak) { const d = hyp(s.in.x, s.in.y) || 1, f = Math.min(1, d) / d, k = Math.min(1, dt * 11); s.vx += (s.in.x * f * v - s.vx) * k; s.vy += (s.in.y * f * v - s.vy) * k; s.x += s.vx * dt; s.y += s.vy * dt; if (vak) { s.x = klem(s.x, vak[0], vak[2]); s.y = klem(s.y, vak[1], vak[3]); } s.loopt = hyp(s.vx, s.vy) > 25; if (Math.abs(s.vx) > 12) s.kant = Math.sign(s.vx); }
  function spring(M, s, dt) { if (s.in.n && s.sprong <= 0) { s.sprong = DUUR; M.klank.push('spring'); } if (s.sprong > 0) { s.sprong -= dt; const f = 1 - Math.max(0, s.sprong) / DUUR; s.h = Math.sin(f * PI) * 46; if (s.sprong <= 0) s.h = 0; } }
  /** Twee spelers staan nooit in elkaar. */
  function duw(M, r) { const l = leeft(M); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1; if (d < r * 2) { const k = (r * 2 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } } }
  const kring = (M, x, y, rx, ry) => M.sp.forEach((s, i) => { const h = -PI * 0.75 + i * 2 * PI / M.n; s.x = x + Math.cos(h) * rx; s.y = y + Math.sin(h) * ry; });
  const naar = (s, x, y, stop) => { const dx = x - s.x, dy = y - s.y, d = hyp(dx, dy); return d < (stop || 6) ? { x: 0, y: 0, a: false } : { x: dx / d, y: dy / d, a: false }; };
  const dichtst = (s, l) => l.reduce((b, o) => (!b || hyp(o.x - s.x, o.y - s.y) < hyp(b.x - s.x, b.y - s.y) ? o : b), null);
  /** Willen er meer tegelijk hetzelfde, dan krijgt de dichtstbijzijnde het; bij gelijk beslist het lot. */
  const eerst = (M, l, x, y) => l.map(s => [hyp(s.x - x, y ? s.y - y : 0) + M.rnd() * 6, s]).sort((a, b) => a[0] - b[0]).map(a => a[1])[0];
  /** Een computer kijkt niet voortdurend: om de zoveel tijd denkt hij opnieuw na. */
  function denk(M, s, hoe, f) { if (M.t >= (s.b.t || 0)) { s.b.t = M.t + hoe * (1.5 - M.slim) * (0.7 + M.rnd() * 0.6); s.b.w = f(); } return s.b.w; }
  const levend = (M, s) => (s.af ? s.afT : 1e6), over = M => { if (leeft(M).length <= 1) M.klaar = true; };
  const VAK = [70, 116, 890, 486], bord = (T, naam, f) => T.achter(naam, f);
  const S = [];

  // ================================================================ allen tegen allen
  S.push({
    id: 'ijs', em: '🧊', naam: 'Krakend ijs', soort: 'allen', duel: true, tijd: 60, uitleg: 'Elke schots waar je op staat, zakt weg. Gaten vriezen steeds langzamer dicht. Blijf als laatste droog.', knoppen: 'Stick: lopen · ✕: springen',
    maak(M) { M.B = 14; M.H = 7; M.ijs = Array(98).fill(0); kring(M, 480, 298, 230, 120); },
    vak(x, y) { const a = Math.floor((x - 88) / 56), b = Math.floor((y - 102) / 56); return a < 0 || b < 0 || a > 13 || b > 6 ? -1 : b * 14 + a; },
    stap(M, dt) {
      for (let i = 0; i < 98; i++) { if (M.ijs[i] >= 1) { M.ijs[i] += dt; if (M.ijs[i] > 3.6 + M.t * 0.16 && M.t < 34) M.ijs[i] = 0; } else if (M.ijs[i] > 0) M.ijs[i] = Math.min(1, M.ijs[i] + dt / 1.25); }   // gaten vriezen eerst snel weer dicht, later niet meer
      if (M.t > 14 && M.rnd() < dt * (M.t - 10) / 7) { const i = Math.floor(M.rnd() * 98); if (!M.ijs[i]) M.ijs[i] = 0.05; }
      leeft(M).forEach(s => { loop(s, 175, dt, [92, 108, 868, 492]); spring(M, s, dt); const v = this.vak(s.x, s.y); if (s.h <= 0 && v >= 0) { if (M.ijs[v] >= 1) uit(M, s, '💦'); else if (!M.ijs[v]) { M.ijs[v] = 0.02; M.klank.push('krak'); } } }); over(M);
    },
    bot(M, s) {
      const v = this.vak(s.x, s.y), px = v % 14, py = Math.floor(v / 14), goed = (x, y) => x >= 0 && y >= 0 && x < 14 && y < 7 && M.ijs[y * 14 + x] < 0.35;
      const w = denk(M, s, 0.22, () => { let best = null, h = -99; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (!d || !goed(x, y) || (d > 1 && !goed(px + Math.round(dx / 2), py + Math.round(dy / 2)))) continue; let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (goed(x + a, y + b)) n++; const q = n - d * 2.5 + M.rnd() * 4 * (1.2 - M.slim) - (M.ijs[y * 14 + x] > 0 ? 3 : 0); if (q > h) { h = q; best = [116 + x * 56, 130 + y * 56]; } } return best; });
      if (!w) return { x: 0, y: 0, a: true }; const i = naar(s, w[0], w[1], 4), n = this.vak(s.x + i.x * 36, s.y + i.y * 36); i.a = n >= 0 && M.ijs[n] > 0.75; return i;
    },
    waarde: levend,
    teken(M, T, c) {
      bord(T, 'ijs', c => { c.fillStyle = '#123f66'; c.fillRect(0, 0, 960, 540); c.strokeStyle = '#2f6d9c55'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = (i * 197) % 960, y = 90 + (i * 83) % 440; c.beginPath(); c.arc(x, y, 14, 3.5, 5.9); c.stroke(); } });
      for (let i = 0; i < 98; i++) { const z = M.ijs[i]; if (z >= 1) continue; const x = 88 + (i % 14) * 56, y = 102 + Math.floor(i / 14) * 56, tr = z > 0.4 ? Math.sin(M.t * 50 + i) * 2 : 0; c.fillStyle = '#5fa3c8'; c.fillRect(x + 2 + tr, y + 6, 52, 49); c.fillStyle = z ? (z > 0.5 ? '#8fc4de' : '#bfe2f0') : (i + Math.floor(i / 14)) % 2 ? '#e9f8ff' : '#d8f0fb'; c.fillRect(x + 2 + tr, y + 1, 52, 48); if (z) { c.strokeStyle = '#3f7fa6'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 10, y + 12); c.lineTo(x + 26, y + 24); c.lineTo(x + 20, y + 40); c.moveTo(x + 26, y + 24); c.lineTo(x + 46, y + 18); c.stroke(); } }
      T.poppen(M);
    }
  });

  S.push({
    id: 'kussens', em: '🛋️', naam: 'Botskussens', soort: 'allen', duel: true, tijd: 45, uitleg: 'Bots de anderen van het podium. Het wordt steeds kleiner.', knoppen: 'Stick: glijden · ✕: stormloop',
    maak(M) { M.R = 205; kring(M, 480, 300, 130, 130); },
    stap(M, dt) {
      M.R = Math.max(85, 205 - M.t * 3); const l = leeft(M);
      l.forEach(s => { s.rust = Math.max(0, (s.rust || 0) - dt); s.vx += s.in.x * 520 * dt; s.vy += s.in.y * 520 * dt; const r = Math.exp(-dt * 1.7); s.vx *= r; s.vy *= r; if (s.in.n && !s.rust) { const d = hyp(s.in.x, s.in.y); if (d > 0.2) { s.vx += s.in.x / d * 300; s.vy += s.in.y / d * 300; s.rust = 1.3; M.klank.push('zoef'); } } s.x += s.vx * dt; s.y += s.vy * dt; if (Math.abs(s.vx) > 15) s.kant = Math.sign(s.vx); });
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1; if (d > 54) continue; const nx = dx / d, ny = dy / d, k = (54 - d) / 2; a.x -= nx * k; a.y -= ny * k; b.x += nx * k; b.y += ny * k; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { const q = v * 1.05 + 30; a.vx -= nx * q; a.vy -= ny * q; b.vx += nx * q; b.vy += ny * q; if (v > 90) fx(M, (a.x + b.x) / 2, (a.y + b.y) / 2, '✨', 'bots'); } }
      l.forEach(s => { if (hyp(s.x - 480, s.y - 300) > M.R + 8) uit(M, s, '💫'); }); over(M);
    },
    bot(M, s) {
      const px = 480 - s.x, py = 300 - s.y, r = hyp(px, py), vr = hyp(s.x + s.vx * 0.5 - 480, s.y + s.vy * 0.5 - 300); if (vr > M.R * (0.6 + 0.2 * (1 - M.slim))) return { x: px / r, y: py / r, a: vr > M.R && M.rnd() < 0.1 * M.slim };
      const o = dichtst(s, leeft(M).filter(x => x !== s)); if (!o) return { x: 0, y: 0 }; const i = naar(s, o.x + o.vx * 0.2, o.y + o.vy * 0.2), d = hyp(o.x - s.x, o.y - s.y), buiten = hyp(o.x - 480, o.y - 300) > r; i.a = d < 130 && buiten && M.rnd() < 0.02 + 0.1 * M.slim; if (!buiten) { i.x = i.x * 0.3 + px / (r || 1) * 0.6; i.y = i.y * 0.3 + py / (r || 1) * 0.6; } return i;
    },
    waarde: levend,
    teken(M, T, c) { bord(T, 'kussens', c => { const g = c.createRadialGradient(480, 300, 40, 480, 300, 560); g.addColorStop(0, '#6d3a86'); g.addColorStop(1, '#1d1030'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); }); c.fillStyle = '#0006'; T.rond(480, 314, M.R + 22); c.fillStyle = '#7c2948'; T.rond(480, 308, M.R + 20); c.fillStyle = '#ffcf6b'; T.rond(480, 300, M.R + 20); c.fillStyle = '#d4486a'; T.rond(480, 300, M.R + 8); c.fillStyle = '#e26a87'; T.rond(480, 300, M.R * 0.62); c.fillStyle = '#d4486a'; T.rond(480, 300, M.R * 0.5); T.poppen(M, { kussen: true }); }
  });

  S.push({
    id: 'taart', em: '🍰', naam: 'Taartenregen', soort: 'allen', duel: true, tijd: 32, uitleg: 'Vang zo veel mogelijk taart. Een pan op je hoofd kost 2 punten. Een gouden taart is er 3 waard.', knoppen: 'Stick: links en rechts · ✕: springen',
    maak(M) { M.val = []; M.vlg = 0.4; M.sp.forEach((s, i) => { s.x = 480 + (i - (M.n - 1) / 2) * 180; s.y = 470; s.pt = 0; }); },
    stap(M, dt) {
      M.vlg -= dt; if (M.vlg <= 0) { M.vlg = Math.max(0.2, 0.52 - M.t * 0.009); const r = M.rnd(); M.val.push({ x: 70 + M.rnd() * 820, y: 70, v: 150 + M.t * 5 + M.rnd() * 70, s: r < 0.27 ? 'pan' : r < 0.35 ? 'goud' : 'taart' }); }
      M.sp.forEach(s => { s.duizel = Math.max(0, (s.duizel || 0) - dt); if (s.duizel) s.in = { x: 0, y: 0 }; s.in.y = 0; loop(s, 260, dt, [50, 470, 910, 470]); spring(M, s, dt); });
      M.val = M.val.filter(v => { v.y += v.v * dt; const s = eerst(M, M.sp.filter(s => !s.duizel && Math.abs(s.x - v.x) < 32 && Math.abs(s.y - 34 - s.h - v.y) < 24), v.x, 0); if (s) { if (v.s === 'pan') { s.pt = Math.max(0, s.pt - 2); s.duizel = 0.9; fx(M, v.x, v.y, '💥', 'fout', '−2'); } else { const n = v.s === 'goud' ? 3 : 1; s.pt += n; fx(M, v.x, v.y - 10, '', 'punt', '+' + n); } return false; } return v.y < 500; });
    },
    bot(M, s) {
      const gevaar = M.val.find(v => v.s === 'pan' && Math.abs(v.x - s.x) < 46 && v.y > 250 && v.y < 460); if (gevaar && M.rnd() < 0.25 + M.slim * 0.7) return { x: gevaar.x > s.x ? -1 : 1, y: 0 };
      const d = denk(M, s, 0.3, () => { let b = null, h = 0; for (const v of M.val) { if (v.s === 'pan') continue; const tijd = (425 - v.y) / v.v, ver = Math.abs(v.x - s.x) / 260; if (tijd < 0 || ver > tijd + 0.15) continue; const q = (v.s === 'goud' ? 3 : 1) * (M.sp.some(o => o !== s && Math.abs(o.x - v.x) < Math.abs(s.x - v.x)) ? 0.3 : 1) / (tijd + 0.4) * (0.6 + M.rnd() * 0.4); if (q > h) { h = q; b = v; } } return b; });
      return d && Math.abs(d.x - s.x) > 10 ? { x: Math.sign(d.x - s.x), y: 0 } : { x: 0, y: 0 };
    },
    waarde: (M, s) => s.pt, cijfer: (M, s) => s.pt,
    teken(M, T, c) { bord(T, 'taart', c => { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#f7b7c8'); g.addColorStop(1, '#fde9c9'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); c.fillStyle = '#ffffff55'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(40 + i * 158, 110, 90, 240, 45); c.fill(); } c.fillStyle = '#b5654a'; c.fillRect(0, 482, 960, 58); c.fillStyle = '#d98a66'; c.fillRect(0, 482, 960, 8); }); M.val.forEach(v => { c.fillStyle = '#0002'; T.ovaal(v.x, 486, 8 + v.y / 34, 5); T.em(v.s === 'pan' ? '🍳' : v.s === 'goud' ? '🎂' : '🍰', v.x, v.y, v.s === 'goud' ? 42 : 34); if (v.s === 'goud') { c.strokeStyle = '#e09a00'; c.lineWidth = 3; c.beginPath(); c.arc(v.x, v.y, 27, 0, 7); c.stroke(); } }); T.poppen(M); }
  });

  S.push({
    id: 'balk', em: '🪵', naam: 'De draaibalk', soort: 'allen', duel: true, tijd: 50, uitleg: 'Spring op tijd over de balk. Hij gaat steeds sneller en draait soms ineens om.', knoppen: '✕: springen',
    maak(M) { M.hoek = 0; M.v = 1.3; M.om = 5 + M.rnd() * 5; M.kant = M.rnd() < 0.5 ? 1 : -1; M.v *= M.kant; M.hoek = M.kant * 0.4; M.rood = 0; M.sp.forEach((s, i) => { s.hk = PI / 4 + i * (M.n === 2 ? PI : PI / 2) + (M.n === 3 && i === 2 ? 0.01 : 0); s.x = 480 + Math.cos(s.hk) * 190; s.y = 306 + Math.sin(s.hk) * 125; }); },
    stap(M, dt) {
      const snel = 1.3 + M.t * 0.105; if (M.rood > 0) { M.rood -= dt; M.v *= Math.exp(-dt * 5); if (M.rood <= 0) { M.kant = -(M.kant || 1); M.om = M.t + 3.5 + M.rnd() * 5; } } else { M.v += ((M.kant || 1) * snel - M.v) * Math.min(1, dt * 2.5); if (M.t > M.om) M.rood = 0.7; }
      const oud = M.hoek; M.hoek += M.v * dt; leeft(M).forEach(s => { spring(M, s, dt); const raak = Math.floor((M.hoek - s.hk) / PI) !== Math.floor((oud - s.hk) / PI); if (raak && s.h < 13) uit(M, s, '💥'); }); over(M);
    },
    bot(M, s) { const d = M.v > 0 ? ((s.hk - M.hoek) % PI + PI) % PI : ((M.hoek - s.hk) % PI + PI) % PI, tijd = d / Math.max(1.1 + M.t * 0.08, Math.abs(M.v)); if (s.b.doel === undefined || tijd > (s.b.oud || 0) + 0.2) s.b.doel = 0.27 + (M.rnd() - 0.5) * (0.62 - M.slim * 0.3) * Math.min(1.25, 0.45 + M.t / 26); s.b.oud = tijd; return { x: 0, y: 0, a: M.rood <= 0 && tijd < s.b.doel }; },
    waarde: levend,
    teken(M, T, c) {
      bord(T, 'balk', c => { c.fillStyle = '#23455c'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#1a3547'; for (let i = 0; i < 20; i++) c.fillRect(i * 96 - 48, 0, 48, 540); c.fillStyle = '#0005'; c.beginPath(); c.ellipse(480, 330, 300, 200, 0, 0, 7); c.fill(); c.fillStyle = '#8d5a2f'; c.beginPath(); c.ellipse(480, 318, 292, 192, 0, 0, 7); c.fill(); c.fillStyle = '#d9a866'; c.beginPath(); c.ellipse(480, 306, 292, 192, 0, 0, 7); c.fill(); c.strokeStyle = '#c08d4b'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.ellipse(480, 306, 58 * i, 38 * i, 0, 0, 7); c.stroke(); } });
      const x = Math.cos(M.hoek) * 262, y = Math.sin(M.hoek) * 172, voor = l => l.forEach(s => T.pop(s)), l = M.sp.filter(s => !s.af), lijn = (br, k, dy) => { c.strokeStyle = k; c.lineWidth = br; c.lineCap = 'round'; c.beginPath(); c.moveTo(480 - x, 306 - y + dy); c.lineTo(480 + x, 306 + y + dy); c.stroke(); };
      voor(l.filter(s => s.y < 306)); lijn(20, '#0004', 6); lijn(22, '#6d1f2c', -5); lijn(16, M.rood > 0 && Math.floor(M.t * 14) % 2 ? '#fff' : '#e0455a', -10); c.fillStyle = '#ffcf6b'; T.rond(480, 294, 24); voor(l.filter(s => s.y >= 306));
    }
  });

  S.push({
    id: 'kroon', em: '👑', naam: 'Houd de kroon', soort: 'allen', duel: true, tijd: 35, uitleg: 'Wie de kroon het langst draagt, wint. Raak de drager aan en je hebt hem.', knoppen: 'Stick: rennen · ✕: sprintje',
    maak(M) { M.wie = -1; M.vrij = 0; M.kx = 480; M.ky = 300; kring(M, 480, 300, 300, 150); M.sp.forEach(s => { s.pt = 0; }); M.zuil = [[270, 220], [690, 220], [270, 400], [690, 400]]; },
    stap(M, dt) {
      M.vrij = Math.max(0, M.vrij - dt);
      M.sp.forEach(s => { s.rust = Math.max(0, (s.rust || 0) - dt); s.vaart = Math.max(0, (s.vaart || 0) - dt); if (s.in.n && !s.rust && hyp(s.in.x, s.in.y) > 0.2) { s.vaart = 0.28; s.rust = 1.8; M.klank.push('zoef'); } loop(s, (M.wie === s.i ? 172 : 212) + (s.vaart ? 230 : 0), dt, VAK); M.zuil.forEach(([x, y]) => { const dx = s.x - x, dy = s.y - y, d = hyp(dx, dy) || 1; if (d < 46) { s.x = x + dx / d * 46; s.y = y + dy / d * 46; } }); });
      duw(M, 15); const h = M.sp[M.wie]; if (h) { h.pt += dt; M.kx = h.x; M.ky = h.y; }
      if (!M.vrij) { const s = eerst(M, M.sp.filter(s => s.i !== M.wie && hyp(s.x - M.kx, s.y - M.ky) < 36), M.kx, M.ky); if (s) { M.wie = s.i; M.vrij = 0.8; fx(M, s.x, s.y - 40, '✨', 'kroon'); } }
    },
    bot(M, s) {
      if (M.wie !== s.i) { const h = M.sp[M.wie], i = naar(s, M.kx + (h ? h.vx * 0.35 * M.slim : 0), M.ky + (h ? h.vy * 0.35 * M.slim : 0)); i.a = hyp(M.kx - s.x, M.ky - s.y) < 125 && M.rnd() < 0.04 + 0.1 * M.slim; return i; }
      const w = denk(M, s, 0.25, () => { let b = [0, 0], q = -1e9; for (let k = 0; k < 12; k++) { const x = s.x + Math.cos(k * PI / 6) * 110, y = s.y + Math.sin(k * PI / 6) * 110; let p = 0; M.sp.forEach(o => { if (o !== s) p -= 9000 / (hyp(o.x - x, o.y - y) + 20); }); if (x < 90 || x > 870 || y < 130 || y > 470) p -= 90; p -= hyp(x - 480, y - 300) * 0.1 + M.rnd() * 60 * (1 - M.slim); if (p > q) { q = p; b = [Math.cos(k * PI / 6), Math.sin(k * PI / 6)]; } } return b; });
      return { x: w[0], y: w[1], a: M.sp.some(o => o !== s && hyp(o.x - s.x, o.y - s.y) < 75) && M.rnd() < 0.1 };
    },
    waarde: (M, s) => Math.round(s.pt * 10), cijfer: (M, s) => s.pt.toFixed(1).replace('.', ',') + ' s',
    teken(M, T, c) { bord(T, 'kroon', c => { T.tegels(c, '#6a3f7d', '#5f3771', 48); c.strokeStyle = '#e8bb55'; c.lineWidth = 6; c.strokeRect(46, 92, 868, 418); }); M.zuil.forEach(([x, y]) => { c.fillStyle = '#0004'; T.ovaal(x, y + 12, 36, 20); c.fillStyle = '#c9b7da'; T.rond(x, y, 31); c.fillStyle = '#efe5f7'; T.rond(x, y - 7, 27); }); T.poppen(M); const h = M.sp[M.wie]; T.em('👑', M.kx, h ? M.ky - 64 : M.ky + Math.sin(M.t * 4) * 5, h ? 32 : 40); }
  });

  const DIER = [['🐑', 'schapen'], ['🐖', 'varkens'], ['🦆', 'eenden'], ['🐇', 'konijnen']];
  S.push({
    id: 'tel', em: '🐑', naam: 'Tel de dieren', soort: 'allen', duel: true, tijd: 22, uitleg: 'Tel mee! Straks hoor je welk dier je had moeten tellen. Wie het dichtst zit, wint.', knoppen: 'Stick omhoog en omlaag: getal · ✕: vastzetten',
    maak(M) { M.dier = []; M.vraag = Math.floor(M.rnd() * 4); const n = 15 + Math.floor(M.rnd() * 9); for (let i = 0; i < n; i++) M.dier.push({ k: M.rnd() < 0.36 ? M.vraag : Math.floor(M.rnd() * 4), t: 0.4 + M.rnd() * 7.4, y: 150 + M.rnd() * 290, v: 230 + M.rnd() * 150, d: M.rnd() < 0.5 ? 1 : -1 }); M.goed = M.dier.filter(d => d.k === M.vraag).length; M.sp.forEach((s, i) => { s.x = 480 + (i - (M.n - 1) / 2) * 190; s.y = 474; s.pt = 5; s.vast = false; }); },
    stap(M) { if (M.t < 12) return; M.sp.forEach(s => { if (s.vast) return; if (s.in.r === 0) s.pt = Math.min(30, s.pt + 1); if (s.in.r === 2) s.pt = Math.max(0, s.pt - 1); if (s.in.r === 0 || s.in.r === 2) M.klank.push('tik'); if (s.in.n) { s.vast = true; M.klank.push('punt'); } }); if (M.sp.every(s => s.vast) && !M.slot) M.slot = M.t + 2.2; if (!M.slot && M.t > 19.6) M.slot = M.t + 2.2; if (M.slot) { M.sp.forEach(s => { s.vast = true; }); if (M.t >= M.slot) M.klaar = true; } },
    bot(M, s) { if (M.t < 12 || s.vast) return { x: 0, y: 0 }; if (s.b.g === undefined) s.b.g = Math.max(0, M.goed + Math.round((M.rnd() - 0.5) * (5.2 - M.slim * 3.6))); const klik = Math.floor(M.t * 5 + s.i) % 2; return s.b.g === s.pt ? { x: 0, y: 0, a: !!klik && M.t > 13 } : { x: 0, y: klik ? (s.b.g > s.pt ? -1 : 1) : 0 }; },
    waarde: (M, s) => -Math.abs(s.pt - M.goed), cijfer: (M, s) => (M.t < 12 ? '' : s.pt + (s.vast ? ' ✓' : '')),
    teken(M, T, c) {
      bord(T, 'tel', c => { c.fillStyle = '#8fd06a'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#7fc25b'; for (let i = 0; i < 6; i++) c.fillRect(0, 80 + i * 76, 960, 38); }); M.dier.forEach(d => { const x = (d.d > 0 ? -50 : 1010) + d.d * (M.t - d.t) * d.v; if (x > -60 && x < 1020 && M.t > d.t) T.em(DIER[d.k][0], x, d.y - Math.abs(Math.sin(M.t * 9 + d.y)) * 9, 50); });
      if (M.t >= 12) { T.paneel(250, 120, 460, 130); T.tekst(M.slot ? `Het waren er ${M.goed}` : `Hoeveel ${DIER[M.vraag][1]}?`, 480, 180, 38); T.em(DIER[M.vraag][0], 480, 222, 34); M.sp.forEach(s => { c.fillStyle = '#1b1430dd'; T.vlak(s.x - 48, 306, 96, 78, 16); T.tekst(String(s.pt), s.x, 362, 46, s.vast ? '#8df0a4' : '#fff'); }); } T.poppen(M, { af: true });
    }
  });

  S.push({
    id: 'koning', em: '🏰', naam: 'De koning kijkt', soort: 'allen', duel: true, tijd: 45, uitleg: 'Sluip naar de troon, maar sta stil zodra de koning zich omdraait.', knoppen: '✕ ingedrukt houden: sluipen',
    maak(M) { M.kijkt = false; M.wissel = 2.2; M.sp.forEach((s, i) => { s.x = 90; s.y = 190 + i * (M.n > 2 ? 90 : 160); s.kant = 1; }); },
    stap(M, dt) {
      M.wissel -= dt; if (M.wissel <= 0) { M.kijkt = !M.kijkt; M.wissel = M.kijkt ? 0.9 + M.rnd() * 1.1 : 0.9 + M.rnd() * 2.3; M.sinds = M.t; M.klank.push(M.kijkt ? 'alarm' : 'tik'); } M.onrust = !M.kijkt && M.wissel < 0.45;
      M.sp.forEach(s => { if (s.klaar) return; s.straf = Math.max(0, (s.straf || 0) - dt); s.loopt = s.in.a && !s.straf; if (!s.loopt) return; s.x += 105 * dt; if (M.kijkt && M.t - M.sinds > 0.24) { s.x = Math.max(90, s.x - 130); s.straf = 1.1; fx(M, s.x, s.y - 40, '❗', 'fout'); } if (s.x >= 780) { s.klaar = M.t; fx(M, s.x, s.y - 40, '🎉', 'kroon'); } }); if (M.sp.filter(s => !s.klaar).length <= (M.n > 1 ? 1 : 0)) M.klaar = true;
    },
    bot(M, s) { if (M.kijkt) { if (s.b.zag !== M.sinds) { s.b.zag = M.sinds; s.b.r = 0.1 + M.rnd() * (0.34 - M.slim * 0.18); } return { x: 0, y: 0, a: M.t - M.sinds < s.b.r }; } if (M.onrust && s.b.v === undefined) s.b.v = M.rnd() < 0.3 + M.slim * 0.45; if (!M.onrust) s.b.v = undefined; return { x: 0, y: 0, a: !s.b.v }; },
    waarde: (M, s) => (s.klaar ? 10000 - Math.round(s.klaar * 10) : Math.round(s.x)), cijfer: (M, s) => (s.klaar ? '🏁' : Math.round((s.x - 90) / 6.9) + '%'),
    teken(M, T, c) { bord(T, 'koning', c => { T.tegels(c, '#3b4a6b', '#35435f', 60); c.fillStyle = '#a32c3f'; c.fillRect(60, 120, 740, 390); c.fillStyle = '#c23a50'; for (let i = 0; i < 4; i++) c.fillRect(60, 150 + i * 90, 740, 62); c.fillStyle = '#ffcf6b'; c.fillRect(796, 120, 8, 390); }); if (M.kijkt) { c.fillStyle = '#ff3b3b2e'; c.fillRect(0, 84, 960, 456); } c.fillStyle = '#e8bb55'; T.vlak(830, 210, 104, 190, 18); c.fillStyle = '#7a2140'; T.vlak(842, 224, 80, 160, 12); T.em(M.kijkt ? '👁️' : M.onrust ? '❓' : '💤', 882, 178, 42); T.em(M.kijkt ? '🤴' : '🙎‍♂️', 882, 300, 74); T.poppen(M); }
  });

  function verfVak(x, y) { const a = Math.floor((x - 60) / 42), b = Math.floor((y - 104) / 42); return a < 0 || b < 0 || a > 19 || b > 8 ? -1 : b * 20 + a; }
  const verfspel = team => ({
    id: team ? 'verfslag' : 'verf', em: team ? '🎨' : '🖌️', naam: team ? 'Verfslag' : 'Kleur de vloer', soort: team ? 'twee' : 'allen', duel: !team, tijd: 32, knoppen: 'Stick: lopen',
    uitleg: team ? 'Verf met z’n tweeën meer vloer dan de anderen. Een verfpot geeft een grote klodder.' : 'Alles waar je loopt krijgt jouw kleur. Wie heeft straks de meeste vloer? Een verfpot geeft een grote klodder.',
    maak(M) { M.vloer = Array(180).fill(-1); M.pot = []; M.vlg = 4; kring(M, 480, 292, 320, 140); },
    kl: (M, s) => (team ? s.team : s.i),
    stap(M, dt) { M.vlg -= dt; if (M.vlg <= 0 && M.pot.length < 2) { M.vlg = 4 + M.rnd() * 3; M.pot.push({ x: 100 + M.rnd() * 760, y: 130 + M.rnd() * 320 }); } M.sp.forEach(s => { loop(s, 205, dt, [66, 110, 894, 476]); const v = verfVak(s.x, s.y); if (v >= 0) M.vloer[v] = this.kl(M, s); }); duw(M, 16); M.pot = M.pot.filter(p => { const s = M.sp.find(s => hyp(s.x - p.x, s.y - p.y) < 34); if (!s) return true; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const v = verfVak(p.x + x * 42, p.y + y * 42); if (v >= 0) M.vloer[v] = this.kl(M, s); } fx(M, p.x, p.y, '💦', 'punt'); return false; }); },
    bot(M, s) { const w = denk(M, s, 0.5, () => { const p = dichtst(s, M.pot); if (p && hyp(p.x - s.x, p.y - s.y) < 200 + 250 * M.slim) return [p.x, p.y]; let b = null, q = -1e9; for (let k = 0; k < 10 + 24 * M.slim; k++) { const v = Math.floor(M.rnd() * 180), x = 81 + (v % 20) * 42, y = 125 + Math.floor(v / 20) * 42; const z = (M.vloer[v] === this.kl(M, s) ? -400 : M.vloer[v] < 0 ? 0 : 60) - hyp(x - s.x, y - s.y); if (z > q) { q = z; b = [x, y]; } } return b; }); const i = naar(s, w[0], w[1], 12); if (!i.x && !i.y) s.b.t = 0; return i; },
    tel(M, s) { const k = this.kl(M, s); return M.vloer.filter(v => v === k).length; }, waarde(M, s) { return this.tel(M, s); }, cijfer(M, s) { return this.tel(M, s); },
    teken(M, T, c) { bord(T, 'verf', c => { c.fillStyle = '#2a2438'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#efe9dd'; c.fillRect(60, 104, 840, 378); c.strokeStyle = '#d8cfbd'; c.lineWidth = 2; for (let i = 0; i <= 20; i++) { c.beginPath(); c.moveTo(60 + i * 42, 104); c.lineTo(60 + i * 42, 482); c.stroke(); } for (let i = 0; i <= 9; i++) { c.beginPath(); c.moveTo(60, 104 + i * 42); c.lineTo(900, 104 + i * 42); c.stroke(); } }); for (let i = 0; i < 180; i++) if (M.vloer[i] >= 0) { c.fillStyle = team ? T.teamkleur(M.vloer[i]) : T.kleur(M.vloer[i]); c.fillRect(61 + (i % 20) * 42, 105 + Math.floor(i / 20) * 42, 40, 40); } M.pot.forEach(p => T.em('🪣', p.x, p.y + Math.sin(M.t * 5) * 3, 38)); T.poppen(M); }
  });
  S.push(verfspel(false));

  S.push({
    id: 'dans', em: '💃', naam: 'Hofbal', soort: 'allen', duel: true, tijd: 40, uitleg: 'Volg de pasjes van de dansmeester. Wie danst ze het eerst alle twintig?', knoppen: 'Stick of kruis: de pijl die je ziet',
    maak(M) { M.pas = []; for (let i = 0; i < 20; i++) { let p; do p = Math.floor(M.rnd() * 4); while (p === M.pas[i - 1]); M.pas.push(p); } M.sp.forEach((s, i) => { s.x = 120; s.y = 190 + i * (M.n > 2 ? 90 : 160); s.pt = 0; s.stil = 0; }); },
    stap(M, dt) { M.sp.forEach(s => { s.stil = Math.max(0, s.stil - dt); if (s.klaar || s.stil || s.in.r < 0) return; if (s.in.r === M.pas[s.pt]) { s.pt++; s.hup = 0.18; M.klank.push('tik'); if (s.pt >= 20) { s.klaar = M.t; fx(M, 860, s.y, '🎉', 'kroon'); } } else { s.stil = 0.7; fx(M, s.x + 90, s.y - 20, '❌', 'fout'); } }); M.sp.forEach(s => { s.hup = Math.max(0, (s.hup || 0) - dt); s.h = s.hup ? Math.sin(s.hup / 0.18 * PI) * 14 : 0; }); if (M.sp.filter(s => !s.klaar).length <= 1) M.klaar = true; },
    bot(M, s) { if (s.b.pt !== s.pt || s.b.st !== !!s.stil) { s.b.pt = s.pt; s.b.st = !!s.stil; s.b.op = M.t + 0.42 + M.rnd() * 0.45 - M.slim * 0.3 + s.stil; s.b.d = M.rnd() < 0.06 * (1.3 - M.slim) ? Math.floor(M.rnd() * 4) : M.pas[s.pt] || 0; } if (M.t < s.b.op || M.t > s.b.op + 0.12) { if (M.t > s.b.op + 0.2) s.b.pt = -1; return { x: 0, y: 0 }; } const d = DIR[s.b.d]; return { x: d[0], y: d[1] }; },
    waarde: (M, s) => (s.klaar ? 1e5 - Math.round(s.klaar * 100) : s.pt), cijfer: (M, s) => (s.klaar ? '🏁' : s.pt + '/20'),
    teken(M, T, c) { bord(T, 'dans', c => { T.tegels(c, '#4a2350', '#522859', 60); c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(480, 60); c.lineTo(80, 540); c.lineTo(880, 540); c.fill(); }); M.sp.forEach(s => { c.fillStyle = s.stil ? '#8c2f3acc' : '#1b1430cc'; T.vlak(180, s.y - 36, 700, 68, 18); for (let k = 0; k < 7; k++) { const p = M.pas[s.pt + k]; if (p === undefined) { if (s.pt + k === 20) T.em('🏁', 232 + k * 94, s.y, 40); continue; } T.pijl(232 + k * 94, s.y - 2, p, k ? 21 : 29, k ? '#b9a8cf' : '#ffd23f'); } }); T.poppen(M); }
  });

  S.push({
    id: 'kogels', em: '💣', naam: 'Kanonnenplein', soort: 'allen', duel: true, tijd: 50, uitleg: 'Ontwijk de kanonskogels. Een rood vlak betekent: daar komt er een.', knoppen: 'Stick: lopen · ✕: springen',
    maak(M) { M.kogel = []; M.vlg = 1; kring(M, 480, 300, 150, 90); },
    stap(M, dt) {
      M.vlg -= dt; if (M.vlg <= 0) { M.vlg = Math.max(0.17, 0.95 - M.t * 0.028); const dwars = M.rnd() < 0.4, k = M.rnd() < 0.5 ? 1 : -1, v = 280 + M.t * 9; M.kogel.push(dwars ? { x: 90 + M.rnd() * 780, y: k > 0 ? 70 : 530, vx: 0, vy: k * v, w: 0.75 } : { x: k > 0 ? 20 : 940, y: 130 + M.rnd() * 340, vx: k * v, vy: 0, w: 0.75 }); }
      leeft(M).forEach(s => { loop(s, 205, dt, VAK); spring(M, s, dt); }); duw(M, 15); M.kogel = M.kogel.filter(b => { if (b.w > 0) { b.w -= dt; if (b.w <= 0) M.klank.push('knal'); return true; } b.x += b.vx * dt; b.y += b.vy * dt; leeft(M).forEach(s => { if (s.h < 22 && hyp(s.x - b.x, s.y - 6 - b.y) < 31) uit(M, s); }); return b.x > -40 && b.x < 1000 && b.y > 40 && b.y < 580; }); over(M);
    },
    bot(M, s) {
      const l = M.kogel.filter(b => (b.vx ? Math.abs(b.y - s.y) < 90 && (s.x - b.x) * b.vx > -3000 : Math.abs(b.x - s.x) < 90 && (s.y - b.y) * b.vy > -3000)), raak = (x, y) => l.reduce((q, b) => q + Math.max(0, 48 - (b.vx ? Math.abs(b.y - y + 6) : Math.abs(b.x - x))), 0);
      const w = denk(M, s, 0.26, () => { if (!l.length) return hyp(s.x - 480, s.y - 300) > 120 ? naar(s, 480, 300) : { x: 0, y: 0 }; let b = { x: 0, y: 0 }, q = raak(s.x, s.y); for (let k = 0; k < 8; k++) { const x = Math.cos(k * PI / 4), y = Math.sin(k * PI / 4), z = raak(klem(s.x + x * 60, VAK[0], VAK[2]), klem(s.y + y * 60, VAK[1], VAK[3])) + 1 + M.rnd() * 14 * (1 - M.slim); if (z < q) { q = z; b = { x, y }; } } return b; });
      const dicht = l.some(b => b.w <= 0 && hyp(b.x + b.vx * 0.2 - s.x, b.y + b.vy * 0.2 - s.y) < 40); return { x: w.x, y: w.y, a: dicht && M.rnd() < 0.02 + 0.16 * M.slim };
    },
    waarde: levend,
    teken(M, T, c) { bord(T, 'kogels', c => { T.tegels(c, '#c4ab83', '#b99f76', 52); c.strokeStyle = '#7d6647'; c.lineWidth = 10; c.strokeRect(45, 90, 870, 422); }); M.kogel.forEach(b => { if (b.w > 0) { c.fillStyle = Math.floor(M.t * 12) % 2 ? '#e0302855' : '#e030282e'; if (b.vx) c.fillRect(45, b.y - 20, 870, 40); else c.fillRect(b.x - 20, 90, 40, 422); } }); T.poppen(M); M.kogel.forEach(b => { if (b.w <= 0) { c.fillStyle = '#0004'; T.ovaal(b.x, b.y + 18, 20, 9); c.fillStyle = '#211d2b'; T.rond(b.x, b.y, 20); c.fillStyle = '#77708a'; T.rond(b.x - 6, b.y - 7, 5); } }); }
  });

  S.push({
    id: 'hand', em: '⚡', naam: 'Snelste hand', soort: 'allen', duel: true, tijd: 60, uitleg: 'Druk zodra de kroon verschijnt. Trap niet in iets anders: dan zit je die ronde vast. Vijf rondes.', knoppen: '✕: pakken',
    maak(M) { M.r = 0; M.sp.forEach((s, i) => { s.x = 480 + (i - (M.n - 1) / 2) * 190; s.y = 468; s.pt = 0; }); this.ronde(M); },
    ronde(M) { M.r++; M.nep = []; let t = M.t + 1.3; for (let k = Math.floor(M.rnd() * 3); k > 0; k--) { t += 0.4 + M.rnd() * 1.1; M.nep.push([t, ['🥐', '🧦', '🐔', '🌞', '🧀'][Math.floor(M.rnd() * 5)]]); t += 0.8; } M.op = t + 0.5 + M.rnd() * 2; M.wint = -1; M.weg = 0; M.sp.forEach(s => { s.vast = false; s.b = {}; }); },
    ziet(M) { if (M.t >= M.op) return '👑'; const n = M.nep.find(n => M.t >= n[0] && M.t < n[0] + 0.8); return n ? n[1] : ''; },
    stap(M) { if (M.weg) { if (M.t > M.weg) { if (M.r >= 5) M.klaar = true; else this.ronde(M); } return; } const l = M.sp.filter(s => s.in.n && !s.vast); if (M.t >= M.op) { if (l.length) { const s = l[Math.floor(M.rnd() * l.length)]; s.pt++; M.wint = s.i; M.weg = M.t + 1.4; fx(M, s.x, s.y - 90, '👑', 'kroon'); } else if (M.sp.every(s => s.vast) || M.t > M.op + 3) M.weg = M.t + 1; } else l.forEach(s => { s.vast = true; fx(M, s.x, s.y - 90, '🙈', 'fout'); }); },
    bot(M, s) { if (s.b.r === undefined) { s.b.r = 0.27 + (1 - M.slim) * 0.22 + M.rnd() * 0.22; s.b.dom = M.nep.length && M.rnd() < 0.2 * (1.2 - M.slim) ? M.nep[0][0] + 0.3 : 0; } return { x: 0, y: 0, a: (s.b.dom && M.t > s.b.dom && M.t < s.b.dom + 0.1) || M.t > M.op + s.b.r }; },
    waarde: (M, s) => s.pt, cijfer: (M, s) => s.pt,
    teken(M, T, c) { bord(T, 'hand', c => { const g = c.createRadialGradient(480, 260, 30, 480, 260, 520); g.addColorStop(0, '#2f7d8c'); g.addColorStop(1, '#0f2b3d'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); c.fillStyle = '#0003'; c.beginPath(); c.ellipse(480, 350, 150, 34, 0, 0, 7); c.fill(); }); T.paneel(355, 130, 250, 210); const z = this.ziet(M); if (z) T.em(z, 480, 236, 120); else T.tekst('Wacht…', 480, 250, 40, '#ffffff99'); T.tekst(`Ronde ${Math.min(5, M.r)} van 5`, 480, 372, 22, '#cfe8ee'); M.sp.forEach(s => { s.dof = s.vast; }); T.poppen(M); }
  });

  S.push({
    id: 'klok', em: '⏱️', naam: 'Op de seconde', soort: 'allen', duel: true, tijd: 60, uitleg: 'Stop de klok zo dicht mogelijk bij het doel. Na een paar tellen zie je hem niet meer. Drie keer.', knoppen: '✕: stoppen',
    maak(M) { M.r = 0; M.sp.forEach((s, i) => { s.x = 480 + (i - (M.n - 1) / 2) * 190; s.y = 474; s.pt = 0; }); this.ronde(M); },
    ronde(M) { M.r++; M.doel = 4 + Math.floor(M.rnd() * 5); M.van = M.t + 1.6; M.weg = 0; M.sp.forEach(s => { s.stop = 0; s.b = {}; }); },
    stap(M) { if (M.weg) { if (M.t > M.weg) { if (M.r >= 3) M.klaar = true; else this.ronde(M); } return; } const k = M.t - M.van; M.sp.forEach(s => { if (k > 0.3 && s.in.n && !s.stop) { s.stop = k; M.klank.push('tik'); } }); if (k > M.doel + 3) M.sp.forEach(s => { if (!s.stop) s.stop = k; }); if (M.sp.every(s => s.stop)) { M.weg = M.t + 3; M.sp.forEach(s => { s.pt += Math.abs(s.stop - M.doel); }); M.klank.push('punt'); } },
    bot(M, s) { if (s.b.op === undefined) s.b.op = M.doel + (M.rnd() + M.rnd() - 1) * (1.5 - M.slim); return { x: 0, y: 0, a: M.t - M.van > s.b.op }; },
    waarde: (M, s) => -Math.round(s.pt * 100), cijfer: (M, s) => (M.r > 1 || M.weg ? s.pt.toFixed(2).replace('.', ',') + ' ernaast' : ''),
    teken(M, T, c) { bord(T, 'klok', c => { T.tegels(c, '#28465a', '#2c4c61', 60); }); const k = M.t - M.van; T.paneel(300, 110, 360, 190); T.tekst(`Stop op ${M.doel},00`, 480, 158, 30, '#ffd23f'); T.tekst(k < 0 ? 'Klaar?' : M.weg ? 'Zo dichtbij' : k < 2.4 ? k.toFixed(1).replace('.', ',') : '? ? ?', 480, 244, 62); T.tekst(`Klok ${M.r} van 3`, 480, 284, 18, '#cfd9ee'); T.poppen(M); M.sp.forEach(s => { if (s.stop) { c.fillStyle = '#1b1430dd'; T.vlak(s.x - 56, 346, 112, 48, 14); T.tekst(M.weg ? s.stop.toFixed(2).replace('.', ',') : '✓', s.x, 380, 30, '#8df0a4'); } }); }
  });

  function doolhof(r) {
    const B = 15, H = 7, m = Array.from({ length: B * H }, () => [0, 0, 0, 0]), had = new Set([H >> 1 ? 3 * B : 0]), st = [3 * B];
    while (st.length) { const p = st[st.length - 1], x = p % B, y = Math.floor(p / B), l = DIR.map(([a, b], d) => [x + a, y + b, d]).filter(([a, b]) => a >= 0 && b >= 0 && a < B && b < H && !had.has(b * B + a)); if (!l.length) { st.pop(); continue; } const [a, b, d] = l[Math.floor(r() * l.length)], q = b * B + a; m[p][d] = 1; m[q][(d + 2) % 4] = 1; had.add(q); st.push(q); }
    for (let k = 0; k < 6; k++) { const x = 1 + Math.floor(r() * (B - 2)), y = 1 + Math.floor(r() * (H - 2)), d = Math.floor(r() * 4), q = (y + DIR[d][1]) * B + x + DIR[d][0]; m[y * B + x][d] = 1; m[q][(d + 2) % 4] = 1; }
    const uitg = Math.floor(r() * H) * B + B - 1, af = Array(B * H).fill(99); af[uitg] = 0; const rij = [uitg]; while (rij.length) { const p = rij.shift(); for (let d = 0; d < 4; d++) { if (!m[p][d]) continue; const q = p + DIR[d][0] + DIR[d][1] * B; if (af[q] === 99) { af[q] = af[p] + 1; rij.push(q); } } }
    return { m, uitg, af };
  }
  S.push({
    id: 'doolhof', em: '🌿', naam: 'Het heggendoolhof', soort: 'allen', duel: true, tijd: 60, uitleg: 'Vind de uitgang met de vlag. Wie is er het eerst?', knoppen: 'Stick: lopen',
    maak(M) { M.d = doolhof(M.rnd); M.sp.forEach((s, i) => { s.x = 60; s.y = 300 + (i - (M.n - 1) / 2) * 7; }); },
    cel: s => klem(Math.floor((s.y - 96) / 60), 0, 6) * 15 + klem(Math.floor((s.x - 30) / 60), 0, 14),
    stap(M, dt) {
      M.sp.forEach(s => { if (s.klaar) return; const p = this.cel(s), cx = 30 + (p % 15) * 60, cy = 96 + Math.floor(p / 15) * 60, w = M.d.m[p], r = 14; loop(s, 165, dt);
        if (s.x < cx + r && !w[3]) s.x = cx + r; if (s.x > cx + 60 - r && !w[1]) s.x = cx + 60 - r; if (s.y < cy + r && !w[0]) s.y = cy + r; if (s.y > cy + 60 - r && !w[2]) s.y = cy + 60 - r;
        const zx = s.x < cx + r || s.x > cx + 60 - r, zy = s.y < cy + r || s.y > cy + 60 - r; if (zx && zy) { if (Math.abs(s.in.x) > Math.abs(s.in.y)) s.y = klem(s.y, cy + r, cy + 60 - r); else s.x = klem(s.x, cx + r, cx + 60 - r); }
        s.nu = this.cel(s); if (s.nu === M.d.uitg) { s.klaar = M.t; fx(M, s.x, s.y - 20, '🎉', 'kroon'); } }); if (M.sp.filter(s => !s.klaar).length <= 1) M.klaar = true;
    },
    bot(M, s) { const p = this.cel(s); if (s.b.p !== p || s.b.d === undefined) { const l = [0, 1, 2, 3].filter(d => M.d.m[p][d]), q = d => p + DIR[d][0] + DIR[d][1] * 15, goed = l.reduce((a, b) => (M.d.af[q(b)] < M.d.af[q(a)] ? b : a)), los = l.filter(d => q(d) !== s.b.p); s.b.p = p; s.b.d = M.rnd() < 0.62 + 0.3 * M.slim || !los.length ? goed : los[Math.floor(M.rnd() * los.length)]; } const d = DIR[s.b.d], cx = 60 + (p % 15) * 60, cy = 126 + Math.floor(p / 15) * 60; return d[0] ? { x: d[0] * 0.92, y: klem((cy - s.y) / 12, -1, 1) } : { x: klem((cx - s.x) / 12, -1, 1), y: d[1] * 0.92 }; },
    waarde(M, s) { return s.klaar ? 10000 - Math.round(s.klaar * 100) : -M.d.af[this.cel(s)]; }, cijfer: (M, s) => (s.klaar ? '🏁' : ''),
    teken(M, T, c) { bord(T, 'doolhof' + M.zaad, c => { c.fillStyle = '#1e4a2c'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#d9c795'; c.fillRect(30, 96, 900, 420); const lijn = (k, br, dy) => { c.strokeStyle = k; c.lineWidth = br; c.lineCap = 'round'; c.beginPath(); M.d.m.forEach((w, p) => { const x = 30 + (p % 15) * 60, y = 96 + Math.floor(p / 15) * 60 + dy; if (!w[0]) { c.moveTo(x, y); c.lineTo(x + 60, y); } if (!w[3]) { c.moveTo(x, y); c.lineTo(x, y + 60); } if (!w[1]) { c.moveTo(x + 60, y); c.lineTo(x + 60, y + 60); } if (!w[2]) { c.moveTo(x, y + 60); c.lineTo(x + 60, y + 60); } }); c.stroke(); }; lijn('#8d7c50', 13, 5); lijn('#2c6b3d', 13, 0); lijn('#49965a', 6, -2); }); T.em('🚩', 60 + (M.d.uitg % 15) * 60, 122 + Math.floor(M.d.uitg / 15) * 60 + Math.sin(M.t * 4) * 3, 38); T.poppen(M, { maat: 0.62 }); }
  });

  // ================================================================ twee tegen twee
  S.push({
    id: 'hockey', em: '🏒', naam: 'Kasteelhockey', soort: 'twee', tijd: 50, uitleg: 'Twee tegen twee. Schuif de schijf in het doel van de anderen. Wie het eerst drie heeft, wint.', knoppen: 'Stick: schaatsen · ✕: harde slag',
    maak(M) { M.stand = [0, 0]; this.uitgooi(M); }, uitgooi(M) { M.p = { x: 480, y: 300, vx: 0, vy: (M.rnd() - 0.5) * 60 }; const tel = [0, 0]; M.sp.forEach(s => { const k = tel[s.team]++; s.x = s.team ? (k ? 820 : 640) : (k ? 140 : 320); s.y = k ? 300 : 260; s.vx = s.vy = 0; s.rol = k; s.kant = s.team ? -1 : 1; }); M.rust = 0.7; },
    stap(M, dt) {
      if (M.rust > 0) { M.rust -= dt; return; } const p = M.p; M.sp.forEach(s => { s.rustA = Math.max(0, (s.rustA || 0) - dt); s.slag = Math.max(0, (s.slag || 0) - dt); if (s.in.n && !s.rustA) { s.slag = 0.3; s.rustA = 0.8; M.klank.push('zoef'); } loop(s, 215 + (s.slag ? 130 : 0), dt, [74, 118, 886, 484]); }); duw(M, 19);
      const r = Math.exp(-dt * 0.55); p.vx *= r; p.vy *= r; const v = hyp(p.vx, p.vy); if (v > 620) { p.vx *= 620 / v; p.vy *= 620 / v; } p.x += p.vx * dt; p.y += p.vy * dt;
      M.sp.forEach(s => { const dx = p.x - s.x, dy = p.y - s.y, d = hyp(dx, dy) || 1; if (d < 38) { p.x = s.x + dx / d * 38; p.y = s.y + dy / d * 38; const nx = dx / d, ny = dy / d, rel = (p.vx - s.vx) * nx + (p.vy - s.vy) * ny; if (rel < 0) { p.vx -= nx * rel * 1.6; p.vy -= ny * rel * 1.6; } if (s.slag) { p.vx += nx * 330; p.vy += ny * 330; s.slag = 0; M.klank.push('bots'); } } });
      if (p.y < 116 || p.y > 486) { p.y = klem(p.y, 116, 486); p.vy *= -0.9; M.klank.push('tik'); } if (p.x < 68 || p.x > 892) { if (p.y > 220 && p.y < 380) { const t = p.x < 68 ? 1 : 0; M.stand[t]++; fx(M, klem(p.x, 100, 860), p.y, '🚨', 'kroon'); if (M.stand[t] >= 3) M.klaar = true; else this.uitgooi(M); return; } p.x = klem(p.x, 68, 892); p.vx *= -0.9; }
    },
    bot(M, s) { const p = M.p, k = s.team ? -1 : 1, eigen = s.team ? 880 : 80; if (s.rol && (p.x - 480) * k > 40) return naar(s, eigen + k * 90, klem(p.y, 230, 370), 14); const f = 0.18 * M.slim, px = p.x + p.vx * f, py = p.y + p.vy * f, achter = (s.x - px) * k < -14; if (!achter) { const om = Math.abs(s.y - py) < 44 ? (s.y < py ? -52 : 52) : 0; return naar(s, px - k * 62, py + om, 8); } const gy = 300 + (M.rnd() - 0.5) * 120 * (1 - M.slim), i = naar(s, px - k * 8, py - (gy - py) * 0.07, 3); i.a = hyp(px - s.x, py - s.y) < 58 && M.rnd() < 0.03 + 0.1 * M.slim; return i; },
    waarde: (M, s) => M.stand[s.team], cijfer: (M, s) => M.stand[s.team],
    teken(M, T, c) { bord(T, 'hockey', c => { c.fillStyle = '#2a3550'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#e8f5fb'; c.beginPath(); c.roundRect(52, 100, 856, 402, 46); c.fill(); c.strokeStyle = '#d2495f'; c.lineWidth = 5; c.beginPath(); c.moveTo(480, 100); c.lineTo(480, 502); c.moveTo(552, 300); c.arc(480, 300, 72, 0, 7); c.stroke(); c.strokeStyle = '#8a5a33'; c.lineWidth = 8; c.beginPath(); c.roundRect(52, 100, 856, 402, 46); c.stroke(); }); [0, 1].forEach(t => { c.fillStyle = T.teamkleur(t); c.fillRect(t ? 900 : 30, 220, 30, 160); }); c.fillStyle = '#0003'; T.ovaal(M.p.x, M.p.y + 7, 19, 11); c.fillStyle = '#1d1a26'; T.ovaal(M.p.x, M.p.y, 19, 13); c.fillStyle = '#4b465c'; T.ovaal(M.p.x, M.p.y - 4, 17, 10); T.poppen(M); T.tekst(`${M.stand[0]} – ${M.stand[1]}`, 480, 146, 34, '#2a3550', true); }
  });

  S.push({
    id: 'touw', em: '🪢', naam: 'Touwtrekken', soort: 'twee', tijd: 40, uitleg: 'Trek op het goede moment: druk als je wijzer in het groene vak staat. Mis je, dan glijdt je team weg.', knoppen: '✕: trekken',
    maak(M) { M.touw = 0; const tel = [0, 0]; M.sp.forEach(s => { const k = tel[s.team]++; s.plek = s.team ? 1 : -1; s.x0 = 480 + s.plek * (150 + k * 110); s.x = s.x0; s.y = 330; s.kant = -s.plek; s.f = M.rnd() * 6; s.v = 3; s.rustA = 0; s.pt = 0; }); },
    stap(M, dt) { M.sp.forEach(s => { s.f += s.v * dt; s.w = Math.sin(s.f); s.rustA = Math.max(0, s.rustA - dt); s.hup = Math.max(0, (s.hup || 0) - dt); if (s.in.n && !s.rustA) { if (Math.abs(s.w) < 0.27) { M.touw += s.plek * 15; s.pt++; s.v = Math.min(5.6, s.v + 0.22); s.rustA = 0.2; s.hup = 0.25; M.klank.push('punt'); } else { M.touw -= s.plek * 9; s.rustA = 0.7; fx(M, s.x, s.y - 70, '💦', 'fout'); } } s.x = s.x0 + M.touw + (s.hup ? s.plek * 8 : 0); }); if (Math.abs(M.touw) > 150) M.klaar = true; },
    bot(M, s) { if (s.b.m === undefined || s.b.n !== s.pt + s.rustA) { s.b.n = s.pt + s.rustA; s.b.m = (M.rnd() - 0.5) * (1.12 - M.slim * 0.62); } if (s.b.wacht === undefined) s.b.wacht = 0; s.b.wacht -= 1 / 60; const a = !s.rustA && s.b.wacht < 0 && Math.abs(s.w - s.b.m) < 0.1; if (a) s.b.wacht = 0.25 + M.rnd() * (0.9 - 0.6 * M.slim); return { x: 0, y: 0, a }; },
    waarde: (M, s) => Math.round(M.touw * s.plek), cijfer: (M, s) => s.pt,
    teken(M, T, c) { bord(T, 'touw', c => { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#8fcdf0'); g.addColorStop(0.62, '#d9f0f5'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); c.fillStyle = '#7ab85a'; c.fillRect(0, 336, 960, 204); c.fillStyle = '#7a4f2d'; c.beginPath(); c.ellipse(480, 366, 72, 20, 0, 0, 7); c.fill(); }); c.strokeStyle = '#c79a5b'; c.lineWidth = 9; c.beginPath(); c.moveTo(150 + M.touw, 312); c.lineTo(810 + M.touw, 312); c.stroke(); c.fillStyle = '#d6304a'; c.fillRect(474 + M.touw, 298, 12, 46); T.poppen(M); M.sp.forEach((s, i) => { const x = 480 + (i - 1.5) * 216, y = 440; c.fillStyle = '#1b1430dd'; T.vlak(x - 98, y - 24, 196, 62, 16); c.fillStyle = T.kleur(s.i); T.vlak(x - 84, y - 14, 168, 6, 3); c.fillStyle = '#4b4263'; T.vlak(x - 84, y + 2, 168, 20, 10); c.fillStyle = '#4fd070'; T.vlak(x - 23, y + 2, 46, 20, 6); c.fillStyle = s.rustA ? '#ff7a6b' : '#fff'; T.vlak(x + s.w * 80 - 4, y - 4, 8, 32, 4); }); }
  });
  S.push(verfspel(true));

  // ================================================================ een tegen drie
  S.push({
    id: 'reus', em: '🦶', naam: 'De reus stampt', soort: 'een', tijd: 30, uitleg: 'Eén speler is de reus en stampt. De andere drie moeten dertig tellen heel blijven.', knoppen: 'Stick: bewegen · ✕: reus stampt, de rest springt niet maar sprint',
    maak(M) { M.voet = { x: 480, y: 300, z: 0, w: 0 }; const l = M.sp.filter(s => s.team); l.forEach((s, i) => { s.x = 480 + Math.cos(i * 2.1) * 200; s.y = 300 + Math.sin(i * 2.1) * 120; }); M.reus = M.sp.find(s => !s.team); M.reus.verborgen = true; },
    stap(M, dt) {
      const v = M.voet, g = M.reus; if (v.w > 0) { v.w -= dt; if (v.w <= 0.75 && !v.raak) { v.raak = true; M.klank.push('knal'); M.sp.forEach(s => { if (s.team && !s.af && hyp(s.x - v.x, (s.y - v.y) * 1.25) < 74) uit(M, s, '🥞'); }); } if (v.w <= 0) v.raak = false; } else { v.x = klem(v.x + g.in.x * 292 * dt, 90, 870); v.y = klem(v.y + g.in.y * 292 * dt, 130, 470); if (g.in.n) { v.w = 1.2; v.raak = false; } }
      M.sp.forEach(s => { if (!s.team || s.af) return; s.rustA = Math.max(0, (s.rustA || 0) - dt); s.vaart = Math.max(0, (s.vaart || 0) - dt); if (s.in.n && !s.rustA) { s.vaart = 0.22; s.rustA = 2; M.klank.push('zoef'); } loop(s, 188 + (s.vaart ? 210 : 0), dt, VAK); }); duw({ sp: M.sp.filter(s => s.team) }, 15); if (M.sp.every(s => !s.team || s.af)) M.klaar = true;
    },
    bot(M, s) {
      const v = M.voet; if (!s.team) { const o = dichtst(v, M.sp.filter(x => x.team && !x.af)); if (!o) return { x: 0, y: 0 }; const x = o.x + o.vx * (0.15 + 0.35 * M.slim), y = o.y + o.vy * (0.15 + 0.35 * M.slim), i = naar(v, x, y, 14); i.a = hyp(x - v.x, y - v.y) < 40 && M.rnd() < 0.05 + 0.1 * M.slim; return i; }
      const d = hyp(s.x - v.x, s.y - v.y) || 1; if (d < 175) { const w = denk(M, s, 0.18 / (1.5 - M.slim), () => { let b = [0, 0], q = -1e9; for (let k = 0; k < 8; k++) { const x = Math.cos(k * PI / 4), y = Math.sin(k * PI / 4), z = hyp(klem(s.x + x * 90, VAK[0], VAK[2]) - v.x, klem(s.y + y * 90, VAK[1], VAK[3]) - v.y) + M.rnd() * (50 - 5 * M.slim); if (z > q) { q = z; b = [x, y]; } } return b; }); return { x: w[0], y: w[1], a: v.w > 0.8 && d < 95 && M.rnd() < 0.06 * M.slim }; } const w = denk(M, s, 0.3, () => [M.rnd() * 2 - 1, M.rnd() * 2 - 1]); return { x: w[0] * 0.5, y: w[1] * 0.5 };
    },
    waarde: (M, s) => { const op = M.sp.every(x => !x.team || x.af); return (s.team ? !op : op) ? 1 : 0; }, cijfer: (M, s) => (s.team ? (s.af ? '🥞' : '🏃') : '🦶'),
    teken(M, T, c) { bord(T, 'reus', c => { c.fillStyle = '#8dbb62'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#7dab54'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 173) % 960, 90 + (i * 97) % 440, 9 + i % 9, 0, 7); c.fill(); } c.strokeStyle = '#e9e2cf'; c.lineWidth = 8; c.strokeRect(45, 92, 870, 422); }); const v = M.voet, op = v.w > 0.75 ? (v.w - 0.75) / 0.45 : v.w > 0 ? 0 : 1, onder = v.w > 0 && v.w <= 0.75; c.fillStyle = v.w > 0.75 ? '#7a101066' : '#00000040'; T.ovaal(v.x, v.y, 78, 62); c.strokeStyle = T.kleur(M.reus.i); c.lineWidth = 4; c.beginPath(); c.ellipse(v.x, v.y, 78, 62, 0, 0, 7); c.stroke(); const schoen = () => { const y = v.y - op * 92 - (v.w ? 0 : Math.sin(M.t * 3) * 6); c.globalAlpha = op > 0.6 ? 0.72 : 1; c.fillStyle = '#4b2f6b'; T.vlak(v.x - 34, y - 230, 68, 210, 20); c.fillStyle = '#7a4a24'; T.vlak(v.x - 64, y - 46, 128, 62, 28); c.fillStyle = '#4d2c12'; T.vlak(v.x - 66, y + 4, 132, 16, 8); c.fillStyle = '#ffcf6b'; T.vlak(v.x - 16, y - 34, 32, 24, 5); c.globalAlpha = 1; }; if (onder) { T.poppen(M); schoen(); } else { T.poppen(M); schoen(); } }
  });

  S.push({
    id: 'schat', em: '💰', naam: 'De schatkamer', soort: 'een', tijd: 40, uitleg: 'Drie dieven halen samen zeven zakken goud uit het midden naar de groene rand. De wachter tikt ze: dan is je zak weg en begin je opnieuw.', knoppen: 'Stick: rennen · ✕: sprintje',
    maak(M) { M.buit = 0; M.w = M.sp.find(s => !s.team); M.w.x = 480; M.w.y = 230; M.sp.filter(s => s.team).forEach((s, i) => { s.x0 = [90, 870, 480][i]; s.y0 = [440, 440, 484][i]; s.x = s.x0; s.y = s.y0; }); },
    stap(M, dt) {
      M.sp.forEach(s => { s.rustA = Math.max(0, (s.rustA || 0) - dt); s.vaart = Math.max(0, (s.vaart || 0) - dt); s.stil = Math.max(0, (s.stil || 0) - dt); if (s.stil) return; if (s.in.n && !s.rustA) { s.vaart = 0.24; s.rustA = s.team ? 2 : 2.6; M.klank.push('zoef'); } loop(s, (s.team ? (s.zak ? 140 : 203) : 231) + (s.vaart ? 200 : 0), dt, [66, 112, 894, 488]);
        if (s.team && !s.zak && hyp(s.x - 480, s.y - 300) < 56) { s.zak = true; M.klank.push('punt'); } if (s.zak && (s.x < 100 || s.x > 860)) { s.zak = false; M.buit++; fx(M, s.x, s.y - 30, '💰', 'kroon'); } });
      M.sp.forEach(s => { if (s.team && !s.stil && s.x > 104 && s.x < 856 && hyp(s.x - M.w.x, s.y - M.w.y) < 35) { s.zak = false; fx(M, s.x, s.y - 20, '🔒', 'fout'); s.x = s.x0; s.y = s.y0; s.vx = s.vy = 0; s.stil = 1.2; } }); if (M.buit >= 7) M.klaar = true;
    },
    bot(M, s) {
      if (!s.team) { const o = M.sp.filter(x => x.team && !x.stil && x.x > 125 && x.x < 835).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - (a.zak ? 160 : 0) - hyp(b.x - s.x, b.y - s.y) + (b.zak ? 160 : 0))[0]; const i = o ? naar(s, o.x + o.vx * (0.1 + 0.35 * M.slim), o.y + o.vy * (0.1 + 0.35 * M.slim)) : naar(s, 480, 235, 20); i.a = !!o && hyp(o.x - s.x, o.y - s.y) < 95 && M.rnd() < 0.04 + 0.06 * M.slim; return i; }
      const g = M.w, d = hyp(s.x - g.x, s.y - g.y) || 1, doel = s.zak ? [s.x < 480 ? 70 : 890, s.y] : [480, 300], i = naar(s, doel[0], doel[1]); if (d < 150) { const k = (150 - d) / 80 * (1.05 + M.slim * 0.05); i.x += (s.x - g.x) / d * k; i.y += (s.y - g.y) / d * k; } i.a = d < 80 && M.rnd() < 0.07 + 0.03 * M.slim; return i;
    },
    waarde: (M, s) => ((s.team ? M.buit >= 7 : M.buit < 7) ? 1 : 0), cijfer: (M, s) => (s.team ? M.buit + '/7' : '🔦'),
    teken(M, T, c) { bord(T, 'schat', c => { T.tegels(c, '#4d4a68', '#46435f', 48); c.fillStyle = '#3f8a5f'; c.fillRect(46, 94, 54, 416); c.fillRect(860, 94, 54, 416); c.strokeStyle = '#2a2740'; c.lineWidth = 10; c.strokeRect(45, 90, 870, 424); c.fillStyle = '#e8bb55'; c.beginPath(); c.ellipse(480, 300, 60, 46, 0, 0, 7); c.fill(); }); [[-22, 8], [20, 10], [0, -12]].forEach(([x, y]) => T.em('💰', 480 + x, 300 + y, 38)); c.fillStyle = '#ffe08a26'; T.rond(M.w.x, M.w.y - 10, 62); T.poppen(M); M.sp.forEach(s => { if (s.zak) T.em('💰', s.x, s.y - 62, 28); }); T.em('🔦', M.w.x + (M.w.kant || 1) * 24, M.w.y - 14, 26); }
  });
  S.find(m => m.id === 'reus').knoppen = 'Reus: stick en ✕ om te stampen · De rest: stick en ✕ voor een sprintje';

  // ================================================================ maken en stappen
  const op = id => S.find(m => m.id === id), LEEG = { x: 0, y: 0, a: false };
  function maak(id, o) {
    const rnd = o.rnd || Math.random, m = op(id), M = { id, n: o.mens.length, t: 0, tijd: m.tijd, rnd, klaar: false, slim: o.slim === undefined ? 0.6 : o.slim, fx: [], klank: [], zaad: Math.floor(rnd() * 1e9), teams: o.teams || null };
    M.sp = o.mens.map((mens, i) => ({ i, mens, team: o.teams ? o.teams[i] : i, x: 0, y: 0, vx: 0, vy: 0, h: 0, sprong: 0, kant: i % 2 ? -1 : 1, af: false, afT: 0, b: {}, in: Object.assign({ n: false, r: -1 }, LEEG) })); m.maak(M); return M;
  }
  /** Eén stap; inv[i] = { x, y, a } van een mens. Computers kiezen zelf. */
  function stap(M, dt, inv) {
    if (M.klaar) return; const m = op(M.id); M.t += dt;
    M.sp.forEach(s => { const i = (s.mens ? inv[s.i] : s.af ? LEEG : m.bot(M, s)) || LEEG, x = i.x || 0, y = i.y || 0, r = Math.max(Math.abs(x), Math.abs(y)) > 0.55 ? (Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0) : -1; s.in = { x, y, a: !!i.a, n: !!i.a && !s.hield, r: r === s.rich ? -1 : r }; s.hield = !!i.a; s.rich = r;  });
    m.stap(M, dt); M.fx = M.fx.filter(f => (f.t -= dt) > 0); if (M.t >= M.tijd) M.klaar = true;
  }
  const waarden = M => M.sp.map(s => op(M.id).waarde(M, s));
  const API = { LIJST: S, op, maak, stap, waarden };
  if (typeof module !== 'undefined') module.exports = API; else { root.HOFMINI = API; root.HOFSPEL.zetMini(S); }
})(typeof window !== 'undefined' ? window : globalThis);
