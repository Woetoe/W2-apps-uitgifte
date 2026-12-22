/* Woordbord — spelregels, woordenboek en computerspeler.
   Werkt in de pagina, in een Web Worker en in Node (voor tests).

   Bord: string/array van 225 tekens. '.' = leeg, 'a'-'z' = gewone steen,
   'A'-'Z' = blanco steen die voor die letter staat (telt 0 punten).
   Bonusvakken: '.', 'd' = 2×letter, 't' = 3×letter, 'D' = 2×woord, 'T' = 3×woord, '*' = midden (2×woord).
   Rek: string met letters en '?' voor blanco.
   Woordenboek: DAWG als Uint32Array (zie build_dawg.py): bits 0-4 letter, 5 = einde woord,
   6 = laatste rand van de knoop, 7-31 = eerste rand van het kind. Wortel op index 1. */
(function (root) {
  'use strict';
  const N = 15, SIZE = 225, CENTER = 112, ALL = (1 << 26) - 1, BINGO = 50, RACK = 7;
  const A = 'abcdefghijklmnopqrstuvwxyz';

  /* ---------------- lettersets ---------------- */
  function parse(spec) {
    const out = new Array(26).fill(0);
    spec.replace(/([a-z])(\d+)/g, (m, l, n) => { out[l.charCodeAt(0) - 97] = +n; });
    return out;
  }
  const SETS = {
    nl: { name: 'Nederlands', counts: parse('a6b2c2d5e18f2g3h2i4j2k3l3m3n10o6p2q1r5s5t5u3v2w2x1y1z2'),
      values: parse('a1b3c5d2e1f4g3h4i1j4k3l3m3n1o1p3q10r2s2t2u4v4w5x8y8z4'), blanks: 2 },
    en: { name: 'Engels', counts: parse('a9b2c2d4e12f2g3h2i9j1k1l4m2n6o8p2q1r6s4t6u4v2w2x1y2z1'),
      values: parse('a1b3c3d2e1f4g2h4i1j8k5l1m3n1o1p3q10r1s1t1u1v4w4x8y4z10'), blanks: 2 }
  };
  const DICTS = { nl: { file: 'dict-nl.bin', set: 'nl', name: 'Nederlands' }, en: { file: 'dict-en.bin', set: 'en', name: 'Engels' }, mix: { parts: ['nl', 'en'], set: 'nl', name: 'Nederlands + Engels' } };

  /* ---------------- toeval ---------------- */
  function rnd(n) {
    try {
      const c = (root.crypto || (typeof require === 'function' && require('crypto').webcrypto));
      if (c && c.getRandomValues) { const a = new Uint32Array(1); c.getRandomValues(a); return a[0] % n; }
    } catch (e) { /* geen crypto: Math.random gebruiken */ }
    return Math.floor(Math.random() * n);
  }
  function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function newBag(setId) {
    const s = SETS[setId], bag = [];
    s.counts.forEach((n, i) => { for (let k = 0; k < n; k++) bag.push(A[i]); });
    for (let k = 0; k < s.blanks; k++) bag.push('?');
    return shuffle(bag).join('');
  }

  /* ---------------- woordenboek ---------------- */
  function Dict(buf) { this.e = buf instanceof Uint32Array ? buf : new Uint32Array(buf); }
  Dict.prototype.edge = function (list, code) {
    if (!list) return 0;
    const e = this.e;
    for (let i = list; ; i++) {
      const v = e[i], c = v & 31;
      if (c === code) return v;
      if (c > code || (v & 64)) return 0;
    }
  };
  Dict.prototype.has = function (word) {
    word = word.toLowerCase();
    if (word.length < 2) return false;
    let list = 1, v = 0;
    for (let i = 0; i < word.length; i++) {
      v = this.edge(list, word.charCodeAt(i) - 96);
      if (!v) return false;
      list = v >>> 7;
    }
    return !!(v & 32);
  };

  // Vereniging van twee woordenboeken als één DAWG (Nederlands + Engels). Wordt op de telefoon gebouwd
  // (~0,15 s) in plaats van een apart bestand van 1,6 MB mee te sturen. Knopen = paren (knoop A, knoop B).
  /** Volgende rand in dezelfde lijst, of 0 aan het eind van de lijst. */
  const volgendeRand = (e, i) => (e[i] & 64 ? 0 : i + 1);
  /** Randen van knoop A (vanaf la) en knoop B (vanaf lb) samen, op lettervolgorde: telkens [letter, eind, kind A, kind B]. */
  function samenRanden(a, b, la, lb) {
    const ed = [];
    let i = la, j = lb;
    while (i || j) {
      const va = i ? a[i] : 0, vb = j ? b[j] : 0, ca = i ? va & 31 : 99, cb = j ? vb & 31 : 99;
      if (ca === cb) { ed.push(ca, (va | vb) & 32, va >>> 7, vb >>> 7); i = volgendeRand(a, i); j = volgendeRand(b, j); }
      else if (ca < cb) { ed.push(ca, va & 32, va >>> 7, 0); i = volgendeRand(a, i); }
      else { ed.push(cb, vb & 32, 0, vb >>> 7); j = volgendeRand(b, j); }
    }
    return ed;
  }
  Dict.union = function (A, B) {
    const a = A.e, b = B.e, memo = new Map();
    let out = new Uint32Array(1 << 19), n = 2;
    function build(la, lb) {
      const key = la * 33554432 + lb;
      const got = memo.get(key);
      if (got !== undefined) return got;
      const ed = samenRanden(a, b, la, lb);
      const cnt = ed.length / 4, base = n;
      n += cnt;
      while (n > out.length) { const o = new Uint32Array(out.length * 2); o.set(out); out = o; }
      memo.set(key, base);
      for (let k = 0; k < cnt; k++) {
        const ca = ed[4 * k + 2], cb = ed[4 * k + 3];
        const ch = ca || cb ? build(ca, cb) : 0;
        out[base + k] = (ed[4 * k] | ed[4 * k + 1] | (k === cnt - 1 ? 64 : 0) | (ch << 7)) >>> 0;
      }
      return base;
    }
    build(1, 1);
    return new Dict(out.slice(0, n));
  };

  /* ---------------- bord ---------------- */
  const rc = i => [Math.floor(i / N), i % N];
  function classicPremiums() {
    const p = new Array(SIZE).fill('.');
    const put = (t, list) => list.forEach(([r, c]) => { p[r * N + c] = t; });
    put('T', [[0, 0], [0, 7], [0, 14], [7, 0], [7, 14], [14, 0], [14, 7], [14, 14]]);
    for (let k = 1; k <= 4; k++) put('D', [[k, k], [k, 14 - k], [14 - k, k], [14 - k, 14 - k]]);
    put('t', [[1, 5], [1, 9], [5, 1], [5, 5], [5, 9], [5, 13], [9, 1], [9, 5], [9, 9], [9, 13], [13, 5], [13, 9]]);
    put('d', [[0, 3], [0, 11], [2, 6], [2, 8], [3, 0], [3, 7], [3, 14], [6, 2], [6, 6], [6, 8], [6, 12], [7, 3], [7, 11],
      [8, 2], [8, 6], [8, 8], [8, 12], [11, 0], [11, 7], [11, 14], [12, 6], [12, 8], [14, 3], [14, 11]]);
    p[CENTER] = '*';
    return p.join('');
  }
  // willekeurige bonusvakken, wel symmetrisch zodat het bord rustig oogt
  /** De vakjes die bij (r, c) horen als je het bord spiegelt (langs beide assen en de diagonaal). */
  function spiegelVakjes(r, c) {
    const s = new Set();
    for (const [a, b] of [[r, c], [c, r]]) for (const [x, y] of [[a, b], [14 - a, b], [a, 14 - b], [14 - a, 14 - b]]) s.add(x * N + y);
    return [...s];
  }
  /** Ligt op buurvakje (r + dr, c + dc) een bonus die te dichtbij is (recht ernaast, of schuin van dezelfde soort)? */
  function buurBonus(p, r, c, dr, dc, t) {
    const rr = r + dr, cc = c + dc;
    if ((!dr && !dc) || rr < 0 || cc < 0 || rr >= N || cc >= N) return false;
    const q = p[rr * N + cc];
    return q !== '.' && (Math.abs(dr) + Math.abs(dc) === 1 || q === t);
  }
  function bonusErnaast(p, i, t) {
    const [r, c] = rc(i);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (buurBonus(p, r, c, dr, dc, t)) return true;
    return false;
  }
  /** Bonusvakken van één soort neerleggen, tot het doel (of na 600 pogingen). */
  function bonusVullen(p, t, doel, have) {
    for (let tries = 0; tries < 600 && have[t] < doel; tries++) {
      const r = rnd(8), c = rnd(r + 1);
      const o = spiegelVakjes(r, c);
      if (o.some(i => p[i] !== '.' || bonusErnaast(p, i, t))) continue;
      if (have[t] + o.length > doel + 2) continue;
      o.forEach(i => { p[i] = t; }); have[t] += o.length;
    }
  }
  /** Eén poging voor een willekeurig bord; null als er te weinig bonusvakken op kwamen. */
  function bonusPoging() {
    const p = new Array(SIZE).fill('.');
    p[CENTER] = '*';
    const target = { T: 8, D: 16, t: 12, d: 24 }, have = { T: 0, D: 0, t: 0, d: 0 };
    for (const t of ['T', 'D', 't', 'd']) bonusVullen(p, t, target[t], have);
    return have.T >= 4 && have.D >= 12 && have.t >= 8 && have.d >= 16 ? p.join('') : null;
  }
  function randomPremiums() {
    for (let attempt = 0; attempt < 50; attempt++) { const p = bonusPoging(); if (p) return p; }
    return classicPremiums();
  }

  const isEmpty = ch => ch === '.';
  const lower = ch => ch.toLowerCase();
  function tileValue(ch, vals) { return ch >= 'a' && ch <= 'z' ? vals[ch.charCodeAt(0) - 97] : 0; }
  function boardEmpty(B) { for (let i = 0; i < SIZE; i++) if (B[i] !== '.') return false; return true; }

  /* ---------------- zet controleren en scoren ---------------- */
  /** Ligt er een nieuwe letter buiten het bord, op een bezet vakje of twee keer op hetzelfde vakje? Vult placed. */
  function bezetFout(B, tiles, placed) {
    for (const [i, ch] of tiles) {
      if (i < 0 || i >= SIZE || !isEmpty(B[i]) || placed.has(i)) return true;
      placed.set(i, ch);
    }
    return false;
  }
  // tiles: [[index, teken]], teken hoofdletter = blanco
  function evaluate(ctx, board, tiles) {
    const B = Array.from(board);
    const res = { ok: false, err: '', words: [], bad: [], score: 0, bingo: false, horiz: true };
    if (!tiles.length) { res.err = 'Leg eerst letters op het bord.'; return res; }
    const placed = new Map();
    if (bezetFout(B, tiles, placed)) { res.err = 'Dat vakje is al bezet.'; return res; }
    const first = boardEmpty(B);
    const horiz = richting(B, tiles);
    if (horiz == null) { res.err = 'Leg alle letters op één rij of één kolom.'; return res; }
    res.horiz = horiz;
    const step = horiz ? 1 : N;
    tiles.forEach(([i, ch]) => { B[i] = ch; });
    const idxs = tiles.map(t => t[0]).sort((a, b) => a - b);
    res.err = liggingFout(B, tiles, placed, idxs, step, first);
    if (res.err) return res;
    woordenBij(ctx, B, tiles, placed, idxs, horiz, res);
    return woordenNakijken(ctx, res, tiles);
  }
  /** Score optellen (met bingo) en de woorden in het woordenboek opzoeken. */
  function woordenNakijken(ctx, res, tiles) {
    if (!res.words.length) { res.err = 'Een woord heeft minstens twee letters.'; return res; }
    res.score = res.words.reduce((a, w) => a + w.score, 0);
    if (tiles.length === RACK) { res.bingo = true; res.score += BINGO; }
    res.bad = res.words.filter(w => !ctx.dict.has(w.w)).map(w => w.w);
    if (res.bad.length) { res.err = (res.bad.length === 1 ? 'Geen geldig woord: ' : 'Geen geldige woorden: ') + res.bad.map(w => w.toUpperCase()).join(', '); return res; }
    res.ok = true;
    return res;
  }
  /** Eén losse letter: horizontaal als hij links of rechts aansluit, of als hij boven en onder niets heeft. */
  function eenLetterHoriz(B, i) {
    const [r, c] = rc(i);
    const hn = (c > 0 && !isEmpty(B[i - 1])) || (c < 14 && !isEmpty(B[i + 1]));
    const vn = (r > 0 && !isEmpty(B[i - N])) || (r < 14 && !isEmpty(B[i + N]));
    return hn || !vn;
  }
  /** Horizontaal (true), verticaal (false) of niet op één lijn (null). Eén letter: kijk naar de buren. */
  function richting(B, tiles) {
    const rows = new Set(tiles.map(t => Math.floor(t[0] / N))), cols = new Set(tiles.map(t => t[0] % N));
    if (tiles.length === 1) return eenLetterHoriz(B, tiles[0][0]);
    if (rows.size === 1) return true;
    if (cols.size === 1) return false;
    return null;
  }
  /** Ligt een van de nieuwe letters naast een letter die er al lag? */
  function sluitAan(B, tiles, placed) {
    for (const [i] of tiles) {
      const [r, c] = rc(i);
      const nb = [r > 0 ? i - N : -1, r < 14 ? i + N : -1, c > 0 ? i - 1 : -1, c < 14 ? i + 1 : -1];
      if (nb.some(j => j >= 0 && !placed.has(j) && !isEmpty(B[j]))) return true;
    }
    return false;
  }
  function eersteWoordFout(tiles, placed) {
    if (!placed.has(CENTER)) return 'Het eerste woord moet over het middelste vakje.';
    if (tiles.length < 2) return 'Het eerste woord heeft minstens twee letters.';
    return '';
  }
  /** Aaneengesloten, eerste woord over het midden, anders aansluiten: geeft de fout of ''. */
  function liggingFout(B, tiles, placed, idxs, step, first) {
    for (let i = idxs[0]; i <= idxs[idxs.length - 1]; i += step) if (isEmpty(B[i])) return 'Er mag geen gat tussen je letters zitten.';
    if (first) return eersteWoordFout(tiles, placed);
    return sluitAan(B, tiles, placed) ? '' : 'Je woord moet aansluiten op letters die al liggen.';
  }
  /** Het hoofdwoord en alle dwarswoorden met hun score in res.words. */
  function woordenBij(ctx, B, tiles, placed, idxs, horiz, res) {
    const P = ctx.prem, vals = ctx.values, step = horiz ? 1 : N, perp = horiz ? N : 1;
    const lineStart = (i, s) => { while (true) { const j = i - s; if (j < 0 || (s === 1 && Math.floor(j / N) !== Math.floor(i / N)) || isEmpty(B[j])) return i; i = j; } };
    function wordAt(i, s) {
      const start = lineStart(i, s), cells = [];
      let j = start;
      while (j < SIZE && (s !== 1 || Math.floor(j / N) === Math.floor(start / N)) && !isEmpty(B[j])) { cells.push(j); j += s; }
      return cells;
    }
    function scoreCells(cells) {
      let sum = 0, mult = 1;
      for (const j of cells) {
        let v = tileValue(B[j], vals);
        if (placed.has(j)) {
          const p = P[j];
          if (p === 'd') v *= 2; else if (p === 't') v *= 3; else if (p === 'D' || p === '*') mult *= 2; else if (p === 'T') mult *= 3;
        }
        sum += v;
      }
      return sum * mult;
    }
    const voeg = cells => { if (cells.length >= 2) res.words.push({ w: cells.map(j => lower(B[j])).join(''), cells, score: scoreCells(cells) }); };
    voeg(wordAt(idxs[0], step));
    for (const [i] of tiles) voeg(wordAt(i, perp));
  }

  /* ---------------- zetten zoeken (Appel-Jacobson) ---------------- */
  /** Past de rest van het dwarswoord (na vakje i t/m e) achter rand v, en eindigt het dan als woord? */
  function staartKlopt(D, B, v, i, e, perp) {
    let l2 = v >>> 7, end = !!(v & 32);
    for (let j = i + perp; j <= e; j += perp) {
      const w = D.edge(l2, lower(B[j]).charCodeAt(0) - 96);
      if (!w) return false;
      l2 = w >>> 7; end = !!(w & 32);
    }
    return end;
  }
  /** Welke letters op vakje i een geldig dwarswoord maken (bit per letter), na woordenboekplek list. */
  function kruisMasker(D, B, list, i, e, perp) {
    let m = 0;
    for (let k = list; list; k++) {
      const v = D.e[k], code = v & 31;
      if (staartKlopt(D, B, v, i, e, perp)) m |= 1 << (code - 1);
      if (v & 64) break;
    }
    return m;
  }
  /** Eén leeg vakje: welke letters passen in het dwarswoord, en wat de rest van dat dwarswoord waard is. */
  function kruisCel(ctx, B, i, perp, uit) {
    const D = ctx.dict, vals = ctx.values;
    const r = Math.floor(i / N);
    const ok = j => j >= 0 && j < SIZE && (perp !== 1 || Math.floor(j / N) === r) && !isEmpty(B[j]);
    let s = i; while (ok(s - perp)) s -= perp;
    let e = i; while (ok(e + perp)) e += perp;
    if (s === i && e === i) { uit.mask[i] = ALL; return; }
    uit.has[i] = 1;
    let list = 1, score = 0, alive = true;
    for (let j = s; j < i; j += perp) { score += tileValue(B[j], vals); const v = D.edge(list, lower(B[j]).charCodeAt(0) - 96); if (!v) { alive = false; break; } list = v >>> 7; }
    for (let j = i + perp; j <= e; j += perp) score += tileValue(B[j], vals);
    uit.sc[i] = score;
    if (alive) uit.mask[i] = kruisMasker(D, B, list, i, e, perp);
  }
  function crossChecks(ctx, B, perp) {
    const uit = { mask: new Int32Array(SIZE), sc: new Int32Array(SIZE), has: new Uint8Array(SIZE) };
    for (let i = 0; i < SIZE; i++) if (isEmpty(B[i])) kruisCel(ctx, B, i, perp, uit);
    return uit;
  }

  /** Ligt er een letter recht naast vakje i? */
  const naastLetter = (B, i) => { const [r, c] = rc(i); return (r > 0 && !isEmpty(B[i - N])) || (r < 14 && !isEmpty(B[i + N])) || (c > 0 && !isEmpty(B[i - 1])) || (c < 14 && !isEmpty(B[i + 1])); };
  /** Ankers op een lijn: lege vakjes naast een letter (of het midden op een leeg bord). */
  function ankers(B, cells, empty) {
    const anchor = new Uint8Array(N);
    for (let k = 0; k < N; k++) {
      const i = cells[k];
      if (!isEmpty(B[i])) continue;
      if (empty) { anchor[k] = i === CENTER ? 1 : 0; continue; }
      if (naastLetter(B, i)) anchor[k] = 1;
    }
    return anchor;
  }
  /** Woordenboekplek na de letters die al vóór het anker liggen (vakje s t/m k-1), of 0 als dat geen begin van een woord is. */
  function voorstuk(D, B, cells, s, k) {
    let list = 1;
    for (let j = s; j < k; j++) { const v = D.edge(list, lower(B[cells[j]]).charCodeAt(0) - 96); if (!v) return 0; list = v >>> 7; }
    return list;
  }
  /** Hoeveel van elke letter op je rek (index 26 = blanco). */
  function rekTellen(rack) {
    const counts = new Int8Array(27);
    for (const ch of rack) { if (ch === '?') counts[26]++; else counts[ch.charCodeAt(0) - 97]++; }
    return counts;
  }
  // z = de zoektoestand: bord, woordenboek, rek (counts), gevonden zetten (out) en per lijn cells, anchor, cur
  // (nieuw gelegde letters op deze lijn), anchorK en startK (het woord loopt van startK tot het einde).
  function generate(ctx, board, rack, opts) {
    opts = opts || {};
    const B = Array.from(board);
    const z = { B, D: ctx.dict, E: ctx.dict.e, P: ctx.prem, vals: ctx.values, counts: rekTellen(rack), rackSize: rack.length,
      empty: boardEmpty(B), out: [], seen: new Set(), maxMoves: opts.maxMoves || 400000 };
    for (const horiz of [true, false]) {
      z.horiz = horiz;
      z.cross = crossChecks(ctx, B, horiz ? N : 1);
      for (let line = 0; line < N; line++) zoekLijn(z, line);
    }
    return z.out;
  }
  function zoekLijn(z, line) {
    const cells = new Array(N);
    for (let k = 0; k < N; k++) cells[k] = z.horiz ? line * N + k : k * N + line;
    z.cells = cells;
    z.anchor = ankers(z.B, cells, z.empty);
    z.cur = new Array(N).fill(null);
    z.anchorK = 0; z.startK = 0;
    for (let k = 0; k < N; k++) if (z.anchor[k]) vanAnker(z, k);
  }
  /** Alle woorden door anker k: liggen er al letters vóór, dan die als begin; anders een linkerdeel van het rek. */
  function vanAnker(z, k) {
    const { B, cells } = z;
    z.anchorK = k;
    if (k > 0 && !isEmpty(B[cells[k - 1]])) {
      let s = k - 1; while (s > 0 && !isEmpty(B[cells[s - 1]])) s--;
      const list = voorstuk(z.D, B, cells, s, k);
      if (!list) return;
      z.startK = s;
      extendRight(z, k, list, false, false);
    } else {
      let lim = 0;
      for (let j = k - 1; j >= 0 && isEmpty(B[cells[j]]) && !z.anchor[j]; j--) lim++;
      leftPart(z, 1, 0, Math.min(lim, z.rackSize - 1));
    }
  }
  const BONUS_LETTER = { d: 2, t: 3 }, BONUS_WOORD = { D: 2, '*': 2, T: 3 };
  /** Een nieuw gelegde letter in de score: letterbonus, woordbonus en het dwarswoord dat hij maakt. */
  function nieuweLetter(z, i, ch, sc) {
    const v = tileValue(ch, z.vals), p = z.P[i], lm = BONUS_LETTER[p] || 1, wm = BONUS_WOORD[p] || 1;
    sc.sum += v * lm; sc.mult *= wm;
    if (z.cross.has[i]) sc.extra += (z.cross.sc[i] + v * lm) * wm;
  }
  /** Eén letter vind je horizontaal én verticaal: tel die zet maar één keer. */
  function alGezien(z, tiles) {
    if (tiles.length !== 1) return false;
    const key = tiles[0][0] + tiles[0][1];
    if (z.seen.has(key)) return true;
    z.seen.add(key);
    return false;
  }
  /** Het woord van startK t/m endK-1 als zet bewaren (met score). */
  function record(z, endK) {
    if (endK - z.startK < 2) return;
    const tiles = [], sc = { sum: 0, mult: 1, extra: 0 };
    for (let k = z.startK; k < endK; k++) {
      const i = z.cells[k];
      if (z.cur[k] !== null) { tiles.push([i, z.cur[k]]); nieuweLetter(z, i, z.cur[k], sc); }
      else sc.sum += tileValue(z.B[i], z.vals);
    }
    if (!tiles.length || alGezien(z, tiles)) return;
    let score = sc.sum * sc.mult + sc.extra;
    if (tiles.length === RACK) score += BINGO;
    if (z.out.length < z.maxMoves) z.out.push({ t: tiles, s: score, h: z.horiz, len: endK - z.startK });
  }
  /** Woord naar rechts verlengen vanaf vakje k (list = plek in het woordenboek, end = wat er nu ligt is een woord). */
  function extendRight(z, k, list, end, placedAny) {
    if (k < N && !isEmpty(z.B[z.cells[k]])) { overLetter(z, k, list, placedAny); return; }
    if (end && placedAny && k > z.anchorK) record(z, k);
    if (k >= N || !list) return;
    probeerLetters(z, k, list);
  }
  /** Er ligt al een letter op vakje k: die moet in het woord passen. */
  function overLetter(z, k, list, placedAny) {
    const v = z.D.edge(list, lower(z.B[z.cells[k]]).charCodeAt(0) - 96);
    if (v) extendRight(z, k + 1, v >>> 7, !!(v & 32), placedAny);
  }
  /** Leeg vakje k: elke letter van het rek (of de blanco) proberen die het dwarswoord toelaat. */
  function probeerLetters(z, k, list) {
    const m = z.cross.mask[z.cells[k]];
    for (let x = list; ; x++) {
      const v = z.E[x], code = v & 31;
      if (m & (1 << (code - 1))) legEnVerder(z, k, v, code);
      if (v & 64) break;
    }
  }
  function legEnVerder(z, k, v, code) {
    const { counts, cur } = z;
    if (counts[code - 1] > 0) {
      counts[code - 1]--; cur[k] = A[code - 1];
      extendRight(z, k + 1, v >>> 7, !!(v & 32), true);
      counts[code - 1]++; cur[k] = null;
    }
    if (counts[26] > 0) {
      counts[26]--; cur[k] = A[code - 1].toUpperCase();
      extendRight(z, k + 1, v >>> 7, !!(v & 32), true);
      counts[26]++; cur[k] = null;
    }
  }
  /** Linkerdeel van len letters vóór het anker proberen, en dan naar rechts verlengen. */
  function leftPart(z, list, len, limit) {
    z.startK = z.anchorK - len;
    extendRight(z, z.anchorK, list, false, false);
    if (limit <= 0 || !list) return;
    const { counts } = z;
    for (let x = list; ; x++) {
      const v = z.E[x], code = v & 31;
      if (counts[code - 1] > 0) { counts[code - 1]--; linksErbij(z, A[code - 1], v, len, limit); counts[code - 1]++; }
      if (counts[26] > 0) { counts[26]--; linksErbij(z, A[code - 1].toUpperCase(), v, len, limit); counts[26]++; }
      if (v & 64) break;
    }
  }
  /** Linkerdeel groeit: verschuif de bestaande letters één vakje naar links en zet ch vlak voor het anker. */
  function linksErbij(z, ch, v, len, limit) {
    const { cur, anchorK } = z;
    for (let k = anchorK - len - 1; k < anchorK - 1; k++) cur[k] = cur[k + 1];
    cur[anchorK - 1] = ch;
    leftPart(z, v >>> 7, len + 1, limit - 1);
    for (let k = anchorK - 1; k > anchorK - len - 1; k--) cur[k] = cur[k - 1];
    cur[anchorK - len - 1] = null;
  }

  /* ---------------- computerspeler ---------------- */
  const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
  const LEAVE = {
    nl: { '?': 22, s: 6, e: 4, n: 3, r: 2, t: 2, d: 1.5, a: 1, i: 1, o: 1, l: 1, q: -8, x: -2, y: -3, c: -3, w: -2, u: -1, v: -2 },
    en: { '?': 25, s: 8, e: 4, r: 2, a: 1, n: 1, t: 1, l: 1, i: 0, d: 1, q: -8, v: -4, w: -3, u: -2, j: -2, x: 2, z: 2 }
  };
  /** Strafpunten voor een letter die je dubbel houdt (niet voor de blanco). */
  const dubbelStraf = (ch, n) => (n > 1 && ch !== '?' ? (n === 2 ? 3 : 5) : 0);
  function leaveValue(setId, left) {
    const tab = LEAVE[setId] || LEAVE.nl;
    let v = 0, vow = 0, con = 0;
    const seen = {};
    for (const ch of left) {
      v += tab[ch] || 0;
      seen[ch] = (seen[ch] || 0) + 1;
      v -= dubbelStraf(ch, seen[ch]);
      if (ch === '?') continue;
      if (VOWELS.has(ch)) vow++; else con++;
    }
    const n = vow + con;
    if (n) { const ideal = n * 0.42; v -= Math.abs(vow - ideal) * 2.5; }
    return v;
  }
  function rackAfter(rack, tiles) {
    const r = rack.split('');
    for (const [, ch] of tiles) { const want = ch === ch.toUpperCase() ? '?' : ch; const k = r.indexOf(want); if (k >= 0) r.splice(k, 1); }
    return r.join('');
  }
  // kiest een zet: {type:'play', tiles, score} | {type:'swap', letters} | {type:'pass'}
  function choose(ctx, board, rack, level, bagCount, setId) {
    const moves = generate(ctx, board, rack);
    const canSwap = bagCount >= RACK;
    if (!moves.length) return geenZet(canSwap, level, setId, rack);
    moves.sort((a, b) => b.s - a.s);
    if (level === 'easy') return speel(makkelijkeZet(moves));
    if (level === 'normal') return speel(gewoneZet(moves));
    return sterkeZet(moves, rack, bagCount, setId, canSwap);
  }
  const speel = pick => ({ type: 'play', tiles: pick.t, score: pick.s });
  /** Geen zet gevonden: ruilen als dat kan (sterk: alleen de slechte letters), anders passen. */
  function geenZet(canSwap, level, setId, rack) {
    if (!canSwap) return { type: 'pass' };
    if (level === 'strong') return { type: 'swap', letters: worstLetters(setId, rack) };
    return { type: 'swap', letters: rack };
  }
  /** Makkelijk: een middelmatige, korte zet. */
  function makkelijkeZet(moves) {
    let pool = moves.filter(m => m.t.length <= 4 && m.len <= 6);
    if (!pool.length) pool = moves;
    const lo = Math.floor(pool.length * 0.35), hi = Math.max(lo + 1, Math.floor(pool.length * 0.75));
    return pool[lo + rnd(hi - lo)];
  }
  /** Normaal: de helft van de keren de beste zet, anders een van de betere. */
  function gewoneZet(moves) {
    const r = rnd(100);
    if (r < 50) return moves[0];
    const top = Math.max(1, Math.min(moves.length, Math.max(4, Math.floor(moves.length * 0.04))));
    return moves[rnd(top)];
  }
  /** Wat de letters die je overhoudt waard zijn (aan het eind: een bonus als je rek leeg raakt). */
  const restWaarde = (m, rack, bagCount, setId) => (bagCount > 0 ? leaveValue(setId, rackAfter(rack, m.t)) : (m.t.length === rack.length ? 12 : 0));
  /** Sterk: score plus wat je overhoudt; is alles mager, dan ruilen. */
  function sterkeZet(moves, rack, bagCount, setId, canSwap) {
    let best = null, bestEq = -1e9;
    for (const m of moves.slice(0, 600)) {
      const eq = m.s + restWaarde(m, rack, bagCount, setId);
      if (eq > bestEq) { bestEq = eq; best = m; }
    }
    if (canSwap && bestEq < 8 && best.s < 14) return { type: 'swap', letters: worstLetters(setId, rack) };
    return speel(best);
  }
  function worstLetters(setId, rack) {
    // houd de beste combinatie van hooguit 3 letters, ruil de rest
    const r = rack.split('');
    let best = '', bestV = -1e9;
    const n = r.length;
    for (let mask = 0; mask < (1 << n); mask++) {
      let cnt = 0; for (let k = 0; k < n; k++) if (mask & (1 << k)) cnt++;
      if (cnt > 3) continue;
      const keep = r.filter((_, k) => mask & (1 << k)).join('');
      const v = leaveValue(setId, keep) + cnt * 0.5;
      if (v > bestV) { bestV = v; best = keep; }
    }
    const out = r.slice();
    for (const ch of best) out.splice(out.indexOf(ch), 1);
    return out.join('') || rack;
  }

  /* ---------------- laden ---------------- */
  const cache = {};
  function loadDict(id, base) {
    if (cache[id]) return cache[id];
    if (DICTS[id].parts) {
      cache[id] = Promise.all(DICTS[id].parts.map(p => loadDict(p, base))).then(ds => Dict.union(ds[0], ds[1]));
      cache[id].catch(() => { delete cache[id]; });
      return cache[id];
    }
    const url = (base || '') + DICTS[id].file;
    cache[id] = fetch(url).then(r => { if (!r.ok) throw new Error('woordenboek ' + r.status); return r.arrayBuffer(); }).then(b => new Dict(b));
    cache[id].catch(() => { delete cache[id]; });
    return cache[id];
  }

  const WB = { N, SIZE, CENTER, RACK, BINGO, A, SETS, DICTS, Dict, rnd, shuffle, newBag, classicPremiums, randomPremiums,
    tileValue, boardEmpty, evaluate, generate, choose, leaveValue, rackAfter, loadDict };
  root.WB = WB;
  if (typeof module !== 'undefined' && module.exports) module.exports = WB;
})(typeof self !== 'undefined' ? self : this);
