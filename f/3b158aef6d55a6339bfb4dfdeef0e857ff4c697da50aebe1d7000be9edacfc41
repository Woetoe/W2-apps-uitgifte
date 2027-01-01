/* Mokum bij Nacht — de grote plattegrond: slepen, zoomen, een plek aantikken en erheen navigeren. */
import { D, HALF, HZ, BREED, HOOG, soort, straat, bereikbaar, vaarbaar, veld, lezen, verder } from './stad.js';
const $ = id => document.getElementById(id), klem = (x, a, b) => Math.max(a, Math.min(b, x));
/** Bekende plekken: tik je op zo'n naam, dan staat de speld daar meteen. */
export const PLEKKEN = [['Dappermarkt', 315, -190], ['Oosterparkhuis', -182, 383], ['Oosterpark', -40, 30], ['Oostpoort', 322, 470], ['Muiderkerk', 126, -20], ['OLVG', -380, 262], ['Middenweg', 556, 838], ['Frankendael', 727, 1086], ['Kas in het park', 540, 1006], ['Nobelweg', 104, 1172], ['Kerk Middenweg', 806, 1128], ['Panamalaan', 771, -1080], ['KNSM-eiland', 1240, -1779], ['Kop KNSM (antiek)', 1737, -1838], ['Java-eiland', 500, -1980]];
/** De weg van hier naar het doel als punten, met de lengte in meters. */
export function pad(f, x, z, max = 1400) { const p = [[x, z]]; let L = 0; for (let i = 0; i < max; i++) { const q = verder(f, x, z, 3); if (!q || q[0] === x && q[1] === z) break; L += Math.hypot(q[0] - x, q[1] - z); [x, z] = q; p.push(q); } return { p, L }; }
export const meters = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km';
/** De eerstvolgende bocht op de route: "Over 80 m rechtsaf, Middenweg". */
export function bocht(p) {
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const op = m => { let i = 1; while (i < p.length - 1 && s[i] < m) i++; return p[i]; }, koers = m => { const a = op(m), b = op(m + 24); return Math.atan2(b[0] - a[0], b[1] - a[1]); }, L = s[s.length - 1];
  for (let m = 0; m < Math.min(260, L - 30); m += 8) { const d0 = koers(m + 26) - koers(m), d = Math.atan2(Math.sin(d0), Math.cos(d0)); if (Math.abs(d) > .85) { const q = op(m + 44), w = straat(...q), ver = m + 22; return `${ver < 35 ? 'Nu' : 'Over ' + meters(ver)} ${d > 0 ? 'linksaf' : 'rechtsaf'}${w && w.d < 12 && w.w.naam ? ', ' + w.w.naam : ''}`; } }
  return L < 60 ? 'Je bent er bijna' : 'Rechtdoor';
}
export function bouwPlattegrond(groot, haal) {   // haal() = { st, vaar, klus, nav }
  const el = $('plattegrond'), c = $('pg'), x = c.getContext('2d'); let cx = 0, cz = 0, sch = .5, speld = null, open = false, na = null, W = 1, H = 1, dpr = 1;
  const namen = new Map(); for (const w of D.wegen) { if (!w.naam) continue; const o = namen.get(w.naam); if (!o || w.L > o.L) namen.set(w.naam, w); } const lijst = [...namen.values()].map(w => { const n = w.p.length >> 1, a = w.p[Math.max(0, n - 1)], b = w.p[Math.min(w.p.length - 1, n)]; let h = Math.atan2(b[1] - a[1], b[0] - a[0]); if (h > Math.PI / 2) h -= Math.PI; if (h < -Math.PI / 2) h += Math.PI; return { naam: w.naam, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, h, groot: w.groot, L: w.L }; }).sort((a, b) => b.groot - a.groot || b.L - a.L);
  const X = a => (a - cx) * sch + W / 2, Y = a => (a - cz) * sch + H / 2;
  function teken() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#1a1030'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = sch < 1.6; x.drawImage(groot, X(-HALF), Y(-HZ), BREED * sch, HOOG * sch); const { st, klus, nav } = haal();
    const lijn = (f, k) => { const { p } = pad(f, st.x, st.z); x.lineJoin = x.lineCap = 'round'; for (const [b, kl] of [[8, '#1a1030'], [5, k]]) { x.lineWidth = b; x.strokeStyle = kl; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); x.stroke(); } };
    if (speld && speld.f) lijn(speld.f, '#4fd1ff'); else if (nav) lijn(nav.f, '#4fd1ff');
    x.font = '600 12px Figtree, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const bezet = []; for (const n of lijst) { const a = X(n.x), b = Y(n.z), w = x.measureText(n.naam).width + 12; if (a < -40 || b < -20 || a > W + 40 || b > H + 20 || !n.groot && sch < .55 || !n.groot && n.L * sch < w * .5 && sch < 1.4) continue; const r = Math.max(w * Math.abs(Math.cos(n.h)), 18) / 2, q = Math.max(w * Math.abs(Math.sin(n.h)), 18) / 2; if (bezet.some(o => Math.abs(o[0] - a) < o[2] + r && Math.abs(o[1] - b) < o[3] + q)) continue; bezet.push([a, b, r, q]); x.save(); x.translate(a, b); x.rotate(n.h); x.lineWidth = 3.5; x.strokeStyle = '#1a1030e0'; x.strokeText(n.naam, 0, 0); x.fillStyle = '#fff4e4'; x.fillText(n.naam, 0, 0); x.restore(); }
    const stip = (a, b, r, k) => { x.beginPath(); x.arc(X(a), Y(b), r, 0, 7); x.fillStyle = k; x.fill(); x.lineWidth = 3; x.strokeStyle = '#1a1030'; x.stroke(); };
    for (const q of D.steigers) stip(q[0], q[1], 4.5, '#4fc3ff'); if (klus) stip(klus.x, klus.z, 9, '#ffd23f');
    const pin = speld || nav; if (pin) { const a = X(pin.x), b = Y(pin.z); x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a - 4, b - 12, a - 13, b - 16, a - 13, b - 27); x.arc(a, b - 27, 13, Math.PI, 0); x.bezierCurveTo(a + 13, b - 16, a + 4, b - 12, a, b); x.fillStyle = '#ff4f8b'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.beginPath(); x.arc(a, b - 27, 4.5, 0, 7); x.fillStyle = '#fff'; x.fill(); }
    x.save(); x.translate(X(st.x), Y(st.z)); x.rotate(Math.PI - st.yaw); x.beginPath(); x.moveTo(0, -14); x.lineTo(10, 11); x.lineTo(0, 6); x.lineTo(-10, 11); x.closePath(); x.fillStyle = '#ff4f8b'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.restore();
  }
  const grens = () => { sch = klem(sch, Math.min(W / BREED, H / HOOG) * .9, 5); cx = klem(cx, -HALF, BREED - HALF); cz = klem(cz, -HZ, HOOG - HZ); };
  const zeg = (t, knop, stop) => { $('pg-tekst').textContent = t; $('pg-ga').hidden = !knop; $('pg-stop').hidden = !stop; };
  /** Zet de speld op de dichtstbijzijnde plek waar je echt kunt komen. */
  function kies(a, b, naam) {
    const { st, vaar } = haal(), ok = vaar ? (p, q) => vaarbaar(p, q) && vaarbaar(p + 1.5, q) && vaarbaar(p, q + 1.5) : (p, q) => soort(p, q, .8) === 'weg' && bereikbaar(p, q); let g = null;
    for (let r = 0; r < (naam ? 130 : 70) && !g; r += 1.5) for (let i = 0; i < (r ? 24 : 1); i++) { const p = a + Math.sin(i * .2618) * r, q = b + Math.cos(i * .2618) * r; if (ok(p, q)) { g = [p, q]; break; } }
    if (!g) { speld = null; zeg(vaar ? 'Je vaart nu. Kies een plek op het water, of ga eerst aan wal.' : 'Daar kun je niet komen. Kies een plek ernaast.', false, !!haal().nav); teken(); return; }
    const f = veld(g[0], g[1], 1e9, vaar); let l = 1e9; for (let r = 0; r < 40 && l > 1e8; r += 3) for (let i = 0; i < 8; i++) l = Math.min(l, lezen(f, st.x + Math.sin(i * .785) * r, st.z + Math.cos(i * .785) * r)); const w = straat(...g), n = naam || (w && w.d < 45 && w.w.naam) || 'deze plek';
    if (l > 1e8) { speld = null; zeg('Daar loopt vanaf hier geen route heen.', false, !!haal().nav); teken(); return; }
    speld = { x: g[0], z: g[1], f, naam: n }; const { L } = pad(f, st.x, st.z); speld.L = L; zeg(`${n} · ${meters(L)}`, true, false); teken();
  }
  const maat = () => { const r = el.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2.5, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; };
  const P = new Map(); let sleep = 0, start = null, knijp = 0;
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { sleep = 0; start = [e.clientX, e.clientY]; } else sleep = 99; knijp = 0; });
  c.addEventListener('pointermove', e => { const v = P.get(e.pointerId); if (!v) return; const dx = e.clientX - v[0], dy = e.clientY - v[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { sleep = Math.max(sleep, Math.hypot(e.clientX - start[0], e.clientY - start[1])); if (sleep < 8) return; cx -= dx / sch; cz -= dy / sch; } else { const [a, b] = [...P.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (knijp) zoom(l / knijp, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); knijp = l; cx -= dx / 2 / sch; cz -= dy / 2 / sch; } grens(); teken(); });
  c.addEventListener('pointerup', e => { const een = P.size === 1; P.delete(e.pointerId); knijp = 0; if (een && sleep < 8) { const r = c.getBoundingClientRect(); kies((e.clientX - r.left - W / 2) / sch + cx, (e.clientY - r.top - H / 2) / sch + cz); } }); c.addEventListener('pointercancel', e => { P.delete(e.pointerId); knijp = 0; });
  function zoom(k, px = W / 2, py = H / 2) { const a = (px - W / 2) / sch + cx, b = (py - H / 2) / sch + cz, o = sch; sch *= k; const m = Math.min(W / BREED, H / HOOG) * .9; sch = klem(sch, m, 5); if (o !== sch) { cx = a - (px - W / 2) / sch; cz = b - (py - H / 2) / sch; } }
  c.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), e.offsetX, e.offsetY); grens(); teken(); }, { passive: false });
  $('pg-in').onclick = () => { zoom(1.6); grens(); teken(); }; $('pg-uit').onclick = () => { zoom(1 / 1.6); grens(); teken(); }; $('pg-hier').onclick = () => { const { st } = haal(); cx = st.x; cz = st.z; teken(); };
  for (const [n, a, b] of PLEKKEN) { const k = document.createElement('button'); k.type = 'button'; k.textContent = n; k.onclick = () => { cx = a; cz = b; kies(a, b, n); if (speld) { const { p } = pad(speld.f, haal().st.x, haal().st.z), q = [0, 1].map(i => [Math.min(...p.map(v => v[i])), Math.max(...p.map(v => v[i]))]); cx = (q[0][0] + q[0][1]) / 2; cz = (q[1][0] + q[1][1]) / 2; sch = Math.min(2, W * .8 / (q[0][1] - q[0][0] + 40), H * .62 / (q[1][1] - q[1][0] + 40)); } grens(); teken(); }; $('pg-plekken').append(k); }
  const dicht = r => { if (!open) return; open = false; el.hidden = true; const f = na; na = null; f && f(r); };
  $('pg-ga').onclick = () => dicht(speld); $('pg-stop').onclick = () => dicht('stop'); $('pg-dicht').onclick = () => dicht(null); addEventListener('resize', () => { if (open) { maat(); grens(); teken(); } });
  return { get open() { return open; }, dicht, kies, toon(klaar) { const { st, nav } = haal(); open = true; na = klaar; speld = null; el.hidden = false; maat(); cx = st.x; cz = st.z; sch = .75; grens(); zeg(nav ? `Je rijdt naar ${nav.naam}` : 'Tik op de kaart waar je heen wilt.', false, !!nav); teken(); $('pg-dicht').focus({ preventScroll: true }); } };
}
