/* W2 Apps — doorstroom: wat je in het ene onderdeel ziet of invult, komt vanzelf in het andere terecht.

   nodig(S, wensen, vandaag) zet dingen die een onderdeel binnenkort nodig heeft op jullie eerste boodschappenlijst.
   Een wens = { key, tekst, reden, van (onderdeel), cat, lijkt: RegExp }. De stand per wens staat bij de lijst zelf
   (veld `stroom`, gedeeld met de ander), zodat er nooit iets dubbel of steeds opnieuw op komt:
     geen stand → nog nooit gezet, of iemand zei "is op"  → komt op de lijst (tenzij het in de Voorraadkast staat)
     'lijst'    → staat erop
     'huis'     → afgevinkt, weggehaald of "niet nodig": blijft eraf tot iemand "is op" kiest (isOp)
   Het item krijgt een vaste id, dus twee telefoons tegelijk maken samen maar één regel.

   Alleen gedeelde onderdelen gebruiken dit. Iets uit Persoonlijk mag hier nooit doorheen.
   Laden na samen/sync.js en samen/boodschappen.js. In Node (tests) via require. */
(function (root) {
  'use strict';
  const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function vasteId(key) {
    let h1 = 5381, h2 = 52711;
    for (let i = 0; i < key.length; i++) { const c = key.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; }
    return 'st' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }
  const open = i => !!i && !i.ok && i.status !== 'nietnodig';
  const inKast = (voorraad, w) => (voorraad || []).some(it => it && it.aantal > 0 && w.lijkt.test(N(it.naam)));

  /** Wat er moet gebeuren (zonder iets te veranderen): { stroom: nieuwe standen, items: [{id, item}], nodig: [ids] }. */
  function plan(lijst, items, wensen, voorraad, vandaag) {
    const stroom = Object.assign({}, lijst.stroom), uit = { stroom, items: [], nodig: [], anders: false };
    const zet = (key, st) => { stroom[key] = Object.assign({ d: vandaag }, st); uit.anders = true; };
    // Wat op de lijst stond en nu afgevinkt of weg is, is geregeld. Ook als niemand er nu om vraagt.
    Object.entries(stroom).forEach(([key, st]) => { if (st && st.s === 'lijst' && !open(items[st.i])) zet(key, { s: 'huis' }); });
    for (const w of wensen) {
      if (stroom[w.key] || inKast(voorraad, w)) continue;
      const al = Object.entries(items).find(([, i]) => i.lijst === lijst.id && open(i) && w.lijkt.test(N(i.tekst)));
      const id = al ? al[0] : vasteId(lijst.id + '|' + w.key + '|' + vandaag);
      if (!al) uit.items.push({ id, item: { lijst: lijst.id, tekst: w.tekst, aantal: '', cat: w.cat || 'overig', ok: false, status: 'nodig', reden: w.reden, van: w.van } });
      else if (al[1].status && al[1].status !== 'nodig') uit.nodig.push(id);   // stond er als voorstel: nu echt nodig
      zet(w.key, { s: 'lijst', i: id });
    }
    return uit;
  }

  const lijstVan = S => {
    const l = Object.entries((S.data || {}).lijsten || {}).map(([id, x]) => Object.assign({}, x, { id })).filter(x => x.soort === 'boodschappen');
    return l.sort((a, b) => (a.pos || 0) - (b.pos || 0) || (a.gemaakt || 0) - (b.gemaakt || 0))[0] || null;
  };
  const kast = S => Object.values((S.data || {}).voorraad || {}).map(x => x && x.o).filter(Boolean);
  // Pas doen als de volledige stand van de ander binnen is: anders lijkt iets weg dat gewoon nog onderweg is.
  const klaar = S => !!(S && S.cfg && !S.slot && S.status && S.status.synced);

  /** Eerst de regel, dan pas de stand: anders ziet de andere telefoon even een stand zonder regel. */
  function uitvoeren(S, lijst, p) {
    p.nodig.forEach(id => S.update('items', id, { status: 'nodig' }));
    p.items.forEach(x => S.put('items', x.id, Object.assign({ door: S.cfg.me.id, gemaakt: Date.now() }, x.item)));
    S.update('lijsten', lijst, { stroom: p.stroom });
  }

  /** Zet wat nodig is op de boodschappenlijst. Geeft de teksten die er nu bij kwamen. */
  function nodig(S, wensen, vandaag) {
    const l = klaar(S) ? lijstVan(S) : null;
    if (!l) return [];
    const p = plan(l, S.data.items, wensen, kast(S), vandaag);
    if (!p.anders) return [];
    uitvoeren(S, l.id, p);
    return p.items.map(x => x.item.tekst);
  }
  /** De stand van een wens voor op het scherm: '' | 'lijst' | 'huis', en de naam van de lijst. */
  function stand(S, key) {
    const l = S && S.cfg ? lijstVan(S) : null, st = l && l.stroom && l.stroom[key];
    return { lijst: l ? l.naam : '', id: l ? l.id : '', s: st ? st.s : '' };
  }
  /** "Is op": meteen (weer) op de lijst, ook als hij nu nog niet aan de beurt is. */
  function isOp(S, wens, vandaag) {
    const l = klaar(S) ? lijstVan(S) : null;
    if (!l) return false;
    const stroom = Object.assign({}, l.stroom); delete stroom[wens.key];
    const p = plan(Object.assign({}, l, { stroom }), S.data.items, [wens], [], vandaag);
    // Dezelfde dag nog eens: de oude regel is al afgevinkt en krijgt dezelfde id; dan komt hij gewoon weer open te staan.
    uitvoeren(S, l.id, p);
    return true;
  }

  // ---------------------------------------------------------------- iets is op (bier, wijn, sterke drank)
  const leegId = (lijst, x, vandaag) => vasteId([lijst, 'leeg', N(x.tekst), vandaag].join('|'));
  const zelfde = (i, lijst, tekst) => i.lijst === lijst && open(i) && N(i.tekst) === N(tekst);
  /** Het laatste flesje is op: als voorstel op de boodschappenlijst (💡 Nodig of Niet nodig). `stand` is de keuze uit de Voorraadkast:
      'altijd' = meteen echt op de lijst, 'nooit' = niets doen. Geeft '' (niets), 'voorstel' of 'nodig'. */
  function isLeeg(S, x, stand, vandaag) {
    const l = S && S.cfg && !S.slot && stand !== 'nooit' ? lijstVan(S) : null;
    if (!l || !String(x.tekst || '').trim() || Object.values(S.data.items).some(i => zelfde(i, l.id, x.tekst))) return '';
    const status = stand === 'altijd' ? 'nodig' : 'potentieel';
    S.put('items', leegId(l.id, x, vandaag), { lijst: l.id, tekst: x.tekst, aantal: '', cat: 'drinken', ok: false, status, reden: x.reden || 'Laatste fles is op', van: x.van, door: S.cfg.me.id, gemaakt: Date.now() });
    return status === 'nodig' ? 'nodig' : 'voorstel';
  }
  /** Toch niet op (− per ongeluk): het voorstel van vandaag weer weghalen, als er nog niets mee gedaan is. */
  function tochNietLeeg(S, x, vandaag) {
    const l = S && S.cfg && !S.slot ? lijstVan(S) : null; if (!l) return;
    const id = leegId(l.id, x, vandaag), i = S.data.items[id];
    if (i && !i.ok && i.status === 'potentieel') S.del('items', id);
  }

  const api = { isLeeg, tochNietLeeg, plan, nodig, stand, isOp, vasteId, N };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2Stroom = api;
})(typeof window !== 'undefined' ? window : globalThis);
