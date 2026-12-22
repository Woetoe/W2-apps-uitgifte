/* Patience (Klondike) — spelregels (geen scherm).
   Kaart = getal 0..51: kleur = floor(k/13) (0 ♠, 1 ♥, 2 ♦, 3 ♣), waarde = k%13 + 1 (1 = aas, 13 = heer).
   Stand: { stapel: [k], open: [k] (aflegstapel), fund: [[k] x4], tab: [{ k, op }] x7, trek: 1|3, zetten, punten }.
   Zet = { van: 'open'|'t0'..'t6'|'f0'..'f3', n (aantal kaarten, bij tableau), naar: 't0'..|'f0'.. }.
   In node: module.exports = { nieuw, zetten, doe, trek, gewonnen, autoKlaar, besteZet, kleur, waarde, rood, rng }. */
(function (root) {
  'use strict';
  const kleur = k => Math.floor(k / 13), waarde = k => k % 13 + 1, rood = k => kleur(k) === 1 || kleur(k) === 2;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function nieuw(seed, trekN) {
    const r = rng(seed || 1), d = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    const tab = [];
    for (let p = 0; p < 7; p++) { const s = []; for (let i = 0; i <= p; i++) s.push({ k: d.pop(), op: i === p }); tab.push(s); }
    return { stapel: d, open: [], fund: [[], [], [], []], tab, trek: trekN === 3 ? 3 : 1, zetten: 0, rondes: 0 };
  }
  const kloon = s => JSON.parse(JSON.stringify(s));
  const top = a => a[a.length - 1];
  function magOpFund(s, k, f) {
    const F = s.fund[f];
    if (!F.length) return waarde(k) === 1;
    return kleur(top(F)) === kleur(k) && waarde(top(F)) + 1 === waarde(k);
  }
  function magOpTab(s, k, t) {
    const T = s.tab[t];
    if (!T.length) return waarde(k) === 13;
    const b = top(T);
    return b.op && rood(b.k) !== rood(k) && waarde(b.k) === waarde(k) + 1;
  }
  /** Kaarten die vanaf 'van' meegaan (n = aantal, voor tableau). */
  function bron(s, van, n) {
    if (van === 'open') return s.open.length ? [top(s.open)] : [];
    if (van[0] === 'f') { const F = s.fund[+van[1]]; return F.length ? [top(F)] : []; }
    const T = s.tab[+van[1]];
    if (!n || n > T.length) return [];
    const deel = T.slice(T.length - n);
    if (!deel.every(c => c.op)) return [];
    if (!aflopend(deel)) return [];
    return deel.map(c => c.k);
  }
  /** Om en om rood en zwart, en elke kaart één lager dan die erboven. */
  function aflopend(deel) {
    for (let i = 1; i < deel.length; i++) if (rood(deel[i].k) === rood(deel[i - 1].k) || waarde(deel[i].k) + 1 !== waarde(deel[i - 1].k)) return false;
    return true;
  }
  function geldig(s, z) {
    const ks = bron(s, z.van, z.n || 1);
    if (!ks.length || z.van === z.naar) return false;
    if (z.naar[0] === 'f') return ks.length === 1 && magOpFund(s, ks[0], +z.naar[1]);
    if (z.van[0] === 'f' && z.naar[0] === 't') return magOpTab(s, ks[0], +z.naar[1]);
    return magOpTab(s, ks[0], +z.naar[1]);
  }
  function doe(s, z) {
    if (!geldig(s, z)) return false;
    const n = z.n || 1;
    let ks;
    if (z.van === 'open') ks = [s.open.pop()];
    else if (z.van[0] === 'f') ks = [s.fund[+z.van[1]].pop()];
    else { const T = s.tab[+z.van[1]]; ks = T.splice(T.length - n, n).map(c => c.k); if (T.length && !top(T).op) top(T).op = true; }
    if (z.naar[0] === 'f') s.fund[+z.naar[1]].push(ks[0]);
    else s.tab[+z.naar[1]].push(...ks.map(k => ({ k, op: true })));
    s.zetten++;
    return true;
  }
  /** Van de stapel trekken (1 of 3), of de aflegstapel terugdraaien als de stapel leeg is. */
  function trek(s) {
    if (s.stapel.length) { for (let i = 0; i < s.trek && s.stapel.length; i++) s.open.push(s.stapel.pop()); s.zetten++; return true; }
    if (!s.open.length) return false;
    s.stapel = s.open.reverse(); s.open = []; s.rondes++; s.zetten++;
    return true;
  }
  /** Alle geldige zetten (zonder trekken). */
  function zetten(s) {
    const uit = [], doelen = ['f0', 'f1', 'f2', 'f3', 't0', 't1', 't2', 't3', 't4', 't5', 't6'];
    const probeer = (van, n) => { for (const naar of doelen) { const z = { van, n, naar }; if (geldig(s, z)) uit.push(z); } };
    probeer('open', 1);
    for (let t = 0; t < 7; t++) for (let n = 1; n <= s.tab[t].length; n++) if (s.tab[t][s.tab[t].length - n].op) probeer('t' + t, n);
    for (let f = 0; f < 4; f++) probeer('f' + f, 1);
    return uit;
  }
  /** Wat een tik op een kaart doet: liefst naar de basis, anders naar een plek in het tableau die iets oplevert. */
  /** Eén kaart naar een eindstapel, als het kan. */
  function naarStapel(s, van) {
    for (let f = 0; f < 4; f++) { const z = { van, n: 1, naar: 'f' + f }; if (geldig(s, z)) return z; }
    return null;
  }
  /** Hoe goed is het om n kaarten van 'van' naar tafelrij t te leggen? */
  function zetGewicht(s, van, n, t) {
    let w = s.tab[t].length ? 10 : 1;   // liever op een kaart dan een lege plek vullen
    if (van[0] !== 't') return w;
    const T = s.tab[+van[1]];
    if (T.length > n && !T[T.length - n - 1].op) w += 20;
    if (T.length === n && waarde(T[0].k) === 13) w -= 50;
    return w;
  }
  function besteZet(s, van, n) {
    n = n || 1;
    if (n === 1 && van[0] !== 'f') { const z = naarStapel(s, van); if (z) return z; }
    const opties = [];
    for (let t = 0; t < 7; t++) {
      const z = { van, n, naar: 't' + t };
      if (!geldig(s, z)) continue;
      opties.push([zetGewicht(s, van, n, t), z]);
    }
    opties.sort((a, b) => b[0] - a[0]);
    return opties.length && opties[0][0] > -40 ? opties[0][1] : null;
  }
  const gewonnen = s => s.fund.every(F => F.length === 13);
  /** Alles open en de stapel leeg: dan kan de rest vanzelf naar de basis. */
  const autoKlaar = s => !s.stapel.length && !s.open.length && s.tab.every(T => T.every(c => c.op));
  /** Eén kaart vanzelf naar de basis (voor afronden). */
  function eenNaarBasis(s) {
    for (const van of ['open', 't0', 't1', 't2', 't3', 't4', 't5', 't6']) for (let f = 0; f < 4; f++) { const z = { van, n: 1, naar: 'f' + f }; if (geldig(s, z)) { doe(s, z); return true; } }
    return false;
  }
  const api = { nieuw, zetten, doe, trek, gewonnen, autoKlaar, besteZet, eenNaarBasis, geldig, kleur, waarde, rood, rng, kloon };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Patience = api;
})(typeof window !== 'undefined' ? window : globalThis);
