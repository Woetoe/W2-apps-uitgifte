// wereldprik: wat er op de kaart staat: rivieren, scherpe kust en begroeiing (bomen, duinen, bergen). Wordt vóór pagina-bol.js geladen.
// De gegevens komen uit rivieren.js, begroeiing.js en oevers.js, gemaakt met tools/wereldprik/maak-kaart.py.
/* exported WPKaart -- gebruikt door de andere scripts van deze pagina (en door de tests) */
'use strict';
const WPKaart = (() => {
  const RAD = Math.PI / 180, MEER = '#3486be';
  const SOORT = { WATER: 0, REGENWOUD: 1, LOOFBOS: 2, NAALDBOS: 3, SAVANNE: 4, GRAS: 5, WOESTIJN: 6, TOENDRA: 7, IJS: 8, BERG: 9 };

  // ---------------------------------------------------------------- gegevens uitpakken
  // Begroeiing: letter = soort, daarna hoe vaak achter elkaar (basis 36; niets = één keer).
  function pakGroei(bron) {
    const uit = new Uint8Array(bron.w * bron.h); let n = 0;
    for (const m of bron.d.matchAll(/([A-J])([0-9a-z]*)/g)) { const keer = m[2] ? parseInt(m[2], 36) : 1; uit.fill(m[1].charCodeAt(0) - 65, n, n + keer); n += keer; }
    return { w: bron.w, h: bron.h, px: uit };
  }
  function soortBij(groei, lon, lat) {
    const x = Math.floor(((lon + 540) % 360) / 360 * groei.w) % groei.w, y = Math.min(groei.h - 1, Math.max(0, Math.floor((90 - lat) / 180 * groei.h)));
    return groei.px[y * groei.w + x];
  }
  // Een lijn (rivier, kust, oever): elk punt als richting vanuit het midden van de aarde (snel te draaien),
  // met het midden en de straal van de hele lijn, zodat we kunnen overslaan wat niet in beeld is.
  function pakLijn(r, van) {
    const n = (r.length - van) / 2, p = new Float32Array(n * 3), ll = new Int32Array(n * 2); let lon = 0, lat = 0, mx = 0, my = 0, mz = 0;
    for (let i = 0; i < n; i++) {
      ll[i * 2] = lon += r[van + i * 2]; ll[i * 2 + 1] = lat += r[van + 1 + i * 2];
      const l = lon / 200 * RAD, f = lat / 200 * RAD, c = Math.cos(f);
      mx += p[i * 3] = c * Math.cos(l); my += p[i * 3 + 1] = c * Math.sin(l); mz += p[i * 3 + 2] = Math.sin(f);
    }
    const len = Math.hypot(mx, my, mz) || 1, m = [mx / len, my / len, mz / len]; let verst = 1;
    for (let i = 0; i < n; i++) verst = Math.min(verst, p[i * 3] * m[0] + p[i * 3 + 1] * m[1] + p[i * 3 + 2] * m[2]);
    return { p, ll, m, straal: Math.acos(Math.max(-1, Math.min(1, verst))) };
  }
  const pakRivieren = lijst => lijst.map(r => Object.assign(pakLijn(r, 1), { rang: r[0], ll: null }));
  function pakOevers(bron) {
    const ring = r => {
      const o = pakLijn(r, 0); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < o.ll.length; i += 2) { x0 = Math.min(x0, o.ll[i]); x1 = Math.max(x1, o.ll[i]); y0 = Math.min(y0, o.ll[i + 1]); y1 = Math.max(y1, o.ll[i + 1]); }
      return Object.assign(o, { vak: [x0, y0, x1, y1] });
    };
    return { land: bron.land.map(ring), meren: bron.meren.map(ring) };
  }
  // Ligt dit punt binnen de ringen? (even-oneven, dus een gat in het land telt als water)
  function binnen(ringen, lon, lat) {
    const x = lon * 200, y = lat * 200; let in_ = false;
    for (const { ll, vak } of ringen) {
      if (x < vak[0] || x > vak[2] || y < vak[1] || y > vak[3]) continue;
      for (let i = 0, j = ll.length - 2; i < ll.length; j = i, i += 2) {
        const yi = ll[i + 1], yj = ll[j + 1];
        if ((yi > y) !== (yj > y) && x < (ll[j] - ll[i]) * (y - yi) / (yj - yi) + ll[i]) in_ = !in_;
      }
    }
    return in_;
  }
  const opLand = (oevers, lon, lat) => { const l = ((lon + 540) % 360) - 180; return binnen(oevers.land, l, lat) && !binnen(oevers.meren, l, lat); };

  // ---------------------------------------------------------------- het beeld: waar valt een punt?
  function blik(st, R, cx, cy) {
    const l = st.lon * RAD, f = st.lat * RAD, sl = Math.sin(l), cl = Math.cos(l), sf = Math.sin(f), cf = Math.cos(f);
    const verst = Math.hypot(Math.max(cx, st.w - cx), Math.max(cy, st.h - cy)) + 20;
    return { R, cx, cy, o: [-sl, cl], n: [-sf * cl, -sf * sl, cf], u: [cf * cl, cf * sl, sf], hoek: verst >= R ? Math.PI / 2 : Math.asin(verst / R) };
  }

  const inBeeld = (r, b) => r.m[0] * b.u[0] + r.m[1] * b.u[1] + r.m[2] * b.u[2] >= Math.cos(Math.min(Math.PI, b.hoek + r.straal));

  // ---------------------------------------------------------------- scherpe kust en meren (als je inzoomt)
  // Ringen als één pad. Punten achter de horizon gaan naar de rand van de bol: die ligt dan ver buiten beeld.
  function ringPad(pad, ringen, b, grof) {
    const { o, n, u, R, cx, cy } = b, dichtbij = Math.cos(Math.min(Math.PI, b.hoek + 0.06));
    for (const r of ringen) {
      if (!inBeeld(r, b)) continue;
      const { p } = r; let eerste = true, over = 0;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i], y = p[i + 1], z = p[i + 2], voor = x * u[0] + y * u[1] + z * u[2];
        if (voor < dichtbij ? over++ % 6 : grof && over++ % 2) continue;      // buiten beeld hoeft het niet precies
        let a = x * o[0] + y * o[1], c = x * n[0] + y * n[1] + z * n[2];
        if (voor < 0) { const h = Math.hypot(a, c) || 1; a /= h; c /= h; }
        if (eerste) { pad.moveTo(cx + R * a, cy - R * c); eerste = false; } else pad.lineTo(cx + R * a, cy - R * c);
      }
      pad.closePath();
    }
  }
  function tekenOevers(ctx, oevers, st, beweegt, b) {
    const zee = new Path2D(), meer = new Path2D();
    zee.rect(-50, -50, st.w + 100, st.h + 100); ringPad(zee, oevers.land, b, beweegt); ringPad(meer, oevers.meren, b, beweegt);
    ctx.save(); ctx.globalAlpha = 0.55 + 0.4 * Math.min(1, (st.zoom - 5) / 4);
    ctx.fillStyle = '#3a8ac0'; ctx.fill(zee, 'evenodd'); ctx.fillStyle = MEER; ctx.fill(meer, 'evenodd');
    // kleine eilanden zijn op de foto maar een vlekje: die krijgen een eigen kleur
    const klein = st.zoom >= 9 ? oevers.land.filter(r => r.straal < 0.006 && inBeeld(r, b)) : [];
    if (klein.length) { const e = new Path2D(); ringPad(e, klein, b, false); ctx.globalAlpha = 0.7 * Math.min(1, (st.zoom - 9) / 9); ctx.fillStyle = '#a3b566'; ctx.fill(e); }
    if (!beweegt) { ctx.globalAlpha = 1; ctx.strokeStyle = '#0d3a5a77'; ctx.lineWidth = 1; ctx.stroke(zee); ctx.stroke(meer); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- rivieren
  // Tot welke rang (0 = Amazone, 11 = beek) je rivieren ziet: van ver alleen de grote, dichtbij steeds meer.
  const rangBij = (zoom, beweegt) => Math.min(11, Math.floor(2.6 + 1.6 * Math.log2(Math.max(1, zoom)))) - (beweegt && zoom > 3 ? 2 : 0);
  function lijn(ctx, r, b) {
    const { p } = r, { o, n, u, R, cx, cy } = b; let pen = false;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      if (x * u[0] + y * u[1] + z * u[2] <= 0.02) { pen = false; continue; }
      const sx = cx + R * (x * o[0] + y * o[1]), sy = cy - R * (x * n[0] + y * n[1] + z * n[2]);
      if (pen) ctx.lineTo(sx, sy); else { ctx.moveTo(sx, sy); pen = true; }
    }
  }
  function tekenRivieren(ctx, rivieren, st, beweegt, b) {
    const max = rangBij(st.zoom, beweegt), groepen = new Map();
    for (const r of rivieren) {
      if (r.rang > max) break;                              // de lijst staat op volgorde van groot naar klein
      if (!inBeeld(r, b)) continue;
      if (!groepen.has(r.rang)) groepen.set(r.rang, []);
      groepen.get(r.rang).push(r);
    }
    // een rang met ,5 is het stuk door een meer: dat krijgt de kleur van het meer
    const lagen = [...groepen].reverse().map(([rang, rs]) => ({ rs, meer: rang % 1 > 0, dik: Math.min(4, 0.9 + (max - Math.floor(rang)) * 0.36 + Math.min(0.8, st.zoom / 40)) }));
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    // eerst een donkere rand (dan zie je hem ook op licht zand en donker bos), dan het water
    for (const rand of beweegt ? [false] : [true, false]) for (const l of lagen) {
      if (rand && l.meer) continue;
      ctx.strokeStyle = rand ? '#0f4a7a99' : l.meer ? MEER : '#5cbcf2'; ctx.lineWidth = l.dik + (rand ? 1.3 : 0);
      ctx.beginPath(); for (const r of l.rs) lijn(ctx, r, b); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- begroeiing: kleine tekeningetjes
  // Elke tekening staat in een vakje van 20 × 20, met de voet op (10, 18).
  const vorm = (c, kleur, f) => { c.fillStyle = kleur; c.beginPath(); f(); c.fill(); };
  const streep = (c, kleur, dik, f) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); };
  const bol = (c, kleur, x, y, r) => vorm(c, kleur, () => c.arc(x, y, r, 0, 7));
  const voet = (c, br) => vorm(c, '#0a1a1040', () => c.ellipse(10.8, 18, br, br * 0.32, 0, 0, 7));
  const drie = (c, kleur, x, top, half, onder) => vorm(c, kleur, () => { c.moveTo(x, top); c.lineTo(x + half, onder); c.lineTo(x - half, onder); });
  function loof(c, donker, midden, licht) {
    voet(c, 5); streep(c, '#5b3d22', 1.8, () => { c.moveTo(10, 18); c.lineTo(10, 12); });
    bol(c, donker, 10, 8.6, 6); bol(c, midden, 9.4, 7.8, 5); bol(c, licht, 8, 6.2, 2.4);
  }
  function palm(c) {
    voet(c, 4); streep(c, '#7a5a34', 1.7, () => { c.moveTo(10, 18); c.quadraticCurveTo(9, 12, 11, 7); });
    for (const [x, y] of [[3, 8.5], [5, 3.5], [11.5, 1.5], [17, 4.5], [18.5, 9.5]]) streep(c, '#1f8a3c', 2, () => { c.moveTo(11, 7); c.quadraticCurveTo((11 + x) / 2, Math.min(y, 7) - 1.6, x, y); });
  }
  function den(c) {
    voet(c, 4.4); streep(c, '#4c3420', 1.8, () => { c.moveTo(10, 18); c.lineTo(10, 14); });
    drie(c, '#1b5140', 10, 6, 5.6, 16); drie(c, '#246650', 10, 3.4, 4.5, 11.5); drie(c, '#33806a', 10, 1, 3.1, 7);
  }
  function acacia(c) {
    voet(c, 5); streep(c, '#6b4a26', 1.5, () => { c.moveTo(10, 18); c.lineTo(10, 11); c.moveTo(10, 13); c.lineTo(6, 8.5); c.moveTo(10, 13); c.lineTo(14, 8.5); });
    vorm(c, '#5d7a2a', () => c.ellipse(10, 8, 8, 2.9, 0, 0, 7)); vorm(c, '#7f9c3c', () => c.ellipse(9.4, 7.2, 6.4, 1.7, 0, 0, 7));
  }
  function pol(c, kleur) { for (const [x, y] of [[5.5, 13], [8, 11], [10.4, 10.2], [12.8, 11.4], [15, 13.4]]) streep(c, kleur, 1.3, () => { c.moveTo(10.2, 18); c.quadraticCurveTo(10.2, 14.5, x, y); }); }
  function duin(c) {
    vorm(c, '#f3dba6', () => { c.moveTo(0.5, 17); c.quadraticCurveTo(6, 15.5, 10, 10.5); c.quadraticCurveTo(13, 15, 19.5, 17); c.closePath(); });
    vorm(c, '#d3a566', () => { c.moveTo(10, 10.5); c.quadraticCurveTo(13, 15, 19.5, 17); c.lineTo(9, 17); c.quadraticCurveTo(12, 14, 10, 10.5); });
    streep(c, '#c08f50', 0.8, () => { c.moveTo(1, 17); c.lineTo(19, 17); });
  }
  function cactus(c) {
    voet(c, 3.4); streep(c, '#3f7d46', 3, () => { c.moveTo(10, 17); c.lineTo(10, 4.5); });
    streep(c, '#3f7d46', 2.2, () => { c.moveTo(10, 12); c.lineTo(5.5, 12); c.lineTo(5.5, 8); c.moveTo(10, 10.5); c.lineTo(14.5, 10.5); c.lineTo(14.5, 6.5); });
  }
  function berg(c) {
    vorm(c, '#0a1a1033', () => c.ellipse(10.5, 17.6, 9.4, 1.6, 0, 0, 7));
    drie(c, '#a58a68', 9.5, 2, 8.5, 17.5);
    vorm(c, '#6e5a45', () => { c.moveTo(9.5, 2); c.lineTo(18, 17.5); c.lineTo(10.5, 17.5); c.lineTo(11.4, 10); });
    vorm(c, '#ffffff', () => { c.moveTo(9.5, 2); c.lineTo(12.7, 7.8); c.lineTo(10.8, 6.9); c.lineTo(9.4, 8.8); c.lineTo(8, 7); c.lineTo(6.4, 7.8); });
  }
  function ijsrand(c) {
    vorm(c, '#a9cfe6', () => { c.moveTo(3, 17); c.lineTo(7, 9); c.lineTo(10, 13); c.lineTo(13, 7); c.lineTo(18, 17); });
    vorm(c, '#ffffff', () => { c.moveTo(3, 17); c.lineTo(7, 9); c.lineTo(8, 17); c.moveTo(9, 17); c.lineTo(13, 7); c.lineTo(13.6, 17); });
  }
  function steen(c) { voet(c, 5); vorm(c, '#8d8f86', () => { c.moveTo(5, 18); c.lineTo(6.5, 13); c.lineTo(10.5, 11.6); c.lineTo(14.6, 14.4); c.lineTo(15.4, 18); }); vorm(c, '#b6b8ae', () => { c.moveTo(6.5, 13); c.lineTo(10.5, 11.6); c.lineTo(11.6, 14.6); c.lineTo(7.6, 15.6); }); }
  const regenboom = c => loof(c, '#0f4a22', '#1c6a30', '#3d9448'), loofboom = c => loof(c, '#33682c', '#4f8c3a', '#8abf5c');
  const struik = c => { voet(c, 4.4); bol(c, '#4c7f34', 8, 15, 3.2); bol(c, '#69a044', 11.6, 14.4, 3.6); };
  // per soort: welke tekeningen, hoeveel van de plekjes er een krijgen, en hoe groot
  const PLANTEN = {
    [SOORT.REGENWOUD]: { hoe: [regenboom, regenboom, palm], vol: 1, maat: 1.1 },
    [SOORT.LOOFBOS]: { hoe: [loofboom, loofboom, struik], vol: 0.85, maat: 1 },
    [SOORT.NAALDBOS]: { hoe: [den], vol: 1, maat: 1.05 },
    [SOORT.SAVANNE]: { hoe: [acacia, c => pol(c, '#8a7a2c')], vol: 0.6, maat: 1.05 },
    [SOORT.GRAS]: { hoe: [c => pol(c, '#4f7d2c'), c => pol(c, '#5f8a34'), struik], vol: 0.5, maat: 0.8 },
    [SOORT.WOESTIJN]: { hoe: [duin], vol: 0.4, maat: 1.05 },
    [SOORT.TOENDRA]: { hoe: [c => pol(c, '#7b7a4a'), steen], vol: 0.35, maat: 0.75 },
    [SOORT.IJS]: { hoe: [ijsrand], vol: 0.25, maat: 1 },
    [SOORT.BERG]: { hoe: [berg], vol: 0.7, maat: 1.25 }
  };
  let prenten = null;
  function maakPrent(hoe) {
    const c = document.createElement('canvas'); c.width = c.height = 80;
    const x = c.getContext('2d'); x.scale(4, 4); hoe(x); return c;
  }
  function maakPrenten() {
    prenten = {}; for (const k of Object.keys(PLANTEN)) prenten[k] = PLANTEN[k].hoe.map(maakPrent);
    prenten.cactus = maakPrent(cactus);
  }
  // vast "toeval" per plekje, zodat elke boom altijd op dezelfde plek staat
  function toeval(a, b) { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return (h ^ h >>> 15) >>> 0; }
  // De wereld in vakjes: elk vakje heeft één plekje, op een willekeurige plaats. Zoom je in, dan valt een vakje in vier kleinere:
  // het plekje dat er al was hoort bij één daarvan en blijft dus staan, de andere drie krijgen er een nieuw plekje bij.
  const DIEPST = 16, RIJ = 15;                              // zo fijn gaat het door; hoogte van een rij op niveau 0 (graden)
  const nummer = (k, i, j) => toeval(i + k * 7919, j * 31 + k);
  const breedteFactor = j0 => (j0 >= 10 ? (j0 === 10 ? 2 : 4) : j0 <= 1 ? (j0 === 1 ? 2 : 4) : 1);      // bij de polen bredere vakjes
  function plaats(k, i, j) {
    for (; k < DIEPST; k++) { const q = nummer(k, i, j) & 3; i = i * 2 + (q & 1); j = j * 2 + (q >> 1); }
    return { i, j };
  }
  // Alle plekjes die nu in beeld zijn, van noord naar zuid. `zicht` groeit van klein naar 1 voor plekjes die er net bij komen.
  function plekjes(groei, st, b, tussen) {
    const fijn = Math.max(0.01, Math.min(DIEPST - 2, Math.log2(b.R * RIJ * RAD / tussen))), k = Math.ceil(fijn);
    const nieuw = Math.max(0, Math.min(1, (fijn - k + 1 - 0.2) / 0.7)), stap = RIJ / 2 ** k, diep = RIJ / 2 ** DIEPST, uit = [];
    const g = b.hoek / RAD, j1 = Math.min(12 * 2 ** k - 1, Math.floor((st.lat + g + 90) / stap)), j0 = Math.max(0, Math.floor((st.lat - g + 90) / stap));
    for (let j = j1; j >= j0; j--) {
      const wf = breedteFactor(j >> k), kolom = stap * wf, rond = Math.round(360 / kolom), mid = Math.abs((j + 0.5) * stap - 90);
      const half = Math.min(180, mid + stap / 2 + g >= 89 ? 180 : Math.asin(Math.min(1, Math.sin(Math.min(90, g) * RAD) / Math.cos((mid + stap / 2) * RAD))) / RAD + kolom);
      const i0 = Math.floor((st.lon + 180 - half) / kolom), i1 = Math.min(i0 + rond - 1, Math.floor((st.lon + 180 + half) / kolom));
      for (let ii = i0; ii <= i1; ii++) {
        const i = ((ii % rond) + rond) % rond;
        const oud = k === 0 || (nummer(k - 1, i >> 1, j >> 1) & 3) === ((i & 1) | (j & 1) << 1); if (!oud && nieuw <= 0) continue;
        const d = plaats(k, i, j), lon = (d.i + 0.5) * diep * wf - 180, lat = (d.j + 0.5) * diep - 90;
        const h = toeval(d.i, d.j), soort = soortBij(groei, lon, lat), pl = PLANTEN[soort];
        if (!pl || (h >>> 14 & 1023) / 1023 > pl.vol * Math.min(1, Math.cos(lat * RAD) * wf)) continue;
        uit.push({ lon, lat, soort, h, zicht: oud ? 1 : 0.45 + 0.55 * nieuw });
      }
    }
    return uit;
  }
  // Staat dit boompje echt op land? Alleen narekenen vlak bij water, en het antwoord onthouden (elk boompje staat vast).
  const onthouden = new Map();
  function droog(groei, oevers, p) {
    let ja = onthouden.get(p.h); if (ja !== undefined) return ja;
    const d = 0.15; ja = true;
    if ([[-d, 0], [d, 0], [0, -d], [0, d]].some(([x, y]) => !soortBij(groei, p.lon + x, p.lat + y))) ja = opLand(oevers, p.lon, p.lat);
    onthouden.set(p.h, ja); return ja;
  }
  function tekenGroei(ctx, groei, oevers, st, b) {
    const sterk = Math.min(1, (st.zoom - 1.35) / 0.9); if (sterk <= 0) return;
    if (!prenten) maakPrenten();
    const maat = Math.max(9, Math.min(19, 9 + 2.6 * Math.log2(st.zoom / 1.4)));
    ctx.save();
    for (const p of plekjes(groei, st, b, maat * 1.6)) {
      if (oevers && st.zoom >= 5 && !droog(groei, oevers, p)) continue;
      const l = p.lon * RAD, f = p.lat * RAD, c = Math.cos(f), x = c * Math.cos(l), y = c * Math.sin(l), z = Math.sin(f);
      const voor = x * b.u[0] + y * b.u[1] + z * b.u[2]; if (voor < 0.2) continue;
      const sx = b.cx + b.R * (x * b.o[0] + y * b.o[1]), sy = b.cy - b.R * (x * b.n[0] + y * b.n[1] + z * b.n[2]);
      if (sx < -maat || sy < -maat || sx > st.w + maat || sy > st.h + maat * 2) continue;
      const keus = prenten[p.soort], amerika = p.lon < -60;      // cactussen groeien alleen in Amerika
      const prent = p.soort === SOORT.WOESTIJN && amerika && (p.h >>> 24) % 2 ? prenten.cactus : keus[(p.h >>> 24) % keus.length];
      const m = maat * PLANTEN[p.soort].maat * (0.85 + (p.h & 15) / 50) * p.zicht;
      ctx.globalAlpha = sterk * Math.min(1, (voor - 0.2) * 5);
      ctx.drawImage(prent, sx - m / 2, sy - m * 0.9, m, m);
    }
    ctx.restore();
  }

  // Eén keer uitpakken; tekent niets zolang de gegevens er nog niet zijn.
  let groei = null, rivieren = null, oevers = null;
  function teken(ctx, st, beweegt, R, cx, cy) {
    if (!groei && window.WP_GROEI) { groei = pakGroei(window.WP_GROEI); window.WP_GROEI = null; }
    if (!rivieren && window.WP_RIVIEREN) { rivieren = pakRivieren(window.WP_RIVIEREN); window.WP_RIVIEREN = null; }
    if (!oevers && window.WP_OEVERS) { oevers = pakOevers(window.WP_OEVERS); window.WP_OEVERS = null; }
    const b = blik(st, R, cx, cy);
    if (oevers && st.zoom >= 5) tekenOevers(ctx, oevers, st, beweegt, b);
    if (groei) tekenGroei(ctx, groei, oevers, st, b);
    if (rivieren) tekenRivieren(ctx, rivieren, st, beweegt, b);
  }
  return { SOORT, pakGroei, soortBij, pakRivieren, pakOevers, opLand, rangBij, plekjes, blik, teken };
})();
if (typeof module !== 'undefined') module.exports = WPKaart;
