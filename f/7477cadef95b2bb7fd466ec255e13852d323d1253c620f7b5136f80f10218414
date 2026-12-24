/* W2 Apps — Kroonrijk met twee telefoons: gelijk oplopen (tests/kroonrijk-net.test.js).
   Beide telefoons rekenen hetzelfde spel uit; alleen de opdrachten gaan heen en weer. Wie het spel maakt (de host, speler 0) is de klok:
   elke beurt (3 stappen, 0,3 s) stuurt hij welke opdrachten er gelden. De ander speelt een beurt pas als hij hem binnen heeft.
   Om de 20 beurten vergelijken ze een controlegetal. Klopt dat niet, of kwam iemand terug, dan stuurt de host het hele spel opnieuw.
   Berichten: {k:'b', b, c}  beurt   {k:'o', c} opdracht van de gast   {k:'ok', b, h} zover ben ik   {k:'mis', b} beurt kwijt
              {k:'s', i, n, b, d} stuk van het hele spel   {k:'vraag'} stuur het hele spel   {k:'p', aan, naam} pauze */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports, K = node ? require('./engine.js') : root.Kroonrijk, L = node ? require('./levels.js') : root.KLevels;
  const STAP = 3, CONTROLE = 20, VOOR = 24, STUK = 14000;
  /** Controlegetal van alles wat voor beide spelers gelijk hoort te zijn (dus niet wat je zelf al gezien hebt). */
  function hash(S) {
    let h = 2166136261; const m = x => { h = Math.imul(h ^ (x | 0), 16777619); };
    m(S.t); m(S.zaad); m(S.id); for (const e of S.e) { m(e.id); m(e.p); m(Math.round(e.x * 512)); m(Math.round(e.y * 512)); m(Math.round(e.hp * 16)); }
    for (const s of S.sp) for (const r of ['v', 'h', 'g', 's', 'tijdperk']) m(Math.round((s[r] || 0) * 16));
    return h >>> 0;
  }
  /** o = { ik: 0 | 1, S, stuur(bericht), nieuw(S) (heel spel vervangen), opTik(gebeurtenissen), fout(tekst), beurt, stap } */
  function maak(o) {
    const N = { S: o.S, ik: o.ik, beurt: o.beurt || 0, stap: o.stap || 0, ack: o.beurt || 0, pauze: '', wacht: false, desync: 0 }, host = o.ik === 0;
    let rij = [], hist = new Map(), klaar = new Map(), hashes = new Map(), stukken = null, vroeg = 0;
    if (!N.S) N.wacht = true; else K.kijker(N.S, N.ik, null);
    function voer(c) { N.S._.blind = true; for (const [p, d] of c) { let f; try { f = K.doe(N.S, p, d); } catch (e) { f = 'Dat kan niet'; } if (f && p === N.ik) o.fout(f); } N.S._.blind = false; }
    /** Een opdracht van deze telefoon. */
    N.doe = c => { if (host) rij.push([0, c]); else o.stuur({ k: 'o', c }); };
    /** Mag er nu een stap gezet worden? Aan het begin van een beurt moet die beurt er zijn. */
    function beginBeurt() {
      if (host) {
        if (N.beurt - N.ack > VOOR) return false;
        const c = rij; rij = []; hist.set(N.beurt, c); hist.delete(N.beurt - 400); o.stuur({ k: 'b', b: N.beurt, c }); voer(c);
      } else { if (!klaar.has(N.beurt)) { const t = Date.now(); if (klaar.size && t - vroeg > 700) { vroeg = t; o.stuur({ k: 'mis', b: N.beurt }); } return false; } voer(klaar.get(N.beurt)); klaar.delete(N.beurt); }
      if (N.beurt % CONTROLE === 0) { const h = hash(N.S); if (host) { hashes.set(N.beurt, h); hashes.delete(N.beurt - 40 * CONTROLE); } else o.stuur({ k: 'ok', b: N.beurt, h }); } else if (!host && N.beurt % 5 === 0) o.stuur({ k: 'ok', b: N.beurt });
      return true;
    }
    /** Eén rekenstap; false = wachten op de ander. */
    N.tik = () => {
      if (!N.S || N.S.uit || N.pauze) return false;
      if (N.stap === 0 && !beginBeurt()) { N.wacht = true; return false; }
      N.wacht = false; K.tik(N.S); L.regieNet(N.S, N.ik); o.opTik(K.gebeurd(N.S)); if (++N.stap >= STAP) { N.stap = 0; N.beurt++; }
      return true;
    };
    /** Hoeveel beurten liggen er klaar? De gast loopt iets sneller als hij achterloopt. */
    N.achter = () => (host ? 0 : klaar.size);
    N.zetPauze = (aan, naam) => { N.pauze = aan ? naam || 'De ander' : ''; o.stuur({ k: 'p', aan, naam }); };
    /** Host: het hele spel sturen, en het zelf ook opnieuw inlezen, zodat beide kanten met precies hetzelfde verdergaan. */
    N.stuurAlles = () => {
      if (!host || !N.S) return; while (N.stap) if (!N.tik()) break; const gez = N.S.gez.join(''), t = K.bewaar(N.S), S = K.laad(t); K.kijker(S, 0, gez); N.S = S; o.nieuw(S); N.ack = N.beurt; hist = new Map(); hashes = new Map();
      const leeg = K.laad(t); leeg.gez.fill(0); const d = K.bewaar(leeg), n = Math.ceil(d.length / STUK); for (let i = 0; i < n; i++) o.stuur({ k: 's', i, n, b: N.beurt, d: d.slice(i * STUK, (i + 1) * STUK), p: N.pauze });
    };
    N.bericht = m => {
      if (host) {
        if (m.k === 'o' && m.c && typeof m.c === 'object') rij.push([1, m.c]);
        else if (m.k === 'ok') { N.ack = Math.max(N.ack, +m.b || 0); if (m.h != null && hashes.has(m.b) && hashes.get(m.b) !== m.h) { N.desync++; N.stuurAlles(); } }
        else if (m.k === 'mis') { if (!hist.has(m.b)) N.stuurAlles(); else for (let b = m.b; b < N.beurt || (b === N.beurt && N.stap); b++) if (hist.has(b)) o.stuur({ k: 'b', b, c: hist.get(b) }); }
        else if (m.k === 'vraag') N.stuurAlles();
      } else if (m.k === 'b') { if (m.b >= N.beurt && !(m.b === N.beurt && N.stap) && Array.isArray(m.c)) klaar.set(m.b, m.c); }
      else if (m.k === 's') {
        if (!stukken || stukken.b !== m.b || stukken.n !== m.n) stukken = { b: m.b, n: m.n, l: [] }; stukken.l[m.i] = m.d;
        if (stukken.l.filter(x => x != null).length === m.n) { const S = K.laad(stukken.l.join('')); if (S) { K.kijker(S, 1, o.gezien ? o.gezien() : N.S && N.S.gez.join('')); if (S.uit) { S.uit = null; L.regieNet(S, 1); } N.S = S; N.beurt = m.b; N.stap = 0; N.pauze = m.p || ''; for (const b of [...klaar.keys()]) if (b < m.b) klaar.delete(b); o.nieuw(S); o.stuur({ k: 'ok', b: m.b }); } stukken = null; }
      }
      if (m.k === 'p') N.pauze = m.aan ? String(m.naam || 'De ander').slice(0, 20) : '';
    };
    return N;
  }
  const API = { STAP, maak, hash };
  root.KNet = API; if (node) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
