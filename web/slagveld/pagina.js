// slagveld: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.SLAG;
const app = document.getElementById('app');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const uid = window.W2Spel.uid;
const S = Object.assign({ level: 'normal', variant: 'klassiek', sound: true, vibrate: true }, store.get('sv-settings', {}));
const saveS = () => store.set('sv-settings', S);
const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
const GKEY = m => 'sv-game-' + m;
const OPS = store.get('sv-opstellingen', { klassiek: [], snel: [] });
const saveOps = () => store.set('sv-opstellingen', OPS);

let G = null, view = 'home';
const ui = { sheet: null, sel: null, setup: null, swap: null, fight: null, thinking: false, msg: '', naam: '' };

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, glij: (f, type) => (type === 'sawtooth' ? Math.max(40, f / 3) : 0) });
const sStap = () => tone(420, 0.06, 'triangle', 0.08);
const sClash = () => { tone(1400, 0.08, 'square', 0.06); tone(900, 0.12, 'square', 0.05, 0.05); };
const sBoom = () => { tone(140, 0.5, 'sawtooth', 0.18); tone(70, 0.6, 'triangle', 0.2, 0.03); };
const sWin = () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.13)); };
const buzz = window.W2Spel.tril(() => S.vibrate);

// ------------------------------------------------------------------ spel
function inProgress(g) { return g && g.gid && g.s && g.s.fase !== 'einde'; }
const net = window.W2NetGame('slagveld', {
  storageKey: GKEY('net'), inProgress,
  startHost(saved, peer, mine) {
    if (inProgress(saved) && saved.names[1] === peer) G = saved;
    else G = newMatch('net', [mine, peer]);
    G.seq++; view = 'game'; ui.setup = null; render();
    return G;
  },
  onState(st) {
    const prev = G && G.gid === st.gid ? G : null;
    const mijn = prev ? prev.op[me()] : null;
    G = st;
    if (mijn && !G.op[me()]) { G.op[me()] = mijn; maybeStart(); G.seq++; net.publish(G); }
    if (view === 'lobby' || view === 'home') view = 'game';
    if (prev && G.s.laatste && G.s.zetten > prev.s.zetten) toonZet(G.s.laatste);
    if (prev && prev.s.fase !== 'einde' && G.s.fase === 'einde') einde();
    render();
  },
  onChange() { render(); }
});
function newMatch(mode, names) {
  const g = { v: 1, gid: uid(), mode, names, score: [0, 0], seq: 0, variant: S.variant, level: S.level, op: [null, null], s: E.nieuw(S.variant), first: 0 };
  if (mode === 'cpu') g.op[1] = E.willekeurig(g.variant);
  return g;
}
const me = () => (G && G.mode === 'net' ? net.me() : 0);
const isCpu = p => G.mode === 'cpu' && p === 1;
function maybeStart() {
  if (G.s.fase === 'opstellen' && G.op[0] && G.op[1]) { E.start(G.s, G.op[0], G.op[1]); G.s.beurt = G.first; }
}
function commit() {
  G.seq++;
  if (G.mode === 'net') net.publish(G); else store.set(GKEY(G.mode), G);
  render(); schedule();
}
function toonZet(z) {
  if (z.gevecht) {
    ui.fight = { z, tot: Date.now() + 1600 };
    if (z.gevecht.d === 'B' && z.gevecht.uit === 'verdediger') { sBoom(); buzz([80, 40, 120]); } else { sClash(); buzz(30); }
    setTimeout(() => { if (ui.fight && Date.now() >= ui.fight.tot - 50) { ui.fight = null; render(); } }, 1650);
  } else sStap();
}
function einde() {
  const w = G.s.winnaar;
  ui.sheet = 'result'; ui.sel = null;
  if (w === me() || G.mode === 'local') setTimeout(sWin, 400); else setTimeout(sBoom, 300);
}
function zet(van, naar) {
  const p = G.s.beurt;
  const z = E.doe(G.s, p, van, naar);
  if (!z) return false;
  toonZet(z);
  if (G.s.fase === 'einde') { if (G.s.winnaar >= 0) G.score[G.s.winnaar]++; einde(); }
  commit();
  return true;
}
let cpuTimer = null;
function schedule() {
  if (!G || view !== 'game' || G.mode !== 'cpu' || G.s.fase !== 'spel' || !isCpu(G.s.beurt) || ui.thinking) return;
  ui.thinking = true;
  const gid = G.gid, n = G.s.zetten;
  clearTimeout(cpuTimer);
  cpuTimer = setTimeout(() => {
    ui.thinking = false;
    if (!G || G.gid !== gid || G.s.zetten !== n) return;
    const z = E.kiesZet(G.s, 1, G.level);
    if (z) zet(z.van, z.naar); else render();
  }, ui.fight ? 1500 : 700);
}

// ------------------------------------------------------------------ opstellen
function setupBegin() {
  const laatste = store.get('sv-laatste-' + G.variant, null);
  ui.setup = { gid: G.gid, op: laatste && E.geldigeOpstelling(G.variant, laatste) ? laatste.slice() : E.willekeurig(G.variant) };
  ui.swap = null;
}
function tapSetup(k) {
  const op = ui.setup.op;
  if (ui.swap == null) { ui.swap = k; buzz(8); }
  else if (ui.swap === k) ui.swap = null;
  else { [op[ui.swap], op[k]] = [op[k], op[ui.swap]]; ui.swap = null; sStap(); buzz(10); }
  render();
}
function klaar() {
  const op = ui.setup.op;
  if (!E.geldigeOpstelling(G.variant, op)) return;
  store.set('sv-laatste-' + G.variant, op);
  G.op[me()] = op.slice();
  ui.setup = null; ui.swap = null;
  maybeStart();
  commit();
}

// ------------------------------------------------------------------ tekenen
const N = () => E.VARIANTEN[G.variant].N;
function vanDisp(r, c) { const n = N(); return me() === 0 ? r * n + c : (n - 1 - r) * n + (n - 1 - c); }
function stukHTML(x, opts) {
  opts = opts || {};
  const cls = 'pc p' + x.o + (x.t ? '' : ' hidden') + (opts.sel ? ' sel' : '') + (x.t && x.gezien && x.o === me() ? ' shown' : '');
  if (!x.t) return `<div class="${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/></svg></div>`;
  const st = E.STUKKEN[x.t];
  const icon = x.t === 'B' ? '<svg viewBox="0 0 24 24"><circle cx="11" cy="14" r="7" fill="#1b1b1b"/><path d="M15 8l3-3" stroke="#1b1b1b" stroke-width="2.4"/><path d="M18 5l2-1M18 5l1 2" stroke="#ffd25e" stroke-width="1.6"/></svg>'
    : x.t === 'F' ? '<svg viewBox="0 0 24 24"><path d="M6 21V3" stroke="#fff7e6" stroke-width="2.2"/><path d="M7 4h11l-3 4 3 4H7z" fill="#ffd25e"/></svg>' : '';
  return `<div class="${cls}">${icon || `<b>${x.t === 'Y' ? 'S' : st.rang}</b>`}<small>${x.t === 'B' || x.t === 'F' ? '' : st.naam.slice(0, x.t === 'Y' ? 5 : 4)}</small>${icon ? `<small>${st.naam}</small>` : ''}</div>`;
}
function bordHTML(opts) {
  const n = N(), V = E.VARIANTEN[G.variant];
  const kijk = opts.kijk;
  let h = `<div class="board${G.variant === 'snel' ? ' snel' : ''}" style="grid-template-columns:repeat(${n},1fr)">`;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const b = vanDisp(r, c);
    let cls = 'sq', inner = '', attr = '';
    if (V.meren.includes(b)) cls += ' lake';
    if (opts.setup) {
      // eigen opstelling: onderste rijen
      const rij = n - 1 - r;
      if (rij < V.rijen) {
        const k = rij * n + c, t = ui.setup.op[k];
        if (t) inner = stukHTML({ o: me(), t }, { sel: ui.swap === k });
        attr = `data-op="${k}"`;
        if (ui.swap === k && !t) cls += ' last';
      } else if (!V.meren.includes(b)) cls += ' dim';
    } else {
      const x = kijk.bord[b];
      if (x) inner = stukHTML(x, { sel: ui.sel === b });
      if (opts.doelen && opts.doelen.has(b)) cls += ' tgt' + (x ? ' hit' : '');
      if (kijk.laatste && (kijk.laatste.van === b || kijk.laatste.naar === b)) cls += ' last';
      attr = `data-b="${b}"`;
    }
    h += `<button class="${cls}" ${attr}>${inner}</button>`;
  }
  return h + '</div>';
}
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5"/></svg>',
  phones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>'
};
function vHome() {
  const cpu = store.get(GKEY('cpu'), null), ng = store.get(GKEY('net'), null);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Slagveld</h1><p class="muted" style="margin-top:8px">Verover de vlag van de vijand. Jij ziet alleen je eigen leger.</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="16" fill="var(--grass)"/><rect x="38" y="38" width="24" height="24" fill="var(--lake)"/>
        <rect x="10" y="66" width="22" height="22" rx="4" fill="var(--red)"/><text x="21" y="83" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="15" fill="#fff7e6">10</text>
        <rect x="68" y="12" width="22" height="22" rx="4" fill="var(--blue)"/><path d="M79 16l6 3v5c0 3-3 5-6 7-3-2-6-4-6-7v-5z" fill="none" stroke="#fff" stroke-width="1.6"/>
        <path d="M74 66V86" stroke="#fff7e6" stroke-width="3"/><path d="M75 66h14l-4 5 4 5H75z" fill="var(--brass)"/></svg></div>
    <div class="choices">
      <button class="choice" data-a="${inProgress(cpu) ? 'resume' : 'new'}" data-m="cpu"><span class="ic">${IC.cpu}</span><span><b>Tegen de computer</b><span>${E.VARIANTEN[S.variant].naam} · ${LEVELS[S.level].toLowerCase()}</span></span></button>
      ${inProgress(cpu) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="cpu">Doorgaan</button><button class="btn quiet" data-a="new" data-m="cpu">Nieuw spel</button></div>` : ''}
      ${window.W2Potje ? window.W2Potje.regel('slagveld') : ''}
      <button class="choice" data-a="lobby" ${net.available() ? '' : 'disabled'}><span class="ic">${IC.phones}</span><span><b>Twee telefoons</b><span>${net.available() ? 'Ieder ziet alleen zijn eigen stukken' : 'Werkt alleen in de app of met internet'}</span></span></button>
      ${inProgress(ng) && net.available() ? `<p class="note">Er loopt nog een spel tegen ${esc(ng.names[net.me() ? 0 : 1])}. Verbind opnieuw om verder te spelen.</p>` : ''}
      <div class="group"><span class="t" style="font-weight:700">Soort spel</span>${segBtns('variant', [['klassiek', 'Klassiek · 40 stukken'], ['snel', 'Snel · 16 stukken']])}</div>
      <button class="btn quiet" data-a="rules">Spelregels</button>
    </div></div>`;
}
function vLobby() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Slagveld</button></div><h1 style="font-size:36px">Twee telefoons</h1>
    ${net.lobbyHTML(E.VARIANTEN[S.variant].naam.toLowerCase() + ' (' + E.legerLijst(S.variant).length + ' stukken)')}</div>`;
}
function bar(info) {
  const lost = G.mode === 'net' && net.status !== 'connected' ? `<div class="netlost"><span>Verbinding met ${esc(G.names[1 - me()])} is weg. De stand is bewaard.</span><button data-a="reconnect">Opnieuw verbinden</button></div>` : '';
  return `<div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><span class="info"><b>${info}</b>${E.VARIANTEN[G.variant].naam}${G.mode === 'cpu' ? ' · computer ' + LEVELS[G.level].toLowerCase() : ' · ' + G.score[0] + '–' + G.score[1]}</span><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>${lost}`;
}
function vSetup() {
  if (G.op[me()]) return `<div class="wrap">${bar('Opstellen')}<div class="pass"><h2>Je leger staat klaar</h2><p class="muted">Wachten tot ${esc(G.names[1 - me()])} ook klaar is…</p></div></div>`;
  if (!ui.setup || ui.setup.gid !== G.gid) setupBegin();
  const sel = ui.swap != null ? ui.setup.op[ui.swap] : null;
  const msg = ui.msg; ui.msg = '';
  return `<div class="wrap" style="gap:10px">${bar('Opstellen')}
    <p class="hint">${msg ? `<b style="color:var(--good)">${esc(msg)}</b>` : sel ? `<b>${E.STUKKEN[sel].naam}${E.STUKKEN[sel].rang ? ' (' + E.STUKKEN[sel].rang + ')' : ''}</b> gekozen: tik op een ander vak om te wisselen.` : ui.swap != null ? 'Leeg vak gekozen: tik op een stuk om het hierheen te zetten.' : 'Tik op twee vakken om ze te wisselen. Zet je vlag veilig, met bommen eromheen.'}</p>
    ${bordHTML({ setup: true })}
    <div class="btnrow"><button class="btn quiet" data-a="random">Husselen</button><button class="btn quiet" data-a="opstellingen">Bewaard (${OPS[G.variant].length})</button></div>
    <button class="btn" data-a="ready">Klaar, ten strijde!</button></div>`;
}
function lostRow(p) {
  const l = G.s.geslagen[p];
  if (!l.length) return '';
  const tel = {}; l.forEach(t => { tel[t] = (tel[t] || 0) + 1; });
  return `<div class="lost-row"><span>${p === me() ? 'Jij verloor:' : esc(G.names[p]) + ' verloor:'}</span>${E.VOLGORDE.filter(t => tel[t]).map(t => `${stukHTML({ o: p, t })}${tel[t] > 1 ? '×' + tel[t] : ''}`).join('')}</div>`;
}
/** Regel onder het bord, met 'wait' als je op de ander wacht. */
function slagStatus(s, mijn, mijnBeurt) {
  if (s.fase === 'einde') return [s.winnaar === -1 ? 'Niemand kan nog iets: gelijkspel' : s.winnaar === mijn ? 'Gewonnen!' : 'Verloren…', ''];
  if (mijnBeurt) return [ui.sel != null ? 'Tik waar het stuk heen moet' : 'Jouw beurt: kies een stuk', ''];
  return [isCpu(s.beurt) ? 'De computer denkt na…' : esc(G.names[s.beurt]) + ' is aan zet…', 'wait'];
}
function vPlay() {
  const s = G.s, mijn = me(), kijk = E.kijk(s, mijn);
  const mijnBeurt = s.fase === 'spel' && s.beurt === mijn;
  let doelen = null;
  if (ui.sel != null && mijnBeurt) doelen = new Set(E.zetten(s, mijn).filter(z => z.van === ui.sel).map(z => z.naar));
  const [status, cls] = slagStatus(s, mijn, mijnBeurt);
  return `<div class="wrap" style="gap:10px">${bar(s.fase === 'einde' ? 'Afgelopen' : 'Zet ' + (s.zetten + 1))}
    ${lostRow(1 - mijn)}
    ${bordHTML({ kijk, doelen })}
    <div class="status ${cls}">${status}</div>
    ${lostRow(mijn)}
    <button class="btn quiet sm" data-a="leger">Wat heeft ${G.mode === 'cpu' ? 'de computer' : esc(G.names[1 - mijn])} nog?</button>
  </div>`;
}
function gevechtTekst(g) {
  if (g.d === 'F') return 'Vlag veroverd!';
  if (g.uit === 'beide') return 'Allebei weg';
  if (g.uit === 'aanvaller') return g.d === 'B' ? 'Bom onschadelijk' : 'Aanvaller wint';
  return g.d === 'B' ? 'Boem!' : 'Verdediger wint';
}
function fightHTML() {
  if (!ui.fight) return '';
  const g = ui.fight.z.gevecht, p = ui.fight.z.p;
  const a = { o: p, t: g.a }, d = { o: 1 - p, t: g.d };
  const tekst = gevechtTekst(g);
  return `<div class="fight"><div class="${g.uit === 'verdediger' || g.uit === 'beide' ? 'lost' : ''}">${stukHTML(a)}</div><div class="vs">${E.STUKKEN[g.a].naam}<br>valt aan<br><b style="color:var(--text)">${tekst}</b></div><div class="${g.uit === 'aanvaller' || g.uit === 'beide' ? 'lost' : ''}">${stukHTML(d)}</div></div>`;
}
function vGame() { return G.s.fase === 'opstellen' ? vSetup() : vPlay(); }
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${S[key] === v}">${l}</button>`).join('')}</div>`; }
function tog(key, title) { return `<div class="row"><b>${title}</b><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group"><span class="t">Computer</span>${segBtns('level', [['easy', 'Makkelijk'], ['normal', 'Normaal'], ['strong', 'Sterk']])}</div>
    <div class="group"><span class="t">Soort spel</span>${segBtns('variant', [['klassiek', 'Klassiek'], ['snel', 'Snel']])}<p class="note">Klassiek: 10×10 met 40 stukken. Snel: 8×8 met 16 stukken, een potje van zo'n tien minuten. Geldt vanaf een nieuw spel.</p></div>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="settings">Instellingen</button>
    ${G.mode !== 'net' || net.me() === 0 ? '<button class="btn quiet" data-a="restart">Nieuw spel</button>' : ''}
    ${G.s.fase === 'spel' ? '<button class="btn quiet" data-a="opgeven">Opgeven</button>' : ''}
    ${G.mode === 'net' ? '<button class="btn quiet" data-a="leave">Verbinding verbreken</button>' : ''}</div>`;
}
function sheetOps() {
  const lijst = OPS[G.variant];
  return `<div class="sheet-head"><h2>Bewaarde opstellingen</h2>${close('Sluiten')}</div>
    <div class="list">${lijst.length ? lijst.map((o, i) => `<div class="saved"><span>${esc(o.naam)}<small>${E.VARIANTEN[G.variant].naam}</small></span><button class="btn sm" data-a="opzet" data-i="${i}">Gebruiken</button><button class="btn quiet sm" data-a="opweg" data-i="${i}" aria-label="Weggooien">✕</button></div>`).join('') : '<p class="note">Nog niets bewaard.</p>'}</div>
    <div class="group"><span class="t">Huidige opstelling bewaren</span><div style="display:flex;gap:8px"><input class="in" data-in="opnaam" maxlength="24" placeholder="Naam, bijv. Vlag links" value="${esc(ui.naam)}"><button class="btn sm" data-a="opbewaar" ${lijst.length >= 8 ? 'disabled' : ''}>Bewaren</button></div>
    ${lijst.length >= 8 ? '<p class="note">Je kunt er 8 bewaren; gooi er eerst een weg.</p>' : ''}</div>`;
}
function sheetLeger() {
  const o = 1 - me(), tel = E.over(G.s, o);
  return `<div class="sheet-head"><h2>Nog in het veld</h2>${close('Sluiten')}</div>
    <div class="army">${E.VOLGORDE.map(t => `<div class="${tel[t] ? '' : 'nul'}">${stukHTML({ o, t })}<span>${tel[t] || 0}× ${E.STUKKEN[t].naam}</span></div>`).join('')}</div>`;
}
function sheetRules() {
  return `<div class="sheet-head"><h2>Spelregels</h2>${close('Sluiten')}</div>
    <p>Je zet je leger geheim op je eigen rijen. Daarna doe je om de beurt één zet: één stuk één vak recht vooruit, achteruit of opzij. Niet schuin en niet door het water.</p>
    <p><b>Aanvallen:</b> zet je stuk op een stuk van de ander. Beide worden getoond; de hoogste rang wint, bij gelijke rang zijn ze allebei weg.</p>
    <p><b>Bijzondere stukken:</b> de <b>Verkenner (2)</b> loopt zo ver als hij wil in een rechte lijn en mag meteen aanvallen. De <b>Mineur (3)</b> ruimt bommen op. De <b>Spion</b> verslaat de Maarschalk, maar alleen als hij zelf aanvalt. <b>Bommen</b> en de <b>vlag</b> staan stil; een bom wint van iedereen behalve de mineur.</p>
    <p><b>Winnen:</b> verover de vlag, of zorg dat de ander niets meer kan bewegen. Een stuk mag niet meer dan drie keer achter elkaar tussen dezelfde twee vakken heen en weer.</p>
    <p class="note">Een geel stipje op je eigen stuk betekent: de ander kent dit stuk al.</p>`;
}
function sheetResult() {
  const s = G.s; if (s.fase !== 'einde') return '';
  const w = s.winnaar, mijn = me();
  const title = w === -1 ? 'Gelijkspel' : w === mijn ? 'Gewonnen!' : (G.mode === 'cpu' ? 'De computer wint' : esc(G.names[w]) + ' wint');
  const why = s.reden === 'vlag' ? 'De vlag is veroverd.' : s.reden === 'opgegeven' ? 'Opgegeven.' : s.reden === 'vast' ? 'De ander kon geen zet meer doen.' : 'Niemand kon nog iets.';
  return `<div class="result"><h2>${title}</h2><p class="muted">${why} ${s.zetten} zetten.</p><div class="scoreline">${esc(G.names[0])} ${G.score[0]} – ${G.score[1]} ${esc(G.names[1])}</div></div>
    <div class="list">${G.mode !== 'net' || net.me() === 0 ? '<button class="btn" data-a="restart">Nog een keer</button>' : '<p class="note" style="text-align:center">Wie het spel maakte, kan een nieuw spel beginnen.</p>'}<button class="btn quiet" data-a="close">Slagveld bekijken</button></div>`;
}
function meldPotje() {
  if (!window.W2Potje || !G || G.mode !== 'cpu' || G.s.fase !== 'einde') return;
  const w = G.s.winnaar;
  window.W2Potje.klaar('slagveld', w === -1 ? 'g' : w === 0 ? 'w' : G.s.reden === 'opgegeven' ? 'o' : 'v', { moeilijk: G.level === 'strong', id: G.gid + '-' + (G.score[0] + G.score[1]) + '-' + G.s.zetten });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !G || G.s.fase === 'einde' || (G.mode === 'net' && net.status !== 'connected')) return null;
  const neer = G.s.fase === 'opstellen', ik = me(), p = neer ? (G.op[ik] ? 1 - ik : ik) : G.s.beurt;
  return { p, ik, naam: G.names[p], cpu: isCpu(p), mensen: G.mode === 'net', stil: !!ui.fight, spel: G.gid + '-' + G.score.join('.') + (neer ? 'o' : ''),
    doe: neer ? 'zet je leger klaar' : '', wacht: neer ? 'zet het leger nog klaar' : '' };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  let html = view === 'lobby' ? vLobby() : view === 'game' && G ? vGame() : vHome();
  if (ui.sheet) {
    const inner = { settings: sheetSettings, menu: sheetMenu, opstellingen: sheetOps, leger: sheetLeger, rules: sheetRules, result: sheetResult }[ui.sheet];
    if (inner && (G || ['settings', 'rules'].includes(ui.sheet))) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>`;
  }
  if (view === 'game' && G) html += fightHTML();
  window.W2Spel.metFocus(app, html);
  window.W2Beurt.toon(beurtNu());
}
function startMode(mode) {
  const nm = localStorage.getItem('w2-name') || '';
  G = newMatch(mode, [nm || 'Jij', 'Computer']);
  view = 'game'; ui.sheet = null; ui.sel = null; ui.setup = null; ui.fight = null;
  commit();
}
function tapBoard(b) {
  const s = G.s, mijn = me();
  if (s.fase !== 'spel' || s.beurt !== mijn || isCpu(mijn)) return;
  if (G.mode === 'net' && net.status !== 'connected') return;
  const x = s.bord[b];
  if (ui.sel != null) {
    if (E.zetten(s, mijn).some(z => z.van === ui.sel && z.naar === b)) { const v = ui.sel; ui.sel = null; zet(v, b); return; }
    if (x && x.o === mijn && E.kanBewegen(x.t)) { ui.sel = b; buzz(8); render(); return; }
    ui.sel = null; render(); return;
  }
  if (x && x.o === mijn) {
    if (!E.kanBewegen(x.t)) { ui.msg = ''; render(); return; }
    if (!E.zetten(s, mijn).some(z => z.van === b)) { buzz([10, 30, 10]); return; }
    ui.sel = b; buzz(8); render();
  }
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = Object.assign(window.W2Spel.netKnoppen({ ui, net, S, bewaarS: saveS, naar: v => { view = v; }, zetG: g => { G = g; }, laad: () => store.get(GKEY('net'), null), inProgress }), {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { view = 'home'; ui.sheet = null; ui.sel = null; ui.fight = null; clearTimeout(cpuTimer); ui.thinking = false; net.stopSearching(); },
  rules() { ui.sheet = 'rules'; },
  leger() { ui.sheet = 'leger'; },
  close() { ui.sheet = null; },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  new({ el }) { startMode(el.dataset.m); return []; },
  resume({ el }) {
    G = store.get(GKEY(el.dataset.m), null);
    if (!G) return;
    view = 'game';
    ui.sel = null;
    ui.setup = null;
    ui.fight = null;
    render();
    schedule();
    return [];
  },
  random() { ui.setup.op = E.willekeurig(G.variant); ui.swap = null; buzz(10); },
  ready() { klaar(); return []; },
  opstellingen() { ui.sheet = 'opstellingen'; ui.naam = ''; },
  opzet({ el }) {
    const o = OPS[G.variant][+el.dataset.i];
    if (o && E.geldigeOpstelling(G.variant, o.op)) { ui.setup.op = o.op.slice(); ui.swap = null; ui.sheet = null; ui.msg = 'Opstelling "' + o.naam + '" staat klaar'; }
  },
  opweg({ el }) { OPS[G.variant].splice(+el.dataset.i, 1); saveOps(); },
  opbewaar() {
    if (!ui.setup || OPS[G.variant].length >= 8) return;
    const naam = (ui.naam || '').trim() || 'Opstelling ' + (OPS[G.variant].length + 1);
    OPS[G.variant].push({ naam, op: ui.setup.op.slice(), t: Date.now() });
    saveOps();
    ui.sheet = null;
    ui.msg = 'Bewaard als "' + naam + '"';
  },
  opgeven() { ui.sheet = null; G.s.fase = 'einde'; G.s.winnaar = 1 - me(); G.s.reden = 'opgegeven'; G.score[G.s.winnaar]++; einde(); commit(); return []; },
  restart() {
    ui.sheet = null;
    ui.sel = null;
    ui.setup = null;
    ui.fight = null;
    const names = G.names.slice(), score = G.score.slice(), mode = G.mode, first = 1 - (G.first || 0);
    G = newMatch(mode, names);
    G.score = score;
    G.first = mode === 'net' ? first : 0;
    commit();
    return [];
  }
});

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a],[data-b],[data-op]');
  if (!el) return;
  if (el.dataset.b !== undefined) return tapBoard(+el.dataset.b);
  if (el.dataset.op !== undefined) return tapSetup(+el.dataset.op);
  if (net.handleClick(el)) return;
  const a = el.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; ui.sheet = null; render(); return; }
  const knopUit = window.W2Spel.knop(KNOP, a, { el });
  if (knopUit) return knopUit[0];
  render();
});
app.addEventListener('input', e => { if (net.handleInput(e)) return; if (e.target.dataset.in === 'opnaam') ui.naam = e.target.value; });
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (ui.sel != null) { ui.sel = null; render(); return true; }
  if (view !== 'home') { view = 'home'; clearTimeout(cpuTimer); ui.thinking = false; net.stopSearching(); render(); return true; }
  return false;
};
if (net.status === 'connected') { const st = store.get(GKEY('net'), null); if (inProgress(st)) { G = st; view = 'game'; } }
render();
})();
