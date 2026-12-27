/* W2 Apps — gedeelde rekenkern van de Wijnkelder (wijn.js) en de Drankkast (drank.js).

   Wat in beide precies hetzelfde werkte, staat hier één keer: getallen en tekst opschonen, de score van een
   beoordeling, sterren, het gemiddelde, het werk met de zoekresultaten van Claude en het verwerken van een
   ingesproken proefnotitie. Wat verschilt (factoren, smaakprofiel, aroma's, de naam van de tool) gaat als optie mee.

   W2KelderRekenen({ FACTOREN, PROFIEL, AROMA, OPNIEUW, tool }) → { clamp, num, str, N, komma, berekend, score, punten,
     sterren, gemiddeld, vervolgBody, normUrl, host, zoekResultaten, zoekFouten, zoekFoutTekst, aantalZoekopdrachten,
     ratingsUit, bronnenUit, toolInput, proefUit, klaar, post }

   In Node (tests) via require; in de app laden vóór wijn.js en drank.js. */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- hulpjes
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, a, b) => { const n = +String(v == null ? '' : v).replace(',', '.'); return v === '' || v == null || !Number.isFinite(n) ? null : clamp(n, a, b); };
  const str = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 120);
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const komma = (v, d) => (+v).toFixed(d == null ? 1 : d).replace('.', ',');

  /** 1–5 sterren → de 100-puntsschaal van critici en sites (1 → 70, 3 → 85, 4 → 92,5, 5 → 100). */
  const punten = s => s == null ? null : Math.round(70 + (clamp(s, 1, 5) - 1) * 7.5);
  /** Sterren als tekst: ★★★★☆ (halve ster als ⯪ zou op Android niet overal werken; we ronden af). */
  const sterren = s => { const n = Math.round(clamp(s || 0, 0, 5)); return '★'.repeat(n) + '☆'.repeat(5 - n); };

  // ---------------------------------------------------------------- Claude: zoekresultaten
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
  // ---------------------------------------------------------------- in de app: Claude via W2AI (ai.js)
  const W = () => root.W2AI;
  const klaar = () => !!(W() && W().klaar());
  async function post(body) {
    if (!W()) throw new Error('Claude is op deze pagina niet beschikbaar.');
    const r = await W().post(body, 150000);
    let j = null; try { j = JSON.parse(r.txt); } catch (e) { /* antwoord is geen JSON: foutmelding zonder details */ }
    if (r.status === 400 && /web.?search/i.test(r.txt)) throw new Error('Zoeken op internet staat uit voor deze Claude-sleutel. Zet Web search aan op console.anthropic.com (Settings › Privacy).');
    if (r.status !== 200 || !j || j.type === 'error') throw new Error(W().foutTekst(r.status, j, r.viaCode));
    return j;
  }

  // ---------------------------------------------------------------- wat per kelder verschilt
  function maak(o) {
    const { FACTOREN, PROFIEL, AROMA, OPNIEUW, tool } = o;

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
    /** Gemiddelde van alle beoordelingen van een fles. */
    function gemiddeld(lijst) {
      const s = (lijst || []).map(score).filter(v => v != null);
      return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length * 10) / 10 : null;
    }

    // ---------------------------------------------------------------- Claude: opzoeken
    /** Vervolgvraag als Claude stopte zonder de tool (of gepauzeerd werd). */
    function vervolgBody(body, antwoord, forceer) {
      const msgs = body.messages.concat([{ role: 'assistant', content: antwoord.content }]);
      if (antwoord.stop_reason === 'pause_turn') return Object.assign({}, body, { messages: msgs });
      msgs.push({ role: 'user', content: 'Zet wat je vond nu in de tool "' + tool + '" (ook als je weinig vond).' });
      return Object.assign({}, body, { messages: msgs, tool_choice: forceer ? { type: 'tool', name: tool } : body.tool_choice });
    }
    /** Laatste aanroep van de tool in de antwoorden, of null. */
    function toolInput(antwoorden) {
      for (let i = (antwoorden || []).length - 1; i >= 0; i--) {
        const b = ((antwoorden[i] || {}).content || []).filter(x => x.type === 'tool_use' && x.name === tool).pop();
        if (b && b.input) return b.input;
      }
      return null;
    }

    // ---------------------------------------------------------------- Claude: proefnotitie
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

    return { berekend, score, gemiddeld, vervolgBody, toolInput, proefUit };
  }

  // ---------------------------------------------------------------- Claude: wat online gevonden is
  const geldigeScore = (schaal, sc, min100) => !!schaal && sc != null && sc <= schaal && !(schaal === 100 && sc < min100);
  const scoreTekst = (schaal, sc) => schaal <= 10 || sc % 1 ? komma(sc, 1) : String(Math.round(sc));
  /** Ratings van Claude → alleen die met een link uit de zoekresultaten, op een bekende schaal en niet dubbel.
      opts: { schalen: [5, 20, 100], min100: 50 (lager op 100 telt niet), extra: r => ({ … velden erbij }) }. */
  function ratingsUit(lijst, resultaten, opts) {
    const bekend = new Map((resultaten || []).map(r => [normUrl(r.url), r]));
    const ratings = [], gezien = new Set();
    (lijst || []).forEach(r => {
      const k = normUrl(r && r.url);
      if (!k || !bekend.has(k)) return;                   // niet in de zoekresultaten: weg
      const schaal = opts.schalen.includes(+r.schaal) ? +r.schaal : null;
      const sc = num(String(r.score || '').replace(/[^\d.,]/g, ''), 0, 100);
      if (!geldigeScore(schaal, sc, opts.min100)) return;
      const bron = str(r.bron, 40) || host(r.url);
      const id = N(bron) + '|' + sc;
      if (gezien.has(id)) return;
      gezien.add(id);
      ratings.push(Object.assign({ bron, score: scoreTekst(schaal, sc), schaal, aantal: str(r.aantal, 20) }, opts.extra(r), { url: bekend.get(k).url }));
    });
    return ratings;
  }
  /** De bronnen om te tonen: eerst de pagina's waar een rating vandaan komt, dan de rest; hooguit 8. */
  function bronnenUit(ratings, resultaten) {
    const geciteerd = new Set(ratings.map(r => normUrl(r.url)));
    const res = resultaten || [];
    return res.filter(r => geciteerd.has(normUrl(r.url))).concat(res.filter(r => !geciteerd.has(normUrl(r.url))))
      .slice(0, 8).map(r => ({ titel: r.titel || host(r.url), url: r.url }));
  }

  const ALGEMEEN = { clamp, num, str, N, komma, punten, sterren, normUrl, host, zoekResultaten, zoekFouten, zoekFoutTekst,
    aantalZoekopdrachten, ratingsUit, bronnenUit, klaar, post };
  root.W2KelderRekenen = o => Object.assign({}, ALGEMEEN, maak(o));
  if (typeof module === 'object' && module.exports) module.exports = root.W2KelderRekenen;
})(typeof window !== 'undefined' ? window : globalThis);
