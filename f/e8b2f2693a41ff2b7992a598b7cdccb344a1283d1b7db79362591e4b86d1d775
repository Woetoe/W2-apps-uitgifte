// woordbord: de schermen en bladen als HTML (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global AV, avatar, canAct, canArrange, clockLeft, ctx, DICT_LABEL, dictErr, dicts, esc, fmtClock, G, head, humansHere, IC,
   inProgress, isMine, loadGame, me, MOVE_TIMES, needDict, net, netProfile, prof, profiles, rackOwner, S, seatOf, store,
   syncRack, T, TOTAL_TIMES, touchTimer, ui, vals, view -- namen uit de andere scripts van deze pagina */
/* exported coverHTML, meldPotje, sheetAvatar, sheetBlank, sheetConfirm, sheetLog, sheetMenu, sheetResult,
   sheetSettings, sheetSwap, sheetThemes, sheetWho, themeForView, vGame, vHome, vNet, vSetup, vStats */
function swatchHTML(t) {
const c = [t.tw, t.cell, t.dl, t.cell, t.tw, t.cell, 'T:W', 'T:B', t.dw, t.cell, t.dl, t.cell, t.tl, t.cell, t.dl];
return `<span class="swatch" style="background:${t.board}">${c.map(x => x.startsWith('T:')
    ? `<i style="background:${t.tile};color:${t.tileInk};box-shadow:inset 0 -2px 0 ${t.tileEdge};font-family:${t.fontStack.replace(/"/g, "'")}">${x.slice(2)}</i>`
    : `<i style="background:${x}"></i>`).join('')}</span>`;
}
function vHome() {
const loc = loadGame('local'), ng = loadGame('net');
const th = T.byId[S.theme] || T.list[0];
const who = g => g.players.map(p => esc(p.name)).join(', ');
return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div class="art" aria-hidden="true">${['w', 'o', 'o', 'r', 'd'].map(c => `<span>${c.toUpperCase()}<i>${WB.SETS.nl.values[c.charCodeAt(0) - 97]}</i></span>`).join('')}</div>
      <div><h1>Woordbord</h1><p class="muted" style="margin-top:6px">Woorden leggen met 2 tot 4 spelers</p></div></div>
    <div class="choices">
      ${inProgress(loc) ? `<div class="choice" style="flex-direction:column;align-items:stretch;gap:10px"><span><b>Lopend spel</b><span>${who(loc)} · ${loc.log.length} beurten · ${loc.bag.length} in de zak</span></span>
        <div class="resume"><button class="btn" data-a="resume" data-m="local">Doorgaan</button><button class="btn quiet" data-a="abandon">Stoppen</button></div></div>` : ''}
      ${window.W2Potje ? window.W2Potje.regel('woordbord') : ''}
      <button class="choice" data-a="setup" data-k="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>Makkelijk, normaal of sterk, met 1 tot 3 computers</span></span></button>
      <button class="choice" data-a="setup" data-k="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>2 tot 4 spelers, letters blijven geheim bij het doorgeven</span></span></button>
      <button class="choice" data-a="netview" ${net.available() ? '' : 'disabled'}><span class="ic">${IC.phones}</span><span><b>Twee telefoons</b><span>${net.available() ? W2.net.how() : 'Werkt alleen in de geïnstalleerde app'}</span></span></button>
      ${inProgress(ng) && net.available() ? lopendNetHTML(ng) : ''}
      <button class="choice" data-a="stats"><span class="ic">${IC.chart}</span><span><b>Statistieken</b><span>Gewonnen, hoogste score, beste woord en onderlinge stand</span></span></button>
    </div>
    <p class="note" style="text-align:center">Thema op dit scherm: ${esc(th.name)} · woordenlijsten: OpenTaal (NL) en ENABLE (EN)</p>
  </div>`;
}
/** Lopend spel met twee telefoons: ook zonder verbinding te openen. */
function lopendNetHTML(ng) {
  const ik = seatOf(ng), beurt = ng.turn === ik ? 'Jij bent aan zet' : esc(ng.players[ng.turn].name) + ' is aan zet';
  return `<div class="choice" style="flex-direction:column;align-items:stretch;gap:10px"><span><b>Spel tegen ${esc(ng.players[1 - ik].name)}</b><span>${beurt} · ${ng.bag.length} in de zak</span></span>
        <div class="resume"><button class="btn" data-a="resume" data-m="net">Doorgaan</button><button class="btn quiet" data-a="netview">Verbinden</button></div></div>`;
}
function segBtns(act, key, cur, opts, extra) { return `<div class="seg ${extra || ''}">${opts.map(([v, l]) => `<button data-a="${act}" data-k="${key}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`; }
function cfgHTML(c) {
const th = T.byId[c.theme] || T.list[0];
const tm = c.time.mode;
return `<div class="group"><span class="t">Woordenboek</span>${segBtns('cfg', 'dict', c.dict, [['nl', 'Nederlands'], ['en', 'Engels'], ['mix', 'Allebei']])}
      <p class="note">${c.dict === 'en' ? 'Engelse letters en punten.' : c.dict === 'mix' ? 'Woorden uit beide lijsten zijn goed. Nederlandse letters en punten.' : 'Nederlandse letters en punten.'} Foute woorden worden meteen geweigerd.</p></div>
    <div class="group"><span class="t">Bord</span>${segBtns('cfg', 'board', c.board, [['classic', 'Klassiek'], ['random', 'Willekeurig']])}
      <p class="note">${c.board === 'random' ? 'Elk spel liggen de bonusvakken ergens anders.' : 'De bekende indeling van de bonusvakken.'}</p></div>
    <div class="group"><span class="t">Tijd</span>${segBtns('cfg', 'tmode', tm, [['none', 'Geen klok'], ['move', 'Per beurt'], ['total', 'Totaal']])}
      ${tm === 'move' ? segBtns('cfg', 'tmove', c.time.move, MOVE_TIMES, 'sm') + '<p class="note">Tijd op? Dan is je beurt voorbij.</p>' : ''}
      ${tm === 'total' ? segBtns('cfg', 'ttotal', c.time.total, TOTAL_TIMES, 'sm') + '<p class="note">Per speler voor het hele spel. Daarna mag je door, maar kost elke begonnen minuut 10 punten.</p>' : ''}</div>
    <div class="group"><span class="t">Thema</span>
      <button class="themepick" data-a="themes">${swatchHTML(th)}<span><b>${th.emo[0] || ''} ${esc(th.name)}</b><span class="d">Kies uit ${T.list.length} thema's</span></span></button></div>`;
}
function vSetup() {
const s = ui.setup;
const seats = s.seats.map((st, k) => {
  if (st.type === 'cpu') {
    return `<div class="seat"><span class="avbtn">${avatar(AV.robot(st.level), 52)}</span><div class="who">
        <div class="nm"><b>Computer</b>${segBtns('seattype', k, 'cpu', [['human', 'Mens'], ['cpu', 'Computer']], 'sm')}</div>
        ${segBtns('seatlevel', k, st.level, [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']], 'sm')}</div></div>`;
  }
  const p = prof(st.pid) || profiles[0];
  return `<div class="seat"><button class="avbtn" data-a="who" data-k="${k}" aria-label="Speler kiezen">${avatar(p.av, 52)}<span class="pen">✎</span></button><div class="who">
      <div class="nm"><b>${esc(p.name)}</b>${segBtns('seattype', k, 'human', [['human', 'Mens'], ['cpu', 'Computer']], 'sm')}</div>
      <span class="note">Tik op het gezicht om een andere speler te kiezen of je avatar te maken</span></div></div>`;
}).join('');
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Woordbord</button></div>
    <h1 style="font-size:36px">Nieuw spel</h1>
    <div class="group"><span class="t">Aantal spelers</span>${segBtns('seats', 'n', s.seats.length, [[2, '2'], [3, '3'], [4, '4']])}</div>
    <div class="group">${seats}</div>
    ${cfgHTML(s.cfg)}
    <button class="btn" data-a="start" style="margin-top:4px">Start</button>
  </div>`;
}
function vNet() {
const p = netProfile();
const c = S.netCfg;
const tm = c.time.mode === 'none' ? 'geen klok' : c.time.mode === 'move' ? `${c.time.move / 60} min per beurt` : `${c.time.total / 60} min per speler`;
const showCfg = net.status === 'idle' || net.status === 'lost';
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Woordbord</button></div>
    <h1 style="font-size:36px">Twee telefoons</h1>
    <div class="group"><span class="t">Jij speelt als</span>
      <button class="prow" data-a="who" data-k="net">${avatar(p.av, 40)}<b>${esc(p.name)}</b><span class="ed">Wisselen</span></button></div>
    ${net.lobbyHTML(`${{ nl: 'Nederlands', en: 'Engels', mix: 'Nederlands + Engels' }[c.dict]} woordenboek, ${c.board === 'random' ? 'willekeurige' : 'klassieke'} bonusvakken, ${tm}, thema ${(T.byId[c.theme] || T.list[0]).name.toLowerCase()}`)}
    ${showCfg ? `<h2 style="font-size:22px;margin-top:6px">Als jij het spel maakt</h2>${cfgHTML(c)}` : ''}
  </div>`;
}
function boardHTML() {
const th = T.byId[G.theme] || T.list[0];
const placed = new Map(ui.place.map(x => [x.i, x]));
const last = new Set(G.last || []);
const v = vals();
const bad = ui.preview && !ui.preview.ok;
let h = '';
for (let i = 0; i < WB.SIZE; i++) {
  const b = G.board[i], p = G.prem[i];
  const cls = PREMIE[p] || '';
  const tp = placed.get(i);
  const inner = b !== '.' || tp ? tegelHTML(i, b, tp, { bad, last, v }) : leegVak(i, p, cls, th);
  const cur = ui.cur && ui.cur.i === i && b === '.' && !tp;
  h += `<div class="cell ${cls}${cur ? ' cur' : ''}" data-i="${i}">${cur ? `<span class="pijl">${ui.cur.d === 1 ? '→' : '↓'}</span>` : inner}</div>`;
}
return h;
}
const PREMIE = { d: 'dl', t: 'tl', D: 'dw', T: 'tw', '*': 'st' };
/** Een tegel op het bord (tp = net door jou gelegd); hoofdletter = blanco tegel, zonder punten. */
function tegelHTML(i, b, tp, { bad, last, v }) {
  const ch = tp ? tp.ch : b, blank = ch >= 'A' && ch <= 'Z';
  return `<span class="tile${tp ? ' new' + (bad ? ' bad' : '') : ''}${!tp && last.has(i) ? ' last' : ''}${blank ? ' blank' : ''}" ${tp ? `data-pi="${i}"` : ''}>${ch.toUpperCase()}${blank ? '' : `<i>${v[ch.charCodeAt(0) - 97]}</i>`}</span>`;
}
/** Een leeg vakje: het middelste, een premievakje, of af en toe een versiering van het thema. */
function leegVak(i, p, cls, th) {
  if (p === '*') return th.emo[0] ? `<span class="em">${th.emo[0]}</span>` : '<span class="lb">★</span>';
  if (cls) return `<span class="lb">${{ dl: '2L', tl: '3L', dw: '2W', tw: '3W' }[cls]}</span>`;
  if (th.emo.length && (i * 37 + 11) % 23 === 0) return `<span class="deco">${th.emo[(i >> 2) % th.emo.length]}</span>`;
  return '';
}
function playersHTML() {
const n = G.players.length;
return `<div class="players">${G.players.map((p, q) => {
    const ck = clockLeft(q);
    return `<div class="pl ${!G.over && G.turn === q ? 'turn' : ''}">${avatar(p.av || AV.fix(null), n > 3 ? 26 : 30)}<div class="tx">
      <span class="nm">${esc(p.name)}${G.mode === 'net' && q === me() ? ' (jij)' : ''}</span><span class="sc">${p.score}</span>
      ${ck !== null ? `<span class="ck ${ck < 0 ? 'over' : ''}" data-clock="${q}">${fmtClock(ck)}</span>` : ''}</div></div>`;
  }).join('')}</div>`;
}
function rackHTML(p) {
if (p < 0) {
  const tp = G.players[G.turn];
  return `<div class="hidden-rack">${G.over ? 'Spel afgelopen' : `Letters van ${esc(tp.name)} zijn verborgen`}</div>`;
}
syncRack(p);
const used = new Set(ui.place.map(x => x.r)), v = vals();
let h = '';
for (let r = 0; r < WB.RACK; r++) {
  if (r >= ui.rv.length || used.has(r)) { h += '<span class="slot"></span>'; continue; }
  const ch = ui.rv[r];
  h += ch === '?' ? `<span class="rtile q${ui.sel === r ? ' sel' : ''}" data-r="${r}" aria-label="Blanco"></span>`
    : `<span class="rtile${ui.sel === r ? ' sel' : ''}" data-r="${r}">${ch.toUpperCase()}<i>${v[ch.charCodeAt(0) - 97]}</i></span>`;
}
return `<div class="rack">${h}</div>`;
}
function describe(L) {
if (L.type === 'play') return L.words.map(w => `<b>${esc(w[0].toUpperCase())}</b> ${w[1]}`).join(' · ') + (L.bingo ? '<span class="bingo">+50</span>' : '');
if (L.type === 'swap') return `ruilde ${L.n} letter${L.n === 1 ? '' : 's'}`;
if (L.type === 'timeout') return 'tijd voorbij, beurt overgeslagen';
return 'paste';
}
function statusHTML() {
if (!dicts[G.dict]) return dictErr ? `<div class="status err">${esc(dictErr)}</div>` : '<div class="status wait">Woordenboek laden…</div>';
if (G.over) return `<div class="status">Spel afgelopen · <button class="btn quiet" style="min-height:34px;padding:4px 12px" data-a="showresult">Uitslag</button></div>`;
const tp = G.turn, nm = esc(G.players[tp].name);
if (ui.place.length) return voorproef(ui.preview);
if (ui.cur && canArrange()) return `<div class="status">Tik nu je letters aan, ze komen ${ui.cur.d === 1 ? 'naar rechts' : 'naar beneden'}<div class="note" style="font-weight:500">Nog een tik op het vakje draait de richting</div></div>`;
if (ui.msg) return `<div class="status ${ui.msgBad ? 'err' : ''}">${ui.msg}</div>`;
if (ui.thinking || G.players[tp].type === 'cpu') return `<div class="status wait">${nm} denkt na…${laatsteZet()}</div>`;
if (isMine(tp)) return jijAanZet(nm);
return `<div class="status wait">${nm} is aan zet…${laatsteZet()}</div>`;
}
/** Wat je gelegde tegels opleveren, of waarom het niet mag. */
function voorproef(ev) {
  if (ev && ev.ok) return `<div class="status ok"><b>${ev.words.map(w => esc(w.w.toUpperCase())).join(' + ')}</b><span class="pts">+${ev.score}</span>${ev.bingo ? '<span class="bingo">alle 7!</span>' : ''}</div>`;
  return `<div class="status err">${esc(ev ? ev.err : '')}</div>`;
}
/** De laatste zet, ook je eigen met punten, blijft altijd zichtbaar onder wie er aan zet is. */
function laatsteZet() {
  const L = G.log[G.log.length - 1];
  if (!L) return '';
  const vanMij = G.mode === 'net' ? L.p === me() : G.players[L.p].type === 'human' && humansHere() === 1;
  const totaal = L.type === 'play' && (L.words.length > 1 || L.bingo) ? ` · samen <b>${L.score}</b>` : '';
  return `<div class="note" style="font-weight:500">${vanMij ? 'Jij' : esc(G.players[L.p].name)}: ${describe(L)}${totaal}</div>`;
}
function jijAanZet(nm) {
  const zet = laatsteZet() || '<div class="note" style="font-weight:500">Eerste woord over het middelste vakje.</div>';
  const tip = G.log.length < 4 ? '<div class="note" style="font-weight:500">Tip: tik op een vakje en dan je letters achter elkaar, of sleep ze.</div>' : '';
  return `<div class="status">${G.mode === 'local' && humansHere() > 1 ? nm + ' is aan zet' : 'Jij bent aan zet'}${zet}${tip}</div>`;
}
/** Een ander is aan zet: schuiven en uitproberen mag, leggen nog niet. */
function uitprobeerHTML() {
  if (!ui.place.length) return '<div class="ctrls two"><button class="btn quiet" data-a="shuffle">Schudden</button><button class="btn quiet" data-a="sort">A→Z</button></div>';
  const ok = ui.preview && ui.preview.ok;
  return `<div class="ctrls two"><button class="btn quiet" data-a="recall">Terug</button><button class="btn" disabled>Nog niet aan zet${ok ? ' · +' + ui.preview.score : ''}</button></div>`;
}
function ctrlsHTML() {
if (!canAct()) return canArrange() ? uitprobeerHTML() : '';
if (ui.place.length) {
  const ok = ui.preview && ui.preview.ok;
  return `<div class="ctrls two"><button class="btn quiet" data-a="recall">Terug</button><button class="btn" data-a="play" ${ok ? '' : 'disabled'}>Leggen${ok ? ' +' + ui.preview.score : ''}</button></div>`;
}
return `<div class="ctrls"><button class="btn quiet" data-a="shuffle">Schudden</button><button class="btn quiet" data-a="sort">A→Z</button>
    <button class="btn quiet" data-a="swap" ${G.bag.length >= WB.RACK ? '' : 'disabled'}>Ruilen</button><button class="btn quiet" data-a="pass">Passen</button></div>`;
}
function vGame() {
T.apply(G.theme);
needDict(G.dict);
touchTimer();
ui.preview = ui.place.length && dicts[G.dict] ? WB.evaluate(ctx(), G.board, ui.place.map(x => [x.i, x.ch])) : null;
const lost = G.mode === 'net' && net.status !== 'connected' && !G.over
  ? `<div class="netlost"><span><b>${esc(G.players[1 - me()].name)} is even weg.</b> Speel gerust door, je zet komt aan als jullie weer verbonden zijn.</span><button data-a="reconnect">Verbinden</button></div>` : '';
const ro = rackOwner();
return `<div class="wrap" style="gap:10px">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button>
      <span class="info"><b>${G.bag.length}</b> letters in de zak<br>${DICT_LABEL[G.dict]}</span>
      <button class="iconbtn" data-a="zoom" aria-pressed="${ui.zoom}" aria-label="Inzoomen">${IC.zoom}</button>
      <button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    ${lost}
    ${playersHTML()}
    <div class="boardbox${ui.zoom ? ' zoom' : ''}" id="boardbox"><div id="board">${boardHTML()}</div></div>
    ${statusHTML()}
    ${rackHTML(ro)}
    ${ctrlsHTML()}
  </div>`;
}
function vStats() {
const st = store.get('wb-stats', { players: {}, h2h: {}, done: [] });
const rows = Object.entries(st.players).sort((a, b) => b[1].games - a[1].games);
const nameOf = k => { const p = prof(k); return p ? p.name : st.players[k] ? st.players[k].name : k; };
const avOf = k => { const p = prof(k); return p ? p.av : st.players[k] ? st.players[k].av : null; };
const cards = rows.map(([k, r]) => `<div class="statcard">${avatar(avOf(k), 48)}<div><b>${esc(nameOf(k))}</b>
    <div class="stats"><div><span>${r.games}</span>gespeeld</div><div><span>${r.wins}</span>gewonnen${r.draws ? ` (+${r.draws} gelijk)` : ''}</div><div><span>${r.games ? Math.round(r.wins / r.games * 100) : 0}%</span>winst</div>
      <div><span>${r.games ? Math.round(r.total / r.games) : 0}</span>gem. score</div><div><span>${r.high}</span>hoogste score</div><div><span>${r.bingos}</span>keer alle 7</div>
      ${r.best ? `<div class="wide"><span><b>${esc(r.best.w.toUpperCase())}</b> · ${r.best.s} punten</span>beste beurt</div>` : ''}</div></div></div>`).join('');
const h2h = Object.entries(st.h2h).sort((a, b) => b[1].games - a[1].games).map(([key, h]) => {
  const [a, b] = key.split('|');
  return `<div class="h2h"><span class="side">${avatar(avOf(a), 26)}<span>${esc(nameOf(a))}</span></span><span class="vs">${h.w[a] || 0} – ${h.w[b] || 0}</span><span class="side" style="justify-content:flex-end"><span>${esc(nameOf(b))}</span>${avatar(avOf(b), 26)}</span></div>
      ${h.d ? `<p class="note" style="text-align:center;margin-top:-4px">${h.d}× gelijk</p>` : ''}`;
}).join('');
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Woordbord</button></div>
    <h1 style="font-size:36px">Statistieken</h1>
    ${rows.length ? cards : '<p class="muted">Nog geen gespeelde spellen. Na je eerste spel staat hier wie er wint, de hoogste scores en het beste woord.</p>'}
    ${h2h ? `<h2 style="font-size:22px;margin-top:6px">Onderling</h2>${h2h}` : ''}
    ${rows.length ? '<button class="btn quiet" data-a="askclear" style="margin-top:10px">Statistieken wissen</button>' : ''}
  </div>`;
}
function sheetSettings() {
const tog = (key, title, desc) => `<div class="row"><div><b>${title}</b>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`;
return `${head('Instellingen', 'Klaar')}<div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>
    <button class="btn quiet" data-a="themes" data-for="home">Thema van het startscherm</button>`;
}
function sheetMenu() {
const canNew = G.mode !== 'net' || net.status === 'connected';
return `${head('Menu')}<div class="list">
    <button class="btn quiet" data-a="log">Gelegde woorden</button>
    <button class="btn quiet" data-a="themes" data-for="game">Thema wijzigen</button>
    <button class="btn quiet" data-a="settings">Geluid en trillen</button>
    ${!G.over && G.mode === 'local' ? '<button class="btn quiet" data-a="askstop">Spel beëindigen</button>' : ''}
    ${!G.over && G.mode === 'net' && net.status === 'connected' ? '<button class="btn quiet" data-a="askresign">Opgeven</button>' : ''}
    ${G.over && canNew ? '<button class="btn quiet" data-a="again">Nieuw spel, zelfde spelers</button>' : ''}
    ${G.mode === 'net' ? '<button class="btn quiet" data-a="leave">Verbinding verbreken</button>' : ''}
  </div>`;
}
function sheetLog() {
const items = G.log.slice().reverse().map(L => `<div class="lg">${avatar(G.players[L.p].av, 28)}<div class="w"><span class="who">${esc(G.players[L.p].name)}</span>${describe(L)}</div><span class="p">${L.type === 'play' ? '+' + L.score : '–'}</span></div>`).join('');
return `${head('Gelegde woorden')}<div class="log">${items || '<p class="muted">Nog niets gelegd.</p>'}</div>`;
}
function sheetBlank() {
return `${head('Welke letter wordt de blanco?', 'Annuleren')}<div class="letters">${WB.A.split('').map(c => `<button data-a="blank" data-v="${c}">${c.toUpperCase()}</button>`).join('')}</div>
    <p class="note">De blanco telt 0 punten.</p>`;
}
function sheetSwap() {
return `${head('Letters ruilen', 'Annuleren')}<p class="note">Kies welke letters je terug in de zak doet. Je pakt er evenveel nieuwe voor terug en je beurt is voorbij.</p>
    <div class="letters">${ui.rv.map((c, r) => `<button data-a="swapsel" data-v="${r}" aria-pressed="${ui.swapSel.has(r)}">${c === '?' ? '?' : c.toUpperCase()}</button>`).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="swapall">Alles</button><button class="btn" data-a="doswap" ${ui.swapSel.size ? '' : 'disabled'}>Ruil ${ui.swapSel.size || ''} letter${ui.swapSel.size === 1 ? '' : 's'}</button></div>`;
}
function sheetConfirm() {
const c = ui.confirm;
return `<h2>${c.title}</h2>${c.text ? `<p class="muted">${c.text}</p>` : ''}<div class="btnrow"><button class="btn quiet" data-a="close">Nee</button><button class="btn" data-a="${c.yes}">${c.ok || 'Ja'}</button></div>`;
}
function sheetThemes() {
const cur = ui.themeFor === 'game' ? G.theme : ui.themeFor === 'net' ? S.netCfg.theme : ui.themeFor === 'home' ? S.theme : ui.setup.cfg.theme;
return `${head('Kies een thema', 'Klaar')}<div class="thgrid">${T.list.map(t => `<button class="thc" data-a="settheme" data-v="${t.id}" aria-pressed="${t.id === cur}" style="background:${t.room};color:${t.text}">
    ${swatchHTML(t)}<span class="nm">${t.emo[0] || '◻️'} ${esc(t.name)}</span></button>`).join('')}</div>`;
}
function sheetWho() {
const w = ui.who;
const used = w.k === 'net' ? [] : ui.setup.seats.filter((s, k) => s.type === 'human' && k !== w.k).map(s => s.pid);
const cur = w.k === 'net' ? S.netPid : ui.setup.seats[w.k].pid;
return `${head('Wie speelt er?')}<div class="list">
    ${profiles.map(p => `<div class="prow" style="padding:6px 8px"><button class="prow" style="border:0;padding:0;background:none" data-a="pickwho" data-v="${p.id}" ${used.includes(p.id) ? 'disabled' : ''}>${avatar(p.av, 40)}<b>${esc(p.name)}${p.id === cur ? ' ✓' : ''}</b></button>
      <button class="ed" data-a="editwho" data-v="${p.id}">Aanpassen</button></div>`).join('')}
    <button class="btn" data-a="newwho">+ Nieuwe speler</button></div>`;
}
function sheetAvatar() {
const e = ui.edit;
return `${head(e.id ? 'Speler aanpassen' : 'Nieuwe speler', 'Annuleren')}<div class="editor">
    <input class="inp" id="nm" data-in="name" value="${esc(e.name)}" maxlength="18" placeholder="Naam" autocomplete="off">
    <div id="avmaker"></div>
    <div class="btnrow">${e.id && profiles.length > 1 ? '<button class="btn quiet" data-a="delwho">Verwijderen</button>' : ''}<button class="btn" data-a="savewho">Opslaan</button></div></div>`;
}
function uitslagTitel(O) {
  const w = O.winners[0];
  if (O.winners.length > 1) return 'Gelijkspel!';
  if (G.mode === 'net' && w === me()) return 'Je wint!';
  if (G.mode === 'local' && humansHere() === 1 && G.players[w].type === 'human') return 'Je wint!';
  return `${esc(G.players[w].name)} wint!`;
}
function sheetResult() {
const O = G.over; if (!O) return '';
const wie = esc(G.players[O.by] ? G.players[O.by].name : '');
const why = { out: `${wie} heeft alle letters gelegd`, pass: 'Iedereen heeft twee keer achter elkaar gepast of geruild', stop: 'Spel beëindigd', resign: `${wie} heeft opgegeven` }[O.reason];
const title = uitslagTitel(O);
const order = G.players.map((p, q) => q).sort((a, b) => G.players[b].score - G.players[a].score);
const adjTxt = a => [a.rack > 0 ? `+${a.rack} letters van de rest` : a.rack < 0 ? `${a.rack} letters over` : '', a.time < 0 ? `${a.time} tijd` : ''].filter(Boolean).join(' · ');
const canNew = G.mode !== 'net' || net.status === 'connected';
return `<div class="result"><h2>${title}</h2><p class="muted">${why}</p></div>
    <div class="rank">${order.map((q, k) => `<div class="rk ${O.winners.includes(q) ? 'win' : ''}"><span class="n">${k + 1}</span>${avatar(G.players[q].av, 40)}
      <div><b>${esc(G.players[q].name)}</b><div class="a">${adjTxt(O.adj[q])}</div></div><span class="s">${G.players[q].score}</span></div>`).join('')}</div>
    <div class="list"><button class="btn" data-a="again" ${canNew ? '' : 'disabled'}>Nieuw spel, zelfde spelers</button>
      <button class="btn quiet" data-a="log">Gelegde woorden</button><button class="btn quiet" data-a="close">Bord bekijken</button></div>`;
}
function coverHTML() {
const p = G.players[G.turn];
const L = G.log[G.log.length - 1];
return `<div class="cover">${avatar(p.av, 110)}<h2>Beurt voor ${esc(p.name)}</h2>
    <p class="muted">Geef de telefoon aan ${esc(p.name)}. Pas als alleen jij kijkt, laat je je letters zien.</p>
    ${L ? `<div class="lastmv">${esc(G.players[L.p].name)}: ${describe(L)}</div>` : ''}
    <button class="btn" data-a="reveal">Ik ben ${esc(p.name)}, laat zien</button>
    <button class="btn quiet" data-a="home" style="min-width:0">Pauze, naar het menu</button></div>`;
}
function themeForView() {
if (view === 'game' && G) return G.theme;
if (view === 'setup' && ui.setup) return ui.setup.cfg.theme;
if (view === 'net') return S.netCfg.theme;
return S.theme;
}
/** o = opgegeven, g = gelijk, w = gewonnen, v = verloren. */
function uitslagLetter(O, ik) {
  if (O.reason === 'resign' && O.by === ik) return 'o';
  if (!O.winners.includes(ik)) return 'v';
  return O.winners.length > 1 ? 'g' : 'w';
}
function meldPotje() {
if (!window.W2Potje || !G || G.mode === 'net' || !G.over) return;
const mens = G.players.map((p, i) => (p.type === 'human' ? i : -1)).filter(i => i >= 0);
if (mens.length !== 1 || G.players.length < 2) return;   // alleen jij tegen de computer(s)
const ik = mens[0], O = G.over;
const u = uitslagLetter(O, ik);
window.W2Potje.klaar('woordbord', u, { moeilijk: G.players.every(p => p.type !== 'cpu' || p.level === 'strong'), id: G.gid });
}
