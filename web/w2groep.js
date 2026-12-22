/* W2 Apps — groepsspellen: één telefoon maakt het spel (host), de rest schuift aan (dichtbij of via internet, zie w2.js).
   Gebruikt door Vijfworp, Teken & Raad en Weerwolven der Royalen; dezelfde opzet als Klaverjassen en Tegelrummy.

   Afspraken
   - De host houdt de echte stand bij en stuurt elke speler zijn eigen kijk erop (view), zodat geheime dingen
     (rollen, wie wat koos) niet bij de anderen terechtkomen.
   - Elke telefoon heeft een vaste sleutel (tok). Valt iemand weg en komt hij terug, dan krijgt hij zijn eigen plek terug.
   - Berichten dragen altijd de naam van het spel; berichten van andere spellen worden genegeerd.

   W2Groep(spel, {
     naam: 'Vijfworp', max: 8,
     onChange(),                    // opnieuw tekenen
     view(state, plek) → state,     // wat plek te zien krijgt (standaard alles)
     onAct(plek, actie),            // host: zet van een speler (ook de host zelf via act())
     onMsg(plek, bericht),          // host: ander bericht van een speler
     onState(state, plek),          // speler: nieuwe stand van de host
     onClientMsg(bericht),          // speler: ander bericht van de host
     onAway(plek), onBack(plek),    // host: speler weg / terug (tijdens het spel)
     onJoin(plek)                   // host: nieuwe speler in de wachtkamer
   }) */
(function () {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const NET = window.W2 && W2.net;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { stil(e, 'opslaan'); } } };
  const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e8).toString(36);
  const TOK = ls.get('w2-tok') || (() => { const t = uid(); ls.set('w2-tok', t); return t; })();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const myName = () => ls.get('w2-name') || '';
  const setName = n => ls.set('w2-name', String(n).slice(0, 16));

  const css = `
  .gp{display:flex;flex-direction:column;gap:14px}
  .gp-wait{display:flex;align-items:center;gap:12px}
  .gp-pulse{width:14px;height:14px;border-radius:50%;background:var(--accent,#fc3);animation:gpp 1.2s ease-in-out infinite;flex:none}
  @keyframes gpp{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1.1);opacity:1}}
  .gp-seats{display:flex;flex-direction:column;gap:8px}
  .gp-seat{display:flex;align-items:center;gap:10px;background:var(--panel,#222);border:1px solid var(--line,#444);border-radius:12px;padding:10px 12px;min-height:52px}
  .gp-seat .gp-nr{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;flex:none;color:#111}
  .gp-seat .gp-g{flex:1;min-width:0}.gp-seat small{display:block;opacity:.7;font-size:13px}
  .gp-seat button{border:1px solid var(--line,#444);background:none;border-radius:10px;padding:6px 10px;min-height:36px;font-weight:600}
  .gp-in{background:var(--panel,#222);border:1px solid var(--line,#444);border-radius:12px;padding:13px 14px;font-size:17px;color:inherit;width:100%;-webkit-user-select:text;user-select:text}
  .gp-err{color:var(--warn,#ff8a6b);font-weight:600}
  .gp-note{font-size:14px;opacity:.75}
  .gp-lost{background:#4a1f1a;border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px;font-size:15px;color:#fff}
  .gp-lost span{flex:1}.gp-lost button{border:0;background:#fff;color:#111;border-radius:10px;padding:9px 12px;font-weight:700}
  @media (prefers-reduced-motion:reduce){.gp-pulse{animation:none}}`;
  /** Waarom anderen nu niet kunnen meedoen. */
  function nietZichtbaar(G) {
    if (!G.available()) return 'Spelen met meer telefoons werkt hier niet.';
    if (navigator.onLine === false && !(NET.can && NET.can().near)) return 'Zonder internet kunnen anderen niet meedoen.';
    return 'Zichtbaar maken lukt nu niet. Check Bluetooth, wifi of internet.';
  }
  function injectCss() {
    if (document.getElementById('gp-css')) return;
    const s = document.createElement('style'); s.id = 'gp-css'; s.textContent = css; document.head.appendChild(s);
  }
  const KLEUREN = ['#ffd23f', '#3d9bff', '#ff5d5d', '#4fd18b', '#c58cff', '#ff9f43', '#5eead4', '#f472b6'];

  /** de lobby: zoeken, verbinden, berichten en tekenen (uit W2Groep). Elke functie krijgt cs mee: de gedeelde stand van W2Groep. */
  const GROEP = {
    // ------------------------------------------------------------ host
    /** Spel maken. zelf: de plek van de host ({name}) of null als de host niet meespeelt (bv. spelleider). */
    GOpenHost(cs, zelf) {
      const { change, G } = cs;
      G.role = 'host'; G.err = ''; G.started = false; G.state = null; G.extra = null;
      G.seats = zelf ? [{ name: zelf.name || myName() || 'Jij', type: 'human', tok: TOK, ep: null, host: true }] : [];
      G.advertise();
      change();
    },
    GAddCpu(cs, extra) {
      const { G, o } = cs;
      if (G.seats.length >= o.max) return false;
      const n = G.seats.filter(s => s.type === 'cpu').length + 1;
      G.seats.push(Object.assign({ name: 'Computer ' + n, type: 'cpu', tok: 'cpu-' + uid() }, extra || {}));
      G.lobbyChanged(); return true;
    },
    GRemoveSeat(cs, i) {
      const { G, sendTo } = cs;
      const s = G.seats[i]; if (!s || s.host) return;
      if (s.ep) { sendTo(s.ep, { t: 'kicked' }); setTimeout(() => NET.disconnect(s.ep), 300); }
      G.seats.splice(i, 1);
      let n = 0; G.seats.forEach(x => { if (x.type === 'cpu') x.name = 'Computer ' + (++n); });
      G.lobbyChanged();
    },
    hostMsg(cs, id, m) {
      const { G, o, peerGone, sendTo } = cs;
      if (m.t === 'hi') {
        const name = String(m.name || 'Speler').slice(0, 16);
        if (G.started) {
          const i = G.seats.findIndex(q => q.tok === m.tok);
          if (i >= 0) {
            const s = G.seats[i]; s.ep = id; s.away = false; s.name = name;
            o.onBack && o.onBack(i);
            G.publish(G.state);
          } else { sendTo(id, { t: 'busy' }); setTimeout(() => NET.disconnect(id), 400); }
          return;
        }
        let s = G.seats.find(q => q.tok === m.tok);
        if (s) { s.ep = id; s.name = name; }
        else {
          if (G.seats.length >= o.max) {
            const cpu = G.seats.findIndex(q => q.type === 'cpu');
            if (cpu < 0) { sendTo(id, { t: 'full' }); setTimeout(() => NET.disconnect(id), 400); return; }
            G.seats.splice(cpu, 1);
          }
          s = { name, type: 'human', tok: m.tok, ep: id };
          // mensen vóór de computers
          const firstCpu = G.seats.findIndex(q => q.type === 'cpu');
          if (firstCpu < 0) G.seats.push(s); else G.seats.splice(firstCpu, 0, s);
          o.onJoin && o.onJoin(G.seats.indexOf(s));
        }
        G.lobbyChanged();
        return;
      }
      const i = G.seats.findIndex(q => q.ep === id);
      if (m.t === 'bye') { peerGone(id); NET.disconnect(id); return; }
      if (i < 0) return;
      if (m.t === 'act') { o.onAct && o.onAct(i, m.a); return; }
      o.onMsg && o.onMsg(i, m);
    },
    peerGone(cs, id) {
      const { change, G, o } = cs;
      const i = G.seats.findIndex(q => q.ep === id);
      if (i < 0) return;
      if (!G.started) { G.seats.splice(i, 1); G.lobbyChanged(); return; }
      G.seats[i].ep = null; G.seats[i].away = true;
      o.onAway && o.onAway(i);
      G.advertise();
      change();
    },
    /** Host: stand naar iedereen (elk zijn eigen kijk). */
    GPublish(cs, state) {
      const { G, o, sendTo } = cs;
      if (!state) return;
      G.state = state;
      if (G.role !== 'host') return;
      G.seats.forEach((s, i) => { if (s.ep && !s.away) sendTo(s.ep, { t: 'st', s: o.view ? o.view(state, i) : state, i }); });
    },
    clientMsg(cs, m) {
      const { change, G, o } = cs;
      switch (m.t) {
        case 'lobby': G.lobby = m; G.extra = m.extra; G.hostName = m.host || G.hostName; break;
        case 'busy': G.err = 'Dit spel is al begonnen zonder jou.'; break;
        case 'full': G.err = 'Dit spel zit al vol.'; break;
        case 'kicked': G.err = 'De host heeft je plek weggehaald.'; break;
        case 'st': { G.lostHost = false; const prev = G.state; G.state = m.s; G.plek = m.i; o.onState && o.onState(m.s, m.i, prev); break; }
        default: o.onClientMsg && o.onClientMsg(m); return;
      }
      change();
    },
    GLeave(cs) {
      const { G, send } = cs;
      if (!G.role) return;
      try { if (G.role === 'join') send({ t: 'bye' }); } catch (e) { stil(e, 'verbinding'); }
      if (NET) NET.stop();
      G.role = null; G.status = 'idle'; G.seats = []; G.started = false; G.state = null; G.lobby = null; G.lostHost = false;
    },
    // ------------------------------------------------------------ schermen
    nameField() {
      return `<label style="display:flex;flex-direction:column;gap:6px;font-weight:700">Jouw naam<input class="gp-in" data-gp-in="name" value="${esc(myName())}" maxlength="16" placeholder="bijv. Wouter" autocomplete="off"></label>`;
    },
    /** Wachtkamer van de host. opts: { seatNote(seat,i), seatBtns(seat,i) → html, min, intro } */
    GHostHTML(cs, opts) {
      const { G, o } = cs;
      opts = opts || {};
      const st = G.status, mensen = G.seats.length;
      const wait = st === 'hosting'
        ? `<div class="gp-wait"><span class="gp-pulse"></span><div><b>Anderen kunnen meedoen</b><div class="gp-note">Laat ze in ${esc(o.naam)} op Meedoen tikken.</div></div></div>`
        : `<p class="gp-note">${nietZichtbaar(G)} <button class="btn quiet" data-gp="advertise" style="min-height:36px;padding:6px 12px">Opnieuw</button></p>`;
      return `<div class="gp">${G.err ? `<p class="gp-err">${esc(G.err)}</p>` : ''}${wait}${G.badge()}
        ${opts.intro || ''}
        <div class="gp-seats">${G.seats.map((s, i) => `<div class="gp-seat"><span class="gp-nr" style="background:${G.kleur(i)}">${i + 1}</span><div class="gp-g"><b>${esc(s.name)}${s.host ? ' (jij)' : ''}</b><small>${opts.seatNote ? opts.seatNote(s, i) : s.type === 'cpu' ? 'computer' : s.host ? 'maakt het spel' : 'doet mee'}</small></div>${opts.seatBtns ? opts.seatBtns(s, i) : ''}${!s.host ? `<button data-gp="remove" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`).join('')}</div>
        ${opts.min && mensen < opts.min ? `<p class="gp-note">Nog minstens ${opts.min - mensen} ${opts.min - mensen === 1 ? 'speler' : 'spelers'} nodig.</p>` : ''}
      </div>`;
    },
    /** Scherm om aan te schuiven. */
    GJoinHTML(cs, opts) {
      const { G, nameField } = cs;
      opts = opts || {};
      const st = G.status, lb = G.lobby;
      let body;
      if (st === 'idle' || st === 'lost') body = `${nameField()}<button class="btn" data-gp="search">Zoeken</button>`;
      else if (st === 'searching') body = `<div class="gp-wait"><span class="gp-pulse"></span><b>${NET.via() === 'inet' ? 'Verbinden via internet…' : 'Spellen zoeken…'}</b></div>${[...G.found.entries()].map(([id, n]) => `<button class="btn" data-gp="connect" data-id="${esc(id)}">Meedoen met ${esc(n)}</button>`).join('')}<button class="btn quiet" data-gp="stop">Stoppen</button>`;
      else if (st === 'connecting') body = `<div class="gp-wait"><span class="gp-pulse"></span><b>Verbinden met ${esc(G.hostName)}…</b></div>`;
      else body = `<div class="gp-wait"><span class="gp-pulse"></span><b>Je doet mee met ${esc(G.hostName)}. Wachten tot die begint…</b></div>
        ${opts.extra ? opts.extra(G.extra) : ''}
        ${lb ? `<div class="gp-seats">${lb.seats.map((s, i) => `<div class="gp-seat"><span class="gp-nr" style="background:${G.kleur(i)}">${i + 1}</span><div class="gp-g"><b>${esc(s.name)}${s.tok === TOK ? ' (jij)' : ''}</b><small>${s.type === 'cpu' ? 'computer' : s.host ? 'maakt het spel' : 'doet mee'}</small></div></div>`).join('')}</div>` : ''}`;
      return `<div class="gp">${G.err ? `<p class="gp-err">${esc(G.err)}</p>` : ''}${st === 'idle' || st === 'lost' || st === 'searching' ? G.badge() : ''}${body}
        ${NET && NET.tip ? `<p class="gp-note">${NET.tip()}</p>` : ''}</div>`;
    },
    /** Klik afhandelen; true als het een knop van de groep was. */
    GHandleClick(cs, el) {
      const { change, G } = cs;
      const a = el.dataset.gp; if (!a) return false;
      if (a === 'search') G.search();
      else if (a === 'connect') G.connect(el.dataset.id);
      else if (a === 'stop') { NET.stop(); G.status = 'idle'; change(); }
      else if (a === 'remove') G.removeSeat(+el.dataset.i);
      else if (a === 'advertise') { G.err = ''; G.advertise(); change(); }
      else if (a === 'rejoin') G.rejoin();
      return true;
    }
  };

  window.W2Groep = function (GAME, o) {
    injectCss();
    const G = {
      tok: TOK, role: null, status: 'idle', err: '', found: new Map(), hostName: '', lobby: null, lostHost: false,
      seats: [], started: false, state: null, plek: -1, extra: null,
      kleur: i => KLEUREN[i % KLEUREN.length], KLEUREN, myName, setName, esc
    };
    const change = () => o.onChange && o.onChange();
    G.available = () => !!(NET && NET.multiAvailable && NET.multiAvailable());
    G.badge = () => (NET && NET.badge ? NET.badge() : '');
    const send = m => { if (NET && G.role) { m.game = GAME; NET.send(m); } };
    const sendTo = (id, m) => { if (NET && id) { m.game = GAME; NET.sendTo(id, m); } };
    // de lobby: zoeken, verbinden, berichten en tekenen: de functies staan in GROEP (buiten W2Groep); cs geeft ze de gedeelde stand mee.
    const via = n => (...a) => GROEP[n](cs, ...a);
    const GOpenHost = via('GOpenHost'), GAddCpu = via('GAddCpu'), GRemoveSeat = via('GRemoveSeat'), hostMsg = via('hostMsg'),
      peerGone = via('peerGone'), GPublish = via('GPublish'), clientMsg = via('clientMsg'), GLeave = via('GLeave'), GHostHTML = via('GHostHTML'),
      GJoinHTML = via('GJoinHTML'), GHandleClick = via('GHandleClick');
    const cs = { change, G, nameField, o, peerGone, send, sendTo };
    function nameField(...a) { return GROEP.nameField(...a); }

    // Wat elke gebeurtenis van de verbinding met de groep doet; true = niets opnieuw tekenen
    const NET_EV = {
      hosting() { if (G.role === 'host') G.status = 'hosting'; },
      searching() { if (G.role === 'join') G.status = 'searching'; },
      found(ev) { G.found.set(ev.id, ev.name); },
      lost(ev) { G.found.delete(ev.id); },
      connecting(ev) { if (G.role === 'join') { G.status = 'connecting'; G.hostName = ev.name || G.hostName; } },
      connected(ev) {
        if (G.role === 'host') { /* wacht op 'hi' met naam en sleutel */ }
        else { G.status = 'connected'; G.hostName = ev.name || G.hostName; G.found.clear(); G.err = ''; G.lostHost = false; send({ t: 'hi', name: myName() || 'Speler', tok: TOK }); }
      },
      disconnected(ev) {
        if (G.role === 'host') peerGone(ev.id);
        else { G.status = 'lost'; if (G.state) G.lostHost = true; try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
      },
      error(ev) {
        G.err = NET.explain(ev);
        if (G.role === 'join' && G.status !== 'connected') G.status = 'idle';
        if (G.role === 'host' && ev.where === 'host') G.status = 'idle';
      },
      stopped() { G.status = 'idle'; },
      message(ev) {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return true; }
        if (m.game !== GAME) return true;
        if (G.role === 'host') hostMsg(ev.id, m); else clientMsg(m);
        return true;
      },
    };
    if (NET) NET.on(ev => {
      if (!G.role) return;
      const doe = Object.prototype.hasOwnProperty.call(NET_EV, ev.type) && NET_EV[ev.type];
      if (!doe || doe(ev) === true) return;
      change();
    });

    G.openHost = GOpenHost;
    G.advertise = function () {
      if (!G.available()) return;
      if (!myName().trim()) setName('Speler');
      G.status = 'hosting'; NET.hostMulti(myName());
    };
    G.addCpu = GAddCpu;
    G.removeSeat = GRemoveSeat;
    G.lobbyChanged = function (extra) {
      if (extra !== undefined) G.extra = extra;
      if (!G.started) G.seats.forEach(s => { if (s.ep) sendTo(s.ep, { t: 'lobby', host: myName(), extra: G.extra, seats: G.seats.map(x => ({ name: x.name, type: x.type, tok: x.tok, host: !!x.host })) }); });
      change();
    };
    /** Host: begin het spel met deze stand (stopt met zichtbaar zijn, behalve als iemand terug moet komen). */
    G.start = function (state) {
      G.started = true; G.state = state;
      if (G.available()) NET.stopSearching();
      G.publish(state);
    };
    G.publish = GPublish;
    G.sendSeat = function (i, m) { const s = G.seats[i]; if (s && s.ep && !s.away) sendTo(s.ep, m); };
    G.broadcast = function (m, behalve) { G.seats.forEach((s, i) => { if (i !== behalve && s.ep && !s.away) sendTo(s.ep, Object.assign({}, m)); }); };
    G.hostPlek = () => G.seats.findIndex(s => s.host);

    // ------------------------------------------------------------ speler
    G.openJoin = function () { G.role = 'join'; G.err = ''; G.lobby = null; G.status = 'idle'; G.found.clear(); G.state = null; G.lostHost = false; change(); };
    G.search = function () {
      if (!G.available()) return;
      if (!myName().trim()) { G.err = 'Vul eerst je naam in.'; change(); return; }
      G.err = ''; G.status = 'searching'; G.found.clear(); NET.joinMulti(myName()); change();
    };
    G.connect = function (id) { G.status = 'connecting'; G.hostName = G.found.get(id) || ''; NET.connect(id); change(); };
    G.rejoin = function () { if (NET) NET.stop(); G.role = 'join'; G.lostHost = false; G.status = 'idle'; setTimeout(G.search, 300); change(); };
    /** Een zet doen: als host meteen verwerken, als speler naar de host sturen. */
    G.act = function (a) {
      if (G.role === 'host') { o.onAct && o.onAct(G.hostPlek(), a); return; }
      send({ t: 'act', a });
    };
    G.sendHost = function (m) { send(m); };
    G.leave = GLeave;
    G.myIndex = function () { return G.role === 'host' ? G.hostPlek() : G.plek; };

    // ------------------------------------------------------------ uit het kasteel (speltafel in een kamer)
    // Iedereen aan tafel kreeg dezelfde spelcode. Het spel zet zelf zijn scherm klaar in o.onTicket(ticket) en roept dan
    // G.ticketHost() of G.ticketJoin(); w2.js verbindt via internet met die code, zonder overtypen.
    G.ticket = null;
    {
      const t = NET && NET.lobbyTicket && NET.lobbyTicket();
      if (t && t.multi) {
        G.ticket = t;
        if (!myName().trim() && t.naam) setName(String(t.naam).slice(0, 16));
        if (o.onTicket) setTimeout(() => { if (!G.role) o.onTicket(t); }, t.rol === 'host' ? 200 : 1500);
      }
    }
    G.ticketHost = function (zelf) { G.openHost(zelf || { name: myName() || 'Jij' }); };
    G.ticketJoin = function () { G.openJoin(); G.search(); };
    /** Host: zitten alle spelers van de kasteeltafel er? (dan kan het spel vanzelf beginnen) */
    G.ticketVol = () => !!(G.ticket && G.role === 'host' && !G.started && G.seats.filter(s => s.type === 'human').length >= (+G.ticket.n || 2));

    G.hostHTML = GHostHTML;
    G.joinHTML = GJoinHTML;
    G.lostHTML = function () {
      return G.role === 'join' && G.lostHost ? `<div class="gp-lost"><span>Verbinding met ${esc(G.hostName || 'het spel')} is weg.</span><button data-gp="rejoin">Opnieuw</button></div>` : '';
    };
    G.handleClick = GHandleClick;
    G.handleInput = function (e) {
      if (e.target.dataset.gpIn === 'name') { setName(e.target.value); return true; }
      return false;
    };
    return G;
  };
})();
