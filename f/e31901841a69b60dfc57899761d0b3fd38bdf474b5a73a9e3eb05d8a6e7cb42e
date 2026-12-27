/* W2 Apps — Reizen: foto laten lezen door Claude.

   Je maakt een foto van een boeking, voucher of scherm (bv. het ophaalpunt van een catamarantocht) en Claude
   haalt eruit wat je nodig hebt: wat, wanneer, waar verzamelen, hoe je er komt, boekingscode, wat je meeneemt.
   Daarna zet de app het (na controle) in de reis: een regel in Planning, het ophaalpunt bij Gegevens (met kaart),
   wat je meeneemt op de paklijst en de foto bij Documenten.

   Claude via W2AI (ai.js): code van Wouter of eigen sleutel, alleen op dit apparaat.
   Het rekenwerk staat los zodat het in Node te testen is (tests/reisfoto.test.js); in de pagina window.ReisFoto. */
(function (root) {
  'use strict';

  const SOORTEN = ['activiteit', 'vervoer', 'verblijf', 'eten', 'afspraak', 'anders'];
  const SOORT_EMOJI = { activiteit: '🎟️', vervoer: '🚐', verblijf: '🏨', eten: '🍽️', afspraak: '📅', anders: '📌' };
  const SOORT_DOC = { activiteit: 'Activiteit', vervoer: 'Vervoer', verblijf: 'Verblijf', eten: 'Restaurant', afspraak: 'Afspraak', anders: 'Document' };
  const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  const MON = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const MONN = { jan: 0, feb: 1, mrt: 2, maa: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, dec: 11 };

  const TOOL = {
    name: 'reis',
    description: 'Zet wat er op de foto staat in de reisplanning.',
    input_schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          description: 'Meestal één: de activiteit, rit, boeking of afspraak op de foto. Meer alleen als er echt meerdere losse dingen op staan.',
          items: {
            type: 'object',
            properties: {
              soort: { type: 'string', enum: SOORTEN, description: 'activiteit (tour, excursie, boottocht, museum), vervoer (transfer, huurauto, bus, vlucht), verblijf (hotel, appartement), eten (restaurant, reservering), afspraak, anders.' },
              titel: { type: 'string', description: 'Korte Nederlandse naam, hooguit 40 tekens, zonder dubbele punt. Bv. "Catamarantocht met snorkelen".' },
              aanbieder: { type: 'string', description: 'Bedrijf of organisator als die er staat (bv. "Spronk Catamarans").' },
              datum: { type: 'string', description: 'Datum als JJJJ-MM-DD, alleen als die echt op de foto staat. Niet raden.' },
              tijd: { type: 'string', description: 'Begin- of ophaaltijd als UU:MM, alleen als die erop staat.' },
              eindtijd: { type: 'string', description: 'Eindtijd als UU:MM, alleen als die erop staat.' },
              plek: { type: 'string', description: 'Waar je moet zijn of verzamelt (ophaalpunt, adres van het hotel of restaurant), kort: "Renaissance Marina, Paardenbaai".' },
              adres: { type: 'string', description: 'Volledig adres zoals het erop staat, met plaats.' },
              pluscode: { type: 'string', description: 'Google Plus Code als die erop staat, met plaats: "GX96+7FM Oranjestad".' },
              uitleg: { type: 'string', description: 'Hoe je het vindt of wat je moet doen, in het Nederlands, hooguit twee korte zinnen. Bv. "Loop langs Lucy\'s Restaurant; de rode catamaran aan het eind van de steiger."' },
              boekingscode: { type: 'string', description: 'Boekings-, reserverings- of ticketnummer als dat erop staat.' },
              telefoon: { type: 'string', description: 'Telefoonnummer van de aanbieder als dat erop staat.' },
              personen: { type: 'integer', description: 'Voor hoeveel personen, als dat erop staat.' },
              annuleren_tot: { type: 'string', description: 'Tot wanneer je kosteloos kunt annuleren, als dat erop staat: "JJJJ-MM-DD UU:MM" in de plaatselijke tijd die erbij staat.' },
              inbegrepen: { type: 'array', items: { type: 'string' }, description: 'Wat erbij zit, kort in het Nederlands (bv. "Open bar", "Snorkelen met schildpadden").' },
              meenemen: { type: 'array', items: { type: 'string' }, description: 'Wat je moet meenemen als dat erop staat, kort in het Nederlands (bv. "Handdoek", "Zwemkleding", "Paspoort").' }
            },
            required: ['soort', 'titel']
          }
        }
      },
      required: ['items']
    }
  };

  /** De vraag aan Claude (body voor POST /v1/messages). b64 = jpeg zonder "data:"-kop. */
  function verzoek(b64, opts) {
    opts = opts || {};
    const r = opts.reis || {};
    const reis = r.naam ? `De foto hoort bij de reis "${r.naam}"${r.bestemming ? ' naar ' + r.bestemming : ''}${r.van ? `, van ${r.van} tot ${r.tot || r.van}` : ''}.` : '';
    const tekst = [
      `Vandaag is het ${opts.vandaag || ''}. ${reis}`,
      'Dit is een foto of screenshot van een boeking, voucher, ticket, bevestigingsmail of scherm (soms een foto van een laptopscherm met schittering). Zet erin wat iemand op reis nodig heeft met de tool "reis". Regels:',
      '- Neem alleen over wat je echt kunt lezen. Raad geen datum, tijd of code; laat een veld dan weg.',
      '- Staat er een dag zonder jaar, gebruik dan het jaar waarin die dag binnen de reis valt.',
      '- Schrijf titel, uitleg, inbegrepen en meenemen in gewoon Nederlands; namen van plaatsen, bedrijven en straten zoals ze er staan.',
      '- Plek is waar je moet zijn (het ophaal- of verzamelpunt), niet waar de tocht naartoe gaat.',
      'Staat er niets op dat bij een reis hoort, geef dan een lege lijst.'
    ].join('\n');
    return {
      model: opts.model || 'claude-sonnet-5-5',
      max_tokens: 2048,
      tools: [TOOL],
      tool_choice: { type: 'tool', name: 'reis' },
      messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }, { type: 'text', text: tekst }] }]
    };
  }

  const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 200);
  const isoOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T12:00:00Z'));
  const tijdOk = s => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(s || '').trim()); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, '0') + ':' + m[2] : ''; };
  const lijst = (a, n) => (Array.isArray(a) ? a : []).map(x => str(x, 60)).filter(Boolean).slice(0, n || 12);

  /** Eén item uit het antwoord netjes maken (of null). */
  /** Alleen invullen als er iets is. */
  const zet = (it, k, v) => { if (v && (!Array.isArray(v) || v.length)) it[k] = v; };
  /** Gratis annuleren tot: "JJJJ-MM-DD" of "JJJJ-MM-DD UU:MM" (of ''). */
  function annuleren(v) {
    const ann = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}[:.]\d{2}))?/.exec(str(v, 20));
    if (!(ann && isoOk(ann[1]))) return '';
    return ann[1] + (ann[2] && tijdOk(ann[2]) ? ' ' + tijdOk(ann[2]) : '');
  }
  function schoon(p) {
    if (!p || typeof p !== 'object') return null;
    const titel = str(p.titel, 60).replace(/[:·]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!titel) return null;
    const it = { soort: SOORTEN.includes(p.soort) ? p.soort : 'anders', titel };
    const datum = str(p.datum, 10);
    zet(it, 'datum', isoOk(datum) ? datum : '');
    zet(it, 'tijd', tijdOk(p.tijd));
    zet(it, 'eindtijd', tijdOk(p.eindtijd));
    for (const k of ['aanbieder', 'plek', 'adres', 'pluscode', 'boekingscode', 'telefoon']) zet(it, k, str(p[k], 120));
    const pers = parseInt(p.personen, 10);
    if (pers > 0 && pers < 100) it.personen = pers;
    zet(it, 'annuleren', annuleren(p.annuleren_tot));
    zet(it, 'uitleg', str(p.uitleg, 300));
    zet(it, 'inbegrepen', lijst(p.inbegrepen));
    zet(it, 'meenemen', lijst(p.meenemen));
    return it;
  }

  /** Antwoord van Claude → {items}. Gooit een Error met een Nederlandse uitleg als het misging. */
  const alsJson = body => { if (typeof body !== 'string') return body; try { return JSON.parse(body); } catch (e) { return null; } };
  function antwoord(status, body) {
    const j = alsJson(body);
    if (status !== 200 || !j || j.type === 'error') throw new Error(foutTekst(status, j));
    const blok = (j.content || []).find(b => b.type === 'tool_use' && b.name === 'reis');
    if (!blok || !blok.input) throw new Error('Claude gaf niets terug. Probeer het nog eens.');
    const items = (Array.isArray(blok.input.items) ? blok.input.items : []).map(schoon).filter(Boolean).slice(0, 6);
    return { items, tokens: j.usage || null };
  }
  /** Foutmeldingen op volgorde: [status, fouttype, tekst]. Sleutel en tegoed gaan voor (zie foutTekst). */
  const SLEUTEL_FOUT = 'De API-sleutel klopt niet. Kijk hem na bij Voorraadkast › tandwiel.';
  const FOUTEN = [
    [403, 'permission_error', 'Deze sleutel mag dit model niet gebruiken. Kies een ander model bij Voorraadkast › tandwiel.'],
    [413, 'request_too_large', 'De foto is te groot. Probeer het met een kleinere foto.'],
    [429, 'rate_limit_error', 'Even te veel tegelijk (of je maandlimiet is bereikt). Probeer het zo opnieuw.'],
    [529, 'overloaded_error', 'Claude is even erg druk. Probeer het over een minuutje opnieuw.'],
    [404, 'not_found_error', 'Dat model bestaat niet (meer). Kies een ander model bij Voorraadkast › tandwiel.'],
  ];
  const GEEN_TEGOED = 'Er staat geen tegoed meer op je Claude-account. Vul het aan op console.anthropic.com › Billing.';
  const algemeneFout = (status, msg) => 'Claude gaf een fout' + (status ? ' (' + status + ')' : '') + (msg ? ': ' + msg : '') + '.';
  function foutTekst(status, j) {
    const e = (j && j.error) || {}, msg = String(e.message || '');
    if (status === 0) return 'Geen verbinding met Claude. Heb je internet?';
    if (status === 401 || e.type === 'authentication_error') return SLEUTEL_FOUT;
    if (/credit balance|billing|purchase credits/i.test(msg)) return GEEN_TEGOED;
    const f = FOUTEN.find(([st, type]) => status === st || e.type === type);
    return f ? f[2] : algemeneFout(status, msg);
  }

  // ---------------------------------------------------------------- in de reis zetten
  /** "vr 4 dec" voor 2026-12-04. */
  function dagKop(iso) {
    const d = new Date(iso + 'T12:00:00Z');
    return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
  }
  /** Tijd als tekst: "09:00", "09:00–13:00". */
  const tijdTekst = it => it.tijd ? it.tijd + (it.eindtijd ? '–' + it.eindtijd : '') : '';
  /** Wat je op de kaart zoekt: plus code als die er is, anders het adres of de plek. */
  function kaart(it) {
    return str(it.pluscode || it.adres || it.plek || '', 160);
  }
  function kaartLink(q) {
    return q ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) : '';
  }

  /** De regel voor Planning. Met datum: "vr 4 dec · Titel: 09:00 · Verzamelen: X · uitleg" (wordt een dag). */
  function planRegel(it) {
    const delen = [tijdTekst(it), it.plek ? 'Verzamelen: ' + it.plek : '', it.uitleg || '', it.boekingscode ? 'Boeking ' + it.boekingscode : '']
      .map(x => String(x).replace(/\s+·\s+/g, ', ').trim()).filter(Boolean);
    if (it.datum) return `${dagKop(it.datum)} · ${it.titel}${delen.length ? ': ' + delen.join(' · ') : ''}`;
    return `${it.titel}${delen.length ? ' — ' + delen.join(' · ') : ''}`;
  }

  const reisDagen = reis => ({ van: (reis && reis.van) || '', tot: (reis && (reis.tot || reis.van)) || '' });
  /** Datum (JJJJ-MM-DD) van een dagregel in Planning ("vr 4 dec · …"), binnen de reis; anders ''. */
  function regelDatum(regel, reis) {
    const m = /^(ma|di|wo|do|vr|za|zo)\.?\s+(\d{1,2})\s+([a-z]{3,})\.?\s*[·:–-]/i.exec(String(regel || '').trim());
    if (!m) return '';
    const mon = MONN[m[3].slice(0, 3).toLowerCase()];
    if (mon == null) return '';
    const { van, tot } = reisDagen(reis);
    const y0 = +(van || new Date().toISOString()).slice(0, 4);
    for (const y of [y0, y0 + 1]) {
      const iso = `${y}-${String(mon + 1).padStart(2, '0')}-${String(+m[2]).padStart(2, '0')}`;
      if (!van || (iso >= van && iso <= tot)) return iso;
    }
    return '';
  }

  /** Regel op de goede plek in de notities zetten: tussen de dagen op datum (na wat er al op die dag staat);
      zonder datum of zonder dagen: onderaan. Geeft de nieuwe notities. */
  function invoegen(notities, regel, reis) {
    const lines = String(notities || '').replace(/\s+$/, '').split('\n');
    if (lines.length === 1 && !lines[0]) return regel;
    if (lines.some(l => l.trim() === regel.trim())) return lines.join('\n');   // stond er al
    const iso = regelDatum(regel, reis);
    if (iso) {
      let na = -1, voor = -1;
      lines.forEach((l, i) => {
        const d = regelDatum(l, reis);
        if (!d) return;
        if (d <= iso) na = i;
        else if (voor < 0) voor = i;
      });
      if (na >= 0) { lines.splice(na + 1, 0, regel); return lines.join('\n'); }
      if (voor >= 0) { lines.splice(voor, 0, regel); return lines.join('\n'); }
    }
    return lines.join('\n') + '\n\n' + regel;
  }

  /** Alles wat er bij de reis bij komt, als je de keuzes aanvinkt. Verandert t. keuze = {plan, gegevens, pak}. */
  function zetInReis(t, it, keuze) {
    keuze = keuze || {};
    const n = { plan: false, gegevens: 0, pak: 0 };
    if (keuze.plan !== false) {
      const voor = t.notities || '';
      t.notities = invoegen(voor, planRegel(it), t).slice(0, 20000);
      n.plan = t.notities !== voor;
    }
    if (keuze.gegevens !== false) n.gegevens = gegevensErbij(t, it);
    if (keuze.pak !== false && it.meenemen) n.pak = pakErbij(t, it.meenemen);
    return n;
  }
  const PLEK_LABEL = { verblijf: 'Adres ', eten: 'Restaurant ' };
  function plekGegeven(it) {
    const waarde = [it.plek || it.adres, it.pluscode].filter(Boolean).join(' · ');
    return { label: (PLEK_LABEL[it.soort] || 'Ophaalpunt ') + it.titel, waarde, kaart: kaart(it), foto: true };
  }
  /** Plek, boeking, annuleren en telefoon als gegevens bij de reis. */
  function nieuweGegevens(it) {
    const bij = [];
    if (it.plek || it.adres || it.pluscode) bij.push(plekGegeven(it));
    if (it.boekingscode) bij.push({ label: 'Boeking ' + it.titel, waarde: it.boekingscode, foto: true });
    if (it.annuleren) {
      const [d, u] = it.annuleren.split(' ');
      bij.push({ label: 'Gratis annuleren ' + it.titel, waarde: 'tot ' + dagKop(d) + (u ? ' ' + u : ''), foto: true });
    }
    if (it.telefoon) bij.push({ label: 'Telefoon ' + (it.aanbieder || it.titel), waarde: it.telefoon, foto: true });
    return bij;
  }
  /** Gegevens toevoegen of bijwerken (zelfde label); geeft hoeveel er veranderden. */
  function gegevensErbij(t, it) {
    if (!Array.isArray(t.codes)) t.codes = [];
    let n = 0;
    nieuweGegevens(it).forEach(c => {
      const same = t.codes.find(x => x.label === c.label);
      if (!same) { t.codes.push(c); n++; }
      else if (same.waarde !== c.waarde || same.kaart !== c.kaart) { Object.assign(same, c); n++; }
    });
    return n;
  }
  /** Meenemen op de paklijst (wat er al op staat niet nog eens); geeft hoeveel erbij kwamen. */
  function pakErbij(t, meenemen) {
    if (!Array.isArray(t.pak)) t.pak = [];
    const key = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
    let n = 0;
    meenemen.forEach(x => { if (!t.pak.some(p => key(p.t) === key(x))) { t.pak.push({ t: x, ok: false }); n++; } });
    return n;
  }

  const api = { TOOL, SOORTEN, SOORT_EMOJI, SOORT_DOC, verzoek, antwoord, schoon, foutTekst, dagKop, planRegel, regelDatum, invoegen, zetInReis, kaart, kaartLink, tijdTekst };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de app / browser
  const D = root.W2D;
  root.ReisFoto = Object.assign(api, {
    sleutel: () => root.W2AI ? W2AI.get() : { key: '', model: 'claude-sonnet-5-5' },
    klaar: () => !!(root.W2AI && W2AI.klaar()),
    /** Bestand (foto) → jpeg data-URL, hooguit 1568 px aan de lange kant (meer kijkt Claude niet). */
    async verklein(file) {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
      const sc = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', .85);
    },
    /** Foto (data-URL) laten lezen. reis = {naam, bestemming, van, tot}. Geeft {items}; gooit een Error met uitleg. */
    async lees(dataUrl, reis) {
      if (!root.W2AI || !W2AI.klaar()) throw new Error('Claude staat nog niet aan. Zet hem aan bij Instellingen › Claude (met de code van Wouter of een eigen sleutel).');
      const b64 = String(dataUrl).replace(/^data:[^,]*,/, '');
      const r = await W2AI.post(verzoek(b64, { reis, vandaag: D.date.today(), model: W2AI.get().model }));
      if (r.status !== 200) { let j = null; try { j = JSON.parse(r.txt); } catch (e) { /* antwoord is geen JSON: foutmelding zonder details */ } throw new Error(W2AI.foutTekst(r.status, j, r.viaCode)); }
      return antwoord(r.status, r.txt);
    }
  });
})(typeof window !== 'undefined' ? window : this);
