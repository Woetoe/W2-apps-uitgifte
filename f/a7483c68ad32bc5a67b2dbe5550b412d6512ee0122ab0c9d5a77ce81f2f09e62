// retro: het script van de pagina (stond eerder in index.html).
'use strict';
const R = window.W2Retro, KN = window.W2RetroKern, A = window.W2Arcade, app = document.getElementById('app');
const SPELLEN = A.SPELLEN.map(x => R.SPEL[x.id]).filter(Boolean);
const vanKasteel = /[?&]van=kasteel/.test(location.search);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getal = n => Math.floor(n || 0).toLocaleString('nl-NL');
let toastT = null;
function toast(t, ms) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms || 2600); }
const tril = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
const instel = (k, d) => { const v = A.instelling(k); return v === undefined ? d : v; };

// ================================================================== geluid: piepjes zoals vroeger (alles zelf gemaakt)
const Geluid = (() => {
  let ctx = null, uit = null;
  const aan = () => instel('geluid', true);
  function zorg() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !aan()) return false;
    if (!ctx) { try { ctx = new AC(); uit = ctx.createGain(); uit.gain.value = .16; uit.connect(ctx.destination); } catch (e) { return false; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function toon(f, duur, type, f2, start, sterkte) {
    const t = ctx.currentTime + (start || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + duur);
    g.gain.setValueAtTime(sterkte || .5, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g); g.connect(uit); o.start(t); o.stop(t + duur + .02);
  }
  function ruis(duur, laag, sterkte) {
    const n = Math.floor(ctx.sampleRate * duur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = laag || 1800; g.gain.value = sterkte || .7; s.connect(f); f.connect(g); g.connect(uit); s.start();
  }
  let mars = 0;
  const KLANK = {
    eet: () => toon(880, .07), kruimel: () => toon(mars++ % 2 ? 520 : 620, .035, 'square', 0, 0, .25), kaas: () => toon(300, .25, 'square', 900),
    boem: () => { ruis(.5, 900, .9); toon(200, .45, 'sawtooth', 40, 0, .35); }, schiet: () => toon(1400, .12, 'square', 250, 0, .3), raak: () => ruis(.12, 3000, .5),
    bonus: () => [660, 880, 1100, 1320].forEach((f, i) => toon(f, .08, 'square', 0, i * .06, .35)), level: () => [523, 659, 784, 1047].forEach((f, i) => toon(f, .12, 'square', 0, i * .1, .35)),
    lijn: () => { toon(520, .1); toon(780, .12, 'square', 0, .08); }, tik: () => toon(160, .03, 'square', 0, 0, .2), draai: () => toon(700, .03, 'square', 0, 0, .2), schuif: () => toon(260, .02, 'square', 0, 0, .15),
    mars: () => toon([98, 87, 78, 73][mars++ % 4], .09, 'square', 0, 0, .45), komeet: () => toon(mars++ % 2 ? 900 : 1150, .05, 'sine', 0, 0, .2),
    spring: () => toon(280, .18, 'square', 640, 0, .3), bons: () => toon(120, .06, 'triangle', 0, 0, .5), tok: () => toon(440, .04), steen: () => toon(740, .05), hard: () => toon(330, .05, 'triangle'),
    hop: () => toon(480, .06, 'square', 720, 0, .25), plons: () => ruis(.35, 700, .8), nest: () => [784, 988, 1175].forEach((f, i) => toon(f, .1, 'square', 0, i * .08, .35)),
    vang: () => toon(200, .3, 'square', 1600, 0, .3), knal: () => ruis(.3, 1200, .9), gas: () => ruis(.06, 400, .25), sprong: () => toon(150, .3, 'sine', 1500, 0, .4)
  };
  return {
    aan, wek: zorg,
    speel(lijst) { if (!lijst || !lijst.length || !zorg()) return; const gehad = new Set(); for (const e of lijst.slice(0, 5)) { if (gehad.has(e)) continue; gehad.add(e); try { (KLANK[e] || (() => {}))(); } catch (x) { /* geluid kan niet: niet erg */ } } },
    zet(v) { A.instelling('geluid', v); if (v) zorg(); }
  };
})();

// ================================================================== kom je uit het kasteel, dan blijf je daar bij de kast staan terwijl je speelt
const Kasteel = (() => {
  const niks = { bij() {}, weg() {} };
  if (!vanKasteel) return niks;
  let plek = null;
  try { plek = JSON.parse(localStorage.getItem('w2-kas-speelplek') || 'null'); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }
  if (!plek || Date.now() - (+plek.t || 0) > 12 * 3600e3 || !/^(hal|troon|tuin|taverne|kerker|arcade|speelzaal|toren|vleugel|k-[a-z0-9]{16})$/.test(plek.r || '')) return niks;
  let laatst = 0, wacht = null;
  const stuur = () => { laatst = Date.now(); A.aanwezig(plek, view === 'spel' && huidig ? huidig.id : '', S ? S.score : 0); };
  const bij = nu => { clearTimeout(wacht); const d = Date.now() - laatst; if (nu || d > 4000) stuur(); else wacht = setTimeout(stuur, 4000 - d); };
  setInterval(() => { if (!document.hidden) stuur(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) A.weg(); else bij(true); });
  setTimeout(() => bij(true), 300);
  return { bij, weg: () => A.weg() };
})();

// ================================================================== opstartscherm
function opstarten(klaar) {
  if (instel('snel', false) && sessionStorage.getItem('w2-retro-boot')) { klaar(); return; }
  try { sessionStorage.setItem('w2-retro-boot', '1'); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); }
  const boot = document.getElementById('boot'), pre = document.getElementById('bootTekst');
  const regels = ['**** W2 KELDERCOMPUTER 64 ****', 'ROM 1.0 · 64K GEHEUGEN · OK', '', 'KLAAR.', 'LADEN "RETROKELDER"', '', 'CASSETTE ZOEKEN...', 'GEVONDEN: RETROKELDER (8 SPELLEN)', 'LADEN '];
  boot.hidden = false;
  let i = 0, c = 0, tekst = '', stop = false, balk = 0;
  const af = () => { if (stop) return; stop = true; boot.classList.add('uit'); setTimeout(() => { boot.hidden = true; boot.classList.remove('uit'); klaar(); }, 430); };
  boot.onclick = af;
  (function typ() {
    if (stop) return;
    if (i < regels.length) {
      const r = regels[i];
      if (c < r.length) { tekst += r[c++]; pre.innerHTML = esc(tekst) + '<span class="cursor"></span>'; setTimeout(typ, r.startsWith('*') ? 8 : 16); return; }
      i++; c = 0; if (i < regels.length) tekst += '\n';
      setTimeout(typ, i === 4 || i === 7 ? 280 : 90); return;
    }
    if (balk < 16) { tekst += '▓'; balk++; pre.innerHTML = esc(tekst) + '<span class="cursor"></span>'; setTimeout(typ, 55); return; }
    tekst += '\nKLAAR.\nSTART'; pre.innerHTML = esc(tekst) + '<span class="cursor"></span>';
    setTimeout(af, 650);
  })();
}

// ================================================================== titel in pixelletters, met regenboogstrepen
function titelCanvas() {
  const t = 'RETROKELDER', w = t.length * 4 + 1, h = 8, cv = document.createElement('canvas'), k = 8;
  cv.width = w * k; cv.height = h * k;
  const c = cv.getContext('2d'); c.scale(k, k);
  const kleuren = ['#ff5b6b', '#ff9b3d', '#ffd23f', '#5ee06a', '#47d7ff'];
  // schaduw: één pixel naar rechtsonder
  KN.tekst(c, t, 2, 2, '#3a1d6e', 1);
  for (let r = 0; r < 5; r++) { c.save(); c.beginPath(); c.rect(0, 1 + r, w, 1); c.clip(); KN.tekst(c, t, 1, 1, kleuren[r], 1); c.restore(); }
  return cv;
}

// ================================================================== menu
let view = 'menu', huidig = null, S = null, records = null;
function vMenu() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg> ${vanKasteel ? 'Kasteel' : 'Spellen'}</button>
      <div style="display:flex;gap:8px"><button class="ic" data-a="rang" aria-label="Kelderrecords">🏆</button><button class="ic" data-a="geluid" aria-label="Geluid">${Geluid.aan() ? '🔊' : '🔇'}</button></div></div>
    <div class="titel" id="titel"><p>De oude computer uit de kelder doet het nog. Kies een cassette.</p></div>
    <div class="carts">${SPELLEN.map(sp => {
      const mijn = A.best(sp.id), kr = A.kelderrecord(sp.id);
      return `<button class="cart" data-spel="${sp.id}" style="--k:${sp.k}"><div class="kop"></div><div class="scherm"><canvas data-voorbeeld="${sp.id}" width="${sp.b}" height="${sp.h}"></canvas></div>
        <div class="info"><b>${sp.e} ${esc(sp.naam)}</b><small>${esc(sp.zin)}</small>
        <span class="rec">${mijn ? 'JIJ ' + getal(mijn) : 'NOG GEEN RECORD'}${kr && !kr.ik ? ' · 👑 ' + getal(kr.s) : kr && kr.ik ? ' · 👑 JIJ' : ''}</span></div></button>`;
    }).join('')}</div>
    <div class="kaart klein">🏰 <b>Kasteelpunten</b>: je eigen record verbeteren levert <b>5</b> punten op, het <b>Kelderrecord</b> (de hoogste score van iedereen) verbreken <b>15</b>. Per spel één keer per dag. In Royal Lounge Castle staan de kasten in de <b>Arcadehal</b> (kelder, via de Kerker) en de oude computer kun je kopen voor je kamer.${A.speler() ? '' : ' Je hebt een speler nodig (naam + avatar): maak die in het kasteel of bij De Dagelijkse Dosis.'}</div>
    <div class="kaart"><div class="rij"><span>Opstartscherm elke keer<br><span class="d">Uit: alleen de eerste keer dat je de Retrokelder opent</span></span><button class="toggle" data-a="snel" aria-pressed="${!instel('snel', false)}"></button></div>
      <div class="rij"><span>Scanlijnen op het scherm<br><span class="d">Zoals op een oude monitor</span></span><button class="toggle" data-a="scan" aria-pressed="${instel('scan', true)}"></button></div></div>
  </div>`;
}
function voorbeelden() {
  const tc = document.getElementById('titel'); if (tc && !tc.querySelector('canvas')) tc.prepend(titelCanvas());
  document.querySelectorAll('canvas[data-voorbeeld]').forEach(cv => {
    const sp = R.SPEL[cv.dataset.voorbeeld]; if (!sp) return;
    try {
      const k = 3; cv.width = sp.b * k; cv.height = sp.h * k;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.scale(k, k);
      const s = sp.maak(12345), inv = KN.leeg();
      for (let i = 0; i < 90; i++) { if (sp.id === 'muur' && i === 2) inv.druk.a = true; else inv.druk = {}; sp.stap(s, inv); }
      sp.teken(c, s);
    } catch (e) { /* voorbeeld lukt niet: de tegel blijft leeg */ }
  });
}

// ================================================================== spel
let cv = null, ctx = null, schaal = 1, raf = 0, loopt = false, acc = 0, vorige = 0, gepauzeerd = false;
const vast = { l: false, r: false, u: false, d: false, a: false, b: false };
let drukRij = {}, sleepX = null, schuifNog = 0;      // schuifNog: vakjes die je vinger al opzij is en het blok nog niet
function vSpel() {
  const sp = huidig, kn = sp.knop;
  const pijl = { l: '◀', r: '▶', u: '▲', d: '▼' };
  let links = '';
  if (kn.stick) {
    const r = kn.stick === '2' ? ['l', 'r'] : ['u', 'l', 'r', 'd'];
    links = `<div class="stick ${kn.stick === '2' ? 'twee' : ''} vast" id="stick"><div class="plaat"></div><div class="gat"></div>${r.map(k => `<span class="p ${k}">${pijl[k]}</span>`).join('')}<div class="steel"></div><div class="bol"></div></div>`;
  } else if (kn.draai) {
    links = `<div class="draai" id="draai"><div class="plaat"></div><div class="ring">${Array.from({ length: 12 }, (_, i) => `<i style="transform:rotate(${-135 + i * 270 / 11}deg)"></i>`).join('')}</div><div class="knop"></div></div>`;
  } else {
    links = `<div class="kruis">${['u', 'l', 'r', 'd'].map(k => `<button data-k="${k}" aria-label="${k}">${pijl[k]}</button>`).join('')}<div class="mid"></div></div>`;
  }
  const knop = (k, t, klein) => `<div class="rk ${klein ? 'klein' : ''}"><div class="voet"><button data-k="${k}" aria-label="${esc(t)}">${esc(t)}</button></div><small>${esc(t)}</small></div>`;
  const rechts = (kn.b ? knop('b', kn.b, true) : '') + (kn.a ? knop('a', kn.a) : '');
  return `<div id="spel" style="--k:${sp.k}">
    <div class="balk"><button data-a="terug" aria-label="Terug">◀</button><div class="naam">${sp.e} ${esc(sp.naam)}</div><button data-a="pauze" aria-label="Pauze">⏸</button></div>
    <div class="hud"><span><i>SCORE</i><em id="h-score">0</em></span><span><i>RECORD</i><em id="h-best">${getal(A.best(sp.id))}</em></span><span><i>${sp.id === 'blokken' ? 'NIVEAU' : 'LEVENS'}</i><em id="h-lev"></em></span><span><i>${sp.id === 'blokken' ? 'RIJEN' : 'NIVEAU'}</i><em id="h-lv">1</em></span></div>
    <div class="podium" id="podium"><div class="kast ${instel('scan', true) ? 'scan' : ''}" id="kast"><canvas id="cv"></canvas></div><div class="laag" id="laag"></div></div>
    <div class="pad ${rechts ? '' : 'enkel'} ${kn.a && kn.b ? 'twee' : ''}" id="pad"><div class="links">${links}<div class="hint">${esc(kn.hint || '')}</div></div>${rechts ? `<div class="knoppen">${rechts}</div>` : ''}</div>
  </div>`;
}
function maatZetten() {
  const p = document.getElementById('podium'); if (!p || !cv) return;
  const sp = huidig, w = p.clientWidth - 12, h = p.clientHeight - 12;
  schaal = Math.max(1, Math.min(w / sp.b, h / sp.h));
  const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.ceil(schaal * dpr));
  cv.width = sp.b * k; cv.height = sp.h * k;
  cv.style.width = Math.floor(sp.b * schaal) + 'px'; cv.style.height = Math.floor(sp.h * schaal) + 'px';
  ctx = cv.getContext('2d'); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
  if (S) huidig.teken(ctx, S);
}
function openSpel(id) {
  huidig = R.SPEL[id]; if (!huidig) return;
  stopLus(); S = null; view = 'spel';
  app.innerHTML = vSpel();
  cv = document.getElementById('cv');
  koppelBediening();
  requestAnimationFrame(() => { maatZetten(); const voor = huidig.maak(4242); huidig.teken(ctx, voor); startLaag(); });
  try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) { /* oude WebView: niet erg */ }
  Kasteel.bij();
}
function laag(html) { const l = document.getElementById('laag'); if (!l) return; l.classList.remove('tel'); l.hidden = !html; l.innerHTML = html ? `<div class="doos">${html}</div>` : ''; }
function startLaag() {
  const sp = huidig, kr = A.kelderrecord(sp.id);
  laag(`<h2>${sp.e} ${esc(sp.naam)}</h2><ul>${sp.uitleg.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <p class="muted" style="font-size:14px">${A.best(sp.id) ? 'Jouw record: <b>' + getal(A.best(sp.id)) + '</b>' : 'Nog geen record.'}${kr && !kr.ik ? ' · Kelderrecord: <b>' + getal(kr.s) + '</b> (' + esc(kr.naam) + ')' : ''}</p>
    <button class="btn" data-a="start">▶ Start</button>`);
}
function start() {
  Geluid.wek();
  S = huidig.maak((Math.random() * 2 ** 32) >>> 0);
  for (const k in vast) vast[k] = false; drukRij = {}; stickAan = new Set();
  schuifNog = 0; gepauzeerd = false; hud(); huidig.teken(ctx, S); aftellen(['Klaar?', 'Start!']); Kasteel.bij();
}
function hud() {
  if (!S) return;
  const z = (id, t) => { const el = document.getElementById(id); if (el && el.textContent !== String(t)) el.textContent = t; };
  z('h-score', getal(S.score));
  z('h-best', getal(Math.max(A.best(huidig.id), S.score)));
  if (huidig.id === 'blokken') { z('h-lev', S.level); z('h-lv', S.rijen); }
  else { z('h-lev', S.levens > 0 ? '♥'.repeat(Math.min(S.levens, 6)) : '–'); z('h-lv', S.level); }
}
function tik() {
  const inv = KN.leeg();
  if (schuifNog) { drukRij[schuifNog > 0 ? 'r' : 'l'] = true; schuifNog -= Math.sign(schuifNog); }
  Object.assign(inv, vast); inv.druk = drukRij; inv.x = sleepX; drukRij = {};
  huidig.stap(S, inv);
  if (S.ev.length) { Geluid.speel(S.ev); if (S.ev.includes('boem') || S.ev.includes('plons')) tril(120); }
}
function lus(t) {
  if (!loopt) return;
  // schermen geven geen precieze tijden (16,6 of 16,9 ms): afronden op het ritme van het scherm, anders hapert het beeld af en toe
  let dt = Math.min(100, t - (vorige || t)); vorige = t;
  for (const ritme of [1000 / 60, 1000 / 120, 1000 / 90]) if (Math.abs(dt - ritme) < 1.2) { dt = ritme; break; }
  acc += dt + 1e-6;
  let n = 0;
  while (acc >= 1000 / 60 && n < 5) { tik(); acc -= 1000 / 60; n++; if (S.over) break; }
  if (n >= 5) acc = 0;
  huidig.teken(ctx, S); hud();
  if (S.over) { einde(); return; }
  raf = requestAnimationFrame(lus);
}
function startLus() { if (loopt) return; loopt = true; vorige = 0; acc = 0; raf = requestAnimationFrame(lus); }
function stopLus() { loopt = false; cancelAnimationFrame(raf); clearTimeout(telT); telt = false; }
/** Even aftellen voordat het spel (weer) loopt, zodat je duim op tijd op de knoppen ligt. Richtingen die je al geeft tellen mee. */
let telT = 0, telt = false;
function aftellen(woorden) {
  stopLus(); telt = true;
  const l = document.getElementById('laag'); if (!l) return;
  const [nu, ...rest] = woorden;
  if (nu === undefined) { delete drukRij.a; delete drukRij.b; schuifNog = 0; l.classList.remove('tel'); laag(''); startLus(); return; }
  l.hidden = false; l.classList.add('tel'); l.innerHTML = `<b>${nu}</b>`;
  telT = setTimeout(() => aftellen(rest), 480);
}
function pauze(aan) {
  if (!S || S.over || view !== 'spel') return;
  if (aan === gepauzeerd) return;
  gepauzeerd = aan;
  if (aan) { stopLus(); laag(`<h2>⏸ Pauze</h2><p class="muted">Score ${getal(S.score)}</p><div class="btnrow"><button class="btn quiet" data-a="stoppen">Stoppen</button><button class="btn" data-a="verder">Verder</button></div>`); }
  else { for (const k in vast) vast[k] = false; schuifNog = 0; aftellen(['3', '2', '1']); }
}
async function einde() {
  stopLus();
  const sp = huidig, score = S.score, r = A.klaar(sp.id, score);
  Kasteel.bij(true);
  if (r.record) tril([40, 60, 40]);
  const kop = r.top ? '👑 Kelderrecord!' : r.record ? '🎉 Nieuw record!' : 'Afgelopen';
  laag(`<h2>${kop}</h2><div class="groot">${getal(score)}</div>
    <p class="muted" style="font-size:14px">${r.record ? (r.oud ? 'Je oude record was ' + getal(r.oud) + '.' : 'Je eerste record in ' + esc(sp.naam) + '.') : 'Jouw record: ' + getal(A.best(sp.id))}${r.punten ? ' <b style="color:var(--accent)">+' + r.punten + ' kasteelpunten 🏰</b>' : ''}</p>
    <div class="mini" id="mini"><span style="text-align:center">Kelderrecords laden…</span></div>
    <div class="btnrow"><button class="btn quiet" data-a="menu">Ander spel</button><button class="btn" data-a="start">Nog een keer</button></div>`);
  if (r.record && !A.speler()) toast('Records tellen in het kasteel mee zodra je een speler hebt (naam + avatar).', 3500);
  try {
    const l = await A.ranglijst(sp.id), m = document.getElementById('mini'); if (!m) return;
    const ik = l.findIndex(x => x.ik);
    const toon = l.slice(0, 5); if (ik >= 5) toon.push(l[ik]);
    m.innerHTML = toon.length ? toon.map(x => `<div class="${x.ik ? 'ik' : ''}"><span>${l.indexOf(x) + 1}. ${esc(x.ik ? 'Jij' : x.naam)}</span><b>${getal(x.s)}</b></div>`).join('') : '<span style="text-align:center">Nog niemand op de ranglijst.</span>';
  } catch (e) { const m = document.getElementById('mini'); if (m) m.innerHTML = '<span style="text-align:center">Geen internet: de Kelderrecords komen later.</span>'; }
}

// ---------------- joystick: de bol volgt je duim binnen het gat; 2 = alleen links/rechts, 4 = één richting tegelijk, 8 = ook schuin
let stickAan = new Set();
function koppelStick() {
  const el = document.getElementById('stick'); if (!el) return;
  const kn = huidig.knop, bol = el.querySelector('.bol'), steel = el.querySelector('.steel');
  let id = null;
  const zet = (dx, dy) => {
    const R = el.clientWidth * .27, dood = R * .3;
    if (kn.stick === '2') dy = 0;
    const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    bol.style.transform = `translate(${dx}px,${dy}px)`;
    steel.style.height = Math.hypot(dx, dy) + 'px'; steel.style.transform = `rotate(${Math.atan2(-dx, dy)}rad)`;
    const nieuw = new Set();
    if (Math.hypot(dx, dy) > dood) {
      if (kn.stick === '2') nieuw.add(dx < 0 ? 'l' : 'r');
      else if (kn.stick === '4') nieuw.add(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd'));
      else { if (Math.abs(dx) > R * .4) nieuw.add(dx < 0 ? 'l' : 'r'); if (Math.abs(dy) > R * .4) nieuw.add(dy < 0 ? 'u' : 'd'); }
    }
    const map = k => kn[k] || k;   // bv. Ruimterotsen: omlaag = sprong (b)
    const aan = new Set([...nieuw].map(map));
    for (const k of aan) if (!stickAan.has(k)) { drukRij[k] = true; tril(6); }
    for (const k of new Set([...stickAan, ...aan])) vast[k] = aan.has(k);
    stickAan = aan;
  };
  // je duim mag ook naast de joystick neerkomen: dan is dat punt het midden
  let punt = null;
  const midden = e => [e.clientX - punt[0], e.clientY - punt[1]];
  const vak = document.getElementById('pad'), knoppen = vak.querySelector('.knoppen');
  vak.addEventListener('pointerdown', e => {
    if (id !== null || (knoppen && e.clientX > knoppen.getBoundingClientRect().left - 8)) return;
    Geluid.wek(); id = e.pointerId; el.classList.remove('vast');
    const r = el.getBoundingClientRect(), m = [r.left + r.width / 2, r.top + r.height / 2]; punt = Math.hypot(e.clientX - m[0], e.clientY - m[1]) < r.width / 2 ? m : [e.clientX, e.clientY];
    try { vak.setPointerCapture(id); } catch (x) { /* oude WebView: niet erg */ } zet(...midden(e)); });
  vak.addEventListener('pointermove', e => { if (e.pointerId === id) zet(...midden(e)); });
  const los = e => { if (e.pointerId !== id) return; id = null; el.classList.add('vast'); zet(0, 0); };
  vak.addEventListener('pointerup', los); vak.addEventListener('pointercancel', los);
  zet(0, 0);
}
// ---------------- draaiknop: rondjes draaien schuift het batje (zoals de paddle van vroeger)
let draaiAan = false;
function koppelDraai() {
  const el = document.getElementById('draai'); if (!el) return;
  const knop = el.querySelector('.knop');
  let id = null, hoek = 0, vorige = 0, waarde = .5;
  const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); Geluid.wek(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) { /* oude WebView: niet erg */ }
    vorige = ang(e); waarde = S && huidig.batje ? huidig.batje(S) : .5; draaiAan = true;
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const a = ang(e); let d = a - vorige; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; vorige = a;
    waarde = Math.max(0, Math.min(1, waarde + d / (1.4 * Math.PI))); hoek += d;
    knop.style.transform = `rotate(${hoek}rad)`; sleepX = waarde;
  });
  const los = e => { if (e.pointerId !== id) return; id = null; draaiAan = false; sleepX = null; };
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
}
// ---------------- bediening: knoppen (meerdere vingers, schuiven over het kruis), vegen, slepen en toetsenbord
function koppelBediening() {
  const pad = document.getElementById('pad'), vingers = new Map();
  const knopOnder = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest && el.closest('#pad [data-k]'); };
  const zet = (el, aan) => { if (!el) return; const k = el.dataset.k; if (aan && !vast[k]) drukRij[k] = true; vast[k] = aan; el.classList.toggle('in', aan); if (aan) tril(8); };
  const herbereken = () => { const aan = new Set([...vingers.values()].filter(Boolean)); pad.querySelectorAll('[data-k]').forEach(el => { const moet = aan.has(el); if (moet !== el.classList.contains('in')) zet(el, moet); }); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); Geluid.wek(); if (e.target.closest && e.target.closest('#stick, #draai')) return; vingers.set(e.pointerId, knopOnder(e)); herbereken(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ } });
  pad.addEventListener('pointermove', e => { if (!vingers.has(e.pointerId)) return; const k = knopOnder(e); if (k !== vingers.get(e.pointerId)) { vingers.set(e.pointerId, k); herbereken(); } });
  const los = e => { vingers.delete(e.pointerId); herbereken(); };
  pad.addEventListener('pointerup', los); pad.addEventListener('pointercancel', los);
  pad.addEventListener('contextmenu', e => e.preventDefault());
  koppelStick(); koppelDraai();
  // op het spelveld: vegen = richting, tikken = (bv.) draaien, slepen = batje
  const kn = huidig.knop; let veeg = null;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Geluid.wek();
    veeg = { x: e.clientX, y: e.clientY, y0: e.clientY, t: performance.now(), bewogen: false, id: e.pointerId };
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ }
    if (kn.sleep) { const r = cv.getBoundingClientRect(); sleepX = (e.clientX - r.left) / r.width; }
  });
  cv.addEventListener('pointermove', e => {
    if (!veeg || e.pointerId !== veeg.id) return;
    if (kn.sleep) { const r = cv.getBoundingClientRect(); sleepX = (e.clientX - r.left) / r.width; }
    const dx = e.clientX - veeg.x, dy = e.clientY - veeg.y;
    if (kn.blok) { blokSleep(e, dx); return; }
    if (kn.veeg && Math.hypot(dx, dy) > 22) {
      drukRij[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')] = true;
      veeg.x = e.clientX; veeg.y = e.clientY; veeg.bewogen = true;
    } else if (Math.hypot(dx, dy) > 8) veeg.bewogen = true;
  });
  /** Blokkenval: opzij slepen schuift het blok vakje voor vakje mee, langzaam omlaag slepen laat het sneller zakken. */
  function blokSleep(e, dx) {
    const vakje = kn.blok * schaal, n = Math.trunc(dx / vakje);
    if (n) { schuifNog += n; veeg.x += n * vakje; veeg.bewogen = true; }
    const omlaag = e.clientY - veeg.y0;
    if (Math.abs(omlaag) > 12) veeg.bewogen = true;
    if (omlaag > 34 && performance.now() - veeg.t > 260) { veeg.zak = true; vast.d = true; }
  }
  /** Losgelaten: een snelle veeg omlaag laat het blok in één keer vallen. */
  function blokLos(e) {
    if (veeg.zak) vast.d = false;
    else if (e.type === 'pointerup' && e.clientY - veeg.y0 > 34 && performance.now() - veeg.t <= 260) { schuifNog = 0; drukRij.b = true; }
  }
  const cvLos = e => {
    if (veeg && kn.blok) blokLos(e);
    if (veeg && !veeg.bewogen && kn.tik && e.type === 'pointerup') drukRij[kn.tik] = true;
    veeg = null; if (!draaiAan) sleepX = null;
  };
  cv.addEventListener('pointerup', cvLos); cv.addEventListener('pointercancel', cvLos);
}
const TOETS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', ' ': 'a', z: 'a', Z: 'a', x: 'b', X: 'b', Enter: 'a' };
/** Geen spel bezig: de A-knop start een nieuw potje. */
function startMetA(k, e) {
  if (k !== 'a' || e.repeat) return;
  const b = document.querySelector('#laag [data-a=start]'); if (b) b.click();
}
document.addEventListener('keydown', e => {
  if (view !== 'spel') return;
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { pauze(!gepauzeerd); return; }
  const k = TOETS[e.key]; if (!k) return;
  e.preventDefault();
  if (!S || S.over) { startMetA(k, e); return; }
  if (!e.repeat) drukRij[k] = true; vast[k] = true;
});
document.addEventListener('keyup', e => { const k = TOETS[e.key]; if (k) vast[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauze(true); });
window.addEventListener('resize', () => { if (view === 'spel') maatZetten(); });

// ================================================================== Kelderrecords (ranglijst van iedereen)
async function rangBlad(spel) {
  spel = spel || (A.instelling('rangTab')) || SPELLEN[0].id;
  let el = document.querySelector('.blad');
  if (!el) { el = document.createElement('div'); el.className = 'blad'; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-a=dicht]')) el.remove(); const t = e.target.closest('[data-tab]'); if (t) { A.instelling('rangTab', t.dataset.tab); rangBlad(t.dataset.tab); } }); }
  const kop = `<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:24px">🏆 Kelderrecords</h2><button class="btn quiet" data-a="dicht" style="min-height:40px;padding:8px 14px">Sluiten</button></div>
    <div class="tabs">${SPELLEN.map(s => `<button data-tab="${s.id}" class="${s.id === spel ? 'aan' : ''}">${s.e} ${esc(s.naam)}</button>`).join('')}</div>`;
  el.innerHTML = `<div>${kop}<div class="rang"><div><span class="nm muted">Laden…</span></div></div></div>`;
  const tab = el.querySelector('.tabs .aan'); if (tab) tab.scrollIntoView({ inline: 'center', block: 'nearest' });
  try {
    records = await A.alles();
    if (!document.body.contains(el)) return;
    const l = records[spel] || [];
    el.querySelector('.rang').innerHTML = l.length ? l.slice(0, 25).map((x, i) => `<div class="${x.ik ? 'ik' : ''}"><span class="nr">${i === 0 ? '👑' : i + 1}</span><span class="nm">${esc(x.ik ? x.naam + ' (jij)' : x.naam)}</span><span class="sc">${getal(x.s)}</span></div>`).join('')
      : '<div><span class="nm muted">Nog niemand heeft een record in dit spel. Jij de eerste?</span></div>';
  } catch (e) { el.querySelector('.rang').innerHTML = '<div><span class="nm muted">Geen internet. Je eigen record: ' + getal(A.best(spel)) + '</span></div>'; }
}

// ================================================================== schakelen en klikken
function render() {
  if (view === 'menu') { stopLus(); S = null; Kasteel.bij(); app.innerHTML = vMenu(); voorbeelden(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* oude WebView: niet erg */ } }
}
app.addEventListener('click', e => {
  const c = e.target.closest('[data-spel]'); if (c) { openSpel(c.dataset.spel); return; }
  const b = e.target.closest('[data-a]'); if (!b) return;
  switch (b.dataset.a) {
    case 'exit': W2.terug(vanKasteel ? '../kasteel/index.html#arcade' : '../index.html#spellen'); return;
    case 'menu': view = 'menu'; render(); return;
    case 'terug': if (S && !S.over && !gepauzeerd) pauze(true); else { view = 'menu'; render(); } return;
    case 'start': start(); return;
    case 'pauze': pauze(!gepauzeerd); return;
    case 'verder': pauze(false); return;
    case 'stoppen': stopLus(); gepauzeerd = false; S = null; startLaag(); return;
    case 'rang': rangBlad(); return;
    case 'geluid': { const v = !Geluid.aan(); Geluid.zet(v); b.textContent = v ? '🔊' : '🔇'; toast(v ? '🔊 Geluid aan' : '🔇 Geluid uit'); return; }
    case 'snel': { const v = !instel('snel', false); A.instelling('snel', v); b.setAttribute('aria-pressed', String(!v)); return; }
    case 'scan': { const v = !instel('scan', true); A.instelling('scan', v); b.setAttribute('aria-pressed', String(v)); return; }
  }
});
window.__w2back = function () {
  const bl = document.querySelector('.blad'); if (bl) { bl.remove(); return true; }
  if (view === 'spel') { if (S && !S.over && !gepauzeerd) { pauze(true); return true; } view = 'menu'; render(); return true; }
  return false;
};
// wat nog wacht (records van zonder internet) en de Kelderrecords voor het menu
A.inhalen().catch(() => {});
A.alles().then(r => { records = r; if (view === 'menu') { const y = window.scrollY; render(); window.scrollTo(0, y); } }).catch(() => {});
// vanuit het kasteel kom je met #<spel> meteen bij dat spel
const startId = (location.hash || '').slice(1);
if (!R.SPEL[startId]) render();
opstarten(() => { if (R.SPEL[startId]) openSpel(startId); });
