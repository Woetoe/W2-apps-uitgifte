/* W2 Apps — Royal Lounge Castle: tekenen op een canvas, schuin van boven (isometrisch), in een eenvoudige pixel-stijl.

   window.W2KasteelTeken.maak(canvas, { avatar }) → tekenaar met:
     zaal(z)                  zaal laten zien (zie W2Kasteel.zaal)
     speler(id, v)            speler toevoegen of bijwerken: { naam, av, z (spullen), x, y, ik }
     loop(id, x, y)           speler naar tegel laten lopen (zoekt zelf een pad)
     weg(id)                  speler weghalen
     zeg(id, tekst)           tekstballon boven iemand
     spook(m)                 meubel dat je aan het neerzetten bent (half doorzichtig) of null
     raak(px, py)             wat zit er op dit punt: { soort: 'speler'|'meubel'|'tegel', ... } of null
     camera: sleep(dx, dy), zoom(f, px, py), volg(id)
   Tekent zelf met requestAnimationFrame. */
(function (root) {
  'use strict';
  const W = () => root.W2Kasteel;

  // ------------------------------------------------------------------ kleuren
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
  const VLOER = {
    steen: ['#7d7f8c', '#737583'], marmer: ['#d9d3c7', '#cdc6b8'], gras: ['#5aa04a', '#519545'], hout: ['#a8743f', '#9b6a38'],
    kerker: ['#4a4752', '#423f49'], tegel: ['#e6e1d6', '#3c3a44'], tapijt: ['#8a3a5a', '#7f3452'], ijs: ['#bfe6ff', '#acdcfa']
  };
  const WANDH = 2.6;

  // ------------------------------------------------------------------ huisdieren (met hun eigen groeipad)
  // Elk dier krijgt op niveau 2 een staart; daarna gaat elke soort zijn eigen kant op (zie GROEI in wereld.js).
  // Niveau 8: iedereen wordt groter; niveau 10: kroontje, gouden gloed en glinsters.
  const VLIEGERS = ['uil', 'draakje', 'feniks', 'ijsdraak'];
  /** Tekenaar voor huisdieren op een willekeurige 2d-context (de wereld, of een los plaatje voor het dierblad).
      o = { i, k (kleur), sx, y (voeten, of hoogte als hij vliegt), sy0 (grond), r (1 = kijkt naar rechts, -1 = links), lv, t (ms), loopt, hup } */
  function dierTekenaar(ctx) {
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

    // ---------------------------------------------------------------- per soort
    const SOORT = {
      hond(o) {
        const { k, sx, y, sy0: grond, r, lv: niv, t } = o;
        const pup = niv <= 3, sch = pup ? .82 : 1;
        ctx.save(); ctx.translate(sx, grond); ctx.scale(sch, sch); ctx.translate(-sx, -grond);
        const donker = tint(k, -.3), licht = tint(k, .35);
        ctx.strokeStyle = RAND; ctx.lineWidth = 1;
        const stap = o.loopt ? Math.sin(t / 90) * 2.2 : 0;
        ctx.fillStyle = donker;
        for (const [dx, f] of [[-7, 1], [-3, -1], [4, 1], [8, -1]]) ctx.fillRect(sx + r * dx - 1.4 + f * stap * r, y - 8, 2.8, 8);
        if (niv >= 2) {   // kwispelstaart
          const kw = Math.sin(t / (o.loopt ? 70 : 140)) * .5;
          ctx.save(); ctx.translate(sx - r * 9, y - 13); ctx.rotate(r * (-.9 + kw)); ovaal(0, -5, 2, 6.5, k, RAND); ctx.restore();
        }
        ovaal(sx, y - 12.5, pup ? 8.5 : 10.5, pup ? 5.5 : 6, k, RAND);
        if (niv >= 6) { ctx.save(); ctx.beginPath(); ctx.ellipse(sx, y - 12.5, 10.5, 6, 0, 0, 7); ctx.clip(); for (const [dx, dy, rr] of [[-5, -15, 2.6], [1, -13, 2], [5, -16, 1.8], [-1, -10, 1.4]]) rond(sx + r * dx, y + dy, rr, '#2a2220'); ctx.restore(); }
        ovaal(sx + r, y - 10, pup ? 5 : 6.5, 2.4, licht);
        if (niv >= 9) {   // superheldencape over zijn rug
          const w = Math.sin(t / (o.loopt ? 110 : 300)) * 2;
          vorm([[sx + r * 6, y - 18], [sx - r * 8, y - 19 + w], [sx - r * 14, y - 12 + w], [sx - r * 11, y - 8 + w], [sx - r * 2, y - 12], [sx + r * 6, y - 14]], '#d0312d', 'rgba(0,0,0,.35)');
          ovaal(sx + r * 6, y - 16, 1.8, 1.8, '#ffd84a');
        }
        const kx = sx + r * (pup ? 8 : 9.5), ky = y - (pup ? 19 : 20), kr = pup ? 6 : 5.6;
        ovaal(kx, ky, kr, kr, k, RAND);
        ovaal(kx + r * 5, ky + 2, 4, 2.8, licht, RAND);
        ovaal(kx + r * 8.4, ky + 1.2, 1.6, 1.3, '#1a1a1a');
        if (niv >= 5) {   // bot in zijn bek
          const bx = kx + r * 6.5, by = ky + 5.2;
          ctx.fillStyle = '#f6f1e4'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .6;
          ctx.fillRect(bx - 4, by - .9, 8, 1.8); ctx.strokeRect(bx - 4, by - .9, 8, 1.8);
          for (const dx of [-4, 4]) for (const dy of [-1.1, 1.1]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, 1.2, 0, 7); ctx.fill(); ctx.stroke(); }
        } else if (o.loopt || !o.wolk) ovaal(kx + r * 5.5, ky + 5, 1.3, 1.9, '#f07a8a');
        ctx.save(); ctx.translate(kx - r * 2, ky - 3); ctx.rotate(r * (.35 + Math.sin(t / 260) * .08));
        ovaal(0, niv >= 3 ? 5 : 4, niv >= 3 ? 3.4 : 2.6, niv >= 3 ? 7 : 5.5, donker, RAND); ctx.restore();
        rond(kx + r * 2.2, ky - 1.5, pup ? 1.6 : 1.3, '#111'); rond(kx + r * 2.6, ky - 2, .5, '#fff');
        if (niv >= 4) {
          ctx.strokeStyle = niv >= 7 ? '#c9302c' : '#3c78c8'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(kx - r * 4.5, ky + 3.5); ctx.lineTo(kx - r * .5, ky + 5.5); ctx.stroke();
          if (niv >= 7) rond(kx - r * 2, ky + 7, 1.9, '#ffd84a');
        }
        if (niv >= 10) kroontje(kx, ky - kr + 1);
        ctx.restore();
      },
      kat(o) {
        const { k, sx, y, r, lv, t } = o;
        if (lv >= 2) {   // lange krulstaart
          const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
          ctx.save(); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx - r * 9, by, bx - r * 6, by - 14 + kw, bx - r * 11, by - 18 + kw);
          ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4.2; ctx.stroke(); ctx.strokeStyle = k; ctx.lineWidth = 2.8; ctx.stroke();
          if (lv >= 6) { ctx.strokeStyle = tint(k, -.35); ctx.lineWidth = 2.8; ctx.setLineDash([1.6, 2.4]); ctx.stroke(); ctx.setLineDash([]); }
          ctx.restore();
        }
        if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt, '#fff');
        romp(o);
        if (lv >= 5) buik(o);
        if (lv >= 6) opLijf(o, () => { for (const d of [-6, -2, 2, 6]) streep([[sx + d, y - 16], [sx + d - 1.5, y - 9]], tint(k, -.38), 1.8); });
        if (lv >= 7) halsband(sx + r * 6, y - 4, '#d33b3b', '#ffd84a');
        kop(o);
        // oortje (met pluimpje vanaf niveau 8)
        vorm([[sx + r * 3, y - 19], [sx + r * 5, y - 26], [sx + r * 8, y - 20]], tint(k, -.25));
        if (lv >= 4) vorm([[sx + r * 4.2, y - 19.5], [sx + r * 5.2, y - 24], [sx + r * 6.6, y - 20]], '#f4b6c6');
        if (lv >= 8) streep([[sx + r * 5, y - 26], [sx + r * 4.4, y - 30]], '#222', 1.2);
        if (lv >= 5) {   // groene kattenogen
          ovaal(sx + r * 9.3, y - 16, 2.4, 1.9, '#8ee04a', 'rgba(0,0,0,.5)');
          ovaal(sx + r * 9.5, y - 16, .55, 1.6, '#111'); rond(sx + r * 10, y - 16.7, .45, '#fff');
        } else oog(o, false);
        if (lv >= 4) {   // roze neusje en snorharen
          vorm([[sx + r * 12.6, y - 14.6], [sx + r * 13.6, y - 14.6], [sx + r * 13.1, y - 13.6]], '#f07a8a');
          for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 12, y - 13 + d * .6], [sx + r * 18, y - 13.5 + d * 1.6]], 'rgba(255,255,255,.85)', .5);
        }
        if (lv >= 9) {   // negen levens: hartjes die opstijgen
          ctx.save();
          for (let n = 0; n < 3; n++) { const f = cyclus(t, 2200, n, 3); ctx.globalAlpha = Math.sin(f * Math.PI); hartje(sx + (n - 1) * 9, y - 30 - f * 10, 1, '#ff4d6d'); }
          ctx.restore();
        }
        if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
      },
      kikker(o) {
        const { k, sx, y, sy0, r, lv, t } = o;
        if (lv <= 3) {   // kikkervisje: eerst alleen een bolletje, dan een zwemstaart, dan achterpootjes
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
          return;
        }
        if (lv >= 8 && !o.loopt) {   // waterlelieblad
          ctx.save(); ctx.fillStyle = '#3f9a4a'; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(sx, sy0 - 1, 15, 6, 0, .25, Math.PI * 2); ctx.lineTo(sx, sy0 - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
          for (let p = 0; p < 5; p++) ovaal(sx - 11 + Math.cos(p * 1.26) * 1.6, sy0 - 1.5 + Math.sin(p * 1.26) * .8, 1.6, .9, '#ff9ec4', null, p * 1.26);
          ctx.restore();
        }
        if (lv >= 9) cape(o, '#d0312d');
        // stevige achterpoten om mee te springen, en voorpootjes
        ovaal(sx - r * 7, y - 4, 5.5, 3.2, tint(k, -.15), RAND, r * .5);
        ovaal(sx - r * 10, y - 1, 4, 1.6, tint(k, -.15), RAND);
        ovaal(sx + r * 6, y - 1.2, 2.6, 1.3, tint(k, -.15), RAND);
        romp(o); buik(o);
        if (lv >= 6) stippen(o, tint(k, -.4), [[-5, -11], [-1, -12], [3, -11], [-3, -8], [1, -9]]);
        kop(o);
        if (lv >= 5) {   // grote bolle ogen bovenop de kop
          ovaal(sx + r * 7.5, y - 20.5, 3.4, 3.4, k, RAND);
          rond(sx + r * 8.2, y - 21, 2.4, '#fff'); rond(sx + r * 8.8, y - 21, 1.3, '#111'); rond(sx + r * 9.2, y - 21.6, .5, '#fff');
        } else oog(o, false);
        streep([[sx + r * 9, y - 12.5], [sx + r * 13, y - 13.3]], tint(k, -.45), .8);   // mond
        if (lv >= 7) {   // vliegje + tong die er af en toe uitschiet
          const vx = sx + r * (19 + Math.cos(t / 210) * 4), vy = y - 22 + Math.sin(t / 130) * 4;
          ovaal(vx - 1.2, vy - 1.6, 1.4, .9, 'rgba(255,255,255,.85)'); ovaal(vx + 1.2, vy - 1.6, 1.4, .9, 'rgba(255,255,255,.85)');
          rond(vx, vy, 1.2, '#222');
          if ((t / 1000) % 4 < .25) streep([[sx + r * 12, y - 13], [sx + r * 20, y - 17]], '#ff5a7a', 1.6);
        }
        if (lv >= 10) kroontje(sx + r * 7, y - 24.5);
      },
      uil(o) {
        const { k, sx, y, r, lv, t } = o;
        vleugel(o, lv >= 8, tint(k, -.2), lv >= 8 ? RAND : null);
        if (lv >= 2) for (const d of [-2.5, 0, 2.5]) vorm([[sx - r * 7, y - 7], [sx - r * 18, y - 3 + d], [sx - r * 11, y - 5 + d]], d ? tint(k, -.45) : '#e9dcc4', 'rgba(0,0,0,.35)');
        if (lv >= 3) klauwtjes(sx, y, '#d9a43a');
        romp(o); buik(o, tint(k, .3));
        if (lv >= 6) opLijf(o, () => { for (const [dx, dy] of [[-4, -9], [0, -10], [4, -9], [-2, -6], [2, -6]]) streep([[sx + dx - 1.5, y + dy], [sx + dx, y + dy + 2], [sx + dx + 1.5, y + dy]], tint(k, -.4), 1); });
        kop(o);
        if (lv >= 4) {   // oorpluimen
          vorm([[sx + r * 3.5, y - 19.5], [sx + r * 2.5, y - 26.5], [sx + r * 6.5, y - 21]], tint(k, -.3));
          vorm([[sx + r * 8, y - 21], [sx + r * 10, y - 27.5], [sx + r * 10.8, y - 19.8]], tint(k, -.3));
        }
        if (lv >= 5) { rond(sx + r * 9.6, y - 16, 3, '#ffcf2e'); rond(sx + r * 10.1, y - 16, 1.5, '#111'); rond(sx + r * 10.6, y - 16.6, .55, '#fff'); }
        else oog(o, false);
        snavel(o);
        if (lv >= 7) {   // leesbrilletje
          ctx.save(); ctx.fillStyle = 'rgba(200,230,255,.3)'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(sx + r * 9.6, y - 16, 4, 0, 7); ctx.fill(); ctx.stroke();
          streep([[sx + r * 5.6, y - 16.5], [sx + r * 2, y - 18]], '#111', 1.3); ctx.restore();
        }
        if (lv >= 9) {   // maantje dat met hem meevliegt
          const a = t / 2500, mx = sx + Math.cos(a) * 21, my = y - 27 + Math.sin(a) * 6;
          ctx.beginPath(); ctx.arc(mx, my, 4, -Math.PI / 2, Math.PI / 2); ctx.arc(mx - 1.6, my, Math.hypot(1.6, 4), Math.atan2(4, 1.6), -Math.atan2(4, 1.6), true); ctx.closePath();
          ctx.fillStyle = '#ffe58a'; ctx.fill();
          ctx.save(); ctx.globalAlpha = .6 + Math.sin(t / 300) * .4; ster(mx - 6, my - 4, 1.8, '#fff'); ster(mx + 6, my + 3, 1.4, '#fff'); ctx.restore();
        }
        if (lv >= 10) kroontje(sx + r * 7, y - 21.5);
      },
      draakje(o) { draak(o, false); },
      ijsdraak(o) { draak(o, true); },
      feniks(o) {
        const { k, sx, y, r, lv, t } = o;
        if (lv >= 9) {   // vuurring om hem heen
          ctx.save(); ctx.globalAlpha = .55 + Math.sin(t / 120) * .2; ctx.strokeStyle = '#ff8a1a'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(sx, y - 11, 18, 20, 0, 0, 7); ctx.stroke();
          ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.1; ctx.setLineDash([3, 4]); ctx.lineDashOffset = -t / 30; ctx.stroke(); ctx.setLineDash([]);
          ctx.restore();
        }
        if (lv >= 8) {   // vlammende vleugels
          const g = ctx.createLinearGradient(sx, y - 6, sx - r * 22, y - 26); g.addColorStop(0, '#ff5a14'); g.addColorStop(1, '#ffd84a');
          vleugel(o, true, g, 'rgba(160,40,0,.5)');
        } else vleugel(o, false, tint(k, -.2));
        if (lv >= 2) {   // vlammenstaart
          const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
          for (const [kl, l] of [['rgba(255,90,20,.85)', 26], ['rgba(255,200,40,.9)', 20]]) vorm([[bx, by + 1], [bx - r * l * .6, by - 8 + kw], [bx - r * l, by - 2 + kw], [bx - r * l * .5, by + 4]], kl);
          vorm([[sx - r * 8, y - 8], [sx - r * 20, y - 2], [sx - r * 9, y - 4]], 'rgba(255,200,40,.8)');
        }
        if (lv >= 3) klauwtjes(sx, y, '#d9a43a');
        romp(o);
        if (lv >= 6) opLijf(o, () => { for (const [dx, dy] of [[-4, -9], [0, -10], [4, -9], [-2, -5], [2, -5]]) streep([[sx + dx - 1.5, y + dy], [sx + dx, y + dy + 2], [sx + dx + 1.5, y + dy]], '#ffd84a', 1.1); });
        kop(o);
        if (lv >= 4) for (let j = 0; j < 3; j++) {   // vlammenkuif
          const fl = Math.sin(t / 120 + j * 2) * 1.5, bx = sx + r * (3.5 + j * 2.5);
          vorm([[bx - r * 1.6, y - 19.5], [bx - r * 2.5, y - 26 - j * 1.5 + fl], [bx + r * 1.6, y - 20]], j === 1 ? '#ffd84a' : '#ff6a1a');
        }
        oog(o, lv >= 5);
        snavel(o, lv >= 5 ? '#ffd84a' : '#e8a33a');
        if (lv >= 7) {   // vonken die opstijgen
          ctx.save();
          for (let n = 0; n < 5; n++) { const f = cyclus(t, 1600, n, 5); ctx.globalAlpha = 1 - f; rond(sx + ((n * 13) % 22 - 11) + Math.sin(t / 200 + n) * 2, y - 6 - f * 28, 1.1, n % 2 ? '#ffd84a' : '#ff7a1a'); }
          ctx.restore();
        }
        if (lv >= 10) kroontje(sx + r * 5, y - 22);
      },
      eenhoorn(o) {
        const { k, sx, y, r, lv, t } = o;
        if (lv >= 9) {   // vleugeltjes
          vleugel(o, false, '#fff', 'rgba(120,120,160,.6)', true);
          const fl = Math.sin(t / 300) * 5;
          for (const d of [0, 3, 6]) streep([[sx - r * (2 + d), y - 10 + d * .3], [sx - r * (7 + d), y - 16 + fl + d * .7]], 'rgba(150,170,220,.7)', .6);
        }
        if (lv >= 2) {   // regenboogstaart
          const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
          ctx.save(); ctx.lineCap = 'round';
          for (const [kl, d] of [['#ff7eb6', 0], ['#ffd84a', 2], ['#7fd1ff', 4]]) { ctx.strokeStyle = kl; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(bx, by - 2 + d / 2); ctx.quadraticCurveTo(bx - r * 10, by - 6 + d + kw, bx - r * 12, by + 6 + d / 2 + kw); ctx.stroke(); }
          ctx.restore();
        }
        if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt, '#ffd84a');
        romp(o);
        if (lv >= 6) {   // glitterstippen
          stippen(o, 'rgba(255,126,182,.45)', [[-4, -10, 2.4], [3, -6, 2], [5, -11, 1.4]]);
          stippen(o, 'rgba(127,209,255,.45)', [[0, -12, 2], [-6, -6, 1.6]]);
          ctx.save(); ctx.globalAlpha = .6 + Math.sin(t / 250) * .4; ster(sx - r * 2, y - 9, 1.6, '#ffd84a'); ctx.restore();
        }
        kop(o);
        if (lv >= 5) {   // regenboogmanen
          ctx.save(); ctx.lineCap = 'round';
          [['#ff7eb6', 0], ['#ffd84a', 1], ['#7fd1ff', 2], ['#b48cff', 3]].forEach(([kl, j]) => streep([[sx + r * (6 - j * 1.1), y - 21.3 + j * .5], [sx + r * (1 - j * .8), y - 18 + j], [sx + r * (-1 - j * .6), y - 12.5 + j * .8]], kl, 1.7));
          ctx.restore();
        }
        // hoorn: eerst een stompje, vanaf niveau 4 een gouden hoorn, vanaf 8 glanzend
        if (lv >= 4) {
          vorm([[sx + r * 7, y - 21], [sx + r * 10, y - 31], [sx + r * 10, y - 20]], '#ffd84a', 'rgba(160,110,0,.6)');
          if (lv >= 8) { for (const f of [.3, .55, .8]) streep([[sx + r * (7.4 + f * 2.6), y - 20.6 - f * 10 + 1], [sx + r * (9.9), y - 20.6 - f * 10 - .3]], 'rgba(255,255,255,.85)', .6); ctx.save(); ctx.globalAlpha = .5 + Math.sin(t / 200) * .5; ster(sx + r * 10, y - 32, 2.6, '#fff'); ctx.restore(); }
        } else vorm([[sx + r * 7.5, y - 20.8], [sx + r * 8.8, y - 24.5], [sx + r * 9.6, y - 20.4]], '#ffd84a');
        if (lv >= 7) for (const [dx, dy, kl] of [[3.5, -21, '#ff7eb6'], [5.6, -22, '#fff'], [1.8, -19.6, '#b48cff']]) {   // bloemenkransje
          for (let p = 0; p < 5; p++) rond(sx + r * dx + Math.cos(p * 1.26) * 1.3, y + dy + Math.sin(p * 1.26) * 1.3, .9, kl);
          rond(sx + r * dx, y + dy, .7, '#ffd84a');
        }
        oog(o, lv >= 5);
        if (lv >= 10) kroontje(sx + r * 4.5, y - 21.5);
      },
      konijn(o) {
        const { k, sx, y, r, lv, t } = o, oor = Math.sin(t / 500) * .12, lang = lv >= 8 ? 10 : 8;
        if (lv >= 3) pootjes(k, sx, y, r, t, o.loopt);
        ovaal(sx - r, y - 8, 10, 7.5, k, RAND);
        if (lv >= 2) rond(sx - r * 11, y - 11, 4, '#fff');   // pluimstaartje
        ovaal(sx + r * 7, y - 15, 6, 6, k, RAND);
        for (const [dx, h] of [[4, -.25], [8, .1]]) {
          ctx.save(); ctx.translate(sx + r * dx, y - 19); ctx.rotate(r * (h + oor));
          ovaal(0, -lang + 1, 2.6, lang, k, RAND); ovaal(0, -lang + 1, 1.2, lang - 2.5, '#f4b6c6');
          ctx.restore();
        }
        rond(sx + r * 12.5, y - 14, 1.2, '#e88aa0');
        rond(sx + r * 9, y - 16.5, 1.3, '#111');
        if (lv >= 4) for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 12, y - 13.5 + d], [sx + r * 17, y - 14 + d * 2]], 'rgba(0,0,0,.45)', .6);
        if (lv >= 5) { ovaal(sx, y - 5, 6, 3, tint(k, .35)); rond(sx + r * 9.4, y - 17, .5, '#fff'); }
        if (lv >= 6) ovaal(sx - r * 3, y - 11, 3, 2, tint(k, -.25), null, .4);
        if (lv >= 7) {   // wortel in zijn bek
          vorm([[sx + r * 11.5, y - 12.8], [sx + r * 19.5, y - 11.3], [sx + r * 11.5, y - 10.2]], '#ff8a1e', 'rgba(150,60,0,.5)');
          for (const d of [-1.2, 0, 1.2]) streep([[sx + r * 11.5, y - 11.5], [sx + r * 9.5, y - 13 + d * 1.4]], '#3fae4a', 1);
        }
        if (lv >= 9) {   // klavertje vier boven zijn kop
          const kx = sx + r * 7, ky = y - 36 + Math.sin(t / 400) * 2;
          streep([[kx, ky], [kx + 1, ky + 4]], '#2e8a3a', .8);
          for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + t / 2500; hartje(kx + Math.sin(a) * 2.1, ky - Math.cos(a) * 2.1, .75, '#3fae4a', a); }
        }
        if (lv >= 10) kroontje(sx + r * 6, y - 21);
      },
      sterschildpad(o) {
        const { k, sx, y, r, lv, t } = o, kp = Math.sin(t / 700) * 1.5;
        ctx.save(); ctx.translate(sx, y); ctx.scale(1.25, 1.25); ctx.translate(-sx, -y);
        if (lv >= 2) vorm([[sx - r * 10, y - 4.5], [sx - r * 17, y - 2], [sx - r * 10, y - .5]], '#b8a060', RAND);
        for (const [px, py] of [[-7, -1], [7, -1], [-4, 1], [4, 1]]) { ovaal(sx + px, y + py - 1, lv >= 3 ? 3.6 : 2.4, lv >= 3 ? 3 : 2, '#b8a060', RAND); if (lv >= 3) for (const d of [-1.4, 0, 1.4]) rond(sx + px + d, y + py + 1.6, .55, '#3a2e17'); }
        ovaal(sx + r * (13 + kp), y - 5, 3.6, 3, '#b8a060', RAND);
        rond(sx + r * (14.5 + kp), y - 6, .9, '#111');
        if (lv >= 5) { rond(sx + r * (14.2 + kp), y - 6.4, .35, '#fff'); for (const [dx, dy] of [[-1.2, -7.2], [1, -3.6], [-2, -4.2]]) rond(sx + r * (13 + kp + dx), y + dy, .75, '#f2cf4a'); }
        if (lv >= 4) ovaal(sx + r * (17 + kp), y - 3.6, 2.4, 1.3, '#6cc24a', 'rgba(0,60,0,.4)', r * .4);   // blaadje sla
        // schild: hoog en bol, donker met gele sterren
        const schild = () => { ctx.beginPath(); ctx.ellipse(sx, y - 5, 11.5, 9, 0, Math.PI, 0); ctx.lineTo(sx + 11.5, y - 2); ctx.lineTo(sx - 11.5, y - 2); ctx.closePath(); };
        schild(); ctx.fillStyle = k; ctx.fill(); ctx.strokeStyle = RAND; ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = '#f2cf4a'; ctx.lineWidth = 1.1;
        for (const [cx, cy, n] of [[0, -10, 7], [-6.5, -6, 5], [6.5, -6, 5]]) {
          for (let a = 0; a < n; a++) { const h = a / n * Math.PI * 2; ctx.beginPath(); ctx.moveTo(sx + cx, y + cy); ctx.lineTo(sx + cx + Math.cos(h) * 3.4, y + cy + Math.sin(h) * 2.6); ctx.stroke(); }
          rond(sx + cx, y + cy, 1.2, '#f2cf4a');
        }
        streep([[sx - 11, y - 3], [sx + 11, y - 3]], 'rgba(242,207,74,.7)', 1.1);
        if (lv >= 6) for (const [cx, cy] of [[-9.5, -4.5], [9.5, -4.5], [-3.5, -13], [3.5, -13]]) { ctx.strokeStyle = '#f2cf4a'; ctx.lineWidth = .9; for (let a = 0; a < 5; a++) { const h = a / 5 * Math.PI * 2; streep([[sx + cx, y + cy], [sx + cx + Math.cos(h) * 2.2, y + cy + Math.sin(h) * 1.8]], '#f2cf4a', .9); } rond(sx + cx, y + cy, .8, '#f2cf4a'); }
        if (lv >= 9) { schild(); ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.save(); ctx.globalAlpha = .35; ovaal(sx - 4, y - 10, 3.5, 1.6, '#fff', null, -.5); ctx.restore(); }
        if (lv >= 7) {   // mos en een bloemetje bovenop
          for (const [dx, rr] of [[-3, 2.2], [0, 2.6], [3, 2]]) ovaal(sx + dx, y - 13.4, rr, 1.4, '#5aa84a');
          for (let p = 0; p < 5; p++) rond(sx + 1 + Math.cos(p * 1.26) * 1.4, y - 16.5 + Math.sin(p * 1.26) * 1.4, 1, '#fff');
          rond(sx + 1, y - 16.5, .8, '#ffd84a'); streep([[sx + 1, y - 15.4], [sx + .6, y - 13.6]], '#2e8a3a', .6);
        }
        if (lv >= 10) kroontje(sx + r * (13 + kp), y - 8);
        ctx.restore();
      },
      slijmpje(o) {
        const { sx, y, r, lv, t } = o, hup = o.hup || 0;
        const kl = lv >= 9 ? `hsla(${Math.round(t / 25) % 360},75%,62%,.85)` : 'rgba(127,224,122,.85)';
        if (lv >= 8) {   // baby-slijmpje dat achter hem aan hupt
          const bx = sx - r * 17, by = y - Math.abs(Math.sin(t / 160)) * 3;
          ctx.beginPath(); ctx.ellipse(bx, by - 3.5, 5, 4, 0, Math.PI, 0); ctx.lineTo(bx + 5, by); ctx.lineTo(bx - 5, by); ctx.fillStyle = kl; ctx.fill();
          rond(bx + r * 1.2, by - 4, 1, '#fff'); rond(bx + r * 1.4, by - 4, .5, '#111');
        }
        ctx.save();
        if (lv <= 2) { const f = lv === 1 ? .6 : .75; ctx.translate(sx, y); ctx.scale(f, f); ctx.translate(-sx, -y); }
        if (lv >= 2) { ctx.beginPath(); ctx.moveTo(sx - r * 9, y - 2); ctx.quadraticCurveTo(sx - r * 16, y - 1 + Math.sin(t / 300) * 2, sx - r * 18, y - 5); ctx.lineTo(sx - r * 16, y); ctx.closePath(); ctx.fillStyle = lv >= 9 ? kl : 'rgba(127,224,122,.7)'; ctx.fill(); }
        if (lv >= 7) for (const d of [-1, 1]) {   // voelsprietjes
          const w = Math.sin(t / 260 + d) * 1.5, ex = sx + r * (2 + d * 2.5) + w, ey = y - 21;
          streep([[sx + r * (1 + d * 2), y - 14], [ex, ey]], 'rgba(60,150,70,.9)', .9); rond(ex, ey, 1.4, kl);
        }
        ctx.beginPath(); ctx.ellipse(sx, y - 7, 11 + hup, 8 - hup / 2, 0, Math.PI, 0); ctx.lineTo(sx + 11, y); ctx.lineTo(sx - 11, y); ctx.fillStyle = kl; ctx.fill();
        if (lv >= 6) { ctx.save(); ctx.globalAlpha = .7; for (let n = 0; n < 3; n++) { const f = cyclus(t, 2400, n, 3); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(sx + (n - 1) * 5, y - 2 - f * 9, .8 + f, 0, 7); ctx.stroke(); } ctx.restore(); }
        if (lv >= 4) { for (const d of [2, 6]) rond(sx + r * d, y - 9, 2, '#fff'); for (const d of [2.5, 6.5]) rond(sx + r * d, y - 9, 1, '#111'); }
        if (lv >= 5) ovaal(sx - r * 4, y - 11, 3, 1.6, 'rgba(255,255,255,.5)', null, -.4);
        if (lv >= 10) kroontje(sx, y - 15);
        ctx.restore();
      },
      robotje(o) {
        const { k, sx, r, lv, t } = o, zweef = lv >= 8 ? 4 + Math.sin(t / 300) * 1.5 : 0, y = o.y - zweef;
        if (lv >= 2) { streep([[sx - r * 8, y - 6], [sx - r * 12, y - 3], [sx - r * 14, y - 10]], '#666', 1.4); rond(sx - r * 14, y - 10, 1.4, '#ffd84a'); }
        if (lv >= 8) for (const dx of [-5, 5]) {   // raketvoetjes
          const h = 3 + Math.random() * 2.5;
          vorm([[sx + dx - 1.8, y + 1], [sx + dx, y + 1 + h], [sx + dx + 1.8, y + 1]], '#ff9a2a'); vorm([[sx + dx - .9, y + 1], [sx + dx, y + 1 + h * .55], [sx + dx + .9, y + 1]], '#ffe14a');
        }
        if (lv >= 3) { ctx.fillStyle = '#555'; ctx.fillRect(sx - 7, y - 2, 4, 2); ctx.fillRect(sx + 3, y - 2, 4, 2); }
        if (lv >= 5) for (const d of [-1, 1]) {   // grijparmpjes
          const a = Math.sin(t / 400 + d) * 2, hx = sx + d * 12, hy = y - 8 + a;
          streep([[sx + d * 8, y - 9], [hx, hy]], '#777', 1.4);
          streep([[hx, hy], [hx + d * 2, hy - 1.8]], '#555', 1); streep([[hx, hy], [hx + d * 2, hy + 1.8]], '#555', 1);
        }
        ctx.fillStyle = k; ctx.fillRect(sx - 8, y - 16, 16, 14); ctx.strokeStyle = RAND; ctx.lineWidth = lv >= 8 ? 1.2 : .8; ctx.strokeRect(sx - 8, y - 16, 16, 14);
        ctx.fillStyle = '#5ce1e6'; ctx.fillRect(sx - 5, y - 12, 10, 4);
        if (lv >= 4) { ctx.fillStyle = '#111'; ctx.fillRect(sx - 4 + r, y - 11.5, 2, 3); ctx.fillRect(sx + 2 + r, y - 11.5, 2, 3); }
        if (lv >= 5) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(sx - 7, y - 15, 3, 12); }
        if (lv >= 6) { const aan = Math.sin(t / 250) > 0; ctx.fillStyle = aan ? '#ff5a5a' : '#7a2a2a'; ctx.fillRect(sx - 4, y - 6, 2, 2); ctx.fillStyle = aan ? '#2a5a2a' : '#7fe07a'; ctx.fillRect(sx - 1, y - 6, 2, 2); ctx.fillStyle = '#ffd84a'; ctx.fillRect(sx + 2, y - 6, 2, 2); }
        const licht = Math.sin(t / 300) > 0 || lv < 4 ? '#ff5a5a' : '#ffd84a';
        if (lv >= 7) {   // schotelantenne
          streep([[sx, y - 16], [sx, y - 19]], '#666', 1.2);
          ctx.save(); ctx.translate(sx, y - 21); ctx.rotate(Math.sin(t / 900) * .5);
          ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#c8d3e0'; ctx.fill(); ctx.strokeStyle = RAND; ctx.lineWidth = .7; ctx.stroke();
          streep([[0, 1.2], [0, -3]], '#666', .8); rond(0, -3.4, 1.4, licht);
          ctx.restore();
        } else { streep([[sx, y - 16], [sx, y - 22]], '#666', 1); rond(sx, y - 23, 2, licht); }
        if (lv >= 9) {   // hologramring
          ctx.save(); ctx.strokeStyle = 'rgba(92,225,230,.8)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t / 40;
          ctx.beginPath(); ctx.ellipse(sx, y - 9, 16, 4.5, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = .5 + Math.sin(t / 300) * .3; hartje(sx + Math.cos(t / 600) * 16, y - 9 + Math.sin(t / 600) * 4.5, .7, '#5ce1e6');
          ctx.restore();
        }
        if (lv >= 10) kroontje(sx, y - (lv >= 7 ? 28 : 25));
      }
    };
    function draak(o, ijs) {
      const { k, sx, y, r, lv, t } = o, acc = ijs ? '#e8fbff' : '#ffd84a';
      if (lv >= 8) {   // grote vleugels (ijsdraak: kristal)
        const fl = vleugel(o, true, ijs ? 'rgba(200,240,255,.8)' : tint(k, -.25), ijs ? 'rgba(80,160,200,.8)' : 'rgba(0,0,0,.45)');
        for (const d of [.35, .65]) streep([[sx - r * 2, y - 10], [sx - r * (4 + 18.6 * d), y - 10 - 12.4 * d + fl * d]], ijs ? 'rgba(255,255,255,.9)' : tint(k, -.45), .7);
      } else vleugel(o, false, tint(k, -.2));
      if (lv >= 2) {   // stekelstaart
        const kw = Math.sin(t / 450) * 2, bx = sx - r * 9, by = y - 9;
        vorm([[bx, by - 3], [bx - r * 6, by + kw * .5], [bx - r * 12, by + kw], [bx - r * 17, by - 6 + kw], [bx - r * 12, by + 3], [bx - r * 6, by + 3], [bx, by + 2]], k);
        vorm([[bx - r * 17, by - 6 + kw], [bx - r * 21, by - 10 + kw], [bx - r * 19, by - 3 + kw]], ijs ? '#bff0ff' : acc);
      }
      if (lv >= 3) klauwtjes(sx, y, tint(k, -.45));
      if (lv >= 5) for (const dx of [-6, -2, 2]) {   // rugstekels / ijspegels
        if (ijs) vorm([[sx + r * dx - 1.4, y - 14], [sx + r * (dx - .5), y - 20], [sx + r * dx + 1.4, y - 14.5]], '#bff0ff', 'rgba(60,140,180,.7)');
        else vorm([[sx + r * dx - 2, y - 14], [sx + r * dx, y - 19], [sx + r * dx + 2, y - 14.5]], acc, 'rgba(120,70,0,.5)');
      }
      romp(o);
      if (lv >= 6) {
        if (ijs) opLijf(o, () => { for (const [dx, dy] of [[-5, -10], [0, -12], [4, -9], [-1, -6]]) { for (let a = 0; a < 3; a++) { const h = a * Math.PI / 3; streep([[sx + dx - Math.cos(h) * 1.6, y + dy - Math.sin(h) * 1.6], [sx + dx + Math.cos(h) * 1.6, y + dy + Math.sin(h) * 1.6]], '#fff', .6); } } });
        else stippen(o, tint(k, -.3), [[-5, -11], [-1, -12], [3, -11], [-3, -8], [1, -9], [5, -7]]);
      }
      kop(o);
      if (lv >= 4) {   // hoorntjes
        vorm([[sx + r * 3.5, y - 19.5], [sx + r * .5, y - 25.5], [sx + r * 6, y - 21]], ijs ? '#bff0ff' : acc, 'rgba(0,0,0,.3)');
        vorm([[sx + r * 6.5, y - 21.2], [sx + r * 5, y - 27], [sx + r * 8.6, y - 21.4]], ijs ? '#bff0ff' : acc, 'rgba(0,0,0,.3)');
        rond(sx + r * 12.8, y - 14.6, .6, '#3a1a12');
      }
      oog(o, lv >= 5);
      const vuur = lv >= 9 && !ijs && (t % 3200) / 3200 < .22;
      if (lv >= 7 && !vuur) {   // rookwolkjes of ijzige adem
        ctx.save();
        for (let n = 0; n < 3; n++) { const f = cyclus(t, 1500, n, 3); ctx.globalAlpha = (1 - f) * .7; rond(sx + r * (14 + f * 10), y - 15 - f * 8, 1.4 + f * 2.6, ijs ? '#e6f8ff' : '#8a8a8a'); }
        ctx.restore();
      }
      if (vuur) {   // vuurspuwen
        const fl = Math.sin(t / 40) * 1.5;
        vorm([[sx + r * 13, y - 15.5], [sx + r * 30, y - 22 + fl], [sx + r * 33, y - 14], [sx + r * 30, y - 7 - fl], [sx + r * 13, y - 12.5]], 'rgba(255,110,20,.9)');
        vorm([[sx + r * 13, y - 14.8], [sx + r * 25, y - 18 + fl], [sx + r * 27, y - 14], [sx + r * 25, y - 10 - fl], [sx + r * 13, y - 13.2]], 'rgba(255,220,60,.95)');
      }
      if (lv >= 9 && ijs) {   // sneeuwbui
        ctx.save();
        for (let n = 0; n < 7; n++) { const f = cyclus(t, 2600, n, 7); ctx.globalAlpha = Math.sin(f * Math.PI); ster(sx + ((n * 37) % 34 - 17) + Math.sin(t / 400 + n) * 2, y - 36 + f * 34, 1.6, '#fff'); }
        ctx.restore();
      }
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
    return { teken, vliegt: i => VLIEGERS.includes(i) };
  }
  /** Los plaatje van een huisdier op een niveau (dataURL), voor het dierblad. silhouet: alleen de vorm (nog niet bereikt). */
  const dierPlaatjes = {};
  function dierPlaatje(i, lv, px, silhouet) {
    px = px || 72;
    const key = i + '/' + lv + '/' + px + '/' + (silhouet ? 1 : 0);
    if (dierPlaatjes[key] != null) return dierPlaatjes[key];
    const c = W() && W().CAT[i];
    if (!c || typeof document === 'undefined') return '';
    const dpr = Math.min(3, root.devicePixelRatio || 2), cv = document.createElement('canvas');
    cv.width = cv.height = Math.round(px * dpr);
    const x = cv.getContext('2d'); if (!x) return '';
    const f = px * dpr / 72; x.scale(f, f);   // tekenvlak van 72 × 72
    const DT = dierTekenaar(x), vliegt = DT.vliegt(i);
    try { DT.teken({ i, k: c.k || '#ccc', sx: vliegt ? 32 : 36, y: vliegt ? 50 : 62, sy0: 64, r: 1, lv: Math.max(1, Math.min(10, lv | 0)), t: 3300, loopt: false, hup: 0 }); } catch (e) { return ''; }
    if (silhouet) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(160,150,200,.42)'; x.fillRect(0, 0, cv.width, cv.height); }
    try { dierPlaatjes[key] = cv.toDataURL('image/png'); } catch (e) { dierPlaatjes[key] = ''; }
    return dierPlaatjes[key];
  }

  function maak(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d');
    const T = { zaal: null, raster: null, spelers: new Map(), spook: null, doel: null, tafels: {}, dieren: [], effecten: [], labels: new Map(), feest: false, weer: '' };
    const cam = { x: 0, y: 0, s: 1, volg: null, handmatig: 0 };
    let dpr = 1, bw = 0, bh = 0, laatste = 0, gestopt = false;
    const gezicht = new Map();

    // knoppen onderin nemen ± 170 px, de balk bovenin ± 60 px: het midden van wat je ziet ligt hoger
    const midY = () => Math.max(bh * .3, (bh - 170 + 60) / 2);
    function maat() {
      dpr = Math.min(2.5, root.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      bw = r.width; bh = r.height;
      canvas.width = Math.round(bw * dpr); canvas.height = Math.round(bh * dpr);
    }

    // ------------------------------------------------------------------ zaal
    function zaal(z) {
      T.zaal = z; T.raster = W().raster(z); T.doel = null; T.dieren = []; T.effecten = []; T.labels.clear();
      // camera: hele zaal passend, maar niet te klein (dan sleep je)
      const breed = (z.w + z.h) * W().TW / 2 + 40, hoog = (z.w + z.h) * W().TH / 2 + WANDH * W().HZ + 80;
      cam.s = Math.max(.5, Math.min(1.25, Math.min(bw / breed, (bh - 250) / hoog)));
      const [mx, my] = W().naarScherm((z.w - 1) / 2, (z.h - 1) / 2);
      cam.x = mx; cam.y = my - WANDH * W().HZ / 2 + 10;
      cam.handmatig = 0;
      for (const s of T.spelers.values()) if (!s.ik) T.spelers.delete(s.id);
    }

    /** Zelfde zaal, andere meubels (kamer ingericht): camera en spelers blijven staan. */
    function vernieuw(z) { T.zaal = z; T.raster = W().raster(z); }

    // ------------------------------------------------------------------ spelers
    function speler(id, v) {
      let s = T.spelers.get(id);
      const nieuw = !s;
      if (!s) {
        s = { id, fx: v.x, fy: v.y, pad: [], richting: 1, bubbels: [], stap: 0, dier: null };
        T.spelers.set(id, s);
      }
      s.naam = v.naam; s.ik = !!v.ik; s.z = v.z || '';
      // emote (zwaaien, dansen …): onthoud wanneer hij begon; titel en judoband
      const e = W().emoteId(v.e || '');
      if (e !== (s.e || '')) { s.e = e; s.eAt = performance.now(); if (e && !nieuw && T.bijEmote) try { T.bijEmote(s, e); } catch (x) {} }
      s.ti = v.ti || '';
      s.speelt = v.speelt || '';
      s.band = Number.isInteger(v.j) ? v.j : null;
      if (v.av && s.avCode !== JSON.stringify(v.av)) { s.avCode = JSON.stringify(v.av); s.av = v.av; s.img = plaatje(v.av); }
      const dier = String(s.z).split(',').find(i => W().CAT[i] && W().CAT[i].soort === 'd') || null;
      if (dier !== (s.dier && s.dier.i)) s.dier = dier ? { i: dier, eig: id, fx: s.fx - .6, fy: s.fy + .3, spoor: [] } : null;
      if (s.dier) s.dier.wolk = v.dierWolk || null;
      if (!s.ik && v.x != null && (Math.round(s.doelX) !== v.x || Math.round(s.doelY) !== v.y)) loop(id, v.x, v.y);
      return s;
    }
    function plaatje(av) {
      const A = opts.avatar || root.W2AVATAR;
      if (!A) return null;
      // zonder achtergrond: alleen het hoofd (met haar, hoed, bril …) op het lijf
      let svg = A.svg(Object.assign({}, A.fix(av), { patroon: 'effen' }), 100).replace(/<rect width="100" height="100" fill="[^"]*"\/>/, '');
      if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      if (gezicht.has(svg)) return gezicht.get(svg);
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      gezicht.set(svg, img);
      return img;
    }
    function loop(id, x, y) {
      const s = T.spelers.get(id);
      if (!s || !T.raster) return false;
      const van = [Math.round(s.fx), Math.round(s.fy)];
      // ver weg of geen pad (bv. net binnengekomen): meteen erheen
      const p = W().pad(T.raster, van, [x, y]);
      s.doelX = x; s.doelY = y;
      if (!p) { if (!s.ik) { s.fx = x; s.fy = y; s.pad = []; } return false; }
      s.pad = p;
      if (s.ik) T.doel = p.length ? [x, y] : null;
      return true;
    }
    const weg = id => T.spelers.delete(id);
    function zeg(id, tekst) {
      const s = T.spelers.get(id); if (!s) return;
      s.bubbels.push({ tekst: String(tekst).slice(0, 120), t: performance.now() });
      if (s.bubbels.length > 3) s.bubbels.shift();
    }

    // ------------------------------------------------------------------ bewegen
    function beweeg(dt) {
      const v = 3.4 * dt;
      for (const s of T.spelers.values()) {
        if (s.pad.length) {
          const [tx, ty] = s.pad[0];
          const dx = tx - s.fx, dy = ty - s.fy, d = Math.hypot(dx, dy);
          if (dx || dy) s.richting = (dx - dy) >= 0 ? 1 : -1;
          s.voor = (dx + dy) >= 0;
          if (d <= v) { s.fx = tx; s.fy = ty; s.pad.shift(); if (!s.pad.length && s.ik) { T.doel = null; if (s.aanKomst) { const f = s.aanKomst; s.aanKomst = null; f(); } } }
          else { s.fx += dx / d * v; s.fy += dy / d * v; }
          s.stap += dt * 9;
          if (s.e && !W().EMOTE[s.e].duur) s.e = '';
          if (s.dier) s.dier.spoor.push([s.fx, s.fy]);
        } else s.stap = 0;
        if (s.dier) {
          const D = s.dier;
          if (D.spoor.length > 14) { const [x, y] = D.spoor.shift(); D.fx = x; D.fy = y; D.loopt = true; }
          else D.loopt = false;
        }
        const nu = performance.now();
        s.bubbels = s.bubbels.filter(b => nu - b.t < 9000);
      }
      // camera schuift alleen mee als je bijna uit beeld loopt
      const ik = [...T.spelers.values()].find(s => s.ik);
      if (ik && cam.volg && performance.now() - cam.handmatig > 4000) {
        const [sx, sy] = W().naarScherm(ik.fx, ik.fy);
        const px = (sx - cam.x) * cam.s, py = (sy - cam.y) * cam.s;
        const mx = bw * .3, my = bh * .22;
        if (Math.abs(px) > mx) cam.x += (px - Math.sign(px) * mx) / cam.s * Math.min(1, dt * 3);
        if (Math.abs(py) > my) cam.y += (py - Math.sign(py) * my) / cam.s * Math.min(1, dt * 3);
      }
    }

    // ------------------------------------------------------------------ tekenen
    const scherm = (x, y, z) => { const [a, b] = W().naarScherm(x, y, z); return [a, b]; };
    function poly(pts, vul, lijn) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      if (vul) { ctx.fillStyle = vul; ctx.fill(); }
      if (lijn) { ctx.strokeStyle = lijn; ctx.lineWidth = 1 / cam.s; ctx.stroke(); }
    }
    // tegel-coördinaat (x, y) op de vloer = hoek; naarScherm geeft het midden → schuif een halve tegel
    const P = (x, y, z) => scherm(x - .5, y - .5, z);
    function blok(x, y, z, w, d, h, c) {
      const lijn = 'rgba(20,14,30,.45)';
      poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], c, lijn);           // links-voor
      poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], tint(c, -.22), lijn); // rechts-voor
      poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], tint(c, .16), lijn);   // boven
    }
    function bol(x, y, z, r, c) {
      const [sx, sy] = P(x, y, z), R = r * W().TW * .55;
      const g = ctx.createRadialGradient(sx - R * .35, sy - R * .4, R * .1, sx, sy, R);
      g.addColorStop(0, tint(c, .35)); g.addColorStop(1, tint(c, -.18));
      ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(20,14,30,.4)'; ctx.lineWidth = 1 / cam.s; ctx.stroke();
    }
    function gloed(x, y, z, r, c) {
      const [sx, sy] = P(x, y, z), R = r * W().TW * .6;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(sx - R, sy - R, R * 2, R * 2); ctx.restore();
    }
    function meubel(m, alfa) {
      const c = W().CAT[m.i]; if (!c) return;
      ctx.save();
      if (alfa != null) ctx.globalAlpha = alfa;
      for (const v of c.v) {
        let [, x, y, z] = v;
        if (v[0] === 'b') {
          let w = v[4], d = v[5];
          if (m.r) { [x, y] = [y, x]; [w, d] = [d, w]; }
          blok(m.x + x, m.y + y, z, w, d, v[6], v[7]);
        } else {
          if (m.r) [x, y] = [y, x];
          (v[0] === 'o' ? bol : gloed)(m.x + x, m.y + y, z, v[4], v[5]);
        }
      }
      ctx.restore();
    }
    function vloer() {
      const z = T.zaal, kl = VLOER[z.vloer] || VLOER.steen;
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
        const c = z.cel(x, y); if (c === ' ') continue;
        const pts = [P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)];
        let k = kl[(x + y) % 2];
        if (z.vloer === 'tegel') k = kl[(x + y) % 2];
        poly(pts, k, 'rgba(0,0,0,.12)');
        if (c !== '.') {   // deur: lichte loper
          const g = W().DEUR[c] === 'hal' || W().DEUR[c] ? 'rgba(255,214,90,.35)' : null;
          if (g) poly(pts, g, 'rgba(255,214,90,.7)');
        }
      }
      // dikte van de vloer langs de voorkant
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
        if (z.cel(x, y) === ' ') continue;
        if (z.cel(x, y + 1) === ' ') poly([P(x, y + 1, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, -.25), P(x, y + 1, -.25)], tint(kl[0], -.35));
        if (z.cel(x + 1, y) === ' ') poly([P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, -.25), P(x + 1, y, -.25)], tint(kl[0], -.5));
      }
    }
    function muren() {
      const z = T.zaal, c = z.muur;
      // achtermuur rechts (langs y = 0) en links (langs x = 0)
      for (let x = 0; x < z.w; x++) {
        if (z.cel(x, 0) === ' ') continue;
        const deur = z.cel(x, 0) !== '.';
        poly([P(x, 0, 0), P(x + 1, 0, 0), P(x + 1, 0, WANDH), P(x, 0, WANDH)], tint(c, -.12), 'rgba(0,0,0,.18)');
        if (deur) deurTeken(z.cel(x, 0), t => P(x + t, 0, 0), (t, h) => P(x + t, 0, h));
        poly([P(x, 0, WANDH), P(x + 1, 0, WANDH), P(x + 1, -.18, WANDH), P(x, -.18, WANDH)], tint(c, .2));
      }
      for (let y = 0; y < z.h; y++) {
        if (z.cel(0, y) === ' ') continue;
        const deur = z.cel(0, y) !== '.';
        poly([P(0, y, 0), P(0, y + 1, 0), P(0, y + 1, WANDH), P(0, y, WANDH)], c, 'rgba(0,0,0,.18)');
        if (deur) deurTeken(z.cel(0, y), t => P(0, y + t, 0), (t, h) => P(0, y + t, h));
        poly([P(0, y, WANDH), P(0, y + 1, WANDH), P(-.18, y + 1, WANDH), P(-.18, y, WANDH)], tint(c, .2));
      }
      // ramen op de muur (sfeer)
      if (z.vloer !== 'kerker') for (let x = 2; x < z.w - 1; x += 4) if (z.cel(x, 0) === '.') poly([P(x + .2, 0, 1.1), P(x + .8, 0, 1.1), P(x + .8, 0, 2.1), P(x + .5, 0, 2.3), P(x + .2, 0, 2.1)], 'rgba(140,200,255,.45)', 'rgba(0,0,0,.4)');
    }

    /** Een deur in de muur. Q(t, h) = punt op de muur (t = 0…1 langs de muur, h = hoogte). Lift: zilveren schuifdeuren
        met een gouden lijst en pijltjes; kamerdeur: houten deur met een knop; anders een donkere boog. */
    function deurTeken(letter, _, Q) {
      if (letter === 'L') {
        poly([Q(.1, 0), Q(.9, 0), Q(.9, 1.9), Q(.1, 1.9)], '#c8a640', 'rgba(0,0,0,.5)');
        poly([Q(.16, 0), Q(.49, 0), Q(.49, 1.78), Q(.16, 1.78)], '#c9d1dc', 'rgba(0,0,0,.35)');
        poly([Q(.51, 0), Q(.84, 0), Q(.84, 1.78), Q(.51, 1.78)], '#b4bdc9', 'rgba(0,0,0,.35)');
        poly([Q(.42, 1.95), Q(.58, 1.95), Q(.58, 2.3), Q(.42, 2.3)], '#1b1420', 'rgba(255,214,90,.8)');
        const aan = Math.sin(performance.now() / 500) > 0;
        poly([Q(.46, 2.05), Q(.54, 2.05), Q(.5, 2.16)], aan ? '#ffd84a' : '#6a5a2a');
        poly([Q(.46, 2.25), Q(.54, 2.25), Q(.5, 2.14)], aan ? '#6a5a2a' : '#ffd84a');
        return;
      }
      if (letter === 'R') {
        poly([Q(.15, 0), Q(.85, 0), Q(.85, 1.6), Q(.5, 1.82), Q(.15, 1.6)], '#8a5a2e', 'rgba(255,214,90,.7)');
        poly([Q(.22, .1), Q(.78, .1), Q(.78, 1.5), Q(.5, 1.68), Q(.22, 1.5)], '#a06a36', 'rgba(0,0,0,.25)');
        const [kx, ky] = Q(.7, .8); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(kx, ky, 2.2, 0, 7); ctx.fill();
        return;
      }
      poly([Q(.18, 0), Q(.82, 0), Q(.82, 1.55), Q(.5, 1.8), Q(.18, 1.55)], '#1b1420', 'rgba(255,214,90,.6)');
    }
    /** Bordjes met icoon boven de deuren (waar gaat hij heen, of van wie is de kamer). */
    function deurBordjes() {
      const z = T.zaal; if (!z.bord) return;
      // even groot op het scherm, hoe ver je ook in- of uitzoomt
      const f = Math.max(.9, .8 / cam.s);
      ctx.save(); ctx.font = '800 ' + Math.round(12 * f) + 'px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const een = (x, y, wx, wy, hoger) => {
        const tekst = z.bord(x, y); if (!tekst) return;
        let [sx, sy] = P(wx, wy, WANDH - .12);
        if (hoger) sy -= 30 * f;   // om en om hoger, zodat bordjes van deuren vlak naast elkaar niet overlappen
        let t = tekst; while (ctx.measureText(t).width > 92 * f && t.length > 4) t = t.slice(0, -2) + '…';
        const b = ctx.measureText(t).width + 14 * f, h = 22 * f;
        ctx.fillStyle = z.cel(x, y) === 'L' ? 'rgba(200,166,64,.95)' : 'rgba(20,22,31,.9)'; ctx.strokeStyle = 'rgba(255,214,90,.85)'; ctx.lineWidth = f;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx - b / 2, sy - h / 2, b, h, 7 * f) : ctx.rect(sx - b / 2, sy - h / 2, b, h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = z.cel(x, y) === 'L' ? '#211a02' : '#fff'; ctx.fillText(t, sx, sy + 1);
      };
      const isDeur = c => c !== '.' && c !== ' ';
      // langs een muur ligt de volgende deur lager op het scherm: tel van achteren en zet om en om de voorgaande hoger
      let n = 0, vorige = 99;
      for (let x = z.w - 1; x >= 0; x--) if (isDeur(z.cel(x, 0))) { n = vorige - x <= 3 ? n + 1 : 0; vorige = x; een(x, 0, x + .5, 0, n % 2 === 1); }
      n = 0; vorige = 99;
      for (let y = z.h - 1; y >= 1; y--) if (isDeur(z.cel(0, y))) { n = vorige - y <= 3 ? n + 1 : 0; vorige = y; een(0, y, 0, y + .5, n % 2 === 1); }
      ctx.restore();
    }

    // ---------------- poppetje
    /** Loopt de emote nog? (duur 0 = tot je weer loopt) */
    function emote(s) {
      if (!s.e) return null;
      const d = W().EMOTE[s.e]; if (!d) return null;
      const t = (performance.now() - (s.eAt || 0)) / 1000;
      return d.duur && t > d.duur ? null : { id: s.e, t, d };
    }
    /** Staat iemand op een judomat? */
    function opMat(s) {
      if (!T.zaal || s.pad.length) return false;
      const x = Math.round(s.fx), y = Math.round(s.fy);
      return T.zaal.meubels.some(m => m.i === 'judomat' && W().tegelsVan(m).some(([a, b]) => a === x && b === y));
    }
    function poppetje(s) {
      const W_ = W(), em = emote(s), grond = em && (em.id === 'zit' || em.id === 'slaap');
      const zit = zitHoogte(s) || (grond ? .001 : 0);
      const dans = em && em.id === 'dans' ? Math.sin(em.t * 9) * 4 : 0;
      const spring = em && em.id === 'spring' ? Math.abs(Math.sin(em.t * 5)) * 16 : 0;
      const x = s.fx + .5, y = s.fy + .5;   // midden van de tegel
      let [sx, sy] = P(x, y, zit);
      sx += dans; sy -= spring; if (grond) sy += 8;
      const spul = new Set(String(s.z).split(','));
      const gi = opMat(s) && s.band != null ? W_.bandVan(s.band) : null;
      const kk = gi ? '#f6f4ee' : (s.av && s.av.kk && s.av.kk !== 'regenboog' && s.av.kleding !== 'geen') ? s.av.kk : '#3c78c8';
      const loop = s.pad.length ? Math.sin(s.stap) * 3 : 0;
      ctx.save();
      // schaduw
      const [hx, hy] = P(x, y, 0);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(hx, hy, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      if (spul.has('gloed')) { const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 26); g.addColorStop(0, 'rgba(255,215,80,.7)'); g.addColorStop(1, 'rgba(255,215,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy, 26, 13, 0, 0, Math.PI * 2); ctx.fill(); }
      if (spul.has('sterrenstof')) for (let i = 0; i < 6; i++) { const a = performance.now() / 700 + i; ctx.fillStyle = ['#fff6a0', '#a0e0ff', '#ffb0e0'][i % 3]; ctx.fillRect(sx + Math.cos(a) * 20 - 1.5, sy - 30 + Math.sin(a * 1.3) * 22, 3, 3); }
      if (spul.has('skateboard') && !zit) { ctx.fillStyle = '#ff4fa3'; ctx.fillRect(sx - 16, hy - 4, 32, 5); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(sx - 10, hy + 2, 2.5, 0, 7); ctx.arc(sx + 10, hy + 2, 2.5, 0, 7); ctx.fill(); }
      const voet = spul.has('skateboard') && !zit ? sy - 5 : spul.has('jetpack') && s.pad.length ? sy - 10 : sy;
      const r = s.richting;
      // salto en the worm: het hele poppetje draait mee (de schaduw blijft op de grond)
      if (em && em.id === 'salto') { const f = (em.t % 1.5) / 1.5, hoog = Math.sin(f * Math.PI) * 34, mid = voet - 26; ctx.translate(sx, mid - hoog); ctx.rotate(-r * f * Math.PI * 2); ctx.translate(-sx, -mid); }
      else if (em && em.id === 'worm') { const golf = Math.sin(em.t * 7); ctx.translate(sx + r * Math.sin(em.t * 1.2) * 10, voet - 7 - Math.max(0, golf) * 6); ctx.rotate(r * (Math.PI / 2 - .14 * golf)); ctx.translate(-sx, -voet); }
      // achterkant: cape, vleugels, jetpack
      if (spul.has('vleugels')) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; for (const k of [-1, 1]) { const fl = Math.sin(performance.now() / 180) * 3; ctx.beginPath(); ctx.moveTo(sx + k * 4, voet - 36); ctx.quadraticCurveTo(sx + k * (26 + fl), voet - 58, sx + k * 24, voet - 26); ctx.quadraticCurveTo(sx + k * 14, voet - 30, sx + k * 4, voet - 24); ctx.fill(); ctx.stroke(); } }
      if (spul.has('cape') || spul.has('kosmoscape')) { const kos = spul.has('kosmoscape'); const g = kos ? ctx.createLinearGradient(sx, voet - 40, sx, voet) : null; if (g) { g.addColorStop(0, '#2a1a6a'); g.addColorStop(1, '#c04aff'); } ctx.fillStyle = g || '#c4373a'; ctx.beginPath(); ctx.moveTo(sx - 9, voet - 38); ctx.lineTo(sx + 9, voet - 38); ctx.lineTo(sx + 13 + loop, voet - 2); ctx.lineTo(sx - 13 + loop, voet - 2); ctx.fill(); if (kos) { ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) ctx.fillRect(sx - 8 + (i * 7) % 16, voet - 30 + i * 5, 1.5, 1.5); } }
      if (spul.has('jetpack')) { ctx.fillStyle = '#9fb4cc'; ctx.fillRect(sx - 12, voet - 38, 8, 16); ctx.fillRect(sx + 4, voet - 38, 8, 16); if (s.pad.length) { ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(sx - 12, voet - 22); ctx.lineTo(sx - 8, voet - 10 - Math.random() * 6); ctx.lineTo(sx - 4, voet - 22); ctx.moveTo(sx + 4, voet - 22); ctx.lineTo(sx + 8, voet - 10 - Math.random() * 6); ctx.lineTo(sx + 12, voet - 22); ctx.fill(); } }
      // benen (in een judopak wit)
      ctx.fillStyle = gi ? '#e8e4da' : '#2b2d42';
      if (zit) { ctx.fillRect(sx - 8, voet - 12, 7, 8); ctx.fillRect(sx + 1, voet - 12, 7, 8); }
      else { ctx.fillRect(sx - 8, voet - 16 + loop, 6, 15 - loop); ctx.fillRect(sx + 2, voet - 16 - loop, 6, 15 + loop); ctx.fillStyle = '#1a1a22'; ctx.fillRect(sx - 9, voet - 3, 8, 3); ctx.fillRect(sx + 1, voet - 3, 8, 3); }
      // romp en armen
      ctx.fillStyle = kk; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx - 10, voet - 36, 20, 22, 5) : ctx.rect(sx - 10, voet - 36, 20, 22); ctx.fill(); ctx.stroke();
      const huid = (s.av && s.av.skin) || '#f9d7b9';
      if (gi) {   // band om het judopak, met de kleur van je graad
        ctx.fillStyle = gi.k; ctx.fillRect(sx - 10, voet - 22, 20, 4);
        if (gi.k2) { ctx.fillStyle = gi.k2; for (let i = 0; i < 4; i++) ctx.fillRect(sx - 10 + i * 5, voet - 22, 2.5, 4); }
        ctx.fillRect(sx + 2, voet - 18, 3, 6); ctx.fillRect(sx + 5, voet - 18, 3, 5);
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.moveTo(sx - 6, voet - 36); ctx.lineTo(sx + 1, voet - 24); ctx.lineTo(sx + 6, voet - 36); ctx.stroke();
      }
      // armen: bij zwaaien, dansen en klappen omhoog
      const armOp = em && (em.id === 'zwaai' || em.id === 'dans' || em.id === 'klap');
      ctx.fillStyle = tint(kk, -.15);
      if (em && (em.id === 'boks' || (em.id === 'shot' && em.t < 2.4))) {
        // achterste arm hangt, de voorste stoot vooruit (boksen) of brengt het glaasje naar je mond (shotje)
        const ax = sx - r * 11;
        ctx.fillRect(ax - 2.5, voet - 34, 5, 15); ctx.fillStyle = huid; ctx.fillRect(ax - 2.5, voet - 20, 5, 4);
        ctx.save(); ctx.translate(sx + r * 11, voet - 33);
        if (em.id === 'boks') {
          const slag = Math.max(0, Math.sin(em.t * 9)), len = 9 + slag * 13;
          ctx.rotate(-r * Math.PI / 2); ctx.fillStyle = tint(kk, -.15); ctx.fillRect(-2.5, 0, 5, len); ctx.fillStyle = '#d42a2a'; ctx.fillRect(-4.5, len - 1, 9, 8); ctx.restore();
          if (slag > .85) { ctx.font = '16px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💥', sx + r * (24 + len), voet - 33); }
        } else {
          ctx.rotate(r * 2.6); ctx.fillStyle = tint(kk, -.15); ctx.fillRect(-2.5, 0, 5, 15); ctx.restore();
          ctx.font = '14px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🥃', sx + r * 5, voet - 46 - Math.min(1, em.t) * 2);
        }
      } else if (armOp) {
        const zw = Math.sin(em.t * (em.id === 'klap' ? 16 : 10)) * 5;
        if (em.id === 'zwaai') { ctx.fillRect(sx - 14, voet - 34 - loop, 5, 15); ctx.save(); ctx.translate(sx + 11, voet - 34); ctx.rotate(-2.6 + zw / 20); ctx.fillRect(-2.5, 0, 5, 15); ctx.fillStyle = huid; ctx.fillRect(-2.5, 13, 5, 4); ctx.restore(); ctx.fillStyle = huid; ctx.fillRect(sx - 14, voet - 20 - loop, 5, 4); }
        else for (const k of [-1, 1]) { ctx.save(); ctx.translate(sx + k * 11, voet - 34); ctx.rotate(k * (em.id === 'klap' ? 2.4 + zw / 30 : 2.7 + zw / 15)); ctx.fillStyle = tint(kk, -.15); ctx.fillRect(-2.5, 0, 5, 15); ctx.fillStyle = huid; ctx.fillRect(-2.5, 13, 5, 4); ctx.restore(); }
      } else {
        ctx.fillRect(sx - 14, voet - 34 - loop, 5, 15); ctx.fillRect(sx + 9, voet - 34 + loop, 5, 15);
        ctx.fillStyle = huid; ctx.fillRect(sx - 14, voet - 20 - loop, 5, 4); ctx.fillRect(sx + 9, voet - 20 + loop, 5, 4);
      }
      // in de hand
      const hand = r > 0 ? [sx + 11, voet - 18 + loop] : [sx - 11, voet - 18 - loop];
      if (spul.has('zwaard')) { ctx.fillStyle = '#dfe6ee'; ctx.fillRect(hand[0] - 1.5, hand[1] - 26, 3, 24); ctx.fillStyle = '#f2c230'; ctx.fillRect(hand[0] - 5, hand[1] - 3, 10, 3); }
      if (spul.has('toverstaf')) { ctx.fillStyle = '#5c3a1e'; ctx.fillRect(hand[0] - 1, hand[1] - 18, 2, 18); ctx.fillStyle = '#fff6a0'; ctx.beginPath(); ctx.arc(hand[0], hand[1] - 19, 3 + Math.sin(performance.now() / 200), 0, 7); ctx.fill(); }
      if (spul.has('paraplu')) { ctx.strokeStyle = '#333'; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(hand[0], hand[1] - 50); ctx.stroke(); ctx.fillStyle = '#3c78c8'; ctx.beginPath(); ctx.arc(hand[0], hand[1] - 50, 20, Math.PI, 0); ctx.fill(); }
      if (spul.has('ballon')) { const bx = hand[0] + 6, by = hand[1] - 66 + Math.sin(performance.now() / 500) * 3; ctx.strokeStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(bx, by + 10); ctx.stroke(); ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.ellipse(bx, by, 9, 11, 0, 0, 7); ctx.fill(); }
      if (spul.has('schild')) { const ox = r > 0 ? sx - 15 : sx + 15; ctx.fillStyle = '#3c78c8'; ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - 7, voet - 34); ctx.lineTo(ox + 7, voet - 34); ctx.lineTo(ox + 7, voet - 24); ctx.lineTo(ox, voet - 16); ctx.lineTo(ox - 7, voet - 24); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      // hoofd = de avatar (gezicht zit in het plaatje op 50,57 met straal 29 van 100)
      const G = 50, top = voet - 33 - G * .86;
      if (s.img && s.img.complete && s.img.naturalWidth !== 0) {
        ctx.save();
        if (r < 0) { ctx.translate(sx * 2, 0); ctx.scale(-1, 1); }
        ctx.drawImage(s.img, sx - G / 2, top, G, G);
        ctx.restore();
      } else { ctx.fillStyle = huid; ctx.beginPath(); ctx.arc(sx, voet - 48, 14, 0, 7); ctx.fill(); }
      if (spul.has('feesthoed')) { ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.moveTo(sx - 9, top + 8); ctx.lineTo(sx + 9, top + 8); ctx.lineTo(sx + 2, top - 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(sx + 2, top - 15, 3, 0, 7); ctx.fill(); }
      // emote boven het hoofd
      if (em) {
        ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const op = Math.sin(em.t * 4) * 3;
        if (em.id === 'slaap') { ctx.font = '800 13px Figtree, system-ui'; ctx.fillStyle = '#cfe0ff'; for (let i = 0; i < 3; i++) { const f = (em.t * .8 + i / 3) % 1; ctx.globalAlpha = 1 - f; ctx.fillText('z', sx + 14 + f * 14, top - 2 - f * 26); } ctx.globalAlpha = 1; }
        else if (em.id === 'hart' || em.id === 'kus' || em.id === 'klap') { const t = { hart: '❤️', kus: '💋', klap: '👏' }[em.id]; for (let i = 0; i < 3; i++) { const f = (em.t * .7 + i / 3) % 1; ctx.globalAlpha = 1 - f; ctx.font = '14px system-ui'; ctx.fillText(t, sx - 12 + i * 12, top - 6 - f * 30); } ctx.globalAlpha = 1; }
        else if (em.id === 'scheet') { for (let i = 0; i < 4; i++) { const f = (em.t * .9 + i / 4) % 1; ctx.globalAlpha = (1 - f) * .9; ctx.font = (12 + f * 14) + 'px system-ui'; ctx.fillText('💨', sx - r * (14 + f * 28), voet - 14 - f * 12); } ctx.globalAlpha = 1; }
        else if (em.id === 'shot' && em.t >= 2.4) ctx.fillText('🥴', sx + 20, top + 2 + op);
        else if (em.id === 'speel') {   // bordje boven je hoofd: welk spel en je score
          const t = '🕹️ ' + (s.speelt || 'Retrokelder');
          ctx.font = '800 10px Figtree, system-ui, sans-serif';
          const w = ctx.measureText(t).width + 12, y = top - 24 + Math.sin(em.t * 3) * 1.5;
          ctx.fillStyle = 'rgba(13,8,32,.9)'; ctx.strokeStyle = '#ff6bd6'; ctx.lineWidth = 1.5;
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx - w / 2, y - 10, w, 16, 8); else ctx.rect(sx - w / 2, y - 10, w, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffd23f'; ctx.fillText(t, sx, y - 2);
        }
        else ctx.fillText(em.d.e, sx + 20, top + 2 + op);
      }
      ctx.restore();
      s.raakVak = [sx - 20, top, 40, voet - top + 4];
      // naamkaartje boven het hoofd; met een gekocht hoedje (feesthoedje, punt tot top − 18) gaat het erboven,
      // en met een titel nog iets hoger, want die staat onder de naam
      s.kop = [sx, spul.has('feesthoed') ? top - 20 - (s.ti ? 10 : 0) : top + 4];
    }
    function zitHoogte(s) {
      if (s.pad.length) return 0;
      const x = Math.round(s.fx), y = Math.round(s.fy);
      if (!T.raster || !T.raster[y] || T.raster[y][x] !== 2) return 0;
      const m = T.zaal.meubels.find(m => W().tegelsVan(m).some(([a, b]) => a === x && b === y));
      return m ? (W().CAT[m.i].zit || 0) : 0;
    }
    /** Niveau van een huisdier (1–10) via app.js; bepaalt hoe ver hij in zijn groeipad is (evolutie). */
    function niveauVan(D) { try { return Math.max(1, Math.min(10, (opts.dierNiveau && opts.dierNiveau(D.eig, D.i)) | 0 || 1)); } catch (e) { return 1; } }
    const DT = dierTekenaar(ctx);
    function dier(s) {
      const D = s.dier, c = W().CAT[D.i]; if (!c) return;
      if (D.richting) s = { richting: D.richting };
      const [sx, sy0] = P(D.fx + .5, D.fy + .5, D.z || 0), t = performance.now();
      const hup = D.loopt ? Math.abs(Math.sin(t / (D.i === 'konijn' ? 90 : 110))) * (D.i === 'sterschildpad' ? 1 : D.i === 'konijn' ? 7 : 4) : 0, sy = sy0 - hup;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sx, sy0, 10, 5, 0, 0, 7); ctx.fill();
      const y = DT.vliegt(D.i) ? sy - 22 - Math.sin(t / 300) * 3 : sy;
      DT.teken({ i: D.i, k: c.k || '#ccc', sx, y, sy0, r: s.richting || 1, lv: niveauVan(D), t, loopt: D.loopt, hup, wolk: D.wolk });
      // wolkje met wat hij nodig heeft (eten, spelen, wassen) of hoe hij zich voelt
      if (D.wolk) {
        const wy = y - 40 + Math.sin(t / 400) * 2;
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sx + 10, wy, 11, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx + 3, wy + 12, 2.5, 0, 7); ctx.fill(); ctx.stroke();
        ctx.font = '13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
        ctx.fillText(D.wolk, sx + 10, wy + 1);
      }
      D.raak = [sx - 16, y - 34, 32, sy0 - y + 40];
      D.kop = [sx, y - 30];
      ctx.restore();
    }
    /** Huisdieren die in een kamer rondscharrelen: [{ i, eig, wolk }]. Ze houden hun plek als de lijst hetzelfde blijft. */
    function kamerDieren(lijst) {
      const oud = new Map(T.dieren.map(d => [d.eig + '/' + d.i, d]));
      T.dieren = (lijst || []).map((x, n) => {
        const d = oud.get(x.eig + '/' + x.i) || Object.assign({ fx: 0, fy: 0, pad: [], richting: 1, wacht: Math.random() * 2 }, plekVoorDier(n));
        d.i = x.i; d.eig = x.eig; d.wolk = x.wolk || null; d.traag = !!x.traag;
        // in zijn eigen verblijf (terrarium): daar blijft hij zitten, op de bodem
        if (x.thuis) { d.thuis = true; d.fx = x.thuis[0]; d.fy = x.thuis[1]; d.z = .22; d.pad = []; }
        else if (d.thuis) { Object.assign(d, plekVoorDier(n)); d.thuis = false; d.z = 0; }
        return d;
      });
    }
    function plekVoorDier(n) {
      const vrij = [];
      if (T.raster) for (let y = 0; y < T.raster.length; y++) for (let x = 0; x < T.raster[y].length; x++) if (T.raster[y][x] === 0) vrij.push([x, y]);
      const [x, y] = vrij.length ? vrij[(n * 7 + Math.floor(Math.random() * vrij.length)) % vrij.length] : [1, 1];
      return { fx: x, fy: y };
    }
    function scharrel(dt) {
      for (const d of T.dieren) {
        if (d.thuis) { d.loopt = false; d.wacht -= dt; if (d.wacht <= 0) { d.wacht = 4 + Math.random() * 8; d.richting = -d.richting; } continue; }
        if (d.pad.length) {
          const [tx, ty] = d.pad[0], dx = tx - d.fx, dy = ty - d.fy, l = Math.hypot(dx, dy), v = (d.traag ? .9 : 1.8) * dt;
          if (dx || dy) d.richting = (dx - dy) >= 0 ? 1 : -1;
          if (l <= v) { d.fx = tx; d.fy = ty; d.pad.shift(); } else { d.fx += dx / l * v; d.fy += dy / l * v; }
          d.loopt = true;
          continue;
        }
        d.loopt = false;
        d.wacht -= dt;
        if (d.wacht > 0 || !T.raster) continue;
        d.wacht = 2 + Math.random() * (d.traag ? 9 : 5);
        const x0 = Math.round(d.fx), y0 = Math.round(d.fy), tx = x0 + Math.round(Math.random() * 6 - 3), ty = y0 + Math.round(Math.random() * 6 - 3);
        if (T.raster[ty] && T.raster[ty][tx] === 0) d.pad = (W().pad(T.raster, [x0, y0], [tx, ty]) || []).slice(0, 6);
      }
      const nu = performance.now();
      T.effecten = T.effecten.filter(e => nu - e.t < 1600);
    }
    /** Iets laten opborrelen boven een dier (🍖, ❤️, 🫧 …). */
    function effect(eig, i, tekst) {
      const d = T.dieren.find(d => d.eig === eig && d.i === i) || ((T.spelers.get(eig) || {}).dier);
      if (!d || !d.kop) return;
      for (let n = 0; n < 4; n++) T.effecten.push({ d, tekst, t: performance.now() + n * 160, dx: (Math.random() - .5) * 26 });
    }
    function effectenTeken() {
      const nu = performance.now();
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '18px system-ui';
      for (const e of T.effecten) {
        const a = (nu - e.t) / 1600; if (a < 0 || !e.d.kop) continue;
        ctx.globalAlpha = Math.max(0, 1 - a);
        ctx.fillText(e.tekst, e.d.kop[0] + e.dx, e.d.kop[1] - a * 40);
      }
      ctx.restore();
    }
    function naamkaartje(s) {
      if (!s.kop) return;
      ctx.save();
      ctx.font = '700 11px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center';
      const t = s.naam || '', w = ctx.measureText(t).width + 10;
      const [x, y] = [s.kop[0], s.kop[1] - 2];
      ctx.fillStyle = s.ik ? 'rgba(255,200,61,.92)' : 'rgba(20,22,31,.7)';
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 13, w, 15, 7) : ctx.rect(x - w / 2, y - 13, w, 15); ctx.fill();
      ctx.fillStyle = s.ik ? '#211a02' : '#fff'; ctx.fillText(t, x, y - 2);
      if (s.ti) { ctx.font = 'italic 700 9px Figtree, system-ui, sans-serif'; ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 2.5; ctx.strokeText(s.ti, x, y + 9); ctx.fillText(s.ti, x, y + 9); }
      ctx.restore();
    }
    // Huisdieren zeggen af en toe iets (idee van Julian): om de 30 s een wolkje van 2,5 s, niet allemaal tegelijk.
    const PRAAT = { hond: 'Woef!', kat: 'Miauw!', kikker: 'Kwaak!', uil: 'Oehoe!', draakje: 'Grrraah!', eenhoorn: 'Hihihi!', robotje: 'Bliep bliep!', slijmpje: 'Blub blub',
      sterschildpad: 'Mmm… sla?', konijn: 'Snuf snuf', ijsdraak: 'Brrrr!', feniks: 'Kriiie!' };
    function dierPraat() {
      const nu = performance.now(), lijst = T.dieren.concat([...T.spelers.values()].filter(s => s.dier).map(s => s.dier));
      ctx.save(); ctx.font = '700 12px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const d of lijst) {
        if (!d.kop || d.wolk) continue;   // wil hij iets (eten, spelen …), dan staat dat al in zijn wolkje
        const tekst = PRAAT[d.i]; if (!tekst) continue;
        let h = 0; for (const c of String(d.eig) + d.i) h = (h * 31 + c.charCodeAt(0)) % 30000;
        const fase = (nu + h) % 30000; if (fase > 2500) continue;
        const w = ctx.measureText(tekst).width + 14, x = d.kop[0], y = d.kop[1] - 16;
        ctx.globalAlpha = Math.max(0, Math.min(1, fase / 200, (2500 - fase) / 300));
        ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 10, w, 20, 9) : ctx.rect(x - w / 2, y - 10, w, 20); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 4, y + 9); ctx.lineTo(x, y + 15); ctx.lineTo(x + 4, y + 9); ctx.fill();
        ctx.fillStyle = '#1b1d28'; ctx.fillText(tekst, x, y);
      }
      ctx.restore();
    }
    function ballonnen(s) {
      if (!s.kop || !s.bubbels.length) return;
      ctx.save();
      ctx.font = '600 13px Figtree, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      let y = s.kop[1] - 22;
      const nu = performance.now();
      for (const b of s.bubbels.slice().reverse()) {
        const regels = afbreken(b.tekst, 180);
        const w = Math.max(...regels.map(r => ctx.measureText(r).width)) + 16, h = regels.length * 16 + 10;
        y -= h + 4;
        const x = s.kop[0] - w / 2, oud = nu - b.t;
        ctx.globalAlpha = oud > 7500 ? Math.max(0, 1 - (oud - 7500) / 1500) : 1;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1b1d28';
        ctx.font = '800 12px Figtree, system-ui, sans-serif';
        regels.forEach((r, i) => { ctx.font = (i === 0 ? '600' : '600') + ' 13px Figtree, system-ui, sans-serif'; ctx.fillText(r, x + 8, y + 5 + i * 16); });
      }
      ctx.restore();
    }
    function afbreken(t, max) {
      const woorden = t.split(' '), uit = []; let r = '';
      for (const w of woorden) { const p = r ? r + ' ' + w : w; if (ctx.measureText(p).width > max && r) { uit.push(r); r = w; } else r = p; }
      if (r) uit.push(r);
      return uit.slice(0, 4);
    }
    /** Bordjes boven meubels (bv. "♟️ 1/2" boven een tafel in de speelzaal): labels = Map(slot → tekst). */
    function bordjes() {
      if (!T.labels.size) return;
      ctx.save(); ctx.font = '800 12px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const m of T.zaal.meubels) {
        const tekst = T.labels.get(m.slot); if (!tekst) continue;
        const [w, d] = W().maat(m), c = W().CAT[m.i], hoog = c && c.v ? Math.max(...c.v.map(v => v[0] === 'b' ? v[3] + v[6] : v[3] + v[4])) : 0;
        const [x, y] = P(m.x + w / 2, m.y + d / 2, Math.max(1.6, hoog + .35)), b = ctx.measureText(tekst).width + 14;
        ctx.fillStyle = 'rgba(20,22,31,.85)'; ctx.strokeStyle = 'rgba(255,200,61,.8)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - b / 2, y - 10, b, 20, 10) : ctx.rect(x - b / 2, y - 10, b, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText(tekst, x, y + 1);
      }
      ctx.restore();
    }
    /** Feestavond: gekleurde lichtvlekken die over de vloer dansen. */
    function disco() {
      if (!T.feest) return;
      const z = T.zaal, t = performance.now() / 1000, kl = ['rgba(255,80,200,.22)', 'rgba(80,200,255,.22)', 'rgba(255,220,80,.2)', 'rgba(120,255,140,.2)'];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const fx = (z.w / 2) + Math.sin(t * (.6 + i * .13) + i) * z.w * .4, fy = (z.h / 2) + Math.cos(t * (.5 + i * .11) + i * 2) * z.h * .4;
        const [x, y] = P(fx, fy, 0);
        ctx.fillStyle = kl[i % kl.length]; ctx.beginPath(); ctx.ellipse(x, y, 34, 17, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    /** Weer in de kasteeltuin (weer/weer.js): regen, sneeuw, onweer, mist of zon, over het hele scherm. */
    const druppels = Array.from({ length: 110 }, (_, i) => [((i * 7919) % 997) / 997, ((i * 104729) % 991) / 991, .7 + ((i * 31) % 10) / 20]);
    function weerTeken() {
      const w = T.weer; if (!w) return;
      const t = performance.now() / 1000;
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (w === 'regen' || w === 'onweer') {
        ctx.strokeStyle = 'rgba(170,210,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
        for (const [a, b, v] of druppels) {
          const x = ((a * bw + t * 70 * v) % (bw + 40)) - 20, y = ((b * bh + t * 520 * v) % (bh + 40)) - 20;
          ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(20,30,60,.16)'; ctx.fillRect(0, 0, bw, bh);
        if (w === 'onweer' && Math.sin(t * 1.7) * Math.sin(t * 5.3) > .93) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, bw, bh); }
      } else if (w === 'sneeuw') {
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        for (const [a, b, v] of druppels) {
          const x = ((a * bw + Math.sin(t * v + a * 9) * 18) % bw + bw) % bw, y = ((b * bh + t * 40 * v) % (bh + 10)) - 5;
          ctx.beginPath(); ctx.arc(x, y, 1.4 + v, 0, 7); ctx.fill();
        }
      } else if (w === 'mist') {
        const g = ctx.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, 'rgba(220,225,235,.05)'); g.addColorStop(1, 'rgba(220,225,235,.3)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, bw, bh);
      } else if (w === 'zon') {
        const g = ctx.createRadialGradient(bw * .85, bh * .08, 10, bw * .85, bh * .08, Math.max(bw, bh) * .7);
        g.addColorStop(0, 'rgba(255,230,140,.32)'); g.addColorStop(1, 'rgba(255,230,140,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, bw, bh);
      }
      ctx.restore();
    }
    function doelTegel() {
      if (!T.doel) return;
      const [x, y] = T.doel;
      poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], 'rgba(255,255,255,.18)', 'rgba(255,255,255,.8)');
    }
    function teken(t) {
      if (gestopt) return;
      const dt = Math.min(.05, laatste ? (t - laatste) / 1000 : 0); laatste = t;
      if (T.zaal) { beweeg(dt); scharrel(dt); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createLinearGradient(0, 0, 0, bh);
      bg.addColorStop(0, '#0d0e18'); bg.addColorStop(1, '#1a1530');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, bw, bh);
      if (T.zaal) {
        ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (bw / 2 - cam.x * cam.s), dpr * (midY() - cam.y * cam.s));
        muren(); vloer();
        // platte dingen (tapijt) eerst
        for (const m of T.zaal.meubels) if (W().CAT[m.i] && W().CAT[m.i].plat) meubel(m);
        if (T.spook && W().CAT[T.spook.i].plat) spookTeken();
        disco();
        plekStippen();
        doelTegel();
        const dingen = [];
        for (const m of T.zaal.meubels) { const c = W().CAT[m.i]; if (!c || c.plat) continue; const [w, d] = W().maat(m); dingen.push({ d: m.x + w - 1 + m.y + d - 1 + .01, f: () => meubel(m) }); }
        for (const s of T.spelers.values()) {
          dingen.push({ d: s.fx + s.fy + .5, f: () => poppetje(s) });
          if (s.dier) dingen.push({ d: s.dier.fx + s.dier.fy + .45, f: () => dier(s) });
        }
        for (const d of T.dieren) dingen.push({ d: d.fx + d.fy + (d.thuis ? .56 : .45), f: () => dier({ dier: d, richting: d.richting }) });
        if (T.spook && !W().CAT[T.spook.i].plat) { const [w, d] = W().maat(T.spook); dingen.push({ d: T.spook.x + w - 1 + T.spook.y + d - 1 + .02, f: spookTeken }); }
        dingen.sort((a, b) => a.d - b.d).forEach(x => x.f());
        deurBordjes();
        bordjes();
        for (const s of T.spelers.values()) naamkaartje(s);
        for (const s of T.spelers.values()) ballonnen(s);
        effectenTeken();
        dierPraat();
        weerTeken();
      }
      root.requestAnimationFrame(teken);
    }
    /** Bij het neerzetten: een groene stip op elke plek waar het meubel past. */
    function plekStippen() {
      const l = T.spook && T.spook.plekken; if (!l) return;
      ctx.save();
      for (const [x, y] of l) { const [sx, sy] = P(x + .5, y + .5, 0); ctx.fillStyle = 'rgba(94,224,122,.55)'; ctx.beginPath(); ctx.ellipse(sx, sy, 5, 2.6, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    function spookTeken() {
      const m = T.spook, goed = T.spook.goed !== false;
      for (const [x, y] of W().tegelsVan(m)) poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], goed ? 'rgba(94,224,122,.3)' : 'rgba(255,90,90,.35)', goed ? '#5ee07a' : '#ff6b5b');
      meubel(m, .7);
    }

    // ------------------------------------------------------------------ aanraken
    function naarWereld(px, py) { return [(px - bw / 2) / cam.s + cam.x, (py - midY()) / cam.s + cam.y]; }
    function raak(px, py) {
      if (!T.zaal) return null;
      const [wx, wy] = naarWereld(px, py);
      // spelers (voorste eerst)
      const sp = [...T.spelers.values()].filter(s => s.raakVak).sort((a, b) => (b.fx + b.fy) - (a.fx + a.fy));
      for (const s of sp) { const [x, y, w, h] = s.raakVak; if (wx >= x && wx <= x + w && wy >= y && wy <= y + h) return { soort: 'speler', id: s.id, ik: s.ik }; }
      // huisdieren (in de kamer en achter hun baasje aan)
      const dd = T.dieren.concat([...T.spelers.values()].filter(s => s.dier).map(s => s.dier));
      for (const d of dd) { if (!d.raak) continue; const [x, y, w, h] = d.raak; if (wx >= x && wx <= x + w && wy >= y && wy <= y + h) return { soort: 'dier', eig: d.eig, i: d.i }; }
      // tegel onder de vinger; staat er een meubel op of er net achter (hoge dingen), dan dat meubel
      const [tx, ty] = W().vanScherm(wx, wy);
      const ms = T.zaal.meubels.filter(m => !W().CAT[m.i].plat).slice().sort((a, b) => (b.x + b.y) - (a.x + a.y));
      for (const m of ms) {
        const tegels = W().tegelsVan(m);
        if (tegels.some(([a, b]) => a === tx && b === ty)) return { soort: 'meubel', m };
        // hoog meubel: raak ook de plek tot ±1 tegel erboven
        const [mx, my] = P(m.x + W().maat(m)[0] / 2, m.y + W().maat(m)[1] / 2, 0);
        if (Math.abs(wx - mx) < W().TW * .4 && wy < my && wy > my - W().HZ * 1.6) return { soort: 'meubel', m };
      }
      const plat = T.zaal.meubels.find(m => W().CAT[m.i].plat && W().tegelsVan(m).some(([a, b]) => a === tx && b === ty));
      if (T.zaal.cel(tx, ty) !== ' ') return { soort: 'tegel', x: tx, y: ty, plat: plat || null };
      return null;
    }
    const camera = {
      sleep(dx, dy) { cam.x -= dx / cam.s; cam.y -= dy / cam.s; cam.handmatig = performance.now(); },
      zoom(f, px, py) {
        const [a, b] = naarWereld(px, py);
        cam.s = Math.max(.45, Math.min(2.2, cam.s * f));
        const [c, d] = naarWereld(px, py);
        cam.x += a - c; cam.y += b - d; cam.handmatig = performance.now();
      },
      volg(aan) { cam.volg = aan; cam.handmatig = 0; }
    };

    maat();
    root.addEventListener('resize', () => { maat(); });
    root.requestAnimationFrame(teken);
    return {
      zaal, vernieuw, speler, loop, weg, zeg, camera, raak, maat, kamerDieren, effect,
      /** f(speler, emote) zodra iemand in de zaal een emote begint (voor het geluid van een scheetje). */
      bijEmote(f) { T.bijEmote = f; },
      /** Tegel onder een punt op het scherm (ook als er iets op staat). */
      tegelOnder(px, py) { return W().vanScherm(...naarWereld(px, py)); },
      label(slot, tekst) { if (tekst) T.labels.set(slot, tekst); else T.labels.delete(slot); },
      labelsWeg() { T.labels.clear(); },
      feest(aan) { T.feest = !!aan; },
      /** Weer in de zaal: 'regen', 'sneeuw', 'onweer', 'mist', 'zon' of '' (alleen in de tuin). */
      weer(w) { T.weer = w || ''; },
      spook(m) { T.spook = m; },
      ik: () => [...T.spelers.values()].find(s => s.ik) || null,
      spelers: () => T.spelers,
      bijAankomst(id, f) { const s = T.spelers.get(id); if (s) { if (!s.pad.length) f(); else s.aanKomst = f; } },
      stop() { gestopt = true; },
      _T: T
    };
  }

  /** Plaatje van een meubel voor de winkel en je spullen (data-URL, gecachet). */
  const voorbeelden = {};
  function voorbeeld(i, px) {
    px = px || 96;
    const k = i + '@' + px;
    if (voorbeelden[k]) return voorbeelden[k];
    const c = W().CAT[i];
    if (!c || c.soort !== 'm' || !root.document) return '';
    const cv = root.document.createElement('canvas');
    cv.width = cv.height = px * 2;
    const x = cv.getContext('2d');
    const [fw, fd] = c.f || [1, 1];
    const hoog = Math.max(...c.v.map(v => v[0] === 'b' ? v[3] + v[6] : v[3] + v[4]));
    const breed = (fw + fd) * W().TW / 2, totaal = Math.max(breed, (fw + fd) * W().TH / 2 + hoog * W().HZ);
    const s = (px * 2 * .86) / totaal;
    const S = (a, b, z) => { const [p, q] = W().naarScherm(a - .5 - (fw - 1) / 2, b - .5 - (fd - 1) / 2, z); return [p * s + px, q * s + px + (hoog * W().HZ * s) / 2 - (fw + fd) * W().TH * s / 4 + px * .12]; };
    const poly = (pts, vul) => { x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = vul; x.fill(); x.strokeStyle = 'rgba(20,14,30,.45)'; x.lineWidth = 1.2; x.stroke(); };
    for (const v of c.v) {
      if (v[0] === 'b') {
        const [, a, b, z, w, d, h, kl] = v;
        poly([S(a, b + d, z), S(a + w, b + d, z), S(a + w, b + d, z + h), S(a, b + d, z + h)], kl);
        poly([S(a + w, b, z), S(a + w, b + d, z), S(a + w, b + d, z + h), S(a + w, b, z + h)], tint(kl, -.22));
        poly([S(a, b, z + h), S(a + w, b, z + h), S(a + w, b + d, z + h), S(a, b + d, z + h)], tint(kl, .16));
      } else if (v[0] === 'o') {
        const [p, q] = S(v[1], v[2], v[3]), R = v[4] * W().TW * .55 * s;
        const g = x.createRadialGradient(p - R * .35, q - R * .4, R * .1, p, q, R); g.addColorStop(0, tint(v[5], .35)); g.addColorStop(1, tint(v[5], -.18));
        x.beginPath(); x.arc(p, q, R, 0, 7); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(20,14,30,.4)'; x.stroke();
      }
    }
    try { voorbeelden[k] = cv.toDataURL('image/png'); } catch (e) { voorbeelden[k] = ''; }
    return voorbeelden[k];
  }

  root.W2KasteelTeken = { maak, tint, voorbeeld, dierPlaatje, dierTekenaar };
})(typeof window !== 'undefined' ? window : globalThis);
