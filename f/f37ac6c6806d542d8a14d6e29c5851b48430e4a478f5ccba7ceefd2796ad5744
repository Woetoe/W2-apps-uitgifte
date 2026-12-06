/* W2 Apps — Royal Lounge Castle: praten met de database (zelfde Firebase als Samen en de highscores).

   Alles staat onder /kas en is voor iedereen te lezen (er staat niets geheims in: bijnaam, avatar, kamer, chat):
     /kas/on/<speler>               wie er online is en waar: { n, a, z, r, x, y, t }
     /kas/chat/<zaal>/<datum>/<id>  chatberichten: { p, n, m, t } (alleen nieuwe, niets overschrijven)
     /kas/kamer/<speler>            je kamer: { n, v, mu, m: { slot: "item,x,y,r" } }
     /kas/koop/<speler>/<id>        aankopen: { i, w (week, bij zeldzaam), t }
     /kas/zeld/<week>/<item>/<speler>  wie dit zeldzame ding deze week kocht (voorraad)
     /kas/ruil/<id>                 ruilvoorstellen: { v, vn, n, nn, gi, gp, wi, wp, t, a: { s: j/n/w, t } } (a = antwoord, één keer)
     /kas/bez/<kamer>/<bezoeker>    laatste bezoek
     /kas/schat/<speler>/<datum>    schatkist geopend
     /kas/potje/<speler>/<id>       gewonnen potje aan tafel: { d, s, t }
     /kas/tafel/<tafel>             spel aan tafel: { s, a, an, b, bn, z, t }

   Meelezen gaat via de REST-stream (EventSource); lukt dat niet, dan steeds opnieuw ophalen.
   window.W2KasteelNet.maak({ url, fetch, EventSource }) → net. In node: module.exports. */
(function (root) {
  'use strict';
  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const SV = { '.sv': 'timestamp' };

  function maak(env) {
    env = env || {};
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);
    const ES = () => env.EventSource || root.EventSource;
    const verborgen = () => !!(env.hidden ? env.hidden() : (root.document && root.document.hidden));
    let verschil = 0;   // servertijd − mijn tijd
    let regelsFout = false;
    const nu = () => Date.now() + verschil;

    async function vraag(pad, methode, body, opts) {
      const o = { method: methode || 'GET', headers: { 'Content-Type': 'application/json' }, cache: 'no-store' };
      if (body !== undefined) o.body = JSON.stringify(body);
      if (opts && opts.keepalive) o.keepalive = true;
      const r = await F(url() + pad + '.json', o);
      if (r.status === 401 || r.status === 403) { regelsFout = true; const e = new Error('regels'); e.regels = true; e.status = r.status; throw e; }
      if (!r.ok) { const e = new Error('Database (' + r.status + ')'); e.status = r.status; throw e; }
      return r.json();
    }
    const lees = pad => vraag(pad, 'GET');
    async function schrijf(pad, v, opts) {
      const voor = Date.now();
      const uit = await vraag(pad, 'PUT', v, opts);
      // de server geeft de tijd terug die hij invulde: zo weten we ongeveer zijn klok
      if (uit && typeof uit.t === 'number') verschil = uit.t - (voor + Date.now()) / 2;
      return uit;
    }
    const wis = pad => vraag(pad, 'DELETE');

    /** Live meelezen op pad. onData(boom) bij elke wijziging. Geeft stop(). */
    function volg(pad, onData) {
      let boom = null, es = null, poll = null, opnieuw = null, fouten = 0, gestopt = false, wacht = 1000;
      const zet = (b, p, d) => {
        const delen = String(p || '/').split('/').filter(Boolean);
        if (!delen.length) return d;
        b = b && typeof b === 'object' ? Object.assign({}, b) : {};
        let o = b;
        for (let i = 0; i < delen.length - 1; i++) { o[delen[i]] = o[delen[i]] && typeof o[delen[i]] === 'object' ? Object.assign({}, o[delen[i]]) : {}; o = o[delen[i]]; }
        const laatste = delen[delen.length - 1];
        if (d === null) delete o[laatste]; else o[laatste] = d;
        return b;
      };
      const meld = () => { try { onData(boom); } catch (e) { console.error(e); } };
      function stopAlles() { if (es) { try { es.close(); } catch (e) {} es = null; } clearTimeout(poll); poll = null; clearTimeout(opnieuw); opnieuw = null; }
      function start() {
        stopAlles();
        if (gestopt || verborgen()) return;
        const E = ES();
        if (fouten >= 3 || typeof E !== 'function') { haalSteeds(); return; }
        let kreeg = false, e;
        try { e = new E(url() + pad + '.json'); } catch (x) { fouten++; haalSteeds(); return; }
        es = e;
        const verwerk = fn => ev => {
          if (es !== e) return;
          let m; try { m = JSON.parse(ev.data); } catch (x) { return; }
          if (!m) return;
          kreeg = true; fouten = 0; wacht = 1000;
          fn(m); meld();
        };
        e.addEventListener('put', verwerk(m => { boom = zet(boom, m.path, m.data); }));
        e.addEventListener('patch', verwerk(m => { for (const [k, v] of Object.entries(m.data || {})) boom = zet(boom, (m.path === '/' ? '' : m.path) + '/' + k, v); }));
        e.addEventListener('cancel', () => { regelsFout = true; });
        e.onerror = () => {
          if (es !== e) return;
          if (e.readyState === 2) { stopAlles(); if (!kreeg) fouten++; opnieuw = setTimeout(start, wacht); wacht = Math.min(wacht * 2, 15000); }
          else if (!kreeg && ++fouten >= 3) { stopAlles(); haalSteeds(); }
        };
      }
      function haalSteeds() {
        stopAlles();
        const tik = async () => {
          if (gestopt || verborgen()) return;
          let w = 2000;
          try { boom = await lees(pad); meld(); } catch (x) { w = 5000; }
          if (!gestopt && !es) poll = setTimeout(tik, w);
        };
        tik();
        opnieuw = setTimeout(() => { fouten = 0; start(); }, 120000);
      }
      const zicht = () => { if (gestopt) return; if (verborgen()) stopAlles(); else start(); };
      if (root.document && root.document.addEventListener) root.document.addEventListener('visibilitychange', zicht);
      start();
      return () => { gestopt = true; stopAlles(); if (root.document && root.document.removeEventListener) root.document.removeEventListener('visibilitychange', zicht); };
    }

    const ok = s => /^[a-z0-9]{16}$/.test(s || '');
    const net = {
      nu, lees, volg, regelsFout: () => regelsFout,
      /** Waar ik ben (ook als teken van leven). */
      aanwezig: (ik, v) => schrijf('/kas/on/' + ik.id, { n: ik.naam, a: ik.a || '', z: v.z || '', r: v.r, x: v.x | 0, y: v.y | 0, t: SV }),
      weg: ik => vraag('/kas/on/' + ik.id + '/r', 'PUT', 'weg', { keepalive: true }).catch(() => {}),
      chat: (zaal, d, ik, tekst) => schrijf('/kas/chat/' + zaal + '/' + d + '/' + root.W2Kasteel.berichtId(nu()), { p: ik.id, n: ik.naam, m: tekst, t: SV }),
      kamer: (pid, k) => vraag('/kas/kamer/' + pid, 'PUT', k),
      koop: (pid, i, w) => schrijf('/kas/koop/' + pid + '/' + root.W2Kasteel.nieuwId(12), w ? { i, w, t: SV } : { i, t: SV }),
      zeldTel: (w, i, pid) => vraag('/kas/zeld/' + w + '/' + i + '/' + pid, 'PUT', SV),
      ruil: (id, r) => schrijf('/kas/ruil/' + id, Object.assign({}, r, { t: SV })),
      ruilAntwoord: (id, s) => schrijf('/kas/ruil/' + id + '/a', { s, t: SV }),
      bezoek: (kamer, pid) => (ok(kamer) && ok(pid) && kamer !== pid ? vraag('/kas/bez/' + kamer + '/' + pid, 'PUT', SV).catch(() => {}) : Promise.resolve()),
      schat: (pid, d) => schrijf('/kas/schat/' + pid + '/' + d, { s: 1, t: SV }),
      potje: (pid, d, s) => schrijf('/kas/potje/' + pid + '/' + root.W2Kasteel.nieuwId(12), { d, s, t: SV }),
      tafel: (id, v) => (v ? schrijf('/kas/tafel/' + id, Object.assign({}, v, { t: SV })) : wis('/kas/tafel/' + id)),
      /** Alles wat nodig is voor punten, bezit en ranglijsten. */
      async alles(spellen) {
        const [koop, ruil, schat, potje, bez, zeld, kamers, ...h] = await Promise.all([
          lees('/kas/koop'), lees('/kas/ruil'), lees('/kas/schat'), lees('/kas/potje'), lees('/kas/bez'), lees('/kas/zeld'), lees('/kas/kamer'),
          ...spellen.map(s => lees('/h/' + s).catch(() => null))
        ]);
        const hh = {}; spellen.forEach((s, i) => { hh[s] = h[i] || {}; });
        const W = root.W2Kasteel;
        return { koop: koop || {}, ruil: ruil || {}, schat: schat || {}, potje: potje || {}, bez: bez || {}, zeld: zeld || {}, kamers: kamers || {}, h: hh, challenges: W.challengePunten(hh) };
      }
    };
    return net;
  }

  const api = { maak };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2KasteelNet = api;
})(typeof window !== 'undefined' ? window : globalThis);
