/* Spider — spelregels (geen scherm). Twee spellen kaarten, tien rijen.
   Kaart = getal 0..51 zoals bij Patience: kleur = floor(k/13) (0 ♠, 1 ♥, 2 ♦, 3 ♣), waarde = k%13 + 1.
   Stand: { kleuren: 1|2|4, tab: [[{ k, op }] x10], stapel: [k], klaar: [kleur] (rijen van heer tot aas), zetten }.
   Zet = { van, n, naar } (rijnummers en aantal kaarten). */
(function (root) {
  'use strict';
  const KOL = 10, KLEUREN = { 1: [0, 0, 0, 0], 2: [0, 1, 0, 1], 4: [0, 1, 2, 3] };
  const kleur = k => Math.floor(k / 13), waarde = k => k % 13 + 1, rood = k => kleur(k) === 1 || kleur(k) === 2, top = a => a[a.length - 1];
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function nieuw(seed, kleuren) {
    const r = rng(seed || 1), kl = KLEUREN[kleuren] ? kleuren : 1, d = [];
    for (let s = 0; s < 8; s++) for (let w = 0; w < 13; w++) d.push(KLEUREN[kl][s % 4] * 13 + w);
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    const tab = Array.from({ length: KOL }, (_, t) => Array.from({ length: t < 4 ? 6 : 5 }, () => ({ k: d.pop(), op: false })));
    tab.forEach(T => { top(T).op = true; });
    return { kleuren: kl, tab, stapel: d, klaar: [], zetten: 0 };
  }
  const kloon = s => JSON.parse(JSON.stringify(s));
  const past = (onder, op) => kleur(onder) === kleur(op) && waarde(onder) === waarde(op) + 1;
  /** Hoeveel kaarten onderaan rij t samen verplaatst mogen worden (zelfde kleur, aflopend). */
  function reeks(T) {
    if (!T.length) return 0;
    let n = 1;
    while (n < T.length && T[T.length - n - 1].op && past(T[T.length - n - 1].k, T[T.length - n].k)) n++;
    return n;
  }
  function geldig(s, z) {
    const A = s.tab[z.van], B = s.tab[z.naar];
    if (!A || !B || z.van === z.naar || !(z.n >= 1) || z.n > reeks(A)) return false;
    return !B.length || waarde(top(B).k) === waarde(A[A.length - z.n].k) + 1;
  }
  /** Ligt er onderaan rij t een hele rij van heer tot aas? Dan is die klaar en gaat hij van tafel. */
  function ruimOp(s, t) {
    const T = s.tab[t];
    if (reeks(T) < 13) return false;
    s.klaar.push(kleur(top(T).k)); T.splice(T.length - 13, 13);
    if (T.length) top(T).op = true;
    return true;
  }
  function doe(s, z) {
    if (!geldig(s, z)) return false;
    const A = s.tab[z.van];
    s.tab[z.naar].push(...A.splice(A.length - z.n, z.n));
    if (A.length) top(A).op = true;
    s.zetten++; ruimOp(s, z.naar);
    return true;
  }
  const magDelen = s => s.stapel.length > 0 && s.tab.every(T => T.length > 0);
  /** Op elke rij een kaart erbij; kan alleen als er geen rij leeg is. */
  function deel(s) {
    if (!magDelen(s)) return false;
    for (let t = 0; t < KOL; t++) s.tab[t].push({ k: s.stapel.pop(), op: true });
    for (let t = 0; t < KOL; t++) ruimOp(s, t);
    s.zetten++;
    return true;
  }
  /** Hoe nuttig is een zet? Onder 0 = niets mee op te schieten. */
  function gewicht(s, z) {
    const A = s.tab[z.van], B = s.tab[z.naar], k = A[A.length - z.n], onder = A[A.length - z.n - 1];
    const wasVast = onder && onder.op && past(onder.k, k.k), wasGoed = onder && onder.op && waarde(onder.k) === waarde(k.k) + 1;
    if (!B.length) return !onder ? -100 : wasVast ? -60 : onder.op ? (wasGoed ? -20 : 3) : 12;
    let w = 10;
    // Een reeks splitsen heeft alleen zin als hij op de andere rij langer wordt; anders schuif je heen en weer.
    if (wasVast && past(top(B).k, k.k)) return reeks(B) > reeks(A) - z.n ? 4 + reeks(B) - reeks(A) + z.n : -50;
    if (past(top(B).k, k.k)) w += 30 + reeks(B); else if (wasVast) return -50; else if (wasGoed) return -30;
    if (onder && !onder.op) w += 15;
    if (!onder) w += 8;
    return w;
  }
  function zetten(s) {
    const uit = [];
    for (let van = 0; van < KOL; van++) for (let n = reeks(s.tab[van]); n >= 1; n--) for (let naar = 0; naar < KOL; naar++) { const z = { van, n, naar }; if (geldig(s, z)) uit.push(z); }
    return uit;
  }
  /** Tik op een kaart: de beste plek voor de n kaarten vanaf daar; null = nergens nuttig. */
  function besteZet(s, van, n) {
    let best = null, bw = -1e9;
    for (let naar = 0; naar < KOL; naar++) { const z = { van, n, naar }; if (!geldig(s, z)) continue; const w = gewicht(s, z); if (w > bw) { bw = w; best = z; } }
    return bw > -40 ? best : null;
  }
  /** Tik op de n-de kaart van onderen: wat bedoelt de speler? Eerst precies dat stapeltje, anders het langste deel van de
      rij dat wel ergens past. Tik je op een kaart die vastligt, dan telt alles wat eronder los is. */
  function tikZet(s, van, n) {
    const r = reeks(s.tab[van]), wens = Math.min(n, r), z = besteZet(s, van, wens);
    if (z) return z;
    const l = [];
    for (let m = r; m >= 1; m--) { const x = m !== wens && besteZet(s, van, m); if (x && gewicht(s, x) > 0) l.push(x); }
    return l.sort((a, b) => gewicht(s, b) - gewicht(s, a))[0] || null;
  }
  /** Een zet waar je iets aan hebt, 'deel', of null (vast). */
  function hint(s) {
    const l = zetten(s).map(z => [gewicht(s, z), z]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
    if (l.length) return l[0][1];
    if (magDelen(s)) return 'deel';
    // Een lege rij houdt het delen tegen: leg er iets neer (de langste reeks die niet uit elkaar gaat) en deel daarna.
    const vul = s.stapel.length ? zetten(s).filter(z => !s.tab[z.naar].length && s.tab[z.van].length > z.n).sort((x, y) => gewicht(s, y) - gewicht(s, x) || y.n - x.n) : [];
    return vul[0] || null;
  }
  const gewonnen = s => s.klaar.length === 8;
  const api = { KOL, nieuw, kloon, reeks, geldig, doe, deel, magDelen, zetten, besteZet, tikZet, hint, gewonnen, gewicht, kleur, waarde, rood };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Spider = api;
})(typeof window !== 'undefined' ? window : globalThis);
