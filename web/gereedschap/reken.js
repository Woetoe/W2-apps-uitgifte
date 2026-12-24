/* W2 Apps — Gereedschap: al het rekenwerk, zonder scherm (tests/gereedschap.test.js).
   Tijden in milliseconden, "nu" geeft de pagina altijd zelf mee. */
(function (root) {
  'use strict';
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const twee = n => String(n).padStart(2, '0');
  /** 65000 → "1:05"; vanaf een uur "1:02:05". naarBoven: een afteller staat pas op 0:00 als hij echt klaar is. */
  function klok(ms, naarBoven) {
    const s = Math.max(0, naarBoven ? Math.ceil(ms / 1000) : Math.floor(ms / 1000)), u = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return u ? `${u}:${twee(m)}:${twee(s % 60)}` : `${m}:${twee(s % 60)}`;
  }
  const klokFijn = ms => `${klok(ms)},${twee(Math.floor(Math.max(0, ms) / 10) % 100)}`;
  const nl = (x, max) => (Number.isFinite(x) ? x.toLocaleString('nl-NL', { maximumFractionDigits: max == null ? 2 : max }) : '–');
  /** "1.234,5" en "1234.5" → getal, of NaN. */
  function getal(s) {
    let t = String(s == null ? '' : s).replace(/\s/g, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
  }

  // ================================================================ schaaktimer
  /** min per speler en inc seconden erbij na elke zet. beurt: -1 nog niet begonnen, 0 of 1. */
  const schaak = (min, inc) => ({ min, inc, rest: [min * 60000, min * 60000], zetten: [0, 0], beurt: -1, sinds: 0, pauze: false, af: -1 });
  const schaakRest = (k, i, nu) => Math.max(0, k.rest[i] - (k.beurt === i && !k.pauze && k.af < 0 ? nu - k.sinds : 0));
  /** Speler i drukt op zijn klok. De eerste druk start de klok van de ander. */
  function schaakDruk(k, i, nu) {
    if (k.af >= 0 || k.pauze || (k.beurt >= 0 && k.beurt !== i)) return k;
    const n = Object.assign({}, k, { rest: k.rest.slice(), zetten: k.zetten.slice() });
    if (k.beurt === i) {
      n.rest[i] = schaakRest(k, i, nu);
      if (!n.rest[i]) { n.af = i; return n; }
      n.rest[i] += k.inc * 1000; n.zetten[i]++;
    }
    n.beurt = 1 - i; n.sinds = nu;
    return n;
  }
  function schaakPauze(k, nu) {
    if (k.beurt < 0 || k.af >= 0) return k;
    const n = Object.assign({}, k, { rest: k.rest.slice(), pauze: !k.pauze, sinds: nu });
    if (!k.pauze) n.rest[k.beurt] = schaakRest(k, k.beurt, nu);
    return n;
  }
  const schaakKijk = (k, nu) => (k.af < 0 && k.beurt >= 0 && !schaakRest(k, k.beurt, nu) ? Object.assign({}, k, { af: k.beurt, rest: k.rest.map((r, i) => (i === k.beurt ? 0 : r)) }) : k);

  // ================================================================ intervaltimer
  function fases(c) {
    const uit = [{ soort: 'klaar', ms: 10000, ronde: 0 }];
    for (let r = 1; r <= c.rondes; r++) {
      uit.push({ soort: 'werk', ms: c.werk * 1000, ronde: r });
      if (c.rust > 0 && r < c.rondes) uit.push({ soort: 'rust', ms: c.rust * 1000, ronde: r });
    }
    return uit;
  }
  /** Waar ben je na ms? {i, fase, rest, klaar} */
  function interval(l, ms) {
    let t = ms;
    for (let i = 0; i < l.length; i++) { if (t < l[i].ms) return { i, fase: l[i], rest: l[i].ms - t, klaar: false }; t -= l[i].ms; }
    return { i: l.length, fase: null, rest: 0, klaar: true };
  }

  // ================================================================ rekenmachine (geen eval)
  function reken(som) {
    const t = String(som).replace(/\s/g, '').replace(/\./g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[×x*]/g, '*').replace(/[÷:]/g, '/').match(/\d+\.?\d*|\.\d+|[-+*/()%]/g) || [];
    let i = 0;
    const fout = () => { throw new Error('som'); };
    function atoom() {
      const x = t[i++];
      if (x === '-') return { v: -atoom().v };
      if (x === '+') return atoom();
      let v;
      if (x === '(') { v = plus().v; if (i < t.length && t[i++] !== ')') fout(); }
      else if (x !== undefined && /^[\d.]/.test(x)) v = +x;
      else fout();
      let p = false;
      while (t[i] === '%') { i++; v /= 100; p = true; }
      return { v, p };
    }
    function keer() {
      let l = atoom();
      while (t[i] === '*' || t[i] === '/' || t[i] === '(') {
        const op = t[i] === '(' ? '*' : t[i++], r = atoom();
        if (op === '/' && r.v === 0) throw new Error('nul');
        l = { v: op === '*' ? l.v * r.v : l.v / r.v };
      }
      return l;
    }
    function plus() {
      let l = keer();
      while (t[i] === '+' || t[i] === '-') { const op = t[i++], r = keer(), w = r.p ? l.v * r.v : r.v; l = { v: op === '+' ? l.v + w : l.v - w }; }   // 50 + 10% = 55
      return l;
    }
    if (!t.length) fout();
    const uit = plus().v;
    if (i < t.length || !Number.isFinite(uit)) fout();
    return +uit.toPrecision(12);
  }

  // ================================================================ eenheden
  const EENHEDEN = {
    lengte: { naam: 'Lengte', van: 'inch', naar: 'cm', l: { mm: ['Millimeter', .001], cm: ['Centimeter', .01], m: ['Meter', 1], km: ['Kilometer', 1000], inch: ['Inch', .0254], ft: ['Voet', .3048], yd: ['Yard', .9144], mi: ['Mijl', 1609.344], nmi: ['Zeemijl', 1852] } },
    gewicht: { naam: 'Gewicht', van: 'lb', naar: 'kg', l: { mg: ['Milligram', .001], g: ['Gram', 1], kg: ['Kilogram', 1000], t: ['Ton', 1e6], oz: ['Ounce', 28.349523125], lb: ['Pond (Engels)', 453.59237], st: ['Stone', 6350.29318] } },
    inhoud: { naam: 'Inhoud', van: 'cup', naar: 'ml', l: { ml: ['Milliliter', 1], cl: ['Centiliter', 10], dl: ['Deciliter', 100], l: ['Liter', 1000], tl: ['Theelepel', 5], el: ['Eetlepel', 15], cup: ['Cup (VS)', 236.5882365], floz: ['Fluid ounce (VS)', 29.5735295625], pint: ['Pint (VS)', 473.176473], pintuk: ['Pint (Engels)', 568.26125], gal: ['Gallon (VS)', 3785.411784] } },
    temperatuur: { naam: 'Temperatuur', van: 'F', naar: 'C', l: { C: ['Celsius', 1, 0], F: ['Fahrenheit', 5 / 9, -32], K: ['Kelvin', 1, -273.15] } },
    snelheid: { naam: 'Snelheid', van: 'mph', naar: 'kmh', l: { kmh: ['Km per uur', 1 / 3.6], ms: ['Meter per seconde', 1], mph: ['Mijl per uur', .44704], kn: ['Knopen', 1852 / 3600] } },
    oppervlak: { naam: 'Oppervlak', van: 'sqft', naar: 'm2', l: { cm2: ['Vierkante cm', 1e-4], m2: ['Vierkante meter', 1], ha: ['Hectare', 1e4], km2: ['Vierkante km', 1e6], sqft: ['Vierkante voet', .09290304], acre: ['Acre', 4046.8564224] } },
    druk: { naam: 'Druk', van: 'psi', naar: 'bar', l: { bar: ['Bar', 1e5], psi: ['Psi', 6894.757293168], hpa: ['Hectopascal', 100], atm: ['Atmosfeer', 101325] } },
    energie: { naam: 'Energie', van: 'kj', naar: 'kcal', l: { kj: ['Kilojoule', 1000], kcal: ['Kilocalorie', 4184], kwh: ['Kilowattuur', 3.6e6] } }
  };
  function omreken(soort, x, van, naar) {
    const L = EENHEDEN[soort].l, a = L[van], b = L[naar];
    return (x + (a[2] || 0)) * a[1] / b[1] - (b[2] || 0);
  }

  // ================================================================ rekening delen
  /** stap: per persoon naar boven afronden op zoveel euro (0 = op de cent). */
  function deelRekening(bedrag, fooi, personen, stap) {
    const c = Math.round(bedrag * 100), tip = Math.round(c * fooi / 100), s = Math.max(1, Math.round((stap || 0) * 100));
    const pp = Math.ceil((c + tip) / personen / s - 1e-9) * s;
    return { perPersoon: pp / 100, totaal: pp * personen / 100, fooi: (pp * personen - c) / 100 };
  }

  // ================================================================ darts
  const KAN_NIET = new Set([163, 166, 169, 172, 173, 175, 176, 178, 179]);
  const VAKKEN = [];
  for (let n = 20; n >= 1; n--) VAKKEN.push(['T' + n, 3 * n]);
  VAKKEN.push(['Bull', 50], ['25', 25]);
  for (let n = 20; n >= 1; n--) VAKKEN.push([String(n), n]);
  for (let n = 20; n >= 1; n--) VAKKEN.push(['D' + n, 2 * n]);
  const DUBBELS = [20, 16, 18, 12, 10, 8, 14, 4, 6, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1].map(n => ['D' + n, 2 * n]).concat([['Bull', 50]]);
  const uitCache = {};
  /** Hoe gooi je dit uit met een dubbel? Zo min mogelijk pijlen, liefst op een fijne dubbel. null = kan niet. */
  function uitgooi(rest) {
    if (rest in uitCache) return uitCache[rest];
    let uit = null;
    if (rest >= 2 && rest <= 170) {
      const een = DUBBELS.find(d => d[1] === rest);
      if (een) uit = [een[0]];
      for (const d of uit ? [] : DUBBELS) { const v = VAKKEN.find(x => x[1] === rest - d[1]); if (v) { uit = [v[0], d[0]]; break; } }
      for (const d of uit ? [] : DUBBELS) {
        for (const a of VAKKEN) { const b = VAKKEN.find(x => x[1] === rest - d[1] - a[1]); if (b) { uit = [a[0], b[0], d[0]]; break; } }
        if (uit) break;
      }
    }
    return (uitCache[rest] = uit);
  }
  /** legs: wie het eerst zoveel legs heeft wint (0 = eindeloos door). */
  const dartsNieuw = (namen, start, dubbel, legs) => ({ start, dubbel, tot: legs || 0, beurt: 0, begint: 0, spelers: namen.map(naam => ({ naam, rest: start, legs: 0, punten: 0, pijlen: 0, hoogste: 0, n180: 0, ton: 0, uit: 0, laatst: null })) });
  /** Eén beurt van drie pijlen. pijlen: bij uitgooien hoeveel je er nodig had. dood: de pijlen zijn los geteld en het ging mis (bijvoorbeeld niet met een dubbel uit).
      Geeft {st, wat: 'ok' | 'dood' | 'leg' | 'klaar' | 'fout'}. */
  function dartsBeurt(st, score, pijlen, dood) {
    if (!Number.isInteger(score) || score < 0 || score > 180 || KAN_NIET.has(score)) return { st, wat: 'fout' };
    const n = JSON.parse(JSON.stringify(st)), s = n.spelers[n.beurt], over = s.rest - score;
    if (over === 0 && !dood && st.dubbel && !uitgooi(score)) return { st, wat: 'fout' };
    const volgende = i => (i + 1) % n.spelers.length;
    if (dood || over < 0 || (st.dubbel && over === 1)) { s.pijlen += 3; s.laatst = 'dood'; n.beurt = volgende(n.beurt); return { st: n, wat: 'dood' }; }
    s.punten += score; s.pijlen += over ? 3 : klem(pijlen || 3, 1, 3); s.hoogste = Math.max(s.hoogste, score); s.laatst = score; s.rest = over;
    if (score === 180) s.n180 = (s.n180 || 0) + 1; if (score >= 100) s.ton = (s.ton || 0) + 1; if (!over) s.uit = Math.max(s.uit || 0, score);
    if (over) { n.beurt = volgende(n.beurt); return { st: n, wat: 'ok' }; }
    s.legs++; if (st.tot && s.legs >= st.tot) return { st: n, wat: 'klaar' };
    n.begint = volgende(n.begint); n.beurt = n.begint; n.spelers.forEach(x => { x.rest = n.start; x.laatst = null; });
    return { st: n, wat: 'leg' };
  }
  const dartsGem = s => (s.pijlen ? s.punten / s.pijlen * 3 : 0);

  // ================================================================ QR
  const wifiOntsnap = s => String(s).replace(/([\\;,:"])/g, '\\$1');
  const wifiTekst = (naam, ww, soort) => (soort === 'open' ? `WIFI:T:nopass;S:${wifiOntsnap(naam)};;` : `WIFI:T:WPA;S:${wifiOntsnap(naam)};P:${wifiOntsnap(ww)};;`);
  /** Wat staat er in een gescande code? {soort: 'wifi' | 'link' | 'tekst', …} */
  function qrLees(t) {
    t = String(t || '');
    if (/^WIFI:/i.test(t)) {
      const o = {};
      for (const m of t.slice(5).matchAll(/([A-Z]):((?:\\.|[^\\;])*);/gi)) o[m[1].toUpperCase()] = m[2].replace(/\\(.)/g, '$1');
      return { soort: 'wifi', naam: o.S || '', ww: o.P || '' };
    }
    return /^https?:\/\/\S+$/i.test(t) ? { soort: 'link', url: t } : { soort: 'tekst', tekst: t };
  }

  // ================================================================ meten
  const WINDSTREKEN = ['noord', 'noordoost', 'oost', 'zuidoost', 'zuid', 'zuidwest', 'west', 'noordwest'];
  const streek = g => WINDSTREKEN[Math.round((((g % 360) + 360) % 360) / 45) % 8];
  /** Kortste draai van a naar b, zodat de naald niet via 359 graden omloopt. */
  const draai = (a, b) => ((b - a + 540) % 360 + 360) % 360 - 180;
  /** Zwaartekracht → hellingen in graden. plat: de telefoon ligt (ongeveer) op tafel. */
  function helling(x, y, z) {
    const g = Math.hypot(x, y, z) || 1, h = v => Math.asin(klem(v / g, -1, 1)) * 180 / Math.PI;
    const rol = Math.atan2(x, y) * 180 / Math.PI, recht = Math.round(rol / 90) * 90;
    return { plat: Math.abs(z / g) > .8, x: h(x), y: h(y), kant: rol - recht };
  }
  const decibel = (rms, ijk) => klem(20 * Math.log10(Math.max(rms, 1e-7)) + 94 + (ijk || 0), 20, 130);
  /** SOS als lijst [licht aan?, ms]; eindigt met een pauze. */
  function sos(tik) {
    const uit = [];
    ['...', '---', '...'].forEach(l => { [...l].forEach((c, i) => { uit.push([true, c === '.' ? tik : 3 * tik]); uit.push([false, i < 2 ? tik : 3 * tik]); }); });
    uit[uit.length - 1][1] = 7 * tik;
    return uit;
  }
  /** Tempo uit de laatste tikken (tijden in ms); 0 = nog te weinig. */
  function tikTempo(t) {
    const l = t.slice(-6);
    return l.length < 2 ? 0 : klem(Math.round(60000 * (l.length - 1) / (l[l.length - 1] - l[0])), 30, 260);
  }

  // ================================================================ wereldklok en kiezer
  const PLAATSEN = [['Bonaire', 'America/Kralendijk'], ['Curaçao', 'America/Curacao'], ['Aruba', 'America/Aruba'], ['Paramaribo', 'America/Paramaribo'], ['New York', 'America/New_York'], ['Chicago', 'America/Chicago'], ['Denver', 'America/Denver'],
    ['Los Angeles', 'America/Los_Angeles'], ['Anchorage', 'America/Anchorage'], ['Honolulu', 'Pacific/Honolulu'], ['Toronto', 'America/Toronto'], ['Mexico-Stad', 'America/Mexico_City'], ['Bogotá', 'America/Bogota'], ['Lima', 'America/Lima'],
    ['São Paulo', 'America/Sao_Paulo'], ['Buenos Aires', 'America/Argentina/Buenos_Aires'], ['Reykjavik', 'Atlantic/Reykjavik'], ['Londen', 'Europe/London'], ['Lissabon', 'Europe/Lisbon'], ['Amsterdam', 'Europe/Amsterdam'], ['Tromsø', 'Europe/Oslo'],
    ['Athene', 'Europe/Athens'], ['Istanbul', 'Europe/Istanbul'], ['Moskou', 'Europe/Moscow'], ['Marrakech', 'Africa/Casablanca'], ['Caïro', 'Africa/Cairo'], ['Lagos', 'Africa/Lagos'], ['Nairobi', 'Africa/Nairobi'], ['Kaapstad', 'Africa/Johannesburg'],
    ['Dubai', 'Asia/Dubai'], ['Teheran', 'Asia/Tehran'], ['Karachi', 'Asia/Karachi'], ['Mumbai', 'Asia/Kolkata'], ['Kathmandu', 'Asia/Kathmandu'], ['Bangkok', 'Asia/Bangkok'], ['Jakarta', 'Asia/Jakarta'], ['Bali', 'Asia/Makassar'],
    ['Singapore', 'Asia/Singapore'], ['Hongkong', 'Asia/Hong_Kong'], ['Peking', 'Asia/Shanghai'], ['Manilla', 'Asia/Manila'], ['Seoel', 'Asia/Seoul'], ['Tokio', 'Asia/Tokyo'], ['Perth', 'Australia/Perth'], ['Sydney', 'Australia/Sydney'], ['Auckland', 'Pacific/Auckland']];
  /** Verschil van een tijdzone met UTC, in minuten. */
  function zoneMin(zone, nu) {
    const o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(nu).forEach(p => { o[p.type] = +p.value; });
    return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - Math.floor(nu / 60000) * 60000) / 60000);
  }
  function verschilTekst(min) {
    if (!min) return 'zelfde tijd';
    const a = Math.abs(min), u = Math.floor(a / 60), m = a % 60;
    return `${[u ? u + ' uur' : '', m ? m + ' min' : ''].filter(Boolean).join(' ')} ${min > 0 ? 'later' : 'vroeger'}`;
  }
  /** Eerlijk geheel getal van 0 tot n (exclusief). */
  function loot(n) {
    const c = root.crypto, max = Math.floor(4294967296 / n) * n, u = new Uint32Array(1);
    do c.getRandomValues(u); while (u[0] >= max);
    return u[0] % n;
  }

  const API = { klem, klok, klokFijn, nl, getal, schaak, schaakRest, schaakDruk, schaakPauze, schaakKijk, fases, interval, reken, EENHEDEN, omreken, deelRekening, uitgooi, dartsNieuw, dartsBeurt, dartsGem,
    wifiTekst, qrLees, streek, draai, helling, decibel, sos, tikTempo, PLAATSEN, zoneMin, verschilTekst, loot };
  root.Reken = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
