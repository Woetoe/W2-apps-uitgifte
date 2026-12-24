// kunstkamer: het script van de pagina (stond eerder in index.html).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global closeSheet, homeHtml, render, renderSheet -- namen uit de andere scripts van deze pagina */
/* exported $layer, heeftSpeler, hsVandaag, rulesHtml, settingsRows, starsHtml */
const K = window.KUNSTKAMER, A = window.KUNSTKAMER_ART;
const $view = document.getElementById('view'), $layer = document.getElementById('layer');
const esc = window.W2Spel.escLetterlijk;

const IC = {
back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
gear: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
close: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
lock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
up: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5l8 11H4z"/></svg>',
down: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 19L4 8h16z"/></svg>',
left: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 12l11-8v16z"/></svg>',
right: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 12L8 20V4z"/></svg>',
wait: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/></svg>',
museum: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 9l9-5 9 5zM5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/></svg>',
calendar: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#e2b84a" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M9.5 14.5l2 2 3.5-4" stroke="#9fd0ff"/></svg>',
star: '★'
};
// gereedschap-iconen
const TI = {
sleutel: '<svg viewBox="0 0 32 32"><circle cx="10" cy="16" r="6" fill="none" stroke="#e2b84a" stroke-width="3"/><path d="M16 16h12M24 16v5M28 16v4" stroke="#e2b84a" stroke-width="3" stroke-linecap="round"/></svg>',
fluit: '<svg viewBox="0 0 32 32"><path d="M4 13h16a6 6 0 1 1 0 8H4z" fill="#c9ced4"/><circle cx="20" cy="17" r="3" fill="#6b737c"/><path d="M8 13v-3h6v3" fill="none" stroke="#c9ced4" stroke-width="2"/><path d="M27 8l3-3M28 13h3M27 18l3 2" stroke="#e2b84a" stroke-width="2" stroke-linecap="round"/></svg>',
zand: '<svg viewBox="0 0 32 32"><path d="M8 4h16M8 28h16" stroke="#b8913d" stroke-width="3" stroke-linecap="round"/><path d="M10 5c0 7 12 7 12 11s-12 4-12 11h12c0-7-12-7-12-11S22 12 22 5z" fill="none" stroke="#e8dcc6" stroke-width="2"/><path d="M12 25c2-3 6-3 8 0z" fill="#e2b84a"/><path d="M13 9h6l-3 4z" fill="#e2b84a"/></svg>',
kaart: '<svg viewBox="0 0 32 32"><path d="M4 7l8-3 8 3 8-3v21l-8 3-8-3-8 3z" fill="#e8dcc6"/><path d="M12 4v21M20 7v21" stroke="#b8a88f" stroke-width="1.5"/><path d="M7 20l4-4 4 3 5-6 4 2" fill="none" stroke="#e5533d" stroke-width="2" stroke-dasharray="2 2"/></svg>'
};
const MODE = {
sluip: { name: 'Sluipen', how: 'In beurten. Pijltjes of vegen om te lopen, zandloper = een beurt wachten. Elke stap van jou is een stap van de bewakers.', ic: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#2f7a3a"/><circle cx="19" cy="16" r="5" fill="#e9c49f"/><rect x="21" y="11" width="3" height="10" fill="#151515"/></svg>' },
schuif: { name: 'Schuifpuzzel', how: 'Tik op een tegel naast het gat (of in dezelfde rij) om te schuiven. Houd "Voorbeeld" ingedrukt om het hele werk te zien.', ic: '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="11" height="11" rx="2" fill="#e2b84a"/><rect x="17" y="4" width="11" height="11" rx="2" fill="#9a7424"/><rect x="4" y="17" width="11" height="11" rx="2" fill="#9a7424"/><rect x="17" y="17" width="11" height="11" rx="2" fill="none" stroke="#5c4632" stroke-dasharray="3 2"/></svg>' },
kluis: { name: 'Kluis kraken', how: 'Tik als de wijzer in het groene vak staat. Elke misser is een alarmlampje.', ic: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#5d6670"/><path d="M8 11a10 10 0 0 1 8-5" stroke="#4fc25a" stroke-width="4" fill="none"/><path d="M16 16l5-8" stroke="#e2b84a" stroke-width="3" stroke-linecap="round"/></svg>' },
gang: { name: 'Door de gang', how: 'Houd de knop ingedrukt om te sluipen. Knippert een lamp, dan gaat hij zo aan: sta dan stil vóór het licht.', ic: '<svg viewBox="0 0 32 32"><path d="M10 4h12l-3 6h-6z" fill="#ffe28a"/><path d="M13 10h6l7 18H6z" fill="rgba(255,220,130,.45)"/><rect x="2" y="27" width="28" height="3" fill="#3d3429"/></svg>' },
kraak: { name: 'Meesterkraak', how: 'Drie fases achter elkaar: gang, kluis en schuifpuzzel. Het alarm telt voor alle fases samen.', ic: '<svg viewBox="0 0 32 32"><path d="M16 3l3.7 8 8.3.8-6.3 5.6 1.9 8.6L16 21.6 8.4 26l1.9-8.6L4 11.8l8.3-.8z" fill="#e2b84a"/></svg>' }
};

/* ---------------- opslag */
const PKEY = 'kunstkamer', SKEY = 'kunstkamer-settings';
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
let P = K.fixProgress(load(PKEY));
if (typeof P.pending !== 'number') P.pending = 0;
const save = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const S = Object.assign({ sound: true, vibrate: true, numbers: false }, load(SKEY) || {});
const saveS = () => window.W2Spel.bewaar(SKEY, S);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------------- highscore van de dagelijkse kraak: alleen de eerste poging van de dag telt
 P.daily.hs = { day, bezig, fases } tijdens de eerste poging, daarna { day, s, x, klaar }.
 Afbreken (opnieuw, stoppen, app dicht) telt als niet gehaald. */
const HS = () => window.W2Scores || null;
const heeftSpeler = () => !!(window.W2Speler && W2Speler.get());
function hsAf(day, s, x) {
P.daily.hs = { day, s, x, klaar: true }; save();
const h = HS(); if (h) h.meld('kunstkamer', day, s, x).catch(() => {});
return s;
}
function hsOpen() {
const h = P.daily.hs;
if (h && h.bezig) hsAf(h.day, K.dailyScore(null, { won: false, fases: h.fases }), 'Afgebroken');
}
/** Je uitslag van die dag zoals hij in de highscores staat, ook als je hem op een ander toestel haalde (of null). */
const hsGemeld = day => { const h = HS(), m = h ? h.mijn('kunstkamer', day) : null; return m ? { day, s: m.s, x: m.x, klaar: true } : null; };
const hsVandaag = () => hsGemeld(today()) || (P.daily.hs && P.daily.hs.day === today() && P.daily.hs.klaar ? P.daily.hs : null);
/** Een dagelijkse kraak begint: alleen de allereerste van die dag telt. */
function hsBegin(day) {
hsOpen();
if (P.daily.hs && P.daily.hs.day === day) return;
P.daily.hs = hsGemeld(day) || { day, bezig: true, fases: 0 };
save();
}

/* ---------------- afbeeldingen */
const IMG = {};
function img(id) {
if (!IMG[id]) { const im = new Image(); im.decoding = 'async'; im.src = 'werken/' + id + '.jpg'; im.onload = () => { if (run) draw(); }; IMG[id] = im; }
return IMG[id];
}

/* ---------------- geluid en trillen */
let AC = null;
function ac() { if (!S.sound) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
function tone(f, d, type, vol, when) {
const a = ac(); if (!a) return;
const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
step: () => tone(180, 0.05, 'triangle', 0.05),
push: () => tone(90, 0.12, 'square', 0.08),
pick: () => { tone(880, 0.12, 'sine', 0.12); tone(1320, 0.18, 'sine', 0.1, 0.08); },
key: () => { tone(1200, 0.08, 'triangle', 0.08); tone(1600, 0.1, 'triangle', 0.07, 0.06); },
sink: () => { tone(90, 0.22, 'triangle', 0.07); tone(60, 0.3, 'triangle', 0.06, 0.06); },
door: () => { tone(140, 0.2, 'sawtooth', 0.05); tone(110, 0.25, 'sawtooth', 0.04, 0.1); },
click: () => tone(2400, 0.03, 'square', 0.06),
hit: () => { tone(1800, 0.04, 'square', 0.08); tone(900, 0.08, 'triangle', 0.08, 0.03); },
alarm: () => { tone(620, 0.16, 'sawtooth', 0.12); tone(460, 0.2, 'sawtooth', 0.12, 0.17); },
win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.1)),
lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.07, i * 0.14)),
tool: () => { tone(660, 0.1, 'sine', 0.1); tone(990, 0.12, 'sine', 0.08, 0.07); },
slide: () => tone(300, 0.05, 'triangle', 0.05)
};
const sfx = k => { try { SFX[k] && SFX[k](); } catch (e) { /* geluid kan niet: niet erg */ } };
const buzz = p => { if (S.vibrate) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

/* ---------------- toestand */
let view = 'home';
let sheet = null;          // { type, ... }
let run = null;            // lopend level
let raf = 0, lastT = 0;
const fmtT = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const starsHtml = m => [0, 1, 2].map(i => (m >> i & 1 ? '<i>★</i>' : '★')).join('');







const tog = (k, label, d) => `<div class="row"><span>${label}${d ? `<br><span class="d">${d}</span>` : ''}</span><button class="toggle" data-a="tog" data-k="${k}" aria-pressed="${!!S[k]}" aria-label="${label}"></button></div>`;
const settingsRows = () => tog('sound', 'Geluid') + tog('vibrate', 'Trillen') + tog('numbers', 'Cijfers op schuiftegels', 'Handig bij 4×4');
const rulesHtml = () => `<ul>
  <li><b>Elk level</b> is een andere kraak: sluipen langs bewakers, een schuifpuzzel, een kluis of een gang met lampen.</li>
  <li><b>Sterren:</b> 1 voor het werk, 2 en 3 voor de doelen van dat level. Opnieuw spelen mag altijd.</li>
  <li><b>Elke nieuwe ster</b> = één gereedschap naar keuze. Eerste keer zonder gereedschap gehaald = een bonus.</li>
  <li><b>Gereedschap</b> neem je mee (max. 2) en is op als je het gebruikt.</li>
  <li><b>Gepakt?</b> Dan ben je alleen de buit van die poging kwijt. Je collectie blijft.</li>
  <li><b>Dagelijkse kraak:</b> elke dag een level met een zeldzaam werk voor je schatkamer.</li></ul>`;

/* ================================================================ een level spelen */
function openLevel(n, daily) {
sheet = { type: 'intro', n, daily: !!daily, carry: [] };
const l = K.levelDef(n); img(l.work);
renderSheet();
}
function startRun(n, daily, carry) {
const day = today();
// na middernacht opnieuw beginnen = de kraak van de nieuwe dag
if (daily) { n = K.dailyLevelOf(day); hsBegin(day); }
const l = K.levelDef(n);
const phases = l.mode === 'kraak' ? l.phases.map(p => ({ mode: p.mode, cfg: Object.assign({}, p.cfg) })) : [{ mode: l.mode, cfg: Object.assign({}, l.cfg || {}) }];
if (daily) phases.forEach((p, i) => { if (p.cfg.seed) p.cfg.seed = K.dailySeed(day) + i; });
run = { n, l, daily: !!daily, day, carry: carry.slice(), used: [], phases, pi: 0, alarms: 0, time: 0, moves: 0, purse: false, over: false, say: '', sayHot: false, sayT: 0, banner: null, fx: {} };
img(l.work);
initPhase();
view = 'play'; sheet = null;
render();
}
const carries = id => run && run.carry.includes(id) && !run.used.includes(id);
function spend(id) {
if (!carries(id)) return false;
if (!K.useTool(P, id)) return false;
run.used.push(id); save(); sfx('tool'); buzz(20);
say(K.TOOL[id].name + ' gebruikt');
updateToolbar();
return true;
}
function initPhase() {
const ph = run.phases[run.pi], left = 3 - run.alarms;
run.mode = ph.mode;
if (ph.mode === 'sluip') {
  run.g = K.gridOf(run.n); run.s = K.gridState(run.g); run.dir = 'U'; run.anim = null; run.hint = null;
} else if (ph.mode === 'schuif') {
  run.o = K.createSchuif(Object.assign({}, ph.cfg, { maxAlarm: left })); run.tileAnim = {}; run.peek = false;
} else if (ph.mode === 'kluis') {
  run.o = K.createKluis(Object.assign({}, ph.cfg, { maxMiss: left })); run.fx = { hit: 0, miss: 0 };
} else if (ph.mode === 'gang') {
  run.o = K.createGang(Object.assign({}, ph.cfg, { maxAlarm: left }));
  run.gimgs = (run.n > 15 ? ['scarabee', 'kat', 'ibis', 'valk', 'oog', 'nijlpaard'] : ['melkmeisje', 'drinker', 'cavalier', 'flora', 'geograaf', 'liefdesbrief']).map(img);
}
}

function playHtml() {
const l = run.l, ph = run.phases.length > 1 ? ` · fase ${run.pi + 1}/${run.phases.length}` : '';
const m = run.mode;
let ctl = '';
if (m === 'sluip') ctl = `<div class="pad">
      <span></span><button data-a="mv" data-d="U" aria-label="Omhoog">${IC.up}</button><span></span>
      <button data-a="mv" data-d="L" aria-label="Links">${IC.left}</button><button data-a="mv" data-d="W" class="w" aria-label="Wachten">${IC.wait}wacht</button><button data-a="mv" data-d="R" aria-label="Rechts">${IC.right}</button>
      <span></span><button data-a="mv" data-d="D" aria-label="Omlaag">${IC.down}</button><span></span></div>`;
else if (m === 'schuif') ctl = `<button class="big" data-hold="peek" style="min-width:180px;font-size:19px">Voorbeeld</button>`;
else if (m === 'kluis') ctl = `<button class="big" data-a="klik">Klik!</button>`;
else if (m === 'gang') ctl = `<button class="big" data-hold="sneak">Houd vast: sluip</button>`;
return `<div class="play">
    <div class="hud"><button class="iconbtn" data-a="pause" aria-label="Pauze">${IC.menu}</button>
      <div class="ttl"><b>${esc(run.daily ? 'Dagelijkse kraak' : l.titel)}</b><small>${run.daily ? 'Level ' + l.n : 'Level ' + l.n}${ph} · ${MODE[m].name}</small></div>
      <div class="alarm" aria-label="Alarm">${[0, 1, 2].map(() => '<i></i>').join('')}</div></div>
    <div class="hud2" id="hud2"></div>
    <div class="stage" id="stage"><canvas id="cv"></canvas><div class="say" id="say" hidden></div><div class="banner" id="banner" hidden></div></div>
    <div class="tb" id="tb"></div>
    <div class="ctl">${ctl}</div>
  </div>`;
}
function updateToolbar() {
const tb = document.getElementById('tb'); if (!tb || !run) return;
const m = run.mode, items = [];
const act = { sluip: ['fluit', 'kaart'], schuif: ['zand'], kluis: ['sleutel', 'zand'], gang: ['zand', 'fluit'] }[m] || [];
run.carry.forEach(id => {
  const used = run.used.includes(id);
  if (act.includes(id)) items.push(`<button data-a="use" data-id="${id}" ${used || (P.tools[id] | 0) <= 0 ? 'disabled' : ''}>${TI[id]}${esc(K.TOOL[id].name)}${used ? ' ✓' : ''}</button>`);
  else if (m === 'sluip' && id === 'sleutel') items.push(`<button class="passive" disabled>${TI[id]}${used ? 'Lopersleutel gebruikt' : 'Lopersleutel: werkt vanzelf bij een deur'}</button>`);
});
tb.innerHTML = items.join('');
}
function updateHud() {
if (!run) return;
const h = document.getElementById('hud2'); if (!h) return;
const l = run.l, alarms = run.alarms + curAlarms();
document.querySelectorAll('.alarm i').forEach((el, i) => el.classList.toggle('on', i < alarms));
const bits = [];
for (const st of l.stars) {
  if (st.k === 'moves') { const mv = run.mode === 'sluip' ? run.s.moves : run.o ? run.o.moves : 0; bits.push(`<span class="pill ${mv > st.v ? 'over' : ''}">Zetten <b>${mv}</b> / ${st.v}</span>`); }
  if (st.k === 'time') { const t = run.time + curTime(); bits.push(`<span class="pill ${t > st.v ? 'over' : ''}">Tijd <b>${fmtT(t)}</b> / ${fmtT(st.v)}</span>`); }
  if (st.k === 'purse') bits.push(`<span class="pill">Buidel <b>${run.mode === 'sluip' && run.s.purse ? '✓' : '–'}</b></span>`);
}
if (run.mode === 'kluis') bits.push(`<span class="pill">Slot <b>${Math.min(run.o.idx + 1, run.o.tumblers.length)}</b> / ${run.o.tumblers.length}</span>`);
if (run.mode === 'gang') bits.push(`<span class="pill"><b>${Math.round(run.o.x / run.o.len * 100)}%</b></span>`);
if (run.mode === 'sluip' && !run.s.art) bits.push('<span class="pill">Werk <b>–</b></span>');
if (run.mode === 'sluip' && run.s.art) bits.push('<span class="pill">Werk <b>✓</b> → uitgang</span>');
const html = bits.join('');
if (h.innerHTML !== html) h.innerHTML = html;
}
const curAlarms = () => (!run || !run.o || run.mode === 'sluip' ? 0 : run.mode === 'kluis' ? run.o.misses : run.o.spotted);
const curTime = () => (!run || !run.o || run.mode === 'sluip' ? 0 : run.o.t);
function say(text, hot, gold) {
if (!run) return;
run.say = text; run.sayHot = !!hot; run.sayGold = !!gold; run.sayT = 1.8;
const el = document.getElementById('say');
if (el) { el.textContent = text; el.hidden = false; el.className = 'say' + (hot ? ' hot' : '') + (gold ? ' gold' : ''); }
}
function banner(title, sub, ms) {
const el = document.getElementById('banner'); if (!el) return;
el.innerHTML = `<div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`; el.hidden = false;
clearTimeout(banner.t); banner.t = setTimeout(() => { el.hidden = true; }, ms || 1400);
}

/* ---------------- canvas */
let cv = null, ctx = null, CW = 0, CH = 0;
function setupStage() {
cv = document.getElementById('cv'); ctx = cv.getContext('2d');
sizeCanvas(); updateToolbar(); updateHud();
const st = document.getElementById('stage');
st.addEventListener('pointerdown', stageDown);
st.addEventListener('pointerup', stageUp);
st.addEventListener('pointercancel', stageUp);
if (run.phases.length > 1 && run.pi === 0 && !run.introShown) { run.introShown = true; banner('Fase 1: ' + MODE[run.mode].name, '', 1400); }
}
function sizeCanvas() {
if (!cv) return;
const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
CW = r.width; CH = r.height;
cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
draw();
}
window.addEventListener('resize', () => { if (view === 'play') sizeCanvas(); });

function startLoop() { lastT = performance.now(); raf = requestAnimationFrame(loop); }
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function loop(now) {
raf = requestAnimationFrame(loop);
const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
if (!run || run.over) { draw(); return; }
const paused = !!sheet || document.hidden;
if (run.sayT > 0) { run.sayT -= dt; if (run.sayT <= 0) { const el = document.getElementById('say'); if (el) el.hidden = true; } }
if (!paused && !run.wait) tick(dt);
draw(); updateHud();
}
function tick(dt) {
const o = run.o;
if (run.mode === 'schuif') {
  const before = o.lightState(); o.step(dt); const now = o.lightState();
  if (before !== now) { if (now === 'warn') { say('Lantaarn komt eraan…', false, true); sfx('click'); } if (now === 'on') { say('Niet bewegen!', true); buzz(30); } }
  for (const k in run.tileAnim) { run.tileAnim[k] -= dt * 9; if (run.tileAnim[k] <= 0) delete run.tileAnim[k]; }
} else if (run.mode === 'kluis') {
  o.step(dt);
  if (run.fx.hit > 0) run.fx.hit = Math.max(0, run.fx.hit - dt * 2.5);
  if (run.fx.miss > 0) run.fx.miss = Math.max(0, run.fx.miss - dt * 2.5);
} else if (run.mode === 'gang') {
  const before = o.zones.map(z => o.zoneState(z));
  if (run.holding && o.inv <= 0) o.hold = true;
  const ev = o.step(dt);
  o.zones.forEach((z, i) => { if (before[i] !== 'warn' && o.zoneState(z) === 'warn' && Math.abs(o.x - (z.a + z.b) / 2) < 30) sfx('click'); });
  if (ev.includes('spotted')) { sfx('alarm'); buzz([60, 40, 60]); say('Gezien! Terug naar de schaduw', true); run.holding = false; setHold(false); }
  if (o.status === 'caught') return fail('Het alarm ging drie keer af.');
  if (o.status === 'won') return phaseWon();
}
}

function draw() {
if (!ctx || !run) return;
if (run.mode === 'sluip') drawGrid();
else if (run.mode === 'schuif') drawSchuif();
else if (run.mode === 'kluis') A.dial(ctx, CW, CH, run.o, run.fx);
else if (run.mode === 'gang') A.corridor(ctx, CW, CH, run.o, run.gimgs, performance.now() / 1000, run.n > 15);
}

/* ---------------- sluipen */
function gridLayout() {
const g = run.g, ts = Math.floor(Math.min(CW / g.w, CH / g.h));
return { ts, ox: Math.floor((CW - ts * g.w) / 2), oy: Math.floor((CH - ts * g.h) / 2) };
}
function drawGrid() {
const g = run.g, s = run.s, L = gridLayout(), now = performance.now();
let k = 1;
if (run.anim) { k = Math.min(1, (now - run.anim.t0) / 130); if (k >= 1) run.anim = null; }
const xy = i => ({ x: i % g.w, y: (i / g.w) | 0 });
const lerp = (a, b) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const an = run.anim;
const pos = an ? lerp(xy(an.pos), xy(s.pos)) : xy(s.pos);
const gs = K.guardsAt(g, s.gt), gp = an ? K.guardsAt(g, an.gt) : gs;
const guards = gs.map((gu, i) => Object.assign(an ? lerp(xy(gp[i].pos), xy(gu.pos)) : xy(gu.pos), { dir: gu.dir, listen: s.frozen > 0 }));
const crates = s.crates.map((c, i) => (an ? lerp(xy(an.crates[i]), xy(c)) : xy(c)));
const lit = s.status === 'play' || s.status === 'caught' ? K.litCells(g, s) : new Set();
// waar gaan de bewakers straks heen?
let next = null;
if (s.status === 'play' && s.frozen === 0) {
  const ng = K.guardsAt(g, s.gt + 1);
  next = ng.map((gu, i) => (gu.pos !== gs[i].pos ? { i: gu.pos, dir: gu.dir } : null)).filter(Boolean);
}
A.grid(ctx, CW, CH, {
  g, ts: L.ts, ox: L.ox, oy: L.oy, pos, dir: run.dir, guards, crates, lit, next, hint: run.hint ? run.hint.cells : null,
  img: IMG[run.l.work], t: now / 1000, art: s.art, purse: s.purse, taken: s.taken, opened: s.opened, gatesOpen: K.gatesOpen(g, s), sunk: s.sunk, zand: run.n > 15, caught: s.status === 'caught', flash: s.status === 'caught'
});
}
function gridMove(act) {
if (!run || run.mode !== 'sluip' || run.over || sheet || run.s.status !== 'play') return;
const s0 = run.s, tools = { sleutel: carries('sleutel') && (P.tools.sleutel | 0) > 0 ? 1 : 0 };
const { s, ev } = K.gridStep(run.g, s0, act, tools);
if (ev.invalid) {
  if (ev.events.includes('locked')) say('Op slot. Zoek een sleutel' + (K.toolsUnlocked(P).includes('sleutel') ? ' of neem een lopersleutel mee' : ''), true);
  else if (ev.events.includes('gate')) say('Het hek is dicht. Zet een kist op de drukplaat');
  else if (ev.events.includes('hole')) say('Daar is de vloer al weggezakt', true);
  else if (ev.events.includes('stuck')) say('De kist kan daar niet heen');
  buzz(15);
  return;
}
if (ev.events.includes('tool:sleutel')) { K.useTool(P, 'sleutel'); run.used.push('sleutel'); save(); updateToolbar(); say('Lopersleutel gebruikt', false, true); }
run.anim = { t0: performance.now(), pos: s0.pos, gt: s0.gt, crates: s0.crates.slice() };
if (act !== 'W') run.dir = act;
run.s = s;
// hint bijwerken
if (run.hint) { if (run.hint.acts[0] === act) { run.hint.acts.shift(); run.hint.cells.shift(); if (!run.hint.acts.length) run.hint = null; } else run.hint = null; }
const e = ev.events;
if (e.includes('push')) sfx('push'); else sfx('step');
if (e.includes('door')) sfx('door');
if (e.includes('sink')) { sfx('sink'); buzz(12); if (s.status === 'play' && K.vastgelopen(run.g, s)) say('De weg is weggezakt. Begin opnieuw via de pauzeknop.', true); }
if (e.includes('gateopen')) { say('Het hek gaat open', false, true); sfx('key'); }
if (e.includes('gateclose')) say('Het hek gaat weer dicht');
if (e.includes('key')) { say('Sleutel gepakt', false, true); sfx('key'); }
if (e.includes('art')) { say('Het werk is binnen! Nu naar de uitgang', false, true); sfx('pick'); buzz(30); }
if (e.includes('purse')) { say('Buidel voor de armen ✓', false, true); sfx('pick'); }
if (run.hint && run.hint.acts[0] === 'W') say('Plattegrond: nu een beurt wachten', false, true);
run.moves = s.moves; run.purse = s.purse;
updateHud();
if (s.status === 'caught') { sfx('alarm'); buzz([80, 50, 80]); run.wait = true; setTimeout(() => fail('Een bewaker zag je.'), 900); }
else if (s.status === 'won') { run.wait = true; setTimeout(phaseWon, 350); }
}
function useGridTool(id) {
if (id === 'fluit') {
  if (run.s.status !== 'play' || !spend('fluit')) return;
  run.s = K.cloneState(run.s); run.s.frozen = 3; run.s.usedTools.push('fluit');
  say('Fluitje! Bewakers staan 3 beurten stil', false, true);
  if (run.hint) run.hint = hintFrom(run.s);   // de route klopt niet meer: opnieuw uitrekenen
} else if (id === 'kaart') {
  if (run.s.status !== 'play') return;
  const h = hintFrom(run.s);
  if (!h) { say('Geen veilige route vanaf hier. Begin opnieuw', true); return; }
  if (!spend('kaart')) return;
  run.hint = h;
  if (h.acts[0] === 'W') say('Plattegrond: nu een beurt wachten', false, true);
}
}
// veilige route voor de komende 10 beurten (of null)
function hintFrom(s0) {
const sol = K.solveGrid(run.g, s0, { limit: 250000 });
if (!sol) return null;
const acts = sol.path.slice(0, 10).split(''), cells = [];
let st = s0;
for (const a of acts) { st = K.gridStep(run.g, st, a, null).s; cells.push(st.pos); }
return acts.length ? { acts, cells } : null;
}

/* ---------------- schuifpuzzel */
function boardRect() {
const n = run.o.n, size = Math.floor(Math.min(CW, CH) - 16), ts = Math.floor(size / n);
return { ts, ox: Math.floor((CW - ts * n) / 2), oy: Math.floor((CH - ts * n) / 2), n };
}
function drawSchuif() {
const o = run.o, B = boardRect(), im = IMG[run.l.work], n = o.n, ts = B.ts;
ctx.fillStyle = '#0b0806'; ctx.fillRect(0, 0, CW, CH);
// lijst
ctx.fillStyle = '#8a6418'; ctx.fillRect(B.ox - 8, B.oy - 8, ts * n + 16, ts * n + 16);
ctx.fillStyle = '#e2b84a'; ctx.fillRect(B.ox - 5, B.oy - 5, ts * n + 10, ts * n + 10);
ctx.fillStyle = '#100c08'; ctx.fillRect(B.ox, B.oy, ts * n, ts * n);
// werk passend in een vierkant
const ready = im && im.complete && im.naturalWidth;
let sx = 0, sy = 0, sw = 1, sh = 1;
if (ready) { const m = Math.min(im.naturalWidth, im.naturalHeight); sw = sh = m; sx = (im.naturalWidth - m) / 2; sy = (im.naturalHeight - m) / 2; }
const N = n * n;
if (run.peek && ready) { ctx.drawImage(im, sx, sy, sw, sh, B.ox, B.oy, ts * n, ts * n); }
else for (let i = 0; i < N; i++) {
  const v = o.tiles[i]; if (v === N - 1 && o.status !== 'won') continue;
  let x = i % n, y = (i / n) | 0;
  const a = run.tileAnim[v];
  if (a && run.tileFrom && run.tileFrom[v] !== undefined) { const f = run.tileFrom[v]; x = x + (f % n - x) * a; y = y + (((f / n) | 0) - y) * a; }
  const px = B.ox + x * ts, py = B.oy + y * ts;
  if (ready) ctx.drawImage(im, sx + (v % n) * sw / n, sy + ((v / n) | 0) * sh / n, sw / n, sh / n, px + 1, py + 1, ts - 2, ts - 2);
  else { ctx.fillStyle = '#5a4630'; ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2); }
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.strokeRect(px + 1.5, py + 1.5, ts - 3, ts - 3);
  if (S.numbers && o.status !== 'won') { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(px + 15, py + 15, 11, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(v + 1), px + 15, py + 15.5); }
}
// lantaarn
const ls = o.lightState(), t = performance.now() / 1000;
if (ls === 'warn') { ctx.strokeStyle = `rgba(255,214,120,${0.4 + 0.4 * Math.sin(t * 18)})`; ctx.lineWidth = 6; ctx.strokeRect(3, 3, CW - 6, CH - 6); }
if (ls === 'on') {
  const gr = ctx.createRadialGradient(CW * 0.85, CH * 0.1, 10, CW * 0.6, CH * 0.4, Math.max(CW, CH));
  gr.addColorStop(0, 'rgba(255,225,140,.55)'); gr.addColorStop(1, 'rgba(255,200,90,.12)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, CW, CH);
  A.guard(ctx, CW - 34, 34, 54, 'L');
}
if (o.inv > 50 && ls === 'on') { ctx.fillStyle = 'rgba(229,83,61,.18)'; ctx.fillRect(0, 0, CW, CH); }
if (o.light && ls === 'off' && o.lightOff <= 0) {
  const ph = (o.t + (o.light.offset || 0)) % o.light.every, left = o.light.every - o.light.on - o.light.warn - ph;
  if (left > 0) { ctx.fillStyle = 'rgba(184,168,143,.8)'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('lantaarn over ' + Math.ceil(left) + ' s', CW - 10, 8); }
}
if (o.lightOff > 0) { ctx.fillStyle = 'rgba(226,184,74,.9)'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('zandloper: ' + Math.ceil(o.lightOff) + ' s geen lantaarn', CW - 10, 8); }
}
function schuifTap(px, py) {
const o = run.o, B = boardRect();
const x = Math.floor((px - B.ox) / B.ts), y = Math.floor((py - B.oy) / B.ts);
if (x < 0 || y < 0 || x >= o.n || y >= o.n) return;
const before = o.tiles.slice();
const ev = o.tap(y * o.n + x);
if (!ev) { buzz(10); return; }
run.tileFrom = {}; run.tileAnim = {};
ev.moved.forEach(m => { run.tileFrom[m.tile] = m.from; run.tileAnim[m.tile] = 1; });
void before;
sfx('slide');
if (ev.spotted) { sfx('alarm'); buzz([60, 40, 60]); say('Gezien! Wacht tot het donker is', true); }
run.moves = o.moves;
if (o.status === 'caught') return fail('Het alarm ging drie keer af.');
if (o.status === 'won') { run.wait = true; sfx('pick'); setTimeout(phaseWon, 500); }
}

/* ---------------- kluis */
function kluisTap() {
const o = run.o; if (o.status !== 'play' || run.wait) return;
const r = o.tap();
if (r === 'hit') { sfx('hit'); buzz(25); run.fx.hit = 1; if (o.status === 'won') { run.wait = true; setTimeout(phaseWon, 450); } }
else if (r === 'miss') { sfx('alarm'); buzz([60, 40, 60]); run.fx.miss = 1; say('Mis! Alarmlampje erbij', true); if (o.status === 'caught') fail('Drie keer mis: het alarm ging af.'); }
}

/* ---------------- gang */
function setHold(on) {
const b = document.querySelector('[data-hold="sneak"]'); if (b) b.classList.toggle('on', !!on);
if (run && run.mode === 'gang') { run.holding = !!on; if (!on) run.o.hold = false; }
}

/* ---------------- fases, winst en verlies */
function phaseWon() {
if (!run || run.over) return;
const o = run.o;
if (run.mode !== 'sluip') { run.time += o.t; run.alarms += run.mode === 'kluis' ? o.misses : o.spotted; if (run.mode === 'schuif') run.moves = o.moves; }
if (run.pi < run.phases.length - 1) {
  run.pi++; initPhase(); run.wait = false;
  if (run.daily && P.daily.hs && P.daily.hs.bezig && P.daily.hs.day === run.day) { P.daily.hs.fases = run.pi; save(); }
  $view.innerHTML = playHtml(); setupStage(); startLoop();
  banner('Fase ' + (run.pi + 1) + ': ' + MODE[run.mode].name, run.mode === 'kluis' ? 'Kraak de kluis' : run.mode === 'schuif' ? 'Zet het werk in elkaar' : '', 1600);
  sfx('tool');
  return;
}
win();
}
function win() {
run.over = true; stopLoop();
const l = run.l;
const res = { moves: run.mode === 'sluip' ? run.s.moves : run.moves, time: run.time, alarms: run.alarms, purse: run.mode === 'sluip' ? run.s.purse : false };
const got = K.starsFor(l, res);
sfx('win'); buzz([30, 40, 30, 40, 80]);
if (run.daily) {
  const dr = K.finishDaily(P, run.day);
  const s = K.dailyScore(l, Object.assign({ won: true }, res), run.used.length);
  const telt = !!(P.daily.hs && P.daily.hs.bezig && P.daily.hs.day === run.day);
  if (telt) hsAf(run.day, s, 'Level ' + l.n);
  save();
  sheet = { type: 'result', won: true, n: run.n, daily: true, dailyRes: dr, used: run.used.slice(), mask: 0, gotMask: 0, hs: { s, telt, eerste: (hsGemeld(run.day) || P.daily.hs || {}).s } };
} else {
  const before = K.starMask(P, run.n);
  const r = K.finishLevel(P, run.n, got, run.used);
  P.pending = (P.pending | 0) + r.picks;
  save();
  sheet = { type: 'result', won: true, n: run.n, before, mask: r.mask, gotMask: r.gotMask, newStars: r.newStars, bonus: r.bonus, firstWork: r.firstWork, used: run.used.slice() };
}
renderSheet();
}
function fail(why) {
if (!run || run.over) return;
run.over = true; stopLoop(); setHold(false);
sfx('lose');
let hs = null;
if (run.daily && P.daily.hs && P.daily.hs.bezig && P.daily.hs.day === run.day) {
  const s = hsAf(run.day, K.dailyScore(null, { won: false, fases: run.pi }), 'Gepakt');
  hs = { s, telt: true };
}
sheet = { type: 'result', won: false, n: run.n, why, used: run.used.slice(), daily: run.daily, hs };
renderSheet();
}
function leaveRun() { run = null; stopLoop(); hsOpen(); view = 'home'; sheet = null; render(); }

/* ================================================================ invoer */
let down = null;
function stageDown(e) {
if (!run || run.over || sheet) return;
const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
down = { x, y, t: performance.now() };
if (run.mode === 'kluis') { e.preventDefault(); kluisTap(); }
if (run.mode === 'gang') { e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); setHold(true); ac(); }
}
function stageUp(e) {
if (!run) return;
if (run.mode === 'gang') { setHold(false); return; }
if (!down || run.over || sheet) { down = null; return; }
const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
const dx = x - down.x, dy = y - down.y; down = null;
if (run.mode === 'schuif') { if (Math.hypot(dx, dy) < 30) schuifTap(x, y); else { const ax = Math.abs(dx) > Math.abs(dy); schuifSwipe(ax ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); } return; }
if (run.mode === 'sluip') {
  if (Math.hypot(dx, dy) >= 24) { gridMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); return; }
  // tik op een buurvakje
  const L = gridLayout(), g = run.g, cx = Math.floor((x - L.ox) / L.ts), cy = Math.floor((y - L.oy) / L.ts);
  const px = run.s.pos % g.w, py = (run.s.pos / g.w) | 0;
  if (cx === px && cy === py) gridMove('W');
  else if (Math.abs(cx - px) + Math.abs(cy - py) === 1) gridMove(cx > px ? 'R' : cx < px ? 'L' : cy > py ? 'D' : 'U');
}
}
// vegen bij de schuifpuzzel: de tegel naast het gat schuift die kant op
function schuifSwipe(d) {
const o = run.o, n = o.n, bx = o.blank % n, by = (o.blank / n) | 0;
const from = { R: [bx - 1, by], L: [bx + 1, by], D: [bx, by - 1], U: [bx, by + 1] }[d];
if (from[0] < 0 || from[1] < 0 || from[0] >= n || from[1] >= n) return;
const B = boardRect();
schuifTap(B.ox + from[0] * B.ts + B.ts / 2, B.oy + from[1] * B.ts + B.ts / 2);
}

document.addEventListener('pointerdown', e => {
const h = e.target.closest('[data-hold]'); if (!h || !run) return;
e.preventDefault(); ac();
if (h.dataset.hold === 'peek') { run.peek = true; h.classList.add('on'); }
if (h.dataset.hold === 'sneak') setHold(true);
});
const holdOff = e => {
if (!run) return;
const pk = document.querySelector('[data-hold="peek"]'); if (pk && run.peek) { run.peek = false; pk.classList.remove('on'); }
if (run.mode === 'gang' && run.holding && !(e.target.closest && e.target.closest('#stage'))) setHold(false);
};
document.addEventListener('pointerup', holdOff);
document.addEventListener('pointercancel', holdOff);
document.addEventListener('contextmenu', e => { if (view === 'play') e.preventDefault(); });

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { location.href = '../index.html'; return []; },
  home() { view = 'home'; render(); return []; },
  museum() { view = 'museum'; render(); window.scrollTo(0, 0); return []; },
  settings() { sheet = { type: 'settings' }; renderSheet(); return []; },
  close() { closeSheet(); return []; },
  level({ el }) { openLevel(+el.dataset.n, false); return []; },
  daily() { const dn = K.dailyLevel(P, today()); if (dn) openLevel(dn, true); return []; },
  carry(c) {
    const { el } = c;
    {
      const id = el.dataset.id, c = sheet.carry;
      if (c.includes(id)) c.splice(c.indexOf(id), 1);
      else if (c.length < K.MAX_CARRY && (P.tools[id] | 0) > 0) c.push(id);
      else if (c.length >= K.MAX_CARRY) { c.shift(); c.push(id); }
      renderSheet(); return [];
    }
  },
  start() { startRun(sheet.n, sheet.daily, sheet.carry || []); return []; },
  toolinfo({ el }) { sheet = { type: 'toolinfo', id: el.dataset.id }; renderSheet(); return []; },
  work({ el }) { sheet = { type: 'work', id: el.dataset.id }; renderSheet(); return []; },
  pickpending() { sheet = { type: 'pick' }; renderSheet(); return []; },
  pick({ el }) {
    if ((P.pending | 0) <= 0) return [];
    K.addTool(P, el.dataset.id, 1);
    P.pending--;
    save();
    sfx('tool');
    if (sheet && sheet.type === 'pick' && P.pending <= 0) { closeSheet(); render(); return []; }
    renderSheet();
    if (view === 'home' && sheet && sheet.type === 'pick') { const hv = homeHtml(); $view.innerHTML = hv; }
    return [];
  },
  welcomed() { P.seen = true; save(); closeSheet(); return []; },
  tog({ el }) {
    S[el.dataset.k] = !S[el.dataset.k];
    saveS();
    if (el.dataset.k === 'vibrate') buzz(30);
    if (el.dataset.k === 'sound') sfx('pick');
    renderSheet();
    return [];
  },
  reset() {
    if (!sheet.confirm) { sheet.confirm = true; renderSheet(); return []; }
    P = K.fixProgress(null);
    P.pending = 0;
    P.seen = true;
    save();
    closeSheet();
    render();
    return [];
  },
  pause() { if (run && !run.over) { sheet = { type: 'menu' }; renderSheet(); setHold(false); } return []; },
  restart() { const n = run.n, d = run.daily, c = run.carry.filter(id => (P.tools[id] | 0) > 0); run.over = true; startRun(n, d, c); return []; },
  quit() { leaveRun(); return []; },
  again() { const n = sheet.n, d = sheet.daily, c = run ? run.carry.filter(id => (P.tools[id] | 0) > 0) : []; startRun(n, d, c); return []; },
  next() { const n = sheet.n + 1; run = null; view = 'home'; sheet = null; render(); if (K.levelDef(n)) openLevel(n, false); return []; },
  tohome() { leaveRun(); return []; },
  mv({ el }) { gridMove(el.dataset.d); return []; },
  klik() { kluisTap(); return []; },
  use({ el }) {
    const id = el.dataset.id;
    if (!run || run.over) return [];
    if (run.mode === 'sluip') useGridTool(id);
      else if (run.mode === 'schuif' && id === 'zand') { if (spend('zand')) { run.o.useZand(); say('Zandloper: 20 s geen lantaarn', false, true); } }
      else if (run.mode === 'kluis') {
        if (id === 'sleutel' && spend('sleutel')) { run.o.useSleutel(); run.fx.hit = 1; if (run.o.status === 'won') { run.wait = true; setTimeout(phaseWon, 450); } }
        if (id === 'zand' && spend('zand')) run.o.useZand();
      } else if (run.mode === 'gang') {
        if (id === 'zand' && spend('zand')) { run.o.useZand(); say('Zandloper: lampen trager', false, true); }
        if (id === 'fluit' && spend('fluit')) { run.o.useFluit(); say('Fluitje: lampen 4 s uit', false, true); }
      }
    updateToolbar();
    return [];
  }
};

document.addEventListener('click', e => {
const el = e.target.closest('[data-a]'); if (!el) return;
const a = el.dataset.a;
if (a === 'scrim') { if (e.target !== el) return; if (sheet && (sheet.type === 'result' || sheet.type === 'welcome')) return; if (sheet && sheet.type === 'menu') { closeSheet(); return; } closeSheet(); return; }
ac();
const knopUit = window.W2Spel.knop(KNOP, a, { el });
if (knopUit) return knopUit[0];
});

document.addEventListener('keydown', e => {
if (!run || view !== 'play' || sheet || run.over) return;
const k = e.key;
const map = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' };
if (run.mode === 'sluip') { if (map[k]) { e.preventDefault(); gridMove(map[k]); } else if (k === ' ' || k === '.') { e.preventDefault(); gridMove('W'); } }
else if (run.mode === 'schuif' && map[k]) { e.preventDefault(); schuifSwipe(map[k]); }
else if (run.mode === 'kluis' && (k === ' ' || k === 'Enter')) { e.preventDefault(); if (!e.repeat) kluisTap(); }
else if (run.mode === 'gang' && (k === ' ' || k === 'ArrowRight')) { e.preventDefault(); setHold(true); }
});
document.addEventListener('keyup', e => { if (run && run.mode === 'gang' && (e.key === ' ' || e.key === 'ArrowRight')) setHold(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.over && view === 'play' && !sheet) { sheet = { type: 'menu' }; renderSheet(); setHold(false); } });

window.__w2back = function () {
if (sheet) {
  if (sheet.type === 'result') { if (P.pending > 0) return true; leaveRun(); return true; }
  if (sheet.type === 'welcome') return true;
  closeSheet(); return true;
}
if (view === 'play' && run && !run.over) { sheet = { type: 'menu' }; renderSheet(); setHold(false); return true; }
if (view !== 'home') { run = null; view = 'home'; render(); return true; }
return false;
};
if (!P.seen) sheet = { type: 'welcome' };
hsOpen();
render();
// Vanaf het blok Dagelijkse challenges: meteen de kraak van vandaag
if (location.hash === '#kraak') {
history.replaceState(null, '', location.pathname + location.search);
const dn = K.dailyLevel(P, today());
if (dn && P.seen) openLevel(dn, true);
}
// Vandaag al gespeeld op een ander toestel? De highscorelijst weet dat; haal() onthoudt je eigen uitslag.
if (HS() && heeftSpeler()) HS().haal('kunstkamer', today()).then(() => { if (hsVandaag() && !run && view === 'home') { if (sheet) renderSheet(); else render(); } }).catch(() => {});
// voor de browsertest
window.__kunstkamer = { get run() { return run; }, get P() { return P; }, get view() { return view; }, get sheet() { return sheet; }, gridMove, kluisTap, schuifTap, startRun, win, fail };
