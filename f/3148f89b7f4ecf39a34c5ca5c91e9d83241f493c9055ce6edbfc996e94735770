/* Smaakmatrix — rekenen: hoe goed passen twee (of meer) ingrediënten bij elkaar, in procenten.
   Twee ideeën samen:
   1. Gedeelde geuren: ingrediënten met dezelfde geurfamilies (citrus, geroosterd, aards …) versterken elkaar.
   2. Balans in smaak: vet zoekt zuur, zoet zoekt zout of bitter, hartig (umami) zoekt fris, pittig zoekt zoet of vet.
   Daarbovenop de klassiekers (bekende combinaties) en de botsers. Een "verrassende" combinatie scoort hoog maar is
   geen klassieker en komt uit een andere groep (bv. chocolade met rode peper).
   In node: module.exports = { maak }, en W2: window.Smaak. */
(function (root) {
  'use strict';
  const DATA = typeof module === 'object' && module.exports ? require('./data.js') : root.SmaakData;
  const FAMNAAM = { ci: 'citrus', gr: 'fris-groen', fr: 'fruitig', bl: 'bloemig', aa: 'aards', no: 'nootachtig', ge: 'geroosterd', ro: 'romig',
    wa: 'warme specerij', sc: 'scherp', an: 'anijs', mu: 'munt', zw: 'look', um: 'hartig', rk: 'rokerig', ka: 'karamel', ze: 'zilt', hz: 'kruidig-hars' };
  function maak(D) {
    D = D || DATA;
    const ING = D.ING.map(([id, naam, e, groep, smaak, aroma, ook]) => {
      const s = {}; String(smaak || '').replace(/([a-z])(\d)/g, (_, k, n) => { s[k] = +n; });
      return { id, naam, e, groep, s, a: String(aroma || '').split(/\s+/).filter(Boolean), ook: String(ook || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean) };
    });
    const BY = Object.fromEntries(ING.map(i => [i.id, i]));
    const sleutel = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
    const KL = new Set(D.KLASSIEK.map(([a, b]) => sleutel(a, b))), BO = new Set(D.BOTST.map(([a, b]) => sleutel(a, b)));
    const cache = new Map();

    /** { p: 0-100, klassiek, verrassend, botst, waarom: [tekst] } */
    function paar(a, b) {
      if (a === b) return null;
      const k = sleutel(a, b);
      if (cache.has(k)) return Object.assign({ a, b }, cache.get(k));
      const A = BY[a], B = BY[b]; if (!A || !B) return null;
      const gedeeld = A.a.filter(x => B.a.includes(x)), samen = new Set(A.a.concat(B.a)).size || 1;
      let p = 22 + 46 * (gedeeld.length / samen) + 6 * Math.min(2, gedeeld.length);
      const waarom = [];
      if (gedeeld.length) waarom.push('Allebei ' + gedeeld.map(x => FAMNAAM[x]).join(' en ') + '.');
      const s = (I, x) => I.s[x] || 0, beide = (x, y) => (s(A, x) >= 2 && s(B, y) >= 1) || (s(B, x) >= 2 && s(A, y) >= 1);
      if (beide('v', 'u')) { p += 12; waarom.push('Vet en zuur houden elkaar in balans.'); }
      if (beide('z', 'o')) { p += 9; waarom.push('Zoet en zout versterken elkaar.'); }
      if (beide('z', 'b')) { p += 8; waarom.push('Zoet tempert bitter.'); }
      if (beide('z', 'u') && !beide('v', 'u')) { p += 5; waarom.push('Zoet en fris.'); }
      if (beide('m', 'u')) { p += 6; waarom.push('Fris maakt hartig lichter.'); }
      if (beide('h', 'z') || beide('h', 'v')) { p += 7; waarom.push('Pittig met iets zoets of romigs om het te verzachten.'); }
      if (s(A, 'b') >= 2 && s(B, 'b') >= 2) { p -= 12; waarom.push('Allebei flink bitter.'); }
      if (s(A, 'u') >= 3 && s(B, 'u') >= 3) { p -= 8; waarom.push('Allebei heel zuur.'); }
      if (s(A, 'o') >= 3 && s(B, 'o') >= 3) { p -= 6; waarom.push('Allebei erg zout: gebruik weinig.'); }
      if (A.groep === B.groep && ['kruid', 'specerij'].includes(A.groep)) p -= 6;
      const klassiek = KL.has(k), botst = BO.has(k);
      if (klassiek) { p = Math.max(p + 30, 78); waarom.unshift('Een klassieker.'); }
      if (botst) { p = Math.min(p, 14); waarom.unshift('Beter van niet: ze vechten om de smaak.'); }
      if (!klassiek) p = Math.min(p, 90);
      p = Math.max(2, Math.min(98, Math.round(p)));
      const verrassend = !klassiek && !botst && p >= 60 && A.groep !== B.groep;
      if (verrassend) waarom.unshift('Verrassend: weinig bekend, maar het klopt.');
      const uit = { p, klassiek, botst, verrassend, waarom };
      cache.set(k, uit);
      return Object.assign({ a, b }, uit);
    }
    /** Alles bij één ingrediënt, best passend eerst. */
    function bij(id, opts) {
      opts = opts || {};
      return ING.filter(i => i.id !== id && (!opts.groep || i.groep === opts.groep)).map(i => paar(id, i.id)).filter(Boolean).sort((x, y) => y.p - x.p);
    }
    /** Wat past bij een paar ingrediënten tegelijk (gemiddelde, met straf als het bij één niet past). */
    function bijAlle(ids, opts) {
      ids = ids.filter(id => BY[id]);
      if (!ids.length) return [];
      if (ids.length === 1) return bij(ids[0], opts);
      return ING.filter(i => !ids.includes(i.id) && (!opts || !opts.groep || i.groep === opts.groep)).map(i => {
        const ps = ids.map(id => paar(id, i.id));
        const min = Math.min(...ps.map(x => x.p)), gem = ps.reduce((t, x) => t + x.p, 0) / ps.length;
        const kl = ps.filter(x => x.klassiek).length;
        return { b: i.id, p: Math.min(98, Math.round(gem * 0.6 + min * 0.4) + 4 * kl), klassiek: ps.filter(x => x.klassiek).length, verrassend: ps.some(x => x.verrassend), botst: ps.some(x => x.botst), per: ps };
      }).sort((x, y) => y.p - x.p);
    }
    /** Hoe goed past een hele groep bij elkaar (0-100). */
    function groepScore(ids) {
      ids = ids.filter(id => BY[id]); if (ids.length < 2) return null;
      const ps = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) ps.push(paar(ids[i], ids[j]).p);
      return Math.round(ps.reduce((t, x) => t + x, 0) / ps.length * 0.7 + Math.min(...ps) * 0.3);
    }
    /** Ingrediënt bij een vrije naam (uit de voorraad of een recept): id of null. */
    function herken(naam) {
      const n = String(naam || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (!n) return null;
      let best = null, lengte = 0;
      for (const i of ING) for (const w of [i.naam.toLowerCase(), i.id].concat(i.ook)) {
        const ww = w.normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (ww.length >= 3 && new RegExp((ww.length >= 5 ? '' : '(^|[^a-z])') + ww.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(en|s|jes|tjes)?($|[^a-z])').test(n) && ww.length > lengte) { best = i.id; lengte = ww.length; }
      }
      return best;
    }
    function zoek(q) {
      q = String(q || '').toLowerCase().trim(); if (!q) return ING.slice();
      return ING.filter(i => i.naam.toLowerCase().includes(q) || i.id.includes(q) || i.ook.some(o => o.includes(q)))
        .sort((a, b) => (a.naam.toLowerCase().startsWith(q) ? 0 : 1) - (b.naam.toLowerCase().startsWith(q) ? 0 : 1) || a.naam.localeCompare(b.naam, 'nl'));
    }
    return { ING, BY, GROEPEN: D.GROEPEN, FAMNAAM, paar, bij, bijAlle, groepScore, herken, zoek };
  }
  const api = { maak };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Smaak = maak();
})(typeof window !== 'undefined' ? window : globalThis);
