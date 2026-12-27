// tripeaks: hoe de kaarten op tafel liggen. De regels staan in engine.js, het scherm in ../kaarttafel.js.
'use strict';
const P = window.TriPeaks;
/** Kolom (in halve kaarten) en rij van elke kaart in de bergen. */
const VORM = Array.from({ length: 28 }, (_, i) => (i < 3 ? [3 + 6 * i, 0] : i < 9 ? [2 + 2 * (i - 3) + 2 * Math.floor((i - 3) / 2), 1] : i < 18 ? [1 + 2 * (i - 9), 2] : [2 * (i - 18), 3]));
/** De bergen boven; de open kaart en de stapel groot onderaan, bij je duim. */
function plaats(s, m) {
  const st = m.bh > m.bw, gap = m.bw < 460 ? 2 : 6, br = Math.min(m.bw, 900), kw = (br - 9 * gap) / 10, stap = kw + gap, x0 = (m.bw - br) / 2;
  const S = st ? Math.min(2, 150 / kw) : 1.15, kh = Math.min(kw * (st ? 1.85 : 1.4), (m.bh - 24) / (2.8 + S)), rij = kh * .6, fs = Math.min(kw * .6, kh * .42, 40);
  const berg = 2.8 * kh, yo = m.bh - S * kh - 8, top = st ? Math.min(m.bh * .2, Math.max(0, yo - berg - 24)) : 4, xo = m.bw / 2 - S * kw - 6, xs = m.bw / 2 + 6;
  const kaarten = [];
  s.stapel.forEach((k, i) => kaarten.push({ k, x: xs + i * 1.6, y: yo, s: S, id: 'stapel', n: s.stapel.length - i, dicht: true }));
  s.open.forEach((k, i) => kaarten.push({ k, x: xo, y: yo, s: S, id: 'open', n: s.open.length - i, weg: i < s.open.length - 3 }));
  s.berg.forEach((k, i) => { if (k != null) kaarten.push({ k, x: x0 + VORM[i][0] * stap / 2, y: top + VORM[i][1] * rij, id: 'b' + i, n: 1, dicht: !P.vrij(s, i) }); });
  return { kw, kh, fs, kaarten, plekken: [{ id: 'stapel', x: xs, y: yo, s: S }] };
}
const tafel = W2Kaarttafel.start({
  P, plaats, sleutel: 'w2-tripeaks', naam: 'TriPeaks', em: '⛰️',
  zin: 'Ruim drie bergen kaarten op. Een potje duurt een paar minuten en is altijd te winnen.',
  regel: () => (window.W2Potje ? W2Potje.regel('tripeaks') : ''),
  meld: (uit, o) => { if (window.W2Potje) W2Potje.klaar('tripeaks', uit, o); },
  standen: [{ v: 1, naam: 'Nieuw potje', uitleg: 'Speel voor de hoogste score' }],
  uitleg: ['Tik op een kaart die één hoger of één lager is dan de open kaart onderin. De kleur maakt niet uit.', 'Op een heer past ook een aas, en andersom.', 'Kan er niets? Trek een kaart van de stapel.',
    'Hoe meer kaarten je achter elkaar wegspeelt, hoe meer punten per kaart. Trekken breekt je reeks.', 'Een bergtop geeft 50 punten extra, en win je, dan telt elke kaart op de stapel voor 20.'],
  nee: 'Die is niet één hoger of lager', vastTekst: 'De stapel is op en er past geen kaart meer. Dit potje is wel te winnen!',
  balk: s => [s.punten + ' punten', s.reeks > 1 ? `Reeks ${s.reeks}` : `Nog ${s.berg.filter(k => k != null).length}`],
  trek: s => ({ naam: s.stapel.length ? `Trek · ${s.stapel.length}` : 'Op', n: s.stapel.length, kan: s.stapel.length > 0 }),
  uitslag: (s, tijd) => `${s.punten} punten in ${tijd}`,
  record: s => ({ best: s.punten }), beter: (s, oud) => s.punten > oud.best, best: r => `beste ${r.best} punten`
});
