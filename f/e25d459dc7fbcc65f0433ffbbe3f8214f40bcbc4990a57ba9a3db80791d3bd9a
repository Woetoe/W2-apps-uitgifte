/* W2 Apps — Teken & Raad: regels zonder scherm (raden nakijken, punten, hints, woorden kiezen).
   Klassiek met snelheid: één speler tekent, de anderen raden op hun eigen telefoon. Hoe sneller je het raadt, hoe
   meer punten; de tekenaar krijgt punten voor iedereen die het raadt. Laden na woorden.js. */
(function (root) {
  'use strict';
  const W = root.TR_WOORDEN || (typeof require !== 'undefined' ? require('./woorden.js') : null);

  /** Voor het vergelijken: kleine letters, zonder accenten, zonder lidwoord vooraan, alleen letters en cijfers. */
  function schoon(s) {
    let t = String(s || '').toLowerCase().replace(/ĳ/g, 'ij').normalize('NFD').replace(/[̀-ͯ]/g, '');
    t = t.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/^(de|het|een|the|a|an) /, '');
    return t.replace(/ /g, '');
  }
  function afstand(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let v = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const w = [i];
      for (let j = 1; j <= n; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      v = w;
    }
    return v[n];
  }
  /** 'goed', 'bijna' (één of twee letters fout) of 'mis'. Meervoud of verkleinwoord telt als goed. */
  const VERVOEGD = ['s', 'en', 'n', 'je', 'tje', 'jes', 'tjes'];
  function nakijken(gok, woord) {
    const g = schoon(gok), w = schoon(woord);
    if (!g) return 'mis';
    if (g === w) return 'goed';
    if (w.length >= 4 && VERVOEGD.some(x => g === w + x)) return 'goed';
    const d = afstand(g, w);
    if (w.length >= 5 && d <= 1) return 'bijna';
    if (w.length >= 9 && d <= 2) return 'bijna';
    return 'mis';
  }
  /** Punten voor wie het raadt: 50 tot 150, afhankelijk van hoeveel tijd er nog over is (0..1); eerste raadt +20. */
  function puntenRader(rest, eerste) { return Math.round((50 + 100 * Math.max(0, Math.min(1, rest))) / 5) * 5 + (eerste ? 20 : 0); }
  /** Punten voor de tekenaar: 30 per rader, plus 30 als iedereen het raadde. */
  function puntenTekenaar(n, iedereen) { return n * 30 + (iedereen && n > 0 ? 30 : 0); }

  // ------------------------------------------------------------------ hints
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** Volgorde waarin letters als hint verschijnen (alleen letters, geen spaties). */
  function hintVolgorde(woord, seed) {
    const idx = [...woord].map((c, i) => /[a-zA-Z0-9À-ÿ]/.test(c) ? i : -1).filter(i => i >= 0);
    const r = rng(seed || 1);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }
  /** Hoeveel hints er mogen zijn bij deze tijd (0..1 verstreken): na de helft één, na driekwart nog één, maar nooit
      meer dan een derde van de letters. */
  function aantalHints(verstreken, woord) {
    const n = [...woord].filter(c => /[a-zA-Z0-9À-ÿ]/.test(c)).length;
    const max = Math.max(0, Math.floor(n / 3));
    const want = verstreken >= 0.75 ? 2 : verstreken >= 0.5 ? 1 : 0;
    return Math.min(max, want);
  }
  /** Het woord als streepjes, met de hints ingevuld: [{c: letter of '', spatie}] */
  function masker(woord, open) {
    const set = new Set(open || []);
    return [...woord].map((c, i) => /[a-zA-Z0-9À-ÿ]/.test(c) ? { c: set.has(i) ? c : '' } : { c, vast: true });
  }

  // ------------------------------------------------------------------ woorden
  /** Woordenpot volgens de instellingen. bron: {niveau: 'makkelijk'|'normaal'|'moeilijk'|'gemengd'|'' (uit),
      legtuit: [categorie-ids], eigen: true/false}, eigen: lijst eigen woorden. */
  function pot(bron, eigen) {
    let uit = [];
    const nv = bron.niveau;
    if (nv === 'gemengd') uit = uit.concat(W.TEKEN.makkelijk.split('|'), W.TEKEN.normaal.split('|'), W.TEKEN.moeilijk.split('|'));
    else if (nv && W.TEKEN[nv]) uit = uit.concat(W.TEKEN[nv].split('|'));
    (bron.legtuit || []).forEach(id => { if (W.LEGTUIT[id]) uit = uit.concat(W.LEGTUIT[id].split('|')); });
    if (bron.eigen && eigen) uit = uit.concat(eigen);
    return [...new Set(uit.map(w => String(w).trim()).filter(w => w && w.length <= 40))];
  }
  /** Drie woorden om uit te kiezen, liefst nog niet gebruikt. */
  function kies3(lijst, gebruikt, rnd) {
    rnd = rnd || Math.random;
    const g = new Set(gebruikt || []);
    let vrij = lijst.filter(w => !g.has(w));
    if (vrij.length < 3) vrij = lijst.slice();
    const uit = [];
    while (uit.length < 3 && vrij.length) uit.push(vrij.splice(Math.floor(rnd() * vrij.length), 1)[0]);
    return uit;
  }

  /** Uitslag voor speler ik aan het eind (kasteelpunten): 'w' alleen de meeste punten, 'g' gedeeld de meeste, anders 'v'. */
  function uitslag(punten, ik) {
    if (!Array.isArray(punten) || !(ik >= 0 && ik < punten.length)) return null;
    const top = Math.max(...punten), mijn = punten[ik];
    if (mijn < top) return 'v';
    return punten.filter(p => p === top).length > 1 ? 'g' : 'w';
  }

  const api = { schoon, afstand, nakijken, puntenRader, puntenTekenaar, hintVolgorde, aantalHints, masker, pot, kies3, uitslag };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TEKEN = api;
})(typeof window !== 'undefined' ? window : globalThis);
