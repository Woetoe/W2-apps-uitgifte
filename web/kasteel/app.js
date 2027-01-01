/* W2 Apps — Royal Lounge Castle: de pagina (rondlopen, chat, winkel, spullen, kamer inrichten, ruilen, ranglijsten,
   spelletjes aan tafel, schatkist). Regels en rekenwerk staan in wereld.js, de database in net.js, tekenen in teken.js. */
(function () {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const W = window.W2Kasteel, AV = window.W2AVATAR, SP = window.W2Speler, SC = window.W2Scores, U = window.UI;
  const N = window.W2KasteelNet.maak({});
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LS = 'w2-kasteel';
  const instel = (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } })();
  const bewaarInstel = () => { try { localStorage.setItem(LS, JSON.stringify(instel)); } catch (e) { stil(e, 'opslaan'); } };
  const TERUG = '../index.html#spellen';
  $('terug').innerHTML = U.icon('back');
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // terug uit een spel: opnieuw binnenkomen
  const toast = t => U.toast(t);

  // ------------------------------------------------------------------ zonder speler: eerst een speler maken
  const sp = SP.get();
  if (!sp) {
    $('laden').hidden = true;
    const d = document.createElement('div');
    d.className = 'welkom';
    d.innerHTML = `<div class="art">🏰</div><h1>Royal Lounge Castle</h1>
      <p>Loop rond, richt je eigen kamer in met punten uit de dagelijkse challenges, kijk wie er online is, chat en ruil spullen met de anderen.</p>
      <p><b>Maak eerst je speler</b>: een naam en een avatar, zo gek als je wilt.</p>
      <a class="btn" href="../speler/index.html?terug=${encodeURIComponent('../kasteel/index.html')}">Maak je speler</a>
      <a class="btn q" data-terug href="${TERUG}">Terug</a>`;
    document.body.appendChild(d);
    return;
  }
  const ik = { id: sp.id, naam: sp.naam, av: sp.av, a: AV.code(sp.av) };

  // ------------------------------------------------------------------ toestand
  const S = {
    zaal: null, zaalId: null, kamer: null, alles: null, bezit: null, mijn: { punten: W.WELKOM, spullen: {}, uitgegeven: 0, ruilen: 0 },
    online: {}, ruilen: {}, tafels: {}, chatStop: null, kamerStop: null, binnen: 0, gezien: new Set(), log: [], gezegd: [],
    oppas: {}, dieren: {}, inricht: null, laatsteChat: 0, regelsBlad: false, ruilGezien: new Set(instel.ruilGezien || [])
  };
  // schaakbord en bank in je kamer: zie app-schaak.js
  const { bankBlad, schaakBlad } = window.W2KasteelSchaak({
    esc, ik, mediaNu, mediaZet, N, regelsMelding, S, toast, U, verlaat, W, zaalTitel
  });
  // niveau van een huisdier voor het tekenen (evolutie); onthouden tot er iets aan de dieren verandert
  const NIV = new Map();
  /** Welk stuk van het scherm vrij is van balken en knoppen: [boven, onder] in pixels. Daarin moet de hele straat passen. */
  function vrijeHoogte() { const a = $('dorpbalk').getBoundingClientRect(), b = $('onder').getBoundingClientRect(); return [a.height && a.width > window.innerWidth * .6 ? a.bottom : 64, b.height ? b.top : window.innerHeight]; }
  const T = window.W2KasteelTeken.maak($('wereld'), { vrij: vrijeHoogte, avatar: AV, dierNiveau: (eig, i) => {
    const k = eig + '/' + i;
    if (!NIV.has(k)) { let n = 1; try { n = stand(eig, i).niveau || 1; } catch (e) { /* onbekende stand: niveau 1 houden */ } NIV.set(k, n); }
    return NIV.get(k);
  } });
  T.camera.volg(true);

  // ------------------------------------------------------------------ punten en bezit
  // Eén keer tegelijk laden; wie tijdens het laden ook wil laden, wacht op dezelfde ronde.
  let laadBezig = null;
  function laadAlles() {
    if (!laadBezig) laadBezig = laadEcht().finally(() => { laadBezig = null; });
    return laadBezig;
  }
  /** Voor knoppen: zijn de gegevens er al, ga dan meteen door en ververs op de achtergrond (niet wachten). */
  function laadVlot() {
    if (S.alles) { if (Date.now() - (S.geladen || 0) > 15000) laadAlles(); return Promise.resolve(); }
    toast('Even laden…');
    return laadAlles().then(() => toast(''));
  }
  async function laadEcht() {
    try {
      S.alles = await N.alles(Object.keys(SC.SPELLEN));
      S.geladen = Date.now();
      S.bezit = W.bezit(S.alles);
      S.mijn = S.bezit[ik.id] || { punten: W.verdiend(ik.id, S.alles), spullen: {}, uitgegeven: 0, ruilen: 0 };
      // wat je draagt moet je ook hebben (na een ruil kan iets weg zijn)
      const z = String(instel.z || '').split(',').filter(i => S.mijn.spullen[i]);
      if (z.join(',') !== String(instel.z || '')) { instel.z = z.join(','); bewaarInstel(); zegWaar(); }
      S.dieren = S.alles.dier || {}; NIV.clear(); S.oppas = S.alles.oppas || {};
      oppasNieuws(); dierenBijwerken();
      mediaBijwerken();
      // in een kamer: de maat bijwerken als de eigenaar net een kameruitbreiding heeft (of die nu pas bekend is)
      if (S.zaalId && S.zaalId.startsWith('k-') && !S.inricht && S.zaal) { const z = Z(S.zaalId, S.kamer); if (z.w !== S.zaal.w) { S.zaal = z; T.vernieuw(S.zaal); } }
      Dorp.bijwerken(); Dorp.uitgeven();   // nieuwe buren, verbouwde huizen, nieuwe huisnummers
    } catch (e) { if (e.regels) regelsMelding(); }
    $('puntental').textContent = S.alles ? S.mijn.punten : '…';
  }

  // ------------------------------------------------------------------ tv en boekenkast in je kamer
  // Alleen met een tv (films) of boekenkast (boeken) in je eigen kamer komt er iets in /kas/media; haal je hem weg,
  // dan gaat het er ook weer uit. Wat erop staat: je favorieten (met jouw score) en je kijk-/leeslijst.
  const MEDIA = { tv: { meubel: 'tv', bron: 'film', aan: 'tv', titel: '📺 Tv', leeg: 'Nog niets op de tv' }, kast: { meubel: 'boekenkast', bron: 'boek', aan: 'kast', titel: '📚 Boekenkast', leeg: 'De boekenkast is nog leeg' } };
  const MEDIA_LS = 'w2-kas-media';
  function mediaBijwerken() {
    if (!S.alles) return;
    const kamer = (S.alles.kamers || {})[ik.id] || {};
    let oud = {}; try { oud = JSON.parse(localStorage.getItem(MEDIA_LS) || '{}') || {}; } catch (e) { oud = {}; }
    for (const soort of Object.keys(MEDIA)) {
      const tekst = mediaNu(soort);
      if ((oud[soort] || '') === tekst) continue;
      mediaZet(soort, tekst);
    }
    // halterbank: je zwaarste gewicht per oefening uit Fitness (echt getild)
    const bank = mediaNu('bank');
    if ((oud.bank || '') !== bank) mediaZet('bank', bank);
    // biertap, reiskoffers, aftelklok en wijnrek: alleen met het meubel in je kamer en als je het laat zien
    for (const [soort, a] of Object.entries(W.APPMEDIA)) {
      const tekst = W.neergezet(kamer, a.meubel) > 0 && toontApp(soort) ? appMediaTekst(soort) : '';
      if ((oud[soort] || '') !== tekst) mediaZet(soort, tekst);
    }
  }
  /** Wat er nu voor tv, boekenkast of halterbank online hoort te staan ('' = niets). */
  function mediaNu(soort) {
    const kamer = ((S.alles || {}).kamers || {})[ik.id] || {};
    if (soort === 'bank') return W.neergezet(kamer, 'halterbank') > 0 ? W.bankTekst(fitRecords()) : '';
    const m = MEDIA[soort], data = (window.W2D && W2D.get(m.bron, null)) || {};
    return W.neergezet(kamer, m.meubel) > 0 && data[m.aan] !== false ? W.mediaTekst(data.lijst, soort) : '';
  }
  /** Laat je dit meubel aan bezoekers zien? Standaard ja, behalve de reiskoffers (die zet je zelf aan). */
  const toontApp = soort => { const t = instel.toon || {}; return soort in t ? !!t[soort] : W.APPMEDIA[soort].std; };
  function appMediaTekst(soort) {
    const D = window.W2D; if (!D) return '';
    const vandaag = D.date.today();
    if (soort === 'tap') return W.tapTekst((D.get('bier', null) || {}).log);
    if (soort === 'reis') return W.reisTekst(D.get('dash-reizen', []), vandaag);
    if (soort === 'klok') return W.klokTekst((D.get('aftellen', null) || {}).events, vandaag);
    if (soort === 'dart') return W.dartTekst((D.get('gs-dartstand', null) || {}).l, ik.naam);
    if (soort === 'wijn') { const w = D.get('wijn', null) || {}, cfg = D.get('samen-cfg', null); return W.wijnTekst(w.wijnen, w.beoord, (cfg && cfg.me && cfg.me.id) || 'ik'); }
    return '';
  }
  async function appMediaBlad(pid, soort) {
    const a = W.APPMEDIA[soort], zelf = pid === ik.id;
    let l = null;
    try { l = await N.lees('/kas/media/' + pid + '/' + soort); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
    let rijen = W.appLees(l && l.l);
    // je eigen kamer: wat er nu zou moeten staan (staat het nog niet online, dan meteen bijwerken)
    if (zelf) { const nu = toontApp(soort) ? appMediaTekst(soort) : ''; if (nu !== ((l && l.l) || '')) mediaZet(soort, nu); rijen = W.appLees(nu); }
    const naam = zelf ? 'jouw kamer' : zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
    const aan = toontApp(soort);
    const html = `<style>.mrij{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#333)}.mrij div{flex:1;min-width:0}.mrij b{display:block}.mrij small{color:var(--muted,#aaa)}</style>
      ${rijen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">${esc(a.kop)}</h3>${rijen.map(r => `<div class="mrij"><div><b>${esc(r[0])}</b>${r[1] ? `<small>${esc(r[1])}</small>` : ''}</div></div>`).join('')}`
        : `<p class="muted" style="margin:0">${zelf && !aan ? 'Bezoekers zien hier niets: je laat het niet zien.' : esc(a.leeg) + '.'}</p>`}
      ${zelf ? `<div class="toggle" style="margin-top:10px"><div class="grow"><b>Laten zien aan bezoekers</b><small class="muted" style="display:block">${soort === 'reis' ? 'Alleen de naam van de reis en de maand, geen data of tickets.' : soort === 'tap' ? 'Alleen de namen van je laatste bieren, niet wat je erbij at.' : soort === 'dart' ? 'Alleen je eigen cijfers, niet tegen wie je speelde.' : soort === 'klok' ? 'Alleen het eerstvolgende waar je naar aftelt.' : 'Alleen je wijnen met 4 sterren of meer.'}</small></div><button type="button" class="sw${aan ? ' on' : ''}" data-sw="toon" aria-label="Laten zien aan bezoekers"></button></div>` : ''}`;
    const kn = zelf ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar ' + a.appNaam, value: 'ga' }] : [{ label: 'Sluiten', value: null, kind: 'q' }];
    const b = U.sheet(a.titel + ' · ' + naam, html, kn);
    const sw = b.el && b.el.querySelector('[data-sw="toon"]');
    if (sw) sw.addEventListener('click', () => {
      const nieuw = !toontApp(soort);
      instel.toon = Object.assign({}, instel.toon || {}, { [soort]: nieuw }); bewaarInstel();
      sw.classList.toggle('on', nieuw);
      mediaZet(soort, nieuw && W.neergezet(((S.alles || {}).kamers || {})[ik.id] || {}, a.meubel) > 0 ? appMediaTekst(soort) : '');
      toast(nieuw ? 'Bezoekers zien dit nu' : 'Bezoekers zien dit niet meer');
    });
    b.done.then(r => { if (r.value === 'ga') { verlaat(); location.href = '../' + a.app + '/index.html' + (a.haakje || ''); } });
  }
  function fitRecords() {
    const d = window.W2D && W2D.get('fit-data', null);
    if (!d || !window.Fit) return {};
    const lijst = k => Object.entries(d[k] || {}).map(([id, x]) => Object.assign({ id }, x));
    try { return window.Fit.records(lijst('trainingen'), lijst('metingen')).huidig.oef; } catch (e) { return {}; }
  }
  function mediaZet(soort, tekst) {
    N.media(ik.id, soort, tekst || null).then(() => {
      try { const nu = JSON.parse(localStorage.getItem(MEDIA_LS) || '{}') || {}; nu[soort] = tekst; localStorage.setItem(MEDIA_LS, JSON.stringify(nu)); } catch (e) { stil(e, 'opslaan'); }
    }).catch(e => { if (e.regels) regelsMelding(); });
  }

  async function mediaBlad(pid, soort) {
    const m = MEDIA[soort], zelf = pid === ik.id;
    let l = null;
    try { l = await N.lees('/kas/media/' + pid + '/' + soort); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
    // je eigen kamer: toon wat er nu hoort te staan, en zet het online als het daar ontbreekt of verouderd is
    // (bv. na een andere telefoon, of als de onthouden stand op deze telefoon niet meer klopte)
    if (zelf) { const nu = mediaNu(soort); if (nu !== ((l && l.l) || '')) mediaZet(soort, nu); l = { l: nu }; }
    const o = W.mediaLees(l && l.l);
    const naam = zelf ? 'jouw kamer' : zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
    const rij = (r, score) => `<div class="mrij"><div><b>${esc(r[0])}</b>${r[1] ? `<small>${esc(r[1])}</small>` : ''}</div>${score && r[2] ? `<em>${r[2]}/10</em>` : ''}</div>`;
    const wat = soort === 'kast' ? ['Favoriete boeken', 'Wil nog lezen'] : ['Favoriete films en series', 'Wil nog kijken'];
    const bron = soort === 'kast' ? 'Boekenscore' : 'Filmscore';
    const html = `<style>.mrij{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#333)}.mrij div{flex:1;min-width:0}.mrij b{display:block}.mrij small{color:var(--muted,#aaa)}.mrij em{font-style:normal;font-weight:800;color:#ffd84a}</style>
      ${o.f.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">⭐ ${wat[0]}</h3>${o.f.map(r => rij(r, true)).join('')}` : ''}
      ${o.k.length ? `<h3 style="margin:8px 0 0;font:800 16px var(--f-display)">${wat[1]}</h3>${o.k.map(r => rij(r)).join('')}` : ''}
      ${!o.f.length && !o.k.length ? `<p class="muted">${m.leeg}.${zelf ? ` Zet favorieten of een ${soort === 'kast' ? 'leeslijst' : 'kijklijst'} in ${bron}, dan zien bezoekers ze hier.` : ''}</p>` : ''}
      ${zelf ? `<p class="muted small" style="margin:6px 0 0">Bezoekers zien alleen je favorieten (met jouw score) en je ${soort === 'kast' ? 'leeslijst' : 'kijklijst'}. Uitzetten kan in ${bron} (tandwiel).</p>` : ''}`;
    const kn = zelf && soort === 'kast' && M ? [{ label: 'Naar ' + bron, value: 'ga', kind: 'q' }, { label: '＋ Boek', value: 'boek' }] : zelf ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar ' + bron, value: 'ga' }] : [{ label: 'Sluiten', value: null, kind: 'q' }];
    U.sheet(m.titel + ' · ' + naam, html, kn).done.then(r => {
      if (r.value === 'ga') { verlaat(); location.href = '../' + m.bron + '/index.html'; }
      if (r.value === 'boek') setTimeout(() => M.boekToevoegen(), 230);
    });
  }
  const draagt = () => String(instel.z || '');
  /** Wat je echt bij je hebt: een verdrietig dier (of een dier in het asiel) loopt niet mee. */
  const bijMe = () => draagt().split(',').filter(i => i && !(W.CAT[i] && W.CAT[i].soort === 'd' && (stand(ik.id, i).verdrietig))).join(',');
  /** Bezit van iemand anders (ook als die nog nooit iets kocht of ruilde). */
  const bezVan = pid => (S.bezit && S.bezit[pid]) || { punten: S.alles ? W.verdiend(pid, S.alles) : 0, spullen: {}, uitgegeven: 0, ruilen: 0 };

  // ------------------------------------------------------------------ zalen
  const ZAALEMOJI = { hal: '🏰', troon: '👑', tuin: '🌳', taverne: '🍺', kerker: '⛓️', arcade: '🕹️', speelzaal: '🎲', toren: '🗼', dorp: '🏘️' };
  /** Zaal met de aankleding van het thema van de week (Wist je dat?) en, op vrijdagavond, het feest. In een
      straat van het dorp de zes huizen met hun bewoners. */
  const Z = (id, kamer) => { const z = zaalNu(id, kamer), st = W.DORP.straatId(id); return st ? Dorp.buren(z, st) : z; };
  const zaalNu = (id, kamer) => W.zaal(id, kamer, { thema: W.themaVanDatum(new Date()).id, feest: W.feestNu(), huizen: W.DORP.straatId(id) ? Dorp.huizen(W.DORP.straatId(id)) : null, namen: S.alles && S.alles.straat,
    groot: String(id).startsWith('k-') && W.kamerGroot(bezVan(String(id).slice(2))) });
  const maxDingen = () => (W.kamerGroot(S.mijn) ? W.KAMER.maxGroot : W.KAMER.max);
  // het dorp: straten, dorpsbord, je huis veranderen en paard en wagen (app-dorp.js)
  const Dorp = window.W2KasteelDorpApp({ $, S, W, N, T, U, ik, esc, toast, isOnline: o => isOnline(o), naamVan, gaNaar, laadAlles, regelsMelding, Z, isVriend: p => !!(M && M.isVriend(p)) });
  let M = null;   // de uitbreiding uit meer.js (lift, speelzaal, emotes, vrienden, badges, judo, boeken, muziek)
  function naamVan(pid) {
    const o = S.online[pid]; if (o && o.n) return W.schoon(o.n, 20);
    for (const spel of Object.values((S.alles && S.alles.h) || {})) for (const dag of Object.values(spel || {})) if (dag && dag[pid] && dag[pid].naam) return W.schoon(dag[pid].naam, 20);
    return pid === ik.id ? ik.naam : 'Iemand';
  }
  function zaalTitel(id, kamer) {
    id = String(id || ''); if (id === 'vleugel') id = 'dorp';
    const st = W.DORP.straatId(id); if (st) return '🏘️ ' + Dorp.straatNaam(st);
    if (id === 'dorp') return '🏘️ Het dorp';
    if (!id.startsWith('k-')) return W.ZALEN[id] ? (ZAALEMOJI[id] || '🏰') + ' ' + W.ZALEN[id].naam : '🏰 Ergens in het kasteel';
    const pid = id.slice(2);
    return '🏠 ' + (kamer && kamer.n ? W.kamerNaam(kamer) : (pid === ik.id ? 'Mijn kamer' : 'Kamer van ' + naamVan(pid)));
  }
  /** Plek bij binnenkomst: naast de deur waar je vandaan komt. */
  /** Bij welke deurletter je binnenkomt in zaal z, als je uit zaal `van` komt. */
  function deurLetter(z, van) {
    const heeft = l => { for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.cel(x, y) === l) return true; return false; };
    if (z.id === 'hal') return van && van.startsWith('k-') || van && van.startsWith('d-') || van === 'koets' ? 'G' : Object.keys(W.DEUR).find(k => W.DEUR[k] === van);
    if (z.id.startsWith('k-')) return 'G';
    // terug langs de deur waar je vandaan komt (bv. van de Arcadehal terug in de Kerker), anders bij de hal-deur of de lift
    const terugDeur = van && van !== 'hal' && van !== 'lift' && Object.keys(W.DEUR).find(k => W.DEUR[k] === van);
    return terugDeur && heeft(terugDeur) ? terugDeur : (van === 'lift' || !heeft('H')) && heeft('L') ? 'L' : 'H';
  }
  /** Naast de deur, op een vrij plekje (niet bovenop iemand die net ook binnenkwam); null als er geen plek is. */
  function naastDeur(z, letter) {
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.cel(x, y) === letter) {
      const g = W.raster(z), bezet = new Set([...T.spelers().values()].filter(s => !s.ik).map(s => Math.round(s.fx) + ',' + Math.round(s.fy)));
      const opties = [];
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1], [2, 0], [0, 2], [2, 1], [1, 2], [2, -1]]) { const a = x + dx, b = y + dy; if (g[b] && g[b][a] === 0) opties.push([a, b]); }
      const vrij = opties.filter(([a, b]) => !bezet.has(a + ',' + b));
      if (vrij.length) return vrij[0];
      if (opties.length) return opties[Math.floor(Math.random() * opties.length)];
    }
    return null;
  }
  function plekBij(z, van) {
    const h = z.huizen && van && van.startsWith('k-') && z.huizen.find(b => b.p === van.slice(2)); if (h) return h.links ? [h.x + 1, h.y] : [h.x, h.y + 1];   // op je tuinpad
    const letter = deurLetter(z, van);
    const bijDeur = letter ? naastDeur(z, letter) : null;
    if (bijDeur) return bijDeur;
    // in het midden: een vrij plekje rond het startpunt, zodat niet iedereen op elkaar staat
    const g = W.raster(z), vrij = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const a = z.start[0] + dx, b = z.start[1] + dy; if (g[b] && g[b][a] === 0) vrij.push([a, b]); }
    return vrij.length ? vrij[Math.floor(Math.random() * vrij.length)] : z.start;
  }
  async function gaNaar(id, van) {
    id = W.zaalId(id) || 'hal';
    if (id === 'dorp') id = await Dorp.resolve();
    if (S.inricht) stopInrichten(true);
    if (S.chatStop) { S.chatStop(); S.chatStop = null; }
    if (S.kamerStop) { S.kamerStop(); S.kamerStop = null; }
    S.zaalId = id; S.kamer = null;
    if (id.startsWith('k-')) {
      try { S.kamer = await N.lees('/kas/kamer/' + id.slice(2)) || {}; } catch (e) { S.kamer = (S.alles && S.alles.kamers[id.slice(2)]) || {}; if (e.regels) regelsMelding(); }
      if (S.zaalId !== id) return;
    }
    S.zaal = Z(id, S.kamer);
    Dorp.balk();   // eerst de balk: de straat past zich aan de ruimte eronder aan
    T.zaal(S.zaal);
    const [x, y] = plekBij(S.zaal, van);
    T.speler(ik.id, Object.assign({ naam: ik.naam, av: ik.av, z: bijMe(), x, y, ik: true, dierWolk: wolkVan(ik.id, dierBij(bijMe())) }, M ? M.ikExtra() : {}));
    const me = T.ik(); me.fx = x; me.fy = y; me.pad = []; me.aanKomst = null;
    if (me.dier) { me.dier.fx = x - .6; me.dier.fy = y + .3; me.dier.spoor = []; }
    $('laden').hidden = true;
    $('zaaltekst').textContent = zaalTitel(id, S.kamer);
    $('k-kamer').classList.toggle('aan', id === 'k-' + ik.id);
    $('k-kamer').innerHTML = id === 'k-' + ik.id ? '🛠️<small>Inrichten</small>' : '🏠<small>Kamer</small>';
    history.replaceState(null, '', '#' + id);
    S.binnen = Date.now(); S.gezien = new Set(); S.log = []; S.ongelezen = 0; S.eerder = false; tekenLog();
    logSys('Je bent in ' + zaalTitel(id, S.kamer).replace(/^\S+ /, '') + '.');
    zegWaar();
    toonOnline();
    Dorp.balk();
    S.chatStop = N.volg('/kas/chat/' + id + '/' + W.datum(), chatBinnen);
    kamerDierenZetten();
    if (M) M.binnen(id);
    if (id.startsWith('k-')) {
      const pid = id.slice(2);
      N.bezoek(pid, ik.id);
      S.kamerStop = N.volg('/kas/kamer/' + pid, k => {
        if (S.zaalId !== id || S.inricht) return;
        S.kamer = k || {};
        S.zaal = Z(id, S.kamer); T.vernieuw(S.zaal);
        $('zaaltekst').textContent = zaalTitel(id, S.kamer);
        if (M) M.muziekBij();
      });
    }
  }

  // ------------------------------------------------------------------ waar ben ik (aanwezigheid)
  let zegT = null;
  function zegWaar() {
    clearTimeout(zegT);
    zegT = setTimeout(() => {
      const me = T.ik(); if (!me || !S.zaalId) return;
      const [x, y] = me.pad.length ? me.pad[me.pad.length - 1] : [Math.round(me.fx), Math.round(me.fy)];
      N.aanwezig(ik, Object.assign({ r: S.zaalId, x, y, z: bijMe() }, M ? M.aanwezig() : {})).catch(e => { if (e.regels) regelsMelding(); });
    }, 120);
  }
  setInterval(() => { if (!document.hidden) zegWaar(); }, 20000);
  /** Je eigen poppetje opnieuw aankleden (spullen, emote, titel, band). */
  function ikBijwerken() { if (T.ik()) T.speler(ik.id, Object.assign({ naam: ik.naam, av: ik.av, z: bijMe(), ik: true, dierWolk: wolkVan(ik.id, dierBij(bijMe())) }, M ? M.ikExtra() : {})); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) N.weg(ik); else { zegWaar(); laadAlles(); } });
  function verlaat() { N.weg(ik); }
  window.addEventListener('pagehide', verlaat);

  const isOnline = o => o && typeof o.t === 'number' && o.r && o.r !== 'weg' && N.nu() - o.t < 70000;
  // ruilen met andere spelers: zie app-ruilen.js
  const { ruilenBlad, ruilMaken } = window.W2KasteelRuilen({
    $, bewaarInstel, bezVan, esc, ik, instel, isOnline, laadAlles, laadVlot, N, naamVan, regelsMelding, S, toast,
    U, W
  });
  N.volg('/kas/on', boom => { S.online = boom || {}; toonOnline(); Dorp.bijwerken(); Dorp.uitgeven(); if (M) M.onlineVeranderd(); });
  function toonOnline() {
    let n = 0;
    const hier = new Set();
    for (const [pid, o] of Object.entries(S.online)) {
      if (!/^[a-z0-9]{16}$/.test(pid) || !isOnline(o)) continue;
      n++;
      if (pid === ik.id || o.r !== S.zaalId) continue;
      hier.add(pid);
      T.speler(pid, { naam: W.schoon(o.n, 20), av: AV.uitCode(o.a), z: String(o.z || ''), dierWolk: wolkVan(pid, dierBij(o.z)), x: Math.max(0, Math.min(S.zaal ? S.zaal.w - 1 : 0, o.x | 0)), y: Math.max(0, Math.min(S.zaal ? S.zaal.h - 1 : 0, o.y | 0)),
        e: W.emoteId(o.e), ti: W.titelOk(o.ti) ? o.ti : '', j: Number.isInteger(o.j) ? o.j : null, speelt: o.e === 'speel' ? W.speelTekst(o.sp, o.sc) : '' });
    }
    for (const id of [...T.spelers().keys()]) if (id !== ik.id && !hier.has(id)) T.weg(id);
    if (!isOnline(S.online[ik.id])) n++;
    $('onlinetal').textContent = n;
    kamerDierenZetten();
  }
  setInterval(toonOnline, 15000);

  // ------------------------------------------------------------------ chat
  // Toestel van een kind (toegang.js): geen berichten lezen en niets typen. Rondlopen, zwaaien en spelen kan gewoon.
  const kind = () => !!(window.W2Toegang && W2Toegang.kind());
  function chatStand() {
    const uit = kind();
    $('chatin').hidden = uit; $('logknop').hidden = uit;
    $('chatform').querySelector('button[type="submit"]').hidden = uit;
    if (uit) $('log').hidden = true;
  }
  chatStand();
  function chatBinnen(boom) {
    if (kind()) { chatStand(); return; }
    const berichten = Object.entries(boom || {}).filter(([, b]) => b && typeof b.m === 'string' && /^[a-z0-9]{16}$/.test(b.p || '')).sort((a, b) => a[0] < b[0] ? -1 : 1);
    for (const [id, b] of berichten) {
      if (S.gezien.has(id)) continue;
      S.gezien.add(id);
      const f = M ? M.chatFilter(b) : (b.v ? null : {});
      if (!f) continue;
      const m = (f.gefluisterd ? '🤫 ' : '') + W.chatSchoon(b.m);
      const eigen = b.p === ik.id && S.gezegd.includes(m);
      S.log.push({ n: W.schoon(b.n, 20) + (f.gefluisterd ? ' fluistert' : ''), m, ik: b.p === ik.id, t: +b.t || 0 });
      if (!eigen && +b.t > S.binnen - 5000 && b.p !== ik.id) { T.zeg(b.p, m); if ($('log').hidden) S.ongelezen = (S.ongelezen || 0) + 1; }
    }
    S.log = S.log.slice(-200);
    tekenLog();
  }
  function logSys(t) { S.log.push({ sys: t }); tekenLog(); }
  // Chatgeschiedenis (idee van Julian): alles van vandaag in deze zaal, met tijd, en op verzoek ook gisteren.
  const klok = t => { if (!t) return ''; const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function tekenLog() {
    const el = $('log');
    el.innerHTML = (S.eerder ? '' : '<button type="button" class="eerder" data-eerder="1">Gisteren in deze zaal</button>')
      + S.log.map(r => r.sys ? `<p class="sys">${esc(r.sys)}</p>` : `<p>${r.t ? `<span class="tijd">${klok(r.t)}</span>` : ''}<b>${esc(r.n)}:</b> ${esc(r.m)}</p>`).join('');
    el.scrollTop = el.scrollHeight;
    const n = $('lognieuw'); if (n) { n.hidden = !S.ongelezen; n.textContent = S.ongelezen > 9 ? '9+' : String(S.ongelezen || ''); }
  }
  async function gisterenLaden() {
    S.eerder = true; tekenLog();
    const gister = W.dagPlus(W.datum(), -1);
    let boom = null;
    try { boom = await N.lees('/kas/chat/' + S.zaalId + '/' + gister); } catch (e) { toast('Gisteren laden lukte niet'); S.eerder = false; tekenLog(); return; }
    const oud = Object.entries(boom || {}).filter(([, b]) => b && typeof b.m === 'string' && /^[a-z0-9]{16}$/.test(b.p || '')).sort((a, b) => a[0] < b[0] ? -1 : 1)
      .map(([, b]) => { const f = M ? M.chatFilter(b) : (b.v ? null : {}); return f ? { n: W.schoon(b.n, 20) + (f.gefluisterd ? ' fluistert' : ''), m: (f.gefluisterd ? '🤫 ' : '') + W.chatSchoon(b.m), t: +b.t || 0 } : null; })
      .filter(Boolean).slice(-150);
    S.log = [{ sys: oud.length ? '— gisteren —' : 'Gisteren is hier niets gezegd.' }].concat(oud, oud.length ? [{ sys: '— vandaag —' }] : [], S.log);
    const el = $('log'); tekenLog(); el.scrollTop = 0;
  }
  $('log').addEventListener('click', e => { if (e.target.closest('[data-eerder]')) gisterenLaden(); });
  $('logknop').onclick = () => { $('log').hidden = !$('log').hidden; if (!$('log').hidden) S.ongelezen = 0; tekenLog(); };
  $('chatform').onsubmit = e => {
    e.preventDefault();
    const tekst = W.chatSchoon($('chatin').value);
    if (!tekst || kind()) return;
    if (Date.now() - S.laatsteChat < 1200) { toast('Rustig aan 🙂'); return; }
    S.laatsteChat = Date.now();
    $('chatin').value = '';
    S.gezegd = S.gezegd.concat(tekst).slice(-10);
    T.zeg(ik.id, tekst);
    N.chat(S.zaalId, W.datum(), ik, tekst).catch(e2 => { if (e2.regels) regelsMelding(); else toast('Niet verstuurd: geen internet?'); });
  };

  // ------------------------------------------------------------------ aanraken en slepen
  const cv = $('wereld');
  const vingers = new Map();
  let sleep = null, knijp = null;
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    vingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (vingers.size === 1) sleep = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, bewogen: false };
    // inrichten: begint je vinger op (of naast) het meubel dat je neerzet, dan sleep je het meubel en niet de kamer
    if (vingers.size === 1 && S.inricht && S.inricht.spook) {
      const [tx, ty] = T.tegelOnder(e.clientX, e.clientY);
      S.inricht.sleepSpook = W.tegelsVan(S.inricht.spook).some(([a, b]) => Math.abs(a - tx) <= 1 && Math.abs(b - ty) <= 1);
    }
    if (vingers.size === 2) { const [a, b] = [...vingers.values()]; knijp = Math.hypot(a[0] - b[0], a[1] - b[1]); sleep = null; }
    if (document.activeElement === $('chatin')) $('chatin').blur();
  });
  cv.addEventListener('pointermove', e => {
    if (!vingers.has(e.pointerId)) return;
    vingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (vingers.size === 2 && knijp) {
      const [a, b] = [...vingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      T.camera.zoom(d / knijp, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); knijp = d; return;
    }
    if (!sleep) return;
    if (Math.hypot(e.clientX - sleep.x0, e.clientY - sleep.y0) > 9) sleep.bewogen = true;
    const spookSlepen = S.inricht && S.inricht.spook && S.inricht.sleepSpook;
    if (sleep.bewogen && !spookSlepen) { T.camera.sleep(e.clientX - sleep.x, e.clientY - sleep.y); }
    sleep.x = e.clientX; sleep.y = e.clientY;
    if (spookSlepen && sleep.bewogen) { const [tx, ty] = T.tegelOnder(e.clientX, e.clientY); zetSpookOp(tx, ty, true); }
  });
  const los = e => {
    vingers.delete(e.pointerId);
    if (vingers.size < 2) knijp = null;
    if (sleep && !sleep.bewogen && e.type === 'pointerup') { spookKlikTot = Date.now() + 600; tik(e.clientX, e.clientY); }
    if (!vingers.size) { sleep = null; if (S.inricht) S.inricht.sleepSpook = false; }
  };
  // Een tik opent een blad al bij het loslaten. De telefoon stuurt daarna nog een "klik" op dezelfde plek,
  // en die landt op het nieuwe blad: op het donkere vlak erachter (blad meteen weer dicht) of op een knop
  // die toevallig onder je vinger komt (bv. Sluiten). Zo ging het blad van een huisdier of speler meteen weer weg.
  // Die ene klik vlak na een tik op de wereld slikken we in.
  let spookKlikTot = 0;
  document.addEventListener('click', e => {
    if (Date.now() > spookKlikTot) return;
    spookKlikTot = 0;
    if (e.target === cv) return;
    e.stopPropagation(); e.preventDefault();
  }, true);
  cv.addEventListener('pointerup', los);
  cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', e => { e.preventDefault(); T.camera.zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX, e.clientY); }, { passive: false });

  function tik(px, py) {
    const r = T.raak(px, py);
    if (!r) return;
    if (S.inricht) { tikInrichten(r); return; }
    if (r.soort === 'speler') { spelerBlad(r.id); return; }
    if (r.soort === 'dier') { dierBlad(r.eig, r.i); return; }
    if (r.soort === 'huis') { tikHuis(r.b); return; }
    if (r.soort === 'zijstraat') { gaNaar('d-' + r.n, S.zaalId); return; }
    if (r.soort === 'meubel') { tikMeubel(r.m); return; }
    if (r.soort === 'tegel') tikTegel(r);
  }
  /** Tik op een huis: naar de voordeur en naar binnen; een vrije kavel wacht op een nieuwe buur. */
  function tikHuis(b) {
    if (b.p) {
      let binnen = false; const straat = S.zaalId, ga = () => { if (!binnen && S.zaalId === straat) { binnen = true; gaNaar('k-' + b.p, straat); } };
      loopNaar(b.x, b.y, ga);
      // woont hij aan de andere kant van de straat, dan hoef je de hele wandeling niet af te wachten (tenzij je ergens anders heen loopt)
      setTimeout(() => { const me = T.ik(), eind = me && me.pad[me.pad.length - 1]; if (eind && eind[0] === b.x && eind[1] === b.y) ga(); }, 1800);
    } else toast('🚧 Kavel ' + b.nr + ' is nog vrij, voor de volgende nieuwe buur');
  }
  /** Tik op een meubel: spelen, schatkist, rad, kamers, of erheen lopen. */
  function tikMeubel(m) {
    const c = W.CAT[m.i], x = m.extra || {};
    const appSoort = Object.keys(W.APPMEDIA).find(k => W.APPMEDIA[k].meubel === m.i);
    if (appSoort && S.zaalId && S.zaalId.startsWith('k-')) { const pid = S.zaalId.slice(2); loopNaast(m, () => appMediaBlad(pid, appSoort)); return; }
    if (M && M.meubel(m)) return;
    if (x.spel) { loopNaast(m, () => tafelBlad(x.tafel, x.spel)); return; }
    if (x.actie === 'schat') { loopNaast(m, schatkist); return; }
    if (x.actie === 'rad') { loopNaast(m, radDraai); return; }
    if (x.actie === 'dorp') { loopNaast(m, Dorp.dorpBlad); return; }
    if (x.actie === 'koets') { loopNaast(m, () => Dorp.koets(S.zaal.huizen ? 'hal' : 'dorp')); return; }
    if (S.zaalId && S.zaalId.startsWith('k-') && kamerMeubel(m, S.zaalId.slice(2))) return;
    if (c.zit) { const [a, b] = W.tegelsVan(m)[0]; loopNaar(a, b); return; }
    loopNaast(m, () => { if (c.zeld) toast('✨ ' + c.naam + ' (zeldzaam)'); });
  }
  /** Meubels in iemands kamer met een eigen blad (schaaktafel, halterbank, tv, boekenkast). Geeft true als het er een was. */
  function kamerMeubel(m, pid) {
    if (m.i === 'schaaktafel') { loopNaast(m, () => schaakBlad(pid)); return true; }
    if (m.i === 'halterbank') { loopNaast(m, () => bankBlad(pid)); return true; }
    if (m.i === 'tv' || m.i === 'boekenkast') { loopNaast(m, () => mediaBlad(pid, m.i === 'tv' ? 'tv' : 'kast')); return true; }
    return false;
  }
  /** Tik op een tegel: door een deur, op een mat of plaat, of erheen lopen. */
  function tikTegel(r) {
    const c = S.zaal.cel(r.x, r.y);
    if (c !== '.' && W.DEUR[c]) loopNaar(r.x, r.y, () => deur(c, r.x, r.y));
    else if (r.plat && M && (r.plat.i === 'judomat' || (W.CAT[r.plat.i] && W.CAT[r.plat.i].app))) loopNaar(r.x, r.y, () => M.plat(r.plat));
    else loopNaar(r.x, r.y);
  }
  function loopNaar(x, y, klaar) {
    if (!T.loop(ik.id, x, y)) { toast('Daar kun je niet komen'); return; }
    if (M) M.ikLoopt();
    zegWaar();
    if (klaar) T.bijAankomst(ik.id, klaar);
  }
  function loopNaast(m, klaar) {
    const g = W.raster(S.zaal), me = T.ik(), plekken = [];
    for (const [x, y] of W.tegelsVan(m)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const a = x + dx, b = y + dy;
      if (g[b] && (g[b][a] === 0 || g[b][a] === 2)) plekken.push([a, b, Math.hypot(a - me.fx, b - me.fy)]);
    }
    plekken.sort((p, q) => p[2] - q[2]);
    for (const [a, b] of plekken) {
      if (Math.round(me.fx) === a && Math.round(me.fy) === b) { klaar(); return; }
      if (W.pad(g, [Math.round(me.fx), Math.round(me.fy)], [a, b])) { loopNaar(a, b, klaar); return; }
    }
    toast('Daar kun je niet bij');
  }
  function deur(letter, x, y) {
    const naar = W.DEUR[letter];
    if (M && M.deur(letter)) return;
    if (naar === 'kamer') { const p = S.zaal.deurNaar(x, y); if (p) gaNaar('k-' + p, S.zaalId); return; }
    if (naar === 'dorp') { if (String(S.zaalId).startsWith('k-')) Dorp.naarHuis(S.zaalId.slice(2)); else Dorp.koets('dorp'); return; }
    if (naar === 'hal') gaNaar('hal', S.zaalId);
    else gaNaar(naar, String(S.zaalId).startsWith('k-') || S.zaalId === 'arcade' || naar === 'arcade' ? S.zaalId : 'hal');
  }

  // ------------------------------------------------------------------ onderbladen
  const avSvg = (av, maat) => AV.svg(typeof av === 'string' ? AV.uitCode(av) : av, maat);
  // spelletjes aan tafel, ranglijsten, schatkist en het rad: zie app-spel.js
  const { radDraai, rangBlad, schatkist, tafelBlad } = window.W2KasteelSpel({
    avSvg, bewaarInstel, esc, ik, instel, laadAlles, N, regelsMelding, S, toast, U, W
  });
  const plaatje = (i, px) => {
    const c = W.CAT[i];
    if (c.soort === 'm') { const u = window.W2KasteelTeken.voorbeeld(i, px || 76); return u ? `<img src="${u}" alt="">` : '🪑'; }
    if (i === 'zweep') { const u = window.W2KasteelPoppetje.zweepPlaatje(px || 76); if (u) return `<img src="${u}" alt="">`; }   // er bestaat geen emoji van een zweep
    return c.e || '❔';
  };
  const waar = pid => {
    const o = S.online[pid];
    if (!isOnline(o)) return 'Niet online';
    return 'Nu in ' + zaalTitel(o.r, o.r === 'k-' + pid ? (S.alles && S.alles.kamers[pid]) : null).replace(/^\S+ /, '');
  };

  /** Feedback over het kasteel: het formulier opent met Royal Lounge Castle al gekozen. */
  function naarFeedback() { verlaat(); location.href = '../feedback/index.html?van=kasteel'; }

  // ---------------- speler
  function spelerBlad(pid) {
    const zelf = pid === ik.id, o = S.online[pid] || {};
    const av = zelf ? ik.av : AV.uitCode(o.a);
    const naam = zelf ? ik.naam : naamVan(pid);
    const knoppen = zelf
      ? [{ label: '🎒 Mijn spullen', value: 'spullen', kind: 'q' }, { label: '🎨 Mijn huis', value: 'huis', kind: 'q' }, { label: '✏️ Avatar', value: 'avatar' }]
      : [{ label: '🏠 Huis', value: 'kamer', kind: 'q' }, { label: '🔄 Ruilen', value: 'ruil' }];
    if (!zelf && isOnline(o) && o.r !== S.zaalId) knoppen.unshift({ label: '🚶 Ga erheen', value: 'erheen', kind: 'q' });
    const bez = S.bezit && S.bezit[pid];
    const spul = String(o.z || (zelf ? draagt() : '')).split(',').filter(i => W.CAT[i]).map(i => W.CAT[i].e || '').join(' ');
    const ti = zelf ? (M ? M.ikExtra().ti : '') : (W.titelOk(o.ti) ? o.ti : '');
    const vriend = M && M.isVriend(pid), hier = !zelf && isOnline(o) && o.r === S.zaalId;
    const extra = M ? `<div class="tabs" style="margin-top:2px">${zelf ? '<button type="button" data-x="badges">🏅 Badges en titel</button><button type="button" data-x="emote">😀 Doe iets</button><button type="button" data-x="feedback">💬 Feedback</button>'
      : `<button type="button" data-x="vriend" aria-pressed="${vriend}">${vriend ? '⭐ Vriend' : '☆ Maak vriend'}</button>${hier && !kind() ? '<button type="button" data-x="fluister">🤫 Fluister</button>' : ''}<button type="button" data-x="badges">🏅 Badges</button>`}</div>` : '';
    const sh = U.sheet(null, `<div class="groot">${avSvg(av, 84)}<div><b>${esc(naam)}${vriend ? ' ⭐' : ''}</b>${ti ? `<small style="color:var(--goud);font-style:italic">${esc(ti)}</small>` : ''}<small>${zelf ? 'Dat ben jij!' : esc(waar(pid))}</small>${spul ? `<div style="font-size:20px;margin-top:4px">${spul}</div>` : ''}${bez ? `<small>🪙 ${bez.punten} · ${Object.values(bez.spullen).reduce((a, b) => a + b, 0)} spullen · ${bez.ruilen} keer geruild</small>` : ''}</div></div>${extra}`, knoppen);
    sh.el.addEventListener('click', e => {
      const k = e.target.closest('button[data-x]'); if (!k || !M) return;
      sh.close();
      if (k.dataset.x === 'vriend') M.vriendWissel(pid);
      if (k.dataset.x === 'fluister') setTimeout(() => M.fluisterBlad(pid), 230);
      if (k.dataset.x === 'badges') setTimeout(() => M.badgeBlad(pid), 230);
      if (k.dataset.x === 'emote') setTimeout(() => M.emoteBlad(), 230);
      if (k.dataset.x === 'feedback') naarFeedback();
    });
    sh.done.then(r => {
      if (r.value === 'kamer') gaNaar('k-' + pid, S.zaalId);
      if (r.value === 'huis') setTimeout(Dorp.huisBlad, 230);
      if (r.value === 'erheen') gaNaar(o.r, S.zaalId);
      if (r.value === 'ruil') ruilMaken(pid);
      if (r.value === 'spullen') spullenBlad();
      if (r.value === 'avatar') { verlaat(); location.href = '../speler/index.html?terug=' + encodeURIComponent('../kasteel/index.html'); }
    });
  }

  // ---------------- online
  $('online').onclick = () => {
    const vr = p => !!(M && M.isVriend(p));
    const lijst = Object.entries(S.online).filter(([pid, o]) => /^[a-z0-9]{16}$/.test(pid) && isOnline(o)).sort((a, b) => (b[0] === ik.id) - (a[0] === ik.id) || vr(b[0]) - vr(a[0]));
    if (!lijst.some(([p]) => p === ik.id)) lijst.unshift([ik.id, { n: ik.naam, a: ik.a, r: S.zaalId }]);
    const weg = [...((S.vrienden) || [])].filter(p => !lijst.some(([q]) => q === p));
    const html = `<div class="lijst">${lijst.map(([pid, o]) => `<div class="rij2 ${pid === ik.id ? 'ik' : ''}" data-p="${pid}">${avSvg(o.a, 44)}<div class="t"><b>${vr(pid) ? '⭐ ' : ''}${esc(W.schoon(o.n, 20))}</b><small>${esc(zaalTitel(o.r, null))}${o.e === 'speel' ? ' · 🕹️ speelt ' + esc(W.speelTekst(o.sp, o.sc)) : W.titelOk(o.ti) ? ' · ' + esc(o.ti) : ''}</small></div>${pid !== ik.id ? `<button class="btn q" data-p="${pid}" type="button">Bekijk</button>` : ''}</div>`).join('')}</div>
      ${weg.length ? `<h4 style="margin:4px 0 -2px;font:800 14px var(--f-display);color:var(--muted)">⭐ Vrienden die niet online zijn</h4><div class="lijst">${weg.map(p => `<div class="rij2"><div class="t"><b>${esc(naamVan(p))}</b><small>Niet online · je krijgt een melding als ${esc(naamVan(p))} komt</small></div><button class="btn q" data-k="${p}" type="button">Kamer</button></div>`).join('')}</div>` : ''}
      <p class="muted small" style="margin:0">${lijst.length < 2 ? 'Niemand anders? Stuur je vrienden de app, dan zien jullie elkaar hier.' : 'Tik op iemand en kies ☆ Maak vriend: dan zie je die hier bovenaan en krijg je een melding als hij of zij online komt.'}</p>`;
    const b = U.sheet('Wie is er online (' + lijst.length + ')', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const k = e.target.closest('button[data-p]'); if (k) { b.close(); spelerBlad(k.dataset.p); } const q = e.target.closest('button[data-k]'); if (q) { b.close(); gaNaar('k-' + q.dataset.k, S.zaalId); } });
  };

  // ---------------- kaart / zalen
  $('zaalnaam').onclick = () => { if (M) M.liftBlad(false); };

  // ---------------- punten
  $('punten').onclick = () => {
    const a = S.alles || {}, ch = (a.challenges || {})[ik.id] || { punten: 0, dagen: 0, winst: 0 };
    const schat = Object.keys((a.schat || {})[ik.id] || {}).reduce((s, d) => s + W.schatBuit(ik.id, d), 0);
    const doe = W.doePunten(ik.id, a);
    const rad = Object.keys((a.rad || {})[ik.id] || {}).reduce((s, d) => s + W.radBuit(ik.id, d), 0);
    // Kroonschuiver en fitnessmedailles apart laten zien (ze zitten in doePunten)
    const doeL = Object.values(((a.doe || {})[ik.id]) || {});
    const kroon = doeL.filter(v => v && v.a === 'kroon').length * W.DOE.kroon.p;
    const bwMed = Object.keys(W.bwMedailles(ik.id, a)).length * W.DOE.medaille.p;
    const med = doeL.filter(v => v && v.a === 'medaille').length * W.DOE.medaille.p - bwMed;
    const pc = W.pcPunten(ik.id, a);
    const potjes = W.verdiend(ik.id, a) - W.WELKOM - ch.punten - schat - rad - doe - pc;
    const ruil = S.mijn.punten - (W.verdiend(ik.id, a) - S.mijn.uitgegeven);
    const html = `<div class="opsom">
      <span>Welkomstcadeau</span><span>${W.WELKOM}</span>
      <span>Dagelijkse challenges (${ch.dagen}× gespeeld, ${ch.winst}× gewonnen)</span><span>${ch.punten}</span>
      <span>Schatkist in de kerker</span><span>${schat}</span>
      <span>Rad van fortuin in de tuin</span><span>${rad}</span>
      <span>Gewonnen potjes aan tafel${potjes ? ' en huisdier verzorgen' : ''}</span><span>${potjes}</span>
      <span>Kroonschuiver (kronen en fiches)</span><span>${kroon}</span>
      <span>Medailles in Fitness</span><span>${med}</span>
      <span>Medailles in Bolwerk</span><span>${bwMed}</span>
      <span>Potjes tegen de computer</span><span>${pc}</span>
      <span>De rest van de app (film, boek, wbw, weekmenu …)</span><span>${doe - kroon - med}</span>
      ${ruil ? `<span>Geruild</span><span>${ruil > 0 ? '+' : ''}${ruil}</span>` : ''}
      <span>Uitgegeven in de winkel</span><span>−${S.mijn.uitgegeven}</span>
      <span class="tot">Je hebt nu</span><span class="tot">🪙 ${S.mijn.punten}</span></div>
      <p class="muted small" style="margin:0"><b>Zo verdien je punten:</b> elke dagelijkse challenge geeft je score ÷ 10, en wie wint krijgt er 50 bij (2e: 25, 3e: 10). Elke dag één keer de schatkist in de kerker en het rad van fortuin in de tuin, en ${W.POTJE} per gewonnen potje tegen een ander aan tafel (max ${W.POTJES_PER_DAG} per dag). Tegen de computer: +${W.PC.gespeeld} per gespeeld potje (max ${W.PC.gespeeldPerDag} per dag) en +${W.PC.winst} per gewonnen potje (max ${W.PC.winstPerDag} per dag, op het moeilijkste niveau dubbel).</p>
      <p class="muted small" style="margin:0"><b>Ook buiten de spellen:</b> ${Object.values(W.DOE).map(x => x.naam.toLowerCase() + ' +' + x.p).join(', ')}. Elk ding telt één keer.</p>`;
    U.sheet('🪙 Je punten', html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar de challenges', value: 'dosis' }]).done.then(r => {
      if (r.value === 'dosis') { verlaat(); location.href = '../vandaag/index.html'; }
    });
  };

  // ---------------- winkel
  $('k-winkel').onclick = () => winkelBlad(instel.winkelTab || 'zeld');

  // ---------------- spullen
  $('k-spullen').onclick = () => spullenBlad();

  // ---------------- mijn kamer en inrichten
  $('k-kamer').onclick = () => {
    if (S.zaalId === 'k-' + ik.id) { if (S.inricht) stopInrichten(); else startInrichten(); }
    else gaNaar('k-' + ik.id, S.zaalId);
  };
  const vrij = i => (S.mijn.spullen[i] || 0) - W.neergezet(S.inricht.kamer, i);
  // je kamer inrichten: zie app-inrichten.js
  const { bewaarKamer, kamerInstel, startInrichten, stopInrichten, tekenInricht, tikInrichten, zetSpookOp } = window.W2KasteelInrichten({
    $, esc, ik, mediaBijwerken, N, regelsMelding, S, T, toast, U, vrij, W, Z, zaalTitel
  });
  $('inricht').addEventListener('click', async e => {
    const R = S.inricht; if (!R) return;
    const d = e.target.closest('button[data-i]');
    if (d && !d.disabled) {
      const me = T.ik(), p = W.vrijePlek(S.zaal, d.dataset.i, Math.round(me.fx) + 2, Math.round(me.fy));
      if (!p) { toast('Je kamer is vol'); return; }
      R.spook = { i: d.dataset.i, x: p.x, y: p.y, r: p.r, goed: true };
      T.spook(R.spook); tekenInricht(); return;
    }
    const a = e.target.closest('button[data-a]'); if (!a) return;
    if (a.dataset.a === 'instel') { kamerInstel(); return; }
    if (a.dataset.a === 'groter') { kamerGroter(); return; }
    if (a.dataset.a === 'draai') { R.spook.r = R.spook.r ? 0 : 1; R.spook.goed = W.pastHier(S.zaal, R.spook, R.spook.slot); T.spook(R.spook); tekenInricht(); return; }
    if (a.dataset.a === 'pijl') { const [dx, dy] = a.dataset.d.split(',').map(Number); zetSpookOp(R.spook.x + dx, R.spook.y + dy); return; }
    if (a.dataset.a === 'weg') {
      if (R.spook.slot) { delete R.kamer.m[R.spook.slot]; await bewaarKamer(); }
      R.spook = null; T.spook(null); tekenInricht(); return;
    }
    if (a.dataset.a === 'zet') {
      if (!R.spook.goed) return;
      if (!R.spook.slot && Object.keys(R.kamer.m).length >= maxDingen()) { toast('Maximaal ' + maxDingen() + ' dingen in een kamer' + (W.kamerGroot(S.mijn) ? '' : ': met een kameruitbreiding 80')); return; }
      const slot = R.spook.slot || W.nieuwId(6);
      R.kamer.m[slot] = W.meubelCode(R.spook);
      R.spook = null; T.spook(null);
      await bewaarKamer(); tekenInricht();
    }
  });
  /** Kameruitbreiding kopen: 11×11 in plaats van 9×9, en 80 dingen in plaats van 60. */
  async function kamerGroter() {
    const c = W.CAT.kameruitbreiding;
    const fout = W.magKopen('kameruitbreiding', S.mijn, S.alles && S.alles.zeld);
    if (fout) { toast(fout); return; }
    if (!(await U.confirm(`<b>📐 Kameruitbreiding</b> kopen voor 🪙 ${c.p}?<br><small class="muted">Je kamer wordt 11 bij 11 vakjes (was 9 bij 9) en er mogen 80 dingen in (was 60). Wie de app nog niet heeft bijgewerkt, ziet je kamer nog op de oude maat.</small>`, 'Koop'))) return;
    try {
      await N.koop(ik.id, 'kameruitbreiding', null);
      await laadAlles();
      if (!W.kamerGroot(S.mijn)) { toast('Niet gelukt: te weinig punten?'); return; }
      S.zaal = Z(S.zaalId, S.inricht ? S.inricht.kamer : S.kamer); T.vernieuw(S.zaal);
      tekenInricht();
      toast('📐 Je kamer is groter! Zet je meubels waar je wilt.');
    } catch (x) { if (x.regels) regelsMelding(); else toast('Niet gelukt: geen internet?'); }
  }


  // ------------------------------------------------------------------ huisdieren verzorgen (à la Tamagotchi)
  const vandaag = () => W.datum();
  const dierBij = z => String(z || '').split(',').find(i => W.CAT[i] && W.CAT[i].soort === 'd') || null;
  const kamerVan = eig => (S.zaalId === 'k-' + eig && S.kamer) ? S.kamer : ((S.alles && S.alles.kamers[eig]) || {});
  const stand = (eig, i) => W.dierStand((S.dieren[eig] || {})[i], N.nu(), kamerVan(eig), i);
  const mijnDieren = () => Object.keys(S.mijn.spullen).filter(i => W.CAT[i].soort === 'd');
  function wolkVan(eig, i) {
    if (!i || !S.alles) return null;
    const st = stand(eig, i);
    return st.weg ? null : st.verdrietig ? '😢' : W.nodig(st, i);
  }
  const ZORGFX = { e: '🍖', s: '❤️', w: '🫧' };
  // huisdieren verzorgen en oppas regelen: zie app-dieren.js
  const { dierBlad, dierenBlad } = window.W2KasteelDierBladen({
    bijMe, dierBij, esc, gaNaar, herinner, ik, kamerDierenZetten, knopDieren, laadAlles, mijnDieren, N, naamVan,
    regelsMelding, S, stand, T, toast, U, vandaag, W, wolkVan, zegWaar, ZORGFX
  });
  // de winkel en je spullen: zie app-winkel.js
  const { spullenBlad, winkelBlad } = window.W2KasteelWinkel({
    bewaarInstel, dierBlad, draagt, esc, ik, ikBijwerken, instel, kamerVan, laadAlles, N, plaatje, regelsMelding,
    S, stand, toast, U, W, zegWaar
  });
  N.volg('/kas/dier', boom => { S.dieren = boom || {}; NIV.clear(); kamerDierenZetten(); knopDieren(); });
  // oppasafspraken komen mee met laadAlles (elke 90 s en na elke actie): minder open verbindingen
  let oppasGezien = null;
  function oppasNieuws() {
    if (oppasGezien) for (const [id, o] of Object.entries(S.oppas)) {
      if (!o) continue;
      const oud = oppasGezien[id];
      if (o.n === ik.id && W.ruilStatus(o) === 'o' && !oud) toast('🐾 ' + W.schoon(o.vn, 20) + ' vraagt of je wilt oppassen!');
      if (o.v === ik.id && W.ruilStatus(o) === 'j' && oud === 'o') toast('🐾 ' + W.schoon(o.nn, 20) + ' past op!');
    }
    oppasGezien = Object.fromEntries(Object.entries(S.oppas).map(([id, o]) => [id, W.ruilStatus(o)]));
  }
  /** De dieren in de kamer die je bezoekt (behalve het dier dat met zijn baasje meeloopt). */
  function kamerDierenZetten() {
    if (!S.zaal || !S.zaalId || !S.zaalId.startsWith('k-')) { T.kamerDieren([]); return; }
    const eig = S.zaalId.slice(2), o = S.online[eig];
    const loopt = eig === ik.id ? dierBij(bijMe()) : (isOnline(o) ? dierBij(o.z) : null);
    const lijst = Object.keys(bezVan(eig).spullen).filter(i => W.CAT[i].soort === 'd' && i !== loopt)
      .map(i => {
        const st = stand(eig, i); if (st.weg) return null;
        // een dier met een eigen verblijf (sterschildpad: terrarium) zit daarin als hij niet met zijn baasje meeloopt
        const h = W.CAT[i].huis && S.zaal.meubels.find(m => m.i === W.CAT[i].huis);
        const thuis = h ? (([w, d]) => [h.x + (w - 1) / 2, h.y + (d - 1) / 2])(W.maat(h)) : null;
        return { i, eig, wolk: st.verdrietig ? '😢' : W.nodig(st, i), traag: st.gem < 30 || !!W.CAT[i].traag, thuis };
      }).filter(Boolean);
    T.kamerDieren(lijst);
  }
  /** Rode bolletje op de knop: een eigen dier dat aandacht nodig heeft, of een oppasvraag. */
  function knopDieren() {
    if (!S.alles) return;
    const d = vandaag();
    const nodig = mijnDieren().filter(i => { const st = stand(ik.id, i); return st.gem < 50 || st.verdrietig; }).length;
    const vraag = Object.values(S.oppas).filter(o => o && o.n === ik.id && W.ruilStatus(o) === 'o' && o.tot >= d).length;
    const n = nodig + vraag;
    $('k-dier').innerHTML = '🐾<small>Dieren</small>' + (n ? `<b>${n}</b>` : '');
  }
  /** Nieuwe dieren krijgen meteen gegevens; herinneringen en De Dagelijkse Dosis bijwerken. */
  function dierenBijwerken() {
    for (const i of mijnDieren()) if (!((S.dieren[ik.id] || {})[i])) {
      (S.dieren[ik.id] = S.dieren[ik.id] || {})[i] = { e: N.nu(), s: N.nu(), w: N.nu(), n: '', x: 0 };
      N.dierNieuw(ik.id, i, '').catch(() => {});
    }
    kamerDierenZetten(); knopDieren(); herinner();
  }
  function verzorgdVandaag(eig) { return !!Object.keys(((S.alles && S.alles.zorg[eig]) || {})[vandaag()] || {}).length; }
  function opVakantie(d) { return Object.values(S.oppas).some(o => o && o.v === ik.id && W.ruilStatus(o) === 'j' && o.van <= d && d <= o.tot); }
  /** Dagelijkse melding op je telefoon (de app laat hem zien op die dag, tussen 8 en 22 uur). */
  function herinner() {
    if (!S.alles) return;
    const d0 = vandaag(), lijst = [], dieren = mijnDieren();
    const naam = dieren.length === 1 ? stand(ik.id, dieren[0]).naam : 'Je huisdieren';
    if (dieren.length) for (let k = 0; k < 7; k++) {
      const d = W.dagPlus(d0, k);
      if (k === 0 && verzorgdVandaag(ik.id)) continue;
      if (opVakantie(d)) continue;
      lijst.push({ id: 'kas-dier-' + d, titel: '🐾 ' + naam + (dieren.length === 1 ? ' heeft' : ' hebben') + ' je nodig', tekst: (dieren.length === 1 ? Object.values(W.zorgVan(dieren[0])).map(z => z.doe.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' en $1') : 'Even eten geven, spelen en wassen') + ' in je kamer in de Royal Lounge Castle.', datum: d, open: 'kasteel/index.html#k-' + ik.id });
    }
    for (const [id, o] of Object.entries(S.oppas)) {
      if (!o || o.n !== ik.id || W.ruilStatus(o) !== 'j' || o.tot < d0) continue;
      for (let d = o.van < d0 ? d0 : o.van; d <= o.tot; d = W.dagPlus(d, 1)) {
        if (d === d0 && ((((S.alles.zorg[o.v] || {})[d0]) || {})[ik.id])) continue;
        lijst.push({ id: 'kas-oppas-' + id + '-' + d, titel: '🐾 Oppassen voor ' + W.schoon(o.vn, 20), tekst: 'Verzorg ' + (W.CAT[o.d] ? W.CAT[o.d].naam.toLowerCase() : 'het huisdier') + ' in de kamer van ' + W.schoon(o.vn, 20) + (o.p ? ' en verdien ' + o.p + ' punten.' : '.'), datum: d, open: 'kasteel/index.html#k-' + o.v });
      }
    }
    if (window.W2 && W2.publish) W2.publish('herinneringen-kasteel', lijst.slice(0, 40));
    // voor De Dagelijkse Dosis
    instel.dier = dieren.length ? { naam, kamer: ik.id, klaar: verzorgdVandaag(ik.id) || opVakantie(d0) ? d0 : '' } : null;
    bewaarInstel();
  }
  $('k-dier').onclick = async () => { await laadVlot(); dierenBlad(); };
  setInterval(() => { if (!document.hidden) { kamerDierenZetten(); knopDieren(); } }, 60000);

  // ---------------- ruilen
  N.volg('/kas/ruil', boom => {
    const oud = S.ruilen; S.ruilen = boom || {};
    let nieuw = 0;
    for (const [id, r] of Object.entries(S.ruilen)) {
      if (!r || r.n !== ik.id || W.ruilStatus(r) !== 'o') continue;
      if (!S.ruilGezien.has(id)) nieuw++;
      if (!oud[id] && Object.keys(oud).length) toast('🔄 ' + W.schoon(r.vn, 20) + ' wil met je ruilen!');
    }
    // geaccepteerd door de ander terwijl ik hier ben: punten en spullen opnieuw tellen
    if (Object.entries(S.ruilen).some(([id, r]) => r && r.v === ik.id && W.ruilStatus(r) === 'j' && oud[id] && W.ruilStatus(oud[id]) === 'o')) { toast('🤝 Je ruil is geaccepteerd!'); laadAlles(); }
    $('k-ruil').innerHTML = '🔄<small>Ruilen</small>' + (nieuw ? `<b>${nieuw}</b>` : '');
  });
  $('k-ruil').onclick = () => ruilenBlad();

  // ---------------- ranglijsten
  $('k-rang').onclick = () => rangBlad(instel.rangTab || 'rijk');



  // ---------------- lopen met pijltjes (idee van Julian): ↖ ↗ ↙ ↘ is één tegel, ingedrukt houden = blijven lopen
  function stapPijl(dx, dy) {
    const me = T.ik(); if (!me || !S.zaal || S.inricht) return;
    const [x0, y0] = me.pad.length ? me.pad[me.pad.length - 1] : [Math.round(me.fx), Math.round(me.fy)];
    if (me.pad.length > 1) return;   // eerst de vorige stap afmaken
    const x = x0 + dx, y = y0 + dy, g = W.raster(S.zaal), c = S.zaal.cel(x, y);
    if (c !== '.' && c !== ' ' && W.DEUR[c]) { loopNaar(x, y, () => deur(c, x, y)); return; }
    if (g[y] && (g[y][x] === 0 || g[y][x] === 2)) loopNaar(x, y);
  }
  /** Op de tv met een controller (tools/web/tv.js): stap = lopen in de richting van de stick, doe = iets met wat naast je staat. */
  window.W2Loop = {
    stap(lx, ly) {
      const hoek = Math.round(Math.atan2(ly - lx, lx + ly) / (Math.PI / 4)) * Math.PI / 4, dx = Math.round(Math.cos(hoek)), dy = Math.round(Math.sin(hoek));
      const me = T.ik(); if (!me || !S.zaal) return;
      const g = W.raster(S.zaal), [x, y] = me.pad.length ? me.pad[me.pad.length - 1] : [Math.round(me.fx), Math.round(me.fy)];
      const kan = (a, b) => { const c = S.zaal.cel(x + a, y + b), r = g[y + b]; return (c !== '.' && c !== ' ' && !!W.DEUR[c]) || (!!r && (r[x + a] === 0 || r[x + a] === 2)); };
      // schuin om een hoek kan niet: dan langs de muur verder
      const l = dx && dy ? [...(kan(dx, 0) || kan(0, dy) ? [[dx, dy]] : []), [dx, 0], [0, dy]] : [[dx, dy]], v = l.find(([a, b]) => kan(a, b));
      if (v) stapPijl(v[0], v[1]);
    },
    doe() {
      const me = T.ik(); if (!me || !S.zaal || S.inricht) return;
      const ver = (x, y) => Math.max(Math.abs(x - me.fx), Math.abs(y - me.fy)), bij = [];
      for (const s of T.anderen()) bij.push([ver(s.fx, s.fy), () => spelerBlad(s.id)]);
      for (const m of S.zaal.meubels) bij.push([Math.min(...W.tegelsVan(m).map(([x, y]) => ver(x, y))) + (m.extra ? 0 : 0.3), () => tikMeubel(m)]);
      for (const b of S.zaal.huizen || []) bij.push([ver(b.x, b.y), () => tikHuis(b)]);
      const n = bij.filter(b => b[0] < 1.5).sort((a, b) => a[0] - b[0])[0];
      if (n) n[1](); else toast('Ga naast iets of iemand staan en druk op ✕');
    }
  };
  (function pijltjes() {
    const pad = $('dpad'), knop = $('pijlknop'); if (!pad || !knop) return;
    const zet = aan => { pad.hidden = !aan; knop.setAttribute('aria-pressed', aan ? 'true' : 'false'); };
    zet(!!instel.pijltjes);
    knop.onclick = () => { instel.pijltjes = !instel.pijltjes; bewaarInstel(); zet(instel.pijltjes); };
    let herhaal = null;
    const stop = () => { clearInterval(herhaal); herhaal = null; };
    pad.addEventListener('pointerdown', e => {
      const b = e.target.closest('button[data-d]'); if (!b) return;
      e.preventDefault(); stop();
      const [dx, dy] = b.dataset.d.split(',').map(Number);
      stapPijl(dx, dy); herhaal = setInterval(() => stapPijl(dx, dy), 230);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(ev, stop);
    window.addEventListener('blur', stop);
  })();


  // ------------------------------------------------------------------ database-regels ontbreken
  function regelsMelding() {
    if (S.regelsBlad) return;
    S.regelsBlad = true;
    U.sheet('Royal Lounge Castle staat nog niet aan', `<p style="margin:0">De database kent het kasteel nog niet. Wouter moet de nieuwe database-regels plakken in Firebase (Realtime Database › Regels). Daarna werkt alles.</p>`,
      [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Kopieer regels', value: 'kopie' }]).done.then(r => {
      if (r.value === 'kopie' && window.W2 && W2.copyRules) W2.copyRules().then(ok => toast(ok ? 'Regels gekopieerd' : 'Kopiëren lukte niet'));
    });
  }

  // ------------------------------------------------------------------ start
  function intro() {
    if (instel.intro) return;
    instel.intro = 1; bewaarInstel();
    U.sheet('🏰 Welkom in de Royal Lounge Castle!', `<div class="groot">${avSvg(ik.av, 72)}<div><b>${esc(ik.naam)}</b><small>Je hebt 🪙 ${W.WELKOM} welkomstpunten gekregen.</small></div></div>
      <p style="margin:0">Tik op de vloer om te lopen, op een deur om naar een andere zaal te gaan en op iemand om te kijken, te ruilen of zijn kamer te bezoeken.</p>
      <p style="margin:0">Met de <b>dagelijkse challenges</b> verdien je punten. Daarmee koop je meubels voor je <b>eigen kamer</b>, avatar-spullen en huisdieren. Zeldzame spullen zijn er maar één week!</p>
      <p class="muted small" style="margin:0">Je naam, avatar, kamer en chat zijn zichtbaar voor iedereen in het kasteel.</p>`, [{ label: 'Rondkijken!', value: null }]);
  }
  function nieuwBlad() {
    if (instel.nieuw1209 || !instel.intro) return;
    instel.nieuw1209 = 1; bewaarInstel();
    U.sheet('🏰 Nieuw in het kasteel', `<div class="opsom" style="grid-template-columns:auto 1fr;gap:8px 12px">
      <span>🛗</span><span><b>Verdiepingen.</b> Met de lift in de Grote Hal ga je naar de <b>Speelzaal</b> (1e) en de <b>Toren</b> (bovenin).</span>
      <span>🎲</span><span><b>Speelzaal.</b> Ga aan een tafel zitten en wacht gewoon verder. Komt er iemand bij, dan begint het spel vanzelf via internet.</span>
      <span>💡</span><span><b>Thema van de week.</b> Het kasteel is aangekleed in het thema van Wist je dat?</span>
      <span>😀</span><span><b>Emotes</b> (zwaaien, dansen …), <b>vrienden</b> en <b>fluisteren</b>: tik op iemand.</span>
      <span>🏅</span><span><b>Badges en titels.</b> Tik op jezelf of kijk in de prijzenkast in de Toren.</span>
      <span>🥋</span><span><b>Judomat</b> in de winkel: laat je band zien en schrijf trainingen bij.</span>
      <span>📚</span><span><b>Boekenkast:</b> zet boeken erin, ze komen ook in Boekenscore.</span>
      <span>🪩</span><span><b>Feestavond</b> op vrijdag vanaf 20:00 in de Troonzaal, en muziek in elke zaal (🔊 bovenin).</span></div>`, [{ label: 'Rondkijken!', value: null }]);
  }
  // de uitbreiding (meer.js)
  M = window.W2KasteelMeer ? window.W2KasteelMeer({
    S, T, N, W, U, ik, esc, toast, instel, bewaarInstel, gaNaar, loopNaar, loopNaast, zegWaar, zaalTitel, naamVan, isOnline,
    regelsMelding, laadVlot, laadAlles, naarFeedback, mediaBijwerken, naarDorp: () => Dorp.koets('dorp'), rangBlad, verlaat, ikBijwerken, tekenLog,
    vernieuwZaal() { if (S.zaal && S.zaalId && !S.inricht) { S.zaal = Z(S.zaalId, S.kamer); T.vernieuw(S.zaal); M.binnen(S.zaalId); } }
  }) : null;
  // voor de browsertest
  window.__kasteelTest = { Dorp, tafel: tafelBlad, schat: schatkist, rad: radDraai, dier: dierBlad, gaNaar, tik, T, M: () => M, S };
  laadAlles().then(() => { intro(); nieuwBlad(); if (M) M.judoBijwerken(); });
  setInterval(() => { if (!document.hidden) laadAlles(); }, 90000);
  gaNaar(W.zaalId(decodeURIComponent(location.hash.slice(1))) || 'hal', null);
  window.addEventListener('hashchange', () => { const z = W.zaalId(decodeURIComponent(location.hash.slice(1))); if (z && z !== S.zaalId) gaNaar(z, S.zaalId); });
})();
