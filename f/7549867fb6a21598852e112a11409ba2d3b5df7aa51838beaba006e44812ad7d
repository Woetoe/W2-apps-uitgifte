/* W2 TV — tv kijken via je eigen IPTV-abonnement: de link begrijpen en de zenderlijst lezen (zonder scherm).

   Twee soorten links:
   - een gewone afspeellijst (.m3u of .m3u8): regels met #EXTINF en daaronder het adres van de zender;
   - een link met username en password (Xtream, get.php): dan vragen we de zenders rechtstreeks op. Dat is veel kleiner dan de
     hele lijst met films en series, en er zit een programmagids bij.
   Alleen zenders, geen films en series. In node te testen (tests/iptv.test.js). */
(function (root) {
  'use strict';
  const SLEUTEL = 'w2-iptv', FAV = 'w2-iptv-fav', MAX = 60000;

  /** Maakt van geplakte tekst een nette link, of null. */
  function link(tekst) {
    const m = /https?:\/\/[^\s"'<>]+/i.exec(String(tekst || '').trim()) || (/^[\w.-]+\.[a-z]{2,}(:\d+)?\/\S+$/i.test(String(tekst || '').trim()) ? ['http://' + String(tekst).trim()] : null);
    if (!m) return null;
    try { return new URL(m[0]).href; } catch (e) { return null; }
  }
  /** Server, gebruikersnaam en wachtwoord los ingevuld: er de gewone link van maken. */
  function vanLos(server, naam, wachtwoord) {
    const s = String(server || '').trim(), basis = link(/^https?:\/\//i.test(s) ? s : 'http://' + s);
    if (!basis || !String(naam || '').trim() || !String(wachtwoord || '').trim()) return null;
    const u = new URL(basis);
    return u.origin + '/get.php?' + new URLSearchParams({ username: naam.trim(), password: wachtwoord.trim(), type: 'm3u_plus', output: 'ts' });
  }
  /** Link met gebruikersnaam en wachtwoord: { basis, naam, ww }, anders null. */
  function xtream(url) {
    try {
      const u = new URL(url), naam = u.searchParams.get('username'), ww = u.searchParams.get('password');
      return naam && ww && /\/(get|player_api|xmltv)\.php$/.test(u.pathname) ? { basis: u.origin + u.pathname.replace(/\/[^/]*$/, ''), naam, ww } : null;
    } catch (e) { return null; }
  }
  const xApi = (x, extra) => x.basis + '/player_api.php?' + new URLSearchParams(Object.assign({ username: x.naam, password: x.ww }, extra || {}));

  const attr = (regel, naam) => { const m = new RegExp('(?:^|\\s)' + naam + '="([^"]*)"', 'i').exec(regel); return m ? m[1].trim() : ''; };
  const FILM = /\/(movie|series)\/|\.(mp4|mkv|avi|mov|m4v|flv|wmv)(\?|$)/i;
  /** Leest een afspeellijst stukje voor stukje. voeg(tekst) mag midden in een regel stoppen; klaar() geeft de zenders. */
  function lezer() {
    const uit = []; let rest = '', nu = null, eerste = '', films = 0;
    function regel(r) {
      r = r.trim(); if (!r) return;
      if (!eerste) eerste = r.replace(/^\uFEFF/, '').slice(0, 200);
      if (/^#EXTINF/i.test(r)) {
        // de naam staat na de eerste komma die niet tussen aanhalingstekens staat
        const m = /^#EXTINF:[^,"]*(?:"[^"]*"[^,"]*)*,(.*)$/i.exec(r);
        nu = { n: (m ? m[1].trim() : '') || attr(r, 'tvg-name'), g: attr(r, 'group-title'), l: attr(r, 'tvg-logo'), e: attr(r, 'tvg-id') };
      } else if (/^#EXTGRP:/i.test(r)) { if (nu && !nu.g) nu.g = r.slice(8).trim(); } else if (/^#EXTVLCOPT:http-user-agent=/i.test(r)) { if (nu) nu.ua = r.slice(r.indexOf('=') + 1).trim(); } else if (r[0] !== '#') {
        const k = nu; nu = null;
        if (!/^https?:\/\//i.test(r)) return;
        if (FILM.test(r)) { films++; return; }
        if (uit.length >= MAX) return;
        const naam = (k && k.n) || r.split('/').pop().slice(0, 40), z = { id: 'm:' + ((k && k.e) || '') + ':' + naam, n: naam, g: (k && k.g) || 'Overig', u: r };
        if (k && k.l) z.l = k.l; if (k && k.ua) z.ua = k.ua;
        uit.push(z);
      }
    }
    return {
      voeg(t) { const l = (rest + t).split(/\r\n|\n|\r/); rest = l.pop(); l.forEach(regel); },
      klaar() { regel(rest); rest = ''; return { zenders: uit, films, eerste }; }
    };
  }
  /** Antwoorden van een Xtream-server omzetten in zenders. */
  function vanXtream(x, groepen, stromen) {
    const g = new Map((Array.isArray(groepen) ? groepen : []).map(c => [String(c.category_id), String(c.category_name || '').trim()])), pad = [x.naam, x.ww].map(encodeURIComponent).join('/');
    return (Array.isArray(stromen) ? stromen : []).filter(s => s && s.stream_id != null).slice(0, MAX).map(s => {
      const u = `${x.basis}/live/${pad}/${encodeURIComponent(s.stream_id)}`, z = { id: 'x:' + s.stream_id, n: String(s.name || 'Zender ' + s.stream_id).trim(), g: g.get(String(s.category_id)) || 'Overig', u: u + '.ts', u2: u + '.m3u8', x: s.stream_id };
      if (s.stream_icon) z.l = String(s.stream_icon);
      return z;
    });
  }
  /** Mag deze gebruiker kijken? Geeft een zin als het niet mag, anders ''. */
  function bezwaar(antwoord) {
    const i = antwoord && antwoord.user_info;
    if (!i || String(i.auth) === '0') return 'De gebruikersnaam of het wachtwoord in je link klopt niet.';
    if (/expired/i.test(i.status || '')) return 'Je abonnement is verlopen.';
    if (/banned|disabled/i.test(i.status || '')) return 'Je aanbieder heeft dit abonnement uitgezet.';
    return '';
  }
  const tekstVan = t => { try { return new TextDecoder().decode(Uint8Array.from(atob(t || ''), c => c.charCodeAt(0))).trim(); } catch (e) { return String(t || ''); } };
  /** Gids van één zender: [{ t: titel, van, tot }] in milliseconden, alleen wat nu bezig is of nog komt. */
  function gids(antwoord, nu) {
    return ((antwoord && antwoord.epg_listings) || []).map(p => ({ t: tekstVan(p.title), van: p.start_timestamp * 1000, tot: p.stop_timestamp * 1000 })).filter(p => p.t && p.tot > nu).sort((a, b) => a.van - b.van);
  }

  /** Groepen op volgorde van de lijst, met het aantal zenders. */
  function groepen(zenders) { const m = new Map(); for (const z of zenders) m.set(z.g, (m.get(z.g) || 0) + 1); return [...m].map(([n, a]) => ({ n, a })); }
  const plat = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  /** Zoeken: alle woorden moeten voorkomen; een naam die ermee begint staat bovenaan. */
  function zoek(zenders, vraag) {
    const w = plat(vraag).split(/\s+/).filter(Boolean); if (!w.length) return [];
    return zenders.map((z, i) => ({ z, i, n: plat(z.n) })).filter(x => w.every(y => x.n.includes(y))).sort((a, b) => (b.n.startsWith(w[0]) - a.n.startsWith(w[0])) || a.i - b.i).map(x => x.z);
  }

  // ---------------------------------------------------------------- één zender in plaats van veertig
  // Aanbieders zetten dezelfde zender er vaak in: "NL| NPO 1 FHD", "NL: NPO 1 HD (backup)", "NPO 1 4K". Hier wordt dat één zender.
  const KWAL = [['uhd', /\b(4k|uhd|2160p?|8k)\b/i], ['fhd', /\b(fhd|full ?hd|1080[pi]?)\b/i], ['sd', /\b(sd|576[pi]?|480p?|lq|low)\b/i], ['hd', /\b(hd|720p?)\b/i]];
  const VOLGORDE = { fhd: ['fhd', 'hd', 'sd', 'uhd'], hd: ['hd', 'sd', 'fhd', 'uhd'], uhd: ['uhd', 'fhd', 'hd', 'sd'] };
  const LAND = { nl: /^(nl|ned|nld|nederland|netherlands|holland|dutch)$/i, be: /^(be|bel|belgi(e|um)|vlaanderen)$/i };
  const landVan = s => { const t = plat(s).trim(); for (const k of Object.keys(LAND)) if (LAND[k].test(t)) return k; return /^[a-z]{2,3}$/.test(t) ? t : ''; };
  const superNaarGewoon = s => String(s).normalize('NFKC');   // ᴴᴰ, ⁴ᴷ en dergelijke
  /** Naam ontleden: { n: nette naam, land, kwal, reserve }. */
  function ontleed(naam) {
    let s = superNaarGewoon(naam).replace(/[★●◉⚽■▪|]+\s*$/, '').trim(), land = '';
    const m = /^[\s|\[(┃]*([A-Za-z]{2,12})[\s\])]*[|:┃\]\-–][\s|]*(?=\S)/.exec(s);
    if (m && landVan(m[1])) { land = landVan(m[1]); s = s.slice(m[0].length); }
    const k = KWAL.find(x => x[1].test(s)), reserve = /\b(backup|reserve|alt|low|test)\b/i.test(s) ? 1 : 0;
    for (const [, r] of KWAL) s = s.replace(new RegExp(r.source, 'gi'), ' ');
    s = s.replace(/\b(hevc|h\.?26[45]|x26[45]|avc|raw|50 ?fps|60 ?fps|hdr|vip|backup|reserve|alt|test)\b/gi, ' ').replace(/[([{][\s,.|-]*[)\]}]/g, ' ').replace(/[|┃]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-–:.]+|[\s\-–:.]+$/g, '');
    const e = /^(.*\S)\s+(NL|BE)$/.exec(s); if (e && !land) { land = e[2].toLowerCase(); s = e[1]; }
    return { n: s || String(naam).trim(), land, kwal: k ? k[0] : 'hd', reserve };
  }
  const sleutelVan = n => plat(n).replace(/[^a-z0-9+]/g, '');
  /** Voegt dezelfde zenders samen. Elke uitkomst: { id, n, g, l, land, v: [zenders, beste eerst] }. */
  function bundel(zenders, kwal) {
    const m = new Map(), rang = VOLGORDE[kwal] || VOLGORDE.fhd, groepLand = new Map();
    for (const z of zenders) {
      const o = ontleed(z.n);
      if (!groepLand.has(z.g)) groepLand.set(z.g, superNaarGewoon(z.g).split(/[^A-Za-zÀ-ÿ]+/).map(w => (/^[A-Za-z]{2,3}$/.test(w) && w !== w.toUpperCase() ? '' : landVan(w))).find(Boolean) || '');
      const land = o.land || groepLand.get(z.g), id = (land || '?' + z.g) + ':' + sleutelVan(o.n);
      let b = m.get(id); if (!b) m.set(id, b = { id, n: o.n, g: z.g, l: '', land, v: [] });
      if (!b.l && z.l) b.l = z.l;
      b.v.push({ z, r: rang.indexOf(o.kwal) + o.reserve * 10, i: b.v.length });
    }
    for (const b of m.values()) b.v = b.v.sort((a, c) => a.r - c.r || a.i - c.i).map(x => x.z);
    return [...m.values()];
  }
  // Wat de meeste mensen hier willen zien, op volgorde. Tussen haken: andere schrijfwijzen.
  const BEKEND = ['NPO 1', 'NPO 2', 'NPO 3', 'RTL 4', 'RTL 5', 'SBS 6', 'RTL 7', 'Net 5', 'Veronica', 'RTL 8', 'SBS 9', 'ESPN 1|ESPN', 'ESPN 2', 'ESPN 3', 'ESPN 4', 'Ziggo Sport 1|Ziggo Sport|Ziggo Sport Select', 'Ziggo Sport 2|Ziggo Sport Voetbal', 'Ziggo Sport 3', 'Ziggo Sport 4', 'Ziggo Sport 5', 'Ziggo Sport 6', 'Viaplay TV', 'Eurosport 1', 'Eurosport 2', 'Discovery Channel|Discovery', 'National Geographic|Nat Geo', 'Comedy Central', 'BBC First', 'VRT 1|Een|VRT Een', 'Canvas|VRT Canvas'];
  /** Voorstel voor Mijn zenders: van elke bekende zender de Nederlandse (of Belgische) versie, als die in de lijst staat. */
  function voorstel(bundels) {
    const idx = new Map(); for (const b of bundels) { const k = sleutelVan(b.n); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(b); }
    const landen = bundels.some(b => b.land === 'nl'), uit = [];
    for (const r of BEKEND) for (const naam of r.split('|')) {
      const l = idx.get(sleutelVan(naam)) || [], b = l.find(x => x.land === 'nl') || l.find(x => x.land === 'be') || (landen ? null : l[0]);
      if (b) { if (!uit.includes(b)) uit.push(b); break; }
    }
    return uit;
  }

  // ---------------------------------------------------------------- voetbal en apps
  // Wie zendt het uit in Nederland (seizoen 2026/27)? Alleen de beginstand: per competitie zelf te kiezen bij Instellen.
  const COMPS = { 'eng.1': ['Premier League', 'Viaplay'], 'ned.1': ['Eredivisie', 'ESPN'], 'uefa.champions': ['Champions League', 'Ziggo'], 'uefa.europa': ['Europa League', 'Ziggo'], 'ned.cup': ['KNVB beker', 'ESPN'], 'ned.2': ['KKD', 'ESPN'], 'ger.1': ['Bundesliga', 'Viaplay'], 'esp.1': ['La Liga', 'Ziggo'] };
  const APPS = ['Netflix', 'Viaplay', 'ESPN', 'Ziggo', 'NPO Start', 'Videoland', 'Disney+', 'Prime Video', 'HBO Max', 'Apple TV', 'SkyShowtime', 'NLZIET', 'YouTube'];
  /** Zoekt een app op naam tussen wat er op de tv staat ("Ziggo" vindt "Ziggo GO"). */
  function appVan(apps, naam) { const k = sleutelVan(naam); return apps.find(a => sleutelVan(a.n) === k) || apps.find(a => sleutelVan(a.n).startsWith(k)) || null; }
  /** Wedstrijden uit een ESPN-scorebord: bezig, vandaag gespeeld of binnen acht dagen. */
  function wedstrijden(comp, j, nu) {
    return ((j && j.events) || []).map(e => {
      const c = (e.competitions || [])[0]; if (!c) return null;
      const st = c.status || e.status, z = w => { const x = c.competitors.find(y => y.homeAway === w); return x && { n: x.team.shortDisplayName || x.team.displayName, l: x.team.logo || '', s: x.score }; }, t = z('home'), u = z('away');
      return t && u ? { id: e.id, comp, op: Date.parse(e.date), fase: st.type.state, klok: st.type.name === 'STATUS_HALFTIME' ? 'Rust' : st.displayClock || '', t, u } : null;
    }).filter(w => w && (w.fase === 'in' || (w.fase === 'pre' ? w.op < nu + 8 * 864e5 : new Date(w.op).toDateString() === new Date(nu).toDateString())));
  }
  const sorteer = l => l.sort((a, b) => ({ in: 0, pre: 1, post: 2 })[a.fase] - ({ in: 0, pre: 1, post: 2 })[b.fase] || a.op - b.op);

  const api = { ontleed, bundel, voorstel, sleutelVan, COMPS, APPS, appVan, wedstrijden, sorteer, SLEUTEL, FAV, link, vanLos, xtream, xApi, lezer, vanXtream, bezwaar, gids, groepen, zoek };
  root.W2Iptv = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
