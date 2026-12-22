/* W2 Apps — Slagveld (eigen versie van het klassieke verover-de-vlag-bordspel; naam bewust zonder merknaam).
   Klassiek: bord 10×10 met twee meren in het midden, ieder 40 stukken op de eigen vier rijen.
   Snel: bord 8×8 met twee smalle meren, ieder 16 stukken op de eigen drie rijen (lege vakken mogen).

   Regels
   - Om de beurt één stuk één vak recht vooruit, achteruit of opzij (niet schuin, niet in een meer).
   - Verkenner (2): zo ver als hij wil in een rechte lijn over lege vakken, en mag aan het eind meteen aanvallen.
   - Bom en vlag bewegen nooit.
   - Aanvallen: beide stukken worden getoond. Hoogste rang wint; gelijk = allebei weg.
     Spion (1) wint als híj de maarschalk (10) aanvalt. Een bom wint van iedereen behalve de mineur (3).
     Wie de vlag aanvalt, wint het spel.
   - Kun je niets meer bewegen, dan verlies je.
   - Heen-en-weerregel: hetzelfde stuk mag niet meer dan drie keer achter elkaar tussen dezelfde twee vakken heen en weer.
   Veld i = rij * N + kolom. Speler 0 begint onderaan (hoge rijen), speler 1 bovenaan. Speler 0 begint. */
(function (root) {
  'use strict';
  const STUKKEN = {
    M: { naam: 'Maarschalk', rang: 10, waarde: 400 }, G: { naam: 'Generaal', rang: 9, waarde: 300 }, K: { naam: 'Kolonel', rang: 8, waarde: 160 },
    J: { naam: 'Majoor', rang: 7, waarde: 110 }, P: { naam: 'Kapitein', rang: 6, waarde: 75 }, L: { naam: 'Luitenant', rang: 5, waarde: 50 },
    S: { naam: 'Sergeant', rang: 4, waarde: 32 }, N: { naam: 'Mineur', rang: 3, waarde: 70 }, V: { naam: 'Verkenner', rang: 2, waarde: 22 },
    Y: { naam: 'Spion', rang: 1, waarde: 140 }, B: { naam: 'Bom', rang: 0, waarde: 45 }, F: { naam: 'Vlag', rang: 0, waarde: 10000 }
  };
  const VARIANTEN = {
    klassiek: { naam: 'Klassiek', N: 10, rijen: 4, meren: [42, 43, 52, 53, 46, 47, 56, 57], leger: { M: 1, G: 1, K: 2, J: 3, P: 4, L: 4, S: 4, N: 5, V: 8, Y: 1, B: 6, F: 1 } },
    snel: { naam: 'Snel', N: 8, rijen: 3, meren: [26, 34, 29, 37], leger: { M: 1, G: 1, K: 1, P: 1, L: 1, N: 2, V: 4, Y: 1, B: 3, F: 1 } }
  };
  const VOLGORDE = ['M', 'G', 'K', 'J', 'P', 'L', 'S', 'N', 'V', 'Y', 'B', 'F'];
  const legerLijst = v => VOLGORDE.flatMap(t => Array(VARIANTEN[v].leger[t] || 0).fill(t));

  /** Vakken van de opstelling van speler p (in bordvolgorde). */
  function opstelVakken(v, p) {
    const V = VARIANTEN[v], N = V.N, uit = [];
    for (let r = 0; r < V.rijen; r++) for (let c = 0; c < N; c++) uit.push((p === 0 ? N - 1 - r : r) * N + c);
    return uit;
  }
  const voorin = t => t === 'V' || t === 'S' || t === 'L';
  const liefstOf = (l, opties) => (l.length ? l : opties);
  /** Waar een stuk liefst staat: verkenners en sergeanten vooraan, mineurs en spion in het midden/achter. */
  function plekkenVoor(t, opties, r, R, rnd) {
    if (voorin(t) && rnd() < 0.7) return liefstOf(opties.filter(i => r(i) === R - 1), opties);
    if ((t === 'N' || t === 'Y') && rnd() < 0.7) return liefstOf(opties.filter(i => r(i) >= 1 && r(i) < R - 1), opties);
    return opties;
  }
  /** Vlag achteraan, met bommen eromheen; de overige bommen liefst op de achterste twee rijen. */
  function vlagEnBommen(V, o, rnd) {
    const { N, R, vak, vrij, zet, r, c } = o;
    const f = Math.floor(rnd() * N);
    zet(f, 'F');
    const rond = [f + N, c(f) > 0 ? f - 1 : -1, c(f) < N - 1 ? f + 1 : -1].filter(i => i >= 0 && i < vak);
    let bommen = V.leger.B;
    for (const i of rond) if (bommen > 0 && vrij.has(i)) { zet(i, 'B'); bommen--; }
    while (bommen > 0) { const k = [...vrij].filter(i => r(i) < Math.min(2, R - 1)); const l = liefstOf(k, [...vrij]); zet(l[Math.floor(rnd() * l.length)], 'B'); bommen--; }
  }
  /** Opstelling als lijst types (of '' voor leeg) in de volgorde 'vanuit je eigen kant': index 0 = achterste rij links. */
  function willekeurig(v, rnd) {
    rnd = rnd || Math.random;
    const V = VARIANTEN[v], N = V.N, R = V.rijen, vak = R * N;
    const op = Array(vak).fill('');
    const vrij = new Set([...Array(vak).keys()]);
    const o = { N, R, vak, vrij, zet: (i, t) => { op[i] = t; vrij.delete(i); }, r: i => Math.floor(i / N), c: i => i % N };
    vlagEnBommen(V, o, rnd);
    // de rest willekeurig, met voorkeursplekken
    const rest = legerLijst(v).filter(t => t !== 'F' && t !== 'B');
    rest.sort(() => rnd() - 0.5).sort((a, b) => (voorin(b) ? 1 : 0) - (voorin(a) ? 1 : 0));
    for (const t of rest) {
      const keus = plekkenVoor(t, [...vrij], o.r, R, rnd);
      o.zet(keus[Math.floor(rnd() * keus.length)], t);
    }
    return op;
  }
  /** Klopt een opstelling (precies het leger, op de juiste plekken)? */
  function geldigeOpstelling(v, op) {
    const V = VARIANTEN[v];
    if (!Array.isArray(op) || op.length !== V.rijen * V.N) return false;
    const tel = {}; op.forEach(t => { if (t) tel[t] = (tel[t] || 0) + 1; });
    return VOLGORDE.every(t => (tel[t] || 0) === (V.leger[t] || 0)) && Object.keys(tel).every(t => STUKKEN[t]);
  }
  /** Opstelling op het bord zetten. op[i] hoort bij rij r (0 = achterste) en kolom c vanuit de speler gezien. */
  function plaats(s, p, op) {
    const V = VARIANTEN[s.v], N = V.N;
    op.forEach((t, i) => {
      const r = Math.floor(i / N), c = i % N;
      const vak = p === 0 ? (N - 1 - r) * N + c : r * N + (N - 1 - c);
      s.bord[vak] = t ? { o: p, t, id: p + '-' + i, gezien: false, bewogen: false } : null;
    });
  }
  function nieuw(v) {
    const V = VARIANTEN[v];
    return { v, N: V.N, bord: Array(V.N * V.N).fill(null), beurt: 0, fase: 'opstellen', klaar: [false, false], heen: [[], []], winnaar: null, reden: '', laatste: null, geslagen: [[], []], zetten: 0 };
  }
  const meer = (s, i) => VARIANTEN[s.v].meren.includes(i);
  const kanBewegen = t => t !== 'B' && t !== 'F';

  const RICHTINGEN = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const opBord = (N, r, c) => r >= 0 && r < N && c >= 0 && c < N;
  /** Zetten van het stuk op vak i in één richting (een verkenner loopt door tot er iets in de weg staat). */
  function zettenRichting(s, p, i, [dr, dc], uit) {
    const N = s.N, x = s.bord[i];
    let r = Math.floor(i / N) + dr, c = i % N + dc;
    while (opBord(N, r, c)) {
      const j = r * N + c;
      if (meer(s, j)) break;
      const y = s.bord[j];
      if (y && y.o === p) break;
      if (!heenEnWeerFout(s, p, x.id, i, j)) uit.push({ van: i, naar: j });
      if (y || x.t !== 'V') break;
      r += dr; c += dc;
    }
  }
  /** Alle zetten van speler p: [{van, naar}] */
  function zetten(s, p) {
    const N = s.N, uit = [];
    for (let i = 0; i < N * N; i++) {
      const x = s.bord[i]; if (!x || x.o !== p || !kanBewegen(x.t)) continue;
      for (const d of RICHTINGEN) zettenRichting(s, p, i, d, uit);
    }
    return uit;
  }
  function heenEnWeerFout(s, p, id, van, naar) {
    const h = s.heen[p];
    // h: laatste zetten van deze speler [{id, van, naar}]; drie keer heen en weer tussen dezelfde twee vakken is de grens
    let n = 0;
    for (let k = h.length - 1; k >= 0; k--) {
      const z = h[k];
      if (z.id !== id) break;
      const zelfde = (z.van === van && z.naar === naar) || (z.van === naar && z.naar === van);
      if (!zelfde) break;
      n++;
    }
    return n >= 3;
  }
  /** Gevecht: 'aanvaller', 'verdediger' of 'beide'. */
  function gevecht(a, d) {
    if (d === 'F') return 'aanvaller';
    if (d === 'B') return a === 'N' ? 'aanvaller' : 'verdediger';
    if (a === 'Y' && d === 'M') return 'aanvaller';
    const ra = STUKKEN[a].rang, rd = STUKKEN[d].rang;
    return ra > rd ? 'aanvaller' : ra < rd ? 'verdediger' : 'beide';
  }
  /** Zet doen. Geeft het verslag ({van, naar, gevecht?}) of null als het niet mag. */
  function doe(s, p, van, naar) {
    if (s.fase !== 'spel' || s.beurt !== p) return null;
    if (!zetten(s, p).some(z => z.van === van && z.naar === naar)) return null;
    const x = s.bord[van], y = s.bord[naar];
    const verslag = { van, naar, t: x.t, p };
    s.heen[p].push({ id: x.id, van, naar }); if (s.heen[p].length > 8) s.heen[p].shift();
    x.bewogen = true;
    if (Math.abs(van - naar) !== 1 && Math.abs(van - naar) !== s.N) x.gezien = true;   // verkenner die ver loopt verraadt zichzelf
    if (!y) { s.bord[naar] = x; s.bord[van] = null; }
    else verslag.gevecht = vecht(s, p, van, naar);
    s.laatste = verslag; s.zetten++;
    if (s.fase === 'spel') volgendeBeurt(s, p);
    return verslag;
  }
  /** Gevecht op het bord afhandelen; geeft {a, d, uit} voor het verslag. */
  function vecht(s, p, van, naar) {
    const x = s.bord[van], y = s.bord[naar];
    const uit = gevecht(x.t, y.t);
    x.gezien = true; y.gezien = true;
    if (y.t === 'F') { s.bord[naar] = x; s.bord[van] = null; s.geslagen[y.o].push(y.t); s.fase = 'einde'; s.winnaar = p; s.reden = 'vlag'; }
    else if (uit === 'aanvaller') { s.geslagen[y.o].push(y.t); s.bord[naar] = x; s.bord[van] = null; }
    else if (uit === 'verdediger') { s.geslagen[x.o].push(x.t); s.bord[van] = null; }
    else { s.geslagen[x.o].push(x.t); s.geslagen[y.o].push(y.t); s.bord[van] = null; s.bord[naar] = null; }
    return { a: x.t, d: y.t, uit };
  }
  function volgendeBeurt(s, p) {
    s.beurt = 1 - p;
    if (zetten(s, s.beurt).length) return;
    // de ander kan niets meer
    s.fase = 'einde'; s.winnaar = p; s.reden = zetten(s, p).length ? 'vast' : 'gelijk';
    if (s.reden === 'gelijk') s.winnaar = -1;
  }
  function start(s, op0, op1) {
    plaats(s, 0, op0); plaats(s, 1, op1);
    s.klaar = [true, true]; s.fase = 'spel'; s.beurt = 0;
  }
  /** Wat speler p van het bord ziet: stukken van de ander zonder type, tenzij getoond. */
  function kijk(s, p) {
    const k = JSON.parse(JSON.stringify(s));
    if (s.fase !== 'einde') k.bord = k.bord.map(x => x && x.o !== p && !x.gezien ? { o: x.o, t: null, id: x.id, gezien: false, bewogen: x.bewogen } : x);
    return k;
  }
  /** Hoeveel er van elk type nog over is bij speler p (voor het overzicht). */
  function over(s, p) {
    const V = VARIANTEN[s.v], tel = Object.assign({}, V.leger);
    s.geslagen[p].forEach(t => { tel[t]--; });
    return tel;
  }

  // ------------------------------------------------------------------ de computer (speelt alleen met wat hij mag weten)
  /** Kans per type voor een onbekend stuk van de tegenstander. */
  function kansen(s, p, x) {
    const tel = over(s, 1 - p);
    // bekende (getoonde) stukken tellen niet mee voor de onbekende
    for (const y of s.bord) if (y && y.o !== p && y.gezien) tel[y.t] = Math.max(0, (tel[y.t] || 0) - 1);
    if (x.bewogen) { tel.B = 0; tel.F = 0; }
    const tot = Object.values(tel).reduce((a, b) => a + b, 0) || 1;
    const k = {}; for (const t in tel) if (tel[t] > 0) k[t] = tel[t] / tot;
    return k;
  }
  function waardeAanval(a, d) {
    const u = gevecht(a, d), va = STUKKEN[a].waarde, vd = STUKKEN[d].waarde;
    if (d === 'F') return 5000;
    return u === 'aanvaller' ? vd : u === 'verdediger' ? -va : vd - va;
  }
  const groot = t => t === 'M' || t === 'G';

  /** Makkelijk: de helft van de keren een willekeurige aanval, anders een willekeurige zet. */
  function makkelijkeZet(s, lijst, rnd) {
    const aanval = lijst.filter(z => s.bord[z.naar]);
    if (aanval.length && rnd() < 0.5) return aanval[Math.floor(rnd() * aanval.length)];
    return lijst[Math.floor(rnd() * lijst.length)];
  }

  /** Waarde van een aanval op stuk y; bij een onbekend stuk de verwachte uitkomst plus wat vuistregels. */
  function aanvalsWaarde(s, p, x, y) {
    if (y.t) return waardeAanval(x.t, y.t);
    let w = 0;
    const k = kansen(s, p, y);
    for (const t in k) w += k[t] * waardeAanval(x.t, t);
    if (x.t === 'V' || x.t === 'S') w += 18;   // verkennen met goedkope stukken is nuttig
    if (groot(x.t)) w -= 40;                   // grote stukken niet zomaar wagen
    if (x.t === 'N' && !y.bewogen) w += 25;    // mineur op onbewogen stukken (bommen?)
    return w;
  }

  /** Waarde van een stap naar een leeg vak: naar voren, richting onbewogen stukken (waar de vlag kan staan). */
  function loopWaarde(k, z, x) {
    const { r, c } = k;
    let w = (r(z.naar) - r(z.van)) * k.vooruit * (x.t === 'V' ? 3 : 6);
    if (k.doelen.length) {
      const afstand = i => Math.min(...k.doelen.map(d => Math.abs(r(d) - r(i)) + Math.abs(c(d) - c(i))));
      w += (afstand(z.van) - afstand(z.naar)) * (groot(x.t) ? 4 : 2);
    }
    if (x.t === 'Y' || x.t === 'N') w -= 6;  // spion en mineurs liever achter blijven
    return w;
  }

  /** Gevaar na de zet: bekende sterkere buren, onbekende bewogen buren, en de spion bij een bekende maarschalk. */
  /** Gevaar van één vijandelijke buur e voor stuk x. */
  function buurGevaar(k, e, x) {
    if (e.t && kanBewegen(e.t)) return gevecht(e.t, x.t) === 'aanvaller' ? -STUKKEN[x.t].waarde * (k.niveau === 'strong' ? 0.9 : 0.6) : 0;
    if (!e.t && e.bewogen && (groot(x.t) || x.t === 'Y')) return -STUKKEN[x.t].waarde * 0.12;
    return 0;
  }
  /** Een (bekende of aangevallen-onbekende) maarschalk naast een mogelijke spion. */
  function spionGevaar(k, z, x, y) {
    if (!(x.t === 'M' && (x.gezien || (y && !y.t)))) return 0;
    let w = 0;
    for (const b of k.buren(z.naar)) { const e = k.s.bord[b]; if (e && e.o === k.vijand && (!e.t || e.t === 'Y')) w -= 40; }
    return w;
  }
  function gevaarNa(k, z, x, y) {
    const { s, vijand } = k;
    if (y && !(y.t && gevecht(x.t, y.t) === 'aanvaller')) return 0;
    let w = 0;
    for (const b of k.buren(z.naar)) {
      const e = s.bord[b]; if (!e || e.o !== vijand || b === z.naar) continue;
      w += buurGevaar(k, e, x);
    }
    return w + spionGevaar(k, z, x, y);
  }

  /** Alleen sterk: een bedreigd eigen stuk wegzetten is goed, terug naar het vorige vak niet. */
  function sterkExtra(k, z, x) {
    const { s, vijand } = k;
    let w = 0;
    for (const b of k.buren(z.van)) { const e = s.bord[b]; if (e && e.o === vijand && e.t && kanBewegen(e.t) && gevecht(e.t, x.t) === 'aanvaller') w += STUKKEN[x.t].waarde * 0.5; }
    const h = k.heen[k.heen.length - 1];
    if (h && h.naar === z.van && h.van === z.naar) w -= 15;
    return w;
  }

  /** Wat de computer bij het kiezen nodig heeft: wat hij ziet, wie de vijand is, buren, doelen (onbewogen vijanden). */
  function kijkHulp(sEcht, s, p, niveau) {
    const N = s.N, vijand = 1 - p;
    const c = i => i % N;
    const k = {
      s, p, vijand, niveau, heen: sEcht.heen[p], vooruit: p === 0 ? -1 : 1,
      r: i => Math.floor(i / N), c,
      buren: i => [i - N, i + N, c(i) > 0 ? i - 1 : -1, c(i) < N - 1 ? i + 1 : -1].filter(j => j >= 0 && j < N * N),
      doelen: []
    };
    for (let i = 0; i < N * N; i++) { const y = s.bord[i]; if (y && y.o === vijand && !y.bewogen) k.doelen.push(i); }
    return k;
  }
  function kiesZet(sEcht, p, niveau, rnd) {
    rnd = rnd || Math.random;
    const s = kijk(sEcht, p);
    const lijst = zetten(sEcht, p);
    if (!lijst.length) return null;
    if (niveau === 'easy') return makkelijkeZet(s, lijst, rnd);
    const k = kijkHulp(sEcht, s, p, niveau);
    let best = null, bw = -Infinity;
    for (const z of lijst) {
      const w = zetWaarde(k, z, rnd);
      if (w > bw) { bw = w; best = z; }
    }
    return best;
  }
  function zetWaarde(k, z, rnd) {
    const { s, p, niveau } = k;
    const x = s.bord[z.van], y = s.bord[z.naar];
    let w = y ? aanvalsWaarde(s, p, x, y) : loopWaarde(k, z, x);
    w += gevaarNa(k, z, x, y);
    if (niveau === 'strong') w += sterkExtra(k, z, x);
    return w + rnd() * (niveau === 'strong' ? 4 : 10);
  }

  const api = { STUKKEN, VARIANTEN, VOLGORDE, legerLijst, opstelVakken, willekeurig, geldigeOpstelling, plaats, nieuw, start, zetten, gevecht, doe, kijk, over, kiesZet, meer, kanBewegen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SLAG = api;
})(typeof window !== 'undefined' ? window : globalThis);
