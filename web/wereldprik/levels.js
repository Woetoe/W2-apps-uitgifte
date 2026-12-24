/* Wereldprik — levels om door heen te gaan. Laden ná plekken.js en engine.js; window.WP_LEVELS.
   Elke wereld heeft levels van 5 plekken, van bekend naar lastig, en aan het eind een eindbaas
   (10 plekken uit de hele wereld, strenger gerekend). Een level speel je vrij met minstens 1 ster in het vorige.
   Sterren: ⭐ vanaf 50%, ⭐⭐ vanaf 70%, ⭐⭐⭐ vanaf 85% van de maximale score.
   Let op: volgorde en indeling niet zomaar veranderen, de voortgang is per level-id opgeslagen. */
(function (root) {
  'use strict';
  const P = root.WP_PLEKKEN, E = root.WEPR;
  const r = a => ({ naam: a[0], land: a[1], lat: a[2], lon: a[3], verhaal: a[4] || '' });

  const EU_STEDEN = [
    ['Barcelona', 'Spanje', 41.387, 2.168], ['Milaan', 'Italië', 45.464, 9.190], ['München', 'Duitsland', 48.137, 11.575], ['Hamburg', 'Duitsland', 53.551, 9.994], ['Venetië', 'Italië', 45.440, 12.316],
    ['Florence', 'Italië', 43.769, 11.256], ['Napels', 'Italië', 40.852, 14.268], ['Marseille', 'Frankrijk', 43.297, 5.370], ['Lyon', 'Frankrijk', 45.764, 4.836], ['Nice', 'Frankrijk', 43.710, 7.262],
    ['Porto', 'Portugal', 41.158, -8.629], ['Sevilla', 'Spanje', 37.389, -5.984], ['Valencia', 'Spanje', 39.470, -0.376], ['Manchester', 'Verenigd Koninkrijk', 53.481, -2.243], ['Liverpool', 'Verenigd Koninkrijk', 53.408, -2.991],
    ['Glasgow', 'Verenigd Koninkrijk', 55.864, -4.252], ['Edinburgh', 'Verenigd Koninkrijk', 55.953, -3.188], ['Antwerpen', 'België', 51.219, 4.402], ['Keulen', 'Duitsland', 50.938, 6.960], ['Frankfurt', 'Duitsland', 50.110, 8.682],
    ['Zürich', 'Zwitserland', 47.377, 8.541], ['Genève', 'Zwitserland', 46.204, 6.143], ['Krakau', 'Polen', 50.065, 19.945], ['Gdańsk', 'Polen', 54.352, 18.647], ['Sint-Petersburg', 'Rusland', 59.934, 30.335],
    ['Göteborg', 'Zweden', 57.709, 11.975], ['Bergen', 'Noorwegen', 60.391, 5.322], ['Thessaloniki', 'Griekenland', 40.640, 22.944], ['Istanbul', 'Turkije', 41.008, 28.978], ['Dubrovnik', 'Kroatië', 42.650, 18.094],
    ['Split', 'Kroatië', 43.508, 16.440], ['Salzburg', 'Oostenrijk', 47.810, 13.055], ['Innsbruck', 'Oostenrijk', 47.269, 11.404], ['Bordeaux', 'Frankrijk', 44.838, -0.579], ['Bilbao', 'Spanje', 43.263, -2.935],
    ['Palermo', 'Italië', 38.116, 13.361], ['Turijn', 'Italië', 45.070, 7.687], ['Leipzig', 'Duitsland', 51.340, 12.375], ['Tromsø', 'Noorwegen', 69.649, 18.956], ['Odesa', 'Oekraïne', 46.482, 30.723]
  ].map(r);

  const WERELDSTEDEN = [
    ['New York', 'Verenigde Staten', 40.713, -74.006], ['Los Angeles', 'Verenigde Staten', 34.052, -118.244], ['Chicago', 'Verenigde Staten', 41.878, -87.630], ['San Francisco', 'Verenigde Staten', 37.775, -122.419], ['Rio de Janeiro', 'Brazilië', -22.907, -43.173],
    ['São Paulo', 'Brazilië', -23.551, -46.633], ['Sydney', 'Australië', -33.869, 151.209], ['Shanghai', 'China', 31.230, 121.474], ['Hongkong', 'China', 22.302, 114.177], ['Mumbai', 'India', 19.076, 72.878],
    ['Dubai', 'Verenigde Arabische Emiraten', 25.205, 55.271], ['Kaapstad', 'Zuid-Afrika', -33.925, 18.424], ['Toronto', 'Canada', 43.653, -79.383], ['Vancouver', 'Canada', 49.283, -123.121], ['Miami', 'Verenigde Staten', 25.762, -80.192],
    ['Las Vegas', 'Verenigde Staten', 36.170, -115.140], ['Melbourne', 'Australië', -37.814, 144.963], ['Osaka', 'Japan', 34.694, 135.502], ['Singapore', 'Singapore', 1.352, 103.820], ['Johannesburg', 'Zuid-Afrika', -26.204, 28.047],
    ['Lagos', 'Nigeria', 6.524, 3.379], ['Karachi', 'Pakistan', 24.861, 67.010], ['Kolkata', 'India', 22.573, 88.364], ['Bangalore', 'India', 12.972, 77.595], ['Ho Chi Minhstad', 'Vietnam', 10.823, 106.630],
    ['Montreal', 'Canada', 45.502, -73.567], ['Houston', 'Verenigde Staten', 29.760, -95.370], ['Seattle', 'Verenigde Staten', 47.606, -122.332], ['Boston', 'Verenigde Staten', 42.360, -71.059], ['New Orleans', 'Verenigde Staten', 29.951, -90.072],
    ['Guadalajara', 'Mexico', 20.660, -103.350], ['Medellín', 'Colombia', 6.244, -75.581], ['Casablanca', 'Marokko', 33.573, -7.590], ['Marrakech', 'Marokko', 31.629, -7.981], ['Alexandrië', 'Egypte', 31.200, 29.918],
    ['Jeddah', 'Saoedi-Arabië', 21.485, 39.193], ['Chengdu', 'China', 30.573, 104.066], ['Auckland', 'Nieuw-Zeeland', -36.848, 174.763], ['Perth', 'Australië', -31.951, 115.861], ['Anchorage', 'Verenigde Staten', 61.218, -149.900]
  ].map(r);

  const NATUUR = [
    ['Mount Everest', 'Nepal / China', 27.988, 86.925], ['Grand Canyon', 'Verenigde Staten', 36.107, -112.113], ['Niagarawatervallen', 'Canada / Verenigde Staten', 43.083, -79.074], ['Victoriawatervallen', 'Zambia / Zimbabwe', -17.925, 25.857], ['Kilimanjaro', 'Tanzania', -3.068, 37.356],
    ['Mont Blanc', 'Frankrijk / Italië', 45.833, 6.865], ['Matterhorn', 'Zwitserland / Italië', 45.976, 7.659], ['Fuji', 'Japan', 35.361, 138.727], ['Uluru', 'Australië', -25.345, 131.036], ['Groot Barrièrerif', 'Australië', -18.287, 147.700],
    ['Iguaçuwatervallen', 'Brazilië / Argentinië', -25.695, -54.437], ['Angelwaterval', 'Venezuela', 5.967, -62.535], ['Dode Zee', 'Israël / Jordanië', 31.559, 35.473], ['Vesuvius', 'Italië', 40.821, 14.426], ['Etna', 'Italië (Sicilië)', 37.751, 14.993],
    ['Old Faithful (Yellowstone)', 'Verenigde Staten', 44.460, -110.828], ['Half Dome (Yosemite)', 'Verenigde Staten', 37.746, -119.533], ['Ha Long-baai', 'Vietnam', 20.910, 107.184], ['Titicacameer', 'Peru / Bolivia', -15.840, -69.335], ['Bajkalmeer', 'Rusland', 53.500, 108.000],
    ['Victoriameer', 'Oeganda / Kenia / Tanzania', -1.000, 33.000], ['Kaspische Zee', 'Azië / Europa', 41.700, 50.600], ['Aconcagua', 'Argentinië', -32.653, -70.011], ['Denali', 'Verenigde Staten (Alaska)', 63.069, -151.007], ['Mount Kenya', 'Kenia', -0.152, 37.308],
    ['Elbroes', 'Rusland', 43.355, 42.439], ['Noordkaap', 'Noorwegen', 71.169, 25.783], ['Geirangerfjord', 'Noorwegen', 62.101, 7.094], ['Torres del Paine', 'Chili', -50.942, -73.406], ['Perito Moreno-gletsjer', 'Argentinië', -50.496, -73.138],
    ['Ngorongorokrater', 'Tanzania', -3.161, 35.587], ['Okavangodelta', 'Botswana', -19.300, 22.900], ['Salar de Uyuni', 'Bolivia', -20.134, -67.489], ['Aoraki (Mount Cook)', 'Nieuw-Zeeland', -43.595, 170.142], ['Plitvicemeren', 'Kroatië', 44.865, 15.582]
  ].map(r);

  const EILANDEN = [
    ['IJsland', 'IJsland', 64.960, -19.020], ['Sicilië', 'Italië', 37.600, 14.020], ['Kreta', 'Griekenland', 35.240, 24.810], ['Mallorca', 'Spanje', 39.700, 2.990], ['Cyprus', 'Cyprus', 35.130, 33.430],
    ['Madagaskar', 'Madagaskar', -18.770, 46.870], ['Groenland', 'Denemarken', 72.000, -40.000], ['Cuba', 'Cuba', 21.520, -77.780], ['Sri Lanka', 'Sri Lanka', 7.870, 80.770], ['Bali', 'Indonesië', -8.410, 115.190],
    ['Aruba', 'Koninkrijk der Nederlanden', 12.520, -69.970], ['Curaçao', 'Koninkrijk der Nederlanden', 12.170, -68.980], ['Bonaire', 'Caribisch Nederland', 12.180, -68.250], ['Jamaica', 'Jamaica', 18.110, -77.300], ['Tenerife', 'Spanje (Canarische Eilanden)', 28.290, -16.630],
    ['Sardinië', 'Italië', 40.120, 9.010], ['Corsica', 'Frankrijk', 42.040, 9.010], ['Malta', 'Malta', 35.940, 14.380], ['Madeira', 'Portugal', 32.760, -16.960], ['Hawaï (Big Island)', 'Verenigde Staten', 19.600, -155.520],
    ['Tasmanië', 'Australië', -41.450, 145.970], ['Borneo', 'Indonesië / Maleisië / Brunei', 0.960, 114.550], ['Java', 'Indonesië', -7.490, 110.000], ['Sumatra', 'Indonesië', -0.590, 101.340], ['Nieuw-Guinea', 'Indonesië / Papoea-Nieuw-Guinea', -5.500, 141.000],
    ['Mauritius', 'Mauritius', -20.350, 57.550], ['Zanzibar', 'Tanzania', -6.160, 39.200], ['Malediven (Malé)', 'Malediven', 4.175, 73.509], ['Seychellen (Mahé)', 'Seychellen', -4.680, 55.490], ['Spitsbergen', 'Noorwegen', 78.600, 16.000],
    ['Sint Maarten', 'Koninkrijk der Nederlanden', 18.040, -63.070], ['Saba', 'Caribisch Nederland', 17.630, -63.240], ['Sint Eustatius', 'Caribisch Nederland', 17.490, -62.970], ['Puerto Rico', 'Verenigde Staten', 18.220, -66.590], ['Azoren (São Miguel)', 'Portugal', 37.780, -25.500],
    ['Tahiti', 'Frans-Polynesië', -17.650, -149.430], ['Bora Bora', 'Frans-Polynesië', -16.500, -151.740], ['Fiji (Viti Levu)', 'Fiji', -17.800, 178.000], ['Kaapverdië (Santiago)', 'Kaapverdië', 15.080, -23.620], ['Faeröer', 'Denemarken', 62.000, -6.900]
  ].map(r);

  // Volgorde (van bekend naar lastig) voor lijsten die al in plekken.js staan.
  const pick = (lijst, namen) => namen.map(n => { const p = lijst.find(x => x.naam === n); if (!p) throw new Error('Wereldprik-level: ' + n + ' niet gevonden'); return p; });
  const thema = id => P.themas.find(t => t.id === id).items;
  const NL = pick(thema('nederland'), ['Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Groningen', 'Maastricht', 'Eindhoven', 'Leeuwarden', 'Arnhem', 'Nijmegen',
    'Zwolle', 'Enschede', 'Middelburg', '\'s-Hertogenbosch', 'Breda', 'Haarlem', 'Lelystad', 'Assen', 'Den Helder', 'Tilburg', 'Delft', 'Leiden', 'Alkmaar', 'Apeldoorn', 'Amersfoort',
    'Venlo', 'Roermond', 'Emmen', 'Deventer', 'Dordrecht', 'Hoorn', 'Urk', 'Gouda', 'Vlissingen', 'Hilversum', 'Kinderdijk', 'Giethoorn', 'Zaanse Schans', 'Harlingen', 'Den Burg (Texel)',
    'Schiermonnikoog', 'Drielandenpunt (Vaals)', 'Kornwerderzand (Afsluitdijk)', 'Oosterscheldekering', 'West-Terschelling']);
  const EU = pick(thema('europa'), ['Amsterdam', 'Parijs', 'Londen', 'Berlijn', 'Rome', 'Madrid', 'Brussel', 'Wenen', 'Athene', 'Lissabon', 'Kopenhagen', 'Oslo', 'Stockholm', 'Dublin', 'Praag',
    'Warschau', 'Boedapest', 'Moskou', 'Helsinki', 'Bern', 'Luxemburg', 'Reykjavik', 'Kyiv', 'Boekarest', 'Zagreb', 'Belgrado', 'Sofia', 'Bratislava', 'Ljubljana', 'Tallinn',
    'Riga', 'Vilnius', 'Minsk', 'Valletta', 'Monaco', 'Tirana', 'Sarajevo', 'Skopje', 'Podgorica', 'Nicosia', 'Chisinau', 'Pristina', 'Vaduz', 'San Marino', 'Andorra la Vella']);
  const WH = pick(thema('wereld'), ['Washington', 'Tokio', 'Peking', 'Caïro', 'Canberra', 'Ottawa', 'Mexico-Stad', 'Buenos Aires', 'New Delhi', 'Bangkok', 'Brasília', 'Seoel', 'Jakarta', 'Nairobi', 'Pretoria',
    'Lima', 'Santiago', 'Havana', 'Teheran', 'Riyad', 'Bogotá', 'Caracas', 'Manilla', 'Hanoi', 'Kuala Lumpur', 'Wellington', 'Ankara', 'Bagdad', 'Kabul', 'Islamabad',
    'Rabat', 'Algiers', 'Tunis', 'Tripoli', 'Addis Abeba', 'Paramaribo', 'Montevideo', 'Quito', 'La Paz', 'Asunción', 'Kathmandu', 'Dhaka', 'Taipei', 'Pyongyang', 'Ulaanbaatar',
    'Amman', 'Beiroet', 'Damascus', 'Doha', 'Abu Dhabi', 'Kinshasa', 'Abuja', 'Accra', 'Dakar', 'Kampala', 'Luanda', 'Windhoek', 'Maputo', 'Antananarivo', 'Khartoem',
    'Panama-Stad', 'Guatemala-Stad', 'Georgetown', 'Muscat', 'Astana', 'Tasjkent', 'Bamako', 'Dodoma', 'Phnom Penh', 'Vientiane']);

  const WERELDEN = [
    { id: 'nl', naam: 'Nederland', emoji: '🌷', kleur: '#ff8a3d', items: NL, schaal: { vol: 2, k: 45 }, start: { lat: 52.15, lon: 5.35, zoom: 42 } },
    { id: 'euhs', naam: 'Hoofdsteden van Europa', emoji: '🏰', kleur: '#4d8dff', items: EU, schaal: { vol: 15, k: 500 }, start: { lat: 50, lon: 14, zoom: 3.2 } },
    { id: 'eust', naam: 'Steden van Europa', emoji: '🚲', kleur: '#2ec4b6', items: EU_STEDEN, schaal: { vol: 15, k: 400 }, start: { lat: 48, lon: 12, zoom: 3.2 } },
    { id: 'eil', naam: 'Eilanden', emoji: '🏝️', kleur: '#40c4ff', items: EILANDEN, schaal: { vol: 40, k: 900 } },
    { id: 'whs', naam: 'Hoofdsteden van de wereld', emoji: '🗺️', kleur: '#9d8cff', items: WH, schaal: { vol: 25, k: 1100 } },
    { id: 'wst', naam: 'Wereldsteden', emoji: '🏙️', kleur: '#ff6b9d', items: WERELDSTEDEN, schaal: { vol: 25, k: 1100 } },
    { id: 'nat', naam: 'Natuur: bergen, water en ijs', emoji: '🏔️', kleur: '#7fe0a0', items: NATUUR, schaal: { vol: 30, k: 1100 } },
    { id: 'won', naam: 'Wereldwonderen', emoji: '🏛️', kleur: '#f2c14e', items: thema('wonderen'), schaal: { vol: 25, k: 1100 } },
    { id: 'car', naam: 'De Cariben', emoji: '🦜', kleur: '#ffb347', items: thema('cariben'), schaal: { vol: 20, k: 400 }, start: { lat: 17.5, lon: -72, zoom: 4 } },
    { id: 'slag', naam: 'Beroemde veldslagen', emoji: '⚔️', kleur: '#b5838d', items: thema('veldslagen'), schaal: { vol: 20, k: 800 } },
    { id: 'land', naam: 'Landen van de wereld', emoji: '🧭', kleur: '#e5533d', landen: true, aantal: 100, schaal: { vol: 0, k: 800 } }
  ];
  const PER = 5, BAAS = 10;

  // Bouwt de levels van een wereld. Landen: lijst landen (groot → klein) meegeven, anders null.
  function levelsVan(w, landen) {
    const items = w.landen ? (landen ? landen.slice(0, w.aantal) : null) : w.items;
    const n = w.landen ? Math.ceil(w.aantal / PER) : Math.ceil(items.length / PER);
    const L = [];
    for (let i = 0; i < n; i++) L.push({ id: w.id + '-' + (i + 1), wereld: w.id, nr: i + 1, naam: 'Level ' + (i + 1), items: items ? items.slice(i * PER, i * PER + PER) : null, schaal: w.schaal });
    L.push({ id: w.id + '-baas', wereld: w.id, nr: n + 1, baas: true, naam: 'Eindbaas', items, schaal: { vol: w.schaal.vol, k: Math.round(w.schaal.k * 0.6) } });
    return L;
  }
  const wereld = id => WERELDEN.find(w => w.id === id) || null;

  // Puzzel van een level. Gewone levels: dezelfde 5 plekken, volgorde door elkaar (seed). Eindbaas: 10 uit de hele wereld.
  function puzzel(lv, w, seed) {
    const sd = seed >>> 0;
    const kies = lv.baas ? E.schud(lv.items.length, sd).slice(0, Math.min(BAAS, lv.items.length)).map(i => lv.items[i])
      : E.schud(lv.items.length, sd).map(i => lv.items[i]);
    return { soort: 'level', id: lv.id, wereld: w.id, naam: w.naam + ' · ' + (lv.baas ? 'Eindbaas' : 'Level ' + lv.nr), landen: !!w.landen, start: w.start || null, seed: sd,
      rondes: kies.map(p => Object.assign({}, p, { maal: 1 })), schaal: lv.schaal, max: 100 * kies.length, baas: !!lv.baas };
  }
  function sterren(score, max) { const f = max ? score / max : 0; return f >= 0.85 ? 3 : f >= 0.7 ? 2 : f >= 0.5 ? 1 : 0; }
  // Open? Het eerste level altijd; daarna minstens 1 ster in het vorige. De eindbaas als alle levels minstens 1 ster hebben.
  function open(levels, i, voortgang) {
    if (i === 0) return true;
    const lv = levels[i], st = id => (voortgang[id] && voortgang[id].s) || 0;
    if (lv.baas) return levels.slice(0, -1).every(l => st(l.id) >= 1);
    return st(levels[i - 1].id) >= 1;
  }

  root.WP_LEVELS = { WERELDEN, PER, BAAS, levelsVan, wereld, puzzel, sterren, open };
})(typeof window !== 'undefined' ? window : globalThis);
