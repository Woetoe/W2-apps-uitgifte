/* W2 Apps — gedeelde hulp, deel 2 (hoort bij w2.js, wordt direct erna geladen): W2Stat telt hoe vaak de app en
   welke onderdelen gebruikt worden (alleen voor Wouter, geen inhoud), en W2Eigen zorgt dat alleen jij jouw
   kasteel, punten en scores kunt wijzigen. */

// ---------------------------------------------------------------- gebruik van de app (alleen voor Wouter)
// Per dag: hoe vaak de app geopend werd, welke onderdelen en welke spellen. Geen inhoud, geen scores.
// Af en toe (hooguit elke 3 uur) gaat een samenvatting naar het tussenstation van Wouter (/stat).
// Uit te zetten in Instellingen › Privacy (W2Stat.uit). Wouter ziet het in Ontwikkeling › Beheer.
(function () {
  'use strict';
  const URL_STAT = 'https://w2-claude.boschwouter92.workers.dev/stat';
  const KEY = 'w2-stat', UIT = 'w2-stat-uit', SESSIE = 'w2-sessie', WEG = 'w2-weg';
  // Mappen die een spel zijn (de rest telt als onderdeel). Een test houdt dit gelijk aan de Spellen-tegels.
  const SPELLEN = ['backgammon', 'schaken', 'halma', 'woordbord', 'kronkel', 'tegelrummy', 'legtuit', 'vingerspel', 'klaverjassen', 'dammen',
    'zeeslag', 'dampoe', 'pressure', 'kunstkamer', 'wereldprik', 'dagwoord', 'vijfworp', 'barricade', 'pesten', 'kudde', 'werelden', 'slangen', 'tegeltje', 'tekenen',
    'weerwolven', 'slagveld', 'wistjedat', 'raadwoord', 'kasteel', 'artis', 'schuiver', 'mijnenveger', 'patience', 'sudoku', 'moordoku', 'molrat', 'biljart', 'ontsnap', 'pubquiz', 'legioen', 'bolwerk', 'retro', 'explosie', 'infiltrant', 'hofkaarten', 'kroonrijk', 'spider', 'freecell', 'tripeaks', 'rovers', 'raadhit', 'jaarband', 'kogels', 'vrijetrap', 'kleurboek', 'mokum', 'duel'];
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { W2.stil(e, 'opslaan'); } } };
  const pad = n => String(n).padStart(2, '0');
  const vandaag = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const uit = () => !!ls.get(UIT, false);

  function onderdeel() {
    const delen = location.pathname.split('/').filter(Boolean);
    const map = delen.length >= 2 ? delen[delen.length - 2] : '';
    if (!map || map === 'www' || map === 'web' || /^w2-apps/i.test(map) || !/^[a-z0-9-]{1,24}$/.test(map)) return 'start';
    return map;
  }
  function staat() {
    const s = ls.get(KEY, null) || {};
    if (!/^[a-z0-9]{16}$/.test(s.id || '')) {
      const sp = ls.get('w2-speler', null);
      s.id = sp && /^[a-z0-9]{16}$/.test(sp.id || '') ? sp.id : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
    }
    s.dagen = s.dagen || {}; s.gestuurd = s.gestuurd || {};
    return s;
  }
  function tel(wat) {
    if (uit()) return;
    const s = staat(), d = vandaag(), x = s.dagen[d] = s.dagen[d] || { b: 0, d: {}, s: {} };
    if (wat === 'bezoek') x.b++;
    else (SPELLEN.includes(wat) ? x.s : x.d)[wat] = ((SPELLEN.includes(wat) ? x.s : x.d)[wat] || 0) + 1;
    Object.keys(s.dagen).sort().slice(0, -8).forEach(k => { delete s.dagen[k]; delete s.gestuurd[k]; });
    ls.set(KEY, s);
  }
  async function stuur(nu) {
    if (uit() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
    if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) return;   // tests en lokaal proberen: niets versturen
    const s = staat();
    if (!nu && Date.now() - (s.laatst || 0) < 3 * 3600e3) return;
    const dagen = {};
    for (const [d, v] of Object.entries(s.dagen)) if (s.gestuurd[d] !== JSON.stringify(v)) dagen[d] = v;
    if (!Object.keys(dagen).length) return;
    const sp = ls.get('w2-speler', null), ai = ls.get('w2d-voorraad-ai', null);
    const code = ai && /^\s*w2ai\s*[:/\s]\s*[a-z0-9-]+\s*[:/\s]\s*([a-z0-9-]{6,48})\s*$/i.exec(String(ai.code || ''));
    let v = '';
    try { v = String((window.W2 && W2.update && W2.update.info().build) || ''); } catch (e) { /* geen app-versie bekend: leeg laten */ }
    const p = window.W2 && W2.inApp ? 'android' : /iPhone|iPad/.test(navigator.userAgent) ? 'iphone' : 'web';
    s.laatst = Date.now(); ls.set(KEY, s);
    try {
      const r = await fetch(URL_STAT, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: s.id, naam: sp && sp.naam || '', c: code ? code[1].toLowerCase() : '', p, v, dagen }) });
      if (r.ok) { const t = staat(); for (const [d, x] of Object.entries(dagen)) t.gestuurd[d] = JSON.stringify(x); t.laatst = Date.now(); ls.set(KEY, t); }
    } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'gebruik versturen'); }   // geen internet: de volgende keer opnieuw
  }

  try {
    if (location.protocol !== 'file:' || window.W2 && W2.inApp) {
      let nieuw = false;
      try { nieuw = !sessionStorage.getItem(SESSIE); sessionStorage.setItem(SESSIE, '1'); } catch (e) { W2.stil(e, 'opslaan'); }
      if (nieuw) tel('bezoek');
      tel(onderdeel());
      // terug na een half uur weg = nieuw bezoek
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) ls.set(WEG, Date.now());
        else if (Date.now() - (ls.get(WEG, 0) || 0) > 30 * 60e3 && ls.get(WEG, 0)) { tel('bezoek'); ls.set(WEG, 0); stuur(); }
      });
      setTimeout(() => stuur(), 4000);
    }
  } catch (e) { /* tellen mag nooit iets breken */ }

  window.W2Stat = { SPELLEN, tel, stuur, uit, zet: aan => { ls.set(UIT, !aan); if (!aan) localStorage.removeItem(KEY); }, onderdeel };
})();

// ---------------------------------------------------------------- eigen kasteel (V7)
// Alleen jij mag jouw kasteel, punten en scores wijzigen. Elk apparaat logt anoniem in bij Firebase
// (geen naam, geen mail) en koppelt die inlog aan jouw speler met een geheime sleutel die alleen op
// jouw apparaten staat (in 'w2-speler', gaat mee met reservekopie en snelkoppeling).
// Zolang API_KEY leeg is, of Firebase de anonieme inlog nog niet aan heeft, blijft alles werken zoals
// vroeger: de regels laten een speler die nog niet geclaimd is gewoon door.
(function () {
  'use strict';
  const API_KEY = '';   // Firebase › Projectinstellingen › Web API-sleutel (Wouter)
  const DB = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const KEY = 'w2-eigen', SP = 'w2-speler';
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { W2.stil(e, 'opslaan'); } } };
  const willekeurig = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  const aan = () => !!API_KEY && typeof fetch === 'function' && !(location.protocol === 'file:' && !(window.W2 && W2.inApp));
  let bezig = null, mislukt = 0;

  function sleutel() {
    const s = ls.get(SP, null);
    if (!s || !/^[a-z0-9]{16}$/.test(s.id || '')) return null;
    if (!/^[a-z0-9]{24,64}$/.test(s.sl || '')) {
      s.sl = willekeurig(32); ls.set(SP, s);
      const terug = ls.get(SP, null);   // niet bewaard (opslag vol)? Dan past de claim later niet meer: liever niet claimen
      if (!terug || terug.sl !== s.sl) return null;
    }
    return { pid: s.id, sl: s.sl };
  }
  async function inlog() {
    const e = ls.get(KEY, null) || {};
    if (e.tok && e.tot > Date.now() + 60e3) return e;
    let r, j;
    if (e.ref) {
      r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + API_KEY, { method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(e.ref) });
      if (r.ok) { j = await r.json(); Object.assign(e, { tok: j.id_token, ref: j.refresh_token, uid: j.user_id, tot: Date.now() + (+j.expires_in || 3600) * 1000 }); ls.set(KEY, e); return e; }
    }
    r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + API_KEY, { method: 'POST',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
    if (!r.ok) throw new Error('inlog ' + r.status);
    j = await r.json();
    const n = { tok: j.idToken, ref: j.refreshToken, uid: j.localId, tot: Date.now() + (+j.expiresIn || 3600) * 1000, eig: {} };
    ls.set(KEY, n); return n;
  }
  async function claim(e, k) {
    const q = '.json?auth=' + encodeURIComponent(e.tok), put = (p, v) => fetch(String(window.W2_SAMEN_URL || DB).replace(/\/+$/, '') + p + q, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) });
    await put('/eig/' + k.pid + '/s', k.sl);                       // mag mislukken: dan was hij al geclaimd
    const r = await put('/eig/' + k.pid + '/u/' + e.uid, k.sl);   // dit apparaat erbij (kan alleen met de juiste sleutel)
    if (!r.ok && r.status !== 401 && r.status !== 403) throw new Error('claim ' + r.status);
    e.eig = e.eig || {}; e.eig[k.pid] = r.ok ? 1 : -1;
    e.eigT = e.eigT || {}; e.eigT[k.pid] = Date.now();
    ls.set(KEY, e);
  }
  // Geclaimd op een ander toestel (-1): af en toe opnieuw proberen, want Wouter kan de claim vrijgeven.
  const opnieuw = (e, pid) => !e.eig || !e.eig[pid] || (e.eig[pid] === -1 && Date.now() - ((e.eigT || {})[pid] || 0) > 6 * 3600e3);
  let gemeld = false;
  function meldAndereClaim() {
    if (gemeld) return;
    gemeld = true;
    const tekst = 'Je kasteel is op een ander toestel geclaimd. Vraag Wouter om het vrij te geven.';
    try { window.UI && UI.toast ? UI.toast(tekst, 7000) : (window.W2 && W2.stil && W2.stil(new Error(tekst), 'kasteel claimen')); } catch (x) { /* melding tonen kan niet: niet erg */ }
  }
  /** '?auth=…' om achter een schrijfadres te zetten, of '' (overgangstijd, of geen verbinding met de inlog). */
  async function q() {
    if (!aan() || mislukt > 2) return '';
    const k = sleutel();
    if (!k) return '';
    try {
      if (!bezig) bezig = (async () => { const e = await inlog(); if (opnieuw(e, k.pid)) await claim(e, k); return e; })().finally(() => { bezig = null; });
      const e = await bezig;
      if (e.eig && e.eig[k.pid] === -1) { meldAndereClaim(); return ''; }   // met deze inlog lukt schrijven toch niet
      return '?auth=' + encodeURIComponent(e.tok);
    } catch (x) { mislukt++; return ''; }
  }
  /** Plakt de inlog achter een adres dat al op .json eindigt. */
  async function url(u) { const a = await q(); return a ? u + (u.includes('?') ? '&' + a.slice(1) : a) : u; }
  const basis = () => String(window.W2_SAMEN_URL || DB).replace(/\/+$/, '');
  const PID = /^[a-z0-9]{16}$/;
  // Spellen van de Retrokelder; gelijk aan /kas/arc in tools/firebase/regels.json (een test bewaakt dat).
  const KELDER = /^(python|blokken|ruimtevloot|tonnen|kaas|muur|eend|rotsen)$/;
  /** Beheer: iets weghalen dat alleen een beheerder mag weghalen (uid onder /beheer in de database). */
  async function beheerWeg(pad, wat) {
    if (!aan()) throw new Error('De inlog staat nog uit: de Web API-sleutel is nog niet ingevuld.');
    const e = await inlog();
    const r = await fetch(basis() + pad + '.json?auth=' + encodeURIComponent(e.tok), { method: 'DELETE' });
    if (r.status === 401 || r.status === 403) throw new Error('Dit toestel is geen beheerder. Zet je inlog-id onder /beheer in de database.');
    if (!r.ok) throw new Error(wat + ' lukte niet (' + r.status + ').');
    return true;
  }
  /** Beheer: de claim van een speler weghalen. */
  async function vrijgeven(pid) {
    if (!PID.test(String(pid || ''))) throw new Error('Een speler-id is 16 kleine letters en cijfers.');
    return beheerWeg('/eig/' + pid, 'Vrijgeven');
  }
  /** Beheer: een Kelderrecord uit de Retrokelder weghalen (bv. een nep-record). */
  async function recordWeg(spel, pid) {
    if (!KELDER.test(String(spel || ''))) throw new Error('Onbekend spel van de Retrokelder.');
    if (!PID.test(String(pid || ''))) throw new Error('Een speler-id is 16 kleine letters en cijfers.');
    return beheerWeg('/kas/arc/' + spel + '/' + pid, 'Weghalen');
  }
  /** De records van één spel uit /kas/arc (wat anderen erin zetten: alleen wat klopt). */
  function recordsVan(spel, rij) {
    if (!KELDER.test(spel) || !rij || typeof rij !== 'object') return [];
    return Object.entries(rij).filter(([pid, x]) => PID.test(pid) && x && typeof x.s === 'number')
      .map(([pid, x]) => ({ spel, pid, n: String(x.n || '').slice(0, 20), s: x.s }));
  }
  /** Beheer: alle Kelderrecords, hoogste eerst: [{ spel, pid, n, s }]. Namen komen van anderen: esc() bij tonen. */
  async function kelderrecords() {
    const r = await fetch(basis() + '/kas/arc.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('Kelderrecords ophalen lukte niet (' + r.status + ').');
    const data = (await r.json()) || {};
    return Object.entries(data).flatMap(([spel, rij]) => recordsVan(spel, rij)).sort((a, b) => a.spel.localeCompare(b.spel) || b.s - a.s);
  }
  /** Beheer: de inlog-id (uid) van dit toestel, om onder /beheer te zetten. */
  async function mijnUid() { if (!aan()) return ''; const e = await inlog(); return e.uid || ''; }
  window.W2Eigen = { q, url, aan, sleutel, vrijgeven, recordWeg, kelderrecords, mijnUid, API_KEY, KELDER };
})();
