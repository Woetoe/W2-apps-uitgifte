// tegeltje: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.TEGELTJE, T = window.TEGELS, GAME = 'tegeltje';
const app = document.getElementById('app');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const S = Object.assign({ sound: true, vibrate: true, snel: false, land: 'nl', cpus: 1, level: 'normal' }, store.get('tt-settings', {}));
const saveS = () => store.set('tt-settings', S);
const album = store.get('tt-album', {});          // {land: [soort…]}
const saveAlbum = () => store.set('tt-album', album);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const GKEY = m => 'tt-game-' + m;

let M = null, view = 'home';
const ui = { sheet: null, sel: null, bekijk: null, busy: false, nieuw: [], nieuweTegels: null };

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, aanzet: 0.005 });
const sKlik = n => { for (let i = 0; i < Math.min(5, n || 1); i++) tone(1800 + Math.random() * 600, 0.04, 'triangle', 0.06, i * 0.06); };
const sTik = () => tone(900, 0.04, 'triangle', 0.05);
const sVloer = () => tone(170, 0.18, 'sawtooth', 0.05);
const sRonde = () => { [660, 880, 1100].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.09)); };
const sWin = () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.09)); };
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t, ms) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 2000); }

// ------------------------------------------------------------------ tekenen van tegels
const landVan = () => (M && M.opt && M.opt.land) || S.land;
const tegel = (s, opts, land) => `<svg viewBox="0 0 100 100" aria-hidden="true">${T.tegelSVG(land || landVan(), s, opts)}</svg>`;
function zetKleuren(landId) {
  const L = T.land(landId), r = document.documentElement.style;
  r.setProperty('--bg', L.bg); r.setProperty('--bg2', L.bg2); r.setProperty('--acc', L.acc);
}
const ontgrendeld = i => i === 0 || (album[T.LANDEN[i - 1].id] || []).length >= 3;
const verzameld = () => T.LANDEN.reduce((a, l) => a + (album[l.id] || []).length, 0);

// ------------------------------------------------------------------ spel
const isCpu = p => M.spelers[p].type === 'cpu' || (M.mode === 'net' && M.spelers[p].away && G.role === 'host');
function mijnPlek() {
  if (!M) return 0;
  if (M.mode === 'net') return G.myIndex();
  return 0;
}
const aanZet = () => M && !M.over && M.beurt === mijnPlek() && !isCpu(M.beurt);
function commit() {
  if (M.mode !== 'net') store.set(GKEY(M.mode), M);
  if (M.mode === 'net' && G.role === 'host') G.publish(M);
  render(); schedule();
}
function apply(p, z) {
  if (!M || M.over || p !== M.beurt) return false;
  const voor = M.ronde;
  const r = E.doe(M, p, { bron: z.bron, s: z.s, rij: z.rij });
  if (!r) return false;
  gevolgen(r, voor);
  commit();
  return true;
}
/** Een ronde is om: geluid, nieuwe muurtegels laten oplichten en je punten melden. */
function rondeOm() {
  sRonde(); buzz([20, 40, 20]);
  const u = M.rondeUitslag;
  ui.nieuw = u ? u.spelers.map(x => x.gelegd.map(g => g.r + ':' + g.k)) : [];
  const me = mijnPlek();
  if (u && u.spelers[me] && !isCpu(me)) {
    const x = u.spelers[me], pt = x.gelegd.reduce((a, g) => a + g.pt, 0);
    toast(`Ronde ${u.ronde} klaar: +${pt}${x.straf ? ' · vloer ' + x.straf : ''}`, 2400);
  }
}
/** Geluid en meldingen na een zet (ook voor wie meekijkt). */
function gevolgen(r, rondeVoor) {
  const l = M.laatste;
  if (l) { sKlik(l.aantal); if (l.vloer) sVloer(); }
  if (M.ronde !== rondeVoor || M.over) rondeOm();
  if (M.over) { ui.sheet = 'result'; eind(); }
  if (aanZet()) buzz(20);
}
function eind() {
  const me = mijnPlek();
  if (me < 0 || !M.spelers[me] || M.spelers[me].type !== 'human') return;
  const klaar = store.get('tt-verzameld', []);
  if (klaar.includes(M.gid)) return;
  store.set('tt-verzameld', klaar.concat(M.gid).slice(-30));
  const B = M.borden[me], land = landVan();
  const nieuw = [];
  album[land] = album[land] || [];
  for (let s = 0; s < 5; s++) if (E.opMuur(B, s) >= 3 && !album[land].includes(s)) { album[land].push(s); nieuw.push(s); }
  album[land].sort();
  saveAlbum();
  ui.nieuweTegels = { land, nieuw };
  const u = E.uitslag(M);
  if (u[0].i === me) sWin();
}
function myAct(z) {
  if (!aanZet()) return;
  ui.sel = null;
  if (M.mode === 'net' && G.role === 'join') { G.act(Object.assign({ gid: M.gid, seq: M.seq }, z)); return; }
  apply(M.beurt, z);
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
    if (!M || M.gid !== gid || M.seq !== seq || M.beurt !== p || M.over) return;
    const z = E.computer(M, p, M.spelers[p].level || 'normal');
    if (z) apply(p, z);
  }, S.snel ? 450 : 1100);
}

// ------------------------------------------------------------------ meer telefoons
const G = window.W2Groep(GAME, {
  naam: 'Tegeltjetegeltje', max: 4,
  onChange: () => render(),
  view: (st) => Object.assign({}, st, { zak: st.zak.length, doos: st.doos.length }),
  onAct(p, a) {
    if (!M || !a || a.gid !== M.gid) { if (M) G.publish(M); return; }
    if (!apply(p, a)) G.publish(M);
  },
  onAway(p) { if (M) { M.spelers[p].away = true; commit(); } },
  onBack(p) { if (M) { M.spelers[p].away = false; M.seq++; G.publish(M); } },
  onState(s) {
    const prev = M;
    M = s; view = 'game'; ui.busy = false;
    if (prev && prev.gid === M.gid && prev.seq !== M.seq) gevolgen(null, prev.ronde);
    else if (M.over) { ui.sheet = 'result'; eind(); }
    if (!prev || prev.gid !== M.gid) { ui.sel = null; ui.bekijk = null; }
    render();
  }
});
function hostStart() {
  const sp = G.seats.map(s => ({ name: s.name, type: s.type, level: s.level || S.level, tok: s.tok }));
  M = E.nieuwSpel(sp, { land: S.land }); M.mode = 'net';
  view = 'game'; ui.sheet = null; ui.sel = null; ui.bekijk = null; ui.nieuweTegels = null;
  G.start(M); commit();
}
function startCpu() {
  const sp = [{ name: G.myName() || 'Jij', type: 'human' }];
  const namen = ['Willem', 'Ana', 'Yasmin', 'Kenji'];
  for (let i = 0; i < S.cpus; i++) sp.push({ name: namen[i] + ' 🤖', type: 'cpu', level: S.level });
  M = E.nieuwSpel(sp, { land: S.land }); M.mode = 'cpu';
  view = 'game'; ui.sheet = null; ui.sel = null; ui.bekijk = null; ui.nieuw = []; ui.nieuweTegels = null;
  commit();
}
function goHome() { if (G.role) G.leave(); view = 'home'; ui.sheet = null; ui.sel = null; clearTimeout(cpuTimer); ui.busy = false; M = M && M.mode !== 'net' ? M : null; }

// ------------------------------------------------------------------ schermen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="8" height="14" rx="2"/><path d="M5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8"/></svg>',
  join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
  boek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M13 16.5h7M16.5 13v7" stroke-linecap="round"/></svg>'
};
function landenHTML() {
  return `<div class="landen">${T.LANDEN.map((L, i) => {
    const open = ontgrendeld(i), n = (album[L.id] || []).length;
    return `<button class="land${open ? '' : ' dicht'}" data-a="${open ? 'land' : 'landdicht'}" data-l="${L.id}" aria-pressed="${S.land === L.id}">
      <span class="mini">${[0, 1, 2].map(s => `<span class="t">${tegel(s, { klein: true }, L.id)}</span>`).join('')}</span>
      <span>${L.vlag} ${esc(L.naam)}</span><span style="color:var(--muted);font-weight:600">${open ? n + '/5' : '🔒'}</span></button>`;
  }).join('')}</div>`;
}
function vHome() {
  zetKleuren(S.land);
  const cpu = store.get(GKEY('cpu'), null), loopt = cpu && !cpu.over && cpu.gid;
  const L = T.land(S.land);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Tegeltje&shy;tegeltje</h1><p class="muted" style="margin-top:8px">Leg de mooiste muur, en verzamel tegels uit de hele wereld</p></div>
      <div class="tiles">${[0, 1, 2, 3].map(s => `<span class="t">${tegel(s, {}, S.land)}</span>`).join('')}</div></div>
    ${loopt ? `<div class="resume"><button class="btn" data-a="resume">Verder · ronde ${cpu.ronde} (${esc(T.land(cpu.opt.land).stijl)})</button><button class="btn quiet" data-a="cpu">Nieuw</button></div>` : ''}
    <div class="group"><span class="t2" style="font-weight:700">Tegels van ${L.vlag} ${esc(L.naam)} · ${esc(L.stijl)}</span>${landenHTML()}</div>
    <div class="choices">
      ${window.W2Potje ? window.W2Potje.regel('tegeltje') : ''}
      <button class="choice" data-a="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${S.cpus} ${S.cpus === 1 ? 'tegenstander' : 'tegenstanders'} · ${LEVELS[S.level].toLowerCase()} · aanpassen bij het tandwiel</span></span></button>
      <button class="choice" data-a="host" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>${G.available() ? '2 tot 4 telefoons, dichtbij of via internet; lege plekken speelt de computer' : 'Werkt alleen in de app of met internet'}</span></span></button>
      <button class="choice" data-a="join" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>Bij iemand die een spel maakte</span></span></button>
      <button class="choice" data-a="album"><span class="ic">${IC.boek}</span><span><b>Tegelalbum</b><span>${verzameld()} van ${T.LANDEN.length * 5} tegels verzameld</span></span></button>
      <button class="btn quiet" data-a="rules">Spelregels</button>
    </div></div>`;
}
function vHost() {
  zetKleuren(S.land);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Tegeltjetegeltje</button></div><h1 style="font-size:32px">Spel maken</h1>
    ${G.hostHTML({ seatNote: (s) => s.type === 'cpu' ? 'computer · ' + LEVELS[s.level || S.level].toLowerCase() : s.host ? 'jij' : 'doet mee' })}
    <div class="group"><span class="t2" style="font-weight:700">Met de tegels van</span>${landenHTML()}</div>
    <button class="btn quiet" data-a="addcpu" ${G.seats.length >= 4 ? 'disabled' : ''}>+ Computer erbij</button>
    <button class="btn" data-a="hoststart" ${G.seats.length >= 2 ? '' : 'disabled'}>Beginnen</button>
    <p class="muted" style="font-size:14px">Iedereen legt op zijn eigen telefoon; je ziet live wat de anderen pakken.</p></div>`;
}
function vJoin() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Tegeltjetegeltje</button></div><h1 style="font-size:32px">Meedoen</h1>${G.joinHTML()}</div>`;
}
function vAlbum() {
  zetKleuren(S.land);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Tegeltjetegeltje</button></div>
    <h1 style="font-size:32px">Tegelalbum</h1><p class="muted" style="margin:0">Leg in een spel minstens 3 tegels van een soort op je muur, dan komt die tegel in je album. Met 3 tegels van een land speel je het volgende land vrij.</p>
    <div class="album">${T.LANDEN.map((L, i) => {
      const open = ontgrendeld(i), heb = album[L.id] || [];
      return `<div class="acard${open ? '' : ' dicht'}"><div class="kop"><div><b>${L.vlag} ${esc(L.naam)}</b><small>${esc(L.stijl)} · ${heb.length}/5</small></div>${open ? `<button class="btn sm" data-a="speelland" data-l="${L.id}">Spelen</button>` : '<span>🔒</span>'}</div>
        <div class="arij">${L.tegels.map((t, s) => heb.includes(s) ? `<figure><span class="t">${tegel(s, {}, L.id)}</span><figcaption>${esc(t[0])}</figcaption></figure>` : `<figure><span class="nog">?</span><figcaption>${open ? esc(t[0]) : ''}</figcaption></figure>`).join('')}</div>
        ${open ? `<p>${esc(L.feit)}</p>` : `<p>Verzamel eerst 3 tegels uit ${esc(T.LANDEN[i - 1].naam)}.</p>`}</div>`;
    }).join('')}</div></div>`;
}

/** Wie er aan de beurt is en wat je nu kunt doen. */
function marktStatus(mijn, sel) {
  const p = M.beurt, naam = esc(M.spelers[p].name);
  if (mijn) return sel ? `${sel.n} × ${esc(T.tegelNaam(landVan(), sel.s))}<small>Tik op een groene rij van je bord, of op de vloer</small>` : `Jij bent aan de beurt<small>Tik op een tegel: je pakt alle tegels van die soort${sel === null && M.startInMidden ? '. Wie als eerste uit het midden pakt, krijgt de startsteen (−1) en begint de volgende ronde' : ''}</small>`;
  return `${naam} ${isCpu(p) ? 'denkt na…' : 'is aan de beurt'}`;
}
/** Wat er als laatste gelegd is. */
function laatsteZet() {
  const l = M.laatste;
  return l ? `<small>${esc(M.spelers[l.p].name)}: ${l.aantal} × ${esc(T.tegelNaam(landVan(), l.s))} ${l.rij === -1 ? 'op de vloer' : 'op rij ' + (l.rij + 1)}${l.vloer && l.rij !== -1 ? ' (' + l.vloer + ' op de vloer)' : ''}${l.start ? ' + startsteen' : ''}</small>` : '';
}
function vMarkt() {
  const mijn = aanZet();
  const sel = ui.sel;
  const fabs = M.fabrieken.map((f, i) => `<div class="fab${f.length ? '' : ' leeg'}">${f.map(s => {
    const on = sel && sel.bron === i && sel.s === s, dim = sel && !on;
    return `<button class="tile${on ? ' sel' : ''}${dim ? ' dim' : ''}" data-a="pak" data-b="${i}" data-s="${s}" aria-label="${esc(T.tegelNaam(landVan(), s))}" ${mijn ? '' : 'tabindex="-1"'}>${tegel(s, { klein: true })}</button>`;
  }).join('')}</div>`).join('');
  const groepen = [0, 1, 2, 3, 4].map(s => [s, M.midden.filter(t => t === s).length]).filter(x => x[1]);
  const mid = (M.startInMidden ? '<span class="start" title="Startsteen">1</span>' : '') + groepen.map(([s, n]) => {
    const on = sel && sel.bron === -1 && sel.s === s, dim = sel && !on;
    return `<span class="stapel"><button class="tile${on ? ' sel' : ''}${dim ? ' dim' : ''}" data-a="pak" data-b="-1" data-s="${s}" aria-label="${n} × ${esc(T.tegelNaam(landVan(), s))} uit het midden">${tegel(s, { klein: true })}</button><span class="n">${n}</span></span>`;
  }).join('');
  const status = marktStatus(mijn, sel);
  const log = laatsteZet();
  return `<div class="markt"><div class="fabs">${fabs}</div><div class="midden">${mid || '<span class="leeg-mid">Midden: leeg</span>'}</div></div>
    <div class="status">${status}${!sel ? log : ''}</div>`;
}
/** De vakjes van patroonrij r (r + 1 lang, rechts uitgelijnd). */
function patroonVakken(rij, r) {
  let cel = '';
  for (let k = 0; k < 5; k++) {
    const plek = k - (4 - r);   // 0..r van links naar rechts in de rij
    if (plek < 0) { cel += '<span></span>'; continue; }
    const vol = 4 - k < rij.n;   // vullen van rechts naar links
    cel += `<span class="vak p${vol ? ' vol' : ''}">${vol ? tegel(rij.s, { klein: true }) : ''}</span>`;
  }
  return cel;
}
function muurRij(B, r, nieuw) {
  let h = '';
  for (let k = 0; k < 5; k++) {
    const s = E.muurSoort(r, k), op = B.muur[r][k];
    h += `<span class="muurvak${op && nieuw.has(r + ':' + k) ? ' nieuw' : ''}">${tegel(s, op ? { klein: true } : { vaag: true })}</span>`;
  }
  return h;
}
/** Eén patroonrij (met knop) en de muurrij ernaast. */
function bordRij(B, r, { sel, nieuw }) {
  let h = '';
  const rij = B.rijen[r], magHier = sel && E.past(B, r, sel.s);
  const cls = sel ? (magHier ? ' ok' : ' nee') : '';
  const cel = patroonVakken(rij, r);
  h += `<button class="rijknop${cls}" data-a="rij" data-r="${r}" ${magHier ? '' : 'aria-disabled="true"'} aria-label="Patroonrij ${r + 1}"><span style="display:contents" class="${cls}">${cel}</span></button><span></span>`;
  return h + muurRij(B, r, nieuw);
}
function vloerHTML(B) {
  return E.VLOER.map((pt, i) => {
    const t = B.vloer[i];
    return `<span><span class="vak${t != null ? ' vol' : ''}">${t === E.START ? '<span class="start">1</span>' : t != null ? tegel(t, { klein: true }) : ''}</span><span class="pt">${pt}</span></span>`;
  }).join('');
}
function vBord(p) {
  const B = M.borden[p], mijn = aanZet() && p === mijnPlek(), sel = mijn ? ui.sel : null;
  const nieuw = new Set((ui.nieuw[p] || []));
  let h = '';
  for (let r = 0; r < 5; r++) {
    h += bordRij(B, r, { sel, nieuw });
  }
  const vloer = vloerHTML(B);
  const bonus = M.over && B.bonus ? ` · bonus +${B.bonus.totaal}` : '';
  return `<div class="bord"><div class="kop"><span>${esc(M.spelers[p].name)}${M.spelers.length > 1 ? ' · tik op een naam voor een ander bord' : ''}</span><b>${B.score}</b></div>
    <div class="raster">${h}</div>
    <div class="lbl"><span>Vloer</span><span>${bonus}</span></div>
    <button class="vloer${sel ? ' ok' : ''}" data-a="rij" data-r="-1" aria-label="Op de vloer leggen">${vloer}</button></div>`;
}
function vGame() {
  zetKleuren(landVan());
  const L = T.land(landVan());
  const me = mijnPlek();
  const toon = ui.bekijk != null && M.borden[ui.bekijk] ? ui.bekijk : (me >= 0 && M.borden[me] ? me : 0);
  const lost = M.mode === 'net' ? G.lostHTML() : '';
  const chips = M.spelers.map((s, i) => `<button class="pchip${i === M.beurt && !M.over ? ' on' : ''}${i === toon ? ' view' : ''}" data-a="bekijk" data-i="${i}">${esc(s.name)}${s.away ? ' (weg)' : ''} <span class="sc">${M.borden[i].score}</span></button>`).join('');
  return `<div class="wrap">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Ronde ${M.ronde}</b>${L.vlag} ${esc(L.stijl)}</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${lost}
    <div class="players">${chips}</div>
    ${M.over ? '<button class="btn" data-a="showresult">Uitslag bekijken</button>' : vMarkt()}
    ${vBord(toon)}
  </div>`;
}

// ------------------------------------------------------------------ onderbladen
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</div>`; }
function tog(key, title) { return `<div class="row"><b>${title}</b><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t2" style="font-weight:700">Computers</span>${segBtns('cpus', [[1, '1'], [2, '2'], [3, '3']])}</div>
    <div class="group"><span class="t2" style="font-weight:700">Niveau</span>${segBtns('level', Object.entries(LEVELS))}</div>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}${tog('snel', 'Computer speelt snel')}</div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="settings">Instellingen</button>
    ${M && M.mode === 'cpu' ? '<button class="btn quiet" data-a="cpu">Opnieuw beginnen</button>' : ''}
    ${M && M.mode === 'net' ? '<button class="btn quiet" data-a="leave">Spel verlaten</button>' : ''}</div>`;
}
function sheetRules() {
  return `<div class="sheet-head"><h2>Spelregels</h2>${close('Sluiten')}</div><div class="rules">
    <p><b>Doel:</b> de meeste punten met je tegelmuur.</p>
    <p><b>Je beurt:</b> pak álle tegels van één soort uit een werkplaats (de ronde schijven). De rest gaat naar het midden. Of pak alle tegels van één soort uit het midden: wie dat als eerste doet, krijgt ook de startsteen <b>1</b>. Die kost 1 punt op je vloer, maar je begint de volgende ronde.</p>
    <p><b>Leggen:</b> leg de tegels op één patroonrij (rij 1 heeft 1 plek, rij 5 heeft er 5). Een rij mag maar één soort bevatten, en niet een soort die al in die rij van je muur ligt. Wat niet past valt op de vloer: −1, −1, −2, −2, −2, −3, −3.</p>
    <p><b>Einde ronde:</b> zijn alle werkplaatsen en het midden leeg, dan schuift van elke volle patroonrij één tegel naar de muur, op de vaste plek van die soort. De rest van die rij gaat weg. Een losse tegel = 1 punt. Sluit hij aan, dan tel je alle tegels in de rij én in de kolom waar hij aan vastzit.</p>
    <p><b>Einde spel:</b> na de ronde waarin iemand een hele rij van zijn muur vol heeft. Bonus: +2 per volle rij, +7 per volle kolom, +10 per soort die 5 keer op je muur ligt.</p>
    <p><b>Tegelalbum:</b> leg je in een spel minstens 3 tegels van een soort op je muur, dan verzamel je die tegel. Acht landen, elk met 5 tegels in hun eigen stijl. Met 3 tegels van een land speel je het volgende vrij.</p>
    <p class="muted" style="font-size:13px">Een eigen versie van het tegellegspel Azul, met eigen tegeltekeningen.</p></div>`;
}
function sheetResult() {
  if (!M || !M.over) return '';
  const u = E.uitslag(M), me = mijnPlek();
  const wint = u[0].i === me;
  const rij = x => { const B = M.borden[x.i], b = B.bonus || { rijen: 0, kolommen: 0, soorten: 0, totaal: 0 }; return `<tr class="${x.i === u[0].i ? 'w' : ''}"><td>${esc(M.spelers[x.i].name)}</td><td>${b.rijen}</td><td>${b.kolommen}</td><td>${b.soorten}</td><td><b>${x.score}</b></td></tr>`; };
  const nt = ui.nieuweTegels;
  const L = T.land(landVan());
  return `<div class="result"><h2>${wint ? 'Gewonnen!' : esc(M.spelers[u[0].i].name) + ' wint'}</h2>
    <table class="rank"><tr><th>Speler</th><th>Rijen</th><th>Kolom</th><th>Soort</th><th>Punten</th></tr>${u.map(rij).join('')}</table>
    ${nt && nt.nieuw.length ? `<p style="margin:6px 0 0;font-weight:800">Nieuw in je album ${L.vlag}</p><div class="nieuwe">${nt.nieuw.map(s => `<span class="t">${tegel(s, {}, nt.land)}</span>`).join('')}</div><p class="muted" style="margin:0;font-size:14px">${nt.nieuw.map(s => esc(T.tegelNaam(nt.land, s))).join(', ')} · ${(album[nt.land] || []).length}/5 van ${esc(L.naam)}</p>`
      : nt ? '<p class="muted" style="font-size:14px">Geen nieuwe tegels: leg 3 tegels van een soort op je muur om er een te verzamelen.</p>' : ''}
  </div>
  <div class="list">${M.mode !== 'net' || G.role === 'host' ? '<button class="btn" data-a="again">Nog een potje</button>' : '<p class="muted" style="text-align:center">Wie het spel maakte, kan een nieuw potje beginnen.</p>'}
    <button class="btn quiet" data-a="album">Tegelalbum</button><button class="btn quiet" data-a="close">Borden bekijken</button></div>`;
}

function meldPotje() {
  window.W2Spel.meldPotje('tegeltje', M, S.level, ik => {
    const l = E.uitslag(M), top = l[0];
    const gelijk = l.filter(x => x.score === top.score && x.rijen === top.rijen).map(x => x.i);
    return !gelijk.includes(ik) ? 'v' : gelijk.length > 1 ? 'g' : 'w';
  });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !M || M.over || G.lostHost) return null;
  const p = M.beurt;
  return { p, ik: mijnPlek(), naam: M.spelers[p].name, cpu: isCpu(p), mensen: M.mode === 'net', spel: M.gid };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  let html = view === 'game' && M ? vGame() : view === 'host' ? vHost() : view === 'join' ? vJoin() : view === 'album' ? vAlbum() : vHome();
  if (ui.sheet) {
    const inner = { settings: sheetSettings, menu: sheetMenu, rules: sheetRules, result: sheetResult }[ui.sheet];
    if (inner) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  window.W2Spel.metFocus(app, html);
  window.W2Beurt.toon(beurtNu());
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign({}, window.W2Spel.groepKnoppen({ G, S, naar: v => { view = v; }, hostStart }), {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  rules() { ui.sheet = 'rules'; },
  menu() { ui.sheet = 'menu'; },
  close() { ui.sheet = null; },
  showresult() { ui.sheet = 'result'; },
  set({ el }) { S[el.dataset.k] = el.dataset.k === 'cpus' ? +el.dataset.v : el.dataset.v; saveS(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  land({ el }) { S.land = el.dataset.l; saveS(); },
  landdicht({ el }) { const i = T.LANDEN.findIndex(l => l.id === el.dataset.l); toast('Verzamel eerst 3 tegels uit ' + T.LANDEN[i - 1].naam); return []; },
  album() { if (G.role && M && M.mode === 'net') { ui.sheet = null; goHome(); } view = 'album'; ui.sheet = null; },
  speelland({ el }) { S.land = el.dataset.l; saveS(); view = 'home'; },
  cpu() { startCpu(); return []; },
  resume() {
    M = store.get(GKEY('cpu'), null);
    if (!M) return;
    view = 'game';
    ui.sheet = M.over ? 'result' : null;
    ui.busy = false;
    ui.sel = null;
    ui.nieuw = [];
    render();
    schedule();
    return [];
  },
  leave() { ui.sheet = null; goHome(); },
  bekijk({ el }) { const i = +el.dataset.i; ui.bekijk = ui.bekijk === i ? null : i; },
  pak({ el }) {
    if (!aanZet()) { if (M && !M.over) toast(M.spelers[M.beurt].name + ' is aan de beurt'); return []; }
    const bron = +el.dataset.b, s = +el.dataset.s;
    if (ui.sel && ui.sel.bron === bron && ui.sel.s === s) { ui.sel = null; return; }
    const tegels = bron === -1 ? M.midden : M.fabrieken[bron];
    ui.sel = { bron, s, n: tegels.filter(t => t === s).length };
    ui.bekijk = null;
    sTik();
    buzz(6);
  },
  rij({ el }) {
    if (!aanZet()) return [];
    if (!ui.sel) { toast('Kies eerst tegels uit een werkplaats of het midden'); return []; }
    const r = +el.dataset.r;
    if (!E.past(M.borden[mijnPlek()], r, ui.sel.s)) {
        const B = M.borden[mijnPlek()], rij = B.rijen[r];
        toast(rij.n >= r + 1 ? 'Deze rij is al vol' : rij.n && rij.s !== ui.sel.s ? 'Hier liggen al andere tegels' : 'Deze tegel ligt al op je muur in die rij');
        return [];
      }
    myAct({ bron: ui.sel.bron, s: ui.sel.s, rij: r });
    return [];
  },
  again() {
    ui.sheet = null;
    ui.nieuweTegels = null;
    if (M.mode === 'net') { const sp = M.spelers.map(s => Object.assign({}, s)); M = E.nieuwSpel(sp, { land: S.land }); M.mode = 'net'; G.publish(M); commit(); return []; }
    startCpu();
    return [];
  }
});

window.W2Spel.groepKlik(app, { G, ui, render, KNOP });
app.addEventListener('input', e => { if (G.handleInput(e)) return; });
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (ui.sel) { ui.sel = null; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
