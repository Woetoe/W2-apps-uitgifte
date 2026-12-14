/* W2 Apps — Woord van de dag: regels, datums, statistiek en dagstand.
   Raad het woord van 5 letters in 6 beurten. Groen = goede plek, geel = zit erin maar op een andere plek,
   grijs = zit er niet (vaker) in. Puzzel #1 = 5 december 2026; iedereen krijgt op dezelfde dag hetzelfde woord.
   Punten voor de dagstand: geraden in 1 beurt = 6, in 6 beurten = 1, niet geraden = 0. Laden na woorden.js. */
(function (root) {
  'use strict';
  const W = root.DW_WOORDEN || (typeof require !== 'undefined' ? require('./woorden.js') : null);
  const LEN = 5, BEURTEN = 6, START = '2026-12-05';
  const GELDIG = new Set(W.ANTWOORDEN.concat(W.TOEGESTAAN));

  // ------------------------------------------------------------------ datums
  const pad = n => String(n).padStart(2, '0');
  const datumVan = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const vandaag = () => datumVan(new Date());
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const plusDagen = (s, n) => { const t = new Date((dagGetal(s) + n) * 864e5); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const nummer = s => dagGetal(s) - dagGetal(START) + 1;
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function mooi(s, metDag) {
    const [y, m, d] = s.split('-').map(Number);
    const wd = DAGEN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    return (metDag ? wd + ' ' : '') + d + ' ' + MAANDEN[m - 1] + (y !== new Date().getFullYear() ? ' ' + y : '');
  }

  // ------------------------------------------------------------------ woorden
  const n = W.ANTWOORDEN.length;
  function woordVan(datum) { const nr = nummer(datum); return W.ANTWOORDEN[(((nr - 1) % n) + n) % n]; }
  function oefenWoord(rnd) { return W.ANTWOORDEN[Math.floor((rnd || Math.random)() * n)]; }
  /** Wat de speler typte → kleine letters zonder accenten; de ĳ-ligatuur wordt ij. */
  function schoon(s) {
    return String(s || '').toLowerCase().replace(/ĳ/g, 'ij').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
  }
  const geldig = w => GELDIG.has(schoon(w));

  /** Kleuren van een gok: 'g' goed, 'y' andere plek, 'x' niet. Dubbele letters tellen zo vaak als ze in het woord zitten. */
  function kleuren(gok, doel) {
    const uit = Array(LEN).fill('x'), over = {};
    for (let i = 0; i < LEN; i++) {
      if (gok[i] === doel[i]) uit[i] = 'g';
      else over[doel[i]] = (over[doel[i]] || 0) + 1;
    }
    for (let i = 0; i < LEN; i++) {
      if (uit[i] === 'g') continue;
      if (over[gok[i]] > 0) { uit[i] = 'y'; over[gok[i]]--; }
    }
    return uit;
  }
  /** Toetsenbord: beste kleur per letter tot nu toe (g > y > x). */
  function toetsen(gokken, doel) {
    const rang = { g: 3, y: 2, x: 1 }, k = {};
    for (const g of gokken) kleuren(g, doel).forEach((c, i) => { const l = g[i]; if (!k[l] || rang[c] > rang[k[l]]) k[l] = c; });
    return k;
  }
  /** Moeilijke stand: groene letters moeten blijven staan en gele letters moeten erin. Geeft een foutzin of ''. */
  function moeilijkFout(gok, gokken, doel) {
    for (const g of gokken) {
      const k = kleuren(g, doel);
      for (let i = 0; i < LEN; i++) if (k[i] === 'g' && gok[i] !== g[i]) return 'Letter ' + (i + 1) + ' moet een ' + g[i].toUpperCase() + ' zijn';
      const nodig = {};
      for (let i = 0; i < LEN; i++) if (k[i] !== 'x') nodig[g[i]] = (nodig[g[i]] || 0) + 1;
      for (const l in nodig) if (gok.split('').filter(c => c === l).length < nodig[l]) return 'De ' + l.toUpperCase() + ' moet erin';
    }
    return '';
  }
  const punten = r => (r && r.klaar && r.geraden ? BEURTEN + 1 - r.gokken.length : 0);

  // ------------------------------------------------------------------ statistiek
  // dagen: { 'YYYY-MM-DD': { gokken, klaar, geraden, laat } }. Een reeks telt alleen dagen die op de dag zelf geraden zijn.
  function statistiek(dagen, nu) {
    const klaar = Object.keys(dagen || {}).filter(d => dagen[d] && dagen[d].klaar).sort();
    const opTijd = new Set(klaar.filter(d => dagen[d].geraden && !dagen[d].laat));
    let reeks = 0, d = nu || vandaag();
    if (!opTijd.has(d) && !(dagen[d] && dagen[d].klaar)) d = plusDagen(d, -1);   // vandaag nog niet gespeeld: reeks van gisteren telt nog
    while (opTijd.has(d)) { reeks++; d = plusDagen(d, -1); }
    let langste = 0, run = 0, vorige = null;
    for (const x of [...opTijd].sort()) { run = (vorige && dagGetal(x) - dagGetal(vorige) === 1) ? run + 1 : 1; langste = Math.max(langste, run); vorige = x; }
    const verdeling = [0, 0, 0, 0, 0, 0, 0];   // 1..6 beurten, laatste = niet geraden
    klaar.forEach(x => { const r = dagen[x]; verdeling[r.geraden ? r.gokken.length - 1 : 6]++; });
    const geraden = klaar.filter(x => dagen[x].geraden).length;
    return { gespeeld: klaar.length, geraden, procent: klaar.length ? Math.round(100 * geraden / klaar.length) : 0, reeks, langste, verdeling };
  }

  // ------------------------------------------------------------------ delen en dagstand
  const BLOK = { g: '🟩', y: '🟨', x: '⬜' };
  function deelTekst(datum, r) {
    const doel = woordVan(datum);
    const regels = r.gokken.map(g => kleuren(g, doel).map(c => BLOK[c]).join(''));
    return '🔤 Woord van de dag #' + nummer(datum) + ' ' + (r.geraden ? r.gokken.length : 'X') + '/6' + (r.moeilijk ? '*' : '') + '\n' + regels.join('\n') + '\nGespeeld in W2 Apps';
  }
  /** Stand uit de uitslagen van je groepen: regels [{naam, kleur, datum, beurten (0 = niet geraden), ik}].
      Vandaag: minste beurten bovenaan (niet geraden onderaan). Week: punten opgeteld (6 voor 1 beurt … 1 voor 6). */
  function stand(regels, nu) {
    const vd = nu || vandaag(), van = plusDagen(vd, -6);
    const per = new Map();
    for (const r of regels || []) {
      if (!r || !r.naam || !/^\d{4}-\d{2}-\d{2}$/.test(r.datum || '') || r.datum < van || r.datum > vd) continue;
      const b = Math.max(0, Math.min(BEURTEN, Math.round(+r.beurten || 0)));
      const k = r.naam.trim().toLowerCase();
      const x = per.get(k) || { naam: r.naam.trim(), kleur: r.kleur || '', ik: false, dagen: {} };
      x.ik = x.ik || !!r.ik; if (r.kleur && !x.kleur) x.kleur = r.kleur;
      const oud = x.dagen[r.datum];
      if (oud == null || (b && (!oud || b < oud))) x.dagen[r.datum] = b;
      per.set(k, x);
    }
    const pt = b => (b ? BEURTEN + 1 - b : 0);
    const mensen = [...per.values()];
    const vandaagL = mensen.filter(m => m.dagen[vd] != null).map(m => ({ naam: m.naam, kleur: m.kleur, ik: m.ik, beurten: m.dagen[vd], score: pt(m.dagen[vd]) }))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    const week = mensen.map(m => ({ naam: m.naam, kleur: m.kleur, ik: m.ik, score: Object.values(m.dagen).reduce((a, b) => a + pt(b), 0), dagen: Object.keys(m.dagen).length }))
      .sort((a, b) => b.score - a.score || a.naam.localeCompare(b.naam));
    return { vandaag: vandaagL, week };
  }

  // ------------------------------------------------------------------ invoer (idee van Wouter, 8 dec)
  // De rij die je typt: vijf vakjes en een cursor. Tik op een vakje om daar verder te typen of een letter te veranderen,
  // en ␣ (spatie) laat een vakje open, zodat je een letter alvast op zijn plek kunt zetten.
  const invoer = () => ({ l: Array(LEN).fill(''), pos: 0 });
  const verder = r => { r.pos = Math.min(LEN - 1, r.pos + 1); return r; };
  const invoerTyp = (r, letter) => { r.l[r.pos] = String(letter || '').slice(0, 1); return verder(r); };
  const invoerOpen = r => { r.l[r.pos] = ''; return verder(r); };
  /** Wissen: staat er iets in het vakje van de cursor, dan dat; anders een vakje terug. */
  const invoerWis = r => {
    if (r.l[r.pos]) { r.l[r.pos] = ''; return r; }
    if (r.pos > 0) { r.pos--; r.l[r.pos] = ''; }
    return r;
  };
  const invoerNaar = (r, i) => { i = Math.round(+i); if (i >= 0 && i < LEN) r.pos = i; return r; };
  const invoerVol = r => r.l.every(x => !!x);
  const invoerLeeg = r => r.l.every(x => !x);
  const invoerWoord = r => r.l.join('');

  const api = { LEN, BEURTEN, START, invoer, invoerTyp, invoerOpen, invoerWis, invoerNaar, invoerVol, invoerLeeg, invoerWoord, datumVan, vandaag, dagGetal, plusDagen, nummer, mooi, woordVan, oefenWoord, schoon, geldig, kleuren, toetsen, moeilijkFout, punten, statistiek, deelTekst, stand, aantal: n };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DAGW = api;
})(typeof window !== 'undefined' ? window : globalThis);
