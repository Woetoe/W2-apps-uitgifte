/* Vrije Trap — tekenen: het stadion bij avond, het veld, het doel met net, de muur, de keeper en de bal.
   Alles zelf getekend in 3D-perspectief via de camera uit engine.js (cam.zie(x, y, z) → [sx, sy, diepte]).
   Niets van buiten. window.VrijeTrapTeken = { achtergrond(g, cam, trap), scene(g, cam, s), plaatje(canvas, trap) }.
   Tekenen gaat in één keer: de publieke functies zetten het doek (g) en de camera (cam) klaar voor de hulpjes. */
(function (root) {
  'use strict';
  const V = root.VrijeTrap;
  const DICHT = 0.35;   // alles dichter dan dit bij de camera wordt afgeknipt
  const KLEUR = {
    gras1: '#2f8a3a', gras2: '#2a7d34', lijn: 'rgba(255,255,255,.88)', shirt: '#d8323a', mouw: '#f4f1ea', broek: '#f4f1ea', kous: '#d8323a',
    keeper: '#ffd400', keeperDonker: '#d9a800', handschoen: '#f6f6f6', huid: ['#f1c7a5', '#c98e62', '#8d5a3b', '#e7b48f', '#5e3b26', '#f6d2b8'], haar: ['#2a1c12', '#6b4a2a', '#151010', '#c99a4a', '#3a2a1c', '#7a3b1c']
  };
  const PUBLIEK = ['#b8303a', '#d9d4cc', '#2e4fa8', '#d6a92a', '#2a2a33', '#c2602a', '#6a3aa8', '#9aa0aa', '#3a8a5a'];
  let g = null, cam = null;
  const zie = p => cam.zie(p[0], p[1], p[2]);

  // ---------------------------------------------------------------- 3D-hulpjes
  /** Veelhoek in 3D (punten [x, y, z]) afknippen voor de camera en vullen. */
  function vlak(pts, kleur) {
    const p = knip(pts);
    if (p.length < 3) return false;
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    g.closePath(); g.fillStyle = kleur; g.fill();
    return true;
  }
  /** Sutherland–Hodgman tegen het vlak "diepte = DICHT"; geeft schermpunten. */
  function knip(pts) {
    const d = pts.map(q => [q, (q[0] - cam.pos.x) * cam.fw.x + (q[1] - cam.pos.y) * cam.fw.y + (q[2] - cam.pos.z) * cam.fw.z]);
    const uit = [];
    for (let i = 0; i < d.length; i++) {
      const [a, da] = d[i], [b, db] = d[(i + 1) % d.length];
      if (da >= DICHT) uit.push(a);
      if ((da >= DICHT) !== (db >= DICHT)) { const t = (DICHT - da) / (db - da); uit.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
    }
    return uit.map(zie);
  }
  /** Lijn op het gras van a naar b ([x, z]) met een breedte in meters, als vlak zodat hij perspectivisch klopt. */
  function grondLijn(a, b, breed, kleur) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * breed / 2, nz = dx / l * breed / 2;
    vlak([[a[0] + nx, 0.003, a[1] + nz], [b[0] + nx, 0.003, b[1] + nz], [b[0] - nx, 0.003, b[1] - nz], [a[0] - nx, 0.003, a[1] - nz]], kleur);
  }
  /** Staaf (paal, lat, arm) tussen twee 3D-punten met een dikte in meters. */
  function staaf(a, b, dik, kleur) {
    const p = zie(a), q = zie(b);
    if (p[2] < DICHT || q[2] < DICHT) return;
    g.strokeStyle = kleur; g.lineCap = 'round'; g.lineWidth = Math.max(1, cam.f * dik * 2 / (p[2] + q[2]));
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
  }
  /** Bolletje (hoofd, handschoen) met een middellijn in meters. */
  function bol(a, dik, kleur) {
    const p = zie(a);
    if (p[2] < DICHT) return;
    g.fillStyle = kleur; g.beginPath(); g.arc(p[0], p[1], Math.max(1, cam.f * dik / 2 / p[2]), 0, 7); g.fill();
  }
  /** Afgerond blokje op het scherm: b = [x, y, breedte, hoogte]. */
  function blok(b, r, kleur) {
    g.fillStyle = kleur; g.beginPath();
    if (g.roundRect) g.roundRect(b[0], b[1], b[2], b[3], Math.min(r, b[2] / 2, b[3] / 2)); else g.rect(b[0], b[1], b[2], b[3]);
    g.fill();
  }
  /** Gloed (lamp) op het scherm. */
  function gloed(p, r, kern) {
    const gl = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    gl.addColorStop(0, `rgba(255,255,240,${kern})`); gl.addColorStop(0.2, 'rgba(255,250,225,.4)'); gl.addColorStop(1, 'rgba(255,250,220,0)');
    g.fillStyle = gl; g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
  /** Kleine pseudo-willekeur op een getal (voor het publiek): steeds hetzelfde beeld. */
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------------------------------------------------------- achtergrond (één keer per trap)
  function lucht() {
    const h = cam.zie(0, cam.pos.y, 400)[1], l = g.createLinearGradient(0, 0, 0, Math.max(10, h));
    l.addColorStop(0, '#05081a'); l.addColorStop(0.6, '#141d3f'); l.addColorStop(1, '#2b3566');
    g.fillStyle = l; g.fillRect(0, 0, cam.w, Math.max(0, h) + 2);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + hash(i) * 0.5})`; g.fillRect(hash(i + 50) * cam.w, hash(i + 90) * h * 0.55, 1.2, 1.2); }
  }
  /** Punt op een tribune: u langs de onderrand (0..1), v omhoog (0..1). t = { a, b, diep, hoog }. */
  const opTribune = (t, u, v) => [t.a[0] + (t.b[0] - t.a[0]) * u + t.diep[0] * v, 1.3 + v * (t.hoog - 1.3), t.a[1] + (t.b[1] - t.a[1]) * u + t.diep[1] * v];
  /** Eén rij publiek: poppetjes met een shirt en een hoofd, af en toe een lege stoel. */
  function rijPubliek(t, r, v) {
    if (r % 2) { g.globalAlpha = 0.25; const a = opTribune(t, 0, v), b = opTribune(t, 1, v); vlak([[a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], [b[0], b[1] + 0.1, b[2]], [a[0], a[1] + 0.1, a[2]]], '#000'); }
    for (let s = 0; s < t.stoelen; s++) {
      const p = zie(opTribune(t, (s + 0.5) / t.stoelen, v)), k = hash(s * 31 + r * 977 + t.n * 7);
      if (p[2] < 2 || p[0] < -4 || p[0] > cam.w + 4 || p[1] < -4 || p[1] > cam.h || k < 0.1) continue;
      const sz = Math.max(0.8, cam.f * 0.3 / p[2]);
      g.globalAlpha = 0.45 + k * 0.35 - v * 0.2;
      g.fillStyle = PUBLIEK[Math.floor(k * 997) % PUBLIEK.length]; g.fillRect(p[0] - sz * 0.45, p[1] - sz * 0.7, sz * 0.9, sz);
      g.fillStyle = k > 0.5 ? '#e8c4a4' : '#8a5a3c'; g.fillRect(p[0] - sz * 0.25, p[1] - sz * 1.15, sz * 0.5, sz * 0.45);
    }
    g.globalAlpha = 1;
  }
  /** Een tribune: schuin oplopend vlak met rijen publiek en een dakrand met lampen. */
  function tribune(rand, zij, n) {
    const t = { a: rand[0], b: rand[1], diep: zij[0], hoog: zij[1], n };
    t.stoelen = Math.floor(Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]) / 0.5);
    const d1 = [t.a[0] + t.diep[0], t.hoog, t.a[1] + t.diep[1]], d2 = [t.b[0] + t.diep[0], t.hoog, t.b[1] + t.diep[1]];
    vlak([[t.a[0], 0, t.a[1]], [t.b[0], 0, t.b[1]], d2, d1], '#1a1f2e');
    for (let r = 1; r < 26; r++) rijPubliek(t, r, r / 26);
    vlak([d1, d2, [d2[0], t.hoog + 2.4, d2[2]], [d1[0], t.hoog + 2.4, d1[2]]], '#0b0e18');
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, p = cam.zie(d1[0] + (d2[0] - d1[0]) * u, t.hoog + 2.2, d1[2] + (d2[2] - d1[2]) * u);
      if (p[2] > 2) gloed(p, Math.max(8, cam.f * 6.4 / p[2]), 0.95);
    }
  }
  const BORDEN = ['W2 APPS', 'VRIJE TRAP', 'ROYAL LOUNGE', 'KROONKOGELS', 'BOLWERK', 'SNAKEMUNCH', 'WOORDBORD', 'KROONRIJK'];
  /** Reclameborden achter het doel (alleen eigen namen). */
  function borden() {
    const z = 3.6, kl = [['#10306e', '#7fd0ff'], ['#5a0e1a', '#ffd23f'], ['#0d3d22', '#bfffcf'], ['#2a1048', '#ff9ce0']];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = -6; i < 6; i++) {
      const x1 = i * 6, k = kl[(i + 60) % kl.length];
      if (!vlak([[x1, 0, z], [x1 + 6, 0, z], [x1 + 6, 0.95, z], [x1, 0.95, z]], k[0])) continue;
      const a = cam.zie(x1 + 3, 0.47, z), h = cam.zie(x1 + 3, 0, z)[1] - cam.zie(x1 + 3, 0.95, z)[1];
      if (a[2] < 2 || a[0] < -200 || a[0] > cam.w + 200) continue;
      g.fillStyle = k[1]; g.font = `800 ${Math.max(5, h * 0.55)}px "Bricolage Grotesque",system-ui,sans-serif`;
      g.fillText(BORDEN[(i + 60) % BORDEN.length], a[0], a[1]);
    }
  }
  function lichtmast(x, z) {
    const top = cam.zie(x, 34, z);
    if (cam.zie(x, 0, z)[2] < 2) return;
    staaf([x, 0, z], [x, 34, z], 0.6, '#1a1f2e');
    const r = Math.max(4, cam.f * 3 / top[2]);
    gloed(top, r * 6, 1);
    g.fillStyle = '#fffbe8'; g.fillRect(top[0] - r, top[1] - r * 0.6, r * 2, r * 1.2);
  }
  /** De lijnen van het strafschopgebied, de boog en de stip. */
  function lijnen() {
    const L = (a, b) => grondLijn(a, b, 0.12, KLEUR.lijn);
    L([-34, 0], [34, 0]); L([-20.16, 0], [-20.16, -16.5]); L([20.16, 0], [20.16, -16.5]); L([-20.16, -16.5], [20.16, -16.5]);
    L([-9.16, 0], [-9.16, -5.5]); L([9.16, 0], [9.16, -5.5]); L([-9.16, -5.5], [9.16, -5.5]); L([-34, 0], [-34, -60]); L([34, 0], [34, -60]);
    let vorige = null;
    for (let a = -0.93; a <= 0.931; a += 0.07) {
      const p = [Math.sin(a) * 9.15, -11 - Math.cos(a) * 9.15];
      if (vorige && p[1] < -16.5 && vorige[1] < -16.5) L(vorige, p);
      vorige = p;
    }
    vlak(Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.628) * 0.13, 0.003, -11 + Math.sin(i * 0.628) * 0.13]), KLEUR.lijn);
  }
  function veld(trap) {
    const z0 = Math.min(-45, trap.bal.z - 12);
    vlak([[-80, 0, z0], [80, 0, z0], [80, 0, 60], [-80, 0, 60]], '#1f5c28');
    for (let z = Math.floor(z0 / 5) * 5; z < 12; z += 5) vlak([[-36, 0, z], [36, 0, z], [36, 0, z + 5], [-36, 0, z + 5]], (z / 5) % 2 ? KLEUR.gras1 : KLEUR.gras2);
    vlak([[-36, 0, 12], [36, 0, 12], [36, 0, 30], [-36, 0, 30]], '#1d5426');
    lijnen();
    grondLijn([trap.bal.x - 0.5, trap.bal.z], [trap.bal.x + 0.5, trap.bal.z], 0.04, 'rgba(255,255,255,.5)');   // spuitbus
  }
  /** Nevel van het licht over het veld en een donkere rand. */
  function sfeer() {
    const h = cam.zie(0, 0, 40)[1], l = g.createLinearGradient(0, h - 40, 0, h + 60);
    l.addColorStop(0, 'rgba(200,220,255,0)'); l.addColorStop(0.5, 'rgba(200,220,255,.10)'); l.addColorStop(1, 'rgba(200,220,255,0)');
    g.fillStyle = l; g.fillRect(0, h - 40, cam.w, 100);
    const v = g.createRadialGradient(cam.w / 2, cam.h * 0.45, cam.h * 0.25, cam.w / 2, cam.h * 0.5, cam.h * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,10,.45)');
    g.fillStyle = v; g.fillRect(0, 0, cam.w, cam.h);
  }
  /** Alles wat niet beweegt: lucht, tribunes, lichtmasten, borden en het veld. */
  function achtergrond(doek, camera, trap) {
    g = doek; cam = camera;
    lucht();
    lichtmast(-48, 34); lichtmast(48, 34);
    tribune([[-75, 9], [75, 9]], [[0, 24], 19], 1);
    tribune([[-40, -70], [-40, 9]], [[-22, 0], 17], 2);
    tribune([[40, 9], [40, -70]], [[22, 0], 17], 3);
    vlak([[-75, 0, 4.6], [75, 0, 4.6], [75, 1.4, 8.8], [-75, 1.4, 8.8]], '#0e1320');
    veld(trap);
    borden();
    sfeer();
  }

  // ---------------------------------------------------------------- het doel
  /** Achterkant van het net: z bij hoogte y (schuin naar achteren). */
  const netZ = y => 1.0 + (1 - y / V.DOEL.h) * 0.8;
  /** Punt van de achterkant van het net (u: -1..1 over de breedte, v: 0 onder .. 1 boven), met bolling { x, y, a }. */
  function netPunt(u, v, bolling) {
    const x = u * V.DOEL.b, y = v * V.DOEL.h;
    let z = netZ(y);
    if (bolling && bolling.a) z += bolling.a * Math.exp(-((x - bolling.x) ** 2 + (y - bolling.y) ** 2) / 0.45);
    return [x, y, z];
  }
  function lijnDoor(pts) {
    let begon = false;
    g.beginPath();
    for (const q of pts) {
      const p = zie(q);
      if (p[2] < DICHT) { begon = false; continue; }
      if (begon) g.lineTo(p[0], p[1]); else { g.moveTo(p[0], p[1]); begon = true; }
    }
    g.stroke();
  }
  /** Het net: achterkant, zijkanten en dak (bolt waar de bal erin vliegt). */
  function net(bolling) {
    const B = V.DOEL.b, H = V.DOEL.h, kol = 22, rij = 9;
    vlak([[-B, 0, netZ(0)], [B, 0, netZ(0)], [B, H, netZ(H)], [-B, H, netZ(H)]], 'rgba(255,255,255,.05)');
    g.strokeStyle = 'rgba(240,244,255,.38)'; g.lineWidth = 1;
    for (let i = 0; i <= kol; i++) lijnDoor(Array.from({ length: rij + 1 }, (_, j) => netPunt(-1 + 2 * i / kol, j / rij, bolling)));
    for (let j = 0; j <= rij; j++) lijnDoor(Array.from({ length: kol + 1 }, (_, i) => netPunt(-1 + 2 * i / kol, j / rij, bolling)));
    for (const s of [-1, 1]) {
      for (let j = 0; j <= rij; j++) { const y = j / rij * H; lijnDoor([[s * B, y, 0], [s * B, y, netZ(y)]]); }
      for (let i = 1; i <= 5; i++) lijnDoor([[s * B, 0, netZ(0) * i / 5], [s * B, H, netZ(H) * i / 5]]);
    }
    for (let i = 0; i <= kol; i += 2) { const x = -B + 2 * B * i / kol; lijnDoor([[x, H, 0], netPunt(x / B, 1, bolling)]); }
    for (let i = 1; i <= 3; i++) { const z = netZ(H) * i / 4; lijnDoor([[-B, H, z], [B, H, z]]); }
    for (const s of [-1, 1]) staaf([s * B, 0, netZ(0)], [s * B, H, netZ(H)], 0.03, '#d9dde6');
    staaf([-B, H, netZ(H)], [B, H, netZ(H)], 0.03, '#d9dde6');
  }
  /** Palen en lat (trillen even na als ze geraakt zijn). */
  function frame(tril) {
    const B = V.DOEL.b + V.DOEL.paal, H = V.DOEL.h + V.DOEL.paal, d = V.DOEL.paal;
    g.save(); if (tril) g.translate(Math.sin(performance.now() / 14) * tril, 0);
    for (const k of [-1, 1]) staaf([k * B, 0, 0], [k * B, H + d, 0], d * 1.05, '#c9ced8');
    staaf([-B, H, 0], [B, H, 0], d * 1.05, '#c9ced8');
    for (const k of [-1, 1]) staaf([k * B - 0.015, 0, -0.02], [k * B - 0.015, H + d, -0.02], d * 0.75, '#ffffff');
    staaf([-B, H + 0.015, -0.02], [B, H + 0.015, -0.02], d * 0.75, '#ffffff');
    g.restore();
  }

  // ---------------------------------------------------------------- spelers
  /** Een man in de muur (kijkt naar de bal, dus naar ons) met de handen voor het kruis. p = [x, z], j = sprong. */
  function muurMan(p, j, i, t) {
    const voet = cam.zie(p[0], j, p[1]), kop = cam.zie(p[0], j + V.MUUR.hoog, p[1]);
    if (voet[2] < DICHT) return;
    const s = (voet[1] - kop[1]) / V.MUUR.hoog, X = voet[0] + Math.sin(t * 2 + i) * s * 0.01, Y = voet[1], huid = KLEUR.huid[i % 6];
    const vak = (x, y, b, h) => [X + (x - b / 2) * s, Y - (y + h) * s, b * s, h * s];
    for (const k of [-1, 1]) {
      blok(vak(k * 0.09, 0, 0.13, 0.45), 0.04 * s, KLEUR.kous); blok(vak(k * 0.09, 0.44, 0.12, 0.34), 0.04 * s, huid); blok(vak(k * 0.09, 0, 0.16, 0.07), 0.03 * s, '#111');
    }
    blok(vak(0, 0.72, 0.42, 0.26), 0.06 * s, KLEUR.broek);
    blok(vak(0, 0.95, 0.48, 0.56), 0.12 * s, KLEUR.shirt);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(X - 0.24 * s, Y - 1.27 * s, 0.48 * s, 0.05 * s);
    g.lineCap = 'round'; g.lineWidth = 0.11 * s;
    for (const [kleur, a, b] of [[KLEUR.mouw, [0.22, 1.42], [0.12, 1.05]], [huid, [0.12, 1.05], [0.02, 0.86]]]) {
      g.strokeStyle = kleur; g.beginPath();
      for (const k of [-1, 1]) { g.moveTo(X + k * a[0] * s, Y - a[1] * s); g.lineTo(X + k * b[0] * s, Y - b[1] * s); }
      g.stroke();
    }
    g.fillStyle = huid; g.beginPath(); g.ellipse(X, Y - 1.66 * s, 0.1 * s, 0.13 * s, 0, 0, 7); g.fill();
    g.fillStyle = KLEUR.haar[(i * 5 + 2) % 6]; g.beginPath(); g.ellipse(X, Y - 1.74 * s, 0.105 * s, 0.07 * s, 0, Math.PI, 0); g.fill();
    if (s > 30) { g.fillStyle = '#1b1b1b'; g.fillRect(X - 0.05 * s, Y - 1.68 * s, 0.025 * s, 0.025 * s); g.fillRect(X + 0.025 * s, Y - 1.68 * s, 0.025 * s, 0.025 * s); }
  }
  /** De keeper: k = [voet-x, voet-y, hand-x, hand-y] in het vlak voor het doel. Duikt hij, dan gaan de handen mee. */
  function keeper(k, t) {
    const z = V.KEEPER.z, fx = k[0], fy = k[1], L = Math.hypot(k[2] - fx, k[3] - fy) || 1, ex = (k[2] - fx) / L, ey = (k[3] - fy) / L;
    const duik = Math.min(1, Math.hypot(k[2] - fx, k[3] - fy - V.KEEPER.hoofd) / 0.5);
    const P = (a, b) => [fx + ex * a + ey * b, fy + ey * a - ex * b, z];
    const schouder = P(1.42, 0), hoofd = P(1.68, 0.02 * Math.sin(t * 3));
    const handen = [-1, 1].map(s => {
      const rust = [schouder[0] + s * 0.5, schouder[1] - 0.15 + Math.sin(t * 4 + s) * 0.04, z], uit = [k[2] + ey * s * 0.12, k[3] - ex * s * 0.12, z];
      return rust.map((v, i) => v + (uit[i] - v) * duik);
    });
    for (const s of [-1, 1]) staaf(P(0.85, 0), P(0, s * 0.2), 0.16, '#1d1d24');
    for (const s of [-1, 1]) staaf(P(0.05, s * 0.2), P(0.4, s * 0.17), 0.15, KLEUR.keeperDonker);
    staaf(P(0.72, 0), P(0.98, 0), 0.4, '#1d1d24');
    staaf(P(1.02, 0), P(1.22, 0), 0.44, KLEUR.keeper);
    staaf(P(1.36, -0.16), P(1.36, 0.16), 0.14, KLEUR.keeper);
    for (const h of handen) staaf(P(1.38, Math.sign(h[0] - schouder[0]) * 0.18 || 0.18), h, 0.12, KLEUR.keeper);
    for (const h of handen) bol(h, 0.19, KLEUR.handschoen);
    bol([hoofd[0] + ex * 0.03, hoofd[1] + ey * 0.03, z], 0.25, KLEUR.haar[0]);
    bol([hoofd[0] - ex * 0.02, hoofd[1] - ey * 0.02, z], 0.22, KLEUR.huid[1]);
  }

  // ---------------------------------------------------------------- de bal
  function schaduw(b) {
    const p = cam.zie(b.x, 0.005, b.z);
    if (p[2] < DICHT) return;
    const r = cam.f * V.R / p[2];
    g.fillStyle = `rgba(0,0,0,${Math.max(0, 0.45 - b.y * 0.06)})`; g.beginPath(); g.ellipse(p[0], p[1], r * 1.3, r * 0.45, 0, 0, 7); g.fill();
  }
  /** De bal met licht van linksboven en vlakken die meedraaien (b.r = hoe ver hij gedraaid is). */
  function bal(b) {
    const p = cam.zie(b.x, b.y, b.z);
    if (p[2] < DICHT) return;
    const r = Math.max(1.6, cam.f * V.R / p[2]), gl = g.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.4, r * 0.1, p[0], p[1], r);
    gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.7, '#e9ecf2'); gl.addColorStop(1, '#9aa1b0');
    g.fillStyle = gl; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill();
    if (r <= 4) return;
    g.save(); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.clip(); g.fillStyle = '#1e2230';
    for (let i = 0; i < 6; i++) {
      const a = b.r + i * 1.047, c = Math.cos(a);
      if (c >= -0.2) vijfhoek([p[0] + Math.sin(a) * r * 0.62, p[1] + (i % 2 ? 0.35 : -0.35) * r], r * 0.26 * (0.45 + 0.55 * Math.max(0, c)));
    }
    vijfhoek([p[0] + Math.sin(b.r * 0.5) * r * 0.1, p[1]], r * 0.24 * (0.6 + 0.4 * Math.abs(Math.cos(b.r))));
    g.restore();
  }
  function vijfhoek(m, r) {
    g.beginPath();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g[i ? 'lineTo' : 'moveTo'](m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r); }
    g.closePath(); g.fill();
  }

  // ---------------------------------------------------------------- het hele beeld (op diepte gesorteerd)
  /** s = { trap, b: { x, y, z, r }, k: keeper of null, j: sprong van de muur, bol: bolling van het net, tril, t }. */
  function scene(doek, camera, s) {
    g = doek; cam = camera;
    const d = (x, y, z) => cam.zie(x, y, z)[2], dingen = [];
    dingen.push({ d: d(0, 1.2, 1.4), f: () => net(s.bol) });
    dingen.push({ d: d(0, 1.2, 0), f: () => frame(s.tril || 0) });
    if (s.k) dingen.push({ d: d((s.k[0] + s.k[2]) / 2, 1, V.KEEPER.z), f: () => keeper(s.k, s.t) });
    const m = s.trap.muur;
    if (m) m.mannen.forEach((q, i) => { const p = [m.x + m.px * q, m.z + m.pz * q]; dingen.push({ d: d(p[0], 1, p[1]), f: () => muurMan(p, s.j || 0, i, s.t) }); });
    dingen.push({ d: d(s.b.x, s.b.y, s.b.z) - 0.05, f: () => bal(s.b) });
    schaduw(s.b);
    dingen.sort((a, c) => c.d - a.d).forEach(x => x.f());
  }

  /** Plaatje voor het menu: het stadion met doel, muur en keeper. */
  function plaatje(cv, trap) {
    const w = cv.clientWidth || 360, h = cv.clientHeight || 200, dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    const doek = cv.getContext('2d'); doek.scale(dpr, dpr);
    const camera = V.camera(trap, w, h, { midden: 0.3, f: 2.5 });
    achtergrond(doek, camera, trap);
    scene(doek, camera, { trap, b: { x: trap.bal.x, y: V.R, z: trap.bal.z, r: 0 }, k: [trap.keeper.x, 0, trap.keeper.x, V.KEEPER.hoofd], j: 0, t: 0 });
  }

  root.VrijeTrapTeken = { achtergrond, scene, plaatje, KLEUR };
})(typeof window !== 'undefined' ? window : globalThis);
