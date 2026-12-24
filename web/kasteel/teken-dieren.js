/* W2 Apps — Royal Lounge Castle: huisdieren tekenen, met hun eigen groeipad (evolutie per niveau).
   Hoort bij teken.js (laad dit bestand ervóór). window.W2KasteelDieren geeft:
     tint(kleur, f)                     kleur lichter (f > 0) of donkerder (f < 0)
     dierTekenaar(ctx)                  { teken(o), vliegt(i) } op een willekeurige 2d-context
     dierPlaatje(i, lv, px, silhouet)   los plaatje (dataURL) voor het dierblad
     maak(ctx, P, opts)                 { dier(s, salto) } voor de wereld van teken.js
     saltoStand(t, duur)                salto van een huisdier dat zijn baasje nadoet (zie daar) */
(function (root) {
  'use strict';
  const W = () => root.W2Kasteel;

  function rgb(c) {
    if (/^#[0-9a-f]{6}$/i.test(c)) return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1];
    const m = /^rgba?\(([^)]+)\)$/.exec(c || '');
    if (m) { const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] == null ? 1 : p[3]]; }
    return [128, 128, 128, 1];
  }
  function tint(c, f) {
    const [r, g, b, a] = rgb(c);
    const t = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
    return 'rgba(' + t(r) + ',' + t(g) + ',' + t(b) + ',' + a + ')';
  }
  // ------------------------------------------------------------------ huisdieren (met hun eigen groeipad)
  // Elk dier krijgt op niveau 2 een staart; daarna gaat elke soort zijn eigen kant op (zie GROEI in wereld.js).
  // Niveau 8: iedereen wordt groter; niveau 10: kroontje, gouden gloed en glinsters.
  const VLIEGERS = ['uil', 'draakje', 'feniks', 'ijsdraak'];

  // De tekenfuncties hieronder tekenen op ctx: het canvas van de tekenaar die nu aan de beurt is (zie dierTekenaar).
  let ctx = null;
  const RAND = 'rgba(0,0,0,.4)';
  function ovaal(x, y, rx, ry, kl, rand, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); if (kl) { ctx.fillStyle = kl; ctx.fill(); } if (rand) { ctx.strokeStyle = rand; ctx.lineWidth = 1; ctx.stroke(); } }
  function rond(x, y, rr, kl) { ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fillStyle = kl; ctx.fill(); }
  function vorm(pts, kl, rand) { ctx.beginPath(); pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (kl) { ctx.fillStyle = kl; ctx.fill(); } if (rand) { ctx.strokeStyle = rand; ctx.lineWidth = .8; ctx.stroke(); } }
  function streep(pts, kl, w) { ctx.beginPath(); pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = kl; ctx.lineWidth = w || 1; ctx.lineCap = 'round'; ctx.stroke(); }
  function hartje(x, y, s, kl, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 1.6); ctx.bezierCurveTo(-3.2, -.6, -2.2, -3.4, 0, -1.7); ctx.bezierCurveTo(2.2, -3.4, 3.2, -.6, 0, 1.6); ctx.fillStyle = kl; ctx.fill(); ctx.restore(); }
  function ster(x, y, rr, kl) { ctx.beginPath(); for (let p = 0; p < 4; p++) { const h = p * Math.PI / 2; ctx.lineTo(x + Math.cos(h) * rr, y + Math.sin(h) * rr); ctx.lineTo(x + Math.cos(h + Math.PI / 4) * rr * .3, y + Math.sin(h + Math.PI / 4) * rr * .3); } ctx.closePath(); ctx.fillStyle = kl; ctx.fill(); }
  /** Iets dat telkens opnieuw opstijgt of valt: f loopt van 0 naar 1, n-de van aantal. */
  const cyclus = (t, ms, n, aantal) => ((t / ms) + n / aantal) % 1;

  function kroontje(x, y) {
    ctx.save(); ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#a07a10'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(x - 4.5, y); ctx.lineTo(x - 4.5, y - 4); ctx.lineTo(x - 2.2, y - 2); ctx.lineTo(x, y - 5.5); ctx.lineTo(x + 2.2, y - 2); ctx.lineTo(x + 4.5, y - 4); ctx.lineTo(x + 4.5, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    rond(x, y - 1.6, .9, '#e0483e');
    ctx.restore();
  }
  function gloed(sx, y) { const g = ctx.createRadialGradient(sx, y - 10, 2, sx, y - 10, 24); g.addColorStop(0, 'rgba(255,216,74,.45)'); g.addColorStop(1, 'rgba(255,216,74,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, y - 10, 24, 0, 7); ctx.fill(); }
  function glinster(sx, y, t) {
    ctx.save();
    for (let n = 0; n < 3; n++) {
      const f = cyclus(t, 1400, n, 3), a = n * 2.1 + t / 2000;
      ctx.globalAlpha = Math.sin(f * Math.PI); ster(sx + Math.cos(a) * 16, y - 14 + Math.sin(a) * 12 - f * 6, 3, '#ffd84a');
    }
    ctx.restore();
  }
  function halsband(x, y, kl, hanger) {
    ctx.save(); ctx.strokeStyle = kl; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y - 6, 5.2, Math.PI * .25, Math.PI * .75); ctx.stroke();
    if (hanger) { rond(x, y - .4, 1.6, hanger); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .5; ctx.stroke(); }
    ctx.restore();
  }
  function pootjes(k, sx, y, r, t, loopt, sok) {
    const st = loopt ? Math.sin(t / 90) * 1.6 : 0;
    for (const [dx, f] of [[-6, 1], [-2, -1], [3, 1], [7, -1]]) {
      ovaal(sx + r * dx + st * f, y - 1.5, 1.9, 2.6, tint(k, -.2), RAND);
      if (sok) ovaal(sx + r * dx + st * f, y - .2, 1.9, 1.2, sok);
    }
  }
  function klauwtjes(sx, y, kl) { for (const d of [-3, 3]) streep([[sx + d, y - 2], [sx + d, y + 2], [sx + d + 2, y + 3]], kl, 1.2); }
  function cape(o, kl) {
    const { sx, y, r, t } = o, w = Math.sin(t / (o.loopt ? 110 : 300)) * 2;
    vorm([[sx + r * 5, y - 17], [sx - r * 10, y - 15 + w], [sx - r * 12, y - 6 + w], [sx - r * 2, y - 8], [sx + r * 4, y - 12]], kl, 'rgba(0,0,0,.35)');
    ovaal(sx + r * 5, y - 16, 1.6, 1.6, '#ffd84a');
  }
  function vleugel(o, groot, kl, rand, traag) {
    const { sx, y, r, t } = o, fl = Math.sin(t / (traag ? 300 : 90)) * (groot ? 7 : 5), s = groot ? 1.55 : 1;
    vorm([[sx - r * 2, y - 10], [sx - r * (4 + 12 * s), y - 10 - 8 * s + fl], [sx - r * (2 + 10 * s), y - 7 + fl / 2], [sx + r * 3, y - 6]], kl, rand);
    return fl;
  }
  // standaard lijf en kop (zoals de dieren er al uitzagen)
  function romp(o, kl) { ovaal(o.sx, o.y - 8, 10, 7, kl || o.k, o.lv >= 8 ? 'rgba(0,0,0,.6)' : RAND); }
  function buik(o, kl) { ovaal(o.sx + o.r, o.y - 5, 6.5, 3, kl || tint(o.k, .35)); }
  function opLijf(o, teken) { ctx.save(); ctx.beginPath(); ctx.ellipse(o.sx, o.y - 8, 10, 7, 0, 0, 7); ctx.clip(); teken(); ctx.restore(); }
  function kop(o, kl) { ovaal(o.sx + o.r * 7, o.y - 15, 6.5, 6.5, kl || o.k, o.lv >= 8 ? 'rgba(0,0,0,.6)' : RAND); }
  function oog(o, glans) {
    const { sx, y, r } = o;
    rond(sx + r * 9, y - 16, 2.2, '#fff'); rond(sx + r * 9.5, y - 16, 1.1, '#111');
    if (glans) rond(sx + r * 9.9, y - 16.5, .45, '#fff');
  }
  function snavel(o, kl) { const { sx, y, r } = o; vorm([[sx + r * 12.5, y - 15], [sx + r * 15.8, y - 13.5], [sx + r * 12.5, y - 12.2]], kl || '#e8a33a'); }
  function stippen(o, kl, lijst) { opLijf(o, () => { for (const [dx, dy, rr] of lijst) rond(o.sx + o.r * dx, o.y + dy, rr || 1.4, kl); }); }

  /** Streepjesveren op het lijf (uil, feniks). */
  function veertjes(o, punten, kl, w) { const { sx, y } = o; opLijf(o, () => { for (const [dx, dy] of punten) streep([[sx + dx - 1.5, y + dy], [sx + dx, y + dy + 2], [sx + dx + 1.5, y + dy]], kl, w); }); }

  // ---------------------------------------------------------------- hond
  function hondPoten(o, donker) {
    const { sx, y, r, t } = o;
    ctx.strokeStyle = RAND; ctx.lineWidth = 1;
    const stap = o.loopt ? Math.sin(t / 90) * 2.2 : 0;
    ctx.fillStyle = donker;
    for (const [dx, f] of [[-7, 1], [-3, -1], [4, 1], [8, -1]]) ctx.fillRect(sx + r * dx - 1.4 + f * stap * r, y - 8, 2.8, 8);
  }
  function kwispelstaart(o) {
    const { k, sx, y, r, t } = o;
    const kw = Math.sin(t / (o.loopt ? 70 : 140)) * .5;
    ctx.save(); ctx.translate(sx - r * 9, y - 13); ctx.rotate(r * (-.9 + kw)); ovaal(0, -5, 2, 6.5, k, RAND); ctx.restore();
  }
  function hondLijf(o, pup, licht) {
    const { k, sx, y, r } = o;
    ovaal(sx, y - 12.5, pup ? 8.5 : 10.5, pup ? 5.5 : 6, k, RAND);
    if (o.lv >= 6) { ctx.save(); ctx.beginPath(); ctx.ellipse(sx, y - 12.5, 10.5, 6, 0, 0, 7); ctx.clip(); for (const [dx, dy, rr] of [[-5, -15, 2.6], [1, -13, 2], [5, -16, 1.8], [-1, -10, 1.4]]) rond(sx + r * dx, y + dy, rr, '#2a2220'); ctx.restore(); }
    ovaal(sx + r, y - 10, pup ? 5 : 6.5, 2.4, licht);
  }
  function hondCape(o) {
    const { sx, y, r, t } = o;
    const w = Math.sin(t / (o.loopt ? 110 : 300)) * 2;
    vorm([[sx + r * 6, y - 18], [sx - r * 8, y - 19 + w], [sx - r * 14, y - 12 + w], [sx - r * 11, y - 8 + w], [sx - r * 2, y - 12], [sx + r * 6, y - 14]], '#d0312d', 'rgba(0,0,0,.35)');
    ovaal(sx + r * 6, y - 16, 1.8, 1.8, '#ffd84a');
  }
  /** Kop met snuit en neus; geeft terug waar de kop zit. */
  function hondKop(o, pup, licht) {
    const { k, y, r } = o;
    const kx = o.sx + r * (pup ? 8 : 9.5), ky = y - (pup ? 19 : 20), kr = pup ? 6 : 5.6;
    ovaal(kx, ky, kr, kr, k, RAND);
    ovaal(kx + r * 5, ky + 2, 4, 2.8, licht, RAND);
    ovaal(kx + r * 8.4, ky + 1.2, 1.6, 1.3, '#1a1a1a');
    return { kx, ky, kr };
  }
  function hondBek(o, { kx, ky }) {
    const r = o.r;
    if (o.lv >= 5) {   // bot in zijn bek
      const bx = kx + r * 6.5, by = ky + 5.2;
      ctx.fillStyle = '#f6f1e4'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .6;
      ctx.fillRect(bx - 4, by - .9, 8, 1.8); ctx.strokeRect(bx - 4, by - .9, 8, 1.8);
      for (const dx of [-4, 4]) for (const dy of [-1.1, 1.1]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, 1.2, 0, 7); ctx.fill(); ctx.stroke(); }
    } else if (o.loopt || !o.wolk) ovaal(kx + r * 5.5, ky + 5, 1.3, 1.9, '#f07a8a');
  }
  function hondOor(o, { kx, ky }, donker, pup) {
    const { r, t, lv: niv } = o;
    ctx.save(); ctx.translate(kx - r * 2, ky - 3); ctx.rotate(r * (.35 + Math.sin(t / 260) * .08));
    ovaal(0, niv >= 3 ? 5 : 4, niv >= 3 ? 3.4 : 2.6, niv >= 3 ? 7 : 5.5, donker, RAND); ctx.restore();
    rond(kx + r * 2.2, ky - 1.5, pup ? 1.6 : 1.3, '#111'); rond(kx + r * 2.6, ky - 2, .5, '#fff');
  }
  function hondHalsband(o, { kx, ky }) {
    const { r, lv: niv } = o;
    ctx.strokeStyle = niv >= 7 ? '#c9302c' : '#3c78c8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(kx - r * 4.5, ky + 3.5); ctx.lineTo(kx - r * .5, ky + 5.5); ctx.stroke();
    if (niv >= 7) rond(kx - r * 2, ky + 7, 1.9, '#ffd84a');
  }

  // ---------------------------------------------------------------- kat
  function krulstaart(o) {
    const { k, sx, y, r, lv, t } = o;
    const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx - r * 9, by, bx - r * 6, by - 14 + kw, bx - r * 11, by - 18 + kw);
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4.2; ctx.stroke(); ctx.strokeStyle = k; ctx.lineWidth = 2.8; ctx.stroke();
    if (lv >= 6) { ctx.strokeStyle = tint(k, -.35); ctx.lineWidth = 2.8; ctx.setLineDash([1.6, 2.4]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  function katStrepen(o) { const { k, sx, y } = o; opLijf(o, () => { for (const d of [-6, -2, 2, 6]) streep([[sx + d, y - 16], [sx + d - 1.5, y - 9]], tint(k, -.38), 1.8); }); }
  /** Oortje (roze vanaf niveau 4, met pluimpje vanaf niveau 8). */
  function katOor(o) {
    const { k, sx, y, r, lv } = o;
    vorm([[sx + r * 3, y - 19], [sx + r * 5, y - 26], [sx + r * 8, y - 20]], tint(k, -.25));
    if (lv >= 4) vorm([[sx + r * 4.2, y - 19.5], [sx + r * 5.2, y - 24], [sx + r * 6.6, y - 20]], '#f4b6c6');
    if (lv >= 8) streep([[sx + r * 5, y - 26], [sx + r * 4.4, y - 30]], '#222', 1.2);
  }
  function katOgen(o) {
    const { sx, y, r } = o;
    if (o.lv >= 5) {   // groene kattenogen
      ovaal(sx + r * 9.3, y - 16, 2.4, 1.9, '#8ee04a', 'rgba(0,0,0,.5)');
      ovaal(sx + r * 9.5, y - 16, .55, 1.6, '#111'); rond(sx + r * 10, y - 16.7, .45, '#fff');
    } else oog(o, false);
  }
  function snorharen(o) {
    const { sx, y, r } = o;
    vorm([[sx + r * 12.6, y - 14.6], [sx + r * 13.6, y - 14.6], [sx + r * 13.1, y - 13.6]], '#f07a8a');
    for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 12, y - 13 + d * .6], [sx + r * 18, y - 13.5 + d * 1.6]], 'rgba(255,255,255,.85)', .5);
  }
  function negenLevens(o) {
    const { sx, y, t } = o;
    ctx.save();
    for (let n = 0; n < 3; n++) { const f = cyclus(t, 2200, n, 3); ctx.globalAlpha = Math.sin(f * Math.PI); hartje(sx + (n - 1) * 9, y - 30 - f * 10, 1, '#ff4d6d'); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- kikker
  /** Kikkervisje: eerst alleen een bolletje, dan een zwemstaart, dan achterpootjes. */
  function kikkervisje(o) {
    const { k, sx, y, r, lv, t } = o;
    const vis = tint(k, lv >= 3 ? -.25 : -.45), kw = Math.sin(t / 150) * 3;
    if (lv >= 2) {
      ctx.save(); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx - r * 4, y - 6); ctx.quadraticCurveTo(sx - r * 10, y - 6 - kw, sx - r * 15, y - 6 + kw);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = tint(vis, .25); ctx.lineWidth = 2.6; ctx.stroke();
      ctx.restore();
    }
    if (lv >= 3) for (const d of [-1, 1]) { streep([[sx - r * 2, y - 3], [sx - r * (4 + d), y + 1], [sx - r * (7 + d), y + 1.5]], vis, 1.6); }
    ovaal(sx + r, y - 7, 7, 5.5, vis, RAND);
    rond(sx + r * 4.6, y - 9, 1.8, '#fff'); rond(sx + r * 5, y - 9, 1, '#111');
  }
  function waterlelie(o) {
    const { sx, sy0 } = o;
    ctx.save(); ctx.fillStyle = '#3f9a4a'; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(sx, sy0 - 1, 15, 6, 0, .25, Math.PI * 2); ctx.lineTo(sx, sy0 - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let p = 0; p < 5; p++) ovaal(sx - 11 + Math.cos(p * 1.26) * 1.6, sy0 - 1.5 + Math.sin(p * 1.26) * .8, 1.6, .9, '#ff9ec4', null, p * 1.26);
    ctx.restore();
  }
  /** Stevige achterpoten om mee te springen, en voorpootjes. */
  function springpoten(o) {
    const { k, sx, y, r } = o;
    ovaal(sx - r * 7, y - 4, 5.5, 3.2, tint(k, -.15), RAND, r * .5);
    ovaal(sx - r * 10, y - 1, 4, 1.6, tint(k, -.15), RAND);
    ovaal(sx + r * 6, y - 1.2, 2.6, 1.3, tint(k, -.15), RAND);
  }
  function kikkerOgen(o) {
    const { k, sx, y, r } = o;
    if (o.lv >= 5) {   // grote bolle ogen bovenop de kop
      ovaal(sx + r * 7.5, y - 20.5, 3.4, 3.4, k, RAND);
      rond(sx + r * 8.2, y - 21, 2.4, '#fff'); rond(sx + r * 8.8, y - 21, 1.3, '#111'); rond(sx + r * 9.2, y - 21.6, .5, '#fff');
    } else oog(o, false);
  }
  /** Vliegje, en een tong die er af en toe uitschiet. */
  function vliegje(o) {
    const { sx, y, r, t } = o;
    const vx = sx + r * (19 + Math.cos(t / 210) * 4), vy = y - 22 + Math.sin(t / 130) * 4;
    ovaal(vx - 1.2, vy - 1.6, 1.4, .9, 'rgba(255,255,255,.85)'); ovaal(vx + 1.2, vy - 1.6, 1.4, .9, 'rgba(255,255,255,.85)');
    rond(vx, vy, 1.2, '#222');
    if ((t / 1000) % 4 < .25) streep([[sx + r * 12, y - 13], [sx + r * 20, y - 17]], '#ff5a7a', 1.6);
  }

  // ---------------------------------------------------------------- uil
  function uilStaart(o) {
    const { k, sx, y, r } = o;
    for (const d of [-2.5, 0, 2.5]) vorm([[sx - r * 7, y - 7], [sx - r * 18, y - 3 + d], [sx - r * 11, y - 5 + d]], d ? tint(k, -.45) : '#e9dcc4', 'rgba(0,0,0,.35)');
  }
  function oorpluimen(o) {
    const { k, sx, y, r } = o;
    vorm([[sx + r * 3.5, y - 19.5], [sx + r * 2.5, y - 26.5], [sx + r * 6.5, y - 21]], tint(k, -.3));
    vorm([[sx + r * 8, y - 21], [sx + r * 10, y - 27.5], [sx + r * 10.8, y - 19.8]], tint(k, -.3));
  }
  function uilOgen(o) {
    const { sx, y, r } = o;
    if (o.lv >= 5) { rond(sx + r * 9.6, y - 16, 3, '#ffcf2e'); rond(sx + r * 10.1, y - 16, 1.5, '#111'); rond(sx + r * 10.6, y - 16.6, .55, '#fff'); }
    else oog(o, false);
  }
  function leesbril(o) {
    const { sx, y, r } = o;
    ctx.save(); ctx.fillStyle = 'rgba(200,230,255,.3)'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(sx + r * 9.6, y - 16, 4, 0, 7); ctx.fill(); ctx.stroke();
    streep([[sx + r * 5.6, y - 16.5], [sx + r * 2, y - 18]], '#111', 1.3); ctx.restore();
  }
  /** Maantje dat met hem meevliegt. */
  function maantje(o) {
    const { sx, y, t } = o;
    const a = t / 2500, mx = sx + Math.cos(a) * 21, my = y - 27 + Math.sin(a) * 6;
    ctx.beginPath(); ctx.arc(mx, my, 4, -Math.PI / 2, Math.PI / 2); ctx.arc(mx - 1.6, my, Math.hypot(1.6, 4), Math.atan2(4, 1.6), -Math.atan2(4, 1.6), true); ctx.closePath();
    ctx.fillStyle = '#ffe58a'; ctx.fill();
    ctx.save(); ctx.globalAlpha = .6 + Math.sin(t / 300) * .4; ster(mx - 6, my - 4, 1.8, '#fff'); ster(mx + 6, my + 3, 1.4, '#fff'); ctx.restore();
  }

  // ---------------------------------------------------------------- feniks
  function vuurring(o) {
    const { sx, y, t } = o;
    ctx.save(); ctx.globalAlpha = .55 + Math.sin(t / 120) * .2; ctx.strokeStyle = '#ff8a1a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(sx, y - 11, 18, 20, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.1; ctx.setLineDash([3, 4]); ctx.lineDashOffset = -t / 30; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  /** Vleugels; vanaf niveau 8 vlammend. */
  function fenikVleugels(o) {
    const { sx, y, r } = o;
    if (o.lv >= 8) {
      const g = ctx.createLinearGradient(sx, y - 6, sx - r * 22, y - 26); g.addColorStop(0, '#ff5a14'); g.addColorStop(1, '#ffd84a');
      vleugel(o, true, g, 'rgba(160,40,0,.5)');
    } else vleugel(o, false, tint(o.k, -.2));
  }
  function vlammenstaart(o) {
    const { sx, y, r, t } = o;
    const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
    for (const [kl, l] of [['rgba(255,90,20,.85)', 26], ['rgba(255,200,40,.9)', 20]]) vorm([[bx, by + 1], [bx - r * l * .6, by - 8 + kw], [bx - r * l, by - 2 + kw], [bx - r * l * .5, by + 4]], kl);
    vorm([[sx - r * 8, y - 8], [sx - r * 20, y - 2], [sx - r * 9, y - 4]], 'rgba(255,200,40,.8)');
  }
  function vlammenkuif(o) {
    const { sx, y, r, t } = o;
    for (let j = 0; j < 3; j++) {
      const fl = Math.sin(t / 120 + j * 2) * 1.5, bx = sx + r * (3.5 + j * 2.5);
      vorm([[bx - r * 1.6, y - 19.5], [bx - r * 2.5, y - 26 - j * 1.5 + fl], [bx + r * 1.6, y - 20]], j === 1 ? '#ffd84a' : '#ff6a1a');
    }
  }
  /** Vonken die opstijgen. */
  function vonken(o) {
    const { sx, y, t } = o;
    ctx.save();
    for (let n = 0; n < 5; n++) { const f = cyclus(t, 1600, n, 5); ctx.globalAlpha = 1 - f; rond(sx + ((n * 13) % 22 - 11) + Math.sin(t / 200 + n) * 2, y - 6 - f * 28, 1.1, n % 2 ? '#ffd84a' : '#ff7a1a'); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- eenhoorn
  function eenhoornVleugels(o) {
    const { sx, y, r, t } = o;
    vleugel(o, false, '#fff', 'rgba(120,120,160,.6)', true);
    const fl = Math.sin(t / 300) * 5;
    for (const d of [0, 3, 6]) streep([[sx - r * (2 + d), y - 10 + d * .3], [sx - r * (7 + d), y - 16 + fl + d * .7]], 'rgba(150,170,220,.7)', .6);
  }
  function regenboogstaart(o) {
    const { sx, y, r, t } = o;
    const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
    ctx.save(); ctx.lineCap = 'round';
    for (const [kl, d] of [['#ff7eb6', 0], ['#ffd84a', 2], ['#7fd1ff', 4]]) { ctx.strokeStyle = kl; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(bx, by - 2 + d / 2); ctx.quadraticCurveTo(bx - r * 10, by - 6 + d + kw, bx - r * 12, by + 6 + d / 2 + kw); ctx.stroke(); }
    ctx.restore();
  }
  function glitterstippen(o) {
    const { sx, y, r, t } = o;
    stippen(o, 'rgba(255,126,182,.45)', [[-4, -10, 2.4], [3, -6, 2], [5, -11, 1.4]]);
    stippen(o, 'rgba(127,209,255,.45)', [[0, -12, 2], [-6, -6, 1.6]]);
    ctx.save(); ctx.globalAlpha = .6 + Math.sin(t / 250) * .4; ster(sx - r * 2, y - 9, 1.6, '#ffd84a'); ctx.restore();
  }
  function regenboogmanen(o) {
    const { sx, y, r } = o;
    ctx.save(); ctx.lineCap = 'round';
    [['#ff7eb6', 0], ['#ffd84a', 1], ['#7fd1ff', 2], ['#b48cff', 3]].forEach(([kl, j]) => streep([[sx + r * (6 - j * 1.1), y - 21.3 + j * .5], [sx + r * (1 - j * .8), y - 18 + j], [sx + r * (-1 - j * .6), y - 12.5 + j * .8]], kl, 1.7));
    ctx.restore();
  }
  /** Hoorn: eerst een stompje, vanaf niveau 4 een gouden hoorn, vanaf 8 glanzend. */
  function hoorn(o) {
    const { sx, y, r, lv, t } = o;
    if (lv < 4) { vorm([[sx + r * 7.5, y - 20.8], [sx + r * 8.8, y - 24.5], [sx + r * 9.6, y - 20.4]], '#ffd84a'); return; }
    vorm([[sx + r * 7, y - 21], [sx + r * 10, y - 31], [sx + r * 10, y - 20]], '#ffd84a', 'rgba(160,110,0,.6)');
    if (lv >= 8) { for (const f of [.3, .55, .8]) streep([[sx + r * (7.4 + f * 2.6), y - 20.6 - f * 10 + 1], [sx + r * (9.9), y - 20.6 - f * 10 - .3]], 'rgba(255,255,255,.85)', .6); ctx.save(); ctx.globalAlpha = .5 + Math.sin(t / 200) * .5; ster(sx + r * 10, y - 32, 2.6, '#fff'); ctx.restore(); }
  }
  function bloemenkrans(o) {
    const { sx, y, r } = o;
    for (const [dx, dy, kl] of [[3.5, -21, '#ff7eb6'], [5.6, -22, '#fff'], [1.8, -19.6, '#b48cff']]) {
      for (let p = 0; p < 5; p++) rond(sx + r * dx + Math.cos(p * 1.26) * 1.3, y + dy + Math.sin(p * 1.26) * 1.3, .9, kl);
      rond(sx + r * dx, y + dy, .7, '#ffd84a');
    }
  }

  // ---------------------------------------------------------------- konijn
  function konijnOren(o) {
    const { k, sx, y, r, lv, t } = o, oor = Math.sin(t / 500) * .12, lang = lv >= 8 ? 10 : 8;
    for (const [dx, h] of [[4, -.25], [8, .1]]) {
      ctx.save(); ctx.translate(sx + r * dx, y - 19); ctx.rotate(r * (h + oor));
      ovaal(0, -lang + 1, 2.6, lang, k, RAND); ovaal(0, -lang + 1, 1.2, lang - 2.5, '#f4b6c6');
      ctx.restore();
    }
  }
  function konijnSnor(o) { const { sx, y, r } = o; for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 12, y - 13.5 + d], [sx + r * 17, y - 14 + d * 2]], 'rgba(0,0,0,.45)', .6); }
  function wortel(o) {
    const { sx, y, r } = o;
    vorm([[sx + r * 11.5, y - 12.8], [sx + r * 19.5, y - 11.3], [sx + r * 11.5, y - 10.2]], '#ff8a1e', 'rgba(150,60,0,.5)');
    for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 11.5, y - 11.5], [sx + r * 9.5, y - 13 + d * 1.4]], '#3fae4a', 1);
  }
  /** Klavertje vier boven zijn kop. */
  function klavertje(o) {
    const { sx, y, r, t } = o;
    const kx = sx + r * 7, ky = y - 36 + Math.sin(t / 400) * 2;
    streep([[kx, ky], [kx + 1, ky + 4]], '#2e8a3a', .8);
    for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + t / 2500; hartje(kx + Math.sin(a) * 2.1, ky - Math.cos(a) * 2.1, .75, '#3fae4a', a); }
  }

  // ---------------------------------------------------------------- sterschildpad
  function schildpadPoten(o) {
    const { sx, y, lv } = o;
    for (const [px, py] of [[-7, -1], [7, -1], [-4, 1], [4, 1]]) { ovaal(sx + px, y + py - 1, lv >= 3 ? 3.6 : 2.4, lv >= 3 ? 3 : 2, '#b8a060', RAND); if (lv >= 3) for (const d of [-1.4, 0, 1.4]) rond(sx + px + d, y + py + 1.6, .55, '#3a2e17'); }
  }
  /** Kopje (met gele vlekjes vanaf 5 en een blaadje sla vanaf 4). */
  function schildpadKop(o, kp) {
    const { sx, y, r, lv } = o;
    ovaal(sx + r * (13 + kp), y - 5, 3.6, 3, '#b8a060', RAND);
    rond(sx + r * (14.5 + kp), y - 6, .9, '#111');
    if (lv >= 5) { rond(sx + r * (14.2 + kp), y - 6.4, .35, '#fff'); for (const [dx, dy] of [[-1.2, -7.2], [1, -3.6], [-2, -4.2]]) rond(sx + r * (13 + kp + dx), y + dy, .75, '#f2cf4a'); }
    if (lv >= 4) ovaal(sx + r * (17 + kp), y - 3.6, 2.4, 1.3, '#6cc24a', 'rgba(0,60,0,.4)', r * .4);   // blaadje sla
  }
  function schildVorm(sx, y) { ctx.beginPath(); ctx.ellipse(sx, y - 5, 11.5, 9, 0, Math.PI, 0); ctx.lineTo(sx + 11.5, y - 2); ctx.lineTo(sx - 11.5, y - 2); ctx.closePath(); }
  /** Schild: hoog en bol, donker met gele sterren. */
  function schild(o) {
    const { k, sx, y } = o;
    schildVorm(sx, y); ctx.fillStyle = k; ctx.fill(); ctx.strokeStyle = RAND; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#f2cf4a'; ctx.lineWidth = 1.1;
    for (const [cx, cy, n] of [[0, -10, 7], [-6.5, -6, 5], [6.5, -6, 5]]) {
      for (let a = 0; a < n; a++) { const h = a / n * Math.PI * 2; ctx.beginPath(); ctx.moveTo(sx + cx, y + cy); ctx.lineTo(sx + cx + Math.cos(h) * 3.4, y + cy + Math.sin(h) * 2.6); ctx.stroke(); }
      rond(sx + cx, y + cy, 1.2, '#f2cf4a');
    }
    streep([[sx - 11, y - 3], [sx + 11, y - 3]], 'rgba(242,207,74,.7)', 1.1);
  }
  function schildSterretjes(o) {
    const { sx, y } = o;
    for (const [cx, cy] of [[-9.5, -4.5], [9.5, -4.5], [-3.5, -13], [3.5, -13]]) { ctx.strokeStyle = '#f2cf4a'; ctx.lineWidth = .9; for (let a = 0; a < 5; a++) { const h = a / 5 * Math.PI * 2; streep([[sx + cx, y + cy], [sx + cx + Math.cos(h) * 2.2, y + cy + Math.sin(h) * 1.8]], '#f2cf4a', .9); } rond(sx + cx, y + cy, .8, '#f2cf4a'); }
  }
  function schildGlans(o) { const { sx, y } = o; schildVorm(sx, y); ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.save(); ctx.globalAlpha = .35; ovaal(sx - 4, y - 10, 3.5, 1.6, '#fff', null, -.5); ctx.restore(); }
  /** Mos en een bloemetje bovenop. */
  function mos(o) {
    const { sx, y } = o;
    for (const [dx, rr] of [[-3, 2.2], [0, 2.6], [3, 2]]) ovaal(sx + dx, y - 13.4, rr, 1.4, '#5aa84a');
    for (let p = 0; p < 5; p++) rond(sx + 1 + Math.cos(p * 1.26) * 1.4, y - 16.5 + Math.sin(p * 1.26) * 1.4, 1, '#fff');
    rond(sx + 1, y - 16.5, .8, '#ffd84a'); streep([[sx + 1, y - 15.4], [sx + .6, y - 13.6]], '#2e8a3a', .6);
  }

  // ---------------------------------------------------------------- slijmpje
  /** Baby-slijmpje dat achter hem aan hupt. */
  function babySlijm(o, kl) {
    const { sx, y, r, t } = o;
    const bx = sx - r * 17, by = y - Math.abs(Math.sin(t / 160)) * 3;
    ctx.beginPath(); ctx.ellipse(bx, by - 3.5, 5, 4, 0, Math.PI, 0); ctx.lineTo(bx + 5, by); ctx.lineTo(bx - 5, by); ctx.fillStyle = kl; ctx.fill();
    rond(bx + r * 1.2, by - 4, 1, '#fff'); rond(bx + r * 1.4, by - 4, .5, '#111');
  }
  function klein(o) { const { sx, y } = o, f = o.lv === 1 ? .6 : .75; ctx.translate(sx, y); ctx.scale(f, f); ctx.translate(-sx, -y); }
  function slijmStaart(o, kl) { const { sx, y, r, t } = o; ctx.beginPath(); ctx.moveTo(sx - r * 9, y - 2); ctx.quadraticCurveTo(sx - r * 16, y - 1 + Math.sin(t / 300) * 2, sx - r * 18, y - 5); ctx.lineTo(sx - r * 16, y); ctx.closePath(); ctx.fillStyle = o.lv >= 9 ? kl : 'rgba(127,224,122,.7)'; ctx.fill(); }
  function voelsprietjes(o, kl) {
    const { sx, y, r, t } = o;
    for (const d of [-1, 1]) {
      const w = Math.sin(t / 260 + d) * 1.5, ex = sx + r * (2 + d * 2.5) + w, ey = y - 21;
      streep([[sx + r * (1 + d * 2), y - 14], [ex, ey]], 'rgba(60,150,70,.9)', .9); rond(ex, ey, 1.4, kl);
    }
  }
  function slijmLijf(o, kl) { const { sx, y } = o, hup = o.hup || 0; ctx.beginPath(); ctx.ellipse(sx, y - 7, 11 + hup, 8 - hup / 2, 0, Math.PI, 0); ctx.lineTo(sx + 11, y); ctx.lineTo(sx - 11, y); ctx.fillStyle = kl; ctx.fill(); }
  function belletjes(o) { const { sx, y, t } = o; ctx.save(); ctx.globalAlpha = .7; for (let n = 0; n < 3; n++) { const f = cyclus(t, 2400, n, 3); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(sx + (n - 1) * 5, y - 2 - f * 9, .8 + f, 0, 7); ctx.stroke(); } ctx.restore(); }
  /** Oogjes (vanaf 4) en een glimlichtje (vanaf 5). */
  function slijmGezicht(o) {
    const { sx, y, r, lv } = o;
    if (lv >= 4) { for (const d of [2, 6]) rond(sx + r * d, y - 9, 2, '#fff'); for (const d of [2.5, 6.5]) rond(sx + r * d, y - 9, 1, '#111'); }
    if (lv >= 5) ovaal(sx - r * 4, y - 11, 3, 1.6, 'rgba(255,255,255,.5)', null, -.4);
  }

  // ---------------------------------------------------------------- robotje (y: hoogte, want vanaf niveau 8 zweeft hij)
  function robotStaart(o, y) { const { sx, r } = o; streep([[sx - r * 8, y - 6], [sx - r * 12, y - 3], [sx - r * 14, y - 10]], '#666', 1.4); rond(sx - r * 14, y - 10, 1.4, '#ffd84a'); }
  function raketvoetjes(o, y) {
    const { sx } = o;
    for (const dx of [-5, 5]) {
      const h = 3 + Math.random() * 2.5;
      vorm([[sx + dx - 1.8, y + 1], [sx + dx, y + 1 + h], [sx + dx + 1.8, y + 1]], '#ff9a2a'); vorm([[sx + dx - .9, y + 1], [sx + dx, y + 1 + h * .55], [sx + dx + .9, y + 1]], '#ffe14a');
    }
  }
  function robotVoetjes(o, y) { const { sx } = o; ctx.fillStyle = '#555'; ctx.fillRect(sx - 7, y - 2, 4, 2); ctx.fillRect(sx + 3, y - 2, 4, 2); }
  function grijparmpjes(o, y) {
    const { sx, t } = o;
    for (const d of [-1, 1]) {
      const a = Math.sin(t / 400 + d) * 2, hx = sx + d * 12, hy = y - 8 + a;
      streep([[sx + d * 8, y - 9], [hx, hy]], '#777', 1.4);
      streep([[hx, hy], [hx + d * 2, hy - 1.8]], '#555', 1); streep([[hx, hy], [hx + d * 2, hy + 1.8]], '#555', 1);
    }
  }
  function lampjes(o, y) { const { sx, t } = o, aan = Math.sin(t / 250) > 0; ctx.fillStyle = aan ? '#ff5a5a' : '#7a2a2a'; ctx.fillRect(sx - 4, y - 6, 2, 2); ctx.fillStyle = aan ? '#2a5a2a' : '#7fe07a'; ctx.fillRect(sx - 1, y - 6, 2, 2); ctx.fillStyle = '#ffd84a'; ctx.fillRect(sx + 2, y - 6, 2, 2); }
  /** Lijf met scherm; ogen vanaf 4, glans vanaf 5, lampjes vanaf 6. */
  function robotLijf(o, y) {
    const { k, sx, r, lv } = o;
    ctx.fillStyle = k; ctx.fillRect(sx - 8, y - 16, 16, 14); ctx.strokeStyle = RAND; ctx.lineWidth = lv >= 8 ? 1.2 : .8; ctx.strokeRect(sx - 8, y - 16, 16, 14);
    ctx.fillStyle = '#5ce1e6'; ctx.fillRect(sx - 5, y - 12, 10, 4);
    if (lv >= 4) { ctx.fillStyle = '#111'; ctx.fillRect(sx - 4 + r, y - 11.5, 2, 3); ctx.fillRect(sx + 2 + r, y - 11.5, 2, 3); }
    if (lv >= 5) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(sx - 7, y - 15, 3, 12); }
    if (lv >= 6) lampjes(o, y);
  }
  /** Antenne met lampje; vanaf niveau 7 een schotelantenne. */
  function robotAntenne(o, y) {
    const { sx, lv, t } = o;
    const licht = Math.sin(t / 300) > 0 || lv < 4 ? '#ff5a5a' : '#ffd84a';
    if (lv >= 7) {   // schotelantenne
      streep([[sx, y - 16], [sx, y - 19]], '#666', 1.2);
      ctx.save(); ctx.translate(sx, y - 21); ctx.rotate(Math.sin(t / 900) * .5);
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#c8d3e0'; ctx.fill(); ctx.strokeStyle = RAND; ctx.lineWidth = .7; ctx.stroke();
      streep([[0, 1.2], [0, -3]], '#666', .8); rond(0, -3.4, 1.4, licht);
      ctx.restore();
    } else { streep([[sx, y - 16], [sx, y - 22]], '#666', 1); rond(sx, y - 23, 2, licht); }
  }
  function hologram(o, y) {
    const { sx, t } = o;
    ctx.save(); ctx.strokeStyle = 'rgba(92,225,230,.8)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t / 40;
    ctx.beginPath(); ctx.ellipse(sx, y - 9, 16, 4.5, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = .5 + Math.sin(t / 300) * .3; hartje(sx + Math.cos(t / 600) * 16, y - 9 + Math.sin(t / 600) * 4.5, .7, '#5ce1e6');
    ctx.restore();
  }

  // ---------------------------------------------------------------- draakje en ijsdraak
  /** Vleugels; vanaf niveau 8 groot (ijsdraak: kristal). */
  function draakVleugels(o, ijs) {
    const { k, sx, y, r } = o;
    if (o.lv >= 8) {
      const fl = vleugel(o, true, ijs ? 'rgba(200,240,255,.8)' : tint(k, -.25), ijs ? 'rgba(80,160,200,.8)' : 'rgba(0,0,0,.45)');
      for (const d of [.35, .65]) streep([[sx - r * 2, y - 10], [sx - r * (4 + 18.6 * d), y - 10 - 12.4 * d + fl * d]], ijs ? 'rgba(255,255,255,.9)' : tint(k, -.45), .7);
    } else vleugel(o, false, tint(k, -.2));
  }
  function stekelstaart(o, ijs) {
    const { k, sx, y, r, t } = o;
    const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
    vorm([[bx, by - 3], [bx - r * 6, by + kw * .5], [bx - r * 12, by + kw], [bx - r * 17, by - 6 + kw], [bx - r * 12, by + 3], [bx - r * 6, by + 3], [bx, by + 2]], k);
    vorm([[bx - r * 17, by - 6 + kw], [bx - r * 21, by - 10 + kw], [bx - r * 19, by - 3 + kw]], ijs ? '#bff0ff' : '#ffd84a');
  }
  /** Rugstekels, of ijspegels. */
  function rugstekels(o, ijs) {
    const { sx, y, r } = o;
    for (const dx of [-6, -2, 2]) {
      if (ijs) vorm([[sx + r * dx - 1.4, y - 14], [sx + r * (dx - .5), y - 20], [sx + r * dx + 1.4, y - 14.5]], '#bff0ff', 'rgba(60,140,180,.7)');
      else vorm([[sx + r * dx - 2, y - 14], [sx + r * dx, y - 19], [sx + r * dx + 2, y - 14.5]], '#ffd84a', 'rgba(120,70,0,.5)');
    }
  }
  /** Sneeuwvlokjes (ijsdraak) of stippen op het lijf. */
  function draakHuid(o, ijs) {
    const { k, sx, y } = o;
    if (ijs) opLijf(o, () => { for (const [dx, dy] of [[-5, -10], [0, -12], [4, -9], [-1, -6]]) { for (let a = 0; a < 3; a++) { const h = a * Math.PI / 3; streep([[sx + dx - Math.cos(h) * 1.6, y + dy - Math.sin(h) * 1.6], [sx + dx + Math.cos(h) * 1.6, y + dy + Math.sin(h) * 1.6]], '#fff', .6); } } });
    else stippen(o, tint(k, -.3), [[-5, -11], [-1, -12], [3, -11], [-3, -8], [1, -9], [5, -7]]);
  }
  function hoorntjes(o, ijs) {
    const { sx, y, r } = o;
    vorm([[sx + r * 3.5, y - 19.5], [sx + r * .5, y - 25.5], [sx + r * 6, y - 21]], ijs ? '#bff0ff' : '#ffd84a', 'rgba(0,0,0,.3)');
    vorm([[sx + r * 6.5, y - 21.2], [sx + r * 5, y - 27], [sx + r * 8.6, y - 21.4]], ijs ? '#bff0ff' : '#ffd84a', 'rgba(0,0,0,.3)');
    rond(sx + r * 12.8, y - 14.6, .6, '#3a1a12');
  }
  /** Rookwolkjes, of ijzige adem. */
  function rookwolkjes(o, ijs) {
    const { sx, y, r, t } = o;
    ctx.save();
    for (let n = 0; n < 3; n++) { const f = cyclus(t, 1500, n, 3); ctx.globalAlpha = (1 - f) * .7; rond(sx + r * (14 + f * 10), y - 15 - f * 8, 1.4 + f * 2.6, ijs ? '#e6f8ff' : '#8a8a8a'); }
    ctx.restore();
  }
  function vuurspuwen(o) {
    const { sx, y, r, t } = o;
    const fl = Math.sin(t / 40) * 1.5;
    vorm([[sx + r * 13, y - 15.5], [sx + r * 30, y - 22 + fl], [sx + r * 33, y - 14], [sx + r * 30, y - 7 - fl], [sx + r * 13, y - 12.5]], 'rgba(255,110,20,.9)');
    vorm([[sx + r * 13, y - 14.8], [sx + r * 25, y - 18 + fl], [sx + r * 27, y - 14], [sx + r * 25, y - 10 - fl], [sx + r * 13, y - 13.2]], 'rgba(255,220,60,.95)');
  }
  /** Adem: vanaf 7 rook (of ijs), vanaf 9 spuwt het draakje af en toe vuur. */
  function draakAdem(o, ijs) {
    const { lv, t } = o;
    const vuur = lv >= 9 && !ijs && (t % 3200) / 3200 < .22;
    if (lv >= 7 && !vuur) rookwolkjes(o, ijs);
    if (vuur) vuurspuwen(o);
  }
  function sneeuwbui(o) {
    const { sx, y, t } = o;
    ctx.save();
    for (let n = 0; n < 7; n++) { const f = cyclus(t, 2600, n, 7); ctx.globalAlpha = Math.sin(f * Math.PI); ster(sx + ((n * 37) % 34 - 17) + Math.sin(t / 400 + n) * 2, y - 36 + f * 34, 1.6, '#fff'); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- per soort
  const SOORT = {
    hond(o) {
      const { k, sx, sy0: grond, lv: niv } = o;
      const pup = niv <= 3, sch = pup ? .82 : 1;
      ctx.save(); ctx.translate(sx, grond); ctx.scale(sch, sch); ctx.translate(-sx, -grond);
      const donker = tint(k, -.3), licht = tint(k, .35);
      hondPoten(o, donker);
      if (niv >= 2) kwispelstaart(o);
      hondLijf(o, pup, licht);   // met vlekken vanaf niveau 6
      if (niv >= 9) hondCape(o);   // superheldencape over zijn rug
      const kopje = hondKop(o, pup, licht);
      hondBek(o, kopje);
      hondOor(o, kopje, donker, pup);
      if (niv >= 4) hondHalsband(o, kopje);
      if (niv >= 10) kroontje(kopje.kx, kopje.ky - kopje.kr + 1);
      ctx.restore();
    },
    kat(o) {
      const { k, sx, y, r, lv, t } = o;
      if (lv >= 2) krulstaart(o);   // lange krulstaart
      if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt, '#fff');
      romp(o);
      if (lv >= 5) buik(o);
      if (lv >= 6) katStrepen(o);
      if (lv >= 7) halsband(sx + r * 6, y - 4, '#d33b3b', '#ffd84a');
      kop(o);
      katOor(o);
      katOgen(o);
      if (lv >= 4) snorharen(o);   // roze neusje en snorharen
      if (lv >= 9) negenLevens(o);   // negen levens: hartjes die opstijgen
      if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
    },
    kikker(o) {
      const { k, sx, y, r, lv } = o;
      if (lv <= 3) { kikkervisje(o); return; }
      if (lv >= 8 && !o.loopt) waterlelie(o);   // waterlelieblad
      if (lv >= 9) cape(o, '#d0312d');
      springpoten(o);
      romp(o); buik(o);
      if (lv >= 6) stippen(o, tint(k, -.4), [[-5, -11], [-1, -12], [3, -11], [-3, -8], [1, -9]]);
      kop(o);
      kikkerOgen(o);
      streep([[sx + r * 9, y - 12.5], [sx + r * 13, y - 13.3]], tint(k, -.45), .8);   // mond
      if (lv >= 7) vliegje(o);
      if (lv >= 10) kroontje(sx + r * 7, y - 24.5);
    },
    uil(o) {
      const { k, sx, y, r, lv } = o;
      vleugel(o, lv >= 8, tint(k, -.2), lv >= 8 ? RAND : null);
      if (lv >= 2) uilStaart(o);
      if (lv >= 3) klauwtjes(sx, y, '#d9a43a');
      romp(o); buik(o, tint(k, .3));
      if (lv >= 6) veertjes(o, [[-4, -9], [0, -10], [4, -9], [-2, -6], [2, -6]], tint(k, -.4), 1);
      kop(o);
      if (lv >= 4) oorpluimen(o);
      uilOgen(o);
      snavel(o);
      if (lv >= 7) leesbril(o);
      if (lv >= 9) maantje(o);
      if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
    },
    draakje(o) { draak(o, false); },
    ijsdraak(o) { draak(o, true); },
    feniks(o) {
      const { sx, y, r, lv } = o;
      if (lv >= 9) vuurring(o);   // vuurring om hem heen
      fenikVleugels(o);
      if (lv >= 2) vlammenstaart(o);
      if (lv >= 3) klauwtjes(sx, y, '#d9a43a');
      romp(o);
      if (lv >= 6) veertjes(o, [[-4, -9], [0, -10], [4, -9], [-2, -5], [2, -5]], '#ffd84a', 1.1);
      kop(o);
      if (lv >= 4) vlammenkuif(o);
      oog(o, lv >= 5);
      snavel(o, lv >= 5 ? '#ffd84a' : '#e8a33a');
      if (lv >= 7) vonken(o);
      if (lv >= 10) kroontje(sx + r * 5, y - 22);
    },
    eenhoorn(o) {
      const { k, sx, y, r, lv, t } = o;
      if (lv >= 9) eenhoornVleugels(o);   // vleugeltjes
      if (lv >= 2) regenboogstaart(o);
      if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt, '#ffd84a');
      romp(o);
      if (lv >= 6) glitterstippen(o);
      kop(o);
      if (lv >= 5) regenboogmanen(o);
      hoorn(o);
      if (lv >= 7) bloemenkrans(o);
      oog(o, lv >= 5);
      if (lv >= 10) kroontje(sx + r * 4.5, y - 21.5);
    },
    konijn(o) {
      const { k, sx, y, r, lv, t } = o;
      if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt);
      ovaal(sx - r, y - 8, 10, 7.5, k, RAND);
      if (lv >= 2) rond(sx - r * 11, y - 11, 4, '#fff');   // pluimstaartje
      ovaal(sx + r * 7, y - 15, 6, 6, k, RAND);
      konijnOren(o);
      rond(sx + r * 12.5, y - 14, 1.2, '#e88aa0');
      rond(sx + r * 9, y - 16.5, 1.3, '#111');
      if (lv >= 4) konijnSnor(o);
      if (lv >= 5) { ovaal(sx, y - 5, 6, 3, tint(k, .35)); rond(sx + r * 9.4, y - 17, .5, '#fff'); }
      if (lv >= 6) ovaal(sx - r * 3, y - 11, 3, 2, tint(k, -.25), null, .4);
      if (lv >= 7) wortel(o);   // wortel in zijn bek
      if (lv >= 9) klavertje(o);
      if (lv >= 10) kroontje(sx + r * 6, y - 21);
    },
    sterschildpad(o) {
      const { sx, y, r, lv, t } = o, kp = Math.sin(t / 700) * 1.5;
      ctx.save(); ctx.translate(sx, y); ctx.scale(1.25, 1.25); ctx.translate(-sx, -y);
      if (lv >= 2) vorm([[sx - r * 10, y - 4.5], [sx - r * 17, y - 2], [sx - r * 10, y - .5]], '#b8a060', RAND);
      schildpadPoten(o);
      schildpadKop(o, kp);
      schild(o);
      if (lv >= 6) schildSterretjes(o);
      if (lv >= 9) schildGlans(o);
      if (lv >= 7) mos(o);
      if (lv >= 10) kroontje(sx + r * (13 + kp), y - 8);
      ctx.restore();
    },
    slijmpje(o) {
      const { sx, y, lv, t } = o;
      const kl = lv >= 9 ? `hsla(${Math.round(t / 25) % 360},75%,62%,.85)` : 'rgba(127,224,122,.85)';
      if (lv >= 8) babySlijm(o, kl);
      ctx.save();
      if (lv <= 2) klein(o);
      if (lv >= 2) slijmStaart(o, kl);
      if (lv >= 7) voelsprietjes(o, kl);
      slijmLijf(o, kl);
      if (lv >= 6) belletjes(o);
      slijmGezicht(o);
      if (lv >= 10) kroontje(sx, y - 15);
      ctx.restore();
    },
    robotje(o) {
      const { sx, lv, t } = o, zweef = lv >= 8 ? 4 + Math.sin(t / 300) * 1.5 : 0, y = o.y - zweef;
      if (lv >= 2) robotStaart(o, y);
      if (lv >= 8) raketvoetjes(o, y);
      if (lv >= 3) robotVoetjes(o, y);
      if (lv >= 5) grijparmpjes(o, y);
      robotLijf(o, y);
      robotAntenne(o, y);
      if (lv >= 9) hologram(o, y);   // hologramring
      if (lv >= 10) kroontje(sx, y - (lv >= 7 ? 28 : 25));
    }
  };
  function draak(o, ijs) {
    const { k, sx, y, r, lv } = o;
    draakVleugels(o, ijs);
    if (lv >= 2) stekelstaart(o, ijs);
    if (lv >= 3) klauwtjes(sx, y, tint(k, -.45));
    if (lv >= 5) rugstekels(o, ijs);
    romp(o);
    if (lv >= 6) draakHuid(o, ijs);
    kop(o);
    if (lv >= 4) hoorntjes(o, ijs);
    oog(o, lv >= 5);
    draakAdem(o, ijs);
    if (lv >= 9 && ijs) sneeuwbui(o);
    if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
  }
  // onbekende soort: het eenvoudige dier van vroeger
  function standaard(o) {
    const { k, sx, y, r, lv, t } = o;
    if (lv >= 2) { const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9; ctx.save(); ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - r * 7, by - 6 + kw, bx - r * 9, by - 12 + kw); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = tint(k, -.1); ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); }
    if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt);
    romp(o); if (lv >= 5) buik(o); kop(o); oog(o, lv >= 5);
    if (lv >= 7) halsband(sx + r * 6, y - 4, '#d4a017', '#ffd84a');
    if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
  }
  /** Het hele dier: gloed (10), groter (8+), de soort zelf en glinsters (10). */
  function teken(o) {
    const { sx, y, sy0, lv, t } = o;
    ctx.save();
    if (lv >= 10) gloed(sx, y);
    if (lv >= 8) { ctx.translate(sx, sy0); ctx.scale(1.14, 1.14); ctx.translate(-sx, -sy0); }
    (SOORT[o.i] || standaard)(o);
    if (lv >= 10) glinster(sx, y, t);
    ctx.restore();
  }
  /** Tekenaar voor huisdieren op een willekeurige 2d-context (de wereld, of een los plaatje voor het dierblad).
      o = { i, k (kleur), sx, y (voeten, of hoogte als hij vliegt), sy0 (grond), r (1 = kijkt naar rechts, -1 = links), lv, t (ms), loopt, hup } */
  function dierTekenaar(c) {
    /** Teken op c; daarna staat het vorige canvas weer klaar (een dierblad-plaatje kan midden in de wereld getekend worden). */
    function tekenOp(o) { const vorig = ctx; ctx = c; try { teken(o); } finally { ctx = vorig; } }
    return { teken: tekenOp, vliegt: i => VLIEGERS.includes(i) };
  }
  /** Los plaatje van een huisdier op een niveau (dataURL), voor het dierblad. silhouet: alleen de vorm (nog niet bereikt). */
  const dierPlaatjes = {};
  /** Het dier op een nieuw canvas; geeft { cv, x }, of null als tekenen niet lukt. */
  function plaatjeTekenen(i, c, lv, px) {
    const dpr = Math.min(3, root.devicePixelRatio || 2), cv = document.createElement('canvas');
    cv.width = cv.height = Math.round(px * dpr);
    const x = cv.getContext('2d'); if (!x) return null;
    const f = px * dpr / 72; x.scale(f, f);   // tekenvlak van 72 × 72
    const DT = dierTekenaar(x), vliegt = DT.vliegt(i);
    try { DT.teken({ i, k: c.k || '#ccc', sx: vliegt ? 32 : 36, y: vliegt ? 50 : 62, sy0: 64, r: 1, lv: Math.max(1, Math.min(10, lv | 0)), t: 3300, loopt: false, hup: 0 }); } catch (e) { return null; }
    return { cv, x };
  }
  function alsDataUrl(cv) { try { return cv.toDataURL('image/png'); } catch (e) { return ''; } }
  function dierPlaatje(i, lv, px, silhouet) {
    px = px || 72;
    const key = i + '/' + lv + '/' + px + '/' + (silhouet ? 1 : 0);
    if (dierPlaatjes[key] != null) return dierPlaatjes[key];
    const c = W() && W().CAT[i];
    if (!c || typeof document === 'undefined') return '';
    const getekend = plaatjeTekenen(i, c, lv, px);
    if (!getekend) return '';
    const { cv, x } = getekend;
    if (silhouet) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(160,150,200,.42)'; x.fillRect(0, 0, cv.width, cv.height); }
    dierPlaatjes[key] = alsDataUrl(cv);
    return dierPlaatjes[key];
  }

  // ------------------------------------------------------------------ salto: het huisdier doet zijn baasje na
  /** Een rondje duurt even lang als bij het poppetje (teken-poppetje.js); het dier begint een fractie later en springt minder hoog. */
  const SALTO = { rondje: 1.5, later: 0.25, hoog: 22 };
  /** Salto van een huisdier: t = seconden sinds zijn baasje de salto begon, duur = hoe lang de emote duurt.
      Geeft { hoog (px boven de grond), hoek (radialen, 0 tot 2π) } of null als het dier (nog of weer) gewoon staat. */
  function saltoStand(t, duur) {
    const u = t - SALTO.later;
    if (!(u >= 0 && u < duur)) return null;
    const f = (u % SALTO.rondje) / SALTO.rondje;
    return { hoog: Math.sin(f * Math.PI) * SALTO.hoog, hoek: f * Math.PI * 2 };
  }

  /** Huisdieren in de wereld van teken.js: ctx, P (wereld → scherm) en opts ({ dierNiveau }) komen van daar. */
  function maak(ctx, P, opts) {
    /** Niveau van een huisdier (1–10) via app.js; bepaalt hoe ver hij in zijn groeipad is (evolutie). */
    function niveauVan(D) { try { return Math.max(1, Math.min(10, (opts.dierNiveau && opts.dierNiveau(D.eig, D.i)) | 0 || 1)); } catch (e) { return 1; } }
    const DT = dierTekenaar(ctx);
    /** Hoe hoog hij opspringt terwijl hij loopt. */
    function hupVan(D, t) {
      if (!D.loopt) return 0;
      return Math.abs(Math.sin(t / (D.i === 'konijn' ? 90 : 110))) * (D.i === 'sterschildpad' ? 1 : D.i === 'konijn' ? 7 : 4);
    }
    /** Wolkje met wat hij nodig heeft (eten, spelen, wassen) of hoe hij zich voelt. */
    function wolkje(tekst, sx, y, t) {
      const wy = y - 40 + Math.sin(t / 400) * 2;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(sx + 10, wy, 11, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx + 3, wy + 12, 2.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = '13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText(tekst, sx + 10, wy + 1);
    }
    /** salto (uit saltoStand, of niets): het dier draait een rondje in de lucht; de schaduw blijft op de grond. */
    function dier(s, salto) {
      const D = s.dier, c = W().CAT[D.i]; if (!c) return;
      if (D.richting) s = { richting: D.richting };
      const [sx, sy0] = P(D.fx + .5, D.fy + .5, D.z || 0), t = performance.now();
      const hup = hupVan(D, t), sy = sy0 - hup;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sx, sy0, 10, 5, 0, 0, 7); ctx.fill();
      const y = DT.vliegt(D.i) ? sy - 22 - Math.sin(t / 300) * 3 : sy;
      const r = s.richting || 1;
      if (salto) { const mid = y - 10; ctx.save(); ctx.translate(sx, mid - salto.hoog); ctx.rotate(-r * salto.hoek); ctx.translate(-sx, -mid); }
      DT.teken({ i: D.i, k: c.k || '#ccc', sx, y, sy0, r, lv: niveauVan(D), t, loopt: D.loopt, hup, wolk: D.wolk });
      if (salto) ctx.restore();
      if (D.wolk) wolkje(D.wolk, sx, y, t);
      D.raak = [sx - 16, y - 34, 32, sy0 - y + 40];
      D.kop = [sx, y - 30];
      ctx.restore();
    }
    return { dier };
  }

  root.W2KasteelDieren = { tint, dierTekenaar, dierPlaatje, maak, saltoStand, SALTO };
})(typeof window !== 'undefined' ? window : globalThis);
