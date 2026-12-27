/* Arcadeduel — IJshockey: de regels en de botsingen (zonder scherm, in node te testen).
   Speler 0 heeft de onderste helft en verdedigt het doel onderaan, speler 1 de bovenste helft.
   Met twee telefoons rekent steeds de telefoon van wie de puck op zijn helft heeft (zie duel/pagina.js). */
(function (root) {
  'use strict';
  const B = 200, H = 320, PUCK = 9, STOK = 17, DOEL = 84, MAX = 520, REM = 0.45;
  const klem = (v, a, b) => (v < a ? a : v > b ? b : v);
  const helft = y => (y > H / 2 ? 0 : 1);
  /** Nieuwe stand; de puck ligt op de helft van wie mag beginnen. */
  function nieuw(begin) {
    return { puck: { x: B / 2, y: begin === 1 ? H * 0.36 : H * 0.64, vx: 0, vy: 0 }, stok: [{ x: B / 2, y: H - 40, vx: 0, vy: 0 }, { x: B / 2, y: 40, vx: 0, vy: 0 }], ev: [] };
  }
  /** Stok naar een plek schuiven (alleen op de eigen helft); de snelheid telt mee bij het slaan. */
  function schuif(s, p, x, y, dt) {
    const k = s.stok[p], nx = klem(x, STOK, B - STOK), ny = p === 0 ? klem(y, H / 2 + STOK * 0.6, H - STOK) : klem(y, STOK, H / 2 - STOK * 0.6);
    if (dt > 0) { k.vx = klem((nx - k.x) / dt, -900, 900); k.vy = klem((ny - k.y) / dt, -900, 900); }
    k.x = nx; k.y = ny;
  }
  function raak(s, k) {
    const q = s.puck, dx = q.x - k.x, dy = q.y - k.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001, min = PUCK + STOK;
    if (d >= min) return false;
    const nx = dx / d, ny = dy / d; q.x = k.x + nx * min; q.y = k.y + ny * min;
    const v = (q.vx - k.vx) * nx + (q.vy - k.vy) * ny;
    if (v < 0) { q.vx -= 1.8 * v * nx; q.vy -= 1.8 * v * ny; s.ev.push('tik'); }
    return true;
  }
  /** Tegen de zijkanten en achterwanden; in het doel mag hij door. */
  function wand(s) {
    const q = s.puck, inDoel = Math.abs(q.x - B / 2) < DOEL / 2 - PUCK * 0.4;
    if (q.x < PUCK) { q.x = PUCK; q.vx = Math.abs(q.vx) * 0.92; s.ev.push('wand'); }
    if (q.x > B - PUCK) { q.x = B - PUCK; q.vx = -Math.abs(q.vx) * 0.92; s.ev.push('wand'); }
    if (inDoel) return;
    if (q.y < PUCK && q.y > -PUCK) { q.y = PUCK; q.vy = Math.abs(q.vy) * 0.92; s.ev.push('wand'); }
    if (q.y > H - PUCK && q.y < H + PUCK) { q.y = H - PUCK; q.vy = -Math.abs(q.vy) * 0.92; s.ev.push('wand'); }
  }
  /** Eén stapje. Geeft wie er een punt maakt (0 of 1) of -1. */
  function stap(s, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, q = s.puck;
    s.ev = [];
    for (let i = 0; i < n; i++) {
      q.x += q.vx * h; q.y += q.vy * h;
      const rem = Math.exp(-REM * h); q.vx *= rem; q.vy *= rem;
      raak(s, s.stok[0]); raak(s, s.stok[1]);
      const v = Math.sqrt(q.vx * q.vx + q.vy * q.vy); if (v > MAX) { q.vx *= MAX / v; q.vy *= MAX / v; }
      wand(s);
      if (q.y < -PUCK) return 0;
      if (q.y > H + PUCK) return 1;
    }
    return -1;
  }
  /** Waar de computer (speler 1) zijn stok heen wil, en hoe hard hij kan. */
  const NIVEAU = { makkelijk: [120, 26], normaal: [210, 12], sterk: [330, 4] };
  function computer(s, niveau, t) {
    const [snel, mis] = NIVEAU[niveau] || NIVEAU.normaal, q = s.puck, k = s.stok[1], wiebel = Math.sin(t * 1.7) * mis;
    let x = B / 2 + (q.x - B / 2) * 0.55 + wiebel, y = 34;
    if (q.y < H / 2 + 4 && q.vy < 140) {
      // de puck ligt op zijn helft: erachter komen en dan slaan
      if (q.y > k.y + 6) { x = q.x + wiebel * 0.5; y = q.y; } else { x = q.x + (q.x > B / 2 ? -34 : 34); y = q.y - 40; }
    } else if (q.vy < 0) x = klem(q.x + q.vx * 0.12, B / 2 - 46, B / 2 + 46) + wiebel;
    return { x, y, snel };
  }
  function computerStap(s, niveau, t, dt) {
    const d = computer(s, niveau, t), k = s.stok[1], dx = d.x - k.x, dy = d.y - k.y, l = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(l, d.snel * dt);
    schuif(s, 1, k.x + dx / l * m, k.y + dy / l * m, dt);
  }
  const api = { B, H, PUCK, STOK, DOEL, MAX, helft, nieuw, schuif, stap, computerStap };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.W2DuelHockey = api;
})(typeof window !== 'undefined' ? window : globalThis);
