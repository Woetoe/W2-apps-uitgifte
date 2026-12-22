/* W2 Apps — spelen via internet met een spelcode.

   Naast de verbinding dichtbij (Bluetooth/wifi, alleen in de Android-app) kunnen telefoons ook via internet
   tegen elkaar spelen: Android-app, iPhone of laptop (webversie), maakt niet uit. Dit bestand is alleen het
   transport; w2.js kiest tussen dichtbij en internet en geeft de spellen precies dezelfde gebeurtenissen
   (hosting, searching, connecting, connected, disconnected, message, stopped, error).

   Hoe het werkt
   - Wie een spel maakt krijgt een spelcode (6 tekens). Uit de code komen via HKDF-SHA256 een kamer-id (pad in
     Firebase) en een AES-GCM-sleutel. Alles wat naar Firebase gaat is versleuteld; de code zelf gaat nooit mee.
   - /g/<kamer>/p/<wie>  : aanwezigheid {v, t}. Hierin staat ook met wie je verbonden bent (zie "schakels").
   - /g/<kamer>/m/<wie>-<nr> : berichten {v, t}, per afzender oplopend genummerd.
   - Meelezen via de REST-stream (EventSource); lukt dat niet, dan elke 1,5 s ophalen.
   - Versturen gaat één verzoek tegelijk (volgorde blijft kloppen), meerdere berichten in één keer als het druk is.

   Schakels (zo weten beide kanten zeker of ze verbonden zijn)
   - Elke kant zet per andere telefoon in zijn aanwezigheid k[<ander>] = [ronde, vanaf]: de ronde van de schakel
     en vanaf welk berichtnummer zijn berichten voor die ander tellen (null = nog niet klaar).
   - Een schakel staat pas als beide kanten dezelfde ronde hebben en allebei klaar zijn. Raakt een kant de ander
     kwijt (te lang niets gehoord, berichten gemist), dan hoogt hij de ronde op; de ander neemt de hogere ronde
     over. Zo krijgen beide spellen "verbinding kwijt" en daarna weer "verbonden", net als bij Bluetooth, en
     sturen ze elkaar opnieuw de stand.
   - "Te lang niets gehoord" wordt gemeten met de klok van de server: de tijd van de ander vergeleken met de tijd
     van mijn eigen laatste teken van leven. De klok van de telefoons zelf doet er dus niet toe.

   Laden vóór w2.js. In Node (tests) is alles in te vullen via `env`. */
(function (root) {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  /** De database weigert (de regels staan het niet toe). */
  const geweigerd = r => r.status === 401 || r.status === 403;

  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // geen I, O, 0, 1
  const CODE_LEN = 6;
  const T = {
    beat: 8000,          // teken van leven
    stale: 30000,        // zo lang niets gehoord = weg
    staleAsleep: 180000, // idem als de ander de app even op de achtergrond heeft
    outage: 25000,       // zo lang zelf niets kunnen versturen = alles kwijt
    noHost: 8000,        // meedoen: geen spel gevonden bij deze code
    noAccept: 14000,     // meedoen: spel gevonden maar geen reactie
    handshake: 15000,    // host: zo lang mag een nieuwe speler over het verbinden doen
    forget: 300000,      // host: een speler die zo lang weg is telt niet meer mee
    idle: 600000,        // meedoen: zo lang zonder host = sessie opruimen
    resume: 600000,      // na een pagina-wissel of herstart: zo lang is de sessie nog op te pakken
    keepMs: 15000, keepN: 30, batch: 40, poll: 1500, tick: 2000, retry: 1000,
    codeKeep: 12 * 3600000
  };
  const MAX_BYTES = 32 * 1024;   // zelfde grens als Nearby, zodat een spel overal hetzelfde mag versturen

  function cleanCode(text) {
    const t = String(text || '').toUpperCase();
    // heel bericht geplakt: de code staat achter "code"
    const m = /CODE\s*[:=]?\s*([A-Z0-9][A-Z0-9 -]{4,12})/.exec(t);
    for (const cand of [m && m[1], t]) {
      if (!cand) continue;
      const x = cand.replace(/[^A-Z0-9]/g, '');
      if (x.length === CODE_LEN && [...x].every(ch => ALPHA.includes(ch))) return x;
    }
    return '';
  }

  function browserEnv() {
    const w = root;
    let st = null;
    try { st = w.localStorage; st.getItem('w2-inet'); } catch (e) { st = null; }
    return {
      fetch: (u, o) => w.fetch(u, o),
      EventSource: w.EventSource,
      crypto: w.crypto,
      storage: st,
      now: () => Date.now(),
      setTimeout: (f, ms) => w.setTimeout(f, ms),
      clearTimeout: id => w.clearTimeout(id),
      online: () => !w.navigator || w.navigator.onLine !== false,
      hidden: () => !!(w.document && w.document.hidden),
      listen(type, fn) {
        const target = type === 'visibilitychange' ? w.document : w;
        if (target && target.addEventListener) target.addEventListener(type, fn);
      }
    };
  }

  /** versleutelen, de verbinding, de kamer beoordelen en de klokken (uit create). Elke functie krijgt cs mee: de gedeelde stand van create. */
  // Eén ronde versturen: aanwezigheid (als die veranderd is), de volgende berichten en wat van onszelf weg mag.
  async function pompBody(cs, s) {
    const { mkey, presence, seal } = cs;
    const body = {};
    const withP = s.dirty;
    if (withP) {
      s.dirty = false;
      const json = JSON.stringify(presence(s));
      if (json !== s.presJson) { s.presV = await seal(s.key, JSON.parse(json)); s.presJson = json; }
      body['p/' + s.pid] = { v: s.presV, t: { '.sv': 'timestamp' } };
    }
    const batch = s.out.slice(0, T.batch);
    for (const m of batch) {
      if (!m.v) m.v = await seal(s.key, { to: m.to, d: m.d });
      body['m/' + mkey(s.pid, m.seq)] = { v: m.v, t: { '.sv': 'timestamp' } };
    }
    pompOpruimen(s, body);
    return { body, withP, batch };
  }
  // eigen oude berichten opruimen: alles behalve de laatste paar en wat nog vers is
  function pompOpruimen(s, body) {
    const myT = (s.tree.p[s.pid] && s.tree.p[s.pid].t) || 0;
    for (const key of Object.keys(s.tree.m)) {
      if (key.slice(0, s.pid.length + 1) !== s.pid + '-') continue;
      const n = +key.slice(s.pid.length + 1), node = s.tree.m[key];
      if (n <= s.seq - T.keepN && node && typeof node.t === 'number' && myT - node.t > T.keepMs) body['m/' + key] = null;
    }
  }
  // De ronde naar de database sturen; geeft de status (0 = geen internet of mislukt).
  async function pompStuur(cs, s, body) {
    const { base, env } = cs;
    if (!env.online()) return 0;
    try {
      const r = await env.fetch(base(s) + '.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return r.status;
    } catch (e) { return 0; }
  }

  const NET = {
    async derive(cs, code) {
      const { hex, subtle, te } = cs;
      const base = await subtle.importKey('raw', te.encode('w2-spel:' + code), 'HKDF', false, ['deriveBits', 'deriveKey']);
      const salt = te.encode('w2-spel-v1');
      const bits = await subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode('kamer') }, base, 128);
      const key = await subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode('sleutel') }, base,
        { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      return { room: hex(bits), key };
    },
    async seal(cs, key, obj) {
      const { b64, C, subtle, te } = cs;
      const iv = C.getRandomValues(new Uint8Array(12));
      const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)));
      const o = new Uint8Array(12 + ct.byteLength);
      o.set(iv); o.set(new Uint8Array(ct), 12);
      return b64(o);
    },
    async unseal(cs, key, v) {
      const { subtle, td, unb64 } = cs;
      const raw = unb64(v);
      const pt = await subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
      return JSON.parse(td.decode(pt));
    },
    // ---------------------------------------------------------------- bewaren (pagina-wissel, herstart)
    persist(cs) {
      const { env, sset } = cs;
      const s = cs.S;
      if (!s) { sset('w2-inet', null); return; }
      sset('w2-inet', JSON.stringify({
        code: s.code, pid: s.pid, role: s.role, multi: s.multi, name: s.name, game: s.game, open: s.open,
        e: s.e, seqMax: s.seqMax, everUp: s.everUp, ban: [...s.ban],
        links: [...s.links].map(([pid, l]) => [pid, { g: l.g, ready: l.ready, up: l.up, next: l.next, name: l.name, pe: l.pe }]),
        ts: env.now()
      }));
    },
    // ---------------------------------------------------------------- sessie
    blank(cs, o) {
      const { env, newPid } = cs;
      return Object.assign({
        code: '', room: '', key: null, pid: newPid(), role: 'host', multi: false, name: 'Speler', game: '', open: true,
        e: 1, seq: 0, seqMax: 0, s0: 1, links: new Map(), ban: new Set(), everUp: false,
        tree: { p: {}, m: {} }, dec: new Map(),
        dirty: true, out: [], pumping: false, fail: 0, everOk: false, lastOk: env.now(),
        needEcho: true, echoBase: 0, presJson: '', presV: '',
        es: null, esFails: 0, pollT: null, retryT: null, tickT: null, beatT: null, backoff: T.retry,
        startAt: env.now(), hostSeenAt: 0, hostPid: '', announced: false, asleep: false, lonelyAt: 0, ready: null
      }, o);
    },
    link(cs, s, pid, name) {
      const { env } = cs;
      let l = s.links.get(pid);
      if (!l) { l = { g: 0, ready: null, up: false, next: 1, name: name || '', pe: 0, since: env.now(), said: false, downAt: 0 }; s.links.set(pid, l); }
      return l;
    },
    nextSeq(cs, s) {
      const { persist } = cs;
      s.seq++;
      if (s.seq >= s.seqMax) { s.seqMax = s.seq + 200; persist(); }
      return s.seq;
    },
    presence(cs, s) {
      const k = {};
      s.links.forEach((l, pid) => { if (l.g > 0) k[pid] = [l.g, l.ready]; });
      const p = { n: s.name, h: s.role === 'host' ? 1 : 0, mu: s.multi ? 1 : 0, gm: s.game, e: s.e, s0: s.s0, k };
      if (s.role === 'host') { p.o = s.open ? 1 : 0; if (s.ban.size) p.ban = [...s.ban]; }
      if (s.asleep) p.z = 1;
      return p;
    },
    teardown(cs) {
      const { changed, env, persist, stopStream } = cs;
      const s = cs.S;
      if (!s) return;
      cs.S = null;
      stopStream(s);
      env.clearTimeout(s.tickT); env.clearTimeout(s.beatT); env.clearTimeout(s.retryT);
      persist();
      changed();
    },
    fatal(cs, s, where, code) {
      const { out, teardown } = cs;
      if (cs.S !== s) return;
      teardown();
      out({ type: 'error', where, code, message: code });
    },
    // ---------------------------------------------------------------- binnenkomende gegevens
    applyPut(cs, tree, path, val) {
      const seg = String(path || '/').split('/').filter(Boolean);
      if (!seg.length) { tree.p = (val && val.p) || {}; tree.m = (val && val.m) || {}; return; }
      if (seg[0] !== 'p' && seg[0] !== 'm') return;
      if (seg.length === 1) { tree[seg[0]] = val || {}; return; }
      const box = tree[seg[0]];
      if (seg.length === 2) { if (val == null) delete box[seg[1]]; else box[seg[1]] = val; return; }
      const node = box[seg[1]] = Object.assign({}, box[seg[1]] || {});
      if (val == null) delete node[seg[2]]; else node[seg[2]] = val;
    },
    applyPatch(cs, tree, path, obj) {
      const { applyPut } = cs;
      Object.entries(obj || {}).forEach(([k, v]) => applyPut(tree, (path === '/' ? '' : path) + '/' + k, v));
    },
    stopStream(cs, s) {
      const { env } = cs;
      if (s.es) { try { s.es.close(); } catch (e) { /* was al gesloten: niet erg */ } s.es = null; }
      env.clearTimeout(s.pollT); s.pollT = null;
      env.clearTimeout(s.retryT); s.retryT = null;
    },
    startStream(cs) {
      const { applyPatch, applyPut, base, env, fatal, refresh, startPoll, startStream, stopStream } = cs;
      const s = cs.S;
      if (!s || !s.key) return;
      stopStream(s);
      if (env.hidden() || !env.online()) return;
      if (s.esFails >= 3 || typeof env.EventSource !== 'function') { startPoll(s); return; }
      let got = false, es;
      try { es = new env.EventSource(base(s) + '.json'); } catch (e) { s.esFails++; startPoll(s); return; }
      s.es = es;
      const data = fn => ev => {
        if (cs.S !== s || s.es !== es) return;
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (!m) return;
        got = true; s.esFails = 0; s.backoff = T.retry;
        fn(m);
        refresh();
      };
      es.addEventListener('put', data(m => applyPut(s.tree, m.path, m.data)));
      es.addEventListener('patch', data(m => applyPatch(s.tree, m.path, m.data)));
      const denied = () => { if (cs.S === s && s.es === es) fatal(s, s.role, 'inet-rules'); };
      es.addEventListener('cancel', denied);
      es.addEventListener('auth_revoked', denied);
      es.onerror = () => {
        if (cs.S !== s || s.es !== es) return;
        if (es.readyState === 2) {
          stopStream(s);
          if (!got) s.esFails++;
          s.retryT = env.setTimeout(() => { if (cs.S === s) startStream(); }, s.backoff);
          s.backoff = Math.min(s.backoff * 2, 15000);
        } else if (!got && ++s.esFails >= 3) { stopStream(s); startPoll(s); }
      };
    },
    startPoll(cs, s) {
      const { applyPut, base, env, fatal, refresh, startStream, stopStream } = cs;
      stopStream(s);
      const tick = async () => {
        if (cs.S !== s || env.hidden()) return;
        let wait = T.poll;
        try {
          const r = await env.fetch(base(s) + '.json', { cache: 'no-store' });
          if (cs.S !== s) return;
          if (geweigerd(r)) { fatal(s, s.role, 'inet-rules'); return; }
          if (r.ok) { applyPut(s.tree, '/', await r.json()); if (cs.S !== s) return; refresh(); }
          else wait = 4000;
        } catch (e) { wait = 4000; }
        if (cs.S === s && !s.es) s.pollT = env.setTimeout(tick, wait);
      };
      tick();
      // af en toe toch weer de stream proberen
      s.retryT = env.setTimeout(() => { if (cs.S === s) { s.esFails = 0; startStream(); } }, 120000);
    },
    // ---------------------------------------------------------------- versturen
    pump(cs) {
      const { changed, env, fatal, out, pause } = cs;
      const s = cs.S;
      if (!s || s.pumping || !s.key) return;
      s.pumping = true;
      (async () => {
        try {
          while (cs.S === s && (s.dirty || s.out.length)) {
            const { body, withP, batch } = await pompBody(cs, s);
            if (cs.S !== s) return;
            const st = await pompStuur(cs, s, body);
            if (cs.S !== s) return;
            if (st >= 200 && st < 300) {
              s.out.splice(0, batch.length);
              s.fail = 0; s.everOk = true; s.lastOk = env.now();
              if (s.role === 'host' && !s.announced) { s.announced = true; out({ type: 'hosting' }); changed(); }
              continue;
            }
            if (withP) s.dirty = true;
            if (st === 400 || st === 401 || st === 403) { fatal(s, s.role, 'inet-rules'); return; }
            s.fail++;
            // Nog nooit gelukt: er is geen internet (of de database is onbereikbaar). Niet eindeloos blijven proberen.
            if (!s.everOk && s.fail >= 2) { fatal(s, s.role, 'inet-offline'); return; }
            await pause(s, Math.min(1000 * s.fail, 8000));
          }
        } finally {
          s.pumping = false;
        }
      })();
    }
  };

  // Wat een spel met de internetverbinding kan doen (spel maken, meedoen, stoppen, versturen …); cs is de gedeelde stand van create.
  const API = {
    /** Spel maken. Loopt er al een spel dat ik gemaakt heb (zelfde soort), dan gaat dat weer open voor nieuwe spelers. */
    host(cs, name, o) {
      const { available, begin, blank, changed, hostCode, out, persist, pump } = cs;
      o = o || {};
      if (!available()) { out({ type: 'error', where: 'host', code: 'inet-crypto', message: 'inet-crypto' }); return; }
      if (cs.S && cs.S.role === 'host' && !!cs.S.multi === !!o.multi) {
        const s = cs.S;
        if (name) s.name = String(name).slice(0, 24);
        if (o.game) s.game = o.game;
        s.open = true; s.dirty = true;
        persist(); pump(); changed();
        if (s.announced) out({ type: 'hosting' });
        return;
      }
      if (cs.S) cs.api.stop(true);
      const s = cs.S = blank({ role: 'host', multi: !!o.multi, name: String(name || 'Speler').slice(0, 24), game: o.game || '', code: o.code ? cleanCode(o.code) : hostCode() });
      persist();
      begin(s, true);
    },
    /** Meedoen met een spelcode. */
    join(cs, name, code, o) {
      const { available, begin, blank, out, persist, sset } = cs;
      o = o || {};
      if (!available()) { out({ type: 'error', where: 'join', code: 'inet-crypto', message: 'inet-crypto' }); return; }
      const c = cleanCode(code);
      if (!c) { out({ type: 'error', where: 'join', code: 'inet-code', message: 'inet-code' }); return; }
      if (cs.S) cs.api.stop(true);
      sset('w2-inet-join', c);
      const s = cs.S = blank({ role: 'join', multi: !!o.multi, name: String(name || 'Speler').slice(0, 24), game: o.game || '', code: c });
      persist();
      begin(s, false);
    },
    /** Niet meer open voor nieuwe spelers (het spel is begonnen of het wachten is gestopt). Bestaande verbindingen blijven. */
    close(cs) {
      const { changed, persist, pump } = cs;
      const s = cs.S;
      if (!s || s.role !== 'host' || !s.open) return;
      s.open = false; s.dirty = true;
      persist(); pump(); changed();
    },
    stop(cs, silent) {
      const { base, env, out, teardown } = cs;
      const s = cs.S;
      if (s) {
        const url = s.room ? base(s) + (s.role === 'host' ? '' : '/p/' + s.pid) + '.json' : '';
        teardown();
        if (url) { try { env.fetch(url, { method: 'DELETE', keepalive: true }).catch(() => {}); } catch (e) { stil(e, 'verbinding'); } }
      }
      if (!silent) out({ type: 'stopped' });
    },
    send(cs, text, to) {
      const { nextSeq, out, pump, te } = cs;
      const s = cs.S;
      if (!s) return;
      if (typeof text !== 'string') text = JSON.stringify(text);
      if (te.encode(text).length > MAX_BYTES) { out({ type: 'error', where: 'send', code: 'too-big', message: 'Bericht te groot' }); return; }
      if (to != null) { const l = s.links.get(to); if (!l || l.ready == null) return; }
      else if (![...s.links.values()].some(l => l.ready != null)) return;   // niemand verbonden: net als bij Bluetooth valt het weg
      s.out.push({ seq: nextSeq(s), to: to == null ? null : to, d: text, v: '' });
      pump();
    },
    sendTo(cs, id, text) { cs.api.send(text, id); },
    /** Host: een speler eruit zetten (spel vol). */
    disconnect(cs, id) {
      const { changed, persist, pump } = cs;
      const s = cs.S;
      if (!s || s.role !== 'host') return;
      s.links.delete(id); s.ban.add(id); s.dirty = true;
      persist(); pump(); changed();
    },
    peers: cs => (cs.S ? [...cs.S.links].filter(([, l]) => l.up).map(([id, l]) => ({ id, name: l.name })) : []),
    isConnected: cs => !!cs.S && [...cs.S.links.values()].some(l => l.up),
    info(cs) {
      const s = cs.S;
      if (!s) return { active: false };
      return { active: true, role: s.role, multi: s.multi, code: s.code, open: s.open, live: s.announced || s.role === 'join', up: [...s.links.values()].filter(l => l.up).length };
    },
    /** Sessie van een vorige pagina (ander spel geopend, app even weg) weer oppakken. Geeft true als er een was. */
    resume(cs) {
      const { available, begin, blank, env, nextSeq, persist, sjson, sset } = cs;
      if (cs.S || !available()) return !!cs.S;
      const d = sjson('w2-inet');
      if (!d || !cleanCode(d.code) || !d.pid || env.now() - (d.ts || 0) > T.resume) { sset('w2-inet', null); return false; }
      const s = cs.S = blank({
        code: d.code, pid: d.pid, role: d.role === 'join' ? 'join' : 'host', multi: !!d.multi, name: d.name || 'Speler', game: d.game || '', open: !!d.open,
        e: (d.e || 1) + 1, seq: d.seqMax || 0, seqMax: d.seqMax || 0, everUp: !!d.everUp, ban: new Set(d.ban || []), announced: true
      });
      s.s0 = s.seq + 1;
      (d.links || []).forEach(([pid, l]) => s.links.set(pid, { g: l.g || 0, ready: l.ready == null ? null : l.ready, up: !!l.up, next: l.next || 1, name: l.name || '', pe: l.pe || 0, since: env.now(), said: true, downAt: l.up ? 0 : env.now() }));
      if (s.role === 'join') { s.hostPid = [...s.links.keys()][0] || ''; s.hostSeenAt = env.now(); }
      nextSeq(s); s.seq--;      // nieuwe reeks nummers vastleggen
      persist();
      begin(s, false);
      return true;
    },
    /** Alleen voor tests: de pagina "verdwijnt" (geen afmelden, opslag blijft staan). */
    _kill(cs) { const { env, stopStream } = cs; const s = cs.S; if (!s) return; cs.S = null; stopStream(s); env.clearTimeout(s.tickT); env.clearTimeout(s.beatT); }
  };

  function create(opts) {
    opts = opts || {};
    // de kamer beoordelen, de berichten op volgorde en de klokken staan in inet-ronde.js
    if (!NET.refresh) Object.assign(NET, (root.W2InetRonde || require('./inet-ronde.js'))(T, cleanCode));
    const env = Object.assign(browserEnv(), opts.env || {});
    const URL_BASE = String(opts.url || DEFAULT_URL).replace(/\/+$/, '');
    const out = ev => { try { opts.emit && opts.emit(ev); } catch (e) { if (root.console) root.console.error(e); } };
    const changed = () => { try { opts.onChange && opts.onChange(); } catch (e) { stil(e, 'knopje bijwerken'); } };
    const C = env.crypto, subtle = C && C.subtle;
    const te = new TextEncoder(), td = new TextDecoder();

    let S = null;               // de lopende sessie
    let chain = Promise.resolve();
    let wired = false;

    // ---------------------------------------------------------------- hulpjes
    const b64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
    const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    function rnd(n, alphabet) {
      const a = new Uint8Array(n);
      C.getRandomValues(a);
      return Array.from(a, b => alphabet[b % alphabet.length]).join('');
    }
    const newCode = () => rnd(CODE_LEN, ALPHA);                 // 32 tekens: b % 32 is eerlijk verdeeld
    const newPid = () => rnd(10, 'abcdefghijklmnopqrstuvwxyz234567');
    const pad = n => String(n).padStart(9, '0');
    const mkey = (pid, seq) => pid + '-' + pad(seq);

    const sget = k => { try { return env.storage ? env.storage.getItem(k) : null; } catch (e) { return null; } };
    const sset = (k, v) => { try { if (env.storage) { if (v == null) env.storage.removeItem(k); else env.storage.setItem(k, v); } } catch (e) { stil(e, 'opslaan'); } };
    const sjson = k => { try { return JSON.parse(sget(k) || 'null'); } catch (e) { return null; } };

    const base = s => URL_BASE + '/g/' + s.room;
    const available = () => !!(subtle && env.fetch && typeof TextEncoder === 'function');

    const pause = (s, ms) => new Promise(res => env.setTimeout(res, ms));
    // versleutelen, de verbinding, de kamer beoordelen en de klokken: de functies staan in NET (buiten create); cs (hieronder)
    // geeft ze de gedeelde stand mee. viaAsync: zoals de oude async-functies (een fout wordt een afgewezen belofte).
    const via = n => (...a) => NET[n](cs, ...a), viaAsync = n => async (...a) => NET[n](cs, ...a);
    const derive = viaAsync('derive'), seal = viaAsync('seal'), unseal = viaAsync('unseal'), persist = via('persist'), blank = via('blank'),
      link = via('link'), nextSeq = via('nextSeq'), presence = via('presence'), teardown = via('teardown'), fatal = via('fatal'),
      applyPut = via('applyPut'), applyPatch = via('applyPatch'), stopStream = via('stopStream'), startStream = via('startStream'),
      startPoll = via('startPoll'), pump = via('pump'), refresh = via('refresh'), drop = via('drop'), evaluate = viaAsync('evaluate'),
      ontsleutelAanwezigheid = viaAsync('ontsleutelAanwezigheid'), aanwezigen = via('aanwezigen'), beoordeling = via('beoordeling'),
      stapSchakel = via('stapSchakel'), hostRonde = via('hostRonde'), magErbij = via('magErbij'), kiesHost = via('kiesHost'),
      gastRonde = via('gastRonde'), volgHost = via('volgHost'), eersteKeerMislukt = via('eersteKeerMislukt'),
      verzamelBerichten = via('verzamelBerichten'), opVolgorde = via('opVolgorde'), bezorg = viaAsync('bezorg'), wire = via('wire'),
      sleep = via('sleep'), wake = via('wake'), clocks = via('clocks'), begin = viaAsync('begin'), hostCode = via('hostCode');
    const cs = { aanwezigen, get api() { return api; }, applyPatch, applyPut, available, b64, base, begin, beoordeling, bezorg, blank, C,
      get chain() { return chain; }, set chain(v) { chain = v; }, changed, clocks, derive, drop, eersteKeerMislukt,
      env, evaluate, fatal, gastRonde, hex, hostCode, hostRonde, kiesHost, link, magErbij, mkey, newCode, newPid,
      nextSeq, ontsleutelAanwezigheid, opVolgorde, out, pause, persist, presence, pump, refresh,
      get S() { return S; }, set S(v) { S = v; }, seal, sget, sjson, sleep, sset, stapSchakel, startPoll, startStream,
      stopStream, subtle, td, te, teardown, unb64, unseal, verzamelBerichten, volgHost, wake, wire,
      get wired() { return wired; }, set wired(v) { wired = v; } };

    const api = { DEFAULT_URL, CODE_LEN, cleanCode, available, newCode, lastJoinCode: () => cleanCode(sget('w2-inet-join') || ''), _T: T, _state: () => S };
    for (const k of Object.keys(API)) api[k] = (...a) => API[k](cs, ...a);
    return api;
  }

  root.W2Inet = { create, cleanCode, DEFAULT_URL, CODE_LEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.W2Inet;
})(typeof window !== 'undefined' ? window : globalThis);
