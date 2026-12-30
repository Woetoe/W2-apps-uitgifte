/* W2 Apps — indeling van het startscherm (december 2026).
   Samen, Persoonlijk en Spellen staan in groepen met kleine tegels (symbool + naam), zodat je bijna niet hoeft te scrollen.
   - Symbolen kies je zelf: 'rustig' (dikke witte lijnen op de kleur van de groep) of 'plaatjes' (de eigen tekening per
     onderdeel). Spellen houden altijd hun eigen plaatje. Bewaard per apparaat (W2D 'start-symbolen').
     Instellen: onderaan elk tabblad › Symbolen, of in Instellingen.
   - Zoeken (vergrootglas bovenaan): alle onderdelen en spellen, met de uitleg erbij, ook wat je verborgen hebt.
   - Snel naar (Overzicht): vier vaste onderdelen die je zelf kiest (W2D 'snel-vast'); tot die tijd wat je laatst gebruikte.
   De tegels zelf staan in index.html (app) en tools/web/index.html; de opmaak staat in indeling.css.
   Nieuw onderdeel? Zet het in ONDERDELEN en geef het een symbool in PAD (tests/indeling.test.js controleert dat). */
(function (root) {
  'use strict';
  const SLEUTEL = 'start-symbolen', SNEL = 'snel-vast', MAX_SNEL = 4;
  const STIJLEN = [
    { id: 'rustig', naam: 'Rustig', uitleg: 'Dikke witte lijnen, met een kleur per groep' },
    { id: 'plaatjes', naam: 'Plaatjes', uitleg: 'De eigen tekening van elk onderdeel' }
  ];
  const GROEPEN = [
    { id: 'eten', naam: 'Eten & drinken' },
    { id: 'plan', naam: 'Plannen & delen' },
    { id: 'thuis', naam: 'Thuis & hobby' },
    { id: 'regel', naam: 'Regelen' },
    { id: 'sport', naam: 'Sport' },
    { id: 'leer', naam: 'Leren & kijken' }
  ];
  const OVERIG = { id: 'overig', naam: 'Overig' };
  /* Per onderdeel (map in www/) de groep; de volgorde hier is de volgorde op het scherm. */
  const ONDERDELEN = {
    weekmenu: 'eten', recepten: 'eten', receptlijst: 'eten', voorraad: 'eten', bak: 'eten', smaak: 'eten', bier: 'eten', wijn: 'eten', drank: 'eten', uiteten: 'eten',
    reizen: 'plan', aftellen: 'plan', kosten: 'plan', prikker: 'plan',
    planten: 'thuis', spullen: 'thuis', verzameling: 'thuis', bonnen: 'thuis',
    projecten: 'regel', taken: 'regel', huis: 'regel', kluis: 'regel', aandelen: 'regel', gereedschap: 'regel', radio: 'regel', abonnementen: 'regel',
    hardlopen: 'sport', fitness: 'sport', judo: 'sport',
    rai: 'leer', film: 'leer', boek: 'leer', sportlive: 'leer', jaar: 'leer'
  };
  // Symbolen: lijntekeningen op 24×24 (Lucide, ISC-licentie; judo is eigen werk). g-… horen bij de groepen van Spellen.
  const PAD = {
    weekmenu: 'M8 2v3 M16 2v3 M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z M3 9h18 M8 13h.01 M12 13h.01 M16 13h.01 M8 17h.01 M12 17h.01 M16 17h.01',
    recepten: 'M12 5v16 M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z',
    receptlijst: 'M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z M6 17h12',
    voorraad: 'M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M5 10h14 M15 7v6',
    bak: 'M16 13H3 M16 17H3 M7.2 7.9l-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6 M7 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    smaak: 'M8 9a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M2 15a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',
    bier: 'M17 11h1a3 3 0 0 1 0 6h-1 M9 12v6 M13 12v6 M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5 M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8',
    wijn: 'M8 22h8 M7 10h10 M12 15v7 M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5',
    drank: 'M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207z M12 12v10 M7 22h10',
    reizen: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2',
    aftellen: 'M5 22h14 M5 2h14 M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22 M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
    kosten: 'M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17 M7 21l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9 M2 16l6 6 M13.1 9a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0 M3 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    planten: 'M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3 M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4 M5 21h14',
    prikker: 'M8 2v4 M16 2v4 M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8 M3 10h18 M16 20l2 2 4-4',
    uiteten: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7',
    bonnen: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z M8 8h8 M8 12h8 M8 16h4',
    abonnementen: 'M3 12a9 9 0 0 1 9-9 9.750 9.750 0 0 1 6.740 2.740L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-9 9 9.750 9.750 0 0 1-6.740-2.740L3 16 M8 16H3v5',
    jaar: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M5.600 5.600l2.800 2.800 M15.600 15.600l2.800 2.800 M5.600 18.400l2.800-2.800 M15.600 8.400l2.800-2.800',
    spullen: 'M3 8h18v4H3z M12 8v13 M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7 M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5',
    verzameling: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0 M6 12c0-1.7.7-3.2 1.8-4.2 M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M18 12c0 1.7-.7 3.2-1.8 4.2',
    projecten: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0 M16.24 7.76l-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z',
    taken: 'M21.801 10A10 10 0 1 1 17 3.335 M9 11l3 3L22 4',
    huis: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z',
    kluis: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z M7 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0 M7.9 7.9l2.7 2.7 M16 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0 M13.4 10.6l2.7-2.7 M7 16.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0 M7.9 16.1l2.7-2.7 M16 16.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0 M13.4 13.4l2.7 2.7 M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    aandelen: 'M16 7h6v6 M22 7l-8.5 8.5-5-5L2 17',
    radio: 'M6 9l11 -5 M4 9h16a1 1 0 0 1 1 1v9a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-9a1 1 0 0 1 1 -1z M8 12a2.500 2.500 0 1 0 .01 0 M14 13h4 M14 17h4',
    gereedschap: 'M7 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1h3 M3 8h4 M3 12h3 M3 16h4 M15 3h5v5h-1v13h-3v-13h-1z',
    hardlopen: 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0 M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0 M16 17h4 M4 13h4',
    fitness: 'M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z M2.5 21.5l1.4-1.4 M20.1 3.9l1.4-1.4 M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z M9.6 14.4l4.8-4.8',
    judo: 'M2 9h20v4H2z M9.5 8.5h5v5h-5z M10 13.5L6.5 21l3 .5L12 15l2.5 6.5l3-.5L14 13.5',
    rai: 'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z M22 10v6 M6 12.5V16a6 3 0 0 0 12 0v-3.5',
    sportlive: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z M12 5v14 M6 10l1.500 -1v6 M15.500 9h3v3h-3v3h3',
    film: 'M12.296 3.464l3.02 3.956 M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M6.18 5.276l3.1 3.899',
    boek: 'M4 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z M7 3v18 M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z',
    'g-feest': 'M10 2.015a3 3 0 0 1 .836 3.216 M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2 M15 2h.01 M21 16h.01 M22 11.764a3 3 0 0 0-4.246.247 M22 7h.01 M3.828 15.828 8.13 20.13 M5.46 11.462l7.001 7 M6 3h.01 M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z',
    'g-bord': 'M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456 M15 5l1.425-1.425 M17 8l1.53-1.53 M9.713 12.185 7 18',
    'g-kaart': 'M4 10h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2z M17.92 14l3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6 M6 18h.01 M10 14h.01 M15 6h.01 M18 9h.01',
    'g-actie': 'M6 11L10 11 M8 9L8 13 M15 12L15.01 12 M18 10L18.01 10 M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5',
    'g-solo': 'M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2 M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2 M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3 M4 22h16 M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3',
    'g-puzzel': 'M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z',
    'g-dag': 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M12 2v2 M12 20v2 M4.93 4.93l1.41 1.41 M17.66 17.66l1.41 1.41 M2 12h2 M20 12h2 M6.34 17.66l-1.41 1.41 M19.07 4.93l-1.41 1.41',
    'g-fav': 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z',
    zoek: 'M21 21l-4.34-4.34 M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0'
  };

  const stijl = x => (STIJLEN.some(s => s.id === x) ? x : 'rustig');
  /** De groepen met wat erin zit, voor de onderdelen die op een tabblad staan (onbekende achteraan bij Overig). */
  function verdeel(sleutels) {
    const orde = Object.keys(ONDERDELEN);
    const groep = k => ONDERDELEN[k] || OVERIG.id;
    return GROEPEN.concat(OVERIG)
      .map(g => ({ g, k: sleutels.filter(k => groep(k) === g.id).sort((a, b) => orde.indexOf(a) - orde.indexOf(b)) }))
      .filter(x => x.k.length);
  }
  const plat = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, '');
  /** Zoeken in [{ naam, uitleg }]: alle woorden moeten voorkomen. Naam die ermee begint eerst, dan in de naam, dan in de uitleg. */
  function zoek(lijst, tekst) {
    const w = plat(tekst).split(' ').filter(Boolean);
    if (!w.length) return lijst.slice();
    const rang = x => {
      const n = plat(x.naam), alles = n + ' ' + plat(x.uitleg);
      if (!w.every(t => alles.includes(t))) return -1;
      return n.startsWith(w[0]) ? 0 : w.every(t => n.includes(t)) ? 1 : 2;
    };
    return lijst.map((x, i) => ({ x, i, r: rang(x) })).filter(o => o.r >= 0).sort((a, b) => a.r - b.r || a.i - b.i).map(o => o.x);
  }
  /** Wat er bij Snel naar staat: je eigen keuze, of anders wat je laatst gebruikte, aangevuld tot vier. */
  function snelLijst(vast, laatst, bestaat) {
    const eigen = Array.isArray(vast) ? vast.filter(bestaat) : [];
    if (eigen.length) return eigen.slice(0, MAX_SNEL);
    return [...new Set((laatst || []).concat(['weekmenu', 'taken', 'wereldprik', 'recepten']))].filter(bestaat).slice(0, MAX_SNEL);
  }
  const teken = naam => (PAD[naam] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PAD[naam]}"/></svg>` : '');

  const api = { SLEUTEL, SNEL, STIJLEN, GROEPEN, ONDERDELEN, PAD, stijl, verdeel, zoek, snelLijst };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de pagina
  const doc = root.document;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const stil = e => { if (root.W2 && root.W2.stil) root.W2.stil(e, 'indeling'); };
  const get = (k, d) => { try { return root.W2D ? root.W2D.get(k, d) : JSON.parse(localStorage.getItem('w2d-' + k) || 'null') ?? d; } catch (e) { stil(e); return d; } };
  const set = (k, v) => { try { if (root.W2D) root.W2D.set(k, v); else localStorage.setItem('w2d-' + k, JSON.stringify(v)); } catch (e) { stil(e); } };

  const nu = () => stijl(get(SLEUTEL, 'rustig'));
  /** De keuze op de pagina zetten: de opmaak kijkt naar data-symbolen. */
  const pasToe = () => { doc.documentElement.dataset.symbolen = nu(); };
  function kies(id) { set(SLEUTEL, stijl(id)); pasToe(); }

  const sleutel = el => el.dataset.keuze || (el.getAttribute('href') || '').split('/')[0];
  const naam = el => el.dataset.naam || ((el.querySelector('b') || el).textContent || '').trim();
  const uitleg = el => { const s = el.querySelector(':scope > div > span'); return el.dataset.uitleg || (s ? s.textContent.trim() : ''); };
  const alleTegels = () => Array.from(doc.querySelectorAll('.panel[id^="p-"] a.tile')).filter(t => !t.closest('#quick'));

  /** Symbool naast de tekening op een tegel (de opmaak toont er één van). */
  function symbool(t) {
    const k = sleutel(t);
    if (!ONDERDELEN[k] || !PAD[k] || t.querySelector(':scope > .ig-sym')) return;
    const s = doc.createElement('span');
    s.className = 'ig-sym ig-' + ONDERDELEN[k]; s.innerHTML = teken(k);
    const art = t.querySelector(':scope > svg');
    if (art) art.after(s); else t.prepend(s);
    t.classList.add('ig-heeft');
  }
  // Lange namen breken op een logische plek af als ze niet passen
  const BREEK = { tegeltje: 'Tegeltje|tegeltje', schuiver: 'Kroon|schuiver', kudde: 'Eenhoorn|kudde', molrat: 'Mollen|oorlog' };
  function breek(t) {
    const d = BREEK[sleutel(t)], b = t.querySelector('b');
    if (d && b && b.textContent === d.replace('|', '')) b.innerHTML = d.replace('|', '<wbr>');
  }
  /** De tegels van een tabblad onder kopjes zetten (tegels worden verplaatst, niet gekopieerd). */
  function groepeer(p) {
    const oud = p.querySelector(':scope > .tiles');
    if (!oud || p.querySelector('.ig-groep')) return;
    const tegels = new Map(Array.from(oud.querySelectorAll(':scope > a.tile')).map(t => [sleutel(t), t]));
    verdeel([...tegels.keys()]).forEach(({ g, k }) => {
      const w = doc.createElement('section');
      w.className = 'ig-groep'; w.dataset.g = g.id;
      w.innerHTML = `<h3>${esc(g.naam)}</h3><div class="tiles"></div>`;
      k.forEach(x => w.querySelector('.tiles').appendChild(tegels.get(x)));
      oud.before(w);
    });
    const leeg = doc.createElement('div');
    leeg.className = 'ig-leeg';
    leeg.innerHTML = '<b>Niets op dit scherm</b>Tik op + Toevoegen om te kiezen wat je hier wilt.';
    oud.replaceWith(leeg);
  }
  /** Icoon bij een groep van Spellen: lijn of emoji, wat bij de gekozen symbolen past. */
  const groepIcoon = (id, em) => `<span class="ig-lijn">${teken('g-' + id)}</span><span class="ig-em">${esc(em)}</span>`;

  // ---------------------------------------------------------------- bladen (opmaak .sk-blad uit startkeuze.js)
  function blad(titel, uitlegTekst, inhoud) {
    if (root.__w2skBlad) root.__w2skBlad();
    const s = doc.createElement('div');
    s.className = 'sk-scrim';
    s.innerHTML = `<div class="sk-blad ig-blad" role="dialog" aria-modal="true" aria-label="${esc(titel)}"><h3>${esc(titel)}</h3>${uitlegTekst ? `<p>${esc(uitlegTekst)}</p>` : ''}${inhoud}<div class="sk-onder"><button type="button" class="ja" data-dicht>Klaar</button></div></div>`;
    const sluit = () => { s.remove(); if (root.__w2skBlad === sluit) root.__w2skBlad = null; };
    root.__w2skBlad = sluit;
    s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-dicht]')) sluit(); });
    s.addEventListener('keydown', e => { if (e.key === 'Escape') sluit(); });
    doc.body.appendChild(s);
    return { el: s, sluit };
  }
  const plaatje = t => { const a = t.querySelector(':scope > svg'), s = t.querySelector(':scope > .ig-sym'); return (a ? a.outerHTML : '') + (s ? s.outerHTML : '') || '⭐'; };
  const icVak = t => `<span class="ic${t.querySelector(':scope > .ig-sym') ? ' ig-heeft' : ''}">${plaatje(t)}</span>`;

  /** Kiezen tussen Rustig en Plaatjes, met een voorbeeld van allebei. */
  function symbolenBlad() {
    const vb = ['weekmenu', 'reizen', 'planten', 'judo', 'bier'].map(k => alleTegels().find(t => sleutel(t) === k)).filter(Boolean).slice(0, 4);
    const rij = s => `<button type="button" class="ig-keus${nu() === s.id ? ' aan' : ''}" data-stijl="${s.id}" aria-pressed="${nu() === s.id}"><span class="t"><b>${esc(s.naam)}</b><span>${esc(s.uitleg)}</span></span><span class="ig-vb" data-symbolen="${s.id}">${vb.map(icVak).join('')}</span></button>`;
    const b = blad('Symbolen', 'Alleen op dit apparaat. Spellen houden hun eigen plaatje.', `<div class="ig-keuzes">${STIJLEN.map(rij).join('')}</div>`);
    b.el.addEventListener('click', e => {
      const k = e.target.closest('[data-stijl]');
      if (!k) return;
      kies(k.dataset.stijl);
      b.el.querySelector('.ig-keuzes').innerHTML = STIJLEN.map(rij).join('');
    });
  }

  function zoekBlad() {
    const lijst = Array.from(doc.querySelectorAll('.panel[id^="p-"] a.tile, .panel[id^="p-"] a.kasteelkaart')).filter(t => !t.closest('#quick'))
      .map(el => ({ el, k: sleutel(el), naam: naam(el), uitleg: uitleg(el), href: el.getAttribute('href') }));
    lijst.push({ k: 'samen', naam: 'Samen', uitleg: 'Boodschappenlijst, to-do\'s en andere gedeelde lijsten', href: 'samen/index.html', em: '👥' },
      { k: 'vandaag', naam: 'De Dagelijkse Dosis', uitleg: 'De uitdagingen van vandaag met de stand', href: 'vandaag/index.html', em: '☀️' },
      { k: 'weer', naam: 'Weer', uitleg: 'Regen en temperatuur voor de komende uren en dagen', href: 'weer/index.html', em: '🌦️' });
    lijst.sort((a, b) => a.naam.localeCompare(b.naam, 'nl'));
    const b = blad('Zoeken', '', '<input type="search" class="ig-zoek" placeholder="Onderdeel of spel" aria-label="Zoek een onderdeel of spel" autocomplete="off" enterkeyhint="go"><div class="sk-lijst" aria-live="polite"></div>');
    const inp = b.el.querySelector('input'), host = b.el.querySelector('.sk-lijst');
    const toon = () => {
      const r = zoek(lijst, inp.value);
      host.innerHTML = r.map(x => `<a class="sk-r aan" href="${esc(x.href)}" data-k="${esc(x.k)}">${x.el ? icVak(x.el) : `<span class="ic">${x.em}</span>`}<span class="t"><b>${esc(x.naam)}</b><span>${esc(x.uitleg)}</span></span></a>`).join('')
        || '<p class="ig-niets">Niets gevonden. Probeer een ander woord.</p>';
      host.scrollTop = 0;
    };
    inp.addEventListener('input', toon);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) { const a = host.querySelector('a'); if (a) a.click(); } });
    host.addEventListener('click', e => { const a = e.target.closest('a'); if (a && root.W2D && root.W2D.recent) root.W2D.recent(a.dataset.k); });
    toon();
    inp.focus();
  }

  // ---------------------------------------------------------------- Snel naar (Overzicht)
  /** Vier tegels in host; de tegels zijn kopieën van die op de andere tabbladen. */
  function snel(host) {
    const per = new Map(alleTegels().map(t => [sleutel(t), t]));
    const lijst = snelLijst(get(SNEL, null), get('recent', []), k => per.has(k));
    host.innerHTML = lijst.map(k => { const t = per.get(k); return `<a class="tile${t.classList.contains('ig-heeft') ? ' ig-heeft' : ''}" href="${esc(t.getAttribute('href'))}">${plaatje(t)}<div><b>${esc(naam(t))}</b></div></a>`; }).join('');
    return lijst;
  }
  function snelBlad(klaar) {
    const T = alleTegels().sort((a, b) => naam(a).localeCompare(naam(b), 'nl'));
    let vast = snelLijst(get(SNEL, null), get('recent', []), k => T.some(t => sleutel(t) === k));
    const eerst = new Set(vast);   // wat al gekozen is bovenaan
    T.sort((a, b) => eerst.has(sleutel(b)) - eerst.has(sleutel(a)));
    const rij = t => { const aan = vast.includes(sleutel(t)); return `<button type="button" class="sk-r${aan ? ' aan' : ''}" data-k="${esc(sleutel(t))}" aria-pressed="${aan}">${icVak(t)}<span class="t"><b>${esc(naam(t))}</b></span><span class="vk">${aan ? '✓' : ''}</span></button>`; };
    const tel = () => `${vast.length} van ${MAX_SNEL} gekozen${vast.length === MAX_SNEL ? '. Haal er eerst een weg om te wisselen.' : ''}`;
    const b = blad('Snel naar', tel(), `<div class="sk-lijst">${T.map(rij).join('')}</div>`);
    b.el.querySelector('.sk-lijst').addEventListener('click', e => {
      const r = e.target.closest('[data-k]');
      if (!r) return;
      const k = r.dataset.k;
      if (vast.includes(k)) vast = vast.filter(x => x !== k);
      else if (vast.length < MAX_SNEL) vast = vast.concat(k);
      set(SNEL, vast);
      r.outerHTML = rij(T.find(t => sleutel(t) === k));
      b.el.querySelector('.sk-blad > p').textContent = tel();
      klaar();
    });
  }

  /** Dezelfde keuze in Instellingen (app en webversie): twee knoppen in host. */
  function instelling(host) {
    if (!host) return;
    const toon = () => { host.innerHTML = `<p style="margin-top:0">${esc(STIJLEN.find(s => s.id === nu()).uitleg)}. Spellen houden hun eigen plaatje.</p><div class="btns">${STIJLEN.map(s => `<button type="button" class="btn${nu() === s.id ? '' : ' q'}" data-stijl="${s.id}" aria-pressed="${nu() === s.id}">${esc(s.naam)}</button>`).join('')}</div>`; };
    host.addEventListener('click', e => { const b = e.target.closest('[data-stijl]'); if (b) { kies(b.dataset.stijl); toon(); } });
    toon();
  }

  /** Startscherm klaarzetten: groepen, symbolen en de zoekknop. Vóór W2Startkeuze.koppel. */
  function koppel() {
    pasToe();
    doc.body.classList.add('ig');
    ['p-samen', 'p-persoonlijk'].forEach(id => { const p = doc.getElementById(id); if (p) groepeer(p); });
    alleTegels().forEach(t => { symbool(t); breek(t); });
    const kop = doc.querySelector('header .l');
    if (kop && !doc.querySelector('.ig-zoekknop')) {
      const b = doc.createElement('button');
      b.type = 'button'; b.className = 'ib ig-zoekknop'; b.setAttribute('aria-label', 'Zoeken'); b.innerHTML = teken('zoek');
      kop.after(b);
    }
    doc.addEventListener('click', e => { if (e.target.closest('.ig-zoekknop, .ig-zoekbalk')) zoekBlad(); });
  }

  root.W2Indeling = Object.assign(api, { nu, kies, pasToe, koppel, groepIcoon, icVak, instelling, symbolenBlad, zoekBlad, snel, snelBlad });
  pasToe();
})(typeof window !== 'undefined' ? window : globalThis);
