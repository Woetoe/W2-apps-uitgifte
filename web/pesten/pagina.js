// Pesten: de tafel tekenen en bedienen. De regels staan in engine.js, alles eromheen (menu's, meer telefoons, computer) in w2tafel.js.
(function () {
'use strict';
const P = window.PESTEN;
const TEKEN = P.TEKEN.map(t => t + '\uFE0E');   // als letter, niet als plaatje
const WERKT = { 1: 'draai', 2: 'pak 2', 7: 'kleven', 8: 'wacht', 11: 'kies kleur' };
const RIJLANG = 9;   // zoveel kaarten op één rij in je hand

// ------------------------------------------------------------------ kaarten
function kaart(k, klas) {
  const w = P.waarde(k), j = P.joker(k), kl = P.rood(k) ? 'var(--rood)' : 'var(--zwart)', t = j ? '★' : TEKEN[P.kleur(k)], kop = j ? 'J' : P.KORT[w] || w;
  const hoek = `<text x="7" y="27" font-family="Figtree,system-ui" font-weight="800" font-size="${w === 10 ? 24 : 28}" ${w === 10 ? 'letter-spacing="-2"' : ''}>${kop}</text><text x="8" y="49" font-size="22">${t}</text>`;
  const werkt = j ? 'pak 5' : WERKT[w];
  const groot = w > 10 ? `<text x="54" y="82" text-anchor="middle" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="50">${kop}</text>` : `<text x="54" y="88" text-anchor="middle" font-size="${j ? 62 : 54}">${t}</text>`;
  return `<span class="kaart${klas || ''}"><svg viewBox="0 0 100 140" aria-hidden="true"><rect x="1" y="1" width="98" height="138" rx="10" fill="var(--card)" stroke="var(--card-line)" stroke-width="2"/><g fill="${kl}">${hoek}${groot}</g>${werkt
    ? `<rect x="6" y="108" width="88" height="25" rx="7" fill="${kl}"/><text x="50" y="126" text-anchor="middle" font-family="Figtree,system-ui" font-weight="800" font-size="16" fill="#fff">${werkt}</text>` : ''}</svg></span>`;
}

// ------------------------------------------------------------------ de tafel
/** Samen op één telefoon: moet de telefoon eerst nog doorgegeven worden? */
const doorgeven = T => T.samen() && !T.M.over && !T.isCpu(T.M.beurt) && T.ui.open !== T.M.beurt;
const kan = T => T.aanZet() && !doorgeven(T);
function stoelen(T) {
  const { M } = T, ik = T.samen() ? -1 : T.ik();
  return `<div class="stoelen">${M.spelers.map((s, p) => (p === ik ? '' : `<div class="stoel${p === M.beurt && !M.over ? ' aan' : ''}${M.hand[p].length === 1 ? ' een' : ''}"><b>${T.esc(s.name)}</b><span>${s.away ? 'weg · ' : ''}${M.hand[p].length === 1 ? 'laatste kaart!' : M.hand[p].length + ' kaarten'}</span></div>`)).join('')}</div>`;
}
function vraagt(M) {
  const v = P.vraag(M);
  if (v < 0) return '<div class="vraag"><i class="z">★</i>alles mag</div>';
  return `<div class="vraag"><i class="${v === 1 || v === 2 ? 'r' : 'z'}">${TEKEN[v]}</i>${M.kleur != null ? 'gekozen' : P.KLEUR[v]}</div>`;
}
function midden(T) {
  const { M } = T, mag = kan(T) && M.gepakt == null, l = M.laatste, nieuw = l && l.k === 'leg' && T.ui.val !== l.n;
  if (nieuw) T.ui.val = l.n;
  const op = M.stapel.slice(-3).map((k, i, a) => kaart(k, i === a.length - 1 && nieuw ? ' nieuw' : '')).join('');
  return `<div class="midden"><button class="stok${M.pak ? ' moet' : ''}" data-a="pak" ${mag ? '' : 'disabled'} aria-label="${M.pak ? `Pak ${M.pak} kaarten` : 'Pak een kaart'}"><span class="rug"></span><span class="rug"></span><em>${M.pak ? 'pak ' + M.pak : mag ? 'pak er 1' : M.stok.length}</em></button>
    <div class="op" role="img" aria-label="Op tafel: ${P.naam(P.top(M))}">${op}</div>${vraagt(M)}</div>`;
}
function zegt(T) {
  const { M } = T, naam = T.esc(M.spelers[M.beurt].name), l = M.laatste;
  const net = l ? T.esc(verslag(T, l)) : '';
  if (M.over) return T.esc(M.spelers[M.winnaar].name) + ' is uit!';
  if (!kan(T)) return `${T.isCpu(M.beurt) ? naam + ' denkt na…' : naam + ' is aan de beurt'}${net ? `<small>${net}</small>` : ''}`;
  if (M.gepakt != null) return `Je pakte ${P.naam(M.gepakt)}<small>Leg hem op, of houd hem</small>`;
  if (M.pak) return `Pak ${M.pak} kaarten${P.keuzes(M, M.beurt).length ? '<small>of leg er een 2 of joker op</small>' : ''}`;
  if (M.kleeft) return 'Kleven: leg nog een kaart<small>Kun je niet? Tik op de stok</small>';
  return `${P.keuzes(M, M.beurt).length ? 'Leg een kaart op' : 'Niets past: tik op de stok'}${net ? `<small>${net}</small>` : ''}`;
}
/** Je eigen kaarten, in één of meer rijen; wat mag, ligt iets hoger. */
function hand(T) {
  const { M } = T, p = T.ik(), beurt = kan(T);
  if (doorgeven(T)) return `<div class="dichtbij"><b>Geef de telefoon aan ${T.esc(M.spelers[M.beurt].name)}</b><button class="btn" data-a="open">Ik ben ${T.esc(M.spelers[M.beurt].name)}, laat mijn kaarten zien</button></div>`;
  if (p < 0) return '<div class="dichtbij">De kaarten blijven dicht tot de volgende speler aan de beurt is.</div>';
  const h = M.hand[p], rijen = Math.ceil(h.length / RIJLANG), per = Math.ceil(h.length / rijen);
  const een = k => { const mag = beurt && P.mag(M, p, k); return `<button data-a="kaart" data-k="${k}" class="${mag ? 'mag' : beurt ? 'nee' : ''}" aria-label="${P.naam(k)}${mag ? ', mag op' : ''}">${kaart(k)}</button>`; };
  return `<div class="hand">${Array.from({ length: rijen || 0 }, (_, r) => `<div class="rij">${h.slice(r * per, (r + 1) * per).map(een).join('')}</div>`).join('')}</div>`;
}
function knoppenrij(T) {
  const { M } = T;
  if (M.over) return '<button class="btn" data-a="showresult">Uitslag</button>';
  if (!kan(T)) return '';
  const roep = M.opt.roepen && M.hand[T.ik()].length === 2 ? `<button class="btn roep${M.roept ? ' ja' : ''}" data-a="roep" ${M.roept ? 'disabled' : ''}>${M.roept ? '✓ Laatste kaart!' : 'Laatste kaart!'}</button>` : '';
  const pas = M.gepakt != null ? '<button class="btn quiet" data-a="pas">Kaart houden</button>' : '';
  return roep || pas ? `<div class="btnrow">${roep}${pas}</div>` : '';
}
function scherm(T) {
  const { M } = T;
  if (T.ui.open != null && T.ui.open !== M.beurt) T.ui.open = null;   // beurt voorbij: kaarten weer dicht
  return `<div class="wrap"><div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${T.IC.back}</button><div class="info"><b>Pesten</b>${M.richting > 0 ? 'met de klok mee ↻' : 'tegen de klok in ↺'}</div><button class="iconbtn" data-a="menu" aria-label="Menu">${T.IC.menu}</button></div>
    ${M.mode === 'net' ? T.G.lostHTML() : ''}<div class="table">${stoelen(T)}${midden(T)}</div>
    <div class="zeg">${zegt(T)}</div>${knoppenrij(T)}${hand(T)}</div>`;
}

// ------------------------------------------------------------------ wat er gebeurde
const wie = (T, p) => T.M.spelers[p].name;
function werkte(T, l) {
  if (l.wat === 'pak') return `, de volgende pakt ${l.pak}`;
  if (l.wat === 'wacht') return `, ${wie(T, l.over)} slaat over`;
  if (l.wat === 'draai') return T.M.spelers.length > 2 ? ', we draaien om' : ' en mag nog eens';
  if (l.wat === 'kleef' || l.wat === 'nog') return ' en legt nog een kaart';
  return l.kleur != null ? ` en kiest ${P.KLEUR[l.kleur]}` : '';
}
/** Eén zin over de laatste zet. */
function verslag(T, l) {
  if (l.k === 'pak') return `${wie(T, l.p)} pakte ${l.aantal} ${l.aantal === 1 ? 'kaart' : 'kaarten'}`;
  if (l.k === 'pas') return `${wie(T, l.p)} hield de kaart`;
  return `${wie(T, l.p)} legde ${P.naam(l.kaart)}${werkte(T, l)}`;
}
const NA = {
  leg(T, l) {
    T.tone(700, 0.04, 'triangle', 0.08); T.buzz(8);
    if (l.wat === 'pak') { [300, 230].forEach((f, i) => T.tone(f, 0.16, 'sawtooth', 0.06, 0.05 + i * 0.12)); T.buzz([20, 40, 40]); }
    if (l.vergeten) { T.toast(`${wie(T, l.p)} vergat "Laatste kaart!" en pakt er ${l.vergeten}`, 2600); T.tone(160, 0.3, 'square', 0.06, 0.1); } else if (l.laatste) { T.toast(`${wie(T, l.p)}: laatste kaart!`); [660, 880].forEach((f, i) => T.tone(f, 0.14, 'triangle', 0.1, 0.06 + i * 0.12)); }
    if (T.M.over) [523, 659, 784, 1047].forEach((f, i) => T.tone(f, 0.22, 'triangle', 0.1, i * 0.1));
  },
  pak(T, l) { for (let i = 0; i < Math.min(6, l.aantal); i++) T.tone(420 - i * 25, 0.05, 'triangle', 0.07, i * 0.07); if (l.straf) T.toast(`${wie(T, l.p)} pakt er ${l.aantal}`); },
  pas() { /* staat in de regel onder de tafel */ }
};
function speel(T, k, kleur) {
  const p = T.ik(), nee = P.waarom(T.M, p, k);
  if (nee) { T.toast(nee); return; }
  if (P.waarde(k) === 11 && kleur == null) { T.ui.boer = k; T.render(); return; }
  T.ui.boer = null;
  T.act({ k: 'leg', kaart: k, kleur });
}
/** Boer gelegd: welke kleur wordt het? */
const kleurBlad = T => (T.ui.boer == null || !kan(T) ? '' : `<div class="scrim" data-a="boerweg"><div class="sheet" data-a="blijf"><h2>Welke kleur wordt het?</h2><div class="kleuren">${P.KLEUR.map((n, i) => `<button data-a="kleur" data-i="${i}" class="${i === 1 || i === 2 ? 'r' : ''}">${TEKEN[i]}<small>${n}</small></button>`).join('')}</div></div></div>`);

const T = window.W2Tafel({
  spel: 'pesten', naam: 'Pesten', pre: 'pest', max: P.MAX, cpus: [1, 2, 3, 4, 5],
  titel: 'Pesten', onder: 'Wees als eerste je kaarten kwijt, en gun de rest niets',
  plaatje: `<svg viewBox="0 0 104 104" aria-hidden="true"><rect width="104" height="104" rx="18" fill="var(--laken)" stroke="var(--rand)" stroke-width="4"/>${[[P.nr(0, 7), -16, 8, 26], [P.nr(1, 2), -2, 27, 19], [52, 14, 48, 18]].map(([k, r, x, y]) => `<g transform="translate(${x} ${y}) rotate(${r} 24 34)">${kaart(k).replace(/<\/?span[^>]*>/g, '').replace('<svg ', '<svg width="48" height="67" ')}</g>`).join('')}</svg>`,
  regels: `<p><b>Doel:</b> als eerste al je kaarten kwijt zijn. Iedereen begint met zeven.</p>
    <p><b>Je beurt:</b> leg een kaart van dezelfde kleur of met hetzelfde cijfer of plaatje. Kun of wil je niet, dan pak je er een. Past die, dan mag je hem meteen leggen.</p>
    <p><b>2</b> – de volgende pakt 2 kaarten.<br><b>Joker</b> – de volgende pakt er 5. Mag altijd, en daarna mag alles.<br><b>7</b> – kleven: leg nog een kaart.<br><b>8</b> – wacht: de volgende slaat over.<br><b>Aas</b> – we draaien om. Met z'n tweeën mag je nog eens.<br><b>Boer</b> – mag altijd, en jij kiest de kleur.</p>
    <p><b>Doorgeven:</b> moet je pakken en heb je zelf een 2 of een joker, dan leg je die erop. De volgende pakt dan alles bij elkaar.</p>
    <p><b>Laatste kaart:</b> heb je er nog twee, tik dan op <b>Laatste kaart!</b> voor je legt. Vergeet je het, dan pak je er 2.</p>
    <p><b>Uitkomen</b> mag niet met een pestkaart. Doorgeven, roepen, uitkomen en de heer pas je aan bij Instellingen.</p>
    <p class="muted">Vanaf vijf spelers spelen we met twee spellen kaarten.</p>`,
  standaard: { stapelen: true, roepen: true, uit: true, heer: false },
  opties: [['stapelen', '2 en joker doorgeven', 'Leg er een op en de volgende pakt alles'], ['roepen', '"Laatste kaart!" roepen', 'Vergeten kost 2 kaarten'], ['uit', 'Niet uitkomen met een pestkaart', 'Je laatste kaart moet een gewone zijn'], ['heer', 'Heer: nog een keer', 'Na een heer leg je nog een kaart']],
  maak: (spelers, S, oud) => P.nieuwSpel(spelers, { stapelen: S.stapelen, roepen: S.roepen, uit: S.uit, heer: S.heer }, oud ? { stand: oud.stand, begin: oud.winnaar + 1 } : {}),
  doe: (M, p, a) => P.doe(M, p, a), computer: P.computer, kijk: P.kijk,
  wacht: () => 1250,
  scherm: t => scherm(t) + kleurBlad(t), stand: M => M.spelers.length + ' spelers',
  naZet(t, l) { t.ui.boer = null; NA[l.k](t, l); },
  knoppen: t => ({
    open() { t.ui.open = t.M.beurt; },
    kaart({ el }) { if (!kan(t)) { if (!t.M.over) t.toast(wie(t, t.M.beurt) + ' is aan de beurt'); return []; } speel(t, +el.dataset.k); return []; },
    kleur({ el }) { if (t.ui.boer != null) speel(t, t.ui.boer, +el.dataset.i); return []; },
    blijf() { return []; },
    boerweg() { t.ui.boer = null; },
    pak() { t.act({ k: 'pak' }); return []; },
    pas() { t.act({ k: 'pas' }); return []; },
    roep() { t.tone(880, 0.12, 'triangle', 0.1); t.act({ k: 'roep' }); return []; }
  }),
  uitslag: ({ M }) => M.spelers.map((s, p) => ({ s, p, n: M.hand[p].length })).sort((a, b) => a.n - b.n)
    .map(x => [x.s.name, (x.n ? `nog ${x.n}` : 'uit') + ` · ${M.stand[x.p]}× gewonnen`, x.p === M.winnaar]),
  balk: t => ({ doe: t.M.pak ? `pak er ${t.M.pak}` : t.M.kleeft ? 'leg nog een kaart' : '', stil: doorgeven(t) }),
  beurt: o => window.W2Beurt.toon(o),
  meld: (M, level) => window.W2Spel.meldPotje('pesten', M, level, ik => (M.winnaar === ik ? 'w' : 'v'))
});
window.W2PestenTafel = T;   // voor de browsertest
})();
