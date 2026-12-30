/* W2 Apps — potjes tegen de computer: kasteelpunten en je winstreeks (december 2026).

   Elk spel met een computer-tegenstander meldt aan het eind van een potje de uitslag:
     W2Potje.klaar(spel, uitslag, { moeilijk, id })   uitslag: 'w' gewonnen, 'v' verloren, 'g' gelijk, 'o' opgegeven
   (id optioneel: hetzelfde potje twee keer melden telt één keer; W2Potje.nieuwId() maakt er een).
   Sinds 24 december 2026 doen ook de andere spellen mee: Snakemunch en High Pressure melden elk gehaald level als 'w',
   de partyspellen een afgerond potje als 'g' (dan betekent het gewoon "gespeeld": +1, geen winstbonus) of, als ieder op
   zijn eigen telefoon speelt en de telefoon de winnaar kent, als 'w' of 'v'.

   Kasteelpunten (gerekend in kasteel/wereld.js, pcPunten): per dag +1 voor de eerste 5 gespeelde potjes, en +3 voor
   de eerste 10 gewonnen potjes (op het moeilijkste niveau +6).
   Winstreeks: gewonnen potjes op rij per spel. Verlies en opgeven breken de reeks; een gelijkspel niet (dat telt niet mee).
   Spellen waarin het om ver komen gaat (levels, golven) en de partyspellen hebben geen winstreeks: ZONDER_REEKS. Punten geven ze wel.

   In de database (voor iedereen te lezen, net als de rest van /kas):
     /kas/pc/<speler-id>/<id> = { s: spel, d: datum, u: uitslag, m: 1 (moeilijk), n: je naam, t }
   Zonder speler (naam + avatar) of zonder internet blijft de uitslag op de telefoon staan en gaat hij later mee.

   Op de telefoon: W2Potje.reeks(spel) → { nu, best }, W2Potje.regel(spel) → HTML voor het startscherm van het spel,
   W2Potje.ranglijst(spel) → [{ naam, best, nu, ik }], W2Potje.toon(spel) opent de ranglijst.
   In node (tests): module.exports = { maak, PC, reeksUit, puntenVanDag }. */
(function (root) {
  'use strict';
  const DEFAULT_URL = 'https://w2-samen-default-rtdb.europe-west1.firebasedatabase.app';
  const QKEY = 'w2-potjes', SKEY = 'w2-speler';
  // Zelfde getallen als W2Kasteel.PC (een test bewaakt dat).
  const PC = { gespeeld: 1, gespeeldPerDag: 5, winst: 3, winstPerDag: 10, moeilijk: 2 };
  // Zelfde lijst als W2Kasteel.ZONDER_REEKS (een test bewaakt dat).
  // Ook de partyspellen: daar speel je niet tegen de computer en is een reeks onzin.
  const ZONDER_REEKS = ['kroonrijk', 'bolwerk', 'kogels', 'legioen', 'molrat', 'slangen', 'pressure',
    'explosie', 'infiltrant', 'legtuit', 'tekenen', 'weerwolven', 'vingerspel', 'vrijetrap', 'kleurboek', 'mokum', 'ontsnap', 'pubquiz', 'duel'];
  // Hier speel je alleen, zonder tegenstander: dan heet de reeks "Op rij gewonnen".
  const ALLEEN = ['sudoku', 'mijnenveger', 'patience', 'spider', 'freecell', 'tripeaks', 'rovers', 'moordoku'];
  const reeksNaam = spel => (ALLEEN.includes(spel) ? 'Op rij gewonnen' : 'Winstreeks tegen de computer');
  const UIT = { w: 'gewonnen', v: 'verloren', g: 'gelijk', o: 'opgegeven' };
  const NAMEN = { backgammon: 'Backgammon', schaken: 'Schaken', halma: 'Chinees dammen', woordbord: 'Woordbord', kronkel: 'Kronkel',
    tegelrummy: 'Tegelrummy', klaverjassen: 'Klaverjassen', dammen: 'Dammen', zeeslag: 'Zeeslag', dampoe: 'Dampoe Wars', vijfworp: 'Vijfworp', barricade: 'Barricade', pesten: 'Pesten',
    kudde: 'Eenhoornkudde', werelden: 'Verloren Werelden', tegeltje: 'Tegeltje', slagveld: 'Slagveld', biljart: 'Biljart', mijnenveger: 'Mijnenveger',
    patience: 'Patience', sudoku: 'Sudoku', moordoku: 'Moordoku', molrat: 'Mollenoorlog', legioen: 'Legioen', bolwerk: 'Bolwerk', hofkaarten: 'Aetherium', kroonrijk: 'Kroonrijk', spider: 'Spider', freecell: 'FreeCell', tripeaks: 'TriPeaks', rovers: 'Veertig Rovers', raadhit: 'Raad de hit', jaarband: 'Jaarband', radio: 'Radio', kogels: 'Kroonkogels',
    slangen: 'Snakemunch', pressure: 'High Pressure', explosie: 'Explosie', infiltrant: 'Infiltrant', legtuit: "Leg 't Uit", tekenen: 'Teken & Raad',
    weerwolven: 'Weerwolven der Royalen', vingerspel: 'Vingerspel', vrijetrap: 'Vrije Trap', kleurboek: 'Eenhoorn kleurboek', mokum: 'Mokum bij Nacht', ontsnap: 'Ontsnap uit het kasteel', pubquiz: 'Pubquiz', duel: 'Arcadeduel' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');
  const datum = t => { const d = new Date(t); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const SPEL_OK = s => /^[a-z]{3,16}$/.test(String(s || ''));

  /** Reeks uit een lijst uitslagen [{u, t}] (volgorde maakt niet uit): { nu, best }. */
  function reeksUit(lijst) {
    let nu = 0, best = 0;
    for (const x of lijst.slice().sort((a, b) => (+a.t || 0) - (+b.t || 0))) {
      if (x && x.u === 'w') { nu++; if (nu > best) best = nu; } else if (!x || x.u !== 'g') nu = 0;
    }
    return { nu, best };
  }
  /** Punten van één dag: lijst = alle uitslagen van die dag [{u, m, t}] (alle spellen samen). */
  function puntenVanDag(lijst) {
    const l = lijst.slice().sort((a, b) => (+a.t || 0) - (+b.t || 0));
    let p = 0, w = 0;
    l.forEach((x, i) => {
      if (i < PC.gespeeldPerDag) p += PC.gespeeld;
      if (x.u === 'w' && w < PC.winstPerDag) { w++; p += PC.winst * (x.m ? PC.moeilijk : 1); }
    });
    return p;
  }

  function localOpslag() {
    return {
      get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e, 'opslaan'); } }
    };
  }
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const nieuwId = () => { let s = ''; for (let i = 0; i < 14; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; return s; };

  function maak(env) {
    env = env || {};
    const O = env.opslag || localOpslag();
    const url = () => String(env.url || root.W2_SAMEN_URL || DEFAULT_URL).replace(/\/+$/, '');
    const F = (...a) => (env.fetch || root.fetch.bind(root))(...a);
    const nu = () => (env.nu ? env.nu() : Date.now());
    function speler() {
      const s = O.get(SKEY, null);
      return s && /^[a-z0-9]{16}$/.test(s.id || '') && String(s.naam || '').trim().length >= 2 ? { id: s.id, naam: String(s.naam).trim().slice(0, 20) } : null;
    }
    // { lijst: [{ id, s, d, u, m, t, gemeld }], ids: { meld-id: 1 } } (alleen de laatste 400 bewaren)
    const staat = () => { const q = O.get(QKEY, null); return q && Array.isArray(q.lijst) ? q : { lijst: [], ids: {} }; };

    /** Een potje is klaar. Geeft { nieuw, punten, reeks: { nu, best } }. */
    /** Is dit potje (zelfde id) al eens gemeld? Zo niet: onthouden. */
    function alGemeld(q, spel, opts) {
      if (!opts.id) return false;
      const k = spel + ':' + String(opts.id).slice(0, 60);
      if (q.ids[k]) return true;
      q.ids[k] = 1;
      return false;
    }
    /** Oude, al verstuurde uitslagen vergeten (de beste reeks per spel blijft in best) en oude meld-ids opruimen. */
    function opruimen(q) {
      if (q.lijst.length > 400) {
        q.best = q.best || {};
        for (const [s, r] of Object.entries(reeksPerSpel(q.lijst))) q.best[s] = Math.max(q.best[s] || 0, r.best);
        q.lijst = q.lijst.filter((y, i) => !y.gemeld || i >= q.lijst.length - 300);
      }
      const ids = Object.keys(q.ids); if (ids.length > 300) ids.slice(0, ids.length - 200).forEach(k => { delete q.ids[k]; });
    }
    function klaar(spel, u, opts) {
      opts = opts || {};
      if (!SPEL_OK(spel) || !UIT[u]) return { nieuw: false, punten: 0, reeks: reeks(spel) };
      const q = staat();
      q.ids = q.ids || {};
      if (alGemeld(q, spel, opts)) return { nieuw: false, punten: 0, reeks: reeks(spel) };
      const t = nu(), d = datum(t);
      const vandaag = q.lijst.filter(x => x.d === d);
      const voor = puntenVanDag(vandaag);
      const x = { id: nieuwId(), s: spel, d, u, t, gemeld: false };
      if (opts.moeilijk) x.m = 1;
      q.lijst.push(x);
      opruimen(q);
      O.set(QKEY, q);
      const punten = puntenVanDag(vandaag.concat([x])) - voor;
      const r = reeks(spel);
      if (env.melding !== false) melding(spel, u, punten, r);
      inhalen().catch(() => {});
      return { nieuw: true, punten, reeks: r };
    }
    function reeksPerSpel(lijst) {
      const per = {};
      for (const x of lijst) (per[x.s] = per[x.s] || []).push(x);
      const uit = {};
      for (const [s, l] of Object.entries(per)) uit[s] = reeksUit(l);
      return uit;
    }
    /** Je reeks in dit spel (van deze telefoon): { nu, best }. */
    function reeks(spel) {
      const q = staat();
      const r = reeksUit(q.lijst.filter(x => x.s === spel));
      return { nu: r.nu, best: Math.max(r.best, (q.best || {})[spel] || 0) };
    }

    function reeksTekst(u, r) {
      if (u === 'g') return '';   // gelijk (of gewoon gespeeld): de reeks blijft staan
      if (u === 'w') return r.nu >= 2 ? '🔥 ' + r.nu + ' op rij' + (r.nu === r.best && r.nu >= 3 ? ', record!' : '') : '🔥 Reeks: 1';
      return r.best >= 2 ? 'Reeks voorbij (record ' + r.best + ')' : '';
    }
    function melding(spel, u, punten, r) {
      const delen = [ZONDER_REEKS.includes(spel) ? '' : reeksTekst(u, r)].filter(Boolean);
      if (punten > 0 && speler()) delen.push('+' + punten + (punten === 1 ? ' kasteelpunt' : ' kasteelpunten') + ' 🏰');
      if (!delen.length) return;
      const tekst = delen.join(' · ');
      if (typeof env.melding === 'function') return env.melding(tekst);
      toast(tekst);
    }

    /** Staat deze uitslag al in de database? (null = niet te zeggen, geen verbinding) */
    async function staatEr(p) {
      try { const g = await F(p, { cache: 'no-store' }); return g.ok ? !!(await g.json()) : false; } catch (e) { return null; }
    }
    /** Een uitslag bijwerken in de nieuwste stand op de telefoon: er kan intussen een potje bij gekomen zijn. */
    function noteer(id, wat) {
      const q = staat(), x = q.lijst.find(y => y.id === id);
      if (x) { Object.assign(x, wat); O.set(QKEY, q); }
    }
    /** Eén uitslag versturen: 'ok', 'offline', of 'anders' (dan stond hij er al, of de database wil hem niet). */
    async function stuurUitslag(ik, x) {
      const p = url() + '/kas/pc/' + ik.id + '/' + x.id + '.json';
      // Eerder geprobeerd zonder antwoord (pagina dicht, verbinding weg)? Dan kan hij er al staan: eerst kijken.
      if (x.poging) {
        const er = await staatEr(p);
        if (er === null) return 'offline';
        if (er) { noteer(x.id, { gemeld: true }); return 'anders'; }
      } else noteer(x.id, { poging: 1 });
      const body = { s: x.s, d: x.d, u: x.u, n: ik.naam, t: { '.sv': 'timestamp' } };
      if (x.m) body.m = 1;
      let r;
      try { r = await F((root.W2Eigen && !env.url ? await root.W2Eigen.url(p) : p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
      catch (e) { return 'offline'; }
      if (r.ok) { noteer(x.id, { gemeld: true }); return 'ok'; }
      if (await staatEr(p)) noteer(x.id, { gemeld: true });
      return 'anders';
    }
    async function verstuur() {
      const ik = speler(), gehad = new Set();
      let verstuurd = 0;
      for (;;) {   // steeds de nieuwste stand: een potje dat er onderweg bij komt gaat meteen mee
        const x = staat().lijst.find(y => !y.gemeld && !gehad.has(y.id));
        if (!x) return { verstuurd, speler: true };
        gehad.add(x.id);
        const uit = await stuurUitslag(ik, x);
        if (uit === 'offline') return { verstuurd, offline: true, speler: true };
        if (uit === 'ok') verstuurd++;
      }
    }
    /** Wat nog niet in de database staat alsnog versturen (nooit twee keer tegelijk). */
    let bezig = null;
    function inhalen() {
      if (!speler()) return Promise.resolve({ verstuurd: 0, speler: false });
      if (!bezig) bezig = verstuur().finally(() => { bezig = null; });
      return bezig;
    }
    const aantalWacht = () => staat().lijst.filter(x => !x.gemeld).length;

    /** Ranglijst van één spel uit de database: [{ pid, naam, best, nu, ik }], langste reeks eerst. */
    async function ranglijst(spel) {
      let alles = null;
      try { const r = await F(url() + '/kas/pc.json', { cache: 'no-store' }); if (r.ok) alles = await r.json(); } catch (e) { stil(e, 'gegevens'); }
      const ik = speler();
      const uit = rangUit(alles || {}, spel, ik && ik.id);
      // eigen uitslagen die nog niet verstuurd zijn ook meetellen
      if (ik) {
        const mijn = uit.find(x => x.pid === ik.id), r = reeks(spel);
        if (mijn) { mijn.best = Math.max(mijn.best, r.best); mijn.nu = r.nu; }
        else if (r.best) uit.push({ pid: ik.id, naam: ik.naam, best: r.best, nu: r.nu, ik: true });
        uit.sort((a, b) => b.best - a.best || b.nu - a.nu || (a.naam < b.naam ? -1 : 1));
      }
      return uit;
    }
    return { klaar, reeks, inhalen, aantalWacht, ranglijst, PC };
  }

  /** Ranglijst uit /kas/pc (wat anderen erin zetten: voorzichtig lezen). */
  function rangUit(alles, spel, ikId) {
    const uit = [];
    for (const [pid, rij] of Object.entries(alles || {})) {
      if (!/^[a-z0-9]{16}$/.test(pid) || !rij || typeof rij !== 'object') continue;
      const l = Object.values(rij).filter(x => x && x.s === spel && UIT[x.u]);
      if (!l.length) continue;
      const r = reeksUit(l);
      if (!r.best) continue;
      const naam = String(l.slice().sort((a, b) => (+b.t || 0) - (+a.t || 0))[0].n || '?').replace(/[<>"'`&\\]/g, '').slice(0, 20) || '?';
      uit.push({ pid, naam, best: r.best, nu: r.nu, ik: pid === ikId });
    }
    return uit.sort((a, b) => b.best - a.best || b.nu - a.nu || (a.naam < b.naam ? -1 : 1));
  }

  // ---------------------------------------------------------------- op de pagina
  function css() {
    if (!root.document || root.document.getElementById('w2potje-css')) return;
    const s = root.document.createElement('style'); s.id = 'w2potje-css';
    s.textContent = `.w2p-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:rgba(20,20,28,.94);color:#fff;font:600 15px/1.3 system-ui,sans-serif;padding:11px 16px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:88vw;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s}
.w2p-toast.on{opacity:1}
.w2p-regel{display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap;font-size:14px;opacity:.9;margin:6px 0}
.w2p-regel button{font:inherit;font-weight:700;border:1px solid currentColor;background:transparent;color:inherit;border-radius:999px;padding:5px 12px;cursor:pointer;opacity:.85}
.w2p-blad{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.w2p-blad>div{background:#1d1d26;color:#f3f3f7;width:min(520px,100%);max-height:80vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));font:15px/1.4 system-ui,sans-serif}
.w2p-blad h3{margin:0 0 4px;font-size:20px}.w2p-blad p{margin:0 0 12px;opacity:.75;font-size:14px}
.w2p-rij{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid rgba(255,255,255,.08)}
.w2p-rij.ik{background:rgba(255,210,63,.12);border-radius:10px}
.w2p-rij b{flex:1}.w2p-rij span{opacity:.7;font-size:13px}.w2p-rij i{font-style:normal;font-weight:800;font-size:18px;min-width:34px;text-align:right}
.w2p-blad button.dicht{margin-top:14px;width:100%;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:700;background:#ffd23f;color:#211;cursor:pointer}`;
    root.document.head.appendChild(s);
  }
  let toastT = 0;
  function toast(tekst) {
    if (!root.document || !root.document.body) return;
    css();
    let el = root.document.querySelector('.w2p-toast');
    if (!el) { el = root.document.createElement('div'); el.className = 'w2p-toast'; el.setAttribute('role', 'status'); root.document.body.appendChild(el); }
    // even na de eigen uitslag van het spel, zodat die eerst in beeld is
    setTimeout(() => {
      el.textContent = tekst; el.classList.add('on');
      clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200);
    }, 900);
  }

  const api = { maak, PC, ZONDER_REEKS, ALLEEN, reeksNaam, reeksUit, puntenVanDag, rangUit, NAMEN, nieuwId };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    const m = maak({}); m.NAMEN = NAMEN;
    /** Regel voor het startscherm van een spel: je reeks tegen de computer en een knop naar de ranglijst. */
    m.regel = function (spel) {
      if (ZONDER_REEKS.includes(spel)) return '';
      css();                                  // anders is de knop kaal tot de eerste melding
      const r = m.reeks(spel);
      return `<div class="w2p-regel"><span>🔥 ${reeksNaam(spel)}: <b>${r.nu}</b>${r.best ? ' · record ' + r.best : ''}</span><button type="button" onclick="W2Potje.toon('${esc(spel)}')">Ranglijst</button></div>`;
    };
    m.toon = async function (spel) {
      css();
      const blad = root.document.createElement('div'); blad.className = 'w2p-blad';
      const naam = NAMEN[spel] || spel;
      blad.innerHTML = `<div role="dialog" aria-label="Ranglijst winstreeks"><h3>🔥 ${ALLEEN.includes(spel) ? 'Meeste op rij gewonnen' : 'Langste winstreeks'} · ${esc(naam)}</h3><p>${ALLEEN.includes(spel) ? 'Gewonnen potjes op rij. Verlies of opgeven breekt de reeks.' : 'Gewonnen potjes op rij tegen de computer. Verlies of opgeven breekt de reeks, een gelijkspel niet.'}</p><div class="w2p-lijst">Laden…</div><button class="dicht" type="button">Sluiten</button></div>`;
      const weg = () => blad.remove();
      blad.addEventListener('click', e => { if (e.target === blad || e.target.closest('button.dicht')) weg(); });
      root.document.body.appendChild(blad);
      const l = await m.ranglijst(spel);
      const plek = n => ['🥇', '🥈', '🥉'][n] || (n + 1) + '.';
      blad.querySelector('.w2p-lijst').innerHTML = l.length
        ? l.slice(0, 25).map((x, n) => `<div class="w2p-rij ${x.ik ? 'ik' : ''}"><span>${plek(n)}</span><b>${esc(x.naam)}</b><span>nu ${x.nu}</span><i>${x.best}</i></div>`).join('')
        : `<p>Nog niemand. Win een potje${ALLEEN.includes(spel) ? '' : ' tegen de computer'} en je staat erop.</p>`;
    };
    /** Nieuwe id voor een potje (14 tekens a-z0-9), voor spellen die er zelf geen hebben. */
    m.nieuwId = nieuwId;
    root.W2Potje = m;
    if (root.addEventListener) root.addEventListener('online', () => { m.inhalen().catch(() => {}); });
    setTimeout(() => { if (m.aantalWacht()) m.inhalen().catch(() => {}); }, 3000);
  }
})(typeof window !== 'undefined' ? window : globalThis);
