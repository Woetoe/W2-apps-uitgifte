// sudoku: het script van de pagina (stond eerder in index.html).
'use strict';
const SU = window.Sudoku, app = document.getElementById('app');
const KEY = 'w2-sudoku', MAXFOUT = 3, MAXHINT = 3;
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
opslag.best = opslag.best || {};
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
let S = opslag.spel || null, view = S && !S.klaar ? 'spel' : 'menu', sel = -1, potlood = false, t0 = Date.now() - ((S && S.duur) || 0), terug = [];
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const sec = () => Math.floor(((S && S.klaar) ? S.duur : Date.now() - t0) / 1000);
function slaOp() { if (S && !S.klaar) S.duur = Date.now() - t0; opslag.spel = S; bewaar(); }

function nieuw(niveau) {
  if (S && !S.klaar && S.ingevuld > 2 && window.W2Potje) window.W2Potje.klaar('sudoku', 'o', { id: S.id, moeilijk: S.niveau === 'moeilijk' });
  const p = SU.maak(niveau, (Math.random() * 2 ** 32) >>> 0);
  S = { id: 's' + Date.now().toString(36), niveau: p.niveau, start: p.start, opl: p.oplossing, g: p.start.slice(), pot: new Array(81).fill(0), fout: 0, hint: 0, ingevuld: 0, duur: 0 };
  t0 = Date.now(); sel = -1; potlood = false; terug = []; view = 'spel'; slaOp(); render();
}
function klaar(u) {
  S.klaar = u; S.duur = Date.now() - t0;
  if (u === 'w') { const b = opslag.best[S.niveau]; if (!b || S.duur < b) { opslag.best[S.niveau] = S.duur; S.record = true; } opslag.gewonnen = (opslag.gewonnen || 0) + 1; }
  if (window.W2Potje) window.W2Potje.klaar('sudoku', u, { id: S.id, moeilijk: S.niveau === 'moeilijk' && S.hint === 0 });
  try { navigator.vibrate && navigator.vibrate(u === 'w' ? [30, 40, 30] : 200); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  slaOp();
}
/** Een cijfer invullen (nog eens hetzelfde = weghalen); fout kost een leven, goed haalt potloodjes eromheen weg. */
function vulIn(d) {
  if (S.g[sel] === d) { S.g[sel] = 0; return; }
  S.g[sel] = d; S.pot[sel] = 0; S.ingevuld++;
  if (d !== S.opl[sel]) { S.fout++; try { navigator.vibrate && navigator.vibrate(80); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
  else for (const j of SU.buren(sel)) S.pot[j] &= ~(1 << d);   // potloodjes van dat cijfer eromheen weg
}
function zet(d) {
  if (sel < 0 || S.start[sel] || S.klaar) return;
  terug.push({ i: sel, g: S.g[sel], p: S.pot[sel] }); if (terug.length > 300) terug.shift();
  if (potlood && d) { S.pot[sel] ^= 1 << d; S.g[sel] = 0; }
  else if (!d) { S.g[sel] = 0; S.pot[sel] = 0; }
  else vulIn(d);
  if (S.fout >= MAXFOUT) klaar('v');
  else if (S.g.every((v, i) => v === S.opl[i])) klaar('w');
  slaOp(); render();
}
/** Het gekozen vakje als dat nog niet goed is, anders een willekeurig vakje dat nog niet goed is. */
function hintVak() {
  if (sel >= 0 && S.g[sel] !== S.opl[sel]) return sel;
  const leeg = []; for (let k = 0; k < 81; k++) if (S.g[k] !== S.opl[k]) leeg.push(k);
  return leeg[Math.floor(Math.random() * leeg.length)];
}
function hint() {
  if (S.klaar || S.hint >= MAXHINT) return;
  const i = hintVak();
  if (i == null) return;
  S.hint++; sel = i; S.g[i] = S.opl[i]; S.pot[i] = 0;
  for (const j of SU.buren(i)) S.pot[j] &= ~(1 << S.opl[i]);
  if (S.g.every((v, k) => v === S.opl[k])) klaar('w');
  slaOp(); render();
}

function vMenu() {
  const best = n => (opslag.best[n] ? ' · record ' + mmss(Math.floor(opslag.best[n] / 1000)) : '');
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">🔢 Sudoku</h1>
    <p class="muted">Vul het raster zo dat in elke rij, kolom en elk blok van 3 × 3 de cijfers 1 tot en met 9 precies één keer staan. Elke puzzel heeft één oplossing.</p>
    ${window.W2Potje ? window.W2Potje.regel('sudoku') : ''}
    <div class="niv">${Object.entries(SU.NIVEAUS).map(([k, n]) => `<button data-a="niv" data-n="${k}"><span><b>${n.naam}</b><br><span>${n.doel} cijfers gegeven${best(k)}</span></span><span style="font-size:22px">›</span></button>`).join('')}
      ${S && !S.klaar ? `<button data-a="verder"><span><b>Verder met je puzzel</b><br><span>${SU.NIVEAUS[S.niveau].naam} · ${mmss(Math.floor((S.duur || 0) / 1000))}</span></span><span style="font-size:22px">›</span></button>` : ''}</div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Tik een vakje aan en dan een cijfer. ✏️ Potlood zet kleine kladcijfers.</li>
      <li>Een fout cijfer wordt rood. Bij ${MAXFOUT} fouten is het potje voorbij.</li>
      <li>💡 Hint vult één vakje in (${MAXHINT} per puzzel). Moeilijk zonder hints telt dubbel voor kasteelpunten.</li></ul></div>
  </div>`;
}
function vSpel() {
  const s = S, f = SU.fouten(s.g), selD = sel >= 0 ? s.g[sel] : 0;
  const sr = sel >= 0 ? (sel / 9) | 0 : -1, sc = sel >= 0 ? sel % 9 : -1, sb = sel >= 0 ? ((sr / 3) | 0) * 3 + ((sc / 3) | 0) : -1;
  let cellen = '';
  for (let i = 0; i < 81; i++) cellen += celHTML(s, i, { f, selD, sr, sc, sb });
  const over = d => 9 - s.g.filter((v, i) => v === d && v === s.opl[i]).length;
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} Sudoku</button><span class="muted">${SU.NIVEAUS[s.niveau].naam}</span></div>
    <div class="balk"><span>❌ ${s.fout}/${MAXFOUT}</span><span>💡 ${MAXHINT - s.hint} over</span><span id="tijd">${mmss(sec())}</span></div>
    <div class="raster">${cellen}</div>
    ${spelOnder(s, over)}
  </div>`;
}

/** Een vakje van het raster, met de kleuren voor geselecteerd, zelfde cijfer, lijn en fout. */
/** Gekozen vakje, hetzelfde cijfer, of dezelfde rij/kolom/blok. */
function keuzeKlas(s, i, { selD, sr, sc, sb, r, c, b }) {
  if (i === sel) return ' sel';
  if (selD && s.g[i] === selD) return ' zelfde';
  return sel >= 0 && (r === sr || c === sc || b === sb) ? ' lijn' : '';
}
/** Potloodcijfertjes in een leeg vakje. */
function potHTML(pot) {
  if (!pot) return '';
  let t = '<span class="p">'; for (let d = 1; d <= 9; d++) t += `<i>${pot & (1 << d) ? d : ''}</i>`;
  return t + '</span>';
}
/** Dikke lijnen tussen de blokken van 3×3. */
function blokRand(r, c) {
  return (c === 2 || c === 5 ? ' rb' : '') + (r === 2 || r === 5 ? ' bb' : '');
}
function celHTML(s, i, { f, selD, sr, sc, sb }) {
  const r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
  let cls = 'v';
  if (s.start[i]) cls += ' g';
  cls += blokRand(r, c);
  cls += keuzeKlas(s, i, { selD, sr, sc, sb, r, c, b });
  if (s.g[i] && !s.start[i] && (s.g[i] !== s.opl[i] || f.has(i))) cls += ' fout';
  const t = s.g[i] || potHTML(s.pot[i]);
  return `<button class="${cls}" data-i="${i}">${t}</button>`;
}

/** Onder het raster: de uitslag als het klaar is, anders de cijfers en knoppen. */
function spelOnder(s, over) {
  return s.klaar ? `<div class="kaart uitslag"><h2>${s.klaar === 'w' ? '🎉 Opgelost!' : '😬 Drie fouten'}</h2>
        <p class="muted">${s.klaar === 'w' ? 'In ' + mmss(Math.floor(s.duur / 1000)) + (s.record ? ' · nieuw record!' : '') + (s.hint ? ' met ' + s.hint + ' hint' + (s.hint > 1 ? 's' : '') : '') : 'Dit potje is voorbij. Probeer een nieuwe!'}</p>
        <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="niv" data-n="${s.niveau}">Nieuwe puzzel</button></div></div>`
    : `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}" ${over(d) ? '' : 'disabled'}>${d}<small>${over(d) || ''}</small></button>`).join('')}</div>
      <div class="gereed"><button data-a="terug" ${terug.length ? '' : 'disabled'}>↶ Terug</button><button data-a="wis">⌫ Wissen</button><button data-a="potlood" class="${potlood ? 'aan' : ''}">✏️ Potlood</button><button data-a="hint" ${s.hint < MAXHINT ? '' : 'disabled'}>💡 Hint</button></div>`;
}
function render() { app.innerHTML = view === 'spel' && S ? vSpel() : vMenu(); }
/** Knoppen (data-a). */
const KNOP = {
  exit: () => { slaOp(); location.href = '../index.html#spellen'; },
  niv: a => nieuw(a.dataset.n),
  verder: () => { t0 = Date.now() - (S.duur || 0); view = 'spel'; render(); },
  menu: () => { slaOp(); view = 'menu'; render(); },
  wis: () => zet(0),
  potlood: () => { potlood = !potlood; render(); },
  hint: () => hint(),
  terug: () => { const x = terug.pop(); if (x && !S.klaar) { S.g[x.i] = x.g; S.pot[x.i] = x.p; sel = x.i; slaOp(); render(); } },
};
app.addEventListener('click', e => {
  const c = e.target.closest('.v'); if (c) { sel = +c.dataset.i; render(); return; }
  const d = e.target.closest('[data-d]'); if (d) { zet(+d.dataset.d); return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a);
});
document.addEventListener('keydown', e => { if (view === 'spel' && /^[1-9]$/.test(e.key)) zet(+e.key); else if (view === 'spel' && (e.key === 'Backspace' || e.key === 'Delete')) zet(0); });
document.addEventListener('visibilitychange', () => { if (document.hidden) slaOp(); else t0 = Date.now() - ((S && S.duur) || 0); });
setInterval(() => { const el = document.getElementById('tijd'); if (el && S && !S.klaar) el.textContent = mmss(sec()); }, 1000);
window.__w2back = function () { if (view !== 'menu') { slaOp(); view = 'menu'; render(); return true; } return false; };
render();
