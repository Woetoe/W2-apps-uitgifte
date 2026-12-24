/* W2 Apps — Gereedschap: rekenwerk van judoklok, toernooi, scoreblad, klussen, datums, prijzen en stemapparaat, zonder scherm (tests/rekenmeer.test.js). */
(function (root) {
  'use strict';
  const kopie = x => JSON.parse(JSON.stringify(x));

  // ================================================================ judoklok (regels van de IJF vanaf 2025: yuko is terug, houdgreep 5 / 10 / 20 seconden)
  const HOUD = { yuko: 5000, waza: 10000, ippon: 20000 };
  const kant = () => ({ ippon: 0, waza: 0, yuko: 0, shido: 0 });
  /** min = wedstrijdtijd; golden = verder in golden score bij gelijke stand; yuko = telt de yuko mee (bij dan-examens soms niet). */
  const judo = (min, golden, yuko) => ({ ms: min * 60000, golden, yuko, k: [kant(), kant()], al: 0, sinds: 0, gs: false, houd: null, uit: null });
  const judoTijd = (j, nu) => j.al + (j.sinds ? nu - j.sinds : 0);
  const houdTijd = (j, nu) => (j.houd ? j.houd.al + (j.houd.sinds ? nu - j.houd.sinds : 0) : 0);
  /** Wie staat voor op scores? 0, 1 of -1 (gelijk). */
  function judoVoor(j) { const [a, b] = j.k; for (const s of ['ippon', 'waza', 'yuko']) if (a[s] !== b[s]) return a[s] > b[s] ? 0 : 1; return -1; }
  function stopKlok(j, nu) { j.al = judoTijd(j, nu); j.sinds = 0; if (j.houd) { j.houd.al = houdTijd(j, nu); j.houd.sinds = 0; } }
  function einde(j, w, hoe, nu) { stopKlok(j, nu); j.houd = null; j.uit = { w, hoe }; return j; }
  /** Matte en hajime. */
  function judoKlok(oud, nu) { const j = kopie(oud); if (j.uit) return oud; if (j.sinds) { stopKlok(j, nu); j.houd = null; } else j.sinds = nu; return j; }
  /** Score of straf erbij (d = 1) of eraf (d = -1) voor kant i. */
  function judoScore(oud, i, wat, d, nu) {
    if (oud.uit) return oud; const j = kopie(oud), k = j.k[i]; k[wat] = Math.max(0, k[wat] + d); if (d < 0) return j;
    if (k.shido > 2) return einde(j, 1 - i, 'Drie shido: hansoku-make', nu);
    if (k.ippon) return einde(j, i, 'Ippon', nu);
    if (k.waza > 1) return einde(j, i, 'Waza-ari awasete ippon', nu);
    if (j.gs && wat !== 'shido' && !j.houd) return einde(j, i, 'Golden score', nu);
    return j;
  }
  /** Osaekomi voor kant i, of toketa (nog een keer): dan telt wat er stond. */
  function judoHoud(oud, i, nu) {
    if (oud.uit) return oud; const j = kopie(oud);
    if (!j.houd) { if (!j.sinds) j.sinds = nu; j.houd = { i, al: 0, sinds: nu }; return j; }
    if (j.houd.i !== i) { j.houd.i = i; return j; }   // verkeerde kant aangetikt: de tijd loopt door
    const t = houdTijd(j, nu); j.houd = null;
    const wat = t >= HOUD.ippon ? 'ippon' : t >= HOUD.waza ? 'waza' : t >= HOUD.yuko && j.yuko ? 'yuko' : '';
    return judoKijk(wat ? judoScore(j, i, wat, 1, nu) : j, nu);
  }
  /** Is er intussen iets afgelopen: de houdgreep, de tijd? */
  function judoKijk(oud, nu) {
    if (oud.uit || !oud.sinds) return oud;
    if (oud.houd) {
      const i = oud.houd.i, t = houdTijd(oud, nu);
      if (t >= HOUD.ippon || (t >= HOUD.waza && oud.k[i].waza > 0) || (oud.gs && t >= (oud.yuko ? HOUD.yuko : HOUD.waza))) return judoHoud(oud, i, nu);
      return oud;   // een lopende houdgreep mag uitlopen, ook als de tijd om is
    }
    if (oud.gs || judoTijd(oud, nu) < oud.ms) return oud;
    const j = kopie(oud), w = judoVoor(j);
    if (w >= 0) return einde(j, w, 'Op punten', nu);
    if (!j.golden) return einde(j, -1, 'Gelijk', nu);
    stopKlok(j, nu); j.gs = true; j.al = 0; return j;
  }

  // ================================================================ toernooi
  /** Halve competitie: iedereen één keer tegen iedereen, per ronde speelt niemand twee keer. Geeft rondes met [a, b]. */
  function poule(n) {
    const l = Array.from({ length: n + n % 2 }, (_, i) => (i < n ? i : -1)), uit = [];
    for (let r = 0; r < l.length - 1; r++) {
      const ronde = []; for (let i = 0; i < l.length / 2; i++) { const a = l[i], b = l[l.length - 1 - i]; if (a >= 0 && b >= 0) ronde.push((r + (i ? 0 : 1)) % 2 && !i ? [b, a] : [a, b]); }
      uit.push(ronde); l.splice(1, 0, l.pop());
    }
    return uit;
  }
  /** Ranglijst. w = {'a-b': [punten a, punten b]}. win = punten voor een zege. */
  function ranglijst(n, w, win) {
    const s = Array.from({ length: n }, (_, i) => ({ i, g: 0, w: 0, l: 0, v: 0, p: 0, voor: 0, tegen: 0 }));
    for (const [k, u] of Object.entries(w)) {
      const [a, b] = k.split('-').map(Number); if (!s[a] || !s[b]) continue;
      [[s[a], u[0], u[1]], [s[b], u[1], u[0]]].forEach(([x, z, t]) => { x.g++; x.voor += z; x.tegen += t; if (z > t) { x.w++; x.p += win; } else if (z < t) x.v++; else { x.l++; x.p++; } });
    }
    const onder = (a, b) => { const u = w[a.i + '-' + b.i], v = w[b.i + '-' + a.i]; return u ? u[1] - u[0] : v ? v[0] - v[1] : 0; };
    return s.sort((a, b) => b.p - a.p || (b.voor - b.tegen) - (a.voor - a.tegen) || b.voor - a.voor || onder(a, b) || a.i - b.i);
  }
  /** Afvalschema. win = {'ronde-nr': 0 | 1}. Vrijlotingen gaan vanzelf door. Geeft rondes met {a, b, w} (nummer, -1 = vrij, null = nog niet bekend). */
  function schema(n, win) {
    let m = 2; while (m < n) m *= 2;
    let volg = [0, 1]; while (volg.length < m) { const k = volg.length * 2; volg = volg.flatMap(x => [x, k - 1 - x]); }   // vrijlotingen eerlijk verdeeld
    let l = volg.map(x => (x < n ? x : -1)); const uit = [];
    for (let r = 0; l.length > 1; r++) {
      const ronde = [];
      for (let i = 0; i < l.length; i += 2) { const a = l[i], b = l[i + 1], k = win[r + '-' + i / 2]; ronde.push({ a, b, w: a === -1 ? b : b === -1 ? a : a == null || b == null || k == null ? null : k ? b : a }); }
      uit.push(ronde); l = ronde.map(x => x.w);
    }
    return uit;
  }
  const rondeNaam = (r, tot) => ['Finale', 'Halve finale', 'Kwartfinale', 'Achtste finale'][tot - 1 - r] || 'Ronde ' + (r + 1);
  /** Verdeel namen eerlijk over k teams. loot(n) = geheel getal onder n. */
  function teams(namen, k, loot) {
    const l = namen.slice(); for (let i = l.length - 1; i > 0; i--) { const j = loot(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    const uit = Array.from({ length: Math.min(k, l.length) }, () => []); l.forEach((x, i) => uit[i % uit.length].push(x)); return uit;
  }

  // ================================================================ klussen
  const omhoog = x => Math.ceil(x - 1e-9);
  const KLUS = {
    verf(v) { const m2 = Math.max(0, v.omtrek * v.hoogte - v.open), l = m2 * v.lagen / v.dekt; return { m2, liter: l }; },
    behang(v) { const baan = v.hoogte + .1, lang = v.patroon ? omhoog(baan / v.patroon) * v.patroon : baan, per = Math.floor(v.lang / lang + 1e-9), banen = omhoog(v.omtrek / v.breed); return { banen, per, rollen: per ? omhoog(banen / per) : 0 }; },
    vloer(v) { const m2 = v.lengte * v.breedte, nodig = m2 * (1 + v.extra / 100); return { m2, nodig, pakken: v.pak ? omhoog(nodig / v.pak) : 0 }; },
    tegels(v) { const m2 = v.lengte * v.breedte, een = (v.tl + v.voeg) * (v.tb + v.voeg) / 10000; return { m2, tegels: omhoog(m2 / een * (1 + v.extra / 100)) }; },
    beton(v) { const m3 = v.lengte * v.breedte * v.dik / 100; return { m3, zakken: omhoog(m3 * 1000 / 12.5) }; }   // een zak van 25 kg geeft ongeveer 12,5 liter
  };

  // ================================================================ datums (altijd hele dagen, in UTC gerekend)
  const DAG = 864e5, dag = s => Date.parse(s + 'T00:00:00Z'), tekst = t => new Date(t).toISOString().slice(0, 10);
  /** maanden erbij; 31 januari + 1 maand = 28 februari. */
  function plusMaand(s, n) { const d = new Date(dag(s)), m = d.getUTCMonth() + n, eind = new Date(Date.UTC(d.getUTCFullYear(), m + 1, 0)).getUTCDate(); return tekst(Date.UTC(d.getUTCFullYear(), m, Math.min(d.getUTCDate(), eind))); }
  const plus = (s, n, wat) => (wat === 'maand' ? plusMaand(s, n) : wat === 'jaar' ? plusMaand(s, n * 12) : tekst(dag(s) + n * (wat === 'week' ? 7 : 1) * DAG));
  function tussen(a, b) {
    let om = false; if (dag(b) < dag(a)) { [a, b] = [b, a]; om = true; }
    const dagen = Math.round((dag(b) - dag(a)) / DAG); let m = 0; while (dag(plusMaand(a, m + 1)) <= dag(b)) m++;
    let werk = 0; for (let t = dag(a); t < dag(b); t += DAG) { const d = new Date(t).getUTCDay(); if (d && d < 6) werk++; }
    return { om, dagen, weken: Math.floor(dagen / 7), rest: dagen % 7, werk, jaar: Math.floor(m / 12), maand: m % 12, dag: Math.round((dag(b) - dag(plusMaand(a, m))) / DAG) };
  }
  function weekNr(s) { const d = new Date(dag(s)), don = dag(s) + (4 - (d.getUTCDay() || 7)) * DAG, j = new Date(don).getUTCFullYear(); return Math.floor((don - Date.UTC(j, 0, 1)) / DAG / 7) + 1; }

  // ================================================================ prijzen
  const PRIJS = {
    korting: (p, pct) => ({ nieuw: p * (1 - pct / 100), af: p * pct / 100 }),
    procent: (van, naar) => (van ? (naar - van) / van * 100 : NaN),
    btwEraf: (p, pct) => ({ zonder: p / (1 + pct / 100), btw: p - p / (1 + pct / 100) }), btwErbij: (p, pct) => ({ met: p * (1 + pct / 100), btw: p * pct / 100 }),
    /** Welke is het voordeligst? l = [{p, n}] → per 1, en hoeveel duurder in procent dan de beste. */
    beste(l) { const e = l.map(x => (x.p > 0 && x.n > 0 ? x.p / x.n : NaN)), min = Math.min(...e.filter(Number.isFinite)); return e.map(x => ({ per: x, meer: (x / min - 1) * 100, beste: x === min })); }
  };

  // ================================================================ stemapparaat
  const NOTEN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  /** midi-nummer → trilling per seconde. */
  const hertz = (nr, a) => (a || 440) * Math.pow(2, (nr - 69) / 12);
  function noot(hz, a) { const x = 69 + 12 * Math.log2(hz / (a || 440)), nr = Math.round(x); return { nr, naam: NOTEN[((nr % 12) + 12) % 12], octaaf: Math.floor(nr / 12) - 1, cent: Math.round((x - nr) * 100) }; }
  /** Hoe hoog klinkt dit? (YIN: het kleinste verschil met zichzelf, een golf verschoven.) 0 = geen duidelijke toon. */
  function toonhoogte(b, sr, min, max) {
    let sterk = 0; for (const v of b) sterk += v * v; if (Math.sqrt(sterk / b.length) < .006) return 0;
    const tot = Math.min(Math.floor(sr / (min || 38)), b.length >> 1), van = Math.floor(sr / (max || 1400)), n = b.length - tot, d = new Float32Array(tot + 1), ruw = new Float64Array(tot + 1); let som = 0; d[0] = 1;
    for (let t = 1; t <= tot; t++) { let q = 0; for (let i = 0; i < n; i++) { const v = b[i] - b[i + t]; q += v * v; } som += q; ruw[t] = q; d[t] = som ? q * t / som : 1; }
    let t = van; while (t < tot && d[t] > .14) t++; if (t >= tot) return 0;
    let best = t; for (let k = t; k <= Math.min(tot, t * 1.2); k++) if (ruw[k] < ruw[best]) best = k;   // het diepste punt van dit dal, niet het eerste kuiltje door ruis
    const w = Math.max(1, Math.round(best / 40)); if (best + w > tot) return sr / best;
    const a = ruw[best - w], c = ruw[best + w], s = a + c - 2 * ruw[best]; return sr / (best + (s ? w * (a - c) / (2 * s) : 0));
  }
  const SNAREN = { gitaar: { naam: 'Gitaar', l: [40, 45, 50, 55, 59, 64] }, ukelele: { naam: 'Ukelele', l: [67, 60, 64, 69] }, bas: { naam: 'Basgitaar', l: [28, 33, 38, 43] }, viool: { naam: 'Viool', l: [55, 62, 69, 76] } };

  const API = { HOUD, judo, judoTijd, houdTijd, judoVoor, judoKlok, judoScore, judoHoud, judoKijk, poule, ranglijst, schema, rondeNaam, teams, KLUS, plus, tussen, weekNr, PRIJS, NOTEN, hertz, noot, toonhoogte, SNAREN };
  root.RekenMeer = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
