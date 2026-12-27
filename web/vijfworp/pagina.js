// vijfworp: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const V = window.VIJF;
const app = document.getElementById('app');
const GAME = 'vijfworp';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const uid = window.W2Spel.uid;
const S = Object.assign({ level: 'normal', cpus: 1, sound: true, vibrate: true, local: null }, store.get('vw-settings', {}));
const saveS = () => store.set('vw-settings', S);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const GKEY = m => 'vw-game-' + m;
const best = store.get('vw-best', { hoogste: 0, gespeeld: 0, gewonnen: 0 });

let M = null, view = 'home';
const ui = { sheet: null, sel: null, anim: null, busy: false, token: 0 };

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, aanzet: 0.008 });
function sRoll(n) { for (let i = 0; i < 6 + n; i++) tone(180 + Math.random() * 260, 0.035, 'square', 0.05, i * 0.055); }
const sHold = () => tone(660, 0.05, 'triangle', 0.07);
const sScore = () => { tone(784, 0.1, 'triangle', 0.1); tone(1047, 0.18, 'triangle', 0.1, 0.08); };
const sVijf = () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.09)); };
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }

// ------------------------------------------------------------------ spel
function newMatch(mode, spelers) {
  return { v: 1, gid: uid(), mode, seq: 0, spelers, kaarten: spelers.map(() => ({})), beurt: 0, stenen: [0, 0, 0, 0, 0], vast: [false, false, false, false, false], worp: 0, over: false, laatste: null };
}
const isCpu = p => M.spelers[p].type === 'cpu' || (M.mode === 'net' && M.spelers[p].away && G.role === 'host');
const ronde = () => Math.min(13, Math.min(...M.kaarten.map(k => V.VAKKEN.filter(v => k[v.id] != null).length)) + 1);
/** Wie bedien ik op dit toestel? */
function mijnPlek() {
  if (!M) return 0;
  if (M.mode === 'net') return G.myIndex();
  if (M.mode === 'local') return M.spelers[M.beurt].type === 'human' ? M.beurt : -1;
  return 0;
}
const aanZet = () => M && !M.over && M.beurt === mijnPlek() && !isCpu(M.beurt);

function commit() {
  M.seq++;
  if (M.mode !== 'net') store.set(GKEY(M.mode), M);
  if (M.mode === 'net' && G.role === 'host') G.publish(M);
  render(); schedule();
}
/** Een zet toepassen (alleen op het toestel dat de stand bijhoudt). */
function apply(p, a) {
  if (!M || M.over || p !== M.beurt) return false;
  if (a.k === 'gooi') {
    if (M.worp >= 3 || (M.worp > 0 && M.vast.every(Boolean))) return false;
    const nieuw = V.gooi(Math.random, 5);
    M.stenen = M.stenen.map((x, i) => (M.worp > 0 && M.vast[i]) ? x : nieuw[i]);
    if (M.worp === 0) M.vast = [false, false, false, false, false];
    M.worp++;
    M.anim = { seq: M.seq + 1, rol: M.vast.map(v => !v) };
    M.laatste = null;
    sRoll(M.anim.rol.filter(Boolean).length); buzz(15);
  } else if (a.k === 'vast') {
    if (M.worp === 0 || M.worp >= 3) return false;
    const i = a.i | 0; if (i < 0 || i > 4) return false;
    M.vast[i] = !M.vast[i]; M.anim = null;
  } else if (a.k === 'vak') {
    if (M.worp === 0) return false;
    const kaart = M.kaarten[p];
    const extraVoor = kaart.extra || 0;
    if (!V.invullen(kaart, a.id, M.stenen)) return false;
    M.laatste = { p, id: a.id, punten: kaart[a.id], extra: (kaart.extra || 0) > extraVoor, vijf: V.isVijf(M.stenen) && a.id === 'vw' && kaart.vw === 50 };
    M.anim = null;
    melding(M.laatste);
    // volgende speler
    if (M.kaarten.every(V.vol)) { M.over = true; ui.sheet = 'result'; eind(); }
    else { M.beurt = (M.beurt + 1) % M.spelers.length; M.worp = 0; M.vast = [false, false, false, false, false]; }
  } else return false;
  commit();
  return true;
}
function eind() {
  if (M.mode === 'local' && !M.spelers.some(s => s.type === 'human')) return;
  const plek = M.mode === 'local' ? -1 : mijnPlek();
  const tot = M.kaarten.map(k => V.totalen(k).totaal);
  best.gespeeld++;
  if (plek >= 0) { best.hoogste = Math.max(best.hoogste, tot[plek]); if (tot[plek] === Math.max(...tot)) best.gewonnen++; }
  else tot.forEach((t, i) => { if (M.spelers[i].type === 'human') best.hoogste = Math.max(best.hoogste, t); });
  store.set('vw-best', best);
}
// eigen zet: zelf toepassen, of naar de host sturen
function myAct(a) {
  if (!aanZet()) return;
  if (M.mode === 'net' && G.role === 'join') {
    G.act(Object.assign({ gid: M.gid, seq: M.seq }, a));
    if (a.k === 'vast') { M.vast[a.i] = !M.vast[a.i]; sHold(); render(); }   // alvast laten zien
    return;
  }
  apply(M.beurt, a);
}

// ------------------------------------------------------------------ computer
let cpuTimer = null;
function schedule() {
  if (!M || view !== 'game' || M.over || ui.busy) return;
  if (M.mode === 'net' && G.role !== 'host') return;
  if (!isCpu(M.beurt)) return;
  ui.busy = true;
  const gid = M.gid, seq = M.seq, p = M.beurt;
  clearTimeout(cpuTimer);
  cpuTimer = setTimeout(() => {
    ui.busy = false;
    if (!M || M.gid !== gid || M.seq !== seq || M.beurt !== p) return;
    const lvl = M.spelers[p].level || 'normal', kaart = M.kaarten[p];
    if (M.worp === 0) return apply(p, { k: 'gooi' });
    if (M.worp < 3 && !(lvl !== 'easy' && V.stoppen(kaart, M.stenen))) {
      const m = V.kiesHouden(kaart, M.stenen, 3 - M.worp, lvl);
      const want = [0, 1, 2, 3, 4].map(i => !!(m & (1 << i)));
      const diff = want.findIndex((w, i) => w !== M.vast[i]);
      if (diff >= 0) {
        // vasthouden één voor één, zodat je kunt meekijken
        M.vast = want; M.seq++; if (M.mode === 'net') G.publish(M); render(); sHold();
        cpuTimer = setTimeout(() => { if (!M || M.gid !== gid || M.beurt !== p) return; if (want.every(Boolean)) apply(p, { k: 'vak', id: V.besteVak(kaart, M.stenen).id }); else apply(p, { k: 'gooi' }); }, 650);
        return;
      }
      if (!want.every(Boolean)) return apply(p, { k: 'gooi' });
    }
    const id = V.besteVak(kaart, M.stenen).id;
    apply(p, { k: 'vak', id });
  }, M.worp === 0 ? 700 : 950);
}

// ------------------------------------------------------------------ meer telefoons
const G = window.W2Groep(GAME, {
  naam: 'Vijfworp', max: 6,
  onChange: () => {
    // uit het kasteel: zodra iedereen van de tafel er is, begint het spel vanzelf
    if (view === 'host' && G.ticketVol()) { G.ticket = null; hostStart(); return; }
    render();
  },
  onTicket(t) {
    if (t.rol === 'host') { view = 'host'; G.ticketHost({ name: G.myName() || 'Jij' }); }
    else { view = 'join'; G.ticketJoin(); }
    render();
  },
  onAct(p, a) {
    if (!M || !a || a.gid !== M.gid) { if (M) G.publish(M); return; }
    if (!apply(p, a)) G.publish(M);
  },
  onAway(p) { if (M) { M.spelers[p].away = true; commit(); } },
  onBack(p) { if (M) { M.spelers[p].away = false; M.seq++; } },
  onState(s) {
    const prev = M;
    M = s; view = 'game'; ui.busy = false;
    if (prev && prev.gid === M.gid) gevolgen(prev);
    if (M.over) ui.sheet = 'result';
    render();
  }
});
function melding(l) {
  const n = M.spelers[l.p].name;
  if (l.vijf) { sVijf(); buzz([40, 40, 40, 40, 120]); toast('Vijfworp! ' + n + ' +50'); }
  else if (l.extra) { sVijf(); toast('Extra Vijfworp! ' + n + ' +100'); }
  else sScore();
}
// geluid en meldingen bij een nieuwe stand (voor wie meekijkt)
/** Is er sinds prev een vak ingevuld (andere speler, ander vak of een nieuwe beurt)? */
function nieuweZet(prev) {
  return !!M.laatste && (!prev.laatste || M.laatste.p !== prev.laatste.p || M.laatste.id !== prev.laatste.id || prev.beurt !== M.beurt);
}
function gevolgen(prev) {
  if (M.anim && M.anim.seq !== (prev.anim && prev.anim.seq)) { sRoll(M.anim.rol.filter(Boolean).length); buzz(15); }
  if (nieuweZet(prev)) {
    melding(M.laatste);
  }
  if (!prev.over && M.over) { ui.sheet = 'result'; eind(); }
  if (prev.beurt !== M.beurt && aanZet()) buzz(25);
}
function hostStart() {
  const sp = G.seats.map(s => ({ name: s.name, type: s.type, level: s.level || S.level, tok: s.tok }));
  M = newMatch('net', sp);
  view = 'game'; ui.sheet = null;
  G.start(M); commit();
}

// ------------------------------------------------------------------ tekenen
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]] };
function dieSVG(n) {
  const p = (PIPS[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n === 1 ? 'var(--hold)' : 'var(--pip)'}"/>`).join('');
  return `<svg viewBox="0 0 100 100"><rect class="face" x="4" y="4" width="92" height="92" rx="20" fill="var(--die)" stroke="#d8cfb9" stroke-width="2"/>${p}</svg>`;
}
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 9v6M20.5 9v6" stroke-linecap="round"/></svg>',
  host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8"/></svg>',
  join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>'
};
function vHome() {
  const cpu = store.get(GKEY('cpu'), null), loc = store.get(GKEY('local'), null);
  const going = g => g && !g.over && g.gid;
  const res = (g, m) => going(g) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="${m}">Doorgaan · beurt ${Math.min(13, Math.min(...g.kaarten.map(k => V.VAKKEN.filter(v => k[v.id] != null).length)) + 1)} van 13</button><button class="btn quiet" data-a="new" data-m="${m}">Nieuw</button></div>` : '';
  const why = G.available() ? 'Tot 6 telefoons; lege plekken kan de computer spelen' : 'Werkt alleen in de app of met internet';
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Vijf&shy;worp</h1><p class="muted" style="margin-top:8px">Vijf stenen, drie worpen, dertien vakken</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="18" fill="var(--felt)" stroke="var(--rim)" stroke-width="3"/>
        <g transform="translate(14 18) rotate(-12 18 18) scale(.36)">${dieSVG(5).replace(/<\/?svg[^>]*>/g, '')}</g>
        <g transform="translate(50 14) rotate(10 18 18) scale(.36)">${dieSVG(5).replace(/<\/?svg[^>]*>/g, '')}</g>
        <g transform="translate(30 52) rotate(4 18 18) scale(.36)">${dieSVG(5).replace(/<\/?svg[^>]*>/g, '')}</g></svg></div>
    <div class="choices">
      ${window.W2Potje ? window.W2Potje.regel('vijfworp') : ''}
      <button class="choice" data-a="${going(cpu) ? 'resume' : 'new'}" data-m="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${S.cpus === 1 ? 'Eén computer' : S.cpus + ' computers'} · ${LEVELS[S.level].toLowerCase()}</span></span></button>
      ${res(cpu, 'cpu')}
      <button class="choice" data-a="${going(loc) ? 'resume' : 'local'}" data-m="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>2 tot 6 spelers, om de beurt gooien</span></span></button>
      ${res(loc, 'local')}
      <button class="choice" data-a="host" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>${why}</span></span></button>
      <button class="choice" data-a="join" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>Bij iemand die een spel maakte</span></span></button>
      <button class="btn quiet" data-a="rules">Spelregels</button>
      ${best.gespeeld ? `<p class="muted" style="text-align:center;font-size:14px">Jouw hoogste score: <b>${best.hoogste}</b> · ${best.gespeeld} gespeeld</p>` : ''}
    </div></div>`;
}
function vLocalSetup() {
  const L = S.local || (S.local = [{ name: G.myName() || 'Speler 1', type: 'human' }, { name: 'Speler 2', type: 'human' }]);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Vijfworp</button></div><h1 style="font-size:34px">Wie doen er mee?</h1>
    <div class="players">${L.map((p, i) => `<div class="prow">${p.type === 'cpu' ? `<b style="flex:1">Computer · ${LEVELS[p.level || S.level].toLowerCase()}</b><button data-a="lvl" data-i="${i}">Niveau</button>` : `<input data-in="pname" data-i="${i}" value="${esc(p.name)}" maxlength="14">`}${L.length > 2 ? `<button data-a="pdel" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="padd" ${L.length >= 6 ? 'disabled' : ''}>+ Speler</button><button class="btn quiet" data-a="pcpu" ${L.length >= 6 ? 'disabled' : ''}>+ Computer</button></div>
    <button class="btn" data-a="startlocal">Beginnen</button></div>`;
}
function vHost() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Vijfworp</button></div><h1 style="font-size:34px">Spel maken</h1>
    ${G.hostHTML({ seatNote: (s) => s.type === 'cpu' ? 'computer · ' + LEVELS[s.level || S.level].toLowerCase() : s.host ? 'jij' : 'doet mee' })}
    <button class="btn quiet" data-a="addcpu" ${G.seats.length >= 6 ? 'disabled' : ''}>+ Computer erbij</button>
    <button class="btn" data-a="hoststart" ${G.seats.length >= 2 ? '' : 'disabled'}>Beginnen</button>
    <p class="muted" style="font-size:14px">Iedereen gooit op zijn eigen telefoon; de anderen kijken live mee.</p></div>`;
}
function vJoin() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Vijfworp</button></div><h1 style="font-size:34px">Meedoen</h1>${G.joinHTML()}</div>`;
}
function scoreTabel() {
  const me = mijnPlek(), cur = M.beurt;
  const opts = aanZet() && M.worp > 0 ? V.opties(M.kaarten[cur], M.stenen) : {};
  const sp = M.spelers;
  const head = `<tr><th style="text-align:left">Vak</th>${sp.map((s, i) => `<th class="${i === cur && !M.over ? 'cur' : ''}">${esc(s.name)}${i === me && M.mode !== 'local' ? ' ★' : ''}</th>`).join('')}</tr>`;
  const cel = (i, id) => {
    const k = M.kaarten[i];
    if (k[id] != null) return `<td class="${i === cur ? 'cur' : ''}">${k[id]}</td>`;
    if (i === cur && opts[id]) {
      const o = opts[id];
      return `<td class="opt${o.p === 0 ? ' z' : ''}${ui.sel === id ? ' sel' : ''}" data-a="pick" data-id="${id}">${o.p}${o.joker ? '<span class="jk">joker</span>' : ''}</td>`;
    }
    return `<td class="${i === cur ? 'cur' : ''}"></td>`;
  };
  const rij = v => `<tr><td class="nm">${v.naam}${sp.length <= 3 ? `<small>${V.UITLEG[v.id]}</small>` : ''}</td>${sp.map((_, i) => cel(i, v.id)).join('')}</tr>`;
  const T = M.kaarten.map(V.totalen);
  return `<div class="sc"><table>${head}
    ${V.VAKKEN.slice(0, 6).map(rij).join('')}
    <tr class="sub"><td class="nm">Bonus<small>${V.BONUS} bij ${V.BONUS_GRENS} of meer boven</small></td>${T.map(t => `<td>${t.bonus ? '+' + t.bonus : t.nogVoorBonus && !M.over ? `<small style="font-weight:600;color:var(--card-sub)">nog ${t.nogVoorBonus}</small>` : ''}</td>`).join('')}</tr>
    ${V.VAKKEN.slice(6).map(rij).join('')}
    ${T.some(t => t.extra) ? `<tr class="sub"><td class="nm">Extra Vijfworp</td>${T.map(t => `<td>${t.extra ? '+' + t.extra : ''}</td>`).join('')}</tr>` : ''}
    <tr class="tot"><td class="nm">Totaal</td>${T.map(t => `<td>${t.totaal}</td>`).join('')}</tr></table></div>`;
}
/** Extra klassen van steen i: vastgezet, aan het rollen, of nog niet gegooid. */
function steenKlas(i, anim) {
  return (M.worp > 0 && M.vast[i] ? ' held' : '') + (anim && anim.rol[i] ? ' roll' : '') + (M.worp === 0 ? ' ghost' : '');
}
function vGame() {
  const p = M.beurt, mijn = aanZet(), name = M.spelers[p].name;
  const lost = M.mode === 'net' ? G.lostHTML() : '';
  let status;
  if (M.over) status = 'Afgelopen!';
  else if (mijn) status = M.worp === 0 ? (M.mode === 'local' ? esc(name) + ', gooi!' : 'Jij bent aan de beurt: gooi!') : M.worp < 3 ? 'Tik op stenen om ze vast te houden, of kies een vak' : 'Kies een vak op de kaart';
  else status = isCpu(p) ? esc(name) + ' denkt na…' : esc(name) + ' is aan de beurt…';
  const kanGooien = mijn && M.worp < 3 && !(M.worp > 0 && M.vast.every(Boolean));
  const anim = M.anim && ui.anim !== M.anim.seq ? M.anim : null;
  if (anim) setTimeout(() => { ui.anim = anim.seq; }, 0);
  const dice = M.stenen.map((n, i) => `<button class="die${steenKlas(i, anim)}" data-a="hold" data-i="${i}" ${mijn && M.worp > 0 && M.worp < 3 ? '' : 'tabindex="-1"'} aria-label="Steen ${n || ''}">${dieSVG(n || 6)}<span class="tag">VAST</span></button>`).join('');
  const pick = ui.sel && mijn ? (() => { const o = V.opties(M.kaarten[p], M.stenen)[ui.sel]; if (!o) { ui.sel = null; return ''; } const v = V.VAKKEN.find(x => x.id === ui.sel); return `<button class="btn pick" data-a="fill">${o.p} invullen bij ${v.naam}</button>`; })() : '';
  return `<div class="wrap">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Beurt ${ronde()} van 13</b>${M.mode === 'cpu' ? 'Tegen ' + (M.spelers.length === 2 ? 'de computer' : (M.spelers.length - 1) + ' computers') : M.spelers.length + ' spelers'}</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${lost}
    <div class="table">
      <div class="tstatus">${status}</div>
      <div class="dice">${dice}</div>
      <div class="rollrow"><div class="pips" aria-label="Worpen">${[0, 1, 2].map(i => `<i class="${i < M.worp ? 'on' : ''}"></i>`).join('')}</div>
        <button class="btn" data-a="roll" ${kanGooien ? '' : 'disabled'}>${M.worp === 0 ? 'Gooien' : M.worp < 3 ? 'Nog eens gooien (' + (3 - M.worp) + ')' : 'Geen worpen meer'}</button></div>
    </div>
    ${scoreTabel()}
    ${pick}
  </div>`;
}
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</div>`; }
function tog(key, title) { return `<div class="row"><b>${title}</b><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t">Computer</span>${segBtns('level', [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']])}</div>
    <div class="group"><span class="t">Tegen de computer: aantal computers</span>${segBtns('cpus', [[1, '1'], [2, '2'], [3, '3']])}</div>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="settings">Instellingen</button>
    ${M.mode !== 'net' ? '<button class="btn quiet" data-a="restart">Opnieuw beginnen</button>' : ''}
    ${M.mode === 'net' ? '<button class="btn quiet" data-a="leave">Stoppen</button>' : ''}</div>`;
}
function sheetRules() {
  return `<div class="sheet-head"><h2>Spelregels</h2>${close('Sluiten')}</div><div class="rules">
    <p>Je hebt 13 beurten. Per beurt gooi je maximaal drie keer met vijf stenen. Na elke worp mag je stenen vasthouden (tik erop) en de rest opnieuw gooien.</p>
    <p>Daarna vul je precies één vak in op je kaart, ook als dat 0 oplevert. Elk vak gebruik je één keer.</p>
    <p><b>Boven:</b> Enen tot en met Zessen, de som van die ogen. Haal je boven samen ${V.BONUS_GRENS} of meer (gemiddeld drie per getal), dan krijg je ${V.BONUS} bonus.</p>
    <p><b>Onder:</b> Drie dezelfde en Vier dezelfde tellen alle ogen. Full house (3 + 2 dezelfde) 25, Kleine straat (4 op een rij) 30, Grote straat (5 op een rij) 40, Vijfworp (5 dezelfde) 50, Kans: alle ogen.</p>
    <p><b>Extra Vijfworp:</b> heb je al 50 bij Vijfworp, dan levert elke volgende vijfworp 100 bonus op. Die worp is dan ook een joker: eerst vul je het bovenvak van dat getal in als het nog vrij is; anders mag je Full house, Kleine of Grote straat met de volle punten nemen, of een ander vrij vak.</p>
    <p>Wie na 13 beurten de meeste punten heeft, wint.</p></div>`;
}
function sheetResult() {
  if (!M || !M.over) return '';
  const T = M.kaarten.map((k, i) => ({ i, t: V.totalen(k).totaal })).sort((a, b) => b.t - a.t);
  const me = mijnPlek(), w = T[0];
  const title = M.mode === 'local' || me < 0 ? esc(M.spelers[w.i].name) + ' wint!' : w.i === me ? 'Gewonnen!' : esc(M.spelers[w.i].name) + ' wint';
  return `<div class="result"><h2>${title}</h2><div class="rank">${T.map((x, n) => `<div class="${n === 0 ? 'w' : ''}"><span>${n + 1}. ${esc(M.spelers[x.i].name)}</span><span>${x.t}</span></div>`).join('')}</div></div>
    <div class="list">${M.mode !== 'net' || G.role === 'host' ? '<button class="btn" data-a="again">Nog een potje</button>' : '<p class="muted" style="text-align:center">Wie het spel maakte, kan een nieuw potje beginnen.</p>'}<button class="btn quiet" data-a="close">Kaart bekijken</button></div>`;
}
function meldPotje() {
  window.W2Spel.meldPotje('vijfworp', M, S.level, ik => {
    const tot = M.kaarten.map(k => V.totalen(k).totaal), max = Math.max(...tot);
    return tot[ik] < max ? 'v' : tot.filter(t => t === max).length > 1 ? 'g' : 'w';
  });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !M || M.over || G.lostHost) return null;
  const p = M.beurt, hier = M.spelers.map((s, i) => i).filter(i => M.spelers[i].type === 'human');
  const samen = M.mode === 'local' && hier.length > 1;
  return { p, ik: M.mode === 'net' ? G.myIndex() : samen ? null : hier[0], naam: M.spelers[p].name, cpu: isCpu(p), mensen: M.mode === 'net' || samen, spel: M.gid };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  let html = view === 'game' && M ? vGame() : view === 'host' ? vHost() : view === 'join' ? vJoin() : view === 'localsetup' ? vLocalSetup() : vHome();
  if (ui.sheet) {
    const inner = { settings: sheetSettings, menu: sheetMenu, rules: sheetRules, result: sheetResult }[ui.sheet];
    if (inner) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  window.W2Spel.metFocus(app, html);
  window.W2Beurt.toon(beurtNu());
}
function startCpu() {
  const sp = [{ name: G.myName() || 'Jij', type: 'human' }];
  for (let i = 0; i < S.cpus; i++) sp.push({ name: S.cpus === 1 ? 'Computer' : 'Computer ' + (i + 1), type: 'cpu', level: S.level });
  M = newMatch('cpu', sp); view = 'game'; ui.sheet = null; ui.sel = null; commit();
}
function startLocal() {
  const sp = S.local.map((p, i) => p.type === 'cpu' ? { name: 'Computer', type: 'cpu', level: p.level || S.level } : { name: (p.name || '').trim() || 'Speler ' + (i + 1), type: 'human' });
  let n = 0; sp.forEach(p => { if (p.type === 'cpu') p.name = 'Computer ' + (++n); });
  if (n === 1) sp.find(p => p.type === 'cpu').name = 'Computer';
  M = newMatch('local', sp); view = 'game'; ui.sheet = null; ui.sel = null; commit();
}
function goHome() { if (G.role) G.leave(); view = 'home'; ui.sheet = null; ui.sel = null; clearTimeout(cpuTimer); ui.busy = false; M = M && M.mode !== 'net' ? M : null; }

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign({}, window.W2Spel.spelerKnoppen(S, saveS, LEVELS), window.W2Spel.groepKnoppen({ G, S, naar: v => { view = v; }, hostStart }), {
  exit() { W2.terug(/[?&]van=kasteel\b/.test(location.search) ? '../kasteel/index.html' : '../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  rules() { ui.sheet = 'rules'; },
  menu() { ui.sheet = 'menu'; },
  close() { ui.sheet = null; },
  set({ el }) { S[el.dataset.k] = el.dataset.k === 'cpus' ? +el.dataset.v : el.dataset.v; saveS(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  new({ el }) { if (el.dataset.m === 'local') { view = 'localsetup'; return; } startCpu(); return []; },
  local() { view = 'localsetup'; },
  resume({ el }) {
    M = store.get(GKEY(el.dataset.m), null);
    if (!M) return;
    view = 'game';
    ui.sheet = M.over ? 'result' : null;
    ui.anim = M.anim && M.anim.seq;
    ui.busy = false;
    render();
    schedule();
    return [];
  },
  startlocal() { startLocal(); return []; },
  leave() { ui.sheet = null; goHome(); },
  roll() { ui.sel = null; myAct({ k: 'gooi' }); return []; },
  hold({ el }) { if (!aanZet() || M.worp === 0 || M.worp >= 3) return []; ui.sel = null; sHold(); buzz(8); myAct({ k: 'vast', i: +el.dataset.i }); return []; },
  pick({ el }) { if (!aanZet()) return []; ui.sel = ui.sel === el.dataset.id ? null : el.dataset.id; buzz(8); },
  fill() { if (!aanZet() || !ui.sel) return []; const id = ui.sel; ui.sel = null; myAct({ k: 'vak', id }); return []; },
  restart() { ui.sheet = null; if (M.mode === 'cpu') startCpu(); else startLocal(); return []; },
  again() {
    ui.sheet = null;
    if (M.mode === 'net') { M = newMatch('net', M.spelers.map(s => Object.assign({}, s))); G.publish(M); commit(); return []; }
    if (M.mode === 'cpu') startCpu(); else { M = newMatch('local', M.spelers.map(s => Object.assign({}, s))); view = 'game'; commit(); }
    return [];
  }
});

window.W2Spel.groepKlik(app, { G, ui, render, KNOP });
app.addEventListener('input', e => {
  if (G.handleInput(e)) return;
  if (e.target.dataset.in === 'pname') { S.local[+e.target.dataset.i].name = e.target.value; saveS(); }
});
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
