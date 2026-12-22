/* Retrokelder — Blokkenval: vallende blokken van vier. Maak volle rijen, dan verdwijnen ze.
   Eigen kleuren en eigen telling; elke 10 rijen gaat het een niveau omhoog en vallen ze sneller. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const BW = 10, BH = 20, C = 9, PANEEL = 44;
  const VORMEN = {
    I: { k: '#47d7ff', m: ['....', '####', '....', '....'] },
    O: { k: '#ffd23f', m: ['##', '##'] },
    T: { k: '#c06bff', m: ['.#.', '###', '...'] },
    S: { k: '#5ee06a', m: ['.##', '##.', '...'] },
    Z: { k: '#ff5b6b', m: ['##.', '.##', '...'] },
    J: { k: '#4f7bff', m: ['#..', '###', '...'] },
    L: { k: '#ff9b3d', m: ['..#', '###', '...'] }
  };
  const SOORTEN = Object.keys(VORMEN);
  /** Alle vier standen van een vorm als lijst [x, y]. */
  const STANDEN = {};
  for (const [id, v] of Object.entries(VORMEN)) {
    let m = v.m.map(r => r.split('').map(t => t === '#'));
    STANDEN[id] = [];
    for (let i = 0; i < 4; i++) {
      const cel = [];
      m.forEach((r, y) => r.forEach((b, x) => { if (b) cel.push([x, y]); }));
      STANDEN[id].push(cel);
      const n = m.length; m = m.map((r, y) => r.map((b, x) => m[n - 1 - x][y]));
    }
  }
  const PUNTEN = [0, 100, 300, 500, 800];
  /** Tikken per rij omlaag op een niveau. */
  const val = lv => [48, 40, 33, 27, 22, 17, 13, 10, 8, 6, 5, 5, 4, 4, 3, 3, 2][Math.min(lv - 1, 16)];

  function zak(s) { if (!s.zak.length) { s.zak = SOORTEN.slice(); for (let i = s.zak.length - 1; i > 0; i--) { const j = s.rnd.int(i + 1); [s.zak[i], s.zak[j]] = [s.zak[j], s.zak[i]]; } } return s.zak.pop(); }
  const cellen = (st) => STANDEN[st.v][st.r].map(([x, y]) => [x + st.x, y + st.y]);
  const past = (s, st) => cellen(st).every(([x, y]) => x >= 0 && x < BW && y < BH && (y < 0 || !s.bord[y][x]));
  function nieuwStuk(s) {
    const v = s.volgende; s.volgende = zak(s);
    s.stuk = { v, r: 0, x: v === 'O' ? 4 : 3, y: v === 'I' ? -1 : 0 };
    s.vallen = 0; s.lig = 0; s.schuif = 0;
    if (!past(s, s.stuk)) { s.over = true; s.ev.push('boem'); }
  }
  function vastzetten(s) {
    for (const [x, y] of cellen(s.stuk)) { if (y < 0) { s.over = true; s.ev.push('boem'); return; } s.bord[y][x] = s.stuk.v; }
    const vol = [];
    for (let y = 0; y < BH; y++) if (s.bord[y].every(Boolean)) vol.push(y);
    if (vol.length) {
      s.score += PUNTEN[vol.length] * s.level; s.rijen += vol.length;
      s.weg = { rijen: vol, t: 14 }; s.ev.push(vol.length === 4 ? 'bonus' : 'lijn');
      const lv = 1 + Math.floor(s.rijen / 10); if (lv > s.level) { s.level = lv; s.ev.push('level'); }
    } else s.ev.push('tik');
    s.stuk = null;
  }
  function beweeg(s, dx, dy) { const t = Object.assign({}, s.stuk, { x: s.stuk.x + dx, y: s.stuk.y + dy }); if (past(s, t)) { s.stuk = t; if (s.lig && dx) s.schuif++; return true; } return false; }
  function draai(s, rich) {
    const r = (s.stuk.r + rich + 4) % 4;
    for (const dx of [0, -1, 1, -2, 2]) for (const dy of [0, -1]) {
      const t = Object.assign({}, s.stuk, { r, x: s.stuk.x + dx, y: s.stuk.y + dy });
      if (past(s, t)) { s.stuk = t; if (s.lig) s.schuif++; s.ev.push('draai'); return true; }
    }
    return false;
  }
  function spook(s) { let t = Object.assign({}, s.stuk); while (past(s, Object.assign({}, t, { y: t.y + 1 }))) t.y++; return t; }

  /** Volle rijen knipperen even en gaan dan weg. true = nog aan het knipperen. */
  function rijenWeg(s) {
    if (!s.weg) return false;
    if (--s.weg.t > 0) return true;
    for (const y of s.weg.rijen) { s.bord.splice(y, 1); s.bord.unshift(Array(BW).fill(null)); }
    s.weg = null;
    return false;
  }
  /** Links/rechts: één stap bij indrukken, na 10 tikken vanzelf herhalen. */
  function schuiven(s, inv) {
    for (const [k, dx] of [['l', -1], ['r', 1]]) {
      if (!inv[k]) { s.herhaal[k] = 0; continue; }
      const h = ++s.herhaal[k];
      if ((h === 1 || (h > 10 && h % 3 === 0)) && beweeg(s, dx, 0)) s.ev.push('schuif');
    }
  }
  /** Eén rij zakken als het tijd is (sneller met ↓, dat levert een punt per rij op). */
  function vallen(s, snel) {
    if (++s.vallen < (snel ? Math.min(2, val(s.level)) : val(s.level))) return;
    s.vallen = 0;
    if (beweeg(s, 0, 1)) { if (snel) s.score += 1; s.lig = 0; }
  }
  function blok(c, x, y, kl, alfa) {
    if (y < 0) return;
    c.globalAlpha = alfa || 1;
    c.fillStyle = kl; c.fillRect(x * C, y * C, C - 1, C - 1);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x * C, y * C, C - 1, 1); c.fillRect(x * C, y * C, 1, C - 1);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x * C, y * C + C - 2, C - 1, 1);
    c.globalAlpha = 1;
  }
  /** Kleur van een vakje op het bord: wit knipperend als de rij weggaat. */
  const rijKleur = (s, x, y) => s.weg && s.weg.rijen.includes(y) && s.weg.t % 4 < 2 ? '#ffffff' : VORMEN[s.bord[y][x]].k;
  const spel = {
    id: 'blokken', naam: 'Blokkenval', e: '🧱', k: '#47d7ff', b: BW * C + PANEEL, h: BH * C,
    zin: 'Vallende blokken: maak volle rijen voordat de put volloopt.',
    uitleg: ['← en → schuiven, ↓ laat hem sneller vallen.', 'Draai draait het blok, Val (of ▲) laat hem in één keer vallen.', 'Volle rij = weg. Vier rijen tegelijk levert het meest op.', 'Elke 10 rijen een niveau hoger: dan vallen ze sneller.'],
    knop: { pad: 'kruis', a: 'Draai', b: 'Val', tik: 'a', hint: '▲ OF VAL = IN ÉÉN KEER' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 1, level: 1, over: false, ev: [], rnd: K.rng(zaad), bord: Array.from({ length: BH }, () => Array(BW).fill(null)),
        zak: [], volgende: null, stuk: null, rijen: 0, vallen: 0, lig: 0, schuif: 0, weg: null, herhaal: { l: 0, r: 0 } };
      s.volgende = zak(s); nieuwStuk(s);
      return s;
    },
    stap(s, inv) {
      s.ev = [];
      if (s.over) return;
      if (rijenWeg(s)) return;
      if (!s.stuk) { nieuwStuk(s); return; }
      schuiven(s, inv);
      if (inv.druk.a) draai(s, 1);
      if (inv.druk.b || inv.druk.u) {
        const t = spook(s); s.score += 2 * (t.y - s.stuk.y); s.stuk = t; vastzetten(s); return;
      }
      vallen(s, inv.d);
      // ligt hij op iets? dan na een halve seconde (of te veel geschuif) vast
      const opGrond = !past(s, Object.assign({}, s.stuk, { y: s.stuk.y + 1 }));
      if (opGrond) { if (++s.lig > 30 || s.schuif > 15) vastzetten(s); } else s.lig = 0;
    },
    teken(c, s) {
      c.fillStyle = '#07070f'; c.fillRect(0, 0, spel.b, spel.h);
      c.fillStyle = '#10101e'; c.fillRect(0, 0, BW * C, BH * C);
      c.fillStyle = '#16162a';
      for (let x = 1; x < BW; x++) c.fillRect(x * C, 0, 1, BH * C);
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.bord[y][x]) blok(c, x, y, rijKleur(s, x, y));
      if (s.stuk && !s.over) {
        for (const [x, y] of cellen(spook(s))) { c.strokeStyle = VORMEN[s.stuk.v].k; c.globalAlpha = .45; c.strokeRect(x * C + .5, y * C + .5, C - 2, C - 2); c.globalAlpha = 1; }
        for (const [x, y] of cellen(s.stuk)) blok(c, x, y, VORMEN[s.stuk.v].k);
      }
      // paneel: volgende, rijen, niveau
      const px = BW * C + 4;
      K.tekst(c, 'VOLGENDE', px + 20, 4, '#8f8fb3', 1, true);
      c.fillStyle = '#10101e'; c.fillRect(px, 12, 40, 28);
      const st = STANDEN[s.volgende][0], mx = Math.max(...st.map(p => p[0])) + 1, my = Math.max(...st.map(p => p[1])) + 1, mn = Math.min(...st.map(p => p[1]));
      for (const [x, y] of st) { c.fillStyle = VORMEN[s.volgende].k; c.fillRect(px + 20 - mx * 3.5 + x * 7, 26 - (my + mn) * 3.5 + y * 7, 6, 6); }
      K.tekst(c, 'RIJEN', px + 20, 50, '#8f8fb3', 1, true); K.tekst(c, s.rijen, px + 20, 58, '#fff', 2, true);
      K.tekst(c, 'NIVEAU', px + 20, 78, '#8f8fb3', 1, true); K.tekst(c, s.level, px + 20, 86, '#fff', 2, true);
    }
  };
  spel._STANDEN = STANDEN;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
