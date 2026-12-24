/* Kroonrijk — de spelregels, los van het scherm. Alles gaat via opdrachten (doe) en rekenstappen (tik), met een vaste
   toevalsgenerator in de staat: dezelfde begintoestand en dezelfde opdrachten geven overal precies hetzelfde spel.
   Zo kunnen later twee telefoons samen spelen door alleen de opdrachten te sturen. Daarom hier geen Math.random of klok.

   Staat S (gaat als JSON in de opslag): n kaartmaat, t tik, ter terrein ('.' gras, 'w' water, 'b' brug), rt/rn bron per
   vakje, sp spelers (de laatste kan 'wild' zijn: de draak), e eenheden (k: 'u') en gebouwen (k: 'g'),
   vd vondsten (kisten, een wilde eenhoorn, een gevangene), pijl, gez (wat speler 0 ooit zag), lvl (level), uit (uitslag). */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const R = node ? require('./regels.js') : root.KRegels;
  const Pad = node ? require('./pad.js') : root.KPad;
  const { TIK, EENHEID, GEBOUW, STOF, BRON, TIJDPERK, SMEDERIJ, VOLK } = R;

  // ---------------------------------------------------------------- hulpjes
  function toeval(S) { S.zaad = (S.zaad + 0x6D2B79F5) >>> 0; let t = S.zaad; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const pak = (S, id) => S._.op.get(id) || null;
  const info = e => (e.k === 'u' ? EENHEID[e.t] : GEBOUW[e.t]);
  const rechthoek = e => (e.k === 'u' ? [e.x, e.y, e.x, e.y] : [e.x, e.y, e.x + info(e).w, e.y + info(e).w]);
  /** Afstand van een punt tot een eenheid of gebouw (tot de rand). */
  function afst(x, y, e) {
    const r = rechthoek(e), dx = x < r[0] ? r[0] - x : x > r[2] ? x - r[2] : 0, dy = y < r[1] ? r[1] - y : y > r[3] ? y - r[3] : 0;
    return Math.sqrt(dx * dx + dy * dy);
  }
  const midden = e => (e.k === 'u' ? [e.x, e.y] : [e.x + info(e).w / 2, e.y + info(e).w / 2]);
  const meld = (S, ev) => { S._.ev.push(ev); };
  const kanBetalen = (sp, p) => Object.keys(p).every(r => sp[r] >= p[r]);
  const betaal = (sp, p, f) => { for (const r in p) sp[r] -= Math.round(p[r] * (f || 1)); };
  const maxVolk = (S, p) => Math.min(R.MAXVOLK, S.e.reduce((a, e) => a + (e.k === 'g' && e.p === p && e.af < 0 ? info(e).volk || 0 : 0), 0));
  const volk = (S, p) => S.e.reduce((a, e) => a + (e.k === 'u' && e.p === p ? 1 : 0), 0);
  const heeft = (S, p, t) => S.e.some(e => e.k === 'g' && e.p === p && e.t === t && e.af < 0);
  const vijand = (S, a, b) => a !== b && !S.sp[b].uit;
  const ZACHT = { knecht: 1, koets: 1, eenhoorn: 1 };                     // geen soldaten: vechten niet uit zichzelf
  const soldaat = u => u.k === 'u' && !ZACHT[u.t];
  const onder = e => e.k === 'u' && e.o.s === 'graaf';                    // onder de grond: niemand ziet of raakt hem
  /** Kan speler p hier niet lopen? Door je eigen poort wel. */
  const dicht = (S, p, i) => S._.blok[i] && S._.poort[i] !== p + 1;
  const vakI = (S, x, y) => Math.floor(y) * S.n + Math.floor(x);
  /** Prijs en tijd van iets in de rij: een eenheid, een verbetering of het volgende tijdperk. */
  function item(S, p, t) {
    const sp = S.sp[p];
    if (t === 'tijdperk') return TIJDPERK[sp.tijdperk + 1] || null;
    if (SMEDERIJ[t]) return SMEDERIJ[t].stap[sp.tech[t]] || null;
    const E = EENHEID[t], snel = (t === 'ridder' || t === 'griffioen') && VOLK[sp.volk].ruiter;
    return snel ? { p: E.p, tijd: E.tijd / snel } : E;
  }
  const isEenheid = t => t !== 'tijdperk' && !SMEDERIJ[t];

  // ---------------------------------------------------------------- dag, nacht en weer (volgt uit de tijd, dus overal gelijk)
  const DAG = 270, BUI = 75;
  /** Hoe donker is het: 0 (dag) tot 1 (diepe nacht). */
  function nacht(S) {
    if (S.wr === 'nacht') return 1; if (!S.wr) return 0;
    const s = (S.t / TIK) % DAG, a = 165, b = 185, c = 245, d = 265;
    return s < a || s > d ? 0 : s < b ? (s - a) / (b - a) : s < c ? 1 : (d - s) / (d - c);
  }
  function regent(S) {
    if (!S.wr) return false;
    const blok = Math.floor(S.t / TIK / BUI); if (blok < 1) return false;
    let h = Math.imul(blok + 11, 374761393) + (S.z0 | 0); h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100 < 28;
  }

  // ---------------------------------------------------------------- opzetten, bewaren en laden
  /** Alles wat uit de staat volgt en niet bewaard hoeft te worden. */
  function bereid(S) {
    const n = S.n, _ = { op: new Map(), blok: new Uint8Array(n * n), geb: new Int32Array(n * n), zie: new Uint8Array(n * n), poort: new Uint8Array(n * n), ev: [], vuil: false, bak: [], ik: 0, blind: false };
    Object.defineProperty(S, '_', { value: _, enumerable: false, configurable: true, writable: true });
    for (let i = 0; i < n * n; i++) if (S.ter[i] === 'w' || S.rt[i] !== '.') _.blok[i] = 1;
    for (const e of S.e) { _.op.set(e.id, e); if (e.k === 'g') vul(S, e, true); }
    kijk(S);
    return S;
  }
  function vul(S, g, aan) {
    const w = info(g).w;
    for (let y = g.y; y < g.y + w; y++) for (let x = g.x; x < g.x + w; x++) { const i = y * S.n + x; S._.geb[i] = aan ? g.id : 0; if (!info(g).vlak) S._.blok[i] = aan ? 1 : 0; if (g.t === 'poort') S._.poort[i] = aan && g.af < 0 ? g.p + 1 : 0; }
  }
  const speler = s => ({ volk: s.volk, wild: s.volk === 'wild', v: s.v == null ? 200 : s.v, h: s.h == null ? 200 : s.h, g: s.g == null ? 100 : s.g, s: s.s == null ? 100 : s.s, tijdperk: s.tijdperk || 1, ai: s.ai ? { n: s.ai, golf: 0, straks: 0 } : null, uit: false, alarm: null, tech: { zwaard: 0, pijl: 0, harnas: 0, gereed: 0 }, geenHeld: !!s.geenHeld, vk: 0, feest: 0, spion: 0, tel: { v: 0, h: 0, g: 0, s: 0, dood: 0, weg: 0, kist: 0 } });
  /** kaart = { n, ter, rt, rn }, spelers = [{ volk, ai?, v, h, g, s }]; opts.wr: dag, nacht en weer (true, false of 'nacht') */
  function nieuw(kaart, spelers, opts) {
    opts = opts || {};
    const S = {
      v: 2, n: kaart.n, t: 0, zaad: (opts.zaad || 1) >>> 0, z0: (opts.zaad || 1) >>> 0, wr: opts.wr || false, vd: [], ter: kaart.ter, rt: kaart.rt.slice(), rn: kaart.rn.slice(), id: 1, e: [], pijl: [],
      sp: spelers.map(speler),
      gez: new Array(kaart.n * kaart.n).fill(0), lvl: opts.lvl || null, uit: null
    };
    return bereid(S);
  }
  function eenheid(S, p, t, x, y) {
    const u = { k: 'u', id: S.id++, p, t, x, y, hp: EENHEID[t].hp, o: { s: 'niets' }, pad: null, pi: 0, cd: 0, dr: null, dn: 0, w: 0, a: 0, kx: 1 };
    S.e.push(u); S._.op.set(u.id, u); return u;
  }
  function gebouw(S, p, t, x, y, klaar) {
    const g = { k: 'g', id: S.id++, p, t, x, y, hp: klaar ? GEBOUW[t].hp : Math.round(GEBOUW[t].hp * 0.1), af: klaar ? -1 : 0, rij: [], cd: 0, rally: null };
    S.e.push(g); S._.op.set(g.id, g); vul(S, g, true); return g;
  }
  const bewaar = S => JSON.stringify(Object.assign({}, S, { rt: S.rt.join(''), gez: S.gez.join('') }));
  function laad(tekst) {
    try {
      const S = typeof tekst === 'string' ? JSON.parse(tekst) : tekst;
      if (!S || S.v !== 2 || !S.n || !Array.isArray(S.e) || !Array.isArray(S.sp) || !Array.isArray(S.vd)) return null;
      S.rt = Array.from(S.rt); S.gez = Array.from(S.gez, Number);
      if (S.rt.length !== S.n * S.n || S.ter.length !== S.n * S.n || S.gez.length !== S.n * S.n) return null;
      return bereid(S);
    } catch (e) { return null; }
  }

  // ---------------------------------------------------------------- zicht
  function kijk(S) {
    const n = S.n, zie = S._.zie, donker = nacht(S); zie.fill(0);
    for (const e of S.e) {
      if ((e.p !== S._.ik && !(e.t === 'slot' && S.sp[S._.ik].spion > S.t)) || onder(e)) continue;
      const [mx, my] = midden(e), z = e.p !== S._.ik ? 11 : e.k === 'g' && e.af >= 0 ? 2 : info(e).zicht * (1 - donker * (e.k === 'g' ? 0.15 : 0.35)), z2 = z * z;
      for (let y = Math.max(0, Math.floor(my - z)); y <= Math.min(n - 1, my + z); y++) for (let x = Math.max(0, Math.floor(mx - z)); x <= Math.min(n - 1, mx + z); x++) {
        const dx = x + 0.5 - mx, dy = y + 0.5 - my;
        if (dx * dx + dy * dy <= z2) { zie[y * n + x] = 1; S.gez[y * n + x] = 1; }
      }
    }
  }
  /** Ziet speler 0 dit nu? */
  /** Door wiens ogen kijken we op deze telefoon? gezien = wat die speler al ontdekt had (tekst van nullen en enen), of leeg. */
  function kijker(S, p, gezien) { S._.ik = p; const g = gezien && gezien.length === S.n * S.n ? Array.from(gezien, Number) : null; for (let i = 0; i < S.gez.length; i++) S.gez[i] = g ? g[i] : 0; kijk(S); return S; }
  function zichtbaar(S, e) {
    if (onder(e)) return false; if (e.p === S._.ik) return true;
    const w = e.k === 'g' ? info(e).w : 1, bx = Math.floor(e.x), by = Math.floor(e.y);
    for (let y = by; y < by + w; y++) for (let x = bx; x < bx + w; x++) if (S._.zie[y * S.n + x]) return true;
    return false;
  }

  // ---------------------------------------------------------------- lopen
  function ga(S, u, doel, naast) {
    if (EENHEID[u.t].vliegt) {                                            // vliegen gaat recht op het doel af
      const k = (v, a, b) => Math.max(a + 0.5, Math.min(b + 0.5, v)); u.pad = [k(u.x, doel[0], doel[2]), k(u.y, doel[1], doel[3])]; u.pi = 0; return true;
    }
    const r = Pad.zoek(S._.blok, S.n, Math.floor(u.x), Math.floor(u.y), doel, naast, S._.poort, u.p + 1);
    u.pad = r.pad; u.pi = 0;
    return r.raak;
  }
  const vakVan = e => (e.k === 'u' ? [Math.floor(e.x), Math.floor(e.y), Math.floor(e.x), Math.floor(e.y)] : [e.x, e.y, e.x + info(e).w - 1, e.y + info(e).w - 1]);
  /** Eén stap langs het pad. Geeft true als hij er is (of niet verder kan). */
  function stap(S, u) {
    if (!u.pad || u.pi >= u.pad.length) { u.pad = null; return true; }
    let over = EENHEID[u.t].v / TIK; const vliegt = EENHEID[u.t].vliegt;
    while (over > 0 && u.pi < u.pad.length) {
      const px = u.pad[u.pi], py = u.pad[u.pi + 1];
      if (!vliegt && dicht(S, u.p, vakI(S, px, py))) { u.pad = null; return true; }   // er is iets neergezet: opnieuw zoeken
      const dx = px - u.x, dy = py - u.y, d = Math.sqrt(dx * dx + dy * dy);
      if (dx - dy > 0.05) u.kx = 1; else if (dx - dy < -0.05) u.kx = -1;
      if (d <= over) { u.x = px; u.y = py; u.pi += 2; over -= d; } else { u.x += dx / d * over; u.y += dy / d * over; over = 0; }
    }
    u.a = 1;
    if (u.pi >= u.pad.length) { u.pad = null; return true; }
    return false;
  }
  /** Eenheden duwen elkaar zachtjes uit elkaar (wie aan het werk is blijft staan). */
  function duwen(S) {
    const n = S.n, bak = new Map();
    for (const u of S.e) if (u.k === 'u' && u.a !== 2 && !onder(u)) { const i = Math.floor(u.y) * n + Math.floor(u.x); if (bak.has(i)) bak.get(i).push(u); else bak.set(i, [u]); }
    for (const u of S.e) {
      if (u.k !== 'u' || u.a === 2 || onder(u)) continue;
      const ux = Math.floor(u.x), uy = Math.floor(u.y);
      for (let y = uy - 1; y <= uy + 1; y++) for (let x = ux - 1; x <= ux + 1; x++) for (const w of bak.get(y * n + x) || []) if (w.id > u.id) duwPaar(S, u, w);
    }
  }
  function duwPaar(S, u, w) {
    let dx = w.x - u.x, dy = w.y - u.y, d2 = dx * dx + dy * dy;
    if (d2 > 0.36) return;
    if (d2 < 0.0001) { dx = (u.id % 3) - 1 || 0.5; dy = (w.id % 3) - 1 || -0.5; d2 = dx * dx + dy * dy; }
    const d = Math.sqrt(d2), k = 0.055 / d;
    schuif(S, u, -dx * k, -dy * k); schuif(S, w, dx * k, dy * k);
  }
  function schuif(S, u, dx, dy) {
    const x = u.x + dx, y = u.y + dy;
    if (x < 0.1 || y < 0.1 || x > S.n - 0.1 || y > S.n - 0.1) return;
    if (EENHEID[u.t].vliegt || !dicht(S, u.p, vakI(S, x, y))) { u.x = x; u.y = y; }
  }

  // ---------------------------------------------------------------- verzamelen
  const bronIs = (S, x, y, r) => { const b = BRON[S.rt[y * S.n + x]]; return !!b && b.r === r; };
  /** Dichtstbijzijnde bron van deze soort rond (x, y). */
  function zoekBron(S, x, y, r, straal) {
    let best = null, bd = straal * straal + 1;
    for (let ty = Math.max(0, y - straal); ty <= Math.min(S.n - 1, y + straal); ty++) for (let tx = Math.max(0, x - straal); tx <= Math.min(S.n - 1, x + straal); tx++) {
      if (!bronIs(S, tx, ty, r)) continue;
      const d = (tx - x) * (tx - x) + (ty - y) * (ty - y);
      if (d < bd && vrijNaast(S, tx, ty)) { bd = d; best = [tx, ty]; }
    }
    return best;
  }
  function vrijNaast(S, x, y) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < S.n && b < S.n && !S._.blok[b * S.n + a]) return true; }
    return false;
  }
  function inleverpunt(S, u) {
    let best = null, bd = 1e9;
    for (const g of S.e) if (g.k === 'g' && g.p === u.p && g.af < 0 && info(g).breng) { const d = afst(u.x, u.y, g); if (d < bd) { bd = d; best = g; } }
    return best;
  }
  function klaarMet(u) { u.o = { s: 'niets' }; u.pad = null; }
  function naastVak(u, x, y) { const dx = Math.abs(u.x - x - 0.5), dy = Math.abs(u.y - y - 0.5); return dx <= 1.05 && dy <= 1.05; }

  function werkHaal(S, u) {
    const o = u.o;
    if (u.dr && u.dr !== o.r) { u.dr = null; u.dn = 0; }
    if (u.dn >= R.DRAAG) { u.o = { s: 'breng', na: o }; u.pad = null; return; }
    if (!bronIs(S, o.x, o.y, o.r)) { volgendeBron(S, u); return; }
    if (naastVak(u, o.x, o.y) && !u.pad) { hak(S, u, o); return; }
    if (!u.pad) { if (o.mis > 3) { klaarMet(u); return; } if (!ga(S, u, [o.x, o.y, o.x, o.y], 1)) o.mis = (o.mis || 0) + 1; if (!u.pad.length) { u.pad = null; if (!naastVak(u, o.x, o.y)) volgendeBron(S, u); return; } }
    stap(S, u);
  }
  function volgendeBron(S, u) {
    const o = u.o, b = (o.mis || 0) < 4 && zoekBron(S, o.x, o.y, o.r, 8);
    if (b && !(b[0] === o.x && b[1] === o.y)) { u.o = { s: 'haal', x: b[0], y: b[1], r: o.r, mis: o.mis || 0 }; u.pad = null; return; }
    if (u.dn > 0) { u.o = { s: 'breng', na: { s: 'niets' } }; u.pad = null; return; }
    klaarMet(u);
  }
  /** Hoe snel werkt deze knecht: gereedschap en feest. */
  const vlijt = (S, u) => (1 + S.sp[u.p].tech.gereed * 0.15) * (S.sp[u.p].feest > S.t ? 1.5 : 1);
  function hak(S, u, o) {
    u.a = 2; u.kx = (o.x + 0.5 - u.x) - (o.y + 0.5 - u.y) >= 0 ? 1 : -1; u.w += vlijt(S, u); o.mis = 0;
    if (u.w < STOF[o.r].tempo * TIK) return;
    u.w = 0; u.dr = o.r; u.dn++;
    const i = o.y * S.n + o.x;
    if (--S.rn[i] <= 0) { S.rt[i] = '.'; S._.blok[i] = 0; meld(S, { s: 'op', x: o.x, y: o.y, r: o.r }); }
    else meld(S, { s: 'hak', x: o.x, y: o.y, r: o.r });
  }
  function werkBreng(S, u) {
    const g = u.o.g ? pak(S, u.o.g) : null, d = g && g.af < 0 ? g : inleverpunt(S, u);
    if (!d) { klaarMet(u); return; }
    u.o.g = d.id;
    if (afst(u.x, u.y, d) <= 0.9) {
      const sp = S.sp[u.p], n = Math.round(u.dn * ((sp.ai && R.NIVEAU[sp.ai.n].extra) || 1)); sp[u.dr] += n; sp.tel[u.dr] += n;
      meld(S, { s: 'breng', p: u.p, x: u.x, y: u.y, r: u.dr, n: u.dn });
      u.dn = 0; u.dr = null; u.pad = null; u.o = u.o.na || { s: 'niets' };
      return;
    }
    if (!u.pad) { ga(S, u, vakVan(d), 1); if (!u.pad.length) { klaarMet(u); return; } }
    stap(S, u);
  }
  function werkAkker(S, u) {
    const g = pak(S, u.o.g);
    if (!g || g.p !== u.p) { klaarMet(u); return; }
    if (g.w !== u.id) { const w = g.w && pak(S, g.w); if (w && (w.o.s === 'akker' && w.o.g === g.id || w.o.na && w.o.na.g === g.id)) { andereAkker(S, u, g); return; } g.w = u.id; }
    if (u.dr && u.dr !== 'v') { u.dr = null; u.dn = 0; }
    if (u.dn >= R.DRAAG) { u.o = { s: 'breng', na: u.o }; u.pad = null; return; }
    const px = g.x + 1, py = g.y + 1;
    if (Math.abs(u.x - px) < 1.1 && Math.abs(u.y - py) < 1.1 && !u.pad) { u.a = 2; u.w += vlijt(S, u) * (VOLK[S.sp[u.p].volk].akker || 1); if (u.w >= R.AKKERTEMPO * TIK) { u.w = 0; u.dr = 'v'; u.dn++; } return; }
    if (!u.pad) { ga(S, u, vakVan(g), 0); if (!u.pad.length) { u.pad = null; klaarMet(u); return; } }
    stap(S, u);
  }
  const akkerVrij = (S, g) => { const w = g.w && pak(S, g.w); return !(w && (w.o.s === 'akker' && w.o.g === g.id || w.o.na && w.o.na.g === g.id)); };
  function andereAkker(S, u, bij) {
    let best = null, bd = 12;
    for (const g of S.e) if (g.k === 'g' && g.t === 'akker' && g.p === u.p && g.af < 0 && akkerVrij(S, g)) { const d = afst(bij.x, bij.y, g); if (d < bd) { bd = d; best = g; } }
    if (best) { u.o = { s: 'akker', g: best.id }; u.pad = null; } else klaarMet(u);
  }

  // ---------------------------------------------------------------- bouwen en herstellen
  function werkBouw(S, u) {
    const g = pak(S, u.o.g);
    if (!g || g.p !== u.p || (g.af < 0 && g.hp >= info(g).hp)) { naBouw(S, u, g); return; }
    if (afst(u.x, u.y, g) > 0.95 || (u.pad && u.pad.length)) {
      if (!u.pad) { ga(S, u, vakVan(g), 1); if (!u.pad.length) { u.pad = null; if (afst(u.x, u.y, g) > 0.95) { klaarMet(u); return; } } }
      if (u.pad) { stap(S, u); return; }
    }
    u.a = 2; const max = info(g).hp;
    const m = midden(g); u.kx = (m[0] - u.x) - (m[1] - u.y) >= 0 ? 1 : -1;
    if (g.af >= 0) {
      const eerste = g.bt !== S.t; g.bt = S.t;                            // de eerste bouwer telt helemaal, de rest voor de helft
      const d = (eerste ? 1 : 0.5) * (VOLK[S.sp[u.p].volk].bouw || 1), tot = info(g).tijd * TIK;
      g.af += d; g.hp = Math.min(max, g.hp + max * 0.9 * d / tot);
      if (g.af >= tot) { g.af = -1; if (g.t === 'poort') vul(S, g, true); g.hp = Math.round(g.hp); if (g.hp > max * 0.985) g.hp = max; meld(S, { s: 'klaar', p: g.p, id: g.id, t: g.t }); }
    } else {
      g.hp = Math.min(max, g.hp + max / 400);
      if (S.t % 10 === 0 && S.sp[u.p].h > 0) S.sp[u.p].h--;
      if (S.sp[u.p].h <= 0) klaarMet(u);
    }
  }
  /** Na het bouwen: verder met iets nuttigs. */
  function naBouw(S, u, g) {
    const na = u.o.na;
    u.pad = null; u.o = { s: 'niets' };
    if (g && g.t === 'akker') { u.o = { s: 'akker', g: g.id }; return; }
    const v = S.e.find(e => e.k === 'g' && e.p === u.p && e.af >= 0 && afst(u.x, u.y, e) < 12);
    if (v) { u.o = { s: 'bouw', g: v.id, na }; return; }
    if (g && g.t === 'schuur') { let best = null, bd = 99; for (const r of ['h', 'g', 's', 'v']) { const b = zoekBron(S, g.x, g.y, r, 6); if (b) { const d = Math.abs(b[0] - g.x) + Math.abs(b[1] - g.y); if (d < bd) { bd = d; best = { s: 'haal', x: b[0], y: b[1], r }; } } } if (best) { u.o = best; return; } }
    if (na) u.o = na;
  }
  /** Mag speler p hier dit gebouw neerzetten? Geeft null (mag) of de reden. */
  function magBouwen(S, p, t, x, y) {
    const w = GEBOUW[t].w, n = S.n;
    if (x < 1 || y < 1 || x + w > n - 1 || y + w > n - 1) return 'Buiten de kaart';
    for (let b = y; b < y + w; b++) for (let a = x; a < x + w; a++) {
      const i = b * n + a;
      const g = S._.geb[i] && pak(S, S._.geb[i]);
      if (t === 'poort' && g && g.t === 'muur' && g.p === p) continue;    // een poort mag in je eigen muur
      if (S.ter[i] !== '.' || S.rt[i] !== '.' || g) return 'Hier is geen plek';
      if (p === S._.ik && !S._.blind && !S.gez[i]) return 'Daar ben je nog niet geweest';
    }
    for (const e of S.e) if (e.k === 'u' && e.p !== p && !onder(e) && afst(e.x, e.y, { k: 'g', t, x, y }) < 0.3) return 'Er staat een vijand in de weg';
    return null;
  }

  // ---------------------------------------------------------------- vechten
  const schietend = van => van.k === 'g' || EENHEID[van.t].bereik > 0;
  function schade(S, van, doel) {
    const i = info(van), sp = S.sp[van.p], ver = schietend(van), echt = van.k === 'u' && soldaat(van) && !i.tuig && !sp.wild;
    let basis = van.k === 'g' ? i.schiet.att : i.att + (echt ? R.TIJDBONUS[sp.tijdperk] : 0);
    if (echt || van.k === 'g') basis += (ver ? sp.tech.pijl : sp.tech.zwaard) * 2;
    if (van.sterk > S.t) basis *= 1.45;
    if (ver && !i.tuig && regent(S)) basis *= 0.75;
    const b = (i.bonus && (i.bonus[doel.t] || (doel.k === 'g' && i.bonus.gebouw))) || 1;
    const p = doel.k === 'g' ? 3 : (info(doel).pantser || 0) + (ver ? info(doel).pp || 0 : 0) + (soldaat(doel) && !info(doel).tuig ? S.sp[doel.p].tech.harnas : 0);
    return Math.max(1, Math.round(basis * b - p));
  }
  function raak(S, van, vanP, doel, n) {
    if (!doel || doel.hp <= 0 || onder(doel)) return;
    doel.hp -= n;
    meld(S, { s: 'raak', id: doel.id, n });
    const sp = S.sp[doel.p], [mx, my] = midden(doel);
    if (!sp.alarm || S.t - sp.alarm.t > 80) meld(S, { s: 'alarm', p: doel.p, x: mx, y: my });
    sp.alarm = { x: mx, y: my, t: S.t };
    if (doel.hp <= 0) { dood(S, doel, vanP); return; }
    if (soldaat(doel) && van && van.k === 'u' && doel.o.s === 'niets' && !info(doel).alleenGebouw) doel.o = { s: 'val', g: van.id, auto: [doel.x, doel.y] };
  }
  function dood(S, e, door) {
    e.hp = 0; S._.vuil = true; S._.op.delete(e.id);
    S.sp[e.p].tel.weg++; if (door != null) S.sp[door].tel.dood++;
    if (e.t === 'draak' && door != null) { const sp = S.sp[door]; sp.g += 300; sp.v += 150; sp.h += 150; sp.s += 150; meld(S, { s: 'buit', p: door, x: e.x, y: e.y }); }
    if (e.k === 'g') vul(S, e, false);
    meld(S, { s: 'dood', k: e.k, t: e.t, p: e.p, x: e.x, y: e.y, kx: e.kx, zag: zichtbaar(S, e) });
    if (e.t === 'slot' && !S.e.some(g => g.k === 'g' && g.t === 'slot' && g.p === e.p && g.hp > 0)) verslagen(S, e.p);
  }
  function verslagen(S, p) {
    S.sp[p].uit = true;
    meld(S, { s: 'verslagen', p });
  }
  function schiet(S, van, doel) {
    const [ax, ay] = midden(van), [bx, by] = midden(doel), d = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    const E = van.k === 'u' ? EENHEID[van.t] : null, q = { x: ax, y: ay, h: van.k === 'g' ? 1.8 : 0.6, g: doel.id, bx, by, van: van.id, p: van.p, n: schade(S, van, doel), t0: S.t, t1: S.t + Math.max(2, Math.round(d * (van.t === 'katapult' ? 1.8 : 1.1))) };
    if (van.t === 'katapult') q.s = 'steen'; else if (van.t === 'draak') q.s = 'vuur'; else if (van.t === 'tovenares') q.s = 'vonk';
    if (E && E.spat) q.sp = E.spat;
    S.pijl.push(q);
    meld(S, { s: 'schiet', id: van.id });
  }
  function pijlen(S) {
    if (!S.pijl.length) return;
    S.pijl = S.pijl.filter(p => {
      const d = pak(S, p.g);
      if (d && p.s !== 'steen') { const m = midden(d); p.bx = m[0]; p.by = m[1]; }
      if (S.t < p.t1) return true;
      if (p.sp) spat(S, p, d); else raak(S, pak(S, p.van), p.p, d, p.n);
      return false;
    });
  }
  /** Een steen of vuurbal: het doelwit en iedereen vlakbij (geen eigen mensen). */
  function spat(S, p, d) {
    const van = pak(S, p.van);
    if (d && d.k === 'g') raak(S, van, p.p, d, p.n);
    for (const e of S.e.slice()) if (e.k === 'u' && e.hp > 0 && vijand(S, p.p, e.p) && (e.x - p.bx) * (e.x - p.bx) + (e.y - p.by) * (e.y - p.by) <= p.sp * p.sp) raak(S, van, p.p, e, d && d.k === 'u' ? p.n : Math.round(p.n * 0.3));
    meld(S, { s: 'inslag', x: p.bx, y: p.by, v: p.s });
  }
  /** Beste doelwit in de buurt: soldaten eerst, dan knechten, dan gebouwen. Muren niet: die alleen als ze in de weg staan.
      De draak alleen van dichtbij, anders loopt iedereen er per ongeluk op af. */
  function zoekDoel(S, x, y, p, straal, metGebouw, alleenGebouw) {
    let best = null, bw = 1e9;
    for (const e of S.e) {
      if (e.p === p || e.hp <= 0 || !vijand(S, p, e.p) || (e.k === 'g' ? !metGebouw || GEBOUW[e.t].wal : alleenGebouw) || onder(e)) continue;
      const d = afst(x, y, e);
      if (d > straal || (S.sp[e.p].wild && d > 3)) continue;
      const w = d + (e.k === 'g' ? (e.t === 'toren' || e.t === 'slot' ? 12 : 16) : ZACHT[e.t] ? 3 : 0);
      if (w < bw) { bw = w; best = e; }
    }
    return best;
  }
  const inBereik = (S, u, d) => afst(u.x, u.y, d) <= ((EENHEID[u.t].bereik && Math.max(2, EENHEID[u.t].bereik - (regent(S) && !EENHEID[u.t].tuig ? 1 : 0))) || (d.k === 'g' ? 0.95 : 0.85));
  function werkVal(S, u) {
    const o = u.o, d = pak(S, o.g);
    if (!d || !vijand(S, u.p, d.p) || onder(d)) { naGevecht(S, u); return; }
    if (inBereik(S, u, d)) { slaan(S, u, d); return; }
    if (o.auto && (u.x - o.auto[0]) * (u.x - o.auto[0]) + (u.y - o.auto[1]) * (u.y - o.auto[1]) > (S.sp[u.p].wild ? 42 : 90)) { u.o = { s: 'ga', x: o.auto[0], y: o.auto[1] }; u.pad = null; return; }
    const oud = o.dx === Math.floor(d.x) && o.dy === Math.floor(d.y);
    if (!u.pad || (!oud && (S.t + u.id) % 7 === 0)) {
      if (o.weer > S.t) return;
      const kan = ga(S, u, vakVan(d), 1); o.dx = Math.floor(d.x); o.dy = Math.floor(d.y);
      if (!kan && doorDeMuur(S, u, o)) return;
      if (!kan && !u.pad.length) { u.pad = null; o.weer = S.t + 8; o.mis = (o.mis || 0) + 1; if (o.mis > 4) naGevecht(S, u); return; }
      if (!u.pad.length) { u.pad = null; dichterbij(S, u, d); return; }
    }
    stap(S, u);
    // onderweg naar een gebouw: soldaten die in de weg staan gaan voor
    if (o.na && (S.t + u.id) % 8 === 0) { const x = zoekDoel(S, u.x, u.y, u.p, 4, false); if (x && x.id !== o.g && d.k === 'g') { u.o = { s: 'val', g: x.id, na: o.na, auto: o.auto }; u.pad = null; } }
  }
  /** Het doel is ingemuurd: eerst het dichtstbijzijnde stuk muur of poort omver, daarna verder. */
  function doorDeMuur(S, u, na) {
    let best = null, bd = 1e9;
    for (const e of S.e) if (e.k === 'g' && GEBOUW[e.t].wal && vijand(S, u.p, e.p)) { const d = afst(u.x, u.y, e) + (e.t === 'poort' ? -0.6 : 0); if (d < bd) { bd = d; best = e; } }
    if (!best || bd > 14) return false;
    if (!ga(S, u, vakVan(best), 1)) return false;
    if (!u.pad.length) u.pad = null;
    u.o = { s: 'val', g: best.id, na, muur: true };
    return true;
  }
  /** Al in het vakje ernaast maar net buiten bereik: het laatste stukje rechtdoor. */
  function dichterbij(S, u, d) { const m = midden(d), dx = m[0] - u.x, dy = m[1] - u.y, l = Math.sqrt(dx * dx + dy * dy) || 1, v = EENHEID[u.t].v / TIK; schuif(S, u, dx / l * v, dy / l * v); u.a = 1; }
  function slaan(S, u, d) {
    u.pad = null; u.a = 2;
    const m = midden(d); u.kx = (m[0] - u.x) - (m[1] - u.y) >= 0 ? 1 : -1;
    if (u.cd > 0) return;
    u.cd = Math.round(EENHEID[u.t].wacht * TIK);
    if (EENHEID[u.t].bereik) schiet(S, u, d); else { meld(S, { s: 'slag', id: u.id }); raak(S, u, u.p, d, schade(S, u, d)); }
  }
  function naGevecht(S, u) {
    const o = u.o; u.pad = null;
    if (o.muur) { u.o = o.na; return; }
    const E = EENHEID[u.t], d = soldaat(u) && zoekDoel(S, u.x, u.y, u.p, E.zicht, !!o.na || E.alleenGebouw, E.alleenGebouw);
    if (d) { u.o = { s: 'val', g: d.id, na: o.na, auto: o.auto }; return; }
    u.o = o.na || (o.auto ? { s: 'ga', x: o.auto[0], y: o.auto[1] } : { s: 'niets' });
  }
  function rondkijken(S, u, na) {
    if (!soldaat(u) || (S.t + u.id) % 5) return false;
    const E = EENHEID[u.t], d = zoekDoel(S, u.x, u.y, u.p, E.zicht, !!na, E.alleenGebouw);
    if (!d) return false;
    u.pad = null; u.o = { s: 'val', g: d.id };
    if (na) u.o.na = na; else u.o.auto = [u.x, u.y];
    return true;
  }
  function werkGa(S, u) {
    const o = u.o;
    if (o.s === 'aga' && rondkijken(S, u, o)) return;
    if (!u.pad) {
      if (o.weg || o.mis > 2) { klaarMet(u); return; }
      const tx = Math.max(0, Math.min(S.n - 1, Math.floor(o.x))), ty = Math.max(0, Math.min(S.n - 1, Math.floor(o.y)));
      o.mis = (o.mis || 0) + 1;
      if (!ga(S, u, [tx, ty, tx, ty], 0)) { if (o.s === 'aga' && soldaat(u) && !o.door && doorDeMuur(S, u, Object.assign({}, o, { mis: 0 }))) return; o.weg = true; }
      if (!u.pad.length) { klaarMet(u); return; }
    }
    if (stap(S, u) && Math.abs(u.x - o.x) < 1 && Math.abs(u.y - o.y) < 1) klaarMet(u);
  }
  /** Onder de grond (tunnel van de molratten): na een tijdje komt hij op de gekozen plek boven. */
  function werkGraaf(S, u) {
    const o = u.o; if (S.t < o.tot) return;
    const q = vrijeVak(S, u.p, Math.floor(o.x), Math.floor(o.y)); if (q) { u.x = q[0] + 0.5; u.y = q[1] + 0.5; }
    u.o = { s: 'niets' }; u.pad = null; meld(S, { s: 'opduik', x: u.x, y: u.y, p: u.p });
  }
  function vrijeVak(S, p, x, y) {
    for (let r = 0; r < 6; r++) for (let b = y - r; b <= y + r; b++) for (let a = x - r; a <= x + r; a++) if (a > 0 && b > 0 && a < S.n - 1 && b < S.n - 1 && Math.max(Math.abs(a - x), Math.abs(b - y)) === r && !dicht(S, p, b * S.n + a)) return [a, b];
    return null;
  }
  const WERK = { niets: (S, u) => { rondkijken(S, u, null); if (S.sp[u.p].wild && u.o.s === 'niets' && u.hp < EENHEID[u.t].hp) u.hp = Math.min(EENHEID[u.t].hp, u.hp + 1); }, graaf: werkGraaf, ga: werkGa, aga: werkGa, val: werkVal, haal: werkHaal, breng: werkBreng, akker: werkAkker, bouw: werkBouw };

  // ---------------------------------------------------------------- gebouwen
  function tikGebouw(S, g) {
    if (g.af >= 0 || info(g).wal) return;
    if (g.cd > 0) g.cd--;
    const sch = info(g).schiet;
    if (sch && g.cd <= 0 && (S.t + g.id) % 3 === 0) { const [x, y] = midden(g), d = zoekDoel(S, x, y, g.p, sch.bereik + info(g).w / 2, false); if (d) { g.cd = Math.round(sch.wacht * TIK); schiet(S, g, d); } }
    const q = g.rij[0];
    if (!q) return;
    const it = item(S, g.p, q.t), sp = S.sp[g.p]; if (!it) { g.rij.shift(); return; }
    if (isEenheid(q.t) && q.n === 0 && volk(S, g.p) + opKomst(S, g) >= maxVolk(S, g.p)) { q.vol = 1; return; }
    q.vol = 0;
    if (++q.n < it.tijd * TIK) return;
    g.rij.shift();
    if (q.t === 'tijdperk') { sp.tijdperk++; meld(S, { s: 'tijdperk', p: g.p, n: sp.tijdperk }); }
    else if (SMEDERIJ[q.t]) { sp.tech[q.t]++; meld(S, { s: 'tech', p: g.p, t: q.t, n: sp.tech[q.t] }); }
    else naarBuiten(S, g, q.t);
  }
  /** Hoeveel er in andere gebouwen al in opleiding zijn (die plek is bezet). */
  const opKomst = (S, zelf) => S.e.reduce((a, e) => a + (e.k === 'g' && e.p === zelf.p && e !== zelf && e.rij[0] && isEenheid(e.rij[0].t) && e.rij[0].n > 0 ? 1 : 0), 0);
  function naarBuiten(S, g, t) {
    const w = info(g).w, r = g.rally || { x: g.x + w / 2 - 0.2, y: g.y + w + 1.5 };
    let best = null, bd = 1e9;
    for (let ring = 1; ring < 6 && !best; ring++) for (let y = g.y - ring; y < g.y + w + ring; y++) for (let x = g.x - ring; x < g.x + w + ring; x++) {
      if (x < 0 || y < 0 || x >= S.n || y >= S.n || S._.blok[y * S.n + x]) continue;
      const d = (x + 0.5 - r.x) * (x + 0.5 - r.x) + (y + 0.5 - r.y) * (y + 0.5 - r.y);
      if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) best = [g.x, g.y];
    const u = eenheid(S, g.p, t, best[0] + 0.3 + toeval(S) * 0.4, best[1] + 0.3 + toeval(S) * 0.4);
    if (g.rally) naarPunt(S, u, g.rally);
    meld(S, { s: 'nieuw', p: g.p, id: u.id, t });
  }
  function naarPunt(S, u, r) {
    const tx = Math.floor(r.x), ty = Math.floor(r.y), b = BRON[S.rt[ty * S.n + tx]];
    if (u.t === 'knecht') {
      if (r.r || b) { const soort = b ? b.r : r.r, z = b ? [tx, ty] : zoekBron(S, tx, ty, soort, 8); if (z) { u.o = { s: 'haal', x: z[0], y: z[1], r: soort }; return; } }
      const g = pak(S, S._.geb[ty * S.n + tx]);
      if (g && g.p === u.p && g.af >= 0) { u.o = { s: 'bouw', g: g.id }; return; }
      if (g && g.p === u.p && g.t === 'akker') { u.o = { s: 'akker', g: g.id }; return; }
    }
    u.o = { s: 'ga', x: r.x, y: r.y };
  }

  // ---------------------------------------------------------------- opdrachten
  const eigen = (S, p, ids, knecht) => (ids || []).map(i => pak(S, i)).filter(u => u && u.k === 'u' && u.p === p && !onder(u) && (!knecht || u.t === 'knecht'));
  function opdracht(u, o) { u.o = o; u.pad = null; u.w = 0; }
  // plekken om een groep netjes neer te zetten: van binnen naar buiten
  const PLEK = (() => { const l = []; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) l.push([x, y]); return l.sort((a, b) => (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]) || a[1] - b[1] || a[0] - b[0]); })();
  function spreid(S, us, x, y, o) {
    let k = 0;
    const vrij = (a, b) => a >= 0 && b >= 0 && a < S.n && b < S.n && !dicht(S, us[0].p, vakI(S, a, b));
    for (const u of us) {
      let px = x, py = y;
      if (us.length > 1) while (k < PLEK.length) { const q = PLEK[k++]; if (vrij(x + q[0] * 0.8, y + q[1] * 0.8)) { px = x + q[0] * 0.8; py = y + q[1] * 0.8; break; } }
      opdracht(u, { s: o, x: px, y: py });
    }
  }
  const nuttig = u => (u.o.s === 'haal' || u.o.s === 'akker' ? u.o : u.o.s === 'breng' || u.o.s === 'bouw' ? u.o.na : null);
  /** Eén held tegelijk (ook in opleiding). */
  const magHeld = (S, p) => !S.sp[p].geenHeld && !S.e.some(e => e.p === p && (e.k === 'u' ? EENHEID[e.t].held : e.rij.some(q => EENHEID[q.t] && EENHEID[q.t].held)));
  function inDeRij(S, p, g, t) {
    const it = item(S, p, t);
    if (g.rij.length >= 5) return 'De rij is vol';
    if (!kanBetalen(S.sp[p], it.p)) return 'Je hebt niet genoeg';
    betaal(S.sp[p], it.p); g.rij.push({ t, n: 0 });
    return null;
  }
  /** Vakjes op een rechte lijn (ook schuin: daar kan niemand tussendoor). Hooguit 40. */
  function lijn(x, y, x2, y2) {
    const uit = [], dx = Math.abs(x2 - x), dy = Math.abs(y2 - y), sx = x < x2 ? 1 : -1, sy = y < y2 ? 1 : -1; let f = dx - dy;
    while (uit.length < 40) { uit.push([x, y]); if (x === x2 && y === y2) break; const e = 2 * f; if (e > -dy) { f -= dy; x += sx; } if (e < dx) { f += dx; y += sy; } }
    return uit;
  }
  const VOLKDOE = {
    hof(S, p, c, K) { S.sp[p].feest = S.t + K.duur * TIK; meld(S, { s: 'feest', p }); return null; },
    mol(S, p, c, K) {
      const us = eigen(S, p, c.ids).filter(u => soldaat(u) && !EENHEID[u.t].tuig && !EENHEID[u.t].vliegt && !onder(u)).slice(0, K.max); if (!us.length) return 'Kies eerst soldaten';
      if (!(c.x > 1 && c.y > 1 && c.x < S.n - 1 && c.y < S.n - 1)) return 'Daar kun je niet bovenkomen';
      if (p === S._.ik && !S._.blind && !S.gez[vakI(S, c.x, c.y)]) return 'Daar ben je nog niet geweest';
      if (S.e.some(e => e.k === 'g' && vijand(S, p, e.p) && info(e).schiet && afst(c.x, c.y, e) < 6)) return 'Te dicht bij een toren of slot van de vijand';
      for (const u of us) { const d = Math.sqrt((u.x - c.x) * (u.x - c.x) + (u.y - c.y) * (u.y - c.y)); meld(S, { s: 'duik', x: u.x, y: u.y, p }); opdracht(u, { s: 'graaf', x: c.x, y: c.y, tot: S.t + 25 + Math.round(d * 4) }); }
      return null;
    },
    zwart(S, p, c, K) {
      let rijk = -1, r = -1; S.sp.forEach((s, q) => { if (vijand(S, p, q) && !s.wild) { const t = s.v + s.h + s.g + s.s; if (t > rijk) { rijk = t; r = q; } } }); if (r < 0) return 'Er is niemand om te bespieden';
      const buit = {}; for (const k of ['v', 'h', 'g', 's']) { buit[k] = Math.min(90, Math.floor(S.sp[r][k] * 0.2)); S.sp[r][k] -= buit[k]; S.sp[p][k] += buit[k]; }
      S.sp[p].spion = S.t + K.duur * TIK; meld(S, { s: 'spion', p, van: r, buit }); return null;
    }
  };
  const DOE = {
    ga(S, p, c) { const us = eigen(S, p, c.ids); if (!us.length) return 'Niemand gekozen'; spreid(S, us, c.x, c.y, c.aanval ? 'aga' : 'ga'); return null; },
    val(S, p, c) { const d = pak(S, c.g); if (!d || !vijand(S, p, d.p) || onder(d)) return 'Geen doelwit'; for (const u of eigen(S, p, c.ids)) if (!EENHEID[u.t].vreedzaam && !(EENHEID[u.t].alleenGebouw && d.k === 'u')) opdracht(u, { s: 'val', g: d.id }); return null; },
    haal(S, p, c) {
      const b = BRON[S.rt[c.y * S.n + c.x]]; if (!b) return 'Hier is niets te halen';
      const us = eigen(S, p, c.ids, true); if (!us.length) return 'Alleen hofknechten kunnen verzamelen';
      for (const u of us) opdracht(u, { s: 'haal', x: c.x, y: c.y, r: b.r });
      return null;
    },
    bouw(S, p, c) {
      const G = GEBOUW[c.t], sp = S.sp[p];
      if (!G || !R.BOUWLIJST.includes(c.t)) return 'Dat kan niet';
      if (G.tijdperk > sp.tijdperk) return 'Pas in de ' + TIJDPERK[G.tijdperk].naam;
      const us = eigen(S, p, c.ids, true); if (!us.length) return 'Kies eerst een hofknecht';
      const nee = magBouwen(S, p, c.t, c.x, c.y); if (nee) return nee;
      if (!kanBetalen(sp, G.p)) return 'Je hebt niet genoeg';
      betaal(sp, G.p);
      if (c.t === 'poort') { const m = S._.geb[c.y * S.n + c.x] && pak(S, S._.geb[c.y * S.n + c.x]); if (m) { vul(S, m, false); m.hp = 0; S._.op.delete(m.id); S.e = S.e.filter(e => e !== m); } }
      const g = gebouw(S, p, c.t, c.x, c.y, false);
      for (const u of us) opdracht(u, { s: 'bouw', g: g.id, na: nuttig(u) });
      return null;
    },
    help(S, p, c) {
      const g = pak(S, c.g); if (!g || g.k !== 'g' || g.p !== p) return 'Dat kan niet';
      const us = eigen(S, p, c.ids, true); if (!us.length) return 'Alleen hofknechten kunnen dat';
      for (const u of us) {
        if (g.af >= 0 || g.hp < info(g).hp) opdracht(u, { s: 'bouw', g: g.id, na: nuttig(u) });
        else if (g.t === 'akker') opdracht(u, { s: 'akker', g: g.id });
        else if (info(g).breng && u.dn > 0) opdracht(u, { s: 'breng', g: g.id, na: nuttig(u) });
        else opdracht(u, { s: 'ga', x: g.x + info(g).w / 2, y: g.y + info(g).w + 0.5 });
      }
      return null;
    },
    muur(S, p, c) {                                                       // een rij muren van (x, y) naar (x2, y2)
      const G = GEBOUW.muur, sp = S.sp[p], us = eigen(S, p, c.ids, true); if (!us.length) return 'Kies eerst een hofknecht';
      if (G.tijdperk > sp.tijdperk) return 'Pas in de ' + TIJDPERK[G.tijdperk].naam;
      let eerste = null;
      for (const [x, y] of lijn(c.x, c.y, c.x2, c.y2)) { if (magBouwen(S, p, 'muur', x, y) || !kanBetalen(sp, G.p)) continue; betaal(sp, G.p); const g = gebouw(S, p, 'muur', x, y, false); eerste = eerste || g; }
      if (!eerste) return kanBetalen(sp, G.p) ? 'Hier is geen plek' : 'Je hebt niet genoeg';
      for (const u of us) opdracht(u, { s: 'bouw', g: eerste.id, na: nuttig(u) });
      return null;
    },
    maak(S, p, c) {
      const g = pak(S, c.g), E = EENHEID[c.t], sp = S.sp[p];
      if (!g || g.p !== p || g.af >= 0 || !E || !(info(g).maakt || []).includes(c.t)) return 'Dat kan niet';
      if (E.tijdperk > sp.tijdperk) return 'Pas in de ' + TIJDPERK[E.tijdperk].naam;
      if (E.held && !magHeld(S, p)) return sp.geenHeld ? 'In dit level kun je geen held oproepen' : 'Je hebt al een held';
      return inDeRij(S, p, g, c.t);
    },
    smeed(S, p, c) {
      const g = pak(S, c.g); if (!g || g.p !== p || g.af >= 0 || !info(g).smeedt || !SMEDERIJ[c.t]) return 'Dat kan niet';
      if (!item(S, p, c.t)) return 'Beter dan dit wordt het niet';
      if (S.e.some(e => e.k === 'g' && e.p === p && e.rij.some(q => q.t === c.t))) return 'Daar ben je al mee bezig';
      return inDeRij(S, p, g, c.t);
    },
    tijdperk(S, p, c) {
      const g = pak(S, c.g), sp = S.sp[p], T = TIJDPERK[sp.tijdperk + 1];
      if (!g || g.p !== p || g.t !== 'slot') return 'Dat kan niet';
      if (!T) return 'Je bent al zo ver als je kunt';
      if (g.rij.some(q => q.t === 'tijdperk')) return 'Je bent er al mee bezig';
      if (!T.nodig.some(t => heeft(S, p, t))) return 'Bouw eerst een ' + T.nodig.map(t => GEBOUW[t].naam.toLowerCase()).join(' of ');
      return inDeRij(S, p, g, 'tijdperk');
    },
    kracht(S, p, c) {                                                     // de bijzondere kracht van een held
      const u = pak(S, c.g), K = u && u.k === 'u' && EENHEID[u.t].kracht; if (!K || u.p !== p || onder(u)) return 'Dat kan niet';
      if ((u.kr || 0) > S.t) return 'Nog ' + Math.ceil((u.kr - S.t) / TIK) + ' seconden rusten';
      u.kr = S.t + K.rust * TIK;
      for (const e of S.e) {
        if (e.k !== 'u' || onder(e) || (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y) > K.straal * K.straal) continue;
        if (u.t === 'koning' && e.p === p && soldaat(e)) e.sterk = S.t + K.duur * TIK;
        else if (u.t === 'tovenares' && e.p === p) e.hp = Math.min(EENHEID[e.t].hp, e.hp + 55);
        else if (u.t === 'nar' && vijand(S, p, e.p) && !EENHEID[e.t].tuig) e.dans = S.t + (e.t === 'draak' ? 25 : K.duur * TIK);
      }
      meld(S, { s: 'kracht', t: u.t, x: u.x, y: u.y, p, r: K.straal });
      return null;
    },
    volk(S, p, c) {                                                       // wat alleen dit volk kan
      const sp = S.sp[p], K = VOLK[sp.volk].kracht; if (!K) return 'Dat kan niet';
      if (sp.vk > S.t) return 'Nog ' + Math.ceil((sp.vk - S.t) / TIK) + ' seconden wachten';
      if (!kanBetalen(sp, K.p)) return 'Je hebt niet genoeg';
      const f = VOLKDOE[sp.volk](S, p, c, K); if (f) return f;
      betaal(sp, K.p); sp.vk = S.t + K.rust * TIK;
      return null;
    },
    weg(S, p, c) {                                                       // iets uit de rij halen: geld terug
      const g = pak(S, c.g); if (!g || g.p !== p || !g.rij[c.i]) return 'Dat kan niet';
      const it = item(S, p, g.rij[c.i].t); g.rij.splice(c.i, 1);
      if (it) betaal(S.sp[p], it.p, -1);
      return null;
    },
    rally(S, p, c) {
      const g = pak(S, c.g); if (!g || g.p !== p || !info(g).maakt) return 'Dat kan niet';
      const b = BRON[S.rt[Math.floor(c.y) * S.n + Math.floor(c.x)]];
      g.rally = { x: c.x, y: c.y }; if (b) g.rally.r = b.r;
      return null;
    },
    stil(S, p, c) { for (const u of eigen(S, p, c.ids)) klaarMet(u); return null; },
    sloop(S, p, c) {
      const e = pak(S, c.g); if (!e || e.p !== p || e.t === 'slot') return 'Dat kan niet';
      if (e.k === 'g' && e.af >= 0) betaal(S.sp[p], info(e).p, -0.75);
      dood(S, e, null); opruimen(S);
      return null;
    }
  };
  /** Een opdracht van speler p uitvoeren. Geeft null (gelukt) of een zin waarom het niet kan. */
  DOE.geefop = (S, p) => { verslagen(S, p); return null; };
  function doe(S, p, c) { if (S.uit || S.sp[p].uit || !DOE[c.c]) return 'Dat kan niet'; return DOE[c.c](S, p, c); }

  // ---------------------------------------------------------------- geheimen op de kaart
  function vondst(S, s, x, y, extra) { const v = Object.assign({ id: S.id++, s, x: x + 0.5, y: y + 0.5, tx: x + 0.5, ty: y + 0.5 }, extra); S.vd.push(v); return v; }
  function vondsten(S) {
    for (const v of S.vd) if (v.s === 'eenhoorn') dwaal(S, v);
    if (S.t % 4 || !S.vd.length) return;
    S.vd = S.vd.filter(v => {
      const u = S.e.find(e => e.k === 'u' && !S.sp[e.p].wild && !onder(e) && (v.s !== 'gevangene' || e.p === 0) && (e.x - v.x) * (e.x - v.x) + (e.y - v.y) * (e.y - v.y) < (v.s === 'gevangene' ? 3.2 : 1.5));
      if (!u) return true;
      const sp = S.sp[u.p];
      if (v.s === 'kist') { const r = ['g', 'v', 'h', 'g', 's'][Math.floor(toeval(S) * 5)], n = 60 + Math.floor(toeval(S) * 9) * 10; sp[r] += n; sp.tel.kist++; meld(S, { s: 'kist', p: u.p, x: v.x, y: v.y, r, n }); }
      else { const t = v.s === 'eenhoorn' ? 'eenhoorn' : v.t, e = eenheid(S, u.p, t, v.x, v.y); meld(S, { s: v.s === 'eenhoorn' ? 'tem' : 'bevrijd', p: u.p, x: v.x, y: v.y, id: e.id, t }); }
      return false;
    });
  }
  /** De wilde eenhoorn stapt rustig rond. */
  function dwaal(S, v) {
    const dx = v.tx - v.x, dy = v.ty - v.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0.09) { v.x += dx / d * 0.08; v.y += dy / d * 0.08; v.kx = dx - dy >= 0 ? 1 : -1; return; }
    if (S.t % 25) return;
    const x = Math.floor(v.x) + Math.floor(toeval(S) * 3) - 1, y = Math.floor(v.y) + Math.floor(toeval(S) * 3) - 1;
    if (x > 0 && y > 0 && x < S.n - 1 && y < S.n - 1 && !S._.blok[y * S.n + x] && !S._.blok[Math.floor(v.y) * S.n + x] && !S._.blok[y * S.n + Math.floor(v.x)]) { v.tx = x + 0.5; v.ty = y + 0.5; }
  }
  function eenhoorns(S) { for (const h of S.e) if (h.t === 'eenhoorn') for (const u of S.e) if (u.k === 'u' && u.p === h.p && u.hp > 0 && u.hp < EENHEID[u.t].hp && (u.x - h.x) * (u.x - h.x) + (u.y - h.y) * (u.y - h.y) < 20) u.hp = Math.min(EENHEID[u.t].hp, u.hp + 2); }

  // ---------------------------------------------------------------- een rekenstap
  function opruimen(S) { if (S._.vuil) { S._.vuil = false; S.e = S.e.filter(e => e.hp > 0); } }
  function tik(S) {
    if (S.uit) return;
    S.t++;
    for (const e of S.e.slice()) {
      if (e.hp <= 0) continue;
      if (e.k === 'g') { tikGebouw(S, e); continue; }
      if (e.cd > 0) e.cd--;
      e.a = 0;
      if (e.dans > S.t && !onder(e)) { e.a = 3; e.pad = null; continue; }
      WERK[e.o.s](S, e);
    }
    pijlen(S);
    vondsten(S);
    if (S.t % 10 === 0) eenhoorns(S);
    opruimen(S);
    duwen(S);
    if (S.t % 4 === 0) kijk(S);
  }
  /** Gebeurtenissen sinds de vorige keer (voor geluid en effecten op het scherm). */
  function gebeurd(S) { const e = S._.ev; S._.ev = []; return e; }

  const api = { R, nieuw, bereid, eenheid, gebouw, bewaar, laad, doe, tik, gebeurd, toeval, pak, info, afst, midden, kanBetalen, maxVolk, volk, heeft, zichtbaar, kijker, magBouwen, zoekBron, zoekDoel, akkerVrij, inleverpunt, schade, kijk, item, soldaat, onder, dicht, magHeld, lijn, vondst, vrijeVak, nacht, regent, vijand };
  if (node) module.exports = api; else root.Kroonrijk = api;
})(typeof window !== 'undefined' ? window : globalThis);
