/* W2 Apps — Claude in de app (W2AI), gedeeld door Voorraadkast, Reizen, Bierkeuze, Boodschappen en Taken.

   Twee manieren om Claude te gebruiken (alleen op dit apparaat bewaard, gaat nooit mee met Samen):
   1. Code van Wouter ("W2AI:<subdomein>:<code>"): de vraag gaat via het tussenstation van Wouter
      (Cloudflare Worker w2-claude, zie tools/claude-proxy). Daar staat zijn sleutel; per code een daglimiet.
   2. Eigen API-sleutel (sk-ant-…) van console.anthropic.com: de vraag gaat rechtstreeks naar Claude.
   Opslag: W2D 'voorraad-ai' = {key, model, code} (naam van vóór december 2026, toen alleen de Voorraadkast Claude gebruikte).

   Los te testen in node (tests/ai.test.js): leesCode, foutTekst, toolInput, proxyUrl. */
(function (root) {
  'use strict';

  const MODELLEN = [
    { id: 'claude-sonnet-5-5', naam: 'Nauwkeurig (Sonnet)', uitleg: 'Leest ook de afkortingen op een kassabon goed. ± 1–2 cent per foto.' },
    { id: 'claude-haiku-5-5', naam: 'Snel en goedkoop (Haiku)', uitleg: 'Minder dan een tiende cent per foto, maar mist vaker iets.' }
  ];
  const WORKER = 'w2-claude';
  const modelNaam = id => /sonnet/.test(id) ? 'Sonnet (nauwkeurig)' : /haiku/.test(id) ? 'Haiku (snel en goedkoop)' : /opus/.test(id) ? 'Opus (slimst, duurst)' : id;

  /** "W2AI:woetoe:tessa-7f3k9q" (of met spaties / kleine letters) → {sub, code} of null. */
  function leesCode(s) {
    const m = /^\s*w2ai\s*[:/\s]\s*([a-z0-9][a-z0-9-]{0,62})\s*[:/\s]\s*([a-z0-9][a-z0-9-]{5,47})\s*$/i.exec(String(s || ''));
    return m ? { sub: m[1].toLowerCase(), code: m[2].toLowerCase() } : null;
  }
  const proxyUrl = sub => `https://${WORKER}.${sub}.workers.dev`;

  /** Fout van Claude of het tussenstation → Nederlandse uitleg. viaCode = via de code van Wouter. */
  /** Fouten van het tussenstation zelf (via de code van Wouter). */
  const W2_FOUT = {
    w2_code: () => 'De code van Wouter klopt niet (meer). Vraag hem om een nieuwe en vul die in bij Instellingen › Claude.',
    w2_limiet: msg => msg || 'De daglimiet van je code is bereikt. Morgen kan het weer.',
    w2_te_groot: () => 'De foto of tekst is te groot voor het tussenstation. Probeer een kleinere foto.',
  };
  /** Fouten van Claude op volgorde: [status, fouttype, tekst met eigen sleutel, tekst via de code]. */
  const CLAUDE_FOUT = [
    [401, 'authentication_error', 'De API-sleutel klopt niet. Kijk hem na bij Instellingen › Claude.', 'Het tussenstation van Wouter heeft geen geldige sleutel. Laat het Wouter weten.'],
    ['tegoed', '', 'Er staat geen tegoed meer op je Claude-account. Vul het aan op console.anthropic.com › Billing.', 'Het tegoed van Wouter bij Claude is op. Laat het hem weten.'],
    [403, 'permission_error', 'Deze sleutel mag dit model niet gebruiken. Kies een ander model of maak een nieuwe sleutel.'],
    [413, 'request_too_large', 'De foto is te groot. Probeer het met een kleinere foto.'],
    [429, 'rate_limit_error', 'Even te veel tegelijk (of de maandlimiet is bereikt). Probeer het zo opnieuw.'],
    [529, 'overloaded_error', 'Claude is even erg druk. Probeer het over een minuutje opnieuw.'],
    [404, 'not_found_error', 'Dat model bestaat niet (meer). Kies een ander model bij Instellingen › Claude.', 'Het tussenstation van Wouter is (nog) niet bereikbaar. Laat het hem weten.'],
  ];
  const isTegoed = msg => /credit balance|billing|purchase credits/i.test(msg);
  const pastBij = (st, type, status, e, msg) => (st === 'tegoed' ? isTegoed(msg) : status === st || e.type === type);
  function foutTekst(status, j, viaCode) {
    const e = (j && j.error) || {}, msg = String(e.message || '');
    if (status === 0) return 'Geen verbinding met Claude. Heb je internet?';
    if (Object.prototype.hasOwnProperty.call(W2_FOUT, e.type)) return W2_FOUT[e.type](msg);
    const f = CLAUDE_FOUT.find(([st, type]) => pastBij(st, type, status, e, msg));
    return f ? (viaCode && f[3]) || f[2] : algemeneFout(status, msg);
  }
  const algemeneFout = (status, msg) => 'Claude gaf een fout' + (status ? ' (' + status + ')' : '') + (msg ? ': ' + msg : '') + '.';

  /** Antwoord (tekst of object) → input van de tool-aanroep `naam`. Gooit een Error met uitleg. */
  const alsJson = body => { if (typeof body !== 'string') return body; try { return JSON.parse(body); } catch (e) { return null; } };
  function toolInput(status, body, naam, viaCode) {
    const j = alsJson(body);
    if (status !== 200 || !j || j.type === 'error') throw new Error(foutTekst(status, j, viaCode));
    const blok = (j.content || []).find(b => b.type === 'tool_use' && b.name === naam);
    if (!blok || !blok.input) throw new Error('Claude gaf geen antwoord in de goede vorm. Probeer het nog eens.');
    return Object.assign({}, blok.input, { __onvolledig: j.stop_reason === 'max_tokens' });
  }

  /** Body voor een vraag met één tool (gedwongen aanroep). inhoud = tekst of [{image b64}, tekst]. */
  function vraagBody(opts) {
    const content = [];
    if (opts.foto) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: String(opts.foto).replace(/^data:[^,]*,/, '') } });
    content.push({ type: 'text', text: opts.tekst });
    return {
      model: opts.model || MODELLEN[0].id, max_tokens: opts.max_tokens || 2048,
      tools: [opts.tool], tool_choice: { type: 'tool', name: opts.tool.name },
      messages: [{ role: 'user', content }]
    };
  }

  // ---------------------------------------------------------------- nieuwe modellen (Sonnet 5.5 en later)
  // Sonnet 5.5 weigert een gedwongen tool (tool_choice "tool"/"any" → fout 400), denkt standaard na
  // (telt mee in max_tokens) en accepteert geen temperature/top_p/top_k. geschikt() maakt van elke vraag
  // er een die elk model aankan: tool_choice auto + de opdracht in de vraag zelf. Komt er toch geen
  // tool-aanroep terug, dan vraagt nogEens() het één keer opnieuw. Hetzelfde staat in het tussenstation.
  const DENKT = /^claude-sonnet-([5-9]|\d\d)/;
  const eersteTool = b => ((b.tools || [])[0] || {}).name || '';
  const gedwongenTool = (tc, b) => tc && (tc.type === 'tool' || tc.type === 'any') && Array.isArray(b.messages) && b.messages.length;
  /** Gedwongen tool → tool_choice auto, met de opdracht in de laatste vraag. Geeft de naam van de tool ('' = maakt niet uit). */
  function nietDwingen(b, tc) {
    const gedwongen = tc.type === 'tool' && tc.name ? tc.name : '';
    b.tool_choice = { type: 'auto' };
    const naam = gedwongen || eersteTool(b);
    const l = b.messages[b.messages.length - 1];
    const inhoud = typeof l.content === 'string' ? [{ type: 'text', text: l.content }] : (l.content || []).slice();
    inhoud.push({ type: 'text', text: `Geef je antwoord alleen door de tool "${naam}" aan te roepen, zonder losse tekst ernaast.` });
    b.messages = b.messages.slice(0, -1).concat([Object.assign({}, l, { content: inhoud })]);
    return gedwongen;
  }
  function geschikt(body) {
    const b = Object.assign({}, body);
    const tc = b.tool_choice;
    const gedwongen = gedwongenTool(tc, b) ? nietDwingen(b, tc) : null;
    delete b.temperature; delete b.top_p; delete b.top_k;
    if (DENKT.test(String(b.model || ''))) {
      if (!b.thinking) b.thinking = { type: 'between_tools' };
      b.max_tokens = Math.max(+b.max_tokens || 0, 4096);
    }
    return { body: b, gedwongen };
  }
  /** Zit er een tool-aanroep in het antwoord? naam '' = maakt niet uit welke. */
  const heeftTool = (j, naam) => !!(j && (j.content || []).some(x => x.type === 'tool_use' && (!naam || x.name === naam)));
  /** Tweede poging: het antwoord erachter en de vraag om nu de tool te gebruiken. */
  function nogEens(b, j, naam) {
    const n = naam || eersteTool(b);
    return Object.assign({}, b, { messages: b.messages.concat([
      { role: 'assistant', content: j.content },
      { role: 'user', content: [{ type: 'text', text: `Roep nu de tool "${n}" aan met je antwoord.` }] }
    ]) });
  }

  // ---------------------------------------------------------------- inspreken: lijsten en taken
  const TELWOORD = { een: 1, één: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, twaalf: 12, paar: 2 };
  /** Ingesproken lijstje zonder Claude: "melk, twee broden en eieren" → ["melk", "2 broden", "eieren"]. */
  function splitsRegels(tekst) {
    return String(tekst || '')
      .split(/\s*(?:[,;.!?\n]|\ben\b|\bplus\b|\bverder\b|\book nog\b|\bnog\b)\s*/i)
      .map(x => x.replace(/^((ook|nog|en|graag)\s+)+/i, '').replace(/^een paar\s+/i, '2 ').trim())
      .filter(x => x.length > 1)
      .map(x => { const m = /^([a-zé]+)\s+(.+)$/i.exec(x); const n = m && TELWOORD[m[1].toLowerCase()]; return n && n > 1 ? n + ' ' + m[2] : n === 1 ? m[2] : x; });
  }
  const LIJST_TOOL = {
    name: 'lijst',
    description: 'De dingen voor op de boodschappenlijst.',
    input_schema: { type: 'object', properties: { regels: { type: 'array', items: { type: 'object', properties: {
      tekst: { type: 'string', description: 'Product zoals op een boodschappenlijst, kort, Nederlands, met hoofdletter ("Halfvolle melk", "Bananen").' },
      aantal: { type: 'integer', description: 'Aantal als het genoemd is, anders weglaten.' } }, required: ['tekst'] } } }, required: ['regels'] }
  };
  const lijstVraag = tekst => [
    'Iemand sprak dit in voor de boodschappenlijst (spraakherkenning, dus soms een woord verkeerd verstaan):',
    '«' + String(tekst || '').slice(0, 2000) + '»',
    'Zet elk product apart in de tool "lijst". Verbeter duidelijke verspreekfouten. Sla woorden als "en", "ook nog", "graag" over.'
  ].join('\n');
  const TAKEN_TOOL = {
    name: 'taken',
    description: 'De taken die iemand insprak.',
    input_schema: { type: 'object', properties: { taken: { type: 'array', items: { type: 'object', properties: {
      titel: { type: 'string', description: 'Korte taak, begint met een werkwoord of onderwerp ("Tandarts bellen", "Paspoort verlengen").' },
      uiterlijk: { type: 'string', description: 'Datum waarop het moet gebeuren of af moet zijn, als JJJJ-MM-DD. Alleen als er een dag of datum genoemd wordt ("vrijdag", "morgen", "voor 8 december").' },
      lijst: { type: 'string', description: 'Naam van de lijst als die genoemd wordt of duidelijk past bij een bestaande lijst; anders leeg.' },
      uitleg: { type: 'string', description: 'Extra uitleg als die er is (telefoonnummer, waar, hoe).' } }, required: ['titel'] } } }, required: ['taken'] }
  };
  const takenVraag = (tekst, vandaag, lijsten) => [
    `Vandaag is het ${vandaag} (${['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][new Date(vandaag + 'T12:00').getDay()]}).`,
    'Iemand sprak dit in voor zijn takenlijst (spraakherkenning, dus soms een woord verkeerd verstaan):',
    '«' + String(tekst || '').slice(0, 2000) + '»',
    (lijsten && lijsten.length ? 'Bestaande lijsten: ' + lijsten.join(', ') + '.' : ''),
    'Zet elke taak apart in de tool "taken". Een weekdag betekent de eerstvolgende (vandaag niet meegerekend, tenzij "vandaag").'
  ].filter(Boolean).join('\n');

  const api = { MODELLEN, WORKER, leesCode, proxyUrl, foutTekst, toolInput, vraagBody, geschikt, heeftTool, nogEens, splitsRegels, LIJST_TOOL, lijstVraag, TAKEN_TOOL, takenVraag };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de app / browser
  const D = root.W2D;
  const KEY = 'voorraad-ai';
  const get = () => Object.assign({ key: '', model: MODELLEN[0].id, code: '' }, (D && D.get(KEY, null)) || {});
  const set = v => D.set(KEY, Object.assign(get(), v));
  /** 'code' | 'sleutel' | '' */
  const bron = () => { const c = get(); return leesCode(c.code) ? 'code' : c.key ? 'sleutel' : ''; };

  /** Ruwe vraag (body voor /v1/messages). Geeft {status, txt, viaCode}; gooit alleen bij geen verbinding.
      Via een code kiest het tussenstation het model (stelt Wouter in) en maakt het de vraag geschikt;
      met een eigen sleutel doet de app dat hier zelf. */
  async function post(body, timeout) {
    const c = get(), code = leesCode(c.code);
    if (!code && !c.key) throw new Error('Claude staat nog niet aan op deze telefoon. Vul de code van Wouter (of een eigen sleutel) in bij Instellingen › Claude.');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeout || 120000);
    const stuur = b => code
      ? fetch(proxyUrl(code.sub) + '/v1/messages', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-w2-code': code.code }, body: JSON.stringify(b) })
      : fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify(b)
      });
    let antw;
    try {
      antw = code ? await lees(stuur(body)) : await zelfVragen(stuur, Object.assign({}, body, { model: body.model || c.model }));
    } catch (e) {
      clearTimeout(timer);
      throw new Error(geenVerbinding(e));
    }
    clearTimeout(timer);
    return { status: antw.status, txt: antw.txt, viaCode: !!code };
  }
  const lees = async p => { const r = await p; return { status: r.status, txt: await r.text().catch(() => '') }; };
  /** Met een eigen sleutel: de vraag geschikt maken, en nog één keer vragen als de tool niet aangeroepen werd. */
  async function zelfVragen(stuur, body) {
    const g = geschikt(body);
    const a = await lees(stuur(g.body));
    if (g.gedwongen === null || a.status !== 200) return a;
    const j = alsJson(a.txt);   // kapot: laat toolInput het melden
    return j && !heeftTool(j, g.gedwongen) ? lees(stuur(nogEens(g.body, j, g.gedwongen))) : a;
  }
  function geenVerbinding(e) {
    if (e && e.name === 'AbortError') return 'Claude deed er te lang over. Probeer het opnieuw.';
    return navigator.onLine === false ? 'Geen internet. Probeer het straks opnieuw.' : 'Kon Claude niet bereiken. Heb je internet?';
  }

  /** Vraag met één tool; geeft de input van de tool (zie vraagBody). */
  async function tool(opts) {
    const r = await post(vraagBody(Object.assign({ model: get().model }, opts)), opts.timeout);
    return toolInput(r.status, r.txt, opts.tool.name, r.viaCode);
  }

  /** Werkt het? Geeft een zin voor de gebruiker. Kost niets (lijst modellen / controle van de code). */
  async function test() {
    const c = get(), code = leesCode(c.code);
    try {
      if (code) {
        const r = await fetch(proxyUrl(code.sub) + '/check', { headers: { 'x-w2-code': code.code } });
        const j = await r.json().catch(() => null);
        if (r.ok && j && j.ok) return `De code werkt${j.naam ? ' (' + j.naam + ')' : ''}.${j.model ? ' Model: ' + modelNaam(j.model) + '.' : ''} Vandaag nog ${j.over} van de ${j.limiet} vragen.`;
        return foutTekst(r.status, j, true);
      }
      if (c.key) {
        const r = await fetch('https://api.anthropic.com/v1/models?limit=1', { headers: { 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } });
        if (r.ok) return 'De sleutel werkt.';
        return foutTekst(r.status, await r.json().catch(() => null), false);
      }
      return 'Claude staat nog niet aan.';
    } catch (e) { return 'Kon het niet controleren (geen internet?). Het is wel bewaard.'; }
  }

  /** Het uitklapdeel voor een eigen API-sleutel en model. */
  function eigenSleutelDeel(c, code, esc) {
    const kort = c.key ? c.key.slice(0, 10) + '…' + c.key.slice(-4) : '';
    return `<details${c.key && !code ? ' open' : ''}><summary>Of een eigen API-sleutel</summary>
        <label class="f">API-sleutel<input class="in" name="key" type="password" autocomplete="off" placeholder="${c.key ? 'Laat leeg om te houden' : 'sk-ant-…'}"></label>
        ${c.key ? `<div class="muted small">Ingesteld: ${esc(kort)}. <label><input type="checkbox" name="wis"> weghalen</label></div>` : '<div class="muted small">Van console.anthropic.com (los van een Claude-abonnement). Je betaalt per foto ± 1 à 2 cent.</div>'}
        <label class="f">Model (alleen met een eigen sleutel)<select class="in" name="model">${MODELLEN.map(m => `<option value="${m.id}"${m.id === c.model ? ' selected' : ''}>${esc(m.naam)}</option>`).join('')}</select></label>
      </details>`;
  }
  /** Blad om Claude in te stellen (code van Wouter of eigen sleutel). Geeft true als er iets bewaard is. */
  async function instellen(uitleg) {
    const U = root.UI;
    if (!U) return false;
    const { esc, sheet, toast } = U;
    const c = get(), code = leesCode(c.code);
    const s = sheet('Claude in W2', `
      <div class="muted small">${esc(uitleg || 'Claude leest foto\'s (kassabon, koelkast, bier, gerecht, bierkaart, reisbevestiging) en begrijpt wat je inspreekt.')}</div>
      <label class="f">Code van Wouter<input class="in" name="code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="W2AI:…:…" value="${esc(c.code || '')}"></label>
      <div class="muted small">Gekregen van Wouter? Plak hem hier. Dan hoef je zelf niets te regelen of te betalen; er is wel een daglimiet.</div>
      ${eigenSleutelDeel(c, code, esc)}
      <div class="muted small">Met een code van Wouter kiest Wouter welk model Claude gebruikt.</div>
      <div class="muted small">Code en sleutel blijven alleen op deze telefoon. Foto's en tekst gaan naar Claude om gelezen te worden en worden nergens bewaard.</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: controleerInstelling }]);
    const r = await s.done;
    if (r.value !== 'ok') return false;
    set(nieuweInstelling(r.form));
    if (bron()) { toast('Controleren…', 8000); toast(await test(), 4500); }
    else toast('Claude staat uit op deze telefoon.');
    return true;
  }
  /** Foutje in het blad (code of sleutel ziet er niet goed uit), of ''. */
  function controleerInstelling(f) {
    if (f.code.trim() && !leesCode(f.code)) return 'Deze code ziet er niet goed uit. Hij begint met W2AI:';
    if (f.key && f.key.trim() && !/^sk-ant-[\w-]{20,}$/.test(f.key.trim())) return 'Dit lijkt geen API-sleutel (die begint met sk-ant-).';
    return '';
  }
  /** Wat er bewaard wordt: model en code, een nieuwe sleutel (leeg = houden), of de sleutel weg. */
  function nieuweInstelling(f) {
    const v = { model: f.model, code: f.code.trim() };
    if (f.key && f.key.trim()) v.key = f.key.trim();
    if (f.wis) v.key = '';
    return v;
  }

  root.W2AI = Object.assign(api, { get, set, bron, klaar: () => !!bron(), post, tool, test, instellen });
})(typeof window !== 'undefined' ? window : this);
