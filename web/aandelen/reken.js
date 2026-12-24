/* Aandelen (Persoonlijk): de rekenkant, los van de pagina. Werkt ook in node (tests/aandelen.test.js).
   - Posities: aankopen, verkopen en dividend per aandeel; gemiddelde aankoopprijs (gemiddelde-kostenmethode),
     inleg, gerealiseerd en ongerealiseerd resultaat, ook in euro's (met de wisselkoers van toen als je die invulde).
   - Valuta: wisselkoersen zoals de ECB ze geeft (1 EUR = x USD). Pence (GBp) en dergelijke worden ponden.
   - Portefeuille: totale waarde, resultaat, vandaag, verdeling per aandeel, soort of valuta.
   - Koersantwoorden lezen: Yahoo Finance (grafiek en zoeken), CoinGecko (crypto) en Frankfurter (ECB-wisselkoersen).
   - Adressen voor de koersbronnen: daar staat alleen het symbool in, nooit aantallen of bedragen.
   Alles hier is zonder pagina en zonder internet. */
(function (root) {
  'use strict';

  const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
  const rond = (x, n) => { const f = Math.pow(10, n == null ? 2 : n); return Math.round(x * f) / f; };

  /** "1.234,56", "1234.56", "€ 12,5" → getal (of null). Een komma is de decimaal; een punt ook als er geen komma is
      en er geen drie cijfers achter staan. */
  function getal(s) {
    if (typeof s === 'number') return num(s);
    let t = String(s == null ? '' : s).replace(/[€$£\s\u00a0]/g, '').replace(/^\+/, '');
    if (!t) return null;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if (!/^-?\d*\.?\d+$/.test(t)) return null;
    return num(parseFloat(t));
  }

  // ------------------------------------------------------------------ valuta
  // Koersen die in centen staan: Londen (GBp/GBX), Johannesburg (ZAc), Tel Aviv (ILA).
  const CENTEN = { GBp: 'GBP', GBX: 'GBP', ZAc: 'ZAR', ILA: 'ILS' };
  /** Koers in centen → koers in de hele munt: { p, valuta }. */
  function heleMunt(p, valuta) {
    const v = String(valuta || 'EUR');
    if (CENTEN[v]) return { p: p == null ? p : p / 100, valuta: CENTEN[v] };
    return { p, valuta: v.toUpperCase() };
  }
  /** Bedrag in een munt → euro's. koersen = { USD: 1.08, … } (1 EUR = 1,08 USD). Onbekende munt: null. */
  function naarEur(bedrag, valuta, koersen) {
    if (bedrag == null || !isFinite(bedrag)) return null;
    const h = heleMunt(bedrag, valuta);
    if (h.valuta === 'EUR') return h.p;
    const k = koersen && koersen[h.valuta];
    return k > 0 ? h.p / k : null;
  }

  // Munt bij het achtervoegsel van een Yahoo-symbool (ASML.AS → EUR); zonder achtervoegsel is het meestal Amerikaans.
  const BEURS_MUNT = { AS: 'EUR', BR: 'EUR', PA: 'EUR', DE: 'EUR', F: 'EUR', MI: 'EUR', MC: 'EUR', LS: 'EUR', VI: 'EUR', HE: 'EUR', IR: 'EUR',
    L: 'GBP', SW: 'CHF', ST: 'SEK', CO: 'DKK', OL: 'NOK', TO: 'CAD', AX: 'AUD', T: 'JPY', HK: 'HKD' };
  /** Gok van de munt bij een symbool, voor als de koers (nog) niet op te halen is. */
  function raadValuta(symbool) {
    const s = String(symbool || '').toUpperCase();
    let m = /-([A-Z]{3})$/.exec(s);
    if (m) return m[1];
    m = /^[A-Z]{3}([A-Z]{3})=X$/.exec(s);
    if (m) return m[1];
    m = /\.([A-Z]{1,2})$/.exec(s);
    return (m && BEURS_MUNT[m[1]]) || 'USD';
  }

  // ------------------------------------------------------------------ posities
  const SOORTEN = { koop: 1, verkoop: 1, dividend: 1 };
  /** Transacties op datum (en binnen een dag in de volgorde waarin je ze invoerde). */
  function opVolgorde(tx) {
    return (tx || []).map((t, i) => ({ t, i })).filter(x => x.t && SOORTEN[x.t.soort])
      .sort((a, b) => String(a.t.datum || '').localeCompare(String(b.t.datum || '')) || a.i - b.i).map(x => x.t);
  }
  /** Euro's van een bedrag in de munt van het aandeel: met de wisselkoers van de transactie (wk: 1 EUR = wk munt), anders die van nu. */
  function eurVan(bedrag, valuta, wk, koersen) {
    if (wk > 0) return heleMunt(bedrag, valuta).p / wk;
    return naarEur(bedrag, valuta, koersen);
  }
  /** Eén koop/verkoop/dividend verwerken in de stand s (gemiddelde-kostenmethode). */
  function stap(s, t, valuta, koersen) {
    const a = Math.abs(getal(t.aantal) || 0), p = getal(t.prijs) || 0, k = Math.abs(getal(t.kosten) || 0), wk = getal(t.wk);
    const eur = x => eurVan(x, valuta, wk, koersen);
    if (t.soort === 'koop') {
      if (!a) return;
      const bedrag = a * p + k, e = eur(bedrag);
      s.aantal += a; s.inleg += bedrag; s.ingelegd += bedrag; s.kosten += k;
      if (e == null) s.eurOnbekend = true; else s.inlegEur += e;
    } else if (t.soort === 'verkoop') {
      const n = Math.min(a, s.aantal);
      if (!n) return;
      const deel = n / s.aantal, kost = s.inleg * deel, kostEur = s.inlegEur * deel, opbrengst = n * p - k, e = eur(opbrengst);
      s.gerealiseerd += opbrengst - kost; s.kosten += k;
      if (e == null) s.eurOnbekend = true; else s.gerealiseerdEur += e - kostEur;
      s.aantal -= n; s.inleg -= kost; s.inlegEur -= kostEur;
      if (s.aantal < 1e-9) { s.aantal = 0; s.inleg = 0; s.inlegEur = 0; }
    } else {
      // dividend: het bedrag dat je kreeg (bedrag, of aantal × prijs per stuk), min kosten/belasting
      const bedrag = (getal(t.bedrag) != null ? getal(t.bedrag) : a * p) - k, e = eur(bedrag);
      s.dividend += bedrag;
      if (e == null) s.eurOnbekend = true; else s.dividendEur += e;
    }
  }
  /** De stand van één aandeel uit zijn transacties. Bedragen in de munt van het aandeel én in euro's. */
  function positie(transacties, valuta, koersen) {
    const s = { aantal: 0, inleg: 0, inlegEur: 0, ingelegd: 0, gerealiseerd: 0, gerealiseerdEur: 0, dividend: 0, dividendEur: 0, kosten: 0, eurOnbekend: false };
    const lijst = opVolgorde(transacties);
    for (const t of lijst) stap(s, t, valuta || 'EUR', koersen);
    s.gak = s.aantal ? s.inleg / s.aantal : null;
    s.eerste = (lijst.find(t => t.soort === 'koop') || {}).datum || '';
    s.n = lijst.length;
    return s;
  }

  // ------------------------------------------------------------------ koers van een aandeel
  /** Sleutel van een aandeel in de koersen: 'cg:bitcoin' voor CoinGecko, 'zelf:<id>' zonder koersbron, anders het symbool (hoofdletters). */
  const sleutel = a => (!a ? '' : a.bron === 'cg' ? 'cg:' + a.cg : a.bron === 'zelf' ? 'zelf:' + a.id : String(a.symbool || '').trim().toUpperCase());
  /** De koers om mee te rekenen: de nieuwste van opgehaald (q) en zelf ingevuld (z: {p, t}). */
  function koersVoor(a, q, z) {
    const zelf = z && z.p > 0 ? { p: z.p, vorige: null, valuta: a.valuta || 'EUR', t: z.t || 0, zelf: true } : null;
    const op = q && q.p > 0 ? q : null;
    if (!op) return zelf;
    if (zelf && zelf.t > (op.t || 0)) return zelf;
    return op;
  }

  /** Eén regel van de portefeuille: stand, koers, waarde en resultaat. */
  function waardeer(a, k, koersen) {
    const valuta = a.valuta || 'EUR', s = positie(a.transacties, valuta, koersen);
    const r = { a, s, k: k || null, p: null, waarde: null, waardeEur: null, resultaatEur: null, pct: null, dagEur: null, dagPct: null };
    if (!k) return r;
    const h = heleMunt(k.p, k.valuta || valuta), hv = k.vorige != null ? heleMunt(k.vorige, k.valuta || valuta).p : null;
    r.p = h.p;
    r.waarde = s.aantal * h.p;
    r.waardeEur = naarEur(r.waarde, h.valuta, koersen);
    if (r.waardeEur != null && !s.eurOnbekend) {
      r.resultaatEur = r.waardeEur - s.inlegEur;
      r.pct = s.inlegEur > 0 ? r.resultaatEur / s.inlegEur * 100 : null;
    }
    if (hv > 0) {
      r.dagPct = (h.p - hv) / hv * 100;
      r.dagEur = naarEur(s.aantal * (h.p - hv), h.valuta, koersen);
    }
    return r;
  }

  const KLEUREN = ['#4fd1a5', '#5aa9ff', '#ffc83d', '#ff7a59', '#b18cff', '#ff6fa8', '#7fe07a', '#ffa94d', '#4dd4e8', '#c9b38a'];
  const SOORT_NAAM = { aandeel: 'Aandelen', etf: "ETF's", fonds: 'Fondsen', crypto: 'Crypto', index: 'Indexen', grondstof: 'Grondstoffen', valuta: 'Valuta', anders: 'Overig' };
  /** Verdeling (in euro's) in stukken: de grootste `max` apart, de rest samen als "Overig". */
  function verdeling(regels, wat, max) {
    const per = new Map();
    for (const r of regels) {
      if (!(r.waardeEur > 0)) continue;
      const label = wat === 'soort' ? SOORT_NAAM[r.a.soort] || 'Overig' : wat === 'valuta' ? heleMunt(0, r.a.valuta || 'EUR').valuta : r.a.naam || r.a.symbool;
      per.set(label, (per.get(label) || 0) + r.waardeEur);
    }
    const totaal = [...per.values()].reduce((x, y) => x + y, 0);
    let stukken = [...per.entries()].map(([label, waarde]) => ({ label, waarde })).sort((x, y) => y.waarde - x.waarde);
    max = max || 6;
    if (stukken.length > max) {
      const rest = stukken.slice(max - 1).reduce((x, y) => x + y.waarde, 0);
      stukken = stukken.slice(0, max - 1).concat({ label: 'Overig', waarde: rest, overig: true });
    }
    return stukken.map((x, i) => Object.assign(x, { deel: totaal ? x.waarde / totaal : 0, kleur: x.overig ? '#6b7088' : KLEUREN[i % KLEUREN.length] }));
  }

  /** De hele portefeuille. koersen = { sleutel: {p, vorige, valuta, t} }, zelf = { sleutel: {p, t} }, fx = { USD: 1.08 }. */
  function portefeuille(posities, koersen, zelf, fx) {
    const regels = (posities || []).map(a => waardeer(a, koersVoor(a, (koersen || {})[sleutel(a)], (zelf || {})[sleutel(a)]), fx));
    const open = regels.filter(r => r.s.aantal > 0), dicht = regels.filter(r => r.s.aantal <= 0 && r.s.n);
    const t = { waardeEur: 0, inlegEur: 0, resultaatEur: 0, gerealiseerdEur: 0, dividendEur: 0, dagEur: 0, zonderKoers: 0, dagMet: 0 };
    for (const r of open) {
      if (r.waardeEur == null || r.resultaatEur == null) { t.zonderKoers++; continue; }
      t.waardeEur += r.waardeEur; t.inlegEur += r.s.inlegEur; t.resultaatEur += r.resultaatEur;
      if (r.dagEur != null) { t.dagEur += r.dagEur; t.dagMet++; }
    }
    for (const r of regels) { t.gerealiseerdEur += r.s.gerealiseerdEur; t.dividendEur += r.s.dividendEur; }
    t.pct = t.inlegEur > 0 ? t.resultaatEur / t.inlegEur * 100 : null;
    const begin = t.waardeEur - t.dagEur;
    t.dagPct = t.dagMet && begin > 0 ? t.dagEur / begin * 100 : null;
    t.totaalEur = t.resultaatEur + t.gerealiseerdEur + t.dividendEur;
    open.sort((x, y) => (y.waardeEur || 0) - (x.waardeEur || 0));
    return { regels: open, dicht, totaal: t, verdeling: wat => verdeling(open, wat) };
  }

  // ------------------------------------------------------------------ koersbronnen: adressen
  // Perioden voor de grafiek: Yahoo-range + interval, en dagen voor CoinGecko (gratis: hooguit 365 dagen terug).
  const PERIODEN = {
    dag: { naam: 'Dag', r: '1d', i: '5m', dagen: 1 },
    week: { naam: 'Week', r: '5d', i: '30m', dagen: 7 },
    maand: { naam: 'Maand', r: '1mo', i: '60m', dagen: 30 },
    jaar: { naam: 'Jaar', r: '1y', i: '1d', dagen: 365 },
    vijf: { naam: '5 jaar', r: '5y', i: '1wk', dagen: 0 }
  };
  const SYMBOOL = /^[A-Za-z0-9.^=\-]{1,24}$/;
  const CG_ID = /^[a-z0-9-]{1,60}$/;
  const geldig = s => SYMBOOL.test(String(s || ''));
  const YAHOO = 'https://query1.finance.yahoo.com/v8/finance/chart/';
  /** Grafiek + koers van één symbool, rechtstreeks bij Yahoo (alleen in de app, via de app zelf). */
  function yahooUrl(symbool, periode) {
    if (!geldig(symbool)) return '';
    const p = PERIODEN[periode] || PERIODEN.dag;
    return YAHOO + encodeURIComponent(symbool) + '?range=' + p.r + '&interval=' + p.i + '&includePrePost=false';
  }
  const yahooZoekUrl = q => 'https://query2.finance.yahoo.com/v1/finance/search?q=' + encodeURIComponent(String(q || '').trim().slice(0, 40)) +
    '&quotesCount=12&newsCount=0&listsCount=0&enableFuzzyQuery=false&lang=nl-NL&region=NL';
  /** Via het tussenstation van Wouter (code nodig): meerdere symbolen in één keer. */
  function stationUrl(basis, symbolen, periode) {
    const p = PERIODEN[periode] || PERIODEN.dag, s = (symbolen || []).filter(geldig).slice(0, 30);
    return basis + '/koers?s=' + s.map(encodeURIComponent).join(',') + '&r=' + p.r + '&i=' + p.i;
  }
  const stationZoekUrl = (basis, q) => basis + '/koers/zoek?q=' + encodeURIComponent(String(q || '').trim().slice(0, 40));
  const CG = 'https://api.coingecko.com/api/v3';
  const cgPrijsUrl = ids => CG + '/simple/price?ids=' + ids.filter(i => CG_ID.test(i)).join(',') + '&vs_currencies=eur&include_24hr_change=true&include_last_updated_at=true';
  const cgGrafiekUrl = (id, periode) => CG_ID.test(id) ? CG + '/coins/' + id + '/market_chart?vs_currency=eur&days=' + ((PERIODEN[periode] || PERIODEN.dag).dagen || 365) : '';
  const cgZoekUrl = q => CG + '/search?query=' + encodeURIComponent(String(q || '').trim().slice(0, 40));
  /** ECB-wisselkoersen (Frankfurter): 1 EUR = x munt. */
  const fxUrl = valuta => 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=' + [...new Set(valuta)].filter(v => /^[A-Z]{3}$/.test(v) && v !== 'EUR').join(',');

  // ------------------------------------------------------------------ koersbronnen: antwoorden lezen
  const SOORT_YAHOO = { EQUITY: 'aandeel', ETF: 'etf', MUTUALFUND: 'fonds', CRYPTOCURRENCY: 'crypto', INDEX: 'index', FUTURE: 'grondstof', CURRENCY: 'valuta' };
  /** Yahoo-grafiek → { p, vorige, valuta, t, naam, beurs, soort, punten: [[ms, koers]…] } of null. */
  function uitYahoo(j) {
    const r = j && j.chart && Array.isArray(j.chart.result) ? j.chart.result[0] : null, m = r && r.meta;
    if (!m || !(num(m.regularMarketPrice) > 0)) return null;
    const ts = r.timestamp || [], c = (((r.indicators || {}).quote || [])[0] || {}).close || [];
    const punten = [];
    for (let i = 0; i < ts.length; i++) if (num(c[i]) != null) punten.push([ts[i] * 1000, c[i]]);
    const h = heleMunt(m.regularMarketPrice, m.currency), vorige = num(m.chartPreviousClose) != null ? m.chartPreviousClose : num(m.previousClose);
    const deel = CENTEN[m.currency] ? 100 : 1;
    return {
      p: h.p, vorige: vorige == null ? null : vorige / deel, valuta: h.valuta, t: (num(m.regularMarketTime) || 0) * 1000,
      naam: String(m.longName || m.shortName || m.symbol || ''), beurs: String(m.fullExchangeName || m.exchangeName || ''),
      soort: SOORT_YAHOO[m.instrumentType] || 'anders', punten: deel === 1 ? punten : punten.map(([t, v]) => [t, v / deel])
    };
  }
  /** Antwoord van het tussenstation: { data: { SYMBOOL: <Yahoo-grafiek> } } → { SYMBOOL: koers }, fouten apart. */
  function uitStation(j) {
    const uit = { koersen: {}, fouten: [] };
    const data = (j && j.data) || {};
    for (const s of Object.keys(data)) {
      const k = uitYahoo(data[s]);
      if (k) uit.koersen[s.toUpperCase()] = k; else uit.fouten.push(s);
    }
    return uit;
  }
  /** Yahoo-zoekresultaten → [{ symbool, naam, beurs, soort, bron: 'yahoo' }]. */
  function uitYahooZoek(j) {
    return ((j && j.quotes) || []).filter(q => q && geldig(q.symbol) && SOORT_YAHOO[q.quoteType])
      .map(q => ({ symbool: q.symbol, naam: String(q.longname || q.shortname || q.symbol), beurs: String(q.exchDisp || q.exchange || ''), soort: SOORT_YAHOO[q.quoteType], bron: 'yahoo' }));
  }
  /** CoinGecko-prijzen → { 'cg:id': koers }. */
  function uitCgPrijs(j) {
    const uit = {};
    for (const id of Object.keys(j || {})) {
      const x = j[id] || {}, p = num(x.eur), ch = num(x.eur_24h_change);
      if (!(p > 0)) continue;
      uit['cg:' + id] = { p, vorige: ch != null ? p / (1 + ch / 100) : null, valuta: 'EUR', t: (num(x.last_updated_at) || 0) * 1000, soort: 'crypto' };
    }
    return uit;
  }
  const uitCgGrafiek = j => ((j && j.prices) || []).filter(x => Array.isArray(x) && num(x[0]) != null && num(x[1]) != null).map(x => [x[0], x[1]]);
  const uitCgZoek = j => ((j && j.coins) || []).filter(c => c && CG_ID.test(c.id)).slice(0, 8)
    .map(c => ({ symbool: String(c.symbol || '').toUpperCase(), naam: String(c.name || c.id), beurs: 'Crypto', soort: 'crypto', bron: 'cg', cg: c.id }));
  /** Frankfurter → { USD: 1.08, … } of null. */
  function uitFx(j) {
    if (!j || !j.rates || typeof j.rates !== 'object') return null;
    const uit = {};
    for (const v of Object.keys(j.rates)) if (num(j.rates[v]) > 0) uit[v] = j.rates[v];
    return uit;
  }

  /** Verschil over de getoonde periode: van het begin (slot van daarvoor, of het eerste punt) tot het laatste punt. */
  function periodeVerschil(punten, vorige) {
    if (!punten || !punten.length) return null;
    const begin = vorige > 0 ? vorige : punten[0][1], eind = punten[punten.length - 1][1];
    return { begin, eind, verschil: eind - begin, pct: begin ? (eind - begin) / begin * 100 : null };
  }

  const api = {
    getal, rond, heleMunt, naarEur, raadValuta, positie, sleutel, koersVoor, waardeer, verdeling, portefeuille, KLEUREN, SOORT_NAAM,
    PERIODEN, geldig, yahooUrl, yahooZoekUrl, stationUrl, stationZoekUrl, cgPrijsUrl, cgGrafiekUrl, cgZoekUrl, fxUrl,
    uitYahoo, uitStation, uitYahooZoek, uitCgPrijs, uitCgGrafiek, uitCgZoek, uitFx, periodeVerschil
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Aandelen = api;
})(typeof window !== 'undefined' ? window : globalThis);
