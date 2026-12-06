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
    inricht: null, laatsteChat: 0, regelsBlad: false, ruilGezien: new Set(instel.ruilGezien || [])
  };
  const T = window.W2KasteelTeken.maak($('wereld'), { avatar: AV });
  T.camera.volg(true);

  // ------------------------------------------------------------------ punten en bezit
  async function laadAlles() {
    try {
      S.alles = await N.alles(Object.keys(SC.SPELLEN));
      S.bezit = W.bezit(S.alles);
      S.mijn = S.bezit[ik.id] || { punten: W.verdiend(ik.id, S.alles), spullen: {}, uitgegeven: 0, ruilen: 0 };
      // wat je draagt moet je ook hebben (na een ruil kan iets weg zijn)
      const z = String(instel.z || '').split(',').filter(i => S.mijn.spullen[i]);
      if (z.join(',') !== String(instel.z || '')) { instel.z = z.join(','); bewaarInstel(); zegWaar(); }
    } catch (e) { if (e.regels) regelsMelding(); }
    $('puntental').textContent = S.alles ? S.mijn.punten : '…';
  }
  const draagt = () => String(instel.z || '');
  /** Bezit van iemand anders (ook als die nog nooit iets kocht of ruilde). */
  const bezVan = pid => (S.bezit && S.bezit[pid]) || { punten: S.alles ? W.verdiend(pid, S.alles) : 0, spullen: {}, uitgegeven: 0, ruilen: 0 };

  // ------------------------------------------------------------------ zalen
  const ZAALEMOJI = { hal: '🏰', troon: '👑', tuin: '🌳', taverne: '🍺', kerker: '⛓️' };
  function naamVan(pid) {
    const o = S.online[pid]; if (o && o.n) return W.schoon(o.n, 20);
    for (const spel of Object.values((S.alles && S.alles.h) || {})) for (const dag of Object.values(spel || {})) if (dag && dag[pid] && dag[pid].naam) return W.schoon(dag[pid].naam, 20);
    return pid === ik.id ? ik.naam : 'Iemand';
  }
  function zaalTitel(id, kamer) {
    if (!id.startsWith('k-')) return ZAALEMOJI[id] + ' ' + W.ZALEN[id].naam;
    const pid = id.slice(2);
    return '🏠 ' + (kamer && kamer.n ? W.kamerNaam(kamer) : (pid === ik.id ? 'Mijn kamer' : 'Kamer van ' + naamVan(pid)));
  }
  /** Plek bij binnenkomst: naast de deur waar je vandaan komt. */
  function plekBij(z, van) {
    let letter = null;
    if (z.id === 'hal') letter = van && van.startsWith('k-') ? 'G' : Object.keys(W.DEUR).find(k => W.DEUR[k] === van);
    else letter = 'H';
    if (letter) for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.cel(x, y) === letter) {
      const g = W.raster(z);
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]) { const a = x + dx, b = y + dy; if (g[b] && g[b][a] === 0) return [a, b]; }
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
    S.zaal = W.zaal(id, S.kamer);
    T.zaal(S.zaal);
    const [x, y] = plekBij(S.zaal, van);
    T.speler(ik.id, { naam: ik.naam, av: ik.av, z: draagt(), x, y, ik: true });
    const me = T.ik(); me.fx = x; me.fy = y; me.pad = []; me.aanKomst = null;
    if (me.dier) { me.dier.fx = x - .6; me.dier.fy = y + .3; me.dier.spoor = []; }
    $('laden').hidden = true;
    $('zaaltekst').textContent = zaalTitel(id, S.kamer);
    $('k-kamer').classList.toggle('aan', id === 'k-' + ik.id);
    $('k-kamer').innerHTML = id === 'k-' + ik.id ? '🛠️<small>Inrichten</small>' : '🏠<small>Mijn kamer</small>';
    history.replaceState(null, '', '#' + id);
    S.binnen = Date.now(); S.gezien = new Set(); S.log = []; tekenLog();
    logSys('Je bent in ' + zaalTitel(id, S.kamer).replace(/^\S+ /, '') + '.');
    zegWaar();
    toonOnline();
    S.chatStop = N.volg('/kas/chat/' + id + '/' + W.datum(), chatBinnen);
    if (id.startsWith('k-')) {
      const pid = id.slice(2);
      N.bezoek(pid, ik.id);
      S.kamerStop = N.volg('/kas/kamer/' + pid, k => {
        if (S.zaalId !== id || S.inricht) return;
        S.kamer = k || {};
        S.zaal = W.zaal(id, S.kamer); T.vernieuw(S.zaal);
        $('zaaltekst').textContent = zaalTitel(id, S.kamer);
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
      N.aanwezig(ik, { r: S.zaalId, x, y, z: draagt() }).catch(e => { if (e.regels) regelsMelding(); });
    }, 120);
  }
  setInterval(() => { if (!document.hidden) zegWaar(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) N.weg(ik); else { zegWaar(); laadAlles(); } });
  function verlaat() { N.weg(ik); }
  window.addEventListener('pagehide', verlaat);

  const isOnline = o => o && typeof o.t === 'number' && o.r && o.r !== 'weg' && N.nu() - o.t < 70000;
  N.volg('/kas/on', boom => { S.online = boom || {}; toonOnline(); });
  function toonOnline() {
    let n = 0;
    const hier = new Set();
    for (const [pid, o] of Object.entries(S.online)) {
      if (!/^[a-z0-9]{16}$/.test(pid) || !isOnline(o)) continue;
      n++;
      if (pid === ik.id || o.r !== S.zaalId) continue;
      hier.add(pid);
      T.speler(pid, { naam: W.schoon(o.n, 20), av: AV.uitCode(o.a), z: String(o.z || ''), x: Math.max(0, Math.min(S.zaal ? S.zaal.w - 1 : 0, o.x | 0)), y: Math.max(0, Math.min(S.zaal ? S.zaal.h - 1 : 0, o.y | 0)) });
    }
    for (const id of [...T.spelers().keys()]) if (id !== ik.id && !hier.has(id)) T.weg(id);
    if (!isOnline(S.online[ik.id])) n++;
    $('onlinetal').textContent = n;
  }
  setInterval(toonOnline, 15000);

  // ------------------------------------------------------------------ chat
  function chatBinnen(boom) {
    const berichten = Object.entries(boom || {}).filter(([id, b]) => b && typeof b.m === 'string' && /^[a-z0-9]{16}$/.test(b.p || '')).sort((a, b) => a[0] < b[0] ? -1 : 1);
    for (const [id, b] of berichten) {
      if (S.gezien.has(id)) continue;
      S.gezien.add(id);
      const m = W.chatSchoon(b.m);
      const eigen = b.p === ik.id && S.gezegd.includes(m);
      S.log.push({ n: W.schoon(b.n, 20), m, ik: b.p === ik.id });
      if (!eigen && +b.t > S.binnen - 5000 && b.p !== ik.id) T.zeg(b.p, m);
    }
    S.log = S.log.slice(-60);
    tekenLog();
  }
  function logSys(t) { S.log.push({ sys: t }); tekenLog(); }
  function tekenLog() {
    const el = $('log');
    el.innerHTML = S.log.map(r => r.sys ? `<p class="sys">${esc(r.sys)}</p>` : `<p><b>${esc(r.n)}:</b> ${esc(r.m)}</p>`).join('');
    el.scrollTop = el.scrollHeight;
  }
  $('logknop').onclick = () => { $('log').hidden = !$('log').hidden; tekenLog(); };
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
    if (sleep.bewogen) { T.camera.sleep(e.clientX - sleep.x, e.clientY - sleep.y); }
    sleep.x = e.clientX; sleep.y = e.clientY;
    if (S.inricht && S.inricht.spook && sleep.bewogen && S.inricht.sleepSpook) zetSpook(T.raak(e.clientX, e.clientY));
  });
  const los = e => {
    vingers.delete(e.pointerId);
    if (vingers.size < 2) knijp = null;
    if (sleep && !sleep.bewogen && e.type === 'pointerup') tik(e.clientX, e.clientY);
    if (!vingers.size) sleep = null;
  };
  cv.addEventListener('pointerup', los);
  cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', e => { e.preventDefault(); T.camera.zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX, e.clientY); }, { passive: false });

  function tik(px, py) {
    const r = T.raak(px, py);
    if (!r) return;
    if (S.inricht) { tikInrichten(r); return; }
    if (r.soort === 'speler') { spelerBlad(r.id); return; }
    if (r.soort === 'meubel') {
      const m = r.m, c = W.CAT[m.i], x = m.extra || {};
      if (x.spel) { loopNaast(m, () => tafelBlad(x.tafel, x.spel)); return; }
      if (x.actie === 'schat') { loopNaast(m, schatkist); return; }
      if (c.zit) { const [a, b] = W.tegelsVan(m)[0]; loopNaar(a, b); return; }
      loopNaast(m, () => { if (c.zeld) toast('✨ ' + c.naam + ' (zeldzaam)'); });
      return;
    }
    if (r.soort === 'tegel') {
      const c = S.zaal.cel(r.x, r.y);
      if (c !== '.' && W.DEUR[c]) loopNaar(r.x, r.y, () => deur(c));
      else loopNaar(r.x, r.y);
    }
  }
  function loopNaar(x, y, klaar) {
    if (!T.loop(ik.id, x, y)) { toast('Daar kun je niet komen'); return; }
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
  function deur(letter) {
    const naar = W.DEUR[letter];
    if (naar === 'vleugel') { kamersBlad(); return; }
    if (naar === 'hal') gaNaar('hal', S.zaalId);
    else gaNaar(naar, 'hal');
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
    U.sheet(null, `<div class="groot">${avSvg(av, 84)}<div><b>${esc(naam)}</b><small>${zelf ? 'Dat ben jij!' : esc(waar(pid))}</small>${spul ? `<div style="font-size:20px;margin-top:4px">${spul}</div>` : ''}${bez ? `<small>🪙 ${bez.punten} · ${Object.values(bez.spullen).reduce((a, b) => a + b, 0)} spullen · ${bez.ruilen} keer geruild</small>` : ''}</div></div>`, knoppen).done.then(r => {
      if (r.value === 'kamer') gaNaar('k-' + pid, S.zaalId);
      if (r.value === 'erheen') gaNaar(o.r, S.zaalId);
      if (r.value === 'ruil') ruilMaken(pid);
      if (r.value === 'spullen') spullenBlad();
      if (r.value === 'avatar') { verlaat(); location.href = '../speler/index.html?terug=' + encodeURIComponent('../kasteel/index.html'); }
    });
  }

  // ---------------- online
  $('online').onclick = () => {
    const lijst = Object.entries(S.online).filter(([pid, o]) => /^[a-z0-9]{16}$/.test(pid) && isOnline(o));
    if (!lijst.some(([p]) => p === ik.id)) lijst.unshift([ik.id, { n: ik.naam, a: ik.a, r: S.zaalId }]);
    const html = `<div class="lijst">${lijst.map(([pid, o]) => `<div class="rij2 ${pid === ik.id ? 'ik' : ''}" data-p="${pid}">${avSvg(o.a, 44)}<div class="t"><b>${esc(W.schoon(o.n, 20))}</b><small>${esc(zaalTitel(o.r, null))}</small></div>${pid !== ik.id ? `<button class="btn q" data-p="${pid}" type="button">Bekijk</button>` : ''}</div>`).join('')}</div>
      <p class="muted small" style="margin:0">Niemand anders? Stuur je vrienden de app, dan zien jullie elkaar hier.</p>`;
    const b = U.sheet('Wie is er online (' + lijst.length + ')', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const k = e.target.closest('button[data-p]'); if (k) { b.close(); spelerBlad(k.dataset.p); } });
  };

  // ---------------- kaart / zalen
  $('zaalnaam').onclick = () => {
    const tel = {};
    for (const o of Object.values(S.online)) if (isOnline(o)) tel[o.r] = (tel[o.r] || 0) + 1;
    const rij = (id, t, sub) => `<div class="rij2 ${id === S.zaalId ? 'ik' : ''}"><div class="pk" style="font-size:24px;width:34px">${t.split(' ')[0]}</div><div class="t"><b>${esc(t.replace(/^\S+ /, ''))}</b><small>${sub}</small></div>${id === S.zaalId ? '<small class="muted">hier</small>' : `<button class="btn q" data-z="${id}" type="button">Ga</button>`}</div>`;
    const html = `<div class="lijst">${['hal', 'troon', 'tuin', 'taverne', 'kerker'].map(id => rij(id, zaalTitel(id), (tel[id] || 0) + ' online' + ({ tuin: ' · boter-kaas-en-eieren', taverne: ' · vier op een rij', kerker: ' · schatkist + vier op een rij' }[id] || ''))).join('')}
      ${rij('k-' + ik.id, '🏠 Mijn kamer', 'Richt hem in met je spullen')}</div>
      <button class="btn q wide" type="button" id="kamersknop">🚪 Gastenvleugel: alle kamers</button>`;
    const b = U.sheet('🏰 Royal Lounge Castle', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => {
      const k = e.target.closest('button[data-z]'); if (k) { b.close(); gaNaar(k.dataset.z, S.zaalId); }
      if (e.target.closest('#kamersknop')) { b.close(); kamersBlad(); }
    });
  };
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
    const potjes = W.verdiend(ik.id, a) - W.WELKOM - ch.punten - schat;
    const ruil = S.mijn.punten - (W.verdiend(ik.id, a) - S.mijn.uitgegeven);
    const html = `<div class="opsom">
      <span>Welkomstcadeau</span><span>${W.WELKOM}</span>
      <span>Dagelijkse challenges (${ch.dagen}× gespeeld, ${ch.winst}× gewonnen)</span><span>${ch.punten}</span>
      <span>Schatkist in de kerker</span><span>${schat}</span>
      <span>Gewonnen potjes aan tafel</span><span>${potjes}</span>
      ${ruil ? `<span>Geruild</span><span>${ruil > 0 ? '+' : ''}${ruil}</span>` : ''}
      <span>Uitgegeven in de winkel</span><span>−${S.mijn.uitgegeven}</span>
      <span class="tot">Je hebt nu</span><span class="tot">🪙 ${S.mijn.punten}</span></div>
      <p class="muted small" style="margin:0"><b>Zo verdien je punten:</b> elke dagelijkse challenge geeft je score ÷ 10, en wie wint krijgt er 50 bij (2e: 25, 3e: 10). Elke dag één keer de schatkist in de kerker, en ${W.POTJE} per gewonnen potje tegen een ander aan tafel (max ${W.POTJES_PER_DAG} per dag).</p>`;
    U.sheet('🪙 Je punten', html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar de challenges', value: 'dosis' }]).done.then(r => {
      if (r.value === 'dosis') { verlaat(); location.href = '../vandaag/index.html'; }
    });
  };

  // ---------------- winkel
  $('k-winkel').onclick = () => winkelBlad(instel.winkelTab || 'zeld');
  function winkelBlad(tab) {
    const wk = W.week(), zeld = W.zeldzaam(wk);
    const tabs = [['zeld', '⭐ Deze week'], ['m', '🪑 Meubels'], ['a', '🦸 Avatar'], ['d', '🐾 Huisdieren']];
    const items = tab === 'zeld' ? zeld : Object.keys(W.CAT).filter(i => W.CAT[i].soort === tab && !W.CAT[i].zeld);
    const kaart = i => {
      const c = W.CAT[i], fout = W.magKopen(i, S.mijn, S.alles && S.alles.zeld, wk), heb = S.mijn.spullen[i] || 0;
      return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(c.naam)}</b>
        ${c.zeld ? `<small>Nog ${W.zeldOver(S.alles && S.alles.zeld, wk, i)} van ${W.ZELD_VOORRAAD} · ${esc(W.SOORT[c.soort])}</small>` : ''}
        <span class="prijs">🪙 ${c.p}</span>${heb ? `<small>Je hebt er ${heb}</small>` : ''}
        <button class="btn ${fout ? 'q' : ''}" type="button" data-koop="${i}">${!fout ? 'Koop' : /tekort/.test(fout) ? 'Te duur' : /Uitverkocht/.test(fout) ? 'Op' : /al een/.test(fout) ? 'Heb je al' : 'Koop'}</button></div>`;
    };
    const html = `<div class="tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      ${tab === 'zeld' ? `<p class="muted small" style="margin:0">Zeldzame spullen liggen maar één week in de winkel, van elk maar ${W.ZELD_VOORRAAD} stuks voor iedereen samen. Daarna kun je ze alleen nog krijgen door te ruilen. Maandag komt er iets nieuws.</p>` : ''}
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
        await laadAlles();
        toast('🎉 ' + c.naam + ' is van jou!' + (c.soort === 'm' ? ' Zet hem neer via Mijn kamer › Inrichten.' : ' Doe hem aan bij Spullen.'));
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
      const knop = c.soort === 'm' ? `<small>${W.neergezet(S.alles && S.alles.kamers[ik.id], i)} van ${n} in je kamer</small>`
        : `<button class="btn ${aan ? '' : 'q'}" type="button" data-draag="${i}">${aan ? (c.soort === 'd' ? '✓ Loopt mee' : '✓ Aan') : (c.soort === 'd' ? 'Meenemen' : 'Aandoen')}</button>`;
      return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(c.naam)}${n > 1 ? ' ×' + n : ''}</b>${knop}</div>`;
    };
    const blok = (s, t) => soort(s).length ? `<h3 style="margin:4px 0 0;font:800 16px var(--f-display)">${t}</h3><div class="waren">${soort(s).map(kaart).join('')}</div>` : '';
    const leeg = !Object.keys(heb).length;
    const html = leeg ? `<p class="muted" style="margin:0">Je hebt nog niks. In de winkel koop je meubels, avatar-spullen en huisdieren met je punten (🪙 ${S.mijn.punten}).</p>`
      : `<p class="muted small" style="margin:0">Je kunt 2 avatar-spullen tegelijk dragen en 1 huisdier meenemen.</p>${blok('a', '🦸 Avatar-spullen')}${blok('d', '🐾 Huisdieren')}${blok('m', '🪑 Meubels')}`;
    const b = U.sheet('🎒 Mijn spullen', html, leeg ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar de winkel', value: 'winkel' }] : [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.done.then(r => { if (r.value === 'winkel') winkelBlad('m'); });
    b.el.addEventListener('click', e => {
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
      T.speler(ik.id, { naam: ik.naam, av: ik.av, z: draagt(), ik: true });
      zegWaar();
      b.close(); setTimeout(spullenBlad, 230);
    });
  }

  // ---------------- mijn kamer en inrichten
  $('k-kamer').onclick = () => {
    if (S.zaalId === 'k-' + ik.id) { if (S.inricht) stopInrichten(); else startInrichten(); }
    else gaNaar('k-' + ik.id, S.zaalId);
  };
  function kamerKopie() { const k = S.kamer || {}; return { n: typeof k.n === 'string' ? k.n : '', v: +k.v | 0, mu: +k.mu | 0, m: Object.assign({}, k.m || {}) }; }
  function startInrichten() {
    S.inricht = { kamer: kamerKopie(), spook: null };
    T.camera.volg(false);
    tekenInricht();
  }
  function stopInrichten(stil) {
    S.inricht = null; T.spook(null); T.camera.volg(true);
    if (S.zaal && S.zaalId) { S.zaal = W.zaal(S.zaalId, S.kamer); T.vernieuw(S.zaal); }
    $('inricht').hidden = true; $('chatform').hidden = false;
    $('k-kamer').innerHTML = S.zaalId === 'k-' + ik.id ? '🛠️<small>Inrichten</small>' : '🏠<small>Mijn kamer</small>';
    if (!stil) toast('Je kamer is bewaard');
  }
  const vrij = i => (S.mijn.spullen[i] || 0) - W.neergezet(S.inricht.kamer, i);
  function tekenInricht() {
    const R = S.inricht, el = $('inricht');
    $('chatform').hidden = true; el.hidden = false;
    $('k-kamer').innerHTML = '✅<small>Klaar</small>';
    if (R.spook) {
      const c = W.CAT[R.spook.i];
      el.innerHTML = `<h4><span>${esc(c.naam)} neerzetten</span><small class="muted">tik op de vloer</small></h4>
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
    R.spook.x = x; R.spook.y = y; R.spook.goed = W.pastHier(S.zaal, R.spook, R.spook.slot);
    T.spook(R.spook); tekenInricht();
  }
  function tikInrichten(r) {
    const R = S.inricht;
    if (R.spook) { zetSpook(r); return; }
    const m = r.soort === 'meubel' ? r.m : r.soort === 'tegel' && r.plat ? r.plat : null;
    if (!m) return;
    // oppakken: het meubel verdwijnt even uit de kamer en wordt het spook
    R.spook = { i: m.i, x: m.x, y: m.y, r: m.r, slot: m.slot, goed: true };
    const k = Object.assign({}, R.kamer.m); delete k[m.slot];
    S.zaal = W.zaal(S.zaalId, Object.assign({}, R.kamer, { m: k })); T.vernieuw(S.zaal);
    T.spook(R.spook); tekenInricht();
  }
  async function bewaarKamer() {
    const R = S.inricht;
    S.kamer = R.kamer;
    S.zaal = W.zaal(S.zaalId, R.kamer); T.vernieuw(S.zaal);
    if (S.alles) S.alles.kamers[ik.id] = R.kamer;
    try { await N.kamer(ik.id, R.kamer); } catch (e) { if (e.regels) regelsMelding(); else toast('Niet bewaard: geen internet?'); }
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
    await laadAlles();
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
    for (const [pid, o] of Object.entries(S.online)) if (o && o.n) spelers[pid] = { naam: W.schoon(o.n, 20), av: o.a };
    spelers[ik.id] = { naam: ik.naam, av: ik.a };
    const R = W.ranglijsten(S.alles || {}, spelers);
    const tabs = [['rijk', '🪙 Rijkst'], ['verzamel', '💎 Verzamelaar'], ['populair', '🚪 Populairste kamer'], ['ruil', '🤝 Ruilkoning']];
    const een = { rijk: 'punten', verzamel: 'waarde aan spullen', populair: 'verschillende bezoekers', ruil: 'keer geruild' };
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
  // voor de browsertest
  window.__kasteelTest = { tafel: tafelBlad, schat: schatkist, gaNaar, tik, T };
  laadAlles().then(intro);
  setInterval(() => { if (!document.hidden) laadAlles(); }, 90000);
  gaNaar(W.zaalId(decodeURIComponent(location.hash.slice(1))) || 'hal', null);
  window.addEventListener('hashchange', () => { const z = W.zaalId(decodeURIComponent(location.hash.slice(1))); if (z && z !== S.zaalId) gaNaar(z, S.zaalId); });
})();
