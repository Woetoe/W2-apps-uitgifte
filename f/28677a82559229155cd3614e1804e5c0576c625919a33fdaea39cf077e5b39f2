/* W2 Apps — Planten: de plattegrond. Kamers slepen en groter maken, planten op hun plek slepen.
   Sleep je een plant, dan rekent Planten.raamBij uit bij welk raam hij staat en hoe ver ervandaan.

   W2PlantKaart.html(o) en W2PlantKaart.koppel(el, o)
   o = { data(), v (verdieping), bewerk, dorst: Set van plant-ids, foto(p) → html, openPlant(id), openKamer(id), klaar() } */
(function (root) {
  'use strict';
  const P = root.Planten, { COLS, RIJEN } = P;
  const klem = (n, a, b) => Math.max(a, Math.min(b, n));
  const pct = (n, van) => (n / van * 100).toFixed(2) + '%';

  function kamerHtml(k, o) {
    const { esc } = root.UI, noord = o.data().huis.noord;
    return `<div class="kamer${k.buiten ? ' buiten' : ''}" data-kamer="${esc(k.id)}" style="left:${pct(k.x, COLS)};top:${pct(k.y, RIJEN)};width:${pct(k.w, COLS)};height:${pct(k.h, RIJEN)}">
      ${k.buiten ? '' : (k.ramen || []).map(r => `<i class="raam k${P.kantVan(r, noord)}"></i>`).join('')}<span class="kn">${esc(k.emoji || '')} ${esc(k.naam)}</span>${o.bewerk ? '<i class="greep"></i>' : ''}</div>`;
  }
  function plantHtml(p, k, o) {
    const { esc } = root.UI;
    return `<button type="button" class="pl${o.dorst.has(p.id) ? ' dorst' : ''}" data-pl="${esc(p.id)}" aria-label="${esc(p.naam)}" style="left:${pct(k.x + (p.rx == null ? 0.5 : p.rx) * k.w, COLS)};top:${pct(k.y + (p.ry == null ? 0.5 : p.ry) * k.h, RIJEN)}">${o.foto(p)}</button>`;
  }
  function html(o) {
    const d = o.data(), hier = d.kamers.filter(k => (k.v || 0) === o.v);
    const planten = d.planten.map(p => [p, hier.find(k => k.id === p.kamer)]).filter(x => x[1]);
    return `<div class="kaart${o.bewerk ? ' bewerk' : ''}" id="kaart">${hier.map(k => kamerHtml(k, o)).join('')}${planten.map(([p, k]) => plantHtml(p, k, o)).join('')}</div>`;
  }

  /** Slepen: begin bij een kamer (verplaatsen), het hoekje (groter) of een plant. Een korte tik opent. */
  function koppel(el, o) {
    let s = null;
    const vak = e => { const r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * COLS, y: (e.clientY - r.top) / r.height * RIJEN }; };
    const plaats = () => {
      const { ding, node, soort } = s;
      if (soort === 'plant') { node.style.left = pct(s.px, COLS); node.style.top = pct(s.py, RIJEN); return; }
      node.style.left = pct(ding.x, COLS); node.style.top = pct(ding.y, RIJEN); node.style.width = pct(ding.w, COLS); node.style.height = pct(ding.h, RIJEN);
    };
    el.addEventListener('pointerdown', e => {
      const pl = e.target.closest('[data-pl]'), km = e.target.closest('[data-kamer]'), d = o.data();
      const node = pl || km;
      if (!node) return;
      const ding = pl ? d.planten.find(p => p.id === pl.dataset.pl) : d.kamers.find(k => k.id === km.dataset.kamer);
      if (!ding) return;
      const soort = pl ? 'plant' : !o.bewerk ? 'tik' : e.target.closest('.greep') ? 'maat' : 'kamer';
      s = { soort, ding, node, van: vak(e), cx: e.clientX, cy: e.clientY, begin: Object.assign({}, ding), ver: false };
      if (soort !== 'tik') { try { el.setPointerCapture(e.pointerId); } catch (x) { /* aanwijzer al weg: niet erg */ } }
    });
    el.addEventListener('pointermove', e => {
      if (!s) return;
      if (!s.ver && Math.hypot(e.clientX - s.cx, e.clientY - s.cy) < 7) return;
      s.ver = true;
      if (s.soort === 'tik') return;
      const nu = vak(e), dx = nu.x - s.van.x, dy = nu.y - s.van.y, b = s.begin, k = s.ding;
      if (s.soort === 'plant') { s.px = klem(nu.x, 0, COLS); s.py = klem(nu.y, 0, RIJEN); }
      if (s.soort === 'kamer') { k.x = klem(Math.round(b.x + dx), 0, COLS - k.w); k.y = klem(Math.round(b.y + dy), 0, RIJEN - k.h); }
      if (s.soort === 'maat') { k.w = klem(Math.round(b.w + dx), 2, COLS - k.x); k.h = klem(Math.round(b.h + dy), 2, RIJEN - k.y); }
      plaats();
    });
    const los = e => {
      const t = s; s = null;
      if (!t) return;
      if (e.type === 'pointercancel') { if (t.soort === 'kamer' || t.soort === 'maat') Object.assign(t.ding, t.begin); if (t.soort !== 'tik') o.klaar(); return; }
      if (!t.ver) return t.soort === 'plant' ? o.openPlant(t.ding.id) : o.openKamer(t.ding.id);
      if (t.soort === 'tik') return;
      if (t.soort === 'plant') zetPlant(t, o); else t.ding.t = Date.now();
      o.klaar(t.soort === 'plant' ? t.ding : null);
    };
    el.addEventListener('pointerup', los);
    el.addEventListener('pointercancel', los);
    // Toetsenbord en schermlezer: Enter op een plant (geen aanwijzer) opent hem ook.
    el.addEventListener('click', e => { const pl = e.target.closest('[data-pl]'); if (pl && e.detail === 0) o.openPlant(pl.dataset.pl); });
  }
  /** Losgelaten: in welke kamer, bij welk raam en hoe ver ervandaan? Buiten een kamer losgelaten = terug. */
  function zetPlant(t, o) {
    const d = o.data(), p = t.ding;
    const k = d.kamers.filter(x => (x.v || 0) === o.v).reverse().find(x => t.px >= x.x && t.px <= x.x + x.w && t.py >= x.y && t.py <= x.y + x.h);
    if (!k) return;
    p.kamer = k.id;
    p.rx = Math.round((t.px - k.x) / k.w * 1000) / 1000; p.ry = Math.round((t.py - k.y) / k.h * 1000) / 1000;
    if (!k.buiten && (k.ramen || []).length) { Object.assign(p, P.raamBij(k, p.rx, p.ry, d.huis.noord)); delete p.licht; }
    p.t = Date.now();
  }
  root.W2PlantKaart = { html, koppel };
})(window);
