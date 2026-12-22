/* Explosie — spelregels (geen scherm). Eigen partyspel op één telefoon die rondgaat.
   Spelvormen:
   - wie   "Wie zou…?": iedereen wijst tegelijk (wijzen) of stemt om de beurt geheim op de telefoon (geheim).
           Wie de meeste vingers of stemmen krijgt, ontploft.
   - bom   Hete bom: een categorie, de houder noemt iets en tikt Door!; de lont is geheim (alleen het tikken wordt sneller).
           Wie de telefoon heeft als de bom ontploft, ontploft.
   - team  Teamstrijd: twee teams, dezelfde categorie, om de beurt zo veel mogelijk noemen voor de lont op is.
           Het team met minder goede antwoorden ontploft (gelijk = niemand).
   - mix   Feestmix: Wie zou…? en Hete bom door elkaar (Wie zou…? pas vanaf 3 spelers).
   Wie het minst ontplofte, wint. Alles in de staat is gewone JSON (bewaren in localStorage kan zo).
   In node: module.exports = { maak, nieuweRonde, ... }. */
(function (root) {
  'use strict';
  const DATA = root.EXPLOSIE_DATA || (typeof require === 'function' ? require('./vragen.js') : null);
  const MODI = {
    mix: { naam: 'Feestmix', min: 2 },
    wie: { naam: 'Wie zou…?', min: 3 },
    bom: { naam: 'Hete bom', min: 2 },
    team: { naam: 'Teamstrijd', min: 4 }
  };
  // Lont van de Hete bom in milliseconden: [kortst, langst]. Niemand weet hoe lang hij precies is.
  const LONT = { kort: [8000, 20000], normaal: [15000, 35000], lang: [25000, 55000] };
  const TEAMTIJD = [20, 30, 45];
  const MAX_SPELERS = 16;

  /* ---------- toeval (zit in de staat, dus na herladen gaat het gewoon verder) ---------- */
  function r(st) {   // mulberry32 met de staat als teller
    st.seed = (st.seed + 0x6D2B79F5) >>> 0;
    let t = st.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (st, n) => Math.floor(r(st) * n);
  function hussel(st, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(st, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---------- vragen ---------- */
  const pakket = id => DATA.PAKKETTEN.find(p => p.id === id) || null;
  /** Alle vragen van één soort ('wie' of 'cat') uit de gekozen pakketten plus eigen vragen, zonder dubbele. */
  function vragen(pakketten, eigen, soort) {
    const uit = [];
    for (const id of pakketten || []) { const p = pakket(id); if (p) uit.push(...p[soort]); }
    for (const v of ((eigen || {})[soort] || [])) { const s = String(v || '').trim(); if (s) uit.push(s); }
    return [...new Set(uit)];
  }
  /** Eigen tekst opschonen: één per regel, "Wie …" krijgt een vraagteken. */
  function eigenUit(tekst, soort) {
    const regels = String(tekst || '').split('\n').map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 300);
    if (soort !== 'wie') return [...new Set(regels.map(s => s.slice(0, 120)))];
    return [...new Set(regels.map(s => {
      let v = s.slice(0, 160);
      if (!/^wie\b/i.test(v)) v = 'Wie ' + v.charAt(0).toLowerCase() + v.slice(1);
      if (!/[?!.]$/.test(v)) v += '?';
      return v;
    }))];
  }
  /** Kies een vraag die nog niet geweest is; is alles op, dan begint de stapel opnieuw. gebruikt = lijst teksten (wordt bijgewerkt). */
  function kies(st, lijst, gebruikt) {
    if (!lijst.length) return null;
    let vrij = lijst.filter(v => !gebruikt.includes(v));
    if (!vrij.length) { gebruikt.length = 0; vrij = lijst.slice(); }
    const v = vrij[ri(st, vrij.length)];
    gebruikt.push(v);
    while (gebruikt.length > 2000) gebruikt.shift();
    return v;
  }
  function opdracht(st) {
    const l = DATA.OPDRACHTEN.concat(st.pakketten.includes('pikant') ? DATA.OPDRACHTEN_PIKANT : []);
    return kies(st, l, st.gebruikt.opd);
  }

  /* ---------- spel maken ---------- */
  function schoonNamen(namen) {
    const uit = [];
    for (const n of namen || []) {
      let s = String(n || '').trim().replace(/\s+/g, ' ').slice(0, 20);
      if (!s) continue;
      let k = s, i = 2;
      while (uit.some(x => x.toLowerCase() === k.toLowerCase())) k = s + ' ' + (i++);
      uit.push(k);
    }
    return uit.slice(0, MAX_SPELERS);
  }
  /** Kan het spel beginnen? Geeft een zin terug als het niet kan, anders ''. */
  const modusVan = o => (MODI[o.modus] ? o.modus : 'mix');
  const pakkettenVan = o => (o.pakketten || []).filter(pakket);
  function bezwaar(o) {
    const namen = schoonNamen(o.spelers), m = modusVan(o);
    if (namen.length < MODI[m].min) return `${MODI[m].naam} kan vanaf ${MODI[m].min} spelers. Zet er nog ${MODI[m].min - namen.length} bij.`;
    const pk = pakkettenVan(o);
    const eigen = o.eigen || {};
    return pakketBezwaar(m, namen, pk, eigen);
  }
  function pakketBezwaar(m, namen, pk, eigen) {
    const wieNodig = m === 'wie' || (m === 'mix' && namen.length >= 3), catNodig = m !== 'wie';
    if (wieNodig && !vragen(pk, eigen, 'wie').length) return 'Kies minstens één pakket of zet eigen Wie zou…?-vragen erbij.';
    if (catNodig && !vragen(pk, eigen, 'cat').length) return 'Kies minstens één pakket of zet eigen categorieën erbij.';
    return '';
  }
  /** Nieuw spel. o = { spelers: [namen], modus, stemwijze, pakketten, eigen: {wie, cat}, lengte (rondes, 0 = eindeloos),
      lont, teamtijd, straf, seed, gebruikt: {wie, cat, opd} } */
  function maak(o) {
    const fout = bezwaar(o);
    if (fout) throw new Error(fout);
    const namen = schoonNamen(o.spelers);
    const st = Object.assign({
      v: 1,
      modus: modusVan(o),
      stemwijze: o.stemwijze === 'geheim' ? 'geheim' : 'wijzen',
      spelers: namen.map(naam => ({ naam, boem: 0 })),
      teams: null,
      pakketten: pakkettenVan(o),
      eigen: kopieLijsten(o.eigen, ['wie', 'cat'])
    }, instellingen(o), {
      gebruikt: kopieLijsten(o.gebruikt, ['wie', 'cat', 'opd']),
      rondeNr: 0, ronde: null, laatsteSoort: null, log: []
    });
    if (st.modus === 'team') verdeelTeams(st);
    return st;
  }
  /** { naam: kopie van de lijst } voor elke naam (een ontbrekende lijst wordt leeg). */
  const kopieLijsten = (bron, namen) => Object.fromEntries(namen.map(n => [n, ((bron || {})[n] || []).slice()]));
  /** Lengte, lont, teamtijd, straf en zaadje, binnen de grenzen. */
  function instellingen(o) {
    return {
      lengte: Math.max(0, Math.min(99, +o.lengte || 0)),
      lont: LONT[o.lont] ? o.lont : 'normaal',
      teamtijd: TEAMTIJD.includes(+o.teamtijd) ? +o.teamtijd : 30,
      straf: !!o.straf,
      seed: (o.seed == null ? Math.floor(Math.random() * 4294967296) : +o.seed) >>> 0
    };
  }
  /** Twee teams, zo eerlijk mogelijk verdeeld (bij een oneven aantal heeft team 1 er een meer). */
  function verdeelTeams(st, namen) {
    const idx = hussel(st, st.spelers.map((_, i) => i)), half = Math.ceil(idx.length / 2);
    const nm = namen || (st.teams ? st.teams.map(t => t.naam) : ['Team Lont', 'Team Kruit']);
    st.teams = [
      { naam: nm[0], leden: idx.slice(0, half).sort((a, b) => a - b), boem: 0 },
      { naam: nm[1], leden: idx.slice(half).sort((a, b) => a - b), boem: 0 }
    ];
    return st.teams;
  }

  /* ---------- rondes ---------- */
  const klaar = st => st.lengte > 0 && st.rondeNr >= st.lengte && !(st.ronde && !st.ronde.klaar);
  function soortVoor(st) {
    if (st.modus !== 'mix') return st.modus;
    const wieKan = st.spelers.length >= 3 && vragen(st.pakketten, st.eigen, 'wie').length > 0;
    if (!wieKan) return 'bom';
    // Door elkaar, maar nooit drie keer hetzelfde achter elkaar.
    const vorige = st.log.slice(-2).map(x => x.soort);
    if (vorige.length === 2 && vorige[0] === vorige[1]) return vorige[0] === 'wie' ? 'bom' : 'wie';
    return r(st) < 0.5 ? 'wie' : 'bom';
  }
  function lontDuur(st) { const [a, b] = LONT[st.lont]; return Math.round(a + r(st) * (b - a)); }
  /** Volgende ronde, of null als het spel klaar is. */
  function nieuweRonde(st) {
    if (klaar(st)) return null;
    const soort = soortVoor(st);
    st.rondeNr++;
    let R;
    if (soort === 'wie') {
      R = { soort, vraag: kies(st, vragen(st.pakketten, st.eigen, 'wie'), st.gebruikt.wie), wijze: st.stemwijze, stemmen: {}, kiezer: 0 };
    } else if (soort === 'bom') {
      R = { soort, vraag: kies(st, vragen(st.pakketten, st.eigen, 'cat'), st.gebruikt.cat), houder: ri(st, st.spelers.length), duur: lontDuur(st), eindigt: 0, door: 0 };
    } else {
      R = { soort, vraag: kies(st, vragen(st.pakketten, st.eigen, 'cat'), st.gebruikt.cat), beurt: (st.rondeNr - 1) % 2, gedaan: [false, false], score: [0, 0], duur: st.teamtijd * 1000, eindigt: 0 };
      R.eerste = R.beurt;
    }
    R.nr = st.rondeNr; R.slachtoffers = null; R.opdracht = null; R.klaar = false;
    st.ronde = R; st.laatsteSoort = soort;
    return R;
  }

  /* Hete bom */
  function startLont(st, nu) { const R = st.ronde; if (R && (R.soort === 'bom' || R.soort === 'team') && !R.eindigt) R.eindigt = nu + R.duur; return R.eindigt; }
  function door(st) { const R = st.ronde; if (!R || R.soort !== 'bom' || R.klaar) return -1; R.houder = (R.houder + 1) % st.spelers.length; R.door++; return R.houder; }
  /** Tijd tussen twee tikken: rustig bij een volle lont, razendsnel vlak voor de knal. Hangt alleen af van de tijd die nog over is. */
  function tikTussen(resterend) {
    const s = Math.max(0, resterend) / 1000;
    if (s > 12) return 900; if (s > 8) return 650; if (s > 5) return 420; if (s > 3) return 260; if (s > 1.5) return 150; return 80;
  }
  function bomOntploft(st) { const R = st.ronde; if (!R || R.soort !== 'bom' || R.klaar) return null; return boem(st, [R.houder]); }

  /* Wie zou…? */
  function stem(st, gekozen) {
    const R = st.ronde; if (!R || R.soort !== 'wie' || R.klaar || R.kiezer >= st.spelers.length) return false;
    if (gekozen === R.kiezer || gekozen < 0 || gekozen >= st.spelers.length) return false;   // niet op jezelf
    R.stemmen[R.kiezer] = gekozen; R.kiezer++;
    return true;
  }
  const allesGestemd = st => !!st.ronde && st.ronde.soort === 'wie' && st.ronde.kiezer >= st.spelers.length;
  function telling(st) { const t = st.spelers.map(() => 0); for (const k in st.ronde.stemmen) t[st.ronde.stemmen[k]]++; return t; }
  function meeste(t) { const m = Math.max(0, ...t); return m ? t.map((n, i) => n === m ? i : -1).filter(i => i >= 0) : []; }
  /** Einde van een Wie zou…?-ronde. Bij wijzen geeft de groep zelf aan wie de meeste vingers kreeg (meer dan één mag bij gelijkspel). */
  function wieKlaar(st, gewezen) {
    const R = st.ronde; if (!R || R.soort !== 'wie' || R.klaar) return null;
    if (R.wijze === 'geheim') { R.telling = telling(st); return boem(st, meeste(R.telling)); }
    return boem(st, [...new Set((gewezen || []).filter(i => i >= 0 && i < st.spelers.length))]);
  }

  /* Teamstrijd */
  function teamPunt(st, d) { const R = st.ronde; if (!R || R.soort !== 'team' || R.klaar) return 0; R.score[R.beurt] = Math.max(0, R.score[R.beurt] + (d || 1)); return R.score[R.beurt]; }
  /** Lont op voor het team dat aan de beurt was. Geeft 'wissel' (nu het andere team) of het resultaat van boem. */
  function teamKlaar(st) {
    const R = st.ronde; if (!R || R.soort !== 'team' || R.klaar) return null;
    R.gedaan[R.beurt] = true; R.eindigt = 0;
    if (!R.gedaan[1 - R.beurt]) { R.beurt = 1 - R.beurt; return 'wissel'; }
    const [a, b] = R.score;
    return boem(st, a === b ? [] : [a < b ? 0 : 1]);
  }

  /* Ontploffen */
  function boem(st, wie) {
    const R = st.ronde;
    R.slachtoffers = wie.slice(); R.klaar = true;
    if (R.soort === 'team') for (const t of wie) st.teams[t].boem++;
    else for (const i of wie) st.spelers[i].boem++;
    if (st.straf && wie.length) R.opdracht = opdracht(st);
    st.log.push({ nr: R.nr, soort: R.soort, vraag: R.vraag, wie: wie.slice() });
    if (st.log.length > 200) st.log.shift();
    return R;
  }
  /** Iemand mag halverwege meedoen of stoppen (niet tijdens een lopende ronde). */
  function spelerErbij(st, naam) {
    if (st.ronde && !st.ronde.klaar) return false;
    const n = schoonNamen(st.spelers.map(s => s.naam).concat([naam]));
    if (n.length <= st.spelers.length) return false;
    st.spelers.push({ naam: n[n.length - 1], boem: 0 });
    if (st.teams) { const t = st.teams[0].leden.length <= st.teams[1].leden.length ? 0 : 1; st.teams[t].leden.push(st.spelers.length - 1); }
    return true;
  }
  function spelerWeg(st, i) {
    if ((st.ronde && !st.ronde.klaar) || st.spelers.length <= MODI[st.modus].min || i < 0 || i >= st.spelers.length) return false;
    st.spelers.splice(i, 1);
    if (st.teams) for (const t of st.teams) t.leden = t.leden.filter(x => x !== i).map(x => x > i ? x - 1 : x);
    st.log.forEach(l => { if (l.soort !== 'team') l.wie = l.wie.filter(x => x !== i).map(x => x > i ? x - 1 : x); });
    return true;
  }

  /** Eindstand: wie het minst ontplofte bovenaan. Bij Teamstrijd per team. Gelijke stand = zelfde plek. */
  function ranglijst(st) {
    const rij = (st.modus === 'team' ? st.teams.map((t, i) => ({ i, naam: t.naam, boem: t.boem })) : st.spelers.map((s, i) => ({ i, naam: s.naam, boem: s.boem })))
      .sort((a, b) => a.boem - b.boem || a.naam.localeCompare(b.naam, 'nl'));
    let plek = 0;
    rij.forEach((x, k) => { if (k === 0 || x.boem !== rij[k - 1].boem) plek = k + 1; x.plek = plek; });
    const max = rij.length ? rij[rij.length - 1].boem : 0;
    rij.forEach(x => { x.titel = x.plek === 1 ? 'Bomvrij' : (x.boem === max && max > 0 ? 'Kruitvat' : ''); });
    return rij;
  }

  const API = { MODI, LONT, TEAMTIJD, MAX_SPELERS, DATA, pakket, vragen, eigenUit, schoonNamen, bezwaar, maak, verdeelTeams, nieuweRonde, klaar,
    startLont, door, tikTussen, bomOntploft, stem, allesGestemd, telling, meeste, wieKlaar, teamPunt, teamKlaar, spelerErbij, spelerWeg, ranglijst };
  root.EXPLOSIE = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
