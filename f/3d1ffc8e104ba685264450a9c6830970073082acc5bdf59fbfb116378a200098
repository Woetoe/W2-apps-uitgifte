/* Arcadeduel — Blokkenduel: Blokkenval uit de Retrokelder tegen elkaar (zonder scherm, in node te testen).
   Ieder speelt in zijn eigen put. Twee, drie of vier rijen tegelijk stuurt 1, 2 of 4 grijze rijen naar de ander.
   Wat er nog naar jou onderweg is, streep je eerst weg met je eigen rijen. Wie als eerste vol zit, verliest de ronde. */
(function (root) {
  'use strict';
  const S = (root.W2Retro && root.W2Retro.SPEL.blokken) || require('../retro/spel-blokken.js');
  const BW = 10, BH = 20, STUUR = [0, 0, 1, 2, 4];
  const nieuw = zaad => Object.assign(S.maak(zaad), { straf: 0, geteld: 0, gestuurd: 0 });
  /** Grijze rijen van onderen erbij, met één gat. Loopt de put over, dan is het voorbij. */
  function strafErin(s) {
    const n = Math.min(s.straf, 4); if (!n) return;
    s.straf -= n; const gat = s.rnd.int(BW);
    for (let i = 0; i < n; i++) { if (s.bord[0].some(Boolean)) s.over = true; s.bord.shift(); s.bord.push(Array.from({ length: BW }, (_, x) => (x === gat ? null : 'X'))); }
    s.ev.push('straf');
  }
  /** Eén tik (60 per seconde). Geeft hoeveel grijze rijen er naar de ander gaan. */
  function stap(s, inv) {
    const had = s.stuk; S.stap(s, inv);
    let weg = 0;
    if (s.rijen > s.geteld) {
      weg = STUUR[Math.min(4, s.rijen - s.geteld)]; s.geteld = s.rijen;
      const streep = Math.min(weg, s.straf); s.straf -= streep; weg -= streep;
    } else if (had && !s.stuk && !s.weg && !s.over) strafErin(s);   // blok ligt en er verdween niets: dan komt de straf
    s.gestuurd += weg;
    return weg;
  }
  // ---------------------------------------------------------------- de computer: elk blok op de beste plek
  const cellen = (v, r) => S._STANDEN[v][r];
  const vrij = (b, c, x, y) => c.every(([a, d]) => a + x >= 0 && a + x < BW && d + y < BH && (d + y < 0 || !b[d + y][a + x]));
  function waarde(b, c, x, y) {
    const n = b.map(r => r.slice()); for (const [a, d] of c) { if (d + y < 0) return -1e9; n[d + y][a + x] = 1; }
    const over = n.filter(r => !r.every(Boolean)), vol = BH - over.length; let gaten = 0, som = 0, bult = 0, vorig = -1;
    while (over.length < BH) over.unshift(Array(BW).fill(null));
    for (let k = 0; k < BW; k++) { let h = 0; for (let r = 0; r < BH; r++) { if (over[r][k]) { if (!h) h = BH - r; } else if (h) gaten++; } som += h; if (vorig >= 0) bult += Math.abs(h - vorig); vorig = h; }
    return vol * 7.6 - som * 5.1 - gaten * 3.6 * 5 - bult * 1.8;
  }
  function besteZet(s) {
    let best = null; const v = s.stuk.v, y0 = s.stuk.y;
    for (let r = 0; r < 4; r++) { const c = cellen(v, r); for (let x = -2; x < BW; x++) { if (!vrij(s.bord, c, x, y0)) continue; let y = y0; while (vrij(s.bord, c, x, y + 1)) y++; const w = waarde(s.bord, c, x, y); if (!best || w > best.w) best = { r, x, w }; } }
    return best;
  }
  const DENK = { makkelijk: 130, normaal: 75, sterk: 38 };
  /** Tik van de computer; c = { t } onthoudt hoe lang hij over dit blok doet. */
  function computerStap(s, c, niveau) {
    const inv = { l: false, r: false, u: false, d: false, druk: {} };
    if (s.stuk && !s.over && ++c.t > (DENK[niveau] || DENK.normaal)) {
      c.t = 0; const z = besteZet(s);
      if (z) { const mis = niveau === 'makkelijk' && s.rnd() < 0.12 ? (s.rnd() < 0.5 ? -1 : 1) : 0; s.stuk.r = z.r; s.stuk.x = vrij(s.bord, cellen(s.stuk.v, z.r), z.x + mis, s.stuk.y) ? z.x + mis : z.x; }
      inv.druk.b = true;
    }
    return stap(s, inv);
  }
  /** Het bord als korte tekst voor het kleine plaatje bij de ander. */
  const pak = s => { const b = s.bord.map(r => r.slice()); if (s.stuk) for (const [x, y] of cellen(s.stuk.v, s.stuk.r)) if (y + s.stuk.y >= 0) b[y + s.stuk.y][x + s.stuk.x] = s.stuk.v; return b.map(r => r.map(v => v || '.').join('')).join(''); };
  const api = { BW, BH, spel: S, nieuw, stap, computerStap, pak, STUUR };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.W2DuelBlokken = api;
})(typeof window !== 'undefined' ? window : globalThis);
