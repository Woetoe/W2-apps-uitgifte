/* W2 Apps — Voorraadkast: de vraag aan Claude (foto of tekst → producten) en de modellen om uit te kiezen.
   Hoort bij kast.js (die laadt dit bestand in Node zelf; in de app staat het vóór kast.js). */
(function (root) {
  const MODELLEN = [
    { id: 'claude-sonnet-5-5', naam: 'Nauwkeurig (Sonnet)', uitleg: 'Leest ook de afkortingen op een kassabon goed. ± 1–2 cent per foto.' },
    { id: 'claude-haiku-5-5', naam: 'Snel en goedkoop (Haiku)', uitleg: 'Minder dan een tiende cent per foto, maar mist vaker iets op een bon.' }
  ];

  const HINT = {
    kast: 'een foto van een kast of plank met voorraad', koelkast: 'een foto van (een deel van) de koelkast', vriezer: 'een foto van de vriezer of een vriezerla',
    bon: 'een foto van een kassabon (meestal van de Vomar)', product: 'een foto van een of een paar losse producten'
  };
  /** Het gereedschap (tool) waarmee Claude de producten teruggeeft. */
  function maakTool(CATS, BIERSTIJLEN) {
    return {
      name: 'voorraad',
      description: 'De producten op de foto, om in de voorraadkast te zetten.',
      input_schema: {
        type: 'object',
        properties: {
          soort: { type: 'string', enum: ['kast', 'koelkast', 'vriezer', 'bon', 'product', 'anders'], description: 'Wat staat er op de foto: een kast, koelkast of vriezer, een kassabon, een paar losse producten, of iets anders.' },
          winkel: { type: 'string', description: 'Bij een kassabon: de winkel.' },
          producten: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                naam: { type: 'string', description: 'Gewone Nederlandse productnaam zoals op een boodschappenlijst: soort zonder merk ("Halfvolle melk", "Penne", "Kipfilet", "Gepelde tomaten"). Bij bier juist de biernaam ("Duvel", "Hertog Jan Pilsener").' },
                merk: { type: 'string' },
                aantal: { type: 'integer', description: 'Aantal verpakkingen of losse stuks (minstens 1).' },
                hoeveelheid: { type: 'string', description: 'Inhoud per stuk als die te zien is: "1 l", "500 g", "6 x 33 cl".' },
                cat: { type: 'string', enum: CATS, description: 'Afdeling: groente (ook fruit en verse kruiden), brood, zuivel (ook eieren), vlees (ook vis, vleeswaren, tofu), voorraad (houdbaar: pasta, rijst, blik, potten, sauzen, kruiden), snacks, diepvries, drinken (geen bier), bier, huishouden, verzorging, overig.' },
                plek: { type: 'string', enum: ['kast', 'koelkast', 'vriezer', 'drank', 'overig'], description: 'Waar het hoort: koelkast, vriezer, kast (houdbaar eten: voorraadkast), drank (bier, wijn, sterke drank, fris buiten de koelkast) of overig (schoonmaak, hygiëne, huishouden).' },
                tht: { type: 'string', description: 'Houdbaarheidsdatum als die echt leesbaar is, als JJJJ-MM-DD. Niet raden.' },
                houdbaar_dagen: { type: 'integer', description: 'Alleen als er geen datum te lezen is én het bederfelijk is (vers, gekoeld): hoeveel dagen vanaf vandaag het ongeveer goed blijft op die plek. Weglaten voor houdbare producten.' },
                bonregel: { type: 'string', description: 'Bij een kassabon: de regel precies zoals hij op de bon staat.' },
                bierstijl: { type: 'string', enum: BIERSTIJLEN, description: 'Alleen bij bier: de bierstijl die het best past (pils, witbier, weizen, blond, tripel, dubbel, quadrupel, ipa, stout, kriek…).' },
                alcohol: { type: 'number', description: 'Alleen bij bier: het alcoholpercentage als dat op het etiket staat of je het zeker weet.' },
                zeker: { type: 'number', description: 'Hoe zeker je bent dat dit klopt, 0 tot 1.' }
              },
              required: ['naam', 'aantal', 'cat', 'plek']
            }
          }
        },
        required: ['soort', 'producten']
      }
    };
  }
  // Uit kast.js (via maak): het netjes maken van een product, hoofdletter en de vaste plek.
  let schoon, cap, plekVoor;

  // ---------------------------------------------------------------- streepjescode → product (Open Food Facts)
  const offUrl = ean => 'https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(ean) + '.json?fields=product_name,product_name_nl,generic_name_nl,brands,quantity,categories_tags';
  const eanGoed = s => /^\d{8}$|^\d{12,14}$/.test(String(s || '').trim());
  /** Categorie uit de categorieën van Open Food Facts: de eerste die past, telt. */
  const OFF_CATS = [
    [/beers?\b|bieren/, 'bier'], [/wines|spirits|liqueurs|alcoholic|beverages|drinks|waters|sodas|juices/, 'drinken'], [/frozen/, 'diepvries'],
    [/dairies|dairy|cheeses|milks|yogurts|eggs|butters|creams/, 'zuivel'], [/meats|fishes|seafood|poultry|sausages|hams/, 'vlees'], [/breads|viennoiseries/, 'brood'],
    [/snacks|chips|biscuits|chocolates|candies|confectioneries|sweets/, 'snacks'], [/fruits|vegetables|fresh/, 'groente'], [/cleaning|household|detergents/, 'huishouden'],
    [/hygiene|cosmetics|toiletries/, 'verzorging'], [/pastas|rices|cereals|canned|sauces|condiments|spices|oils|groceries|coffees|teas|plant-based-foods/, 'voorraad']
  ];
  /** Antwoord van Open Food Facts → {naam, merk, hoeveelheid, cat, plek} of null. */
  function offProduct(body) {
    const j = leesJson(body);
    const p = j && j.status !== 0 ? j.product : null;
    if (!p) return null;
    const naam = String(p.product_name_nl || p.generic_name_nl || p.product_name || '').trim();
    if (!naam) return null;
    const cat = offCat(p);
    const merk = String(p.brands || '').split(',')[0].trim();
    return { naam: cap(naam).slice(0, 60), merk: merk.slice(0, 40), hoeveelheid: String(p.quantity || '').slice(0, 20), cat, plek: plekVoor(cat, naam) };
  }

  /** De categorie bij de categorieën van Open Food Facts ('overig' als er niets past). */
  function offCat(p) {
    const tags = (p.categories_tags || []).join(' ');
    const gevonden = OFF_CATS.find(([re]) => re.test(tags));
    return gevonden ? gevonden[1] : 'overig';
  }
  /** Tekst → JSON (null als het geen JSON is); al gelezen JSON blijft zoals het is. */
  function leesJson(body) {
    if (typeof body !== 'string') return body;
    try { return JSON.parse(body); } catch (e) { return null; }
  }

  /** Antwoord van Claude → {soort, winkel, producten (schoon), ruw}. Gooit een Error met een Nederlandse uitleg als het misging. */
  function antwoord(status, body, vandaag) {
    const j = leesJson(body);
    if (status !== 200 || !j || j.type === 'error') throw new Error(foutTekst(status, j));
    const inp = toolInvoer(j);
    const producten = (Array.isArray(inp.producten) ? inp.producten : []).map(p => claudeProduct(p, vandaag)).filter(Boolean);
    return { soort: String(inp.soort || ''), winkel: String(inp.winkel || ''), producten, onvolledig: j.stop_reason === 'max_tokens', tokens: j.usage || null };
  }
  /** Wat Claude met de tool "voorraad" teruggaf; zonder lijst een Error. */
  function toolInvoer(j) {
    const blok = (j.content || []).find(b => b.type === 'tool_use' && b.name === 'voorraad');
    if (!blok || !blok.input) throw new Error('Claude gaf geen lijst terug. Probeer het nog eens.');
    return blok.input;
  }
  /** Eén product uit het antwoord van Claude, netjes gemaakt, met merk, bonregel en hoe zeker Claude is (null = geen naam). */
  function claudeProduct(p, vandaag) {
    const s = schoon(p, vandaag);
    if (!s) return null;
    if (p.merk) s.merk = String(p.merk).slice(0, 40);
    if (p.bonregel) s.bonregel = String(p.bonregel).slice(0, 80);
    s.zeker = Math.max(0, Math.min(1, p.zeker == null ? 0.8 : +p.zeker || 0));
    return s;
  }
  /** Foutmeldingen van Claude: [status, soort fout, tekst]. Geen tegoed gaat voor (dat komt als gewone fout binnen). */
  const FOUTEN = [
    [401, 'authentication_error', 'De API-sleutel klopt niet. Kijk hem na in de instellingen (tandwiel).'],
    [403, 'permission_error', 'Deze sleutel mag dit model niet gebruiken. Kies een ander model of maak een nieuwe sleutel.'],
    [413, 'request_too_large', 'De foto is te groot. Probeer het met een kleinere foto.'],
    [429, 'rate_limit_error', 'Even te veel tegelijk (of je maandlimiet is bereikt). Probeer het zo opnieuw.'],
    [529, 'overloaded_error', 'Claude is even erg druk. Probeer het over een minuutje opnieuw.'],
    [404, 'not_found_error', 'Dat model bestaat niet (meer). Kies een ander model in de instellingen.']
  ];
  function foutTekst(status, j) {
    const e = (j && j.error) || {}, msg = String(e.message || '');
    if (status === 0) return 'Geen verbinding met Claude. Heb je internet?';
    if (status === 401 || e.type === 'authentication_error') return FOUTEN[0][2];
    if (/credit balance|billing|purchase credits/i.test(msg)) return 'Er staat geen tegoed meer op je Claude-account. Vul het aan op console.anthropic.com › Billing.';
    const f = FOUTEN.find(([st, soort]) => status === st || e.type === soort);
    return f ? f[2] : andereFout(status, msg);
  }
  const andereFout = (status, msg) => 'Claude gaf een fout' + (status ? ' (' + status + ')' : '') + (msg ? ': ' + msg : '') + '.';

  /** Maakt de onderdelen voor de vraag aan Claude; CATS, BIERSTIJLEN, schoon, cap en plekVoor komen uit kast.js. */
  function maak(kern) {
    const { CATS, BIERSTIJLEN } = kern;
    ({ schoon, cap, plekVoor } = kern);
    const TOOL = maakTool(CATS, BIERSTIJLEN);
    /** De vraag aan Claude (body voor POST /v1/messages). b64 = jpeg zonder "data:"-kop. */
    function verzoek(b64, opts) {
      opts = opts || {};
      const soort = HINT[opts.soort] ? `Het is ${HINT[opts.soort]}.` : 'Bepaal zelf wat voor foto het is.';
      const tekst = [
        `Vandaag is het ${opts.vandaag}. ${soort}`,
        'Zet alle producten die je herkent in de voorraadkast met de tool "voorraad". Regels:',
        '- Kassabon: elke gekochte regel is een product; vertaal afkortingen naar een gewone naam (bv. "VOM HALFV MELK 1L" → Halfvolle melk, 1 l). "2 x" of een aantal vooraan = aantal. Sla over: statiegeld, tasjes, kortingen, bonus/spaaracties, totalen, betaalregels. Bij gewogen producten is het aantal 1 met het gewicht als hoeveelheid.',
        '- Kast, koelkast of vriezer: alleen wat je echt ziet; tel zichtbare verpakkingen van hetzelfde product bij elkaar op. Raad niet naar wat er achter staat. Half opgemaakt telt als 1.',
        '- Houdbaarheid: een datum alleen als je hem echt kunt lezen. Anders bij verse/gekoelde producten een schatting in houdbaar_dagen (ongeopend), bij houdbare producten niets.',
        '- Bier: cat "bier", naam = de biernaam van het etiket, bierstijl = de stijl die het best past, alcohol als het op het etiket staat.',
        '- Plek: wat gekoeld moet in de koelkast, diepvries in de vriezer, houdbaar eten in de kast, bier/wijn/sterke drank/fris in drank (behalve als het in de koelkast staat), schoonmaak en verzorging in overig.',
        '- Namen in het Nederlands, kort, met hoofdletter, zonder merk (behalve bier).',
        'Staat er niets op dat in een voorraadkast hoort, geef dan een lege lijst.'
      ].join('\n');
      return {
        model: opts.model || MODELLEN[0].id,
        max_tokens: 4096,
        tools: [TOOL],
        tool_choice: { type: 'tool', name: 'voorraad' },
        messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }, { type: 'text', text: tekst }] }]
      };
    }
    /** De vraag aan Claude voor wat iemand insprak ("zes Hertog Jan in de koelkast en twee pakken melk"). */
    function verzoekTekst(tekst, opts) {
      opts = opts || {};
      const t = [
        `Vandaag is het ${opts.vandaag}. Iemand sprak dit in voor de voorraadkast (spraakherkenning, dus soms een woord verkeerd verstaan):`,
        '«' + String(tekst || '').slice(0, 2000) + '»',
        'Zet alles wat erbij komt in de voorraadkast met de tool "voorraad" (soort "anders"). Regels:',
        '- Aantallen uit de tekst ("zes", "een paar" = 2, "een krat" bier = 24 flesjes, "een sixpack" = 6). Geen aantal = 1.',
        '- Zegt iemand waar het staat (koelkast, vriezer, kast, drank, overig), gebruik dat als plek; anders waar het normaal hoort.',
        '- Verbeter duidelijke verspreekfouten van de spraakherkenning in productnamen (bv. "hartog jan" → Hertog Jan Pilsener).',
        '- Wat op is of weg moet hoort er niet in. Namen in het Nederlands, kort, met hoofdletter, zonder merk (behalve bier, met bierstijl).',
        '- Houdbaarheid: alleen een datum als die genoemd wordt; anders bij verse producten houdbaar_dagen.'
      ].join('\n');
      return {
        model: opts.model || MODELLEN[0].id, max_tokens: 2048, tools: [TOOL], tool_choice: { type: 'tool', name: 'voorraad' },
        messages: [{ role: 'user', content: [{ type: 'text', text: t }] }]
      };
    }

    return { MODELLEN, TOOL, verzoek, verzoekTekst, offUrl, eanGoed, offProduct, antwoord, foutTekst };
  }

  if (typeof module === 'object' && module.exports) module.exports = maak;
  else root.W2VoorraadClaude = maak;
})(typeof window !== 'undefined' ? window : this);
