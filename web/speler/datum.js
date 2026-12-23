/* W2 Apps — datums en de dagstand van de dagpuzzels, gedeeld door Woord van de dag en Wereldprik.
   Zonder scherm, dus ook in node te laden (tests). Laden vóór dagwoord/engine.js en wereldprik/engine.js.

   window.W2Datum:
     datumVan(d), vandaag(), dagGetal('2026-12-05'), plusDagen(s, n), mooi(s, metDag)
     dagStand(regels, nu, o) → { vandaag, week }: de stand van vandaag en de laatste 7 dagen uit de uitslagen van je
       groepen ([{naam, kleur, datum, ik, …}]). Dezelfde naam in twee groepen telt als één persoon; per dag telt één
       uitslag per persoon. o = { dag(oud, r): waarde van die dag, vandaag(v): extra velden voor de stand van vandaag,
       punten(v): punten voor de week }. */
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const datumVan = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const vandaag = () => datumVan(new Date());
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const plusDagen = (s, n) => { const t = new Date((dagGetal(s) + n) * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function mooi(s, metDag) {
    const [y, m, d] = s.split('-').map(Number);
    const wd = DAGEN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    return (metDag ? wd + ' ' : '') + d + ' ' + MAANDEN[m - 1] + (y !== new Date().getFullYear() ? ' ' + y : '');
  }

  /** Een regel met naam en datum in de week van 'van' tot en met 'vd'. */
  function inWeek(r, van, vd) {
    if (!r || !r.naam || !/^\d{4}-\d{2}-\d{2}$/.test(r.datum || '')) return false;
    return !(r.datum < van || r.datum > vd);
  }
  /** De regel bij de juiste persoon optellen (naam zonder hoofdletters). */
  function persoonBij(per, r, o) {
    const k = r.naam.trim().toLowerCase();
    const x = per.get(k) || { naam: r.naam.trim(), kleur: r.kleur || '', ik: false, dagen: {}, tijd: {} };
    x.ik = x.ik || !!r.ik; if (r.kleur && !x.kleur) x.kleur = r.kleur;
    // Twee uitslagen op één dag (twee toestellen)? De eerste telt. Zonder tijd erbij (oude uitslag) beslist het spel.
    if (!(x.tijd[r.datum] && r.t)) x.dagen[r.datum] = o.dag(x.dagen[r.datum], r);
    x.tijd[r.datum] = x.tijd[r.datum] || +r.t || 0;
    per.set(k, x);
  }
  function dagStand(regels, nu, o) {
    const vd = nu || vandaag(), van = plusDagen(vd, -6);
    const per = new Map();
    const opTijd = (regels || []).filter(r => inWeek(r, van, vd)).sort((a, b) => (+a.t || 0) - (+b.t || 0));
    for (const r of opTijd) persoonBij(per, r, o);
    const mensen = [...per.values()];
    const vandaagL = mensen.filter(m => m.dagen[vd] != null).map(m => Object.assign({ naam: m.naam, kleur: m.kleur, ik: m.ik }, o.vandaag(m.dagen[vd])))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    const week = mensen.map(m => ({ naam: m.naam, kleur: m.kleur, ik: m.ik, score: Object.values(m.dagen).reduce((a, b) => a + o.punten(b), 0), dagen: Object.keys(m.dagen).length }))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    return { vandaag: vandaagL, week };
  }

  const api = { datumVan, vandaag, dagGetal, plusDagen, mooi, dagStand };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.W2Datum = api;
})(typeof window !== 'undefined' ? window : globalThis);
