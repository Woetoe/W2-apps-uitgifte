// dampoe: het script van de pagina (stond eerder in index.html).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global advertise, clientMsg, hostGone, hostMsg, hostStep, leaveNet, lobbyChanged, openHost, openJoin, peerGone,
   pickChar, pushSnap, search, setPause, startGame, stopGameToLobby, W2a -- namen uit de andere scripts van deze pagina */
/* exported boomsThisFrame, buildGame, countTimer, pending, ROUND_PAUSE, roundTimer, sDie, sDrop, sendTo, sItem,
   sKick, sShield, sWall, sWin */
const K = window.DAMPOE, A = window.DAMPOE_ART;
const NET = window.W2 && W2.net;
const GAME = 'dampoe';
const app = document.getElementById('app');
const { W, H } = K;

const MAXP = 4, STEP_MS = 1000 / 60, FRAME_EVERY = 3, FRAME_MS = FRAME_EVERY * STEP_MS, COUNT_MS = 2400, ROUND_PAUSE = 3000;
const LEVEL_NAME = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const SHRINK_OPTS = [[0, 'Nooit'], [90, '1½ min'], [150, '2½ min']];
const ROUND_OPTS = [1, 3, 5];
const BLOCK_OPTS = [['few', 'Weinig'], ['normal', 'Normaal'], ['many', 'Veel']];
const esc = window.W2Spel.escLetterlijk;
const CH = A.CHARS;
const colOf = p => CH[p.ch] ? CH[p.ch].col : '#888';

const IC = {
back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
host: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9.5a8 8 0 0 0 0 7M19 9.5a8 8 0 0 1 0 7M2.5 7.5a12 12 0 0 0 0 11M21.5 7.5a12 12 0 0 1 0 11"/></svg>',
join: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="2.5" y="6" width="7" height="13" rx="2"/><rect x="14.5" y="6" width="7" height="13" rx="2"/><path d="M10.5 12.5h3M12 11l1.5 1.5L12 14"/></svg>',
arrows: '<svg class="ar" viewBox="0 0 100 100" fill="currentColor"><path d="M50 8l9 11H41zM50 92l9-11H41zM8 50l11-9v18zM92 50l-11-9v18z"/></svg>'
};

/* ---------------- instellingen ---------------- */
const SKEY = 'dampoe-settings';
const S = Object.assign({
sound: true, vibrate: true, ch: 0, ch2: 1, name2: 'Speler 2', bots: [{ level: 'normal', ch: 2 }], botLevel: 'normal',
local2: false, rounds: 3, shrink: 150, blocks: 'normal'
}, (() => { try { return JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (e) { return {}; } })());
if (!ROUND_OPTS.includes(S.rounds)) S.rounds = 3;
if (!SHRINK_OPTS.some(o => o[0] === S.shrink)) S.shrink = 150;
if (!BLOCK_OPTS.some(o => o[0] === S.blocks)) S.blocks = 'normal';
const validCh = v => (Number.isInteger(v) && v >= 0 && v < CH.length ? v : 0);
S.ch = validCh(S.ch); S.ch2 = validCh(S.ch2);
const saveS = () => window.W2Spel.bewaar(SKEY, S);
const myName = () => { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
const TOK = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ---------------- toestand ---------------- */
let view = 'home';          // home | host | join | game
let role = null;            // host | join   (host = ook alleen tegen de computer)
const ui = { sheet: null, pick: null };
const net = { status: 'idle', found: new Map(), hostName: '', peers: new Map(), err: '', lobby: null, busy: false };
let L = null;               // lobby (alleen bij de host)
let G = null;               // lopend spel
let sim = null;             // simulatie (alleen bij de host)
let pending = [], roundTimer = 0, countTimer = 0;

// Verbinding met de andere telefoons: gedeeld met de andere groepsspellen (netgame.js); berichten blijven gelijk.
const NG = W2NetGame.groep({ game: GAME, net, rol: () => role, hi: () => ({ tok: TOK, ch: S.ch }),
hostMsg: (id, m) => hostMsg(id, m), clientMsg: m => clientMsg(m), peerGone: id => peerGone(id), hostGone: () => hostGone(),
refresh: () => refresh(), render: () => render() });
const multiOK = NG.ok, netBadge = NG.badge, nearby = NG.nearby, send = NG.send, sendTo = NG.sendTo;
const remoteCount = () => L ? L.players.filter(p => p.kind === 'human' && p.tok !== TOK).length : 0;

/* ---------------- geluid en trillen ---------------- */
let ac = null, noiseBuf = null;
function audio() {
if (!S.sound) return null;
try {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
} catch (e) { return null; }
}
function tone(f, d, type, vol, delay, f2) {
const a = audio(); if (!a) return;
try {
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
} catch (e) { /* geluid kan niet: niet erg */ }
}
// Een scheet, nagemaakt: zaagtand met een trillende toonhoogte door een laagdoorlaat, plus wat ruis.
function fartSound(dur, pitch, vol) {
const a = audio(); if (!a) return;
try {
  const t = a.currentTime;
  const o = a.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(pitch * (1.15 + Math.random() * 0.3), t);
  o.frequency.exponentialRampToValueAtTime(pitch * (0.55 + Math.random() * 0.2), t + dur);
  const lfo = a.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 16 + Math.random() * 16;
  const lg = a.createGain(); lg.gain.value = pitch * 0.45;
  lfo.connect(lg); lg.connect(o.frequency);
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380 + Math.random() * 160; f.Q.value = 5;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.025);
  g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(a.destination);
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = a.createBufferSource(); n.buffer = noiseBuf;
  const nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 200; nf.Q.value = 1.2;
  const ng = a.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(vol * 0.9, t + 0.03); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(nf); nf.connect(ng); ng.connect(a.destination);
  o.start(t); lfo.start(t); n.start(t);
  o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05); n.stop(t + dur + 0.05);
} catch (e) { /* geluid kan niet: niet erg */ }
}
const buzz = p => { if (S.vibrate) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
const sBeep = hi => tone(hi ? 990 : 620, hi ? 0.22 : 0.09, 'square', 0.05);
const sDrop = () => fartSound(0.13, 170, 0.05);
const sBoom = () => fartSound(0.45 + Math.random() * 0.35, 62 + Math.random() * 40, 0.15);
const sItem = () => tone(660, 0.14, 'triangle', 0.09, 0, 1320);
const sDie = () => tone(520, 0.55, 'triangle', 0.08, 0, 110);
const sKick = () => tone(260, 0.06, 'square', 0.05, 0, 140);
const sWall = () => tone(95, 0.07, 'square', 0.04);
const sShield = () => { tone(880, 0.1, 'triangle', 0.08); tone(1175, 0.14, 'triangle', 0.08, 0.08); };
const sWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, i * 0.09));



let boomsThisFrame = 0;

/* ================================================================ tekenen */
const R = {
cv: null, c: null, cell: 32, dpr: 1, deadAt: [], shake: 0, fx: [], staticKey: '', layer: null, sprites: new Map(), msg: null,
attach(box) { this.cv = box.querySelector('canvas'); this.c = this.cv.getContext('2d'); },
fit(cell) {
  this.dpr = Math.min(3, window.devicePixelRatio || 1);
  this.cell = cell;
  this.cv.width = Math.round(cell * W * this.dpr); this.cv.height = Math.round(cell * H * this.dpr);
  this.cv.style.width = cell * W + 'px'; this.cv.style.height = cell * H + 'px';
  this.staticKey = ''; this.sprites.clear();
},
pop(i, id, shield) { this.fx.push({ i, id, t0: performance.now(), shield }); },
killMsg(e) {
  if (!G) return;
  const v = G.players[e[1]], by = e[3];
  let t;
  if (e[2] === 1) t = `${v.name} is geplet door de muur`;
  else if (by === e[1]) t = `${v.name} stikte in eigen stank`;
  else if (by >= 0 && G.players[by]) t = `${G.players[by].name} stonk ${v.name} weg`;
  else t = `${v.name} ligt eruit`;
  this.msg = { t, until: performance.now() + 2200 };
},
// Vaste laag: vloer en stenen blokken (verandert alleen bij krimpen)
staticLayer(g) {
  let key = '';
  for (let i = 0; i < g.length; i++) key += g[i] === '#' ? '#' : '.';
  if (key === this.staticKey && this.layer) return this.layer;
  this.staticKey = key;
  const cv = this.layer || document.createElement('canvas');
  cv.width = this.cv.width; cv.height = this.cv.height;
  const c = cv.getContext('2d'), s = this.cell * this.dpr;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    c.save(); c.translate((x + 0.5) * s, (y + 0.5) * s); c.scale(s, s);
    if (key[y * W + x] === '#') {
      const border = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      const pillar = x % 2 === 0 && y % 2 === 0;
      A.drawHard(c, border, !border && !pillar);
    } else A.drawFloor(c, x, y);
    c.restore();
  }
  this.layer = cv;
  return cv;
},
sprite(key, w, h, ox, oy, fn) {
  let sp = this.sprites.get(key);
  if (sp) return sp;
  const s = this.cell * this.dpr;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s);
  const c = cv.getContext('2d'); c.translate(ox * s, oy * s); c.scale(s, s); fn(c);
  sp = { cv, ox: ox * s, oy: oy * s };
  this.sprites.set(key, sp);
  return sp;
},
draw(now) {
  if (!this.c || !G || !G.snap) return;
  const c = this.c, s = this.cell * this.dpr, snap = G.snap;
  boomsThisFrame = 0;
  // tussen twee momentopnames in (alleen bij meedoen)
  let a = 1;
  if (role !== 'host' && G.prev) a = Math.max(0, Math.min(1, (now - G.snapAt) / FRAME_MS));
  const lerp = (p, q) => (p == null ? q : p + (q - p) * a);
  c.setTransform(1, 0, 0, 1, 0, 0);
  let sx = 0, sy = 0;
  if (this.shake > 0.2) { sx = (Math.random() - 0.5) * this.shake * this.dpr; sy = (Math.random() - 0.5) * this.shake * this.dpr; this.shake *= 0.82; } else this.shake = 0;
  c.drawImage(this.staticLayer(snap.g), sx, sy);
  c.translate(sx, sy);
  const t = now / 1000;
  const at = (x, y, fn) => { c.save(); c.translate(x * s, y * s); c.scale(s, s); fn(); c.restore(); };
  const blit = (sp, x, y) => c.drawImage(sp.cv, x * s - sp.ox, y * s - sp.oy);
  const r = { c, s, t, now, a, lerp, at, blit, snap };
  this.drawDozen(r);
  this.drawScheten(r);
  this.drawWolken(r);
  this.drawSpelers(r);
  this.drawFx(r);
  c.setTransform(1, 0, 0, 1, 0, 0);
},
// dozen en power-ups
drawDozen(r) {
  const { t, blit, snap } = r;
  const g = snap.g;
  for (let i = 0; i < g.length; i++) {
    const ch = g[i], x = i % W, y = (i - x) / W;
    if (ch === 'x') blit(this.sprite('crate', 1, 1.1, 0.5, 0.5, cc => A.drawCrate(cc)), x + 0.5, y + 0.5);
    else if (K.ICH[ch]) {
      const id = K.ITEMS[K.ICH[ch] - 1].id;
      blit(this.sprite('it' + id, 1, 1.1, 0.5, 0.5, cc => { cc.scale(0.86, 0.86); A.drawItem(cc, id); }), x + 0.5, y + 0.5 + Math.sin(t * 3 + i) * 0.03);
    }
  }
},
// gelegde scheten
drawScheten(r) {
  const { c, t, a, lerp, at, snap } = r;
  const prevF = new Map(); if (G.prev && a < 1) G.prev.f.forEach(f => prevF.set(f[4], f));
  for (const f of snap.f) {
    const pf = prevF.get(f[4]);
    const fx = lerp(pf && pf[0], f[0]) / 100, fy = lerp(pf && pf[1], f[1]) / 100;
    const owner = G.players[f[3]];
    at(fx + 0.5, fy + 0.5, () => A.drawFart(c, t + f[4] * 0.37, f[2], owner ? colOf(owner) : null));
  }
},
// stinkwolken
drawWolken(r) {
  const { c, t, at } = r, g = r.snap.g;
  for (let i = 0; i < g.length; i++) {
    const ch = g.charCodeAt(i);
    if (ch >= 49 && ch <= 52) { const x = i % W, y = (i - x) / W; at(x + 0.5, y + 0.5, () => A.drawCloud(c, ch - 48, i, t)); }
  }
},
// spelers, van achter naar voor
drawSpelers(r) {
  const { c, t, now, a, lerp, at, blit, snap } = r;
  const prevP = G.prev && a < 1 ? G.prev.p : null;
  const order = snap.p.map((q, i) => i).sort((i, j) => snap.p[i][1] - snap.p[j][1]);
  for (const i of order) {
    const q = snap.p[i], pq = prevP && prevP[i];
    const pl = G.players[i]; if (!pl) continue;
    const x = lerp(pq && pq[0], q[0]) / 100, y = lerp(pq && pq[1], q[1]) / 100;
    const alive = q[3] & 1, moving = q[3] & 2, shield = q[3] & 4, inv = q[3] & 8;
    if (!alive) {
      const dt = (now - (this.deadAt[i] || 0)) / 1000;
      if (dt > 1.6 || !this.deadAt[i]) continue;
      c.save(); c.globalAlpha = Math.max(0, 1 - dt / 1.6);
      at(x + 0.5, y + 0.5 - dt * 0.4, () => { c.rotate(Math.sin(dt * 14) * 0.25); A.drawChar(c, pl.ch, 3, 0, { dead: true }); });
      c.restore();
      continue;
    }
    if (inv && Math.floor(now / 90) % 2) continue;
    const frame = moving ? (Math.floor(now / 140) % 2) + 1 : 0;
    const blink = !moving && (Math.floor(now / 100) + i * 13) % 38 === 0;
    const key = `p${pl.ch}|${q[2]}|${frame}|${shield ? 1 : 0}|${blink ? 1 : 0}`;
    const sp = this.sprite(key, 1.3, 1.5, 0.65, 0.95, cc => A.drawChar(cc, pl.ch, q[2], frame, { peg: !!shield, blink }));
    blit(sp, x + 0.5, y + 0.5);
    // eigen figuurtje: pijltje erboven
    if (i === G.me || i === G.me2) {
      at(x + 0.5, y - 0.12 + Math.sin(t * 5) * 0.03, () => {
        c.fillStyle = colOf(pl); c.strokeStyle = '#fff'; c.lineWidth = 0.04;
        c.beginPath(); c.moveTo(-0.1, -0.12); c.lineTo(0.1, -0.12); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke();
      });
    }
  }
},
// gepakte power-ups even laten zien
drawFx(r) {
  const { c, now, at, snap } = r;
  this.fx = this.fx.filter(p => now - p.t0 < 800);
  for (const p of this.fx) {
    const q = snap.p[p.i]; if (!q) continue;
    const k = (now - p.t0) / 800;
    c.save(); c.globalAlpha = 1 - k;
    at(q[0] / 100 + 0.5, q[1] / 100 - 0.4 - k * 0.6, () => { c.scale(0.55, 0.55); A.drawItem(c, p.id); });
    c.restore();
  }
},
};

/* ================================================================ invoer */
const input = [{ d: 0, sent: 0 }, { d: 0, sent: 0 }];
const keys = { a: new Set(), b: new Set() };
function setDir(who, d) {
const inp = input[who]; if (inp.d === d) return;
inp.d = d; pushInput(who);
}
function pushInput(who) {
if (!G) return;
const idx = who === 0 ? G.me : G.me2;
if (idx < 0) return;
const d = input[who].d;
if (role === 'host') { if (sim && G.players[idx].kind !== 'cpu') sim.setInput(idx, d); }
else if (input[who].sent !== d) { input[who].sent = d; send({ t: 'ki', d }); }
}
function press(who) {
if (!G || G.phase !== 'play' || G.paused) return;
const idx = who === 0 ? G.me : G.me2;
if (idx < 0 || !G.alive[idx]) return;
if (role === 'host') { if (sim && G.players[idx].kind !== 'cpu') sim.drop(idx); }
else send({ t: 'kf' });
}
// stuurknop: vinger ergens op de cirkel, de richting is de grootste kant
const padPtr = new Map();
function padDir(el, ev) {
const r = el.getBoundingClientRect();
// Richting zoals op het scherm: de speler bovenaan ziet het veld op z'n kop, dus "van mij af" = omlaag op het scherm.
const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
const knob = el.querySelector('.knob');
const m = Math.hypot(dx, dy), max = r.width * 0.32, k = m > max ? max / m : 1, f = el.dataset.flip ? -1 : 1;
if (knob) knob.style.transform = `translate(${dx * k * f}px,${dy * k * f}px)`;   // de knop zelf is gedraaid
if (m < r.width * 0.09) return 0;
return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1);
}
app.addEventListener('pointerdown', e => {
const pad = e.target.closest('.pad'), fb = e.target.closest('.fartbtn');
if (pad) { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ } padPtr.set(e.pointerId, pad); pad.classList.add('on'); setDir(+pad.dataset.who, padDir(pad, e)); }
else if (fb) { e.preventDefault(); fb.classList.add('on'); press(+fb.dataset.who); audio(); }
});
app.addEventListener('pointermove', e => { const pad = padPtr.get(e.pointerId); if (pad) setDir(+pad.dataset.who, padDir(pad, e)); });
function padUp(e) {
const pad = padPtr.get(e.pointerId);
if (pad) { padPtr.delete(e.pointerId); pad.classList.remove('on'); const kn = pad.querySelector('.knob'); if (kn) kn.style.transform = ''; if (![...padPtr.values()].includes(pad)) setDir(+pad.dataset.who, 0); }
const fb = e.target.closest && e.target.closest('.fartbtn'); if (fb) fb.classList.remove('on');
}
app.addEventListener('pointerup', padUp);
app.addEventListener('pointercancel', padUp);
app.addEventListener('contextmenu', e => { if (view === 'game') e.preventDefault(); });
// toetsenbord (laptop): pijltjes + spatie; tweede speler WASD + E
const KEYMAP = { ArrowUp: ['a', 1], ArrowRight: ['a', 2], ArrowDown: ['a', 3], ArrowLeft: ['a', 4], w: ['b', 1], d: ['b', 2], s: ['b', 3], a: ['b', 4], W: ['b', 1], D: ['b', 2], S: ['b', 3], A: ['b', 4] };
function keyDir(set) { const arr = [...set]; return arr.length ? arr[arr.length - 1] : 0; }
document.addEventListener('keydown', e => {
if (view !== 'game' || !G || e.target.tagName === 'INPUT') return;
const km = KEYMAP[e.key];
if (km) {
  e.preventDefault();
  const who = km[0] === 'b' && G.me2 >= 0 ? 'b' : 'a';
  keys[who].add(km[1]); setDir(who === 'a' ? 0 : 1, keyDir(keys[who]));
} else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(0); }
else if ((e.key === 'e' || e.key === 'E' || e.key === 'q' || e.key === 'Q') && !e.repeat) press(G.me2 >= 0 ? 1 : 0);
});
document.addEventListener('keyup', e => {
const km = KEYMAP[e.key]; if (!km || !G) return;
const who = km[0] === 'b' && G.me2 >= 0 ? 'b' : 'a';
keys[who].delete(km[1]); setDir(who === 'a' ? 0 : 1, keyDir(keys[who]));
});

/* ================================================================ lus */
let last = 0, acc = 0, lastBeep = -1;
function loop(ts) {
requestAnimationFrame(loop);
const dt = Math.min(100, ts - (last || ts)); last = ts;
if (view !== 'game' || !G) return;
fitField();
if (G.phase === 'count') {
  const left = Math.ceil((COUNT_MS - (performance.now() - G.countStart)) / 800);
  if (left !== lastBeep && left > 0 && left <= 3) { lastBeep = left; sBeep(false); }
  const want = left > 0 ? { title: String(Math.min(3, left)), sub: G.round > 1 ? `Ronde ${G.round}` : 'Klaar om te stinken?' } : null;
  if (JSON.stringify(want) !== JSON.stringify(G.banner)) { G.banner = want; updateHud(); }
}
if (role === 'host' && sim && G.phase !== 'over' && !G.paused && (G.phase === 'play' || G.phase === 'roundover') && !sim.over) {
  acc += dt;
  let n = 0;
  while (acc >= STEP_MS && n++ < 8) { acc -= STEP_MS; hostStep(); if (!G || sim.over) break; }
  if (n >= 8) acc = 0;
  if (G && sim) pushSnap(sim.snap());
}
if (!G) return;
R.draw(performance.now());
if (ts - hudTick > 250) { hudTick = ts; updateStats(); }
}
let hudTick = 0;
requestAnimationFrame(loop);

/* ================================================================ schermen */
function refresh() { if (view === 'game' && G) { updateHud(); renderSheet(); } else render(); }

function vHome() {
const canJoin = multiOK();
const why = !NET || !NET.available() ? 'Kan hier niet' : !canJoin ? 'Werk eerst de app bij (Instellingen › Updates)' : 'Bij iemand die een spel heeft gemaakt';
return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><h1>Dampoe <em>Wars</em></h1><p>Leg een scheet, ren weg en laat de anderen in de stank staan. Wie als laatste overeind blijft, wint.</p><canvas id="hero" width="720" height="300" aria-hidden="true"></canvas></div>
    <div class="choices">
      ${window.W2Potje ? window.W2Potje.regel('dampoe') : ''}
      <button class="choice" data-a="host"><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>Tegen de computer, met z'n tweeën op deze telefoon, of met andere telefoons erbij</span></span></button>
      <button class="choice" data-a="join" ${canJoin ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>${why}</span></span></button>
    </div>
    <details class="rules"><summary><b>Zo werkt het</b></summary><ul>
      <li>Loop met de stuurknop, leg een scheet met de groene knop.</li>
      <li>Na 2½ seconde waait de stinkwolk als een kruis: recht omhoog, omlaag, links en rechts.</li>
      <li>Sta je in de wolk, dan lig je eruit. Ook in je eigen stank!</li>
      <li>Kartonnen dozen waaien weg; daaronder liggen soms power-ups. Stenen blokken houden alles tegen.</li>
      <li>Raakt een wolk een andere scheet, dan gaat die meteen mee af.</li>
      <li>Wie als laatste overblijft, wint de ronde. Gaan de laatsten tegelijk neer, dan is het gelijkspel.</li>
      <li>Na de ingestelde tijd schuiven de muren van buiten naar binnen. Blijf niet aan de rand hangen.</li>
    </ul>
    <div class="items">${K.ITEMS.map(it => `<div><img src="${A.itemURL(it.id)}" alt=""><span><b>${it.name}</b>${it.desc}</span></div>`).join('')}</div>
    </details>
  </div>`;
}
function drawHero() {
const cv = document.getElementById('hero'); if (!cv) return;
const c = cv.getContext('2d'), s = 60;
for (let y = 0; y < 5; y++) for (let x = 0; x < 12; x++) {
  c.save(); c.translate((x + 0.5) * s, (y + 0.5) * s); c.scale(s, s);
  if (y === 0 || y === 4) A.drawHard(c, true, false); else A.drawFloor(c, x, y);
  c.restore();
}
const put = (x, y, fn) => { c.save(); c.translate(x * s, y * s); c.scale(s, s); fn(); c.restore(); };
put(2.5, 2.5, () => A.drawCrate(c)); put(9.5, 1.5, () => A.drawCrate(c));
[[5.5, 2.5, 4], [6.5, 2.5, 3], [7.5, 2.5, 2], [5.5, 1.5, 3], [5.5, 3.5, 3], [4.5, 2.5, 3]].forEach(([x, y, k], i) => put(x, y, () => A.drawCloud(c, k, i + 3, 0.4)));
put(10.5, 3.5, () => A.drawFart(c, 0.2, 90, CH[1].col));
put(1.5, 1.5, () => A.drawItem(c, 'bonen'));
[[3.5, 1.5, 0, 2], [8.5, 2.5, 1, 4], [1.5, 3.5, 3, 3], [10.5, 1.6, 5, 3], [6.5, 1.55, 2, 3]].forEach(([x, y, ci, f], k) => put(x, y + 0.05, () => { c.scale(1.15, 1.15); A.drawChar(c, ci, f, k % 2, { dead: k === 4 }); }));
}
function nameField() {
return `<div class="field"><label class="label" for="nm">Jouw naam</label><input class="input" id="nm" data-in="name" value="${esc(myName())}" maxlength="16" placeholder="bijv. Wouter" autocomplete="off"></div>`;
}
function plRow(p, i, editable) {
const C = CH[p.ch] || CH[0];
const mine = p.tok === TOK;
const tag = mine ? 'Jij' : p.kind === 'cpu' ? 'Computer' : p.kind === 'local2' ? 'Ook op deze telefoon' : i === 0 ? 'Maakt het spel' : 'Andere telefoon';
const canPick = editable ? p.kind !== 'human' || mine : mine;
const av = canPick ? `<button class="av" ${editable ? `data-a="pick" data-i="${i}"` : 'data-a="pickme"'} aria-label="Figuurtje kiezen voor ${esc(p.name || C.name)}"><img class="av" src="${A.avatarURL(p.ch)}" alt=""></button>` : `<img class="av" src="${A.avatarURL(p.ch)}" alt="">`;
let acts = '';
if (editable && p.kind === 'cpu') acts = `<button class="pill" data-a="botlevel" data-i="${i}">${LEVEL_NAME[p.level]}</button><button class="xbtn" data-a="botdel" data-i="${i}" aria-label="Computer weghalen">${IC.x}</button>`;
else if (editable && p.kind === 'local2') acts = `<button class="xbtn" data-a="botdel" data-i="${i}" aria-label="Tweede speler weghalen">${IC.x}</button>`;
else if (p.kind === 'cpu') acts = `<span class="note">${LEVEL_NAME[p.level]}</span>`;
const name = p.kind === 'cpu' ? C.name : (p.name || 'Speler');
return `<div class="pl" style="--c:${C.col}">${av}<span class="nm">${esc(name)}<small>${C.name === name ? '' : C.name + ' · '}${tag}</small></span><span class="acts">${acts}</span></div>`;
}
function optionsHTML(o, editable) {
const seg = (a, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button ${editable ? `data-a="${a}" data-v="${v}"` : 'disabled'} aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
return `<div class="field"><div class="label">Winnen bij</div>${seg('rounds', ROUND_OPTS.map(n => [n, n === 1 ? '1 ronde' : n + ' rondes']), o.rounds)}</div>
    <div class="field"><div class="label">Muren schuiven in</div>${seg('shrink', SHRINK_OPTS.map(([v, l]) => [v, l]), o.shrink)}
      <p class="note">${o.shrink ? `Na ${SHRINK_OPTS.find(x => x[0] === o.shrink)[1]} gaat het veld van buiten naar binnen dicht.` : 'Het veld blijft open; de ronde duurt tot er nog één over is.'}</p></div>
    <div class="field"><div class="label">Dozen</div>${seg('blocks', BLOCK_OPTS, o.blocks)}</div>`;
}
function vHost() {
const n = L.players.length, phones = remoteCount();
let status;
if (!NET || !NET.available()) status = `<div class="status"><span class="pulse off"></span><div><b>Op deze telefoon</b><span class="note">Andere telefoons kunnen hier niet meedoen.</span></div></div>`;
else if (!multiOK()) status = `<div class="status"><span class="pulse off"></span><div><b>Op deze telefoon</b><span class="note">Voor meer telefoons is een nieuwe versie van de app nodig (Instellingen › Updates).</span></div></div>`;
else if (net.status === 'hosting') status = `<div class="status"><span class="pulse"></span><div><b>Anderen kunnen nu meedoen</b><span class="note">Laat ze Dampoe Wars openen en op Meedoen tikken. ${phones ? `${phones} telefoon${phones > 1 ? 's' : ''} verbonden.` : ''}</span></div></div>`;
else status = `<div class="status"><span class="pulse off"></span><div><b>Niet zichtbaar voor anderen</b><span class="note">${(NET.mode ? NET.mode() : NET.via()) === 'inet' || !nearby() ? (navigator.onLine === false ? 'Zonder internet kunnen anderen niet meedoen.' : 'Via internet lukt het nu niet.') + ' Tegen de computer of samen op deze telefoon kan gewoon.' : 'Zet Bluetooth en wifi aan.'}</span></div><button class="btn quiet small" data-a="readvertise">Opnieuw</button></div>`;
const has2 = L.players.some(p => p.kind === 'local2');
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Dampoe Wars</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <h1 style="font-size:36px">Spel maken</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${status}
    ${netBadge()}
    ${nameField()}
    <div class="field"><div class="label">Spelers <small>${n} van ${MAXP} · tik op een gezicht om te wisselen</small></div>
      <div class="players">${L.players.map((p, i) => plRow(p, i, true)).join('')}</div>
      ${n < MAXP ? `<div class="addrow"><button class="btn quiet" data-a="botadd">+ Computer</button>${has2 ? '<span></span>' : '<button class="btn quiet" data-a="add2">+ Tweede speler hier</button>'}</div>` : ''}
      ${has2 ? '<p class="note">Met z\'n tweeën op één telefoon: jij onderaan, de ander bovenaan (telefoon plat tussen jullie in).</p>' : ''}
    </div>
    ${optionsHTML(L, true)}
    <div class="sticky"><button class="btn" data-a="start" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Voeg een computer toe of wacht op iemand' : `Start met ${n} spelers`}</button></div>
  </div>`;
}
function vJoin() {
const st = net.status;
let body = '';
const myAv = `<div class="pl" style="--c:${CH[S.ch].col}"><button class="av" data-a="pickme" aria-label="Figuurtje kiezen"><img class="av" src="${A.avatarURL(S.ch)}" alt=""></button><span class="nm">${esc(CH[S.ch].name)}<small>Jouw figuurtje · tik om te wisselen</small></span><span></span></div>`;
if (st === 'idle' || st === 'lost') {
  body = `${nameField()}${myAv}
      ${st === 'lost' ? '<p class="err">De verbinding met de host is weg.</p>' : ''}
      <button class="btn" data-a="search">Zoeken naar een spel</button>
      <p class="note">Iemand anders moet in Dampoe Wars op Spel maken hebben getikt.</p>`;
} else if (st === 'searching') {
  body = NG.zoekHTML(esc);
} else if (st === 'connecting') {
  body = NG.verbindHTML(esc);
} else if (st === 'connected') {
  const lb = net.lobby;
  body = `${NG.wachtKop(esc)}
      ${nameField()}
      ${lb ? `<div class="field"><div class="label">Spelers <small>${lb.players.length} van ${MAXP}</small></div><div class="players">${lb.players.map((p, i) => plRow(p, i, false)).join('')}</div></div>
      ${optionsHTML(lb, false)}` : ''}
      <button class="btn quiet" data-a="leave">Weggaan</button>`;
}
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Dampoe Wars</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <h1 style="font-size:36px">Meedoen</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${st === 'idle' || st === 'lost' || st === 'searching' ? netBadge() : ''}
    ${body}
    <div class="tip">${NET && NET.tip ? NET.tip() : ''}</div>
  </div>`;
}

/* ---------- spelscherm: één keer opbouwen, daarna alleen bijwerken ---------- */
function ctlHTML(who, flip, col) {
return `<div class="ctl ${flip ? 'flip' : ''}" style="--me:${col}">
    <div class="pad" data-who="${who}" ${flip ? 'data-flip="1"' : ''} aria-label="Stuurknop">${IC.arrows}<div class="knob"></div></div>
    <button class="fartbtn" data-who="${who}" aria-label="Scheet leggen"><img src="${A.fartURL()}" alt=""><span>PRRT</span></button>
  </div>`;
}
function buildGame() {
const me = G.me >= 0 ? colOf(G.players[G.me]) : '#b6e04a';
const duo = G.me2 >= 0;
app.innerHTML = `<div class="game ${duo ? 'duo' : ''}" style="--me:${me}">
    ${duo ? ctlHTML(1, true, colOf(G.players[G.me2])) : ''}
    <div class="hud"><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button><div class="chips" id="chips"></div><div class="goal" id="goal"></div></div>
    <div class="stage" id="stage"><div class="fieldbox" id="fieldbox"><canvas></canvas><div class="banner" id="banner"></div></div></div>
    <div class="stats" id="stats"></div>
    ${G.me >= 0 ? ctlHTML(0, false, me) : ''}
  </div><div id="sheethost"></div>`;
R.attach(document.getElementById('fieldbox'));
fitKey = ''; fitField(true);
input.forEach(x => { x.d = 0; x.sent = 0; }); padPtr.clear(); keys.a.clear(); keys.b.clear();
W2a(true);
updateHud(); renderSheet();
}
let fitKey = '';
function fitField(force) {
const st = document.getElementById('stage'); if (!st) return;
const w = st.clientWidth, h = st.clientHeight, key = w + 'x' + h + ':' + (window.devicePixelRatio || 1);
if (!force && key === fitKey) return;
fitKey = key;
const cell = Math.max(12, Math.floor(Math.min(w / W, h / H)));
const fb = document.getElementById('fieldbox'); fb.style.width = cell * W + 'px'; fb.style.height = cell * H + 'px';
R.fit(cell);
}
window.addEventListener('resize', () => { if (view === 'game') fitField(); });
function updateHud() {
if (view !== 'game' || !G) return;
const chips = document.getElementById('chips'); if (!chips) return;
const html = G.players.map((p, i) => `<span class="chip ${i === G.me ? 'me' : ''} ${G.alive[i] || G.phase !== 'play' ? '' : 'out'}" style="border-color:${i === G.me ? colOf(p) : 'transparent'}"><img src="${A.avatarURL(p.ch)}" alt="">${G.players.length <= 3 ? `<em>${esc(p.kind === 'cpu' ? CH[p.ch].name : p.name)}</em>` : ''}${G.scores[i]}${p.away ? ' <em>(pc)</em>' : ''}</span>`).join('');
if (chips.dataset.k !== html) { chips.innerHTML = html; chips.dataset.k = html; }
const bn = document.getElementById('banner');
const b = G.paused ? { title: 'Pauze', sub: role === 'host' ? 'Tik op ⋯ om door te gaan' : 'De host heeft het spel gepauzeerd' } : G.banner;
const want = b ? `<div style="${b.color ? `border-color:${b.color}` : ''}">${b.img ? `<img src="${b.img}" alt="">` : ''}<h2 style="${b.color ? `color:${b.color}` : ''}">${b.title}</h2>${b.sub ? `<p>${b.sub}</p>` : ''}</div>` : '';
if (bn.dataset.k !== want) { bn.innerHTML = want; bn.dataset.k = want; }
updateStats();
}
function updateStats() {
if (!G) return;
const goal = document.getElementById('goal'), row = document.getElementById('stats');
if (!goal || !row) return;
const tl = G.snap ? G.snap.tl : -1;
let gh;
if (tl > 0) gh = `<b class="${tl <= 10 ? 'hot' : ''}">${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}</b>muren`;
else if (tl === 0) gh = '<b class="hot">!!</b>muren';
else gh = `<b>${G.target}</b>${G.target === 1 ? 'ronde' : 'rondes'}`;
if (goal.dataset.k !== gh) { goal.innerHTML = gh; goal.dataset.k = gh; }
let html = '';
const R2 = window.performance.now();
if (R.msg && R.msg.until > R2) html = esc(R.msg.t);
else if (G.me >= 0 && G.snap && G.snap.p[G.me]) {
  const statFor = idx => {
    const q = G.snap.p[idx]; if (!q) return '';
    const f = q[3];
    return `<span class="st"><img src="${A.itemURL('bonen')}" alt="Scheten">${q[4]}</span><span class="st"><img src="${A.itemURL('spruit')}" alt="Bereik">${q[5]}</span><span class="st"><img src="${A.itemURL('sneaker')}" alt="Snelheid">${q[6]}</span><span class="st ${f & 16 ? '' : 'off'}"><img src="${A.itemURL('trap')}" alt="Trap"></span><span class="st ${f & 4 ? '' : 'off'}"><img src="${A.itemURL('knijper')}" alt="Wasknijper"></span>`;
  };
  if (G.phase === 'play' && !G.alive[G.me] && G.me2 < 0) html = 'Je ligt eruit. Kijk wie het langst blijft staan.';
  else html = statFor(G.me);
} else html = `Ronde ${G.round || 1}`;
if (row.dataset.k !== html) { row.innerHTML = html; row.dataset.k = html; }
}

/* ---------- vellen ---------- */
function tog(key, title, desc) { return `<div class="row"><div><b>${title}</b>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
function sheetSettings() {
return `<div class="sheet-head"><h2>Instellingen</h2><button class="btn quiet small" data-a="close">Klaar</button></div>
    ${tog('sound', 'Geluid', 'Ja, met echte nep-scheten')}
    ${tog('vibrate', 'Trillen')}
    <p class="note">Op een laptop: pijltjes en spatie. Tweede speler: W A S D en E.</p>`;
}
function sheetPick() {
const who = ui.pick;   // index in lobby, of 'me' bij meedoen
let cur, taken = new Map();
if (who === 'me') { cur = S.ch; if (net.lobby) net.lobby.players.forEach(p => { if (p.tok !== TOK) taken.set(p.ch, p.kind === 'cpu' ? 'computer' : p.name); }); }
else { const p = L && L.players[who]; if (!p) return ''; cur = p.ch; L.players.forEach((q, j) => { if (j !== who) taken.set(q.ch, q.kind === 'cpu' ? 'computer' : q.name || 'Speler'); }); }
return `<div class="sheet-head"><h2>Kies je figuurtje</h2><button class="btn quiet small" data-a="close">Klaar</button></div>
    <div class="chars">${CH.map((c, i) => `<button class="charbtn" data-a="char" data-v="${i}" aria-pressed="${i === cur}"><img src="${A.avatarURL(i)}" alt=""><b>${c.name}</b><small>${c.desc}</small>${taken.has(i) ? `<span class="who">nu: ${esc(taken.get(i))}</span>` : ''}</button>`).join('')}</div>
    <p class="note">Kies je een figuurtje dat al bezet is, dan ruil je.</p>`;
}
function sheetMenu() {
const host = role === 'host';
return `<div class="sheet-head"><h2>Menu</h2><button class="btn quiet small" data-a="close">Sluiten</button></div>
    <div class="list">
      ${host && G.phase !== 'over' ? `<button class="btn" data-a="pause">${G.paused ? 'Doorgaan' : 'Pauze'}</button>` : ''}
      <button class="btn quiet" data-a="settings">Instellingen</button>
      ${host ? `<button class="btn quiet" data-a="tolobby">Stoppen, terug naar spelers</button>` : `<button class="btn quiet" data-a="leave">Spel verlaten</button>`}
    </div>`;
}
function sheetResult() {
if (!G || G.winner < 0) return '';
const w = G.winner, host = role === 'host', wp = G.players[w];
const order = G.players.map((p, i) => ({ p, i, s: G.scores[i] })).sort((a, b) => b.s - a.s);
const nm = p => esc(p.kind === 'cpu' ? CH[p.ch].name : p.name);
return `<div class="result"><img src="${A.avatarURL(wp.ch, true)}" alt=""><h2 style="color:${colOf(wp)}">${w === G.me ? 'Je wint!' : `${nm(wp)} wint!`}</h2>
    <div class="rank">${order.map((o, k) => `<div><b>${k + 1}</b><img src="${A.avatarURL(o.p.ch)}" alt=""><span>${nm(o.p)}${o.i === G.me && o.p.name !== 'Jij' ? ' (jij)' : ''}</span><b>${o.s}</b></div>`).join('')}</div></div>
    <div class="list">${host ? `<button class="btn" data-a="again">Nog een spel</button><button class="btn quiet" data-a="tolobby">Terug naar spelers</button>`
      : `<p class="note" style="text-align:center">Wachten tot ${esc(net.hostName || 'de host')} een nieuw spel start…</p><button class="btn quiet" data-a="leave">Spel verlaten</button>`}</div>`;
}
function sheetHTML() {
if (!ui.sheet) return '';
const fn = { settings: sheetSettings, menu: sheetMenu, result: sheetResult, pick: sheetPick }[ui.sheet];
if (!fn || ((ui.sheet === 'menu' || ui.sheet === 'result') && !G)) return '';
const inner = fn(); if (!inner) return '';
return `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner}</div></div>`;
}
function renderSheet() { window.W2Spel.blad(sheetHTML); }
function render() {
if (view === 'game' && G) { renderSheet(); return; }
const html = (view === 'host' && L ? vHost() : view === 'join' ? vJoin() : vHome()) + '<div id="sheethost"></div>';
window.W2Spel.vervang(app, html, 'nm');
if (view === 'home') drawHero();
renderSheet();
}

/* ================================================================ kliks */
function closeSheet() { ui.sheet = (ui.sheet === 'settings' && G && G.phase === 'over') ? 'result' : null; ui.pick = null; }
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign(window.W2Spel.arcadeKnoppen({ ui, net, naar: v => { view = v; }, G: () => G, leaveNet, openHost, openJoin, advertise, search, setPause }), {
  close() { closeSheet(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); if (el.dataset.k === 'vibrate') buzz(30); if (el.dataset.k === 'sound') sBoom(); },
  pick({ el }) { ui.pick = +el.dataset.i; ui.sheet = 'pick'; },
  pickme() { ui.pick = 'me'; ui.sheet = 'pick'; },
  char({ el }) {
    const v = +el.dataset.v;
    if (ui.pick === 'me') { S.ch = v; saveS(); if (role === 'join' && net.status === 'connected') send({ t: 'ch', ch: v }); }
      else if (L && L.players[ui.pick]) { pickChar(ui.pick, v); }
    closeSheet();
  },
  botadd() {
    if (L.players.length < MAXP) { const used = new Set(L.players.map(p => p.ch)); let ch = 0; while (used.has(ch)) ch++; L.players.push({ name: '', kind: 'cpu', level: S.botLevel, ch }); renumberBots(); lobbyChanged(); }
    return [];
  },
  add2() {
    if (L.players.length < MAXP && !L.players.some(p => p.kind === 'local2')) { const used = new Set(L.players.map(p => p.ch)); let ch = used.has(S.ch2) ? 0 : S.ch2; while (used.has(ch)) ch++; const at = L.players.findIndex(p => p.kind === 'cpu'); L.players.splice(at < 0 ? L.players.length : at, 0, { name: S.name2 || 'Speler 2', kind: 'local2', ch }); lobbyChanged(); }
    return [];
  },
  botdel({ el }) { L.players.splice(+el.dataset.i, 1); renumberBots(); lobbyChanged(); return []; },
  botlevel({ el }) {
    const p = L.players[+el.dataset.i];
    const lv = ['easy', 'normal', 'strong'];
    p.level = lv[(lv.indexOf(p.level) + 1) % 3];
    S.botLevel = p.level;
    lobbyChanged();
    return [];
  },
  rounds({ el }) { L.rounds = +el.dataset.v; lobbyChanged(); return []; },
  shrink({ el }) { L.shrink = +el.dataset.v; lobbyChanged(); return []; },
  blocks({ el }) { L.blocks = el.dataset.v; lobbyChanged(); return []; },
  start() { audio(); startGame(); return []; },
  again() { ui.sheet = null; startGame(); return []; },
  tolobby() { stopGameToLobby(); return []; },
  stopsearch() { NG.stopSearch(); },
  connect({ el }) { NG.connect(el.dataset.id); }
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
// computers heten zoals hun figuurtje
function renumberBots() { if (L) L.players.forEach(p => { if (p.kind === 'cpu') p.name = CH[p.ch] ? CH[p.ch].name : 'Computer'; }); }
app.addEventListener('input', e => {
if (e.target.dataset.in !== 'name') return;
NG.naam(e.target.value, v => { if (!L) return false; const me = L.players.find(p => p.tok === TOK); if (me) me.name = v.trim() || 'Jij'; }, lobbyChanged);
});
window.__w2back = function () {
if (ui.sheet && ui.sheet !== 'result') { closeSheet(); refresh(); return true; }
if (view === 'game') { ui.sheet = 'menu'; refresh(); return true; }
if (view !== 'home') { leaveNet(); view = 'home'; ui.sheet = null; render(); return true; }
return false;
};
window.addEventListener('pagehide', () => { if (role) leaveNet(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && role === 'host' && G && G.phase !== 'over' && !G.paused) setPause(true); });
if (document.fonts && document.fonts.load) document.fonts.load('800 24px "Bricolage Grotesque"').then(() => { if (view === 'home') render(); }).catch(() => {});
render();
// Uit de Arcadehal van het kasteel: meteen verbinden (wie als eerste aan tafel zat maakt het spel, de ander doet mee).
const kaartje = window.W2 && W2.net && W2.net.lobbyTicket && W2.net.lobbyTicket();
if (kaartje && kaartje.multi) setTimeout(() => { if (kaartje.rol === 'host') openHost(); else { openJoin(); search(); } render(); }, kaartje.rol === 'host' ? 200 : 1500);
// voor de browsertest
window.__dampoe = { get G() { return G; }, get sim() { return sim; }, get L() { return L; }, get view() { return view; } };
