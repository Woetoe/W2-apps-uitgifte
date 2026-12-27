/* W2 Apps — Fitness: gewicht van de weegschaal via het adres (idee van Robin).
   Een weegschaal-app als Fitdays schrijft het gewicht naar Apple Gezondheid; een webpagina kan Gezondheid niet lezen.
   Een Opdracht (Shortcuts) op de iPhone kan dat wel: die zoekt het laatste gewicht op en opent
     fitness/index.html#gewicht=82.4            (en eventueel &vet=18.2 en &datum=2026-12-27)
   Dit bestand leest dat adres (ook los te testen in node: tests/fitness-weegschaal.test.js). In de pagina window.FitWeeg. */
(function (root) {
  'use strict';

  const MIN = 20, MAX = 400;      // kg; daarbuiten is het geen lichaamsgewicht
  const LB = 0.45359237;

  /** De sleutels uit '#gewicht=82,4&vet=18.2' of '?gewicht=…' (beide mogen; hash wint). */
  function velden(hash, search) {
    const uit = {};
    [search, hash].forEach(s => {
      String(s || '').replace(/^[#?]/, '').split('&').forEach(p => {
        const i = p.indexOf('=');
        if (i < 1) return;
        const k = p.slice(0, i).toLowerCase();
        let v = p.slice(i + 1).replace(/\+/g, ' ');
        try { v = decodeURIComponent(v); } catch (e) { /* half gecodeerd: zoals het is */ }
        uit[k] = v.trim();
      });
    });
    return uit;
  }
  /** '82,4', '82.4 kg', '181,7 lb' → kg (1 decimaal), of null als het onzin is. */
  function leesKg(s) {
    const t = String(s == null ? '' : s).trim().toLowerCase();
    const m = /^(-?\d+(?:[.,]\d+)?)\s*(kg|kilo|kilogram|lb|lbs|pond)?\.?$/.exec(t);
    if (!m) return null;
    let n = parseFloat(m[1].replace(',', '.'));
    if (m[2] === 'lb' || m[2] === 'lbs' || m[2] === 'pond') n *= LB;
    if (!isFinite(n) || n < MIN || n > MAX) return null;
    return Math.round(n * 10) / 10;
  }
  /** Vetpercentage: '18,2', '18.2%' of als breuk '0.182' (zo geeft Gezondheid het soms) → 18.2, anders null. */
  function leesVet(s) {
    const t = String(s == null ? '' : s).trim();
    const m = /^(\d+(?:[.,]\d+)?)\s*%?$/.exec(t);
    if (!m) return null;
    let n = parseFloat(m[1].replace(',', '.'));
    if (n > 0 && n < 1) n *= 100;
    if (!isFinite(n) || n < 2 || n > 75) return null;
    return Math.round(n * 10) / 10;
  }
  /** Datum uit het adres → ms. '2026-12-27' (vandaag: nu, anders 's ochtends 8 uur), '27-12-2026', of een volledige
      ISO-tijd zoals Opdrachten hem geeft ('2026-12-27T07:12:00+01:00'). Niets of onzin (of in de toekomst): nu. */
  function leesDatum(s, nu) {
    const t = String(s == null ? '' : s).trim();
    if (!t) return nu;
    let d = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), ms = NaN;
    const e = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(t);
    if (e) d = [t, e[3], e[2], e[1]];
    if (d) {
      const dag = new Date(+d[1], +d[2] - 1, +d[3], 8, 0, 0, 0);
      if (dag.getMonth() !== +d[2] - 1) return nu;           // 31-02 bestaat niet
      ms = dagKey(dag.getTime()) === dagKey(nu) ? nu : dag.getTime();
    } else if (/^\d{4}-\d{2}-\d{2}T/.test(t)) ms = Date.parse(t);
    if (!isFinite(ms) || ms > nu + 3600e3 || ms < nu - 3 * 365 * 864e5) return nu;
    return ms;
  }
  function dagKey(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /** Wat er in het adres staat: null als er geen gewicht in zit, {fout} bij onzin, anders {kg, vet, datum}. */
  function uitAdres(hash, search, nu) {
    const v = velden(hash, search);
    if (!Object.prototype.hasOwnProperty.call(v, 'gewicht')) return null;
    const kg = leesKg(v.gewicht);
    if (kg == null) return { fout: v.gewicht };
    const r = { kg, datum: leesDatum(v.datum, nu) };
    const vet = leesVet(v.vet);
    if (vet != null) r.vet = vet;
    return r;
  }
  /** Vaste id per dag en gewicht: twee keer hetzelfde gewicht op een dag (ook vanaf twee apparaten) = één meting. */
  const meetId = m => 'weeg-' + dagKey(m.datum) + '-' + Math.round(m.kg * 10);
  /** De meting die er op die dag al staat met precies dit gewicht (ook een zelf ingevulde), anders null. */
  function dubbel(metingen, m) {
    const dag = dagKey(m.datum), k = Math.round(m.kg * 10);
    return (metingen || []).find(x => x && x.datum && dagKey(x.datum) === dag && Math.round(parseFloat(String(x.kg).replace(',', '.')) * 10) === k) || null;
  }
  /** Het adres zonder gewicht, vet en datum (de rest blijft staan), om herladen niet dubbel te laten tellen. */
  function schoonAdres(pad, search, hash) {
    const weg = new Set(['gewicht', 'vet', 'datum']);
    const houd = s => String(s || '').replace(/^[#?]/, '').split('&').filter(p => p && !weg.has(p.split('=')[0].toLowerCase())).join('&');
    const q = houd(search), h = houd(hash);
    return pad + (q ? '?' + q : '') + (h ? '#' + h : '');
  }

  const api = { uitAdres, leesKg, leesVet, leesDatum, meetId, dubbel, schoonAdres, MIN, MAX };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FitWeeg = api;
})(typeof window !== 'undefined' ? window : globalThis);
