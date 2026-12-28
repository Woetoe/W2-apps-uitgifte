/* W2 Apps — Royal Lounge Castle: een speler als poppetje tekenen (hoort bij teken.js). Schaduw, salto, cape en
   vleugels, benen, romp en armen, wat je in je hand hebt, het hoofd met de avatar, de emote en het naamkaartje.
   W2KasteelPoppetje(tint) geeft de functies; teken.js voegt ze bij zijn TEKEN-tabel. Elke functie krijgt cs mee,
   de gedeelde stand van de tekenaar. Laden vóór teken.js. */
(function (root) {
  'use strict';
  const W = () => root.W2Kasteel;

  let tint = null;   // komt van teken.js (zie W2KasteelPoppetje)

  // ---------------- achterkant: vleugels, cape, jetpack
  function vleugels(ctx, sx, voet) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; for (const k of [-1, 1]) { const fl = Math.sin(performance.now() / 180) * 3; ctx.beginPath(); ctx.moveTo(sx + k * 4, voet - 36); ctx.quadraticCurveTo(sx + k * (26 + fl), voet - 58, sx + k * 24, voet - 26); ctx.quadraticCurveTo(sx + k * 14, voet - 30, sx + k * 4, voet - 24); ctx.fill(); ctx.stroke(); } }
  /** Rode cape, of de kosmoscape (paars verloop met sterretjes). */
  function cape(ctx, kos, sx, voet, loop) { const g = kos ? ctx.createLinearGradient(sx, voet - 40, sx, voet) : null; if (g) { g.addColorStop(0, '#2a1a6a'); g.addColorStop(1, '#c04aff'); } ctx.fillStyle = g || '#c4373a'; ctx.beginPath(); ctx.moveTo(sx - 9, voet - 38); ctx.lineTo(sx + 9, voet - 38); ctx.lineTo(sx + 13 + loop, voet - 2); ctx.lineTo(sx - 13 + loop, voet - 2); ctx.fill(); if (kos) { ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) ctx.fillRect(sx - 8 + (i * 7) % 16, voet - 30 + i * 5, 1.5, 1.5); } }
  /** Jetpack, met vlammen als je loopt. */
  function jetpack(ctx, loopt, sx, voet) { ctx.fillStyle = '#9fb4cc'; ctx.fillRect(sx - 12, voet - 38, 8, 16); ctx.fillRect(sx + 4, voet - 38, 8, 16); if (loopt) { ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(sx - 12, voet - 22); ctx.lineTo(sx - 8, voet - 10 - Math.random() * 6); ctx.lineTo(sx - 4, voet - 22); ctx.moveTo(sx + 4, voet - 22); ctx.lineTo(sx + 8, voet - 10 - Math.random() * 6); ctx.lineTo(sx + 12, voet - 22); ctx.fill(); } }

  // ---------------- armen
  /** Achterste arm hangt, de voorste stoot vooruit (boksen) of brengt het glaasje naar je mond (shotje). */
  function armStoot(ctx, z) {
    const { em, huid, kk, r, sx, voet } = z;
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
  }
  /** Armen omhoog: zwaaien (één arm), dansen en klappen (allebei). */
  function armenOp(ctx, z) {
    const { em, huid, kk, loop, sx, voet } = z;
    const zw = Math.sin(em.t * (em.id === 'klap' ? 16 : 10)) * 5;
    if (em.id === 'zwaai') { ctx.fillRect(sx - 14, voet - 34 - loop, 5, 15); ctx.save(); ctx.translate(sx + 11, voet - 34); ctx.rotate(-2.6 + zw / 20); ctx.fillRect(-2.5, 0, 5, 15); ctx.fillStyle = huid; ctx.fillRect(-2.5, 13, 5, 4); ctx.restore(); ctx.fillStyle = huid; ctx.fillRect(sx - 14, voet - 20 - loop, 5, 4); }
    else for (const k of [-1, 1]) { ctx.save(); ctx.translate(sx + k * 11, voet - 34); ctx.rotate(k * (em.id === 'klap' ? 2.4 + zw / 30 : 2.7 + zw / 15)); ctx.fillStyle = tint(kk, -.15); ctx.fillRect(-2.5, 0, 5, 15); ctx.fillStyle = huid; ctx.fillRect(-2.5, 13, 5, 4); ctx.restore(); }
  }
  /** Alleen de achterste arm, langs het lijf. */
  function armAchter(ctx, { huid, r, sx, voet }) { const ax = sx - r * 11; ctx.fillRect(ax - 2.5, voet - 34, 5, 15); ctx.fillStyle = huid; ctx.fillRect(ax - 2.5, voet - 20, 5, 4); }
  function armenLangsLijf(ctx, z) {
    const { huid, loop, sx, voet } = z;
    ctx.fillRect(sx - 14, voet - 34 - loop, 5, 15); ctx.fillRect(sx + 9, voet - 34 + loop, 5, 15);
    ctx.fillStyle = huid; ctx.fillRect(sx - 14, voet - 20 - loop, 5, 4); ctx.fillRect(sx + 9, voet - 20 + loop, 5, 4);
  }

  // ---------------- zweep
  // Eén slag duurt SLAG seconden (twee per emote), de knal valt op KNAL. Het geluid (muziek.js) heeft dezelfde tijden.
  const SLAG = 1.5, KNAL = .9;
  /** Stand van de zweep op t seconden: arm = hoek (0 = hangt, 1 = recht vooruit, 2 = omhoog), uit = 0 (achter je) tot 1 (gestrekt), knal = 0 tot 1. */
  function zweepStand(t) {
    const f = t % SLAG, haal = Math.min(1, f / .6), sla = Math.max(0, Math.min(1, (f - .7) / (KNAL - .7))), terug = Math.max(0, Math.min(1, (f - 1.15) / (SLAG - 1.15)));
    return { arm: (haal * 1.8 - sla * .8) * (1 - terug), uit: sla * (1 - terug), haal: haal * (1 - terug), knal: f >= KNAL && f < KNAL + .25 ? 1 - (f - KNAL) / .25 : 0 };
  }
  /** Het leer: een kromme van dik naar dun, met een los puntje. */
  function leer(ctx, p) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3b2110'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); ctx.stroke();
    ctx.strokeStyle = '#9a5b2c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); ctx.stroke();
    ctx.restore();
  }
  /** Opgerold in je hand als je loopt of staat. */
  function zweepRol(ctx, x, y) {
    ctx.save();
    for (const [kl, d] of [['#3b2110', 3.2], ['#9a5b2c', 1.6]]) { ctx.strokeStyle = kl; ctx.lineWidth = d; ctx.beginPath(); ctx.ellipse(x, y + 7, 6, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + 1.5, y + 8, 4, 6, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#3b2110'; ctx.fillRect(x - 2, y - 9, 4, 11); ctx.fillStyle = '#f2c230'; ctx.fillRect(x - 2.5, y - 10, 5, 2.5);
    ctx.restore();
  }
  /** Plaatje van de zweep voor de winkel en je spullen (data-URL, één keer gemaakt per maat). */
  const plaatjes = new Map();
  function zweepPlaatje(px) {
    if (!plaatjes.has(px)) {
      const cv = root.document.createElement('canvas'); cv.width = cv.height = px * 2;
      const x = cv.getContext('2d'); x.scale(px / 18, px / 18); zweepRol(x, 17, 14);
      try { plaatjes.set(px, cv.toDataURL('image/png')); } catch (e) { plaatjes.set(px, ''); }
    }
    return plaatjes.get(px);
  }
  /** Arm en zweep tijdens het knallen: ophalen, slaan, knal vooruit in de lucht. */
  function zweepSlag(ctx, z) {
    const { em, huid, kk, r, sx, voet } = z, st = zweepStand(em.t);
    const a = st.arm * Math.PI / 2, ox = sx + r * 11, oy = voet - 33;
    const hx = ox + r * Math.sin(a) * 16, hy = oy + Math.cos(a) * 16;
    const m = (van, tot) => van + (tot - van) * st.uit, h = st.haal;
    // punt: van slap langs je been, via achter je hoofd, naar gestrekt voor je
    const px = m(hx - r * 46 * h, sx + r * 74), py = m(hy + 18 - 10 * h, voet - 36);
    leer(ctx, [hx, hy, m(hx - r * 12 * h, hx + r * 16), m(hy - 26 * h + 6, hy - 10), m(hx - r * 40 * h, hx + r * 32), m(hy - 22 * h + 12, hy + 6), px, py]);
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(-r * a); ctx.fillStyle = tint(kk, -.15); ctx.fillRect(-2.5, 0, 5, 15); ctx.fillStyle = huid; ctx.fillRect(-2.5, 13, 5, 4); ctx.fillStyle = '#3b2110'; ctx.fillRect(-2, 16, 4, 8); ctx.restore();
    if (st.knal) {
      ctx.save(); ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; ctx.globalAlpha = st.knal; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, d = 5 + (1 - st.knal) * 6; ctx.moveTo(px + Math.cos(w) * d, py + Math.sin(w) * d); ctx.lineTo(px + Math.cos(w) * (d + 6), py + Math.sin(w) * (d + 6)); }
      ctx.stroke(); ctx.restore();
    }
  }
  /** Boven je hoofd: "KNAL!" vlak na elke klap. */
  function zweepTekst(ctx, { em, r, sx, top }) {
    const f = em.t % SLAG; if (f < KNAL) return;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - (f - KNAL) / (SLAG - KNAL)); ctx.font = '900 13px Figtree, system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(13,8,32,.9)'; ctx.fillStyle = '#ffd23f';
    ctx.strokeText('KNAL!', sx + r * 46, top + 14); ctx.fillText('KNAL!', sx + r * 46, top + 14); ctx.restore();
  }

  // ---------------- emote boven het hoofd
  function slaapZ(ctx, { em, sx, top }) { ctx.font = '800 13px Figtree, system-ui'; ctx.fillStyle = '#cfe0ff'; for (let i = 0; i < 3; i++) { const f = (em.t * .8 + i / 3) % 1; ctx.globalAlpha = 1 - f; ctx.fillText('z', sx + 14 + f * 14, top - 2 - f * 26); } ctx.globalAlpha = 1; }
  /** Drie hartjes, kusjes of handjes die opstijgen. */
  function opstijgen(ctx, { em, sx, top }) { const t = { hart: '❤️', kus: '💋', klap: '👏' }[em.id]; for (let i = 0; i < 3; i++) { const f = (em.t * .7 + i / 3) % 1; ctx.globalAlpha = 1 - f; ctx.font = '14px system-ui'; ctx.fillText(t, sx - 12 + i * 12, top - 6 - f * 30); } ctx.globalAlpha = 1; }
  function scheetje(ctx, { em, r, sx, voet }) { for (let i = 0; i < 4; i++) { const f = (em.t * .9 + i / 4) % 1; ctx.globalAlpha = (1 - f) * .9; ctx.font = (12 + f * 14) + 'px system-ui'; ctx.fillText('💨', sx - r * (14 + f * 28), voet - 14 - f * 12); } ctx.globalAlpha = 1; }
  /** Bordje boven je hoofd: welk spel en je score. */
  function speelBordje(ctx, { em, s, sx, top }) {
    const t = '🕹️ ' + (s.speelt || 'Retrokelder');
    ctx.font = '800 10px Figtree, system-ui, sans-serif';
    const w = ctx.measureText(t).width + 12, y = top - 24 + Math.sin(em.t * 3) * 1.5;
    ctx.fillStyle = 'rgba(13,8,32,.9)'; ctx.strokeStyle = '#ff6bd6'; ctx.lineWidth = 1.5;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx - w / 2, y - 10, w, 16, 8); else ctx.rect(sx - w / 2, y - 10, w, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.fillText(t, sx, y - 2);
  }
  const EMOTE_TEKEN = new Map([['slaap', slaapZ], ['hart', opstijgen], ['kus', opstijgen], ['klap', opstijgen], ['scheet', scheetje], ['speel', speelBordje], ['zweep', zweepTekst]]);
  /** Het teken van de emote naast je hoofd (na het shotje: 🥴). */
  function emoteTeken(ctx, z) {
    const { em, sx, top } = z;
    const op = Math.sin(em.t * 4) * 3;
    const f = EMOTE_TEKEN.get(em.id);
    if (f) f(ctx, z);
    else ctx.fillText(em.id === 'shot' && em.t >= 2.4 ? '🥴' : em.d.e, sx + 20, top + 2 + op);
  }

  // ---------------- houding en kleren
  /** Kleur van je kleren: wit judopak, je avatarkleur, of blauw. */
  function kledingKleur(s, gi) {
    if (gi) return '#f6f4ee';
    const av = s.av;
    return av && av.kk && av.kk !== 'regenboog' && av.kleding !== 'geen' ? av.kk : '#3c78c8';
  }
  /** Zitten of slapen op de grond, heen en weer dansen, op en neer springen. */
  function houding(em) {
    const id = em ? em.id : '';
    return {
      grond: id === 'zit' || id === 'slaap',
      dans: id === 'dans' ? Math.sin(em.t * 9) * 4 : 0,
      spring: id === 'spring' ? Math.abs(Math.sin(em.t * 5)) * 16 : 0
    };
  }
  const POPPETJE = {
    // ---------------- poppetje
    /** Loopt de emote nog? (duur 0 = tot je weer loopt) */
    emote(cs, s) {
      if (!s.e) return null;
      const d = W().EMOTE[s.e]; if (!d) return null;
      const t = (performance.now() - (s.eAt || 0)) / 1000;
      return d.duur && t > d.duur ? null : { id: s.e, t, d };
    },
    /** Staat iemand op een judomat? */
    opMat(cs, s) {
      const { T } = cs;
      if (!T.zaal || s.pad.length) return false;
      const x = Math.round(s.fx), y = Math.round(s.fy);
      return T.zaal.meubels.some(m => m.i === 'judomat' && W().tegelsVan(m).some(([a, b]) => a === x && b === y));
    },
      // schaduw
    poppetjeSchaduw(cs, z) {
      const { ctx, P } = cs;
      const { s, spul, sx, sy, x, y, zit } = z;
      const [hx, hy] = P(x, y, 0);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(hx, hy, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      if (spul.has('gloed')) { const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 26); g.addColorStop(0, 'rgba(255,215,80,.7)'); g.addColorStop(1, 'rgba(255,215,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy, 26, 13, 0, 0, Math.PI * 2); ctx.fill(); }
      if (spul.has('sterrenstof')) for (let i = 0; i < 6; i++) { const a = performance.now() / 700 + i; ctx.fillStyle = ['#fff6a0', '#a0e0ff', '#ffb0e0'][i % 3]; ctx.fillRect(sx + Math.cos(a) * 20 - 1.5, sy - 30 + Math.sin(a * 1.3) * 22, 3, 3); }
      if (spul.has('skateboard') && !zit) { ctx.fillStyle = '#ff4fa3'; ctx.fillRect(sx - 16, hy - 4, 32, 5); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(sx - 10, hy + 2, 2.5, 0, 7); ctx.arc(sx + 10, hy + 2, 2.5, 0, 7); ctx.fill(); }
      const voet = spul.has('skateboard') && !zit ? sy - 5 : spul.has('jetpack') && s.pad.length ? sy - 10 : sy;
      const r = s.richting;
      return { r, voet };
    },
      // salto en the worm: het hele poppetje draait mee (de schaduw blijft op de grond)
    poppetjeSaltoEnThe(cs, z) {
      const { ctx } = cs;
      const { em, r, sx, voet } = z;
      if (em && em.id === 'salto') { const f = (em.t % 1.5) / 1.5, hoog = Math.sin(f * Math.PI) * 34, mid = voet - 26; ctx.translate(sx, mid - hoog); ctx.rotate(-r * f * Math.PI * 2); ctx.translate(-sx, -mid); }
      else if (em && em.id === 'worm') { const golf = Math.sin(em.t * 7); ctx.translate(sx + r * Math.sin(em.t * 1.2) * 10, voet - 7 - Math.max(0, golf) * 6); ctx.rotate(r * (Math.PI / 2 - .14 * golf)); ctx.translate(-sx, -voet); }
      return {  };
    },
      // achterkant: cape, vleugels, jetpack
    poppetjeAchterkantCapeVleugels(cs, z) {
      const { ctx } = cs;
      const { loop, s, spul, sx, voet } = z;
      if (spul.has('vleugels')) vleugels(ctx, sx, voet);
      if (spul.has('cape') || spul.has('kosmoscape')) cape(ctx, spul.has('kosmoscape'), sx, voet, loop);
      if (spul.has('jetpack')) jetpack(ctx, s.pad.length, sx, voet);
      return {  };
    },
      // benen (in een judopak wit)
    poppetjeBenenInEen(cs, z) {
      const { ctx } = cs;
      const { gi, loop, sx, voet, zit } = z;
      ctx.fillStyle = gi ? '#e8e4da' : '#2b2d42';
      if (zit) { ctx.fillRect(sx - 8, voet - 12, 7, 8); ctx.fillRect(sx + 1, voet - 12, 7, 8); }
      else { ctx.fillRect(sx - 8, voet - 16 + loop, 6, 15 - loop); ctx.fillRect(sx + 2, voet - 16 - loop, 6, 15 + loop); ctx.fillStyle = '#1a1a22'; ctx.fillRect(sx - 9, voet - 3, 8, 3); ctx.fillRect(sx + 1, voet - 3, 8, 3); }
      return {  };
    },
      // romp en armen
    poppetjeRompEnArmen(cs, z) {
      const { ctx } = cs;
      const { gi, kk, s, sx, voet } = z;
      ctx.fillStyle = kk; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx - 10, voet - 36, 20, 22, 5) : ctx.rect(sx - 10, voet - 36, 20, 22); ctx.fill(); ctx.stroke();
      const huid = (s.av && s.av.skin) || '#f9d7b9';
      if (gi) {   // band om het judopak, met de kleur van je graad
        ctx.fillStyle = gi.k; ctx.fillRect(sx - 10, voet - 22, 20, 4);
        if (gi.k2) { ctx.fillStyle = gi.k2; for (let i = 0; i < 4; i++) ctx.fillRect(sx - 10 + i * 5, voet - 22, 2.5, 4); }
        ctx.fillRect(sx + 2, voet - 18, 3, 6); ctx.fillRect(sx + 5, voet - 18, 3, 5);
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.moveTo(sx - 6, voet - 36); ctx.lineTo(sx + 1, voet - 24); ctx.lineTo(sx + 6, voet - 36); ctx.stroke();
      }
      return { huid };
    },
      // armen: bij zwaaien, dansen en klappen omhoog
    poppetjeArmenBijZwaaien(cs, z) {
      const { ctx } = cs;
      const { em, kk } = z;
      const id = em ? em.id : '';
      ctx.fillStyle = tint(kk, -.15);
      if (id === 'boks' || (id === 'shot' && em.t < 2.4)) armStoot(ctx, z);
      else if (id === 'zwaai' || id === 'dans' || id === 'klap') armenOp(ctx, z);
      else if (id === 'zweep') armAchter(ctx, z);   // de voorste arm hoort bij de zweep (in de hand)
      else armenLangsLijf(ctx, z);
      return {  };
    },
      // in de hand
    poppetjeInDeHand(cs, z) {
      const { ctx } = cs;
      const { em, loop, r, spul, sx, voet } = z;
      const hand = r > 0 ? [sx + 11, voet - 18 + loop] : [sx - 11, voet - 18 - loop];
      if (spul.has('zwaard')) { ctx.fillStyle = '#dfe6ee'; ctx.fillRect(hand[0] - 1.5, hand[1] - 26, 3, 24); ctx.fillStyle = '#f2c230'; ctx.fillRect(hand[0] - 5, hand[1] - 3, 10, 3); }
      if (spul.has('toverstaf')) { ctx.fillStyle = '#5c3a1e'; ctx.fillRect(hand[0] - 1, hand[1] - 18, 2, 18); ctx.fillStyle = '#fff6a0'; ctx.beginPath(); ctx.arc(hand[0], hand[1] - 19, 3 + Math.sin(performance.now() / 200), 0, 7); ctx.fill(); }
      if (spul.has('paraplu')) { ctx.strokeStyle = '#333'; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(hand[0], hand[1] - 50); ctx.stroke(); ctx.fillStyle = '#3c78c8'; ctx.beginPath(); ctx.arc(hand[0], hand[1] - 50, 20, Math.PI, 0); ctx.fill(); }
      if (spul.has('ballon')) { const bx = hand[0] + 6, by = hand[1] - 66 + Math.sin(performance.now() / 500) * 3; ctx.strokeStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(bx, by + 10); ctx.stroke(); ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.ellipse(bx, by, 9, 11, 0, 0, 7); ctx.fill(); }
      if (em && em.id === 'zweep') zweepSlag(ctx, z);
      else if (spul.has('zweep')) zweepRol(ctx, hand[0], hand[1]);
      if (spul.has('schild')) { const ox = r > 0 ? sx - 15 : sx + 15; ctx.fillStyle = '#3c78c8'; ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - 7, voet - 34); ctx.lineTo(ox + 7, voet - 34); ctx.lineTo(ox + 7, voet - 24); ctx.lineTo(ox, voet - 16); ctx.lineTo(ox - 7, voet - 24); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      return {  };
    },
      // hoofd = de avatar (gezicht zit in het plaatje op 50,57 met straal 29 van 100)
    poppetjeHoofdDeAvatar(cs, z) {
      const { ctx } = cs;
      const { huid, r, s, spul, sx, voet } = z;
      const G = 50, top = voet - 33 - G * .86;
      if (s.img && s.img.complete && s.img.naturalWidth !== 0) {
        ctx.save();
        if (r < 0) { ctx.translate(sx * 2, 0); ctx.scale(-1, 1); }
        ctx.drawImage(s.img, sx - G / 2, top, G, G);
        ctx.restore();
      } else { ctx.fillStyle = huid; ctx.beginPath(); ctx.arc(sx, voet - 48, 14, 0, 7); ctx.fill(); }
      if (spul.has('feesthoed')) { ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.moveTo(sx - 9, top + 8); ctx.lineTo(sx + 9, top + 8); ctx.lineTo(sx + 2, top - 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(sx + 2, top - 15, 3, 0, 7); ctx.fill(); }
      return { top };
    },
      // emote boven het hoofd
    poppetjeEmoteBovenHet(cs, z) {
      const { ctx } = cs;
      const { em, s, sx, top, voet } = z;
      if (em) {
        ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        emoteTeken(ctx, z);
      }
      ctx.restore();
      s.raakVak = [sx - 20, top, 40, voet - top + 4];
      return {  };
    },
      // naamkaartje boven het hoofd; met een gekocht hoedje (feesthoedje, punt tot top − 18) gaat het erboven,
    poppetjeNaamkaartjeBovenHet(cs, z) {
      const { s, spul, sx, top } = z;
      // en met een titel nog iets hoger, want die staat onder de naam
      s.kop = [sx, spul.has('feesthoed') ? top - 20 - (s.ti ? 10 : 0) : top + 4];
      return {  };
    },
    poppetje(cs, s) {
      const { ctx, emote, opMat, P, poppetjeAchterkantCapeVleugels, poppetjeArmenBijZwaaien, poppetjeBenenInEen, poppetjeEmoteBovenHet, poppetjeHoofdDeAvatar, poppetjeInDeHand, poppetjeNaamkaartjeBovenHet, poppetjeRompEnArmen, poppetjeSaltoEnThe, poppetjeSchaduw, zitHoogte } = cs;
      const W_ = W(), em = emote(s), { grond, dans, spring } = houding(em);
      const zit = zitHoogte(s) || (grond ? .001 : 0);
      const x = s.fx + .5, y = s.fy + .5;   // midden van de tegel
      let [sx, sy] = P(x, y, zit);
      sx += dans; sy -= spring; if (grond) sy += 8;
      const spul = new Set(String(s.z).split(','));
      const gi = opMat(s) && s.band != null ? W_.bandVan(s.band) : null;
      const kk = kledingKleur(s, gi);
      const loop = s.pad.length ? Math.sin(s.stap) * 3 : 0;
      ctx.save();
      // schaduw
      const { r, voet } = poppetjeSchaduw({ s, spul, sx, sy, x, y, zit });
      // salto en the worm: het hele poppetje draait mee (de schaduw blijft op de grond)
      poppetjeSaltoEnThe({ em, r, sx, voet });
      // achterkant: cape, vleugels, jetpack
      poppetjeAchterkantCapeVleugels({ loop, s, spul, sx, voet });
      // benen (in een judopak wit)
      poppetjeBenenInEen({ gi, loop, sx, voet, zit });
      // romp en armen
      const { huid } = poppetjeRompEnArmen({ gi, kk, s, sx, voet });
      // armen: bij zwaaien, dansen en klappen omhoog
      poppetjeArmenBijZwaaien({ em, huid, kk, loop, r, sx, voet });
      // in de hand
      poppetjeInDeHand({ em, huid, kk, loop, r, spul, sx, voet });
      // hoofd = de avatar (gezicht zit in het plaatje op 50,57 met straal 29 van 100)
      const { top } = poppetjeHoofdDeAvatar({ huid, r, s, spul, sx, voet });
      // emote boven het hoofd
      poppetjeEmoteBovenHet({ em, r, s, sx, top, voet });
      // naamkaartje boven het hoofd; met een gekocht hoedje (feesthoedje, punt tot top − 18) gaat het erboven,
      poppetjeNaamkaartjeBovenHet({ s, spul, sx, top });
    }
  };

  root.W2KasteelPoppetje = function (t) { tint = t; return POPPETJE; };
  root.W2KasteelPoppetje.zweepStand = zweepStand;
  root.W2KasteelPoppetje.zweepPlaatje = zweepPlaatje;
})(typeof window !== 'undefined' ? window : globalThis);
