/* W2 Apps — Fitness: opslag in Firebase (dezelfde database als Samen), met een kopie op het apparaat.

   - Je eigen fitnesscode (16 tekens) is je account: de app maakt hem de eerste keer zelf. Met dezelfde code zie je
     dezelfde gegevens in de webversie (iPhone, laptop) of op een nieuwe telefoon. Niemand anders heeft hem.
   - Uit de code komen (HKDF-SHA256) een plek in Firebase (/r/<ruimte>, dezelfde regels als Samen, dus niets nieuws te
     plakken) en een AES-GCM-sleutel. Alles gaat versleuteld de deur uit; in Firebase staat alleen onleesbare tekst.
   - Wijzigingen staan direct op het apparaat en gaan via een wachtrij naar Firebase. Geen internet (sportschool in de
     kelder)? Dan blijft het in de wachtrij en gaat het vanzelf mee zodra er weer verbinding is.
   - Per training/meting wint de laatste wijziging. Wat hier nog in de wachtrij staat, wint van de server.

   Opslag op het apparaat (W2D): fit-cfg {url, code, sinds}, fit-data, fit-queue, fit-last.
   Laden ná w2data.js. */
(function () {
  const D = window.W2D;
  const DEFAULT_URL = window.W2_SAMEN_URL || 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const KINDS = ['trainingen', 'metingen', 'schemas', 'instel', 'dagen', 'medailles'];   // dagen = dagcheck, medailles = behaalde medailles (sinds update 2)
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const MAX_V = 990000;

  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  function newCode() { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => ALPHA[b & 31]).join(''); }
  const prettyCode = c => (c || '').replace(/(.{4})(?=.)/g, '$1-');
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const codeOk = c => c.length === 16 && [...c].every(ch => ALPHA.includes(ch));

  async function derive(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode('w2-fitness:' + code), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const salt = enc.encode('w2-fitness-v1');
    const roomBits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('ruimte') }, base, 128);
    const key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('sleutel') }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { room: hex(roomBits), key };
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12);
    return b64(out);
  }
  async function open(key, v) {
    const raw = unb64(v);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12))));
  }

  const empty = () => Object.fromEntries(KINDS.map(k => [k, {}]));
  let cfg = D.get('fit-cfg', null);
  let data = Object.assign(empty(), D.get('fit-data', null) || {});
  let queue = D.get('fit-queue', []) || [];
  let seq = queue.reduce((m, q) => Math.max(m, q.n || 0), 0);
  let keys = null, raw = empty(), synced = false;
  const seenV = {};
  let status = 'uit', statusMsg = '', lastSync = D.get('fit-last', 0) || 0;
  let es = null, esFails = 0, esGot = false, pollT = null, retryT = null, flushing = false, backoff = 2000, started = false, wired = false;
  const listeners = new Set();

  const emit = w => listeners.forEach(fn => { try { fn(w || 'data'); } catch (e) { console.error(e); } });
  const saveData = () => D.set('fit-data', data);
  const saveQueue = () => D.set('fit-queue', queue);
  const setStatus = (s, m) => { if (s === status && (m || '') === statusMsg) return; status = s; statusMsg = m || ''; emit('status'); };
  const base = () => cfg.url + '/r/' + keys.room;

  // ---------------------------------------------------------------- binnenkomend
  function applyPut(path, val) {
    const p = path.split('/').filter(Boolean);
    if (!p.length) { raw = empty(); if (val && typeof val === 'object') KINDS.forEach(k => { raw[k] = val[k] || {}; }); return; }
    if (!KINDS.includes(p[0])) return;
    if (p.length === 1) { raw[p[0]] = val || {}; return; }
    if (p.length === 2) { zetOfWis(raw[p[0]], p[1], val); return; }
    const node = raw[p[0]][p[1]] = Object.assign({}, raw[p[0]][p[1]] || {});
    zetOfWis(node, p[2], val);
  }
  /** Waarde neerzetten; null of undefined haalt hem weg (zoals de database). */
  function zetOfWis(obj, k, val) {
    if (val == null) delete obj[k]; else obj[k] = val;
  }
  let rec = Promise.resolve();
  function reconcile(full) {
    rec = rec.then(async () => {
      if (!keys) return;
      const waiting = new Set(queue.map(q => q.k + '/' + q.id));
      let changed = false;
      for (const k of KINDS) {
        for (const [id, node] of Object.entries(raw[k])) {
          const tag = k + '/' + id;
          if (!node || typeof node.v !== 'string' || waiting.has(tag)) continue;
          if (seenV[tag] === node.v && data[k][id]) continue;
          try {
            const obj = await open(keys.key, node.v);
            seenV[tag] = node.v;
            if (JSON.stringify(data[k][id] || null) !== JSON.stringify(obj)) { data[k][id] = obj; changed = true; }
          } catch (e) { seenV[tag] = node.v; }
        }
        if (synced) for (const id of Object.keys(data[k])) {
          const tag = k + '/' + id;
          if (!raw[k][id] && !waiting.has(tag)) { delete data[k][id]; changed = true; }
        }
      }
      if (full) { lastSync = Date.now(); D.set('fit-last', lastSync); }
      if (changed) saveData();
      emit(changed ? 'data' : 'sync');
    }).catch(e => console.error(e));
    return rec;
  }

  // ---------------------------------------------------------------- live meelezen (of ophalen)
  function startStream() {
    stopStream();
    if (!cfg || !keys) return;
    if (navigator.onLine === false) { setStatus('offline'); return; }
    if (esFails >= 3 || typeof EventSource !== 'function') { startPoll(); return; }
    setStatus(status === 'live' ? 'live' : 'verbinden');
    esGot = false;
    try { es = new EventSource(base() + '.json'); } catch (e) { esFails++; startPoll(); return; }
    es.addEventListener('put', ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      esGot = true; esFails = 0; backoff = 2000;
      const full = m.path === '/';
      applyPut(m.path, m.data);
      if (full) synced = true;
      setStatus('live');
      reconcile(full);
      if (full) flush();
    });
    es.addEventListener('patch', ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      Object.entries(m.data || {}).forEach(([k, v]) => applyPut((m.path === '/' ? '' : m.path) + '/' + k, v));
      reconcile(false);
    });
    es.addEventListener('cancel', () => { stopStream(); setStatus('fout', 'Geen toegang tot de database. Kloppen de regels in Firebase?'); });
    es.onerror = () => {
      if (!es) return;
      if (es.readyState === 2) { stopStream(); if (!esGot) esFails++; setStatus(navigator.onLine === false ? 'offline' : 'verbinden'); retry(startStream); }
      else if (!esGot && ++esFails >= 3) { stopStream(); startPoll(); }
      else setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
    };
  }
  function stopStream() { if (es) { try { es.close(); } catch (e) { /* was al gesloten: niet erg */ } es = null; } clearTimeout(pollT); pollT = null; }
  function retry(fn) { clearTimeout(retryT); retryT = setTimeout(fn, backoff); backoff = Math.min(backoff * 2, 60000); }
  async function fetchAll() {
    const r = await fetch(base() + '.json', { cache: 'no-store' });
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error('Geen toegang tot de database. Kloppen de regels in Firebase?'), { fatal: true });
    if (!r.ok) throw new Error('Database gaf fout ' + r.status);
    return r.json();
  }
  function startPoll() {
    stopStream();
    const tick = async () => {
      if ((typeof document !== 'undefined' && document.hidden) || !keys) return;
      try {
        applyPut('/', await fetchAll()); synced = true; setStatus('live');
        await reconcile(true); flush(); backoff = 2000;
        pollT = setTimeout(tick, 5000);
      } catch (e) {
        if (e.fatal) { setStatus('fout', e.message); return; }
        setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
        pollT = setTimeout(tick, backoff); backoff = Math.min(backoff * 2, 60000);
      }
    };
    tick();
    clearTimeout(retryT);
    retryT = setTimeout(() => { esFails = 0; startStream(); }, 5 * 60000);
  }

  // ---------------------------------------------------------------- versturen
  async function flush() {
    if (flushing || !keys || !queue.length || navigator.onLine === false) return;
    flushing = true;
    const batch = queue.slice(), body = {}, done = new Set(), seen = new Set();
    try {
      for (const q of batch.slice().reverse()) {
        const tag = q.k + '/' + q.id;
        done.add(q.n);
        if (seen.has(tag)) continue;
        seen.add(tag);
        const obj = data[q.k][q.id];
        if (obj) {
          const v = await seal(keys.key, obj);
          if (v.length >= MAX_V) { setStatus('fout', 'Eén training is te groot om op te slaan. Haal oude versies weg of splits hem.'); continue; }
          body[tag] = { v, t: obj.t || Date.now() }; seenV[tag] = v;
        } else if (q.del) body[tag] = null;
      }
      if (Object.keys(body).length) {
        const r = await fetch(base() + '.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (r.status === 401 || r.status === 403 || r.status === 400) { flushing = false; setStatus('fout', 'Opslaan geweigerd door de database. Kloppen de regels in Firebase?'); return; }
        if (!r.ok) throw new Error('fout ' + r.status);
        Object.entries(body).forEach(([tag, val]) => { const [k, id] = tag.split('/'); if (val) raw[k][id] = val; else delete raw[k][id]; });
      }
      queue = queue.filter(q => !done.has(q.n));
      saveQueue();
      flushing = false;
      if (status === 'fout' && !statusMsg.includes('te groot')) setStatus('live');
      emit('sync');
      if (queue.length) flush(); else if (status !== 'live') startStream();
    } catch (e) {
      flushing = false;
      setStatus(navigator.onLine === false ? 'offline' : 'verbinden');
      clearTimeout(flush._t); flush._t = setTimeout(flush, backoff);
    }
  }

  function put(kind, id, obj) {
    obj = Object.assign({}, obj, { t: Date.now() });
    delete obj.id;
    data[kind][id] = obj;
    queue.push({ k: kind, id, n: ++seq });
    saveData(); saveQueue(); emit('data');
    flush();
    return Object.assign({ id }, obj);
  }
  function del(kind, id) {
    if (!data[kind][id]) return;
    delete data[kind][id];
    queue.push({ k: kind, id, n: ++seq, del: true });
    saveData(); saveQueue(); emit('data');
    flush();
  }
  const lijst = kind => Object.entries(data[kind] || {}).map(([id, x]) => Object.assign({ id }, x));
  const get = (kind, id) => data[kind] && data[kind][id] ? Object.assign({ id }, data[kind][id]) : null;

  // ---------------------------------------------------------------- opstarten en code
  async function start() {
    if (!cfg) { cfg = { url: DEFAULT_URL, code: newCode(), sinds: Date.now() }; D.set('fit-cfg', cfg); }
    if (started) return;
    started = true;
    keys = await derive(cfg.code);
    if (!wired) {
      wired = true;
      addEventListener('online', () => { esFails = 0; backoff = 2000; startStream(); flush(); });
      addEventListener('offline', () => { stopStream(); setStatus('offline'); });
      if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => {
        if (document.hidden) { stopStream(); clearTimeout(retryT); } else { backoff = 2000; startStream(); flush(); }
      });
    }
    startStream();
    flush();
  }
  function stop() { stopStream(); clearTimeout(retryT); clearTimeout(flush._t); started = false; }

  /** Overstappen naar een andere code (bv. je code van je telefoon op de laptop). Kijkt eerst wat er staat. */
  async function koppel(tekst, opts) {
    const code = cleanCode(tekst);
    if (!codeOk(code)) throw new Error('Dat is geen geldige fitnesscode (16 tekens, bv. ABCD-EFGH-JKLM-NPQR).');
    const url = (cfg && cfg.url) || DEFAULT_URL;
    const k = await derive(code);
    const r = await fetch(url + '/r/' + k.room + '.json', { cache: 'no-store' }).catch(() => null);
    if (!r) throw new Error('Geen verbinding met de database. Heb je internet?');
    if (!r.ok) throw new Error('De database gaf een fout (' + r.status + ').');
    const all = (await r.json()) || {};
    const aantal = Object.keys(all.trainingen || {}).length;
    if (!aantal && !Object.keys(all.metingen || {}).length && !(opts && opts.leegMag)) { const e = new Error('Bij deze code staat nog niets. Klopt hij?'); e.leeg = true; throw e; }
    stop();
    cfg = { url, code, sinds: Date.now() }; D.set('fit-cfg', cfg);
    data = empty(); raw = empty(); queue = []; synced = false; keys = null;
    Object.keys(seenV).forEach(k2 => delete seenV[k2]);
    saveData(); saveQueue();
    await start();
    return aantal;
  }

  window.FitDB = {
    KINDS, DEFAULT_URL,
    get data() { return data; },
    get cfg() { return cfg; },
    get code() { return cfg ? cfg.code : ''; },
    get status() { return { status, msg: statusMsg, wacht: new Set(queue.map(q => q.k + '/' + q.id)).size, lastSync, synced }; },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    start, stop, put, del, lijst, get, koppel, flush, newCode, prettyCode, cleanCode, codeOk,
    _derive: derive, _open: open
  };
})();
