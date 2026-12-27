// tegelrummy: de schermen en bladen als HTML (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global app, CNAME, ensureW, esc, fmt, G, humansHere, IC, inProgress, isCpuNow, JOKER, L, LEVELS, loadGame,
   lockedSet, MAXP, multiOK, myName, nameField, nearby, net, NET, netBadge, onTableNow, ownNew, rackOrder,
   rackOwner, role, S, seg, SHAPE, sizeTiles, swapTargets, T, timeLeft, TIMES, TOK, touchTimer, turnKey, ui, view -- namen uit de andere scripts van deze pagina */
/* exported render */
function tileHTML(id, cls, extra) {
if (TR.isJ(id)) return `<span class="t jkr ${cls || ''}" data-t="${id}" ${extra || ''} aria-label="joker">${JOKER}</span>`;
const c = TR.col(id), n = TR.num(id);
return `<span class="t c${c} ${cls || ''}" data-t="${id}" ${extra || ''} aria-label="${CNAME[c]} ${n}">${n}<i>${SHAPE[c]}</i></span>`;
}
/** Waarom spelen op meer telefoons (niet) kan, onder de knoppen op het beginscherm. */
function waaromMulti() {
  if (!NET || !NET.available()) return 'Werkt alleen in de geïnstalleerde app';
  return multiOK() ? 'Ieder op een eigen telefoon, 2 tot 4 spelers' : 'Werk eerst de app bij (Instellingen › Updates)';
}
/** Het blokje 'Lopend spel' op het beginscherm (leeg als er geen spel loopt). */
function lopendBlok(loc) {
  if (!inProgress(loc)) return '';
  const ronde = loc.match.of > 1 ? `spel ${loc.match.game} van ${loc.match.of} · ` : '';
  return `<div class="resume"><div><b>Lopend spel</b><p class="note">${loc.players.map(p => esc(p.name)).join(', ')} · ${ronde}${loc.pool.length} in de pot</p></div>
        <div class="row2"><button class="btn" data-a="resume">Doorgaan</button><button class="btn quiet" data-a="abandon">Stoppen</button></div></div>`;
}
function vHome() {
const loc = loadGame('local');
const why = waaromMulti();
return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div class="art" aria-hidden="true">${[T(1, 7), T(2, 7), T(3, 7)].map(t => tileHTML(t)).join('')}<span style="width:10px"></span>${tileHTML(104)}${tileHTML(T(0, 11))}</div>
      <h1>Tegelrummy</h1><p>Leg reeksen en groepen, bouw de tafel om, en wees als eerste door je stenen heen.</p></div>
    <div class="choices">
      ${lopendBlok(loc)}
      ${window.W2Potje ? window.W2Potje.regel('tegelrummy') : ''}
      <button class="choice" data-a="setup" data-k="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>Makkelijk, normaal of sterk, met 1 tot 3 computers</span></span></button>
      <button class="choice" data-a="setup" data-k="local"><span class="ic">${IC.one}</span><span><b>Samen op één telefoon</b><span>2 tot 4 spelers, je stenen blijven geheim bij het doorgeven</span></span></button>
      <button class="choice" data-a="host" ${multiOK() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken voor meer telefoons</b><span>${multiOK() ? 'Anderen doen mee op hun eigen telefoon, aangevuld met computers' : why}</span></span></button>
      <button class="choice" data-a="join" ${multiOK() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>${multiOK() ? 'Bij iemand die een spel heeft gemaakt' : why}</span></span></button>
      <button class="choice" data-a="rules"><span class="ic">${IC.book}</span><span><b>Spelregels</b><span>Kort uitgelegd, met voorbeelden</span></span></button>
    </div>
  </div>`;
}
function cfgHTML(time, games, nPlayers, prefix) {
return `<div class="field"><div class="label">Tijd per beurt</div>${seg(prefix + 'time', time, TIMES)}
      <p class="note">${time ? 'Lukt het niet op tijd, dan gaat alles terug en pak je 3 strafstenen. Niks gedaan? Dan pak je er één.' : 'Iedereen neemt de tijd die nodig is. Officieel is het 1 minuut.'}</p></div>
    <div class="field"><div class="label">Aantal spellen</div>${seg(prefix + 'games', games, [['one', 'Eén spel'], ['round', `Een ronde (${Math.max(2, nPlayers)} spellen)`]])}
      <p class="note">${games === 'round' ? 'Wie de meeste spellen wint, wint de ronde. Gelijk? Dan telt de hoogste puntenstand.' : 'Na het spel zie je wie er wint en hoeveel punten iedereen kwijt is.'}</p></div>`;
}
function vSetup() {
const seats = S.seats, n = seats.length, humans = seats.filter(s => s.type === 'human').length;
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Tegelrummy</button></div>
    <h1 style="font-size:34px">${ui.setupKind === 'cpu' ? 'Tegen de computer' : 'Samen op één telefoon'}</h1>
    <div class="field"><div class="label">Spelers <small>${n} van ${MAXP}</small></div>
      <div class="seats">${seats.map((s, i) => `<div class="seat">
        <span class="badge">${s.type === 'cpu' ? IC.cpu : i + 1}</span>
        ${s.type === 'human' ? `<input class="input" data-in="seat" data-i="${i}" value="${esc(s.name || (i === 0 ? myName() : ''))}" maxlength="16" placeholder="Speler ${i + 1}" autocomplete="off">`
          : `<span class="nm">Computer<small>Denkt zelf na</small></span><button class="pill" data-a="level" data-i="${i}">${LEVELS[s.level || 'normal']}</button>`}
        ${n > 2 && !(s.type === 'human' && humans === 1) ? `<button class="xbtn" data-a="seatdel" data-i="${i}" aria-label="Weghalen">${IC.x}</button>` : '<span style="width:40px"></span>'}
      </div>`).join('')}</div>
      ${n < MAXP ? `<div class="addrow"><button class="btn quiet" data-a="seatadd" data-v="human">+ Speler</button><button class="btn quiet" data-a="seatadd" data-v="cpu">+ Computer</button></div>` : ''}
      ${humans > 1 ? '<p class="note">Na elke beurt verschijnt een scherm om de telefoon door te geven, zodat niemand andermans stenen ziet.</p>' : ''}
    </div>
    ${cfgHTML(S.time, S.games, n, 'l')}
    <div class="sticky"><button class="btn" data-a="startlocal">Start met ${n} spelers</button></div>
  </div>`;
}
function plRow(p, i, editable) {
const tag = p.tok === TOK ? 'Jij' : p.type === 'cpu' ? 'Computer' : i === 0 ? 'Maakt het spel' : 'Telefoon';
let acts = '';
if (editable && p.type === 'cpu') acts = `<button class="pill" data-a="botlevel" data-i="${i}">${LEVELS[p.level]}</button><button class="xbtn" data-a="botdel" data-i="${i}" aria-label="Computer weghalen">${IC.x}</button>`;
else if (p.type === 'cpu') acts = `<span class="note">${LEVELS[p.level]}</span>`;
return `<div class="seat"><span class="badge">${p.type === 'cpu' ? IC.cpu : IC.person}</span><span class="nm">${esc(p.name)}<small>${tag}</small></span>${acts}</div>`;
}
/** Waarom anderen de maker nu niet zien. */
function onzichtbaarTekst() {
  const viaInet = (NET.mode ? NET.mode() : NET.via()) === 'inet';
  if (!viaInet && nearby()) return 'Zet Bluetooth en wifi aan.';
  return (navigator.onLine === false ? 'Zonder internet kunnen anderen niet meedoen.' : 'Via internet lukt het nu niet.') + ' Tegen de computer kan gewoon.';
}
/** Spel maken: kan iemand meedoen, en zo niet, waarom niet. */
function hostStatus(phones) {
  if (!multiOK()) return `<div class="status"><span class="pulse off"></span><div><b>Alleen tegen de computer</b><span class="note">${NET && NET.available() ? 'Voor meer telefoons is een nieuwe versie van de app nodig. Zoek naar updates via Instellingen (tandwiel op het startscherm).' : 'Andere telefoons kunnen hier niet meedoen.'}</span></div></div>`;
  if (net.status === 'hosting') return `<div class="status"><span class="pulse"></span><div><b>Anderen kunnen nu meedoen</b><span class="note">Laat ze Tegelrummy openen en op Meedoen tikken.${phones ? ` ${phones} telefoon${phones > 1 ? 's' : ''} verbonden.` : ''}</span></div></div>`;
  return `<div class="status"><span class="pulse off"></span><div><b>Niet zichtbaar voor anderen</b><span class="note">${onzichtbaarTekst()}</span></div><button class="btn quiet small" data-a="readvertise">Opnieuw</button></div>`;
}
/** Spel maken: een bewaard spel via meer telefoons waar jij in zat. */
function hostLopend() {
  const saved = loadGame('net');
  if (!inProgress(saved) || !saved.players.some(p => p.tok === TOK)) return '';
  return `<div class="resume"><div><b>Lopend spel</b><p class="note">${saved.players.map(p => esc(p.name)).join(', ')}. Wie nog niet terug is, speelt als computer tot die weer meedoet.</p></div><div class="row2"><button class="btn" data-a="netresume">Verder spelen</button><button class="btn quiet" data-a="netabandon">Weggooien</button></div></div>`;
}
function vHost() {
const n = L.players.length, phones = L.players.filter(p => p.type === 'human' && p.tok !== TOK).length;
const status = hostStatus(phones);
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Tegelrummy</button></div>
    <h1 style="font-size:34px">Spel maken</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${status}
    ${netBadge()}
    ${hostLopend()}
    ${nameField()}
    <div class="field"><div class="label">Spelers <small>${n} van ${MAXP}</small></div>
      <div class="seats">${L.players.map((p, i) => plRow(p, i, true)).join('')}</div>
      ${n < MAXP ? `<button class="btn quiet" data-a="botadd">+ Computer</button>` : ''}
    </div>
    ${cfgHTML(L.time, L.games, n, 'n')}
    <div class="sticky"><button class="btn" data-a="startnet" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Voeg een computer toe of wacht op iemand' : `Start met ${n} spelers`}</button></div>
  </div>`;
}
/** Meedoen: wat je ziet per stand van de verbinding. */
function joinNiks(st) {
  return `${nameField()}
      ${st === 'lost' ? '<p class="err">De verbinding met de maker is weg.</p>' : ''}
      <button class="btn" data-a="search">Zoeken naar een spel</button>
      <p class="note">Iemand anders moet in Tegelrummy op Spel maken hebben getikt.</p>`;
}
function joinZoek() {
  const list = [...net.found.entries()], inet = NET.via() === 'inet';
  return `<div class="status"><span class="pulse"></span><div><b>${inet ? 'Verbinden via internet…' : 'Zoeken naar spellen in de buurt…'}</b><span class="note">${inet ? 'Vul de spelcode in van wie het spel maakte.' : 'Houd de telefoons bij elkaar.'}</span></div></div>
      <div class="list">${list.map(([id, nm]) => `<button class="btn" data-a="connect" data-id="${esc(id)}">Meedoen met ${esc(nm)}</button>`).join('')}</div>
      <button class="btn quiet" data-a="stopsearch">Stoppen</button>`;
}
function joinVerbind() {
  return `<div class="status"><span class="pulse"></span><b>Verbinden met ${esc(net.hostName || 'de maker')}…</b></div>`;
}
function joinLobby(lb) {
  if (!lb) return '';
  return `<div class="field"><div class="label">Spelers <small>${lb.players.length} van ${MAXP}</small></div><div class="seats">${lb.players.map((p, i) => plRow(p, i, false)).join('')}</div></div>
      <p class="note">Tijd per beurt: ${lb.time ? lb.time / 60 + ' min' : 'geen'} · ${lb.games === 'round' ? 'een ronde van ' + lb.players.length + ' spellen' : 'één spel'}</p>`;
}
function joinVerbonden() {
  const lb = net.lobby;
  return `<div class="status"><span class="pulse"></span><div><b>${lb ? `Wachten tot ${esc(lb.host)} start…` : 'Verbonden'}</b><span class="note">${net.busy ? 'Er loopt nog een spel zonder jou. Je doet mee vanaf het volgende.' : 'Het spel begint vanzelf op jouw telefoon.'}</span></div></div>
      ${nameField()}
      ${joinLobby(lb)}
      <button class="btn quiet" data-a="leave">Weggaan</button>`;
}
const JOIN_BODY = { idle: joinNiks, lost: joinNiks, searching: joinZoek, connecting: joinVerbind, connected: joinVerbonden };
function vJoin() {
const st = net.status;
const body = Object.prototype.hasOwnProperty.call(JOIN_BODY, st) ? JOIN_BODY[st](st) : '';
return `<div class="wrap">
    <div class="top"><button class="back" data-a="home">${IC.back} Tegelrummy</button></div>
    <h1 style="font-size:34px">Meedoen</h1>
    ${net.err ? `<p class="err">${esc(net.err)}</p>` : ''}
    ${st === 'idle' || st === 'lost' || st === 'searching' ? netBadge() : ''}
    ${body}
    <div class="tip">${NET && NET.tip ? NET.tip() : ''}</div>
  </div>`;
}
/* ---------------- spelscherm ---------------- */
/** De tafel zoals een ander die nu aan het ombouwen is (alleen als je zelf niet aan de beurt bent). */
function liveTafel(mine) {
  return !mine && ui.live && ui.live.k === turnKey() ? ui.live.table : null;
}
/** Bovenbalk van het spel: pot, welk spel, en de klok. */
function spelBalk() {
  const ms = timeLeft(), loopt = ms !== null && !isCpuNow(G.turn) && !G.over;
  return `<div class="bar"><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button>
      <div class="info"><b>${G.pool.length}</b> in de pot${G.match.of > 1 ? ` · spel <b>${G.match.game}</b> van ${G.match.of}` : ''}</div>
      <span class="clock ${ms !== null && ms < 10000 ? 'low' : ''}" id="clock">${loopt ? fmt(ms) : ''}</span></div>`;
}
function nieuweRijKnop(w, canPut) {
  if (!w) return '';
  return `<button class="newset ${canPut ? 'on' : ''}" data-a="newset" data-drop="new" ${canPut ? '' : 'disabled'}>+ Nieuwe rij</button>`;
}
function verbindingWeg() {
  return ui.lostHost ? `<div class="netlost"><span>Verbinding met ${esc(net.hostName || 'de maker')} kwijt.</span><button data-a="rejoin">Opnieuw zoeken</button></div>` : '';
}
function vGame() {
const w = ensureW(), mine = !!w, owner = rackOwner();
const live = liveTafel(mine);
const table = w ? w.table : live || G.table;
const baseIds = new Set(G.table.flat());
const sel = new Set(w ? w.sel : []), swaps = swapTargets();
const lastSet = new Set(G.last || []);
const cur = G.players[G.turn];
const canPut = Boolean(w) && w.sel.length > 0;
const { sets } = vRijen({ baseIds, canPut, lastSet, live, sel, swaps, table, w });
const newBtn = nieuweRijKnop(w, canPut);

// rek
const { rackHTML } = vRek({ cur, owner, sel, w });

// bericht en knoppen
const { acts, msg, msgCls } = vBericht({ cur, swaps, w });
const { main } = vHoofdknoppen({ w });

const { players } = vSpelers();

const lost = verbindingWeg();
return `<div class="game ${S.shapes ? 'shapes' : ''}" id="game">
    ${spelBalk()}
    ${lost}
    <div class="players">${players}</div>
    <div class="felt" id="felt"><div class="sets">${sets}${newBtn}</div>${legeTafel(table, w)}</div>
    <div class="msg ${msgCls}">${msg}</div>
    ${w ? `<div class="acts">${acts}</div>` : ''}
    ${rackHTML}
    ${main ? `<div class="main">${main}</div>` : ''}
  </div>`;
}
function legeTafel(table, w) {
  return !table.length && !w ? '<div class="empty">Nog niks op tafel. De eerste uitkomst is minstens 30 punten.</div>' : '';
}
/** Spel: de knoppen + (hierbij leggen) en joker omdraaien bij een rij. */
function rijKnoppen(s, i, lock, { canPut, sel, w }) {
  const allSel = s.length && s.every(t => sel.has(t));
  const plus = canPut && !lock && !allSel ? `<button class="plus" data-a="put" data-i="${i}" aria-label="Hierbij leggen">+</button>` : '';
  const flip = w && !lock && TR.flipJoker(s) ? `<button class="flip" data-a="flip" data-i="${i}" aria-label="Joker naar de andere kant">${IC.flip}</button>` : '';
  return { flip, plus };
}
/** Spel: de rijen op tafel. */
function vRijen({ baseIds, canPut, lastSet, live, sel, swaps, table, w }) {
  const klas = t => tegelKlas(t, { baseIds, lastSet, live, sel, swaps, w });
  const sets = table.map((s, i) => {
    const a = TR.analyze(s), lock = w && lockedSet(s);
    const { flip, plus } = rijKnoppen(s, i, lock, { canPut, sel, w });
    const tiles = s.map(t => tileHTML(t, klas(t))).join('');
    return `<div class="set ${a.ok ? '' : 'bad'} ${lock ? 'lock' : ''}" data-set="${i}">${flip}${tiles}${plus}</div>`;
  }).join('');
  return { sets };
}
/** Spel: hoe een steen op tafel oplicht (gekozen, joker te ruilen, net gelegd of de laatste zet). */
function tegelKlas(t, { baseIds, lastSet, live, sel, swaps, w }) {
  if (sel.has(t)) return 'sel';
  if (swaps.has(t)) return 'swap';
  const bezig = Boolean(w || live);
  if (bezig && !baseIds.has(t)) return 'new';
  if (!bezig && lastSet.has(t)) return 'last';
  return '';
}
/** Spel: het rek met je stenen (of een dicht rek als je niet aan de beurt bent). */
function vRek({ cur, owner, sel, w }) {
  let rackHTML;
  if (owner >= 0) {
    const key = G.gid + ':' + owner, order = rackOrder(owner);
    const inRack = w ? order.filter(t => !onTableNow(t)) : order.filter(t => G.players[owner].rack.includes(t));
    const fresh = new Set(ui.fresh[key] || []);
    rackHTML = `<div class="rackhead"><span class="who">${G.mode === 'local' && humansHere() > 1 ? 'Stenen van ' + esc(G.players[owner].name) : 'Jouw stenen'} · ${inRack.length}</span>
          <div class="seg"><button data-a="sort" data-v="num" aria-pressed="${S.sort === 'num'}" aria-label="Sorteer op cijfer">7 7 7</button><button data-a="sort" data-v="col" aria-pressed="${S.sort === 'col'}" aria-label="Sorteer op kleur">5 6 7</button></div></div>
        <div class="rack" id="rack" data-drop="rack">${inRack.map(t => tileHTML(t, (sel.has(t) ? 'sel ' : '') + (fresh.has(t) && !sel.has(t) ? 'fresh' : ''))).join('') || '<span class="hidden-rack" style="width:100%">Leeg!</span>'}</div>`;
  } else {
    rackHTML = `<div class="rack"><div class="hidden-rack" style="width:100%">${cur.type === 'cpu' ? `${esc(cur.name)} denkt na…` : 'Stenen blijven verborgen tot de telefoon is doorgegeven.'}</div></div>`;
  }
  return { rackHTML };
}
/** Spel: het bericht boven het rek en de knoppen voor de gekozen stenen. */
/** Bericht als jij aan de beurt bent. */
function eigenBericht(w) {
  if (ui.msg) return { msg: ui.msg, msgCls: w.bad ? 'bad' : '' };
  if (w.base.melded) return { msg: 'Jij bent aan de beurt', msgCls: '' };
  const ck = TR.checkTurn(w.base, { table: w.table });
  return { msg: ck.meld ? `Eerste uitkomst: ${ck.meld} van de 30 punten` : 'Eerste uitkomst: leg samen minstens 30 punten, alleen uit je eigen rek.', msgCls: ck.ok ? '' : 'wait' };
}
/** Bericht als een ander aan de beurt is. */
function wachtBericht(cur) {
  const weg = isCpuNow(G.turn) && G.players[G.turn].away ? ' (computer speelt even voor die)' : '';
  return { msg: `${esc(cur.name)} is aan de beurt${weg}`, msgCls: 'wait' };
}
function spelBericht(cur, w) {
  if (G.over) return { msg: 'Spel afgelopen', msgCls: '' };
  if (ui.waiting) return { msg: 'Zet versturen…', msgCls: 'wait' };
  return w ? eigenBericht(w) : wachtBericht(cur);
}
/** Mag je de rij voor deze ene gekozen steen doorknippen? */
function knipMag(one, w) {
  if (one === null || !onTableNow(one)) return false;
  const s = w.table.find(x => x.includes(one));
  return s.indexOf(one) > 0 && !lockedSet(s);
}
function keuzeKnoppen(w) {
  if (!w.sel.length) return '<span class="hint">Tik stenen aan, dan + bij een rij. Of sleep ze.</span>';
  const one = w.sel.length === 1 ? w.sel[0] : null;
  const canBack = w.sel.every(ownNew);
  const splitOk = knipMag(one, w);
  return `<button class="btn quiet" data-a="newset">Nieuwe rij</button>${canBack ? '<button class="btn quiet" data-a="toback">Terug in rek</button>' : ''}${splitOk ? '<button class="btn quiet" data-a="split">Knip hiervoor</button>' : ''}<button class="btn dim" data-a="desel">Niks</button>`;
}
function vBericht({ cur, swaps, w }) {
  let { msg, msgCls } = spelBericht(cur, w);
  if (!w) return { acts: '', msg, msgCls };
  if (swaps.size && !ui.msg) { msg = 'Tik de knipperende joker om hem te ruilen'; msgCls = ''; }
  return { acts: keuzeKnoppen(w), msg, msgCls };
}
/** Spel: de grote knoppen onderaan (herstel/klaar, sorteer/pak, menu/uitslag). */
function vHoofdknoppen({ w }) {
  let main = '';
  if (w) {
    const changed = w.table.flat().length !== w.base.table.flat().length || w.dirty;
    const placed = w.table.flat().length - w.base.table.flat().length;
    main = changed
      ? `<button class="btn quiet" data-a="reset">Herstel</button><button class="btn" data-a="done">Klaar${placed > 0 ? ` (${placed})` : ''}</button>`
      : `<button class="btn quiet" data-a="sortcycle">Sorteer</button><button class="btn" data-a="draw">${G.pool.length ? 'Pak een steen' : 'Passen'}</button>`;
  } else if (G.over) main = `<button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="showresult">Uitslag</button>`;
  return { main };
}
/** Spel: de spelers bovenaan met hun stenen en stand. */
function vSpelers() {
  const players = G.players.map((p, i) => {
    const total = G.match.of > 1 ? `<span title="Stand">${G.match.totals[i] > 0 ? '+' : ''}${G.match.totals[i]}</span>` : '';
    return `<div class="pl ${i === G.turn && !G.over ? 'turn' : ''}"><span class="nm">${esc(p.name)}${p.tok === TOK && G.mode === 'net' ? ' (jij)' : ''}</span>
        <span class="ct"><b>${p.rack.length}</b> stenen ${p.melded ? '<span class="ok" title="Al uitgekomen">✓</span>' : ''} ${p.away ? '<span class="away">weg</span>' : ''} ${total}</span></div>`;
  }).join('');
  return { players };
}
function vCover() {
const p = G.turn, name = esc(G.players[p].name);
const since = ui.lastSeen[p] === undefined ? 0 : ui.lastSeen[p];
const lines = G.log.filter(e => e.m >= since && e.p !== p).slice(-4).map(logLine);
return `<div class="cover"><p class="muted">Geef de telefoon aan</p><h2>${name}</h2>
    ${lines.length ? `<div class="lastmv">${lines.join('')}</div>` : ''}
    <button class="btn" data-a="uncover">Ik ben ${name}, laat zien</button>
    <button class="btn quiet" data-a="menu">Menu</button></div>`;
}
function logLine(e) {
const nm = esc(G.players[e.p].name);
if (e.kind === 'play') return `<span>${nm} legde ${e.n} steen${e.n === 1 ? '' : 'en'}${e.meld ? ` (uitgekomen met ${e.meld})` : ''}</span>`;
if (e.kind === 'penalty') return `<span>${nm} was te laat en pakte ${e.n} strafstenen</span>`;
if (e.kind === 'timeout') return `<span>${nm} was te laat en pakte een steen</span>`;
if (e.kind === 'pass') return `<span>${nm} paste</span>`;
return `<span>${nm} pakte een steen</span>`;
}
/* ---------------- vellen ---------------- */
function rulesHTML() {
return `<div class="rules">
    <p>Je speelt met 106 stenen: de cijfers 1 tot en met 13 in vier kleuren, elk twee keer, plus twee jokers. Iedereen begint met 14 stenen. Wie als eerste al zijn stenen kwijt is, wint.</p>
    <h3>Wat mag op tafel</h3>
    <ul><li><b>Groep:</b> 3 of 4 dezelfde cijfers, allemaal een andere kleur.</li>
      <li><b>Reeks:</b> minstens 3 opeenvolgende cijfers in dezelfde kleur. Na de 13 komt geen 1.</li></ul>
    <div class="ex">${[T(0, 9), T(1, 9), T(2, 9)].map(t => tileHTML(t)).join('')}<span class="gap"></span>${[T(3, 4), T(3, 5), 104, T(3, 7)].map(t => tileHTML(t)).join('')}</div>
    <h3>Je beurt</h3>
    <ul><li>Leg stenen uit je rek op tafel, of pak een steen uit de pot. Dan is de volgende.</li>
      <li>Een gepakte steen kun je pas de beurt erna gebruiken.</li>
      <li><b>Eerste uitkomst:</b> samen minstens 30 punten, alleen met eigen stenen in nieuwe rijen. Een joker telt voor het cijfer dat hij voorstelt.</li></ul>
    <h3>Na je eerste uitkomst</h3>
    <ul><li>Je mag de hele tafel ombouwen: aanleggen, rijen splitsen, stenen verschuiven, samenvoegen.</li>
      <li>Aan het eind van je beurt moet elke rij kloppen en heb je minstens één steen uit je rek gelegd.</li>
      <li>Stenen van tafel gaan nooit naar je rek.</li>
      <li><b>Joker ruilen:</b> vervang hem door de steen die hij voorstelt (in een groep van 3 mag elke ontbrekende kleur). De vrije joker leg je in dezelfde beurt weer in een rij.</li></ul>
    <h3>Tijd</h3>
    <ul><li>Met een klok: lukt het niet op tijd, dan gaat alles terug en pak je 3 strafstenen. Had je niks veranderd, dan pak je er één.</li></ul>
    <h3>Einde en punten</h3>
    <ul><li>Is iemand uit, dan verliest ieder ander de waarde van zijn rek; de winnaar krijgt dat bij elkaar. Een joker in je rek kost 30.</li>
      <li>Is de pot leeg en kan niemand meer, dan wint wie de laagste waarde overhoudt. De anderen verliezen het verschil, de winnaar krijgt het totaal.</li>
      <li>Een ronde is evenveel spellen als spelers. Wie de meeste spellen wint, wint; bij gelijkspel telt de hoogste stand.</li></ul>
    <h3>Zo bedien je het</h3>
    <ul><li>Tik stenen aan (uit je rek of van tafel) en tik op de <b>+</b> bij een rij, of op Nieuwe rij. Slepen kan ook.</li>
      <li>Knip een reeks door: tik één steen aan en kies Knip hiervoor.</li>
      <li>Herstel zet de tafel terug zoals hij was aan het begin van je beurt.</li></ul>
  </div>`;
}
function menuStopKnoppen() {
  if (role === 'host') return '<button class="btn quiet" data-a="tolobby">Stoppen, terug naar de lobby</button>';
  if (role === 'join') return '<button class="btn quiet" data-a="leavegame">Weggaan uit dit spel</button>';
  return '<button class="btn quiet" data-a="home">Pauze: naar het begin (spel blijft bewaard)</button><button class="btn quiet" data-a="abandon">Spel stoppen</button>';
}
function startBlad() {
  if (!G) return null;
  const st = G.start, meer = st.rounds.length > 1;
  return `<h2>Wie begint?</h2><p class="note">Iedereen trok een steen. Het hoogste cijfer begint${meer ? '; bij gelijkspel is opnieuw getrokken' : ''}.</p>
      <div class="draws">${st.rounds.map((r, ri) => r.map(x => `<div class="drow ${ri === st.rounds.length - 1 && x.p === st.first ? 'win' : ''}"><b>${esc(G.players[x.p].name)}${meer ? ` <span class="note">(${ri + 1}e keer)</span>` : ''}</b>${tileHTML(x.t)}</div>`).join('')).join('')}</div>
      <button class="btn" data-a="close">${esc(G.players[st.first].name)} begint</button>`;
}
/** De bladen: elk geeft de inhoud, of null als het blad nu niet kan. */
const BLADEN = {
  rules: () => `<div class="sheet-head"><h2>Spelregels</h2><button class="btn quiet small" data-a="close">Sluiten</button></div>${rulesHTML()}`,
  settings: () => `<div class="sheet-head"><h2>Instellingen</h2><button class="btn quiet small" data-a="close">Klaar</button></div>
    ${[['sound', 'Geluid', 'Tikjes bij leggen en pakken'], ['vibrate', 'Trillen', 'Als je aan de beurt bent en bij de uitslag'], ['shapes', 'Vormpjes bij de kleuren', 'Handig als kleuren lastig te onderscheiden zijn: ● ▲ ■ ◆']]
      .map(([k, t, d]) => `<div class="row"><div><b>${t}</b><div class="d">${d}</div></div><button class="toggle" data-a="tog" data-k="${k}" aria-pressed="${!!S[k]}" aria-label="${t}"></button></div>`).join('')}`,
  menu: () => `<div class="sheet-head"><h2>Menu</h2><button class="btn quiet small" data-a="close">Terug</button></div>
      <div class="list">
        <button class="btn quiet" data-a="rules">Spelregels</button>
        <button class="btn quiet" data-a="settings">Instellingen</button>
        ${menuStopKnoppen()}
      </div>`,
  start: startBlad,
  result: () => (G && G.over ? resultHTML() : null),
};
function sheetHTML() {
const s = ui.sheet;
const body = s && Object.prototype.hasOwnProperty.call(BLADEN, s) ? BLADEN[s]() : null;
if (body === null) return '';
return `<div class="scrim" data-a="scrim"><div class="sheet ${S.shapes ? 'shapes' : ''}" data-stop>${body}</div></div>`;
}
function resultHTML() {
const o = G.over, M = G.match, names = G.players.map(p => esc(p.name));
const wn = o.winners.map(i => names[i]).join(' en ');
const title = o.out >= 0 ? `${names[o.out]} is uit!` : `${wn} ${o.winners.length > 1 ? 'houden' : 'houdt'} het minst over`;
const order = G.players.map((_, i) => i).sort((a, b) => o.deltas[b] - o.deltas[a]);
const finalLine = rondeRegel(M, names);
const btns = uitslagKnoppen(M);
return `<div class="result"><h2>${title}</h2>${finalLine}</div>
    <div class="rank">${order.map(i => rangRij(i, o, M, names)).join('')}</div>
    <div class="list">${btns}</div>`;
}
/** Uitslag: wie de ronde won, of hoeveel spellen er al zijn gespeeld. */
function rondeRegel(M, names) {
  if (M.of <= 1) return '';
  if (!M.done) return `<p class="note">Spel ${M.game} van ${M.of} gespeeld.</p>`;
  const best = G.players.map((_, i) => i).sort((a, b) => (M.wins[b] - M.wins[a]) || (M.totals[b] - M.totals[a]))[0];
  return `<p><b>${names[best]}</b> wint de ronde met ${M.wins[best]} gewonnen spel${M.wins[best] === 1 ? '' : 'len'}.</p>`;
}
/** Uitslag: knoppen voor wie het spel leidt, of wachten op de maker. */
function uitslagKnoppen(M) {
  const ctrl = G.mode === 'local' || role === 'host', maker = esc(net.hostName || 'de maker');
  if (M.done) {
    return ctrl ? `<button class="btn" data-a="again">Nog een keer</button><button class="btn quiet" data-a="${role === 'host' ? 'tolobby' : 'home'}">${role === 'host' ? 'Terug naar de lobby' : 'Naar het begin'}</button>` : `<p class="note" style="text-align:center">Wachten op ${maker}…</p><button class="btn quiet" data-a="leavegame">Weggaan</button>`;
  }
  return ctrl ? `<button class="btn" data-a="nextgame">Volgend spel (${M.game + 1} van ${M.of})</button><button class="btn quiet" data-a="close">Tafel bekijken</button>` : `<p class="note" style="text-align:center">Wachten tot ${maker} het volgende spel start…</p><button class="btn quiet" data-a="close">Tafel bekijken</button>`;
}
function deltaKlas(d) {
  if (d > 0) return 'pos';
  return d < 0 ? 'neg' : '';
}
/** Uitslag: één speler met wat die overhield, de punten en de stand. */
function rangRij(i, o, M, names) {
  const over = o.racks[i].length;
  return `<div class="rk ${o.winners.includes(i) ? 'win' : ''}"><span class="n">${names[i]}<small>${over ? `${o.values[i]} punt${o.values[i] === 1 ? '' : 'en'} over` : 'Uit'}</small>
        ${over ? `<span class="leftover">${o.racks[i].slice().sort(TR.byColNum).map(t => tileHTML(t)).join('')}</span>` : ''}</span>
      <span class="d ${deltaKlas(o.deltas[i])}">${o.deltas[i] > 0 ? '+' : ''}${o.deltas[i]}</span>
      ${M.of > 1 ? `<span class="s" title="Stand">${M.totals[i]}<small class="note" style="display:block;font:500 11px var(--f-body)">${M.wins[i]} gew.</small></span>` : '<span></span>'}</div>`;
}
/* ---------------- render ---------------- */
function meldPotje() {
if (!window.W2Potje || !G || G.mode === 'net' || !G.over) return;
const mens = G.players.map((p, i) => (p.type === 'human' ? i : -1)).filter(i => i >= 0);
if (mens.length !== 1 || G.players.length < 2) return;   // alleen jij tegen de computer(s)
const ik = mens[0], win = G.over.winners.includes(ik);
window.W2Potje.klaar('tegelrummy', win ? (G.over.winners.length > 1 ? 'g' : 'w') : 'v', { moeilijk: G.players.every(p => p.type !== 'cpu' || p.level === 'strong'), id: G.gid + '-' + G.match.game });
}
const scrollVan = id => { const el = document.getElementById(id); return el ? el.scrollTop : 0; };
const scrollNaar = (id, y) => { const el = document.getElementById(id); if (el) el.scrollTop = y; };
/** Het spelscherm tekenen; tafel en rek houden hun scrollstand. */
function renderSpel() {
  const fy = scrollVan('felt'), ry = scrollVan('rack');
  if (!ui.cover) touchTimer();
  app.innerHTML = (ui.cover ? vCover() : vGame()) + sheetHTML();
  scrollNaar('felt', fy); scrollNaar('rack', ry);
  sizeTiles();
}
function lobbyScherm() {
  if (view === 'setup') return vSetup();
  if (view === 'host' && L) return vHost();
  return view === 'join' ? vJoin() : vHome();
}
/** Welk invoerveld had de focus (om die na het tekenen terug te zetten)? */
function invoerFocus() {
  const act = document.activeElement;
  return act && act.dataset && act.dataset.in ? { k: act.dataset.in, i: act.dataset.i, pos: act.selectionStart } : null;
}
function focusTerug(keep) {
  if (!keep) return;
  const el = app.querySelector(`[data-in="${keep.k}"]${keep.i !== undefined ? `[data-i="${keep.i}"]` : ''}`);
  if (!el) return;
  el.focus();
  try { el.setSelectionRange(keep.pos, keep.pos); } catch (e) { /* oude WebView: niet erg */ }
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !G || G.over || verbindingWeg()) return null;
  const p = G.turn, samen = G.mode !== 'net' && humansHere() > 1;
  return { p, ik: G.mode === 'net' ? me() : samen ? null : G.players.findIndex(q => q.type === 'human'), naam: G.players[p].name, cpu: isCpuNow(p),
    mensen: G.mode === 'net' || samen, stil: ui.cover, spel: G.gid };
}
function render() {
window.W2Spel.veilig(meldPotje, 'scores bijwerken');
if (view === 'game' && G) { renderSpel(); window.W2Beurt.toon(beurtNu()); return; }
const html = lobbyScherm() + sheetHTML();
const keep = invoerFocus();
const sc = document.scrollingElement, sy = sc ? sc.scrollTop : 0;
app.innerHTML = html;
if (sc) sc.scrollTop = sy;
focusTerug(keep);
window.W2Beurt.toon(null);
}
