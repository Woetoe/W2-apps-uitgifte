// freecell: hoe de kaarten op tafel liggen. De regels staan in engine.js, het scherm in ../kaarttafel.js.
'use strict';
const P = window.FreeCell, SYM = W2Kaarttafel.SYM;
function plaats(s, m) {
  const R = W2Kaarttafel.rijen(s.tab, m, 8), kaarten = [], plekken = [];
  s.fund.forEach((F, f) => {
    plekken.push({ id: 'f' + f, x: R.x(4 + f), y: R.top, t: SYM[f] });
    F.forEach((k, i) => kaarten.push({ k, x: R.x(4 + f), y: R.top, id: 'f' + f, n: F.length - i, weg: i < F.length - 2 }));
  });
  s.cel.forEach((k, c) => {
    plekken.push({ id: 'c' + c, x: R.x(c), y: R.top });
    if (k != null) kaarten.push({ k, x: R.x(c), y: R.top, id: 'c' + c, n: 1 });
  });
  s.tab.forEach((T, t) => {
    const r = R.rij(T), los = P.los(s, 't' + t);
    plekken.push({ id: 't' + t, x: R.x(t), y: R.y0 });
    T.forEach((k, i) => { const n = T.length - i; kaarten.push({ k, x: R.x(t), y: r.y(i), id: 't' + t, n, vast: n > los, fs: n > 1 ? r.fs : 0 }); });
  });
  return { kw: R.kw, kh: R.kh, fs: R.fs, kaarten, plekken };
}
const tafel = W2Kaarttafel.start({
  P, plaats, sleutel: 'w2-freecell', naam: 'FreeCell', em: '🧠',
  zin: 'Alle kaarten liggen open: geen geluk, alleen nadenken. Elk potje is te winnen.',
  regel: () => (window.W2Potje ? W2Potje.regel('freecell') : ''),
  meld: (uit, o) => { if (window.W2Potje) W2Potje.klaar('freecell', uit, o); },
  standen: [{ v: 4, naam: 'Vier vakjes', uitleg: 'Het gewone spel' }, { v: 3, naam: 'Drie vakjes', uitleg: 'Een stuk lastiger', moeilijk: true }],
  uitleg: ['Breng elke kleur van aas tot heer naar de basis, rechtsboven.', 'In de rijen leg je rood en zwart om en om, steeds één lager.', 'Linksboven zijn vrije vakjes: daar parkeer je één kaart per vakje.',
    'Aansluitende kaarten gaan samen mee. Hoe meer vakjes en rijen er leeg zijn, hoe meer kaarten tegelijk.', 'Tik op een kaart en hij gaat naar de beste plek, of sleep hem zelf. Grijze kaarten liggen nog vast.', 'Kaarten die je niet meer nodig hebt gaan vanzelf naar de basis.'],
  vastTekst: 'Er past geen kaart meer. Ga een paar zetten terug, want dit potje is wel te winnen.',
  balk: s => [s.zetten + (s.zetten === 1 ? ' zet' : ' zetten'), s.fund.reduce((a, F) => a + F.length, 0) + ' van 52'],
  uitslag: (s, tijd) => `In ${s.zetten} zetten en ${tijd}`,
  record: s => ({ best: s.zetten }), beter: (s, oud) => s.zetten < oud.best, best: r => `beste in ${r.best} zetten`
});
