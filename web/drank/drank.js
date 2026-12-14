/* W2 Apps — Drankkast: de kern (window.Drank; los te testen in node: tests/drank.test.js).

   De broer van de Wijnkelder, voor alles wat geen wijn of bier is: whisky, rum, gin, cognac, tequila, jenever,
   likeur, bitter en aperitief, sake enz. Per fles: gegevens van het etiket, je eigen beoordeling (per persoon in
   Samen), wat er online over te vinden is (beschrijving en ratings van Whiskybase, Distiller, Difford's Guide …)
   en wat er in de kast staat (aantal flessen en hoe vol de open fles nog is).

   Drank:       { id, naam, merk, soort, land, regio, leeftijd (jaren op het etiket), vat (rijping/finish), alcohol,
                  prijs, winkel, foto (sleutel in IndexedDB w2-drank-foto), kast:{aantal, plek, vulling (0–100)}, wil,
                  info (zie infoUit), t, door }
   Beoordeling: { drank, wie, naam, f:{neus, smaak, afdronk, balans, complex} (1–5), eind (1–5, in halven, optioneel),
                  p:{body, zoet, rook, hout, warmte} (1–5), aromas:[], notitie, opnieuw:'ja'|'misschien'|'nee', bij (puur,
                  met ijs, cocktail …), datum, t }

   Claude (via W2AI uit ai.js, dus de code van Wouter of een eigen sleutel):
   - etiket: foto → gegevens (gedwongen tool, geen zoeken; ± 1 cent)
   - opzoeken: web search (hooguit 4 zoekopdrachten, ± 5 cent) → tool "drank". Ratings tellen alleen als de link echt
     in de zoekresultaten stond, zodat Claude niets kan verzinnen.
   - proeven: ingesproken proefnotitie → beoordeling (sterren, profiel, aroma's). */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- vaste lijsten
  const SOORTEN = [
    { id: 'whisky', naam: 'Whisky', kl: '#c98a2b' },
    { id: 'rum', naam: 'Rum', kl: '#8b4a1c' },
    { id: 'gin', naam: 'Gin', kl: '#9fd6e0' },
    { id: 'vodka', naam: 'Wodka', kl: '#dfe7ee' },
    { id: 'brandy', naam: 'Cognac en brandy', kl: '#a8541f' },
    { id: 'agave', naam: 'Tequila en mezcal', kl: '#d9c27a' },
    { id: 'jenever', naam: 'Jenever', kl: '#e6d8a8' },
    { id: 'likeur', naam: 'Likeur', kl: '#c2407a' },
    { id: 'bitter', naam: 'Bitter en aperitief', kl: '#d2452c' },
    { id: 'sake', naam: 'Sake en soju', kl: '#efe6cf' },
    { id: 'anders', naam: 'Overig', kl: '#9aa0b4' }
  ];
  const SOORT = Object.fromEntries(SOORTEN.map(k => [k.id, k]));

  /** De gebruikelijke factoren bij het proeven (kwaliteit, 1–5 sterren) en hun gewicht in het totaal. */
  const FACTOREN = [
    { id: 'neus', naam: 'Neus', vraag: 'Hoe mooi en rijk ruikt hij?', w: 20 },
    { id: 'smaak', naam: 'Smaak', vraag: 'Hoe lekker en vol van smaak?', w: 30 },
    { id: 'afdronk', naam: 'Afdronk', vraag: 'Hoe lang en prettig blijft hij hangen?', w: 20 },
    { id: 'balans', naam: 'Balans', vraag: 'Alcohol, zoet en hout in evenwicht, niet te scherp?', w: 15 },
    { id: 'complex', naam: 'Complexiteit', vraag: 'Ontdek je bij elke slok iets nieuws?', w: 15 }
  ];
  /** Smaakprofiel (geen oordeel, wel wat voor drank het is), 1–5. */
  const PROFIEL = [
    { id: 'body', naam: 'Body', l: 'Licht', r: 'Vol' },
    { id: 'zoet', naam: 'Zoet', l: 'Droog', r: 'Zoet' },
    { id: 'rook', naam: 'Rook', l: 'Geen', r: 'Veel', bij: ['whisky', 'agave', 'anders'] },
    { id: 'hout', naam: 'Hout', l: 'Fris', r: 'Veel eik' },
    { id: 'warmte', naam: 'Warmte', l: 'Zacht', r: 'Heet' }
  ];
  const AROMAS = [
    ['fruit', '🍎 Vers fruit'], ['citrus', '🍋 Citrus'], ['gedroogd', '🍇 Gedroogd fruit'], ['tropisch', '🍍 Tropisch'],
    ['bloemen', '🌸 Bloemen'], ['honing', '🍯 Honing'], ['vanille', '🍦 Vanille'], ['karamel', '🍮 Karamel en toffee'],
    ['choco', '🍫 Chocolade en koffie'], ['noten', '🌰 Noten'], ['eik', '🪵 Hout en eik'], ['rook', '🔥 Rook en turf'],
    ['kruidig', '🌶️ Peper en specerijen'], ['kruiden', '🌿 Kruiden en jeneverbes'], ['graan', '🌾 Graan en mout'], ['zilt', '🌊 Zilt en zee'],
    ['anijs', '🍃 Munt en anijs'], ['agave', '🌵 Agave en groen']
  ];
  const AROMA = Object.fromEntries(AROMAS);
  const OPNIEUW = { ja: 'Zou ik weer kopen', misschien: 'Misschien', nee: 'Niet meer' };
  const PLEKKEN = ['Drankkast', 'Bar', 'Keukenkast', 'Vriezer', 'Kelder', 'Vitrinekast'];
  const VULLING = [[100, 'Dicht'], [90, 'Net open'], [75, '¾'], [50, 'Half'], [25, '¼'], [10, 'Bijna op']];

  // ---------------------------------------------------------------- hulpjes
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, a, b) => { const n = +String(v == null ? '' : v).replace(',', '.'); return v === '' || v == null || !Number.isFinite(n) ? null : clamp(n, a, b); };
  const str = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 120);
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const komma = (v, d) => (+v).toFixed(d == null ? 1 : d).replace('.', ',');
  /** Leeftijd op het etiket (jaren): "12", "12 years", "18 jaar" → 12/18; anders null. */
  const leeftijd = v => { const m = /(\d{1,2})/.exec(String(v == null ? '' : v)); const n = m ? +m[1] : NaN; return n >= 1 && n <= 60 ? n : null; };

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
  /** 1–5 sterren → de 100-puntsschaal van Whiskybase en co (1 → 70, 3 → 85, 4 → 92,5, 5 → 100). */
  const punten = s => s == null ? null : Math.round(70 + (clamp(s, 1, 5) - 1) * 7.5);
  const sterren = s => { const n = Math.round(clamp(s || 0, 0, 5)); return '★'.repeat(n) + '☆'.repeat(5 - n); };
  function gemiddeld(lijst) {
    const s = (lijst || []).map(score).filter(v => v != null);
    return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length * 10) / 10 : null;
  }
  /** Online rating naar 1–5: "4,2"/5 → 4,2; "8,6"/10 → 4,3; "88"/100 → 3,9; "17"/20 → 4,3. */
  function naarVijf(r) {
    const s = num(String(r && r.score || '').replace(/[^\d.,]/g, ''), 0, 100), schaal = num(r && r.schaal, 1, 100) || (s > 20 ? 100 : s > 10 ? 20 : s > 5 ? 10 : 5);
    if (s == null) return null;
    if (schaal === 100) return Math.round(clamp(1 + (s - 70) / 7.5, 1, 5) * 10) / 10;
    return Math.round(clamp(s / schaal * 5, 0, 5) * 10) / 10;
  }

  // ---------------------------------------------------------------- drank opschonen
  function schoonDrank(d) {
    d = d || {};
    const out = {
      naam: str(d.naam, 100), merk: str(d.merk || d.producent || d.distilleerderij, 80),
      soort: SOORT[d.soort] ? d.soort : raadSoort(d), land: str(d.land, 40), regio: str(d.regio, 80),
      leeftijd: leeftijd(d.leeftijd), vat: str(d.vat, 80),
      alcohol: num(d.alcohol, 0, 80)
    };
    if (!out.naam && out.merk) out.naam = out.merk;
    return out;
  }
  function raadSoort(d) {
    const t = N([d.naam, d.soort, d.merk, d.producent, d.regio, d.vat].join(' '));
    if (/\b(whisky|whiskey|scotch|bourbon|single malt|malt|islay|speyside|highland|rye|tennessee|lagavulin|laphroaig|ardbeg|bowmore|bruichladdich|caol ila|kilchoman|talisker|oban|macallan|glen[a-z]*|balvenie|dalmore|aberlour|highland park|springbank|jameson|bushmills|redbreast|jack daniel ?s?|jim beam|makers mark|woodford|buffalo trace|johnnie walker|chivas|ballantine ?s?|monkey shoulder|nikka|yamazaki|hibiki|hakushu|kavalan)\b/.test(t)) return 'whisky';
    if (/\b(rum|rhum|ron|cachaca|agricole|demerara|diplomatico|zacapa|bacardi|havana club|appleton|plantation|mount gay|kraken|captain morgan|el dorado)\b/.test(t)) return 'rum';
    if (/\b(gin|london dry|old tom|sloe gin)\b/.test(t)) return 'gin';
    if (/\b(vodka|wodka)\b/.test(t)) return 'vodka';
    if (/\b(cognac|armagnac|brandy|calvados|grappa|pisco|vieille prune|eau de vie|vsop|xo|vs)\b/.test(t)) return 'brandy';
    if (/\b(tequila|mezcal|reposado|anejo|blanco|joven|raicilla|sotol)\b/.test(t)) return 'agave';
    if (/\b(jenever|genever|korenwijn|graanjenever|beerenburg|berenburg)\b/.test(t)) return 'jenever';
    if (/\b(likeur|liqueur|licor|liquore|amaretto|limoncello|baileys|cointreau|triple sec|advocaat|kahlua|frangelico|chartreuse|benedictine|creme de)\b/.test(t)) return 'likeur';
    if (/\b(campari|aperol|vermout|vermouth|martini|bitter|amaro|jagermeister|ricard|pastis|ouzo|absint|absinthe|sambuca|port|sherry|lillet)\b/.test(t)) return 'bitter';
    if (/\b(sake|soju|shochu|baijiu|umeshu)\b/.test(t)) return 'sake';
    return 'anders';
  }
  /** Zelfde fles? (naam/merk + leeftijd). Om dubbel toevoegen te voorkomen. */
  function zelfde(a, b) {
    if (!a || !b) return false;
    const na = N(a.merk + ' ' + a.naam), nb = N(b.merk + ' ' + b.naam);
    if (!na || !nb) return false;
    const woorden = s => new Set(s.split(' ').filter(x => x.length > 2));
    const wa = woorden(na), wb = woorden(nb);
    const gedeeld = [...wa].filter(x => wb.has(x)).length;
    const lijkt = na === nb || (gedeeld >= 2 && gedeeld >= Math.min(wa.size, wb.size) * 0.75);
    return lijkt && String(a.leeftijd || '') === String(b.leeftijd || '');
  }

  // ---------------------------------------------------------------- zoeken, filteren, sorteren
  const inKast = d => ((d.kast || {}).aantal || 0) > 0;
  function filter(dranken, opts, beoord, ik) {
    opts = opts || {};
    const q = N(opts.q);
    return (dranken || []).filter(d => {
      if (opts.lijst === 'kast' && !inKast(d)) return false;
      if (opts.lijst === 'wil' && !d.wil) return false;
      if (opts.lijst === 'geproefd' && !(beoord || []).some(b => b.drank === d.id)) return false;
      if (opts.soort && d.soort !== opts.soort) return false;
      if (q && !N([d.naam, d.merk, d.land, d.regio, d.vat, d.leeftijd ? d.leeftijd + ' jaar' : '', (SOORT[d.soort] || {}).naam].join(' ')).includes(q)) return false;
      return true;
    }).sort(sorteer(opts.sort || 'score', beoord, ik));
  }
  function sorteer(how, beoord, ik) {
    const mijn = d => score((beoord || []).find(x => x.drank === d.id && x.wie === ik));
    const alle = d => gemiddeld((beoord || []).filter(x => x.drank === d.id));
    const online = d => { const r = ((d.info || {}).ratings || []).map(naarVijf).filter(v => v != null); return r.length ? Math.max(...r) : null; };
    const naam = (a, b) => (a.naam || '').localeCompare(b.naam || '', 'nl');
    const desc = f => (a, b) => { const x = f(a), y = f(b); return (y == null ? -1 : y) - (x == null ? -1 : x) || naam(a, b); };
    if (how === 'naam') return naam;
    if (how === 'nieuw') return (a, b) => (b.t || 0) - (a.t || 0);
    if (how === 'oud') return (a, b) => (b.leeftijd || 0) - (a.leeftijd || 0) || naam(a, b);
    if (how === 'online') return desc(online);
    if (how === 'mijn') return desc(mijn);
    return desc(d => alle(d));
  }
  /** Kleine statistiek voor bovenaan: aantal geproefd, gemiddelde, lievelingssoort en -land (alleen van jou). */
  function stats(dranken, beoord, ik) {
    const mijn = (beoord || []).filter(b => b.wie === ik && score(b) != null);
    const per = (veld, naamVan) => {
      const t = {};
      mijn.forEach(b => {
        const d = (dranken || []).find(x => x.id === b.drank); if (!d || !d[veld]) return;
        (t[d[veld]] = t[d[veld]] || []).push(score(b));
      });
      const best = Object.entries(t).filter(([, s]) => s.length >= 2).map(([k, s]) => [k, s.reduce((a, b) => a + b, 0) / s.length, s.length])
        .sort((a, b) => b[1] - a[1] || b[2] - a[2])[0];
      return best ? { naam: naamVan ? naamVan(best[0]) : best[0], score: Math.round(best[1] * 10) / 10, n: best[2] } : null;
    };
    const kast = (dranken || []).reduce((s, d) => s + ((d.kast || {}).aantal || 0), 0);
    return { geproefd: mijn.length, gem: gemiddeld(mijn), soort: per('soort', k => (SOORT[k] || {}).naam || k), land: per('land'), kast };
  }
  /** Flessen die (bijna) op zijn: laatste fles en nog een kwart of minder. */
  function bijnaOp(dranken) {
    return (dranken || []).filter(d => { const k = d.kast || {}; return k.aantal === 1 && k.vulling != null && k.vulling <= 25; });
  }
  /** Vulling als tekst: 100 → "dicht", 50 → "half vol". */
  function vullingTekst(v) {
    if (v == null) return '';
    const x = VULLING.reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a);
    return x[0] === 100 ? 'nog dicht' : x[0] === 90 ? 'net open' : x[0] === 10 ? 'bijna op' : x[1] + ' vol';
  }

  // ---------------------------------------------------------------- Claude: etiket
  const ETIKET_TOOL = {
    name: 'etiket', description: 'Wat er op het etiket van de fles staat.',
    input_schema: { type: 'object', properties: {
      is_drank: { type: 'boolean', description: 'Staat er een fles sterke drank, likeur, aperitief of iets dergelijks op de foto (geen wijn of bier)?' },
      naam: { type: 'string', description: 'Naam van de drank zoals op het etiket (bv. "Lagavulin 16", "Diplomático Reserva Exclusiva").' },
      merk: { type: 'string', description: 'Merk, distilleerderij of huis.' },
      soort: { type: 'string', enum: SOORTEN.map(k => k.id), description: 'brandy = cognac/armagnac/calvados/grappa, agave = tequila/mezcal, bitter = vermout/Campari/amaro/pastis, anders = iets anders.' },
      land: { type: 'string', description: 'Land in het Nederlands (Schotland, Jamaica, Mexico, Nederland…).' },
      regio: { type: 'string', description: 'Streek als die erop staat (Islay, Speyside, Cognac – Grande Champagne, Jalisco…).' },
      leeftijd: { type: 'integer', description: 'Leeftijd in jaren als die op het etiket staat (12 Years Old → 12).' },
      vat: { type: 'string', description: 'Rijping of finish als die erop staat (Sherry Cask, Port Finish, ex-bourbon…).' },
      alcohol: { type: 'number', description: 'Alcoholpercentage van het etiket.' },
      zeker: { type: 'number', description: 'Hoe zeker je bent van naam en merk, 0 tot 1.' }
    }, required: ['is_drank', 'naam', 'soort'] }
  };
  const etiketVraag = () => 'Dit is een foto van een fles drank (sterke drank, likeur, aperitief, sake enz.; soms een menukaart of kassabon met één fles). Lees wat erop staat en zet het in de tool "etiket". Verzin niets: wat je niet kunt lezen of zeker weet laat je leeg. Is het wijn, bier of geen drank, zet is_drank op false.';
  function etiketUit(inp) {
    const d = schoonDrank(inp);
    return Object.assign(d, { isDrank: inp.is_drank !== false, zeker: num(inp.zeker, 0, 1) == null ? 0.8 : num(inp.zeker, 0, 1) });
  }

  // ---------------------------------------------------------------- Claude: opzoeken op internet
  const SITES = 'Whiskybase, Distiller, Difford\'s Guide, Master of Malt, Whisky Advocate, Rum Ratings, Tequila Matchmaker, IWSC, San Francisco World Spirits Competition, Spirits Selection';
  const DRANK_TOOL = {
    name: 'drank', description: 'Alles wat je online over deze drank vond. Roep dit pas aan als je klaar bent met zoeken.',
    input_schema: { type: 'object', properties: {
      gevonden: { type: 'boolean', description: 'Heb je deze fles (of heel duidelijk dezelfde fles van dit merk) online gevonden?' },
      naam: { type: 'string' }, merk: { type: 'string' },
      soort: { type: 'string', enum: SOORTEN.map(k => k.id) },
      land: { type: 'string', description: 'In het Nederlands.' }, regio: { type: 'string' },
      leeftijd: { type: 'integer', description: 'Leeftijd in jaren, als die er is.' }, vat: { type: 'string', description: 'Rijping of finish.' },
      alcohol: { type: 'number' },
      beschrijving: { type: 'string', description: 'In het Nederlands, 2 tot 4 zinnen in je eigen woorden: stijl, geur en smaak, hoe hij gemaakt is. Geen letterlijke zinnen van websites overnemen.' },
      profiel: { type: 'object', description: 'Smaakprofiel 1–5.', properties: {
        body: { type: 'integer', description: '1 licht – 5 vol' }, zoet: { type: 'integer', description: '1 droog – 5 zoet' },
        rook: { type: 'integer', description: '1 geen rook – 5 veel rook/turf' }, hout: { type: 'integer', description: '1 fris – 5 veel eik' },
        warmte: { type: 'integer', description: '1 zacht – 5 heet/scherp' } } },
      aromas: { type: 'array', items: { type: 'string', enum: AROMAS.map(a => a[0]) }, description: 'Belangrijkste aroma-groepen (hooguit 5).' },
      serveren: { type: 'array', items: { type: 'string' }, description: 'Hoe je hem drinkt of waarin hij lekker is (puur, met een druppel water, op ijs, bekende cocktails), kort en in het Nederlands (hooguit 5).' },
      prijs: { type: 'string', description: 'Prijsindicatie per fles in euro als je die vond ("± € 45", "€ 30–40").' },
      ratings: { type: 'array', description: 'Alleen ratings die je echt in de zoekresultaten zag, met de link van die pagina. Niets verzinnen of schatten.', items: { type: 'object', properties: {
        bron: { type: 'string', description: 'Site, wedstrijd of criticus: Whiskybase, Distiller, Difford\'s Guide, IWSC…' },
        score: { type: 'string', description: 'Zoals vermeld: "4,2", "88", "8,6".' },
        schaal: { type: 'integer', enum: [5, 10, 20, 100] },
        aantal: { type: 'string', description: 'Aantal beoordelingen als dat erbij staat, bv. "1.245".' },
        jaar: { type: 'string', description: 'Batch, botteljaar of editie waar deze rating bij hoort, als dat anders kan zijn.' },
        url: { type: 'string', description: 'Link van de pagina met deze rating, precies zoals in de zoekresultaten.' }
      }, required: ['bron', 'score', 'schaal', 'url'] } },
      let_op: { type: 'string', description: 'Korte waarschuwing als je twijfelt of het dezelfde fles of editie is.' }
    }, required: ['gevonden', 'naam'] }
  };
  function opzoekVraag(d) {
    const wat = [d.merk, d.naam, d.leeftijd ? d.leeftijd + ' jaar' : '', d.vat, d.regio, d.land].filter(Boolean).join(' · ');
    return [
      'Zoek deze drank op internet: ' + wat + ' (' + ((SOORT[d.soort] || {}).naam || 'drank') + ').',
      'Gebruik web search (hooguit 4 keer). Zoek eerst op de grote ratingsites voor deze soort (whisky: Whiskybase en Distiller; rum: Rum Ratings en Distiller; tequila/mezcal: Tequila Matchmaker; anders Distiller en Difford\'s Guide), daarna naar recensies en wedstrijden (' + SITES + ').',
      'Zet daarna alles in de tool "drank". Schrijf in het Nederlands en in je eigen woorden.',
      'Ratings: alleen wat je in de zoekresultaten zag, elk met de link van die pagina. Liever geen rating dan een gok.',
      'Vind je de fles niet, zet gevonden op false.'
    ].join('\n');
  }
  function opzoekBody(d, model) {
    return {
      model, max_tokens: 3000,
      system: 'Je bent een kenner van sterke drank, likeuren en aperitieven die voor een Nederlandse liefhebber informatie opzoekt. Je verzint nooit ratings of feiten.',
      tools: [
        { type: 'web_search_20250305', name: 'web_search', max_uses: 4, user_location: { type: 'approximate', country: 'NL', timezone: 'Europe/Amsterdam' } },
        DRANK_TOOL
      ],
      tool_choice: { type: 'auto' },
      messages: [{ role: 'user', content: opzoekVraag(d) }]
    };
  }
  /** Vervolgvraag als Claude stopte zonder de tool (of gepauzeerd werd). */
  function vervolgBody(body, antwoord, forceer) {
    const msgs = body.messages.concat([{ role: 'assistant', content: antwoord.content }]);
    if (antwoord.stop_reason === 'pause_turn') return Object.assign({}, body, { messages: msgs });
    msgs.push({ role: 'user', content: 'Zet wat je vond nu in de tool "drank" (ook als je weinig vond).' });
    return Object.assign({}, body, { messages: msgs, tool_choice: forceer ? { type: 'tool', name: 'drank' } : body.tool_choice });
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
  /** Laatste aanroep van de tool "drank" in de antwoorden, of null. */
  function drankInput(antwoorden) {
    for (let i = (antwoorden || []).length - 1; i >= 0; i--) {
      const b = ((antwoorden[i] || {}).content || []).filter(x => x.type === 'tool_use' && x.name === 'drank').pop();
      if (b && b.input) return b.input;
    }
    return null;
  }
  /** Antwoord van het opzoeken → info voor bij de fles. Ratings zonder echte link uit de zoekresultaten vallen weg. */
  function infoUit(inp, resultaten, nu) {
    inp = inp || {};
    const bekend = new Map((resultaten || []).map(r => [normUrl(r.url), r]));
    const ratings = [], gezien = new Set();
    (inp.ratings || []).forEach(r => {
      const k = normUrl(r && r.url);
      if (!k || !bekend.has(k)) return;                   // niet in de zoekresultaten: weg
      const schaal = [5, 10, 20, 100].includes(+r.schaal) ? +r.schaal : null;
      const sc = num(String(r.score || '').replace(/[^\d.,]/g, ''), 0, 100);
      if (!schaal || sc == null || sc > schaal || (schaal === 100 && sc < 40)) return;
      const bron = str(r.bron, 40) || host(r.url);
      const id = N(bron) + '|' + sc;
      if (gezien.has(id)) return;
      gezien.add(id);
      const tekst = schaal <= 10 || sc % 1 ? komma(sc, 1) : String(Math.round(sc));
      ratings.push({ bron, score: tekst, schaal, aantal: str(r.aantal, 20), jaar: str(r.jaar, 30), url: bekend.get(k).url });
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
      serveren: (inp.serveren || []).map(e => str(e, 50)).filter(Boolean).slice(0, 6),
      prijs: str(inp.prijs, 40),
      ratings, bronnen, let_op: str(inp.let_op, 200),
      drank: schoonDrank(inp),
      t: nu || Date.now()
    };
  }

  // ---------------------------------------------------------------- Claude: ingesproken proefnotitie
  const PROEF_TOOL = {
    name: 'proeven', description: 'Beoordeling van de drank uit wat de gebruiker insprak.',
    input_schema: { type: 'object', properties: Object.assign(
      Object.fromEntries(FACTOREN.map(f => [f.id, { type: 'number', description: `${f.naam} (${f.vraag}) 1–5, halve sterren mogen. Alleen als er iets over gezegd wordt.` }])),
      Object.fromEntries(PROFIEL.map(x => [x.id, { type: 'integer', description: `1 ${x.l.toLowerCase()} – 5 ${x.r.toLowerCase()}` }])),
      {
        eind: { type: 'number', description: 'Eindoordeel 1–5 als de gebruiker een cijfer of sterren noemt (een 8 = 4 sterren).' },
        aromas: { type: 'array', items: { type: 'string', enum: AROMAS.map(a => a[0]) } },
        opnieuw: { type: 'string', enum: ['ja', 'misschien', 'nee'], description: 'Zou hij hem weer kopen?' },
        bij: { type: 'string', description: 'Hoe gedronken of bij welke gelegenheid (puur, op ijs, in een cocktail, na het eten…), als genoemd.' },
        notitie: { type: 'string', description: 'Netjes uitgeschreven proefnotitie in de woorden van de gebruiker, kort.' }
      }), required: ['notitie'] }
  };
  const proefVraag = (tekst, d) => [
    'Iemand proeft ' + [d.merk, d.naam, d.leeftijd ? d.leeftijd + ' jaar' : ''].filter(Boolean).join(' ') + ' en sprak dit in (spraakherkenning, dus soms een woord verkeerd verstaan):',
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
    SOORTEN, SOORT, FACTOREN, PROFIEL, AROMAS, AROMA, OPNIEUW, PLEKKEN, VULLING, SITES, N, komma, leeftijd,
    berekend, score, punten, sterren, gemiddeld, naarVijf, schoonDrank, raadSoort, zelfde, filter, stats, bijnaOp, vullingTekst,
    ETIKET_TOOL, etiketVraag, etiketUit, DRANK_TOOL, opzoekVraag, opzoekBody, vervolgBody, normUrl, zoekResultaten, zoekFouten, zoekFoutTekst, aantalZoekopdrachten, drankInput, infoUit,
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
  async function leesEtiket(dataUrl) {
    const inp = await W().tool({ tool: ETIKET_TOOL, tekst: etiketVraag(), foto: dataUrl, max_tokens: 800 });
    return etiketUit(inp);
  }
  /** Drank opzoeken op internet. Geeft info (zie infoUit) met .zoekopdrachten. */
  async function zoekOp(d) {
    const body = opzoekBody(d, W().get().model);
    const antwoorden = [await post(body)];
    let vraag = body;
    for (let i = 0; i < 2 && !drankInput(antwoorden); i++) {
      const laatste = antwoorden[antwoorden.length - 1];
      vraag = vervolgBody(vraag, laatste, i === 1 || laatste.stop_reason !== 'pause_turn');
      antwoorden.push(await post(vraag));
    }
    const inp = drankInput(antwoorden), res = zoekResultaten(antwoorden), fouten = zoekFouten(antwoorden);
    if (!res.length && fouten.length) throw new Error(zoekFoutTekst(fouten[0]));
    if (!inp) throw new Error('Claude kwam niet met een antwoord. Probeer het nog eens.');
    return Object.assign(infoUit(inp, res), { zoekopdrachten: aantalZoekopdrachten(antwoorden) });
  }
  async function proef(tekst, d) {
    return proefUit(await W().tool({ tool: PROEF_TOOL, tekst: proefVraag(tekst, d), max_tokens: 900 }));
  }
  root.Drank = Object.assign(api, { ai: { klaar, instellen: u => W() ? W().instellen(u) : false, leesEtiket, zoekOp, proef } });
})(typeof window !== 'undefined' ? window : this);
