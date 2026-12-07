/* Wereldprik — in welk land klikte je, en is dat het goede land?
   window.WPLandwijzer.maak(() => features) geeft { landBij, doelVan, beoordeel, randVan }.
   Laden ná geo.js en engine.js. Getest in tests/wereldprik-land.test.js (alle plekken, met de echte kaart). */
(function (root) {
  'use strict';
  function maak(features) {
    const G = root.WPGEO, E = root.WEPR;
    // Fijne kaart (1:50m) als die er is, anders de grove. Punten vlak naast de kust (havensteden, eilandjes) tellen bij het dichtstbijzijnde land.
    const RANDEN = new WeakMap();
    function randVan(f) { let b = RANDEN.get(f); if (!b) { b = G.geoBounds(f); RANDEN.set(f, b); } return b; }
    function inRand(b, lon, lat, marge) {
      if (lat < b[0][1] - marge || lat > b[1][1] + marge) return false;
      const w = b[0][0], o = b[1][0];
      if (w <= o) return lon >= w - marge && lon <= o + marge;
      return lon >= w - marge || lon <= o + marge;           // over de datumgrens
    }
    function landBij(pt, kust) {
      const fs = features();
      for (const f of fs) if (inRand(randVan(f), pt.lon, pt.lat, 0.01) && G.geoContains(f, [pt.lon, pt.lat])) return { f, naam: E.landNaam(f.properties.n), zee: false };
      let best = null, bd = Infinity;
      const marge = Math.min(20, 3 / Math.max(0.2, Math.cos(pt.lat * Math.PI / 180)));
      for (const f of fs) {
        if (!inRand(randVan(f), pt.lon, pt.lat, marge)) continue;
        const d = E.afstandTotRand(pt, f.geometry); if (d < bd) { bd = d; best = f; }
      }
      if (best && bd <= kust) return { f: best, naam: E.landNaam(best.properties.n), zee: false, kust: true };
      return { f: null, naam: '', zee: true, bij: best && bd < 400 ? E.landNaam(best.properties.n) : '' };
    }
    // Het goede land bij een plek. Weergave = wat er bij de plek staat (bv. "Zambia / Zimbabwe", "Bonaire").
    // Goed als je klikt in het land waar de plek op de kaart ligt, of in een land uit die tekst dat dichtbij ligt.
    // Inkleuren: het gebied op de kaart als dat de plek zelf is (Groenland, Hongkong); anders de landen uit de tekst die
    // dichtbij liggen; anders het kaartgebied als het klein is (dus niet heel Spanje bij Gibraltar of heel Rusland bij Jalta).
    const SR_KLEIN = 20000 / (6371 * 6371);         // ± 20.000 km² in steradialen
    function doelVan(r, puz, nl) {
      if (puz.landen) return { fs: [r.f], accept: [r.f], naam: r.naam, zee: false, eiland: false };
      const kaart = landBij(r, 60);
      const delen = nl ? ['nederland'] : String(r.land || '').split(/[/(),]| en /).map(x => x.trim().toLowerCase()).filter(Boolean);
      const tekst = features().filter(f => delen.includes(E.landNaam(f.properties.n).toLowerCase())
        && (f === kaart.f || nl || G.geoContains(f, [r.lon, r.lat]) || E.afstandTotRand(r, f.geometry) < 300));
      const accept = tekst.slice(); if (kaart.f && !accept.includes(kaart.f)) accept.push(kaart.f);
      let fs;
      if (kaart.f && E.landNaam(kaart.f.properties.n).toLowerCase() === String(r.naam).toLowerCase()) fs = [kaart.f];
      else if (tekst.length) fs = tekst;
      else fs = kaart.f && G.geoArea(kaart.f) < SR_KLEIN ? [kaart.f] : [];
      return { fs, accept, naam: nl ? 'Nederland' : r.land, zee: !accept.length, eiland: !kaart.f };
    }
    // Oordeel over een klik: ok = true (goed land), false (fout land) of null (plek ligt ver van elk land op de kaart).
    function beoordeel(gok, r, puz, nl) {
      const doel = doelVan(r, puz, nl);
      let klik = landBij(gok, 8);
      // In zee vlak voor de kust van het goede land (havenstad, klein eiland): dat telt als het goede land.
      if (klik.zee && !puz.landen) { const k2 = landBij(gok, 60); if (k2.f && doel.accept.includes(k2.f)) klik = k2; }
      // Plek op een eilandje dat niet op de kaart staat (Bikini, Banda): in zee binnen 300 km ervan telt als goed.
      const ok = doel.zee ? null : klik.zee ? !!(doel.eiland && E.afstand(gok, r) < 300)
        : (doel.accept.includes(klik.f) || E.goedLand(klik.naam, doel.naam, doel.naam));
      return { doel, klik, ok };
    }
    return { landBij, doelVan, beoordeel, randVan };
  }
  root.WPLandwijzer = { maak };
})(typeof window !== 'undefined' ? window : globalThis);
