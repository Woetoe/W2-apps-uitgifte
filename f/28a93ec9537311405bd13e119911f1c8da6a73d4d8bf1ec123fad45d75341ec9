/* TriPeaks — spelregels (geen scherm). Drie bergen van 28 kaarten; tik weg wat één hoger of lager is dan de open kaart.
   Stand: { berg: [k|null x28] (rij 1: 0-2, rij 2: 3-8, rij 3: 9-17, rij 4: 18-27), stapel, open, reeks, punten, zetten }.
   Zet = { van: 'b0'..'b27', n: 1, naar: 'open' } of { trek: true }. */
(function (root) {
  'use strict';
  const K = typeof module === 'object' && module.exports ? require('../kaartregels.js') : root.W2Kaart;
  const { waarde, top, kloon } = K, TOP = 50;
  /** Welke twee kaarten liggen er over kaart i heen? */
  function over(i) {
    if (i < 3) return [3 + 2 * i, 4 + 2 * i];
    if (i < 9) { const j = i - 3, a = 9 + j + Math.floor(j / 2); return [a, a + 1]; }
    return i < 18 ? [i + 9, i + 10] : [];
  }
  const vrij = (s, i) => s.berg[i] != null && over(i).every(j => s.berg[j] == null);
  const past = (a, b) => [1, 12].includes(Math.abs(waarde(a) - waarde(b)));   // heer en aas sluiten op elkaar aan
  function geef(seed) {
    const d = K.schud(seed, 52);
    return { berg: d.slice(0, 28), stapel: d.slice(29), open: [d[28]], reeks: 0, punten: 0, zetten: 0 };
  }
  /** Een potje dat te winnen is. */
  function nieuw(seed) {
    for (let i = 0; i < 40; i++) { const s = geef(seed + i); if (losOp(s, 60000)) return s; }
    return geef(seed);
  }
  const nr = id => +id.slice(1);
  const geldig = (s, z) => (z.trek ? s.stapel.length > 0 : /^b\d+$/.test(z.van) && z.naar === 'open' && vrij(s, nr(z.van)) && past(s.berg[nr(z.van)], top(s.open)));
  /** Elke kaart op rij is 10 punten meer waard dan de vorige; een bergtop geeft 50 extra, en wat er over is op de stapel 20 per kaart. */
  function doe(s, z) {
    if (!geldig(s, z)) return false;
    s.zetten++;
    if (z.trek) { s.open.push(s.stapel.pop()); s.reeks = 0; return true; }
    const i = nr(z.van);
    s.open.push(s.berg[i]); s.berg[i] = null;
    s.reeks++; s.punten += 10 * s.reeks + (i < 3 ? TOP : 0);
    if (gewonnen(s)) s.punten += 20 * s.stapel.length;
    return true;
  }
  const zetten = s => s.berg.map((_, i) => ({ van: 'b' + i, n: 1, naar: 'open' })).filter(z => geldig(s, z)).concat(s.stapel.length ? [{ trek: true }] : []);
  const tikZet = (s, van) => { const z = { van, n: 1, naar: 'open' }; return geldig(s, z) ? z : null; };
  /** Zoek een weg naar de winst (diepte eerst, met onthouden van standen); null = niet gevonden. */
  function losOp(s, max) {
    const dood = new Set(), pad = []; let n = 0;
    const t = { berg: s.berg.slice(), stapel: s.stapel.slice(), open: [top(s.open)] };
    const zoek = () => {
      if (gewonnen(t)) return true;
      let m = 0; for (let i = 0; i < 28; i++) if (t.berg[i] != null) m |= 1 << i;
      const k = m + '.' + t.stapel.length + '.' + waarde(top(t.open));
      if (dood.has(k) || ++n > max) return false;
      dood.add(k);
      for (let i = 0; i < 28; i++) {
        if (!vrij(t, i) || !past(t.berg[i], top(t.open))) continue;
        const kaart = t.berg[i]; t.berg[i] = null; t.open.push(kaart); pad.push({ van: 'b' + i, n: 1, naar: 'open' });
        if (zoek()) return true;
        pad.pop(); t.open.pop(); t.berg[i] = kaart;
      }
      if (!t.stapel.length) return false;
      t.open.push(t.stapel.pop()); pad.push({ trek: true });
      if (zoek()) return true;
      pad.pop(); t.stapel.push(t.open.pop());
      return false;
    };
    return zoek() ? pad : null;
  }
  function hint(s) {
    const weg = losOp(s, 60000);
    return weg ? weg[0] : zetten(s)[0] || null;
  }
  const gewonnen = s => s.berg.every(k => k == null);
  const vast = s => !gewonnen(s) && !zetten(s).length;
  const api = { nieuw, geef, kloon, over, vrij, past, geldig, doe, zetten, tikZet, losOp, hint, gewonnen, vast };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TriPeaks = api;
})(typeof window !== 'undefined' ? window : globalThis);
