/* W2 Apps — Filmscore: de cijfers van IMDb, Rotten Tomatoes en Metacritic in één keer (idee van Julian).
   Gegevens komen van OMDb (omdbapi.com): via het tussenstation van Wouter (code W2AI:… uit Instellingen › Claude)
   of met een eigen gratis OMDb-sleutel. Ontbreekt Rotten Tomatoes of Metacritic daar, dan vullen we aan uit Wikidata.
   Dit bestand: het rekenwerk (ook voor de tests in node). */
(function (root) {
  'use strict';

  const num = s => { const n = parseFloat(String(s == null ? '' : s).replace(',', '.')); return isFinite(n) ? n : null; };
  const leeg = v => v == null || v === '' || v === 'N/A';

  /** Cijfers uit een OMDb-antwoord. {imdb: 7.8, stemmen: 123456, rt: 87, mc: 74} (null als het ontbreekt). */
  function cijfers(j) {
    const r = { imdb: null, stemmen: null, rt: null, mc: null };
    if (!j) return r;
    if (!leeg(j.imdbRating)) r.imdb = num(j.imdbRating);
    if (!leeg(j.imdbVotes)) r.stemmen = parseInt(String(j.imdbVotes).replace(/[^0-9]/g, ''), 10) || null;
    if (!leeg(j.Metascore)) r.mc = num(j.Metascore);
    for (const x of j.Ratings || []) uitRating(r, x);
    return r;
  }
  /** Eén cijfer uit de lijst Ratings (IMDb en Metacritic alleen als ze er nog niet waren). */
  function uitRating(r, x) {
    const v = String(x.Value || '');
    if (x.Source === 'Internet Movie Database' && r.imdb == null) r.imdb = num(v.split('/')[0]);
    else if (x.Source === 'Rotten Tomatoes') r.rt = num(v.replace('%', ''));
    else if (x.Source === 'Metacritic' && r.mc == null) r.mc = num(v.split('/')[0]);
  }
  /** Samen-score 0–100: gemiddelde van IMDb (×10) en Rotten Tomatoes; zonder een van beide de ander, met Metacritic als
      reserve. null als er niets is. */
  function samen(c) {
    const d = [];
    if (c.imdb != null) d.push(c.imdb * 10);
    if (c.rt != null) d.push(c.rt);
    if (!d.length && c.mc != null) d.push(c.mc);
    return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : null;
  }
  function oordeel(s) {
    if (s == null) return { tekst: 'Nog geen cijfers', kleur: 'grijs' };
    if (s >= 85) return { tekst: 'Topper', kleur: 'top' };
    if (s >= 75) return { tekst: 'Aanrader', kleur: 'goed' };
    if (s >= 65) return { tekst: 'Prima', kleur: 'ok' };
    if (s >= 50) return { tekst: 'Twijfelgeval', kleur: 'twijfel' };
    return { tekst: 'Laat maar liggen', kleur: 'slecht' };
  }
  /** Lijkt IMDb en Rotten Tomatoes het oneens? (critici vs publiek) */
  function oneens(c) {
    if (c.imdb == null || c.rt == null) return '';
    const d = c.rt - c.imdb * 10;
    if (d >= 25) return 'De critici zijn veel enthousiaster dan het publiek.';
    if (d <= -25) return 'Het publiek vindt hem veel beter dan de critici.';
    return '';
  }
  const kort = n => n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mln' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(n);

  /** Zoektekst → {titel, jaar}. "Dune 2021" en "Dune (2021)" geven jaar 2021. */
  function leesZoek(s) {
    const t = String(s || '').trim().replace(/\s+/g, ' ');
    const m = /^(.*?)[\s(]+((?:19|20)\d\d)\)?$/.exec(t);
    // alleen een echt jaartal (dus niet "Blade Runner 2049")
    if (m && m[1].trim().length >= 1 && +m[2] <= new Date().getFullYear() + 2) return { titel: m[1].trim(), jaar: m[2] };
    return { titel: t, jaar: '' };
  }
  const SOORT = { movie: 'Film', series: 'Serie', episode: 'Aflevering', game: 'Game' };
  /** Eén titel uit een OMDb-antwoord (zoekresultaat of volledig). */
  function titel(j) {
    const c = cijfers(j);
    const veld = v => (leeg(v) ? '' : v);
    return {
      id: j.imdbID, titel: j.Title || '', jaar: j.Year || '', soort: j.Type || '', poster: leeg(j.Poster) ? '' : String(j.Poster),
      genre: veld(j.Genre), duur: veld(j.Runtime), regie: veld(j.Director),
      spelers: veld(j.Actors), plot: veld(j.Plot), land: veld(j.Country),
      seizoenen: veld(j.totalSeasons), keuring: veld(j.Rated),
      c, s: samen(c)
    };
  }
  const imdbUrl = id => 'https://www.imdb.com/title/' + encodeURIComponent(id) + '/';
  const rtUrl = t => 'https://www.rottentomatoes.com/search?search=' + encodeURIComponent(t);
  /** Foutmelding van OMDb of het tussenstation in gewoon Nederlands. */
  function foutTekst(status, j, viaCode) {
    const e = (j && (j.Error || (j.error && j.error.message))) || '';
    const type = j && j.error && j.error.type;
    if (type === 'w2_limiet') return e;
    if (Object.prototype.hasOwnProperty.call(TYPE_FOUT, type)) return TYPE_FOUT[type];
    return omdbFout(status, e, viaCode);
  }
  /** Foutmeldingen van het tussenstation van Wouter. */
  const TYPE_FOUT = {
    w2_geen_filmsleutel: 'Het tussenstation van Wouter heeft nog geen filmsleutel. Vul zelf een gratis OMDb-sleutel in (tandwiel).',
    w2_code: 'De code van Wouter klopt niet. Kijk hem na bij Instellingen › Claude.',
  };
  /** Foutmeldingen van OMDb zelf, in gewone taal. */
  function omdbFout(status, e, viaCode) {
    if (/not found/i.test(e)) return 'Niets gevonden. Probeer de Engelse titel, of zonder jaartal.';
    if (/too many results/i.test(e)) return 'Te veel gevonden: typ wat meer van de titel.';
    if (/invalid api key|no api key/i.test(e) || status === 401) return viaCode ? 'Het tussenstation van Wouter heeft geen geldige filmsleutel.' : 'Je OMDb-sleutel klopt niet (of is nog niet geactiveerd via de mail).';
    if (/limit/i.test(e)) return 'De daglimiet van OMDb is bereikt. Morgen kan het weer.';
    if (status === 404) return viaCode ? 'Het tussenstation van Wouter is (nog) niet bereikbaar.' : 'OMDb is niet bereikbaar.';
    return e || 'Er ging iets mis (' + status + ').';
  }

  // ------------------------------------------------------------------ aanvulling uit Wikidata
  // OMDb heeft bij series en nieuwere films vaak geen Rotten Tomatoes (en soms geen Metacritic). Wikidata (open gegevens,
  // mag vanuit de browser) heeft ze vaak wel: eigenschap P444 'review score' met P447 'review score by' = Rotten Tomatoes
  // (Q105584) of Metacritic (Q150248), P585 de datum en P459 het soort score. We zoeken op het IMDb-nummer (P345).
  const WD_RT = 'Q105584', WD_MC = 'Q150248';
  const WD_SPARQL = 'https://query.wikidata.org/sparql';
  const imdbOk = id => /^tt\d{5,10}$/.test(String(id || ''));
  /** De SPARQL-vraag voor één IMDb-nummer. */
  function wikidataVraag(id) {
    if (!imdbOk(id)) throw new Error('geen IMDb-nummer');
    return 'SELECT ?score ?door ?datum ?methode WHERE {\n' +
      '  ?film wdt:P345 "' + id + '"; p:P444 ?st.\n' +
      '  ?st ps:P444 ?score; pq:P447 ?door; wikibase:rank ?rang.\n' +
      '  FILTER(?door IN (wd:' + WD_RT + ', wd:' + WD_MC + ') && ?rang != wikibase:DeprecatedRank)\n' +
      '  OPTIONAL { ?st pq:P585 ?datum. }\n' +
      '  OPTIONAL { ?st pq:P459 ?m. ?m rdfs:label ?methode. FILTER(LANG(?methode) = "en") }\n' +
      '}';
  }
  const wikidataUrl = id => WD_SPARQL + '?format=json&query=' + encodeURIComponent(wikidataVraag(id));
  /** Eén waarde: Rotten Tomatoes alleen als percentage ('88%'; niet het gemiddelde '7.6/10'), Metacritic als '75/100'
      of los getal. Publieks-/gebruikersscores tellen niet (wij tonen het oordeel van critici). */
  function wdWaarde(soort, tekst, methode) {
    if (/audience|popcorn|user|verified/i.test(methode || '')) return null;
    const t = String(tekst || '').trim();
    let m = null;
    if (soort === 'rt') m = /^(\d{1,3}(?:[.,]\d+)?)\s*%$/.exec(t);
    else m = /^(\d{1,3})\s*(?:\/\s*100)?$/.exec(t);
    if (!m) return null;
    const n = Math.round(parseFloat(m[1].replace(',', '.')));
    return n >= 0 && n <= 100 ? n : null;
  }
  /** Het SPARQL-antwoord (JSON) → {rt, mc}: per site de nieuwste geldige score (P585), null als hij ontbreekt. */
  function uitWikidata(j) {
    const r = { rt: null, mc: null }, wanneer = { rt: null, mc: null };
    const rijen = (j && j.results && j.results.bindings) || [];
    for (const b of rijen) {
      const door = String((b.door && b.door.value) || '').split('/').pop();
      const soort = door === WD_RT ? 'rt' : door === WD_MC ? 'mc' : '';
      if (!soort) continue;
      const v = wdWaarde(soort, b.score && b.score.value, b.methode && b.methode.value);
      if (v == null) continue;
      const d = (b.datum && b.datum.value) || '';
      if (wanneer[soort] == null || d > wanneer[soort]) { r[soort] = v; wanneer[soort] = d; }
    }
    return r;
  }
  /** Ophalen bij Wikidata. fetchFn = fetch (in de tests een nep). Geeft {rt, mc}; gooit bij een netwerkfout. */
  async function haalWikidata(id, fetchFn, signal) {
    const r = await fetchFn(wikidataUrl(id), { signal });
    if (!r.ok) throw new Error('Wikidata gaf fout ' + r.status);
    return uitWikidata(await r.json());
  }
  /** Moet deze titel nog langs Wikidata? (RT of Metacritic ontbreekt en we keken nog niet.) */
  const wikidataNodig = d => Boolean(d && d.c && imdbOk(d.id) && !d.wd && (d.c.rt == null || d.c.mc == null));
  /** Titel aangevuld met wat OMDb niet had; c.via zegt welke cijfers uit Wikidata komen. d.wd = wanneer gekeken. */
  function aanvullen(d, wd, nu) {
    const c = Object.assign({}, d.c), via = Object.assign({}, c.via || {});
    ['rt', 'mc'].forEach(k => { if (c[k] == null && wd && wd[k] != null) { c[k] = wd[k]; via[k] = 'wikidata'; } });
    if (Object.keys(via).length) c.via = via;
    return Object.assign({}, d, { c, s: samen(c), wd: nu || Date.now() });
  }

  const api = { cijfers, samen, oordeel, oneens, kort, leesZoek, titel, imdbUrl, rtUrl, foutTekst, SOORT,
    wikidataVraag, wikidataUrl, uitWikidata, haalWikidata, wikidataNodig, aanvullen };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FILM = api;
})(typeof window !== 'undefined' ? window : globalThis);
