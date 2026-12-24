/* W2 Apps — Prikker: samen een datum prikken of ergens over stemmen, per Samen-groep. Regels zonder scherm (tests/samen-vier.test.js).
   'p:<id>' = prik { id, soort: 'datum' | 'keuze', titel, uitleg, opties: [{ id, d?, tijd?, tekst? }], keuze (id van de gekozen optie), door, t }
   's:<prik>:<persoon>' = stem { p, wie, naam, v: { <optie>: 2 ja | 1 misschien | 0 nee }, t } */
(function (root) {
  'use strict';
  const tekst = (s, n) => String(s == null ? '' : s).trim().slice(0, n), DATUM = /^\d{4}-\d\d-\d\d$/;
  function prik(x) {
    if (!x || !x.id || !tekst(x.titel, 80)) return null;
    const soort = x.soort === 'keuze' ? 'keuze' : 'datum';
    const opties = (Array.isArray(x.opties) ? x.opties : []).filter(o => o && o.id && (soort === 'datum' ? DATUM.test(o.d || '') : tekst(o.tekst, 80))).slice(0, 40)
      .map(o => (soort === 'datum' ? { id: String(o.id), d: o.d, ...(tekst(o.tijd, 20) ? { tijd: tekst(o.tijd, 20) } : {}) } : { id: String(o.id), tekst: tekst(o.tekst, 80) }));
    if (!opties.length) return null; if (soort === 'datum') opties.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    return { id: String(x.id), soort, titel: tekst(x.titel, 80), uitleg: tekst(x.uitleg, 300), opties, keuze: opties.some(o => o.id === x.keuze) ? x.keuze : '', door: tekst(x.door, 40), t: +x.t || 0 };
  }
  function stem(x) {
    if (!x || !x.p || !x.wie) return null; const v = {}; for (const [k, n] of Object.entries(x.v || {})) if ([0, 1, 2].includes(n)) v[k] = n;
    return { p: String(x.p), wie: String(x.wie), naam: tekst(x.naam, 30) || 'Iemand', v, t: +x.t || 0 };
  }
  /** Per optie wie kan, wie misschien en wie niet; beste vooraan in .beste (gelijke stand: allemaal). */
  function uitslag(p, stemmen) {
    const l = p.opties.map(o => { const wie = n => stemmen.filter(s => s.v[o.id] === n).map(s => s.naam); return { o, ja: wie(2), mis: wie(1), nee: wie(0) }; });
    const punt = x => x.ja.length * 100 + x.mis.length * 40 - x.nee.length, top = Math.max(...l.map(punt));
    return { l, beste: stemmen.length && l.some(x => x.ja.length || x.mis.length) ? l.filter(x => punt(x) === top).map(x => x.o.id) : [] };
  }
  /** Wie heeft nog niet alles ingevuld? */
  const wachtOp = (p, stemmen, leden) => leden.filter(m => { const s = stemmen.find(x => x.wie === m.id); return !s || (p.soort === 'datum' && p.opties.some(o => s.v[o.id] == null)); }).map(m => m.naam);
  /** De dagen van een maand in weken van maandag tot zondag (null = leeg vakje). maand = 'JJJJ-MM'. */
  function maandDagen(maand) {
    const [j, m] = maand.split('-').map(Number), eerste = (new Date(Date.UTC(j, m - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(j, m, 0)).getUTCDate();
    const l = Array(eerste).fill(null).concat(Array.from({ length: n }, (_, i) => `${maand}-${String(i + 1).padStart(2, '0')}`)); while (l.length % 7) l.push(null); return l;
  }
  const maandPlus = (maand, n) => { const [j, m] = maand.split('-').map(Number); return new Date(Date.UTC(j, m - 1 + n, 1)).toISOString().slice(0, 7); };
  const api = { prik, stem, uitslag, wachtOp, maandDagen, maandPlus };
  root.Prikker = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
