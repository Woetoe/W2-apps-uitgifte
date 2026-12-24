/* W2 Apps — Abonnementen: wat loopt er, wat kost het en wanneer moet je opzeggen. Alleen op je eigen telefoon. Regels zonder scherm (tests/samen-vier.test.js).
   W2D 'abonnementen' = { l: [{ id, naam, e, groep, bedrag, per, dag (datum van een betaling), tot (einde contract), opzeg (dagen ervoor), met (aantal mensen dat meebetaalt), notitie, stop (datum opgezegd) }] } */
(function (root) {
  'use strict';
  const tekst = (s, n) => String(s == null ? '' : s).trim().slice(0, n), DATUM = /^\d{4}-\d\d-\d\d$/, DAG = 864e5, ms = s => Date.parse(s + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
  const PER = { week: ['per week', 52], vier: ['per 4 weken', 13], maand: ['per maand', 12], kwartaal: ['per kwartaal', 4], half: ['per half jaar', 2], jaar: ['per jaar', 1] };
  const GROEPEN = { kijk: ['Kijken en luisteren', '🎬'], bel: ['Bellen en internet', '📱'], sport: ['Sport', '🥋'], huis: ['Huis en energie', '🏠'], verz: ['Verzekering', '🛡️'], lees: ['Lezen en leren', '📚'], reis: ['Vervoer', '🚆'], doel: ['Goede doelen', '💛'], anders: ['Anders', '📦'] };
  const datum = s => (DATUM.test(s || '') && !Number.isNaN(ms(s)) ? s : '');
  function abo(x) { return x && x.id && tekst(x.naam, 60) && +x.bedrag >= 0 ? { id: String(x.id), naam: tekst(x.naam, 60), groep: GROEPEN[x.groep] ? x.groep : 'anders', bedrag: Math.round(+x.bedrag * 100) / 100, per: PER[x.per] ? x.per : 'maand', dag: datum(x.dag), tot: datum(x.tot), opzeg: Math.max(0, Math.min(365, Math.round(+x.opzeg) || 0)), met: Math.max(1, Math.min(20, Math.round(+x.met) || 1)), notitie: tekst(x.notitie, 300), stop: datum(x.stop) } : null; }
  const perJaar = a => a.bedrag * PER[a.per][1] / a.met, perMaand = a => perJaar(a) / 12, loopt = (a, nu) => !a.stop || a.stop > nu;
  function plusMaand(s, n) { const d = new Date(ms(s)), m = d.getUTCMonth() + n, eind = new Date(Date.UTC(d.getUTCFullYear(), m + 1, 0)).getUTCDate(); return iso(Date.UTC(d.getUTCFullYear(), m, Math.min(d.getUTCDate(), eind))); }
  /** De eerstvolgende betaling op of na `nu` (of ''), nooit na het opzeggen. */
  function volgende(a, nu) {
    if (!a.dag || !loopt(a, nu)) return ''; const w = { week: 7, vier: 28 }[a.per]; let d = a.dag;
    if (d < nu) { if (w) d = iso(ms(a.dag) + Math.ceil((ms(nu) - ms(a.dag)) / DAG / w) * w * DAG); else { const st = 12 / PER[a.per][1]; let k = 0; while (d < nu && k < 1200) { k += st; d = plusMaand(a.dag, k); } } }
    return a.stop && d > a.stop ? '' : d;
  }
  /** Uiterlijk opzeggen vóór het contract afloopt ('' = niet van toepassing of al voorbij). */
  function opzegVoor(a, nu) { if (!a.tot || a.stop) return ''; const d = iso(ms(a.tot) - a.opzeg * DAG); return d >= nu ? d : ''; }
  function samen(l, nu) {
    const aan = l.filter(a => loopt(a, nu)), jaar = aan.reduce((s, a) => s + perJaar(a), 0), g = {}; aan.forEach(a => { g[a.groep] = (g[a.groep] || 0) + perMaand(a); });
    return { n: aan.length, jaar, maand: jaar / 12, groepen: Object.entries(g).sort((a, b) => b[1] - a[1]) };
  }
  function herinneringen(l, nu) { return l.map(a => ({ a, d: opzegVoor(a, nu) })).filter(x => x.d).map(({ a, d }) => { const w = iso(Math.max(ms(d) - 14 * DAG, ms(nu))); return { id: 'abo-' + a.id + '-' + d, titel: `✂️ ${a.naam}`, tekst: `Wil je opzeggen? Dat kan nog tot en met ${new Date(ms(d)).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'UTC' })}.`, datum: w, open: 'abonnementen/index.html' }; }).slice(0, 40); }
  const api = { PER, GROEPEN, abo, perJaar, perMaand, loopt, volgende, opzegVoor, samen, herinneringen };
  root.Abo = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
