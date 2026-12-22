// dagwoord: het script van de pagina (stond eerder in index.html).
'use strict';
(function () {
const E = window.DAGW, ST = window.DWStand;
const app = document.getElementById('app');
const esc = window.W2Spel.esc;

// ------------------------------------------------------------------ opslag
const KEY = 'dagwoord';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || {};
S.dagen = S.dagen || {}; S.gepost = S.gepost || {};
if (S.delen == null) S.delen = true;
if (S.geluid == null) S.geluid = true;
if (S.trillen == null) S.trillen = true;
S.oefenStats = S.oefenStats || { gespeeld: 0, geraden: 0 };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const buzz = p => { if (S.trillen) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

const toon = window.W2Spel.toon({ aan: () => S.geluid, vol: 0.08 });
const tone = (f, d, vol, delay) => toon(f, d, 'triangle', vol, delay);
const sTik = () => tone(900, 0.03, 0.04);
const sWin = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 0.1, 1.6 + i * 0.1)); };

function toast(t, ms) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), ms || 1800);
}

// ------------------------------------------------------------------ wat er gespeeld wordt
// spel = { soort: 'dag', datum } of { soort: 'oefen' }
let spel = { soort: 'dag', datum: E.vandaag() };
let invoer = E.invoer(), sheet = null, onthul = -1, schud = false, winRij = -1;

function rec() {
  if (spel.soort === 'oefen') {
    if (!S.oefen || S.oefen.klaar && S.oefen.nieuw) S.oefen = { doel: E.oefenWoord(), gokken: [], klaar: false, geraden: false };
    return S.oefen;
  }
  const d = spel.datum;
  if (!S.dagen[d]) S.dagen[d] = { gokken: [], klaar: false, geraden: false, laat: d !== E.vandaag(), moeilijk: !!S.moeilijk };
  return S.dagen[d];
}
const doel = () => spel.soort === 'oefen' ? rec().doel : E.woordVan(spel.datum);

function typ(l) {
  const r = rec(); if (r.klaar || onthul >= 0) return;
  E.invoerTyp(invoer, l); sTik(); teken();
}
// ␣: vakje open laten en door naar het volgende
function openVak() { const r = rec(); if (r.klaar || onthul >= 0) return; E.invoerOpen(invoer); sTik(); teken(); }
function terug() { if (onthul >= 0) return; E.invoerWis(invoer); teken(); }
function naar(i) { const r = rec(); if (r.klaar || onthul >= 0) return; E.invoerNaar(invoer, i); teken(); }
function raad() {
  const r = rec(); if (r.klaar || onthul >= 0) return;
  const w = E.schoon(E.invoerWoord(invoer));
  const mis = waaromNiet(r, w);
  if (mis) return fout(mis);
  r.gokken.push(w); invoer = E.invoer();
  onthul = r.gokken.length - 1;
  const goed = w === doel();
  if (goed || r.gokken.length >= E.BEURTEN) afgelopen(r, goed);
  save();
  teken();
  buzz(15);
  setTimeout(() => {
    onthul = -1;
    if (r.klaar) uitslag(r);
    teken();
    setTimeout(() => { winRij = -1; }, 900);
  }, 5 * 280 + 250);
}
/** Waarom dit woord (nog) niet geraden kan worden, of '' als het mag. */
function waaromNiet(r, w) {
  if (!E.invoerVol(invoer)) return E.invoerLeeg(invoer) ? 'Typ een woord van 5 letters' : 'Vul alle 5 vakjes';
  if (!E.geldig(w)) return 'Dat woord kennen we niet';
  if (r.moeilijk || (spel.soort === 'oefen' && S.moeilijk)) return E.moeilijkFout(w, r.gokken, doel()) || '';
  return '';
}
function afgelopen(r, goed) {
  r.klaar = true; r.geraden = goed;
  if (spel.soort === 'oefen') { S.oefenStats.gespeeld++; if (goed) S.oefenStats.geraden++; }
}
/** Na het omdraaien van de laatste rij: feest of het woord laten zien, en de stand bijwerken. */
function uitslag(r) {
  if (r.geraden) { winRij = r.gokken.length - 1; sWin(); buzz([30, 40, 30, 40, 80]); toast(['Geniaal!', 'Knap!', 'Heel goed!', 'Mooi zo!', 'Goed gedaan', 'Op het nippertje!'][r.gokken.length - 1]); }
  else toast('Het woord was ' + doel().toUpperCase(), 2600);
  if (spel.soort === 'dag') { laadStand(); meldHs(); }
}
function fout(t) { schud = true; toast(t); buzz([20, 40, 20]); teken(); setTimeout(() => { schud = false; }, 450); }

// ------------------------------------------------------------------ highscorelijst (Dagelijkse challenges op Spellen)
// Alleen een woord dat je op de dag zelf raadde telt (ingehaalde dagen en oefenen niet). 1 beurt = 600 … 6 beurten = 100.
function meldHs() {
  const H = window.W2Scores; if (!H) return Promise.resolve();
  const vd = E.vandaag(), klus = [];
  for (let i = 0; i < 7; i++) {
    const d = E.plusDagen(vd, -i), r = S.dagen[d];
    if (r && r.klaar && !r.laat && !H.mijn('dagwoord', d)) klus.push(H.meld('dagwoord', d, r.geraden ? (7 - r.gokken.length) * 100 : 0, (r.geraden ? r.gokken.length : 'X') + '/6'));
  }
  return Promise.all(klus).then(() => H.inhalen()).catch(() => {});
}
// ------------------------------------------------------------------ stand met je groepen
let standTab = 'vandaag', standData = null, standBezig = false;
async function plaatsOpen() {
  if (!S.delen || !ST || !ST.aan() || navigator.onLine === false) return false;
  let iets = false;
  for (const [d, b] of nogTePlaatsen()) {
    const n = await ST.plaats({ datum: d, nr: E.nummer(d), beurten: b });
    if (n) { S.gepost[d] = b; iets = true; }
  }
  if (iets) save();
  return iets;
}
/** De laatste zeven dagen die klaar zijn maar (zo) nog niet gedeeld: [[datum, beurten]]. */
function nogTePlaatsen() {
  const vd = E.vandaag(), uit = [];
  for (let i = 0; i < 7; i++) {
    const d = E.plusDagen(vd, -i), r = S.dagen[d];
    if (!r || !r.klaar) continue;
    const b = r.geraden ? r.gokken.length : 0;
    if (S.gepost[d] !== b) uit.push([d, b]);
  }
  return uit;
}
async function laadStand() {
  if (!ST || !ST.aan() || standBezig) return;
  standBezig = true;
  try { await plaatsOpen(); standData = E.stand(await ST.haal(E.plusDagen(E.vandaag(), -6)), E.vandaag()); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'gegevens'); }
  standBezig = false;
  tekenStand();
}
const standScore = m => (standTab === 'week' ? `<span class="small">${m.dagen}×</span><span class="sc">${m.score}</span>` : `<span class="sc">${m.beurten ? m.beurten + '/6' : 'X/6'}</span>`);
function standLijst() {
  if (!standData) return `<p class="small">${navigator.onLine === false ? 'Geen internet: de stand komt zodra je weer online bent.' : 'Stand ophalen…'}</p>`;
  const L = standTab === 'week' ? standData.week : standData.vandaag;
  if (!L.length) return `<p class="small">${standTab === 'week' ? 'Deze week heeft nog niemand gespeeld.' : 'Jij bent de eerste vandaag.'}</p>`;
  return L.map((m, i) => `<div class="pl${m.ik ? ' ik' : ''}"><span class="nr">${i + 1}</span><i class="dot" style="background:${esc(m.kleur || '#a8998a')}"></i><span class="nm">${esc(m.naam)}${m.ik ? ' (jij)' : ''}</span>${standScore(m)}</div>`).join('');
}
function tekenStand() {
  const el = document.getElementById('groepstand'); if (!el) return;
  if (!ST || !ST.aan()) { el.innerHTML = `<p class="small">Zit je in een Samen-groep? Dan zie je hier wie van jullie het woord het snelst raadde.</p>`; return; }
  const gr = ST.groepen().map(g => (g.emoji && g.slot ? g.emoji + ' ' : '') + g.naam).join(', ');
  const lijst = standLijst();
  el.innerHTML = `<div class="bh"><b>Met je groepen</b><div class="seg2"><button data-a="tab" data-t="vandaag" aria-pressed="${standTab === 'vandaag'}">Vandaag</button><button data-a="tab" data-t="week" aria-pressed="${standTab === 'week'}">7 dagen</button></div></div>
    ${lijst}
    <p class="small">${standTab === 'week' ? 'Punten: in 1 beurt 6, in 6 beurten 1. ' : ''}${S.delen ? 'Je uitslag gaat versleuteld naar: ' + esc(gr) + '.' : 'Je deelt je uitslag niet; je ziet wel die van de anderen.'} <button class="linkbtn" data-a="delen">${S.delen ? 'Niet meer delen' : 'Weer delen'}</button></p>`;
}

// ------------------------------------------------------------------ tekenen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  stats: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 20V12M12 20V5M19 20v-5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  wis: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9l5 6M17 9l-5 6" stroke-linecap="round"/></svg>'
};
/** Eén vakje van het bord: geraden (met kleur en animatie), getypt, of leeg. */
function vakje(i, j, g, k, huidig) {
  const l = g ? g[j] : huidig ? (invoer.l[j] || '') : '';
  let [cls, st] = g ? geradenVak(i, j, k) : ['tl' + (l ? ' f' : ''), ''], vak = '';
  // in de rij die je typt: tik op een vakje om daar te typen (de cursor is het omlijnde vakje)
  if (huidig && onthul < 0) { vak = ` data-a="vak" data-j="${j}"`; if (j === invoer.pos) cls += ' cur'; }
  return `<div class="${cls}" style="${st}"${vak}>${esc(l)}</div>`;
}
function geradenVak(i, j, k) {
  const cls = 'tl ' + k[j];
  if (i === onthul) return [cls + ' flip', `animation-delay:${j * 280}ms`];
  if (i === winRij) return [cls + ' win', `animation-delay:${j * 90}ms`];
  return [cls, ''];
}
function bord() {
  const r = rec(), d = doel();
  let h = `<div class="board">`;
  for (let i = 0; i < E.BEURTEN; i++) {
    const g = r.gokken[i];
    const k = g ? E.kleuren(g, d) : null;
    const huidig = !g && i === r.gokken.length && !r.klaar;
    h += `<div class="rowg${huidig && schud ? ' shake' : ''}">`;
    for (let j = 0; j < E.LEN; j++) h += vakje(i, j, g, k, huidig);
    h += '</div>';
  }
  return h + '</div>';
}
function toetsenbord() {
  const r = rec(), k = E.toetsen(onthul >= 0 ? r.gokken.slice(0, onthul) : r.gokken, doel());
  const rij = s => s.split('').map(l => `<button class="k ${k[l] || ''}" data-k="${l}">${l}</button>`).join('');
  return `<div class="kb"><div class="kr">${rij('qwertyuiop')}</div><div class="kr">${rij('asdfghjkl')}<button class="k sp" data-k="open" aria-label="Vakje open laten">␣</button></div>
    <div class="kr"><button class="k wide" data-k="enter">Raad</button>${rij('zxcvbnm')}<button class="k wide" data-k="wis" aria-label="Wissen">${IC.wis}</button></div></div>`;
}
function wachtTot() {
  const nu = new Date(), morgen = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + 1);
  const s = Math.max(0, Math.floor((morgen - nu) / 1000));
  return Math.floor(s / 3600) + ' uur ' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ' min';
}
function klaarKaart() {
  const r = rec();
  if (spel.soort === 'oefen') return `<div class="card solved"><h2>${r.geraden ? 'Geraden in ' + r.gokken.length + '!' : 'Helaas'}</h2>
    <div class="word">${esc(doel())}</div>
    <p class="small">Oefenen: ${S.oefenStats.geraden} van ${S.oefenStats.gespeeld} geraden</p>
    <div class="btnrow"><button class="btn" data-a="oefen">Nog een woord</button><button class="btn quiet" data-a="dag">Woord van vandaag</button></div></div>`;
  const vd = spel.datum === E.vandaag();
  return `<div class="card solved"><h2>${r.geraden ? 'Geraden in ' + r.gokken.length + '!' : 'Helaas, niet geraden'}</h2>
    <div class="word">${esc(doel())}</div>
    <p class="small">${vd ? 'Nieuw woord over ' + wachtTot() : 'Ingehaald: ' + E.mooi(spel.datum) + ' (telt niet voor je reeks)'}</p>
    <div class="btnrow"><button class="btn" data-a="deel">Delen</button><button class="btn quiet" data-a="oefen">Oefenen</button></div>
    ${vd ? `<p class="small">${window.W2Speler && W2Speler.get() ? 'Je score staat in de highscores bij Dagelijkse challenges (Spellen).' : 'Wil je in de highscores bij Dagelijkse challenges? <a href="../speler/index.html?terug=' + encodeURIComponent('../dagwoord/index.html') + '" style="color:var(--accent)">Maak je speler</a>.'}</p>` : ''}</div>
    ${vd ? '<div class="card" id="groepstand"></div>' : ''}`;
}
function vSpel() {
  const r = rec();
  const titel = spel.soort === 'oefen' ? 'Oefenen' : 'Woord van de dag';
  const sub = spel.soort === 'oefen' ? 'Telt niet mee' : '#' + E.nummer(spel.datum) + ' · ' + E.mooi(spel.datum, true) + (r.moeilijk ? ' · moeilijk' : '');
  return `<div class="wrap">
    <div class="top"><button class="iconbtn" data-a="exit" aria-label="Terug">${IC.back}</button>
      <div class="t"><b>${titel}</b><span>${sub}</span></div>
      <button class="iconbtn" data-a="stats" aria-label="Statistiek">${IC.stats}</button><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${bord()}
    ${r.klaar && onthul < 0 ? klaarKaart() : toetsenbord()}
  </div>`;
}
function sheetStats() {
  const st = E.statistiek(S.dagen, E.vandaag()), mx = Math.max(1, ...st.verdeling);
  const r = S.dagen[E.vandaag()], mijn = r && r.klaar ? (r.geraden ? r.gokken.length - 1 : 6) : -1;
  return `<div class="bh"><h2>Statistiek</h2><button class="btn quiet" data-a="close" style="min-height:40px;padding:8px 14px">Sluiten</button></div>
    <div class="stats"><div><b>${st.gespeeld}</b><span>gespeeld</span></div><div><b>${st.procent}%</b><span>geraden</span></div><div><b>${st.reeks}</b><span>reeks</span></div><div><b>${st.langste}</b><span>langste reeks</span></div></div>
    <b>In hoeveel beurten</b>
    <div class="bars">${st.verdeling.map((v, i) => `<div class="bar"><span style="width:14px">${i < 6 ? i + 1 : 'X'}</span><i class="${i === mijn ? 'ik' : ''}" style="width:${Math.max(6, Math.round(100 * v / mx))}%">${v}</i></div>`).join('')}</div>
    <p class="small">Een reeks telt dagen die je op de dag zelf raadde. Ingehaalde dagen tellen wel als gespeeld.</p>`;
}
function sheetMenu() {
  const vd = E.vandaag();
  const gemist = [];
  for (let i = 1; i <= 7; i++) { const d = E.plusDagen(vd, -i); if (E.nummer(d) >= 1) gemist.push(d); }
  return `<div class="bh"><h2>Menu</h2><button class="btn quiet" data-a="close" style="min-height:40px;padding:8px 14px">Sluiten</button></div>
    <div class="list">
      ${spel.soort !== 'dag' || spel.datum !== vd ? '<button class="btn" data-a="dag">Woord van vandaag</button>' : ''}
      <button class="btn quiet" data-a="oefen">Oefenen met losse woorden</button>
      <button class="btn quiet" data-a="uitleg">Hoe werkt het?</button>
    </div>
    ${gemist.length ? `<div><b>Inhalen (afgelopen week)</b>${gemist.map(d => { const r = S.dagen[d]; return `<div class="miss"><span>#${E.nummer(d)} · ${E.mooi(d, true)}</span>${r && r.klaar ? `<span class="small" style="flex:none">${r.geraden ? r.gokken.length + '/6' : 'X/6'}</span>` : `<button class="btn quiet" data-a="inhaal" data-d="${d}" style="min-height:38px;padding:6px 12px">Spelen</button>`}</div>`; }).join('')}</div>` : ''}
    <div class="group" style="display:flex;flex-direction:column;gap:6px">
      <div class="row"><div><b>Moeilijk</b><div class="d">Groene letters blijven staan, gele moeten erin. Geldt vanaf een nieuw woord.</div></div><button class="toggle" data-a="tog" data-o="moeilijk" aria-pressed="${!!S.moeilijk}"></button></div>
      <div class="row"><div><b>Geluid</b></div><button class="toggle" data-a="tog" data-o="geluid" aria-pressed="${!!S.geluid}"></button></div>
      <div class="row"><div><b>Trillen</b></div><button class="toggle" data-a="tog" data-o="trillen" aria-pressed="${!!S.trillen}"></button></div>
    </div>`;
}
function sheetUitleg() {
  const ex = (w, k) => `<div class="ex">${w.split('').map((l, i) => `<div class="tl ${k[i] || ''}">${l}</div>`).join('')}</div>`;
  return `<div class="bh"><h2>Hoe werkt het?</h2><button class="btn quiet" data-a="close" style="min-height:40px;padding:8px 14px">Begrepen</button></div>
    <p>Raad het woord van 5 letters in 6 beurten. Elke dag is er één nieuw woord, voor iedereen hetzelfde.</p>
    ${ex('tafel', ['g'])}<p class="small">De T staat op de goede plek.</p>
    ${ex('bloem', ['', '', 'y'])}<p class="small">De O zit in het woord, maar op een andere plek.</p>
    ${ex('kaars', ['', '', '', 'x'])}<p class="small">De R zit er niet in.</p>
    <p class="small">Tik op een vakje om daar te typen of een letter te veranderen. Met ␣ laat je een vakje open, zodat je een letter alvast op zijn plek zet.</p>
    <p class="small">IJ telt als twee letters: I en J. Een letter die twee keer in je gok staat maar maar één keer in het woord, wordt maar één keer gekleurd. Zit je in een Samen-groep, dan zie je na afloop wie het snelst was.</p>`;
}
function render() {
  let h = vSpel();
  if (sheet) {
    const inner = { stats: sheetStats, menu: sheetMenu, uitleg: sheetUitleg }[sheet];
    h += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  app.innerHTML = h;
  tekenStand();
}
let tekenRaf = 0;
function teken() { if (!tekenRaf) tekenRaf = requestAnimationFrame(() => { tekenRaf = 0; render(); }); }

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { location.href = '../index.html#spellen'; return []; },
  stats() { sheet = 'stats'; },
  menu() { sheet = 'menu'; },
  uitleg() { sheet = 'uitleg'; },
  close() { sheet = null; },
  tog({ b }) { S[b.dataset.o] = !S[b.dataset.o]; save(); },
  oefen() { if (S.oefen && S.oefen.klaar) S.oefen.nieuw = true; spel = { soort: 'oefen' }; invoer = E.invoer(); sheet = null; rec(); save(); },
  dag() { spel = { soort: 'dag', datum: E.vandaag() }; invoer = E.invoer(); sheet = null; laadStand(); },
  inhaal({ b }) { spel = { soort: 'dag', datum: b.dataset.d }; invoer = E.invoer(); sheet = null; },
  vak({ b }) { naar(+b.dataset.j); return []; },
  tab({ b }) { standTab = b.dataset.t; tekenStand(); return []; },
  delen() { S.delen = !S.delen; save(); if (S.delen) laadStand(); tekenStand(); return []; },
  async deel() {
    const t = E.deelTekst(spel.datum, rec());
    const how = window.W2 && W2.sendText ? await W2.sendText(t) : false;
    if (how === 'klembord') toast('Gekopieerd, plak het in WhatsApp');
      else if (!how) { try { await navigator.clipboard.writeText(t); toast('Gekopieerd'); } catch (err) { toast('Delen lukte niet'); } }
    return [];
  }
};

// ------------------------------------------------------------------ bediening
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a],[data-k]'); if (!b) return;
  if (b.dataset.k) { toets(b.dataset.k); return; }
  const a = b.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; sheet = null; return teken(); }
  const knop = typeof a === 'string' && Object.prototype.hasOwnProperty.call(KNOP, a) ? KNOP[a] : null;
  if (knop) {
    let r = knop({ b });
    if (r instanceof Promise) r = await r;
    if (r) return r[0];
  }
  teken();
});
const SCHERMTOETS = { enter: raad, wis: terug, open: openVak };
function toets(k) {
  if (Object.prototype.hasOwnProperty.call(SCHERMTOETS, k)) SCHERMTOETS[k](); else typ(k);
}
const TOETS = { Enter: raad, Backspace: terug, ' ': openVak, ArrowLeft: () => naar(invoer.pos - 1), ArrowRight: () => naar(invoer.pos + 1) };
document.addEventListener('keydown', e => {
  if (sheet || e.ctrlKey || e.metaKey || e.altKey) return;
  if (Object.prototype.hasOwnProperty.call(TOETS, e.key)) { e.preventDefault(); TOETS[e.key](); }
  else if (/^[a-zA-Z]$/.test(e.key)) typ(e.key.toLowerCase());
});
window.__w2back = function () { if (sheet) { sheet = null; teken(); return true; } if (spel.soort !== 'dag' || spel.datum !== E.vandaag()) { spel = { soort: 'dag', datum: E.vandaag() }; invoer = E.invoer(); teken(); return true; } return false; };
window.addEventListener('online', () => laadStand());
// nieuwe dag terwijl de pagina openstaat
setInterval(() => { if (spel.soort === 'dag' && rec().klaar && document.getElementById('groepstand')) { const el = app.querySelector('.solved .small'); if (el && spel.datum === E.vandaag()) el.textContent = 'Nieuw woord over ' + wachtTot(); } }, 30000);

if (!S.gezien) { sheet = 'uitleg'; S.gezien = true; save(); }
render();
if (rec().klaar) laadStand();
meldHs();
})();
