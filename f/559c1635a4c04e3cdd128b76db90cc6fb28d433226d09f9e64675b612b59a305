/* Kroonrijk — het veld op het scherm: camera, alles op volgorde van achter naar voren, mist, effecten en het kaartje. */
(function (root) {
  'use strict';
  const K = root.Kroonrijk, R = K.R, Pl = root.KPlaat, P = Pl.P;
  const cam = { x: 0, y: 0, z: 1 };
  let cv = null, c = null, dpr = 1, W = 0, H = 0, grond = null, mist = null, mistC = null, mistD = null, S = null;
  let fx = [], tekst = [], vorig = new Map(), flits = new Map(), schud = 0;

  // ---------------------------------------------------------------- beginnen en camera
  function begin(staat, canvas) {
    S = staat; cv = canvas; c = cv.getContext('2d'); maat(); fx = []; tekst = []; golven = []; vorig = new Map(); flits = new Map();
    grond = Pl.grond(S); const n = S.n + 4;
    mist = new Float32Array(n * n).fill(1); mistC = document.createElement('canvas'); mistC.width = mistC.height = n; mistD = mistC.getContext('2d').createImageData(n, n);
    mistBij(1);
  }
  /** Zelfde kaart, nieuwe stand (met twee telefoons: het spel is opnieuw doorgestuurd). */
  function wissel(staat) { S = staat; vorig = new Map(); mistBij(1); }
  function maat() { dpr = Math.min(2.5, root.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); klem(); }
  function klem() {
    if (!S) return; cam.z = Math.max(0.45, Math.min(2.2, cam.z));
    const n = S.n; let u = cam.x / 32, v = cam.y / 16, x = (u + v) / 2, y = (v - u) / 2; x = Math.max(1, Math.min(n - 1, x)); y = Math.max(1, Math.min(n - 1, y)); cam.x = (x - y) * 32; cam.y = (x + y) * 16;
  }
  function naar(x, y) { cam.x = (x - y) * 32; cam.y = (x + y) * 16; klem(); }
  function schuif(dx, dy) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; klem(); }
  function zoom(f, sx, sy) { const z = cam.z; cam.z = Math.max(0.45, Math.min(2.2, z * f)); const g = 1 / z - 1 / cam.z; cam.x += (sx - W / 2) * g; cam.y += (sy - H / 2) * g; klem(); }
  const scherm = (x, y, z) => { const p = P(x, y, z); return [(p[0] - cam.x) * cam.z + W / 2, (p[1] - cam.y) * cam.z + H / 2]; };
  const wereld = (sx, sy) => { const u = ((sx - W / 2) / cam.z + cam.x) / 32, v = ((sy - H / 2) / cam.z + cam.y) / 16; return [(u + v) / 2, (v - u) / 2]; };

  // ---------------------------------------------------------------- mist
  function mistBij(snel) {
    const n = S.n, m = n + 4, d = mistD.data;
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      const a = x - 2, b = y - 2, i = b * n + a, doel = a < 0 || b < 0 || a >= n || b >= n || !S.gez[i] ? 1 : S._.zie[i] ? 0 : 0.42, k = y * m + x;
      mist[k] += (doel - mist[k]) * snel; const o = k * 4; d[o] = 22; d[o + 1] = 14; d[o + 2] = 38; d[o + 3] = mist[k] * 255;
    }
    mistC.getContext('2d').putImageData(mistD, 0, 0);
  }

  // ---------------------------------------------------------------- effecten
  function stip(x, y, z, kleur, r, v, duur, zw) { if (fx.length < 260) fx.push({ x, y, z, kleur, r, vx: (Math.random() - 0.5) * v, vy: (Math.random() - 0.5) * v, vz: Math.random() * v * 1.2 + 0.4, zw: zw == null ? 3 : zw, t: 0, d: duur }); }
  function plof(x, y, z, n, kleur, r, v, duur, zw) { for (let i = 0; i < n; i++) stip(x, y, z, kleur, r * (0.6 + Math.random() * 0.8), v, duur * (0.6 + Math.random() * 0.7), zw); }
  const STOFKLEUR = { h: '#b98a55', g: '#ffd65a', s: '#d3d7e0', v: '#d6304a' };
  function gebeurtenis(e) {
    const zie = (x, y) => S._.zie[Math.floor(y) * S.n + Math.floor(x)];
    if (e.s === 'raak') { flits.set(e.id, 0.14); const o = K.pak(S, e.id); if (o && K.zichtbaar(S, o)) { const m = K.midden(o); plof(m[0], m[1], 0.5, o.k === 'g' ? 3 : 2, o.k === 'g' ? '#cbb99a' : '#ffe9b0', 1.8, 2, 0.4); } }
    else if (e.s === 'hak' && zie(e.x, e.y)) plof(e.x + 0.5, e.y + 0.7, 0.4, 2, STOFKLEUR[e.r], 1.6, 1.8, 0.45);
    else if (e.s === 'breng' && e.p === S._.ik) tekst.push({ x: e.x, y: e.y, z: 1, s: '+' + e.n + ' ' + R.STOF[e.r].e, t: 0, k: '#fff6d8' });
    else if (e.s === 'dood' && e.zag) { if (e.k === 'g') { const w = R.GEBOUW[e.t].w; schud = 0.4; for (let i = 0; i < 26; i++) plof(e.x + Math.random() * w, e.y + Math.random() * w, Math.random(), 2, ['#9a8a78', '#c9b69a', '#ff9d4a'][i % 3], 5, 3, 1.1, 1.4); } else { plof(e.x, e.y, 0.5, 9, '#ffffff', 3, 1.8, 0.7, -0.6); tekst.push({ x: e.x, y: e.y, z: 0.8, s: '💫', t: 0, k: '#fff' }); } }
    else if (e.s === 'klaar') { const g = K.pak(S, e.id); if (g && K.zichtbaar(S, g)) { const m = K.midden(g); plof(m[0], m[1], 1, 22, '#ffd866', 2.6, 4, 0.9); } }
    else if (e.s === 'kracht') { if (zie(e.x, e.y)) { golven.push({ x: e.x, y: e.y, r: e.r, k: GOLF[e.t], t: 0 }); plof(e.x, e.y, 0.6, 26, GOLF[e.t], 2.6, 7, 1); } }
    else if (e.s === 'inslag' && zie(e.x, e.y)) { schud = Math.max(schud, 0.16); plof(e.x, e.y, 0.2, 14, e.v === 'vuur' ? '#ff8a3a' : '#cbb99a', 3.4, 4, 0.7); }
    else if ((e.s === 'duik' || e.s === 'opduik') && zie(e.x, e.y)) plof(e.x, e.y, 0.1, 14, '#8a5f38', 4, 2.4, 0.9);
    else if (e.s === 'kist' && zie(e.x, e.y)) { plof(e.x, e.y, 0.5, 24, '#ffd866', 2.6, 4, 1); if (e.p === S._.ik) tekst.push({ x: e.x, y: e.y, z: 1, s: '+' + e.n + ' ' + R.STOF[e.r].e, t: -0.6, k: '#fff6d8' }); }
    else if ((e.s === 'tem' || e.s === 'bevrijd') && zie(e.x, e.y)) for (const k of ['#ff9fd0', '#8fd3ff', '#ffd23f']) plof(e.x, e.y, 0.8, 12, k, 2.8, 5, 1.2);
    else if (e.s === 'tijdperk') for (const g of S.e) if (g.k === 'g' && g.p === e.p && K.zichtbaar(S, g)) { const m = K.midden(g); plof(m[0], m[1], 1.2, 14, ['#ffd866', '#b98bff'][g.id % 2], 3, 4.5, 1.2); }
  }
  function effecten(dt) {
    fx = fx.filter(p => (p.t += dt) < p.d);
    for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.zw * dt; if (p.z < 0) { p.z = 0; p.vz = 0; } const q = P(p.x, p.y, p.z); c.globalAlpha = 1 - p.t / p.d; c.fillStyle = p.kleur; c.beginPath(); c.arc(q[0], q[1], p.r, 0, 7); c.fill(); }
    c.globalAlpha = 1; tekst = tekst.filter(p => (p.t += dt) < 1.3);
    c.textAlign = 'center'; c.font = '800 12px Figtree,system-ui,sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(30,15,45,.7)';
    for (const p of tekst) { const q = P(p.x, p.y, p.z + p.t * 0.8); c.globalAlpha = Math.min(1, (1.3 - p.t) * 2); c.strokeText(p.s, q[0], q[1]); c.fillStyle = p.k; c.fillText(p.s, q[0], q[1]); }
    c.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- het beeld
  const GROOT = { ridder: 1, eenhoorn: 1, griffioen: 1.1, stormram: 1.3, katapult: 1.3, koets: 1.7, draak: 2.3 }, KOP = { ridder: 56, griffioen: 60, katapult: 50, stormram: 42, koets: 58, draak: 82, koning: 46, tovenares: 52, nar: 46, eenhoorn: 46 };
  const TOP = { slot: 118, toren: 112, akker: 14, muur: 34, poort: 72, kroontoren: 132, smederij: 60, werkplaats: 70 };
  const zet = (p, x, y) => c.drawImage(p.c, x - p.ox, y - p.oy, p.b, p.h);
  const natuurSoort = (i, s) => { if (s !== 't') return 0; const x = i % S.n, y = (i / S.n) | 0, g = Pl.ruis(x >> 2, y >> 2), r = Pl.ruis(x * 3, y * 5); return r > 0.94 ? 2 : g > 0.62 ? 1 : r > 0.6 ? 3 : 0; };
  function plaats(u, a) { const v = vorig.get(u.id); return v ? [v[0] + (u.x - v[0]) * a, v[1] + (u.y - v[1]) * a] : [u.x, u.y]; }
  /** Voor elke rekenstap: onthoud waar iedereen stond, om er vloeiend tussenin te tekenen. */
  function voorStap() { for (const e of S.e) if (e.k === 'u') { const v = vorig.get(e.id); if (v) { v[0] = e.x; v[1] = e.y; } else vorig.set(e.id, [e.x, e.y]); } if (vorig.size > S.e.length + 40) for (const id of vorig.keys()) if (!K.pak(S, id)) vorig.delete(id); }
  function lijst(a) {
    const n = S.n, uit = [], marge = 70, l = -W / 2 / cam.z + cam.x - marge, r = W / 2 / cam.z + cam.x + marge, t = -H / 2 / cam.z + cam.y - 30, b = H / 2 / cam.z + cam.y + 110;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (S.rt[i] === '.' || !S.gez[i]) continue; const px = (x - y) * 32, py = (x + y) * 16; if (px > l && px < r && py > t && py < b) uit.push([x + y + 1, 0, i]); }
    for (const v of S.vd) { const i = Math.floor(v.y) * n + Math.floor(v.x); if (v.s === 'eenhoorn' ? S._.zie[i] : S.gez[i]) uit.push([v.x + v.y, 3, v]); }
    for (const e of S.e) {
      if (e.k === 'u' && K.onder(e)) continue;
      if (!K.zichtbaar(S, e)) { if (!(e.k === 'g' && S.gez[e.y * n + e.x])) continue; }
      if (e.k === 'u') { const q = plaats(e, a), px = (q[0] - q[1]) * 32, py = (q[0] + q[1]) * 16; if (px > l && px < r && py > t && py < b) uit.push([q[0] + q[1], 1, e, q]); } else { const w = R.GEBOUW[e.t].w; if ((e.x - e.y + w) * 32 > l && (e.x - e.y - w) * 32 < r && (e.x + e.y + 2 * w) * 16 > t && (e.x + e.y) * 16 < b + 60) uit.push([e.t === 'akker' ? e.x + e.y - 1 : e.x + e.y + w, 2, e]); }
    }
    return uit.sort((p, q) => p[0] - q[0]);
  }
  function balk(x, y, b, deel, kleur) { c.fillStyle = 'rgba(20,10,30,.75)'; c.fillRect(x - b / 2 - 1, y - 1, b + 2, 5); c.fillStyle = kleur || (deel > 0.55 ? '#7fd66a' : deel > 0.28 ? '#f2b84b' : '#ef5a46'); c.fillRect(x - b / 2, y, b * Math.max(0, deel), 3); }
  function ring(x, y, r, kleur) { c.strokeStyle = 'rgba(20,10,30,.45)'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, r, r / 2, 0, 0, 7); c.stroke(); c.strokeStyle = kleur; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, r, r / 2, 0, 0, 7); c.stroke(); }
  function stand(u, nu) {                                                  // welk plaatje: staan, lopen (1, 2) of toeslaan (3)
    const E = R.EENHEID[u.t], snel = GROOT[u.t] ? 7 : 6;
    if (u.a === 3) return 1 + Math.floor(nu * 5 + u.id) % 2;
    if (u.a === 1 || (E.vliegt && u.a !== 2 && u.t !== 'draak')) return 1 + Math.floor(nu * snel + u.id) % 2;
    if (u.a !== 2) return 0;
    if (u.t === 'knecht') return Math.floor(nu * 2.6 + u.id * 0.3) % 2 ? 0 : 3;
    return u.cd >= E.wacht * R.TIK * 0.6 ? 3 : 0;
  }
  function mens(u, q, kies, nu) {
    const [x, y] = P(q[0], q[1]), volk = S.sp[u.p].volk, E = R.EENHEID[u.t], gr = GROOT[u.t] || 0, r = gr ? 14 * gr : 9, hoog = E.vliegt && (u.t !== 'draak' || u.a) ? 16 + Math.sin(nu * 4 + u.id) * 2.5 : 0;
    c.fillStyle = 'rgba(20,20,35,.24)'; c.beginPath(); c.ellipse(x, y, gr ? 13 * gr : 7, gr ? 5.5 * gr : 3.4, 0, 0, 7); c.fill();
    if (E.held) { c.fillStyle = 'rgba(255,214,90,.35)'; c.beginPath(); c.ellipse(x, y, 13, 6.5, 0, 0, 7); c.fill(); }
    if (kies) ring(x, y, r + 1, '#fff2b8'); else if (u.p !== S._.ik) { c.strokeStyle = R.VOLK[volk].kleur; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, r, r / 2, 0, 0, 7); c.stroke(); }
    if (u.sterk > S.t) { c.strokeStyle = 'rgba(255,200,60,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r + 3 + Math.sin(nu * 9) * 1.5, r / 2 + 1.5, 0, 0, 7); c.stroke(); }
    const f = stand(u, nu), hup = u.a === 1 && !E.vliegt && !E.tuig ? Math.abs(Math.sin(nu * 11 + u.id)) * 1.6 : u.a === 3 ? Math.abs(Math.sin(nu * 8 + u.id)) * 6 : 0, p = Pl.mens(u.t, volk, f, u.t === 'knecht' && u.dn > 4 && u.a !== 2 ? u.dr : '');
    c.save(); c.translate(x, y - hup - hoog); if (u.a === 3) c.rotate(Math.sin(nu * 8 + u.id) * 0.25); if (u.kx < 0) c.scale(-1, 1); zet(p, 0, 0); if (flits.has(u.id)) { c.globalAlpha = 0.6; c.globalCompositeOperation = 'lighter'; zet(p, 0, 0); } c.restore();
    if (u.a === 3) { c.font = '12px serif'; c.textAlign = 'center'; c.fillText('🎵', x + Math.sin(nu * 3 + u.id) * 8, y - 40 - (nu * 14 + u.id * 5) % 12); }
    if (u.t === 'draak' && u.a === 0 && u.o.s === 'niets') { c.font = '800 13px Figtree,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('z', x + 30, y - 58 - (nu * 7) % 10); c.fillText('Z', x + 38, y - 68 - (nu * 7) % 10); }
    if (kies || u.hp < E.hp) balk(x, y - (KOP[u.t] || 42) - hoog, gr ? 24 * Math.min(1.8, gr) : 17, u.hp / E.hp);
  }
  function vondst(v, nu) {
    const [x, y] = P(v.x, v.y);
    if (v.s === 'kist') { const g = 0.5 + Math.sin(nu * 3 + v.id) * 0.3; c.fillStyle = 'rgba(255,220,110,' + g * 0.5 + ')'; c.beginPath(); c.ellipse(x, y - 5, 22, 13, 0, 0, 7); c.fill(); zet(Pl.vondst('kist'), x, y); return; }
    if (v.s === 'eenhoorn') { c.fillStyle = 'rgba(255,190,235,.35)'; c.beginPath(); c.ellipse(x, y, 20, 10, 0, 0, 7); c.fill(); c.save(); c.translate(x, y); if (v.kx < 0) c.scale(-1, 1); zet(Pl.mens('eenhoorn', 'wild', 1 + Math.floor(nu * 3) % 2), 0, 0); c.restore(); if (Math.random() < 0.15) stip(v.x, v.y, 0.8, ['#ff9fd0', '#8fd3ff', '#ffd23f'][Math.floor(Math.random() * 3)], 1.8, 1, 0.9, -0.3); return; }
    zet(Pl.mens(v.t, 'hof', 0), x, y); zet(Pl.vondst('kooi'), x, y);
  }
  /** De plek waar iets naartoe gebracht moet worden. */
  function doelvlag(nu) { const L = root.KLevels.LEVELS[S.lvl.nr], d = L && L.doelen.find((q, i) => q.s === 'breng' && !S.lvl.gedaan[i]); if (!d) return; const [x, y] = P(d.x + 0.5, d.y + 0.5); ring(x, y, 34 + Math.sin(nu * 3) * 4, '#ffd866'); c.font = '34px serif'; c.textAlign = 'left'; c.fillText('🏁', x - 6, y); }
  function gebouw(g, kies, nu) {
    const w = R.GEBOUW[g.t].w, [x, y] = P(g.x, g.y), p = Pl.gebouw(g.t, S.sp[g.p].volk), max = R.GEBOUW[g.t].hp, my = y + w * 16;
    if (kies) { c.strokeStyle = '#fff2b8'; c.lineWidth = 2.4; const q = [P(g.x, g.y), P(g.x + w, g.y), P(g.x + w, g.y + w), P(g.x, g.y + w)]; c.beginPath(); q.forEach((a, i) => (i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]))); c.closePath(); c.stroke(); }
    if (g.af >= 0) bouwplaats(g, w, x, y, p); else { zet(p, x, y); if (flits.has(g.id)) { c.save(); c.globalAlpha = 0.3; c.globalCompositeOperation = 'lighter'; zet(p, x, y); c.restore(); } if (g.hp < max * 0.55 && g.t !== 'akker' && K.zichtbaar(S, g)) vuur(g, w, nu); }
    const top = my - (TOP[g.t] || 66);
    if (g.af >= 0) balk(x, top, 40, g.af / (R.GEBOUW[g.t].tijd * R.TIK), '#ffd866'); else if (kies || g.hp < max) balk(x, top, w * 18 + 8, g.hp / max);
  }
  function bouwplaats(g, w, x, y, p) {
    const deel = g.af / (R.GEBOUW[g.t].tijd * R.TIK), q = [P(g.x + 0.05, g.y + 0.05), P(g.x + w - 0.05, g.y + 0.05), P(g.x + w - 0.05, g.y + w - 0.05), P(g.x + 0.05, g.y + w - 0.05)];
    c.fillStyle = 'rgba(150,115,75,.85)'; c.beginPath(); q.forEach((a, i) => (i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]))); c.closePath(); c.fill();
    const onder = y + w * 32 + 4, hoog = p.h * deel; c.save(); c.beginPath(); c.rect(x - p.ox, onder - hoog, p.b, hoog + 4); c.clip(); zet(p, x, y); c.restore();
    c.strokeStyle = '#a9784a'; c.lineWidth = 2; const h = g.t === 'akker' ? 8 : 34; for (const a of q) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0], a[1] - h); c.stroke(); } c.beginPath(); c.moveTo(q[3][0], q[3][1] - h * 0.7); c.lineTo(q[2][0], q[2][1] - h * 0.7); c.lineTo(q[1][0], q[1][1] - h * 0.7); c.stroke();
  }
  function vuur(g, w, nu) { const erg = g.hp < R.GEBOUW[g.t].hp * 0.28 ? 3 : 1; for (let i = 0; i < erg; i++) { const q = P(g.x + w * (0.3 + 0.22 * i), g.y + w * (0.75 - 0.2 * i), 0.7), f = Math.sin(nu * 9 + i * 2 + g.id) * 2; c.fillStyle = '#ff7a2e'; c.beginPath(); c.moveTo(q[0] - 6, q[1]); c.quadraticCurveTo(q[0] - 7, q[1] - 9, q[0] + f, q[1] - 18); c.quadraticCurveTo(q[0] + 7, q[1] - 9, q[0] + 6, q[1]); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(q[0] - 3, q[1]); c.quadraticCurveTo(q[0] - 3, q[1] - 5, q[0] + f * 0.6, q[1] - 10); c.quadraticCurveTo(q[0] + 3, q[1] - 5, q[0] + 3, q[1]); c.fill(); } if (Math.random() < 0.12) stip(g.x + w / 2, g.y + w / 2, 1.4, 'rgba(80,70,80,.6)', 5, 0.7, 1.6, -0.5); }
  function pijlen(a) {
    for (const p of S.pijl) {
      const t = Math.min(1, Math.max(0, (S.t - 1 + a - p.t0) / (p.t1 - p.t0))), t2 = Math.min(1, t + 0.06), hoogte = v => p.h * (1 - v) + 0.4 * v + Math.sin(v * Math.PI) * (p.s === 'steen' ? 3.2 : 0.9);
      const x = p.x + (p.bx - p.x) * t, y = p.y + (p.by - p.y) * t; if (!S._.zie[Math.floor(y) * S.n + Math.floor(x)]) continue;
      const q = P(x, y, hoogte(t)), r = P(p.x + (p.bx - p.x) * t2, p.y + (p.by - p.y) * t2, hoogte(t2)), d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, ux = (r[0] - q[0]) / d * 11, uy = (r[1] - q[1]) / d * 11;
      if (p.s) { projectiel(p, q); continue; }
      c.strokeStyle = '#4e3418'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + ux, q[1] + uy); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + ux * 0.25, q[1] + uy * 0.25); c.stroke();
    }
  }
  function projectiel(p, q) {
    const bol = (r, k) => { c.fillStyle = k; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); };
    if (p.s === 'steen') { bol(6, '#6b6f7c'); c.fillStyle = '#b9bdc8'; c.beginPath(); c.arc(q[0] - 1.6, q[1] - 1.8, 3.4, 0, 7); c.fill(); }
    else if (p.s === 'vuur') { bol(11, 'rgba(255,110,40,.55)'); bol(7, '#ff9a3a'); bol(3.6, '#ffe88a'); if (fx.length < 220) fx.push({ x: p.x + (p.bx - p.x) * 0.6, y: p.y + (p.by - p.y) * 0.6, z: 0.6, kleur: '#ff8a3a', r: 3, vx: 0, vy: 0, vz: 0.6, zw: 0, t: 0, d: 0.4 }); }
    else { bol(7, 'rgba(140,215,255,.45)'); bol(3.4, '#e6f7ff'); }
  }

  // ---------------------------------------------------------------- nacht, regen en krachten
  let gloed = null, golven = [];
  function lichtPlaat() { if (gloed) return gloed; gloed = document.createElement('canvas'); gloed.width = gloed.height = 128; const x = gloed.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,196,104,.6)'); g.addColorStop(0.45, 'rgba(255,170,80,.22)'); g.addColorStop(1, 'rgba(255,160,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return gloed; }
  function nachtlicht(nu) {
    const n = K.nacht(S), regen = K.regent(S); if (!n && !regen) return;
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = regen && !n ? 'rgba(60,72,100,.26)' : 'rgba(18,14,66,' + (0.5 * n + (regen ? 0.08 : 0)) + ')'; c.fillRect(0, 0, W, H); c.restore();
    if (n < 0.1) return; const g = lichtPlaat(); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = n * (0.9 + Math.sin(nu * 5) * 0.05);
    const licht = (x, y, r) => c.drawImage(g, x - r, y - r * 0.62, r * 2, r * 1.24);
    for (const e of S.e) { if (!K.zichtbaar(S, e)) continue; if (e.k === 'g' && e.af < 0 && !R.GEBOUW[e.t].wal && e.t !== 'akker') { const w = R.GEBOUW[e.t].w, q = P(e.x + w * 0.6, e.y + w * 0.7, 0.5); licht(q[0], q[1], 34 + w * 26); } else if (e.k === 'u' && R.EENHEID[e.t].held) { const q = P(e.x, e.y, 0.5); licht(q[0], q[1], 60); } }
    for (const p of S.pijl) if (p.s === 'vuur') { const q = P(p.bx, p.by, 0.5); licht(q[0], q[1], 90); } c.restore();
  }
  function regen(nu) { if (!K.regent(S)) return; c.strokeStyle = 'rgba(200,220,255,.42)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 90; i++) { const x = ((i * 97.3 + nu * 130) % (W + 60)) - 30, y = ((i * 61.7 + nu * (620 + (i % 5) * 60)) % (H + 40)) - 20; c.moveTo(x, y); c.lineTo(x - 3, y + 13); } c.stroke(); }
  const GOLF = { koning: '#ffcf4a', tovenares: '#9fe8ff', nar: '#ff8ad0' };
  function krachten(dt) { golven = golven.filter(g => (g.t += dt) < 0.9); for (const g of golven) { const q = P(g.x, g.y), r = g.r * 45 * Math.min(1, g.t * 1.8); c.globalAlpha = 1 - g.t / 0.9; c.strokeStyle = g.k; c.lineWidth = 5; c.beginPath(); c.ellipse(q[0], q[1], r, r / 2, 0, 0, 7); c.stroke(); c.globalAlpha *= 0.22; c.fillStyle = g.k; c.fill(); } c.globalAlpha = 1; }
  function water(nu) { const n = S.n; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.lineCap = 'round'; for (let i = 0; i < n * n; i++) { if (S.ter[i] !== 'w' || !S.gez[i]) continue; const x = i % n, y = (i / n) | 0, f = Pl.ruis(x, y * 3); if (f > 0.3) continue; const s = Math.sin(nu * 1.3 + f * 40); if (s < 0.1) continue; const q = P(x + 0.5, y + 0.5); c.globalAlpha = s; c.beginPath(); c.moveTo(q[0] - 7, q[1]); c.quadraticCurveTo(q[0], q[1] - 3, q[0] + 7, q[1]); c.stroke(); } c.globalAlpha = 1; }
  function voorbeeldRij(v) { for (const [x, y, ok] of v.rij) { const q = [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)]; c.fillStyle = ok ? 'rgba(127,230,120,.5)' : 'rgba(239,80,70,.5)'; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); if (ok) { c.globalAlpha = 0.72; zet(Pl.gebouw('muur', S.sp[S._.ik].volk), q[0][0], q[0][1]); c.globalAlpha = 1; } } }
  function voorbeeld(v) {
    if (v.rij) { voorbeeldRij(v); return; }
    const w = R.GEBOUW[v.t].w; for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const q = [P(v.x + a, v.y + b), P(v.x + a + 1, v.y + b), P(v.x + a + 1, v.y + b + 1), P(v.x + a, v.y + b + 1)]; c.fillStyle = v.mag ? 'rgba(127,230,120,.5)' : 'rgba(239,80,70,.5)'; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); }
    const q = P(v.x, v.y); c.globalAlpha = 0.72; zet(Pl.gebouw(v.t, S.sp[S._.ik].volk), q[0], q[1]); c.globalAlpha = 1; const sch = R.GEBOUW[v.t].schiet; if (sch) { const m = P(v.x + w / 2, v.y + w / 2), r = (sch.bereik + w / 2) * 45; c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,242,184,.9)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(m[0], m[1], r, r / 2, 0, 0, 7); c.stroke(); c.setLineDash([]); }
  }
  /** o: { a: tussenstand 0..1, dt, nu, kies: Set, bouw, wijs: {x,y,t,k}, kader: [x0,y0,x1,y1] } */
  function teken(o) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#160e26'; c.fillRect(0, 0, W, H);
    schud = Math.max(0, schud - o.dt); const sx = schud ? (Math.random() - 0.5) * schud * 12 : 0;
    c.translate(W / 2 + sx, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); c.imageSmoothingEnabled = true;
    c.drawImage(grond.c, -S.n * 32, 0, grond.c.width / grond.sch, grond.c.height / grond.sch); water(o.nu);
    for (const [id, t] of flits) if (t - o.dt <= 0) flits.delete(id); else flits.set(id, t - o.dt);
    for (const l of lijst(o.a)) { if (l[1] === 0) { const i = l[2], s = S.rt[i], q = P(i % S.n, (i / S.n) | 0); zet(Pl.natuur(s, natuurSoort(i, s)), q[0], q[1]); } else if (l[1] === 3) vondst(l[2], o.nu); else if (l[1] === 1) mens(l[2], l[3], o.kies.has(l[2].id), o.nu); else gebouw(l[2], o.kies.has(l[2].id), o.nu); }
    doelvlag(o.nu); pijlen(o.a); nachtlicht(o.nu); effecten(o.dt); krachten(o.dt);
    for (const id of o.kies) { const g = K.pak(S, id); if (g && g.k === 'g' && g.p === S._.ik && g.rally) { const q = P(g.rally.x, g.rally.y), m = P(...K.midden(g)); c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,242,184,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]); c.font = '18px serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('🚩', q[0] - 4, q[1]); } }
    if (o.bouw) voorbeeld(o.bouw); if (o.wijs && o.wijs.t > 0) { const q = P(o.wijs.x, o.wijs.y), r = 6 + o.wijs.t * 26; c.globalAlpha = Math.min(1, o.wijs.t * 3); ring(q[0], q[1], r, o.wijs.k); c.globalAlpha = 1; }
    mistBij(Math.min(1, o.dt * 6)); c.save(); c.transform(32, 16, -32, 16, 0, 0); c.drawImage(mistC, -2, -2); c.restore();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); regen(o.nu); if (o.kader) { const k = o.kader; c.fillStyle = 'rgba(255,242,184,.16)'; c.strokeStyle = '#fff2b8'; c.lineWidth = 1.6; c.fillRect(k[0], k[1], k[2] - k[0], k[3] - k[1]); c.strokeRect(k[0], k[1], k[2] - k[0], k[3] - k[1]); }
  }

  // ---------------------------------------------------------------- het kaartje
  let kC = null;
  function kaartje(m, pings, nu) {
    const n = S.n, b = m.width, h = m.height, x = m.getContext('2d'); if (!kC || kC.width !== n) { kC = document.createElement('canvas'); kC.width = kC.height = n; }
    const k = kC.getContext('2d'), beeld = k.createImageData(n, n), d = beeld.data, KL = { '.': [124, 176, 82], w: [64, 146, 204], b: [170, 122, 76], t: [48, 104, 56], g: [255, 208, 70], s: [196, 200, 212], b2: [214, 60, 90] };
    for (let i = 0; i < n * n; i++) { const o = i * 4; if (!S.gez[i]) { d[o] = 30; d[o + 1] = 20; d[o + 2] = 50; d[o + 3] = 255; continue; } const q = S.rt[i] === 'b' ? KL.b2 : S.rt[i] !== '.' ? KL[S.rt[i]] : KL[S.ter[i]], f = S._.zie[i] ? 1 : 0.62; d[o] = q[0] * f; d[o + 1] = q[1] * f; d[o + 2] = q[2] * f; d[o + 3] = 255; }
    k.putImageData(beeld, 0, 0);
    for (const e of S.e) { if (!K.zichtbaar(S, e) && !(e.k === 'g' && S.gez[e.y * n + e.x])) continue; k.fillStyle = e.p === S._.ik ? (e.k === 'g' ? '#c9a6ff' : '#ffffff') : R.VOLK[S.sp[e.p].volk].kleur; const w = e.k === 'g' ? R.GEBOUW[e.t].w : 1; k.fillRect(Math.floor(e.x), Math.floor(e.y), w, w); }
    for (const v of S.vd) { const i = Math.floor(v.y) * n + Math.floor(v.x); if (!(v.s === 'eenhoorn' ? S._.zie[i] : S.gez[i])) continue; k.fillStyle = v.s === 'eenhoorn' ? '#ff9fd0' : '#fff3a0'; k.fillRect(Math.floor(v.x), Math.floor(v.y), 2, 2); }
    const vl = root.KLevels.LEVELS[S.lvl.nr], br = vl && vl.doelen.find(q => q.s === 'breng'); if (br) { k.fillStyle = '#ffd866'; k.fillRect(br.x - 1, br.y - 1, 3, 3); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, b, h); const s = b / (2 * n); x.setTransform(s, s / 2, -s, s / 2, b / 2, 0); x.imageSmoothingEnabled = false; x.drawImage(kC, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    const f = b / (n * 64), vx = b / 2 + (cam.x - W / 2 / cam.z) * f, vy = (cam.y - H / 2 / cam.z) * f; x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(vx, vy, W / cam.z * f, H / cam.z * f);
    for (const p of pings) { const q = P(p.x, p.y), r = ((nu * 1.6) % 1) * 16; x.strokeStyle = '#ff5a46'; x.lineWidth = 3; x.beginPath(); x.arc(b / 2 + q[0] * f, q[1] * f, 3 + r, 0, 7); x.stroke(); }
  }
  const kaartPunt = (m, px, py) => { const f = S.n * 64 / m.clientWidth, u = (px - m.clientWidth / 2) * f / 32, v = py * f / 16; return [(u + v) / 2, (v - u) / 2]; };
  root.KTeken = { cam, begin, wissel, maat, naar, schuif, zoom, scherm, wereld, teken, voorStap, gebeurtenis, kaartje, kaartPunt };
})(window);
