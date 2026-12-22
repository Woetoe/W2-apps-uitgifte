/* W2 Apps — kasteelpunten voor de rest van de app (december 2026).

   Niet alleen spellen leveren punten op voor Royal Lounge Castle: ook een film of boek beoordelen, een rekening
   vereffenen, het weekmenu plannen, je voorraad bijwerken, Bierkeuze-feedback geven, een training loggen of een fitnessmedaille halen,
   elke kroon die je in de Kroonschuiver wint (1 punt per kroon) en records in de Retrokelder (eigen record 5, Kelderrecord 15).
   Vaste punten per actie, geen maximum (de tabel staat in kasteel/wereld.js: W2Kasteel.DOE).

   Elke actie hoort bij één ding (sleutel): dezelfde film twee keer beoordelen telt één keer. In de database staat
   alleen de soort actie en de tijd, nooit wat je precies deed:
     /kas/doe/<speler-id>/<soort>-<code> = { a: soort, t }
   Privé-acties (taak, hardloopronde, training, film, boek) gaan als neutrale soort met alleen de punten (bv. p10),
   zodat in de openbare database niet te zien is wanneer iemand traint of wat hij kijkt of leest. Een fitnessmedaille
   gaat alleen met zijn naam mee (a: 'medaille', m) als je in Fitness "Medailles delen" aan hebt; anders als p1.
   Zonder speler (naam + avatar) of zonder internet blijft de actie op de telefoon staan en gaat hij later mee.

   W2Doe.verdien(soort, sleutel) → Promise<{ nieuw, punten }>
   In node (tests): module.exports = { maak, code, PUNTEN } met maak({ url, fetch, opslag, melding }). */
(function (root) {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const QKEY = 'w2-doe', SKEY = 'w2-speler';
  // Zelfde getallen als W2Kasteel.DOE (een test bewaakt dat).
  const PUNTEN = { film: 5, boek: 5, vereffen: 10, kosten: 2, weekmenu: 10, voorraad: 2, bier: 5, training: 10, run: 10, taak: 2, recept: 3, wijn: 5, drank: 5, kroon: 1, medaille: 1, arcade: 5, arcadetop: 15 };
  const PRIVE = new Set(['taak', 'run', 'training', 'film', 'boek']);
  /** Wat er in de database komt te staan: bij privé-acties alleen 'p' + de punten. */
  const neutraal = soort => (PRIVE.has(soort) ? 'p' + PUNTEN[soort] : soort);

  /** Korte vaste code voor een sleutel (zelfde sleutel = zelfde code). */
  function code(s) {
    s = String(s == null ? '' : s);
    let a = 0x811c9dc5, b = 0x01000193 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 16777619) >>> 0;
      b = Math.imul(b + c, 2246822519) >>> 0;
      b = (b << 13 | b >>> 19) >>> 0;
    }
    return (a.toString(36) + b.toString(36)).padEnd(8, '0').slice(0, 14);
  }

  /** Onder welke sleutel iets in de wachtrij komt (en hoe hij vóór de neutrale soorten heette). */
  function doeSleutel(soort, sleutel, extra) {
    const metNaam = soort === 'medaille' && extra && /^[a-z0-9]{2,20}$/.test(extra.m || '');
    const a = soort === 'medaille' ? (metNaam ? 'medaille' : 'p' + PUNTEN.medaille) : neutraal(soort);
    const oud = soort + '-' + code(sleutel);   // zo heette hij vóór de neutrale soorten
    const id = a === soort ? oud : a + '-' + code(soort + '|' + sleutel);
    return { a, oud, id, metNaam };
  }
  /** Klein houden: oude, al verstuurde dingen vergeten (de database onthoudt ze). */
  function kleinHouden(q) {
    const ids = Object.keys(q);
    if (ids.length > 600) ids.filter(k => q[k].gemeld).sort((x, y) => q[x].op - q[y].op).slice(0, ids.length - 500).forEach(k => { delete q[k]; });
  }
  /** Eén ding versturen: 'ok', 'offline', of 'anders' (dan kijken of hij er toch al stond). */
  async function stuurDoe(F, env, pad, x) {
    let r;
    try { r = await F((root.W2Eigen && !env.url ? await root.W2Eigen.url(pad) : pad), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a: x.a, t: { '.sv': 'timestamp' } }, x.m ? { m: x.m } : {})) }); }
    catch (e) { return 'offline'; }
    if (r.ok) { x.gemeld = true; return 'ok'; }
    // stond hij er al (eerder verstuurd, antwoord kwam niet aan)? dan is het goed
    try { const g = await F(pad); if (g.ok && await g.json()) x.gemeld = true; } catch (e) { stil(e, 'gegevens'); }
    return 'anders';
  }
  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e, 'opslaan'); } }
    };
  }

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag();
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);
    /** Je speler-id, alleen als je een speler hebt (naam gekozen). */
    function speler() {
      const s = O.get(SKEY, null);
      return s && /^[a-z0-9]{16}$/.test(s.id || '') && String(s.naam || '').trim().length >= 2 ? s.id : null;
    }
    const wachtrij = () => { const q = O.get(QKEY, null); return q && typeof q === 'object' && !Array.isArray(q) ? q : {}; };

    /** Iets gedaan dat punten oplevert. Geeft { nieuw (eerste keer voor dit ding), punten }. */
    /** extra (optioneel) = { m } bij een fitnessmedaille: welke medaille het is, zodat het kasteel hem kan laten zien. */
    async function verdien(soort, sleutel, extra) {
      if (!PUNTEN[soort]) return { nieuw: false, punten: 0 };
      const { a, oud, id, metNaam } = doeSleutel(soort, sleutel, extra);
      const q = wachtrij();
      if (q[id] || q[oud]) return { nieuw: false, punten: 0 };
      q[id] = { a, op: Date.now(), gemeld: false };
      if (metNaam) q[id].m = extra.m;
      kleinHouden(q);
      O.set(QKEY, q);
      if (env.melding !== false) melding(soort);
      inhalen().catch(() => {});
      return { nieuw: true, punten: PUNTEN[soort] };
    }
    function melding(soort) {
      const tekst = '+' + PUNTEN[soort] + (PUNTEN[soort] === 1 ? ' kasteelpunt 🏰' : ' kasteelpunten 🏰');
      try {
        if (typeof env.melding === 'function') return env.melding(tekst);
        if (!speler()) return;   // zonder speler tellen ze nog niet mee: dan ook niets beloven
        // even na de eigen melding van de pagina ("Afgevinkt", "Bewaard"), zodat die niet wegvalt
        if (root.UI && root.UI.toast) setTimeout(() => root.UI.toast(tekst, 2200), 1800);
      } catch (e) { stil(e, 'melding'); }
    }

    /** Wat nog niet in de database staat alsnog versturen. */
    async function inhalen() {
      const pid = speler();
      if (!pid) return { verstuurd: 0, speler: false };
      const q = wachtrij();
      let verstuurd = 0;
      for (const [id, x] of Object.entries(q)) {
        if (x.gemeld) continue;
        const uit = await stuurDoe(F, env, url() + '/kas/doe/' + pid + '/' + id + '.json', x);
        if (uit === 'offline') { O.set(QKEY, q); return { verstuurd, offline: true, speler: true }; }
        if (uit === 'ok') verstuurd++;
      }
      O.set(QKEY, q);
      return { verstuurd, speler: true };
    }
    const aantalWacht = () => Object.values(wachtrij()).filter(x => !x.gemeld).length;
    return { verdien, inhalen, aantalWacht, PUNTEN };
  }

  const api = { maak, code, PUNTEN, PRIVE, neutraal };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    const m = maak({});
    root.W2Doe = m;
    if (root.addEventListener) root.addEventListener('online', () => { m.inhalen().catch(() => {}); });
    // wat nog wacht (bv. offline gedaan, of van voor je speler er was) even na het openen versturen
    setTimeout(() => { if (m.aantalWacht()) m.inhalen().catch(() => {}); }, 3000);
  }
})(typeof window !== 'undefined' ? window : globalThis);
