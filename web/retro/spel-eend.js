/* Retrokelder — Eendensprong: een eendje moet naar zijn nest aan de overkant.
   Eerst over de drukke straat (auto's, fietsers, een tram), dan over de gracht via boten, boomstammen en planken.
   Vijf nesten vullen = volgende ronde, alles gaat dan wat sneller. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const T = 16, KOL = 9, W = KOL * T, H = 13 * T, P = W + 48, TIJD = 60 * 30;
  const NESTEN = [0, 2, 4, 6, 8];
  // rij: soort (water/weg), richting, snelheid, lengte in pixels, aantal
  const BANEN = {
    1: { w: 1, d: 1, v: .45, l: 60, n: 2, s: 'boot' }, 2: { w: 1, d: -1, v: .7, l: 34, n: 3, s: 'stam' }, 3: { w: 1, d: 1, v: .9, l: 46, n: 2, s: 'plank' },
    4: { w: 1, d: -1, v: .55, l: 30, n: 3, s: 'lelie' }, 5: { w: 1, d: 1, v: .6, l: 50, n: 2, s: 'stam' },
    7: { d: -1, v: .7, l: 14, n: 3, s: 'auto' }, 8: { d: 1, v: 1.2, l: 10, n: 3, s: 'fiets' }, 9: { d: -1, v: .5, l: 62, n: 1, s: 'tram' },
    10: { d: 1, v: .8, l: 26, n: 2, s: 'bakfiets' }, 11: { d: -1, v: .95, l: 14, n: 3, s: 'auto' }
  };
  const AUTOKLEUR = ['#ff5b6b', '#47d7ff', '#c06bff', '#ffffff', '#5ee06a'];

  function banen(s) {
    s.dingen = [];
    for (const [r, b] of Object.entries(BANEN)) for (let i = 0; i < b.n; i++) s.dingen.push({ r: +r, x: i * P / b.n + s.rnd.int(20), b, k: AUTOKLEUR[(+r + i) % AUTOKLEUR.length] });
  }
  function begin(s) { s.e = { x: 4 * T, r: 12, hop: 0, van: null, naar: null, kijk: 'u' }; s.verst = 12; s.tijd = TIJD; }
  const snel = (s, b) => b.v * (1 + (s.level - 1) * .12);
  const onder = (s, x, r) => s.dingen.find(d => d.r === r && x + 8 >= d.x + 2 && x + 8 <= d.x + d.b.l - 2);

  /** Het eendje gaat dood (plons, boem, de tijd is op, of naast het nest geland). */
  function sterf(s, hoe) { s.levens--; s.dood = 70; s.hoe = hoe; s.ev.push(hoe === 'plons' ? 'plons' : 'boem'); }
  /** Landen na een sprong: verder dan ooit (punten), of bovenaan in een nest. true = klaar voor deze tik. */
  function land(s, e) {
    e.x = e.naar[0]; e.r = e.naar[1];
    if (e.r < s.verst) { s.verst = e.r; s.score += 10; }
    if (e.r === 0) {
      const k = Math.round(e.x / T), i = NESTEN.indexOf(k);
      if (i < 0 || s.nest[i] || Math.abs(e.x - k * T) > 8) { sterf(s, 'kant'); return true; }
      s.nest[i] = 1; const p = 50 + Math.floor(s.tijd / 60) * 10; s.score += p; s.flits = { x: k * T + 8, p, t: 60 }; s.ev.push('nest');
      if (s.nest.every(Boolean)) { s.score += 1000; s.klaar = 120; s.ev.push('level'); return true; }
      begin(s); return true;
    }
  }
  /** Een sprong beginnen met een richtingknop. */
  function spring(s, e, inv) {
    const r = ['u', 'd', 'l', 'r'].find(k => inv.druk[k]);
    if (r) {
      const nx = K.klem(e.x + (r === 'l' ? -T : r === 'r' ? T : 0), 0, W - T), nr = K.klem(e.r + (r === 'u' ? -1 : r === 'd' ? 1 : 0), 0, 12);
      if (nx !== e.x || nr !== e.r) { e.hop = 8; e.van = [e.x, e.r]; e.naar = [nx, nr]; e.kijk = r; s.ev.push('hop'); }
    }
  }
  /** Waar staat het eendje nu: op een stam of schildpad in het water, op de straat (ook tijdens een sprong). */
  const aangereden = (s, x, rij) => s.dingen.some(d => d.r === rij && x + 13 > d.x + 1 && x + 3 < d.x + d.b.l - 1);
  /** Stilstaand in het water: meedrijven of plons. true = dood. */
  function drijven(s, e, b, rij) {
    if (!onder(s, e.x, rij)) { sterf(s, 'plons'); return true; }
    e.x += b.d * snel(s, b);
    if (e.x < -6 || e.x > W - T + 6) { sterf(s, 'plons'); return true; }
    return false;
  }
  /** Stilstaand: in het water drijven, op straat aangereden worden. true = dood. */
  function stilGeraakt(s, e, b, rij) {
    if (b.w) return drijven(s, e, b, rij);
    if (aangereden(s, e.x, rij)) { sterf(s, 'boem'); return true; }
    return false;
  }
  /** Ook tijdens het springen over de straat kun je geraakt worden; vanaf een stam drijf je nog even mee. */
  function sprongGeraakt(s, e) {
    const t = 1 - e.hop / 8, x = e.van[0] + (e.naar[0] - e.van[0]) * t, r = t < .5 ? e.van[1] : e.naar[1];
    const bb = BANEN[r];
    if (!bb) return;
    if (!bb.w && aangereden(s, x, r)) { sterf(s, 'boem'); return; }
    if (bb.w && t < .5 && onder(s, e.van[0], e.van[1])) { e.van[0] += bb.d * snel(s, bb); e.naar[0] += bb.d * snel(s, bb); }
  }
  function geraakt(s, e) {
    const rij = e.hop ? null : e.r, b = BANEN[rij];
    if (b && stilGeraakt(s, e, b, rij)) return;
    if (e.hop) sprongGeraakt(s, e);
  }
  /** Boten, stammen en verkeer: elk soort ding tekent zichzelf (x, y = linksboven, l = lengte). */
  const DING = {
  boot(c, d, x, y, l) { c.fillStyle = '#e9e4d6'; c.fillRect(x, y + 3, l, 10); c.fillStyle = '#1b2a4a'; c.fillRect(x + 4, y + 1, l - 10, 6); c.fillStyle = '#9fd6ff'; for (let i = x + 6; i < x + l - 8; i += 6) c.fillRect(i, y + 2, 4, 3); c.fillStyle = '#c4373a'; c.fillRect(x, y + 11, l, 2); },
  stam(c, d, x, y, l) { c.fillStyle = '#7a4a22'; c.fillRect(x, y + 3, l, 10); c.fillStyle = '#a8703c'; c.fillRect(x + 1, y + 4, l - 2, 2); c.fillStyle = '#d9a066'; c.fillRect(x, y + 4, 3, 8); c.fillRect(x + l - 3, y + 4, 3, 8); },
  plank(c, d, x, y, l) { c.fillStyle = '#d9a066'; c.fillRect(x, y + 4, l, 8); c.fillStyle = '#9a6436'; for (let i = x + 6; i < x + l; i += 10) c.fillRect(i, y + 4, 1, 8); },
  lelie(c, d, x, y) { for (let i = 0; i < 2; i++) { c.fillStyle = '#3f9a4a'; c.fillRect(x + i * 15 + 1, y + 3, 13, 10); c.fillStyle = '#2d7337'; c.fillRect(x + i * 15 + 7, y + 3, 2, 5); c.fillStyle = '#ff9bd6'; if (i) c.fillRect(x + i * 15 + 4, y + 9, 3, 3); } },
  auto(c, d, x, y, l) { const links = d.b.d < 0; c.fillStyle = d.k; c.fillRect(x, y + 4, l, 8); c.fillStyle = '#9fd6ff'; c.fillRect(x + (links ? 2 : l - 6), y + 5, 4, 6); c.fillStyle = '#111'; c.fillRect(x + 1, y + 2, 3, 2); c.fillRect(x + l - 4, y + 2, 3, 2); c.fillRect(x + 1, y + 12, 3, 2); c.fillRect(x + l - 4, y + 12, 3, 2); c.fillStyle = '#ffd23f'; c.fillRect(links ? x : x + l - 1, y + 5, 1, 2); },
  fiets(c, d, x, y) { K.sprite(c, ['....hh....', '....ss....', '...bbbb...', '..b.bb.b..', '.kk.bb.kk.', 'k..k..k..k', 'k..k..k..k', '.kk....kk.'], x, y + 4, { h: '#ffd23f', s: '#f2c2a0', b: d.k, k: '#d9d9e0' }); },
  tram(c, d, x, y, l) { c.fillStyle = '#ffd23f'; c.fillRect(x, y + 2, l, 12); c.fillStyle = '#2b2b34'; for (let i = x + 3; i < x + l - 3; i += 8) c.fillRect(i, y + 4, 6, 4); c.fillStyle = '#ff5b6b'; c.fillRect(x, y + 10, l, 2); c.fillStyle = '#ffffff'; c.fillRect(x, y + 5, 1, 2); },
  bakfiets(c, d, x, y) { c.fillStyle = '#9a6436'; c.fillRect(x, y + 5, 14, 7); c.fillStyle = '#f2c2a0'; c.fillRect(x + 17, y + 2, 4, 4); c.fillStyle = '#3c78c8'; c.fillRect(x + 16, y + 6, 6, 5); c.fillStyle = '#d9d9e0'; c.fillRect(x + 1, y + 12, 4, 2); c.fillRect(x + 20, y + 12, 4, 2); c.fillStyle = '#ffd23f'; c.fillRect(x + 3, y + 3, 3, 3); c.fillStyle = '#ff7eb6'; c.fillRect(x + 8, y + 3, 3, 3); }
  };
  /** Het eendje: midden in een sprong, plons of boem, of in de richting waarin het kijkt. */
  function tekenEend(c, s) {
    const e = s.e;
    let x = e.x, y = e.r * T, sp = 0;
    if (e.hop) { const t = 1 - e.hop / 8; x = e.van[0] + (e.naar[0] - e.van[0]) * t; y = (e.van[1] + (e.naar[1] - e.van[1]) * t) * T; sp = Math.sin(t * Math.PI) * 3; }
    if (s.dood) {
      if (s.hoe === 'plons') { c.fillStyle = '#9fd6ff'; const r = 2 + (70 - s.dood) / 8; c.fillRect(x + 8 - r, y + 8, r * 2, 1); c.fillRect(x + 8 - r / 2, y + 5, r, 1); }
      else if (s.dood % 8 < 5) K.sprite(c, ['y..y..y..y', '.y.y..y.y.', '..yyyyyy..', 'yyyyoyyyyy', '..yyyyyy..', '.y.y..y.y.'], x + 3, y + 5, { y: '#ffd23f', o: '#ff8a2a' });
    } else {
      const rijen = { u: ['....oo....', '...yyyy...', '...ykky...', '...yyyy...', '..yyyyyy..', '.yyyyyyyy.', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '...o..o...'],
        d: ['...o..o...', '..yyyyyy..', '.yyyyyyyy.', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '...ykky...', '...yyyy...', '....oo....'] };
      const sprite = e.kijk === 'd' ? rijen.d : rijen.u;
      if (e.kijk === 'l' || e.kijk === 'r') K.sprite(c, ['......yy..', '.....yyko.', '.....yyyoo', '.yyyyyyy..', 'yyyyyyyyy.', 'yyyyyyyyy.', '.yyyyyyy..', '..o...o...'], x + 3, y + 4 - sp, { y: '#ffd23f', k: '#111', o: '#ff8a2a' }, e.kijk === 'l');
      else K.sprite(c, sprite, x + 3, y + 3 - sp, { y: '#ffd23f', k: '#111', o: '#ff8a2a' });
    }
  }
  /** Alles op de banen schuift door en komt aan de andere kant terug. */
  function rijden(s) {
    for (const d of s.dingen) { d.x += d.b.d * snel(s, d.b); if (d.b.d > 0 && d.x > W + 8) d.x -= P; if (d.b.d < 0 && d.x + d.b.l < -8) d.x += P; }
  }
  /** Even wachten na een volle ronde of na een ongeluk. true = deze tik niets anders doen. */
  function wacht(s) {
    if (s.klaar) { if (--s.klaar === 0) { s.level++; s.nest = [0, 0, 0, 0, 0]; begin(s); } return true; }
    if (s.dood) { if (--s.dood === 0) { if (s.levens <= 0) { s.over = true; return true; } begin(s); } return true; }
    return false;
  }
  /** Gracht, kade, straat en stoep. */
  function tekenGrond(c, s) {
    // gracht
    c.fillStyle = '#1f4fa8'; c.fillRect(0, T, W, 5 * T);
    c.fillStyle = '#3c78c8'; for (let r = 1; r <= 5; r++) for (let x = (s.tik >> 2) % 12 - 12; x < W; x += 12) c.fillRect(x + (r % 2) * 6, r * T + 7, 4, 1);
    // kade, straat, stoep
    c.fillStyle = '#8f5a46'; c.fillRect(0, 6 * T, W, T); c.fillStyle = '#6b3f30'; for (let x = 0; x < W; x += 8) c.fillRect(x, 6 * T + ((x / 8) % 2) * 8, 7, 7);
    c.fillStyle = '#2b2b34'; c.fillRect(0, 7 * T, W, 5 * T);
    c.fillStyle = '#d9d9e0'; for (let r = 8; r <= 11; r++) for (let x = 0; x < W; x += 16) c.fillRect(x + 2, r * T, 8, 1);
    c.fillStyle = '#b8b8c2'; for (let x = 0; x < W; x += 2) c.fillRect(x, 9 * T + 7, 1, 1);
    c.fillStyle = '#8f8f99'; c.fillRect(0, 12 * T, W, T); c.fillStyle = '#76767f'; for (let x = 0; x < W; x += 16) c.fillRect(x, 12 * T, 1, T);
  }
  /** De overkant met de vijf nesten. */
  function tekenNesten(c, s) {
    c.fillStyle = '#2d7337'; c.fillRect(0, 0, W, T);
    for (let i = 0; i < 5; i++) {
      const x = NESTEN[i] * T;
      c.fillStyle = '#1f4fa8'; c.fillRect(x + 1, 3, T - 2, T - 3);
      c.fillStyle = '#8a5a2a'; c.fillRect(x + 3, 9, T - 6, 5);
      if (s.nest[i]) K.sprite(c, ['..yy..', '.yyyk.', '.yyyyo', 'yyyyy.', '.yyyy.'], x + 5, 5, { y: '#ffd23f', k: '#111', o: '#ff8a2a' });
    }
  }
  const spel = {
    id: 'eend', naam: 'Eendensprong', e: '🦆', k: '#5ee06a', b: W, h: H,
    zin: 'Help het eendje over straat en gracht naar zijn nest.',
    uitleg: ['Elke duw met de joystick is één sprongetje (of veeg; tikken = vooruit).', 'Op de straat: niet geraakt worden. In de gracht: blijf op boten, stammen en planken.', 'Elk nieuw stuk vooruit 10 punten, een nest 50 + de tijd die over is.', 'Alle vijf nesten vol: volgende ronde, alles sneller.'],
    knop: { stick: '4', veeg: true, tik: 'u', hint: 'ÉÉN DUW = ÉÉN SPRONG' }, houd: false,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), tik: 0, nest: [0, 0, 0, 0, 0], dood: 0, klaar: 0, flits: null };
      banen(s); begin(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      rijden(s);
      if (s.flits && --s.flits.t <= 0) s.flits = null;
      if (wacht(s)) return;
      const e = s.e;
      if (--s.tijd <= 0) { sterf(s, 'tijd'); return; }
      if (e.hop) {
        e.hop--;
        if (!e.hop && land(s, e)) return;
      } else spring(s, e, inv);
      geraakt(s, e);
    },
    teken(c, s) {
      tekenNesten(c, s);
      tekenGrond(c, s);
      // boten, stammen en verkeer
      for (const d of s.dingen) {
        const x = Math.round(d.x), y = d.r * T, l = d.b.l;
        if (DING[d.b.s]) DING[d.b.s](c, d, x, y, l);
      }
      tekenEend(c, s);
      // tijdbalk
      c.fillStyle = s.tijd < 60 * 8 ? '#ff5b6b' : '#5ee06a'; c.fillRect(0, H - 2, Math.round(W * s.tijd / TIJD), 2);
      if (s.flits) K.tekst(c, '+' + s.flits.p, s.flits.x, 6 * T + 5, '#ffd23f', 1, true);
      if (s.klaar) K.tekst(c, 'ALLE NESTEN VOL!', W / 2, 6 * T + 5, '#ffd23f', 1, true);
    }
  };
  spel._BANEN = BANEN;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
