/* W2 Apps — Tegeltjetegeltje: de tegels uit de hele wereld (eigen tekeningen in de stijl van elk land) en het verzamelalbum.
   Elk land heeft 5 soorten tegels (de 5 soorten van het spel). Leg je in een spel minstens 3 tegels van een soort op je
   muur, dan komt die tegel in je album. Met 3 tegels van een land speel je het volgende land vrij. */
(function (root) {
  'use strict';
  // [naam, achtergrond, tekening, accent, motief]
  const LANDEN = [
    { id: 'nl', naam: 'Nederland', stijl: 'Delfts blauw', vlag: '🇳🇱', bg: '#0f1d3a', bg2: '#182a52', acc: '#9fbbe6',
      feit: 'Vanaf de 17e eeuw maakten pottenbakkers in Delft blauw-witte tegels, als goedkopere variant op het Chinese porselein dat toen in de mode was.',
      tegels: [['Tulp', '#f3efe4', '#1f4fa0', '#7aa0d8', 'tulp'], ['Molen', '#1f4fa0', '#f3efe4', '#9fbbe6', 'molen'], ['Schip', '#efe4ef', '#6b2d6b', '#a874a8', 'schip'], ['Hoekjes', '#e9c869', '#1f4fa0', '#7a5a12', 'hoekjes'], ['Rozet', '#cfe2cf', '#2e6b3a', '#1f4fa0', 'rozet']] },
    { id: 'pt', naam: 'Portugal', stijl: 'Azulejos', vlag: '🇵🇹', bg: '#0e2236', bg2: '#173553', acc: '#f2c230',
      feit: 'In Portugal zitten hele gevels, stations en kerken onder de azulejos. Het woord komt waarschijnlijk van het Arabische az-zulayj: gepolijst steentje.',
      tegels: [['Bloem', '#f5f2ea', '#1d4fa3', '#e8b52e', 'bloem4'], ['Ster', '#f2c230', '#1d4fa3', '#f5f2ea', 'ster8'], ['Ruit', '#2f8f6a', '#f5f2ea', '#f2c230', 'ruit'], ['Kruisbloem', '#1d4fa3', '#f5f2ea', '#f2c230', 'kruisbloem'], ['Cirkels', '#e07b39', '#f5f2ea', '#1d4fa3', 'cirkels']] },
    { id: 'ma', naam: 'Marokko', stijl: 'Zellige', vlag: '🇲🇦', bg: '#1d140c', bg2: '#2f2215', acc: '#e1b84a',
      feit: 'Zellige is mozaïek van kleine, met de hand gehakte stukjes geglazuurde tegel, gelegd in sterpatronen. Je ziet het onder meer in de oude stad van Fez.',
      tegels: [['Groene ster', '#1f7a4d', '#f3eee4', '#e1b84a', 'ster8'], ['Blauwe ruit', '#1d5fa8', '#f3eee4', '#7fc2e8', 'ruit'], ['Terracotta', '#b5532f', '#f3eee4', '#e1b84a', 'rozet'], ['Wit mozaïek', '#f3eee4', '#1f7a4d', '#1d5fa8', 'kruisbloem'], ['Zwarte ster', '#262626', '#e1b84a', '#f3eee4', 'ster8']] },
    { id: 'tr', naam: 'Turkije', stijl: 'Iznik', vlag: '🇹🇷', bg: '#0c1a30', bg2: '#142a4a', acc: '#2fa7a0',
      feit: 'In Iznik maakten ze in de 16e eeuw tegels met tulpen, anjers en granaatappels voor de paleizen en moskeeën van Istanbul. Het helderrood was hun specialiteit.',
      tegels: [['Anjer', '#f7f4ee', '#c8362b', '#1c3f94', 'anjer'], ['Tulp', '#1c3f94', '#f7f4ee', '#c8362b', 'tulp'], ['Turkoois', '#2fa7a0', '#f7f4ee', '#1c3f94', 'rozet'], ['Granaatappel', '#c8362b', '#f7f4ee', '#3b8a3e', 'bloem4'], ['Rank', '#3b8a3e', '#f7f4ee', '#c8362b', 'kruisbloem']] },
    { id: 'mx', naam: 'Mexico', stijl: 'Talavera', vlag: '🇲🇽', bg: '#1a1630', bg2: '#2a2350', acc: '#f2c12e',
      feit: 'Talavera is beschilderd aardewerk uit Puebla, met wortels in het Spaanse Talavera de la Reina. Felle kleuren: blauw, geel, oranje en groen.',
      tegels: [['Zon', '#f2c12e', '#2148a6', '#e8742a', 'zon'], ['Blauwe bloem', '#2148a6', '#f6f2e6', '#f2c12e', 'bloem4'], ['Oranje ster', '#e8742a', '#f6f2e6', '#2148a6', 'ster8'], ['Groene rank', '#3c9a4a', '#f6f2e6', '#f2c12e', 'rozet'], ['Wit lint', '#f6f2e6', '#2148a6', '#e8742a', 'kruisbloem']] },
    { id: 'it', naam: 'Italië', stijl: 'Majolica van Amalfi', vlag: '🇮🇹', bg: '#0b2234', bg2: '#123552', acc: '#f6d743',
      feit: 'Aan de Amalfikust zie je overal majolica-tegels met citroenen, zon en zee; het dorp Vietri sul Mare staat erom bekend.',
      tegels: [['Citroen', '#f8f6ef', '#e8c21a', '#3d8a3a', 'citroen'], ['Zee', '#1f6fb5', '#f8f6ef', '#7fc6e6', 'golf'], ['Zon', '#f6d743', '#1f6fb5', '#e8742a', 'zon'], ['Olijf', '#69a84f', '#f8f6ef', '#f6d743', 'bloem4'], ['Lagune', '#49b7c9', '#f8f6ef', '#1f6fb5', 'cirkels']] },
    { id: 'jp', naam: 'Japan', stijl: 'Patronen en porselein', vlag: '🇯🇵', bg: '#14141c', bg2: '#22222e', acc: '#f4c6d0',
      feit: 'Seigaiha, het patroon van overlappende golven, is eeuwenoud en staat voor rust en geluk. Je ziet het op kimono\'s, borden en tegels.',
      tegels: [['Golven', '#22325e', '#f5f1e8', '#7f95c8', 'golf'], ['Sakura', '#f4c6d0', '#c0395b', '#f5f1e8', 'sakura'], ['Rode zon', '#f5f1e8', '#c0392b', '#22325e', 'stip'], ['Bamboe', '#5f8a3c', '#f5f1e8', '#2e4a1c', 'bamboe'], ['Goud', '#d8b04a', '#22325e', '#f5f1e8', 'ruit']] },
    { id: 'ir', naam: 'Iran', stijl: 'Isfahan', vlag: '🇮🇷', bg: '#081c24', bg2: '#0f2e3a', acc: '#1fa2b5',
      feit: 'In Isfahan zijn koepels, poorten en hele pleinen bekleed met turquoise en kobaltblauwe tegels, met eindeloze bloemen- en sterpatronen.',
      tegels: [['Turkoois', '#1fa2b5', '#f1ece0', '#e8b923', 'ster8'], ['Kobalt', '#1b3c8f', '#f1ece0', '#e8b923', 'bloem4'], ['Saffraan', '#e8b923', '#1b3c8f', '#1fa2b5', 'rozet'], ['Ivoor', '#f1ece0', '#1b3c8f', '#1fa2b5', 'kruisbloem'], ['Cipres', '#2f7d4f', '#f1ece0', '#e8b923', 'tulp']] }
  ];
  const land = id => LANDEN.find(l => l.id === id) || LANDEN[0];

  // ------------------------------------------------------------------ motieven (in een vak van 100 × 100)
  const M = {
    tulp: (f, a) => `<path d="M50 88V48" stroke="${f}" stroke-width="5" stroke-linecap="round"/><path d="M50 74c-14-2-22-12-24-22 10 2 20 8 24 18M50 66c12-2 20-10 22-20-10 2-18 8-22 16" fill="${a}"/><path d="M36 24c0 14 4 24 14 24s14-10 14-24l-7 8-7-12-7 12z" fill="${f}"/>`,
    molen: (f, a) => `<path d="M42 90l3-36h10l3 36z" fill="${f}"/><g stroke="${f}" stroke-width="4" stroke-linecap="round"><path d="M50 50L22 22M50 50l28-28M50 50L22 78M50 50l28 28"/></g><g fill="${a}"><path d="M24 20l8-2 14 14-8 2zM76 20l2 8-14 14-2-8zM24 80l-2-8 14-14 2 8zM76 80l-8 2-14-14 8-2z"/></g><circle cx="50" cy="50" r="5" fill="${f}"/><path d="M14 90h72" stroke="${f}" stroke-width="3"/>`,
    schip: (f, a) => `<path d="M18 64h64l-10 14H28z" fill="${f}"/><path d="M50 18v46" stroke="${f}" stroke-width="3"/><path d="M52 22c14 8 18 22 16 38H52z" fill="${a}"/><path d="M48 28c-10 8-14 18-14 32h14z" fill="${f}" opacity=".85"/><path d="M14 86c8-4 14 4 22 0s14-4 22 0 14 4 22 0" stroke="${f}" stroke-width="2.5" fill="none"/>`,
    hoekjes: (f, a) => `<g fill="${f}">${[[0, 0, 0], [100, 0, 90], [100, 100, 180], [0, 100, 270]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0h22c0 6-4 10-10 12 6 2 10 6 10 10H0zM0 22c2 2 6 2 8 0"/>`).join('')}</g><circle cx="50" cy="50" r="13" fill="none" stroke="${f}" stroke-width="3"/><g fill="${a}">${[0, 45, 90, 135, 180, 225, 270, 315].map(r => `<ellipse cx="50" cy="40" rx="3" ry="6" transform="rotate(${r} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="4" fill="${f}"/>`,
    rozet: (f, a) => `<g fill="${f}">${[0, 45, 90, 135, 180, 225, 270, 315].map(r => `<ellipse cx="50" cy="28" rx="9" ry="17" transform="rotate(${r} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="12" fill="${a}"/><circle cx="50" cy="50" r="5" fill="${f}"/>`,
    bloem4: (f, a) => `<g fill="${f}">${[0, 90, 180, 270].map(r => `<path transform="rotate(${r} 50 50)" d="M50 50C38 38 38 18 50 10c12 8 12 28 0 40z"/>`).join('')}</g><g fill="${a}">${[45, 135, 225, 315].map(r => `<path transform="rotate(${r} 50 50)" d="M50 50c-5-6-5-14 0-20 5 6 5 14 0 20z"/>`).join('')}</g><circle cx="50" cy="50" r="7" fill="${a}"/>${[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${f}"/>`).join('')}`,
    ster8: (f, a) => `<g fill="${f}"><rect x="26" y="26" width="48" height="48"/><rect x="26" y="26" width="48" height="48" transform="rotate(45 50 50)"/></g><g fill="${a}"><rect x="38" y="38" width="24" height="24"/><rect x="38" y="38" width="24" height="24" transform="rotate(45 50 50)"/></g><circle cx="50" cy="50" r="5" fill="${f}"/>${[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<path d="M${x} ${y - 12}L${x + 12} ${y}L${x} ${y + 12}L${x - 12} ${y}z" fill="${a}"/>`).join('')}`,
    ruit: (f, a) => `<g stroke="${f}" stroke-width="4" fill="none"><path d="M50 4L96 50 50 96 4 50z"/><path d="M50 26L74 50 50 74 26 50z"/><path d="M4 4l92 92M96 4L4 96" opacity=".5"/></g><path d="M50 38l12 12-12 12-12-12z" fill="${a}"/>`,
    kruisbloem: (f, a) => `<g fill="${f}"><rect x="44" y="10" width="12" height="80" rx="6"/><rect x="10" y="44" width="80" height="12" rx="6"/></g><g fill="${a}">${[[50, 12], [88, 50], [50, 88], [12, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g><circle cx="50" cy="50" r="13" fill="${a}"/><circle cx="50" cy="50" r="6" fill="${f}"/>`,
    cirkels: (f, a) => `<g fill="none" stroke="${f}" stroke-width="4">${[[0, 0], [100, 0], [0, 100], [100, 100], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="36"/>`).join('')}</g><circle cx="50" cy="50" r="8" fill="${a}"/>${[[50, 0], [50, 100], [0, 50], [100, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${a}"/>`).join('')}`,
    anjer: (f, a) => `<path d="M50 90V54" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M50 74c-10 0-18-6-20-14 8 0 16 4 20 10" fill="${a}"/><path d="M28 46c4-20 40-20 44 0-6-4-10-2-12 2-2-6-6-8-10-8s-8 2-10 8c-2-4-6-6-12-2z" fill="${f}"/><path d="M32 48c6 6 30 6 36 0l-4 8H36z" fill="${a}"/><circle cx="50" cy="20" r="4" fill="${f}"/>`,
    golf: (f, a) => { let s = ''; for (const [x, y] of [[0, 30], [50, 30], [100, 30], [25, 60], [75, 60], [0, 90], [50, 90], [100, 90]]) for (const [r, c] of [[26, f], [19, a], [12, f], [5, a]]) s += `<path d="M${x - r} ${y}a${r} ${r} 0 0 1 ${r * 2} 0z" fill="${c}"/>`; return s; },
    sakura: (f, a) => `<g fill="${f}">${[0, 72, 144, 216, 288].map(r => `<path transform="rotate(${r} 50 50)" d="M50 50c-14-8-16-26-6-32l6 6 6-6c10 6 8 24-6 32z"/>`).join('')}</g><circle cx="50" cy="50" r="7" fill="${a}"/><g fill="${f}" opacity=".5"><circle cx="16" cy="16" r="5"/><circle cx="86" cy="84" r="5"/></g>`,
    zon: (f, a) => `<g fill="${a}">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 6l6 16H44z"/>`).join('')}</g><circle cx="50" cy="50" r="22" fill="${f}"/><circle cx="50" cy="50" r="12" fill="${a}"/>`,
    stip: (f, a) => `<circle cx="50" cy="50" r="28" fill="${f}"/><g stroke="${a}" stroke-width="2" opacity=".35">${[12, 88].map(y => `<path d="M10 ${y}h80"/>`).join('')}</g>`,
    citroen: (f, a) => `<path d="M30 26c10-10 26-6 30 2" stroke="${a}" stroke-width="3" fill="none"/><path d="M58 28c8-10 20-8 24-2-8 6-18 6-24 2z" fill="${a}"/><path d="M40 30c-8 4-12 14-8 24-6 2-8 10-2 14 2 10 14 18 28 14 14-4 22-18 18-32-2-8-8-14-16-16-6-6-14-8-20-4z" fill="${f}"/><path d="M48 46c6-4 14-2 18 4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/><path d="M24 74c4-6 10-8 16-6-2 6-8 10-16 6z" fill="${a}"/>`,
    bamboe: (f, a) => `<g fill="${f}"><rect x="28" y="6" width="10" height="88" rx="4"/><rect x="58" y="6" width="10" height="88" rx="4"/></g><g stroke="${a}" stroke-width="3">${[28, 56, 80].map(y => `<path d="M26 ${y}h14M56 ${y - 12}h14"/>`).join('')}</g><g fill="${f}"><path d="M38 40c10-8 20-8 26-4-8 6-18 8-26 4zM68 64c8-6 16-6 22-2-8 6-16 6-22 2z"/></g>`
  };
  /** Tegel als SVG-inhoud (100 × 100). opts.klein: zonder glans; opts.vaag: alleen als schaduw op de muur. */
  function tegelSVG(landId, soort, opts) {
    opts = opts || {};
    const L = land(landId), t = L.tegels[soort] || L.tegels[0];
    const [, bg, fg, ac, mot] = t;
    const clip = 'tg' + landId + soort;
    if (opts.vaag) return `<rect x="3" y="3" width="94" height="94" rx="14" fill="${bg}" opacity=".22"/><g opacity=".22" clip-path="url(#${clip})">${(M[mot] || M.rozet)(fg, ac)}</g><defs><clipPath id="${clip}"><rect x="3" y="3" width="94" height="94" rx="14"/></clipPath></defs>`;
    return `<defs><clipPath id="${clip}"><rect x="3" y="3" width="94" height="94" rx="14"/></clipPath></defs>
      <rect x="3" y="3" width="94" height="94" rx="14" fill="${bg}"/>
      <g clip-path="url(#${clip})">${(M[mot] || M.rozet)(fg, ac)}</g>
      ${opts.klein ? '' : '<path d="M14 10h50c-20 4-36 14-44 30z" fill="#fff" opacity=".18"/>'}
      <rect x="3" y="3" width="94" height="94" rx="14" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3"/>`;
  }
  const tegelNaam = (landId, soort) => land(landId).tegels[soort][0];

  const api = { LANDEN, land, tegelSVG, tegelNaam };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TEGELS = api;
})(typeof window !== 'undefined' ? window : globalThis);
