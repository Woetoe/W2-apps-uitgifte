// Kroonkogels: het script van de pagina. De regels staan in engine.js, het tekenen in tekenen.js.
'use strict';
const K = window.Kogels, T = window.KogelsTeken, app = document.getElementById('app'), KEY = 'w2-kogels', DOEL = 20;
const opslag = (() => { try { return Object.assign({ best: 0, geluid: true }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { best: 0, geluid: true }; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const rustig = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
let S = null, spelId = '', pauze = false, stop = null;

// ---------------------------------------------------------------- geluid: kleine tikjes, nooit te veel tegelijk
let ac = null, laatst = 0;
function toon(hz, duur, hard, soort) {
  if (!opslag.geluid) return;
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = ac || new A(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = soort || 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + duur);
  } catch (e) { /* geluid kan hier niet: niet erg */ }
}
const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

function menu() {
  if (stop) stop(); stop = null;
  const b = opslag.spel;
  app.innerHTML = `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Spellen</button></div><h1 style="font-size:38px">Kroonkogels</h1>
    <p class="muted" style="margin:0">De stenen zakken elke beurt een rij. Schiet ze kapot met je parels voor ze bij de kasteelmuur zijn.</p>${window.W2Potje ? window.W2Potje.regel('kogels') : ''}
    ${b ? `<button class="btn" data-a="verder">Verder bij golf ${b.golf}</button><button class="btn quiet" data-a="nieuw">Opnieuw beginnen</button>` : '<button class="btn" data-a="nieuw">Spelen</button>'}
    ${opslag.best ? `<div class="kaart" style="text-align:center">Jouw record: <b>golf ${opslag.best}</b></div>` : ''}
    <div class="kaart"><ul>${[[{ t: 'parel' }, 'Sleep over het veld om te richten en laat los. Alle parels gaan achter elkaar aan.'], [{ t: 'steen', n: 8 }, 'Het getal is hoe vaak je een steen moet raken. Een gouden rand is dubbel zo sterk.'], [{ t: 'kroon' }, 'Een kroon geeft je voortaan een parel erbij.'], [{ t: 'nar' }, 'De hofnar slaat je parels alle kanten op.'], [{ t: 'ridder' }, 'De zwarte ridder houdt één parel. Schiet er liever omheen.']].map(([, t], i) => `<li><canvas data-p="${i}"></canvas><span>${t}</span></li>`).join('')}</ul></div>
    <p class="muted" style="margin:0;font-size:14px">Haal je golf ${DOEL}, dan telt het potje als gewonnen.</p></div>`;
  const D = [{ t: 'parel' }, { t: 'steen', n: 8 }, { t: 'kroon' }, { t: 'nar' }, { t: 'ridder' }];
  app.querySelectorAll('[data-p]').forEach(c => T.plaatje(c, D[+c.dataset.p]));
}
function begin(verder) {
  if (!verder && opslag.spel && opslag.spel.golf > 3) meld(opslag.spel.golf, opslag.spelId);
  S = verder ? K.laad(opslag.spel) : K.nieuw((Math.random() * 2 ** 32) >>> 0);
  spelId = verder ? opslag.spelId : 'k' + Date.now().toString(36);
  pauze = false; onthoud(); speel();
}
const meld = (golf, id) => { if (window.W2Potje) window.W2Potje.klaar('kogels', golf >= DOEL ? 'w' : 'v', { id, moeilijk: golf >= 2 * DOEL }); };
function onthoud() { opslag.spel = S && S.fase === 'richt' ? K.bewaar(S) : S && S.fase === 'klaar' ? null : opslag.spel; opslag.spelId = spelId; bewaar(); }

// ---------------------------------------------------------------- het spel
function speel() {
  app.innerHTML = `<div id="spel"><div id="kop"><button data-a="pauze" aria-label="Pauze">❚❚</button><span><small>Golf</small><b id="golf"></b></span><span><small>Record</small><b id="best"></b></span><button data-a="geluid" aria-label="Geluid">${opslag.geluid ? '🔊' : '🔇'}</button></div>
    <div id="veld"><canvas aria-label="Speelveld"></canvas><button id="terug" data-a="terug" hidden>Parels terug</button><div class="blad" id="blad" hidden></div></div></div>`;
  const cv = app.querySelector('canvas'), g = cv.getContext('2d'), blad = document.getElementById('blad'), kn = document.getElementById('terug');
  let k = 40, ox = 0, oy = 0, w = 0, h = 0, dpr = 1, fond = null, hoek = null, wijst = false, vonken = [], flits = new Map(), zak = 0, vorig = 0, aan = true, tijd = 0;
  function maat() {
    const r = cv.parentNode.getBoundingClientRect(); w = r.width; h = r.height; dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr;
    k = Math.min(w / K.B, (h - 58) / K.H); ox = (w - k * K.B) / 2; oy = Math.max(0, Math.min(16, h - 58 - k * K.H));
    fond = document.createElement('canvas'); fond.width = cv.width; fond.height = cv.height; const f = fond.getContext('2d'); f.scale(dpr, dpr); T.achtergrond(f, w, h, k, ox, oy);
  }
  /** Richten: van de schutter naar je vinger. Onder de muur slepen richt andersom, zoals een katapult. */
  function richt(e) {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / k - S.x, y = K.H - K.STRAAL - (e.clientY - r.top - oy) / k;
    hoek = Math.abs(x) + Math.abs(y) < .35 ? null : K.klemHoek(y >= 0 ? Math.atan2(y, x) : Math.atan2(-y, -x));
  }
  cv.onpointerdown = e => { if (S.fase !== 'richt' || pauze) return; wijst = true; try { cv.setPointerCapture(e.pointerId); } catch (f) { /* oude browser: niet erg */ } richt(e); };
  cv.onpointermove = e => { if (wijst) richt(e); };
  cv.onpointerup = () => { if (wijst && hoek != null && !pauze && K.schiet(S, hoek)) toon(180, .18, .12, 'sawtooth'); wijst = false; hoek = null; };
  cv.onpointercancel = () => { wijst = false; hoek = null; };
  function gebeurd(ev, nu) {
    for (const [wat, d] of ev) {
      if (wat === 'tik' || wat === 'stuk') { flits.set(d, nu + 70); if (nu - laatst > 45) { laatst = nu; toon(wat === 'stuk' ? 300 : 520 + Math.min(500, d.n * 6), .06, .05); } }
      if (wat === 'stuk' && !rustig && vonken.length < 160) for (let i = 0; i < 9; i++) vonken.push({ x: d.c + .5, y: d.r + .5, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4, t: .55, c: i % 3 ? '#c9a46b' : '#ffe27a' });
      if (wat === 'kroon') { toon(880, .14, .09); toon(1320, .2, .06); tril(12); }
      if (wat === 'nar') toon(700, .09, .05, 'square');
      if (wat === 'ridder') { toon(110, .3, .14, 'sawtooth'); tril([30, 30, 30]); }
      if (wat === 'golf' || wat === 'einde') { zak = rustig ? 0 : 1; cijfers(); onthoud(); if (wat === 'einde') einde(); }
    }
  }
  function cijfers() { document.getElementById('golf').textContent = S.golf; document.getElementById('best').textContent = Math.max(opslag.best, S.golf); }
  function einde() {
    const record = S.golf > opslag.best; if (record) opslag.best = S.golf;
    meld(S.golf, spelId); onthoud(); tril([80, 60, 160]); toon(140, .6, .15, 'sawtooth');
    toonBlad(`<h2>${S.golf >= DOEL ? '👑 Dat was koninklijk!' : 'De stenen zijn binnen'}</h2><div>Golf <b>${S.golf}</b>, ${S.stuk} stenen kapot${record ? '<br><b style="color:var(--accent)">Nieuw record!</b>' : ''}</div><button class="btn" data-a="nieuw">Nog een keer</button><button class="btn quiet" data-a="menu">Menu</button>`);
  }
  const toonBlad = html => { blad.hidden = !html; blad.innerHTML = html ? `<div class="kaart">${html}</div>` : ''; };
  function teken(nu) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(fond, 0, 0, w, h); g.translate(ox, oy);
    g.save(); g.beginPath(); g.rect(0, -oy, K.B * k, K.H * k + oy); g.clip(); g.translate(0, -zak * k);
    for (const d of S.dingen) if (d.n) T.steen(g, d, k, S.golf, flits.get(d) > nu); else T.bijzonder(g, d, k, nu / 1000);
    g.restore();
    const r = K.STRAAL * k, vy = (K.H - K.STRAAL) * k;
    if (wijst && hoek != null) {
      const p = K.baan(S, hoek); g.setLineDash([k * .06, k * .22]); g.lineCap = 'round'; g.lineWidth = k * .08; g.strokeStyle = 'rgba(255,240,205,.85)'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.stroke(); g.setLineDash([]);
      const q = p[1]; g.beginPath(); g.arc(q[0] * k, q[1] * k, r, 0, 7); g.lineWidth = 2; g.stroke();
    }
    for (const b of S.kogels) T.parel(g, b.x * k, b.y * k, r);
    for (const v of vonken) { g.globalAlpha = Math.max(0, v.t / .55); g.fillStyle = v.c; g.fillRect(v.x * k, v.y * k, k * .1, k * .1); } g.globalAlpha = 1;
    const over = S.fase === 'schiet' ? S.teGaan : S.parels, x = (S.fase === 'schiet' && !S.teGaan && S.nieuweX != null ? S.nieuweX : S.fase === 'schiet' ? S.van : S.x) * k;
    if (S.fase !== 'klaar') {
      T.parel(g, x, vy, r); T.kroon(g, x, (K.H + .26) * k, k * .2, '#f2c230');
      if (over) { g.font = `800 ${Math.max(14, k * .32)}px "Bricolage Grotesque",system-ui,sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const links = x > K.B * k - k * 1.3; g.textAlign = links ? 'right' : 'left'; g.fillText('× ' + over, x + (links ? -k * .34 : k * .34), (K.H + .3) * k); }
    }
  }
  function lus(nu) {
    if (!aan) return;
    const dt = Math.min(.05, (nu - vorig) / 1000 || 0); vorig = nu;
    if (!pauze) {
      if (S.fase === 'schiet') { tijd += dt; gebeurd(K.verder(S, dt * (tijd > 14 ? 3 : tijd > 6 ? 2 : 1)), nu); } else tijd = 0;   // duurt een beurt lang, dan gaat het vanzelf sneller
      zak = Math.max(0, zak - dt * 5); vonken.forEach(v => { v.t -= dt; v.vy += 14 * dt; v.x += v.vx * dt; v.y += v.vy * dt; }); vonken = vonken.filter(v => v.t > 0);
      for (const [d, t] of flits) if (t < nu) flits.delete(d);
    }
    kn.hidden = !(S.fase === 'schiet' && tijd > 4) || pauze; teken(nu); requestAnimationFrame(lus);
  }
  function zetPauze(ja) { if (S.fase === 'klaar') return; pauze = ja; toonBlad(ja ? '<h2>Pauze</h2><button class="btn" data-a="pauze">Verder spelen</button><button class="btn quiet" data-a="menu">Menu</button>' : ''); }
  const wijzig = () => maat(), weg = () => { if (document.hidden) zetPauze(true); };
  window.addEventListener('resize', wijzig); document.addEventListener('visibilitychange', weg);
  stop = () => { aan = false; window.removeEventListener('resize', wijzig); document.removeEventListener('visibilitychange', weg); };
  stop.pauze = () => zetPauze(!pauze); stop.terug = () => gebeurd(K.terug(S), performance.now());
  if (window.W2 && W2.awake) W2.awake(true);
  window.__kogels = () => S;   // voor de browsertest
  maat(); cijfers(); requestAnimationFrame(lus);
}
const KNOP = {
  exit() { location.href = '../index.html#spellen'; }, nieuw() { if (stop) stop(); begin(false); }, verder() { begin(true); }, menu() { onthoud(); menu(); if (window.W2 && W2.awake) W2.awake(false); },
  pauze() { stop.pauze(); }, terug() { stop.terug(); }, geluid(a) { opslag.geluid = !opslag.geluid; a.textContent = opslag.geluid ? '🔊' : '🔇'; bewaar(); }
};
app.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a); });
window.__w2back = () => { if (!stop) return false; if (S.fase === 'klaar' || pauze) KNOP.menu(); else stop.pauze(); return true; };
menu();
