// pressure: samen spelen: host, gasten en berichten (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global A, acc: writable, buildGame, buzz, CH, clampLv, CLEAR_PAUSE, COUNT_MS, countTimer: writable, esc,
   FRAME_EVERY, G: writable, HIT_PAUSE, K, L: writable, lastBeep: writable, levelDone, multiOK, MUS, musicFor,
   myName, net, NET, pending: writable, phaseTimer: writable, poof, popsThisFrame: writable, R, refresh, render,
   renderSheet, role: writable, S, saveS, sBeep, sClear, scoreSeen, send, sendTo, setName, sHit, sim: writable,
   sItem, sOver, sShield, sShoot, sStick, sWall, TOK, tone, ui, updateHud, validCh, view: writable, WORLD_COL -- namen uit de andere scripts van deze pagina */
/* exported acc, clientMsg, hostGone, hostMsg, hostStep, lastBeep, leaveNet, openHost, openJoin, search, setPause,
   startGame, stopGame */
/* ---------- host ---------- */
function openHost() {
role = 'host'; view = 'host'; net.err = '';
L = { players: [{ name: myName() || 'Jij', tok: TOK, ep: null, ch: S.ch }], level: S.level };
advertise();
}
function advertise() {
if (!multiOK()) return;
if (!myName().trim()) setName('Speler');
net.status = 'hosting'; NET.hostMulti(myName());
}
function lobbyMsg() { return { t: 'lobby', host: myName() || 'Host', players: L.players.map(p => ({ name: p.name, tok: p.tok, ch: p.ch })), level: L.level }; }
function lobbyChanged() {
if (!L) return;
const me = L.players[0]; if (me) { S.ch = me.ch; }
S.level = L.level; saveS();
if (!G) send(lobbyMsg());
refresh();
}
function pickChar(i, ch) {
const other = L.players.findIndex((q, j) => j !== i && q.ch === ch);
if (other >= 0) L.players[other].ch = L.players[i].ch;   // ruilen
L.players[i].ch = ch;
lobbyChanged();
}
function hostMsg(id, m) {
const doe = Object.prototype.hasOwnProperty.call(HOST_MSG, m.t) && HOST_MSG[m.t];
if (doe) doe(id, m);
}
// Wat de host doet met elk soort bericht van je maat
const HOST_MSG = {
hi: hostHi,
ki(id, m) {
  const i = G && sim ? G.players.findIndex(q => q.ep === id) : -1;
  if (i >= 0 && !G.players[i].away) sim.setInput(i, m.d | 0);
},
kf(id) {
  const i = G && sim ? G.players.findIndex(q => q.ep === id) : -1;
  if (i >= 0 && G.phase === 'play' && !G.paused) sim.fire(i);
},
bye(id) { peerGone(id); NET.disconnect(id); },
name(id, m) {
  const p = L && L.players.find(q => q.ep === id);
  if (p) { p.name = String(m.name || 'Speler').slice(0, 16); lobbyChanged(); }
},
ch(id, m) {
  const i = L ? L.players.findIndex(q => q.ep === id) : -1;
  if (i >= 0 && !G) pickChar(i, validCh(m.ch));
},
};
// Je maat meldt zich (of komt terug na verbinding kwijt)
function hostHi(id, m) {
if (!L) return;
const name = String(m.name || 'Speler').slice(0, 16);
let p = L.players.find(q => q.tok === m.tok);
if (p) { p.ep = id; p.name = name; }
else if (L.players.length >= 2) {
  if (G) sendTo(id, { t: 'busy', host: myName() }); else { sendTo(id, { t: 'full' }); setTimeout(() => NET.disconnect(id), 400); }
  return;
} else {
  let ch = validCh(m.ch); if (ch === L.players[0].ch) ch = (ch + 1) % CH.length;
  p = { name, tok: m.tok, ep: id, ch }; L.players.push(p);
}
if (G) spelTerug(id, m, name);
lobbyChanged();
}
// Tijdens een spel: terug na verbinding kwijt weer zelf spelen, anders hoort hij dat het bezig is
function spelTerug(id, m, name) {
const i = G.players.findIndex(q => q.tok === m.tok);
if (i >= 0) {            // terug na verbinding kwijt: weer zelf spelen
  G.players[i].ep = id; G.players[i].away = false; G.players[i].name = name;
  sim.setCpu(i, false);
  sendTo(id, startMsg());
  send({ t: 'away', p: i, on: false });
  if (!G.players.some(q => q.away)) NET.stopSearching();
} else sendTo(id, { t: 'busy', host: myName() });
}
function peerGone(id) {
if (L) L.players = L.players.filter(p => p.ep !== id || p.tok === TOK);
if (G) {
  const i = G.players.findIndex(p => p.ep === id);
  if (i >= 0) {   // de computer speelt mee tot je maat terug is
    G.players[i].ep = null; G.players[i].away = true;
    sim.setCpu(i, true);
    send({ t: 'away', p: i, on: true });
    advertise(); updateHud();
  }
}
lobbyChanged();
}
function startMsg() { return { t: 'start', players: G.players.map(p => ({ name: p.name, tok: p.tok, ch: p.ch, away: !!p.away })) }; }
/* ---------- spel starten (host of alleen) ---------- */
function startGame(level, lives, score) {
let players;
if (role === 'solo') players = [{ name: myName() || 'Jij', tok: TOK, ch: S.ch }];
else { if (!L || L.players.length < 2) return; players = L.players.map(p => ({ name: p.name, tok: p.tok, ep: p.ep, ch: p.ch })); }
G = newG(players);
sim = K.createSim({ players: players.length, lives: lives || K.START_LIVES, score: score || 0 });
if (role === 'host') { if (multiOK()) NET.stopSearching(); send(startMsg()); }
ui.sheet = null; view = 'game'; buildGame();
beginLevel(level || 1, false);
}
function newG(players) {
const g = { players: players.map(p => Object.assign({ away: false }, p)), phase: 'count', paused: false, banner: null, snap: null, prev: null, snapAt: 0, prevAt: 0, countStart: 0, level: 1, lives: K.START_LIVES, score: 0, result: null, retry: false };
g.me = g.players.findIndex(p => p.tok === TOK);
return g;
}
function beginLevel(n, retry) {
clearTimeout(phaseTimer); clearTimeout(countTimer);
if (retry) sim.restartLevel(); else sim.startLevel(n);
G.players.forEach((p, i) => { if (p.away) sim.setCpu(i, true); });
pending = [];
const msg = { t: 'lvl', n: sim.level, retry: !!retry, snap: sim.snap() };
send(msg); enterLevel(msg);
countTimer = setTimeout(() => { if (G && G.phase === 'count') { send({ t: 'go' }); goPlay(); acc = 0; } }, COUNT_MS);
}
function hostStep() {
const ev = sim.step();
let end = null;
for (const e of ev) {
  if (e[0] === 'clear' || e[0] === 'hit' || e[0] === 'time') end = e;
  pending.push(e); handleEvent(e);
}
if (sim.t % FRAME_EVERY === 0 || sim.phase !== 'play') {
  const f = Object.assign({ t: 'f' }, sim.snap());
  if (pending.length) f.e = pending.slice(0, 40);
  send(f); pending = [];
}
if (end) afterEnd(end);
}
function afterEnd(e) {
if (e[0] === 'clear') {
  levelDone(sim.level);
  if (sim.level >= K.LEVELS_N) {
    const m = { t: 'won', score: sim.score, lives: sim.lives };
    phaseTimer = setTimeout(() => { send(m); gameEnd(m); }, CLEAR_PAUSE);
  } else phaseTimer = setTimeout(() => { if (G && sim) { S.level = clampLv(sim.level + 1); saveS(); beginLevel(sim.level + 1, false); } }, CLEAR_PAUSE);
} else if (sim.phase === 'over') {
  const m = { t: 'over', score: sim.score, level: sim.level };
  phaseTimer = setTimeout(() => { send(m); gameEnd(m); }, HIT_PAUSE);
} else {
  phaseTimer = setTimeout(() => { if (G && sim) beginLevel(sim.level, true); }, HIT_PAUSE);
}
}
function stopGame(toLobby) {
clearTimeout(phaseTimer); clearTimeout(countTimer);
if (role === 'host') send({ t: 'end' });
G = null; sim = null; ui.sheet = null; W2a(false); MUS.stop();
if (role === 'host' && toLobby) { view = 'host'; advertise(); lobbyChanged(); }
else if (role === 'solo') { view = 'solo'; render(); }
}
function setPause(on) {
if (!G || (role !== 'host' && role !== 'solo')) return;
G.paused = on; send({ t: 'pause', on }); acc = 0; updateHud(); musicFor();
}
/* ---------- meedoen ---------- */
function openJoin() { role = 'join'; view = 'join'; net.err = ''; net.lobby = null; net.busy = false; net.status = 'idle'; net.found.clear(); }
function search() {
if (!multiOK()) return;
if (!myName().trim()) { net.err = 'Vul eerst je naam in, dan ziet je maat wie je bent.'; render(); return; }
net.err = ''; net.status = 'searching'; net.found.clear(); NET.joinMulti(myName());
}
function hostGone() {
net.status = 'lost'; net.lobby = null; buzz([80, 60, 80]);
if (view === 'game') { G = null; ui.sheet = null; view = 'join'; W2a(false); MUS.stop(); }
}
function clientMsg(m) {
switch (m.t) {
  case 'lobby': net.lobby = m; net.hostName = m.host || net.hostName; { const me = m.players.find(p => p.tok === TOK); if (me && CH[me.ch]) { S.ch = me.ch; saveS(); } } break;
  case 'busy': net.busy = true; break;
  case 'full': net.err = 'Er speelt al iemand mee met deze telefoon.'; break;
  case 'start': {
    G = newG(m.players);
    if (G.me < 0) { net.busy = true; G = null; break; }
    net.busy = false; ui.sheet = null; view = 'game'; buildGame();
    return;
  }
  case 'lvl': if (G) enterLevel(m); return;
  case 'go': if (G && G.phase === 'count') goPlay(); return;
  case 'f': if (G) clientFrame(m); return;
  case 'over': case 'won': if (G) gameEnd(m); return;
  case 'pause': if (G) { G.paused = m.on; updateHud(); musicFor(); } return;
  case 'away': if (G && G.players[m.p]) { G.players[m.p].away = m.on; updateHud(); } return;
  case 'end': G = null; ui.sheet = null; view = 'join'; net.busy = false; W2a(false); MUS.stop(); break;
  default: return;
}
refresh();
}
function clientFrame(m) {
if (G.phase === 'count') goPlay();
if (m.e) m.e.forEach(e => { handleEvent(e); if (e[0] === 'clear') levelDone(m.n); });
pushSnap(m);
}
function leaveNet() {
if (role === 'join' && net.status === 'connected') send({ t: 'bye' });
clearTimeout(phaseTimer); clearTimeout(countTimer);
if (NET && (role === 'host' || role === 'join') && multiOK()) NET.stop();
role = null; L = null; G = null; sim = null; net.status = 'idle'; net.lobby = null; net.found.clear();
W2a(false); MUS.stop();
}
function W2a(on) { try { window.W2 && W2.awake && W2.awake(on); } catch (e) { /* scherm aan houden lukt niet: niet erg */ } }
/* ================================================================ gedeeld spelverloop */
function pushSnap(s) {
G.prev = G.snap; G.prevAt = G.snapAt;
G.snap = s; G.snapAt = performance.now();
G.lives = s.lv; G.score = s.sc; G.level = s.n;
}
/** Onderregel van het levelbord: nog een keer, nieuwe wereld, of wat er in deze wereld anders is. */
function bannerSub(m, L_, wd) {
  let sub = m.retry ? `Nog een keer · ${m.snap.lv} ${m.snap.lv === 1 ? 'leven' : 'levens'}` : wd.name;
  if (!m.retry && L_.k === 0 && m.n > 1) sub = 'Nieuwe wereld: ' + wd.name;
  if (L_.world === 3 && L_.k === 0) sub += ' · minder zwaartekracht';
  if (L_.world === 2 && L_.k === 0) sub += ' · muren zakken weg als een kant leeg is';
  return sub;
}
function enterLevel(m) {
G.level = m.n; G.phase = 'count'; G.paused = false; G.retry = m.retry;
G.snap = null; G.prev = null; pushSnap(m.snap); G.prev = null;
R.fx = []; R.texts = []; R.bgKey = '';
G.countStart = performance.now(); lastBeep = -1;
const L_ = K.levelDef(m.n), wd = K.WORLDS[L_.world];
G.banner = { title: (L_.boss ? 'Eindbaas · ' : '') + 'Level ' + m.n, sub: bannerSub(m, L_, wd), color: WORLD_COL[L_.world] };
scoreSeen(m.snap.sc, m.n);
updateHud(); musicFor();
}
function goPlay() { G.phase = 'play'; G.banner = null; sBeep(true); updateHud(); musicFor(); }
function gameEnd(m) {
clearTimeout(phaseTimer);
G.phase = m.t === 'won' ? 'won' : 'over';
G.result = m; G.banner = null; ui.sheet = 'result';
scoreSeen(m.score, m.level || K.LEVELS_N);
if (m.t === 'won') { sClear(); buzz([40, 50, 40, 50, 160]); } else sOver();
W2a(false); musicFor();
updateHud(); renderSheet();
}
function handleEvent(e) {
const k = e[0];
const doe = Object.prototype.hasOwnProperty.call(GEBEURTENIS, k) && GEBEURTENIS[k];
if (doe) doe(e, k);
}
// Wat er te zien en te horen is bij elke gebeurtenis uit het spel
const GEBEURTENIS = {
pop(e) { if (popsThisFrame++ < 3) poof(e[1]); R.puff(e[1], e[2], e[3]); R.text('+' + K.POP_PTS[e[1]], e[2], e[3]); if (e[4] === G.me) buzz(10); },
shoot(e) { if (e[1] === G.me || role !== 'join') sShoot(); },
item(e) { sItem(); if (e[1] === G.me) buzz(15); const it = K.ITEMS.find(x => x.id === e[2]); if (it) R.msg = { t: (e[1] === G.me ? '' : (G.players[e[1]] ? G.players[e[1]].name + ': ' : '')) + it.name, until: performance.now() + 1600 }; },
stick() { sStick(); },
loose() { sStick(); },
ceil(e) {
  poof(e[1]); tone(660, 0.1, 'triangle', 0.08, 0.05); tone(990, 0.16, 'triangle', 0.08, 0.13);
  R.puff(e[1], e[2], e[3]); R.puff(Math.max(1, e[1] - 1), e[2] - 8, e[3] + 4); R.puff(Math.max(1, e[1] - 1), e[2] + 8, e[3] + 4);
  R.text('Plafond! +' + e[4], e[2], Math.max(18, e[3] + 14)); R.shake = 2;
},
wall() { sWall(); R.shake = 4; },
shield() { sShield(); buzz(30); },
hit: evGeraakt,
time: evGeraakt,
clear(e) {
  G.phase = 'clear'; sClear(); buzz([30, 40, 30]);
  G.banner = { title: G.level >= K.LEVELS_N ? 'Alles gehaald!' : 'Level gehaald!', sub: `Tijdbonus +${e[1]}`, color: '#7ed957' };
  updateHud();
},
};
// Geraakt of de tijd is op: een leven eraf (of game over)
function evGeraakt(e, k) {
G.phase = e[2] > 0 ? 'hit' : 'over';
sHit(); buzz([60, 40, 160]); R.shake = 7;
const who = G.players[e[1]];
G.banner = k === 'time' ? { title: 'Tijd op!', sub: e[2] > 0 ? `Nog ${e[2]} ${e[2] === 1 ? 'leven' : 'levens'}` : 'Geen levens meer', color: '#ff8a6b' }
  : { title: e[1] === G.me ? 'Au!' : `${esc(who ? who.name : 'Je maat')} is geraakt`, sub: e[2] > 0 ? `Nog ${e[2]} ${e[2] === 1 ? 'leven' : 'levens'}` : 'Geen levens meer', color: '#ff8a6b', img: who ? A.avatarURL(who.ch) : '' };
updateHud(); musicFor();
}
