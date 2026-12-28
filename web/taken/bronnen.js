/* W2 Apps — Taken uit andere onderdelen: wat je elders nog moet regelen, staat vanzelf op je Takenlijst.

   Niets wordt gekopieerd: de lijst wordt elke keer opnieuw gemaakt uit de onderdelen zelf. Verandert het daar, dan klopt het hier.
   Alleen deze kant op: er gaat niets van Taken (Persoonlijk) naar Samen. Eén uitzondering, en die doe je zelf: een to-do uit
   Samen hier afvinken is hem in Samen afvinken.

   lijst(g, vandaag) → [{ id, bron, emoji, titel, uiterlijk, uitleg, open (adres), wat: 'samen'|'judo'|'weg', ref }]
   g = { samen: {items, lijsten, ik}, bonnen, abos, judo, reizen, planten (aantal), weg: {id: dag} }
   Laden na bonnen/bonnen.js en abonnementen/abo.js. In Node (tests) via require. */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const B = node ? require('../bonnen/bonnen.js') : root.Bonnen, A = node ? require('../abonnementen/abo.js') : root.Abo;
  const RUIL = 14, GARANTIE = 30, OPZEGGEN = 45, EXAMEN = 120, REIS = 14;   // zoveel dagen van tevoren op je lijst
  const ms = s => Date.parse(s + 'T00:00:00Z'), over = (d, vandaag) => Math.round((ms(d) - ms(vandaag)) / 864e5);
  const binnen = (d, n, vandaag) => !!d && over(d, vandaag) >= 0 && over(d, vandaag) <= n;
  const nl = d => new Date(ms(d)).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'UTC' });

  /** To-do's uit Samen met jouw naam erbij (niet "samen" of van de ander). */
  function samen(g) {
    const s = g.samen || {}, l = s.lijsten || {};
    return Object.entries(s.items || {}).filter(([, i]) => i && !i.ok && s.ik && i.wie === s.ik && (l[i.lijst] || {}).soort === 'todo').map(([id, i]) => ({
      id: 'samen:' + id, ref: id, wat: 'samen', bron: l[i.lijst].naam || 'Samen', emoji: '👥', titel: i.tekst, uiterlijk: i.datum || '', gemaakt: i.gemaakt || 0,
      uitleg: [i.notitie, 'Afvinken telt ook in Samen.'].filter(Boolean).join('\n'), open: '../samen/index.html#l=' + i.lijst
    }));
  }
  function bonnen(g, vandaag) {
    return Object.values(g.bonnen || {}).map(B.bon).filter(Boolean).flatMap(b => {
      const r = B.ruilTot(b), t = B.garantieTot(b), vast = { wat: 'weg', bron: 'Bonnetjes', emoji: '🧾', open: '../bonnen/index.html' };
      return [
        binnen(r, RUIL, vandaag) && Object.assign({ id: ['ruil', b.id, r].join(':'), titel: `${b.naam}: houden of ruilen?`, uiterlijk: r, uitleg: `Ruilen kan tot en met ${nl(r)}${b.winkel ? ' bij ' + b.winkel : ''}.` }, vast),
        binnen(t, GARANTIE, vandaag) && Object.assign({ id: ['garantie', b.id, t].join(':'), titel: `${b.naam}: doet alles het nog?`, uiterlijk: t, uitleg: `De garantie loopt af op ${nl(t)}${b.winkel ? '. Gekocht bij ' + b.winkel : ''}.` }, vast)
      ].filter(Boolean);
    });
  }
  function abos(g, vandaag) {
    return ((g.abos || {}).l || []).map(A.abo).filter(Boolean).map(a => ({ a, d: A.opzegVoor(a, vandaag) })).filter(x => binnen(x.d, OPZEGGEN, vandaag)).map(({ a, d }) => ({
      id: ['abo', a.id, d].join(':'), wat: 'weg', bron: 'Abonnementen', emoji: '✂️', titel: `${a.naam}: opzeggen of laten lopen?`, uiterlijk: d,
      uitleg: [`Opzeggen kan tot en met ${nl(d)}. Het contract loopt tot ${nl(a.tot)}.`, a.notitie].filter(Boolean).join('\n'), open: '../abonnementen/index.html'
    }));
  }
  /** Wat er bij "Geregeld" nog niet af is, zodra je examen in zicht komt. */
  function judo(g, vandaag) {
    const j = g.judo || {};
    if (!binnen(j.examen, EXAMEN, vandaag)) return [];
    return (j.regel || []).map(x => ({ id: 'judo:' + x.k, ref: x.k, wat: 'judo', bron: 'Judo', emoji: '🥋', titel: `Judo-examen: ${x.n.charAt(0).toLowerCase() + x.n.slice(1)}`, uiterlijk: j.examen,
      uitleg: `Je examen ${j.naam || ''} is op ${nl(j.examen)}. Kijk op Mijn JBN hoe lang van tevoren je iets moet regelen.`, open: '../judo/index.html' }));
  }
  /** Ga je drie dagen of langer weg en heb je planten? Dan water geven voor je gaat. */
  function planten(g, vandaag) {
    if (!g.planten) return [];
    return (g.reizen || []).filter(r => r && binnen(r.van, REIS, vandaag) && r.tot && over(r.tot, r.van) >= 2).map(r => ({ id: ['plantreis', r.id, r.van].join(':'), wat: 'weg', bron: 'Planten', emoji: '🪴',
      titel: `Planten water geven voor ${r.naam}`, uiterlijk: r.van, uitleg: 'In Planten zie je wie er water nodig heeft voor je weggaat, en wie het niet redt zonder oppas.', open: '../planten/index.html' }));
  }
  function lijst(g, vandaag) {
    const weg = g.weg || {};
    return [samen, bonnen, abos, judo, planten].flatMap(f => f(g, vandaag)).filter(x => !weg[x.id]);
  }
  /** Alles bij elkaar uit de opslag van deze telefoon. */
  function gegevens(D, S) {
    return {
      samen: S && S.cfg && S.data ? { items: S.data.items, lijsten: S.data.lijsten, ik: S.cfg.me.id } : null, bonnen: D.get('bonnen', null), abos: D.get('abonnementen', null), judo: D.get('dash-judo', null),
      reizen: D.get('dash-reizen', []) || [], planten: ((D.get('planten', null) || {}).planten || []).length, weg: D.get('taken-bron', null)
    };
  }
  /** Voor het Overzicht: wat vandaag de laatste dag is. To-do's uit Samen hebben daar al een eigen kaart. */
  const vandaagLaatste = (D, vandaag) => lijst(gegevens(D, null), vandaag).filter(x => x.uiterlijk === vandaag);
  /** Afgevinkt ("weg"): onthouden, en na ruim een jaar opruimen. */
  function klaar(D, id, vandaag) {
    const w = Object.fromEntries(Object.entries(D.get('taken-bron', null) || {}).filter(([, d]) => over(d, vandaag) > -400));
    w[id] = vandaag; D.set('taken-bron', w);
  }
  const api = { lijst, gegevens, vandaagLaatste, klaar };
  if (node) module.exports = api; else root.W2TakenBron = api;
})(typeof window !== 'undefined' ? window : globalThis);
