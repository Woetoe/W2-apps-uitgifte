/* Retrokelder — Ruimtevloot: een vloot buitenaardse wezens schuift heen en weer en zakt steeds verder.
   Schiet ze neer voordat ze beneden zijn; duik weg achter de vier schilden. Eigen wezens (oogje, kwal, puntmuts) en een komeet. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const W = 160, H = 200, PY = 184;
  const WEZENS = {
    oog: { p: 30, k: { a: '#ff6bd6', w: '#ffffff', k: '#2a0b2a' }, f: [
      ['...aaa...', '.aaaaaaa.', 'aaawwwaaa', 'aaawkwaaa', '.aaaaaaa.', '.a.a.a.a.', 'a.......a'],
      ['...aaa...', '.aaaaaaa.', 'aaawwwaaa', 'aaakwwaaa', '.aaaaaaa.', '.a.a.a.a.', '..a...a..']] },
    kwal: { p: 20, k: { b: '#47d7ff', k: '#06222b' }, f: [
      ['..bbbbb..', '.bbbbbbb.', 'bbkbbbkbb', 'bbbbbbbbb', '.b.b.b.b.', '.b.b.b.b.', 'b...b...b'],
      ['..bbbbb..', '.bbbbbbb.', 'bbkbbbkbb', 'bbbbbbbbb', '.b.b.b.b.', 'b.b.b.b.b', '.b...b...']] },
    muts: { p: 10, k: { c: '#7dff6a', k: '#0b2a08' }, f: [
      ['....c....', '...ccc...', '..ckckc..', '.ccccccc.', 'ccccccccc', 'c.c...c.c', '.c.....c.'],
      ['....c....', '...ccc...', '..ckckc..', '.ccccccc.', 'ccccccccc', '.c.c.c.c.', 'c.......c']] }
  };
  const RIJEN = ['oog', 'kwal', 'kwal', 'muts', 'muts'];
  const SCHIP = ['.....w.....', '....www....', '.ggwwwwwgg.', 'ggggggggggg', 'gg.ggggg.gg', 'r.........r'];
  const KOMEET = ['....yyyyy.....', '..yyywwwyyy...', 'oyyywwwwwyyyoo', '..yyywwwyyy...', '....yyyyy.....'];
  const SCHILD = ['....########....', '..############..', '.##############.', '################', '################', '################', '################', '#####......#####', '####........####', '####........####'];

  function vloot(s) {
    s.wezens = [];
    const y0 = 26 + Math.min(s.golf - 1, 5) * 6;
    RIJEN.forEach((soort, r) => { for (let k = 0; k < 8; k++) s.wezens.push({ soort, x: 12 + k * 16, y: y0 + r * 13, leeft: true }); });
    s.dx = 2; s.stapT = 0; s.frame = 0;
  }
  function schilden(s) { s.schild = [18, 56, 94, 132].map(x => ({ x: x - 8, y: 156, px: SCHILD.map(r => r.split('').map(t => t === '#')) })); }
  /** Een rond gat in het schild rond (lx, ly). */
  function gatIn(sc, lx, ly, gat) {
    for (let dy = -gat; dy <= gat; dy++) for (let dx = -gat; dx <= gat; dx++) {
      const a = lx + dx, b = ly + dy;
      if (sc.px[b] && sc.px[b][a] !== undefined && (Math.abs(dx) + Math.abs(dy) <= gat + 1)) sc.px[b][a] = false;
    }
  }
  const opSchild = (sc, lx, ly) => lx >= 0 && ly >= 0 && lx < 16 && ly < 10 && sc.px[ly][lx];
  function schildRaak(s, x, y, gat) {
    for (const sc of s.schild) {
      const lx = Math.floor(x - sc.x), ly = Math.floor(y - sc.y);
      if (!opSchild(sc, lx, ly)) continue;
      gatIn(sc, lx, ly, gat);
      return true;
    }
    return false;
  }
  const levend = s => s.wezens.filter(w => w.leeft);

  /** De vloot schuift op (hoe minder over, hoe vaker); aan de rand een rij omlaag. true = de vloot is bij je. */
  function marcheer(s, over) {
    if (++s.stapT >= 2 + Math.floor(over.length * .8)) {
      s.stapT = 0; s.frame ^= 1; s.ev.push('mars');
      const minX = Math.min(...over.map(w => w.x)), maxX = Math.max(...over.map(w => w.x));
      if (minX + s.dx < 3 || maxX + 9 + s.dx > W - 3) { for (const w of over) w.y += 6; s.dx = -s.dx; }
      else for (const w of over) w.x += s.dx;
      for (const w of over) { schildRaak(s, w.x + 4, w.y + 6, 3); if (w.y + 7 >= PY - 4) { s.levens = 0; s.boem = 60; s.ev.push('boem'); return true; } }
    }
  }
  /** Je eigen schot: schild, een wezen, de komeet of een bom raken. */
  /** Wat het schot k raakt; elke functie geeft true als het schot weg is. */
  const SCHOT_RAAKT = [
    (s, k) => k.y < 0,
    (s, k) => schildRaak(s, k.x, k.y, 1),
    (s, k, over) => {
      const w = over.find(w => k.x >= w.x && k.x <= w.x + 9 && k.y >= w.y && k.y <= w.y + 7);
      if (!w) return false;
      w.leeft = false; s.score += WEZENS[w.soort].p; s.flits.push({ x: w.x, y: w.y, t: 10 }); s.ev.push('raak');
      return true;
    },
    (s, k) => {
      if (!(s.komeet && k.y <= s.komeet.y + 5 && k.x >= s.komeet.x && k.x <= s.komeet.x + 14)) return false;
      const p = s.rnd.kies([50, 100, 150, 300]); s.score += p; s.flits.push({ x: s.komeet.x, y: s.komeet.y, t: 40, p }); s.komeet = null; s.ev.push('bonus');
      return true;
    },
    (s, k) => {
      let weg = false;
      for (const b of s.bommen) if (Math.abs(b.x - k.x) < 2 && Math.abs(b.y - k.y) < 4) { b.weg = true; weg = true; }
      return weg;
    },
  ];
  function eigenSchot(s, over) {
    if (!s.kogel) return;
    s.kogel.y -= 4;
    if (SCHOT_RAAKT.some(f => f(s, s.kogel, over))) s.kogel = null;
  }
  /** Bommen van de vloot: nieuwe laten vallen, schilden raken of jou. true = je bent geraakt. */
  /** Een bom laten vallen vanuit het onderste wezen van een willekeurige kolom. */
  function nieuweBom(s, over) {
    const kol = {}; for (const w of over) if (!kol[w.x] || kol[w.x].y < w.y) kol[w.x] = w;
    const w = s.rnd.kies(Object.values(kol)); s.bommen.push({ x: w.x + 4, y: w.y + 8 });
  }
  const raaktSchip = (s, b) => b.y + 3 >= PY && b.y <= PY + 6 && b.x >= s.x && b.x <= s.x + 11;
  function bommen(s, over) {
    if (s.bommen.length < 2 + Math.min(s.golf, 3) && s.rnd() < .018 + s.golf * .004) nieuweBom(s, over);
    for (const b of s.bommen) {
      b.y += 1.4 + s.golf * .1;
      if (b.y > H || schildRaak(s, b.x, b.y + 2, 1)) b.weg = true;
      else if (raaktSchip(s, b)) { b.weg = true; s.levens--; s.boem = 70; s.bommen = []; s.kogel = null; s.ev.push('boem'); return true; }
    }
    s.bommen = s.bommen.filter(b => !b.weg);
    return undefined;
  }
  /** Het schip: opzij, en schieten als er geen schot onderweg is. */
  function schip(s, inv) {
    if (inv.l) s.x -= 1.3; if (inv.r) s.x += 1.3;
    s.x = K.klem(s.x, 2, W - 13);
    if ((inv.druk.a || inv.a) && !s.kogel) { s.kogel = { x: s.x + 5, y: PY - 2 }; s.ev.push('schiet'); }
  }
  function tekenFlitsen(c, s) {
    for (const f of s.flits) {
      if (f.p) K.tekst(c, f.p, f.x + 7, f.y, '#ffd23f', 1, true);
      else K.sprite(c, ['y...y...y', '.y..y..y.', '..y...y..', 'yy.....yy', '..y...y..', '.y..y..y.', 'y...y...y'], f.x, f.y, { y: '#fff3a0' });
    }
  }
  function tekenSchip(c, s) {
    if (!s.boem) K.sprite(c, SCHIP, s.x, PY, { w: '#ffffff', g: '#7dff6a', r: '#ff5b6b' });
    else if (s.boem % 8 < 5) K.sprite(c, ['r..y..r.y..', '.y.ry..r.y.', '..ryyyr....', 'y.ryyry.r.y', '.r.y..y.r..', 'y...r....y.'], s.x, PY, { r: '#ff5b6b', y: '#ffd23f' });
  }
  const tekenSchilden = (c, s) => { for (const sc of s.schild) for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (sc.px[y][x]) { c.fillStyle = '#ffb347'; c.fillRect(sc.x + x, sc.y + y, 1, 1); } };
  /** De komeet: vliegt over, of komt na een tijdje. */
  function komeet(s) {
    if (s.komeet) { s.komeet.x += s.komeet.v; if (s.komeet.x < -16 || s.komeet.x > W + 2) s.komeet = null; else if (s.tik % 8 === 0) s.ev.push('komeet'); }
    else if (--s.komeetT <= 0) { s.komeetT = 60 * (18 + s.rnd.int(10)); const l = s.rnd() < .5; s.komeet = { x: l ? -14 : W, y: 12, v: l ? .7 : -.7 }; }
  }
  const spel = {
    id: 'ruimtevloot', naam: 'Ruimtevloot', e: '👾', k: '#ff6bd6', b: W, h: H,
    zin: 'Een vloot wezens zakt naar beneden: schiet ze neer.',
    uitleg: ['Joystick naar links en rechts, de rode knop schiet (één schot tegelijk).', 'Muts 10, kwal 20, oogje 30 punten. De komeet bovenin: verrassing.', 'Hoe minder wezens, hoe sneller de rest.', 'Raken ze de schilden, dan is het spel uit.'],
    knop: { stick: '2', a: 'Vuur' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), golf: 1, x: W / 2 - 5, kogel: null, bommen: [], komeet: null, komeetT: 60 * 15, boem: 0, flits: [], tik: 0 };
      vloot(s); schilden(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      s.flits = s.flits.filter(f => --f.t > 0);
      if (s.boem) { if (--s.boem === 0) { if (s.levens <= 0) { s.over = true; return; } s.x = W / 2 - 5; } return; }
      schip(s, inv);
      // vloot verschuiven: hoe minder over, hoe vaker
      const over = levend(s);
      if (!over.length) { s.golf++; s.level = s.golf; vloot(s); s.bommen = []; s.ev.push('level'); return; }
      if (marcheer(s, over)) return;
      // eigen schot
      eigenSchot(s, over);
      // bommen van de vloot
      if (bommen(s, over)) return;
      // komeet
      komeet(s);
    },
    teken(c, s) {
      c.fillStyle = '#05040d'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { c.fillStyle = i % 5 ? '#26244a' : '#4a4680'; c.fillRect((i * 53) % W, (i * 97 + (s.tik >> 4)) % H, 1, 1); }
      tekenSchilden(c, s);
      for (const w of s.wezens) if (w.leeft) K.sprite(c, WEZENS[w.soort].f[s.frame], w.x, w.y, WEZENS[w.soort].k);
      tekenFlitsen(c, s);
      if (s.komeet) K.sprite(c, KOMEET, s.komeet.x, s.komeet.y, { y: '#ffd23f', w: '#ffffff', o: '#ff8a2a' }, s.komeet.v < 0);
      if (s.kogel) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(s.kogel.x), Math.round(s.kogel.y), 1, 4); }
      for (const b of s.bommen) { c.fillStyle = '#ff5b6b'; const z = (Math.floor(b.y / 3) % 2); c.fillRect(Math.round(b.x) - z, Math.round(b.y), 1, 2); c.fillRect(Math.round(b.x) + z, Math.round(b.y) + 2, 1, 2); }
      tekenSchip(c, s);
      c.fillStyle = '#7dff6a'; c.fillRect(0, H - 6, W, 1);
      if (s.boem && s.levens <= 0) K.tekst(c, 'GELAND!', W / 2, 90, '#ff5b6b', 3, true);
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
