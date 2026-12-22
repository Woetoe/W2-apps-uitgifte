/* W2 Apps — Vijfworp (eigen versie van het klassieke dobbelspel met vijf stenen; naam bewust zonder merknaam).
   Klassieke regels:
   - Per beurt maximaal 3 worpen; na elke worp mag je stenen vasthouden. Daarna vul je precies één vak in (desnoods met 0).
   - Boven: Enen t/m Zessen = som van die ogen. Bonus 35 als de bovenkant samen 63 of meer is.
   - Onder: Drie dezelfde en Vier dezelfde = som van alle ogen; Full house 25 (3 + 2 dezelfde); Kleine straat 30 (4 op
     een rij); Grote straat 40 (5 op een rij); Vijfworp 50 (5 dezelfde); Kans = som van alle ogen.
   - Extra Vijfworp: heb je Vijfworp al met 50 ingevuld, dan krijg je bij elke volgende vijfworp 100 bonus, en geldt de
     jokerregel: eerst het bijbehorende bovenvak als dat nog vrij is; anders mag Full house / Kleine / Grote straat met de
     volle punten, en anders een ander vrij vak (boven met de gewone som, dus vaak 0).
   - 13 beurten; hoogste totaal wint. */
(function (root) {
  'use strict';
  const VAKKEN = [
    { id: 'e1', naam: 'Enen', kort: '1', boven: 1 }, { id: 'e2', naam: 'Tweeën', kort: '2', boven: 2 }, { id: 'e3', naam: 'Drieën', kort: '3', boven: 3 },
    { id: 'e4', naam: 'Vieren', kort: '4', boven: 4 }, { id: 'e5', naam: 'Vijven', kort: '5', boven: 5 }, { id: 'e6', naam: 'Zessen', kort: '6', boven: 6 },
    { id: 'd3', naam: 'Drie dezelfde', kort: '3×' }, { id: 'd4', naam: 'Vier dezelfde', kort: '4×' }, { id: 'fh', naam: 'Full house', kort: 'FH' },
    { id: 'ks', naam: 'Kleine straat', kort: 'KS' }, { id: 'gs', naam: 'Grote straat', kort: 'GS' }, { id: 'vw', naam: 'Vijfworp', kort: '5×' }, { id: 'ka', naam: 'Kans', kort: 'K' }
  ];
  const BOVEN = VAKKEN.slice(0, 6).map(v => v.id), ONDER = VAKKEN.slice(6).map(v => v.id);
  const BONUS_GRENS = 63, BONUS = 35, EXTRA = 100;
  const UITLEG = {
    e1: 'Tel alle enen', e2: 'Tel alle tweeën', e3: 'Tel alle drieën', e4: 'Tel alle vieren', e5: 'Tel alle vijven', e6: 'Tel alle zessen',
    d3: 'Minstens 3 dezelfde: alle ogen tellen', d4: 'Minstens 4 dezelfde: alle ogen tellen', fh: '3 dezelfde + 2 dezelfde: 25',
    ks: '4 op een rij: 30', gs: '5 op een rij: 40', vw: '5 dezelfde: 50', ka: 'Alle ogen tellen'
  };

  const telling = d => { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach(x => c[x]++); return c; };
  const som = d => d.reduce((a, b) => a + b, 0);
  const isVijf = d => d.length === 5 && d.every(x => x === d[0]);
  function straat(d, n) {
    const s = new Set(d);
    const rijen = n === 5 ? [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6]] : [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]];
    return rijen.some(r => r.every(x => s.has(x)));
  }
  /** Punten voor dit vak met deze stenen, zonder jokerregel. */
  /** Punten voor de vakken onderaan (c = telling per oog, mx = hoogste telling). */
  const BASIS = {
    d3: (c, mx, d) => (mx >= 3 ? som(d) : 0),
    d4: (c, mx, d) => (mx >= 4 ? som(d) : 0),
    fh: c => (c.includes(3) && c.includes(2) ? 25 : 0),
    ks: (c, mx, d) => (straat(d, 4) ? 30 : 0),
    gs: (c, mx, d) => (straat(d, 5) ? 40 : 0),
    vw: (c, mx) => (mx === 5 ? 50 : 0),
    ka: (c, mx, d) => som(d),
  };
  function basis(id, d) {
    const c = telling(d), mx = Math.max(...c);
    if (/^e[1-6]$/.test(id)) { const n = +id[1]; return c[n] * n; }
    return Object.prototype.hasOwnProperty.call(BASIS, id) ? BASIS[id](c, mx, d) : 0;
  }
  /** Welke vakken mag je nu invullen en voor hoeveel? kaart = {id: punten} van één speler.
      Geeft {id: {p, joker}} voor alle vrije vakken die mogen. */
  function opties(kaart, d) {
    const vrij = VAKKEN.map(v => v.id).filter(id => kaart[id] == null);
    const uit = {};
    const joker = isVijf(d) && kaart.vw != null;   // vijfworp terwijl het vak al gevuld is (met 50 of 0)
    if (!joker) { vrij.forEach(id => { uit[id] = { p: basis(id, d), joker: false }; }); return uit; }
    const bij = 'e' + d[0];
    if (kaart[bij] == null) { uit[bij] = { p: basis(bij, d), joker: true }; return uit; }
    const onder = vrij.filter(id => ONDER.includes(id));
    if (onder.length) {
      onder.forEach(id => { const vol = { fh: 25, ks: 30, gs: 40 }[id]; uit[id] = { p: vol != null ? vol : basis(id, d), joker: true }; });
      return uit;
    }
    vrij.forEach(id => { uit[id] = { p: basis(id, d), joker: true }; });
    return uit;
  }
  /** Vak invullen. Geeft false als het niet mag. Houdt ook de bonus voor extra vijfworpen bij. */
  function invullen(kaart, id, d) {
    const o = opties(kaart, d)[id];
    if (!o) return false;
    if (isVijf(d) && kaart.vw === 50) kaart.extra = (kaart.extra || 0) + EXTRA;
    kaart[id] = o.p;
    return true;
  }
  function totalen(kaart) {
    const boven = BOVEN.reduce((a, id) => a + (kaart[id] || 0), 0);
    const bonus = boven >= BONUS_GRENS ? BONUS : 0;
    const onder = ONDER.reduce((a, id) => a + (kaart[id] || 0), 0);
    const extra = kaart.extra || 0;
    return { boven, bonus, onder, extra, totaal: boven + bonus + onder + extra, nogVoorBonus: Math.max(0, BONUS_GRENS - boven) };
  }
  const vol = kaart => VAKKEN.every(v => kaart[v.id] != null);
  const gooi = (rnd, n) => Array.from({ length: n }, () => 1 + Math.floor((rnd || Math.random)() * 6));

  // ------------------------------------------------------------------ de computer
  // Waarde van een vak invullen = punten + een beetje strategie (bonus boven, dure vakken niet verspillen).
  const VERWACHT = { e1: 2.1, e2: 4.2, e3: 6.3, e4: 8.4, e5: 10.5, e6: 12.6, d3: 15, d4: 6, fh: 9, ks: 18, gs: 12, vw: 8, ka: 22 };
  function vakWaarde(kaart, id, p) {
    let w = p;
    if (BOVEN.includes(id)) {
      const n = +id[1], doel = n * 3;           // 3 per getal = precies 63
      const t = totalen(kaart);
      if (t.boven < BONUS_GRENS) {
        w += (p - doel) * 0.9;                  // boven gemiddeld helpt naar de bonus
        if (t.boven + p >= BONUS_GRENS) w += BONUS * 0.9;
      }
    }
    if (id === 'ka' && p < 22) w -= (22 - p) * 0.5;      // kans liever bewaren
    if (p === 0) w -= VERWACHT[id] * 0.9;               // een vak wegstrepen kost wat je er later nog in had kunnen halen
    if (id === 'vw' && p === 50) w += 20;               // kans op extra bonus
    return w;
  }
  function besteVak(kaart, d) {
    const o = opties(kaart, d); let best = null, bw = -Infinity;
    for (const id in o) { const w = vakWaarde(kaart, id, o[id].p, d); if (w > bw) { bw = w; best = id; } }
    return { id: best, w: bw };
  }
  // alle manieren om stenen vast te houden (als multiset van vastgehouden ogen)
  function houdOpties(d) {
    const zie = new Set(), uit = [];
    for (let m = 0; m < 32; m++) {
      const h = d.filter((_, i) => m & (1 << i)).sort();
      const k = h.join('');
      if (!zie.has(k)) { zie.add(k); uit.push(m); }
    }
    return uit;
  }
  /** Kies welke stenen je vasthoudt (bitmasker over de 5 stenen). worpenOver = 1 of 2. */
  /** Het oog dat het vaakst ligt (bij gelijk: het hoogste). */
  function meesteOgen(d) {
    const c = telling(d); let n = 6; for (let i = 6; i >= 1; i--) if (c[i] > c[n]) n = i;
    return n;
  }
  /** Tweede worp: houd simpel vast wat het meest oplevert (snelle schatting). */
  function tweedeWorp(cur, rnd) {
    const n = meesteOgen(cur);
    const s = straatHouden(cur);
    const keep = s || cur.map(x => x === n);
    return cur.map((x, i) => keep[i] ? x : 1 + Math.floor(rnd() * 6));
  }
  /** Gemiddelde opbrengst als je stenen m vasthoudt, geschat met proefworpen. */
  function verwachting(kaart, d, m, worpenOver, proeven, rnd) {
    let tot = 0;
    for (let t = 0; t < proeven; t++) {
      let cur = d.map((x, i) => (m & (1 << i)) ? x : 1 + Math.floor(rnd() * 6));
      if (worpenOver === 2) cur = tweedeWorp(cur, rnd);
      tot += besteVak(kaart, cur).w;
    }
    return tot / proeven;
  }
  function kiesHouden(kaart, d, worpenOver, level, rnd) {
    rnd = rnd || Math.random;
    if (level === 'easy') {
      // houd de meest voorkomende ogen vast
      const n = meesteOgen(d);
      return d.reduce((m, x, i) => x === n ? m | (1 << i) : m, 0);
    }
    const proeven = level === 'strong' ? 260 : 90;
    let best = 31, bw = -Infinity;
    for (const m of houdOpties(d)) {
      const w = verwachting(kaart, d, m, worpenOver, proeven, rnd);
      if (w > bw) { bw = w; best = m; }
    }
    return best;
  }
  function straatHouden(d) {
    const s = new Set(d);
    for (const r of [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]]) {
      const n = r.filter(x => s.has(x)).length;
      if (n >= 4) { const used = new Set(); return d.map(x => (r.includes(x) && !used.has(x)) ? (used.add(x), true) : false); }
    }
    return null;
  }
  /** Is het verstandig om te stoppen met gooien? (al iets moois) */
  function stoppen(kaart, d) {
    const o = opties(kaart, d);
    return (o.vw && o.vw.p === 50) || (o.gs && o.gs.p === 40) || (o.fh && o.fh.p === 25 && !o.d4 && !o.vw) || (isVijf(d) && kaart.vw != null);
  }

  const api = { VAKKEN, BOVEN, ONDER, UITLEG, BONUS_GRENS, BONUS, EXTRA, telling, som, basis, opties, invullen, totalen, vol, gooi, isVijf, besteVak, kiesHouden, stoppen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.VIJF = api;
})(typeof window !== 'undefined' ? window : globalThis);
