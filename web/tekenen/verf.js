/* W2 Apps — Teken & Raad: het tekenvel. Strepen, vormen, stift, spuitbus en opvullen, en het vel opnieuw opbouwen.

   Alles op het vel is een "streek" met een id: { c: kleur, w: dikte, p: [x,y,…] } op een vel van 1000 × 1000.
   Extra's, die een oudere versie van de app gewoon als streep of stip tekent (zo kan die blijven meekijken):
     a: 0..1   doorschijnend (stift)          s: 1       spuitbus
     v: 1      dichte vorm (vulling erbij)    k: 'vul'   opvullen vanaf punt p (oudere versie: een stip)
   Bewerkingen tussen telefoons: { i: id, …streek } (punten erbij), { k: 'wis' } en { k: 'terug' }.
   Het vel is op elke telefoon precies 1000 × 1000 beeldpunten, zodat opvullen overal hetzelfde doet. */
(function (root) {
  'use strict';
  const MAAT = 1000, PAPIER = '#fffdf7', PUNTEN = 1500, BEELD_ELKE = 8, BEELDEN = 3;

  const klem = (v, min, max) => Math.max(min, Math.min(max, v));
  const kleurOk = c => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#1d1d1f');
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

  /** Vast toeval uit een tekst en een getal: de spuitbus geeft zo op elke telefoon dezelfde spikkels. */
  function toeval(tekst, n) {
    let a = 2166136261 ^ n;
    for (const t of String(tekst)) a = Math.imul(a ^ t.charCodeAt(0), 16777619);
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------------ opvullen
  /** Welke beeldpunten vanaf (x, y) aan elkaar vast zitten met (bijna) dezelfde kleur. Geeft 1 per gevonden punt. */
  function vlak(data, b, h, x, y, speling) {
    const uit = new Uint8Array(b * h), s = (y * b + x) * 4, r = data[s], g = data[s + 1], bl = data[s + 2];
    const past = i => {
      const d = i * 4;
      return !uit[i] && Math.abs(data[d] - r) <= speling && Math.abs(data[d + 1] - g) <= speling && Math.abs(data[d + 2] - bl) <= speling;
    };
    const stapel = [y * b + x];
    while (stapel.length) {
      const i = stapel.pop();
      if (!past(i)) continue;
      const rij = Math.floor(i / b) * b;
      let l = i, re = i;
      while (l > rij && past(l - 1)) l--;
      while (re < rij + b - 1 && past(re + 1)) re++;
      for (let j = l; j <= re; j++) uit[j] = 1;
      for (const buur of [-b, b]) {
        if (rij + buur < 0 || rij + buur >= b * h) continue;
        for (let j = l, open = false; j <= re; j++) {
          const p = past(j + buur);
          if (p && !open) stapel.push(j + buur);
          open = p;
        }
      }
    }
    return uit;
  }
  /** Het vlak één punt groter maken, zodat er geen lichte rand langs de lijnen blijft staan. */
  function groter(m, b, h) {
    const uit = m.slice();
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      const x = i % b;
      if (x > 0) uit[i - 1] = 1;
      if (x < b - 1) uit[i + 1] = 1;
      if (i >= b) uit[i - b] = 1;
      if (i < b * (h - 1)) uit[i + b] = 1;
    }
    return uit;
  }
  /** Vul in data (RGBA) het vlak rond (x, y) met kleur c. */
  function vul(data, b, h, { x, y, c }) {
    const m = groter(vlak(data, b, h, klem(x, 0, b - 1), klem(y, 0, h - 1), 40), b, h), [r, g, bl] = rgb(c);
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      const d = i * 4;
      data[d] = r; data[d + 1] = g; data[d + 2] = bl; data[d + 3] = 255;
    }
  }

  // ------------------------------------------------------------------ vormen
  /** De punten van een vorm tussen twee hoeken: 'lijn', 'vierkant' (rechthoek) of 'rond' (ovaal). */
  function vorm(soort, [x0, y0], [x1, y1]) {
    if (soort === 'lijn') return [x0, y0, x1, y1];
    if (soort === 'vierkant') return [x0, y0, x1, y0, x1, y1, x0, y1, x0, y0];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2, p = [];
    for (let i = 0; i <= 60; i++) {
      const h = i / 60 * Math.PI * 2;
      p.push(klem(Math.round(mx + rx * Math.cos(h)), 0, MAAT), klem(Math.round(my + ry * Math.sin(h)), 0, MAAT));
    }
    return p;
  }

  // ------------------------------------------------------------------ versturen
  /** Eén streek als bewerkingen, lange strepen in stukken. */
  function streekOps(i, st) {
    const uit = [];
    for (let j = 0; j < st.p.length; j += PUNTEN) uit.push(Object.assign({ i }, st, { p: st.p.slice(j, j + PUNTEN) }));
    return uit;
  }
  /** Bewerkingen verdelen in berichten die ruim onder de grens van 32 kB blijven. */
  function berichten(ops, max) {
    const uit = []; let stuk = [], maat = 0;
    for (const o of ops) {
      const n = JSON.stringify(o).length;
      if (stuk.length && maat + n > (max || 20000)) { uit.push(stuk); stuk = []; maat = 0; }
      stuk.push(o); maat += n;
    }
    if (stuk.length) uit.push(stuk);
    return uit;
  }

  // ------------------------------------------------------------------ één streek op het doek
  function stip(x, [px, py], r) { x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
  function spuit(x, id, st, van) {
    const p = st.p, r = st.w / 2 + 4;
    x.fillStyle = st.c;
    for (let j = van; j < p.length; j += 2) {
      const rnd = toeval(id, j), vx = j ? p[j - 2] : p[j], vy = j ? p[j - 1] : p[j + 1];
      const n = Math.min(400, j ? Math.ceil(Math.hypot(p[j] - vx, p[j + 1] - vy) * 0.9) : 25);
      for (let q = 0; q < n; q++) {
        const h = rnd() * Math.PI * 2, d = r * Math.sqrt(rnd()) * (0.4 + 0.6 * rnd()), t = rnd();
        const m = 1.5 + rnd() * 2;
        x.fillRect(vx + (p[j] - vx) * t + Math.cos(h) * d, vy + (p[j + 1] - vy) * t + Math.sin(h) * d, m, m);
      }
    }
  }
  function vulStreek(x, st) {
    const beeld = x.getImageData(0, 0, MAAT, MAAT);
    vul(beeld.data, MAAT, MAAT, { x: st.p[0], y: st.p[1], c: st.c });
    x.putImageData(beeld, 0, 0);
  }
  function streep(x, st, van) {
    const p = st.p;
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = st.c; x.fillStyle = st.c; x.lineWidth = st.w;
    if ((st.a || st.v) && p.length > 2) { inEens(x, st); return; }
    x.globalAlpha = st.a || 1;
    if (!van) stip(x, p, st.w / 2);
    x.globalAlpha = 1;
    // elk stukje apart: zo komt er op elke telefoon precies hetzelfde uit, hoe de punten ook binnenkwamen
    for (let i = Math.max(2, van); i < p.length; i += 2) {
      x.beginPath(); x.moveTo(p[i - 2], p[i - 1]); x.lineTo(p[i], p[i + 1]); x.stroke();
    }
  }
  /** De stift (geen donkere plekken waar hij zichzelf raakt) en dichte vormen: de hele streek in één keer. */
  function inEens(x, st) {
    const p = st.p;
    x.globalAlpha = st.a || 1;
    x.beginPath(); x.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
    if (st.v) { x.closePath(); x.fill(); }
    x.stroke();
    x.globalAlpha = 1;
  }
  /** Teken de streek vanaf punt van (0 = helemaal). */
  function teken(x, id, st, van) {
    if (!st.p.length) return;
    if (st.k === 'vul') { if (!van) vulStreek(x, st); } else if (st.s) spuit(x, id, st, van);
    else streep(x, st, van);
  }

  // ------------------------------------------------------------------ het vel
  /** Een vel op een canvas. nieuwDoek() maakt een leeg canvas (voor tussenbeelden). */
  function maakVel(cv, nieuwDoek) {
    cv.width = MAAT; cv.height = MAAT;
    const x = cv.getContext('2d', { willReadFrequently: true });
    let streken = new Map(), beelden = [], onder = null;
    const kopie = () => { const d = nieuwDoek(); d.width = MAAT; d.height = MAAT; d.getContext('2d').drawImage(cv, 0, 0); return d; };
    const leeg = () => { x.globalAlpha = 1; x.fillStyle = PAPIER; x.fillRect(0, 0, MAAT, MAAT); };
    /** Opnieuw opbouwen, vanaf het laatste tussenbeeld dat nog klopt. */
    function opnieuw() {
      beelden = beelden.filter(b => b.n <= streken.size);
      const b = beelden[beelden.length - 1];
      leeg();
      if (b) x.drawImage(b.doek, 0, 0);
      [...streken].slice(b ? b.n : 0).forEach(([id, st]) => teken(x, id, st, 0));
    }
    function begin(o) {
      const n = streken.size;
      if (n && n % BEELD_ELKE === 0) beelden = beelden.filter(b => b.n < n).concat({ n, doek: kopie() }).slice(-BEELDEN);
      const st = { c: kleurOk(o.c), w: klem(+o.w || 8, 1, 200), p: [] };
      if (o.a) st.a = klem(+o.a || 1, 0.1, 1);
      if (o.s) st.s = 1;
      if (o.v) st.v = 1;
      if (o.k === 'vul') st.k = 'vul';
      streken.set(o.i, st);
      onder = st.a ? kopie() : null;   // een doorschijnende streep wordt steeds in zijn geheel getekend, op het beeld van ervoor
      return st;
    }
    function erbij(o) {
      const st = streken.get(o.i) || begin(o), van = st.p.length;
      for (const v of o.p || []) st.p.push(klem(v | 0, 0, MAAT));
      if (st.a && onder) { x.drawImage(onder, 0, 0); teken(x, o.i, st, 0); } else teken(x, o.i, st, van);
    }
    function doe(o) {
      if (o.k === 'wis') { streken = new Map(); beelden = []; leeg(); return; }
      if (o.k === 'terug') { streken.delete([...streken.keys()].pop()); opnieuw(); return; }
      if (o.i) erbij(o);
    }
    let voor = null;
    leeg();
    return {
      ops(lijst) { for (const o of lijst || []) doe(o); },
      nieuw() { voor = null; doe({ k: 'wis' }); },
      aantal: () => streken.size,
      /** Alles wat op het vel staat, als bewerkingen (voor wie later binnenkomt, of om te bewaren). */
      alles: () => [...streken].flatMap(([id, st]) => streekOps(id, st)),
      laatste() { const e = [...streken].pop(); return e ? streekOps(e[0], e[1]) : null; },
      /** Een vorm laten zien terwijl je hem nog sleept; null = weer weghalen. */
      proef(st) {
        if (!voor && st) voor = kopie();
        if (voor) x.drawImage(voor, 0, 0);
        if (st) teken(x, '', st, 0); else voor = null;
      },
      kleurOp(px, py) {
        const d = x.getImageData(klem(px, 0, MAAT - 1), klem(py, 0, MAAT - 1), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
      },
    };
  }

  const api = { MAAT, PAPIER, vlak, vul, vorm, toeval, streekOps, berichten, maakVel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TRVerf = api;
})(typeof window !== 'undefined' ? window : globalThis);
