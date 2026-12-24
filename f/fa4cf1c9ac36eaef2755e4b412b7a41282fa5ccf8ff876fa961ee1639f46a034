/* Aandelen: koersen ophalen. Werkt ook in node (tests/aandelen.test.js) doordat alles van buiten wordt meegegeven.
   Routes, van best naar minst:
   1. In de app: rechtstreeks bij Yahoo Finance via de app zelf (W2.page.get, vanaf native 30). Geen code nodig.
   2. Met een code van Wouter (Instellingen › Claude): via zijn tussenstation (/koers), ook in de webversie.
   Crypto (CoinGecko) en wisselkoersen (Frankfurter, ECB) mogen een webpagina altijd rechtstreeks ophalen.
   Er gaat alleen het symbool mee (en bij het tussenstation je code); nooit aantallen, bedragen of je portefeuille. */
(function (root) {
  'use strict';
  const A = typeof module === 'object' && module.exports ? require('./reken.js') : root.Aandelen;

  const TIJD = 15000;
  const FOUTEN = {
    'geen-internet': 'Geen internet. Je ziet de laatst bekende koersen.',
    'geen-bron': 'Koersen ophalen kan in de app, of met een code van Wouter (Instellingen › Claude). Je kunt altijd zelf een koers invullen.',
    'station-oud': 'Het tussenstation van Wouter kent koersen nog niet. Tot die tijd: zelf een koers invullen.',
    'code': 'Je code wordt niet herkend door het tussenstation (Instellingen › Claude).',
    'limiet': 'Even te veel gevraagd bij de koersbron. Probeer het zo nog eens.',
    'bron': 'De koersbron gaf geen antwoord. Probeer het zo nog eens.'
  };
  const fout = (code, extra) => Object.assign(new Error(FOUTEN[code] || FOUTEN.bron), { code }, extra || {});

  /** o: { fetch, page (url → {status, body, fout}) of null, code ({sub, code}) of null, proxyUrl, online () → bool } */
  function maakBron(o) {
    let appKan = !!o.page;
    const route = () => (appKan ? 'app' : o.code ? 'station' : null);

    async function haal(url, opts) {
      const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), TIJD);
      let r;
      try { r = await o.fetch(url, Object.assign({ cache: 'no-store' }, opts || {}, ctl ? { signal: ctl.signal } : {})); }
      catch (e) { throw fout(o.online && o.online() === false ? 'geen-internet' : 'bron'); }
      finally { if (t) clearTimeout(t); }
      const j = await r.json().catch(() => null);
      if (r.status === 429) throw fout('limiet');
      if (!r.ok && !j) throw fout('bron', { status: r.status });
      return { status: r.status, j };
    }
    /** Yahoo via de app. Een oude app (vóór native 30) zegt "niet toegestaan": dan het tussenstation. */
    async function viaApp(url) {
      const r = await o.page(url);
      if (r && r.status === 0 && /niet toegestaan|alleen in de app/.test(String(r.fout || ''))) { appKan = false; throw fout('geen-bron', { oud: true }); }
      if (!r || r.status === 0) throw fout(/internet/.test(String(r && r.fout)) ? 'geen-internet' : 'bron');
      if (r.status === 429) throw fout('limiet');
      try { return JSON.parse(r.body); } catch (e) { throw fout('bron'); }
    }
    async function viaStation(pad) {
      const { status, j } = await haal(o.proxyUrl(o.code.sub) + pad, { headers: { 'x-w2-code': o.code.code } });
      if (status === 401) throw fout('code');
      if (status === 404 && j && j.error && j.error.type === 'not_found_error') throw fout('station-oud');
      if (status >= 400) throw fout('bron', { status });
      return j;
    }

    /** Maximaal n tegelijk. */
    async function perStuk(lijst, n, f) {
      const uit = [];
      for (let i = 0; i < lijst.length; i += n) uit.push(...await Promise.all(lijst.slice(i, i + n).map(x => f(x).catch(e => e))));
      return uit;
    }

    /** Yahoo-koersen (dag) voor een lijst symbolen: { koersen: {SYMBOOL: k}, fouten: [symbool] }. */
    async function yahoo(symbolen, periode) {
      const s = [...new Set(symbolen.filter(A.geldig).map(x => x.toUpperCase()))];
      const uit = { koersen: {}, fouten: [] };
      if (!s.length) return uit;
      if (route() === 'app') {
        const res = await perStuk(s, 4, x => viaApp(A.yahooUrl(x, periode)));
        if (appKan || !o.code) {
          const eersteFout = res.find(r => r instanceof Error);
          if (eersteFout && res.every(r => r instanceof Error)) throw eersteFout;
          res.forEach((r, i) => { const k = r instanceof Error ? null : A.uitYahoo(r); if (k) uit.koersen[s[i]] = k; else uit.fouten.push(s[i]); });
          return uit;
        }
      }
      if (route() !== 'station') throw fout('geen-bron');
      for (let i = 0; i < s.length; i += 30) {
        const deel = A.uitStation(await viaStation(A.stationUrl('', s.slice(i, i + 30), periode)));
        Object.assign(uit.koersen, deel.koersen); uit.fouten.push(...deel.fouten);
      }
      return uit;
    }
    async function crypto(ids) {
      if (!ids.length) return {};
      const { status, j } = await haal(A.cgPrijsUrl(ids));
      if (status >= 400) throw fout(status === 429 ? 'limiet' : 'bron');
      return A.uitCgPrijs(j);
    }

    /** Koersen van alles in de lijst (aandelen, volglijst, markt). Geeft { koersen, fouten, melding, route }. */
    async function koersen(items) {
      const yh = items.filter(a => a.bron !== 'cg' && a.bron !== 'zelf').map(a => a.symbool);
      const cg = [...new Set(items.filter(a => a.bron === 'cg').map(a => a.cg))];
      const [y, c] = await Promise.allSettled([yahoo(yh, 'dag'), crypto(cg)]);
      const uit = { koersen: {}, fouten: [], meldingen: [], route: route() };
      if (y.status === 'fulfilled') { Object.assign(uit.koersen, y.value.koersen); uit.fouten.push(...y.value.fouten); }
      else if (yh.length) { uit.meldingen.push(y.reason); uit.fouten.push(...yh); }
      if (c.status === 'fulfilled') Object.assign(uit.koersen, c.value);
      else { uit.meldingen.push(c.reason); uit.fouten.push(...cg.map(i => 'cg:' + i)); }
      uit.melding = uit.meldingen.length ? uit.meldingen[0].message : '';
      uit.code = uit.meldingen.length ? uit.meldingen[0].code : '';
      return uit;
    }

    /** Grafiek van één aandeel: { punten, vorige, k }. */
    async function grafiek(a, periode) {
      if (a.bron === 'cg') {
        const { status, j } = await haal(A.cgGrafiekUrl(a.cg, periode));
        if (status >= 400) throw fout(status === 429 ? 'limiet' : 'bron');
        const punten = A.uitCgGrafiek(j);
        return { punten, vorige: null, k: null };
      }
      const r = await yahoo([a.symbool], periode), k = r.koersen[String(a.symbool).toUpperCase()];
      if (!k) throw fout('bron');
      return { punten: k.punten, vorige: periode === 'dag' ? k.vorige : null, k };
    }

    /** Zoeken op naam of symbool: Yahoo (als dat kan) en crypto. */
    async function zoek(q) {
      if (!String(q || '').trim()) return { resultaten: [], melding: '' };
      const yahooZoek = async () => {
        if (route() === 'app') { try { return A.uitYahooZoek(await viaApp(A.yahooZoekUrl(q))); } catch (e) { if (appKan || !o.code) throw e; } }
        if (route() === 'station') return A.uitYahooZoek(await viaStation(A.stationZoekUrl('', q)));
        throw fout('geen-bron');
      };
      const [y, c] = await Promise.allSettled([yahooZoek(), haal(A.cgZoekUrl(q)).then(r => A.uitCgZoek(r.j))]);
      const resultaten = (y.status === 'fulfilled' ? y.value : []).concat(c.status === 'fulfilled' ? c.value : []);
      return { resultaten, melding: y.status === 'rejected' ? y.reason.message : '', code: y.status === 'rejected' ? y.reason.code : '' };
    }

    /** Wisselkoersen (1 EUR = x munt): ECB via Frankfurter, anders Yahoo (EURUSD=X). */
    async function fx(valuta) {
      const v = [...new Set(valuta.map(x => A.heleMunt(0, x).valuta))].filter(x => x !== 'EUR' && /^[A-Z]{3}$/.test(x));
      if (!v.length) return {};
      try {
        const { status, j } = await haal(A.fxUrl(v)), r = A.uitFx(j);
        if (status < 400 && r && Object.keys(r).length) return r;
      } catch (e) { if (!route()) throw e; }
      if (!route()) throw fout('bron');
      const y = await yahoo(v.map(x => 'EUR' + x + '=X'), 'dag'), uit = {};
      v.forEach(x => { const k = y.koersen['EUR' + x + '=X']; if (k) uit[x] = k.p; });
      return uit;
    }

    return { route, koersen, grafiek, zoek, fx };
  }

  const api = { maakBron, FOUTEN };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AandelenKoers = api;
})(typeof window !== 'undefined' ? window : globalThis);
