/* W2 Apps — Uit eten: restaurants waar jullie heen willen, met ieders cijfer. Regels zonder scherm (tests/samen-vier.test.js).
   'r:<id>' = { id, naam, plaats, keuken, prijs 0-4, link, notitie, geweest (datum of ''), door, t };  'c:<id>:<persoon>' = { r, wie, naam, cijfer 1-10, zin, t } */
(function (root) {
  'use strict';
  const tekst = (s, n) => String(s == null ? '' : s).trim().slice(0, n);
  const KEUKENS = { nl: ['Nederlands', '🥔'], it: ['Italiaans', '🍝'], fr: ['Frans', '🥖'], az: ['Aziatisch', '🥢'], jp: ['Japans', '🍣'], in: ['Indiaas', '🍛'], me: ['Midden-Oosten', '🧆'], es: ['Spaans', '🥘'], mx: ['Mexicaans', '🌮'], gr: ['Grieks', '🫒'], us: ['Burger en grill', '🍔'], vis: ['Vis', '🐟'], veg: ['Vegetarisch', '🥗'], caf: ['Café of lunch', '☕'], bij: ['Bijzonder', '✨'] };
  function zaak(x) {
    if (!x || !x.id || !tekst(x.naam, 80)) return null;
    return { id: String(x.id), naam: tekst(x.naam, 80), plaats: tekst(x.plaats, 60), keuken: KEUKENS[x.keuken] ? x.keuken : 'bij', prijs: Math.max(0, Math.min(4, Math.round(+x.prijs) || 0)), link: /^https:\/\/\S+$/i.test(tekst(x.link, 300)) ? tekst(x.link, 300) : '', notitie: tekst(x.notitie, 400), geweest: /^\d{4}-\d\d-\d\d$/.test(x.geweest || '') ? x.geweest : '', door: tekst(x.door, 30), t: +x.t || 0 };
  }
  function cijfer(x) { const n = Math.round(+(x && x.cijfer) * 2) / 2; return x && x.r && x.wie && n >= 1 && n <= 10 ? { r: String(x.r), wie: String(x.wie), naam: tekst(x.naam, 30) || 'Iemand', cijfer: n, zin: tekst(x.zin, 200), t: +x.t || 0 } : null; }
  const gemiddeld = l => (l.length ? Math.round(l.reduce((a, x) => a + x.cijfer, 0) / l.length * 10) / 10 : 0);
  /** Waaruit loten: nog niet geweest telt dubbel, en waar je al was alleen met een 7 of hoger. */
  function pot(zaken, cijfers, f) {
    return zaken.filter(z => (!f.keuken || z.keuken === f.keuken) && (!f.prijs || !z.prijs || z.prijs <= f.prijs) && (!f.plaats || z.plaats.toLowerCase() === f.plaats.toLowerCase()))
      .map(z => ({ z, n: !z.geweest ? 2 : gemiddeld(cijfers.filter(c => c.r === z.id)) >= 7 ? 1 : 0 })).filter(x => x.n);
  }
  function loot(l, rnd) { let k = rnd() * l.reduce((a, x) => a + x.n, 0); for (const x of l) { k -= x.n; if (k < 0) return x.z; } return l.length ? l[l.length - 1].z : null; }
  const kaart = z => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([z.naam, z.plaats].filter(Boolean).join(' '));
  const api = { KEUKENS, zaak, cijfer, gemiddeld, pot, loot, kaart };
  root.UitEten = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
