// infiltrant: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.INFILTRANT, P = E.DATA.PAKKETTEN;
const KEY = 'infiltrant-v1';
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Lange woorden kleiner, zodat ze niet midden in het woord afbreken. */
const maat = w => { const n = String(w || '').length; return n > 13 ? 'xl' : n > 10 ? 'l' : n > 7 ? 'm' : ''; };
const ROLINFO = {
  burger: { e: '👤', naam: 'Burger', zin: 'Onschuldig. Helaas.' },
  infiltrant: { e: '🕵️', naam: 'Infiltrant', zin: 'Betrapt!' },
  blanco: { e: '?', naam: 'Blanco', zin: 'Had geen woord. Nu nog één kans…' }
};

function defaults() {
  return { scherm: 'setup', settings: { namen: [], auto: true, inf: 1, blanco: 0, stemwijze: 'wijzen', pakketten: ['alledaags', 'eten', 'dieren', 'nederland'],
    weetRol: false, geluid: true, trillen: true, eigen: '' }, gebruikt: [], stand: {}, potjes: 0, game: null };
}
function load() { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { const s = Object.assign(defaults(), d); s.settings = Object.assign(defaults().settings, d.settings || {}); return s; } } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); } return null; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
let S = load() || defaults();
const ui = { dicht: false, fout: '', menu: false, stop: false, nul: false, tel: null, keus: -1, gezien: false, herzien: null, gokFout: '' };

/* ---------- Geluid en trillen ---------- */
let ac = null;
function audio() { if (!S.settings.geluid) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
function toon(f, d, type, vol, slide) {
  const a = audio(); if (!a) return;
  try { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, a.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + d);
    g.gain.setValueAtTime(vol || .16, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { /* geluid kan niet: niet erg */ }
}
const later = (ms, f) => setTimeout(f, ms);
function roffel() { for (let k = 0; k < 10; k++) later(k * 110, () => toon(140 + k * 6, .07, 'triangle', .14)); }
function deuntje(rol) {
  if (rol === 'infiltrant' || rol === 'blanco') { toon(392, .14, 'square', .1); later(150, () => toon(523, .14, 'square', .1)); later(300, () => toon(784, .4, 'square', .1)); }
  else { toon(330, .3, 'sawtooth', .1, 200); later(260, () => toon(220, .5, 'sawtooth', .1, 140)); }
}
function fanfare() { [523, 659, 784, 1047].forEach((f, k) => later(k * 140, () => toon(f, k === 3 ? .5 : .15, 'triangle', .16))); }
function tril(p) { if (!S.settings.trillen) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
let wake = null;
async function wakker() { try { if (window.W2 && W2.awake) { W2.awake(true); return; } if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { /* scherm aan houden kan niet: niet erg */ } }

/* ---------- Tekeningen ---------- */
function spionSvg(cls) {
  return `<svg class="${cls || 'spion'}" viewBox="0 0 120 110" aria-hidden="true">
    <path d="M60 2 L104 92 H16 Z" fill="#ffc23d" opacity=".12"/>
    <ellipse cx="60" cy="58" rx="50" ry="11" fill="#1c2238"/>
    <path d="M30 57 C30 30 38 18 60 18 C82 18 90 30 90 57 Z" fill="#232a44"/>
    <path d="M44 22 C52 30 68 30 76 22" fill="none" stroke="#151a2c" stroke-width="5" stroke-linecap="round"/>
    <rect x="30" y="45" width="60" height="9" fill="#e0463b"/>
    <path d="M24 74 H96" stroke="#0c1120" stroke-width="3"/>
    <rect x="32" y="68" width="24" height="15" rx="6" fill="#0c1120"/><rect x="64" y="68" width="24" height="15" rx="6" fill="#0c1120"/>
    <path d="M56 72 H64" stroke="#0c1120" stroke-width="4"/>
    <path d="M37 71 l6 0" stroke="#ffc23d" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><path d="M69 71 l6 0" stroke="#ffc23d" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
    <path d="M44 96 C52 101 68 101 76 96" fill="none" stroke="#9aa6c4" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  </svg>`;
}

/* ---------- Instellingen ---------- */
function aantallen() {
  const st = S.settings, n = Math.max(E.MIN_SPELERS, st.namen.length), max = E.maxTegen(n);
  if (st.auto) return E.aanbevolen(n);
  const inf = Math.min(Math.max(0, st.inf | 0), max), blanco = Math.min(Math.max(0, st.blanco | 0), max - inf);
  return { inf, blanco };
}
function opties() {
  const st = S.settings, a = aantallen();
  return { spelers: st.namen, inf: a.inf, blanco: a.blanco, pakketten: st.pakketten, eigen: E.eigenUit(st.eigen), weetRol: st.weetRol, stemwijze: st.stemwijze, gebruikt: S.gebruikt };
}

/* ---------- Spelverloop ---------- */
const G = () => S.game;
const naam = i => esc(G().spelers[i].naam);
function begin() {
  const o = opties(), f = E.bezwaar(o);
  if (f) { ui.fout = f; render(); return; }
  ui.fout = '';
  S.game = E.maak(o);
  if (window.W2Potje) S.game.pid = W2Potje.nieuwId();
  S.gebruikt = S.game.gebruikt;
  audio(); wakker();
  ui.gezien = false;
  S.scherm = 'geef'; save(); render();
}
/** Scherm dat bij de fase van het potje hoort. */
const FASE_SCHERM = { delen: 'geef', beschrijf: 'beschrijf', onthul: 'onthul', gok: 'gok' };
function naarFase() {
  const g = G();
  ui.keus = -1; ui.gokFout = '';
  const scherm = schermVoor(g);
  if (scherm) S.scherm = scherm;
  save(); render();
}
/** Het scherm bij de fase van het potje (null: blijven waar je bent). */
function schermVoor(g) {
  if (!g) return 'setup';
  if (g.fase === 'stem') return g.stemwijze === 'geheim' ? (E.allesGestemd(g) ? 'uitslag' : 'stemgeef') : 'stem';
  if (g.fase === 'klaar') { telPotje(g); return 'klaar'; }
  return Object.prototype.hasOwnProperty.call(FASE_SCHERM, g.fase) ? FASE_SCHERM[g.fase] : null;
}
/** Een afgelopen potje één keer meetellen in de stand, met fanfare. */
function telPotje(g) {
  if (g.geteld) return;
  g.geteld = true; S.stand = E.telOp(S.stand, g); S.potjes++; later(200, fanfare); tril([80, 60, 80]);
  // kasteelpunten: telt als gespeeld potje (één telefoon voor iedereen: deze telefoon heeft geen eigen winnaar)
  if (window.W2Potje) { g.pid = g.pid || W2Potje.nieuwId(); W2Potje.klaar('infiltrant', 'g', { id: g.pid }); }
}
function telAf() {
  audio(); let n = 3; ui.tel = n; render(); toon(660, .12); tril(40);
  const iv = setInterval(() => {
    n--; ui.tel = n > 0 ? n : 'WIJS!'; render();
    if (n > 0) { toon(660, .12); tril(40); }
    else { clearInterval(iv); toon(990, .35, 'sawtooth', .18); tril([100, 50, 100]); later(1000, () => { ui.tel = null; S.scherm = 'wijs'; save(); render(); }); }
  }, 800);
}
/** Iemand ligt eruit: tromgeroffel, dan de rol. */
function onthulling() {
  const g = G(), r = g.spelers[g.laatste].rol;
  S.scherm = 'onthul'; save(); render(); roffel();
  later(1300, () => { deuntje(r); tril(r === 'burger' ? [200] : [60, 40, 60, 40, 160]); });
}

/* ---------- Schermen ---------- */
const terug = `<a class="homelink" data-terug href="../index.html"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Spellen</a>`;
function topBar() {
  const g = G();
  const t = g.fase === 'delen' ? 'Woorden uitdelen' : 'Ronde ' + g.ronde + ' · nog ' + E.meedoen(g).length + ' over';
  return `<div class="top"><span class="rnd">${t}</span><button class="pill" data-a="menu">Menu</button></div>`;
}
function vSetup() {
  const st = S.settings, n = st.namen.length, a = aantallen(), nn = Math.max(E.MIN_SPELERS, n), max = E.maxTegen(nn);
  const burgers = Math.max(0, n - a.inf - a.blanco);
  const totaal = E.paren(st.pakketten, E.eigenUit(st.eigen)).length;
  const rl = E.ranglijst(S.stand).filter(x => x.punten > 0);
  return `<div class="wrap">${terug}
  <div class="logo"><div><h1>INFILTRANT</h1><p>Iedereen krijgt een geheim woord, maar niet iedereen hetzelfde. Wie is de infiltrant?</p></div>${spionSvg()}</div>

  <section class="panel"><span class="label">Spelers (${n})</span>
    <div class="addrow"><input id="nieuw" maxlength="20" placeholder="Naam" autocomplete="off" enterkeyhint="done" aria-label="Naam van een speler">
      <button class="btn small" data-a="erbij" style="width:auto;padding-inline:18px">Erbij</button></div>
    ${n ? `<div class="players">${st.namen.map((x, i) => `<div class="prow"><span class="n">${i + 1}</span><b>${esc(x)}</b>
      <button class="ib" data-a="omhoog" data-i="${i}" ${i ? '' : 'disabled'} aria-label="${esc(x)} omhoog">↑</button>
      <button class="ib" data-a="weg" data-i="${i}" aria-label="${esc(x)} weghalen">×</button></div>`).join('')}</div>` : ''}
    <span class="small">Zet de namen in de volgorde waarin jullie in de kring zitten: zo wordt er om de beurt gepraat. Vanaf 3 spelers, het leukst met 5 of meer.</span>
  </section>

  <section class="panel"><span class="label">Rollen</span>
    <div class="rollen">
      <div class="rolvak b"><span class="e">👤</span><b>${n ? burgers : '–'}</b><span>Burgers</span></div>
      <div class="rolvak i"><span class="e">🕵️</span><b>${a.inf}</b><span>Infiltrant</span>${st.auto ? '' : `<div class="st"><button data-a="inf" data-v="-1" ${a.inf <= 0 ? 'disabled' : ''} aria-label="Eén infiltrant minder">−</button><button data-a="inf" data-v="1" ${a.inf + a.blanco >= max ? 'disabled' : ''} aria-label="Eén infiltrant meer">+</button></div>`}</div>
      <div class="rolvak w"><span class="e">❔</span><b>${a.blanco}</b><span>Blanco</span>${st.auto ? '' : `<div class="st"><button data-a="blanco" data-v="-1" ${a.blanco <= 0 ? 'disabled' : ''} aria-label="Eén Blanco minder">−</button><button data-a="blanco" data-v="1" ${a.inf + a.blanco >= max ? 'disabled' : ''} aria-label="Eén Blanco meer">+</button></div>`}</div>
    </div>
    <div class="row"><div><b>Vanzelf goed verdelen</b><div class="d">Past zich aan het aantal spelers aan</div></div><button class="toggle" data-a="auto" aria-pressed="${st.auto}" aria-label="Rollen vanzelf verdelen"></button></div>
  </section>

  <section class="panel"><span class="label">Stemmen</span>
    <div class="seg"><button data-a="stem" data-v="wijzen" aria-pressed="${st.stemwijze === 'wijzen'}">👉 Wijzen</button><button data-a="stem" data-v="geheim" aria-pressed="${st.stemwijze === 'geheim'}">🤫 Geheim stemmen</button></div>
    <span class="small">${st.stemwijze === 'geheim' ? 'De telefoon gaat rond en iedereen tikt stiekem aan wie eruit moet. Gelijk? Dan een herstemming.' : 'Na 3, 2, 1 wijst iedereen tegelijk iemand aan. Wie de meeste vingers krijgt, ligt eruit.'}</span></section>

  <section class="panel"><span class="label">Woorden</span>
    <div class="chips">${P.map(p => `<button class="chip" data-a="pakket" data-v="${p.id}" aria-pressed="${st.pakketten.includes(p.id)}">${p.emoji} ${esc(p.naam)}</button>`).join('')}</div>
    <span class="small">${totaal} woordparen gekozen. Een paar komt pas terug als ze allemaal geweest zijn.</span>
  </section>

  <section class="panel">
    <div class="row"><div><b>Infiltrant weet het</b><div class="d">Infiltranten zien op hun dossier dat ze infiltrant zijn</div></div><button class="toggle" data-a="weetRol" aria-pressed="${st.weetRol}" aria-label="Infiltrant weet het"></button></div>
    <div class="row"><div><b>Geluid</b><div class="d">Tromgeroffel bij het ontmaskeren</div></div><button class="toggle" data-a="geluid" aria-pressed="${st.geluid}" aria-label="Geluid"></button></div>
    <div class="row"><div><b>Trillen</b></div><button class="toggle" data-a="trillen" aria-pressed="${st.trillen}" aria-label="Trillen"></button></div>
  </section>

  <details><summary>Eigen woordparen</summary><div class="inner">
    <span>Eén paar per regel, met een / ertussen. Blijft bewaard op deze telefoon en komt tussen de gekozen woorden.</span>
    <textarea data-in="eigen" placeholder="koffie / thee&#10;uchi-mata / harai-goshi">${esc(st.eigen)}</textarea></div></details>

  <details><summary>Spelregels</summary><div class="inner"><ul>
    <li>De telefoon gaat rond. Houd het dossier ingedrukt om je <b>geheime woord</b> te zien. De burgers hebben allemaal hetzelfde woord, de <b>infiltrant</b> een woord dat erop lijkt. Je weet dus niet zeker of jij de infiltrant bent!</li>
    <li><b>Blanco</b> krijgt geen woord en moet bluffen.</li>
    <li>Om de beurt zegt iedereen <b>één woord</b> of een korte omschrijving bij zijn woord. Niet het woord zelf, en niet te duidelijk: dan weet de infiltrant het ook.</li>
    <li>Daarna stemmen jullie wie eruit moet. Diens rol wordt onthuld. Ligt Blanco eruit, dan mag hij nog één keer het woord van de burgers raden: goed is meteen gewonnen.</li>
    <li>De <b>burgers</b> winnen als alle infiltranten en Blanco's eruit liggen. Is er nog maar één burger over, dan winnen de infiltranten en Blanco's die nog meedoen.</li>
    <li>Punten: burgers ${E.PUNTEN.burger}, infiltrant ${E.PUNTEN.infiltrant}, Blanco ${E.PUNTEN.blanco}. Ze tellen op over de avond.</li>${window.W2Potje ? '<li>Elk uitgespeeld potje telt als gespeeld potje voor je kasteelpunten in Royal Lounge Castle.</li>' : ''}</ul></div></details>

  ${rl.length ? `<section class="panel"><span class="label">Stand van de avond (${S.potjes} ${S.potjes === 1 ? 'potje' : 'potjes'})</span>
    <div class="rank">${rl.slice(0, 5).map(x => `<div><b>${x.plek}</b><span>${esc(x.naam)}</span><span class="p">${x.punten}</span></div>`).join('')}</div>
    <button class="btn ghost small" data-a="nul">Stand op nul</button></section>` : ''}

  ${ui.fout ? `<div class="err" role="alert">${esc(ui.fout)}</div>` : ''}
  <div class="dock"><button class="btn" data-a="begin">Deel de woorden uit</button></div></div>`;
}
function vGeef() {
  const g = G(), i = g.deel;
  return `<div class="wrap">${topBar()}<div class="center" style="margin-top:12vh"><span class="label">Geef de telefoon aan</span>
    <div class="big-name">${naam(i)}</div><p class="small">Dossier ${i + 1} van ${g.spelers.length}. De rest kijkt niet mee.</p></div>
    <div class="dock"><button class="btn" data-a="ikben">Ik ben ${naam(i)}</button></div></div>`;
}
function dossier(i, id) {
  const g = G(), k = E.kaart(g, i);
  let binnen;
  if (k.rol === 'blanco') binnen = `<span class="k">${naam(i)}, jij bent</span><span class="w">BLANCO</span><span class="s">Je hebt geen woord. Luister goed en bluf mee.</span>`;
  else binnen = `<span class="k">Jouw geheime woord</span><span class="w ${maat(k.woord)}">${esc(k.woord)}</span>${k.weet ? '<span class="stempel">INFILTRANT</span>' : '<span class="s">Zeg het niet hardop!</span>'}`;
  return `<div class="dossier" id="${id || 'dossier'}" role="button" tabindex="0" aria-label="Houd ingedrukt om je woord te zien">
    <div class="achter"></div><div class="vel">${binnen}</div>
    <div class="klep"><span class="stempel">GEHEIM</span><span class="naam">${naam(i)}</span><span class="hand">☝️ Houd ingedrukt</span></div></div>`;
}
/** Na het kijken: het dossier is weg en de speler tikt eerst zelf op Klaar, pas dan gaat de telefoon door. */
function gezienBlok(wie, klaar, knop) {
  return `<div class="center gezien" style="margin-top:6vh"><div class="vinkje" aria-hidden="true">✓</div><span class="label">Woord gezien, ${naam(wie)}</span>
    <h2 style="font-size:28px">Onthoud het goed!</h2>
    <p class="small" style="max-width:30ch">Tik eerst zelf op de knop hieronder. ${klaar}</p></div>
    <div class="dock">${knop}<button class="btn ghost small" data-a="nogeens">🔎 Nog een keer kijken</button></div>`;
}
function vKaart() {
  const g = G(), i = g.deel, laatste = i + 1 >= g.spelers.length;
  if (ui.dicht) return `<div class="wrap">${topBar()}${gezienBlok(i,
    laatste ? 'Daarna leg je de telefoon in het midden.' : `Pas daarna geef je de telefoon aan ${naam(i + 1)}, zodat die jouw woord niet ziet.`,
    `<button class="btn" data-a="onthouden">${laatste ? 'Klaar! Telefoon in het midden' : 'Klaar! Geef door aan ' + naam(i + 1)}</button>`)}</div>`;
  return `<div class="wrap">${topBar()}<div class="center"><span class="label">Dossier van</span><div class="big-name" style="font-size:32px">${naam(i)}</div></div>
    ${dossier(i)}
    <p class="vasthouden">Houd het dossier ingedrukt om je woord te zien.<br>Laat je los, dan gaat het dicht.</p></div>`;
}
function vBeschrijf() {
  const g = G(), eerste = g.ronde === 1;
  return `<div class="wrap">${topBar()}
    ${eerste ? `<div class="center"><span class="label">Iedereen heeft zijn woord</span><h2 style="font-size:30px">Leg de telefoon in het midden</h2></div>` : `<span class="tag">🗣️ Ronde ${g.ronde}</span>`}
    <div class="card"><div class="k">Om de beurt</div><div class="q">Zeg één woord of een korte omschrijving bij jouw woord.</div>
      <p style="margin:8px 0 0;color:#5b5140;font-weight:600">Niet het woord zelf, en niet te duidelijk. Luister goed: wie zegt iets wat net niet klopt?</p></div>
    <ol class="volg">${g.volgorde.map((i, k) => `<li class="${k ? '' : 'eerst'}">${naam(i)}</li>`).join('')}</ol>
    <div class="dock"><button class="btn" data-a="naarstem">Iedereen geweest: stemmen</button></div></div>`;
}
function vStem() {
  return `<div class="wrap">${topBar()}<span class="tag">👉 Stemmen</span>
    <div class="card"><div class="k">Bespreek het even</div><div class="q">Wie is de infiltrant? Of wie heeft er helemaal geen woord?</div></div>
    <p class="small" style="text-align:center">Klaar met praten? Bij "Wijs!" wijst iedereen tegelijk iemand aan.</p>
    <div class="dock"><button class="btn" data-a="telaf">3, 2, 1… wijzen!</button></div></div>`;
}
function vWijs() {
  const g = G(), in_ = E.meedoen(g);
  return `<div class="wrap">${topBar()}<div class="card"><div class="q" style="font-size:22px">Wie kreeg de meeste vingers?</div></div>
    <div class="pick">${in_.map(i => `<button data-a="kies" data-i="${i}" aria-pressed="${ui.keus === i}">${naam(i)}</button>`).join('')}</div>
    <p class="small" style="text-align:center">Gelijkspel? Laat de gelijken zich nog even verdedigen en wijs opnieuw.</p>
    <div class="dock"><button class="btn rood" data-a="eruit" ${ui.keus < 0 ? 'disabled' : ''}>${ui.keus < 0 ? 'Tik eerst iemand aan' : naam(ui.keus) + ' ligt eruit'}</button>
      <button class="btn ghost small" data-a="opnieuwwijzen">Nog een keer wijzen</button></div></div>`;
}
function vStemGeef() {
  const g = G(), k = E.kiezer(g), s = g.stem;
  return `<div class="wrap">${topBar()}${s.her ? `<span class="tag" style="background:var(--stamp);color:#fff">Herstemming: ${s.kand.map(naam).join(' of ')}</span>` : ''}
    <div class="center" style="margin-top:12vh"><span class="label">Geef de telefoon aan</span>
    <div class="big-name">${naam(k)}</div><p class="small">Stem ${s.i + 1} van ${s.kiezers.length}. De rest kijkt niet mee.</p></div>
    <div class="dock"><button class="btn" data-a="ikstem">Ik ben ${naam(k)}</button></div></div>`;
}
function vStemKies() {
  const g = G(), k = E.kiezer(g);
  return `<div class="wrap"><span class="tag">🤫 Geheim stemmen · ${naam(k)}</span>
    <div class="card"><div class="q" style="font-size:22px">Wie moet eruit?</div></div>
    <div class="pick">${g.stem.kand.filter(i => i !== k).map(i => `<button data-a="stemop" data-i="${i}">${naam(i)}</button>`).join('')}</div></div>`;
}
function vUitslag() {
  const g = G(), t = E.telling(g), m = Math.max(1, ...t.telling);
  const knop = t.meeste.length === 1 ? `<button class="btn rood" data-a="stemklaar">${naam(t.meeste[0])} ligt eruit</button>`
    : !g.stem.her ? `<button class="btn" data-a="stemklaar">Gelijk! Herstemming</button>`
      : `<button class="btn" data-a="stemklaar">Weer gelijk: niemand eruit</button>`;
  return `<div class="wrap">${topBar()}<div class="center"><span class="label">${g.stem.her ? 'Herstemming' : 'Iedereen heeft gestemd'}</span><h2 style="font-size:30px">De stemmen</h2></div>
    <div class="tally">${g.stem.kand.map(i => ({ i, n: t.telling[i] })).sort((a, b) => b.n - a.n).map(x => `<div class="${t.meeste.length === 1 && t.meeste[0] === x.i ? 'hit' : ''}"><i style="transform:scaleX(${x.n / m})"></i><span>${naam(x.i)}</span><span>${x.n} ${x.n === 1 ? 'stem' : 'stemmen'}</span></div>`).join('')}</div>
    ${t.meeste.length > 1 && !g.stem.her ? `<p class="small" style="text-align:center">${t.meeste.map(naam).join(' en ')} hebben evenveel stemmen. Laat ze zich nog even verdedigen; daarna stemt iedereen opnieuw, alleen tussen hen.</p>` : ''}
    ${t.meeste.length > 1 && g.stem.her ? `<p class="small" style="text-align:center">Niemand ligt eruit. Er komt een nieuwe ronde om te praten.</p>` : ''}
    <div class="dock">${knop}</div></div>`;
}
function vOnthul() {
  const g = G(), i = g.laatste, r = g.spelers[i].rol, info = ROLINFO[r];
  return `<div class="wrap">${topBar()}<div class="center" style="margin-top:4vh"><span class="label">Ontmaskerd</span><div class="ontmasker">${naam(i)} ligt eruit…</div></div>
    <div class="spanning">• • •</div>
    <div class="rolkaart ${r}"><span class="e">${info.e}</span><b>${info.naam}</b><span>${info.zin}</span></div>
    <div class="dock later"><button class="btn" data-a="verder">${r === 'blanco' ? 'Blanco mag raden' : 'Verder'}</button></div></div>`;
}
function vGok() {
  const g = G(), i = g.laatste;
  if (g.gok && !g.gok.goed) return `<div class="wrap">${topBar()}<div class="center" style="margin-top:6vh"><div class="ontmasker" style="color:var(--stamp)">Mis!</div>
      <p>${naam(i)} gokte <b>“${esc(g.gok.woord)}”</b>.</p><p class="small">Burgers: was het eigenlijk goed (een tikfout of meervoud)? Dan mogen jullie het toch goedkeuren.</p></div>
    <div class="dock"><button class="btn" data-a="nagok">Verder spelen</button><button class="btn ghost small" data-a="tochgoed">Toch goed rekenen</button></div></div>`;
  return `<div class="wrap">${topBar()}<div class="center" style="margin-top:4vh"><span class="label">Laatste kans</span><div class="big-name">${naam(i)}</div>
    <p>Raad het woord van de burgers. Goed geraden? Dan win jij meteen!</p></div>
    <input class="field" id="gok" maxlength="40" autocomplete="off" autocapitalize="off" enterkeyhint="go" placeholder="Het woord van de burgers" aria-label="Het woord van de burgers" style="font-size:20px;text-align:center">
    ${ui.gokFout ? `<div class="err" role="alert">${esc(ui.gokFout)}</div>` : ''}
    <p class="small" style="text-align:center">De anderen helpen niet, en de infiltranten houden hun mond!</p>
    <div class="dock"><button class="btn" data-a="raad">Raden</button></div></div>`;
}
function vKlaar() {
  const g = G(), rl = E.ranglijst(S.stand, g.spelers.map(s => s.naam));
  const volg = g.spelers.map((s, i) => i).sort((a, b) => (g.punten[b] - g.punten[a]) || (a - b));
  return `<div class="wrap"><div class="center" style="margin-top:3vh">${spionSvg('spion')}<div class="winst">${esc(E.winnaarTekst(g))}</div>
    ${g.winnaar === 'blanco' ? `<p class="small">${naam(g.laatste)} raadde “${esc(g.gok.woord)}”${g.gok.toch ? ' (goedgekeurd door de burgers)' : ''}.</p>` : `<span class="small">na ${g.ronde} ${g.ronde === 1 ? 'ronde' : 'rondes'}</span>`}</div>
    <div class="woorden"><div class="b"><span>Burgers</span><b class="${maat(g.woorden.burger)}">${esc(g.woorden.burger)}</b></div><div class="i"><span>Infiltrant</span><b class="${maat(g.woorden.infiltrant)}">${esc(g.woorden.infiltrant)}</b></div></div>
    <span class="label">Wie was wie</span>
    <div class="lijst">${volg.map(i => { const s = g.spelers[i]; return `<div class="${s.uit ? 'weg' : ''}"><span>${naam(i)}</span><span class="badge ${s.rol}">${ROLINFO[s.rol].naam}</span><span class="plus">${g.punten[i] ? '+' + g.punten[i] : ''}</span></div>`; }).join('')}</div>
    <span class="label">Stand van de avond (${S.potjes} ${S.potjes === 1 ? 'potje' : 'potjes'})</span>
    <div class="rank">${rl.map(x => `<div><b>${x.plek}</b><span>${esc(x.naam)}</span><span class="p">${x.punten}</span></div>`).join('')}</div>
    <div class="dock"><button class="btn" data-a="opnieuw">Nog een potje</button><button class="btn ghost" data-a="naarsetup">Spelers en instellingen</button></div></div>`;
}
function vMenu() {
  const g = G(), tijdens = g && g.fase !== 'klaar' && g.fase !== 'delen';
  const rl = E.ranglijst(S.stand, g ? g.spelers.map(s => s.naam) : null);
  return `<div class="overlay" data-a="dicht"><div class="sheet" data-blijf><div class="sheet-head"><h2>Menu</h2><button class="pill" data-a="dicht">Sluiten</button></div>
    ${g ? `<span class="label">Dit potje</span><div class="lijst">${g.spelers.map((s, i) => `<div class="${s.uit ? 'weg' : ''}"><span>${naam(i)}</span>
      <span class="badge ${s.uit ? s.rol : 'onbekend'}">${s.uit ? ROLINFO[s.rol].naam : 'Doet mee'}</span><span></span></div>`).join('')}</div>` : ''}
    ${tijdens ? `<button class="btn ghost small" data-a="herzien">🔎 Woord vergeten? Nog eens kijken</button>` : ''}
    ${rl.some(x => x.punten) ? `<span class="label">Stand van de avond</span>
    <div class="rank">${rl.map(x => `<div><b>${x.plek}</b><span>${esc(x.naam)}</span><span class="p">${x.punten}</span></div>`).join('')}</div>` : ''}
    <button class="btn rood small" data-a="stop">Potje stoppen</button></div></div>`;
}
function vHerzien() {
  const h = ui.herzien, g = G();
  if (h.i == null) return `<div class="full scroll"><div class="wrap"><h2 style="font-size:28px">Wie is zijn woord vergeten?</h2>
    <p class="small">Alleen die speler kijkt. Daarna gaat het spel verder waar het was.</p>
    <div class="pick">${E.meedoen(g).map(i => `<button data-a="hkies" data-i="${i}">${naam(i)}</button>`).join('')}</div>
    <div class="dock"><button class="btn ghost" data-a="hklaar">Annuleren</button></div></div></div>`;
  if (!h.klaar) return `<div class="full"><div class="wrap"><div class="center"><span class="label">Geef de telefoon aan</span><div class="big-name">${naam(h.i)}</div></div>
    <div class="dock"><button class="btn" data-a="hben">Ik ben ${naam(h.i)}</button><button class="btn ghost small" data-a="hklaar">Annuleren</button></div></div></div>`;
  if (ui.dicht) return `<div class="full scroll"><div class="wrap">${gezienBlok(h.i, 'Daarna gaat het spel verder waar het was.',
    '<button class="btn" data-a="hklaar">Klaar! Terug naar het spel</button>')}</div></div>`;
  return `<div class="full scroll"><div class="wrap">${dossier(h.i, 'dossier')}
    <p class="vasthouden">Houd het dossier ingedrukt om je woord te zien.<br>Laat je los, dan gaat het dicht.</p>
    <div class="dock"><button class="btn ghost small" data-a="hklaar">Annuleren</button></div></div></div>`;
}
function overlays() {
  let o = '';
  if (ui.tel != null) o += `<div class="full"><div class="count ${typeof ui.tel === 'string' ? 'go' : ''}" aria-live="assertive">${ui.tel}</div></div>`;
  if (ui.herzien && G()) o += vHerzien();
  else if (ui.menu) o += vMenu();
  if (ui.stop) o += `<div class="overlay"><div class="sheet"><h2>Potje stoppen?</h2><p class="small">Dit potje telt niet mee. Spelers, instellingen en de stand van de avond blijven bewaard.</p>
    <div class="btns"><button class="btn ghost" data-a="stopnee">Doorspelen</button><button class="btn" data-a="stopja">Stoppen</button></div></div></div>`;
  if (ui.nul) o += `<div class="overlay"><div class="sheet"><h2>Stand op nul?</h2><p class="small">Alle punten van deze avond gaan weg.</p>
    <div class="btns"><button class="btn ghost" data-a="nulnee">Laat maar</button><button class="btn" data-a="nulja">Op nul</button></div></div></div>`;
  return o;
}
let vorig = null;
function render() {
  if (S.scherm !== vorig) { vorig = S.scherm; try { window.scrollTo(0, 0); } catch (e) { /* oude WebView: niet erg */ } }
  if (!S.game && S.scherm !== 'setup') S.scherm = 'setup';
  const v = { setup: vSetup, geef: vGeef, kaart: vKaart, beschrijf: vBeschrijf, stem: vStem, wijs: vWijs, stemgeef: vStemGeef, stemkies: vStemKies,
    uitslag: vUitslag, onthul: vOnthul, gok: vGok, klaar: vKlaar }[S.scherm] || vSetup;
  app.innerHTML = v() + overlays();
}

/* ---------- Het dossier openhouden ---------- */
let open = null;
function openDossier(el) {
  if (!el) return; open = el; el.classList.add('open');
  ui.gezien = true;
  tril(15); toon(300, .06, 'triangle', .08);
}
/** Loslaten: het dossier verdwijnt meteen en er komt een scherm met Klaar / Nog een keer kijken. */
function sluitDossier() {
  if (!open) return;
  open.classList.remove('open'); open = null;
  if (ui.gezien && !ui.dicht && (S.scherm === 'kaart' || (ui.herzien && ui.herzien.klaar))) { ui.dicht = true; render(); }
}
app.addEventListener('pointerdown', e => { const d = e.target.closest('.dossier'); if (d) { e.preventDefault(); try { d.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ } openDossier(d); } });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => app.addEventListener(t, sluitDossier));
app.addEventListener('contextmenu', e => { if (e.target.closest('.dossier')) e.preventDefault(); });
app.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList && e.target.classList.contains('dossier')) { e.preventDefault(); openDossier(e.target); } });
app.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList && e.target.classList.contains('dossier')) sluitDossier(); });
document.addEventListener('visibilitychange', () => { sluitDossier(); if (!document.hidden && S.game) wakker(); });

/* ---------- Invoer ---------- */
function voegToe(inp, lijst) {
  const v = (inp && inp.value || '').trim(); if (!v) return false;
  const n = E.schoonNamen(lijst.concat([v]));
  if (n.length > lijst.length) { lijst.push(n[n.length - 1]); return true; }
  return false;
}
function raad() {
  const inp = document.getElementById('gok'), v = (inp && inp.value || '').trim();
  if (!v) { ui.gokFout = 'Typ eerst een woord.'; render(); return; }
  const goed = E.gok(G(), v);
  if (goed) naarFase();
  else { toon(200, .5, 'sawtooth', .12, 90); tril(300); save(); render(); }
}
/** Wat elke knop (data-a) doet. knop = { el, a, st, g, i }; true = al klaar (dan niet opslaan en opnieuw tekenen). */
const KNOP = {
  erbij(knop) { const { st } = knop; const inp = document.getElementById('nieuw'); if (st.namen.length >= E.MAX_SPELERS) { ui.fout = 'Meer dan ' + E.MAX_SPELERS + ' spelers kan niet.'; return; } if (voegToe(inp, st.namen)) { ui.fout = ''; save(); render(); const n = document.getElementById('nieuw'); n && n.focus(); return true; } },
  weg(knop) { const { st, i } = knop; st.namen.splice(i, 1); },
  omhoog(knop) { const { st, i } = knop; if (i > 0) [st.namen[i - 1], st.namen[i]] = [st.namen[i], st.namen[i - 1]]; },
  auto(knop) { const { st } = knop; const nu = aantallen(); st.auto = !st.auto; st.inf = nu.inf; st.blanco = nu.blanco; },
  inf(knop) { const { el, a, st } = knop; const nu = aantallen(); st.inf = nu.inf; st.blanco = nu.blanco; st[a] = Math.max(0, st[a] + (+el.dataset.v)); ui.fout = ''; },
  blanco(knop) { return KNOP.inf(knop); },
  stem(knop) { const { el, st } = knop; st.stemwijze = el.dataset.v; },
  pakket(knop) { const { el, st } = knop; const v = el.dataset.v; st.pakketten = st.pakketten.includes(v) ? st.pakketten.filter(x => x !== v) : st.pakketten.concat([v]); ui.fout = ''; },
  weetRol(knop) { const { a, st } = knop; st[a] = !st[a]; if (a === 'geluid' && st.geluid) toon(660, .1); if (a === 'trillen') tril(40); },
  geluid(knop) { return KNOP.weetRol(knop); },
  trillen(knop) { return KNOP.weetRol(knop); },
  nul() { ui.nul = true; },
  nulnee() { ui.nul = false; },
  nulja() { ui.nul = false; S.stand = {}; S.potjes = 0; },
  begin() { begin(); return true; },
  ikben() { ui.gezien = false; ui.dicht = false; S.scherm = 'kaart'; },
  onthouden(knop) { const { g } = knop; if (!ui.gezien || !g) return true; E.gezien(g); ui.gezien = false; ui.dicht = false; toon(520, .08, 'triangle'); tril(30); naarFase(); return true; },
  nogeens() { ui.dicht = false; },
  naarstem(knop) { const { g } = knop; E.naarStemmen(g); naarFase(); return true; },
  telaf() { telAf(); return true; },
  opnieuwwijzen() { ui.keus = -1; S.scherm = 'stem'; },
  kies(knop) { const { i } = knop; ui.keus = ui.keus === i ? -1 : i; if (ui.keus >= 0) { toon(520, .06, 'triangle'); tril(20); } },
  eruit(knop) { const { g } = knop; if (ui.keus >= 0 && g.fase === 'stem') { E.schakelUit(g, ui.keus); ui.keus = -1; onthulling(); } return true; },
  ikstem() { S.scherm = 'stemkies'; },
  stemop(knop) { const { g, i } = knop; if (E.stem(g, i)) { toon(700, .06, 'triangle'); tril(25); S.scherm = E.allesGestemd(g) ? 'uitslag' : 'stemgeef'; } },
  stemklaar(knop) { const { g } = knop; if (E.stemKlaar(g) === 'uit') onthulling(); else naarFase(); return true; },
  verder(knop) { const { g } = knop; E.verder(g); naarFase(); return true; },
  raad() { raad(); return true; },
  nagok(knop) { const { g } = knop; E.naGok(g); naarFase(); return true; },
  tochgoed(knop) { const { g } = knop; E.tochGoed(g); naarFase(); return true; },
  opnieuw() { S.game = null; begin(); return true; },
  naarsetup() { S.game = null; S.scherm = 'setup'; },
  menu() { ui.menu = true; },
  dicht() { ui.menu = false; },
  herzien() { ui.menu = false; ui.herzien = { i: null, klaar: false }; },
  hkies(knop) { const { i } = knop; ui.herzien.i = i; },
  hben() { ui.herzien.klaar = true; ui.gezien = false; ui.dicht = false; },
  hklaar() { open = null; ui.herzien = null; ui.gezien = false; ui.dicht = false; },
  stop() { ui.menu = false; ui.stop = true; },
  stopnee() { ui.stop = false; },
  stopja() { ui.stop = false; S.game = null; S.scherm = 'setup'; }
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'dicht' && e.target.closest('[data-blijf]') && !e.target.closest('.pill')) return;
  const a = el.dataset.a, st = S.settings, g = G(), i = +el.dataset.i;
  const doe = KNOP[a];
  if (doe && doe({ el, a, st, g, i })) return;
  save(); render();
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'nieuw') { e.preventDefault(); app.querySelector('[data-a="erbij"]').click(); }
  if (e.target.id === 'gok') { e.preventDefault(); raad(); }
});
app.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.in === 'eigen') { S.settings.eigen = el.value; save(); }
});

/* ---------- Start ---------- */
function boot(data) {
  if (data && data.S) S = data.S;
  // Herladen: nooit midden in iemands geheim verder, maar weer bij het doorgeven van de telefoon.
  if (S.game) { if (S.scherm === 'kaart') S.scherm = 'geef'; if (S.scherm === 'stemkies') S.scherm = 'stemgeef'; if (S.scherm === 'wijs' && S.game.fase === 'stem') S.scherm = 'stem'; }
  save(); render();
  if (S.game) wakker();
}
/** Opstarten; in een Claude-voorbeeld (window.claude.hot) blijft de stand bewaard bij herladen. */
function opstart() {
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
  if (hot && hot.ready) hot.ready(boot);
  else boot((hot ? hot.data : undefined) ?? {});
}
opstart();
})();
