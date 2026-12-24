/* Aandelen: tekeningen als SVG-tekst (koerslijn, mini-lijntje, ring). Geen pagina nodig; werkt ook in node. */
(function (root) {
  'use strict';
  const OP = '#4fd18b', NEER = '#ff6b5b';
  const f1 = x => (Math.round(x * 10) / 10).toString();

  /** Waarden → x/y binnen w×h (met marge m boven/onder). Punten staan op gelijke afstand (geen gaten 's nachts). */
  function schaal(waarden, w, h, m, extra) {
    const alle = waarden.concat(extra != null ? [extra] : []);
    let lo = Math.min(...alle), hi = Math.max(...alle);
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const n = waarden.length;
    return { lo, hi, x: i => (n < 2 ? w / 2 : i / (n - 1) * w), y: v => m + (1 - (v - lo) / (hi - lo)) * (h - 2 * m) };
  }
  const pad = (w, s) => w.map((v, i) => (i ? 'L' : 'M') + f1(s.x(i)) + ' ' + f1(s.y(v))).join('');

  /** Klein lijntje (volglijst, markt). Groen als het laatste punt boven het begin (of de slotkoers van gisteren) ligt. */
  function spark(waarden, o) {
    o = o || {};
    const w = o.w || 84, h = o.h || 30, v = (waarden || []).filter(x => typeof x === 'number' && isFinite(x));
    if (v.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"></svg>`;
    const s = schaal(v, w, h, 3, o.vorige), kl = v[v.length - 1] >= (o.vorige || v[0]) ? OP : NEER;
    const basis = o.vorige ? `<path d="M0 ${f1(s.y(o.vorige))}H${w}" stroke="${kl}" stroke-opacity=".35" stroke-dasharray="2 3" fill="none"/>` : '';
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${basis}<path d="${pad(v, s)}" fill="none" stroke="${kl}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }

  /** Grote koerslijn: punten [[ms, koers]…], o = { w, h, vorige, tijd (ms → tekst), getal (koers → tekst), id }.
      Geeft { svg, n, lo, hi } voor het aanwijzen met je vinger. */
  function lijn(punten, o) {
    o = o || {};
    const w = o.w || 360, h = o.h || 200, onder = 22, rechts = 0, gh = h - onder, gw = w - rechts;
    const v = punten.map(p => p[1]);
    if (v.length < 2) return { svg: '', n: v.length };
    const s = schaal(v, gw, gh, 12, o.vorige), op = v[v.length - 1] >= (o.vorige || v[0]), kl = op ? OP : NEER, id = o.id || 'g';
    const lijnPad = pad(v, s), vlak = lijnPad + `L${f1(s.x(v.length - 1))} ${gh}L0 ${gh}Z`;
    const getal = o.getal || (x => x.toFixed(2)), tijd = o.tijd || (t => new Date(t).toISOString().slice(0, 10));
    const iMax = v.indexOf(Math.max(...v)), iMin = v.indexOf(Math.min(...v));
    const label = (i, boven) => {
      const x = Math.min(Math.max(s.x(i), 26), gw - 26), y = s.y(v[i]) + (boven ? -6 : 14);
      return `<text x="${f1(x)}" y="${f1(Math.min(Math.max(y, 10), gh - 2))}" text-anchor="middle" class="gl">${getal(v[i])}</text>`;
    };
    const ticks = [0, Math.floor((v.length - 1) / 2), v.length - 1].map((i, k) =>
      `<text x="${f1(k === 0 ? 0 : k === 2 ? gw : s.x(i))}" y="${h - 5}" text-anchor="${k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}" class="gt">${tijd(punten[i][0])}</text>`).join('');
    const basis = o.vorige ? `<path d="M0 ${f1(s.y(o.vorige))}H${gw}" stroke="#a3a6b9" stroke-opacity=".55" stroke-dasharray="3 4" fill="none"/>` : '';
    const svg = `<svg class="lijn" viewBox="0 0 ${w} ${h}" role="img" aria-label="Koersgrafiek">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${kl}" stop-opacity=".32"/><stop offset="1" stop-color="${kl}" stop-opacity="0"/></linearGradient></defs>
<path d="M0 ${gh}H${gw}" stroke="#30344a" fill="none"/>${basis}
<path d="${vlak}" fill="url(#${id})"/><path d="${lijnPad}" fill="none" stroke="${kl}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
${label(iMax, true)}${iMin !== iMax ? label(iMin, false) : ''}${ticks}
<g class="wijs" style="display:none"><path d="M0 0V${gh}" stroke="#f2efe8" stroke-opacity=".5"/><circle r="4.5" fill="${kl}" stroke="#14161f" stroke-width="2"/></g>
</svg>`;
    return { svg, n: v.length, x: s.x, y: s.y, w, gh };
  }

  /** Ring met stukken [{deel, kleur}], midden leeg voor tekst. */
  function ring(stukken, o) {
    o = o || {};
    const r = 42, c = 2 * Math.PI * r, d = o.dik || 16;
    let al = 0;
    const bogen = stukken.filter(s => s.deel > 0).map(s => {
      const len = Math.max(0, s.deel * c - (stukken.length > 1 ? 1.5 : 0));
      const boog = `<circle r="${r}" cx="50" cy="50" fill="none" stroke="${s.kleur}" stroke-width="${d}" stroke-dasharray="${f1(len)} ${f1(c)}" stroke-dashoffset="${f1(-al)}" transform="rotate(-90 50 50)"/>`;
      al += s.deel * c;
      return boog;
    }).join('');
    return `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle r="${r}" cx="50" cy="50" fill="none" stroke="#252939" stroke-width="${d}"/>${bogen}</svg>`;
  }

  /** Neem hooguit n waarden (gelijk verdeeld, het laatste punt altijd mee) voor een klein lijntje. */
  function dun(waarden, n) {
    if (!waarden || waarden.length <= n) return (waarden || []).slice();
    const uit = [];
    for (let i = 0; i < n - 1; i++) uit.push(waarden[Math.round(i * (waarden.length - 1) / (n - 1))]);
    uit.push(waarden[waarden.length - 1]);
    return uit;
  }

  const api = { spark, lijn, ring, dun, OP, NEER };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AandelenGrafiek = api;
})(typeof window !== 'undefined' ? window : globalThis);
