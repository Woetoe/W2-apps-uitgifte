// schaken: het script van de pagina (stond eerder in index.html).
(function () {
const C = window.CHESS;
const app = document.getElementById('app');

/* ---------------- instellingen ---------------- */
const SKEY = 'chess-settings';
const S = window.W2Spel.lees(SKEY, { level: 'normal', color: 'w', hints: true, flip: false, sound: true, vibrate: true });
const saveS = () => window.W2Spel.bewaar(SKEY, S);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };

/* ---------------- opslag ---------------- */
const { GKEY, load, save, inProgress } = window.W2Spel.partijen('chess-game-');

/* ---------------- toestand ---------------- */
let G = null, view = 'home';
const ui = { sel: null, sheet: null, promo: null, thinking: false, token: 0 };
const net = window.W2NetGame('chess', {
  storageKey: GKEY('net'),
  inProgress,
  startHost(saved, peer, mine) {
    if (inProgress(saved) && saved.names[1] === peer) G = saved;
    else G = newMatch('net', [mine, peer]);
    G.seq++; view = 'game'; ui.sel = null; render();
    return G;
  },
  onState(s) {
    const before = G && G.mode === 'net' ? G.moves.length : -1;
    G = s; if (view === 'lobby' || view === 'home') view = 'game';
    ui.sel = null;
    if (G.result) ui.sheet = 'result'; else if (ui.sheet === 'result') ui.sheet = null;
    zetGeluid(before);
    render();
  },
  onChange() { render(); }
});
/** Na een zet van de ander (via het net): geluid, en trillen als jij nu moet. */
function zetGeluid(before) {
  if (before < 0 || G.moves.length <= before) return;
  const m = G.moves[G.moves.length - 1];
  m && m.s.includes('x') ? sCap() : sMove();
  if (isMine(turnPlayer())) buzz(25);
}

/* ---------------- geluid ---------------- */
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.12 });
const sMove = () => { tone(220, 0.07, 'triangle', 0.22); tone(110, 0.08, 'sine', 0.16, 0.01); };
const sCap = () => { tone(160, 0.12, 'triangle', 0.25); tone(320, 0.08, 'square', 0.05, 0.02); };
const sCheck = () => tone(880, 0.15, 'sine', 0.1);
const sEnd = () => { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12, 0.13); tone(784, 0.35, 'triangle', 0.14, 0.26); };
const buzz = window.W2Spel.tril(() => S.vibrate);

/* ---------------- spel ---------------- */
const uid = window.W2Spel.uid;
function newMatch(mode, names) {
  const g = { v: 1, gid: uid(), mode, names, score: [0, 0], gameNo: 0, seq: 0, level: S.level };
  let white = 0;
  if (mode === 'cpu' || mode === 'net') white = S.color === 'b' ? 1 : S.color === 'r' ? Math.round(Math.random()) : 0;
  startGame(g, white);
  return g;
}
function startGame(g, white) {
  g.white = white; g.pos = C.newGame(); g.moves = []; g.keys = [C.hash(C.posKey(g.pos))];
  g.result = null; g.drawOffer = null; g.gameNo++;
}
const colorOfPlayer = pl => (G.white === pl ? 'w' : 'b');
const playerOfColor = c => (c === 'w' ? G.white : 1 - G.white);
const turnPlayer = () => playerOfColor(G.pos.turn);
const me = () => (G && G.mode === 'net' ? net.me() : 0);
const isCpu = pl => G.mode === 'cpu' && pl === 1;
function isMine(pl) {
  if (G.mode === 'local') return true;
  if (G.mode === 'cpu') return pl === 0;
  return pl === me() && net.status === 'connected';
}
function viewColor() {
  // welke kleur staat onderaan
  if (G.mode === 'local') return S.flip ? G.pos.turn : 'w';
  return colorOfPlayer(me());
}

function commit() {
  G.seq++; save(G);
  if (G.mode === 'net') net.publish(G);
  render(); schedule();
}
function play(m) {
  const sanStr = C.san(G.pos, m);
  G.pos = C.make(G.pos, m);
  G.moves.push({ f: m.from, t: m.to, p: m.promo || null, s: sanStr });
  G.keys.push(C.hash(C.posKey(G.pos)));
  G.drawOffer = null; ui.sel = null;
  m.cap ? sCap() : sMove(); buzz(12);
  const st = C.status(G.pos, G.keys);
  if (st) finish(st);
  else if (C.inCheck(G.pos)) { sCheck(); buzz([20, 40, 20]); }
  commit();
}
function finish(st) {
  const winner = st.winner ? playerOfColor(st.winner) : null;
  G.result = Object.assign({}, st, { winner });
  if (winner === null) { G.score[0] += 0.5; G.score[1] += 0.5; } else G.score[winner] += 1;
  ui.sheet = 'result'; sEnd(); buzz([60, 40, 60, 40, 160]);
}
function rebuild(moves) {
  // stand opnieuw opbouwen uit de zettenlijst (voor terugnemen)
  let p = C.newGame(); const keys = [C.hash(C.posKey(p))];
  for (const mv of moves) {
    const m = C.legal(p).find(x => x.from === mv.f && x.to === mv.t && (x.promo || null) === (mv.p || null));
    if (!m) break;
    p = C.make(p, m); keys.push(C.hash(C.posKey(p)));
  }
  return { p, keys };
}
function takeBack() {
  if (!G.moves.length || G.result) return;
  // tegen de computer: terug tot jij weer aan zet bent
  let n = 1;
  if (G.mode === 'cpu') n = turnPlayer() === 0 ? 2 : 1;
  const moves = G.moves.slice(0, Math.max(0, G.moves.length - n));
  const r = rebuild(moves);
  G.moves = moves; G.pos = r.p; G.keys = r.keys; ui.sel = null; ui.token++; ui.thinking = false;
  commit();
}
function resign(pl) {
  G.result = { type: 'opgegeven', winner: 1 - pl, loser: pl };
  G.score[1 - pl] += 1; ui.sheet = 'result'; sEnd(); commit();
}
function agreeDraw() {
  G.result = { type: 'remise', winner: null }; G.score[0] += 0.5; G.score[1] += 0.5; ui.sheet = 'result'; sEnd(); commit();
}
function nextGame() {
  ui.sheet = null;
  // volgende partij: kleuren wisselen (behalve tegen de computer, daar telt je instelling)
  const white = G.mode === 'cpu' ? (S.color === 'b' ? 1 : S.color === 'r' ? Math.round(Math.random()) : 0) : 1 - G.white;
  startGame(G, white); commit();
}

/* ---------------- computer ---------------- */
let worker = null, workerOk = true;
function think(pos, level, cb) {
  if (workerOk) {
    try {
      worker = worker || new Worker('ai-worker.js');
      const id = ++ui.token;
      worker.onmessage = e => { if (e.data.id === id) cb(e.data.mv); };
      worker.onerror = () => { workerOk = false; setTimeout(() => cb(C.chooseMove(pos, level)), 30); };
      worker.postMessage({ pos, level, id });
      return;
    } catch (e) { workerOk = false; }
  }
  const id = ++ui.token;
  setTimeout(() => { if (id === ui.token) cb(C.chooseMove(pos, level)); }, 60);
}
function schedule() {
  if (!G || view !== 'game' || G.mode !== 'cpu' || G.result) return;
  if (!isCpu(turnPlayer()) || ui.thinking) return;
  ui.thinking = true; render();
  const gid = G.gid, n = G.moves.length, started = Date.now();
  think(G.pos, G.level || S.level, mv => {
    if (!G || G.gid !== gid || G.moves.length !== n) { ui.thinking = false; return; }
    const wait = Math.max(0, 450 - (Date.now() - started)); // korte pauze zodat je de zet ziet aankomen
    setTimeout(() => {
      if (!G || G.gid !== gid || G.moves.length !== n) { ui.thinking = false; return; }
      ui.thinking = false;
      if (mv) play(Object.assign({}, mv)); else render();
    }, wait);
  });
}

/* ---------------- tekenen ---------------- */
const SQ = 100;
function pieceUse(p, x, y, size) {
  const white = p === p.toUpperCase();
  const fill = white ? 'var(--pw)' : 'var(--pb)', line = white ? 'var(--pw-line)' : 'var(--pb-line)';
  const dt = white ? 'var(--pw-line)' : 'var(--pw)';
  return `<g transform="translate(${x},${y}) scale(${size / 100})" fill="${fill}" stroke="${line}" stroke-width="3.2" stroke-linejoin="round" style="--dt:${dt}">
    <use href="#pc-${p.toUpperCase()}"/></g>`;
}
function pieceSVG(p, px) {
  const white = p === p.toUpperCase();
  return `<svg viewBox="0 0 100 100" width="${px || 18}" height="${px || 18}"><g fill="${white ? 'var(--pw)' : 'var(--pb)'}" stroke="${white ? 'var(--pw-line)' : 'var(--pb-line)'}" stroke-width="4" stroke-linejoin="round" style="--dt:${white ? 'var(--pw-line)' : 'var(--pw)'}"><use href="#pc-${p.toUpperCase()}"/></g></svg>`;
}
function boardSVG() {
  const vc = viewColor();
  const pos = G.pos, b = pos.b;
  const xy = sq => { const r = C.rk(sq), f = C.fl(sq); return vc === 'w' ? [f * SQ, (7 - r) * SQ] : [(7 - f) * SQ, r * SQ]; };
  const moving = !G.result && isMine(turnPlayer()) && !isCpu(turnPlayer()) && !ui.thinking;
  const legal = moving ? C.legal(pos) : [];
  const targets = ui.sel !== null ? legal.filter(m => m.from === ui.sel) : [];
  const last = G.moves[G.moves.length - 1];
  const checkSq = C.inCheck(pos) ? b.indexOf(pos.turn === 'w' ? 'K' : 'k') : -1;
  let s = `<svg id="board" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schaakbord">`;
  for (let sq = 0; sq < 64; sq++) {
    const [x, y] = xy(sq), light = (C.rk(sq) + C.fl(sq)) % 2 === 1;
    s += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="${light ? 'var(--light)' : 'var(--dark)'}"/>`;
    if (last && (sq === last.f || sq === last.t)) s += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="var(--amber)" opacity=".38"/>`;
    if (sq === ui.sel) s += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="var(--amber)" opacity=".6"/>`;
    if (sq === checkSq) s += `<circle cx="${x + 50}" cy="${y + 50}" r="46" fill="#e5484d" opacity=".55"/>`;
  }
  // coördinaten
  for (let i = 0; i < 8; i++) {
    const file = vc === 'w' ? i : 7 - i, rank = vc === 'w' ? 7 - i : i;
    // labels in de tegengestelde kleur van het veld eronder
    const bottomRank = vc === 'w' ? 0 : 7, leftFile = vc === 'w' ? 0 : 7;
    const lightUnderFile = (bottomRank + file) % 2 === 1, lightUnderRank = (rank + leftFile) % 2 === 1;
    s += `<text x="${i * SQ + 93}" y="793" text-anchor="end" font-family="Figtree" font-weight="800" font-size="21" fill="${lightUnderFile ? 'var(--dark)' : 'var(--light)'}">${'abcdefgh'[file]}</text>`;
    s += `<text x="6" y="${i * SQ + 22}" font-family="Figtree" font-weight="800" font-size="21" fill="${lightUnderRank ? 'var(--dark)' : 'var(--light)'}">${rank + 1}</text>`;
  }
  // stukken
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq]; if (p === '.') continue;
    const [x, y] = xy(sq);
    s += pieceUse(p, x + 6, y + 4, 88);
  }
  // doelen
  for (const m of targets) {
    const [x, y] = xy(m.to);
    if (m.cap) s += `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#0f1620" stroke-opacity=".38" stroke-width="8"/>`;
    else s += `<circle cx="${x + 50}" cy="${y + 50}" r="15" fill="#0f1620" opacity=".32"/>`;
  }
  // tikvlakken
  for (let sq = 0; sq < 64; sq++) { const [x, y] = xy(sq); s += `<rect data-sq="${sq}" x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="transparent"/>`; }
  return s + '</svg>';
}
// geslagen stukken + materiaalverschil
function captured(color) {
  // stukken van 'color' die van het bord zijn
  const start = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, now = { P: 0, N: 0, B: 0, R: 0, Q: 0 };
  for (const ch of G.pos.b) { if (ch === '.') continue; const w = ch === ch.toUpperCase(); if ((w ? 'w' : 'b') !== color) continue; const t = ch.toUpperCase(); if (t in now) now[t]++; }
  const out = [];
  for (const t of ['Q', 'R', 'B', 'N', 'P']) for (let i = 0; i < Math.max(0, start[t] - now[t]); i++) out.push(color === 'w' ? t : t.toLowerCase());
  return out;
}
function material(color) {
  const v = { P: 1, N: 3, B: 3, R: 5, Q: 9 }; let n = 0;
  for (const ch of G.pos.b) { if (ch === '.' || ch.toUpperCase() === 'K') continue; if ((ch === ch.toUpperCase() ? 'w' : 'b') === color) n += v[ch.toUpperCase()]; }
  return n;
}
function playerRow(pl) {
  const col = colorOfPlayer(pl), opp = col === 'w' ? 'b' : 'w';
  const caps = captured(opp); // wat deze speler geslagen heeft
  const adv = material(col) - material(opp);
  const turn = !G.result && turnPlayer() === pl;
  return `<div class="player ${turn ? 'turn' : ''}"><span class="sw" style="background:${col === 'w' ? 'var(--pw)' : 'var(--pb)'}"></span>
    <span class="nm">${esc(G.names[pl])}</span>
    <span class="caps">${caps.map(p => pieceSVG(p)).join('')}${adv > 0 ? `<span class="adv">+${adv}</span>` : ''}</span>
    <span class="sc">${fmtScore(G.score[pl])}</span></div>`;
}
const fmtScore = n => (n % 1 ? (Math.floor(n) || '') + '½' : String(n));
const esc = window.W2Spel.escLetterlijk;

function statusLine() {
  if (G.result) return { text: 'Partij afgelopen', btns: `<button class="btn" data-a="showresult">Uitslag bekijken</button>` };
  const tp = turnPlayer(), nm = esc(G.names[tp]);
  let text = '', btns = '', wait = false;
  const chk = C.inCheck(G.pos) ? ' Schaak!' : '';
  if (G.drawOffer !== null && G.drawOffer !== undefined) {
    const offerer = G.drawOffer;
    if (isMine(1 - offerer) && !isCpu(1 - offerer)) {
      text = `${esc(G.names[offerer])} biedt remise aan.`;
      btns = `<button class="btn quiet" data-a="declinedraw">Doorspelen</button><button class="btn" data-a="acceptdraw">Remise</button>`;
      return { text, btns };
    }
    text = 'Remise aangeboden, wachten op antwoord…'; wait = true;
  } else if (isCpu(tp)) { text = 'Computer denkt na…'; wait = true; }
  else if (isMine(tp)) text = (G.mode === 'local' ? `${nm} (${G.pos.turn === 'w' ? 'wit' : 'zwart'}) is aan zet.` : 'Jij bent aan zet.') + chk;
  else { text = `${nm} is aan zet…` + chk; wait = true; }
  if (G.mode === 'cpu') btns = `<button class="btn quiet" data-a="undo" ${G.moves.length ? '' : 'disabled'}>Zet terug</button><button class="btn quiet" data-a="resign">Opgeven</button>`;
  if (G.mode === 'local') btns = `<button class="btn quiet" data-a="undo" ${G.moves.length ? '' : 'disabled'}>Zet terug</button><button class="btn quiet" data-a="localdraw">Remise</button>`;
  if (G.mode === 'net' && net.status === 'connected') btns = `<button class="btn quiet" data-a="offerdraw" ${G.drawOffer !== null && G.drawOffer !== undefined ? 'disabled' : ''}>Remise aanbieden</button><button class="btn quiet" data-a="resign">Opgeven</button>`;
  return { text, btns, wait };
}
function movesHTML() {
  if (!G.moves.length) return '<div class="moves"><span>Nog geen zetten</span></div>';
  let h = '';
  G.moves.forEach((m, i) => {
    if (i % 2 === 0) h += `<span class="n">${i / 2 + 1}.</span>`;
    h += `<span class="${i === G.moves.length - 1 ? 'last' : ''}">${esc(m.s)}</span>`;
  });
  return `<div class="moves" id="moves">${h}</div>`;
}

const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  phones: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
  one: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>'
};

/** Met welke kleur je speelt, zoals ingesteld. */
function kleurTekst() {
  if (S.color === 'w') return 'wit';
  return S.color === 'b' ? 'zwart' : 'een willekeurige kleur';
}
function vHome() {
  const cpu = load('cpu'), loc = load('local'), ng = load('net');
  const resume = (g, m) => inProgress(g) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="${m}">Doorgaan · zet ${Math.ceil((g.moves.length + 1) / 2)}</button><button class="btn quiet" data-a="new" data-m="${m}">Nieuwe partij</button></div>` : '';
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Schaken</h1><p class="muted" style="margin-top:8px">Computer: ${LEVELS[S.level].toLowerCase()} · jij speelt ${kleurTekst()}</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="0" y="0" width="50" height="50" fill="var(--light)"/><rect x="50" y="0" width="50" height="50" fill="var(--dark)"/><rect x="0" y="50" width="50" height="50" fill="var(--dark)"/><rect x="50" y="50" width="50" height="50" fill="var(--light)"/>
        <g transform="translate(4,6) scale(.44)" fill="var(--pb)" stroke="var(--pb-line)" stroke-width="4"><use href="#pc-N"/></g>
        <g transform="translate(52,54) scale(.44)" fill="var(--pw)" stroke="var(--pw-line)" stroke-width="4"><use href="#pc-K"/></g></svg></div>
    <div class="choices">
      <button class="choice" data-a="${inProgress(cpu) ? 'resume' : 'new'}" data-m="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${LEVELS[S.level]} niveau</span></span></button>
      ${resume(cpu, 'cpu')}
      ${window.W2Potje ? window.W2Potje.regel('schaken') : ''}
      <button class="choice" data-a="lobby" ${net.available() ? '' : 'disabled'}><span class="ic">${IC.phones}</span><span><b>Twee telefoons</b><span>${net.available() ? W2.net.how() : 'Werkt alleen in de geïnstalleerde app'}</span></span></button>
      ${inProgress(ng) && net.available() ? `<p class="note">Er loopt nog een partij tegen ${esc(ng.names[net.me() ? 0 : 1])}. Verbind opnieuw om verder te spelen.</p>` : ''}
      <button class="choice" data-a="${inProgress(loc) ? 'resume' : 'new'}" data-m="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>Om de beurt, telefoon tussen jullie in</span></span></button>
      ${resume(loc, 'local')}
    </div>
  </div>`;
}
function vLobby() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Schaken</button></div>
    <h1 style="font-size:36px">Twee telefoons</h1>
    ${net.lobbyHTML(`jij speelt ${S.color === 'w' ? 'wit' : S.color === 'b' ? 'zwart' : 'een willekeurige kleur'}`)}
  </div>`;
}
function vGame() {
  const bottom = G.mode === 'local' ? playerOfColor(viewColor()) : me();
  const top = 1 - bottom;
  const st = statusLine();
  const info = G.mode === 'cpu' ? `Tegen computer · ${LEVELS[G.level || S.level].toLowerCase()}` : G.mode === 'net' ? `Partij ${G.gameNo}` : `Partij ${G.gameNo} · één telefoon`;
  const lost = G.mode === 'net' && net.status !== 'connected'
    ? `<div class="netlost"><span>Verbinding met ${esc(G.names[1 - me()])} is weg. De stand is bewaard.</span><button data-a="reconnect">Opnieuw verbinden</button></div>` : '';
  return `<div class="wrap" style="gap:10px">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><span class="info">${info}</span><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${lost}
    ${playerRow(top)}
    <div class="boardwrap">${boardSVG()}</div>
    ${playerRow(bottom)}
    <div class="status ${st.wait ? 'wait' : ''}">${st.text}</div>
    ${st.btns ? `<div class="btnrow">${st.btns}</div>` : ''}
    ${movesHTML()}
  </div>`;
}

function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${S[key] === v}">${l}</button>`).join('')}</div>`; }
function tog(key, title, desc) { return `<div class="row"><div><b>${title}</b>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2><button class="btn quiet" style="min-height:40px;padding:8px 14px" data-a="close">Klaar</button></div>
    <div class="group"><span class="t">Computer</span>${segBtns('level', [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']])}
      <p class="note">Geldt vanaf een nieuwe partij.</p></div>
    <div class="group"><span class="t">Jouw kleur</span>${segBtns('color', [['w', 'Wit'], ['b', 'Zwart'], ['r', 'Willekeurig']])}
      <p class="note">Tegen de computer en als jij het spel maakt op twee telefoons. Daarna wisselen jullie elke partij.</p></div>
    <div class="group">
      ${tog('flip', 'Bord draaien op één telefoon', 'Na elke zet draait het bord naar wie aan zet is')}
      ${tog('sound', 'Geluid')}
      ${tog('vibrate', 'Trillen')}
    </div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2><button class="btn quiet" style="min-height:40px;padding:8px 14px" data-a="close">Sluiten</button></div>
    <div class="list">
      <button class="btn quiet" data-a="settings">Instellingen</button>
      ${G.mode !== 'net' || net.me() === 0 ? `<button class="btn quiet" data-a="restart">Nieuwe partij</button>` : ''}
      ${G.mode === 'local' ? `<button class="btn quiet" data-a="resign">${esc(G.names[turnPlayer()])} geeft op</button>` : ''}
      ${G.mode === 'net' ? `<button class="btn quiet" data-a="leave">Verbinding verbreken</button>` : ''}
    </div>`;
}
function sheetPromo() {
  const w = G.pos.turn === 'w';
  return `<div class="sheet-head"><h2>Promoveren tot</h2><button class="btn quiet" style="min-height:40px;padding:8px 14px" data-a="close">Annuleren</button></div>
    <div class="promo">${['Q', 'R', 'B', 'N'].map(t => `<button data-a="promo" data-p="${t}" aria-label="${{ Q: 'Dame', R: 'Toren', B: 'Loper', N: 'Paard' }[t]}">${pieceSVG(w ? t : t.toLowerCase(), 64)}</button>`).join('')}</div>`;
}
function sheetResult() {
  const R = G.result; if (!R) return '';
  const why = { mat: 'Schaakmat', pat: 'Pat', vijftig: '50 zetten zonder slag of pionzet', materiaal: 'Te weinig materiaal om mat te zetten', herhaling: 'Drie keer dezelfde stelling', opgegeven: 'Opgegeven', remise: 'Remise afgesproken' }[R.type];
  let title;
  if (R.winner === null || R.winner === undefined) title = 'Remise';
  else if (G.mode === 'local') title = `${esc(G.names[R.winner])} wint`;
  else title = isMine(R.winner) || (G.mode === 'net' && R.winner === me()) ? 'Je wint!' : `${esc(G.names[R.winner])} wint`;
  const canNext = G.mode !== 'net' || net.status === 'connected';
  return `<div class="result"><h2>${title}</h2><p class="muted">${why}</p>
      <div class="scoreline">${esc(G.names[me()])} ${fmtScore(G.score[me()])} – ${fmtScore(G.score[1 - me()])} ${esc(G.names[1 - me()])}</div></div>
    <div class="list"><button class="btn" data-a="next" ${canNext ? '' : 'disabled'}>Nieuwe partij</button><button class="btn quiet" data-a="close">Bord bekijken</button></div>`;
}

function meldPotje() {
  if (!window.W2Potje || !G || G.mode !== 'cpu' || !G.result) return;
  const R = G.result, w = R.winner;
  window.W2Potje.klaar('schaken', w == null ? 'g' : w === 0 ? 'w' : R.type === 'opgegeven' ? 'o' : 'v', { moeilijk: (G.level || S.level) === 'strong', id: G.gid + '-' + G.gameNo });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !G || G.result || (G.mode === 'net' && net.status !== 'connected')) return null;
  const bod = G.drawOffer, p = bod == null ? turnPlayer() : 1 - bod;
  return { p, ik: G.mode === 'local' ? null : me(), naam: G.names[p], cpu: isCpu(p), mensen: G.mode !== 'cpu', spel: G.gid + '-' + G.gameNo,
    doe: bod == null ? '' : 'neem je de remise aan?', wacht: bod == null ? '' : 'denkt na over remise' };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  let html = view === 'lobby' ? vLobby() : view === 'game' && G ? vGame() : vHome();
  if (ui.sheet) {
    const inner = { settings: sheetSettings, menu: sheetMenu, promo: sheetPromo, result: sheetResult }[ui.sheet];
    if (inner && (ui.sheet === 'settings' || G)) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  window.W2Spel.metIdFocus(app, html, 'ng-name');
  const mv = document.getElementById('moves'); if (mv) mv.scrollLeft = mv.scrollWidth;
  window.W2Beurt.toon(beurtNu());
}

/* ---------------- invoer ---------------- */
/** Gekozen stuk naar sq zetten (bij promotie eerst kiezen waarin). true = gedaan. */
function naarVeld(sq, legal) {
  const ms = legal.filter(m => m.from === ui.sel && m.to === sq);
  if (ms.length > 1) { ui.promo = ms; ui.sheet = 'promo'; render(); return true; }
  if (ms.length === 1) { play(ms[0]); return true; }
  return false;
}
/** Een eigen stuk dat ook kan bewegen. */
function eigenStuk(p, sq, legal) {
  return p !== '.' && C.colorOf(p) === G.pos.turn && legal.some(m => m.from === sq);
}
function tapSquare(sq) {
  if (!G || G.result || ui.thinking) return;
  const tp = turnPlayer();
  if (!isMine(tp) || isCpu(tp)) return;
  const legal = C.legal(G.pos);
  if (ui.sel !== null && naarVeld(sq, legal)) return;
  const p = G.pos.b[sq];
  if (eigenStuk(p, sq, legal)) ui.sel = ui.sel === sq ? null : sq;
  else ui.sel = null;
  render();
}
function startMode(mode) {
  const nm = (window.W2NetGame && localStorage.getItem('w2-name')) || '';
  if (mode === 'cpu') G = newMatch('cpu', [nm || 'Jij', 'Computer']);
  else G = newMatch('local', ['Wit', 'Zwart']);
  view = 'game'; ui.sheet = null; ui.sel = null; ui.thinking = false;
  commit();
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign(window.W2Spel.partijKnoppen({
  ui, S, bewaarS: saveS, klik: sMove, buzz, G: () => G, zetG: g => { G = g; }, naar: v => { view = v; }, load, render, schedule,
  startMode, takeBack, resign, agreeDraw, me, turnPlayer, commit, nextGame, newMatch
}), window.W2Spel.netKnoppen({ ui, net, S, bewaarS: saveS, naar: v => { view = v; }, zetG: g => { G = g; }, laad: () => load('net'), inProgress }), {
  exit() { W2.terug('../index.html'); return []; },
  home() { view = 'home'; ui.sheet = null; ui.token++; ui.thinking = false; net.stopSearching(); },
  close() { ui.sheet = null; ui.promo = null; },
  promo({ el }) { const m = ui.promo && ui.promo.find(x => x.promo === el.dataset.p); ui.sheet = null; ui.promo = null; if (m) { play(m); return []; } }
});

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a],[data-sq]');
  if (!el) return;
  if (el.dataset.sq !== undefined) { tapSquare(+el.dataset.sq); return; }
  if (net.handleClick(el)) return;
  const a = el.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; if (ui.sheet !== 'promo') { ui.sheet = null; render(); } return; }
  const knopUit = window.W2Spel.knop(KNOP, a, { el });
  if (knopUit) return knopUit[0];
  render();
});
app.addEventListener('input', e => { if (net.handleInput(e)) return; });

window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; ui.promo = null; render(); return true; }
  if (view !== 'home') { view = 'home'; ui.token++; ui.thinking = false; net.stopSearching(); render(); return true; }
  return false;
};

// al verbonden vanuit een ander spel en er loopt een partij? Dan meteen naar het bord
if (net.status === 'connected') { const s = load('net'); if (inProgress(s)) { G = s; view = 'game'; } }
render();
})();
