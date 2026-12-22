// mijnenveger: het script van de pagina (stond eerder in index.html).
'use strict';
const M = window.Mijnen, app = document.getElementById('app');
const KEY = 'w2-mijnenveger';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
opslag.best = opslag.best || {};
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
let view = 'menu', S = null, modus = 'graaf', peilen = false, t0 = 0, klok = null, gid = '', gemeld = false, toastT = null;
const tijd = () => (S && S.status === 'bezig' ? Math.floor((Date.now() - t0) / 1000) : S && S.tijd || 0);
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function toast(t) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2400); }
const tril = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

function nieuw(niveau) {
  if (S && S.status === 'bezig' && S.zetten > 1 && !gemeld && window.W2Potje) window.W2Potje.klaar('mijnenveger', 'o', { id: gid, moeilijk: S.niveau === 'moeilijk' });
  S = M.maak(niveau, (Math.random() * 2 ** 32) >>> 0);
  gid = 'm' + Date.now().toString(36); gemeld = false; modus = 'graaf'; peilen = false;
  opslag.niveau = niveau; bewaar();
  view = 'spel'; render();
}
function einde() {
  clearInterval(klok); klok = null;
  S.tijd = Math.floor((Date.now() - t0) / 1000);
  if (gemeld) return;
  gemeld = true;
  if (S.status === 'gewonnen') {
    const b = opslag.best[S.niveau];
    if (!b || S.tijd < b) { opslag.best[S.niveau] = S.tijd; bewaar(); S.record = true; }
    opslag.gewonnen = (opslag.gewonnen || 0) + 1; bewaar();
    tril([30, 40, 30]);
  } else tril(250);
  if (window.W2Potje) window.W2Potje.klaar('mijnenveger', S.status === 'gewonnen' ? 'w' : 'v', { id: gid, moeilijk: S.niveau === 'moeilijk' });
}
/** De peilstok op vakje i: zegt of er een mijn ligt (dan komt er een vlag op). */
function peil(i) {
  peilen = false;
  const r = M.peil(S, i);
  if (r === 'mijn') { toast('🔍 Daar ligt een mijn! Er staat nu een vlag op.'); tril(60); }
  else if (r === 'veilig') toast('🔍 Veilig!');
}
function startKlok() {
  t0 = Date.now();
  klok = setInterval(() => { const el = document.getElementById('tijd'); if (el) el.textContent = mmss(tijd()); }, 1000);
}
/** Na een tik: klok starten bij het eerste vakje, einde bij winst of boem. */
function naTik(voor) {
  if (voor === 'klaar' && S.status === 'bezig') startKlok();
  if (S.status === 'gewonnen' || S.status === 'boem') einde();
}
function tik(i, lang) {
  if (!S) return;
  const voor = S.status;
  if (peilen) peil(i);
  else if (lang || (modus === 'vlag' && !S.open[i])) { if (M.vlag(S, i)) tril(15); }
  else M.open(S, i);
  naTik(voor);
  render();
}

function vMenu() {
  const best = n => (opslag.best[n] ? ' · record ' + mmss(opslag.best[n]) : '');
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">💣 Mijnenveger</h1>
    <p class="muted">Ruim de kasteeltuin op zonder op een mijn te stappen. Elk veld is met nadenken op te lossen: <b>je hoeft nooit te gokken</b>.</p>
    ${window.W2Potje ? window.W2Potje.regel('mijnenveger') : ''}
    <div class="niv">${Object.entries(M.NIVEAUS).map(([k, n]) => `<button data-a="niv" data-n="${k}"><span><b>${n.naam}</b><br><span>${n.b} × ${n.h} vakjes, ${n.n} mijnen${best(k)}</span></span><span style="font-size:22px">›</span></button>`).join('')}</div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Tik om een vakje open te scheppen. Je eerste tik is altijd veilig.</li>
      <li>Een getal zegt hoeveel mijnen er in de 8 vakjes eromheen liggen.</li>
      <li>Lang drukken (of 🚩 aanzetten) zet een vlag. Tik op een getal met genoeg vlaggen eromheen om de rest eromheen te openen.</li>
      <li>🔍 Peilstok: één keer per potje een vakje veilig onderzoeken.</li>
      <li>👑 Onder drie vakjes ligt een kroon. Vind ze allemaal voor een gouden potje.</li>
      <li>Kasteelpunten: elk potje telt mee, winnen levert meer op (Moeilijk dubbel).</li></ul></div>
  </div>`;
}
function vSpel() {
  const s = S, W = Math.min(window.innerWidth, 560) - 28, cel = Math.max(22, Math.min(40, Math.floor((W - (s.b - 1) * 2) / s.b)));
  const fs = Math.round(cel * .58);
  let cellen = '';
  for (let i = 0; i < s.b * s.h; i++) cellen += celHTML(s, i);
  const over = s.status === 'gewonnen' || s.status === 'boem';
  const goud = s.status === 'gewonnen' && s.kronen === 3;
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} Mijnenveger</button><span class="muted">${M.NIVEAUS[s.niveau].naam}</span></div>
    <div class="balk"><span class="st">💣 ${s.n - M.vlaggen(s)}</span><span class="st">👑 ${s.kronen}/3</span><span class="st" id="tijd">${mmss(tijd())}</span></div>
    <div class="veld" style="grid-template-columns:repeat(${s.b},${cel}px);font-size:${fs}px">${cellen}</div>
    ${spelOnder(s, over, goud)}
  </div>`;
}

/** Een vakje: open (getal, kroon of mijn), vlag, of dicht. */
/** Een open vakje: boem, een getal, en eventueel een gevonden kroon. */
function openVak(s, i) {
  if (s.mijn && s.mijn[i]) return { cls: 'c o boem', t: '💥' };
  let cls = 'c o', t = '';
  if (s.getal[i] > 0) { t = s.getal[i]; cls += ' n' + s.getal[i]; }
  if (s.kroon[i] === 2) t = s.getal[i] > 0 ? `<span style="position:relative">${t}<small style="position:absolute;top:-.7em;right:-.9em;font-size:.6em">👑</small></span>` : '👑';
  return { cls, t };
}
function celHTML(s, i) {
  let cls = 'c', t = '';
  if (s.open[i]) ({ cls, t } = openVak(s, i));
  else if (s.status === 'boem' && s.mijn[i] && !s.vlag[i]) t = '💣';
  else if (s.vlag[i]) { t = '🚩'; if (s.status === 'boem' && !s.mijn[i]) cls += ' fout'; }
  return `<button class="${cls}" data-i="${i}" aria-label="vakje ${i % s.b + 1},${(i / s.b | 0) + 1}">${t}</button>`;
}

/** Onder het veld: de uitslag als het over is, anders de knoppen voor vlaggen en peilen. */
function spelOnder(s, over, goud) {
  return over ? uitslagMijn(s, goud) : gereedschap(s);
}
/** Na afloop: gewonnen (goud met drie kronen) of boem. */
function uitslagMijn(s, goud) {
  return `<div class="kaart uitslag">
        <h2>${s.status === 'gewonnen' ? (goud ? '👑 Gouden potje!' : '🎉 Opgeruimd!') : '💥 Boem!'}</h2>
        <p class="muted">${s.status === 'gewonnen' ? 'In ' + mmss(s.tijd) + (s.record ? ' · nieuw record!' : '') + (goud ? ' en alle drie de kronen gevonden.' : ', ' + s.kronen + ' van de 3 kronen.') : 'Je stapte op een mijn. Volgende keer beter!'}</p>
        <div class="btnrow"><button class="btn quiet" data-a="menu">Ander niveau</button><button class="btn" data-a="opnieuw">Nog een keer</button></div></div>`;
}
/** Tijdens het spel: scheppen/vlaggen, de peilstok en een tip. */
function gereedschap(s) {
  return `<div class="gereed">
        <button data-a="modus" class="${modus === 'vlag' ? 'aan' : ''}">${modus === 'vlag' ? '🚩 Vlaggen' : '⛏️ Scheppen'}</button>
        <button data-a="peil" class="${peilen ? 'aan' : ''}" ${s.peil && s.status === 'bezig' ? '' : 'disabled'}>🔍 Peilstok ${s.peil ? '(1×)' : '(op)'}</button></div>
      <p class="uitleg" style="text-align:center;margin:0">${peilen ? 'Tik op het vakje dat je wilt onderzoeken.' : s.status === 'klaar' ? 'Tik ergens om te beginnen.' : 'Lang drukken zet ook een vlag.'}</p>`;
}
function render() { app.innerHTML = view === 'spel' && S ? vSpel() : vMenu(); }

// tikken en lang drukken
let druk = null;
app.addEventListener('pointerdown', e => {
  const c = e.target.closest('.c'); if (!c) return;
  const i = +c.dataset.i;
  druk = { i, lang: false, t: setTimeout(() => { druk.lang = true; tik(i, true); }, 420) };
});
const los = () => { if (druk) clearTimeout(druk.t); };
app.addEventListener('pointerup', los); app.addEventListener('pointercancel', () => { los(); druk = null; });
app.addEventListener('contextmenu', e => { if (e.target.closest('.c')) e.preventDefault(); });
/** Knoppen (data-a). */
const KNOP = {
  exit: () => { location.href = '../index.html#spellen'; },
  niv: b => nieuw(b.dataset.n),
  opnieuw: () => nieuw(S.niveau),
  menu: () => { view = 'menu'; render(); },
  modus: () => { modus = modus === 'vlag' ? 'graaf' : 'vlag'; render(); },
  peil: () => { peilen = !peilen; render(); },
};
app.addEventListener('click', e => {
  const c = e.target.closest('.c');
  if (c) { const d = druk; druk = null; if (d && d.lang) return; tik(+c.dataset.i, false); return; }
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (Object.prototype.hasOwnProperty.call(KNOP, b.dataset.a)) KNOP[b.dataset.a](b);
});
window.addEventListener('resize', () => { if (view === 'spel') render(); });
window.__w2back = function () { if (view !== 'menu') { view = 'menu'; render(); return true; } return false; };
render();
