/* Smaakmatrix — rekenen: hoe goed passen twee (of meer) ingrediënten bij elkaar, in procenten.
   Twee ideeën samen:
   1. Gedeelde geuren: ingrediënten met dezelfde geurfamilies (citrus, geroosterd, aards …) versterken elkaar.
   2. Balans in smaak: vet zoekt zuur, zoet zoekt zout of bitter, hartig (umami) zoekt fris, pittig zoekt zoet of vet.
   Daarbovenop de klassiekers (bekende combinaties) en de botsers. Een "verrassende" combinatie scoort hoog maar is
   geen klassieker en komt uit een andere groep (bv. chocolade met rode peper).
   Niveaus (zoals een kookboek met vette en dikgedrukte combinaties, maar met eigen gegevens):
     4 topcombinatie (de bekendste klassiekers) · 3 heel sterk (klassieker) · 2 sterk · 1 past · 0 kan · -1 liever niet.
   Per ingrediënt ook: seizoen (maanden), zwaarte en intensiteit (1–3) en bereidingswijzen.
   Eigen combinaties (Samen-soort "smaak"): maak(DATA, { paren: [{ a, b, n, bron, notitie }], ing: [{ id, naam, e, groep }] }).
   In node: module.exports = { maak }, en W2: window.Smaak (met Smaak.maak om opnieuw te maken met eigen combinaties). */
(function (root) {
  'use strict';
  const DATA = typeof module === 'object' && module.exports ? require('./data.js') : root.SmaakData;
  const FAMNAAM = { ci: 'citrus', gr: 'fris-groen', fr: 'fruitig', bl: 'bloemig', aa: 'aards', no: 'nootachtig', ge: 'geroosterd', ro: 'romig',
    wa: 'warme specerij', sc: 'scherp', an: 'anijs', mu: 'munt', zw: 'look', um: 'hartig', rk: 'rokerig', ka: 'karamel', ze: 'zilt', hz: 'kruidig-hars' };
  const SMAAKNAAM = { z: 'zoet', u: 'zuur', o: 'zout', b: 'bitter', m: 'umami', v: 'vet', h: 'pittig' };
  const TECH = { ra: 'rauw', ro: 'roosteren in de oven', ba: 'bakken of roerbakken', gr: 'grillen of bbq', st: 'stoven', sm: 'stomen', ko: 'koken',
    po: 'pocheren', fr: 'frituren', ma: 'marineren of inleggen', pu: 'puree of soep', ka: 'karamelliseren', rk: 'roken' };
  const TECH_GROEP = { groente: 'ro ba ko', fruit: 'ra', vlees: 'ba gr st', vis: 'ba gr po', zuivel: '', kruid: 'ra', specerij: 'ro', noot: 'ro', graan: 'ko', overig: '' };
  const NIVEAU = { 4: 'Topcombinatie', 3: 'Heel sterk', 2: 'Sterk', 1: 'Past', 0: 'Kan', '-1': 'Liever niet' };
  // eigen combinaties: niveau → procent
  const EIGEN_P = { 4: 96, 3: 88, 2: 75, 1: 60, 0: 42, '-1': 8 };
  const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  /** '10-3' of '4-6,9-11' → [maanden 1-12]; leeg = jaarrond. */
  function maanden(t) {
    const uit = new Set();
    String(t || '').split(',').forEach(stuk => {
      const m = stuk.trim().match(/^(\d{1,2})(?:-(\d{1,2}))?$/); if (!m) return;
      let a = +m[1], b = m[2] ? +m[2] : a; if (a < 1 || a > 12 || b < 1 || b > 12) return;
      for (let i = 0, x = a; i < 12; i++) { uit.add(x); if (x === b) break; x = x % 12 + 1; }
    });
    return [...uit].sort((x, y) => x - y);
  }
  function maak(D, eigen) {
    D = D || DATA;
    eigen = eigen || {};
    const VOLG = Object.keys(D.GROEPEN);
    const EXTRA = D.EXTRA || {};
    const ING = D.ING.map(r => r.length <= 7 && EXTRA[r[0]] ? r.slice(0, 7).concat(EXTRA[r[0]]) : r).map(([id, naam, e, groep, smaak, aroma, ook, seizoen, zv, tech]) => {
      const s = {}; String(smaak || '').replace(/([a-z])(\d)/g, (_, k, n) => { s[k] = +n; });
      const a = String(aroma || '').split(/\s+/).filter(Boolean);
      const max = Math.max(0, ...Object.values(s));
      // zwaarte (licht–zwaar) en intensiteit (zacht–uitgesproken): uit de gegevens, anders geschat uit smaak en geur
      const zw = /^[1-3][1-3]$/.test(zv || '') ? +zv[0] : Math.min(3, 1 + ((s.v || 0) >= 2 ? 1 : 0) + ((s.m || 0) >= 2 || groep === 'vlees' ? 1 : 0));
      const it = /^[1-3][1-3]$/.test(zv || '') ? +zv[1] : Math.min(3, 1 + (max >= 2 ? 1 : 0) + (max >= 3 || a.some(x => ['sc', 'rk', 'zw'].includes(x)) ? 1 : 0));
      return { id, naam, e, groep, s, a, ook: String(ook || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean),
        maanden: maanden(seizoen), zwaar: zw, int: it, tech: String((tech === undefined ? TECH_GROEP[groep] : tech) || '').split(/\s+/).filter(t => TECH[t]) };
    });
    // eigen ingrediënten (alleen naam, plaatje en groep; passen alleen via eigen combinaties)
    for (const x of eigen.ing || []) {
      if (!x || !/^e[a-z0-9]{3,20}$/.test(x.id || '') || !D.GROEPEN[x.groep] || ING.some(i => i.id === x.id)) continue;
      ING.push({ id: x.id, naam: String(x.naam || '').slice(0, 40) || 'Eigen', e: String(x.e || '🥄').slice(0, 4), groep: x.groep, s: {}, a: [], ook: [], maanden: [], zwaar: 2, int: 2, tech: [], eigen: true });
    }
    ING.sort((x, y) => VOLG.indexOf(x.groep) - VOLG.indexOf(y.groep));
    const BY = Object.fromEntries(ING.map(i => [i.id, i]));
    const sleutel = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
    const KL = new Set(D.KLASSIEK.map(([a, b]) => sleutel(a, b))), BO = new Set(D.BOTST.map(([a, b]) => sleutel(a, b)));
    const TP = new Set((D.TOP || []).map(([a, b]) => sleutel(a, b)));
    for (const k of TP) KL.add(k);
    const EIG = new Map();
    for (const x of eigen.paren || []) if (x && BY[x.a] && BY[x.b] && x.a !== x.b && EIGEN_P[x.n] != null) EIG.set(sleutel(x.a, x.b), x);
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
      let klassiek = KL.has(k), top = TP.has(k), botst = BO.has(k);
      if (top) { p = Math.max(p + 35, 92); waarom.unshift('Een van de bekendste combinaties die er zijn.'); }
      else if (klassiek) { p = Math.min(95, Math.max(p + 30, 80)); waarom.unshift('Een klassieker.'); }
      if (botst) { p = Math.min(p, 14); waarom.unshift('Beter van niet: ze vechten om de smaak.'); }
      if (!klassiek) p = Math.min(p, 90);
      p = Math.max(2, Math.min(98, Math.round(p)));
      let niveau = botst ? -1 : top ? 4 : klassiek ? 3 : p >= 65 ? 2 : p >= 50 ? 1 : 0;
      // eigen combinatie gaat altijd voor
      const eig = EIG.get(k);
      if (eig) {
        niveau = +eig.n; p = EIGEN_P[eig.n]; botst = niveau < 0; top = niveau === 4; klassiek = niveau >= 3;
        waarom.unshift('Eigen combinatie' + (eig.bron ? ' (' + String(eig.bron).slice(0, 80) + ')' : '') + '.' + (eig.notitie ? ' ' + String(eig.notitie).slice(0, 200) : ''));
      }
      const verrassend = !eig && !klassiek && !botst && p >= 60 && A.groep !== B.groep;
      if (verrassend) waarom.unshift('Verrassend: weinig bekend, maar het klopt.');
      const uit = { p, klassiek, top, botst, verrassend, niveau, eigen: !!eig, bron: eig ? eig.bron || '' : '', waarom };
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
        const p = Math.min(98, Math.round(gem * 0.6 + min * 0.4) + 4 * kl), botst = ps.some(x => x.botst);
        const niveau = botst ? -1 : ps.every(x => x.niveau === 4) ? 4 : ps.every(x => x.niveau >= 3) ? 3 : p >= 65 ? 2 : p >= 50 ? 1 : 0;
        return { b: i.id, p, klassiek: ps.filter(x => x.klassiek).length, top: ps.every(x => x.top), verrassend: ps.some(x => x.verrassend), botst, eigen: ps.some(x => x.eigen), niveau, per: ps };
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
    /** Wat er over één ingrediënt te zeggen is (kaartje bovenaan). maand = 1-12 (standaard nu). */
    function info(id, maand) {
      const I = BY[id]; if (!I) return null;
      maand = maand || new Date().getMonth() + 1;
      return {
        smaak: Object.entries(I.s).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]).map(([k, n]) => ({ k, naam: SMAAKNAAM[k], n })),
        geur: I.a.map(x => FAMNAAM[x]).filter(Boolean),
        maanden: I.maanden, jaarrond: !I.maanden.length, nu: !I.maanden.length || I.maanden.includes(maand),
        seizoen: I.maanden.length ? seizoenTekst(I.maanden) : '',
        zwaar: I.zwaar, int: I.int, zwaarNaam: ['', 'licht', 'middelzwaar', 'zwaar'][I.zwaar], intNaam: ['', 'zacht', 'middel', 'uitgesproken'][I.int],
        tech: I.tech.map(t => TECH[t]), eigen: !!I.eigen
      };
    }
    function seizoenTekst(m) {
      // aaneengesloten stukken (ook over de jaarwisseling) → "okt t/m mrt"
      const set = new Set(m), stukken = [];
      let start = m.find(x => !set.has(x === 1 ? 12 : x - 1)) || m[0];
      const gezien = new Set();
      for (const s0 of m) {
        if (gezien.has(s0) || set.has(s0 === 1 ? 12 : s0 - 1) && s0 !== start) continue;
        let e = s0; gezien.add(e);
        while (set.has(e % 12 + 1) && !gezien.has(e % 12 + 1)) { e = e % 12 + 1; gezien.add(e); }
        stukken.push(s0 === e ? MAAND[s0 - 1] : MAAND[s0 - 1] + ' t/m ' + MAAND[e - 1]);
      }
      return stukken.join(', ');
    }
    /** In seizoen in deze maand (alleen ingrediënten met een seizoen). */
    const inSeizoen = maand => ING.filter(i => i.maanden.length && i.maanden.includes(maand || new Date().getMonth() + 1));
    function zoek(q) {
      q = String(q || '').toLowerCase().trim(); if (!q) return ING.slice();
      return ING.filter(i => i.naam.toLowerCase().includes(q) || i.id.includes(q) || i.ook.some(o => o.includes(q)))
        .sort((a, b) => (a.naam.toLowerCase().startsWith(q) ? 0 : 1) - (b.naam.toLowerCase().startsWith(q) ? 0 : 1) || a.naam.localeCompare(b.naam, 'nl'));
    }
    return { ING, BY, GROEPEN: D.GROEPEN, FAMNAAM, SMAAKNAAM, TECH, NIVEAU, MAAND, paar, bij, bijAlle, groepScore, herken, zoek, info, inSeizoen, eigenParen: () => [...EIG.values()] };
  }
  const api = { maak, maanden, NIVEAU, EIGEN_P };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.Smaak = maak(); root.Smaak.maak = maak; root.Smaak.maanden = maanden; }
})(typeof window !== 'undefined' ? window : globalThis);
