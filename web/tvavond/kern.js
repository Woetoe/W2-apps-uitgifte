/* W2 Apps — Tv-avond: wat alle onderdelen delen. Eén tv is het grote scherm, telefoons zijn geheime schermen.

   Een onderdeel (quiz.js, veiling.js, wie.js, proeverij.js, kraken.js, kijken.js) zet zichzelf in TVM[id]:
     { id, naam, em, kleur, kort, min, max, mobiel,                     mobiel = kan ook zonder tv, op een telefoon
       opties: [{ k, naam, w: [[waarde, tekst], …], std }],
       nieuw(spelers, keuze, rnd, nu) → S,                              alleen op het toestel dat het spel maakt
       act(S, p, a, nu) → true als er iets veranderde,                  bericht van speler p (nooit vertrouwen: controleren)
       tijd(S, nu), door(S, nu),                                        klok om / knop op de tv
       kijk(S, p) → wat p mag zien (p = null: de tv),                   geheimen van anderen horen hier niet in
       tv(k, X), tel(k, X) → html,  zeg(k) → tekst voor de presentator }
   S heeft altijd: m, sp (namen), weg (plekken zonder verbinding), fase, tot (epoch ms, 0 = geen klok), duur, klaar.
   Op een telefoon: data-z='{"x":1}' stuurt een zet; "$naam" daarin is wat in het veld data-inv="naam" staat. */
(function (root) {
  'use strict';
  function schud(l, r) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const kies = (l, r) => l[Math.floor(r() * l.length)];
  const basis = (m, spelers, rnd) => ({ m, sp: spelers.slice(), weg: [], fase: '', tot: 0, duur: 0, n: 0, klaar: false, rnd: rnd || Math.random });
  /** Naar een fase; sec = zo lang loopt de klok (0 = wachten op de tv). */
  function naar(S, fase, sec, nu) { S.fase = fase; S.n++; S.duur = sec || 0; S.tot = sec ? nu + sec * 1000 : 0; return true; }
  /** Heeft iedereen die er nog is iets ingevuld? (behalve de plekken in `zonder`) */
  const iedereen = (S, map, zonder) => S.sp.every((_, p) => map[p] != null || S.weg.includes(p) || (zonder || []).includes(p));
  const plek = (S, p) => Number.isInteger(p) && p >= 0 && p < S.sp.length;
  /** Ranglijst: [{ p, naam, punten, nr }], gelijke punten krijgen hetzelfde nummer. */
  function rang(S, punten) {
    const l = S.sp.map((naam, p) => ({ p, naam, punten: punten[p] })).sort((a, b) => b.punten - a.punten || a.p - b.p);
    l.forEach((x, i) => { x.nr = i && l[i - 1].punten === x.punten ? l[i - 1].nr : i + 1; }); return l;
  }
  const winnaars = l => l.filter(x => x.nr === 1).map(x => x.naam);
  const enLijst = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1]);
  const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  root.TVM = root.TVM || {};
  root.TVK = { schud, kies, basis, naar, iedereen, plek, rang, winnaars, enLijst, schoon };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVK;
})(typeof window !== 'undefined' ? window : globalThis);
