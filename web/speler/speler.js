/* W2 Apps — jouw speler (naam + avatar) en de highscores van de dagelijkse challenges.

   Wie wil meedoen aan de dagelijkse challenges, maakt eerst een speler: naam + avatar (speler/index.html).
   Pas dan komt je score in de highscorelijst; tot die tijd blijft hij op de telefoon staan en gaat hij alsnog mee
   zodra je speler er is (ook offline gespeeld gaat later mee).

   Database (zelfde Firebase als Samen), openbaar te lezen, zonder namen van groepen of iets geheims:
     /h/<spel>/<datum>/<speler-id> = { naam, av (korte avatar-code), s (score), x (korte uitleg), t (servertijd) }
   Alleen je eerste uitslag van een dag telt: de regels staan overschrijven niet toe.

   window.W2Speler = { get, id, set, naamOk }
   window.W2Scores = { SPELLEN, meld, inhalen, haal, week, mijn, regelsOntbreken }
   In node (tests): module.exports = { maak } met maak({ url, fetch, opslag }) → { speler, scores }. */
(function (root) {
  'use strict';
  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const SKEY = 'w2-speler', HKEY = 'w2-scores';

  const SPELLEN = {
    wereldprik: { naam: 'Wereldprik', titel: 'Puzzel van de dag', href: 'wereldprik/index.html#dag', max: 1000, kleur: '#ff6b4a', emoji: '🌍' },
    kunstkamer: { naam: 'Kunstkamer', titel: 'Kraak van de dag', href: 'kunstkamer/index.html#kraak', max: 1000, kleur: '#e2b84a', emoji: '🖼️' },
    // Woord van de dag: geraden in 1 beurt = 600 … in 6 beurten = 100, niet geraden = 0; bij gelijke score wint wie eerst was
    dagwoord: { naam: 'Woord van de dag', titel: 'Woord van de dag', href: 'dagwoord/index.html', max: 600, kleur: '#d4a72c', emoji: '🔤' }
  };

  const pad = n => String(n).padStart(2, '0');
  const vandaag = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const plusDagen = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d) + n * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const datumOk = s => /^20\d\d-\d\d-\d\d$/.test(String(s || ''));

  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    };
  }
  function nieuwId() {
    const c = (root.crypto || globalThis.crypto), a = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; });
    return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  }

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag();
    const avx = () => env.avatar || root.W2AVATAR || null;
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);

    // ---------------------------------------------------------------- speler
    const naamSchoon = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    const naamOk = n => naamSchoon(n).length >= 2;
    function ruw() { const s = O.get(SKEY, null); return s && typeof s === 'object' ? s : {}; }
    function id() {
      const s = ruw();
      if (/^[a-z0-9]{16}$/.test(s.id || '')) return s.id;
      s.id = nieuwId(); O.set(SKEY, s); return s.id;
    }
    /** Je speler, of null als je nog geen naam hebt gekozen. */
    function get() {
      const s = ruw();
      if (!naamOk(s.naam)) return null;
      return { id: id(), naam: naamSchoon(s.naam), av: avx() ? avx().fix(s.av) : s.av };
    }
    function set(v) {
      const s = ruw();
      if (!naamOk(v && v.naam)) throw new Error('Kies een naam van minstens 2 tekens.');
      s.naam = naamSchoon(v.naam);
      s.av = avx() ? avx().fix(v.av) : v.av;
      s.id = /^[a-z0-9]{16}$/.test(s.id || '') ? s.id : nieuwId();
      s.sinds = s.sinds || Date.now();
      O.set(SKEY, s);
      try { localStorage.setItem('w2-name', s.naam); } catch (e) {}   // zelfde naam als in de spellen
      return get();
    }
    const speler = { get, id, set, naamOk, naamSchoon };

    // ---------------------------------------------------------------- scores
    function st() { const s = O.get(HKEY, null) || {}; s.mijn = s.mijn || {}; return s; }
    /** Jouw uitslag van een dag: { s, x, gemeld } of null. */
    function mijn(spel, datum) { const s = st(); return (s.mijn[spel] || {})[datum || vandaag()] || null; }

    /** Uitslag van een dagelijkse challenge melden. De eerste van de dag telt; daarna verandert er niets. */
    async function meld(spel, datum, score, uitleg) {
      if (!SPELLEN[spel] || !datumOk(datum)) return false;
      const s = st();
      s.mijn[spel] = s.mijn[spel] || {};
      if (!s.mijn[spel][datum]) {
        s.mijn[spel][datum] = { s: Math.max(0, Math.min(100000, Math.round(+score || 0))), x: String(uitleg || '').slice(0, 100), gemeld: false, op: Date.now() };
        O.set(HKEY, s);
      }
      try { await inhalen(); } catch (e) {}
      return true;
    }

    /** Alles wat nog niet in de highscorelijst staat alsnog versturen (alleen met een speler, alleen de laatste 7 dagen). */
    async function inhalen() {
      const ik = get();
      if (!ik) return { verstuurd: 0, wacht: aantalWacht(), speler: false };
      const s = st(), grens = plusDagen(vandaag(), -6);
      let verstuurd = 0;
      for (const spel of Object.keys(s.mijn)) {
        for (const [datum, r] of Object.entries(s.mijn[spel])) {
          if (r.gemeld || datum < grens) continue;
          const pad = url() + '/h/' + spel + '/' + datum + '/' + ik.id + '.json';
          const body = { naam: ik.naam, av: avx() ? avx().code(ik.av) : '', s: r.s, t: { '.sv': 'timestamp' } };
          if (r.x) body.x = r.x;
          let res;
          try { res = await F(pad, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
          catch (e) { O.set(HKEY, s); return { verstuurd, wacht: aantalWacht(), offline: true, speler: true }; }
          if (res.ok) { r.gemeld = true; verstuurd++; s.regels = false; continue; }
          // Stond er al iets (eerder verstuurd, alleen het antwoord kwam niet aan)? Dan is het goed.
          try { const g = await F(pad); if (g.ok && await g.json()) { r.gemeld = true; continue; } } catch (e) {}
          if (res.status === 401 || res.status === 403) s.regels = true;
        }
      }
      O.set(HKEY, s);
      return { verstuurd, wacht: aantalWacht(), speler: true, regels: !!s.regels };
    }
    function aantalWacht() {
      const s = st(), grens = plusDagen(vandaag(), -6); let n = 0;
      for (const spel of Object.keys(s.mijn)) for (const [d, r] of Object.entries(s.mijn[spel])) if (!r.gemeld && d >= grens) n++;
      return n;
    }
    const regelsOntbreken = () => !!st().regels;

    const cache = {};
    /** Highscorelijst van één dag: [{ id, naam, av, s, x, t, ik, plek }], hoogste eerst (gelijk: wie eerst was). */
    async function haal(spel, datum, opts) {
      datum = datum || vandaag();
      const k = spel + '/' + datum;
      if (!(opts && opts.vers) && cache[k] && Date.now() - cache[k].op < 20000) return cache[k].lijst;
      const r = await F(url() + '/h/' + spel + '/' + datum + '.json', { cache: 'no-store' });
      if (!r.ok) { const e = new Error('Firebase (' + r.status + ')'); e.status = r.status; throw e; }
      const data = (await r.json()) || {};
      const mijnId = id();
      const lijst = Object.entries(data)
        .filter(([pid, v]) => /^[a-z0-9]{16}$/.test(pid) && v && typeof v.naam === 'string' && typeof v.s === 'number')
        .map(([pid, v]) => ({ id: pid, naam: naamSchoon(v.naam) || '?', av: avx() ? avx().uitCode(v.av) : v.av, s: v.s, x: typeof v.x === 'string' ? v.x : '', t: +v.t || 0, ik: pid === mijnId }))
        .sort((a, b) => b.s - a.s || a.t - b.t);
      let plek = 0, vorige = null;
      lijst.forEach((m, i) => { if (m.s !== vorige) { plek = i + 1; vorige = m.s; } m.plek = plek; });
      cache[k] = { op: Date.now(), lijst };
      return lijst;
    }

    /** Stand over 7 dagen tot en met eind: [{ id, naam, av, totaal, dagen, winst, ik }], meeste punten eerst. */
    async function week(spel, eind, opts) {
      eind = eind || vandaag();
      const dagen = Array.from({ length: 7 }, (_, i) => plusDagen(eind, -i));
      const lijsten = await Promise.all(dagen.map(d => haal(spel, d, opts).catch(() => [])));
      const mensen = {};
      lijsten.forEach((L, i) => L.forEach(m => {
        const p = mensen[m.id] || (mensen[m.id] = { id: m.id, naam: m.naam, av: m.av, totaal: 0, dagen: 0, winst: 0, ik: m.ik, laatst: '' });
        p.totaal += m.s; p.dagen++;
        if (m.plek === 1) p.winst++;
        if (dagen[i] > p.laatst) { p.laatst = dagen[i]; p.naam = m.naam; p.av = m.av; }
      }));
      return Object.values(mensen).sort((a, b) => b.totaal - a.totaal || b.winst - a.winst);
    }

    const scores = { SPELLEN, meld, inhalen, haal, week, mijn, regelsOntbreken, aantalWacht, vandaag, plusDagen };
    return { speler, scores };
  }

  const api = { maak, SPELLEN };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    const m = maak({});
    root.W2Speler = m.speler;
    root.W2Scores = m.scores;
    if (root.addEventListener) root.addEventListener('online', () => { m.scores.inhalen().catch(() => {}); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
