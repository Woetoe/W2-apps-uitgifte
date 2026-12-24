/* Kroonkogels — spelregels (geen scherm). Schiet parels van de kasteelmuur en breek de stenen voor ze beneden zijn.
   Maten in vakjes: het veld is B breed en H hoog, y naar beneden; de vloer ligt op y = H.
   Ding = { r, c, t, n?, hoek? }  t: 'steen' (n = kracht), 'dak' (driehoek, hoek 0..3 = waar de rechte hoek zit: lb, rb, ro, lo),
     'kroon' (volgende beurt een parel erbij), 'nar' (kaatst parels een willekeurige kant op, weg na de beurt),
     'ridder' (pakt één parel af en verdwijnt).
   Stand: { golf, parels, x, dingen, fase: 'richt' | 'schiet' | 'klaar', kogels, … }. Alles volgt uit seed, dus na te spelen. */
(function (root) {
  'use strict';
  const B = 7, H = 10, RIJEN = 9, STRAAL = .15, SNEL = 13, TUSSEN = .075, MINHOEK = .14, STAP = .006;
  function kans(s) { s.rs = (s.rs + 0x6D2B79F5) >>> 0; let t = s.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function nieuw(seed) {
    const s = { rs: seed >>> 0, golf: 0, parels: 1, x: B / 2, dingen: [], fase: 'richt', kogels: [], tijd: 0, stuk: 0 };
    volgende(s);
    return s;
  }
  /** Nieuwe rij bovenaan. Er blijft altijd minstens één gat, en er is altijd een kroon. */
  function rij(s) {
    const g = s.golf, vrij = Array.from({ length: B }, (_, i) => i), uit = [];
    const pak = () => vrij.splice(Math.floor(kans(s) * vrij.length), 1)[0];
    uit.push({ r: 0, c: pak(), t: 'kroon' });
    pak();
    if (g > 4 && kans(s) < .2) uit.push({ r: 0, c: pak(), t: 'nar' });
    if (g > 7 && kans(s) < .14) uit.push({ r: 0, c: pak(), t: 'ridder' });
    const koning = g % 10 === 0;
    vrij.forEach((c, i) => {
      if (!koning && i && kans(s) > .5 + Math.min(.22, g * .006)) return;
      const x = { r: 0, c, t: g > 2 && kans(s) < .24 ? 'dak' : 'steen', n: koning || (g > 5 && kans(s) < .1) ? 2 * g : g };
      if (x.t === 'dak') x.hoek = Math.floor(kans(s) * 4);
      uit.push(x);
    });
    return uit;
  }
  /** Einde van de beurt: alles een rij omlaag, nieuwe rij erbij. Ligt een steen op de onderste rij, dan is het voorbij. */
  function volgende(s) {
    s.dingen = s.dingen.filter(d => !d.raak);
    s.dingen.forEach(d => { d.r++; });
    s.golf++;
    s.dingen = s.dingen.filter(d => d.n || d.r < RIJEN - 1).concat(rij(s));
    s.fase = s.dingen.some(d => d.n && d.r >= RIJEN - 1) ? 'klaar' : 'richt';
  }
  const klemHoek = h => Math.max(MINHOEK, Math.min(Math.PI - MINHOEK, h));
  /** hoek: 0 = naar rechts, π/2 = recht omhoog. */
  function schiet(s, hoek) {
    if (s.fase !== 'richt') return false;
    const h = klemHoek(hoek);
    Object.assign(s, { fase: 'schiet', kogels: [], teGaan: s.parels, wacht: 0, tijd: 0, dx: Math.cos(h), dy: -Math.sin(h), van: s.x, nieuweX: null, erbij: 0, weg: 0 });
    return true;
  }
  const VORM = {
    steen: [[0, 0], [1, 0], [1, 1], [0, 1]],
    dak: [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[1, 0], [1, 1], [0, 1]], [[0, 0], [1, 1], [0, 1]]]
  };
  const RAND = .02;
  const hoekpunten = d => (d.t === 'dak' ? VORM.dak[d.hoek] : VORM.steen).map(([x, y]) => [d.c + (x ? 1 - RAND : RAND), d.r + (y ? 1 - RAND : RAND)]);
  /** Raakt een cirkel deze vorm? Geeft de normaal en hoe diep, of null. */
  function botst(p, x, y) {
    let best = null, binnen = true;
    for (let i = 0; i < p.length; i++) {
      const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], ex = bx - ax, ey = by - ay, len = Math.hypot(ex, ey);
      if ((x - ax) * ey - (y - ay) * ex > 0) binnen = false;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (len * len))), qx = x - ax - ex * t, qy = y - ay - ey * t, d = Math.hypot(qx, qy);
      if (!best || d < best.d) best = { d, qx, qy, nx: ey / len, ny: -ex / len };
    }
    if (binnen) return { nx: best.nx, ny: best.ny, diep: best.d + STRAAL };
    if (best.d >= STRAAL) return null;
    return best.d > 1e-9 ? { nx: best.qx / best.d, ny: best.qy / best.d, diep: STRAAL - best.d } : { nx: best.nx, ny: best.ny, diep: STRAAL };
  }
  /** Nooit (bijna) plat blijven kaatsen, anders komt een parel niet meer beneden. */
  function richtGoed(k) {
    if (Math.abs(k.vy) < .07) k.vy = k.vy < 0 ? -.07 : .07;
    const l = Math.hypot(k.vx, k.vy); k.vx /= l; k.vy /= l;
  }
  function wanden(k) {
    if (k.x < STRAAL) { k.x = STRAAL; k.vx = Math.abs(k.vx); } else if (k.x > B - STRAAL) { k.x = B - STRAAL; k.vx = -Math.abs(k.vx); }
    if (k.y < STRAAL) { k.y = STRAAL; k.vy = Math.abs(k.vy); }
  }
  /** Kroon, nar of ridder aangeraakt. */
  function pakDing(s, k, d, ev) {
    if (Math.hypot(k.x - d.c - .5, k.y - d.r - .5) > STRAAL + (d.t === 'nar' ? .34 : .3)) { if (k.in === d) k.in = null; return; }
    if (d.t === 'kroon') { d.weg = true; s.erbij++; ev.push(['kroon', d]); }
    else if (d.t === 'ridder') { d.weg = true; k.op = true; s.weg++; ev.push(['ridder', d]); }
    else if (k.in !== d) { k.in = d; d.raak = true; const h = .35 + kans(s) * (Math.PI - .7); k.vx = Math.cos(h); k.vy = -Math.sin(h); ev.push(['nar', d]); }
  }
  function raakDing(s, k, d, ev) {
    if (!d.n) return pakDing(s, k, d, ev);
    const b = botst(hoekpunten(d), k.x, k.y);
    if (!b) return;
    k.x += b.nx * b.diep; k.y += b.ny * b.diep;
    const v = k.vx * b.nx + k.vy * b.ny;
    if (v >= 0) return;
    k.vx -= 2 * v * b.nx; k.vy -= 2 * v * b.ny; richtGoed(k);
    d.n--; ev.push([d.n ? 'tik' : 'stuk', d]);
    if (!d.n) { d.weg = true; s.stuk++; }
  }
  function kogelStap(s, k, ev) {
    k.x += k.vx * SNEL * STAP; k.y += k.vy * SNEL * STAP; wanden(k);
    const r = Math.floor(k.y), c = Math.floor(k.x);
    for (const d of s.dingen) if (!d.weg && Math.abs(d.r - r) < 2 && Math.abs(d.c - c) < 2) { raakDing(s, k, d, ev); if (k.op) return; }
    wanden(k);
    if (k.y >= H - STRAAL && k.vy > 0) { k.op = true; if (s.nieuweX == null) s.nieuweX = Math.max(STRAAL, Math.min(B - STRAAL, k.x)); }
  }
  function beurtKlaar(s, ev) {
    s.kogels = []; s.x = s.nieuweX == null ? s.x : s.nieuweX; s.parels = Math.max(1, s.parels + s.erbij - s.weg);
    volgende(s); ev.push([s.fase === 'klaar' ? 'einde' : 'golf', null]);
  }
  /** dt seconden verder. Geeft wat er gebeurde: [[soort, ding], …]. */
  function verder(s, dt) {
    const ev = [];
    s.over = (s.over || 0) + dt;
    while (s.fase === 'schiet' && s.over >= STAP) {
      s.over -= STAP; s.tijd += STAP; s.wacht -= STAP;
      if (s.teGaan > 0 && s.wacht <= 0) { s.kogels.push({ x: s.van, y: H - STRAAL, vx: s.dx, vy: s.dy }); s.teGaan--; s.wacht += TUSSEN; }
      for (const k of s.kogels) kogelStap(s, k, ev);
      s.kogels = s.kogels.filter(k => !k.op); s.dingen = s.dingen.filter(d => !d.weg);
      if (!s.teGaan && !s.kogels.length) beurtKlaar(s, ev);
    }
    if (s.fase !== 'schiet') s.over = 0;
    return ev;
  }
  /** Alle parels meteen terugroepen. */
  function terug(s) { if (s.fase !== 'schiet') return []; const ev = []; s.teGaan = 0; beurtKlaar(s, ev); return ev; }
  /** De eerste stukken van de baan, voor de richtlijn: punten tot de tweede botsing. */
  function baan(s, hoek) {
    const h = klemHoek(hoek), k = { x: s.x, y: H - STRAAL, vx: Math.cos(h), vy: -Math.sin(h) }, uit = [[k.x, k.y]], stenen = s.dingen.filter(d => d.n).map(hoekpunten);
    let bots = 0;
    for (let i = 0; i < 1600 && bots < 2; i++) {
      const vx = k.vx, vy = k.vy; k.x += k.vx * .05; k.y += k.vy * .05; wanden(k);
      for (const p of stenen) { const b = botst(p, k.x, k.y); if (b) { const v = k.vx * b.nx + k.vy * b.ny; if (v < 0) { k.vx -= 2 * v * b.nx; k.vy -= 2 * v * b.ny; } k.x += b.nx * b.diep; k.y += b.ny * b.diep; break; } }
      if (k.vx !== vx || k.vy !== vy) { bots++; uit.push([k.x, k.y]); }
      if (k.y > H - STRAAL && k.vy > 0) break;
    }
    if (bots < 2) uit.push([k.x, k.y]);
    return uit;
  }
  /** Om te bewaren: alleen tussen twee beurten. */
  const bewaar = s => ({ rs: s.rs, golf: s.golf, parels: s.parels, x: s.x, stuk: s.stuk, dingen: s.dingen.map(({ r, c, t, n, hoek }) => ({ r, c, t, n, hoek })) });
  const laad = o => Object.assign({ fase: 'richt', kogels: [], tijd: 0 }, JSON.parse(JSON.stringify(o)));
  const api = { B, H, RIJEN, STRAAL, nieuw, schiet, verder, terug, baan, botst, hoekpunten, bewaar, laad, klemHoek };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Kogels = api;
})(typeof window !== 'undefined' ? window : globalThis);
