// pressure: het script van de pagina (stond eerder in index.html).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global advertise, audio, clientMsg, hostGone, hostMsg, hostStep, leaveNet, lobbyChanged, MUS, musicFor,
   openHost, openJoin, peerGone, pickChar, poof, pushSnap, search, setPause, startGame, stopGame, tone, W2a -- namen uit de andere scripts van deze pagina */
/* exported buildGame, CLEAR_PAUSE, countTimer, HIT_PAUSE, levelDone, pending, phaseTimer, popsThisFrame, sClear,
   scoreSeen, sendTo, sHit, sItem, sOver, sShield, sShoot, sStick, sWall */
const K = window.HIGHP, A = window.HIGHP_ART;
const NET = window.W2 && W2.net;
const GAME = 'pressure';
const app = document.getElementById('app');
const { W, H } = K;
const PAD = 14;                 // grond onder de vloer
const STEP_MS = 1000 / K.HZ, FRAME_EVERY = 3, FRAME_MS = FRAME_EVERY * STEP_MS;
const COUNT_MS = 2200, HIT_PAUSE = 1900, CLEAR_PAUSE = 2600;
const CH = A.CHARS;
const esc = window.W2Spel.escLetterlijk;
const colOf = p => (p && CH[p.ch] ? CH[p.ch].col : '#888');
const WORLD_COL = ['#ff8a4d', '#4fbf6a', '#c56bff', '#58b8ff'];

const IC = {
back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
left: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 4.5L6 12l9.5 7.5z"/></svg>',
right: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 4.5L18 12l-9.5 7.5z"/></svg>',
lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
solo: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/></svg>',
host: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9.5a8 8 0 0 0 0 7M19 9.5a8 8 0 0 1 0 7M2.5 7.5a12 12 0 0 0 0 11M21.5 7.5a12 12 0 0 1 0 11"/></svg>',
join: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="2.5" y="6" width="7" height="13" rx="2"/><rect x="14.5" y="6" width="7" height="13" rx="2"/><path d="M10.5 12.5h3M12 11l1.5 1.5L12 14"/></svg>',
note: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17.5a2.5 2.5 0 1 1-2-2.45V5l11-2v11.5a2.5 2.5 0 1 1-2-2.45V6.2l-7 1.3z"/></svg>',
noteoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17V6l9-2v10"/><circle cx="7" cy="17.5" r="2.2"/><circle cx="16" cy="14.5" r="2.2"/><path d="M3 3l18 18"/></svg>'
};

/* ---------------- instellingen en voortgang ---------------- */
const SKEY = 'pressure-settings', PKEY = 'pressure-progress';
const S = Object.assign({ sound: true, music: true, vibrate: true, swap: false, ch: 0, level: 1 },
(() => { try { return JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (e) { return {}; } })());
const validCh = v => (Number.isInteger(v) && v >= 0 && v < CH.length ? v : 0);
S.ch = validCh(S.ch);
const saveS = () => window.W2Spel.bewaar(SKEY, S);
const P = Object.assign({ top: 1, hi: 0, hiLv: 0, done: [] },
(() => { try { return JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) { return {}; } })());
if (!Array.isArray(P.done)) P.done = [];
P.top = Math.max(1, Math.min(K.LEVELS_N, P.top | 0));
const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
/** Vanaf dit level telt een gehaald level dubbel voor de kasteelpunten (de laatste twee werelden). */
const MOEILIJK_VANAF = 51;
function levelDone(n) {
if (!P.done.includes(n)) P.done.push(n);
P.top = Math.max(P.top, Math.min(K.LEVELS_N, n + 1));
saveP();
// kasteelpunten: elk gehaald level telt (op elke telefoon voor zichzelf, ook samen); een spel dat je opnieuw begint is een nieuw potje
if (window.W2Potje && G) { G.pid = G.pid || W2Potje.nieuwId(); W2Potje.klaar('pressure', 'w', { id: G.pid + 'l' + n, moeilijk: n >= MOEILIJK_VANAF }); }
}
function scoreSeen(sc, lv) { if (sc > P.hi) { P.hi = sc; P.hiLv = lv; saveP(); } }
const clampLv = n => Math.max(1, Math.min(P.top, n | 0));
S.level = clampLv(S.level);
const myName = () => { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
const setName = n => { try { localStorage.setItem('w2-name', n); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const TOK = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ---------------- toestand ---------------- */
let view = 'home';          // home | solo | host | join | game
let role = null;            // solo | host | join
const ui = { sheet: null, pick: null, world: K.worldOf(S.level) };
const net = { status: 'idle', found: new Map(), hostName: '', err: '', lobby: null, busy: false };
let L = null;               // lobby bij de host
let G = null;               // lopend spel
let sim = null;             // simulatie (host en alleen)
let pending = [], phaseTimer = 0, countTimer = 0;

const multiOK = () => !!(NET && NET.multiAvailable && NET.multiAvailable());
const netBadge = () => (NET && NET.badge ? NET.badge() : '');
const nearby = () => !!(NET && NET.can && NET.can().near);
const send = m => { if (NET && (role === 'host' || role === 'join') && multiOK()) { m.game = GAME; NET.send(m); } };
const sendTo = (id, m) => { if (NET && multiOK()) { m.game = GAME; NET.sendTo(id, m); } };

/* ================================================================ geluid */
const buzz = p => { if (S.vibrate) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
const sShoot = () => tone(240, 0.1, 'triangle', 0.06, 0, 900);
const sItem = () => [660, 880, 1320].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, i * 0.06));
const sHit = () => { tone(440, 0.5, 'sawtooth', 0.06, 0, 90); tone(330, 0.5, 'square', 0.03, 0.05, 70); };
const sShield = () => { tone(880, 0.1, 'triangle', 0.08); tone(1175, 0.16, 'triangle', 0.08, 0.08); };
const sStick = () => tone(180, 0.06, 'square', 0.05, 0, 120);
const sWall = () => tone(70, 0.5, 'sawtooth', 0.05, 0, 40);
const sBeep = hi => tone(hi ? 988 : 659, hi ? 0.22 : 0.1, 'square', 0.045);
const sTick = () => tone(1200, 0.04, 'square', 0.03);
const sClear = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.09));
const sOver = () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, i * 0.2));


/* ================================================================ netwerk */
if (NET) window.W2Spel.netLuister({ NET, net, rol: () => (role === 'host' || role === 'join' ? role : null), game: GAME,
  send: m => send(m), hi: () => ({ t: 'hi', name: myName() || 'Speler', tok: TOK, ch: S.ch }),
  peerGone: id => peerGone(id), hostGone: () => hostGone(), hostMsg: (id, m) => hostMsg(id, m), clientMsg: m => clientMsg(m),
  refresh: () => refresh(), peers: false });

let popsThisFrame = 0;

/* ================================================================ tekenen */
/** Waar elke wolk (op id) in de vorige stand stond, om ertussen te schuiven. */
function vorigeWolken(a) {
  const prevB = new Map(); if (G.prev && a < 1) for (let i = 0; i < G.prev.b.length; i += 4) prevB.set(G.prev.b[i + 3], i);
  return prevB;
}
const R = {
cv: null, c: null, sc: 1, dpr: 1, fx: [], texts: [], shake: 0, bg: null, bgKey: '', sprites: new Map(), msg: null,
attach(box) { this.cv = box.querySelector('canvas'); this.c = this.cv.getContext('2d'); },
fit(sc) {
  this.dpr = Math.min(3, window.devicePixelRatio || 1); this.sc = sc;
  this.cv.width = Math.round(W * sc * this.dpr); this.cv.height = Math.round((H + PAD) * sc * this.dpr);
  this.cv.style.width = W * sc + 'px'; this.cv.style.height = (H + PAD) * sc + 'px';
  this.bgKey = ''; this.sprites.clear();
},
puff(s, x, y) { this.fx.push({ s, x, y, t0: performance.now(), seed: (x * 31 + y) | 0 }); if (this.fx.length > 30) this.fx.shift(); },
text(t, x, y) { this.texts.push({ t, x, y, t0: performance.now() }); if (this.texts.length > 12) this.texts.shift(); },
background(n) {
  const key = n + ':' + this.cv.width;
  if (key === this.bgKey && this.bg) return this.bg;
  this.bgKey = key;
  const cv = this.bg || document.createElement('canvas');
  cv.width = this.cv.width; cv.height = this.cv.height;
  const c = cv.getContext('2d'), k = this.sc * this.dpr, L_ = K.levelDef(n);
  c.setTransform(k, 0, 0, k, 0, 0);
  A.drawWorld(c, L_.world, W, H, PAD);
  L_.plats.forEach(p => A.drawPlat(c, L_.world, p.x0, p.y0, p.x1, p.y1));
  this.bg = cv;
  return cv;
},
sprite(key, w, h, ox, oy, fn) {   // w,h,ox,oy in wereldeenheden
  let sp = this.sprites.get(key);
  if (sp) return sp;
  const k = this.sc * this.dpr;
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * k)); cv.height = Math.max(1, Math.ceil(h * k));
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, ox * k, oy * k); fn(c);
  sp = { cv, ox: ox * k, oy: oy * k };
  this.sprites.set(key, sp);
  return sp;
},
draw(now) {
  if (!this.c || !G || !G.snap) return;
  const c = this.c, k = this.sc * this.dpr, s = G.snap;
  popsThisFrame = 0;
  let a = 1;
  if (role === 'join' && G.prev) a = Math.max(0, Math.min(1, (now - G.snapAt) / FRAME_MS));
  const lerp = (p, q) => (p == null ? q : p + (q - p) * a);
  let sx = 0, sy = 0;
  if (this.shake > 0.2) { sx = (Math.random() - 0.5) * this.shake * k * 0.6; sy = (Math.random() - 0.5) * this.shake * k * 0.6; this.shake *= 0.85; } else this.shake = 0;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(this.background(s.n), sx, sy);
  c.setTransform(k, 0, 0, k, sx, sy);
  const t = now / 1000, L_ = K.levelDef(s.n), wi = L_.world;
  const blit = (sp, x, y, rot) => {
    if (!rot) { c.save(); c.setTransform(1, 0, 0, 1, sx, sy); c.drawImage(sp.cv, x * k - sp.ox, y * k - sp.oy); c.restore(); return; }
    c.save(); c.setTransform(1, 0, 0, 1, sx + x * k, sy + y * k); c.rotate(rot); c.drawImage(sp.cv, -sp.ox, -sp.oy); c.restore();
  };
  // tussenmuren
  L_.walls.forEach((wa, i) => A.drawWall(c, wi, wa.x, H, (s.w[i] || 0) / 100, K.WALL_HALF));
  // power-ups
  for (let i = 0; i < s.it.length; i += 5) {
    if (s.it[i + 4] && Math.floor(now / 120) % 2) continue;
    const id = K.ITEMS[s.it[i + 2]].id;
    const sp = this.sprite('it' + id, 18, 18, 9, 9, cc => { cc.scale(16, 16); A.drawItem(cc, id); });
    blit(sp, s.it[i] / 10, s.it[i + 1] / 10 + Math.sin(t * 4 + i) * 0.8);
  }
  // planten
  const prevPl = new Map(); if (G.prev && a < 1) for (let i = 0; i < G.prev.pl.length; i += 5) prevPl.set(G.prev.pl[i + 3], G.prev.pl[i + 1]);
  for (let i = 0; i < s.pl.length; i += 5) {
    const own = G.players[s.pl[i + 2]];
    const top = lerp(prevPl.get(s.pl[i + 3]) == null ? null : prevPl.get(s.pl[i + 3]) / 10, s.pl[i + 1] / 10);
    A.drawPlant(c, s.pl[i] / 10, top, H, t, colOf(own), s.pl[i + 4] > 0);
  }
  // spelers
  const prevP = G.prev && a < 1 ? G.prev.p : null;
  const r = { c, t, now, lerp, prevP, blit };
  s.p.forEach((q, i) => this.tekenSpeler(r, q, i));
  this.tekenWolken({ t, now, a, lerp, blit, s, wi });
  // knallen en puntjes
  this.fx = this.fx.filter(f => now - f.t0 < 450);
  for (const f of this.fx) { c.save(); c.translate(f.x, f.y); A.drawPuff(c, f.s, K.RADIUS[f.s] * 1.2, (now - f.t0) / 450, f.seed); c.restore(); }
  this.texts = this.texts.filter(f => now - f.t0 < 700);
  c.save(); c.font = '800 9px "Bricolage Grotesque",sans-serif'; c.textAlign = 'center';
  for (const f of this.texts) { const q = (now - f.t0) / 700; c.globalAlpha = 1 - q; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; const yy = f.y - 8 - q * 14; c.strokeText(f.t, f.x, yy); c.fillText(f.t, f.x, yy); }
  c.restore();
  if (s.fz > 0) { c.fillStyle = 'rgba(120,190,255,.10)'; c.fillRect(0, 0, W, H); }
  c.setTransform(1, 0, 0, 1, 0, 0);
},
// een speler, met schild en het pijltje boven je eigen poppetje
tekenSpeler(r, q, i) {
  const pl = G.players[i]; if (!pl || !(q[1] & 1)) return;
  const { c, t, now, lerp, prevP, blit } = r;
  const x = lerp(prevP && prevP[i] ? prevP[i][0] / 10 : null, q[0] / 10);
  const fl = q[1], moving = fl & 2, shield = fl & 4, inv = fl & 8, face = fl & 64 ? -1 : 1, hit = (fl & 128) && G.phase !== 'play';
  if (inv && !hit && Math.floor(now / 90) % 2 && G.phase === 'play') return;
  const frame = moving ? (Math.floor(now / 130) % 2) + 1 : 0;
  const blink = !moving && (Math.floor(now / 100) + i * 13) % 42 === 0;
  if (hit) { c.save(); c.translate(x, H); c.scale(36, 36); A.drawChar(c, pl.ch, { face, hit: true, t }); c.restore(); }
  else {
    const sp = this.sprite(`p${pl.ch}|${face}|${frame}|${blink ? 1 : 0}`, 46, 58, 23, 52, cc => { cc.scale(36, 36); A.drawChar(cc, pl.ch, { face, frame, blink }); });
    blit(sp, x, H);
  }
  if (shield) {
    c.save(); c.globalAlpha = 0.85; c.lineWidth = 2;
    A.RASTA.forEach((col, j) => { c.strokeStyle = col; c.beginPath(); c.arc(x, H - 21, 24, j * Math.PI * 2 / 3 + t * 2, (j + 1) * Math.PI * 2 / 3 + t * 2); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(x, H - 21, 24, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  if (G.players.length > 1 && (i === G.me || pl.away)) {
    c.save(); c.translate(x, H - 52 + Math.sin(t * 5) * 1.2);
    c.fillStyle = colOf(pl); c.strokeStyle = '#fff'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-4.5, -5); c.lineTo(4.5, -5); c.lineTo(0, 1); c.closePath(); c.fill(); c.stroke();
    if (pl.away) { c.fillStyle = '#fff'; c.font = 'bold 7px sans-serif'; c.textAlign = 'center'; c.fillText('pc', 0, -8); }
    c.restore();
  }
},
// de wolken (bevroren als de klok stilstaat)
tekenWolken({ t, now, a, lerp, blit, s, wi }) {
  const frozen = s.fz > 0 && !(s.fz <= 1 && Math.floor(now / 110) % 2);
  const prevB = vorigeWolken(a);
  for (let i = 0; i < s.b.length; i += 4) {
    const size = s.b[i + 2], id = s.b[i + 3], r = K.RADIUS[size];
    const pi = prevB.get(id);
    const x = lerp(pi == null ? null : G.prev.b[pi] / 10, s.b[i] / 10), y = lerp(pi == null ? null : G.prev.b[pi + 1] / 10, s.b[i + 1] / 10);
    const v = id % 3, pad = r * 1.35;
    const sp = this.sprite(`b${size}|${v}|${frozen ? 1 : 0}|${wi}`, pad * 2, pad * 2.2, pad, pad, cc => A.drawCloud(cc, size, r, 0, size * 3 + v, frozen));
    blit(sp, x, y, frozen ? 0 : Math.sin(t * 2 + id) * 0.08);
  }
}
};

/* ================================================================ invoer */
const hold = { l: 0, r: 0, kl: 0, kr: 0 };
let sentD = 0;
function dirNow() { const l = hold.l || hold.kl, r = hold.r || hold.kr; return l && !r ? -1 : r && !l ? 1 : 0; }
function pushInput() {
if (!G || G.me < 0) return;
const d = dirNow();
if (role === 'join') { if (d !== sentD) { sentD = d; send({ t: 'ki', d }); } }
else if (sim) sim.setInput(G.me, d);
}
function fire() {
if (!G || G.phase !== 'play' || G.paused || G.me < 0) return;
if (role === 'join') send({ t: 'kf' }); else if (sim) sim.fire(G.me);
}
const ptr = new Map();   // pointerId → 'l' | 'r'
app.addEventListener('pointerdown', e => {
const mv = e.target.closest('.mvbtn'), sh = e.target.closest('.shoot');
if (mv) { e.preventDefault(); try { mv.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ } const k = mv.dataset.k; ptr.set(e.pointerId, k); hold[k] = (hold[k] || 0) + 1; mv.classList.add('on'); pushInput(); audio(); }
else if (sh) { e.preventDefault(); sh.classList.add('on'); fire(); audio(); }
});
function ptrUp(e) {
const k = ptr.get(e.pointerId);
if (k) {
  ptr.delete(e.pointerId); hold[k] = Math.max(0, (hold[k] || 1) - 1);
  if (!hold[k]) { const b = app.querySelector(`.mvbtn[data-k="${k}"]`); if (b) b.classList.remove('on'); }
  pushInput();
}
const sh = e.target.closest && e.target.closest('.shoot'); if (sh) sh.classList.remove('on');
}
app.addEventListener('pointerup', ptrUp);
app.addEventListener('pointercancel', ptrUp);
app.addEventListener('contextmenu', e => { if (view === 'game') e.preventDefault(); });
document.addEventListener('keydown', e => {
if (view !== 'game' || !G || e.target.tagName === 'INPUT') return;
if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); hold.kl = 1; pushInput(); }
else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); hold.kr = 1; pushInput(); }
else if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); fire(); }
else if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && !e.repeat && role !== 'join') setPause(!G.paused);
});
document.addEventListener('keyup', e => {
if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { hold.kl = 0; pushInput(); }
else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { hold.kr = 0; pushInput(); }
});

/* ================================================================ lus */
let last = 0, acc = 0, lastBeep = -1, lastTick = -1, hudTick = 0;
function loop(ts) {
requestAnimationFrame(loop);
const dt = Math.min(100, ts - (last || ts)); last = ts;
if (view !== 'game' || !G) return;
fitField();
if (G.phase === 'count' && !G.paused) {
  const left = Math.ceil((COUNT_MS - (performance.now() - G.countStart)) / 700);
  if (left !== lastBeep && left > 0 && left <= 2) { lastBeep = left; sBeep(false); }
}
if ((role === 'host' || role === 'solo') && sim && G.phase === 'play' && !G.paused) {
  acc += dt;
  let n = 0;
  while (acc >= STEP_MS && n++ < 8) { acc -= STEP_MS; hostStep(); if (!G || sim.phase !== 'play') break; }
  if (n >= 8) acc = 0;
  if (G && sim) pushSnap(sim.snap());
}
if (!G) return;
R.draw(performance.now());
if (G.phase === 'play' && G.snap && G.snap.tl <= 10 && G.snap.tl > 0 && G.snap.tl !== lastTick) { lastTick = G.snap.tl; sTick(); }
if (ts - hudTick > 200) { hudTick = ts; updateStats(); }
}
requestAnimationFrame(loop);

/* ================================================================ schermen */
function refresh() { if (view === 'game' && G) { updateHud(); renderSheet(); } else render(); }

function vHome() {
const canJoin = multiOK();
const why = !NET || !NET.available() ? 'Kan hier niet' : !canJoin ? 'Werk eerst de app bij (Instellingen › Updates)' : 'Bij je maat die een spel heeft gemaakt';
return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><h1>High <em>Pressure</em></h1><div class="flag" style="margin-top:10px"></div><p>Dikke rookwolken stuiteren door het beeld. Schiet je wietplant omhoog, knal ze kapot en ontwijk de kleine stukjes. 100 levels, alleen of samen.</p><canvas id="hero" width="800" height="330" aria-hidden="true"></canvas></div>
    <div class="best"><div>Verste level<b>${P.top}</b></div><div>Hoogste score<b>${P.hi.toLocaleString('nl-NL')}</b></div></div>
    <div class="choices">
      <button class="choice" data-a="solo"><span class="ic">${IC.solo}</span><span><b>Alleen spelen</b><span>Kies een level en ga ervoor</span></span></button>
      <button class="choice" data-a="host" ${NET && NET.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Samen: spel maken</b><span>Je maat speelt op zijn eigen telefoon mee in hetzelfde level</span></span></button>
      <button class="choice" data-a="join" ${canJoin ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Samen: meedoen</b><span>${why}</span></span></button>
    </div>
    <details class="rules"><summary><b>Zo werkt het</b></summary><ul>
      <li>Loop met ◀ ▶, schiet met de groene knop. Je wietplant groeit van de grond recht omhoog tot het plafond.</li>
      <li>Raakt een wolk je plant, dan knapt hij in twee kleinere. De kleinste wolkjes verdwijnen.</li>
      <li>Word je geraakt of is de tijd op, dan kost dat een leven en begint het level opnieuw. Samen delen jullie de levens.</li>
      <li>Alle wolken weg = level gehaald, met een bonus voor de tijd die over is.</li>
      <li>Je schiet één plant tegelijk; pas als die weg is kan de volgende. Plakt je plant aan het plafond, dan laat hij los als je nog een keer schiet en gaat er meteen een nieuwe omhoog.</li>
      <li>Raakt een rookwolk het plafond, dan is hij in één keer weg, met alle punten plus een bonus.</li>
      <li>Dubbele plant en plakplant gelden alleen in het level waarin je ze pakt. Het schild gaat mee naar het volgende level, tot het een klap opvangt of je een leven verliest.</li>
      <li>Vier werelden van 25 levels: strand, jungle (plankjes), reggae-stad (muren die wegzakken als een kant leeg is) en de ruimte (minder zwaartekracht). Elke wereld eindigt met een eindbaas.</li>
      ${window.W2Potje ? `<li>Kasteelpunten: elk gehaald level telt mee voor Royal Lounge Castle, vanaf level ${MOEILIJK_VANAF} dubbel. Game over levert niets op.</li>` : ''}
    </ul>
    <div class="items">${K.ITEMS.map(it => `<div><img src="${A.itemURL(it.id)}" alt=""><span><b>${it.name}</b>${it.desc}</span></div>`).join('')}</div>
    </details>
  </div>`;
}
function drawHero() {
const cv = document.getElementById('hero'); if (!cv) return;
const c = cv.getContext('2d'), k = cv.width / W;
c.setTransform(k, 0, 0, k, 0, -k * 135);
A.drawWorld(c, 0, W, H, PAD);
A.drawPlant(c, 168, 168, H, 0.3, CH[0].col, false);
const at = (x, y, sc, fn) => { c.save(); c.translate(x, y); c.scale(sc, sc); fn(); c.restore(); };
at(168, H, 40, () => A.drawChar(c, 0, { face: 1, frame: 1 }));
at(250, H, 40, () => A.drawChar(c, 2, { face: -1 }));
at(330, H, 40, () => A.drawChar(c, 4, { face: -1, frame: 2 }));
at(200, 200, 1, () => A.drawCloud(c, 4, K.RADIUS[4], 0, 12, false));
at(120, 236, 1, () => A.drawCloud(c, 2, K.RADIUS[2], 0, 7, false));
at(290, 222, 1, () => A.drawCloud(c, 3, K.RADIUS[3], 0, 9, false));
at(176, 166, 1, () => A.drawPuff(c, 3, 18, 0.35, 5));
at(60, H - 8, 16, () => A.drawItem(c, 'schild'));
}
function nameField() {
return `<div class="field"><label class="label" for="nm">Jouw naam</label><input class="input" id="nm" data-in="name" value="${esc(myName())}" maxlength="16" placeholder="bijv. Wouter" autocomplete="off"></div>`;
}
function levelPicker(cur, editable) {
const L_ = K.levelDef(cur), wd = K.WORLDS[L_.world];
return `<div class="pick" style="border-left:4px solid ${WORLD_COL[L_.world]}"><span class="big">${cur}</span><span class="w"><b>${wd.name}</b>${L_.boss ? 'Eindbaas · ' : ''}${L_.balls.length} ${L_.balls.length === 1 ? 'wolk' : 'wolken'} · ${Math.floor(L_.time / 60)}:${String(L_.time % 60).padStart(2, '0')} min</span>${editable ? '<button class="btn quiet small" data-a="levels">Ander level</button>' : ''}</div>`;
}
function levelGrid(cur) {
const w = ui.world;
const tabs = K.WORLDS.map((wd, i) => `<button data-a="world" data-v="${i}" aria-pressed="${i === w}" style="${i === w ? `border-color:${WORLD_COL[i]}` : ''}">${wd.name.replace(' & ', ' &amp; ')}<small>${i * 25 + 1}–${i * 25 + 25}</small></button>`).join('');
let grid = '';
for (let n = w * 25 + 1; n <= w * 25 + 25; n++) {
  const open = n <= P.top, boss = n % 25 === 0;
  grid += `<button class="lv ${P.done.includes(n) ? 'done' : ''} ${boss ? 'boss' : ''}" data-a="lv" data-v="${n}" aria-pressed="${n === cur}" ${open ? '' : 'disabled'} aria-label="Level ${n}${open ? '' : ' (nog dicht)'}">${open ? n : IC.lock}</button>`;
}
return `<div class="worlds">${tabs}</div><div class="grid">${grid}</div><p class="note">Een level gaat open als je het vorige haalt. Groen stipje = gehaald, rode rand = eindbaas.</p>`;
}
function charRow(p, i, editable, tag) {
const C = CH[p.ch] || CH[0];
const av = editable ? `<button class="av" data-a="pick" data-i="${i}" aria-label="Figuurtje kiezen"><img class="av" src="${A.avatarURL(p.ch)}" alt=""></button>` : `<img class="av" src="${A.avatarURL(p.ch)}" alt="">`;
return `<div class="pl" style="--c:${C.col}">${av}<span class="nm">${esc(p.name || C.name)}<small>${C.name} · ${tag}</small></span><span></span></div>`;
}
function vSolo() {
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} High Pressure</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <h1 style="font-size:36px">Alleen spelen</h1>
    ${charRow({ name: myName() || 'Jij', ch: S.ch }, 'me', true, 'tik op je gezicht om te wisselen')}
    <div class="field"><div class="label">Level <small>verste: ${P.top}</small></div>${levelGrid(S.level)}</div>
    <div class="sticky"><button class="btn" data-a="startsolo">Start level ${S.level}</button></div>
  </div>`;
}
function vHost() {
const has2 = L.players.length >= 2;
let status;
if (!multiOK()) status = `<div class="status"><span class="pulse off"></span><div><b>Samen spelen kan hier nog niet</b><span class="note">Werk eerst de app bij (Instellingen › Updates).</span></div></div>`;
else if (net.status === 'hosting' || has2) status = `<div class="status"><span class="pulse ${has2 ? 'off' : ''}"></span><div><b>${has2 ? 'Je maat is er!' : 'Wachten op je maat…'}</b><span class="note">${has2 ? 'Kies een level en start.' : 'Laat je maat High Pressure openen en op Samen: meedoen tikken.'}</span></div></div>`;
else status = `<div class="status"><span class="pulse off"></span><div><b>Niet zichtbaar voor je maat</b><span class="note">${(NET.mode ? NET.mode() : NET.via()) === 'inet' || !nearby() ? (navigator.onLine === false ? 'Zonder internet lukt het niet.' : 'Via internet lukt het nu niet.') : 'Zet Bluetooth en wifi aan.'}</span></div><button class="btn quiet small" data-a="readvertise">Opnieuw</button></div>`;
const rows = L.players.map((p, i) => charRow(p, i, true, i === 0 ? 'Jij' : 'Andere telefoon')).join('')
  + (has2 ? '' : `<div class="pl empty"><span class="av"></span><span class="nm">Nog niemand<small>Je maat komt hier te staan</small></span><span></span></div>`);
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} High Pressure</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <h1 style="font-size:36px">Samen spelen</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${status}
    ${netBadge()}
    ${nameField()}
    <div class="field"><div class="label">Spelers <small>tik op een gezicht om te wisselen</small></div><div class="players">${rows}</div></div>
    <div class="field"><div class="label">Beginnen bij</div>${levelPicker(L.level, true)}</div>
    <p class="note">Jullie spelen samen in hetzelfde level en delen de levens. Valt de verbinding weg, dan speelt de computer even voor je maat.</p>
    <div class="sticky"><button class="btn" data-a="start" ${has2 ? '' : 'disabled'}>${has2 ? `Start level ${L.level}` : 'Wachten op je maat'}</button></div>
  </div>`;
}
function vJoin() {
const st = net.status;
let body = '';
const myAv = charRow({ name: myName() || 'Jij', ch: S.ch }, 'me', true, 'jouw figuurtje · tik om te wisselen');
if (st === 'idle' || st === 'lost') {
  body = `${nameField()}${myAv}
      ${st === 'lost' ? '<p class="err">De verbinding met je maat is weg.</p>' : ''}
      <button class="btn" data-a="search">Zoeken naar het spel</button>
      <p class="note">Je maat moet in High Pressure op Samen: spel maken hebben getikt.</p>`;
} else if (st === 'searching') {
  const list = [...net.found.entries()];
  const inet = NET.via && NET.via() === 'inet';
  body = `<div class="status"><span class="pulse"></span><div><b>${inet ? 'Verbinden via internet…' : 'Zoeken in de buurt…'}</b><span class="note">${inet ? 'Vul de spelcode in van je maat.' : 'Houd de telefoons bij elkaar.'}</span></div></div>
      <div class="list">${list.map(([id, nm]) => `<button class="btn" data-a="connect" data-id="${esc(id)}">Meedoen met ${esc(nm)}</button>`).join('')}</div>
      <button class="btn quiet" data-a="stopsearch">Stoppen</button>`;
} else if (st === 'connecting') {
  body = `<div class="status"><span class="pulse"></span><b>Verbinden met ${esc(net.hostName || 'je maat')}…</b></div>`;
} else if (st === 'connected') {
  const lb = net.lobby;
  body = `<div class="status"><span class="pulse"></span><div><b>${lb ? `Wachten tot ${esc(lb.host)} start…` : 'Verbonden'}</b><span class="note">${net.busy ? 'Er loopt nog een spel. Je doet mee zodra het volgende begint.' : 'Het level begint vanzelf op jouw telefoon.'}</span></div></div>
      ${nameField()}
      ${lb ? `<div class="field"><div class="label">Spelers</div><div class="players">${lb.players.map(p => p.tok === TOK ? charRow(p, 'me', true, 'Jij · tik om te wisselen') : charRow(p, -1, false, 'Maakt het spel')).join('')}</div></div>
      <div class="field"><div class="label">Beginnen bij</div>${levelPicker(lb.level, false)}</div>` : ''}
      <button class="btn quiet" data-a="leave">Weggaan</button>`;
}
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} High Pressure</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <h1 style="font-size:36px">Meedoen</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${st === 'idle' || st === 'lost' || st === 'searching' ? netBadge() : ''}
    ${body}
    <div class="tip">${NET && NET.tip ? NET.tip() : ''}</div>
  </div>`;
}

/* ---------- spelscherm: één keer opbouwen, daarna alleen bijwerken ---------- */
function buildGame() {
const me = G.me >= 0 ? G.players[G.me] : null;
app.innerHTML = `<div class="game" style="--me:${colOf(me)}">
    <div class="hud"><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button><div class="lives" id="lives"></div><div class="mid" id="mid"></div><div class="score" id="score"></div><button class="iconbtn" data-a="mute" id="mute" aria-label="Muziek aan of uit"></button></div>
    <div class="tbar" id="tbar"><i></i></div>
    <div class="stage" id="stage"><div class="fieldbox" id="fieldbox"><canvas></canvas><div class="banner" id="banner"></div></div></div>
    <div class="stats" id="stats"></div>
    <div class="ctl ${S.swap ? 'swap' : ''}">
      <div class="mv"><button class="mvbtn" data-k="l" aria-label="Naar links">${IC.left}</button><button class="mvbtn" data-k="r" aria-label="Naar rechts">${IC.right}</button></div>
      <button class="shoot" aria-label="Schieten"><img src="${A.leafURL()}" alt=""><span>SCHIET</span></button>
    </div>
  </div><div id="sheethost"></div>`;
R.attach(document.getElementById('fieldbox'));
fitKey = ''; fitField(true);
hold.l = hold.r = hold.kl = hold.kr = 0; ptr.clear(); sentD = 0;
W2a(true);
updateHud(); renderSheet();
}
let fitKey = '';
function fitField(force) {
const st = document.getElementById('stage'); if (!st) return;
const w = st.clientWidth, h = st.clientHeight, key = w + 'x' + h + ':' + (window.devicePixelRatio || 1);
if (!force && key === fitKey) return;
fitKey = key;
const sc = Math.max(0.3, Math.min(w / W, h / (H + PAD)));
const fb = document.getElementById('fieldbox'); fb.style.width = Math.floor(W * sc) + 'px'; fb.style.height = Math.floor((H + PAD) * sc) + 'px';
R.fit(sc);
}
window.addEventListener('resize', () => { if (view === 'game') fitField(); });
function updateHud() {
if (view !== 'game' || !G) return;
const bn = document.getElementById('banner'); if (!bn) return;
const b = G.paused ? { title: 'Pauze', sub: role === 'join' ? 'Je maat heeft het spel op pauze gezet' : 'Tik op ⋯ om door te gaan' } : G.banner;
const want = b ? `<div style="${b.color ? `border-color:${b.color}` : ''}">${b.img ? `<img src="${b.img}" alt="">` : ''}<h2 style="${b.color ? `color:${b.color}` : ''}">${b.title}</h2>${b.sub ? `<p>${b.sub}</p>` : ''}</div>` : '';
if (bn.dataset.k !== want) { bn.innerHTML = want; bn.dataset.k = want; }
const mute = document.getElementById('mute');
if (mute) { const h = S.music && S.sound ? IC.note : IC.noteoff; if (mute.dataset.k !== h) { mute.innerHTML = h; mute.dataset.k = h; } }
updateStats();
}
function updateStats() {
if (!G) return;
const lives = document.getElementById('lives'), mid = document.getElementById('mid'), score = document.getElementById('score'), tbar = document.getElementById('tbar'), row = document.getElementById('stats');
if (!lives) return;
const lv = G.snap ? G.snap.lv : G.lives, leaf = A.leafURL();
const lh = lv <= 5 ? Array.from({ length: lv }, () => `<img src="${leaf}" alt="">`).join('') || '<b>0</b>' : `<img src="${leaf}" alt=""><b>×${lv}</b>`;
const lk = 'l' + lv; if (lives.dataset.k !== lk) { lives.innerHTML = lh; lives.dataset.k = lk; lives.setAttribute('aria-label', lv + ' levens'); }
const L_ = K.levelDef(G.level || 1);
const mh = `<b>Level ${G.level}</b><small>${K.WORLDS[L_.world].name}${L_.boss ? ' · eindbaas' : ''}</small>`;
if (mid.dataset.k !== mh) { mid.innerHTML = mh; mid.dataset.k = mh; }
const sc = G.snap ? G.snap.sc : G.score;
const sh = `${sc.toLocaleString('nl-NL')}<small>punten</small>`;
if (score.dataset.k !== sh) { score.innerHTML = sh; score.dataset.k = sh; }
const tl = G.snap ? G.snap.tl : L_.time, pct = Math.max(0, Math.min(100, tl / L_.time * 100));
const bar = tbar.firstChild; bar.style.width = pct + '%'; tbar.classList.toggle('hot', tl <= 10);
let html = '';
if (R.msg && R.msg.until > performance.now()) html = esc(R.msg.t);
else if (G.snap && G.me >= 0 && G.snap.p[G.me]) {
  const f = G.snap.p[G.me][1];
  html = `<span class="st ${f & 16 ? '' : 'off'}"><img src="${A.itemURL('dubbel')}" alt="Dubbele plant"></span><span class="st ${f & 32 ? '' : 'off'}"><img src="${A.itemURL('plak')}" alt="Plakplant"></span><span class="st ${f & 4 ? '' : 'off'}"><img src="${A.itemURL('schild')}" alt="Schild"></span><span class="st ${G.snap.fz ? '' : 'off'}"><img src="${A.itemURL('chill')}" alt="Chill">${G.snap.fz ? G.snap.fz : ''}</span><span class="st">${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}</span>`;
  const mate = G.players.findIndex((p, i) => i !== G.me);
  if (mate >= 0) { const mp = G.players[mate]; html += `<span class="st mate"><img class="av" src="${A.avatarURL(mp.ch)}" alt="">${esc(mp.name)}${mp.away ? ' (pc)' : ''}</span>`; }
}
if (row.dataset.k !== html) { row.innerHTML = html; row.dataset.k = html; }
}

/* ---------- vellen ---------- */
function tog(key, title, desc) { return `<div class="row"><div><b>${title}</b>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
function sheetSettings() {
return `<div class="sheet-head"><h2>Instellingen</h2><button class="btn quiet small" data-a="close">Klaar</button></div>
    ${tog('sound', 'Geluid')}
    ${tog('music', 'Reggae-muziek', 'Eigen deuntje tijdens het spelen')}
    ${tog('vibrate', 'Trillen')}
    ${tog('swap', 'Knoppen omdraaien', 'Schieten links, lopen rechts')}
    <p class="note">Op een laptop: ← → (of A D) om te lopen, spatie of ↑ om te schieten, P voor pauze.</p>`;
}
function sheetPick() {
const who = ui.pick;
let cur = S.ch; const taken = new Map();
if (role === 'host' && L && typeof who === 'number') { cur = L.players[who].ch; L.players.forEach((q, j) => { if (j !== who) taken.set(q.ch, q.name || 'Speler'); }); }
else if (role === 'join' && net.lobby) net.lobby.players.forEach(p => { if (p.tok !== TOK) taken.set(p.ch, p.name); });
return `<div class="sheet-head"><h2>Kies je figuurtje</h2><button class="btn quiet small" data-a="close">Klaar</button></div>
    <div class="chars">${CH.map((c, i) => `<button class="charbtn" data-a="char" data-v="${i}" aria-pressed="${i === cur}"><img src="${A.avatarURL(i)}" alt=""><b>${c.name}</b><small>${c.desc}</small>${taken.has(i) ? `<span class="who">nu: ${esc(taken.get(i))}</span>` : ''}</button>`).join('')}</div>
    ${taken.size ? '<p class="note">Kies je het figuurtje van je maat, dan ruilen jullie.</p>' : ''}`;
}
function sheetLevels() {
return `<div class="sheet-head"><h2>Level kiezen</h2><button class="btn quiet small" data-a="close">Klaar</button></div>${levelGrid(L ? L.level : S.level)}`;
}
function sheetMenu() {
const lead = role !== 'join';
return `<div class="sheet-head"><h2>Menu</h2><button class="btn quiet small" data-a="close">Sluiten</button></div>
    <div class="list">
      ${lead && (G.phase === 'play' || G.phase === 'count' || G.paused) ? `<button class="btn" data-a="pause">${G.paused ? 'Doorgaan' : 'Pauze'}</button>` : ''}
      <button class="btn quiet" data-a="settings">Instellingen</button>
      ${role === 'host' ? '<button class="btn quiet" data-a="tolobby">Stoppen, terug naar de lobby</button>' : role === 'solo' ? '<button class="btn quiet" data-a="tosolo">Stoppen, ander level kiezen</button>' : '<button class="btn quiet" data-a="leave">Spel verlaten</button>'}
    </div>`;
}
function sheetResult() {
if (!G || !G.result) return '';
const m = G.result, won = m.t === 'won', lead = role !== 'join';
const me = G.me >= 0 ? G.players[G.me] : G.players[0];
const lvl = m.level || K.LEVELS_N;
return `<div class="result"><img src="${A.avatarURL(me.ch, true)}" alt=""><h2 style="color:${won ? 'var(--accent)' : 'var(--warn)'}">${won ? 'Alle 100 levels gehaald!' : 'Game over'}</h2>
    <p class="note">${won ? 'Rookvrij van strand tot ruimte. Respect.' : `Gestrand in level ${lvl}. Je kunt meteen weer verder vanaf dit level.`}</p>
    <div class="nums"><div>Score<b>${(m.score || 0).toLocaleString('nl-NL')}</b></div><div>Level<b>${lvl}</b></div><div>Hoogste ooit<b>${P.hi.toLocaleString('nl-NL')}</b></div></div></div>
    <div class="list">${lead ? `${won ? '' : `<button class="btn" data-a="again">Verder vanaf level ${lvl}</button>`}<button class="btn ${won ? '' : 'quiet'}" data-a="${role === 'host' ? 'tolobby' : 'tosolo'}">${role === 'host' ? 'Terug naar de lobby' : 'Ander level kiezen'}</button>`
      : `<p class="note" style="text-align:center">Wachten tot ${esc(net.hostName || 'je maat')} verder gaat…</p><button class="btn quiet" data-a="leave">Spel verlaten</button>`}</div>`;
}
function sheetHTML() {
if (!ui.sheet) return '';
const fn = { settings: sheetSettings, menu: sheetMenu, result: sheetResult, pick: sheetPick, levels: sheetLevels }[ui.sheet];
if (!fn || ((ui.sheet === 'menu' || ui.sheet === 'result') && !G)) return '';
const inner = fn(); if (!inner) return '';
return `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner}</div></div>`;
}
function renderSheet() { window.W2Spel.blad(sheetHTML); }
function render() {
if (view === 'game' && G) { renderSheet(); return; }
const html = (view === 'host' && L ? vHost() : view === 'join' ? vJoin() : view === 'solo' ? vSolo() : vHome()) + '<div id="sheethost"></div>';
window.W2Spel.vervang(app, html, 'nm');
if (view === 'home') drawHero();
renderSheet();
}

/* ================================================================ kliks */
function closeSheet() { ui.sheet = (ui.sheet === 'settings' && G && G.result) ? 'result' : null; ui.pick = null; }
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign(window.W2Spel.arcadeKnoppen({ ui, net, naar: v => { view = v; }, G: () => G, leaveNet, openHost, openJoin, advertise, search, setPause }), {
  solo() { role = 'solo'; view = 'solo'; ui.world = K.worldOf(S.level); },
  close() { closeSheet(); },
  tog({ el }) {
    S[el.dataset.k] = !S[el.dataset.k];
    saveS();
    if (el.dataset.k === 'vibrate') buzz(30);
    if (el.dataset.k === 'sound') poof(3);
    if (el.dataset.k === 'swap' && view === 'game') { const ct = app.querySelector('.ctl'); if (ct) ct.classList.toggle('swap', S.swap); }
    musicFor();
  },
  mute() { S.music = !(S.music && S.sound); if (S.music) S.sound = true; saveS(); audio(); musicFor(); updateHud(); return []; },
  pick({ el }) { ui.pick = el.dataset.i === 'me' ? 'me' : +el.dataset.i; ui.sheet = 'pick'; },
  char({ el }) {
    const v = +el.dataset.v;
    if (role === 'host' && L && typeof ui.pick === 'number') pickChar(ui.pick, v);
      else { S.ch = v; saveS(); if (role === 'join' && net.status === 'connected') send({ t: 'ch', ch: v }); }
    closeSheet();
  },
  levels() { ui.world = K.worldOf(L ? L.level : S.level); ui.sheet = 'levels'; },
  world({ el }) { ui.world = +el.dataset.v; },
  lv({ el }) {
    const n = clampLv(+el.dataset.v);
    if (L && role === 'host') { L.level = n; lobbyChanged(); ui.sheet = null; } else { S.level = n; saveS(); }
  },
  startsolo() { audio(); startGame(S.level); return []; },
  start() { audio(); startGame(L.level); return []; },
  again() { const lvl = G && G.result ? (G.result.level || 1) : 1; ui.sheet = null; startGame(lvl); return []; },
  tolobby() { stopGame(true); return []; },
  tosolo() { stopGame(false); return []; },
  stopsearch() { NET.stop(); net.status = 'idle'; },
  connect({ el }) { net.status = 'connecting'; net.hostName = net.found.get(el.dataset.id) || ''; NET.connect(el.dataset.id); }
});

app.addEventListener('click', e => {
const el = e.target.closest('[data-a]');
if (!el) return;
const a = el.dataset.a;
if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; if (ui.sheet === 'result') return; closeSheet(); refresh(); return; }
const knopUit = window.W2Spel.knop(KNOP, a, { el });
if (knopUit) return knopUit[0];
refresh();
});
app.addEventListener('input', e => {
if (e.target.dataset.in !== 'name') return;
const v = e.target.value; setName(v);
if (role === 'host' && L) { L.players[0].name = v.trim() || 'Jij'; clearTimeout(nameT); nameT = setTimeout(lobbyChanged, 400); }
if (role === 'join' && net.status === 'connected') { clearTimeout(nameT); nameT = setTimeout(() => send({ t: 'name', name: v.trim() || 'Speler' }), 500); }
});
let nameT = 0;
window.__w2back = function () {
if (ui.sheet && ui.sheet !== 'result') { closeSheet(); refresh(); return true; }
if (view === 'game') { if (role !== 'join' && G && !G.paused && G.phase !== 'over' && G.phase !== 'won') setPause(true); ui.sheet = 'menu'; refresh(); return true; }
if (view !== 'home') { leaveNet(); view = 'home'; ui.sheet = null; render(); return true; }
return false;
};
window.addEventListener('pagehide', () => { MUS.stop(); if (role) leaveNet(); });
document.addEventListener('visibilitychange', () => {
if (document.hidden && (role === 'host' || role === 'solo') && G && (G.phase === 'play' || G.phase === 'count') && !G.paused) setPause(true);
musicFor();
});
if (document.fonts && document.fonts.load) document.fonts.load('800 24px "Bricolage Grotesque"').then(() => { if (view === 'home') render(); }).catch(() => {});
render();
// voor de browsertest
window.__pressure = { get G() { return G; }, get sim() { return sim; }, get L() { return L; }, get view() { return view; }, get music() { return MUS.on; } };
