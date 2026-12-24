/* W2 Apps — Aetherium: de kaarttekeningen (december 2026). Alles eigen ontwerp, niets van buiten.

   Elke kaart wordt als SVG opgebouwd uit lagen:
     1. achtergrond van het rijk (lucht, motief: vlammen, bellen, bladeren, bergen, wolken, sneeuw, sterren of stralen)
     2. de aetherring (vaste stijl van het spel: een gloeiende ring met runestreepjes achter elk wezen)
     3. het wezen zelf: een vorm (draak, vogel, kolos …) met eigen kleuren, kenmerken (hoorns, vleugels, staart,
        stekels, ogen, kroon) en verlopen, glans en details; welke kenmerken volgt vast uit de naam van de kaart
     4. het kaartframe met de zeldzaamheid (brons, zilver, goud, aether, sterren) en stipjes voor het niveau.
   De vier getallen zet de pagina er zelf overheen (dan kan de kleur van de eigenaar mee).

   AetherKunst.svg(kaart) → SVG-tekst (viewBox 0 0 100 125). De pagina maakt er één keer per kaart een plaatje van
   (blob-adres), zodat een kaart maar één keer getekend wordt. In node: module.exports (tests). */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- hulpjes
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const f = x => +x.toFixed(1);
  const hsl = (h, s, l, a) => (a == null ? `hsl(${f(((h % 360) + 360) % 360)},${f(s)}%,${f(Math.max(0, Math.min(100, l)))}%)` : `hsla(${f(((h % 360) + 360) % 360)},${f(s)}%,${f(Math.max(0, Math.min(100, l)))}%,${a})`);
  const heeft = (naam, ...w) => w.some(x => naam.includes(x));

  // ---------------------------------------------------------------- rijken en zeldzaamheid
  const RIJK = {
    v: { lucht: ['#5a1a0a', '#2a0a05', '#120302'], ring: '#ffb347', hues: [8, 22, 36, 352], s: [72, 92], l: [44, 54], gloed: '#ffe07a' },
    w: { lucht: ['#0f4d70', '#072a42', '#020d17'], ring: '#5fe0ff', hues: [186, 200, 172, 214], s: [55, 78], l: [38, 50], gloed: '#a6f6ff' },
    b: { lucht: ['#2d5a24', '#133018', '#050f07'], ring: '#b6f06a', hues: [96, 122, 80, 32], s: [40, 62], l: [34, 46], gloed: '#eaff8a' },
    s: { lucht: ['#8a4e36', '#3e2026', '#140a0c'], ring: '#ffc46b', hues: [32, 14, 44, 205, 160], s: [22, 46], l: [40, 54], gloed: '#ffd27a' },
    l: { lucht: ['#3d63a8', '#1a2f61', '#080f26'], ring: '#d6ebff', hues: [212, 228, 196, 48], s: [45, 72], l: [50, 62], gloed: '#fff27a' },
    i: { lucht: ['#a9dcf0', '#4f8db3', '#173a57'], ring: '#ffffff', hues: [196, 206, 186, 222], s: [42, 66], l: [66, 78], gloed: '#e8fdff' },
    n: { lucht: ['#3a1f5c', '#1a0c2e', '#06020c'], ring: '#c48bff', hues: [270, 286, 254, 322], s: [34, 56], l: [28, 40], gloed: '#ec9bff' },
    e: { lucht: ['#6b5418', '#33270a', '#120c02'], ring: '#ffe58a', hues: [46, 38, 54, 300], s: [64, 86], l: [56, 66], gloed: '#fff7c8' }
  };
  const TIER = [
    { naam: 'brons', st: ['#ffd9a8', '#c27a3a', '#6a3a14', '#3a1d08'] },
    { naam: 'zilver', st: ['#ffffff', '#c9d2dc', '#7b8794', '#3a424c'] },
    { naam: 'goud', st: ['#fff4c0', '#f0bf3c', '#a56d0c', '#4e3104'] },
    { naam: 'aether', st: ['#f6e6ff', '#b388ff', '#5a33b0', '#24104d'] },
    { naam: 'sterren', st: ['#fff2b8', '#ff9fd6', '#8fdcff', '#4a2c8a'] }
  ];
  const tierVan = n => Math.min(4, Math.floor((n - 1) / 4));

  // ---------------------------------------------------------------- tekenstukjes (met kleuren uit c)
  /** Een buis langs een pad: omlijning, kleur en een glansstreep (staarten, nekken, tentakels, poten). */
  function buis(c, d, w, kleur, glans) {
    return `<path d="${d}" fill="none" stroke="${c.o}" stroke-width="${f(w + 2.2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${kleur || c.b}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      (glans === false ? '' : `<path d="${d}" fill="none" stroke="${c.l}" stroke-width="${f(Math.max(0.8, w * 0.3))}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(${f(-w * 0.18)},${f(-w * 0.2)})"/>`);
  }
  /** Schubben/banden langs een buis. */
  const banden = (c, d, w) => `<path d="${d}" fill="none" stroke="${c.d}" stroke-width="${f(w * 0.82)}" stroke-dasharray="1 ${f(Math.max(2.2, w * 0.5))}" opacity=".45"/>`;
  /** Een gloeiend oog. soort: 'rond' | 'spleet' | 'gloei' */
  function oog(c, x, y, r, soort) {
    const s = soort || c.oog;
    let o = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.3)}" fill="url(#g)" opacity=".55"/>`;
    if (s === 'gloei') return o + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.75)}" fill="${c.a}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.35)}" fill="#fff"/>`;
    o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${s === 'spleet' ? c.a : '#fffdf4'}" stroke="${c.o}" stroke-width=".7"/>`;
    o += s === 'spleet' ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.26)}" ry="${f(r * 0.85)}" fill="#120a06"/>`
      : `<circle cx="${f(x + r * 0.12)}" cy="${f(y + r * 0.1)}" r="${f(r * 0.62)}" fill="${c.iris}"/><circle cx="${f(x + r * 0.15)}" cy="${f(y + r * 0.12)}" r="${f(r * 0.32)}" fill="#120a06"/>`;
    return o + `<circle cx="${f(x - r * 0.32)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.3)}" fill="#fff"/>`;
  }
  /** Hoorns op (x, y) — beide kanten, spiegelbeeld om midden mx. */
  function hoorns(c, x, y, mx, soort, maat) {
    const m = maat || 1, d = x - mx;
    const een = sx => {
      const X = mx + d * sx;
      let p;
      if (soort === 'ram') { const d = `M${f(X)} ${f(y)}c${f(sx * 5 * m)} ${f(-7 * m)} ${f(sx * 15 * m)} ${f(-5 * m)} ${f(sx * 14 * m)} ${f(4 * m)}c${f(-sx * 0.5 * m)} ${f(5 * m)} ${f(-sx * 7 * m)} ${f(6 * m)} ${f(-sx * 7.5 * m)} ${f(1 * m)}c${f(-sx * 0.3 * m)} ${f(-2.5 * m)} ${f(sx * 2.6 * m)} ${f(-3.2 * m)} ${f(sx * 3.4 * m)} ${f(-1 * m)}`; return `<path d="${d}" fill="none" stroke="${c.o}" stroke-width="${f(4.6 * m)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#ho)" stroke-width="${f(2.8 * m)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.o}" stroke-width="${f(2.8 * m)}" stroke-dasharray="${f(0.6 * m)} ${f(2.2 * m)}" opacity=".35"/>`; }
      else if (soort === 'gewei') return `<path d="M${f(X)} ${f(y)}l${f(sx * 4 * m)} ${f(-9 * m)}l${f(sx * 5 * m)} ${f(-6 * m)}M${f(X + sx * 3 * m)} ${f(y - 6 * m)}l${f(sx * 6 * m)} ${f(-1 * m)}M${f(X + sx * 4 * m)} ${f(y - 9 * m)}l${f(-sx * 1 * m)} ${f(-7 * m)}" fill="none" stroke="${c.o}" stroke-width="${f(3.4 * m)}" stroke-linecap="round"/><path d="M${f(X)} ${f(y)}l${f(sx * 4 * m)} ${f(-9 * m)}l${f(sx * 5 * m)} ${f(-6 * m)}M${f(X + sx * 3 * m)} ${f(y - 6 * m)}l${f(sx * 6 * m)} ${f(-1 * m)}M${f(X + sx * 4 * m)} ${f(y - 9 * m)}l${f(-sx * 1 * m)} ${f(-7 * m)}" fill="none" stroke="url(#ho)" stroke-width="${f(1.8 * m)}" stroke-linecap="round"/>`;
      else if (soort === 'kristal') p = `M${f(X - sx * 2 * m)} ${f(y)}l${f(sx * 2 * m)} ${f(-14 * m)}l${f(sx * 3 * m)} ${f(3 * m)}l${f(sx * 1 * m)} ${f(11 * m)}z`;
      else p = `M${f(X - sx * 2.5 * m)} ${f(y)}q${f(sx * 1 * m)} ${f(-10 * m)} ${f(sx * 9 * m)} ${f(-15 * m)}q${f(-sx * 3 * m)} ${f(8 * m)} ${f(-sx * 3 * m)} ${f(15 * m)}z`;
      return `<path d="${p}" fill="url(#ho)" stroke="${c.o}" stroke-width=".9" stroke-linejoin="round"/>`;
    };
    return een(-1) + een(1);
  }
  /** Rij stekels langs een lijst punten (elk [x, y, hoek in graden]). */
  const stekels = (c, pts, l) => pts.map(([x, y, a]) => { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), px = -dy, py = dx, L = l || 5; return `<path d="M${f(x + px * 2.2)} ${f(y + py * 2.2)}L${f(x + dx * L)} ${f(y + dy * L)}L${f(x - px * 2.2)} ${f(y - py * 2.2)}z" fill="url(#ho)" stroke="${c.o}" stroke-width=".7" stroke-linejoin="round"/>`; }).join('');
  /** Vlekjes binnen een ellips. */
  function vlekken(c, cx, cy, rx, ry, aantal, kleur) {
    let s = '';
    for (let i = 0; i < aantal; i++) { const a = c.r() * Math.PI * 2, d = Math.sqrt(c.r()) * 0.75; s += `<ellipse cx="${f(cx + Math.cos(a) * rx * d)}" cy="${f(cy + Math.sin(a) * ry * d)}" rx="${f(1 + c.r() * 1.8)}" ry="${f(0.8 + c.r() * 1.4)}" fill="${kleur || c.d}" opacity=".5"/>`; }
    return s;
  }
  /** Kroon of halo boven (x, y). */
  function kroon(c, x, y, w) {
    const W = w || 12, h = W * 0.55;
    return `<path d="M${f(x - W / 2)} ${f(y)}l${f(W * 0.05)} ${f(-h)}l${f(W * 0.2)} ${f(h * 0.55)}l${f(W * 0.25)} ${f(-h * 0.9)}l${f(W * 0.25)} ${f(h * 0.9)}l${f(W * 0.2)} ${f(-h * 0.55)}l${f(W * 0.05)} ${f(h)}z" fill="url(#gd)" stroke="#4e3104" stroke-width=".7" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(y - h * 0.35)}" r="${f(W * 0.09)}" fill="${c.a}"/>`;
  }
  const glans = (x, y, rx, ry, rot) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" opacity=".28" transform="rotate(${rot || -25} ${f(x)} ${f(y)})"/>`;
  const rand = (c, extra) => (extra && extra.includes('stroke-width') ? extra : `stroke="${c.o}" stroke-width="1.1" ${extra || ''}`);
  const vorm = (c, d, fill, extra) => `<path d="${d}" fill="${fill || 'url(#h)'}" stroke-linejoin="round" ${rand(c, extra)}/>`;
  const ell = (c, x, y, rx, ry, fill, extra) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill || 'url(#h)'}" ${rand(c, extra)}/>`;
  const vlam = (x, y, w, h, kleur, op) => `<path d="M${f(x)} ${f(y)}c${f(-w * 0.6)} ${f(-h * 0.3)} ${f(-w * 0.2)} ${f(-h * 0.7)} 0 ${f(-h)}c${f(w * 0.05)} ${f(h * 0.3)} ${f(w * 0.5)} ${f(h * 0.4)} ${f(w * 0.45)} ${f(h * 0.7)}c0 ${f(h * 0.2)} ${f(-w * 0.2)} ${f(h * 0.3)} ${f(-w * 0.45)} ${f(h * 0.3)}z" fill="${kleur}" opacity="${op == null ? 1 : op}"/>`;

  /** Rijkeigen extraatje op een plek (staartpunt, kop): vlammetje, blad, kristal, vonk, sneeuwvlok … */
  function tooi(c, x, y, m) {
    const s = m || 1;
    switch (c.rijk) {
      case 'v': return vlam(x, y + 3 * s, 6 * s, 12 * s, '#ff7a1a') + vlam(x, y + 2 * s, 3.5 * s, 8 * s, '#ffe07a');
      case 'b': return `<path d="M${f(x)} ${f(y)}q${f(6 * s)} ${f(-6 * s)} ${f(12 * s)} ${f(-3 * s)}q${f(-4 * s)} ${f(7 * s)} ${f(-12 * s)} ${f(3 * s)}z" fill="#8fd14f" stroke="#1d3a0e" stroke-width=".7"/><path d="M${f(x)} ${f(y)}l${f(9 * s)} ${f(-3 * s)}" stroke="#1d3a0e" stroke-width=".5"/>`;
      case 's': case 'i': return `<path d="M${f(x - 3 * s)} ${f(y + 2 * s)}l${f(2 * s)} ${f(-11 * s)}l${f(3 * s)} ${f(-2 * s)}l${f(2.5 * s)} ${f(12 * s)}z" fill="${c.rijk === 'i' ? '#dff8ff' : c.a}" stroke="${c.o}" stroke-width=".7"/><path d="M${f(x - 1 * s)} ${f(y - 9 * s)}l${f(1 * s)} ${f(10 * s)}" stroke="#fff" stroke-width=".6" opacity=".7"/>`;
      case 'l': return `<path d="M${f(x)} ${f(y)}l${f(4 * s)} ${f(-6 * s)}l${f(-2 * s)} 0l${f(3 * s)} ${f(-6 * s)}l${f(-6 * s)} ${f(7 * s)}l${f(2.5 * s)} 0z" fill="#fff27a" stroke="#6b5a00" stroke-width=".5"/>`;
      case 'w': return `<circle cx="${f(x)}" cy="${f(y - 3 * s)}" r="${f(3 * s)}" fill="url(#g)"/><circle cx="${f(x + 3 * s)}" cy="${f(y - 8 * s)}" r="${f(1.6 * s)}" fill="none" stroke="#bff6ff" stroke-width=".6"/>`;
      case 'n': return `<path d="M${f(x)} ${f(y - 10 * s)}a${f(5 * s)} ${f(5 * s)} 0 1 0 ${f(5 * s)} ${f(6 * s)}a${f(4 * s)} ${f(4 * s)} 0 1 1 ${f(-5 * s)} ${f(-6 * s)}z" fill="#f0d8ff"/>`;
      default: return `<path d="M${f(x)} ${f(y - 11 * s)}l${f(1.6 * s)} ${f(4.4 * s)}l${f(4.4 * s)} ${f(1.6 * s)}l${f(-4.4 * s)} ${f(1.6 * s)}l${f(-1.6 * s)} ${f(4.4 * s)}l${f(-1.6 * s)} ${f(-4.4 * s)}l${f(-4.4 * s)} ${f(-1.6 * s)}l${f(4.4 * s)} ${f(-1.6 * s)}z" fill="#fff7c8"/>`;
    }
  }

  // ---------------------------------------------------------------- de vormen
  // Elk tekent een wezen rond (50, 66) met de grond op y ≈ 100. c = kleuren, toeval en kenmerken.
  const V = {};

  V.kn = c => {                     // knager: rond, grote oren, staart
    const r = c.r, oor = c.k(['rond', 'lang', 'punt']), bx = 50;
    let s = '';
    // staart
    if (c.k([0, 1])) s += buis(c, `M62 92C80 94 86 78 78 66C74 60 66 64 70 70`, 5 + r() * 3);
    else s += vorm(c, 'M62 90C78 96 92 82 86 64C84 56 76 52 72 58C80 64 78 80 64 82z');
    if (c.extra) s += tooi(c, 72, 60, 0.8);
    s += ell(c, bx, 85, 19, 15);
    s += ell(c, bx, 89, 11, 9, 'url(#m)', 'stroke-width="0"');
    if (c.patroon) s += `<path d="M38 76q12 -6 24 0M36 82q14 -6 28 0" stroke="${c.d}" stroke-width="2" fill="none" opacity=".5"/>`;
    s += ell(c, 41, 99, 6, 3.4) + ell(c, 59, 99, 6, 3.4);
    // oren
    const oorP = sx => oor === 'rond' ? ell(c, bx + sx * 12, 49, 8, 8) + `<ellipse cx="${bx + sx * 12}" cy="49.5" rx="4.6" ry="4.6" fill="${c.roze}"/>`
      : oor === 'lang' ? `<g transform="rotate(${sx * 16} ${bx + sx * 7} 52)">${ell(c, bx + sx * 7, 38, 5, 15)}<ellipse cx="${bx + sx * 7}" cy="39" rx="2.6" ry="11" fill="${c.roze}"/></g>`
        : vorm(c, `M${bx + sx * 4} 52L${bx + sx * 15} 34L${bx + sx * 15} 56z`) + `<path d="M${bx + sx * 7} 51L${bx + sx * 13.5} 39L${bx + sx * 13.5} 53z" fill="${c.roze}"/>`;
    s += oorP(-1) + oorP(1);
    s += ell(c, bx, 63, 15, 14);
    s += glans(44, 56, 5, 2.5);
    if (c.hoorn) s += hoorns(c, 44, 51, bx, c.hoorn === 'gewei' ? 'gewei' : 'kristal', 0.6);
    s += `<circle cx="41" cy="68" r="3" fill="${c.roze}" opacity=".55"/><circle cx="59" cy="68" r="3" fill="${c.roze}" opacity=".55"/>`;
    s += oog(c, 44, 61, 3.8, 'rond') + oog(c, 56, 61, 3.8, 'rond');
    s += `<path d="M48 67h4l-2 2.4z" fill="${c.o}"/><path d="M50 69.4q-2 2.4 -4 1M50 69.4q2 2.4 4 1" stroke="${c.o}" stroke-width=".8" fill="none"/>`;
    s += `<path d="M40 67l-9 -1M40 69l-8 2M60 67l9 -1M60 69l8 2" stroke="${c.o}" stroke-width=".5" opacity=".7"/>`;
    if (c.goud) s += `<path d="M38 74q12 6 24 0" stroke="url(#gd)" stroke-width="2.4" fill="none"/><circle cx="50" cy="78" r="2.6" fill="url(#gd)" stroke="#4e3104" stroke-width=".5"/>`;
    c.kop = [50, 44];
    if (c.kroon) s += kroon(c, bx, 50, 10);
    return s;
  };

  V.vv = c => {                     // viervoeter, naar links kijkend
    const r = c.r, lang = 1 + r() * 0.25;
    let s = '';
    const staart = c.k(['pluim', 'dun', 'vlam']);
    if (staart === 'pluim') s += vorm(c, 'M72 74C86 72 92 58 88 46C86 54 80 58 74 62C80 58 84 50 82 44C78 56 72 64 66 70z');
    else s += buis(c, 'M72 74C84 74 90 64 88 52', 3.2);
    if (staart !== 'pluim' || c.extra) s += tooi(c, 88, 52, 0.8);
    // verre poten
    s += vorm(c, 'M70 78C77 82 77 89 73 93L74 98Q74 101 77 101L80 101Q81 99 79 97L79 90C82 85 80 79 75 76z', c.dd) + vorm(c, 'M41 81L40 97Q40 101 43 101L46 101Q47 99 45 97L47 82z', c.dd);
    // lijf
    s += vorm(c, `M30 72C34 62 52 62 ${f(60 * lang)} 64C${f(74 * lang)} 64 80 72 78 80C76 88 62 90 50 88C38 88 28 82 30 72z`);
    s += `<path d="M36 84C46 90 62 90 72 86" stroke="${c.m}" stroke-width="3" fill="none" opacity=".7"/>`;
    if (c.patroon) s += `<path d="M48 66q3 6 0 12M56 65q3 7 0 14M64 66q3 7 0 13" stroke="${c.d}" stroke-width="2.2" fill="none" opacity=".55"/>`;
    if (c.stekel) s += stekels(c, [[46, 64, -100], [54, 63, -95], [62, 64, -85], [70, 66, -75]], 6);
    // nabije poten
    s += vorm(c, 'M60 77C69 79 71 87 67 92L67 98Q67 102 71 102L75 102Q76 100 73 98L74 90C77 84 73 76 66 74z') + vorm(c, 'M30 77L30 98Q30 102 34 102L38 102Q39 100 36 98L41 80z');
    s += `<path d="M38 102l1.4 -1.6M75 102l1.4 -1.6M35.5 102l1 -1.4M72.5 102l1 -1.4" stroke="${c.o}" stroke-width="1" stroke-linecap="round"/>`;
    // manen
    if (c.manen) s += vorm(c, 'M42 50L37 45L37 52L31 48L32 55L25 55L30 61L24 65L31 67L28 73L35 72L35 79L40 74L45 76L44 62z', c.manenKl);
    // kop (iets groter, dan lezen ze beter op een kleine kaart)
    s += '<g transform="translate(36 60) scale(1.2) translate(-36 -60)">';
    s += vorm(c, 'M14 62C14 56 20 52 26 50C30 44 40 44 42 52C44 60 40 68 32 70C26 72 18 70 14 66z');
    s += `<path d="M14 63C18 66 24 66 28 64" stroke="${c.o}" stroke-width=".9" fill="none"/>`;
    if (c.tand) s += `<path d="M19 64l1 4l2 -4M25 64l1 3.5l2 -3.5" fill="#fff8e6" stroke="${c.o}" stroke-width=".5"/>`;
    s += `<circle cx="15.5" cy="59.5" r="1.4" fill="${c.o}"/>`;
    s += vorm(c, 'M32 50L36 38L41 50z') + `<path d="M34 49L36 42L39 49z" fill="${c.roze}"/>`;
    if (c.hoorn) s += hoorns(c, 33, 48, 30, c.hoorn, 0.75);
    s += glans(32, 52, 5, 2);
    s += oog(c, 30, 56, 2.8) + '</g>';
    if (c.goud) s += `<path d="M37 52C42 58 42 66 38 72" stroke="url(#gd)" stroke-width="2.6" fill="none"/>` + `<path d="M50 66l2 -4l2 4l-2 4z" fill="${c.a}" opacity=".85"/><path d="M62 68l2 -4l2 4l-2 4z" fill="${c.a}" opacity=".85"/>`;
    c.kop = [32, 42];
    if (c.kroon) s += kroon(c, 34, 46, 9);
    return s;
  };

  V.vo = c => {                     // vogel met gespreide vleugels
    const r = c.r, span = 0.9 + r() * 0.2;
    let s = '';
    const vleugel = sx => {
      const X = x => f(50 + sx * (x - 50) * span);
      let w = '';
      w += vorm(c, `M${X(44)} 62C${X(36)} 46 ${X(22)} 36 ${X(8)} 34C${X(12)} 40 ${X(12)} 44 ${X(16)} 46C${X(12)} 50 ${X(14)} 54 ${X(20)} 56C${X(18)} 60 ${X(22)} 64 ${X(28)} 64C${X(30)} 70 ${X(38)} 72 ${X(44)} 72z`, 'url(#wg)');
      w += `<path d="M${X(42)} 64C${X(32)} 54 ${X(22)} 46 ${X(12)} 40M${X(42)} 66C${X(32)} 60 ${X(24)} 56 ${X(18)} 52M${X(42)} 68C${X(36)} 64 ${X(30)} 62 ${X(26)} 60" stroke="${c.o}" stroke-width=".7" fill="none" opacity=".6"/>`;
      w += vorm(c, `M${X(44)} 60C${X(38)} 52 ${X(32)} 50 ${X(26)} 50C${X(30)} 56 ${X(36)} 60 ${X(44)} 66z`, c.m);
      return w;
    };
    s += vleugel(-1) + vleugel(1);
    // staart
    const st = c.k(['waaier', 'linten']);
    if (st === 'waaier') s += [-14, -7, 0, 7, 14].map(a => `<g transform="rotate(${a} 50 84)">${vorm(c, 'M47 84Q46 98 50 106Q54 98 53 84z', 'url(#wg)')}</g>`).join('');
    else s += buis(c, 'M47 84C40 100 24 102 22 92C21 86 28 86 28 90', 2.2, c.a) + buis(c, 'M53 84C60 100 76 102 78 92C79 86 72 86 72 90', 2.2, c.a) + buis(c, 'M50 86C48 98 54 102 50 108', 2.4, c.m);
    s += ell(c, 50, 73, 11.5, 15.5);
    s += ell(c, 50, 77, 7, 10, 'url(#m)', 'stroke-width="0"');
    s += `<path d="M46 72q4 3 8 0M45 77q5 3 10 0M46 82q4 3 8 0" stroke="${c.d}" stroke-width=".7" fill="none" opacity=".6"/>`;
    s += `<path d="M46 87l-2 6M46 87l0 6M46 87l2 5M54 87l-2 5M54 87l0 6M54 87l2 6" stroke="#5a3a10" stroke-width="1.3" stroke-linecap="round"/>`;
    // kuif
    const kuif = c.k([0, 1, 2]);
    if (kuif) s += [-20, 0, 20].map(a => `<g transform="rotate(${a} 50 44)">${vorm(c, 'M48.5 44Q47 34 50 28Q53 34 51.5 44z', c.a)}</g>`).join('');
    s += ell(c, 50, 51, 9, 8.5);
    s += glans(46, 47, 3.5, 1.8);
    s += vorm(c, 'M46.5 53L50 61L53.5 53Q50 51 46.5 53z', '#f2b632');
    s += oog(c, 46, 50, 2.4) + oog(c, 54, 50, 2.4);
    if (c.hoorn && !kuif) s += hoorns(c, 45, 45, 50, c.hoorn === 'gewei' ? 'kristal' : c.hoorn, 0.5);
    if (c.goud) s += `<path d="M42 58q8 5 16 0" stroke="url(#gd)" stroke-width="2.2" fill="none"/><circle cx="50" cy="61" r="2" fill="${c.a}" stroke="#4e3104" stroke-width=".5"/>`;
    c.kop = [50, kuif ? 30 : 40];
    if (c.kroon) s += kroon(c, 50, 43, 9);
    return s;
  };

  V.dr = c => {                     // draak: vleugels omhoog, lange nek, staart
    const r = c.r;
    let s = '';
    const vleugel = (sx, ver) => {
      const X = x => f(56 + sx * (x - 56));
      return vorm(c, `M${X(58)} 64L${X(70)} 30L${X(90)} 20C${X(88)} 30 ${X(92)} 38 ${X(94)} 44C${X(88)} 44 ${X(86)} 48 ${X(86)} 54C${X(80)} 52 ${X(76)} 56 ${X(76)} 62C${X(70)} 60 ${X(66)} 64 ${X(64)} 70z`, ver ? c.dd : 'url(#wg)') +
        `<path d="M${X(70)} 30L${X(94)} 44M${X(70)} 30L${X(86)} 54M${X(70)} 30L${X(76)} 62" stroke="${c.o}" stroke-width="1.1" fill="none"/>`;
    };
    s += vleugel(-1, true) + vleugel(1);
    // staart
    s += buis(c, 'M66 92C78 102 90 98 88 86C87 80 82 78 80 82', 6);
    s += banden(c, 'M66 92C78 102 90 98 88 86', 6);
    s += vorm(c, 'M80 82L74 76L84 74z', 'url(#ho)');
    // achterpoot
    s += vorm(c, 'M62 82C70 82 72 92 68 100L76 101L74 104L60 104L62 96C58 92 58 86 62 82z');
    // lijf
    s += ell(c, 54, 84, 16, 13);
    s += `<path d="M42 82q10 12 22 10" stroke="${c.m}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 82q10 12 22 10" stroke="${c.d}" stroke-width="5" stroke-dasharray="1 2.6" fill="none" opacity=".35"/>`;
    // nek
    s += buis(c, 'M48 80C40 72 34 62 36 50', 9.5);
    s += `<path d="M44 78C38 70 33 62 35 52" stroke="${c.m}" stroke-width="3.5" fill="none" stroke-dasharray="2.2 1" opacity=".9"/>`;
    s += stekels(c, [[42, 52, -20], [45, 60, -10], [49, 68, -5], [55, 72, -60], [62, 72, -70]], c.stekel ? 7 : 4.5);
    // voorpoot
    s += vorm(c, 'M44 86C40 92 40 96 42 100L48 100L46 96C48 92 50 90 48 86z');
    // kop
    s += vorm(c, 'M30 44C32 38 42 38 44 44C46 50 42 54 36 54C30 55 22 56 18 54C16 52 18 48 22 47C24 46 28 46 30 44z');
    s += `<path d="M18 53C24 52 30 52 36 53" stroke="${c.o}" stroke-width=".9" fill="none"/><path d="M21 53l1 3l1.4 -3M26 53l1 3l1.4 -3" fill="#fff8e6" stroke="${c.o}" stroke-width=".4"/>`;
    s += `<circle cx="20" cy="49" r="1" fill="${c.o}"/>`;
    s += hoorns(c, 38, 41, 33, c.hoorn || 'spits', 0.8);
    s += glans(36, 42, 4, 1.6);
    s += oog(c, 34, 46, 2.4, 'spleet');
    if (c.goud) s += `<path d="M46 84C50 76 58 76 62 84C58 90 50 90 46 84z" fill="url(#gd)" stroke="#4e3104" stroke-width=".6"/><circle cx="54" cy="83.5" r="2" fill="${c.a}"/>`;
    c.kop = [32, 34];
    if (c.rijk === 'v' || c.extra) s += `<g transform="rotate(-100 16 52)">${vlam(16, 52, 7, 16, '#ff6a1a', 0.9)}${vlam(16, 52, 4, 10, '#ffe07a')}</g>`;
    if (c.kroon) s += kroon(c, 37, 38, 8);
    return s;
  };

  V.sl = c => {                     // slang: opgerold lijf, hoge nek
    const r = c.r, w = 7 + r() * 2.5;
    let s = '';
    const lijf = 'M28 98C14 96 16 84 32 84C52 84 74 82 76 92C78 100 56 102 44 100';
    const nek = 'M70 88C74 76 62 70 56 62C50 54 54 46 50 40';
    s += buis(c, lijf, w) + banden(c, lijf, w);
    s += buis(c, nek, w * 0.95) + banden(c, nek, w * 0.95);
    s += `<path d="${nek}" stroke="${c.m}" stroke-width="${f(w * 0.35)}" fill="none" transform="translate(1.6,0.6)" opacity=".8"/>`;
    if (c.manen) s += vorm(c, 'M50 34C38 34 34 46 40 56C44 52 48 48 50 48C52 48 56 52 60 56C66 46 62 34 50 34z', c.manenKl) + `<path d="M44 42q6 -4 12 0M43 48q7 -3 14 0" stroke="${c.o}" stroke-width=".8" fill="none" opacity=".6"/>`;
    s += buis(c, 'M28 98C24 98 20 100 18 102', w * 0.5, null, false);
    if (c.extra) s += tooi(c, 18, 102, 0.7);
    s += vorm(c, 'M42 38C42 32 58 32 58 38C58 42 54 44 50 46C46 44 42 42 42 38z');
    s += `<path d="M50 46l-1 5l-2 2M50 51l2 2" stroke="#e0303a" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    s += glans(48, 35, 3.5, 1.5, -10);
    s += oog(c, 46, 38, 2.1, 'spleet') + oog(c, 54, 38, 2.1, 'spleet');
    if (c.hoorn) s += hoorns(c, 45, 34, 50, c.hoorn, 0.55);
    if (c.goud) s += `<path d="M50 33l2 3l-2 3l-2 -3z" fill="${c.a}" stroke="#4e3104" stroke-width=".5"/>`;
    c.kop = [50, 28];
    if (c.kroon) s += kroon(c, 50, 32, 8);
    return s;
  };

  V.ge = c => {                     // geest: zwevende mantel; kap, masker of vlammenkop; soms vleugels, kettingen of een lans
    const r = c.r, nm = c.naam;
    const gezicht = heeft(nm, 'ruiter', 'wachter') ? 'helm' : heeft(nm, 'schim', 'merrie') ? 'masker' : heeft(nm, 'flard', 'lichtje', 'ziel') ? 'vlam' : c.k(['kap', 'masker', 'kap', 'vlam']);
    let s = `<ellipse cx="50" cy="66" rx="30" ry="36" fill="url(#g)" opacity=".35"/>`;
    // gerafelde vleugels
    if (c.stekel || heeft(nm, 'merrie', 'ruiter')) [-1, 1].forEach(sx => { const X = x => f(50 + sx * (x - 50)); s += vorm(c, `M${X(58)} 50C${X(70)} 36 ${X(84)} 30 ${X(92)} 34L${X(86)} 42L${X(92)} 48L${X(82)} 52L${X(88)} 60L${X(76)} 60L${X(80)} 70C${X(72)} 64 ${X(64)} 62 ${X(60)} 60z`, c.dd, 'fill-opacity=".85"'); });
    // armen
    s += buis(c, 'M38 62C30 66 26 74 22 78', 4, c.b) + buis(c, 'M62 62C70 66 74 74 78 78', 4, c.b);
    s += `<path d="M22 78l-3 4M22 78l0 5M22 78l3 4M78 78l3 4M78 78l0 5M78 78l-3 4" stroke="${c.o}" stroke-width="1.4" stroke-linecap="round"/>`;
    if (gezicht === 'helm') s += `<path d="M80 96L84 24" stroke="${c.o}" stroke-width="3.4" stroke-linecap="round"/><path d="M80 96L84 24" stroke="#c9b28a" stroke-width="1.8"/><path d="M84 16L87 28L81 28z" fill="#e8eef6" stroke="${c.o}" stroke-width=".7"/>`;
    // mantel
    s += vorm(c, 'M50 30C38 30 34 42 34 52C34 64 30 76 24 92C30 88 32 96 38 92C42 98 46 92 50 98C54 92 58 98 62 92C68 96 70 88 76 92C70 76 66 64 66 52C66 42 62 30 50 30z', 'url(#gs)');
    s += `<path d="M42 56C42 70 40 80 38 90M58 56C58 70 60 80 62 90M50 60V94" stroke="${c.o}" stroke-width=".7" fill="none" opacity=".45"/>`;
    if (heeft(nm, 'schim', 'graf') || c.patroon && gezicht === 'masker') s += `<path d="M24 80Q50 96 76 80" stroke="#9aa0aa" stroke-width="2" stroke-dasharray="2.4 1.2" fill="none"/><path d="M24 80Q50 96 76 80" stroke="#3a3e46" stroke-width=".6" stroke-dasharray="2.4 1.2" fill="none"/>`;
    if (gezicht === 'masker') {
      s += `<ellipse cx="50" cy="46" rx="9.5" ry="10.5" fill="#05030a" opacity=".85"/>`;
      s += `<path d="M42 42C42 34 58 34 58 42C58 50 54 56 50 57C46 56 42 50 42 42z" fill="#f2ede2" stroke="${c.o}" stroke-width=".8"/><path d="M50 36V40M47 52l3 -2l3 2" stroke="#8a8270" stroke-width=".6" fill="none"/>`;
      s += `<ellipse cx="46.5" cy="44" rx="2.4" ry="2" fill="#120a06"/><ellipse cx="53.5" cy="44" rx="2.4" ry="2" fill="#120a06"/>` + oog(c, 46.5, 44, 1.2, 'gloei') + oog(c, 53.5, 44, 1.2, 'gloei');
    } else if (gezicht === 'vlam') {
      s += `<ellipse cx="50" cy="46" rx="9.5" ry="10.5" fill="#05030a" opacity=".6"/>` + vlam(50, 54, 14, 30, c.a, 0.85) + vlam(50, 52, 8, 20, '#fff', 0.8);
      s += oog(c, 47, 46, 1.6, 'gloei') + oog(c, 53, 46, 1.6, 'gloei');
    } else if (gezicht === 'helm') {
      s += `<ellipse cx="50" cy="46" rx="9.5" ry="10.5" fill="#05030a" opacity=".85"/>` + vorm(c, 'M42 50C40 36 60 36 58 50C56 52 44 52 42 50z', '#8a92a0') + `<path d="M43 45h14" stroke="#05030a" stroke-width="2.2"/>` + oog(c, 46.5, 45, 1.1, 'gloei') + oog(c, 53.5, 45, 1.1, 'gloei') + hoorns(c, 43, 40, 50, 'spits', 0.6);
    } else {
      s += `<ellipse cx="50" cy="46" rx="9.5" ry="10.5" fill="#05030a" opacity=".85"/>`;
      s += oog(c, 46.5, 46, 1.9, 'gloei') + oog(c, 53.5, 46, 1.9, 'gloei');
    }
    if (c.hoorn && gezicht !== 'helm') s += hoorns(c, 42, 36, 50, c.hoorn, 0.7);
    // zwevende lichtjes
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const a = -0.6 - i * (2.0 / n), x = 50 + Math.cos(a) * 30, y = 62 + Math.sin(a) * 30 + 20; s += `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="url(#g)"/><circle cx="${f(x)}" cy="${f(y)}" r="1.4" fill="#fff"/>`; }
    c.kop = [50, 26];
    if (c.kroon) s += kroon(c, 50, 31, 10);
    return s;
  };

  V.in = c => {                     // insect: kever, spin, vlinder, schorpioen of mantis (volgt uit de naam)
    const r = c.r, nm = c.naam;
    const soort = heeft(nm, 'vlinder', 'mot') ? 'vlinder' : heeft(nm, 'spin', 'wever') ? 'spin' : heeft(nm, 'schorpioen') ? 'schorpioen' : heeft(nm, 'klauw', 'schelp') ? 'krab' : heeft(nm, 'mantis') ? 'mantis' : heeft(nm, 'mijt', 'kruiper') ? 'mier' : 'kever';
    let s = '';
    if (soort === 'vlinder') {
      const vl = sx => { const X = x => f(50 + sx * (x - 50)); return vorm(c, `M50 62C${X(62)} 42 ${X(80)} 30 ${X(88)} 38C${X(94)} 46 ${X(82)} 60 ${X(56)} 66z`, 'url(#wg)') + vorm(c, `M50 68C${X(66)} 70 ${X(80)} 78 ${X(76)} 90C${X(70)} 98 ${X(58)} 86 ${X(52)} 72z`, 'url(#wg)') + `<circle cx="${X(76)}" cy="44" r="5" fill="${c.m}" stroke="${c.o}" stroke-width=".7"/><circle cx="${X(76)}" cy="44" r="2.4" fill="${c.a}"/><circle cx="${X(68)}" cy="82" r="3" fill="${c.m}" opacity=".9"/>` + vlekken(c, 50 + sx * 20, 52, 6, 5, 3, c.l); };
      s += vl(-1) + vl(1);
    }
    const poten = soort === 'spin' ? [[-1, 58, 1], [-1, 64, 1], [-1, 70, 1], [-1, 76, 1], [1, 58, 1], [1, 64, 1], [1, 70, 1], [1, 76, 1]] : [[-1, 64, 0], [-1, 70, 0], [-1, 76, 0], [1, 64, 0], [1, 70, 0], [1, 76, 0]];
    for (const [sx, y, sp] of poten) {
      const X = x => f(50 + sx * x);
      const d = sp ? `M${X(6)} ${y}L${X(22)} ${y - 14 + (y - 58)}L${X(32)} ${y + 18 + (y - 64) * 0.6}` : `M${X(6)} ${y}L${X(18)} ${y - 6}L${X(26)} ${y + 14}`;
      s += buis(c, d, 2.2, c.dd, false);
    }
    if (soort === 'schorpioen') s += buis(c, 'M50 92C66 102 82 90 78 70C76 58 66 52 60 56', 5) + banden(c, 'M50 92C66 102 82 90 78 70', 5) + vorm(c, 'M60 56L52 52L58 62z', 'url(#ho)');
    if (soort === 'krab' || soort === 'schorpioen') {
      const kl = sx => { const X = x => f(50 + sx * x); return buis(c, `M${X(8)} 58L${X(18)} 50L${X(22)} 42`, 3.4, c.b, false) + vorm(c, `M${X(16)} 44C${X(18)} 30 ${X(32)} 30 ${X(32)} 40L${X(26)} 40L${X(28)} 34C${X(24)} 34 ${X(22)} 40 ${X(24)} 44z`); };
      s += kl(-1) + kl(1);
    }
    // achterlijf
    if (soort === 'kever') {
      const W = 15 * c.lijf;
      s += vorm(c, `M50 68C${f(50 - W)} 68 ${f(50 - W - 2)} 84 ${f(50 - W + 1)} 92C${f(50 - W + 5)} 101 47 101 50 99z`) + vorm(c, `M50 68C${f(50 + W)} 68 ${f(50 + W + 2)} 84 ${f(50 + W - 1)} 92C${f(50 + W - 5)} 101 53 101 50 99z`);
      s += glans(43, 78, 3, 8, 8) + glans(57, 78, 2, 6, -8);
      if (c.patroon) s += [[43, 84, 3], [57, 84, 3], [45, 93, 2], [55, 93, 2], [44, 75, 2], [56, 75, 2]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c.m}" opacity=".9" stroke="${c.o}" stroke-width=".5"/>`).join('');
      else s += `<path d="M${f(50 - W * 0.6)} 74Q${f(50 - W * 0.7)} 86 ${f(50 - W * 0.4)} 96M${f(50 + W * 0.6)} 74Q${f(50 + W * 0.7)} 86 ${f(50 + W * 0.4)} 96" stroke="${c.l}" stroke-width="1.2" fill="none" opacity=".6"/>`;
      s += ell(c, 50, 64, 12 * c.lijf, 6.5, 'url(#h)');
    } else if (soort !== 'schorpioen') {
      const ry = soort === 'spin' ? 15 : soort === 'vlinder' ? 13 : 14, rx = soort === 'vlinder' ? 5 : soort === 'spin' ? 16 : 14;
      s += ell(c, 50, 84, rx, ry);
      if (soort === 'mier' || soort === 'krab') s += `<path d="M50 72V98" stroke="${c.o}" stroke-width="1"/>` + glans(44, 78, 4, 7, 10) + (c.patroon ? vlekken(c, 50, 86, 12, 10, 6) : '');
      if (soort === 'spin') s += `<path d="M50 74l-5 6l5 6l5 -6z" fill="${c.a}" opacity=".85"/>` + glans(43, 78, 4, 6, 20);
      if (soort === 'vlinder') s += `<path d="M45 78h10M45 84h10M46 90h8" stroke="${c.d}" stroke-width="1.2" opacity=".6"/>`;
    } else s += ell(c, 50, 80, 10, 13) + `<path d="M41 76h18M41 82h18" stroke="${c.d}" stroke-width="1" opacity=".5"/>`;
    if (soort !== 'kever') s += ell(c, 50, 64, soort === 'mantis' ? 6 : 9, soort === 'mantis' ? 10 : 7);
    if (soort === 'mantis') { const kl = sx => buis(c, `M${50 + sx * 5} 60L${50 + sx * 18} 50L${50 + sx * 14} 66`, 3, c.b, false) + stekels(c, [[50 + sx * 16, 56, 90], [50 + sx * 15, 61, 90]], 3); s += kl(-1) + kl(1); }
    // kop
    s += soort === 'kever' ? ell(c, 50, 54, 7, 5.5) + `<path d="M45 57C42 62 44 64 47 62M55 57C58 62 56 64 53 62" stroke="${c.o}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ell(c, 50, 52, 8, 7);
    s += `<path d="M46 46C42 38 38 34 34 32M54 46C58 38 62 34 66 32" stroke="${c.o}" stroke-width="1.1" fill="none"/>` + `<circle cx="34" cy="32" r="1.8" fill="${c.a}"/><circle cx="66" cy="32" r="1.8" fill="${c.a}"/>`;
    if (soort === 'spin') s += [[45, 50], [55, 50], [47, 54], [53, 54], [43, 54], [57, 54]].map(([x, y], i) => oog(c, x, y, i < 2 ? 2 : 1.2, 'gloei')).join('');
    else s += soort === 'kever' ? oog(c, 46, 53.5, 2, 'gloei') + oog(c, 54, 53.5, 2, 'gloei') : oog(c, 45.5, 51, 2.3, 'gloei') + oog(c, 54.5, 51, 2.3, 'gloei');
    if (soort === 'kever' && c.hoorn) s += vorm(c, 'M48 46C46 36 50 30 54 26C52 34 54 40 52 46z', 'url(#ho)');
    s += `<path d="M47 58l-2 3M53 58l2 3" stroke="${c.o}" stroke-width="1.2" stroke-linecap="round"/>`;
    if (c.goud && soort === 'kever') s += `<path d="M38 80C40 72 46 70 50 70C54 70 60 72 62 80" stroke="url(#gd)" stroke-width="1.8" fill="none"/>`;
    c.kop = [50, 36];
    if (c.kroon) s += kroon(c, 50, 45, 8);
    return s;
  };

  V.kw = c => {                     // zweefwezen: kwal of zwevend oog
    const r = c.r, oogWezen = heeft(c.naam, 'oog', 'ziener', 'leegte');
    let s = `<ellipse cx="50" cy="54" rx="28" ry="26" fill="url(#g)" opacity=".3"/>`;
    const n = 5 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const x = 32 + (36 * i) / (n - 1), g = (r() - 0.5) * 12, L = 28 + r() * 16;
      s += buis(c, `M${f(x)} 62C${f(x + g)} ${f(62 + L * 0.35)} ${f(x - g)} ${f(62 + L * 0.7)} ${f(x + g * 0.5)} ${f(62 + L)}`, i % 2 ? 2.2 : 3.2, i % 2 ? c.m : c.b);
    }
    s += vorm(c, 'M24 62C22 40 34 28 50 28C66 28 78 40 76 62C70 66 64 60 58 65C54 60 46 60 42 65C36 60 30 66 24 62z', 'url(#h)', 'fill-opacity=".92"');
    s += `<path d="M30 58C30 44 38 34 50 33" stroke="${c.l}" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
    if (c.patroon) s += vlekken(c, 50, 44, 18, 10, 7, c.l);
    if (oogWezen) {
      s += `<circle cx="50" cy="48" r="12" fill="url(#g)" opacity=".7"/>` + `<circle cx="50" cy="48" r="9" fill="#fffdf4" stroke="${c.o}" stroke-width="1"/><circle cx="50" cy="48" r="6" fill="${c.iris}"/><ellipse cx="50" cy="48" rx="1.8" ry="5" fill="#120a06"/><circle cx="47" cy="45" r="1.8" fill="#fff"/>`;
      s += [[-1, 0], [1, 0]].map(([sx]) => oog(c, 50 + sx * 16, 52, 1.6, 'gloei')).join('');
    } else {
      s += `<ellipse cx="50" cy="50" rx="12" ry="8" fill="${c.a}" opacity=".35"/>`;
      s += oog(c, 44, 50, 2.6, 'gloei') + oog(c, 56, 50, 2.6, 'gloei');
      s += `<path d="M46 56q4 3 8 0" stroke="${c.o}" stroke-width="1" fill="none"/>`;
    }
    if (c.stekel) s += stekels(c, [[34, 36, -130], [42, 30, -105], [50, 28, -90], [58, 30, -75], [66, 36, -50]], 5);
    if (c.goud) s += `<path d="M26 60C34 64 42 60 50 63C58 60 66 64 74 60" stroke="url(#gd)" stroke-width="1.8" fill="none"/>` + [34, 50, 66].map(x => `<circle cx="${x}" cy="62" r="1.6" fill="${c.a}"/>`).join('');
    c.kop = [50, 22];
    if (c.kroon) s += kroon(c, 50, 29, 11);
    return s;
  };

  V.ho = c => {                     // hoeder: gestalte in mantel (magiër, ridder, heks, vorst)
    const r = c.r, nm = c.naam;
    const soort = heeft(nm, 'ridder', 'ruiter', 'jager') ? 'ridder' : heeft(nm, 'heks') ? 'heks' : heeft(nm, 'vorst', 'koning', 'keizer', 'vrouwe', 'heer') ? 'vorst' : 'magier';
    let s = '';
    s += vorm(c, 'M38 52C28 62 24 84 22 102L78 102C76 84 72 62 62 52z', c.dd);                 // cape
    s += vorm(c, 'M40 54C36 70 34 86 32 102L68 102C66 86 64 70 60 54C56 52 44 52 40 54z');
    s += `<path d="M44 60C43 74 42 88 41 101M56 60C57 74 58 88 59 101M50 62V101" stroke="${c.o}" stroke-width=".7" fill="none" opacity=".45"/>`;
    s += `<path d="M38 74Q50 78 62 74" stroke="url(#gd)" stroke-width="3" fill="none"/><circle cx="50" cy="76" r="2" fill="${c.a}"/>`;
    s += vorm(c, 'M44 100C46 96 54 96 56 100z', c.m);
    if (soort === 'ridder' || soort === 'vorst') s += ell(c, 39, 56, 6, 4.5, 'url(#gd)') + ell(c, 61, 56, 6, 4.5, 'url(#gd)');
    // armen + wapen
    s += buis(c, 'M41 58C36 66 34 72 36 78', 5) + buis(c, 'M59 58C64 64 68 68 70 70', 5);
    if (soort === 'ridder') s += `<path d="M71 74L80 30" stroke="${c.o}" stroke-width="4.6" stroke-linecap="round"/><path d="M71 74L80 30" stroke="#e8eef6" stroke-width="2.6" stroke-linecap="round"/><path d="M66 68l10 4" stroke="url(#gd)" stroke-width="3" stroke-linecap="round"/>`;
    else {
      s += `<path d="M72 102L72 34" stroke="${c.o}" stroke-width="3.6" stroke-linecap="round"/><path d="M72 102L72 34" stroke="#8a5a2a" stroke-width="2" stroke-linecap="round"/>`;
      s += `<circle cx="72" cy="30" r="9" fill="url(#g)"/><circle cx="72" cy="30" r="3.6" fill="${c.a}" stroke="${c.o}" stroke-width=".7"/><circle cx="71" cy="29" r="1.2" fill="#fff"/>`;
      s += `<path d="M68 36Q72 30 76 36" stroke="url(#gd)" stroke-width="1.6" fill="none"/>`;
    }
    s += ell(c, 70, 70, 3, 3, c.huid) + ell(c, 36, 79, 3, 3, c.huid);
    // hoofd
    if (soort === 'ridder') {
      s += vorm(c, 'M42 50C40 36 60 36 58 50C58 54 42 54 42 50z', 'url(#gd)');
      s += `<path d="M43 46h14" stroke="#120a06" stroke-width="2.4"/>` + `<circle cx="46.5" cy="46" r="1.1" fill="${c.a}"/><circle cx="53.5" cy="46" r="1.1" fill="${c.a}"/>`;
      s += vorm(c, 'M50 38C54 30 62 28 66 32C60 32 56 36 54 40z', c.a);
    } else {
      s += vorm(c, 'M38 54C38 40 42 32 50 32C58 32 62 40 62 54C58 50 42 50 38 54z', c.dd);
      s += `<ellipse cx="50" cy="46" rx="7" ry="8" fill="${c.huid}" stroke="${c.o}" stroke-width=".8"/><path d="M43 42q7 -6 14 0" fill="${c.dd}"/>`;
      s += oog(c, 47, 46.5, 1.3, 'gloei') + oog(c, 53, 46.5, 1.3, 'gloei');
      if (soort === 'heks') s += vorm(c, 'M34 38L66 38L56 34L54 18C52 14 48 16 46 22L44 34z', c.dd) + `<path d="M44 34h12" stroke="${c.a}" stroke-width="2"/>`;
      if (soort === 'vorst') s += kroon(c, 50, 36, 14);
    }
    c.kop = [50, soort === 'heks' ? 12 : 26];
    if (c.kroon && soort === 'magier') s += kroon(c, 50, 32, 9);
    return s;
  };

  V.pl = c => {                     // plantwezen: paddenstoel, boomwezen of distel
    const r = c.r, nm = c.naam;
    const soort = heeft(nm, 'zwam', 'schimmel', 'kabouter') ? 'zwam' : heeft(nm, 'distel') ? 'distel' : 'boom';
    let s = '';
    if (soort === 'zwam') {
      s += vorm(c, 'M40 100C40 88 42 74 44 64L56 64C58 74 60 88 60 100z', c.huid);
      s += `<path d="M44 70q6 3 12 0" stroke="${c.o}" stroke-width=".6" fill="none" opacity=".5"/>`;
      s += oog(c, 46, 80, 2.4, 'rond') + oog(c, 54, 80, 2.4, 'rond') + `<path d="M47 87q3 2 6 0" stroke="${c.o}" stroke-width="1" fill="none"/>`;
      s += buis(c, 'M42 84C36 88 34 92 32 96', 3, c.huid, false) + buis(c, 'M58 84C64 88 66 92 68 96', 3, c.huid, false);
      s += vorm(c, 'M20 64C20 40 36 30 50 30C64 30 80 40 80 64C70 68 30 68 20 64z');
      s += `<path d="M24 64C34 70 66 70 76 64" stroke="${c.m}" stroke-width="2.4" fill="none"/>`;
      s += [[34, 44, 4], [50, 38, 5], [64, 46, 3.6], [42, 54, 3], [60, 56, 3]].map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q * 0.8}" fill="${c.l}" stroke="${c.o}" stroke-width=".5"/>`).join('');
      s += glans(36, 40, 7, 3);
    } else if (soort === 'distel') {
      s += buis(c, 'M50 100C50 90 48 80 50 66', 4, '#5e8a2e', false);
      s += vorm(c, 'M50 92C40 86 32 88 26 82C34 80 44 82 50 88z', '#6fa83a') + vorm(c, 'M50 86C60 80 68 82 74 76C66 74 56 76 50 82z', '#6fa83a');
      s += ell(c, 50, 58, 13, 11, '#6fa83a');
      s += stekels({ o: '#1d3a0e' }, Array.from({ length: 11 }, (_, i) => { const a = -180 + i * 18; return [50 + Math.cos(a * Math.PI / 180) * 12, 52 + Math.sin(a * Math.PI / 180) * 6, a]; }), 6).replace(/url\(#ho\)/g, '#6fa83a');
      s += [...Array(9)].map((_, i) => { const x = 40 + i * 2.5; return `<path d="M${f(x)} 48Q${f(50 + (x - 50) * 1.8)} 34 ${f(50 + (x - 50) * 2.4)} 26" stroke="${c.b}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }).join('');
      s += oog(c, 45, 58, 2.6, 'spleet') + oog(c, 55, 58, 2.6, 'spleet') + `<path d="M45 64l2 1.5l1.5 -1.5l1.5 1.5l1.5 -1.5l1.5 1.5l2 -1.5" stroke="${c.o}" stroke-width=".8" fill="none"/>`;
    } else {
      const hout = c.huidBoom;
      s += vorm(c, 'M36 102C38 92 40 80 40 66C40 58 38 50 34 44L44 50L50 40L56 50L66 44C62 50 60 58 60 66C60 80 62 92 64 102C58 98 54 104 50 100C46 104 42 98 36 102z', hout);
      s += buis({ o: c.o, l: '#c9a27a' }, 'M41 66C32 60 26 52 24 42', 3.4, hout) + buis({ o: c.o, l: '#c9a27a' }, 'M59 64C68 58 74 50 76 40', 3.4, hout);
      s += `<path d="M44 70C43 80 44 90 42 98M52 74C53 84 52 92 54 99M57 68C58 76 59 84 60 92" stroke="${c.o}" stroke-width=".7" fill="none" opacity=".6"/>`;
      const blad = (x, y, q) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="url(#h)" stroke="${c.o}" stroke-width=".9"/>`;
      s += [[24, 38, 9], [36, 32, 10], [50, 28, 11], [64, 32, 10], [76, 38, 9], [30, 46, 7], [70, 46, 7]].map(([x, y, q]) => blad(x, y, q)).join('');
      s += [[30, 34], [48, 24], [66, 30], [74, 42]].map(([x, y]) => glans(x, y, 3, 1.5)).join('');
      if (c.patroon) s += vlekken(c, 50, 34, 24, 8, 6, c.a);
      s += `<ellipse cx="50" cy="62" rx="9" ry="6" fill="#120a06" opacity=".7"/>`;
      s += oog(c, 46, 61, 2, 'gloei') + oog(c, 54, 61, 2, 'gloei');
      s += `<path d="M46 72q4 2 8 0" stroke="#120a06" stroke-width="1.6" fill="none"/>`;
      if (c.extra) s += tooi(c, 40, 40, 0.7);
    }
    c.kop = [50, soort === 'boom' ? 14 : soort === 'distel' ? 22 : 24];
    if (c.kroon) s += kroon(c, 50, soort === 'boom' ? 18 : 30, 10);
    return s;
  };

  V.go = c => {                     // kolos van steen, kristal, koraal of metaal
    const r = c.r, nm = c.naam, J = () => (r() - 0.5) * 3;
    let s = '';
    const steen = (pts, fill) => vorm(c, 'M' + pts.map(([x, y]) => f(x + J()) + ' ' + f(y + J())).join('L') + 'z', fill);
    s += steen([[36, 82], [46, 82], [46, 100], [34, 100]]) + steen([[54, 82], [64, 82], [66, 100], [54, 100]]);
    s += steen([[28, 52], [72, 52], [68, 84], [32, 84]]);
    s += `<path d="M40 60L46 68L42 76M58 58L54 66L60 74M50 70V82" stroke="${c.a}" stroke-width="1.4" fill="none" opacity=".9"/><path d="M40 60L46 68L42 76M58 58L54 66L60 74" stroke="url(#g)" stroke-width="4" fill="none" opacity=".5"/>`;
    s += `<circle cx="50" cy="64" r="5" fill="url(#g)"/><circle cx="50" cy="64" r="2.2" fill="${c.a}"/>`;
    // armen van brokken
    s += steen([[18, 52], [30, 50], [30, 62], [20, 64]]) + steen([[16, 66], [28, 64], [28, 76], [18, 78]]) + steen([[14, 80], [28, 78], [30, 92], [14, 92]]);
    s += steen([[70, 50], [82, 52], [80, 64], [70, 62]]) + steen([[72, 64], [84, 66], [82, 78], [72, 76]]) + steen([[72, 78], [86, 80], [86, 92], [70, 92]]);
    // kop
    s += steen([[42, 38], [58, 38], [60, 52], [40, 52]]);
    s += `<path d="M44 45h4M52 45h4" stroke="${c.a}" stroke-width="2.4" stroke-linecap="round"/><path d="M44 45h4M52 45h4" stroke="url(#g)" stroke-width="6" stroke-linecap="round" opacity=".5"/>`;
    // tooi op de schouders
    if (heeft(nm, 'koraal')) s += buis(c, 'M30 52C28 42 22 38 20 30M28 46C32 40 34 36 34 30', 2.4, '#ff8f8f') + buis(c, 'M70 52C72 42 78 38 80 30M72 46C68 40 66 36 66 30', 2.4, '#ff8f8f');
    else if (heeft(nm, 'wrak')) s += `<path d="M24 38L40 56M76 38L60 56" stroke="#5a3a1a" stroke-width="4"/><circle cx="50" cy="90" r="0"/>`;
    else if (heeft(nm, 'zon')) s += `<circle cx="50" cy="30" r="9" fill="url(#gd)" stroke="#4e3104" stroke-width=".8"/>` + [...Array(8)].map((_, i) => `<path d="M50 30L50 17" stroke="url(#gd)" stroke-width="2" transform="rotate(${i * 45} 50 30)"/>`).join('');
    else if (c.rijk === 'v') s += vlam(30, 52, 8, 16, '#ff6a1a') + vlam(30, 50, 4, 10, '#ffe07a') + vlam(70, 52, 8, 16, '#ff6a1a') + vlam(70, 50, 4, 10, '#ffe07a');
    else s += [[30, 52, -2], [26, 52, -14], [70, 52, 2], [75, 52, 14]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 3} ${y}L${x} ${y - 13}L${x + 3} ${y}z" fill="${c.rijk === 'i' ? '#e6fbff' : c.a}" stroke="${c.o}" stroke-width=".7"/><path d="M${x} ${y - 13}L${x} ${y}" stroke="#fff" stroke-width=".6" opacity=".7"/></g>`).join('');
    if (c.goud) s += `<path d="M30 70L70 70" stroke="url(#gd)" stroke-width="2.6"/><path d="M33 56L67 56" stroke="url(#gd)" stroke-width="1.6"/>`;
    c.kop = [50, 30];
    if (c.kroon) s += kroon(c, 50, 38, 10);
    return s;
  };

  V.zw = c => {                     // zeewezen: rog, vis of lantaarnvis
    const r = c.r, nm = c.naam;
    const soort = heeft(nm, 'rog') ? 'rog' : heeft(nm, 'lantaarn') ? 'lantaarn' : 'vis';
    let s = '';
    if (soort === 'rog') {
      s += buis(c, 'M50 84C52 96 60 102 70 104', 2, c.d, false);
      s += vorm(c, 'M50 46C58 46 62 56 70 60C78 64 86 62 92 66C84 74 70 78 58 80C54 84 46 84 42 80C30 78 16 74 8 66C14 62 22 64 30 60C38 56 42 46 50 46z');
      s += `<path d="M50 50C52 60 52 72 50 80" stroke="${c.l}" stroke-width="2" opacity=".5" fill="none"/>` + vlekken(c, 30, 68, 10, 4, 4, c.l) + vlekken(c, 70, 68, 10, 4, 4, c.l);
      s += vorm(c, 'M44 50C42 44 44 40 46 38C47 42 47 46 47 50zM56 50C58 44 56 40 54 38C53 42 53 46 53 50z');
      s += oog(c, 45, 54, 2, 'gloei') + oog(c, 55, 54, 2, 'gloei');
    } else {
      // vis van opzij, naar links
      s += vorm(c, 'M70 70L88 56C86 66 86 74 88 84z', 'url(#wg)');
      s += vorm(c, 'M42 58C46 46 56 42 64 46L60 58z', 'url(#wg)') + vorm(c, 'M46 82C50 90 56 92 60 90L58 80z', 'url(#wg)');
      s += vorm(c, 'M16 70C20 58 34 52 48 54C60 56 70 62 72 70C70 78 60 84 48 86C34 88 20 82 16 70z');
      s += `<path d="M20 74C30 82 50 84 66 76" stroke="${c.m}" stroke-width="4" fill="none" opacity=".8"/>`;
      s += `<path d="M36 58C40 64 40 76 36 82" stroke="${c.o}" stroke-width=".9" fill="none"/>`;
      s += [...Array(10)].map((_, i) => { const x = 44 + (i % 5) * 5, y = 62 + Math.floor(i / 5) * 8; return `<path d="M${x} ${y}q2.5 2.5 0 5" stroke="${c.d}" stroke-width=".8" fill="none" opacity=".6"/>`; }).join('');
      s += vorm(c, 'M40 70C46 64 52 66 56 70C52 74 46 76 40 70z', 'url(#wg)');
      s += `<path d="M17 72l5 -1" stroke="${c.o}" stroke-width="1"/>`;
      if (soort === 'lantaarn' || c.extra) s += `<path d="M28 58C28 44 20 38 14 40" stroke="${c.o}" stroke-width="1.2" fill="none"/><circle cx="14" cy="42" r="7" fill="url(#g)"/><circle cx="14" cy="42" r="2.4" fill="#fff"/>` + `<path d="M17 72l2 3l2 -3l2 3l2 -3" stroke="#fff8e6" stroke-width=".8" fill="none"/>`;
      s += glans(30, 60, 6, 2);
      s += oog(c, 26, 66, 3.2, soort === 'lantaarn' ? 'gloei' : c.oog);
      if (c.stekel) s += stekels(c, [[40, 55, -110], [48, 54, -95], [56, 55, -80]], 6);
    }
    if (c.goud && soort !== 'rog') s += `<path d="M36 58C40 64 40 76 36 82" stroke="url(#gd)" stroke-width="2" fill="none"/>`;
    c.kop = soort === 'rog' ? [50, 36] : [32, 46];
    if (c.kroon) s += kroon(c, soort === 'rog' ? 50 : 34, soort === 'rog' ? 42 : 52, 9);
    return s;
  };

  V.re = c => {                     // reus: breed, hoorns, gloeiende rune op de borst
    const r = c.r;
    let s = '';
    s += vorm(c, 'M38 82L36 100L48 100L48 82z', c.dd) + vorm(c, 'M52 82L52 100L64 100L62 82z', c.dd);
    s += vorm(c, 'M34 100h14v3h-16zM52 100h14l2 3h-16z', '#4a3420');
    s += buis(c, 'M30 52C22 60 20 72 22 84', 8) + buis(c, 'M70 52C78 60 80 72 78 84', 8);
    s += ell(c, 22, 87, 6, 5.5) + ell(c, 78, 87, 6, 5.5);
    s += vorm(c, 'M28 50C34 42 66 42 72 50C74 62 68 80 64 86L36 86C32 80 26 62 28 50z');
    s += `<path d="M36 80Q50 86 64 80" stroke="url(#gd)" stroke-width="3.4" fill="none"/>`;
    s += `<path d="M40 58Q50 64 60 58" stroke="${c.o}" stroke-width=".8" fill="none" opacity=".5"/>`;
    s += `<circle cx="50" cy="66" r="7" fill="url(#g)"/><path d="M50 60l3 6l-3 6l-3 -6z" fill="${c.a}" stroke="${c.o}" stroke-width=".6"/>`;
    s += ell(c, 30, 51, 8, 5.5, c.manen ? c.manenKl : 'url(#gd)') + ell(c, 70, 51, 8, 5.5, c.manen ? c.manenKl : 'url(#gd)');
    if (c.rijk === 'b') s += tooi(c, 26, 48, 0.8) + tooi(c, 66, 47, 0.8);
    else if (c.rijk === 'i' || c.rijk === 's') s += tooi(c, 30, 48, 0.8) + tooi(c, 70, 48, 0.8);
    else if (c.rijk === 'v') s += vlam(30, 48, 6, 12, '#ff6a1a') + vlam(70, 48, 6, 12, '#ff6a1a');
    else if (c.rijk === 'l') s += tooi(c, 80, 84, 1.1);
    s += ell(c, 50, 40, 8.5, 9);
    if (c.tand) s += `<path d="M44 44C46 54 54 54 56 44C54 48 46 48 44 44z" fill="${c.manenKl}" stroke="${c.o}" stroke-width=".6"/>`;
    s += hoorns(c, 45, 34, 50, c.hoorn || 'ram', 0.7);
    s += oog(c, 46.5, 39, 1.6, 'gloei') + oog(c, 53.5, 39, 1.6, 'gloei');
    s += glans(46, 34, 3, 1.4);
    c.kop = [50, 24];
    if (c.kroon) s += kroon(c, 50, 32, 10);
    return s;
  };

  V.el = c => {                     // elementaal: wervelende kracht rond een gloeiende kern
    const r = c.r;
    let s = `<ellipse cx="50" cy="64" rx="30" ry="34" fill="url(#g)" opacity=".35"/>`;
    if (c.rijk === 'v' || c.rijk === 'e') {
      s += vlam(50, 100, 40, 70, c.d, 0.95) + vlam(50, 98, 30, 58, c.b) + vlam(50, 96, 20, 42, c.l) + vlam(36, 96, 12, 30, c.b, 0.9) + vlam(64, 96, 12, 34, c.b, 0.9);
    } else if (c.rijk === 'w') {
      s += vorm(c, 'M50 100C28 98 22 80 30 66C36 56 30 46 40 38C38 48 46 52 50 60C56 50 62 44 60 32C72 42 76 58 70 72C66 82 70 92 50 100z');
      s += `<path d="M34 80C40 72 48 76 50 84M54 70C60 62 68 66 66 74" stroke="${c.l}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`;
    } else if (c.rijk === 's' || c.rijk === 'i') {
      const kl = c.rijk === 'i' ? ['#f4fdff', '#bfe9fb', '#7fc4e6'] : [c.l, c.b, c.d];
      s += `<path d="M50 34L63 50L60 88L50 98L40 88L37 50z" fill="${kl[1]}" stroke="${c.o}" stroke-width="1.1" stroke-linejoin="round"/><path d="M50 34L37 50L40 88L50 98L46 52z" fill="${kl[0]}" opacity=".9"/><path d="M50 34L63 50L60 88L50 98L54 52z" fill="${kl[2]}" opacity=".7"/><path d="M50 34L46 52L50 98M50 34L54 52L50 98M37 50L46 52L54 52L63 50" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>`;
      s += [[28, 50, 6, 20], [74, 54, 7, -15], [30, 84, 6, 40], [70, 86, 5, -30], [50, 36, 5, 10]].map(([x, y, q, a]) => `<g transform="rotate(${a} ${x} ${y})">${vorm(c, `M${x} ${y - q}L${f(x + q * 0.8)} ${f(y - q * 0.2)}L${f(x + q * 0.5)} ${f(y + q * 0.9)}L${f(x - q * 0.5)} ${f(y + q * 0.9)}L${f(x - q * 0.8)} ${f(y - q * 0.2)}z`, c.rijk === 'i' ? '#e0f8ff' : 'url(#h)')}<path d="M${x} ${y - q}L${x} ${f(y + q * 0.9)}" stroke="#fff" stroke-width=".6" opacity=".6"/></g>`).join('');
    } else {
      s += [0, 1, 2].map(i => `<path d="M50 64m${f(-26 + i * 5)} 0a${f(26 - i * 5)} ${f(20 - i * 4)} ${i * 30} 1 1 ${f(52 - i * 10)} 0a${f(22 - i * 5)} ${f(16 - i * 4)} 0 1 1 -${f(40 - i * 8)} 6" fill="none" stroke="${[c.d, c.b, c.l][i]}" stroke-width="${5 - i}" stroke-linecap="round" opacity=".9"/>`).join('');
      s += tooi(c, 80, 40, 1) + tooi(c, 22, 88, 0.8);
    }
    s += `<circle cx="50" cy="66" r="11" fill="url(#g)"/><circle cx="50" cy="66" r="6" fill="#fff" opacity=".85"/>`;
    s += oog(c, 46, 64, 1.8, 'gloei') + oog(c, 54, 64, 1.8, 'gloei');
    c.kop = [50, 30];
    if (c.kroon) s += kroon(c, 50, 40, 10);
    for (let i = 0; i < 6; i++) s += `<circle cx="${f(22 + r() * 56)}" cy="${f(28 + r() * 70)}" r="${f(0.8 + r() * 1.4)}" fill="${c.a}" opacity=".85"/>`;
    return s;
  };

  // ---------------------------------------------------------------- achtergrond per rijk
  function achtergrond(c) {
    const r = c.r, R = RIJK[c.rijk];
    let s = `<rect x="0" y="0" width="100" height="125" fill="url(#lu)"/>`;
    const ster = (x, y, q, kl, op) => `<path d="M${f(x)} ${f(y - q)}L${f(x + q * 0.25)} ${f(y - q * 0.25)}L${f(x + q)} ${f(y)}L${f(x + q * 0.25)} ${f(y + q * 0.25)}L${f(x)} ${f(y + q)}L${f(x - q * 0.25)} ${f(y + q * 0.25)}L${f(x - q)} ${f(y)}L${f(x - q * 0.25)} ${f(y - q * 0.25)}z" fill="${kl}" opacity="${op}"/>`;
    switch (c.rijk) {
      case 'v':
        s += `<path d="M0 125V96C10 88 14 100 22 92C28 84 34 98 42 90C50 80 56 96 64 88C72 80 80 96 88 88C94 84 98 90 100 88V125z" fill="#ff5a1a" opacity=".35"/><path d="M0 125V106C12 100 20 108 30 102C40 96 50 108 60 102C70 96 84 108 100 100V125z" fill="#ffb347" opacity=".3"/>`;
        for (let i = 0; i < 10; i++) s += `<circle cx="${f(6 + r() * 88)}" cy="${f(10 + r() * 90)}" r="${f(0.5 + r())}" fill="#ffcf6e" opacity="${f(0.4 + r() * 0.5)}"/>`;
        break;
      case 'w':
        s += [14, 38, 62, 84].map(x => `<path d="M${x} 0L${x + 10} 0L${x - 6 + r() * 4} 125L${x - 14} 125z" fill="#bff6ff" opacity=".06"/>`).join('');
        for (let i = 0; i < 9; i++) { const x = 8 + r() * 84, y = 10 + r() * 90, q = 0.8 + r() * 2.2; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="none" stroke="#bff6ff" stroke-width=".5" opacity=".6"/>`; }
        s += `<path d="M6 125C4 110 10 104 8 92C12 102 10 112 14 125zM88 125C86 112 94 106 92 96C96 106 94 116 96 125z" fill="#0a3a2a" opacity=".8"/>`;
        break;
      case 'b':
        s += `<path d="M0 0H12C10 40 14 80 10 125H0zM100 0H90C92 40 86 80 90 125H100z" fill="#0b1f0d" opacity=".75"/>`;
        s += [[18, 20], [80, 30], [24, 50], [76, 14]].map(([x, y]) => `<path d="M${x} ${y}q5 -5 10 -2q-4 6 -10 2z" fill="#4f8a2e" opacity=".5"/>`).join('');
        for (let i = 0; i < 8; i++) s += `<circle cx="${f(10 + r() * 80)}" cy="${f(10 + r() * 90)}" r="${f(0.6 + r() * 0.8)}" fill="#eaff8a" opacity="${f(0.5 + r() * 0.5)}"/>`;
        s += `<path d="M0 125V104C20 98 40 106 60 100C76 96 90 102 100 100V125z" fill="#16331a"/>`;
        break;
      case 's':
        s += `<path d="M0 70L14 50L24 62L38 36L52 58L64 44L78 64L90 48L100 58V125H0z" fill="#5a2c26" opacity=".7"/><path d="M0 90L18 74L32 86L50 70L66 86L82 72L100 84V125H0z" fill="#2a1418" opacity=".85"/>`;
        s += [[12, 104, 7], [86, 106, 8], [22, 110, 5]].map(([x, y, q]) => `<path d="M${x - q / 2} ${y}L${x} ${y - q * 1.6}L${x + q / 2} ${y}z" fill="${R.ring}" opacity=".45"/>`).join('');
        break;
      case 'l':
        s += [[18, 24, 10], [78, 18, 12], [70, 44, 8], [14, 58, 9]].map(([x, y, q]) => `<g fill="#fff" opacity=".13"><circle cx="${x}" cy="${y}" r="${q}"/><circle cx="${x + q}" cy="${y + 2}" r="${q * 0.8}"/><circle cx="${x - q}" cy="${y + 3}" r="${q * 0.7}"/></g>`).join('');
        s += `<path d="M84 8L78 26L84 26L76 46" stroke="#fff27a" stroke-width="1.4" fill="none" opacity=".75"/>`;
        s += `<path d="M0 125V104C16 96 30 108 46 100C62 94 80 106 100 98V125z" fill="#fff" opacity=".12"/>`;
        break;
      case 'i':
        s += `<path d="M0 30C30 18 60 40 100 22L100 34C60 52 30 30 0 42z" fill="#b6ffd8" opacity=".25"/>`;
        for (let i = 0; i < 10; i++) { const x = 6 + r() * 88, y = 8 + r() * 96, q = 1 + r() * 1.5; s += `<path d="M${f(x - q)} ${f(y)}h${f(2 * q)}M${f(x)} ${f(y - q)}v${f(2 * q)}M${f(x - q * 0.7)} ${f(y - q * 0.7)}l${f(1.4 * q)} ${f(1.4 * q)}M${f(x + q * 0.7)} ${f(y - q * 0.7)}l${f(-1.4 * q)} ${f(1.4 * q)}" stroke="#fff" stroke-width=".5" opacity=".8"/>`; }
        s += `<path d="M0 125V100L8 84L14 102L22 90L28 108L36 125zM100 125V96L92 82L86 100L80 92L74 110L66 125z" fill="#e6fbff" opacity=".55"/>`;
        break;
      case 'n':
        for (let i = 0; i < 16; i++) s += `<circle cx="${f(4 + r() * 92)}" cy="${f(4 + r() * 80)}" r="${f(0.3 + r() * 0.7)}" fill="#fff" opacity="${f(0.4 + r() * 0.6)}"/>`;
        s += `<circle cx="80" cy="20" r="9" fill="#f0e6ff" opacity=".85"/><circle cx="84" cy="17" r="8" fill="${R.lucht[1]}"/>`;
        s += `<path d="M0 108C20 100 40 112 60 104C80 98 92 106 100 102V125H0z" fill="#c48bff" opacity=".12"/>`;
        break;
      default:
        s += [...Array(12)].map((_, i) => `<path d="M50 64L${f(50 + Math.cos(i * 0.5236) * 90)} ${f(64 + Math.sin(i * 0.5236) * 90)}L${f(50 + Math.cos(i * 0.5236 + 0.2) * 90)} ${f(64 + Math.sin(i * 0.5236 + 0.2) * 90)}z" fill="#fff7c8" opacity=".07"/>`).join('');
        for (let i = 0; i < 7; i++) s += ster(8 + r() * 84, 8 + r() * 92, 1.5 + r() * 2.5, '#fff7c8', f(0.5 + r() * 0.5));
    }
    // de aetherring
    s += `<circle cx="50" cy="64" r="34" fill="url(#ri)"/>`;
    s += `<circle cx="50" cy="64" r="31" fill="none" stroke="${R.ring}" stroke-width="1" opacity=".55"/>`;
    s += `<circle cx="50" cy="64" r="28" fill="none" stroke="${R.ring}" stroke-width="2.2" stroke-dasharray=".8 3.6" opacity=".55" transform="rotate(${f(r() * 30)} 50 64)"/>`;
    s += `<circle cx="50" cy="64" r="24.5" fill="none" stroke="${R.ring}" stroke-width=".5" opacity=".35"/>`;
    s += `<ellipse cx="50" cy="101" rx="26" ry="4.5" fill="#000" opacity=".35"/>`;
    return s;
  }

  // ---------------------------------------------------------------- pracht voor sterke wezens
  // vanaf niveau 7 een gloed achter het wezen, vanaf 11 runen op de ring, vanaf 15 vonken, vanaf 17 een stralenkrans
  const aura = c => (c.n < 7 ? '' : `<ellipse cx="50" cy="66" rx="${f(26 + c.n * 0.5)}" ry="${f(28 + c.n * 0.5)}" fill="url(#g)" opacity="${f(0.12 + c.n * 0.012)}"/>`);
  function runen(c) {
    if (c.n < 11) return '';
    const R = RIJK[c.rijk], tekens = ['M-2 -3L0 3L2 -3', 'M-2 -3V3M-2 0L2 -3M-2 0L2 3', 'M0 -3V3M-2 -1L2 1', 'M-2 3L0 -3L2 3M-1 1H1', 'M-2 -3H2L-2 3H2', 'M0 -3L2 0L0 3L-2 0z'];
    let s = '';
    const n = Math.min(8, 4 + Math.floor((c.n - 11) / 2));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + c.r() * 0.3, x = 50 + Math.cos(a) * 31, y = 64 + Math.sin(a) * 31;
      s += `<path d="${tekens[(i + c.n) % tekens.length]}" transform="translate(${f(x)} ${f(y)}) scale(.8)" stroke="${R.ring}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    }
    return `<g opacity=".85">${s}</g>`;
  }
  function vonken(c) {
    if (c.n < 15) return '';
    let s = '';
    for (let i = 0; i < 3 + (c.n - 15); i++) {
      const h = c.r() * Math.PI * 2, d = 33 + c.r() * 8, x = 50 + Math.cos(h) * d * 0.95, y = 64 + Math.sin(h) * d, q = 1.2 + c.r() * 1.6;
      s += `<path d="M${f(x)} ${f(y - q * 2)}Q${f(x)} ${f(y)} ${f(x + q * 2)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + q * 2)}Q${f(x)} ${f(y)} ${f(x - q * 2)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - q * 2)}z" fill="#fff" opacity=".9"/>`;
    }
    return s;
  }
  function halo(c) {
    if (c.n < 17 || c.kroon || !c.kop) return '';
    const [x, y] = c.kop;
    return `<ellipse cx="${x}" cy="${y}" rx="10" ry="2.8" fill="none" stroke="url(#g)" stroke-width="4" opacity=".7"/><ellipse cx="${x}" cy="${y}" rx="9" ry="2.4" fill="none" stroke="url(#gd)" stroke-width="1.4"/>`;
  }

  // ---------------------------------------------------------------- het kaartframe
  function frame(c) {
    const t = TIER[tierVan(c.n)], pips = ((c.n - 1) % 4) + 1;
    let s = `<path fill-rule="evenodd" d="M8 0H92A8 8 0 0 1 100 8V117A8 8 0 0 1 92 125H8A8 8 0 0 1 0 117V8A8 8 0 0 1 8 0zM10 5.5A4.5 4.5 0 0 0 5.5 10V115A4.5 4.5 0 0 0 10 119.5H90A4.5 4.5 0 0 0 94.5 115V10A4.5 4.5 0 0 0 90 5.5z" fill="url(#fr)"/>`;
    s += `<rect x="5.5" y="5.5" width="89" height="114" rx="4.5" fill="none" stroke="${t.st[3]}" stroke-width=".8"/>`;
    s += `<rect x="1.6" y="1.6" width="96.8" height="121.8" rx="6.6" fill="none" stroke="${t.st[0]}" stroke-width=".5" opacity=".8"/>`;
    // hoeken
    const hoek = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 12}Q${x} ${y} ${x + sx * 12} ${y}" stroke="url(#fr)" stroke-width="2" fill="none"/><path d="M${x + sx * 2} ${y + sy * 8}Q${x + sx * 2} ${y + sy * 2} ${x + sx * 8} ${y + sy * 2}" stroke="${t.st[0]}" stroke-width=".6" fill="none" opacity=".8"/><circle cx="${x + sx * 3.2}" cy="${y + sy * 3.2}" r="1.6" fill="${t.st[1]}" stroke="${t.st[3]}" stroke-width=".5"/>`;
    s += hoek(6, 6, 1, 1) + hoek(94, 6, -1, 1) + hoek(6, 119, 1, -1) + hoek(94, 119, -1, -1);
    // rijk-teken linksonder, niveaustipjes rechtsonder (boven het frame)
    s += `<g transform="translate(16 109)"><circle r="5" fill="${t.st[3]}" stroke="url(#fr)" stroke-width="1.2"/><circle r="2.6" fill="${RIJK[c.rijk].ring}"/><circle r="1" cx="-.8" cy="-.8" fill="#fff" opacity=".8"/></g>`;
    for (let i = 0; i < pips; i++) s += `<path d="M${84 - i * 5} 105.5l2 3l-2 3l-2 -3z" fill="${t.st[1]}" stroke="${t.st[3]}" stroke-width=".5"/>`;
    return s;
  }

  // ---------------------------------------------------------------- kleuren en kenmerken van een kaart
  function kenmerken(k) {
    const r = rng(hash(k.id + '/aetherium')), R = RIJK[k.rijk], nm = k.naam.toLowerCase();
    const kies = l => l[Math.floor(r() * l.length)];
    // zelfde vorm in hetzelfde rijk? dan een andere kleur uit het rijk (vi = de hoeveelste)
    const hue = (k.vi ? R.hues[(k.vi - 1 + (hash(k.vorm + k.rijk) % R.hues.length)) % R.hues.length] + (k.vi > R.hues.length ? 18 : 0) : kies(R.hues)) + (r() - 0.5) * 16, sat = R.s[0] + r() * (R.s[1] - R.s[0]), lig = R.l[0] + r() * (R.l[1] - R.l[0]);
    const hue2 = hue + (r() < 0.5 ? 28 : -32) + (r() - 0.5) * 20;
    const kontrast = r() < 0.35;
    const a = kontrast ? hsl(hue + 180, 95, 66) : R.gloed;
    const hoornSoort = kies(['spits', 'ram', 'gewei', 'kristal', 'spits']);
    const hoog = k.n / 20;
    const c = {
      naam: nm, rijk: k.rijk, n: k.n, r,
      k: kies,
      b: hsl(hue, sat, lig), d: hsl(hue, sat, lig - 18), dd: hsl(hue, sat * 0.9, lig - 12), l: hsl(hue + 8, Math.min(100, sat + 5), lig + 20), o: hsl(hue, Math.min(60, sat), 10),
      m: hsl(hue2, sat * 0.8, Math.min(86, lig + 22)), ml: hsl(hue2, sat * 0.6, Math.min(94, lig + 34)),
      a, iris: kontrast ? a : hsl(hue + 150, 70, 45), roze: hsl(hue2 + 330, 60, 72),
      huid: hsl(30 + r() * 15, 40, 72), huidBoom: hsl(26 + r() * 10, 38, 26 + r() * 8),
      manenKl: hsl(hue2, sat * 0.7, lig - 8),
      oog: kies(['rond', 'spleet', 'gloei']),
      hoorn: r() < 0.25 + hoog * 0.6 ? hoornSoort : null,
      stekel: r() < 0.2 + hoog * 0.4,
      manen: r() < 0.4,
      tand: r() < 0.5,
      patroon: r() < 0.55,
      extra: r() < 0.3 + hoog * 0.3,
      kroon: heeft(nm, 'koning', 'vorst', 'keizer') && k.vorm !== 'ho',
      goud: k.n >= 9 && r() < 0.35 + hoog * 0.6,
      lijf: 0.9 + r() * 0.22,
      hoornKl: kies([['#fff6e0', '#c8b48a'], ['#fff0a0', '#b07a10'], ['#6a6a78', '#16161e'], [R.ring, hsl(hue, 50, 30)]])
    };
    return c;
  }

  const CACHE = new Map();
  /** De complete SVG van een kaart (zonder getallen). */
  function svg(k) {
    if (!k) return '';
    if (CACHE.has(k.id)) return CACHE.get(k.id);
    const c = kenmerken(k), R = RIJK[k.rijk], t = TIER[tierVan(k.n)];
    const maat = (k.vorm === 'dr' ? 0.84 : 0.86) + k.n * (k.vorm === 'dr' ? 0.007 : 0.01), spiegel = ['vv', 'dr', 'zw'].includes(k.vorm) && c.r() < 0.5;
    const tr = `translate(50 66) scale(${spiegel ? -f(maat * 100) / 100 : f(maat * 100) / 100} ${f(maat * 100) / 100}) translate(-50 -66)`;
    const frGrad = t.naam === 'sterren'
      ? `<linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.st[0]}"/><stop offset=".35" stop-color="${t.st[1]}"/><stop offset=".65" stop-color="${t.st[2]}"/><stop offset="1" stop-color="#c9a0ff"/></linearGradient>`
      : `<linearGradient id="fr" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${t.st[0]}"/><stop offset=".3" stop-color="${t.st[1]}"/><stop offset=".55" stop-color="${t.st[2]}"/><stop offset=".8" stop-color="${t.st[1]}"/><stop offset="1" stop-color="${t.st[2]}"/></linearGradient>`;
    const defs = `<defs>
<linearGradient id="lu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${R.lucht[0]}"/><stop offset=".55" stop-color="${R.lucht[1]}"/><stop offset="1" stop-color="${R.lucht[2]}"/></linearGradient>
<radialGradient id="ri"><stop offset="0" stop-color="${R.ring}" stop-opacity=".42"/><stop offset=".65" stop-color="${R.ring}" stop-opacity=".1"/><stop offset="1" stop-color="${R.ring}" stop-opacity="0"/></radialGradient>
<radialGradient id="h" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${c.l}"/><stop offset=".5" stop-color="${c.b}"/><stop offset="1" stop-color="${c.d}"/></radialGradient>
<radialGradient id="m" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="${c.ml}"/><stop offset="1" stop-color="${c.m}"/></radialGradient>
<radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c.a}"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></radialGradient>
<linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.l}" stop-opacity=".95"/><stop offset=".6" stop-color="${c.b}" stop-opacity=".9"/><stop offset="1" stop-color="${c.d}" stop-opacity=".85"/></linearGradient>
<linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.l}" stop-opacity=".95"/><stop offset=".45" stop-color="${c.b}" stop-opacity=".85"/><stop offset="1" stop-color="${c.d}" stop-opacity="0"/></linearGradient>
<linearGradient id="ho" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.hoornKl[1]}"/><stop offset="1" stop-color="${c.hoornKl[0]}"/></linearGradient>
<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c0"/><stop offset=".5" stop-color="#f0bf3c"/><stop offset="1" stop-color="#a56d0c"/></linearGradient>
${frGrad}
<clipPath id="kn"><rect x="5.5" y="5.5" width="89" height="114" rx="4.5"/></clipPath>
</defs>`;
    const wezen = (V[k.vorm] || V.kn)(c);
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125">${defs}<g clip-path="url(#kn)">${achtergrond(c)}${runen(c)}<g transform="${tr}">${aura(c)}${wezen}${halo(c)}</g>${vonken(c)}` +
      `<rect x="5.5" y="5.5" width="89" height="114" rx="4.5" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/></g>${frame(c)}</svg>`;
    CACHE.set(k.id, out);
    return out;
  }

  /** Achterkant (voor kaarten die je nog niet hebt). */
  function achterkant() {
    let st = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; st += `<path d="M50 62.5L${f(50 + Math.cos(a) * 30)} ${f(62.5 + Math.sin(a) * 30)}" stroke="#e8c25a" stroke-width=".5" opacity=".35"/>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125"><defs><radialGradient id="a" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#3a2470"/><stop offset="1" stop-color="#0c0820"/></radialGradient><linearGradient id="fr" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#8a7a9a"/><stop offset=".5" stop-color="#4a3e5c"/><stop offset="1" stop-color="#2a2238"/></linearGradient></defs>` +
      `<rect width="100" height="125" rx="8" fill="url(#fr)"/><rect x="5.5" y="5.5" width="89" height="114" rx="4.5" fill="url(#a)"/>` + st +
      `<circle cx="50" cy="62.5" r="26" fill="none" stroke="#e8c25a" stroke-width="1" opacity=".55"/><circle cx="50" cy="62.5" r="22" fill="none" stroke="#e8c25a" stroke-width="2" stroke-dasharray=".8 3.4" opacity=".5"/>` +
      `<path d="M50 44L54 58.5L68 62.5L54 66.5L50 81L46 66.5L32 62.5L46 58.5z" fill="#e8c25a" opacity=".75"/><circle cx="50" cy="62.5" r="3" fill="#fff7c8"/></svg>`;
  }

  const api = { svg, achterkant, RIJK, TIER, tierVan, vormen: Object.keys(V) };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AetherKunst = api;
})(typeof window !== 'undefined' ? window : globalThis);
