/* W2 Apps — Raad de hit: de regels. Een zender geeft door welk liedje er speelt ("ARTIEST - TITEL"); jij raadt eerst
   wie het is en dan hoe het heet. Vijf liedjes per potje, elke keer van een andere zender. Hoe sneller, hoe meer punten. */
(function (root) {
  'use strict';
  const HITS = root.W2Hits || (typeof require !== 'undefined' ? require('./hits.js') : []);
  const AANTAL = 5, MAX = 100, MIN = 30, SECONDEN = 20;

  const plat = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  // Geen liedje: reclame, nieuws, de naam van de zender of het programma.
  const GEEN = /reclame|commercial|nieuws|verkeer|jingle|advert|weerbericht|luister|www\.|\.nl\b|non-?stop|radio 538|npo radio|sky radio|radio 10\b|qmusic|3fm|foute uur|podcast|spot ?block|station ?id/i;
  const KLEIN = new Set(['the', 'of', 'and', 'a', 'to', 'in', 'on', 'for', 'de', 'het', 'een', 'van', 'en', 'is', 'my', 'me']);
  /** ALLES IN HOOFDLETTERS wordt gewoon leesbaar; wat al netjes is blijft zo. */
  function net(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length < 4 || s !== s.toUpperCase() || !/[A-Z]{3}/.test(s)) return s;
    return s.toLowerCase().split(' ').map((w, i) => (i && KLEIN.has(w) ? w : w.replace(/^([("'‘’]*)([a-zà-ÿ])/, (_, a, b) => a + b.toUpperCase()).replace(/([-/.(&])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase()))).join(' ');
  }
  /** "ARTIEST - TITEL" → { artiest, titel }, of null als dit geen liedje is. omgekeerd: deze zender zet de titel voorop. */
  function lees(ruw, omgekeerd) {
    const s = String(ruw || '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/[\u0000-\u001f]/g, ' ').trim();
    const i = s.search(/\s[-–—~]\s/);
    if (i < 1 || GEEN.test(s)) return null;
    const voor = s.slice(0, i), na = s.slice(i + 3);
    const ruwA = net(omgekeerd ? na : voor), bekend = HITS.find(h => plat(h[0]) === plat(ruwA)), artiest = bekend ? bekend[0] : ruwA, titel = net((omgekeerd ? voor : na).replace(/\s*[([](?:radio edit|edit|album version|single version|remaster(?:ed)?[^)\]]*|\d{4} remaster[^)\]]*|live)[)\]]\s*$/i, ''));
    if (artiest.length < 2 || !titel || artiest.length > 70 || titel.length > 80 || plat(artiest) === plat(titel)) return null;
    return { artiest, titel };
  }
  // "Calvin Harris ft. Dua Lipa" en "Calvin Harris & Dua Lipa" zijn dezelfde: als fout antwoord mag geen van beiden erbij.
  const delen = a => plat(String(a).replace(/\b(?:feat\.?|ft\.?|featuring|vs\.?|x|with|met)\b/gi, '&')).split(' and ').map(x => x.trim().replace(/^the /, '')).filter(Boolean);
  const zelfde = (a, b) => delen(a).some(x => delen(b).includes(x));
  function schud(l, rng) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /** Twee vragen bij een liedje: { artiest: [4], titel: [4], goedA, goedT }. Foute antwoorden komen uit dezelfde hoek. */
  function vraag(lied, rng, eerder) {
    rng = rng || Math.random;
    const bron = HITS.map(h => ({ artiest: h[0], titel: h[1], nl: h[2] === 'nl' })).concat(eerder || []);
    const eigen = HITS.find(h => zelfde(h[0], lied.artiest)), nl = !!(eigen && eigen[2] === 'nl');
    const pool = schud(bron, rng).sort((a, b) => (!!b.nl === nl) - (!!a.nl === nl));
    const fouteA = [], fouteT = [];
    for (const h of pool) {
      if (fouteA.length < 3 && !zelfde(h.artiest, lied.artiest) && !fouteA.some(x => zelfde(x, h.artiest))) fouteA.push(h.artiest);
      if (fouteT.length < 3 && plat(h.titel) !== plat(lied.titel) && !zelfde(h.artiest, lied.artiest) && !fouteT.some(x => plat(x) === plat(h.titel))) fouteT.push(h.titel);
    }
    // andere liedjes van dezelfde artiest zijn de gemeenste foute titels
    const zelf = schud(bron.filter(h => zelfde(h.artiest, lied.artiest) && plat(h.titel) !== plat(lied.titel)), rng)[0];
    if (zelf && !fouteT.includes(zelf.titel)) fouteT[2] = zelf.titel;
    return { artiest: schud([lied.artiest, ...fouteA], rng), titel: schud([lied.titel, ...fouteT], rng) };
  }
  /** Punten voor een goed antwoord na zoveel seconden. */
  const punten = sec => Math.max(MIN, Math.round(MAX - Math.max(0, sec - 2) * (MAX - MIN) / (SECONDEN - 2)));
  const oordeel = p => (p >= 850 ? 'Wandelende platenkast!' : p >= 650 ? 'Jij hebt de radio altijd aan.' : p >= 400 ? 'Mooi gedaan.' : p >= 200 ? 'Je kent er een paar.' : 'Morgen de radio wat harder.');

  const api = { AANTAL, SECONDEN, WINST: 500, HITS, lees, net, zelfde, vraag, punten, oordeel, plat };
  if (typeof module !== 'undefined') module.exports = api; else root.W2Raad = api;
})(typeof window !== 'undefined' ? window : globalThis);
