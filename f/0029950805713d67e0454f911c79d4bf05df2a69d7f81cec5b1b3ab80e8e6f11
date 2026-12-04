/* W2 Apps — Bierkeuze: wat Claude doet (window.BierClaude; los te testen in node: tests/bier-claude.test.js).
   - foto van je gerecht → smaakprofiel (intensiteit, 6 smaken, kenmerken)
   - foto van de bierkaart → bieren met stijl en alcohol (+ gerechten die erop staan)
   - ingesproken feedback ("de Duvel was te bitter bij de zalm") → 👍/👎, bijstelling van gerecht en bier, notitie voor Tessa
   Claude doet alleen een voorstel; jij bevestigt, en voor iedereen telt het pas als Tessa het goedkeurt. */
(function (root) {
  'use strict';
  const SMAKEN = ['zoet', 'zuur', 'zout', 'pikant', 'vet', 'bitter'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const int = (v, a, b, d) => { const n = Math.round(+v); return Number.isFinite(n) ? clamp(n, a, b) : d; };

  // ---------------------------------------------------------------- gerecht
  function gerechtTool(kenmerken) {
    const p = { intensiteit: { type: 'integer', description: '1 = salade of witte vis, 3 = kip of pasta, 5 = stoofvlees, wild, BBQ, oude kaas.' } };
    SMAKEN.forEach(s => { p[s] = { type: 'integer', description: `Hoe ${s} het gerecht is, 0 (niet) tot 5 (heel erg).` }; });
    return {
      name: 'gerecht', description: 'Smaakprofiel van het gerecht op de foto.',
      input_schema: { type: 'object', properties: Object.assign({
        naam: { type: 'string', description: 'Korte Nederlandse naam van het gerecht ("Spareribs met friet", "Zalm met spinazie").' },
        kenmerken: { type: 'array', items: { type: 'string', enum: kenmerken }, description: 'Wat erin zit en hoe het bereid is.' },
        zeker: { type: 'number', description: 'Hoe zeker je bent wat het is, 0 tot 1.' }
      }, p), required: ['naam', 'intensiteit'].concat(SMAKEN) }
    };
  }
  const gerechtVraag = () => 'Wat voor gerecht is dit? Geef het smaakprofiel met de tool "gerecht", zoals een bierkenner het zou inschatten om er een bier bij te kiezen. Let op saus, bereiding (gegrild, gefrituurd, gestoofd) en bijgerechten. Is het geen eten, geef dan naam "Geen gerecht" en zeker 0.';
  function gerechtUit(inp, kenmerken) {
    const ok = new Set(kenmerken || []);
    const p = { i: int(inp.intensiteit, 1, 5, 3), ken: [...new Set((inp.kenmerken || []).filter(k => ok.has(k)))] };
    SMAKEN.forEach(s => { p[s] = int(inp[s], 0, 5, 0); });
    return { naam: String(inp.naam || 'Gerecht').trim().slice(0, 80), p, zeker: inp.zeker == null ? 0.8 : clamp(+inp.zeker || 0, 0, 1) };
  }

  // ---------------------------------------------------------------- bierkaart
  function kaartTool(stijlen) {
    return {
      name: 'bierkaart', description: 'De bieren (en eventueel gerechten) op de kaart.',
      input_schema: { type: 'object', properties: {
        bieren: { type: 'array', items: { type: 'object', properties: {
          naam: { type: 'string', description: 'Naam zoals op de kaart, zonder prijs en inhoud.' },
          stijl: { type: 'string', enum: stijlen, description: 'De bierstijl die het best past.' },
          alcohol: { type: 'number', description: 'Alcoholpercentage als het op de kaart staat of je het zeker weet.' }
        }, required: ['naam', 'stijl'] } },
        gerechten: { type: 'array', items: { type: 'string' }, description: 'Gerechten op de kaart (als die er ook op staan), kort.' }
      }, required: ['bieren'] }
    };
  }
  const kaartVraag = () => 'Dit is (een deel van) de kaart van een restaurant of café. Zet alle bieren erin met de tool "bierkaart" (ook van de tap en alcoholvrij), elk met de best passende stijl. Staan er ook gerechten op, zet die bij gerechten. Geen wijn, frisdrank of sterke drank.';

  // ---------------------------------------------------------------- ingesproken feedback
  const FEEDBACK_TOOL = {
    name: 'feedback', description: 'Wat de gebruiker vond van een bier bij een gerecht.',
    input_schema: { type: 'object', properties: {
      bier: { type: 'string', description: 'Het bier waar het over gaat (naam zoals in de lijst als het daar staat).' },
      gerecht: { type: 'string', description: 'Het gerecht, als het genoemd wordt; anders het huidige gerecht.' },
      oordeel: { type: 'string', enum: ['goed', 'slecht', 'geen'], description: 'Paste het bier goed of juist niet bij het gerecht?' },
      gerecht_bijstellen: { type: 'object', description: 'Alleen als de gebruiker iets over het gerecht zegt (bv. "het was veel vetter"): stappen −2 tot +2.',
        properties: Object.assign({ intensiteit: { type: 'integer' } }, Object.fromEntries(SMAKEN.map(s => [s, { type: 'integer' }]))) },
      bier_bijstellen: { type: 'object', description: 'Alleen als de gebruiker iets over het bier zegt (bv. "veel bitterder dan gedacht"): stappen −2 tot +2.',
        properties: Object.assign({ body: { type: 'integer' }, koolzuur: { type: 'integer' } }, Object.fromEntries(SMAKEN.map(s => [s, { type: 'integer' }]))) },
      notitie: { type: 'string', description: 'De kern van wat de gebruiker zei, in één of twee zinnen, voor de bierkenner die de adviezen beheert.' }
    }, required: ['oordeel', 'notitie'] }
  };
  function feedbackVraag(tekst, ctx) {
    ctx = ctx || {};
    return [
      'Iemand gebruikt een app die bier bij eten adviseert en sprak dit in (spraakherkenning, dus soms een woord verkeerd verstaan):',
      '«' + String(tekst || '').slice(0, 2000) + '»',
      ctx.gerecht ? `Het gerecht van nu: ${ctx.gerecht}.` : '',
      ctx.bieren && ctx.bieren.length ? `Bieren die nu in beeld zijn: ${ctx.bieren.join(', ')}.` : '',
      'Vat het samen met de tool "feedback". Verzin niets: alleen bijstellingen die de gebruiker echt noemt.'
    ].filter(Boolean).join('\n');
  }
  function feedbackUit(inp, ctx) {
    ctx = ctx || {};
    const MAG = ['intensiteit', 'body', 'koolzuur'].concat(SMAKEN);
    const stap = o => { const out = {}; Object.entries(o || {}).forEach(([k, v]) => { if (!MAG.includes(k)) return; const n = int(v, -2, 2, 0); if (n) out[k === 'intensiteit' ? 'i' : k] = n; }); return out; };
    const kies = (naam, lijst) => { const n = String(naam || '').trim(); if (!n) return ''; const l = (lijst || []).find(x => x.toLowerCase() === n.toLowerCase()) || (lijst || []).find(x => x.toLowerCase().includes(n.toLowerCase()) || n.toLowerCase().includes(x.toLowerCase())); return l || n; };
    return {
      bier: kies(inp.bier, ctx.bieren).slice(0, 58),
      gerecht: String(inp.gerecht || ctx.gerecht || '').trim().slice(0, 80),
      oordeel: inp.oordeel === 'goed' ? 1 : inp.oordeel === 'slecht' ? -1 : 0,
      gerechtD: stap(inp.gerecht_bijstellen),
      bierD: stap(inp.bier_bijstellen),
      notitie: String(inp.notitie || '').trim().slice(0, 480)
    };
  }
  /** Bijstelling (stappen) op een profiel toepassen. velden: lijst toegestane velden; grenzen per veld. */
  function bijgesteld(p, d) {
    const out = JSON.parse(JSON.stringify(p || {}));
    Object.entries(d || {}).forEach(([k, v]) => {
      if (k === 'i') out.i = clamp((+out.i || 3) + v, 1, 5);
      else if (k === 'body' || k === 'koolzuur') out[k] = clamp((+out[k] || 3) + v, 1, 5);
      else if (SMAKEN.includes(k)) out[k] = clamp((+out[k] || 0) + v, 0, 5);
    });
    return out;
  }

  const api = { gerechtTool, gerechtVraag, gerechtUit, kaartTool, kaartVraag, FEEDBACK_TOOL, feedbackVraag, feedbackUit, bijgesteld };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BierClaude = api;
})(typeof window !== 'undefined' ? window : this);
