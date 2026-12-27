/* W2 Apps — Bolwerk: wat er gebeurt als een vijand geraakt wordt (schade, afremmen, branden) en als hij sterft (goud, kills, splitsen).
   Hoort bij engine.js (laad dit ervóór); engine.js roept de functie hieronder aan met wat er nodig is en krijgt de functies terug. */
(function (root) {
  'use strict';
  // Uit engine.js (gezet door maak hieronder).
  let VIJANDEN, TORENS, afst2, maakVijand;
  const NAT_DUUR = 4;   // zo lang (s) blijft een vijand nat
  /** Een vijand wordt geraakt door toren t (met waarden st). */
  function treffer(S, e, st, t) {
    const V = VIJANDEN[e.v];
    if (!eersteKlap(S, e, st, t)) return;
    if (st.nat) { e.nat = Math.max(e.nat || 0, st.nat); e.natT = NAT_DUUR; }
    if (st.terug) terugslag(e, st, V);
    if (!V.ijsvast || st.baasTraag) vertraag(e, st, V);
    if (st.brandDps && (!V.vuurvast || st.gif)) steekAan(e, st, V, t);
  }
  /** Pantser tegenhouden of directe schade doen; false = de treffer stopt hier (afgeketst of de vijand is dood). */
  function eersteKlap(S, e, st, t) {
    const V = VIJANDEN[e.v];
    const pantserDicht = V.pantser && !st.pantser && st.soort === 'scherp';
    if (pantserDicht && !st.brandDps) { S.fx.push({ s: 'tink', x: e.x, y: e.y }); return false; }
    if (!pantserDicht && st.schade > 0) raakDirect(S, e, schadeVan(e, st, V), t.id, false, t);
    return e.hp > 0;
  }
  /** Directe schade van één treffer, met alle vermenigvuldigers van toren en vijand. */
  function schadeVan(e, st, V) {
    let s = st.schade + e.bros + (e.auraBros || 0);
    if (V.baas && st.baasx) s *= st.baasx;
    if (V.scherpHalf && st.soort === 'scherp' && !st.zwaar) s /= 2;   // zware schichten (Ballista) gaan door steen
    if (e.nat > 1 && st.soort !== 'water') s *= e.nat;   // natgemaakt door een Kraken: alle andere torens raken harder
    return s * extraSchade(st, V);
  }
  /** Dubbele schade: smelten tegen pantser, water tegen vuurvast; luchtschade tegen vliegers. */
  function extraSchade(st, V) {
    let x = 1;
    if (st.smelt && V.pantser) x *= 2;
    if (V.vuurvast && st.soort === 'water') x *= 2;
    if (V.vliegt && st.luchtx) x *= st.luchtx;
    return x;
  }
  /** Terugslaan (bliksem, griffioen) of terugsleuren (kraken); bazen en golems alleen met Maalstroom, en minder ver. */
  function terugslag(e, st, V) {
    const zwaar = V.baas || V.ijsvast;
    if (!zwaar || st.baasTerug) e.d = Math.max(0, e.d - st.terug * (zwaar ? 0.3 : 1));
  }
  /** Vertragen, bros maken en verdoven. */
  function vertraag(e, st, V) {
    if (st.traagF && st.traagF < 1) afremmen(e, st, V);
    if (st.verdoof && !V.ijsvast) e.verdoof = Math.max(e.verdoof, V.baas ? st.verdoof * 0.2 : st.verdoof);
  }
  /** Afremmen (bazen en golems minder) en eventueel bros maken. */
  function afremmen(e, st, V) {
    let f = st.traagF;
    if ((V.baas || V.ijsvast) && !st.baasTraag) f = 1 - (1 - f) * 0.5;
    if (V.baas && st.baasTraag) f = 1 - (1 - f) * 0.75;
    if (f <= e.traag || e.traagT <= 0) { e.traag = f; }
    e.traagT = Math.max(e.traagT, st.traagDuur || 1);
    if (st.bros) maakBros(e, st);
  }
  function maakBros(e, st) { e.bros = Math.max(e.bros, st.bros); e.brosT = Math.max(e.brosT, st.traagDuur || 1); }
  /** In brand steken (of vergiftigen). */
  function steekAan(e, st, V, t) {
    const dps = st.brandDps * (st.smelt && V.pantser ? 2 : 1);
    if (dps >= e.brand || e.brandT <= 0) { e.brand = dps; e.brandBron = t.id; }
    e.brandT = Math.max(e.brandT, st.brandDuur || 2);
  }
  function raakDirect(S, e, s, bronId, isBrand, t) {
    if (e.hp <= 0) return;
    const echt = Math.min(e.hp, s);
    e.hp -= s;
    const tw = t || S.torens.find(x => x.id === bronId);
    if (tw) tw.schade = (tw.schade || 0) + echt;
    if (e.hp <= 0.0001) { e.hp = 0; dood(S, e, tw); }
  }
  /** Goud voor een verslagen vijand: minder in late golven, meer met Goudjager of een Goudmijn-aura in de buurt. */
  function buit(S, e, t) {
    let g = VIJANDEN[e.v].geld * (S.golf > 60 ? 0.5 : S.golf > 40 ? 0.9 : 1);   // balans 19 dec: na golf 40 was 0,75
    if (t && t.st && t.st.goudKill) g += t.st.goudKill;
    let ga = 0; for (const a of S.torens) if (a.st && a.st.goudAura && afst2(a.x, a.y, e.x, e.y) <= a.st.bereik * a.st.bereik) ga = Math.max(ga, a.st.goudAura);
    return g + ga;
  }
  function telKill(S, t) {
    S.kills = S.kills || {}; S.kills[t.soort] = (S.kills[t.soort] || 0) + 1; t.kills = (t.kills || 0) + 1;
  }
  function dood(S, e, t) {
    const V = VIJANDEN[e.v];
    const g = buit(S, e, t);
    if (t && TORENS[t.soort]) telKill(S, t);
    S.geld += Math.round(g * 10) / 10;
    S.gedood++;
    if (V.baas) S.fx.push({ s: 'boem', x: e.x, y: e.y, r: 60 });
    if (V.splits) {
      for (let i = 0; i < V.splits[1]; i++) {
        const k = maakVijand(S, V.splits[0], e.pad, Math.max(0, e.d - 6 - i * 10));
        k.traag = e.traag; k.traagT = e.traagT * 0.5;
      }
    }
  }
  /** b = { VIJANDEN, TORENS, afst2, maakVijand } uit engine.js. */
  function maak(b) {
    ({ VIJANDEN, TORENS, afst2, maakVijand } = b);
    return { treffer, raakDirect };
  }
  if (typeof module === 'object' && module.exports) module.exports = maak;
  if (typeof window !== 'undefined') root.BolwerkTreffer = maak;
})(typeof window !== 'undefined' ? window : globalThis);
