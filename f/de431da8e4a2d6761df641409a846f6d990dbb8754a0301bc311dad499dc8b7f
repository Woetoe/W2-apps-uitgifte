// tegelrummy: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global render, tileHTML -- namen uit de andere scripts van deze pagina */
/* exported CNAME, ensureW, esc, IC, inProgress, JOKER, LEVELS, nameField, nearby, netBadge, rackOrder, seg,
   SHAPE, T, TIMES */
const { esc, uid, clone, myName, setName, GKEY, inProgress, deal, newGame, sortIds, fmt, T, seg, nameField, sizeTiles } = window.W2TegelrummyHulp;   // hulpfuncties uit pagina-hulp.js
const app = document.getElementById('app'), ghost = document.getElementById('ghost');
const NET = window.W2 && W2.net, GAME = 'tegelrummy', MAXP = 4;
const store = {
get(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } },
set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } },
del(k) { try { localStorage.removeItem(k); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
};
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const CNAME = ['zwart', 'rood', 'blauw', 'oranje'], SHAPE = ['●', '▲', '■', '◆'];
const TOK = store.get('tr-tok', null) || (() => { const t = uid(); store.set('tr-tok', t); return t; })();

/* ---------------- instellingen ---------------- */
const S = Object.assign({ sound: true, vibrate: true, shapes: false, sort: 'col', time: 0, games: 'one',
seats: [{ type: 'human', name: '' }, { type: 'cpu', level: 'normal' }], bots: [{ level: 'normal' }], netTime: 0, netGames: 'one' }, store.get('tr-settings', {}));
const saveS = () => store.set('tr-settings', S);

/* ---------------- toestand ---------------- */
let view = 'home';            // home | setup | host | join | game
let role = null;              // null (op één telefoon) | host | join
let G = null, W = null, L = null;
const ui = { sheet: null, cover: false, thinking: false, token: 0, ts: null, order: {}, fresh: {}, seenStart: '', msg: '', live: null, waiting: false, lostHost: false, setupKind: 'cpu', lastSeen: {} };
const net = { status: 'idle', found: new Map(), hostName: '', peers: new Map(), err: '', lobby: null, busy: false };
const multiOK = () => !!(NET && NET.multiAvailable && NET.multiAvailable());
const netBadge = () => (NET && NET.badge ? NET.badge() : '');
const nearby = () => !!(NET && NET.can && NET.can().near);
const send = m => { if (NET && role) { m.game = GAME; NET.send(m); } };
const sendTo = (id, m) => { if (NET) { m.game = GAME; NET.sendTo(id, m); } };
const loadGame = m => { const g = store.get(GKEY(m), null); return g && g.gid ? g : null; };
const saveGame = g => { if (g.mode === 'local' || role === 'host') store.set(GKEY(g.mode), g); };

/* ---------------- geluid en trillen ---------------- */
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.12 });
const sClick = () => tone(1400, 0.03, 'triangle', 0.05);
const sPut = () => { tone(520, 0.05, 'triangle', 0.1); tone(780, 0.06, 'triangle', 0.08, 0.04); };
const sPlay = () => { tone(392, 0.1, 'triangle', 0.14); tone(587, 0.16, 'triangle', 0.14, 0.08); };
const sDraw = () => tone(300, 0.12, 'sine', 0.12);
const sErr = () => { tone(180, 0.14, 'square', 0.05); tone(140, 0.18, 'square', 0.05, 0.1); };
const sWin = () => [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.18, 'triangle', 0.13, k * 0.09));
const buzz = window.W2Spel.tril(() => S.vibrate);

function nextGameInMatch() {
if (!G || !G.over || G.match.done) return;
G.match.game++; G.gid = uid(); deal(G);
resetTurnUi(); ui.sheet = 'start'; ui.seenStart = G.gid; commit();
}

/* ---------------- wie is wie ---------------- */
const me = () => (G && G.mode === 'net' ? G.players.findIndex(p => p.tok === TOK) : -1);
const controlsCpu = () => G && (G.mode === 'local' || role === 'host');
const isCpuNow = p => G.players[p].type === 'cpu' || (G.mode === 'net' && G.players[p].away);
function isMine(p) {
if (!G || G.over) return false;
if (G.mode === 'net') return G.players[p].tok === TOK;
return G.players[p].type === 'human';
}
const humansHere = () => G.players.filter(p => p.type === 'human').length;
const needsCover = () => G && G.mode === 'local' && !G.over && humansHere() > 1 && G.players[G.turn].type === 'human';
function rackOwner() {
if (!G) return -1;
if (G.mode === 'net') return me();
if (G.players[G.turn].type === 'human' && !G.over) return ui.cover ? -1 : G.turn;
if (humansHere() === 1) return G.players.findIndex(p => p.type === 'human');
return -1;
}
const turnKey = () => G.gid + ':' + G.moves;
function canAct() {
return !!(G && view === 'game' && !G.over && !ui.cover && !ui.thinking && !ui.waiting && !ui.sheet && isMine(G.turn) && !(G.mode === 'local' && G.players[G.turn].type !== 'human'));
}
function resetTurnUi() { W = null; ui.msg = ''; ui.thinking = false; ui.token++; ui.cover = needsCover(); ui.ts = null; ui.waiting = false; }

function rackOrder(p) {
const rack = G.players[p].rack, key = G.gid + ':' + p;
let o = ui.order[key];
if (!o) { o = ui.order[key] = sortIds(rack, S.sort); ui.fresh[key] = []; }
const inRack = new Set(rack), have = new Set(o);
const add = rack.filter(t => !have.has(t));
if (add.length) { ui.fresh[key] = add; o.push(...add); }
// stenen die niet meer van jou zijn eruit, maar alleen als ze echt weg zijn (niet tijdens je beurt op tafel)
ui.order[key] = o.filter(t => inRack.has(t));
return ui.order[key];
}

/* ---------------- werkblad tijdens je beurt ---------------- */
function ensureW() {
const mine = G && view === 'game' && !G.over && isMine(G.turn) && !(G.mode === 'local' && G.players[G.turn].type !== 'human');
if (!mine) { W = null; return null; }
if (ui.cover) return null;
if (!W || W.key !== turnKey()) {
  const p = G.turn;
  W = { key: turnKey(), p, base: { table: clone(G.table), rack: G.players[p].rack.slice(), melded: G.players[p].melded },
    table: clone(G.table), sel: [], dirty: false, bad: false };
  ui.msg = '';
}
return W;
}
const onTableNow = id => W.table.some(s => s.includes(id));
const fromBase = id => W.base.table.some(s => s.includes(id));
const ownNew = id => W.base.rack.includes(id) && onTableNow(id);
const lockedSet = s => !W.base.melded && s.some(fromBase);
function selectable(id) {
if (!W) return false;
if (W.base.rack.includes(id)) return true;
return W.base.melded && onTableNow(id);
}
function removeIds(ids) {
const set = new Set(ids);
W.table = W.table.map(s => s.filter(t => !set.has(t)));
}
function cleanup() {
W.table = W.table.filter(s => s.length); W.sel = W.sel.filter(id => W.base.rack.includes(id) || onTableNow(id)); W.dirty = true;
if (ui.msg.startsWith('Joker') && W.table.every(s => !s.some(TR.isJ) || s.length >= 3)) ui.msg = '';
liveSend();
}
function putInto(ids, setRef) {
if (!ids.length) return;
const i = W.table.indexOf(setRef);
if (i < 0) return;
removeIds(ids);   // houdt de volgorde van de rijen vast, lege rijen verdwijnen pas in cleanup
W.table[i] = TR.arrange(W.table[i].concat(ids));
W.sel = []; cleanup(); sPut(); buzz(8);
}
function newSet(ids) {
if (!ids.length) return;
removeIds(ids);
W.table.push(TR.arrange(ids));
W.sel = []; cleanup(); sPut(); buzz(8);
}
function backToRack(ids) {
if (!ids.length || !ids.every(ownNew)) return;
removeIds(ids); W.sel = []; cleanup(); sClick();
}
function splitAt(id) {
const si = W.table.findIndex(s => s.includes(id)); if (si < 0) return;
const s = W.table[si], k = s.indexOf(id); if (k <= 0) return;
W.table.splice(si, 1, s.slice(0, k), s.slice(k));
W.sel = []; cleanup(); sPut();
}
function swapJoker(id, jokerId) {
const si = W.table.findIndex(s => s.includes(jokerId)); if (si < 0) return false;
const set = W.table[si], k = set.indexOf(jokerId);
if (!TR.canReplaceJoker(set, k, id)) return false;
removeIds([id]);
const s2 = W.table.find(s => s.includes(jokerId)), k2 = s2.indexOf(jokerId);
s2[k2] = id;
W.table.push([jokerId]);
W.sel = [jokerId]; cleanup(); sPut(); buzz([10, 30, 10]);
ui.msg = 'Joker vrij. Leg hem deze beurt nog in een rij.';
return true;
}
function resetW() { if (!W) return; W.table = clone(W.base.table); W.sel = []; W.dirty = false; ui.msg = ''; liveSend(); sClick(); }
const swapTargets = () => {
if (!W || W.sel.length !== 1 || !W.base.melded || TR.isJ(W.sel[0])) return new Set();
const id = W.sel[0], out = new Set();
W.table.forEach(s => s.forEach((t, k) => { if (TR.isJ(t) && TR.canReplaceJoker(s, k, id)) out.add(t); }));
return out;
};

/* ---------------- zetten uitvoeren (bij wie het spel beheert) ---------------- */
function commit() {
G.seq++; saveGame(G);
if (role === 'host') send({ t: 'st', s: G });
render(); schedule();
}
// het logboek blijft kort, zodat de stand in één bericht naar de andere telefoons past
function logEntry(e) { e.m = G.moves; G.log.push(e); if (G.log.length > 30) G.log.shift(); }
function nextTurn() {
G.turn = (G.turn + 1) % G.players.length; G.turnAt = Date.now();
W = null; ui.cover = needsCover(); ui.live = null;
}
function drawTiles(p, n) {
const got = [];
for (let k = 0; k < n && G.pool.length; k++) got.push(G.pool.pop());
G.players[p].rack.push(...got);
return got.length;
}
// mv: { kind:'play', table } | { kind:'draw' } | { kind:'penalty' } | { kind:'timeout' }
/** Zet afronden: volgende beurt, of het spel is uit (uit = winnaar, -1 = pot leeg en niemand kan meer). */
function zetKlaar(uit) {
  G.moves++;
  if (uit === null) nextTurn(); else endGame(uit);
  commit();
  return true;
}
/** Stenen leggen: alleen als de tafel daarna klopt. */
function legZet(p, pl, mv) {
  const ck = TR.checkTurn({ table: G.table, rack: pl.rack, melded: pl.melded }, { table: mv.table });
  if (!ck.ok) return false;
  G.table = mv.table.filter(s => s.length).map(s => s.slice());
  pl.rack = ck.rack; const first = !pl.melded; pl.melded = true;
  G.last = ck.played; G.idle = 0;
  logEntry({ p, kind: 'play', n: ck.played.length, meld: first ? ck.meld : 0 });
  sPlay(); buzz(18);
  return zetKlaar(pl.rack.length ? null : p);
}
/** Pakken (of strafstenen); is de pot leeg, dan is het passen. */
function pakZet(p, mv) {
  const n = mv.kind === 'penalty' ? 3 : 1;
  const got = drawTiles(p, n);
  if (got) G.idle = 0; else G.idle++;
  logEntry({ p, kind: got ? mv.kind : 'pass', n: got });
  got ? sDraw() : sClick();
  return zetKlaar(!G.pool.length && G.idle >= G.players.length ? -1 : null);
}
function applyMove(p, mv) {
if (!G || G.over || p !== G.turn) return false;
const pl = G.players[p];
return mv.kind === 'play' ? legZet(p, pl, mv) : pakZet(p, mv);
}
function endGame(out) {
const sc = TR.scoreGame(G.players.map(p => p.rack), out);
sc.deltas.forEach((d, i) => { G.match.totals[i] += d; });
sc.winners.forEach(w => { G.match.wins[w]++; });
G.over = { out, deltas: sc.deltas, winners: sc.winners, values: sc.values, racks: G.players.map(p => p.rack.slice()) };
if (G.match.game >= G.match.of) G.match.done = true;
W = null; ui.cover = false; ui.sheet = 'result'; sWin(); buzz([60, 40, 60, 40, 160]);
}

/* ---------------- jouw beurt afronden ---------------- */
function submitPlay() {
if (!W) return;
const ck = TR.checkTurn(W.base, { table: W.table });
if (!ck.ok) { ui.msg = ck.msg; W.bad = true; sErr(); buzz([30, 40, 30]); render(); return; }
sendMove({ kind: 'play', table: W.table.filter(s => s.length) });
}
function submitDraw() { if (!W) return; if (W.dirty) resetW(); sendMove({ kind: 'draw' }); }
function sendMove(mv) {
const p = G.turn;
if (G.mode === 'net' && role === 'join') {
  ui.waiting = true; ui.msg = '';
  send({ t: 'mv', gid: G.gid, k: turnKey(), mv });
  render();
  setTimeout(() => { if (ui.waiting) { ui.waiting = false; render(); } }, 6000);
  return;
}
if (!applyMove(p, mv)) { ui.msg = 'Die zet klopt niet.'; sErr(); render(); }
}

/* ---------------- klok ---------------- */
function touchTimer() { if (G && !G.over && !ui.cover && view === 'game' && (!ui.ts || ui.ts.key !== turnKey())) ui.ts = { key: turnKey(), start: Date.now() }; }
function timeLeft() {
if (!G || !G.cfg.time || G.over) return null;
const el = ui.ts && ui.ts.key === turnKey() ? Date.now() - ui.ts.start : 0;
return G.cfg.time * 1000 - el;
}
/** Tijd op: klopt de tafel, dan telt de zet; anders alles terug, met strafstenen als je iets had veranderd. */
function tijdOm() {
  ui.sheet = null;
  const ck = W ? TR.checkTurn(W.base, { table: W.table }) : { ok: false };
  if (W && ck.ok) { sendMove({ kind: 'play', table: W.table.filter(s => s.length) }); return; }
  if (W && W.dirty && W.table.flat().length !== W.base.table.flat().length) { resetW(); sendMove({ kind: 'penalty' }); } else sendMove({ kind: 'timeout' });
  buzz([60, 40, 60]);
}
setInterval(() => {
if (!G || view !== 'game' || G.over || !G.cfg.time) return;
touchTimer();
const ms = timeLeft(), el = document.getElementById('clock');
const human = !isCpuNow(G.turn);
if (el) { el.textContent = human ? fmt(ms) : ''; el.classList.toggle('low', ms < 10000); }
if (human && canAct() && ms <= 0) tijdOm();
}, 250);

/* ---------------- computer ---------------- */
let worker = null, workerOk = true;
function think(msg, cb) {
const id = ++ui.token;
const fallback = () => setTimeout(() => cb(id, TR.choose(msg)), 30);
if (workerOk && window.Worker) {
  try {
    worker = worker || new Worker('ai-worker.js');
    worker.onmessage = e => { if (e.data.id !== id) return; if (e.data.error) { workerOk = false; fallback(); } else cb(id, e.data.mv); };
    worker.onerror = () => { workerOk = false; fallback(); };
    worker.postMessage(Object.assign({ id }, msg));
    return;
  } catch (e) { workerOk = false; }
}
fallback();
}
function schedule() {
if (!G || view !== 'game' || G.over || ui.thinking || !controlsCpu() || ui.sheet === 'start') return;
const p = G.turn, pl = G.players[p];
if (!isCpuNow(p)) return;
ui.thinking = true;
const gid = G.gid, n = G.moves, t0 = Date.now();
think({ table: G.table, rack: pl.rack, melded: pl.melded, level: pl.level || 'normal' }, (id, mv) => {
  setTimeout(() => {
    ui.thinking = false;
    if (!G || G.gid !== gid || G.moves !== n || view !== 'game' || G.over) return;
    if (!isCpuNow(p)) { render(); return; }
    if (!(mv.kind === 'play' && applyMove(p, mv))) applyMove(p, { kind: 'draw' });
  }, Math.max(0, 1100 - (Date.now() - t0)));
});
render();
}

/* ================================================================ netwerk */
if (NET) window.W2Spel.netLuister({ NET, net, rol: () => role, game: GAME,
  send: m => send(m), hi: () => ({ t: 'hi', name: myName() || 'Speler', tok: TOK }),
  peerGone: id => peerGone(id), hostGone: () => hostGone(), hostMsg: (id, m) => hostMsg(id, m), clientMsg: m => clientMsg(m),
  refresh: () => render(),
  welkom: () => { ui.lostHost = false; } });

/* ---------- maker van het spel ---------- */
function openHost() {
role = 'host'; view = 'host'; net.err = ''; net.peers.clear(); G = null;
L = { players: [{ name: myName() || 'Jij', type: 'human', tok: TOK, ep: null }].concat(S.bots.slice(0, MAXP - 1).map((b, i) => ({ name: 'Computer ' + (i + 1), type: 'cpu', level: b.level }))),
  time: S.netTime, games: S.netGames };
renumberBots();
advertise();
}
function advertise() {
if (!multiOK()) return;
if (!myName().trim()) setName('Speler');
net.status = 'hosting'; NET.hostMulti(myName());
}
function lobbyMsg() { return { t: 'lobby', host: myName() || 'Host', players: L.players.map(p => ({ name: p.name, type: p.type, level: p.level, tok: p.tok })), time: L.time, games: L.games }; }
function lobbyChanged() {
if (!L) return;
S.bots = L.players.filter(p => p.type === 'cpu').map(p => ({ level: p.level })); S.netTime = L.time; S.netGames = L.games; saveS();
if (!G) send(lobbyMsg());
render();
}
function hostMsg(id, m) {
const doe = Object.prototype.hasOwnProperty.call(HOST_MSG, m.t) && HOST_MSG[m.t];
if (doe) doe(id, m);
}
// Wat de host doet met elk soort bericht van een meespeler
const HOST_MSG = {
hi: hostHi,
mv(id, m) {
  if (!G || m.gid !== G.gid || m.k !== turnKey()) { if (G) sendTo(id, { t: 'st', s: G }); return; }
  const i = G.players.findIndex(q => q.ep === id);
  if (i !== G.turn || !applyMove(i, m.mv)) sendTo(id, { t: 'st', s: G, rej: 1 });
},
live(id, m) {
  if (!G || m.gid !== G.gid || m.k !== turnKey()) return;
  const i = G.players.findIndex(q => q.ep === id);
  if (i !== G.turn) return;
  ui.live = { k: m.k, table: m.table };
  G.players.forEach(q => { if (q.ep && q.ep !== id && !q.away) sendTo(q.ep, { t: 'live', gid: G.gid, k: m.k, table: m.table }); });
  if (view === 'game') render();
},
bye(id) { peerGone(id); NET.disconnect(id); },
name(id, m) {
  const nm = String(m.name || 'Speler').slice(0, 16);
  const p = L && L.players.find(q => q.ep === id);
  if (p) { p.name = nm; lobbyChanged(); }
},
};
// Iemand meldt zich: tijdens een spel terug na verbinding kwijt, anders in de lobby
function hostHi(id, m) {
const peer = net.peers.get(id) || {};
peer.name = String(m.name || peer.name || 'Speler').slice(0, 16); peer.tok = m.tok; net.peers.set(id, peer);
if (G) {
  const i = G.players.findIndex(q => q.tok === m.tok);
  if (i >= 0) {   // terug na verbinding kwijt: weer zelf spelen
    const gp = G.players[i]; gp.ep = id; gp.away = false; gp.name = peer.name;
    commit();
    if (!G.players.some(q => q.away)) NET.stopSearching();
  } else sendTo(id, { t: 'busy', host: myName() });
  return;
}
if (!L) return;
if (lobbyErbij(id, m, peer)) lobbyChanged();
}
// In de lobby zetten; false als het vol is (dan is hij al weggestuurd)
function lobbyErbij(id, m, peer) {
let p = L.players.find(q => q.tok === m.tok);
if (p) { p.ep = id; p.name = peer.name; return true; }
if (L.players.length >= MAXP) {
  const bi = L.players.map(q => q.type).lastIndexOf('cpu');
  if (bi >= 0) L.players.splice(bi, 1);
  else { sendTo(id, { t: 'full' }); setTimeout(() => NET.disconnect(id), 400); return false; }
}
const at = L.players.findIndex(q => q.type === 'cpu');
p = { name: peer.name, type: 'human', tok: m.tok, ep: id };
L.players.splice(at < 0 ? L.players.length : at, 0, p);
return true;
}
function peerGone(id) {
net.peers.delete(id);
if (L && !G) L.players = L.players.filter(p => p.ep !== id);
if (G) {
  const gp = G.players.find(p => p.ep === id);
  if (gp) { gp.ep = null; gp.away = true; advertise(); commit(); }
}
lobbyChanged();
}
function startNetGame(resume) {
if (resume) {
  G = resume;
  G.players.forEach(p => { if (p.tok === TOK) p.away = false; else if (p.type === 'human') { const ep = [...net.peers.entries()].find(([, v]) => v.tok === p.tok); p.ep = ep ? ep[0] : null; p.away = !ep; } });
} else {
  if (!L || L.players.length < 2) return;
  G = newGame('net', L.players.map(p => ({ name: p.name, type: p.type, level: p.level || 'normal', tok: p.tok || null, ep: p.ep || null })), { time: L.time, games: L.games });
}
if (!G.players.some(p => p.away) && multiOK()) NET.stopSearching();
view = 'game'; resetTurnUi(); ui.sheet = G.moves || G.over ? (G.over ? 'result' : null) : 'start'; ui.seenStart = G.gid;
commit();
}
function stopNetToLobby() {
send({ t: 'end' });
if (G && G.over && G.match.done) store.del(GKEY('net'));
G = null; W = null; ui.sheet = null; view = 'host';
if (L) L.players = L.players.filter(p => p.type === 'cpu' || p.tok === TOK || [...net.peers.values()].some(v => v.tok === p.tok));
advertise(); lobbyChanged();
}

/* ---------- meedoen ---------- */
function openJoin() { role = 'join'; view = 'join'; net.err = ''; net.lobby = null; net.busy = false; net.status = 'idle'; net.found.clear(); G = null; }
function search() {
if (!multiOK()) return;
if (!myName().trim()) { net.err = 'Vul eerst je naam in, dan ziet de maker wie je bent.'; render(); return; }
net.err = ''; net.status = 'searching'; net.found.clear(); NET.joinMulti(myName());
}
function hostGone() {
net.status = 'lost'; net.lobby = null; buzz([80, 60, 80]);
if (view === 'game') ui.lostHost = true;
}
/** Berichten van de maker aan wie meedoet, per soort. */
const CLIENT_BERICHT = {
  lobby: m => { net.lobby = m; net.hostName = m.host || net.hostName; },
  busy: () => { net.busy = true; },
  full: () => { net.err = 'Dit spel zit al vol (4 spelers).'; },
  st: m => nieuweStand(m),
  live: m => { if (G && m.gid === G.gid && m.k === turnKey() && !isMine(G.turn)) { ui.live = { k: m.k, table: m.table }; } },
  end: () => { G = null; W = null; ui.sheet = null; view = 'join'; net.busy = false; },
};
function clientMsg(m) {
if (!Object.prototype.hasOwnProperty.call(CLIENT_BERICHT, m.t)) return;
CLIENT_BERICHT[m.t](m);
render();
}
// Nieuwe stand van de host: geluidjes, trillen en het juiste blad erbij
function nieuweStand(m) {
  const s = m.s, prev = G;
  if (s.players.findIndex(p => p.tok === TOK) < 0) { net.busy = true; return; }
  const newTurn = !prev || prev.gid !== s.gid || prev.moves !== s.moves;
  const wasOver = prev && prev.gid === s.gid && prev.over;
  G = s; net.busy = false; ui.lostHost = false;
  if (view !== 'game') { view = 'game'; resetTurnUi(); }
  if (newTurn) nieuweBeurt(prev, s);
  standBladen(m, wasOver);
}
/** Er is een zet gedaan (of een nieuw spel): geluidje, en trillen als jij nu moet. */
function nieuweBeurt(prev, s) {
  ui.waiting = false; ui.live = null; W = null;
  const L2 = G.log[G.log.length - 1];
  if (prev && prev.gid === s.gid && L2) { L2.kind === 'play' ? sPlay() : sDraw(); }
  if (isMine(G.turn)) buzz(25);
}
/** Na een nieuwe stand: afgewezen zet, wie begint, of de uitslag. */
function standBladen(m, wasOver) {
  if (m.rej) { ui.waiting = false; ui.msg = 'Die zet werd niet geaccepteerd. Probeer opnieuw.'; }
  if (ui.seenStart !== G.gid && !G.moves) { ui.seenStart = G.gid; ui.sheet = 'start'; }
  if (G.over && !wasOver) { ui.sheet = 'result'; sWin(); buzz([60, 40, 60, 40, 160]); }
  if (!G.over && ui.sheet === 'result') ui.sheet = null;
}
// tijdens je beurt laten anderen meekijken
let liveT = 0;
function liveSend() {
if (!G || G.mode !== 'net' || !W) return;
clearTimeout(liveT);
liveT = setTimeout(() => {
  if (!W || !G) return;
  const msg = { t: 'live', gid: G.gid, k: W.key, table: W.table };
  if (role === 'host') G.players.forEach(q => { if (q.ep && !q.away) sendTo(q.ep, Object.assign({}, msg)); });
  else send(msg);
}, 250);
}
function leaveNet() {
if (!role) return;
try { if (role === 'join') send({ t: 'bye' }); else send({ t: 'end' }); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
if (NET) NET.stop();
role = null; net.status = 'idle'; net.peers.clear(); L = null;
if (G && G.mode === 'net') { G = null; W = null; }
}

/* ================================================================ tekenen */
const IC = {
back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>',
host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8M2 6.5a13 13 0 0 0 0 13M22 6.5a13 13 0 0 1 0 13"/></svg>',
join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
flip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>'
};
// Eigen joker: een fonkelster in de vier kleuren
const JOKER = '<svg class="jk" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c1.6 9 3.5 11.2 17 17-13.5 5.8-15.4 8-17 17-1.6-9-3.5-11.2-17-17C16.5 14.2 18.4 12 20 3z" fill="none"/>'
+ '<path d="M20 3c1.6 9 3.5 11.2 17 17H20z" fill="#d3352c"/><path d="M37 20c-13.5 5.8-15.4 8-17 17V20z" fill="#1d63c9"/>'
+ '<path d="M20 37c-1.6-9-3.5-11.2-17-17h17z" fill="#e08600"/><path d="M3 20C16.5 14.2 18.4 12 20 3v17z" fill="#22242b"/><circle cx="20" cy="20" r="3.4" fill="#f7f1e3"/></svg>';

const TIMES = [[0, 'Geen'], [60, '1 min'], [120, '2 min'], [180, '3 min']];



window.addEventListener('resize', () => { if (view === 'game') sizeTiles(); });

/* ================================================================ bediening */
let dragged = false;
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { leaveNet(); location.href = '../index.html'; return []; },
  home() { if (role === 'host' && view === 'game') return []; leaveNet(); view = 'home'; ui.sheet = null; G = null; W = null; },
  settings() { ui.sheet = 'settings'; },
  rules() { ui.sheet = 'rules'; },
  menu() { ui.sheet = 'menu'; },
  close() { ui.sheet = null; },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); if (el.dataset.k === 'vibrate') buzz(30); if (el.dataset.k === 'sound') sPut(); },
  setup({ el }) { ui.setupKind = el.dataset.k; prepSeats(ui.setupKind); view = 'setup'; },
  seatadd({ el }) {
    if (S.seats.length < MAXP) S.seats.push(el.dataset.v === 'cpu' ? { type: 'cpu', level: lastLevel() } : { type: 'human', name: '' });
    saveS();
  },
  seatdel({ el }) { S.seats.splice(+el.dataset.i, 1); saveS(); },
  level({ el }) {
    const s = S.seats[+el.dataset.i], lv = ['easy', 'normal', 'strong'];
    s.level = lv[(lv.indexOf(s.level || 'normal') + 1) % 3];
    saveS();
  },
  ltime({ el }) { S.time = +el.dataset.v; saveS(); },
  lgames({ el }) { S.games = el.dataset.v; saveS(); },
  startlocal() { startLocal(); return []; },
  resume() {
    G = loadGame('local');
    if (!G) return;
    role = null;
    view = 'game';
    resetTurnUi();
    ui.seenStart = G.gid;
    ui.sheet = G.over ? 'result' : null;
    render();
    schedule();
    return [];
  },
  abandon() { store.del(GKEY('local')); if (view === 'game') { G = null; W = null; view = 'home'; } ui.sheet = null; },
  host() { if (!multiOK()) { net.err = ''; } openHost(); },
  join() { openJoin(); },
  readvertise() { net.err = ''; advertise(); },
  botadd() {
    if (L.players.length < MAXP) { L.players.push({ name: '', type: 'cpu', level: S.bots[0] ? S.bots[0].level : 'normal' }); renumberBots(); lobbyChanged(); }
    return [];
  },
  botdel({ el }) { L.players.splice(+el.dataset.i, 1); renumberBots(); lobbyChanged(); return []; },
  botlevel({ el }) {
    const p = L.players[+el.dataset.i], lv = ['easy', 'normal', 'strong'];
    p.level = lv[(lv.indexOf(p.level) + 1) % 3];
    lobbyChanged();
    return [];
  },
  ntime({ el }) { L.time = +el.dataset.v; lobbyChanged(); return []; },
  ngames({ el }) { L.games = el.dataset.v; lobbyChanged(); return []; },
  startnet() { startNetGame(null); return []; },
  netresume() { startNetGame(loadGame('net')); return []; },
  netabandon() { store.del(GKEY('net')); },
  tolobby() { stopNetToLobby(); return []; },
  search() { search(); },
  stopsearch() { NET.stop(); net.status = 'idle'; },
  connect({ el }) { net.status = 'connecting'; net.hostName = net.found.get(el.dataset.id) || ''; NET.connect(el.dataset.id); },
  leave() { leaveNet(); openJoin(); },
  leavegame() { leaveNet(); openJoin(); ui.sheet = null; },
  rejoin() { NET && NET.stop(); role = 'join'; G = null; W = null; ui.lostHost = false; view = 'join'; net.status = 'idle'; search(); },
  uncover() { ui.cover = false; ui.lastSeen[G.turn] = G.moves; ui.ts = null; buzz(15); },
  put({ el }) { if (W) { const s = W.table[+el.dataset.i]; if (s && !lockedSet(s)) putInto(W.sel.slice(), s); } },
  newset() { if (W && W.sel.length) newSet(W.sel.slice()); },
  toback() { if (W) backToRack(W.sel.slice()); },
  split() { if (W && W.sel.length === 1) splitAt(W.sel[0]); },
  desel() { if (W) W.sel = []; },
  flip({ el }) { if (W) { const i = +el.dataset.i, f = TR.flipJoker(W.table[i]); if (f) { W.table[i] = f; W.dirty = true; liveSend(); sClick(); } } },
  reset() { resetW(); },
  done() { submitPlay(); return []; },
  draw() { submitDraw(); return []; },
  sort({ a, el }) {
    const owner = rackOwner();
    if (owner < 0) return;
    S.sort = a === 'sort' ? el.dataset.v : (S.sort === 'col' ? 'num' : 'col');
    saveS();
    const key = G.gid + ':' + owner;
    ui.order[key] = sortIds(ui.order[key] || G.players[owner].rack, S.sort);
    sClick();
  },
  sortcycle(c) { return KNOP['sort'](c); },
  showresult() { ui.sheet = 'result'; },
  nextgame() { nextGameInMatch(); return []; },
  again() { again(); return []; }
};

/** Tik op een steen in het spel (niet in een blad): kiezen. */
function tegelTik(e) {
  const tEl = e.target.closest('[data-t]');
  if (!tEl || view !== 'game' || e.target.closest('.sheet') || e.target.closest('.drow')) return false;
  tapTile(+tEl.dataset.t);
  return true;
}
/** Tik naast een blad: dicht, behalve de uitslag en wie begint. */
function scrimTik(e) {
  if (e.target.closest('[data-stop]')) return;
  if (ui.sheet === 'result' || ui.sheet === 'start') return;
  ui.sheet = null; render();
}
app.addEventListener('click', e => {
if (dragged) { dragged = false; return; }
if (tegelTik(e)) return;
const el = e.target.closest('[data-a]');
if (!el) return;
const a = el.dataset.a;
if (a === 'scrim') { scrimTik(e); return; }
const knopUit = window.W2Spel.knop(KNOP, a, { a, el });
if (knopUit) return knopUit[0];
render();
});
app.addEventListener('input', e => {
const k = e.target.dataset.in;
if (k === 'seat') { const s = S.seats[+e.target.dataset.i]; s.name = e.target.value; if (+e.target.dataset.i === 0) setName(e.target.value); saveS(); return; }
if (k !== 'name') return;
const v = e.target.value; setName(v);
if (role === 'host' && L) { const p = L.players.find(q => q.tok === TOK); if (p) p.name = v.trim() || 'Jij'; clearTimeout(nameT); nameT = setTimeout(lobbyChanged, 400); }
if (role === 'join' && net.status === 'connected') { clearTimeout(nameT); nameT = setTimeout(() => send({ t: 'name', name: v.trim() || 'Speler' }), 500); }
});
let nameT = 0;
function renumberBots() { let c = 0; L.players.forEach(p => { if (p.type === 'cpu') p.name = 'Computer' + (L.players.filter(q => q.type === 'cpu').length > 1 ? ' ' + (++c) : ''); }); }
const lastLevel = () => { const c = S.seats.filter(s => s.type === 'cpu'); return c.length ? c[c.length - 1].level : 'normal'; };
/** Er is altijd een mens, en die zit op plek 1 met een naam. */
function mensVoorop() {
if (!S.seats || S.seats.length < 2) S.seats = [{ type: 'human', name: myName() }, { type: 'cpu', level: 'normal' }];
if (!S.seats.some(s => s.type === 'human')) S.seats.unshift({ type: 'human', name: myName() });
if (S.seats[0].type !== 'human') { const i = S.seats.findIndex(s => s.type === 'human'); S.seats.unshift(S.seats.splice(i, 1)[0]); }
if (!S.seats[0].name) S.seats[0].name = myName();
}
function prepSeats(kind) {
mensVoorop();
if (kind === 'cpu' && !S.seats.some(s => s.type === 'cpu')) { S.seats = S.seats.slice(0, MAXP - 1); S.seats.push({ type: 'cpu', level: 'normal' }); }
if (kind === 'local' && S.seats.filter(s => s.type === 'human').length < 2) { if (S.seats.length >= MAXP) S.seats.pop(); S.seats.splice(1, 0, { type: 'human', name: '' }); }
saveS();
}
function startLocal() {
const seats = S.seats;
const cpus = seats.filter(s => s.type === 'cpu').length; let cn = 0;
const players = seats.map((s, i) => s.type === 'cpu'
  ? { type: 'cpu', level: s.level || 'normal', name: 'Computer' + (cpus > 1 ? ' ' + (++cn) : '') }
  : { type: 'human', name: (s.name || '').trim() || 'Speler ' + (i + 1) });
role = null;
G = newGame('local', players, { time: S.time, games: S.games });
view = 'game'; resetTurnUi(); ui.order = {}; ui.fresh = {}; ui.lastSeen = {};
ui.sheet = 'start'; ui.seenStart = G.gid;
saveGame(G); render();
}
function again() {
if (!G) return;
const players = G.players.map(p => ({ name: p.name, type: p.type, level: p.level, tok: p.tok, ep: p.ep }));
const away = G.players.map(p => p.away);
G = newGame(G.mode, players, G.cfg);
G.players.forEach((p, i) => { p.away = away[i]; });
ui.order = {}; ui.fresh = {}; ui.lastSeen = {}; resetTurnUi(); ui.sheet = 'start'; ui.seenStart = G.gid;
commit();
}
// na het "wie begint"-vel de computer laten beginnen
const _close = () => { if (view === 'game') schedule(); };
app.addEventListener('click', e => { const el = e.target.closest('[data-a="close"]'); if (el) setTimeout(_close, 0); });

function tapTile(id) {
if (!W || !canAct()) { if (ui.cover) return; sClick(); return; }
const swaps = swapTargets();
if (swaps.has(id)) { swapJoker(W.sel[0], id); render(); return; }
if (!selectable(id)) {
  if (!W.base.melded) { ui.msg = 'Pas na je eerste uitkomst mag je stenen op tafel verschuiven.'; W.bad = false; sErr(); render(); }
  return;
}
const k = W.sel.indexOf(id);
if (k >= 0) W.sel.splice(k, 1); else W.sel.push(id);
if (ui.msg && !ui.msg.startsWith('Joker')) ui.msg = '';
W.bad = false; sClick(); render();
}

/* ---------------- slepen ---------------- */
let drag = null;
app.addEventListener('pointerdown', e => {
const el = e.target.closest('[data-t]');
if (!el || !W || !canAct() || e.target.closest('.sheet')) return;
const id = +el.dataset.t;
if (!selectable(id)) return;
if (el.closest('.felt') && !W.sel.includes(id)) return;   // op tafel eerst aantikken, dan slepen (zo blijft scrollen werken)
drag = { id, x: e.clientX, y: e.clientY, on: false, el, pid: e.pointerId, over: null };
});
/** Slepen begint pas na een stukje bewegen; dan gaan de gekozen stenen mee. */
function begintSlepen(e) {
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return false;
  drag.on = true;
  drag.ids = W.sel.includes(drag.id) ? W.sel.slice() : [drag.id];
  ghost.innerHTML = drag.ids.slice(0, 6).map(t => tileHTML(t)).join('');
  ghost.hidden = false;
  drag.ids.forEach(t => { const x = app.querySelector(`[data-t="${t}"]`); if (x) x.classList.add('drag'); });
  try { drag.el.setPointerCapture(e.pointerId); } catch (err) { /* oude WebView: niet erg */ }
  return true;
}
/** De rij (of plek) onder de vinger licht op. */
function markeerDoel(over) {
  if (over === drag.over) return;
  if (drag.over) drag.over.classList.remove('hot');
  drag.over = over; if (over) over.classList.add('hot');
}
app.addEventListener('pointermove', e => {
if (!drag || e.pointerId !== drag.pid) return;
if (!drag.on && !begintSlepen(e)) return;
e.preventDefault();
ghost.style.transform = `translate(${e.clientX - 20}px,${e.clientY - 60}px)`;
const t = document.elementFromPoint(e.clientX, e.clientY);
markeerDoel(t && (t.closest('[data-set]') || t.closest('[data-drop]')));
});
function endDrag(e, cancel) {
if (!drag || (e && e.pointerId !== drag.pid)) return;
const d = drag; drag = null;
if (!d.on) return;
dragged = true; setTimeout(() => { dragged = false; }, 50);
ghost.hidden = true;
if (d.over) d.over.classList.remove('hot');
if (cancel || !d.over || !W) { render(); return; }
losLaten(d, d.over, e);
render();
}
/** De joker onder de vinger bij loslaten, of null. */
function jokerOnder(e) {
  const tgt = e && document.elementFromPoint(e.clientX, e.clientY);
  const jt = tgt && tgt.closest('[data-t]');
  return jt && TR.isJ(+jt.dataset.t) ? +jt.dataset.t : null;
}
/** Losgelaten op een rij: één steen op een joker die hij kan vervangen ruilt; anders erbij leggen. */
function losOpRij(d, o, e) {
  const s = W.table[+o.dataset.set];
  const j = jokerOnder(e);
  if (d.ids.length === 1 && j !== null && W.base.melded && swapJoker(d.ids[0], j)) return;
  if (s && !lockedSet(s) && !d.ids.every(t => s.includes(t))) putInto(d.ids, s);
}
function losLaten(d, o, e) {
  if (o.dataset.set !== undefined) losOpRij(d, o, e);
  else if (o.dataset.drop === 'new') newSet(d.ids);
  else if (o.dataset.drop === 'rack' && d.ids.every(ownNew)) backToRack(d.ids);
}
app.addEventListener('pointerup', e => endDrag(e, false));
app.addEventListener('pointercancel', e => endDrag(e, true));

window.__w2back = function () {
if (ui.sheet && ui.sheet !== 'result' && ui.sheet !== 'start') { ui.sheet = null; render(); return true; }
if (view === 'game') { ui.sheet = ui.sheet === 'menu' ? null : 'menu'; render(); return true; }
if (view !== 'home') { leaveNet(); view = 'home'; ui.sheet = null; render(); return true; }
return false;
};
window.addEventListener('pagehide', () => { if (role) leaveNet(); });
if (document.fonts && document.fonts.load) document.fonts.load('800 24px "Bricolage Grotesque"').then(() => { if (view === 'game') render(); });
render();
