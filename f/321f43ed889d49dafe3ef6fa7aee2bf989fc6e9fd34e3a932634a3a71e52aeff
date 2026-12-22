/* W2 Apps — Hofkaarten: kaartspel op een bord van 3×3 tegen de computer (december 2026). Eigen kaarten en figuren.

   Regels:
   - Elke kaart heeft vier getallen (boven, rechts, onder, links; 1 t/m 10, 10 heet A).
   - Om de beurt leg je een kaart op een leeg vak. Grenst je kaart aan een kaart van de ander en is jouw getal aan
     die kant hoger dan het getal aan de kant die ertegenaan ligt, dan wordt die kaart van jou (hij draait om).
   - Na negen kaarten telt het: jouw kaarten op het bord plus wat je nog in je hand hebt. Meer dan 5 = gewonnen.
   - Win je, dan kies je één kaart uit de hand van de ander voor je verzameling. Verliezen kost niets.
   - 110 kaarten in 10 niveaus (11 per niveau); 10 tegenstanders, elk met kaarten van zijn eigen niveau.

   In de pagina window.Hofkaarten; in node module.exports (tests/hofkaarten.test.js). */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- de 110 kaarten
  // [naam, emoji] per niveau (1 zwak … 10 sterk). Alles eigen: kasteelvolk, molratten, eenhoorns en beesten.
  const NIVEAUS = [
    [['Kasteelmuis', '🐭'], ['Pad', '🐸'], ['Jonge molrat', '🐀'], ['Tuinslak', '🐌'], ['Hofkip', '🐔'], ['Wesp', '🐝'], ['Egeltje', '🦔'], ['Mug', '🦟'], ['Lieveheersbeestje', '🐞'], ['Mol', '🕳️'], ['Rups', '🐛']],
    [['Staljongen', '🧹'], ['Kraai', '🐦‍⬛'], ['Gans', '🪿'], ['Rat met hoed', '🎩'], ['Vos', '🦊'], ['Krab', '🦀'], ['Vleermuis', '🦇'], ['Schildpad', '🐢'], ['Uil', '🦉'], ['Bever', '🦫'], ['Kwal', '🪼']],
    [['Hofnar', '🃏'], ['Kok', '🧑‍🍳'], ['Bakkersvrouw', '🥖'], ['Wortelmolrat', '🥕'], ['Wild zwijn', '🐗'], ['Das', '🦡'], ['Havik', '🦅'], ['Kreeft', '🦞'], ['Pony', '🐴'], ['Schorpioen', '🦂'], ['Bijenkoningin', '👑']],
    [['Schildknaap', '🛡️'], ['Boogschutter', '🏹'], ['Minstreel', '🪕'], ['Molratsergeant', '🎖️'], ['Wolf', '🐺'], ['Eland', '🫎'], ['Octopus', '🐙'], ['Kameel', '🐫'], ['Sneeuwuil', '❄️'], ['Veenspook', '👻'], ['Klokkenluider', '🔔']],
    [['Jonkvrouw', '👸'], ['Valkenier', '🪶'], ['Smid', '🔨'], ['Knolbommolrat', '💣'], ['Beer', '🐻'], ['Tijger', '🐯'], ['Haai', '🦈'], ['Eenhoornveulen', '🦄'], ['Gargouille', '🗿'], ['Kraken-jong', '🦑'], ['Heksenkat', '🐈‍⬛']],
    [['Ridder', '⚔️'], ['Hofdame', '💃'], ['Alchemist', '⚗️'], ['Raketmolrat', '🚀'], ['Leeuw', '🦁'], ['Gorilla', '🦍'], ['Krokodil', '🐊'], ['Regenboogeenhoorn', '🌈'], ['Golem', '🪨'], ['Zeeslang', '🐍'], ['Spookridder', '🌫️']],
    [['Tovenares', '🔮'], ['Kapitein der wacht', '🪖'], ['Kasteelvrouwe', '🏰'], ['Molratgeneraal', '⭐'], ['Mammoet', '🦣'], ['Neushoorn', '🦏'], ['Walvis', '🐋'], ['Sterreneenhoorn', '✨'], ['Griffioen', '🪽'], ['Vuurvogel', '🔥'], ['IJsreus', '🧊']],
    [['Hofmagiër', '🪄'], ['Zwarte ridder', '🖤'], ['Hertogin', '💎'], ['Molratkoning', '🤴'], ['Olifant', '🐘'], ['Sabeltandtijger', '🦷'], ['Kraken', '🌊'], ['Maaneenhoorn', '🌙'], ['Wyvern', '🐉'], ['Feniks', '🌅'], ['Lich', '💀']],
    [['Aartsmagiër', '📜'], ['Paladijn', '✝️'], ['Koningin', '👑'], ['Molratkeizer', '🏆'], ['Draak', '🐲'], ['Zonne-eenhoorn', '☀️'], ['Titaan', '⛰️'], ['Leviathan', '🐳'], ['Stormreus', '🌩️'], ['Schaduwvorst', '🌑'], ['Kristalgolem', '🔷']],
    [['Koning van het Kasteel', '🫅'], ['Oermolrat', '🌋'], ['Eenhoornkoningin', '🌸'], ['Oerdraak', '🐉'], ['Tijdmagiër', '⏳'], ['Hemelridder', '🌟'], ['Zeegod', '🔱'], ['Wereldboom', '🌳'], ['Sterrenwolf', '🌠'], ['Gouden griffioen', '🥇'], ['De Laatste Kroon', '🏵️']]
  ];

  // Vaste toevalsgenerator, zodat de getallen van elke kaart altijd hetzelfde zijn.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /** Getallen voor een kaart van niveau n (1–10), nr = plek binnen het niveau. Som groeit met het niveau. */
  function getallen(n, nr) {
    const r = rng(n * 1000 + nr * 37 + 11);
    const som = 11 + n * 2 + Math.floor(r() * 3);                 // niveau 1: 13–15 … niveau 10: 31–33
    const hoog = Math.min(10, 4 + n);                              // hoogste getal op een kaart van dit niveau
    const w = [1, 1, 1, 1];
    let over = som - 4;
    while (over > 0) { const i = Math.floor(r() * 4); if (w[i] < hoog) { w[i]++; over--; } else if (w.every(x => x >= hoog)) break; }
    return w;
  }

  const KAARTEN = [];
  NIVEAUS.forEach((lijst, i) => lijst.forEach(([naam, e], nr) => KAARTEN.push({ id: slug(naam), naam, e, n: i + 1, w: getallen(i + 1, nr) })));
  const KAART = Object.fromEntries(KAARTEN.map(k => [k.id, k]));
  const tekst = v => (v >= 10 ? 'A' : String(v));

  // ---------------------------------------------------------------- tegenstanders
  const TEGEN = [
    { id: 't1', naam: 'Staljongen Pim', e: '🧹', n: 1, ai: 'makkelijk' }, { id: 't2', naam: 'Kok Berta', e: '🧑‍🍳', n: 2, ai: 'makkelijk' },
    { id: 't3', naam: 'Hofnar Fiep', e: '🃏', n: 3, ai: 'normaal' }, { id: 't4', naam: 'Schildknaap Daan', e: '🛡️', n: 4, ai: 'normaal' },
    { id: 't5', naam: 'Jonkvrouw Isa', e: '👸', n: 5, ai: 'normaal' }, { id: 't6', naam: 'Ridder Bas', e: '⚔️', n: 6, ai: 'slim' },
    { id: 't7', naam: 'Tovenares Mira', e: '🔮', n: 7, ai: 'slim' }, { id: 't8', naam: 'Molratkoning Knor', e: '🤴', n: 8, ai: 'slim' },
    { id: 't9', naam: 'Koningin Elba', e: '👑', n: 9, ai: 'slim' }, { id: 't10', naam: 'De Koning van het Kasteel', e: '🫅', n: 10, ai: 'slim' }
  ];

  /** Vijf kaarten voor een tegenstander: vooral van zijn eigen niveau, soms een niveau lager. */
  function handVan(t, seed) {
    const r = rng(seed);
    const pool = KAARTEN.filter(k => k.n === t.n || k.n === t.n - 1);
    const uit = [];
    while (uit.length < 5) {
      const eigen = KAARTEN.filter(k => k.n === t.n);
      const k = (r() < 0.7 ? eigen : pool)[Math.floor(r() * (r() < 0.7 ? eigen.length : pool.length))] || eigen[0];
      if (!uit.includes(k.id)) uit.push(k.id);
    }
    return uit;
  }
  /** Startverzameling: 7 kaarten van niveau 1 en 3 van niveau 2. */
  function startVerzameling(seed) {
    const r = rng(seed), kies = (n, aantal) => KAARTEN.filter(k => k.n === n).map(k => [r(), k.id]).sort((a, b) => a[0] - b[0]).slice(0, aantal).map(x => x[1]);
    const coll = {};
    kies(1, 7).concat(kies(2, 3)).forEach(id => { coll[id] = 1; });
    return coll;
  }
  const kracht = id => (KAART[id] ? KAART[id].w.reduce((a, b) => a + b, 0) : 0);
  /** De beste 5 uit je verzameling (hoogste som). */
  const beste5 = coll => Object.keys(coll || {}).filter(id => KAART[id] && coll[id] > 0).sort((a, b) => kracht(b) - kracht(a) || (a < b ? -1 : 1)).slice(0, 5);

  // ---------------------------------------------------------------- het spel
  // Vakken 0..8 (rij voor rij). Buren: [vak, mijn kant, hun kant] met kanten 0 boven, 1 rechts, 2 onder, 3 links.
  const BUREN = Array.from({ length: 9 }, (_, v) => {
    const x = v % 3, y = Math.floor(v / 3), b = [];
    if (y > 0) b.push([v - 3, 0, 2]); if (x < 2) b.push([v + 1, 1, 3]); if (y < 2) b.push([v + 3, 2, 0]); if (x > 0) b.push([v - 1, 3, 1]);
    return b;
  });

  /** Nieuw potje. handen: [jouw 5 ids, hun 5 ids]. begin: 0 (jij) of 1 (computer). */
  function nieuw(handen, begin) {
    return { bord: Array(9).fill(null), hand: [handen[0].slice(), handen[1].slice()], beurt: begin ? 1 : 0, zetten: 0 };
  }
  /** Leg kaart (index in de hand) van wie aan de beurt is op vak v. Geeft { ok, om: [omgedraaide vakken] }. */
  function leg(st, h, v) {
    const p = st.beurt;
    if (st.zetten >= 9 || st.bord[v] || h < 0 || h >= st.hand[p].length) return { ok: false, om: [] };
    const id = st.hand[p].splice(h, 1)[0];
    st.bord[v] = { id, van: p };
    const om = [];
    const mijn = KAART[id].w;
    for (const [b, mk, hk] of BUREN[v]) {
      const o = st.bord[b];
      if (o && o.van !== p && mijn[mk] > KAART[o.id].w[hk]) { o.van = p; om.push(b); }
    }
    st.zetten++;
    st.beurt = 1 - p;
    return { ok: true, om };
  }
  const klaar = st => st.zetten >= 9;
  /** Stand: [jij, computer] = kaarten op het bord + in de hand. */
  function stand(st) {
    const s = [st.hand[0].length, st.hand[1].length];
    st.bord.forEach(c => { if (c) s[c.van]++; });
    return s;
  }
  /** Uitslag voor speler 0: 'w', 'v' of 'g'. */
  function uitslag(st) { const [a, b] = stand(st); return a > b ? 'w' : a < b ? 'v' : 'g'; }
  const kopie = st => ({ bord: st.bord.map(c => (c ? { id: c.id, van: c.van } : null)), hand: [st.hand[0].slice(), st.hand[1].slice()], beurt: st.beurt, zetten: st.zetten });
  function zetten(st) { const z = []; st.hand[st.beurt].forEach((_, h) => st.bord.forEach((c, v) => { if (!c) z.push([h, v]); })); return z; }

  // ---------------------------------------------------------------- de computer
  /** Hoe goed staat het voor speler p: kaarten op het bord, plus hoe kwetsbaar ze liggen. */
  function waarde(st, p) {
    let s = 0;
    st.bord.forEach((c, v) => {
      if (!c) return;
      const w = KAART[c.id].w;
      // open kanten met een laag getal zijn kwetsbaar
      let zwak = 0;
      for (const [b, mk] of BUREN[v]) if (!st.bord[b]) zwak += (10 - w[mk]) / 40;
      s += c.van === p ? 1 - zwak : -(1 - zwak);
    });
    return s;
  }
  function minimax(st, diepte, p, a, b) {
    if (klaar(st) || diepte === 0) { const [x, y] = stand(st); return (p === 0 ? x - y : y - x) * 10 + waarde(st, p); }
    const mij = st.beurt === p;
    let best = mij ? -Infinity : Infinity;
    for (const [h, v] of zetten(st)) {
      const k = kopie(st); leg(k, h, v);
      const w = minimax(k, diepte - 1, p, a, b);
      if (mij) { if (w > best) best = w; if (best > a) a = best; } else { if (w < best) best = w; if (best < b) b = best; }
      if (b <= a) break;
    }
    return best;
  }
  /** Zet van de computer: [handindex, vak]. niveau: makkelijk (willekeurig, soms goed), normaal (meeste omdraaien), slim (vooruitdenken). */
  function computerZet(st, niveau, rand) {
    rand = rand || Math.random;
    const z = zetten(st), p = st.beurt;
    if (!z.length) return null;
    if (niveau === 'makkelijk' && rand() < 0.6) return z[Math.floor(rand() * z.length)];
    let best = null, bw = -Infinity;
    const diepte = niveau === 'slim' ? (st.zetten >= 4 ? 9 : 3) : 1;
    for (const [h, v] of z) {
      const k = kopie(st); const r = leg(k, h, v);
      const w = diepte === 1 ? r.om.length * 10 + waarde(k, p) : minimax(k, diepte - 1, p, -Infinity, Infinity);
      const ww = w + rand() * 0.01;
      if (ww > bw) { bw = ww; best = [h, v]; }
    }
    return best;
  }

  const api = { NIVEAUS, KAARTEN, KAART, TEGEN, BUREN, tekst, getallen, handVan, startVerzameling, kracht, beste5, nieuw, leg, klaar, stand, uitslag, kopie, zetten, computerZet, rng };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Hofkaarten = api;
})(typeof window !== 'undefined' ? window : globalThis);
