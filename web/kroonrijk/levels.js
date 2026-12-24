/* Kroonrijk — kaarten maken (altijd dezelfde bij hetzelfde zaadje), de levels van de veldtocht en het losse potje. */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const K = node ? require('./engine.js') : root.Kroonrijk;
  const Pad = node ? require('./pad.js') : root.KPad;
  const R = K.R, S1 = R.TIK;

  // ---------------------------------------------------------------- kaart maken
  function rng(z) { const s = { zaad: z >>> 0 }; return () => K.toeval(s); }
  const vlak = (n, w) => new Array(n * n).fill(w);
  /** Een vlek van k vakjes rond (x, y) die alleen op leeg gras groeit. */
  function vlek(M, r, x, y, k, soort) {
    const rand = [[x, y]]; let gezet = 0, poging = 0;
    while (gezet < k && rand.length && poging++ < k * 12) {
      const [a, b] = rand[Math.floor(r() * rand.length)];
      if (a > 0 && b > 0 && a < M.n - 1 && b < M.n - 1) {
        const i = b * M.n + a;
        if (M.ter[i] === '.' && M.rt[i] === '.' && !M.vrij[i]) { zet(M, i, soort); gezet++; }
      }
      rand.push([a + Math.floor(r() * 3) - 1, b + Math.floor(r() * 3) - 1]);
    }
  }
  function zet(M, i, soort) { if (soort === 'w') M.ter[i] = 'w'; else { M.rt[i] = soort; M.rn[i] = R.BRON[soort].n; } }
  function rivier(M, r, bruggen) {
    const n = M.n, mid = n / 2; let af = 0;
    const lijn = [];
    for (let k = 0; k < n; k++) { af += Math.floor(r() * 3) - 1; af = Math.max(-3, Math.min(3, af)); lijn.push(Math.round(mid + af)); }
    // schuin over de kaart: van linksonder naar rechtsboven, met de spelers aan weerskanten
    for (let k = 0; k < n; k++) for (let d = -1; d <= 1; d++) for (let e = 0; e < 2; e++) { const x = k + e, y = n - 1 - k + (lijn[k] - Math.round(mid)) + d; if (x < n && y >= 0 && y < n) M.ter[y * n + x] = 'w'; }
    const plekken = bruggen === 1 ? [0.5] : [0.24, 0.76];
    for (const q of plekken) { const k = Math.round(n * q); for (let s = -7; s <= 7; s++) for (let b = -1; b <= 1; b++) { const x = k + s + b, y = n - 1 - k + s - b; for (const xx of [x, x + 1]) if (xx >= 0 && y >= 0 && xx < n && y < n) { const i = y * n + xx; if (M.ter[i] === 'w') M.ter[i] = 'b'; M.vrij[i] = 1; } } }
  }
  // rond ieders slot liggen altijd dezelfde spullen, op een plek die past
  const RING = [[-6, 0], [0, -6], [6, 1], [1, 7], [-5, 5], [5, -5], [-5, -5], [6, 6]];
  function start(M, r, x, y) {
    for (let b = y - 5; b <= y + 6; b++) for (let a = x - 5; a <= x + 6; a++) if (a >= 0 && b >= 0 && a < M.n && b < M.n && (a - x - 0.5) * (a - x - 0.5) + (b - y - 0.5) * (b - y - 0.5) < 22) M.vrij[b * M.n + a] = 1;
    const d = Math.floor(r() * 4), soorten = [['b', 6, 0.95], ['g', 4, 1.05], ['s', 3, 1.2], ['t', 22, 1.5], ['t', 18, 1.5]];
    const past = RING.filter(q => x + q[0] * 1.3 > 2 && y + q[1] * 1.3 > 2 && x + q[0] * 1.3 < M.n - 3 && y + q[1] * 1.3 < M.n - 3);
    soorten.forEach((s, k) => { const q = past[(k + d) % past.length]; vlek(M, r, Math.round(x + q[0] * s[2]), Math.round(y + q[1] * s[2]), s[1], s[0]); });
  }
  /** opts: { n, zaad, starts: [[x, y]], water: 'geen' | 'rivier' | 'meren' | 'pas', bruggen, bos,
      open: [[x, y, straal]] = plekken die vrij en bereikbaar moeten zijn } */
  function maakKaart(opts) {
    for (let p = 0; p < 40; p++) { const M = probeer(opts, (opts.zaad + p * 7919) >>> 0); if (M) return M; }
    throw new Error('geen kaart mogelijk');
  }
  function probeer(o, zaad) {
    const n = o.n, r = rng(zaad), M = { n, ter: vlak(n, '.'), rt: vlak(n, '.'), rn: vlak(n, 0), vrij: vlak(n, 0) };
    if (o.water === 'rivier') rivier(M, r, o.bruggen || 2);
    for (const [x, y, s] of o.open || []) for (let b = y - s; b <= y + s; b++) for (let a = x - s; a <= x + s; a++) if (a > 0 && b > 0 && a < n - 1 && b < n - 1) { M.vrij[b * n + a] = 1; if (M.ter[b * n + a] === 'w') M.ter[b * n + a] = '.'; }
    o.starts.forEach(s => start(M, r, s[0], s[1]));
    if (o.water === 'meren') for (let k = 0; k < 4; k++) vlek(M, r, Math.floor(n * (0.25 + r() * 0.5)), Math.floor(n * (0.25 + r() * 0.5)), 26, 'w');
    if (o.water === 'pas') for (let k = 4; k < n - 4; k++) if (Math.abs(k - n / 2) > 4) vlek(M, r, k, n - 1 - k, 5, 't');
    const bos = Math.round(n * n / 130 * (o.bos == null ? 1 : o.bos));
    for (let k = 0; k < bos; k++) vlek(M, r, Math.floor(r() * n), Math.floor(r() * n), 6 + Math.floor(r() * 16), 't');
    for (let k = 0; k < Math.round(n / 9); k++) { const x = 4 + Math.floor(r() * (n - 8)), y = 4 + Math.floor(r() * (n - 8)); vlek(M, r, x, y, 3, k % 3 === 0 ? 's' : k % 3 === 1 ? 'g' : 'b'); }
    for (let k = 0; k < n; k++) for (const i of [k, k * n, k * n + n - 1, (n - 1) * n + k]) if (M.ter[i] === '.' && M.rt[i] === '.') zet(M, i, 't');
    if (!allesBereikbaar(M, o.starts, o.open || [])) return null;
    return { n, ter: M.ter.join(''), rt: M.rt, rn: M.rn, starts: o.starts };
  }
  /** Kun je van het ene slot naar het andere lopen, en liggen alle grondstoffen in de buurt? */
  function allesBereikbaar(M, starts, open) {
    const blok = new Uint8Array(M.n * M.n);
    for (let i = 0; i < blok.length; i++) if (M.ter[i] === 'w' || M.rt[i] !== '.') blok[i] = 1;
    const [ax, ay] = starts[0];
    for (const [x, y] of open) if (!Pad.zoek(blok, M.n, ax, ay, [x, y, x, y], 0).raak) return false;
    for (const [x, y] of starts) {
      if (!Pad.zoek(blok, M.n, ax, ay, [x, y, x, y], 0).raak) return false;
      for (const s of ['b', 'g', 's', 't']) {
        let ok = false;
        for (let b = Math.max(0, y - 11); b < Math.min(M.n, y + 12) && !ok; b++) for (let a = Math.max(0, x - 11); a < Math.min(M.n, x + 12) && !ok; a++) if (M.rt[b * M.n + a] === s) ok = Pad.zoek(blok, M.n, x, y, [a, b, a, b], 1).raak;
        if (!ok) return false;
      }
    }
    return true;
  }

  // ---------------------------------------------------------------- een spel klaarzetten
  function begin(S, p, x, y, knechten) {
    K.gebouw(S, p, 'slot', x - 1, y - 1, true);
    for (let k = 0; k < knechten; k++) K.eenheid(S, p, 'knecht', x - 1 + (k % 5) * 0.9, y + 2.6 + Math.floor(k / 5) * 0.8);
  }
  /** Kisten, een wilde eenhoorn en een draak op zijn goud: ver van ieders slot, wel te bereiken. */
  function geheimen(S, starts, g) {
    const n = S.n, r = () => K.toeval(S), vrij = (x, y) => x > 1 && y > 1 && x < n - 2 && y < n - 2 && !S._.blok[y * n + x] && !S._.geb[y * n + x] && S.ter[y * n + x] === '.';
    const ver = (x, y) => Math.min(...starts.map(s => Math.sqrt((s[0] - x) * (s[0] - x) + (s[1] - y) * (s[1] - y)))), haalbaar = (x, y) => Pad.zoek(S._.blok, n, starts[0][0], starts[0][1] + 3, [x, y, x, y], 0).raak;
    const zoek = (min, waarde) => { let best = null, bw = -1e9; for (let k = 0; k < 90; k++) { const x = 2 + Math.floor(r() * (n - 4)), y = 2 + Math.floor(r() * (n - 4)); if (!vrij(x, y) || ver(x, y) < min) continue; const w = waarde ? waarde(x, y) : r(); if (w > bw && haalbaar(x, y)) { bw = w; best = [x, y]; } } return best; };
    if (g.draak) {
      const q = Array.isArray(g.draak) ? g.draak : zoek(12, (x, y) => ver(x, y) + Math.abs((x + y) - n) * 0.1 + Math.abs(x - y) * 0.25 + [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(d => vrij(x + d[0], y + d[1])).length * 3);
      if (q) { K.eenheid(S, S.sp.length - 1, 'draak', q[0] + 0.5, q[1] + 0.5); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1]]) if (vrij(q[0] + a, q[1] + b)) { const i = (q[1] + b) * n + q[0] + a; S.rt[i] = 'g'; S.rn[i] = 800; S._.blok[i] = 1; } }
    }
    if (g.eenhoorn) { const q = Array.isArray(g.eenhoorn) ? g.eenhoorn : zoek(9); if (q) K.vondst(S, 'eenhoorn', q[0], q[1]); }
    for (let k = 0; k < (g.kisten || 0); k++) { const q = zoek(7, (x, y) => r() * 8 + Math.min(9, ...S.vd.map(v => Math.abs(v.x - x) + Math.abs(v.y - y)))); if (q) K.vondst(S, 'kist', q[0], q[1]); }
  }
  /** Een kamp van de vijand: soldaten, gebouwen en soms een muur eromheen. */
  function kamp(S, k) {
    for (const [t, dx, dy] of k.geb || []) K.gebouw(S, 1, t, k.x + dx, k.y + dy, true);
    if (k.muur) for (let b = -k.muur; b <= k.muur; b++) for (let a = -k.muur; a <= k.muur; a++) if (Math.max(Math.abs(a), Math.abs(b)) === k.muur) { const i = (k.y + b) * S.n + k.x + a; S.rt[i] = '.'; if (S.ter[i] === '.' && !S._.geb[i]) K.gebouw(S, 1, a === 0 && b === k.muur ? 'poort' : 'muur', k.x + a, k.y + b, true); }
    let nr = 0; for (const t in k.wat) for (let q = 0; q < k.wat[t]; q++) { const v = K.vrijeVak(S, 1, k.x + (nr % 3) - 1, k.y + Math.floor(nr / 3) % 3 - 1); nr++; if (v) K.eenheid(S, 1, t, v[0] + 0.5, v[1] + 0.5); }
  }
  const D = {                                                             // doelen
    haal: (r, n, tip) => ({ s: 'haal', r, n, tip }), knechten: (n, tip) => ({ s: 'eenheid', t: 'knecht', n, tip }), gebouw: (t, n, tip) => ({ s: 'gebouw', t, n, tip }),
    leger: (n, tip) => ({ s: 'leger', n, tip }), versla: (p, tip) => ({ s: 'versla', p, tip }), volhouden: (sec, tip) => ({ s: 'volhouden', n: sec, tip }), tijdperk: (n, tip) => ({ s: 'tijdperk', n, tip }),
    kisten: (n, tip) => ({ s: 'kisten', n, tip }), vind: (t, tip) => ({ s: 'vind', t, tip }), thuis: (t, tip) => ({ s: 'thuis', t, tip }), breng: (t, x, y, tip) => ({ s: 'breng', t, x, y, tip }), draken: (n, tip) => ({ s: 'draken', n, tip })
  };
  // ster: de tweede ster binnen `tijd` seconden, de derde als je hooguit `weg` mensen en gebouwen verliest
  const LEVELS = [
    {
      naam: 'Een nieuw landgoed', e: '🏡', minuten: 6, ster: { tijd: 360, weg: 0 },
      verhaal: 'De Royal Lounge krijgt een eigen landgoed, midden in het groen. Er staat alleen een slot en er zijn vier hofknechten. Aan jou om er een rijk van te maken.',
      kaart: { n: 34, zaad: 251, starts: [[15, 16]], water: 'geen', bos: 0.8 }, spelers: [{ volk: 'hof', v: 150, h: 120 }], knechten: 4,
      doelen: [D.haal('v', 60, 'Tik op een hofknecht (of op 🧺) en daarna op een bessenstruik.'), D.haal('h', 80, 'Stuur een paar knechten naar het bos: tik op een knecht en dan op een boom.'),
        D.knechten(8, 'Tik op je slot en leid hofknechten op. Dat kost voedsel.'), D.gebouw('huis', 1, 'Kies een knecht, tik op 🔨 Bouwen en zet een huis neer. Zonder huizen past er niemand bij.'),
        D.gebouw('kazerne', 1, 'Bouw een kazerne. Met meer knechten tegelijk gaat het sneller.'), D.leger(3, 'Tik op de kazerne en leid drie soldaten op.')]
    },
    {
      naam: 'Rovers bij de poort', e: '🐀', minuten: 8, ster: { tijd: 485, weg: 8 },
      verhaal: 'Molratten hebben je bessen geroken. Ze komen in groepjes uit het bos. Houd je slot acht minuten overeind.',
      kaart: { n: 36, zaad: 52, starts: [[17, 17]], water: 'geen' }, spelers: [{ volk: 'hof', v: 250, h: 250, g: 120 }, { volk: 'mol' }], knechten: 6,
      golven: [[110, { hellebaardier: 2 }], [180, { gardist: 3 }], [250, { gardist: 3, hellebaardier: 3 }], [315, { gardist: 4, schutter: 3 }], [370, { gardist: 5, schutter: 4 }], [420, { gardist: 6, hellebaardier: 4, schutter: 4 }]],
      doelen: [D.volhouden(480, 'Bouw snel een kazerne of schietbaan. De molratten komen van alle kanten.')]
    },
    {
      naam: 'De verdwenen eenhoorn', e: '🦄', minuten: 8, ster: { tijd: 420, weg: 2 }, wr: true,
      verhaal: 'De eenhoorn van de koning is weggelopen naar het wilde woud. Ga hem zoeken en neem onderweg de schatkisten mee. Maar loop zachtjes: ergens slaapt een draak op zijn goud.',
      kaart: { n: 40, zaad: 31, starts: [[9, 30]], water: 'meren', open: [[30, 9, 2], [23, 15, 2]] }, spelers: [{ volk: 'hof', v: 200, h: 150 }, { volk: 'wild' }], knechten: 5, erbij: { hellebaardier: 2, schutter: 1 },
      geheim: { kisten: 6, eenhoorn: [30, 9], draak: [23, 15] },
      doelen: [D.kisten(4, 'Loop met een soldaat het donker in. Kisten pak je op door erheen te lopen.'), D.vind('eenhoorn', 'Hij is ver weg, aan de andere kant van het bos. Loop met een boog om de draak heen.')]
    },
    {
      naam: 'De Molratkoning', e: '🤴', minuten: 14, ster: { tijd: 900, weg: 40 }, wr: true,
      verhaal: 'Koning Knor heeft aan de overkant van de rivier zijn eigen slot gebouwd. Er zijn twee bruggen. Steek over en gooi het omver.',
      kaart: { n: 42, zaad: 7, starts: [[9, 9], [32, 32]], water: 'rivier', bruggen: 2 }, spelers: [{ volk: 'hof', v: 250, h: 250, g: 100 }, { volk: 'mol', ai: 'makkelijk' }], knechten: 6, geheim: { kisten: 3 },
      doelen: [D.versla(1, 'Maak een leger, tik op ⚔️ en stuur het naar het slot van de ander. Gardisten zijn goed tegen gebouwen.')]
    },
    {
      naam: 'De karavaan', e: '🛞', minuten: 10, ster: { tijd: 660, weg: 6 }, wr: true, verlies: 'koets', verliesZin: 'De koets is verloren',
      verhaal: 'De koninklijke koets moet naar de overkant van de rivier. De molratten weten het ook: op drie plekken liggen ze op de loer. Ruim eerst de weg vrij en rijd dan pas.',
      kaart: { n: 44, zaad: 17, starts: [[8, 8]], water: 'rivier', bruggen: 1, open: [[17, 16, 2], [28, 27, 2], [35, 35, 3]] }, spelers: [{ volk: 'hof', v: 300, h: 250, g: 200 }, { volk: 'mol' }], knechten: 6, erbij: { gardist: 3, koets: 1 }, geheim: { kisten: 3 },
      kampen: [{ x: 17, y: 16, wat: { hellebaardier: 3 } }, { x: 28, y: 27, wat: { gardist: 3, schutter: 3 } }, { x: 34, y: 34, wat: { gardist: 4, schutter: 3 } }],
      doelen: [D.breng('koets', 36, 36, 'De koets doet alleen wat jij zegt. Stuur je leger vooruit en breng hem daarna naar de vlag.')]
    },
    {
      naam: 'Het Zwarte Hof', e: '🖤', minuten: 18, ster: { tijd: 1080, weg: 60 }, wr: true,
      verhaal: 'Achter het grote woud ligt het Zwarte Hof, met ridders en spionnen die op jouw kroon uit zijn. Bereik de Kasteeltijd en versla ze.',
      kaart: { n: 46, zaad: 23, starts: [[10, 35], [35, 10]], water: 'pas' }, spelers: [{ volk: 'hof' }, { volk: 'zwart', ai: 'normaal' }, { volk: 'wild' }], knechten: 5, geheim: { kisten: 4, eenhoorn: true, draak: true },
      doelen: [D.tijdperk(2, 'Bouw een kazerne of schietbaan, tik op je slot en kies Kasteeltijd. Dan kun je ook een held oproepen.'), D.versla(1, 'Hellebaardiers houden ridders tegen. Muren en torens beschermen je slot.')]
    },
    {
      naam: 'Bevrijd de Tovenares', e: '🧙‍♀️', minuten: 13, ster: { tijd: 840, weg: 20 }, wr: true, verlies: 'tovenares', verliesZin: 'De Tovenares is gevallen',
      verhaal: 'De Tovenares zit gevangen in een fort van het Zwarte Hof. De muren zijn dik, maar niet dik genoeg voor een stormram. Haal haar eruit en breng haar veilig naar huis.',
      kaart: { n: 44, zaad: 64, starts: [[8, 35]], water: 'geen', open: [[33, 11, 6]] }, spelers: [{ volk: 'hof', v: 600, h: 700, g: 400, s: 200, tijdperk: 3, geenHeld: true }, { volk: 'zwart', tijdperk: 2 }], knechten: 9, erbij: { gardist: 3, schutter: 3 }, klaar: [['huis', -5, -3], ['huis', -5, 2], ['kazerne', 4, -5]], geheim: { kisten: 3 },
      kampen: [{ x: 33, y: 11, muur: 5, geb: [['toren', -4, 4], ['toren', 4, 4], ['toren', -4, -4]], wat: { gardist: 5, schutter: 5, hellebaardier: 3, ridder: 2 }, gevangene: 'tovenares' }],
      doelen: [D.vind('tovenares', 'Bouw een werkplaats voor stormrammen of katapulten. Loop daarna met een soldaat naar haar toe.'), D.thuis('tovenares', 'Breng haar naar je slot. Haar kracht ✨ geneest je leger onderweg.')]
    },
    {
      naam: 'De Drakenberg', e: '🐲', minuten: 14, ster: { tijd: 840, weg: 35 }, wr: true,
      verhaal: 'Twee draken hebben de goudmijnen van het rijk bezet. Intussen proberen de molratten van de verwarring te profiteren. Versla de draken: hun goud is voor jou.',
      kaart: { n: 44, zaad: 77, starts: [[10, 22]], water: 'meren', open: [[33, 11, 2], [33, 33, 2]] }, spelers: [{ volk: 'hof', v: 300, h: 300, g: 200 }, { volk: 'mol' }, { volk: 'wild' }], knechten: 7, geheim: { kisten: 4, draak: [33, 11] }, draken: [[33, 33]],
      golven: [[200, { hellebaardier: 3 }], [330, { gardist: 3, schutter: 2 }], [470, { ridder: 2, schutter: 3 }], [620, { gardist: 4, schutter: 4 }], [780, { ridder: 4, gardist: 4 }], [940, { ridder: 5, schutter: 6 }]],
      doelen: [D.draken(2, 'Kom met minstens tien soldaten, liefst schutters, en een held. Zijn vuur raakt iedereen op een kluitje.')]
    },
    {
      naam: 'De langste nacht', e: '🌑', minuten: 10, ster: { tijd: 605, weg: 15 }, wr: 'nacht',
      verhaal: 'Het is de langste nacht van het jaar en het Zwarte Hof komt met alles wat het heeft. Bouw muren, zet torens en houd het tien minuten vol tot de zon opkomt.',
      kaart: { n: 40, zaad: 12, starts: [[19, 19]], water: 'geen' }, spelers: [{ volk: 'hof', v: 450, h: 500, g: 300, s: 450, tijdperk: 2 }, { volk: 'zwart', tijdperk: 3 }], knechten: 10, klaar: [['huis', -6, -2], ['huis', -6, 2], ['kazerne', 4, -5], ['schietbaan', 4, 3]],
      golven: [[100, { hellebaardier: 4 }], [170, { gardist: 4, schutter: 2 }], [240, { ridder: 4 }], [305, { gardist: 5, schutter: 4, stormram: 1 }], [370, { ridder: 5, kruisboog: 3 }], [430, { gardist: 7, stormram: 2, katapult: 1 }], [485, { ridder: 6, kruisboog: 5 }], [535, { gardist: 8, ridder: 5, katapult: 2, stormram: 2 }]],
      doelen: [D.volhouden(600, 'Muren houden ze tegen terwijl je torens schieten. Laat een poort open voor je eigen mensen.')]
    },
    {
      naam: 'De Laatste Kroon', e: '👑', minuten: 22, ster: { tijd: 1320, weg: 90 }, wr: true,
      verhaal: 'De Molratten en het Zwarte Hof willen allebei de laatste kroon. Ze zijn ook elkaars vijand, maar reken er niet op dat ze jou vergeten.',
      kaart: { n: 50, zaad: 90, starts: [[24, 40], [9, 10], [40, 10]], water: 'meren' }, spelers: [{ volk: 'hof', v: 500, h: 500, g: 300 }, { volk: 'mol', ai: 'normaal' }, { volk: 'zwart', ai: 'normaal' }, { volk: 'wild' }], knechten: 6, geheim: { kisten: 5, eenhoorn: true, draak: true },
      doelen: [D.versla(1, 'Kijk wie van de twee zwak staat en pak die eerst.'), D.versla(2, 'Alleen het Zwarte Hof is nog over.')]
    }
  ];
  const MATEN = { klein: { naam: 'Klein', n: 36 }, normaal: { naam: 'Normaal', n: 44 }, groot: { naam: 'Groot', n: 54 } };
  const LAND = { rivier: { naam: 'Rivier', e: '🌉' }, meren: { naam: 'Meren', e: '💧' }, geen: { naam: 'Weiland', e: '🌿' }, pas: { naam: 'Woud', e: '🌲' } };

  function maakLevel(nr) {
    const L = LEVELS[nr], kaart = maakKaart(L.kaart), g = L.geheim || {}, [sx, sy] = L.kaart.starts[0];
    const S = K.nieuw(kaart, L.spelers, { zaad: 100 + nr, wr: L.wr, lvl: { nr, sterk: null, gedaan: L.doelen.map(() => false), golf: 0 } });
    L.kaart.starts.forEach((s, p) => begin(S, p, s[0], s[1], p ? 5 : L.knechten));
    for (const [t, dx, dy] of L.klaar || []) { ruim(S, sx + dx, sy + dy, R.GEBOUW[t].w); K.gebouw(S, 0, t, sx + dx, sy + dy, true); }
    for (const t in L.erbij || {}) for (let k = 0; k < L.erbij[t]; k++) { const v = K.vrijeVak(S, 0, sx + 3 + k, sy + 3); K.eenheid(S, 0, t, v[0] + 0.5, v[1] + 0.5); }
    for (const k of L.kampen || []) { kamp(S, k); if (k.gevangene) K.vondst(S, 'gevangene', k.x, k.y, { t: k.gevangene }); }
    geheimen(S, L.kaart.starts, g); for (const d of L.draken || []) geheimen(S, L.kaart.starts, { draak: d });
    return K.bereid(S);
  }
  function ruim(S, x, y, w) { for (let b = y; b < y + w; b++) for (let a = x; a < x + w; a++) { const i = b * S.n + a; if (S.rt[i] !== '.') { S.rt[i] = '.'; S._.blok[i] = 0; } } }
  /** Los potje: { maat, land, niveau, tegen (1 of 2), volk, weer, zaad } */
  function maakVrij(o) {
    const n = MATEN[o.maat].n, a = 9, b = n - 10, t = o.tegen === 2 ? 2 : 1, volk = ['hof', 'mol', 'zwart'].includes(o.volk) ? o.volk : 'hof';
    const land = t === 2 && (o.land === 'rivier' || o.land === 'pas') ? 'meren' : o.land;
    const starts = t === 2 ? [[Math.floor(n / 2), b], [a, a], [b, a]] : [[a, a], [b, b]];
    const kaart = maakKaart({ n, zaad: o.zaad, starts, water: land }), anderen = ['mol', 'zwart', 'hof'].filter(v => v !== volk); if (o.zaad % 2) anderen.reverse();
    const spelers = [{ volk }]; for (let k = 0; k < t; k++) spelers.push({ volk: anderen[k], ai: o.niveau });
    const S = K.nieuw(kaart, spelers.concat([{ volk: 'wild' }]), { zaad: o.zaad, wr: o.weer !== false, lvl: { nr: -1, sterk: o.niveau, gedaan: spelers.slice(1).map(() => false), golf: 0, vrij: o } });
    starts.forEach((s, p) => begin(S, p, s[0], s[1], 5));
    geheimen(S, starts, { kisten: Math.round(n / 9), eenhoorn: true, draak: true });
    return K.bereid(S);
  }
  /** Potje tegen een ander met twee telefoons. o = { volk: [host, gast], maat, land, weer, zaad } */
  function maakNet(o) {
    const n = MATEN[o.maat].n, starts = [[9, 9], [n - 10, n - 10]], kaart = maakKaart({ n, zaad: o.zaad, starts, water: o.land });
    const S = K.nieuw(kaart, [{ volk: o.volk[0] }, { volk: o.volk[1] }, { volk: 'wild' }], { zaad: o.zaad, wr: o.weer !== false, lvl: { nr: -1, net: true, sterk: 'normaal', gedaan: [false], golf: 0, vrij: o } });
    starts.forEach((s, p) => begin(S, p, s[0], s[1], 5)); geheimen(S, starts, { kisten: Math.round(n / 9), eenhoorn: true, draak: true }); return K.bereid(S);
  }
  /** Twee telefoons: het spel is uit zodra een van de twee verslagen is. */
  function regieNet(S, ik) { if (!S.uit && (S.sp[0].uit || S.sp[1].uit)) S.uit = { w: !S.sp[ik].uit, t: S.t }; }
  const doelenVan = S => (S.lvl.nr >= 0 ? LEVELS[S.lvl.nr].doelen : S.sp.map((sp, i) => (i !== S._.ik && !sp.wild ? D.versla(i, 'Verover het slot van de ander.') : null)).filter(Boolean));
  /** Sterren na een gewonnen level: 1 voor winnen, 1 voor de tijd, 1 voor weinig verlies. */
  function sterren(S) { const L = LEVELS[S.lvl.nr]; if (!L || !S.uit || !S.uit.w) return 0; return 1 + (S.uit.t / S1 <= L.ster.tijd ? 1 : 0) + (S.sp[0].tel.weg <= L.ster.weg ? 1 : 0); }
  const sterZinnen = L => ['Haal het level', 'Binnen ' + Math.floor(L.ster.tijd / 60) + ':' + String(L.ster.tijd % 60).padStart(2, '0'), L.ster.weg ? 'Verlies er hooguit ' + L.ster.weg : 'Verlies niemand'];

  /** Hoe ver is dit doel? [nu, nodig] */
  function voortgang(S, d) {
    const mij = t => S.e.filter(e => e.p === 0 && t(e)).length;
    switch (d.s) {
      case 'haal': return [Math.min(d.n, S.sp[0].tel[d.r]), d.n];
      case 'eenheid': return [Math.min(d.n, mij(e => e.k === 'u' && e.t === d.t)), d.n];
      case 'gebouw': return [Math.min(d.n, mij(e => e.k === 'g' && e.t === d.t && e.af < 0)), d.n];
      case 'leger': return [Math.min(d.n, mij(e => e.k === 'u' && e.t !== 'knecht')), d.n];
      case 'tijdperk': return [Math.min(d.n, S.sp[0].tijdperk) - 1, d.n - 1];
      case 'volhouden': return [Math.min(d.n, Math.floor(S.t / S1)), d.n];
      case 'kisten': return [Math.min(d.n, S.sp[0].tel.kist), d.n];
      case 'vind': return [mij(e => e.t === d.t) ? 1 : 0, 1];
      case 'thuis': { const s = S.e.find(e => e.p === 0 && e.t === 'slot'); return [s && mij(e => e.t === d.t && K.afst(e.x, e.y, s) < 3) ? 1 : 0, 1]; }
      case 'breng': return [mij(e => e.t === d.t && Math.abs(e.x - d.x - 0.5) < 2.2 && Math.abs(e.y - d.y - 0.5) < 2.2) ? 1 : 0, 1];
      case 'draken': return [d.n - S.e.filter(e => e.t === 'draak').length, d.n];
      default: return [S.sp[d.p].uit ? 1 : 0, 1];
    }
  }
  function doelTekst(S, d) {
    const [nu, n] = voortgang(S, d), tel = ' (' + nu + '/' + n + ')';
    switch (d.s) {
      case 'haal': return 'Verzamel ' + n + ' ' + R.STOF[d.r].naam + tel;
      case 'eenheid': return 'Zorg voor ' + n + ' hofknechten' + tel;
      case 'gebouw': return 'Bouw een ' + R.GEBOUW[d.t].naam.toLowerCase();
      case 'leger': return 'Leid ' + n + ' soldaten op' + tel;
      case 'tijdperk': return 'Bereik de ' + R.TIJDPERK[d.n].naam;
      case 'volhouden': return 'Houd nog ' + Math.floor((n - nu) / 60) + ':' + String((n - nu) % 60).padStart(2, '0') + ' vol';
      case 'kisten': return 'Vind ' + n + ' schatkisten' + tel;
      case 'vind': return d.t === 'eenhoorn' ? 'Vind de eenhoorn' : 'Bevrijd de Tovenares';
      case 'thuis': return 'Breng ' + (d.t === 'tovenares' ? 'de Tovenares' : 'hem') + ' naar je slot';
      case 'breng': return 'Breng de koets naar de vlag';
      case 'draken': return 'Versla de draken' + tel;
      default: return 'Verwoest het slot van ' + R.VOLK[S.sp[d.p].volk].naam.replace(/^(De|Het) /, m => m.toLowerCase());
    }
  }
  /** Golven vijanden, doelen en winst of verlies; roep dit na elke rekenstap aan. */
  function regie(S) {
    if (S.uit) return;
    if (S.sp[0].uit) { S.uit = { w: false, t: S.t }; return; }
    if (S.t % S1) return;
    const L = S.lvl.nr >= 0 ? LEVELS[S.lvl.nr] : null, sec = S.t / S1;
    if (L && L.golven && S.lvl.golf < L.golven.length && sec >= L.golven[S.lvl.golf][0]) golf(S, L.golven[S.lvl.golf++][1]);
    if (L && L.golven && sec % 10 === 0) stuurRovers(S);
    doelenVan(S).forEach((d, i) => { if (S.lvl.gedaan[i]) return; const [nu, n] = voortgang(S, d); if (nu >= n) { S.lvl.gedaan[i] = true; S._.ev.push({ s: 'doel', i }); } });
    if (L && L.verlies) { const er = S.e.some(e => e.p === 0 && e.t === L.verlies); if (er) S.lvl.had = true; else if (S.lvl.had && !S.lvl.gedaan.every(Boolean)) { S.uit = { w: false, t: S.t, zin: L.verliesZin }; return; } }
    if (S.lvl.gedaan.every(Boolean)) S.uit = { w: true, t: S.t };
  }
  function stuurRovers(S) {
    const slot = S.e.find(e => e.p === 0 && e.t === 'slot'), ids = S.e.filter(e => e.p === 1 && e.k === 'u' && e.o.s === 'niets' && !(e.dans > S.t)).map(e => e.id);
    if (slot && ids.length) K.doe(S, 1, { c: 'ga', ids, x: slot.x + 1.5, y: slot.y + 3.5, aanval: true });
  }
  function golf(S, wat) {
    const n = S.n, slot = S.e.find(e => e.p === 0 && e.t === 'slot'), r = () => K.toeval(S);
    let plek = null;
    for (let k = 0; k < 200 && !plek; k++) {
      const a = 2 + Math.floor(r() * (n - 4)), kant = Math.floor(r() * 4), x = kant === 0 ? 2 : kant === 1 ? n - 3 : a, y = kant === 2 ? 2 : kant === 3 ? n - 3 : a;
      if (!S._.blok[y * n + x] && !S._.zie[y * n + x] && Pad.zoek(S._.blok, n, x, y, [slot.x, slot.y, slot.x + 2, slot.y + 2], 1).raak) plek = [x, y];
    }
    if (!plek) return;
    const ids = [];
    for (const t in wat) for (let k = 0; k < wat[t]; k++) ids.push(K.eenheid(S, 1, t, plek[0] + 0.3 + r() * 0.4, plek[1] + 0.3 + r() * 0.4).id);
    K.doe(S, 1, { c: 'ga', ids, x: slot.x + 1.5, y: slot.y + 3.5, aanval: true });
    S._.ev.push({ s: 'golf', x: plek[0], y: plek[1] });
  }

  const api = { LEVELS, MATEN, LAND, maakKaart, maakLevel, maakVrij, maakNet, regieNet, doelenVan, sterren, sterZinnen, voortgang, doelTekst, regie };
  if (node) module.exports = api; else root.KLevels = api;
})(typeof window !== 'undefined' ? window : globalThis);
