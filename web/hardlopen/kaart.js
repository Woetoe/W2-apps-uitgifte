/* W2 Apps — Hardlopen: de kaart met je route. Platte kaart met tegels van OpenStreetMap (via OpenFreeMap, zoals Wereldprik:
   uitpakken en schilderen doet ../wereldprik/pagina-osm.js). Zonder internet zie je de route zonder ondergrond.
   W2RunKaart(canvas, { stukken, km, slepen }) → { stop } */
/* global WPOsm */
(function (root) {
  'use strict';
  const BRON = 'https://tiles.openfreemap.org/planet', DIEPST = 14, BEWAAR = 20, FONT = 'Figtree, system-ui, sans-serif';
  const kast = new Map(), bezig = new Set(), mis = new Map(), kijkers = new Set();
  let adres = null;
  const stil = e => { if (root.W2 && root.W2.stil) root.W2.stil(e, 'kaart van je route'); };
  const opnieuw = () => kijkers.forEach(f => f());

  /** Het adres van de tegels verandert elke week: eerst opvragen. Mislukt het, dan mag het later nog eens. */
  function zoekAdres() {
    if (!adres) {
      adres = fetch(BRON).then(r => { if (!r.ok) throw new Error('kaart ' + r.status); return r.json(); })
        .then(j => { const a = j && j.tiles && j.tiles[0]; if (!/^https:\/\/tiles\.openfreemap\.org\//.test(a || '')) throw new Error('kaart zonder adres'); return a; });
      adres.catch(() => { adres = null; });
    }
    return adres;
  }
  function haal(z, x, y) {
    const k = z + '/' + x + '/' + y;
    if (kast.has(k)) { const t = kast.get(k); kast.delete(k); kast.set(k, t); return t; }
    if (bezig.has(k) || Date.now() - (mis.get(k) || -1e9) < 15000) return null;
    bezig.add(k);
    zoekAdres().then(a => fetch(a.replace('{z}', z).replace('{x}', x).replace('{y}', y))).then(r => { if (!r.ok || r.status === 204) throw new Error('tegel ' + r.status); return r.arrayBuffer(); })
      .then(b => {
        const t = WPOsm.pakUit(b);
        kast.set(k, { doek: WPOsm.schilder(t, z), namen: WPOsm.namenVan(t, { z, x, y }) });
        if (kast.size > BEWAAR) kast.delete(kast.keys().next().value);
        opnieuw();
      })
      .catch(e => { mis.set(k, Date.now()); stil(e); }).finally(() => bezig.delete(k));
    return null;
  }

  root.W2RunKaart = function (canvas, o) {
    const ctx = canvas.getContext('2d'), X = lon => WPOsm.xVan(lon, 0), Y = lat => WPOsm.yVan(lat, 0);   // de hele wereld = 0…1
    const punten = o.stukken.flatMap(s => [s.a, s.b]).map(p => [X(p[2]), Y(p[1])]);
    const xs = punten.map(p => p[0]), ys = punten.map(p => p[1]), kader = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const st = { x: (kader[0] + kader[1]) / 2, y: (kader[2] + kader[3]) / 2, s: 0 };   // s = hoeveel schermpunten de hele wereld breed is
    let w = 0, h = 0, wacht = 0, gestopt = false, passend = 0;

    function maat() {
      const r = Math.min(3, root.devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
      canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); ctx.setTransform(r, 0, 0, r, 0, 0);
      const nieuw = Math.min((w - 60) / Math.max(1e-9, kader[1] - kader[0]), (h - 60) / Math.max(1e-9, kader[3] - kader[2]), 256 * 2 ** 17);
      if (!st.s || st.s === passend) st.s = nieuw;
      passend = nieuw; plan();
    }
    const plan = () => { if (!wacht && !gestopt) wacht = requestAnimationFrame(() => { wacht = 0; if (!gestopt) teken(); }); };
    const naar = (x, y) => [w / 2 + (x - st.x) * st.s, h / 2 + (y - st.y) * st.s];

    function ondergrond() {
      const z = Math.max(5, Math.min(DIEPST, Math.round(Math.log2(st.s / 512)))), n = 2 ** z, maatT = st.s / n, namen = [];
      const x0 = Math.floor((st.x - w / 2 / st.s) * n), x1 = Math.floor((st.x + w / 2 / st.s) * n), y0 = Math.floor((st.y - h / 2 / st.s) * n), y1 = Math.floor((st.y + h / 2 / st.s) * n);
      for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(n - 1, x1); x++) {
        const t = haal(z, x, y); if (!t) continue;
        const [a, b] = naar(x / n, y / n); ctx.drawImage(t.doek, a, b, maatT + .6, maatT + .6); namen.push(...t.namen);
      }
      ctx.fillStyle = 'rgba(18,22,14,.18)'; ctx.fillRect(0, 0, w, h);   // iets donkerder, dan springt de route eruit
      return namen;
    }
    function namenTeken(l) {
      const bezet = [], gezien = new Set();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      for (const n of l.sort((a, b) => a.r - b.r || (a.n < b.n ? -1 : 1))) {
        if (gezien.has(n.n) || (n.s === 'straat' && !o.slepen)) continue;
        const [x, y] = naar(X(n.lon), Y(n.lat)), px = n.s === 'straat' ? 11 : n.r < 3 ? 14 : 12;
        ctx.font = `700 ${px}px ${FONT}`; const b = ctx.measureText(n.n).width / 2 + 5, hk = n.h || 0, bx = Math.abs(Math.cos(hk)) * b + 5, by = Math.abs(Math.sin(hk)) * b + px;
        if (x - bx < 0 || x + bx > w || y - by < 0 || y + by > h || bezet.some(q => Math.abs(q[0] - x) < q[2] + bx && Math.abs(q[1] - y) < q[3] + by)) continue;
        bezet.push([x, y, bx, by]); gezien.add(n.n);
        ctx.save(); ctx.translate(x, y); ctx.rotate(hk); ctx.strokeStyle = 'rgba(16,22,14,.8)'; ctx.lineWidth = 3; ctx.strokeText(n.n, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(n.n, 0, 0); ctx.restore();
      }
    }
    function bol(x, y, r, vul, tekst, inkt) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = vul; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      if (tekst) { ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = inkt; ctx.fillText(tekst, x, y + .5); }
    }
    function teken() {
      ctx.fillStyle = '#76835a'; ctx.fillRect(0, 0, w, h);
      const namen = ondergrond(), lijn = o.stukken.map(s => [naar(X(s.a[2]), Y(s.a[1])), naar(X(s.b[2]), Y(s.b[1])), s.kleur]);
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); lijn.forEach(([a, b], i) => { if (!i) ctx.moveTo(...a); ctx.lineTo(...b); }); ctx.stroke();
      ctx.lineWidth = 5; for (const [a, b, k] of lijn) { ctx.strokeStyle = k; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
      namenTeken(namen);
      let vorig = null; for (const k of o.km) { const [x, y] = naar(X(k.plek[2]), Y(k.plek[1])); if (vorig && Math.hypot(x - vorig[0], y - vorig[1]) < 20) continue; vorig = [x, y]; bol(x, y, 9, '#1d2118', String(k.km), '#fff'); }
      if (lijn.length) { const eind = lijn[lijn.length - 1][1]; bol(eind[0], eind[1], 8, '#d92f2f'); bol(lijn[0][0][0], lijn[0][0][1], 8, '#2fa84f'); }
    }

    // slepen en zoomen (alleen op de grote kaart; de kleine laat je de pagina gewoon scrollen)
    const vingers = new Map();
    const midden = () => { const l = [...vingers.values()]; return l.length > 1 ? { x: (l[0].x + l[1].x) / 2, y: (l[0].y + l[1].y) / 2, d: Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) } : { x: l[0].x, y: l[0].y, d: 0 }; };
    function zoom(f, px, py) { const s = Math.max(passend / 4, Math.min(512 * 2 ** 18, st.s * f)), g = 1 / st.s - 1 / s; st.x += (px - w / 2) * g; st.y += (py - h / 2) * g; st.s = s; plan(); }
    const plek = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    if (o.slepen) {
      canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); vingers.set(e.pointerId, plek(e)); });
      canvas.addEventListener('pointermove', e => {
        if (!vingers.has(e.pointerId)) return;
        const a = midden(); vingers.set(e.pointerId, plek(e)); const b = midden();
        st.x -= (b.x - a.x) / st.s; st.y -= (b.y - a.y) / st.s;
        if (a.d > 10 && b.d > 10) zoom(b.d / a.d, b.x, b.y); else plan();
      });
      for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => vingers.delete(e.pointerId));
      canvas.addEventListener('wheel', e => { e.preventDefault(); const p = plek(e); zoom(Math.exp(-e.deltaY / 400), p.x, p.y); }, { passive: false });
    }
    const kijk = new ResizeObserver(maat); kijk.observe(canvas); kijkers.add(plan); maat();
    return { stop() { gestopt = true; kijk.disconnect(); kijkers.delete(plan); cancelAnimationFrame(wacht); }, stand: st, get tegels() { return kast.size; } };
  };
})(window);
