/* Mollenoorlog — beurtenspel met molratten op een landschap dat kapot kan (eigen spel).
   Twee ploegen molratten schieten om de beurt met wortelraketten, knolbommen en meer; de grond gaat kapot waar
   het ontploft. Eigen draai: molratten kunnen graven (Graafklauw) en door hun eigen tunnels lopen.
   Alles hier is zonder scherm (ook te testen in node); index.html tekent en bestuurt.
   Eenheden: pixels en seconden. y loopt naar beneden. */
(function (root) {
  'use strict';
  const W = 1000, H = 560, R = 8;
  const WAPENS = {
    wortel: { naam: 'Wortelraket', e: '🥕', uitleg: 'Vliegt recht, de wind duwt hem weg. Ontploft bij de eerste klap.', wind: 1, r: 32, dmg: 45 },
    knol: { naam: 'Knolbom', e: '🧅', uitleg: 'Stuitert en ontploft na 3 tellen.', lont: 3, stuit: 1, r: 36, dmg: 50 },
    erwt: { naam: 'Erwtenbom', e: '🫛', uitleg: 'Ontploft na 2 tellen en spat in vijf erwten uiteen.', lont: 2, stuit: 1, r: 20, dmg: 22, split: 5 },
    graaf: { naam: 'Graafklauw', e: '⛏️', uitleg: 'Graaf een tunnel in de richting waarin je mikt. Geen schade.', graaf: 1 },
    zwiep: { naam: 'Staartzwiep', e: '🌀', uitleg: 'Zwiep een molrat vlak naast je weg (20 schade).', zwiep: 1, dmg: 20 },
    kaas: { naam: 'Kaasval', e: '🧀', uitleg: 'Leg een stuk kaas neer. Komt een vijand dichtbij, dan: boem.', mijn: 1, r: 30, dmg: 40 },
    uil: { naam: 'Uilenaanval', e: '🦉', uitleg: 'Tik op de kaart: uilen laten daar vier eieren vallen.', doel: 1, r: 26, dmg: 30 },
    gang: { naam: 'Molgang', e: '🌀', uitleg: 'Tik op de kaart: je molrat graaft zich daarheen.', doel: 1, tele: 1 }
  };
  WAPENS.gang.e = '🕳️';
  const THEMA = {
    weide: { lucht: ['#8fd3ff', '#d8f1ff'], grond: ['#5fae3c', '#7a5534', '#5e3f25'], water: '#3a7bd5' },
    woestijn: { lucht: ['#ffd38a', '#fff0d0'], grond: ['#e8c068', '#c99a4a', '#a87a35'], water: '#3aa0c0' },
    moeras: { lucht: ['#a9c7a0', '#e0ecd6'], grond: ['#4e7a32', '#4a3a24', '#382b1a'], water: '#4b6b3a' },
    grot: { lucht: ['#2a2230', '#4a3a50'], grond: ['#6a5a70', '#4a3e52', '#352c3c'], water: '#2a4a7a' },
    sneeuw: { lucht: ['#b8d4ee', '#f0f6ff'], grond: ['#f4f8ff', '#8a9ab0', '#6a7890'], water: '#4a7ab0' },
    kasteel: { lucht: ['#f0a070', '#ffd8b0'], grond: ['#6aa84f', '#8a8a8a', '#6a6a6a'], water: '#3a6ab5' },
    maan: { lucht: ['#0a0a1e', '#22224a'], grond: ['#c8c8d0', '#9a9aa8', '#7a7a88'], water: '#3a3a6a' },
    vulkaan: { lucht: ['#5a1e10', '#c0502a'], grond: ['#3a3030', '#2a2020', '#1a1414'], water: '#e0501a' }
  };
  const ALLE = { wortel: -1, knol: -1, graaf: 3, zwiep: -1, erwt: 2, kaas: 2, uil: 1, gang: 2 };
  const LEVELS = [
    { naam: 'De Weide', thema: 'weide', jij: 2, zij: 2, hp: 70, fout: 16, wind: 0, ammo: { wortel: -1, knol: -1, graaf: 2, zwiep: -1 } },
    { naam: 'Graven maar', thema: 'weide', jij: 2, zij: 3, hp: 70, fout: 14, wind: 1, ammo: { wortel: -1, knol: -1, graaf: 4, zwiep: -1, kaas: 1 } },
    { naam: 'Zandduinen', thema: 'woestijn', jij: 3, zij: 3, hp: 80, fout: 12, wind: 2, ammo: { wortel: -1, knol: -1, graaf: 3, zwiep: -1, erwt: 1, kaas: 1 } },
    { naam: 'Het Moeras', thema: 'moeras', jij: 3, zij: 3, hp: 80, fout: 11, wind: 2, water: 80, ammo: { wortel: -1, knol: -1, graaf: 3, zwiep: -1, erwt: 1, gang: 1 } },
    { naam: 'Diep onder de grond', thema: 'grot', jij: 3, zij: 4, hp: 80, fout: 10, wind: 0, grot: 1, ammo: { wortel: -1, knol: -1, graaf: 5, zwiep: -1, erwt: 2, kaas: 2, gang: 1 } },
    { naam: 'Sneeuwstorm', thema: 'sneeuw', jij: 3, zij: 4, hp: 90, fout: 9, wind: 4, ammo: { wortel: -1, knol: -1, graaf: 3, zwiep: -1, erwt: 2, uil: 1 } },
    { naam: 'Kasteelmuren', thema: 'kasteel', jij: 4, zij: 4, hp: 90, fout: 8, wind: 3, torens: 1, ammo: ALLE },
    { naam: 'Op de maan', thema: 'maan', jij: 4, zij: 4, hp: 100, fout: 7, wind: 0, g: 260, ammo: ALLE },
    { naam: 'De Vulkaan', thema: 'vulkaan', jij: 4, zij: 5, hp: 100, fout: 6, wind: 5, water: 60, ammo: ALLE },
    { naam: 'Koning Mol', thema: 'kasteel', jij: 4, zij: 3, hp: 100, fout: 5, wind: 3, torens: 1, baas: 300, ammo: ALLE }
  ];
  const NAMEN = { jij: ['Knabbel', 'Graafje', 'Snuit', 'Tandje', 'Wroeter'], zij: ['Brutus', 'Kaasdief', 'Moddervoet', 'Knaagtand', 'Sluiper'] };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ------------------------------------------------------------------ landschap
  function landschap(L, r) {
    const m = new Uint8Array(W * H), waterY = H - (L.water || 30);
    const golf = [0, 1, 2, 3].map(i => ({ a: [70, 35, 18, 8][i] * (0.6 + r()), f: [0.006, 0.013, 0.031, 0.07][i] * (0.7 + r() * 0.6), p: r() * 7 }));
    const basis = H * (L.grot ? 0.62 : 0.55);
    for (let x = 0; x < W; x++) landKolom(m, x, L, golf, basis, waterY);
    // grotten en gaten
    for (let i = 0; i < (L.grot ? 9 : 4); i++) gat(m, 80 + r() * (W - 160), H * 0.6 + r() * H * 0.25, 18 + r() * 26, 0);
    // drijvende eilandjes
    for (let i = 0; i < 2 + Math.floor(r() * 2); i++) eilandje(m, r);
    if (L.torens) for (const tx of [W * 0.3, W * 0.7]) toren(m, tx, r);
    return { m, waterY };
  }
  /** Eén kolom grond (golvend, randen lager), met in een grot ook een plafond. */
  function landKolom(m, x, L, golf, basis, waterY) {
    let h = basis; for (const g of golf) h += g.a * Math.sin(g.f * x + g.p);
    // de randen wat lager, zodat je er niet zomaar af loopt
    const rand = Math.min(x, W - 1 - x); if (rand < 60) h += (60 - rand) * 1.2;
    h = Math.max(120, Math.min(waterY + 10, h));
    for (let y = Math.floor(h); y < H; y++) m[y * W + x] = 1;
    if (L.grot) { const p = 60 + 30 * Math.sin(x * 0.02 + golf[0].p) + 14 * Math.sin(x * 0.07); for (let y = 0; y < p; y++) m[y * W + x] = 1; }
  }
  function eilandje(m, r) {
    const cx = 150 + r() * (W - 300), cy = 140 + r() * 120, b = 40 + r() * 50;
    for (let x = -b; x <= b; x++) for (let y = 0; y < 14 + (b - Math.abs(x)) * 0.25; y++) zet(m, cx + x, cy + y, 1);
  }
  /** Een kasteeltoren met kantelen op de grond bij tx. */
  function toren(m, tx, r) {
    const x0 = Math.floor(tx + (r() - 0.5) * 80); let top = 0; while (top < H && !m[top * W + x0]) top++;
    for (let x = x0 - 22; x < x0 + 22; x++) for (let y = top - 110; y < top + 5; y++) zet(m, x, y, 1);
    for (let x = x0 - 26; x < x0 + 26; x += 12) for (let y = top - 124; y < top - 110; y++) for (let k = 0; k < 7; k++) zet(m, x + k, y, 1);
  }
  function zet(m, x, y, v) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; }
  function gat(m, cx, cy, r, v) {
    const r2 = r * r, x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) m[y * W + x] = v;
    return [x0, y0, x1, y1];
  }
  const vast = (s, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= W) return false; if (y < 0) return false; if (y >= H) return true; return s.m[y * W + x] === 1; };
  const lijfVrij = (s, x, y) => !vast(s, x, y - R) && !vast(s, x - R + 2, y - 2) && !vast(s, x + R - 2, y - 2) && !vast(s, x, y);
  function oppervlak(s, x) { for (let y = 20; y < s.waterY; y++) if (vast(s, x, y + R + 1) && lijfVrij(s, x, y)) return y; return -1; }

  // ------------------------------------------------------------------ nieuw spel
  /** opts: { level (index), seed, tweeMensen } */
  function nieuw(opts) {
    opts = opts || {};
    const L = LEVELS[opts.level || 0] || LEVELS[0], r = rng(opts.seed || 1), land = landschap(L, r);
    const s = { L, level: opts.level || 0, m: land.m, waterY: land.waterY, g: L.g || 600, ratten: [], proj: [], mijnen: [], gaten: [],
      beurt: 0, team: 0, actief: -1, fase: 'beweeg', tijd: 40, wind: 0, r, ammo: [Object.assign({}, L.ammo), Object.assign({}, L.ammo)],
      mens: [true, !!opts.tweeMensen], volgende: [0, 0], log: [], gegraven: 0, t: 0, uitslag: null };
    const aantal = [L.jij, L.zij], plekken = [];
    for (let team = 0; team < 2; team++) for (let i = 0; i < aantal[team]; i++) {
      const [x, y] = startPlek(s, team, i, plekken);
      plekken.push(x);
      s.ratten.push(nieuweRat(s, team, i, x, y, opts));
    }
    s.wind = nieuweWind(s);
    s.actief = s.ratten.findIndex(q => q.team === 0);
    return s;
  }
  /** Een plek op de grond aan de eigen kant, niet te dicht bij een ander (lukt het niet: een vaste plek). */
  function startPlek(s, team, i, plekken) {
    const r = s.r;
    let x = 0, y = -1;
    for (let p = 0; p < 200 && y < 0; p++) {
      x = team === 0 ? 40 + r() * (W * 0.42) : W * 0.55 + r() * (W * 0.42 - 40);
      if (plekken.some(q => Math.abs(q - x) < 40)) continue;
      y = oppervlak(s, Math.round(x));
    }
    if (y < 0) { x = team ? W - 80 - i * 40 : 80 + i * 40; y = oppervlak(s, x); if (y < 0) y = 100; }
    return [x, y];
  }
  function nieuweRat(s, team, i, x, y, opts) {
    const L = s.L, baas = team === 1 && i === 0 && L.baas;
    const namen = opts.tweeMensen && team === 1 ? NAMEN.zij : NAMEN[team ? 'zij' : 'jij'];
    return { id: s.ratten.length, team, naam: baas ? 'Koning Mol' : namen[i % 5], x: Math.round(x), y, vx: 0, vy: 0, hp: baas || L.hp, max: baas || L.hp, kijk: team ? -1 : 1, dood: false, grond: true, baas: !!baas };
  }
  function nieuweWind(s) { return s.L.wind ? Math.round((s.r() * 2 - 1) * s.L.wind * 10) / 10 : 0; }

  // ------------------------------------------------------------------ bewegen
  function loop(s, rat, dir, dt) {
    if (!rat || rat.dood || !rat.grond) return;
    rat.kijk = dir;
    const nx = rat.x + dir * 60 * dt;
    for (let op = 0; op <= 5; op++) if (lijfVrij(s, nx, rat.y - op)) { rat.x = Math.max(4, Math.min(W - 4, nx)); rat.y -= op; return; }
  }
  function spring(s, rat) { if (rat && !rat.dood && rat.grond) { rat.vy = -260; rat.vx = rat.kijk * 110; rat.grond = false; } }
  function staatOpGrond(s, rat) { return vast(s, rat.x, rat.y + R + 1) || vast(s, rat.x - 4, rat.y + R + 1) || vast(s, rat.x + 4, rat.y + R + 1); }

  // ------------------------------------------------------------------ schieten
  /** Wapens die niet vliegen: graven, zwiepen, een kaasval, een gang en de uil (eieren uit de lucht). */
  const BIJZONDER = ['graaf', 'zwiep', 'mijn', 'tele', 'doel'];
  const VUUR = {
    graaf(s, rat, W_, dx, dy) {
      const x0 = rat.x, y0 = rat.y;
      for (let i = 1; i <= 9; i++) s.gaten.push(gat(s.m, x0 + dx * i * 9, y0 + dy * i * 9, 12, 0));
      s.log.push({ e: 'graaf', x: x0, y: y0 }); s.gegraven++;
    },
    zwiep(s, rat, W_) {
      for (const q of s.ratten) if (q !== rat && !q.dood && Math.abs(q.y - rat.y) < 20 && (q.x - rat.x) * rat.kijk > -4 && (q.x - rat.x) * rat.kijk < 26) {
        raak(s, q, W_.dmg); q.vx = rat.kijk * 330; q.vy = -260; q.grond = false;
      }
      s.log.push({ e: 'zwiep', x: rat.x, y: rat.y });
    },
    mijn(s, rat) { s.mijnen.push({ x: rat.x + rat.kijk * 14, y: rat.y, team: rat.team, scherp: 0, tik: -1 }); },
    tele(s, rat, W_, dx, dy, doel) {
      if (doel && doel.x > 8 && doel.x < W - 8 && doel.y < s.waterY - 10 && lijfVrij(s, doel.x, doel.y)) { rat.x = doel.x; rat.y = doel.y; rat.grond = false; rat.vy = 0; s.log.push({ e: 'gang' }); }
    },
    doel(s, rat, W_, dx, dy, doel) {
      const x = doel ? doel.x : rat.x;
      for (let i = 0; i < 4; i++) s.proj.push({ w: 'ei', x: x - 36 + i * 24, y: -20 - i * 30, vx: 0, vy: 120, t: 0, van: rat.id, r: W_.r, dmg: W_.dmg });
    }
  };
  /** hoek in radialen (0 = rechts, -π/2 = recht omhoog), kracht 0..1, doel {x,y} voor uil en gang. */
  function vuur(s, wapen, hoek, kracht, doel) {
    const rat = s.ratten[s.actief], W_ = WAPENS[wapen];
    if (!rat || rat.dood || s.fase !== 'beweeg' || !W_) return false;
    const a = s.ammo[rat.team]; if (!a[wapen]) return false;
    if (a[wapen] > 0) a[wapen]--;
    const dx = Math.cos(hoek), dy = Math.sin(hoek);
    rat.kijk = dx < 0 ? -1 : 1;
    s.fase = 'vlucht'; s.na = 0;
    const soort = BIJZONDER.find(k => W_[k]);
    if (soort) { VUUR[soort](s, rat, W_, dx, dy, doel); return true; }
    const v = 160 + 620 * Math.max(0.05, Math.min(1, kracht));
    s.proj.push({ w: wapen, x: rat.x + dx * (R + 6), y: rat.y - 2 + dy * (R + 6), vx: dx * v, vy: dy * v, t: 0, van: rat.id, r: W_.r, dmg: W_.dmg, lont: W_.lont, stuit: W_.stuit, wind: W_.wind, split: W_.split });
    return true;
  }
  function raak(s, rat, dmg) {
    if (rat.dood) return;
    rat.hp = Math.max(0, Math.round(rat.hp - dmg));
    s.log.push({ e: 'schade', id: rat.id, n: Math.round(dmg), x: rat.x, y: rat.y });
  }
  function ontplof(s, x, y, r, dmg, droog) {
    if (droog) return;
    s.gaten.push(gat(s.m, x, y, r, 0));
    s.log.push({ e: 'boem', x, y, r });
    for (const q of s.ratten) {
      if (q.dood) continue;
      const d = Math.hypot(q.x - x, q.y - y), bereik = r + 12;
      if (d > bereik) continue;
      const f = 1 - d / bereik;
      raak(s, q, dmg * (0.35 + 0.65 * f));
      const a = Math.atan2(q.y - y - 6, q.x - x);
      q.vx = Math.cos(a) * 320 * f + (q.x === x ? 0 : 0); q.vy = Math.min(-120, Math.sin(a) * 380 * f); q.grond = false;
    }
    for (const mi of s.mijnen) if (Math.hypot(mi.x - x, mi.y - y) < r + 8 && mi.tik < 0) mi.tik = 0.2;
  }

  // ------------------------------------------------------------------ één tijdstap
  /** Terugstuiteren: kijk welke richting vrij is. */
  function stuiter(s, p, nx, ny) {
    if (vast(s, nx, p.y)) p.vx = -p.vx * 0.45; else p.x = nx;
    if (vast(s, p.x, ny)) p.vy = -p.vy * 0.45; else p.y = ny;
    p.vx *= 0.85;
  }
  /** droog = alleen simuleren (voor de computer): geen gaten, geen schade; geeft de eerste klap terug. */
  function vlieg(s, p, dt) {
    const stappen = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) * dt / 2));
    const h = dt / stappen;
    for (let i = 0; i < stappen; i++) {
      const u = vliegStapje(s, p, h);
      if (u) return u;
    }
    return null;
  }
  /** Van de kaart af of in het water (eieren van de uil zinken niet)? */
  function uitBeeld(s, p, nx, ny) {
    if (nx < -50 || nx > W + 50 || ny > H + 30) return { weg: true, x: nx, y: ny };
    if (ny >= s.waterY && p.w !== 'ei') return { weg: true, water: true, x: nx, y: s.waterY };
    return null;
  }
  /** Een molrat die de kogel raakt (de schutter zelf pas na een kwart seconde). */
  const geraakteRat = (s, p, nx, ny) => s.ratten.find(q => !q.dood && (q.id !== p.van || p.t > 0.25) && Math.hypot(q.x - nx, q.y - ny) < R + 3) || null;
  /** Eén klein stukje vliegen. Geeft de uitkomst als de kogel weg is of ontploft, anders null. */
  function vliegStapje(s, p, h) {
    p.vy += s.g * h; if (p.wind) p.vx += s.wind * 55 * h;
    const nx = p.x + p.vx * h, ny = p.y + p.vy * h;
    p.t += h;
    const weg = uitBeeld(s, p, nx, ny);
    if (weg) return weg;
    const raakRat = p.lont ? null : geraakteRat(s, p, nx, ny);
    if (vast(s, nx, ny) || raakRat) {
      if (p.stuit && !raakRat) { stuiter(s, p, nx, ny); return null; }
      return { boem: true, x: nx, y: ny };
    }
    p.x = nx; p.y = ny;
    if (p.lont && p.t >= p.lont) return { boem: true, x: p.x, y: p.y };
    return null;
  }
  function stap(s, dt) {
    s.t += dt;
    if (s.fase === 'beweeg') { s.tijd -= dt; if (s.tijd <= 0) { s.fase = 'vlucht'; s.na = 0; } }
    stapKogels(s, dt);
    stapKaas(s, dt);
    for (const q of s.ratten) if (!q.dood) stapRat(s, q, dt);
    // beurt voorbij?
    if (s.fase === 'vlucht') {
      const rust = !s.proj.length && s.ratten.every(q => q.dood || q.grond) && s.mijnen.every(mi => mi.tik < 0);
      s.na = rust ? s.na + dt : 0;
      if (s.na > 0.8) volgende(s);
    }
  }
  function stapKogels(s, dt) {
    for (let i = s.proj.length - 1; i >= 0; i--) {
      const p = s.proj[i], u = vlieg(s, p, dt);
      if (!u) continue;
      s.proj.splice(i, 1);
      if (u.water) s.log.push({ e: 'plons', x: u.x, y: u.y });
      if (u.boem) {
        ontplof(s, u.x, u.y, p.r, p.dmg);
        if (p.split) for (let k = 0; k < p.split; k++) s.proj.push({ w: 'erwtje', x: u.x, y: u.y - 4, vx: (s.r() * 2 - 1) * 200, vy: -150 - s.r() * 220, t: 0.3, van: -1, r: 18, dmg: 18 });
      }
    }
  }
  /** Kaasvallen zakken, worden scherp en gaan af. */
  function stapKaas(s, dt) {
    for (let i = s.mijnen.length - 1; i >= 0; i--) {
      const mi = s.mijnen[i];
      if (!vast(s, mi.x, mi.y + R + 1)) mi.y = Math.min(H, mi.y + 120 * dt);
      if (mi.y >= s.waterY) { s.mijnen.splice(i, 1); continue; }
      mi.scherp += dt;
      if (mi.tik < 0 && mi.scherp > 1.5 && s.ratten.some(q => !q.dood && q.team !== mi.team && Math.hypot(q.x - mi.x, q.y - mi.y) < 24)) mi.tik = 0.9;
      if (mi.tik >= 0) { mi.tik -= dt; if (mi.tik <= 0) { s.mijnen.splice(i, 1); ontplof(s, mi.x, mi.y, WAPENS.kaas.r, WAPENS.kaas.dmg); } }
    }
  }
  /** Neerkomen: hard landen doet pijn; daarna precies op het oppervlak. */
  function land(s, q) {
    if (q.vy > 520) raak(s, q, (q.vy - 520) / 12);
    q.vy = 0; q.vx = 0; q.grond = true;
    let k = 0; while (k < 12 && vast(s, q.x, q.y + R)) { q.y--; k++; }
  }
  /** Vallen en landen (van de kaart af is dood). */
  function valRat(s, q, dt) {
    q.vy += s.g * dt;
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
    if (lijfVrij(s, nx, q.y)) q.x = nx; else q.vx = -q.vx * 0.3;
    if (q.vy > 0 && vast(s, q.x, ny + R + 1)) land(s, q);
    else if (q.vy < 0 && vast(s, q.x, ny - R)) q.vy = 0;
    else q.y = ny;
    if (q.x < -10 || q.x > W + 10) { q.hp = 0; }
  }
  /** Een levende molrat valt, landt of verdrinkt. */
  function stapRat(s, q, dt) {
    if (q.grond && !staatOpGrond(s, q)) q.grond = false;
    if (!q.grond) valRat(s, q, dt);
    if (q.y >= s.waterY - 2) { q.hp = 0; s.log.push({ e: 'plons', x: q.x, y: s.waterY }); }
    if (q.hp <= 0 && !q.dood) { q.dood = true; q.hp = 0; s.log.push({ e: 'dood', id: q.id, x: q.x, y: q.y }); if (q.y < s.waterY - 2) ontplof(s, q.x, q.y, 16, 10); }
  }
  function levend(s, team) { return s.ratten.filter(q => q.team === team && !q.dood); }
  function volgende(s) {
    const a = levend(s, 0).length, b = levend(s, 1).length;
    if (!a || !b) { s.fase = 'klaar'; s.uitslag = a ? 'w' : b ? 'v' : 'g'; return; }
    s.team = 1 - s.team; s.beurt++;
    const lijst = levend(s, s.team);
    s.volgende[s.team] = (s.volgende[s.team] + 1) % lijst.length;
    s.actief = lijst[s.volgende[s.team]].id;
    s.fase = 'beweeg'; s.tijd = 40; s.wind = nieuweWind(s); s.na = 0;
  }

  // ------------------------------------------------------------------ de computer
  function simuleer(s, wapen, hoek, kracht) {
    const rat = s.ratten[s.actief], W_ = WAPENS[wapen], dx = Math.cos(hoek), dy = Math.sin(hoek), v = 160 + 620 * kracht;
    const p = { w: wapen, x: rat.x + dx * (R + 6), y: rat.y - 2 + dy * (R + 6), vx: dx * v, vy: dy * v, t: 0, van: rat.id, lont: W_.lont, stuit: W_.stuit, wind: W_.wind };
    for (let i = 0; i < 400; i++) { const u = vlieg(s, p, 1 / 60, true); if (u) return u; }
    return { weg: true, x: p.x, y: p.y };
  }
  /** Alle wapens, hoeken en krachten proberen: het schot dat het dichtst bij een vijand landt (en niet bij een vriend). */
  function besteSchot(s, a, vijand, vriend) {
    let best = null;
    const kandidaten = ['wortel', 'knol'].concat(a.erwt ? ['erwt'] : []).filter(w => a[w]);
    for (const w of kandidaten) for (let gr = -170; gr <= -10; gr += 5) for (let k = 0.25; k <= 1.001; k += 0.05) {
      const hoek = gr * Math.PI / 180, u = simuleer(s, w, hoek, k);
      if (u.weg) continue;
      const score = schotScore(w, u, vijand, vriend);
      if (!best || score < best.score) best = { wapen: w, hoek, kracht: k, score };
    }
    return best;
  }
  const WAPEN_VOORKEUR = { knol: 6, erwt: -4 };
  function schotScore(w, u, vijand, vriend) {
    let score = Infinity;
    for (const q of vijand) score = Math.min(score, Math.hypot(q.x - u.x, q.y - u.y));
    for (const q of vriend) if (Math.hypot(q.x - u.x, q.y - u.y) < (WAPENS[w].r + 14)) score += 200;
    return score + (WAPEN_VOORKEUR[w] || 0);
  }
  /** Wat de computer doet: { wapen, hoek, kracht, doel? }. fout = hoeveel graden hij ernaast kan zitten. */
  function computer(s) {
    const rat = s.ratten[s.actief], a = s.ammo[rat.team], vijand = s.ratten.filter(q => !q.dood && q.team !== rat.team), r = s.r;
    const vriend = s.ratten.filter(q => !q.dood && q.team === rat.team);
    const dichtst = vijand.slice().sort((p, q) => Math.abs(p.x - rat.x) - Math.abs(q.x - rat.x))[0];
    if (a.zwiep && dichtst && Math.abs(dichtst.x - rat.x) < 22 && Math.abs(dichtst.y - rat.y) < 16) return { wapen: 'zwiep', hoek: dichtst.x < rat.x ? Math.PI : 0, kracht: 0 };
    if (a.uil && r() < 0.3) { const d = vijand[Math.floor(r() * vijand.length)]; return { wapen: 'uil', hoek: -Math.PI / 2, kracht: 0, doel: { x: d.x, y: d.y } }; }
    const best = besteSchot(s, a, vijand, vriend);
    if (!best) return { wapen: 'wortel', hoek: rat.kijk > 0 ? -Math.PI / 4 : -3 * Math.PI / 4, kracht: 0.7 };
    // niet perfect: een beetje ernaast, minder naarmate het level hoger is
    best.hoek += (r() * 2 - 1) * s.L.fout * Math.PI / 180 * 0.5;
    best.kracht = Math.max(0.1, Math.min(1, best.kracht + (r() * 2 - 1) * s.L.fout / 200));
    return best;
  }
  const api = { W, H, R, WAPENS, THEMA, LEVELS, nieuw, stap, vuur, loop, spring, computer, simuleer, vast, levend, volgende, ontplof, rng };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Molrat = api;
})(typeof window !== 'undefined' ? window : globalThis);
