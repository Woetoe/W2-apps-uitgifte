/* Wereldprik — rekenwerk zonder scherm: afstanden, punten, de puzzel van de dag, reeksen en de deeltekst.
   Testbaar met `node --test tests/` (zie tests/wereldprik.test.js). */
(function (root) {
  'use strict';
  const START = '2026-12-04';            // puzzel #1
  const MAAL = [1, 1, 2, 3, 3];          // vermenigvuldiger per ronde: samen 10, dus max 1000
  const NIVEAU = [0, 0, 1, 1, 2];        // uit welke lijst (makkelijk → moeilijk)
  const PER_DAG = [2, 2, 1];             // zoveel plekken per dag uit lijst 0, 1, 2
  const DAG_SCHAAL = { vol: 25, k: 1300 };

  // ------------------------------------------------------------------ afstand en punten
  const RAD = Math.PI / 180;
  function afstand(a, b) {               // km over de aarde (haversine)
    const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  // Binnen `vol` km: 100. Daarna zakt het geleidelijk: met k = 1300 is 250 km ernaast nog 83, 1000 km 48, 3000 km 10.
  function punten(km, schaal) {
    const s = schaal || DAG_SCHAAL;
    if (!(km >= 0)) return 0;
    if (km <= s.vol) return 100;
    return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-(km - s.vol) / s.k))));
  }
  function kmTekst(km) {
    if (km < 1) return Math.max(10, Math.round(km * 100) * 10) + ' meter';
    if (km < 10) return km.toFixed(1).replace('.', ',') + ' km';
    return Math.round(km).toLocaleString('nl-NL') + ' km';
  }
  const kleur = p => p >= 90 ? '🟩' : p >= 70 ? '🟨' : p >= 40 ? '🟧' : '🟥';
  function oordeel(p, km) {
    if (p >= 100) return 'Raak!';
    if (p >= 90) return 'Bijna precies';
    if (p >= 70) return 'Dichtbij';
    if (p >= 40) return 'Goede richting';
    if (p >= 10) return 'Ver weg';
    return km > 9000 ? 'Andere kant van de wereld' : 'Heel ver weg';
  }

  // ------------------------------------------------------------------ datums
  const pad = n => String(n).padStart(2, '0');
  const datumVan = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const vandaag = () => datumVan(new Date());
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const plusDagen = (s, n) => { const t = new Date((dagGetal(s) + n) * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const nummer = s => dagGetal(s) - dagGetal(START) + 1;
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function mooi(s, metDag) {
    const [y, m, d] = s.split('-').map(Number);
    const wd = DAGEN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    return (metDag ? wd + ' ' : '') + d + ' ' + MAANDEN[m - 1] + (y !== new Date().getFullYear() ? ' ' + y : '');
  }

  // ------------------------------------------------------------------ toeval met zaadje (overal hetzelfde)
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function schud(n, seed) { const r = rng(seed), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ------------------------------------------------------------------ puzzel van de dag
  // Elke lijst wordt per ronde door de lijst geschud; je ziet een plek pas terug als de hele lijst geweest is.
  function dagPuzzel(datum, lijsten) {
    const L = lijsten || (root.WP_PLEKKEN && root.WP_PLEKKEN.dag);
    const idx = dagGetal(datum) - dagGetal(START);
    const teller = [0, 0, 0];
    const rondes = NIVEAU.map((niv, r) => {
      const lijst = L[niv], n = lijst.length;
      const pos = idx * PER_DAG[niv] + teller[niv]++;
      const cyclus = Math.floor(pos / n), plek = ((pos % n) + n) % n;
      const p = lijst[schud(n, hash('wereldprik|' + niv + '|' + cyclus))[plek]];
      return Object.assign({}, p, { niveau: niv + 1, maal: MAAL[r] });
    });
    return { soort: 'dag', datum, nr: nummer(datum), rondes, schaal: DAG_SCHAAL, max: 1000 };
  }

  // ------------------------------------------------------------------ oefenen en reizen
  function oefenPuzzel(thema, seed, landen) {
    const items = thema.landen ? landen : thema.items;
    const volg = schud(items.length, seed >>> 0).slice(0, Math.min(thema.rondes, items.length));
    return { soort: 'oefen', id: thema.id, naam: thema.naam, landen: !!thema.landen, start: thema.start || null, seed: seed >>> 0,
      rondes: volg.map(i => Object.assign({}, items[i], { maal: 1 })), schaal: thema.schaal, max: 100 * volg.length };
  }
  function reisPuzzel(reis) {
    return { soort: 'reis', id: reis.id, naam: reis.naam, intro: reis.intro, kleur: reis.kleur,
      rondes: reis.stops.map(s => Object.assign({}, s, { maal: 1 })), schaal: { vol: 25, k: 1100 }, max: 100 * reis.stops.length };
  }

  // Uitdaging zonder vaste dag: 5 plekken uit de daglijsten (2 makkelijk, 2 middel, 1 moeilijk), vast zaadje.
  function mixPuzzel(seed, lijsten) {
    const L = lijsten || (root.WP_PLEKKEN && root.WP_PLEKKEN.dag);
    const gekozen = [0, 1, 2].map(niv => schud(L[niv].length, hash('mix|' + niv + '|' + (seed >>> 0))).slice(0, PER_DAG[niv]).map(i => L[niv][i]));
    const tel = [0, 0, 0];
    const rondes = NIVEAU.map((niv, r) => Object.assign({}, gekozen[niv][tel[niv]++], { niveau: niv + 1, maal: MAAL[r] }));
    return { soort: 'mix', id: String(seed >>> 0), naam: 'Uitdaging', rondes, schaal: DAG_SCHAAL, max: 1000, seed: seed >>> 0 };
  }

  // ------------------------------------------------------------------ uitdagingen (link of code via WhatsApp)
  // Sleutel van een puzzel: zo herkennen beide spelers dezelfde vijf (of tien) plekken.
  function sleutel(puz) {
    if (puz.soort === 'dag') return 'dag:' + puz.datum;
    if (puz.soort === 'mix') return 'mix:' + puz.seed;
    if (puz.soort === 'oefen') return 'oefen:' + puz.id + ':' + puz.seed;
    if (puz.soort === 'level') return 'level:' + puz.id + ':' + puz.seed;
    return 'reis:' + puz.id;
  }
  const b64u = t => (typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(t))) : Buffer.from(t, 'utf8').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = c => { const b = c.replace(/-/g, '+').replace(/_/g, '/'); return typeof atob === 'function' ? decodeURIComponent(escape(atob(b))) : Buffer.from(b, 'base64').toString('utf8'); };
  function maakCode(puz, uit, naam) {
    return b64u(JSON.stringify({ v: 1, k: sleutel(puz), n: String(naam || 'Iemand').slice(0, 30), p: uit.map(u => (u ? u.p : 0)) }));
  }
  function leesCode(tekst) {
    const t = String(tekst || '');
    const m = /wereldprik\/(?:index\.html)?#u=([A-Za-z0-9_-]{8,600})/.exec(t) || /(?:^|\s)#?u=([A-Za-z0-9_-]{8,600})/.exec(t) || /^\s*([A-Za-z0-9_-]{20,600})\s*$/.exec(t);
    if (!m) return null;
    try {
      const o = JSON.parse(unb64u(m[1]));
      if (!o || o.v !== 1 || typeof o.k !== 'string' || !Array.isArray(o.p) || !/^(dag|mix|oefen|reis|level):/.test(o.k)) return null;
      const p = o.p.slice(0, 20).map(x => Math.max(0, Math.min(100, Math.round(+x) || 0)));
      return { code: m[1], k: o.k, naam: String(o.n || 'Iemand').slice(0, 30), p };
    } catch (e) { return null; }
  }
  // Welke puzzel hoort bij een sleutel? (landen: lijst met landen meegeven)
  function puzzelVan(k, landen) {
    const d = k.split(':'), P = root.WP_PLEKKEN;
    if (d[0] === 'dag' && /^\d{4}-\d{2}-\d{2}$/.test(d[1])) return dagPuzzel(d[1]);
    if (d[0] === 'mix') return mixPuzzel(+d[1] >>> 0);
    if (d[0] === 'oefen') { const t = P.themas.find(x => x.id === d[1]); return t ? Object.assign(oefenPuzzel(t, +d[2] >>> 0, landen), { seed: +d[2] >>> 0 }) : null; }
    if (d[0] === 'reis') { const r = P.reizen.find(x => x.id === d[1]); return r ? reisPuzzel(r) : null; }
    if (d[0] === 'level' && root.WP_LEVELS) {
      const LV = root.WP_LEVELS, w = LV.wereld(String(d[1]).split('-')[0]); if (!w || (w.landen && !landen)) return null;
      const lv = LV.levelsVan(w, landen).find(l => l.id === d[1]); return lv && lv.items ? LV.puzzel(lv, w, +d[2] >>> 0) : null;
    }
    return null;
  }
  const somMaal = (puz, p) => p.reduce((s, x, i) => s + x * ((puz.rondes[i] && puz.rondes[i].maal) || 1), 0);

  // ------------------------------------------------------------------ stand met je Samen-groepen
  // regels: [{naam, kleur, datum, totaal, ik}] (al ontsleuteld, uit alle groepen) → vandaag en de laatste 7 dagen.
  // Dezelfde naam in twee groepen telt als één persoon; per dag telt één uitslag per persoon.
  function stand(regels, nu) {
    const vd = nu || vandaag(), van = plusDagen(vd, -6);
    const per = new Map();
    for (const r of regels || []) {
      if (!r || !r.naam || !/^\d{4}-\d{2}-\d{2}$/.test(r.datum || '') || r.datum < van || r.datum > vd) continue;
      const k = r.naam.trim().toLowerCase();
      const x = per.get(k) || { naam: r.naam.trim(), kleur: r.kleur || '', ik: false, dagen: {} };
      x.ik = x.ik || !!r.ik; if (r.kleur && !x.kleur) x.kleur = r.kleur;
      x.dagen[r.datum] = Math.max(x.dagen[r.datum] || 0, Math.max(0, Math.min(1000, +r.totaal || 0)));
      per.set(k, x);
    }
    const mensen = [...per.values()];
    const vandaagL = mensen.filter(m => m.dagen[vd] != null).map(m => ({ naam: m.naam, kleur: m.kleur, ik: m.ik, score: m.dagen[vd] }))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    const week = mensen.map(m => ({ naam: m.naam, kleur: m.kleur, ik: m.ik, score: Object.values(m.dagen).reduce((a, b) => a + b, 0), dagen: Object.keys(m.dagen).length }))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    return { vandaag: vandaagL, week };
  }

  // Afstand van een punt tot de dichtstbijzijnde rand van een land (GeoJSON-geometrie, km). Binnen het land telt apart.
  function afstandTotRand(p, geom) {
    let best = Infinity;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    for (const poly of polys) for (const ring of poly) for (let i = 0; i < ring.length; i++) {
      const d = afstand(p, { lat: ring[i][1], lon: ring[i][0] }); if (d < best) best = d;
    }
    return best;
  }

  // ------------------------------------------------------------------ uitslag, statistiek en delen
  const totaal = (rondes, uit) => uit.reduce((s, u, i) => s + (u ? u.p * (rondes[i].maal || 1) : 0), 0);

  // dagen: { 'YYYY-MM-DD': { klaar, laat, totaal } }. Een reeks telt alleen puzzels die op de dag zelf af waren.
  function statistiek(dagen, nu) {
    const op = Object.keys(dagen || {}).filter(d => dagen[d] && dagen[d].klaar && !dagen[d].laat).sort();
    const alle = Object.keys(dagen || {}).filter(d => dagen[d] && dagen[d].klaar);
    const set = new Set(op);
    let reeks = 0, d = nu || vandaag();
    if (!set.has(d)) d = plusDagen(d, -1);
    while (set.has(d)) { reeks++; d = plusDagen(d, -1); }
    let langste = 0, run = 0, vorige = null;
    for (const x of op) { run = (vorige && dagGetal(x) - dagGetal(vorige) === 1) ? run + 1 : 1; langste = Math.max(langste, run); vorige = x; }
    const scores = alle.map(x => dagen[x].totaal || 0);
    const verdeling = [0, 0, 0, 0, 0];         // 0–199, 200–399, 400–599, 600–799, 800–1000
    scores.forEach(s => verdeling[Math.min(4, Math.floor(s / 200))]++);
    return { gespeeld: alle.length, reeks, langste, beste: scores.length ? Math.max(...scores) : 0,
      gemiddeld: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0, verdeling };
  }

  function deelTekst(puz, uit) {
    const tot = totaal(puz.rondes, uit);
    const blok = uit.map(u => kleur(u ? u.p : 0)).join('');
    const reg = uit.map((u, i) => (u ? u.p : 0) + (puz.rondes[i].maal > 1 ? '×' + puz.rondes[i].maal : '')).join(' · ');
    if (puz.soort === 'dag') return '🌍 Wereldprik #' + puz.nr + ' (' + mooi(puz.datum) + ')\n' + blok + '  ' + tot + '/1000\n' + reg + '\nGespeeld in W2 Apps';
    return '🌍 Wereldprik – ' + puz.naam + '\n' + blok + '  ' + tot + '/' + puz.max + '\nGespeeld in W2 Apps';
  }

  // ------------------------------------------------------------------ landnamen (Engelse naam in de kaart → Nederlands)
  // Alleen landen die groot genoeg zijn om op de wereldbol aan te tikken.
  const LANDEN = {
    'Afghanistan': 'Afghanistan', 'Albania': 'Albanië', 'Algeria': 'Algerije', 'Angola': 'Angola', 'Argentina': 'Argentinië', 'Armenia': 'Armenië',
    'Australia': 'Australië', 'Austria': 'Oostenrijk', 'Azerbaijan': 'Azerbeidzjan', 'Bangladesh': 'Bangladesh', 'Belarus': 'Belarus', 'Belgium': 'België',
    'Benin': 'Benin', 'Bolivia': 'Bolivia', 'Bosnia and Herz.': 'Bosnië en Herzegovina', 'Botswana': 'Botswana', 'Brazil': 'Brazilië', 'Bulgaria': 'Bulgarije',
    'Burkina Faso': 'Burkina Faso', 'Cambodia': 'Cambodja', 'Cameroon': 'Kameroen', 'Canada': 'Canada', 'Central African Rep.': 'Centraal-Afrikaanse Republiek',
    'Chad': 'Tsjaad', 'Chile': 'Chili', 'China': 'China', 'Colombia': 'Colombia', 'Congo': 'Congo-Brazzaville', 'Dem. Rep. Congo': 'Congo-Kinshasa',
    'Costa Rica': 'Costa Rica', 'Croatia': 'Kroatië', 'Cuba': 'Cuba', 'Czechia': 'Tsjechië', 'Denmark': 'Denemarken', 'Dominican Rep.': 'Dominicaanse Republiek',
    'Ecuador': 'Ecuador', 'Egypt': 'Egypte', 'Eritrea': 'Eritrea', 'Estonia': 'Estland', 'Ethiopia': 'Ethiopië', 'Finland': 'Finland', 'France': 'Frankrijk',
    'Gabon': 'Gabon', 'Georgia': 'Georgië', 'Germany': 'Duitsland', 'Ghana': 'Ghana', 'Greece': 'Griekenland', 'Greenland': 'Groenland', 'Guatemala': 'Guatemala',
    'Guinea': 'Guinee', 'Guyana': 'Guyana', 'Haiti': 'Haïti', 'Honduras': 'Honduras', 'Hungary': 'Hongarije', 'Iceland': 'IJsland', 'India': 'India',
    'Indonesia': 'Indonesië', 'Iran': 'Iran', 'Iraq': 'Irak', 'Ireland': 'Ierland', 'Israel': 'Israël', 'Italy': 'Italië', "Côte d'Ivoire": 'Ivoorkust',
    'Japan': 'Japan', 'Jordan': 'Jordanië', 'Kazakhstan': 'Kazachstan', 'Kenya': 'Kenia', 'Kyrgyzstan': 'Kirgizië', 'Laos': 'Laos', 'Latvia': 'Letland',
    'Liberia': 'Liberia', 'Libya': 'Libië', 'Lithuania': 'Litouwen', 'Madagascar': 'Madagaskar', 'Malawi': 'Malawi', 'Malaysia': 'Maleisië', 'Mali': 'Mali',
    'Mauritania': 'Mauritanië', 'Mexico': 'Mexico', 'Moldova': 'Moldavië', 'Mongolia': 'Mongolië', 'Morocco': 'Marokko', 'Mozambique': 'Mozambique',
    'Myanmar': 'Myanmar', 'Namibia': 'Namibië', 'Nepal': 'Nepal', 'Netherlands': 'Nederland', 'New Zealand': 'Nieuw-Zeeland', 'Nicaragua': 'Nicaragua',
    'Niger': 'Niger', 'Nigeria': 'Nigeria', 'North Korea': 'Noord-Korea', 'Norway': 'Noorwegen', 'Oman': 'Oman', 'Pakistan': 'Pakistan', 'Panama': 'Panama',
    'Papua New Guinea': 'Papoea-Nieuw-Guinea', 'Paraguay': 'Paraguay', 'Peru': 'Peru', 'Philippines': 'Filipijnen', 'Poland': 'Polen', 'Portugal': 'Portugal',
    'Romania': 'Roemenië', 'Russia': 'Rusland', 'Saudi Arabia': 'Saoedi-Arabië', 'Senegal': 'Senegal', 'Serbia': 'Servië', 'Sierra Leone': 'Sierra Leone',
    'Slovakia': 'Slowakije', 'Somalia': 'Somalië', 'South Africa': 'Zuid-Afrika', 'South Korea': 'Zuid-Korea', 'S. Sudan': 'Zuid-Soedan', 'Spain': 'Spanje',
    'Sri Lanka': 'Sri Lanka', 'Sudan': 'Soedan', 'Suriname': 'Suriname', 'Sweden': 'Zweden', 'Switzerland': 'Zwitserland', 'Syria': 'Syrië', 'Taiwan': 'Taiwan',
    'Tajikistan': 'Tadzjikistan', 'Tanzania': 'Tanzania', 'Thailand': 'Thailand', 'Tunisia': 'Tunesië', 'Turkey': 'Turkije', 'Turkmenistan': 'Turkmenistan',
    'Uganda': 'Oeganda', 'Ukraine': 'Oekraïne', 'United Kingdom': 'Verenigd Koninkrijk', 'United States of America': 'Verenigde Staten', 'Uruguay': 'Uruguay',
    'Uzbekistan': 'Oezbekistan', 'Venezuela': 'Venezuela', 'Vietnam': 'Vietnam', 'Yemen': 'Jemen', 'Zambia': 'Zambia', 'Zimbabwe': 'Zimbabwe',
    'United Arab Emirates': 'Verenigde Arabische Emiraten', 'Lebanon': 'Libanon', 'Qatar': 'Qatar', 'Kuwait': 'Koeweit', 'Bhutan': 'Bhutan',
    'Slovenia': 'Slovenië', 'Macedonia': 'Noord-Macedonië', 'Montenegro': 'Montenegro', 'Jamaica': 'Jamaica', 'El Salvador': 'El Salvador', 'Belize': 'Belize',
    'Rwanda': 'Rwanda', 'Burundi': 'Burundi', 'Togo': 'Togo', 'Lesotho': 'Lesotho', 'Djibouti': 'Djibouti', 'Eq. Guinea': 'Equatoriaal-Guinea',
    'Guinea-Bissau': 'Guinee-Bissau', 'Gambia': 'Gambia', 'Fiji': 'Fiji', 'Cyprus': 'Cyprus', 'Luxembourg': 'Luxemburg', 'Timor-Leste': 'Oost-Timor'
  };

  // Alle overige gebieden op de kaart (ook de kleine): alleen voor "je klikte in …", niet voor de landen-levels.
  const GEBIEDEN = {
    'Vatican': 'Vaticaanstad', 'Vanuatu': 'Vanuatu', 'Micronesia': 'Micronesia', 'Marshall Is.': 'Marshalleilanden', 'N. Mariana Is.': 'Noordelijke Marianen',
    'U.S. Virgin Is.': 'Amerikaanse Maagdeneilanden', 'Guam': 'Guam', 'American Samoa': 'Amerikaans-Samoa', 'Puerto Rico': 'Puerto Rico',
    'S. Geo. and the Is.': 'Zuid-Georgia', 'Br. Indian Ocean Ter.': 'Brits Indische Oceaanterritorium', 'Saint Helena': 'Sint-Helena', 'Pitcairn Is.': 'Pitcairneilanden',
    'Anguilla': 'Anguilla', 'Falkland Is.': 'Falklandeilanden', 'Cayman Is.': 'Kaaimaneilanden', 'Bermuda': 'Bermuda', 'British Virgin Is.': 'Britse Maagdeneilanden',
    'Turks and Caicos Is.': 'Turks- en Caicoseilanden', 'Montserrat': 'Montserrat', 'Jersey': 'Jersey', 'Guernsey': 'Guernsey', 'Isle of Man': 'Man',
    'Trinidad and Tobago': 'Trinidad en Tobago', 'Tonga': 'Tonga', 'eSwatini': 'Eswatini', 'Somaliland': 'Somaliland', 'Solomon Is.': 'Salomonseilanden',
    'Singapore': 'Singapore', 'Seychelles': 'Seychellen', 'São Tomé and Principe': 'Sao Tomé en Principe', 'San Marino': 'San Marino', 'Samoa': 'Samoa',
    'St. Vin. and Gren.': 'Saint Vincent en de Grenadines', 'Saint Lucia': 'Saint Lucia', 'St. Kitts and Nevis': 'Saint Kitts en Nevis', 'Palau': 'Palau', 'Niue': 'Niue',
    'Cook Is.': 'Cookeilanden', 'Aruba': 'Aruba', 'Curaçao': 'Curaçao', 'Nauru': 'Nauru', 'W. Sahara': 'Westelijke Sahara', 'Monaco': 'Monaco',
    'Mauritius': 'Mauritius', 'Malta': 'Malta', 'Maldives': 'Malediven', 'Liechtenstein': 'Liechtenstein', 'Kosovo': 'Kosovo', 'Kiribati': 'Kiribati',
    'Palestine': 'Palestijnse gebieden', 'Grenada': 'Grenada', 'St. Pierre and Miquelon': 'Saint-Pierre en Miquelon', 'Wallis and Futuna Is.': 'Wallis en Futuna',
    'St-Martin': 'Saint-Martin (Frans deel)', 'St-Barthélemy': 'Saint-Barthélemy', 'Fr. Polynesia': 'Frans-Polynesië', 'New Caledonia': 'Nieuw-Caledonië',
    'Fr. S. Antarctic Lands': 'Franse Zuidelijke Gebieden', 'Åland': 'Åland', 'Dominica': 'Dominica', 'Faeroe Is.': 'Faeröer', 'N. Cyprus': 'Noord-Cyprus',
    'Comoros': 'Comoren', 'Macao': 'Macau', 'Hong Kong': 'Hongkong', 'Cabo Verde': 'Kaapverdië', 'Brunei': 'Brunei', 'Barbados': 'Barbados', 'Bahrain': 'Bahrein',
    'Bahamas': 'Bahama\'s', 'Indian Ocean Ter.': 'Australische eilanden in de Indische Oceaan', 'Heard I. and McDonald Is.': 'Heard en McDonaldeilanden',
    'Norfolk Island': 'Norfolk', 'Ashmore and Cartier Is.': 'Ashmore- en Cartiereilanden', 'Antigua and Barb.': 'Antigua en Barbuda', 'Andorra': 'Andorra',
    'Siachen Glacier': 'Siachengletsjer', 'Antarctica': 'Antarctica', 'Sint Maarten': 'Sint Maarten'
  };
  const landNaam = en => LANDEN[en] || GEBIEDEN[en] || en || '';

  // Klopt het land? Zelfde gebied op de kaart, of het geklikte land staat in de landnaam van de plek ("Zambia / Zimbabwe").
  function goedLand(geklikt, doel, landTekst) {
    if (!geklikt || !doel) return false;
    if (geklikt === doel) return true;
    const t = String(landTekst || '').toLowerCase();
    return !!t && t.split(/[\/(),]| en /).map(x => x.trim()).filter(Boolean).includes(geklikt.toLowerCase());
  }

  root.WEPR = { START, MAAL, DAG_SCHAAL, LANDEN, afstand, punten, kmTekst, kleur, oordeel, vandaag, datumVan, dagGetal, plusDagen, nummer, mooi,
    hash, rng, schud, dagPuzzel, oefenPuzzel, reisPuzzel, mixPuzzel, afstandTotRand, totaal, statistiek, deelTekst,
    sleutel, maakCode, leesCode, puzzelVan, somMaal, stand, GEBIEDEN, landNaam, goedLand };
})(typeof window !== 'undefined' ? window : globalThis);
