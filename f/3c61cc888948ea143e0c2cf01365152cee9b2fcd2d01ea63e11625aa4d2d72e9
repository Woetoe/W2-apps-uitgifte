/* W2 Apps — Boekenscore: de cijfers van boekensites naast elkaar, net als Filmscore voor films (december 2026).
   Goodreads heeft geen openbare koppeling meer, dus de cijfers komen van:
     · Open Library (openlibrary.org): gemiddelde van lezers (op 5) + hoeveel mensen het willen lezen / gelezen hebben;
     · Google Books: gemiddelde van lezers (op 5).
   Beide zonder sleutel. Dit bestand: het rekenwerk (ook voor de tests in node). */
(function (root) {
  'use strict';

  const num = v => { const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : null; };
  const schoon = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  /** Voor het samenvoegen: titel zonder hoofdletters, leestekens en ondertitel. */
  const sleutelTitel = t => schoon(t).toLowerCase().split(/[:(]/)[0].normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const sleutelAuteur = a => { const w = schoon(a).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]+/g, ' ').trim().split(' '); return w[w.length - 1] || ''; };
  const https = u => u ? String(u).replace(/^http:\/\//, 'https://') : '';

  /** Eén boek uit een Open Library-zoekresultaat (search.json, docs[]). */
  const rij = v => v || [];
  const tekst = v => String(v || '');
  const tal = v => num(v) || 0;
  const eerste2 = l => schoon(rij(l).slice(0, 2).join(', '));
  /** Liefst een ISBN-13, anders de eerste die er is. */
  const olIsbn = l => rij(l).find(x => /^97[89]\d{10}$/.test(x)) || rij(l)[0] || '';
  const olCijfers = d => ({ score: num(d.ratings_average), stemmen: tal(d.ratings_count), wil: tal(d.want_to_read_count), gelezen: tal(d.already_read_count), key: tekst(d.key) });
  function vanOL(d) {
    if (!d || !d.title) return null;
    return {
      id: 'ol' + tekst(d.key).replace(/^\/works\//, '').toLowerCase(),
      titel: schoon(d.title), auteur: eerste2(d.author_name), jaar: d.first_publish_year ? String(d.first_publish_year) : '',
      blz: num(d.number_of_pages_median) || null, isbn: olIsbn(d.isbn),
      cover: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg' : '',
      ol: olCijfers(d),
      gb: null
    };
  }
  /** Eén boek uit een Google Books-antwoord (volumes, items[]). */
  function gbIsbn(ids) {
    const x = ids.find(i => i.type === 'ISBN_13') || ids.find(i => i.type === 'ISBN_10') || {};
    return x.identifier || '';
  }
  const gbCover = (l = {}) => https(l.thumbnail || l.smallThumbnail || '');
  const gbCijfers = (v, it) => ({ score: num(v.averageRating), stemmen: tal(v.ratingsCount), id: tekst(it.id), link: https(v.infoLink || '') });
  function vanGB(it) {
    const v = it && it.volumeInfo;
    if (!v || !v.title) return null;
    return {
      id: 'gb' + tekst(it.id).toLowerCase().replace(/[^a-z0-9_-]/g, ''),
      titel: schoon(v.title + (v.subtitle ? ': ' + v.subtitle : '')), auteur: eerste2(v.authors), jaar: tekst(v.publishedDate).slice(0, 4),
      blz: num(v.pageCount) || null, isbn: gbIsbn(rij(v.industryIdentifiers)), taal: v.language || '', genre: schoon(rij(v.categories).join(', ')),
      cover: gbCover(v.imageLinks || {}),
      plot: schoon(tekst(v.description).replace(/<[^>]+>/g, ' ')).slice(0, 700),
      ol: null,
      gb: gbCijfers(v, it)
    };
  }
  /** Zelfde boek? (titel + achternaam eerste schrijver, of zelfde ISBN) */
  const zelfde = (a, b) => (a.isbn && b.isbn && a.isbn === b.isbn) ||
    (sleutelTitel(a.titel) === sleutelTitel(b.titel) && (!a.auteur || !b.auteur || sleutelAuteur(a.auteur.split(',')[0]) === sleutelAuteur(b.auteur.split(',')[0])));

  /** Resultaten van beide bronnen samenvoegen tot één lijst (Open Library eerst: die heeft de meeste lezerscijfers). */
  function samenvoegen(olDocs, gbItems) {
    const uit = [];
    (olDocs || []).map(vanOL).filter(Boolean).forEach(b => { if (!uit.some(x => zelfde(x, b))) uit.push(b); });
    (gbItems || []).map(vanGB).filter(Boolean).forEach(g => {
      const x = uit.find(b => zelfde(b, g));
      if (!x) { uit.push(g); return; }
      x.gb = x.gb || g.gb;
      ['cover', 'plot', 'genre', 'taal', 'isbn', 'blz', 'jaar'].forEach(k => { if (!x[k] && g[k]) x[k] = g[k]; });
    });
    uit.forEach(b => { b.s = samen(b); });
    return uit;
  }

  /** Samen-score 0–100: gemiddelde van de bronnen (op 5, ×20), gewogen naar het aantal stemmen (minstens 3 stemmen). */
  function samen(b) {
    let som = 0, w = 0;
    for (const x of [b.ol, b.gb]) {
      if (!x || x.score == null || !(x.stemmen >= 3)) continue;
      const g = Math.log10(1 + x.stemmen);
      som += x.score * 20 * g; w += g;
    }
    return w ? Math.round(som / w) : null;
  }
  /** Boekcijfers liggen dichter bij elkaar dan filmcijfers (bijna alles staat tussen 3,5 en 4,3): eigen grenzen. */
  function oordeel(s) {
    if (s == null) return { tekst: 'Nog geen cijfers', kleur: 'grijs' };
    if (s >= 84) return { tekst: 'Topper', kleur: 'top' };
    if (s >= 79) return { tekst: 'Aanrader', kleur: 'goed' };
    if (s >= 73) return { tekst: 'Prima', kleur: 'ok' };
    if (s >= 65) return { tekst: 'Twijfelgeval', kleur: 'twijfel' };
    return { tekst: 'Laat maar liggen', kleur: 'slecht' };
  }
  const kort = n => n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mln' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(n);
  const op5 = s => s == null ? null : (Math.round(s * 10) / 10).toFixed(1).replace('.', ',');

  const olUrl = q => 'https://openlibrary.org/search.json?q=' + encodeURIComponent(q) + '&limit=12&fields=key,title,author_name,first_publish_year,ratings_average,ratings_count,want_to_read_count,already_read_count,cover_i,isbn,number_of_pages_median';
  const gbUrl = q => 'https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(q) + '&maxResults=12&printType=books';
  const goodreadsUrl = b => 'https://www.goodreads.com/search?q=' + encodeURIComponent(b.isbn || (b.titel + ' ' + (b.auteur || '')).trim());
  const olLink = b => b.ol && b.ol.key ? 'https://openlibrary.org' + b.ol.key : 'https://openlibrary.org/search?q=' + encodeURIComponent(b.titel);

  const api = { vanOL, vanGB, samenvoegen, samen, oordeel, kort, op5, zelfde, sleutelTitel, olUrl, gbUrl, goodreadsUrl, olLink };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BOEK = api;
})(typeof window !== 'undefined' ? window : globalThis);
