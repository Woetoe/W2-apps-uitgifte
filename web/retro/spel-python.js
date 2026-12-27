/* Retrokelder — Python: de klassieke slang. Eet appels, word langer, raak de muur en jezelf niet.
   Hoe langer je bent, hoe sneller hij gaat; af en toe ligt er een gouden appel die maar even blijft liggen. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const N = 20, C = 8;                 // 20 × 20 vakjes van 8 pixels
  const RICHT = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const TEGEN = { l: 'r', r: 'l', u: 'd', d: 'u' };

  function vrijeplek(s) {
    const bezet = new Set(s.slang.map(p => p[0] + ',' + p[1]));
    if (s.appel) bezet.add(s.appel[0] + ',' + s.appel[1]);
    if (s.goud) bezet.add(s.goud.x + ',' + s.goud.y);
    for (let i = 0; i < 400; i++) { const x = s.rnd.int(N), y = s.rnd.int(N); if (!bezet.has(x + ',' + y)) return [x, y]; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!bezet.has(x + ',' + y)) return [x, y];
    return null;
  }
  /** Tikken per stap: begint rustig en wordt sneller met elke 5 appels (nooit sneller dan 4). */
  const tempo = s => Math.max(4, 10 - Math.floor(s.gegeten / 5));

  /** Richtingen onthouden (hooguit drie vooruit), maar nooit rechtsomkeert. */
  function onthoud(s, inv) {
    for (const k of ['l', 'r', 'u', 'd']) if (inv.druk[k]) {
      const laatste = s.rij.length ? s.rij[s.rij.length - 1] : s.richting;
      if (k !== laatste && k !== TEGEN[laatste] && s.rij.length < 3) s.rij.push(k);
    }
  }
  /** Kop op een appel (groeien, punten, soms verschijnt goud) of op het goud (extra punten). */
  function eet(s, nx, ny) {
    if (s.appel && nx === s.appel[0] && ny === s.appel[1]) {
      s.gegeten++; s.groei += 2; s.score += 10 * (11 - tempo(s)); s.level = 1 + Math.floor(s.gegeten / 5); s.ev.push('eet');
      s.appel = vrijeplek(s);
      if (!s.goud && s.gegeten % 4 === 0) { const p = vrijeplek(s); if (p) s.goud = { x: p[0], y: p[1], t: 60 * 6 }; }
    }
    if (s.goud && nx === s.goud.x && ny === s.goud.y) { s.score += 50 * s.level; s.groei += 1; s.goud = null; s.flits = 20; s.ev.push('bonus'); }
  }
  /** Tegen de muur of tegen jezelf (de staart schuift net op, die mag). */
  const botst = (s, nx, ny, staart) => nx < 0 || ny < 0 || nx >= N || ny >= N || s.slang.some(p => p[0] === nx && p[1] === ny && p !== staart);
  /** Kop een vakje verder; de staart blijft staan zolang de slang nog groeit. */
  function kruip(s, nx, ny) {
    s.slang.unshift([nx, ny]);
    if (s.groei > 0) { s.groei--; s.los = null; } else s.los = s.slang.pop();      // los: het vakje dat de staart net verlaat
  }
  /** Eén stukje slang als vlakje; (x, y) mag tussen twee vakjes in liggen. */
  const stukje = (c, x, y, kl) => { c.fillStyle = kl; c.fillRect(x * C + 1, y * C + 1, C - 2, C - 2); };
  /** Verbinding tussen twee stukjes die (bijna) naast elkaar liggen. */
  function brug(c, p, q, kl) {
    c.fillStyle = kl;
    const x = Math.min(p[0], q[0]) * C + 1, y = Math.min(p[1], q[1]) * C + 1;
    c.fillRect(x, y, Math.abs(p[0] - q[0]) * C + C - 2, Math.abs(p[1] - q[1]) * C + C - 2);
  }
  const tussen = (van, naar, f) => [van[0] + (naar[0] - van[0]) * f, van[1] + (naar[1] - van[1]) * f];
  /** De slang glijdt van vakje naar vakje: de kop komt aan op het moment dat de volgende stap (of bocht) begint. */
  function tekenSlang(c, s) {
    const f = s.over ? 1 : Math.min(1, s.wacht / tempo(s)), lijf = s.slang, n = lijf.length;
    const kop = n > 1 ? tussen(lijf[1], lijf[0], f) : lijf[0], groen = i => (i % 2 ? '#3fd16a' : '#35b85c');
    if (s.los && n > 1) { const st = tussen(s.los, lijf[n - 1], f); brug(c, st, lijf[n - 1], groen(n - 1)); }
    for (let i = n - 1; i >= 1; i--) { stukje(c, lijf[i][0], lijf[i][1], groen(i)); if (i > 1) brug(c, lijf[i], lijf[i - 1], groen(i)); }
    if (n > 1) brug(c, lijf[1], kop, groen(1));
    stukje(c, kop[0], kop[1], '#9dff6a');
    const [dx, dy] = n > 1 ? [lijf[0][0] - lijf[1][0], lijf[0][1] - lijf[1][1]] : RICHT[s.richting];
    c.fillStyle = '#0b1a10';
    const ox = kop[0] * C + 4 + dx, oy = kop[1] * C + 4 + dy;
    if (dx) { c.fillRect(ox, oy - 2, 1, 1); c.fillRect(ox, oy + 1, 1, 1); } else { c.fillRect(ox - 2, oy, 1, 1); c.fillRect(ox + 1, oy, 1, 1); }
  }
  const spel = {
    id: 'python', naam: 'Python', e: '🐍', k: '#3fd16a', b: N * C, h: N * C,
    zin: 'De klassieke slang: eet appels en word steeds langer.',
    uitleg: ['Stuur met de joystick of door te vegen over het scherm.', 'Elke appel maakt je langer en sneller.', 'Gouden appel: snel pakken, hij blijft maar even liggen.', 'Raak je de muur of jezelf, dan is het spel uit.'],
    knop: { stick: '4', veeg: true, hint: 'JOYSTICK OF VEGEN' }, houd: false,
    maak(zaad) {
      const s = { score: 0, levens: 1, level: 1, over: false, ev: [], rnd: K.rng(zaad), tik: 0, wacht: 0,
        slang: [[9, 10], [8, 10], [7, 10]], richting: 'r', rij: [], groei: 0, gegeten: 0, appel: null, goud: null, flits: 0, los: null };
      s.appel = vrijeplek(s);
      return s;
    },
    stap(s, inv) {
      s.ev = [];
      if (s.over) return;
      s.tik++;
      onthoud(s, inv);
      if (s.goud && --s.goud.t <= 0) s.goud = null;
      if (++s.wacht < tempo(s)) return;
      s.wacht = 0;
      if (s.rij.length) s.richting = s.rij.shift();
      const [dx, dy] = RICHT[s.richting], kop = s.slang[0], nx = kop[0] + dx, ny = kop[1] + dy;
      const staart = s.groei > 0 ? null : s.slang[s.slang.length - 1];
      if (botst(s, nx, ny, staart)) {
        s.over = true; s.ev.push('boem'); return;
      }
      kruip(s, nx, ny);
      eet(s, nx, ny);
      if (s.flits) s.flits--;
      if (s.slang.length >= N * N) s.over = true;
    },
    teken(c, s) {
      c.fillStyle = '#0b1a10'; c.fillRect(0, 0, N * C, N * C);
      c.fillStyle = '#10251a';
      for (let y = 0; y < N; y++) for (let x = (y % 2); x < N; x += 2) c.fillRect(x * C, y * C, C, C);
      if (s.appel) {
        const [ax, ay] = s.appel;
        K.sprite(c, ['..g.', '.rr.', 'rrwr', 'rrrr', '.rr.'], ax * C + 2, ay * C + 1, { r: '#ff3b3b', g: '#4cd964', w: '#ffd0d0' });
      }
      if (s.goud && (s.goud.t > 90 || s.tik % 10 < 6)) K.sprite(c, ['..g.', '.yy.', 'yywy', 'yyyy', '.yy.'], s.goud.x * C + 2, s.goud.y * C + 1, { y: '#ffd23f', g: '#4cd964', w: '#fff6c8' });
      tekenSlang(c, s);
      if (s.flits) K.tekst(c, '+' + 50 * s.level, N * C / 2, 6, '#ffd23f', 2, true);
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
