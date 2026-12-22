/* W2 Apps — Voorraadkast › Gerechten: de receptassistent (december 2026).

   - controleer(): de ingrediënten van een recept naast de voorraad leggen (aanwezig, zelfde product onder een andere naam,
     vervanger, ontbreekt; zout, peper, olie en water tellen als basis).
   - voorstellen(): recepten die je nu kunt maken, met voorrang voor wat bijna over de datum is.
   - watMoetErOp(): een paar dagen achter elkaar plannen zodat zoveel mogelijk van wat op moet, opgaat.
   - cocktails(): wat je kunt mixen met de drank (en sap, limoen …) die in huis is.
   - verzoekGerecht()/antwoordGerecht(): Claude vragen welke ingrediënten bij een gerecht horen (als het niet in de recepten staat).

   Los te laden in node (tests) en in de pagina als window.Gerecht. Laden ná kennis.js en kast.js. */
(function (root) {
  'use strict';
  const V = typeof module === 'object' && module.exports ? require('./kast.js') : root.Voorraad;
  const K = V.K;

  // ---------------------------------------------------------------- een receptregel kaal maken
  const EENHEID = /^\s*(?:(?:circa|ongeveer|ca\.?)(?=\s)\s*|±\s*)?(?:\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔]|\d+\s*\/\s*\d+)?(?:\s*(?:-|–|tot|à)\s*\d+(?:[.,]\d+)?)?\s*(?:x\s+)?(?:(?:g|gr|gram|kg|kilo|ml|cl|dl|l|liter|el|tl|eetlepels?|theelepels?|kl|koffielepels?|snufje|snuf|mespuntje|mespunt|scheutje|scheut|takjes?|teentjes?|tenen|teen|blaadjes?|handje|handjevol|plakjes?|schijfjes?|stuks?|st|blikjes?|blik|blikken|pakjes?|pak|pakken|zakjes?|zak|zakken|potjes?|pot|potten|bosjes?|bos|bakjes?|bakje|bekers?|bekertje|kopjes?|kop|glas|glazen|fles|flesje|stengels?|bollen|bol|druppels?|cm|stukjes?)\b\.?\s*)?(?:van\s+)?(?:de\s+|het\s+)?/i;
  function kaal(regel) {
    let t = String(regel || '').replace(/\([^)]*\)/g, ' ').replace(/\s*[,;:].*$/, '').replace(/\s+naar smaak\s*$/i, '').replace(/\s+(om te bakken|voor erbij|voor de garnering|optioneel)\s*$/i, '');
    t = t.replace(EENHEID, '').replace(/\s+/g, ' ').trim();
    return t;
  }
  const BASIS = /^(water|kraanwater|heet water|kokend water|zout|peper|zwarte peper|zout en peper|peper en zout|versgemalen peper|olie|olijfolie|zonnebloemolie|bakolie|ijs|ijsblokjes|crushed ijs)$/;
  const isBasis = naam => BASIS.test(K.N(naam));

  /** Wat er voor een recept bruikbaar is: alleen wat er is, geen schoonmaakspullen, en niets dat over de TGT-datum is. */
  /** Wat een ander voor zijn gerecht pakte (Weekmenu) telt ook niet mee. ik = mijn Samen-lid-id (standaard uit Samen). */
  const mijnId = () => (root.Samen && root.Samen.cfg && root.Samen.cfg.me ? root.Samen.cfg.me.id : '');
  function bruikbaar(items, vandaag, ik) {
    if (ik === undefined) ik = mijnId();
    return (items || []).filter(it => it.aantal > 0 && it.plek !== 'overig' && !(it.tht && vandaag && V.dagenTot(it.tht, vandaag) < 0 && V.datumSoort(it) === 'tgt') && !V.claimAnder(it, vandaag, ik));
  }

  /** Ingrediënten naast de voorraad leggen. Geeft {regels: [{regel, naam, status, item, tip, gelijk}], aanwezig, ontbreekt: [naam], vervangers, totaal, label, kleur}.
      status: aanwezig | synoniem (zelfde product, andere naam) | vervanger | basis (zout, peper …: heb je meestal) | ontbreekt. */
  /** Elke ingrediëntregel (één keer per naam) naast de voorraad. */
  function controleRegels(ingr, pool, opts) {
    const regels = [];
    const gezien = new Set();
    for (const r of ingr || []) {
      const naam = kaal(r);
      if (!naam || gezien.has(K.N(naam))) continue;
      gezien.add(K.N(naam));
      const v = V.vergelijk(pool, naam, opts.soorten ? { soorten: opts.soorten } : undefined);
      let status = v.status;
      if (status === 'ontbreekt' && isBasis(naam)) status = 'basis';
      regels.push({ regel: String(r), naam, status, item: v.item, tip: v.tip, gelijk: v.gelijk });
    }
    return regels;
  }
  function controleLabel(echt, ontbreekt, vervangers) {
    if (!echt) return 'Geen ingrediënten bekend';
    if (!ontbreekt.length) return vervangers ? 'Alles aanwezig (met vervanger)' : 'Alle ingrediënten aanwezig';
    return ontbreekt.length === 1 ? 'Bijna compleet · 1 ingrediënt ontbreekt' : `${ontbreekt.length} ingrediënten ontbreken`;
  }
  const controleKleur = (echt, ontbreekt) => (!echt ? 'grijs' : !ontbreekt.length ? 'groen' : ontbreekt.length <= 2 ? 'oranje' : 'rood');
  function controleer(ingr, items, opts) {
    opts = opts || {};
    const pool = opts.al ? items : bruikbaar(items, opts.vandaag);
    const regels = controleRegels(ingr, pool, opts);
    const ontbreekt = regels.filter(x => x.status === 'ontbreekt').map(x => x.naam);
    const vervangers = regels.filter(x => x.status === 'vervanger').length;
    const echt = regels.filter(x => x.status !== 'basis').length;
    const aanwezig = regels.filter(x => x.item).length;
    const label = controleLabel(echt, ontbreekt, vervangers);
    const kleur = controleKleur(echt, ontbreekt);
    return { regels, aanwezig, ontbreekt, vervangers, totaal: echt, label, kleur, compleet: echt > 0 && !ontbreekt.length };
  }

  // ---------------------------------------------------------------- wat moet er op
  const GEWICHT = { vandaag: 6, morgen: 5, over: 4, vriezer: 3, lang: 3, bijna: 2 };
  /** Wat op moet: items met een toestand die om opmaken vraagt (niet wat over de TGT is: dat is niet meer veilig). */
  function moetOp(items, vandaag) {
    return V.aandacht(items, vandaag).filter(x => GEWICHT[x.t.soort] && !(x.t.soort === 'over' && x.t.tgt) && x.item.plek !== 'overig' && x.item.plek !== 'drank')
      .map(x => ({ item: x.item, t: x.t, w: GEWICHT[x.t.soort] }));
  }
  const kort = x => `${x.item.naam.toLowerCase()} (${x.t.tekst.toLowerCase()})`;

  /** Recepten die nu goed uitkomen. recepten = [{id, titel, ingr: [regels], tijd, …}]. Geeft [{r, c, gebruikt: [{item, t}], score, waarom}]. */
  const heeftIngr = r => r && r.ingr && r.ingr.length;
  const metItem = (c, id) => c.regels.some(x => x.item && x.item.id === id);
  const teVeelOntbreekt = (c, opts) => c.ontbreekt.length > (opts.maxOntbreekt == null ? 3 : opts.maxOntbreekt);
  const voorstelScore = (w, frac, c, r) => w * 3 + frac * 8 - c.ontbreekt.length * 2.5 + (c.compleet ? 4 : 0) - c.vervangers * 0.5 + (r.fav ? 1.5 : 0);
  function waaromVan(gebruikt, echtAanwezig) {
    if (gebruikt.length) return 'Gebruikt ' + gebruikt.slice(0, 2).map(kort).join(' en ') + '.';
    return echtAanwezig.length >= 2 ? 'Maakt gebruik van ' + echtAanwezig.slice(0, 3).map(x => x.item.naam.toLowerCase()).join(', ') + ' uit de voorraad.' : '';
  }
  /** Eén recept als voorstel, of null als het niet uitkomt. */
  function voorstelVoor(r, pool, opId, opts) {
    if (!heeftIngr(r)) return null;
    const c = controleer(r.ingr, pool, { al: true });
    if (!c.totaal) return null;
    const echtAanwezig = c.regels.filter(x => x.item && x.status !== 'basis');
    if (!echtAanwezig.length) return null;
    if (opts.met && !metItem(c, opts.met)) return null;
    const gebruikt = [...new Map(c.regels.filter(x => x.item && opId.has(x.item.id)).map(x => [x.item.id, opId.get(x.item.id)])).values()];
    const w = gebruikt.reduce((s, x) => s + x.w, 0);
    const score = voorstelScore(w, echtAanwezig.length / c.totaal, c, r);
    if (teVeelOntbreekt(c, opts)) return null;
    return { r, c, gebruikt, score, waarom: waaromVan(gebruikt, echtAanwezig) };
  }
  function voorstellen(recepten, items, vandaag, opts) {
    opts = opts || {};
    const op = moetOp(items, vandaag), opId = new Map(op.map(x => [x.item.id, x]));
    const pool = bruikbaar(items, vandaag);
    const uit = [];
    for (const r of recepten || []) {
      const v = voorstelVoor(r, pool, opId, opts);
      if (v) uit.push(v);
    }
    return uit.sort((a, b) => b.score - a.score || a.r.titel.localeCompare(b.r.titel, 'nl')).slice(0, opts.n || 30);
  }

  /** "Wat moet er op?": een plan voor een paar dagen dat zoveel mogelijk opmaakt. Geeft
      {op: [{item, t}], plan: [{r, c, opgemaakt: [{item, t}], extra: [naam]}], gered, over: [{item, t}], extra: [naam]}. */
  function watMoetErOp(recepten, items, vandaag, opts) {
    opts = opts || {};
    const dagen = opts.dagen || 3;
    const op = moetOp(items, vandaag);
    const pool = bruikbaar(items, vandaag);
    const opId = new Map(op.map(x => [x.item.id, x]));
    if (!op.length) return { op, plan: [], gered: 0, over: [], extra: [] };
    const kand = (recepten || []).filter(heeftIngr).map(r => {
      const c = controleer(r.ingr, pool, { al: true });
      return { r, c, ids: new Set(c.regels.filter(x => x.item && opId.has(x.item.id)).map(x => x.item.id)) };
    }).filter(k => k.ids.size && k.c.ontbreekt.length <= 4);
    const gedekt = new Set(), plan = [], gekozen = new Set();
    for (let d = 0; d < dagen; d++) {
      const best = besteDag(kand, gekozen, gedekt, opId);
      if (!best) break;
      gekozen.add(best.k.r.id);
      best.nieuw.forEach(id => gedekt.add(id));
      plan.push({ r: best.k.r, c: best.k.c, opgemaakt: best.nieuw.map(id => opId.get(id)), extra: best.k.c.ontbreekt.slice() });
      if (gedekt.size === op.length) break;
    }
    const extra = [...new Map(plan.flatMap(p => p.extra).map(x => [K.N(x), x])).values()];
    return { op, plan, gered: gedekt.size, over: op.filter(x => !gedekt.has(x.item.id)), extra };
  }

  /** "Wat moet er op?": het recept dat er vandaag het meeste bij opmaakt van wat nog niet gedekt is. */
  function besteDag(kand, gekozen, gedekt, opId) {
    let best = null, bs = 0;
    for (const k of kand) {
      if (gekozen.has(k.r.id)) continue;
      const nieuw = [...k.ids].filter(id => !gedekt.has(id));
      if (!nieuw.length) continue;
      const w = nieuw.reduce((s, id) => s + opId.get(id).w, 0);
      const echt = k.c.regels.filter(x => x.item && x.status !== 'basis').length;
      const s = w * 3 + nieuw.length * 2 - k.c.ontbreekt.length * 1.5 + (echt / Math.max(1, k.c.totaal)) * 2 + (k.r.fav ? 0.5 : 0);
      if (s > bs) { bs = s; best = { k, nieuw }; }
    }
    return best;
  }

  // ---------------------------------------------------------------- cocktails
  /** Wat je kunt mixen: {kan: [...], alternatief: [...], bijna: [...]}, elk [{c (cocktail), k (controle)}]. */
  function cocktails(items, opts) {
    opts = opts || {};
    const pool = (items || []).filter(it => it.aantal > 0 && it.plek !== 'overig');
    const uit = { kan: [], alternatief: [], bijna: [] };
    for (const c of K.COCKTAILS) {
      if (opts.alcoholvrij && !c.alcoholvrij) continue;
      const k = controleer(c.ingr, pool, { al: true });
      const bak = cocktailBak(k);
      if (bak) uit[bak].push({ c, k });
    }
    uit.bijna.sort((a, b) => a.k.ontbreekt.length - b.k.ontbreekt.length);
    return uit;
  }
  /** Kan (alles er), alternatief (met een vervanger), bijna (1 of 2 ontbreken) of niets. */
  function cocktailBak(k) {
    const basis = k.regels[0];
    if (!basis || !basis.item) return '';   // zonder de hoofddrank heeft het geen zin
    const aanpassen = k.regels.filter(x => x.status === 'vervanger' && !x.gelijk).length;
    if (!k.ontbreekt.length) return aanpassen ? 'alternatief' : 'kan';
    return k.ontbreekt.length <= 2 && basis.status !== 'vervanger' ? 'bijna' : '';
  }

  // ---------------------------------------------------------------- Claude: welke ingrediënten horen bij een gerecht?
  const TOOL = {
    name: 'recept',
    description: 'Het recept van het gevraagde gerecht, zoals het in Nederland meestal gemaakt wordt.',
    input_schema: {
      type: 'object',
      properties: {
        titel: { type: 'string', description: 'Nederlandse naam van het gerecht.' },
        personen: { type: 'integer' },
        tijd: { type: 'integer', description: 'Bereidingstijd in minuten.' },
        soort: { type: 'string', enum: ['hoofdgerecht', 'voorgerecht', 'bijgerecht', 'soep', 'salade', 'ontbijt', 'lunch', 'nagerecht', 'snack', 'bakken', 'drankje'] },
        ingredienten: { type: 'array', items: { type: 'string' }, description: 'Elk ingrediënt met hoeveelheid voor dit aantal personen, gewone Nederlandse supermarktnamen ("200 g spekjes", "3 eieren").' },
        stappen: { type: 'array', items: { type: 'string' }, description: 'Korte bereidingsstappen.' },
        bestaat: { type: 'boolean', description: 'false als het geen bekend gerecht is of je het niet zeker weet.' }
      },
      required: ['titel', 'ingredienten', 'bestaat']
    }
  };
  function verzoekGerecht(naam, opts) {
    opts = opts || {};
    return {
      model: opts.model || 'claude-sonnet-5-5', max_tokens: 1500, tools: [TOOL], tool_choice: { type: 'tool', name: 'recept' },
      messages: [{ role: 'user', content: [{ type: 'text', text: `Geef het gewone recept voor: «${String(naam || '').slice(0, 120)}», voor ${opts.personen || 2} personen. Gebruik gewone ingrediënten uit een Nederlandse supermarkt en verzin geen bijzondere varianten. Weet je niet wat het is, zet bestaat op false.` }] }]
    };
  }
  /** Antwoord van Claude → {titel, personen, tijd, soort, ingr, stappen} of een Error. */
  function leesBody(body) {
    if (typeof body !== 'string') return body;
    try { return JSON.parse(body); } catch (e) { return null; }
  }
  const lijstVan = x => (Array.isArray(x) ? x : []);
  function antwoordGerecht(status, body) {
    const j = leesBody(body);
    if (status !== 200 || !j) throw new Error(V.foutTekst(status, j));
    const blok = (j.content || []).find(b => b.type === 'tool_use' && b.name === 'recept');
    if (!blok || !blok.input) throw new Error('Claude gaf geen recept terug. Probeer het nog eens.');
    const x = blok.input;
    if (x.bestaat === false) throw new Error('Claude kent dit gerecht niet. Probeer een andere naam of plak een link naar het recept.');
    const ingr = lijstVan(x.ingredienten).map(s => String(s).trim()).filter(Boolean).slice(0, 40);
    if (!ingr.length) throw new Error('Claude gaf geen ingrediënten terug.');
    return receptUit(x, ingr);
  }
  function receptUit(x, ingr) {
    return { titel: V.N(x.titel) ? String(x.titel).slice(0, 80) : 'Gerecht', personen: +x.personen || null, tijd: +x.tijd || null, soort: String(x.soort || ''),
      ingr, stappen: lijstVan(x.stappen).map(String).slice(0, 20) };
  }

  /** Recepten zoeken op naam (in de catalogus van het Weekmenu en je eigen recepten). */
  function zoekRecept(recepten, q) {
    const n = V.N(q);
    if (!n) return [];
    const STOP = new Set(['de', 'het', 'een', 'en', 'met', 'van', 'uit', 'in', 'op', 'of', 'a', 'la', 'al', 'alla', 'au', 'with', 'and']);
    const w = n.split(' ').filter(x => x.length >= 2 && !STOP.has(x));
    if (!w.length) return [];
    return (recepten || []).map(r => {
      const t = V.N(r.titel);
      let s = 0;
      if (t === n) s = 100; else if (t.includes(n)) s = 50;
      else { const hit = w.filter(x => t.split(' ').some(y => y === x || (x.length >= 4 && y.startsWith(x)) || (x.length >= 5 && V.afstand(x, y) <= 1))).length; s = hit === w.length ? 20 + hit : w.length >= 3 && hit >= w.length - 1 ? 10 + hit : 0; }
      return { r, s };
    }).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.r);
  }

  const api = { kaal, isBasis, bruikbaar, controleer, moetOp, voorstellen, watMoetErOp, cocktails, TOOL, verzoekGerecht, antwoordGerecht, zoekRecept, GEWICHT };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Gerecht = api;
})(typeof window !== 'undefined' ? window : this);
