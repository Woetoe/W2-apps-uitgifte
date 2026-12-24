/* W2 Apps — Bonnetjes: foto van de bon, tot wanneer je kunt ruilen en tot wanneer de garantie loopt. Regels zonder scherm (tests/samen-vier.test.js).
   'b:<id>' = { id, naam (wat), winkel, bedrag, datum, ruil (dagen), garantie (maanden), foto, notitie, t } */
(function (root) {
  'use strict';
  const tekst = (s, n) => String(s == null ? '' : s).trim().slice(0, n), DATUM = /^\d{4}-\d\d-\d\d$/, DAG = 864e5, ms = s => Date.parse(s + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
  const heel = (x, max) => Math.max(0, Math.min(max, Math.round(+x) || 0));
  function getal(s) { let t = String(s == null ? '' : s).replace(/[€\s]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? Math.round(+t * 100) / 100 : NaN; }
  function bon(x) {
    if (!x || !x.id || !tekst(x.naam, 80)) return null; const b = typeof x.bedrag === 'number' ? x.bedrag : getal(x.bedrag);
    return { id: String(x.id), naam: tekst(x.naam, 80), winkel: tekst(x.winkel, 60), bedrag: b >= 0 ? b : 0, datum: DATUM.test(x.datum || '') && !Number.isNaN(ms(x.datum)) ? x.datum : '', ruil: heel(x.ruil, 365), garantie: heel(x.garantie, 360), ...(tekst(x.foto, 40) ? { foto: tekst(x.foto, 40) } : {}), notitie: tekst(x.notitie, 400), t: +x.t || 0 };
  }
  function plusMaand(s, n) { const d = new Date(ms(s)), m = d.getUTCMonth() + n, eind = new Date(Date.UTC(d.getUTCFullYear(), m + 1, 0)).getUTCDate(); return iso(Date.UTC(d.getUTCFullYear(), m, Math.min(d.getUTCDate(), eind))); }
  const ruilTot = b => (b.datum && b.ruil ? iso(ms(b.datum) + b.ruil * DAG) : ''), garantieTot = b => (b.datum && b.garantie ? plusMaand(b.datum, b.garantie) : '');
  const dagen = (van, tot) => Math.round((ms(tot) - ms(van)) / DAG);
  /** Wat is er te zeggen over deze bon op dag `nu`? { ruil, garantie: dagen over (of null), let: binnenkort iets } */
  function stand(b, nu) { const r = ruilTot(b), g = garantieTot(b), f = x => (x ? dagen(nu, x) : null), a = f(r), c = f(g); return { ruil: a, garantie: c, let: (a != null && a >= 0 && a <= 5) || (c != null && c >= 0 && c <= 30) }; }
  /** Meldingen voor de telefoon: 3 dagen voor het ruilen stopt, 30 dagen voor de garantie afloopt. */
  function herinneringen(l, nu) {
    const uit = []; for (const b of l) { const r = ruilTot(b), g = garantieTot(b), zet = (id, tot, voor, t) => { if (!tot) return; const d = iso(ms(tot) - voor * DAG); if (d >= nu) uit.push({ id: 'bon-' + id + '-' + b.id, titel: `🧾 ${b.naam}`, tekst: t, datum: d, open: 'bonnen/index.html' }); };
      zet('r', r, 3, 'Nog 3 dagen om te ruilen' + (b.winkel ? ' bij ' + b.winkel : '')); zet('g', g, 30, 'De garantie loopt over 30 dagen af. Doet alles het nog?'); }
    return uit.sort((a, b) => (a.datum < b.datum ? -1 : 1)).slice(0, 60);
  }
  const TOOL = { name: 'bon', description: 'Wat er op de kassabon staat.', input_schema: { type: 'object', properties: { winkel: { type: 'string', description: 'Naam van de winkel, zonder filiaalnummer.' }, wat: { type: 'string', description: 'Het duurste of belangrijkste artikel, kort en leesbaar in het Nederlands, bijvoorbeeld "Stofzuiger Philips". Staan er veel dingen op, geef dan een korte omschrijving.' }, bedrag: { type: 'number', description: 'Totaalbedrag in euro.' }, datum: { type: 'string', description: 'Datum van aankoop als JJJJ-MM-DD.' }, ruildagen: { type: 'integer', description: 'Aantal dagen om te ruilen, alleen als het op de bon staat.' }, garantiemaanden: { type: 'integer', description: 'Garantie in maanden, alleen als het op de bon staat.' } } } };
  const vraag = nu => `Dit is een foto van een kassabon of factuur. Lees winkel, belangrijkste artikel, totaalbedrag en datum. Vandaag is het ${nu}. Laat weg wat je niet kunt lezen; verzin niets.`;
  function uitFoto(i, nu) { const d = tekst(i.datum, 10), uit = {}; if (tekst(i.winkel, 60)) uit.winkel = tekst(i.winkel, 60); if (tekst(i.wat, 80)) uit.naam = tekst(i.wat, 80); if (+i.bedrag > 0) uit.bedrag = Math.round(+i.bedrag * 100) / 100; if (DATUM.test(d) && !Number.isNaN(ms(d)) && d <= nu) uit.datum = d; if (heel(i.ruildagen, 365)) uit.ruil = heel(i.ruildagen, 365); if (heel(i.garantiemaanden, 360)) uit.garantie = heel(i.garantiemaanden, 360); return uit; }
  const api = { bon, getal, plusMaand, ruilTot, garantieTot, stand, herinneringen, TOOL, vraag, uitFoto };
  root.Bonnen = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
