/* W2 Apps — Biljart: de ballen (botsen, banden, zakken, effect) en de spelregels van pool, libre en driebanden. Zonder scherm te testen
   (tests/biljart.test.js). Maten in centimeters; de lange kant is x. Wie stoot rekent uit waar alles eindigt, de ander neemt dat over. */
(function (root) {
  'use strict';
  const DT = 1 / 240, ROL = 30, STIL = 1.2, BAND = 0.78, VMAX = 620;
  const POOL = { b: 254, h: 127, r: 3.3, zak: 7, hoekzak: 8 }, CAR = { b: 230, h: 115, r: 3.05 };
  const maten = s => (s === 'pool' ? POOL : CAR);
  const zakken = [[0, 0], [POOL.b / 2, -1.6], [POOL.b, 0], [0, POOL.h], [POOL.b / 2, POOL.h + 1.6], [POOL.b, POOL.h]];
  const rng = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ---------------------------------------------------------------- beginstand
  function ballen(soort, zaad) {
    const M = maten(soort);
    if (soort !== 'pool') return [{ n: 0, x: M.b * 0.25, y: M.h / 2 + 16 }, { n: 1, x: M.b * 0.25, y: M.h / 2 }, { n: 2, x: M.b * 0.75, y: M.h / 2 }];
    const r = rng(zaad || 1), l = [{ n: 0, x: M.b * 0.25, y: M.h / 2 }], hele = [1, 2, 3, 4, 5, 6, 7], halve = [9, 10, 11, 12, 13, 14, 15], schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    schud(hele); schud(halve); const hoek = r() < 0.5, rij = new Array(15).fill(0); rij[4] = 8; rij[10] = hoek ? hele.pop() : halve.pop(); rij[14] = hoek ? halve.pop() : hele.pop(); const rest = schud(hele.concat(halve)); for (let i = 0; i < 15; i++) if (!rij[i]) rij[i] = rest.pop();
    let k = 0; const d = M.r * 2 + 0.03; for (let c = 0; c < 5; c++) for (let i = 0; i <= c; i++) l.push({ n: rij[k++], x: M.b * 0.73 + c * d * 0.8661, y: M.h / 2 + (i - c / 2) * d });
    return l;
  }
  // ---------------------------------------------------------------- bewegen
  /** Eén stoot. st = { dx, dy (richting, lengte 1), k (kracht 0..1), ex, ey (waar je de bal raakt, -1..1; ey > 0 = boven) }, wit = welke bal je stoot.
      Geeft een sim: sim.stap() tot sim.klaar; sim.log = { eerst, banden (van de witte, vóór de laatste raak), raak: [], in: [], band } */
  function sim(soort, bal, st, wit) {
    const M = maten(soort), B = bal.map(b => ({ n: b.n, x: b.x, y: b.y, vx: 0, vy: 0, uit: !!b.uit })), w = B.find(b => b.n === (wit || 0)), v = 18 + (VMAX - 18) * Math.pow(Math.max(0.02, Math.min(1, st.k)), 1.35);
    const L = { eerst: 0, banden: 0, raak: [], in: [], band: false, klik: [] };
    w.vx = st.dx * v; w.vy = st.dy * v; let naar = [0, 0], ex = (st.ex || 0) * 0.9, eerste = false, t = 0; const ey = (st.ey || 0) * 0.62 + (Math.abs(st.ey || 0) < 0.05 ? 0.12 : 0);
    const S = { B, log: L, klaar: false, t: 0 };
    const beweegt = b => !b.uit && (b.vx * b.vx + b.vy * b.vy) > 0;
    function bots(a, b) {
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, D = 2 * M.r; if (d2 >= D * D || d2 === 0) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = (D - d) / 2; a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel <= 0) return; const j = rel * 0.97, snel = Math.sqrt(w.vx * w.vx + w.vy * w.vy), ux = snel ? w.vx / snel : 0, uy = snel ? w.vy / snel : 0;
      a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; L.klik.push(Math.min(1, rel / 260));
      if (a === w || b === w) { const o = a === w ? b : a; if (!L.raak.includes(o.n)) { L.raak.push(o.n); if (!eerste) { eerste = true; L.eerst = o.n; naar = [ux * snel * ey * Math.min(1, rel / (snel || 1)), uy * snel * ey * Math.min(1, rel / (snel || 1))]; } if (L.raak.length === 2) L.bandenBij2 = L.banden; } }
    }
    function band(b) {
      if (soort === 'pool') { for (let i = 0; i < 6; i++) { const z = zakken[i], R = i % 3 === 1 ? M.zak : M.hoekzak, dx = b.x - z[0], dy = b.y - z[1]; if (dx * dx + dy * dy < R * R) { b.uit = true; b.vx = b.vy = 0; b.z = i; L.in.push(b.n); return; } } }
      // bij een zak is er geen band: daar rolt hij door naar het gat
      const open = soort === 'pool' && (Math.abs(b.x - M.b / 2) < M.zak * 0.92 || ((b.x < M.hoekzak * 1.05 || b.x > M.b - M.hoekzak * 1.05) && (b.y < M.hoekzak * 1.05 || b.y > M.h - M.hoekzak * 1.05)));
      const raakt = (as, min, max, hoe) => {
        const v0 = 'v' + as, dwars = as === 'x' ? 'vy' : 'vx'; if (!(b[as] < min && b[v0] < 0) && !(b[as] > max && b[v0] > 0)) return; const kant = b[as] < min ? 1 : -1; if (hoe && b[as] > min - M.r * 0.9 && b[as] < max + M.r * 0.9) return;
        b[as] = kant > 0 ? min : max; const sn = Math.abs(b[v0]); b[v0] = kant * sn * BAND; b[dwars] *= 0.94; if (sn > 6) L.klik.push(-Math.min(1, sn / 300));
        if (b === w) { if (sn > 1) L.banden++; if (ex) { b[dwars] += (as === 'x' ? kant : -kant) * ex * sn * 0.42; ex *= 0.55; } naar[as === 'x' ? 0 : 1] *= -0.3; } if (eerste) L.band = true;
      };
      raakt('x', M.r, M.b - M.r, open); raakt('y', M.r, M.h - M.r, open);
    }
    S.stap = () => {
      if (S.klaar) return false; t += DT; S.t = t; let iets = false;
      for (const b of B) { if (b.uit) continue; const s = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (!s) continue; const n = s - (ROL + s * 0.17) * DT; if (n < STIL) { b.vx = b.vy = 0; continue; } b.vx *= n / s; b.vy *= n / s; b.x += b.vx * DT; b.y += b.vy * DT; iets = true; }
      if ((naar[0] || naar[1]) && !w.uit) { const f = 9 * DT; w.vx += naar[0] * f; w.vy += naar[1] * f; naar[0] *= 1 - f; naar[1] *= 1 - f; if (naar[0] * naar[0] + naar[1] * naar[1] < 4) naar = [0, 0]; else iets = true; }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (!B[i].uit && !B[j].uit && (beweegt(B[i]) || beweegt(B[j]))) bots(B[i], B[j]);
      for (const b of B) if (beweegt(b)) band(b);
      if (!iets || t > 30) S.klaar = true; return !S.klaar;
    };
    return S;
  }
  const rond = x => Math.round(x * 1000) / 1000;
  /** De stoot helemaal uitrekenen: { ballen, log } */
  function speel(soort, bal, st, wit) { const s = sim(soort, bal, st, wit); while (s.stap()); return { ballen: s.B.map(b => (b.uit ? { n: b.n, x: -99, y: -99, uit: true } : { n: b.n, x: rond(b.x), y: rond(b.y) })), log: s.log }; }

  // ---------------------------------------------------------------- regels
  /** Een potje. doel: punten bij libre en driebanden. */
  function nieuw(soort, o) { o = o || {}; return { soort, ballen: ballen(soort, o.zaad), beurt: o.begin || 0, groep: null, hand: soort === 'pool' ? 'achter' : '', punten: [0, 0], serie: 0, beste: [0, 0], beurten: [0, 0], doel: o.doel || 20, n: 0, uit: null, zin: '', open: true }; }
  const witVan = (S, p) => (S.soort === 'pool' ? 0 : p == null ? S.beurt : p);
  const groepVan = n => (n >= 1 && n <= 7 ? 'heel' : n >= 9 ? 'half' : '');
  const over = (S, g) => S.ballen.filter(b => !b.uit && groepVan(b.n) === g).length;
  const mijnGroep = (S, p) => (S.groep ? S.groep[p] : '');
  /** Mag deze bal als eerste geraakt worden? */
  function magEerst(S, n) { const g = mijnGroep(S, S.beurt); if (S.open && S.n === 0) return true; if (!g) return n !== 8; return over(S, g) ? groepVan(n) === g : n === 8; }
  function vrij(S, x, y, zelf) { const M = maten(S.soort); return x >= M.r && y >= M.r && x <= M.b - M.r && y <= M.h - M.r && !S.ballen.some(b => b.n !== zelf && !b.uit && (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) < 4 * M.r * M.r + 0.01); }
  /** De witte bal neerleggen (bal in de hand). */
  function leg(S, x, y) { if (!S.hand || (S.hand === 'achter' && x > POOL.b * 0.25 + 0.01) || !vrij(S, x, y, 0)) return false; const w = S.ballen.find(b => b.n === 0); w.x = rond(x); w.y = rond(y); delete w.uit; return true; }
  /** Plek voor de witte bal zoeken, zo dicht mogelijk bij (x, y). */
  function zoekPlek(S, x, y) { for (let r = 0; r < 130; r += 1.5) for (let i = 0; i < 24; i++) { const a = x + Math.cos(i / 24 * 6.2832) * r, b = y + Math.sin(i / 24 * 6.2832) * r; if ((S.hand !== 'achter' || a <= POOL.b * 0.25) && vrij(S, a, b, 0)) return [a, b]; } return [POOL.b * 0.25, POOL.h / 2]; }
  /** De uitslag van een stoot verwerken. uitk = { ballen, log } */
  function na(S, uitk) { S.n++; return S.soort === 'pool' ? naPool(S, uitk) : naCar(S, uitk); }
  function naCar(S, { ballen: b, log: L }) {
    const p = S.beurt; S.ballen = b; const raak = L.raak.length === 2 && (S.soort === 'libre' || L.bandenBij2 >= 3); S.zin = '';
    if (raak) { S.punten[p]++; S.serie++; S.beste[p] = Math.max(S.beste[p], S.serie); S.zin = S.soort === 'libre' ? 'Carambole!' : 'Driebander!'; if (S.punten[p] >= S.doel) { S.uit = { w: p, r: '' }; return S; } return S; }
    if (S.soort === 'drie' && L.raak.length === 2) S.zin = 'Allebei geraakt, maar met ' + (L.bandenBij2 === 1 ? '1 band' : L.bandenBij2 + ' banden');
    S.beurten[p]++; S.serie = 0; S.beurt = 1 - p; return S;
  }
  function naPool(S, { ballen: b, log: L }) {
    const p = S.beurt, g = mijnGroep(S, p), af = S.n === 1, wit = L.in.includes(0), rest = g ? over(S, g) : 9; let fout = '';
    if (!L.eerst) fout = 'Geen bal geraakt'; else if (!magEerst(Object.assign({}, S, { n: af ? 0 : 1 }), L.eerst)) fout = L.eerst === 8 ? 'De 8 als eerste geraakt' : 'Een bal van de ander als eerste geraakt';
    if (wit) fout = 'De witte bal is gezakt'; else if (!fout && !af && !L.in.length && !L.band) fout = 'Na het raken kwam er geen bal tegen de band';
    S.ballen = b; S.open = false; S.zin = ''; S.hand = '';
    if (L.in.includes(8)) {
      if (af) { const w = S.ballen.find(x => x.n === 8); delete w.uit; [w.x, w.y] = zoekVrij(S, POOL.b * 0.73, POOL.h / 2, 8); if (!wit) { S.zin = 'De 8 ging erin bij de afstoot en ligt weer op tafel'; return S; } }
      else { const goed = g && !rest && !fout; S.uit = { w: goed ? p : 1 - p, r: goed ? 'De 8 zit erin' : g && !rest ? 'De 8 zat erin, maar met een fout' : 'De 8 ging er te vroeg in' }; return S; }
    }
    if (fout) { S.beurt = 1 - p; S.hand = 'vrij'; S.zin = fout; S.serie = 0; const w = S.ballen.find(x => x.n === 0); if (wit) { delete w.uit; [w.x, w.y] = zoekPlek(S, POOL.b * 0.25, POOL.h / 2); } return S; }
    const mooi = L.in.filter(n => n !== 0 && n !== 8);
    if (!S.groep && !af && mooi.length) { const k = groepVan(mooi[0]); S.groep = p === 0 ? [k, k === 'heel' ? 'half' : 'heel'] : [k === 'heel' ? 'half' : 'heel', k]; S.zin = k === 'heel' ? 'speelt met de hele ballen' : 'speelt met de halve ballen'; S.zinP = p; }
    const mijn = S.groep ? mooi.some(n => groepVan(n) === S.groep[p]) : mooi.length > 0;
    if (mijn) { S.serie += mooi.length; S.beste[p] = Math.max(S.beste[p], S.serie); return S; } S.serie = 0; S.beurt = 1 - p; return S;
  }
  function zoekVrij(S, x, y, n) { for (let r = 0; r < 60; r += 1) for (const [a, b] of [[x + r, y], [x - r, y], [x, y + r], [x, y - r]]) if (vrij(S, a, b, n)) return [a, b]; return [x, y]; }

  // ---------------------------------------------------------------- de computer
  const lengte = (x, y) => Math.sqrt(x * x + y * y);
  /** Ligt er iets tussen a en b (voor een bal die daar langs rolt)? */
  function versperd(S, ax, ay, bx, by, niet) { const M = maten(S.soort), dx = bx - ax, dy = by - ay, l = lengte(dx, dy) || 1; return S.ballen.some(b => { if (b.uit || niet.includes(b.n)) return false; const t = ((b.x - ax) * dx + (b.y - ay) * dy) / l; if (t < 0 || t > l) return false; return Math.abs((b.x - ax) * dy - (b.y - ay) * dx) / l < 2 * M.r - 0.05; }); }
  const NIVEAU = { makkelijk: { fout: 0.03, kans: 10 }, normaal: { fout: 0.011, kans: 26 }, sterk: { fout: 0.0028, kans: 60 } };
  /** Kiest een stoot (en bij bal in de hand een plek). Geeft { st, leg? } */
  function kies(S, niveau, r) {
    r = r || Math.random; const N = NIVEAU[niveau] || NIVEAU.normaal; let plek = null, T = S;
    if (S.hand) { T = JSON.parse(JSON.stringify(S)); const kand = []; for (let i = 0; i < 14; i++) kand.push([POOL.r + 2 + r() * ((S.hand === 'achter' ? POOL.b * 0.25 : POOL.b) - POOL.r * 2 - 4), POOL.r + 2 + r() * (POOL.h - POOL.r * 2 - 4)]); let best = null; const n = S.n === 0 ? [[POOL.b * 0.25, POOL.h / 2 + (r() - 0.5) * 20]] : kand; for (const k of n) { if (!vrij(T, k[0], k[1], 0)) continue; const w = T.ballen.find(b => b.n === 0); w.x = k[0]; w.y = k[1]; delete w.uit; const l = richtPool(T), s = l.length ? l[0].w : -9; if (!best || s > best.s) best = { s, k }; } if (best) { plek = best.k; const w = T.ballen.find(b => b.n === 0); w.x = plek[0]; w.y = plek[1]; delete w.uit; } }
    let l = T.soort === 'pool' ? (T.n === 0 ? [{ dx: 1, dy: (r() - 0.5) * 0.02, k: 0.97, w: 1 }] : richtPool(T).slice(0, 12)) : richtCar(T, r, N.kans * 5);
    if (T.soort === 'pool' && T.n) l = l.flatMap(s => [s, Object.assign({}, s, { k: Math.min(1, s.k * 1.25) }), Object.assign({}, s, { ey: -0.6 }), Object.assign({}, s, { ey: 0.6 })]).slice(0, N.kans);
    if (T.soort === 'pool' && T.n && (!l.length || l[0].w < -1)) for (let i = 0; i < 40; i++) { const a = r() * 6.2832; l.push({ dx: Math.cos(a), dy: Math.sin(a), k: 0.3 + r() * 0.4, w: 0 }); }
    let best = null; for (const s of l) { const w = waarde(T, s) + r() * 0.05; if (!best || w > best.w) best = { s, w }; if (T.soort !== 'pool' && best.w > 1) break; }
    const s = best.s, a = Math.atan2(s.dy, s.dx) + (r() + r() - 1) * N.fout * 2, st = { dx: Math.cos(a), dy: Math.sin(a), k: Math.max(0.05, Math.min(1, s.k * (1 + (r() - 0.5) * N.fout * 6))), ex: s.ex || 0, ey: s.ey || 0 };
    return plek ? { st, leg: plek } : { st };
  }
  /** Hoe goed is deze stoot? Even uitspelen. */
  function waarde(S, st) {
    const T = JSON.parse(JSON.stringify(S)), p = S.beurt, u = speel(S.soort, S.ballen, st, witVan(S)); na(T, u); if (T.uit) return T.uit.w === p ? 100 : -100;
    if (S.soort !== 'pool') return T.beurt === p ? 2 : u.log.raak.length * 0.3; if (T.hand === 'vrij') return -6; if (T.beurt !== p) return -1; const v = richtPool(T); return 3 + (v.length ? Math.min(2, v[0].w) : -1);
  }
  /** Rechtstreekse stoten op eigen ballen, beste eerst. */
  function richtPool(S) {
    const M = POOL, w = S.ballen.find(b => b.n === 0), uit = [];
    for (const b of S.ballen) {
      if (b.uit || b.n === 0 || !magEerst(Object.assign({}, S, { open: false }), b.n)) continue;
      zakken.forEach((z, i) => {
        const zx = Math.max(1, Math.min(M.b - 1, z[0])), zy = Math.max(1, Math.min(M.h - 1, z[1])), dx = zx - b.x, dy = zy - b.y, d = lengte(dx, dy) || 1, gx = b.x - dx / d * 2 * M.r, gy = b.y - dy / d * 2 * M.r, ax = gx - w.x, ay = gy - w.y, a = lengte(ax, ay) || 1, c = (ax * dx + ay * dy) / (a * d);
        if (c < 0.18 || gx < M.r || gy < M.r || gx > M.b - M.r || gy > M.h - M.r || versperd(S, w.x, w.y, gx, gy, [0, b.n]) || versperd(S, b.x, b.y, zx, zy, [0, b.n])) return; if (i % 3 === 1 && Math.abs(dy) / d < 0.45) return;
        uit.push({ dx: ax / a, dy: ay / a, k: Math.min(0.9, 0.2 + (a + d / Math.max(0.3, c)) / 520), w: c * 2 - (a + d) / 260 });
      });
    }
    return uit.sort((x, y) => y.w - x.w);
  }
  /** Libre en driebanden: richten op dik of dun, met en zonder effect; daarna kijken wat werkt. */
  function richtCar(S, r, n) {
    const M = CAR, w = S.ballen.find(b => b.n === S.beurt), l = [], drie = S.soort === 'drie';
    for (let i = 0; i < n; i++) { const o = S.ballen.filter(b => b.n !== S.beurt)[i % 2], dx = o.x - w.x, dy = o.y - w.y, d = lengte(dx, dy), max = Math.asin(Math.min(1, 1.92 * M.r / d)), a = Math.atan2(dy, dx) + (r() * 2 - 1) * max; if (drie && i % 4 === 3) { const h = r() * 6.2832; l.push({ dx: Math.cos(h), dy: Math.sin(h), k: 0.5 + r() * 0.4, ex: r() * 1.6 - 0.8 }); continue; } l.push({ dx: Math.cos(a), dy: Math.sin(a), k: drie ? 0.45 + r() * 0.45 : 0.18 + r() * 0.42, ex: r() < 0.5 ? 0 : r() * 1.6 - 0.8, ey: [0, 0.8, -0.8][i % 3] }); }
    return l;
  }
  /** Waar raakt de witte het eerst iets? Voor het richtlijntje: { x, y, n (bal) , bx, by (richting van die bal) } */
  function richt(S, dx, dy) {
    const M = maten(S.soort), w = S.ballen.find(b => b.n === witVan(S)); let best = { t: 1e9 };
    for (const b of S.ballen) { if (b.uit || b === w) continue; const rx = b.x - w.x, ry = b.y - w.y, t0 = rx * dx + ry * dy; if (t0 <= 0) continue; const q = rx * rx + ry * ry - t0 * t0, R = 4 * M.r * M.r; if (q >= R) continue; const t = t0 - Math.sqrt(R - q); if (t < best.t) best = { t, n: b.n, b }; }
    const tb = Math.min(dx > 0 ? (M.b - M.r - w.x) / dx : dx < 0 ? (M.r - w.x) / dx : 1e9, dy > 0 ? (M.h - M.r - w.y) / dy : dy < 0 ? (M.r - w.y) / dy : 1e9);
    if (tb < best.t) return { x: w.x + dx * tb, y: w.y + dy * tb, n: null }; const x = w.x + dx * best.t, y = w.y + dy * best.t, nx = (best.b.x - x) / (2 * M.r), ny = (best.b.y - y) / (2 * M.r), c = dx * nx + dy * ny; return { x, y, n: best.n, bx: nx, by: ny, wx: dx - nx * c, wy: dy - ny * c, dik: c };
  }
  const API = { DT, POOL, CAR, maten, zakken, sim, speel, nieuw, na, leg, vrij, zoekPlek, magEerst, mijnGroep, groepVan, over, kies, richt, witVan, NIVEAU };
  root.BIL = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
