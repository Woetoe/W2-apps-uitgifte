/* W2 Apps — Hardlopen: de route van een run (rekenwerk en bewaren; tekenen doet kaart.js).

   Van het horloge komt een lijst [tijd in ms, breedte, lengte]. We bewaren hem klein: punten op een recht stuk vallen weg en
   de rest wordt een korte tekst. Routes staan apart van het logboek, onder 'geheim-routes': die naam zorgt dat ze nooit naar
   de tv gaan als je daar inlogt (zie account.js). Ze gaan wel mee in je eigen back-up. */
(function (root) {
  'use strict';
  const S = typeof module === 'object' && module.exports ? require('./stats.js') : root.W2RunStats;
  const SLEUTEL = 'geheim-routes', MAX = 500, RAD = Math.PI / 180;

  /** Meters tussen twee plekken [t, breedte, lengte]. */
  function afstand(a, b) {
    const f = Math.sin((b[1] - a[1]) * RAD / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin((b[2] - a[2]) * RAD / 2) ** 2;
    return 12742000 * Math.asin(Math.min(1, Math.sqrt(f)));
  }
  const lengte = p => p.reduce((s, x, i) => (i ? s + afstand(p[i - 1], x) : 0), 0);
  const goed = p => Array.isArray(p) && p.length > 2 && p.every(Number.isFinite) && Math.abs(p[1]) <= 85 && Math.abs(p[2]) <= 180;

  /** Punten weglaten die hooguit `eps` meter van de lijn liggen (Douglas-Peucker). */
  function dunner(p, eps) {
    const houd = new Uint8Array(p.length), kx = Math.cos(p[0][1] * RAD) * 111320, ky = 110574, stapel = [[0, p.length - 1]];
    houd[0] = houd[p.length - 1] = 1;
    while (stapel.length) {
      const [a, b] = stapel.pop(), dx = (p[b][2] - p[a][2]) * kx, dy = (p[b][1] - p[a][1]) * ky, l2 = dx * dx + dy * dy;
      let ver = eps, k = -1;
      for (let i = a + 1; i < b; i++) {
        const x = (p[i][2] - p[a][2]) * kx, y = (p[i][1] - p[a][1]) * ky, t = l2 ? Math.max(0, Math.min(1, (x * dx + y * dy) / l2)) : 0, d = Math.hypot(x - t * dx, y - t * dy);
        if (d > ver) { ver = d; k = i; }
      }
      if (k > 0) { houd[k] = 1; stapel.push([a, k], [k, b]); }
    }
    return p.filter((_, i) => houd[i]);
  }

  /** Getallen als korte tekst (zoals bij Google-kaartroutes): [sec, breedte, lengte] telkens als verschil. */
  function naarTekst(p) {
    let uit = ''; const vorig = [0, 0, 0];
    for (const x of p) [Math.round(x[0]), Math.round(x[1] * 1e5), Math.round(x[2] * 1e5)].forEach((n, i) => {
      let d = n - vorig[i]; vorig[i] = n; d = d < 0 ? -d * 2 - 1 : d * 2;
      while (d >= 32) { uit += String.fromCharCode(63 + 32 + d % 32); d = Math.floor(d / 32); }
      uit += String.fromCharCode(63 + d);
    });
    return uit;
  }
  function vanTekst(s) {
    const uit = [], nu = [0, 0, 0]; let i = 0, k = 0;
    while (i < s.length) {
      let d = 0, m = 1, c;
      do { c = s.charCodeAt(i++) - 63; d += (c & 31) * m; m *= 32; } while (c >= 32 && i < s.length);
      nu[k] += d % 2 ? -(d + 1) / 2 : d / 2;
      if (++k === 3) { uit.push([nu[0], nu[1] / 1e5, nu[2] / 1e5]); k = 0; }
    }
    return uit;
  }

  /** Ruwe punten → { p: tekst, m: meters }, of null als er geen bruikbare route in zit. van = begin van de run (ms). */
  function inpakken(ruw, van) {
    const p = (ruw || []).filter(goed).sort((a, b) => a[0] - b[0]).map(x => [(x[0] - van) / 1000, x[1], x[2]]);
    if (p.length < 2) return null;
    const m = lengte(p); if (m < 20) return null;
    let eps = 3, d = dunner(p, eps); while (d.length > MAX) { eps *= 1.5; d = dunner(p, eps); }
    return { p: naarTekst(d), m: Math.round(m) };
  }

  // ---------------------------------------------------------------- bewaren
  const alles = () => root.W2D.get(SLEUTEL, null) || {};
  const heeft = id => !!alles()[id];
  /** Bewaren; false als er geen route in zat of als de opslag vol is. */
  function bewaar(id, ruw, van) {
    const r = inpakken(ruw, van); if (!r) return false;
    root.W2D.set(SLEUTEL, Object.assign(alles(), { [id]: r }));
    return heeft(id);
  }
  /** { punten: [[sec, breedte, lengte]], m } */
  const lees = id => { const r = alles()[id]; return r ? { punten: vanTekst(r.p), m: r.m } : null; };
  function weg(id) { const a = alles(); if (a[id]) { delete a[id]; root.W2D.set(SLEUTEL, a); } }

  // ---------------------------------------------------------------- kleuren en kilometers
  const KLEUR = [[47, 111, 220], [39, 176, 184], [240, 210, 60], [240, 138, 44], [217, 47, 47]];
  function mengKleur(f) { const x = Math.max(0, Math.min(1, f)) * 4, i = Math.min(3, Math.floor(x)), g = x - i; return `rgb(${KLEUR[i].map((a, k) => Math.round(a + (KLEUR[i + 1][k] - a) * g)).join(',')})`; }
  const tussen = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /** De route in gekleurde stukjes: blauw = langzaam / lage hartslag / weinig meter per slag, rood = het andere uiterste.
      Geeft { stukken: [{ a, b, kleur }], van, tot } met de teksten voor de uitersten. */
  function verf(r, route, soort) {
    const s = r.reeks && r.reeks.s, w = s ? S.langs(r, soort) : [], ok = w.filter(x => x != null).sort((a, b) => a - b), om = soort === 'tempo';
    // de uiterste 5% bepaalt de kleuren niet: één keer stoppen voor een stoplicht maakt anders de rest één kleur
    const lo = ok[Math.floor(ok.length * .05)], hi = ok[Math.floor((ok.length - 1) * .95)], kan = ok.length > 5 && hi > lo;
    const stukken = [], p = route.punten;
    for (let i = 1; i < p.length; i++) {
      const n = kan ? Math.max(1, Math.min(40, Math.ceil((p[i][0] - p[i - 1][0]) / s))) : 1;
      for (let k = 0; k < n; k++) {
        const a = tussen(p[i - 1], p[i], k / n), b = tussen(p[i - 1], p[i], (k + 1) / n), v = kan ? w[Math.floor((a[0] + b[0]) / 2 / s)] : null, f = v == null ? null : (v - lo) / (hi - lo);
        stukken.push({ a, b, kleur: f == null ? (kan ? '#9aa0a6' : '#d92f2f') : mengKleur(om ? 1 - f : f) });
      }
    }
    const toon = { tempo: v => S.mmss(v) + ' /km', hart: v => Math.round(v) + ' slagen', slag: v => v.toFixed(2).replace('.', ',') + ' m per slag' }[soort];
    return { stukken, van: kan ? toon(om ? hi : lo) : '', tot: kan ? toon(om ? lo : hi) : '' };
  }
  /** Waar elke hele kilometer ligt, geteld zoals je logboek telt (km = afstand in het logboek). */
  function kilometers(route, km) {
    const p = route.punten, tot = lengte(p), totaal = km || tot / 1000, uit = []; let af = 0, k = 1;
    for (let i = 1; i < p.length; i++) {
      const d = afstand(p[i - 1], p[i]);
      while (k <= totaal && d && af + d >= k / totaal * tot - 1e-6) { uit.push({ km: k, plek: tussen(p[i - 1], p[i], Math.min(1, (k / totaal * tot - af) / d)) }); k++; }
      af += d;
    }
    return uit;
  }

  const api = { afstand, lengte, dunner, naarTekst, vanTekst, inpakken, bewaar, heeft, lees, weg, verf, kilometers };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2RunRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
