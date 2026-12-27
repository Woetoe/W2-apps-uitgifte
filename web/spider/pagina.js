// spider: het script van de pagina. De regels staan in engine.js.
// Het bord meet zelf hoeveel ruimte er is (staand, liggend, met of zonder radiobalk) en zet elke kaart op zijn plek.
// Spelen: sleep een stapeltje, of tik erop en het gaat vanzelf naar de beste plek.
'use strict';
const P = window.Spider, app = document.getElementById('app'), KEY = 'w2-spider';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { menu: ic('M4 7h16 M4 12h16 M4 17h16'), nieuw: ic('M12 5v14 M5 12h14'), terug: ic('M15 5l-7 7 7 7'), undo: ic('M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3'), tip: ic('M9 18h6 M10 21.500h4 M9 15c-2-1.300-3.200-3.300-3.200-5.800a6.200 6.200 0 0 1 12.400 0c0 2.500-1.200 4.500-3.200 5.800z') };
const SYM = ['♠', '♥', '♦', '♣'], W = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'V', 'H'], NAAM = { 1: 'Eén kleur', 2: 'Twee kleuren', 4: 'Vier kleuren' };
const RUSTIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = opslag.spel || null, view = S ? 'spel' : 'menu', terug = [], sel = null, tip = null, t0 = Date.now() - ((S && S.duur) || 0), M = null, els = [], vraag = false;
const $ = s => app.querySelector(s);
const klok = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const meld = uit => { if (window.W2Potje) window.W2Potje.klaar('spider', uit, { id: S.id, moeilijk: S.kleuren > 1 }); };
const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

function slaOp() { if (S && !S.klaarMee) S.duur = Date.now() - t0; opslag.spel = S && !S.klaarMee ? S : null; bewaar(); }
function nieuw(kl) {
  if (S && !S.klaarMee && S.zetten > 3) meld('o');
  S = P.nieuw((Math.random() * 2 ** 32) >>> 0, kl); S.id = 's' + Date.now().toString(36);
  terug = []; sel = tip = null; t0 = Date.now(); view = 'spel'; slaOp(); render();
}
function klaar(op) {
  S.duur = Date.now() - t0; S.klaarMee = true; S.opgegeven = op;
  if (op) { meld(S.zetten > 3 ? 'o' : 'v'); return; }
  const r = opslag.stand = opslag.stand || {}, k = r[S.kleuren] = r[S.kleuren] || { n: 0, best: 0 };
  k.n++; if (!k.best || S.zetten < k.best) { k.best = S.zetten; S.record = true; }
  meld('w'); tril([40, 60, 40, 60, 120]);
}

// ---------------------------------------------------------------- het bord: maten en plekken
/** Hoe groot zijn de kaarten? Zo breed als er tien naast elkaar passen, maar nooit hoger dan een derde van het bord. */
function maten() {
  const b = $('.veld'), bw = b.clientWidth, bh = b.clientHeight, gap = bw < 460 ? 2 : 6, vorm = bh > bw ? 1.7 : 1.42;   // staand is er hoogte over: langere kaarten
  const kw = Math.min((bw - 9 * gap) / 10, bh * .34 / vorm), kh = kw * vorm;
  const stap = Math.min((bw - kw) / 9, kw * 1.18), x0 = (bw - stap * 9 - kw) / 2;
  return { bw, bh, kw, kh, stap, x0, top: 0, fs: Math.min(40, kw * .54) };
}
/** Staand liggen de kaarten lager op tafel, zodat je er met je duim bij kunt. Wordt een rij lang, dan schuift alles omhoog. */
const BOVEN = 52;
function zakken() {
  if (!staand()) return;
  const lang = Math.max(...S.tab.map(T => plekken(T).y[T.length - 1] || 0)) + M.kh + 4, ruim = M.bh;
  M.top = Math.round(Math.max(BOVEN, Math.min(ruim * .3, ruim - lang))); M.bh = ruim - M.top;
}
const staand = () => !matchMedia('(orientation:landscape) and (max-height:640px)').matches;
/** De stapel waar het delen vandaan komt: staand boven de kaarten, liggend de knop opzij. */
const stokPlek = () => $(staand() ? '.stokje' : '.duim [data-a=deel]').getBoundingClientRect();
/** Hoogte van elke kaart in een rij. Alleen een rij die te lang wordt schuift in elkaar; de andere blijven ruim. */
function plekken(T) {
  const d = T.filter(c => !c.op).length, o = Math.max(0, T.length - d - 1), vrij = M.bh - M.kh - 2;
  let dicht = M.kh * .15, open = Math.min(M.kh * .52, M.fs * 1.8);
  if (o && d * dicht + o * open > vrij) open = Math.max(M.fs * 1.02, (vrij - d * dicht) / o);
  if (d * dicht + o * open > vrij) dicht = Math.max(3, d ? (vrij - o * open) / d : dicht);
  if (o && d * dicht + o * open > vrij) open = (vrij - d * dicht) / o;
  let y = 0;
  return { open, y: T.map((c, i) => { const nu = y; if (i < T.length - 1) y += c.op ? open : dicht; return nu; }) };
}
const kolX = t => M.x0 + t * M.stap;
function kaartHtml(c, x, y, fs, extra, data) {
  const st = `left:${x}px;top:${y}px;${fs ? `--fs:${fs}px;` : ''}`;
  if (!c.op) return `<div class="k dicht" style="${st}" ${data || ''}></div>`;
  const w = P.waarde(c.k), s = SYM[P.kleur(c.k)];
  return `<div class="k ${P.rood(c.k) ? 'r' : ''} ${extra || ''}" style="${st}" ${data || ''} role="button" aria-label="${W[w]} ${s}"><span class="h ${w === 10 ? 'tien' : ''}"><b>${W[w]}</b><i>${s}</i></span><span class="m">${s}</span></div>`;
}
function tekenBord() {
  M = maten(); zakken();
  const b = $('.bord'), doel = sel ? P.zetten(S).filter(z => z.van === sel.van && z.n === sel.n).map(z => z.naar) : tip && tip !== 'deel' ? [tip.naar] : [];
  $('.boven').style.top = staand() ? $('.veld').offsetTop + M.top - BOVEN + 2 + 'px' : '';
  b.style.cssText = `top:${M.top}px;--kw:${M.kw}px;--kh:${M.kh}px;--fs:${M.fs}px`;
  b.innerHTML = S.tab.map((T, t) => {
    const p = plekken(T), r = P.reeks(T), f = p.open < M.fs * 1.15 ? p.open / 1.08 : 0;
    return `<div class="plek ${doel.includes(t) && !T.length ? 'doel' : ''}" data-t="${t}" style="left:${kolX(t)}px"></div>` + T.map((c, i) => {
      const n = T.length - i, gekozen = sel && sel.van === t && n <= sel.n, wijs = tip && tip !== 'deel' && tip.van === t && n <= tip.n;
      return kaartHtml(c, kolX(t), p.y[i], n > 1 ? f : 0, `${c.op && n > r ? 'vast' : ''} ${gekozen ? 'sel' : ''} ${wijs || (n === 1 && doel.includes(t)) ? 'hint' : ''}`, `data-t="${t}" data-i="${i}"`);
    }).join('');
  }).join('');
  els = S.tab.map(() => []);
  b.querySelectorAll('[data-i]').forEach(e => { els[+e.dataset.t][+e.dataset.i] = e; });
}
function tekenRand() {
  const delen = S.stapel.length / 10;
  $('#zetten').textContent = S.zetten + (S.zetten === 1 ? ' zet' : ' zetten');
  $('[data-a=terug]').disabled = !terug.length || !!S.klaarMee; $('[data-a=tip]').disabled = !!S.klaarMee;
  $('#klaar').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i in S.klaar ? 'ja' : ''} ${S.klaar[i] === 1 || S.klaar[i] === 2 ? 'r' : ''}">${i in S.klaar ? SYM[S.klaar[i]] : ''}</i>`).join('');
  $('#klaar').setAttribute('aria-label', S.klaar.length + ' van 8 rijen klaar');
  const kaartjes = Array.from({ length: delen }, () => '<i></i>').join('');
  app.querySelectorAll('[data-a=deel]').forEach(d => { d.classList.toggle('hint', tip === 'deel'); d.disabled = !delen || !!S.klaarMee; d.setAttribute('aria-label', delen ? `Delen, nog ${delen} keer` : 'Stapel is op'); });
  $('.stokje').innerHTML = kaartjes;
  $('.duim [data-a=deel]').innerHTML = `<span class="st">${kaartjes}</span>${delen ? 'Delen' : 'Op'}`;
  $('#uit').innerHTML = vraag ? vVraag() : S.klaarMee ? `<div class="uitslag"><div class="kaart"><h2>${S.opgegeven ? 'Gestopt' : '🎉 Gewonnen!'}</h2><p>${S.opgegeven ? 'Deze ging niet meer. Nieuwe kansen!' : `In ${S.zetten} zetten en ${klok(S.duur)}${S.record ? '. Nieuw record!' : ''}`}</p><div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="nieuw" data-n="${S.kleuren}">Nieuw potje</button></div></div></div>` : '';
}
const teken = () => { tekenBord(); tekenRand(); };
let zegT = 0;
function zeg(t) { const e = $('#zeg'); if (!e) return; e.textContent = t; e.classList.toggle('aan', !!t); clearTimeout(zegT); if (t) zegT = setTimeout(() => e.classList.remove('aan'), 2600); }

// ---------------------------------------------------------------- bewegen
const vlieg = (e, dx, dy, ms, wacht) => { if (RUSTIG || !e || !e.animate) return; e.style.zIndex = 50; const a = e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: ms, delay: wacht || 0, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)' }); a.onfinish = () => { e.style.zIndex = ''; }; };
const schud = l => l.forEach(e => { if (e && e.animate && !RUSTIG) e.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 220 }); });
/** Een volle rij vliegt van tafel naar de acht vakjes. */
function rijWeg(kaarten, t) {
  if (RUSTIG || kaarten.length < 13) return;
  const p = plekken(kaarten), b = $('.bord'), br = b.getBoundingClientRect(), doel = ($('#klaar').children[S.klaar.length - 1] || $('#klaar')).getBoundingClientRect();
  kaarten.slice(-13).forEach((c, i) => {
    const y = p.y[kaarten.length - 13 + i], d = document.createElement('div');
    d.innerHTML = kaartHtml(c, kolX(t), y, 0, 'los'); const e = d.firstChild; b.appendChild(e);
    e.animate([{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: .25 }, { transform: `translate(${doel.left - br.left - kolX(t)}px,${doel.top - br.top - y}px) scale(.3)`, opacity: .2 }], { duration: 620, delay: (12 - i) * 28, fill: 'both', easing: 'ease-in' }).onfinish = () => e.remove();
  });
}
/** Een zet doen, met de beweging erbij. van = { dx, dy }: hoe ver de kaarten al versleept waren. */
function zet(z, van) {
  const voor = P.kloon(S), was = S.klaar.length, oud = z === 'deel' ? null : plekken(S.tab[z.van]).y.slice(-z.n);
  if (!(z === 'deel' ? P.deel(S) : P.doe(S, z))) return false;
  terug.push(voor); if (terug.length > 400) terug.shift();
  sel = tip = null; zeg('');
  if (P.gewonnen(S)) klaar(false);
  slaOp(); teken();
  if (z === 'deel') {
    const b = $('.bord').getBoundingClientRect(), s = stokPlek();
    S.tab.forEach((T, t) => { const e = els[t][T.length - 1]; if (e) vlieg(e, s.left - b.left - kolX(t), s.top - b.top - parseFloat(e.style.top), 300, t * 35); });
  } else {
    if (S.klaar.length > was) rijWeg(voor.tab[z.naar].concat(voor.tab[z.van].slice(-z.n)), z.naar);
    else els[z.naar].slice(-z.n).forEach((e, i) => vlieg(e, kolX(z.van) - kolX(z.naar) + (van ? van.dx : 0), oud[i] - parseFloat(e.style.top) + (van ? van.dy : 0), van ? 130 : 210));
    // de kaart eronder draait om
    const A = voor.tab[z.van], onder = A[A.length - z.n - 1], e = els[z.van][A.length - z.n - 1];
    if (onder && !onder.op && e && e.animate && !RUSTIG) e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 200, delay: 90, fill: 'backwards' });
  }
  if (S.klaar.length > was) { zeg('Een hele rij klaar!'); tril([25, 40, 25]); } else tril(8);
  return true;
}

// ---------------------------------------------------------------- vinger: slepen of tikken
let v = null;
function neer(e) {
  if (!S || S.klaarMee || view !== 'spel' || v || e.button > 0) return;
  const d = e.target.closest('.bord [data-t]'); if (!d) return;
  const t = +d.dataset.t, T = S.tab[t], n = d.dataset.i == null ? 0 : T.length - +d.dataset.i;
  v = { id: e.pointerId, t, n, pak: Math.min(n, P.reeks(T)), x: e.clientX, y: e.clientY, sleept: false, naar: -1 };
  try { $('.bord').setPointerCapture(e.pointerId); } catch (x) { /* vinger is al weer weg */ }
}
/** Welke rij ligt er onder de gesleepte kaart? Een rij waar het past gaat voor, ook als je er wat naast zit. */
function doelRij(dx) {
  const x = kolX(v.t) + dx, l = S.tab.map((_, t) => [Math.abs(kolX(t) - x), t]).sort((a, b) => a[0] - b[0]).filter(a => a[0] < M.stap * .95 && a[1] !== v.t);
  const goed = l.find(a => P.geldig(S, { van: v.t, n: v.pak, naar: a[1] }));
  return goed && Math.abs(kolX(v.t) - x) > M.stap * .35 ? goed[1] : -1;
}
function beweeg(e) {
  if (!v || e.pointerId !== v.id || !v.pak) return;
  const dx = e.clientX - v.x, dy = e.clientY - v.y;
  if (!v.sleept) { if (Math.hypot(dx, dy) < 9) return; v.sleept = true; if (sel || tip) { sel = tip = null; teken(); } }
  els[v.t].slice(-v.pak).forEach(k => { k.style.transform = `translate(${dx}px,${dy}px)`; k.classList.add('los'); });
  const n = doelRij(dx);
  if (n !== v.naar) {
    app.querySelectorAll('.bord .doel').forEach(k => k.classList.remove('doel'));
    if (n >= 0) (els[n][els[n].length - 1] || app.querySelector(`.plek[data-t="${n}"]`)).classList.add('doel');
    v.naar = n;
  }
}
function los(e) {
  if (!v || e.pointerId !== v.id) return;
  const w = v; v = null;
  if (!w.sleept) { if (e.type === 'pointerup') tik(w.t, w.n); return; }
  const dx = e.clientX - w.x, dy = e.clientY - w.y;
  if (e.type === 'pointerup' && w.naar >= 0 && zet({ van: w.t, n: w.pak, naar: w.naar }, { dx, dy })) return;
  teken(); els[w.t].slice(-w.pak).forEach(k => vlieg(k, dx, dy, 180));
}
/** Tik: meteen de beste zet. Kan het alleen naar een plek waar je weinig aan hebt, dan lichten die plekken op en kies je zelf. */
function tik(t, n) {
  if (sel && sel.van !== t && zet({ van: sel.van, n: sel.n, naar: t })) return;
  if (!n || (sel && sel.van === t)) { sel = tip = null; teken(); return; }
  tip = null;
  const z = P.tikZet(S, t, n);
  if (z) { zet(z); return; }
  const pak = Math.min(n, P.reeks(S.tab[t]));
  if (P.zetten(S).some(x => x.van === t && x.n === pak)) { sel = { van: t, n: pak }; teken(); zeg('Tik op de plek waar hij heen moet'); return; }
  sel = null; teken(); schud(els[t].slice(-pak)); zeg('Die kan nu nergens heen');
}

// ---------------------------------------------------------------- schermen
function vMenu() {
  const st = opslag.stand || {};
  const knop = (k, uitleg) => `<button data-a="nieuw" data-n="${k}"><span><b>${NAAM[k]}</b><br><span>${uitleg}${st[k] ? ` · ${st[k].n}× gewonnen, beste in ${st[k].best} zetten` : ''}</span></span><span style="font-size:22px">›</span></button>`;
  return `<div class="wrap"><div class="top"><button class="back" data-a="exit">${IC.terug} Spellen</button></div><h1 style="font-size:34px">🕷️ Spider</h1>
    <p class="muted" style="margin:0">Maak acht rijen van heer tot aas. Draai je telefoon voor grotere kaarten.</p>${window.W2Potje ? window.W2Potje.regel('spider') : ''}
    <div class="niv">${S && !S.klaarMee ? `<button data-a="verder" style="border-color:var(--accent)"><span><b>Verder met je potje</b><br><span>${NAAM[S.kleuren]}, ${S.zetten} zetten gedaan</span></span><span style="font-size:22px">›</span></button>` : ''}
      ${knop(1, 'Om het te leren')}${knop(2, 'Goed nadenken')}${knop(4, 'Voor doorzetters')}</div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Tik op een kaart en hij gaat vanzelf naar de beste plek. Of sleep hem zelf.</li><li>Een kaart past op een kaart die precies één hoger is. De kleur maakt daarbij niet uit.</li>
      <li>Kaarten van dezelfde kleur op volgorde gaan samen mee. Grijze kaarten liggen nog vast.</li><li>Een rij van heer tot aas in één kleur is klaar en gaat van tafel.</li><li>Kun je niet verder? Tik op Delen: elke rij krijgt een kaart erbij. Er mag dan geen rij leeg zijn.</li></ul></div></div>`;
}
/** Onderin beeld: wil je echt een ander potje? */
function vVraag() {
  return `<div class="onderblad" data-a="door"><div data-a="niets"><h2>Nieuw potje?</h2><p>Dit potje telt dan als gestopt.</p><button class="btn" data-a="nieuw" data-n="${S.kleuren}">Nieuw potje, ${NAAM[S.kleuren].toLowerCase()}</button><button class="btn quiet" data-a="opgeven">Stoppen</button><button class="btn quiet" data-a="door">Doorspelen</button></div></div>`;
}
function vSpel() {
  return `<div class="spel"><div class="standbalk"><span id="zetten"></span><span id="tijd">${klok(S.klaarMee ? S.duur : Date.now() - t0)}</span><span>${NAAM[S.kleuren]}</span></div>
    <div class="veld"><div class="bord"></div><div id="zeg" role="status"></div></div><div class="boven"><div id="klaar"></div><button class="stokje" data-a="deel"></button></div>
    <div class="duim"><button data-a="menu">${IC.menu}Menu</button><button data-a="vraag">${IC.nieuw}Nieuw</button><button data-a="tip">${IC.tip}Tip</button><button data-a="terug">${IC.undo}Terug</button><button data-a="deel"></button></div><div id="uit"></div></div>`;
}
function render() {
  const spel = view === 'spel' && S;
  document.body.classList.toggle('speelt', !!spel);
  app.innerHTML = spel ? vSpel() : vMenu();
  if (spel) teken();
}
const KNOP = {
  exit() { slaOp(); W2.terug('../index.html#spellen'); },
  nieuw(a) { vraag = false; nieuw(+a.dataset.n); },
  vraag() { if (!S.klaarMee) { vraag = true; tekenRand(); } },
  door() { vraag = false; tekenRand(); },
  niets() { /* tik op het blad zelf: niets doen */ },
  verder() { t0 = Date.now() - (S.duur || 0); view = 'spel'; render(); },
  menu() { slaOp(); view = 'menu'; vraag = false; render(); },
  deel() {
    if (S.klaarMee || zet('deel') || !S.stapel.length) return;
    const leeg = S.tab.findIndex(T => !T.length); zeg('Leg eerst een kaart op de lege rij'); schud([app.querySelector(`.plek[data-t="${leeg}"]`)]);
  },
  terug() { if (terug.length) { S = terug.pop(); sel = tip = null; slaOp(); teken(); } },
  /** Eerste tik wijst de zet aan, nog een tik doet hem. */
  tip() {
    if (tip) { const z = tip; zet(z); return; }
    sel = null; tip = P.hint(S); teken();
    zeg(tip === 'deel' ? 'Deel nieuwe kaarten' : tip ? 'Nog een keer Tip doet deze zet' : P.zetten(S).length ? 'Niets nuttigs meer. Probeer Terug.' : 'Je zit vast. Probeer Terug.');
  },
  opgeven() { vraag = false; if (!S.klaarMee) klaar(true); slaOp(); teken(); }
};
app.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a); });
app.addEventListener('pointerdown', neer); app.addEventListener('pointermove', beweeg); app.addEventListener('pointerup', los); app.addEventListener('pointercancel', los);
window.addEventListener('resize', () => { if (view === 'spel' && S) { v = null; teken(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) slaOp(); else if (S && !S.klaarMee) t0 = Date.now() - (S.duur || 0); });
setInterval(() => { const el = document.getElementById('tijd'); if (el && S && !S.klaarMee && !document.hidden) el.textContent = klok(Date.now() - t0); }, 1000);
window.__w2back = function () { if (vraag) { KNOP.door(); return true; } if (view !== 'menu') { KNOP.menu(); return true; } return false; };
if (window.W2 && W2.draaien) W2.draaien(true);
render();
