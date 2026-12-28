// bolwerk: het speelveld tekenen (landschap, kogels, effecten, deeltjes; torens en vijanden staan in figuren.js). Laad dit vóór pagina.js.
'use strict';
/* global B, bereikOp, bereikRing, blad, bouwStand, effecten, gekozen, kies, pauze, plek, richtToren, S, schaal: writable, sleepBeeld, snel, SYM, tekenToren, verplaatsToren,
   tekenVijand -- namen uit pagina.js en figuren.js */
/* exported camZet, camZoom, deeltje, inzoom, scherpStraks, golfBanner, keuze, koppelCanvas, maatVeld, ox, oy, PADKL, SLIJM, staand, sw, teken, tekenSprite, tint, veldLeeg,
   vonken, wolk */
// ------------------------------------------------------------------ tekenen
// Het canvas vult het hele scherm. Het speelveld (960 × 540) staat er zo groot mogelijk in (liggend in het midden,
// staand bovenaan); daaromheen loopt het landschap gewoon door, zodat het scherm overal bezaaid is.
// ox/oy = waar het veld begint (css-pixels), schaal = css-pixels per veldpunt.
let sw = 0, sh = 0, ox = 0, oy = 0, staand = false, keuze = null, deeltjes = [], vorige = new Map(), banner = null;
let magCv = null, magSleutel = '', molens = [], vlagPlek = null;
let cv = null, cx = null, bg = null, dpr = 1;
// Inzoomen (26 dec): basis = zoals het veld in zijn geheel op het scherm staat; cam = hoe ver je ingezoomd bent en welk punt van
// het veld in het midden staat. schaal/ox/oy hierboven volgen daaruit, dus al het tekenen en aanraken klopt vanzelf mee.
let basis = { schaal: 1, ox: 0, oy: 0 }, bgScherp = null, scherpT = 0;
const cam = { z: 1, x: 480, y: 270 }, ZOOMMAX = 3.2;
const inzoom = () => cam.z > 1.01;
/** De camera op (x, y) van het veld met zoom z, zo dat het veld in beeld blijft. */
function camZet(z, x, y) {
  cam.z = Math.max(1, Math.min(ZOOMMAX, z));
  if (!inzoom()) { cam.z = 1; cam.x = B.W / 2; cam.y = B.H / 2; ({ schaal, ox, oy } = basis); return; }
  schaal = basis.schaal * cam.z;
  const b = B.W * schaal, h = B.H * schaal, midden = basis.oy + B.H * basis.schaal / 2;
  const klem = (v, p, q) => Math.max(Math.min(p, q), Math.min(Math.max(p, q), v));
  // liggend mag de rand van het veld tot de rand van het scherm, staand tot onder de knoppen
  const boven = staand ? Math.min(basis.oy, 70) : basis.oy, onder = staand ? Math.max(basis.oy + B.H * basis.schaal, sh - 150) : sh - basis.oy;
  ox = klem(sw / 2 - x * schaal, sw - basis.ox - b, basis.ox);
  oy = h <= onder - boven ? midden - h / 2 : klem(midden - y * schaal, onder - h, boven);
  oy = klem(oy, sh - (sh - basis.oy) * cam.z, basis.oy * cam.z);        // nooit voorbij het getekende landschap
  cam.x = (sw / 2 - ox) / schaal; cam.y = (midden - oy) / schaal;
}
/** Zoomen terwijl het punt onder (sx, sy) op het scherm op zijn plek blijft. */
function camZoom(z, sx, sy) {
  const wx = (sx - ox) / schaal, wy = (sy - oy) / schaal, midden = basis.oy + B.H * basis.schaal / 2;
  z = Math.max(1, Math.min(ZOOMMAX, z));
  const s2 = basis.schaal * z;
  camZet(z, wx + (sw / 2 - sx) / s2, wy + (midden - sy) / s2);
}
/** Het landschap wordt bij zoomen eerst gewoon vergroot, en zodra je stilstaat scherp opnieuw getekend. */
function scherpStraks() {
  clearTimeout(scherpT);
  if (!inzoom()) { bgScherp = null; return; }
  scherpT = setTimeout(() => {
    if (!cv || !bg || !S || !inzoom()) return;
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    landschap(c.getContext('2d'));
    bgScherp = { c, schaal, ox, oy };
  }, 180);
}
/** Nieuw of hervat spel: geen deeltjes, banner of oude posities van de vorige keer. */
function veldLeeg() { camZet(1); bgScherp = null; deeltjes = []; vorige = new Map(); banner = null; }
/** Het canvas van het spelscherm (of null in het menu; dan moet ook het landschap opnieuw). */
function koppelCanvas(el) { cv = el; if (!el) { bg = null; bgScherp = null; } }
/** Groot bordje bij het begin van een golf; een baasgolf krijgt een waarschuwing erbij. */
function golfBanner() {
  const baas = B.BAASGOLF(S.golf);
  banner = { t: 0, tekst: 'Golf ' + S.golf, sub: baas ? (S.golf % 20 === 0 ? '🐉 Een draak komt eraan!' : '🧌 Een bergtrol komt eraan!') : '', kl: baas ? '#ff9a7a' : '#ffe08a' };
}
const spriteCache = new Map();
function sprite(e, px) {
  const k = e + '|' + px;
  if (spriteCache.has(k)) return spriteCache.get(k);
  const c = document.createElement('canvas'), z = Math.ceil(px * 1.3);
  c.width = c.height = z;
  const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = px + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif';
  g.fillText(e, z / 2, z / 2 + px * 0.06);
  spriteCache.set(k, c);
  return c;
}
function tekenSprite(e, x, y, grootte, spiegel) {
  // ingezoomd in stappen van 6 beeldpunten: anders maakt elke tussenstand tijdens het knijpen nieuwe plaatjes
  const echt = grootte * schaal * dpr, px = inzoom() ? Math.ceil(echt / 6) * 6 : Math.round(echt), s = sprite(e, px), w = s.width / (schaal * dpr) * (inzoom() ? echt / px : 1);
  if (spiegel) { cx.save(); cx.translate(x, y); cx.scale(-1, 1); cx.drawImage(s, -w / 2, -w / 2, w, w); cx.restore(); }
  else cx.drawImage(s, x - w / 2, y - w / 2, w, w);
}
// kleuren een tikje lichter of donkerder maken (#rrggbb)
function tint(hex, f) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return '#' + ((1 << 24) | (m(r) << 16) | (m(g) << 8) | m(b)).toString(16).slice(1);
}
function rnd(zaad) { let a = zaad | 0 || 1; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; }
/** Paden met het eerste stuk doorgetrokken tot buiten het scherm (vijanden komen van de rand). */
function padLijnen(x0, y0, x1, y1) {
  return B.paden(S.kaart).map(P => {
    const pt = P.pt.map(q => q.slice()), a = pt[0], b = pt[1];
    const dx = Math.sign(a[0] - b[0]), dy = Math.sign(a[1] - b[1]);
    const ver = Math.max(x1 - x0, y1 - y0) + 100;
    pt.unshift([a[0] + dx * ver, a[1] + dy * ver]);
    return pt;
  });
}
function lijn(g, pt) { g.beginPath(); pt.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); }

// ------------------------------------------------------------------ het landschap (maakAchtergrond)
// Elk stuk tekent op a = { g, K (kaart), T (thema), R (vaste toevalsreeks), x0, y0, x1, y1 (schermrand in veldpunten),
// opp (schermoppervlak t.o.v. het veld), veeg() (willekeurig punt op het scherm) }. Zo blijft de volgorde van R() gelijk.
/** Wat elk thema extra op de grond strooit (bloemen, sneeuw, bladeren, scheuren …). */
const THEMA_GROND = {
  bloemen(a) { const { g, R, x0, y0, x1, y1, opp } = a; for (let i = 0; i < 90 * opp; i++) { g.fillStyle = ['#fff7d6', '#ffe066', '#ffb3d1', '#ffffff'][i % 4]; g.beginPath(); g.arc(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1.5 + R(), 0, 7); g.fill(); } },
  gras(a) { THEMA_GROND.bloemen(a); },
  eiland(a) { THEMA_GROND.bloemen(a); },
  sneeuw(a) { const { g, R, x0, y0, x1, y1, opp } = a; for (let i = 0; i < 160 * opp; i++) { g.fillStyle = i % 2 ? 'rgba(150,180,220,.25)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 4 + R() * 16, 2 + R() * 5, 0, 0, 7); g.fill(); } },
  zand(a) { const { g, R, x0, y0, x1, y1, opp } = a; g.strokeStyle = 'rgba(150,110,50,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 150 * opp; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.beginPath(); g.arc(x, y + 20, 24, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } },
  lava(a) { const { g, R, x0, y0, x1, y1, opp } = a; g.lineWidth = 1.6; for (let i = 0; i < 70 * opp; i++) { let x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.strokeStyle = 'rgba(255,110,40,.55)'; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 22; y += (R() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } },
  herfst(a) { const { g, R, opp, veeg } = a; for (let i = 0; i < 420 * opp; i++) { const [x, y] = veeg(); g.fillStyle = ['#d8552a', '#e8902c', '#f2c040', '#a8401e', '#c87a2a'][i % 5]; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(x, y, 2.6, 1.4, R() * 3, 0, 7); g.fill(); } },
  strand(a) { const { g, R, opp, veeg } = a; for (let i = 0; i < 60 * opp; i++) { const [x, y] = veeg(); g.fillStyle = ['#fff4e6', '#f6c9b0', '#e8d8c8'][i % 3]; g.beginPath(); g.arc(x, y, 2 + R() * 1.5, Math.PI, 0); g.fill(); } g.strokeStyle = 'rgba(170,130,70,.22)'; g.lineWidth = 1.4; for (let i = 0; i < 120 * opp; i++) { const [x, y] = veeg(); g.beginPath(); g.arc(x, y + 30, 34, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); } },
  berg(a) { const { g, R, opp, veeg } = a; for (let i = 0; i < 260 * opp; i++) { const [x, y] = veeg(); g.fillStyle = i % 2 ? '#9a9890' : '#6e6c66'; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(x, y, 1.8 + R() * 2.2, 1.2 + R() * 1.4, R() * 3, 0, 7); g.fill(); } },
  ijs(a) { const { g, R, opp, veeg } = a; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; for (let i = 0; i < 90 * opp; i++) { let [x, y] = veeg(); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * 26; y += (R() - 0.5) * 14; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 140 * opp; i++) { const [x, y] = veeg(); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x, y, 1.4, 1.4); } },
  nacht(a) { const { g, opp, veeg } = a; for (let i = 0; i < 40 * opp; i++) { const [x, y] = veeg(); g.fillStyle = i % 3 ? '#c8b89a' : '#d8452e'; g.beginPath(); g.arc(x, y - 2, 2.6, Math.PI, 0); g.fill(); g.fillStyle = '#e8e0d0'; g.fillRect(x - 0.8, y - 2, 1.6, 3); } },
  ruine(a) { const { g, R, opp, veeg } = a; for (let i = 0; i < 70 * opp; i++) { const [x, y] = veeg(); g.fillStyle = i % 2 ? '#a8a294' : '#8a8478'; g.globalAlpha = 0.75; g.fillRect(x, y, 4 + R() * 6, 3 + R() * 3); g.globalAlpha = 1; } },
  burcht(a) { const { g, R, x0, y0, x1, y1, opp, veeg } = a; g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let y = Math.floor(y0 / 22) * 22; y < y1; y += 22) for (let x = Math.floor(x0 / 34) * 34 + ((y / 22) % 2 ? 17 : 0); x < x1; x += 34) { g.strokeRect(x, y, 34, 22); } g.lineWidth = 1.6; for (let i = 0; i < 40 * opp; i++) { let [x, y] = veeg(); g.strokeStyle = 'rgba(255,110,40,.45)'; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * 20; y += (R() - 0.5) * 20; g.lineTo(x, y); } g.stroke(); } }
};
/** Grond: vlekken, korrels, plukjes gras en wat het thema erbij strooit. */
function landGrond(a) {
  const { g, K, T, R, x0, y0, x1, y1, opp } = a;
  g.fillStyle = T.grond[0]; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  for (let i = 0; i < 320 * opp; i++) { g.fillStyle = T.grond[1 + (i % 2)]; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 10 + R() * 34, 6 + R() * 16, R() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const donker = tint(T.grond[0], -0.22), licht = tint(T.grond[0], 0.18);
  for (let i = 0; i < 2600 * opp; i++) { g.fillStyle = i % 3 ? donker : licht; g.globalAlpha = 0.28; g.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1.2 + R() * 1.6, 1.2 + R() * 1.6); }
  g.globalAlpha = 1;
  const plukjes = ['gras', 'bos', 'moeras', 'herfst', 'eiland', 'ruine', 'berg'].includes(K.thema);
  if (plukjes) {
    g.strokeStyle = tint(T.grond[0], -0.3); g.lineWidth = 1.1; g.lineCap = 'round';
    for (let i = 0; i < 520 * opp; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); g.globalAlpha = 0.5; g.beginPath(); for (const d of [-3, 0, 3]) { g.moveTo(x + d * 0.6, y); g.lineTo(x + d + (R() - 0.5) * 2, y - 4 - R() * 4); } g.stroke(); }
    g.globalAlpha = 1;
  }
  if (THEMA_GROND[K.thema]) THEMA_GROND[K.thema](a);
  g.globalAlpha = 1;
}
/** De zee: een strook water langs een rand, met golvende kust, nat zand en schuim. */
function landZee(a, z) {
  const { g, R, x0, y0, x1, y1, opp } = a;
  const lang = z.kant === 'onder' || z.kant === 'boven' ? [x0 - 20, x1 + 20] : [y0 - 20, y1 + 20];
  const kustPt = m => { const pt = []; for (let a = lang[0]; a <= lang[1]; a += 6) { const k = B.kust(z, a) + m; pt.push(z.kant === 'onder' ? [a, B.H - k] : z.kant === 'boven' ? [a, k] : z.kant === 'links' ? [k, a] : [B.W - k, a]); } return pt; };
  const vul = (pt, kl) => { g.fillStyle = kl; g.beginPath(); pt.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    if (z.kant === 'onder') { g.lineTo(lang[1], y1 + 20); g.lineTo(lang[0], y1 + 20); } else if (z.kant === 'boven') { g.lineTo(lang[1], y0 - 20); g.lineTo(lang[0], y0 - 20); } else if (z.kant === 'links') { g.lineTo(x0 - 20, lang[1]); g.lineTo(x0 - 20, lang[0]); } else { g.lineTo(x1 + 20, lang[1]); g.lineTo(x1 + 20, lang[0]); }
    g.closePath(); g.fill(); };
  vul(kustPt(10), 'rgba(150,120,70,.35)');   // nat zand
  const zg = z.kant === 'onder' ? g.createLinearGradient(0, B.H - z.diep, 0, y1) : z.kant === 'boven' ? g.createLinearGradient(0, z.diep, 0, y0) : z.kant === 'links' ? g.createLinearGradient(z.diep, 0, x0, 0) : g.createLinearGradient(B.W - z.diep, 0, x1, 0);
  zg.addColorStop(0, '#5ab4e0'); zg.addColorStop(0.35, '#2f86c4'); zg.addColorStop(1, '#1a4f8a');
  vul(kustPt(0), zg);
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); kustPt(-1).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 70 * opp; i++) { const a = lang[0] + R() * (lang[1] - lang[0]), d = 18 + R() * 140, k = B.kust(z, a) - d; const [x, y] = z.kant === 'onder' ? [a, B.H - k] : z.kant === 'boven' ? [a, k] : z.kant === 'links' ? [k, a] : [B.W - k, a]; g.beginPath(); g.arc(x, y, 6 + R() * 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
}
/** Kleuren van een vijver en een lavameer (de oever van een vijver hangt af van het gras). */
const PLAS_KL = {
  vijver: { vlak: ['#7cc0ee', '#3f86c8', '#2a6aa8'], rand: 'rgba(220,240,255,.7)' },
  lava: { oever: '#2a1a14', vlak: ['#ffd25a', '#f06a20', '#b8320e'], rand: 'rgba(255,220,120,.8)' }
};
/** Een vijver of lavameer (op een ijskaart bevroren, met een wak). */
function landWater(a, d) {
  const { g, K, T, R } = a;
  const w = d.s === 'vijver', kl = w ? PLAS_KL.vijver : PLAS_KL.lava;
  g.fillStyle = w ? tint(T.grond[0], -0.25) : kl.oever; g.beginPath(); g.ellipse(d.x, d.y + 2, d.r + 5, d.r * 0.8 + 5, 0, 0, 7); g.fill();
  const gr = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 2, d.x, d.y, d.r * 1.1);
  gr.addColorStop(0, kl.vlak[0]); gr.addColorStop(0.6, kl.vlak[1]); gr.addColorStop(1, kl.vlak[2]);
  g.fillStyle = gr; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 0.8, 0, 0, 7); g.fill();
  g.strokeStyle = kl.rand; g.lineWidth = 2; g.stroke();
  if (w && K.thema === 'ijs') { bevrorenVijver(g, d, R); return; }
  if (w && K.thema !== 'lava') for (let i = 0; i < 3; i++) { const a = R() * 6.28, rr = d.r * (0.3 + R() * 0.45); g.fillStyle = '#4f9a3a'; g.beginPath(); g.arc(d.x + Math.cos(a) * rr, d.y + Math.sin(a) * rr * 0.8, 4.5, 0.4, 6.0); g.lineTo(d.x + Math.cos(a) * rr, d.y + Math.sin(a) * rr * 0.8); g.fill(); }
}
/** Ijslaag met barsten en een wak. */
function bevrorenVijver(g, d, R) {
  g.fillStyle = 'rgba(225,245,255,.72)'; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 0.8, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { let x = d.x + (R() - 0.5) * d.r, y = d.y + (R() - 0.5) * d.r * 0.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * 18; y += (R() - 0.5) * 12; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(40,110,170,.85)'; g.beginPath(); g.ellipse(d.x + d.r * 0.15, d.y + d.r * 0.1, d.r * 0.35, d.r * 0.22, 0.3, 0, 7); g.fill();   // wak
}
/** De weg: schaduw, rand, zand, lichter midden en steentjes. Geeft de lijnen van de paden terug. */
function landWeg(a) {
  const { g, T, x0, y0, x1, y1 } = a;
  const lijnen = padLijnen(x0, y0, x1, y1);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.save(); g.translate(0, 3); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = B.PADBREED + 12; for (const pt of lijnen) { lijn(g, pt); g.stroke(); } g.restore();
  g.strokeStyle = T.rand; g.lineWidth = B.PADBREED + 6; for (const pt of lijnen) { lijn(g, pt); g.stroke(); }
  g.strokeStyle = T.pad; g.lineWidth = B.PADBREED - 2; for (const pt of lijnen) { lijn(g, pt); g.stroke(); }
  g.strokeStyle = tint(T.pad, 0.16); g.globalAlpha = 0.6; g.lineWidth = B.PADBREED - 16; for (const pt of lijnen) { lijn(g, pt); g.stroke(); }
  g.globalAlpha = 1;
  for (const pt of lijnen) for (let i = 1; i < pt.length; i++) wegSteentjes(a, pt[i - 1], pt[i]);
  g.globalAlpha = 1;
  return lijnen;
}
/** Steentjes op één stuk weg van p naar q (alleen wat op het scherm valt). */
function wegSteentjes(a, p, q) {
  const { g, T, R, x0, y0, x1, y1 } = a;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / (l || 1), ny = (q[0] - p[0]) / (l || 1);
  for (let s = 0; s < l; s += 7) {
    const t = s / l, o = (R() - 0.5) * (B.PADBREED - 8), x = p[0] + (q[0] - p[0]) * t + nx * o, y = p[1] + (q[1] - p[1]) * t + ny * o;
    if (x < x0 - 10 || x > x1 + 10 || y < y0 - 10 || y > y1 + 10) continue;
    g.fillStyle = R() < 0.5 ? tint(T.pad, -0.25) : tint(T.pad, 0.3); g.globalAlpha = 0.55; g.beginPath(); g.ellipse(x, y, 1 + R() * 1.8, 0.8 + R() * 1.2, R() * 3, 0, 7); g.fill();
  }
}
/** Bomen, rotsen … (op het veld uit de kaart, daarbuiten extra, zodat het hele scherm vol staat). */
function landDeco(a, lijnen) {
  const { g, K, R } = a;
  const deco = B.deco(S.kaart).filter(d => d.s !== 'vijver' && d.s !== 'lava').map(d => Object.assign({}, d));
  buitenDeco(a, lijnen, deco);
  molens = [];
  for (const d of deco.sort((p, q) => p.y - q.y)) tekenDeco(g, d, K.thema, R);
}
/** Welke versiering buiten het veld komt, per thema (om en om). */
const BUITEN_DECO = { bos: ['den', 'den', 'rots'], sneeuw: ['den', 'den', 'rots'], ijs: ['den', 'rots', 'den'], nacht: ['den', 'boom', 'den'], zand: ['cactus', 'rots', 'rots'], lava: ['rots', 'rots', 'rots'], burcht: ['rots', 'muur', 'rots'], moeras: ['riet', 'boom', 'riet'], strand: ['palm', 'rots', 'palm'], eiland: ['palm', 'boom', 'boom'], berg: ['rots', 'den', 'rots'], ruine: ['muur', 'boom', 'rots'], herfst: ['boom', 'boom', 'rots'] };
/** Buiten het veld (als het scherm groter is) extra bomen en rotsen bij deco zetten, niet op de weg of in zee. */
function buitenDeco(a, lijnen, deco) {
  const { K, R, x0, y0, x1, y1 } = a;
  const soorten = BUITEN_DECO[K.thema] || ['boom', 'boom', 'rots'];
  const buiten = Math.round(((x1 - x0) * (y1 - y0) - B.W * B.H) / 4200);
  const opPad = (x, y) => lijnen.some(pt => pt.some((q, i) => i && segAfst(x, y, pt[i - 1][0], pt[i - 1][1], q[0], q[1]) < B.PADBREED / 2 + 16));
  const inVeld = (x, y) => x > -10 && x < B.W + 10 && y > -10 && y < B.H + 10;
  for (let i = 0, n = 0; n < buiten && i < buiten * 6; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0);
    if (inVeld(x, y) || opPad(x, y)) continue;
    if (B.deco(S.kaart).some(z => z.s === 'zee' && B.inZee(z, x, y, -14))) continue;
    const s = soorten[n % 3]; deco.push({ s, x, y, r: s === 'rots' ? 8 + R() * 8 : 11 + R() * 7 }); n++;
  }
}
/** Nacht, de donkere rand buiten het veld, je kasteel en een zachte schaduw langs de schermranden. */
function landAfwerking(a) {
  const { g, K, x0, y0, x1, y1 } = a;
  if (K.thema === 'nacht') { g.fillStyle = 'rgba(10,20,50,.28)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); }
  // buiten het veld een fractie donkerder: daar kun je niet bouwen
  g.fillStyle = 'rgba(0,0,0,.14)';
  g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, -y0 + 2); g.fillRect(x0 - 2, B.H, x1 - x0 + 4, y1 - B.H + 2);
  g.fillRect(x0 - 2, 0, -x0 + 2, B.H); g.fillRect(B.W, 0, x1 - B.W + 2, B.H);
  // je kasteel
  const P0 = B.paden(S.kaart)[0], e = P0.pt[P0.pt.length - 1];
  tekenKasteel(g, Math.min(e[0], B.W - 46), e[1]);
  // zachte schaduw langs de schermranden (ingezoomd: van het hele landschap)
  const z = cam.z; g.setTransform(z, 0, 0, z, z === 1 ? 0 : (ox - basis.ox * z) * dpr, z === 1 ? 0 : (oy - basis.oy * z) * dpr);
  const vg = g.createRadialGradient(bg.width / 2, bg.height / 2, Math.min(bg.width, bg.height) * 0.45, bg.width / 2, bg.height / 2, Math.max(bg.width, bg.height) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = vg; g.fillRect(0, 0, bg.width, bg.height);
}
function maakAchtergrond() {
  const was = Object.assign({}, cam); camZet(1);
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  landschap(bg.getContext('2d'));
  bgScherp = null; magSleutel = '';
  if (was.z > 1.01) { camZet(was.z, was.x, was.y); scherpStraks(); }
}
/** Het hele landschap op g tekenen, zoals de camera nu staat. Ingezoomd komt alles op precies dezelfde plek. */
function landschap(g) {
  const K = B.KAARTEN[S.kaart], T = B.THEMA[K.thema], f = schaal * dpr;
  g.setTransform(f, 0, 0, f, ox * dpr, oy * dpr);
  const x0 = -basis.ox / basis.schaal, y0 = -basis.oy / basis.schaal, x1 = (sw - basis.ox) / basis.schaal, y1 = (sh - basis.oy) / basis.schaal;
  const R = rnd(12345 + S.kaart * 99), opp = (x1 - x0) * (y1 - y0) / (B.W * B.H);
  const a = { g, K, T, R, x0, y0, x1, y1, opp, veeg: () => [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)] };
  landGrond(a);
  for (const z of B.deco(S.kaart)) if (z.s === 'zee') landZee(a, z);
  for (const d of B.deco(S.kaart)) if (d.s === 'vijver' || d.s === 'lava') landWater(a, d);
  landDeco(a, landWeg(a));
  landAfwerking(a);
}
function segAfst(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
/** Losse dingen in het landschap: elk tekent zichzelf op g (d = { s, x, y, r }). */
const DECO = {
  boom(g, d, thema, R) {
    const { x, y, r } = d;
      g.fillStyle = '#6a4a2a'; g.fillRect(x - 2, y, 4, r * 0.55);
      const kroon = thema === 'herfst' ? [['#a8401e', '#d8642a', '#f2a040'], ['#c8502a', '#e88a2c', '#f6c84a'], ['#8a5a1e', '#c8902a', '#e8c050']][Math.floor(R() * 3)] : thema === 'nacht' ? ['#13301f', '#1c4029', '#28543a'] : ['#2a5f26', '#357a2f', '#4a9a3c'];
      for (const [kl, dx, dy, rr] of [[kroon[0], 0, 0, 1], [kroon[1], -r * 0.18, -r * 0.2, 0.78], [kroon[2], -r * 0.3, -r * 0.38, 0.45]]) { g.fillStyle = kl; g.beginPath(); g.arc(x + dx, y - r * 0.25 + dy, r * rr, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(20,50,20,.35)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + (R() - 0.3) * r, y - r * 0.2 + (R() - 0.2) * r * 0.7, 1.6, 0, 7); g.fill(); }
  },
  den(g, d, thema) {
    const { x, y, r } = d;
      g.fillStyle = '#5a3e22'; g.fillRect(x - 2, y + r * 0.35, 4, r * 0.4);
      const kl = thema === 'sneeuw' || thema === 'ijs' ? ['#24563a', '#2f6a48'] : thema === 'nacht' ? ['#0f2a1a', '#173822'] : ['#1d4a28', '#2a6236'];
      for (let i = 0; i < 3; i++) {
        const ty = y - r * 1.3 + i * r * 0.55, br = r * (0.55 + i * 0.25), by = ty + r * 0.9;
        g.fillStyle = kl[0]; g.beginPath(); g.moveTo(x, ty); g.lineTo(x + br, by); g.lineTo(x - br, by); g.fill();
        g.fillStyle = kl[1]; g.beginPath(); g.moveTo(x, ty); g.lineTo(x - br, by); g.lineTo(x - br * 0.1, by); g.fill();
        if (thema === 'sneeuw' || thema === 'ijs') { g.fillStyle = '#f4f8fc'; g.beginPath(); g.moveTo(x, ty); g.lineTo(x + br * 0.35, ty + r * 0.32); g.lineTo(x - br * 0.35, ty + r * 0.32); g.fill(); }
      }
  },
  rots(g, d, thema, R) {
    const { x, y, r } = d;
      const n = 7, pts = [];
      for (let i = 0; i < n; i++) { const a = i / n * 6.283, rr = r * (0.75 + R() * 0.35); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.72]); }
      const basis = ROTS_KL[thema] || '#8b8d93';
      g.fillStyle = tint(basis, -0.25); g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1] + 2) : g.moveTo(q[0], q[1] + 2)); g.fill();
      g.fillStyle = basis; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill();
      g.fillStyle = tint(basis, 0.25); g.beginPath(); g.moveTo(pts[3][0], pts[3][1]); g.lineTo(pts[4][0], pts[4][1]); g.lineTo(pts[5][0], pts[5][1]); g.lineTo(x, y - r * 0.05); g.fill();
      if (thema === 'sneeuw' || thema === 'ijs' || thema === 'berg') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * 0.1, y - r * 0.45, r * 0.5, r * 0.18, 0, 0, 7); g.fill(); }
  },
  riet(g, d) {
    const { x, y } = d;
      g.strokeStyle = '#6a7a3a'; g.lineWidth = 1.8;
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 3, y + 6); g.quadraticCurveTo(x + i * 3.4, y - 4, x + i * 4.2, y - 12); g.stroke(); if (i % 2 === 0) { g.fillStyle = '#6a4228'; g.beginPath(); g.ellipse(x + i * 4.2, y - 12, 1.8, 3.6, i * 0.08, 0, 7); g.fill(); } }
  },
  molen(g, d) {
    const { x, y } = d;
      g.fillStyle = '#8a8478'; g.beginPath(); g.moveTo(x - 11, y + 16); g.lineTo(x - 7, y - 14); g.lineTo(x + 7, y - 14); g.lineTo(x + 11, y + 16); g.fill();
      g.fillStyle = '#6a3a24'; g.beginPath(); g.moveTo(x - 9, y - 14); g.lineTo(x, y - 24); g.lineTo(x + 9, y - 14); g.fill();
      g.fillStyle = '#3a2a1a'; g.fillRect(x - 3, y + 6, 6, 10);
      molens.push([x, y - 16]);
  },
  huis(g, d) {
    const { x, y } = d;
      g.fillStyle = '#e8dcc0'; g.fillRect(x - 13, y - 6, 26, 20);
      g.fillStyle = '#b8402e'; g.beginPath(); g.moveTo(x - 16, y - 5); g.lineTo(x, y - 20); g.lineTo(x + 16, y - 5); g.fill();
      g.fillStyle = '#5a3a22'; g.fillRect(x - 3, y + 4, 6, 10);
      g.fillStyle = '#7fc0e8'; g.fillRect(x + 5, y - 1, 5, 5); g.fillRect(x - 10, y - 1, 5, 5);
  },
  palm(g, d) {
    const { x, y, r } = d;
      g.strokeStyle = '#8a6438'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 3, y + r * 0.5); g.quadraticCurveTo(x + 5, y - r * 0.3, x + 2, y - r * 1.2); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const t = i / 5, px = x - 3 + t * 5, py = y + r * 0.5 - t * r * 1.7; g.beginPath(); g.moveTo(px - 2, py); g.lineTo(px + 2, py - 1); g.stroke(); }
      const tx = x + 2, ty = y - r * 1.2;
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.62; g.strokeStyle = i % 2 ? '#2f8a3a' : '#3fa84a'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * r * 0.9, ty + Math.sin(a) * r * 0.9 - 6, tx + Math.cos(a) * r * 1.4, ty + Math.sin(a) * r * 0.9 + 6); g.stroke(); }
      g.fillStyle = '#6a4a22'; for (const dx of [-2.5, 2.5, 0]) { g.beginPath(); g.arc(tx + dx, ty + 3 + (dx ? 0 : 2), 2.2, 0, 7); g.fill(); }
  },
  muur(g, d, thema, R) {
    const { x, y, r } = d;
      const w = r * 2, h = r * 0.95, kl = thema === 'burcht' ? '#6a6470' : '#a8a294';
      g.fillStyle = tint(kl, -0.3); g.fillRect(x - w / 2, y - h / 2 + 4, w, h);
      for (let rij = 0; rij < 3; rij++) for (let c2 = 0; c2 < 4; c2++) muurSteen(g, { x, y, w, h, kl, rij, c2 }, R);
      if (thema !== 'burcht') { g.fillStyle = 'rgba(70,120,50,.75)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x - w / 2 + R() * w, y - h / 2 + R() * h * 0.6, 3 + R() * 3, 2, 0, 0, 7); g.fill(); } }
      g.fillStyle = tint(kl, -0.15); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x - w / 2 + R() * w, y + h / 2 + 4 + R() * 3, 1.6 + R() * 1.4, 0, 7); g.fill(); }
  },
  cactus(g, d) {
    const { x, y, r } = d;
      g.fillStyle = '#3f8a3a'; const h = r * 1.2;
      g.beginPath(); g.roundRect(x - 3.5, y - h, 7, h + 4, 3.5); g.fill();
      g.beginPath(); g.roundRect(x - 10, y - h * 0.6, 4.5, h * 0.35, 2.2); g.fill(); g.fillRect(x - 10, y - h * 0.32, 8, 3.5);
      g.beginPath(); g.roundRect(x + 5.5, y - h * 0.8, 4.5, h * 0.4, 2.2); g.fill(); g.fillRect(x + 2, y - h * 0.44, 8, 3.5);
      g.fillStyle = '#5aa84c'; g.fillRect(x - 1.5, y - h + 2, 1.5, h);
  }
};
/** Kleur van een rots per thema. */
const ROTS_KL = { lava: '#2c2422', burcht: '#2c2422', zand: '#a08060', strand: '#a08060', sneeuw: '#8f99a8', ijs: '#8f99a8', berg: '#7a7870' };
/** Eén steen van een oude muur (in de bovenste rij brokkelen er wat af). */
function muurSteen(g, m, R) {
  const { x, y, w, h, kl, rij, c2 } = m;
  if ((rij === 0 && (c2 === 0 || c2 === 3) && R() < 0.7) || (rij === 0 && R() < 0.25)) return;   // afgebrokkeld
  const bx = x - w / 2 + c2 * w / 4 + (rij % 2 ? w / 8 : 0), by = y - h / 2 + rij * h / 3;
  if (bx + w / 4 > x + w / 2 + 1) return;
  g.fillStyle = tint(kl, (R() - 0.5) * 0.18); g.fillRect(bx + 0.6, by + 0.6, w / 4 - 1.2, h / 3 - 1.2);
}
function tekenDeco(g, d, thema, R) {
  const { x, y, r } = d;
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + 4, y + r * 0.55, r * 0.95, r * 0.38, 0, 0, 7); g.fill();
  if (DECO[d.s]) DECO[d.s](g, d, thema, R);
  else tekenSprite('🌳', x, y, 24);
}
function tekenKasteel(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 5, y + 26, 46, 11, 0, 0, 7); g.fill();
  const steen = (sx, sy, w, h, kl) => {
    const gr = g.createLinearGradient(sx, 0, sx + w, 0); gr.addColorStop(0, tint(kl, 0.12)); gr.addColorStop(1, tint(kl, -0.18));
    g.fillStyle = gr; g.fillRect(sx, sy, w, h);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 0.8;
    for (let r = sy + 6, i = 0; r < sy + h; r += 6, i++) { g.beginPath(); g.moveTo(sx, r); g.lineTo(sx + w, r); g.stroke(); for (let c = sx + (i % 2 ? 4 : 8); c < sx + w; c += 8) { g.beginPath(); g.moveTo(c, r - 6); g.lineTo(c, r); g.stroke(); } }
  };
  steen(x - 30, y - 20, 60, 44, '#a4a6b0');
  for (let i = 0; i < 6; i++) { g.fillStyle = '#8a8c96'; g.fillRect(x - 29 + i * 10, y - 27, 6, 7); }
  for (const tx of [x - 44, x + 26]) {
    steen(tx, y - 38, 18, 62, '#b8bac4');
    g.fillStyle = '#3f4a7a'; g.beginPath(); g.moveTo(tx - 3, y - 38); g.lineTo(tx + 9, y - 58); g.lineTo(tx + 21, y - 38); g.fill();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(tx + 9, y - 58); g.lineTo(tx + 1, y - 38); g.lineTo(tx + 6, y - 38); g.fill();
    g.fillStyle = '#2a2230'; g.fillRect(tx + 6, y - 24, 6, 9);
  }
  g.fillStyle = '#3a2a1a'; g.beginPath(); g.moveTo(x - 11, y + 24); g.lineTo(x - 11, y + 3); g.arc(x, y + 3, 11, Math.PI, 0); g.lineTo(x + 11, y + 24); g.fill();
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 1.2; for (let i = -8; i <= 8; i += 4) { g.beginPath(); g.moveTo(x + i, y - 4); g.lineTo(x + i, y + 24); g.stroke(); }
  for (let j = 2; j < 24; j += 5) { g.beginPath(); g.moveTo(x - 10, y + j); g.lineTo(x + 10, y + j); g.stroke(); }
  vlagPlek = [x + 35, y - 58];
}
function tekenVlag(c, tt) {
  if (!vlagPlek) return;
  const [x, y] = vlagPlek;
  c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 18); c.stroke();
  c.fillStyle = '#d8342c'; c.beginPath(); c.moveTo(x, y - 18);
  for (let i = 0; i <= 6; i++) c.lineTo(x + i * 3, y - 18 + Math.sin(tt * 6 - i * 0.8) * 1.6 * (i / 6));
  for (let i = 6; i >= 0; i--) c.lineTo(x + i * 3, y - 9 + Math.sin(tt * 6 - i * 0.8) * 1.6 * (i / 6));
  c.fill();
  c.fillStyle = '#ffd866'; c.beginPath(); c.arc(x + 9, y - 13.5 + Math.sin(tt * 6 - 2.4) * 0.8, 2, 0, 7); c.fill();
}
/** Welke toren je nu neerzet, sleept of verplaatst ('' als je alleen een plek kiest). */
function plaatsSoort() {
  return (sleepBeeld && sleepBeeld.soort) || (verplaatsToren && verplaatsToren.soort) || kies || (plek && keuze) || '';
}
/** Groen waar je kunt bouwen, rood waar niet (alleen tijdens het kiezen). Bewaard tot er iets verandert. */
function magLaag() {
  const soort = plaatsSoort();
  const sl = S.torens.map(t => t.x + ',' + t.y).join(';') + '|' + cv.width + 'x' + cv.height + '|' + soort;
  if (magCv && magSleutel === sl) return magCv;
  magSleutel = sl;
  magCv = magCv || document.createElement('canvas'); magCv.width = cv.width; magCv.height = cv.height;
  const g = magCv.getContext('2d'), f = basis.schaal * dpr, Z = 15;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, magCv.width, magCv.height);
  g.setTransform(f, 0, 0, f, basis.ox * dpr, basis.oy * dpr);
  vulMagLaag(g, soort, Z);
  return magCv;
}
function vulMagLaag(g, soort, Z) {
  for (let x = 0; x < B.W; x += Z) for (let y = 0; y < B.H; y += Z) {
    const ok = B.magHier(S, x + Z / 2, y + Z / 2, soort || undefined);
    g.fillStyle = ok ? 'rgba(110,235,110,.30)' : 'rgba(235,70,60,.26)';
    g.fillRect(x + 1, y + 1, Z - 2, Z - 2);
  }
}
/** Golfknop, golfinfo en vergrootglas: staand boven de torenbalk (hoogte onder), liggend onderin. */
function onderKnoppen(onder) {
  for (const [id, h] of [['golfknop', 12], ['golfinfo', 80], ['loep', 14]]) { const el = document.getElementById(id); if (el) el.style.bottom = onder ? onder + h + 'px' : ''; }
}
function maatVeld() {
  if (!cv) return;
  sw = window.innerWidth; sh = window.innerHeight; staand = sh > sw;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  if (staand) {
    // staand: veld zo breed als het scherm, tussen de knoppen bovenin en de torenbalk onderin
    schaal = sw / B.W;
    const hud = document.querySelector('.hud.links'), la = document.getElementById('la');
    const boven = hud ? hud.getBoundingClientRect().bottom + 8 : 56, onder = la ? la.getBoundingClientRect().height : 160;
    const ruimte = sh - boven - onder - 70;
    oy = boven + Math.max(0, (ruimte - B.H * schaal) / 2); ox = 0;
    onderKnoppen(onder);
  } else {
    schaal = Math.min(sw / B.W, sh / B.H);
    ox = (sw - B.W * schaal) / 2; oy = (sh - B.H * schaal) / 2;
    onderKnoppen(0);
  }
  basis = { schaal, ox, oy };
  cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr);
  cx = cv.getContext('2d');
  maakAchtergrond();
}

// ------------------------------------------------------------------ deeltjes (rook, vonken, splinters)
function deeltje(d) { if (deeltjes.length < 420) deeltjes.push(Object.assign({ t: 0, vx: 0, vy: 0, zw: 0, r: 2, dur: 0.6 }, d)); }
function wolk(x, y, n, kl, kracht) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (0.3 + Math.random()) * (kracht || 40); deeltje({ s: 'rook', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, r: 3 + Math.random() * 4, dur: 0.5 + Math.random() * 0.4, kl }); }
}
function vonken(x, y, n, kl, kracht) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (0.4 + Math.random()) * (kracht || 90); deeltje({ s: 'vonk', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, zw: 160, r: 1.2 + Math.random() * 1.3, dur: 0.35 + Math.random() * 0.3, kl }); }
}
function tekst(x, y, t, kl, groot) { deeltje({ s: 'tekst', x, y, vy: -26, t: 0, dur: 1, tekst: t, kl, r: groot || 11 }); }

const SLIJM = { slijm: ['#6fd36a', 9], slijmbal: ['#4fbf5a', 12], reuzenslijm: ['#2fa84a', 16] };
const PADKL = ['#ff8a4a', '#4ad0ff', '#b48aff'];
/** Molenwieken die ronddraaien. */
function tekenMolens(z) {
  const { c, tt } = z;
  for (const [x, y] of molens) {
    c.strokeStyle = '#efe6d2'; c.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) { const a = tt * 1.2 + i * Math.PI / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); c.stroke(); }
    c.fillStyle = '#5a3a24'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill();
  }
}
/** Effecten onder de torens: koude- en genezingsringen, vlammen. */
function tekenRingen(z) {
  const { c } = z;
  for (const e of effecten) {
    if (e.s === 'koud' || e.s === 'vlam' || e.s === 'heel') {
      const dur = e.s === 'vlam' ? 0.25 : 0.45, p = Math.min(1, e.t / dur);
      if (e.s === 'vlam') { const gr = c.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.r); gr.addColorStop(0, `rgba(255,200,80,${0.25 * (1 - p)})`); gr.addColorStop(1, `rgba(255,90,20,${0.08 * (1 - p)})`); c.fillStyle = gr; c.beginPath(); c.arc(e.x, e.y, e.r, 0, 7); c.fill(); }
      else { c.strokeStyle = e.s === 'koud' ? `rgba(170,225,255,${1 - p})` : `rgba(120,255,140,${0.8 * (1 - p)})`; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, e.r * Math.min(1, p * 1.4), 0, 7); c.stroke(); }
    }
  }
}
/** Brandende lavaplassen op de weg. */
function tekenPlassen(z) {
  const { c, tt, stil } = z;
  for (const pl of S.plassen || []) {
    const a = Math.min(1, pl.t / Math.min(0.8, pl.duur)), fl = 0.85 + Math.sin(tt * 9 + pl.x) * 0.15;
    const gr = c.createRadialGradient(pl.x, pl.y, 2, pl.x, pl.y, pl.r * fl);
    gr.addColorStop(0, `rgba(255,220,90,${0.8 * a})`); gr.addColorStop(0.55, `rgba(240,100,30,${0.65 * a})`); gr.addColorStop(1, 'rgba(150,30,10,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(pl.x, pl.y, pl.r * fl, pl.r * 0.7 * fl, 0, 0, 7); c.fill();
    if (!stil && Math.random() < 0.12 * a) deeltje({ s: 'vonk', x: pl.x + (Math.random() - 0.5) * pl.r, y: pl.y, vy: -30, r: 1.6, dur: 0.5, kl: '#ffb04a' });
  }
}
/** Klemmen op de weg. */
function tekenVallen(z) {
  const { c } = z;
  for (const val of S.vallen || []) {
    const kl = val.st.splash ? '#a8542a' : '#7a7a84';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(val.x + 1, val.y + 2, 7, 3.5, 0, 0, 7); c.fill();
    c.strokeStyle = kl; c.lineWidth = 2; c.beginPath(); c.ellipse(val.x, val.y, 6, 3.6, 0, 0, 7); c.stroke();
    c.fillStyle = '#d8d8e0'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; c.beginPath(); c.moveTo(val.x + Math.cos(a) * 6, val.y + Math.sin(a) * 3.6); c.lineTo(val.x + Math.cos(a) * 3, val.y + Math.sin(a) * 1.8 - 2); c.lineTo(val.x + Math.cos(a + 0.4) * 6, val.y + Math.sin(a + 0.4) * 3.6); c.fill(); }
  }
}
/** Een toren die je sleept (uit de balk of om te verplaatsen): groen of rood, met bereik. */
function tekenSleepBeeld(c, tt, b) {
  const st = b.toren ? b.toren.st : B.eigen({ soort: b.soort, up: [0, 0, 0] }), r = bereikOp(st);
  if (b.ok && r < 1000) bereikRing(c, b.x, b.y, r, tt);
  c.globalAlpha = b.ok ? 0.8 : 0.45; tekenToren(c, Object.assign({}, b.toren || { id: 0, up: [0, 0, 0], hoek: -Math.PI / 2 }, { soort: b.soort, x: b.x, y: b.y, st }), tt); c.globalAlpha = 1;
  c.strokeStyle = b.ok ? '#7fd66a' : '#ef5a46'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, B.TORENR + 5, 0, 7); c.stroke();
}
/** Voorbeeld van de toren die je wilt bouwen, met een stippelrand en een pijltje boven de plek. */
function tekenBouwVoorbeeld(z) {
  const { c, tt } = z;
  if (sleepBeeld) tekenSleepBeeld(c, tt, sleepBeeld);
  if (!plek) return;
  const toon = keuze && B.torenOpen(keuze, S.smidse) && B.magHier(S, plek.x, plek.y, keuze) ? keuze : null;
  if (toon) {
    const r = bereikOp(B.eigen({ soort: toon, up: [0, 0, 0] }));
    if (r < 1000) bereikRing(c, plek.x, plek.y, r, tt);
    c.globalAlpha = 0.75; tekenToren(c, { id: 0, soort: toon, x: plek.x, y: plek.y, up: [0, 0, 0], hoek: -Math.PI / 2, st: B.eigen({ soort: toon, up: [0, 0, 0] }) }, tt); c.globalAlpha = 1;
  }
  c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.setLineDash([5, 4]); c.lineDashOffset = -tt * 12;
  c.beginPath(); c.arc(plek.x, plek.y, B.TORENR + 5, 0, 7); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(plek.x, plek.y - B.TORENR - 10 - Math.abs(Math.sin(tt * 4)) * 4); c.lineTo(plek.x - 6, plek.y - B.TORENR - 18 - Math.abs(Math.sin(tt * 4)) * 4); c.lineTo(plek.x + 6, plek.y - B.TORENR - 18 - Math.abs(Math.sin(tt * 4)) * 4); c.fill();
}
/** Vijanden bijhouden: looprichting, geraakt (met schadegetal), en een wolkje als ze verslagen zijn. */
function volgVijanden(z) {
  const { dt } = z;
  const nu = new Set();
  const P0 = B.paden(S.kaart)[0], eind = P0.pt[P0.pt.length - 1];
  for (const e of S.vijanden) {
    nu.add(e.id);
    volgEen(e, dt);
  }
  for (const [id, v] of vorige) if (!nu.has(id)) {
    vorige.delete(id);
    if (Math.hypot(v.x - eind[0], v.y - eind[1]) > 40) verslagen(v);   // niet bij je kasteel binnengekomen
  }
}
/** Wat het scherm van één vijand onthoudt: looprichting, stapjes, rood flitsen en schadegetallen bij een flinke klap. */
function volgEen(e, dt) {
  let v = vorige.get(e.id);
  if (!v) { v = { x: e.x, y: e.y, hp: e.hp, achter: e.hp, flits: 0, dir: 1, stap: Math.random() * 10, v: e.v }; vorige.set(e.id, v); }
  const dx = e.x - v.x, dy = e.y - v.y;
  if (Math.abs(dx) > 0.05) v.dir = dx > 0 ? 1 : -1;
  v.stap += Math.hypot(dx, dy);
  if (e.hp < v.hp - 0.01) {
    const schade = v.hp - e.hp; v.flits = 0.12;
    if (schade >= Math.max(3, e.max * 0.2)) tekst(e.x + (Math.random() - 0.5) * 8, e.y - B.VIJANDEN[e.v].r - 6, '-' + Math.round(schade), '#fff', schade >= 20 ? 13 : 10);
  }
  v.flits = Math.max(0, v.flits - dt);
  v.achter = Math.max(e.hp, v.achter - Math.max(e.max * 0.6, 4) * dt);
  v.x = e.x; v.y = e.y; v.hp = e.hp;
}
/** Een verslagen vijand verdwijnt in een wolkje (slijm spat groen uiteen). */
function verslagen(v) {
  if (SLIJM[v.v]) { wolk(v.x, v.y, 6, SLIJM[v.v][0], 50); vonken(v.x, v.y, 5, '#b8ffb0', 70); return; }
  const baas = B.VIJANDEN[v.v].baas;
  wolk(v.x, v.y, baas ? 18 : 6, 'rgba(230,230,230,1)', baas ? 80 : 40); vonken(v.x, v.y, 4, '#ffd866', 70);
}
/** Hoe breed een symbool op het veld is: op een klein scherm iets groter, zodat je het nog ziet. */
const symMaat = () => Math.max(9, Math.min(20, 11 / schaal));
/** De symbolen boven een vijand: vliegend, verborgen, baas, pantser. */
function vijandSymbolen(c, e, tt) {
  const V = B.VIJANDEN[e.v], l = SYM.vanVijand(e.v), d = symMaat();
  const boven = V.baas ? 22 : V.vliegt ? 20 - Math.sin(tt * 8 + e.id) * 3 : 11;   // boven de levensbalk (en de naam van een baas); vliegers deinen
  if (l.length) SYM.teken(c, l, e.x, e.y - V.r - boven - d / 2, d, schaal * dpr);
}
/** De symbolen bij je torens: tussen de golven en tijdens het bouwen, en altijd bij de gekozen toren. Bovenaan het veld eronder, anders vallen ze achter de knoppen. */
function torenSymbolen(z) {
  const d = symMaat();
  for (const t of S.torens) if (t.st && (S.fase === 'bouw' || bouwStand || t === z.sel)) SYM.teken(z.c, SYM.vanToren(t.soort, t.st), t.x, t.y < 70 ? t.y + 24 + d / 2 : t.y - 20 - d / 2, d, schaal * dpr);
}
/** Vijanden van achter naar voor; verborgen vijanden half doorzichtig. */
function tekenVijanden(z) {
  const { c, tt } = z;
  for (const e of S.vijanden.slice().sort((a, b) => a.y - b.y)) {
    const verborgen = B.VIJANDEN[e.v].verborgen;
    if (verborgen) c.globalAlpha = 0.42 + Math.sin(tt * 3 + e.id) * 0.08;   // verborgen vijanden zijn half doorzichtig
    tekenVijand(c, e, vorige.get(e.id), tt);
    c.globalAlpha = 1;
    vijandSymbolen(c, e, tt);
  }
}
/** Luchtschepen. */
function tekenSchepen(z) {
  const { c, tt } = z;
  for (const t of S.torens) if (t.st && t.st.schip && t.sx != null) {
    const bx = t.sx, by = t.sy + Math.sin(tt * 2 + t.id) * 2;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(bx + 8, by + 30, 12, 4, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(80,50,20,.8)'; c.lineWidth = 1; for (const dx of [-5, 5]) { c.beginPath(); c.moveTo(bx + dx * 1.6, by - 2); c.lineTo(bx + dx, by + 8); c.stroke(); }
    c.fillStyle = '#8a5a2a'; c.beginPath(); c.roundRect(bx - 8, by + 7, 16, 7, 2); c.fill();
    const gr = c.createLinearGradient(bx - 14, 0, bx + 14, 0); gr.addColorStop(0, '#c84a3a'); gr.addColorStop(0.5, '#f0c050'); gr.addColorStop(1, '#c84a3a');
    c.fillStyle = gr; c.beginPath(); c.ellipse(bx, by - 8, 15, 10, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (const dx of [-7, 0, 7]) { c.beginPath(); c.ellipse(bx, by - 8, Math.abs(dx) + 0.5, 10, 0, 0, 7); c.stroke(); }
    if (Math.max(...t.up) >= 5) { c.fillStyle = '#ffd866'; c.beginPath(); c.moveTo(bx - 5, by - 18); c.lineTo(bx - 5, by - 23); c.lineTo(bx - 2, by - 20); c.lineTo(bx, by - 25); c.lineTo(bx + 2, by - 20); c.lineTo(bx + 5, by - 23); c.lineTo(bx + 5, by - 18); c.fill(); }
  }
}
/** Doelplek van de gekozen Raketwerper, richting van de gekozen Repeteerboog. */
function tekenRichten(z) {
  const { c, tt, sel } = z;
  const richt = richtToren || sel;
  if (!richtbaar(richt)) return;
  c.strokeStyle = 'rgba(255,90,60,.9)'; c.lineWidth = 2;
  if (richt.st.mik && !richt.st.volgt) mikKruis(c, richt, tt);
  else if (richt.st.richting) { const h = richt.richting || 0; c.setLineDash([8, 6]); c.lineDashOffset = -tt * 30; c.beginPath(); c.moveTo(richt.x, richt.y); c.lineTo(richt.x + Math.cos(h) * 1200, richt.y + Math.sin(h) * 1200); c.stroke(); c.setLineDash([]); }
}
/** Een toren die je zelf richt (Raketwerper, Repeteerboog) en die al een richtpunt heeft. */
const richtbaar = t => !!(t && t.mik && t.st && (t.st.mik || t.st.richting));
/** Vizier op het punt waar de Raketwerper op mikt, met de kring waar de raketten neerkomen. */
function mikKruis(c, richt, tt) {
  const r = 10 + Math.sin(tt * 5) * 2, m = richt.mik;
  c.beginPath(); c.arc(m.x, m.y, r, 0, 7); c.moveTo(m.x - r - 6, m.y); c.lineTo(m.x + r + 6, m.y); c.moveTo(m.x, m.y - r - 6); c.lineTo(m.x, m.y + r + 6); c.stroke();
  c.strokeStyle = 'rgba(255,90,60,.25)'; c.beginPath(); c.arc(m.x, m.y, richt.st.splash + Math.max(0, richt.st.spreid || 0), 0, 7); c.stroke();
}
/** Griffioenen vliegen boven alles. */
function tekenGriffioenen(z) {
  const { c, tt } = z;
  const vliegTijd = S.fase === 'golf' ? S.t : tt;
  for (const t of S.torens) if (B.TORENS[t.soort].terrein === 'lucht' && t.st) {
    const pos = B.vliegPos(t, vliegTijd, t.st), na = B.vliegPos(t, vliegTijd + 0.05, t.st);
    pos.forEach(([gx, gy], i) => {
      const dir = na[i][0] >= gx ? 1 : -1, flap = Math.sin(tt * 14 + i * 2 + t.id) * 0.18;
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(gx + 6, gy + 22, 9, 3.5, 0, 0, 7); c.fill();
      c.save(); c.translate(gx, gy - 4); c.scale(1, 1 + flap);
      tekenSprite(B.TORENS[t.soort].e, 0, 0, Math.max(...t.up) >= 5 ? 26 : 22, dir > 0);
      c.restore();
    });
  }
}
/** Raket met een boog door de lucht en een rookspoor. */
function kogelRaket(z, k) {
  const { c, stil } = z;
  const tot = Math.hypot(k.tx - k.sx, k.ty - k.sy) || 1, p = Math.max(0, Math.min(1, 1 - Math.hypot(k.tx - k.x, k.ty - k.y) / tot)), h = Math.sin(Math.PI * p) * Math.min(90, tot * 0.4);
  const vh = Math.cos(Math.PI * p) * Math.min(90, tot * 0.4) * Math.PI / tot, hk = Math.atan2((k.ty - k.sy) / tot - vh, (k.tx - k.sx) / tot);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(k.x, k.y + 6, 4, 2, 0, 0, 7); c.fill();
  c.save(); c.translate(k.x, k.y - h); c.rotate(hk);
  c.fillStyle = '#d8d8e0'; c.beginPath(); c.roundRect(-7, -2.2, 12, 4.4, 2); c.fill();
  c.fillStyle = '#e04a2a'; c.beginPath(); c.moveTo(5, -2.2); c.lineTo(9, 0); c.lineTo(5, 2.2); c.fill(); c.fillRect(-8, -3.4, 3, 6.8);
  c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(-9, 0, 2 + Math.random() * 1.2, 0, 7); c.fill();
  c.restore();
  if (!stil && Math.random() < 0.7) deeltje({ s: 'rook', x: k.x, y: k.y - h, r: 2.2, dur: 0.5, kl: 'rgba(210,210,210,1)', vy: -6 });
}
/** Vuurbal van de magiër. */
function kogelVuurbal(z, k) {
  const { c, stil } = z;
  const gr = c.createRadialGradient(k.x, k.y, 1, k.x, k.y, 8); gr.addColorStop(0, '#fff2c0'); gr.addColorStop(0.5, '#ff7a2a'); gr.addColorStop(1, 'rgba(220,40,10,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(k.x, k.y, 8, 0, 7); c.fill();
  if (!stil && Math.random() < 0.6) deeltje({ s: 'vonk', x: k.x, y: k.y, r: 1.6, dur: 0.3, kl: '#ffb04a' });
}
/** Toverbal. */
function kogelToverbal(z, k) {
  const { c, stil } = z;
  const gr = c.createRadialGradient(k.x, k.y, 0.5, k.x, k.y, 6.5); gr.addColorStop(0, '#f6eaff'); gr.addColorStop(0.45, '#b070ff'); gr.addColorStop(1, 'rgba(110,40,220,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(k.x, k.y, 6.5, 0, 7); c.fill();
  if (!stil && Math.random() < 0.4) deeltje({ s: 'vonk', x: k.x, y: k.y, r: 1.3, dur: 0.3, kl: '#d0a8ff' });
}
/** Korte zware bout. */
function kogelBout(z, k) {
  const { c } = z;
  const h = Math.atan2(k.vy, k.vx), cs = Math.cos(h), sn = Math.sin(h);
  c.strokeStyle = k.st.brandDps ? '#ff8a2a' : '#3a3a44'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(k.x, k.y); c.lineTo(k.x - cs * 8, k.y - sn * 8); c.stroke();
  c.fillStyle = '#c8c8d0'; c.beginPath(); c.moveTo(k.x + cs * 3, k.y + sn * 3); c.lineTo(k.x - sn * 2.4, k.y + cs * 2.4); c.lineTo(k.x + sn * 2.4, k.y - cs * 2.4); c.fill();
}
/** Lavabom met een boog door de lucht. */
function kogelLava(z, k) {
  const { c, stil } = z;
  const tot = Math.hypot(k.tx - k.sx, k.ty - k.sy) || 1, p = 1 - Math.hypot(k.tx - k.x, k.ty - k.y) / tot, h = Math.sin(Math.PI * Math.max(0, Math.min(1, p))) * Math.min(60, tot * 0.35);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(k.x, k.y + 6, 4, 2, 0, 0, 7); c.fill();
  const gr = c.createRadialGradient(k.x, k.y - h, 1, k.x, k.y - h, 8); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.5, '#ff8a2a'); gr.addColorStop(1, 'rgba(200,40,10,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(k.x, k.y - h, 8, 0, 7); c.fill();
  c.fillStyle = '#5a1a0a'; c.beginPath(); c.arc(k.x, k.y - h, 3.6, 0, 7); c.fill();
  if (!stil && Math.random() < 0.6) deeltje({ s: 'vonk', x: k.x, y: k.y - h, r: 1.8, dur: 0.35, kl: Math.random() < 0.5 ? '#ffb04a' : '#ff6a2a' });
}
/** Kanonskogel met een rookpluimpje. */
function kogelBal(z, k) {
  const { c, stil } = z;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(k.x + 2, k.y + 8, 4, 2, 0, 0, 7); c.fill();
  c.fillStyle = '#1c1c22'; c.beginPath(); c.arc(k.x, k.y, k.st.cluster ? 5.5 : 4.5, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(k.x - 1.5, k.y - 1.5, 1.5, 0, 7); c.fill();
  if (!stil && Math.random() < 0.35) deeltje({ s: 'rook', x: k.x, y: k.y, r: 2.5, dur: 0.35, kl: 'rgba(200,200,200,1)', vy: -8 });
}
/** Pijl (met vuur als de toren brandt). */
function kogelPijl(z, k) {
  const { c, stil } = z;
  const h = Math.atan2(k.vy, k.vx), vuur = !!k.st.brandDps, cs = Math.cos(h), sn = Math.sin(h);
  if (vuur) { c.fillStyle = 'rgba(255,140,40,.35)'; c.beginPath(); c.arc(k.x, k.y, 5, 0, 7); c.fill(); if (!stil && Math.random() < 0.5) deeltje({ s: 'vonk', x: k.x, y: k.y, r: 1.4, dur: 0.25, kl: '#ffb04a' }); }
  c.strokeStyle = vuur ? '#ff8a2a' : '#6a4422'; c.lineWidth = 2; c.beginPath(); c.moveTo(k.x, k.y); c.lineTo(k.x - cs * 12, k.y - sn * 12); c.stroke();
  c.fillStyle = '#d8d8e0'; c.beginPath(); c.moveTo(k.x + cs * 3, k.y + sn * 3); c.lineTo(k.x - sn * 2.2, k.y + cs * 2.2); c.lineTo(k.x + sn * 2.2, k.y - cs * 2.2); c.fill();
  c.strokeStyle = '#f2f2f2'; c.lineWidth = 1.4; for (const z of [-1, 1]) { c.beginPath(); c.moveTo(k.x - cs * 10, k.y - sn * 10); c.lineTo(k.x - cs * 13 - sn * 2.5 * z, k.y - sn * 13 + cs * 2.5 * z); c.stroke(); }
}
/** Eén kogel, pijl of bom. */
/** Hoe een kogel eruitziet: de eerste die past, telt. */
const KOGELS = [
  [k => k.k === 'bal' && k.raket, kogelRaket], [k => k.k === 'bal' && k.st.magie, kogelVuurbal], [k => k.k === 'pijl' && k.st.magie, kogelToverbal],
  [k => k.k === 'pijl' && k.bout, kogelBout], [k => k.k === 'bal' && k.lava, kogelLava], [k => k.k === 'bal', kogelBal], [() => true, kogelPijl]
];
function tekenKogel(z, k) { KOGELS.find(([past]) => past(k))[1](z, k); }
/** Een nieuw effect: één keer rook, vonken, ijs of plusjes erbij. */
function effectNieuw(e) {
  e.gezien = true;
  if (e.s === 'boem') { wolk(e.x, e.y, Math.min(10, 3 + e.r / 10), 'rgba(110,100,95,1)', e.r * 0.9); vonken(e.x, e.y, Math.min(10, 4 + e.r / 12), '#ffb347', e.r * 2.2); }
  if (e.s === 'koud') for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283; deeltje({ s: 'ijs', x: e.x + Math.cos(a) * e.r * 0.6, y: e.y + Math.sin(a) * e.r * 0.6, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, r: 2.5, dur: 0.5, kl: '#dff4ff' }); }
  if (e.s === 'heel') for (let j = 0; j < 5; j++) deeltje({ s: 'plus', x: e.x + (Math.random() - 0.5) * e.r, y: e.y + (Math.random() - 0.5) * e.r * 0.6, vy: -22, r: 3, dur: 0.8, kl: '#7dff8e' });
  if (e.s === 'tink') vonken(e.x, e.y - 6, 4, '#ffffff', 60);
}
// Elk effect tekent zichzelf en geeft terug hoe lang het duurt (in seconden).
const EFFECT = {
  boem(c, e) {
    const dur = 0.35; const p = Math.min(1, e.t / dur);
    c.fillStyle = `rgba(255,${230 - 150 * p | 0},${120 - 100 * p | 0},${0.85 * (1 - p)})`; c.beginPath(); c.arc(e.x, e.y, e.r * (0.35 + 0.55 * p), 0, 7); c.fill();
    c.strokeStyle = `rgba(255,240,200,${0.7 * (1 - p)})`; c.lineWidth = 3 * (1 - p) + 0.5; c.beginPath(); c.arc(e.x, e.y, e.r * (0.5 + 0.7 * p), 0, 7); c.stroke();
    return dur;
  },
  klauw(c, e) {
    const dur = 0.22; const a = 1 - e.t / dur;
    c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2;
    for (const d of [-4, 0, 4]) { c.beginPath(); c.moveTo(e.x2 - 7 + d, e.y2 - 7); c.lineTo(e.x2 + 5 + d, e.y2 + 6); c.stroke(); }
    c.strokeStyle = `rgba(255,230,160,${0.35 * a})`; c.lineWidth = 3; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(e.x1, e.y1); c.lineTo(e.x2, e.y2); c.stroke(); c.setLineDash([]);
    return dur;
  },
  tentakel(c, e) {
    const dur = 0.4; const p = e.t / dur, uit = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65;
    const mx = (e.x1 + e.x2) / 2 + (e.y2 - e.y1) * 0.25, my = (e.y1 + e.y2) / 2 - (e.x2 - e.x1) * 0.25;
    const ex = e.x1 + (e.x2 - e.x1) * uit, ey = e.y1 + (e.y2 - e.y1) * uit;
    c.lineCap = 'round';
    c.strokeStyle = '#4a2a6a'; c.lineWidth = 8; c.beginPath(); c.moveTo(e.x1, e.y1); c.quadraticCurveTo(e.x1 + (mx - e.x1) * uit, e.y1 + (my - e.y1) * uit, ex, ey); c.stroke();
    c.strokeStyle = '#9a5ad0'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#e8c8ff'; for (let j = 1; j <= 4; j++) { const f = j / 5 * uit, qx = (1 - f) * (1 - f) * e.x1 + 2 * (1 - f) * f * (e.x1 + (mx - e.x1) * uit) + f * f * ex, qy = (1 - f) * (1 - f) * e.y1 + 2 * (1 - f) * f * (e.y1 + (my - e.y1) * uit) + f * f * ey; c.beginPath(); c.arc(qx, qy, 1.4, 0, 7); c.fill(); }
    c.lineCap = 'butt';
    return dur;
  },
  schicht(c, e) {
    const dur = 0.16; const a = 1 - e.t / dur; c.strokeStyle = `rgba(255,220,150,${0.35 * a})`; c.lineWidth = 6; c.beginPath(); c.moveTo(e.x1, e.y1); c.lineTo(e.x2, e.y2); c.stroke(); c.strokeStyle = `rgba(255,250,230,${a})`; c.lineWidth = 2; c.stroke();
    return dur;
  },
  zap(c, e) {
    const dur = 0.22; const a = 1 - e.t / dur;
    if (!e.knik) e.knik = e.pts.map((q, j) => j ? [1, 2, 3].map(() => [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14]) : null);
    c.beginPath();
    e.pts.forEach((q, j) => { if (!j) { c.moveTo(q[0], q[1]); return; } const p0 = e.pts[j - 1]; for (let s = 1; s <= 4; s++) { const f2 = s / 4, k2 = s < 4 ? e.knik[j][s - 1] : [0, 0]; c.lineTo(p0[0] + (q[0] - p0[0]) * f2 + k2[0], p0[1] + (q[1] - p0[1]) * f2 + k2[1]); } });
    c.strokeStyle = `rgba(170,150,255,${0.4 * a})`; c.lineWidth = 8; c.stroke();
    c.strokeStyle = `rgba(245,240,255,${a})`; c.lineWidth = 2.2; c.stroke();
    return dur;
  },
  tink(c, e) {
    const dur = 0.4; c.fillStyle = `rgba(240,240,250,${1 - e.t / dur})`; c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.fillText('tink!', e.x, e.y - 16 - e.t * 20);
    return dur;
  },
  lek(c, e) {
    const dur = 1.4; c.globalAlpha = Math.max(0, 1 - e.t / dur); c.font = 'bold 16px system-ui'; c.textAlign = 'center';
    const t2 = e.s === 'lek' ? '-' + e.n + ' ❤️' : '+' + e.n + ' 🪙';
    c.lineWidth = 3.5; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(t2, e.x, e.y - 18 - e.t * 26);
    c.fillStyle = e.s === 'lek' ? '#ff6a5a' : '#f0c24a'; c.fillText(t2, e.x, e.y - 18 - e.t * 26); c.globalAlpha = 1;
    return dur;
  },
  geld(c, e) { return EFFECT.lek(c, e); }
};
/** Effecten boven alles (ontploffingen, klauwen, bliksem, tink!, +geld); klaar = weg. */
function tekenEffecten(z) {
  const { c, ds } = z;
  for (let i = effecten.length - 1; i >= 0; i--) {
    const e = effecten[i];
    if (!e.gezien) effectNieuw(e);
    e.t += ds;
    const dur = EFFECT[e.s] ? EFFECT[e.s](c, e) : e.s === 'vlam' ? 0.25 : 0.45;
    if (e.s === 'tentakel' && !e.spat) { e.spat = 1; for (let j = 0; j < 4; j++) deeltje({ s: 'ijs', x: e.x1 + (Math.random() - 0.5) * 14, y: e.y1, vy: -30 - Math.random() * 20, vx: (Math.random() - 0.5) * 40, zw: 90, r: 2, dur: 0.5, kl: '#cfeaff' }); }
    if (e.t > dur) effecten.splice(i, 1);
  }
}
/** Deeltjes: rook, vonken, ijs, plusjes en zwevende tekst. */
function tekenDeeltjes(z) {
  const { c, ds } = z;
  for (let i = deeltjes.length - 1; i >= 0; i--) {
    const d = deeltjes[i];
    d.t += ds; d.x += d.vx * ds; d.y += d.vy * ds; d.vy += d.zw * ds; d.vx *= 1 - Math.min(1, ds * 2.5); if (d.s === 'rook') d.vy *= 1 - Math.min(1, ds * 2);
    const p = d.t / d.dur; if (p >= 1) { deeltjes.splice(i, 1); continue; }
    if (d.s === 'rook') { c.globalAlpha = 0.45 * (1 - p); c.fillStyle = d.kl; c.beginPath(); c.arc(d.x, d.y, d.r * (1 + p * 1.6), 0, 7); c.fill(); }
    else if (d.s === 'vonk' || d.s === 'ijs') { c.globalAlpha = 1 - p; c.fillStyle = d.kl; c.beginPath(); c.arc(d.x, d.y, d.r * (1 - p * 0.5), 0, 7); c.fill(); }
    else if (d.s === 'plus') { c.globalAlpha = 1 - p; c.fillStyle = d.kl; c.fillRect(d.x - d.r, d.y - 0.8, d.r * 2, 1.6); c.fillRect(d.x - 0.8, d.y - d.r, 1.6, d.r * 2); }
    else if (d.s === 'tekst') { c.globalAlpha = Math.min(1, 2 * (1 - p)); c.font = `800 ${d.r}px system-ui`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(d.tekst, d.x, d.y); c.fillStyle = d.kl; c.fillText(d.tekst, d.x, d.y); }
    c.globalAlpha = 1;
  }
}
/** Lucht en water die bewegen: vuurvliegjes en mist (nacht), wolkenschaduw (berg), branding langs de zee. */
function tekenLucht(z) {
  const { c, tt } = z;
  const thema = B.KAARTEN[S.kaart].thema;
  if (thema === 'nacht') nachtLucht(c, tt);
  if (thema === 'berg') for (let i = 0; i < 3; i++) { const x = ((tt * 18 + i * 420) % (B.W + 500)) - 250, y = 100 + i * 170; c.fillStyle = 'rgba(30,40,60,.10)'; for (const [dx, dy, r] of [[0, 0, 60], [50, 10, 45], [-45, 12, 40], [20, -20, 38]]) { c.beginPath(); c.ellipse(x + dx, y + dy, r * 1.3, r * 0.6, 0, 0, 7); c.fill(); } }
  for (const z of B.deco(S.kaart)) if (z.s === 'zee') branding(c, z, tt);
}
/** Vuurvliegjes en mistbanken op de nachtkaart. */
function nachtLucht(c, tt) {
  for (let i = 0; i < 26; i++) { const x = (i * 137.5 + Math.sin(tt * 0.4 + i) * 40) % B.W, y = (i * 71.3 + Math.cos(tt * 0.5 + i * 1.7) * 30 + 540) % B.H, a = 0.4 + Math.sin(tt * 3 + i) * 0.4; c.fillStyle = `rgba(220,255,140,${Math.max(0, a)})`; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); c.fillStyle = `rgba(220,255,140,${Math.max(0, a) * 0.2})`; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
  for (let i = 0; i < 4; i++) { const x = ((tt * 12 + i * 300) % (B.W + 400)) - 200, y = 90 + i * 120, gr = c.createRadialGradient(x, y, 10, x, y, 170); gr.addColorStop(0, 'rgba(200,215,235,.16)'); gr.addColorStop(1, 'rgba(200,215,235,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, 190, 80, 0, 0, 7); c.fill(); }
}
/** Golfjes die op de kust van een zee breken. */
function branding(c, z, tt) {
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath();
  const n = z.kant === 'onder' || z.kant === 'boven' ? B.W : B.H;
  for (let a = 0; a <= n; a += 8) { const k = B.kust(z, a) - 8 - (Math.sin(tt * 1.6 + a / 60) + 1) * 4; const [x, y] = z.kant === 'onder' ? [a, B.H - k] : z.kant === 'boven' ? [a, k] : z.kant === 'links' ? [k, a] : [B.W - k, a]; a ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
}
/** De golfaankondiging in het midden van het scherm. */
function tekenBanner(z) {
  const { c, dt } = z;
  if (!banner) return;
  banner.t += dt; const p = banner.t / 1.8;
  if (p >= 1) banner = null;
  else {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = p < 0.15 ? p / 0.15 : p > 0.7 ? (1 - p) / 0.3 : 1, sc = 1 + (p < 0.15 ? (0.15 - p) * 2 : 0);
    c.globalAlpha = a; c.textAlign = 'center'; c.font = `800 ${Math.round(Math.min(46, sw / 11) * sc)}px "Bricolage Grotesque",system-ui,sans-serif`;
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(banner.tekst, sw / 2, sh * 0.42); c.fillStyle = banner.kl || '#ffe08a'; c.fillText(banner.tekst, sw / 2, sh * 0.42);
    if (banner.sub) { c.font = '700 16px system-ui'; c.lineWidth = 4; c.strokeText(banner.sub, sw / 2, sh * 0.42 + 28); c.fillStyle = '#fff'; c.fillText(banner.sub, sw / 2, sh * 0.42 + 28); }
    c.globalAlpha = 1;
  }
}
/** Het bereik van de gekozen toren (niet bij torens die overal bij kunnen). */
function selRing(z) {
  const { c, tt, sel } = z;
  if (sel && sel.st.bereik < 1000) bereikRing(c, sel.x, sel.y, sel.st.bereik, tt);
}
/** Het landschap, en het groen/rode raster als je aan het kiezen bent. */
function tekenOndergrond(c, tt) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  const scherp = inzoom() && bgScherp && bgScherp.schaal === schaal && bgScherp.ox === ox && bgScherp.oy === oy, z = cam.z;
  if (scherp) c.drawImage(bgScherp.c, 0, 0);
  if (inzoom()) c.setTransform(z, 0, 0, z, (ox - basis.ox * z) * dpr, (oy - basis.oy * z) * dpr);
  if (!scherp) c.drawImage(bg, 0, 0);
  const kiezen = !!(plek || kies || bouwStand || sleepBeeld || verplaatsToren);
  if (kiezen) { c.globalAlpha = 0.75 + Math.sin(tt * 4) * 0.2; c.drawImage(magLaag(), 0, 0); c.globalAlpha = 1; }
}
function teken(dt) {
  if (!cv || !bg) return;
  const f = schaal * dpr, c = cx, tt = performance.now() / 1000, stil = pauze || !!blad;
  const ds = stil ? 0 : dt * Math.max(1, snel * 0.7);
  tekenOndergrond(c, tt);
  c.setTransform(f, 0, 0, f, ox * dpr, oy * dpr);
  const sel = gekozen && S.torens.includes(gekozen) ? gekozen : null;   // de gekozen toren
  const z = { c, tt, dt, ds, stil, sel };
  tekenMolens(z);
  selRing(z);
  tekenRingen(z);
  tekenPlassen(z);
  tekenVallen(z);
  // torens (van achter naar voor)
  for (const t of S.torens.slice().sort((a, b) => a.y - b.y)) tekenToren(c, t, tt);
  torenSymbolen(z);
  tekenBouwVoorbeeld(z);
  volgVijanden(z);
  tekenVijanden(z);
  tekenSchepen(z);
  tekenRichten(z);
  tekenGriffioenen(z);
  for (const k of S.kogels) tekenKogel(z, k);
  tekenEffecten(z);
  tekenDeeltjes(z);
  tekenLucht(z);
  tekenVlag(c, tt);
  tekenBanner(z);
}
