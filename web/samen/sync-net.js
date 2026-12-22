/* W2 Apps — Samen, deel 2 (hoort bij sync.js): binnenkomende gegevens verwerken, de live verbinding met de
   database (stream, en anders elke paar seconden ophalen), wijzigingen versturen en bestanden in stukjes op- en
   afhalen. W2SyncNet(hulp) geeft de functies; sync.js voegt ze bij zijn SYNC-tabel. Elke functie krijgt cs mee,
   de gedeelde stand van één groep. Laden vóór sync.js. */
(function () {
  let D, KINDS, BASIC, PRIVATE, CHUNK, seal, open, ID_OK, schoon;   // komen van sync.js (zie W2SyncNet)
  const geweigerd = st => st === 401 || st === 403 || st === 400;
  /** Wachtrij → twee zendingen (Samen-lijsten en de rest), versleuteld; per groep ook welke wachtrijnummers erin zitten. */
  async function zendingen(cs, batch) {
    const { MAX_V, niet, seenV } = cs;
    const groups = [{}, {}], sentN = [new Set(), new Set()];
    const seen = new Set();
    for (const q of batch.slice().reverse()) {   // laatste wijziging per item telt
      const tag = q.k + '/' + q.id, g = BASIC.has(q.k) ? 0 : 1;
      sentN[g].add(q.n);
      if (seen.has(tag)) continue;
      seen.add(tag);
      const obj = cs.data[q.k] && cs.data[q.k][q.id];
      if (obj) {
        const v = await seal(cs.keys.key, obj);
        // Te groot voor de database (regels: v < 1.000.000 tekens): niet versturen, anders blokkeert het alles
        // wat in dezelfde zending zit. Wordt gemeld; bij de volgende wijziging wordt het opnieuw geprobeerd.
        if (v.length >= MAX_V) { niet[tag] = { k: q.k, id: q.id, waarom: 'groot', grootte: v.length }; continue; }
        delete niet[tag];
        groups[g][tag] = { v, t: obj.t || Date.now() };
        seenV[tag] = v;
      } else if (q.del) { groups[g][tag] = null; delete niet[tag]; }
      // anders: inhoud niet meer bekend (app herstart); deel.js stuurt het later opnieuw
    }
    return { groups, sentN };
  }
  /** Eén zending versturen. Geweigerd en er zat meer dan één ding in: één voor één proberen, zodat één fout item
      (te groot, onbekend onderdeel) de rest niet tegenhoudt. Geeft { st, ok: wat er echt is aangekomen }. */
  async function verstuur(cs, g, groep) {
    const { niet, send } = cs;
    let st = await send(groep);
    let ok = groep;
    if (g === 1 && geweigerd(st) && Object.keys(groep).length > 1) {
      ok = {};
      for (const [tag, val] of Object.entries(groep)) {
        const s1 = await send({ [tag]: val });
        if (s1 >= 200 && s1 < 300) { ok[tag] = val; delete niet[tag]; }
        else if (geweigerd(s1)) { const [k, id] = tag.split('/'); niet[tag] = { k, id, waarom: 'geweigerd' }; }
        else throw new Error('fout ' + s1);
      }
      st = Object.keys(ok).length ? 200 : st;
    }
    return { st, ok };
  }
  // ---------------------------------------------------------------- hulpjes voor binnenkomende gegevens en versturen
  const zetOfWeg = (o, k, v) => { if (v == null) delete o[k]; else o[k] = v; };
  /** Iets op een pad van twee of drie stukken (items/x of items/x/v) zetten in één soort. */
  function zetDiep(soort, p, val) {
    const id = p[1];
    if (p.length === 2) { zetOfWeg(soort, id, val); return; }
    // dieper pad (bv. items/x/v): binnen het item zetten
    const node = soort[id] = Object.assign({}, soort[id] || {});
    zetOfWeg(node, p[2], val);
  }
  /** Eén ding uit de database ontsleutelen en overnemen. true = er veranderde iets. */
  async function leesEen(cs, waiting, k, id, node) {
    const { seenV } = cs, tag = k + '/' + id;
    if (!node || typeof node.v !== 'string' || waiting.has(tag) || !ID_OK.test(id)) return false;
    if (seenV[tag] === node.v && cs.data[k][id]) return false;
    try {
      const obj = schoon(await open(cs.keys.key, node.v));
      seenV[tag] = node.v;
      // De stand in Firebase is leidend (de volgorde waarin de server het kreeg), behalve wat hier nog wacht.
      if (JSON.stringify(cs.data[k][id] || null) === JSON.stringify(obj)) return false;
      cs.data[k][id] = obj;
      return true;
    } catch (e) {
      // Niet te ontsleutelen: andere code of kapot. Overslaan.
      seenV[tag] = node.v;
      return false;
    }
  }
  /** Alles uit de database overnemen. true = er veranderde iets. */
  async function leesBinnen(cs, waiting) {
    let changed = false;
    for (const k of KINDS) {
      for (const [id, node] of Object.entries(cs.raw[k])) if (await leesEen(cs, waiting, k, id, node)) changed = true;
    }
    return changed;
  }
  /** Wat hier staat maar bij de ander verwijderd is (niet als het hier nog wacht of al op de vraag wacht). */
  function verdwenenBijAnder(cs, waiting) {
    const weg = [];
    let totaal = 0;
    for (const k of KINDS) {
      const vast = new Set(cs.verdw && !cs.verdw.keuze ? cs.verdwenenIds(k) : []);   // wacht nog op de vraag
      for (const id of Object.keys(cs.data[k])) {
        totaal++;
        if (!cs.raw[k][id] && !waiting.has(k + '/' + id) && !vast.has(id)) weg.push([k, id]);
      }
    }
    return { weg, totaal };
  }
  /** Verwijderd bij de ander ook hier weghalen. Meer dan de helft in één keer weg (en niet maar een paar dingen):
      niets weggooien, eerst vragen. true = er veranderde iets. */
  function ruimWeg(cs, waiting) {
    const { weg, totaal } = verdwenenBijAnder(cs, waiting);
    if (weg.length >= 3 && weg.length * 2 > totaal) {
      const per = {};
      weg.forEach(([k, id]) => (per[k] = per[k] || []).push(id));
      Object.entries(per).forEach(([k, ids]) => cs.meldVerdwenen(k, ids));
      return false;
    }
    weg.forEach(([k, id]) => { delete cs.data[k][id]; delete cs.seenV[k + '/' + id]; });
    return weg.length > 0;
  }
  const REGELS_OUD = 'De database-regels in Firebase kennen een nieuw onderdeel (bv. weekmenu of kosten) nog niet. Kopieer de nieuwe regels via Samen › tandwiel › database-regels kopiëren en plak ze in Firebase.';
  /** Groep 1 (alles behalve de lijsten) even niet proberen: de regels in Firebase kenden hem een minuut geleden nog niet. */
  const wachtOpRegels = (cs, g) => g === 1 && !!cs.rulesOld && Date.now() - cs.rulesOld < 60000;
  /** Eén groep versturen. Geeft '' (gelukt), REGELS_OUD (groep 1 geweigerd) of 'stop' (de lijsten geweigerd). */
  async function verstuurGroep(cs, g, groep) {
    const { st, ok } = await verstuur(cs, g, groep);
    if (geweigerd(st)) {
      if (g !== 1) return 'stop';
      cs.rulesOld = Date.now();
      return REGELS_OUD;
    }
    if (st < 200 || st >= 300) throw new Error('fout ' + st);
    if (g === 1) cs.rulesOld = false;
    Object.entries(ok).forEach(([tag, val]) => { const [k, id] = tag.split('/'); if (val) cs.raw[k][id] = val; else delete cs.raw[k][id]; });
    return '';
  }
  /** Beide groepen versturen. Geeft { done: wachtrijnummers die weg zijn, refused: uitleg, stop }. */
  async function verstuurAlles(cs, groups, sentN) {
    const done = new Set();
    let refused = '';
    for (const g of [0, 1]) {
      if (!sentN[g].size || wachtOpRegels(cs, g)) continue;
      const uit = Object.keys(groups[g]).length ? await verstuurGroep(cs, g, groups[g]) : '';
      if (uit === 'stop') return { stop: true };
      if (uit) { refused = uit; continue; }
      sentN[g].forEach(n => done.add(n));
    }
    return { done, refused };
  }
  /** Na het versturen: wachtrij bijwerken en kijken of er nog meer moet. */
  function naVersturen(cs, done, refused) {
    const { emit, flush, K, niet, saveQueue, setStatus, startStream } = cs;
    cs.queue = cs.queue.filter(q => !done.has(q.n));
    saveQueue();
    D.set(K('samen-niet'), niet);
    cs.flushing = false;
    if (refused) { setStatus('fout', refused); clearTimeout(flush._t); flush._t = setTimeout(flush, 60000); }
    emit('sync');
    if (cs.queue.some(q => BASIC.has(q.k) || !cs.rulesOld)) flush();
    else if (!refused && cs.status !== 'live') startStream();
  }

  const NET = {
  // ---------------------------------------------------------------- binnenkomende gegevens
  applyPut(cs, path, val) {
    const { emptyData } = cs;
    const p = path.split('/').filter(Boolean);
    if (!p.length) { cs.raw = emptyData(); if (val && typeof val === 'object') KINDS.forEach(k => { cs.raw[k] = val[k] || {}; }); return; }
    if (!KINDS.includes(p[0])) return;
    if (p.length === 1) { cs.raw[p[0]] = val || {}; return; }
    zetDiep(cs.raw[p[0]], p, val);
  },
  applyPatch(cs, path, obj) {
    const { applyPut } = cs;
    Object.entries(obj || {}).forEach(([k, v]) => applyPut((path === '/' ? '' : path) + '/' + k, v));
  },
  reconcile(cs, full) {
    const { emit, K, saveData, slot } = cs;
    cs.reconciling = cs.reconciling.then(async () => {
      if (!cs.keys) return;
      const waiting = new Set(cs.queue.map(q => q.k + '/' + q.id));
      let changed = await leesBinnen(cs, waiting);
      // Verwijderd bij de ander: alleen na een volledige stand, en niet als hier nog iets op versturen wacht.
      if (cs.synced && ruimWeg(cs, waiting)) changed = true;
      if (full) { cs.lastSync = Date.now(); D.set(K('samen-last'), cs.lastSync); }
      if (changed) saveData();
      // widget Boodschappen: groen bolletje = net gelijk met de database (alleen je eerste Samen)
      if (!slot && window.W2 && W2.vers) W2.vers('boodschappen');
      emit(changed ? 'data' : 'sync');
    }).catch(e => console.error(e));
    return cs.reconciling;
  },
  // ---------------------------------------------------------------- live verbinding
  startStream(cs) {
    const { applyPatch, applyPut, base, flush, reconcile, retry, setStatus, startPoll, startStream, stopStream } = cs;
    stopStream();
    if (!cs.cfg || !cs.keys) return;
    if (navigator.onLine === false) { setStatus('offline'); return; }
    if (cs.esFails >= 3 || typeof EventSource !== 'function') { startPoll(); return; }
    setStatus(cs.status === 'live' ? 'live' : 'verbinden');
    cs.esGotData = false;
    try { cs.es = new EventSource(base() + '.json'); } catch (e) { cs.esFails++; startPoll(); return; }
    cs.es.addEventListener('put', ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      cs.esGotData = true; cs.esFails = 0; cs.backoff = 2000;
      const full = m.path === '/';
      applyPut(m.path, m.data);
      if (full) cs.synced = true;
      setStatus('live');
      reconcile(full);
      if (full) flush();
    });
    cs.es.addEventListener('patch', ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      applyPatch(m.path, m.data);
      reconcile(false);
    });
    cs.es.addEventListener('keep-alive', () => { if (cs.status !== 'live' && cs.synced) setStatus('live'); });
    cs.es.addEventListener('cancel', () => { stopStream(); setStatus('fout', 'Geen toegang tot de database. Kloppen de regels in Firebase?'); });
    cs.es.onerror = () => {
      if (!cs.es) return;
      if (cs.es.readyState === 2 /* CLOSED */) {
        stopStream();
        if (!cs.esGotData) cs.esFails++;
        setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
        retry(startStream);
      } else if (!cs.esGotData) {
        // Blijft hangen bij opnieuw verbinden zonder ooit iets te krijgen: na een paar keer overstappen op ophalen.
        if (++cs.esFails >= 3) { stopStream(); startPoll(); }
        else setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
      } else setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
    };
  },
  stopStream(cs) {
    if (cs.es) { try { cs.es.close(); } catch (e) { /* was al gesloten: niet erg */ } cs.es = null; }
    clearTimeout(cs.pollT); cs.pollT = null;
  },
  retry(cs, fn) {
    clearTimeout(cs.retryT);
    cs.retryT = setTimeout(fn, cs.backoff);
    cs.backoff = Math.min(cs.backoff * 2, 60000);
  },
  async fetchAll(cs) {
    const { base } = cs;
    const r = await fetch(base() + '.json', { cache: 'no-store' });
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error('Geen toegang tot de database. Kloppen de regels in Firebase?'), { fatal: true });
    if (r.status === 404) throw Object.assign(new Error('Database niet gevonden. Klopt het adres?'), { fatal: true });
    if (!r.ok) throw new Error('Database gaf fout ' + r.status);
    return r.json();
  },
  startPoll(cs) {
    const { applyPut, fetchAll, flush, reconcile, setStatus, startStream, stopStream } = cs;
    stopStream();
    const tick = async () => {
      if (document.hidden || !cs.keys) return;
      try {
        const all = await fetchAll();
        applyPut('/', all); cs.synced = true;
        setStatus('live', 'ophalen');
        await reconcile(true);
        flush();
        cs.backoff = 2000;
        cs.pollT = setTimeout(tick, 4000);
      } catch (e) {
        if (e.fatal) { setStatus('fout', e.message); return; }
        setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
        cs.pollT = setTimeout(tick, cs.backoff); cs.backoff = Math.min(cs.backoff * 2, 60000);
      }
    };
    tick();
    // Af en toe toch weer de stream proberen
    clearTimeout(cs.retryT);
    cs.retryT = setTimeout(() => { cs.esFails = 0; startStream(); }, 5 * 60000);
  },
  // ---------------------------------------------------------------- versturen
  async send(cs, body) {
    const { base } = cs;
    const r = await fetch(base() + '.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return r.status;
  },
  async flush(cs) {
    const { flush, setStatus } = cs;
    if (cs.flushing || !cs.keys || !cs.queue.length || navigator.onLine === false) return;
    cs.flushing = true;
    const batch = cs.queue.slice();
    try {
      // Samen-lijsten en de rest apart versturen: als de regels in Firebase de nieuwe soorten nog niet kennen,
      // blijven de lijsten gewoon werken.
      const { groups, sentN } = await zendingen(cs, batch);
      const uit = await verstuurAlles(cs, groups, sentN);
      if (uit.stop) { setStatus('fout', 'Opslaan geweigerd door de database. Kloppen de regels in Firebase?'); cs.flushing = false; return; }
      naVersturen(cs, uit.done, uit.refused);
    } catch (e) {
      cs.flushing = false;
      setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
      clearTimeout(flush._t);
      flush._t = setTimeout(flush, cs.backoff);
    }
  },
  put(cs, kind, id, obj) {
    const { emit, flush, pushNieuw, saveData, saveQueue } = cs;
    // iets nieuws op een lijst gezet: de anderen (web-push) laten weten
    if (kind === 'items' && obj && !obj.ok && !cs.data.items[id] && obj.lijst) pushNieuw(obj.lijst);
    obj = Object.assign({}, obj, { t: Date.now() });
    cs.data[kind][id] = obj;
    cs.queue.push({ k: kind, id, n: ++cs.seq });
    saveData(); saveQueue(); emit('data');
    flush();
    return obj;
  },
  del(cs, kind, id) {
    const { emit, flush, saveData, saveQueue } = cs;
    if (!cs.data[kind][id] && !PRIVATE.has(kind)) return;
    delete cs.data[kind][id];
    cs.queue.push({ k: kind, id, n: ++cs.seq, del: true });
    saveData(); saveQueue(); emit('data');
    flush();
  },
  /** Bestand delen: inhoud (base64 of andere tekst) in versleutelde stukjes, daarna de beschrijving. */
  async uploadFile(cs, id, meta, text) {
    const { put, sbase } = cs;
    if (!cs.keys) throw new Error('niet gekoppeld');
    const n = Math.max(1, Math.ceil(text.length / CHUNK));
    for (let i = 0; i < n; i++) {
      const v = await seal(cs.keys.key, { d: text.slice(i * CHUNK, (i + 1) * CHUNK) });
      const r = await fetch(sbase(id) + '/' + i + '.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v, t: Date.now() }) });
      if (r.status === 401 || r.status === 403 || r.status === 400) { cs.rulesOld = Date.now(); throw new Error('regels'); }
      if (!r.ok) throw new Error('fout ' + r.status);
    }
    put('bestanden', id, Object.assign({}, meta, { delen: n, lengte: text.length }));
  },
  async downloadFile(cs, id) {
    const { sbase } = cs;
    const meta = cs.data.bestanden[id];
    if (!meta || !cs.keys) return null;
    const r = await fetch(sbase(id) + '.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('fout ' + r.status);
    const parts = (await r.json()) || {};
    let out = '';
    for (let i = 0; i < meta.delen; i++) {
      const node = Array.isArray(parts) ? parts[i] : parts[i] || parts[String(i)];
      if (!node) return null;   // nog niet helemaal geüpload
      out += (await open(cs.keys.key, node.v)).d;
    }
    return out.length === meta.lengte ? out : null;
  },
  async deleteFile(cs, id) {
    const { del, sbase } = cs;
    if (!cs.keys) return;
    del('bestanden', id);
    try { await fetch(sbase(id) + '.json', { method: 'DELETE' }); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'verbinding'); }
  }
  };

  /** sync.js geeft zijn hulpjes mee en krijgt de functies terug. */
  window.W2SyncNet = function (hulp) { ({ D, KINDS, BASIC, PRIVATE, CHUNK, seal, open, ID_OK, schoon } = hulp); return NET; };
})();
