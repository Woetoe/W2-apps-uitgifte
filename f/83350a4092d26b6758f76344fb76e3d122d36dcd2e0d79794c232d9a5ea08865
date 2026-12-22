/* W2 Apps — gekke avatars voor iedereen (eerst alleen in Woordbord, nu gedeeld: Woordbord, dagelijkse challenges,
   highscores). Een avatar is een object met per onderdeel een keuze; getekend als SVG van 100×100.

   window.W2AVATAR = { OPT, KLEUR, GROEPEN, NAMEN, fix, random, chaos, robot, svg, code, uitCode, editor }
   - fix(av)        maakt elk (ook oud Woordbord-)object compleet en geldig
   - svg(av, maat)  tekent hem
   - code(av)       korte tekst (± 25 tekens) om mee te sturen of in de highscores te zetten; uitCode(tekst) → av
   - editor(el, av, opties) zet de avatar-maker in el (tabbladen, voorbeelden, kleuren, Verras me, Chaos)

   Werkt ook in node (tests): module.exports. */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ keuzes
  // Vormen (id's): de oude Woordbord-id's blijven bestaan, zodat oude avatars er hetzelfde uitzien.
  const OPT = {
    hoofd: ['rond', 'ei', 'blok', 'robot', 'peer', 'alien', 'aardappel', 'kat', 'elf', 'beer', 'spook', 'monster'],
    eyes: ['dots', 'happy', 'big', 'sleepy', 'wink', 'shades', 'robot', 'anime', 'cycloop', 'drie', 'googly', 'spiraal', 'hartjes', 'sterren', 'boos', 'huil', 'laser', 'slang', 'dollar', 'dood', 'scheel', 'lui'],
    brauw: ['geen', 'normaal', 'boos', 'verbaasd', 'mono', 'borstel', 'schuin'],
    neus: ['geen', 'stip', 'knop', 'groot', 'varken', 'clown', 'pinokkio', 'wortel', 'snavel', 'haak'],
    mouth: ['smile', 'grin', 'o', 'tongue', 'flat', 'fangs', 'mustache', 'vampier', 'beugel', 'kus', 'kauwgom', 'tandloos', 'rits', 'knaag', 'schreeuw', 'grijns', 'sip', 'regenboog', 'vuur'],
    baard: ['geen', 'stoppels', 'sik', 'vol', 'tovenaar', 'bakkebaard', 'viking', 'krulsnor', 'fumanchu', 'kerstman', 'potlood', 'kinband', 'walrus'],
    hair: ['none', 'short', 'long', 'curly', 'mohawk', 'bun', 'afro', 'stekels', 'staartjes', 'mullet', 'dreads', 'scheiding', 'vlammen', 'kuif', 'pot', 'punk', 'glans', 'eenhaar'],
    hoed: ['geen', 'cap', 'beanie', 'crown', 'horns', 'antenna', 'hogehoed', 'cowboy', 'tovenaar', 'feest', 'viking', 'piraat', 'kok', 'propeller', 'aureool', 'eenhoorn', 'kattenoren', 'konijn', 'pion', 'judoband', 'sombrero', 'afstudeer', 'tiara', 'koptelefoon', 'pan', 'vis', 'taart', 'bloemen'],
    bril: ['geen', 'rond', 'nerd', 'zonnebril', 'piloot', 'monocle', 'drieD', 'hart', 'ster', 'ski', 'ooglapje', 'vr', 'duik', 'vizier'],
    kleding: ['geen', 'tshirt', 'judogi', 'pak', 'hawaii', 'cape', 'hoodie', 'smoking', 'sport', 'kersttrui', 'harnas', 'labjas', 'regenjas'],
    acc: ['none', 'blush', 'freckles', 'litteken', 'sterretje', 'oorbellen', 'neusring', 'pleister', 'moedervlek', 'oorlogsverf', 'glitter', 'zweet', 'bloem'],
    maatje: ['geen', 'papegaai', 'kat', 'kikker', 'eend', 'hamster', 'slak', 'octopus', 'draak', 'poep', 'spook', 'ufo', 'eenhoorn'],
    fx: ['geen', 'sterren', 'vlammen', 'hartjes', 'zzz', 'bliksem', 'muziek', 'bubbels', 'confetti', 'regenwolk', 'stinkwolk', 'aura', 'regenboog'],
    patroon: ['effen', 'strepen', 'stippen', 'sterren', 'ruit', 'stralen', 'golven', 'ruimte', 'verloop']
  };
  // Kleuren: de eerste stukken zijn precies de oude Woordbord-kleuren.
  const KLEUR = {
    bg: ['#ff6b5b', '#ffb703', '#2ec4b6', '#3a86ff', '#8338ec', '#ff4fa3', '#06d6a0', '#5c677d', '#e9c46a', '#1d3557', '#ff9f1c', '#cdb4db', '#0b0f1a', '#e63946', '#80ed99', '#fefae0'],
    skin: ['#f9d7b9', '#e9b48a', '#c68a5e', '#8d5a3b', '#5b3a26', '#9be08a', '#a9c8ff', '#d6d6de', '#ffe0bd', '#ff9de2', '#c99bff', '#ffd23f', '#ff6b5b', '#5ce1e6', '#ffffff', '#7a8c5a'],
    hc: ['#2b1d14', '#6b4226', '#c68642', '#f1c27d', '#d1495b', '#8d99ae', '#f8f9fa', '#3a86ff', '#ff4fa3', '#06d6a0', '#8338ec', '#ff9f1c', '#111111', '#e63946', '#80ed99', 'regenboog'],
    bc: ['#2b1d14', '#6b4226', '#c68642', '#f1c27d', '#d1495b', '#8d99ae', '#f8f9fa', '#3a86ff', '#ff4fa3', '#06d6a0', '#8338ec', '#ff9f1c', '#111111', '#e63946', '#80ed99', 'regenboog'],
    ec: ['#3a86ff', '#2b9348', '#8d5a3b', '#8338ec', '#e63946', '#ffb703', '#06d6a0', '#111111', '#ff4fa3', '#5ce1e6'],
    gc: ['#24160f', '#e63946', '#3a86ff', '#ffc83d', '#ff4fa3', '#f8f9fa', '#06d6a0', '#8338ec', '#ff9f1c', 'regenboog'],
    hk: ['#e63946', '#3a86ff', '#2b2d42', '#06d6a0', '#ffb703', '#8338ec', '#ff4fa3', '#f8f9fa', '#8d5a3b', '#ff9f1c', '#2b1d14', '#6b4226', '#c68642', '#f1c27d', '#d1495b', '#8d99ae', 'regenboog'],
    kk: ['#e63946', '#3a86ff', '#2b2d42', '#06d6a0', '#ffb703', '#8338ec', '#ff4fa3', '#f8f9fa', '#8d5a3b', '#ff9f1c', '#1d3557', '#111111', 'regenboog']
  };
  const KEYS = ['hoofd', 'skin', 'eyes', 'ec', 'brauw', 'neus', 'mouth', 'baard', 'bc', 'hair', 'hc', 'hoed', 'hk', 'bril', 'gc', 'kleding', 'kk', 'acc', 'maatje', 'fx', 'bg', 'patroon'];
  const lijst = k => OPT[k] || KLEUR[k];

  const NAMEN = {
    rond: 'Rond', ei: 'Ei', blok: 'Blok', robot: 'Robot', peer: 'Peer', alien: 'Alien', aardappel: 'Aardappel', kat: 'Kat', elf: 'Elf', beer: 'Beer', spook: 'Spook', monster: 'Monster',
    dots: 'Stipjes', happy: 'Blij', big: 'Groot', sleepy: 'Slaperig', wink: 'Knipoog', shades: 'Cool', anime: 'Anime', cycloop: 'Cycloop', drie: 'Drie ogen', googly: 'Wiebelogen', spiraal: 'Gehypnotiseerd',
    hartjes: 'Verliefd', sterren: 'Sterren', boos: 'Boos', huil: 'Huilen', laser: 'Laser', slang: 'Slang', dollar: 'Geld', dood: 'K.O.', scheel: 'Scheel', lui: 'Lui',
    geen: 'Geen', none: 'Geen', normaal: 'Normaal', verbaasd: 'Verbaasd', mono: 'Monobrauw', borstel: 'Borstelig', schuin: 'Schurk',
    stip: 'Stip', knop: 'Knopje', groot: 'Groot', varken: 'Varken', clown: 'Clown', pinokkio: 'Pinokkio', wortel: 'Sneeuwpop', snavel: 'Snavel', haak: 'Haakneus',
    smile: 'Lach', grin: 'Grijns', o: 'Oh!', tongue: 'Tong', flat: 'Recht', fangs: 'Tandjes', mustache: 'Snor', vampier: 'Vampier', beugel: 'Beugel', kus: 'Kus', kauwgom: 'Kauwgom',
    tandloos: 'Tandloos', rits: 'Rits', knaag: 'Knaagtanden', schreeuw: 'Schreeuw', grijns: 'Scheve lach', sip: 'Sip', regenboog: 'Regenboog', vuur: 'Vuurspuwer',
    stoppels: 'Stoppels', sik: 'Sik', vol: 'Volle baard', tovenaar: 'Tovenaar', bakkebaard: 'Bakkebaarden', viking: 'Viking', krulsnor: 'Krulsnor', fumanchu: 'Hangsnor', kerstman: 'Kerstman',
    potlood: 'Potloodsnor', kinband: 'Kinbandje', walrus: 'Walrus',
    short: 'Kort', long: 'Lang', curly: 'Krullen', mohawk: 'Hanenkam', bun: 'Knotje', afro: 'Afro', stekels: 'Stekels', staartjes: 'Staartjes', mullet: 'Matje', dreads: 'Dreads', scheiding: 'Scheiding',
    vlammen: 'Vlammen', kuif: 'Kuif', pot: 'Pothaar', punk: 'Punk', glans: 'Kaal & glanzend', eenhaar: 'Eén haar',
    cap: 'Pet', beanie: 'Muts', crown: 'Kroon', horns: 'Hoorns', antenna: 'Antenne', hogehoed: 'Hoge hoed', cowboy: 'Cowboy', feest: 'Feesthoed', piraat: 'Piraat', kok: 'Koksmuts',
    propeller: 'Propeller', aureool: 'Aureool', eenhoorn: 'Eenhoorn', kattenoren: 'Kattenoren', konijn: 'Konijnenoren', pion: 'Pion', judoband: 'Judoband', sombrero: 'Sombrero',
    afstudeer: 'Afstudeerhoed', tiara: 'Tiara', koptelefoon: 'Koptelefoon', pan: 'Koekenpan', vis: 'Vis', taart: 'Taart', bloemen: 'Bloemenkrans',
    nerd: 'Nerd', zonnebril: 'Zonnebril', piloot: 'Piloot', monocle: 'Monocle', drieD: '3D-bril', hart: 'Hartjes', ster: 'Sterren', ski: 'Skibril', ooglapje: 'Ooglapje', vr: 'VR-bril', duik: 'Duikbril', vizier: 'Vizier',
    tshirt: 'T-shirt', judogi: 'Judopak', pak: 'Pak', hawaii: 'Hawaii', cape: 'Superheld', hoodie: 'Hoodie', smoking: 'Smoking', sport: 'Sportshirt', kersttrui: 'Kersttrui', harnas: 'Harnas', labjas: 'Labjas', regenjas: 'Regenjas',
    blush: 'Blosjes', freckles: 'Sproetjes', litteken: 'Litteken', sterretje: 'Sterretje', oorbellen: 'Oorbellen', neusring: 'Neusring', pleister: 'Pleister', moedervlek: 'Moedervlek',
    oorlogsverf: 'Oorlogsverf', glitter: 'Glitter', zweet: 'Zweetdruppel', bloem: 'Bloem',
    papegaai: 'Papegaai', kikker: 'Kikker', eend: 'Badeend', hamster: 'Hamster', slak: 'Slak', octopus: 'Octopus', draak: 'Draakje', poep: 'Drolletje', ufo: 'Ufo',
    zzz: 'Slaap', bliksem: 'Bliksem', muziek: 'Muziek', bubbels: 'Bubbels', confetti: 'Confetti', regenwolk: 'Regenwolk', stinkwolk: 'Stinkwolk', aura: 'Aura',
    effen: 'Effen', strepen: 'Strepen', stippen: 'Stippen', ruit: 'Ruit', stralen: 'Stralen', golven: 'Golven', ruimte: 'Ruimte', verloop: 'Verloop'
  };

  // Tabbladen in de maker: [titel, vorm-sleutel, kleur-sleutel(s)]
  const GROEPEN = [
    { t: 'Hoofd', k: 'hoofd', c: ['skin'], ct: ['Huidskleur'] },
    { t: 'Ogen', k: 'eyes', c: ['ec'], ct: ['Oogkleur'] },
    { t: 'Wenkbrauwen', k: 'brauw' },
    { t: 'Neus', k: 'neus' },
    { t: 'Mond', k: 'mouth' },
    { t: 'Baard', k: 'baard', c: ['bc'], ct: ['Baardkleur'] },
    { t: 'Haar', k: 'hair', c: ['hc'], ct: ['Haarkleur'] },
    { t: 'Hoed', k: 'hoed', c: ['hk'], ct: ['Kleur hoed'] },
    { t: 'Bril', k: 'bril', c: ['gc'], ct: ['Kleur montuur'] },
    { t: 'Kleding', k: 'kleding', c: ['kk'], ct: ['Kleur'] },
    { t: 'Extra', k: 'acc' },
    { t: 'Maatje', k: 'maatje' },
    { t: 'Effect', k: 'fx' },
    { t: 'Achtergrond', k: 'patroon', c: ['bg'], ct: ['Kleur'] }
  ];

  const STANDAARD = { hoofd: 'rond', skin: KLEUR.skin[0], eyes: 'dots', ec: KLEUR.ec[0], brauw: 'geen', neus: 'geen', mouth: 'smile', baard: 'geen', bc: KLEUR.bc[1],
    hair: 'short', hc: KLEUR.hc[1], hoed: 'geen', hk: KLEUR.hk[0], bril: 'geen', gc: KLEUR.gc[0], kleding: 'geen', kk: KLEUR.kk[9], acc: 'none', maatje: 'geen', fx: 'geen', bg: KLEUR.bg[3], patroon: 'effen' };
  const OUDE_HOEDEN = ['cap', 'beanie', 'crown', 'horns', 'antenna'];

  /** Elk object (ook een oude Woordbord-avatar of rommel) → compleet en geldig. */
  function fix(av) {
    const a = Object.assign({}, av && typeof av === 'object' ? av : {});
    // oud Woordbord: hoeden zaten bij het haar, de bril bij "extra", de robot zat in de ogen
    if (a.hoed == null && OUDE_HOEDEN.includes(a.hair)) { a.hoed = a.hair; a.hair = 'none'; if (a.hk == null && a.hc) a.hk = a.hc; }
    if (a.bril == null && a.acc === 'glasses') { a.bril = 'rond'; a.acc = 'none'; }
    if (a.hoofd == null && a.eyes === 'robot') a.hoofd = 'robot';
    const uit = {};
    for (const k of KEYS) {
      const L = lijst(k), v = a[k];
      if (L.includes(v)) uit[k] = v;
      else if (k === 'hk' && KLEUR.hc.includes(v)) uit[k] = v;   // oude hoeden in haarkleur
      else uit[k] = STANDAARD[k];
    }
    if (!KLEUR.hk.includes(uit.hk)) uit.hk = STANDAARD.hk;
    return uit;
  }

  // ------------------------------------------------------------------ toeval
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const kans = p => Math.random() < p;
  const geenOf = (k, p) => (kans(p) ? pick(OPT[k].slice(1)) : OPT[k][0]);
  /** Een leuke, niet te volle avatar. */
  function random() {
    const av = {};
    for (const k of KEYS) av[k] = pick(lijst(k));
    av.hoofd = kans(0.55) ? 'rond' : pick(OPT.hoofd);
    av.skin = kans(0.6) ? pick(KLEUR.skin.slice(0, 5).concat(KLEUR.skin.slice(8, 9))) : pick(KLEUR.skin);
    av.brauw = geenOf('brauw', 0.5); av.neus = geenOf('neus', 0.45); av.baard = geenOf('baard', 0.3);
    av.hoed = geenOf('hoed', 0.35); av.bril = geenOf('bril', 0.3); av.kleding = geenOf('kleding', 0.7);
    av.acc = geenOf('acc', 0.35); av.maatje = geenOf('maatje', 0.25); av.fx = geenOf('fx', 0.2); av.patroon = geenOf('patroon', 0.4);
    if (av.hoofd === 'robot') { av.eyes = 'robot'; av.skin = '#d6d6de'; }
    return fix(av);
  }
  /** Alles tegelijk aan: zo gek als het kan. */
  function chaos() {
    const av = {};
    for (const k of KEYS) av[k] = OPT[k] ? pick(OPT[k].slice(1)) : pick(KLEUR[k]);
    av.hoofd = pick(OPT.hoofd); av.eyes = pick(OPT.eyes); av.mouth = pick(OPT.mouth); av.hair = pick(OPT.hair.slice(1));
    return fix(av);
  }
  function robot(level) {
    const bg = { easy: '#06d6a0', normal: '#3a86ff', strong: '#8338ec' }[level] || '#5c677d';
    return fix({ hoofd: 'robot', bg, skin: '#d6d6de', eyes: 'robot', mouth: level === 'strong' ? 'grin' : 'flat', hair: 'none', hoed: 'antenna', hk: level === 'strong' ? '#ff4fa3' : '#ffb703', acc: 'none' });
  }

  // ------------------------------------------------------------------ korte code
  const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
  /** Avatar → korte tekst, bv. "a1" + één teken per onderdeel. */
  function code(av) {
    const a = fix(av);
    return 'a1' + KEYS.map(k => B36[Math.max(0, lijst(k).indexOf(a[k]))]).join('');
  }
  function uitCode(t) {
    t = String(t || '');
    if (t.slice(0, 2) !== 'a1') return fix(null);
    const av = {};
    KEYS.forEach((k, i) => { const n = B36.indexOf(t[2 + i]); if (n >= 0 && n < lijst(k).length) av[k] = lijst(k)[n]; });
    return fix(av);
  }

  // ------------------------------------------------------------------ tekenen
  let teller = 0;
  const INK = '#24160f';
  const RB = ['#ff4d4d', '#ff9f1c', '#ffd23f', '#3ddc84', '#3a86ff', '#8338ec'];
  // vorm van het hoofd: pad, en hoe ver de bovenkant van het ronde hoofd (y 28) afwijkt
  const HOOFD = {
    rond: { d: '<circle cx="50" cy="57" r="29"/>', top: 0 },
    ei: { d: '<ellipse cx="50" cy="56" rx="26" ry="32"/>', top: -4 },
    blok: { d: '<rect x="21" y="28" width="58" height="58" rx="6"/>', top: 0 },
    robot: { d: '<rect x="22" y="28" width="56" height="54" rx="14"/>', top: 0 },
    peer: { d: '<path d="M50 30c-11 0-18 8-19 17-1 6-10 12-10 22 0 11 13 18 29 18s29-7 29-18c0-10-9-16-10-22-1-9-8-17-19-17z"/>', top: 2 },
    alien: { d: '<path d="M50 18c-22 0-33 14-33 30 0 17 18 40 33 40s33-23 33-40c0-16-11-30-33-30z"/>', top: -10 },
    aardappel: { d: '<path d="M49 27c-13 0-20 6-25 14-6 9-4 16-4 22 0 13 12 24 31 23 17-1 30-9 30-24 0-7-3-12-2-18 1-11-12-17-30-17z"/>', top: -1 },
    kat: { d: '<path d="M24 46l-3-24 17 11c4-1 8-2 12-2s8 1 12 2l17-11-3 24c3 5 5 11 5 15 0 15-14 26-31 26s-31-11-31-26c0-4 2-10 5-15z"/>', top: 0 },
    elf: { d: '<path d="M21 57l-14-12 15 2c4-11 15-19 28-19s24 8 28 19l15-2-14 12c0 16-13 29-29 29s-29-13-29-29z"/>', top: 0 },
    beer: { d: '<circle cx="27" cy="33" r="10"/><circle cx="73" cy="33" r="10"/><circle cx="50" cy="57" r="29"/>', top: 0 },
    spook: { d: '<path d="M21 58c0-17 13-30 29-30s29 13 29 30v28l-6-5-6 5-6-5-6 5-5-5-5 5-6-5-6 5-6-5-6 5z"/>', top: 0 },
    monster: { d: '<path d="M22 40l-6-12 12 6c6-4 14-6 22-6s16 2 22 6l12-6-6 12c4 6 7 13 7 21 0 15-14 25-35 25S15 76 15 61c0-8 3-15 7-21z"/>', top: 0 }
  };

    // ---------- achtergrond
  function svgAchtergrond(z) {
    const { a, u } = z;
    let bg = `<rect width="100" height="100" fill="${a.bg}"/>`;
    const W = 'rgba(255,255,255,.18)';
    const PAT = {
      effen: '',
      strepen: `<g stroke="${W}" stroke-width="7">${[-60, -36, -12, 12, 36, 60, 84, 108].map(x => `<path d="M${x} 0l60 100"/>`).join('')}</g>`,
      stippen: `<g fill="${W}">${[10, 30, 50, 70, 90].map(x => [10, 30, 50, 70, 90].map(y => `<circle cx="${x + (y / 20 % 2 ? 10 : 0)}" cy="${y}" r="4"/>`).join('')).join('')}</g>`,
      sterren: `<g fill="rgba(255,255,255,.35)">${[[12, 14], [86, 12], [8, 48], [92, 46], [16, 84], [84, 86], [50, 8]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z"/>`).join('')}</g>`,
      ruit: `<g fill="${W}">${[0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => ((i + j) % 2 ? `<rect x="${i * 20}" y="${j * 20}" width="20" height="20"/>` : '')).join('')).join('')}</g>`,
      stralen: `<g fill="${W}">${Array.from({ length: 12 }, (_, i) => `<path d="M50 57L${50 + 90 * Math.cos(i * Math.PI / 6)} ${57 + 90 * Math.sin(i * Math.PI / 6)}L${50 + 90 * Math.cos((i + 0.5) * Math.PI / 6)} ${57 + 90 * Math.sin((i + 0.5) * Math.PI / 6)}z"/>`).join('')}</g>`,
      golven: `<g fill="none" stroke="${W}" stroke-width="5">${[14, 34, 54, 74, 94].map(y => `<path d="M-5 ${y}q12.5-10 25 0t25 0 25 0 25 0 25 0"/>`).join('')}</g>`,
      ruimte: `<rect width="100" height="100" fill="#0b0f1a" opacity=".72"/><g fill="#fff">${[[8, 10, 1], [22, 30, 0.7], [90, 8, 1.2], [78, 30, 0.6], [6, 64, 0.8], [94, 60, 1], [14, 92, 0.7], [88, 92, 0.9], [40, 6, 0.6], [62, 12, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="84" cy="18" r="7" fill="#ffb703" opacity=".9"/><ellipse cx="84" cy="18" rx="12" ry="3" fill="none" stroke="#ffe8a3" stroke-width="1.5" opacity=".8"/>`,
      verloop: (() => { z.defs += `<linearGradient id="${u}vl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>`; return `<rect width="100" height="100" fill="url(#${u}vl)"/>`; })
    };
    const pat = PAT[a.patroon];
    bg += typeof pat === 'function' ? pat() : pat || '';
    return { bg };
  }

    // ---------- effecten achter het hoofd
  function svgEffectenAchterHet(z) {
    const { a } = z;
    let fxAchter = '', fxVoor = '';
    if (a.fx === 'vlammen') fxAchter = `<path d="M14 92c-6-18 2-30 6-42 2 8 6 10 8 12 0-14 6-26 14-34-1 10 3 16 8 20 2-12 8-20 16-24-3 10 0 18 5 22 3-6 4-12 3-18 9 10 12 24 10 36 4-2 6-6 7-10 6 14 4 28-3 38z" fill="#ff6b1a"/><path d="M24 92c-4-12 2-20 6-28 1 6 4 8 6 8 0-10 4-18 10-24 0 8 2 12 6 14 2-8 6-14 12-16-2 8 0 13 4 16 2-4 3-8 3-12 6 8 7 18 5 26 3-1 4-4 5-7 3 10 1 18-4 23z" fill="#ffd23f"/>`;
    if (a.fx === 'aura') fxAchter = `<circle cx="50" cy="56" r="40" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="10"/><circle cx="50" cy="56" r="36" fill="none" stroke="#ffe86b" stroke-opacity=".55" stroke-width="3"/>`;
    if (a.fx === 'regenboog') fxAchter = `<g fill="none" stroke-width="5">${RB.map((c, i) => `<path d="M${6 + i * 5} 96a${44 - i * 5} ${44 - i * 5} 0 0 1 ${88 - i * 10} 0" stroke="${c}"/>`).join('')}</g>`;
    const FXV = {
      sterren: `<g fill="#fff6a8">${[[14, 18, 1], [86, 24, 0.8], [12, 70, 0.7], [88, 66, 1]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>`).join('')}</g>`,
      hartjes: `<g fill="#ff4f8b">${[[14, 22, 1], [84, 16, 0.8], [88, 40, 0.6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 6c-8-5-10-10-7-13 2-2 5-1 7 2 2-3 5-4 7-2 3 3 1 8-7 13z"/>`).join('')}</g>`,
      zzz: `<g fill="#fff" font-family="Arial,sans-serif" font-weight="900"><text x="70" y="26" font-size="16">Z</text><text x="82" y="14" font-size="11">z</text><text x="62" y="38" font-size="9" opacity=".8">z</text></g>`,
      bliksem: `<g fill="#ffe14d" stroke="#b8860b" stroke-width="1"><path d="M10 14l10 0-5 10 7 0-14 18 4-13-6 0z"/><path d="M84 10l10 0-5 10 7 0-14 18 4-13-6 0z"/></g>`,
      muziek: `<g fill="#fff"><path d="M78 30V14l12-3v15" stroke="#fff" stroke-width="2.4" fill="none"/><circle cx="76" cy="30" r="3.4"/><circle cx="88" cy="27" r="3.4"/><path d="M16 24V10" stroke="#fff" stroke-width="2.4"/><circle cx="14" cy="24" r="3.4"/><path d="M16 10q6 2 6 8" stroke="#fff" stroke-width="2.4" fill="none"/></g>`,
      bubbels: `<g fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="1.5">${[[12, 20, 6], [22, 10, 3.5], [86, 30, 7], [80, 14, 3], [90, 76, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
      confetti: `<g>${[[10, 12, 0], [20, 26, 1], [84, 10, 2], [90, 30, 3], [8, 50, 4], [92, 54, 5], [30, 6, 1], [70, 8, 3], [14, 80, 2], [86, 84, 0]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="5" height="2.6" rx="1" fill="${RB[c]}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}</g>`,
      regenwolk: `<g><path d="M8 22a8 8 0 0 1 10-8 10 10 0 0 1 19 2 7 7 0 0 1 2 14H12a6 6 0 0 1-4-8z" fill="#cfd6e4"/><g stroke="#6fb7ff" stroke-width="2.2" stroke-linecap="round"><path d="M16 34l-2 6M24 34l-2 6M32 34l-2 6"/></g></g>`,
      stinkwolk: `<g fill="#a8d46f" opacity=".85"><circle cx="12" cy="86" r="8"/><circle cx="22" cy="92" r="7"/><circle cx="8" cy="76" r="5"/></g><g fill="none" stroke="#7aa63a" stroke-width="2.2" stroke-linecap="round"><path d="M10 70q-4-4 0-8t0-8"/><path d="M20 76q-4-4 0-8t0-8"/></g>`
    };
    fxVoor = FXV[a.fx] || '';
    return { fxAchter, fxVoor };
  }

    // ---------- kleding
  /** Capuchon van de hoodie, achter het hoofd. */
  function hoodieKap(a, kk) {
    if (a.kleding !== 'hoodie') return '';
    return `<path d="M16 66c0-26 15-42 34-42s34 16 34 42c0 12-6 18-10 20H26c-4-2-10-8-10-20z" fill="${kk}"/><path d="M16 66c0-26 15-42 34-42s34 16 34 42" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`;
  }
  /** Hals onder het hoofd (niet zonder kleding of bij een spook). */
  function nekVan(a, sk, shade) {
    return a.kleding !== 'geen' && a.hoofd !== 'spook' ? `<rect x="43" y="76" width="14" height="10" fill="${sk}"/><rect x="43" y="76" width="14" height="10" fill="${shade}"/>` : '';
  }
  function svgKleding(z) {
    const { a, kk, shade, sk } = z;
    const schouders = 'M10 104c0-16 16-24 40-24s40 8 40 24z';
    const KLD = {
      tshirt: `<path d="${schouders}" fill="${kk}"/><path d="M40 80q10 9 20 0" fill="${sk}"/><path d="M40 80q10 9 20 0" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`,
      judogi: `<path d="${schouders}" fill="${a.kk === '#3a86ff' || a.kk === '#1d3557' ? kk : '#f4f1ea'}"/><path d="M36 81l14 19 14-19" fill="${sk}"/><path d="M33 81l17 23M67 81L50 104" stroke="${a.kk === '#3a86ff' || a.kk === '#1d3557' ? '#cfe0ff' : '#d8d2c2'}" stroke-width="7"/><path d="M33 81l17 23" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>`,
      pak: `<path d="${schouders}" fill="${a.kk === '#f8f9fa' ? '#2b2d42' : kk}"/><path d="M40 81l10 22 10-22z" fill="#fff"/><path d="M47 84h6l-1 4 3 12-5 4-5-4 3-12z" fill="#e63946"/><path d="M40 81l-6 6 10 6M60 81l6 6-10 6" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="2"/>`,
      hawaii: `<path d="${schouders}" fill="${kk}"/><g fill="#fff" opacity=".9"><circle cx="24" cy="94" r="4"/><circle cx="72" cy="92" r="4"/><circle cx="84" cy="100" r="3.5"/><circle cx="36" cy="100" r="3"/></g><g fill="#ffd23f"><circle cx="24" cy="94" r="1.6"/><circle cx="72" cy="92" r="1.6"/></g><path d="M40 80l10 12 10-12" fill="${sk}"/>`,
      cape: `<path d="M8 104c2-14 8-22 20-25l22 4 22-4c12 3 18 11 20 25z" fill="${a.kk === '#e63946' ? '#3a86ff' : '#e63946'}"/><path d="M18 104c0-14 14-22 32-22s32 8 32 22z" fill="${kk}"/><path d="M50 86l10 6-10 10-10-10z" fill="#ffd23f"/><text x="50" y="97" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="8" fill="#e63946">W</text>`,
      hoodie: `<path d="${schouders}" fill="${kk}"/><path d="M38 80q12 10 24 0" fill="${sk}"/><path d="M36 80q14 14 28 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/><path d="M44 86v10M56 86v10" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
      smoking: `<path d="${schouders}" fill="#16171f"/><path d="M40 81l10 22 10-22z" fill="#fff"/><path d="M42 86l8 3 8-3v6l-8-3-8 3z" fill="${kk}"/><circle cx="50" cy="98" r="1.2" fill="#16171f"/>`,
      sport: `<path d="${schouders}" fill="${kk}"/><g stroke="#fff" stroke-width="3" opacity=".7"><path d="M28 86v18M72 86v18"/></g><path d="M40 80l10 7 10-7" fill="${sk}"/><text x="50" y="101" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="11" fill="#fff">10</text>`,
      kersttrui: `<path d="${schouders}" fill="${a.kk === '#06d6a0' ? '#1f7a4a' : kk}"/><path d="M14 94l6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4" fill="none" stroke="#fff" stroke-width="2"/><path d="M50 96v8M46 98l8 4M54 98l-8 4" stroke="#fff" stroke-width="1.5"/><path d="M40 80q10 8 20 0" fill="${sk}"/>`,
      harnas: `<path d="${schouders}" fill="#a7b0be"/><path d="M10 104c0-16 16-24 40-24" fill="none" stroke="#6c7686" stroke-width="2"/><path d="M50 80v24" stroke="#6c7686" stroke-width="2"/><path d="M20 88c8-4 18-6 30-6s22 2 30 6" fill="none" stroke="#dde3ea" stroke-width="2"/><g fill="#6c7686"><circle cx="30" cy="92" r="1.6"/><circle cx="70" cy="92" r="1.6"/><circle cx="40" cy="98" r="1.6"/><circle cx="60" cy="98" r="1.6"/></g>`,
      labjas: `<path d="${schouders}" fill="#f6f7fb"/><path d="M40 80l10 20 10-20" fill="${kk}"/><path d="M40 80l-5 8 9 4M60 80l5 8-9 4" fill="none" stroke="#c9ccd8" stroke-width="2"/><rect x="62" y="92" width="10" height="9" rx="1.5" fill="none" stroke="#c9ccd8" stroke-width="1.5"/><path d="M65 88v6" stroke="#3a86ff" stroke-width="2"/>`,
      regenjas: `<path d="${schouders}" fill="${a.kk === '#3a86ff' ? kk : '#ffd23f'}"/><path d="M50 82v22" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><g fill="rgba(0,0,0,.3)"><circle cx="54" cy="90" r="1.3"/><circle cx="54" cy="98" r="1.3"/></g><path d="M40 80q10 7 20 0" fill="${sk}"/>`
    };
    const kleding = KLD[a.kleding] || '';
    const nek = nekVan(a, sk, shade);
    // capuchon van de hoodie achter het hoofd
    const kap = hoodieKap(a, kk);
    return { kap, kleding, nek };
  }

    // ---------- haar achter het hoofd
  function svgHaarAchterHet(z) {
    const { a, hc } = z;
    const HA = {
      long: `<path d="M18 58c0-26 14-38 32-38s32 12 32 38v34H18z" fill="${hc}"/>`,
      bun: `<circle cx="50" cy="18" r="10" fill="${hc}"/>`,
      afro: `<circle cx="50" cy="46" r="34" fill="${hc}"/><g fill="${hc}"><circle cx="20" cy="40" r="10"/><circle cx="80" cy="40" r="10"/><circle cx="30" cy="18" r="10"/><circle cx="70" cy="18" r="10"/><circle cx="50" cy="12" r="11"/></g>`,
      staartjes: `<g fill="${hc}"><ellipse cx="14" cy="56" rx="9" ry="13" transform="rotate(20 14 56)"/><ellipse cx="86" cy="56" rx="9" ry="13" transform="rotate(-20 86 56)"/></g><g fill="#ff4fa3"><circle cx="21" cy="46" r="3.5"/><circle cx="79" cy="46" r="3.5"/></g>`,
      mullet: `<path d="M22 54c-2 16 0 30 8 36h40c8-6 10-20 8-36z" fill="${hc}"/>`,
      dreads: `<g fill="${hc}">${[22, 30, 38, 62, 70, 78].map((x, i) => `<rect x="${x - 3.5}" y="46" width="7" height="${38 + (i % 3) * 6}" rx="3.5"/>`).join('')}</g>`,
      punk: '',
      vlammen: ''
    };
    const haarAchter = HA[a.hair] || '';
    return { haarAchter };
  }

    // ---------- hoofd
  function svgHoofd(z) {
    const { a, H, shade, sk } = z;
    let hoofd;
    if (a.hoofd === 'robot') hoofd = `<rect x="22" y="28" width="56" height="54" rx="14" fill="${sk}"/><rect x="22" y="70" width="56" height="12" rx="6" fill="${shade}"/><g fill="#8d99ae"><rect x="16" y="48" width="6" height="16" rx="2"/><rect x="78" y="48" width="6" height="16" rx="2"/></g>`;
    // Geen schaduw onderaan het gezicht: die leek op een baard (19 dec). Wie een baard wil, kiest er een bij Baard.
    else if (a.hoofd === 'rond') hoofd = `<circle cx="50" cy="57" r="29" fill="${sk}"/>`;
    else {
      hoofd = `<g fill="${sk}">${H.d}</g>`;
      if (a.hoofd === 'kat') hoofd += `<path d="M26 40l-2-12 9 7zM74 40l2-12-9 7z" fill="#ff9dbb"/>`;
      if (a.hoofd === 'beer') hoofd += `<circle cx="27" cy="33" r="5" fill="${shade}"/><circle cx="73" cy="33" r="5" fill="${shade}"/>`;
      if (a.hoofd === 'monster') hoofd += `<path d="M30 80l4 6 4-6M62 80l4 6 4-6" fill="#fff"/>`;
      if (a.hoofd === 'aardappel') hoofd += `<g fill="${shade}"><circle cx="30" cy="40" r="1.6"/><circle cx="70" cy="44" r="1.4"/><circle cx="66" cy="78" r="1.5"/></g>`;
    }
    return { hoofd };
  }

    // ---------- extra's op het gezicht
  function svgExtraSOp(z) {
    const { a } = z;
    const ACC = {
      blush: `<ellipse cx="33" cy="63" rx="5" ry="3" fill="#ff6f91" opacity=".55"/><ellipse cx="67" cy="63" rx="5" ry="3" fill="#ff6f91" opacity=".55"/>`,
      freckles: `<g fill="#8a4b2a" opacity=".7"><circle cx="34" cy="62" r="1.2"/><circle cx="38" cy="64" r="1.2"/><circle cx="33" cy="66" r="1.2"/><circle cx="66" cy="62" r="1.2"/><circle cx="62" cy="64" r="1.2"/><circle cx="67" cy="66" r="1.2"/></g>`,
      litteken: `<path d="M64 46l8 16" stroke="#b5485d" stroke-width="2" stroke-linecap="round"/><path d="M64 50l4-2M66 54l4-2M68 58l4-2" stroke="#b5485d" stroke-width="1.4" stroke-linecap="round"/>`,
      sterretje: `<path d="M68 64l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#3a86ff"/>`,
      oorbellen: `<g fill="none" stroke="#ffc83d" stroke-width="2.2"><circle cx="21" cy="68" r="4"/><circle cx="79" cy="68" r="4"/></g>`,
      neusring: `<path d="M47 64a3 3 0 0 0 6 0" fill="none" stroke="#c0c6d0" stroke-width="2"/>`,
      pleister: `<g transform="rotate(-25 36 40)"><rect x="26" y="37" width="20" height="7" rx="3.5" fill="#f2c79b"/><rect x="33" y="37" width="6" height="7" fill="#e6b07c"/></g>`,
      moedervlek: `<circle cx="63" cy="68" r="1.8" fill="#3b2414"/>`,
      oorlogsverf: `<g stroke="#e63946" stroke-width="2.6" stroke-linecap="round"><path d="M28 60h8M28 65h8"/></g><g stroke="#3a86ff" stroke-width="2.6" stroke-linecap="round"><path d="M64 60h8M64 65h8"/></g>`,
      glitter: `<g fill="#fff">${[[30, 62], [34, 66], [70, 61], [66, 66], [44, 40], [58, 38]].map(([x, y]) => `<path d="M${x} ${y - 2.4}l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z"/>`).join('')}</g>`,
      zweet: `<path d="M74 38c-3 5-4 7-4 9a4 4 0 0 0 8 0c0-2-1-4-4-9z" fill="#8fd3ff"/>`,
      bloem: `<g transform="translate(76 42)">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-5" rx="3.4" ry="5" fill="#ff7eb6" transform="rotate(${r})"/>`).join('')}<circle r="3" fill="#ffd23f"/></g>`
    };
    const acc = ACC[a.acc] || '';
    return { acc };
  }

    // ---------- ogen
  function svgOgen(z) {
    const { a, ec, sk } = z;
    const iris = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + 0.5}" r="${r * 0.62}" fill="${ec}"/><circle cx="${x}" cy="${y + 0.5}" r="${r * 0.3}" fill="${INK}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.2}" fill="#fff"/>`;
    const ster = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-6l1.8 3.8 4.2.5-3.1 2.9.8 4.1L0 3.3l-3.7 2 .8-4.1-3.1-2.9 4.2-.5z" fill="${f}"/>`;
    const hartje = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 5c-7-4-8-8-6-11 2-2 4-1 6 1 2-2 4-3 6-1 2 3 1 7-6 11z" fill="${f}"/>`;
    const E = {
      dots: `<circle cx="40" cy="55" r="3.6" fill="${INK}"/><circle cx="60" cy="55" r="3.6" fill="${INK}"/>`,
      happy: `<path d="M35.5 57q4.5-6 9 0M55.5 57q4.5-6 9 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      big: `<ellipse cx="40" cy="54" rx="5.4" ry="6.6" fill="${INK}"/><ellipse cx="60" cy="54" rx="5.4" ry="6.6" fill="${INK}"/><circle cx="42" cy="51.5" r="2" fill="#fff"/><circle cx="62" cy="51.5" r="2" fill="#fff"/><circle cx="38.6" cy="56.5" r="1" fill="#fff"/><circle cx="58.6" cy="56.5" r="1" fill="#fff"/>`,
      sleepy: `<path d="M35 55h10M55 55h10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M36 56q4 4 8 0M56 56q4 4 8 0" fill="${INK}"/>`,
      wink: `<circle cx="40" cy="55" r="3.6" fill="${INK}"/><path d="M55.5 56q4.5-5 9 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      shades: `<path d="M31 50h38v4c0 6-4 9-9 9s-8-3-9-8h-2c-1 5-4 8-9 8s-9-3-9-9z" fill="#111"/><path d="M34 52h10M56 52h10" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`,
      robot: `<rect x="33" y="48" width="12" height="9" rx="2.5" fill="#1b2a3a"/><rect x="55" y="48" width="12" height="9" rx="2.5" fill="#1b2a3a"/><rect x="36" y="50.5" width="5" height="4" rx="1" fill="#3cf"/><rect x="58" y="50.5" width="5" height="4" rx="1" fill="#3cf"/>`,
      anime: `<ellipse cx="39" cy="54" rx="7" ry="8.5" fill="#fff"/><ellipse cx="61" cy="54" rx="7" ry="8.5" fill="#fff"/><ellipse cx="39.5" cy="55.5" rx="5.5" ry="7" fill="${ec}"/><ellipse cx="60.5" cy="55.5" rx="5.5" ry="7" fill="${ec}"/><ellipse cx="39.5" cy="56.5" rx="2.8" ry="4" fill="${INK}"/><ellipse cx="60.5" cy="56.5" rx="2.8" ry="4" fill="${INK}"/><circle cx="42" cy="51.5" r="2.4" fill="#fff"/><circle cx="63" cy="51.5" r="2.4" fill="#fff"/><circle cx="37.5" cy="59" r="1.2" fill="#fff"/><circle cx="58.5" cy="59" r="1.2" fill="#fff"/><path d="M31 47q8-5 16 0M53 47q8-5 16 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
      cycloop: `${iris(50, 53, 10)}<path d="M39 46q11-8 22 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
      drie: `${iris(38, 57, 5)}${iris(62, 57, 5)}${iris(50, 44, 5)}`,
      googly: `<circle cx="39" cy="54" r="8" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="61" cy="54" r="8" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="35" cy="58" r="3.6" fill="${INK}"/><circle cx="64" cy="50" r="3.6" fill="${INK}"/>`,
      spiraal: [40, 60].map(x => `<path d="M${x} 55m0 0a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0 6 6 0 0 1-12 0" fill="none" stroke="${INK}" stroke-width="1.6"/>`).join(''),
      hartjes: hartje(40, 55, 1, '#ff3d7f') + hartje(60, 55, 1, '#ff3d7f'),
      sterren: ster(40, 55, 1.1, '#ffc83d') + ster(60, 55, 1.1, '#ffc83d'),
      boos: `<circle cx="40" cy="56" r="3.6" fill="${INK}"/><circle cx="60" cy="56" r="3.6" fill="${INK}"/><path d="M32 47l13 5M68 47l-13 5" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
      huil: `<path d="M35.5 55q4.5 4 9 0M55.5 55q4.5 4 9 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M37 58c-2 5-3 9-3 12a3 3 0 0 0 6 0c0-3-1-7-3-12zM63 58c-2 5-3 9-3 12a3 3 0 0 0 6 0c0-3-1-7-3-12z" fill="#6fc3ff"/>`,
      laser: `<path d="M40 55L4 30M40 55L2 40M60 55l36-25M60 55l38-15" stroke="#ff2d2d" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><circle cx="40" cy="55" r="5" fill="#ff2d2d"/><circle cx="60" cy="55" r="5" fill="#ff2d2d"/><circle cx="40" cy="55" r="2" fill="#fff"/><circle cx="60" cy="55" r="2" fill="#fff"/>`,
      slang: `<ellipse cx="40" cy="55" rx="6" ry="5" fill="#ffd23f"/><ellipse cx="60" cy="55" rx="6" ry="5" fill="#ffd23f"/><ellipse cx="40" cy="55" rx="1.3" ry="4.6" fill="${INK}"/><ellipse cx="60" cy="55" rx="1.3" ry="4.6" fill="${INK}"/>`,
      dollar: `<g font-family="Arial,sans-serif" font-weight="900" font-size="15" fill="#2b9348" text-anchor="middle"><text x="40" y="60">$</text><text x="60" y="60">$</text></g>`,
      dood: `<path d="M36 51l8 8M44 51l-8 8M56 51l8 8M64 51l-8 8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      scheel: `<circle cx="40" cy="55" r="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="60" cy="55" r="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="43.5" cy="55" r="2.8" fill="${INK}"/><circle cx="56.5" cy="55" r="2.8" fill="${INK}"/>`,
      lui: `<circle cx="40" cy="56" r="5" fill="#fff"/><circle cx="60" cy="56" r="5" fill="#fff"/><circle cx="40" cy="57.5" r="2.6" fill="${INK}"/><circle cx="60" cy="57.5" r="2.6" fill="${INK}"/><path d="M34.5 55.5h11v-3a5.5 5.5 0 0 0-11 0zM54.5 55.5h11v-3a5.5 5.5 0 0 0-11 0z" fill="${sk}" stroke="${INK}" stroke-width="1.4"/>`
    };
    const ogen = E[a.eyes] || E.dots;
    return { hartje, ogen, ster };
  }

    // ---------- wenkbrauwen (in de haarkleur)
  function svgWenkbrauwenInDe(z) {
    const { a, hc } = z;
    const BR = {
      normaal: `<path d="M34 46q6-4 12 0M54 46q6-4 12 0" fill="none" stroke="${hc}" stroke-width="2.6" stroke-linecap="round"/>`,
      boos: `<path d="M33 44l13 5M67 44l-13 5" stroke="${hc}" stroke-width="3.4" stroke-linecap="round"/>`,
      verbaasd: `<path d="M34 42q6-6 12 0M54 42q6-6 12 0" fill="none" stroke="${hc}" stroke-width="2.6" stroke-linecap="round"/>`,
      mono: `<path d="M32 47q9-6 18 0 9-6 18 0" fill="none" stroke="${hc}" stroke-width="4" stroke-linecap="round"/>`,
      borstel: `<path d="M32 47c3-5 11-6 14-2-4-1-9 0-14 2zM68 47c-3-5-11-6-14-2 4-1 9 0 14 2z" fill="${hc}" stroke="${hc}" stroke-width="3" stroke-linejoin="round"/>`,
      schuin: `<path d="M34 44l12 3M54 49l12-6" stroke="${hc}" stroke-width="3" stroke-linecap="round"/>`
    };
    const brauw = a.eyes === 'boos' ? '' : BR[a.brauw] || '';
    return { brauw };
  }

    // ---------- neus
  function svgNeus(z) {
    const { a, shade, sk } = z;
    const NS = {
      stip: `<circle cx="50" cy="62" r="1.8" fill="${shade}"/>`,
      knop: `<ellipse cx="50" cy="61" rx="3.6" ry="2.8" fill="${shade}"/>`,
      groot: `<path d="M48 52c-2 6-6 10-6 13 0 2 3 3 8 3s8-1 8-3c0-3-4-7-6-13z" fill="${shade}"/>`,
      varken: `<ellipse cx="50" cy="62" rx="7" ry="5" fill="#ffadc6"/><ellipse cx="47.5" cy="62" rx="1.4" ry="2" fill="#b5485d"/><ellipse cx="52.5" cy="62" rx="1.4" ry="2" fill="#b5485d"/>`,
      clown: `<circle cx="50" cy="61" r="6" fill="#ff2d2d"/><circle cx="48" cy="59" r="1.8" fill="#fff" opacity=".7"/>`,
      pinokkio: `<path d="M50 58h28a2.5 2.5 0 0 1 0 5H50z" fill="${sk}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>`,
      wortel: `<path d="M50 59l24 3-24 4z" fill="#ff8c1a"/><path d="M56 60v4M62 61v2" stroke="#d96a00" stroke-width="1"/>`,
      snavel: `<path d="M42 58h16l-8 10z" fill="#ffb703"/><path d="M42 58h16l-8 4z" fill="#ffd23f"/>`,
      haak: `<path d="M49 50c4 4 8 10 6 14-2 3-6 2-8 0" fill="${shade}" stroke="rgba(0,0,0,.2)" stroke-width="1.2"/>`
    };
    const neus = NS[a.neus] || '';
    return { neus };
  }

    // ---------- mond
  function svgMond(z) {
    const { a, hc } = z;
    const M = {
      smile: `<path d="M41 67q9 8 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      grin: `<path d="M39 65q11 13 22 0z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`,
      o: `<ellipse cx="50" cy="69" rx="4.2" ry="5.2" fill="${INK}"/>`,
      tongue: `<path d="M41 66q9 8 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M47 70h7v3a3.5 3.5 0 0 1-7 0z" fill="#ff6f91"/>`,
      flat: `<path d="M43 69h14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      fangs: `<path d="M40 66q10 7 20 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M44 67.6l2 5 2-4.4M52 68.4l2 4.4 2-5" fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
      mustache: `<path d="M50 64c-4-4-11-3-14 2 5-1 9 0 14-1 5 1 9 0 14 1-3-5-10-6-14-2z" fill="${hc}"/><path d="M45 70q5 3 10 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
      vampier: `<path d="M40 66q10 6 20 0" fill="#7a0d1a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M42 66.5l2.5 8 2.5-7.2M53 67.3l2.5 7.2 2.5-8" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M45 75c-1 2-1.4 3-1.4 4a1.4 1.4 0 0 0 2.8 0c0-1-.4-2-1.4-4z" fill="#d1001f"/>`,
      beugel: `<path d="M39 65q11 12 22 0z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 67.5h20" stroke="#8d99ae" stroke-width="1.6"/><g fill="#8d99ae">${[43, 47, 51, 55, 58].map(x => `<rect x="${x - 1}" y="66.3" width="2" height="2.4"/>`).join('')}</g>`,
      kus: `<path d="M44 68c2-3 4-3 6-1 2-2 4-2 6 1-2 4-4 5-6 5s-4-1-6-5z" fill="#e0245e"/><path d="M45 68.5h10" stroke="#9e1240" stroke-width="1"/>`,
      kauwgom: `<circle cx="50" cy="72" r="9" fill="#ff8fc8"/><circle cx="47" cy="69" r="2.4" fill="#fff" opacity=".6"/>`,
      tandloos: `<path d="M41 66q9 10 18 0z" fill="#5c1a1a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="51" y="66" width="3.4" height="4" fill="#fff"/>`,
      rits: `<path d="M38 68h24" stroke="${INK}" stroke-width="2"/><path d="M39 66v4M42 66v4M45 66v4M48 66v4M51 66v4M54 66v4M57 66v4M60 66v4" stroke="#8d99ae" stroke-width="1.4"/><rect x="60" y="66" width="4" height="5" rx="1" fill="#c0c6d0"/>`,
      knaag: `<path d="M41 66q9 7 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M45.5 68.6h4.2v6h-4.2zM50.3 68.6h4.2v6h-4.2z" fill="#fff" stroke="${INK}" stroke-width="1"/>`,
      schreeuw: `<ellipse cx="50" cy="71" rx="8" ry="9" fill="#3b0d0d" stroke="${INK}" stroke-width="2"/><path d="M44 76c2-3 10-3 12 0-2 3-10 3-12 0z" fill="#ff6f91"/><path d="M44 64.5h12" stroke="#fff" stroke-width="2.2"/>`,
      grijns: `<path d="M41 69q11 3 18-5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      sip: `<path d="M41 72q9-8 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      regenboog: `<path d="M41 66q9 8 18 0z" fill="#3b0d0d" stroke="${INK}" stroke-width="2"/>${RB.map((c, i) => `<path d="M${42.5 + i * 2.5} 70v34" stroke="${c}" stroke-width="2.6"/>`).join('')}`,
      vuur: `<ellipse cx="50" cy="69" rx="4" ry="4.6" fill="${INK}"/><path d="M50 70c8 2 16 8 20 18-4-2-8-2-10 0 0-4-3-7-6-8 2 4 1 8-2 12-1-6-5-10-8-12-1 4-3 6-6 8 0-8 4-16 12-18z" fill="#ff6b1a"/><path d="M50 72c4 2 8 6 9 12-3-2-5-2-6 0-1-3-2-5-3-6 0 3-1 5-3 7 0-6 1-10 3-13z" fill="#ffd23f"/>`
    };
    const mond = M[a.mouth] || M.smile;
    return { mond };
  }

    // ---------- baard: kin-deel (onder de mond) en snor-deel (over de mond)
  function svgBaardKinDeel(z) {
    const { a, bc } = z;
    const BD = {
      stoppels: [`<g fill="${bc}" opacity=".55">${[[34, 70], [38, 75], [44, 79], [50, 80], [56, 79], [62, 75], [66, 70], [40, 71], [60, 71], [46, 75], [54, 75], [36, 64], [64, 64], [44, 64], [56, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>`, ''],
      sik: [`<path d="M44 75c1 7 3 12 6 14 3-2 5-7 6-14-4 2-8 2-12 0z" fill="${bc}"/>`, ''],
      vol: [`<path d="M21 58c0 20 13 30 29 30s29-10 29-30c-3 6-7 8-11 8-4-5-11-7-18-7s-14 2-18 7c-4 0-8-2-11-8z" fill="${bc}"/>`, `<path d="M50 64c-5-4-12-3-15 2 6-1 10 0 15-1 5 1 9 0 15 1-3-5-10-6-15-2z" fill="${bc}"/>`],
      tovenaar: [`<path d="M23 60c2 14 8 22 14 28l13 18 13-18c6-6 12-14 14-28-4 5-8 6-12 6-4-5-10-6-15-6s-11 1-15 6c-4 0-8-1-12-6z" fill="${bc}"/><path d="M42 84q8 6 16 0M44 92q6 4 12 0" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="1.6"/>`, `<path d="M50 64c-5-4-12-3-16 3 6-1 11 0 16-1 5 1 10 0 16 1-4-6-11-7-16-3z" fill="${bc}"/>`],
      bakkebaard: [`<path d="M21 50v14c0 8 6 12 12 10l2-8c-4 0-7-4-7-10V44zM79 50v14c0 8-6 12-12 10l-2-8c4 0 7-4 7-10V44z" fill="${bc}"/>`, ''],
      viking: [`<path d="M21 58c0 20 13 30 29 30s29-10 29-30c-3 6-7 8-11 8-4-5-11-7-18-7s-14 2-18 7c-4 0-8-2-11-8z" fill="${bc}"/><g fill="${bc}" stroke="rgba(0,0,0,.18)" stroke-width="1"><path d="M38 84h6v14h-6z"/><path d="M56 84h6v14h-6z"/></g><g fill="#ffc83d"><rect x="37" y="96" width="8" height="3" rx="1"/><rect x="55" y="96" width="8" height="3" rx="1"/></g>`, `<path d="M50 64c-5-4-12-3-15 2 6-1 10 0 15-1 5 1 9 0 15 1-3-5-10-6-15-2z" fill="${bc}"/>`],
      krulsnor: ['', `<path d="M50 64c-4-3-9-3-13 0-3 2-6 2-7-1-1 4 2 7 6 6 5-1 9-3 14-3s9 2 14 3c4 1 7-2 6-6-1 3-4 3-7 1-4-3-9-3-13 0z" fill="${bc}"/>`],
      fumanchu: ['', `<path d="M50 63c-6 0-10 2-11 5l-1 12c0 2-2 2-2 0l1-13c1-5 6-7 13-7s12 2 13 7l1 13c0 2-2 2-2 0l-1-12c-1-3-5-5-11-5z" fill="${bc}"/>`],
      kerstman: [`<g fill="${a.bc === KLEUR.bc[1] ? '#f8f9fa' : bc}">${[[26, 66, 7], [32, 76, 8], [42, 84, 8], [50, 86, 9], [58, 84, 8], [68, 76, 8], [74, 66, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`, `<g fill="${a.bc === KLEUR.bc[1] ? '#f8f9fa' : bc}"><ellipse cx="43" cy="65" rx="8" ry="4"/><ellipse cx="57" cy="65" rx="8" ry="4"/></g>`],
      potlood: ['', `<path d="M40 64.5q10-3 20 0" stroke="${bc}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`],
      kinband: [`<path d="M22 60c2 16 13 26 28 26s26-10 28-26" fill="none" stroke="${bc}" stroke-width="4" stroke-linecap="round"/>`, ''],
      walrus: ['', `<path d="M36 64c4-4 10-4 14-1 4-3 10-3 14 1v9c-3-2-5-2-7-1-2-2-4-2-7-2s-5 0-7 2c-2-1-4-1-7 1z" fill="${bc}"/><path d="M40 66v6M45 65v6M55 65v6M60 66v6" stroke="rgba(0,0,0,.15)" stroke-width="1.2"/>`]
    };
    const [kin, snor] = BD[a.baard] || ['', ''];
    return { kin, snor };
  }

    // ---------- bril
  function svgBril(z) {
    const { a, gc, hartje, ster } = z;
    const BRL = {
      rond: `<g fill="none" stroke="${gc}" stroke-width="2.4"><circle cx="40" cy="55" r="8"/><circle cx="60" cy="55" r="8"/><path d="M48 55h4M32 54l-6-2M68 54l6-2"/></g>`,
      nerd: `<g fill="rgba(255,255,255,.12)" stroke="${gc}" stroke-width="3.4"><rect x="30" y="48" width="18" height="14" rx="3"/><rect x="52" y="48" width="18" height="14" rx="3"/></g><path d="M48 54h4" stroke="${gc}" stroke-width="3"/><rect x="47.5" y="51.5" width="5" height="6" fill="#fff" opacity=".9"/><path d="M30 53l-6-2M70 53l6-2" stroke="${gc}" stroke-width="2.4"/>`,
      zonnebril: `<path d="M31 50h38v4c0 6-4 9-9 9s-8-3-9-8h-2c-1 5-4 8-9 8s-9-3-9-9z" fill="#111"/><path d="M31 50h38" stroke="${gc}" stroke-width="2.4"/><path d="M34 53h8M56 53h8" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`,
      piloot: `<g stroke="${a.gc === KLEUR.gc[0] ? '#d4a72c' : gc}" stroke-width="1.8"><path d="M31 50h17c0 9-3 13-9 13s-8-6-8-13zM52 50h17c0 7-2 13-8 13s-9-4-9-13z" fill="#3b4a5a" fill-opacity=".85"/><path d="M48 51q2-2 4 0M31 50l-6-1M69 50l6-1" fill="none"/></g><path d="M34 53l5 4" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`,
      monocle: `<circle cx="60" cy="55" r="8.5" fill="rgba(255,255,255,.15)" stroke="${a.gc === KLEUR.gc[0] ? '#d4a72c' : gc}" stroke-width="2.4"/><path d="M68 58q6 12 2 28" fill="none" stroke="${a.gc === KLEUR.gc[0] ? '#d4a72c' : gc}" stroke-width="1.2"/>`,
      drieD: `<rect x="29" y="48" width="42" height="14" rx="3" fill="#fff" stroke="#ddd" stroke-width="1"/><rect x="32" y="50" width="15" height="10" rx="2" fill="#ff2d2d" opacity=".85"/><rect x="53" y="50" width="15" height="10" rx="2" fill="#2dd4ff" opacity=".85"/>`,
      hart: hartje(40, 55, 1.5, '#ff4f9a') + hartje(60, 55, 1.5, '#ff4f9a') + `<path d="M47 53h6" stroke="#ff4f9a" stroke-width="2"/>`,
      ster: ster(40, 55, 1.7, '#ffc83d') + ster(60, 55, 1.7, '#ffc83d') + `<path d="M46 54h8" stroke="#ffc83d" stroke-width="2"/>`,
      ski: `<path d="M18 52h64v8H18z" fill="${gc}"/><rect x="28" y="46" width="44" height="18" rx="9" fill="#ff9f1c" stroke="#222" stroke-width="2.4"/><path d="M32 52q8-4 16 0" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none"/>`,
      ooglapje: `<path d="M20 44L80 62" stroke="#111" stroke-width="1.8"/><ellipse cx="40" cy="55" rx="8" ry="7" fill="#111"/>`,
      vr: `<rect x="26" y="45" width="48" height="20" rx="6" fill="#2b2d42"/><rect x="26" y="45" width="48" height="20" rx="6" fill="none" stroke="${gc}" stroke-width="2"/><path d="M31 56h38" stroke="#5ce1e6" stroke-width="2.4" stroke-linecap="round"/><path d="M21 52h5M74 52h5" stroke="#2b2d42" stroke-width="5"/>`,
      duik: `<path d="M28 48h44v10c0 5-4 8-9 8l-7-2h-12l-7 2c-5 0-9-3-9-8z" fill="rgba(140,220,255,.45)" stroke="${gc === INK ? '#ff9f1c' : gc}" stroke-width="3"/><path d="M76 34v26c0 6-6 8-12 8" fill="none" stroke="#ff9f1c" stroke-width="3.4" stroke-linecap="round"/>`,
      vizier: `<rect x="26" y="49" width="48" height="11" rx="5.5" fill="#e63946"/><rect x="28" y="51" width="44" height="3" rx="1.5" fill="#ffb3b3"/><path d="M20 54h6M74 54h6" stroke="${gc}" stroke-width="4"/>`
    };
    const bril = BRL[a.bril] || '';
    return { bril };
  }

    // ---------- haar boven
  function svgHaarBoven(z) {
    const { a, hc, op } = z;
    const HV = {
      none: '',
      short: `<path d="M21 56c0-22 13-34 29-34s29 12 29 34c-5-11-15-17-29-17s-24 6-29 17z" fill="${hc}"/>`,
      long: `<path d="M21 56c0-22 13-34 29-34s29 12 29 34c-4-12-12-15-20-15-4 6-14 9-24 8-6 2-11 4-14 7z" fill="${hc}"/>`,
      curly: `<g fill="${hc}"><circle cx="28" cy="44" r="9"/><circle cx="38" cy="33" r="10"/><circle cx="50" cy="29" r="10"/><circle cx="62" cy="33" r="10"/><circle cx="72" cy="44" r="9"/><circle cx="24" cy="54" r="6"/><circle cx="76" cy="54" r="6"/></g>`,
      mohawk: `<path d="M44 36l2-10 4 6 2-11 4 9 3-7 1 13c-6-2-11-2-16 0z" fill="${hc}"/><path d="M42 38c4-4 12-4 16 0l-2 4c-4-2-8-2-12 0z" fill="${hc}"/>`,
      bun: `<path d="M21 56c0-22 13-34 29-34s29 12 29 34c-5-11-15-17-29-17s-24 6-29 17z" fill="${hc}"/>`,
      afro: `<path d="M22 50c4-10 14-14 28-14s24 4 28 14c2-12-8-24-28-24S20 38 22 50z" fill="${hc}"/>`,
      stekels: `<path d="M21 54l-5-20 12 6 1-20 12 13 9-20 8 20 12-13 1 20 12-6-5 20c-5-10-15-15-29-15s-24 5-29 15z" fill="${hc}"/>`,
      staartjes: `<path d="M21 56c0-22 13-34 29-34s29 12 29 34c-4-10-10-15-18-16l-11 6-11-6c-8 1-14 6-18 16z" fill="${hc}"/>`,
      mullet: `<path d="M21 54c0-20 13-32 29-32s29 12 29 32c-6-10-16-14-29-14s-23 4-29 14z" fill="${hc}"/>`,
      dreads: `<path d="M21 54c0-20 13-32 29-32s29 12 29 32c-6-10-16-14-29-14s-23 4-29 14z" fill="${hc}"/><g stroke="rgba(0,0,0,.2)" stroke-width="1.4">${[30, 38, 46, 54, 62, 70].map(x => `<path d="M${x} 28v10"/>`).join('')}</g>`,
      scheiding: `<path d="M21 56c0-22 13-34 29-34s29 12 29 34c-3-9-9-14-18-16-14 2-30 4-40 16z" fill="${hc}"/><path d="M60 24c-2 6-1 12 1 16" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="1.6"/>`,
      vlammen: `<path d="M21 54c-4-12 0-22 6-28 0 6 2 9 5 10 0-10 6-18 13-22-2 7 0 11 4 13 2-8 8-13 15-14-3 6-2 10 2 13 2-4 2-8 1-11 8 6 12 16 11 26 2-1 3-3 4-6 3 8 1 15-3 19-5-10-15-15-29-15s-24 5-29 15z" fill="${hc}"/><path d="M28 48c-2-6 0-10 3-13 1 4 3 5 5 5 1-6 5-10 9-12-1 5 1 7 3 8 2-5 5-7 9-8-1 4 0 7 3 9 1-3 1-5 0-7 5 4 7 9 6 15-6-6-13-8-19-8s-14 3-19 11z" fill="#ffd23f" opacity=".75"/>`,
      kuif: `<path d="M23 52c-3-16 6-30 26-31 13-1 25 4 30 14-6-3-14-3-18 0 9 1 15 7 17 16-8-6-30-9-55 1z" fill="${hc}"/><path d="M40 28q14-6 28 2" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`,
      pot: `<path d="M19 52c0-20 14-30 31-30s31 10 31 30z" fill="${hc}"/><path d="M19 52h62" stroke="rgba(0,0,0,.18)" stroke-width="1.6"/>`,
      punk: `<path d="M24 46L10 22l20 12-2-26 14 22 8-28 8 28 14-22-2 26 20-12-14 24c-6-6-16-10-26-10s-20 4-26 10z" fill="${hc}"/>`,
      glans: `<ellipse cx="42" cy="36" rx="9" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 42 36)"/><path d="M21 58c0-6 1-10 3-12 0 6 2 10 4 12zM79 58c0-6-1-10-3-12 0 6-2 10-4 12z" fill="${hc}"/>`,
      eenhaar: `<path d="M50 29c-3-8 5-10 1-18 6 4 2 10 4 16" fill="none" stroke="${hc}" stroke-width="2" stroke-linecap="round"/>`
    };
    let haarVoor = HV[a.hair] || '';
    if (a.hoofd === 'robot' && a.hair !== 'none') haarVoor = op(-2, haarVoor);
    return { haarVoor };
  }

    // ---------- hoed
  function svgHoed(z) {
    const { a, dy, haarAchter, hk, op, ster } = z;
    let { haarVoor } = z;
    const HD = {
      cap: `<path d="M21 48c0-18 13-28 29-28s29 10 29 28z" fill="${hk}"/><path d="M50 48h38c0 4-3 6-8 6H50z" fill="${hk}"/><path d="M21 48h58" stroke="rgba(0,0,0,.25)" stroke-width="2"/><circle cx="50" cy="20" r="3" fill="rgba(0,0,0,.25)"/>`,
      beanie: `<path d="M22 50c0-19 12-30 28-30s28 11 28 30z" fill="${hk}"/><rect x="20" y="44" width="60" height="10" rx="5" fill="${hk}"/><rect x="20" y="44" width="60" height="10" rx="5" fill="rgba(0,0,0,.18)"/><circle cx="50" cy="18" r="6" fill="${hk}"/>`,
      crown: `<path d="M30 40l-2-18 11 9 11-14 11 14 11-9-2 18z" fill="#ffc83d" stroke="#b8860b" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="31" r="2.6" fill="#e5484d"/>`,
      horns: `<path d="M30 37c-6-6-7-15-3-22 2 8 7 12 12 14z" fill="${hk}"/><path d="M70 37c6-6 7-15 3-22-2 8-7 12-12 14z" fill="${hk}"/>`,
      antenna: `<path d="M50 28V14" stroke="#5c677d" stroke-width="3"/><circle cx="50" cy="12" r="5" fill="${hk}"/>`,
      hogehoed: `<rect x="32" y="0" width="36" height="32" rx="2" fill="${a.hk === KLEUR.hk[0] ? '#16171f' : hk}"/><rect x="32" y="24" width="36" height="6" fill="${a.hk === KLEUR.hk[0] ? '#e63946' : 'rgba(0,0,0,.3)'}"/><ellipse cx="50" cy="33" rx="28" ry="5" fill="${a.hk === KLEUR.hk[0] ? '#16171f' : hk}"/>`,
      cowboy: `<path d="M28 34c0-14 6-22 10-22 4 0 8 4 12 4s8-4 12-4c4 0 10 8 10 22z" fill="${a.hk === KLEUR.hk[0] ? '#8d5a3b' : hk}"/><path d="M28 30h44v4H28z" fill="rgba(0,0,0,.25)"/><path d="M6 30c6 8 20 10 44 10s38-2 44-10c-2 10-16 14-44 14S8 40 6 30z" fill="${a.hk === KLEUR.hk[0] ? '#8d5a3b' : hk}"/>`,
      tovenaar: `<path d="M20 38L56-8l4 6-8 4 26 36z" fill="${a.hk === KLEUR.hk[0] ? '#5a2ea6' : hk}"/><ellipse cx="50" cy="38" rx="32" ry="6" fill="${a.hk === KLEUR.hk[0] ? '#5a2ea6' : hk}"/>${ster(44, 20, 0.9, '#ffd23f')}${ster(56, 30, 0.6, '#fff')}<path d="M36 26a4 4 0 1 0 4 6 3 3 0 1 1-4-6z" fill="#ffd23f"/>`,
      feest: `<path d="M36 32l12-30 14 30z" fill="${hk}" transform="rotate(-12 50 32)"/><g transform="rotate(-12 50 32)" stroke="#fff" stroke-width="2.6"><path d="M40 24l16-4M43 15l11-3"/></g><circle cx="44" cy="2" r="5" fill="#ffd23f"/>`,
      viking: `<path d="M24 44c0-16 12-24 26-24s26 8 26 24z" fill="#a7b0be"/><path d="M24 44h52" stroke="#6c7686" stroke-width="4"/><path d="M50 20v24" stroke="#6c7686" stroke-width="3"/><path d="M26 36c-8-4-12-14-10-24 4 8 8 12 16 14zM74 36c8-4 12-14 10-24-4 8-8 12-16 14z" fill="#f4ecd6" stroke="#cbbf9e" stroke-width="1.2"/>`,
      piraat: `<path d="M14 40c6-18 20-24 36-24s30 6 36 24c-10-6-22-8-36-8s-26 2-36 8z" fill="#16171f"/><path d="M14 40c10-6 22-8 36-8s26 2 36 8" fill="none" stroke="#ffc83d" stroke-width="2"/><circle cx="50" cy="26" r="4.4" fill="#fff"/><path d="M44 32l12-4M44 28l12 4" stroke="#fff" stroke-width="1.8"/>`,
      kok: `<g fill="#fff" stroke="#e1e4ea" stroke-width="1.2"><circle cx="36" cy="20" r="11"/><circle cx="50" cy="12" r="13"/><circle cx="64" cy="20" r="11"/><rect x="30" y="22" width="40" height="18"/></g><path d="M30 34h40" stroke="#e1e4ea" stroke-width="1.2"/>`,
      propeller: `<path d="M22 48c0-17 12-28 28-28s28 11 28 28z" fill="${hk}"/><path d="M22 48c0-17 12-28 28-28v28z" fill="#ffd23f"/><path d="M50 20v28" stroke="rgba(0,0,0,.2)" stroke-width="1.4"/><path d="M50 20V12" stroke="#5c677d" stroke-width="2.4"/><path d="M50 12c-8-4-16-3-16 0s8 4 16 0c8 4 16 3 16 0s-8-4-16 0z" fill="#e63946"/><circle cx="50" cy="12" r="2" fill="#333"/>`,
      aureool: `<ellipse cx="50" cy="18" rx="20" ry="5.5" fill="none" stroke="#ffd23f" stroke-width="4"/><ellipse cx="50" cy="18" rx="20" ry="5.5" fill="none" stroke="#fff6a8" stroke-width="1.4"/>`,
      eenhoorn: `<path d="M44 34l7-30 6 30z" fill="#ffe6f3" stroke="#f0a6cb" stroke-width="1.2"/><path d="M46 28l10-3M47.5 21l7.5-2M49 14l5-1.5" stroke="#f0a6cb" stroke-width="1.6"/>`,
      kattenoren: `<path d="M24 38c4-6 14-10 26-10s22 4 26 10" fill="none" stroke="${hk}" stroke-width="3.4"/><path d="M26 36l2-18 12 12zM74 36l-2-18-12 12z" fill="${hk}"/><path d="M29 32l1-9 6 6zM71 32l-1-9-6 6z" fill="#ffb3cf"/>`,
      konijn: `<ellipse cx="38" cy="10" rx="7" ry="22" fill="#fff" transform="rotate(-10 38 28)"/><ellipse cx="62" cy="10" rx="7" ry="22" fill="#fff" transform="rotate(12 62 28)"/><ellipse cx="38" cy="12" rx="3.4" ry="16" fill="#ffb3cf" transform="rotate(-10 38 28)"/><ellipse cx="62" cy="12" rx="3.4" ry="16" fill="#ffb3cf" transform="rotate(12 62 28)"/><path d="M24 38c4-6 14-10 26-10s22 4 26 10" fill="none" stroke="#fff" stroke-width="3.4"/>`,
      pion: `<g transform="rotate(8 50 34)"><path d="M40 34l8-32h4l8 32z" fill="#ff7a1a"/><path d="M44 18h12l1.6 6H42.4zM46 9h8l1 4h-10z" fill="#fff"/><rect x="30" y="32" width="40" height="6" rx="2" fill="#ff7a1a"/></g>`,
      judoband: `<path d="M21 42c8-4 18-6 29-6s21 2 29 6v8c-8-4-18-6-29-6s-21 2-29 6z" fill="#fff"/><circle cx="50" cy="43" r="4" fill="#e63946"/><path d="M79 44l12 6-3 2 6 6-12-4z" fill="#fff" stroke="#e2e2e2" stroke-width="1"/>`,
      sombrero: `<path d="M34 32c0-12 6-20 16-20s16 8 16 20z" fill="${a.hk === KLEUR.hk[0] ? '#e9c46a' : hk}"/><path d="M2 36c8-6 26-8 48-8s40 2 48 8c-4 8-24 10-48 10S6 44 2 36z" fill="${a.hk === KLEUR.hk[0] ? '#e9c46a' : hk}"/><path d="M34 28h32" stroke="#e63946" stroke-width="3"/><g fill="#06d6a0"><circle cx="12" cy="38" r="2"/><circle cx="88" cy="38" r="2"/><circle cx="26" cy="41" r="2"/><circle cx="74" cy="41" r="2"/></g>`,
      afstudeer: `<path d="M50 8L88 20 50 32 12 20z" fill="#16171f"/><path d="M32 26v10c0 4 8 6 18 6s18-2 18-6V26l-18 6z" fill="#16171f"/><path d="M50 20l30 2v14" fill="none" stroke="#ffd23f" stroke-width="1.8"/><circle cx="80" cy="38" r="2.6" fill="#ffd23f"/>`,
      tiara: `<path d="M30 38c4-8 12-12 20-12s16 4 20 12l-5 1c-2-4-4-6-6-7l-3 4-6-8-6 8-3-4c-2 1-4 3-6 7z" fill="#dfe6ef" stroke="#a7b0be" stroke-width="1.2"/><circle cx="50" cy="24" r="2.8" fill="#ff4fa3"/><circle cx="40" cy="30" r="1.8" fill="#5ce1e6"/><circle cx="60" cy="30" r="1.8" fill="#5ce1e6"/>`,
      koptelefoon: `<path d="M18 56c0-22 14-34 32-34s32 12 32 34" fill="none" stroke="${hk}" stroke-width="5"/><rect x="12" y="48" width="12" height="20" rx="5" fill="${hk}"/><rect x="76" y="48" width="12" height="20" rx="5" fill="${hk}"/><rect x="15" y="51" width="6" height="14" rx="3" fill="rgba(0,0,0,.3)"/><rect x="79" y="51" width="6" height="14" rx="3" fill="rgba(0,0,0,.3)"/>`,
      pan: `<ellipse cx="46" cy="28" rx="24" ry="9" fill="#3b3f4a" transform="rotate(-8 46 28)"/><ellipse cx="46" cy="26" rx="20" ry="6" fill="#565c6b" transform="rotate(-8 46 28)"/><path d="M68 22l26-8" stroke="#2b2116" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="24" r="4" fill="#fff"/><circle cx="40" cy="24" r="1.8" fill="#ffc83d"/>`,
      vis: `<path d="M22 28c8-8 30-10 44-2l10-8-2 14 2 14-10-8c-14 8-36 6-44-2z" fill="#ff9f1c" transform="translate(0 -6)"/><circle cx="30" cy="25" r="2" fill="#24160f"/><path d="M44 18v12M52 18v12" stroke="#d96a00" stroke-width="1.4"/>`,
      taart: `<rect x="30" y="18" width="40" height="16" rx="3" fill="#ffe0f0"/><path d="M30 22c4 4 8 4 10 0 3 4 7 4 10 0 3 4 7 4 10 0 2 4 6 4 10 0" fill="none" stroke="#ff7eb6" stroke-width="3"/><rect x="48" y="6" width="4" height="12" fill="#5ce1e6"/><path d="M50 0c-2 3-2 5 0 6 2-1 2-3 0-6z" fill="#ffb703"/><circle cx="38" cy="29" r="1.6" fill="#e63946"/><circle cx="60" cy="28" r="1.6" fill="#3a86ff"/>`,
      bloemen: `<path d="M22 44c6-8 16-12 28-12s22 4 28 12" fill="none" stroke="#2b9348" stroke-width="2.4"/>${[[24, 42, '#ff7eb6'], [34, 35, '#ffd23f'], [44, 32, '#fff'], [56, 32, '#ff7eb6'], [66, 35, '#cdb4db'], [76, 42, '#ffd23f']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-3.4" rx="2.4" ry="3.4" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="1.8" fill="#ff9f1c"/></g>`).join('')}`
    };
    let hoed = HD[a.hoed] || '';
    if (hoed && dy) hoed = op(dy, hoed);
    if (haarVoor && dy && a.hoofd !== 'robot') haarVoor = op(dy, haarVoor);
    const haarA = dy ? op(dy, haarAchter) : haarAchter;
    return { haarA, haarVoor, hoed };
  }

  function svg(av, size, extraAttr) {
    const a = fix(av);
    const u = 'w2a' + (++teller).toString(36) + '-';
    const s = size || 40;
    let defs = '';
    const rb = () => { if (!defs.includes(u + 'rb')) defs += `<linearGradient id="${u}rb" x1="0" y1="0" x2="0" y2="1">${RB.map((c, i) => `<stop offset="${i / (RB.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`; return `url(#${u}rb)`; };
    const verf = c => (c === 'regenboog' ? rb() : c);
    const hc = verf(a.hc), bc = verf(a.bc), hk = verf(a.hk), kk = verf(a.kk), gc = verf(a.gc), sk = a.skin, ec = a.ec;
    const H = HOOFD[a.hoofd] || HOOFD.rond, dy = H.top;
    const op = (y, inner) => (y ? `<g transform="translate(0 ${y})">${inner}</g>` : inner);
    const shade = 'rgba(0,0,0,.13)';

    // ---------- achtergrond
    const { bg } = svgAchtergrond({ a, u, get defs() { return defs; }, set defs(v) { defs = v; } });

    // ---------- effecten achter het hoofd
    const { fxAchter, fxVoor } = svgEffectenAchterHet({ a });

    // ---------- kleding
    const { kap, kleding, nek } = svgKleding({ a, kk, shade, sk });

    // ---------- haar achter het hoofd
    const { haarAchter } = svgHaarAchterHet({ a, hc });

    // ---------- hoofd
    const { hoofd } = svgHoofd({ a, H, shade, sk, u, get defs() { return defs; }, set defs(v) { defs = v; } });

    // ---------- extra's op het gezicht
    const { acc } = svgExtraSOp({ a });

    // ---------- ogen
    const { hartje, ogen, ster } = svgOgen({ a, ec, sk });

    // ---------- wenkbrauwen (in de haarkleur)
    const { brauw } = svgWenkbrauwenInDe({ a, hc });

    // ---------- neus
    const { neus } = svgNeus({ a, shade, sk });

    // ---------- mond
    const { mond } = svgMond({ a, hc });

    // ---------- baard: kin-deel (onder de mond) en snor-deel (over de mond)
    const { kin, snor } = svgBaardKinDeel({ a, bc });

    // ---------- bril
    const { bril } = svgBril({ a, gc, hartje, ster });

    // ---------- haar boven
    let { haarVoor } = svgHaarBoven({ a, hc, op });

    // ---------- hoed
    const svgHoedUit = svgHoed({ a, dy, haarAchter, hk, op, ster, haarVoor });
    const { haarA, hoed } = svgHoedUit;
    haarVoor = svgHoedUit.haarVoor;

    // ---------- maatje (rechtsonder)
    const MT = {
      papegaai: `<g transform="translate(78 74)"><path d="M-6 6c0-8 4-14 10-14s8 6 8 12l-2 14-12 2z" fill="#2fbf71"/><path d="M-4 10l-8 12 8-4z" fill="#3a86ff"/><circle cx="4" cy="-8" r="7" fill="#e63946"/><path d="M9 -10l6 3-6 3z" fill="#ffd23f"/><circle cx="5" cy="-10" r="1.6" fill="#24160f"/></g>`,
      kat: `<g transform="translate(82 88)"><path d="M-12 12c0-12 4-18 12-18s12 6 12 18z" fill="#ff9f1c"/><path d="M-10 -2l2-10 6 6zM10 -2l-2-10-6 6z" fill="#ff9f1c"/><circle cx="-4" cy="2" r="1.6" fill="#24160f"/><circle cx="4" cy="2" r="1.6" fill="#24160f"/><path d="M-1 5h2l-1 1.4z" fill="#ff6f91"/><path d="M-12 5h7M5 5h7M-11 8l6-1M5 7l6 1" stroke="#fff" stroke-width=".8"/></g>`,
      kikker: `<g transform="translate(82 88)"><ellipse cx="0" cy="6" rx="13" ry="9" fill="#3ddc84"/><circle cx="-6" cy="-3" r="5" fill="#3ddc84"/><circle cx="6" cy="-3" r="5" fill="#3ddc84"/><circle cx="-6" cy="-3" r="2.6" fill="#fff"/><circle cx="6" cy="-3" r="2.6" fill="#fff"/><circle cx="-6" cy="-2.6" r="1.3" fill="#24160f"/><circle cx="6" cy="-2.6" r="1.3" fill="#24160f"/><path d="M-6 7q6 4 12 0" fill="none" stroke="#1d7a45" stroke-width="1.4"/></g>`,
      eend: `<g transform="translate(82 88)"><ellipse cx="0" cy="6" rx="13" ry="8" fill="#ffd23f"/><circle cx="-4" cy="-4" r="7" fill="#ffd23f"/><path d="M-11 -4h-6l6 3z" fill="#ff8c1a"/><circle cx="-5" cy="-6" r="1.4" fill="#24160f"/><path d="M4 4q6-2 8 2" fill="none" stroke="#e6b800" stroke-width="1.4"/></g>`,
      hamster: `<g transform="translate(82 88)"><circle cx="0" cy="4" r="12" fill="#e9b48a"/><circle cx="-8" cy="-6" r="3.4" fill="#e9b48a"/><circle cx="8" cy="-6" r="3.4" fill="#e9b48a"/><ellipse cx="-6" cy="6" rx="4" ry="3" fill="#fff"/><ellipse cx="6" cy="6" rx="4" ry="3" fill="#fff"/><circle cx="-4" cy="0" r="1.5" fill="#24160f"/><circle cx="4" cy="0" r="1.5" fill="#24160f"/><circle cx="0" cy="3.4" r="1.2" fill="#ff6f91"/></g>`,
      slak: `<g transform="translate(80 90)"><path d="M-14 8h26c2 0 4-2 4-5l-4-1c0 2-1 2-2 2" fill="#c9e47a"/><circle cx="0" cy="0" r="9" fill="#c68642"/><path d="M0 0m0 0a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0 6 6 0 0 1-12 0" fill="none" stroke="#7a4a1f" stroke-width="1.4"/><path d="M14 2l2-8M17 2l3-7" stroke="#9cbf4a" stroke-width="1.2"/><circle cx="16" cy="-6" r="1.3" fill="#24160f"/><circle cx="20" cy="-5" r="1.3" fill="#24160f"/></g>`,
      octopus: `<g transform="translate(82 86)"><path d="M-10 0a10 10 0 0 1 20 0v6c0 2-2 4-3 8l-2-6-2 8-3-8-3 8-2-8-2 6c-1-4-3-6-3-8z" fill="#c58cff"/><circle cx="-4" cy="0" r="2" fill="#fff"/><circle cx="4" cy="0" r="2" fill="#fff"/><circle cx="-4" cy=".4" r="1" fill="#24160f"/><circle cx="4" cy=".4" r="1" fill="#24160f"/></g>`,
      draak: `<g transform="translate(82 86)"><path d="M-10 14c-2-10 0-20 10-22 8-1 12 4 12 10 0 4-2 6-6 6l-2 6z" fill="#2fbf71"/><path d="M-2 -8l2-6 2 6M4 -6l3-5 1 6" fill="#ffd23f"/><circle cx="4" cy="-1" r="1.6" fill="#24160f"/><path d="M12 4c4-1 6-3 8-6-1 4 0 6 2 8-4 0-7 0-10-2z" fill="#ff6b1a"/></g>`,
      poep: `<g transform="translate(82 88)"><path d="M-12 12c-3-6 2-9 6-9-3-4 1-9 6-9-1-4 2-7 4-8 0 3 2 5 4 6 4 1 5 6 2 9 4 0 7 4 4 11z" fill="#8d5a3b"/><circle cx="-3" cy="2" r="2.4" fill="#fff"/><circle cx="4" cy="2" r="2.4" fill="#fff"/><circle cx="-3" cy="2.4" r="1.2" fill="#24160f"/><circle cx="4" cy="2.4" r="1.2" fill="#24160f"/><path d="M-3 7q3.5 3 7 0" fill="none" stroke="#24160f" stroke-width="1.2"/></g>`,
      spook: `<g transform="translate(82 86)"><path d="M-10 14V0a10 10 0 0 1 20 0v14l-3.3-3-3.4 3-3.3-3-3.3 3-3.4-3z" fill="#fff" opacity=".95"/><ellipse cx="-3.4" cy="0" rx="1.8" ry="2.4" fill="#24160f"/><ellipse cx="3.4" cy="0" rx="1.8" ry="2.4" fill="#24160f"/><ellipse cx="0" cy="6" rx="2" ry="2.6" fill="#24160f"/></g>`,
      ufo: `<g transform="translate(80 18)"><path d="M-10 4l-4 12M10 4l4 12" stroke="#fff6a8" stroke-width="1" opacity=".7"/><path d="M-6 4L-12 18h24L6 4z" fill="#fff6a8" opacity=".35"/><ellipse cx="0" cy="2" rx="14" ry="5" fill="#a7b0be"/><path d="M-7 0a7 7 0 0 1 14 0z" fill="#8fd3ff"/><g fill="#ffd23f"><circle cx="-8" cy="3" r="1.2"/><circle cx="0" cy="4.4" r="1.2"/><circle cx="8" cy="3" r="1.2"/></g></g>`,
      eenhoorn: `<g transform="translate(82 88)"><path d="M-10 14c-2-8 0-16 8-18 6-2 12 2 12 8 0 3-2 5-5 5v5z" fill="#fff"/><path d="M0 -4l5-10 1 11z" fill="#ffd23f"/><path d="M-10 -2c4-4 8-4 10-2-3 1-6 4-8 8z" fill="#ff7eb6"/><circle cx="4" cy="2" r="1.4" fill="#24160f"/></g>`
    };
    const maatje = MT[a.maatje] ? (a.maatje === 'ufo' ? MT.ufo : `<g transform="translate(-9.9 -9.3) scale(1.06)">${MT[a.maatje]}</g>`) : '';

    // spook-hoofd heeft geen nek en geen kleding eronder nodig; alles in de afgeronde vorm knippen
    defs += `<clipPath id="${u}k"><rect width="100" height="100" rx="26"/></clipPath>`;
    const inhoud = bg + fxAchter + kap + kleding + nek + haarA + hoofd + acc + kin + mond + snor + neus + ogen + bril + haarVoor + brauw + hoed + maatje + fxVoor;
    return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" ${extraAttr || ''} aria-hidden="true"><defs>${defs}</defs><g clip-path="url(#${u}k)">${inhoud}</g></svg>`;
  }

  // ------------------------------------------------------------------ avatar-maker
  const CSS = `
.w2am{display:flex;flex-direction:column;gap:12px}
.w2am-top{display:flex;gap:14px;align-items:center}
.w2am-big{flex:none;border-radius:28px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.w2am-knop{display:flex;flex-direction:column;gap:8px;flex:1;min-width:0}
.w2am-knop button{border:0;border-radius:14px;padding:11px 12px;font-weight:700;font-size:15px;line-height:1.1;font-family:inherit;cursor:pointer;color:#14161f;background:#ffc83d;display:flex;align-items:center;justify-content:center;gap:6px}
.w2am-knop button.b2{background:#ff7eb6}
.w2am-knop button.b3{background:#2a2f44;color:#f2efe8}
.w2am-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.w2am-tabs::-webkit-scrollbar{display:none}
.w2am-tabs button{flex:none;border:1px solid #30344a;background:#1d202c;color:#c9ccd8;border-radius:999px;padding:8px 13px;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;white-space:nowrap}
.w2am-tabs button[aria-pressed=true]{background:#ffc83d;color:#14161f;border-color:#ffc83d}
.w2am-sub{font-size:13px;font-weight:700;color:#a3a6b9;margin:2px 0 -4px}
.w2am-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px}
.w2am-grid button{border:2px solid transparent;background:#1d202c;border-radius:16px;padding:4px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;color:#c9ccd8;font-weight:600;font-size:10.5px;line-height:1.15;font-family:inherit;text-align:center}
.w2am-grid button svg{display:block;border-radius:12px}
.w2am-grid button[aria-pressed=true]{border-color:#ffc83d;color:#fff}
.w2am-kl{display:flex;flex-wrap:wrap;gap:8px}
.w2am-kl button{width:34px;height:34px;border-radius:50%;border:3px solid #14161f;box-shadow:0 0 0 1.5px #30344a;cursor:pointer;padding:0}
.w2am-kl button[aria-pressed=true]{box-shadow:0 0 0 3px #ffc83d}
.w2am-kl button.rb{background:linear-gradient(#ff4d4d,#ff9f1c,#ffd23f,#3ddc84,#3a86ff,#8338ec)}
`;
  function zetCss(doc) {
    if (!doc || doc.getElementById('w2am-css')) return;
    const st = doc.createElement('style'); st.id = 'w2am-css'; st.textContent = CSS; doc.head.appendChild(st);
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  let laatsteTab = 0;
  /** Avatar-maker in een element. opts: { onChange(av), groot (px, standaard 108) }. Geeft { get, set } terug. */
  function editor(el, av, opts) {
    opts = opts || {};
    zetCss(el.ownerDocument);
    let cur = fix(av), tab = laatsteTab;
    const big = opts.groot || 108;
    function teken() {
      const g = GROEPEN[tab];
      const vormen = OPT[g.k].map(o => {
        const t = Object.assign({}, cur, { [g.k]: o });
        if (g.k === 'hoofd' && o === 'robot') t.eyes = cur.eyes === 'dots' ? 'robot' : cur.eyes;
        return `<button type="button" data-v="${esc(o)}" aria-pressed="${cur[g.k] === o}" aria-label="${esc(NAMEN[o] || o)}">${svg(t, 54)}<span>${esc(NAMEN[o] || o)}</span></button>`;
      }).join('');
      const kleuren = (g.c || []).map((ck, i) => `<p class="w2am-sub">${esc(g.ct[i])}</p><div class="w2am-kl">${KLEUR[ck].map(c => `<button type="button" data-k="${ck}" data-c="${esc(c)}" class="${c === 'regenboog' ? 'rb' : ''}" style="${c === 'regenboog' ? '' : 'background:' + c}" aria-pressed="${cur[ck] === c}" aria-label="${c === 'regenboog' ? 'Regenboog' : 'Kleur ' + c}"></button>`).join('')}</div>`).join('');
      el.innerHTML = `<div class="w2am">
        <div class="w2am-top">${svg(cur, big, 'class="w2am-big"')}<div class="w2am-knop">
          <button type="button" data-a="random">🎲 Verras me</button>
          <button type="button" class="b2" data-a="chaos">🤪 Zo gek mogelijk</button>
          ${opts.extra || ''}</div></div>
        <div class="w2am-tabs" role="tablist">${GROEPEN.map((x, i) => `<button type="button" data-t="${i}" aria-pressed="${i === tab}">${esc(x.t)}</button>`).join('')}</div>
        <div class="w2am-grid">${vormen}</div>${kleuren}</div>`;
      const act = el.querySelector('.w2am-tabs [aria-pressed=true]');
      if (act && act.scrollIntoView) try { act.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* oude WebView: niet erg */ }
    }
    const tabsScroll = () => { const t = el.querySelector('.w2am-tabs'); return t ? t.scrollLeft : 0; };
    el.addEventListener('click', e => {
      e.stopPropagation();   // de pagina eromheen (bv. Woordbord) hoeft deze tikken niet te zien
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      const sl = tabsScroll();
      if (b.dataset.t != null) { tab = laatsteTab = +b.dataset.t; teken(); return; }
      if (b.dataset.a === 'random') cur = random();
      else if (b.dataset.a === 'chaos') cur = chaos();
      else if (b.dataset.c != null) cur[b.dataset.k] = b.dataset.c;
      else if (b.dataset.v != null) {
        const k = GROEPEN[tab].k; cur[k] = b.dataset.v;
        if (k === 'hoofd' && b.dataset.v === 'robot' && cur.eyes === 'dots') cur.eyes = 'robot';
      } else return;
      cur = fix(cur);
      teken();
      const t = el.querySelector('.w2am-tabs'); if (t) t.scrollLeft = sl;
      if (opts.onChange) opts.onChange(cur);
    });
    teken();
    return { get: () => fix(cur), set: v => { cur = fix(v); teken(); } };
  }

  const api = { OPT, KLEUR, KEYS, GROEPEN, NAMEN, fix, random, chaos, robot, svg, code, uitCode, editor };
  root.W2AVATAR = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
