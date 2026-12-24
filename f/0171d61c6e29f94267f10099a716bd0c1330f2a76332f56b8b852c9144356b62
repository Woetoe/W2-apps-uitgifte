/* W2 Apps — Jouw jaar in W2: de terugblik. Rekent alles uit met wat er op deze telefoon staat; er gaat niets naar buiten (tests/jaar.test.js).
   kaarten(lees, jaar) → [{ id, e (emoji), kop, groot, sub, lijst: [[naam, waarde]], deel (zin om te delen, of '') }]
   lees(sleutel) = W2D.get, lees.los(sleutel) = een gewone localStorage-sleutel (al als object). */
(function (root) {
  'use strict';
  const nl = (n, d) => (Math.round(n * 10 ** (d || 0)) / 10 ** (d || 0)).toLocaleString('nl-NL', { maximumFractionDigits: d || 0 }), een = (n, a, b) => `${nl(n)} ${n === 1 ? a : b}`;
  const lijst = x => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.values(x) : []).filter(y => y && typeof y === 'object');
  const jaarVan = d => (typeof d === 'number' ? (d > 1e11 ? new Date(d).getFullYear() : 0) : /^\d{4}-\d\d/.test(String(d || '')) ? +String(d).slice(0, 4) : 0);
  const tel = l => { const m = new Map(); l.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); };
  const som = (l, f) => l.reduce((a, x) => a + (+f(x) || 0), 0), top = (l, f, n) => l.slice().sort((a, b) => f(b) - f(a)).slice(0, n || 3);
  const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  function spellen(lees, j, namen) {
    const l = lijst((lees.los('w2-potjes') || {}).lijst).filter(x => jaarVan(x.d) === j); if (!l.length) return null;
    const m = tel(l.map(x => x.s)), w = l.filter(x => x.u === 'w').length, fav = namen[m[0][0]] || m[0][0], meer = l.length >= 300 ? 'Minstens ' : '';
    return { id: 'spel', e: '🎮', kop: 'Gespeeld', groot: nl(l.length), sub: `${meer}${een(l.length, 'potje', 'potjes')}, waarvan ${nl(w)} gewonnen. Je favoriet: ${fav}.`, lijst: m.slice(0, 4).map(([s, n]) => [namen[s] || s, een(n, 'keer', 'keer')]), deel: `🎮 ${een(l.length, 'potje', 'potjes')}, meestal ${fav}` };
  }
  function darts(lees, j) {
    const l = lijst((lees('gs-dartstand') || {}).l).filter(p => jaarVan(p.d) === j); if (!l.length) return null; const s = l.flatMap(p => lijst(p.s).filter(x => !x.pc)), n180 = som(s, x => x.n180), uit = Math.max(0, ...s.map(x => +x.uit || 0)), gem = Math.max(0, ...s.map(x => +x.gem || 0));
    return { id: 'darts', e: '🎯', kop: 'Aan het dartbord', groot: nl(l.length), sub: `${l.length === 1 ? 'potje' : 'potjes'} darts`, lijst: [gem && ['Beste gemiddelde', nl(gem, 1)], uit && ['Hoogste uitgooi', nl(uit)], n180 && ['180 gegooid', een(n180, 'keer', 'keer')]].filter(Boolean), deel: `🎯 ${een(l.length, 'potje', 'potjes')} darts${n180 ? `, ${n180}× 180` : ''}` };
  }
  function judo(lees, j) {
    const l = lijst((lees('judo') || {}).log).filter(x => jaarVan(x.datum) === j); if (!l.length) return null; const min = som(l, x => x.duur), m = tel(l.map(x => MAAND[+x.datum.slice(5, 7) - 1]))[0];
    return { id: 'judo', e: '🥋', kop: 'Op de mat', groot: nl(l.length), sub: `${l.length === 1 ? 'training' : 'trainingen'} judo${min ? `, samen ${een(Math.round(min / 60), 'uur', 'uur')}` : ''}`, lijst: [['Drukste maand', m[0]]], deel: `🥋 ${een(l.length, 'judotraining', 'judotrainingen')}` };
  }
  function lopen(lees, j) {
    const l = lijst((lees('hardlopen') || {}).log).filter(x => jaarVan(x.datum) === j && +x.km > 0); if (!l.length) return null; const km = som(l, x => x.km), ver = top(l, x => +x.km, 1)[0], snel = l.filter(x => +x.min > 0 && +x.km >= 1).sort((a, b) => a.min / a.km - b.min / b.km)[0], t = snel && snel.min / snel.km * 60;
    return { id: 'loop', e: '🏃', kop: 'Hardgelopen', groot: nl(km, 1) + ' km', sub: `in ${een(l.length, 'ronde', 'rondes')}`, lijst: [['Langste ronde', nl(ver.km, 1) + ' km'], t && ['Snelste tempo', `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} per km`]].filter(Boolean), deel: `🏃 ${nl(km, 1)} km hardgelopen` };
  }
  function kracht(lees, j) {
    const l = lijst((lees('fit-data') || {}).trainingen).filter(x => jaarVan(x.start) === j); if (!l.length) return null;
    const oef = l.flatMap(t => lijst(t.oefeningen)), kg = som(oef, o => som(lijst(o.sets), s => (+s.kg || 0) * (+s.reps || 0))), m = tel(oef.map(o => o.naam).filter(Boolean)), olifant = kg / 5000;
    return { id: 'kracht', e: '🏋️', kop: 'Getild', groot: kg >= 1000 ? nl(kg / 1000, 1) + ' ton' : nl(kg) + ' kg', sub: `in ${een(l.length, 'training', 'trainingen')}${olifant >= 1 ? `. Dat is ongeveer ${een(Math.round(olifant), 'olifant', 'olifanten')}.` : ''}`, lijst: m.slice(0, 3).map(([n, k]) => [n, een(k, 'keer', 'keer')]), deel: `🏋️ ${kg >= 1000 ? nl(kg / 1000, 1) + ' ton' : nl(kg) + ' kg'} getild` };
  }
  const kijk = (sleutel, status, id, e, kop, een1, meer1, deel) => (lees, j) => {
    const l = lijst((lees(sleutel) || {}).lijst).filter(x => x.status === status && jaarVan(+x.wanneer || 0) === j); if (!l.length) return null; const b = top(l.filter(x => +x.mijn > 0), x => +x.mijn, 3);
    return { id, e, kop, groot: nl(l.length), sub: l.length === 1 ? een1 : meer1, lijst: b.map(x => [x.titel, nl(x.mijn, 1)]), deel: `${e} ${een(l.length, een1, meer1)} ${deel}${b.length ? `, beste: ${b[0].titel}` : ''}` };
  };
  const film = kijk('film', 'gezien', 'film', '🎬', 'Gekeken', 'film of serie', 'films en series', 'gezien'), boek = kijk('boek', 'gelezen', 'boek', '📚', 'Gelezen', 'boek', 'boeken', 'gelezen');
  function proeven(lees, j) {
    const bier = lijst((lees('bier') || {}).log).filter(x => jaarVan(+x.t) === j && x.bier), w = lees('wijn') || {}, ws = lijst(w.beoord).filter(x => jaarVan(x.datum || +x.t) === j), namen = new Map(lijst(w.wijnen).map(x => [x.id, x.naam])); if (!bier.length && !ws.length) return null;
    const ster = b => +b.eind || (Object.values(b.f || {}).length ? som(Object.values(b.f), x => x) / Object.values(b.f).length : 0), best = top(ws, ster, 1)[0], fav = tel(bier.map(x => x.bier))[0];
    return { id: 'proef', e: '🍷', kop: 'Geproefd', groot: nl(new Set(bier.map(x => x.bier)).size + new Set(ws.map(x => x.wijn)).size), sub: 'verschillende bieren en wijnen', lijst: [fav && ['Bier van het jaar', fav[0]], best && namen.get(best.wijn) && ['Wijn van het jaar', namen.get(best.wijn)]].filter(Boolean), deel: fav ? `🍺 Bier van het jaar: ${fav[0]}` : '' };
  }
  function eten(lees, j, nu) {
    const d = Object.entries((lees('weekmenu') || {}).dagen || {}).filter(([k, v]) => v && jaarVan(k) === j && k <= nu), u = Object.entries(lees('uiteten') || {}), z = u.filter(([k, x]) => k.startsWith('r:') && jaarVan(x.geweest) === j).map(([, x]) => x); if (!d.length && !z.length) return null;
    const cijf = r => { const c = u.filter(([k, x]) => k.startsWith('c:') && x.r === r.id).map(([, x]) => +x.cijfer); return c.length ? som(c, x => x) / c.length : 0; }, b = top(z, cijf, 1)[0];
    return { id: 'eten', e: '🍽️', kop: 'Aan tafel', groot: nl(d.length || z.length), sub: d.length ? `${d.length === 1 ? 'avond' : 'avonden'} met een plan uit het Weekmenu${z.length ? `, en ${een(z.length, 'keer', 'keer')} uit eten` : ''}` : 'keer uit eten', lijst: b && cijf(b) ? [['Beste restaurant', `${b.naam} (${nl(cijf(b), 1)})`]] : [], deel: b && cijf(b) ? `🍽️ Beste restaurant: ${b.naam}` : '' };
  }
  function reizen(lees, j, nu) {
    const l = lijst(lees('dash-reizen')).filter(r => jaarVan(r.van) === j && r.van <= nu); if (!l.length) return null; const dagen = som(l, r => { const tot = !r.tot || r.tot < r.van ? r.van : r.tot > nu ? nu : r.tot; return Math.round((Date.parse(tot) - Date.parse(r.van)) / 864e5) + 1; });
    return { id: 'reis', e: '🧳', kop: 'Op pad', groot: een(dagen, 'dag', 'dagen'), sub: `van huis, verdeeld over ${een(l.length, 'reis', 'reizen')}`, lijst: l.slice().sort((a, b) => (a.van < b.van ? -1 : 1)).slice(0, 5).map(r => [((r.emoji || '') + ' ' + r.naam).trim(), MAAND[+r.van.slice(5, 7) - 1]]), deel: `🧳 ${een(dagen, 'dag', 'dagen')} op reis` };
  }
  function geregeld(lees, j) {
    const t = lijst((lees('taken') || {}).items).filter(x => jaarVan(x.klaar) === j), h = lijst((lees('huis') || {}).klussen).flatMap(k => k.hist || []).filter(d => jaarVan(d) === j); if (!t.length && !h.length) return null; const n = t.length + h.length;
    return { id: 'taak', e: '✅', kop: 'Afgevinkt', groot: nl(n), sub: n === 1 ? 'ding geregeld' : 'dingen geregeld', lijst: [t.length && ['Taken', nl(t.length)], h.length && ['Klusjes in huis', nl(h.length)]].filter(Boolean), deel: `✅ ${een(n, 'ding', 'dingen')} geregeld` };
  }
  /** Alle kaarten waar iets over te zeggen valt. */
  function kaarten(lees, jaar, opts) {
    const o = opts || {}, nu = o.nu || '9999-12-31', uit = [];
    for (const f of [spellen, darts, judo, lopen, kracht, film, boek, proeven, eten, reizen, geregeld]) { try { const k = f(lees, jaar, f === spellen ? o.namen || {} : nu); if (k) uit.push(k); } catch (e) { if (o.fout) o.fout(e); } }
    return uit;
  }
  const deelTekst = (k, jaar) => `Mijn ${jaar} in W2 Apps\n${k.map(x => x.deel).filter(Boolean).join('\n')}`;
  /** Over welk jaar gaat het? Tot en met juni nog over het vorige. */
  const welkJaar = nu => +nu.slice(0, 4) - (+nu.slice(5, 7) < 7 ? 1 : 0);
  /** De kaart op het startscherm: van 20 december tot en met 15 januari. */
  const seizoen = nu => nu.slice(5) >= '12-20' || nu.slice(5) <= '01-15';
  const api = { kaarten, deelTekst, welkJaar, seizoen };
  root.W2Jaar = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
