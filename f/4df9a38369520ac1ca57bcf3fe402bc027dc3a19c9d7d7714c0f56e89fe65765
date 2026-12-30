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
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const W = () => root.W2Kasteel;

  // ------------------------------------------------------------------ kleuren
  const tint = (c, f) => root.W2KasteelDieren.tint(c, f);   // kleur lichter of donkerder (teken-dieren.js)
  const VLOER = {
    steen: ['#7d7f8c', '#737583'], marmer: ['#d9d3c7', '#cdc6b8'], gras: ['#5aa04a', '#519545'], hout: ['#a8743f', '#9b6a38'],
    kerker: ['#4a4752', '#423f49'], tegel: ['#e6e1d6', '#3c3a44'], tapijt: ['#8a3a5a', '#7f3452'], straat: ['#b8a99a', '#ad9d8e'], ijs: ['#bfe6ff', '#acdcfa']
  };
  const WANDH = 2.6;
  const buitenlucht = u => (u >= 8 && u < 17 ? ['#7dbde8', '#a9d18f'] : u >= 6 && u < 21 ? ['#4a4f8c', '#c98a6a'] : ['#141a3a', '#2b4a35']);

  // ------------------------------------------------------------------ hulpjes bij spelers en bewegen
  /** Nieuwe emote: onthoud wanneer hij begon en laat het weten (bv. voor het geluid van een scheetje). */
  function emoteZetten(T, s, e, nieuw) {
    if (e === (s.e || '')) return;
    s.e = e; s.eAt = performance.now();
    if (e && !nieuw && T.bijEmote) try { T.bijEmote(s, e); } catch (x) { stil(x, 'emote'); }
  }
  function avatarZetten(plaatje, s, av) {
    if (av && s.avCode !== JSON.stringify(av)) { s.avCode = JSON.stringify(av); s.av = av; s.img = plaatje(av); }
  }
  /** Huisdier dat achter de speler aan loopt (het eerste dier in zijn spullen). */
  function dierZetten(s, id, v) {
    const dier = String(s.z).split(',').find(i => W().CAT[i] && W().CAT[i].soort === 'd') || null;
    if (dier !== (s.dier && s.dier.i)) s.dier = dier ? { i: dier, eig: id, fx: s.fx - .6, fy: s.fy + .3, spoor: [] } : null;
    if (s.dier) s.dier.wolk = v.dierWolk || null;
  }
  /** Moet een ander naar een nieuwe plek lopen? */
  const moetLopen = (s, v) => !s.ik && v.x != null && (Math.round(s.doelX) !== v.x || Math.round(s.doelY) !== v.y);
  /** Op de volgende tegel aangekomen; is het pad op en ben jij het, dan ben je er. */
  function opTegel(T, s, tx, ty) {
    s.fx = tx; s.fy = ty; s.pad.shift();
    if (!s.pad.length && s.ik) { T.doel = null; if (s.aanKomst) { const f = s.aanKomst; s.aanKomst = null; f(); } }
  }
  /** Een stukje verder over het pad (v = afstand in deze tik). */
  function stapOpPad(T, s, v, dt) {
    const [tx, ty] = s.pad[0];
    const dx = tx - s.fx, dy = ty - s.fy, d = Math.hypot(dx, dy);
    if (dx || dy) s.richting = (dx - dy) >= 0 ? 1 : -1;
    s.voor = (dx + dy) >= 0;
    if (d <= v) opTegel(T, s, tx, ty);
    else { s.fx += dx / d * v; s.fy += dy / d * v; }
    s.stap += dt * 9;
    if (s.e && !W().EMOTE[s.e].duur) s.e = '';
    if (s.dier) s.dier.spoor.push([s.fx, s.fy]);
  }
  /** Het huisdier loopt een stukje achter zijn baasje aan. */
  function dierVolgt(D) {
    if (D.spoor.length > 14) { const [x, y] = D.spoor.shift(); D.fx = x; D.fy = y; D.loopt = true; }
    else D.loopt = false;
  }
  /** De camera schuift alleen mee als je bijna uit beeld loopt. */
  function cameraMee(cs, dt) {
    const { cam, T } = cs;
    const ik = [...T.spelers.values()].find(s => s.ik);
    if (!(ik && cam.volg && performance.now() - cam.handmatig > 4000)) return;
    if (cam.heel && cam.s <= cam.heel + .01) return;   // alles is al in beeld
    const [sx, sy] = W().naarScherm(ik.fx, ik.fy);
    const px = (sx - cam.x) * cam.s, py = (sy - cam.y) * cam.s;
    const mx = cs.bw * .3, my = cs.bh * .22;
    if (Math.abs(px) > mx) cam.x += (px - Math.sign(px) * mx) / cam.s * Math.min(1, dt * 3);
    if (Math.abs(py) > my) cam.y += (py - Math.sign(py) * my) / cam.s * Math.min(1, dt * 3);
  }

  /** De hele straat, van de torens van het kasteel tot en met de dwarsstraat, tussen de balk bovenin en de knoppen onderin. */
  function straatPassend(cs) {
    const { cam } = cs, [van, tot] = root.W2KasteelDorpTeken.HOOG, hoog = tot - van;
    const [a, b] = cs.opts.vrij ? cs.opts.vrij() : [110, cs.bh - 130], past = Math.min((cs.bw - 6) / 530, (b - a - 8) / hoog);
    cam.s = Math.max(.44, Math.min(1.15, past)); cam.x = 0; cam.heel = past >= .44 ? cam.s : 0;
    cam.y = (van + tot) / 2 - ((a + b) / 2 - cs.midY()) / cam.s;
  }

  // ------------------------------------------------------------------ hulpjes bij de vloer en de dieren
  function vloerTegel(cs, z, kl, x, y) {
    const { P, poly } = cs;
    const c = z.cel(x, y); if (c === ' ') return;
    const pts = [P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)];
    poly(pts, kl[(x + y) % 2], 'rgba(0,0,0,.12)');
    if (c !== '.' && W().DEUR[c]) poly(pts, 'rgba(255,214,90,.35)', 'rgba(255,214,90,.7)');   // deur: lichte loper
  }
  /** Dikte van de vloer langs de voorkant. */
  function vloerRand(cs, z, kl, x, y) {
    const { P, poly } = cs;
    if (z.cel(x, y) === ' ') return;
    if (z.cel(x, y + 1) === ' ') poly([P(x, y + 1, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, -.25), P(x, y + 1, -.25)], tint(kl[0], -.35));
    if (z.cel(x + 1, y) === ' ') poly([P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, -.25), P(x + 1, y, -.25)], tint(kl[0], -.5));
  }
  /** Dier in zijn verblijf: blijft zitten en draait zich af en toe om. */
  function dierThuis(d, dt) { d.loopt = false; d.wacht -= dt; if (d.wacht <= 0) { d.wacht = 4 + Math.random() * 8; d.richting = -d.richting; } }
  function dierLoopt(d, dt) {
    const [tx, ty] = d.pad[0], dx = tx - d.fx, dy = ty - d.fy, l = Math.hypot(dx, dy), v = (d.traag ? .9 : 1.8) * dt;
    if (dx || dy) d.richting = (dx - dy) >= 0 ? 1 : -1;
    if (l <= v) { d.fx = tx; d.fy = ty; d.pad.shift(); } else { d.fx += dx / l * v; d.fy += dy / l * v; }
    d.loopt = true;
  }
  /** Uitgerust: een paar tegels verderop een nieuw plekje zoeken. */
  function dierNieuwDoel(T, d) {
    d.wacht = 2 + Math.random() * (d.traag ? 9 : 5);
    const x0 = Math.round(d.fx), y0 = Math.round(d.fy), tx = x0 + Math.round(Math.random() * 6 - 3), ty = y0 + Math.round(Math.random() * 6 - 3);
    if (T.raster[ty] && T.raster[ty][tx] === 0) d.pad = (W().pad(T.raster, [x0, y0], [tx, ty]) || []).slice(0, 6);
  }

  // ------------------------------------------------------------------ weer (over het hele scherm)
  function regenTeken(cs, t, onweer) {
    const { ctx, druppels } = cs;
    ctx.strokeStyle = 'rgba(170,210,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const [a, b, v] of druppels) {
      const x = ((a * cs.bw + t * 70 * v) % (cs.bw + 40)) - 20, y = ((b * cs.bh + t * 520 * v) % (cs.bh + 40)) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,30,60,.16)'; ctx.fillRect(0, 0, cs.bw, cs.bh);
    if (onweer && Math.sin(t * 1.7) * Math.sin(t * 5.3) > .93) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, cs.bw, cs.bh); }
  }
  function sneeuwTeken(cs, t) {
    const { ctx, druppels } = cs;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const [a, b, v] of druppels) {
      const x = ((a * cs.bw + Math.sin(t * v + a * 9) * 18) % cs.bw + cs.bw) % cs.bw, y = ((b * cs.bh + t * 40 * v) % (cs.bh + 10)) - 5;
      ctx.beginPath(); ctx.arc(x, y, 1.4 + v, 0, 7); ctx.fill();
    }
  }
  function mistTeken(cs) {
    const { ctx } = cs;
    const g = ctx.createLinearGradient(0, 0, 0, cs.bh); g.addColorStop(0, 'rgba(220,225,235,.05)'); g.addColorStop(1, 'rgba(220,225,235,.3)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cs.bw, cs.bh);
  }
  function zonTeken(cs) {
    const { ctx } = cs;
    const g = ctx.createRadialGradient(cs.bw * .85, cs.bh * .08, 10, cs.bw * .85, cs.bh * .08, Math.max(cs.bw, cs.bh) * .7);
    g.addColorStop(0, 'rgba(255,230,140,.32)'); g.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, cs.bw, cs.bh);
  }
  const WEER = new Map([
    ['regen', (cs, t) => regenTeken(cs, t, false)], ['onweer', (cs, t) => regenTeken(cs, t, true)],
    ['sneeuw', sneeuwTeken], ['mist', mistTeken], ['zon', zonTeken]
  ]);

  // ------------------------------------------------------------------ hulpjes bij het tekenen van de zaal en aantikken
  /** Doet het baasje (speler s) een salto, dan doet zijn huisdier die een fractie later na: de stand, of null. */
  function saltoVan(s) {
    if (!s || s.e !== 'salto') return null;
    const em = W().EMOTE.salto;
    return root.W2KasteelDieren.saltoStand((performance.now() - (s.eAt || 0)) / 1000, em && em.duur ? em.duur : 3);
  }
  /** Salto van een dier dat in een kamer rondscharrelt: alleen in de kamer van zijn baasje, als die er is (niet in zijn verblijf). */
  function kamerSalto(T, d) {
    if (d.thuis || !T.zaal || T.zaal.eigen !== d.eig) return null;
    return saltoVan(T.spelers.get(d.eig));
  }
  /** Alles wat rechtop staat (meubels, spelers, dieren, het spook), van achter naar voor. */
  function dingenOpVolgorde(cs) {
    const { dier, meubel, poppetje, spookTeken, T } = cs;
    const dingen = [];
    for (const m of T.zaal.meubels) { const c = W().CAT[m.i]; if (!c || c.plat) continue; const [w, d] = W().maat(m); dingen.push({ d: m.x + w - 1 + m.y + d - 1 + .01, f: () => meubel(m) }); }
    for (const s of T.spelers.values()) {
      dingen.push({ d: s.fx + s.fy + .5, f: () => poppetje(s) });
      if (s.dier) dingen.push({ d: s.dier.fx + s.dier.fy + .45, f: () => dier(s, saltoVan(s)) });
    }
    for (const d of T.dieren) dingen.push({ d: d.fx + d.fy + (d.thuis ? .56 : .45), f: () => dier({ dier: d, richting: d.richting }, kamerSalto(T, d)) });
    if (T.spook && !W().CAT[T.spook.i].plat) { const [w, d] = W().maat(T.spook); dingen.push({ d: T.spook.x + w - 1 + T.spook.y + d - 1 + .02, f: spookTeken }); }
    return dingen.sort((a, b) => a.d - b.d);
  }
  function zaalTeken(cs) {
    const { ballonnen, bordjes, cam, ctx, deurBordjes, dierPraat, disco, doelTegel, effectenTeken, meubel, midY, muren, naamkaartje, plekStippen, spookTeken, T, vloer, weerTeken } = cs;
    ctx.setTransform(cs.dpr * cam.s, 0, 0, cs.dpr * cam.s, cs.dpr * (cs.bw / 2 - cam.x * cam.s), cs.dpr * (midY() - cam.y * cam.s));
    if (T.zaal.huizen) root.W2KasteelDorpTeken.straat(cs); else { muren(); vloer(); }
    // platte dingen (tapijt) eerst
    for (const m of T.zaal.meubels) if (W().CAT[m.i] && W().CAT[m.i].plat) meubel(m);
    if (T.spook && W().CAT[T.spook.i].plat) spookTeken();
    disco();
    plekStippen();
    doelTegel();
    dingenOpVolgorde(cs).forEach(x => x.f());
    if (T.zaal.huizen) root.W2KasteelDorpTeken.bordjes(cs); else deurBordjes();
    bordjes();
    for (const s of T.spelers.values()) naamkaartje(s);
    for (const s of T.spelers.values()) ballonnen(s);
    effectenTeken();
    dierPraat();
    weerTeken();
  }
  const binnen = ([x, y, w, h], wx, wy) => wx >= x && wx <= x + w && wy >= y && wy <= y + h;
  /** Speler onder de vinger (voorste eerst). */
  function raakSpeler(T, wx, wy) {
    const sp = [...T.spelers.values()].filter(s => s.raakVak).sort((a, b) => (b.fx + b.fy) - (a.fx + a.fy));
    const s = sp.find(s => binnen(s.raakVak, wx, wy));
    return s ? { soort: 'speler', id: s.id, ik: s.ik } : null;
  }
  /** Huisdier onder de vinger (in de kamer en achter hun baasje aan). */
  function raakDier(T, wx, wy) {
    const dd = T.dieren.concat([...T.spelers.values()].filter(s => s.dier).map(s => s.dier));
    const d = dd.find(d => d.raak && binnen(d.raak, wx, wy));
    return d ? { soort: 'dier', eig: d.eig, i: d.i } : null;
  }
  /** Meubel op de tegel onder de vinger, of er net achter (hoge dingen). */
  function raakMeubel(cs, wx, wy, tx, ty) {
    const { P, T } = cs;
    const ms = T.zaal.meubels.filter(m => !W().CAT[m.i].plat).slice().sort((a, b) => (b.x + b.y) - (a.x + a.y));
    for (const m of ms) {
      const tegels = W().tegelsVan(m);
      if (tegels.some(([a, b]) => a === tx && b === ty)) return { soort: 'meubel', m };
      // hoog meubel: raak ook de plek tot ±1 tegel erboven
      const [mx, my] = P(m.x + W().maat(m)[0] / 2, m.y + W().maat(m)[1] / 2, 0);
      if (Math.abs(wx - mx) < W().TW * .4 && wy < my && wy > my - W().HZ * 1.6) return { soort: 'meubel', m };
    }
    return null;
  }

  /** Naar het dorp: een open poort met groene deuren, en erachter zie je de straat liggen (met de lucht van dit uur). */
  function poortTeken(cs, Q) {
    const { ctx, poly } = cs, lucht = buitenlucht(cs.opts.uur == null ? new Date().getHours() : cs.opts.uur), lijn = 'rgba(20,14,30,.5)';
    const boog = (m, h) => { const l = [Q(m, 0)]; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; l.push(Q(.5 - Math.cos(a) * (.5 - m), h + Math.sin(a) * .4)); } l.push(Q(1 - m, 0)); return l; };
    poly(boog(.04, 1.66), '#cbbf9f', lijn);
    ctx.save(); poly(boog(.12, 1.56), lucht[1]); ctx.clip();
    poly([Q(0, 1.1), Q(1, 1.1), Q(1, 2.2), Q(0, 2.2)], lucht[0]);
    poly([Q(0, 0), Q(1, 0), Q(1, .85), Q(.5, 1), Q(0, .85)], '#7db75c');
    poly([Q(.3, 0), Q(.7, 0), Q(.54, .95), Q(.46, .95)], '#cdbfae');
    for (const [t, b, h, muur, dak] of [[.2, .17, .5, '#a4523c', '#5a4a48'], [.62, .17, .56, '#3f74c8', '#8a3f34']]) {
      poly([Q(t, .55), Q(t + b, .55), Q(t + b, .55 + h), Q(t, .55 + h)], muur, lijn);
      poly([Q(t - .02, .55 + h), Q(t + b + .02, .55 + h), Q(t + b / 2, .8 + h)], dak, lijn);
      poly([Q(t + b * .35, .72), Q(t + b * .65, .72), Q(t + b * .65, .95), Q(t + b * .35, .95)], '#ffdc78');
    }
    ctx.restore();
    for (const [a, b] of [[.12, .23], [.88, .77]]) {   // de deuren staan open
      poly([Q(a, 0), Q(b, 0), Q(b, 1.72), Q(a, 1.56)], '#2f8f55', lijn);
      poly([Q(a + (b - a) * .25, .2), Q(b - (b - a) * .25, .2), Q(b - (b - a) * .25, 1.4), Q(a + (b - a) * .25, 1.35)], '#3fa86a');
    }
  }

  /** spelers, bewegen, de zaal, poppetjes, dieren, weer en effecten tekenen (uit maak). Elke functie krijgt cs mee: de gedeelde stand van maak. */
  const TEKEN = {
    maat(cs) {
      const { canvas } = cs;
      cs.dpr = Math.min(2.5, root.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      cs.bw = r.width; cs.bh = r.height;
      canvas.width = Math.round(cs.bw * cs.dpr); canvas.height = Math.round(cs.bh * cs.dpr);
    },
    // ------------------------------------------------------------------ zaal
    zaal(cs, z) {
      const { cam, T } = cs;
      T.zaal = z; T.raster = W().raster(z); T.doel = null; T.dieren = []; T.effecten = []; T.labels.clear();
      // camera: hele zaal passend, maar niet te klein (dan sleep je)
      const breed = (z.w + z.h) * W().TW / 2 + 40, hoog = (z.w + z.h) * W().TH / 2 + WANDH * W().HZ + 80;
      cam.s = Math.max(.5, Math.min(1.25, Math.min(cs.bw / breed, (cs.bh - 250) / hoog)));
      const [mx, my] = W().naarScherm((z.w - 1) / 2, (z.h - 1) / 2);
      cam.x = mx; cam.y = my - WANDH * W().HZ / 2 + 10;
      cam.heel = 0;
      if (z.huizen) {   // de hele straat in beeld; op een klein scherm schuift hij mee als je loopt
        straatPassend(cs);
      }
      cam.handmatig = 0;
      for (const s of T.spelers.values()) if (!s.ik) T.spelers.delete(s.id);
    },
    /** Straat: opnieuw passend maken als de vrije ruimte verandert (chat open, pijltjes, telefoon gedraaid). */
    pasStraat(cs) { if (cs.T.zaal && cs.T.zaal.huizen && !cs.cam.handmatig) straatPassend(cs); },
    /** Zelfde zaal, andere meubels (kamer ingericht): camera en spelers blijven staan. */
    vernieuw(cs, z) { const { T } = cs; T.zaal = z; T.raster = W().raster(z); },
    // ------------------------------------------------------------------ spelers
    speler(cs, id, v) {
      const { loop, plaatje, T } = cs;
      let s = T.spelers.get(id);
      const nieuw = !s;
      if (!s) {
        s = { id, fx: v.x, fy: v.y, pad: [], richting: 1, bubbels: [], stap: 0, dier: null };
        T.spelers.set(id, s);
      }
      s.naam = v.naam; s.ik = !!v.ik; s.z = v.z || '';
      // emote (zwaaien, dansen …): onthoud wanneer hij begon; titel en judoband
      emoteZetten(T, s, W().emoteId(v.e || ''), nieuw);
      s.ti = v.ti || '';
      s.speelt = v.speelt || '';
      s.band = Number.isInteger(v.j) ? v.j : null;
      avatarZetten(plaatje, s, v.av);
      dierZetten(s, id, v);
      if (moetLopen(s, v)) loop(id, v.x, v.y);
      return s;
    },
    plaatje(cs, av) {
      const { gezicht } = cs;
      const A = cs.opts.avatar || root.W2AVATAR;
      if (!A) return null;
      // zonder achtergrond: alleen het hoofd (met haar, hoed, bril …) op het lijf
      let svg = A.svg(Object.assign({}, A.fix(av), { patroon: 'effen' }), 100).replace(/<rect width="100" height="100" fill="[^"]*"\/>/, '');
      if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      if (gezicht.has(svg)) return gezicht.get(svg);
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      gezicht.set(svg, img);
      return img;
    },
    loop(cs, id, x, y) {
      const { T } = cs;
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
    },
    zeg(cs, id, tekst) {
      const { T } = cs;
      const s = T.spelers.get(id); if (!s) return;
      s.bubbels.push({ tekst: String(tekst).slice(0, 120), t: performance.now() });
      if (s.bubbels.length > 3) s.bubbels.shift();
    },
    // ------------------------------------------------------------------ bewegen
    beweeg(cs, dt) {
      const { T } = cs;
      const v = (T.zaal && T.zaal.huizen ? 6.4 : 3.4) * dt;   // in de lange straat stap je flink door
      for (const s of T.spelers.values()) {
        if (s.pad.length) stapOpPad(T, s, v, dt);
        else s.stap = 0;
        if (s.dier) dierVolgt(s.dier);
        const nu = performance.now();
        s.bubbels = s.bubbels.filter(b => nu - b.t < 9000);
      }
      cameraMee(cs, dt);
    },
    poly(cs, pts, vul, lijn) {
      const { cam, ctx } = cs;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      if (vul) { ctx.fillStyle = vul; ctx.fill(); }
      if (lijn) { ctx.strokeStyle = lijn; ctx.lineWidth = 1 / cam.s; ctx.stroke(); }
    },
    blok(cs, x, y, z, w, d, h, c) {
      const { P, poly } = cs;
      const lijn = 'rgba(20,14,30,.45)';
      poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], c, lijn);           // links-voor
      poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], tint(c, -.22), lijn); // rechts-voor
      poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], tint(c, .16), lijn);   // boven
    },
    bol(cs, x, y, z, r, c) {
      const { cam, ctx, P } = cs;
      const [sx, sy] = P(x, y, z), R = r * W().TW * .55;
      const g = ctx.createRadialGradient(sx - R * .35, sy - R * .4, R * .1, sx, sy, R);
      g.addColorStop(0, tint(c, .35)); g.addColorStop(1, tint(c, -.18));
      ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(20,14,30,.4)'; ctx.lineWidth = 1 / cam.s; ctx.stroke();
    },
    gloed(cs, x, y, z, r, c) {
      const { ctx, P } = cs;
      const [sx, sy] = P(x, y, z), R = r * W().TW * .6;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(sx - R, sy - R, R * 2, R * 2); ctx.restore();
    },
    meubel(cs, m, alfa) {
      const { blok, bol, ctx, gloed } = cs;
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
    },
    vloer(cs) {
      const { T } = cs;
      const z = T.zaal, kl = VLOER[z.vloer] || VLOER.steen;
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) vloerTegel(cs, z, kl, x, y);
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) vloerRand(cs, z, kl, x, y);
    },
    muren(cs) {
      const { deurTeken, P, poly, T } = cs;
      const z = T.zaal, c = z.muur;
      // achtermuur rechts (langs y = 0) en links (langs x = 0)
      for (let x = 0; x < z.w; x++) {
        if (z.cel(x, 0) === ' ') continue;
        const deur = z.cel(x, 0) !== '.';
        poly([P(x, 0, 0), P(x + 1, 0, 0), P(x + 1, 0, WANDH), P(x, 0, WANDH)], tint(c, -.12), 'rgba(0,0,0,.18)');
        const poort = z.cel(x, 0) === 'G' && z.cel(x + 1, 0) === 'G', tweede = z.cel(x, 0) === 'G' && z.cel(x - 1, 0) === 'G';   // brede poort: in één keer bij de tweede tegel
        if (deur && !poort) deurTeken(z.cel(x, 0), t => P(x + t, 0, 0), tweede ? (t, h) => P(x - 1 + t * 2, 0, h) : (t, h) => P(x + t, 0, h));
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
    },
    /** Een deur in de muur. Q(t, h) = punt op de muur (t = 0…1 langs de muur, h = hoogte). Lift: zilveren schuifdeuren
        met een gouden lijst en pijltjes; kamerdeur: houten deur met een knop; anders een donkere boog. */
    deurTeken(cs, letter, _, Q) {
      const { ctx, poly } = cs;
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
      if (letter === 'G') { poortTeken(cs, Q); return; }
      if (letter === 'R') {
        poly([Q(.15, 0), Q(.85, 0), Q(.85, 1.6), Q(.5, 1.82), Q(.15, 1.6)], '#8a5a2e', 'rgba(255,214,90,.7)');
        poly([Q(.22, .1), Q(.78, .1), Q(.78, 1.5), Q(.5, 1.68), Q(.22, 1.5)], '#a06a36', 'rgba(0,0,0,.25)');
        const [kx, ky] = Q(.7, .8); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(kx, ky, 2.2, 0, 7); ctx.fill();
        return;
      }
      poly([Q(.18, 0), Q(.82, 0), Q(.82, 1.55), Q(.5, 1.8), Q(.18, 1.55)], '#1b1420', 'rgba(255,214,90,.6)');
    },
    /** Bordjes met icoon boven de deuren (waar gaat hij heen, of van wie is de kamer). */
    deurBordjes(cs) {
      const { cam, ctx, P, T } = cs;
      const z = T.zaal; if (!z.bord) return;
      // even groot op het scherm, hoe ver je ook in- of uitzoomt
      const f = Math.max(.9, .8 / cam.s);
      ctx.save(); ctx.font = '800 ' + Math.round(12 * f) + 'px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const een = (x, y, wx, wy, hoger) => {
        const tekst = z.bord(x, y); if (!tekst) return;
        let [sx, sy] = P(wx, wy, WANDH - .12);
        if (hoger) sy -= 30 * f;   // om en om hoger, zodat bordjes van deuren vlak naast elkaar niet overlappen
        let t = tekst; while (ctx.measureText(t).width > 130 * f && t.length > 4) t = t.slice(0, -2) + '…';
        const b = ctx.measureText(t).width + 14 * f, h = 22 * f, half = cs.bw / 2 / cam.s - b / 2 - 4 * f;
        if (Math.abs(sx - cam.x) < half + b) sx = Math.max(cam.x - half, Math.min(cam.x + half, sx));   // net over de rand: terug in beeld
        ctx.fillStyle = z.cel(x, y) === 'L' ? 'rgba(200,166,64,.95)' : z.cel(x, y) === 'G' ? 'rgba(33,115,66,.97)' : 'rgba(20,22,31,.9)'; ctx.strokeStyle = 'rgba(255,214,90,.85)'; ctx.lineWidth = f;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx - b / 2, sy - h / 2, b, h, 7 * f) : ctx.rect(sx - b / 2, sy - h / 2, b, h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = z.cel(x, y) === 'L' ? '#211a02' : '#fff'; ctx.fillText(t, sx, sy + 1);
      };
      const isDeur = c => c !== '.' && c !== ' ';
      // langs een muur ligt de volgende deur lager op het scherm: tel van achteren en zet om en om de voorgaande hoger
      let n = 0, vorige = 99;
      for (let x = z.w - 1; x >= 0; x--) if (isDeur(z.cel(x, 0)) && !(z.cel(x, 0) === 'G' && z.cel(x - 1, 0) === 'G')) { n = vorige - x <= 3 ? n + 1 : 0; vorige = x; een(x, 0, x + (z.cel(x + 1, 0) === 'G' ? 1 : .5), 0, n % 2 === 1); }
      n = 0; vorige = 99;
      for (let y = z.h - 1; y >= 1; y--) if (isDeur(z.cel(0, y))) { n = vorige - y <= 3 ? n + 1 : 0; vorige = y; een(0, y, 0, y + .5, n % 2 === 1); }
      ctx.restore();
    },
    zitHoogte(cs, s) {
      const { T } = cs;
      if (s.pad.length) return 0;
      const x = Math.round(s.fx), y = Math.round(s.fy);
      if (!T.raster || !T.raster[y] || T.raster[y][x] !== 2) return 0;
      const m = T.zaal.meubels.find(m => W().tegelsVan(m).some(([a, b]) => a === x && b === y));
      return m ? (W().CAT[m.i].zit || 0) : 0;
    },
    /** Huisdieren die in een kamer rondscharrelen: [{ i, eig, wolk }]. Ze houden hun plek als de lijst hetzelfde blijft. */
    kamerDieren(cs, lijst) {
      const { plekVoorDier, T } = cs;
      const oud = new Map(T.dieren.map(d => [d.eig + '/' + d.i, d]));
      T.dieren = (lijst || []).map((x, n) => {
        const d = oud.get(x.eig + '/' + x.i) || Object.assign({ fx: 0, fy: 0, pad: [], richting: 1, wacht: Math.random() * 2 }, plekVoorDier(n));
        d.i = x.i; d.eig = x.eig; d.wolk = x.wolk || null; d.traag = !!x.traag;
        // in zijn eigen verblijf (terrarium): daar blijft hij zitten, op de bodem
        if (x.thuis) { d.thuis = true; d.fx = x.thuis[0]; d.fy = x.thuis[1]; d.z = .22; d.pad = []; }
        else if (d.thuis) { Object.assign(d, plekVoorDier(n)); d.thuis = false; d.z = 0; }
        return d;
      });
    },
    plekVoorDier(cs, n) {
      const { T } = cs;
      const vrij = [];
      if (T.raster) for (let y = 0; y < T.raster.length; y++) for (let x = 0; x < T.raster[y].length; x++) if (T.raster[y][x] === 0) vrij.push([x, y]);
      const [x, y] = vrij.length ? vrij[(n * 7 + Math.floor(Math.random() * vrij.length)) % vrij.length] : [1, 1];
      return { fx: x, fy: y };
    },
    scharrel(cs, dt) {
      const { T } = cs;
      for (const d of T.dieren) {
        if (d.thuis) { dierThuis(d, dt); continue; }
        if (d.pad.length) { dierLoopt(d, dt); continue; }
        d.loopt = false;
        d.wacht -= dt;
        if (d.wacht > 0 || !T.raster) continue;
        dierNieuwDoel(T, d);
      }
      const nu = performance.now();
      T.effecten = T.effecten.filter(e => nu - e.t < 1600);
    },
    /** Iets laten opborrelen boven een dier (🍖, ❤️, 🫧 …). */
    effect(cs, eig, i, tekst) {
      const { T } = cs;
      const d = T.dieren.find(d => d.eig === eig && d.i === i) || ((T.spelers.get(eig) || {}).dier);
      if (!d || !d.kop) return;
      for (let n = 0; n < 4; n++) T.effecten.push({ d, tekst, t: performance.now() + n * 160, dx: (Math.random() - .5) * 26 });
    },
    effectenTeken(cs) {
      const { ctx, T } = cs;
      const nu = performance.now();
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '18px system-ui';
      for (const e of T.effecten) {
        const a = (nu - e.t) / 1600; if (a < 0 || !e.d.kop) continue;
        ctx.globalAlpha = Math.max(0, 1 - a);
        ctx.fillText(e.tekst, e.d.kop[0] + e.dx, e.d.kop[1] - a * 40);
      }
      ctx.restore();
    },
    naamkaartje(cs, s) {
      const { ctx } = cs;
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
    },
    dierPraat(cs) {
      const { ctx, PRAAT, T } = cs;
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
    },
    ballonnen(cs, s) {
      const { afbreken, ctx } = cs;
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
    },
    afbreken(cs, t, max) {
      const { ctx } = cs;
      const woorden = t.split(' '), uit = []; let r = '';
      for (const w of woorden) { const p = r ? r + ' ' + w : w; if (ctx.measureText(p).width > max && r) { uit.push(r); r = w; } else r = p; }
      if (r) uit.push(r);
      return uit.slice(0, 4);
    },
    /** Bordjes boven meubels (bv. "♟️ 1/2" boven een tafel in de speelzaal): labels = Map(slot → tekst). */
    bordjes(cs) {
      const { ctx, P, T } = cs;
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
    },
    /** Feestavond: gekleurde lichtvlekken die over de vloer dansen. */
    disco(cs) {
      const { ctx, P, T } = cs;
      if (!T.feest) return;
      const z = T.zaal, t = performance.now() / 1000, kl = ['rgba(255,80,200,.22)', 'rgba(80,200,255,.22)', 'rgba(255,220,80,.2)', 'rgba(120,255,140,.2)'];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const fx = (z.w / 2) + Math.sin(t * (.6 + i * .13) + i) * z.w * .4, fy = (z.h / 2) + Math.cos(t * (.5 + i * .11) + i * 2) * z.h * .4;
        const [x, y] = P(fx, fy, 0);
        ctx.fillStyle = kl[i % kl.length]; ctx.beginPath(); ctx.ellipse(x, y, 34, 17, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    },
    weerTeken(cs) {
      const { ctx, T } = cs;
      const w = T.weer; if (!w) return;
      const t = performance.now() / 1000;
      ctx.save(); ctx.setTransform(cs.dpr, 0, 0, cs.dpr, 0, 0);
      const weer = WEER.get(w); if (weer) weer(cs, t);
      ctx.restore();
    },
    doelTegel(cs) {
      const { P, poly, T } = cs;
      if (!T.doel) return;
      const [x, y] = T.doel;
      poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], 'rgba(255,255,255,.18)', 'rgba(255,255,255,.8)');
    },
    teken(cs, t) {
      const { beweeg, ctx, scharrel, T, teken } = cs;
      if (cs.gestopt) return;
      const dt = Math.min(.05, cs.laatste ? (t - cs.laatste) / 1000 : 0); cs.laatste = t;
      if (T.zaal) { beweeg(dt); scharrel(dt); }
      ctx.setTransform(cs.dpr, 0, 0, cs.dpr, 0, 0);
      const bg = ctx.createLinearGradient(0, 0, 0, cs.bh);
      const lucht = T.zaal && T.zaal.huizen && buitenlucht(new Date().getHours());   // in het dorp zie je de lucht van dit uur
      bg.addColorStop(0, lucht ? lucht[0] : '#0d0e18'); bg.addColorStop(1, lucht ? lucht[1] : '#1a1530');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cs.bw, cs.bh);
      if (T.zaal) zaalTeken(cs);
      root.requestAnimationFrame(teken);
    },
    /** Bij het neerzetten: een groene stip op elke plek waar het meubel past. */
    plekStippen(cs) {
      const { ctx, P, T } = cs;
      const l = T.spook && T.spook.plekken; if (!l) return;
      ctx.save();
      for (const [x, y] of l) { const [sx, sy] = P(x + .5, y + .5, 0); ctx.fillStyle = 'rgba(94,224,122,.55)'; ctx.beginPath(); ctx.ellipse(sx, sy, 5, 2.6, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    },
    spookTeken(cs) {
      const { meubel, P, poly, T } = cs;
      const m = T.spook, goed = T.spook.goed !== false;
      for (const [x, y] of W().tegelsVan(m)) poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], goed ? 'rgba(94,224,122,.3)' : 'rgba(255,90,90,.35)', goed ? '#5ee07a' : '#ff6b5b');
      meubel(m, .7);
    },
    // ------------------------------------------------------------------ aanraken
    naarWereld(cs, px, py) { const { cam, midY } = cs; return [(px - cs.bw / 2) / cam.s + cam.x, (py - midY()) / cam.s + cam.y]; },
    raak(cs, px, py) {
      const { naarWereld, T } = cs;
      if (!T.zaal) return null;
      const [wx, wy] = naarWereld(px, py);
      const iemand = raakSpeler(T, wx, wy) || raakDier(T, wx, wy);
      if (iemand) return iemand;
      // tegel onder de vinger; staat er een meubel op of er net achter (hoge dingen), dan dat meubel
      const [tx, ty] = W().vanScherm(wx, wy);
      const m = raakMeubel(cs, wx, wy, tx, ty);
      if (m) return m;
      const huis = T.zaal.huizen && root.W2KasteelDorpTeken.raakHuis(cs, wx, wy);
      if (huis) return huis;
      const plat = T.zaal.meubels.find(m => W().CAT[m.i].plat && W().tegelsVan(m).some(([a, b]) => a === tx && b === ty));
      if (T.zaal.cel(tx, ty) !== ' ') return { soort: 'tegel', x: tx, y: ty, plat: plat || null };
      return null;
    }
  };

  // het poppetje (schaduw, cape, benen, romp, armen, hoofd, emote, naamkaartje) staat in teken-poppetje.js
  Object.assign(TEKEN, root.W2KasteelPoppetje(tint));

  // Huisdieren zeggen af en toe iets (idee van Julian): om de 30 s een wolkje van 2,5 s, niet allemaal tegelijk.
  const PRAAT = { hond: 'Woef!', kat: 'Miauw!', kikker: 'Kwaak!', uil: 'Oehoe!', draakje: 'Grrraah!', eenhoorn: 'Hihihi!', robotje: 'Bliep bliep!', slijmpje: 'Blub blub',
    sterschildpad: 'Mmm… sla?', konijn: 'Snuf snuf', ijsdraak: 'Brrrr!', feniks: 'Kriiie!' };
  /** Weer in de kasteeltuin (weer/weer.js): regen, sneeuw, onweer, mist of zon, over het hele scherm. */
  const druppels = Array.from({ length: 110 }, (_, i) => [((i * 7919) % 997) / 997, ((i * 104729) % 991) / 991, .7 + ((i * 31) % 10) / 20]);
  /** De camera: slepen, zoomen rond een punt en een speler volgen. */
  function maakCamera(cam, naarWereld) {
    return {
      sleep(dx, dy) { cam.x -= dx / cam.s; cam.y -= dy / cam.s; cam.handmatig = performance.now(); },
      zoom(f, px, py) {
        const [a, b] = naarWereld(px, py);
        cam.s = Math.max(.45, Math.min(2.2, cam.s * f));
        const [c, d] = naarWereld(px, py);
        cam.x += a - c; cam.y += b - d; cam.handmatig = performance.now();
      },
      volg(aan) { cam.volg = aan; cam.handmatig = 0; }
    };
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

    const weg = id => T.spelers.delete(id);


    // ------------------------------------------------------------------ tekenen
    const scherm = (x, y, z) => { const [a, b] = W().naarScherm(x, y, z); return [a, b]; };
    // tegel-coördinaat (x, y) op de vloer = hoek; naarScherm geeft het midden → schuif een halve tegel
    const P = (x, y, z) => scherm(x - .5, y - .5, z);
    // huisdieren en hun evolutie tekenen: zie teken-dieren.js
    const { dier } = root.W2KasteelDieren.maak(ctx, P, opts);

    // spelers, bewegen, de zaal, poppetjes, dieren, weer en effecten tekenen: de functies staan in TEKEN (buiten maak); cs geeft ze de gedeelde stand mee.
    const via = n => (...a) => TEKEN[n](cs, ...a);
    const maat = via('maat'), zaal = via('zaal'), vernieuw = via('vernieuw'), speler = via('speler'), plaatje = via('plaatje'), loop = via('loop'),
      zeg = via('zeg'), beweeg = via('beweeg'), poly = via('poly'), blok = via('blok'), bol = via('bol'), gloed = via('gloed'),
      meubel = via('meubel'), vloer = via('vloer'), muren = via('muren'), deurTeken = via('deurTeken'), deurBordjes = via('deurBordjes'),
      emote = via('emote'), opMat = via('opMat'), poppetjeSchaduw = via('poppetjeSchaduw'), poppetjeSaltoEnThe = via('poppetjeSaltoEnThe'),
      poppetjeAchterkantCapeVleugels = via('poppetjeAchterkantCapeVleugels'), poppetjeBenenInEen = via('poppetjeBenenInEen'),
      poppetjeRompEnArmen = via('poppetjeRompEnArmen'), poppetjeArmenBijZwaaien = via('poppetjeArmenBijZwaaien'),
      poppetjeInDeHand = via('poppetjeInDeHand'), poppetjeHoofdDeAvatar = via('poppetjeHoofdDeAvatar'),
      poppetjeEmoteBovenHet = via('poppetjeEmoteBovenHet'), poppetjeNaamkaartjeBovenHet = via('poppetjeNaamkaartjeBovenHet'),
      poppetje = via('poppetje'), zitHoogte = via('zitHoogte'), kamerDieren = via('kamerDieren'), plekVoorDier = via('plekVoorDier'),
      scharrel = via('scharrel'), effect = via('effect'), effectenTeken = via('effectenTeken'), naamkaartje = via('naamkaartje'),
      dierPraat = via('dierPraat'), ballonnen = via('ballonnen'), afbreken = via('afbreken'), bordjes = via('bordjes'), disco = via('disco'),
      weerTeken = via('weerTeken'), doelTegel = via('doelTegel'), teken = via('teken'), plekStippen = via('plekStippen'),
      pasStraat = via('pasStraat'), spookTeken = via('spookTeken'), naarWereld = via('naarWereld'), raak = via('raak');
    const cs = { afbreken, ballonnen, beweeg, get bh() { return bh; }, set bh(v) { bh = v; }, blok, bol, bordjes,
      get bw() { return bw; }, set bw(v) { bw = v; }, cam, canvas, ctx, deurBordjes, deurTeken, dier, dierPraat,
      disco, doelTegel, get dpr() { return dpr; }, set dpr(v) { dpr = v; }, druppels, effectenTeken, emote,
      get gestopt() { return gestopt; }, set gestopt(v) { gestopt = v; }, gezicht, gloed,
      get laatste() { return laatste; }, set laatste(v) { laatste = v; }, loop, meubel, midY, muren, naamkaartje,
      naarWereld, opMat, get opts() { return opts; }, set opts(v) { opts = v; }, P, plaatje, plekStippen,
      plekVoorDier, poly, poppetje, poppetjeAchterkantCapeVleugels, poppetjeArmenBijZwaaien, poppetjeBenenInEen,
      poppetjeEmoteBovenHet, poppetjeHoofdDeAvatar, poppetjeInDeHand, poppetjeNaamkaartjeBovenHet,
      poppetjeRompEnArmen, poppetjeSaltoEnThe, poppetjeSchaduw, PRAAT, scharrel, spookTeken, T, teken, vloer,
      weerTeken, zitHoogte };


    const camera = maakCamera(cam, naarWereld);
    maat();
    root.addEventListener('resize', () => { maat(); pasStraat(); });
    root.requestAnimationFrame(teken);
    return {
      zaal, pasStraat, vernieuw, speler, loop, weg, zeg, camera, raak, maat, kamerDieren, effect,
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
      anderen: () => [...T.spelers.values()].filter(s => !s.ik),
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
    const cv = voorbeeldTekenen(c, px);
    try { voorbeelden[k] = cv.toDataURL('image/png'); } catch (e) { voorbeelden[k] = ''; }
    return voorbeelden[k];
  }
  /** Het meubel schuin van boven op een nieuw canvas van 2 × px. */
  function voorbeeldTekenen(c, px) {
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
    return cv;
  }

  const { dierPlaatje, dierTekenaar } = root.W2KasteelDieren;
  root.W2KasteelTeken = { maak, tint, voorbeeld, dierPlaatje, dierTekenaar };
})(typeof window !== 'undefined' ? window : globalThis);
