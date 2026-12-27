// patience: het script van de pagina (stond eerder in index.html).
'use strict';
const P = window.Patience, app = document.getElementById('app');
const KEY = 'w2-patience';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { menu: ic('M4 7h16 M4 12h16 M4 17h16'), nieuw: ic('M12 5v14 M5 12h14'), undo: ic('M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3'), klaar: ic('M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z'), back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
const SYM = ['♠', '♥', '♦', '♣'], W = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'V', 'H'];
let view = opslag.spel ? 'spel' : 'menu', S = opslag.spel || null, terug = [], sel = null, t0 = Date.now() - ((S && S.duur) || 0), afrond = null, vraag = false;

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
  return `<button class="k ${P.rood(k) ? 'r' : ''} ${extra || ''}" style="top:${top}px"><span class="h"><b>${W[P.waarde(k)]}</b><i>${SYM[P.kleur(k)]}</i></span><span class="m">${SYM[P.kleur(k)]}</span></button>`;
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
      <li>Tik op een kaart: hij gaat vanzelf naar de beste plek (eerst naar de basis linksboven).</li>
      <li>Kan hij nergens heen, dan wordt hij gekozen: tik daarna op de stapel waar hij heen moet.</li>
      <li>In het tableau leg je om en om rood en zwart, steeds één lager. Een lege plek is voor een heer.</li>
      <li>Tik onderin op Trekken, of op de stapel rechts, voor nieuwe kaarten. Terug maakt een zet ongedaan.</li>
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
/** Onderin beeld: de uitslag, of de vraag of je echt een ander potje wilt. */
function bladPatience(s) {
  if (vraag) return `<div class="onderblad" data-a="door"><div data-a="niets"><h2>Nieuw potje?</h2><p>Dit potje telt dan als opgegeven.</p><button class="btn" data-a="nieuw" data-n="${s.trek}">Nieuw potje</button><button class="btn quiet" data-a="opgeven">Opgeven</button><button class="btn quiet" data-a="door">Doorspelen</button></div></div>`;
  return s.klaar ? `<div class="onderblad"><div><h2>${s.opgegeven ? 'Opgegeven' : '🎉 Gewonnen!'}</h2>
        <p>${s.opgegeven ? 'Deze ging niet meer. Nieuwe kansen!' : 'In ' + s.zetten + ' zetten' + (s.record ? ' · nieuw record!' : '')}</p>
        <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="nieuw" data-n="${s.trek}">Nieuw potje</button></div></div></div>` : '';
}
const klok = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
/** De knoppen onderin. Rechts trekken, want dat doe je het vaakst. Kan de rest vanzelf, dan komt Afronden op de plek van Nieuw. */
function duimPatience(s) {
  const af = P.autoKlaar(s), stok = s.stapel.length;
  return `<div class="duim"><button data-a="menu">${IC.menu}Menu</button>${af ? `<button data-a="afronden" class="vol">${IC.klaar}Afronden</button>` : `<button data-a="vraag">${IC.nieuw}Nieuw</button>`}
    <button data-a="terug" ${terug.length ? '' : 'disabled'}>${IC.undo}Terug</button><button data-a="trek" ${stok || s.open.length ? '' : 'disabled'}><span class="st">${stok ? '<i></i><i></i><i></i>' : '<b style="font-size:26px">↻</b>'}</span>${stok ? `Trekken · ${stok}` : 'Omdraaien'}</button></div>`;
}
/** De basis, de getrokken kaarten en de stapel. */
function bovenrij(s, kw) {
  const toon = s.open.slice(-(s.trek === 3 ? 3 : 1)), over = kw * .36, start = 2 * kw - (toon.length - 1) * over - kw;
  return `${s.fund.map((F, f) => `<div class="plek" data-doel="f${f}" data-bron="${F.length ? 'f' + f : ''}">${F.length ? kaart(F[F.length - 1], 0, sel && sel.van === 'f' + f ? 'sel' : '') : `<span class="kenmerk">${SYM[f]}</span>`}</div>`).join('')}
    <div class="plek" style="grid-column:span 2;border:0" data-bron="open">${toon.map((k, i) => `<div style="position:absolute;top:0;left:${start + i * over}px;width:${kw}px" ${i === toon.length - 1 ? 'data-bron="open"' : ''}>${kaart(k, 0, i === toon.length - 1 && sel && sel.van === 'open' ? 'sel' : '')}</div>`).join('')}</div>
    <div class="plek" data-a="trek">${s.stapel.length ? `<button class="k dicht" style="top:0" data-a="trek" aria-label="Trekken"></button>` : `<span class="kenmerk">↻</span>`}</div>`;
}
/** Alles op tafel. De kaarten liggen laag, bij je duim; wordt een rij lang, dan schuift de tafel omhoog en daarna de rij in elkaar. */
function tafelHTML(br, hoog) {
  const s = S, gap = br < 380 ? 4 : 6, kw = (br - 6 * gap) / 7, kh = Math.min(kw * 1.5, hoog * .24), fs = Math.max(13, Math.round(Math.min(kw * .42, 34)));
  const dicht = Math.max(5, kh * .11), vrij = hoog - kh - 14 - kh - 4, aantal = T => [T.filter(c => !c.op).length, Math.max(0, T.filter(c => c.op).length - 1)];
  let open = Math.max(fs * 1.45, kh * .34);
  for (const T of s.tab) { const [d, o] = aantal(T); if (o && d * dicht + o * open > vrij) open = Math.max(8, (vrij - d * dicht) / o); }
  const kol = s.tab.map((T, t) => kolomHTML(T, t, { open, dicht, kh })), lang = Math.max(...kol.map(k => k.h)) + kh + 14;
  const top = Math.max(0, Math.min(hoog * .2, hoog - lang - 4)), maat = `--gap:${gap}px;--fs:${fs}px;--kh:${kh}px`;
  return `<div class="tafel" style="top:${top}px;${maat}"><div class="rij" style="margin-bottom:14px">${bovenrij(s, kw)}</div><div class="rij">${kol.map(k => k.html).join('')}</div></div>`;
}
function vSpel() {
  const s = S;
  return `<div class="spel"><div class="standbalk"><span>${s.zetten} ${s.zetten === 1 ? 'zet' : 'zetten'}</span><span id="tijd">${klok(s.klaar ? s.duur : Date.now() - t0)}</span><span>${s.fund.reduce((a, F) => a + F.length, 0)} van 52</span></div>
    <div class="veld"></div>${duimPatience(s)}${bladPatience(s)}</div>`;
}
function render() {
  const spel = view === 'spel' && S;
  app.innerHTML = spel ? vSpel() : vMenu();
  if (spel) { const v = app.querySelector('.veld'); v.innerHTML = tafelHTML(v.clientWidth, v.clientHeight); }
}
function schud(el) { if (!el) return; el.classList.remove('schud'); void el.offsetWidth; el.classList.add('schud'); }

// Knoppen met data-a
const KNOP = {
  exit() { slaOp(); W2.terug('../index.html#spellen'); },
  nieuw(a) { vraag = false; nieuw(+a.dataset.n); },
  vraag() { vraag = true; render(); },
  door() { vraag = false; render(); },
  niets() { /* tik op het blad zelf: niets doen */ },
  verder() { t0 = Date.now() - (S.duur || 0); view = 'spel'; render(); },
  menu() { slaOp(); view = 'menu'; vraag = false; render(); },
  trek() { if (!S.klaar) zet('trek'); },
  terug() { if (terug.length) { S = terug.pop(); sel = null; slaOp(); render(); } },
  afronden() { afronden(); },
  opgeven() { vraag = false; geefOp(); },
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
setInterval(() => { if (view === 'spel' && S && !S.klaar) { const el = document.getElementById('tijd'); if (el) el.textContent = klok(Date.now() - t0); } }, 1000);
window.__w2back = function () { if (vraag) { KNOP.door(); return true; } if (view !== 'menu') { KNOP.menu(); return true; } return false; };
render();
