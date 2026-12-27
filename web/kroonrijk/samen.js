/* W2 Apps — Kroonrijk met twee telefoons: verbinden, samen instellen, en het spel gelijk houden (rekenwerk in net.js).
   KSamen({ app, esc, terug, seg, speel(S), nieuw(S), opTik, fout, naarMenu, meld }) → { open, klik, invoer, N, … } */
(function () {
  'use strict';
  const K = window.Kroonrijk, L = window.KLevels, R = K.R, KEY = 'w2-kroonrijk-net', POTJE = 'w2-kroonrijk-samen';
  window.KSamen = function (o) {
    const esc = o.esc, z = { N: null, inLobby: false, speelt: false, G: null }, NET = window.W2 && W2.net, naam = () => (net.name() || 'Speler').slice(0, 18);
    const lees = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    const leeg = (host, gast) => ({ gid: 'kr' + Date.now().toString(36), seq: 1, fase: 'kies', names: [host, gast], volk: ['hof', 'mol'], cfg: { maat: 'normaal', land: 'rivier', weer: true, tempo: 1 } });
    const net = window.W2NetGame('kroonrijk', {
      storageKey: KEY, inProgress: g => !!g && g.fase !== 'uit',
      startHost(oud, ander, ik) {
        if (z.N && z.G && z.G.names[1] === ander) { z.G.seq++; return z.G; }
        if (oud && oud.names && oud.names[1] === ander && herstel(oud)) { z.G.seq++; return z.G; }
        stopSpel(); z.G = leeg(ik, ander); teken(); return z.G;
      },
      onState(g) {
        const nieuw = !z.G || z.G.gid !== g.gid; z.G = g; if (nieuw) stopSpel();
        if (net.me() === 1 && g.fase === 'spel' && !z.N) { const b = lees(POTJE); begin(1, null, 0, b && b.gid === g.gid ? b.gez : ''); }
        if (net.me() === 1 && z.N && !z.vraag) { z.vraag = true; stuur({ k: 'vraag' }); setTimeout(() => { z.vraag = false; }, 1500); }
        teken();
      },
      onChange() { teken(); }
    });
    /** Host: het bewaarde potje weer oppakken. */
    function herstel(g) { const b = g && g.fase === 'spel' ? lees(POTJE) : null, S = b && b.gid === g.gid ? K.laad(b.s) : null; if (!S) return false; z.G = g; begin(0, S, b.b, b.gez, b.stap); return true; }
    // bleef de verbinding staan terwijl de pagina opnieuw laadde, dan komt er geen "verbonden" meer
    setTimeout(() => { if (z.G || net.me() !== 0 || net.status !== 'connected') return; const g = net.load(); if (g && !herstel(g) && g.fase === 'kies') { z.G = g; teken(); } }, 0);
    const stuur = m => { if (NET && net.status === 'connected') NET.send({ t: 'kr', game: 'kroonrijk', gid: z.G && z.G.gid, m }); };
    if (NET) NET.on(ev => {
      if (ev.type !== 'message') return; let d; try { d = JSON.parse(ev.data); } catch (e) { return; }
      if (d.t !== 'kr' || d.game !== 'kroonrijk' || !d.m || !z.G || d.gid !== z.G.gid) return;
      if (d.m.k === 'volk') { if (net.me() === 0 && z.G.fase === 'kies' && R.VOLK[d.m.v] && d.m.v !== 'wild' && d.m.v !== z.G.volk[0]) { z.G.volk[1] = d.m.v; deel(); } return; }
      if (z.N) z.N.bericht(d.m);
    });
    function deel() { z.G.seq++; net.publish(z.G); teken(); }
    function stopSpel() { z.N = null; z.vraag = false; }
    const toon = (S, ik) => { z.inLobby = false; z.speelt = true; o.speel(S, ik); };
    function begin(ik, S, beurt, gez, stap) {
      z.N = window.KNet.maak({ ik, S, beurt, stap, stuur, fout: o.fout, opTik: o.opTik, gezien: () => (z.N && z.N.S ? z.N.S.gez.join('') : gez || ''), nieuw(st) { if (z.speelt) o.nieuw(st); else toon(st, ik); } });
      if (S) { K.kijker(S, ik, gez || ''); toon(S, ik); }
    }
    /** Af en toe bewaren: valt je telefoon uit, dan gaat het potje gewoon verder. */
    z.bewaar = () => { const N = z.N; if (!N || !N.S || !z.G) return; const d = { gid: z.G.gid, gez: N.S.gez.join('') }; if (N.ik === 0) { d.b = N.beurt; d.stap = N.stap; d.s = K.bewaar(N.S); } try { localStorage.setItem(POTJE, JSON.stringify(d)); } catch (e) { if (window.W2 && W2.stil) W2.stil(e, 'opslaan'); } };
    z.klaar = () => { if (z.G && z.G.fase !== 'uit') { z.G.fase = 'uit'; if (net.me() === 0) deel(); } try { localStorage.removeItem(POTJE); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); /* lukt dat niet: het oude potje wordt vanzelf overschreven */ } };
    z.ander = () => (z.G ? z.G.names[1 - net.me()] : '') || 'de ander';
    z.tempo = () => (z.G && z.G.cfg.tempo) || 1;
    z.status = () => (net.status !== 'connected' ? 'Verbinding met ' + z.ander() + ' kwijt' : z.N && z.N.pauze ? 'Pauze van ' + z.N.pauze : 'Wachten op ' + z.ander());
    z.verbonden = () => net.status === 'connected';
    z.pauze = () => { if (z.N) z.N.zetPauze(!z.N.pauze, naam()); };
    z.weer = () => net.reconnect();
    /** Weg uit het spel. De verbinding blijft staan, dan kun je meteen nog een keer. */
    z.nogEens = () => { z.verlaat(); stopSpel(); if (net.me() === 0) { const oud = z.G; z.G = leeg(oud.names[0], oud.names[1]); z.G.volk = oud.volk; z.G.cfg = oud.cfg; z.G.seq = oud.seq + 1; net.publish(z.G); } z.open(); };
    z.open = () => { z.inLobby = true; teken(); window.scrollTo(0, 0); };
    /** Terug naar het menu van Kroonrijk. */
    z.verlaat = () => { if (z.speelt) stopSpel(); z.speelt = false; };
    z.dicht = () => { z.inLobby = false; if (!z.N) net.stopSearching(); };
    const volkSeg = (p, mag) => `<div class="seg">${['hof', 'mol', 'zwart'].map(v => `<button ${mag && z.G.volk[1 - p] !== v ? 'data-a="s-volk" data-w="' + v + '"' : 'disabled'} class="${z.G.volk[p] === v ? 'aan' : ''}">${R.VOLK[v].e} ${R.VOLK[v].naam.replace(/^(De|Het) /, '')}</button>`).join('')}</div>`;
    const keus = (k, kop, l, mag) => `<div class="lab">${kop}</div><div class="seg">${l.map(([w, t]) => `<button ${mag ? `data-a="s-zet" data-k="${k}" data-w="${w}"` : 'disabled'} class="${String(z.G.cfg[k]) === String(w) ? 'aan' : ''}">${t}</button>`).join('')}</div>`;
    function teken() {
      if (!z.inLobby) return; const ik = net.me(), host = ik === 0, G = z.G, samen = net.status === 'connected' && G && (net.peerGame === 'kroonrijk' || !host);
      const actief = document.activeElement && document.activeElement.id === 'ng-name'; if (actief && net.status === 'idle') return;
      o.app.innerHTML = `<div class="wrap"><div><button class="back" data-a="s-terug">${o.terug} Kroonrijk</button></div><h2>Tegen elkaar</h2>${!samen ? '<p class="muted">Ieder op zijn eigen telefoon, allebei tegelijk. Je ziet alleen wat jouw mensen zien. Wie het slot van de ander verovert, wint.</p>' + net.lobbyHTML('') : G.fase === 'kies' || G.fase === 'uit' ? `
        <div class="blok"><b>${esc(G.names[ik])} (jij)</b>${volkSeg(ik, G.fase === 'kies')}<p class="uitleg">${R.VOLK[G.volk[ik]].plus} ${R.VOLK[G.volk[ik]].kracht.e} <b>${R.VOLK[G.volk[ik]].kracht.naam}</b> ${R.VOLK[G.volk[ik]].kracht.zin}.</p><b>${esc(G.names[1 - ik])}</b>${volkSeg(1 - ik, false)}</div>
        <div class="blok">${keus('maat', 'Kaart', Object.keys(L.MATEN).map(k => [k, L.MATEN[k].naam]), host)}${keus('land', 'Landschap', Object.keys(L.LAND).map(k => [k, L.LAND[k].e + ' ' + L.LAND[k].naam]), host)}${keus('weer', 'Dag, nacht en weer', [[true, '🌗 Aan'], [false, '☀️ Altijd dag']], host)}${keus('tempo', 'Snelheid', [[1, 'Rustig'], [1.5, 'Vlot'], [2, 'Snel']], host)}
        ${host ? '<button class="btn" data-a="s-begin">Beginnen</button>' : `<p class="uitleg">${esc(G.names[0])} kiest de kaart en tikt op Beginnen.</p>`}</div><button class="btn quiet" data-a="s-stop">Verbinding verbreken</button>` : '<p class="muted">Het spel wordt geladen…</p>'}</div>`;
    }
    const KNOP = {
      's-terug'() { z.dicht(); o.naarMenu(); }, 's-stop'() { stopSpel(); z.G = null; net.stop(); teken(); },
      's-volk'(b) { const v = b.dataset.w; z.G.volk[net.me()] = v; if (net.me() === 0) deel(); else { stuur({ k: 'volk', v }); teken(); } },
      's-zet'(b) { const k = b.dataset.k, w = b.dataset.w; z.G.cfg[k] = k === 'weer' ? w === 'true' : k === 'tempo' ? +w : w; deel(); },
      's-begin'() { const G = z.G; G.cfg.zaad = Math.floor(Math.random() * 1e9) + 1; G.fase = 'spel'; const S = L.maakNet(Object.assign({}, G.cfg, { volk: G.volk })); G.seq++; net.publish(G); begin(0, S, 0, ''); z.N.stuurAlles(); }
    };
    z.klik = b => { if (net.handleClick(b)) return true; const f = KNOP[b.dataset.a]; if (f) f(b); return !!f; };
    z.invoer = e => net.handleInput(e);
    z.bezig = () => { const g = net.load(); return !!(g && g.fase === 'spel' && lees(POTJE)) && g; };
    return z;
  };
})();
