// wereldprik: de draaibare wereldbol (projectie, tekenen, slepen) (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global AARDE, AardeGL, G, WPKaart, WPOsm, LAND110 -- namen uit de andere scripts van deze pagina */
/* exported Bol -- gebruikt door de andere scripts van deze pagina */
'use strict';
// ------------------------------------------------------------------ de wereldbol
// De foto-laag van de bol, met een eigen tekenbuffer.
function bolFoto(ctx, st) {
  const buf = document.createElement('canvas'), bctx = buf.getContext('2d');
  let bimg = null, bpx = null;
  // hoeveel beeldpunten één punt van de kaart beslaat; is de kaart veel fijner dan het scherm, dan is de halve kaart rustiger
  const Rq0 = (R, q) => R * q * 2 * Math.PI / AARDE.w;
  // Tekent de foto op de bol: voor elke pixel terugrekenen naar lengte/breedte en de kleur uit de foto pakken.
  // Tijdens draaien op halve resolutie (vlot), in rust scherp en bij inzoomen vloeiend (bilineair).
  return function tekenAarde(R, cx, cy, q, mooi) {
    const bw = Math.max(1, Math.round(st.w * q)), bh = Math.max(1, Math.round(st.h * q));
    if (buf.width !== bw || buf.height !== bh || !bimg) { buf.width = bw; buf.height = bh; bimg = bctx.createImageData(bw, bh); bpx = new Uint32Array(bimg.data.buffer); }
    bpx.fill(0);
    const T = AARDE.half && Rq0(R, q) < 0.75 ? AARDE.half : AARDE, TW = T.w, TH = T.h, tp = T.px;
    const Rq = R * q, cxq = cx * q, cyq = cy * q;
    const l0 = st.lon * Math.PI / 180, f0 = st.lat * Math.PI / 180, sf = Math.sin(f0), cf = Math.cos(f0);
    const kU = TW / (2 * Math.PI), kV = TH / Math.PI;
    const glad = mooi;                           // in rust: vloeiend mengen
    const y0 = Math.max(0, Math.floor(cyq - Rq)), y1 = Math.min(bh - 1, Math.ceil(cyq + Rq));
    for (let py = y0; py <= y1; py++) {
      const yy = (cyq - (py + 0.5)) / Rq; if (yy <= -1 || yy >= 1) continue;
      const xm = Math.sqrt(1 - yy * yy), a = yy * cf, b = yy * sf, rij = py * bw;
      const x0 = Math.max(0, Math.floor(cxq - xm * Rq)), x1 = Math.min(bw - 1, Math.ceil(cxq + xm * Rq));
      for (let px = x0; px <= x1; px++) {
        const x = ((px + 0.5) - cxq) / Rq, zz = 1 - x * x - yy * yy; if (zz <= 0) continue;
        const z = Math.sqrt(zz);
        const lat = Math.asin(z * sf + a), lon = l0 + Math.atan2(x, z * cf - b);
        let u = (lon + Math.PI) * kU; u = u - Math.floor(u / TW) * TW;
        let v = (Math.PI / 2 - lat) * kV; if (v < 0) v = 0; else if (v > TH - 1) v = TH - 1;
        if (!glad) { bpx[rij + px] = tp[(v | 0) * TW + (u | 0)]; continue; }
        const u0 = u | 0, v0 = v | 0, fu = u - u0, fv = v - v0, u1 = u0 + 1 === TW ? 0 : u0 + 1, v1 = v0 + 1 >= TH ? v0 : v0 + 1;
        const c00 = tp[v0 * TW + u0], c10 = tp[v0 * TW + u1], c01 = tp[v1 * TW + u0], c11 = tp[v1 * TW + u1];
        const w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv;
        const r = (c00 & 255) * w00 + (c10 & 255) * w10 + (c01 & 255) * w01 + (c11 & 255) * w11;
        const g = (c00 >>> 8 & 255) * w00 + (c10 >>> 8 & 255) * w10 + (c01 >>> 8 & 255) * w01 + (c11 >>> 8 & 255) * w11;
        const bl = (c00 >>> 16 & 255) * w00 + (c10 >>> 16 & 255) * w10 + (c01 >>> 16 & 255) * w01 + (c11 >>> 16 & 255) * w11;
        bpx[rij + px] = 0xff000000 | (bl << 16) | (g << 8) | r;
      }
    }
    bctx.putImageData(bimg, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(buf, 0, 0, st.w, st.h); ctx.restore();
  };
}
// De bol zelf: gloed eromheen, dan de foto (of een eenvoudige kaart zolang de foto er nog niet is).
function bolKaart({ canvas, ctx, path, st, beweegt, tekenAarde, osm }, R, cx, cy) {
  const land = LAND110, meren = window.WP_MEREN110;
  const chip = AardeGL.teken(canvas, st, R, cx, cy);      // de bol zelf staat dan op het doek erachter
  // gloed om de bol
  if (R < Math.max(st.w, st.h)) {
    const gl = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.18);
    gl.addColorStop(0, '#3a74b855'); gl.addColorStop(1, '#3a74b800');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, 7); if (chip) ctx.arc(cx, cy, R, 0, 7, true); ctx.fill('evenodd');
  }
  if (chip) {
    // ingezoomd: de gedetailleerde kaart van OpenStreetMap; vult die het hele scherm, dan zijn de grove kust en rivieren niet meer nodig
    if (!osm(R, cx, cy)) WPKaart.teken(ctx, st, beweegt, R, cx, cy);
  }
  else if (AARDE) {
    // de aarde als kaart met reliëf: bos, woestijn, ijs en de diepte van de zee; geen grenzen
    tekenAarde(R, cx, cy, beweegt ? 0.5 : st.dpr, !beweegt);
    WPKaart.teken(ctx, st, beweegt, R, cx, cy);      // rivieren, bomen, bergen, en ingezoomd een scherpe kust
  } else {
    // foto nog niet geladen: eenvoudige kaart zonder grenzen
    const zee = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    zee.addColorStop(0, '#1d5a8f'); zee.addColorStop(1, '#0a2542');
    ctx.fillStyle = zee; ctx.beginPath(); path({ type: 'Sphere' }); ctx.fill();
    ctx.fillStyle = '#7d8f5a'; ctx.beginPath(); path(land); ctx.fill();
    if (meren) { ctx.fillStyle = '#1b5283'; ctx.beginPath(); path(meren); ctx.fill(); }
  }
}
function bolLanden({ ctx, path, lagen }) {
  if (lagen.vlak) { ctx.fillStyle = '#f2c14e88'; ctx.beginPath(); path(lagen.vlak); ctx.fill(); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2; ctx.stroke(); }
  for (const v of lagen.vlakken) { ctx.fillStyle = v.kleur; ctx.beginPath(); path(v.f); ctx.fill(); ctx.strokeStyle = v.rand; ctx.lineWidth = 2; ctx.stroke(); }
}
// Wat erop ligt: de landen na de gok, licht en rand, de lijn, de vlag en de speld.
function bolLagen(b, R, cx, cy) {
  const { ctx, path, lagen } = b;
  // na de gok: jouw land en het goede land (half doorzichtig, zodat de kaart zichtbaar blijft); van heel dichtbij niet meer
  const sterk = Math.max(0, Math.min(1, (160 - b.st.zoom) / 120));
  if (sterk) { ctx.save(); ctx.globalAlpha = sterk; bolLanden(b); ctx.restore(); }
  // licht en rand
  if (R < 6 * Math.max(b.st.w, b.st.h)) {
    const glans = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.2, cy - R * 0.2, R * 1.2);
    glans.addColorStop(0, '#ffffff14'); glans.addColorStop(0.5, '#ffffff00'); glans.addColorStop(1, '#00000033');
    ctx.fillStyle = glans; ctx.beginPath(); path({ type: 'Sphere' }); ctx.fill();
    ctx.strokeStyle = '#9cc4f055'; ctx.lineWidth = 1.2; ctx.beginPath(); path({ type: 'Sphere' }); ctx.stroke();
  }
  if (b.namen) WPOsm.namen(ctx, b.st, R, cx, cy);
  // lijn tussen gok en antwoord
  if (lagen.lijn && lagen.gok && lagen.doel) {
    const ip = G.geoInterpolate([lagen.gok.lon, lagen.gok.lat], [lagen.doel.lon, lagen.doel.lat]);
    const pts = []; for (let i = 0; i <= 64; i++) pts.push(ip(i / 64));
    ctx.setLineDash([7, 6]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.beginPath(); path({ type: 'LineString', coordinates: pts }); ctx.stroke(); ctx.setLineDash([]);
  }
  if (lagen.doel) bolVlag(b, lagen.doel);
  if (lagen.gok) bolSpeld(b, lagen.gok);
}
function bolSpeld({ ctx, proj, zichtbaar }, p) {
  if (!zichtbaar(p.lon, p.lat)) return;
  const [x, y] = proj([p.lon, p.lat]);
  ctx.fillStyle = '#00000055'; ctx.beginPath(); ctx.ellipse(x, y + 1, 6, 2.5, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 20); ctx.stroke();
  ctx.fillStyle = '#ff6b4a'; ctx.beginPath(); ctx.arc(x, y - 24, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a1e0e'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffd0c4'; ctx.beginPath(); ctx.arc(x - 2.5, y - 26.5, 2.6, 0, 7); ctx.fill();
}
function bolVlag({ ctx, proj, zichtbaar }, p) {
  if (!zichtbaar(p.lon, p.lat)) return;
  const [x, y] = proj([p.lon, p.lat]);
  ctx.fillStyle = '#f2c14e44'; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = '#3b2a05'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3b2a05'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
}
// Aanraken: één vinger draait, twee vingers zoomen, kort tikken prikt, twee keer snel tikken zoomt daar in, en de speld kun je
// verslepen; met het muiswiel zoomen.
function bolAanraken(canvas, h) {
  const { st, bw, proj, opts, zet, zichtbaar, draai, zoomNaar, stopAnim, naar, lagen } = h;
  const ptr = bw.vingers; let tik = null, knijp = null, laatste = null, speld = null, vorigeTik = null;
  /** De plek op aarde onder (x, y) op het scherm, of null naast de bol. */
  const plekBij = (x, y) => {
    const r = canvas.getBoundingClientRect(); zet();
    const ll = proj.invert([x - r.left, y - r.top]);
    return ll && isFinite(ll[0]) && isFinite(ll[1]) && zichtbaar(ll[0], ll[1]) ? { lon: ll[0], lat: ll[1] } : null;
  };
  /** Pakt deze vinger de speld vast? Dan onthouden hoe ver de punt van de vinger zit. */
  const pakSpeld = e => {
    if (!lagen.gok || !opts.speldLos || !opts.speldLos() || !zichtbaar(lagen.gok.lon, lagen.gok.lat)) return null;
    const r = canvas.getBoundingClientRect(); zet();
    const [x, y] = proj([lagen.gok.lon, lagen.gok.lat]), dx = x + r.left - e.clientX, dy = y + r.top - e.clientY;
    return Math.abs(dx) < 24 && dy > -14 && dy < 46 ? { dx, dy } : null;      // de bol van de speld staat 24 boven de punt
  };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    stopAnim();
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    speld = ptr.size === 1 ? pakSpeld(e) : null;
    if (ptr.size === 1) { tik = { x: e.clientX, y: e.clientY, t: performance.now(), weg: 0 }; laatste = { x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0 }; }
    else { tik = null; const [a, b] = [...ptr.values()]; knijp = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: st.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) {
      if (tik) tik.weg += Math.abs(dx) + Math.abs(dy);
      if (speld) {
        if (tik && tik.weg <= 6) return;
        tik = null; const ll = plekBij(e.clientX + speld.dx, e.clientY + speld.dy); if (ll) opts.tik(ll, true);
      } else if (!tik || tik.weg > 8) {
        draai(dx, dy);
        const t = performance.now(), dt = Math.max(1, t - laatste.t);
        laatste = { x: e.clientX, y: e.clientY, t, vx: 0.7 * dx / dt + 0.3 * laatste.vx, vy: 0.7 * dy / dt + 0.3 * laatste.vy };
      }
    } else if (ptr.size === 2 && knijp) {
      const [a, b] = [...ptr.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      draai(mx - knijp.mx, my - knijp.my); knijp.mx = mx; knijp.my = my;
      zoomNaar(knijp.z * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / knijp.d);
    }
  });
  const los = e => {
    if (!ptr.has(e.pointerId)) return;
    ptr.delete(e.pointerId);
    if (ptr.size === 1) { const [a] = [...ptr.values()]; laatste = { x: a.x, y: a.y, t: performance.now(), vx: 0, vy: 0 }; knijp = null; return; }
    if (ptr.size) return;
    knijp = null;
    if (speld && !tik) { speld = null; return; }
    if (e.type === 'pointerup' && tik && tik.weg <= 8 && performance.now() - tik.t < 600) {
      const ll = plekBij(e.clientX, e.clientY), nu = performance.now(), v = vorigeTik;
      vorigeTik = { x: e.clientX, y: e.clientY, t: nu };
      if (ll && v && nu - v.t < 320 && Math.hypot(e.clientX - v.x, e.clientY - v.y) < 28) { vorigeTik = null; naar(ll.lon, ll.lat, st.zoom * 2.4, 420); }
      else if (ll && opts.tik) opts.tik(ll);
    } else if (laatste && performance.now() - laatste.t < 80 && Math.hypot(laatste.vx, laatste.vy) > 0.2) {
      bw.traag = { vx: laatste.vx * 16, vy: laatste.vy * 16 };
      const stap = () => { const traag = bw.traag; if (!traag) return; draai(traag.vx, traag.vy); traag.vx *= 0.92; traag.vy *= 0.92; if (Math.hypot(traag.vx, traag.vy) > 0.3) requestAnimationFrame(stap); else bw.traag = null; };
      requestAnimationFrame(stap);
    }
    tik = null;
  };
  canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
  canvas.addEventListener('wheel', e => { e.preventDefault(); stopAnim(); zoomNaar(st.zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
}
// De maat van het doek volgen (scherp op elk scherm).
function bolMaat(canvas, st) {
  const r = canvas.getBoundingClientRect();
  st.dpr = Math.min(2, window.devicePixelRatio || 1);
  st.w = Math.max(1, r.width); st.h = Math.max(1, r.height);
  canvas.width = Math.round(st.w * st.dpr); canvas.height = Math.round(st.h * st.dpr);
  st.R0 = Math.min(st.w, st.h) * 0.44;
}
// zoom waarbij een punt op hoek `a` (radialen) vanaf het midden nog netjes in beeld valt
function bolPasZoom(st, a, max) {
  const s = Math.sin(Math.min(Math.PI / 2, Math.max(0.0005, a)));
  return Math.max(1, Math.min(max || 60, (Math.min(st.w, st.h - st.onder) * 0.40) / (st.R0 * s)));
}
function Bol(canvas, opts) {
  const ctx = canvas.getContext('2d');
  const proj = G.geoOrthographic().clipAngle(90).precision(0.6);
  const path = G.geoPath(proj, ctx);
  const st = { lon: opts.lon || 10, lat: opts.lat || 25, zoom: opts.zoom || 1, w: 1, h: 1, dpr: 1, R0: 1, oy: 0, onder: 0 };
  let raf = 0, beweegt = false, rustTimer = 0;
  const bw = { anim: null, traag: null, vingers: new Map() };   // lopende beweging: naar een plek, of uitdraaien na een veeg
  const tekenAarde = bolFoto(ctx, st);
  const lagen = { gok: null, doel: null, lijn: false, vlak: null, vlakken: [] };

  const osm = (R, cx, cy) => {
    const vol = WPOsm.teken(st, R, cx, cy, teken);
    if (opts.osm) opts.osm(WPOsm.zichtbaar);
    return vol;
  };
  function maat() { bolMaat(canvas, st); teken(); }
  function zet() { proj.scale(st.R0 * st.zoom).translate([st.w / 2, st.h / 2 + st.oy]).rotate([-st.lon, -st.lat]); }
  const zichtbaar = (lon, lat) => G.geoDistance([lon, lat], [st.lon, st.lat]) < Math.PI / 2 - 0.01;

  function tekenNu() {
    raf = 0; zet();
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);
    const R = st.R0 * st.zoom, cx = st.w / 2, cy = st.h / 2 + st.oy;
    bolKaart({ canvas, ctx, path, st, beweegt, tekenAarde, osm }, R, cx, cy);
    bolLagen({ ctx, path, proj, lagen, zichtbaar, st, namen: !!opts.namen && opts.namen() }, R, cx, cy);
  }
  function teken() { if (!raf) raf = requestAnimationFrame(tekenNu); }
  function rust() { clearTimeout(rustTimer); rustTimer = setTimeout(() => { if (bw.vingers.size) { rust(); return; } beweegt = false; teken(); }, 140); }
  function draai(dx, dy) {
    const k = 180 / Math.PI / (st.R0 * st.zoom);
    st.lon = ((st.lon - dx * k + 540) % 360) - 180;
    st.lat = Math.max(-89, Math.min(89, st.lat + dy * k));
    beweegt = true; rust(); teken();
  }
  function zoomNaar(z) { st.zoom = Math.max(0.9, Math.min(WPOsm.maxZoom(), z)); beweegt = true; rust(); teken(); }
  function stopAnim() { bw.anim = null; bw.traag = null; }

  bolAanraken(canvas, { st, bw, proj, opts, zet, zichtbaar, draai, zoomNaar, stopAnim, naar, lagen });

  // vloeiend naar een plek en zoom
  function naar(lon, lat, zoom, ms) {
    const van = { lon: st.lon, lat: st.lat, z: Math.log(st.zoom), oy: st.oy }, dl = ((lon - st.lon + 540) % 360) - 180, doelOy = -st.onder / 2;
    const doelZ = Math.log(Math.max(0.9, Math.min(WPOsm.maxZoom(), zoom))), t0 = performance.now(), duur = ms || 900;
    const mijn = bw.anim = {};
    const stap = () => {
      if (bw.anim !== mijn) return;
      const t = Math.min(1, (performance.now() - t0) / duur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      st.lon = ((van.lon + dl * e + 540) % 360) - 180; st.lat = van.lat + (lat - van.lat) * e; st.zoom = Math.exp(van.z + (doelZ - van.z) * e); st.oy = van.oy + (doelOy - van.oy) * e;
      beweegt = t < 1; teken();
      if (t < 1) requestAnimationFrame(stap); else { bw.anim = null; rust(); }
    };
    requestAnimationFrame(stap);
  }

  const ro = window.ResizeObserver ? new ResizeObserver(maat) : null;
  if (ro) ro.observe(canvas); else window.addEventListener('resize', maat);
  maat();
  return {
    st, lagen, teken, naar,
    pasZoom: (a, max) => bolPasZoom(st, a, max),
    onder(px) { st.onder = Math.max(0, px || 0); },
    zoom: f => { stopAnim(); naar(st.lon, st.lat, st.zoom * f, 260); },
    wis() { lagen.gok = lagen.doel = lagen.vlak = null; lagen.vlakken = []; lagen.lijn = false; teken(); },
    weg() { ro && ro.disconnect(); stopAnim(); }
  };
}
