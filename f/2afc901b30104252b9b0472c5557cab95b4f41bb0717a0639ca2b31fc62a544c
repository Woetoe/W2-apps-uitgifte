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
  /** Opstelling als lijst types (of '' voor leeg) in de volgorde 'vanuit je eigen kant': index 0 = achterste rij links. */
  function willekeurig(v, rnd) {
    rnd = rnd || Math.random;
    const V = VARIANTEN[v], N = V.N, R = V.rijen, vak = R * N;
    const op = Array(vak).fill('');
    const vrij = new Set([...Array(vak).keys()]);
    const zet = (i, t) => { op[i] = t; vrij.delete(i); };
    const pak = l => l.filter(i => vrij.has(i));
    const r = i => Math.floor(i / N), c = i => i % N;
    // vlag achteraan, met bommen eromheen
    const fc = Math.floor(rnd() * N), f = fc;
    zet(f, 'F');
    const rond = [f + N, c(f) > 0 ? f - 1 : -1, c(f) < N - 1 ? f + 1 : -1].filter(i => i >= 0 && i < vak);
    let bommen = V.leger.B;
    for (const i of rond) if (bommen > 0 && vrij.has(i)) { zet(i, 'B'); bommen--; }
    // overige bommen liefst op de achterste twee rijen
    while (bommen > 0) { const k = pak([...vrij].filter(i => r(i) < Math.min(2, R - 1))); const l = k.length ? k : [...vrij]; zet(l[Math.floor(rnd() * l.length)], 'B'); bommen--; }
    // verkenners en sergeanten liefst vooraan, mineurs en spion in het midden/achter, de rest willekeurig
    const rest = legerLijst(v).filter(t => t !== 'F' && t !== 'B');
    const voor = t => t === 'V' || t === 'S' || t === 'L';
    rest.sort(() => rnd() - 0.5).sort((a, b) => (voor(b) ? 1 : 0) - (voor(a) ? 1 : 0));
    for (const t of rest) {
      const opties = [...vrij];
      let keus;
      if (voor(t) && rnd() < 0.7) { const vr = opties.filter(i => r(i) === R - 1); keus = vr.length ? vr : opties; }
      else if ((t === 'N' || t === 'Y') && rnd() < 0.7) { const m = opties.filter(i => r(i) >= 1 && r(i) < R - 1); keus = m.length ? m : opties; }
      else keus = opties;
      zet(keus[Math.floor(rnd() * keus.length)], t);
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

  /** Alle zetten van speler p: [{van, naar}] */
  function zetten(s, p) {
    const N = s.N, uit = [];
    for (let i = 0; i < N * N; i++) {
      const x = s.bord[i]; if (!x || x.o !== p || !kanBewegen(x.t)) continue;
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        let r = Math.floor(i / N) + dr, c = i % N + dc;
        while (r >= 0 && r < N && c >= 0 && c < N) {
          const j = r * N + c;
          if (meer(s, j)) break;
          const y = s.bord[j];
          if (y && y.o === p) break;
          if (!heenEnWeerFout(s, p, x.id, i, j)) uit.push({ van: i, naar: j });
          if (y || x.t !== 'V') break;
          r += dr; c += dc;
        }
      }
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
    else {
      const uit = gevecht(x.t, y.t);
      verslag.gevecht = { a: x.t, d: y.t, uit };
      x.gezien = true; y.gezien = true;
      if (y.t === 'F') { s.bord[naar] = x; s.bord[van] = null; s.geslagen[y.o].push(y.t); s.fase = 'einde'; s.winnaar = p; s.reden = 'vlag'; }
      else if (uit === 'aanvaller') { s.geslagen[y.o].push(y.t); s.bord[naar] = x; s.bord[van] = null; }
      else if (uit === 'verdediger') { s.geslagen[x.o].push(x.t); s.bord[van] = null; }
      else { s.geslagen[x.o].push(x.t); s.geslagen[y.o].push(y.t); s.bord[van] = null; s.bord[naar] = null; }
    }
    s.laatste = verslag; s.zetten++;
    if (s.fase === 'spel') {
      s.beurt = 1 - p;
      if (!zetten(s, s.beurt).length) {
        // de ander kan niets meer
        s.fase = 'einde'; s.winnaar = p; s.reden = zetten(s, p).length ? 'vast' : 'gelijk';
        if (s.reden === 'gelijk') s.winnaar = -1;
      }
    }
    return verslag;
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
  function kiesZet(sEcht, p, niveau, rnd) {
    rnd = rnd || Math.random;
    const s = kijk(sEcht, p), N = s.N;
    const lijst = zetten(sEcht, p);
    if (!lijst.length) return null;
    if (niveau === 'easy') {
      const aanval = lijst.filter(z => s.bord[z.naar]);
      if (aanval.length && rnd() < 0.5) return aanval[Math.floor(rnd() * aanval.length)];
      return lijst[Math.floor(rnd() * lijst.length)];
    }
    const vijand = 1 - p, vooruit = p === 0 ? -1 : 1;
    const r = i => Math.floor(i / N), c = i => i % N;
    const buren = i => [i - N, i + N, c(i) > 0 ? i - 1 : -1, c(i) < N - 1 ? i + 1 : -1].filter(j => j >= 0 && j < N * N);
    // waar staat de vijandelijke vlag waarschijnlijk? (achterste rij, onbewogen stukken)
    const doelen = [];
    for (let i = 0; i < N * N; i++) { const y = s.bord[i]; if (y && y.o === vijand && !y.bewogen) doelen.push(i); }
    let best = null, bw = -Infinity;
    for (const z of lijst) {
      const x = s.bord[z.van], y = s.bord[z.naar];
      let w = 0;
      if (y) {
        if (y.t) w += waardeAanval(x.t, y.t);
        else {
          const k = kansen(s, p, y);
          for (const t in k) w += k[t] * waardeAanval(x.t, t);
          // verkennen met goedkope stukken is nuttig
          if (x.t === 'V' || x.t === 'S') w += 18;
          if (x.t === 'M' || x.t === 'G') w -= 40;     // grote stukken niet zomaar wagen
          if (x.t === 'N' && !y.bewogen) w += 25;    // mineur op onbewogen stukken (bommen?)
        }
      } else {
        // naar voren, richting onbewogen stukken
        w += (r(z.naar) - r(z.van)) * vooruit * (x.t === 'V' ? 3 : 6);
        if (doelen.length) {
          const d0 = Math.min(...doelen.map(d => Math.abs(r(d) - r(z.van)) + Math.abs(c(d) - c(z.van))));
          const d1 = Math.min(...doelen.map(d => Math.abs(r(d) - r(z.naar)) + Math.abs(c(d) - c(z.naar))));
          w += (d0 - d1) * (x.t === 'M' || x.t === 'G' ? 4 : 2);
        }
        if (x.t === 'Y' || x.t === 'N') w -= 6;  // spion en mineurs liever achter blijven
      }
      // gevaar na de zet: bekende sterkere buren
      const plek = z.naar;
      const blijft = !y || (y.t && gevecht(x.t, y.t) === 'aanvaller');
      if (blijft) {
        for (const b of buren(plek)) {
          const e = s.bord[b]; if (!e || e.o !== vijand || b === z.naar) continue;
          if (e.t && kanBewegen(e.t)) { const u = gevecht(e.t, x.t); if (u === 'aanvaller') w -= STUKKEN[x.t].waarde * (niveau === 'strong' ? 0.9 : 0.6); }
          else if (!e.t && e.bewogen && (x.t === 'M' || x.t === 'G' || x.t === 'Y')) w -= STUKKEN[x.t].waarde * 0.12;
        }
        if (x.gezien || (y && !y.t)) {
          // maarschalk bekend? pas op voor de spion
          if (x.t === 'M') for (const b of buren(plek)) { const e = s.bord[b]; if (e && e.o === vijand && (!e.t || e.t === 'Y')) w -= 40; }
        }
      }
      // eigen bedreigde stukken weghalen (sterk)
      if (niveau === 'strong') {
        for (const b of buren(z.van)) { const e = s.bord[b]; if (e && e.o === vijand && e.t && kanBewegen(e.t) && gevecht(e.t, x.t) === 'aanvaller') w += STUKKEN[x.t].waarde * 0.5; }
        // niet terug naar waar hij net vandaan kwam
        const h = sEcht.heen[p][sEcht.heen[p].length - 1];
        if (h && h.naar === z.van && h.van === z.naar) w -= 15;
      }
      w += rnd() * (niveau === 'strong' ? 4 : 10);
      if (w > bw) { bw = w; best = z; }
    }
    return best;
  }

  const api = { STUKKEN, VARIANTEN, VOLGORDE, legerLijst, opstelVakken, willekeurig, geldigeOpstelling, plaats, nieuw, start, zetten, gevecht, doe, kijk, over, kiesZet, meer, kanBewegen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SLAG = api;
})(typeof window !== 'undefined' ? window : globalThis);
