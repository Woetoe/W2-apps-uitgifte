// zeeslag: het script van de pagina (stond eerder in index.html).
(function () {
const Z = window.ZEE;
const app = document.getElementById('app');

const SKEY = 'zee-settings';
const S = window.W2Spel.lees(SKEY, { level: 'normal', touch: false, again: false, sound: true, vibrate: true });
const saveS = () => window.W2Spel.bewaar(SKEY, S);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };

const { GKEY, load, save, inProgress } = window.W2Spel.partijen('zee-game-');

let G = null, view = 'home';
const ui = { sheet: null, sel: null, setup: null, thinking: false, token: 0, pass: false, last: null, msg: '' };
/** Eigen vloot terugzetten als een oudere stand van de ander hem kwijt is. */
function houdVloot(mine) { G.fleets[me()] = mine; maybeStart(); G.seq++; save(G); net.publish(G); }
/** Heeft de ander net geschoten? Dan dat schot laten horen. */
function nieuwSchot(prevShots) {
  const sh = G.shots[1 - me()];
  if (prevShots >= 0 && sh.length > prevShots) announce(1 - me(), sh[sh.length - 1]);
}
const net = window.W2NetGame('zeeslag', {
  storageKey: GKEY('net'),
  inProgress,
  startHost(saved, peer, mine) {
    if (inProgress(saved) && saved.names[1] === peer) G = saved;
    else G = newMatch('net', [mine, peer]);
    G.seq++; view = 'game'; ui.setup = null; render();
    return G;
  },
  onState(s) {
    // eigen vloot nooit laten overschrijven door een oudere stand van de ander
    const zelfde = G && G.gid === s.gid;
    const mine = zelfde ? G.fleets[me()] : null;
    const prevShots = zelfde ? G.shots[1 - me()].length : -1;
    G = s;
    if (mine && !G.fleets[me()]) houdVloot(mine);
    if (view === 'lobby' || view === 'home') view = 'game';
    nieuwSchot(prevShots);
    if (G.result) ui.sheet = 'result';
    render();
  },
  onChange() { render(); }
});

const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.12, glij: (f, type) => (type === 'sawtooth' ? Math.max(40, f / 4) : 0) });
const sMiss = () => { tone(520, 0.08, 'sine', 0.08); tone(300, 0.18, 'sine', 0.06, 0.06); };
const sHit = () => { tone(180, 0.35, 'sawtooth', 0.16); tone(90, 0.3, 'triangle', 0.2, 0.02); };
const sSunk = () => { sHit(); tone(392, 0.15, 'triangle', 0.1, 0.35); tone(330, 0.15, 'triangle', 0.1, 0.5); tone(262, 0.3, 'triangle', 0.1, 0.65); };
const sEnd = () => { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12, 0.13); tone(784, 0.35, 'triangle', 0.14, 0.26); };
const buzz = window.W2Spel.tril(() => S.vibrate);

const uid = window.W2Spel.uid;
function newMatch(mode, names) {
  const g = { v: 1, gid: uid(), mode, names, score: [0, 0], gameNo: 0, seq: 0, level: S.level, touch: S.touch, again: S.again };
  startGame(g, 0);
  return g;
}
function startGame(g, first) {
  g.fleets = [null, null]; g.shots = [[], []]; g.turn = first; g.first = first; g.phase = 'setup'; g.result = null; g.gameNo++;
  if (g.mode === 'cpu') g.fleets[1] = Z.randomFleet(Math.random, g.touch);
}
const me = () => (G && G.mode === 'net' ? net.me() : G && G.mode === 'local' ? G.turn : 0);
const isCpu = pl => G.mode === 'cpu' && pl === 1;
const opp = pl => 1 - pl;
function maybeStart() { if (G.phase === 'setup' && G.fleets[0] && G.fleets[1]) { G.phase = 'play'; G.turn = G.first; } }

function commit() {
  G.seq++; save(G);
  if (G.mode === 'net') net.publish(G);
  render(); schedule();
}

// ---------------------------------------------------------------- vloot neerleggen
function setupFor(pl) {
  if (!ui.setup || ui.setup.pl !== pl || ui.setup.gid !== G.gid) ui.setup = { pl, gid: G.gid, ships: Z.randomFleet(Math.random, G.touch) };
  return ui.setup;
}
// Sleep een schip om het te verplaatsen, tik erop om het te draaien. Past het niet precies, dan schuift het naar de
// dichtstbijzijnde plek waar het wel past; zo krijg je bijna nooit een foutmelding.
const selShip = () => ui.setup && ui.setup.ships.find(x => x.id === ui.sel);
function putShip(s) { ui.setup.ships = ui.setup.ships.map(x => x.id === s.id ? s : x); buzz(8); }
function putFleet(f) { ui.setup.ships = f; buzz(8); }
function rotate(k) {
  const s = selShip(); if (!s) return;
  const f = Z.rotateFleet(ui.setup.ships, s, k == null ? (s.l - 1) >> 1 : k, G.touch);
  if (f) putFleet(f); else { buzz([10, 30, 10]); ui.msg = 'Er is nergens plek om dit schip te draaien. Probeer Husselen.'; }
}
function moveTo(i) {
  // gekozen schip naar een leeg vak: het midden van het schip komt op dat vak (of zo dichtbij als het past)
  const s = selShip(); if (!s) return;
  const half = (s.l - 1) >> 1;
  const m = Z.nearestFit(ui.setup.ships, s, Math.floor(i / 10) - (s.dir === 'v' ? half : 0), i % 10 - (s.dir === 'h' ? half : 0), s.dir, G.touch, 2);
  if (m) putShip(m); else { buzz([10, 30, 10]); ui.msg = 'Daar is geen plek voor de ' + s.naam.toLowerCase() + '.'; }
}
function tapSetup(i) {
  const at = ui.setup.ships.find(s => s.cells.includes(i));
  if (at) { ui.sel = at.id; rotate(at.cells.indexOf(i)); }
  else if (ui.sel) moveTo(i);
  render();
}

// slepen: tijdens het slepen niets opnieuw tekenen, alleen een 'schaduw' van het schip verschuiven
let drag = null;
function seaPoint(svg, e) { const b = svg.getBoundingClientRect(), k = (CS * 10 + 24) / b.width; return [(e.clientX - b.left) * k - 24, (e.clientY - b.top) * k - 24]; }
function dragShip() { return ui.setup && drag && ui.setup.ships.find(x => x.id === drag.id); }
function ghostAt(s, start, okay) {
  const NS = 'http://www.w3.org/2000/svg';
  if (!drag.ghost) {
    drag.ghost = document.createElementNS(NS, 'rect');
    drag.ghost.setAttribute('rx', CS / 2 - 4); drag.ghost.setAttribute('stroke-width', 4); drag.ghost.setAttribute('pointer-events', 'none');
    drag.svg.insertBefore(drag.ghost, drag.svg.querySelector('[data-setup]'));
    const own = drag.svg.querySelector(`[data-ship="${s.id}"]`); if (own) own.setAttribute('opacity', '.3');
  }
  const w = s.dir === 'h' ? s.l * CS : CS, h = s.dir === 'h' ? CS : s.l * CS;
  const g = drag.ghost;
  g.setAttribute('x', 24 + (start % 10) * CS + 4); g.setAttribute('y', 24 + Math.floor(start / 10) * CS + 4);
  g.setAttribute('width', w - 8); g.setAttribute('height', h - 8);
  g.setAttribute('fill', okay ? 'var(--ship)' : 'rgba(255,138,107,.35)');
  g.setAttribute('stroke', okay ? 'var(--accent)' : 'var(--warn)');
}
app.addEventListener('pointerdown', e => {
  const cell = e.target.closest('[data-setup]');
  if (!cell || !ui.setup || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const i = +cell.dataset.setup, s = ui.setup.ships.find(x => x.cells.includes(i)), svg = cell.ownerSVGElement;
  const [x, y] = seaPoint(svg, e);
  drag = { pid: e.pointerId, i, x, y, svg, id: s ? s.id : null, moved: false, cand: null, key: '' };
  if (s) { drag.ox = x - (s.start % 10) * CS; drag.oy = y - Math.floor(s.start / 10) * CS; }
  try { svg.setPointerCapture(e.pointerId); } catch (err) { /* oude WebView: niet erg */ }
});
app.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid || !drag.id) return;
  const s = dragShip(); if (!s) return;
  const [x, y] = seaPoint(drag.svg, e);
  if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 12) return;
  drag.moved = true;
  const row = Math.round((y - drag.oy) / CS), col = Math.round((x - drag.ox) / CS);
  const key = row + ',' + col; if (key === drag.key) return; drag.key = key;
  sleepNaar(s, row, col);
});
/** Schip naar rij/kolom slepen:  een vrije plek vlakbij; anders hier neerleggen en de schepen die in de weg liggen laten opschuiven. */
function sleepNaar(s, row, col) {
  const near = Z.nearestFit(ui.setup.ships, s, row, col, s.dir, G.touch, 1.5);
  drag.cand = near ? ui.setup.ships.map(x => x.id === s.id ? near : x) : Z.forcePlace(ui.setup.ships, s, row, col, s.dir, G.touch);
  const mine = drag.cand && drag.cand.find(x => x.id === s.id);
  const rr = Math.max(0, Math.min(10 - (s.dir === 'v' ? s.l : 1), row)), cc = Math.max(0, Math.min(10 - (s.dir === 'h' ? s.l : 1), col));
  ghostAt(s, mine ? mine.start : rr * 10 + cc, !!mine);
}
app.addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null;
  if (!ui.setup) return;
  if (!d.moved) return tapSetup(d.i);
  ui.sel = d.id;
  if (d.cand) putFleet(d.cand); else { buzz([10, 30, 10]); ui.msg = 'Daar past hij niet, dus hij ligt weer op zijn oude plek.'; }
  render();
});
app.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.pid) { drag = null; render(); } });
function ready() {
  const pl = ui.setup.pl;
  G.fleets[pl] = ui.setup.ships.map(s => ({ id: s.id, naam: s.naam, l: s.l, start: s.start, dir: s.dir, cells: s.cells }));
  ui.setup = null; ui.sel = null;
  maybeStart();
  if (G.mode === 'local' && G.phase === 'setup') { G.turn = 1; ui.pass = true; }
  else if (G.mode === 'local') ui.pass = true;
  commit();
}

// ---------------------------------------------------------------- schieten
function announce(shooter, i) {
  const res = Z.result(G.fleets[opp(shooter)], G.shots[shooter], i);
  ui.last = { shooter, i, res };
  if (res.type === 'mis') sMiss(); else if (res.type === 'raak') { sHit(); buzz(isMineView(opp(shooter)) ? [40, 30, 80] : 30); } else { sSunk(); buzz([60, 40, 60, 40, 120]); }
}
const isMineView = pl => G.mode === 'local' ? true : pl === me();
function shoot(pl, i) {
  if (G.shots[pl].includes(i)) return;
  G.shots[pl].push(i);
  announce(pl, i);
  const res = ui.last.res;
  if (Z.allSunk(G.fleets[opp(pl)], G.shots[pl])) {
    G.result = { winner: pl, shots: G.shots[pl].length };
    G.score[pl]++; ui.sheet = 'result'; setTimeout(sEnd, 700);
  } else if (!(G.again && res.type !== 'mis')) {
    G.turn = opp(pl);
    if (G.mode === 'local') ui.pass = true;
  }
  commit();
}
function tapEnemy(i) {
  if (!G || G.phase !== 'play' || G.result || ui.thinking) return;
  const pl = G.mode === 'local' ? G.turn : me();
  if (G.turn !== pl || isCpu(pl)) return;
  if (G.mode === 'net' && net.status !== 'connected') return;
  shoot(pl, i);
}

let cpuTimer = null;
function schedule() {
  if (!G || view !== 'game' || G.mode !== 'cpu' || G.result || G.phase !== 'play' || !isCpu(G.turn) || ui.thinking) return;
  ui.thinking = true; render();
  const gid = G.gid, n = G.shots[1].length;
  clearTimeout(cpuTimer);
  cpuTimer = setTimeout(() => {
    ui.thinking = false;
    if (!G || G.gid !== gid || G.shots[1].length !== n) return;
    const i = Z.chooseShot(G.fleets[0], G.shots[1], G.level, G.touch);
    if (i != null) shoot(1, i);
  }, 900);
}
function nextGame() {
  ui.sheet = null; ui.last = null;
  startGame(G, opp(G.first));
  if (G.mode === 'local') { G.turn = 0; ui.pass = true; }
  commit();
}

// ---------------------------------------------------------------- tekenen
const CS = 40;
function seaSVG(opts) {
  // opts: { ships (zichtbaar), shots (op deze zee), knownShips (gezonken, zichtbaar), tap, lastI, sel }
  const W = CS * 10 + 24;
  let s = `<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect width="${W}" height="${W}" fill="var(--sea-2)"/><rect x="24" y="24" width="${CS * 10}" height="${CS * 10}" fill="var(--sea)"/>`;
  for (let k = 0; k <= 10; k++) s += `<path d="M${24 + k * CS} 24V${24 + CS * 10}M24 ${24 + k * CS}H${24 + CS * 10}" stroke="var(--grid)" stroke-width="1" opacity=".55"/>`;
  for (let k = 0; k < 10; k++) {
    s += `<text x="${24 + k * CS + CS / 2}" y="17" text-anchor="middle" font-family="Figtree" font-weight="700" font-size="13" fill="var(--muted)">${'ABCDEFGHIJ'[k]}</text>`;
    s += `<text x="12" y="${24 + k * CS + CS / 2 + 5}" text-anchor="middle" font-family="Figtree" font-weight="700" font-size="13" fill="var(--muted)">${k + 1}</text>`;
  }
  const at = i => [24 + (i % 10) * CS, 24 + Math.floor(i / 10) * CS];
  const drawShip = (sh, sunk, sel) => {
    const xs = sh.cells.map(at), x0 = Math.min(...xs.map(p => p[0])), y0 = Math.min(...xs.map(p => p[1]));
    const w = sh.dir === 'h' ? sh.l * CS : CS, h = sh.dir === 'h' ? CS : sh.l * CS;
    s += `<g data-ship="${sh.id}"><rect x="${x0 + 4}" y="${y0 + 4}" width="${w - 8}" height="${h - 8}" rx="${CS / 2 - 4}" fill="${sunk ? '#3b2a26' : 'var(--ship)'}" stroke="${sel ? 'var(--accent)' : sunk ? 'var(--hit)' : 'var(--ship-edge)'}" stroke-width="${sel ? 4 : 2}"/>`;
    if (!sunk) sh.cells.forEach(c => { const [x, y] = at(c); s += `<circle cx="${x + CS / 2}" cy="${y + CS / 2}" r="4" fill="var(--ship-edge)"/>`; });
    s += '</g>';
  };
  (opts.ships || []).forEach(sh => drawShip(sh, (opts.sunkIds || new Set()).has(sh.id), sh.id === opts.sel));
  (opts.knownShips || []).forEach(sh => drawShip(sh, true));
  const shipCells = new Set((opts.allShips || opts.ships || []).flatMap(x => x.cells));
  (opts.shots || []).forEach(i => {
    const [x, y] = at(i), hit = shipCells.has(i);
    if (hit) s += `<g${i === opts.lastI ? ' class="flash"' : ''}><circle cx="${x + CS / 2}" cy="${y + CS / 2}" r="13" fill="var(--hit)"/><path d="M${x + 12} ${y + 12}l16 16M${x + 28} ${y + 12}l-16 16" stroke="#3a1205" stroke-width="3.5" stroke-linecap="round"/></g>`;
    else s += `<circle cx="${x + CS / 2}" cy="${y + CS / 2}" r="5" fill="var(--miss)" opacity=".85"/>`;
    if (i === opts.lastI) s += `<rect x="${x + 1}" y="${y + 1}" width="${CS - 2}" height="${CS - 2}" fill="none" stroke="#fff" stroke-width="2.5" rx="4"/>`;
  });
  if (opts.tap) for (let i = 0; i < 100; i++) { const [x, y] = at(i); s += `<rect data-${opts.tap}="${i}" x="${x}" y="${y}" width="${CS}" height="${CS}" fill="transparent"/>`; }
  return s + '</svg>';
}
function fleetList(ships, shots) {
  const sunk = new Set(Z.sunkShips(ships, shots).map(s => s.id));
  return `<div class="fleet">${Z.FLEET.map(f => `<div class="${sunk.has(f.id) ? 'gone' : ''}"><i>${'<b></b>'.repeat(f.l)}</i>${f.naam}</div>`).join('')}</div>`;
}
const esc = window.W2Spel.escLetterlijk;

const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  phones: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
  one: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>'
};

function vHome() {
  const cpu = load('cpu'), loc = load('local'), ng = load('net');
  const resume = (g, m) => inProgress(g) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="${m}">Doorgaan</button><button class="btn quiet" data-a="new" data-m="${m}">Nieuw spel</button></div>` : '';
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Zeeslag</h1><p class="muted" style="margin-top:8px">Zoek en tor­pedeer de vloot van de ander</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="14" fill="var(--sea)"/><path d="M0 70q12-8 25 0t25 0 25 0 25 0V100H0z" fill="var(--sea-2)"/>
        <path d="M14 58h62l-8 12H22z" fill="var(--ship)"/><rect x="34" y="44" width="22" height="14" rx="3" fill="var(--ship)"/><rect x="42" y="34" width="5" height="10" fill="var(--ship)"/>
        <circle cx="76" cy="30" r="12" fill="var(--hit)"/><circle cx="76" cy="30" r="5" fill="#ffd2b8"/></svg></div>
    <div class="choices">
      <button class="choice" data-a="${inProgress(cpu) ? 'resume' : 'new'}" data-m="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${LEVELS[S.level]} niveau</span></span></button>
      ${resume(cpu, 'cpu')}
      ${window.W2Potje ? window.W2Potje.regel('zeeslag') : ''}
      <button class="choice" data-a="lobby" ${net.available() ? '' : 'disabled'}><span class="ic">${IC.phones}</span><span><b>Twee telefoons</b><span>${net.available() ? 'Ieder een eigen vloot, geheim op je eigen scherm' : 'Werkt alleen in de geïnstalleerde app'}</span></span></button>
      ${inProgress(ng) && net.available() ? `<p class="note">Er loopt nog een spel tegen ${esc(ng.names[net.me() ? 0 : 1])}. Verbind opnieuw om verder te spelen.</p>` : ''}
      <button class="choice" data-a="${inProgress(loc) ? 'resume' : 'new'}" data-m="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>Telefoon doorgeven; niet spieken!</span></span></button>
      ${resume(loc, 'local')}
    </div>
  </div>`;
}
function vLobby() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Zeeslag</button></div><h1 style="font-size:36px">Twee telefoons</h1>
    ${net.lobbyHTML(`${S.touch ? 'schepen mogen elkaar raken' : 'schepen mogen elkaar niet raken'}${S.again ? ', bij raak nog een keer' : ''}`)}</div>`;
}
function bar(info) {
  const lost = G.mode === 'net' && net.status !== 'connected' ? `<div class="netlost"><span>Verbinding met ${esc(G.names[1 - me()])} is weg. De stand is bewaard.</span><button data-a="reconnect">Opnieuw verbinden</button></div>` : '';
  return `<div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><span class="info">${info}</span><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>${lost}`;
}
function vSetup(pl) {
  const st = setupFor(pl);
  const msg = ui.msg; ui.msg = '';
  const waiting = G.mode === 'net' && G.fleets[pl];
  if (waiting) return `<div class="wrap">${bar('Vloot neerleggen')}<div class="pass"><h2>Je vloot ligt klaar</h2><p class="muted">Wachten tot ${esc(G.names[opp(pl)])} ook klaar is…</p></div></div>`;
  return `<div class="wrap" style="gap:10px">${bar(G.mode === 'local' ? esc(G.names[pl]) + ': vloot neerleggen' : 'Vloot neerleggen')}
    <p class="muted" style="text-align:center;min-height:4.35em;margin:0">${msg ? `<b style="color:var(--warn)">${esc(msg)}</b>` : 'Sleep een schip om het te verplaatsen, tik erop om het te draaien.' + (G.touch ? '' : ' Schepen mogen elkaar niet raken.')}</p>
    <div class="sea setup">${seaSVG({ ships: st.ships, tap: 'setup', sel: ui.sel })}</div>
    <div class="btnrow"><button class="btn quiet" data-a="shuffle">Husselen</button><button class="btn quiet" data-a="rotate" ${ui.sel ? '' : 'disabled'}>Draaien</button></div>
    <button class="btn" data-a="ready">Klaar, ten strijde!</button></div>`;
}
function vPlay() {
  const pl = G.mode === 'local' ? G.turn : me(), o = opp(pl);
  const myTurn = G.turn === pl && !G.result;
  const last = ui.last;
  const [status, cls] = speelStatus(pl, o, myTurn, last);
  const enemySunk = Z.sunkShips(G.fleets[o], G.shots[pl]);
  return `<div class="wrap" style="gap:10px">${bar(G.mode === 'cpu' ? 'Tegen computer · ' + LEVELS[G.level].toLowerCase() : `Spel ${G.gameNo} · ${G.score[0]}–${G.score[1]}`)}
    <div class="lbl">Zee van ${esc(G.names[o])}<span>${G.shots[pl].length} schoten</span></div>
    <div class="sea">${seaSVG({ shots: G.shots[pl], allShips: G.fleets[o], knownShips: G.result ? G.fleets[o] : enemySunk, tap: myTurn ? 'fire' : null, lastI: last && last.shooter === pl ? last.i : null })}</div>
    <div class="status ${cls}">${status}</div>
    <div class="mini"><div><div class="lbl" style="font-size:14px;margin-bottom:6px">Jouw vloot</div><div class="sea">${seaSVG({ ships: G.fleets[pl], shots: G.shots[o], sunkIds: new Set(Z.sunkShips(G.fleets[pl], G.shots[o]).map(s => s.id)), lastI: last && last.shooter === o ? last.i : null })}</div></div>
      <div><div class="lbl" style="font-size:14px;margin-bottom:6px">Nog te vinden</div>${fleetList(G.fleets[o], G.shots[pl])}</div></div>
  </div>`;
}

/** De regel onder de zee: wie aan de beurt is en wat het laatste schot deed. Geeft [tekst, klasse]. */
/** Wat jouw laatste schot deed, kort, met sep erachter. */
function eigenSchot(res, sep) {
  return (res.type === 'mis' ? 'Mis.' : res.type === 'raak' ? 'Raak!' : `Gezonken: ${res.ship.naam}!`) + sep;
}
function schotVanAnder(last, o) {
  const r = last.res.type === 'mis' ? 'mis' : last.res.type === 'raak' ? 'raak!' : 'raak en gezonken: ' + last.res.ship.naam;
  return `${esc(G.names[o])}: ${Z.label(last.i)} ${r}. Jouw beurt.`;
}
/** De ander (of de computer) is aan de beurt. */
function wachtStatus(pl, o, last) {
  const vanMij = last && last.shooter === pl, voor = vanMij ? eigenSchot(last.res, ' ') : '';
  if (isCpu(G.turn)) return [voor + 'De computer mikt…', vanMij && last.res.type !== 'mis' ? 'hit' : 'wait'];
  return [voor + `${esc(G.names[o])} is aan de beurt…`, 'wait'];
}
/** Raak geschoten en dus nog een keer aan de beurt? */
function nogEenKeer(pl, last) { return last && last.shooter === pl && G.turn === pl && last.res.type !== 'mis'; }
function speelStatus(pl, o, myTurn, last) {
  if (G.result) return [G.result.winner === pl ? 'Gewonnen!' : 'Verloren…', ''];
  if (nogEenKeer(pl, last)) return [last.res.type === 'gezonken' ? `Gezonken: ${last.res.ship.naam}! Nog een keer.` : 'Raak! Nog een keer.', 'hit'];
  if (myTurn) return [last && last.shooter === o ? schotVanAnder(last, o) : 'Jouw beurt: tik op de zee van de ander.', ''];
  return wachtStatus(pl, o, last);
}
function vPass() {
  const pl = G.turn;
  return `<div class="wrap">${bar('Samen op één telefoon')}<div class="pass"><h2>Geef de telefoon aan ${esc(G.names[pl])}</h2>
    <p class="muted">${G.phase === 'setup' ? 'Die legt nu zijn of haar vloot neer.' : 'Zodat niemand de vloot van de ander ziet.'}</p>
    ${ui.last && G.phase === 'play' ? `<p>${esc(G.names[ui.last.shooter])} schoot op ${Z.label(ui.last.i)}: <b>${ui.last.res.type === 'mis' ? 'mis' : ui.last.res.type === 'raak' ? 'raak' : 'gezonken (' + ui.last.res.ship.naam + ')'}</b></p>` : ''}
    <button class="btn" data-a="unpass" style="min-width:220px">Ik ben ${esc(G.names[pl])}</button></div></div>`;
}
function vGame() {
  if (G.mode === 'local' && ui.pass && !G.result) return vPass();
  if (G.phase === 'setup') return vSetup(G.mode === 'local' ? G.turn : me());
  return vPlay();
}
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${S[key] === v}">${l}</button>`).join('')}</div>`; }
function tog(key, title, desc) { return `<div class="row"><div><b>${title}</b>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet" style="min-height:40px;padding:8px 14px" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t">Computer</span>${segBtns('level', [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']])}</div>
    <div class="group">${tog('touch', 'Schepen mogen elkaar raken', 'Standaard uit: er zit altijd minstens één vak water tussen')}${tog('again', 'Bij raak nog een keer', 'Wie raak schiet, mag meteen nog eens')}
      <p class="note">Geldt vanaf een nieuw spel; op twee telefoons bepaalt wie het spel maakt.</p>${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list"><button class="btn quiet" data-a="settings">Instellingen</button>
    ${G.mode !== 'net' || net.me() === 0 ? `<button class="btn quiet" data-a="restart">Nieuw spel</button>` : ''}
    ${G.mode === 'net' ? `<button class="btn quiet" data-a="leave">Verbinding verbreken</button>` : ''}</div>`;
}
function sheetResult() {
  const R = G.result; if (!R) return '';
  const title = G.mode === 'local' ? `${esc(G.names[R.winner])} wint!` : R.winner === me() ? 'Gewonnen!' : `${esc(G.names[R.winner])} wint`;
  const canNext = G.mode !== 'net' || net.status === 'connected';
  return `<div class="result"><h2>${title}</h2><p class="muted">De hele vloot gezonken in ${R.shots} schoten.</p>
    <div class="scoreline">${esc(G.names[0])} ${G.score[0]} – ${G.score[1]} ${esc(G.names[1])}</div></div>
    <div class="list"><button class="btn" data-a="next" ${canNext ? '' : 'disabled'}>Nog een keer</button><button class="btn quiet" data-a="close">Zee bekijken</button></div>`;
}
function meldPotje() {
  if (!window.W2Potje || !G || G.mode !== 'cpu' || !G.result) return;
  window.W2Potje.klaar('zeeslag', G.result.winner === 0 ? 'w' : 'v', { moeilijk: G.level === 'strong', id: G.gid + '-' + G.gameNo });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !G || G.result || (G.mode === 'net' && net.status !== 'connected')) return null;
  const neer = G.phase === 'setup', ik = G.mode === 'local' ? null : me();
  // de vloot neerleggen doen jullie op twee telefoons tegelijk: klaar is wachten op de ander
  const p = neer && ik !== null ? (G.fleets[ik] ? opp(ik) : ik) : G.turn;
  return { p, ik, naam: G.names[p], cpu: isCpu(p), mensen: G.mode !== 'cpu', stil: ui.pass, spel: G.gid + '-' + G.gameNo + G.phase,
    doe: neer ? 'leg je vloot neer' : '', wacht: neer ? 'legt de vloot nog neer' : '' };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  let html = view === 'lobby' ? vLobby() : view === 'game' && G ? vGame() : vHome();
  if (ui.sheet) {
    const inner = { settings: sheetSettings, menu: sheetMenu, result: sheetResult }[ui.sheet];
    if (inner && (ui.sheet === 'settings' || G)) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  window.W2Spel.metIdFocus(app, html, 'ng-name');
  window.W2Beurt.toon(beurtNu());
}
function startMode(mode) {
  const nm = localStorage.getItem('w2-name') || '';
  G = mode === 'cpu' ? newMatch('cpu', [nm || 'Jij', 'Computer']) : newMatch('local', ['Speler 1', 'Speler 2']);
  view = 'game'; ui.sheet = null; ui.setup = null; ui.sel = null; ui.last = null; ui.pass = mode === 'local';
  commit();
}
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign(window.W2Spel.netKnoppen({ ui, net, S, bewaarS: saveS, naar: v => { view = v; }, zetG: g => { G = g; }, laad: () => load('net'), inProgress }), {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { view = 'home'; ui.sheet = null; ui.token++; ui.thinking = false; clearTimeout(cpuTimer); net.stopSearching(); },
  close() { ui.sheet = null; },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); if (el.dataset.k === 'vibrate') buzz(30); },
  new({ el }) { startMode(el.dataset.m); return []; },
  resume({ el }) {
    G = load(el.dataset.m);
    view = 'game';
    ui.setup = null;
    ui.sel = null;
    ui.last = null;
    ui.pass = G.mode === 'local';
    if (G.result) ui.sheet = 'result';
    render();
    schedule();
    return [];
  },
  shuffle() { ui.setup.ships = Z.randomFleet(Math.random, G.touch); ui.sel = null; buzz(10); },
  rotate() { rotate(); },
  ready() { ready(); return []; },
  unpass() { ui.pass = false; },
  next() { nextGame(); return []; },
  restart() { ui.sheet = null; G = newMatch(G.mode, G.names.slice()); ui.setup = null; ui.last = null; ui.pass = G.mode === 'local'; commit(); return []; }
});

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a],[data-setup],[data-fire]');
  if (!el) return;
  if (el.dataset.setup !== undefined) return;   // vloot neerleggen gaat via pointerdown/-up (tikken én slepen)
  if (el.dataset.fire !== undefined) return tapEnemy(+el.dataset.fire);
  if (net.handleClick(el)) return;
  const a = el.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; ui.sheet = null; render(); return; }
  const knopUit = window.W2Spel.knop(KNOP, a, { el });
  if (knopUit) return knopUit[0];
  render();
});
app.addEventListener('input', e => { net.handleInput(e); });
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (view !== 'home') { view = 'home'; ui.token++; ui.thinking = false; clearTimeout(cpuTimer); net.stopSearching(); render(); return true; }
  return false;
};
if (net.status === 'connected') { const s = load('net'); if (inProgress(s)) { G = s; view = 'game'; } }
render();
})();
