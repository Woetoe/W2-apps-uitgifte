/* Retrokelder — Tonnenklimmer: een draak heeft de kroon gestolen en zit bovenin de toren.
   Klim als ridder via schuine balken en ladders naar boven; de draak gooit tonnen naar beneden. Spring eroverheen. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const W = 160, H = 204;
  // balken: x0..x1, hoogte links (yL) en rechts (yR) van de bovenkant
  const BALK = [
    { x0: 0, x1: 160, yL: 196, yR: 192 }, { x0: 0, x1: 148, yL: 162, yR: 168 }, { x0: 12, x1: 160, yL: 136, yR: 130 },
    { x0: 0, x1: 148, yL: 104, yR: 110 }, { x0: 12, x1: 160, yL: 78, yR: 72 }, { x0: 0, x1: 148, yL: 46, yR: 52 }, { x0: 56, x1: 100, yL: 22, yR: 22 }
  ];
  const LADDER = [{ x: 124, van: 0, naar: 1 }, { x: 36, van: 1, naar: 2 }, { x: 118, van: 2, naar: 3 }, { x: 40, van: 3, naar: 4 }, { x: 128, van: 4, naar: 5 }, { x: 84, van: 5, naar: 6 }];
  const gy = (g, x) => { const b = BALK[g]; return b.yL + (b.yR - b.yL) * (x - b.x0) / (b.x1 - b.x0); };
  const binnen = (g, x) => x >= BALK[g].x0 && x <= BALK[g].x1;
  const omlaag = g => (BALK[g].yR > BALK[g].yL ? 1 : -1);   // kant waar een ton heen rolt
  const RIDDER = [
    ['..ss....', '.ssss...', '.skks...', '..ss....', '.bbbb...', 'bbbbbb..', 's.bb.s..', '..bb....', '.b..b...', '.b..b...', 'kk..kk..'],
    ['..ss....', '.ssss...', '.skks...', '..ss....', '.bbbb...', 'bbbbbb..', 's.bb.s..', '..bb....', '..bb....', '.b.b....', '.kk.k...']];
  const KLIM = ['s.ss.s..', '.ssss...', '.ssss...', '..ss....', '.bbbb...', 'sbbbbs..', '..bb....', '..bb....', '.b..b...', '.b..b...', 'kk..kk..'];
  const DRAAK = [
    ['......rr........', '.....rrrr..w.w..', '....rrkrr.rrrrr.', '....rrrrrrrrrr..', '..yrrrrr........', '.yyrrrrrrr......', 'yyyrrrrrrrrr....', '.yrrrrrrrrrrr...', '..rrrrrrrrrrrr..', '..rr..rr..rrrrr.', '..rr..rr....rrr.', '.rrr.rrr.....rr.'],
    ['......rr........', '.....rrrr.......', '....rrkrr.......', '....rrrrrr.oo...', '..yrrrrrrrooo...', '.yyrrrrrrr.oo...', 'yyyrrrrrrrrr....', '.yrrrrrrrrrrr...', '..rrrrrrrrrrrr..', '..rr..rr..rrrrr.', '..rr..rr....rrr.', '.rrr.rrr.....rr.']];

  function plaats(s) { s.p = { x: 8, y: gy(0, 12), g: 0, mode: 'loop', vy: 0, vx: 0, kijk: 1, stap: 0 }; s.tonnen = []; s.gooiT = 90; s.bonusT = 0; }
  const ridderRaakt = (s, t) => { const p = s.p, cx = K.klem(t.x, p.x + 1, p.x + 7), cy = K.klem(t.y, p.y - 11, p.y); return (t.x - cx) ** 2 + (t.y - cy) ** 2 < 12; };

  const spel = {
    id: 'tonnen', naam: 'Tonnenklimmer', e: '🛢️', k: '#ff7a3d', b: W, h: H,
    zin: 'Klim de toren op en haal de kroon terug bij de draak.',
    uitleg: ['Joystick: lopen, en omhoog of omlaag op een ladder. De rode knop springt over tonnen.', 'Over een ton springen: 100 punten.', 'Bovenin bij de kroon: de bonus die nog over is.', 'Een ton tegen je aan kost een leven.'],
    knop: { stick: '4', a: 'Spring', hint: '▲▼ OP DE LADDER' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), bonus: 5000, boem: 0, gewonnen: 0, tik: 0, gooi: 0 };
      plaats(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      if (s.boem) { if (--s.boem === 0) { if (s.levens <= 0) { s.over = true; return; } plaats(s); s.bonus = 5000; } return; }
      if (s.gewonnen) { if (--s.gewonnen === 0) { s.level++; s.bonus = 5000; plaats(s); } return; }
      if (++s.bonusT >= 120) { s.bonusT = 0; s.bonus = Math.max(0, s.bonus - 100); if (!s.bonus) { s.levens--; s.boem = 90; s.ev.push('boem'); return; } }
      const p = s.p, mid = () => p.x + 4;
      // ---- ridder
      if (p.mode === 'loop') {
        const dx = (inv.r ? 1 : 0) - (inv.l ? 1 : 0);
        if (dx) { p.x += dx * .8; p.kijk = dx; p.stap++; }
        p.x = K.klem(p.x, BALK[p.g].x0, BALK[p.g].x1 - 8);
        p.y = gy(p.g, mid());
        const lad = LADDER.find(l => Math.abs(mid() - l.x) <= 3 && ((inv.u && l.van === p.g) || (inv.d && l.naar === p.g)));
        if (lad && !inv.druk.a) { p.mode = 'klim'; p.l = lad; p.x = lad.x - 4; }
        else if (inv.druk.a) { p.mode = 'lucht'; p.vy = -2.05; p.vx = dx * .8; p.y0 = p.y; s.ev.push('spring'); }
      } else if (p.mode === 'klim') {
        const l = p.l, boven = gy(l.naar, l.x), onder = gy(l.van, l.x);
        if (inv.u) { p.y -= .7; p.stap++; } else if (inv.d) { p.y += .7; p.stap++; }
        if (p.y <= boven) { p.y = boven; p.g = l.naar; p.mode = 'loop'; if (p.g === BALK.length - 1) { s.score += s.bonus; s.gewonnen = 120; s.ev.push('level'); return; } }
        else if (p.y >= onder) { p.y = onder; p.g = l.van; p.mode = 'loop'; }
      } else {
        p.x = K.klem(p.x + p.vx, BALK[p.g].x0, BALK[p.g].x1 - 8);
        p.vy += .12; p.y += p.vy;
        if (p.vy > 0 && p.y >= gy(p.g, mid())) { p.y = gy(p.g, mid()); p.mode = 'loop'; }
      }
      // ---- de draak gooit tonnen
      if (--s.gooiT <= 0) {
        s.gooiT = Math.max(55, 150 - s.level * 14) + s.rnd.int(60); s.gooi = 20;
        s.tonnen.push({ x: 26, y: gy(5, 26) - 4, g: 5, v: .8 + s.level * .12, mode: 'rol', vy: 0, d: 1, r: 0 });
      }
      if (s.gooi) s.gooi--;
      for (const t of s.tonnen) {
        t.r += .25;
        if (t.mode === 'rol') {
          t.d = omlaag(t.g); const vorige = t.x; t.x += t.d * t.v;
          if (!binnen(t.g, t.x)) { if (t.g === 0) { t.weg = true; continue; } t.mode = 'val'; t.vy = 0; continue; }
          t.y = gy(t.g, t.x) - 4;
          const lad = LADDER.find(l => l.naar === t.g && (vorige - l.x) * (t.x - l.x) <= 0 && vorige !== l.x);
          if (lad && s.rnd() < .25 + s.level * .04) { t.mode = 'ladder'; t.l = lad; t.x = lad.x; }
        } else if (t.mode === 'ladder') {
          t.y += 1;
          if (t.y >= gy(t.l.van, t.x) - 4) { t.g = t.l.van; t.mode = 'rol'; t.y = gy(t.g, t.x) - 4; }
        } else {
          t.x += t.d * t.v * .5; t.vy += .12; t.y += t.vy;
          const g = t.g - 1;
          if (binnen(g, t.x) && t.y >= gy(g, t.x) - 4) { t.g = g; t.mode = 'rol'; t.y = gy(g, t.x) - 4; s.ev.push('bons'); }
          if (t.y > H + 10) t.weg = true;
        }
        if (ridderRaakt(s, t)) { s.levens--; s.boem = 90; s.ev.push('boem'); return; }
        if (p.mode === 'lucht' && !t.over && Math.abs(t.x - mid()) < 5 && t.y > p.y && t.y < p.y + 22) { t.over = true; s.score += 100; s.ev.push('bonus'); s.flits = { x: t.x, y: p.y - 18, t: 30 }; }
      }
      s.tonnen = s.tonnen.filter(t => !t.weg);
      if (s.flits && --s.flits.t <= 0) s.flits = null;
    },
    teken(c, s) {
      c.fillStyle = '#0a0612'; c.fillRect(0, 0, W, H);
      // stenen van de toren op de achtergrond
      c.fillStyle = '#140d22';
      for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 8; x < W; x += 16) c.fillRect(x, y, 15, 7);
      // ladders
      for (const l of LADDER) {
        const top = gy(l.naar, l.x), bod = gy(l.van, l.x);
        c.fillStyle = '#47d7ff'; c.fillRect(l.x - 4, top, 1, bod - top); c.fillRect(l.x + 3, top, 1, bod - top);
        for (let y = top + 3; y < bod; y += 4) c.fillRect(l.x - 4, Math.round(y), 8, 1);
      }
      // balken
      BALK.forEach((b, i) => {
        for (let x = b.x0; x < b.x1; x += 4) {
          const y = Math.round(gy(i, x + 2));
          c.fillStyle = '#c4373a'; c.fillRect(x, y, 4, 4);
          c.fillStyle = '#ff6b6b'; c.fillRect(x, y, 4, 1);
          c.fillStyle = '#7a1f22'; if ((x / 4) % 2) c.fillRect(x + 1, y + 1, 2, 2);
        }
      });
      // kroon bovenin
      const ky = gy(6, 70) - 9;
      K.sprite(c, ['y.y.y.y', 'yyyyyyy', 'yrybyry', 'yyyyyyy'], 66, ky + (s.tik % 40 < 20 ? 0 : -1), { y: '#ffd23f', r: '#ff3b3b', b: '#47d7ff' });
      if (s.tik % 30 < 4) { c.fillStyle = '#fff'; c.fillRect(64 + (s.tik % 9), ky - 2, 1, 1); }
      // draak
      K.sprite(c, DRAAK[s.gooi ? 1 : 0], 6, gy(5, 14) - 12, { r: '#e0473a', k: '#ffd23f', w: '#ffffff', y: '#ffb347', o: '#ff8a2a' });
      // vaten
      for (const t of s.tonnen) {
        const x = Math.round(t.x) - 4, y = Math.round(t.y) - 4;
        c.fillStyle = '#9a6436'; c.fillRect(x + 1, y, 6, 8); c.fillRect(x, y + 1, 8, 6);
        c.fillStyle = '#5a3416'; const b = Math.floor(t.r) % 3; c.fillRect(x, y + 2 + b, 8, 1); c.fillRect(x + 2 + b, y, 1, 8);
        c.fillStyle = '#d9a066'; c.fillRect(x + 2, y + 1, 2, 1);
      }
      // ridder
      const p = s.p;
      if (!s.boem || s.boem % 8 < 4) {
        const kl = { s: '#d9dde6', k: '#222', b: '#4f7bff' };
        if (p.mode === 'klim') K.sprite(c, KLIM, p.x, p.y - 11, kl, Math.floor(p.stap / 8) % 2 === 1);
        else K.sprite(c, RIDDER[p.mode === 'lucht' ? 1 : Math.floor(p.stap / 6) % 2], p.x, p.y - 11, kl, p.kijk < 0);
      }
      if (s.flits) K.tekst(c, '100', s.flits.x, s.flits.y, '#ffd23f', 1, true);
      K.tekst(c, 'BONUS ' + s.bonus, W - 3 - (6 + String(s.bonus).length) * 4, 4, s.bonus <= 1000 ? '#ff5b6b' : '#47d7ff', 1, false);
      if (s.gewonnen) K.tekst(c, 'KROON TERUG!', W / 2, 92, '#ffd23f', 2, true);
    }
  };
  spel._BALK = BALK; spel._LADDER = LADDER; spel._gy = gy;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
