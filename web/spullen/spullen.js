/* W2 Apps — Spullen: de cadeauvoorraad en gevonden spullen, gedeeld via Samen (soort "spullen").
   Gegevens (W2D 'spullen'): { items: [ding], weg: [regel] }
     ding  = { id, soort: 'cadeau' | 'gevonden', naam, aantal, foto, plek (waar het ligt), voor (voor wie het leuk is),
               waar (waar gevonden), van (van wie misschien), notitie, op (datum erin), geheim, t }
     regel = { id, soort, naam, n, aan, op, t }: wat er weg is, zodat niemand twee keer hetzelfde cadeau krijgt.
   geheim = alleen op deze telefoon: een verrassing voor iemand uit je groep gaat niet mee naar Samen. */
(function (root) {
  'use strict';
  const SOORTEN = { cadeau: { naam: 'Cadeaus', een: 'cadeau', emoji: '🎁' }, gevonden: { naam: 'Gevonden', een: 'gevonden ding', emoji: '🧤' } };
  const LANG = 90;   // na zoveel dagen vraagt de app of een gevonden ding nog bewaard moet worden
  const tekst = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
  const datum = s => (/^\d{4}-\d\d-\d\d$/.test(s || '') ? s : '');
  const getal = (n, max) => Math.max(1, Math.min(max, Math.round(+n) || 1));
  const N = s => tekst(s, 200).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function schoonDing(x) {
    if (!x || !x.id || !tekst(x.naam, 80)) return null;
    const soort = SOORTEN[x.soort] ? x.soort : 'cadeau';
    const uit = { id: tekst(x.id, 40), soort, naam: tekst(x.naam, 80), aantal: getal(x.aantal, 99), op: datum(x.op), t: +x.t || 0 };
    for (const [k, n] of [['foto', 40], ['plek', 60], ['voor', 80], ['waar', 80], ['van', 60], ['notitie', 300]]) { const v = tekst(x[k], n); if (v) uit[k] = v; }
    if (x.geheim && soort === 'cadeau') uit.geheim = true;
    return uit;
  }
  function schoonRegel(x) {
    if (!x || !x.id || !tekst(x.naam, 80)) return null;
    return { id: tekst(x.id, 40), soort: SOORTEN[x.soort] ? x.soort : 'cadeau', naam: tekst(x.naam, 80), n: getal(x.n, 99), aan: tekst(x.aan, 60), op: datum(x.op), t: +x.t || 0, ...(x.geheim ? { geheim: true } : {}) };
  }
  const leegData = o => ({ items: ((o && o.items) || []).map(schoonDing).filter(Boolean), weg: ((o && o.weg) || []).map(schoonRegel).filter(Boolean) });

  // ---------------------------------------------------------------- delen: "i:<id>" en "w:<id>", geheime dingen niet
  function naarStukjes(data) {
    const uit = {};
    data.items.filter(x => !x.geheim).forEach(x => { uit['i:' + x.id] = x; });
    data.weg.filter(x => !x.geheim).forEach(x => { uit['w:' + x.id] = x; });
    return uit;
  }
  /** Wat uit Samen komt, plus wat hier geheim is (dat staat nergens anders). Wat een ander als geheim stuurt, is hier gewoon zichtbaar. */
  function uitStukjes(map, hier) {
    const lees = (p, schoon) => Object.entries(map || {}).filter(([k, v]) => k.startsWith(p) && v && typeof v === 'object')
      .map(([k, v]) => schoon(Object.assign({}, v, { id: k.slice(2), geheim: false }))).filter(Boolean);
    return { items: lees('i:', schoonDing).concat(hier.items.filter(x => x.geheim)), weg: lees('w:', schoonRegel).concat(hier.weg.filter(x => x.geheim)) };
  }

  // ---------------------------------------------------------------- weggeven en teruggeven
  /** n stuks weg aan iemand. Is alles op, dan verdwijnt het ding uit de lijst; de regel in de geschiedenis blijft. Geeft {data, over}. */
  function weg(data, id, o) {
    const x = data.items.find(i => i.id === id);
    if (!x) return { data, over: 0 };
    const n = Math.min(getal(o.n, 99), x.aantal), over = x.aantal - n;
    const regel = schoonRegel({ id: o.id, soort: x.soort, naam: x.naam, n, aan: o.aan, op: o.op, t: o.t, geheim: x.geheim });
    const items = data.items.map(i => (i.id === id ? Object.assign({}, i, { aantal: over, t: o.t }) : i)).filter(i => i.id !== id || over > 0);
    return { data: { items, weg: data.weg.concat(regel) }, over };
  }
  /** Kreeg deze persoon dit al eens? Geeft de laatste keer, of null. */
  function alGehad(data, naam, aan) {
    if (!N(aan)) return null;
    return data.weg.filter(r => r.soort === 'cadeau' && N(r.naam) === N(naam) && N(r.aan) === N(aan)).sort((a, b) => (a.op < b.op ? 1 : -1))[0] || null;
  }
  const dagen = (van, tot) => Math.round((Date.parse(tot + 'T12:00:00Z') - Date.parse(van + 'T12:00:00Z')) / 864e5);
  /** Gevonden dingen die al lang liggen. */
  const ligtLang = (x, vandaag) => x.soort === 'gevonden' && !!x.op && dagen(x.op, vandaag) >= LANG;
  /** De lijst van één soort, nieuwste eerst; bij zoeken telt elk veld mee. */
  function lijst(data, soort, zoek) {
    const q = N(zoek).split(' ').filter(Boolean);
    return data.items.filter(x => x.soort === soort && q.every(w => N([x.naam, x.plek, x.voor, x.waar, x.van, x.notitie].join(' ')).includes(w)))
      .sort((a, b) => (b.op || '').localeCompare(a.op || '') || b.t - a.t);
  }
  const namen = data => [...new Set(data.weg.slice().sort((a, b) => b.t - a.t).map(r => r.aan).filter(Boolean))].slice(0, 12);

  const API = { SOORTEN, LANG, leegData, schoonDing, schoonRegel, naarStukjes, uitStukjes, weg, alGehad, ligtLang, dagen, lijst, namen };
  root.Spullen = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
