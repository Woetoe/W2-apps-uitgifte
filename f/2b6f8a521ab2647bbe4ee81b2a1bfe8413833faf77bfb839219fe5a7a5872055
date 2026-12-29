// wereldprik: als je inzoomt komt er een echte, gedetailleerde kaart over de satellietfoto: kust, meren, bos, bebouwing, wegen en
// van heel dichtbij straten en huizen. De gegevens komen van OpenStreetMap, via OpenFreeMap (gratis, zonder sleutel).
// Vóór je prik staan er geen namen op (dat zou het antwoord verklappen), erna wel. Landsgrenzen tekenen we nooit.
// Zonder internet, of als het toestel de grafische chip niet kan gebruiken, blijft de gewone kaart staan. Wordt na pagina-gl.js geladen.
/* global AardeGL -- uit pagina-gl.js */
/* exported WPOsm -- gebruikt door de andere scripts van deze pagina (en door de tests) */
'use strict';
const WPOsm = (() => {
  const BRON = 'https://tiles.openfreemap.org/planet', RAD = Math.PI / 180, DIEPST = 14, VANAF = 5, MAAT = 1024, BEWAAR = 28;
  const ZOOM = 20000, ZOOM_ZONDER = 140;      // hoe ver je kunt inzoomen, met en zonder deze kaart

  // ---------------------------------------------------------------- een tegel uitpakken (Mapbox Vector Tile, een compact binair formaat)
  function lezer(b, i, eind) {
    const r = { i, eind,
      getal() { let v = 0, m = 1, x; do { x = b[r.i++]; v += (x & 127) * m; m *= 128; } while (x & 128); return v; },
      stuk() { const n = r.getal(), s = lezer(b, r.i, r.i + n); r.i += n; return s; },
      tekst() { const s = r.stuk(); return new TextDecoder().decode(b.subarray(s.i, s.eind)); },
      sla(soort) { if (soort === 0) r.getal(); else if (soort === 1) r.i += 8; else if (soort === 2) r.i += r.getal(); else if (soort === 5) r.i += 4; else throw new Error('tegel onleesbaar'); },
      velden(doe) { while (r.i < r.eind) { const k = r.getal(), voor = r.i; doe(Math.floor(k / 8), k & 7); if (r.i === voor) r.sla(k & 7); } }
    };
    return r;
  }
  function waarde(b, s) {
    let v = null; const dv = new DataView(b.buffer, b.byteOffset);
    s.velden(n => {
      if (n === 1) v = s.tekst();
      else if (n === 2) { v = dv.getFloat32(s.i, true); s.i += 4; }
      else if (n === 3) { v = dv.getFloat64(s.i, true); s.i += 8; }
      else if (n === 4 || n === 5 || n === 7) v = s.getal();
      else if (n === 6) { const z = s.getal(); v = z % 2 ? -(z + 1) / 2 : z / 2; }
    });
    return v;
  }
  /** De lijnen (of ringen, of punten) van één vorm: [[x, y, x, y, …], …]. */
  function vorm(s) {
    const uit = []; let x = 0, y = 0, nu = null;
    const stap = () => { const z = s.getal(); return z % 2 ? -(z + 1) / 2 : z / 2; };
    while (s.i < s.eind) {
      const c = s.getal(), wat = c & 7, n = c >> 3;
      if (wat === 7) { if (nu) nu.push(nu[0], nu[1]); continue; }
      for (let k = 0; k < n; k++) { x += stap(); y += stap(); if (wat === 1) uit.push(nu = [x, y]); else nu.push(x, y); }
    }
    return uit;
  }
  function laag(b, s, wil) {
    const l = { naam: '', maat: 4096, vormen: [] }, sleutels = [], waarden = [], ruw = [];
    s.velden(n => {
      if (n === 1) l.naam = s.tekst(); else if (n === 2) ruw.push(s.stuk()); else if (n === 3) sleutels.push(s.tekst());
      else if (n === 4) waarden.push(waarde(b, s.stuk())); else if (n === 5) l.maat = s.getal();
    });
    if (!wil.has(l.naam)) return null;
    for (const f of ruw) {
      const v = { soort: 0, p: {}, g: [] };
      f.velden(n => {
        if (n === 2) { const t = f.stuk(); while (t.i < t.eind) { const k = sleutels[t.getal()]; v.p[k] = waarden[t.getal()]; } }
        else if (n === 3) v.soort = f.getal(); else if (n === 4) v.g = vorm(f.stuk());
      });
      l.vormen.push(v);
    }
    return l;
  }
  const WIL = new Set(['landcover', 'landuse', 'park', 'water', 'waterway', 'aeroway', 'transportation', 'transportation_name', 'building', 'place', 'water_name']);
  function pakUit(buf) {
    const b = new Uint8Array(buf), uit = {}, r = lezer(b, 0, b.length);
    r.velden(n => { if (n === 3) { const l = laag(b, r.stuk(), WIL); if (l) uit[l.naam] = l; } });
    return uit;
  }

  // ---------------------------------------------------------------- een tegel tekenen
  const ZEE = '#15396b', LAND = '#76835a';
  const GROND = { wood: '#456745', grass: '#80935d', farmland: '#93955e', sand: '#d6c796', ice: '#eef4f8', wetland: '#5f7f68', rock: '#8f8a7e' };
  const GEBRUIK = { residential: '#918b7b', suburb: '#918b7b', neighbourhood: '#918b7b', quarter: '#918b7b', commercial: '#9a8f82', retail: '#9a8f82', industrial: '#87837d', railway: '#87837d', cemetery: '#6c8458', stadium: '#7f9b62', pitch: '#7f9b62', military: '#87837d' };
  // [soort, kleur, dikte op z14, vanaf z]
  const WEGEN = [['path', '#b9b197', 1, 14], ['track', '#b9b197', 1.2, 13], ['service', '#cfc9b8', 1.6, 14], ['minor', '#dcd6c6', 3.4, 12], ['rail', '#4f4b48', 1.4, 10], ['tertiary', '#e8e1cd', 4.4, 10],
    ['secondary', '#efe3bd', 5, 9], ['primary', '#f3dca2', 5.6, 7], ['trunk', '#f2cb82', 6.2, 6], ['motorway', '#f0b765', 7, 5]];
  /** Hoe dekkend het land over de foto heen gaat: van ver zie je de foto er nog doorheen, dichtbij is die toch vaag. */
  const dekking = z => Math.max(0.2, Math.min(1, (z - 4) * 0.2));
  function pad(vormen, k) {
    const p = new Path2D();
    for (const v of vormen) for (const g of v.g) { p.moveTo(g[0] * k, g[1] * k); for (let i = 2; i < g.length; i += 2) p.lineTo(g[i] * k, g[i + 1] * k); }
    return p;
  }
  const uitLaag = (t, naam, kies) => (t[naam] ? t[naam].vormen.filter(kies) : []);
  function vlakken(x, t, naam, kleuren) {
    if (!t[naam]) return;
    const k = MAAT / t[naam].maat;
    for (const [soort, kleur] of Object.entries(kleuren)) {
      const vs = uitLaag(t, naam, v => v.soort === 3 && v.p.class === soort);
      if (vs.length) { x.fillStyle = kleur; x.fill(pad(vs, k), 'evenodd'); }
    }
  }
  function water(x, t, z) {
    const vs = uitLaag(t, 'water', v => v.soort === 3 && v.p.brunnel !== 'tunnel');
    x.globalAlpha = 1;
    // elk water apart: twee stukken die elkaar raken mogen elkaar niet opheffen
    x.fillStyle = ZEE; for (const v of vs) x.fill(pad([v], MAAT / t.water.maat), 'evenodd');
    if (t.waterway) {
      x.strokeStyle = '#2f629c'; x.lineWidth = z > 12 ? 3 : 1.8;
      x.stroke(pad(uitLaag(t, 'waterway', v => v.p.brunnel !== 'tunnel' && (z > 11 || v.p.class === 'river' || v.p.class === 'canal')), MAAT / t.waterway.maat));
    }
  }
  function wegen(x, t, z) {
    if (!t.transportation) return;
    const k = MAAT / t.transportation.maat, dun = Math.max(0.3, Math.min(1, (z - 3) / 11));
    const lijst = WEGEN.filter(w => z >= w[3]).map(([soort, kleur, dik]) => ({ kleur, dik: dik * dun, soort, p: pad(uitLaag(t, 'transportation', v => v.soort === 2 && v.p.class === soort && v.p.brunnel !== 'tunnel'), k) }));
    if (z >= 11) for (const w of lijst) if (w.dik > 2) { x.strokeStyle = '#5d574c'; x.lineWidth = w.dik + 2; x.stroke(w.p); }
    for (const w of lijst) { x.strokeStyle = w.kleur; x.lineWidth = w.dik; x.stroke(w.p); }
  }
  function schilder(t, z) {
    const c = document.createElement('canvas'); c.width = c.height = MAAT;
    const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
    x.globalAlpha = dekking(z); x.fillStyle = LAND; x.fillRect(0, 0, MAAT, MAAT);
    x.globalAlpha = Math.min(1, dekking(z) + 0.15);
    vlakken(x, t, 'landcover', GROND); vlakken(x, t, 'landuse', GEBRUIK);
    water(x, t, z);
    if (z >= 11 && t.aeroway) { x.strokeStyle = '#b5b2ad'; x.lineWidth = z - 8; x.stroke(pad(uitLaag(t, 'aeroway', v => v.soort === 2), MAAT / t.aeroway.maat)); }
    if (z >= 13 && t.building) { const p = pad(t.building.vormen, MAAT / t.building.maat); x.fillStyle = '#b3a892'; x.fill(p); x.strokeStyle = '#786f5f'; x.lineWidth = 0.8; x.stroke(p); }
    wegen(x, t, z);
    return c;
  }

  // ---------------------------------------------------------------- waar ligt een tegel?
  const lonVan = (x, z) => x / 2 ** z * 360 - 180;
  const latVan = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) / RAD;
  const xVan = (lon, z) => (lon + 180) / 360 * 2 ** z;
  const yVan = (lat, z) => (1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2 * 2 ** z;
  /** Van lengte/breedte naar het scherm, en terug (null = naast de bol). */
  function naarScherm(st, R, cx, cy, lon, lat) {
    const l = (lon - st.lon) * RAD, f = lat * RAD, f0 = st.lat * RAD, c = Math.cos(f) * Math.cos(l);
    return [cx + R * Math.cos(f) * Math.sin(l), cy - R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * c), Math.sin(f0) * Math.sin(f) + Math.cos(f0) * c];
  }
  function vanScherm(st, R, cx, cy, sx, sy) {
    const x = (sx - cx) / R, y = (cy - sy) / R, r2 = x * x + y * y; if (r2 >= 1) return null;
    const d = Math.sqrt(1 - r2), f0 = st.lat * RAD, s = Math.sin(f0), c = Math.cos(f0);
    const lon = st.lon + Math.atan2(x, d * c - y * s) / RAD;
    return [((lon + 540) % 360 + 360) % 360 - 180, Math.asin(Math.max(-1, Math.min(1, d * s + y * c))) / RAD];
  }
  /** De z (fijnheid) waarbij een tegel ongeveer 512 punten breed op het scherm staat. */
  const fijnheid = (R, lat) => Math.min(DIEPST, Math.round(Math.log2(Math.max(1, 2 * Math.PI * R * Math.max(0.1, Math.cos(lat * RAD)) / 512))));
  /** Alle tegels die in beeld zijn, die in het midden eerst. `heel` = het hele scherm valt erop. */
  function inBeeld(st, R, cx, cy) {
    const z = fijnheid(R, st.lat), uit = new Map(); let heel = true;
    const nx = Math.ceil(st.w / 90), ny = Math.ceil(st.h / 90), max = 2 ** z;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const sx = st.w * i / nx, sy = st.h * j / ny, ll = vanScherm(st, R, cx, cy, sx, sy);
      if (!ll || Math.abs(ll[1]) > 85.05) { heel = false; continue; }
      const x = Math.min(max - 1, Math.floor(xVan(ll[0], z))), y = Math.max(0, Math.min(max - 1, Math.floor(yVan(ll[1], z)))), k = z + '/' + x + '/' + y, d = Math.hypot(sx - st.w / 2, sy - st.h / 2);
      const t = uit.get(k); if (!t) uit.set(k, { k, z, x, y, d }); else t.d = Math.min(t.d, d);
    }
    return { z, heel, tegels: [...uit.values()].sort((a, b) => a.d - b.d) };
  }
  /** Het raster van één tegel op het scherm (de bol is rond), als driehoeken: [x, y, u, v, …]. `van` = de tegel die we ervoor gebruiken. */
  function raster(t, van, st, R, cx, cy) {
    const n = Math.max(1, Math.min(12, Math.ceil(2 * Math.PI / 2 ** t.z / 0.025))), h = 2 ** (t.z - van.z), pt = [], uit = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const s = naarScherm(st, R, cx, cy, lonVan(t.x + i / n, t.z), latVan(t.y + j / n, t.z));
      pt.push([s[0] / st.w * 2 - 1, 1 - s[1] / st.h * 2, (t.x + i / n) / h - van.x, (t.y + j / n) / h - van.y]);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; for (const q of [a, b, a + 1, a + 1, b, b + 1]) uit.push(...pt[q]); }
    return uit;
  }

  // ---------------------------------------------------------------- namen (alleen na je prik)
  const RANG = { country: 0, city: 1, town: 2, island: 2, village: 4, suburb: 5, hamlet: 6, quarter: 6, neighbourhood: 7, islet: 7 };
  function namenVan(t, tegel) {
    const uit = [], naam = p => p['name:nl'] || p['name:latin'] || p.name_int || p.name;
    const plek = (g, i, maat) => ({ lon: lonVan(tegel.x + g[i] / maat, tegel.z), lat: latVan(tegel.y + g[i + 1] / maat, tegel.z) });
    const binnen = (g, i, maat) => g[i] >= 0 && g[i + 1] >= 0 && g[i] < maat && g[i + 1] < maat;
    for (const v of uitLaag(t, 'place', q => q.soort === 1 && q.p.class in RANG)) if (naam(v.p) && binnen(v.g[0], 0, t.place.maat)) uit.push(Object.assign(plek(v.g[0], 0, t.place.maat), { n: naam(v.p), r: RANG[v.p.class] + (v.p.rank || 20) / 100, s: 'plaats' }));
    for (const v of uitLaag(t, 'water_name', q => q.soort === 1)) if (naam(v.p) && binnen(v.g[0], 0, t.water_name.maat)) uit.push(Object.assign(plek(v.g[0], 0, t.water_name.maat), { n: naam(v.p), r: 3, s: 'water' }));
    if (tegel.z >= DIEPST) for (const v of uitLaag(t, 'transportation_name', q => q.soort === 2)) {
      const g = v.g[0], i = (g.length >> 2) * 2, j = Math.max(0, i - 2);
      if (!naam(v.p) || g.length < 4 || !binnen(g, i, t.transportation_name.maat)) continue;
      let h = Math.atan2(g[i + 1] - g[j + 1], g[i] - g[j]); if (h > Math.PI / 2) h -= Math.PI; if (h < -Math.PI / 2) h += Math.PI;
      uit.push(Object.assign(plek(g, i, t.transportation_name.maat), { n: naam(v.p), r: 9, s: 'straat', h }));
    }
    return uit;
  }
  /** Zet de namen neer, belangrijkste eerst; wat over een andere naam heen zou vallen slaan we over. */
  function tekenNamen(ctx, st, R, cx, cy, bronnen) {
    const alles = []; for (const b of bronnen) for (const n of b.namen) alles.push(n);
    alles.sort((a, b) => a.r - b.r || (a.n < b.n ? -1 : 1));
    const bezet = [], gezien = new Set();
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const n of alles) {
      if (gezien.has(n.n + n.s)) continue;
      const [x, y, voor] = naarScherm(st, R, cx, cy, n.lon, n.lat);
      if (voor <= 0 || x < -40 || y < -20 || x > st.w + 40 || y > st.h + 20) continue;
      const px = n.s === 'straat' ? 11 : n.r < 2 ? 15 : n.r < 4 ? 13 : 12;
      ctx.font = `${n.s === 'water' ? 'italic 600' : n.r < 2 ? '800' : '600'} ${px}px Figtree, system-ui, sans-serif`;
      const b = ctx.measureText(n.n).width / 2 + 4, h = n.h || 0, bx = Math.abs(Math.cos(h)) * b + 6, by = Math.abs(Math.sin(h)) * b + px * 0.7;
      if (bezet.some(o => Math.abs(o[0] - x) < o[2] + bx && Math.abs(o[1] - y) < o[3] + by)) continue;
      bezet.push([x, y, bx, by]); gezien.add(n.n + n.s);
      ctx.save(); ctx.translate(x, y); ctx.rotate(h);
      ctx.strokeStyle = n.s === 'water' ? '#0a2542cc' : '#10160ecc'; ctx.lineWidth = 3; ctx.strokeText(n.n, 0, 0);
      ctx.fillStyle = n.s === 'water' ? '#bcd9ff' : '#ffffff'; ctx.fillText(n.n, 0, 0); ctx.restore();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- ophalen en bewaren
  const kast = new Map(), bezig = new Set(), mis = new Map(), stapel = [];   // stapel: opgehaald, nog te tekenen
  let adres = null, zoekt = false, zoekMis = 0, beurt = -1, wens = [], schildert = false, klok = 0, zichtbaar = false, getekend = [];
  const stil = e => { if (window.W2 && W2.stil) W2.stil(e, 'kaart ophalen'); };
  /** Het adres van de tegels verandert elke week met de nieuwste kaart: eerst opvragen. */
  function zoekAdres(teken) {
    if (adres || zoekt || Date.now() - zoekMis < 15000 || navigator.onLine === false) return;
    zoekt = true;
    fetch(BRON).then(r => { if (!r.ok) throw new Error('kaart ' + r.status); return r.json(); })
      .then(j => { const a = j && j.tiles && j.tiles[0]; if (!/^https:\/\/tiles\.openfreemap\.org\//.test(a || '')) throw new Error('kaart zonder adres'); adres = a; teken(); })
      .catch(e => { zoekMis = Date.now(); stil(e); }).finally(() => { zoekt = false; });
  }
  function haal(teken) {
    for (const t of wens) {
      if (bezig.size >= 6) return;
      if (kast.has(t.k) || bezig.has(t.k) || Date.now() - (mis.get(t.k) || -1e9) < 15000) continue;
      bezig.add(t.k);
      fetch(adres.replace('{z}', t.z).replace('{x}', t.x).replace('{y}', t.y))
        .then(r => { if (!r.ok || r.status === 204) throw new Error('tegel ' + r.status); return r.arrayBuffer(); })
        .then(b => { stapel.push({ t, b, teken }); schilderVerder(); })
        .catch(e => { bezig.delete(t.k); mis.set(t.k, Date.now()); stil(e); clearTimeout(klok); klok = setTimeout(teken, 15500); });
    }
  }
  /** Eén tegel per beeldje tekenen, dan blijft draaien vloeiend. */
  function schilderVerder() {
    if (schildert || !stapel.length) return;
    schildert = true;
    requestAnimationFrame(() => {
      schildert = false;
      const { t, b, teken } = stapel.shift(); bezig.delete(t.k);
      try {
        const inhoud = pakUit(b), tex = AardeGL.tegel(schilder(inhoud, t.z));
        if (tex) { kast.set(t.k, { z: t.z, x: t.x, y: t.y, tex, namen: namenVan(inhoud, t) }); ruim(); }
      } catch (e) { mis.set(t.k, Date.now()); stil(e); }
      teken(); schilderVerder();
    });
  }
  /** Het geheugen van de telefoon sparen: wat het langst niet gebruikt is gaat weg. */
  function ruim() {
    const nodig = new Set(wens.map(t => t.k));
    for (const [k, v] of kast) { if (kast.size <= BEWAAR) return; if (!nodig.has(k)) { AardeGL.tegelWeg(v.tex); kast.delete(k); } }
  }
  /** De tegel zelf, of zolang die er niet is het stukje uit een grovere die we al hebben. */
  function beste(t) {
    for (let z = t.z, x = t.x, y = t.y; z >= 0; z--, x >>= 1, y >>= 1) {
      const k = z + '/' + x + '/' + y, v = kast.get(k);
      if (v) { kast.delete(k); kast.set(k, v); return v; }      // achteraan zetten: net gebruikt
    }
    return null;
  }

  const kan = () => !!adres && AardeGL.klaar;
  /** Tekent wat er is; geeft terug of het hele scherm gevuld is (dan is de grove kust eronder niet meer nodig). */
  function teken(st, R, cx, cy, opnieuw) {
    zichtbaar = false; getekend = [];
    if (!AardeGL.klaar) return false;
    if (beurt !== AardeGL.beurt) { kast.clear(); beurt = AardeGL.beurt; }      // de chip is even weg geweest: opnieuw beginnen
    if (st.zoom >= 5) zoekAdres(opnieuw);
    if (!adres || fijnheid(R, st.lat) < VANAF) { wens = []; return false; }
    const { heel, tegels } = inBeeld(st, R, cx, cy);
    wens = tegels; haal(opnieuw);
    const klaar = tegels.map(t => ({ t, van: beste(t) })).filter(q => q.van);
    if (!klaar.length) return false;
    zichtbaar = true;
    AardeGL.tekenTegels(klaar.map(q => ({ tex: q.van.tex, punten: raster(q.t, q.van, st, R, cx, cy) })));
    const vol = heel && klaar.length === tegels.length;
    getekend = [...new Set(klaar.map(q => q.van))];
    return vol;
  }
  /** De namen bij wat er net getekend is (de pagina roept dit alleen aan na de prik). */
  function namen(ctx, st, R, cx, cy) { if (getekend.length) tekenNamen(ctx, st, R, cx, cy, getekend); }
  return { pakUit, schilder, namenVan, naarScherm, vanScherm, fijnheid, inBeeld, raster, lonVan, latVan, xVan, yVan, teken, namen, kan, maxZoom: () => (kan() ? ZOOM : ZOOM_ZONDER), get zichtbaar() { return zichtbaar; }, get aantal() { return kast.size; } };
})();
if (typeof module !== 'undefined') module.exports = WPOsm;
