// tegelrummy: hulpfuncties voor tekenen en rekenen (uit pagina.js). Deze functies gebruiken niets van de pagina zelf, dus ze staan los
// en zijn apart te testen. pagina.js haalt ze op via window.W2TegelrummyHulp.
(function (root) {
const esc = window.W2Spel.escLetterlijk;
const uid = () => Date.now().toString(36) + TR.rnd(1e9).toString(36);
const clone = x => JSON.parse(JSON.stringify(x));
const myName = () => { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
const setName = n => { try { localStorage.setItem('w2-name', n); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const GKEY = m => 'tr-game-' + m;
const inProgress = g => !!(g && !(g.over && g.match.done));
/* ================================================================ spel maken */
function deal(g) {
  const pool = TR.newPool();
  g.players.forEach(p => { p.rack = pool.splice(0, TR.RACK); p.melded = false; });
  g.pool = pool; g.table = []; g.log = []; g.moves = 0; g.last = []; g.idle = 0; g.over = null;
  g.start = TR.drawForStart(g.players.length);
  g.turn = g.start.first; g.turnAt = Date.now();
}
function newGame(mode, players, cfg) {
  const g = { v: 1, gid: uid(), mode, seq: 0, cfg: { time: cfg.time, games: cfg.games },
    players: players.map(p => ({ name: p.name, type: p.type, level: p.level || null, tok: p.tok || null, ep: p.ep || null, away: false, rack: [], melded: false })) };
  const of = cfg.games === 'round' ? players.length : 1;
  g.match = { game: 1, of, totals: players.map(() => 0), wins: players.map(() => 0), done: false };
  deal(g);
  return g;
}
/* ---------------- volgorde van je rek ---------------- */
function sortIds(ids, how) { return ids.slice().sort(how === 'num' ? TR.byNumCol : TR.byColNum); }
const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const T = (c, n, k) => c * 26 + (k || 0) * 13 + n - 1;
function seg(act, cur, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="${act}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`; }
function nameField() {
  return `<div class="field"><label class="label" for="nm">Jouw naam</label><input class="input" id="nm" data-in="name" value="${esc(myName())}" maxlength="16" placeholder="bijv. Wouter" autocomplete="off"></div>`;
}
// stenen zo groot als het scherm toelaat: een reeks van 13 past op één regel
function sizeTiles() {
  const g = document.getElementById('game'); if (!g) return;
  const w = g.clientWidth - 20;
  const tw = Math.max(20, Math.min(34, Math.floor((w - 16 - 40) / 13.4)));
  const rw = Math.max(32, Math.min(50, Math.floor((w - 16) / 8.6)));
  g.style.setProperty('--tw', tw + 'px'); g.style.setProperty('--rw', rw + 'px');
}
  root.W2TegelrummyHulp = { esc, uid, clone, myName, setName, GKEY, inProgress, deal, newGame, sortIds, fmt, T, seg, nameField, sizeTiles };
  if (typeof module === 'object' && module.exports) module.exports = root.W2TegelrummyHulp;
})(typeof window !== 'undefined' ? window : globalThis);
