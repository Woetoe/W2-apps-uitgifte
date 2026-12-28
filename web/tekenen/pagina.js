// tekenen: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const T = window.TEKEN, WRD = window.TR_WOORDEN, V = window.TRVerf;
const app = document.getElementById('app');
const GAME = 'tekenen';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const uid = window.W2Spel.uid;
const S = Object.assign({ tijd: 80, rondes: 1, niveau: 'normaal', legtuit: [], eigen: true, sound: true, vibrate: true, local: null }, store.get('tr-settings', {}));
const saveS = () => store.set('tr-settings', S);
const KIES_TIJD = 15000, UITSLAG_TIJD = 6500;

function eigenWoorden() {
  const mijn = String(store.get('tr-eigen', '') || '').split('\n');
  let lt = []; try { const d = JSON.parse(localStorage.getItem('legtuit-v1') || '{}'); lt = String(d.custom || '').split('\n'); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }
  return [...new Set(mijn.concat(lt).map(w => w.trim()).filter(Boolean))];
}
const woordenPot = () => T.pot({ niveau: S.niveau, legtuit: S.legtuit, eigen: S.eigen }, eigenWoorden());

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1 });
const sGoed = () => { tone(660, 0.12, 'triangle', 0.11); tone(990, 0.22, 'triangle', 0.11, 0.1); };
const sAnder = () => tone(880, 0.12, 'triangle', 0.07);
const sTik = () => tone(1200, 0.04, 'square', 0.03);
const sEind = () => { tone(523, 0.15, 'triangle', 0.12); tone(392, 0.3, 'triangle', 0.12, 0.14); };
const sWin = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.1)); };
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1900); }

// ------------------------------------------------------------------ de stand (alleen bij de host of bij één telefoon)
let M = null, view = 'home';
const ui = { sheet: null, deadline: 0, peek: false, pass: false, kleur: '#1d1d1f', tool: 'pen', dicht: false, dik: { pen: 8, stift: 40, spuit: 60, gum: 40 } };
function newMatch(mode, spelers) {
  const n = spelers.length;
  const volgorde = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
  return { v: 1, gid: uid(), mode, seq: 0, spelers, punten: spelers.map(() => 0), volgorde, beurt: -1, totaal: n * S.rondes, tijd: S.tijd * 1000, fase: 'start', r: null, gebruikt: [], chat: [], pot: woordenPot() };
}
const tekenaarVan = (m, b) => m.volgorde[b % m.volgorde.length];
function volgendeBeurt() {
  M.beurt++;
  if (M.beurt >= M.totaal) { M.fase = 'einde'; M.r = M.r ? Object.assign({}, M.r, { klaar: true }) : null; commit(); return; }
  const t = tekenaarVan(M, M.beurt);
  if (M.mode === 'net' && M.spelers[t].away) { // weg: overslaan
    return volgendeBeurt();
  }
  M.fase = 'kies';
  M.r = { tekenaar: t, keuzes: T.kies3(M.pot, M.gebruikt), woord: null, open: [], geraden: {}, eerste: null, kiesTot: Date.now() + KIES_TIJD, eindAt: 0, hintSeed: Math.floor(Math.random() * 1e9), tekenaarPunten: 0 };
  M.chat = [];
  inkReset();
  if (M.mode === 'local') ui.pass = true;
  commit();
}
function kiesWoord(i) {
  if (!M || M.fase !== 'kies') return;
  const w = M.r.keuzes[i] || M.r.keuzes[0];
  M.r.woord = w; M.gebruikt.push(w);
  M.fase = 'teken'; M.r.start = Date.now(); M.r.eindAt = Date.now() + M.tijd;
  commit();
}
function eindBeurt() {
  if (!M || M.fase !== 'teken') return;
  const r = M.r, raders = Object.keys(r.geraden).length;
  const mogelijk = M.spelers.filter((s, i) => i !== r.tekenaar && !s.away).length;
  r.tekenaarPunten = T.puntenTekenaar(raders, mogelijk > 0 && raders >= mogelijk);
  M.punten[r.tekenaar] += r.tekenaarPunten;
  M.fase = 'uitslag'; r.uitslagTot = Date.now() + UITSLAG_TIJD;
  commit();
}
const magRaden = p => Boolean(M) && M.fase === 'teken' && p !== M.r.tekenaar && M.r.geraden[p] == null;
/** Speler p raadde het: punten erbij. Geeft true als nu iedereen het heeft. */
function geraden(p) {
  const rest = Math.max(0, (M.r.eindAt - Date.now()) / M.tijd);
  const pt = T.puntenRader(rest, M.r.eerste == null);
  if (M.r.eerste == null) M.r.eerste = p;
  M.r.geraden[p] = pt; M.punten[p] += pt;
  M.chat.push({ p, s: 'goed' });
  const mogelijk = M.spelers.filter((s, i) => i !== M.r.tekenaar && !s.away).length;
  if (Object.keys(M.r.geraden).length >= mogelijk) return true;
  // tijd inkorten als de meesten het al hebben: minstens nog 20 seconden voor de rest
  if (M.r.eerste === p) M.r.eindAt = Math.min(M.r.eindAt, Date.now() + Math.max(20000, M.tijd * 0.4));
  return false;
}
function gok(p, tekst) {
  if (!magRaden(p)) return;
  const t = String(tekst || '').trim().slice(0, 40); if (!t) return;
  const uit = T.nakijken(t, M.r.woord);
  if (uit === 'goed') {
    if (geraden(p)) { commit(); setTimeout(eindBeurt, 900); return; }
  } else M.chat.push({ p, t, s: uit, alleen: uit === 'bijna' ? p : undefined });
  if (M.chat.length > 40) M.chat = M.chat.slice(-40);
  commit();
}
// klok van de host: hints, tijd op, automatisch kiezen en door naar de volgende beurt
/** Of dit toestel de klok van het spel bijhoudt (bij internet alleen wie het spel maakte). */
const houdtKlok = () => Boolean(M) && !(M.mode === 'net' && G.role !== 'host') && view === 'game';
/** Tijdens het tekenen: tijd om, of bij internet een letter extra als hint. */
function tekenKlok(nu) {
  if (nu >= M.r.eindAt) { if (M.mode === 'net') eindBeurt(); else lokaalNiemand(); return; }
  if (M.mode === 'net' && nieuweHint(nu)) return;
  tikTimer();
}
function nieuweHint(nu) {
  const n = T.aantalHints((nu - M.r.start) / M.tijd, M.r.woord);
  if (n <= M.r.open.length) return false;
  M.r.open = T.hintVolgorde(M.r.woord, M.r.hintSeed).slice(0, n); commit();
  return true;
}
setInterval(() => {
  if (!houdtKlok()) return;
  const nu = Date.now(), net = M.mode === 'net';
  if (M.fase === 'kies' && net && nu > M.r.kiesTot) kiesWoord(Math.floor(Math.random() * 3));
  else if (M.fase === 'teken') tekenKlok(nu);
  else if (M.fase === 'uitslag' && net && nu > M.r.uitslagTot) volgendeBeurt();
}, 250);

function commit() {
  M.seq++;
  if (M.mode === 'local') store.set('tr-game-local', M);
  if (M.mode === 'net' && G.role === 'host') G.publish(M);
  ontvang(M);
}
/** Wat speler p van de stand mag zien. */
/** Wat speler p van de beurt mag zien: geen woordkeuzes of woord van een ander, wel de resterende tijd. */
function verbergVoor(s, r, p) {
  const open = s.fase === 'uitslag' || s.fase === 'einde';
  if (s.fase === 'kies' && p !== r.tekenaar) r.keuzes = [];
  if (r.woord && !open && p !== r.tekenaar && r.geraden[p] == null) { r.mask = T.masker(r.woord, r.open); r.lengte = r.woord.length; r.woord = null; }
  r.rest = restTijd(s, r);
}
function restTijd(s, r) {
  if (s.fase === 'teken') return Math.max(0, r.eindAt - Date.now());
  return s.fase === 'kies' ? Math.max(0, r.kiesTot - Date.now()) : 0;
}
function kijk(m, p) {
  const s = JSON.parse(JSON.stringify(m));
  delete s.pot;
  if (s.r) verbergVoor(s, s.r, p);
  s.chat = s.chat.filter(c => c.alleen == null || c.alleen === p);
  return s;
}

// ------------------------------------------------------------------ meer telefoons
const G = window.W2Groep(GAME, {
  naam: 'Teken & Raad', max: 8,
  onChange: () => { if (view !== 'game') render(); },
  view: kijk,
  onAct(p, a) {
    if (!M || !a) return;
    if (a.k === 'kies' && M.fase === 'kies' && p === M.r.tekenaar) kiesWoord(a.i | 0);
    else if (a.k === 'gok') gok(p, a.t);
  },
  onMsg(p, m) {
    if (m.t === 'ink' && M && M.fase === 'teken' && p === M.r.tekenaar && m.b === M.beurt) { vel.ops(m.ops); G.broadcast({ t: 'ink', b: m.b, ops: m.ops }, p); }
  },
  onClientMsg(m) {
    if (m.t === 'ink' && L && m.b === L.beurt) vel.ops(m.ops);
    else if (m.t === 'inkall' && L && m.b === L.beurt) { if (m.eerste) inkReset(); vel.ops(m.ops); }
  },
  onAway(p) { if (M) { M.spelers[p].away = true; if (M.fase === 'teken' && M.r.tekenaar === p) eindBeurt(); else if (M.fase === 'kies' && M.r.tekenaar === p) volgendeBeurt(); else commit(); } },
  onBack(p) { if (M) { M.spelers[p].away = false; M.seq++; setTimeout(() => stuurInkAlles(p), 300); } },
  onState(s) { ontvang(s); }
});
function stuurInkAlles(p) {
  if (!M) return;
  // in stukken, onder de grens van 32 kB per bericht; ook een leeg vel even melden
  const stukken = V.berichten(vel.alles());
  (stukken.length ? stukken : [[]]).forEach((ops, n) => G.sendSeat(p, { t: 'inkall', b: M.beurt, ops, eerste: n === 0 }));
}
function hostStart() {
  M = newMatch('net', G.seats.map(s => ({ name: s.name, tok: s.tok })));
  view = 'game'; ui.sheet = null;
  G.start(M);
  volgendeBeurt();
}

// ------------------------------------------------------------------ wat dit toestel laat zien (L = mijn kijk op de stand)
let L = null;
function mijnPlek() { return L ? (L.mode === 'local' ? -1 : G.myIndex()) : -1; }
function ontvang(s) {
  const prev = L;
  L = s.mode === 'net' && G.role === 'host' ? kijk(s, G.hostPlek()) : s;
  view = 'game';
  zetDeadline();
  // geluiden en trillen bij veranderingen
  if (prev && prev.gid === L.gid) geluidenNa(prev);
  else if (L.mode === 'net') inkReset();
  if (L.fase === 'einde') telPotje();
  render();
}
/** Spel uit: kasteelpunten voor deze telefoon. Via internet heeft ieder zijn eigen telefoon: de meeste punten is winst.
    Op één telefoon telt het als gespeeld. Hetzelfde spel (gid) telt één keer. */
function telPotje() {
  if (!window.W2Potje || !/^[a-z0-9]{8,24}$/.test(L.gid || '')) return;
  const u = L.mode === 'local' ? 'g' : L.spelers.length >= 2 && mijnPlek() >= 0 ? T.uitslag(L.punten, mijnPlek()) : null;
  if (u) W2Potje.klaar('tekenen', u, { id: L.gid });
}
function zetDeadline() {
  if (L.r) ui.deadline = Date.now() + (L.r.rest != null ? L.r.rest : (L.fase === 'teken' ? L.r.eindAt - Date.now() : 0));
  if (L.mode === 'local' && L.fase === 'teken') ui.deadline = L.r.eindAt;
}
/** Geluiden en trillen bij wat er veranderde: nieuwe beurt, geraden, bijna, einde. */
function geluidenNa(prev) {
  if (prev.beurt !== L.beurt) nieuweBeurt();
  if (L.r && prev.r && prev.beurt === L.beurt) geradenGeluid(prev);
  if (prev.fase === 'teken' && L.fase === 'uitslag') sEind();
  if (prev.fase !== 'einde' && L.fase === 'einde') sWin();
}
function nieuweBeurt() {
  ui.peek = false;
  if (L.mode === 'net') inkReset();
  if (L.r && L.r.tekenaar === mijnPlek()) buzz([30, 50, 30]);
}
function geradenGeluid(prev) {
  const me = mijnPlek();
  const nieuw = Object.keys(L.r.geraden).filter(k => prev.r.geraden[k] == null);
  if (nieuw.includes(String(me))) { sGoed(); buzz([30, 30, 60]); }
  else if (nieuw.length) sAnder();
  const bijna = L.chat.filter(c => c.s === 'bijna').length > prev.chat.filter(c => c.s === 'bijna').length;
  if (bijna) toast('Bijna!');
}

// ------------------------------------------------------------------ tekenen op het doek
const cv = document.createElement('canvas');
const vel = V.maakVel(cv, () => document.createElement('canvas'));
// cur = de streep of vorm onder je vinger; weg = teruggenomen strepen; gewist = het vel van vóór Alles wissen
let cur = null, wacht = [], flushT = 0, weg = [], gewist = null;
function inkReset() { cur = null; wacht = []; weg = []; gewist = null; vel.nieuw(); }
const magTekenen = () => view === 'vrij' || Boolean(L && L.fase === 'teken' && L.r && (L.mode === 'local' ? !ui.pass : L.r.tekenaar === mijnPlek()));
const VORMEN = ['lijn', 'vierkant', 'rond'];
const isVorm = () => VORMEN.includes(ui.tool);
/** Bij welke dikte het gereedschap hoort: vormen gebruiken die van de pen. */
const dikVan = () => (ui.dik[ui.tool] ? ui.tool : 'pen');
function punt(e) {
  const r = cv.getBoundingClientRect(), k = v => Math.max(0, Math.min(V.MAAT, Math.round(v * V.MAAT)));
  return [k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)];
}
/** Hoe een nieuwe streep eruitziet met het gekozen gereedschap. */
function streekSoort() {
  const o = { c: ui.tool === 'gum' ? V.PAPIER : ui.kleur, w: ui.dik[dikVan()] };
  if (ui.tool === 'stift') o.a = 0.4;
  if (ui.tool === 'spuit') o.s = 1;
  if (ui.dicht && (ui.tool === 'vierkant' || ui.tool === 'rond')) o.v = 1;
  return o;
}
/** Bewerking op het eigen vel en naar de anderen. */
function bewerk(ops) { vel.ops(ops); wacht.push(...ops); flush(); }
function nieuweStreek() { weg = []; gewist = null; }
function vulHier(p) {
  if (vel.kleurOp(p[0], p[1]) === ui.kleur) return;
  nieuweStreek();
  bewerk([{ i: uid(), k: 'vul', c: ui.kleur, w: 30, p }]);
  buzz(15);
}
function pakKleur(p) { ui.kleur = vel.kleurOp(p[0], p[1]); ui.tool = ui.vorige || 'pen'; render(); }
cv.addEventListener('pointerdown', e => {
  if (!magTekenen() || cur || e.button > 0) return;
  e.preventDefault();
  const p = punt(e);
  if (ui.tool === 'vul') { vulHier(p); return; }
  if (ui.tool === 'pipet') { pakKleur(p); return; }
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* oude WebView: niet erg */ }
  cur = { id: uid(), pid: e.pointerId, st: streekSoort(), van: p, laatst: p, vorm: isVorm() ? ui.tool : '' };
  if (cur.vorm) return;
  nieuweStreek();
  streepErbij(p);
});
function streepErbij(p) {
  const o = Object.assign({ i: cur.id }, cur.st, { p });
  vel.ops([o]);
  const last = wacht[wacht.length - 1];
  if (last && last.i === cur.id) last.p = last.p.concat(p); else wacht.push(o);
  if (!flushT) flushT = setTimeout(flush, 70);
}
const ver = (a, b, min) => Math.hypot(a[0] - b[0], a[1] - b[1]) >= min;
cv.addEventListener('pointermove', e => {
  if (!cur || e.pointerId !== cur.pid) return;
  if (cur.vorm) { cur.tot = punt(e); vel.proef(Object.assign({}, cur.st, { p: V.vorm(cur.vorm, cur.van, cur.tot) })); return; }
  const alle = e.getCoalescedEvents ? e.getCoalescedEvents() : [], pts = [];
  for (const q of alle.length ? alle : [e]) { const p = punt(q); if (ver(p, cur.laatst, 2)) { pts.push(...p); cur.laatst = p; } }
  if (pts.length) streepErbij(pts);
});
function stop(e) {
  if (!cur || e.pointerId !== cur.pid) return;
  const c = cur; cur = null;
  if (!c.vorm) { flush(); return; }
  vel.proef(null);
  if (e.type === 'pointerup' && c.tot && ver(c.tot, c.van, 5) && magTekenen()) {
    nieuweStreek();
    bewerk([Object.assign({ i: c.id }, c.st, { p: V.vorm(c.vorm, c.van, c.tot) })]);
  }
}
cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
function flush() {
  clearTimeout(flushT); flushT = 0;
  const ops = wacht; wacht = [];
  if (!ops.length) return;
  if (view === 'vrij') { vrijStraks(); return; }
  if (!L || L.mode !== 'net') return;
  for (const stuk of V.berichten(ops)) {
    if (G.role === 'host') G.broadcast({ t: 'ink', b: L.beurt, ops: stuk });
    else G.sendHost({ t: 'ink', b: L.beurt, ops: stuk });
  }
}
/** Eén stap terug; vlak na Alles wissen komt het hele vel terug. */
function stapTerug() {
  if (!magTekenen() || cur) return;
  if (!vel.aantal() && gewist) { const g = gewist; gewist = null; bewerk(g); return; }
  const l = vel.laatste();
  if (l) { weg.push(l); bewerk([{ k: 'terug' }]); }
}
function stapVooruit() { if (magTekenen() && !cur && weg.length) bewerk(weg.pop()); }
function allesWissen() {
  if (!magTekenen() || cur || !vel.aantal()) return;
  gewist = vel.alles(); weg = [];
  bewerk([{ k: 'wis' }]);
  toast('Gewist. Met Terug haal je het terug.');
}

// ------------------------------------------------------------------ vrij tekenen (zonder klok, alleen op dit toestel)
const VRIJ_MAX = 400000;
let vrijT = 0;
function vrijStraks() { clearTimeout(vrijT); vrijT = setTimeout(vrijBewaar, 600); }
function vrijBewaar() {
  clearTimeout(vrijT);
  if (view !== 'vrij') return;
  const alles = vel.alles();
  if (JSON.stringify(alles).length <= VRIJ_MAX) { store.set('tr-vrij', alles); return; }
  if (!ui.vol) toast('Deze tekening is erg groot. Bewaar hem als foto, dan raak je niets kwijt.');
  ui.vol = true;
}
function vrijOpen() { view = 'vrij'; ui.vol = false; inkReset(); vel.ops(store.get('tr-vrij', [])); }
async function vrijFoto() {
  const d = new Date(), naam = `Tekening ${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')}.png`;
  const uit = await W2D.saveAs(naam, 'image/png', cv.toDataURL('image/png').split(',')[1]);
  if (uit === 'ok') toast('Bewaard');
}

// ------------------------------------------------------------------ één telefoon
function lokaalRaad(p) {
  if (!M || M.fase !== 'teken') return;
  const rest = Math.max(0, (M.r.eindAt - Date.now()) / M.tijd);
  const pt = T.puntenRader(rest, true);
  M.r.geraden[p] = pt; M.punten[p] += pt; M.r.eerste = p;
  M.r.tekenaarPunten = 50; M.punten[M.r.tekenaar] += 50;
  M.fase = 'uitslag'; sGoed(); buzz([30, 30, 60]);
  commit();
}
function lokaalNiemand() { if (!M || M.fase !== 'teken') return; M.fase = 'uitslag'; M.r.tekenaarPunten = 0; sEind(); commit(); }

// ------------------------------------------------------------------ schermen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8"/></svg>',
  join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
  one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>',
  undo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  redo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
  pen: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.5 6.5l4 4"/></svg>',
  stift: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 11l7-7 4 4-7 7z"/><path d="M9 11l-2 5 1 1 5-2"/><path d="M3 21h13" stroke-width="3.5" opacity=".6"/></svg>',
  spuit: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="10" y="10" width="9" height="11" rx="1.5"/><path d="M12 10V6h5v4"/><path d="M7 6h.01M3.5 4h.01M3.5 8h.01M7 10h.01M4 12h.01" stroke-width="2.6"/></svg>',
  vul: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M10 3l9 9-7.5 7.5a2 2 0 0 1-2.8 0L3.5 14.3a2 2 0 0 1 0-2.8L11 4"/><path d="M4 13h14"/><path d="M21 16c1.3 2 1.3 4 0 4s-1.3-2 0-4z" fill="currentColor"/></svg>',
  pipet: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 7l5 5M14 9l-9 9v2h2l9-9M14 5l2-2a2.5 2.5 0 0 1 4 4l-2 2"/></svg>',
  lijn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 19L19 5"/></svg>',
  vierkant: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12"/></svg>',
  rond: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="12" rx="9" ry="7"/></svg>',
  gum: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 4l6 6-9 9H6l-3-3z"/><path d="M9 9l6 6"/></svg>'
};
const GEREEDSCHAP = [['pen', 'Pen'], ['stift', 'Stift'], ['spuit', 'Spuitbus'], ['gum', 'Gum'], ['vul', 'Opvullen'], ['lijn', 'Lijn'], ['vierkant', 'Vierkant'], ['rond', 'Rond']];
// het palet: per rij van licht naar donker
const PALET = ['#ffffff', '#d5d8dd', '#9aa0aa', '#5b616b', '#1d1d1f', '#ffd6d9', '#ff9aa2', '#e5484d', '#a81e2d', '#5e0f1a', '#ffe3c2', '#ffbe7a', '#ff9a3c', '#d96a00', '#8a3f00',
  '#fff3b0', '#ffe066', '#f5c518', '#c79a00', '#7a5c00', '#d3f5df', '#8be0ad', '#2fbf71', '#17804a', '#0b4a2a', '#d0eaff', '#86c5ff', '#2f80ed', '#1a4fa8', '#0d2a5e',
  '#e6dcff', '#b9a1ff', '#8b5cf6', '#5a2fc2', '#321a70', '#ffd9f0', '#ff9ad5', '#e84aa8', '#a3206f', '#5c0f3e', '#f7dfc9', '#e3b48c', '#b97f52', '#8b5a2b', '#4a2c12'];
const KLEUREN = ['#1d1d1f', '#e5484d', '#ff9a3c', '#f5c518', '#2fbf71', '#2f80ed', '#8b5cf6', '#8b5a2b'];
function vHome() {
  const n = woordenPot().length;
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Teken &amp; Raad</h1><p class="muted" style="margin-top:8px">Eén tekent, de rest raadt. Hoe sneller, hoe meer punten.</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="10" width="80" height="80" rx="10" fill="#fffdf7"/><path d="M20 70c10-30 22-40 30-22s16 10 24-14" fill="none" stroke="#2f80ed" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="34" r="8" fill="none" stroke="#e5484d" stroke-width="4"/>
        <g transform="rotate(40 70 60)"><rect x="62" y="20" width="14" height="58" rx="3" fill="#ff9a3c"/><path d="M62 78h14l-7 14z" fill="#f2d2a9"/><path d="M66.5 87h5l-2.5 5z" fill="#333"/><rect x="62" y="20" width="14" height="8" fill="#e5484d"/></g></svg></div>
    <div class="choices">
      <button class="choice" data-a="host" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>${G.available() ? 'Iedereen raadt op zijn eigen telefoon, 2 tot 8 spelers' : 'Werkt alleen in de app of met internet'}</span></span></button>
      <button class="choice" data-a="join" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>Bij iemand die een spel maakte</span></span></button>
      <button class="choice" data-a="vrij"><span class="ic">${IC.pen}</span><span><b>Vrij tekenen</b><span>Zonder klok en zonder woord, bewaren als foto kan ook</span></span></button>
      <button class="choice" data-a="local"><span class="ic">${IC.one}</span><span><b>Op één telefoon</b><span>De tekenaar houdt de telefoon vast, de rest roept</span></span></button>
      <p class="muted" style="font-size:14px;text-align:center">${n} woorden in de pot · ${S.tijd} seconden per tekening <button class="btn quiet sm" data-a="settings" style="margin-left:6px">Aanpassen</button></p>
    </div></div>`;
}
function vHost() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Teken &amp; Raad</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div><h1 style="font-size:34px">Spel maken</h1>
    ${G.hostHTML({ min: 2 })}
    <p class="muted" style="font-size:14px">${S.rondes === 1 ? 'Iedereen tekent één keer' : 'Iedereen tekent ' + S.rondes + ' keer'} · ${S.tijd} seconden · ${woordenPot().length} woorden</p>
    <button class="btn" data-a="hoststart" ${G.seats.length >= 2 ? '' : 'disabled'}>Beginnen</button></div>`;
}
function vJoin() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Teken &amp; Raad</button></div><h1 style="font-size:34px">Meedoen</h1>${G.joinHTML()}</div>`;
}
function vLocalSetup() {
  const P = S.local || (S.local = [G.myName() || 'Speler 1', 'Speler 2', 'Speler 3']);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Teken &amp; Raad</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div><h1 style="font-size:34px">Wie doen er mee?</h1>
    <div class="players">${P.map((p, i) => `<div class="prow"><input data-in="pname" data-i="${i}" value="${esc(p)}" maxlength="14">${P.length > 2 ? `<button data-a="pdel" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`).join('')}</div>
    <button class="btn quiet" data-a="padd" ${P.length >= 10 ? 'disabled' : ''}>+ Speler</button>
    <p class="muted" style="font-size:14px">Om de beurt tekent iemand; wie het raadt roept het hardop. De tekenaar tikt aan wie het eerst goed had.</p>
    <button class="btn" data-a="startlocal">Beginnen</button></div>`;
}
function chips() {
  return `<div class="chips">${L.spelers.map(chip).join('')}</div>`;
}
/** Eén speler bovenaan: tekent (✎), heeft het geraden, is weg, en de punten. */
function chip(s, i) {
  const r = L.r, tekent = Boolean(r) && r.tekenaar === i && L.fase !== 'einde';
  const ok = Boolean(r) && r.geraden[i] != null && L.fase === 'teken';
  return `<span class="chip${tekent ? ' drawer' : ''}${ok ? ' ok' : ''}${s.away ? ' away' : ''}"><i style="background:${G.kleur(i)}">${tekent ? '✎' : i + 1}</i>${esc(s.name)}${i === mijnPlek() ? ' (jij)' : ''} · ${L.punten[i]}</span>`;
}
/** Op één telefoon: het woord pas na een tik laten zien (de anderen kijken mee). */
function kijkWoord(r) {
  return `<div class="peek">${ui.peek ? `Je tekent: <b>${esc(r.woord)}</b>` : `<button class="btn quiet sm" data-a="peek">Tik om je woord te zien</button>`}</div>`;
}
function woordHTML() {
  const r = L.r;
  if (!r) return '';
  if (L.fase === 'uitslag' || L.fase === 'einde') return `<div class="word open">${esc(r.woord || '')}</div>`;
  if (L.fase !== 'teken') return '<div class="word"></div>';
  if (L.mode === 'local') return kijkWoord(r);
  if (r.woord) return `<div class="word open">${r.tekenaar === mijnPlek() ? 'Teken: ' : ''}${esc(r.woord)}</div>`;
  return `<div class="word">${(r.mask || []).map(maskerLetter).join('')}</div>`;
}
/** Eén letter van het woord dat je raadt: open (vast), spatie, of nog dicht. */
function maskerLetter(m) {
  if (!m.vast) return `<span>${esc(m.c)}</span>`;
  return m.c === ' ' ? '<span class="sp"></span>' : `<span class="vast">${esc(m.c)}</span>`;
}
function timerHTML() {
  if (L.fase !== 'teken' && L.fase !== 'kies') return '<div class="timer" style="visibility:hidden"><i></i></div>';
  const tot = L.fase === 'kies' ? KIES_TIJD : L.tijd, rest = Math.max(0, ui.deadline - Date.now());
  return `<div class="timer${rest < 10000 && L.fase === 'teken' ? ' laag' : ''}" id="timer"><i style="width:${Math.min(100, 100 * rest / tot)}%"></i></div>`;
}
function tikTimer() {
  const el = document.getElementById('timer'); if (!el || !L) return;
  const tot = L.fase === 'kies' ? KIES_TIJD : L.tijd, rest = Math.max(0, ui.deadline - Date.now());
  el.firstChild.style.width = Math.min(100, 100 * rest / tot) + '%';
  el.classList.toggle('laag', rest < 10000 && L.fase === 'teken');
  const sec = document.getElementById('secs'); if (sec) sec.textContent = Math.ceil(rest / 1000);
  if (L.fase === 'teken' && rest < 5500 && rest > 0 && Math.ceil(rest / 1000) !== ui.lastSec) { ui.lastSec = Math.ceil(rest / 1000); sTik(); }
}
setInterval(() => { if (view === 'game' && L && (!M || L.mode === 'net')) tikTimer(); }, 250);
/** Over het tekenvel: woord kiezen, het woord en de punten van de beurt, of de eindstand. */
const OVERLAY = { kies: () => kiesOverlay(), uitslag: () => uitslagOverlay(), einde: () => eindeOverlay() };
function overlay() {
  return Object.prototype.hasOwnProperty.call(OVERLAY, L.fase) ? OVERLAY[L.fase]() : '';
}
function kiesOverlay() {
  const r = L.r, me = mijnPlek();
  if (L.mode === 'local') return `<div class="over"><h2>${esc(L.spelers[r.tekenaar].name)}, kies je woord</h2><p class="muted">Niet hardop zeggen!</p><div class="picks">${r.keuzes.map((w, i) => `<button class="btn" data-a="kies" data-i="${i}">${esc(w)}</button>`).join('')}</div></div>`;
  if (r.tekenaar === me) return `<div class="over"><h2>Kies wat je tekent</h2><div class="picks">${r.keuzes.map((w, i) => `<button class="btn" data-a="kies" data-i="${i}">${esc(w)}</button>`).join('')}</div><p class="muted">Anders kiest de app er zelf een.</p></div>`;
  return `<div class="over"><h2>${esc(L.spelers[r.tekenaar].name)} kiest een woord…</h2><p class="muted">Beurt ${L.beurt + 1} van ${L.totaal}</p></div>`;
}
function uitslagOverlay() {
  const r = L.r;
  const raders = Object.keys(r.geraden).map(Number).sort((a, b) => r.geraden[b] - r.geraden[a]);
  return `<div class="over"><p class="muted">Het woord was</p><h2>${esc(r.woord)}</h2>
    <div class="rank" style="max-width:320px">${raders.map(i => `<div><span>${esc(L.spelers[i].name)}</span><span>+${r.geraden[i]}</span></div>`).join('') || '<p class="muted">Niemand had het.</p>'}
    ${r.tekenaarPunten ? `<div><span>${esc(L.spelers[r.tekenaar].name)} <small>tekende</small></span><span>+${r.tekenaarPunten}</span></div>` : ''}</div>
    ${L.mode === 'local' ? '<button class="btn" data-a="volgende">Volgende</button>' : `<p class="muted">${L.beurt + 1 < L.totaal ? 'Zo meteen de volgende tekening…' : 'Even de eindstand…'}</p>${G.role === 'host' ? '<button class="btn quiet sm" data-a="volgende">Nu verder</button>' : ''}`}</div>`;
}
function eindeOverlay() {
  const T2 = L.punten.map((p, i) => ({ i, p })).sort((a, b) => b.p - a.p);
  return `<div class="over"><h2>${esc(L.spelers[T2[0].i].name)} wint!</h2><div class="rank" style="max-width:320px">${T2.map((x, n) => `<div class="${n === 0 ? 'w' : ''}"><span>${n + 1}. ${esc(L.spelers[x.i].name)}</span><span>${x.p}</span></div>`).join('')}</div>
    ${L.mode === 'local' || G.role === 'host' ? '<button class="btn" data-a="again">Nog een spel</button>' : '<p class="muted">Wie het spel maakte, kan opnieuw beginnen.</p>'}</div>`;
}
/** Het gereedschap, de kleuren en de dikte (alleen voor wie tekent). */
function toolsBlok(tekenaar) {
  if (!tekenaar) return '';
  const eigen = !KLEUREN.includes(ui.kleur);
  return `<div class="tools">
    <div class="trij">${GEREEDSCHAP.map(([k, n]) => `<button class="sz" data-a="tool" data-t="${k}" aria-pressed="${ui.tool === k}" aria-label="${n}">${IC[k]}</button>`).join('')}</div>
    <div class="trij">${KLEUREN.map(c => `<button class="sw" style="background:${c}" data-a="kleur" data-c="${c}" aria-pressed="${ui.kleur === c}" aria-label="Kleur"></button>`).join('')}<button class="sw meer" ${eigen ? `style="background:${ui.kleur}"` : ''} data-a="palet" aria-pressed="${eigen}" aria-label="Meer kleuren">${eigen ? '' : '+'}</button></div>
    <div class="trij onder">${dikteHTML()}<button class="sz" data-a="terug" aria-label="Terug">${IC.undo}</button><button class="sz" data-a="opnieuw" aria-label="Opnieuw">${IC.redo}</button><button class="sz" data-a="wis" aria-label="Alles wissen">${IC.trash}</button></div></div>`;
}
/** De schuif voor de dikte met een voorbeeld op ware grootte; bij opvullen en de pipet een korte uitleg. */
function dikteHTML() {
  if (ui.tool === 'vul') return '<span class="uitleg">Tik in een vlak om het te vullen</span>';
  if (ui.tool === 'pipet') return '<span class="uitleg">Tik op een kleur in je tekening</span>';
  const dicht = ui.tool === 'vierkant' || ui.tool === 'rond' ? `<button class="sz dicht" data-a="dicht" aria-pressed="${ui.dicht}">Dicht</button>` : '';
  return `${dicht}<span class="dvb" id="dvb">${dikStip()}</span><input type="range" class="dik" data-in="dik" min="2" max="120" value="${ui.dik[dikVan()]}" aria-label="Dikte">`;
}
function dikStip() {
  const px = Math.max(2, ui.dik[dikVan()] * (cv.clientWidth || 340) / V.MAAT);
  return `<i style="width:${px}px;height:${px}px;background:${ui.tool === 'gum' ? V.PAPIER : ui.kleur}"></i>`;
}
function vVrij() {
  return `<div class="wrap game"><div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Vrij tekenen</b>Je tekening blijft staan</div><button class="btn quiet sm" data-a="foto">Bewaar foto</button></div>
    <div id="cvh"></div>${toolsBlok(true)}</div>`;
}
const tintKleur = () => {
  const [h, l] = ui.mix || [210, 50], a = 0.85 * Math.min(l / 100, 1 - l / 100);
  return '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
};
function sheetPalet() {
  const [h, l] = ui.mix || [210, 50];
  return `<div class="sheet-head"><h2>Kleuren</h2>${close('Sluiten')}</div>
    <div class="palet">${PALET.map(c => `<button class="sw" style="background:${c}" data-a="kleur" data-c="${c}" aria-pressed="${ui.kleur === c}" aria-label="Kleur"></button>`).join('')}</div>
    <div class="group"><span class="t">Zelf mengen</span><input type="range" class="dik tint" data-in="tint" min="0" max="359" value="${h}" aria-label="Tint"><input type="range" class="dik" data-in="licht" min="5" max="95" value="${l}" aria-label="Donker of licht">
      <button class="btn mengsel" id="mengsel" data-a="mengsel" style="background:${tintKleur()};color:${l > 55 ? '#111' : '#fff'}">Deze kleur gebruiken</button></div>
    <button class="btn quiet" data-a="pipet">Kleur uit je tekening pakken</button>`;
}
/** Bij internet: wat de anderen raden. */
function chatBlok() {
  return L.mode === 'net' ? `<div class="chat" id="chat">${L.chat.slice(-12).map(c => c.s === 'goed' ? `<div class="goed">✔ ${esc(L.spelers[c.p].name)} heeft het geraden!</div>` : c.s === 'bijna' ? `<div class="bijna">${esc(c.t)} is bijna goed!</div>` : `<div><b style="color:${G.kleur(c.p)}">${esc(L.spelers[c.p].name)}</b>${esc(c.t)}</div>`).join('')}</div>` : '';
}
/** Het vak om te raden. */
function guessBlok(ikRaad) {
  return ikRaad && !window.W2TV ? `<form class="guess" data-form="gok"><input id="gok" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Wat is het?" enterkeyhint="send"><button class="btn" type="submit">Raad</button></form>` : '';
}
/** Op één telefoon: wie raadde het als eerste? */
function localBlok(r) {
  return L.mode === 'local' && L.fase === 'teken' ? `<p class="muted" style="text-align:center;font-size:14px;margin:0">Wie raadde het als eerste?</p><div class="who">${L.spelers.map((s, i) => i === r.tekenaar ? '' : `<button class="btn quiet" data-a="lraad" data-i="${i}">${esc(s.name)}</button>`).join('')}<button class="btn quiet" data-a="lniemand">Niemand</button></div>` : '';
}
/** Bij internet: hoeveel tijd er nog is, of dat je het al geraden hebt. */
function statusBlok(r, me) {
  return L.mode === 'net' && L.fase === 'teken' ? (r.tekenaar === me ? `<p class="muted" style="text-align:center;margin:0;font-size:14px">Teken! Nog <b id="secs">${Math.ceil(Math.max(0, ui.deadline - Date.now()) / 1000)}</b> s · ${Object.keys(r.geraden).length} geraden</p>` : r.geraden[me] != null ? `<p style="text-align:center;margin:0;color:var(--good);font-weight:700">Goed! +${r.geraden[me]}. Kijk mee tot de rest het heeft.</p>` : '') : '';
}
function vGame() {
  if (L.mode === 'local' && ui.pass && L.fase === 'kies') {
    const t = L.r.tekenaar;
    return `<div class="wrap">${bar()}<div class="pass"><h2>Geef de telefoon aan ${esc(L.spelers[t].name)}</h2><p class="muted">Die gaat tekenen. De rest mag het scherm niet zien tot er gekozen is.</p><button class="btn" data-a="unpass" style="min-width:220px">Ik ben ${esc(L.spelers[t].name)}</button></div></div>`;
  }
  const r = L.r, me = mijnPlek();
  const tekenaar = magTekenen();
  const ikRaad = L.mode === 'net' && L.fase === 'teken' && r && r.tekenaar !== me && r.geraden[me] == null;
  const tools = toolsBlok(tekenaar);
  const chat = chatBlok();
  const guess = guessBlok(ikRaad);
  const local = localBlok(r);
  const status = statusBlok(r, me);
  return `<div class="wrap game">${bar()}${G.lostHTML()}${chips()}${woordHTML()}${timerHTML()}
    <div id="cvh">${overlay()}</div>${status}${tools}${guess}${local}${chat}</div>`;
}
function bar() {
  return `<div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Teken &amp; Raad</b>Tekening ${Math.min(L.totaal, L.beurt + 1)} van ${L.totaal}</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>`;
}
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</div>`; }
function tog(key, title, d) { return `<div class="row"><div><b>${title}</b>${d ? `<div class="d">${d}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  const eigen = eigenWoorden().length;
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t">Tijd per tekening</span>${segBtns('tijd', [[60, '60 s'], [80, '80 s'], [100, '100 s'], [120, '120 s']])}</div>
    <div class="group"><span class="t">Hoe vaak tekent iedereen?</span>${segBtns('rondes', [[1, '1×'], [2, '2×'], [3, '3×']])}</div>
    <div class="group"><span class="t">Tekenwoorden</span>${segBtns('niveau', [['', 'Uit'], ['makkelijk', 'Makkelijk'], ['normaal', 'Normaal'], ['moeilijk', 'Moeilijk'], ['gemengd', 'Alles']])}</div>
    <div class="group"><span class="t">Uit Leg 't Uit</span><div class="cats">${Object.entries(WRD.LEGTUIT_NAMEN).map(([id, n]) => `<button data-a="cat" data-c="${id}" aria-pressed="${S.legtuit.includes(id)}">${n}</button>`).join('')}</div></div>
    <div class="group">${tog('eigen', 'Eigen woorden', eigen ? eigen + ' woorden (ook die van Leg \'t Uit)' : 'Nog geen eigen woorden')}<button class="btn quiet" data-a="eigenwoorden">Eigen woorden bewerken</button></div>
    <p class="note">${woordenPot().length} woorden in de pot. Bij meer telefoons gelden de instellingen van wie het spel maakt.</p>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>`;
}
function sheetEigen() {
  return `<div class="sheet-head"><h2>Eigen woorden</h2>${close('Bewaren')}</div>
    <p class="note">Eén woord per regel, bijvoorbeeld grapjes uit je eigen groep. De eigen woorden van Leg 't Uit doen ook mee.</p>
    <textarea data-in="eigen" placeholder="bijv.&#10;Wouters judopak&#10;de kroeg van Vincent">${esc(store.get('tr-eigen', ''))}</textarea>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rules">Hoe werkt het?</button>
    ${L && L.mode === 'local' ? '<button class="btn quiet" data-a="skip">Deze tekening overslaan</button>' : ''}
    ${G.role === 'host' && L && L.fase === 'teken' ? '<button class="btn quiet" data-a="skip">Tekening nu afsluiten</button>' : ''}
    <button class="btn quiet" data-a="leave">Stoppen</button></div>`;
}
function sheetRules() {
  return `<div class="sheet-head"><h2>Hoe werkt het?</h2>${close('Sluiten')}</div>
    <p>Om de beurt tekent iemand. De tekenaar kiest uit drie woorden en heeft ${S.tijd} seconden. De rest typt wat ze denken dat het is.</p>
    <p><b>Punten:</b> wie het raadt krijgt 50 tot 150 punten, meer naarmate er nog meer tijd over is, en wie het als eerste heeft krijgt 20 extra. De tekenaar krijgt 30 per speler die het raadt, en 30 extra als iedereen het had.</p>
    <p>Na de helft van de tijd verschijnt er een letter als hint, na driekwart nog een. Typ je er bijna naast, dan zie je dat alleen zelf. Meervoud of verkleinwoord telt ook als goed.</p>
    <p><b>Op één telefoon:</b> de tekenaar houdt de telefoon vast en tikt aan wie het als eerste hardop goed had.</p>
    ${window.W2Potje ? '<p><b>Kasteelpunten:</b> elk uitgespeeld spel telt als gespeeld potje voor Royal Lounge Castle. Speel je via internet en heb jij de meeste punten, dan telt het als winst.</p>' : ''}`;
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !L || !L.r || !['kies', 'teken'].includes(L.fase) || G.lostHost) return null;
  const p = L.r.tekenaar, een = L.mode === 'local', kies = L.fase === 'kies';
  return { p, ik: een ? null : mijnPlek(), naam: L.spelers[p].name, mensen: true, stil: een && ui.pass, spel: L.gid,
    doe: kies ? 'kies een woord' : 'teken!', wacht: kies ? 'kiest een woord' : 'tekent, raad mee!' };
}
/** Zolang je een schuif vasthoudt niet hertekenen (anders glipt hij uit je vingers), daarna alsnog. */
let schuift = false, later = false;
app.addEventListener('pointerdown', e => { if (e.target.type === 'range') schuift = true; });
for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, () => { schuift = false; if (later) render(); });

// ------------------------------------------------------------------ alles op één scherm
/** Het spelscherm precies zo hoog als wat er zichtbaar is, ook met het toetsenbord open. Het vel krimpt mee. */
function pasScherm() {
  const vv = window.visualViewport, h = Math.round(vv ? vv.height : window.innerHeight);
  const w = app.querySelector('.wrap.game'), b = document.getElementById('cvh');
  if (!w) return;
  // onder de balk "wie is aan de beurt"; die schuift mee als het toetsenbord de pagina omhoog duwt
  const balk = document.querySelector('.w2b:not([hidden])'), bh = balk ? balk.offsetHeight : 0, van = Math.round(vv ? vv.offsetTop : 0);
  if (balk) balk.style.transform = van ? 'translateY(' + van + 'px)' : '';
  w.style.top = van + bh + 'px'; w.style.height = h - bh + 'px';
  w.classList.toggle('krap', h < 480);
  if (!b) return;
  b.style.setProperty('--vel', '0px');
  b.style.flexBasis = b.clientWidth + 'px';
  b.style.setProperty('--vel', Math.floor(Math.min(b.clientWidth, b.clientHeight)) + 'px');
}
/** Toetsenbord open of dicht: passend maken en de laatste gok in beeld houden. */
function schermAnders() { pasScherm(); const c = document.getElementById('chat'); if (c) c.scrollTop = c.scrollHeight; }
if (window.visualViewport) for (const ev of ['resize', 'scroll']) visualViewport.addEventListener(ev, schermAnders);
window.addEventListener('resize', schermAnders);

function render() {
  if (schuift) { later = true; return; }
  later = false;
  // het tekenvel en het invulveld blijven bestaan tussen het tekenen door
  const inp = document.getElementById('gok'), val = inp ? inp.value : '', foc = inp && document.activeElement === inp;
  const fi = invoerFocus();
  const ch = document.getElementById('chat'), chatOnder = !ch || ch.scrollTop + ch.clientHeight >= ch.scrollHeight - 4;
  app.innerHTML = scherm() + bladHTML();
  const h = document.getElementById('cvh');
  if (h) h.insertBefore(cv, h.firstChild);
  window.W2Beurt.toon(beurtNu());
  pasScherm();
  const ni = document.getElementById('gok');
  if (ni) { ni.value = val; if (foc) ni.focus(); }
  const nc = document.getElementById('chat'); if (nc && chatOnder) nc.scrollTop = nc.scrollHeight;
  if (fi) focusTerug(fi);
}
/** Het invoervak met de focus (niet het vak voor eigen woorden), om na het tekenen terug te zetten. */
function invoerFocus() {
  const f = document.activeElement;
  if (!(f && f.dataset && (f.dataset.in || f.dataset.gpIn) && f.dataset.in !== 'eigen')) return null;
  return [f.dataset.in || f.dataset.gpIn, f.dataset.i, f.selectionStart];
}
function focusTerug(fi) {
  const el = app.querySelector(`[data-in="${fi[0]}"]${fi[1] != null ? `[data-i="${fi[1]}"]` : ''},[data-gp-in="${fi[0]}"]`);
  if (!el) return;
  el.focus(); try { el.setSelectionRange(fi[2], fi[2]); } catch (e) { /* oude WebView: niet erg */ }
}
const SCHERMEN = { vrij: () => vVrij(), host: () => vHost(), join: () => vJoin(), localsetup: () => vLocalSetup() };
function scherm() {
  if (view === 'game' && L) return vGame();
  return Object.prototype.hasOwnProperty.call(SCHERMEN, view) ? SCHERMEN[view]() : vHome();
}
const BLADEN = { settings: () => sheetSettings(), menu: () => sheetMenu(), rules: () => sheetRules(), eigen: () => sheetEigen(), palet: () => sheetPalet() };
function bladHTML() {
  if (!ui.sheet || !Object.prototype.hasOwnProperty.call(BLADEN, ui.sheet)) return '';
  return `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${BLADEN[ui.sheet]()}</div></div>`;
}
function startLocal() {
  const sp = S.local.map((n, i) => ({ name: (n || '').trim() || 'Speler ' + (i + 1) }));
  M = newMatch('local', sp); view = 'game'; ui.sheet = null;
  volgendeBeurt();
}
function goHome() { vrijBewaar(); if (G.role) G.leave(); view = 'home'; ui.sheet = null; M = null; L = null; inkReset(); }

app.addEventListener('submit', e => {
  e.preventDefault();
  const i = document.getElementById('gok'); if (!i) return;
  const t = i.value.trim(); if (!t) return;
  i.value = '';
  G.act({ k: 'gok', t });
});
/** Een andere kleur; had je de gum of de pipet, dan pak je de pen. */
function kiesKleur(c) {
  ui.kleur = c; ui.sheet = null;
  if (ui.tool === 'gum' || ui.tool === 'pipet') ui.tool = 'pen';
}
/** Schuiven voor dikte en kleur: alleen het voorbeeld bijwerken. */
const SCHUIF = {
  dik(v) { ui.dik[dikVan()] = v; const d = document.getElementById('dvb'); if (d) d.innerHTML = dikStip(); },
  tint(v) { ui.mix = [v, (ui.mix || [210, 50])[1]]; toonMengsel(); },
  licht(v) { ui.mix = [(ui.mix || [210, 50])[0], v]; toonMengsel(); },
};
function toonMengsel() {
  const m = document.getElementById('mengsel'); if (!m) return;
  m.style.background = tintKleur(); m.style.color = ui.mix[1] > 55 ? '#111' : '#fff';
}
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  menu() { ui.sheet = 'menu'; },
  rules() { ui.sheet = 'rules'; },
  eigenwoorden() { ui.sheet = 'eigen'; },
  close() { ui.sheet = ui.sheet === 'eigen' ? 'settings' : null; },
  set({ el }) { S[el.dataset.k] = el.dataset.k === 'niveau' ? el.dataset.v : +el.dataset.v; saveS(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  cat(c) {
    const { el } = c;
    { const c = el.dataset.c, i = S.legtuit.indexOf(c); if (i >= 0) S.legtuit.splice(i, 1); else S.legtuit.push(c); saveS(); return; }
  },
  host() {
    if (woordenPot().length < 6) { ui.sheet = 'settings'; toast('Kies eerst woorden'); return; }
    view = 'host';
    G.openHost(window.W2TV ? null : { name: G.myName() || 'Jij' });   // de tv is het grote doek en raadt niet mee
    return [];
  },
  join() { view = 'join'; G.openJoin(); return []; },
  hoststart() { hostStart(); return []; },
  local() { view = 'localsetup'; },
  padd() { S.local.push('Speler ' + (S.local.length + 1)); saveS(); },
  pdel({ el }) { S.local.splice(+el.dataset.i, 1); saveS(); },
  startlocal() { if (woordenPot().length < 6) { ui.sheet = 'settings'; toast('Kies eerst woorden'); return; } startLocal(); return []; },
  unpass() { ui.pass = false; },
  kies({ el }) {
    if (L.mode === 'local') { kiesWoord(+el.dataset.i); ui.peek = true; setTimeout(() => { ui.peek = false; render(); }, 4000); } else G.act({ k: 'kies', i: +el.dataset.i });
    return [];
  },
  peek() { ui.peek = true; setTimeout(() => { ui.peek = false; render(); }, 3000); },
  vrij() { vrijOpen(); },
  foto() { vrijFoto(); return []; },
  tool({ el }) { ui.tool = el.dataset.t; },
  dicht() { ui.dicht = !ui.dicht; },
  palet() { ui.sheet = 'palet'; },
  kleur({ el }) { kiesKleur(el.dataset.c); },
  mengsel() { kiesKleur(tintKleur()); },
  pipet() { ui.vorige = ui.tool === 'pipet' ? 'pen' : ui.tool === 'gum' ? 'pen' : ui.tool; ui.tool = 'pipet'; ui.sheet = null; },
  terug() { stapTerug(); return []; },
  opnieuw() { stapVooruit(); return []; },
  wis() { allesWissen(); return []; },
  lraad({ el }) { lokaalRaad(+el.dataset.i); return []; },
  lniemand() { lokaalNiemand(); return []; },
  volgende() { ui.sheet = null; if (M) volgendeBeurt(); return []; },
  skip() {
    ui.sheet = null;
    if (M && M.mode === 'local') { if (M.fase === 'teken') lokaalNiemand(); else volgendeBeurt(); } else if (M) eindBeurt();
    return [];
  },
  again() {
    ui.sheet = null;
    if (L.mode === 'local') { startLocal(); return []; }
    if (G.role === 'host') { M = newMatch('net', M.spelers.map(s => Object.assign({}, s))); volgendeBeurt(); }
    return [];
  },
  leave() { goHome(); }
};

window.W2Spel.groepKlik(app, { G, ui, render, KNOP });
app.addEventListener('input', e => {
  if (G.handleInput(e)) return;
  if (e.target.type === 'range') { SCHUIF[e.target.dataset.in](+e.target.value); return; }
  if (e.target.dataset.in === 'pname') { S.local[+e.target.dataset.i] = e.target.value; saveS(); }
  if (e.target.dataset.in === 'eigen') store.set('tr-eigen', e.target.value);
});
window.addEventListener('pagehide', vrijBewaar);
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = ui.sheet === 'eigen' ? 'settings' : null; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
