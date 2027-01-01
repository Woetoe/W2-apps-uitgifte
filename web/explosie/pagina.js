// explosie: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.EXPLOSIE, P = E.DATA.PAKKETTEN;
const KEY = 'explosie-v1';
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MODES = [
  { id: 'mix', e: '💥', naam: 'Feestmix', uitleg: 'Wie zou…? en de hete bom door elkaar' },
  { id: 'wie', e: '👉', naam: 'Wie zou…?', uitleg: 'Iedereen wijst of stemt geheim' },
  { id: 'bom', e: '🧨', naam: 'Hete bom', uitleg: 'Noem iets en geef de bom door' },
  { id: 'team', e: '⚔️', naam: 'Teamstrijd', uitleg: 'Twee teams, wie noemt er meer?' }
];

function defaults() {
  return { scherm: 'setup', settings: { namen: [], modus: 'mix', stemwijze: 'wijzen', pakketten: ['vrienden', 'gek'], lengte: 20, lont: 'normaal', teamtijd: 30,
    straf: true, geluid: true, trillen: true, eigenWie: '', eigenCat: '', volw: false, teamnamen: ['Team Lont', 'Team Kruit'] },
    gebruikt: { wie: [], cat: [], opd: [] }, game: null };
}
function load() { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { const s = Object.assign(defaults(), d); s.settings = Object.assign(defaults().settings, d.settings || {}); return s; } } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); } return null; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
let S = load() || defaults();
/* 18+ staat alleen open als Wouter dat voor deze persoon heeft aangezet (toegang.js). */
const T18 = () => window.W2Toegang || null;
const mag18 = () => !!(T18() && T18().volw());
const isKind = () => !!(T18() && T18().kind());
/** Pakketten die niet (meer) mogen eruit; een lopend potje met 18+-vragen stopt dan ook. */
function slot18() {
  if (mag18()) return;
  const mag = l => (l || []).filter(id => !(E.pakket(id) || {}).volw);
  if (S.game && mag(S.game.pakketten).length !== (S.game.pakketten || []).length) { S.game = null; S.scherm = 'setup'; }
  S.settings.pakketten = mag(S.settings.pakketten);
  if (!S.settings.pakketten.length) S.settings.pakketten = ['vrienden'];
  S.settings.volw = false;
}
slot18();
const ui = { fout: '', stand: false, stop: false, volw: false, tel: null, gewezen: [], nieuweNaam: '' };

/* ---------- Geluid en trillen ---------- */
let ac = null, sis = null;
function audio() { if (!S.settings.geluid) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
function toon(f, d, type, vol, slide) {
  const a = audio(); if (!a) return;
  try { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, a.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + d);
    g.gain.setValueAtTime(vol || .18, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { /* geluid kan niet: niet erg */ }
}
function ruis(sec) { const a = audio(), n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
function tik(snel) { toon(snel ? 1500 : 1100, .035, 'square', .09); }
function knal() {
  const a = audio(); if (!a) return;
  try {
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = ruis(1.6); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, a.currentTime); f.frequency.exponentialRampToValueAtTime(120, a.currentTime + 1.4);
    g.gain.setValueAtTime(.9, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + 1.5);
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    toon(90, 1.1, 'sine', .8, 30); toon(55, 1.3, 'triangle', .6, 25);
  } catch (e) { /* geluid kan niet: niet erg */ }
}
function sisAan() {
  const a = audio(); if (!a || sis) return;
  try { const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = ruis(2); src.loop = true; f.type = 'highpass'; f.frequency.value = 4000; g.gain.value = .035;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(); sis = src; } catch (e) { /* geluid kan niet: niet erg */ }
}
function sisUit() { try { sis && sis.stop(); } catch (e) { /* geluid kan niet: niet erg */ } sis = null; }
function tril(p) { if (!S.settings.trillen) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
let wake = null;
async function wakker() { try { if (window.W2 && W2.awake) { W2.awake(true); return; } if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { /* scherm aan houden kan niet: niet erg */ } }

/* ---------- De knal: flits, schokken en vonken ---------- */
const fx = document.getElementById('fx'), flash = document.getElementById('flash');
let deeltjes = [], fxLoop = 0;
function ontplof() {
  knal(); tril([400, 80, 200, 60, 120]);
  flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
  document.body.classList.remove('quake'); void document.body.offsetWidth; document.body.classList.add('quake');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  fx.width = w * dpr; fx.height = h * dpr;
  const cx = w / 2, cy = h * .42, kl = ['#ffd23f', '#ff6a2b', '#ff3d3d', '#fff4ea', '#ffb02e'];
  deeltjes = [];
  for (let i = 0; i < 140; i++) { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 13;
    deeltjes.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 5, k: kl[i % kl.length], t: 0, max: 40 + Math.random() * 40, rook: false }); }
  for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3;
    deeltjes.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 18 + Math.random() * 26, k: '#5a4a4f', t: 0, max: 70 + Math.random() * 30, rook: true }); }
  let ring = 0;
  cancelAnimationFrame(fxLoop);
  const c = fx.getContext('2d');
  const stap = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    ring += 16;
    if (ring < Math.max(w, h)) { c.globalAlpha = Math.max(0, 1 - ring / Math.max(w, h)); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, ring, 0, Math.PI * 2); c.stroke(); }
    let levend = 0;
    for (const p of deeltjes) {
      if (p.t++ > p.max) continue; levend++;
      p.x += p.vx; p.y += p.vy; p.vx *= p.rook ? .96 : .975; p.vy = p.vy * (p.rook ? .96 : .975) + (p.rook ? -.05 : .25);
      const f = 1 - p.t / p.max;
      c.globalAlpha = p.rook ? f * .45 : f; c.fillStyle = p.k;
      c.beginPath(); c.arc(p.x, p.y, p.rook ? p.r * (1.6 - f) : p.r * f + .5, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    if (levend) fxLoop = requestAnimationFrame(stap); else c.clearRect(0, 0, w, h);
  };
  stap();
}

/* ---------- De bom (svg) ---------- */
const LONT_PAD = 'M150 58 C170 30 205 40 210 18 C214 4 236 6 240 22';
function bomSvg(id) {
  return `<svg id="${id}" class="bomb" viewBox="0 0 260 260" role="img" aria-label="Bom met brandende lont">
    <defs><radialGradient id="bg-${id}" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#5b5560"/><stop offset=".45" stop-color="#26222b"/><stop offset="1" stop-color="#0c0a0f"/></radialGradient>
    <radialGradient id="gl-${id}"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff6a2b" stop-opacity="0"/></radialGradient></defs>
    <path d="${LONT_PAD}" fill="none" stroke="#3b2d22" stroke-width="7" stroke-linecap="round"/>
    <path id="${id}-lont" d="${LONT_PAD}" fill="none" stroke="#c9a46a" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 3"/>
    <rect x="124" y="52" width="40" height="26" rx="5" fill="#3a3540" transform="rotate(28 144 65)"/>
    <circle cx="118" cy="150" r="88" fill="url(#bg-${id})"/>
    <ellipse cx="88" cy="112" rx="26" ry="16" fill="#fff" opacity=".18" transform="rotate(-35 88 112)"/>
    <g id="${id}-vonk" transform="translate(240 22)"><circle r="26" fill="url(#gl-${id})" class="spark"/>
      <g stroke="#ffd23f" stroke-width="3" stroke-linecap="round" class="spark"><path d="M0-20v-8M0 20v8M-20 0h-8M20 0h8M-14-14l-5-5M14 14l5 5M14-14l5-5M-14 14l-5 5"/></g></g>
  </svg>`;
}
/** Zet de vonk op een deel van de lont (0 = vol, 1 = op). */
function lontStand(id, deel) {
  const pad = document.getElementById(id + '-lont'), vonk = document.getElementById(id + '-vonk'), b = document.getElementById(id);
  if (!pad || !vonk) return;
  const L = pad.getTotalLength(), over = L * (1 - Math.min(1, Math.max(0, deel)));
  pad.style.strokeDasharray = over + ' ' + L;
  const p = pad.getPointAtLength(over);
  vonk.setAttribute('transform', `translate(${p.x} ${p.y})`);
  if (b) b.setAttribute('class', 'bomb' + (deel > .85 ? ' shake3' : deel > .6 ? ' shake2' : deel > .3 ? ' shake1' : ''));
}

/* ---------- Spelverloop ---------- */
const G = () => S.game, R = () => S.game && S.game.ronde;
function opties() {
  const st = S.settings;
  return { spelers: st.namen, modus: st.modus, stemwijze: st.stemwijze, pakketten: st.pakketten, lengte: st.lengte, lont: st.lont, teamtijd: st.teamtijd, straf: st.straf,
    eigen: { wie: E.eigenUit(st.eigenWie, 'wie'), cat: E.eigenUit(st.eigenCat, 'cat') }, gebruikt: S.gebruikt };
}
function begin() {
  const o = opties(), f = E.bezwaar(o);
  if (f) { ui.fout = f; render(); return; }
  ui.fout = '';
  S.game = E.maak(o);
  if (window.W2Potje) S.game.pid = W2Potje.nieuwId();
  if (S.game.teams) S.game.teams.forEach((t, i) => { t.naam = S.settings.teamnamen[i] || t.naam; });
  audio(); wakker();
  if (S.game.modus === 'team') { S.scherm = 'teams'; save(); render(); return; }
  volgende();
}
function volgende() {
  const g = G(); stopLoop(); sisUit();
  const Rr = E.nieuweRonde(g);
  S.gebruikt = g.gebruikt;
  if (!Rr) { S.scherm = 'einde'; telPotje(g); save(); render(); toon(660, .15); setTimeout(() => toon(880, .15), 150); setTimeout(() => toon(1320, .4), 300); return; }
  ui.gewezen = [];
  S.scherm = Rr.soort === 'bom' ? 'bomstart' : Rr.soort === 'team' ? 'teamstart' : (Rr.wijze === 'geheim' ? 'geef' : 'wie');
  save(); render();
}
/** Een afgelopen potje telt als gespeeld voor de kasteelpunten (één telefoon voor iedereen: geen winnaar van deze telefoon). */
function telPotje(g) {
  if (!window.W2Potje) return;
  g.pid = g.pid || W2Potje.nieuwId();
  W2Potje.klaar('explosie', 'g', { id: g.pid });
}
function naarBoem() { stopLoop(); sisUit(); S.gebruikt = G().gebruikt; S.scherm = 'boem'; save(); render(); const r = R(); if (r.slachtoffers.length) ontplof(); else { toon(523, .12); setTimeout(() => toon(784, .25), 120); tril(60); } }

/* Aftellen bij Wie zou…? (wijzen) */
function telAf() {
  audio(); let n = 3; ui.tel = n; render(); toon(660, .12); tril(40);
  const iv = setInterval(() => {
    n--; ui.tel = n > 0 ? n : 'WIJS!'; render();
    if (n > 0) { toon(660, .12); tril(40); }
    else { clearInterval(iv); toon(990, .35, 'sawtooth', .2); tril([100, 50, 100]); setTimeout(() => { ui.tel = null; S.scherm = 'wijs'; save(); render(); }, 1100); }
  }, 800);
}

/* Lus voor de lont (Hete bom en Teamstrijd) */
let raf = 0, volgendeTik = 0;
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function loop() {
  const r = R(); if (!r || !r.eindigt) return;
  const nu = Date.now(), rest = r.eindigt - nu;
  if (r.soort === 'bom' ? bomTik(nu, rest) : teamTik(r, nu, rest)) return;
  raf = requestAnimationFrame(loop);
}
/** De hete bom: vonk op de lont, tikken (steeds sneller) en knallen. true = ontploft. */
function bomTik(nu, rest) {
  // De vonk loopt op de langste lont die kan: zo verraadt hij niet wanneer het knalt.
  const max = E.LONT[G().lont][1];
  lontStand('bom1', 1 - rest / max);
  if (nu >= volgendeTik) { const t = E.tikTussen(rest); tik(t < 200); volgendeTik = nu + t; }
  if (rest <= 0) { E.bomOntploft(G()); naarBoem(); return true; }
  return false;
}
/** Teamstrijd: tijdbalk, seconden en de laatste vijf tikken. true = tijd op. */
function teamTik(r, nu, rest) {
  const deel = 1 - rest / r.duur, f = document.getElementById('tfill'), s = document.getElementById('tsec');
  lontStand('bom2', deel);
  if (f) f.style.transform = 'scaleX(' + Math.max(0, rest / r.duur) + ')';
  if (s) s.textContent = Math.max(0, Math.ceil(rest / 1000));
  if (rest < 5000 && nu >= volgendeTik) { tik(true); tril(25); volgendeTik = nu + 1000; }
  if (rest <= 0) { teamTijdOp(); return true; }
  return false;
}
function teamTijdOp() {
  stopLoop(); sisUit(); knal(); tril([200, 60, 200]);
  const uit = E.teamKlaar(G());
  if (uit === 'wissel') { S.scherm = 'teamstart'; save(); render(); }
  else naarBoem();
}
function startBom() { audio(); wakker(); E.startLont(G(), Date.now()); volgendeTik = 0; S.scherm = 'bom'; save(); render(); sisAan(); raf = requestAnimationFrame(loop); }
function startTeam() { audio(); wakker(); const r = R(); r.eindigt = 0; E.startLont(G(), Date.now()); volgendeTik = 0; S.scherm = 'team'; save(); render(); sisAan(); raf = requestAnimationFrame(loop); }

/* ---------- Schermen ---------- */
const terug = `<a class="homelink" data-terug href="../index.html"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Spellen</a>`;
function topBar() {
  const g = G();
  return `<div class="top"><span class="rnd">Ronde ${g.rondeNr}${g.lengte ? ' van ' + g.lengte : ''}</span>
    <button class="pill" data-a="stand">Stand</button><button class="pill" data-a="stop">Stoppen</button></div>`;
}
const naam = i => esc(G().spelers[i].naam);
function vSetup() {
  const st = S.settings, n = st.namen.length;
  const totaal = soort => E.vragen(st.pakketten, { wie: E.eigenUit(st.eigenWie, 'wie'), cat: E.eigenUit(st.eigenCat, 'cat') }, soort).length;
  const toonStem = st.modus === 'wie' || st.modus === 'mix', toonLont = st.modus === 'bom' || st.modus === 'mix', toonTeam = st.modus === 'team';
  return `<div class="wrap">${terug}
  <div class="logo"><div><h1>EXPLOSIE</h1><p>Eén telefoon, een tikkende bom en vragen over elkaar. Wie het minst ontploft, wint.</p></div>${bomSvg('logo')}</div>

  <section class="panel"><span class="label">Spelers (${n})</span>
    <div class="addrow"><input id="nieuw" maxlength="20" placeholder="Naam" autocomplete="off" enterkeyhint="done" aria-label="Naam van een speler">
      <button class="btn small" data-a="erbij" style="width:auto;padding-inline:18px">Erbij</button></div>
    ${n ? `<div class="players">${st.namen.map((x, i) => `<div class="prow"><span class="n">${i + 1}</span><b>${esc(x)}</b>
      <button class="ib" data-a="omhoog" data-i="${i}" ${i ? '' : 'disabled'} aria-label="${esc(x)} omhoog">↑</button>
      <button class="ib" data-a="weg" data-i="${i}" aria-label="${esc(x)} weghalen">×</button></div>`).join('')}</div>` : ''}
    <span class="small">Zet de namen in de volgorde waarin jullie in de kring zitten. De bom gaat die kant op rond.</span>
  </section>

  <section class="panel"><span class="label">Spelvorm</span>
    <div class="modes">${MODES.map(m => `<button class="mode" data-a="modus" data-v="${m.id}" aria-pressed="${st.modus === m.id}"><span class="e">${m.e}</span><b>${m.naam}</b><span>${m.uitleg}</span></button>`).join('')}</div>
  </section>

  ${toonStem ? `<section class="panel"><span class="label">Wie zou…? spelen met</span>
    <div class="seg"><button data-a="stem" data-v="wijzen" aria-pressed="${st.stemwijze === 'wijzen'}">👉 Wijzen</button><button data-a="stem" data-v="geheim" aria-pressed="${st.stemwijze === 'geheim'}">🤫 Geheim stemmen</button></div>
    <span class="small">${st.stemwijze === 'geheim' ? 'De telefoon gaat rond en iedereen tikt stiekem een naam aan.' : 'Na 3, 2, 1 wijst iedereen tegelijk iemand aan.'}</span></section>` : ''}

  <section class="panel"><span class="label">Vragen</span>
    <div class="chips">${P.filter(p => !p.volw || !isKind()).map(p => `<button class="chip" data-a="pakket" data-v="${p.id}" aria-pressed="${st.pakketten.includes(p.id)}">${p.volw && !mag18() ? '🔒' : p.emoji} ${esc(p.naam)}</button>`).join('')}</div>
    <span class="small">${totaal('wie')} Wie zou…?-vragen en ${totaal('cat')} categorieën gekozen. Vragen komen pas terug als ze allemaal geweest zijn.</span>
  </section>

  <section class="panel"><span class="label">Aantal rondes</span>
    <div class="seg">${[[10, '10'], [20, '20'], [30, '30'], [0, '∞']].map(([v, l]) => `<button data-a="lengte" data-v="${v}" aria-pressed="${st.lengte === v}">${l}</button>`).join('')}</div></section>
  ${toonLont ? `<section class="panel"><span class="label">Lont van de hete bom</span>
    <div class="seg">${[['kort', 'Kort'], ['normaal', 'Normaal'], ['lang', 'Lang']].map(([v, l]) => `<button data-a="lont" data-v="${v}" aria-pressed="${st.lont === v}">${l}</button>`).join('')}</div>
    <span class="small">${E.LONT[st.lont][0] / 1000} tot ${E.LONT[st.lont][1] / 1000} seconden. Hoe lang precies weet niemand.</span></section>` : ''}
  ${toonTeam ? `<section class="panel"><span class="label">Tijd per team</span>
    <div class="seg">${E.TEAMTIJD.map(v => `<button data-a="teamtijd" data-v="${v}" aria-pressed="${st.teamtijd === v}">${v} sec</button>`).join('')}</div></section>` : ''}

  <section class="panel">
    <div class="row"><div><b>Opdracht bij ontploffen</b><div class="d">Wie ontploft, krijgt een kleine opdracht</div></div><button class="toggle" data-a="straf" aria-pressed="${st.straf}" aria-label="Opdracht bij ontploffen"></button></div>
    <div class="row"><div><b>Geluid</b><div class="d">Tikken, sissende lont en de knal</div></div><button class="toggle" data-a="geluid" aria-pressed="${st.geluid}" aria-label="Geluid"></button></div>
    <div class="row"><div><b>Trillen</b></div><button class="toggle" data-a="trillen" aria-pressed="${st.trillen}" aria-label="Trillen"></button></div>
  </section>

  <details><summary>Eigen vragen</summary><div class="inner">
    <span>Eén per regel, blijft bewaard op deze telefoon. Ze komen tussen de gekozen vragen.</span>
    <b style="color:var(--chalk)">Wie zou…?</b><textarea data-in="eigenWie" placeholder="Wie zou het eerst bij oma aan de koekjes zitten?&#10;zou als eerste in slaap vallen op de bank">${esc(st.eigenWie)}</textarea>
    <b style="color:var(--chalk)">Categorieën</b><textarea data-in="eigenCat" placeholder="Noem een collega&#10;Noem een judoworp">${esc(st.eigenCat)}</textarea></div></details>

  <details><summary>Spelregels</summary><div class="inner"><ul>
    <li><b>Wie zou…?</b> De vraag staat op het scherm. Na 3, 2, 1 wijst iedereen tegelijk de persoon aan die het best past. Wie de meeste vingers krijgt, ontploft. Bij geheim stemmen gaat de telefoon rond en ziet niemand wie wat koos.</li>
    <li><b>Hete bom.</b> Er staat een categorie, bijvoorbeeld "Noem een kaassoort". Wie de telefoon heeft, noemt er een en tikt <i>Door!</i>. Niets bedenken of iets dubbel noemen? Dan houd je de bom. Hoe lang de lont is, weet niemand; je hoort alleen het tikken sneller gaan.</li>
    <li><b>Teamstrijd.</b> Twee teams krijgen dezelfde categorie. Noem samen zo veel mogelijk voor de lont op is; iemand van het andere team telt mee met +1. Het team met minder ontploft.</li>
    <li>Wie aan het eind het minst ontploft is, is <b>Bomvrij</b>. Wie het vaakst ontplofte, is het <b>Kruitvat</b>.</li>${window.W2Potje ? '<li>Elk uitgespeeld potje telt als gespeeld potje voor je kasteelpunten in Royal Lounge Castle.</li>' : ''}</ul></div></details>

  ${ui.fout ? `<div class="err" role="alert">${esc(ui.fout)}</div>` : ''}
  <div class="dock"><button class="btn" data-a="begin">Steek de lont aan</button></div></div>`;
}
function vTeams() {
  const g = G();
  return `<div class="wrap">${terug}<h2 style="font-size:32px">Teams</h2>
    <p class="small">Tik op een teamnaam om hem te veranderen. Niet eerlijk? Hussel nog een keer.</p>
    <div class="teams">${g.teams.map((t, i) => `<div class="team"><input data-in="teamnaam" data-i="${i}" value="${esc(t.naam)}" maxlength="18" aria-label="Naam team ${i + 1}">
      <ul>${t.leden.map(l => `<li>${naam(l)}</li>`).join('')}</ul></div>`).join('')}</div>
    <button class="btn ghost" data-a="hussel">🔀 Hussel de teams</button>
    <div class="dock"><button class="btn" data-a="volgende">Begin de strijd</button></div></div>`;
}
function vraagKaart(kop, tekst) { return `<div class="card"><div class="k">${esc(kop)}</div><div class="q">${esc(tekst)}</div></div>`; }
function vWie() {
  const r = R();
  return `<div class="wrap">${topBar()}<span class="tag">👉 Wie zou…?</span>${vraagKaart('Lees hardop voor', r.vraag)}
    <p class="small" style="text-align:center">Denk na, maar zeg nog niets. Bij "Wijs!" wijst iedereen tegelijk.</p>
    <div class="dock"><button class="btn" data-a="telaf">3, 2, 1… wijzen!</button></div></div>`;
}
function vWijs() {
  const r = R(), g = G();
  return `<div class="wrap">${topBar()}<div class="card"><div class="k">${esc(r.vraag)}</div><div class="q" style="font-size:22px">Wie kreeg de meeste vingers?</div></div>
    <div class="pick">${g.spelers.map((s, i) => `<button data-a="wijs" data-i="${i}" aria-pressed="${ui.gewezen.includes(i)}">${esc(s.naam)}</button>`).join('')}</div>
    <p class="small" style="text-align:center">Gelijkspel? Tik ze allemaal aan, dan ontploffen ze samen.</p>
    <div class="dock"><button class="btn" data-a="wijsklaar">${ui.gewezen.length ? 'Boem!' : 'Niemand, door'}</button></div></div>`;
}
function vGeef() {
  const r = R(), g = G();
  if (r.kiezer >= g.spelers.length) return `<div class="wrap">${topBar()}<div class="center" style="margin-top:12vh"><span class="label">Iedereen heeft gestemd</span>
    <h2 style="font-size:36px">Leg de telefoon in het midden</h2><p class="small">Lees de vraag nog één keer voor. Dan de onthulling…</p></div>
    ${vraagKaart('De vraag was', r.vraag)}<div class="dock"><button class="btn" data-a="onthul">Onthul de stemmen</button></div></div>`;
  return `<div class="wrap">${topBar()}<div class="center" style="margin-top:14vh"><span class="label">Geef de telefoon aan</span>
    <div class="big-name">${naam(r.kiezer)}</div><p class="small">Stem ${r.kiezer + 1} van ${g.spelers.length}. De rest kijkt niet mee.</p></div>
    <div class="dock"><button class="btn" data-a="ikben">Ik ben ${naam(r.kiezer)}</button></div></div>`;
}
function vStem() {
  const r = R(), g = G();
  return `<div class="wrap"><span class="tag">🤫 Geheim stemmen · ${naam(r.kiezer)}</span>${vraagKaart('Kies stiekem', r.vraag)}
    <div class="pick">${g.spelers.map((s, i) => i === r.kiezer ? '' : `<button data-a="stemop" data-i="${i}">${esc(s.naam)}</button>`).join('')}</div></div>`;
}
function vBomStart() {
  const r = R();
  return `<div class="wrap">${topBar()}<span class="tag bom">🧨 Hete bom</span>${vraagKaart('Categorie', r.vraag)}
    <div class="center"><span class="label">Wie begint</span><div class="big-name">${naam(r.houder)}</div>
    <p class="small">Noem iets, tik op Door! en geef de telefoon aan ${naam((r.houder + 1) % G().spelers.length)}.</p></div>
    <div class="dock"><button class="btn" data-a="aansteken">🔥 Steek de lont aan</button></div></div>`;
}
function vBom() {
  const r = R();
  return `<div class="wrap" style="gap:12px"><div class="catline">${esc(r.vraag)}</div>${bomSvg('bom1')}
    <div class="center"><span class="label">De bom is bij</span><div class="holder" id="houder">${naam(r.houder)}</div></div>
    <div class="dock"><button class="btn door" data-a="door">Door! ➜</button></div></div>`;
}
function vTeamStart() {
  const r = R(), g = G(), t = g.teams[r.beurt], tweede = r.gedaan[1 - r.beurt];
  return `<div class="wrap">${topBar()}<span class="tag team">⚔️ Teamstrijd</span>
    <div class="center"><span class="label">${tweede ? 'Nu het andere team' : 'Aan de beurt'}</span><div class="big-name">${esc(t.naam)}</div>
    <p class="small">${t.leden.map(naam).join(', ')}</p>
    ${tweede ? `<p>${esc(g.teams[1 - r.beurt].naam)} haalde <b>${r.score[1 - r.beurt]}</b>. Kunnen jullie dat verslaan?</p>` : ''}</div>
    ${tweede ? vraagKaart('Dezelfde categorie', r.vraag) : `<p class="small" style="text-align:center">De categorie zie je zodra de lont brandt. Geef de telefoon aan iemand van ${esc(g.teams[1 - r.beurt].naam)}: die telt met +1.</p>`}
    <div class="dock"><button class="btn" data-a="teamgo">🔥 Start ${g.teamtijd} seconden</button></div></div>`;
}
function vTeam() {
  const r = R(), g = G();
  return `<div class="wrap" style="gap:12px"><div class="row" style="display:flex;justify-content:space-between"><span class="label">${esc(g.teams[r.beurt].naam)}</span><span class="label"><span id="tsec">${g.teamtijd}</span> sec</span></div>
    <div class="bar"><i id="tfill"></i></div>
    <div class="catline">${esc(r.vraag)}</div>
    <div class="teamgrid">${bomSvg('bom2')}<div><div class="score" id="tscore">${r.score[r.beurt]}</div><div class="small" style="text-align:center">goed</div></div></div>
    <div class="dock"><button class="btn door" data-a="plus">+1 Goed!</button><button class="btn ghost small" data-a="min">−1 (toch fout)</button></div></div>`;
}
function stand(markeer) {
  const g = G();
  if (g.modus === 'team') return `<div class="tally">${g.teams.map((t, i) => `<div class="${markeer && markeer.includes(i) ? 'hit' : ''}"><span>${esc(t.naam)}</span><span>${'💥'.repeat(Math.min(t.boem, 12)) || '—'}${t.boem > 12 ? ' ' + t.boem : ''}</span></div>`).join('')}</div>`;
  return `<div class="tally">${g.spelers.map((s, i) => `<div class="${markeer && markeer.includes(i) ? 'hit' : ''}"><span>${esc(s.naam)}</span><span>${'💥'.repeat(Math.min(s.boem, 12)) || '—'}${s.boem > 12 ? ' ' + s.boem : ''}</span></div>`).join('')}</div>`;
}
/** Onder de BOEM: de stemmen, de teamscore of hoe vaak de bom doorging. */
function boemExtra(r, g, wie) {
  if (r.soort === 'wie' && r.telling) {
    const m = Math.max(1, ...r.telling);
    return `<div class="tally votes">${g.spelers.map((s, i) => ({ s, i, n: r.telling[i] })).sort((a, b) => b.n - a.n).map(x => `<div class="${wie.includes(x.i) ? 'hit' : ''}"><i style="transform:scaleX(${x.n / m})"></i><span>${esc(x.s.naam)}</span><span>${x.n} ${x.n === 1 ? 'stem' : 'stemmen'}</span></div>`).join('')}</div>`;
  }
  if (r.soort === 'team') return `<div class="vs"><div class="${wie.includes(0) ? 'lost' : ''}"><span class="small">${esc(g.teams[0].naam)}</span><b>${r.score[0]}</b></div><span class="small">tegen</span><div class="${wie.includes(1) ? 'lost' : ''}"><span class="small">${esc(g.teams[1].naam)}</span><b>${r.score[1]}</b></div></div>`;
  if (r.soort === 'bom') return `<p class="small" style="text-align:center">De bom ging ${r.door} keer door.</p>`;
  return '';
}
function vBoem() {
  const r = R(), g = G(), wie = r.slachtoffers, einde = E.klaar(g);
  const namen = r.soort === 'team' ? wie.map(t => esc(g.teams[t].naam)) : wie.map(naam);
  const extra = boemExtra(r, g, wie);
  return `<div class="wrap">${topBar()}
    ${wie.length ? `<div class="boem">BOEM!</div><div class="victims">${namen.join(' &amp; ')}</div>` : `<div class="boem calm">Gelijk!</div><div class="victims" style="font-size:22px">Niemand ontploft</div>`}
    <p class="small" style="text-align:center">${esc(r.vraag)}</p>
    ${extra}
    ${r.opdracht ? `<div class="task"><span class="k">Opdracht voor ${namen.join(' en ')}</span><p>${esc(r.opdracht)}</p></div>` : ''}
    <span class="label">Stand</span>${stand(wie)}
    <div class="dock"><button class="btn" data-a="volgende">${einde ? 'Bekijk de uitslag' : 'Volgende ronde'}</button></div></div>`;
}
function vEinde() {
  const g = G(), rl = E.ranglijst(g);
  const winnaars = rl.filter(x => x.plek === 1).map(x => esc(x.naam));
  return `<div class="wrap"><div class="center" style="margin-top:4vh">${bomSvg('eind')}<span class="label">Bomvrij</span>
    <h2 style="font-size:40px;color:var(--spark)">${winnaars.join(' &amp; ')}</h2><span class="small">na ${g.rondeNr} rondes</span></div>
    <div class="rank">${rl.map(x => `<div><b>${x.plek}</b><span>${esc(x.naam)}${x.titel ? `<em class="${x.titel === 'Kruitvat' ? 'kv' : ''}">${x.titel}</em>` : ''}</span><span>${'💥'.repeat(Math.min(x.boem, 10)) || '—'}${x.boem > 10 ? ' ' + x.boem : ''}</span></div>`).join('')}</div>
    <div class="dock"><button class="btn" data-a="opnieuw">Nog een potje</button><button class="btn ghost" data-a="naarsetup">Spelers en instellingen</button></div></div>`;
}
/** Het blad met de stand, en tussen twee rondes iemand erbij of eraf. */
function standBlad() {
  const g = G(), tussen = !g.ronde || g.ronde.klaar;
  return `<div class="overlay" data-a="dicht"><div class="sheet" data-blijf><div class="sheet-head"><h2>Stand</h2><button class="pill" data-a="dicht">Sluiten</button></div>
      ${stand()}
      ${tussen && g.modus !== 'team' ? `<span class="label">Iemand erbij of weg</span>
        <div class="addrow"><input id="laat" maxlength="20" placeholder="Naam" autocomplete="off" aria-label="Naam van een nieuwe speler"><button class="btn small" data-a="laatbij" style="width:auto;padding-inline:18px">Erbij</button></div>
        <div class="players">${g.spelers.map((s, i) => `<div class="prow" style="grid-template-columns:28px 1fr 40px"><span class="n">${i + 1}</span><b>${esc(s.naam)}</b><button class="ib" data-a="laatweg" data-i="${i}" aria-label="${esc(s.naam)} stopt">×</button></div>`).join('')}</div>` : ''}
      ${!tussen ? '<p class="small">Meedoen of stoppen kan tussen twee rondes.</p>' : ''}</div></div>`;
}
function overlays() {
  let o = '';
  if (ui.tel != null) o += `<div class="full"><div class="count ${typeof ui.tel === 'string' ? 'go' : ''}" aria-live="assertive">${ui.tel}</div></div>`;
  if (ui.stand && S.game) o += standBlad();
  if (ui.stop) o += `<div class="overlay"><div class="sheet"><h2>Spel stoppen?</h2><p class="small">De stand gaat verloren. Spelers en instellingen blijven bewaard.</p>
    <div class="btns"><button class="btn ghost" data-a="stopnee">Doorspelen</button><button class="btn" data-a="stopja">Stoppen</button></div></div></div>`;
  if (ui.volw && !mag18()) return o + `<div class="overlay"><div class="sheet"><h2>🔒 Pikant 18+</h2><p>Dit pakket gaat open als Wouter 18+ voor jou heeft aangezet. ${T18() && T18().soort() !== 'geen' ? 'Je bent al aangemeld: vraag het hem even.' : 'Maak eerst je speler (naam en avatar), dan ben je aangemeld.'}</p>
    <div class="btns"><button class="btn ghost" data-a="volwnee">Sluiten</button><a class="btn" style="text-align:center;text-decoration:none" href="../speler/index.html?terug=${encodeURIComponent('../explosie/index.html')}">Mijn account</a></div></div></div>`;
  if (ui.volw) o += `<div class="overlay"><div class="sheet"><h2>🌶️ Pikant 18+</h2><p>Ondeugende vragen en opdrachten, niets grofs. Alleen bedoeld als iedereen in de groep 18 jaar of ouder is.</p>
    <div class="btns"><button class="btn ghost" data-a="volwnee">Liever niet</button><button class="btn" data-a="volwja">Iedereen is 18+</button></div></div></div>`;
  return o;
}
let vorig = null;
function render() {
  if (S.scherm !== vorig) { vorig = S.scherm; try { window.scrollTo(0, 0); } catch (e) { /* oude WebView: niet erg */ } }
  if (!S.game && S.scherm !== 'setup') S.scherm = 'setup';
  const v = { setup: vSetup, teams: vTeams, wie: vWie, wijs: vWijs, geef: vGeef, stem: vStem, bomstart: vBomStart, bom: vBom, teamstart: vTeamStart, team: vTeam, boem: vBoem, einde: vEinde }[S.scherm] || vSetup;
  app.innerHTML = v() + overlays();
  if (S.scherm === 'setup') lontStand('logo', .25);
  if (S.scherm === 'einde') lontStand('eind', 1);
}

/* ---------- Invoer ---------- */
function voegToe(inp, lijst) {
  const v = (inp && inp.value || '').trim(); if (!v) return false;
  const n = E.schoonNamen(lijst.concat([v]));
  if (n.length > lijst.length) { lijst.push(n[n.length - 1]); return true; }
  return false;
}
/** Wat elke knop (data-a) doet. knop = { el, a, st, g, r, i }; true = al klaar (dan niet opslaan en opnieuw tekenen). */
const KNOP = {
  erbij(knop) { const { st } = knop; const inp = document.getElementById('nieuw'); if (st.namen.length >= E.MAX_SPELERS) { ui.fout = 'Meer dan ' + E.MAX_SPELERS + ' spelers kan niet.'; return; } if (voegToe(inp, st.namen)) { ui.fout = ''; save(); render(); const n = document.getElementById('nieuw'); n && n.focus(); return true; } },
  weg(knop) { const { st, i } = knop; st.namen.splice(i, 1); },
  omhoog(knop) { const { st, i } = knop; if (i > 0) [st.namen[i - 1], st.namen[i]] = [st.namen[i], st.namen[i - 1]]; },
  modus(knop) { const { el, st } = knop; st.modus = el.dataset.v; ui.fout = ''; },
  stem(knop) { const { el, st } = knop; st.stemwijze = el.dataset.v; },
  pakket(knop) { const { el, st } = knop; const v = el.dataset.v; if (st.pakketten.includes(v)) st.pakketten = st.pakketten.filter(x => x !== v); else if (E.pakket(v).volw && (!st.volw || !mag18())) { ui.volw = true; return; } else st.pakketten.push(v); },
  volwja(knop) { if (!mag18()) return; const { st } = knop; st.volw = true; ui.volw = false; if (!st.pakketten.includes('pikant')) st.pakketten.push('pikant'); },
  volwnee() { ui.volw = false; },
  lengte(knop) { const { el, st } = knop; st.lengte = +el.dataset.v; },
  lont(knop) { const { el, st } = knop; st.lont = el.dataset.v; },
  teamtijd(knop) { const { el, st } = knop; st.teamtijd = +el.dataset.v; },
  straf(knop) { const { a, st } = knop; st[a] = !st[a]; if (a === 'geluid' && st.geluid) toon(660, .1); if (a === 'trillen') tril(40); },
  geluid(knop) { return KNOP.straf(knop); },
  trillen(knop) { return KNOP.straf(knop); },
  begin() { begin(); return true; },
  hussel(knop) { const { g } = knop; E.verdeelTeams(g); toon(500 + Math.random() * 300, .08, 'triangle'); },
  volgende() { volgende(); return true; },
  telaf() { telAf(); return true; },
  wijs(knop) { const { i } = knop; const k = ui.gewezen.indexOf(i); if (k >= 0) ui.gewezen.splice(k, 1); else { ui.gewezen.push(i); toon(520, .06, 'triangle'); tril(20); } },
  wijsklaar(knop) { const { g } = knop; E.wieKlaar(g, ui.gewezen); naarBoem(); return true; },
  ikben() { S.scherm = 'stem'; },
  stemop(knop) { const { g, i } = knop; if (E.stem(g, i)) { toon(700, .06, 'triangle'); tril(25); S.scherm = 'geef'; } },
  onthul(knop) { const { g } = knop; E.wieKlaar(g); naarBoem(); return true; },
  aansteken() { startBom(); return true; },
  door(knop) { const { g, r } = knop; if (r && r.soort === 'bom' && !r.klaar && S.scherm === 'bom') { E.door(g); toon(880, .05, 'triangle', .12); tril(30); save(); const h = document.getElementById('houder'); if (h) h.textContent = g.spelers[r.houder].naam; } return true; },
  teamgo() { startTeam(); return true; },
  plus(knop) { const { a, g, r } = knop; if (r && r.soort === 'team' && S.scherm === 'team') { E.teamPunt(g, a === 'plus' ? 1 : -1); if (a === 'plus') { toon(600 + r.score[r.beurt] * 25, .07, 'triangle'); tril(20); } save(); const s = document.getElementById('tscore'); if (s) s.textContent = r.score[r.beurt]; } return true; },
  min(knop) { return KNOP.plus(knop); },
  stand() { ui.stand = true; },
  dicht() { ui.stand = false; },
  laatbij(knop) { const { g } = knop; const inp = document.getElementById('laat'), v = (inp && inp.value || '').trim(); if (v) E.spelerErbij(g, v); },
  laatweg(knop) { const { g, i } = knop; if (!E.spelerWeg(g, i)) { alert(E.MODI[g.modus].naam + ' kan niet met minder dan ' + E.MODI[g.modus].min + ' spelers.'); } },
  stop() { ui.stop = true; },
  stopnee() { ui.stop = false; },
  stopja() { ui.stop = false; stopLoop(); sisUit(); S.game = null; S.scherm = 'setup'; },
  opnieuw() { S.game = null; begin(); return true; },
  naarsetup() { S.game = null; S.scherm = 'setup'; }
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'dicht' && e.target.closest('[data-blijf]') && !e.target.closest('.pill')) return;
  const a = el.dataset.a, st = S.settings, g = G(), r = R(), i = +el.dataset.i;
  const doe = KNOP[a];
  if (doe && doe({ el, a, st, g, r, i })) return;
  save(); render();
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'nieuw') { e.preventDefault(); app.querySelector('[data-a="erbij"]').click(); }
  if (e.target.id === 'laat') { e.preventDefault(); app.querySelector('[data-a="laatbij"]').click(); }
});
app.addEventListener('input', e => {
  const el = e.target, k = el.dataset.in;
  if (k === 'eigenWie' || k === 'eigenCat') { S.settings[k] = el.value; save(); }
  if (k === 'teamnaam' && S.game) { const v = el.value.trim() || ('Team ' + (+el.dataset.i + 1)); S.game.teams[+el.dataset.i].naam = v; S.settings.teamnamen[+el.dataset.i] = v; save(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.game) wakker(); });

/* ---------- Start ---------- */
/** Herladen tijdens een brandende lont: de tijd liep door. Midden in het geheim stemmen: opnieuw beginnen bij doorgeven. */
function tijdLiepDoor(r) {
  const op = Date.now() >= r.eindigt;
  if (S.scherm === 'bom' && op) { E.bomOntploft(S.game); S.scherm = 'boem'; }
  if (S.scherm === 'team' && op) { const u = E.teamKlaar(S.game); S.scherm = u === 'wissel' ? 'teamstart' : 'boem'; }
  if (S.scherm === 'stem') S.scherm = 'geef';
}
function boot(data) {
  if (data && data.S) S = data.S;
  const r = R();
  if (r) tijdLiepDoor(r);
  save(); render();
  if (S.scherm === 'bom' || S.scherm === 'team') { volgendeTik = 0; raf = requestAnimationFrame(loop); }
  if (S.game) wakker();
}
const hot = (window.claude || {}).hot || {};
if (hot.snapshot) hot.snapshot(() => ({ S }));
if (hot.ready) hot.ready(boot); else boot(hot.data ?? {});
})();
