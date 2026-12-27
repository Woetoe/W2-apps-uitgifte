/* W2 Apps — Voorraadkast in de app: de opslag op dit apparaat, het delen via Samen en de vragen aan Claude.
   Het rekenwerk staat in kast.js (ook in Node te testen); laad dit bestand direct daarna. Samen vormen ze
   window.Voorraad, zoals voorheen. */
(function (root) {
  const { api, kopie, zetEigenSoorten } = root.W2VoorraadKern;
  const {
    isNormaal, normaal, herinneringen, samenvatting, antwoord, MODELLEN, verzoek, verzoekTekst, erbij, tel, openen,
    invriezen, zoek, claimen, ontclaimen
  } = api;

  // ================================================================ in de app / browser
  const D = root.W2D;
  const KEY = 'voorraad';
  const vandaag = () => D.date.today();
  function lees() {
    const d = Object.assign({ items: [], inst: {}, logs: {} }, D.get(KEY, null) || {});
    d.logs = d.logs || {};
    if (!d.items.every(isNormaal)) d.items = d.items.map(it => normaal(it, vandaag()));
    return d;
  }
  let data = lees(), deel = null;
  zetEigenSoorten(() => (data.inst && data.inst.soorten) || {});
  const luisteraars = new Set();
  const meldt = () => luisteraars.forEach(f => { try { f(data); } catch (e) { console.error(e); } });
  const door = () => (root.Samen && Samen.cfg && Samen.cfg.me ? Samen.cfg.me.id : '');
  // Eigen naam voor de geschiedenis van dit apparaat (elk apparaat schrijft alleen zijn eigen stukje: nooit ruzie).
  const apparaat = (() => { let a = D.get('voorraad-apparaat', ''); if (!a) { a = D.uid(); D.set('voorraad-apparaat', a); } return a; })();

  function bewaar(items, inst) {
    if (items) data.items = items.map(it => isNormaal(it) ? it : normaal(it, vandaag()));
    if (inst) data.inst = inst;
    D.set(KEY, data);
    if (deel) deel.push();
    publiceer();
    meldt();
  }
  /** Iets in de geschiedenis zetten (a: 'erbij' | 'op' | 'weg' | 'open'). */
  function logboek(regels) {
    if (!regels || !regels.length) return;
    const l = (data.logs[apparaat] || []).concat(regels.map(r => Object.assign({ d: vandaag() }, r))).slice(-400);
    data.logs[apparaat] = l;
  }
  function publiceer() {
    if (root.W2 && W2.publish) {
      const h = herinneringen(data.items, vandaag()), sig = JSON.stringify(h);
      if (sig !== publiceer.laatst) { publiceer.laatst = sig; W2.publish('herinneringen-voorraad', h); }
    }
    try { D.set('dash-voorraad', samenvatting(data.items, vandaag())); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'gegevens'); }
  }

  /** Delen via Samen aanzetten (één keer per pagina). onChange(data) bij elke verandering, ook van de ander. */
  function koppel(onChange) {
    if (onChange) luisteraars.add(onChange);
    if (deel || !root.W2Deel) return;
    deel = W2Deel.koppel({
      kind: 'voorraad',
      lees: async () => Object.fromEntries([...data.items.map(it => ['i:' + it.id, it]), ['inst', Object.assign({ id: 'inst' }, data.inst)],
        ...Object.entries(data.logs).map(([a, l]) => ['g:' + a, { id: 'g:' + a, l }])]),
      schrijf: async map => {
        const items = Object.entries(map).filter(([k]) => k.startsWith('i:')).map(([, v]) => kopie(v));
        const inst = map.inst ? kopie(map.inst) : {}; delete inst.id;
        const logs = {};
        Object.entries(map).filter(([k]) => k.startsWith('g:')).forEach(([k, v]) => { if (v && Array.isArray(v.l)) logs[k.slice(2)] = v.l; });
        if (data.logs[apparaat] && !logs[apparaat]) logs[apparaat] = data.logs[apparaat];
        const schoon = items.map(it => isNormaal(it) ? it : normaal(it, vandaag()));
        const anders = schoon.some((it, i) => it !== items[i]);
        data.items = schoon; data.inst = inst; data.logs = logs;
        D.set(KEY, data);
        if (anders && deel) setTimeout(() => deel.push(), 0);   // oude items (van een telefoon die nog niet bijgewerkt is) netjes terugsturen
        publiceer();
        meldt();
      }
    });
  }

  /** Bieren uit de oude voorraad van Bierkeuze (van voor november 2026) erin zetten, met hetzelfde id:
      zo komt niets dubbel als beide telefoons dit doen. Geeft true als er oude voorraad was. */
  function verhuisBier(oud) {
    if (!oud || !oud.length) return false;
    const al = new Set(data.items.map(it => it.id));
    const nieuw = oud.filter(k => k && k.id && !al.has(k.id) && (k.aantal || 0) > 0).map(k => ({
      id: k.id, naam: k.naam, cat: 'bier', plek: 'drank', aantal: k.aantal,
      bier: Object.assign({ stijl: k.stijl || '', profiel: k.profiel || null }, k.bierId ? { bierId: k.bierId } : {}), t: Date.now()
    }));
    if (nieuw.length) bewaar(data.items.concat(nieuw));
    return true;
  }
  (function () {   // meteen bij het laden, op welke pagina ook
    const b = D.get('bier', null);
    if (b && b.kast && b.kast.length && verhuisBier(b.kast)) { b.kast = []; D.set('bier', b); }
  })();

  // Claude via W2AI (ai.js): code van Wouter of eigen sleutel.
  const W = () => root.W2AI;
  async function vraag(body) {
    if (!W()) throw new Error('Claude is op deze pagina niet beschikbaar.');
    const r = await W().post(body);
    if (r.status !== 200) { let j = null; try { j = JSON.parse(r.txt); } catch (e) { /* antwoord is geen JSON: foutmelding zonder details */ } throw new Error(W().foutTekst(r.status, j, r.viaCode)); }
    return antwoord(r.status, r.txt, vandaag());
  }
  const ai = {
    get: () => W() ? W().get() : { key: '', model: MODELLEN[0].id, code: '' },
    set: v => W() && W().set(v),
    klaar: () => !!(W() && W().klaar()),
    instellen: uitleg => W() ? W().instellen(uitleg) : false,
    /** Foto (data-URL, jpeg) laten lezen. Geeft {soort, winkel, producten, …}; gooit een Error met uitleg. */
    herken: (dataUrl, soort) => vraag(verzoek(String(dataUrl).replace(/^data:[^,]*,/, ''), { soort, vandaag: vandaag(), model: ai.get().model })),
    /** Ingesproken tekst laten omzetten in producten. */
    herkenTekst: tekst => vraag(verzoekTekst(tekst, { vandaag: vandaag(), model: ai.get().model }))
  };

  // Let op: getters met defineProperties, niet in Object.assign (dat zou ze één keer uitlezen en vastzetten).
  const VO = Object.defineProperties({}, {
    data: { get: () => data, enumerable: true },
    items: { get: () => data.items, enumerable: true },
    inst: { get: () => data.inst, enumerable: true },
    logs: { get: () => data.logs, enumerable: true }
  });
  root.Voorraad = Object.assign(VO, api, {
    vandaag, door, bewaar, koppel, publiceer, ai, verhuisBier, logboek, apparaat,
    /** Nieuwe producten erbij en bewaren. */
    voegToe(nieuwe) { const r = erbij(data.items, nieuwe, { vandaag: vandaag(), uid: D.uid, door: door() }); logboek(r.log); bewaar(r.items); return r; },
    /** −1/+1 en bewaren. Geeft {item, op}. */
    tel(id, d) {
      const r = tel(data.items, id, d, vandaag());
      if (r.item) { if (d < 0) logboek([{ a: r.op ? 'op' : 'min', n: r.item.naam, x: -d, p: r.item.plek }]); bewaar(r.items); }
      return r;
    },
    /** Eén stuk openen (met het aantal dagen dat het daarna goed blijft, of null). */
    open(id, dagen, plek) { const r = openen(data.items, id, { vandaag: vandaag(), dagen, plek, uid: D.uid, door: door() }); if (r.item) { logboek([{ a: 'open', n: r.item.naam, x: 1, p: r.item.plek }]); bewaar(r.items); } return r; },
    /** Naar de vriezer. */
    vries(id, aantal) { const r = invriezen(data.items, id, { vandaag: vandaag(), aantal, uid: D.uid }); if (r.item) bewaar(r.items); return r; },
    /** Weggooien (telt als vergeten in de geschiedenis) of helemaal weghalen. */
    weg(id, gegooid) {
      const it = data.items.find(x => x.id === id);
      if (!it) return;
      if (gegooid && it.aantal > 0) logboek([{ a: 'weg', n: it.naam, x: it.aantal, p: it.plek }]);
      bewaar(data.items.filter(x => x.id !== id));
    },
    /** Eén item vervangen (bewerken) of weghalen (null). */
    zet(id, item) {
      const items = data.items.filter(x => x.id !== id);
      if (item) items.push(Object.assign(kopie(item), { id, t: Date.now(), door: door() }));
      bewaar(items);
    },
    /** Een paar velden van een item veranderen. */
    pas(id, velden) {
      const it = data.items.find(x => x.id === id);
      if (!it) return null;
      const nieuw = Object.assign(kopie(it), velden, { t: Date.now(), door: door() });
      Object.keys(velden).forEach(k => { if (velden[k] === undefined || velden[k] === null || velden[k] === '') delete nieuw[k]; });
      bewaar(data.items.map(x => x.id === id ? nieuw : x));
      return nieuw;
    },
    zoek: (tekst, opts) => zoek(data.items, tekst, opts),
    /** Mijn Samen-lid (id en naam), voor claims. */
    ik() { const me = root.Samen && Samen.cfg && Samen.cfg.me; return { door: me ? me.id : '', naam: me ? me.naam || '' : '' }; },
    /** Ingrediënten pakken voor een gerecht (zie claimen). */
    claim(ids, opts) { const r = claimen(data.items, ids, root.Voorraad.ik(), Object.assign({ vandaag: vandaag() }, opts)); if (r.gepakt.length) bewaar(r.items); return r; },
    /** Claims weghalen: van een gerecht ({ gerecht, dag }) of van één item ({ id }). */
    ontclaim(w) {
      const r = ontclaimen(data.items, (c, it) => (w.id ? it.id === w.id : c.gerecht === w.gerecht && c.dag === w.dag && (c.door || '') === root.Voorraad.ik().door));
      if (r.n) bewaar(r.items);
      return r.n;
    },
    /** Opnieuw van de opslag lezen (een andere pagina kan de kast veranderd hebben). */
    herlaad() { data = lees(); return data; }
  });
})(typeof window !== 'undefined' ? window : this);
