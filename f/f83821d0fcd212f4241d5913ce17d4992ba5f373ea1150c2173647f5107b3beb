/* W2 Apps — Radio: de zenders. De plek in de lijst (min 5) staat in het kasteel als jukebox-nummer in de database
   (/kas/kamer/<jij>/j, hoogstens 19): dus alleen achteraan aanvullen, nooit omgooien, en niet meer dan vijftien.
   tools/zenders-check.js kijkt of elke zender nog te horen is en of hij doorgeeft welk liedje er speelt. */
(function (root) {
  'use strict';
  const T = 'https://playerservices.streamtheworld.com/api/livestream-redirect/', Q = 'https://stream.qmusic.nl/', N = 'https://icecast.omroep.nl/';
  // [id, naam, groep, twee kleuren, stream, raad: 1 = geschikt voor Raad de hit]
  const L = [
    ['qmusic', 'Qmusic', 'groot', '#e4002b', '#fff', Q + 'qmusic/mp3', 1],
    ['r538', 'Radio 538', 'groot', '#5b2a86', '#ffd400', T + 'RADIO538.mp3', 1],
    ['npo2', 'NPO Radio 2', 'groot', '#d9001b', '#fff', N + 'radio2-bb-mp3', 1],
    ['npo3', 'NPO 3FM', 'groot', '#ff6b00', '#111', N + '3fm-bb-mp3', 1],
    ['sky', 'Sky Radio', 'groot', '#0a6cc4', '#fff', T + 'SKYRADIO.mp3', 1],
    ['r10', 'Radio 10', 'groot', '#ffb400', '#1a1a1a', T + 'RADIO10.mp3', 1],
    ['jaren80', 'Jaren 80', 'thema', '#c2187a', '#ffe45c', T + 'TLPSTR20.mp3', 1],
    ['jaren90', 'Jaren 90', 'thema', '#00897b', '#e8ff6a', T + 'TLPSTR22.mp3', 1],
    ['fout', 'Het Foute Uur', 'thema', '#ff3d8b', '#fff', Q + 'fouteuur/mp3', 1],
    ['dance', 'Dance', 'thema', '#1b1b3a', '#4be3ff', T + 'TLPSTR01.mp3', 0],
    ['nl', 'Nederlandstalig', 'thema', '#ff7f11', '#fff', N + 'radio2-sterrennl-mp3', 0],
    ['nl100', '100% NL', 'thema', '#1e4fa3', '#fff', T + '100PNL_MP3.mp3', 0],
    ['nonstop', 'Non-stop hits', 'thema', '#7a1fa2', '#fff', Q + 'nonstop/mp3', 1],
    ['feest', 'Feest', 'thema', '#e6a700', '#3a0a5c', T + 'TLPSTR16.mp3', 0],
    ['top40', 'Top 40', 'thema', '#101010', '#ff4747', Q + 'top40/mp3', 1]
  ];
  const ZENDERS = L.map(([id, naam, groep, kleur, letter, url, raad]) => ({ id, naam, groep, kleur, letter, url, raad: !!raad,
    omgekeerd: url.startsWith(Q) }));   // Qmusic geeft "TITEL - ARTIEST" door, de rest andersom
  const JUKE = 5;   // de eerste vijf jukebox-nummers zijn de eigen deuntjes van het kasteel
  const api = {
    ZENDERS, JUKE,
    plek: id => ZENDERS.findIndex(z => z.id === id),
    /** Welke zender hoort bij jukebox-nummer j? null = een deuntje van het kasteel. */
    vanJuke: j => ZENDERS[(+j | 0) - JUKE] || null
  };
  if (typeof module !== 'undefined') module.exports = api; else root.W2Zenders = api;
})(typeof window !== 'undefined' ? window : globalThis);
