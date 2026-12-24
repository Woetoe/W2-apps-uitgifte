/* W2 Apps — Weerwolven der Royalen: de spelregels (zonder scherm, zodat ze te testen zijn).

   Aan het koninklijk hof verschuilen zich weerwolven tussen de hovelingen. 's Nachts kiezen de weerwolven een
   slachtoffer; overdag verbant het hof iemand die ze verdenken. Het hof wint als alle weerwolven weg zijn, de
   weerwolven winnen als ze minstens zo talrijk zijn als de rest.

   Rollen
   - Weerwolf: kiest 's nachts samen met de andere weerwolven een slachtoffer.
   - Hoveling: geen bijzondere gave; zoekt overdag de weerwolven.
   - Hofastroloog (ziener): bekijkt elke nacht de rol van één speler.
   - Alchemist (heks): heeft één levensdrank (redt het slachtoffer van vannacht) en één gifdrank (doodt iemand).
   - Lijfwacht (beschermer): beschermt elke nacht iemand tegen de weerwolven, niet twee nachten achter elkaar dezelfde.
   - Jachtmeester (jager): wie hem doodt, krijgt nog een pijl terug: hij neemt meteen iemand mee.
   - Hofdichter (Cupido): maakt in de eerste nacht twee geliefden. Sterft de één, dan sterft de ander van verdriet.
     Zijn ze samen de laatsten (ook een weerwolf met een hoveling), dan winnen de geliefden.
   - Hofnar (dorpsgek): wordt hij verbannen, dan lacht het hof hem uit en mag hij blijven, maar niet meer stemmen.
   - De Kroon: op de eerste dag kiest het hof een koning(in). Diens stem telt dubbel en bij gelijke stemmen beslist de
     koning(in). Sterft die, dan wijst die een opvolger aan.

   Verloop (fase): rollen → nacht → nacht2 (alchemist) → ochtend → [kroning op dag 1] → discussie → stemmen → uitslag
   → nacht … → einde. Tussendoor kan er gewacht worden op de jachtmeester, een opvolger of de koning (fase 'wacht').
   Wie geen nachtactie heeft, krijgt een schijnvraag (wie verdenk jij?), zodat niemand aan het tikken ziet wie wat is. */
(function (root) {
  'use strict';
  const ROLLEN = {
    wolf: { naam: 'Weerwolf', team: 'wolf', kort: 'Kies elke nacht met de andere weerwolven een slachtoffer. Overdag doe je onschuldig mee.', kleur: '#c0392b' },
    hoveling: { naam: 'Hoveling', team: 'hof', kort: 'Je hebt geen bijzondere gave. Zoek overdag de weerwolven en verban ze.', kleur: '#8e9bb5' },
    astroloog: { naam: 'Hofastroloog', team: 'hof', kort: 'Elke nacht lees je in de sterren de rol van één speler.', kleur: '#7c6cf2' },
    alchemist: { naam: 'Alchemist', team: 'hof', kort: 'Je hebt één levensdrank (redt het slachtoffer van vannacht) en één gifdrank (doodt iemand). Elk één keer.', kleur: '#2fbf71' },
    lijfwacht: { naam: 'Lijfwacht', team: 'hof', kort: 'Elke nacht bescherm je iemand tegen de weerwolven, ook jezelf mag. Niet twee nachten achter elkaar dezelfde.', kleur: '#2f80ed' },
    jachtmeester: { naam: 'Jachtmeester', team: 'hof', kort: 'Ga je dood, dan schiet je meteen nog één pijl af: die speler gaat met je mee.', kleur: '#b7791f' },
    hofdichter: { naam: 'Hofdichter', team: 'hof', kort: 'In de eerste nacht maak je twee spelers verliefd. Sterft de één, dan sterft de ander van verdriet.', kleur: '#e255a1' },
    hofnar: { naam: 'Hofnar', team: 'hof', kort: 'Word je verbannen, dan lacht het hof je uit en mag je blijven. Stemmen mag je dan niet meer.', kleur: '#f2c14e' }
  };
  const BIJZONDER = ['astroloog', 'alchemist', 'jachtmeester', 'lijfwacht', 'hofdichter', 'hofnar'];
  const MIN = 5;

  function wolvenVoor(n) { return n <= 6 ? 1 : n <= 10 ? 2 : 3; }
  /** Rollen verdelen. extra: welke bijzondere rollen meedoen (in deze volgorde, zolang er plek is). */
  function verdeel(n, extra, rnd) {
    rnd = rnd || Math.random;
    const w = wolvenVoor(n), rollen = Array(w).fill('wolf');
    for (const r of BIJZONDER) if ((extra || BIJZONDER).includes(r) && rollen.length < n - 1) rollen.push(r);
    while (rollen.length < n) rollen.push('hoveling');
    for (let i = rollen.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rollen[i], rollen[j]] = [rollen[j], rollen[i]]; }
    return rollen;
  }
  function nieuw(namen, opts, rnd) {
    opts = opts || {};
    const rollen = verdeel(namen.length, opts.extra, rnd);
    return {
      v: 1, fase: 'rollen', dag: 0, nacht: 0,
      spelers: namen.map((naam, i) => ({ naam, rol: rollen[i], leeft: true, stem: true, klaar: false })),
      koning: null, geliefden: null, lijfwachtVorige: null, drank: { leven: true, gif: true },
      acties: {}, wacht: [], log: [], nieuws: [], winnaar: null, kroon: opts.kroon !== false
    };
  }
  const leeft = (s, p) => !!(s.spelers[p] && s.spelers[p].leeft);
  const levend = s => s.spelers.map((x, i) => x.leeft ? i : -1).filter(i => i >= 0);
  const metRol = (s, r) => levend(s).filter(i => s.spelers[i].rol === r);
  const isWolf = (s, p) => s.spelers[p].rol === 'wolf';

  // ------------------------------------------------------------------ wie moet er nu iets doen?
  /** Taak van speler p in deze fase: {soort, keuzes:[spelers], ...} of null. */
  function taak(s, p) {
    const sp = s.spelers[p]; if (!sp) return null;
    if (s.fase === 'rollen') return sp.klaar || sp.weg ? null : { soort: 'rol' };
    if (s.fase === 'wacht') return taakWacht(s, p);
    if (!sp.leeft) return null;
    const f = TAAK_FASE[s.fase];
    return f ? f(s, p, sp) : null;
  }
  const gekozen = (s, p) => s.acties[p] != null;
  const klaarOfLeider = (s, p, sp) => (sp.klaar || s.leider ? null : { soort: 'verder' });
  /** Taak van een levende speler per fase. */
  const TAAK_FASE = {
    nacht: (s, p, sp) => (gekozen(s, p) ? null : taakNacht(s, p, sp.rol)),
    nacht2: (s, p, sp) => (gekozen(s, p) ? null : taakAlchemist(s, p, sp)),
    kroning: (s, p) => (gekozen(s, p) ? null : { soort: 'kroning', keuzes: levend(s) }),
    stemmen: (s, p, sp) => (gekozen(s, p) || !sp.stem ? null : { soort: 'stem', keuzes: levend(s).filter(i => i !== p) }),
    ochtend: klaarOfLeider, uitslag: klaarOfLeider,
  };
  /** De alchemist mag (zolang er drankjes zijn) redden en/of vergiftigen. */
  function taakAlchemist(s, p, sp) {
    if (!(sp.rol === 'alchemist' && (s.drank.leven || s.drank.gif))) return null;
    return { soort: 'alchemist', slachtoffer: s.slachtoffer, leven: s.drank.leven && s.slachtoffer != null, gif: s.drank.gif, keuzes: levend(s).filter(i => i !== p) };
  }
  /** Taak als het spel wacht op de Jachtmeester, de opvolger van de koning of een beslissing. */
  function taakWacht(s, p) {
    const w = s.wacht[0]; if (!w || w.p !== p) return null;
    if (w.soort === 'jager') return { soort: 'jager', keuzes: levend(s).filter(i => i !== p) };
    if (w.soort === 'opvolger') return { soort: 'opvolger', keuzes: levend(s).filter(i => i !== p) };
    if (w.soort === 'beslis') return { soort: 'beslis', keuzes: w.keuzes };
    return null;
  }
  /** Taak in de nacht, per rol (wie geen nachtrol heeft, doet alsof). */
  function taakNacht(s, p, r) {
    const alle = levend(s);
    if (r === 'wolf') return { soort: 'wolf', keuzes: alle.filter(i => !isWolf(s, i)) };
    if (r === 'astroloog') return { soort: 'astroloog', keuzes: alle.filter(i => i !== p) };
    if (r === 'lijfwacht') return { soort: 'lijfwacht', keuzes: alle.filter(i => i !== s.lijfwachtVorige) };
    if (r === 'hofdichter' && s.nacht === 1) return { soort: 'dichter', keuzes: alle };
    return { soort: 'schijn', keuzes: alle.filter(i => i !== p) };
  }
  /** Wie moet er nog iets doen? (lijst plekken) */
  const wachtOp = s => s.spelers.map((_, i) => taak(s, i) ? i : -1).filter(i => i >= 0);

  // ------------------------------------------------------------------ zetten
  /** Zet van speler p. a: {k:'klaar'} | {k:'kies', doel} | {k:'dichter', a, b} | {k:'alchemist', leven:bool, gif:doel|null}
      | {k:'schijn', doel}. Geeft true als het mocht. Gaat zelf door naar de volgende fase als iedereen klaar is
      (behalve als leider = true: dan wacht het op verder()). */
  function zet(s, p, a, rnd) {
    const t = taak(s, p); if (!t || !a) return false;
    const doe = ZETTEN[t.soort];
    if (!doe || !doe(s, p, a, t, d => t.keuzes && t.keuzes.includes(d))) return false;
    if (!s.leider) verder(s, rnd, true);
    return true;
  }
  function zetKlaar(s, p, a) { if (a.k !== 'klaar') return false; s.spelers[p].klaar = true; return true; }
  function zetKies(s, p, a, t, ok) {
    if (a.k !== 'kies' && a.k !== 'schijn') return false;
    if (t.soort === 'stem' && a.doel === -1) { s.acties[p] = -1; return true; }   // blanco
    if (!ok(a.doel)) return false;
    s.acties[p] = a.doel;
    if (t.soort === 'astroloog') s.gezien = Object.assign({}, s.gezien, { [p]: (s.gezien && s.gezien[p] || []).concat([{ nacht: s.nacht, doel: a.doel, rol: s.spelers[a.doel].rol }]) });
    return true;
  }
  function zetDichter(s, p, a, t, ok) {
    if (a.k !== 'dichter' || a.a === a.b || !ok(a.a) || !ok(a.b)) return false;
    s.acties[p] = [a.a, a.b]; s.geliefden = [a.a, a.b]; return true;
  }
  function zetAlchemist(s, p, a, t, ok) {
    if (a.k !== 'alchemist') return false;
    const leven = !!a.leven && t.leven, gif = a.gif != null && a.gif >= 0 && t.gif && ok(a.gif) ? a.gif : null;
    s.acties[p] = { leven, gif }; return true;
  }
  function zetWacht(s, p, a, t, ok) {
    if (a.k !== 'kies' || !ok(a.doel)) return false;
    s.wacht.shift();
    if (t.soort === 'jager') { nieuws(s, s.spelers[p].naam + ' (Jachtmeester) schiet een pijl op ' + s.spelers[a.doel].naam + '.'); sterf(s, a.doel, 'pijl'); }
    else if (t.soort === 'opvolger') { s.koning = a.doel; nieuws(s, s.spelers[a.doel].naam + ' draagt nu de kroon.'); }
    else verban(s, a.doel);
    return true;
  }
  const ZETTEN = {
    rol: zetKlaar, verder: zetKlaar,
    wolf: zetKies, astroloog: zetKies, lijfwacht: zetKies, schijn: zetKies, kroning: zetKies, stem: zetKies,
    dichter: zetDichter, alchemist: zetAlchemist,
    jager: zetWacht, opvolger: zetWacht, beslis: zetWacht,
  };
  function nieuws(s, t) { s.nieuws.push(t); s.log.push({ dag: s.dag, nacht: s.nacht, t }); }

  const HOE_DOOD = { wolf: 'is vannacht door de weerwolven gegrepen', gif: 'is vannacht vergiftigd', pijl: 'is geraakt door de pijl', verdriet: 'sterft van verdriet', verbannen: 'is verbannen van het hof' };
  /** Iemand gaat dood (met alle gevolgen). */
  function sterf(s, p, oorzaak) {
    const sp = s.spelers[p]; if (!sp || !sp.leeft) return;
    sp.leeft = false; sp.oorzaak = oorzaak;
    const R = ROLLEN[sp.rol].naam;
    const hoe = HOE_DOOD[oorzaak] || 'is dood';
    nieuws(s, sp.naam + ' ' + hoe + '. Het was ' + (sp.rol === 'wolf' ? 'een ' : 'de ') + R + '.');
    if (sp.rol === 'jachtmeester') s.wacht.push({ soort: 'jager', p });
    if (s.koning === p) { s.koning = null; if (levend(s).length > 1) s.wacht.push({ soort: 'opvolger', p }); }
    geliefdeSterftMee(s, p);
  }
  function geliefdeSterftMee(s, p) {
    if (!(s.geliefden && s.geliefden.includes(p))) return;
    const o = s.geliefden[0] === p ? s.geliefden[1] : s.geliefden[0];
    if (leeft(s, o)) sterf(s, o, 'verdriet');
  }
  function verban(s, p) {
    const sp = s.spelers[p];
    if (sp.rol === 'hofnar' && sp.stem) { sp.stem = false; nieuws(s, sp.naam + ' wordt verbannen… maar het is de Hofnar! Het hof lacht zich slap. ' + sp.naam + ' mag blijven, maar niet meer stemmen.'); return; }
    sterf(s, p, 'verbannen');
  }
  function telStemmen(s, acties) {
    const tel = {};
    for (const k in acties) { const d = acties[k]; if (d == null || d < 0) continue; tel[d] = (tel[d] || 0) + (s.koning === +k ? 2 : 1); }
    let max = 0; for (const d in tel) max = Math.max(max, tel[d]);
    const top = Object.keys(tel).filter(d => tel[d] === max).map(Number);
    return { tel, max, top };
  }
  /** Winnaar: 'hof', 'wolf', 'geliefden' of null. */
  function winnaar(s) {
    const L = levend(s);
    if (!L.length) return 'wolf';
    if (s.geliefden && L.length === 2 && L.every(i => s.geliefden.includes(i)) && isWolf(s, L[0]) !== isWolf(s, L[1])) return 'geliefden';
    const W = L.filter(i => isWolf(s, i)).length;
    if (W === 0) return 'hof';
    if (W >= L.length - W) return 'wolf';
    return null;
  }

  /** Na de nacht: het slachtoffer van de weerwolven (meeste stemmen, gelijk = toeval) en wie de lijfwacht beschermt. */
  function naNacht(s, rnd) {
    const wolven = metRol(s, 'wolf').filter(i => s.acties[i] != null);
    const t = telStemmen({ koning: null }, Object.fromEntries(wolven.map(i => [i, s.acties[i]])));
    s.slachtoffer = t.top.length ? t.top[Math.floor(rnd() * t.top.length)] : null;
    const lw = metRol(s, 'lijfwacht')[0];
    s.beschermd = lw != null && s.acties[lw] != null ? s.acties[lw] : null;
    s.lijfwachtVorige = s.beschermd;
    s.verdacht = Object.assign({}, s.acties);
    s.fase = 'nacht2'; s.acties = {}; s.tot = null;
    return true;
  }

  /** Wie sterft er vannacht? Het slachtoffer (tenzij beschermd of gered) en wie de gifdrank kreeg. */
  function nachtDoden(s, keuze) {
    let dood = s.slachtoffer;
    if (dood != null && s.beschermd === dood) dood = null;
    if (keuze && keuze.leven) { if (dood != null) dood = null; s.drank.leven = false; }
    const gif = keuze && keuze.gif != null ? keuze.gif : null;
    if (gif != null) s.drank.gif = false;
    return { dood, gif };
  }

  /** Meest verdacht (de schijnvraag van vannacht): minstens twee stemmen en geen gelijke stand. */
  function meestVerdacht(s) {
    const v = telStemmen({ koning: null }, s.verdacht || {});
    return v.max >= 2 && v.top.length === 1 && leeft(s, v.top[0]) ? v.top[0] : null;
  }
  /** De ochtend: de alchemist heeft gekozen, nu het nieuws van de nacht. */
  function naAlchemist(s) {
    const al = metRol(s, 'alchemist')[0], keuze = al != null ? s.acties[al] : null;
    s.nieuws = [];
    s.dag++; s.fase = 'ochtend'; s.acties = {}; s.spelers.forEach(x => { x.klaar = false; });
    const { dood, gif } = nachtDoden(s, keuze);
    if (dood == null && gif == null) nieuws(s, 'De zon komt op. Iedereen aan het hof is nog in leven!');
    if (dood != null) sterf(s, dood, 'wolf');
    if (gif != null && gif !== dood) sterf(s, gif, 'gif');
    s.meestVerdacht = meestVerdacht(s);
    s.slachtoffer = null;
    return naGevolgen(s, 'ochtend');
  }

  /** Na doden of verbannen: is het spel uit, of moet er eerst iemand kiezen (jager, opvolger, Kroon)? */
  function naGevolgen(s, fase) {
    if (eindeCheck(s)) return true;
    if (s.wacht.length) { s.naWacht = fase; s.fase = 'wacht'; }
    return true;
  }

  function naOchtend(s) {
    s.acties = {};
    if (s.kroon && s.koning == null && s.dag === 1) { s.fase = 'kroning'; return true; }
    s.fase = 'discussie'; s.nieuws = []; return true;
  }

  function naKroning(s, rnd) {
    const t = telStemmen({ koning: null }, s.acties);
    const k = t.top.length ? t.top[Math.floor(rnd() * t.top.length)] : levend(s)[0];
    s.koning = k; s.nieuws = []; nieuws(s, s.spelers[k].naam + ' is gekroond! Diens stem telt voortaan dubbel en bij gelijke stand beslist de Kroon.');
    s.acties = {}; s.fase = 'discussie'; return true;
  }

  function naStemmen(s) {
    const t = telStemmen(s, s.acties);
    s.stemUitslag = { tel: t.tel, acties: Object.assign({}, s.acties) };
    s.nieuws = []; s.acties = {}; s.spelers.forEach(x => { x.klaar = false; });
    s.fase = 'uitslag';
    if (!t.top.length) nieuws(s, 'Niemand kreeg stemmen. Niemand wordt verbannen.');
    else if (t.top.length === 1) verban(s, t.top[0]);
    else if (s.koning != null && leeft(s, s.koning)) { nieuws(s, 'De stemmen staken. De Kroon beslist.'); s.wacht.push({ soort: 'beslis', p: s.koning, keuzes: t.top }); }
    else nieuws(s, 'De stemmen staken en er is geen Kroon. Niemand wordt verbannen.');
    return naGevolgen(s, 'uitslag');
  }

  /** Per fase: wat er gebeurt als iedereen klaar is. */
  const VOLGENDE = {
    rollen: s => { naarNacht(s); return true; },
    nacht: naNacht,
    nacht2: naAlchemist,
    ochtend: naOchtend,
    kroning: naKroning,
    discussie: s => { s.fase = 'stemmen'; s.acties = {}; s.nieuws = []; return true; },
    stemmen: naStemmen,
    uitslag: s => { if (eindeCheck(s)) return true; naarNacht(s); return true; }
  };

  /** Klaar met wachten (jager, opvolger, Kroon)? Dan terug naar de fase van daarvoor. Geeft true als verder() daar stopt. */
  function wachtVoorbij(s) {
    if (s.wacht.length) { if (s.fase !== 'wacht') { s.naWacht = s.fase; s.fase = 'wacht'; } return 'nee'; }
    if (s.fase !== 'wacht') return '';
    s.fase = s.naWacht || 'ochtend'; s.naWacht = null;
    if (eindeCheck(s) || s.fase === 'uitslag' || s.fase === 'ochtend') return 'ja';
    return '';
  }

  /** Volgende fase als alles binnen is. auto: aangeroepen na een zet (dan niet door bij ochtend/uitslag zolang niet iedereen
      'verder' deed; de host kan ze met kracht = true toch doorzetten). */
  function verder(s, rnd, auto, kracht) {
    rnd = rnd || Math.random;
    if (s.fase === 'einde') return false;
    opruimen(s);
    const w = wachtVoorbij(s);
    if (w) return w === 'ja';
    if (wachtOp(s).length && !kracht) return false;
    const stap = Object.prototype.hasOwnProperty.call(VOLGENDE, s.fase) ? VOLGENDE[s.fase] : null;
    return stap ? stap(s, rnd) : false;
  }
  /** Wachtpunten waar niets meer te kiezen valt (bv. de opvolger als er niemand meer leeft) vervallen. */
  function opruimen(s) {
    while (s.wacht.length) {
      const w = s.wacht[0];
      const keuzes = w.soort === 'beslis' ? (w.keuzes || []).filter(i => leeft(s, i)) : levend(s).filter(i => i !== w.p);
      if (keuzes.length && (w.soort !== 'beslis' || leeft(s, w.p))) break;
      s.wacht.shift();
    }
  }
  function naarNacht(s) {
    s.nacht++; s.fase = 'nacht'; s.acties = {}; s.nieuws = []; s.spelers.forEach(x => { x.klaar = false; });
    // de hofdichter alleen de eerste nacht
  }
  function eindeCheck(s) {
    opruimen(s);
    if (s.wacht.length) return false;
    const w = winnaar(s);
    if (w) { s.winnaar = w; s.fase = 'einde'; return true; }
    return false;
  }

  /** Wat speler p mag weten (p = -1: de spelleider ziet alles). */
  /** Mag speler p (met rol `mijnRol`) de rol van speler i zien? */
  function zietRol(s, p, mijnRol, i, x) {
    if (i === p || !x.leeft) return true;
    if (mijnRol === 'wolf' && x.rol === 'wolf') return true;
    if (mijnRol && s.gezien && s.gezien[p] && s.gezien[p].some(g => g.doel === i)) return true;
    return x.rol === 'hofnar' && !x.stem;
  }
  /** Acties: alleen de eigen, en voor wolven die van de andere wolven in de nacht. */
  function zichtbareActies(s, p, mijnRol) {
    const a = {};
    for (const i in s.acties) {
      if (+i === p) a[i] = s.acties[i];
      else if (s.fase === 'nacht' && mijnRol === 'wolf' && s.spelers[i].rol === 'wolf') a[i] = s.acties[i];
      else if (s.fase === 'stemmen' || s.fase === 'kroning') a[i] = true;   // wel zien dat iemand gestemd heeft
    }
    return a;
  }
  /** Geheimen weghalen uit de kopie k voor speler p. */
  function verberg(s, p, mijnRol, k) {
    if (!(s.geliefden && s.geliefden.includes(p)) && mijnRol !== 'hofdichter') k.geliefden = null;
    k.gezien = s.gezien && s.gezien[p] ? { [p]: s.gezien[p] } : {};
    k.acties = zichtbareActies(s, p, mijnRol);
    if (!(mijnRol === 'alchemist' && s.fase === 'nacht2')) k.slachtoffer = null;
    delete k.beschermd; delete k.verdacht;
    if (mijnRol !== 'alchemist') k.drank = null;
    if (mijnRol !== 'lijfwacht') k.lijfwachtVorige = null;
    k.log = [];
  }
  function kijk(s, p) {
    const k = JSON.parse(JSON.stringify(s));
    const alles = p === -1 || s.fase === 'einde';
    const mijn = s.spelers[p], mijnRol = mijn ? mijn.rol : undefined;
    k.spelers.forEach((x, i) => { if (!(alles || zietRol(s, p, mijnRol, i, x))) x.rol = null; });
    if (!alles) verberg(s, p, mijnRol, k);
    k.taak = p >= 0 ? taak(s, p) : null;
    k.wachtOp = wachtOp(s).length;
    return k;
  }

  /** Uitslag voor speler p als het potje uit is (voor de kasteelpunten): 'w' als zijn kant won (ook als hij al dood is),
      anders 'v'; null zolang er geen winnaar is of p geen speler is. Winnen de geliefden, dan winnen alleen zij. */
  function uitslagVoor(s, p) {
    if (!s || !s.winnaar || !s.spelers || !s.spelers[p] || !s.spelers[p].rol) return null;
    if (s.winnaar === 'geliefden') return s.geliefden && s.geliefden.includes(p) ? 'w' : 'v';
    return (isWolf(s, p) ? 'wolf' : 'hof') === s.winnaar ? 'w' : 'v';
  }

  const api = { ROLLEN, BIJZONDER, MIN, wolvenVoor, verdeel, nieuw, taak, wachtOp, zet, verder, winnaar, kijk, levend, telStemmen, sterf, uitslagVoor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WEERW = api;
})(typeof window !== 'undefined' ? window : globalThis);
