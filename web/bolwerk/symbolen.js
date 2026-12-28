/* W2 Apps — Bolwerk: vaste symbolen voor vliegend, verborgen, baas en pantser. Een vijand draagt het symbool, en een toren
   die er iets tegen kan draagt hetzelfde symbool: in de winkel, in de pop-up en op het veld.
   Wat een toren kan, komt uit zijn waarden (st) en volgt de regels van engine.js (kanRaken, golfAanval, raketDoel, salvo, klemRaakt);
   tests/bolwerk-symbolen.test.js speelt het voor elke toren na. Laad dit na engine.js. */
(function (root) {
  'use strict';
  const { TORENS, VIJANDEN, eigen } = typeof module === 'object' && module.exports ? require('./engine.js') : root.Bolwerk;
  // p = de vorm in een vak van 24 bij 24, kort = op een knopje, doet = wat het symbool bij een toren betekent
  const SOORTEN = {
    vliegt: { kl: '#8fd8ff', kort: 'Vliegers', doet: 'raakt vliegende vijanden', p: 'M2 8.5C6.5 7.5 9.8 9.5 12 13.5C14.2 9.5 17.5 7.5 22 8.5C19 10 17.8 12 17.4 15.2C15.4 14.4 13.3 15.4 12 18.2C10.7 15.4 8.6 14.4 6.6 15.2C6.2 12 5 10 2 8.5Z' },
    verborgen: { kl: '#d3b0ff', kort: 'Verborgen', doet: 'raakt verborgen vijanden', p: 'M2 12C5 7.2 8.3 5.5 12 5.5C15.7 5.5 19 7.2 22 12C19 16.8 15.7 18.5 12 18.5C8.3 18.5 5 16.8 2 12ZM12 8.2A3.8 3.8 0 1 0 12 15.8A3.8 3.8 0 1 0 12 8.2ZM12 10.3A1.7 1.7 0 1 1 12 13.7A1.7 1.7 0 1 1 12 10.3Z' },
    baas: { kl: '#ffd054', kort: 'Bazen', doet: 'is extra sterk tegen bazen', p: 'M3 7.5L7.6 11.5L12 4.5L16.4 11.5L21 7.5L19 18.5H5Z' },
    pantser: { kl: '#dde3ee', kort: 'Pantser', doet: 'gaat door pantser', p: 'M12 3L19.5 5.8V11.5C19.5 16.2 16.5 19.3 12 21C7.5 19.3 4.5 16.2 4.5 11.5V5.8Z' }
  };
  const LIJST = Object.keys(SOORTEN);

  /** De symbolen die een vijand draagt. */
  const vanVijand = v => LIJST.filter(k => VIJANDEN[v][k]);
  /** Raakt deze toren uit zichzelf een verborgen vijand? Wie niet hoeft te mikken (ring, klem, vaste richting of plek), hoeft hem ook niet te zien. */
  const raaktVerborgen = st => !!(st.ziet || st.golf || st.valstrik || st.richting || st.mik);
  /** De symbolen van een toren met waarden st (hulptorens vallen niet aan en hebben er zelf geen). */
  function vanToren(soort, st) {
    if (!st || TORENS[soort].geenAanval) return [];
    const kan = {
      vliegt: st.lucht && !st.valstrik,   // een klem ligt op de grond
      verborgen: raaktVerborgen(st),
      baas: (st.baasx || 1) > 1 || st.doel === 'sterkste',
      pantser: st.pantser || st.soort !== 'scherp' || st.brandDps > 0
    };
    return LIJST.filter(k => kan[k]);
  }
  /** De symbolen die een toren aan de torens in de buurt geeft. */
  const geeft = st => (st ? [['vliegt', st.buffLucht], ['verborgen', st.buffZiet], ['pantser', st.buffPantser]].filter(x => x[1]).map(x => x[0]) : []);
  const alles = (soort, st) => vanToren(soort, st).concat(geeft(st).map(k => '+' + k));
  /** Welke symbolen erbij komen met de volgende stap op pad i (of met de meesterupgrade, i = -1). */
  function erbij(t, i) {
    const na = eigen({ soort: t.soort, up: t.up.map((n, j) => n + (j === i ? 1 : 0)), meester: t.meester || i < 0 }), nu = alles(t.soort, eigen(t));
    return [...new Set(alles(t.soort, na).filter(k => !nu.includes(k)).map(k => k.replace('+', '')))];
  }
  /** Wat een nieuwe toren later nog kan leren: [{ k, n: naam van de eerste upgrade die het geeft }]. */
  function teLeren(soort) {
    const nu = alles(soort, eigen({ soort, up: [0, 0, 0] })), uit = [];
    for (let stap = 1; stap <= 5; stap++) TORENS[soort].paden.forEach((p, i) => {
      for (const k of alles(soort, eigen({ soort, up: [0, 1, 2].map(j => (j === i ? stap : 0)) }))) if (!nu.includes(k)) { nu.push(k); uit.push({ k: k.replace('+', ''), n: p.u[stap - 1].n }); }
    });
    return uit;
  }

  // ------------------------------------------------------------------ tekenen
  /** Het symbool als plaatje in de pagina; kl = extra klasse (bijvoorbeeld 'uit' voor wat een toren niet kan). */
  const svg = (k, kl) => `<svg class="sym ${k}${kl ? ' ' + kl : ''}" viewBox="0 0 24 24" role="img" aria-label="${SOORTEN[k].kort}"><path fill-rule="evenodd" d="${SOORTEN[k].p}"/></svg>`;
  const rij = l => l.map(k => svg(k)).join('');
  const plaatjes = new Map();
  /** Het symbool als klein rond plaatje voor op het veld, px beeldpunten breed. */
  function plaatje(k, px) {
    const id = k + px; let cv = plaatjes.get(id);
    if (cv) return cv;
    if (plaatjes.size > 120) plaatjes.clear();
    cv = root.document.createElement('canvas'); cv.width = cv.height = px;
    const c = cv.getContext('2d'), f = px / 24;
    c.setTransform(f, 0, 0, f, 0, 0);
    c.beginPath(); c.arc(12, 12, 11.2, 0, 7); c.fillStyle = 'rgba(14,18,16,.92)'; c.fill(); c.strokeStyle = SOORTEN[k].kl; c.lineWidth = 1.6; c.stroke();
    c.setTransform(f * 0.76, 0, 0, f * 0.76, 12 * f * 0.24, 12 * f * 0.24);
    c.fillStyle = SOORTEN[k].kl; c.fill(new root.Path2D(SOORTEN[k].p), 'evenodd');
    plaatjes.set(id, cv);
    return cv;
  }
  /** Symbolen l naast elkaar, met het midden op (x, y); d = breedte op het veld, f = beeldpunten per veldpunt. */
  function teken(c, l, x, y, d, f) {
    const px = Math.max(8, Math.round(d * f)), stap = d * 1.04;
    l.forEach((k, i) => c.drawImage(plaatje(k, px), x + (i - (l.length - 1) / 2) * stap - d / 2, y - d / 2, d, d));
  }

  const api = { SOORTEN, LIJST, vanVijand, vanToren, geeft, erbij, teLeren, svg, rij, teken };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.BolwerkSymbolen = api;
})(typeof window !== 'undefined' ? window : globalThis);
