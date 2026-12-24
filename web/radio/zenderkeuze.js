/* W2 Apps — welke zenders doen mee in Raad de hit en Jaarband? De muziek komt van echte radio, dus op een zender kan net
   reclame, nieuws of een praatje zijn. Zo'n zender rust dan een paar minuten en we proberen eerst de andere. */
(function (root) {
  'use strict';
  const Z = root.W2Zenders || (typeof require !== 'undefined' ? require('./zenders.js') : null);
  const VERKLAPT = ['jaren80', 'jaren90', 'top40'];   // de naam verraadt het jaar: in Jaarband alleen als je ze zelf aanzet
  const RUST = 4 * 60000;
  /** Zenders die kunnen. alles = in de app; in een browser alleen zenders die een lijst met "nu speelt" hebben. */
  const kan = (spel, alles) => Z.ZENDERS.filter(z => (z.raad || (spel === 'jaarband' && z.id === 'nl100')) && (alles || z.bron));
  /** De keuze van de speler (lijst met ids), of anders wat standaard aanstaat. Nooit leeg. */
  function gekozen(spel, alles, bewaard) {
    const k = kan(spel, alles).map(z => z.id), eigen = (bewaard || []).filter(id => k.includes(id));
    return eigen.length ? eigen : k.filter(id => spel !== 'jaarband' || !VERKLAPT.includes(id));
  }
  /** Om de beurt een andere zender; een zender zonder liedje rust even. */
  function maakRij(ids, rng) {
    rng = rng || Math.random;
    const rust = {}, laatst = {}; let teller = 0;
    return {
      enige: ids.length === 1,
      volgende(nu) {
        const vrij = ids.filter(id => !(rust[id] > nu)), l = (vrij.length ? vrij : ids).map(id => ({ id, r: vrij.length ? 0 : rust[id], b: laatst[id] || 0, x: rng() }));
        l.sort((a, b) => a.r - b.r || a.b - b.b || a.x - b.x);
        laatst[l[0].id] = ++teller;
        return l[0].id;
      },
      geenLiedje(id, nu) { rust[id] = nu + RUST; }
    };
  }
  /** Rond het hele uur is er het vaakst nieuws en reclame. */
  const rondHeelUur = d => d.getMinutes() >= 55 || d.getMinutes() < 6;
  const api = { VERKLAPT, RUST, kan, gekozen, maakRij, rondHeelUur };

  if (typeof module !== 'undefined') { module.exports = api; return; }
  const sleutel = spel => 'zenders-' + spel, app = () => root.W2.radio.app(), D = () => root.W2D;
  api.nu = spel => gekozen(spel, app(), D().get(sleutel(spel), []));
  api.naam = id => Z.ZENDERS[Z.plek(id)].naam;
  api.html = spel => {
    const aan = api.nu(spel);
    return `<h2>Welke zenders doen mee?</h2><div class="zk">${kan(spel, app()).map(z => `<button type="button" data-zk="${root.UI.esc(z.id)}" data-spel="${root.UI.esc(spel)}" aria-pressed="${aan.includes(z.id)}">${root.UI.esc(z.naam)}</button>`).join('')}</div>
      <p class="muted small" style="margin:0">De muziek is echte radio. Is er reclame, nieuws of een praatje, dan proberen we een andere zender; dat duurt soms even. Met drie of meer zenders wacht je het kortst.${spel === 'jaarband' ? ' Bij Jaren 80, Jaren 90 en Top 40 verklapt de naam het jaar al een beetje.' : ''}</p>`;
  };
  /** Tik op een zender. Geeft true als de knop hierbij hoorde. */
  api.klik = b => {
    if (!b.dataset.zk) return false;
    const spel = b.dataset.spel, l = api.nu(spel), id = b.dataset.zk, uit = l.includes(id);
    if (uit && l.length === 1) { root.UI.toast('Er moet minstens één zender meedoen.'); return true; }
    D().set(sleutel(spel), uit ? l.filter(x => x !== id) : l.concat(id)); b.setAttribute('aria-pressed', String(!uit));
    return true;
  };
  root.W2Zenderkeuze = api;
})(typeof window !== 'undefined' ? window : globalThis);
