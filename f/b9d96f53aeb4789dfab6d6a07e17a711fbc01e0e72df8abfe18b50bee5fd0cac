/* ARTIS-speurtocht: rekenwerk zonder scherm (afvinken, verzamelboek, punten, badges). Getest in tests/artis.test.js.
   Staat S: { gezien: { dierId: ['JJJJ-MM-DD', ...] }, eigen: [{ id, naam, emoji, gebied, zaal, bijzonder, datum }], badges: { badgeId: datum } } */
(function (root) {
  'use strict';
  const DATA = root.ARTIS_DATA || (typeof require !== 'undefined' ? require('./dieren.js') : null);
  const { GEBIEDEN, DIEREN, BIJZONDER } = DATA;
  const KLASSEN = { zoogdier: 'Zoogdieren', vogel: 'Vogels', reptiel: 'Reptielen', amfibie: 'Kikkers en salamanders', vis: 'Vissen', ongewerveld: 'Kriebelbeesten en zeediertjes' };
  const EIGEN_P = 5, EIGEN_BIJZONDER_P = 25, BADGE_P = 20;

  const pad = n => String(n).padStart(2, '0');
  const vandaag = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const gebied = id => GEBIEDEN.find(g => g.id === id);

  function leeg() { return { gezien: {}, eigen: [], badges: {} }; }
  function norm(S) {
    S = S && typeof S === 'object' ? S : {};
    if (!S.gezien || typeof S.gezien !== 'object') S.gezien = {};
    if (!Array.isArray(S.eigen)) S.eigen = [];
    if (!S.badges || typeof S.badges !== 'object') S.badges = {};
    return S;
  }

  const actief = (b, dag) => b.van <= dag && dag <= b.tot;
  const bijzonderDier = b => Object.assign({}, b, { bijzonder: true });
  const eigenDier = e => ({ id: e.id, gebied: e.gebied, zaal: e.zaal || null, naam: e.naam, emoji: e.emoji || '✨', k: e.k || 'eigen',
    feit: e.bijzonder ? 'Een bijzondere vondst van jullie zelf!' : 'Zelf ontdekt en toegevoegd.', p: e.bijzonder ? EIGEN_BIJZONDER_P : EIGEN_P, eigen: true, bijzonder: !!e.bijzonder, soort: e.bijzonder ? 'jong' : '' });

  // Wat je nu in het park kunt afstrepen: de vaste dieren, bijzondere dieren die nu te vinden zijn (of die je al had), en je eigen vondsten.
  function dieren(S, dag) {
    S = norm(S); dag = dag || vandaag();
    const lijst = DIEREN.slice();
    BIJZONDER.forEach(b => { if (actief(b, dag) || (S.gezien[b.id] || []).length) lijst.push(bijzonderDier(b)); });
    S.eigen.forEach(e => lijst.push(eigenDier(e)));
    return lijst;
  }
  const dier = (S, id, dag) => dieren(S, dag).find(d => d.id === id);
  const isGezien = (S, id) => ((norm(S).gezien[id]) || []).length > 0;
  const vandaagGezien = (S, id, dag) => ((norm(S).gezien[id]) || []).includes(dag || vandaag());

  function vink(S, id, dag) {
    S = norm(S); dag = dag || vandaag();
    const l = S.gezien[id] || (S.gezien[id] = []);
    if (!l.includes(dag)) l.push(dag);
    l.sort();
    return S;
  }
  // Wegvinken haalt alleen het vinkje van deze dag weg; eerdere bezoeken blijven in het verzamelboek.
  function ontvink(S, id, dag) {
    S = norm(S); dag = dag || vandaag();
    const l = (S.gezien[id] || []).filter(x => x !== dag);
    if (l.length) S.gezien[id] = l; else delete S.gezien[id];
    return S;
  }
  function voegToe(S, v, dag) {
    S = norm(S); dag = dag || vandaag();
    const naam = String(v.naam || '').trim().slice(0, 40);
    if (!naam || !gebied(v.gebied)) return null;
    const id = 'e-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    S.eigen.push({ id, naam, emoji: v.emoji || '✨', gebied: v.gebied, zaal: v.zaal || null, bijzonder: !!v.bijzonder, k: v.k || 'eigen', datum: dag });
    vink(S, id, dag);
    return id;
  }
  function verwijderEigen(S, id) { S = norm(S); S.eigen = S.eigen.filter(e => e.id !== id); delete S.gezien[id]; return S; }

  const bezoeken = S => { const s = new Set(); Object.values(norm(S).gezien).forEach(l => l.forEach(d => s.add(d))); return [...s].sort(); };

  // Voortgang telt alleen de vaste dieren; bijzondere en eigen vondsten zijn extra.
  function stand(S, dag) {
    S = norm(S); dag = dag || vandaag();
    const alle = dieren(S, dag);
    const vast = DIEREN;
    const gezienVast = vast.filter(d => isGezien(S, d.id)).length;
    const verzameld = alle.filter(d => isGezien(S, d.id));
    const perGebied = {};
    GEBIEDEN.forEach(g => {
      const v = vast.filter(d => d.gebied === g.id);
      perGebied[g.id] = { gezien: v.filter(d => isGezien(S, d.id)).length, totaal: v.length,
        bijzonderNu: BIJZONDER.filter(b => b.gebied === g.id && actief(b, dag) && !isGezien(S, b.id)).length,
        vandaag: alle.filter(d => d.gebied === g.id && vandaagGezien(S, d.id, dag)).length };
    });
    const badges = Object.keys(S.badges).length;
    const punten = verzameld.reduce((s, d) => s + (d.p || 0), 0) + badges * BADGE_P;
    const vandaagL = alle.filter(d => vandaagGezien(S, d.id, dag));
    return { gezien: gezienVast, totaal: vast.length, verzameld: verzameld.length, punten, perGebied, bezoeken: bezoeken(S).length,
      vandaag: { dieren: vandaagL.length, punten: vandaagL.reduce((s, d) => s + (d.p || 0), 0) } };
  }

  // Badges: elk gebied compleet, per diergroep, aantallen, bezoeken en bijzondere vondsten.
  function badgeLijst() {
    const l = [
      { id: 'eerste', emoji: '🎟️', naam: 'Op pad!', uitleg: 'Je eerste dier gevonden', test: c => c.verzameld >= 1 },
      { id: 'tien', emoji: '🔟', naam: 'Tien op een rij', uitleg: '10 dieren gevonden', test: c => c.verzameld >= 10 },
      { id: 'kwart', emoji: '🥉', naam: 'Speurneus', uitleg: '25 dieren gevonden', test: c => c.verzameld >= 25 },
      { id: 'vijftig', emoji: '🥈', naam: 'Dierenkenner', uitleg: '50 dieren gevonden', test: c => c.verzameld >= 50 },
      { id: 'alles', emoji: '🏆', naam: 'Heel ARTIS!', uitleg: 'Alle vaste dieren gevonden', test: c => c.gezien >= c.totaal },
      { id: 'bezoek3', emoji: '🗓️', naam: 'Vaste gast', uitleg: '3 keer naar ARTIS', test: c => c.bezoeken >= 3 },
      { id: 'bezoek10', emoji: '👑', naam: 'ARTIS-kind', uitleg: '10 keer naar ARTIS', test: c => c.bezoeken >= 10 },
      { id: 'bijzonder', emoji: '🌟', naam: 'Bijzondere vondst', uitleg: 'Een dier gevonden dat er maar even is', test: c => c.bijzonder >= 1 },
      { id: 'lastig', emoji: '🔍', naam: 'Haviksoog', uitleg: '5 lastig te vinden dieren', test: c => c.lastig >= 5 },
      { id: 'dag15', emoji: '⚡', naam: 'Topdag', uitleg: '15 dieren op één dag', test: c => c.besteDag >= 15 }
    ];
    Object.keys(KLASSEN).forEach(k => l.push({ id: 'klasse-' + k, emoji: { zoogdier: '🐾', vogel: '🪶', reptiel: '🦎', amfibie: '🐸', vis: '🐟', ongewerveld: '🐚' }[k],
      naam: 'Alle ' + KLASSEN[k].toLowerCase(), uitleg: 'Alle ' + KLASSEN[k].toLowerCase() + ' gevonden', test: c => c.klasse[k].g >= c.klasse[k].t }));
    GEBIEDEN.forEach(g => l.push({ id: 'gebied-' + g.id, emoji: g.emoji, naam: g.naam + ' compleet', uitleg: 'Alles gevonden bij ' + g.lang, gebied: g.id,
      test: c => c.perGebied[g.id].totaal > 0 && c.perGebied[g.id].gezien >= c.perGebied[g.id].totaal }));
    return l;
  }
  const BADGES = badgeLijst();

  function cijfers(S, dag) {
    const st = stand(S, dag);
    const klasse = {};
    Object.keys(KLASSEN).forEach(k => { const v = DIEREN.filter(d => d.k === k); klasse[k] = { g: v.filter(d => isGezien(S, d.id)).length, t: v.length }; });
    const perDag = {};
    Object.values(norm(S).gezien).forEach(l => l.forEach(d => { perDag[d] = (perDag[d] || 0) + 1; }));
    const alle = dieren(S, dag);
    return Object.assign(st, { klasse, besteDag: Math.max(0, ...Object.values(perDag)),
      bijzonder: alle.filter(d => d.bijzonder && isGezien(S, d.id)).length,
      lastig: alle.filter(d => d.lastig && isGezien(S, d.id)).length });
  }

  // Werkt de behaalde badges bij en geeft de nieuwe terug (een badge blijft, ook als je later iets wegvinkt).
  function checkBadges(S, dag) {
    S = norm(S); dag = dag || vandaag();
    const c = cijfers(S, dag);
    const nieuw = [];
    BADGES.forEach(b => { if (!S.badges[b.id] && b.test(c)) { S.badges[b.id] = dag; nieuw.push(b); } });
    return nieuw;
  }

  function dagenTot(b, dag) { const a = new Date((dag || vandaag()) + 'T12:00:00'), z = new Date(b.tot + 'T12:00:00'); return Math.round((z - a) / 864e5); }
  const bijzonderNu = (S, dag) => BIJZONDER.filter(b => actief(b, dag || vandaag())).map(bijzonderDier);

  const api = { GEBIEDEN, DIEREN, BIJZONDER, KLASSEN, BADGES, BADGE_P, vandaag, gebied, leeg, norm, dieren, dier, isGezien, vandaagGezien,
    vink, ontvink, voegToe, verwijderEigen, bezoeken, stand, cijfers, checkBadges, dagenTot, bijzonderNu, actief };
  root.ARTIS = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
