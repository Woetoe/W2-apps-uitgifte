/* W2 Apps — account: dezelfde gegevens op je telefoon en op de tv.

   Er is geen wachtwoord en geen dienst die je gegevens kan lezen. Je telefoon maakt een geheime accountsleutel; de tv
   krijgt die bij het inloggen via een code die op de tv staat en die je op je telefoon intypt (www/tv/).
   - Uit de sleutel volgen (HKDF-SHA256) een plek in de database (/s/<ruimte>) en een AES-GCM-sleutel. In de database
     staat dus alleen onleesbare tekst.
   - Elk apparaat schrijft alleen zijn eigen bestand: { sleutel: [tijd, waarde, basis] }. Samenvoegen gebeurt op het
     apparaat zelf, per gegeven: het nieuwste wint. Hebben telefoon en tv allebei iets veranderd sinds ze voor het
     laatst gelijk waren, dan wint de telefoon. Zo kan de tv nooit iets van je telefoon overschrijven dat hij niet kende.
   - Alleen localStorage gaat mee. Kluis en reisdocumenten staan in de beveiligde opslag van Android en blijven dus op
     de telefoon (GEHEIM hieronder houdt ze ook in de webversie tegen). Foto's gaan niet mee. Samen loopt via Samen zelf.
   Wordt alleen op de startpagina en op de pagina W2 op tv uitgevoerd, nooit terwijl een onderdeel open is.
   In node te testen (tests/account.test.js). */
(function (root) {
  'use strict';
  const CFG = 'w2-account', STAAT = 'w2-account-staat';
  const DB = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const ALFABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const CODE_LEN = 10, GELDIG = 10 * 60000, STUK = 900000;
  const GEHEIM = /^w2d-(geheim|slot|lock|kluis|bestand|file|dash-kluis|dash-reizen|tickets-widget)/;
  // Hoort bij één apparaat: verbindingen, wachtrijen, kopieën van Samen (die haalt elk apparaat zelf op), tellers.
  const EIGEN = [
    /^w2-account/, /^w2-(tok|inet|net|lobby|stat|sessie|weg|upd|opslag-vol|tab|web|tv|samen-web|eigen-wacht)/, /-(tok|net-role|net-seat)$/, /^w2-net-role$/,
    /^w2d-samen-(data|queue|last|verdwenen|niet|seen|push)/, /^w2d-(backup|ontwikkeling|dash-ontwikkeling|dash-samen|feedback-wacht)/, /-(wacht|queue|cache|gemeld|poging|fout)$/
  ];
  const mag = k => !GEHEIM.test(k) && !EIGEN.some(r => r.test(k));

  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const u8 = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const willekeurig = n => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 248 && s.length < n) s += ALFABET[b % 31]; return s; };
  const schoon = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const geldig = c => c.length === CODE_LEN && [...c].every(x => ALFABET.includes(x));
  const mooi = c => c.slice(0, 5) + ' ' + c.slice(5);
  /** Korte vingerafdruk van een waarde (geen beveiliging, alleen: is het veranderd?). */
  function druk(s) { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); }

  async function sleutels(geheim, soort) {
    const basis = await crypto.subtle.importKey('raw', enc.encode('w2-account:' + geheim), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const hk = info => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('w2-account-v1'), info: enc.encode(soort + ':' + info) });
    return { plek: hex(await crypto.subtle.deriveBits(hk('plek'), basis, 128)), key: await crypto.subtle.deriveKey(hk('sleutel'), basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
  }
  async function dicht(key, tekst) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), zip = new Uint8Array(await new Response(new Blob([tekst]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, zip)), uit = new Uint8Array(12 + ct.length);
    uit.set(iv); uit.set(ct, 12); return b64(uit);
  }
  async function open(key, tekst) {
    const u = u8(tekst), zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, key, u.subarray(12));
    return dec.decode(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }

  // ---------------------------------------------------------------- samenvoegen (los te testen)
  /** Wat is er op dit apparaat veranderd? Werkt `staat` bij: { sleutel: [tijd, vingerafdruk|0 (weg), basis] }. */
  function kijk(ls, staat, nu, begin) {
    let anders = false;
    const nuEr = {};
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && mag(k)) nuEr[k] = druk(ls.getItem(k)); }
    for (const k of Object.keys(nuEr)) { const s = staat[k]; if (!s || s[1] !== nuEr[k]) { staat[k] = [begin ? 1 : Math.max(nu, s ? s[0] + 1 : 0), nuEr[k], s ? s[2] : 0]; anders = true; } }
    for (const k of Object.keys(staat)) if (staat[k][1] && !(k in nuEr)) { staat[k] = [Math.max(nu, staat[k][0] + 1), 0, staat[k][2]]; anders = true; }
    return anders;
  }
  /** Neemt over wat het andere apparaat nieuwer heeft. `baas` = dit is de telefoon. Geeft de overgenomen sleutels.
      basis = de tijd waarop beide voor het laatst gelijk waren. */
  function voegSamen(ls, staat, ander, baas) {
    const over = [];
    for (const [k, [t, v, basis]] of Object.entries(ander || {})) {
      if (!mag(k)) continue;
      const ik = staat[k];
      if (ik && ik[0] === t) { if (ik[2] !== t) ik[2] = t; continue; }
      if (ik) {
        const ikAnders = ik[0] !== ik[2], hijAnders = t !== basis && t !== ik[2];
        const kenteMij = basis === ik[0];
        if (!hijAnders) continue;                                  // hij heeft nog mijn oude
        if (ikAnders && !kenteMij) { if (baas) continue; }         // allebei veranderd: de telefoon wint
        else if (!kenteMij && t < ik[0]) continue;
      }
      if (v == null) { if (ik && ik[1]) ls.removeItem(k); staat[k] = [t, 0, t]; } else {
        try { ls.setItem(k, v); } catch (e) { if (root.W2 && root.W2.stil) root.W2.stil(e, 'account'); continue; }
        staat[k] = [t, druk(v), t];
      }
      over.push(k);
    }
    return over;
  }
  const inhoud = (ls, staat) => Object.fromEntries(Object.entries(staat).map(([k, [t, d, b]]) => [k, [t, d ? ls.getItem(k) : null, b]]));

  // ---------------------------------------------------------------- database
  function maak(env) {
    env = env || {};
    const ls = env.ls || root.localStorage, haal = env.fetch || ((...a) => root.fetch(...a)), nu = env.nu || Date.now;
    const url = String(env.url || root.W2_SAMEN_URL || root.W2_INET_URL || DB).replace(/\/+$/, '');
    const lees = (k, d) => { try { return JSON.parse(ls.getItem(k)) || d; } catch (e) { return d; } };
    const zet = (k, v) => ls.setItem(k, JSON.stringify(v));
    async function vraag(pad, opt) { const r = await haal(url + pad + '.json', opt); if (!r.ok) throw new Error('Database: ' + r.status); return r.json(); }
    const schrijf = (pad, v) => vraag(pad, { method: 'PUT', body: JSON.stringify(v) });
    const cfg = () => lees(CFG, null);
    let ks = null, bezig = null;
    const mijn = async () => (ks && ks.van === cfg().geheim ? ks : (ks = Object.assign(await sleutels(cfg().geheim, 'account'), { van: cfg().geheim })));

    async function stuur(s, c, staat) {
      const t = await dicht(s.key, JSON.stringify(inhoud(ls, staat))), n = Math.ceil(t.length / STUK), v = nu().toString(36) + willekeurig(4);
      for (let i = 0; i < n; i++) await schrijf(`/s/${s.plek}/${c.rol}-${i}/d`, { v: v + ':' + t.slice(i * STUK, (i + 1) * STUK) });
      await schrijf(`/s/${s.plek}/${c.rol}/m`, { v: JSON.stringify([v, n]) });
    }
    /** Het bestand van het andere apparaat, of null als er niets nieuws is. */
    async function ophalen(s, rol, gezien) {
      const m = await vraag(`/s/${s.plek}/${rol}/m`); if (!m) return null;
      const [v, n] = JSON.parse(m.v); if (v === gezien) return null;
      let t = '';
      for (let i = 0; i < n; i++) { const d = await vraag(`/s/${s.plek}/${rol}-${i}/d`); if (!d || !d.v.startsWith(v + ':')) return null; t += d.v.slice(v.length + 1); }   // net aan het schrijven: volgende keer
      return { v, d: JSON.parse(await open(s.key, t)) };
    }
    async function eenRonde() {
      const c = cfg(); if (!c) return { over: [] };
      const s = await mijn(), st = lees(STAAT, { k: {}, gezien: '', gestuurd: '' }), baas = c.rol === 'telefoon';
      kijk(ls, st.k, nu(), !baas && !st.gezien);
      const af = await vraag(`/s/${s.plek}/uit/m`); if (af) { weg(); return { over: [], uit: true }; }
      const ander = await ophalen(s, baas ? 'tv' : 'telefoon', st.gezien);
      let over = [];
      if (ander) { over = voegSamen(ls, st.k, ander.d, baas); st.gezien = ander.v; }
      zet(STAAT, st);
      // De tv stuurt pas iets als hij de telefoon gezien heeft.
      // Alleen bij een echt verschil met wat er al staat, anders blijven de twee elkaar aanstoten.
      const stand = druk(JSON.stringify(st.k));
      if (stand !== st.gestuurd && (baas || st.gezien)) { await stuur(s, c, st.k); st.gestuurd = stand; zet(STAAT, st); }
      if (cfg()) zet(CFG, Object.assign(cfg(), { laatst: nu() }));
      return { over };
    }
    const sync = () => bezig || (bezig = eenRonde().finally(() => { bezig = null; }));
    function weg() { ls.removeItem(CFG); ls.removeItem(STAAT); ks = null; }

    return {
      cfg, sync, weg,
      /** Tv: nieuwe inlogcode. wacht() kijkt of de telefoon hem al heeft goedgekeurd. */
      async vraagCode() {
        const code = willekeurig(CODE_LEN), k = await sleutels(code, 'inloggen'), tot = nu() + GELDIG;
        return { code, mooi: mooi(code), tot, async wacht() {
          const m = await vraag(`/s/${k.plek}/in/m`); if (!m) return null;
          const a = JSON.parse(await open(k.key, m.v));
          await schrijf(`/s/${k.plek}/in/m`, null);
          if (a.tot < nu()) return null;
          weg(); zet(CFG, { geheim: a.geheim, rol: 'tv', naam: a.naam, sinds: nu() });
          return a.naam || 'ingelogd';
        } };
      },
      /** Telefoon: de code van de tv goedkeuren. */
      async keurGoed(invoer, naam) {
        const code = schoon(invoer); if (!geldig(code)) throw new Error('Die code klopt niet. Het zijn ' + CODE_LEN + ' letters en cijfers.');
        let c = cfg(); if (!c) { c = { geheim: willekeurig(28), rol: 'telefoon', sinds: nu() }; zet(CFG, c); }
        if (naam) { c.naam = naam; zet(CFG, c); }
        await sync();
        const k = await sleutels(code, 'inloggen');
        await schrijf(`/s/${k.plek}/in/m`, { v: await dicht(k.key, JSON.stringify({ geheim: c.geheim, naam: naam || '', tot: nu() + GELDIG })) });
      },
      /** Telefoon: alle tv's uitloggen en de gegevens uit de database halen. */
      async allesUit() {
        const s = await mijn();
        await schrijf(`/s/${s.plek}`, { uit: { m: { v: '1' } } });
        weg();
      }
    };
  }
  /** Op een tv die uitlogt: alles wat van de gebruiker is eraf, alleen de instelling dat dit een tv is blijft. */
  function wisTv(ls) { for (const k of Object.keys(ls)) if (!/^w2-tv/.test(k)) ls.removeItem(k); }

  /** Startpagina van de app en de webversie: bijwerken bij openen en terugkomen. Stil als er geen account is.
      Kwam er iets van de tv, dan één keer opnieuw laden, zodat het startscherm het laat zien. */
  function opStart() {
    const a = maak(); if (!a.cfg() || a.cfg().rol !== 'telefoon') return;
    const ga = () => { if (document.visibilityState === 'visible' && navigator.onLine !== false) a.sync().then(r => { if (r.over.length && !document.querySelector('.sheet')) location.reload(); }).catch(e => root.W2 && root.W2.stil && root.W2.stil(e, 'account')); };
    setTimeout(ga, 1500); document.addEventListener('visibilitychange', ga);
  }

  const api = { maak, opStart, mag, kijk, voegSamen, druk, schoon, geldig, mooi, wisTv, CODE_LEN };
  root.W2Account = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
