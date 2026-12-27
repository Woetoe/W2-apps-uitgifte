/* Veertig Rovers — spelregels (geen scherm). Twee spellen kaarten: tien rijen van vier, acht keer de basis van aas tot heer.
   v 1 = Rustig: rood en zwart om en om, aansluitende kaarten gaan samen mee en de stapel mag twee keer opnieuw.
   v 2 = Klassiek: dezelfde kleur op elkaar , kaarten een voor een (via lege rijen kunnen er meer) en de stapel gaat één keer door.
   Stand: { v, tab: [[k] x10], fund: [[k] x8] (per kleur, twee keer), stapel, open, keer (hoe vaak de stapel nog om mag), zetten }.
   Plekken: 't0'..'t9', 'f0'..'f7', 'open'. Zet = { van, n, naar } of { trek: true }. */
(function (root) {
  'use strict';
  const K = typeof module === 'object' && module.exports ? require('../kaartregels.js') : root.W2Kaart;
  const { kleur, waarde, top, kloon } = K;
  const regel = s => (s.v === 2 ? K.zelfdeKleur : K.omEnOm), nr = id => +id.slice(1);
  function nieuw(seed, v) {
    const d = K.schud(seed, 104);
    return { v: v === 2 ? 2 : 1, tab: Array.from({ length: 10 }, () => d.splice(-4)), fund: Array.from({ length: 8 }, () => []), stapel: d, open: [], keer: v === 2 ? 0 : 2, zetten: 0 };
  }
  const op = (s, id) => (id === 'open' ? s.open : id[0] === 't' ? s.tab[nr(id)] : s.fund[nr(id)]);
  /** Rustig: elk aansluitend stapeltje. Klassiek: een voor een, dus zoveel als er met de lege rijen lukt. */
  const samen = (s, naar) => (s.v === 2 ? 2 ** s.tab.filter((T, t) => !T.length && 't' + t !== naar).length : 13);
  const los = (s, id) => (id === 'open' ? Math.min(1, s.open.length) : id[0] === 't' ? K.reeks(s.tab[nr(id)], regel(s)) : 0);
  function geldig(s, z) {
    if (z.trek) return s.stapel.length > 0 || (s.keer > 0 && s.open.length > 0);
    if (z.van === z.naar || z.naar === 'open' || !(z.n >= 1) || z.n > los(s, z.van)) return false;
    const A = op(s, z.van), k = A[A.length - z.n], B = op(s, z.naar);
    if (z.naar[0] === 'f') return z.n === 1 && nr(z.naar) % 4 === kleur(k) && waarde(k) === B.length + 1;
    return z.n <= samen(s, z.naar) && (!B.length || regel(s)(top(B), k));
  }
  function schuif(s, z) { op(s, z.naar).push(...op(s, z.van).splice(-z.n)); }
  function doe(s, z) {
    if (!geldig(s, z)) return false;
    s.zetten++;
    if (!z.trek) schuif(s, z);
    else if (s.stapel.length) s.open.push(s.stapel.pop());
    else { s.stapel = s.open.reverse(); s.open = []; s.keer--; s.open.push(s.stapel.pop()); }
    return true;
  }
  const plekken = s => s.tab.map((_, t) => 't' + t);
  function zetten(s) {
    const uit = [], T = plekken(s), F = s.fund.map((_, f) => 'f' + f);
    for (const van of T.concat('open')) for (let n = los(s, van); n >= 1; n--) for (const naar of n === 1 ? F.concat(T) : T) { const z = { van, n, naar }; if (geldig(s, z)) uit.push(z); }
    if (geldig(s, { trek: true })) uit.push({ trek: true });
    return uit;
  }
  /** Hoe nuttig is een zet? 0 of lager = schiet niet op. */
  function gewicht(s, z) {
    if (z.trek) return 1;
    if (z.naar[0] === 'f') return 100 - waarde(top(op(s, z.van)));
    const A = op(s, z.van), B = op(s, z.naar), over = A.length - z.n;
    if (z.van === 'open') return B.length ? 30 : 1.5;   // op een lege rij leggen is beter dan doordraaien
    const gesplitst = z.n < los(s, z.van);
    if (!B.length) return over && !gesplitst ? 0.5 : -1;
    if (gesplitst) return -1;
    return over ? 40 - over : 60;
  }
  const beste = l => l.sort((a, b) => b[0] - a[0])[0];
  /** Een zet waar je iets aan hebt; null = alleen nog heen en weer schuiven. */
  function hint(s) {
    const x = beste(zetten(s).map(z => [gewicht(s, z), z]).filter(a => a[0] > 0));
    return x ? x[1] : null;
  }
  /** Tik op de n-de kaart van onderen: basis, een rij waar hij past, en anders een lege rij. */
  function tikZet(s, van, n) {
    const r = los(s, van), wens = Math.min(n, r), l = zetten(s).filter(z => z.van === van);
    const punten = z => (z.naar[0] === 'f' ? 1000 : op(s, z.naar).length ? 500 + K.reeks(op(s, z.naar), regel(s)) : op(s, van).length === z.n && van !== 'open' ? -1 : 100);
    for (let m = wens; m >= 1; m--) { const x = beste(l.filter(z => z.n === m).map(z => [punten(z), z])); if (x && x[0] >= (m === wens ? 0 : 500)) return x[1]; }
    return null;
  }
  /** De volgende kaart die naar de basis kan (om af te ronden als de rest vanzelf gaat). */
  function vanzelf(s, alles) {
    return alles ? zetten(s).find(z => z.naar && z.naar[0] === 'f') || null : null;
  }
  const gewonnen = s => s.fund.every(F => F.length === 13);
  const vast = s => !gewonnen(s) && !zetten(s).length;
  const api = { nieuw, kloon, op, los, samen, geldig, doe, schuif, vanzelf, zetten, gewicht, hint, tikZet, gewonnen, vast };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Rovers = api;
})(typeof window !== 'undefined' ? window : globalThis);
