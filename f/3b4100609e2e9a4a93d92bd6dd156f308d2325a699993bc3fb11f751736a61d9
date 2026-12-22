/* Retrokelder — Muurbreker: kaats de bal met je batje tegen de stenen muur tot alles weg is.
   Sommige stenen zijn harder; uit een paar vallen extraatjes (groot batje, drie ballen, trage bal). */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const W = 160, H = 200, BY = 186, SW = 16, SH = 7, SX = 0, SY = 26;
  const KLEUR = ['#ff5b6b', '#ff9b3d', '#ffd23f', '#5ee06a', '#47d7ff', '#c06bff', '#ff7eb6'];
  // muren: elke letter een steen ('.' = niets, 'h' = hard, cijfer = kleur van de rij)
  const MUREN = [
    ['0000000000', '1111111111', '2222222222', '3333333333', '4444444444', '5555555555'],
    ['h........h', '00......00', '1111..1111', '2222222222', '.33333333.', '..444444..', '...5555...'],
    ['0.0.0.0.0.', '.1.1.1.1.1', '2.2.2.2.2.', '.3.3.3.3.3', '4.4.4.4.4.', '.5.5.5.5.5'],
    ['hhhhhhhhhh', '0000000000', '1........1', '1.222222.1', '1.233332.1', '1.222222.1', '1........1', '4444444444'],
    ['....hh....', '...0000...', '..111111..', '.22222222.', '3333333333', '.44444444.', '..555555..', '...6666...', '....hh....']
  ];
  const EXTRA = { L: { k: '#47d7ff', t: 'Lang batje' }, M: { k: '#ffd23f', t: 'Drie ballen' }, S: { k: '#5ee06a', t: 'Trage bal' } };

  function muur(s) {
    const m = MUREN[(s.level - 1) % MUREN.length];
    s.stenen = [];
    m.forEach((r, y) => r.split('').forEach((t, x) => {
      if (t === '.') return;
      const hard = t === 'h';
      s.stenen.push({ x: SX + x * SW, y: SY + y * SH, k: hard ? '#c9d1dc' : KLEUR[+t % KLEUR.length], hp: hard ? 2 + Math.floor(s.level / 5) : 1, p: hard ? 50 : 10 + (m.length - y) * 5 });
    }));
  }
  const nieuweBal = s => ({ x: s.bat.x + s.bat.w / 2, y: BY - 3, vx: 0, vy: 0, vast: true });
  function zetBat(s) { s.bat = { x: W / 2 - 14, w: 28 }; s.ballen = [nieuweBal(s)]; s.extraT = { L: 0, S: 0 }; s.vallers = []; }
  const tempo = s => Math.min(2.6, 1.5 + s.raak * .012 + s.level * .08) * (s.extraT.S ? .7 : 1);

  function lanceer(s, b) { const a = -Math.PI / 2 + (s.rnd() - .5) * .8; b.vast = false; b.vx = Math.cos(a) * tempo(s); b.vy = Math.sin(a) * tempo(s); }
  function zetTempo(s, b) { const v = Math.hypot(b.vx, b.vy) || 1, t = tempo(s); b.vx *= t / v; b.vy *= t / v; if (Math.abs(b.vy) < .5) { b.vy = b.vy < 0 ? -.6 : .6; zetTempo2(b, t); } }
  function zetTempo2(b, t) { const v = Math.hypot(b.vx, b.vy); b.vx *= t / v; b.vy *= t / v; }

  /** De bal raakt hooguit één steen: terugkaatsen, steen kapot (soms valt er een extraatje uit) of harde steen geraakt. */
  const naastSteen = (st, b) => st.weg || b.x + 2 < st.x || b.x - 2 > st.x + SW - 1 || b.y + 2 < st.y || b.y - 2 > st.y + SH - 1;
  function raakSteen(s, b, stappen) {
    for (const st of s.stenen) {
      if (naastSteen(st, b)) continue;
      const px = b.x - b.vx / stappen, py = b.y - b.vy / stappen;
      if (px + 2 < st.x || px - 2 > st.x + SW - 1) b.vx = -b.vx; else b.vy = -b.vy;
      b.x = px; b.y = py;
      if (--st.hp <= 0) {
        st.weg = true; s.score += st.p; s.raak++; s.ev.push('steen');
        if (s.rnd() < .12) s.vallers.push({ x: st.x + SW / 2, y: st.y, soort: s.rnd.kies(['L', 'M', 'S']) });
      } else { st.k = '#8f96a3'; s.ev.push('hard'); }
      zetTempo(s, b);
      break;
    }
  }
  /** Bal op het batje: waar hij raakt bepaalt de hoek (nooit recht op en neer). */
  function kaatsBat(s, b, bat) {
    if (b.vy > 0 && b.y + 2 >= BY && b.y + 2 <= BY + 4 && b.x >= bat.x - 2 && b.x <= bat.x + bat.w + 2) {
      let rel = K.klem((b.x - bat.x) / bat.w * 2 - 1, -1, 1);
      if (Math.abs(rel) < .1) rel = (rel < 0 || (rel === 0 && s.rnd() < .5) ? -1 : 1) * .1;   // nooit recht op en neer (dan blijft hij eeuwig in hetzelfde gat)
      const a = -Math.PI / 2 + rel * 1.05;
      b.vx = Math.cos(a) * tempo(s); b.vy = Math.sin(a) * tempo(s); b.y = BY - 2; s.ev.push('tok');
    }
  }
  /** Bal tegen de zijkanten of het plafond. */
  function kaatsWand(s, b) {
    if (b.x < 2) { b.x = 2; b.vx = Math.abs(b.vx); s.ev.push('tik'); }
    if (b.x > W - 2) { b.x = W - 2; b.vx = -Math.abs(b.vx); s.ev.push('tik'); }
    if (b.y < 14) { b.y = 14; b.vy = Math.abs(b.vy); s.ev.push('tik'); }
  }
  /** Vallende extraatjes: gevangen met het batje (lang batje, drie ballen, trage bal) of weg onderaan. */
  /** Extraatje M: twee ballen erbij, schuin omhoog vanaf een bal die vrij is. */
  function drieBallen(s) {
    const b0 = s.ballen.find(b => !b.vast) || s.ballen[0];
    if (b0) for (const d of [-.6, .6]) { const b = { x: b0.x, y: b0.y, vx: 0, vy: -1, vast: false }; const a = -Math.PI / 2 + d; b.vx = Math.cos(a) * tempo(s); b.vy = Math.sin(a) * tempo(s); s.ballen.push(b); }
  }
  const opBat = (v, bat) => v.y + 4 >= BY && v.y <= BY + 4 && v.x >= bat.x - 3 && v.x <= bat.x + bat.w + 3;
  function vangExtra(s, bat) {
    for (const v of s.vallers) {
      v.y += 1;
      if (opBat(v, bat)) {
        v.weg = true; s.score += 50; s.ev.push('bonus'); s.melding = { t: 80, tekst: EXTRA[v.soort].t };
        if (v.soort === 'M') drieBallen(s);
        else s.extraT[v.soort] = 60 * 12;
      }
      if (v.y > H) v.weg = true;
    }
  }
  /** Het batje: breedte (lang met het extraatje), vinger of draaiknop, binnen het veld. */
  function beweegBat(s, inv) {
    const bat = s.bat, bw = s.extraT.L ? 44 : 28;
    if (bat.w !== bw) { bat.x -= (bw - bat.w) / 2; bat.w = bw; }
    if (inv.x != null) bat.x += K.klem(inv.x * W - bat.w / 2 - bat.x, -6, 6);
    if (inv.l) bat.x -= 2.6; if (inv.r) bat.x += 2.6;
    bat.x = K.klem(bat.x, 0, W - bat.w);
    return bat;
  }
  /** Een bal: vast op het batje, of in drie kleine stapjes bewegen en kaatsen. */
  function beweegBal(s, b, bat) {
    if (b.vast) { b.x = bat.x + bat.w / 2; b.y = BY - 3; return; }
    const stappen = 3;
    for (let n = 0; n < stappen && !b.weg; n++) {
      b.x += b.vx / stappen; b.y += b.vy / stappen;
      kaatsWand(s, b);
      kaatsBat(s, b, bat);
      raakSteen(s, b, stappen);
      if (b.y > H + 4) b.weg = true;
    }
  }
  /** Geen bal meer in het veld: een leven eraf. true = spel uit. */
  function balKwijt(s) {
    if (s.ballen.length) return false;
    s.levens--; s.ev.push('boem');
    if (s.levens <= 0) { s.over = true; return true; }
    s.ballen = [nieuweBal(s)]; s.extraT = { L: 0, S: 0 }; s.vallers = [];
    return false;
  }
  /** Melding en extraatjes lopen af. */
  function aftellen(s) {
    if (s.melding && --s.melding.t <= 0) s.melding = null;
    for (const k of ['L', 'S']) if (s.extraT[k]) s.extraT[k]--;
  }
  const spel = {
    id: 'muur', naam: 'Muurbreker', e: '🏓', k: '#ff9b3d', b: W, h: H,
    zin: 'Kaats de bal tegen de muur tot alle stenen kapot zijn.',
    uitleg: ['Draai aan de knop, zoals de draaiknop van vroeger, of schuif met je vinger over het spelveld.', 'Tik of druk op de rode knop om de bal los te laten.', 'Waar de bal het batje raakt bepaalt de hoek.', 'Vallende extraatjes: L lang batje, M drie ballen, S trage bal.'],
    knop: { draai: true, a: 'Start', sleep: true, tik: 'a', hint: 'DRAAI DE KNOP' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), raak: 0, tik: 0, klaar: 0, melding: null };
      zetBat(s); muur(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      if (s.klaar) { if (--s.klaar === 0) { s.level++; s.raak = 0; zetBat(s); muur(s); } return; }
      aftellen(s);
      const bat = beweegBat(s, inv);
      if (inv.druk.a) for (const b of s.ballen) if (b.vast) { lanceer(s, b); s.ev.push('tok'); }
      for (const b of s.ballen) beweegBal(s, b, bat);
      s.ballen = s.ballen.filter(b => !b.weg);
      vangExtra(s, bat);
      s.vallers = s.vallers.filter(v => !v.weg);
      if (balKwijt(s)) return;
      if (s.stenen.every(st => st.weg)) { s.klaar = 90; s.score += 500 * s.level; s.ev.push('level'); }
    },
    /** Waar het batje nu is (0..1), voor de draaiknop. */
    batje: s => (s.bat.x + s.bat.w / 2) / W,
    teken(c, s) {
      c.fillStyle = '#0a0a18'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#14143a'; for (let y = 12; y < H; y += 10) c.fillRect(0, y, W, 1);
      c.fillStyle = '#5a5a8a'; c.fillRect(0, 11, W, 2);
      for (const st of s.stenen) {
        if (st.weg) continue;
        c.fillStyle = st.k; c.fillRect(st.x + 1, st.y + 1, SW - 2, SH - 2);
        c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(st.x + 1, st.y + 1, SW - 2, 1);
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(st.x + 1, st.y + SH - 2, SW - 2, 1);
      }
      for (const v of s.vallers) { c.fillStyle = EXTRA[v.soort].k; c.fillRect(Math.round(v.x) - 5, Math.round(v.y), 10, 5); K.tekst(c, v.soort, Math.round(v.x), Math.round(v.y), '#111', 1, true); }
      const b = s.bat;
      c.fillStyle = '#ff9b3d'; c.fillRect(Math.round(b.x), BY, b.w, 4);
      c.fillStyle = '#ffd9a8'; c.fillRect(Math.round(b.x) + 2, BY, b.w - 4, 1);
      c.fillStyle = '#c4373a'; c.fillRect(Math.round(b.x), BY, 3, 4); c.fillRect(Math.round(b.x) + b.w - 3, BY, 3, 4);
      for (const bl of s.ballen) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(bl.x) - 1, Math.round(bl.y) - 2, 3, 5); c.fillRect(Math.round(bl.x) - 2, Math.round(bl.y) - 1, 5, 3); }
      if (s.ballen.some(bl => bl.vast) && s.tik % 50 < 32) K.tekst(c, 'TIK OM TE STARTEN', W / 2, 150, '#ffd23f', 1, true);
      if (s.melding) K.tekst(c, s.melding.tekst, W / 2, 140, '#47d7ff', 1, true);
      if (s.klaar) K.tekst(c, 'MUUR WEG!', W / 2, 100, '#ffd23f', 3, true);
    }
  };
  spel._MUREN = MUREN;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
