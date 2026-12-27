/* W2 Apps — Samen: lijsten delen tussen telefoons via een Firebase Realtime Database.

   Geen accounts. Wie dezelfde koppelcode heeft (16 tekens), deelt dezelfde "ruimte":
   - uit de code worden twee dingen afgeleid (HKDF-SHA256): de ruimte-id (pad in Firebase) en een AES-GCM-sleutel;
   - alles wat naar Firebase gaat is per lijst/item versleuteld ({v: iv+versleuteld, t: tijd}),
     dus in Firebase staat alleen onleesbare tekst en de code zelf gaat nooit over de lijn;
   - live meelezen via de REST-stream (EventSource); lukt dat niet, dan elke paar seconden ophalen;
   - wijzigingen gaan eerst lokaal (direct zichtbaar, ook zonder internet) en daarna via een wachtrij naar Firebase.
     Laatste wijziging per item wint.

   Opslag op de telefoon (W2D): samen-cfg (code, server, wie ben ik), samen-data (ontsleutelde kopie),
   samen-queue (wat nog verstuurd moet), dash-samen (samenvatting voor het startscherm).

   Laden ná w2.js en w2data.js. */
(function () {
  const D = window.W2D;

  // Standaard-database (Firebase Realtime Database van Wouter). Leeg = vragen bij het koppelen.
  // window.W2_SAMEN_URL: alleen voor tests (nep-Firebase), net als W2_INET_URL bij spelen via internet.
  const DEFAULT_URL = window.W2_SAMEN_URL || 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';

  // lijsten/items/leden: Samen-lijsten. reizen/recepten/aftellen: gedeelde onderdelen (via deel.js).
  // bestanden: beschrijving van een gedeeld bestand; de inhoud staat in stukjes onder /s/<ruimte>/<id>/<n>.
  const KINDS = ['lijsten', 'items', 'leden', 'reizen', 'recepten', 'aftellen', 'bestanden', 'weekmenu', 'kosten', 'verzameling', 'planten', 'bier', 'voorraad', 'bak', 'prikker', 'uiteten', 'bonnen', 'spullen', 'smaak', 'wijn', 'drank'];
  const BASIC = new Set(['lijsten', 'items', 'leden']);
  // Niet als leesbare kopie op de telefoon bewaren: Reizen heeft zijn eigen versleutelde opslag achter het slot.
  const PRIVATE = new Set(['reizen']);
  const CHUNK = 1500000;   // tekens per stukje van een bestand
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // geen I, O, 0, 1

  // ---------------------------------------------------------------- koppelcode
  function newCode() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return Array.from(a, b => ALPHA[b & 31]).join('');
  }
  const prettyCode = c => (c || '').replace(/(.{4})(?=.)/g, '$1-');
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  /** Haalt code en (eventueel) server uit wat iemand plakt: alleen de code, of het hele uitnodigingsbericht. */
  function parseInvite(text) {
    const t = String(text || '');
    const url = (/(https:\/\/[a-z0-9.-]+\.(?:firebaseio\.com|firebasedatabase\.app))/i.exec(t) || [])[1] || '';
    const m = /code\s*[:=]?\s*([A-Z0-9][A-Z0-9 -]{14,30})/i.exec(t);
    const cand = [m && m[1], t.replace(/https?:\/\/\S+/g, '')];
    const code = cand.map(codeUit).find(x => x.length === 16) || '';
    const valid = code.length === 16 && [...code].every(ch => ALPHA.includes(ch));
    return { code: valid ? code : '', url: url.toLowerCase(), badCode: !!code && !valid };
  }
  /** De code (16 tekens, of korter als het niet past) uit een stukje tekst. */
  function codeUit(c) {
    if (!c) return '';
    const groups = c.toUpperCase().match(/[A-Z0-9]{4}(?:[\s-]?[A-Z0-9]{4}){3}/);
    return cleanCode(groups ? groups[0] : c);
  }
  const cleanUrl = u => String(u || '').trim().replace(/\/+$/, '').toLowerCase();
  const urlOk = u => /^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)$/.test(cleanUrl(u)) || (!!window.W2_SAMEN_URL && cleanUrl(u) === cleanUrl(window.W2_SAMEN_URL));

  // ---------------------------------------------------------------- sleutels
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = buf => { let s = ''; new Uint8Array(buf).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');

  async function derive(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode('w2-samen:' + code), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const salt = enc.encode('w2-samen-v1');
    const roomBits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('ruimte') }, base, 128);
    const key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('sleutel') }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { room: hex(roomBits), key };
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    const out = new Uint8Array(12 + ct.byteLength);
    out.set(iv); out.set(new Uint8Array(ct), 12);
    return b64(out);
  }
  async function open(key, v) {
    const raw = unb64(v);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
    return JSON.parse(dec.decode(pt));
  }

  // ---------------------------------------------------------------- binnenkomend veilig maken
  // Wat een ander groepslid stuurt, komt op deze telefoon in pagina's terecht. Velden die pagina's vaak zonder
  // esc() neerzetten (id, emoji, kleur, plaatjes) worden hier al bij binnenkomst schoongemaakt, zodat een kapotte
  // of kwaadwillende versie bij een ander geen script in de pagina kan krijgen. Gewone tekst blijft zoals hij is.
  const ID_OK = /^[\w:.@+-]{0,160}$/;
  const isIdVeld = k => k === 'id' || /Id$/.test(k) || k === 'door' || k === 'wie' || k === 'kok' || k === 'betaald';
  const EMOJI_VELD = new Set(['emoji', 'em', 'ico', 'icon', 'cat']);
  const KLEUR_VELD = new Set(['kleur', 'color', 'kl']);
  const PLAATJE_VELD = new Set(['foto', 'img', 'plaatje', 'src', 'thumb', 'afbeelding']);
  const geenHtml = s => s.replace(/[<>"'`&\\]/g, '');
  /** Per soort veld: hoe een tekst schoon wordt (undefined = weglaten). De eerste soort die past, telt. */
  const VELD_SCHOON = [
    [isIdVeld, v => ID_OK.test(v) ? v : v.replace(/[^\w:.@+-]/g, '').slice(0, 160)],
    [k => EMOJI_VELD.has(k), v => geenHtml(v).slice(0, 40)],
    [k => KLEUR_VELD.has(k), v => /^#[0-9a-f]{3,8}$/i.test(v) || /^[a-z-]{1,24}$/i.test(v) ? v : undefined],
    [k => k === 'crop', v => /^[A-Za-z0-9+/=]*$/.test(v) ? v : undefined],
    [k => PLAATJE_VELD.has(k), v => /[<>"'`\s\\]/.test(v) || /^\s*(javascript|vbscript):/i.test(v) ? undefined : v]
  ];
  function schoonWaarde(k, v) {
    if (typeof v !== 'string') return v;
    const soort = VELD_SCHOON.find(([is]) => is(k));
    return soort ? soort[1](v) : v;
  }
  function schoon(v, k, diep) {
    const d = diep || 0;
    if (d > 40) return undefined;
    if (Array.isArray(v)) return v.map(x => schoon(x, k, d + 1)).filter(x => x !== undefined);
    if (v && typeof v === 'object') return schoonObject(v, d);
    return k ? schoonWaarde(k, v) : v;
  }
  const GEVAARLIJK = new Set(['__proto__', 'constructor', 'prototype']);
  function schoonObject(v, d) {
    const o = {};
    for (const [kk, x] of Object.entries(v)) {
      if (GEVAARLIJK.has(kk)) continue;
      const c = schoon(x, kk, d + 1);
      if (c !== undefined) o[kk] = c;
    }
    return o;
  }

  /** Een fout die niet hoeft te storen: alleen bewaren voor Ontwikkeling (als W2 er is). */
  function meldStil(e, soort) { if (globalThis.W2 && W2.stil) W2.stil(e, soort); }
  /** Het database-adres netjes, of een Error als het geen Firebase-adres is. */
  function goedeUrl(u) {
    const url = cleanUrl(u || DEFAULT_URL);
    if (!urlOk(url)) throw new Error('Dat database-adres klopt niet. Het eindigt op firebaseio.com of firebasedatabase.app.');
    return url;
  }
  const DB_FOUT = {
    401: 'De database weigert toegang. Staan de regels in Firebase goed?', 403: 'De database weigert toegang. Staan de regels in Firebase goed?',
    404: 'Database niet gevonden. Klopt het adres?'
  };
  /** Alles wat in een ruimte staat (versleuteld), of een Error met een Nederlandse uitleg. */
  async function haalRuimte(url, room) {
    const r = await fetch(url + '/r/' + room + '.json', { cache: 'no-store' }).catch(() => null);
    if (!r) throw new Error('Geen verbinding met de database. Heb je internet?');
    if (DB_FOUT[r.status]) throw new Error(DB_FOUT[r.status]);
    if (!r.ok) throw new Error('De database gaf een fout (' + r.status + ').');
    return r.json();
  }
  /** De leden die bij een code al in de ruimte staan (ontsleuteld), oudste eerst. */
  async function leesLeden(key, all) {
    const leden = [];
    for (const [id, node] of Object.entries(all.leden || {})) {
      if (!ID_OK.test(id)) continue;
      try { const m = schoon(await open(key, node.v)); leden.push(Object.assign({ id }, m)); } catch (e) { meldStil(e, 'lid lezen'); }
    }
    return leden.sort((a, b) => (a.sinds || 0) - (b.sinds || 0));
  }
  /** Wie je bent in de groep: dezelfde persoon als iemand die al lid is (tweede apparaat), of nieuw. */
  function nieuwLid(opts) {
    if (opts.als) return { id: opts.als.id, naam: opts.als.naam, kleur: opts.als.kleur || '#ffc83d' };
    return { id: D.uid(), naam: (opts.naam || '').trim() || 'Ik', kleur: opts.kleur || '#ffc83d' };
  }
  /** Web-push uitzetten bij het tussenstation (als deze telefoon ingeschreven was). */
  async function pushUit(PUSH, k, reg) {
    try {
      const sub = reg && await reg.pushManager.getSubscription();
      if (sub) await fetch(PUSH + '/uit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room: k.room, endpoint: sub.endpoint }) });
    } catch (e) { meldStil(e, 'verbinding'); }
  }
  /** Mag deze browser meldingen geven (en anders: vragen)? */
  const magMelden = async () => Notification.permission === 'granted' || await Notification.requestPermission() === 'granted';
  /** Inschrijven voor web-push bij het tussenstation. true = gelukt. */
  async function pushAan(cs, k, reg) {
    const { b64u, PUSH, stil } = cs;
    try {
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const r = await fetch(PUSH + '/sleutel'); if (!r.ok) return false;
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u((await r.json()).key) });
      }
      const r = await fetch(PUSH + '/aan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room: k.room, me: cs.cfg.me ? cs.cfg.me.id : '', sub: sub.toJSON(), uit: stil() }) });
      return r.ok;
    } catch (e) { return false; }
  }
  /** "Wouter zette 3 dingen op 🛒 Boodschappen". */
  function pushTitel(cs, lijst, n) {
    const l = cs.data.lijsten && cs.data.lijsten[lijst];
    const naam = l ? ((l.emoji || '') + ' ' + (l.naam || 'Lijst')).trim() : 'een gedeelde lijst';
    return (cs.cfg.me.naam || 'Iemand') + ' zette ' + (n === 1 ? 'iets' : n + ' dingen') + ' op ' + naam;
  }
  /** Een nieuwe groep begint met Boodschappen (alleen je eerste Samen) en To-do's. */
  function eersteLijsten(put, slot, me) {
    const now = Date.now();
    if (!slot) put('lijsten', D.uid(), { naam: 'Boodschappen', soort: 'boodschappen', emoji: '🛒', kleur: '#5ee07a', pos: 1, door: me.id, gemaakt: now });
    put('lijsten', D.uid(), { naam: "To-do's", soort: 'todo', emoji: '✅', kleur: '#4d8dff', pos: 2, door: me.id, gemaakt: now + 1 });
  }
  /** De eerste boodschappenlijst (voor de widget op het startscherm), of undefined. */
  const eersteBoodschappen = data => Object.entries(data.lijsten || {}).map(([id, x]) => Object.assign({ id }, x)).filter(x => x.soort === 'boodschappen')
    .sort((a, b) => (a.pos || 0) - (b.pos || 0) || (a.gemaakt || 0) - (b.gemaakt || 0))[0];
  const nogNodig = (i, l) => i.lijst === l.id && !i.ok && i.status !== 'nietnodig' && i.status !== 'potentieel';
  /** De widget op het startscherm bijwerken (alleen als er iets veranderde). */
  function boodschappenWidget(data, l, saveDash) {
    const open = Object.values(data.items || {}).filter(i => nogNodig(i, l)).sort((a, b) => (a.gemaakt || 0) - (b.gemaakt || 0));
    const sig = l.id + '|' + open.map(i => i.tekst + i.aantal).join('|');
    if (sig === saveDash.last) return;
    saveDash.last = sig;
    W2.publish('boodschappen', { id: l.id, lijst: l.naam, emoji: l.emoji || '🛒', n: open.length, items: open.slice(0, 4).map(i => (i.aantal ? i.aantal + ' ' : '') + i.tekst) });
  }

  // ---------------------------------------------------------------- één groep (ruimte)
  // Je eerste Samen (slot '') gebruikt de opslag zoals altijd. Extra groepen (bv. met een maat) hebben elk een eigen code,
  // eigen ruimte in Firebase en eigen opslag op de telefoon (sleutels met @<slot>), en zien dus niets van elkaar.
  const APK_LINK = 'https://github.com/Woetoe/W2-apps-uitgifte/releases/latest/download/W2-Apps.apk';
  const WEB_LINK = 'https://woetoe.github.io/W2-apps-uitgifte/web/';
  /** bewaken, pushberichten, ophalen, versturen, bestanden en uitnodigen (uit maak). Elke functie krijgt cs mee: de gedeelde stand van maak. */
  const SYNC = {
    async rawKey(cs, code) {
      const base = await crypto.subtle.importKey('raw', enc.encode('w2-samen:' + code), 'HKDF', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('w2-samen-v1'), info: enc.encode('sleutel') }, base, 256);
      return b64(bits);
    },
    async syncWatch(cs) {
      const { canWatch, N, rawKey, stil } = cs;
      if (!canWatch() || !cs.cfg) return 'n/a';
      const on = !!cs.cfg.meldingen;
      // Vanaf native 17 kijkt de app ook zonder meldingen af en toe in de database, zodat de widget Boodschappen bij
      // blijft (meld = wel of geen melding). Oudere apps kennen 'meld' niet: daar alleen aan als je meldingen wilt.
      const widget = !!N.widgetVers;
      if (!on && !widget) return N.samenWatch(JSON.stringify({ on: false }));
      const k = cs.keys || await derive(cs.cfg.code);
      return N.samenWatch(JSON.stringify({ on: true, meld: on, url: cs.cfg.url, room: k.room, key: await rawKey(cs.cfg.code), me: cs.cfg.me ? cs.cfg.me.id : '', uit: stil() }));
    },
    async setWatch(cs, on) {
      const { K, syncWatch } = cs;
      cs.cfg.meldingen = !!on;
      D.set(K('samen-cfg'), cs.cfg);
      return syncWatch();
    },
    async zetStil(cs, lijst, isStil) {
      const { K, stil, syncWatch, webPush } = cs;
      if (!cs.cfg) return;
      const l = new Set(stil());
      if (isStil) l.add(lijst); else l.delete(lijst);
      cs.cfg.stil = [...l];
      D.set(K('samen-cfg'), cs.cfg);
      try { await syncWatch(); } catch (e) { meldStil(e, 'verbinding'); }
      if (cs.cfg.webpush) try { await webPush(true); } catch (e) { meldStil(e, 'gegevens'); }
    },
    /** Web-push aan of uit. Geeft 'ok', 'beginscherm' (iPhone: eerst op het beginscherm zetten), 'geweigerd', 'kan-niet' of 'fout'. */
    async webPush(cs, on) {
      const { isIos, K, opBeginscherm, PUSH, webPushKan } = cs;
      if (!cs.cfg || !webPushKan()) return 'kan-niet';
      const k = cs.keys || await derive(cs.cfg.code);
      const reg = await navigator.serviceWorker.getRegistration();
      if (!on) {
        cs.cfg.webpush = false; D.set(K('samen-cfg'), cs.cfg);
        await pushUit(PUSH, k, reg);
        return 'ok';
      }
      if (isIos() && !opBeginscherm()) return 'beginscherm';
      if (!reg) return 'kan-niet';
      if (!await magMelden()) return 'geweigerd';
      if (!await pushAan(cs, k, reg)) return 'fout';
      cs.cfg.webpush = true; D.set(K('samen-cfg'), cs.cfg);
      return 'ok';
    },
    pushNieuw(cs, lijst) {
      const { pushStuur } = cs;
      if (!cs.cfg || !cs.cfg.me || !lijst) return;
      cs.pushBuf[lijst] = (cs.pushBuf[lijst] || 0) + 1;
      clearTimeout(cs.pushT); cs.pushT = setTimeout(() => pushStuur().catch(() => {}), 20000);
      if (cs.pushT && cs.pushT.unref) cs.pushT.unref();   // in node (tests) niet blijven wachten
    },
    async pushStuur(cs) {
      const { PUSH, slot } = cs;
      const buf = cs.pushBuf; cs.pushBuf = {};
      if (!cs.cfg || !cs.cfg.me) return;
      const k = cs.keys || await derive(cs.cfg.code);
      const waar = 'samen/index.html' + (slot ? '?r=' + encodeURIComponent(slot) : '');
      for (const [lijst, n] of Object.entries(buf)) {
        const titel = pushTitel(cs, lijst, n);
        try {
          await fetch(PUSH + '/meld', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ room: k.room, door: cs.cfg.me.id, lijst, titel: titel.slice(0, 120), url: waar + '#l=' + lijst }) });
        } catch (e) { meldStil(e, 'verbinding'); }
      }
    },
    meldVerdwenen(cs, kind, ids) {
      const { emit, saveVerdw, verdwenenIds } = cs;
      if (!ids.length) return;
      if (!cs.verdw || cs.verdw.keuze) cs.verdw = { t: Date.now(), soorten: {}, keuze: '' };
      cs.verdw.soorten[kind] = [...new Set(verdwenenIds(kind).concat(ids))];
      saveVerdw();
      emit('verdwenen');
    },
    /** deel.js (of hieronder) heeft deze ids afgehandeld. */
    verdwenenKlaar(cs, kind, ids) {
      const { saveVerdw } = cs;
      if (!cs.verdw || !cs.verdw.soorten[kind]) return;
      const weg = new Set(ids);
      cs.verdw.soorten[kind] = cs.verdw.soorten[kind].filter(id => !weg.has(id));
      if (!cs.verdw.soorten[kind].length) delete cs.verdw.soorten[kind];
      if (!Object.keys(cs.verdw.soorten).length) cs.verdw = null;
      saveVerdw();
    },
    /** Antwoord op de vraag: 'terug' = alles weer in de groep zetten, 'weg' = hier ook weghalen. */
    kiesVerdwenen(cs, keuze) {
      const { emit, put, saveData, saveVerdw, seenV, verdwenenKlaar } = cs;
      if (!cs.verdw || !['terug', 'weg'].includes(keuze)) return;
      cs.verdw.keuze = keuze;
      saveVerdw();
      for (const [kind, ids] of Object.entries(cs.verdw.soorten)) {
        const klaar = [];
        for (const id of ids) {
          if (!cs.data[kind] || !cs.data[kind][id]) continue;   // bv. Reizen na herstarten: dat regelt deel.js op de pagina zelf
          if (keuze === 'terug') { const o = Object.assign({}, cs.data[kind][id]); delete o.t; put(kind, id, o); klaar.push(id); }
          else {
            delete cs.data[kind][id]; delete seenV[kind + '/' + id];
            // Onderdelen die via deel.js delen (Recepten, Aftellen, ...) halen het daarna ook uit hun eigen opslag.
            if (BASIC.has(kind)) klaar.push(id);
          }
        }
        verdwenenKlaar(kind, klaar);
      }
      saveData();
      emit('data');
    },
    // ---------------------------------------------------------------- samenvatting voor startscherm
    summary(cs) {
      const { K } = cs;
      const lijsten = Object.entries(cs.data.lijsten).map(([id, l]) => Object.assign({ id }, l))
        .sort((a, b) => (a.pos || 0) - (b.pos || 0) || (a.gemaakt || 0) - (b.gemaakt || 0));
      const items = Object.entries(cs.data.items).map(([id, it]) => Object.assign({ id }, it));
      const seen = D.get(K('samen-seen'), {}) || {};
      const me = cs.cfg && cs.cfg.me ? cs.cfg.me.id : '';
      return {
        lijsten: lijsten.map(l => {
          const its = items.filter(i => i.lijst === l.id);
          const open = its.filter(i => !i.ok && i.status !== 'nietnodig');
          const t = D.date.today();
          return {
            id: l.id, naam: l.naam, emoji: l.emoji, kleur: l.kleur, soort: l.soort, woord: l.woord || '', groep: l.groep || '',
            open: open.length, klaar: its.filter(i => i.ok).length, voorstel: open.filter(i => i.status === 'potentieel').length,
            laat: open.filter(i => i.datum && i.datum < t).length,
            over: open.filter(i => i.inVoorraad).length,   // staat al in de Voorraadkast (samen/tegels.js)
            nieuw: open.filter(i => i.door !== me && (i.gemaakt || 0) > (seen[l.id] || 0)).length
          };
        }),
        todo: items.filter(i => !i.ok && i.datum && (!i.wie || i.wie === 'samen' || i.wie === me))
          .map(i => ({ id: i.id, lijst: i.lijst, tekst: i.tekst, datum: i.datum, wie: i.wie }))
          .sort((a, b) => a.datum < b.datum ? -1 : 1).slice(0, 6),
        leden: Object.values(cs.data.leden).map(m => m.naam),
        t: Date.now()
      };
    },
    saveDash(cs) {
      const { K, saveDash, slot, summary } = cs;
      if (!cs.cfg) return;
      D.set(K('dash-samen'), summary());
      if (slot) return;   // widget op het startscherm: alleen je eerste Samen
      // widget op het startscherm: eerste boodschappenlijst met wat er nog open staat
      try {
        const l = eersteBoodschappen(cs.data);
        if (l && window.W2 && W2.publish) boodschappenWidget(cs.data, l, saveDash);
      } catch (e) { meldStil(e, 'boodschappenlijst'); }
    },
    async start(cs) {
      const { flush, setStatus, startStream, stopStream, syncWatch } = cs;
      if (!cs.cfg || cs.started) return !!cs.cfg;
      cs.started = true;
      cs.keys = await derive(cs.cfg.code);
      syncWatch().catch(() => {});
      if (cs.wired) { startStream(); flush(); return true; }
      cs.wired = true;
      addEventListener('online', () => { cs.esFails = 0; cs.backoff = 2000; startStream(); flush(); });
      addEventListener('offline', () => { stopStream(); setStatus('offline'); });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { stopStream(); clearTimeout(cs.retryT); }
        else { cs.backoff = 2000; startStream(); flush(); }
      });
      startStream();
      flush();
      return true;
    },
    stop(cs) { const { stopStream } = cs; stopStream(); clearTimeout(cs.retryT); },
    /** Eenmalig ophalen (startscherm): samenvatting bijwerken zonder live verbinding. */
    async peek(cs) {
      const { applyPut, fetchAll, flush, reconcile } = cs;
      if (!cs.cfg || navigator.onLine === false) return false;
      try {
        cs.keys = cs.keys || await derive(cs.cfg.code);
        const all = await fetchAll();
        applyPut('/', all); cs.synced = true;
        await reconcile(true);
        if (cs.queue.length) await flush();
        return true;
      } catch (e) { return false; }
    },
    /** Vooraf kijken wat er bij een code staat (bij meedoen): wie er al lid zijn en hoeveel lijsten. */
    async preview(cs, urlIn, code) {
      const url = goedeUrl(urlIn);
      const k = await derive(code);
      const all = (await haalRuimte(url, k.room)) || {};
      const leden = await leesLeden(k.key, all);
      return { url, leden, lijsten: Object.keys(all.lijsten || {}).length };
    },
    /** Koppelen. Nieuw: lege ruimte met een paar lijsten. Meedoen: eerst kijken of er iets staat. */
    async setup(cs, opts) {
      const { emptyData, K, put, saveData, saveQueue, slot, start } = cs;
      const url = goedeUrl(opts.url);
      const code = opts.code || newCode();
      const me = nieuwLid(opts);
      const next = { url, code, me, sinds: Date.now() };
      const k = await derive(code);
      const kijk = opts.check !== false;
      const found = kijk ? await haalRuimte(url, k.room) : null;
      if (opts.join && kijk && !(found && found.lijsten)) {
        const e = new Error('Bij deze code staan nog geen lijsten. Klopt de code?');
        e.empty = true; throw e;
      }
      cs.cfg = next; D.set(K('samen-cfg'), cs.cfg);
      cs.data = emptyData(); cs.queue = []; cs.raw = emptyData(); cs.synced = false;
      saveData(); saveQueue();
      cs.keys = k;
      if (!opts.als) put('leden', me.id, { naam: me.naam, kleur: me.kleur, sinds: Date.now() });
      if (!opts.join) eersteLijsten(put, slot, me);
      cs.started = false;
      await start();
      return cs.cfg;
    },
    leave(cs) {
      const { canWatch, emptyData, K, N, setStatus, stop } = cs;
      stop();
      try { if (canWatch()) N.samenWatch(JSON.stringify({ on: false })); } catch (e) { meldStil(e, 'gegevens'); }
      cs.cfg = null; cs.keys = null; cs.started = false; cs.synced = false;
      cs.data = emptyData(); cs.queue = []; cs.raw = emptyData();
      cs.verdw = null;
      [K('samen-cfg'), K('samen-data'), K('samen-queue'), K('samen-niet'), K('samen-verdwenen'), 'dash-samen', K('samen-seen'), K('samen-last')].forEach(k => { try { localStorage.removeItem('w2d-' + k); } catch (e) { meldStil(e, 'opslaan'); } });
      setStatus('uit');
    },
    setMe(cs, patch) {
      const { K, put, update } = cs;
      cs.cfg.me = Object.assign({}, cs.cfg.me, patch);
      D.set(K('samen-cfg'), cs.cfg);
      update('leden', cs.cfg.me.id, patch) || put('leden', cs.cfg.me.id, Object.assign({ sinds: Date.now() }, { naam: cs.cfg.me.naam, kleur: cs.cfg.me.kleur }));
    },
    invite(cs) {
      const { slot } = cs;
      const groep = slot ? ruimteNaam(slot) : '';
      return (groep ? 'Doe mee met de groep "' + groep + '" in W2 Apps: lijstjes en kosten delen.\n' : 'Doe mee met onze gedeelde lijstjes in W2 Apps.\n') +
        'Code: ' + prettyCode(cs.cfg.code) + '\n' +
        (cs.cfg.url !== DEFAULT_URL ? 'Server: ' + cs.cfg.url + '\n' : '') +
        'Android: W2 Apps › Samen › 🔑 Code invoeren, of deel dit bericht naar W2 Apps. App nog niet? ' + APK_LINK + '\n' +
        'iPhone of laptop: open ' + WEB_LINK + ' in Safari of Chrome › Samen › Koppelen.';
    },
    /** Eerste van twee berichten: de uitleg, zonder code. De code gaat los erachteraan (prettyCode), zodat de ander hem
        in één keer kan kopiëren. Bewust geen hij/zij: wie er meedoet kan iedereen zijn. */
    inviteIntro(cs) {
      const { slot } = cs;
      const groep = slot ? ruimteNaam(slot) : '';
      return (groep ? 'Doe mee met de groep "' + groep + '" in W2 Apps: lijstjes en kosten delen.\n' : 'Doe mee met onze gedeelde lijstjes in W2 Apps.\n') +
        'In het volgende bericht staat de code. Houd dat bericht ingedrukt en kies Kopiëren.\n' +
        (cs.cfg.url !== DEFAULT_URL ? 'Server: ' + cs.cfg.url + '\n' : '') +
        'Android: W2 Apps › Samen › 🔑 Code invoeren › Plakken. App nog niet? ' + APK_LINK + '\n' +
        'iPhone of laptop: open ' + WEB_LINK + ' in Safari of Chrome › Samen › Koppelen.';
    }
  };
  // binnenkomende gegevens, de live verbinding, versturen en bestanden staan in sync-net.js
  Object.assign(SYNC, window.W2SyncNet({ D, KINDS, BASIC, PRIVATE, CHUNK, seal, open, ID_OK, schoon }));

  function maak(slot) {
    const K = n => (slot ? n + '@' + slot : n);
    // ---------------------------------------------------------------- meldingen (app met native 8)
    // De app kijkt zelf af en toe (± elk kwartier) of de ander iets toevoegde. Daarvoor krijgt hij de ruimte-id en
    // dezelfde sleutel (afgeleid uit de code, nooit de code zelf); ontsleutelen gebeurt op de telefoon.
    const N = window.W2Native || null;
    const canWatch = () => !slot && !!(N && N.samenWatch);   // meldingen: alleen je eerste Samen

    // ---------------------------------------------------------------- meldingen per lijst, en op de iPhone (F4)
    /* Per lijst uit te zetten (cfg.stil = [lijst-id], alleen op deze telefoon). In de app kijkt SamenWatch zelf;
       in de webversie (iPhone, laptop) komt de melding via web-push van het tussenstation van Wouter (/push).
       Wie iets op een lijst zet, meldt dat (na 20 s, samengevoegd) aan het tussenstation: alleen de ruimte-id, wie,
       de naam van de lijst en hoeveel dingen, nooit wat er op de lijst staat. Het tussenstation stuurt het door naar
       de telefoons in die ruimte die web-push aan hebben (niet naar jezelf, en niet als die lijst daar stil staat). */
    const PUSH = 'https://w2-claude.boschwouter92.workers.dev/push';
    const stil = () => (cfg && Array.isArray(cfg.stil) ? cfg.stil.filter(x => typeof x === 'string').slice(0, 200) : []);
    const webPushKan = () => !N && !!(window.navigator && navigator.serviceWorker && window.PushManager && window.Notification);
    /** iPhone/iPad: web-push werkt alleen als de webversie vanaf het beginscherm geopend is. */
    const opBeginscherm = () => { try { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } };
    const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const b64u = s => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(t, c => c.charCodeAt(0)); };
    let pushBuf = {}, pushT = null;

    // ---------------------------------------------------------------- toestand
    const listeners = new Set();
    const emptyData = () => Object.fromEntries(KINDS.map(k => [k, {}]));
    let cfg = D.get(K('samen-cfg'), null);
    let data = Object.assign(emptyData(), D.get(K('samen-data'), null) || {});
    let queue = D.get(K('samen-queue'), []) || [];      // [{k, id, n, del}] (n = volgnummer, del = verwijderen)
    let seq = queue.reduce((m, q) => Math.max(m, q.n || 0), 0);
    let keys = null;                                 // {room, key}
    let raw = emptyData();                           // zoals het in Firebase staat: {kind: {id: {v, t}}}
    const seenV = {};                                // kind/id -> v die al ontsleuteld is
    let synced = false;                              // eerste volledige stand binnen?
    let status = 'uit', statusMsg = '', lastSync = D.get(K('samen-last'), 0) || 0;
    // Wat niet gedeeld kon worden: 'soort/id' → {k, id, waarom: 'groot'|'geweigerd', grootte?}
    const niet = D.get(K('samen-niet'), {}) || {};
    const MAX_V = 990000;
    let es = null, esFails = 0, esGotData = false, pollT = null, retryT = null, flushing = false, backoff = 2000;
    let rulesOld = false;   // database-regels kennen de nieuwe soorten nog niet
    // Bescherming tegen alles-wissen: verdwijnt bij de ander in één keer meer dan de helft, dan hier niets weggooien
    // maar eerst vragen. {t, soorten: {soort: [id, ...]}, keuze: ''|'terug'|'weg'}. Ook deel.js kijkt hiernaar.
    let verdw = D.get(K('samen-verdwenen'), null);
    const saveVerdw = () => D.set(K('samen-verdwenen'), verdw && Object.values(verdw.soorten).some(l => l.length) ? verdw : null);
    const verdwenenIds = kind => (verdw && verdw.soorten[kind]) || [];

    const emit = what => { saveDash(); listeners.forEach(fn => { try { fn(what || 'data'); } catch (e) { console.error(e); } }); };
    const saveData = () => D.set(K('samen-data'), Object.fromEntries(KINDS.filter(k => !PRIVATE.has(k)).map(k => [k, data[k]])));
    const saveQueue = () => D.set(K('samen-queue'), queue);
    const setStatus = (s, msg) => { if (s === status && (msg || '') === statusMsg) return; status = s; statusMsg = msg || ''; emit('status'); };
    const pending = () => new Set(queue.map(q => q.k + '/' + q.id)).size;
    const base = () => cfg.url + '/r/' + keys.room;


    let reconciling = Promise.resolve();

    const update = (kind, id, patch) => data[kind][id] ? put(kind, id, Object.assign({}, data[kind][id], patch)) : null;

    // ---------------------------------------------------------------- bestanden (documenten, foto's)
    const sbase = id => cfg.url + '/s/' + keys.room + '/' + id;


    // ---------------------------------------------------------------- opstarten
    let started = false, wired = false;
    // bewaken, pushberichten, ophalen, versturen, bestanden en uitnodigen: de functies staan in SYNC (buiten maak); cs geeft ze de gedeelde stand mee.
    // (viaAsync: zoals de oude async-functies; een fout wordt dan een afgewezen belofte)
    const via = n => (...a) => SYNC[n](cs, ...a), viaAsync = n => async (...a) => SYNC[n](cs, ...a);
    const rawKey = viaAsync('rawKey'), syncWatch = viaAsync('syncWatch'), setWatch = viaAsync('setWatch'), zetStil = viaAsync('zetStil'),
      webPush = viaAsync('webPush'), pushNieuw = via('pushNieuw'), pushStuur = viaAsync('pushStuur'), meldVerdwenen = via('meldVerdwenen'),
      verdwenenKlaar = via('verdwenenKlaar'), kiesVerdwenen = via('kiesVerdwenen'), applyPut = via('applyPut'), applyPatch = via('applyPatch'),
      reconcile = via('reconcile'), startStream = via('startStream'), stopStream = via('stopStream'), retry = via('retry'),
      fetchAll = viaAsync('fetchAll'), startPoll = via('startPoll'), send = viaAsync('send'), flush = viaAsync('flush'), put = via('put'),
      del = via('del'), uploadFile = viaAsync('uploadFile'), downloadFile = viaAsync('downloadFile'), deleteFile = viaAsync('deleteFile'),
      summary = via('summary'), saveDash = via('saveDash'), start = viaAsync('start'), stop = via('stop'), peek = viaAsync('peek'),
      preview = viaAsync('preview'), setup = viaAsync('setup'), leave = via('leave'), setMe = via('setMe'), invite = via('invite'),
      inviteIntro = via('inviteIntro');
    const cs = { applyPatch, applyPut, b64u, get backoff() { return backoff; }, set backoff(v) { backoff = v; },
      base, canWatch, get cfg() { return cfg; }, set cfg(v) { cfg = v; },
      get data() { return data; }, set data(v) { data = v; }, del, emit, emptyData,
      get es() { return es; }, set es(v) { es = v; },
      get esFails() { return esFails; }, set esFails(v) { esFails = v; },
      get esGotData() { return esGotData; }, set esGotData(v) { esGotData = v; }, fetchAll, flush,
      get flushing() { return flushing; }, set flushing(v) { flushing = v; }, isIos, K,
      get keys() { return keys; }, set keys(v) { keys = v; },
      get lastSync() { return lastSync; }, set lastSync(v) { lastSync = v; }, MAX_V, meldVerdwenen, N, niet,
      opBeginscherm, get pollT() { return pollT; }, set pollT(v) { pollT = v; }, PUSH,
      get pushBuf() { return pushBuf; }, set pushBuf(v) { pushBuf = v; }, pushNieuw, pushStuur,
      get pushT() { return pushT; }, set pushT(v) { pushT = v; }, put,
      get queue() { return queue; }, set queue(v) { queue = v; }, get raw() { return raw; }, set raw(v) { raw = v; },
      rawKey, reconcile, get reconciling() { return reconciling; }, set reconciling(v) { reconciling = v; }, retry,
      get retryT() { return retryT; }, set retryT(v) { retryT = v; },
      get rulesOld() { return rulesOld; }, set rulesOld(v) { rulesOld = v; }, saveDash, saveData, saveQueue,
      saveVerdw, sbase, seenV, send, get seq() { return seq; }, set seq(v) { seq = v; }, setStatus, slot, start,
      get started() { return started; }, set started(v) { started = v; }, startPoll, startStream,
      get status() { return status; }, set status(v) { status = v; }, stil, stop, stopStream, summary,
      get synced() { return synced; }, set synced(v) { synced = v; }, syncWatch, update,
      get verdw() { return verdw; }, set verdw(v) { verdw = v; }, verdwenenIds, verdwenenKlaar, webPush, webPushKan,
      get wired() { return wired; }, set wired(v) { wired = v; } };

      const api = {
      DEFAULT_URL,
      /** Welke groep: '' = je eerste Samen, anders de id van een extra groep. */
      slot,
      get naam() { return ruimteNaam(slot); },
      /** Opslagsleutel voor deze groep (zelfde naam als bij je eerste Samen, met @groep erachter). */
      key: K,
      get cfg() { return cfg; },
      get data() { return data; },
      get status() { return { status, msg: statusMsg, pending: pending(), lastSync, synced, niet: Object.values(niet) }; },
      /** Bijna alles in één keer verdwenen bij de ander: {t, soorten, keuze, n} of null. */
      get verdwenen() { return verdw ? Object.assign({ n: Object.values(verdw.soorten).reduce((a, l) => a + l.length, 0) }, verdw) : null; },
      meldVerdwenen, verdwenenKlaar, kiesVerdwenen,
      /** Staat dit item echt in Firebase (laatst bekende stand van de server, ook als het nog niet ontsleuteld is)? */
      onServer: (kind, id) => !!(raw[kind] && raw[kind][id]),
      /** Wacht er voor dit item nog iets op versturen? */
      isPending: (kind, id) => queue.some(q => q.k === kind && q.id === id),
      on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      start, stop, peek, preview, setup, uploadFile, downloadFile, deleteFile, KINDS, leave, setMe, invite, inviteIntro, put, del, update, summary,
      newCode, prettyCode, parseInvite, urlOk, cleanUrl, flush,
      canWatch, setWatch, get watching() { return !!(cfg && cfg.meldingen); },
      stil, zetStil, webPushKan, webPush, opBeginscherm, isIos, get webPushAan() { return !!(cfg && cfg.webpush); },
      watchStatus() { try { return JSON.parse(N.samenWatchStatus()); } catch (e) { return {}; } },
      seen() { if (slot) return; try { N && N.samenSeen && N.samenSeen(); } catch (e) { meldStil(e, 'gegevens'); } },
      _derive: derive, _seal: seal, _open: open
    };
    return api;
  }

  // ---------------------------------------------------------------- groepen
  const REG = 'samen-groepen';
  const lijst = () => (D.get(REG, []) || []).filter(r => r && r.slot);
  function ruimteNaam(slot) {
    if (slot) { const r = lijst().find(x => x.slot === slot); return r ? r.naam : 'Groep'; }
    return 'Samen';
  }
  const made = {};
  const ruimte = slot => (made[slot || ''] = made[slot || ''] || maak(slot || ''));
  const extra = {
    /** Alle groepen: je eerste Samen en de extra groepen [{slot, naam, emoji}]. */
    groepen: () => [{ slot: '', naam: 'Samen', emoji: '👥' }].concat(lijst()),
    ruimte,
    nieuweGroep(naam, emoji) {
      const a = new Uint8Array(6); crypto.getRandomValues(a);
      const slot = Array.from(a, b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
      D.set(REG, lijst().concat([{ slot, naam: String(naam || '').trim() || 'Groep', emoji: emoji || '🍻', sinds: Date.now() }]));
      return slot;
    },
    /** Doe je al mee met deze code? Geeft de groep ('' = je eerste Samen) of null. */
    bijCode(code) {
      const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!c) return null;
      for (const slot of [''].concat(lijst().map(r => r.slot))) {
        const cfg = D.get(slot ? 'samen-cfg@' + slot : 'samen-cfg', null);
        if (cfg && cfg.code === c) return slot;
      }
      return null;
    },
    hernoemGroep(slot, naam, emoji) {
      D.set(REG, lijst().map(r => (r.slot === slot ? Object.assign({}, r, { naam: String(naam || '').trim() || r.naam, emoji: emoji || r.emoji }) : r)));
    },
    /** Extra groep weghalen van dit apparaat (ontkoppelen + uit de lijst). Bij de anderen blijft alles staan. */
    weg(slot) {
      if (!slot) return;
      ruimte(slot).leave();
      D.set(REG, lijst().filter(r => r.slot !== slot));
    }
  };

  // Welke groep deze pagina gebruikt: alleen Samen-lijsten en Kosten delen kennen extra groepen (?r=<slot>).
  // De rest (reizen, recepten, aftellen, ...) houdt zijn eigen opslag op de telefoon en deelt alleen met je eerste Samen.
  let want = '';
  try { if (window.W2_GROEPEN) want = new URLSearchParams(location.search).get('r') || ''; } catch (e) { /* vreemde adresregel: overslaan */ }
  if (want && !lijst().some(r => r.slot === want)) want = '';
  extra.schoon = schoon;
  window.Samen = Object.assign(ruimte(want), extra);
})();
