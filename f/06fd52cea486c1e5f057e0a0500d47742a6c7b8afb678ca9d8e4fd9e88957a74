// moordoku: het script van de pagina (stond eerder in index.html).
'use strict';
const MD = window.Moordoku, app = document.getElementById('app');
const KEY = 'w2-moordoku', MAXFOUT = 3;
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
let S = opslag.spel || null, view = S && !S.klaar ? 'spel' : 'menu', kies = -1, toastT = null;
function toast(t) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }
const slaOp = () => { opslag.spel = S; bewaar(); };

function nieuw(niveau) {
  if (S && !S.klaar && S.pos.some(c => c >= 0) && window.W2Potje) window.W2Potje.klaar('moordoku', 'o', { id: S.id, moeilijk: S.P.niveau === 'moeilijk' });
  let P = null; for (let i = 0; i < 5 && !P; i++) P = MD.maak(niveau, (Math.random() * 2 ** 32) >>> 0);
  S = { id: 'z' + Date.now().toString(36), P, pos: new Array(P.n).fill(-1), kruis: [], af: [], fout: 0, t: Date.now() };
  kies = -1; view = 'spel'; slaOp(); render();
}
function klaar(u) {
  S.klaar = u;
  if (u === 'w') opslag.opgelost = (opslag.opgelost || 0) + 1;
  if (window.W2Potje) window.W2Potje.klaar('moordoku', u, { id: S.id, moeilijk: S.P.niveau === 'moeilijk' });
  try { navigator.vibrate && navigator.vibrate(u === 'w' ? [30, 40, 30] : 200); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  slaOp();
}
function check() {
  if (S.pos.some(c => c < 0)) return;
  const f = MD.controleer(S.P, S.pos);
  if (!f.length) { klaar('w'); return; }
  S.fout++;
  if (S.fout >= MAXFOUT) { klaar('v'); return; }
  toast(`🔎 Klopt nog niet: ${f.length === 1 ? 'iemand staat' : f.length + ' mensen staan'} niet goed. Nog ${MAXFOUT - S.fout} ${MAXFOUT - S.fout === 1 ? 'kans' : 'kansen'}.`);
}
/** De gekozen persoon op vakje c zetten (nog eens = weghalen); wie daar stond gaat eraf. */
function zetPersoon(c, wie) {
  if (wie >= 0 && wie !== kies) S.pos[wie] = -1;
  S.pos[kies] = S.pos[kies] === c ? -1 : c;
  S.kruis = S.kruis.filter(x => x !== c);
  kies = -1;
  if (S.pos.every(x => x >= 0)) check();
}
function tikVak(c) {
  if (S.klaar) return;
  const P = S.P, wie = S.pos.indexOf(c);
  if (MD.DINGEN[P.ding[c]] && MD.DINGEN[P.ding[c]].blok) { toast('Op een ' + P.ding[c] + ' kan niemand staan.'); return; }
  if (kies >= 0) zetPersoon(c, wie);
  else if (wie >= 0) S.pos[wie] = -1;
  else S.kruis = S.kruis.includes(c) ? S.kruis.filter(x => x !== c) : S.kruis.concat(c);
  slaOp(); render();
}

function vMenu() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">🔪 Moordoku</h1>
    <p class="muted">Een moord in het kasteel. Zet met de aanwijzingen iedereen op de plattegrond, zoals bij een sudoku: in elke rij en elke kolom stond precies één persoon. De dader is de enige die alleen met het slachtoffer in een kamer was.</p>
    ${window.W2Potje ? window.W2Potje.regel('moordoku') : ''}
    <div class="niv">${Object.entries(MD.NIVEAUS).map(([k, n]) => `<button data-a="niv" data-n="${k}"><span><b>${n.naam}</b><br><span>${n.n} × ${n.n}, ${n.n} verdachten, ${n.kamers} kamers</span></span><span style="font-size:22px">›</span></button>`).join('')}
      ${S && !S.klaar ? `<button data-a="verder"><span><b>Verder met je zaak</b><br><span>${MD.NIVEAUS[S.P.niveau].naam}</span></span><span style="font-size:22px">›</span></button>` : ''}</div>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Kies onderaan een persoon en tik op het vakje waar die stond. Tik op een leeg vakje zonder keuze om er een ✕ te zetten.</li>
      <li>Op een tafel, kast, plant of harnas kan niemand staan. Op een stoel of tapijt wel.</li>
      <li>"Naast" betekent direct boven, onder, links of rechts ervan.</li>
      <li>Staat iedereen, dan wordt het gecontroleerd. Na ${MAXFOUT} keer fout is de dader ontsnapt.</li>
      ${opslag.opgelost ? `<li>Je loste al ${opslag.opgelost} ${opslag.opgelost === 1 ? 'zaak' : 'zaken'} op.</li>` : ''}</ul></div>
  </div>`;
}
/** Eén vakje van de plattegrond: kamerkleur, muren, ding, kamernaam en wie er staat. */
/** Dikke muur boven of links als de kamer daar ophoudt. */
function muren(P, c, { n, k, x, y }) {
  return [y > 0 && P.kamer[c - n] !== k ? 'border-top:3px solid #2b1f14' : '', x > 0 && P.kamer[c - 1] !== k ? 'border-left:3px solid #2b1f14' : ''].filter(Boolean).join(';');
}
function vakKlas(P, d, wie, fout) {
  return 'v' + (d && d.blok ? ' blok' : '') + (wie >= 0 && fout.includes(wie) ? ' fout' : '') + (wie === P.slachtoffer && S.klaar ? ' dood' : '');
}
function vakMoord(P, c, { n, toon, fout, eerste }) {
  const k = P.kamer[c], x = c % n, y = (c / n) | 0, d = MD.DINGEN[P.ding[c]];
  const rand = muren(P, c, { n, k, x, y });
  const wie = toon.indexOf(c);
  const cls = vakKlas(P, d, wie, fout);
  const inh = wie >= 0 ? `<span>${P.mensen[wie].e}</span>` : S.kruis.includes(c) ? '<span class="x">✕</span>' : '';
  return `<button class="${cls}" data-c="${c}" style="background:${MD.KLEUR[k]};${rand}">${d ? `<span class="d">${d.e}</span>` : ''}${eerste[k] === c ? `<span class="k">${P.kamerNamen[k]}</span>` : ''}${inh}</button>`;
}
function vSpel() {
  const P = S.P, n = P.n, fout = S.klaar === 'v' ? MD.controleer(P, S.pos) : [];
  const toon = S.klaar === 'v' ? P.oplossing : S.pos;
  const eerste = {}; P.kamer.forEach((k, c) => { if (eerste[k] == null) eerste[k] = c; });
  let cellen = '';
  for (let c = 0; c < n * n; c++) cellen += vakMoord(P, c, { n, toon, fout, eerste });
  const dader = P.mensen[P.dader], dood = P.mensen[P.slachtoffer];
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} Moordoku</button><span class="muted">${MD.NIVEAUS[P.niveau].naam} · ❌ ${S.fout}/${MAXFOUT}</span></div>
    <div class="zaak">💀 Vanochtend werd <b>${dood.naam}</b> dood gevonden. Waar stond iedereen, en wie was alleen met ${dood.naam.split(' ')[1]} in een kamer?</div>
    <div class="plan" style="grid-template-columns:repeat(${n},1fr)">${cellen}</div>
    ${S.klaar ? `<div class="kaart uitslag"><h2>${S.klaar === 'w' ? '🕵️ Opgelost!' : '🏃 De dader is ontsnapt'}</h2>
        <p>${S.klaar === 'w' ? '' : 'Zo stond iedereen echt. '}<b>${dader.e} ${dader.naam}</b> was de enige die alleen met ${dood.naam} in de ${P.kamerNamen[P.kamer[P.oplossing[P.slachtoffer]]]} was. Dat is de dader!</p>
        <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="niv" data-n="${P.niveau}">Nieuwe zaak</button></div></div>`
    : `<div class="mensen">${P.mensen.map((m, i) => `<button class="mens ${kies === i ? 'aan' : ''} ${S.pos[i] >= 0 ? 'gezet' : ''} ${i === P.slachtoffer ? 'dood' : ''}" data-m="${i}"><span>${m.e}</span>${m.naam}${i === P.slachtoffer ? ' 💀' : ''}</button>`).join('')}</div>`}
    <h3 style="font-size:18px">🔎 Aanwijzingen <span class="muted" style="font-size:13px;font-weight:600">(tik om af te strepen)</span></h3>
    <ul class="aanw">${P.aanw.map((a, i) => `<li data-l="${i}" class="${S.af.includes(i) ? 'af' : ''}">${MD.tekst(P, a)}</li>`).join('')}
      <li style="background:var(--panel);color:var(--muted)">En zoals altijd: in elke rij en elke kolom stond precies één persoon.</li></ul>
  </div>`;
}
function render() { app.innerHTML = view === 'spel' && S ? vSpel() : vMenu(); }
/** Knoppen (data-a). */
const KNOP = {
  exit: () => { location.href = '../index.html#spellen'; },
  niv: a => nieuw(a.dataset.n),
  verder: () => { view = 'spel'; render(); },
  menu: () => { view = 'menu'; render(); },
};
app.addEventListener('click', e => {
  const v = e.target.closest('.v'); if (v && S) { tikVak(+v.dataset.c); return; }
  const m = e.target.closest('[data-m]'); if (m) { kies = kies === +m.dataset.m ? -1 : +m.dataset.m; render(); return; }
  const l = e.target.closest('[data-l]'); if (l) { const i = +l.dataset.l; S.af = S.af.includes(i) ? S.af.filter(x => x !== i) : S.af.concat(i); slaOp(); render(); return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a);
});
window.__w2back = function () { if (view !== 'menu') { view = 'menu'; render(); return true; } return false; };
render();
