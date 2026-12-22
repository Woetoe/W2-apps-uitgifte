/* W2 Apps — Weer: ophalen, omrekenen en vertellen. Zonder scherm (werkt ook in node voor de tests).

   Bron: Open-Meteo (gratis, geen sleutel). Voor Nederland rekent die met het KNMI-model; de regen per kwartier
   (minutely_15) is de "buienradar" voor de komende 3 uur. Plaatsen zoeken via de Open-Meteo geocoding, je eigen
   plek een naam geven via BigDataCloud (ook zonder sleutel).

   Opslag (W2D 'weer'): { plaatsen: [{ id, naam, land, lat, lon, gps }], kies: id, cache: { [id]: { t, w } } }
   - plaatsen[0] is je hoofdplaats: die staat op het overzicht, de widget en bij Weerman Wim. kies = wat de pagina toont.
   - w = verwerk(antwoord): { t, tz, nu, regen[], uren[], dagen[] } (tijden als epoch ms; 'u' = "19:15" in de tijd ter plekke)
   - Widget (native 18): W2.publish('weer', widgetData(...)); de app ververst het daarna zelf elk half uur (WeerJob.java).

   window.W2Weer (browser) / module.exports (node). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ weercodes (WMO) → plaatje en tekst
  // [emoji overdag, emoji 's nachts, tekst, soort]  soort: zon, wolk, mist, regen, sneeuw, onweer
  const CODE = {
    0: ['☀️', '🌙', 'Helder', 'zon'], 1: ['🌤️', '🌙', 'Vrijwel helder', 'zon'], 2: ['⛅', '☁️', 'Half bewolkt', 'wolk'], 3: ['☁️', '☁️', 'Bewolkt', 'wolk'],
    45: ['🌫️', '🌫️', 'Mist', 'mist'], 48: ['🌫️', '🌫️', 'Mist met rijp', 'mist'],
    51: ['🌦️', '🌧️', 'Lichte motregen', 'regen'], 53: ['🌦️', '🌧️', 'Motregen', 'regen'], 55: ['🌧️', '🌧️', 'Dichte motregen', 'regen'],
    56: ['🌧️', '🌧️', 'IJzel', 'regen'], 57: ['🌧️', '🌧️', 'Zware ijzel', 'regen'],
    61: ['🌦️', '🌧️', 'Lichte regen', 'regen'], 63: ['🌧️', '🌧️', 'Regen', 'regen'], 65: ['🌧️', '🌧️', 'Zware regen', 'regen'],
    66: ['🌧️', '🌧️', 'IJzel', 'regen'], 67: ['🌧️', '🌧️', 'Zware ijzel', 'regen'],
    71: ['🌨️', '🌨️', 'Lichte sneeuw', 'sneeuw'], 73: ['🌨️', '🌨️', 'Sneeuw', 'sneeuw'], 75: ['❄️', '❄️', 'Zware sneeuw', 'sneeuw'], 77: ['🌨️', '🌨️', 'Korrelsneeuw', 'sneeuw'],
    80: ['🌦️', '🌧️', 'Lichte buien', 'regen'], 81: ['🌧️', '🌧️', 'Buien', 'regen'], 82: ['⛈️', '⛈️', 'Zware buien', 'regen'],
    85: ['🌨️', '🌨️', 'Sneeuwbuien', 'sneeuw'], 86: ['❄️', '❄️', 'Zware sneeuwbuien', 'sneeuw'],
    95: ['⛈️', '⛈️', 'Onweer', 'onweer'], 96: ['⛈️', '⛈️', 'Onweer met hagel', 'onweer'], 99: ['⛈️', '⛈️', 'Zwaar onweer met hagel', 'onweer']
  };
  const code = c => CODE[c] || CODE[Math.floor(c / 10) * 10] || ['🌡️', '🌡️', 'Onbekend', 'wolk'];
  const emoji = (c, dag) => code(c)[dag === false || dag === 0 ? 1 : 0];
  const tekst = c => code(c)[2];
  const soort = c => code(c)[3];

  // ------------------------------------------------------------------ wind
  const BFT = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];   // km/u: bovengrens per windkracht
  const bft = kmh => { const i = BFT.findIndex(g => kmh < g); return i < 0 ? 12 : i; };
  const RICHTING = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'];
  const RICHTING_LANG = { N: 'noorden', NO: 'noordoosten', O: 'oosten', ZO: 'zuidoosten', Z: 'zuiden', ZW: 'zuidwesten', W: 'westen', NW: 'noordwesten' };
  const richting = deg => RICHTING[Math.round(((+deg % 360) + 360) % 360 / 45) % 8];

  // ------------------------------------------------------------------ adressen
  const API = 'https://api.open-meteo.com/v1/forecast';
  function url(lat, lon) {
    const q = {
      latitude: (+lat).toFixed(3), longitude: (+lon).toFixed(3), timezone: 'auto', wind_speed_unit: 'kmh',
      current: 'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,is_day',
      minutely_15: 'precipitation', forecast_minutely_15: 13, past_minutely_15: 1,
      hourly: 'temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day', forecast_hours: 48,
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,uv_index_max', forecast_days: 8
    };
    return API + '?' + Object.entries(q).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  }
  const zoekUrl = naam => 'https://geocoding-api.open-meteo.com/v1/search?count=8&language=nl&format=json&name=' + encodeURIComponent(String(naam).trim().slice(0, 80));
  const plekUrl = (lat, lon) => 'https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=nl&latitude=' + (+lat).toFixed(4) + '&longitude=' + (+lon).toFixed(4);

  // ------------------------------------------------------------------ antwoord omrekenen
  /** "2026-12-11T19:15" in de tijd ter plekke → epoch ms. */
  const epoch = (iso, off) => Date.parse(String(iso).length === 10 ? iso + 'T00:00Z' : iso + 'Z') - (off || 0) * 1000;
  const uur = iso => String(iso).slice(11, 16);
  const rond = (x, n) => x == null || isNaN(x) ? null : Math.round(x * Math.pow(10, n || 0)) / Math.pow(10, n || 0);

  /** Het weer van dit moment. */
  function nuWeer(c) {
    return {
      temp: rond(c.temperature_2m, 1), gevoel: rond(c.apparent_temperature, 1), code: +c.weather_code || 0, dag: c.is_day !== 0,
      mm: rond(c.precipitation, 1), wind: rond(c.wind_speed_10m), stoot: rond(c.wind_gusts_10m), richting: richting(c.wind_direction_10m || 0),
      bft: bft(+c.wind_speed_10m || 0), vocht: rond(c.relative_humidity_2m), u: uur(c.time), d: String(c.time).slice(0, 10)
    };
  }
  /** Open-Meteo-antwoord → kleine vaste vorm. nu = epoch ms (voor de tests). */
  function verwerk(j, nu) {
    if (!j || !j.current || !j.hourly || !j.daily) throw new Error('onvolledig weerbericht');
    nu = nu || Date.now();
    const off = +j.utc_offset_seconds || 0, c = j.current;
    const w = {
      t: nu, tz: j.timezone || '', off,
      nu: nuWeer(c),
      regen: [], uren: [], dagen: []
    };
    kwartieren(w, j.minutely_15 || {}, off, nu);
    uren(w, j.hourly, off, nu);
    w.dagen = dagen(j.daily).filter(x => x.d >= w.nu.d);   // vandaag eerst (de lijst begint bij de dag ter plekke)
    return w;
  }
  /** Waarde i uit een lijst die er misschien niet is. */
  const opPlek = (lijst, i, f) => (lijst ? f(lijst[i]) : null);
  const zelf = x => x;
  /** Regen per kwartier: elk kwartier telt de regen van het kwartier ervóór; we bewaren het begin van dat kwartier. */
  function kwartieren(w, m, off, nu) {
    (m.time || []).forEach((t, i) => {
      const eind = epoch(t, off);
      if (eind <= nu - 15 * 60000 || w.regen.length >= 13) return;
      const v = (m.precipitation || [])[i];
      w.regen.push({ t: eind - 15 * 60000, u: uur(new Date(epoch(t, off) - 15 * 60000 + off * 1000).toISOString().replace('Z', '')), mm: v == null ? 0 : +v });
    });
  }
  function uren(w, h, off, nu) {
    (h.time || []).forEach((t, i) => {
      const e = epoch(t, off);
      if (e < nu - 3600000 || w.uren.length >= 25) return;
      w.uren.push({ t: e, u: uur(t), d: String(t).slice(0, 10), temp: rond(h.temperature_2m[i]), code: +h.weather_code[i] || 0, kans: opPlek(h.precipitation_probability, i, zelf), mm: rond(h.precipitation[i], 1), wind: rond(h.wind_speed_10m[i]), dag: h.is_day ? h.is_day[i] !== 0 : true });
    });
  }
  function dagen(d) {
    return (d.time || []).map((t, i) => ({ d: t, code: +d.weather_code[i] || 0, max: rond(d.temperature_2m_max[i]), min: rond(d.temperature_2m_min[i]), mm: rond(d.precipitation_sum[i], 1), kans: opPlek(d.precipitation_probability_max, i, zelf), wind: rond(d.wind_speed_10m_max[i]), stoot: opPlek(d.wind_gusts_10m_max, i, rond), op: uur(d.sunrise[i]), onder: uur(d.sunset[i]), uv: opPlek(d.uv_index_max, i, rond) }));
  }

  // ------------------------------------------------------------------ regen de komende uren ("buienradar")
  const DREMPEL = .05;   // mm per kwartier (0,2 mm/u): daaronder is het droog
  const perUur = mm => mm * 4;
  function hoeHard(mmu, sneeuw) {
    if (sneeuw) return mmu < 1 ? 'lichte sneeuw' : mmu < 4 ? 'sneeuw' : 'flinke sneeuw';
    return mmu < 1 ? 'lichte regen' : mmu < 4 ? 'regen' : mmu < 10 ? 'een flinke bui' : 'een plensbui';
  }
  const fmtMm = x => String(Math.round(x * 10) / 10).replace('.', ',');
  /**
   * Wat de regen gaat doen: { nu: regent het nu, van, tot (tijden 'u'), over (minuten tot de regen begint),
   * max (mm/u), tekst (een zin), kort (voor widget en kaart), balken: [{ u, mm (per uur) }] }.
   */
  function regen(w, nu) {
    nu = nu || w.t;
    const sl = (w.regen || []).filter(s => s.t + 15 * 60000 > nu);
    const sneeuw = ['sneeuw'].includes(soort(w.nu.code));
    const balken = sl.map(s => ({ u: s.u, mm: perUur(s.mm) }));
    const r = { nu: false, van: null, tot: null, terug: null, over: null, max: 0, tekst: '', kort: '', balken, sneeuw };
    if (!sl.length) return regenDitUur(r, w, nu);
    r.max = Math.max(...sl.map(s => perUur(s.mm)));
    if (natKwartier(sl[0])) return regentNu(r, sl);
    const begin = sl.findIndex(natKwartier);
    if (begin < 0) { r.tekst = `De komende ${Math.round(sl.length / 4)} uur droog`; r.kort = 'Droog de komende uren'; return r; }
    return regenKomt(r, sl, begin, nu);
  }
  const natKwartier = s => s.mm >= DREMPEL;
  /** Zo hard regent het in kwartieren a tot b (b < 0: tot het eind). */
  const hardTussen = (sl, a, b, sneeuw) => hoeHard(Math.max(...sl.slice(a, b < 0 ? sl.length : b).map(s => perUur(s.mm))), sneeuw);
  /** Geen kwartiercijfers: dan het uur. */
  function regenDitUur(r, w, nu) {
    const u = (w.uren || []).find(x => x.t + 3600000 > nu);
    const nat = u && u.mm >= .2;
    r.nu = !!nat; r.tekst = r.kort = nat ? 'Regen dit uur' : 'Droog dit uur';
    return r;
  }
  function regentNu(r, sl) {
    const woord = r.sneeuw ? 'sneeuw' : 'regen';
    r.nu = true;
    const droog = sl.findIndex((s, i) => i > 0 && !natKwartier(s) && (!sl[i + 1] || !natKwartier(sl[i + 1])));
    const hard = hardTussen(sl, 0, droog, r.sneeuw);
    if (droog < 0) { r.tekst = `Nu ${hard}, en dat blijft de komende uren zo`; r.kort = `${cap(woord)} tot na ${sl[sl.length - 1].u}`; return r; }
    r.tot = sl[droog].u; r.tekst = `Nu ${hard}, droog vanaf ${r.tot}`; r.kort = `${cap(woord)} tot ${r.tot}`;
    // komt er daarna nog een bui?
    const weer = sl.findIndex((s, i) => i > droog && natKwartier(s));
    if (weer > 0) { r.terug = sl[weer].u; r.tekst += `, rond ${r.terug} weer ${woord}`; }
    return r;
  }
  function regenKomt(r, sl, begin, nu) {
    const woord = r.sneeuw ? 'sneeuw' : 'regen';
    r.van = sl[begin].u;
    r.over = Math.max(0, Math.round((sl[begin].t - nu) / 60000));
    const eind = sl.findIndex((s, i) => i > begin && !natKwartier(s));
    const hard = hardTussen(sl, begin, eind, r.sneeuw);
    if (eind > 0) r.tot = sl[eind].u;
    const zo = r.over <= 15;
    r.tekst = (zo ? `Binnen een kwartier ${hard}` : `Droog tot ${r.van}, dan ${hard}`) + (r.tot ? ` (tot ${r.tot})` : '');
    r.kort = zo ? `${cap(woord)} binnen een kwartier` : `${cap(woord)} vanaf ${r.van}`;
    return r;
  }
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  // ------------------------------------------------------------------ kleine dingen voor de schermen
  const graden = x => x == null ? '–' : Math.round(x) + '°';
  const DAGNAAM = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function dagNaam(iso, vandaag) {
    if (iso === vandaag) return 'Vandaag';
    const a = Date.parse(iso + 'T12:00Z'), b = Date.parse(vandaag + 'T12:00Z');
    if (Math.round((a - b) / 864e5) === 1) return 'Morgen';
    return cap(DAGNAAM[new Date(a).getUTCDay()]);
  }
  /** Komende uren vanaf nu (de eerste is het lopende uur). */
  const komend = (w, n, nu) => (w.uren || []).filter(x => x.t + 3600000 > (nu || w.t)).slice(0, n);
  /** Wat de widget en de kaart op het overzicht laten zien. */
  function widgetData(w, plaats, nu) {
    const r = regen(w, nu), dag = (w.dagen || [])[0] || {};
    return {
      plaats: plaats.naam, lat: plaats.lat, lon: plaats.lon, t: w.t,
      temp: w.nu.temp, e: emoji(w.nu.code, w.nu.dag), tekst: tekst(w.nu.code), regen: r.kort, regenNu: r.nu, max: dag.max, min: dag.min,
      uren: komend(w, 6, nu).slice(1, 6).map(x => ({ u: x.u.slice(0, 2), e: emoji(x.code, x.dag), temp: x.temp, kans: x.kans }))
    };
  }

  // ------------------------------------------------------------------ Weerman Wim (Royal Lounge Castle)
  /** Vaste maar wisselende keuze (per uur een andere zin, maar in tests voorspelbaar). */
  const kies = (lijst, zaad) => lijst[Math.abs(zaad | 0) % lijst.length];
  function groet(u) {
    const h = +String(u).slice(0, 2);
    return h < 6 ? 'Goedenacht, nachtbrakers' : h < 12 ? 'Goedemorgen' : h < 18 ? 'Goedemiddag' : 'Goedenavond';
  }
  /**
   * Het weerpraatje van Weerman Wim: [zinnen]. plaats = naam. Geeft ook een tip en de "studio-afsluiter".
   */
  function verhaal(w, plaats, nu) {
    nu = nu || w.t;
    const n = w.nu, r = regen(w, nu), zaad = Math.floor(nu / 3600000), z = [];
    z.push(`${groet(n.u)}! Hier is Weerman Wim met het weer ${plaats ? 'in ' + plaats : 'bij jou'}.`);
    const t = Math.round(n.temp), g = Math.round(n.gevoel);
    let zin = `Het is nu ${t} ${t === 1 || t === -1 ? 'graad' : 'graden'}`;
    if (Math.abs(g - t) >= 3) zin += `, maar het voelt als ${g}`;
    zin += `. Op dit moment: ${tekst(n.code).toLowerCase()}.`;
    z.push(zin);
    if (n.bft >= 5) z.push(`Er staat een ${n.bft >= 7 ? 'harde' : 'stevige'} wind uit het ${RICHTING_LANG[n.richting] || 'westen'}, windkracht ${n.bft}${n.stoot >= 60 ? `, met windstoten tot ${n.stoot} km per uur` : ''}.`);
    z.push(wimRegen(r, zaad));
    wimStraks(w, n, nu, z);
    z.push(wimTip(n, r, zaad));
    z.push(kies(['Dat was het weer. Ik geef terug aan de troonzaal!', 'Tot het volgende weerbericht!', 'Dit was Weerman Wim, nog een fijne dag in het kasteel!'], zaad + 1));
    return z;
  }
  /** Wat Wim over regen zegt. */
  function wimRegen(r, zaad) {
    if (r.nu) return wimRegentNu(r, zaad);
    if (r.van && r.over <= 15) return `Let op: binnen een kwartier ${r.sneeuw ? 'begint het te sneeuwen' : 'begint het te regenen'}. Snel naar binnen of pak je paraplu!`;
    if (r.van) return kies([`Het is nog droog, maar rond ${r.van} komt er ${hoeHard(r.max, r.sneeuw)} aan.`, `Moet je nog naar buiten? Doe het vóór ${r.van}, want daarna wordt het nat.`], zaad);
    return kies(['De komende uren blijft het droog.', 'Geen druppel te zien op mijn radar de komende uren.', 'Droog weer de komende uren: tijd om naar buiten te gaan!'], zaad);
  }
  function wimRegentNu(r, zaad) {
    const ww = r.sneeuw ? 'sneeuwt' : 'regent';
    if (r.tot && r.terug) return `Het ${ww} nu. Om ${r.tot} wordt het even droog, maar rond ${r.terug} komt de volgende bui. Moet je naar buiten? Dan tussen ${r.tot} en ${r.terug}!`;
    if (r.tot) return kies([`Het ${ww} nu, maar om ${r.tot} is het droog. Even wachten loont!`, `Nu nat, maar hou vol: vanaf ${r.tot} is het droog.`], zaad);
    return kies([`Het ${ww} nu en dat blijft de komende uren zo. Paraplu mee, of lekker binnen blijven.`, `Ik ga er niet omheen draaien: het blijft voorlopig nat.`], zaad);
  }
  function vannacht(straks) {
    const min = Math.round(Math.min(...straks.map(x => x.temp)));
    return `Vannacht zakt het kwik naar ${min} ${min === 1 || min === -1 ? 'graad' : 'graden'}${min <= 0 ? ', dus kans op gladheid' : ''}.`;
  }
  /** Rest van vandaag (of vannacht) en morgen. */
  function wimStraks(w, n, nu, z) {
    const dag0 = w.dagen[0] || {}, dag1 = w.dagen[1];
    const h = +String(n.u).slice(0, 2);
    const straks = komend(w, 12, nu);
    if (h < 15 && dag0.max != null) z.push(`Vanmiddag wordt het maximaal ${Math.round(dag0.max)} graden${dag0.kans >= 60 ? ` en de kans op een bui is ${dag0.kans}%` : ''}.`);
    else if (straks.length) z.push(vannacht(straks));
    if (dag1) z.push(`Morgen: ${tekst(dag1.code).toLowerCase()}, ${Math.round(dag1.min)} tot ${Math.round(dag1.max)} graden${dag1.kans >= 40 ? `, ${dag1.kans}% kans op regen` : ''}.`);
  }
  /** Wims tip van de dag. */
  function wimTip(n, r, zaad) {
    if (r.van || r.nu) return kies(['Mijn tip: paraplu mee!', 'Mijn tip: regenjas aan, capuchon op.'], zaad);
    if (n.temp <= 1) return 'Mijn tip: muts op en kijk uit voor gladde plekken.';
    if (n.stoot >= 60) return 'Mijn tip: hou je kroon goed vast!';
    if (n.temp >= 25 && soort(n.code) === 'zon') return 'Mijn tip: insmeren en genoeg water drinken.';
    if (n.temp < 10) return 'Mijn tip: een warme jas aan.';
    return kies(['Mijn tip: geniet ervan!', 'Mijn tip: perfect weer voor een rondje door de kasteeltuin.'], zaad);
  }
  /** Kort bordje boven zijn hoofd: "🌧️ 7°". */
  const bordje = w => emoji(w.nu.code, w.nu.dag) + ' ' + graden(w.nu.temp);
  /** Wat er in de kasteeltuin valt: 'regen', 'sneeuw', 'onweer', 'zon', 'mist' of ''. */
  function tuin(w, nu) {
    const r = regen(w, nu), s = soort(w.nu.code);
    if (s === 'onweer') return 'onweer';
    if (r.nu) return r.sneeuw || s === 'sneeuw' ? 'sneeuw' : 'regen';
    if (s === 'mist') return 'mist';
    if (s === 'zon' && w.nu.dag) return 'zon';
    return '';
  }

  // ------------------------------------------------------------------ opslag en ophalen (alleen in de browser)
  const KEY = 'weer';
  const VERS = 15 * 60000;   // zo lang is een weerbericht vers genoeg
  function opslag(D) {
    const o = Object.assign({ plaatsen: [], kies: null, cache: {} }, (D && D.get(KEY, null)) || {});
    if (!o.plaatsen.some(p => p.id === o.kies)) o.kies = o.plaatsen.length ? o.plaatsen[0].id : null;
    return o;
  }
  const gekozen = o => o.plaatsen.find(p => p.id === o.kies) || null;
  const hoofd = o => o.plaatsen[0] || null;
  async function haalJson(u, ms) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, timer = ctl && setTimeout(() => ctl.abort(), ms || 12000);
    try {
      const r = await fetch(u, ctl ? { signal: ctl.signal } : {});
      if (!r.ok) throw new Error('fout ' + r.status);
      return await r.json();
    } finally { if (timer) clearTimeout(timer); }
  }
  /** Weer van een plaats ophalen en bewaren; ook de widget bijwerken als het de gekozen plaats is. */
  async function haal(D, p, forceer) {
    const o = opslag(D), c = o.cache[p.id];
    if (!forceer && c && Date.now() - c.t < VERS) return c.w;
    const w = verwerk(await haalJson(url(p.lat, p.lon)));
    const o2 = opslag(D);
    o2.cache[p.id] = { t: Date.now(), w };
    // oude plaatsen niet eeuwig bewaren
    Object.keys(o2.cache).forEach(k => { if (!o2.plaatsen.some(x => x.id === k)) delete o2.cache[k]; });
    D.set(KEY, o2);
    if (o2.plaatsen[0] && o2.plaatsen[0].id === p.id) publiceer(w, o2.plaatsen[0]);
    return w;
  }
  function publiceer(w, p) {
    const W = root.W2;
    if (W && W.publish) W.publish('weer', widgetData(w, p));
  }
  /** Het laatst bekende weer van je hoofdplaats (ook als het oud is): { p, w, t, oud } of null. */
  function laatste(D) {
    const o = opslag(D), p = hoofd(o), c = p && o.cache[p.id];
    return p ? { p, w: c ? c.w : null, t: c ? c.t : 0, oud: !c || Date.now() - c.t >= VERS } : null;
  }
  /** Je eigen plek (GPS) als plaats: { lat, lon, naam }. */
  function waarBenIk() {
    return new Promise((ok, nee) => {
      if (!(root.navigator && navigator.geolocation)) return nee(new Error('geen-gps'));
      navigator.geolocation.getCurrentPosition(pos => ok({ lat: pos.coords.latitude, lon: pos.coords.longitude, nauw: pos.coords.accuracy }),
        e => nee(new Error(e && e.code === 1 ? 'geweigerd' : 'geen-plek')), { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60000 });
    });
  }
  async function plekNaam(lat, lon) {
    try {
      const j = await haalJson(plekUrl(lat, lon), 8000);
      return { naam: j.city || j.locality || j.principalSubdivision || 'Mijn plek', land: j.countryCode || '' };
    } catch (e) { return { naam: 'Mijn plek', land: '' }; }
  }
  async function zoek(naam) {
    const j = await haalJson(zoekUrl(naam));
    return (j.results || []).map(r => ({ id: 'g' + r.id, naam: r.name, land: r.country_code || '', regio: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
  }

  // ------------------------------------------------------------------ voorlezen (Weerman Wim)
  /** Tekst uitspreken: in de app met de stem van Android (native 18), anders met de stem van de browser. */
  function spreek(t) {
    const N = root.W2Native;
    try { if (N && N.spreek) { N.spreek(String(t)); return true; } } catch (e) { /* spraak kan niet op dit toestel: niet erg */ }
    try {
      if (!root.speechSynthesis) return false;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(t));
      u.lang = 'nl-NL'; u.rate = 1.02; u.pitch = 1.05;
      const nl = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang));
      if (nl) u.voice = nl;
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function zwijg() {
    try { if (root.W2Native && root.W2Native.spreekStop) root.W2Native.spreekStop(); } catch (e) { /* spraak kan niet op dit toestel: niet erg */ }
    try { root.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* spraak kan niet op dit toestel: niet erg */ }
  }

  // ------------------------------------------------------------------ kaart op het overzicht (startscherm)
  function kaartHTML(l, esc) {
    if (!l) return `<a class="dcard weerk" href="weer/index.html" style="--c:#7fd1ff;--ci:#062233"><div class="big em">🌦️</div><div class="tx"><b>Weer</b><span>Kies je plaats: dan zie je hier altijd de regen van de komende uren</span></div></a>`;
    if (!l.w) return `<a class="dcard weerk" href="weer/index.html" style="--c:#7fd1ff;--ci:#062233"><div class="big em">🌦️</div><div class="tx"><b>${esc(l.p.naam)}</b><span>Weer ophalen…</span></div></a>`;
    const w = l.w, r = regen(w), d = w.dagen[0] || {};
    return `<a class="dcard weerk" href="weer/index.html" style="--c:${r.nu || r.van ? '#5ab8f0' : '#ffc83d'};--ci:#062233">
      <div class="big"><b>${esc(graden(w.nu.temp))}</b><small>${emoji(w.nu.code, w.nu.dag)}</small></div>
      <div class="tx"><b>${esc(r.kort)}</b><span>${esc(l.p.naam)} · ${esc(tekst(w.nu.code))} · ${esc(graden(d.min))} / ${esc(graden(d.max))}${l.oud ? ' · ' + esc(w.nu.u) : ''}</span>
      ${r.balken.length ? `<div class="wbalk" aria-hidden="true">${r.balken.slice(0, 12).map(b => `<i style="height:${Math.round(Math.min(1, b.mm / 6) * 100)}%"></i>`).join('')}</div>` : ''}</div></a>`;
  }
  const offline = () => !!(root.navigator && navigator.onLine === false);
  /** Kaart tekenen in host (uit het geheugen) en zo nodig vers ophalen. */
  function kaart(host, D, esc) {
    if (!host || !D) return;
    const l = laatste(D);
    host.innerHTML = kaartHTML(l, esc);
    if (l && l.oud && !offline()) {
      haal(D, l.p).then(() => { host.innerHTML = kaartHTML(laatste(D), esc); }).catch(() => {});
    } else if (l && l.w && root.W2 && W2.vers) W2.vers('weer');
  }

  const api = { CODE, code, emoji, tekst, soort, bft, richting, url, zoekUrl, plekUrl, verwerk, regen, hoeHard, graden, dagNaam, komend, widgetData, verhaal, bordje, tuin, groet, fmtMm,
    KEY, VERS, opslag, gekozen, hoofd, haal, laatste, publiceer, waarBenIk, plekNaam, zoek, spreek, zwijg, kaart, kaartHTML };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.W2Weer = api;
})(typeof window !== 'undefined' ? window : globalThis);
