/* Retrokelder — Kaasdoolhof: een muis eet alle kaaskruimels in het doolhof, vier katten zitten erachteraan.
   Eet een groot stuk kaas, dan zijn de katten even bang en kun je ze terug naar hun mand jagen. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const C = 8;
  const KAART = [
    '###################',
    '#........#........#',
    '#o##.###.#.###.##o#',
    '#.................#',
    '#.##.#.#####.#.##.#',
    '#....#...#...#....#',
    '####.###_#_###.####',
    'xxx#.#_______#.#xxx',
    '####.#_##-##_#.####',
    '____.__#hhh#__.____',
    '####.#_#####_#.####',
    'xxx#.#_______#.#xxx',
    '####.#_#####_#.####',
    '#........#........#',
    '#.##.###.#.###.##.#',
    '#o.#.....P.....#.o#',
    '##.#.#.#####.#.#.##',
    '#....#...#...#....#',
    '#.######.#.######.#',
    '#.................#',
    '###################'
  ];
  const BW = KAART[0].length, BH = KAART.length, TUNNEL = 9;
  const RICHT = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const KATTEN = [{ naam: 'Gember', k: '#ff9b3d', hoek: [17, -2] }, { naam: 'Pluis', k: '#ff7eb6', hoek: [1, -2] }, { naam: 'Moos', k: '#47d7ff', hoek: [18, 21] }, { naam: 'Tijger', k: '#c4373a', hoek: [0, 21] }];
  const MODI = [['rond', 7], ['jaag', 20], ['rond', 7], ['jaag', 20], ['rond', 5], ['jaag', 1e9]];
  const START = (() => { for (let y = 0; y < BH; y++) { const x = KAART[y].indexOf('P'); if (x >= 0) return [x, y]; } })();

  const cel = (x, y) => { if (y < 0 || y >= BH) return '#'; if (x < 0 || x >= BW) return y === TUNNEL ? '_' : '#'; return KAART[y][x]; };
  const open = (x, y) => { const c = cel(x, y); return c !== '#' && c !== 'x' && c !== '-' && c !== 'h'; };
  const wrap = x => (x + BW) % BW;
  const pos = e => [e.tx + e.dir[0] * e.t, e.ty + e.dir[1] * e.t];

  function veldOpnieuw(s) {
    s.veld = KAART.map(r => r.split('').map(t => (t === '.' || t === 'o' ? t : '')));
    s.over_ = 0; for (const r of s.veld) for (const t of r) if (t) s.over_++;
  }
  function plaats(s) {
    s.muis = { tx: START[0], ty: START[1], dir: [0, 0], t: 0, wil: null, kijk: 1 };
    s.katten = KATTEN.map((k, i) => ({ i, tx: i === 0 ? 9 : 7 + i, ty: i === 0 ? 7 : 9, dir: [-1, 0], t: 0, binnen: i !== 0, uitT: [0, 60 * 3, 60 * 7, 60 * 11][i], bang: 0, terug: false }));
    s.modus = 0; s.modusT = MODI[0][1] * 60; s.bangT = 0; s.keten = 0; s.bonus = null;
  }

  function kiesMuis(s, e) {
    const w = e.wil && RICHT[e.wil];
    if (w && open(e.tx + w[0], e.ty + w[1])) return w;
    if ((e.dir[0] || e.dir[1]) && open(e.tx + e.dir[0], e.ty + e.dir[1])) return e.dir;
    return [0, 0];
  }
  function doel(s, k) {
    const m = s.muis, md = m.dir;
    if (MODI[s.modus][0] === 'rond') return KATTEN[k.i].hoek;
    if (k.i === 0) return [m.tx, m.ty];
    if (k.i === 1) return [m.tx + md[0] * 4, m.ty + md[1] * 4];
    if (k.i === 2) { const a = s.katten[0]; return [2 * (m.tx + md[0] * 2) - a.tx, 2 * (m.ty + md[1] * 2) - a.ty]; }
    return Math.hypot(k.tx - m.tx, k.ty - m.ty) > 7 ? [m.tx, m.ty] : KATTEN[3].hoek;
  }
  function kiesKat(s, k) {
    const terug = [-k.dir[0], -k.dir[1]];
    let opties = DIRS.filter(d => open(k.tx + d[0], k.ty + d[1]) && !(d[0] === terug[0] && d[1] === terug[1]));
    if (!opties.length) opties = DIRS.filter(d => open(k.tx + d[0], k.ty + d[1]));
    if (!opties.length) return [0, 0];
    if (k.bang) return s.rnd.kies(opties);
    const [dx, dy] = doel(s, k);
    let best = opties[0], bd = 1e9;
    for (const d of opties) { const v = (k.tx + d[0] - dx) ** 2 + (k.ty + d[1] - dy) ** 2; if (v < bd) { bd = v; best = d; } }
    return best;
  }
  /** Eén entiteit een stukje verder; kies(e) bepaalt de richting op elk vakje. */
  function beweeg(e, snel, kies) {
    if (!e.dir[0] && !e.dir[1]) { e.dir = kies(e); if (!e.dir[0] && !e.dir[1]) return false; }
    e.t += snel;
    let nieuw = false;
    while (e.t >= 1) {
      e.t -= 1; e.tx = wrap(e.tx + e.dir[0]); e.ty += e.dir[1]; nieuw = true;
      e.dir = kies(e);
      if (!e.dir[0] && !e.dir[1]) { e.t = 0; break; }
    }
    return nieuw;
  }

  /** De muis eet wat er op zijn vakje ligt: kruimel of kaas (katten worden bang), soms een bonus. true = alles op, level klaar. */
  function eet(s, t, m) {
    if (t) {
      s.veld[m.ty][m.tx] = ''; s.over_--; s.gegeten++;
      if (t === '.') { s.score += 10; s.ev.push('kruimel'); }
      else { s.score += 50; s.ev.push('kaas'); s.bangT = Math.max(120, 60 * 7 - s.level * 30); s.keten = 0; for (const k of s.katten) if (!k.binnen && !k.terug) { k.bang = 1; k.dir = [-k.dir[0], -k.dir[1]]; k.t = 1 - k.t; k.tx = wrap(k.tx - k.dir[0]); k.ty -= k.dir[1]; } }
      if (s.gegeten === 70 || s.gegeten === 150) s.bonus = { t: 60 * 9 };
      if (!s.over_) { s.klaar = 100; s.ev.push('level'); return true; }
    }
  }
  /** De muis: omkeren mag altijd (ook halverwege), lopen, eten en de bonus pakken. true = level klaar. */
  /** Halverwege omkeren als de speler de andere kant op wil. */
  function keerOm(m) {
    const w = m.wil && RICHT[m.wil];
    if (w && m.t > 0 && w[0] === -m.dir[0] && w[1] === -m.dir[1]) { m.tx = wrap(m.tx + m.dir[0]); m.ty += m.dir[1]; m.dir = w; m.t = 1 - m.t; }
  }
  function pakBonus(s, m) {
    if (s.bonus && m.tx === 9 && m.ty === 11) { const p = 100 * s.level; s.score += p; s.flits = { x: 9, y: 11, p, t: 60 }; s.bonus = null; s.ev.push('bonus'); }
  }
  function muisStap(s, m) {
    keerOm(m);
    const snelM = Math.min(.15, .118 + s.level * .005);
    if (beweeg(m, snelM, e => kiesMuis(s, e)) || s.tik === 1) {
      const t = s.veld[m.ty] && s.veld[m.ty][m.tx];
      if (eet(s, t, m)) return true;
      pakBonus(s, m);
    }
    if (m.dir[0]) m.kijk = m.dir[0];
    return undefined;
  }
  /** Rondlopen of jagen (de katten keren om bij elke wissel), en bang zijn tot de kaas uitgewerkt is. */
  function modus(s) {
    if (s.bangT) { if (--s.bangT === 0) for (const k of s.katten) k.bang = 0; }
    else if (--s.modusT <= 0 && s.modus < MODI.length - 1) { s.modus++; s.modusT = MODI[s.modus][1] * 60; for (const k of s.katten) if (!k.binnen) { k.dir = [-k.dir[0], -k.dir[1]]; k.t = 1 - k.t; k.tx = wrap(k.tx - k.dir[0]); k.ty -= k.dir[1]; } }
  }
  /** Eén kat: uit het hok komen, lopen (bang, in de tunnel of jagend) en de muis vangen of gevangen worden. true = muis gepakt. */
  function katSnelheid(s, k) {
    const tunnel = k.ty === TUNNEL && (k.tx < 4 || k.tx > 14);
    return k.bang ? .065 : tunnel ? .07 : Math.min(.145, .108 + s.level * .007);
  }
  /** Kat en muis op hetzelfde plekje: bange kat terug naar het hok, anders is de muis gepakt (true). */
  function botsing(s, k, kx, ky) {
    if (k.bang) {
      const p = 200 * 2 ** Math.min(3, s.keten++); s.score += p; s.flits = { x: kx, y: ky, p, t: 50 }; s.ev.push('vang');
      Object.assign(k, { binnen: true, uitT: 60 * 2, bang: 0, tx: 9, ty: 9, t: 0, dir: [-1, 0] });
      return false;
    }
    s.levens--; s.ev.push('boem'); s.pauze = 100; if (s.levens > 0) plaats(s);
    return true;
  }
  function kat(s, k, mx, my) {
    if (k.binnen) { if (--k.uitT <= 0) { k.binnen = false; k.tx = 9; k.ty = 7; k.t = 0; k.dir = [s.rnd() < .5 ? -1 : 1, 0]; } return false; }
    beweeg(k, katSnelheid(s, k), e => kiesKat(s, e));
    const [kx, ky] = pos(k);
    let d = Math.abs(kx - mx); d = Math.min(d, BW - d);
    return d < .6 && Math.abs(ky - my) < .6 && botsing(s, k, kx, ky);
  }
  /** De katten (bang: blauw, en knipperend wit als het bijna over is). */
  function tekenKatten(c, s) {
    for (const k of s.katten) {
      const [x, y] = pos(k);
      const bang = k.bang && (s.bangT > 100 || s.tik % 16 < 8);
      const kl = { k: k.bang ? (bang ? '#3c5cff' : '#ffffff') : KATTEN[k.i].k, w: '#ffffff', z: '#111', p: '#ff9bd6' };
      const kijk = k.dir[0] < 0;
      K.sprite(c, k.bang ? ['k.....k', 'kk...kk', 'kkkkkkk', 'kwkkkwk', 'kkkkkkk', 'kwkwkwk', '.k...k.'] : ['k.....k', 'kk...kk', 'kkkkkkk', 'kwzkwzk', 'kkkpkkk', 'kkkkkkk', '.k.k.k.'], x * C, y * C, kl, kijk);
    }
  }
  /** Eén vakje: muur (met randjes langs de gangen), deurtje, kruimel of kaas. */
  const gangOfHok = (x, y) => open(x, y) || cel(x, y) === 'h';
  /** Muurvakje met een lichte rand aan elke kant waar een gang of het hok is. */
  function tekenMuur(c, x, y, knip) {
    c.fillStyle = knip ? '#ffffff' : '#2a1a5a'; c.fillRect(x * C, y * C, C, C);
    c.fillStyle = knip ? '#ffffff' : '#8a5cff';
    if (gangOfHok(x, y - 1)) c.fillRect(x * C, y * C, C, 1);
    if (gangOfHok(x, y + 1)) c.fillRect(x * C, y * C + C - 1, C, 1);
    if (gangOfHok(x - 1, y)) c.fillRect(x * C, y * C, 1, C);
    if (gangOfHok(x + 1, y)) c.fillRect(x * C + C - 1, y * C, 1, C);
  }
  function tekenVakje(c, s, x, y, knip) {
    const t = KAART[y][x];
    if (t === '#') tekenMuur(c, x, y, knip);
    else if (t === '-') { c.fillStyle = '#ff9bd6'; c.fillRect(x * C, y * C + 3, C, 2); }
    const v = s.veld[y][x];
    if (v === '.') { c.fillStyle = '#ffe08a'; c.fillRect(x * C + 3, y * C + 3, 2, 2); }
    if (v === 'o' && (s.tik % 30 < 20 || s.pauze)) K.sprite(c, ['....y', '..yyy', 'yyoyy', 'yyyyo', 'yoyyy'], x * C + 1, y * C + 1, { y: '#ffd23f', o: '#d9a01a' });
  }
  /** De laatste richting die de speler aangeeft (of de vorige als er niets is). */
  function gewild(inv, wil) {
    for (const k of ['l', 'r', 'u', 'd']) if (inv.druk[k] || inv[k]) wil = k;
    return wil;
  }
  /** Pauze na een vangst of tussen twee doolhoven. true = deze tik niets anders doen. */
  function wacht(s) {
    if (s.pauze) { if (--s.pauze === 0 && s.levens <= 0) s.over = true; return true; }
    if (s.klaar) { if (--s.klaar === 0) { s.level++; veldOpnieuw(s); plaats(s); s.pauze = 60; } return true; }
    return false;
  }
  function tekenMuis(c, s) {
    const [x, y] = pos(s.muis), dicht = (s.tik >> 3) % 2;
    if (!s.pauze || s.levens > 0 || s.tik % 10 < 5) K.sprite(c, ['.pp.pp.', '.gg.gg.', '.ggggg.', 'gggzggk', 'ggggggp', '.ggggg.', dicht ? 'p......' : '.p.....'], x * C, y * C, { g: '#b8bccb', p: '#ff9bd6', z: '#111', k: '#ffffff' }, s.muis.kijk < 0);
  }
  const spel = {
    id: 'kaas', naam: 'Kaasdoolhof', e: '🧀', k: '#ffd23f', b: BW * C, h: BH * C,
    zin: 'Een muis eet alle kaas op, vier katten zitten erachteraan.',
    uitleg: ['Stuur de muis met de joystick (net als vroeger alleen een joystick) of door te vegen.', 'Kruimel 10, groot stuk kaas 50: dan zijn de katten even bang.', 'Een bange kat vangen: 200, 400, 800, 1600.', 'Alles op? Volgend doolhof, en de katten worden sneller.'],
    knop: { stick: '4', veeg: true, hint: 'JOYSTICK OF VEGEN' }, houd: false,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), tik: 0, pauze: 60, klaar: 0, gegeten: 0, flits: null };
      veldOpnieuw(s); plaats(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      const m = s.muis;
      m.wil = gewild(inv, m.wil);
      if (wacht(s)) return;
      if (s.flits && --s.flits.t <= 0) s.flits = null;
      // ---- muis: omkeren mag altijd, ook halverwege
      if (muisStap(s, m)) return;
      if (s.bonus && --s.bonus.t <= 0) s.bonus = null;
      // ---- modus (rondlopen / jagen) en bang zijn
      modus(s);
      // ---- katten
      const [mx, my] = pos(m);
      for (const k of s.katten) if (kat(s, k, mx, my)) return;
    },
    teken(c, s) {
      c.fillStyle = '#080614'; c.fillRect(0, 0, spel.b, spel.h);
      const knip = s.klaar && s.klaar % 20 < 10;
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
        tekenVakje(c, s, x, y, knip);
      }
      if (s.bonus && (s.bonus.t > 120 || s.tik % 10 < 6)) K.sprite(c, ['..g..', '.rrr.', 'rrwrr', 'rrrrr', '.rwr.', '..r..'], 9 * C + 2, 11 * C + 1, { r: '#ff3b5c', g: '#4cd964', w: '#ffd0d0' });
      tekenKatten(c, s);
      tekenMuis(c, s);
      if (s.flits) K.tekst(c, s.flits.p, s.flits.x * C + 4, s.flits.y * C, '#47d7ff', 1, true);
      if (s.pauze && s.levens > 0) K.tekst(c, 'KLAAR?', spel.b / 2, 11 * C + 2, '#ffd23f', 1, true);
    }
  };
  spel._KAART = KAART;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
