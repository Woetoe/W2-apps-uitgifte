/* W2 Apps — judo: exameneisen 1e, 2e en 3e dan.
   Bron: JBN, Vaardigheidseisen Danexamen Judo, Nationale Graden Commissie Judo, versie 4-11-2023 (door Wouter aangeleverd).
   In de app kun je alles zelf aanvullen of weghalen.
   Een onderdeel: { id, blok: tachi|ne|kata|regel, naam, uitleg, items: [{ n, sub?, vrij?, richt? }], trek? }
   - sleutel van een item = id + ':' + n, gelijk voor elke dan: je stand en opmerkingen gaan mee naar de volgende dan
   - vrij: zelf in te vullen (bv. je eigen combinatie) · richt: aantal richtingen dat je moet laten zien
   - trek: hoeveel de examinator er bij een proefexamen uit trekt ({ sub: aantal } = per soort) */
(function (root) {
  'use strict';
  const NAGE_NO_KATA = [
    ['Serie 1 · te-waza', 'uki-otoshi, seoi-nage, kata-guruma'],
    ['Serie 2 · koshi-waza', 'uki-goshi, harai-goshi, tsurikomi-goshi'],
    ['Serie 3 · ashi-waza', 'okuri-ashi-barai, sasae-tsurikomi-ashi, uchi-mata'],
    ['Serie 4 · ma-sutemi-waza', 'tomoe-nage, ura-nage, sumi-gaeshi'],
    ['Serie 5 · yoko-sutemi-waza', 'yoko-gake, yoko-guruma, uki-waza']
  ];
  const KATAME_NO_KATA = [
    ['Osae-komi-waza', 'kesa-gatame, kata-gatame, kami-shiho-gatame, yoko-shiho-gatame, kuzure-kami-shiho-gatame'],
    ['Shime-waza', 'kata-juji-jime, hadaka-jime, okuri-eri-jime, kataha-jime, gyaku-juji-jime'],
    ['Kansetsu-waza', 'ude-garami, ude-hishigi-juji-gatame, ude-hishigi-ude-gatame, ude-hishigi-hiza-gatame, ashi-garami']
  ];
  const t = (list, extra) => list.map(n => ({ n, ...extra }));
  const tel = (n, a, sub) => Array.from({ length: a }, (_, i) => ({ n: n + ' ' + (i + 1), sub, vrij: true }));

  // ------------------------------------------------------------------ kata
  const kataItems = series => [{ n: 'Opening en groet' }]
    .concat(...series.map(([serie, w]) => w.split(', ').map(n => ({ n, sub: serie }))))
    .concat([{ n: 'Afsluiting en groet' }]);
  const NT = van => ({ id: 'nage-tori', blok: 'kata', naam: 'Nage-no-kata als tori', uitleg: van === 3 ? 'De eerste 3 series, elke worp rechts en links.' : 'Alle 5 series, elke worp rechts en links.', items: kataItems(NAGE_NO_KATA.slice(0, van)) });
  const NU = (a, b) => ({ id: 'nage-uke', blok: 'kata', naam: 'Nage-no-kata als uke', uitleg: `Serie ${a + 1} t/m ${b}.`, items: kataItems(NAGE_NO_KATA.slice(a, b)) });
  const KT = { id: 'katame-tori', blok: 'kata', naam: 'Katame-no-kata als tori', uitleg: 'Alle 15 technieken: houdgrepen, verwurgingen en klemmen.', items: kataItems(KATAME_NO_KATA) };
  const KU = { id: 'katame-uke', blok: 'kata', naam: 'Katame-no-kata als uke', uitleg: 'Met drie echte pogingen om los te komen per techniek.', items: kataItems(KATAME_NO_KATA) };

  /** Keuzes per dan: welke kata loop je? '' = vrijstelling. Elke keuze heeft een lijst onderdelen. */
  const KATA = {
    dan1: { uitleg: 'Je laat één kata zien. Met 100 wedstrijdpunten ben je vrijgesteld van kata.', keuzes: [
      { id: 'nage', naam: 'Nage-no-kata, serie 1 t/m 3', delen: [NT(3)] },
      { id: 'katame', naam: 'Katame-no-kata', delen: [KT] },
      { id: 'vrij', naam: 'Vrijgesteld (100 punten)', delen: [] }] },
    dan2: { uitleg: 'Je laat twee kata zien: nage-no-kata als tori is verplicht, de tweede kies je. Met 100 wedstrijdpunten vervalt de tweede.', keuzes: [
      { id: 'katame', naam: 'Nage-no-kata + katame-no-kata als tori', delen: [NT(5), KT] },
      { id: 'uke', naam: 'Nage-no-kata + nage-no-kata als uke (serie 1 t/m 3)', delen: [NT(5), NU(0, 3)] },
      { id: 'vrij', naam: 'Alleen nage-no-kata als tori (100 punten)', delen: [NT(5)] }] },
    dan3: { uitleg: 'Je laat drie kata zien. Met 100 wedstrijdpunten vervalt nage-no-kata als uke. Boven de 50 kies je de derde kata zelf.', keuzes: [
      { id: 'uke', naam: 'Nage + katame als tori, en nage als uke (serie 4 en 5)', delen: [NT(5), KT, NU(3, 5)] },
      { id: 'katameuke', naam: '50+: nage + katame als tori, en katame als uke', delen: [NT(5), KT, KU] },
      { id: 'vrij', naam: 'Alleen nage en katame als tori (100 punten)', delen: [NT(5), KT] }] }
  };

  // ------------------------------------------------------------------ tachi-waza en ne-waza
  const TE = ['ippon-seoi-nage', 'morote-seoi-nage', 'tai-otoshi', 'kata-guruma', 'morote-gari', 'sukui-nage'];
  const KOSHI = ['uki-goshi', 'o-goshi', 'koshi-guruma', 'tsurikomi-goshi', 'harai-goshi', 'tsuri-goshi', 'ushiro-goshi', 'utsuri-goshi'];
  const ASHI = ['de-ashi-barai', 'hiza-guruma', 'sasae-tsurikomi-ashi', 'o-soto-gari', 'o-uchi-gari', 'ko-uchi-gari', 'okuri-ashi-barai', 'uchi-mata',
    'harai-tsurikomi-ashi', 'ko-soto-gari', 'ko-soto-gake', 'ashi-guruma', 'o-guruma'];
  const MA = ['tomoe-nage', 'sumi-gaeshi', 'ura-nage'];
  const YOKO = ['yoko-tomoe-nage', 'tani-otoshi', 'uki-waza', 'yoko-otoshi', 'yoko-guruma', 'yoko-gake'];
  const OSAE = ['kesa-gatame', 'yoko-shiho-gatame', 'tate-shiho-gatame', 'kami-shiho-gatame', 'kata-gatame'];
  const SHIME = ['kata-juji-jime', 'nami-juji-jime', 'gyaku-juji-jime', 'hadaka-jime', 'okuri-eri-jime', 'kataha-jime', 'katate-jime', 'morote-jime', 'tsukomi-jime'];
  const KAN = ['ude-garami', 'ude-hishigi-juji-gatame', 'ude-hishigi-ude-gatame', 'ude-hishigi-hiza-gatame', 'ude-hishigi-waki-gatame', 'ude-hishigi-hara-gatame'];
  const SITU = ['vanuit nage-waza', 'uke in rugligging (passeren)', 'uke in bokzit', 'uke in buikligging', 'tori in bokzit', 'tori in rugligging'];

  /** Aantallen per dan: hoeveel technieken uit elke lijst, hoeveel er gevraagd worden, en de tekst uit het document. */
  const MAAT = [null,
    { te: [4, 2], koshi: [7, 4], ashi: [8, 6], ma: [2, 1], yoko: [2, 1], osae: 4, bevrijd: [1, 2], shime: 6, sankaku: 3, kan: 3, hiki: 3,
      osaeT: 'Je laat er zelf 2 zien vanuit situationeel ne-waza. De examinator kiest er nog maximaal 3; de situatie kies je zelf.', osaeTrek: 3,
      shimeT: 'Je laat er zelf 3 zien. De examinator kiest er nog 2; de situatie kies je zelf.', shimeTrek: 2,
      kanT: 'Je laat 3 armklemmen zien vanuit situationeel ne-waza.', kanTrek: 3, start: 0 },
    { te: [5, 3], koshi: [8, 5], ashi: [9, 7], ma: [3, 2], yoko: [4, 2], osae: 5, bevrijd: [2, 3], shime: 7, sankaku: 4, kan: 4, hiki: 4,
      osaeT: 'De examinator kiest 3 houdgrepen; de situatie kies je zelf. Daarna kiest hij 2 startposities en jij de houdgreep.', osaeTrek: 3,
      shimeT: 'De examinator kiest 3 verwurgingen; de situatie kies je zelf. Daarna kiest hij 2 startposities en jij de verwurging.', shimeTrek: 3,
      kanT: 'De examinator kiest 2 armklemmen; de situatie kies je zelf. Daarna kiest hij 2 startposities en jij de armklem.', kanTrek: 2, start: 2 },
    { te: [6, 4], koshi: [8, 6], ashi: [13, 8], ma: [3, 2], yoko: [6, 4], osae: 5, bevrijd: [2, 4], shime: 9, sankaku: 5, kan: 6, hiki: 5,
      osaeT: 'De examinator kiest 5 houdgrepen én de startpositie.', osaeTrek: 5,
      shimeT: 'De examinator kiest 6 verwurgingen én de startpositie.', shimeTrek: 6,
      kanT: 'De examinator kiest 5 armklemmen én de startpositie.', kanTrek: 5, start: 'alles' }];

  function tachi(d, m) {
    const richting = d === 1 ? 'Uit 1 richting of richtingsverandering' : `Uit ${d} richtingen of richtingsveranderingen`;
    const worp = (id, naam, lijst, [n, vraag], extra) => ({ id, blok: 'tachi', naam, trek: vraag, uitleg: `De examinator vraagt er maximaal ${vraag}. ${richting}, soms ook links.${extra || ''}`, items: t(lijst.slice(0, n), { richt: d }) });
    const combi = d === 1 ? [
      { id: 'renraku', naam: 'Renraku-waza (combinaties)', uitleg: '3 combinaties naar keuze, ontstaan uit blokkeren, verzet of ontsnappen.', items: tel('Combinatie', 3) },
      { id: 'kaeshi', naam: 'Kaeshi-waza (overnames)', uitleg: '3 overnames naar keuze. In het JBN-document heet dit gaeshi-waza.', items: tel('Overname', 3) }
    ] : [
      { id: 'renraku', naam: 'Renraku-waza (combinaties)', uitleg: `${d === 2 ? 3 : 6} combinaties, ontstaan uit blokkeren, verzet of ontsnappen uit een echte aanval.`,
        items: [].concat(tel('Voorwaarts', d - 1, 'combinatie op een voorwaartse worp'), tel('Achterwaarts', d - 1, 'combinatie op een achterwaartse worp'), tel('Rechts-links', d - 1, 'van een rechter naar een linker worp of andersom')) },
      { id: 'kaeshi', naam: 'Kaeshi-waza (overnames)', uitleg: `${d === 2 ? 4 : 6} overnames. In het JBN-document heet dit gaeshi-waza.`,
        items: [].concat(tel('Op voorwaarts', d, 'overname op een voorwaartse worp'), tel('Op achterwaarts', d, 'overname op een achterwaartse worp')) },
      { id: 'inter', naam: 'Interactief judo', uitleg: `Geef antwoord op wat uke doet, en laat ${d === 2 ? 'één techniek in 2' : 'twee technieken in 3'} verschillende pakkingen zien.`,
        items: [{ n: 'Duwende uke', sub: 'passende techniek', vrij: true }, { n: 'Trekkende uke', sub: 'passende techniek', vrij: true }]
          .concat(d === 3 ? [{ n: 'Uke pakt met één hand', sub: 'passende techniek', vrij: true }] : [])
          .concat([{ n: 'Kumi-kata: techniek naar keuze', sub: `in ${d} verschillende pakkingen`, vrij: true }])
          .concat(d === 3 ? [{ n: 'Kumi-kata: tweede techniek', sub: 'in 3 verschillende pakkingen', vrij: true }] : []) }
    ];
    return [
      { id: 'yaku-tachi', blok: 'tachi', naam: 'Yaku-soku-geiko (staand)', uitleg: 'Hiermee begint het examen: worpen naar eigen keuze, in beweging en in diverse richtingen.', items: [{ n: 'Eigen serie worpen in beweging', vrij: true }] },
      worp('te', 'Te-waza (armworpen)', TE, m.te), worp('koshi', 'Koshi-waza (heupworpen)', KOSHI, m.koshi), worp('ashi', 'Ashi-waza (beenworpen)', ASHI, m.ashi, ' Uchi-mata mag ook als koshi-waza.'),
      { id: 'sutemi', blok: 'tachi', naam: 'Sutemi-waza (offerworpen)', trek: { 'ma-sutemi': m.ma[1], 'yoko-sutemi': m.yoko[1] }, uitleg: `De examinator vraagt er ${m.ma[1]} recht achterover (ma-sutemi) en ${m.yoko[1]} zijwaarts (yoko-sutemi). Mag in één richting.`,
        items: t(MA.slice(0, m.ma[0]), { sub: 'ma-sutemi' }).concat(t(YOKO.slice(0, m.yoko[0]), { sub: 'yoko-sutemi' })) },
      ...combi.map(x => ({ blok: 'tachi', ...x })),
      { id: 'hikikomi', blok: 'tachi', naam: 'Hikikomi-waza (naar de grond brengen)', uitleg: `${m.hiki} technieken naar keuze om uke mee de grond in te nemen. Mag in één richting. In het JBN-document: hikomi-waza.`, items: tel('Hikikomi-waza', m.hiki) }
    ];
  }
  function newaza(d, m) {
    return [
      { id: 'yaku-ne', blok: 'ne', naam: 'Yaku-soku-geiko (grond)', uitleg: 'Eigen serie op de grond, in beweging.', items: [{ n: 'Eigen serie op de grond', vrij: true }] },
      { id: 'situ', blok: 'ne', naam: 'De 6 basissituaties', uitleg: 'Elke techniek op de grond begint vanuit één van deze situaties. Je moet ze alle zes laten zien.', items: t(SITU, { vrij: true }) },
      { id: 'osae', blok: 'ne', naam: 'Osae-komi-waza (houdgrepen)', trek: m.osaeTrek, start: m.start, uitleg: m.osaeT + ' Van elke houdgreep ook één variatie.', items: t(OSAE.slice(0, m.osae), { sub: 'basis + 1 variatie' }) },
      { id: 'bevrijd', blok: 'ne', naam: 'Bevrijden uit houdgrepen', trek: m.bevrijd[1], uitleg: `${m.bevrijd[0] === 1 ? 'Eén bevrijding' : 'Twee bevrijdingen'} per houdgreep. De examinator kiest ${m.bevrijd[1]} houdgrepen.`,
        items: OSAE.slice(0, m.osae).map(n => ({ n: 'uit ' + n, sub: m.bevrijd[0] === 1 ? '1 manier' : '2 manieren', vrij: true })) },
      { id: 'shime', blok: 'ne', naam: 'Shime-waza (verwurgingen)', trek: m.shimeTrek, start: m.start, uitleg: m.shimeT, items: t(SHIME.slice(0, m.shime)).concat([{ n: 'sankaku-jime', sub: `in het JBN-document staat hier (${m.sankaku})`, vrij: true }]) },
      { id: 'kansetsu', blok: 'ne', naam: 'Kansetsu-waza (armklemmen)', trek: m.kanTrek, start: m.start, uitleg: m.kanT, items: t(KAN.slice(0, m.kan)) }
    ];
  }
  const REGEL = { id: 'regel', blok: 'regel', naam: 'Geregeld', uitleg: 'Minstens 3 jaar JBN-lid. Vraag je examen op tijd aan via Mijn JBN.',
    items: t(['Examen aangevraagd', 'Danexamenregistratie', 'Bondspaspoort', 'Geldige JBN-pas', 'Uke afgesproken', 'Wedstrijdpunten bijgehouden']) };

  const PROGRAMMAS = {};
  [1, 2, 3].forEach(d => {
    PROGRAMMAS['dan' + d] = { naam: d + 'e dan', kort: d === 1 ? '1e dan (zwarte band)' : d + 'e dan', bron: 'JBN vaardigheidseisen danexamen judo, versie 4 november 2023',
      delen: [...tachi(d, MAAT[d]), ...newaza(d, MAAT[d]), REGEL] };
  });
  const BLOKKEN = { tachi: 'Tachi-waza', ne: 'Ne-waza', kata: 'Kata', regel: 'Regelen' };
  const STATUS = [
    { id: 0, naam: 'Nog niet', kleur: 'var(--line)' },
    { id: 1, naam: 'Oefenen', kleur: '#ffc83d' },
    { id: 2, naam: 'Zit erin', kleur: '#5ee07a' },
    { id: 3, naam: 'Sterk', kleur: '#5b9bff' }
  ];

  /** De gekozen kata (of de eerste van de lijst). */
  const kataKeuze = (dan, id) => { const l = KATA[dan].keuzes; return l.find(k => k.id === id) || l[0]; };
  /** Alle onderdelen van een dan, met de gekozen kata, eigen onderdelen en eigen items, zonder wat verborgen is. */
  function delenVan(data) {
    const dan = PROGRAMMAS[data.programma] ? data.programma : 'dan2', extra = data.extra || {}, weg = data.weg || {};
    const vast = PROGRAMMAS[dan].delen, kata = kataKeuze(dan, (data.kata || {})[dan]).delen;
    const eigen = (data.eigen || []).map(e => ({ ...e, eigen: true, uitleg: e.uitleg || '', items: [] }));
    const volg = ['tachi', 'ne', 'kata', 'regel'];
    return [...vast, ...kata, ...eigen].map((d, i) => ({ d, i })).sort((a, b) => volg.indexOf(a.d.blok) - volg.indexOf(b.d.blok) || a.i - b.i)
      .map(({ d }) => ({ ...d, items: d.items.concat((extra[d.id] || []).map(x => ({ ...x, extra: true }))).filter(it => !weg[d.id + ':' + it.n]) }))
      .filter(d => !weg['deel:' + d.id]);
  }

  // ------------------------------------------------------------------ oude gegevens (versie 1: alleen 2e dan) omzetten
  function oudeSleutels() {
    const m = {};
    const serie = (voor, series, deel) => series.forEach(([s, w]) => { m['kata:' + voor + s] = w.split(', ').map(n => deel + ':' + n); });
    serie('Nage-no-kata (tori) · ', NAGE_NO_KATA, 'nage-tori');
    serie('Keuze: katame-no-kata (tori) · ', KATAME_NO_KATA, 'katame-tori');
    serie('Of keuze: nage-no-kata als uke · ', NAGE_NO_KATA.slice(0, 3), 'nage-uke');
    ['Voorwaarts 1', 'Achterwaarts 1', 'Rechts-links 1'].forEach((n, i) => { m['combi:Renraku-waza ' + (i + 1)] = ['renraku:' + n]; });
    ['Op voorwaarts 1', 'Op voorwaarts 2', 'Op achterwaarts 1', 'Op achterwaarts 2'].forEach((n, i) => { m['combi:Kaeshi-waza ' + (i + 1)] = ['kaeshi:' + n]; });
    [1, 2, 3, 4].forEach(i => { m['combi:Hikikomi-waza ' + i] = ['hikikomi:Hikikomi-waza ' + i]; });
    return m;
  }
  /** Zet de gegevens van de oude judoplanner om; er gaat niets verloren. Mag vaker draaien. */
  function migreer(data) {
    if (data.v >= 2) return data;
    const m = oudeSleutels(), naar = k => m[k] || [k.replace(/^combi:/, 'renraku:')];
    ['status', 'geoefend', 'weg'].forEach(veld => {
      const nieuw = {};
      Object.entries(data[veld] || {}).forEach(([k, v]) => naar(k).forEach(x => { nieuw[x] = v; }));
      data[veld] = nieuw;
    });
    data.opm = data.opm || {};
    Object.entries(data.notities || {}).forEach(([k, tekst]) => { const x = naar(k)[0]; if (tekst) (data.opm[x] = data.opm[x] || []).push({ t: tekst, d: '' }); });
    data.notities = {};
    data.extra = data.extra || {};
    if (data.extra.combi) { data.extra.renraku = (data.extra.renraku || []).concat(data.extra.combi); delete data.extra.combi; }
    // Onder het oude kopje Kata kon je zelf iets toevoegen: dat wordt een eigen onderdeel.
    if (data.extra.kata && data.extra.kata.length) data.eigen = (data.eigen || []).concat([{ id: 'kata', blok: 'kata', naam: 'Kata: zelf toegevoegd' }]);
    (data.log || []).forEach(l => { if (l) l.items = [...new Set([].concat(...(l.items || []).map(naar)))]; });
    data.v = 2;
    return data;
  }

  /** Proefexamen: trekt technieken zoals de examinator dat doet. rnd = toeval (test). */
  function trek(delen, rnd) {
    rnd = rnd || Math.random;
    const schud = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const situs = ((delen.find(d => d.id === 'situ') || {}).items || []).map(x => x.n);
    let zak = [];
    const situ = () => { if (!situs.length) return ''; if (!zak.length) zak = schud(situs); return zak.pop(); };
    return delen.filter(d => d.blok !== 'regel' && d.id !== 'situ' && d.items.length).map(d => {
      let items = d.items;
      if (typeof d.trek === 'number') items = schud(items).slice(0, d.trek);
      else if (d.trek) items = [].concat(...Object.entries(d.trek).map(([s, n]) => schud(d.items.filter(i => i.sub === s)).slice(0, n)));
      const uit = items.map(it => ({ k: d.id + ':' + it.n, n: it.n, sub: d.start === 'alles' ? 'start: ' + situ() : d.blok === 'kata' || it.vrij ? it.sub || '' : '' }));
      if (typeof d.start === 'number') for (let i = 0; i < d.start; i++) uit.push({ k: '', n: 'Eigen keuze', sub: 'start: ' + situ() });
      return { id: d.id, naam: d.naam, blok: d.blok, items: uit };
    });
  }

  const api = { PROGRAMMAS, STATUS, BLOKKEN, KATA, NAGE_NO_KATA, KATAME_NO_KATA, kataKeuze, delenVan, migreer, trek };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JudoEisen = api;
})(typeof window !== 'undefined' ? window : globalThis);
