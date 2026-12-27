// kudde: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const K = window.KUDDE;
const app = document.getElementById('app');
const GAME = 'kudde';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const uid = window.W2Spel.uid;
const S = Object.assign({ level: 'normal', cpus: 1, eind: 'rondes', rondes: 5, kind: false, hulp: false, sound: true, vibrate: true, local: null }, store.get('kd-settings', {}));
const saveS = () => store.set('kd-settings', S);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const GKEY = m => 'kd-game-' + m;
const best = store.get('kd-best', { gespeeld: 0, gewonnen: 0, besteRonde: null });
const KLEUR = ['#ffd24a', '#7cc8ff', '#ff7ad9', '#7fe0b0', '#b38cff', '#ffad7a'];

let M = null, view = 'home';
const ui = { sheet: null, mode: null, staf: null, passOk: -1, flashN: -1, busy: false, eindGezien: -1 };

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, aanzet: 0.008 });
const sKaart = () => { tone(900, 0.04, 'triangle', 0.06); tone(1300, 0.05, 'triangle', 0.05, 0.03); };
const sTover = () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.12, 'sine', 0.07, i * 0.05)); };
const sKudde = () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.08)); };
const sWin = () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.12)); };
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t, cls) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast ' + (cls || ''); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }

// ------------------------------------------------------------------ kaarten tekenen
function lijfKleur(v) {
  if (v <= 6) return '#ffffff';
  return { 7: '#f1e2cf', 8: '#e4e6c8' }[v] || '#cfcfcf';
}
function hoornSVG(v) {
  if (v === 9) return '<path d="M60 52 L70 16 L76 50 Z" fill="#c98a4b" stroke="#8a5a2b" stroke-width="1.5"/><path d="M63 40l9-6M65 32l7-5M61 46l13-6" stroke="#8a5a2b" stroke-width="1.4"/><circle cx="68" cy="52" r="7" fill="#ffb6d6"/><path d="M60 54 q8 4 16 0" stroke="#c4c4c4" stroke-width="3" fill="none"/>';
  return `<path d="M58 51 L73 14 L68 53 Z" fill="${v === 0 ? '#fff3b0' : '#ffd24a'}" stroke="#c9961a" stroke-width="1.2"/><path d="M61 44l8-3M63 36l7-3M66 28l5-2" stroke="#c9961a" stroke-width="1.3"/>`;
}
function oogSVG(v) {
  return v <= 4 ? '<path d="M66 59 Q70 54 74 59" stroke="#2a1640" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : v <= 6 ? '<circle cx="70" cy="58" r="3.6" fill="#2a1640"/><circle cx="71.2" cy="56.8" r="1.2" fill="#fff"/>'
    : '<circle cx="70" cy="59" r="3.4" fill="#2a1640"/><path d="M65 55 L75 57" stroke="#2a1640" stroke-width="2.4" stroke-linecap="round"/>';
}
/** Versiering per kaart: sterretjes, blosjes, vliegjes, modder en een baard. */
function extraSVG(v) {
  return (v <= 2 ? '<path d="M20 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff8c8"/><path d="M84 96l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fff8c8"/>' : '')
    + (v <= 4 ? '<circle cx="76" cy="67" r="4" fill="#ff9fc9" opacity=".7"/>' : '')
    + (v === 8 ? '<path d="M18 40q4-6 0-12M24 44q4-6 0-12" stroke="#7d8a2a" stroke-width="2" fill="none"/><circle cx="86" cy="40" r="2" fill="#333"/><ellipse cx="84" cy="38" rx="2.4" ry="1.4" fill="#fff" opacity=".8"/><circle cx="20" cy="70" r="2" fill="#333"/><ellipse cx="22" cy="68" rx="2.4" ry="1.4" fill="#fff" opacity=".8"/>' : '')
    + (v === 7 ? '<circle cx="40" cy="104" r="5" fill="#7a5532" opacity=".7"/><circle cx="52" cy="98" r="3.5" fill="#7a5532" opacity=".6"/><circle cx="80" cy="74" r="3" fill="#7a5532" opacity=".6"/>' : '')
    + (v === 9 ? '<path d="M80 76 q2 12 -4 16 q-2-8 -2-14z" fill="#e8e8e8" stroke="#9a9a9a" stroke-width="1"/>' : '');
}
function hoofd(v) {
  const lijf = lijfKleur(v);
  const manen = K.KAARTEN[v].kleur, lijn = v >= 7 ? '#5a4a3a' : '#5b3b7a';
  const hoorn = hoornSVG(v), oog = oogSVG(v), extra = extraSVG(v);
  return `<path d="M54 50 C43 50 34 58 33 69 C27 73 25 83 29 90 C23 96 24 107 28 113 L37 120 C34 104 36 88 42 76 C46 66 52 58 61 52 Z" fill="${manen}"/>
    <path d="M28 120 C26 97 30 80 40 68 C46 60 52 54 60 50 C68 46 78 48 84 56 L90 66 C93 71 90 76 84 76 L75 75 C70 78 66 85 64 93 C62 103 64 112 66 120 Z" fill="${lijf}" stroke="${lijn}" stroke-width="1.6"/>
    <path d="M50 55 C42 60 38 70 38 82 C32 90 33 102 36 110" stroke="${manen}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M52 55 L47 38 L59 49 Z" fill="${lijf}" stroke="${lijn}" stroke-width="1.4"/>
    ${hoorn}${oog}<circle cx="86" cy="68" r="1.6" fill="${lijn}"/>${extra}`;
}
function kaartSVG(c) {
  if (c == null) return achterkant();
  const k = K.KAARTEN[c];
  if (K.isGetal(c)) {
    const bg = c === 0 ? '#fff4c2' : c >= 7 ? '#e9e2d8' : '#fbf5ff';
    const inkt = c >= 7 ? '#5a4632' : '#4a2a74';
    return `<svg viewBox="0 0 100 140"><defs><linearGradient id="kg${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${k.kleur}" stop-opacity=".55"/></linearGradient></defs>
      <rect x="2" y="2" width="96" height="136" rx="10" fill="url(#kg${c})" stroke="${k.kleur}" stroke-width="3"/>
      <g transform="translate(4 6)">${hoofd(c)}</g>
      <text x="11" y="31" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="30" fill="${inkt}">${c}</text>
      <text x="89" y="131" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="14" fill="${inkt}" text-anchor="end">${c}</text></svg>`;
  }
  const kunst = c === K.BOL
    ? `<rect x="2" y="2" width="96" height="136" rx="10" fill="#10224a" stroke="${k.kleur}" stroke-width="3"/>
       <circle cx="50" cy="64" r="28" fill="url(#bolg)" stroke="#bff1ff" stroke-width="2"/><ellipse cx="41" cy="54" rx="8" ry="5" fill="#fff" opacity=".6"/>
       <path d="M38 66 q12-10 24 0 q-12 10-24 0z" fill="#fff"/><circle cx="50" cy="66" r="5" fill="#5d3cff"/><path d="M30 96 h40 l-6-8 h-28z" fill="#c9a2ff"/>
       <defs><radialGradient id="bolg" cx=".4" cy=".35"><stop offset="0" stop-color="#e6fbff"/><stop offset="1" stop-color="#5aa9ff"/></radialGradient></defs>`
    : c === K.STAF
    ? `<rect x="2" y="2" width="96" height="136" rx="10" fill="#4a1040" stroke="${k.kleur}" stroke-width="3"/>
       <path d="M28 104 L64 50" stroke="#2a0820" stroke-width="9" stroke-linecap="round"/><path d="M28 104 L64 50" stroke="#ffe7f6" stroke-width="5" stroke-linecap="round"/>
       <path d="M68 28 l5 11 12 2 -9 8 2 12 -10-6 -10 6 2-12 -9-8 12-2z" fill="#ffd24a" stroke="#fff" stroke-width="1.5"/>
       <path d="M22 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM80 84l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#ff9fe0"/>`
    : `<rect x="2" y="2" width="96" height="136" rx="10" fill="#bfe8ff" stroke="${k.kleur}" stroke-width="3"/>
       ${['#ff5d7a', '#ffad4a', '#ffe14a', '#5fe08a', '#5aa9ff', '#a77bff'].map((f, i) => `<path d="M${16 + i * 4} 80 a${34 - i * 4} ${34 - i * 4} 0 0 1 ${68 - i * 8} 0" stroke="${f}" stroke-width="4" fill="none"/>`).join('')}
       ${['#ff5d7a', '#ffe14a', '#5aa9ff'].map((f, i) => `<path d="M${30 + i * 4} 104 a${20 - i * 4} ${20 - i * 4} 0 0 1 ${40 - i * 8} 0" stroke="${f}" stroke-width="4" fill="none"/>`).join('')}
       <ellipse cx="20" cy="82" rx="10" ry="6" fill="#fff"/><ellipse cx="80" cy="82" rx="10" ry="6" fill="#fff"/>
       <text x="50" y="128" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="22" fill="#2a1d6a" text-anchor="middle">2×</text>`;
  const kort = c === K.BOL ? 'KIJK' : c === K.STAF ? 'RUIL' : 'TREK';
  return `<svg viewBox="0 0 100 140">${kunst}<text x="50" y="22" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="13" fill="#fff" text-anchor="middle" letter-spacing="1.5">${kort}</text></svg>`;
}
function achterkant() {
  return `<svg viewBox="0 0 100 140"><defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b2a9e"/><stop offset="1" stop-color="#2a1260"/></linearGradient></defs>
    <rect x="2" y="2" width="96" height="136" rx="10" fill="url(#ag)" stroke="#c9a2ff" stroke-width="3"/>
    <rect x="9" y="9" width="82" height="122" rx="6" fill="none" stroke="#ffffff40" stroke-width="1.5" stroke-dasharray="3 4"/>
    <path d="M50 30 L58 92 L42 92 Z" fill="#ffd24a" stroke="#fff3b0" stroke-width="1.5"/><path d="M45 78l11-4M46 66l9-3M48 54l6-2" stroke="#c9961a" stroke-width="1.6"/>
    <path d="M22 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM78 104l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM76 34l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5zM24 106l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#ff9fe0"/>
    <path d="M30 104 q20 14 40 0" stroke="#ff9fe0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}

// ------------------------------------------------------------------ wie is wie
const humans = () => M ? M.spelers.map((s, i) => s.type === 'human' ? i : -1).filter(i => i >= 0) : [];
const isCpu = p => M.spelers[p].type === 'cpu' || (M.mode === 'net' && M.spelers[p].away && G.role === 'host');
/** Welke mens moet nu iets doen op dit toestel (-1: niemand). */
function actor() {
  if (!M || !M.R || M.over) return -1;
  const R = M.R;
  if (M.mode === 'net') return netActor(R);
  if (R.fase === 'kijk') return kijkActor(R);
  if (R.fase === 'spel' && !isCpu(R.beurt)) return M.mode === 'cpu' ? (R.beurt === 0 ? 0 : -1) : R.beurt;
  return -1;
}
function netActor(R) {
  const me = G.myIndex();
  if (R.fase === 'kijk') return R.klaar[me] ? -1 : me;
  return R.fase === 'spel' && R.beurt === me ? me : -1;
}
/** Wie moet er nog naar zijn kaarten kijken (in het begin van de ronde)? */
function kijkActor(R) {
  if (M.mode === 'cpu') return R.klaar[0] ? -1 : 0;
  return humans().find(p => !R.klaar[p]) ?? -1;
}
const meerMensen = () => M && M.mode === 'local' && humans().length > 1;
function kijker() {
  if (!M) return -1;
  if (M.mode === 'net') return G.myIndex();
  if (M.mode === 'cpu') return 0;
  const h = humans();
  if (h.length === 1) return h[0];
  const a = actor();
  return a >= 0 && ui.passOk === a ? a : -1;
}
const moetDoorgeven = () => meerMensen() && actor() >= 0 && ui.passOk !== actor();
const aanZet = () => M && M.R && !M.over && M.R.fase === 'spel' && M.R.beurt === kijker() && !isCpu(M.R.beurt);

// ------------------------------------------------------------------ zetten
function newMatch(mode, spelers) {
  const m = K.nieuwSpel(spelers, { eind: S.eind, rondes: S.rondes, kind: S.kind });
  m.gid = uid(); m.mode = mode; m.seq = 0;
  K.nieuweRonde(m, Math.random);
  return m;
}
function commit() {
  M.seq++;
  if (M.mode !== 'net') store.set(GKEY(M.mode), M);
  if (M.mode === 'net' && G.role === 'host') G.publish(M);
  render(); schedule();
}
function apply(p, a) {
  if (!M) return false;
  const voor = momentopname(M);
  if (!K.doe(M, p, a, Math.random)) return false;
  gevolgen(voor);
  commit();
  return true;
}
const lkey = m => m.R && m.R.laatste ? m.ronde + ':' + m.R.laatste.n + ':' + m.R.laatste.k : '';
const momentopname = m => ({ fase: m.R.fase, klop: m.R.klop, over: m.over, n: m.R.zetten, lk: lkey(m), hand: !!m.R.hand, ronde: m.ronde });
const TOVER = ['staf', 'bol', 'regenboog'];
/** Geluid (en melding) bij wat er net gebeurde: kudde geroepen, toverkaart of gewone kaart. */
function geluidNa(voor, R) {
  if (R.klop >= 0 && voor.klop < 0 && voor.ronde === M.ronde) { sKudde(); buzz([40, 40, 40, 40, 120]); toast(M.spelers[R.klop].name + ' roept Eenhoornkudde!', 'regenboog'); }
  else if (lkey(M) && lkey(M) !== voor.lk) {
    if (TOVER.includes(R.laatste.k)) sTover(); else sKaart();
  } else if (R.hand && !voor.hand) sKaart();
}
function gevolgen(voor) {
  const R = M.R;
  geluidNa(voor, R);
  if (voor.fase !== 'eind' && R.fase === 'eind') { ui.sheet = 'ronde'; eind(); }
  if (voor.fase === 'eind' && R.fase !== 'eind') { ui.sheet = null; ui.passOk = -1; }
  if (R.beurt === kijker() && R.fase === 'spel' && voor.n !== R.zetten) buzz(25);
}
function eind() {
  const me = kijker() >= 0 ? kijker() : (M.mode === 'local' ? -1 : 0);
  const pt = M.R.uitslag && M.R.uitslag.punten;
  if (pt) humans().forEach(p => { if ((M.mode === 'local' || p === me) && pt[p] != null) best.besteRonde = best.besteRonde == null ? pt[p] : Math.min(best.besteRonde, pt[p]); });
  if (M.over) {
    best.gespeeld++;
    if (M.mode !== 'local' && me >= 0 && M.winnaars.includes(me)) best.gewonnen++;
    sWin();
  }
  store.set('kd-best', best);
}
function myAct(a) {
  const p = M.R.fase === 'kijk' ? actor() : M.R.beurt;
  if (M.R.fase !== 'eind' && (p < 0 || (M.R.fase === 'spel' && !aanZet()))) return;
  if (M.mode === 'net' && G.role === 'join') { G.act(Object.assign({ gid: M.gid, seq: M.seq }, a)); return; }
  apply(M.R.fase === 'eind' ? 0 : p, a);
}

// ------------------------------------------------------------------ computer
let cpuTimer = null;
function schedule() {
  if (!computerMag()) return;
  const R = M.R;
  if (R.fase === 'kijk') return cpuKijkt(R);
  if (R.fase === 'eind') return cpuVerder();
  if (!isCpu(R.beurt)) return;
  ui.busy = true;
  const gid = M.gid, seq = M.seq, p = R.beurt;
  clearTimeout(cpuTimer);
  cpuTimer = setTimeout(() => {
    ui.busy = false;
    if (!cpuNog(gid, seq, p)) return;
    const a = K.cpuZet(M, p, Math.random);
    if (!a || !apply(p, a)) apply(p, noodZet(M.R));
  }, cpuWacht(M.R));
}
/** Mag dit toestel nu voor de computer spelen? (Bij internet alleen wie het spel maakte.) */
function computerMag() {
  if (!M || !M.R || view !== 'game' || M.over || ui.busy) return false;
  return !(M.mode === 'net' && G.role !== 'host');
}
function cpuKijkt(R) {
  const c = M.spelers.findIndex((s, p) => !R.klaar[p] && isCpu(p));
  if (c >= 0) { K.doe(M, c, { k: 'gezien' }); commit(); }
}
/** Alleen computers aan tafel: na de uitslag vanzelf door naar de volgende ronde. */
function cpuVerder() {
  if (humans().length) return;
  ui.busy = true;
  cpuTimer = setTimeout(() => { ui.busy = false; if (M && M.R.fase === 'eind') apply(0, { k: 'verder' }); }, 2500);
}
const cpuNog = (gid, seq, p) => M && M.gid === gid && M.seq === seq && M.R.beurt === p && M.R.fase === 'spel';
/** Als de computer niets weet: terugleggen, afleggen, klaar met kijken of trekken. */
function noodZet(R) {
  if (R.hand) return R.hand.van === 'aflg' ? { k: 'terug' } : { k: 'weg' };
  return R.toon ? { k: 'klaar' } : { k: 'trek' };
}
function cpuWacht(R) {
  if (R.hand) return 900;
  return R.toon ? 700 : 750;
}

// ------------------------------------------------------------------ meer telefoons
const G = window.W2Groep(GAME, {
  naam: 'Eenhoornkudde', max: 6,
  view: (s, plek) => K.zicht(s, plek),
  onChange: () => render(),
  onAct(p, a) {
    if (!M || !a || a.gid !== M.gid) { if (M) G.publish(M); return; }
    if (!apply(a.k === 'verder' ? 0 : p, a)) G.publish(M);
  },
  onAway(p) { if (M) { M.spelers[p].away = true; commit(); } },
  onBack(p) { if (M) { M.spelers[p].away = false; M.seq++; G.publish(M); } },
  onState(s) {
    const prev = M;
    M = s; view = 'game'; ui.busy = false;
    if (prev && prev.gid === M.gid && prev.R && M.R) {
      gevolgen(momentopname(prev));
    } else { ui.sheet = M.R && M.R.fase === 'eind' ? 'ronde' : null; ui.mode = null; ui.staf = null; }
    render();
  }
});
function hostStart() {
  const sp = G.seats.map(s => ({ name: s.name, type: s.type, level: s.level || S.level, tok: s.tok }));
  M = newMatch('net', sp);
  view = 'game'; ui.sheet = null; ui.mode = null; ui.staf = null;
  G.start(M); commit();
}

// ------------------------------------------------------------------ schermen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>',
  host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8"/></svg>',
  join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>'
};
const eindTekst = () => S.eind === 'honderd' ? 'tot 100 punten' : S.rondes + ' rondes';
function vHome() {
  const cpu = store.get(GKEY('cpu'), null), loc = store.get(GKEY('local'), null);
  const going = g => g && !g.over && g.gid && g.R;
  const res = (g, m) => going(g) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="${m}">Doorgaan · ronde ${g.ronde}</button><button class="btn quiet" data-a="new" data-m="${m}">Nieuw</button></div>` : '';
  const why = G.available() ? 'Tot 6 telefoons; lege plekken kan de computer spelen' : 'Werkt alleen in de app of met internet';
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Eenhoorn&shy;kudde</h1><p class="muted" style="margin-top:8px">Vier dichte kaarten, je kent er maar twee. Wie heeft de mooiste kudde?</p></div>
      <div class="fan" aria-hidden="true"><span style="position:absolute;left:0;top:18px;transform:rotate(-14deg)">${kaartSVG(0)}</span><span style="position:absolute;left:30px;top:6px;transform:rotate(-2deg)">${kaartSVG(K.STAF)}</span><span style="position:absolute;left:60px;top:16px;transform:rotate(12deg)">${kaartSVG(9)}</span></div></div>
    <div class="choices">
      ${window.W2Potje ? window.W2Potje.regel('kudde') : ''}
      <button class="choice" data-a="${going(cpu) ? 'resume' : 'new'}" data-m="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${S.cpus === 1 ? 'Eén computer' : S.cpus + ' computers'} · ${LEVELS[S.level].toLowerCase()} · ${eindTekst()}</span></span></button>
      ${res(cpu, 'cpu')}
      <button class="choice" data-a="${going(loc) ? 'resume' : 'local'}" data-m="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>2 tot 6 spelers, telefoon doorgeven</span></span></button>
      ${res(loc, 'local')}
      <button class="choice" data-a="host" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>${why}</span></span></button>
      <button class="choice" data-a="join" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>Bij iemand die een spel maakte</span></span></button>
      <button class="btn quiet" data-a="rules">Spelregels</button>
      ${best.gespeeld ? `<p class="muted" style="text-align:center;font-size:14px">${best.gespeeld} gespeeld · ${best.gewonnen} gewonnen${best.besteRonde != null ? ' · beste ronde: <b>' + best.besteRonde + '</b>' : ''}</p>` : ''}
    </div></div>`;
}
function vLocalSetup() {
  const L = S.local || (S.local = [{ name: G.myName() || 'Speler 1', type: 'human' }, { name: 'Speler 2', type: 'human' }]);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Eenhoornkudde</button></div><h1 style="font-size:34px">Wie doen er mee?</h1>
    <div class="players">${L.map((p, i) => `<div class="prow">${p.type === 'cpu' ? `<b style="flex:1">Computer · ${LEVELS[p.level || S.level].toLowerCase()}</b><button data-a="lvl" data-i="${i}">Niveau</button>` : `<input data-in="pname" data-i="${i}" value="${esc(p.name)}" maxlength="14">`}${L.length > 2 ? `<button data-a="pdel" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="padd" ${L.length >= 6 ? 'disabled' : ''}>+ Speler</button><button class="btn quiet" data-a="pcpu" ${L.length >= 6 ? 'disabled' : ''}>+ Computer</button></div>
    <p class="muted" style="font-size:14px">Je geeft de telefoon steeds door; niemand ziet de kaarten van een ander. Spel: ${eindTekst()}${S.kind ? ', kindervariant' : ''} (tandwiel op het beginscherm).</p>
    <button class="btn" data-a="startlocal">Beginnen</button></div>`;
}
function vHost() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Eenhoornkudde</button></div><h1 style="font-size:34px">Spel maken</h1>
    ${G.hostHTML({ seatNote: (s) => s.type === 'cpu' ? 'computer · ' + LEVELS[s.level || S.level].toLowerCase() : s.host ? 'jij' : 'doet mee' })}
    <button class="btn quiet" data-a="addcpu" ${G.seats.length >= 6 ? 'disabled' : ''}>+ Computer erbij</button>
    <button class="btn" data-a="hoststart" ${G.seats.length >= 2 ? '' : 'disabled'}>Beginnen</button>
    <p class="muted" style="font-size:14px">Iedereen ziet alleen zijn eigen kaarten. Spel: ${eindTekst()}${S.kind ? ', kindervariant' : ''}.</p></div>`;
}
function vJoin() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Eenhoornkudde</button></div><h1 style="font-size:34px">Meedoen</h1>${G.joinHTML()}</div>`;
}
function vPass() {
  const a = actor(), R = M.R;
  const recent = R.fase === 'spel' ? R.log.slice(-Math.max(2, M.spelers.length)) : [];
  return `<div class="wrap"><div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Ronde ${M.ronde}</b>${M.spelers.length} spelers</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    <div class="pass"><div style="width:90px">${achterkant()}</div><h2>Geef de telefoon aan ${esc(M.spelers[a].name)}</h2>
    <p class="muted">${R.fase === 'kijk' ? 'Je mag je twee buitenste kaarten bekijken. Niet spieken, de rest!' : 'Jij bent aan de beurt.'}</p>
    ${recent.length ? `<div class="log" style="width:100%;text-align:left">${recent.map(l => `<div><b>${esc(M.spelers[l.p].name)}</b> ${esc(l.t)}</div>`).join('')}</div>` : ''}
    <button class="btn" data-a="pass" style="min-width:220px">Ik ben ${esc(M.spelers[a].name)}</button></div></div>`;
}
const kaartKlas = opts => (opts.kies ? ' kies' : '') + (opts.sel ? ' sel' : '');
function kaartKnop(Z, p, i, opts) {
  const R = Z.R, me = kijker();
  const c = R.rij[p] ? R.rij[p][i] : null;
  const hulp = c == null ? hulpTeken(R, me, p, i) : '';
  const flash = isNieuw(R, p, i) ? ' flash' : '';
  const cls = kaartKlas(opts) + flash + (c != null && R.fase === 'eind' ? ' open' : '');
  return `<button class="kaart${cls}" data-a="${opts.a || 'kaart'}" data-p="${p}" data-i="${i}" aria-label="Kaart ${i + 1}${kaartNaam(c)}" ${opts.kies || opts.a ? '' : 'tabindex="-1"'}>${kaartSVG(c)}${hulp}</button>`;
}
/** Met hulp aan: wat je van een dichte kaart nog weet (getal, of ✦ voor een toverkaart). */
function hulpTeken(R, me, p, i) {
  const ken = me >= 0 ? R.kennis[me] && R.kennis[me][p + ':' + i] : undefined;
  if (!S.hulp || ken === undefined) return '';
  return `<span class="hulp${K.isKracht(ken) ? ' k' : ''}">${K.isGetal(ken) ? ken : '✦'}</span>`;
}
/** Is kaart i van speler p net verplaatst (dan even laten oplichten)? */
function isNieuw(R, p, i) {
  const L = R.laatste;
  if (!L || ui.flashN === lkey(M)) return false;
  return (L.p === p && L.i === i) || (L.q === p && L.j === i);
}
function kaartNaam(c) {
  if (c == null) return '';
  return ': ' + (K.isGetal(c) ? c : K.KAARTEN[c].naam);
}
const lijstKlas = n => (n >= 2 ? ' klein' : '') + (n >= 4 ? ' drie' : '');
/** De laatste drie zetten, alleen tijdens het spel. */
function logRegels(R) {
  const log = R.log.slice(-3).reverse();
  if (!log.length || R.fase !== 'spel') return '';
  return `<div class="log">${log.map(l => `<div><b>${esc(M.spelers[l.p].name)}</b> ${esc(l.t)}</div>`).join('')}</div>`;
}
function vGame() {
  if (moetDoorgeven()) return vPass();
  const Z = K.zicht(M, kijker()), R = Z.R, me = kijker(), mijn = aanZet();
  const tot = K.totalen(M);
  const h = R.hand;
  const kindMag = i => !(M.opt.kind && K.buiten(i));
  // wat kan ik aantikken?
  const kiesEigen = mijn && !R.toon && !!h;
  const lost = M.mode === 'net' ? G.lostHTML() : '';
  // status
  const { status } = vStatus({ R, h, mijn });
  // tegenstanders
  const { anderen, andersHTML } = vAnderen({ R, Z, kindMag, me, mijn, tot });
  // midden
  const { kanPakken, midden, top } = vMidden({ R, h, mijn });
  // mijn rij
  const { mijnHTML } = vMijnRij({ R, Z, kiesEigen, kindMag, me, tot });
  // knoppen
  const { acties } = vActies({ R, h, kanPakken, mijn, top });
  const logHTML = logRegels(R);
  const ronde = M.opt.eind === 'honderd' ? 'Ronde ' + M.ronde + ' · tot 100' : 'Ronde ' + M.ronde + ' van ' + M.opt.rondes;
  // kaart die je met de kristallen bol bekijkt
  const { toon } = vToonKaart({ R, me, mijn });
  if (R.laatste && ui.flashN !== lkey(M)) { const n = lkey(M); setTimeout(() => { ui.flashN = n; }, 0); }
  return `<div class="wrap${anderen.length >= 2 ? ' veel' : ''}">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>${ronde}</b>${M.opt.kind ? 'Kindervariant · ' : ''}${M.spelers.filter((s, p) => K.actief(M, p)).length} spelers</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${lost}
    <div class="list${lijstKlas(anderen.length)}">${andersHTML}</div>
    <div class="tafel"><div class="status">${status}</div>${midden}</div>
    ${mijnHTML}
    <div class="acties">${acties}</div>
    ${logHTML}
  </div>${toon}`;
}
/** Spel: de regel die zegt wat je nu moet doen. */
function vStatus({ R, h, mijn }) {
  return { status: statusTekst(R, h, mijn) };
}
function statusTekst(R, h, mijn) {
  const naam = esc(M.spelers[R.beurt].name);
  if (R.fase === 'kijk') return actor() >= 0 ? 'Bekijk je twee buitenste kaarten en onthoud ze goed' : 'Wachten tot iedereen gekeken heeft…';
  if (R.fase === 'eind') return 'De kaarten gaan open!';
  if (mijn) return mijnStatus(R, h);
  return isCpu(R.beurt) ? naam + ' denkt na…' : naam + ' is aan de beurt…';
}
/** Wat jij nu moet doen, als je aan de beurt bent. */
function mijnStatus(R, h) {
  if (R.toon) return 'Onthoud deze kaart!';
  if (!h) return 'Trek van de stapel of pak de open kaart';
  if (h.van === 'aflg') return 'Tik op een eigen kaart om te ruilen';
  if (ui.mode === 'bol') return 'Welke eigen kaart wil je bekijken?';
  if (ui.mode === 'staf') return stafStatus();
  if (K.isKracht(h.c)) return 'Gebruik de ' + K.KAARTEN[h.c].naam + ', leg hem af, of ruil hem';
  return 'Ruil met een eigen kaart (tik erop) of leg af' + (h.t2 === 2 ? ' en trek nog één' : '');
}
function stafStatus() {
  if (!(ui.staf && ui.staf.i != null)) return 'Tik eerst op een eigen kaart';
  return ui.staf.q != null ? 'Ruilen?' : 'Tik nu op een kaart van een ander';
}
/** Spel: de rijen van de tegenstanders. */
function vAnderen({ R, Z, kindMag, me, mijn, tot }) {
  const anderen = M.spelers.map((s, p) => p).filter(p => p !== me);
  const stafDoel = mijn && ui.mode === 'staf' && ui.staf && ui.staf.i != null;
  const andersHTML = anderen.map(p => {
    const s = M.spelers[p], uit = !K.actief(M, p);
    const kaarten = R.rij[p] ? [0, 1, 2, 3].map(i => kaartKnop(Z, p, i, stafDoel && kindMag(i) && !uit ? { a: 'doel', kies: !(ui.staf.q === p && ui.staf.j === i), sel: ui.staf.q === p && ui.staf.j === i } : {})).join('') : '';
    return `<div class="ander${R.beurt === p && R.fase === 'spel' ? ' beurt' : ''}${uit ? ' weg' : ''}"><div class="wie"><b><span class="dot" style="background:${KLEUR[p % 6]}"></span>${esc(s.name)}</b><small>${uit ? 'uitgeschakeld · ' : ''}${tot[p]} punten${s.away ? ' · weg' : ''}</small>${R.klop === p ? '<div class="roept">📣 riep Eenhoornkudde!</div>' : ''}</div>${uit ? '' : `<div class="rij">${kaarten}</div>`}</div>`;
  }).join('');
  return { anderen, andersHTML };
}
/** Spel: stapel, aflegstapel en de kaart in je hand. */
function handKaart(h) {
  if (!h) return '<div class="leeg" style="width:92px"></div>';
  return h.c != null ? `<button class="kaart flash" tabindex="-1">${kaartSVG(h.c)}</button>` : `<button class="kaart" tabindex="-1">${achterkant()}</button>`;
}
function aflegKaart(top, kanPakken) {
  if (top == null) return '<div class="leeg"></div>';
  return `<button class="kaart${kanPakken ? ' kies' : ''}" data-a="pak" ${kanPakken ? '' : 'tabindex="-1"'} aria-label="Aflegstapel: ${K.isGetal(top) ? top : K.KAARTEN[top].naam}">${kaartSVG(top)}</button>`;
}
/** Onder de hand: waar de kaart vandaan komt, of wie er aan de beurt is. */
function handLabel(R, h) {
  if (!h) return R.fase === 'spel' ? esc(M.spelers[R.beurt].name) : '';
  if (h.van === 'aflg') return 'Gepakt';
  return h.t2 ? 'Regenboog ' + (h.t2 === 2 ? '1/2' : '2/2') : 'Getrokken';
}
function vMidden({ R, h, mijn }) {
  const top = R.aflg.length ? R.aflg[R.aflg.length - 1] : null;
  const kanTrekken = mijn && !h && !R.toon, kanPakken = kanTrekken && K.isGetal(top);
  const handHTML = handKaart(h);
  const midden = `<div class="midden">
    <div class="stapelvak"><button class="kaart${kanTrekken ? ' kies' : ''}" data-a="trek" ${kanTrekken ? '' : 'tabindex="-1"'} aria-label="Trekstapel">${achterkant()}</button><span>Stapel · ${R.stapel.length}</span></div>
    <div class="stapelvak">${aflegKaart(top, kanPakken)}<span>Afleg</span></div>
    <div class="stapelvak handvak">${handHTML}<span>${handLabel(R, h)}</span></div></div>`;
  return { kanPakken, midden, top };
}
/** Spel: je eigen rij kaarten. */
function vMijnRij({ R, Z, kiesEigen, kindMag, me, tot }) {
  let mijnHTML = '';
  if (me >= 0 && R.rij[me]) {
    const sel = i => ui.mode === 'staf' && ui.staf && ui.staf.i === i;
    const tapbaar = i => kiesEigen && (ui.mode === 'staf' ? kindMag(i) : true);
    mijnHTML = `<div class="mijnkop"><b>${esc(M.spelers[me].name)}${R.klop === me ? ' · 📣' : ''}</b><span>${tot[me]} punten totaal</span></div>
      <div class="mijn">${[0, 1, 2, 3].map(i => kaartKnop(Z, me, i, { a: tapbaar(i) ? 'mijn' : null, kies: tapbaar(i) && !sel(i), sel: sel(i) })).join('')}</div>`;
  } else if (me < 0) mijnHTML = '';
  return { mijnHTML };
}
/** Spel: de knoppen onderin. */
function vActies({ R, h, kanPakken, mijn, top }) {
  if (R.fase === 'kijk' && actor() >= 0) return { acties: `<button class="btn" data-a="gezien">Onthouden!</button>` };
  if (R.fase === 'eind') return { acties: `<button class="btn" data-a="uitslag">${M.over ? 'Uitslag' : 'Uitslag en volgende ronde'}</button>` };
  if (!mijn || R.toon) return { acties: '' };
  const b = [handKnoppen(h, kanPakken, top)];
  if (R.klop < 0) b.push(`<button class="btn roep" data-a="roep" aria-pressed="${!!R.roep}">${R.roep ? '✓ Na deze beurt roep je Eenhoornkudde! (tik om in te trekken)' : '📣 Eenhoornkudde! roepen na deze beurt'}</button>`);
  return { acties: b.join('') };
}
/** De knoppen bij je hand: trekken of pakken, terugleggen, toverkaart gebruiken of afleggen. */
function handKnoppen(h, kanPakken, top) {
  if (!h) return `<div class="btnrow"><button class="btn" data-a="trek">Trekken</button><button class="btn quiet" data-a="pak" ${kanPakken ? '' : 'disabled'}>Pak ${K.isGetal(top) ? 'de ' + top : 'open kaart'}</button></div>`;
  if (h.van === 'aflg') return `<button class="btn quiet" data-a="terug">Toch niet, terugleggen</button>`;
  if (ui.mode === 'staf') return `<div class="btnrow"><button class="btn" data-a="stafok" ${stafKlaar() ? '' : 'disabled'}>Ruilen</button><button class="btn quiet" data-a="stafskip">Niet ruilen</button></div><button class="btn quiet sm" data-a="modeuit">Terug</button>`;
  if (ui.mode === 'bol') return `<button class="btn quiet sm" data-a="modeuit">Terug</button>`;
  if (K.isKracht(h.c)) return `<div class="btnrow"><button class="btn gold" data-a="gebruik">${gebruikTekst(h.c)}</button><button class="btn quiet" data-a="weg">Afleggen</button></div>`;
  return `<button class="btn quiet" data-a="weg">Afleggen${h.t2 === 2 ? ' en nog één trekken' : ''}</button>`;
}
const stafKlaar = () => Boolean(ui.staf && ui.staf.i != null && ui.staf.q != null);
function gebruikTekst(c) {
  if (c === K.BOL) return 'Kijken';
  return c === K.STAF ? 'Ruilen met een ander' : 'Twee keer trekken';
}
/** Spel: de kaart die je met de kristallen bol bekijkt. */
function vToonKaart({ R, me, mijn }) {
  const toon = mijn && R.toon && R.toon.p === me ? `<div class="scrim"><div class="sheet toon"><h2>Je ${['1e', '2e', '3e', '4e'][R.toon.i]} kaart</h2><div class="kaart">${kaartSVG(R.rij[me][R.toon.i])}</div><p class="muted">${K.isGetal(R.rij[me][R.toon.i]) ? K.KAARTEN[R.rij[me][R.toon.i]].naam + ': ' + R.rij[me][R.toon.i] + ' strafpunt' + (R.rij[me][R.toon.i] === 1 ? '' : 'en') : 'Een toverkaart: aan het eind wordt hij vervangen door een kaart van de stapel'}</p><button class="btn" data-a="klaar" style="width:100%">Onthouden!</button>${R.klop < 0 ? `<button class="btn roep" data-a="roep" aria-pressed="${!!R.roep}" style="width:100%">${R.roep ? '✓ Je roept Eenhoornkudde! (tik om in te trekken)' : '📣 Eenhoornkudde! roepen'}</button>` : ''}</div></div>` : '';
  return { toon };
}
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</div>`; }
function tog(key, title, sub) { return `<div class="row"><span><b>${title}</b>${sub ? `<span class="d" style="display:block">${sub}</span>` : ''}</span><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t">Computer</span>${segBtns('level', [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']])}</div>
    <div class="group"><span class="t">Tegen de computer: aantal computers</span>${segBtns('cpus', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']])}</div>
    <div class="group"><span class="t">Hoe lang?</span>${segBtns('eind', [['rondes', 'Aantal rondes'], ['honderd', 'Tot 100']])}
      ${S.eind === 'rondes' ? segBtns('rondes', [[3, '3'], [5, '5'], [7, '7'], [10, '10']]) : '<p class="muted" style="margin:0;font-size:14px">Wie 100 strafpunten haalt, valt af. De laatste die overblijft wint.</p>'}</div>
    <div class="group">${tog('kind', 'Kindervariant', 'Buitenste kaarten liggen open; de Toverstaf ruilt alleen de middelste')}${tog('hulp', 'Geheugenhulp', 'Laat een stipje zien met wat je al weet (eigenlijk vals spelen 😉)')}</div>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>
    <p class="muted" style="margin:0;font-size:13px">Rondes, tot 100 en kindervariant gelden voor een nieuw spel.</p>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="stand">Stand</button><button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="settings">Instellingen</button>
    ${M.mode !== 'net' ? '<button class="btn quiet" data-a="restart">Opnieuw beginnen</button>' : ''}
    ${M.mode === 'net' ? '<button class="btn quiet" data-a="leave">Stoppen</button>' : ''}</div>`;
}
function sheetRules() {
  const k = c => `<div class="k">${kaartSVG(c)}<span><b>${K.KAARTEN[c].naam}</b><br>${K.KAARTEN[c].uitleg}</span></div>`;
  return `<div class="sheet-head"><h2>Spelregels</h2>${close('Sluiten')}</div><div class="rules">
    <p>Iedereen heeft vier dichte kaarten. Aan het begin mag je alleen je <b>twee buitenste</b> bekijken. Onthoud ze goed! Doel: aan het eind zo <b>weinig mogelijk strafpunten</b>. Hoe mooier de eenhoorn, hoe lager het getal: van Goudhoorn (0) tot de Nep-eenhoorn (9).</p>
    <p><b>Je beurt:</b> pak de open kaart van de aflegstapel en ruil hem met een van je kaarten, óf trek van de stapel. Een getrokken kaart mag je ruilen met een van je kaarten of afleggen. Wat je wegruilt gaat open op de aflegstapel.</p>
    ${k(K.BOL)}${k(K.STAF)}${k(K.REGENBOOG)}
    <p>Toverkaarten werken alleen als je ze van de stapel trekt. Bij de Dubbele regenboog trek je een kaart: gebruik hem, of leg hem af en trek er nog één. Is dat weer een regenboog, dan begint het opnieuw.</p>
    <p><b>Eenhoornkudde!</b> Denk je dat je het laagst zit, roep het dan (aan het eind van je beurt). Iedereen krijgt nog één beurt, dan gaan alle kaarten open. Een toverkaart in je rij wordt vervangen door een kaart van de stapel.</p>
    <p>Na ${M && M.opt.eind === 'honderd' || (!M && S.eind === 'honderd') ? 'elke ronde tellen de strafpunten op; wie 100 haalt valt af, de laatste die overblijft wint' : 'het laatste rondje wint wie samen de minste strafpunten heeft'}.</p>
    <p class="muted">Kindervariant: de buitenste kaarten liggen open voor iedereen en de Toverstaf ruilt alleen de middelste twee.</p></div>`;
}
function standTabel() {
  const sp = M.spelers, tot = K.totalen(M);
  return `<table class="tab"><tr><th>Ronde</th>${sp.map((s, p) => `<th style="color:${KLEUR[p % 6]}">${esc(s.name)}</th>`).join('')}</tr>
    ${M.scores.map((r, n) => `<tr><td>${n + 1}</td>${r.map(x => `<td>${x == null ? '–' : x}</td>`).join('')}</tr>`).join('')}
    <tr class="tot"><td>Totaal</td>${tot.map(t => `<td>${t}</td>`).join('')}</tr></table>`;
}
function sheetStand() { return `<div class="sheet-head"><h2>Stand</h2>${close('Sluiten')}</div>${M.scores.length ? standTabel() : '<p class="muted">Nog geen ronde gespeeld.</p>'}`; }
function uitNuTekst(U) {
  if (!(U.uit && U.uit.length)) return '';
  return `<p class="muted" style="margin:0">Over de 100: ${U.uit.map(p => esc(M.spelers[p].name)).join(', ')} ligt eruit.</p>`;
}
function spelTitel(me) {
  const w = M.winnaars;
  if (w.length > 1) return 'Gelijkspel tussen ' + w.map(p => esc(M.spelers[p].name)).join(' en ');
  return me >= 0 && w[0] === me ? '🦄 Jij wint het spel!' : esc(M.spelers[w[0]].name) + ' wint het spel!';
}
function rondeTitel(U, me) {
  if (U.winnaars.length > 1) return 'Ronde ' + M.ronde + ': gelijk!';
  return me >= 0 && U.winnaars[0] === me ? 'Jij wint ronde ' + M.ronde + '!' : esc(M.spelers[U.winnaars[0]].name) + ' wint ronde ' + M.ronde;
}
/** Nog een spel of volgende ronde (bij internet mag alleen wie het spel maakte verder). */
function verderKnop() {
  const kanVerder = M.mode !== 'net' || G.role === 'host';
  if (M.over) return kanVerder ? '<button class="btn" data-a="again">Nog een spel</button>' : '<p class="muted" style="text-align:center">Wie het spel maakte, kan een nieuw spel beginnen.</p>';
  return kanVerder ? '<button class="btn" data-a="verder">Volgende ronde</button>' : '<p class="muted" style="text-align:center">Wachten tot de volgende ronde begint…</p>';
}
function sheetRonde() {
  if (!M || !M.R || M.R.fase !== 'eind') return '';
  const R = M.R, U = R.uitslag, tot = K.totalen(M), me = M.mode === 'local' ? -1 : kijker();
  const volg = M.spelers.map((_, p) => p).filter(p => U.punten[p] != null).sort((a, b) => U.punten[a] - U.punten[b]);
  const vervangen = p => R.vervangen.filter(v => v.p === p).map(v => K.KAARTEN[v.oud].naam + ' → ' + v.c).join(', ');
  const titel = M.over ? spelTitel(me) : rondeTitel(U, me);
  const kloppertje = U.klopper >= 0 ? `<p class="muted" style="margin:0">${esc(M.spelers[U.klopper].name)} riep Eenhoornkudde!${U.winnaars.includes(U.klopper) ? ' en had gelijk 🦄' : ' maar zat ernaast 🙈'}</p>` : '';
  const uitNu = uitNuTekst(U);
  return `<h2>${titel}</h2>${kloppertje}${uitNu}
    <div class="uitslag">${volg.map(p => `<div class="urij${U.winnaars.includes(p) ? ' w' : ''}"><div class="nm">${esc(M.spelers[p].name)}<small>${vervangen(p) ? 'Toverkaart vervangen: ' + vervangen(p) : 'samen ' + tot[p]}</small></div><div class="rij">${R.rij[p].map(c => `<span class="kaart">${kaartSVG(c)}</span>`).join('')}</div><div class="pt">${U.punten[p]}<small>tot. ${tot[p]}</small></div></div>`).join('')}</div>
    ${M.scores.length > 1 ? standTabel() : ''}
    <div class="list">${verderKnop()}
    <button class="btn quiet" data-a="close">Tafel bekijken</button></div>`;
}
function meldPotje() {
  window.W2Spel.meldPotje('kudde', M, S.level, ik => {
    const w = M.winnaars || [];
    return !w.includes(ik) ? 'v' : w.length > 1 ? 'g' : 'w';
  });
}
const SCHERMEN = { host: () => vHost(), join: () => vJoin(), localsetup: () => vLocalSetup() };
function scherm() {
  if (view === 'game' && M) return vGame();
  return Object.prototype.hasOwnProperty.call(SCHERMEN, view) ? SCHERMEN[view]() : vHome();
}
const BLADEN = { settings: () => sheetSettings(), menu: () => sheetMenu(), rules: () => sheetRules(), ronde: () => sheetRonde(), stand: () => sheetStand() };
function bladHTML() {
  const body = ui.sheet && Object.prototype.hasOwnProperty.call(BLADEN, ui.sheet) ? BLADEN[ui.sheet]() : '';
  return body ? `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${body}</div></div>` : '';
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !M || !M.R || M.over || G.lostHost) return null;
  const R = M.R, samen = meerMensen(), kijk = R.fase === 'kijk';
  if (!kijk && R.fase !== 'spel') return null;
  // eerst mag iedereen twee kaarten bekijken; ben jij klaar, dan is het wachten op de rest
  const p = kijk ? (actor() >= 0 ? actor() : R.klaar.findIndex(k => !k)) : R.beurt;
  if (p < 0 || !M.spelers[p]) return null;
  return { p, ik: samen ? null : M.mode === 'net' ? G.myIndex() : humans()[0], naam: M.spelers[p].name, cpu: isCpu(p), mensen: M.mode === 'net' || samen,
    stil: moetDoorgeven(), spel: M.gid + R.fase, doe: kijk ? 'bekijk je twee kaarten' : '', wacht: kijk ? 'bekijkt de kaarten nog' : '' };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  window.W2Spel.metFocus(app, scherm() + bladHTML());
  window.W2Beurt.toon(beurtNu());
}
function begin(mode, sp) { M = newMatch(mode, sp); view = 'game'; ui.sheet = null; ui.mode = null; ui.staf = null; ui.passOk = -1; commit(); }
function startCpu() {
  const sp = [{ name: G.myName() || 'Jij', type: 'human' }];
  const namen = ['Glitter', 'Pluis', 'Sprankel', 'Wolkje', 'Toverneus'];
  for (let i = 0; i < S.cpus; i++) sp.push({ name: namen[i], type: 'cpu', level: S.level });
  begin('cpu', sp);
}
function startLocal() {
  const sp = S.local.map((p, i) => p.type === 'cpu' ? { name: 'Computer', type: 'cpu', level: p.level || S.level } : { name: (p.name || '').trim() || 'Speler ' + (i + 1), type: 'human' });
  const namen = ['Glitter', 'Pluis', 'Sprankel', 'Wolkje', 'Toverneus']; let n = 0;
  sp.forEach(p => { if (p.type === 'cpu') p.name = namen[n++]; });
  begin('local', sp);
}
function goHome() { if (G.role) G.leave(); view = 'home'; ui.sheet = null; ui.mode = null; ui.staf = null; clearTimeout(cpuTimer); ui.busy = false; M = M && M.mode !== 'net' ? M : null; }

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign({}, window.W2Spel.spelerKnoppen(S, saveS, LEVELS), window.W2Spel.groepKnoppen({ G, S, naar: v => { view = v; }, hostStart }), {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  rules() { ui.sheet = 'rules'; },
  menu() { ui.sheet = 'menu'; },
  stand() { ui.sheet = 'stand'; },
  uitslag() { ui.sheet = 'ronde'; },
  close() { ui.sheet = null; },
  set({ el }) { S[el.dataset.k] = (el.dataset.k === 'cpus' || el.dataset.k === 'rondes') ? +el.dataset.v : el.dataset.v; saveS(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  new({ el }) { if (el.dataset.m === 'local') { view = 'localsetup'; return; } startCpu(); return []; },
  local() { view = 'localsetup'; },
  resume({ el }) {
    M = store.get(GKEY(el.dataset.m), null);
    if (!M) return;
    view = 'game';
    ui.sheet = M.R && M.R.fase === 'eind' ? 'ronde' : null;
    ui.busy = false;
    ui.passOk = -1;
    ui.mode = null;
    render();
    schedule();
    return [];
  },
  startlocal() { startLocal(); return []; },
  leave() { ui.sheet = null; goHome(); },
  pass() { ui.passOk = actor(); buzz(15); },
  gezien() { myAct({ k: 'gezien' }); return []; },
  trek({ h }) { if (!aanZet() || h || M.R.toon) return []; myAct({ k: 'trek' }); return []; },
  pak({ h }) { if (!aanZet() || h || M.R.toon) return []; myAct({ k: 'pak' }); return []; },
  terug() { myAct({ k: 'terug' }); return []; },
  weg() { ui.mode = null; myAct({ k: 'weg' }); return []; },
  klaar() { myAct({ k: 'klaar' }); return []; },
  roep() { myAct({ k: 'klop' }); return []; },
  gebruik(c) {
    const { h } = c;
    {
      if (!aanZet() || !h) return [];
      if (h.c === K.REGENBOOG) { myAct({ k: 'regenboog' }); return []; }
      ui.mode = h.c === K.BOL ? 'bol' : 'staf'; ui.staf = { i: null, q: null, j: null }; buzz(8); return;
    }
  },
  modeuit() { ui.mode = null; ui.staf = null; },
  mijn({ el, h }) {
    if (!aanZet() || !h) return [];
    const i = +el.dataset.i;
    if (ui.mode === 'bol') { ui.mode = null; myAct({ k: 'bol', i }); return []; }
    if (ui.mode === 'staf') { ui.staf.i = ui.staf.i === i ? null : i; buzz(8); return; }
    myAct({ k: 'ruil', i });
    return [];
  },
  doel({ el }) { if (ui.mode !== 'staf' || !ui.staf) return []; ui.staf.q = +el.dataset.p; ui.staf.j = +el.dataset.i; buzz(8); },
  stafok() {
    const s = ui.staf;
    if (!s || s.i == null || s.q == null) return [];
    ui.mode = null;
    ui.staf = null;
    myAct({ k: 'staf', i: s.i, q: s.q, j: s.j });
    return [];
  },
  stafskip() { ui.mode = null; ui.staf = null; myAct({ k: 'staf', skip: true }); return []; },
  verder() { ui.sheet = null; ui.passOk = -1; myAct({ k: 'verder' }); return []; },
  restart() {
    ui.sheet = null;
    if (M.mode === 'cpu') startCpu(); else begin('local', M.spelers.map(s => ({ name: s.name, type: s.type, level: s.level })));
    return [];
  },
  again() {
    ui.sheet = null;
    if (M.mode === 'net') { M = newMatch('net', M.spelers.map(s => Object.assign({}, s, { away: false }))); G.publish(M); commit(); return []; }
    if (M.mode === 'cpu') startCpu(); else begin('local', M.spelers.map(s => ({ name: s.name, type: s.type, level: s.level })));
    return [];
  }
});

window.W2Spel.groepKlik(app, { G, ui, render, KNOP, extra: () => ({ h: M && M.R && M.R.hand }) });
app.addEventListener('input', e => {
  if (G.handleInput(e)) return;
  if (e.target.dataset.in === 'pname') { S.local[+e.target.dataset.i].name = e.target.value; saveS(); }
});
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (ui.mode) { ui.mode = null; ui.staf = null; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
