/* W2 Apps — spelen met twee telefoons, gedeeld door schaken, Chinees dammen, Woordbord, dammen, zeeslag en Slagveld.
   De verbinding zelf (dichtbij via Bluetooth/wifi, of via internet met een spelcode; zie w2.js) blijft open als je van spel wisselt; berichten
   dragen daarom altijd de naam van het spel, zodat elk spel alleen zijn eigen stand oppikt.
   Afspraak: wie "Spel maken" kiest is de host (speler 0), wie meedoet speler 1.
   Een stand heeft altijd gid (spel-id) en seq (volgnummer); de hoogste seq wint, tenzij het spel zelf opts.newer geeft. */
(function () {
  const NET = window.W2 && W2.net;

  function sharedName() {
    let n = '';
    try { n = localStorage.getItem('w2-name') || ''; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }
    if (!n) { try { n = (JSON.parse(localStorage.getItem('bg-settings') || '{}').name) || ''; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); } }
    return n;
  }
  function setSharedName(n) { try { localStorage.setItem('w2-name', n); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
  function readRole() { try { return localStorage.getItem('w2-net-role') || localStorage.getItem('bg-net-role') || null; } catch (e) { return null; } }
  function writeRole(r) { try { localStorage.setItem('w2-net-role', r); localStorage.setItem('bg-net-role', r); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const GAME_NAMES = { duel: 'Arcadeduel', chess: 'Schaken', halma: 'Chinees dammen', backgammon: 'Backgammon', woordbord: 'Woordbord', kronkel: 'Kronkel', tegelrummy: 'Tegelrummy', dammen: 'Dammen', zeeslag: 'Zeeslag', klaverjassen: 'Klaverjassen', slagveld: 'Slagveld', kroonrijk: 'Kroonrijk', biljart: 'Biljart', ontsnap: 'Ontsnap uit het kasteel' };

  // Lobby-opmaak; kleuren komen uit de CSS-variabelen van het spel zelf
  const css = `
  .ng{display:flex;flex-direction:column;gap:16px}
  .ng-field{display:flex;flex-direction:column;gap:6px}
  .ng-field label{font-weight:700}
  .ng-input{background:var(--ng-panel,#222);border:1px solid var(--ng-line,#444);border-radius:12px;padding:13px 14px;font:inherit;font-size:17px;color:inherit;-webkit-user-select:text;user-select:text}
  .ng-input:focus{outline:none;border-color:var(--ng-accent,#fc3)}
  .ng-row{display:flex;gap:10px}
  .ng-btn{flex:1;border:0;border-radius:14px;padding:15px 16px;min-height:52px;font:inherit;font-weight:700;font-size:17px;background:var(--ng-accent,#fc3);color:var(--ng-accent-ink,#211);cursor:pointer}
  .ng-btn.alt{background:var(--ng-panel,#222);color:inherit;border:1px solid var(--ng-line,#444)}
  .ng-btn:disabled{opacity:.45}
  .ng-wait{display:flex;align-items:center;gap:12px;padding:6px 0}
  .ng-pulse{width:14px;height:14px;border-radius:50%;background:var(--ng-accent,#fc3);animation:ngp 1.2s ease-in-out infinite;flex:none}
  @keyframes ngp{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1.1);opacity:1}}
  .ng-note{font-size:14px;opacity:.75}
  .ng-tip{background:var(--ng-panel,#222);border-left:3px solid var(--ng-accent,#fc3);border-radius:6px 12px 12px 6px;padding:12px 14px;font-size:15px;opacity:.9}
  .ng-err{color:var(--ng-warn,#ff8a6b);font-weight:600}
  .ng-list{display:flex;flex-direction:column;gap:8px}
  @media (prefers-reduced-motion:reduce){.ng-pulse{animation:none}}`;
  function injectCss() {
    if (document.getElementById('ng-css')) return;
    const s = document.createElement('style'); s.id = 'ng-css'; s.textContent = css; document.head.appendChild(s);
  }

  window.W2NetGame = function (gameId, opts) {
    injectCss();
    const self = {
      status: 'idle', // idle | hosting | searching | connecting | connected | lost
      role: readRole(), peer: '', found: new Map(), error: '', peerGame: null,
      available: () => !!(NET && NET.available()),
      me() { return self.role === 'join' ? 1 : 0; },
      name: sharedName,
    };
    const change = () => opts.onChange && opts.onChange();
    // welke stand wint bij hetzelfde spel: standaard de hoogste seq; een spel kan zelf kiezen (opts.newer),
    // bv. Woordbord, waar je ook zonder verbinding je zet kunt doen en de meeste beurten dan moeten winnen
    const newer = opts.newer || ((a, b) => a.seq > b.seq);

    function load() { try { const s = JSON.parse(localStorage.getItem(opts.storageKey) || 'null'); return s && s.gid ? s : null; } catch (e) { return null; } }
    function save(s) { try { localStorage.setItem(opts.storageKey, JSON.stringify(s)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
    self.load = load;

    self.publish = function (state) {
      save(state);
      if (self.status === 'connected') NET.send({ t: 'sync', game: gameId, s: state });
    };
    function hostStart() {
      // host bepaalt: verder met opgeslagen spel tegen dezelfde persoon, of een nieuw spel
      const st = opts.startHost(load(), self.peer || 'Tegenstander', sharedName() || 'Speler');
      if (st) self.publish(st);
    }

    function onEvent(ev) {
      switch (ev.type) {
        case 'hosting': self.status = 'hosting'; self.error = ''; break;
        case 'searching': self.status = 'searching'; self.error = ''; break;
        case 'found': self.found.set(ev.id, ev.name); break;
        case 'lost': self.found.delete(ev.id); break;
        case 'connecting': self.status = 'connecting'; self.peer = ev.name || self.peer; break;
        case 'connected':
          self.status = 'connected'; self.peer = ev.name || self.peer; self.error = ''; self.found.clear();
          NET.send({ t: 'here', game: gameId, name: sharedName() });
          if (self.role === 'host') hostStart();
          break;
        case 'disconnected': self.status = 'lost'; try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } break;
        case 'stopped': self.status = 'idle'; break;
        case 'error': self.error = NET.explain(ev); if (self.status !== 'connected') self.status = 'idle'; break;
        case 'message': {
          let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
          onMessage(m); return;
        }
        default: return;
      }
      change();
    }
    function onMessage(m) {
      if (m.t === 'here') {
        if (m.name) self.peer = m.name;
        self.peerGame = m.game;
        if (m.game === gameId) {
          if (!m.ack) NET.send({ t: 'here', game: gameId, ack: true, name: sharedName() });
          if (self.role === 'host') {
            const cur = load();
            if (cur && opts.inProgress(cur)) self.publish(cur); else hostStart();
          }
        }
        change();
        return;
      }
      if (m.t !== 'sync' || !m.s) return;
      if (m.game !== gameId) { self.peerGame = m.game; change(); return; }
      self.peerGame = gameId;
      const inc = m.s, local = load();
      if (local && local.gid === inc.gid && newer(local, inc)) {
        // ook een oudere versie bij de ander (die alleen naar seq kijkt) moet deze stand overnemen, anders blijven ze elkaar verbeteren
        if (local.seq <= inc.seq) local.seq = inc.seq + 1;
        self.publish(local); opts.onState(local, false); return;
      }
      save(inc);
      opts.onState(inc, true);
    }

    if (NET) {
      NET.on(onEvent);
      if (NET.isConnected()) {
        self.status = 'connected';
        // laat de ander weten dat we in dit spel zitten
        setTimeout(() => NET.send({ t: 'here', game: gameId, name: sharedName() }), 50);
      }
    }

    // Uit de speelzaal van het kasteel: meteen verbinden (wie als eerste aan tafel zat maakt het spel, de ander doet mee).
    const ticket = NET && NET.lobbyTicket && NET.lobbyTicket();
    if (ticket && self.status !== 'connected') {
      if (!sharedName().trim() && ticket.naam) setSharedName(String(ticket.naam).slice(0, 16));
      setTimeout(() => { if (self.status === 'idle' || self.status === 'lost') (ticket.rol === 'host' ? self.host : self.join)(); }, ticket.rol === 'host' ? 200 : 1500);
    }

    self.host = function () {
      if (!sharedName().trim()) { self.error = 'Vul eerst je naam in, dan ziet de ander wie je bent.'; change(); return; }
      self.role = 'host'; writeRole('host'); self.error = ''; self.status = 'hosting'; NET.host(sharedName()); change();
    };
    self.join = function () {
      if (!sharedName().trim()) { self.error = 'Vul eerst je naam in, dan ziet de ander wie je bent.'; change(); return; }
      self.role = 'join'; writeRole('join'); self.error = ''; self.found.clear(); self.status = 'searching'; NET.join(sharedName()); change();
    };
    self.reconnect = function () {
      NET.stop(); self.status = 'idle';
      setTimeout(() => (self.role === 'join' ? self.join() : self.host()), 300);
    };
    self.stop = function () { NET.stop(); self.status = 'idle'; change(); };
    self.stopSearching = function () { if (self.status === 'hosting' || self.status === 'searching') { NET.stopSearching(); self.status = 'idle'; } };

    self.lobbyHTML = function (rulesText) {
      const st = self.status;
      let body = '';
      if (!self.available()) {
        body = `<p class="ng-note">Spelen met twee telefoons werkt hier niet. Gebruik de geïnstalleerde app of een nieuwere browser.</p>`;
      } else if (st === 'idle' || st === 'lost') {
        body = `<div class="ng-field"><label for="ng-name">Jouw naam</label><input class="ng-input" id="ng-name" data-in="ng-name" value="${esc(sharedName())}" maxlength="18" placeholder="bijv. Wouter" autocomplete="off"></div>
          <div class="ng-row"><button class="ng-btn" data-a="ng-host">Spel maken</button><button class="ng-btn alt" data-a="ng-join">Meedoen</button></div>
          <p class="ng-note">Eén van jullie tikt op Spel maken, de ander op Meedoen. ${NET.can().near ? 'Dichtbij vindt de app de andere telefoon vanzelf; via internet krijgt wie het spel maakt een spelcode.' : 'Wie het spel maakt krijgt een spelcode voor de ander.'}</p>`;
      } else if (st === 'hosting') {
        body = `<div class="ng-wait"><span class="ng-pulse"></span><div><b>Wachten op een tegenstander…</b><p class="ng-note">Laat de ander in ${GAME_NAMES[gameId]} op Meedoen tikken.</p></div></div>
          <button class="ng-btn alt" data-a="ng-cancel">Stoppen</button>`;
      } else if (st === 'searching') {
        const list = [...self.found.entries()];
        body = `<div class="ng-wait"><span class="ng-pulse"></span><div><b>${NET.via() === 'inet' ? 'Verbinden via internet…' : 'Zoeken naar telefoons in de buurt…'}</b><p class="ng-note">De ander moet op Spel maken hebben getikt.</p></div></div>
          <div class="ng-list">${list.map(([id, n]) => `<button class="ng-btn" data-a="ng-connect" data-id="${esc(id)}">Spelen tegen ${esc(n)}</button>`).join('')}</div>
          <button class="ng-btn alt" data-a="ng-cancel">Stoppen</button>`;
      } else if (st === 'connecting') {
        body = `<div class="ng-wait"><span class="ng-pulse"></span><b>Verbinden met ${esc(self.peer || 'de andere telefoon')}…</b></div>`;
      } else if (st === 'connected') {
        const elsewhere = self.peerGame && self.peerGame !== gameId;
        body = `<div class="ng-wait"><span class="ng-pulse"></span><div><b>Verbonden met ${esc(self.peer || 'de andere telefoon')}</b>
          <p class="ng-note">${elsewhere ? `${esc(self.peer || 'De ander')} zit nog in ${GAME_NAMES[self.peerGame] || 'een ander spel'}. Zodra die ook ${GAME_NAMES[gameId]} opent, begint het spel.` : 'Het spel wordt geladen…'}</p></div></div>
          <button class="ng-btn alt" data-a="ng-stop">Verbinding verbreken</button>`;
      }
      return `<div class="ng">
        ${self.error ? `<p class="ng-err">${esc(self.error)}</p>` : ''}
        ${self.available() && st !== 'connected' && st !== 'connecting' ? NET.badge() : ''}
        ${body}
        ${self.available() ? `<div class="ng-tip">${NET.tip()}</div>` : ''}
        ${self.role !== 'join' && rulesText ? `<p class="ng-note">Wie het spel maakt, bepaalt de instellingen: ${esc(rulesText)}.</p>` : ''}
      </div>`;
    };

    // Kliks uit de lobby; geeft true terug als die hier afgehandeld zijn
    self.handleClick = function (el) {
      const a = el.dataset.a;
      if (!a || a.indexOf('ng-') !== 0) return false;
      if (a === 'ng-host') self.host();
      else if (a === 'ng-join') self.join();
      else if (a === 'ng-connect') { self.status = 'connecting'; self.peer = self.found.get(el.dataset.id) || ''; NET.connect(el.dataset.id); change(); }
      else if (a === 'ng-cancel') self.stop();
      else if (a === 'ng-stop') self.stop();
      return true;
    };
    self.handleInput = function (e) {
      if (e.target.dataset.in === 'ng-name') { setSharedName(e.target.value); return true; }
      return false;
    };
    return self;
  };
  /* Groepsspel (Dampoe Wars, Kronkel): één host, tot MAXP spelers via hostMulti/joinMulti.
     Dit deel regelt alleen de verbinding; de lobby en het spel blijven in het spel zelf. De berichten zijn
     dezelfde als vóór deze gedeelde versie ({t:'hi'|'lobby'|…, game}), dus oudere versies spelen gewoon mee.
     o = { game, net (toestand: status, found, hostName, peers, err, lobby, busy), rol() → 'host'|'join'|null,
           hi() → extra velden voor het hallo-bericht, hostMsg(id, m), clientMsg(m), peerGone(id), hostGone(),
           refresh(), render() } */
  window.W2NetGame.groep = function (o) {
    const net = o.net;
    // alleen w2-name, net als de lobby van de spellen zelf (die stuurt die naam mee als host)
    const myName = () => { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
    const ok = () => !!(NET && NET.multiAvailable && NET.multiAvailable());
    const g = {
      ok,
      badge: () => (NET && NET.badge ? NET.badge() : ''),
      nearby: () => !!(NET && NET.can && NET.can().near),
      tip: () => (NET && NET.tip ? NET.tip() : ''),
      inet: () => !!(NET && NET.via && NET.via() === 'inet'),
      send(m) { if (NET && o.rol() && ok()) { m.game = o.game; NET.send(m); } },
      sendTo(id, m) { if (NET && ok()) { m.game = o.game; NET.sendTo(id, m); } },
      advertise() {
        if (!ok()) return;
        if (!myName().trim()) setSharedName('Speler');
        net.status = 'hosting'; NET.hostMulti(myName());
      },
      openJoin() { net.err = ''; net.lobby = null; net.busy = false; net.status = 'idle'; net.found.clear(); },
      search() {
        if (!ok()) return;
        if (!myName().trim()) { net.err = 'Vul eerst je naam in, dan ziet de host wie je bent.'; o.render(); return; }
        net.err = ''; net.status = 'searching'; net.found.clear(); NET.joinMulti(myName());
      },
      stopSearch() { NET.stop(); net.status = 'idle'; },
      connect(id) { net.status = 'connecting'; net.hostName = net.found.get(id) || ''; NET.connect(id); },
      // Weggaan: meedoener zegt netjes gedag, de verbinding stopt en de toestand gaat terug naar niets.
      leave() {
        if (o.rol() === 'join' && net.status === 'connected') g.send({ t: 'bye' });
        if (NET && o.rol() && ok()) NET.stop();
        net.status = 'idle'; net.lobby = null; net.peers.clear(); net.found.clear();
      },
      // Lobby-tekst voor wie meedoet terwijl er gezocht of verbonden wordt (zelfde opmaak als de spellen zelf).
      zoekHTML(esc) {
        const list = [...net.found.entries()], inet = g.inet();
        return `<div class="status"><span class="pulse"></span><div><b>${inet ? 'Verbinden via internet…' : 'Zoeken naar spellen in de buurt…'}</b><span class="note">${inet ? 'Vul de spelcode in van wie het spel maakte.' : 'Houd de telefoons bij elkaar.'}</span></div></div>
      <div class="list">${list.map(([id, nm]) => `<button class="btn" data-a="connect" data-id="${esc(id)}">Meedoen met ${esc(nm)}</button>`).join('')}</div>
      <button class="btn quiet" data-a="stopsearch">Stoppen</button>`;
      },
      verbindHTML(esc) { return `<div class="status"><span class="pulse"></span><b>Verbinden met ${esc(net.hostName || 'de host')}…</b></div>`; },
      wachtKop(esc) {
        const lb = net.lobby;
        return `<div class="status"><span class="pulse"></span><div><b>${lb ? `Wachten tot ${esc(lb.host)} start…` : 'Verbonden'}</b><span class="note">${net.busy ? 'Er loopt nog een spel. Je doet mee vanaf het volgende.' : 'Het spel begint vanzelf op jouw telefoon.'}</span></div></div>`;
      },
      // Naam getypt: bij de host past nu(v) meteen de eigen regel in de lobby aan en volgt later() na even niet typen;
      // wie meedoet stuurt de nieuwe naam naar de host.
      naam(v, nu, later) {
        setSharedName(v);
        clearTimeout(g._nt);
        if (o.rol() === 'host') { if (nu && nu(v) !== false && later) g._nt = setTimeout(later, 400); }
        else if (o.rol() === 'join' && net.status === 'connected') g._nt = setTimeout(() => g.send({ t: 'name', name: v.trim() || 'Speler' }), 500);
      },
    };
    // Wat elke gebeurtenis van de verbinding doet (role = 'host' of 'join'); true = niets opnieuw tekenen
    const NET_EV = {
      hosting(ev, role) { if (role === 'host') net.status = 'hosting'; },
      searching(ev, role) { if (role === 'join') net.status = 'searching'; },
      found(ev) { net.found.set(ev.id, ev.name); },
      lost(ev) { net.found.delete(ev.id); },
      connecting(ev, role) { if (role === 'join') { net.status = 'connecting'; net.hostName = ev.name || net.hostName; } },
      connected(ev, role) {
        if (role === 'host') net.peers.set(ev.id, { name: ev.name || 'Speler', tok: null });
        else { net.status = 'connected'; net.hostName = ev.name || net.hostName; net.found.clear(); net.err = ''; g.send(Object.assign({ t: 'hi', name: myName() || 'Speler' }, o.hi())); }
      },
      disconnected(ev, role) { if (role === 'host') o.peerGone(ev.id); else o.hostGone(); },
      error(ev, role) {
        net.err = NET.explain(ev);
        if (role === 'join' && net.status !== 'connected') net.status = 'idle';
        if (role === 'host' && net.status === 'hosting' && ev.where === 'host') net.status = 'idle';
      },
      stopped() { net.status = 'idle'; },
      message(ev, role) {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return true; }
        if (!m || m.game !== o.game) return true;
        if (role === 'host') o.hostMsg(ev.id, m); else o.clientMsg(m);
        return true;
      },
    };
    if (NET) NET.on(ev => {
      const role = o.rol();
      if (!role) return;
      const doe = Object.prototype.hasOwnProperty.call(NET_EV, ev.type) && NET_EV[ev.type];
      if (!doe || doe(ev, role) === true) return;
      o.refresh();
    });
    return g;
  };
})();
