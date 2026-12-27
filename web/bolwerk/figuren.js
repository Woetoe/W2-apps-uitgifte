// bolwerk: torens, vijanden en bereikringen tekenen. Hoort bij tekenen.js (de lagen) en pagina.js.
'use strict';
/* global B, deeltje, PADKL, SLIJM, tekenSprite, tint -- namen uit pagina.js en tekenen.js */
/* exported bereikRing, tekenToren, tekenVijand */
const SPIEGEL = { rat: 1 };   // emoji's die naar links kijken: draaien als ze naar rechts lopen
function bereikRing(c, x, y, r, tt) {
  const gr = c.createRadialGradient(x, y, r * 0.2, x, y, r);
  gr.addColorStop(0, 'rgba(255,255,255,.04)'); gr.addColorStop(1, 'rgba(255,255,255,.16)');
  c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.setLineDash([8, 6]); c.lineDashOffset = -tt * 10; c.stroke(); c.setLineDash([]);
}
function tekenToren(c, t, tt) {
  const T = B.TORENS[t.soort], niveau = Math.max(...t.up), x = t.x, y = t.y;
  if (BIJZONDER[T.terrein]) return tekenBijzonder(c, t, T, niveau, tt);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + 7, 18, 9, 0, 0, 7); c.fill();
  if (niveau >= 5) torenGloed(c, x, y, tt);
  torenVoet(c, x, y);
  torenKap(c, t, niveau);
  if (!T.geenAanval && !(t.st && t.st.golf)) torenWapen(c, t, tt);
  if (t.soort === 'tovenaar') { const gl = 0.5 + Math.sin(tt * 3 + t.id) * 0.25, gr = c.createRadialGradient(x, y - 4, 2, x, y - 4, 26); gr.addColorStop(0, `rgba(200,140,255,${gl * 0.5})`); gr.addColorStop(1, 'rgba(140,60,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y - 4, 26, 0, 7); c.fill(); }
  tekenSprite(T.e, x, y - 3, 21);
  torenVlaggen(c, t, x, y);
  if (niveau >= 5) kroon(c, x, y - 15);
}
/** Het wapen draait mee met de toren. */
function torenWapen(c, t, tt) {
  const x = t.x, y = t.y, cs = Math.cos(t.hoek || 0), sn = Math.sin(t.hoek || 0);
  (WAPEN[t.soort] || WAPEN.anders)(c, { x, y, cs, sn, tt, t });
}
/** Gouden gloed onder een toren die een pad helemaal heeft. */
function torenGloed(c, x, y, tt) { const gl = 0.35 + Math.sin(tt * 3 + x) * 0.15; c.fillStyle = `rgba(255,210,80,${gl})`; c.beginPath(); c.arc(x, y + 1, 21, 0, 7); c.fill(); }
/** Kroontje boven een toren die een pad helemaal heeft (ky = onderkant). */
function kroon(c, x, ky) { c.fillStyle = '#ffd866'; c.beginPath(); c.moveTo(x - 6, ky); c.lineTo(x - 6, ky - 6); c.lineTo(x - 3, ky - 3); c.lineTo(x, ky - 8); c.lineTo(x + 3, ky - 3); c.lineTo(x + 6, ky - 6); c.lineTo(x + 6, ky); c.fill(); }
/** Gekleurde kap in de kleur van de toren; zilver/goud bij hogere stappen. */
function torenKap(c, t, niveau) {
  const T = B.TORENS[t.soort], x = t.x, y = t.y;
  c.fillStyle = tint(T.kl, -0.1); c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fill();
  c.fillStyle = tint(T.kl, 0.25); c.beginPath(); c.arc(x - 3, y - 3, 6, 0, 7); c.fill();
  c.strokeStyle = niveau >= 5 ? '#ffd866' : niveau >= 3 ? '#eef0f6' : tint(T.kl, -0.4); c.lineWidth = niveau >= 3 ? 2.6 : 1.6; c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.stroke();
}
/** Stenen voet met kantelen. */
function torenVoet(c, x, y) {
  const gr = c.createLinearGradient(x - 16, y - 16, x + 16, y + 16); gr.addColorStop(0, '#d2d4da'); gr.addColorStop(1, '#7c7e88');
  c.fillStyle = gr; c.beginPath(); c.arc(x, y + 2, 16, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(x, y + 2, 11, 0.2, Math.PI - 0.2); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2; c.fillStyle = i % 2 ? '#b0b2ba' : '#9a9ca6'; c.beginPath(); c.arc(x + Math.cos(a) * 14, y + 2 + Math.sin(a) * 14, 3, 0, 7); c.fill(); }
}
/** Vlaggetjes per pad onder de toren: hoe ver je erin bent. */
function torenVlaggen(c, t, x, y) {
  for (let p = 0; p < 3; p++) if (t.up[p] > 0) {
    const bx = x - 12 + p * 12, by = y + 14;
    c.fillStyle = PADKL[p]; c.beginPath(); c.roundRect(bx - 4.5, by, 9, 5.5, 2); c.fill();
    c.fillStyle = '#10140f'; c.font = '800 5.5px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(t.up[p]), bx, by + 3); c.textBaseline = 'alphabetic';
  }
}
/** Het wapen op een stenen toren, per soort; draait mee met t.hoek. */
const WAPEN = {
  kanon(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#2a2a30'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cs * 19, y + sn * 19); c.stroke(); c.strokeStyle = '#4a4a52'; c.lineWidth = 3; c.stroke(); },
  ballista(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#5a3a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - cs * 4, y - sn * 4); c.lineTo(x + cs * 22, y + sn * 22); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x + cs * 6 - sn * 11, y + sn * 6 + cs * 11); c.quadraticCurveTo(x + cs * 13, y + sn * 13, x + cs * 6 + sn * 11, y + sn * 6 - cs * 11); c.stroke(); },
  raket(c, w) { const { x, y, cs, sn } = w; for (const z of [-1, 1]) { c.strokeStyle = '#3a3a40'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - sn * 4 * z, y + cs * 4 * z); c.lineTo(x + cs * 16 - sn * 4 * z, y + sn * 16 + cs * 4 * z); c.stroke(); c.fillStyle = '#e04a2a'; c.beginPath(); c.arc(x + cs * 16 - sn * 4 * z, y + sn * 16 + cs * 4 * z, 2.4, 0, 7); c.fill(); } },
  repeteer(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#4a3420'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - cs * 4, y - sn * 4); c.lineTo(x + cs * 20, y + sn * 20); c.stroke(); c.strokeStyle = '#8a8a94'; c.lineWidth = 2; for (const z of [-1, 1]) { c.beginPath(); c.moveTo(x + cs * 8, y + sn * 8); c.lineTo(x + cs * 4 - sn * 12 * z, y + sn * 4 + cs * 12 * z); c.stroke(); } c.fillStyle = '#c8a050'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); },
  magier(c, w) { const { x, y, cs, sn, tt, t } = w; c.strokeStyle = '#5a3a1a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + cs * 4, y + sn * 4); c.lineTo(x + cs * 17, y + sn * 17); c.stroke(); const gl = 0.6 + Math.sin(tt * 5 + (t.id || 0)) * 0.3, ox2 = x + cs * 19, oy2 = y + sn * 19, gr = c.createRadialGradient(ox2, oy2, 0.5, ox2, oy2, 7); gr.addColorStop(0, `rgba(240,220,255,${gl})`); gr.addColorStop(0.5, `rgba(170,90,255,${gl})`); gr.addColorStop(1, 'rgba(120,40,220,0)'); c.fillStyle = gr; c.beginPath(); c.arc(ox2, oy2, 7, 0, 7); c.fill(); },
  valstrik(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#5a5a62'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cs * 14, y + sn * 14); c.stroke(); c.fillStyle = '#8a8a94'; c.beginPath(); c.arc(x + cs * 15, y + sn * 15, 3.5, 0, 7); c.fill(); },
  boog(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#7a5226'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + cs * 9 - sn * 9, y + sn * 9 + cs * 9); c.quadraticCurveTo(x + cs * 19, y + sn * 19, x + cs * 9 + sn * 9, y + sn * 9 - cs * 9); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + cs * 9 - sn * 9, y + sn * 9 + cs * 9); c.lineTo(x + cs * 9 + sn * 9, y + sn * 9 - cs * 9); c.stroke(); },
  anders(c, w) { const { x, y, cs, sn } = w; c.strokeStyle = '#4a3a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cs * 17, y + sn * 17); c.stroke(); },
};
/** Griffioennest, Kraken, Vulkaan, Woudloper en Torenwacht: eigen vorm in plaats van een stenen toren (per terrein). */
const BIJZONDER = {
  bos(c, t, T) {   // hut van takken en bladeren tussen de bomen; de woudloper gluurt eruit
    const x = t.x, y = t.y;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + 8, 17, 7, 0, 0, 7); c.fill();
    for (const [dx, dy, r, kl] of [[-9, 2, 9, '#2f6a28'], [9, 3, 9, '#2a5e24'], [0, -6, 11, '#3a7a30'], [-4, 5, 8, '#357028'], [5, -1, 8, '#41863a']]) { c.fillStyle = kl; c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x - 3, y - 9, 5, 0, 7); c.fill();
    c.fillStyle = '#2a1a0a'; c.beginPath(); c.ellipse(x, y + 1, 7, 5, 0, 0, 7); c.fill();
    const cs = Math.cos(t.hoek || 0), sn = Math.sin(t.hoek || 0);
    c.strokeStyle = '#7a5226'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + cs * 6 - sn * 7, y + sn * 6 + cs * 7); c.quadraticCurveTo(x + cs * 15, y + sn * 15, x + cs * 6 + sn * 7, y + sn * 6 - cs * 7); c.stroke();
    tekenSprite(T.e, x, y - 2, 15);
  },
  hoog(c, t) {   // houten wachttoren met een dakje, hoog op de rots
    const x = t.x, y = t.y;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 4, y + 9, 15, 6, 0, 0, 7); c.fill();
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 2.4; for (const dx of [-8, 8]) { c.beginPath(); c.moveTo(x + dx, y + 9); c.lineTo(x + dx * 0.6, y - 8); c.stroke(); }
    c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 7, y + 4); c.lineTo(x + 6, y - 4); c.moveTo(x + 7, y + 4); c.lineTo(x - 6, y - 4); c.stroke();
    c.fillStyle = '#8a5a2a'; c.fillRect(x - 10, y - 12, 20, 6); c.fillStyle = '#6a4220'; c.fillRect(x - 10, y - 7, 20, 2);
    c.fillStyle = '#a8342a'; c.beginPath(); c.moveTo(x - 13, y - 12); c.lineTo(x, y - 24); c.lineTo(x + 13, y - 12); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x - 13, y - 12); c.lineTo(x, y - 24); c.lineTo(x - 2, y - 12); c.fill();
    tekenSprite('💂', x, y - 12, 11);
  },
  lucht(c, t) {   // nest van takken met eieren; de griffioenen vliegen zelf rond
    const x = t.x, y = t.y;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + 3, y + 7, 17, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#6a4a26'; c.beginPath(); c.ellipse(x, y + 2, 16, 9, 0, 0, 7); c.fill();
    c.strokeStyle = '#a8783a'; c.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; c.beginPath(); c.moveTo(x + Math.cos(a) * 9, y + 2 + Math.sin(a) * 5); c.lineTo(x + Math.cos(a + 0.6) * 17, y + 2 + Math.sin(a + 0.6) * 9.5); c.stroke(); }
    c.fillStyle = '#3a2812'; c.beginPath(); c.ellipse(x, y, 9, 4.5, 0, 0, 7); c.fill();
    for (const [dx, dy] of [[-3.5, -1], [3, -1.5], [0, 1]]) { c.fillStyle = '#f4ecd8'; c.beginPath(); c.ellipse(x + dx, y + dy, 2.8, 3.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(150,110,60,.5)'; c.beginPath(); c.arc(x + dx + 0.8, y + dy - 0.8, 0.7, 0, 7); c.fill(); }
  },
  water(c, t, T, tt) {   // kop van de kraken boven water, met kringen
    const x = t.x, y = t.y;
    for (let i = 0; i < 2; i++) { const p = (tt * 0.6 + i * 0.5) % 1; c.strokeStyle = `rgba(230,245,255,${0.6 * (1 - p)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + 6, 12 + p * 12, 5 + p * 5, 0, 0, 7); c.stroke(); }
    c.fillStyle = 'rgba(20,40,80,.35)'; c.beginPath(); c.ellipse(x, y + 6, 14, 6, 0, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + tt * 0.8, bx = x + Math.cos(a) * 13, by = y + 6 + Math.sin(a) * 5; c.strokeStyle = '#7a4aa8'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(a) * 6, by - 8, bx + Math.cos(a + 1) * 4, by - 12 + Math.sin(tt * 3 + i) * 2); c.stroke(); c.lineCap = 'butt'; }
    tekenSprite(T.e, x, y - 2 + Math.sin(tt * 2 + t.id) * 1.5, 24);
  },
  lava(c, t, T, tt) {   // vulkaan: kegel van zwart gesteente met gloeiende krater
    const x = t.x, y = t.y;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + 8, 18, 7, 0, 0, 7); c.fill();
    const gr = c.createLinearGradient(x - 16, 0, x + 16, 0); gr.addColorStop(0, '#4a3a3a'); gr.addColorStop(1, '#1c1414');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 18, y + 8); c.lineTo(x - 6, y - 12); c.lineTo(x + 6, y - 12); c.lineTo(x + 18, y + 8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,120,40,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 3, y - 11); c.lineTo(x - 6, y - 2); c.lineTo(x - 9, y + 6); c.moveTo(x + 4, y - 11); c.lineTo(x + 7, y); c.stroke();
    const gl = 0.7 + Math.sin(tt * 5 + t.id) * 0.3, kr = c.createRadialGradient(x, y - 12, 1, x, y - 12, 9);
    kr.addColorStop(0, `rgba(255,240,140,${gl})`); kr.addColorStop(0.6, `rgba(255,110,30,${gl})`); kr.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = kr; c.beginPath(); c.ellipse(x, y - 12, 9, 4, 0, 0, 7); c.fill();
    if (Math.random() < 0.05) deeltje({ s: 'rook', x: x + (Math.random() - 0.5) * 4, y: y - 14, vy: -16, r: 3, dur: 1.1, kl: 'rgba(120,110,110,1)' });

  },
};
/** Een toren met een eigen vorm, met gloed, vlaggetjes en kroontje zoals een stenen toren. */
function tekenBijzonder(c, t, T, niveau, tt) {
  const x = t.x, y = t.y;
  if (niveau >= 5) torenGloed(c, x, y, tt);
  BIJZONDER[T.terrein](c, t, T, tt);
  torenVlaggen(c, t, x, y);
  if (niveau >= 5) kroon(c, x, y - (T.terrein === 'lava' ? 20 : 17));
}
function tekenVijand(c, e, v, tt) {
  const V = B.VIJANDEN[e.v], r = V.r, vl = V.vliegt;
  const stap = v ? v.stap : 0, dir = v ? v.dir : 1;
  const bob = vl ? Math.sin(tt * 8 + e.id) * 3 - 6 : -Math.abs(Math.sin(stap * 0.22)) * (r * 0.22);
  const wieg = vl ? 0 : Math.sin(stap * 0.22) * 0.12;
  vijandOnder(c, e, bob, tt);
  if (SLIJM[e.v]) tekenSlijm(c, e, stap, dir);
  else vijandLijf(c, e, { bob, wieg, dir });
  if (v && v.flits > 0) { c.fillStyle = `rgba(255,255,255,${v.flits / 0.12 * 0.55})`; c.beginPath(); c.arc(e.x, e.y + bob, r * 0.95, 0, 7); c.fill(); }
  vijandVuurEnSterren(c, e, bob, tt);
  if (e.hp < e.max || V.baas) levensBalk(c, e, v, bob);
}
/** Onder de vijand: schaduw, rode gloed bij een baas, ijskring als hij afgeremd is. */
function vijandOnder(c, e, bob, tt) {
  const V = B.VIJANDEN[e.v], r = V.r, vl = V.vliegt;
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(e.x, e.y + (vl ? 14 : r * 0.7), r * (vl ? 0.6 : 0.85), r * 0.3, 0, 0, 7); c.fill();
  if (V.baas) { const a = 0.22 + Math.sin(tt * 4) * 0.08; c.fillStyle = `rgba(255,60,40,${a})`; c.beginPath(); c.arc(e.x, e.y + bob, r + 8 + Math.sin(tt * 4) * 2, 0, 7); c.fill(); }
  if (e.traag < 1 && e.traagT > 0) { c.fillStyle = 'rgba(160,220,255,.35)'; c.beginPath(); c.arc(e.x, e.y + bob, r + 4, 0, 7); c.fill(); c.strokeStyle = 'rgba(230,248,255,.8)'; c.lineWidth = 1.2; c.stroke(); }
}
/** Een vijand als emoji (ridder en golem met een schild of steen erachter); w = { bob, wieg, dir }. */
function vijandLijf(c, e, w) {
  const V = B.VIJANDEN[e.v], r = V.r;
  c.save(); c.translate(e.x, e.y + w.bob); c.rotate(w.wieg);
  if (e.v === 'ridder') { c.fillStyle = '#3a3a46'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#c8cad4'; c.lineWidth = 2; c.stroke(); }
  if (e.v === 'golem') { c.fillStyle = '#6a6a70'; c.beginPath(); c.arc(0, 2, r * 0.95, 0, 7); c.fill(); }
  tekenSprite(V.e, 0, 0, r * 2.1, SPIEGEL[e.v] && w.dir > 0);
  c.restore();
}
/** Vlammetjes als hij brandt, sterretjes als hij verdoofd is. */
function vijandVuurEnSterren(c, e, bob, tt) {
  const r = B.VIJANDEN[e.v].r;
  if (e.brandT > 0) for (let i = 0; i < 3; i++) { const fx = e.x - r * 0.5 + ((tt * 37 + i * 13) % 1) * r, fy = e.y + bob - ((tt * 3 + i * 0.33) % 1) * r; c.fillStyle = i % 2 ? 'rgba(255,200,60,.9)' : 'rgba(255,110,30,.9)'; c.beginPath(); c.ellipse(fx, fy, 2.4, 3.6, 0, 0, 7); c.fill(); }
  if (e.natT > 0) for (let i = 0; i < 3; i++) { const v = (tt * 1.6 + i * 0.33) % 1; c.fillStyle = `rgba(110,190,255,${0.95 - v * 0.7})`; c.beginPath(); c.ellipse(e.x + (i - 1) * r * 0.6, e.y + bob - r * 0.5 + v * r * 1.4, 1.7, 2.6, 0, 0, 7); c.fill(); }
  if (e.verdoof > 0) { c.fillStyle = '#ffe36a'; for (let i = 0; i < 3; i++) { const h = tt * 5 + i * 2.1; c.beginPath(); c.arc(e.x + Math.cos(h) * r * 0.8, e.y - r - 3 + Math.sin(h) * 3 + bob, 2, 0, 7); c.fill(); } }
}
/** Slijmpje: zelf getekend in plaats van een emoji. */
function tekenSlijm(c, e, stap, dir) {
    const [kl, rr] = SLIJM[e.v], sq = 1 + Math.sin(stap * 0.25 + e.id) * 0.12;
    const gr = c.createRadialGradient(e.x - rr * 0.3, e.y - rr * 0.3, 1, e.x, e.y, rr * 1.2); gr.addColorStop(0, tint(kl, 0.35)); gr.addColorStop(1, tint(kl, -0.2));
    c.fillStyle = gr; c.beginPath(); c.ellipse(e.x, e.y + rr * 0.2, rr * sq, rr * (2 - sq) * 0.85, 0, Math.PI, 0); c.lineTo(e.x + rr * sq, e.y + rr * 0.5); c.quadraticCurveTo(e.x, e.y + rr * 0.7, e.x - rr * sq, e.y + rr * 0.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(e.x - rr * 0.35, e.y - rr * 0.3, rr * 0.25, rr * 0.14, -0.5, 0, 7); c.fill();
    const ex = dir * rr * 0.08;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(e.x - rr * 0.3 + ex, e.y, rr * 0.22, 0, 7); c.arc(e.x + rr * 0.3 + ex, e.y, rr * 0.22, 0, 7); c.fill();
    c.fillStyle = '#123'; c.beginPath(); c.arc(e.x - rr * 0.27 + ex * 2, e.y, rr * 0.11, 0, 7); c.arc(e.x + rr * 0.33 + ex * 2, e.y, rr * 0.11, 0, 7); c.fill();
}
/** Levensbalk boven een vijand (met naam bij een baas). */
function levensBalk(c, e, v, bob) {
  const V = B.VIJANDEN[e.v], r = V.r, vl = V.vliegt;
    const w = V.baas ? 64 : Math.max(20, r * 2), hh = V.baas ? 6 : 4, y = e.y - r - (vl ? 12 : 9) + bob, frac = Math.max(0, e.hp / e.max), achter = v ? Math.max(frac, v.achter / e.max) : frac;
    c.fillStyle = 'rgba(0,0,0,.65)'; c.beginPath(); c.roundRect(e.x - w / 2 - 1, y - 1, w + 2, hh + 2, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(e.x - w / 2, y, w * achter, hh);
    c.fillStyle = frac > 0.6 ? '#7fd66a' : frac > 0.3 ? '#f0c24a' : '#ef5a46'; c.fillRect(e.x - w / 2, y, w * frac, hh);
    if (V.baas) { c.font = '800 9px system-ui'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(V.naam, e.x, y - 3); c.fillStyle = '#ffd0c0'; c.fillText(V.naam, e.x, y - 3); }
}
