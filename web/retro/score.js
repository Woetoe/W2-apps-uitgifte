/* W2 Apps — Retrokelder: records, Kelderrecords (ranglijst van iedereen) en kasteelpunten (december 2026).

   Op de telefoon: per spel je 10 beste scores (localStorage w2-retro).
   In de database (voor iedereen te lezen, net als de rest van /kas): alleen je beste score per spel
     /kas/arc/<spel>/<speler-id> = { s: score, n: je naam, t }
   De database-regels laten alleen een hogere score toe dan wat er al staat.
   Zonder speler (naam + avatar) of zonder internet blijft je record op de telefoon en gaat het later mee.

   Kasteelpunten (via W2Doe, de tabel staat in kasteel/wereld.js: DOE):
     arcade    = eigen record verbeterd (5 punten, hooguit één keer per spel per dag)
     arcadetop = Kelderrecord verbroken: hoger dan iedereen anders (15 punten, hooguit één keer per spel per dag)

   W2Arcade.klaar(spel, score) → { record, top, plek, punten }   (record = beter dan je eigen beste)
   W2Arcade.best(spel), W2Arcade.lijst(spel), W2Arcade.ranglijst(spel), W2Arcade.alles()
   In node (tests): module.exports = { maak, rangUit, SPELLEN }. */
(function (root) {
  'use strict';
  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const KEY = 'w2-retro', SKEY = 'w2-speler';
  /** De acht spellen (zelfde volgorde als de kasten in de Arcadehal; een test bewaakt dat). */
  const SPELLEN = [
    { id: 'python', naam: 'Python', e: '🐍', k: '#3fd16a' }, { id: 'blokken', naam: 'Blokkenval', e: '🧱', k: '#47d7ff' },
    { id: 'ruimtevloot', naam: 'Ruimtevloot', e: '👾', k: '#ff6bd6' }, { id: 'tonnen', naam: 'Tonnenklimmer', e: '🛢️', k: '#ff7a3d' },
    { id: 'kaas', naam: 'Kaasdoolhof', e: '🧀', k: '#ffd23f' }, { id: 'muur', naam: 'Muurbreker', e: '🏓', k: '#ff9b3d' },
    { id: 'eend', naam: 'Eendensprong', e: '🦆', k: '#5ee06a' }, { id: 'rotsen', naam: 'Ruimterotsen', e: '☄️', k: '#c9d1dc' }
  ];
  const IDS = new Set(SPELLEN.map(x => x.id));
  const MAX = 99999999;
  const pad2 = n => String(n).padStart(2, '0');
  const datum = t => { const d = new Date(t); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const schoon = s => String(s == null ? '' : s).replace(/[<>"'`&\\]/g, '').trim().slice(0, 20);

  /** Ranglijst van één spel uit /kas/arc/<spel> (wat anderen erin zetten: voorzichtig lezen). */
  function rangUit(rij, ikId) {
    const uit = [];
    for (const [pid, x] of Object.entries(rij || {})) {
      if (!/^[a-z0-9]{16}$/.test(pid) || !x || typeof x !== 'object') continue;
      const s = Math.floor(+x.s);
      if (!Number.isFinite(s) || s <= 0 || s > MAX) continue;
      uit.push({ pid, naam: schoon(x.n) || '?', s, t: +x.t || 0, ik: pid === ikId });
    }
    return uit.sort((a, b) => b.s - a.s || a.t - b.t || (a.naam < b.naam ? -1 : 1));
  }

  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    };
  }

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag();
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);
    const nu = () => (env.nu ? env.nu() : Date.now());
    const doe = () => env.doe || root.W2Doe || null;
    function speler() {
      const s = O.get(SKEY, null);
      return s && /^[a-z0-9]{16}$/.test(s.id || '') && String(s.naam || '').trim().length >= 2 ? { id: s.id, naam: schoon(s.naam) } : null;
    }
    // { top: { spel: [{ s, t }] }, uit: { spel: { s, gemeld } }, rang: { spel: { s, naam, t } } (laatst bekende Kelderrecord van een ander), ... }
    const staat = () => { const q = O.get(KEY, null); return q && typeof q === 'object' && !Array.isArray(q) ? q : {}; };
    const bewaar = q => O.set(KEY, q);
    const lijst = spel => ((staat().top || {})[spel] || []).slice();
    const best = spel => { const l = lijst(spel); return l.length ? l[0].s : 0; };

    /** Een potje is klaar. */
    function klaar(spel, score) {
      score = Math.floor(+score);
      if (!IDS.has(spel) || !Number.isFinite(score) || score <= 0) return { record: false, top: false, plek: 0, punten: 0 };
      score = Math.min(score, MAX);
      const q = staat(); q.top = q.top || {}; q.uit = q.uit || {}; q.rang = q.rang || {};
      const oud = best(spel), t = nu();
      const l = (q.top[spel] || []).concat([{ s: score, t }]).sort((a, b) => b.s - a.s || a.t - b.t).slice(0, 10);
      q.top[spel] = l;
      const plek = l.findIndex(x => x.t === t && x.s === score) + 1;
      const record = score > oud;
      const ander = q.rang[spel];
      // Kelderrecord verbroken: je stond niet al bovenaan en komt nu boven de beste van een ander uit
      const top = record && (!ander || (score > ander.s && (ander.ik || oud <= ander.s)));
      if (record) { q.uit[spel] = { s: score, gemeld: false }; if (top) q.rang[spel] = { s: score, naam: (speler() || {}).naam || 'Jij', t, ik: 1 }; }
      bewaar(q);
      let punten = 0;
      const D = doe(), dag = datum(t);
      if (record && D && speler()) {
        punten += D.PUNTEN ? (D.PUNTEN.arcade || 0) : 0;
        D.verdien('arcade', spel + '|' + dag).catch(() => {});
        if (top && ander && !ander.ik) { punten += D.PUNTEN ? (D.PUNTEN.arcadetop || 0) : 0; D.verdien('arcadetop', spel + '|' + dag).catch(() => {}); }
      }
      if (record) inhalen().catch(() => {});
      return { record, top: top && !!ander && !ander.ik, plek, punten, oud };
    }

    /** Records die nog niet in de database staan alsnog versturen. */
    async function inhalen() {
      const ik = speler();
      if (!ik) return { verstuurd: 0, speler: false };
      const q = staat(); q.uit = q.uit || {};
      let verstuurd = 0;
      for (const [spel, x] of Object.entries(q.uit)) {
        if (!x || x.gemeld || !IDS.has(spel)) continue;
        const p = url() + '/kas/arc/' + spel + '/' + ik.id + '.json';
        let r;
        try { r = await F((root.W2Eigen && !env.url ? await root.W2Eigen.url(p) : p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: x.s, n: ik.naam, t: { '.sv': 'timestamp' } }) }); }
        catch (e) { bewaar(q); return { verstuurd, offline: true, speler: true }; }
        if (r.ok) { x.gemeld = true; verstuurd++; continue; }
        // geweigerd: staat er al een hogere score (bv. van een andere telefoon)? dan is het ook goed
        try { const g = await F(p); const d = g.ok ? await g.json() : null; if (d && +d.s >= x.s) x.gemeld = true; } catch (e) {}
      }
      bewaar(q);
      return { verstuurd, speler: true };
    }

    /** Alle Kelderrecords in één keer: { spel: [{ pid, naam, s, ik }] } (en onthoudt per spel de beste van een ander). */
    async function alles() {
      let data = null, gelukt = false;
      try { const r = await F(url() + '/kas/arc.json', { cache: 'no-store' }); if (r.ok) { data = await r.json(); gelukt = true; } } catch (e) {}
      if (!gelukt) throw new Error('geen verbinding');
      const ik = speler(), q = staat(); q.rang = q.rang || {};
      const uit = {};
      for (const sp of SPELLEN) {
        const l = rangUit((data || {})[sp.id], ik && ik.id);
        // je record uit de database (bv. gehaald op een andere telefoon) ook op deze telefoon bewaren
        const db = ik && l.find(x => x.ik);
        q.top = q.top || {};
        const lokaal = (q.top[sp.id] || [])[0];
        if (db && (!lokaal || db.s > lokaal.s)) q.top[sp.id] = (q.top[sp.id] || []).concat([{ s: db.s, t: db.t || nu() }]).sort((a, b) => b.s - a.s || a.t - b.t).slice(0, 10);
        // en je eigen record dat nog niet verstuurd is ook meetellen
        const mijn = (q.top[sp.id] || [])[0] ? q.top[sp.id][0].s : 0;
        if (ik && mijn) { const m = l.find(x => x.ik); if (m) m.s = Math.max(m.s, mijn); else l.push({ pid: ik.id, naam: ik.naam, s: mijn, t: nu(), ik: true }); l.sort((a, b) => b.s - a.s || a.t - b.t); }
        uit[sp.id] = l;
        const a = l.find(x => !x.ik);
        q.rang[sp.id] = a ? { s: a.s, naam: a.naam, t: a.t } : (l[0] ? { s: l[0].s, naam: l[0].naam, t: l[0].t, ik: 1 } : null);
        if (!q.rang[sp.id]) delete q.rang[sp.id];
      }
      bewaar(q);
      return uit;
    }
    async function ranglijst(spel) { const a = await alles(); return a[spel] || []; }
    /** Het Kelderrecord zoals laatst gezien (zonder internet): { s, naam } of null. */
    const kelderrecord = spel => { const r = (staat().rang || {})[spel]; const m = best(spel); if (!r) return m ? { s: m, naam: (speler() || {}).naam || 'Jij', ik: 1 } : null; return m > r.s ? { s: m, naam: (speler() || {}).naam || 'Jij', ik: 1 } : r; };
    const aantalWacht = () => Object.values(staat().uit || {}).filter(x => x && !x.gemeld).length;
    const instelling = (k, v) => { const q = staat(); q.instel = q.instel || {}; if (v === undefined) return q.instel[k]; q.instel[k] = v; bewaar(q); return v; };
    /** Zichtbaar blijven in het kasteel terwijl je speelt: /kas/on/<jij> met emote 'speel', het spel (sp) en je score (sc). */
    async function aanwezig(plek, sp, sc) {
      const ik = speler(); if (!ik || !plek) return false;
      const o = { n: ik.naam, a: String(plek.a || '').slice(0, 63), z: String(plek.z || '').slice(0, 80), r: plek.r, x: Math.max(0, Math.min(39, plek.x | 0)), y: Math.max(0, Math.min(39, plek.y | 0)), e: 'speel', t: { '.sv': 'timestamp' } };
      if (IDS.has(sp)) o.sp = sp;
      if (Number.isFinite(+sc) && +sc > 0) o.sc = Math.min(MAX, Math.floor(+sc));
      if (Number.isInteger(plek.j) && plek.j >= 0 && plek.j <= 20) o.j = plek.j;
      const p = url() + '/kas/on/' + ik.id + '.json';
      try { const r = await F((root.W2Eigen && !env.url ? await root.W2Eigen.url(p) : p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); return r.ok; } catch (e) { return false; }
    }
    async function weg() {
      const ik = speler(); if (!ik) return;
      const p = url() + '/kas/on/' + ik.id + '/r.json';
      try { await F((root.W2Eigen && !env.url ? await root.W2Eigen.url(p) : p), { method: 'PUT', body: JSON.stringify('weg'), keepalive: true }); } catch (e) {}
    }
    return { klaar, inhalen, alles, ranglijst, best, lijst, kelderrecord, aantalWacht, speler, instelling, aanwezig, weg, SPELLEN };
  }

  const api = { maak, rangUit, SPELLEN, MAX };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    const m = maak({});
    root.W2Arcade = m;
    if (root.addEventListener) root.addEventListener('online', () => { m.inhalen().catch(() => {}); });
    setTimeout(() => { if (m.aantalWacht()) m.inhalen().catch(() => {}); }, 2500);
  }
})(typeof window !== 'undefined' ? window : globalThis);
