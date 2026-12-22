/* W2 Apps — kleine hulpjes die veel spellen hetzelfde hadden: een toontje spelen, trillen, instellingen en
   partijen bewaren, een id maken en tekst veilig in HTML zetten. Laden na w2.js, vóór het script van het spel.

   window.W2Spel:
     toon({ aan, vol, aanzet, glij })  → tone(f, d, type, vol, delay, f2): een toon van f Hz, d seconden lang.
                                        aan(): mag er geluid? vol: standaard volume. aanzet: hoe snel de toon opkomt (s).
                                        glij(f, type, f2): naar welke toonhoogte de toon glijdt (of 0 = vast).
     tril(aan)                         → buzz(p): trillen (p zoals navigator.vibrate), alleen als aan() waar is.
     lees(sleutel, standaard)          → instellingen uit localStorage, aangevuld met de standaardwaarden.
     bewaar(sleutel, waarde)           → waarde als JSON in localStorage (een volle opslag is niet erg).
     partijen(voorvoegsel)             → { GKEY, load, save, inProgress } voor bewaarde partijen per soort (cpu, net …).
     uid()                             → korte unieke id.
     esc(s)                            → tekst veilig voor HTML (null en undefined worden leeg).
     escLetterlijk(s)                  → idem, maar null wordt "null" (zoals de oudere spellen het deden).
     blad(maakHtml)                    → het blad onderin (#sheethost) bijwerken, alleen als het anders is; de scrollstand
                                        van het blad blijft staan.
     vervang(doos, html, invoerId)     → doos.innerHTML = html, met behoud van scrollstand en van de cursor in het
                                        invoerveld met die id (bv. je naam die je aan het typen bent).
     knop(tabel, a, c)                 → voert tabel[a](c) uit als die knop bestaat; geeft terug wat de knop teruggeeft
                                        ([waarde] = stoppen met die waarde, niets = daarna gewoon verder).
     metIdFocus(doos, html, id)        → doos.innerHTML = html; typte je in het veld met dat id, dan houdt het de cursor.
     metFocus(doos, html)              → doos.innerHTML = html, en het invoerveld (data-in of data-gp-in, met data-i)
                                        waar je in typte houdt de cursor.
     spelerKnoppen(S, bewaarS, LEVELS) → knoppen padd, pcpu, pdel, lvl om de spelers voor één telefoon te kiezen (S.local).
     groepKnoppen(o)                   → knoppen host, join, addcpu, hoststart voor een groepsspel (W2Groep);
                                        o = { G, S, naar(view), hostStart }.
     netKnoppen(o)                     → knoppen settings, menu, set, lobby, reconnect, leave voor een spel voor twee
                                        telefoons (W2NetGame); o = { ui, net, S, bewaarS, naar(view), zetG(g), laad(), inProgress }.
     partijKnoppen(o)                  → knoppen van een partij met remise (dammen, schaken): tog, new, resume, undo, resign,
                                        localdraw, offerdraw, acceptdraw, declinedraw, showresult, next, restart.
                                        o = { ui, S, bewaarS, klik(), buzz, G(), zetG(g), naar(view), load, render, schedule,
                                        startMode, takeBack, resign, agreeDraw, me, turnPlayer, commit, nextGame, newMatch }
     arcadeKnoppen(o)                  → knoppen van de snelle spellen met lobby (Dampoe, Kronkel, Pressure): exit, home,
                                        settings, menu, host, join, readvertise, search, pause, leave.
                                        o = { ui, net, naar(view), G(), leaveNet, openHost, openJoin, advertise, search, setPause }
     netLuister(o)                     → luistert naar W2.net voor een spel met lobby (maker 'host', meedoener 'join'):
                                        status, gevonden telefoons, berichten. o = { NET, net, rol(), send, hi(), peerGone(id),
                                        hostGone(), hostMsg(id, m), clientMsg(m), game, refresh(), peers (false = niet
                                        bijhouden), welkom() (bij verbinden als meedoener), ev: { eigen afhandeling per soort } }
     groepKlik(app, o)                 → de klik-afhandeling van een groepsspel (W2Groep): eerst de groep, dan het scherm
                                        dicht (scrim), dan de knoppentabel. o = { G, ui, render, KNOP, extra() (meer
                                        gegevens voor de knop naast el) }
     veilig(fn, waar)                  → fn() uitvoeren; gaat het mis, dan alleen stil melden (waar = wat er misging).
     meldPotje(spel, M, level, uitslag) → een afgelopen potje van jou alleen tegen de computer(s) doorgeven aan W2Potje
                                        (de scores); uitslag(ik) geeft 'w', 'g' of 'v'. level: het standaardniveau. */
(function () {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Toonhoogte zetten; met o.glij glijdt hij naar een andere toon. */
  function toonHoogte(o, osc, { f, d, type, f2, t }) {
    if (!o.glij) { osc.frequency.value = f; return; }
    osc.frequency.setValueAtTime(f, t);
    const naar = o.glij(f, type, f2);
    if (naar) osc.frequency.exponentialRampToValueAtTime(naar, t + d);
  }
  function toon(o) {
    let ac = null;
    const aanzet = o.aanzet || 0.01;
    return function tone(f, d, type, vol, delay, f2) {
      if (o.aan && !o.aan()) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        const t = ac.currentTime + (delay || 0), osc = ac.createOscillator(), g = ac.createGain();
        osc.type = type || 'sine';
        toonHoogte(o, osc, { f, d, type, f2, t });
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || o.vol, t + aanzet); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + d + 0.02);
      } catch (e) { /* geluid kan niet: niet erg */ }
    };
  }

  const tril = aan => p => { if (aan() && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

  function lees(sleutel, standaard) {
    let bewaard = {};
    try { bewaard = JSON.parse(localStorage.getItem(sleutel) || '{}'); } catch (e) { bewaard = {}; }
    return Object.assign(standaard, bewaard);
  }
  function bewaar(sleutel, waarde) {
    try { localStorage.setItem(sleutel, JSON.stringify(waarde)); } catch (e) { stil(e, 'opslaan'); }
  }

  function partijen(voor) {
    const GKEY = m => voor + m;
    const load = m => { try { const g = JSON.parse(localStorage.getItem(GKEY(m)) || 'null'); return g && g.gid ? g : null; } catch (e) { return null; } };
    const save = g => bewaar(GKEY(g.mode), g);
    const inProgress = g => g && !g.result;
    return { GKEY, load, save, inProgress };
  }

  function blad(maakHtml) {
    const host = document.getElementById('sheethost'); if (!host) return;
    const html = maakHtml();
    if (host.dataset.k === html) return;
    const sc = host.querySelector('.sheet'), top = sc ? sc.scrollTop : 0;
    host.innerHTML = html; host.dataset.k = html;
    const ns = host.querySelector('.sheet'); if (ns) ns.scrollTop = top;
  }
  function vervang(doos, html, invoerId) {
    const act = document.activeElement, bezig = act && act.id === invoerId, pos = bezig ? act.selectionStart : 0;
    const scroller = document.scrollingElement, sy = scroller ? scroller.scrollTop : 0;
    doos.innerHTML = html;
    if (scroller) scroller.scrollTop = sy;
    if (bezig) { const el = document.getElementById(invoerId); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) { /* oude WebView: niet erg */ } } }
  }

  function metIdFocus(doos, html, id) {
    const f = document.activeElement && document.activeElement.id === id ? document.activeElement.selectionStart : null;
    doos.innerHTML = html;
    if (f === null) return;
    const el = document.getElementById(id); if (!el) return;
    el.focus(); try { el.setSelectionRange(f, f); } catch (e) { /* oude WebView: niet erg */ }
  }
  function metFocus(doos, html) {
    const f = document.activeElement, fi = f && f.dataset && (f.dataset.in || f.dataset.gpIn) ? [f.dataset.in || f.dataset.gpIn, f.dataset.i, f.selectionStart] : null;
    doos.innerHTML = html;
    if (fi) { const el = doos.querySelector(`[data-in="${fi[0]}"]${fi[1] != null ? `[data-i="${fi[1]}"]` : ''},[data-gp-in="${fi[0]}"]`); if (el) { el.focus(); try { el.setSelectionRange(fi[2], fi[2]); } catch (e) { /* oude WebView: niet erg */ } } }
  }
  const spelerKnoppen = (S, bewaarS, LEVELS) => ({
    padd() { S.local.push({ name: 'Speler ' + (S.local.length + 1), type: 'human' }); bewaarS(); },
    pcpu() { S.local.push({ name: 'Computer', type: 'cpu', level: S.level }); bewaarS(); },
    pdel({ el }) { S.local.splice(+el.dataset.i, 1); bewaarS(); },
    lvl({ el }) { const p = S.local[+el.dataset.i]; const ks = Object.keys(LEVELS); p.level = ks[(ks.indexOf(p.level || S.level) + 1) % 3]; bewaarS(); }
  });
  const groepKnoppen = o => ({
    host() { o.naar('host'); o.G.openHost({ name: o.G.myName() || 'Jij' }); return []; },
    join() { o.naar('join'); o.G.openJoin(); return []; },
    addcpu() { o.G.addCpu({ level: o.S.level }); return []; },
    hoststart() { o.hostStart(); return []; }
  });

  const netKnoppen = o => ({
    settings() { o.ui.sheet = 'settings'; },
    menu() { o.ui.sheet = 'menu'; },
    set({ el }) { o.S[el.dataset.k] = el.dataset.v; o.bewaarS(); },
    lobby() {
      o.naar('lobby');
      o.net.error = '';
      if (o.net.status === 'lost') o.net.status = 'idle';
      if (o.net.status === 'connected') { const s = o.laad(); if (o.inProgress(s)) { o.zetG(s); o.naar('game'); } }
    },
    reconnect() { o.naar('lobby'); o.net.reconnect(); },
    leave() { o.ui.sheet = null; o.net.stop(); o.naar('home'); }
  });

  const partijKnoppen = o => ({
    tog({ el }) {
      o.S[el.dataset.k] = !o.S[el.dataset.k];
      o.bewaarS();
      if (el.dataset.k === 'sound' && o.S.sound) o.klik();
      if (el.dataset.k === 'vibrate') o.buzz(30);
    },
    new({ el }) { o.startMode(el.dataset.m); return []; },
    resume({ el }) {
      o.zetG(o.load(el.dataset.m));
      o.naar('game');
      o.ui.sel = null;
      o.ui.thinking = false;
      if (o.G().result) o.ui.sheet = 'result';
      o.render();
      o.schedule();
      return [];
    },
    undo() { o.takeBack(); return []; },
    resign() { o.ui.sheet = null; o.resign(o.G().mode === 'local' ? o.turnPlayer() : o.me()); return []; },
    localdraw() { o.agreeDraw(); return []; },
    offerdraw() { o.G().drawOffer = o.me(); o.commit(); return []; },
    acceptdraw() { o.G().drawOffer = null; o.agreeDraw(); return []; },
    declinedraw() { o.G().drawOffer = null; o.commit(); return []; },
    showresult() { o.ui.sheet = 'result'; },
    next() { o.nextGame(); return []; },
    restart() { o.ui.sheet = null; o.zetG(o.newMatch(o.G().mode, o.G().names.slice())); o.commit(); return []; }
  });

  const arcadeKnoppen = o => ({
    exit() { o.leaveNet(); location.href = '../index.html'; return []; },
    home() { o.leaveNet(); o.naar('home'); o.ui.sheet = null; },
    settings() { o.ui.sheet = 'settings'; },
    menu() { o.ui.sheet = 'menu'; },
    host() { o.openHost(); },
    join() { o.openJoin(); },
    readvertise() { o.net.err = ''; o.advertise(); },
    search() { o.search(); },
    pause() { o.setPause(!o.G().paused); o.ui.sheet = null; },
    leave() { o.leaveNet(); o.openJoin(); o.ui.sheet = null; }
  });

  function netLuister(o) {
    const { NET, net } = o;
    const EV = Object.assign({
      hosting(ev, role) { if (role === 'host') net.status = 'hosting'; },
      searching(ev, role) { if (role === 'join') net.status = 'searching'; },
      found(ev) { net.found.set(ev.id, ev.name); },
      lost(ev) { net.found.delete(ev.id); },
      connecting(ev, role) { if (role === 'join') { net.status = 'connecting'; net.hostName = ev.name || net.hostName; } },
      connected(ev, role) {
        if (role === 'host') { if (o.peers !== false) net.peers.set(ev.id, { name: ev.name || 'Speler', tok: null }); return; }
        net.status = 'connected'; net.hostName = ev.name || net.hostName; net.found.clear(); net.err = '';
        if (o.welkom) o.welkom();
        o.send(o.hi());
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
        if (m.game !== o.game) return true;
        if (role === 'host') o.hostMsg(ev.id, m); else o.clientMsg(m);
        return true;
      }
    }, o.ev || {});
    NET.on(ev => {
      const role = o.rol();
      if (!role) return;
      const doe = Object.prototype.hasOwnProperty.call(EV, ev.type) && EV[ev.type];
      if (!doe || doe(ev, role) === true) return;
      o.refresh();
    });
  }

  const knop = (tabel, a, c) => (typeof a === 'string' && Object.prototype.hasOwnProperty.call(tabel, a) ? tabel[a](c) : undefined);

  function groepKlik(app, o) {
    app.addEventListener('click', e => {
      const el = e.target.closest('[data-a],[data-gp]');
      if (!el) return;
      if (o.G.handleClick(el)) return;
      const a = el.dataset.a;
      if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; o.ui.sheet = null; o.render(); return; }
      if (knop(o.KNOP, a, Object.assign({ el }, o.extra ? o.extra() : {}))) return;
      o.render();
    });
  }

  function veilig(fn, waar) {
    try { fn(); } catch (e) { stil(e, waar); }
  }
  function meldPotje(spel, M, level, uitslag) {
    if (!window.W2Potje || !M || M.mode === 'net' || !M.over) return;
    const sp = M.spelers, mens = sp.map((p, i) => (p.type === 'human' ? i : -1)).filter(i => i >= 0);
    if (mens.length !== 1 || !sp.some(p => p.type === 'cpu')) return;   // alleen jij tegen de computer(s)
    const u = uitslag(mens[0]);
    window.W2Potje.klaar(spel, u, { moeilijk: sp.every(p => p.type !== 'cpu' || (p.level || level) === 'strong'), id: M.gid });
  }

  window.W2Spel = {
    blad, vervang, metFocus, metIdFocus, spelerKnoppen, groepKnoppen, netKnoppen, partijKnoppen, arcadeKnoppen, netLuister, groepKlik, meldPotje, veilig,
    toon, tril, lees, bewaar, partijen,
    uid: () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]),
    escLetterlijk: s => String(s).replace(/[&<>"']/g, c => ESC[c]),
    knop
  };
})();
