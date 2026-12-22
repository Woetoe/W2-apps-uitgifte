// patience: het script van de pagina (stond eerder in index.html).
'use strict';
const P = window.Patience, app = document.getElementById('app');
const KEY = 'w2-patience';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
const SYM = ['♠', '♥', '♦', '♣'], W = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'V', 'H'];
let view = opslag.spel ? 'spel' : 'menu', S = opslag.spel || null, terug = [], sel = null, t0 = Date.now() - ((S && S.duur) || 0), afrond = null;

function nieuw(trekN) {
  if (S && !S.klaar && S.zetten > 3 && window.W2Potje) window.W2Potje.klaar('patience', 'o', { id: S.id, moeilijk: S.trek === 3 });
  S = P.nieuw((Math.random() * 2 ** 32) >>> 0, trekN); S.id = 'p' + Date.now().toString(36); S.duur = 0;
  terug = []; sel = null; t0 = Date.now(); opslag.trek = trekN; view = 'spel'; slaOp(); render();
}
function slaOp() { if (S) S.duur = Date.now() - t0; opslag.spel = S && !S.klaar ? S : null; bewaar(); }
function zet(z) {
  const voor = P.kloon(S);
  if (!(z === 'trek' ? P.trek(S) : P.doe(S, z))) return false;
  terug.push(voor); if (terug.length > 200) terug.shift();
  sel = null; na(); return true;
}
function na() {
  if (P.gewonnen(S) && !S.klaar) {
    S.klaar = true; S.duur = Date.now() - t0;
    opslag.gewonnen = (opslag.gewonnen || 0) + 1;
    if (!opslag.best || S.zetten < opslag.best) { opslag.best = S.zetten; S.record = true; }
    if (window.W2Potje) window.W2Potje.klaar('patience', 'w', { id: S.id, moeilijk: S.trek === 3 });
    try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  }
  slaOp(); render();
}
function afronden() {
  clearInterval(afrond);
  afrond = setInterval(() => { if (!P.eenNaarBasis(S)) { clearInterval(afrond); afrond = null; } na(); }, 90);
}
function geefOp() {
  if (S && !S.klaar && window.W2Potje) window.W2Potje.klaar('patience', S.zetten > 3 ? 'o' : 'v', { id: S.id, moeilijk: S.trek === 3 });
  S.klaar = true; S.opgegeven = true; slaOp(); render();
}

function kaart(k, top, extra) {
  return `<button class="k ${P.rood(k) ? 'r' : ''} ${extra || ''}" style="top:${top}px"><span class="h">${W[P.waarde(k)]}<br>${SYM[P.kleur(k)]}</span><span class="m">${SYM[P.kleur(k)]}</span></button>`;
}
function vMenu() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">🂡 Patience</h1>
    <p class="muted">Het bekende kaartspel voor alleen: leg alle kaarten per kleur op volgorde, van aas tot heer.</p>
    ${window.W2Potje ? window.W2Potje.regel('patience') : ''}
    <div class="niv">
      <button data-a="nieuw" data-n="1"><span><b>Eén kaart trekken</b><br><span>Rustig, vaak te winnen</span></span><span style="font-size:22px">›</span></button>
      <button data-a="nieuw" data-n="3"><span><b>Drie kaarten trekken</b><br><span>Lastiger; winnen telt dubbel voor kasteelpunten</span></span><span style="font-size:22px">›</span></button>
      ${S && !S.klaar ? `<button data-a="verder"><span><b>Verder met je potje</b><br><span>${S.zetten} zetten gedaan</span></span><span style="font-size:22px">›</span></button>` : ''}
    </div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Tik op een kaart: hij gaat vanzelf naar de beste plek (eerst naar de basis rechtsboven).</li>
      <li>Kan hij nergens heen, dan wordt hij gekozen: tik daarna op de stapel waar hij heen moet.</li>
      <li>In het tableau leg je om en om rood en zwart, steeds één lager. Een lege plek is voor een heer.</li>
      <li>Tik op de stapel linksboven om kaarten te trekken. ↶ maakt een zet ongedaan.</li>
      ${opslag.gewonnen ? `<li>Al ${opslag.gewonnen} keer gewonnen${opslag.best ? ', beste in ' + opslag.best + ' zetten' : ''}.</li>` : ''}</ul></div>
  </div>`;
}
/** Eén kolom op tafel (dichte kaarten dicht op elkaar, open kaarten verder uit elkaar) en hoe hoog hij is. */
function kolomHTML(T, t, { open, dicht, kh }) {
  let y = 0, html = '';
  T.forEach((c, i) => {
    const n = T.length - i, gekozen = sel && sel.van === 't' + t && n <= sel.n;
    html += c.op ? `<div data-bron="t${t}" data-n="${n}">${kaart(c.k, y, gekozen ? 'sel' : '')}</div>` : `<button class="k dicht" style="top:${y}px"></button>`;
    y += c.op ? open : dicht;
  });
  const h = (T.length ? y - (T[T.length - 1].op ? open : dicht) : 0) + kh;
  return { html: `<div class="kol" data-doel="t${t}" style="height:${h}px">${T.length ? html : `<div class="plek" data-doel="t${t}"><span class="kenmerk">H</span></div>`}</div>`, h };
}
/** Onder de tafel: de uitslag, of de knoppen terug/afronden/opgeven. */
function onderPatience(s) {
  return s.klaar ? `<div class="kaart uitslag"><h2>${s.opgegeven ? 'Opgegeven' : '🎉 Gewonnen!'}</h2>
        <p class="muted">${s.opgegeven ? 'Deze ging niet meer. Nieuwe kansen!' : 'In ' + s.zetten + ' zetten' + (s.record ? ' · nieuw record!' : '')}</p>
        <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="nieuw" data-n="${s.trek}">Nieuw potje</button></div></div>`
      : `<div class="knoppen"><button data-a="terug" ${terug.length ? '' : 'disabled'}>↶ Terug</button>${P.autoKlaar(s) ? '<button data-a="afronden" style="background:var(--accent);color:var(--accent-ink)">✨ Afronden</button>' : ''}<button data-a="opgeven">Opgeven</button></div>`;
}
function vSpel() {
  const s = S, br = Math.min(window.innerWidth, 620) - 16, gap = br < 380 ? 4 : 6, kw = (br - 6 * gap) / 7, kh = kw * 1.4;
  const fs = Math.max(11, Math.round(kw * .3)), dicht = Math.max(6, kh * .12), open = Math.max(16, kh * .3);
  const toonOpen = s.open.slice(-(s.trek === 3 ? 3 : 1));
  let top = `<div class="rij" style="--gap:${gap}px;--fs:${fs}px;--kh:${kh}px;align-items:start">
    <div class="plek" data-a="trek">${s.stapel.length ? `<button class="k dicht" style="top:0" data-a="trek"></button>` : `<span class="kenmerk">↻</span>`}</div>
    <div class="plek" style="grid-column:span 2;border:0" data-bron="open">${toonOpen.map((k, i) => `<div style="position:absolute;top:0;left:${i * kw * .32}px;width:${kw}px" ${i === toonOpen.length - 1 ? 'data-bron="open"' : ''}>${kaart(k, 0, i === toonOpen.length - 1 && sel && sel.van === 'open' ? 'sel' : '')}</div>`).join('')}</div>
    ${s.fund.map((F, f) => `<div class="plek" data-doel="f${f}" data-bron="${F.length ? 'f' + f : ''}">${F.length ? kaart(F[F.length - 1], 0, sel && sel.van === 'f' + f ? 'sel' : '') : `<span class="kenmerk">${SYM[f]}</span>`}</div>`).join('')}
  </div>`;
  let kols = '';
  let maxH = kh;
  s.tab.forEach((T, t) => {
    const { html, h } = kolomHTML(T, t, { open, dicht, kh });
    maxH = Math.max(maxH, h);
    kols += html;
  });
  const sec = Math.floor((s.klaar ? s.duur : Date.now() - t0) / 1000);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} Patience</button><span class="muted">${s.trek === 3 ? 'Drie kaarten' : 'Eén kaart'}</span></div>
    <div class="balk"><span>${s.zetten} zetten</span><span>${s.fund.reduce((a, F) => a + F.length, 0)}/52 op de basis</span><span>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</span></div>
    ${top}
    <div class="rij" style="--gap:${gap}px;--fs:${fs}px;--kh:${kh}px;align-items:start;min-height:${maxH + 10}px">${kols}</div>
    ${onderPatience(s)}
  </div>`;
}
function render() { app.innerHTML = view === 'spel' && S ? vSpel() : vMenu(); }
function schud(el) { if (!el) return; el.classList.remove('schud'); void el.offsetWidth; el.classList.add('schud'); }

// Knoppen met data-a
const KNOP = {
  exit() { slaOp(); location.href = '../index.html#spellen'; },
  nieuw(a) { nieuw(+a.dataset.n); },
  verder() { t0 = Date.now() - (S.duur || 0); view = 'spel'; render(); },
  menu() { slaOp(); view = 'menu'; render(); },
  trek() { if (!S.klaar) zet('trek'); },
  terug() { if (terug.length) { S = terug.pop(); sel = null; slaOp(); render(); } },
  afronden() { afronden(); },
  opgeven() { geefOp(); },
};
app.addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) { KNOP[a.dataset.a](a); return; }
  if (!S || S.klaar || view !== 'spel') return;
  kaartKlik(e.target.closest('[data-bron]'), e.target.closest('[data-doel]'));
});
// Tik op een kaart of stapel: eerst kiezen, dan tikken waar hij heen moet (of meteen de beste zet)
/** Al iets gekozen: probeer daarheen. true als de tik daarmee af is. */
function naarDoel(b, d) {
  const z = { van: sel.van, n: sel.n, naar: d.dataset.doel };
  if (z.naar !== z.van && zet(z)) return true;
  if (!b || !b.dataset.bron) { sel = null; render(); return true; }
  return false;
}
function kaartKlik(b, d) {
  if (sel && d && naarDoel(b, d)) return;
  if (b && b.dataset.bron) kiesBron(b);
}
/** Tik op een kaart: meteen de beste zet doen, of hem kiezen (nog eens tikken = niet meer kiezen). */
function kiesBron(b) {
  const van = b.dataset.bron, n = +(b.dataset.n || 1);
  if (sel && sel.van === van && sel.n === n) { sel = null; render(); return; }
  const z = P.besteZet(S, van, n);
  if (z && zet(z)) return;
  sel = { van, n }; render(); schud(app.querySelector('.k.sel'));
}
window.addEventListener('resize', () => { if (view === 'spel') render(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) slaOp(); });
setInterval(() => { if (view === 'spel' && S && !S.klaar) { const el = app.querySelector('.balk span:last-child'); if (el) { const s = Math.floor((Date.now() - t0) / 1000); el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); } } }, 1000);
window.__w2back = function () { if (view !== 'menu') { slaOp(); view = 'menu'; render(); return true; } return false; };
render();
