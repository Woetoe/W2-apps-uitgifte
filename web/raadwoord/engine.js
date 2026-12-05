/* W2 Apps — Raad het woord: één ongewoon woord per dag, als een scheurkalender. Laden na woorden.js.
   Elke dag een ander soort vraag, om en om:
   - betekenis: kies de juiste betekenis uit vier;
   - bestaat: bestaat dit woord in het Nederlands? (soms is het verzonnen, dan leer je het echte woord dat erop lijkt);
   - letters: je krijgt de betekenis en zet de letters van het woord in de goede volgorde (3 pogingen).
   Blaadje #1 = 5 december 2026; iedereen krijgt op dezelfde dag hetzelfde woord. */
(function (root) {
  'use strict';
  const R = root.RW_WOORDEN || (typeof require !== 'undefined' ? require('./woorden.js') : null);
  const START = '2026-12-05', SOORTEN = ['betekenis', 'bestaat', 'letters'], POGINGEN = 3;
  const pad = n => String(n).padStart(2, '0');
  const datumVan = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const vandaag = () => datumVan(new Date());
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const plusDagen = (s, n) => { const t = new Date((dagGetal(s) + n) * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const nummer = s => dagGetal(s) - dagGetal(START) + 1;
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function kalender(s) { const [y, m, d] = s.split('-').map(Number); return { dag: d, maand: MAANDEN[m - 1], jaar: y, weekdag: DAGEN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] }; }

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function schud(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /** Voor de letters: kleine letters zonder accenten (maliënkolder → malienkolder). */
  const kaal = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');

  const W = R.WOORDEN.map(x => ({ woord: x[0], betekenis: x[1], zin: x[2], fout: [x[3], x[4], x[5]], nep: x[6] || '' }));

  /** Het blaadje van een datum. */
  function blad(datum) {
    const nr = nummer(datum), n = W.length;
    const w = W[(((nr - 1) % n) + n) % n];
    const soort = SOORTEN[(((nr - 1) % 3) + 3) % 3];
    const r = rng(hash('rw' + datum));
    const b = { nr, datum, soort, w, kalender: kalender(datum) };
    if (soort === 'betekenis') b.opties = schud([w.betekenis].concat(w.fout), r);
    if (soort === 'bestaat') { b.toonNep = !!w.nep && r() < 0.5; b.getoond = b.toonNep ? w.nep : w.woord; }
    if (soort === 'letters') {
      const l = kaal(w.woord).split('');
      let s = schud(l, r), k = 0;
      while (s.join('') === l.join('') && k++ < 20) s = schud(l, r);
      b.letters = s;
    }
    return b;
  }
  /** Antwoord nakijken. betekenis: gekozen tekst; bestaat: true/false; letters: het gelegde woord. */
  function goed(b, antwoord) {
    if (b.soort === 'betekenis') return antwoord === b.w.betekenis;
    if (b.soort === 'bestaat') return antwoord === !b.toonNep;
    return kaal(antwoord) === kaal(b.w.woord);
  }
  /** dagen: {datum: {klaar, goed, soort, woord}} → reeks goede dagen op rij, aantal goed, geleerde woorden. */
  function statistiek(dagen, nu) {
    const klaar = Object.keys(dagen || {}).filter(d => dagen[d] && dagen[d].klaar).sort();
    const goedSet = new Set(klaar.filter(d => dagen[d].goed));
    let reeks = 0, d = nu || vandaag();
    if (!(dagen[d] && dagen[d].klaar)) d = plusDagen(d, -1);
    while (goedSet.has(d)) { reeks++; d = plusDagen(d, -1); }
    return { gespeeld: klaar.length, goed: goedSet.size, reeks };
  }
  const VRAAG = { betekenis: 'Wat betekent dit woord?', bestaat: 'Bestaat dit woord in het Nederlands?', letters: 'Zet de letters in de goede volgorde' };
  const SOORTNAAM = { betekenis: 'Betekenis raden', bestaat: 'Bestaat het?', letters: 'Letters op volgorde' };
  function deelTekst(b, r) {
    // zonder het antwoord, zodat je het niet verklapt
    return '📅 Raad het woord #' + b.nr + ' · ' + SOORTNAAM[b.soort] + '\n' + (r.goed ? '✅ Goed' + (r.pogingen > 1 ? ' (poging ' + r.pogingen + ')' : '') : '❌ Fout, maar weer een woord geleerd') + '\nKun jij het ook? Gespeeld in W2 Apps';
  }

  const api = { START, SOORTEN, POGINGEN, VRAAG, SOORTNAAM, vandaag, plusDagen, nummer, kalender, blad, goed, statistiek, kaal, deelTekst, WOORDEN: W };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RAADW = api;
})(typeof window !== 'undefined' ? window : globalThis);
