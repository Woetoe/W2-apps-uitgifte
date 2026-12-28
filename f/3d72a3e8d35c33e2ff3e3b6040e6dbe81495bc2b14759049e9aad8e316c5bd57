// Barricade: het bord tekenen en bedienen. De regels staan in engine.js, alles eromheen (menu's, meer telefoons, computer) in w2tafel.js.
(function () {
'use strict';
const B = window.BARRICADE;
const KLEUR = [['#e5484d', '#8f1d22'], ['#3f8cff', '#174a99'], ['#3fbf6a', '#17693a'], ['#ffd23f', '#a87a00']];   // per huis: pion en rand
const HX = [1, 4, 8, 11], STAP = 130;   // midden van elk huis; tijd per stap van een pion
const PLEK = [[0, -0.62], [-0.72, -0.05], [0.72, -0.05], [-0.42, 0.72], [0.42, 0.72]];   // waar de pionnen in hun huis staan
const huisPlek = (h, i) => ({ x: HX[h] + PLEK[i][0], y: 13.75 + PLEK[i][1] });

// ------------------------------------------------------------------ tekenen
const stip = { 1: [[50, 50]], 2: [[29, 29], [71, 71]], 3: [[27, 27], [50, 50], [73, 73]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]] };
const steen = (n, rol) => `<svg class="steen${rol ? ' rol' : ''}" viewBox="0 0 100 100" role="img" aria-label="${n ? 'Gegooid: ' + n : 'Dobbelsteen'}"><rect x="4" y="4" width="92" height="92" rx="20" fill="#fbf6ea" stroke="#c9b98f" stroke-width="3"/>${(stip[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n === 1 || n === 6 ? '#c0392b' : '#241c14'}"/>`).join('')}</svg>`;
const hek = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-.36-.3L-.24-.42-.12-.3V.38H-.36zM-.12-.3L0-.42.12-.3V.38H-.12zM.12-.3L.24-.42.36-.3V.38H.12z" fill="var(--hout)" stroke="var(--ijzer)" stroke-width=".05"/><path d="M-.42-.12H.42M-.42.18H.42" stroke="var(--ijzer)" stroke-width=".1"/></g>`;
const kroon = (x, y) => `<g transform="translate(${x} ${y})"><circle r=".62" fill="#5b2a6e" stroke="var(--goud)" stroke-width=".1"/><path d="M-.36.24V-.2L-.17 0 0-.34.17 0 .36-.2V.24z" fill="var(--goud)"/></g>`;
const pionVorm = h => `<circle class="ring" r=".4" cy=".04" fill="${KLEUR[h][1]}" stroke="#0005" stroke-width=".05"/><circle r=".29" cy="-.05" fill="${KLEUR[h][0]}"/><circle r=".09" cx="-.09" cy="-.14" fill="#fff9"/>`;

/** De paden, vakjes en huizen: verandert nooit, dus één keer maken. */
const ACHTER = (() => {
  let pad = '';
  B.VAK.forEach((v, i) => B.BUREN[i].forEach(j => { if (j > i) pad += `M${v.x} ${v.y}L${B.VAK[j].x} ${B.VAK[j].y}`; }));
  B.START.forEach((s, h) => { pad += `M${B.VAK[s].x} 12L${HX[h]} 13`; });
  const huizen = HX.map((x, h) => `<g><path d="M${x - 1.32} 14.85V12.9h.44v.3h.44v-.3h.88v.3h.44v-.3h.44V14.85z" fill="${KLEUR[h][1]}" stroke="${KLEUR[h][0]}" stroke-width=".07"/>${PLEK.map((_, i) => { const p = huisPlek(h, i); return `<circle cx="${p.x}" cy="${p.y}" r=".3" fill="#0004"/>`; }).join('')}</g>`).join('');
  return `<path d="${pad}" stroke="var(--pad)" stroke-width=".34" stroke-linecap="round" fill="none"/>${huizen}
    ${B.VAK.map((v, i) => (i === B.KROON ? kroon(v.x, v.y) : `<g class="${B.ONDER[i] ? 'onder' : ''}"><circle class="vakje" cx="${v.x}" cy="${v.y}" r=".43"/></g>`)).join('')}`;
})();

/** De zetten die ik nu kan doen, per pion: { pion: { vakje: pad } }. */
function mijnZetten(T) {
  const uit = {};
  if (T.aanZet() && T.M.fase === 'zet') B.zetten(T.M, T.M.beurt, T.M.worp).forEach(z => { (uit[z.i] = uit[z.i] || {})[z.naar] = z.pad; });
  return uit;
}
/** Is er maar één pion die kan, dan is die al gekozen. */
function gekozen(T, z) {
  const k = Object.keys(z);
  return z[T.ui.pion] ? T.ui.pion : k.length === 1 ? +k[0] : null;
}
const tikvak = (x, y, a, label) => `<g role="button" tabindex="0" ${a} aria-label="${label}"><circle class="tik" cx="${x}" cy="${y}" r=".5"/></g>`;
function pionnen(T, z, kies) {
  const { M } = T;
  return M.pion.map((l, p) => l.map((v, i) => {
    const h = M.spelers[p].huis, plek = v === B.THUIS ? huisPlek(h, i) : B.VAK[v], kan = p === M.beurt && z[i];
    const klas = kan ? (i === kies ? 'mag gekozen' : 'mag') : '';
    return `<g class="${klas}" transform="translate(${plek.x} ${plek.y})"><g id="pion-${p}-${i}">${pionVorm(h)}</g></g>`;
  }).join('')).join('');
}
/** Wat je kunt aantikken: je pionnen, de vakjes waar je heen kunt, of de plekken voor de barricade. */
function tikken(T, z, kies) {
  const { M } = T;
  if (T.aanZet() && M.fase === 'leg') return B.legPlekken(M).map(v => { const { x, y } = B.VAK[v]; return `<circle class="leg" cx="${x}" cy="${y}" r=".2"/>` + tikvak(x, y, `data-a="hek" data-v="${v}"`, 'Barricade hier'); }).join('');
  let h = '';
  for (const i of Object.keys(z)) {
    const v = M.pion[M.beurt][i], pl = v === B.THUIS ? huisPlek(M.spelers[M.beurt].huis, +i) : B.VAK[v];
    h += tikvak(pl.x, pl.y, `data-a="pion" data-i="${i}"`, 'Pion ' + (+i + 1));
  }
  for (const v of Object.keys(kies == null ? {} : z[kies])) {
    const { x, y } = B.VAK[v], raak = M.pion.some(l => l.includes(+v)) || M.bar.includes(+v);
    h += `<circle class="doel${raak ? ' raak' : ''}" cx="${x}" cy="${y}" r=".5"/>` + tikvak(x, y, `data-a="naar" data-v="${v}"`, 'Hierheen');
  }
  return h;
}
function bord(T) {
  const { M } = T, z = mijnZetten(T), kies = gekozen(T, z);
  const namen = M.spelers.map(s => `<text class="huisnaam" x="${HX[s.huis]}" y="15.5">${T.esc(s.name.length > 10 ? s.name.slice(0, 9) + '…' : s.name)}</text>`).join('');
  return `<div class="bordvak"><svg viewBox="-.75 -.75 13.5 16.5" aria-label="Het bord">${ACHTER}${namen}${M.bar.map(v => hek(B.VAK[v].x, B.VAK[v].y)).join('')}${pionnen(T, z, kies)}${tikken(T, z, kies)}</svg></div>`;
}
/** Wat er onder het bord staat: de steen, wat er moet gebeuren, en de knop. */
function zegt(T) {
  const { M } = T, mijn = T.aanZet(), naam = T.esc(M.spelers[M.beurt].name);
  if (M.over) return ['Afgelopen', T.esc(M.spelers[M.winnaar].name) + ' heeft de kroon'];
  if (M.fase === 'pas') return ['Geen zet mogelijk', `${naam} gooide ${M.worp} en kan niets`];
  if (!mijn) return [M.fase === 'leg' ? naam + ' verplaatst een barricade' : naam + (M.fase === 'gooi' ? ' gaat gooien' : ' gooide ' + M.worp), ''];
  if (M.fase === 'leg') return ['Barricade te pakken!', 'Tik op een bruin stipje om hem neer te zetten'];
  if (M.fase === 'zet') return [`Loop ${M.worp} ${M.worp === 1 ? 'stap' : 'stappen'}`, gekozen(T, mijnZetten(T)) == null ? 'Tik op een pion met een witte rand' : 'Tik op een gele of rode ring'];
  return ['', ''];
}
function scherm(T) {
  const { M } = T, [a, b] = zegt(T), gooi = T.aanZet() && M.fase === 'gooi';
  const n = M.worp || M.vorig || 0;
  return `<div class="wrap"><div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${T.IC.back}</button><div class="info"><b>Barricade</b>Eerste pion op de kroon wint</div><button class="iconbtn" data-a="menu" aria-label="Menu">${T.IC.menu}</button></div>
    ${M.mode === 'net' ? T.G.lostHTML() : ''}${bord(T)}
    <div class="gooi">${steen(n, false)}${gooi ? '<button class="btn" data-a="gooi">Gooien</button>' : `<div class="zeg">${a}${b ? `<small>${b}</small>` : ''}</div>`}${M.over ? '<button class="btn quiet" data-a="showresult">Uitslag</button>' : ''}</div></div>`;
}

// ------------------------------------------------------------------ geluid en beweging
/** De pion laten lopen: hij staat al op zijn nieuwe plek en komt daar stap voor stap aan. */
function loop(T, l) {
  const el = document.getElementById(`pion-${l.p}-${l.i}`), eind = B.VAK[l.naar];
  const van = l.van === B.THUIS ? huisPlek(T.M.spelers[l.p].huis, l.i) : B.VAK[l.van];
  l.pad.forEach((_, i) => T.tone(420 + i * 45, 0.05, 'triangle', 0.07, i * STAP / 1000));
  if (!el || !el.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const punten = [van].concat(l.pad.map(v => B.VAK[v]));
  el.animate(punten.map(q => ({ transform: `translate(${q.x - eind.x}px,${q.y - eind.y}px)` })), { duration: STAP * l.pad.length, easing: 'linear' });
}
const NA = {
  gooi(T, l) {
    for (let i = 0; i < 6; i++) T.tone(200 + Math.random() * 240, 0.035, 'square', 0.04, i * 0.05);
    T.buzz(12);
    if (T.M.fase === 'pas') T.toast(`${T.M.spelers[l.p].name} gooide ${l.worp}: geen zet mogelijk`);
  },
  zet(T, l) {
    loop(T, l);
    const na = l.pad.length * STAP / 1000, naam = T.M.spelers[l.p].name;
    if (l.sla != null) { [330, 220, 150].forEach((f, i) => T.tone(f, 0.14, 'sawtooth', 0.06, na + i * 0.1)); T.buzz([30, 40, 60]); T.toast(`${naam} stuurt ${T.M.spelers[l.sla].name} naar huis!`); }
    if (l.pak) { T.tone(140, 0.2, 'square', 0.06, na); T.toast(`${naam} pakt een barricade`); }
    if (T.M.over) [523, 659, 784, 1047].forEach((f, i) => T.tone(f, 0.22, 'triangle', 0.1, na + i * 0.1));
  },
  leg(T) { T.tone(180, 0.09, 'square', 0.07); T.tone(130, 0.14, 'square', 0.07, 0.09); T.buzz(20); },
  pas() { /* de melding stond er al bij het gooien */ }
};

const T = window.W2Tafel({
  spel: 'barricade', naam: 'Barricade', pre: 'bar', max: 4, cpus: [1, 2, 3],
  titel: 'Barri&shy;cade', onder: 'Loop naar de kroon, en zet de rest de weg af',
  plaatje: `<svg viewBox="-1 -1 4 4" aria-hidden="true"><rect x="-1" y="-1" width="4" height="4" rx=".6" fill="var(--wal)"/><path d="M0 2.3H2M1 2.3V0" stroke="var(--pad)" stroke-width=".34"/>${kroon(1, -.15)}<circle class="vakje" cx="1" cy="1.1" r=".43"/>${hek(1, 1.1)}<circle class="vakje" cx="0" cy="2.3" r=".43"/><circle class="vakje" cx="2" cy="2.3" r=".43"/><circle class="vakje" cx="1" cy="2.3" r=".43"/><g transform="translate(0 2.3)">${pionVorm(0)}</g><g transform="translate(2 2.3)">${pionVorm(1)}</g></svg>`,
  regels: `<p><b>Doel:</b> breng als eerste één pion precies op de kroon.</p>
    <p><b>Je beurt:</b> gooi en loop met één pion precies zoveel stappen. Alle kanten op mag, maar niet heen en weer in dezelfde beurt. Uit je huis mag bij elke worp; het vakje boven je huis is de eerste stap.</p>
    <p><b>Naar huis:</b> over pionnen spring je heen. Kom je precies op die van een ander, dan gaat hij terug naar huis.</p>
    <p><b>Barricades:</b> daar mag je niet overheen. Kom je er precies op, dan pak je hem op en zet je hem ergens anders neer. Dat mag op elk leeg vakje, behalve op de onderste rij en op de kroon.</p>
    <p><b>Geen zet?</b> Dan gaat de beurt voorbij. Na een 6 mag je nog een keer gooien (uit te zetten bij Instellingen).</p>
    <p class="muted">Tegen de computer verdien je kasteelpunten.</p>`,
  standaard: { zes: true }, opties: [['zes', 'Na een 6 nog een keer', 'Wie 6 gooit, mag daarna nog eens']],
  maak: (spelers, S) => B.nieuwSpel(spelers, { zes: S.zes }),
  doe: (M, p, a) => B.doe(M, p, a), computer: B.computer,
  vanzelf: M => (M.fase === 'pas' ? { k: 'pas' } : null),
  wacht({ M }) {
    if (M.fase === 'pas') return 1700;
    const l = M.laatste;
    return M.fase === 'gooi' ? 650 + (l && l.k === 'zet' ? l.pad.length * STAP : 0) : M.fase === 'leg' ? 900 + (l.pad ? l.pad.length * STAP : 0) : 950;
  },
  scherm, stand: M => M.spelers.length + ' spelers',
  naZet(tafel, l) {
    if (l.k === 'gooi') { const s = document.querySelector('.steen'); if (s) s.classList.add('rol'); }
    NA[l.k](tafel, l);
  },
  knoppen: t => ({
    gooi() { t.ui.pion = null; t.act({ k: 'gooi' }); return []; },
    pion({ el }) { t.ui.pion = +el.dataset.i; t.tone(660, 0.05, 'triangle', 0.06); t.buzz(8); },
    naar({ el }) { const i = gekozen(t, mijnZetten(t)); t.ui.pion = null; if (i != null) t.act({ k: 'zet', i, naar: +el.dataset.v }); return []; },
    hek({ el }) { t.act({ k: 'leg', v: +el.dataset.v }); return []; }
  }),
  uitslag({ M }) {
    const d = B.afstanden([]);
    return M.spelers.map((s, p) => ({ s, p, n: Math.min(...M.pion[p].map(v => (v === B.THUIS ? 99 : d[v]))) })).sort((a, b) => a.n - b.n)
      .map(x => [x.s.name, x.p === M.winnaar ? '👑' : x.n > 90 ? 'alles thuis' : `nog ${x.n} ${x.n === 1 ? 'stap' : 'stappen'}`, x.p === M.winnaar]);
  },
  balk: ({ M }) => ({ doe: { gooi: 'gooi', zet: 'kies een pion', leg: 'zet hem neer' }[M.fase] }),
  beurt: o => window.W2Beurt.toon(o),
  meld: (M, level) => window.W2Spel.meldPotje('barricade', M, level, ik => (M.winnaar === ik ? 'w' : 'v'))
});
window.W2BarricadeTafel = T;   // voor de browsertest
})();
