/* W2 Apps — Pubquiz: vragen kiezen, punten en de stand. De telefoon van de quizmaster houdt alles bij. Los te testen: tests/pubquiz.test.js.
   Een vraag in het spel: { soort: 'keuze', v, o: [4 antwoorden], goed: index } of { soort: 'getal', v, n, e }. */
(function (root) {
  'use strict';
  const D = root.QVRAAG || (typeof require !== 'undefined' ? require('./vragen.js') : null);
  const TIJD = [20, 30, 45], AANTAL = [5, 8, 10];
  function schud(l, r) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const keuze = (v, a, r) => { const o = schud(a.map((t, i) => [t, i]), r); return { soort: 'keuze', v, o: o.map(x => x[0]), goed: o.findIndex(x => x[1] === 0) }; };
  const maakVraag = (q, r) => (q.n != null ? { soort: 'getal', v: q.v, n: q.n, e: q.e || '' } : keuze(q.v, q.a, r));
  /** n vragen uit een onderwerp; vragen die je al had komen pas terug als de rest op is. */
  function kies(id, n, gehad, r) { const l = D.VRAGEN[id] || [], nieuw = schud(l.filter(q => !gehad.includes(q.id)), r), oud = gehad.filter(x => l.some(q => q.id === x)).map(x => l.find(q => q.id === x)); return nieuw.concat(oud).slice(0, n); }

  // ---------------------------------------------------------------- eigen rondes
  const SCHOON = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  /** "1.250" of "3,5" → getal, of NaN. */
  const getal = s => { const t = String(s == null ? '' : s).trim().replace(/\s/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return +t.replace(/\./g, '').replace(',', '.'); return /^-?\d+([.,]\d+)?$/.test(t) ? +t.replace(',', '.') : NaN; };
  /** Eén eigen vraag opschonen: { v, a: [goed, fout, fout, fout] } of { v, n, e }; null als er iets mist of dubbel is. */
  function eigenVraag(q) {
    if (!q) return null; const v = SCHOON(q.v, 200); if (!v) return null; if (q.n != null && q.n !== '') { const n = typeof q.n === 'number' ? q.n : getal(q.n); return Number.isFinite(n) ? { v, n, e: SCHOON(q.e, 20) } : null; }
    const a = (Array.isArray(q.a) ? q.a : []).map(x => SCHOON(x, 80)).filter(Boolean).slice(0, 4); return a.length >= 2 && new Set(a.map(x => x.toLowerCase())).size === a.length ? { v, a } : null;
  }
  const eigenRonde = o => ({ id: SCHOON(o && o.id, 40) || 'e' + Date.now().toString(36), naam: SCHOON(o && o.naam, 40) || 'Eigen ronde', vragen: ((o && o.vragen) || []).map(eigenVraag).filter(Boolean).slice(0, 30) });
  const TOOL = { name: 'quizronde', description: 'Een ronde voor een pubquiz', input_schema: { type: 'object', properties: { naam: { type: 'string', description: 'Korte titel van de ronde' }, vragen: { type: 'array', items: { type: 'object', properties: { vraag: { type: 'string' }, goed: { type: 'string' }, fout: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 } }, required: ['vraag', 'goed', 'fout'] } } }, required: ['naam', 'vragen'] } };
  const opdracht = (over, n) => `Maak een pubquizronde in het Nederlands van ${n} meerkeuzevragen over: ${SCHOON(over, 200)}.\nRegels: alleen feiten die zeker kloppen en niet veranderen; precies één goed antwoord; drie foute antwoorden die geloofwaardig zijn maar echt fout; korte vragen en korte antwoorden; van makkelijk naar moeilijk; het goede antwoord mag niet in de vraag staan.`;
  const vanClaude = u => eigenRonde({ naam: u && u.naam, vragen: ((u && u.vragen) || []).map(q => ({ v: q.vraag, a: [q.goed].concat(q.fout || []) })) });

  // ---------------------------------------------------------------- het spel
  /** rondes: [{ naam, e, vragen: [vraag…], muziek? }], spelers: [naam…] */
  function nieuw(rondes, spelers, tijd, id) { return { id, rondes, r: 0, i: 0, fase: 'ronde', tijd, t0: 0, sp: spelers.map(naam => ({ naam, p: 0, ronde: 0, goed: 0, reeks: 0 })), antw: {}, uitslag: null, q: null }; }
  const vraagNu = S => { const r = S.rondes[S.r]; return r && r.vragen[S.i]; };
  function stel(S, nu) { S.q = vraagNu(S); S.fase = 'vraag'; S.t0 = nu; S.antw = {}; S.uitslag = null; return S; }
  /** Antwoord van speler p: een index of een getal. Eén keer; bij een getal mag je het aanpassen tot de tijd om is. */
  function antwoord(S, p, x, nu) {
    if (S.fase !== 'vraag' || !S.sp[p] || S.q.soort === 'wacht') return false; const t = Math.max(0, (nu - S.t0) / 1000); if (t > S.tijd + 1.5) return false;
    if (S.q.soort === 'keuze') { if (S.antw[p] || !(x >= 0 && x < S.q.o.length) || Math.floor(x) !== x) return false; } else if (typeof x !== 'number' || !Number.isFinite(x)) return false;
    S.antw[p] = { x, t }; return true;
  }
  /** Iedereen klaar, of de tijd om? (weg: plekken die nu niet meedoen) */
  const klaar = (S, nu, weg) => S.fase === 'vraag' && S.q.soort !== 'wacht' && ((nu - S.t0) / 1000 >= S.tijd + 1 || S.sp.every((_, p) => S.antw[p] || (weg || []).includes(p)));
  /** Punten voor deze vraag. Keuze: 100 plus hooguit 50 voor snelheid. Getal: dichtstbij 150, daarna 90, precies goed 50 extra. */
  function kijkNa(S) {
    const q = S.q, u = S.sp.map(() => ({ p: 0, ok: false })); if (q.soort === 'keuze') S.sp.forEach((_, p) => { const a = S.antw[p]; if (a && a.x === q.goed) u[p] = { p: 100 + Math.round(50 * Math.max(0, 1 - a.t / S.tijd)), ok: true }; });
    else { const l = Object.keys(S.antw).map(p => ({ p: +p, d: Math.abs(S.antw[p].x - q.n) })).sort((a, b) => a.d - b.d), eerste = l.length ? l[0].d : 0, tweede = (l.find(x => x.d > eerste) || {}).d; l.forEach(x => { const pt = x.d === eerste ? 150 : x.d === tweede ? 90 : 0; u[x.p] = { p: pt + (x.d === 0 ? 50 : 0), ok: x.d === eerste, d: x.d }; }); }
    S.sp.forEach((s, p) => { s.p += u[p].p; s.ronde += u[p].p; if (u[p].ok) { s.goed++; s.reeks++; } else s.reeks = 0; }); S.uitslag = u; S.fase = 'antwoord'; return S;
  }
  /** Volgende stap: volgende vraag, tussenstand na een ronde, of klaar. Geeft de nieuwe fase. */
  function verder(S, nu) {
    if (S.fase === 'ronde') { stel(S, nu); return S.fase; }
    if (S.fase === 'antwoord') { if (S.i + 1 < S.rondes[S.r].vragen.length) { S.i++; stel(S, nu); } else S.fase = S.r + 1 < S.rondes.length ? 'stand' : 'klaar'; return S.fase; }
    if (S.fase === 'stand') { S.r++; S.i = 0; S.sp.forEach(s => { s.ronde = 0; }); S.fase = 'ronde'; } return S.fase;
  }
  const rang = S => S.sp.map((s, p) => ({ plek: p, naam: s.naam, punten: s.p, ronde: s.ronde, goed: s.goed })).sort((a, b) => b.punten - a.punten || b.goed - a.goed);
  /** Wat een speler te zien krijgt: tijdens een vraag niet het goede antwoord, en niet wat de anderen kozen. */
  function kijk(S, p) {
    const r = S.rondes[S.r], q = S.q, open = S.fase !== 'vraag', v = q && { soort: q.soort, v: q.v, o: q.o, e: q.e, zender: q.zender }; if (v && open) { v.goed = q.goed; v.n = q.n; }
    return { id: S.id, fase: S.fase, r: S.r, i: S.i, van: r.vragen.length, rondes: S.rondes.length, ronde: { naam: r.naam, e: r.e, muziek: !!r.muziek, schat: !!r.schat }, tijd: S.tijd, over: 0, q: S.fase === 'ronde' ? null : v, ik: p, mijn: S.antw[p] ? S.antw[p].x : null, klaar: Object.keys(S.antw).map(Number), uitslag: S.uitslag && open ? S.uitslag : null, antw: open ? Object.fromEntries(Object.entries(S.antw).map(([k, a]) => [k, a.x])) : null, rang: rang(S), sp: S.sp.map(s => s.naam), reeks: p != null && S.sp[p] ? S.sp[p].reeks : 0 };
  }
  const API = { TIJD, AANTAL, LIJST: D.LIJST, VRAGEN: D.VRAGEN, kies, maakVraag, getal, eigenVraag, eigenRonde, TOOL, opdracht, vanClaude, nieuw, stel, antwoord, klaar, kijkNa, verder, rang, kijk };
  root.QUIZ = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
