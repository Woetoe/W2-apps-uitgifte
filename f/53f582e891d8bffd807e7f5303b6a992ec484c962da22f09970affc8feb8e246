/* W2 Apps — jouw speler (naam + avatar) en de highscores van de dagelijkse challenges.

   Wie wil meedoen aan de dagelijkse challenges, maakt eerst een speler: naam + avatar (speler/index.html).
   Pas dan komt je score in de highscorelijst; tot die tijd blijft hij op de telefoon staan en gaat hij alsnog mee
   zodra je speler er is (ook offline gespeeld gaat later mee).

   Database (zelfde Firebase als Samen), openbaar te lezen, zonder namen van groepen of iets geheims:
     /h/<spel>/<datum>/<speler-id> = { naam, av (korte avatar-code), s (score), x (korte uitleg), t (servertijd) }
   Alleen je eerste uitslag van een dag telt: de regels staan overschrijven niet toe.

   window.W2Speler = { get, id, set, naamOk, zoekOud, terugzetten }
   window.W2Scores = { SPELLEN, meld, inhalen, haal, week, mijn, regelsOntbreken }
   In node (tests): module.exports = { maak } met maak({ url, fetch, opslag }) → { speler, scores }. */
(function (root) {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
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
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e, 'opslaan'); } }
    };
  }
  function nieuwId() {
    const c = (root.crypto || globalThis.crypto), a = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; });
    return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  }

  const naamSchoon = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  const naamOk = n => naamSchoon(n).length >= 2;
  /** Highscorelijst uit de database: alleen geldige regels, hoogste eerst (gelijk: wie eerst was), met plek. */
  function lijstVan(data, mijnId, av) {
    const lijst = Object.entries(data && typeof data === 'object' ? data : {})
      .filter(([pid, v]) => /^[a-z0-9]{16}$/.test(pid) && v && typeof v.naam === 'string' && typeof v.s === 'number')
      .map(([pid, v]) => ({ id: pid, naam: naamSchoon(v.naam) || '?', av: av ? av.uitCode(v.av) : v.av, s: v.s, x: typeof v.x === 'string' ? v.x : '', t: +v.t || 0, ik: pid === mijnId }))
      .sort((a, b) => b.s - a.s || a.t - b.t);
    let plek = 0, vorige = null;
    lijst.forEach((m, i) => { if (m.s !== vorige) { plek = i + 1; vorige = m.s; } m.plek = plek; });
    return lijst;
  }
  /** Eén uitslag (m, op dag d in spel) bij de totaalstand van die persoon optellen; de nieuwste naam en avatar winnen. */
  function telMee(mensen, spel, d, m) {
    const p = mensen[m.id] || (mensen[m.id] = { id: m.id, naam: m.naam, av: m.av, totaal: 0, per: {}, dagenSet: {}, gespeeld: 0, winst: 0, ik: m.ik, laatst: '', t: 0 });
    p.totaal += m.s; p.per[spel] = (p.per[spel] || 0) + m.s; p.gespeeld++; p.dagenSet[d] = 1;
    if (m.plek === 1) p.winst++;
    if (d > p.laatst || (d === p.laatst && m.t > p.t)) { p.laatst = d; p.t = m.t; p.naam = m.naam; p.av = m.av; }
  }
  /** Totaalstand optellen uit de lijsten per challenge en dag (zie totaal hieronder). */
  function telTotaal(spellen, per, van, tot) {
    const mensen = {};
    per.forEach((dagen, i) => {
      const spel = spellen[i];
      for (const [d, L] of Object.entries(dagen)) {
        if (d > tot || (van && d < van)) continue;
        for (const m of L) telMee(mensen, spel, d, m);
      }
    });
    const lijst = Object.values(mensen).map(p => {
      const rest = Object.assign({}, p);
      delete rest.dagenSet; delete rest.t;
      return Object.assign(rest, { dagen: Object.keys(p.dagenSet).length });
    }).sort((a, b) => b.totaal - a.totaal || b.winst - a.winst || a.naam.localeCompare(b.naam));
    let plek = 0, vorige = null;
    lijst.forEach((m, i) => { if (m.totaal !== vorige) { plek = i + 1; vorige = m.totaal; } m.plek = plek; });
    return lijst;
  }
  /** Weekstand optellen uit de lijsten van zeven dagen (zie week hieronder). */
  function telWeek(dagen, lijsten) {
    const mensen = {};
    lijsten.forEach((L, i) => L.forEach(m => {
      const p = mensen[m.id] || (mensen[m.id] = { id: m.id, naam: m.naam, av: m.av, totaal: 0, dagen: 0, winst: 0, ik: m.ik, laatst: '' });
      p.totaal += m.s; p.dagen++;
      if (m.plek === 1) p.winst++;
      if (dagen[i] > p.laatst) { p.laatst = dagen[i]; p.naam = m.naam; p.av = m.av; }
    }));
    return Object.values(mensen).sort((a, b) => b.totaal - a.totaal || b.winst - a.winst);
  }

  // ---------------------------------------------------------------- speler
  /** Spelercode uit wat iemand plakt (spaties en hoofdletters mogen), of '' als het er geen is. */
  const codeUit = t => { const c = String(t || '').replace(/\s+/g, '').toLowerCase(); return /^[a-z0-9]{16}$/.test(c) ? c : ''; };
  const ONLINE = 70000;   // zo lang na het laatste teken van leven telt iemand in het kasteel als online

  function maakSpeler(O, avx, haal) {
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
      try { localStorage.setItem('w2-name', s.naam); } catch (e) { stil(e, 'opslaan'); }   // zelfde naam als in de spellen
      return get();
    }
    /** Een oude speler opzoeken met zijn spelercode: { id, naam, av }. Er verandert nog niets op dit toestel. */
    async function zoekOud(tekst) {
      const code = codeUit(tekst);
      if (!code) throw new Error('Een spelercode is 16 letters en cijfers.');
      if (get() && id() === code) throw new Error('Dit is al jouw speler.');
      let v;
      try { const r = await haal('/kas/on/' + code + '.json'); if (!r.ok) throw new Error('Firebase (' + r.status + ')'); v = await r.json(); }
      catch (e) { stil(e, 'oude speler'); throw new Error('Opzoeken lukte niet. Heb je internet?'); }
      if (!v || !naamOk(v.n)) throw new Error('Geen speler gevonden met deze code. Kijk hem nog eens na.');
      if (v.r && v.r !== 'weg' && Date.now() - (+v.t || 0) < ONLINE) throw new Error('Deze speler is nu online in het kasteel. Sluit W2 Apps op het andere toestel en probeer het over een minuut opnieuw.');
      return { id: code, naam: naamSchoon(v.n), av: avx() ? avx().uitCode(v.a) : v.a };
    }
    /** Dit toestel hoort voortaan bij de oude speler (uit zoekOud). De geheime sleutel hoort bij de vorige: die gaat weg. */
    function terugzetten(oud) {
      if (!oud || codeUit(oud.id) !== oud.id || !naamOk(oud.naam)) throw new Error('Geen geldige speler.');
      O.set(SKEY, { id: oud.id, naam: naamSchoon(oud.naam), av: avx() ? avx().fix(oud.av) : oud.av, sinds: Date.now() });
      if (id() !== oud.id) throw new Error('Bewaren lukte niet. Is het geheugen van je telefoon vol?');
      try { localStorage.setItem('w2-name', naamSchoon(oud.naam)); } catch (e) { stil(e, 'opslaan'); }
      return get();
    }
    return { get, id, set, naamOk, naamSchoon, zoekOud, terugzetten };
  }

  // ---------------------------------------------------------------- scores
  function maakScores(o) {
    const { env, O, F, url, avx, speler } = o, { get, id } = speler;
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
      try { await inhalen(); } catch (e) { stil(e, 'gegevens'); }
      return true;
    }

    /** Alles wat nog niet in de highscorelijst staat alsnog versturen (alleen met een speler, alleen de laatste 7 dagen). */
    const inhalen = () => inhalenNaar({ O, F, url, avx, env, get, st, aantalWacht });
    const aantalWacht = () => telWacht(st());
    const regelsOntbreken = () => !!st().regels;

    const cache = {};
    /** Highscorelijst van één dag: [{ id, naam, av, s, x, t, ik, plek }], hoogste eerst (gelijk: wie eerst was). */
    async function haal(spel, datum, opts) {
      datum = datum || vandaag();
      const k = spel + '/' + datum;
      if (!(opts && opts.vers) && cache[k] && Date.now() - cache[k].op < 20000) return cache[k].lijst;
      const r = await F(url() + '/h/' + spel + '/' + datum + '.json', { cache: 'no-store' });
      if (!r.ok) { const e = new Error('Firebase (' + r.status + ')'); e.status = r.status; throw e; }
      const lijst = maakLijst((await r.json()) || {});
      onthoudEigen(spel, datum, lijst);
      cache[k] = { op: Date.now(), lijst };
      return lijst;
    }
    /** Sta je er al in (gespeeld op een ander toestel)? Dan is dat je uitslag van die dag; een nieuwe poging telt niet meer. */
    function onthoudEigen(spel, datum, lijst) {
      const ik = lijst.find(m => m.ik);
      if (!ik || mijn(spel, datum)) return;
      const s = st();
      (s.mijn[spel] = s.mijn[spel] || {})[datum] = { s: ik.s, x: ik.x, gemeld: true, op: ik.t };
      O.set(HKEY, s);
    }
    const maakLijst = data => lijstVan(data, id(), avx());

    /** Alle dagen van één challenge in één keer: { datum: lijst }. Vult ook de cache van haal(). */
    async function alleDagen(spel, opts) {
      const k = spel + '/*';
      if (!(opts && opts.vers) && cache[k] && Date.now() - cache[k].op < 20000) return cache[k].dagen;
      const r = await F(url() + '/h/' + spel + '.json', { cache: 'no-store' });
      if (!r.ok) { const e = new Error('Firebase (' + r.status + ')'); e.status = r.status; throw e; }
      const data = (await r.json()) || {}, dagen = {}, op = Date.now();
      for (const [d, v] of Object.entries(data)) {
        if (!datumOk(d)) continue;
        dagen[d] = maakLijst(v);
        cache[spel + '/' + d] = { op, lijst: dagen[d] };
      }
      cache[k] = { op, dagen };
      return dagen;
    }

    /** Totaalstand over álle challenges samen, van datum `van` tot en met `tot` (van = null: sinds het begin).
        [{ id, naam, av, totaal, per: { spel: punten }, dagen, gespeeld, winst, ik, plek }], meeste punten eerst.
        Lukt één challenge niet (geen internet), dan gooit hij een fout: liever niets dan een halve stand.
        opts.spellen = ['wereldprik']: alleen die challenge(s) (zo maakt het scorebord ook "Altijd" per challenge). */
    async function totaal(van, tot, opts) {
      tot = tot || vandaag();
      const spellen = Object.keys(SPELLEN).filter(k => !(opts && opts.spellen) || opts.spellen.includes(k));
      const per = await Promise.all(spellen.map(spel => (van === tot
        ? haal(spel, tot, opts).then(L => ({ [tot]: L }))
        : alleDagen(spel, opts))));
      return telTotaal(spellen, per, van, tot);
    }

    /** Stand over 7 dagen tot en met eind: [{ id, naam, av, totaal, dagen, winst, ik }], meeste punten eerst. */
    async function week(spel, eind, opts) {
      eind = eind || vandaag();
      const dagen = Array.from({ length: 7 }, (_, i) => plusDagen(eind, -i));
      const lijsten = await Promise.all(dagen.map(d => haal(spel, d, opts).catch(() => [])));
      return telWeek(dagen, lijsten);
    }

    return { SPELLEN, meld, inhalen, haal, week, totaal, alleDagen, mijn, regelsOntbreken, aantalWacht, vandaag, plusDagen };
  }
  /** inhalen: zie maakScores. c = { O, F, url, avx, env, get, st, aantalWacht } */
  /** Het adres via het tussenstation van Wouter (als dat er is en er geen eigen adres is ingesteld). */
  const eigenUrl = async (env, pad) => (root.W2Eigen && !env.url ? root.W2Eigen.url(pad) : pad);
  /** Eén score versturen: 'ok', 'offline', 'stond' (stond er al), 'regels' (database weigert) of 'anders'. */
  async function stuurScore(c, pad, ik, r) {
    const { F, avx, env } = c;
    const body = { naam: ik.naam, av: avx() ? avx().code(ik.av) : '', s: r.s, t: { '.sv': 'timestamp' } };
    if (r.x) body.x = r.x;
    let res;
    try { res = await F(await eigenUrl(env, pad), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
    catch (e) { return 'offline'; }
    if (res.ok) { r.gemeld = true; return 'ok'; }
    // Stond er al iets (eerder verstuurd, alleen het antwoord kwam niet aan)? Dan is het goed.
    // Was dat van een ander toestel, dan telt die (eerste) uitslag, ook hier.
    try {
      const g = await F(pad), er = g.ok ? await g.json() : null;
      if (er) { r.gemeld = true; if (typeof er.s === 'number') { r.s = er.s; r.x = typeof er.x === 'string' ? er.x : ''; } return 'stond'; }
    } catch (e) { stil(e, 'gegevens'); }
    return res.status === 401 || res.status === 403 ? 'regels' : 'anders';
  }
  async function inhalenNaar(c) {
    const { url, get, st, aantalWacht } = c;
    const ik = get();
    if (!ik) return { verstuurd: 0, wacht: aantalWacht(), speler: false };
    const s = st(), grens = plusDagen(vandaag(), -6);
    let verstuurd = 0;
    for (const spel of Object.keys(s.mijn)) {
      for (const [datum, r] of Object.entries(s.mijn[spel])) {
        if (r.gemeld || datum < grens) continue;
        const uit = await stuurScore(c, url() + '/h/' + spel + '/' + datum + '/' + ik.id + '.json', ik, r);
        bewaarUit(c, spel, datum, r, uit);
        if (uit === 'offline') return { verstuurd, wacht: aantalWacht(), offline: true, speler: true };
        if (uit === 'ok') verstuurd++;
      }
    }
    return { verstuurd, wacht: aantalWacht(), speler: true, regels: !!st().regels };
  }
  /** Bewaren hoe het versturen ging. Eerst opnieuw lezen: tijdens het versturen kan er een andere uitslag bij zijn gekomen. */
  function bewaarUit(c, spel, datum, r, uit) {
    const s = c.st();
    (s.mijn[spel] = s.mijn[spel] || {})[datum] = r;
    if (uit === 'ok') s.regels = false;
    if (uit === 'regels') s.regels = true;
    c.O.set(HKEY, s);
  }
  function telWacht(s) {
    const grens = plusDagen(vandaag(), -6); let n = 0;
    for (const spel of Object.keys(s.mijn)) for (const [d, r] of Object.entries(s.mijn[spel])) if (!r.gemeld && d >= grens) n++;
    return n;
  }

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag();
    const avx = () => env.avatar || root.W2AVATAR || null;
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);

    const speler = maakSpeler(O, avx, pad => F(url() + pad, { cache: 'no-store' }));
    const scores = maakScores({ env, O, F, url, avx, speler });
    // Meteen bij het openen claimen (als de inlog aan staat), niet pas bij het eerste opslaan: zo is je kasteel zo kort
    // mogelijk 'vrij'. W2Eigen.q() vangt zelf alle fouten op en doet niets zolang de inlog uit staat.
    if (root.W2Eigen && !env.url && !env.fetch && speler.get()) setTimeout(() => { root.W2Eigen.q(); }, 0);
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
