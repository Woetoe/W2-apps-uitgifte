/* W2 Apps — Jaarband: de spelregels (geen scherm). De radio speelt een liedje, jij draait de naald van je eigen radioschaal
   naar het jaar waarin het uitkwam. Je schaal loopt niet over FM maar over jaren.
   - Elke speler begint met een vast jaar op zijn band. Het liedje past als het echte jaar tussen dezelfde buren ligt als de
     naald. Staat de naald precies op een jaar dat je al hebt, dan is alleen dat jaar goed.
   - Zuiver: hoogstens één jaar ernaast. Dat levert een radiobuis op (alleen spelen) of een stoorzender (samen).
   - Alleen: drie buizen, elke misser kost er een. Hoe lang wordt je band?
   - Samen: om de beurt op één telefoon. Vóór de onthulling mag één ander storen met zijn eigen naald: heeft de speler het mis
     en de stoorder goed, dan gaat het liedje naar de band van de stoorder. Aan het eind van een ronde wint wie het doel haalt
     en de meeste liedjes heeft; bij gelijke stand gaat het door. */
(function (root) {
  'use strict';
  const R = root.W2Raad || (typeof require !== 'undefined' ? require('./raad.js') : null);
  const JAREN = root.W2Jaren || (typeof require !== 'undefined' ? require('./jaren.js') : []);
  const VAN = 1950, BUIZEN = 3, STOOR = 2, STOOR_MAX = 5, WINST = 10, DOELEN = [5, 7, 10], MAX_SPELERS = 8;
  const tot = () => new Date().getFullYear();

  function nieuw(o, rng) {
    rng = rng || Math.random;
    const solo = o.vorm !== 'samen', namen = solo ? ['Jij'] : o.namen;
    return { vorm: solo ? 'solo' : 'samen', doel: solo ? 0 : o.doel || 7, beurt: 0, ronde: 1, fase: 'zoek', gehad: [], buizen: BUIZEN, id: 'jb' + Date.now().toString(36),
      spelers: namen.map(naam => ({ naam, stoor: STOOR, band: [{ jaar: 1965 + Math.floor(rng() * 51), start: true }] })) };
  }
  const aantal = p => p.band.filter(x => !x.start).length;
  /** Tussen welke jaren staat de naald? { van, tot }; null = open einde. Precies op een eigen jaar: alleen dat jaar. */
  function vak(band, gok) {
    const j = band.map(x => x.jaar).sort((a, b) => a - b);
    if (j.includes(gok)) return { van: gok, tot: gok };
    const onder = j.filter(x => x < gok), boven = j.filter(x => x > gok);
    return { van: onder.length ? onder[onder.length - 1] : null, tot: boven.length ? boven[0] : null };
  }
  const past = (band, gok, jaar) => { const v = vak(band, gok); return (v.van == null || jaar >= v.van) && (v.tot == null || jaar <= v.tot); };
  function vakTekst(band, gok) {
    const v = vak(band, gok);
    if (v.van != null && v.van === v.tot) return `precies ${gok}`;
    return v.van == null ? `vóór ${v.tot}` : v.tot == null ? `na ${v.van}` : `tussen ${v.van} en ${v.tot}`;
  }
  const zelfdeVak = (band, a, b) => { const x = vak(band, a), y = vak(band, b); return x.van === y.van && x.tot === y.tot; };
  /** Wie mag er storen: anderen met een stoorzender over. */
  const stoorders = st => (st.vorm === 'solo' ? [] : st.spelers.map((p, i) => i).filter(i => i !== st.beurt && st.spelers[i].stoor > 0));

  /** Onthullen. lied = { artiest, titel, jaar }, gok = jaar van de naald, stoor = null of { wie, gok }. */
  function onthul(st, lied, gok, stoor) {
    const p = st.spelers[st.beurt], goed = past(p.band, gok, lied.jaar), zuiver = Math.abs(gok - lied.jaar) <= 1;
    const uit = { lied, gok, goed, zuiver, naar: goed ? st.beurt : -1, stoor: stoor || null };
    if (stoor) { st.spelers[stoor.wie].stoor--; if (!goed && past(p.band, stoor.gok, lied.jaar)) uit.naar = stoor.wie; }
    if (uit.naar >= 0) { const b = st.spelers[uit.naar].band; b.push({ jaar: lied.jaar, artiest: lied.artiest, titel: lied.titel }); b.sort((x, y) => x.jaar - y.jaar); }
    if (st.vorm === 'solo') { if (zuiver) st.buizen = Math.min(BUIZEN, st.buizen + 1); else if (!goed) st.buizen--; } else if (zuiver) p.stoor = Math.min(STOOR_MAX, p.stoor + 1);
    st.uit = uit; st.fase = 'uit';
    return uit;
  }
  /** Naar het volgende liedje, of naar het einde. */
  function verder(st) {
    delete st.uit; st.fase = 'zoek';
    if (st.vorm === 'solo') { if (st.buizen <= 0) st.fase = 'einde'; return st; }
    st.beurt = (st.beurt + 1) % st.spelers.length;
    if (st.beurt) return st;
    const best = Math.max(...st.spelers.map(aantal)), top = st.spelers.filter(p => aantal(p) === best);
    if (best >= st.doel && top.length === 1) { st.fase = 'einde'; st.winnaar = st.spelers.indexOf(top[0]); } else st.ronde++;
    return st;
  }

  // ---------------------------------------------------------------- het jaar opzoeken
  // "Titel (feat. X)", "Titel - 2011 Remaster" en "Titel" zijn hetzelfde liedje
  const kaal = t => { const s = String(t).replace(/\s*[([][^)\]]*[)\]]/g, ' ').replace(/\s+-\s.*$/, ''); return R.plat(s) || R.plat(t); };
  const sleutel = l => R.plat(l.artiest) + '~' + kaal(l.titel);
  const uitLijst = l => { const x = JAREN.find(j => kaal(j.titel) === kaal(l.titel) && R.zelfde(j.artiest, l.artiest)); return x ? x.jaar : 0; };
  const klopt = j => j >= 1940 && j <= tot();
  const tekst = s => '"' + String(s).replace(/["\\]/g, ' ').trim() + '"';
  function vraagUrl(l, voor) {
    const wie = String(l.artiest).split(/\s+(?:feat\.?|ft\.?|featuring|vs\.?|x|with|met)\s+/i)[0], titel = String(l.titel).replace(/\s*[([][^)\]]*[)\]]/g, '').trim() || l.titel;
    return 'https://musicbrainz.org/ws/2/recording?fmt=json&limit=100&query=' + encodeURIComponent(`recording:${tekst(titel)} AND artist:(${tekst(wie)})` + (voor ? ` AND firstreleasedate:[1940 TO ${voor - 1}]` : ''));
  }
  /** Oudste jaar bij precies deze titel en artiest, of 0. */
  function uitAntwoord(l, j) {
    const jaren = (j && j.recordings || []).filter(r => kaal(r.title) === kaal(l.titel) && (r['artist-credit'] || []).some(a => R.zelfde(a.name || '', l.artiest) || R.zelfde((a.artist || {}).name || '', l.artiest)))
      .map(r => +String(r['first-release-date'] || '').slice(0, 4)).filter(klopt);
    return jaren.length ? Math.min(...jaren) : 0;
  }
  /** Het jaar van een liedje: eigen lijst, wat we al eens opzochten, anders opzoeken. 0 = niet gevonden.
      env: { haal(url) → json, bewaard: {sleutel: jaar}, wacht(ms) } */
  async function zoekJaar(l, env) {
    const k = sleutel(l), vast = uitLijst(l) || env.bewaard[k];
    if (vast) return vast;
    const j = await env.haal(vraagUrl(l));
    let jaar = uitAntwoord(l, j);
    if (jaar && j.count > 100) {   // meer dan er in één antwoord passen: staat er nog iets ouders tussen?
      await env.wacht(1100);       // de bron vraagt om hoogstens één verzoek per seconde
      jaar = uitAntwoord(l, await env.haal(vraagUrl(l, jaar))) || jaar;
    }
    if (jaar) env.bewaard[k] = jaar;
    return jaar;
  }
  const oordeel = n => (n >= 20 ? 'Jij bént de radio.' : n >= WINST ? 'Kraakheldere ontvangst!' : n >= 5 ? 'Je zit op de goede golf.' : n >= 2 ? 'Nog wat ruis op de lijn.' : 'Draai nog eens aan de knop.');

  const api = { VAN, tot, BUIZEN, STOOR, STOOR_MAX, WINST, DOELEN, MAX_SPELERS, nieuw, aantal, vak, vakTekst, zelfdeVak, past, stoorders, onthul, verder, kaal, sleutel, uitLijst, vraagUrl, uitAntwoord, zoekJaar, oordeel };
  if (typeof module !== 'undefined') module.exports = api; else root.W2Jaarband = api;
})(typeof window !== 'undefined' ? window : globalThis);
