// woordbord: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global coverHTML, meldPotje, sheetAvatar, sheetBlank, sheetConfirm, sheetLog, sheetMenu, sheetResult,
   sheetSettings, sheetSwap, sheetThemes, sheetWho, themeForView, vGame, vHome, vNet, vSetup, vStats -- namen uit de andere scripts van deze pagina */
/* exported avatar, canArrange, DICT_LABEL, dictErr, head, IC, MOVE_TIMES, rackOwner, syncRack, TOTAL_TIMES */
const T = window.WB_THEMES, AV = window.W2AVATAR;
const app = document.getElementById('app'), ghost = document.getElementById('ghost');
const esc = window.W2Spel.escLetterlijk;
const uid = () => Date.now().toString(36) + WB.rnd(1e9).toString(36);
const store = {
get(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } },
set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
};
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const DICT_LABEL = { nl: 'Nederlands', en: 'Engels', mix: 'NL + EN' };
const MOVE_TIMES = [[60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min']];
const TOTAL_TIMES = [[600, '10 min'], [900, '15 min'], [1500, '25 min'], [3000, '50 min']];

/* ---------------- instellingen en profielen ---------------- */
const baseCfg = () => ({ dict: 'nl', board: 'classic', time: { mode: 'none', move: 120, total: 1500 }, theme: 'klassiek' });
const S = Object.assign({ sound: true, vibrate: true, cfg: null, seatsCpu: null, seatsLocal: null, netCfg: null, netPid: null, theme: 'klassiek' }, store.get('wb-settings', {}));
if (!S.netCfg) S.netCfg = baseCfg();
const saveS = () => store.set('wb-settings', S);

let profiles = store.get('wb-profiles', []);
const saveProfiles = () => store.set('wb-profiles', profiles);
function sharedName() { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } }
function setSharedName(n) { try { localStorage.setItem('w2-name', n); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
// Eerste keer: begin met je W2-speler (naam + avatar van de dagelijkse challenges), als je die al hebt
if (!profiles.length) { const w2 = window.W2Speler && W2Speler.get(); profiles.push(w2 ? { id: uid(), name: w2.naam, av: w2.av } : { id: uid(), name: sharedName() || 'Speler 1', av: AV.random() }); saveProfiles(); }
const prof = id => profiles.find(p => p.id === id);
const profByName = n => profiles.find(p => p.name.toLowerCase() === String(n || '').toLowerCase());
function freeProfile(used) {
let p = profiles.find(x => !used.includes(x.id));
if (!p) { p = { id: uid(), name: 'Speler ' + (profiles.length + 1), av: AV.random() }; profiles.push(p); saveProfiles(); }
return p;
}
function netProfile() { let p = prof(S.netPid); if (!p) { p = profiles[0]; S.netPid = p.id; saveS(); } return p; }

/* ---------------- toestand ---------------- */
let G = null, view = 'home';
const ui = { sheet: null, place: [], sel: null, cur: null, richting: 1, rv: [], rvKey: '', thinking: false, token: 0, cover: false, zoom: false, msg: '', msgBad: false,
setup: null, kind: 'cpu', who: null, edit: null, themeFor: null, blank: null, swapSel: new Set(), confirm: null, ts: null, lastSeen: {} };
const GKEY = m => 'wb-game-' + m;
const loadGame = m => { const g = store.get(GKEY(m), null); return g && g.gid ? g : null; };
const saveGame = g => store.set(GKEY(g.mode), g);
const inProgress = g => !!(g && !g.over);

const net = window.W2NetGame('woordbord', {
storageKey: GKEY('net'),
inProgress,
// Je mag ook zonder verbinding je zet doen (de ander zit even niet in de app). Bij weer verbinden wint
// daarom de stand met de meeste beurten; pas bij gelijk aantal telt seq (thema, naam en avatar).
newer(a, b) {
  const la = (a.log || []).length, lb = (b.log || []).length;
  if (la !== lb) return la > lb;
  if (!!a.over !== !!b.over) return !!a.over;
  return a.seq > b.seq;
},
startHost(saved, peer) {
  if (inProgress(saved) && saved.players[1] && saved.players[1].name === peer) G = saved;
  else G = newNetGame(peer);
  G.seq++; rememberSeat(); view = 'game'; resetTurnUi(); render();
  return G;
},
onState(s) {
  const prevLen = G && G.gid === s.gid ? G.log.length : -1;
  const wasOver = G && G.gid === s.gid && G.over;
  G = s; rememberSeat();
  if (view !== 'game') { view = 'game'; resetTurnUi(); }
  if (G.log.length > prevLen && prevLen >= 0) nieuweZet();
  if (G.over && !wasOver) { recordStats(G); ui.sheet = 'result'; sEnd(); }
  sendMyProfile();
  render();
},
onChange() { render(); }
});
// de meedoende telefoon stuurt naam en avatar; de maker zet die in het spel
/** Er is een zet gedaan: uitgeprobeerde tegels blijven liggen waar dat nog kan, geluid, en trillen als jij nu aan de beurt bent. */
function nieuweZet() {
  keepTestTiles(); ui.msg = '';
  const L = G.log[G.log.length - 1];
  if (L && L.type === 'play') (L.bingo ? sBingo() : sPlay());
  if (isMine(G.turn)) buzz(25);
}
const netMeedoener = () => G && G.mode === 'net' && net.me() === 1 && net.status === 'connected';
const zelfdeProfiel = (pl, p) => pl.av && pl.name === p.name && JSON.stringify(pl.av) === JSON.stringify(p.av);
function sendMyProfile() {
if (!netMeedoener()) return;
const p = netProfile(), pl = G.players[1];
if (zelfdeProfiel(pl, p)) return;
try { W2.net.send({ t: 'wb-me', game: 'woordbord', gid: G.gid, name: p.name, av: p.av }); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
}
if (window.W2 && W2.net) W2.net.on(ev => {
if (ev.type !== 'message') return;
let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
if (m.t !== 'wb-me' || m.game !== 'woordbord' || !G || G.mode !== 'net' || G.gid !== m.gid || net.me() !== 0) return;
G.players[1].name = String(m.name || G.players[1].name).slice(0, 18); G.players[1].av = AV.fix(m.av);
commit();
});

/* ---------------- woordenboeken ---------------- */
const dicts = {}, loading = {};
let dictErr = '';
function needDict(id) {
if (dicts[id]) return true;
if (!loading[id]) {
  loading[id] = true;
  WB.loadDict(id).then(d => { dicts[id] = d; dictErr = ''; render(); schedule(); })
    .catch(() => { loading[id] = false; dictErr = 'Het woordenboek kon niet geladen worden.'; render(); });
}
return false;
}
const ctx = () => ({ dict: dicts[G.dict], values: WB.SETS[G.setId].values, prem: G.prem });
const vals = () => WB.SETS[G.setId].values;

/* ---------------- geluid en trillen ---------------- */
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.12 });
const sTick = () => tone(520, 0.05, 'triangle', 0.1);
const sPlay = () => { tone(392, 0.1, 'triangle', 0.14); tone(587, 0.16, 'triangle', 0.14, 0.08); };
const sBingo = () => { [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.18, 'triangle', 0.14, k * 0.09)); };
const sErr = () => { tone(180, 0.14, 'square', 0.05); tone(140, 0.18, 'square', 0.05, 0.1); };
const sEnd = () => { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12, 0.13); tone(784, 0.35, 'triangle', 0.14, 0.26); };
const buzz = window.W2Spel.tril(() => S.vibrate);

/* ---------------- spel maken ---------------- */
function cfgTime(c) { return { mode: c.time.mode, limit: c.time.mode === 'move' ? c.time.move : c.time.mode === 'total' ? c.time.total : 0 }; }
function newGame(mode, cfg, players) {
const setId = WB.DICTS[cfg.dict].set;
const bag = WB.newBag(setId).split('');
const g = { v: 1, gid: uid(), mode, seq: 0, dict: cfg.dict, setId, boardKind: cfg.board,
  prem: cfg.board === 'random' ? WB.randomPremiums() : WB.classicPremiums(), board: '.'.repeat(WB.SIZE),
  theme: cfg.theme, time: cfgTime(cfg), turn: 0, log: [], scoreless: 0, last: [], over: null, created: Date.now(),
  players: players.map(p => ({ name: p.name, av: p.av, type: p.type, level: p.level || null, pid: p.pid || null, score: 0, rack: '' })) };
g.players.forEach(p => { p.rack = bag.splice(-WB.RACK).join(''); });
g.bag = bag.join('');
g.clock = g.players.map(() => (g.time.mode === 'total' ? g.time.limit * 1000 : 0));
g.turn = WB.rnd(g.players.length);
return g;
}
function seatPlayers(seats) {
const cpus = seats.filter(s => s.type === 'cpu').length;
let cn = 0;
return seats.map(s => {
  if (s.type === 'cpu') { cn++; return { type: 'cpu', level: s.level, name: 'Computer' + (cpus > 1 ? ' ' + cn : ''), av: AV.robot(s.level) }; }
  const p = prof(s.pid) || profiles[0];
  return { type: 'human', pid: p.id, name: p.name, av: p.av };
});
}
function newNetGame(peer) {
const me = netProfile(), c = S.netCfg;
const g = newGame('net', c, [{ type: 'human', pid: me.id, name: me.name, av: me.av }, { type: 'human', name: peer || 'Tegenstander', av: null }]);
return g;
}
function gameCfg(g) { return { dict: g.dict, board: g.boardKind, theme: g.theme, time: { mode: g.time.mode, move: g.time.mode === 'move' ? g.time.limit : 120, total: g.time.mode === 'total' ? g.time.limit : 1500 } }; }

/* ---------------- wie is wie ---------------- */
// Welke plek ik heb in een spel met twee telefoons. Verbonden weet de verbinding het; zonder verbinding
// onthouden we het per spel, want de rol (maker of meedoener) kan intussen in een ander spel gewisseld zijn.
function seatOf(g) {
if (net.status === 'connected') return net.me();
const s = store.get('wb-net-seat', null);
return s && g && s.gid === g.gid ? s.seat : net.me();
}
function rememberSeat() { if (G && G.mode === 'net' && net.status === 'connected') store.set('wb-net-seat', { gid: G.gid, seat: net.me() }); }
const me = () => (G && G.mode === 'net' ? seatOf(G) : -1);
function isMine(p) {
if (!G) return false;
if (G.mode === 'net') return p === me();
return G.players[p].type === 'human';
}
const humansHere = () => G.players.filter(p => p.type === 'human').length;
const needsCover = () => G && G.mode === 'local' && !G.over && humansHere() > 1 && G.players[G.turn].type === 'human';
function rackOwner() {
if (!G) return -1;
if (G.mode === 'net') return me();
if (G.over) return -1;
if (G.players[G.turn].type === 'human' && !ui.cover) return G.turn;
if (humansHere() === 1) return G.players.findIndex(p => p.type === 'human');
return -1;
}
function canAct() {
return !!(G && view === 'game' && !G.over && !ui.cover && !ui.thinking && isMine(G.turn) && G.players[G.turn].type === 'human' && dicts[G.dict] && !ui.sheet);
}
// Met je eigen letters schuiven en op het bord uitproberen (punten en of het woord goed is zie je meteen) mag
// ook als een ander aan zet is; leggen, ruilen en passen alleen in je eigen beurt.
function canArrange() {
if (!G || view !== 'game' || G.over || ui.cover || ui.sheet || !dicts[G.dict]) return false;
const ro = rackOwner();
return ro >= 0 && (G.mode === 'net' || G.players[ro].type === 'human');
}
// na een zet van een ander: uitgeprobeerde letters blijven liggen waar het vakje nog vrij is
function keepTestTiles() {
ui.place = ui.place.filter(x => G.board[x.i] === '.' && x.r < ui.rv.length);
if (!ui.place.length) ui.sel = null;
if (ui.cur && G.board[ui.cur.i] !== '.') ui.cur = null;
}
function resetTurnUi() { ui.place = []; ui.sel = null; ui.cur = null; ui.msg = ''; ui.thinking = false; ui.token++; ui.cover = needsCover(); ui.zoom = false; ui.ts = null; }

/* ---------------- rek ---------------- */
function syncRack(p) {
const r = G.players[p].rack, key = G.gid + ':' + p;
const same = ui.rvKey === key && ui.rv.slice().sort().join('') === r.split('').sort().join('');
if (same) return;
const pool = r.split(''), out = [];
if (ui.rvKey === key) for (const ch of ui.rv) { const k = pool.indexOf(ch); if (k >= 0) { out.push(ch); pool.splice(k, 1); } }
ui.rv = out.concat(pool); ui.rvKey = key; ui.place = []; ui.sel = null;
}

/* ---------------- klok ---------------- */
const turnKey = () => G.gid + ':' + G.log.length;
function timerRunning() { return G && !G.over && !ui.cover && view === 'game'; }
function touchTimer() { if (timerRunning() && (!ui.ts || ui.ts.key !== turnKey())) ui.ts = { key: turnKey(), start: Date.now() }; }
function elapsed() { return ui.ts && G && ui.ts.key === turnKey() ? Date.now() - ui.ts.start : 0; }
function clockLeft(p) {
if (!G || G.time.mode === 'none') return null;
const run = p === G.turn && !G.over && G.players[p].type === 'human';
if (G.time.mode === 'total') return G.clock[p] - (run ? elapsed() : 0);
return run ? G.time.limit * 1000 - elapsed() : G.time.limit * 1000;
}
function fmtClock(ms) {
const neg = ms < 0; let s = Math.ceil(Math.abs(ms) / 1000);
if (neg) s = Math.floor(Math.abs(ms) / 1000);
return (neg ? '−' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function chargeClock(p) {
if (G.time.mode === 'total' && isMine(p) && G.players[p].type === 'human') G.clock[p] -= elapsed();
}
function klokkenBij() {
  for (let p = 0; p < G.players.length; p++) {
    const el = document.querySelector(`[data-clock="${p}"]`); if (!el) continue;
    const ms = clockLeft(p); el.textContent = fmtClock(ms); el.classList.toggle('over', ms < 0);
  }
}
/** Tijd per zet op en jij bent aan de beurt: je beurt gaat voorbij. */
const zetTijdOp = () => G.time.mode === 'move' && !ui.cover && isMine(G.turn) && G.players[G.turn].type === 'human' && clockLeft(G.turn) <= 0;
setInterval(() => {
if (!G || view !== 'game' || G.over || G.time.mode === 'none') return;
touchTimer();
klokkenBij();
if (zetTijdOp()) {
  ui.sheet = null; ui.place = []; ui.sel = null;
  applyPass(G.turn, 'timeout'); buzz([60, 40, 60]);
}
}, 250);

/* ---------------- zetten uitvoeren ---------------- */
function commit() {
G.seq++; saveGame(G);
if (G.mode === 'net') net.publish(G);
render(); schedule();
}
function nextTurn() {
G.turn = (G.turn + 1) % G.players.length;
// eigen rek blijft hetzelfde (twee telefoons, of alleen tegen de computer): uitgeprobeerde letters houden
if (G.mode === 'net' || humansHere() === 1) keepTestTiles(); else { ui.place = []; ui.sel = null; }
ui.cover = needsCover();
}
function removeFromRack(rack, letters) {
const r = rack.split('');
for (const ch of letters) { const k = r.indexOf(ch); if (k >= 0) r.splice(k, 1); }
return r.join('');
}
function applyPlay(p, tiles) {
const ev = WB.evaluate(ctx(), G.board, tiles);
if (!ev.ok) return ev;
chargeClock(p);
const B = G.board.split(''); tiles.forEach(([i, ch]) => { B[i] = ch; }); G.board = B.join('');
let rack = removeFromRack(G.players[p].rack, tiles.map(([, ch]) => (ch >= 'A' && ch <= 'Z' ? '?' : ch)));
const bag = G.bag.split(''); const n = Math.min(WB.RACK - rack.length, bag.length);
rack += bag.splice(bag.length - n, n).join('');
G.bag = bag.join(''); G.players[p].rack = rack;
G.players[p].score += ev.score; G.scoreless = 0; G.last = tiles.map(t => t[0]);
G.log.push({ p, type: 'play', words: ev.words.map(w => [w.w, w.score]), score: ev.score, bingo: ev.bingo, n: tiles.length });
ev.bingo ? (sBingo(), buzz([40, 30, 40, 30, 120])) : (sPlay(), buzz(18));
if (!rack.length && !G.bag.length) endGame('out', p); else nextTurn();
commit();
return ev;
}
function applySwap(p, letters) {
if (G.bag.length < WB.RACK || !letters.length) return;
chargeClock(p);
const bag = G.bag.split('');
const drawn = bag.splice(bag.length - letters.length, letters.length);
bag.push(...letters.split('')); WB.shuffle(bag);
G.players[p].rack = removeFromRack(G.players[p].rack, letters.split('')) + drawn.join('');
G.bag = bag.join(''); G.scoreless++; G.last = [];
G.log.push({ p, type: 'swap', n: letters.length });
sTick();
if (G.scoreless >= 2 * G.players.length) endGame('pass'); else nextTurn();
commit();
}
function applyPass(p, kind) {
chargeClock(p);
G.scoreless++; G.last = [];
G.log.push({ p, type: kind || 'pass' });
if (G.scoreless >= 2 * G.players.length) endGame('pass'); else nextTurn();
commit();
}
function rackValue(q) { return [...G.players[q].rack].reduce((a, ch) => a + WB.tileValue(ch, vals()), 0); }
function endGame(reason, by) {
const n = G.players.length, adj = G.players.map(() => ({ rack: 0, time: 0 }));
if (reason === 'out') {
  let sum = 0;
  for (let q = 0; q < n; q++) if (q !== by) { const v = rackValue(q); adj[q].rack -= v; sum += v; }
  adj[by].rack += sum;
} else if (reason !== 'resign') for (let q = 0; q < n; q++) adj[q].rack -= rackValue(q);
if (G.time.mode === 'total') G.players.forEach((pl, q) => { if (G.clock[q] < 0) adj[q].time -= 10 * Math.ceil(-G.clock[q] / 60000); });
G.players.forEach((pl, q) => { pl.score += adj[q].rack + adj[q].time; });
let winners;
if (reason === 'resign') winners = G.players.map((_, q) => q).filter(q => q !== by);
else { const best = Math.max(...G.players.map(p => p.score)); winners = G.players.map((p, q) => (p.score === best ? q : -1)).filter(q => q >= 0); }
G.over = { reason, by: by === undefined ? -1 : by, adj, winners, at: Date.now() };
ui.place = []; ui.sel = null; ui.cover = false; ui.sheet = 'result';
recordStats(G); sEnd(); buzz([60, 40, 60, 40, 160]);
}

/* ---------------- computer ---------------- */
let worker = null, workerOk = true;
function think(msg, cb) {
const id = ++ui.token;
const fallback = () => setTimeout(() => {
  if (!dicts[msg.dict]) return;
  const set = WB.DICTS[msg.dict].set;
  cb(id, WB.choose({ dict: dicts[msg.dict], values: WB.SETS[set].values, prem: msg.prem }, msg.board, msg.rack, msg.level, msg.bag, set));
}, 40);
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
if (!G || view !== 'game' || G.mode !== 'local' || G.over || ui.thinking) return;
const p = G.turn, pl = G.players[p];
if (pl.type !== 'cpu') return;
if (!needDict(G.dict)) return;
ui.thinking = true; render();
const gid = G.gid, n = G.log.length, t0 = Date.now();
think({ dict: G.dict, prem: G.prem, board: G.board, rack: pl.rack, level: pl.level, bag: G.bag.length }, (id, mv) => {
  setTimeout(() => {
    if (!G || G.gid !== gid || G.log.length !== n || view !== 'game') { if (id === ui.token) ui.thinking = false; return; }
    ui.thinking = false;
    if (mv.type === 'play') { const ev = applyPlay(p, mv.tiles); if (!ev.ok) applyPass(p); }
    else if (mv.type === 'swap') applySwap(p, mv.letters);
    else applyPass(p);
  }, Math.max(0, 900 - (Date.now() - t0)));
});
}

/* ---------------- statistieken ---------------- */
function statKey(pl) {
if (pl.type === 'cpu') return 'cpu:' + pl.level;
if (pl.pid && prof(pl.pid)) return pl.pid;
const p = profByName(pl.name);
return p ? p.id : 'n:' + String(pl.name).toLowerCase();
}
function recordStats(g) {
const st = store.get('wb-stats', { players: {}, h2h: {}, done: [] });
if (st.done.includes(g.gid)) return;
st.done.push(g.gid); if (st.done.length > 400) st.done = st.done.slice(-400);
const keys = g.players.map(statKey);
g.players.forEach((pl, q) => spelerStats(st, g, pl, q, keys[q]));
for (let a = 0; a < g.players.length; a++) for (let b = a + 1; b < g.players.length; b++) if (keys[a] !== keys[b]) onderling(st, g, keys, a, b);
store.set('wb-stats', st);
}
/** Cijfers van één speler bijwerken: potjes, winst, punten, hoogste, beste zet en bingo's. */
function spelerStats(st, g, pl, q, k) {
  const r = st.players[k] = Object.assign({ name: pl.name, av: pl.av, games: 0, wins: 0, draws: 0, total: 0, high: 0, best: null, bingos: 0, moves: 0 }, st.players[k] || {});
  r.name = pl.type === 'cpu' ? 'Computer ' + LEVELS[pl.level].toLowerCase() : pl.name; r.av = pl.av || r.av;
  r.games++;
  const win = g.over.winners.includes(q);
  if (win && g.over.winners.length > 1) r.draws++; else if (win) r.wins++;
  r.total += pl.score; r.high = Math.max(r.high, pl.score);
  for (const L of g.log) if (L.p === q && L.type === 'play') zetStats(r, L);
}
function zetStats(r, L) {
  r.moves++; if (L.bingo) r.bingos++;
  if (!r.best || L.score > r.best.s) r.best = { s: L.score, w: L.words.map(w => w[0]).join(', ') };
}
/** Onderlinge stand van twee spelers (wie opgaf verliest). */
function onderling(st, g, keys, a, b) {
  const ka = keys[a], kb = keys[b];
  const key = [ka, kb].sort().join('|');
  const h = st.h2h[key] = st.h2h[key] || { w: {}, d: 0, games: 0 };
  h.games++;
  let wa = g.players[a].score, wb = g.players[b].score;
  if (g.over.reason === 'resign') { wa = a === g.over.by ? -1 : 1; wb = b === g.over.by ? -1 : 1; }
  if (wa === wb) h.d++; else { const w = wa > wb ? ka : kb; h.w[w] = (h.w[w] || 0) + 1; }
}

/* ---------------- tekenen ---------------- */
const IC = {
back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>',
cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
phones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>',
chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>'
};
const avatar = (av, s) => AV.svg(av, s);





/* ---------------- vellen ---------------- */
const head = (title, btn) => `<div class="sheet-head"><h2>${title}</h2><button class="btn quiet" data-a="close">${btn || 'Sluiten'}</button></div>`;

/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !G || G.over) return null;
  const p = G.turn, s = G.players[p], samen = G.mode !== 'net' && humansHere() > 1;
  return { p, ik: G.mode === 'net' ? me() : samen ? null : G.players.findIndex(q => q.type === 'human'), naam: s.name, cpu: s.type === 'cpu',
    mensen: G.mode === 'net' || samen, stil: ui.cover, spel: G.gid };
}
function render() {
window.W2Spel.veilig(meldPotje, 'scores bijwerken');
T.apply(themeForView());
const html = paginaHTML();
const stand = bewaarStand();
window.W2Patch(app, html);
herstelStand(stand);
window.W2Beurt.toon(beurtNu());
}
// het scherm dat nu hoort, met de dekking en het blad erover
const scherm = () => (view === 'setup' && ui.setup ? vSetup() : view === 'net' ? vNet() : view === 'stats' ? vStats() : view === 'game' && G ? vGame() : vHome());
function paginaHTML() {
let html = scherm();
if (view === 'game' && G && ui.cover && !ui.sheet) html += coverHTML();
return html + bladHTML();
}
function bladHTML() {
  if (!ui.sheet) return '';
  const inner = { settings: sheetSettings, menu: sheetMenu, log: sheetLog, blank: sheetBlank, swap: sheetSwap, confirm: sheetConfirm,
    themes: sheetThemes, who: sheetWho, avatar: sheetAvatar, result: sheetResult }[ui.sheet];
  const needsG = ['menu', 'log', 'blank', 'swap', 'result'].includes(ui.sheet);
  return inner && (!needsG || G) ? `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>` : '';
}
// scrollstand bewaren (ingezoomd bord, lange lijsten)
function bewaarStand() {
const bb = document.getElementById('boardbox'), sx = bb ? bb.scrollLeft : 0, sy = bb ? bb.scrollTop : 0;
const sh = document.querySelector('.sheet'), shy = sh ? sh.scrollTop : 0, sheetWas = ui.lastSheet;
const focusId = document.activeElement && document.activeElement.id, caret = focusId ? document.activeElement.selectionStart : null;
return { sx, sy, shy, sheetWas, focusId, caret };
}
// en na het tekenen terugzetten, met de avatarmaker en de cursor in het invulveld
function herstelStand({ sx, sy, shy, sheetWas, focusId, caret }) {
bordTerug(sx, sy);
const sh2 = document.querySelector('.sheet'); if (sh2) sh2.scrollTop = sheetWas === ui.sheet ? shy : 0;
ui.lastSheet = ui.sheet;
const mk = document.getElementById('avmaker');
if (mk && ui.edit) AV.editor(mk, ui.edit.av, { groot: 88, onChange: v => { if (ui.edit) ui.edit.av = v; } });
if (focusId) focusTerug(focusId, caret);
}
/** Vakjesmaat (ingezoomd of niet) en waar het bord gescrold stond. */
function bordTerug(sx, sy) {
  const bb2 = document.getElementById('boardbox');
  if (!bb2) return;
  const w = bb2.clientWidth - 6; bb2.style.setProperty('--cs', ((ui.zoom ? w * 1.7 : w) / 15) + 'px'); bb2.scrollLeft = sx; bb2.scrollTop = sy;
}
function focusTerug(focusId, caret) {
  const el = document.getElementById(focusId);
  if (!el || el.tagName !== 'INPUT') return;
  el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) { /* oude WebView: niet erg */ }
}
window.addEventListener('resize', () => { const bb = document.getElementById('boardbox'); if (bb) { const w = bb.clientWidth - 6; bb.style.setProperty('--cs', ((ui.zoom ? w * 1.7 : w) / 15) + 'px'); } });

/* ---------------- leggen ---------------- */
function placeTile(r, i, ch) {
if (!canArrange() || G.board[i] !== '.' || ui.place.some(x => x.i === i)) return;
if (r === null || r === undefined || r >= ui.rv.length || ui.place.some(x => x.r === r)) return;
ch = ch || ui.rv[r];
if (ch === '?') { ui.blank = { r, i }; ui.sheet = 'blank'; render(); return; }
ui.place.push({ i, r, ch }); ui.sel = null; ui.msg = '';
if (ui.cur && ui.cur.i === i) { ui.richting = ui.cur.d; ui.cur = volgendVak(i, ui.cur.d); } else ui.cur = null;
sTick(); buzz(8); render();
}
function moveTile(from, to) {
const t = ui.place.find(x => x.i === from); if (!t) return;
if (G.board[to] !== '.' || ui.place.some(x => x.i === to)) { render(); return; }
t.i = to; sTick(); render();
}
function returnTile(i) { ui.place = ui.place.filter(x => x.i !== i); if (ui.cur) ui.cur = { i, d: ui.cur.d }; render(); }

/* ---------------- letters achter elkaar leggen vanaf een vakje ---------------- */
const vrij = i => G.board[i] === '.' && !ui.place.some(x => x.i === i);
/** Het volgende lege vakje in richting d (1 = naar rechts, WB.N = naar beneden), of null aan de rand van het bord. */
function volgendVak(i, d) {
  for (;;) {
    if (d === 1 ? i % WB.N === WB.N - 1 : i + WB.N >= WB.SIZE) return null;
    i += d;
    if (vrij(i)) return { i, d };
  }
}
/** Welke kant op ligt voor de hand? Langs een letter die er al ligt, anders zoals de vorige keer. */
function richtingBij(i) {
  const ligt = (j, zelfdeRij) => j >= 0 && j < WB.SIZE && (!zelfdeRij || Math.floor(j / WB.N) === Math.floor(i / WB.N)) && !vrij(j);
  const naast = ligt(i - 1, true) || ligt(i + 1, true), boven = ligt(i - WB.N) || ligt(i + WB.N);
  return naast === boven ? ui.richting : naast ? 1 : WB.N;
}
/** Tik op een leeg vakje: daar begint je woord. Nog een tik draait de richting, de derde tik zet het uit. */
function zetPijl(i) {
  if (!ui.cur || ui.cur.i !== i) ui.cur = { i, d: richtingBij(i), eerst: richtingBij(i) };
  else if (ui.cur.eerst === undefined || ui.cur.d === ui.cur.eerst) ui.cur = { i, d: ui.cur.d === 1 ? WB.N : 1, eerst: ui.cur.d };
  else ui.cur = null;
  ui.msg = ''; buzz(8); render();
}
/** Een letter in je rek op een andere plek zetten (de gelegde letters onthouden hun plek in het rek). */
function schuifRek(van, naar) {
  const volg = ui.rv.map((_, r) => r); volg.splice(naar, 0, volg.splice(van, 1)[0]);
  ui.rv = volg.map(r => ui.rv[r]);
  ui.place.forEach(x => { x.r = volg.indexOf(x.r); });
  ui.sel = null; sTick(); render();
}
function doPlay() {
if (!canAct() || !ui.place.length) return;
const tiles = ui.place.map(x => [x.i, x.ch]);
const ev = WB.evaluate(ctx(), G.board, tiles);
if (!ev.ok) { ui.msg = esc(ev.err); ui.msgBad = true; sErr(); buzz([30, 40, 30]); render(); return; }
// de letters uit de rekweergave halen, zodat de volgorde van de rest blijft
const usedR = new Set(ui.place.map(x => x.r));
ui.rv = ui.rv.filter((_, r) => !usedR.has(r));
ui.place = []; ui.sel = null; ui.cur = null; ui.msg = '';
applyPlay(G.turn, tiles);
}

/* ---------------- slepen ---------------- */
let drag = null, klikOver = false;      // klikOver: deze vinger deed al iets met een letter, de klik erna telt niet nog eens
function dropTarget(x, y) { const el = document.elementFromPoint(x, y); return el ? (el.closest('.cell') || el.closest('.rack')) : null; }
function clearHover() {
document.querySelectorAll('.cell.hover').forEach(c => c.classList.remove('hover'));
document.querySelectorAll('.rtile.tussen').forEach(c => c.classList.remove('tussen', 'na'));
}
/** Vinger boven het rek? Dan de plek waar een letter tussen komt (en de tegel die daar ligt), anders null. */
function rekPlek(x, y) {
  const rek = document.querySelector('.rack'); if (!rek) return null;
  const k = rek.getBoundingClientRect();
  if (y < k.top - 6 || y > k.bottom + 24 || x < k.left || x > k.right) return null;
  const n = Math.max(0, Math.min(ui.rv.length - 1, Math.floor((x - k.left) / (k.width / WB.RACK))));
  return { n, el: rek.querySelector(`[data-r="${n}"]`) };
}
/** Losgelaten op een bezet vakje: het dichtstbijzijnde vrije vakje ernaast, als dat bijna onder de vinger ligt. */
function vrijBij(cel, x, y) {
  const i = +cel.dataset.i;
  if (vrij(i)) return i;
  const b = cel.getBoundingClientRect(); let best = null, bd = b.width * 1.05;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const kol = i % WB.N + dx, rij = Math.floor(i / WB.N) + dy, j = rij * WB.N + kol;
    if (kol < 0 || rij < 0 || kol >= WB.N || rij >= WB.N || !vrij(j)) continue;
    const d = Math.hypot(b.left + b.width * (dx + 0.5) - x, b.top + b.height * (dy + 0.5) - y);
    if (d < bd) { bd = d; best = j; }
  }
  return best;
}
app.addEventListener('pointerdown', e => {
klikOver = false;
const rt = e.target.closest('.rtile'), pt = e.target.closest('.tile.new');
if ((!rt && !pt) || !canArrange()) return;
const r = rt ? +rt.dataset.r : null, pi = pt ? +pt.dataset.pi : null;
const ch = rt ? ui.rv[r] : ui.place.find(q => q.i === pi).ch;
drag = { r, pi, ch, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, src: rt || pt };
});
window.addEventListener('pointermove', e => {
if (!drag || e.pointerId !== drag.id) return;
if (!drag.moved) {
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
  drag.moved = true; ghost.hidden = false;
  ghost.textContent = drag.ch === '?' ? '' : drag.ch.toUpperCase();
  if (drag.src) drag.src.classList.add('drag');
}
ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 70}px)`;
clearHover();
const rp = drag.r !== null ? rekPlek(e.clientX, e.clientY) : null;
if (rp) { if (rp.el && rp.n !== drag.r) { rp.el.classList.add('tussen'); if (rp.n > drag.r) rp.el.classList.add('na'); } return; }
const t = dropTarget(e.clientX, e.clientY - 42);
if (t && t.classList.contains('cell')) {
  const i = vrijBij(t, e.clientX, e.clientY - 42), c = i === null ? null : document.querySelector(`.cell[data-i="${i}"]`);
  if (c) c.classList.add('hover');
}
});
function endDrag(e, cancel) {
if (!drag || e.pointerId !== drag.id) return;
const d = drag; drag = null; ghost.hidden = true; clearHover(); klikOver = true;
if (cancel) { render(); return; }
if (!d.moved) { tegelTik(d); return; }
const rp = d.r !== null ? rekPlek(e.clientX, e.clientY) : null;
if (rp) { if (rp.n !== d.r && d.r < ui.rv.length) schuifRek(d.r, rp.n); else render(); return; }
laatVallen(d, dropTarget(e.clientX, e.clientY - 42), e.clientX, e.clientY - 42);
}
/** Niet gesleept maar getikt: een tegel uit je rek kiezen, of een gelegde tegel terugnemen. */
function tegelTik(d) {
  if (d.r !== null && ui.cur && vrij(ui.cur.i)) placeTile(d.r, ui.cur.i);
  else if (d.r !== null) { ui.sel = ui.sel === d.r ? null : d.r; render(); }
  else if (d.pi !== null) returnTile(d.pi);
}
/** Losgelaten boven het bord (leggen of verplaatsen), boven het rek (terug) of ergens anders. */
function laatVallen(d, t, x, y) {
  if (t && t.dataset.i !== undefined) { const i = +t.dataset.i === d.pi ? d.pi : vrijBij(t, x, y); if (i === null || i === d.pi) render(); else if (d.r !== null) placeTile(d.r, i); else moveTile(d.pi, i); }
  else if (t && t.classList.contains('rack') && d.pi !== null) returnTile(d.pi);
  else render();
}
window.addEventListener('pointerup', e => endDrag(e, false));
window.addEventListener('pointercancel', e => endDrag(e, true));

/* ---------------- klikken ---------------- */
function startSetup(kind) {
ui.kind = kind;
const cfg = S.cfg ? JSON.parse(JSON.stringify(S.cfg)) : baseCfg();
let seats = kind === 'cpu' ? S.seatsCpu : S.seatsLocal;
if (!seats || !seats.length) {
  const a = profiles[0].id;
  seats = kind === 'cpu' ? [{ type: 'human', pid: a }, { type: 'cpu', level: 'normal' }] : [{ type: 'human', pid: a }, { type: 'human', pid: freeProfile([a]).id }];
}
seats = seats.map(s => (s.type === 'human' && !prof(s.pid) ? { type: 'human', pid: freeProfile(seats.map(x => x.pid)).id } : s));
ui.setup = { cfg, seats: JSON.parse(JSON.stringify(seats)) };
view = 'setup'; ui.sheet = null;
}
function setSeats(n) {
const s = ui.setup.seats;
while (s.length > n) s.pop();
while (s.length < n) {
  if (ui.kind === 'cpu') s.push({ type: 'cpu', level: (s.find(x => x.type === 'cpu') || { level: 'normal' }).level });
  else s.push({ type: 'human', pid: freeProfile(s.filter(x => x.type === 'human').map(x => x.pid)).id });
}
}
function startGame() {
const s = ui.setup;
if (!s.seats.some(x => x.type === 'human')) { s.seats[0] = { type: 'human', pid: profiles[0].id }; }
S.cfg = JSON.parse(JSON.stringify(s.cfg)); S.theme = s.cfg.theme;
if (ui.kind === 'cpu') S.seatsCpu = s.seats; else S.seatsLocal = s.seats;
saveS();
G = newGame('local', s.cfg, seatPlayers(s.seats));
view = 'game'; resetTurnUi(); ui.sheet = null;
needDict(G.dict);
commit();
}
function rematch() {
const cfg = gameCfg(G);
const players = G.players.map(p => ({ type: p.type, level: p.level, name: p.name, av: p.av, pid: p.pid }));
if (G.mode === 'net') { const keep = G.players; G = newGame('net', cfg, players); G.players.forEach((p, q) => { p.name = keep[q].name; p.av = keep[q].av; }); }
else G = newGame('local', cfg, players);
ui.sheet = null; resetTurnUi(); commit();
}
function cfgSet(c, k, v) {
if (k === 'dict' || k === 'board') c[k] = v;
else if (k === 'tmode') c.time.mode = v;
else if (k === 'tmove') c.time.move = +v;
else if (k === 'ttotal') c.time.total = +v;
if (view === 'net') saveS();
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { W2.terug('../index.html'); return []; },
  home() { view = 'home'; ui.sheet = null; ui.token++; ui.thinking = false; ui.place = []; net.stopSearching(); },
  setup({ k }) { startSetup(k); },
  netview() {
    view = 'net';
    net.error = '';
    if (net.status === 'lost') net.status = 'idle';
    setSharedName(netProfile().name);
    if (net.status === 'connected') { const s = loadGame('net'); if (inProgress(s)) { G = s; view = 'game'; resetTurnUi(); } }
  },
  stats() { view = 'stats'; },
  resume({ el }) { G = loadGame(el.dataset.m); if (!G) return; view = 'game'; resetTurnUi(); if (G.over) ui.sheet = 'result'; render(); schedule(); return []; },
  abandon() {
    ui.confirm = { title: 'Lopend spel stoppen?', text: 'Het spel telt dan niet mee in de statistieken.', yes: 'doabandon', ok: 'Stoppen' };
    ui.sheet = 'confirm';
  },
  doabandon() { try { localStorage.removeItem(GKEY('local')); } catch (err) { window.W2 && W2.stil && W2.stil(err, 'opslaan'); } ui.sheet = null; },
  settings() { ui.sheet = 'settings'; },
  menu() { ui.sheet = 'menu'; },
  close() { ui.sheet = null; ui.blank = null; ui.edit = null; },
  tog({ k }) { S[k] = !S[k]; saveS(); if (k === 'sound' && S.sound) sPlay(); if (k === 'vibrate') buzz(30); },
  seats({ v }) { setSeats(+v); },
  seattype({ k, v }) {
    const st = ui.setup.seats[+k];
    if (v === st.type) return;
    if (v === 'cpu') ui.setup.seats[+k] = { type: 'cpu', level: 'normal' };
    else ui.setup.seats[+k] = { type: 'human', pid: freeProfile(ui.setup.seats.filter(x => x.type === 'human').map(x => x.pid)).id };
  },
  seatlevel({ k, v }) { ui.setup.seats[+k].level = v; },
  cfg({ k, v }) { cfgSet(view === 'net' ? S.netCfg : ui.setup.cfg, k, v); },
  themes({ el }) { ui.themeFor = el.dataset.for || (view === 'net' ? 'net' : view === 'game' ? 'game' : 'setup'); ui.sheet = 'themes'; },
  settheme({ v }) {
    if (ui.themeFor === 'game') { G.theme = v; if (G.mode === 'net') commit(); else saveGame(G); }
    else if (ui.themeFor === 'net') { S.netCfg.theme = v; saveS(); }
    else if (ui.themeFor === 'home') { S.theme = v; saveS(); }
    else ui.setup.cfg.theme = v;
  },
  who({ k }) { ui.who = { k: k === 'net' ? 'net' : +k }; ui.sheet = 'who'; },
  pickwho({ v }) {
    if (ui.who.k === 'net') { S.netPid = v; saveS(); setSharedName(prof(v).name); }
    else ui.setup.seats[ui.who.k].pid = v;
    ui.sheet = null;
  },
  editwho({ v }) { const p = prof(v); ui.edit = { id: p.id, name: p.name, av: AV.fix(p.av), back: 'who' }; ui.sheet = 'avatar'; },
  newwho() { ui.edit = { id: null, name: '', av: AV.random(), back: 'who' }; ui.sheet = 'avatar'; },
  savewho() {
    const nm = (ui.edit.name || '').trim().slice(0, 18) || 'Speler ' + (profiles.length + 1);
    let p;
    if (ui.edit.id) { p = prof(ui.edit.id); p.name = nm; p.av = ui.edit.av; }
    else { p = { id: uid(), name: nm, av: ui.edit.av }; profiles.push(p); }
    saveProfiles();
    nieuwProfielKiezen(p);
    ui.edit = null;
    ui.sheet = 'who';
  },
  delwho() {
    const id = ui.edit.id;
    profiles = profiles.filter(p => p.id !== id);
    saveProfiles();
    if (ui.setup) ui.setup.seats.forEach(s => { if (s.type === 'human' && s.pid === id) s.pid = freeProfile(ui.setup.seats.filter(x => x.type === 'human').map(x => x.pid)).id; });
    if (S.netPid === id) { S.netPid = profiles[0].id; saveS(); }
    ui.edit = null;
    ui.sheet = 'who';
  },
  start() { startGame(); return []; },
  reveal() { ui.cover = false; ui.ts = null; touchTimer(); buzz(15); },
  zoom() { ui.zoom = !ui.zoom; },
  shuffle() { ui.place = []; ui.sel = null; WB.shuffle(ui.rv); sTick(); },
  sort() { ui.place = []; ui.sel = null; ui.rv.sort((x, y) => (x === '?') - (y === '?') || x.localeCompare(y)); sTick(); },
  recall() { ui.place = []; ui.sel = null; ui.cur = null; },
  play() { doPlay(); return []; },
  blank({ v }) { const b = ui.blank; ui.sheet = null; ui.blank = null; if (b) { placeTile(b.r, b.i, v.toUpperCase()); return []; } },
  swap() { if (!canAct()) return; ui.place = []; ui.cur = null; ui.swapSel = new Set(); ui.sheet = 'swap'; },
  swapsel({ v }) { const r = +v; ui.swapSel.has(r) ? ui.swapSel.delete(r) : ui.swapSel.add(r); },
  swapall() { ui.swapSel = new Set(ui.rv.map((_, r) => r)); },
  doswap() {
    const letters = [...ui.swapSel].map(r => ui.rv[r]).join('');
    ui.sheet = null;
    ui.rv = ui.rv.filter((_, r) => !ui.swapSel.has(r));
    if (isMine(G.turn)) applySwap(G.turn, letters);
    return [];
  },
  pass() {
    ui.confirm = { title: 'Beurt overslaan?', text: 'Je legt niets en krijgt geen punten.', yes: 'dopass', ok: 'Passen' };
    ui.sheet = 'confirm';
  },
  dopass() { ui.sheet = null; if (canAct() || isMine(G.turn)) { ui.place = []; applyPass(G.turn); } return []; },
  log() { ui.sheet = 'log'; },
  showresult() { ui.sheet = 'result'; },
  again() { rematch(); return []; },
  askstop() {
    ui.confirm = { title: 'Spel beëindigen?', text: 'Iedereen krijgt de waarde van de eigen letters in het rek van de score af. De uitslag telt mee.', yes: 'dostop', ok: 'Beëindigen' };
    ui.sheet = 'confirm';
  },
  dostop() { ui.sheet = null; ui.token++; ui.thinking = false; endGame('stop', -1); commit(); return []; },
  askresign() { ui.confirm = { title: 'Opgeven?', text: 'De ander wint dit spel.', yes: 'doresign', ok: 'Opgeven' }; ui.sheet = 'confirm'; },
  doresign() { ui.sheet = null; endGame('resign', me()); commit(); return []; },
  askclear() {
    ui.confirm = { title: 'Statistieken wissen?', text: 'Alle uitslagen en records op deze telefoon worden gewist. Spelers en avatars blijven.', yes: 'doclear', ok: 'Wissen' };
    ui.sheet = 'confirm';
  },
  doclear() { try { localStorage.removeItem('wb-stats'); } catch (err) { window.W2 && W2.stil && W2.stil(err, 'opslaan'); } ui.sheet = null; },
  reconnect() { view = 'net'; net.reconnect(); },
  leave() { ui.sheet = null; net.stop(); view = 'home'; }
};

/** Net bewaard profiel: als speler bij internet zetten, of op de plek waarvoor het gemaakt werd. */
function nieuwProfielKiezen(p) {
  if (ui.who && ui.who.k === 'net') { if (!ui.edit.id) S.netPid = p.id; if (S.netPid === p.id) setSharedName(p.name); saveS(); }
  else if (ui.who && ui.setup && !ui.edit.id) ui.setup.seats[ui.who.k].pid = p.id;
}
/** Tik op een vakje van het bord: de gekozen tegel daar leggen. */
function vakTik(e, el) {
  if (e.target.closest('.tile.new')) return;
  if (!canArrange()) return;
  if (ui.sel !== null) placeTile(ui.sel, +el.dataset.i);
  else if (vrij(+el.dataset.i)) zetPijl(+el.dataset.i);
}
/** Tik naast het blad: dicht (behalve bij de avatarmaker en de blanco tegel). */
function scrimTik(e) {
  if (e.target.closest('[data-stop]') || ui.sheet === 'avatar' || ui.sheet === 'blank') return;
  ui.sheet = null; render();
}
app.addEventListener('click', e => {
if (klikOver) { klikOver = false; return; }      // anders tik je met dezelfde vinger meteen op het blad dat net openging
const el = e.target.closest('[data-a],[data-i]');
if (!el) return;
if (el.dataset.i !== undefined && !el.dataset.a) { vakTik(e, el); return; }
if (net.handleClick(el)) return;
const a = el.dataset.a, v = el.dataset.v, k = el.dataset.k;
if (a === 'scrim') { scrimTik(e); return; }
const knopUit = window.W2Spel.knop(KNOP, a, { el, k, v });
if (knopUit) return knopUit[0];
render();
});
app.addEventListener('input', e => {
if (net.handleInput(e)) return;
if (e.target.dataset.in === 'name' && ui.edit) ui.edit.name = e.target.value;
});

window.__w2back = function () {
if (ui.sheet) { ui.sheet = null; ui.blank = null; ui.edit = null; render(); return true; }
if (view !== 'home') { view = 'home'; ui.token++; ui.thinking = false; ui.place = []; net.stopSearching(); render(); return true; }
return false;
};

// al verbonden vanuit een ander spel en er loopt een spel? Dan meteen naar het bord
if (net.status === 'connected') { const s = loadGame('net'); if (inProgress(s)) { G = s; view = 'game'; resetTurnUi(); } }
render();
