/* W2 Apps — dagstand met je Samen-groepen, gedeeld door Woord van de dag en Wereldprik.
   Je uitslag van de dagpuzzel gaat versleuteld naar elke Samen-groep waar je in zit, onder
   /r/<ruimte>/<soort>/<datum>-<jouw id> (zelfde sleutel en regels als de rest van Samen, dus geen nieuwe
   database-regels nodig). Alleen wie de koppelcode van die groep heeft, kan het lezen.
   Laden ná w2data.js en samen/sync.js.
   W2Stand(soort, { mee: velden die meegaan naast datum en nr, terug: velden die haal() teruggeeft })
   → { groepen, plaats(rec), haal(vanaf), aan() }. De vorm van de gedeelde uitslag is gelijk aan die van vóór
   deze gedeelde versie, dus oudere versies lezen elkaars uitslagen gewoon. */
(function () {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  /** Alle uitslagen van een groep (vanaf een datum als de database dat snapt), of null als het niet lukt. */
  async function haalGroep(basis, vanaf) {
    const q = vanaf ? '?orderBy=' + encodeURIComponent('"$key"') + '&startAt=' + encodeURIComponent('"' + vanaf + '"') : '';
    let r = await fetch(basis + '.json' + q, { cache: 'no-store' });
    if (!r.ok && q) r = await fetch(basis + '.json', { cache: 'no-store' });
    if (!r.ok) return null;
    return (await r.json()) || {};
  }
  /** Eén uitslag ontsleutelen; null als hij niet te lezen of niet compleet is. */
  async function openUitslag(g, k, node, mijn, terug) {
    try {
      const o = await g.r._open(k.key, node.v);
      if (!o || !o.datum || !o.naam) return null;
      const u = { naam: o.naam, kleur: o.kleur, datum: o.datum };
      for (const v of terug) u[v] = o[v];
      u.ik = o.door === mijn; u.groep = g.naam; u.t = +o.t || 0;
      return u;
    } catch (e) { stil(e, 'gegevens'); return null; }
  }
  window.W2Stand = function (SOORT, velden) {
    const mee = (velden && velden.mee) || [], terug = (velden && velden.terug) || [];
    const S = () => window.Samen;
    const sleutels = {};

    // Alle groepen waarmee dit apparaat gekoppeld is: [{slot, naam, r (Samen-ruimte), cfg}]
    function groepen() {
      const s = S(); if (!s || !s.groepen) return [];
      const uit = [];
      for (const g of s.groepen()) {
        let r = null; try { r = s.ruimte(g.slot); } catch (e) { stil(e, 'gegevens'); }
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

    // Uitslag van één dag naar alle groepen. Geeft het aantal groepen waar het lukte.
    async function plaats(rec) {
      let n = 0;
      for (const g of groepen()) {
        try {
          const me = g.cfg.me || {}; if (!me.id || !ok(me.id)) continue;
          const k = await sleutel(g);
          const adres = pad(g, k) + '/' + rec.datum + '-' + me.id + '.json';
          // Staat er al een uitslag van jou (ander toestel)? Die was eerst en blijft staan.
          const er = await fetch(adres, { cache: 'no-store' });
          if (er.ok && await er.json()) { n++; continue; }
          const obj = { datum: rec.datum, nr: rec.nr };
          for (const v of mee) obj[v] = rec[v];
          Object.assign(obj, { naam: me.naam || 'Ik', kleur: me.kleur || '', door: me.id, t: Date.now() });
          const v = await g.r._seal(k.key, obj);
          const r = await fetch(adres, { method: 'PUT', body: JSON.stringify({ v, t: Date.now() }) });
          if (r.ok) n++;
        } catch (e) { stil(e, 'verbinding'); }
      }
      return n;
    }

    // Uitslagen van de laatste dagen uit alle groepen, ontsleuteld: [{naam, kleur, datum, …terug, ik, groep}]
    async function haal(vanaf) {
      const lijst = [];
      await Promise.all(groepen().map(async g => {
        try {
          const k = await sleutel(g);
          const alles = await haalGroep(pad(g, k), vanaf);
          if (!alles) return;
          const mijn = (g.cfg.me || {}).id;
          for (const [id, node] of Object.entries(alles)) {
            if (vanaf && id < vanaf) continue;
            const u = await openUitslag(g, k, node, mijn, terug);
            if (u) lijst.push(u);
          }
        } catch (e) { stil(e, 'gegevens'); }
      }));
      return lijst;
    }

    return { groepen, plaats, haal, aan: () => groepen().length > 0 };
  };
})();
