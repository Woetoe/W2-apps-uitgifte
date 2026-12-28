// kronkel: samen spelen: host, gasten en berichten (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global acc: writable, buildGame, buzz, COLORS, COUNT_MS, countTimer: writable, esc, FRAME_EVERY, G: writable,
   input, K, KIND_COL, L: writable, lastBeep: writable, MAXP, multiOK, myName, net, NET, NG, pending: writable, R,
   r1, refresh, renderSheet, role: writable, ROUND_PAUSE, roundTimer: writable, S, saveS, sBeep,
   scoresDirty: writable, sDie, send, sendTo, sim: writable, sTake, sWin, TOK, tone, ui, updateFx, updateHud,
   view: writable, wrappedAcc: writable -- namen uit de andere scripts van deze pagina */
/* exported acc, clientMsg, hostGone, hostMsg, hostStep, lastBeep, leaveNet, openHost, openJoin, search, setPause,
   startGame, stopGameToLobby */
/* ---------- host ---------- */
function openHost() {
role = 'host'; view = 'host'; net.err = ''; net.peers.clear();
advertise();
// Op de tv speelt het toestel zelf niet mee: spelers komen met hun telefoon, of met een controller (tvspeler in KNOP).
const me = window.W2TV ? { name: 'Controller 1', kind: 'human', tok: 'tv-0', ep: null } : { name: myName() || 'Jij', kind: 'human', tok: TOK, ep: null };
L = { players: [me, ...S.bots.slice(0, MAXP - 1).map((b, i) => ({ name: 'Computer ' + (i + 1), kind: 'cpu', level: b.level }))], walls: S.walls, powers: S.powers.slice() };
}
function advertise() { NG.advertise(); }
function lobbyMsg() {
return { t: 'lobby', host: myName() || 'Host', players: L.players.map(p => ({ name: p.name, kind: p.kind, level: p.level, tok: p.tok })), walls: L.walls, powers: L.powers };
}
function lobbyChanged() {
if (!L) return;
S.bots = L.players.filter(p => p.kind === 'cpu').map(p => ({ level: p.level })); S.walls = L.walls; S.powers = L.powers.slice(); saveS();
if (!G) send(lobbyMsg());
refresh();
}
function hostMsg(id, m) {
if (m.t === 'hi') {
  const peer = net.peers.get(id) || {};
  peer.name = String(m.name || peer.name || 'Speler').slice(0, 16); peer.tok = m.tok; net.peers.set(id, peer);
  if (!L) return;
  let p = L.players.find(q => q.tok === m.tok);
  if (p) { p.ep = id; p.name = peer.name; }
  else {
    if (L.players.length >= MAXP) {
      const bi = L.players.map(q => q.kind).lastIndexOf('cpu');
      if (bi >= 0 && !G) L.players.splice(bi, 1);
      else { sendTo(id, { t: 'full' }); setTimeout(() => NET.disconnect(id), 400); return; }
    }
    const at = L.players.findIndex(q => q.kind === 'cpu');
    p = { name: peer.name, kind: 'human', tok: m.tok, ep: id };
    L.players.splice(at < 0 ? L.players.length : at, 0, p);
  }
  if (G) {
    const i = G.players.findIndex(q => q.tok === m.tok);
    if (i >= 0) {           // terug na verbinding kwijt: weer zelf sturen
      const gp = G.players[i];
      gp.ep = id; gp.kind = 'human'; gp.away = false; gp.name = peer.name;
      sim.players[i].kind = 'human'; sim.players[i].inp = 0;
      sendTo(id, startMsg());
      send({ t: 'away', p: i, on: false });
      if (!G.players.some(q => q.away)) NET.stopSearching();
    } else sendTo(id, { t: 'busy', host: myName() });
    sendTo(id, lobbyMsg());
  }
  lobbyChanged();
} else if (m.t === 'ki') {
  if (!G || !sim) return;
  const i = G.players.findIndex(q => q.ep === id);
  if (i >= 0 && G.players[i].kind === 'human') sim.setInput(i, m.d);
} else if (m.t === 'bye') {
  peerGone(id); NET.disconnect(id);
} else if (m.t === 'name') {
  const p = L && L.players.find(q => q.ep === id);
  if (p) { p.name = String(m.name || 'Speler').slice(0, 16); lobbyChanged(); }
}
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
      sim.players[i].kind = 'cpu'; sim.players[i].level = 'normal';
      send({ t: 'away', p: i, on: true });
      advertise();               // zichtbaar blijven zodat die opnieuw kan meedoen
    }
  }
}
lobbyChanged();
}
function startMsg() {
return { t: 'start', players: G.players.map(p => ({ name: p.name, kind: p.kind, level: p.level, tok: p.tok, color: p.color, away: !!p.away })), walls: G.walls, powers: G.powers, target: G.target, scores: G.scores, round: G.round };
}
function startGame() {
if (!L || L.players.length < 2) return;
const players = L.players.map((p, i) => ({ name: p.name, kind: p.kind, level: p.level || 'normal', tok: p.tok || null, ep: p.ep || null, color: i, away: false }));
G = newG({ players, walls: L.walls, powers: L.powers.slice(), target: 10 * (players.length - 1), scores: players.map(() => 0) });
sim = K.createSim({ players: players.map(p => ({ kind: p.kind === 'cpu' ? 'cpu' : 'human', level: p.level })), walls: G.walls, powers: G.powers });
if (multiOK()) NET.stopSearching();
send(startMsg());
ui.sheet = null; view = 'game'; buildGame(); nextRound();
}
function newG(o) {
return Object.assign({ round: 0, phase: 'wait', winner: -1, paused: false, t: 0, wallsEnd: 0, alive: o.players.map(() => true), fx: o.players.map(() => []), me: o.players.findIndex(p => p.tok === TOK), countStart: 0, banner: null }, o);
}
function nextRound() {
clearTimeout(roundTimer); clearTimeout(countTimer);
const pos = sim.newRound();
pending = []; wrappedAcc = sim.players.map(() => false);
const msg = { t: 'round', n: sim.round, pos: pos.map(q => [r1(q[0]), r1(q[1]), Math.round(q[2] * 1000) / 1000]), scores: G.scores };
send(msg); beginRound(msg);
countTimer = setTimeout(() => { if (G && G.phase === 'count') { goPlay(); acc = 0; } }, COUNT_MS);
}
function hostStep() {
const ev = sim.step();
G.t = sim.t;
R.hostStep(sim);
sim.players.forEach((p, i) => { if (p.wrapped) wrappedAcc[i] = true; });
let roundEv = null;
for (const e of ev) {
  if (e.k === 'die') scoresDirty = true;
  if (e.k === 'round') roundEv = e; else pending.push(e);
  handleEvent(e);
}
if (scoresDirty) G.scores = sim.players.map(p => p.score);
if (sim.t % FRAME_EVERY === 0 || sim.over) stuurFrame();
if (roundEv) rondeAf(roundEv);
}
/** Stand van alle slangen (en wat er gebeurde) naar de anderen sturen. */
function stuurFrame() {
  const f = { t: 'f', s: sim.t, p: sim.players.map((p, i) => [r1(p.x), r1(p.y), r1(p.r), (p.painted ? 1 : 0) | (wrappedAcc[i] ? 2 : 0) | (p.alive ? 4 : 0) | (p.ghost ? 8 : 0)]) };
  if (pending.length) f.e = pending;
  if (scoresDirty) f.sc = G.scores;
  send(f);
  pending = []; scoresDirty = false; wrappedAcc = sim.players.map(() => false);
}
/** Ronde voorbij: uitslag sturen, en zonder winnaar van het spel na een pauze de volgende ronde. */
function rondeAf(roundEv) {
  const gw = sim.winner();
  const m = { t: 'rend', winner: roundEv.winner, scores: G.scores, gw };
  send(m); roundEnd(m);
  if (gw < 0) roundTimer = setTimeout(() => { if (G && G.phase === 'roundover') nextRound(); }, ROUND_PAUSE);
}
function stopGameToLobby() {
clearTimeout(roundTimer); clearTimeout(countTimer);
send({ t: 'end' });
G = null; sim = null; ui.sheet = null; view = 'host';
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
if (view === 'game') { G = null; ui.sheet = null; view = 'join'; }
}
function clientMsg(m) {
switch (m.t) {
  case 'lobby': net.lobby = m; net.hostName = m.host || net.hostName; break;
  case 'busy': net.busy = true; break;
  case 'full': net.err = 'Dit spel zit al vol (8 spelers).'; break;
  case 'start': {
    G = newG({ players: m.players, walls: m.walls, powers: m.powers, target: m.target, scores: m.scores });
    G.round = m.round;
    if (G.me < 0) { net.busy = true; G = null; break; }
    net.busy = false; ui.sheet = null; view = 'game'; buildGame();
    return;
  }
  case 'round': if (G) beginRound(m); return;
  case 'f': if (G) clientFrame(m); return;
  case 'rend': if (G) roundEnd(m); return;
  case 'pause': if (G) { G.paused = m.on; updateHud(); } return;
  case 'away': if (G && G.players[m.p]) { G.players[m.p].away = m.on; updateHud(); } return;
  case 'end': G = null; ui.sheet = null; view = 'join'; net.busy = false; break;
  default: return;
}
refresh();
}
function clientFrame(m) {
if (G.phase === 'count') goPlay();
G.t = m.s;
if (m.e) m.e.forEach(handleEvent);
if (m.sc) G.scores = m.sc;
R.frame(m.p, performance.now());
if (m.sc || m.e) updateHud();
}
function leaveNet() {
clearTimeout(roundTimer); clearTimeout(countTimer);
NG.leave();
role = null; L = null; G = null; sim = null;
}
/* ================================================================ gedeeld spelverloop */
function beginRound(m) {
G.round = m.n; G.phase = 'count'; G.paused = false; G.t = 0; G.wallsEnd = 0; G.winner = -1; G.banner = null;
if (m.scores) G.scores = m.scores;
G.alive = G.players.map(() => true); G.fx = G.players.map(() => []);
G.countStart = performance.now(); lastBeep = -1;
input.zero = input.ax;
R.reset(m.pos);
updateHud();
}
function goPlay() { G.phase = 'play'; G.banner = null; sBeep(true); updateHud(); }
// Potje tegen alleen computers afgelopen: winstreeks en kasteelpunten (speler/potje.js)
function meldPotje(gw) {
if (!window.W2Potje || !G || G.me < 0) return;
const anderen = G.players.filter((p, i) => i !== G.me);
if (!anderen.length || anderen.some(p => p.kind !== 'cpu')) return;
window.W2Potje.klaar('kronkel', gw === G.me ? 'w' : 'v', { moeilijk: anderen.every(p => p.level === 'strong') });
}
function roundEnd(m) {
G.scores = m.scores; G.phase = 'roundover';
const w = m.winner;
if (m.gw >= 0) {
  window.W2Spel.veilig(() => meldPotje(m.gw), 'scores bijwerken');
  G.phase = 'over'; G.winner = m.gw; G.banner = null; ui.sheet = 'result';
  if (m.gw === G.me) { sWin(); buzz([40, 50, 40, 50, 120]); } else tone(300, 0.4, 'triangle', 0.07, 0, 200);
  renderSheet();
} else {
  G.banner = w >= 0 ? { title: w === G.me ? 'Jij wint de ronde!' : `${esc(G.players[w].name)} wint de ronde`, color: COLORS[G.players[w].color], sub: 'Volgende ronde begint zo' } : { title: 'Gelijkspel', sub: 'Iedereen tegelijk eruit' };
  if (w === G.me) sWin();
}
updateHud();
}
function handleEvent(e) {
const now = performance.now();
switch (e.k) {
  case 'die':
    G.alive[e.p] = false;
    R.bursts.push({ x: e.x, y: e.y, c: COLORS[G.players[e.p].color], t0: now });
    if (e.p === G.me) { sDie(); buzz(140); } else tone(240, 0.12, 'triangle', 0.04);
    if (view === 'game') updateHud();
    break;
  case 'spawn': R.pus.set(e.id, { type: e.type, x: e.x, y: e.y, t0: now }); break;
  case 'take': {
    const pu = R.pus.get(e.id); R.pus.delete(e.id);
    const pw = K.PBY[e.type];
    if (pu) R.labels.push({ x: pu.x, y: pu.y, text: pw.name + (pw.kind === 'others' ? ' (anderen)' : ''), c: KIND_COL[pw.kind], t0: now });
    const hitsMe = (pw.kind === 'self' && e.p === G.me) || (pw.kind === 'others' && e.p !== G.me) || pw.kind === 'all';
    if (hitsMe) { sTake(); buzz(25); }
    break;
  }
  case 'fx': G.fx[e.p] = e.l; if (e.p === G.me) updateFx(); break;
  case 'clear': R.clearTrail(); break;
  case 'walls': G.wallsEnd = e.end; break;
}
}
