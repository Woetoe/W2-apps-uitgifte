/* W2 Apps — Wist je dat? Welk weetje hoort bij welke dag. Laden na weetjes.js.
   Week 1 = maandag 30 november 2026 t/m zondag 6 december; elke week een thema, maandag t/m zondag één weetje per dag. */
(function (root) {
  'use strict';
  const D = root.WJD_DATA || (typeof require !== 'undefined' ? require('./weetjes.js') : null);
  const pad = n => String(n).padStart(2, '0');
  const datumVan = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const vandaag = () => datumVan(new Date());
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const plusDagen = (s, n) => { const t = new Date((dagGetal(s) + n) * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const T = D.THEMAS;

  /** Week (1, 2, …) en dag in de week (0 = maandag) van een datum. Vóór de start: week 1. */
  function plek(datum) {
    const n = Math.max(0, dagGetal(datum) - dagGetal(D.START));
    return { week: Math.floor(n / 7) + 1, dag: n % 7 };
  }
  const themaVan = week => T[(((week - 1) % T.length) + T.length) % T.length];
  const idVan = (thema, i) => thema.id + '-' + i;
  function weetjeVan(datum) {
    const p = plek(datum), th = themaVan(p.week);
    return Object.assign({ id: idVan(th, p.dag), datum, week: p.week, dag: p.dag, thema: th }, th.weetjes[p.dag]);
  }
  /** De datums van de week van deze datum (maandag t/m zondag). */
  function weekDatums(datum) { const p = plek(datum), ma = plusDagen(D.START, (p.week - 1) * 7); return DAGEN.map((_, i) => plusDagen(ma, i)); }
  /** Alle weken tot en met vandaag, nieuwste eerst: [{week, thema, datums}] */
  function archief(nu) {
    const p = plek(nu || vandaag()), uit = [];
    for (let w = p.week; w >= 1; w--) { const ma = plusDagen(D.START, (w - 1) * 7); uit.push({ week: w, thema: themaVan(w), maandag: ma }); }
    return uit;
  }
  /** Alle weetjes (voor de feestmodus en bewaarde weetjes). */
  function alle() { return T.flatMap(th => th.weetjes.map((w, i) => Object.assign({ id: idVan(th, i), thema: th, dag: i }, w))); }
  const zoek = id => alle().find(w => w.id === id) || null;
  function mooi(s, metDag) {
    const [y, m, d] = s.split('-').map(Number);
    const wd = DAGEN[(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7];
    return (metDag ? wd + ' ' : '') + d + ' ' + MAANDEN[m - 1];
  }
  function deelTekst(w) { return '💡 Wist je dat? ' + w.thema.emoji + ' ' + w.thema.naam + '\n\n' + w.t + ' (' + w.j + ')\n' + w.w + '\n\nVertel het zo: “' + w.v + '”\n\nUit W2 Apps'; }

  const api = { DAGEN, vandaag, plusDagen, dagGetal, plek, themaVan, weetjeVan, weekDatums, archief, alle, zoek, mooi, deelTekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WJD = api;
})(typeof window !== 'undefined' ? window : globalThis);
