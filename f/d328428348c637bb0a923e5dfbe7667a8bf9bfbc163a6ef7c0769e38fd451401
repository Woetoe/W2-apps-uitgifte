/* W2 Apps — Retrokelder: gedeelde kern voor de acht oude 2D-spellen (december 2026).

   Elk spel (spel-<id>.js) is een object:
     { id, naam, e (emoji), k (kleur), zin, uitleg: [regels], b, h (spelveld in pixels),
       knop: { stick: '2' | '4' | '8' (joystick) of pad: 'kruis' of draai: true (draaiknop), a, b (rode knoppen), d: 'b' (joystick omlaag = knop b),
             veeg (vegen = richting), sleep (vinger = batje), tik (tikken op het spelveld = die knop), hint },
       houd: true als richtingen ingedrukt gehouden worden (anders telt elke druk één keer),
       maak(zaad) → toestand, stap(s, inv) (één tik, 60 per seconde), teken(ctx, s) }
   Een toestand heeft altijd: score, levens, level, over (klaar), ev (geluiden van deze tik: ['eet', 'boem' …]).
   inv = { l, r, u, d, a, b (ingedrukt), druk: { l, r, u, d, a, b } (net ingedrukt), x (0..1 voor een batje, of null) }.

   Geen tekeningen of namen van de originele spellen: alles is eigen werk (zie retro/index.html).
   window.W2RetroKern (browser) / module.exports (node). */
(function (root) {
  'use strict';

  /** Vaste willekeur uit een zaad (zelfde zaad = zelfde spel; handig voor de tests). */
  function rng(zaad) {
    let a = (zaad >>> 0) || 1;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n);
    f.kies = l => l[Math.floor(f() * l.length)];
    return f;
  }
  const leeg = () => ({ l: false, r: false, u: false, d: false, a: false, b: false, druk: {}, x: null });
  const klem = (v, a, b) => (v < a ? a : v > b ? b : v);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  /** Pixeltekening: rijen tekst, elk teken een kleur uit kleuren (spatie of '.' = niets). */
  function sprite(ctx, rijen, x, y, kleuren, spiegel, schaal) {
    const s = schaal || 1, w = rijen[0].length;
    x = Math.round(x); y = Math.round(y);
    for (let r = 0; r < rijen.length; r++) {
      const rij = rijen[r];
      for (let c = 0; c < w; c++) {
        const t = rij[spiegel ? w - 1 - c : c];
        if (t === ' ' || t === '.') continue;
        const k = kleuren[t]; if (!k) continue;
        ctx.fillStyle = k; ctx.fillRect(x + c * s, y + r * s, s, s);
      }
    }
  }
  /** Kleine pixelletters (3×5) voor teksten in het spelveld, zoals PUNTEN of KLAAR. */
  const LETTERS = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '!': '010010010000010', '.': '000000000000010', ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', "'": '010010000000000', '?': '110001010000010'
  };
  function tekst(ctx, t, x, y, kleur, schaal, midden) {
    const s = schaal || 1;
    t = String(t).toUpperCase();
    if (midden) x -= (t.length * 4 - 1) * s / 2;
    ctx.fillStyle = kleur || '#fff';
    for (let i = 0; i < t.length; i++) {
      const g = LETTERS[t[i]];
      if (g) for (let p = 0; p < 15; p++) if (g[p] === '1') ctx.fillRect(Math.round(x + (i * 4 + p % 3) * s), Math.round(y + Math.floor(p / 3) * s), s, s);
    }
  }

  const api = { rng, leeg, klem, overlap, sprite, tekst, LETTERS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.W2RetroKern = api;
  root.W2Retro = root.W2Retro || { SPEL: {}, VOLGORDE: [] };
})(typeof window !== 'undefined' ? window : globalThis);
