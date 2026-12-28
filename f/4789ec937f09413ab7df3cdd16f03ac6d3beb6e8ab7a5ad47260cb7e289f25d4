/* W2 Apps — Royal Lounge Castle: het samen-deel van de regels (zonder scherm, werkt ook in node voor de tests).

   Chat opschonen, wat bezoekers in je kamer zien (tv, boekenkast, halterbank, Chess.com), de feestavond, emotes,
   judobanden en wachten aan een tafel in de speelzaal. wereld.js neemt alles hiervan over in window.W2Kasteel.

   window.W2KasteelSamen (browser) / module.exports (node). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ chat
  const SCHELD = ['kanker', 'kk', 'tering', 'tyfus', 'klootzak', 'kut', 'hoer', 'fuck', 'neuk', 'lul', 'eikel', 'mongool', 'debiel', 'kankerlijer', 'godverdomme', 'shit', 'bitch', 'slet'];
  const scheldRe = new RegExp('\\b(' + SCHELD.join('|') + ')\\w*', 'gi');
  /** Stuurtekens (0-31 en 127) bewust weghalen uit gedeelde tekst: een spatie ervoor in de plaats. */
  const zonderStuurtekens = s => s.split('').map(ch => { const c = ch.charCodeAt(0); return c < 32 || c === 127 ? ' ' : ch; }).join('');
  function schoon(t, max) { return zonderStuurtekens(String(t == null ? '' : t)).replace(/\s+/g, ' ').trim().slice(0, max || 120); }
  const chatSchoon = t => schoon(t, 120).replace(scheldRe, w => w[0] + '*'.repeat(Math.max(2, w.length - 1)));

  // ------------------------------------------------------------------ wat bezoekers in je kamer zien
  /** Wat bezoekers op je tv (Filmscore) of in je boekenkast (Boekenscore) zien: alleen favorieten (met jouw score) en
      de kijk-/leeslijst, nooit wat je verder gezien of gelezen hebt. lijst = de lijst uit Filmscore/Boekenscore.
      Geeft tekst (JSON) voor /kas/media, of '' als er niets te laten zien is. */
  function mediaTekst(lijst, soort) {
    const wil = soort === 'kast' ? 'lees' : 'kijk';
    const kort = (s, n) => schoon(s, n);
    const sub = x => soort === 'kast' ? [x.auteur, x.jaar].filter(Boolean).join(' · ') : [x.jaar, x.soort === 'series' ? 'serie' : ''].filter(Boolean).join(' · ');
    const L = Array.isArray(lijst) ? lijst.filter(x => x && x.titel) : [];
    const f = L.filter(x => x.fav).sort((a, b) => (b.mijn || 0) - (a.mijn || 0)).slice(0, 15).map(x => [kort(x.titel, 60), kort(sub(x), 50), Math.max(0, Math.min(10, x.mijn | 0))]);
    const k = L.filter(x => x.status === wil && !x.fav).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 15).map(x => [kort(x.titel, 60), kort(sub(x), 50)]);
    if (!f.length && !k.length) return '';
    return JSON.stringify({ f, k }).slice(0, 6000);
  }
  /** Terug van tekst naar { f: [[titel, sub, score]], k: [[titel, sub]] } (wat een ander erin zette: voorzichtig lezen). */
  function mediaLees(l) {
    let o = null;
    try { o = JSON.parse(String(l || '')); } catch (e) { o = null; }
    const rij = (r, n) => Array.isArray(r) ? [schoon(r[0], 60), schoon(r[1], 50)].concat(n ? [Math.max(0, Math.min(10, +r[2] | 0))] : []) : null;
    return { f: (o && Array.isArray(o.f) ? o.f : []).slice(0, 15).map(r => rij(r, true)).filter(r => r && r[0]), k: (o && Array.isArray(o.k) ? o.k : []).slice(0, 15).map(r => rij(r)).filter(r => r && r[0]) };
  }
  /** Wat bezoekers op je halterbank zien: per oefening het zwaarste gewicht dat je echt tilde (uit Fitness, alleen
      volledige ROM) met het aantal herhalingen op dat gewicht. oef = records(...).huidig.oef uit Fitness ({ naam, kg, reps }).
      Geeft tekst (JSON) voor /kas/media/<jij>/bank, of '' als er niets is. */
  function bankTekst(oef) {
    const r1 = n => Math.round(n * 10) / 10;
    const rijen = Object.values(oef || {}).filter(o => o && o.naam && +o.kg > 0)
      .map(o => { const kg = r1(+o.kg); const n = Math.max(0, Math.floor(+((o.reps || {})[kg]) || 0)); return [schoon(o.naam, 40), kg, n]; })
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 20);
    return rijen.length ? JSON.stringify({ r: rijen }).slice(0, 6000) : '';
  }
  /** Terug van tekst naar [[oefening, kg, herhalingen]] (wat een ander erin zette: voorzichtig lezen). */
  function bankLees(l) {
    let o = null;
    try { o = JSON.parse(String(l || '')); } catch (e) { o = null; }
    return (o && Array.isArray(o.r) ? o.r : []).slice(0, 20).filter(Array.isArray)
      .map(r => [schoon(r[0], 40), Math.max(0, Math.min(2000, Math.round((+r[1] || 0) * 10) / 10)), Math.max(0, Math.min(999, Math.floor(+r[2] || 0)))])
      .filter(r => r[0] && r[1] > 0);
  }
  // ------------------------------------------------------------------ app-meubels die iets van jou laten zien
  // Biertap (laatste bieren), reiskoffers (volgende reis: alleen naam en maand), aftelklok (eerstvolgende) en wijnrek
  // (favoriete wijnen). Alleen zolang het meubel in je eigen kamer staat en je het niet hebt uitgezet; nooit data,
  // tickets, bedragen of wat je bij het bier at. Tekst voor /kas/media/<jij>/<tap|reis|klok|wijn>: { r: [[titel, sub]] }.
  const APPMEDIA = {
    tap: { meubel: 'biertap', titel: '🍺 Biertap', kop: 'Laatst getapt', leeg: 'Nog niets getapt', app: 'bier', appNaam: 'Bierkeuze', std: true },
    reis: { meubel: 'reiskoffers', titel: '🧳 Reiskoffers', kop: 'Volgende reis', leeg: 'Nog geen reis gepland', app: 'reizen', appNaam: 'Reizen', std: false },
    klok: { meubel: 'aftelklok', titel: '⏰ Aftelklok', kop: 'Aftellen naar', leeg: 'Niets om naar af te tellen', app: 'aftellen', appNaam: 'Aftellen', std: true },
    wijn: { meubel: 'wijnrek', titel: '🍷 Wijnrek', kop: 'Favoriete wijnen', leeg: 'Het wijnrek is nog leeg', app: 'wijn', appNaam: 'Wijnkelder', std: true },
    dart: { meubel: 'dartbord', titel: '🎯 Dartbord', kop: 'Aan het bord', leeg: 'Nog geen potje darts gespeeld', app: 'gereedschap', haakje: '#darts', appNaam: 'Darts', std: true }
  };
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const isoDag = s => /^\d{4}-\d{2}-\d{2}/.test(String(s || '')) ? String(s).slice(0, 10) : '';
  const dagenTot = (van, tot) => Math.round((Date.parse(tot + 'T12:00:00Z') - Date.parse(van + 'T12:00:00Z')) / 864e5);
  const rijenTekst = r => r.length ? JSON.stringify({ r }).slice(0, 3000) : '';
  /** Biertap: de laatste 3 verschillende bieren uit Bierkeuze (log = [{ bier, t }]); zonder gerecht of plek. */
  function tapTekst(log) {
    const uit = [], gezien = new Set();
    (Array.isArray(log) ? log : []).filter(x => x && x.bier).sort((a, b) => (+b.t || 0) - (+a.t || 0)).forEach(x => {
      const n = schoon(x.bier, 50), k = n.toLowerCase();
      if (n && !gezien.has(k) && uit.length < 3) { gezien.add(k); uit.push([n, '']); }
    });
    return rijenTekst(uit);
  }
  /** Reiskoffers: de eerstvolgende reis die nog moet beginnen (dash = de samenvatting van Reizen). Alleen naam en maand. */
  function reisTekst(dash, vandaag) {
    const v = (Array.isArray(dash) ? dash : []).filter(r => r && r.naam && isoDag(r.van) && isoDag(r.van) >= vandaag).sort((a, b) => (a.van < b.van ? -1 : 1))[0];
    if (!v) return '';
    const d = isoDag(v.van);
    return rijenTekst([[schoon((v.emoji ? v.emoji + ' ' : '') + v.naam, 50), MAANDEN[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4)]]);
  }
  /** Aftelklok: het eerstvolgende evenement uit Aftellen ({ naam, emoji, datum }), met hoeveel dagen nog. */
  function klokTekst(events, vandaag) {
    const v = (Array.isArray(events) ? events : []).filter(e => e && e.naam && isoDag(e.datum) && isoDag(e.datum) >= vandaag).sort((a, b) => (a.datum < b.datum ? -1 : 1))[0];
    if (!v) return '';
    const n = dagenTot(vandaag, isoDag(v.datum));
    return rijenTekst([[schoon((v.emoji ? v.emoji + ' ' : '') + v.naam, 50), n === 0 ? 'vandaag!' : 'nog ' + n + (n === 1 ? ' nachtje' : ' nachtjes')]]);
  }
  /** Score van één wijnbeoordeling (1–5): je eindoordeel, anders het gemiddelde van de deelscores (zoals Wijnkelder). */
  function wijnScore(b) {
    const ok = v => Number.isFinite(+v) && +v >= 1 && +v <= 5;
    if (!b) return null;
    if (ok(b.eind)) return +b.eind;
    const f = Object.values(b.f || {}).filter(ok).map(Number);
    return f.length ? f.reduce((a, x) => a + x, 0) / f.length : null;
  }
  /** Wijnrek: je 3 best beoordeelde wijnen (4 sterren of meer) uit Wijnkelder. wie = jouw id in Samen. */
  function wijnTekst(wijnen, beoord, wie) {
    const W = new Map((Array.isArray(wijnen) ? wijnen : []).filter(w => w && w.id).map(w => [w.id, w]));
    const r = (Array.isArray(beoord) ? beoord : []).filter(b => b && W.has(b.wijn) && (b.wie === wie || b.wie === 'ik'))
      .map(b => ({ w: W.get(b.wijn), s: wijnScore(b) })).filter(x => x.s != null && x.s >= 4)
      .sort((a, b) => b.s - a.s).filter((x, i, l) => l.findIndex(y => y.w.id === x.w.id) === i).slice(0, 3)
      .map(x => [schoon([x.w.naam, x.w.jaargang].filter(Boolean).join(' '), 60), '★'.repeat(Math.round(x.s)) + '☆'.repeat(5 - Math.round(x.s))]);
    return rijenTekst(r);
  }
  /** Dartbord: je eigen cijfers uit Darts (l = de laatste potjes). Staat je naam er niet bij, dan wie er het vaakst speelt. */
  function dartTekst(l, naam) {
    const plat = s => String(s || '').trim().toLowerCase(), mens = (Array.isArray(l) ? l : []).filter(p => p && Array.isArray(p.s)).flatMap(p => p.s.map((x, i) => ({ x, i, p })).filter(q => q.x && !q.x.pc));
    if (!mens.length) return '';
    const tel = {}; mens.forEach(q => { const k = plat(q.x.n); tel[k] = (tel[k] || 0) + 1; });
    const ik = tel[plat(naam)] ? plat(naam) : Object.keys(tel).sort((a, b) => tel[b] - tel[a])[0], m = mens.filter(q => plat(q.x.n) === ik), hoogst = k => Math.max(0, ...m.map(q => +q.x[k] || 0));
    const samen = m.filter(q => q.p.s.length > 1), w = samen.filter(q => (q.p.w || []).includes(q.i)).length, n180 = m.reduce((a, q) => a + (+q.x.n180 || 0), 0), gem = hoogst('gem'), uit = hoogst('uit');
    return rijenTekst([samen.length ? ['Gewonnen', w + ' van ' + samen.length] : ['Gespeeld', m.length + (m.length === 1 ? ' potje' : ' potjes')], gem && ['Beste gemiddelde', String(Math.round(gem * 10) / 10).replace('.', ',')], uit && ['Hoogste uitgooi', String(uit)], n180 && ['180 gegooid', n180 + ' keer']].filter(Boolean));
  }
  /** Terug van tekst naar [[titel, sub]] (wat een ander erin zette: voorzichtig lezen). */
  function appLees(l) {
    let o = null;
    try { o = JSON.parse(String(l || '')); } catch (e) { o = null; }
    return (o && Array.isArray(o.r) ? o.r : []).slice(0, 5).filter(Array.isArray).map(r => [schoon(r[0], 60), schoon(r[1], 40)]).filter(r => r[0]);
  }

  /** Chess.com-gebruikersnaam (3–25 letters, cijfers, _ of -), of '' als hij niet klopt. Haalt een plakte link ook uit elkaar. */
  function ccNaam(s) {
    const m = /chess\.com\/(?:member|play)\/([A-Za-z0-9_-]+)/i.exec(String(s || ''));
    const u = (m ? m[1] : String(s || '')).trim().replace(/^@/, '');
    return /^[A-Za-z0-9_-]{3,25}$/.test(u) ? u : '';
  }
  const ccLinks = u => ({ uitdagen: 'https://www.chess.com/play/' + encodeURIComponent(u), profiel: 'https://www.chess.com/member/' + encodeURIComponent(u), api: 'https://api.chess.com/pub/player/' + encodeURIComponent(u.toLowerCase()) });
  /** Ratings uit /stats van Chess.com: [{ soort, rating }] (alleen wat er is). */
  function ccRatings(st) {
    const uit = [];
    for (const [k, naam] of [['chess_rapid', 'Rapid'], ['chess_blitz', 'Blitz'], ['chess_bullet', 'Bullet'], ['chess_daily', 'Daily']]) {
      const r = st && st[k] && st[k].last && st[k].last.rating;
      if (Number.isFinite(r)) uit.push({ soort: naam, rating: r });
    }
    return uit;
  }

  // ------------------------------------------------------------------ feestavond
  // Elke vrijdag van 20:00 tot middernacht (tijd van de telefoon): disco in de Troonzaal, gewonnen potjes tellen dubbel
  // en alleen dan liggen de discobal en het feesthoedje in de winkel.
  const FEEST = { dag: 5, van: 20, tot: 24 };
  const feestNu = d => { d = d ? new Date(d) : new Date(); return d.getDay() === FEEST.dag && d.getHours() >= FEEST.van && d.getHours() < FEEST.tot; };
  /** Wanneer is het volgende feest (Date van het begin)? */
  function volgendFeest(d) {
    d = d ? new Date(d) : new Date();
    const f = new Date(d.getFullYear(), d.getMonth(), d.getDate(), FEEST.van, 0, 0, 0);
    let n = (FEEST.dag - d.getDay() + 7) % 7;
    if (n === 0 && d.getHours() >= FEEST.tot) n = 7;
    f.setDate(f.getDate() + n);
    return f;
  }

  // ------------------------------------------------------------------ emotes
  // Staan in je aanwezigheid (/kas/on/<jij>/e); duur in seconden, 0 = tot je weer loopt.
  // Een id is hooguit 8 kleine letters (database-regel). Oudere versies kennen de nieuwe niet en laten ze gewoon weg.
  // Dansen duurt sinds 14 dec tot je loopt (zoals in Habbo, idee van Julian); springen t/m scheetje zijn ideeën van Robin.
  const EMOTE = {
    zwaai: { e: '👋', naam: 'Zwaaien', duur: 5 }, dans: { e: '💃', naam: 'Dansen', duur: 0 }, lach: { e: '😂', naam: 'Lachen', duur: 5 },
    klap: { e: '👏', naam: 'Applaus', duur: 5 }, hart: { e: '❤️', naam: 'Hartjes', duur: 5 }, denk: { e: '🤔', naam: 'Nadenken', duur: 8 },
    zit: { e: '🧘', naam: 'Op de grond zitten', duur: 0 }, slaap: { e: '😴', naam: 'Slapen', duur: 0 },
    spring: { e: '🦘', naam: 'Springen', duur: 4 }, salto: { e: '🤸', naam: 'Salto', duur: 3 }, worm: { e: '🐛', naam: 'The worm', duur: 6 },
    boks: { e: '🥊', naam: 'Boksen', duur: 4 }, kus: { e: '😘', naam: 'Kusje', duur: 5 }, shot: { e: '🥃', naam: 'Shotje', duur: 5 },
    scheet: { e: '💨', naam: 'Scheetje', duur: 3, geluid: 'scheet' },
    // spul = staat alleen in het menu als je dat spul bij je hebt (ook daarmee klinkt en beweegt de knal: zie zweepStand)
    zweep: { e: '💥', naam: 'Zweep knallen', duur: 3, geluid: 'zweep', spul: 'zweep' },
    // niet in het menu: zo sta je bij de kast (of je oude computer) terwijl je in de Retrokelder speelt (sp = spel, sc = score)
    speel: { e: '🕹️', naam: 'Aan het spelen', duur: 0, menu: false }
  };
  const emoteId = s => (EMOTE[s] ? s : '');
  // ------------------------------------------------------------------ judo
  const BANDEN = [
    { naam: 'Witte band', k: '#f4f4f4' }, { naam: 'Gele band (5e kyu)', k: '#ffd84a' }, { naam: 'Oranje band (4e kyu)', k: '#ff8a2a' },
    { naam: 'Groene band (3e kyu)', k: '#3f9a4a' }, { naam: 'Blauwe band (2e kyu)', k: '#3c78c8' }, { naam: 'Bruine band (1e kyu)', k: '#7a4a24' },
    { naam: 'Zwarte band, 1e dan', k: '#151515' }, { naam: 'Zwarte band, 2e dan', k: '#151515' }, { naam: 'Zwarte band, 3e dan', k: '#151515' },
    { naam: 'Zwarte band, 4e dan', k: '#151515' }, { naam: 'Zwarte band, 5e dan', k: '#151515' }, { naam: 'Rood-wit, 6e dan', k: '#e04040', k2: '#ffffff' },
    { naam: 'Rood-wit, 7e dan', k: '#e04040', k2: '#ffffff' }, { naam: 'Rood-wit, 8e dan', k: '#e04040', k2: '#ffffff' }, { naam: 'Rode band, 9e dan', k: '#d02020' }, { naam: 'Rode band, 10e dan', k: '#d02020' }
  ];
  const bandVan = b => (Number.isInteger(+b) && BANDEN[+b]) ? BANDEN[+b] : null;

  // ------------------------------------------------------------------ speelzaal: wachten aan een tafel (lobby)
  // Spellen voor twee telefoons via internet. Sleutel = de tafel in de database (/kas/lob/<sleutel>). Standaard is dat ook de map van het spel
  // in www/ en staat de tafel in de Speelzaal; anders: map, kies (welk spel in die map), zaal, en groep voor een groepsspel (hostMulti/joinMulti).
  const LOBBY = {
    schaken: { naam: 'Schaken', e: '♟️' }, dammen: { naam: 'Dammen', e: '⚫' }, halma: { naam: 'Chinees dammen', e: '⭐' },
    woordbord: { naam: 'Woordbord', e: '🔤' }, zeeslag: { naam: 'Zeeslag', e: '🚢' }, slagveld: { naam: 'Slagveld', e: '⚔️' },
    // de duelkasten in de Arcadehal
    ijshockey: { naam: 'IJshockey', e: '🏒', zaal: 'arcade', map: 'duel', kies: 'hockey' }, blokkenduel: { naam: 'Blokkenduel', e: '🧱', zaal: 'arcade', map: 'duel', kies: 'blokken' },
    pythonduel: { naam: 'Python-duel', e: '🐍', zaal: 'arcade', map: 'duel', kies: 'python' }, kronkel: { naam: 'Kronkel', e: '🌀', zaal: 'arcade', groep: 1 },
    dampoe: { naam: 'Dampoe Wars', e: '💨', zaal: 'arcade', groep: 1 }, biljart: { naam: 'Biljart', e: '🎱', zaal: 'arcade' },
    backgammon: { naam: 'Backgammon', e: '🎲', zaal: 'arcade' }, kroonrijk: { naam: 'Kroonrijk', e: '👑', zaal: 'arcade' }
  };
  /** In welke zaal staat deze tafel? */
  const lobbyZaal = spel => (LOBBY[spel] && LOBBY[spel].zaal) || 'speelzaal';
  /** Het kaartje dat het spel oppikt (localStorage 'w2-lobby'; zie lobbyTicket in w2.js). */
  function lobbyKaartje(spel, l, ik, nu) {
    const G = LOBBY[spel], k = { spel: G.map || spel, rol: l.a === ik.id ? 'host' : 'join', code: l.c, at: nu, naam: ik.naam };
    if (G.kies) k.kies = G.kies;
    if (G.groep) { k.multi = true; k.n = 2; }
    return k;
  }
  const LOBBY_OUD = 10 * 60000, LOBBY_START = 3000;
  /** Spellen die je in een kamer samen aan een meubel kunt spelen (meubel met app: …). max = zoveel stoelen;
      groep = groepsspel (w2groep.js, wie als eerste zat begint zodra er minstens twee zijn), anders twee telefoons (netgame.js, begint vanzelf). */
  const KAMERSPEL = {
    vijfworp: { max: 6, groep: 1 },
    schaken: { max: 2 }, dammen: { max: 2 }, halma: { max: 2 }, woordbord: { max: 2 }, zeeslag: { max: 2 }, slagveld: { max: 2 }, duel: { max: 2 }
  };
  /** Wie zit er aan een kamertafel { s, a, an, m, c, n, g, t }: [{ p, n }], de eerste maakt het spel. */
  const kamerZitters = l => (l && l.a ? [{ p: l.a, n: l.an || '' }].concat(Object.entries(l.m || {}).filter(([p]) => p !== l.a).map(([p, n]) => ({ p, n }))) : []);
  /** Toestand van een kamertafel: 'leeg' | 'wacht' | 'vol' (alle stoelen bezet) | 'gestart'. */
  function kamerStand(l, nu, max) {
    if (!l || !l.s || !l.a || !(nu - (+l.t || 0) < LOBBY_OUD)) return 'leeg';
    if (l.g) return nu - l.g < 2 * 60000 ? 'gestart' : 'leeg';
    return kamerZitters(l).length >= (max || 2) ? 'vol' : 'wacht';
  }
  /** Toestand van een lobbytafel { s, a, an, b, bn, c, g, t }: 'leeg' | 'wacht' (één speler) | 'vol' (start zo) | 'gestart'. */
  function lobbyStand(l, nu) {
    if (!l || !l.s || !l.a || !(nu - (+l.t || 0) < LOBBY_OUD)) return 'leeg';
    if (l.g) return nu - l.g < 2 * 60000 ? 'gestart' : 'leeg';
    return l.b ? 'vol' : 'wacht';
  }
  const lobbyCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = (root.crypto || globalThis.crypto), a = new Uint8Array(6); if (c && c.getRandomValues) c.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.random() * 256; }); return Array.from(a, b => A[b % A.length]).join(''); };

  const api = {
    schoon, chatSchoon, mediaTekst, mediaLees, bankTekst, bankLees, APPMEDIA, tapTekst, reisTekst, klokTekst, wijnTekst, dartTekst, wijnScore, appLees, ccNaam, ccLinks, ccRatings, FEEST, feestNu, volgendFeest, EMOTE, emoteId, BANDEN, bandVan,
    LOBBY, lobbyZaal, lobbyKaartje, LOBBY_OUD, LOBBY_START, KAMERSPEL, kamerZitters, kamerStand, lobbyStand, lobbyCode
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2KasteelSamen = api;
})(typeof window !== 'undefined' ? window : globalThis);
