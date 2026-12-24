// spider: het script van de pagina. De regels staan in engine.js.
'use strict';
const P = window.Spider, app = document.getElementById('app'), KEY = 'w2-spider';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const SYM = ['♠', '♥', '♦', '♣'], W = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'V', 'H'], NAAM = { 1: 'Eén kleur', 2: 'Twee kleuren', 4: 'Vier kleuren' };
let S = opslag.spel || null, view = S ? 'spel' : 'menu', terug = [], sel = null, tip = null, melding = '', t0 = Date.now() - ((S && S.duur) || 0);
const klok = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const meld = uit => { if (window.W2Potje) window.W2Potje.klaar('spider', uit, { id: S.id, moeilijk: S.kleuren > 1 }); };

function slaOp() { if (S && !S.klaarMee) S.duur = Date.now() - t0; opslag.spel = S && !S.klaarMee ? S : null; bewaar(); }
function nieuw(kl) {
  if (S && !S.klaarMee && S.zetten > 3) meld('o');
  S = P.nieuw((Math.random() * 2 ** 32) >>> 0, kl); S.id = 's' + Date.now().toString(36);
  terug = []; sel = tip = null; melding = ''; t0 = Date.now(); view = 'spel'; slaOp(); render();
}
function zet(z) {
  const voor = P.kloon(S), was = S.klaar.length;
  if (!(z === 'deel' ? P.deel(S) : P.doe(S, z))) return false;
  terug.push(voor); if (terug.length > 300) terug.shift();
  sel = tip = null; melding = S.klaar.length > was ? 'Een hele rij klaar!' : '';
  if (S.klaar.length > was) tril([25, 40, 25]);
  if (P.gewonnen(S)) klaar(false);
  slaOp(); render(); return true;
}
function klaar(op) {
  S.duur = Date.now() - t0; S.klaarMee = true; S.opgegeven = op;
  if (op) { meld(S.zetten > 3 ? 'o' : 'v'); return; }
  const r = opslag.stand = opslag.stand || {}, k = r[S.kleuren] = r[S.kleuren] || { n: 0, best: 0 };
  k.n++; if (!k.best || S.zetten < k.best) { k.best = S.zetten; S.record = true; }
  meld('w'); tril([40, 60, 40, 60, 120]);
}
const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

function vMenu() {
  const st = opslag.stand || {};
  const knop = (k, uitleg) => `<button data-a="nieuw" data-n="${k}"><span><b>${NAAM[k]}</b><br><span>${uitleg}${st[k] ? ` · ${st[k].n}× gewonnen, beste in ${st[k].best} zetten` : ''}</span></span><span style="font-size:22px">›</span></button>`;
  return `<div class="wrap"><div class="top"><button class="back" data-a="exit">${TERUG} Spellen</button></div><h1 style="font-size:34px">🕷️ Spider</h1>
    <p class="muted" style="margin:0">Maak acht rijen van heer tot aas. Met twee spellen kaarten en tien rijen op tafel.</p>${window.W2Potje ? window.W2Potje.regel('spider') : ''}
    <div class="niv">${S && !S.klaarMee ? `<button data-a="verder" style="border-color:var(--accent)"><span><b>Verder met je potje</b><br><span>${NAAM[S.kleuren]}, ${S.zetten} zetten gedaan</span></span><span style="font-size:22px">›</span></button>` : ''}
      ${knop(1, 'Om het te leren')}${knop(2, 'Goed nadenken')}${knop(4, 'Voor doorzetters')}</div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Leg een kaart op een kaart die precies één hoger is. De kleur maakt daarbij niet uit.</li><li>Alleen kaarten van dezelfde kleur op volgorde verplaats je samen.</li>
      <li>Een rij van heer tot aas in één kleur is klaar en gaat van tafel.</li><li>Kun je niet verder? Tik op de stapel: elke rij krijgt een kaart erbij. Er mag dan geen rij leeg zijn.</li><li>Tik op een kaart en hij gaat vanzelf naar de beste plek.</li></ul></div></div>`;
}
const kaart = (c, y, extra) => (c.op ? `<button class="k ${P.rood(c.k) ? 'r' : ''} ${extra}" style="top:${y}px"><span class="h">${W[P.waarde(c.k)]}<br>${SYM[P.kleur(c.k)]}</span></button>` : `<button class="k dicht" style="top:${y}px" tabindex="-1" aria-label="Dichte kaart"></button>`);
function kolom(T, t, m) {
  let y = 0;
  const html = T.map((c, i) => {
    const n = T.length - i, h = tip && tip !== 'deel' && ((tip.van === t && n <= tip.n) || (tip.naar === t && n === 1));
    const s = c.op ? `<div data-t="${t}" data-n="${n}">${kaart(c, y, sel && sel.van === t && n <= sel.n ? 'sel' : h ? 'hint' : '')}</div>` : kaart(c, y, '');
    if (i < T.length - 1) y += c.op ? m.open : m.dicht;
    return s;
  }).join('');
  return `<div class="kol" data-t="${t}" style="height:${m.hoog}px">${html || `<div class="plek" data-t="${t}" ${tip && tip.naar === t ? 'style="border-color:#7ff0c2"' : ''}></div>`}</div>`;
}
/** Maten: past een rij niet op het scherm, dan schuiven de open kaarten dichter op elkaar. */
function maten() {
  const br = Math.min(window.innerWidth, 620) - 16, gap = br < 420 ? 3 : 5, kw = (br - 9 * gap) / 10, kh = kw * 1.4, fs = Math.max(12, Math.round(kw * .42));
  const dicht = Math.max(5, kh * .14), ruimte = Math.max(260, window.innerHeight - 250 - kh);
  let open = Math.max(kh * .5, fs * 2.05);
  S.tab.forEach(T => { const d = T.filter(c => !c.op).length, o = T.length - d - 1; if (o > 0) open = Math.min(open, (ruimte - d * dicht) / o); });
  open = Math.max(open, fs * 1.05);
  const hoog = Math.max(...S.tab.map(T => T.slice(0, -1).reduce((a, c) => a + (c.op ? open : dicht), 0))) + kh;
  return { gap, kw, kh, fs, dicht, open, hoog };
}
function vSpel() {
  const s = S, m = maten(), delen = s.stapel.length / 10;
  const stok = Array.from({ length: delen }, (_, i) => `<span class="k dicht" style="top:0;left:${i * 9}px"></span>`).join('');
  return `<div class="wrap" style="--gap:${m.gap}px;--fs:${m.fs}px;--kh:${m.kh}px;--kw:${m.kw}px">
    <div class="top"><button class="back" data-a="menu">${TERUG} Spider</button><span class="muted">${NAAM[s.kleuren]}</span></div>
    <div class="balk"><span>${s.zetten} zetten</span><span aria-live="polite">${melding || `${s.klaar.length} van 8 klaar`}</span><span id="tijd">${klok(s.klaarMee ? s.duur : Date.now() - t0)}</span></div>
    <div class="rij" style="align-items:start;min-height:${Math.max(m.hoog, 240)}px">${s.tab.map((T, t) => kolom(T, t, m)).join('')}</div>
    <div class="top" style="min-height:${m.kh}px"><div class="af" aria-label="${s.klaar.length} rijen klaar">${s.klaar.map(k => `<span style="color:${k === 1 || k === 2 ? '#ff8f86' : '#fff'}">${SYM[k]}</span>`).join('')}</div>${delen ? `<button class="stok" data-a="deel" aria-label="Delen, nog ${delen} keer" style="${tip === 'deel' ? 'outline:3px solid #7ff0c2;border-radius:8px' : ''}">${stok}</button>` : ''}</div>
    ${s.klaarMee ? `<div class="kaart uitslag"><h2>${s.opgegeven ? 'Opgegeven' : '🎉 Gewonnen!'}</h2><p class="muted" style="margin:0">${s.opgegeven ? 'Deze ging niet meer. Nieuwe kansen!' : `In ${s.zetten} zetten en ${klok(s.duur)}${s.record ? ' · nieuw record!' : ''}`}</p><div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="nieuw" data-n="${s.kleuren}">Nieuw potje</button></div></div>`
      : `<div class="knoppen"><button data-a="terug" ${terug.length ? '' : 'disabled'}>↶ Terug</button><button data-a="tip">💡 Tip</button><button data-a="opgeven">Opgeven</button></div>`}</div>`;
}
function render() { app.innerHTML = view === 'spel' && S ? vSpel() : vMenu(); }

const KNOP = {
  exit() { slaOp(); location.href = '../index.html#spellen'; },
  nieuw(a) { nieuw(+a.dataset.n); },
  verder() { t0 = Date.now() - (S.duur || 0); view = 'spel'; render(); },
  menu() { slaOp(); view = 'menu'; render(); },
  deel() { if (!S.klaarMee && !zet('deel')) { melding = 'Vul eerst de lege rij'; render(); } },
  terug() { if (terug.length) { S = terug.pop(); sel = tip = null; melding = ''; slaOp(); render(); } },
  tip() { tip = P.hint(S); sel = null; melding = tip === 'deel' ? 'Deel nieuwe kaarten' : tip ? '' : P.zetten(S).length ? 'Niets nuttigs meer. Probeer Terug.' : 'Je zit vast. Probeer Terug.'; render(); },
  opgeven() { klaar(true); slaOp(); render(); }
};
app.addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) { KNOP[a.dataset.a](a); return; }
  const d = e.target.closest('[data-t]');
  if (!d || !S || S.klaarMee || view !== 'spel') return;
  tik(+d.dataset.t, +(d.dataset.n || 0));
});
/** Tik: was er iets gekozen, dan daarheen; anders meteen de beste zet, of de kaart kiezen. */
function tik(t, n) {
  melding = '';
  if (sel && sel.van !== t && zet({ van: sel.van, n: sel.n, naar: t })) return;
  if (!n || (sel && sel.van === t && sel.n === n)) { sel = tip = null; render(); return; }
  if (n > P.reeks(S.tab[t])) { sel = null; melding = 'Deze kaarten horen nog niet bij elkaar'; render(); return; }
  const z = P.besteZet(S, t, n);
  if (z && zet(z)) return;
  sel = { van: t, n }; tip = null; render();
}
window.addEventListener('resize', () => { if (view === 'spel') render(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) slaOp(); else if (S && !S.klaarMee) t0 = Date.now() - (S.duur || 0); });
setInterval(() => { const el = document.getElementById('tijd'); if (el && S && !S.klaarMee) el.textContent = klok(Date.now() - t0); }, 1000);
window.__w2back = function () { if (view !== 'menu') { slaOp(); view = 'menu'; render(); return true; } return false; };
render();
