/* W2 Apps — Royal Lounge Castle: praten met de database (zelfde Firebase als Samen en de highscores).

   Alles staat onder /kas en is voor iedereen te lezen (er staat niets geheims in: bijnaam, avatar, kamer, chat):
     /kas/on/<speler>               wie er online is en waar: { n, a, z, r, x, y, t }
     /kas/chat/<zaal>/<datum>/<id>  chatberichten: { p, n, m, t } (alleen nieuwe, niets overschrijven)
     /kas/kamer/<speler>            je kamer: { n, v, mu, m: { slot: "item,x,y,r" } }
     /kas/huisnr/n<nummer>          wie op dit huisnummer in het dorp woont: speler (eenmaal vergeven blijft vergeven)
     /kas/straat/d-<n>              zelf gekozen straatnaam: { n (naam), p (wie), h (huisnummer van p), s (n), t }
     /kas/huis/<speler>             hoe je huis eruitziet: { g (code, zie dorp.js), t }
     /kas/koop/<speler>/<id>        aankopen: { i, w (week, bij zeldzaam), t }
     /kas/zeld/<week>/<item>/<speler>  wie dit zeldzame ding deze week kocht (voorraad)
     /kas/ruil/<id>                 ruilvoorstellen: { v, vn, n, nn, gi, gp, wi, wp, t, a: { s: j/n/w, t } } (a = antwoord, één keer)
     /kas/bez/<kamer>/<bezoeker>    laatste bezoek
     /kas/schat/<speler>/<datum>    schatkist geopend
     /kas/potje/<speler>/<id>       gewonnen potje aan tafel: { d, s, t }
     /kas/tafel/<tafel>             spel aan tafel: { s, a, an, b, bn, z, t }
     /kas/dier/<eigenaar>/<dier>    huisdier: { e, s, w (laatst gevoerd/gespeeld/gewassen), n (naam), x (dagen verzorgd), l (laatste dag) }
     /kas/zorg/<eigenaar>/<datum>/<wie>  wie verzorgde die dag (bonus en oppasloon): { d, t }
     /kas/oppas/<id>                oppasafspraak: { v, vn, n, nn, d, p (punten per dag), van, tot, t, a: { s, t } }
     /kas/asiel/<speler>/<id>       dier opgehaald uit het asiel (kost 50): { d, t }
     /kas/doe/<speler>/<id>         punten voor iets buiten de spellen (speler/doe.js): { a (soort), t }
     /kas/pc/<speler>/<id>          potje tegen de computer (speler/potje.js): { s (spel), d, u (w/v/g/o), m (moeilijk), n, t }
     /kas/cc/<speler>               je Chess.com-naam (schaaktafel in je kamer): { u, t }
     /kas/media/<speler>/<tv|kast|bank|tap|reis|klok|wijn|dart>  wat bezoekers op je tv / in je boekenkast / op je halterbank / biertap / reiskoffers / aftelklok / wijnrek zien: { l (lijst als tekst), t } (alleen met dat meubel in je kamer)
     /kas/judo/<speler>             je judo (judomat in je kamer): { b (band), c (club), f (favoriete techniek), x (uit de judoplanner), t }
     /kas/vriend/<speler>/<vriend>  wie je als vriend hebt toegevoegd (tijd)
     /kas/lob/<spel>                tafel in de speelzaal: { s, a, an, b, bn, c (spelcode), g (gestart), t }
     /kas/klob/<kamer>/<spel>       speltafel in iemands kamer (bv. Vijfworp): { s, a, an, m: { speler: naam }, c, n (aantal bij de start), g, t }
   In /kas/on staan ook e (emote), ti (titel) en j (judoband); een chatbericht met v is gefluisterd naar die speler.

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
      let adres = url() + pad + '.json';
      if (o.method !== 'GET' && root.W2Eigen && !env.url) adres = await root.W2Eigen.url(adres);   // alleen de eigenaar mag schrijven (V7)
      // nooit eeuwig wachten: na 12 s geven we het op (anders blijft een scherm hangen op één trage verbinding)
      const AC = root.AbortController, stopper = AC && !o.keepalive ? new AC() : null;
      if (stopper) o.signal = stopper.signal;
      const klok = stopper ? setTimeout(() => stopper.abort(), env.timeout || 12000) : null;
      let r;
      try { r = await F(adres, o); }
      catch (x) { const e = new Error(stopper && stopper.signal.aborted ? 'Database reageert niet' : 'Geen verbinding'); e.status = 0; throw e; }
      finally { clearTimeout(klok); }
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
      function stopAlles() { if (es) { try { es.close(); } catch (e) { /* was al gesloten: niet erg */ } es = null; } clearTimeout(poll); poll = null; clearTimeout(opnieuw); opnieuw = null; }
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
      aanwezig: (ik, v) => {
        const o = { n: ik.naam, a: ik.a || '', z: v.z || '', r: v.r, x: v.x | 0, y: v.y | 0, t: SV };
        if (v.e) o.e = v.e;
        if (v.ti) o.ti = v.ti;
        if (Number.isInteger(v.j) && v.j >= 0 && v.j <= 20) o.j = v.j;
        return schrijf('/kas/on/' + ik.id, o);
      },
      weg: ik => vraag('/kas/on/' + ik.id + '/r', 'PUT', 'weg', { keepalive: true }).catch(() => {}),
      chat: (zaal, d, ik, tekst, voor) => schrijf('/kas/chat/' + zaal + '/' + d + '/' + root.W2Kasteel.berichtId(nu()), voor ? { p: ik.id, n: ik.naam, m: tekst, v: voor, t: SV } : { p: ik.id, n: ik.naam, m: tekst, t: SV }),
      judo: (pid, v) => (v ? schrijf('/kas/judo/' + pid, Object.assign({}, v, { t: SV })) : wis('/kas/judo/' + pid)),
      vriend: (pid, q, aan) => (ok(pid) && ok(q) && pid !== q ? (aan ? vraag('/kas/vriend/' + pid + '/' + q, 'PUT', SV) : wis('/kas/vriend/' + pid + '/' + q)) : Promise.resolve()),
      klob: (kamer, spel, v) => (ok(kamer) ? (v ? schrijf('/kas/klob/' + kamer + '/' + spel, Object.assign({}, v, { t: SV })) : wis('/kas/klob/' + kamer + '/' + spel)) : Promise.reject(new Error('kamer'))),
      lob: (spel, v) => (v ? schrijf('/kas/lob/' + spel, Object.assign({}, v, { t: SV })) : wis('/kas/lob/' + spel)),
      kamer: (pid, k) => vraag('/kas/kamer/' + pid, 'PUT', k),
      huisNr: (nr, pid) => vraag('/kas/huisnr/n' + nr, 'PUT', pid),
      huis: (pid, g) => schrijf('/kas/huis/' + pid, { g, t: SV }),
      /** Straatnaam kiezen: alleen voor wie in die straat woont (h = je huisnummer); de database controleert dat. */
      straat: (n, pid, h, naam) => schrijf('/kas/straat/d-' + n, { n: naam, p: pid, h, s: n, t: SV }),
      koop: (pid, i, w) => schrijf('/kas/koop/' + pid + '/' + root.W2Kasteel.nieuwId(12), w ? { i, w, t: SV } : { i, t: SV }),
      zeldTel: (w, i, pid) => vraag('/kas/zeld/' + w + '/' + i + '/' + pid, 'PUT', SV),
      ruil: (id, r) => schrijf('/kas/ruil/' + id, Object.assign({}, r, { t: SV })),
      ruilAntwoord: (id, s) => schrijf('/kas/ruil/' + id + '/a', { s, t: SV }),
      bezoek: (kamer, pid) => (ok(kamer) && ok(pid) && kamer !== pid ? vraag('/kas/bez/' + kamer + '/' + pid, 'PUT', SV).catch(() => {}) : Promise.resolve()),
      schat: (pid, d) => schrijf('/kas/schat/' + pid + '/' + d, { s: 1, t: SV }),
      rad: (pid, d) => schrijf('/kas/rad/' + pid + '/' + d, { s: 1, t: SV }),
      potje: (pid, d, s) => schrijf('/kas/potje/' + pid + '/' + root.W2Kasteel.nieuwId(12), { d, s, t: SV }),
      /** Huisdier: k = 'e' (voeren), 's' (spelen) of 'w' (wassen) → nu. */
      dierZorg: (eig, i, k) => vraag('/kas/dier/' + eig + '/' + i + '/' + k, 'PUT', SV),
      dierZet: (eig, i, veld, v) => vraag('/kas/dier/' + eig + '/' + i + '/' + veld, 'PUT', v),
      dierNieuw: (eig, i, naam) => vraag('/kas/dier/' + eig + '/' + i, 'PUT', { e: SV, s: SV, w: SV, n: naam || '', x: 0, l: '' }),
      /** Verzorgd op deze dag (één keer per dag per persoon per eigenaar; telt voor de bonus en het oppasloon). */
      zorgLog: (eig, d, wie, i) => schrijf('/kas/zorg/' + eig + '/' + d + '/' + wie, { d: i, t: SV }),
      oppas: (id, o) => schrijf('/kas/oppas/' + id, Object.assign({}, o, { t: SV })),
      oppasAntwoord: (id, s) => schrijf('/kas/oppas/' + id + '/a', { s, t: SV }),
      asiel: (pid, i) => schrijf('/kas/asiel/' + pid + '/' + root.W2Kasteel.nieuwId(12), { d: i, t: SV }),
      /** Je tv (films) of boekenkast (boeken) laten zien: l = tekst (JSON), of null = weghalen (geen tv/kast meer). */
      /** Je Chess.com-naam bij je schaaktafel, of null = weghalen. */
      cc: (pid, u) => (u ? schrijf('/kas/cc/' + pid, { u, t: SV }) : wis('/kas/cc/' + pid)),
      media: (pid, soort, l) => (l ? schrijf('/kas/media/' + pid + '/' + soort, { l, t: SV }) : wis('/kas/media/' + pid + '/' + soort)),
      tafel: (id, v) => (v ? schrijf('/kas/tafel/' + id, Object.assign({}, v, { t: SV })) : wis('/kas/tafel/' + id)),
      /** Alles wat nodig is voor punten, bezit en ranglijsten. */
      async alles(spellen) {
        const [koop, ruil, schat, potje, bez, zeld, kamers, dier, zorg, oppas, asiel, doe, rad, pc, huisnr, huis, straat, ...h] = await Promise.all([
          lees('/kas/koop'), lees('/kas/ruil'), lees('/kas/schat'), lees('/kas/potje'), lees('/kas/bez'), lees('/kas/zeld'), lees('/kas/kamer'),
          lees('/kas/dier'), lees('/kas/zorg'), lees('/kas/oppas'), lees('/kas/asiel'), lees('/kas/doe').catch(() => null), lees('/kas/rad').catch(() => null), lees('/kas/pc').catch(() => null),
          lees('/kas/huisnr').catch(() => false), lees('/kas/huis').catch(() => null), lees('/kas/straat').catch(() => null),
          ...spellen.map(s => lees('/h/' + s).catch(() => null))
        ]);
        const hh = {}; spellen.forEach((s, i) => { hh[s] = h[i] || {}; });
        const W = root.W2Kasteel;
        return { koop: koop || {}, ruil: ruil || {}, schat: schat || {}, potje: potje || {}, bez: bez || {}, zeld: zeld || {}, kamers: kamers || {}, dier: dier || {}, zorg: zorg || {}, oppas: oppas || {}, asiel: asiel || {}, doe: doe || {}, rad: rad || {}, pc: pc || {}, huisnr: huisnr || {}, huisnrOk: huisnr !== false, huis: huis || {}, straat: straat || {}, h: hh, challenges: W.challengePunten(hh) };
      }
    };
    return net;
  }

  const api = { maak };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.W2KasteelNet = api;
})(typeof window !== 'undefined' ? window : globalThis);
