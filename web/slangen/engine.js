/* W2 Apps — Snakemunch: puzzel in de geest van de pijltjes-ontsnappuzzels (zoals Point Out), maar met slangen.
   Elke slang kijkt een kant op. Tik erop en hij kruipt rechtdoor de kuil uit, als de weg vrij is. Onderweg eet hij wat
   hij lust: eieren lust iedereen, maar een muizenslang eet geen kikker en een kikkerslang geen muis; die blokkeren de weg.
   Botst een slang, dan kost dat een hartje. Alle slangen eruit = level gehaald.

   Een level wordt gemaakt door slangen één voor één neer te leggen zodat de laatst gelegde slang er als eerste uit
   kan: zo is elk level gegarandeerd oplosbaar. */
(function (root) {
  'use strict';
  const RICHTING = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // boven, rechts, onder, links
  const ETEN = { ei: '🥚', muis: '🐭', kikker: '🐸' };

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ------------------------------------------------------------------ vormen van de kuil
  const VORMEN = {
    rechthoek: () => true,
    hart: (x, y) => { const X = x * 1.25, Y = -y * 1.25 + 0.25; const a = X * X + Y * Y - 1; return a * a * a - X * X * Y * Y * Y <= 0; },
    cirkel: (x, y) => x * x + y * y <= 1.02,
    ruit: (x, y) => Math.abs(x) + Math.abs(y) <= 1.08,
    kruis: (x, y) => Math.abs(x) <= 0.42 || Math.abs(y) <= 0.42,
    ei: (x, y) => x * x / 0.8 + (y + 0.1) * (y + 0.1) / (y < -0.1 ? 1.05 : 0.9) <= 1.0,
    zandloper: (x, y) => Math.abs(x) <= 0.3 + 0.75 * Math.abs(y)
  };
  function masker(w, h, vorm) {
    const f = VORMEN[vorm] || VORMEN.rechthoek, m = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x + 0.5) / w * 2 - 1, ny = (y + 0.5) / h * 2 - 1;
      m.push(f(nx, ny) ? 1 : 0);
    }
    return m;
  }

  // ------------------------------------------------------------------ levels
  const THEMAS = [
    { id: 'jungle', naam: 'Jungle', bg: '#0f2a1a', grond: '#173d26', lijn: '#24563a' },
    { id: 'woestijn', naam: 'Woestijn', bg: '#3a2410', grond: '#5a3a1a', lijn: '#7a5228' },
    { id: 'moeras', naam: 'Moeras', bg: '#132622', grond: '#1d3a33', lijn: '#2c5247' },
    { id: 'bamboe', naam: 'Bamboebos', bg: '#1c2a10', grond: '#2b3f18', lijn: '#41592a' },
    { id: 'nacht', naam: 'Maannacht', bg: '#0c1026', grond: '#151b3d', lijn: '#262f5e' },
    { id: 'tempel', naam: 'Oude tempel', bg: '#2a1a26', grond: '#3f2838', lijn: '#5a3a50' }
  ];
  const VORM_VOLGORDE = ['rechthoek', 'rechthoek', 'ruit', 'rechthoek', 'hart', 'rechthoek', 'cirkel', 'rechthoek', 'kruis', 'ei', 'rechthoek', 'zandloper'];
  function instelling(n) {
    n = Math.max(1, n | 0);
    const w = Math.min(11, 4 + Math.floor((n + 2) / 3)), h = Math.min(14, 5 + Math.floor((n + 1) / 3));
    const vorm = n < 5 ? 'rechthoek' : VORM_VOLGORDE[n % VORM_VOLGORDE.length];
    return {
      n, w, h, vorm,
      thema: THEMAS[Math.floor((n - 1) / 10) % THEMAS.length],
      lengte: [2, Math.min(9, 3 + Math.floor(n / 6))],
      vul: Math.min(0.9, 0.62 + n * 0.012),
      soorten: n >= 6,                         // muizenslangen en kikkerslangen
      eieren: Math.min(6, 1 + Math.floor(n / 4)),
      prooi: n >= 6 ? Math.min(8, 1 + Math.floor((n - 4) / 3)) : 0,
      draai: Math.max(0.18, 0.45 - n * 0.006),  // kans op een bocht
      blok: Math.min(0.85, 0.35 + n * 0.015)    // kans dat een nieuwe slang een oude blokkeert
    };
  }

  const idx = (L, x, y) => y * L.w + x;
  const binnen = (L, x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h;
  /** Richting waarin de slang kijkt (index in RICHTING). Cellen: kop eerst. */
  function richting(L, s) {
    const [a, b] = [s.c[0], s.c[1]];
    const dx = (a % L.w) - (b % L.w), dy = Math.floor(a / L.w) - Math.floor(b / L.w);
    return RICHTING.findIndex(r => r[0] === dx && r[1] === dy);
  }
  /** Cellen voor de kop uit tot buiten het veld. */
  function uitweg(L, s) {
    const d = RICHTING[richting(L, s)], uit = [];
    let x = s.c[0] % L.w, y = Math.floor(s.c[0] / L.w);
    for (;;) { x += d[0]; y += d[1]; if (!binnen(L, x, y)) break; uit.push(idx(L, x, y)); }
    return uit;
  }
  const lust = (s, t) => t === 'ei' || t === s.eet;

  function maak(n, extraSeed) {
    const I = instelling(n);
    for (let poging = 0; poging < 30; poging++) {
      const L = probeer(I, rng(hash('slangen:' + n + ':' + (extraSeed || '') + ':' + poging)));
      if (L) return L;
    }
    // reserve: kleiner kan altijd
    return probeer(Object.assign({}, I, { vul: 0.4, prooi: 0, soorten: false }), rng(n + 99), true);
  }
  /** Slangen leggen tot het bord vol genoeg is (of het te vaak mislukt). Geeft het aantal gevulde vakjes. */
  /** Liefst beginnen op de uitweg van een slang die er al ligt: dan blokkeert de nieuwe hem (moeilijker). */
  function beginPlekken(L, I, r, bezet, vrij) {
    if (!(r() < I.blok)) return vrij;
    const op = new Set();
    L.slangen.forEach(s => uitweg(L, s).forEach(j => { if (L.m[j] && bezet[j] < 0) op.add(j); }));
    return op.size ? [...op] : vrij;
  }
  function legSlangen(L, I, r, bezet, doel) {
    let gevuld = 0, mis = 0;
    while (gevuld < doel && mis < 2500) {
      const vrij = [];
      for (let i = 0; i < bezet.length; i++) if (L.m[i] && bezet[i] < 0) vrij.push(i);
      if (!vrij.length) break;
      const lengte = I.lengte[0] + Math.floor(r() * (I.lengte[1] - I.lengte[0] + 1));
      const bron = beginPlekken(L, I, r, bezet, vrij);
      const { pad, in_ } = wandel(L, I, r, bezet, bron[Math.floor(r() * bron.length)], lengte);
      if (pad.length < 2) { mis++; continue; }
      const s = { c: pad.slice().reverse() };
      const uit = uitweg(L, s);
      if (uit.some(j => bezet[j] >= 0 || in_.has(j))) { mis++; continue; }
      s.id = L.slangen.length;
      L.slangen.push(s);
      pad.forEach(j => { bezet[j] = s.id; });
      gevuld += pad.length; mis = 0;
    }
    return gevuld;
  }
  /** Staart → kop als wandeling over vrije vakjes, vanaf cur. */
  function wandel(L, I, r, bezet, cur, lengte) {
    const pad = [cur], in_ = new Set(pad);
    let d = Math.floor(r() * 4);
    while (pad.length < lengte) {
      const opties = [];
      for (let k = 0; k < 4; k++) {
        const R = RICHTING[k], x = cur % L.w + R[0], y = Math.floor(cur / L.w) + R[1];
        if (!binnen(L, x, y)) continue;
        const j = idx(L, x, y);
        if (!L.m[j] || bezet[j] >= 0 || in_.has(j)) continue;
        opties.push([k, j]);
      }
      if (!opties.length) break;
      let keus = opties.find(o => o[0] === d);
      if (!keus || r() < I.draai) keus = opties[Math.floor(r() * opties.length)];
      d = keus[0]; cur = keus[1]; pad.push(cur); in_.add(cur);
    }
    return { pad, in_ };
  }
  /** Prooi (muis/kikker): liefst op de weg van een eter én van een latere slang die het niet lust → volgorde telt. */
  function legProoi(L, I, r, opPad, plek, vrijeEtenPlek) {
    const volgordeVan = new Map(L.oplossing.map((id, k) => [id, k]));
    let gelegd = 0;
    const kandidaten = [];
    for (const j of plek) {
      for (const e of opPad.get(j)) {
        const eter = L.slangen[e];
        const later = opPad.get(j).filter(o => o !== e && L.slangen[o].eet !== eter.eet && volgordeVan.get(o) > volgordeVan.get(e));
        kandidaten.push({ j, t: eter.eet, waarde: later.length ? 2 : 1 });
      }
    }
    kandidaten.sort((a, b) => b.waarde - a.waarde || r() - 0.5);
    for (const k of kandidaten) {
      if (gelegd >= I.prooi) break;
      if (!vrijeEtenPlek(k.j)) continue;
      L.eten.push({ i: k.j, t: k.t });
      if (!oplosbaarMet(L, L.oplossing)) { L.eten.pop(); continue; }
      gelegd++;
    }
  }
  function probeer(I, r, reserve) {
    const L = { n: I.n, w: I.w, h: I.h, vorm: I.vorm, thema: I.thema.id, m: masker(I.w, I.h, I.vorm), slangen: [], eten: [] };
    const vrijeCellen = L.m.reduce((a, v) => a + v, 0);
    const bezet = new Int16Array(L.w * L.h).fill(-1);
    const doel = Math.floor(vrijeCellen * I.vul);
    const gevuld = legSlangen(L, I, r, bezet, doel);
    if (L.slangen.length < 2) return null;
    if (!reserve && gevuld < doel * 0.85) return null;
    // de oplossing: laatst gelegd gaat er als eerste uit
    L.oplossing = L.slangen.map(s => s.id).reverse();
    // soorten slangen
    L.slangen.forEach(s => { s.eet = I.soorten ? (r() < 0.5 ? 'muis' : 'kikker') : 'ei'; s.kleur = Math.floor(r() * 4); });
    // eten neerleggen op uitwegen (anders eet niemand het op)
    const opPad = new Map();   // cel → slangen die erlangs komen
    L.slangen.forEach(s => uitweg(L, s).forEach(j => { if (L.m[j] && bezet[j] < 0) { if (!opPad.has(j)) opPad.set(j, []); opPad.get(j).push(s.id); } }));
    const plek = [...opPad.keys()];
    const vrijeEtenPlek = j => !L.eten.some(e => e.i === j);
    if (I.soorten) legProoi(L, I, r, opPad, plek, vrijeEtenPlek);
    for (let k = 0, tries = 0; k < I.eieren && tries < 200; tries++) {
      const j = plek[Math.floor(r() * plek.length)];
      if (j == null || !vrijeEtenPlek(j)) continue;
      L.eten.push({ i: j, t: 'ei' }); k++;
    }
    L.slangen.forEach(s => { delete s.id; });
    L.slangen.forEach((s, i) => { s.id = i; });
    return L;
  }
  /** Lukt deze volgorde? */
  function oplosbaarMet(L, volgorde) {
    const S = start(L);
    for (const id of volgorde) if (!kruip(S, id).ok) return false;
    return S.klaar;
  }

  // ------------------------------------------------------------------ spelen
  function start(L, levens) {
    return { L, weg: L.slangen.map(() => false), eten: L.eten.map(e => Object.assign({}, e, { op: false })), fouten: 0, levens: levens == null ? 3 : levens, hints: 0, klaar: false, dood: false, gegeten: { ei: 0, muis: 0, kikker: 0 }, zetten: 0 };
  }
  function bezetKaart(S) {
    const b = new Int16Array(S.L.w * S.L.h).fill(-1);
    S.L.slangen.forEach((s, i) => { if (!S.weg[i]) s.c.forEach(j => { b[j] = i; }); });
    return b;
  }
  /** Wat gebeurt er als slang id kruipt? {ok, stap (hoe ver voor de botsing), botst: 'slang'|'eten', eet: [etenindex]} — verandert niets. */
  function proef(S, id) {
    const L = S.L, s = L.slangen[id], b = bezetKaart(S), uit = uitweg(L, s), eet = [];
    for (let k = 0; k < uit.length; k++) {
      const j = uit[k];
      if (b[j] >= 0) return { ok: false, stap: k, botst: 'slang', met: b[j], eet };
      const e = S.eten.findIndex(x => !x.op && x.i === j);
      if (e >= 0) {
        if (!lust(s, S.eten[e].t)) return { ok: false, stap: k, botst: 'eten', met: e, eet };
        eet.push(e);
      }
    }
    return { ok: true, stap: uit.length, eet };
  }
  /** Tik op slang id: kruipt eruit of botst (kost een leven). */
  function kruip(S, id) {
    if (S.klaar || S.dood || S.weg[id]) return { ok: false, ongeldig: true };
    const p = proef(S, id);
    S.zetten++;
    if (p.ok) {
      S.weg[id] = true;
      p.eet.forEach(e => { S.eten[e].op = true; S.gegeten[S.eten[e].t]++; });
      if (S.weg.every(Boolean)) S.klaar = true;
    } else {
      S.fouten++;
      if (S.fouten >= S.levens) S.dood = true;
    }
    return p;
  }
  /** Een slang die er nu veilig uit kan (voor de hint), of -1. */
  function hint(S) {
    for (let i = 0; i < S.L.slangen.length; i++) if (!S.weg[i] && proef(S, i).ok) return i;
    return -1;
  }
  /** Kan het nog? (er is altijd minstens één vrije slang zolang het level oplosbaar is en je de goede volgorde aanhoudt) */
  function vastgelopen(S) {
    return !S.klaar && hint(S) < 0;
  }
  function sterren(S) {
    if (!S.klaar) return 0;
    let st = 3 - S.fouten;
    if (S.hints > 0) st = Math.min(st, 2);
    return Math.max(1, st);
  }

  const api = { RICHTING, ETEN, THEMAS, VORMEN, instelling, maak, start, proef, kruip, hint, vastgelopen, sterren, uitweg, richting, lust, oplosbaarMet, hash, rng };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SLANGEN = api;
})(typeof window !== 'undefined' ? window : globalThis);
