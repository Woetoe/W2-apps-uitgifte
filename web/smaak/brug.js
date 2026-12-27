/* W2 Apps — brug tussen Bierkeuze, Smaakmatrix, Recepten en Weekmenu: welke ingrediënten zitten er in een gerecht,
   en de adressen waarmee het ene onderdeel het gerecht aan het andere doorgeeft.
   Laden na smaak/data.js en smaak/matrix.js (voor ids en erbij); de adressen werken ook zonder. */
(function (root) {
  'use strict';
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  /** Gerechten waarvan de naam niet zegt wat erin zit. Eigen, ruwe indeling: alleen de smaakmakers. */
  const GERECHT = [
    [/hamburger|burger/, 'rund ui'], [/sparerib/, 'varken honing'], [/pulled pork/, 'varken paprikapoeder'], [/stoofvlees|stoverij|hachee|stoof/, 'rund ui laurier'],
    [/sate/, 'kip pinda'], [/chicken wing|kippenvleugel/, 'kip chili'], [/schnitzel/, 'varken citroen'], [/shoarma|kebab|gyros/, 'lam komijn knoflook'],
    [/bbq|barbecue|mixed grill/, 'rund paprikapoeder'], [/carpaccio|tartaar/, 'rund parmezaan'], [/charcuterie|tapas/, 'ham olijf'], [/friet|patat/, 'aardappel mayonaise'],
    [/stamppot/, 'aardappel spek'], [/rendang/, 'rund kokos'], [/keshi yena/, 'kip goudse'], [/kibbeling|fish chips|fish and chips/, 'kabeljauw citroen'],
    [/gerookte vis/, 'makreel dille'], [/sushi/, 'rijst zalm wasabi'], [/ceviche/, 'kabeljauw limoen'], [/pizza|margherita/, 'tomaat mozzarella'],
    [/spaghetti|bolognese|lasagne/, 'tomaat rund'], [/carbonara/, 'ei spek parmezaan'], [/pesto/, 'basilicum parmezaan'], [/curry/, 'kokos kerrie'], [/thais/, 'kokos citroengras'],
    [/chinees|wok/, 'sojasaus gember'], [/roti/, 'kip kerrie aardappel'], [/mexicaans|taco|burrito|enchilada/, 'maïs chili limoen'], [/marokkaans|midden oosten|tajine/, 'lam komijn'],
    [/kaasfondue|raclette|fondue/, 'goudse aardappel'], [/uiensoep/, 'ui goudse'], [/chocolade|brownie/, 'chocolade'], [/tiramisu/, 'mascarpone koffie'], [/speculaas|kruidkoek/, 'kaneel']
  ];
  const MAX = 4;
  const VOLG = ['vlees', 'vis', 'groente', 'zuivel', 'fruit', 'overig', 'graan', 'noot', 'kruid', 'specerij'];
  const NIET_HOOFD = new Set(['zwartepeper', 'olijfolie', 'suiker', 'azijn', 'boter', 'bier', 'rodewijn', 'wittewijn', 'cider', 'sherry', 'rum']);
  const VERVANGER = new Set(['seitan', 'tofu', 'tempeh']);
  /** Alle herkende ingrediënten in een stukje tekst. Een woord telt één keer: "bosui" is geen ui. */
  function uitTekst(SM, tekst) {
    let t = ' ' + norm(tekst) + ' ';
    const kand = SM.ING.flatMap(i => [i.naam, i.id].concat(i.ook || []).map(w => [norm(w), i.id])).filter(([w]) => w.length >= 2).sort((a, b) => b[0].length - a[0].length);
    const uit = [];
    for (const [w, id] of kand) {
      const re = new RegExp(' ' + w + '(en|s|jes|tjes)? ');
      const m = re.exec(t);
      if (!m) continue;
      if (!uit.some(x => x.id === id)) uit.push({ id, op: m.index });
      t = t.slice(0, m.index) + ' ' + '#'.repeat(m[0].length - 2) + ' ' + t.slice(m.index + m[0].length);
    }
    return uit.sort((a, b) => a.op - b.op).map(x => x.id);
  }
  /** De smaakmakers van een gerecht (hooguit vier): eerst wat in de naam staat, dan het gerecht zelf, dan de ingrediënten. */
  function ids(SM, naam, ingr) {
    const n = norm(naam), g = GERECHT.find(([re]) => re.test(n));
    const uitNaam = uitTekst(SM, naam), uitGerecht = g ? g[1].split(' ') : [];
    const uitIngr = [...new Set([].concat(ingr || []).flatMap(r => uitTekst(SM, r)))].sort((a, b) => VOLG.indexOf(SM.BY[a].groep) - VOLG.indexOf(SM.BY[b].groep));
    const mag = id => SM.BY[id] && (!NIET_HOOFD.has(id) || uitNaam.includes(id));
    const bekend = uitIngr.length ? uitGerecht.filter(id => uitIngr.includes(id)) : uitGerecht;   // staat het recept erbij, dan niet raden
    return [...new Set(uitNaam.concat(bekend, uitIngr))].filter(mag).slice(0, MAX);
  }
  /** Wat past er nog bij: [{id, naam, e, p, heb}], wat je in huis hebt eerst. Het hoofdingrediënt telt het zwaarst:
      daar moet het "sterk" bij passen, en met de rest mag het niet botsen. */
  function erbij(SM, lijst, heb, n) {
    const in_ = new Set(heb || []);
    const vlees = id => ['vlees', 'vis'].includes(SM.BY[id].groep), dubbel = id => vlees(lijst[0]) && (vlees(id) || VERVANGER.has(id));   // geen vlees bij vlees
    const rest = lijst.slice(1), l = SM.bij(lijst[0]).filter(x => x.niveau >= 2 && !dubbel(x.b) && !NIET_HOOFD.has(x.b) && !lijst.includes(x.b)).map(x => {
      const ps = rest.map(id => SM.paar(id, x.b)), gem = ps.length ? ps.reduce((s, y) => s + y.p, 0) / ps.length : x.p;
      return { id: x.b, naam: SM.BY[x.b].naam, e: SM.BY[x.b].e, p: Math.round(x.p * 0.6 + gem * 0.4), heb: in_.has(x.b), botst: ps.some(y => y.botst) };
    }).filter(x => !x.botst).sort((a, b) => b.p - a.p);
    const huis = l.filter(x => x.heb).slice(0, 3);
    return huis.concat(l.filter(x => !x.heb)).slice(0, n || 5);
  }
  /** Wat er in de Voorraadkast staat, als ingrediënten van de Smaakmatrix. */
  const inHuis = (SM, items) => [...new Set((items || []).filter(it => it && it.aantal > 0 && it.cat !== 'bier').map(it => SM.herken(it.naam)).filter(Boolean))];

  // ---------------------------------------------------------------- adressen (vanuit een onderdeel, dus met ../)
  const q = encodeURIComponent;
  const naarBier = (gerecht, ingr) => '../bier/index.html#gerecht=' + q(String(gerecht || '').slice(0, 120)) + (ingr && ingr.length ? '&ing=' + q([].concat(ingr).join('. ').slice(0, 1200)) : '');
  const naarRestaurant = naam => '../bier/index.html#restaurant=' + q(String(naam || '').slice(0, 80));
  const naarSmaak = (lijst, gerecht) => '../smaak/index.html#i=' + lijst.map(q).join(',') + (gerecht ? '&gerecht=' + q(String(gerecht).slice(0, 120)) : '');
  /** '#a=1&b=2' → { a: '1', b: '2' }; een kapot stukje wordt overgeslagen. */
  function lees(hash) {
    const uit = {};
    String(hash || '').replace(/^#/, '').split('&').forEach(s => { const i = s.indexOf('='); if (i > 0) try { uit[s.slice(0, i)] = decodeURIComponent(s.slice(i + 1)); } catch (e) { /* kapot adres: overslaan */ } });
    return uit;
  }
  const api = { ids, uitTekst, erbij, inHuis, naarBier, naarRestaurant, naarSmaak, lees, GERECHT };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2Brug = api;
})(typeof window !== 'undefined' ? window : globalThis);
