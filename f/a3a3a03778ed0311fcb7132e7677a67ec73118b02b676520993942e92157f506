/* Eenhoorn kleurboek — de leerlijn en de spelregels, zonder scherm (29 december 2026). In node te testen.
   Vijf stappen van zes platen, plus vrij kleuren. Elke kleur op de plaat krijgt een nummer (code); per stap ziet het kind
   dat nummer anders: als kleurstip, als stippen om te tellen, als cijfer, als letter of als som. */
(function (root) {
  'use strict';
  const { PLATEN, K } = typeof module === 'object' && module.exports ? require('./platen.js') : root.KleurPlaten;
  const ALLE = Object.keys(K), VRIJ = 5;

  // k = hoeveel kleuren er meedoen per plaat; de rest van de plaat is dan al gekleurd
  const STAPPEN = [
    { naam: 'Kleuren', leeftijd: '2+', uitleg: 'Stap 1, vanaf ongeveer 2 jaar: zoek dezelfde kleur.', k: [2, 2, 3, 3, 4, 4] },
    { naam: 'Tellen', leeftijd: '3+', uitleg: 'Stap 2, vanaf ongeveer 3 jaar: tel de stippen. Later staat het cijfer op de tube.', k: [3, 3, 4, 4, 5, 5] },
    { naam: 'Cijfers', leeftijd: '4+', uitleg: 'Stap 3, vanaf ongeveer 4 jaar: zoek hetzelfde cijfer.', k: [4, 4, 5, 6, 7, 8] },
    { naam: 'Letters', leeftijd: '5+', uitleg: 'Stap 4, vanaf ongeveer 5 jaar: zoek dezelfde letter, later de kleine bij de grote.', k: [4, 5, 6, 6, 7, 8] },
    { naam: 'Sommen', leeftijd: '6+', uitleg: 'Stap 5, vanaf ongeveer 6 jaar: reken het sommetje uit.', k: [4, 5, 6, 7, 8, 8] },
    { naam: 'Vrij', leeftijd: '', uitleg: 'Vrij kleuren: alles mag, niets is fout.', k: [8, 8, 8, 8, 8, 8] }
  ];
  const LETTERS = ['MSRK', 'BAPOT', 'EVLNIG', 'HAUZDK', 'FBERTGN', 'QJYDAMGH'];
  const WOORD = Object.fromEntries('aap beer cadeau dino eend fiets gans huis ijs jas kat leeuw maan neus oog poes quiz roos ster taart uil vis wolk xylofoon yoghurt zon'
    .split(' ').map(w => [w[0].toUpperCase(), w]));
  const TEL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf'];
  const BIJV = { rood: 'rode', geel: 'gele', blauw: 'blauwe', groen: 'groene', paars: 'paarse', bruin: 'bruine' };

  /** De vlakken van een plaat die je kunt kleuren (plek in de lijst). */
  const vlakken = p => PLATEN[p].r.map((r, i) => (Array.isArray(r) && r[0] ? i : -1)).filter(i => i >= 0);
  const kleurVan = (G, i) => (PLATEN[G.p].r[i] || [])[0] || null;

  /** Een plaat klaarzetten. vul = wat al gekleurd is: { vlak: kleur }. */
  function maak(s, p, vul) {
    const vrij = s === VRIJ;
    const mee = vrij ? ALLE : PLATEN[p].o.slice(0, STAPPEN[s].k[p]);
    const code = {};
    mee.forEach((k, i) => { code[k] = (i + s * 2 + p) % mee.length + 1; });     // elke plaat andere nummers bij de kleuren
    return { s, p, vrij, mee, code, vul: Object.assign({}, vul), kies: null, mis: 0, terug: [], klaar: false };
  }
  /** Vlakken die nog moeten, van één kleur of van alles. */
  const open = (G, k) => (G.vrij ? [] : vlakken(G.p).filter(i => {
    const kl = kleurVan(G, i);
    return !G.vul[i] && G.mee.includes(kl) && (!k || kl === k);
  }));
  /** Welke kleur een vlak nu heeft (null = nog wit). */
  function toon(G, i) {
    const k = kleurVan(G, i);
    if (!k) return null;
    if (G.vrij) return G.vul[i] || null;
    return G.vul[i] || !G.mee.includes(k) ? k : null;
  }
  /** De som bij uitkomst c in vlak i: plus, en op de laatste twee platen ook min. */
  function som(p, i, c) {
    if (p > 3 && i % 2) { const b = 1 + i % 3; return { t: `${c + b}−${b}`, zeg: `${TEL[c + b]} min ${TEL[b]}` }; }
    const a = c === 1 ? 0 : 1 + i % (c - 1);
    return { t: `${a}+${c - a}`, zeg: `${TEL[a]} plus ${TEL[c - a]}` };
  }
  const letter = (G, k) => LETTERS[G.p][G.code[k] - 1];
  /** Wat er in een vlak staat: { stip } kleur, { n } stippen om te tellen of { t } tekst. */
  function teken(G, i) {
    const k = kleurVan(G, i), c = G.code[k];
    return [
      () => ({ stip: K[k] }), () => ({ n: c }), () => ({ t: String(c) }),
      () => ({ t: G.p > 2 ? letter(G, k).toLowerCase() : letter(G, k) }), () => som(G.p, i, c)
    ][G.s]();
  }
  /** Wat er op een tube staat (null = alleen de kleur). */
  function opTube(G, k) {
    if (G.vrij || G.s === 0) return null;
    if (G.s === 1 && G.p < 3) return { n: G.code[k] };
    return { t: G.s === 3 ? letter(G, k) : String(G.code[k]) };
  }
  /** Zo heet een tube als je hem hardop noemt. */
  function naam(G, k) {
    if (G.vrij || G.s === 0) return k;
    return G.s === 3 ? `${letter(G, k)} van ${WOORD[letter(G, k)]}` : TEL[G.code[k]];
  }
  function kies(G, k) {
    if (!G.mee.includes(k) || (!G.vrij && !open(G, k).length)) return false;
    G.kies = k; G.mis = 0;
    return true;
  }
  /** Tik op vlak i met de gekozen tube. Geeft 'verf', 'fout', 'geen' (geen tube) of null (niets te doen). */
  function tik(G, i) {
    if (G.klaar || !kleurVan(G, i)) return null;
    if (!G.kies) return 'geen';
    if (G.vrij ? G.vul[i] === G.kies : !!toon(G, i)) return null;
    if (!G.vrij && kleurVan(G, i) !== G.kies) { G.mis++; return 'fout'; }
    G.terug.push([i, G.vul[i]]);
    G.vul[i] = G.kies; G.mis = 0;
    G.klaar = !G.vrij && !open(G).length;
    return 'verf';
  }
  function ongedaan(G) {
    if (G.klaar || !G.terug.length) return false;
    const [i, oud] = G.terug.pop();
    if (oud) G.vul[i] = oud; else delete G.vul[i];
    return true;
  }
  /** Uitleg na een misser: geen straf, wel wat er staat. */
  function uitleg(G, i) {
    const k = kleurVan(G, i), nm = naam(G, k);
    if (G.s === 0) return `Dit wordt ${k}.`;
    if (G.s === 1) return `Tel maar. Dit zijn er ${nm}.`;
    if (G.s < 4) return `Hier staat de ${nm}.`;
    const q = teken(G, i).zeg;
    return G.mis > 1 ? `${q} is ${nm}.` : `Hoeveel is ${q}?`;
  }
  function opdracht(G) {
    return [`Tik op de ${BIJV[G.kies] || G.kies || ''} vlakken`, 'Tel de stippen. Kies een tube.', 'Kies een tube en zoek het cijfer.',
      G.p > 2 ? 'Zoek de kleine letter bij de grote.' : 'Kies een tube en zoek de letter.', 'Kies een tube en zoek de som.', 'Kleur maar wat je wilt!'][G.s];
  }
  /** De volgende plaat; na de laatste stap kom je bij vrij kleuren. */
  const volgende = (s, p) => (p < PLATEN.length - 1 ? [s, p + 1] : [Math.min(VRIJ, s + 1), 0]);

  const api = { STAPPEN, LETTERS, WOORD, TEL, VRIJ, vlakken, kleurVan, maak, open, toon, teken, opTube, naam, kies, tik, ongedaan, uitleg, opdracht, volgende };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Kleurboek = api;
})(typeof window !== 'undefined' ? window : globalThis);
