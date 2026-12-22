// Reizen uit Excel: één reis uit het bestand verwerken in wat er al is. Los te testen (tests/reizen-excel.test.js);
// in de pagina window.ReisSamenvoegen.
//
// Twee manieren:
//  - 'vervang' (standaard): het bestand is leidend. Wat voor een reis in het bestand staat, vervangt wat er was
//    (gegevens, paklijst, te regelen, notities, data). Staat iets voor die reis niet in het bestand (bv. geen
//    paklijst-regels), dan blijft het oude staan. Wat je in de app al had afgevinkt, blijft afgevinkt.
//    Documenten en tickets worden nooit aangeraakt.
//  - 'aanvul': het oude gedrag: alleen aanvullen, nooit iets weggooien.
(function (root) {
  'use strict';

  const nkey = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  const isEmoji = s => /\p{Extended_Pictographic}/u.test(s || '') && String(s).length <= 8 && !/[a-z]{2}/i.test(s);
  const kopie = x => JSON.parse(JSON.stringify(x));

  function guessEmoji(src) {
    const s = src.sjablonen || [];
    if (s.includes('zon')) return '🏝️';
    if (s.includes('kou')) return '🏔️';
    if (s.includes('stad')) return '🏙️';
    return '✈️';
  }

  /** Emoji, bestemming, data en notities uit het bestand overnemen. */
  function basisBij(t, src, old, mode, n) {
    if (isEmoji(src.emoji)) t.emoji = src.emoji; else if (!old) t.emoji = guessEmoji(src);
    plekEnDatumBij(t, src);
    notitiesBij(t, src, mode, n);
  }
  function plekEnDatumBij(t, src) {
    if (src.bestemming) t.bestemming = src.bestemming;
    if (src.van) t.van = src.van;
    if (src.tot) t.tot = src.tot;
    if (t.van && (!t.tot || t.tot < t.van)) t.tot = t.van;
  }
  /** Notities: vervangen, of (aanvullen) erbij zetten als ze er nog niet in staan. */
  function notitiesBij(t, src, mode, n) {
    if (!src.notities) return;
    const cur = (t.notities || '').trim();
    if (cur !== src.notities.trim() && !(mode === 'aanvul' && cur.includes(src.notities.trim()))) n.notities = true;
    if (mode === 'vervang' || !cur) t.notities = src.notities;
    else if (!cur.includes(src.notities.trim())) t.notities = cur + '\n\n' + src.notities;
  }
  /** Gegevens (boekingscode, vluchtnummer…): vervangen of aanvullen. */
  function codesBij(t, src, mode, n) {
    const codes = (src.codes || []).filter(c => c && (c.label || c.waarde));
    if (mode === 'vervang' && codes.length) {
      const nieuw = [];
      codes.forEach(c => {
        const label = c.label || 'Gegeven';
        const dub = nieuw.find(x => nkey(x.label) === nkey(label) && (nkey(label) !== 'gegeven' || x.waarde === c.waarde));
        if (dub) dub.waarde = c.waarde; else nieuw.push({ label, waarde: c.waarde });
      });
      // Gegevens die uit een foto komen (ophaalpunt, boeking) blijven staan, tenzij het bestand hetzelfde noemt
      t.codes.filter(x => x.foto && !nieuw.some(y => nkey(y.label) === nkey(x.label))).forEach(x => nieuw.push(x));
      n.codes = verschil(t.codes, nieuw, x => nkey(x.label) + '=' + x.waarde);
      n.weg += weg(t.codes, nieuw, x => nkey(x.label));
      t.codes = nieuw;
    } else {
      codes.forEach(c => {
        const same = t.codes.find(x => nkey(x.label) === nkey(c.label) && (nkey(c.label) !== 'gegeven' || x.waarde === c.waarde));
        if (same) { if (same.waarde !== c.waarde) { same.waarde = c.waarde; n.codes++; } }
        else { t.codes.push({ label: c.label || 'Gegeven', waarde: c.waarde }); n.codes++; }
      });
    }
  }

  /**
   * trips: de lijst reizen in de app (wordt aangepast tenzij opt.dry).
   * src: één reis uit XLSX.parse.
   * opt: {mode:'vervang'|'aanvul', dry, templates:{sleutel:[...]}, todo:[...], uid:()=>id, now:()=>ms}
   * → {nieuw, codes, pak, todo, weg, trip}
   */
  function nieuweReis(src, opt) {
    return { id: opt.uid ? opt.uid() : String(Date.now()), naam: src.naam, emoji: '', bestemming: '', van: '', tot: '', notities: '', docs: [], codes: [], tickets: [], pak: [], todo: [], made: opt.now ? opt.now() : Date.now() };
  }
  /** Paklijst (met sjablonen) en te regelen (een nieuwe reis zonder eigen lijstje krijgt de standaardlijst). */
  function pakEnTodo(src, old, templates, standaardTodo) {
    const tpl = [];
    (src.sjablonen || []).forEach(k => (templates[k] || []).forEach(x => tpl.push({ t: x, ok: false })));
    const pak = tpl.concat(src.pak || []);
    const todo = !old && !(src.todo || []).length ? standaardTodo.map(x => ({ t: x, ok: false })) : (src.todo || []);
    return { pak, todo };
  }
  function verwerk(trips, src, opt) {
    opt = opt || {};
    const mode = opt.mode === 'aanvul' ? 'aanvul' : 'vervang';
    const templates = opt.templates || {}, standaardTodo = opt.todo || [];
    const old = trips.find(x => nkey(x.naam) === nkey(src.naam));
    const t = old ? (opt.dry ? kopie(old) : old) : nieuweReis(src, opt);
    ['docs', 'codes', 'tickets', 'pak', 'todo'].forEach(k => { if (!Array.isArray(t[k])) t[k] = []; });
    const n = { nieuw: !old, codes: 0, pak: 0, todo: 0, weg: 0, notities: false };

    basisBij(t, src, old, mode, n);
    codesBij(t, src, mode, n);

    // Paklijst en te regelen
    const { pak, todo } = pakEnTodo(src, old, templates, standaardTodo);
    lijst(t, 'pak', pak, mode, n);
    lijst(t, 'todo', todo, mode, n);

    if (!old && !opt.dry) trips.push(t);
    n.trip = t;
    return n;
  }

  function item(it, oud) {
    const x = { t: it.t, ok: !!it.ok || !!(oud && oud.ok) };   // in de app afgevinkt blijft afgevinkt
    if (it.dl) x.dl = it.dl;
    if (it.info) x.info = it.info;
    return x;
  }

  function lijst(t, kind, items, mode, n) {
    if (!items.length) return;                                   // niets in het bestand: oude lijst blijft staan
    if (mode === 'vervang') {
      const nieuw = [];
      items.forEach(it => {
        if (!it || !it.t) return;
        const dub = nieuw.find(x => nkey(x.t) === nkey(it.t));
        const oud = t[kind].find(x => nkey(x.t) === nkey(it.t));
        if (dub) {                                               // dubbel in het bestand: eerste schrijfwijze houden
          if (it.ok) dub.ok = true;
          if (it.dl) dub.dl = it.dl;
          if (it.info) dub.info = it.info;
        }
        else nieuw.push(item(it, oud));
      });
      n[kind] = verschil(t[kind], nieuw, x => nkey(x.t));
      n.weg += weg(t[kind], nieuw, x => nkey(x.t));
      t[kind] = nieuw;
      return;
    }
    items.forEach(it => {
      if (!it || !it.t) return;
      const same = t[kind].find(x => nkey(x.t) === nkey(it.t));
      if (same) {
        if (it.ok && !same.ok) same.ok = true;
        if (it.dl && same.dl !== it.dl) same.dl = it.dl;
        if (it.info && same.info !== it.info) same.info = it.info;
      } else { t[kind].push(item(it)); n[kind]++; }
    });
  }

  /** Hoeveel nieuwe of veranderde regels (op sleutel) staan er in b ten opzichte van a. */
  function verschil(a, b, key) {
    const oud = new Map(a.map(x => [key(x), JSON.stringify(x)]));
    return b.filter(x => oud.get(key(x)) !== JSON.stringify(x)).length;
  }
  /** Hoeveel regels uit a verdwijnen. */
  function weg(a, b, key) {
    const nu = new Set(b.map(key));
    return a.filter(x => !nu.has(key(x))).length;
  }

  const api = { verwerk, nkey, isEmoji };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ReisSamenvoegen = api;
})(typeof window !== 'undefined' ? window : this);
