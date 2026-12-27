/* FreeCell — spelregels (geen scherm). Alle 52 kaarten liggen open in acht rijen.
   Stand: { v: 4|3 (aantal vrije vakjes), cel: [k|null], tab: [[k] x8], fund: [[k] x4] (per kleur), zetten }.
   Plekken: 't0'..'t7' rijen, 'c0'..'c3' vakjes, 'f0'..'f3' de basis. Zet = { van, n, naar }. */
(function (root) {
  'use strict';
  const K = typeof module === 'object' && module.exports ? require('../kaartregels.js') : root.W2Kaart;
  const { kleur, waarde, rood, top, omEnOm, kloon } = K;
  /** Een potje dat te winnen is: het eerste vanaf deze seed waarvoor losOp een weg vindt. */
  function nieuw(seed, v) {
    for (let i = 0; i < 12; i++) { const s = geef(seed + i, v); if (losOp(s, 6000)) return s; }
    return geef(seed, v);
  }
  function geef(seed, v) {
    const tab = Array.from({ length: 8 }, () => []);
    K.schud(seed, 52).forEach((k, i) => tab[i % 8].push(k));
    return { v: v === 3 ? 3 : 4, cel: Array(v === 3 ? 3 : 4).fill(null), tab, fund: [[], [], [], []], zetten: 0 };
  }
  const nr = id => +id.slice(1);
  /** De kaarten op een plek. */
  const op = (s, id) => (id[0] === 't' ? s.tab[nr(id)] : id[0] === 'f' ? s.fund[nr(id)] : s.cel[nr(id)] == null ? [] : [s.cel[nr(id)]]);
  /** Zoveel kaarten mogen er samen: een voor een via de vrije vakjes en lege rijen. */
  function samen(s, naar) {
    const vrij = s.cel.filter(k => k == null).length, leeg = s.tab.filter((T, t) => !T.length && 't' + t !== naar).length;
    return (vrij + 1) * 2 ** leeg;
  }
  /** Hoeveel kaarten sluiten er onderaan een plek op elkaar aan? */
  const los = (s, id) => (id[0] === 't' ? K.reeks(s.tab[nr(id)], omEnOm) : id[0] === 'c' ? op(s, id).length : 0);
  function geldig(s, z) {
    if (z.van === z.naar || !(z.n >= 1) || z.n > los(s, z.van)) return false;
    const A = op(s, z.van), k = A[A.length - z.n], B = op(s, z.naar);
    if (z.naar[0] === 'f') return z.n === 1 && nr(z.naar) === kleur(k) && waarde(k) === B.length + 1;
    if (z.naar[0] === 'c') return z.n === 1 && !B.length;
    return z.n <= samen(s, z.naar) && (!B.length || omEnOm(top(B), k));
  }
  function schuif(s, z) {
    const k = z.van[0] === 'c' ? [s.cel[nr(z.van)]] : op(s, z.van).splice(-z.n);
    if (z.van[0] === 'c') s.cel[nr(z.van)] = null;
    if (z.naar[0] === 'c') s.cel[nr(z.naar)] = k[0]; else op(s, z.naar).push(...k);
  }
  /** Mag deze kaart vanzelf naar de basis? Alleen als je hem in de rijen nooit meer nodig hebt. */
  const veilig = (s, k) => waarde(k) === s.fund[kleur(k)].length + 1 && (waarde(k) <= 2 || [0, 1, 2, 3].every(c => rood(c * 13) === rood(k) || s.fund[c].length >= waarde(k) - 1));
  const uiteinden = s => s.tab.map((T, t) => ['t' + t, top(T)]).concat(s.cel.map((k, c) => ['c' + c, k])).filter(x => x[1] != null);
  /** De volgende kaart die vanzelf weg mag, als zet; alles = ook kaarten die je misschien nog had kunnen gebruiken. */
  function vanzelf(s, alles) {
    const x = uiteinden(s).find(([, k]) => (alles ? waarde(k) === s.fund[kleur(k)].length + 1 : veilig(s, k)));
    return x ? { van: x[0], n: 1, naar: 'f' + kleur(x[1]) } : null;
  }
  function doe(s, z) {
    if (!geldig(s, z)) return false;
    schuif(s, z); s.zetten++;
    for (let a = vanzelf(s); a; a = vanzelf(s)) schuif(s, a);
    return true;
  }
  const plekken = s => s.tab.map((_, t) => 't' + t).concat(s.cel.map((_, c) => 'c' + c));
  function zetten(s) {
    const uit = [], naar = plekken(s);
    for (const van of plekken(s)) for (let n = los(s, van); n >= 1; n--) for (const d of n === 1 ? naar.concat('f0', 'f1', 'f2', 'f3') : naar) { const z = { van, n, naar: d }; if (geldig(s, z)) uit.push(z); }
    return uit;
  }
  /** Tik op de n-de kaart van onderen: basis, dan de rij waar hij het langst aansluit, dan een lege rij, dan een vrij vakje. */
  function tikZet(s, van, n) {
    const r = los(s, van), wens = Math.min(n, r), l = zetten(s).filter(z => z.van === van);
    const punten = z => {
      if (z.naar[0] === 'f') return 1000;
      const B = op(s, z.naar);
      if (z.naar[0] === 't' && B.length) return 500 + K.reeks(B, omEnOm);
      if (z.naar[0] === 't') return van[0] === 't' && op(s, van).length === z.n ? -1 : van[0] === 'c' ? 50 : 200;
      return van[0] === 'c' ? -1 : 100;
    };
    const beste = m => l.filter(z => z.n === m && punten(z) >= 0).sort((a, b) => punten(b) - punten(a))[0];
    let z = beste(wens);
    // Kan het hele stapeltje niet mee, dan het langste deel dat ergens op een kaart past.
    for (let m = wens - 1; m >= 1 && !z; m--) { const x = beste(m); if (x && op(s, x.naar).length) z = x; }
    return z || null;
  }

  // ---------------------------------------------------------------- vooruitdenken (voor de tip)
  const sleutel = s => s.cel.slice().sort((a, b) => a - b).join() + '|' + s.tab.map(T => T.join()).sort().join('/');
  /** Hoe ver is het nog? Kaarten die boven op een lagere kaart liggen moeten nog een keer weg. */
  function afstand(s) {
    let h = 0;
    for (const T of s.tab) { let min = 99; for (const k of T) { const w = waarde(k); if (w > min) h += 2; else min = w; } }
    for (const T of s.tab) T.forEach((k, i) => { if (waarde(k) === s.fund[kleur(k)].length + 1) h += 2 * (T.length - i - 1); });
    const klaar = s.fund.reduce((a, F) => a + F.length, 0);
    return h + 3 * (52 - klaar) + 2 * s.cel.filter(k => k != null).length - 2 * s.tab.filter(T => !T.length).length;
  }
  /** Zoek een weg naar de winst; geeft de zetten, of null als hij na max standen niets vond. */
  function losOp(s, max) {
    const bak = [], gezien = new Set([sleutel(s)]);
    const erin = (x, h) => { (bak[h] = bak[h] || []).push(x); };
    erin({ s: kloon(s), pad: null }, afstand(s));
    for (let n = 0; n < max; n++) {
      const h = bak.findIndex(b => b && b.length);
      if (h < 0) return null;
      const x = bak[h].pop();
      const leeg = x.s.tab.findIndex(T => !T.length), vak = x.s.cel.indexOf(null);
      for (const z of zetten(x.s)) {
        // alle lege rijen en alle lege vakjes zijn gelijk: eentje proberen is genoeg
        if (z.naar[0] === 't' && !op(x.s, z.naar).length && (nr(z.naar) !== leeg || op(x.s, z.van).length === z.n && z.van[0] === 't')) continue;
        if (z.naar[0] === 'c' && (nr(z.naar) !== vak || z.van[0] === 'c')) continue;
        const t = { v: x.s.v, cel: x.s.cel.slice(), tab: x.s.tab.map(T => T.slice()), fund: x.s.fund.map(F => F.slice()), zetten: 0 };
        doe(t, z);
        const pad = { z, voor: x.pad };
        if (gewonnen(t)) { const uit = []; for (let p = pad; p; p = p.voor) uit.unshift(p.z); return uit; }
        const k = sleutel(t);
        if (!gezien.has(k)) { gezien.add(k); erin({ s: t, pad }, Math.max(0, afstand(t))); }
      }
    }
    return null;
  }
  // Onthoud de gevonden weg: wie elke tip opvolgt, loopt hem uit in plaats van telkens een andere te zoeken.
  const wijzer = new Map(), stand = s => JSON.stringify([s.cel, s.tab]);
  function hint(s) {
    if (!wijzer.has(stand(s))) {
      const weg = losOp(s, 6000);
      if (weg) { const t = kloon(s); wijzer.clear(); for (const z of weg) { wijzer.set(stand(t), z); doe(t, z); } }
    }
    if (wijzer.has(stand(s))) return wijzer.get(stand(s));
    const l = zetten(s).map(z => { const t = kloon(s); doe(t, z); return [afstand(t), z]; }).sort((a, b) => a[0] - b[0]);
    return l.length ? l[0][1] : null;
  }
  const gewonnen = s => s.fund.every(F => F.length === 13);
  const vast = s => !gewonnen(s) && !zetten(s).length;
  const api = { nieuw, geef, kloon, op, los, samen, geldig, doe, schuif, vanzelf, zetten, tikZet, losOp, hint, gewonnen, vast };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FreeCell = api;
})(typeof window !== 'undefined' ? window : globalThis);
