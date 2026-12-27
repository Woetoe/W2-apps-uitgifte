/* Arcadeduel — Python-duel: twee slangen in één veld (zonder scherm, in node te testen).
   Raak je de rand, jezelf of de ander, dan is de ronde voor de ander. Appels maken je langer, en het gaat steeds sneller. */
(function (root) {
  'use strict';
  const B = 20, H = 28, APPELS = 3;
  const RICHT = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }, TEGEN = { l: 'r', r: 'l', u: 'd', d: 'u' };
  const rng = zaad => { let a = (zaad >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const zelfde = (p, x, y) => p[0] === x && p[1] === y;
  function appelErbij(s) {
    for (let i = 0; i < 300; i++) {
      const x = 1 + Math.floor(s.rnd() * (B - 2)), y = 1 + Math.floor(s.rnd() * (H - 2));
      if (!s.slang.some(l => l.some(p => zelfde(p, x, y))) && !s.appels.some(p => zelfde(p, x, y))) { s.appels.push([x, y]); return; }
    }
  }
  function nieuw(zaad) {
    const s = { rnd: rng(zaad), n: 0, slang: [[[6, H - 4], [6, H - 3], [6, H - 2]], [[B - 7, 3], [B - 7, 2], [B - 7, 1]]], richting: ['u', 'd'], rij: [[], []], groei: [2, 2], appels: [], uit: null, ev: [] };
    while (s.appels.length < APPELS) appelErbij(s);
    return s;
  }
  /** Milliseconden per stap: rustig beginnen, na een minuut op zijn snelst. */
  const tempo = s => Math.max(95, 170 - Math.floor(s.n / 6));
  function stuur(s, p, k) {
    if (!RICHT[k]) return;
    const q = s.rij[p], laatste = q.length ? q[q.length - 1] : s.richting[p];
    if (k !== laatste && k !== TEGEN[laatste] && q.length < 3) q.push(k);
  }
  const buiten = (x, y) => x < 0 || y < 0 || x >= B || y >= H;
  /** Alles wat er na deze stap nog ligt: het laatste stukje van een slang die niet groeit schuift net weg. */
  const lijf = s => s.slang.map((l, p) => (s.groei[p] > 0 ? l : l.slice(0, -1)));
  function stap(s) {
    s.ev = []; if (s.uit !== null) return;
    s.n++;
    const vol = lijf(s), kop = [0, 1].map(p => { if (s.rij[p].length) s.richting[p] = s.rij[p].shift(); const d = RICHT[s.richting[p]], k = s.slang[p][0]; return [k[0] + d[0], k[1] + d[1]]; });
    const dood = [0, 1].map(p => buiten(kop[p][0], kop[p][1]) || vol.some(l => l.some(q => zelfde(q, kop[p][0], kop[p][1]))) || zelfde(kop[0], kop[1][0], kop[1][1]));
    [0, 1].forEach(p => {
      if (dood[p]) return;
      s.slang[p].unshift(kop[p]);
      const i = s.appels.findIndex(a => zelfde(a, kop[p][0], kop[p][1]));
      if (i >= 0) { s.appels.splice(i, 1); s.groei[p] += 3; s.ev.push('eet'); appelErbij(s); }
      if (s.groei[p] > 0) s.groei[p]--; else s.slang[p].pop();
    });
    if (dood[0] || dood[1]) { s.uit = dood[0] && dood[1] ? 2 : dood[0] ? 1 : 0; s.ev.push('boem'); }   // 0/1 = winnaar, 2 = allebei tegelijk
  }
  /** Hoeveel ruimte is er vanaf hier (tot een grens)? Zo rijdt de computer zich niet vast. */
  function ruimte(vol, x, y, grens) {
    if (buiten(x, y) || vol.has(y * B + x)) return 0;
    const gezien = new Set([y * B + x]), rij = [[x, y]];
    for (let i = 0; i < rij.length && rij.length < grens; i++) for (const d of Object.values(RICHT)) {
      const nx = rij[i][0] + d[0], ny = rij[i][1] + d[1], k = ny * B + nx;
      if (!buiten(nx, ny) && !vol.has(k) && !gezien.has(k)) { gezien.add(k); rij.push([nx, ny]); }
    }
    return rij.length;
  }
  function computer(s, p, niveau) {
    const slordig = { makkelijk: 0.2, normaal: 0.05, sterk: 0 }[niveau] || 0, vol = new Set(lijf(s).flat().map(q => q[1] * B + q[0])), k = s.slang[p][0], nu = s.richting[p], ander = s.slang[1 - p][0];
    const doel = s.appels.slice().sort((a, b) => Math.abs(a[0] - k[0]) + Math.abs(a[1] - k[1]) - Math.abs(b[0] - k[0]) - Math.abs(b[1] - k[1]))[0] || [B / 2, H / 2];
    let best = null;
    for (const r of Object.keys(RICHT)) {
      if (r === TEGEN[nu]) continue;
      const x = k[0] + RICHT[r][0], y = k[1] + RICHT[r][1], m = ruimte(vol, x, y, 70); if (!m) continue;
      const naast = Math.abs(ander[0] - x) + Math.abs(ander[1] - y) === 1 ? 25 : 0;
      const w = Math.min(m, niveau === 'makkelijk' ? 12 : 70) * 2 - Math.abs(doel[0] - x) - Math.abs(doel[1] - y) - naast + (r === nu ? 0.5 : 0);
      if (!best || w > best.w) best = { r, w };
    }
    if (best && best.r !== nu && !(slordig && Math.random() < slordig && ruimte(vol, k[0] + RICHT[nu][0], k[1] + RICHT[nu][1], 5))) { s.rij[p] = [best.r]; }
  }
  /** Klein pakketje voor de andere telefoon, en terug. */
  const pak = s => ({ n: s.n, s: s.slang.map(l => l.map(p => p[1] * B + p[0]).join(',')), a: s.appels.map(p => p[1] * B + p[0]).join(','), r: s.richting.join(''), e: s.ev.join(',') });
  const uitpak = m => { const L = t => String(t || '').split(',').filter(Boolean).map(v => [+v % B, Math.floor(+v / B)]); return { n: +m.n || 0, slang: m.s.map(L), appels: L(m.a), richting: String(m.r).split(''), ev: String(m.e || '').split(',').filter(Boolean) }; };
  const api = { B, H, nieuw, stuur, stap, tempo, computer, pak, uitpak };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.W2DuelPython = api;
})(typeof window !== 'undefined' ? window : globalThis);
