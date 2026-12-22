/* Fitness — medailles en krachtcijfers delen met je Samen-groepen (update 2, dec 2026).
   Zelfde aanpak als de Wereldprik-dagstand: versleuteld naar elke Samen-groep waar je in zit, onder
     /r/<ruimte>/fitmedaille/<medaille>-<jouw id>   = { id, e, naam, wie, kleur, door, t }   (een behaalde medaille)
     /r/<ruimte>/fitkracht/<jouw id>                = { wie, kleur, door, geslacht, lifts:{bench:{e1,max,rel}…}, t }
   Zelfde sleutel en regels als de rest van Samen: alleen wie de koppelcode van die groep heeft, kan het lezen,
   en er zijn geen nieuwe database-regels nodig. Krachtcijfers gaan alleen mee als je dat aanzet.
   Laden ná w2data.js en samen/sync.js. window.FitGroep. */
(function () {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const S = () => window.Samen;
  const sleutels = {};
  function groepen() {
    const s = S(); if (!s || !s.groepen) return [];
    const uit = [];
    for (const g of s.groepen()) {
      let r = null; try { r = s.ruimte(g.slot); } catch (e) { stil(e, 'gegevens'); }
      if (r && r.cfg && r.cfg.code && r.cfg.url) uit.push({ slot: g.slot, naam: g.slot ? g.naam : 'Samen', r, cfg: r.cfg });
    }
    return uit;
  }
  async function sleutel(g) { const k = g.cfg.url + '|' + g.cfg.code; return sleutels[k] = sleutels[k] || g.r._derive(g.cfg.code); }
  const pad = (g, k, soort) => g.cfg.url.replace(/\/+$/, '') + '/r/' + k.room + '/' + soort;
  const ok = id => /^[A-Za-z0-9_-]{1,80}$/.test(id);

  async function zet(soort, id, maakObj) {
    let n = 0;
    for (const g of groepen()) {
      try {
        const me = g.cfg.me || {}; if (!me.id || !ok(me.id)) continue;
        const sid = id(me.id); if (!ok(sid)) continue;
        const k = await sleutel(g);
        const obj = Object.assign(maakObj(), { wie: me.naam || 'Ik', kleur: me.kleur || '', door: me.id, t: Date.now() });
        const v = await g.r._seal(k.key, obj);
        const r = await fetch(pad(g, k, soort) + '/' + sid + '.json', { method: 'PUT', body: JSON.stringify({ v, t: Date.now() }) });
        if (r.ok) n++;
      } catch (e) { stil(e, 'verbinding'); }
    }
    return n;
  }
  /** Een ontsleuteld item met een maker, dat we nog niet hadden en dat door het filter komt. */
  function nieuwItem(o, id, gezien, filter) {
    return !!o && !!o.door && !gezien.has(id + '|' + o.door) && (!filter || !!filter(o));
  }
  async function haal(soort, filter) {
    const lijst = [], gezien = new Set();
    await Promise.all(groepen().map(async g => {
      try {
        const k = await sleutel(g);
        const r = await fetch(pad(g, k, soort) + '.json', { cache: 'no-store' });
        if (!r.ok) return;
        const alles = (await r.json()) || {};
        const mijn = (g.cfg.me || {}).id;
        for (const [id, node] of Object.entries(alles)) {
          try {
            const o = await g.r._open(k.key, node.v);
            if (!nieuwItem(o, id, gezien, filter)) continue;
            gezien.add(id + '|' + o.door);
            lijst.push(Object.assign({}, o, { ik: o.door === mijn, groep: g.naam }));
          } catch (e) { stil(e, 'gegevens'); }
        }
      } catch (e) { stil(e, 'gegevens'); }
    }));
    return lijst;
  }

  window.FitGroep = {
    groepen, aan: () => groepen().length > 0,
    /** Een behaalde medaille delen. m = { id, e, naam } */
    medaille: m => zet('fitmedaille', me => m.id + '-' + me, () => ({ id: m.id, e: m.e, naam: m.naam, op: m.op || Date.now() })),
    /** Medailles uit al je groepen (nieuwste eerst). */
    medailles: async () => (await haal('fitmedaille', o => o.id && o.naam)).sort((a, b) => (b.op || b.t) - (a.op || a.t)),
    /** Je krachtcijfers delen (of weghalen met lifts = null). */
    kracht: (lifts, geslacht) => zet('fitkracht', me => me, () => ({ geslacht: geslacht || '', lifts: lifts || {} })),
    /** Krachtcijfers van iedereen in je groepen: [{ naam, ik, geslacht, lifts }] (één keer per persoon). */
    krachten: async () => {
      const l = await haal('fitkracht', o => o.lifts), per = {};
      l.forEach(o => { if (!per[o.door] || per[o.door].t < o.t) per[o.door] = o; });
      return Object.values(per).filter(o => Object.keys(o.lifts || {}).length).map(o => ({ naam: o.wie, ik: o.ik, geslacht: o.geslacht, lifts: o.lifts }));
    }
  };
})();
