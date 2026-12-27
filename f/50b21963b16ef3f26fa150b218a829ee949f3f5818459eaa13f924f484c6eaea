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

  /** Eén regel uit de database als rangregel, of null als hij niet klopt. */
  function rangRegel(pid, x, ikId) {
    if (!/^[a-z0-9]{16}$/.test(pid) || !x || typeof x !== 'object') return null;
    const s = Math.floor(+x.s);
    if (!Number.isFinite(s) || s <= 0 || s > MAX) return null;
    return { pid, naam: schoon(x.n) || '?', s, t: +x.t || 0, ik: pid === ikId };
  }
  const hoogsteEerst = (a, b) => b.s - a.s || a.t - b.t;
  /** Ranglijst van één spel uit /kas/arc/<spel> (wat anderen erin zetten: voorzichtig lezen). */
  function rangUit(rij, ikId) {
    const uit = [];
    for (const [pid, x] of Object.entries(rij || {})) {
      const r = rangRegel(pid, x, ikId);
      if (r) uit.push(r);
    }
    return uit.sort((a, b) => hoogsteEerst(a, b) || (a.naam < b.naam ? -1 : 1));
  }
  /** De top 10 van een spel met een nieuwe score erbij. */
  const metScore = (l, s, t) => (l || []).concat([{ s, t }]).sort(hoogsteEerst).slice(0, 10);
  /** Adres voor de database; in de app via W2Eigen (behalve in tests met een eigen adres). */
  const eigenAdres = async (a, p) => (root.W2Eigen && !a.env.url ? root.W2Eigen.url(p) : p);
  /** Een geldige score (heel getal, hooguit MAX) of 0. */
  function geldig(spel, score) {
    score = Math.floor(+score);
    if (!IDS.has(spel) || !Number.isFinite(score) || score <= 0) return 0;
    return Math.min(score, MAX);
  }
  /** Kasteelpunten voor een record (en extra voor een verbroken Kelderrecord van een ander). */
  function kasteelpunten(a, spel, t, metTop) {
    const D = a.doe(), dag = datum(t);
    if (!D || !a.speler()) return 0;
    const P = D.PUNTEN || {};
    let punten = D.PUNTEN ? (P.arcade || 0) : 0;
    D.verdien('arcade', spel + '|' + dag).catch(() => {});
    if (metTop) { punten += D.PUNTEN ? (P.arcadetop || 0) : 0; D.verdien('arcadetop', spel + '|' + dag).catch(() => {}); }
    return punten;
  }
  /** Geweigerd: staat er al een hogere score (bv. van een andere telefoon)? Dan is het ook goed. */
  async function alGemeld(F, p, x) {
    try { const g = await F(p); const d = g.ok ? await g.json() : null; if (d && +d.s >= x.s) x.gemeld = true; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'scores online'); }   // geen internet: de volgende keer opnieuw
  }
  /** Je record uit de database (bv. gehaald op een andere telefoon) ook op deze telefoon bewaren. */
  function dbRecordErbij(q, id, l, nu) {
    const db = l.find(x => x.ik);
    const lokaal = (q.top[id] || [])[0];
    if (db && (!lokaal || db.s > lokaal.s)) q.top[id] = metScore(q.top[id], db.s, db.t || nu());
  }
  /** En je eigen record dat nog niet verstuurd is ook meetellen. */
  function eigenRecordErbij(q, id, l, ik, nu) {
    const mijn = (q.top[id] || [])[0] ? q.top[id][0].s : 0;
    if (!mijn) return;
    const m = l.find(x => x.ik);
    if (m) m.s = Math.max(m.s, mijn); else l.push({ pid: ik.id, naam: ik.naam, s: mijn, t: nu(), ik: true });
    l.sort(hoogsteEerst);
  }
  /** Het Kelderrecord van een ander onthouden (of het jouwe als er niemand anders is). */
  function rangOnthouden(q, id, l) {
    const ander = l.find(x => !x.ik);
    q.rang[id] = ander ? { s: ander.s, naam: ander.naam, t: ander.t } : (l[0] ? { s: l[0].s, naam: l[0].naam, t: l[0].t, ik: 1 } : null);
    if (!q.rang[id]) delete q.rang[id];
  }
  const metLijsten = q => { q.top = q.top || {}; q.uit = q.uit || {}; q.rang = q.rang || {}; return q; };
  /** Kelderrecord verbroken: je stond niet al bovenaan en komt nu boven de beste van een ander uit. */
  const verbroken = (ander, score, oud) => !ander || (score > ander.s && (ander.ik || oud <= ander.s));
  /** Een nieuw eigen record: klaarzetten om te versturen, en bij een Kelderrecord ook als beste onthouden. */
  function nieuwRecord(a, q, spel, score, t, top) {
    q.uit[spel] = { s: score, gemeld: false };
    if (top) q.rang[spel] = { s: score, naam: (a.speler() || {}).naam || 'Jij', t, ik: 1 };
  }
  const klem = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  /** Wat er onder /kas/on/<jij> komt te staan terwijl je speelt. */
  function aanwezigData(ik, plek, sp, sc) {
    const o = { n: ik.naam, a: String(plek.a || '').slice(0, 63), z: String(plek.z || '').slice(0, 80), r: plek.r, x: klem(plek.x | 0, 0, 39), y: klem(plek.y | 0, 0, 39), e: 'speel', t: { '.sv': 'timestamp' } };
    if (IDS.has(sp)) o.sp = sp;
    if (Number.isFinite(+sc) && +sc > 0) o.sc = Math.min(MAX, Math.floor(+sc));
    if (Number.isInteger(plek.j) && plek.j >= 0 && plek.j <= 20) o.j = plek.j;
    return o;
  }

  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
    };
  }

  /** Wat maak() teruggeeft, met a = de gedeelde stand van maak (opslag, internet, klok, speler). */
  const ARC = {
  /** Een potje is klaar. */
    klaar(a, spel, score) {
      const { nu, staat, bewaar, best } = a;
      score = geldig(spel, score);
      if (!score) return { record: false, top: false, plek: 0, punten: 0 };
      const q = metLijsten(staat());
      const oud = best(spel), t = nu();
      const l = metScore(q.top[spel], score, t);
      q.top[spel] = l;
      const plek = l.findIndex(x => x.t === t && x.s === score) + 1;
      const record = score > oud;
      const ander = q.rang[spel];
      const top = record && verbroken(ander, score, oud);
      const vanAnder = top && !!ander && !ander.ik;
      if (record) nieuwRecord(a, q, spel, score, t, top);
      bewaar(q);
      const punten = record ? kasteelpunten(a, spel, t, vanAnder) : 0;
      if (record) ARC.inhalen(a).catch(() => {});
      return { record, top: vanAnder, plek, punten, oud };
    },
  /** Records die nog niet in de database staan alsnog versturen. */
    async inhalen(a) {
      const { url, F, speler, staat, bewaar } = a;
      const ik = speler();
      if (!ik) return { verstuurd: 0, speler: false };
      const q = staat(); q.uit = q.uit || {};
      let verstuurd = 0;
      for (const [spel, x] of Object.entries(q.uit)) {
        if (!x || x.gemeld || !IDS.has(spel)) continue;
        const p = url() + '/kas/arc/' + spel + '/' + ik.id + '.json';
        let r;
        try { r = await F(await eigenAdres(a, p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: x.s, n: ik.naam, t: { '.sv': 'timestamp' } }) }); }
        catch (e) { bewaar(q); return { verstuurd, offline: true, speler: true }; }
        if (r.ok) { x.gemeld = true; verstuurd++; continue; }
        await alGemeld(F, p, x);
      }
      bewaar(q);
      return { verstuurd, speler: true };
    },
  /** Alle Kelderrecords in één keer: { spel: [{ pid, naam, s, ik }] } (en onthoudt per spel de beste van een ander). */
    async alles(a) {
      const { url, F, nu, speler, staat, bewaar } = a;
      let data = null, gelukt = false;
      try { const r = await F(url() + '/kas/arc.json', { cache: 'no-store' }); if (r.ok) { data = await r.json(); gelukt = true; } } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'scores online'); }   // geen internet: de volgende keer opnieuw
      if (!gelukt) throw new Error('geen verbinding');
      const ik = speler(), q = staat(); q.rang = q.rang || {};
      const uit = {};
      for (const sp of SPELLEN) {
        const l = rangUit((data || {})[sp.id], ik && ik.id);
        q.top = q.top || {};
        if (ik) { dbRecordErbij(q, sp.id, l, nu); eigenRecordErbij(q, sp.id, l, ik, nu); }
        uit[sp.id] = l;
        rangOnthouden(q, sp.id, l);
      }
      bewaar(q);
      return uit;
    },
  /** Zichtbaar blijven in het kasteel terwijl je speelt: /kas/on/<jij> met emote 'speel', het spel (sp) en je score (sc). */
    async aanwezig(a, plek, sp, sc) {
      const { url, F, speler } = a;
      const ik = speler(); if (!ik || !plek) return false;
      const o = aanwezigData(ik, plek, sp, sc);
      const p = url() + '/kas/on/' + ik.id + '.json';
      try { const r = await F(await eigenAdres(a, p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); return r.ok; } catch (e) { return false; }
    },
    async weg(a) {
      const { url, F, speler } = a;
      const ik = speler(); if (!ik) return;
      const p = url() + '/kas/on/' + ik.id + '/r.json';
      try { await F(await eigenAdres(a, p), { method: 'PUT', body: JSON.stringify('weg'), keepalive: true }); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'scores online'); }   // geen internet: de volgende keer opnieuw
    }
  };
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

    // klaar, inhalen, alles, aanwezig en weg staan in ARC (hierboven)
    const klaar = (spel, score) => ARC.klaar(a, spel, score);
    const inhalen = () => ARC.inhalen(a);
    const alles = () => ARC.alles(a);
    async function ranglijst(spel) { const al = await alles(); return al[spel] || []; }
    /** Het Kelderrecord zoals laatst gezien (zonder internet): { s, naam } of null. */
    const kelderrecord = spel => { const r = (staat().rang || {})[spel]; const m = best(spel); if (!r) return m ? { s: m, naam: (speler() || {}).naam || 'Jij', ik: 1 } : null; return m > r.s ? { s: m, naam: (speler() || {}).naam || 'Jij', ik: 1 } : r; };
    const aantalWacht = () => Object.values(staat().uit || {}).filter(x => x && !x.gemeld).length;
    const instelling = (k, v) => { const q = staat(); q.instel = q.instel || {}; if (v === undefined) return q.instel[k]; q.instel[k] = v; bewaar(q); return v; };
    const aanwezig = (plek, sp, sc) => ARC.aanwezig(a, plek, sp, sc);
    const weg = () => ARC.weg(a);
    // de stand die de functies in ARC (buiten maak) delen
    const a = { env, O, url, F, nu, doe, speler, staat, bewaar, lijst, best };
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
