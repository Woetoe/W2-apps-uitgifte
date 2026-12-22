// legioen: het script van de pagina (stond eerder in index.html).
'use strict';
const LG = window.Legioen, app = document.getElementById('app');
const KEY = 'w2-legioen';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
let S = opslag.tocht || null, view = S && !['gewonnen', 'verloren'].includes(S.fase) ? 'tocht' : 'menu', gekozen = -1, blad = null, toastT = null, kiesKaart = null;
const slaOp = () => { opslag.tocht = S; bewaar(); };
function toast(t) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2400); }

function nieuw(ere) {
  if (S && !['gewonnen', 'verloren'].includes(S.fase) && S.verslagen > 0 && window.W2Potje) window.W2Potje.klaar('legioen', 'o', { id: S.id, moeilijk: S.ere });
  S = LG.nieuweTocht((Math.random() * 2 ** 32) >>> 0, ere); S.id = 'l' + Date.now().toString(36);
  view = 'tocht'; gekozen = -1; blad = null; slaOp(); render();
}
function klaarCheck() {
  if (!S || S.gemeld || !['gewonnen', 'verloren'].includes(S.fase)) return;
  S.gemeld = true;
  if (S.fase === 'gewonnen') { opslag.gewonnen = (opslag.gewonnen || 0) + 1; }
  opslag.verst = Math.max(opslag.verst || 0, S.act * 10 + S.v + 1);
  if (window.W2Potje) window.W2Potje.klaar('legioen', S.fase === 'gewonnen' ? 'w' : 'v', { id: S.id, moeilijk: S.ere });
  slaOp();
}

// ------------------------------------------------------------------ onderdelen
function kaartHtml(c, attrs, extra) {
  const K = LG.waarde(c);
  return `<button class="k ${K.s} ${c.plus ? 'plus' : ''} ${extra || ''}" ${attrs || ''}><span class="kost">${K.k}</span><span class="kn">${K.naam}</span><span class="ke">${LG.BEELD[K.s]}</span><span class="kt">${LG.kaartTekst(c, S)}</span></button>`;
}
function statBalk() {
  return `<div class="stat"><span>❤️ ${S.hp}/${S.max}</span><span>🪙 ${S.goud}</span><span class="ere" title="eretekens">${S.eretekens.map(e => LG.ERE[e].e).join('')}</span><span style="flex:1"></span><button class="btn quiet" style="min-height:38px;padding:6px 12px;font-size:14px" data-a="stapel">🃏 ${S.deck.length}</button></div>`;
}
function vMenu() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">🦅 Legioen</h1>
    <p class="muted">Een Romeinse veldtocht als kaartspel tegen de computer. Trek als centurio door Gallië, Germanië en naar Rome. Kies je route, vecht met je kaarten, maak je stapel sterker en versla de drie aanvoerders.</p>
    ${window.W2Potje ? window.W2Potje.regel('legioen') : ''}
    ${S && !['gewonnen', 'verloren'].includes(S.fase) ? `<button class="choice" data-a="verder"><b>▶ Verder met je veldtocht</b><span>${LG.ACTS[S.act].e} ${LG.ACTS[S.act].naam} · ❤️ ${S.hp}/${S.max} · 🪙 ${S.goud}</span></button>` : ''}
    <button class="choice" data-a="nieuw"><b>⚔️ Nieuwe veldtocht</b><span>Gewone tocht</span></button>
    <button class="choice" data-a="ere"><b>🏛️ Ere-tocht</b><span>Vijanden 20% sterker; winnen telt dubbel voor kasteelpunten</span></button>
    <div class="blok uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Elke beurt krijg je 3 energie en 5 kaarten. Een kaart kost energie (het gele bolletje).</li>
      <li>⚔️ doet schade, 🛡️ geeft blok (dat vangt schade op, maar verdwijnt na de beurt), 📜 zijn trucs en 🦅 blijft het hele gevecht werken.</li>
      <li>Boven elke vijand zie je wat hij van plan is. Tik een kaart aan en daarna de vijand.</li>
      <li>Na een gevecht kies je een nieuwe kaart. In het ⛺ legerkamp rust je of maak je een kaart beter, op het 🏺 forum koop je.</li>
      ${opslag.gewonnen ? `<li>Je haalde Rome al ${opslag.gewonnen} keer.</li>` : ''}</ul></div>
  </div>`;
}
function vKaart() {
  const A = LG.ACTS[S.act], kan = LG.opties(S).map(x => x.join(','));
  const rijen = S.kaart.map((rij, v) => `<div class="rij" data-v="${v}">${rij.map((k, i) => {
    const p = LG.PLEK[k.soort], hier = S.v === v && S.i === i, mag = kan.includes(v + ',' + i);
    return `<button class="knoop ${mag ? 'kan' : ''} ${hier ? 'hier' : ''} ${v < S.v ? 'geweest' : ''}" data-ga="${v},${i}" ${mag ? '' : 'disabled'} aria-label="${p.naam}">${p.e}</button>`;
  }).join('')}</div>`).reverse().join('');
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} Legioen</button><span class="muted">${A.e} ${A.naam} · gebied ${S.act + 1}/3</span></div>
    ${statBalk()}
    <p class="uitleg" style="margin:0">Kies waar je heen trekt (de rode rondjes). Bovenaan wacht ${LG.VIJ[A.baas].naam}.</p>
    <div class="route" id="route"><svg id="lijnen"></svg>${rijen}</div>
    <p class="uitleg" style="margin:0">⚔️ gevecht · 💀 zwaar gevecht (met ereteken) · ❓ onderweg · 🏺 forum · ⛺ legerkamp · 💰 buit · 👑 aanvoerder</p>
  </div>`;
}
function tekenLijnen() {
  const route = document.getElementById('route'), svg = document.getElementById('lijnen'); if (!route || !svg) return;
  const R = route.getBoundingClientRect(), pos = {};
  route.querySelectorAll('[data-ga]').forEach(b => { const r = b.getBoundingClientRect(); pos[b.dataset.ga] = [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; });
  let html = '';
  S.kaart.forEach((rij, v) => rij.forEach((k, i) => k.naar.forEach(j => { const a = pos[v + ',' + i], b = pos[(v + 1) + ',' + j]; if (a && b) html += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="4 4" opacity="${v < S.v ? .35 : .8}"/>`; })));
  svg.innerHTML = html;
}
function planTekst(p) {
  const d = [];
  if (p.a) d.push('⚔️ ' + p.a + (p.x ? '×' + p.x : ''));
  if (p.b) d.push('🛡️');
  if (p.kr) d.push('💪');
  if (p.h) d.push('💚');
  if (p.zw || p.kw) d.push('🌀');
  return d.join(' ') || '…';
}
function statusTekst(o) { const d = []; if (o.blok) d.push('🛡️ ' + o.blok); if (o.kracht) d.push('💪 ' + o.kracht); if (o.kwets) d.push('🎯 kwetsbaar ' + o.kwets); if (o.zwak) d.push('🥀 zwak ' + o.zwak); if (o.doorns) d.push('🌵 ' + o.doorns); return d.join(' · '); }
function vGevecht() {
  const G = S.gev, c = gekozen >= 0 ? G.hand[gekozen] : null, doelNodig = c && LG.heeftDoel(c);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} ${LG.ACTS[S.act].naam}</button><span class="muted">Beurt ${G.beurt}</span></div>
    ${statBalk()}
    <div class="vijanden">${G.vijanden.map((v, i) => { const V = LG.VIJ[v.id], p = LG.plan(S, v); return `<div class="vij ${v.dood ? 'dood' : ''} ${doelNodig && !v.dood ? 'doel' : ''}" data-doel="${i}">
      ${v.dood ? '<span class="plan">💀</span>' : `<span class="plan">${planTekst(p)}</span>`}
      <div class="e">${V.e}</div><div class="n">${V.naam}</div>
      <div class="balk"><i style="width:${100 * v.hp / v.max}%"></i></div><div class="hpt">${v.hp}/${v.max}</div><div class="st">${statusTekst(v)}</div></div>`; }).join('')}</div>
    <div class="ik"><div class="energie">${G.energie}</div><div style="flex:1"><b>🪖 Jij</b> · ❤️ ${S.hp}/${S.max}<div class="st">${statusTekst(G.ik) || '&nbsp;'}${G.krachten.length ? ' · 🦅 ' + G.krachten.map(k => LG.waarde(k).naam).join(', ') : ''}</div></div>
      <button class="btn" data-a="einde" style="min-height:46px">Einde beurt</button></div>
    <p class="uitleg" style="margin:0;text-align:center;min-height:21px">${c ? (doelNodig ? 'Tik op een vijand.' : 'Tik nog een keer op de kaart om hem te spelen.') : 'Tik op een kaart.'}</p>
    <div class="hand">${G.hand.map((k, h) => kaartHtml(k, `data-h="${h}" ${LG.kanSpelen(S, h) ? '' : 'disabled'}`, h === gekozen ? 'gekozen' : '')).join('')}</div>
    <div class="stapels"><span>🂠 trekstapel ${G.trek.length}</span><span>🗑️ aflegstapel ${G.af.length}</span>${G.weg.length ? `<span>✖ weg ${G.weg.length}</span>` : ''}</div>
  </div>`;
}
function vBeloning() {
  const B = S.beloning;
  return `<div class="wrap">
    <h2 style="font-size:28px;text-align:center">🏆 Overwinning!</h2>
    ${statBalk()}
    <div class="blok" style="text-align:center"><b>🪙 +${B.goud} goud</b>${B.ere ? `<br><b>${LG.ERE[B.ere].e} ${LG.ERE[B.ere].naam}</b><br><span class="uitleg">${LG.ERE[B.ere].uitleg}</span>` : ''}</div>
    ${B.kaarten.length ? `<h3>Kies een kaart voor je stapel</h3><div class="kaarten">${B.kaarten.map(id => kaartHtml({ id }, `data-neem="${id}"`)).join('')}</div>` : ''}
    <button class="btn quiet" data-neem="">${B.kaarten.length ? 'Geen kaart nemen' : 'Verder'}</button>
  </div>`;
}
function vForum() {
  const W = S.winkel;
  return `<div class="wrap">
    <div class="top"><h2>🏺 Het forum</h2></div>
    ${statBalk()}
    <div class="kaarten">${W.kaarten.map((c, i) => `<div>${kaartHtml({ id: c.id }, `data-koop="${i}" ${c.weg || S.goud < c.prijs ? 'disabled' : ''}`)}<span class="prijs">${c.weg ? 'verkocht' : '🪙 ' + c.prijs}</span></div>`).join('')}</div>
    ${W.ere ? `<button class="choice" data-koopere="1" ${W.ere.weg || S.goud < W.ere.prijs ? 'disabled' : ''}><b>${LG.ERE[W.ere.id].e} ${LG.ERE[W.ere.id].naam} · 🪙 ${W.ere.prijs}</b><span>${W.ere.weg ? 'Gekocht' : LG.ERE[W.ere.id].uitleg}</span></button>` : ''}
    <button class="choice" data-a="weg" ${W.weggedaan || S.goud < W.weg ? 'disabled' : ''}><b>✂️ Kaart uit je stapel halen · 🪙 ${W.weg}</b><span>${W.weggedaan ? 'Al gedaan' : 'Minder zwakke kaarten = vaker je goede kaarten'}</span></button>
    <button class="btn" data-a="verlaat">Verder trekken</button>
  </div>`;
}
function vRust() {
  return `<div class="wrap">
    <h2 style="font-size:28px">⛺ Legerkamp</h2>
    ${statBalk()}
    <button class="choice" data-a="slaap"><b>😴 Rusten</b><span>Herstel ${Math.round(S.max * 0.35)} leven</span></button>
    <button class="choice" data-a="oefen"><b>⚒️ Oefenen</b><span>Maak een kaart beter (+)</span></button>
  </div>`;
}
function vRaad() {
  const R = LG.RAADSELS[S.raad];
  return `<div class="wrap">
    <h2 style="font-size:28px">❓ Onderweg</h2>
    ${statBalk()}
    <div class="blok" style="background:var(--marmer);color:var(--inkt);font-size:17px">${R.t}</div>
    ${R.a.map((a, i) => `<button class="choice" data-raad="${i}" ${a.goud && S.goud + a.goud < 0 ? 'disabled' : ''}><b>${a.t}</b></button>`).join('')}
  </div>`;
}
function vEinde() {
  const w = S.fase === 'gewonnen';
  return `<div class="wrap" style="text-align:center">
    <h1 style="font-size:40px;margin-top:20px">${w ? '🦅 Triomf in Rome!' : '⚰️ Gesneuveld'}</h1>
    <p class="muted">${w ? 'Keizer Malus is verslagen. De senaat eert jou met een triomftocht.' : 'Je viel in ' + LG.ACTS[S.act].naam + ', verdieping ' + (S.v + 1) + '.'} Je versloeg ${S.verslagen} groepen vijanden${S.ere ? ' op de ere-tocht' : ''}.</p>
    <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="${S.ere ? 'ere' : 'nieuw'}">Nieuwe veldtocht</button></div>
  </div>`;
}
function bladStapel(doel) {
  const titel = doel === 'oefen' ? '⚒️ Welke kaart wordt beter?' : doel === 'weg' ? '✂️ Welke kaart haal je weg?' : '🃏 Je stapel';
  const lijst = S.deck.filter(c => doel !== 'oefen' || !c.plus);
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>${titel}</h2>
    <div class="kaarten">${lijst.map(c => kaartHtml(c, doel ? `data-kies="${c.u}"` : '')).join('')}</div>
    ${!doel ? `<p class="uitleg">${S.eretekens.map(e => `${LG.ERE[e].e} <b>${LG.ERE[e].naam}</b>: ${LG.ERE[e].uitleg}`).join('<br>')}</p>` : ''}
    <button class="btn quiet" data-a="dicht">${doel ? 'Toch niet' : 'Sluiten'}</button></div></div>`;
}
const FASE_SCHERM = new Map([['kaart', vKaart], ['gevecht', vGevecht], ['beloning', vBeloning], ['forum', vForum], ['rust', vRust], ['raad', vRaad]]);
function render() {
  klaarCheck();
  const html = view === 'menu' || !S ? vMenu() : (FASE_SCHERM.get(S.fase) || vEinde)();
  app.innerHTML = html + (blad ? blad() : '');
  if (view !== 'menu' && S && S.fase === 'kaart') requestAnimationFrame(tekenLijnen);
}

/** Per waarde van act: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { location.href = '../index.html#spellen'; return []; },
  nieuw() { nieuw(false); return []; },
  ere() { nieuw(true); return []; },
  verder() { view = 'tocht'; render(); return []; },
  menu() { view = 'menu'; blad = null; render(); return []; },
  einde() {
    gekozen = -1;
    LG.eindeBeurt(S);
    const G = S.gev;
    if (G && G.acties && G.acties.length) { const tot = G.acties.reduce((x, y) => x + y.d, 0); if (tot) toast('Je krijgt ' + tot + ' schade'); }
    slaOp();
    render();
    return [];
  },
  stapel() { kiesKaart = null; blad = () => bladStapel(); render(); return []; },
  dicht() { blad = null; kiesKaart = null; render(); return []; },
  slaap() { LG.rust(S, 'slaap'); slaOp(); render(); return []; },
  oefen() { kiesKaart = 'oefen'; blad = () => bladStapel('oefen'); render(); return []; },
  weg() { kiesKaart = 'weg'; blad = () => bladStapel('weg'); render(); return []; },
  verlaat() { S.fase = 'kaart'; S.winkel = null; slaOp(); render(); return []; }
};

/** Tik op een kaart in je hand: kiezen, of (tweede tik, of maar één vijand) meteen spelen. */
function klikHand(h) {
  const i = +h.dataset.h, c = S.gev.hand[i];
  if (!LG.kanSpelen(S, i)) { toast('Niet genoeg energie.'); return; }
  const levend = S.gev.vijanden.filter(v => !v.dood).length;
  // tweede tik op dezelfde kaart speelt hem; met maar één vijand gaat een aanval meteen
  if (gekozen === i || (LG.heeftDoel(c) && levend === 1)) {
    if (gekozen === i && LG.heeftDoel(c) && levend > 1) { gekozen = -1; render(); return; }
    LG.speel(S, i, S.gev.vijanden.findIndex(v => !v.dood)); gekozen = -1; slaOp(); render(); return;
  }
  gekozen = i; render();
}
/** Tikken op de kaart en in een gevecht. Geeft true als de tik afgehandeld is. */
function klikTocht(t) {
  const ga = t.closest('[data-ga]'); if (ga) { const [v, i] = ga.dataset.ga.split(',').map(Number); if (LG.ga(S, v, i)) { gekozen = -1; slaOp(); render(); window.scrollTo(0, 0); } return true; }
  const h = t.closest('[data-h]'); if (h) { klikHand(h); return true; }
  const d = t.closest('[data-doel]');
  if (d && gekozen >= 0 && S.gev) { if (S.gev.vijanden[+d.dataset.doel].dood) return true; LG.speel(S, gekozen, +d.dataset.doel); gekozen = -1; slaOp(); render(); return true; }
  return false;
}
/** Tikken op een beloning, in de winkel, bij de raad of in de stapel. Geeft true als de tik afgehandeld is. */
function klikWinkel(t) {
  const neem = t.closest('[data-neem]'); if (neem) { LG.neemBeloning(S, neem.dataset.neem || null); slaOp(); render(); window.scrollTo(0, 0); return true; }
  const koop = t.closest('[data-koop]'); if (koop) { if (LG.koop(S, 'kaart', +koop.dataset.koop)) toast('Gekocht!'); slaOp(); render(); return true; }
  if (t.closest('[data-koopere]')) { if (LG.koop(S, 'ere', 0)) toast('Gekocht!'); slaOp(); render(); return true; }
  return klikRaadKies(t);
}
/** Een raadslid kiezen, of een kaart om te oefenen of weg te doen. */
function klikRaadKies(t) {
  const raad = t.closest('[data-raad]'); if (raad) { LG.kiesRaad(S, +raad.dataset.raad); slaOp(); render(); return true; }
  const kies = t.closest('[data-kies]');
  if (kies && kiesKaart) { const u = +kies.dataset.kies; if (kiesKaart === 'oefen') LG.rust(S, 'oefen', u); else if (kiesKaart === 'weg') LG.koop(S, 'weg', u); kiesKaart = null; blad = null; slaOp(); render(); return true; }
  return false;
}
const knopVan = act => (typeof act === 'string' && Object.prototype.hasOwnProperty.call(KNOP, act) ? KNOP[act] : null);
app.addEventListener('click', e => {
  const t = e.target;
  if (klikTocht(t) || klikWinkel(t)) return;
  const a = t.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'dicht' && t.closest('[data-stop]') && !t.closest('button')) return;
  const act = a.dataset.a;
  const knop = knopVan(act);
  if (knop) {
    const r = knop({});
    if (r) return r[0];
  }
});
window.addEventListener('resize', () => { if (S && S.fase === 'kaart') tekenLijnen(); });
window.__w2back = function () { if (blad) { blad = null; kiesKaart = null; render(); return true; } if (view !== 'menu') { view = 'menu'; render(); return true; } return false; };
render();
