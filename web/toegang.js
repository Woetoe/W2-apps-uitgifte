/* W2 Apps — toegang: wie doet er mee, en mag diegene onderdelen voor volwassenen zien?

   Je speler (naam + avatar) is je account. Elk toestel maakt daar een eigen geheime sleutel bij en meldt zich één keer
   aan bij het tussenstation (tools/claude-proxy/worker.js, /account). Alleen Wouter beslist daarna, in Ontwikkeling ›
   Beheer › Accounts: gewoon, 18+ of kind. Er wordt geen leeftijd of geboortedatum gevraagd of bewaard.

   - Zonder goedkeuring werkt alles gewoon, behalve wat voor 18+ is. Geen antwoord of geen account = geen 18+.
   - Zonder internet geldt het laatste antwoord.
   - "Dit is het toestel van een kind" mag iedereen aanzetten en geldt meteen; alleen Wouter kan het er weer af halen.
   - Dit is een slot in de app, geen kluis: de vragen zelf staan gewoon in de app. Zet hier dus niets achter dat
     echt geheim is.

   Een onderdeel vraagt alleen: W2Toegang.volw() en W2Toegang.kind(). Los te testen in node (tests/toegang.test.js). */
(function (root) {
  'use strict';
  // GEVRAAGD hoort bij één toestel en gaat niet mee naar de tv (account.js slaat '-gemeld' over).
  const KEY = 'w2-toegang', GEVRAAGD = 'w2-toegang-gemeld', SPELER = 'w2-speler', STAT_UIT = 'w2-stat-uit';
  const URL_ACCOUNT = 'https://w2-claude.boschwouter92.workers.dev/account';
  const SOORTEN = ['wacht', 'gewoon', 'volw', 'kind'];
  const VERS = 10 * 60e3;   // hooguit zo vaak vragen of er iets veranderd is
  const SLOT_VERS = 2 * 60e3;
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };

  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e, 'opslaan'); } }
    };
  }
  const willekeurig = n => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag(), nu = env.nu || Date.now;
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);
    const url = () => env.url || root.W2_TOEGANG_URL || URL_ACCOUNT;
    const staat = () => { const s = O.get(KEY, null); return s && typeof s === 'object' ? s : {}; };
    const zet = v => { const s = Object.assign(staat(), v); O.set(KEY, s); return s; };
    const speler = () => { const s = O.get(SPELER, null); return s && /^[a-z0-9]{16}$/.test(s.id || '') && String(s.naam || '').trim().length >= 2 ? { pid: s.id, naam: String(s.naam).trim().slice(0, 16) } : null; };

    /** 'geen' (nog niet aangemeld), 'wacht', 'gewoon', 'volw' of 'kind'. */
    function soort() {
      const s = staat();
      if (s.kind) return 'kind';
      return SOORTEN.includes(s.soort) ? s.soort : 'geen';
    }
    const volw = () => soort() === 'volw';
    const kind = () => soort() === 'kind';
    /** Vier tekens waarmee Wouter dit toestel herkent (zelfde als in Beheer), of ''. */
    const controle = () => String(staat().c || '');

    async function post(body) {
      const r = await F(url(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !j.ok) throw new Error((j && j.error && j.error.message) || 'Het aanmelden lukte niet (' + r.status + ').');
      return j;
    }
    function verwerk(j) {
      O.set(GEVRAAGD, nu());
      const v = { c: String(j.c || '').slice(0, 4) };
      if (j.soort === 'onbekend') { v.soort = ''; v.gemeld = ''; v.slotNieuw = !!staat().kind; }                 // door Wouter weggehaald: opnieuw aanmelden
      else if (SOORTEN.includes(j.soort)) {
        v.soort = j.soort;
        // Kinderslot eraf? Alleen als het tussenstation het slot kent (k) en toch iets anders zegt: dan komt het van
        // Wouter. Vlak na het aanzetten kan het tussenstation nog even het oude antwoord geven; dat telt niet.
        const s = staat();
        if (j.soort === 'kind') v.kind = true;
        else if (s.kind && !s.slotNieuw && j.k && nu() - (s.kindT || 0) > SLOT_VERS) v.kind = false;
      }
      zet(v);
      return soort();
    }
    /** Aanmelden, of een nieuwe naam doorgeven. */
    async function meldAan() {
      const sp = speler();
      if (!sp) throw new Error('Maak eerst je speler: een naam en een avatar.');
      if (!/^[a-z0-9]{32}$/.test(staat().g || '')) zet({ g: willekeurig(32) });
      const s = staat();
      if (!s.g) throw new Error('Bewaren lukte niet. Is het geheugen van je telefoon vol?');
      const j = await post({ g: s.g, pid: sp.pid, naam: sp.naam, kind: !!s.slotNieuw, p: env.p || platform() });
      zet({ gemeld: sp.pid + '|' + sp.naam, slotNieuw: false });
      return verwerk(j);
    }
    const veranderd = () => { const sp = speler(), s = staat(); return !!sp && (!!s.slotNieuw || s.gemeld !== sp.pid + '|' + sp.naam); };
    let bezig = null;
    /** Bijwerken: aanmelden als dat nog niet gebeurd is, anders vragen of Wouter iets heeft veranderd. nu=true: niet wachten. */
    function ververs(meteen) {
      if (bezig) return bezig;
      bezig = (async () => {
        if (veranderd()) return meldAan();
        const s = staat();
        if (!s.g || (!meteen && nu() - (+O.get(GEVRAAGD, 0) || 0) < VERS)) return soort();
        verwerk(await post({ g: s.g }));
        return veranderd() ? meldAan() : soort();
      })().finally(() => { bezig = null; });
      return bezig;
    }
    /** Dit toestel is van een kind: geldt meteen, ook zonder internet of speler. Weghalen kan alleen Wouter. */
    async function maakKind() {
      zet({ kind: true, slotNieuw: true, kindT: nu() });
      if (speler()) { try { await meldAan(); } catch (e) { stil(e, 'account'); } }
    }
    return { soort, volw, kind, controle, meldAan, ververs, maakKind, speler };
  }
  function platform() { return root.W2 && root.W2.inApp ? 'android' : /iPhone|iPad/.test(root.navigator ? root.navigator.userAgent : '') ? 'iphone' : 'web'; }

  const TEKST = {
    geen: ['Nog niet aangemeld', 'Sla je speler op, dan meld je je vanzelf aan.'],
    wacht: ['Aangemeld', 'Alles werkt. Onderdelen voor 18+ blijven dicht tot Wouter ze voor je aanzet.'],
    gewoon: ['Aangemeld', 'Alles werkt, behalve onderdelen voor 18+.'],
    volw: ['Aangemeld, 18+ staat aan', 'Je kunt ook de onderdelen voor volwassenen openen.'],
    kind: ['Toestel van een kind', 'Onderdelen voor 18+ zijn verborgen en de chat in het kasteel staat uit. Alleen Wouter kan dit weer veranderen.']
  };

  const api = { maak, TEKST, KEY };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    const t = maak({});
    root.W2Toegang = Object.assign(api, t);
    /** Vanzelf bijwerken bij het openen. Niet bij lokaal proberen; wie "Gebruik delen" uit heeft staan, meldt zich
        alleen zelf aan (door zijn speler op te slaan). */
    const lokaal = /^(localhost|127\.|\[::1\])/.test(root.location.hostname) && !root.W2_TOEGANG_URL;
    const magVanzelf = () => { try { return localStorage.getItem(STAT_UIT) !== 'true' || !!(JSON.parse(localStorage.getItem(KEY) || '{}').g); } catch (e) { return false; } };
    api.lokaal = lokaal;
    if (!lokaal && magVanzelf() && root.navigator.onLine !== false) setTimeout(() => t.ververs().catch(e => stil(e, 'account')), 2500);
  }
})(typeof window !== 'undefined' ? window : globalThis);
