/* W2 Apps — Wijnkelder: de kern (window.Wijn; los te testen in node: tests/wijn.test.js).

   Een eigen Vivino. Per wijn: gegevens van het etiket, je eigen beoordeling (per persoon in Samen),
   wat er online over te vinden is (beschrijving en ratings van Vivino, Wine-Searcher, Wine Spectator enz.)
   en hoeveel flessen er in de kelder liggen.

   Wijn:        { id, naam, producent, jaargang, kleur, land, regio, druiven:[], alcohol, prijs, winkel,
                  foto (sleutel in IndexedDB w2-wijn-foto), kelder:{aantal, plek, vanaf, tot}, wil (verlanglijst),
                  info (zie infoUit), t, door }
   Beoordeling: { wijn, wie, naam, f:{geur, smaak, balans, afdronk, complex} (1–5), eind (1–5, in halven, optioneel),
                  p:{zoet, zuur, tannine, body} (1–5), aromas:[], notitie, opnieuw:'ja'|'misschien'|'nee', bij, datum, t }

   Claude (via W2AI uit ai.js, dus de code van Wouter of een eigen sleutel):
   - etiket: foto → gegevens (gedwongen tool, geen zoeken; ± 1 cent)
   - opzoeken: Claude zoekt op internet (web search, hooguit 4 zoekopdrachten, ± 5 cent) en zet het in de tool "wijn".
     Ratings tellen alleen als de link echt in de zoekresultaten stond, zodat Claude niets kan verzinnen.
   - proeven: ingesproken proefnotitie → beoordeling (sterren, profiel, aroma's). */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- vaste lijsten
  const KLEUREN = [
    { id: 'rood', naam: 'Rood', kl: '#9b1d3d' },
    { id: 'wit', naam: 'Wit', kl: '#e8d77a' },
    { id: 'rose', naam: 'Rosé', kl: '#f29fb0' },
    { id: 'mousserend', naam: 'Mousserend', kl: '#f5e9b8' },
    { id: 'oranje', naam: 'Oranje', kl: '#e39a4c' },
    { id: 'dessert', naam: 'Dessert', kl: '#d69a2d' },
    { id: 'versterkt', naam: 'Port en sherry', kl: '#6b2a1a' }
  ];
  const KLEUR = Object.fromEntries(KLEUREN.map(k => [k.id, k]));

  /** De gebruikelijke factoren bij het proeven (kwaliteit, 1–5 sterren) en hun gewicht in het totaal. */
  const FACTOREN = [
    { id: 'geur', naam: 'Geur', vraag: 'Hoe mooi en hoe sterk ruikt hij?', w: 20 },
    { id: 'smaak', naam: 'Smaak', vraag: 'Hoe lekker en vol van smaak?', w: 30 },
    { id: 'balans', naam: 'Balans', vraag: 'Zuur, zoet, tannine en alcohol in evenwicht?', w: 20 },
    { id: 'afdronk', naam: 'Afdronk', vraag: 'Hoe lang en prettig blijft de smaak hangen?', w: 15 },
    { id: 'complex', naam: 'Complexiteit', vraag: 'Ontdek je bij elke slok iets nieuws?', w: 15 }
  ];
  /** Smaakprofiel (geen oordeel, wel wat voor wijn het is), 1–5, zoals bij Vivino. */
  const PROFIEL = [
    { id: 'body', naam: 'Body', l: 'Licht', r: 'Vol' },
    { id: 'tannine', naam: 'Tannine', l: 'Soepel', r: 'Stroef', rood: true },
    { id: 'zoet', naam: 'Zoet', l: 'Droog', r: 'Zoet' },
    { id: 'zuur', naam: 'Zuur', l: 'Zacht', r: 'Fris' }
  ];
  const AROMAS = [
    ['rood', '🍓 Rood fruit'], ['zwart', '🫐 Zwart fruit'], ['citrus', '🍋 Citrus'], ['appel', '🍏 Appel en peer'],
    ['steen', '🍑 Perzik en abrikoos'], ['tropisch', '🍍 Tropisch'], ['gedroogd', '🍇 Gedroogd fruit'], ['bloemen', '🌸 Bloemen'],
    ['groen', '🌿 Groen en kruiden'], ['kruidig', '🌶️ Peper en specerijen'], ['eik', '🪵 Eik en vanille'], ['toast', '🔥 Toast en rook'],
    ['aards', '🍄 Aards en leer'], ['noten', '🥐 Noten en brioche'], ['boter', '🧈 Boter en room'], ['honing', '🍯 Honing'],
    ['mineraal', '🪨 Mineraal'], ['choco', '🍫 Chocolade en koffie']
  ];
  const AROMA = Object.fromEntries(AROMAS);
  const OPNIEUW = { ja: 'Zou ik weer kopen', misschien: 'Misschien', nee: 'Niet meer' };
  const PLEKKEN = ['Wijnrek', 'Kelder', 'Koelkast', 'Kast', 'Wijnklimaatkast'];

  // ---------------------------------------------------------------- hulpjes
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, a, b) => { const n = +String(v == null ? '' : v).replace(',', '.'); return v === '' || v == null || !Number.isFinite(n) ? null : clamp(n, a, b); };
  const str = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 120);
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const komma = (v, d) => (+v).toFixed(d == null ? 1 : d).replace('.', ',');
  const jaar = v => { const n = parseInt(v, 10); return n >= 1900 && n <= 2100 ? n : null; };
  const nvJaar = v => /^\s*(nv|n\.v\.|nm|zonder|geen)\b/i.test(String(v || ''));

  // ---------------------------------------------------------------- score
  /** Berekend totaal uit de factoren (gewogen), of null als er nog niets is ingevuld. */
  function berekend(f) {
    let som = 0, w = 0;
    FACTOREN.forEach(x => { const v = num((f || {})[x.id], 1, 5); if (v != null) { som += v * x.w; w += x.w; } });
    return w ? Math.round(som / w * 10) / 10 : null;
  }
  /** Eindscore van één beoordeling (1–5, één decimaal): je eigen eindoordeel gaat voor het berekende. */
  function score(b) {
    if (!b) return null;
    const e = num(b.eind, 1, 5);
    return e != null ? Math.round(e * 10) / 10 : berekend(b.f);
  }
  /** 1–5 sterren → de 100-puntsschaal van wijncritici (1 → 70, 3 → 85, 4 → 92,5, 5 → 100). */
  const punten = s => s == null ? null : Math.round(70 + (clamp(s, 1, 5) - 1) * 7.5);
  /** Sterren als tekst: ★★★★☆ (halve ster als ⯪ zou op Android niet overal werken; we ronden af). */
  const sterren = s => { const n = Math.round(clamp(s || 0, 0, 5)); return '★'.repeat(n) + '☆'.repeat(5 - n); };
  /** Gemiddelde van alle beoordelingen van een wijn. */
  function gemiddeld(lijst) {
    const s = (lijst || []).map(score).filter(v => v != null);
    return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length * 10) / 10 : null;
  }

  /** Online rating naar 1–5 (om te sorteren en te vergelijken). "4,1"/5 → 4,1; "92"/100 → 4,4; "17"/20 → 4,0. */
  function naarVijf(r) {
    const s = num(String(r && r.score || '').replace(/[^\d.,]/g, ''), 0, 100), schaal = num(r && r.schaal, 1, 100) || (s > 20 ? 100 : s > 5 ? 20 : 5);
    if (s == null) return null;
    if (schaal === 100) return Math.round(clamp(1 + (s - 70) / 7.5, 1, 5) * 10) / 10;
    return Math.round(clamp(s / schaal * 5, 0, 5) * 10) / 10;
  }

  // ---------------------------------------------------------------- wijn opschonen
  function schoonWijn(w) {
    w = w || {};
    const out = {
      naam: str(w.naam, 100), producent: str(w.producent, 80),
      jaargang: jaar(w.jaargang) || (nvJaar(w.jaargang) ? 'NV' : ''),
      kleur: KLEUR[w.kleur] ? w.kleur : raadKleur(w), land: str(w.land, 40), regio: str(w.regio || w.appellatie, 80),
      druiven: [...new Set((Array.isArray(w.druiven) ? w.druiven : String(w.druiven || '').split(/[,/&+]| en /)).map(d => str(d, 40)).filter(Boolean))].slice(0, 6),
      alcohol: num(w.alcohol, 0, 25)
    };
    if (!out.naam && out.producent) out.naam = out.producent;
    return out;
  }
  function raadKleur(w) {
    const t = N([w.naam, w.kleur, w.druiven, w.regio, w.soort].join(' '));
    if (/\b(champagne|cava|prosecco|cremant|spumante|sekt|brut|mousseux|franciacorta|lambrusco|petillant|pet nat)\b/.test(t)) return 'mousserend';
    if (/\b(port|porto|sherry|madeira|marsala|jerez|fino|oloroso)\b/.test(t)) return 'versterkt';
    if (/\b(sauternes|tokaji|tokaj|eiswein|ijswijn|vin santo|muscat de|late harvest|recioto|beerenauslese)\b/.test(t)) return 'dessert';
    if (/\b(rose|rosado|rosato)\b/.test(t)) return 'rose';
    if (/\b(oranje|orange)\b/.test(t)) return 'oranje';
    if (/\b(wit|blanc|white|bianco|blanco|weiss|chardonnay|sauvignon blanc|riesling|pinot grigio|pinot gris|chenin|viognier|gewurztraminer|albarino|verdejo|gruner|muscadet|chablis|sancerre|soave|vermentino|gavi|torrontes|semillon|moscato|macabeo)\b/.test(t)) return 'wit';
    return 'rood';
  }
  /** Zelfde wijn? (naam/producent + jaargang). Om dubbel toevoegen te voorkomen. */
  function zelfde(a, b) {
    if (!a || !b) return false;
    const na = N(a.producent + ' ' + a.naam), nb = N(b.producent + ' ' + b.naam);
    if (!na || !nb) return false;
    const woorden = s => new Set(s.split(' ').filter(x => x.length > 2));
    const wa = woorden(na), wb = woorden(nb);
    const gedeeld = [...wa].filter(x => wb.has(x)).length;
    const lijkt = na === nb || (gedeeld >= 2 && gedeeld >= Math.min(wa.size, wb.size) * 0.75);
    return lijkt && String(a.jaargang || '') === String(b.jaargang || '');
  }

  // ---------------------------------------------------------------- zoeken, filteren, sorteren
  function filter(wijnen, opts, beoord, ik) {
    opts = opts || {};
    const q = N(opts.q);
    return (wijnen || []).filter(w => {
      if (opts.lijst === 'kelder' && !((w.kelder || {}).aantal > 0)) return false;
      if (opts.lijst === 'wil' && !w.wil) return false;
      if (opts.lijst === 'geproefd' && !(beoord || []).some(b => b.wijn === w.id)) return false;
      if (opts.kleur && w.kleur !== opts.kleur) return false;
      if (q && !N([w.naam, w.producent, w.jaargang, w.land, w.regio, (w.druiven || []).join(' ')].join(' ')).includes(q)) return false;
      return true;
    }).sort(sorteer(opts.sort || 'score', beoord, ik));
  }
  function sorteer(how, beoord, ik) {
    const mijn = w => { const b = (beoord || []).find(x => x.wijn === w.id && x.wie === ik); return score(b); };
    const alle = w => gemiddeld((beoord || []).filter(x => x.wijn === w.id));
    const online = w => { const r = ((w.info || {}).ratings || []).map(naarVijf).filter(v => v != null); return r.length ? Math.max(...r) : null; };
    const naam = (a, b) => (a.naam || '').localeCompare(b.naam || '', 'nl');
    const desc = f => (a, b) => { const x = f(a), y = f(b); return (y == null ? -1 : y) - (x == null ? -1 : x) || naam(a, b); };
    if (how === 'naam') return naam;
    if (how === 'nieuw') return (a, b) => (b.t || 0) - (a.t || 0);
    if (how === 'jaar') return (a, b) => (jaar(a.jaargang) || 9999) - (jaar(b.jaargang) || 9999) || naam(a, b);
    if (how === 'online') return desc(online);
    if (how === 'mijn') return desc(mijn);
    return desc(w => alle(w));
  }
  /** Kleine statistiek voor bovenaan: aantal geproefd, gemiddelde, lievelingsdruif en -land (alleen van jou). */
  function stats(wijnen, beoord, ik) {
    const mijn = (beoord || []).filter(b => b.wie === ik && score(b) != null);
    const per = (veld) => {
      const t = {};
      mijn.forEach(b => {
        const w = (wijnen || []).find(x => x.id === b.wijn); if (!w) return;
        (Array.isArray(w[veld]) ? w[veld] : [w[veld]]).filter(Boolean).forEach(v => { (t[v] = t[v] || []).push(score(b)); });
      });
      const best = Object.entries(t).filter(([, s]) => s.length >= 2).map(([k, s]) => [k, s.reduce((a, b) => a + b, 0) / s.length, s.length])
        .sort((a, b) => b[1] - a[1] || b[2] - a[2])[0];
      return best ? { naam: best[0], score: Math.round(best[1] * 10) / 10, n: best[2] } : null;
    };
    const kelder = (wijnen || []).reduce((s, w) => s + ((w.kelder || {}).aantal || 0), 0);
    return { geproefd: mijn.length, gem: gemiddeld(mijn), druif: per('druiven'), land: per('land'), kelder };
  }
  /** Flessen die nu op hun best zijn (drinkvenster), of waarvan het venster bijna voorbij is. */
  function nuDrinken(wijnen, jaarNu) {
    return (wijnen || []).filter(w => (w.kelder || {}).aantal > 0).map(w => {
      const k = w.kelder, tot = jaar(k.tot), vanaf = jaar(k.vanaf);
      if (tot && tot < jaarNu) return { w, st: 'over', tekst: 'had vóór ' + (tot + 1) + ' op gemoeten' };
      if (tot && tot === jaarNu) return { w, st: 'laatste', tekst: 'dit jaar nog drinken' };
      if (vanaf && vanaf > jaarNu) return { w, st: 'wacht', tekst: 'pas vanaf ' + vanaf };
      if (vanaf || tot) return { w, st: 'nu', tekst: 'nu op dronk' };
      return null;
    }).filter(Boolean);
  }

  // ---------------------------------------------------------------- Claude: etiket
  const ETIKET_TOOL = {
    name: 'etiket', description: 'Wat er op het wijnetiket staat.',
    input_schema: { type: 'object', properties: {
      is_wijn: { type: 'boolean', description: 'Staat er een wijnfles of wijnetiket op de foto?' },
      naam: { type: 'string', description: 'Naam van de wijn (cuvée), zoals op het etiket. Bij alleen een domein: de naam van het domein.' },
      producent: { type: 'string', description: 'Wijnhuis, château, domaine of bodega.' },
      jaargang: { type: 'string', description: 'Oogstjaar (4 cijfers), "NV" als er geen jaar op staat (bv. champagne zonder jaar).' },
      kleur: { type: 'string', enum: KLEUREN.map(k => k.id), description: 'rose = rosé, versterkt = port/sherry/madeira.' },
      land: { type: 'string', description: 'Land in het Nederlands (Frankrijk, Italië, Spanje, Zuid-Afrika…).' },
      regio: { type: 'string', description: 'Streek of appellatie (Rioja, Bordeaux – Saint-Émilion, Barolo, Stellenbosch…).' },
      druiven: { type: 'array', items: { type: 'string' }, description: 'Druivenrassen als ze op het etiket staan of algemeen bekend zijn voor deze wijn.' },
      alcohol: { type: 'number', description: 'Alcoholpercentage van het etiket.' },
      zeker: { type: 'number', description: 'Hoe zeker je bent van naam en producent, 0 tot 1.' }
    }, required: ['is_wijn', 'naam', 'kleur'] }
  };
  const etiketVraag = () => 'Dit is een foto van een wijnfles of wijnetiket (soms een wijnkaart of een kassabon met één wijn). Lees wat erop staat en zet het in de tool "etiket". Verzin niets: wat je niet kunt lezen of zeker weet laat je leeg. Is het geen wijn, zet is_wijn op false.';
  function etiketUit(inp) {
    const w = schoonWijn(inp);
    return Object.assign(w, { isWijn: inp.is_wijn !== false, zeker: num(inp.zeker, 0, 1) == null ? 0.8 : num(inp.zeker, 0, 1) });
  }

  // ---------------------------------------------------------------- Claude: opzoeken op internet
  const SITES = 'Vivino, Wine-Searcher, Wine Spectator, Wine Enthusiast, James Suckling, Decanter, Robert Parker (Wine Advocate), Jancis Robinson, Falstaff, Gambero Rosso, Perswijn';
  const WIJN_TOOL = {
    name: 'wijn', description: 'Alles wat je online over deze wijn vond. Roep dit pas aan als je klaar bent met zoeken.',
    input_schema: { type: 'object', properties: {
      gevonden: { type: 'boolean', description: 'Heb je deze wijn (of heel duidelijk dezelfde wijn van dit wijnhuis) online gevonden?' },
      naam: { type: 'string' }, producent: { type: 'string' },
      jaargang: { type: 'string', description: 'Jaargang waar het over gaat; "NV" zonder jaar.' },
      kleur: { type: 'string', enum: KLEUREN.map(k => k.id) },
      land: { type: 'string', description: 'In het Nederlands.' }, regio: { type: 'string' },
      druiven: { type: 'array', items: { type: 'string' } },
      alcohol: { type: 'number' },
      beschrijving: { type: 'string', description: 'In het Nederlands, 2 tot 4 zinnen in je eigen woorden: stijl, geur en smaak, hoe hij gemaakt is. Geen letterlijke zinnen van websites overnemen.' },
      profiel: { type: 'object', description: 'Smaakprofiel 1–5 zoals Vivino het toont.', properties: {
        body: { type: 'integer', description: '1 licht – 5 vol' }, tannine: { type: 'integer', description: '1 soepel – 5 stroef (alleen rood)' },
        zoet: { type: 'integer', description: '1 droog – 5 zoet' }, zuur: { type: 'integer', description: '1 zacht – 5 fris' } } },
      aromas: { type: 'array', items: { type: 'string', enum: AROMAS.map(a => a[0]) }, description: 'Belangrijkste aroma-groepen (hooguit 5).' },
      eten: { type: 'array', items: { type: 'string' }, description: 'Waar hij goed bij past, kort en in het Nederlands (hooguit 5).' },
      drinken_vanaf: { type: 'integer', description: 'Jaar waarin hij op dronk komt, als een bron dat noemt.' },
      drinken_tot: { type: 'integer', description: 'Jaar tot wanneer hij goed blijft, als een bron dat noemt.' },
      prijs: { type: 'string', description: 'Prijsindicatie per fles in euro als je die vond ("± € 12", "€ 9–14").' },
      ratings: { type: 'array', description: 'Alleen ratings die je echt in de zoekresultaten zag, met de link van die pagina. Niets verzinnen of schatten.', items: { type: 'object', properties: {
        bron: { type: 'string', description: 'Site of criticus: Vivino, Wine-Searcher, Wine Spectator, James Suckling…' },
        score: { type: 'string', description: 'Zoals vermeld: "4,1", "92", "17,5".' },
        schaal: { type: 'integer', enum: [5, 20, 100] },
        aantal: { type: 'string', description: 'Aantal beoordelingen als dat erbij staat (Vivino, Wine-Searcher), bv. "2.315".' },
        jaargang: { type: 'string', description: 'Voor welke jaargang deze rating geldt, als dat anders is dan gevraagd of "alle jaargangen".' },
        url: { type: 'string', description: 'Link van de pagina met deze rating, precies zoals in de zoekresultaten.' }
      }, required: ['bron', 'score', 'schaal', 'url'] } },
      let_op: { type: 'string', description: 'Korte waarschuwing als je twijfelt of het dezelfde wijn of jaargang is.' }
    }, required: ['gevonden', 'naam'] }
  };
  function opzoekVraag(w) {
    const wat = [w.producent, w.naam, w.jaargang, w.regio, w.land].filter(Boolean).join(' · ');
    return [
      'Zoek deze wijn op internet: ' + wat + '.',
      'Gebruik web search (hooguit 4 keer). Zoek eerst op Vivino en Wine-Searcher, daarna naar recensies van critici (' + SITES + ').',
      'Zet daarna alles in de tool "wijn". Schrijf in het Nederlands en in je eigen woorden.',
      'Ratings: alleen wat je in de zoekresultaten zag, elk met de link van die pagina. Liever geen rating dan een gok.',
      'Noem bij een rating de jaargang als die niet ' + (w.jaargang || 'de gevraagde') + ' is. Vind je de wijn niet, zet gevonden op false.'
    ].join('\n');
  }
  function opzoekBody(w, model) {
    return {
      model, max_tokens: 3000,
      system: 'Je bent een wijnkenner die voor een Nederlandse wijnliefhebber informatie opzoekt. Je verzint nooit ratings of feiten.',
      tools: [
        { type: 'web_search_20250305', name: 'web_search', max_uses: 4, user_location: { type: 'approximate', country: 'NL', timezone: 'Europe/Amsterdam' } },
        WIJN_TOOL
      ],
      tool_choice: { type: 'auto' },
      messages: [{ role: 'user', content: opzoekVraag(w) }]
    };
  }
  /** Vervolgvraag als Claude stopte zonder de tool (of gepauzeerd werd). */
  function vervolgBody(body, antwoord, forceer) {
    const msgs = body.messages.concat([{ role: 'assistant', content: antwoord.content }]);
    if (antwoord.stop_reason === 'pause_turn') return Object.assign({}, body, { messages: msgs });
    msgs.push({ role: 'user', content: 'Zet wat je vond nu in de tool "wijn" (ook als je weinig vond).' });
    return Object.assign({}, body, { messages: msgs, tool_choice: forceer ? { type: 'tool', name: 'wijn' } : body.tool_choice });
  }
  const normUrl = u => { try { const x = new URL(String(u).trim()); return (x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase(); } catch (e) { return ''; } };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  /** Alle pagina's die in de zoekresultaten (en citaten) van één of meer antwoorden stonden: [{url, titel}]. */
  function zoekResultaten(antwoorden) {
    const uit = new Map();
    const voeg = (url, titel) => { const k = normUrl(url); if (k && !uit.has(k)) uit.set(k, { url: String(url), titel: str(titel, 140) }); };
    (antwoorden || []).forEach(a => (a && a.content || []).forEach(b => {
      if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) b.content.forEach(r => { if (r && r.url) voeg(r.url, r.title); });
      (b.citations || []).forEach(c => { if (c && c.url) voeg(c.url, c.title); });
    }));
    return [...uit.values()];
  }
  /** Foutcodes van het zoeken (bv. too_many_requests), zonder max_uses_exceeded (dan heeft hij al genoeg). */
  function zoekFouten(antwoorden) {
    const uit = [];
    (antwoorden || []).forEach(a => (a && a.content || []).forEach(b => {
      if (b.type === 'web_search_tool_result' && b.content && b.content.type === 'web_search_tool_result_error' && b.content.error_code !== 'max_uses_exceeded') uit.push(b.content.error_code);
    }));
    return uit;
  }
  const zoekFoutTekst = code => code === 'too_many_requests' ? 'Zoeken op internet is even te druk. Probeer het over een minuut opnieuw.'
    : 'Zoeken op internet lukte niet' + (code ? ' (' + code + ')' : '') + '. Probeer het later opnieuw.';
  const aantalZoekopdrachten = antwoorden => (antwoorden || []).reduce((s, a) => s + (((a || {}).usage || {}).server_tool_use || {}).web_search_requests || 0, 0);
  /** Laatste aanroep van de tool "wijn" in de antwoorden, of null. */
  function wijnInput(antwoorden) {
    for (let i = (antwoorden || []).length - 1; i >= 0; i--) {
      const b = ((antwoorden[i] || {}).content || []).filter(x => x.type === 'tool_use' && x.name === 'wijn').pop();
      if (b && b.input) return b.input;
    }
    return null;
  }
  /** Antwoord van het opzoeken → info voor bij de wijn. Ratings zonder echte link uit de zoekresultaten vallen weg. */
  function infoUit(inp, resultaten, nu) {
    inp = inp || {};
    const bekend = new Map((resultaten || []).map(r => [normUrl(r.url), r]));
    const ratings = [], gezien = new Set();
    (inp.ratings || []).forEach(r => {
      const k = normUrl(r && r.url);
      if (!k || !bekend.has(k)) return;                   // niet in de zoekresultaten: weg
      const schaal = [5, 20, 100].includes(+r.schaal) ? +r.schaal : null;
      const sc = num(String(r.score || '').replace(/[^\d.,]/g, ''), 0, 100);
      if (!schaal || sc == null || sc > schaal || (schaal === 100 && sc < 50)) return;
      const bron = str(r.bron, 40) || host(r.url);
      const id = N(bron) + '|' + sc;
      if (gezien.has(id)) return;
      gezien.add(id);
      const tekst = schaal === 5 || sc % 1 ? komma(sc, 1) : String(Math.round(sc));
      ratings.push({ bron, score: tekst, schaal, aantal: str(r.aantal, 20), jaargang: str(r.jaargang, 30), url: bekend.get(k).url });
    });
    const p = {};
    PROFIEL.forEach(x => { const v = num((inp.profiel || {})[x.id], 1, 5); if (v != null) p[x.id] = Math.round(v); });
    const geciteerd = new Set(ratings.map(r => normUrl(r.url)));
    const bronnen = (resultaten || []).filter(r => geciteerd.has(normUrl(r.url))).concat((resultaten || []).filter(r => !geciteerd.has(normUrl(r.url))))
      .slice(0, 8).map(r => ({ titel: r.titel || host(r.url), url: r.url }));
    return {
      gevonden: inp.gevonden !== false,
      beschrijving: str(inp.beschrijving, 900),
      profiel: p,
      aromas: [...new Set((inp.aromas || []).filter(a => AROMA[a]))].slice(0, 6),
      eten: (inp.eten || []).map(e => str(e, 50)).filter(Boolean).slice(0, 6),
      vanaf: jaar(inp.drinken_vanaf), tot: jaar(inp.drinken_tot),
      prijs: str(inp.prijs, 40),
      ratings, bronnen, let_op: str(inp.let_op, 200),
      wijn: schoonWijn(inp),
      t: nu || Date.now()
    };
  }

  // ---------------------------------------------------------------- Claude: ingesproken proefnotitie
  const PROEF_TOOL = {
    name: 'proeven', description: 'Beoordeling van de wijn uit wat de gebruiker insprak.',
    input_schema: { type: 'object', properties: Object.assign(
      Object.fromEntries(FACTOREN.map(f => [f.id, { type: 'number', description: `${f.naam} (${f.vraag}) 1–5, halve sterren mogen. Alleen als er iets over gezegd wordt.` }])),
      {
        eind: { type: 'number', description: 'Eindoordeel 1–5 als de gebruiker een cijfer of sterren noemt (een 8 = 4 sterren).' },
        body: { type: 'integer', description: '1 licht – 5 vol' }, tannine: { type: 'integer', description: '1 soepel – 5 stroef' },
        zoet: { type: 'integer', description: '1 droog – 5 zoet' }, zuur: { type: 'integer', description: '1 zacht – 5 fris' },
        aromas: { type: 'array', items: { type: 'string', enum: AROMAS.map(a => a[0]) } },
        opnieuw: { type: 'string', enum: ['ja', 'misschien', 'nee'], description: 'Zou hij hem weer kopen?' },
        bij: { type: 'string', description: 'Bij welk eten of welke gelegenheid, als genoemd.' },
        notitie: { type: 'string', description: 'Netjes uitgeschreven proefnotitie in de woorden van de gebruiker, kort.' }
      }), required: ['notitie'] }
  };
  const proefVraag = (tekst, wijn) => [
    'Iemand proeft ' + [wijn.producent, wijn.naam, wijn.jaargang].filter(Boolean).join(' ') + ' en sprak dit in (spraakherkenning, dus soms een woord verkeerd verstaan):',
    '«' + String(tekst || '').slice(0, 2000) + '»',
    'Zet het in de tool "proeven". Vul alleen in wat er (ongeveer) gezegd wordt; laat de rest weg.'
  ].join('\n');
  function proefUit(inp) {
    const f = {}, p = {};
    FACTOREN.forEach(x => { const v = num(inp[x.id], 1, 5); if (v != null) f[x.id] = Math.round(v * 2) / 2; });
    PROFIEL.forEach(x => { const v = num(inp[x.id], 1, 5); if (v != null) p[x.id] = Math.round(v); });
    const e = num(inp.eind, 1, 5);
    return {
      f, p, eind: e == null ? null : Math.round(e * 2) / 2,
      aromas: [...new Set((inp.aromas || []).filter(a => AROMA[a]))],
      opnieuw: OPNIEUW[inp.opnieuw] ? inp.opnieuw : '', bij: str(inp.bij, 80), notitie: str(inp.notitie, 600)
    };
  }

  const api = {
    KLEUREN, KLEUR, FACTOREN, PROFIEL, AROMAS, AROMA, OPNIEUW, PLEKKEN, SITES, N, komma, jaar,
    berekend, score, punten, sterren, gemiddeld, naarVijf, schoonWijn, raadKleur, zelfde, filter, stats, nuDrinken,
    ETIKET_TOOL, etiketVraag, etiketUit, WIJN_TOOL, opzoekVraag, opzoekBody, vervolgBody, normUrl, zoekResultaten, zoekFouten, zoekFoutTekst, aantalZoekopdrachten, wijnInput, infoUit,
    PROEF_TOOL, proefVraag, proefUit
  };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de app / browser
  const W = () => root.W2AI;
  const klaar = () => !!(W() && W().klaar());
  async function post(body) {
    if (!W()) throw new Error('Claude is op deze pagina niet beschikbaar.');
    const r = await W().post(body, 150000);
    let j = null; try { j = JSON.parse(r.txt); } catch (e) {}
    if (r.status === 400 && /web.?search/i.test(r.txt)) throw new Error('Zoeken op internet staat uit voor deze Claude-sleutel. Zet Web search aan op console.anthropic.com (Settings › Privacy).');
    if (r.status !== 200 || !j || j.type === 'error') throw new Error(W().foutTekst(r.status, j, r.viaCode));
    return j;
  }
  /** Foto van het etiket lezen. */
  async function leesEtiket(dataUrl) {
    const inp = await W().tool({ tool: ETIKET_TOOL, tekst: etiketVraag(), foto: dataUrl, max_tokens: 800 });
    return etiketUit(inp);
  }
  /** Wijn opzoeken op internet. Geeft info (zie infoUit) met .zoekopdrachten. */
  async function zoekOp(w) {
    const body = opzoekBody(w, W().get().model);
    const antwoorden = [await post(body)];
    let vraag = body;
    // Gepauzeerd of zonder tool gestopt: hooguit twee keer verder (elke keer telt als één vraag bij het tussenstation)
    for (let i = 0; i < 2 && !wijnInput(antwoorden); i++) {
      const laatste = antwoorden[antwoorden.length - 1];
      vraag = vervolgBody(vraag, laatste, i === 1 || laatste.stop_reason !== 'pause_turn');
      antwoorden.push(await post(vraag));
    }
    const inp = wijnInput(antwoorden), res = zoekResultaten(antwoorden), fouten = zoekFouten(antwoorden);
    if (!res.length && fouten.length) throw new Error(zoekFoutTekst(fouten[0]));
    if (!inp) throw new Error('Claude kwam niet met een antwoord. Probeer het nog eens.');
    return Object.assign(infoUit(inp, res), { zoekopdrachten: aantalZoekopdrachten(antwoorden) });
  }
  /** Ingesproken proefnotitie → beoordeling. */
  async function proef(tekst, wijn) {
    return proefUit(await W().tool({ tool: PROEF_TOOL, tekst: proefVraag(tekst, wijn), max_tokens: 900 }));
  }
  root.Wijn = Object.assign(api, { ai: { klaar, instellen: u => W() ? W().instellen(u) : false, leesEtiket, zoekOp, proef } });
})(typeof window !== 'undefined' ? window : this);
