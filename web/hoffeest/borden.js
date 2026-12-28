/* W2 Apps — Hoffeest: de speelborden. Een bord is een gesloten rondweg met zijpaden; de vakjes liggen op gelijke afstand op een vloeiende lijn.
   Letters: g goed (+3), p pech (−3), e gebeurtenis van dit bord, i spul krijgen, k rad van fortuin, d duel,
   w winkel en r raaf (allebei onderweg: tellen niet mee als stap). De kroon ligt altijd op een goed vakje. */
(function (root) {
  'use strict';
  /** Vloeiende lijn door de punten (Catmull-Rom), als lijst van dicht op elkaar liggende punten. */
  function lijn(p, rond) {
    const uit = [], n = p.length, op = i => (rond ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    for (let i = 0; i < (rond ? n : n - 1); i++) {
      const [a, b, c, d] = [op(i - 1), op(i), op(i + 1), op(i + 2)];
      for (let k = 0; k < 24; k++) { const t = k / 24; uit.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
    }
    uit.push(rond ? uit[0] : p[n - 1]); return uit;
  }
  /** `n` punten op gelijke afstand; bij een zijpad zonder begin en eind (die horen bij de rondweg). */
  function verdeel(l, n, rond) {
    const af = [0]; for (let i = 1; i < l.length; i++) af.push(af[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    const heel = af[af.length - 1], uit = [];
    for (let k = 0; k < n; k++) { const d = rond ? heel * k / n : heel * (k + 1) / (n + 1); let i = 1; while (af[i] < d) i++; const f = (d - af[i - 1]) / (af[i] - af[i - 1] || 1); uit.push([0, 1].map(j => Math.round(l[i - 1][j] + (l[i][j] - l[i - 1][j]) * f))); }
    return uit;
  }
  const BORDEN = [
    { id: 'tuin', naam: 'De paleistuin', em: '🌷', uitleg: 'Bloemen, een vijver en een doolhof van heggen. Fijn om mee te beginnen.', kleur: '#3f8a4f',
      rond: [[262, 440], [250, 270], [290, 110], [440, 74], [600, 110], [760, 66], [890, 130], [880, 290], [900, 440], [760, 486], [590, 440], [420, 490]], t: 'ggipgewgkgpgdgrgepgigwgpkgeg',
      zij: [{ van: 5, naar: 24, door: [[440, 220], [480, 330]], t: 'gipg' }, { van: 11, naar: 20, door: [[730, 210], [700, 330]], t: 'gkep' }], gebeurt: ['bijen', 'vijver', 'tuinman'] },
    { id: 'kerker', naam: 'De kerkers', em: '🗝️', uitleg: 'Donkere gangen vol sluipwegen. Een geheime deur brengt je zo aan de andere kant.', kleur: '#4a4668',
      rond: [[240, 460], [246, 300], [236, 130], [350, 70], [480, 130], [600, 66], [750, 110], [896, 80], [890, 220], [770, 285], [896, 360], [880, 480], [700, 474], [540, 490], [390, 440]], t: 'gipgegkgwpgidgpgregpgkgwigepdg',
      zij: [{ van: 3, naar: 26, door: [[350, 210], [400, 320]], t: 'gepg' }, { van: 9, naar: 23, door: [[590, 210], [570, 340]], t: 'gkip' }], gebeurt: ['deur', 'spook', 'instorting'] },
    { id: 'ijs', naam: 'Het winterpaleis', em: '❄️', uitleg: 'Glad ijs en sneeuwballen. De kortste weg is hier ook de gemeenste.', kleur: '#4f86b8',
      rond: [[250, 380], [280, 240], [240, 110], [400, 66], [560, 90], [720, 60], [890, 110], [850, 250], [896, 390], [800, 484], [640, 430], [480, 488], [330, 480]], t: 'ggpikgewgpdgegrgipgkgwgepgi',
      zij: [{ van: 1, naar: 21, door: [[400, 300], [520, 350]], t: 'pepkp' }, { van: 8, naar: 15, door: [[590, 200], [720, 260]], t: 'gpig' }], gebeurt: ['glijden', 'sneeuwpop', 'noorderlicht'] }
  ];
  for (const b of BORDEN) {
    const n = b.t.length, vak = verdeel(lijn(b.rond, true), n, true).map(([x, y], i) => ({ x, y, t: b.t[i], naar: [(i + 1) % n] }));
    for (const z of b.zij) { const eerste = vak.length, l = verdeel(lijn([[vak[z.van].x, vak[z.van].y], ...z.door, [vak[z.naar].x, vak[z.naar].y]]), z.t.length); vak[z.van].naar.push(eerste); l.forEach(([x, y], i) => vak.push({ x, y, t: z.t[i], naar: [i === l.length - 1 ? z.naar : eerste + i + 1] })); }
    b.vak = vak; b.kroon = vak.map((v, i) => i).filter(i => i > 3 && vak[i].t === 'g');
  }
  if (typeof module !== 'undefined') module.exports = BORDEN; else root.HOFBORDEN = BORDEN;
})(typeof window !== 'undefined' ? window : globalThis);
