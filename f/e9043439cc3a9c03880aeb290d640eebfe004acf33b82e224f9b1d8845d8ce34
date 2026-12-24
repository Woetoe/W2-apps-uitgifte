/* Kroonrijk — de weg zoeken over de kaart (A*), 8 richtingen, nooit schuin door een hoek.
   zoek(blok, n, van, doel): doel = rechthoek [x0, y0, x1, y1] in vakjes; naast = 1: ernaast staan is genoeg.
   poort/wie: vakjes waar alleen speler (wie - 1) doorheen mag (zijn eigen poorten).
   Is het doel onbereikbaar, dan krijg je de weg naar het dichtstbijzijnde vakje dat wel kan. */
(function (root) {
  'use strict';
  let maat = 0, kost, van, ronde, dicht, nr = 0, hoop = [], hoopF = [];
  function klaarzetten(k) {
    if (maat !== k) { maat = k; kost = new Float64Array(k); van = new Int32Array(k); ronde = new Uint32Array(k); dicht = new Uint32Array(k); nr = 0; }
    nr++; hoop = []; hoopF = [];
  }
  function duw(i, f) {
    let k = hoop.length; hoop.push(i); hoopF.push(f);
    while (k > 0) { const o = (k - 1) >> 1; if (hoopF[o] <= f) break; hoop[k] = hoop[o]; hoopF[k] = hoopF[o]; k = o; }
    hoop[k] = i; hoopF[k] = f;
  }
  function pak() {
    const uit = hoop[0], i = hoop.pop(), f = hoopF.pop(), len = hoop.length;
    if (!len) return uit;
    let k = 0;
    for (;;) {
      let c = 2 * k + 1; if (c >= len) break;
      if (c + 1 < len && hoopF[c + 1] < hoopF[c]) c++;
      if (hoopF[c] >= f) break;
      hoop[k] = hoop[c]; hoopF[k] = hoopF[c]; k = c;
    }
    hoop[k] = i; hoopF[k] = f;
    return uit;
  }
  const RICHT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function afstand(x, y, d) {
    const dx = x < d[0] ? d[0] - x : x > d[2] ? x - d[2] : 0, dy = y < d[1] ? d[1] - y : y > d[3] ? y - d[3] : 0;
    return dx > dy ? dx + dy * 0.414 : dy + dx * 0.414;
  }
  function buren(blok, n, i, doel, poort, wie) {
    const x = i % n, y = (i - x) / n, vol = k => blok[k] && !(poort && poort[k] === wie);
    for (let r = 0; r < 8; r++) {
      const nx = x + RICHT[r][0], ny = y + RICHT[r][1];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      const j = ny * n + nx;
      if (dicht[j] === nr || vol(j)) continue;
      if (r > 3 && (vol(y * n + nx) || vol(ny * n + x))) continue;
      const g = kost[i] + (r > 3 ? 1.414 : 1);
      if (ronde[j] === nr && kost[j] <= g) continue;
      ronde[j] = nr; kost[j] = g; van[j] = i;
      duw(j, g + afstand(nx, ny, doel));
    }
  }
  /** Geeft [x, y, x, y, …] (middens van vakjes) zonder het beginvakje, plus .raak = doel echt gehaald. */
  function zoek(blok, n, sx, sy, doel, naast, poort, wie) {
    klaarzetten(n * n);
    const start = sy * n + sx, eis = naast ? 1.42 : 0;
    ronde[start] = nr; kost[start] = 0; van[start] = -1;
    let best = start, bestA = afstand(sx, sy, doel), eind = -1;
    duw(start, bestA);
    while (hoop.length) {
      const i = pak();
      if (dicht[i] === nr) continue;
      dicht[i] = nr;
      const a = afstand(i % n, (i / n) | 0, doel);
      if (a < bestA) { bestA = a; best = i; }
      if (a <= eis && !(i === start && blok[i])) { eind = i; break; }
      buren(blok, n, i, doel, poort, wie);
    }
    const uit = [];
    for (let i = eind >= 0 ? eind : best; i !== start && i >= 0; i = van[i]) uit.push(((i / n) | 0) + 0.5, (i % n) + 0.5);
    uit.reverse();
    return { pad: uit, raak: eind >= 0 };
  }
  const api = { zoek, afstand };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.KPad = api;
})(typeof window !== 'undefined' ? window : globalThis);
