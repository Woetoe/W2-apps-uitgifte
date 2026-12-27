// rovers (Veertig Rovers): hoe de kaarten op tafel liggen. De regels staan in engine.js, het scherm in ../kaarttafel.js.
'use strict';
const P = window.Rovers, SYM = W2Kaarttafel.SYM;
function plaats(s, m) {
  const R = W2Kaarttafel.rijen(s.tab, m, 10), kaarten = [], plekken = [];
  s.fund.forEach((F, f) => {
    plekken.push({ id: 'f' + f, x: R.x(f), y: R.top, t: SYM[f % 4] });
    F.forEach((k, i) => kaarten.push({ k, x: R.x(f), y: R.top, id: 'f' + f, n: F.length - i, weg: i < F.length - 2 }));
  });
  plekken.push({ id: 'open', x: R.x(8), y: R.top }, { id: 'stapel', x: R.x(9), y: R.top, t: s.keer ? '↻' : '' });
  s.stapel.forEach((k, i) => kaarten.push({ k, x: R.x(9), y: R.top, id: 'stapel', n: s.stapel.length - i, dicht: true, weg: i < s.stapel.length - 2 }));
  s.open.forEach((k, i) => kaarten.push({ k, x: R.x(8), y: R.top, id: 'open', n: s.open.length - i, weg: i < s.open.length - 2 }));
  s.tab.forEach((T, t) => {
    const r = R.rij(T), los = P.los(s, 't' + t);
    plekken.push({ id: 't' + t, x: R.x(t), y: R.y0 });
    T.forEach((k, i) => { const n = T.length - i; kaarten.push({ k, x: R.x(t), y: r.y(i), id: 't' + t, n, vast: n > los, fs: n > 1 ? r.fs : 0 }); });
  });
  return { kw: R.kw, kh: R.kh, fs: R.fs, kaarten, plekken };
}
const tafel = W2Kaarttafel.start({
  P, plaats, sleutel: 'w2-rovers', naam: 'Veertig Rovers', em: '🗡️',
  zin: 'Twee spellen kaarten en tien rijen. Een lange zit, voor als Spider te makkelijk wordt.',
  regel: () => (window.W2Potje ? W2Potje.regel('rovers') : ''),
  meld: (uit, o) => { if (window.W2Potje) W2Potje.klaar('rovers', uit, o); },
  standen: [{ v: 1, naam: 'Rustig', uitleg: 'Rood en zwart om en om, de stapel mag twee keer opnieuw' }, { v: 2, naam: 'Klassiek', uitleg: 'Alleen dezelfde kleur, en de stapel één keer. Heel moeilijk', moeilijk: true }],
  uitleg: ['Breng alle 104 kaarten naar de basis, linksboven: acht rijtjes van aas tot heer, per kleur.', 'Rustig: leg in de rijen rood en zwart om en om, steeds één lager. Aansluitende kaarten gaan samen mee.',
    'Klassiek: alleen dezelfde kleur op elkaar, en kaarten gaan een voor een. Met lege rijen kunnen er meer tegelijk.', 'Kun je niets? Trek een kaart met de knop rechtsonder. De open kaart mag je ook gebruiken.', 'Op een lege rij mag elke kaart. Wees er zuinig op!', 'Niet elk potje is te winnen.'],
  vastTekst: 'De stapel is op en er past geen kaart meer.',
  balk: s => [s.zetten + (s.zetten === 1 ? ' zet' : ' zetten'), s.fund.reduce((a, F) => a + F.length, 0) + ' van 104'],
  trek: s => ({ naam: s.stapel.length ? `Trek · ${s.stapel.length}` : s.keer ? 'Opnieuw' : 'Op', n: s.stapel.length, kan: P.geldig(s, { trek: true }) }),
  uitslag: (s, tijd) => `In ${s.zetten} zetten en ${tijd}`,
  record: s => ({ best: s.zetten }), beter: (s, oud) => s.zetten < oud.best, best: r => `beste in ${r.best} zetten`
});
