// dampoe: samen spelen: host, gasten en berichten (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global A, acc: writable, boomsThisFrame: writable, buildGame, buzz, CH, colOf, COUNT_MS, countTimer: writable,
   esc, FRAME_EVERY, G: writable, K, L: writable, lastBeep: writable, LEVEL_NAME, MAXP, multiOK, myName, net, NET,
   NG, pending: writable, R, refresh, renderSheet, renumberBots, role: writable, ROUND_PAUSE,
   roundTimer: writable, S, saveS, sBeep, sBoom, sDie, sDrop, send, sendTo, sim: writable, sItem, sKick, sShield,
   sWall, sWin, TOK, tone, ui, updateHud, validCh, view: writable -- namen uit de andere scripts van deze pagina */
/* exported acc, clientMsg, hostGone, hostMsg, hostStep, lastBeep, leaveNet, openHost, openJoin, search, setPause,
   startGame, stopGameToLobby */
/* ---------- host ---------- */
function openHost() {
role = 'host'; view = 'host'; net.err = ''; net.peers.clear();
advertise();
const me = { name: myName() || 'Jij', kind: 'human', tok: TOK, ep: null, ch: S.ch };
const players = [me];
if (S.local2) players.push({ name: S.name2 || 'Speler 2', kind: 'local2', ch: S.ch2 });
S.bots.slice(0, MAXP - players.length).forEach(b => players.push({ name: '', kind: 'cpu', level: LEVEL_NAME[b.level] ? b.level : 'normal', ch: validCh(b.ch) }));
L = { players, rounds: S.rounds, shrink: S.shrink, blocks: S.blocks };
if (L.players.length < 2) L.players.push({ name: '', kind: 'cpu', level: S.botLevel, ch: 0 });
fixChars(); renumberBots();
}
function advertise() { NG.advertise(); }
// Elk figuurtje maar één keer; wie dubbel zit, krijgt het eerste vrije.
function fixChars(keep) {
const used = new Set();
const order = L.players.map((p, i) => i).sort((a, b) => (a === keep ? -1 : b === keep ? 1 : 0));
for (const i of order) {
  const p = L.players[i];
  if (!CH[p.ch] || used.has(p.ch)) { let c = 0; while (used.has(c)) c++; p.ch = c; }
  used.add(p.ch);
}
}
function lobbyMsg() {
return { t: 'lobby', host: myName() || 'Host', players: L.players.map(p => ({ name: p.name, kind: p.kind, level: p.level, tok: p.tok, ch: p.ch })), rounds: L.rounds, shrink: L.shrink, blocks: L.blocks };
}
function lobbyChanged() {
if (!L) return;
renumberBots();
S.bots = L.players.filter(p => p.kind === 'cpu').map(p => ({ level: p.level, ch: p.ch }));
S.local2 = L.players.some(p => p.kind === 'local2');
const l2 = L.players.find(p => p.kind === 'local2'); if (l2) S.ch2 = l2.ch;
const me = L.players.find(p => p.tok === TOK); if (me) S.ch = me.ch;
S.rounds = L.rounds; S.shrink = L.shrink; S.blocks = L.blocks; saveS();
if (!G) send(lobbyMsg());
refresh();
}
function hostMsg(id, m) {
const doe = Object.prototype.hasOwnProperty.call(HOST_MSG, m.t) && HOST_MSG[m.t];
if (doe) doe(id, m);
}
// Wat de host doet met elk soort bericht van een meespeler
const HOST_MSG = {
hi: hostHi,
ki(id, m) {
  if (!G || !sim) return;
  const i = G.players.findIndex(q => q.ep === id);
  if (i >= 0 && G.players[i].kind === 'human') sim.setInput(i, m.d | 0);
},
kf(id) {
  if (!G || !sim || G.phase !== 'play' || G.paused) return;
  const i = G.players.findIndex(q => q.ep === id);
  if (i >= 0 && G.players[i].kind === 'human') sim.drop(i);
},
bye(id) { peerGone(id); NET.disconnect(id); },
name(id, m) {
  const p = L && L.players.find(q => q.ep === id);
  if (p) { p.name = String(m.name || 'Speler').slice(0, 16); lobbyChanged(); }
},
ch(id, m) {
  const i = L ? L.players.findIndex(q => q.ep === id) : -1;
  if (i >= 0 && !G) { pickChar(i, validCh(m.ch)); }
},
};
// Iemand meldt zich (of komt terug na verbinding kwijt)
function hostHi(id, m) {
const peer = net.peers.get(id) || {};
peer.name = String(m.name || peer.name || 'Speler').slice(0, 16); peer.tok = m.tok; net.peers.set(id, peer);
if (!L) return;
if (!lobbyErbij(id, m, peer)) return;
if (G) spelTerug(id, m, peer);
renumberBots(); lobbyChanged();
}
// In de lobby zetten; false als het vol is (dan is hij al weggestuurd)
function lobbyErbij(id, m, peer) {
let p = L.players.find(q => q.tok === m.tok);
if (p) { p.ep = id; p.name = peer.name; return true; }
if (L.players.length >= MAXP) {
  const bi = L.players.map(q => q.kind).lastIndexOf('cpu');
  if (bi >= 0 && !G) L.players.splice(bi, 1);
  else { sendTo(id, { t: 'full' }); setTimeout(() => NET.disconnect(id), 400); return false; }
}
const at = L.players.findIndex(q => q.kind === 'cpu');
p = { name: peer.name, kind: 'human', tok: m.tok, ep: id, ch: validCh(m.ch) };
L.players.splice(at < 0 ? L.players.length : at, 0, p);
fixChars(L.players.indexOf(p) === 0 ? 0 : undefined);
return true;
}
// Tijdens een spel: terug na verbinding kwijt weer zelf spelen, anders hoort hij dat het bezig is
function spelTerug(id, m, peer) {
const i = G.players.findIndex(q => q.tok === m.tok);
if (i >= 0) {
  const gp = G.players[i];
  gp.ep = id; gp.kind = 'human'; gp.away = false; gp.name = peer.name;
  sim.setKind(i, 'human');
  sendTo(id, startMsg());
  send({ t: 'away', p: i, on: false });
  if (!G.players.some(q => q.away)) NET.stopSearching();
} else sendTo(id, { t: 'busy', host: myName() });
sendTo(id, lobbyMsg());
}
function pickChar(i, ch) {
const other = L.players.findIndex((q, j) => j !== i && q.ch === ch);
if (other >= 0) L.players[other].ch = L.players[i].ch;   // ruilen
L.players[i].ch = ch;
fixChars(i); lobbyChanged();
}
function peerGone(id) {
net.peers.delete(id);
if (L) L.players = L.players.filter(p => p.ep !== id);
if (G) {
  const i = G.players.findIndex(p => p.ep === id);
  if (i >= 0) {
    const gp = G.players[i];
    gp.ep = null;
    if (gp.kind === 'human') {   // de computer neemt het over tot die terug is
      gp.kind = 'cpu'; gp.level = 'normal'; gp.away = true;
      sim.setKind(i, 'cpu', 'normal');
      send({ t: 'away', p: i, on: true });
      advertise();
    }
  }
}
lobbyChanged();
}
function startMsg() {
return { t: 'start', players: G.players.map(p => ({ name: p.name, kind: p.kind, level: p.level, tok: p.tok, ch: p.ch, away: !!p.away })), target: G.target, scores: G.scores, round: G.round, shrink: G.shrink };
}
function startGame() {
if (!L || L.players.length < 2) return;
fixChars();
const players = L.players.map(p => ({ name: p.kind === 'cpu' ? p.name : (p.name || 'Speler'), kind: p.kind, level: p.level || 'normal', tok: p.tok || null, ep: p.ep || null, ch: p.ch, away: false }));
G = newG({ players, target: L.rounds, scores: players.map(() => 0), shrink: L.shrink });
sim = K.createSim({ players: players.map(p => ({ kind: p.kind === 'cpu' ? 'cpu' : 'human', level: p.level })), shrink: L.shrink, blocks: L.blocks });
if (multiOK()) NET.stopSearching();
send(startMsg());
ui.sheet = null; view = 'game'; buildGame(); nextRound();
}
function newG(o) {
const g = Object.assign({ round: 0, phase: 'wait', winner: -1, paused: false, banner: null, snap: null, prev: null, snapAt: 0, prevAt: 0, countStart: 0 }, o);
g.me = g.players.findIndex(p => p.tok === TOK);
g.me2 = role === 'host' ? g.players.findIndex(p => p.kind === 'local2') : -1;
g.alive = g.players.map(() => true);
return g;
}
function nextRound() {
clearTimeout(roundTimer); clearTimeout(countTimer);
sim.newRound();
pending = [];
const snap = sim.snap();
const msg = { t: 'round', n: sim.round, scores: G.scores, snap };
send(msg); beginRound(msg);
countTimer = setTimeout(() => { if (G && G.phase === 'count') { goPlay(); send({ t: 'go' }); acc = 0; } }, COUNT_MS);
}
function hostStep() {
const ev = sim.step();
let roundEv = null;
for (const e of ev) { if (e[0] === 'round') roundEv = e; else { pending.push(e); handleEvent(e); } }
if (sim.t % FRAME_EVERY === 0 || sim.over) {
  const s = sim.snap();
  const f = { t: 'f', s: sim.t, g: s.g, f: s.f, p: s.p, tl: s.tl };
  if (pending.length) f.e = pending.slice(0, 40);
  send(f);
  pending = [];
  G.scores = sim.players.map(p => p.score);
}
if (roundEv) {
  G.scores = sim.players.map(p => p.score);
  const gw = sim.winner(G.target);
  const m = { t: 'rend', winner: roundEv[1], scores: G.scores, gw };
  send(m); roundEnd(m);
  if (gw < 0) roundTimer = setTimeout(() => { if (G && G.phase === 'roundover') nextRound(); }, ROUND_PAUSE);
}
}
function stopGameToLobby() {
clearTimeout(roundTimer); clearTimeout(countTimer);
send({ t: 'end' });
G = null; sim = null; ui.sheet = null; view = 'host'; W2a(false);
advertise(); lobbyChanged();
}
function setPause(on) {
if (!G || role !== 'host') return;
G.paused = on; send({ t: 'pause', on }); acc = 0; updateHud();
}
/* ---------- meedoen ---------- */
function openJoin() { role = 'join'; view = 'join'; NG.openJoin(); }
function search() { NG.search(); }
function hostGone() {
net.status = 'lost'; net.lobby = null; buzz([80, 60, 80]);
if (view === 'game') { G = null; ui.sheet = null; view = 'join'; W2a(false); }
}
function clientMsg(m) {
switch (m.t) {
  case 'lobby': net.lobby = m; net.hostName = m.host || net.hostName; { const me = m.players.find(p => p.tok === TOK); if (me && CH[me.ch]) S.ch = me.ch; } break;
  case 'busy': net.busy = true; break;
  case 'full': net.err = 'Dit spel zit al vol (4 spelers).'; break;
  case 'start': {
    G = newG({ players: m.players, target: m.target, scores: m.scores, shrink: m.shrink });
    G.round = m.round;
    if (G.me < 0) { net.busy = true; G = null; break; }
    net.busy = false; ui.sheet = null; view = 'game'; buildGame();
    return;
  }
  case 'round': if (G) beginRound(m); return;
  case 'go': if (G && G.phase === 'count') goPlay(); return;
  case 'f': if (G) clientFrame(m); return;
  case 'rend': if (G) roundEnd(m); return;
  case 'pause': if (G) { G.paused = m.on; updateHud(); } return;
  case 'away': if (G && G.players[m.p]) { G.players[m.p].away = m.on; updateHud(); } return;
  case 'end': G = null; ui.sheet = null; view = 'join'; net.busy = false; W2a(false); break;
  default: return;
}
refresh();
}
function clientFrame(m) {
if (G.phase === 'count') goPlay();
if (m.e) m.e.forEach(handleEvent);
pushSnap({ g: m.g, f: m.f, p: m.p, tl: m.tl });
}
function leaveNet() {
clearTimeout(roundTimer); clearTimeout(countTimer);
NG.leave();
role = null; L = null; G = null; sim = null;
W2a(false);
}
function W2a(on) { try { window.W2 && W2.awake && W2.awake(on); } catch (e) { /* scherm aan houden lukt niet: niet erg */ } }
/* ================================================================ gedeeld spelverloop */
function pushSnap(s) {
G.prev = G.snap; G.prevAt = G.snapAt;
G.snap = s; G.snapAt = performance.now();
if (s.p) s.p.forEach((q, i) => {
  const alive = !!(q[3] & 1);
  if (G.alive[i] && !alive) R.deadAt[i] = performance.now();
  G.alive[i] = alive;
});
}
function beginRound(m) {
G.round = m.n; G.phase = 'count'; G.paused = false; G.winner = -1; G.banner = null;
if (m.scores) G.scores = m.scores;
G.alive = G.players.map(() => true);
G.snap = null; G.prev = null; R.deadAt = G.players.map(() => 0);
pushSnap(m.snap); G.prev = null;
G.countStart = performance.now(); lastBeep = -1;
updateHud();
}
function goPlay() { G.phase = 'play'; G.banner = null; sBeep(true); updateHud(); }
// Potje tegen alleen computers afgelopen: winstreeks en kasteelpunten (speler/potje.js)
function meldPotje(gw) {
if (!window.W2Potje || !G || G.me < 0) return;
const anderen = G.players.filter((p, i) => i !== G.me);
if (!anderen.length || anderen.some(p => p.kind !== 'cpu')) return;
window.W2Potje.klaar('dampoe', gw === G.me ? 'w' : 'v', { moeilijk: anderen.every(p => p.level === 'strong') });
}
function roundEnd(m) {
G.scores = m.scores; G.phase = 'roundover';
const w = m.winner;
if (m.gw >= 0) {
  window.W2Spel.veilig(() => meldPotje(m.gw), 'scores bijwerken');
  G.phase = 'over'; G.winner = m.gw; G.banner = null; ui.sheet = 'result';
  const mine = m.gw === G.me || m.gw === G.me2;
  if (mine) { sWin(); buzz([40, 50, 40, 50, 120]); } else tone(300, 0.4, 'triangle', 0.07, 0, 200);
  W2a(false);
  renderSheet();
} else if (w >= 0) {
  const p = G.players[w];
  G.banner = { img: A.avatarURL(p.ch, true), title: w === G.me ? 'Jij wint de ronde!' : `${esc(p.name)} wint de ronde`, sub: 'Stand ' + G.scores.join(' – '), color: colOf(p) };
  if (w === G.me || w === G.me2) sWin();
} else {
  G.banner = { title: 'Gelijkspel', sub: 'Niemand overleefde de stank' };
}
updateHud();
}
function handleEvent(e) {
const k = e[0];
if (k === 'drop') { sDrop(); if (e[1] === G.me) buzz(12); }
else if (k === 'boom') { if (boomsThisFrame++ < 3) sBoom(); R.shake = Math.max(R.shake, 4); buzz(18); }
else if (k === 'item') { if (e[1] === G.me || e[1] === G.me2 || role === 'host') sItem(); if (e[1] === G.me) buzz(15); R.pop(e[1], e[2]); }
else if (k === 'die') { sDie(); if (e[1] === G.me || e[1] === G.me2) buzz([60, 40, 160]); R.killMsg(e); }
else if (k === 'kick') sKick();
else if (k === 'wall') sWall();
else if (k === 'shield') { sShield(); R.pop(e[1], 'knijper', true); }
}
