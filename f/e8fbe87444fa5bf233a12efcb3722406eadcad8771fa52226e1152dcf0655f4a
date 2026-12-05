/* Woord van de dag — dagstand met je Samen-groepen (zelfde opzet als Wereldprik).
   Je uitslag van de dagpuzzel gaat versleuteld naar elke Samen-groep waar je in zit, onder
   /r/<ruimte>/dagwoord/<datum>-<jouw id> (zelfde sleutel en regels als de rest van Samen, dus geen nieuwe
   database-regels nodig). Alleen wie de koppelcode van die groep heeft, kan het lezen.
   Laden ná w2data.js en samen/sync.js. window.DWStand. */
(function () {
  'use strict';
  const S = () => window.Samen;
  const SOORT = 'dagwoord';
  const sleutels = {};

  // Alle groepen waarmee dit apparaat gekoppeld is: [{slot, naam, r (Samen-ruimte), cfg}]
  function groepen() {
    const s = S(); if (!s || !s.groepen) return [];
    const uit = [];
    for (const g of s.groepen()) {
      let r = null; try { r = s.ruimte(g.slot); } catch (e) {}
      if (r && r.cfg && r.cfg.code && r.cfg.url) uit.push({ slot: g.slot, naam: g.slot ? g.naam : 'Samen', emoji: g.emoji, r, cfg: r.cfg });
    }
    return uit;
  }
  async function sleutel(g) {
    const k = g.cfg.url + '|' + g.cfg.code;
    return sleutels[k] = sleutels[k] || g.r._derive(g.cfg.code);
  }
  const pad = (g, k) => g.cfg.url.replace(/\/+$/, '') + '/r/' + k.room + '/' + SOORT;
  const ok = id => /^[A-Za-z0-9_-]{1,80}$/.test(id);

  // Uitslag van één dag naar alle groepen ({datum, nr, beurten: 1-6 of 0 = niet geraden}). Geeft het aantal groepen waar het lukte.
  async function plaats(rec) {
    let n = 0;
    for (const g of groepen()) {
      try {
        const me = g.cfg.me || {}; if (!me.id || !ok(me.id)) continue;
        const k = await sleutel(g);
        const obj = { datum: rec.datum, nr: rec.nr, beurten: rec.beurten, naam: me.naam || 'Ik', kleur: me.kleur || '', door: me.id, t: Date.now() };
        const v = await g.r._seal(k.key, obj);
        const r = await fetch(pad(g, k) + '/' + rec.datum + '-' + me.id + '.json', { method: 'PUT', body: JSON.stringify({ v, t: Date.now() }) });
        if (r.ok) n++;
      } catch (e) {}
    }
    return n;
  }

  // Uitslagen van de laatste dagen uit alle groepen, ontsleuteld: [{naam, kleur, datum, beurten, ik, groep}]
  async function haal(vanaf) {
    const lijst = [];
    await Promise.all(groepen().map(async g => {
      try {
        const k = await sleutel(g);
        const q = vanaf ? '?orderBy=' + encodeURIComponent('"$key"') + '&startAt=' + encodeURIComponent('"' + vanaf + '"') : '';
        let r = await fetch(pad(g, k) + '.json' + q, { cache: 'no-store' });
        if (!r.ok && q) r = await fetch(pad(g, k) + '.json', { cache: 'no-store' });
        if (!r.ok) return;
        const alles = (await r.json()) || {};
        const mijn = (g.cfg.me || {}).id;
        for (const [id, node] of Object.entries(alles)) {
          if (vanaf && id < vanaf) continue;
          try {
            const o = await g.r._open(k.key, node.v);
            if (o && o.datum && o.naam) lijst.push({ naam: o.naam, kleur: o.kleur, datum: o.datum, beurten: o.beurten, ik: o.door === mijn, groep: g.naam });
          } catch (e) {}
        }
      } catch (e) {}
    }));
    return lijst;
  }

  window.DWStand = { groepen, plaats, haal, aan: () => groepen().length > 0 };
})();
