// kunstkamer: de schermen als HTML (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $layer, $view, esc, heeftSpeler, hsVandaag, IC, K, MODE, P, playHtml, rulesHtml, settingsRows,
   setupStage, sheet: writable, starsHtml, startLoop, stopLoop, TI, today, view -- namen uit de andere scripts van deze pagina */
/* exported closeSheet, render */
/* ================================================================ schermen */
function render() {
stopLoop();
if (view === 'home') $view.innerHTML = homeHtml();
else if (view === 'museum') $view.innerHTML = museumHtml();
else if (view === 'play') { $view.innerHTML = playHtml(); setupStage(); startLoop(); }
renderSheet();
}
function levelKlas(l, done, open) {
  return ['lv', done ? 'done' : '', !open ? 'locked' : '', open && !done ? 'next' : '', l.mode === 'kraak' ? 'final' : ''].join(' ');
}
/** Knop voor de dagelijkse kraak: nog op slot, al gelukt, of klaar om te spelen. */
function dagKraak(dn, dDone) {
  if (!dn) return `<button class="daily" disabled><span class="ic">${IC.calendar}</span><span><b>Dagelijkse kraak</b><span>Haal eerst ${K.DAILY_FROM} levels; dan staat hier elke dag een kraak klaar met een zeldzaam werk.</span></span></button>`;
  if (dDone) return `<button class="daily done" data-a="daily"><span class="ic">${IC.calendar}</span><span><b>Kraak van vandaag gelukt ✓</b><span>${hsVandaag() ? 'Dagscore ' + hsVandaag().s + ' · ' : ''}${P.daily.streak > 1 ? P.daily.streak + ' dagen op rij · ' : ''}morgen weer een nieuwe. Tik om nog eens te spelen.</span></span></button>`;
  return `<button class="daily" data-a="daily"><span class="ic">${IC.calendar}</span><span><b>Dagelijkse kraak</b><span>${hsVandaag() ? 'Dagscore ' + hsVandaag().s + ' · ' : ''}Vandaag: level ${dn} · ${esc(K.levelDef(dn).titel)}. Beloning: 2 gereedschap${P.rare.length < K.RARE.length ? ' + een zeldzaam werk' : ''}.</span></span></button>`;
}
/** Eén wereld op de kaart: kop, voortgang en de knoppen van de levels. */
function wereldHtml(w, knoppen) {
const klaar = w.levels.filter(n => K.isDone(P, n)).length, open = K.unlocked(P, w.levels[0]);
return `<section class="world ${w.id}">
      <div class="world-h"><div><h2>${esc(w.name)}</h2><p>${esc(w.sub)}</p></div><span class="chip">${klaar}/${w.levels.length}</span></div>
      <div class="bar"><i style="width:${Math.round(klaar / w.levels.length * 100)}%"></i></div>
      ${open ? '' : `<p class="note">Gaat open als je level ${w.levels[0] - 1} hebt gehaald.</p>`}
      <div class="grid">${knoppen}</div>
    </section>`;
}
function homeHtml() {
const tot = K.totalStars(P), works = P.works.length, rare = P.rare.length;
const top = K.topLevel(P), unl = K.toolsUnlocked(P);
const day = today(), dn = K.dailyLevel(P, day), dDone = P.daily.day === day && P.daily.done;
const lvls = w => w.levels.map(n => {
  const l = K.levelDef(n);
  const m = K.starMask(P, l.n), done = K.isDone(P, l.n), open = K.unlocked(P, l.n);
  const cls = levelKlas(l, done, open);
  const bg = done ? ` style="background-image:url(werken/${l.work}.jpg)"` : '';
  return `<button class="${cls}" data-a="level" data-n="${l.n}"${bg} ${open ? '' : 'disabled'} aria-label="Level ${l.n}${done ? ', ' + K.starCount(P, l.n) + ' sterren' : open ? '' : ', op slot'}">
      <span class="num">${open ? l.n : IC.lock}</span>${open ? `<span class="st">${starsHtml(m)}</span>` : ''}</button>`;
}).join('');
const toolHtml = K.TOOLS.map(t => {
  const ok = unl.includes(t.id);
  return `<button class="tool ${ok ? '' : 'locked'}" data-a="toolinfo" data-id="${t.id}">${TI[t.id]}<b>${ok ? (P.tools[t.id] | 0) : '–'}</b>${esc(t.name)}</button>`;
}).join('');
const daily = dagKraak(dn, dDone);
return `<div class="wrap">
    <div class="top"><button class="iconbtn" data-a="exit" aria-label="Terug">${IC.back}</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <section class="hero">
      <div class="kick">De Robin Hood van de kunst</div>
      <h1>Kunstkamer</h1>
      <p>Steel de mooiste werken terug van hebzuchtige verzamelaars en hang ze in jouw gratis museum.</p>
      <div class="chips"><span class="chip">★ ${tot}<small>/ ${K.LEVELS.length * 3}</small></span><span class="chip">🖼 ${works}<small>/ ${K.LEVELS.length}</small></span><span class="chip">💎 ${rare}<small>/ ${K.RARE.length}</small></span></div>
    </section>
    ${P.pending > 0 ? `<button class="pending" data-a="pickpending"><span style="font-size:26px">🎁</span><span><b>Kies je beloning (${P.pending})</b><span class="note">Je hebt nog gereedschap tegoed.</span></span></button>` : ''}
    <div class="sec-h"><h2>Gereedschap</h2><small>Verdien je met sterren · op = op</small></div>
    <div class="tools">${toolHtml}</div>
    ${daily}
    ${K.WORLDS.filter(w => !w.soon).map(w => wereldHtml(w, lvls(w))).join('')}
    ${top === 1 && !K.isDone(P, 1) ? '<p class="note">Tik op level 1 om te beginnen.</p>' : ''}
    <button class="btn wide" data-a="museum">Naar je museum</button>
    <div class="sec-h"><h2>Volgende werelden</h2><small>Binnenkort</small></div>
    <div class="soon">${K.WORLDS.filter(w => w.soon).map(w => `<div><b>${esc(w.name)}</b>komt eraan</div>`).join('')}</div>
  </div>`;
}
function museumHtml() {
const cell = (id, got, emptyIcon, emptyLabel) => {
  const w = K.WORKS[id];
  return got
    ? `<div class="cell"><button class="frame" data-a="work" data-id="${id}"><span class="in"><img src="werken/${id}.jpg" alt="${esc(w.t)}" loading="lazy"></span></button><div class="plate">${esc(w.t)}<small>${esc(w.a)}</small></div></div>`
    : `<div class="cell"><div class="frame empty"><span class="in">${emptyIcon}</span></div><div class="plate"><small>${esc(emptyLabel)}</small></div></div>`;
};
const zalen = K.WORLDS.filter(w => !w.soon).map((w, i) => `<div class="sec-h"><h2>Zaal ${i + 1} · ${esc(w.name)}</h2></div>
    ${w.noot ? `<p class="note">${esc(w.noot)}</p>` : ''}
    <div class="hall">${w.levels.map(n => K.levelDef(n)).map(l => cell(l.work, P.works.includes(l.work), '?', 'Level ' + l.n)).join('')}</div>`).join('');
const schat = K.RARE.map(id => cell(id, P.rare.includes(id), '💎', 'Dagelijkse kraak')).join('');
return `<div class="wrap">
    <div class="top"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><h2>Jouw museum</h2><span class="iconbtn" style="border:0;background:none"></span></div>
    <p class="note">Gratis toegang, voor iedereen. ${P.works.length} van ${K.LEVELS.length} werken hangen er al.</p>
    ${zalen}
    <div class="sec-h"><h2>Schatkamer</h2><small>${P.rare.length}/${K.RARE.length} · uit de dagelijkse kraak</small></div>
    <div class="hall rare">${schat}</div>
  </div>`;
}
/* ---------------- vellen */
function renderSheet() {
if (!sheet) { $layer.innerHTML = ''; return; }
let h = '';
if (sheet.type === 'intro') h = introHtml();
else if (sheet.type === 'result') h = resultHtml();
else if (sheet.type === 'menu') h = menuHtml();
else if (sheet.type === 'settings') h = settingsHtml();
else if (sheet.type === 'work') h = workHtml();
else if (sheet.type === 'toolinfo') h = toolInfoHtml();
else if (sheet.type === 'welcome') h = welcomeHtml();
else if (sheet.type === 'pick') h = pickHtml();
$layer.innerHTML = `<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`;
}
function closeSheet() { sheet = null; renderSheet(); }
function goalsHtml(l, mask, gotMask) {
const rows = [{ text: 'Werk gestolen' }].concat(l.stars.map(st => ({ text: K.starText(st) })));
return `<div class="goals">${rows.map((r, i) => {
    const on = mask >> i & 1, isNew = gotMask !== undefined && (gotMask >> i & 1) && !((sheet.before | 0) >> i & 1);
    return `<div class="goal"><span class="s ${on ? 'on' : ''}">★</span><span>${esc(r.text)}${isNew ? '<span class="new">NIEUW</span>' : ''}</span></div>`;
  }).join('')}</div>`;
}
function introHtml() {
const l = K.levelDef(sheet.n), w = K.WORKS[l.work], m = MODE[l.mode], daily = !!sheet.daily;
const usable = K.toolsFor(l).filter(id => K.toolsUnlocked(P).includes(id));
const sel = sheet.carry || [];
const tools = usable.length ? `<div class="sec-h"><h3>Gereedschap mee</h3><small>max. ${K.MAX_CARRY} · alleen wat je gebruikt raakt op</small></div>
    <div class="tools">${usable.map(id => { const t = K.TOOL[id], n = P.tools[id] | 0; return `<button class="tool" data-a="carry" data-id="${id}" aria-pressed="${sel.includes(id)}" ${n ? '' : 'disabled'}>${TI[id]}<b>${n}</b>${esc(t.name)}</button>`; }).join('')}</div>` : '';
return `<div class="sheet-head"><h2>${daily ? 'Dagelijkse kraak' : 'Level ' + l.n}</h2><button class="iconbtn" data-a="close" aria-label="Sluiten">${IC.close}</button></div>
    <div class="target"><div class="pic ${P.works.includes(l.work) ? 'got' : ''}"><div style="background-image:url(werken/${l.work}.jpg)"></div></div>
      <div><small>${esc(l.titel)}</small><b>${esc(w.t)}</b><small>${esc(w.a)}${w.j ? ' · ' + esc(w.j) : ''}</small></div></div>
    <p>${esc(l.intro)}</p>
    <div class="modeic">${m.ic}<span><b>${m.name}</b>${esc(m.how)}</span></div>
    ${daily ? `<p class="note">Sterren tellen hier niet; de beloning krijg je één keer per dag. ${hsVandaag() ? 'Je dagscore staat al: ' + hsVandaag().s + '. Nu speel je voor de lol.' : '<b>Alleen je eerste poging telt voor de highscorelijst</b>: punten voor halen, de sterdoelen, snelheid en zonder gereedschap. Stoppen of opnieuw beginnen telt als niet gehaald.'}</p>` : goalsHtml(l, K.starMask(P, l.n))}
    ${tools}
    <button class="btn" data-a="start">${daily ? 'Kraak beginnen' : 'Beginnen'}</button>`;
}
function resultHtml() {
const r = sheet, l = K.levelDef(r.n), w = K.WORKS[l.work];
if (!r.won) {
  return `<div class="result">
      <h2>Gepakt!</h2>
      ${hsHtml(r)}
      <p>${r.why ? esc(r.why) + ' ' : ''}De buit van deze poging ben je kwijt${r.used.length ? ', en het gereedschap dat je gebruikte (' + r.used.map(id => K.TOOL[id].name.toLowerCase()).join(', ') + ')' : ''}. Je collectie en je andere gereedschap blijven.</p>
      <div class="btns"><button class="btn" data-a="again">Opnieuw proberen</button><button class="btn quiet" data-a="tohome">Naar de kaart</button></div>
    </div>`;
}
const sc = (r.mask & 1) + (r.mask >> 1 & 1) + (r.mask >> 2 & 1);
let rew = '';
if (r.daily) {
  rew = r.dailyRes ? `<div class="reward"><b>Beloning van vandaag</b>${r.dailyRes.rare ? `<span>💎 Zeldzaam werk: <b style="display:inline">${esc(K.WORKS[r.dailyRes.rare].t)}</b> hangt nu in je schatkamer.</span>` : ''}<span>Gereedschap: ${r.dailyRes.tools.map(id => K.TOOL[id].name).join(' + ')}.</span>${r.dailyRes.streak > 1 ? `<span>🔥 ${r.dailyRes.streak} dagen op rij!</span>` : ''}</div>`
    : '<div class="reward"><span>Vandaag had je de beloning al. Morgen een nieuwe kraak!</span></div>';
} else {
  const parts = [];
  if (r.firstWork) parts.push(`<span>🖼 <b style="display:inline">${esc(w.t)}</b> hangt nu in je museum.</span>`);
  if (r.bonus) parts.push(`<span>🎁 Zonder gereedschap gehaald: <b style="display:inline">${esc(K.TOOL[r.bonus].name)}</b> erbij.</span>`);
  if (P.pending > 0) parts.push(`<b>Kies je beloning (${P.pending} over)</b><div class="picks">${pickButtons()}</div>`);
  else if (r.newStars) parts.push(`<span>${r.newStars === 1 ? 'Nieuwe ster' : r.newStars + ' nieuwe sterren'}: beloning gekozen ✓</span>`);
  else if (!r.firstWork) parts.push('<span class="note">Geen nieuwe sterren: speel nog eens voor een betere score.</span>');
  if (parts.length) rew = `<div class="reward">${parts.join('')}</div>`;
}
const next = !r.daily && K.levelDef(r.n + 1);
return `<div class="result">
    <h2>Gestolen!</h2>
    <div class="big-pic"><img src="werken/${l.work}.jpg" alt="${esc(w.t)}"></div>
    <div><b>${esc(w.t)}</b><br><small class="note">${esc(w.a)}${w.j ? ' · ' + esc(w.j) : ''}</small></div>
    ${r.daily ? '' : `<div class="stars3">${[0, 1, 2].map(i => `<span class="${r.gotMask >> i & 1 ? 'on' : ''}">★</span>`).join('')}</div>${goalsHtml(l, r.mask, r.gotMask)}`}
    ${r.daily ? hsHtml(r) : ''}
    ${rew}
    <div class="btns">
      ${next ? `<button class="btn" data-a="next" ${P.pending > 0 ? 'disabled' : ''}>Volgende level</button>` : ''}
      <div class="two"><button class="btn quiet" data-a="again" ${P.pending > 0 ? 'disabled' : ''}>Opnieuw</button><button class="btn quiet" data-a="tohome" ${P.pending > 0 ? 'disabled' : ''}>Kaart</button></div>
      ${!r.daily && sc < 3 ? '<p class="note">Opnieuw spelen kan voor de sterren die je nog mist.</p>' : ''}
    </div>
  </div>`;
}
function hsHtml(r) {
if (!r.daily || !r.hs) return '';
const lijst = '<a href="../index.html#spellen" style="color:inherit;font-weight:700">highscorelijst</a>';
const meer = heeftSpeler() ? 'Je staat in de ' + lijst + '.' : 'Maak <a href="../speler/index.html?terug=../kunstkamer/index.html" style="color:inherit;font-weight:700">je speler</a> (naam + avatar) om in de highscorelijst te komen.';
return `<div class="reward"><b>Dagscore: ${r.hs.s}</b><span>${r.hs.telt ? meer : 'Alleen je eerste poging van vandaag telt' + (r.hs.eerste != null ? '; die was ' + r.hs.eerste + '.' : '.')}</span></div>`;
}
function pickButtons() {
return K.toolsUnlocked(P).map(id => `<button class="tool" data-a="pick" data-id="${id}">${TI[id]}<b>${P.tools[id] | 0}</b>${esc(K.TOOL[id].name)}</button>`).join('');
}
function pickHtml() {
return `<div class="sheet-head"><h2>Kies je beloning</h2><button class="iconbtn" data-a="close" aria-label="Sluiten">${IC.close}</button></div>
    <p class="note">Nog ${P.pending} te kiezen. Elk nieuw sterretje is één gereedschap naar keuze.</p>
    <div class="picks">${pickButtons()}</div>`;
}
function menuHtml() {
return `<div class="sheet-head"><h2>Pauze</h2><button class="iconbtn" data-a="close" aria-label="Verder">${IC.close}</button></div>
    <div class="btns"><button class="btn" data-a="close">Verder spelen</button>
    <button class="btn quiet" data-a="restart">Opnieuw beginnen</button>
    <button class="btn quiet" data-a="quit">Stoppen (naar de kaart)</button></div>
    <p class="note">Opnieuw of stoppen telt als mislukt: de buit van deze poging en het gereedschap dat je al gebruikte ben je kwijt.</p>
    ${settingsRows()}`;
}
function settingsHtml() {
return `<div class="sheet-head"><h2>Instellingen</h2><button class="iconbtn" data-a="close" aria-label="Sluiten">${IC.close}</button></div>
    ${settingsRows()}
    <div class="rules">${rulesHtml()}</div>
    <button class="btn quiet" data-a="reset">${sheet.confirm ? 'Echt alles wissen? Tik nog eens' : 'Voortgang wissen'}</button>`;
}
function welcomeHtml() {
return `<div class="sheet-head"><h2>Welkom, meesterdief</h2></div>
    <p>De rijke Baron van Grachtenhuys heeft de mooiste Hollandse Meesters opgekocht en verstopt in zijn grachtenpand. Jij steelt ze terug en hangt ze in je eigen museum, gratis voor iedereen.</p>
    <div class="rules">${rulesHtml()}</div>
    <button class="btn" data-a="welcomed">Aan de slag</button>`;
}
function workHtml() {
const w = K.WORKS[sheet.id];
return `<div class="sheet-head"><h2>${esc(w.t)}</h2><button class="iconbtn" data-a="close" aria-label="Sluiten">${IC.close}</button></div>
    <div class="viewer"><div class="vf"><img src="werken/${sheet.id}.jpg" alt="${esc(w.t)}"></div></div>
    <p><b>${esc(w.a)}</b>${w.j ? ' · ' + esc(w.j) : ''}</p><p class="note">${esc(w.z)}</p>`;
}
function toolInfoHtml() {
const t = K.TOOL[sheet.id], ok = K.toolsUnlocked(P).includes(t.id);
return `<div class="sheet-head"><h2>${esc(t.name)}</h2><button class="iconbtn" data-a="close" aria-label="Sluiten">${IC.close}</button></div>
    <div class="modeic">${TI[t.id]}<span><b>${ok ? 'Je hebt er ' + (P.tools[t.id] | 0) : 'Komt vrij bij level ' + t.from}</b>${esc(t.desc)}</span></div>
    <p class="note">Werkt bij: ${t.modes.map(m => MODE[m].name.toLowerCase()).join(', ')}. Je krijgt gereedschap voor elke nieuwe ster en uit de dagelijkse kraak.</p>`;
}
