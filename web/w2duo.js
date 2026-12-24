/* W2 Apps — spellen voor twee telefoons waarbij één telefoon de stand bijhoudt (Biljart en Ontsnap uit het kasteel).
   Bovenop W2NetGame: die regelt de verbinding en de lobby. Hier: de host (speler 0) past elke actie toe en stuurt de stand,
   de ander stuurt alleen acties. Zo kunnen ze allebei tegelijk iets doen zonder elkaars werk te overschrijven.

   const D = W2Duo('biljart', { sleutel, nieuw(namen) → stand, bezig(stand), actie(stand, speler, a) → true als er iets veranderde,
                                stand(stand, vorige), teken(), ander(stand, bericht) })
   D.net (W2NetGame) · D.ik() · D.doe(a) · D.stand · D.deel() · D.opnieuw() · D.weg() · D.los(m) (iets sturen zonder het te bewaren) */
(function () {
  'use strict';
  window.W2Duo = function (spel, o) {
    const NET = window.W2 && W2.net, D = { stand: null };
    const zet = s => { const vorige = D.stand && D.stand.gid === s.gid ? D.stand : null; D.stand = s; o.stand(s, vorige); };
    const vers = namen => Object.assign(o.nieuw(namen), { gid: spel + Date.now().toString(36), seq: 1, namen });
    const net = D.net = window.W2NetGame(spel, {
      storageKey: o.sleutel, inProgress: s => !!s && !!s.namen && o.bezig(s),
      startHost(oud, ander, mijn) {
        const s = oud && oud.namen && o.bezig(oud) && oud.namen[1] === ander ? oud : vers([mijn, ander]);
        s.seq++; zet(s); return s;
      },
      onState(s) { if (s && s.namen) zet(s); },
      onChange() { o.teken(); }
    });
    // stond de verbinding al open toen de pagina laadde, dan komt er geen "verbonden" meer
    setTimeout(() => { if (D.stand || net.status !== 'connected') return; const s = net.load(); if (s && s.namen && o.bezig(s)) zet(s); }, 0);
    D.ik = () => net.me();
    D.verbonden = () => net.status === 'connected';
    D.ander = () => (D.stand ? D.stand.namen[1 - net.me()] : net.peer) || 'de ander';
    D.deel = () => { D.stand.seq++; net.publish(D.stand); };
    function pas(p, a) { if (!D.stand || !o.actie(D.stand, p, a)) return; const s = D.stand; s.seq++; net.publish(s); o.stand(s, s); }
    D.doe = a => { if (!D.stand) return; if (net.me() === 0) pas(0, a); else NET.send({ t: 'duo', game: spel, gid: D.stand.gid, a }); };
    D.los = m => { if (D.verbonden() && D.stand) NET.send({ t: 'duo-los', game: spel, gid: D.stand.gid, m }); };
    D.opnieuw = () => { if (net.me() === 0 && D.stand) { const s = vers(D.stand.namen); zet(s); net.publish(s); } else D.doe({ k: 'opnieuw' }); };
    D.weg = () => { if (D.verbonden() || net.status !== 'idle') net.stop(); D.stand = null; };
    if (NET) NET.on(ev => {
      if (ev.type !== 'message') return; let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || m.game !== spel || !D.stand || m.gid !== D.stand.gid) return;
      if (m.t === 'duo-los') { if (o.ander) o.ander(D.stand, m.m); return; }
      if (m.t !== 'duo' || net.me() !== 0 || !m.a) return;
      if (m.a.k === 'opnieuw') { if (!o.bezig(D.stand)) D.opnieuw(); return; }
      pas(1, m.a);
    });
    return D;
  };
})();
