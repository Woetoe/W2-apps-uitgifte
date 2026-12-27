/* W2 Apps — wat alle kaartspellen op de kaarttafel (kaarttafel.js) samen gebruiken: de kaarten en het schudden.
   Kaart = getal 0..51 (kleur = floor(k/13): 0 ♠, 1 ♥, 2 ♦, 3 ♣; waarde = k%13 + 1). Een tweede spel kaarten telt door: 52..103.
   Zo heeft elke kaart op tafel een eigen nummer, ook als er twee dezelfde zijn. */
(function (root) {
  'use strict';
  const kleur = k => Math.floor(k % 52 / 13), waarde = k => k % 13 + 1, rood = k => kleur(k) === 1 || kleur(k) === 2, top = a => a[a.length - 1];
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** Een geschud stapeltje van n kaarten; dezelfde seed geeft altijd dezelfde volgorde. */
  function schud(seed, n) {
    const r = rng(seed), d = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }
  /** Aflopend en om en om rood en zwart: mag op direct onder onder liggen? */
  const omEnOm = (onder, op) => rood(onder) !== rood(op) && waarde(onder) === waarde(op) + 1;
  const zelfdeKleur = (onder, op) => kleur(onder) === kleur(op) && waarde(onder) === waarde(op) + 1;
  /** Hoeveel kaarten onderaan de rij netjes op elkaar aansluiten. */
  function reeks(T, past) {
    let n = T.length ? 1 : 0;
    while (n && n < T.length && past(T[T.length - n - 1], T[T.length - n])) n++;
    return n;
  }
  const kloon = s => JSON.parse(JSON.stringify(s));
  const api = { kleur, waarde, rood, top, rng, schud, omEnOm, zelfdeKleur, reeks, kloon };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.W2Kaart = api;
})(typeof window !== 'undefined' ? window : globalThis);
