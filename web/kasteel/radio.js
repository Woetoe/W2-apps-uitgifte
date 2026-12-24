/* W2 Apps — Royal Lounge Castle: een echte zender op de jukebox van je kamer, en de feestzender op vrijdagavond.
   In de app speelt de radiodienst (kort = hoort bij deze plek, dus uit als je weggaat); in een browser een gewone speler
   op deze pagina. Heeft iemand zelf de radio al aan, dan gaat die voor. */
(function (root) {
  'use strict';
  const Z = root.W2Zenders;
  /** Welke zender klinkt er in deze zaal? null = de eigen deuntjes. */
  function zenderVoor(zaal, kamer, W) {
    if (!Z) return null;
    if (zaal === 'troon') return W.feestNu() ? Z.ZENDERS[Z.plek('feest')] : null;
    if (!String(zaal).startsWith('k-') || !(W.neergezet(kamer || {}, 'jukebox') > 0)) return null;
    return Z.vanJuke((kamer || {}).j);
  }
  function maak(opnieuw) {
    const R = root.W2 && root.W2.radio;
    let nu = '', mis = '', los = null, begon = 0;
    const stil = () => { nu = ''; if (los) { los.pause(); los.removeAttribute('src'); los.load(); los = null; } else if (R && R.app() && R.stand().kort) R.doe('stop'); };
    if (root.W2 && root.W2.net) root.W2.net.on(ev => {
      if (ev.type !== 'radio') return;
      const st = R.stand();
      if (st.s === 'fout' && nu) { mis = nu; nu = ''; }          // zender doet het niet: dan maar een deuntje
      if (st.s === 'uit' && Date.now() - begon > 3000) { if (nu && st.reden !== 'wifi') mis = nu; nu = ''; }   // zelf uitgezet: niet meteen weer aan
      if (st.s !== 'laadt') opnieuw();
    });
    root.addEventListener('pagehide', stil);
    return {
      /** Zet de zender van deze zaal op (of uit). true = er klinkt radio, dus geen deuntje erbij. */
      zet(z) {
        const st = R ? R.stand() : { s: 'uit' };
        if (['speelt', 'laadt', 'pauze'].includes(st.s) && !st.kort) { stil(); return st.s !== 'pauze'; }
        if (!z) { mis = ''; stil(); return false; }
        if (z.id === nu) return true;
        if (z.id === mis) return false;
        begon = Date.now();
        if (R && R.app()) { if (R.start({ zenders: [{ id: z.id, naam: z.naam, url: z.url }], i: 0, kort: true }) !== 'ok') { mis = z.id; return false; } nu = z.id; return true; }
        const c = root.navigator.connection;
        if (!root.W2WEB || (c && c.type === 'cellular')) return false;
        stil();
        los = new root.Audio(z.url); los.volume = .6; nu = z.id;
        const p = los.play(), id = z.id;
        if (p) p.catch(() => { if (nu === id) { mis = id; stil(); opnieuw(); } });
        return true;
      },
      /** Opnieuw proberen, bijvoorbeeld na een tik of een andere keuze op de jukebox. */
      vergeet() { mis = ''; }
    };
  }
  root.W2KasteelRadio = { zenderVoor, maak };
  if (typeof module !== 'undefined') module.exports = root.W2KasteelRadio;
})(typeof window !== 'undefined' ? window : globalThis);
