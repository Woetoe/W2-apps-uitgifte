/* W2 Apps — gegevens voor de tools (Overzicht, Reizen, Kluis, Aftellen, Hardlopen, Recepten).
   Laden ná w2.js.

   - W2D.get/set: gewone opslag op de telefoon (localStorage), voor dingen die niet geheim zijn.
   - W2D.secret: versleutelde opslag per onderdeel (in de app via de Android Keystore), achter het slot als dat aan staat.
   - W2D.files: bestanden (tickets, documenten) versleuteld bewaren en openen met een andere app.
   - W2D.lock: slot met vingerafdruk of pincode van de telefoon.
   - W2D.idb: grotere verzamelingen (recepten) in IndexedDB.
   - W2D.backup: alles in één versleuteld bestand, bv. naar een map in je Google Drive, en weer terugzetten.

   Iedereen die de app installeert begint met een lege app: alles staat alleen op die telefoon.
   In de browser (zonder app) valt alles terug op localStorage/IndexedDB, zonder slot. */
(function () {
  const N = window.W2Native || null;
  const has = f => !!(N && typeof N[f] === 'function');
  const inApp = !!N;
  // Oude app (zonder kluis) met nieuwe spelbestanden: niet stiekem in de browseropslag gaan bewaren.
  const native = has('secretGet');
  const outdated = inApp && !native;

  const P = 'w2d-';
  const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  // Opslaan mislukt (meestal: opslag vol). Geen van de aanroepen kijkt naar de uitkomst, dus hier één keer per
  // pagina een duidelijke melding, en in het logboek (Instellingen › Ontwikkeling) een notitie.
  let volGemeld = false;
  const VOL_TEKST = 'Opslag vol: niet bewaard. Ruim iets op (bv. oude foto\'s of reizen) of maak een back-up.';
  /** De melding: als toast, of (zonder w2ui.js) een eigen rode balk onderin. */
  function toonOpslagVol() {
    if (window.UI && UI.toast) { UI.toast(VOL_TEKST, 8000); return; }
    if (!document.body) return;
    const el = document.createElement('div');
    el.setAttribute('role', 'alert');
    el.textContent = VOL_TEKST;
    el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:99999;padding:12px 14px;border-radius:12px;background:#b3261e;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)';
    el.onclick = () => el.remove();
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  }
  const stil = (x, waar) => globalThis.W2 && W2.stil && W2.stil(x, waar);
  /** In het logboek van de verbinding (voor Ontwikkeling), als dat er is. */
  function opslaanMisluktNoteren(k, e) {
    if (!(window.W2 && W2.net && W2.net.note)) return;
    W2.net.note('opslaan mislukt: ' + k + ' (' + ((e && e.name) || 'fout') + ')');
  }
  function nietBewaard(k, e) {
    try { opslaanMisluktNoteren(k, e); } catch (x) { stil(x, 'verbinding'); }
    try { localStorage.setItem('w2-opslag-vol', String(Date.now())); } catch (x) { stil(x, 'opslaan'); }
    if (volGemeld) return;
    volGemeld = true;
    const toon = toonOpslagVol;
    try { (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', toon) : setTimeout(toon, 0)); } catch (x) { /* melding tonen kan niet: niet erg */ }
  }
  const set = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { nietBewaard(k, e); return false; } };

  // Antwoorden van Android komen als events binnen (zie Kluis.java); per verzoek een nummer.
  const waiting = new Map();
  let seq = 0;
  const ask = (type, start) => new Promise(res => {
    const req = 'r' + (++seq) + '_' + Date.now();
    waiting.set(req, { type, res });
    start(req);
  });
  if (window.W2 && W2.net) W2.net.on(ev => {
    if (!ev || !ev.req || !waiting.has(ev.req)) return;
    const w = waiting.get(ev.req);
    if (w.type !== ev.type) return;
    waiting.delete(ev.req);
    w.res(ev);
  });

  const uid = () => {
    const a = new Uint8Array(9);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256);
    return Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 14);
  };

  class Locked extends Error { constructor(area) { super('LOCKED'); this.area = area; } }
  const check = (r, area) => {
    if (r === 'LOCKED') throw new Locked(area);
    if (r === 'DENIED') throw new Error('Dit onderdeel mag niet bij de kluis.');
    if (r === 'ERROR:KEYGONE') throw new Error('De sleutel van het slot bestaat niet meer (schermvergrendeling van de telefoon weggehaald of gewijzigd). Zet je back-up terug via Instellingen › Back-up.');
    if (typeof r === 'string' && r.startsWith('ERROR:')) throw new Error(r.slice(6));
    return r;
  };

  // ---------------------------------------------------------------- IndexedDB
  function idb(name, store) {
    store = store || 'items';
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () => r.result.objectStoreNames.contains(store) || r.result.createObjectStore(store);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then(db => new Promise((res, rej) => {
      const t = db.transaction(store, mode), s = t.objectStore(store);
      let out;
      Promise.resolve(fn(s)).then(v => { out = v; });
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    }));
    const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return {
      get: k => tx('readonly', s => req(s.get(k))),
      put: (k, v) => tx('readwrite', s => { s.put(v, k); }),
      del: k => tx('readwrite', s => { s.delete(k); }),
      clear: () => tx('readwrite', s => { s.clear(); }),
      keys: () => tx('readonly', s => req(s.getAllKeys())),
      all: () => tx('readonly', s => req(s.getAll())),
      putMany: entries => tx('readwrite', s => { entries.forEach(([k, v]) => s.put(v, k)); })
    };
  }
  const fileDb = idb('w2-bestanden');

  // ---------------------------------------------------------------- slot
  const lock = {
    available: () => native && has('lockStatus'),
    status() {
      if (!lock.available()) return { can: 'nohw', unlocked: true, areas: {} };
      try { return JSON.parse(N.lockStatus()); } catch (e) { return { can: 'nohw', unlocked: true, areas: {} }; }
    },
    isOn: area => !!lock.status().areas[area],
    needed(area) { const s = lock.status(); return !!s.areas[area] && !s.unlocked && s.can === 'ok'; },
    /** Vingerafdruk/pincode vragen. Geeft true bij succes. */
    unlock(title) {
      if (!lock.available()) return Promise.resolve(true);
      return ask('lock', req => N.unlock(req, title || '')).then(ev => ev.state === 'ok');
    },
    /** Slot aan/uit; geeft {ok, state}. state 'none' = telefoon heeft geen schermvergrendeling. */
    set(area, on) {
      if (!lock.available()) return Promise.resolve({ ok: false, state: 'nohw' });
      return ask('lock', req => N.setLock(req, area, !!on)).then(ev => ({ ok: ev.state === 'ok', state: ev.state }));
    },
    lockNow() { has('lockNow') && N.lockNow(); }
  };

  // ---------------------------------------------------------------- geheime gegevens per onderdeel
  const secret = {
    get(area, def) {
      if (!native) return Promise.resolve(get('geheim-' + area, def));
      const r = check(N.secretGet(area), area);
      return Promise.resolve(r ? JSON.parse(r) : def);
    },
    set(area, val) {
      if (!native) { set('geheim-' + area, val); return Promise.resolve(); }
      check(N.secretPut(area, JSON.stringify(val)), area);
      return Promise.resolve();
    }
  };

  // ---------------------------------------------------------------- bestanden
  const toB64 = blob => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
  const fromB64 = (b64, mime) => {
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: mime || 'application/octet-stream' });
  };
  const files = {
    /** Bestand (File/Blob) versleuteld bewaren; geeft {id, name, size, mime, added}. */
    async put(area, file) {
      const id = uid();
      const b64 = await toB64(file);
      if (native) check(N.filePut(area, id, b64), area);
      else await fileDb.put(area + '/' + id, b64);
      return { id, name: file.name || 'bestand', size: file.size || 0, mime: file.type || mimeOf(file.name), added: Date.now() };
    },
    async get(area, id) {
      if (native) return check(N.fileGet(area, id), area);
      return (await fileDb.get(area + '/' + id)) || '';
    },
    async putRaw(area, id, b64) {
      if (native) check(N.filePut(area, id, b64), area);
      else await fileDb.put(area + '/' + id, b64);
    },
    async list(area) {
      if (native) return JSON.parse(N.fileList(area));
      return (await fileDb.keys()).filter(k => k.startsWith(area + '/')).map(k => k.slice(area.length + 1));
    },
    async del(area, id) {
      if (native) check(N.fileDel(area, id), area);
      else await fileDb.del(area + '/' + id);
    },
    /** Openen met een andere app (pdf-lezer, foto's, wallet…). */
    async open(area, f) {
      if (native) { check(N.fileOpen(area, f.id, f.name, f.mime || mimeOf(f.name)), area); return; }
      const b64 = await files.get(area, f.id);
      if (!b64) throw new Error('Bestand niet gevonden');
      const url = URL.createObjectURL(fromB64(b64, f.mime));
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    },
    /** Kleine afbeelding als voorbeeld (data-URL), alleen voor plaatjes. */
    async thumb(area, f) {
      if (!/^image\//.test(f.mime || '')) return '';
      const b64 = await files.get(area, f.id);
      return b64 ? 'data:' + f.mime + ';base64,' + b64 : '';
    }
  };
  function mimeOf(name) {
    const e = String(name || '').toLowerCase().split('.').pop();
    return ({ pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', gif: 'image/gif',
      doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain',
      pkpass: 'application/vnd.apple.pkpass', html: 'text/html', ics: 'text/calendar' })[e] || 'application/octet-stream';
  }

  // ---------------------------------------------------------------- bewaren als
  function saveAs(name, mime, b64) {
    if (has('saveAs')) return ask('saved', req => N.saveAs(req, name, mime, b64)).then(ev => ev.state);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(fromB64(b64, mime));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return Promise.resolve('ok');
  }

  // ---------------------------------------------------------------- back-up (versleuteld met een wachtwoord)
  const AREAS = ['kluis', 'reizen'];
  const IDBS = ['w2-recepten', 'w2-recepten-foto', 'w2-verzameling', 'w2-verzameling-foto', 'w2-wijn-foto', 'w2-drank-foto', 'w2-planten-foto', 'w2-judo-foto', 'w2-spullen-foto', 'w2-bonnen-foto'];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
  const u8b = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  // Nieuwe back-ups: 600.000 rondes (OWASP-advies voor PBKDF2-SHA256). Oude back-ups noemen hun eigen aantal in "kdf".
  const ROUNDS = 600000, MIN_PASS = 10;
  async function passKey(password, salt, rounds) {
    const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: rounds || ROUNDS, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const roundsOf = kdf => { const m = /^PBKDF2-SHA256-(\d+)$/.exec(kdf || ''); return m ? +m[1] : 210000; };
  // Alles uit localStorage behalve wat alleen voor deze telefoon/sessie telt.
  const SKIP_LOCAL = /^w2-upd-(last|new)$/;
  function lokaalErin(data) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !SKIP_LOCAL.test(k)) data.local[k] = localStorage.getItem(k);
    }
  }
  /** De geheime gegevens en bestanden van één onderdeel (Kluis, Reizen …) in de back-up. */
  async function kluisErin(data, a, progress) {
    data.secret[a] = await secret.get(a, null);
    data.files[a] = {};
    const ids = await files.list(a);
    for (let i = 0; i < ids.length; i++) {
      progress(`Bestanden ${a}: ${i + 1} van ${ids.length}`);
      data.files[a][ids[i]] = await files.get(a, ids[i]);
    }
  }
  /** Versleutelen met het wachtwoord (PBKDF2 + AES-GCM); geeft de inhoud van het back-upbestand. */
  async function versleutel(data, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    if (String(password || '').length < MIN_PASS) throw new Error('Kies een wachtwoord van minstens ' + MIN_PASS + ' tekens.');
    const key = await passKey(password, salt, ROUNDS);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data))));
    return JSON.stringify({ w2backup: 1, kdf: 'PBKDF2-SHA256-' + ROUNDS, salt: b64u(salt), iv: b64u(iv), data: b64u(ct) });
  }
  /** Back-upbestand openen met het wachtwoord: de gegevens, of een fout. */
  async function ontsleutel(file, password) {
    const outer = JSON.parse(await file.text());
    if (!outer || outer.w2backup !== 1) throw new Error('Dit is geen W2-back-up.');
    const key = await passKey(password, u8b(outer.salt), roundsOf(outer.kdf));
    let plain;
    try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8b(outer.iv) }, key, u8b(outer.data)); }
    catch (e) { throw new Error('Wachtwoord klopt niet.'); }
    return JSON.parse(dec.decode(plain));
  }
  /** Geheime gegevens en bestanden van één onderdeel terugzetten. */
  async function kluisTerug(data, a, progress) {
    if (data.secret && data.secret[a] != null) await secret.set(a, data.secret[a]);
    const fs = (data.files || {})[a] || {};
    const ids = Object.keys(fs);
    for (let i = 0; i < ids.length; i++) { progress(`Bestanden ${a}: ${i + 1} van ${ids.length}`); await files.putRaw(a, ids[i], fs[ids[i]]); }
  }
  async function idbTerug(data, name, progress) {
    const rows = (data.idb || {})[name];
    if (rows && rows.length) { progress(name.includes('verzameling') ? 'Verzameling…' : 'Recepten…'); await idb(name).putMany(rows); }
  }
  /** Status van de automatische back-up uit de app, of null (geen app of kapot). */
  function autoStatusVan() {
    if (!native || !N.autoBackupStatus) return null;
    try { return JSON.parse(N.autoBackupStatus()); } catch (e) { return null; }
  }
  const backup = {
    /** Alles verzamelen, versleutelen en laten bewaren. Geeft 'ok' | 'cancel' | 'error'. */
    async make(password, progress) {
      progress = progress || (() => {});
      if (AREAS.some(a => lock.needed(a)) && !(await lock.unlock('Back-up maken'))) return 'cancel';
      const data = { v: 1, made: new Date().toISOString(), local: {}, secret: {}, files: {}, idb: {} };
      progress('Gegevens verzamelen…');
      lokaalErin(data);
      for (const a of AREAS) await kluisErin(data, a, progress);
      data.idb = {};
      for (const name of IDBS) {
        progress('Recepten…');
        const db = idb(name), keys = await db.keys(), vals = await db.all();
        data.idb[name] = keys.map((k, i) => [k, vals[i]]);
      }
      progress('Versleutelen…');
      const file = await versleutel(data, password);
      const d = new Date(), name = `W2-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.w2backup`;
      progress('Kies waar je hem bewaart…');
      const st = await saveAs(name, 'application/octet-stream', b64u(enc.encode(file)));
      if (st === 'ok') set('backup-last', Date.now());
      return st;
    },
    /** Automatische back-up (vanaf native 9): de gewone gegevens verzamelen; de app voegt Kluis en Reizen toe,
        versleutelt met het opgeslagen wachtwoord en schrijft naar het gekozen bestand. Alleen als het tijd is. */
    async auto(force) {
      const st = autoStatusVan();
      if (!st) return 'n/a';
      if (!force && !st.due) return 'not-due';
      if (!st.hasFile || !st.hasPass) return 'setup';
      const data = { v: 1, made: new Date().toISOString(), local: {}, secret: {}, files: {}, idb: {} };
      lokaalErin(data);
      for (const name of IDBS) {
        try { const db = idb(name), keys = await db.keys(), vals = await db.all(); data.idb[name] = keys.map((k, i) => [k, vals[i]]); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'gegevens'); }
      }
      N.autoBackupRun(JSON.stringify(data), !!force);
      return 'started';
    },
    autoStatus() { try { return native && N.autoBackupStatus ? JSON.parse(N.autoBackupStatus()) : null; } catch (e) { return null; } },
    /** Back-upbestand terugzetten. Gooit een fout bij verkeerd wachtwoord. */
    async restore(file, password, progress) {
      progress = progress || (() => {});
      const data = await ontsleutel(file, password);
      if (AREAS.some(a => lock.needed(a)) && !(await lock.unlock('Back-up terugzetten'))) return 'cancel';
      progress('Gegevens terugzetten…');
      Object.entries(data.local || {}).forEach(([k, v]) => { if (SKIP_LOCAL.test(k)) return; try { localStorage.setItem(k, v); } catch (e) { stil(e, 'opslaan'); } });
      for (const a of AREAS) await kluisTerug(data, a, progress);
      for (const name of IDBS) await idbTerug(data, name, progress);
      return 'ok';
    }
  };

  // ---------------------------------------------------------------- datums (lokaal, zonder tijdzone-gedoe)
  const pad = n => String(n).padStart(2, '0');
  const date = {
    today() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; },
    parse(s) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; },
    /** Dagen van vandaag tot s (negatief = voorbij). */
    days(s) { const d = date.parse(s); if (!d) return null; const t = date.parse(date.today()); return Math.round((d - t) / 864e5); },
    nice(s, opts) { const d = date.parse(s); return d ? d.toLocaleDateString('nl-NL', opts || { weekday: 'short', day: 'numeric', month: 'short' }) : ''; },
    /** "vandaag", "morgen", "over 12 dagen", "3 dagen geleden" */
    rel(n) {
      if (n == null) return '';
      if (n === 0) return 'vandaag';
      if (n === 1) return 'morgen';
      if (n === -1) return 'gisteren';
      if (n > 1) return n < 60 ? `over ${n} dagen` : n < 365 ? `over ${Math.round(n / 7)} weken` : `over ${Math.round(n / 30.4)} maanden`;
      return `${-n} dagen geleden`;
    },
    /** Volgende verjaardag (YYYY-MM-DD) bij een geboortedatum met of zonder jaar ("--MM-DD"). */
    nextBirthday(s) {
      const m = /(\d{4}|-)-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return null;
      const t = date.parse(date.today());
      let y = t.getFullYear();
      let d = new Date(y, m[2] - 1, +m[3]);
      if (d < t) d = new Date(++y, m[2] - 1, +m[3]);
      return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, age: /\d{4}/.test(m[1]) ? d.getFullYear() - +m[1] : null };
    }
  };

  // Laatst geopende onderdelen, voor snelkoppelingen op het overzicht
  function recent(id) {
    const r = get('recent', []).filter(x => x !== id);
    r.unshift(id);
    set('recent', r.slice(0, 8));
  }

  // ---------------------------------------------------------------- overzicht en de widget Aftellen
  // Wat er op het overzicht staat, gemaakt uit de samenvattingen die de onderdelen zelf bijhouden (dash-*).
  // Hier en niet in start.js, zodat de widget op het startscherm ook bijwerkt als je iets afvinkt in een
  // onderdeel en de app daarna dichtdoet (zonder eerst terug naar het overzicht te gaan).
  const DASH_KEYS = new Set(['dash-reizen', 'aftellen', 'cadeaus', 'dash-kluis', 'dash-samen', 'dash-judo', 'dash-huis', 'dash-rai', 'dash-planten', 'weekmenu']);
  /** Het grote getal links: zoveel dagen (of iets anders op de dag zelf / als het te laat is). */
  const dagenGroot = d => `<b>${d}</b><small>${d === 1 ? 'dag' : 'dagen'}</small>`;
  const grootOfVandaag = (d, vandaag) => (d === 0 ? vandaag : dagenGroot(d));
  /** Wat er bij een reis als eerstvolgende te regelen staat. */
  function volgendeTaak(D, r) {
    const nd = D.date.days(r.next.dl), tx = r.next.t.length > 34 ? r.next.t.slice(0, 32) + '…' : r.next.t;
    return `${nd === 0 ? 'Vandaag' : nd === 1 ? 'Morgen' : 'Uiterlijk ' + D.date.nice(r.next.dl, { day: 'numeric', month: 'short' })}: ${tx}`;
  }
  function reisChips(D, r, pack) {
    const chips = [];
    if (pack[1]) chips.push(`${pack[0]}/${pack[1]} ingepakt`);
    if (r.docs) chips.push(`${r.docs} document${r.docs === 1 ? '' : 'en'}`);
    if (r.todo && r.todo[1]) chips.push(`${r.todo[0]}/${r.todo[1]} geregeld`);
    if (r.late) chips.push(`${r.late} te regelen te laat`);
    else if (r.next) chips.push(volgendeTaak(D, r));
    return chips;
  }
  /** Overzicht: Reizen */
  function dashReizen(D, items) {
    (D.get('dash-reizen', []) || []).forEach(r => {
      const dv = D.date.days(r.van), dt = D.date.days(r.tot || r.van);
      if (dt == null || dt < 0) return;
      const pack = r.pack || [0, 0];
      const chips = reisChips(D, r, pack);
      const now = dv <= 0;
      const len = D.date.days(r.tot) - D.date.days(r.van) + 1;
      items.push({
        days: now ? 0 : dv, href: 'reizen/index.html#' + r.id, c: '#2ec4b6', ci: '#06231f',
        big: now ? `<b>${1 - dv}</b><small>van ${len}</small>` : dagenGroot(dv),
        title: `${r.emoji || '✈️'} ${r.naam}`,
        sub: now ? 'Nu op reis · tot ' + D.date.nice(r.tot) : reisWanneer(D, r),
        meter: pack[1] ? pack[0] / pack[1] : null, chips
      });
    });
  }
  const reisWanneer = (D, r) => D.date.nice(r.van, { weekday: 'long', day: 'numeric', month: 'long' }) + (r.tot && r.tot !== r.van ? ' – ' + D.date.nice(r.tot, { day: 'numeric', month: 'short' }) : '');
  /** Overzicht: Aftellen: evenementen en verjaardagen */
  function dashAftellen(D, items) {
    const af = D.get('aftellen', { events: [], jarigen: [] }) || {};
    (af.events || []).forEach(ev => {
      const d = D.date.days(ev.datum);
      if (d == null || d < 0) return;
      const done = (ev.lijst || []).filter(x => x.ok).length, tot = (ev.lijst || []).length;
      items.push({
        days: d, href: 'aftellen/index.html#' + ev.id, c: ev.kleur || '#ff6b6b', ci: '#fff',
        big: grootOfVandaag(d, '<b>!</b><small>vandaag</small>'),
        title: `${ev.emoji || '📅'} ${ev.naam}`,
        sub: D.date.nice(ev.datum, { weekday: 'long', day: 'numeric', month: 'long' }) + (ev.waar ? ' · ' + ev.waar : ''),
        meter: tot ? done / tot : null, chips: tot ? [`${done}/${tot} klaar`] : []
      });
    });
    const cad = (D.get('cadeaus', null) || {}).ideeen || [];
    (af.jarigen || []).forEach(j => jarige(D, items, j, cad));
  }
  /** Wie vandaag jarig is, met of er al een cadeau(-idee) is. Verjaardagen tellen niet af: alleen op de dag zelf. */
  function jarige(D, items, j, cad) {
    const nb = D.date.nextBirthday(j.datum);
    if (!nb) return;
    const d = D.date.days(nb.date);
    if (d !== 0) return;
    const ideeen = cad.filter(i => String(i.voor || '').trim().toLowerCase() === String(j.naam).trim().toLowerCase() && i.status !== 'gegeven');
    items.push({
      days: 0, href: 'aftellen/index.html#jarigen', c: '#ffb3c7', ci: '#3d0f1c',
      big: '<b>🎉</b><small>vandaag</small>',
      title: jarigTitel(j, nb), sub: 'Vandaag jarig!', chips: cadeauChips(ideeen), jarig: { naam: j.naam, wordt: nb.age }
    });
  }
  const jarigTitel = (j, nb) => `🎂 ${j.naam}${nb.age ? ' wordt ' + nb.age : ' is jarig'}`;
  /** Verjaardagen van vandaag tot en met zoveel dagen verder, eerste eerst: [{naam, datum, titel}]. */
  function jarigen(n) {
    return ((get('aftellen', null) || {}).jarigen || []).map(j => ({ j, nb: date.nextBirthday(j.datum) })).filter(x => x.nb && date.days(x.nb.date) <= n)
      .map(({ j, nb }) => ({ naam: j.naam, datum: nb.date, titel: jarigTitel(j, nb) })).sort((a, b) => a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0);
  }
  function cadeauChips(ideeen) {
    if (ideeen.length) return [ideeen.some(i => i.status === 'gekocht') ? '🛍️ cadeau gekocht' : `💡 ${ideeen.length} cadeau-idee${ideeen.length === 1 ? '' : 'ën'}`];
    return [];
  }
  /** Overzicht: Kluis: documenten die bijna verlopen */
  function dashKluis(D, items) {
    (D.get('dash-kluis', []) || []).forEach(k => {
      const d = D.date.days(k.verloopt);
      if (d == null || d > 60) return;
      items.push({
        days: Math.max(d, 0), href: 'kluis/index.html', c: '#f2b53a', ci: '#2b2414',
        big: d < 0 ? '<b>!</b><small>verlopen</small>' : dagenGroot(d),
        title: `🔐 ${k.titel}`, sub: d < 0 ? 'Verlopen op ' + D.date.nice(k.verloopt) : 'Verloopt ' + D.date.nice(k.verloopt, { day: 'numeric', month: 'long', year: 'numeric' }), chips: []
      });
    });
  }
  const klusGroot = d => (d < 0 ? '<b>!</b><small>te laat</small>' : grootOfVandaag(d, '<b>✓</b><small>vandaag</small>'));
  /** Overzicht: Samen: to-do's met een datum (voor mij, samen of niemand in het bijzonder) */
  function dashSamen(D, items) {
    const sm = D.get('dash-samen', null);   // weg na ontkoppelen
    ((sm && sm.todo) || []).forEach(td => {
      const d = D.date.days(td.datum);
      if (d == null || d > 7) return;
      const l = (sm.lijsten || []).find(x => x.id === td.lijst) || {};
      items.push({
        days: Math.max(d, 0), href: 'samen/index.html#l=' + td.lijst, c: l.kleur || '#4d8dff', ci: '#0c1530',
        big: klusGroot(d),
        title: `${l.emoji || '✅'} ${td.tekst}`, sub: (l.naam || 'To-do') + (td.wie === 'samen' ? ' · samen' : ''), chips: []
      });
    });
  }
  /** Overzicht: Judo: examen */
  function dashJudo(D, items) {
    const ju = D.get('dash-judo', null);
    if (ju && ju.examen) {
      const d = D.date.days(ju.examen);
      if (d != null && d >= 0) items.push({
        days: d, href: 'judo/index.html', c: '#5b9bff', ci: '#06122a',
        big: grootOfVandaag(d, '<b>🥋</b><small>vandaag</small>'),
        title: `🥋 Examen ${ju.naam}`, sub: D.date.nice(ju.examen, { weekday: 'long', day: 'numeric', month: 'long' }),
        meter: ju.pct, chips: [`${ju.klaar}/${ju.tot} zit erin`, ju.week + '/' + ju.doel + ' trainingen deze week']
      });
    }
  }
  /** Overzicht: RAI-examen: aftellen, paraatheid en of de dagchallenge al gedaan is */
  function dashRai(D, items) {
    const rai = D.get('dash-rai', null);
    if (rai && rai.examen) {
      const d = D.date.days(rai.examen);
      if (d != null && d >= 0) items.push({
        days: d, href: 'rai/index.html', c: '#9d8cff', ci: '#120b33',
        big: grootOfVandaag(d, '<b>🎓</b><small>vandaag</small>'),
        title: '🎓 RAI-examen', sub: `${rai.label} · readiness ${Math.round((rai.ready || 0) * 100)}%`,
        meter: rai.ready, chips: [`${rai.done}/${rai.total} lessen`, rai.vandaag ? '✓ challenge van vandaag gedaan' : '🎯 challenge van vandaag staat klaar', ...(rai.streak ? [`🔥 ${rai.streak} ${rai.streak === 1 ? 'dag' : 'dagen'}`] : [])]
      });
    }
  }
  /** Overzicht: Huis: klusjes die (bijna) moeten */
  function dashHuis(D, items) {
    (D.get('dash-huis', []) || []).forEach(k => {
      const d = D.date.days(k.datum);
      if (d == null || d > 3) return;
      items.push({
        days: Math.max(d, 0), href: 'huis/index.html', c: '#7fd1ff', ci: '#04202e',
        big: klusGroot(d),
        title: `${k.emoji} ${k.naam}`, sub: d < 0 ? `${-d} ${d === -1 ? 'dag' : 'dagen'} te laat` : 'Klusje in huis', chips: []
      });
    });
  }
  /** Overzicht: Planten die vandaag (of al eerder) water nodig hebben, samen op één kaart */
  function dashPlanten(D, items) {
    const nu = (D.get('dash-planten', []) || []).filter(p => D.date.days(p.datum) != null && D.date.days(p.datum) <= 0);
    if (!nu.length) return;
    items.push({
      days: 0, href: 'planten/index.html', c: '#7ccf7a', ci: '#0b240c', big: `<b>${nu.length}</b><small>water</small>`,
      title: nu.length === 1 ? `${nu[0].naam} heeft water nodig` : `${nu.length} planten hebben water nodig`, sub: nu.length === 1 ? 'Voel eerst even aan de aarde' : nu.slice(0, 4).map(p => p.naam).join(', '), chips: []
    });
  }
  /** Overzicht: Vanavond op het menu */
  function dashMenu(D, items, t) {
    const wmd = ((D.get('weekmenu', null) || {}).dagen || {})[t];
    const wm = wmd ? { titel: wmd.recept || wmd.opt ? wmd.titel : String(wmd.tekst || '').replace(/^\S{1,2}\s/, ''), id: wmd.recept } : null;
    if (wm && wm.titel) items.push({ days: 0.5, href: wm.id ? 'recepten/index.html#' + wm.id : 'weekmenu/index.html#dag=' + t, c: '#ffb347', ci: '#2b1500', big: '<b>🍲</b><small>vanavond</small>', title: wm.titel, sub: 'Op het weekmenu', chips: [] });
  }
  /** Verjaardagen voor de widget apart doorgeven: de widget (native 32) laat ze alleen op de dag zelf zien, ook als de app dicht blijft.
      Een oudere app-versie kent deze sleutel niet en doet er niets mee. */
  function publishJarig() {
    const l = jarigen(60).slice(0, 20).map(x => ({ titel: x.titel, datum: x.datum })), sig = JSON.stringify(l);
    if (sig === dash.lastJarig || (!l.length && !get('widget-jarig', false))) return;
    dash.lastJarig = sig; set('widget-jarig', l.length > 0); W2.publish('overzicht-jarig', l);
  }
  const dash = {
    jarigen,
    items() {
      const D = window.W2D;
      const t = D.date.today();
      const items = [];
      [dashReizen, dashAftellen, dashKluis, dashSamen, dashJudo, dashRai, dashHuis, dashPlanten, dashMenu].forEach(f => f(D, items, t));
      items.sort((a, b) => a.days - b.days);
      return items;
    },
    /** De eerstvolgende dingen doorgeven aan de widget (vanaf native 9; daarvoor doet het niets). */
    publish(items) {
      try {
        if (!(window.W2 && W2.publish)) return;
        items = items || dash.items();
        const base = date.parse(date.today());
        const iso = d => { const x = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
        const w = items.filter(it => Number.isInteger(it.days)).slice(0, 6).map(it => ({ titel: it.title, datum: iso(it.days), open: it.href }));
        const sig = JSON.stringify(w);
        if (sig !== dash.last) { dash.last = sig; W2.publish('overzicht', w); }
        else if (W2.vers) W2.vers('overzicht');
        publishJarig();
      } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'widget bijwerken'); }
    },
    last: null, lastJarig: null
  };
  let dashT = 0;
  const dashSoon = () => { clearTimeout(dashT); dashT = setTimeout(() => { dashT = 0; dash.publish(); }, 250); };
  /** Opslaan; verandert er iets wat op het overzicht staat, dan gaat de widget mee. */
  function setPub(k, v) { const r = set(k, v); if (DASH_KEYS.has(k)) dashSoon(); return r; }

  backup.MIN_PASS = MIN_PASS;
  window.W2D = { inApp, native, outdated, get, set: setPub, uid, idb, lock, secret, files, saveAs, backup, date, recent, Locked, mimeOf, toB64, dash };
  // Bij het verlaten van een pagina (terug, app dicht) niet op de vertraging wachten
  addEventListener('pagehide', () => { if (dashT) { clearTimeout(dashT); dashT = 0; dash.publish(); } });
})();
