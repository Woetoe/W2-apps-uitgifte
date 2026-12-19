/* W2 Apps — Royal Lounge Castle: de pagina (rondlopen, chat, winkel, spullen, kamer inrichten, ruilen, ranglijsten,
   spelletjes aan tafel, schatkist). Regels en rekenwerk staan in wereld.js, de database in net.js, tekenen in teken.js. */
(function () {
  'use strict';
  const W = window.W2Kasteel, AV = window.W2AVATAR, SP = window.W2Speler, SC = window.W2Scores, U = window.UI;
  const N = window.W2KasteelNet.maak({});
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LS = 'w2-kasteel';
  const instel = (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } })();
  const bewaarInstel = () => { try { localStorage.setItem(LS, JSON.stringify(instel)); } catch (e) {} };
  const TERUG = '../index.html#spellen';
  $('terug').innerHTML = U.icon('back');
  window.UIback = () => { verlaat(); location.href = TERUG; return true; };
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
      <a class="btn q" href="${TERUG}">Terug</a>`;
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
  // niveau van een huisdier voor het tekenen (evolutie); onthouden tot er iets aan de dieren verandert
  const NIV = new Map();
  const T = window.W2KasteelTeken.maak($('wereld'), { avatar: AV, dierNiveau: (eig, i) => {
    const k = eig + '/' + i;
    if (!NIV.has(k)) { let n = 1; try { n = stand(eig, i).niveau || 1; } catch (e) {} NIV.set(k, n); }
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
      // in de Gastenvleugel: deuren bijwerken als er kamers bij kwamen
      if (S.zaalId === 'vleugel' && !S.inricht) { const k = JSON.stringify(vleugelKamers()); if (k !== S.vleugelSleutel) { S.vleugelSleutel = k; S.zaal = Z('vleugel'); T.vernieuw(S.zaal); } }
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
    for (const [soort, m] of Object.entries(MEDIA)) {
      const data = (window.W2D && W2D.get(m.bron, null)) || {};
      const tekst = W.neergezet(kamer, m.meubel) > 0 && data[m.aan] !== false ? W.mediaTekst(data.lijst, soort) : '';
      if ((oud[soort] || '') === tekst) continue;
      mediaZet(soort, tekst);
    }
    // halterbank: je zwaarste gewicht per oefening uit Fitness (echt getild)
    const bank = W.neergezet(kamer, 'halterbank') > 0 ? W.bankTekst(fitRecords()) : '';
    if ((oud.bank || '') !== bank) mediaZet('bank', bank);
  }
  function fitRecords() {
    const d = window.W2D && W2D.get('fit-data', null);
    if (!d || !window.Fit) return {};
    const lijst = k => Object.entries(d[k] || {}).map(([id, x]) => Object.assign({ id }, x));
    try { return Fit.records(lijst('trainingen'), lijst('metingen')).huidig.oef; } catch (e) { return {}; }
  }
  function mediaZet(soort, tekst) {
    N.media(ik.id, soort, tekst || null).then(() => {
      try { const nu = JSON.parse(localStorage.getItem(MEDIA_LS) || '{}') || {}; nu[soort] = tekst; localStorage.setItem(MEDIA_LS, JSON.stringify(nu)); } catch (e) {}
    }).catch(e => { if (e.regels) regelsMelding(); });
  }
  // ------------------------------------------------------------------ schaaktafel: Chess.com
  // Chess.com laat apps alleen lezen (geen uitdagingen of vriendschapsverzoeken versturen). Daarom: naam, ratings en
  // wanneer laatst online, plus knoppen die Chess.com openen met de uitdaging of het profiel klaar.
  const linkOpen = url => { if (!(window.W2 && W2.openLink && W2.openLink(url))) window.open(url, '_blank', 'noopener'); };
  async function ccInfo(u) {
    const L = W.ccLinks(u), haal = url => fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
    const [prof, stats] = await Promise.all([haal(L.api), haal(L.api + '/stats')]);
    return { prof, ratings: W.ccRatings(stats) };
  }
  function geleden(sec) {
    if (!sec) return '';
    const m = Math.max(0, Math.round((Date.now() / 1000 - sec) / 60));
    return m < 5 ? 'net online' : m < 60 ? m + ' min geleden online' : m < 1440 ? Math.round(m / 60) + ' uur geleden online' : Math.round(m / 1440) + ' dagen geleden online';
  }
  async function schaakBlad(pid) {
    const zelf = pid === ik.id;
    let cc = null;
    try { cc = await N.lees('/kas/cc/' + pid); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
    const u = cc && W.ccNaam(cc.u);
    if (zelf) return schaakZelf(u);
    const wie = zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
    if (!u) {
      U.sheet('♟️ Schaaktafel', `<p class="muted" style="margin:0">Hier staat nog geen Chess.com-account bij. Wil je samen schaken? Speel in W2 (Spellen › Schaken, via internet) of vraag om de naam op Chess.com.</p>`,
        [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Schaken in W2', value: 'w2' }]).done.then(r => { if (r.value === 'w2') { verlaat(); location.href = '../schaken/index.html'; } });
      return;
    }
    const b = U.sheet('♟️ ' + wie, `<div id="ccinfo"><p class="muted" style="margin:0">Chess.com: <b>${esc(u)}</b> · gegevens ophalen…</p></div>
      <p class="muted small" style="margin:8px 0 0">Uitdagen opent Chess.com met de uitdaging klaar. Is ${esc(u)} niet online, kies dan een Daily-partij: die blijft staan tot hij of zij accepteert. Vrienden worden doe je op het profiel.</p>`,
      [{ label: 'Profiel', value: 'profiel', kind: 'q' }, { label: '♟️ Uitdagen', value: 'uitdagen' }]);
    b.done.then(r => { const L = W.ccLinks(u); if (r.value === 'uitdagen') linkOpen(L.uitdagen); if (r.value === 'profiel') linkOpen(L.profiel); });
    const info = await ccInfo(u), el = b.el && b.el.querySelector('#ccinfo');
    if (!el) return;
    if (!info.prof) { el.innerHTML = `<p class="muted" style="margin:0">Chess.com: <b>${esc(u)}</b> (kon de gegevens niet ophalen)</p>`; return; }
    el.innerHTML = `<p style="margin:0"><b>${esc(info.prof.username || u)}</b>${info.prof.title ? ' · ' + esc(info.prof.title) : ''}<br><small class="muted">${esc(geleden(info.prof.last_online))}</small></p>
      ${info.ratings.length ? `<div class="opsom" style="margin-top:8px">${info.ratings.map(r => `<span>${r.soort}</span><span>${r.rating}</span>`).join('')}</div>` : ''}`;
  }
  async function schaakZelf(u) {
    const r = await U.sheet('♟️ Jouw schaaktafel', `<p class="muted" style="margin:0 0 8px">Zet hier je Chess.com-naam. Wie jouw schaaktafel aantikt, ziet je naam, ratings en wanneer je online was, en kan je met één tik uitdagen op Chess.com.</p>
      <input class="in" name="u" maxlength="60" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Chess.com-gebruikersnaam" value="${esc(u || '')}">`,
      [{ label: u ? 'Weghalen' : 'Annuleer', value: u ? 'weg' : null, kind: 'q' }, { label: 'Bewaar', value: 'ok', check: f => W.ccNaam(f.u) ? '' : 'Vul je gebruikersnaam van Chess.com in (3–25 tekens).' }]).done;
    if (r.value === 'weg') { try { await N.cc(ik.id, null); toast('Chess.com-naam weggehaald'); } catch (e) { toast('Niet gelukt: geen internet?'); } return; }
    if (r.value !== 'ok') return;
    const naam = W.ccNaam(r.form.u);
    const info = await ccInfo(naam);
    if (!info.prof && !(await U.confirm('Chess.com kent <b>' + esc(naam) + '</b> niet (of is niet bereikbaar). Toch bewaren?', 'Bewaren'))) return;
    try { await N.cc(ik.id, naam); toast('♟️ Bewaard: ' + naam); } catch (e) { if (e.regels) regelsMelding(); else toast('Niet bewaard: geen internet?'); }
  }

  async function mediaBlad(pid, soort) {
    const m = MEDIA[soort], zelf = pid === ik.id;
    let l = null;
    try { l = await N.lees('/kas/media/' + pid + '/' + soort); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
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
  async function bankBlad(pid) {
    const zelf = pid === ik.id;
    let l = null;
    try { l = await N.lees('/kas/media/' + pid + '/bank'); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
    const rijen = W.bankLees(l && l.l);
    const naam = zelf ? 'jouw kamer' : zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
    const html = `<style>.mrij{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#333)}.mrij div{flex:1;min-width:0}.mrij b{display:block}.mrij em{font-style:normal;font-weight:800;color:#ffd84a;white-space:nowrap}.mrij small{color:var(--muted,#aaa)}</style>
      ${rijen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">💪 Zwaarste gewicht</h3>${rijen.map(r => `<div class="mrij"><div><b>${esc(r[0])}</b></div><em>${String(r[1]).replace('.', ',')} kg</em>${r[2] ? `<small>× ${r[2]}</small>` : ''}</div>`).join('')}`
        : `<p class="muted" style="margin:0">${zelf ? 'Nog niets op de halterbank. Log trainingen in Fitness, dan zien bezoekers hier per oefening je zwaarste gewicht.' : 'Hier staat nog niets op de halterbank.'}</p>`}
      <p class="muted small" style="margin:6px 0 0">${zelf ? 'Uit Fitness: per oefening het zwaarste gewicht dat je echt tilde (alleen volledige herhalingen), met hoe vaak. Niet geschat. Wil je het niet laten zien? Berg de halterbank op.' : 'Echt getild, uit Fitness: het zwaarste gewicht per oefening en hoe vaak.'}</p>`;
    const kn = zelf ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar Fitness', value: 'ga' }] : [{ label: 'Sluiten', value: null, kind: 'q' }];
    U.sheet('🏋️ Halterbank · ' + naam, html, kn).done.then(r => { if (r.value === 'ga') { verlaat(); location.href = '../fitness/index.html'; } });
  }
  const draagt = () => String(instel.z || '');
  /** Wat je echt bij je hebt: een verdrietig dier (of een dier in het asiel) loopt niet mee. */
  const bijMe = () => draagt().split(',').filter(i => i && !(W.CAT[i] && W.CAT[i].soort === 'd' && (stand(ik.id, i).verdrietig))).join(',');
  /** Bezit van iemand anders (ook als die nog nooit iets kocht of ruilde). */
  const bezVan = pid => (S.bezit && S.bezit[pid]) || { punten: S.alles ? W.verdiend(pid, S.alles) : 0, spullen: {}, uitgegeven: 0, ruilen: 0 };

  // ------------------------------------------------------------------ zalen
  const ZAALEMOJI = { hal: '🏰', troon: '👑', tuin: '🌳', taverne: '🍺', kerker: '⛓️', arcade: '🕹️', speelzaal: '🎲', toren: '🗼', vleugel: '🚪' };
  /** Zaal met de aankleding van het thema van de week (Wist je dat?) en, op vrijdagavond, het feest. In de Gastenvleugel
      krijgt elke kamer een deur met een bordje (jij eerst, dan vrienden, wie thuis is, en de mooist ingerichte kamers). */
  const Z = (id, kamer) => W.zaal(id, kamer, { thema: W.themaVanDatum(new Date()).id, feest: W.feestNu(), kamers: id === 'vleugel' ? vleugelKamers() : null });
  function vleugelKamers() {
    const pids = new Set([ik.id, ...Object.keys((S.alles && S.alles.kamers) || {}), ...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p))]);
    const bez = (S.alles && S.alles.bez) || {};
    return [...pids].map(pid => ({ pid, n: Object.keys((((S.alles && S.alles.kamers) || {})[pid] || {}).m || {}).length, b: Object.keys(bez[pid] || {}).length,
      thuis: isOnline(S.online[pid]) && S.online[pid].r === 'k-' + pid, vr: !!(M && M.isVriend(pid)) }))
      .sort((a, b) => (b.pid === ik.id) - (a.pid === ik.id) || b.vr - a.vr || b.thuis - a.thuis || b.n - a.n || b.b - a.b)
      .map(k => {
        const kamer = ((S.alles && S.alles.kamers) || {})[k.pid] || {}, naam = naamVan(k.pid);
        const wie = naam !== 'Iemand' ? naam : kamer.n ? W.kamerNaam(kamer) : 'Kamer';
        return { p: k.pid, t: k.pid === ik.id ? '🏠 Jij' : (k.thuis ? '🟢 ' : k.vr ? '⭐ ' : '🚪 ') + wie.slice(0, 12) };
      });
  }
  let M = null;   // de uitbreiding uit meer.js (lift, speelzaal, emotes, vrienden, badges, judo, boeken, muziek)
  function naamVan(pid) {
    const o = S.online[pid]; if (o && o.n) return W.schoon(o.n, 20);
    for (const spel of Object.values((S.alles && S.alles.h) || {})) for (const dag of Object.values(spel || {})) if (dag && dag[pid] && dag[pid].naam) return W.schoon(dag[pid].naam, 20);
    return pid === ik.id ? ik.naam : 'Iemand';
  }
  function zaalTitel(id, kamer) {
    id = String(id || '');
    if (!id.startsWith('k-')) return W.ZALEN[id] ? (ZAALEMOJI[id] || '🏰') + ' ' + W.ZALEN[id].naam : '🏰 Ergens in het kasteel';
    const pid = id.slice(2);
    return '🏠 ' + (kamer && kamer.n ? W.kamerNaam(kamer) : (pid === ik.id ? 'Mijn kamer' : 'Kamer van ' + naamVan(pid)));
  }
  /** Plek bij binnenkomst: naast de deur waar je vandaan komt. */
  function plekBij(z, van) {
    let letter = null;
    const heeft = l => { for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.cel(x, y) === l) return true; return false; };
    if (z.id === 'vleugel' && van && van.startsWith('k-') && z.deurVan(van.slice(2))) { const [dx, dy] = z.deurVan(van.slice(2)); return dx === 0 ? [1, dy] : [dx, 1]; }
    if (z.id === 'hal') letter = van && van.startsWith('k-') || van === 'vleugel' ? 'G' : Object.keys(W.DEUR).find(k => W.DEUR[k] === van);
    else if (z.id.startsWith('k-')) letter = 'G';
    else {
      // terug langs de deur waar je vandaan komt (bv. van de Arcadehal terug in de Kerker), anders bij de hal-deur of de lift
      const terugDeur = van && van !== 'hal' && van !== 'lift' && Object.keys(W.DEUR).find(k => W.DEUR[k] === van);
      letter = terugDeur && heeft(terugDeur) ? terugDeur : (van === 'lift' || !heeft('H')) && heeft('L') ? 'L' : 'H';
    }
    // naast de deur, op een vrij plekje (niet bovenop iemand die net ook binnenkwam)
    if (letter) for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.cel(x, y) === letter) {
      const g = W.raster(z), bezet = new Set([...T.spelers().values()].filter(s => !s.ik).map(s => Math.round(s.fx) + ',' + Math.round(s.fy)));
      const opties = [];
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1], [2, 0], [0, 2], [2, 1], [1, 2], [2, -1]]) { const a = x + dx, b = y + dy; if (g[b] && g[b][a] === 0) opties.push([a, b]); }
      const vrij = opties.filter(([a, b]) => !bezet.has(a + ',' + b));
      if (vrij.length) return vrij[0];
      if (opties.length) return opties[Math.floor(Math.random() * opties.length)];
    }
    // in het midden: een vrij plekje rond het startpunt, zodat niet iedereen op elkaar staat
    const g = W.raster(z), vrij = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const a = z.start[0] + dx, b = z.start[1] + dy; if (g[b] && g[b][a] === 0) vrij.push([a, b]); }
    return vrij.length ? vrij[Math.floor(Math.random() * vrij.length)] : z.start;
  }
  async function gaNaar(id, van) {
    id = W.zaalId(id) || 'hal';
    if (S.inricht) stopInrichten(true);
    if (S.chatStop) { S.chatStop(); S.chatStop = null; }
    if (S.kamerStop) { S.kamerStop(); S.kamerStop = null; }
    S.zaalId = id; S.kamer = null;
    if (id.startsWith('k-')) {
      try { S.kamer = await N.lees('/kas/kamer/' + id.slice(2)) || {}; } catch (e) { S.kamer = (S.alles && S.alles.kamers[id.slice(2)]) || {}; if (e.regels) regelsMelding(); }
      if (S.zaalId !== id) return;
    }
    S.zaal = Z(id, S.kamer);
    if (id === 'vleugel') S.vleugelSleutel = JSON.stringify(vleugelKamers());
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
  N.volg('/kas/on', boom => { S.online = boom || {}; toonOnline(); if (M) M.onlineVeranderd(); });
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
  function chatBinnen(boom) {
    const berichten = Object.entries(boom || {}).filter(([id, b]) => b && typeof b.m === 'string' && /^[a-z0-9]{16}$/.test(b.p || '')).sort((a, b) => a[0] < b[0] ? -1 : 1);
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
    if (!tekst) return;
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
    if (r.soort === 'meubel') {
      const m = r.m, c = W.CAT[m.i], x = m.extra || {};
      if (M && M.meubel(m)) return;
      if (x.spel) { loopNaast(m, () => tafelBlad(x.tafel, x.spel)); return; }
      if (x.actie === 'schat') { loopNaast(m, schatkist); return; }
      if (x.actie === 'rad') { loopNaast(m, radDraai); return; }
      if (x.actie === 'kamers') { loopNaast(m, kamersBlad); return; }
      if (m.i === 'schaaktafel' && S.zaalId && S.zaalId.startsWith('k-')) { const pid = S.zaalId.slice(2); loopNaast(m, () => schaakBlad(pid)); return; }
      if (m.i === 'halterbank' && S.zaalId && S.zaalId.startsWith('k-')) { const pid = S.zaalId.slice(2); loopNaast(m, () => bankBlad(pid)); return; }
      if ((m.i === 'tv' || m.i === 'boekenkast') && S.zaalId && S.zaalId.startsWith('k-')) { const pid = S.zaalId.slice(2); loopNaast(m, () => mediaBlad(pid, m.i === 'tv' ? 'tv' : 'kast')); return; }
      if (c.zit) { const [a, b] = W.tegelsVan(m)[0]; loopNaar(a, b); return; }
      loopNaast(m, () => { if (c.zeld) toast('✨ ' + c.naam + ' (zeldzaam)'); });
      return;
    }
    if (r.soort === 'tegel') {
      const c = S.zaal.cel(r.x, r.y);
      if (c !== '.' && W.DEUR[c]) loopNaar(r.x, r.y, () => deur(c, r.x, r.y));
      else if (r.plat && M && (r.plat.i === 'judomat' || (W.CAT[r.plat.i] && W.CAT[r.plat.i].app))) loopNaar(r.x, r.y, () => M.plat(r.plat));
      else loopNaar(r.x, r.y);
    }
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
    if (naar === 'kamer') { const p = S.zaal.deurNaar(x, y); if (p) gaNaar('k-' + p, 'vleugel'); return; }
    if (naar === 'hal') gaNaar('hal', S.zaalId);
    else gaNaar(naar, String(S.zaalId).startsWith('k-') || S.zaalId === 'arcade' || naar === 'arcade' ? S.zaalId : 'hal');
  }

  // ------------------------------------------------------------------ onderbladen
  const avSvg = (av, maat) => AV.svg(typeof av === 'string' ? AV.uitCode(av) : av, maat);
  const plaatje = (i, px) => {
    const c = W.CAT[i];
    if (c.soort === 'm') { const u = window.W2KasteelTeken.voorbeeld(i, px || 76); return u ? `<img src="${u}" alt="">` : '🪑'; }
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
      ? [{ label: '🎒 Mijn spullen', value: 'spullen', kind: 'q' }, { label: '✏️ Avatar', value: 'avatar' }]
      : [{ label: '🏠 Kamer', value: 'kamer', kind: 'q' }, { label: '🔄 Ruilen', value: 'ruil' }];
    if (!zelf && isOnline(o) && o.r !== S.zaalId) knoppen.unshift({ label: '🚶 Ga erheen', value: 'erheen', kind: 'q' });
    const bez = S.bezit && S.bezit[pid];
    const spul = String(o.z || (zelf ? draagt() : '')).split(',').filter(i => W.CAT[i]).map(i => W.CAT[i].e || '').join(' ');
    const ti = zelf ? (M ? M.ikExtra().ti : '') : (W.titelOk(o.ti) ? o.ti : '');
    const vriend = M && M.isVriend(pid), hier = !zelf && isOnline(o) && o.r === S.zaalId;
    const extra = M ? `<div class="tabs" style="margin-top:2px">${zelf ? '<button type="button" data-x="badges">🏅 Badges en titel</button><button type="button" data-x="emote">😀 Doe iets</button><button type="button" data-x="feedback">💬 Feedback</button>'
      : `<button type="button" data-x="vriend" aria-pressed="${vriend}">${vriend ? '⭐ Vriend' : '☆ Maak vriend'}</button>${hier ? '<button type="button" data-x="fluister">🤫 Fluister</button>' : ''}<button type="button" data-x="badges">🏅 Badges</button>`}</div>` : '';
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
  function kamersBlad() {
    const pids = new Set([ik.id, ...Object.keys((S.alles && S.alles.kamers) || {}), ...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p))]);
    const bez = (S.alles && S.alles.bez) || {};
    const lijst = [...pids].map(pid => {
      const k = (S.alles && S.alles.kamers[pid]) || {}, n = Object.keys(k.m || {}).length;
      return { pid, naam: naamVan(pid), kamer: k.n ? W.kamerNaam(k) : '', n, bezoek: Object.keys(bez[pid] || {}).length, on: isOnline(S.online[pid]) && S.online[pid].r === 'k-' + pid };
    }).sort((a, b) => (b.pid === ik.id) - (a.pid === ik.id) || b.on - a.on || b.n - a.n);
    const html = `<div class="lijst">${lijst.map(k => `<div class="rij2 ${k.pid === ik.id ? 'ik' : ''}"><div class="pk" style="font-size:24px;width:34px">${k.on ? '🟢' : '🚪'}</div><div class="t"><b>${esc(k.kamer || (k.pid === ik.id ? 'Mijn kamer' : 'Kamer van ' + k.naam))}</b><small>${esc(k.naam)} · ${k.n} meubels · ${k.bezoek} bezoekers</small></div><button class="btn q" data-k="${k.pid}" type="button">Bezoek</button></div>`).join('')}</div>`;
    const b = U.sheet('🚪 Gastenvleugel', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const k = e.target.closest('button[data-k]'); if (k) { b.close(); gaNaar('k-' + k.dataset.k, S.zaalId); } });
  }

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
  function winkelBlad(tab) {
    const wk = W.week(), zeld = W.zeldzaam(wk);
    const tabs = [['zeld', '⭐ Deze week'], ['m', '🪑 Meubels'], ['app', '📱 Apps'], ['a', '🦸 Avatar'], ['d', '🐾 Huisdieren']];
    const feest = Object.keys(W.CAT).filter(i => W.CAT[i].feest);
    // 📱 Apps: bij elk onderdeel van W2 Apps iets voor in je kamer (fitness, boekenkast, biertap …), gesorteerd op onderdeel
    const appNaam = i => (W.APPS[W.CAT[i].app] || [''])[0];
    const items = tab === 'zeld' ? zeld.concat(W.feestNu() ? feest : [])
      : tab === 'app' ? Object.keys(W.CAT).filter(i => W.CAT[i].app && W.TE_KOOP(i)).sort((a, b) => (W.CAT[a].app === 'fitness' ? -1 : 0) - (W.CAT[b].app === 'fitness' ? -1 : 0) || appNaam(a).localeCompare(appNaam(b), 'nl') || W.CAT[a].p - W.CAT[b].p)
      : Object.keys(W.CAT).filter(i => W.CAT[i].soort === tab && W.TE_KOOP(i) && (tab !== 'm' || !W.CAT[i].app || W.CAT[i].ook));
    const kaart = i => {
      const c = W.CAT[i], fout = W.magKopen(i, S.mijn, S.alles && S.alles.zeld, wk), heb = S.mijn.spullen[i] || 0;
      return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(c.naam)}</b>
        ${c.zeld ? `<small>Nog ${W.zeldOver(S.alles && S.alles.zeld, wk, i)} van ${W.ZELD_VOORRAAD} · ${esc(W.SOORT[c.soort])}</small>` : c.feest ? '<small>🪩 Alleen op de feestavond</small>' : ''}
        ${c.app && W.APPS[c.app] ? `<small>${W.APPS[c.app][1]} ${esc(W.APPS[c.app][0])}</small>` : ''}
        ${c.huis ? `<small>🏠 Heeft een ${esc(W.CAT[c.huis].naam.toLowerCase())} nodig</small>` : c.voor ? `<small>Alleen voor ${esc(c.voor.map(d => W.CAT[d].naam.toLowerCase()).join(', '))}</small>` : ''}
        <span class="prijs">🪙 ${c.p}</span>${heb ? `<small>Je hebt er ${heb}</small>` : ''}
        <button class="btn ${fout ? 'q' : ''}" type="button" data-koop="${i}">${!fout ? 'Koop' : /tekort/.test(fout) ? 'Te duur' : /Uitverkocht/.test(fout) ? 'Op' : /al een/.test(fout) ? 'Heb je al' : 'Koop'}</button></div>`;
    };
    const html = `<div class="tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      ${tab === 'zeld' ? `<p class="muted small" style="margin:0">Zeldzame spullen liggen maar één week in de winkel, van elk maar ${W.ZELD_VOORRAAD} stuks voor iedereen samen. Daarna kun je ze alleen nog krijgen door te ruilen. Maandag komt er iets nieuws.</p>
        <p class="muted small" style="margin:0">${W.feestNu() ? '🪩 Het is feestavond: de discobal en het feesthoedje liggen alleen vanavond in de winkel!' : '🪩 Op de feestavond (vrijdag vanaf 20:00) liggen hier ook de discobal en het feesthoedje.'}</p>` : ''}
      ${tab === 'app' ? '<p class="muted small" style="margin:0">Bij elk onderdeel van W2 Apps iets voor in je kamer, met bovenaan een complete fitnessruimte. Tik er in je kamer op en je gaat meteen naar dat onderdeel.</p>' : ''}
      <div class="waren">${items.map(kaart).join('')}</div>`;
    const b = U.sheet('🛒 Winkel · 🪙 ' + S.mijn.punten, html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', async e => {
      const t = e.target.closest('button[data-tab]');
      if (t) { instel.winkelTab = t.dataset.tab; bewaarInstel(); b.close(); setTimeout(() => winkelBlad(t.dataset.tab), 230); return; }
      const k = e.target.closest('button[data-koop]');
      if (!k) return;
      const i = k.dataset.koop, c = W.CAT[i];
      const fout = W.magKopen(i, S.mijn, S.alles && S.alles.zeld, wk);
      if (fout) { toast(fout); return; }
      if (!(await U.confirm(`<b>${esc(c.naam)}</b> kopen voor 🪙 ${c.p}?`, 'Koop'))) return;
      k.disabled = true;
      try {
        if (c.zeld) await N.zeldTel(wk, i, ik.id);
        await N.koop(ik.id, i, c.zeld ? wk : null);
        if (c.soort === 'd' && !((S.dieren[ik.id] || {})[i])) await N.dierNieuw(ik.id, i, '').catch(() => {});
        await laadAlles();
        toast('🎉 ' + c.naam + ' is van jou!' + (c.soort === 'm' ? ' Zet hem neer via Mijn kamer › Inrichten.' : c.huis && !W.heeftHuis(kamerVan(ik.id), i) ? ' Vergeet niet: hij heeft een ' + W.CAT[c.huis].naam.toLowerCase() + ' in je kamer nodig.' : ' Doe hem aan bij Spullen.'));
        b.close();
        if (c.soort !== 'm') setTimeout(spullenBlad, 300);
      } catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast(c.zeld ? 'Net te laat, of geen internet.' : 'Niet gelukt: geen internet?'); }
    });
  }

  // ---------------- spullen
  $('k-spullen').onclick = () => spullenBlad();
  function spullenBlad() {
    const heb = S.mijn.spullen, z = new Set(draagt().split(',').filter(Boolean));
    const soort = s => Object.keys(heb).filter(i => W.CAT[i].soort === s);
    const kaart = i => {
      const c = W.CAT[i], n = heb[i], aan = z.has(i);
      const st = c.soort === 'd' ? stand(ik.id, i) : null;
      if (st && st.verdrietig) return `<div class="waar"><div class="pl">${plaatje(i)}</div><b>${esc(st.naam)}</b><small>${st.weg ? '🏚️ In het asiel' : '😢 Te verdrietig om mee te lopen'}</small><button class="btn" type="button" data-zorg="${i}">${st.weg ? 'Ophalen' : 'Verzorgen'}</button></div>`;
      const knop = c.soort === 'm' ? `<small>${W.neergezet(S.alles && S.alles.kamers[ik.id], i)} van ${n} in je kamer</small>`
        : `<button class="btn ${aan ? '' : 'q'}" type="button" data-draag="${i}">${aan ? (c.soort === 'd' ? '✓ Loopt mee' : '✓ Aan') : (c.soort === 'd' ? 'Meenemen' : 'Aandoen')}</button>`;
      return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(st ? st.naam : c.naam)}${n > 1 ? ' ×' + n : ''}</b>${st ? `<small>${st.stemming} niveau ${st.niveau}</small>` : ''}${knop}</div>`;
    };
    const blok = (s, t) => soort(s).length ? `<h3 style="margin:4px 0 0;font:800 16px var(--f-display)">${t}</h3><div class="waren">${soort(s).map(kaart).join('')}</div>` : '';
    const leeg = !Object.keys(heb).length;
    const html = leeg ? `<p class="muted" style="margin:0">Je hebt nog niks. In de winkel koop je meubels, avatar-spullen en huisdieren met je punten (🪙 ${S.mijn.punten}).</p>`
      : `<p class="muted small" style="margin:0">Je kunt 2 avatar-spullen tegelijk dragen en 1 huisdier meenemen.</p>${blok('a', '🦸 Avatar-spullen')}${blok('d', '🐾 Huisdieren')}${blok('m', '🪑 Meubels')}`;
    const b = U.sheet('🎒 Mijn spullen', html, leeg ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar de winkel', value: 'winkel' }] : [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.done.then(r => { if (r.value === 'winkel') winkelBlad('m'); });
    b.el.addEventListener('click', e => {
      const zk = e.target.closest('button[data-zorg]'); if (zk) { b.close(); setTimeout(() => dierBlad(ik.id, zk.dataset.zorg), 230); return; }
      const k = e.target.closest('button[data-draag]'); if (!k) return;
      const i = k.dataset.draag, c = W.CAT[i];
      if (z.has(i)) z.delete(i);
      else {
        const zelfde = [...z].filter(x => W.CAT[x].soort === c.soort);
        if (c.soort === 'd') zelfde.forEach(x => z.delete(x));
        else if (zelfde.length >= 2) z.delete(zelfde[0]);
        z.add(i);
      }
      instel.z = [...z].join(','); bewaarInstel();
      ikBijwerken();
      zegWaar();
      b.close(); setTimeout(spullenBlad, 230);
    });
  }

  // ---------------- mijn kamer en inrichten
  $('k-kamer').onclick = () => {
    if (S.zaalId === 'k-' + ik.id) { if (S.inricht) stopInrichten(); else startInrichten(); }
    else gaNaar('k-' + ik.id, S.zaalId);
  };
  function kamerKopie() { const k = S.kamer || {}, uit = { n: typeof k.n === 'string' ? k.n : '', v: +k.v | 0, mu: +k.mu | 0, m: Object.assign({}, k.m || {}) }; if (Number.isInteger(k.j)) uit.j = k.j; return uit; }
  function startInrichten() {
    S.inricht = { kamer: kamerKopie(), spook: null };
    T.camera.volg(false);
    tekenInricht();
  }
  function stopInrichten(stil) {
    S.inricht = null; T.spook(null); T.camera.volg(true);
    if (S.zaal && S.zaalId) { S.zaal = Z(S.zaalId, S.kamer); T.vernieuw(S.zaal); }
    $('inricht').hidden = true; $('chatform').hidden = false;
    $('k-kamer').innerHTML = S.zaalId === 'k-' + ik.id ? '🛠️<small>Inrichten</small>' : '🏠<small>Kamer</small>';
    if (!stil) toast('Je kamer is bewaard');
  }
  const vrij = i => (S.mijn.spullen[i] || 0) - W.neergezet(S.inricht.kamer, i);
  function tekenInricht() {
    const R = S.inricht, el = $('inricht');
    $('chatform').hidden = true; el.hidden = false;
    $('k-kamer').innerHTML = '✅<small>Klaar</small>';
    if (R.spook) {
      const c = W.CAT[R.spook.i];
      spookPlekken();
      el.innerHTML = `<h4><span>${esc(c.naam)} neerzetten</span><small class="muted">${R.spook.goed ? '✅ past hier' : '❌ past hier niet'}</small></h4>
        <p class="muted small" style="margin:0">Kies zelf de plek: tik op een groene stip, sleep het meubel met je vinger, of schuif het met de pijltjes.</p>
        <div class="acties pijlen"><button class="btn q" type="button" data-a="pijl" data-d="-1,0" aria-label="Naar linksboven">↖</button><button class="btn q" type="button" data-a="pijl" data-d="0,-1" aria-label="Naar rechtsboven">↗</button><button class="btn q" type="button" data-a="pijl" data-d="0,1" aria-label="Naar linksonder">↙</button><button class="btn q" type="button" data-a="pijl" data-d="1,0" aria-label="Naar rechtsonder">↘</button></div>
        <div class="acties"><button class="btn q" type="button" data-a="weg">${R.spook.slot ? 'Opbergen' : 'Annuleer'}</button><button class="btn q" type="button" data-a="draai">↻ Draai</button><button class="btn" type="button" data-a="zet" ${R.spook.goed ? '' : 'disabled'}>Zet neer</button></div>`;
    } else {
      const meubels = Object.keys(S.mijn.spullen).filter(i => W.CAT[i].soort === 'm');
      el.innerHTML = `<h4><span>🛠️ Inrichten</span><button class="btn q" type="button" data-a="instel" style="min-height:34px;padding:4px 10px;font-size:13px">Naam, vloer en muur</button></h4>
        ${meubels.length ? `<div class="rij">${meubels.map(i => `<button class="ding" type="button" data-i="${i}" ${vrij(i) > 0 ? '' : 'disabled'}><img src="${window.W2KasteelTeken.voorbeeld(i, 56)}" alt="">${esc(W.CAT[i].naam)}<span class="muted">${vrij(i)} over</span></button>`).join('')}</div>`
          : `<p class="muted small" style="margin:0">Nog geen meubels. Koop ze in de winkel 🛒</p>`}
        <p class="muted small" style="margin:0">Tik op een meubel in je kamer om het te verplaatsen, draaien of op te bergen.</p>`;
    }
  }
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
    if (a.dataset.a === 'draai') { R.spook.r = R.spook.r ? 0 : 1; R.spook.goed = W.pastHier(S.zaal, R.spook, R.spook.slot); T.spook(R.spook); tekenInricht(); return; }
    if (a.dataset.a === 'pijl') { const [dx, dy] = a.dataset.d.split(',').map(Number); zetSpookOp(R.spook.x + dx, R.spook.y + dy); return; }
    if (a.dataset.a === 'weg') {
      if (R.spook.slot) { delete R.kamer.m[R.spook.slot]; await bewaarKamer(); }
      R.spook = null; T.spook(null); tekenInricht(); return;
    }
    if (a.dataset.a === 'zet') {
      if (!R.spook.goed) return;
      if (!R.spook.slot && Object.keys(R.kamer.m).length >= 60) { toast('Maximaal 60 dingen in een kamer'); return; }
      const slot = R.spook.slot || W.nieuwId(6);
      R.kamer.m[slot] = W.meubelCode(R.spook);
      R.spook = null; T.spook(null);
      await bewaarKamer(); tekenInricht();
    }
  });
  function zetSpook(r) {
    const R = S.inricht; if (!R || !R.spook || !r) return;
    const x = r.soort === 'tegel' ? r.x : r.soort === 'meubel' ? r.m.x : null;
    const y = r.soort === 'tegel' ? r.y : r.soort === 'meubel' ? r.m.y : null;
    if (x == null) return;
    zetSpookOp(x, y);
  }
  /** Meubel dat je neerzet naar tegel (x, y) verplaatsen (binnen de kamer); stil = tijdens slepen het paneel niet opnieuw tekenen. */
  function zetSpookOp(x, y, stil) {
    const R = S.inricht; if (!R || !R.spook) return;
    const [w, d] = W.maat(R.spook);
    x = Math.max(0, Math.min(S.zaal.w - w, x)); y = Math.max(0, Math.min(S.zaal.h - d, y));
    if (R.spook.x === x && R.spook.y === y && stil) return;
    R.spook.x = x; R.spook.y = y; R.spook.goed = W.pastHier(S.zaal, R.spook, R.spook.slot);
    T.spook(R.spook);
    if (!stil || R.spook.goed !== R.laatsteGoed) { R.laatsteGoed = R.spook.goed; tekenInricht(); }
  }
  /** Alle plekken waar het meubel (zo gedraaid) past: daar komt een groene stip. */
  function spookPlekken() {
    const R = S.inricht; if (!R || !R.spook) return;
    const l = [];
    for (let y = 0; y < S.zaal.h; y++) for (let x = 0; x < S.zaal.w; x++) if (W.pastHier(S.zaal, Object.assign({}, R.spook, { x, y }), R.spook.slot)) l.push([x, y]);
    R.spook.plekken = l;
  }
  function tikInrichten(r) {
    const R = S.inricht;
    if (R.spook) { zetSpook(r); return; }
    const m = r.soort === 'meubel' ? r.m : r.soort === 'tegel' && r.plat ? r.plat : null;
    if (!m) return;
    // oppakken: het meubel verdwijnt even uit de kamer en wordt het spook
    R.spook = { i: m.i, x: m.x, y: m.y, r: m.r, slot: m.slot, goed: true };
    const k = Object.assign({}, R.kamer.m); delete k[m.slot];
    S.zaal = Z(S.zaalId, Object.assign({}, R.kamer, { m: k })); T.vernieuw(S.zaal);
    T.spook(R.spook); tekenInricht();
  }
  async function bewaarKamer() {
    const R = S.inricht;
    S.kamer = R.kamer;
    S.zaal = Z(S.zaalId, R.kamer); T.vernieuw(S.zaal);
    if (S.alles) S.alles.kamers[ik.id] = R.kamer;
    try { await N.kamer(ik.id, R.kamer); if (S.alles) { S.alles.kamers[ik.id] = R.kamer; mediaBijwerken(); } } catch (e) { if (e.regels) regelsMelding(); else toast('Niet bewaard: geen internet?'); }
  }
  function kamerInstel() {
    const R = S.inricht, k = R.kamer;
    const html = `<label class="f" style="display:flex;flex-direction:column;gap:6px;font-weight:700;color:var(--muted);font-size:14px">Naam van je kamer<input class="in" name="n" maxlength="30" value="${esc(k.n)}" placeholder="Kamer van ${esc(ik.naam)}"></label>
      <div><div class="muted small" style="font-weight:700;margin-bottom:6px">Vloer</div><div class="tabs" id="vl">${W.KAMER_VLOER.map((v, i) => `<button type="button" data-v="${i}" aria-pressed="${k.v === i}">${{ hout: '🪵 Hout', steen: '🪨 Steen', marmer: '🤍 Marmer', gras: '🌱 Gras', tegel: '♟️ Schaakbord', tapijt: '🟥 Tapijt', kerker: '🌑 Kerker', ijs: '🧊 IJs' }[v]}</button>`).join('')}</div></div>
      <div><div class="muted small" style="font-weight:700;margin-bottom:6px">Muur</div><div class="kleuren" id="mu">${W.KAMER_MUUR.map((c, i) => `<button type="button" data-m="${i}" aria-pressed="${k.mu === i}" style="background:${c}" aria-label="Kleur ${i + 1}"></button>`).join('')}</div></div>`;
    const b = U.sheet('Mijn kamer', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bewaar', value: 'ok' }]);
    let v = k.v, mu = k.mu;
    b.el.addEventListener('click', e => {
      const a = e.target.closest('[data-v]'); if (a) { v = +a.dataset.v; b.el.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === a)); }
      const m = e.target.closest('[data-m]'); if (m) { mu = +m.dataset.m; b.el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === m)); }
    });
    b.done.then(async r => {
      if (r.value !== 'ok') return;
      k.n = W.schoon(r.form.n, 30); k.v = v; k.mu = mu;
      await bewaarKamer();
      $('zaaltekst').textContent = zaalTitel(S.zaalId, S.kamer);
    });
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
  const balk = (k, v, auto, i) => `<div class="tel" style="gap:8px"><span style="width:22px;text-align:center" title="${esc(W.zorgVan(i)[k].naam)}">${W.zorgVan(i)[k].emoji}</span><span style="flex:1;height:12px;border-radius:6px;background:var(--bg);border:1px solid var(--line);overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:${v > 60 ? 'var(--ok)' : v > 25 ? '#ffc83d' : 'var(--danger)'}"></i></span><b style="width:44px;text-align:right">${v}%</b>${auto ? '<span title="automaat">🤖</span>' : ''}</div>`;
  /** Tekening van een huisdier op een niveau (uit teken.js), of '' als dat niet lukt. */
  const dierImg = (i, niv, px, silhouet) => { const u = window.W2KasteelTeken.dierPlaatje && window.W2KasteelTeken.dierPlaatje(i, niv, px, silhouet); return u ? `<img src="${u}" alt="" width="${px}" height="${px}" style="flex:none">` : ''; };
  /** Het groeipad van een dier: 10 plaatjes (nog niet bereikt = alleen de vorm) en wat hij op het aangetikte niveau krijgt. */
  function groeipad(i, st, toon) {
    const n = toon || Math.min(10, st.niveau + 1), dagen = Math.max(0, (n - st.niveau - 1) * 5 + st.naarVolgend);
    const wat = n <= st.niveau ? '✅ Al bereikt' : `Nog ${dagen} dag${dagen === 1 ? '' : 'en'} verzorgen`;
    return `<div class="groeipad">${Array.from({ length: 10 }, (_, k) => k + 1).map(v => `<button type="button" data-niv="${v}" class="${v <= st.niveau ? 'ok' : ''}${v === n ? ' sel' : ''}" aria-label="Niveau ${v}: ${esc(W.evolutie(i, v))}">${dierImg(i, v, 46, v > st.niveau) || W.CAT[i].e}<small>${v}</small></button>`).join('')}</div>
      <p class="muted small" style="margin:0">🌱 <b>Niveau ${n}:</b> ${esc(W.evolutie(i, n))}${n === st.niveau ? ' (nu)' : ''} · ${st.niveau >= 10 && n === 10 ? 'Helemaal geëvolueerd!' : wat}</p>`;
  }
  function dierBlad(eig, i) {
    const c = W.CAT[i]; if (!c) return;
    const b = U.sheet(null, '<div id="dierblad"></div>', [{ label: 'Sluiten', value: null, kind: 'q' }]);
    let bezig = false, toon = 0;   // toon: welk niveau van het groeipad is aangetikt (0 = het volgende)
    function teken() {
      const el = b.el.querySelector('#dierblad'); if (!el) return;
      const st = stand(eig, i), mijn = eig === ik.id, d = vandaag();
      const oppas = W.oppasVoor(ik.id, eig, i, S.oppas, d);
      const hier = S.zaalId === 'k-' + eig || (mijn && dierBij(bijMe()) === i);
      const mag = (mijn || oppas) && hier && !st.weg;
      const baas = mijn ? '' : naamVan(eig);
      let uitleg = '';
      const Z = W.zorgVan(i), huisNaam = c.huis ? W.CAT[c.huis].naam.toLowerCase() : '';
      const zonderHuis = Object.keys(Z).filter(k => !W.kanZorg(st, i, k));
      if (st.weg) uitleg = mijn ? `${esc(st.naam)} is na twee dagen zonder verzorging naar het dierenasiel gelopen. Ophalen kost 🪙 ${W.ASIEL}.` : `${esc(st.naam)} zit in het asiel.`;
      else if (!mijn && !oppas) uitleg = 'Dit is het huisdier van ' + esc(baas) + '. Verzorgen mag als ' + esc(baas) + ' je vraagt om op te passen.';
      else if (!hier) uitleg = mijn ? 'Verzorgen doe je in je kamer (of als hij met je meeloopt).' : 'Ga naar de kamer van ' + esc(baas) + ' om te verzorgen.';
      else if (st.verdrietig) uitleg = '😢 Hij is verdrietig en loopt niet meer mee. Geef hem snel aandacht!';
      if (!st.weg && (mijn || oppas) && zonderHuis.length) uitleg += (uitleg ? '<br>' : '') + `🏠 Voor ${zonderHuis.map(k => Z[k].emoji + ' ' + esc(Z[k].doe.toLowerCase())).join(' en ')} moet er een <b>${esc(huisNaam)}</b> in ${mijn ? 'je kamer' : 'de kamer van ' + esc(baas)} staan${mijn ? ' (winkel › Meubels)' : ''}. Meelopen doet hij gewoon.`;
      const autoTip = (() => { const per = Object.keys(Z).map(k => { const ids = Object.keys(W.CAT).filter(m => W.CAT[m].soort === 'm' && W.automaatWerkt(m, k, i)); return ids.length ? Z[k].emoji + ' ' + ids.map(m => W.CAT[m].naam).join(' of ') : ''; }).filter(Boolean); return per.join(', '); })();
      el.innerHTML = `<div class="groot">${dierImg(i, st.niveau, 84) || `<div style="font-size:64px;line-height:1">${c.e}</div>`}<div><b>${esc(st.naam)} ${st.stemming}</b><small>${esc(c.naam)} · niveau ${st.niveau}${st.niveau < 10 ? ` · nog ${st.naarVolgend} dag${st.naarVolgend === 1 ? '' : 'en'} verzorgen tot niveau ${st.niveau + 1}` : ' (hoogste!)'}</small><small>✨ ${st.niveau < 10 ? 'Volgende evolutie: ' + esc(W.evolutie(i, st.niveau + 1).toLowerCase()) : 'Helemaal geëvolueerd: ' + esc(W.evolutie(i, 10).toLowerCase())}</small>${mijn ? '' : `<small>Van ${esc(baas)}${oppas ? ' · jij past op' + (oppas.p ? ` (🪙 ${oppas.p} per dag)` : '') : ''}</small>`}</div></div>
        ${groeipad(i, st, toon)}
        ${st.weg ? '' : `<div style="display:flex;flex-direction:column;gap:6px">${Object.keys(Z).map(k => balk(k, st[k], st.auto[k], i)).join('')}</div>`}
        ${uitleg ? `<p class="muted small" style="margin:0">${uitleg}</p>` : ''}
        ${st.weg && mijn ? `<button class="btn wide" type="button" data-a="asiel">🏚️ Ophalen uit het asiel (🪙 ${W.ASIEL})</button>` : ''}
        ${!st.weg && (mijn || oppas) ? `<div class="spelers" style="gap:6px">${Object.entries(Z).map(([k, z]) => { const kan = mag && st[k] < W.VOL && W.kanZorg(st, i, k); return `<button class="btn ${kan ? '' : 'q'}" style="flex:1;min-height:52px;padding:4px;flex-direction:column;font-size:13px" type="button" data-zorg="${k}" ${kan ? '' : 'disabled'}><span style="font-size:22px">${z.emoji}</span>${!W.kanZorg(st, i, k) ? 'Eerst een ' + esc(huisNaam) : st[k] >= W.VOL ? 'Zit vol' : esc(z.doe)}</button>`; }).join('')}</div>` : ''}
        ${!hier && (mijn || oppas) && !st.weg ? `<button class="btn q wide" type="button" data-a="kamer">🏠 Naar ${mijn ? 'mijn kamer' : 'de kamer van ' + esc(baas)}</button>` : ''}
        ${mijn ? `<div class="spelers" style="gap:6px"><button class="btn q" style="flex:1" type="button" data-a="naam">✏️ Naam</button><button class="btn q" style="flex:1" type="button" data-a="oppas">🧳 Oppas regelen</button></div>
          <p class="muted small" style="margin:0">Dagelijks verzorgen: 🪙 +${W.ZORG_BONUS} per dag. Op vakantie? Vraag iemand om op te passen, of zet een 🤖 automaat in je kamer (winkel › Meubels): dan zakt die behoefte nooit onder de ${W.AUTO_MIN}%.${autoTip ? ` Voor ${esc(c.naam.toLowerCase())}: ${esc(autoTip)}.` : ''}</p>` : ''}
        ${c.info ? `<p class="muted small" style="margin:0">${esc(c.info)}</p>` : ''}`;
      // het aangetikte (of volgende) niveau in beeld schuiven
      const gp = el.querySelector('.groeipad'), sel = gp && gp.querySelector('.sel');
      if (gp && sel) gp.scrollLeft = sel.offsetLeft - gp.offsetLeft - (gp.clientWidth - sel.offsetWidth) / 2;
    }
    b.el.addEventListener('click', async e => {
      const nv = e.target.closest('button[data-niv]');
      if (nv) { toon = +nv.dataset.niv; teken(); return; }
      const a = e.target.closest('button[data-a]'), z = e.target.closest('button[data-zorg]');
      if (a && a.dataset.a === 'kamer') { b.close(); gaNaar('k-' + eig, S.zaalId); return; }
      if (a && a.dataset.a === 'oppas') { b.close(); setTimeout(() => oppasRegelen(i), 230); return; }
      if (a && a.dataset.a === 'naam') {
        const huidig = stand(eig, i).naam === c.naam ? '' : stand(eig, i).naam;
        const r = await U.sheet('Hoe heet je ' + c.naam.toLowerCase() + '?', `<input class="in" name="n" maxlength="16" value="${esc(huidig)}" placeholder="${esc(c.naam)}">`, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bewaar', value: 'ok' }]).done;
        if (r.value !== 'ok') return;
        const n = W.schoon(r.form.n, 16);
        ((S.dieren[eig] = S.dieren[eig] || {})[i] = S.dieren[eig][i] || {}).n = n;
        N.dierZet(eig, i, 'n', n).catch(x => { if (x.regels) regelsMelding(); });
        teken(); herinner(); return;
      }
      if (a && a.dataset.a === 'asiel') {
        if (S.mijn.punten < W.ASIEL) { toast('Je hebt ' + W.ASIEL + ' punten nodig'); return; }
        if (!(await U.confirm(`${esc(stand(eig, i).naam)} ophalen uit het asiel voor 🪙 ${W.ASIEL}?`, 'Ophalen'))) return;
        try {
          await N.asiel(ik.id, i);
          await Promise.all(['e', 's', 'w'].map(k => N.dierZorg(ik.id, i, k)));
          const r = (S.dieren[ik.id] = S.dieren[ik.id] || {})[i] = Object.assign({}, S.dieren[ik.id][i] || {}, { e: N.nu(), s: N.nu(), w: N.nu() });
          void r; await laadAlles(); toast('🐾 Welkom thuis!'); teken();
        } catch (x) { if (x.regels) regelsMelding(); else toast('Niet gelukt: geen internet?'); }
        return;
      }
      if (!z || z.disabled || bezig) return;
      bezig = true;
      const k = z.dataset.zorg, d = vandaag();
      try {
        await N.dierZorg(eig, i, k);
        const rec = ((S.dieren[eig] = S.dieren[eig] || {})[i] = Object.assign({}, S.dieren[eig][i] || {}));
        rec[k] = N.nu();
        T.effect(eig, i, W.CAT[i].z ? W.zorgVan(i)[k].emoji : ZORGFX[k]);
        // eerste zorg van vandaag voor dit dier: een dag erbij (niveau)
        if (rec.l !== d) {
          const voor = stand(eig, i).niveau;
          rec.l = d; rec.x = (+rec.x | 0) + 1;
          N.dierZet(eig, i, 'l', d).catch(() => {}); N.dierZet(eig, i, 'x', rec.x).catch(() => {});
          if (stand(eig, i).niveau > voor) setTimeout(() => toast('⭐ ' + stand(eig, i).naam + ' is nu niveau ' + stand(eig, i).niveau + '!'), 600);
        }
        // één keer per dag: bonus voor de eigenaar of loon voor de oppas
        if (!((((S.alles && S.alles.zorg[eig]) || {})[d]) || {})[ik.id]) N.zorgLog(eig, d, ik.id, i).then(() => {
          const o = W.oppasVoor(ik.id, eig, i, S.oppas, d);
          toast(eig === ik.id ? `🪙 +${W.ZORG_BONUS} voor het verzorgen vandaag` : o && o.p ? `🪙 +${o.p} oppasloon van ${W.schoon(o.vn, 20)}` : 'Bedankt voor het oppassen!');
          laadAlles();
        }).catch(() => {});
        kamerDierenZetten();
        if (eig === ik.id) { T.speler(ik.id, { naam: ik.naam, av: ik.av, z: bijMe(), ik: true, dierWolk: wolkVan(ik.id, dierBij(bijMe())) }); zegWaar(); }
        knopDieren(); herinner();
      } catch (x) { if (x.regels) regelsMelding(); else toast('Niet gelukt: geen internet?'); }
      bezig = false;
      teken();
    });
    teken();
  }
  $('k-dier').onclick = async () => { await laadVlot(); dierenBlad(); };
  function dierenBlad() {
    const d = vandaag(), dieren = mijnDieren();
    const oppas = Object.entries(S.oppas).filter(([, o]) => o && (o.v === ik.id || o.n === ik.id) && o.tot >= d).sort((a, b) => (a[1].van < b[1].van ? -1 : 1));
    const vragen = oppas.filter(([, o]) => o.n === ik.id && W.ruilStatus(o) === 'o');
    const ikPas = oppas.filter(([, o]) => o.n === ik.id && W.ruilStatus(o) === 'j');
    const mijnAfspraken = oppas.filter(([, o]) => o.v === ik.id && /[oj]/.test(W.ruilStatus(o)));
    const datumNl = x => { const [, m, dd] = x.split('-'); return +dd + '-' + +m; };
    const per = o => `${datumNl(o.van)} t/m ${datumNl(o.tot)}${o.p ? ` · 🪙 ${o.p} per dag` : ' · gratis'}`;
    const dierNaam = o => W.CAT[o.d] ? (W.CAT[o.d].e + ' ' + (((S.dieren[o.v] || {})[o.d] || {}).n || W.CAT[o.d].naam)) : '?';
    const html = `
      ${dieren.length ? `<div class="lijst">${dieren.map(i => { const st = stand(ik.id, i); return `<div class="rij2"><div style="font-size:34px;width:44px;text-align:center">${W.CAT[i].e}</div><div class="t"><b>${esc(st.naam)} ${st.stemming}</b><small>${st.weg ? 'In het asiel' : Object.entries(W.zorgVan(i)).map(([k, z]) => `${z.emoji} ${st[k]}%`).join(' · ')} · niveau ${st.niveau}</small></div><button class="btn ${st.gem < 50 || st.verdrietig ? '' : 'q'}" type="button" data-dier="${i}">${st.weg ? 'Ophalen' : 'Verzorg'}</button></div>`; }).join('')}</div>`
        : `<p class="muted" style="margin:0">Je hebt nog geen huisdier. In de winkel (🐾 Huisdieren) koop je er een. Daarna moet je hem elke dag verzorgen: eten, spelen en wassen, net als een Tamagotchi.</p>`}
      ${vragen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Wil je oppassen?</h3>${vragen.map(([id, o]) => `<div class="ruil"><b>${esc(W.schoon(o.vn, 20))} gaat weg</b><div>${dierNaam(o)} · ${per(o)}</div><small class="muted">Je krijgt alleen betaald voor de dagen dat je echt verzorgt.</small><div class="acties"><button class="btn q" type="button" data-o="${id}" data-s="n">Nee</button><button class="btn" type="button" data-o="${id}" data-s="j">Ja, ik pas op</button></div></div>`).join('')}` : ''}
      ${ikPas.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Jij past op</h3>${ikPas.map(([id, o]) => { const vd = o.van <= d; const klaar = !!((((S.alles && S.alles.zorg[o.v]) || {})[d]) || {})[ik.id]; return `<div class="ruil"><b>${dierNaam(o)} van ${esc(W.schoon(o.vn, 20))}</b><div>${per(o)}${vd ? (klaar ? ' · ✅ vandaag gedaan' : ' · vandaag nog doen!') : ' · begint later'}</div>${vd ? `<div class="acties"><button class="btn" type="button" data-ga="${o.v}">Ga erheen</button></div>` : ''}</div>`; }).join('')}` : ''}
      ${mijnAfspraken.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Jouw oppas</h3>${mijnAfspraken.map(([id, o]) => `<div class="ruil"><b>${dierNaam(o)} · ${esc(W.schoon(o.nn, 20))}</b><div>${per(o)} · ${W.ruilStatus(o) === 'j' ? '✅ afgesproken' : '⏳ wacht op antwoord'}</div>${W.ruilStatus(o) === 'o' ? `<div class="acties"><button class="btn q" type="button" data-o="${id}" data-s="w">Intrekken</button></div>` : ''}</div>`).join('')}` : ''}
      <p class="muted small" style="margin:0">Elke dag verzorgen = 🪙 +${W.ZORG_BONUS} en je dier gaat elke 5 dagen een niveau omhoog. Alles op 0, dan loopt hij niet meer mee; twee dagen zo, dan gaat hij naar het asiel. Op vakantie: regel een oppas of zet een 🤖 automaat in je kamer.</p>`;
    const b = U.sheet('🐾 Huisdieren', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', async e => {
      const di = e.target.closest('button[data-dier]'); if (di) { b.close(); setTimeout(() => dierBlad(ik.id, di.dataset.dier), 230); return; }
      const ga = e.target.closest('button[data-ga]'); if (ga) { b.close(); gaNaar('k-' + ga.dataset.ga, S.zaalId); return; }
      const k = e.target.closest('button[data-o]'); if (!k) return;
      k.disabled = true;
      try { await N.oppasAntwoord(k.dataset.o, k.dataset.s); await laadAlles(); toast(k.dataset.s === 'j' ? '🐾 Top! Je krijgt elke dag een herinnering.' : 'Doorgegeven'); b.close(); setTimeout(dierenBlad, 260); }
      catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast('Niet gelukt (al beantwoord, of geen internet)'); }
    });
  }
  async function oppasRegelen(i) {
    const pids = new Set([...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p)), ...Object.keys(S.bezit || {})]);
    pids.delete(ik.id);
    const mensen = [...pids].map(p => ({ p, n: naamVan(p) })).filter(x => x.n !== 'Iemand').sort((a, b) => (a.n < b.n ? -1 : 1));
    if (!mensen.length) { toast('Er is nog niemand anders in het kasteel'); return; }
    const d = vandaag(), st = stand(ik.id, i);
    const html = `<p style="margin:0">Wie past op <b>${esc(st.naam)}</b> ${W.CAT[i].e}? Diegene verzorgt hem in jouw kamer en krijgt alleen betaald voor de dagen dat hij of zij echt verzorgt.</p>
      <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Oppas<select class="in" name="n">${mensen.map(x => `<option value="${x.p}">${esc(x.n)}</option>`).join('')}</select></label>
      <div class="spelers" style="gap:8px"><label class="small muted" style="flex:1;display:flex;flex-direction:column;gap:4px;font-weight:700">Van<input class="in" type="date" name="van" value="${d}" min="${d}"></label><label class="small muted" style="flex:1;display:flex;flex-direction:column;gap:4px;font-weight:700">Tot en met<input class="in" type="date" name="tot" value="${W.dagPlus(d, 6)}" min="${d}"></label></div>
      <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Punten per dag (0–100)<input class="in" type="number" name="p" inputmode="numeric" min="0" max="100" value="10"></label>`;
    const r = await U.sheet('🧳 Oppas regelen', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Vraag het', value: 'ok' }]).done;
    if (r.value !== 'ok') return;
    const o = { v: ik.id, vn: ik.naam, n: r.form.n, nn: naamVan(r.form.n), d: i, p: Math.floor(+r.form.p || 0), van: r.form.van, tot: r.form.tot };
    const fout = W.oppasFout(o, d);
    if (fout) { toast(fout); return; }
    const dagen = Math.round((new Date(o.tot) - new Date(o.van)) / 864e5) + 1;
    if (o.p * dagen > S.mijn.punten) toast('Let op: je hebt nu 🪙 ' + S.mijn.punten + ', dat is niet genoeg voor alle ' + dagen + ' dagen. Zonder punten krijgt de oppas niks.');
    try { await N.oppas(W.nieuwId(14), o); await laadAlles(); toast('📨 Gevraagd aan ' + o.nn); }
    catch (x) { if (x.regels) regelsMelding(); else toast('Niet verstuurd: geen internet?'); }
  }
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
  const ruilTekst = (lijst, p) => {
    const tel = {}; W.lijstUit(lijst).forEach(i => { tel[i] = (tel[i] || 0) + 1; });
    const d = Object.entries(tel).map(([i, n]) => (W.CAT[i].e || '🪑') + ' ' + W.CAT[i].naam + (n > 1 ? ' ×' + n : ''));
    if (p) d.push('🪙 ' + p);
    return d.length ? d.map(esc).join(', ') : '<span class="muted">niets</span>';
  };
  $('k-ruil').onclick = () => ruilenBlad();
  function ruilenBlad() {
    const alle = Object.entries(S.ruilen).filter(([, r]) => r && (r.v === ik.id || r.n === ik.id)).sort((a, b) => (+b[1].t || 0) - (+a[1].t || 0));
    const binnen = alle.filter(([, r]) => r.n === ik.id && W.ruilStatus(r) === 'o');
    const uit = alle.filter(([, r]) => r.v === ik.id && W.ruilStatus(r) === 'o');
    const klaar = alle.filter(([, r]) => W.ruilStatus(r) !== 'o').slice(0, 10);
    binnen.forEach(([id]) => S.ruilGezien.add(id)); instel.ruilGezien = [...S.ruilGezien].slice(-200); bewaarInstel();
    $('k-ruil').innerHTML = '🔄<small>Ruilen</small>';
    const ok = S.bezit && S.bezit.__ruilOk;
    const html = `
      ${binnen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Voor jou</h3>${binnen.map(([id, r]) => `<div class="ruil"><b>${esc(W.schoon(r.vn, 20))} wil ruilen</b><div>Jij krijgt: ${ruilTekst(r.gi, r.gp)}</div><div>Jij geeft: ${ruilTekst(r.wi, r.wp)}</div><div class="acties"><button class="btn q" type="button" data-r="${id}" data-s="n">Nee</button><button class="btn" type="button" data-r="${id}" data-s="j">Accepteer</button></div></div>`).join('')}` : ''}
      ${uit.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Wacht op antwoord</h3>${uit.map(([id, r]) => `<div class="ruil"><b>Aan ${esc(W.schoon(r.nn, 20))}</b><div>Jij geeft: ${ruilTekst(r.gi, r.gp)}</div><div>Jij krijgt: ${ruilTekst(r.wi, r.wp)}</div><div class="acties"><button class="btn q" type="button" data-r="${id}" data-s="w">Intrekken</button></div></div>`).join('')}` : ''}
      ${klaar.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Eerder</h3>${klaar.map(([id, r]) => { const s = W.ruilStatus(r); const ander = r.v === ik.id ? r.nn : r.vn; return `<div class="ruil"><div>${s === 'j' ? (ok && !ok.has(id) ? '⚠️ Ging niet door (spullen of punten waren al weg)' : '✅ Geruild') : s === 'n' ? '❌ Geweigerd' : '↩️ Ingetrokken'} · ${esc(W.schoon(ander, 20))}</div><small class="muted">Gaf: ${ruilTekst(r.v === ik.id ? r.gi : r.wi, r.v === ik.id ? r.gp : r.wp)} · Kreeg: ${ruilTekst(r.v === ik.id ? r.wi : r.gi, r.v === ik.id ? r.wp : r.gp)}</small></div>`; }).join('')}` : ''}
      ${!alle.length ? '<p class="muted" style="margin:0">Nog geen ruilen. Tik op iemand in het kasteel (of bij Online) en kies Ruilen.</p>' : ''}`;
    const b = U.sheet('🔄 Ruilen', html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Nieuwe ruil', value: 'nieuw' }]);
    b.done.then(r => { if (r.value === 'nieuw') kiesRuilMaat(); });
    b.el.addEventListener('click', async e => {
      const k = e.target.closest('button[data-r]'); if (!k) return;
      const id = k.dataset.r, s = k.dataset.s, r = S.ruilen[id];
      k.disabled = true;
      try {
        if (s === 'j') {
          await laadAlles();
          const fout = W.ruilFout(r, bezVan(r.v), S.mijn);
          if (fout) { toast(fout); k.disabled = false; return; }
        }
        await N.ruilAntwoord(id, s);
        if (s === 'j') { await laadAlles(); toast('🤝 Geruild!'); }
        b.close(); setTimeout(ruilenBlad, 260);
      } catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast('Niet gelukt (al beantwoord, of geen internet)'); }
    });
  }
  function kiesRuilMaat() {
    const pids = new Set([...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p)), ...Object.keys(S.bezit || {})]);
    pids.delete(ik.id);
    const lijst = [...pids].map(p => ({ p, n: naamVan(p), on: isOnline(S.online[p]) })).filter(x => x.n !== 'Iemand').sort((a, b) => b.on - a.on || (a.n < b.n ? -1 : 1));
    const html = lijst.length ? `<div class="lijst">${lijst.map(x => `<div class="rij2"><div class="pk">${x.on ? '🟢' : '⚪'}</div><div class="t"><b>${esc(x.n)}</b></div><button class="btn q" type="button" data-p="${x.p}">Kies</button></div>`).join('')}</div>` : '<p class="muted" style="margin:0">Er is nog niemand om mee te ruilen.</p>';
    const b = U.sheet('Ruilen met wie?', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const k = e.target.closest('button[data-p]'); if (k) { b.close(); setTimeout(() => ruilMaken(k.dataset.p), 230); } });
  }
  async function ruilMaken(pid) {
    await laadVlot();
    if (!S.alles) { toast('Kan de spullen nu niet ophalen. Geen internet?'); return; }
    const zij = bezVan(pid);
    const naam = naamVan(pid);
    const keuze = { g: {}, w: {} };
    const kolom = (k, bez) => {
      const ids = Object.keys(bez.spullen);
      return ids.length ? ids.map(i => `<div class="tel"><span class="nm">${W.CAT[i].e || '🪑'} ${esc(W.CAT[i].naam)} <small class="muted">(${bez.spullen[i]})</small></span><button type="button" data-k="${k}" data-i="${i}" data-d="-1">−</button><b id="t-${k}-${i}">0</b><button type="button" data-k="${k}" data-i="${i}" data-d="1">+</button></div>`).join('') : '<small class="muted">Geen spullen</small>';
    };
    const html = `<div class="ruilk"><div class="kol"><h4>Jij geeft</h4>${kolom('g', S.mijn)}<label class="small muted">Punten (max ${S.mijn.punten})<input class="in" name="gp" type="number" inputmode="numeric" min="0" max="${S.mijn.punten}" value="0"></label></div>
      <div class="kol"><h4>${esc(naam)} geeft</h4>${kolom('w', zij)}<label class="small muted">Punten (max ${zij.punten})<input class="in" name="wp" type="number" inputmode="numeric" min="0" max="${zij.punten}" value="0"></label></div></div>
      <p class="muted small" style="margin:0">${esc(naam)} krijgt je voorstel en kan het accepteren of weigeren. Pas dan wordt er geruild.</p>`;
    const b = U.sheet('🔄 Ruilen met ' + naam, html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Stuur voorstel', value: 'ok' }]);
    b.el.addEventListener('click', e => {
      const k = e.target.closest('button[data-k]'); if (!k) return;
      const kant = k.dataset.k, i = k.dataset.i, max = (kant === 'g' ? S.mijn : zij).spullen[i] || 0;
      keuze[kant][i] = Math.max(0, Math.min(max, (keuze[kant][i] || 0) + +k.dataset.d));
      b.el.querySelector('#t-' + kant + '-' + i).textContent = keuze[kant][i];
    });
    const r = await b.done;
    if (r.value !== 'ok') return;
    const lijst = o => Object.entries(o).flatMap(([i, n]) => Array(n).fill(i)).join(',');
    const voorstel = { v: ik.id, vn: ik.naam, n: pid, nn: naam, gi: lijst(keuze.g), gp: Math.max(0, Math.floor(+r.form.gp || 0)), wi: lijst(keuze.w), wp: Math.max(0, Math.floor(+r.form.wp || 0)) };
    const fout = W.ruilFout(voorstel, S.mijn, zij);
    if (fout) { toast(fout); return; }
    try { await N.ruil(W.nieuwId(14), voorstel); toast('📨 Voorstel verstuurd naar ' + naam); N.chat(S.zaalId, W.datum(), ik, '🔄 Ik heb ' + naam + ' een ruil voorgesteld!').catch(() => {}); }
    catch (x) { if (x.regels) regelsMelding(); else toast('Niet verstuurd: geen internet?'); }
  }

  // ---------------- ranglijsten
  $('k-rang').onclick = () => rangBlad(instel.rangTab || 'rijk');
  async function rangBlad(tab) {
    if (!S.alles) await laadAlles();
    const spelers = {};
    for (const spel of Object.values((S.alles && S.alles.h) || {})) for (const d of Object.keys(spel || {}).sort()) for (const [pid, v] of Object.entries(spel[d] || {})) if (v && v.naam) spelers[pid] = { naam: W.schoon(v.naam, 20), av: v.av };
    for (const [pid, rij] of Object.entries((S.alles && S.alles.pc) || {})) if (!spelers[pid] && /^[a-z0-9]{16}$/.test(pid)) { const v = Object.values(rij || {}).find(x => x && typeof x.n === 'string' && x.n); if (v) spelers[pid] = { naam: W.schoon(v.n, 20), av: '' }; }
    for (const [pid, o] of Object.entries(S.online)) if (o && o.n) spelers[pid] = { naam: W.schoon(o.n, 20), av: o.a };
    spelers[ik.id] = { naam: ik.naam, av: ik.a };
    const R = W.ranglijsten(S.alles || {}, spelers);
    const tabs = [['rijk', '🪙 Rijkst'], ['verzamel', '💎 Verzamelaar'], ['populair', '🚪 Populairste kamer'], ['ruil', '🤝 Ruilkoning'], ['reeks', '🔥 Winstreeks']];
    const een = { rijk: 'punten', verzamel: 'waarde aan spullen', populair: 'verschillende bezoekers', ruil: 'keer geruild', reeks: 'op rij gewonnen tegen de computer' };
    const lijst = R[tab].slice(0, 25);
    const html = `<div class="tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      <div class="lijst">${lijst.length ? lijst.map((x, n) => `<div class="rij2 ${x.pid === ik.id ? 'ik' : ''}"><div class="pk">${['🥇', '🥈', '🥉'][n] || n + 1}</div>${avSvg(x.av, 40)}<div class="t"><b>${esc(x.naam)}</b><small>${een[tab]}</small></div><div class="w">${x.w}</div></div>`).join('') : '<p class="muted" style="margin:0">Nog niemand.</p>'}</div>`;
    const b = U.sheet('🏆 Ranglijsten', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const t = e.target.closest('button[data-tab]'); if (t) { instel.rangTab = t.dataset.tab; bewaarInstel(); b.close(); setTimeout(() => rangBlad(t.dataset.tab), 230); } });
  }

  // ---------------- schatkist
  async function schatkist() {
    const d = W.datum();
    if (!S.alles) await laadAlles();
    if (((S.alles && S.alles.schat[ik.id]) || {})[d]) { toast('🗝️ De kist is leeg. Morgen zit er weer iets in!'); return; }
    try {
      await N.schat(ik.id, d);
      const n = W.schatBuit(ik.id, d);
      await laadAlles();
      U.sheet(null, `<div style="text-align:center;font-size:64px">💰</div><p style="text-align:center;font:800 22px var(--f-display);margin:0">+${n} punten!</p><p class="muted" style="text-align:center;margin:0">Morgen zit er weer wat in de kist.</p>`, [{ label: 'Top', value: null }]);
      N.chat(S.zaalId, d, ik, '💰 Ik vond ' + n + ' punten in de schatkist!').catch(() => {});
    } catch (e) { if (e.regels) regelsMelding(); else toast('De kist klemt… geen internet?'); }
  }

  // ---------------- rad van fortuin (Kasteeltuin, 1× per dag)
  async function radDraai() {
    const d = W.datum();
    if (!S.alles) await laadAlles();
    const al = ((S.alles && S.alles.rad && S.alles.rad[ik.id]) || {})[d];
    const vak = W.radVak(ik.id, d), n = W.radBuit(ik.id, d), stap = 360 / W.RAD.length;
    const kleur = ['#c4373a', '#3c78c8', '#5bb04a', '#e0a020', '#9a4ac8', '#2aa0a0', '#d9a520', '#e06a2a'];
    const rand = W.RAD.map((p, i) => `${kleur[i % kleur.length]} ${i * stap}deg ${(i + 1) * stap}deg`).join(',');
    const vakken = W.RAD.map((p, i) => { const a = (i + .5) * stap; return `<span style="transform:translate(-50%,-50%) rotate(${a}deg) translateY(-78px)">${p}</span>`; }).join('');
    const html = `<div class="radpijl">🔻</div><div class="rad" id="radschijf" style="background:conic-gradient(${rand})">${vakken}</div>
      <p class="muted" id="radtekst" style="text-align:center;margin:10px 0 0">${al ? 'Je hebt vandaag al gedraaid (+' + n + '). Morgen weer!' : 'Elke dag één keer draaien.'}</p>`;
    const b = U.sheet('🎡 Rad van fortuin', html, al ? [{ label: 'Sluiten', value: null, kind: 'q' }] : [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Draai!', value: 'draai' }]);
    const schijf = b.el.querySelector('#radschijf');
    if (al) { schijf.style.transition = 'none'; schijf.style.transform = `rotate(${-(vak + .5) * stap}deg)`; }
    const r = await b.done;
    if (!r || r.value !== 'draai') return;
    try { await N.rad(ik.id, d); } catch (e) { if (e.regels) regelsMelding(); else toast('Het rad zit vast… geen internet?'); return; }
    await new Promise(r => setTimeout(r, 230));
    const c = U.sheet('🎡 Rad van fortuin', html.replace('Elke dag één keer draaien.', 'Draaien…'), [{ label: 'Top', value: null }]);
    const s2 = c.el.querySelector('#radschijf');
    requestAnimationFrame(() => requestAnimationFrame(() => { s2.style.transform = `rotate(${5 * 360 - (vak + .5) * stap}deg)`; }));
    setTimeout(() => { const t = c.el.querySelector('#radtekst'); if (t) t.innerHTML = `<b style="font:800 22px var(--f-display);color:var(--goud)">+${n} punten!</b>`; }, 3300);
    laadAlles();
    N.chat(S.zaalId, d, ik, '🎡 Ik draaide ' + n + ' punten aan het rad van fortuin!').catch(() => {});
  }

  // ---------------- lopen met pijltjes (idee van Julian): ↖ ↗ ↙ ↘ is één tegel, ingedrukt houden = blijven lopen
  function stapPijl(dx, dy) {
    const me = T.ik(); if (!me || !S.zaal || S.inricht) return;
    const [x0, y0] = me.pad.length ? me.pad[me.pad.length - 1] : [Math.round(me.fx), Math.round(me.fy)];
    if (me.pad.length > 1) return;   // eerst de vorige stap afmaken
    const x = x0 + dx, y = y0 + dy, g = W.raster(S.zaal), c = S.zaal.cel(x, y);
    if (c !== '.' && c !== ' ' && W.DEUR[c]) { loopNaar(x, y, () => deur(c, x, y)); return; }
    if (g[y] && (g[y][x] === 0 || g[y][x] === 2)) loopNaar(x, y);
  }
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

  // ---------------- spelletjes aan tafel
  function tafelBlad(id, spel) {
    const SPEL = W.SPEL[spel];
    let t = null, stop = null, gemeld = new Set(), robot = null;
    const b = U.sheet(SPEL.naam, '<div id="tafel">Tafel laden…</div>', [{ label: 'Sta op', value: null, kind: 'q' }]);
    const nuT = () => N.nu();
    const leeg = x => !x || !x.s || (nuT() - (+x.t || 0) > 10 * 60000);
    const zit = x => x && (x.a === ik.id ? 1 : x.b === ik.id ? 2 : 0);
    async function schrijf(v) { try { await N.tafel(id, v); } catch (e) { if (e.regels) regelsMelding(); else toast('Geen verbinding met de tafel'); } }
    function teken() {
      const el = b.el.querySelector('#tafel'); if (!el) return;
      if (leeg(t)) {
        el.innerHTML = `<p class="muted" style="margin:0">Er zit nog niemand aan deze tafel.</p><button class="btn wide" type="button" data-a="zit">Ga zitten</button>`;
        return;
      }
      const st = W.bord(spel, t.z), mijn = zit(t), tegen = t.b === 'computer';
      const naamA = W.schoon(t.an, 20) || '?', naamB = tegen ? '🤖 Kasteelrobot' : (t.b ? W.schoon(t.bn, 20) : '…');
      const klaar = !!st.uitslag, mijnBeurt = !klaar && mijn && st.beurt === mijn && !!t.b;
      const tekenA = spel === 'bke' ? '✕' : '🔴', tekenB = spel === 'bke' ? '◯' : '🟡';
      let status = !t.b ? 'Wacht op een tegenstander…' : klaar ? (st.uitslag === 3 ? 'Gelijkspel!' : (st.uitslag === 1 ? naamA : naamB) + ' wint! 🎉') : mijnBeurt ? 'Jouw beurt' : (st.beurt === 1 ? naamA : naamB) + ' is aan de beurt';
      const vak = (v, n) => spel === 'bke' ? `<button type="button" data-z="${n}" class="${v ? 'r' + v : ''}">${v === 1 ? '✕' : v === 2 ? '◯' : ''}</button>` : `<button type="button" data-z="${n % SPEL.w}" class="${v ? 'r' + v : ''}" aria-label="kolom ${n % SPEL.w + 1}"></button>`;
      el.innerHTML = `<div class="spelers"><div class="${!klaar && st.beurt === 1 ? 'beurt' : ''}">${tekenA} ${esc(naamA)}</div><div class="${!klaar && st.beurt === 2 ? 'beurt' : ''}">${tekenB} ${esc(naamB)}</div></div>
        <p style="margin:0;text-align:center;font-weight:800">${esc(status)}</p>
        <div class="bord ${spel}">${st.b.map(vak).join('')}</div>
        ${!mijn && !t.b ? '<button class="btn wide" type="button" data-a="mee">Doe mee</button>' : ''}
        ${mijn === 1 && !t.b ? '<button class="btn q wide" type="button" data-a="robot">Speel tegen de computer (geen punten)</button>' : ''}
        ${!mijn && t.b ? '<p class="muted small" style="margin:0;text-align:center">Je kijkt mee.</p>' : ''}
        ${klaar && mijn ? '<button class="btn wide" type="button" data-a="nog">Nog een potje</button>' : ''}
        <p class="muted small" style="margin:0">Win je van een ander, dan krijg je 🪙 ${W.POTJE} (max ${W.POTJES_PER_DAG} potjes per dag).</p>`;
      // winst melden (alleen tegen een mens, één keer per potje)
      if (klaar && mijn && st.uitslag === mijn && !tegen) {
        const sleutel = id + '/' + t.a + '/' + t.b + '/' + t.z;
        if (!gemeld.has(sleutel)) { gemeld.add(sleutel); N.potje(ik.id, W.datum(), spel).then(laadAlles).catch(() => {}); toast('🏆 Gewonnen! +' + W.POTJE); }
      }
      // de computer doet zijn zet op de telefoon van wie hem uitnodigde
      if (tegen && mijn === 1 && !klaar && st.beurt === 2 && !robot) {
        robot = setTimeout(() => { robot = null; const z = W.computerZet(spel, t.z); const nz = z >= 0 ? W.zet(spel, t.z, z) : null; if (nz) schrijf(Object.assign({}, t, { z: nz })); }, 700);
      }
    }
    b.el.addEventListener('click', e => {
      const a = e.target.closest('button[data-a]');
      if (a) {
        const x = a.dataset.a;
        if (x === 'zit') schrijf({ s: spel, a: ik.id, an: ik.naam, b: '', bn: '', z: '' });
        if (x === 'mee') schrijf(Object.assign({}, t, { b: ik.id, bn: ik.naam, z: '' }));
        if (x === 'robot') schrijf(Object.assign({}, t, { b: 'computer', bn: 'Kasteelrobot', z: '' }));
        if (x === 'nog') schrijf(Object.assign({}, t, { z: '', a: t.b === 'computer' ? t.a : t.b, an: t.b === 'computer' ? t.an : t.bn, b: t.b === 'computer' ? 'computer' : t.a, bn: t.b === 'computer' ? t.bn : t.an }));
        return;
      }
      const v = e.target.closest('button[data-z]');
      if (!v || leeg(t)) return;
      const st = W.bord(spel, t.z), mijn = zit(t);
      if (!mijn || !t.b || st.uitslag || st.beurt !== mijn) { if (mijn && !st.uitslag) toast(t.b ? 'Wacht op je beurt' : 'Wacht op een tegenstander'); return; }
      const nz = W.zet(spel, t.z, +v.dataset.z);
      if (!nz) return;
      t = Object.assign({}, t, { z: nz }); teken();
      schrijf(t);
    });
    stop = N.volg('/kas/tafel/' + id, v => { t = v; teken(); });
    b.done.then(() => {
      if (stop) stop();
      clearTimeout(robot);
      // opstaan: haal jezelf van de tafel (zit er niemand meer, dan is hij leeg)
      if (t && zit(t)) {
        const rest = t.a === ik.id ? (t.b && t.b !== 'computer' ? { s: spel, a: t.b, an: t.bn, b: '', bn: '', z: '' } : null) : Object.assign({}, t, { b: '', bn: '', z: '' });
        schrijf(rest);
      }
    });
  }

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
    regelsMelding, laadVlot, laadAlles, naarFeedback, mediaBijwerken, kamersBlad, rangBlad, verlaat, ikBijwerken, tekenLog,
    vernieuwZaal() { if (S.zaal && S.zaalId && !S.inricht) { S.zaal = Z(S.zaalId, S.kamer); T.vernieuw(S.zaal); M.binnen(S.zaalId); } }
  }) : null;
  // voor de browsertest
  window.__kasteelTest = { tafel: tafelBlad, schat: schatkist, rad: radDraai, dier: dierBlad, gaNaar, tik, T, M: () => M, S };
  laadAlles().then(() => { intro(); nieuwBlad(); if (M) M.judoBijwerken(); });
  setInterval(() => { if (!document.hidden) laadAlles(); }, 90000);
  gaNaar(W.zaalId(decodeURIComponent(location.hash.slice(1))) || 'hal', null);
  window.addEventListener('hashchange', () => { const z = W.zaalId(decodeURIComponent(location.hash.slice(1))); if (z && z !== S.zaalId) gaNaar(z, S.zaalId); });
})();
