/* W2 Apps — Royal Lounge Castle: de haakjes van de uitbreiding die veel beslissen (uit meer.js; wordt ervóór geladen).
   Binnenkomen in een zaal, op een meubel tikken en op een platte tegel tikken. meer.js geeft met hk de gedeelde stand mee. */
(function (root) {
  'use strict';
  /** Eenmalige meldingen over iets nieuws in het kasteel, als je voor het eerst in een zaal komt. */
  function nieuwMeldingen(hk, id) {
    const { bewaarInstel, instel, toast } = hk;
    if (!instel.intro) return;
    if (id === 'hal' && !hk.naarWim && !instel.dorpNieuw) {
      instel.dorpNieuw = 1; bewaarInstel();
      setTimeout(() => toast('🏘️ Nieuw: het dorp! Iedereen heeft een eigen huis, en jij bepaalt hoe het jouwe eruitziet. Ga door de groene poort Naar het dorp.', 6000), 2500);
    }
    if (id === 'hal' && !hk.naarWim && !instel.wimNieuw && root.W2Weer) {
      instel.wimNieuw = 1; bewaarInstel();
      setTimeout(() => toast('🌦️ Nieuw: Weerman Wim staat in de Grote Hal. Tik op hem en hij vertelt het weer!', 5000), 1500);
    }
    if ((id === 'hal' || id === 'kerker') && instel.schuiverNieuw && !instel.arcadeNieuw) {
      instel.arcadeNieuw = 1; bewaarInstel();
      setTimeout(() => toast('🕹️ Nieuw in de kelder: de Arcadehal! Achter de Kerker staat een kast per Retrokelder-spel.', 5000), id === 'hal' ? 9000 : 1500);
    }
    if ((id === 'hal' || id === 'kerker' || id === 'arcade') && instel.arcadeNieuw && !instel.duelNieuw) {
      instel.duelNieuw = 1; bewaarInstel();
      setTimeout(() => toast('🏒 Nieuw in de Arcadehal: acht duelkasten. Ga zitten en speel tegen elkaar!', 5000), id === 'hal' ? 6000 : 1500);
    }
    if ((id === 'hal' || id === 'taverne') && !instel.schuiverNieuw) {
      instel.schuiverNieuw = 1; bewaarInstel();
      setTimeout(() => toast('👑 Nieuw in de Taverne: de Kroonschuiver! Elke kroon die je eraf duwt is een kasteelpunt.', 5000), id === 'hal' ? 7500 : 1500);
    }
  }
  /** De haakjes voor app.js die veel beslissen (binnenkomen, op een meubel of tegel tikken); hk geeft de gedeelde stand mee. */
  const HAAK = {
    /** Net binnen in een zaal. */
    binnen(hk, id) {
      const { bewaarInstel, ctx, feestCheck, instel, kamerOpstaan, kamerTafelVolg, KL, L, lobbyBijwerken, lobbyVolg, muziekBij, ok, opstaan, S, T, W, weerBlad, weerInZaal } = hk;
      const tafels = id === 'speelzaal' || id === 'arcade';
      lobbyVolg(tafels);
      const kmr = String(id || '').startsWith('k-') ? String(id).slice(2) : null;
      if (KL.mijn && KL.kamer !== kmr) kamerOpstaan(true);
      kamerTafelVolg(ok(kmr) ? kmr : null);
      if (L.mijn && id !== W.lobbyZaal(L.mijn)) opstaan(true);
      T.labelsWeg();
      if (tafels) lobbyBijwerken();
      muziekBij();
      feestCheck();
      weerInZaal(id);
      if (id === 'taverne') { const ks = S.zaal && S.zaal.meubels.find(m => m.i === 'kroonschuiver'); if (ks) T.label(ks.slot, '👑 Kroonschuiver'); }
      nieuwMeldingen(hk, id);
      if (hk.naarWim && id === 'hal') {
        hk.naarWim = false; instel.wimNieuw = 1; bewaarInstel();
        try { history.replaceState(null, '', location.pathname); } catch (e) { /* vreemde adresregel: overslaan */ }
        const wim = S.zaal && S.zaal.meubels.find(m => m.i === 'weerman');
        if (wim) setTimeout(() => ctx.loopNaast(wim, weerBlad), 600);
      }
    },
    /** Tik op een meubel: true = afgehandeld. */
    meubel(hk, m) {
      const { appBlad, arcComputerBlad, arcKastBlad, badgeBlad, ctx, instel, ik, jukeboxBlad, kamerTafelBlad, liftBlad, lobbyBlad, S, toast, uitzichtBlad, W, weerBlad, weetjeBlad } = hk;
      const x = m.extra || {}, zaal = S.zaalId || '', eig = zaal.startsWith('k-') ? zaal.slice(2) : null;
      if (x.lobby) { ctx.loopNaast(m, () => lobbyBlad(x.lobby)); return true; }
      if (m.i === 'lift') { ctx.loopNaast(m, () => liftBlad(true)); return true; }
      if (x.actie === 'weetje' || x.thema) { ctx.loopNaast(m, weetjeBlad); return true; }
      if (x.actie === 'rang') { ctx.loopNaast(m, () => ctx.rangBlad(instel.rangTab || 'rijk')); return true; }
      if (x.actie === 'arcade' && x.spel) { ctx.loopNaast(m, () => arcKastBlad(x.spel)); return true; }
      if (x.actie === 'arcrang') { ctx.loopNaast(m, () => arcComputerBlad({ i: 'arcade' }, null)); return true; }
      if (m.i === 'retrocomputer' || m.i === 'arcade') { ctx.loopNaast(m, () => arcComputerBlad(m, eig)); return true; }
      if (x.actie === 'badges') { ctx.loopNaast(m, () => badgeBlad(ik.id)); return true; }
      if (x.actie === 'uitzicht') { ctx.loopNaast(m, uitzichtBlad); return true; }
      if (x.actie === 'weer' || m.i === 'weerman') { ctx.loopNaast(m, weerBlad); return true; }
      if (x.actie === 'schuiver' || m.i === 'kroonschuiver') { ctx.loopNaast(m, () => { ctx.verlaat(); location.href = '../schuiver/index.html?van=kasteel'; }); return true; }
      if (m.i === 'discobal') { toast('🪩 Feest! Potjes tellen vanavond dubbel.'); return true; }
      if (m.i === 'jukebox') { ctx.loopNaast(m, jukeboxBlad); return true; }
      if (W.CAT[m.i] && W.KAMERSPEL[W.CAT[m.i].app] && eig) { ctx.loopNaast(m, () => kamerTafelBlad(m, eig)); return true; }
      if (W.CAT[m.i] && W.CAT[m.i].app && !W.CAT[m.i].ook) { ctx.loopNaast(m, () => appBlad(m, eig)); return true; }
      if (m.i === 'ezel') { ctx.loopNaast(m, () => appBlad(m, eig)); return true; }
      return false;
    },
    /** Tik op een platte tegel (bv. een judomat). */
    plat(hk, p) {
      const { appBlad, ik, judoBlad, S, W } = hk;
      const zaal = S.zaalId || '', eig = zaal.startsWith('k-') ? zaal.slice(2) : null;
      if (p.i === 'judomat') { judoBlad(eig || ik.id); return true; }
      const c = W.CAT[p.i];
      if (c && c.app && !c.ook) { appBlad(p, eig); return true; }
      return false;
    }
  };
  root.W2KasteelHaak = HAAK;
})(typeof window !== 'undefined' ? window : globalThis);
