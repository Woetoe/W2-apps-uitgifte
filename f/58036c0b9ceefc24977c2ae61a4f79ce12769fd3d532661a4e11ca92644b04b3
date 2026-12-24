/* W2 Apps — Kroonrijk: je leger in tweeën (tests/kroonrijk-groepen.test.js). Alleen kiezen, het spel zelf merkt er niets van.
   Je drukt op Helft 1 en stuurt die weg, daarna op Helft 2: precies de anderen. De verdeling blijft staan tot je weer Alles kiest. */
(function (root) {
  'use strict';
  /** Verdeel in twee gelijke helften: van elke soort de helft, wie links staat bij 1 en wie rechts staat bij 2. plek(u) = hoe ver naar rechts. */
  function verdeel(l, plek) {
    const soorten = {}, a = [], b = []; l.forEach(u => { (soorten[u.t] = soorten[u.t] || []).push(u); });
    for (const t of Object.keys(soorten).sort()) {
      const s = soorten[t].map(u => [plek(u), u]).sort((x, y) => x[0] - y[0] || x[1].id - y[1].id).map(x => x[1]);
      const n = s.length / 2, k = a.length > b.length ? Math.floor(n) : Math.ceil(n);   // een oneven soort: de kleinste helft krijgt er een bij
      a.push(...s.slice(0, k)); b.push(...s.slice(k));
    }
    return [a.map(u => u.id), b.map(u => u.id)];
  }
  /** Wie er niet meer is valt af; is het hele leger verdeeld, dan komt een nieuwe soldaat bij de kleinste helft. null = niets over om te verdelen. */
  function bij(deel, leger) {
    if (!deel) return null;
    const er = new Set(leger.map(u => u.id)), h = deel.h.map(d => d.filter(i => er.has(i)));
    if (deel.heel) { const al = new Set([...h[0], ...h[1]]); leger.forEach(u => { if (!al.has(u.id)) h[h[0].length <= h[1].length ? 0 : 1].push(u.id); }); }
    return h[0].length + h[1].length ? { heel: deel.heel, h } : null;
  }
  const zelfde = (kies, l) => l.length > 0 && kies.size === l.length && l.every(i => kies.has(i));
  /** Druk op helft i (0 of 1). Heb je net zelf een groep gekozen, dan gaat die in tweeën; anders het hele leger. Geeft {deel, ids}. */
  function helft(deel, leger, kies, i, plek) {
    let d = bij(deel, leger); const mijn = leger.filter(u => kies.has(u.id));
    const eigen = mijn.length > 1 && mijn.length < leger.length && !(d && (zelfde(kies, d.h[0]) || zelfde(kies, d.h[1])));
    if (eigen) d = { heel: false, h: verdeel(mijn, plek) };
    else if (!d || mijn.length === leger.length && leger.length > 1) d = { heel: true, h: verdeel(leger, plek) };
    return { deel: d, ids: d.h[i] };
  }
  const API = { verdeel, bij, helft, zelfde };
  root.KGroepen = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
