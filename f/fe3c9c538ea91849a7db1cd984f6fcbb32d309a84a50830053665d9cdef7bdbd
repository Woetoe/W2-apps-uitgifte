/* Infiltrant — spelregels (geen scherm). Eigen versie van het bekende woordspel met een infiltrant, op één telefoon die rondgaat.
   - Iedereen krijgt stiekem een woord. De burgers hebben allemaal hetzelfde woord, de infiltranten een woord dat erop lijkt.
     Blanco krijgt geen woord en moet bluffen. Infiltranten weten standaard niet dat ze infiltrant zijn (instelbaar).
   - Elke ronde zegt iedereen om de beurt één woord of korte omschrijving bij zijn woord. Daarna wordt er gestemd
     (wijzen of geheim op de telefoon) en ligt er iemand uit; zijn rol wordt onthuld.
   - Ligt Blanco eruit, dan mag hij nog één keer het woord van de burgers raden. Goed = Blanco wint meteen.
   - De burgers winnen als alle infiltranten en Blanco's eruit liggen. Is er nog maar één burger over, dan winnen
     de infiltranten en Blanco's die nog meedoen.
   Punten per potje: burger 2 (alle burgers als de burgers winnen), infiltrant 10 en Blanco 6 (alleen wie nog meedoet,
   of Blanco die het woord raadt). Alles in de staat is gewone JSON (bewaren in localStorage kan zo).
   In node: module.exports = { maak, ... }. */
(function (root) {
  'use strict';
  const DATA = root.INFILTRANT_DATA || (typeof require === 'function' ? require('./woorden.js') : null);
  const MIN_SPELERS = 3, MAX_SPELERS = 20;
  const PUNTEN = { burger: 2, infiltrant: 10, blanco: 6 };
  const ROL = {
    burger: { naam: 'Burger', meer: 'Burgers' },
    infiltrant: { naam: 'Infiltrant', meer: 'Infiltranten' },
    blanco: { naam: 'Blanco', meer: "Blanco's" }
  };

  /* ---------- toeval (zit in de staat, dus na herladen gaat het gewoon verder) ---------- */
  function r(st) {   // mulberry32 met de staat als teller
    st.seed = (st.seed + 0x6D2B79F5) >>> 0;
    let t = st.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (st, n) => Math.floor(r(st) * n);
  function hussel(st, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(st, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---------- aantallen ---------- */
  /** Meeste infiltranten + Blanco's samen: de burgers moeten aan het begin in de meerderheid zijn. */
  const maxTegen = n => Math.max(1, Math.ceil(n / 2) - 1);
  /** Wat we aanraden bij n spelers. */
  function aanbevolen(n) {
    const inf = n <= 6 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : 4;
    const blanco = n <= 4 ? 0 : n <= 14 ? 1 : 2;
    return { inf, blanco };
  }

  /* ---------- woorden ---------- */
  const pakket = id => DATA.PAKKETTEN.find(p => p.id === id) || null;
  const sleutel = p => p.map(w => w.toLowerCase()).sort().join('|');
  /** Eigen paren uit tekst: één per regel, "koffie / thee" (ook | , ; of ' - ' als scheiding). */
  function eigenUit(tekst) {
    const uit = [], gezien = new Set();
    for (const regel of String(tekst || '').split('\n').slice(0, 300)) {
      const s = regel.trim().replace(/\s+/g, ' ');
      if (!s) continue;
      const d = s.split(/\s*[/|;,]\s*|\s+-\s+/).map(w => w.trim().slice(0, 40)).filter(Boolean);
      if (d.length !== 2 || d[0].toLowerCase() === d[1].toLowerCase()) continue;
      const k = sleutel(d);
      if (gezien.has(k)) continue;
      gezien.add(k); uit.push(d);
    }
    return uit;
  }
  /** Alle paren uit de gekozen pakketten plus de eigen paren, zonder dubbele. */
  function paren(pakketten, eigen) {
    const uit = [], gezien = new Set();
    const bij = p => { const k = sleutel(p); if (!gezien.has(k)) { gezien.add(k); uit.push(p.slice()); } };
    for (const id of pakketten || []) { const p = pakket(id); if (p) p.paren.forEach(bij); }
    for (const p of eigen || []) if (Array.isArray(p) && p.length === 2) bij(p);
    return uit;
  }
  /** Fouten bij bijna-goed raden wegpoetsen: hoofdletters, accenten, lidwoord en leestekens tellen niet. */
  function kaal(w) {
    return String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/^\s*(de|het|een|'t|the|a|an)\s+/, '').replace(/[^a-z0-9]/g, '');
  }
  const zelfdeWoord = (a, b) => !!kaal(a) && kaal(a) === kaal(b);

  /* ---------- spelers ---------- */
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
  /** Waarom dit spel nog niet kan beginnen ('' = het kan). */
  function bezwaar(o) {
    const n = schoonNamen(o.spelers).length;
    if (n < MIN_SPELERS) return `Infiltrant kan vanaf ${MIN_SPELERS} spelers. Zet er nog ${MIN_SPELERS - n} bij.`;
    const inf = o.inf | 0, bl = o.blanco | 0;
    if (inf + bl < 1) return 'Er moet minstens één infiltrant of Blanco meedoen.';
    if (inf + bl > maxTegen(n)) return `Met ${n} spelers kunnen er hoogstens ${maxTegen(n)} infiltranten en Blanco's samen meedoen, anders zijn de burgers niet in de meerderheid.`;
    if (!paren(o.pakketten, o.eigen).length) return 'Kies minstens één woordpakket of zet eigen woordparen erbij.';
    return '';
  }

  /** Nieuw potje. o = { spelers: [namen in de kring], inf, blanco, pakketten, eigen: [[a,b]], weetRol, stemwijze ('wijzen'|'geheim'),
      gebruikt: [sleutels van paren die al geweest zijn], seed }. */
  function maak(o) {
    const namen = schoonNamen(o.spelers), n = namen.length;
    const st = { seed: (o.seed != null ? o.seed : Math.floor(Math.random() * 4294967296)) >>> 0, weetRol: !!o.weetRol,
      stemwijze: o.stemwijze === 'geheim' ? 'geheim' : 'wijzen', gebruikt: (o.gebruikt || []).slice(-1000) };
    // woordpaar: eentje dat nog niet geweest is; zijn ze allemaal geweest, dan begint de stapel opnieuw
    const alle = paren(o.pakketten, o.eigen);
    let over = alle.filter(p => !st.gebruikt.includes(sleutel(p)));
    if (!over.length) { const weg = new Set(alle.map(sleutel)); st.gebruikt = st.gebruikt.filter(k => !weg.has(k)); over = alle; }
    const paar = over[ri(st, over.length)];
    st.gebruikt.push(sleutel(paar));
    const om = r(st) < .5;
    st.woorden = { burger: om ? paar[1] : paar[0], infiltrant: om ? paar[0] : paar[1] };
    // rollen
    const inf = Math.max(0, o.inf | 0), bl = Math.max(0, o.blanco | 0);
    const plekken = hussel(st, namen.map((_, i) => i));
    const rollen = namen.map(() => 'burger');
    plekken.slice(0, inf).forEach(i => { rollen[i] = 'infiltrant'; });
    plekken.slice(inf, inf + bl).forEach(i => { rollen[i] = 'blanco'; });
    st.spelers = namen.map((naam, i) => ({ naam, rol: rollen[i], uit: false, ronde: 0 }));
    st.fase = 'delen';   // delen → beschrijf → stem → onthul → (gok) → beschrijf … → klaar
    st.deel = 0;         // wie nu zijn woord bekijkt
    st.ronde = 0; st.volgorde = []; st.stem = null; st.laatste = -1; st.gok = null; st.winnaar = null; st.punten = null;
    st.log = [];         // per ronde: { ronde, uit (index of -1), rol }
    return st;
  }

  const meedoen = st => st.spelers.map((s, i) => i).filter(i => !st.spelers[i].uit);
  const tel = (st, rol) => st.spelers.filter(s => !s.uit && s.rol === rol).length;
  /** Wat speler i op zijn kaart ziet. */
  function kaart(st, i) {
    const s = st.spelers[i];
    if (s.rol === 'blanco') return { rol: 'blanco', woord: '', weet: true };
    return { rol: s.rol, woord: st.woorden[s.rol], weet: s.rol === 'burger' ? false : st.weetRol };
  }
  /** Speler `deel` heeft zijn woord gezien; na de laatste begint de eerste ronde. */
  function gezien(st) {
    if (st.fase !== 'delen') return false;
    st.deel++;
    if (st.deel >= st.spelers.length) nieuweRonde(st);
    return true;
  }
  /** Volgorde om te praten: met de kring mee, vanaf een willekeurige speler die geen Blanco is (als dat kan). */
  function nieuweRonde(st) {
    st.ronde++;
    const in_ = meedoen(st), geenBl = in_.filter(i => st.spelers[i].rol !== 'blanco');
    const start = (geenBl.length ? geenBl : in_)[ri(st, (geenBl.length ? geenBl : in_).length)];
    const k = in_.indexOf(start);
    st.volgorde = in_.slice(k).concat(in_.slice(0, k));
    st.fase = 'beschrijf'; st.stem = null; st.laatste = -1; st.gok = null;
  }

  /* ---------- stemmen ---------- */
  /** Iedereen is geweest: naar het stemmen. Bij geheim stemmen gaat de telefoon langs iedereen die nog meedoet. */
  function naarStemmen(st) {
    if (st.fase !== 'beschrijf') return false;
    st.fase = 'stem';
    st.stem = { kand: meedoen(st), kiezers: st.volgorde.slice(), i: 0, op: [], her: false };
    return true;
  }
  const kiezer = st => st.stem && st.stem.i < st.stem.kiezers.length ? st.stem.kiezers[st.stem.i] : -1;
  /** Geheime stem van de huidige kiezer op speler `op` (niet op jezelf, alleen op een kandidaat). */
  function stem(st, op) {
    const s = st.stem, k = kiezer(st);
    if (st.fase !== 'stem' || k < 0 || op === k || !s.kand.includes(op)) return false;
    s.op.push(op); s.i++;
    return true;
  }
  const allesGestemd = st => !!st.stem && st.stem.i >= st.stem.kiezers.length;
  /** Telling van de geheime stemmen: { telling: [per speler], meeste: [indexen] }. */
  function telling(st) {
    const t = st.spelers.map(() => 0);
    for (const op of st.stem ? st.stem.op : []) t[op]++;
    const max = Math.max(0, ...t);
    return { telling: t, meeste: max ? t.map((x, i) => i).filter(i => t[i] === max) : [] };
  }
  /** Na het geheim stemmen: 'uit' (er ligt iemand uit), 'her' (gelijk: herstemming tussen de gelijken)
      of 'niemand' (ook bij de herstemming gelijk: niemand eruit, volgende ronde). */
  function stemKlaar(st) {
    if (st.fase !== 'stem' || !allesGestemd(st)) return '';
    const { meeste } = telling(st);
    if (meeste.length === 1) { schakelUit(st, meeste[0]); return 'uit'; }
    if (!st.stem.her && meeste.length > 1) {
      st.stem = { kand: meeste, kiezers: st.volgorde.slice(), i: 0, op: [], her: true };
      return 'her';
    }
    st.log.push({ ronde: st.ronde, uit: -1, rol: '' });
    nieuweRonde(st);
    return 'niemand';
  }
  /** Speler i ligt eruit (na wijzen of stemmen). Geeft zijn rol terug. */
  function schakelUit(st, i) {
    if (st.fase !== 'stem' || !st.spelers[i] || st.spelers[i].uit) return '';
    const s = st.spelers[i];
    s.uit = true; s.ronde = st.ronde;
    st.laatste = i; st.fase = 'onthul';
    st.log.push({ ronde: st.ronde, uit: i, rol: s.rol });
    return s.rol;
  }
  /** Na de onthulling: Blanco mag raden, anders kijken of het potje klaar is. Geeft de nieuwe fase terug. */
  function verder(st) {
    if (st.fase !== 'onthul') return st.fase;
    if (st.spelers[st.laatste].rol === 'blanco') { st.fase = 'gok'; return st.fase; }
    return controleer(st);
  }
  /** Blanco raadt het woord van de burgers. Goed = Blanco wint meteen. Fout = de uitslag blijft staan (de burgers mogen
      hem bij een tikfout nog goedkeuren met tochGoed) tot naGok het spel verder laat gaan. */
  function gok(st, woord) {
    if (st.fase !== 'gok' || st.gok) return null;
    const goed = zelfdeWoord(woord, st.woorden.burger);
    st.gok = { woord: String(woord || '').trim().slice(0, 40), goed };
    if (goed) einde(st, 'blanco', [st.laatste]);
    return goed;
  }
  /** De burgers keuren een foute gok toch goed (tikfout, meervoud, net een ander woord voor hetzelfde). */
  function tochGoed(st) {
    if (st.fase !== 'gok' || !st.gok || st.gok.goed) return false;
    st.gok.goed = true; st.gok.toch = true;
    einde(st, 'blanco', [st.laatste]);
    return true;
  }
  /** Na een foute gok: verder met het spel. Geeft de nieuwe fase terug. */
  function naGok(st) {
    if (st.fase !== 'gok' || !st.gok || st.gok.goed) return st.fase;
    return controleer(st);
  }
  function controleer(st) {
    const b = tel(st, 'burger'), tegen = tel(st, 'infiltrant') + tel(st, 'blanco');
    if (!tegen) { einde(st, 'burgers'); return st.fase; }
    if (b <= 1) { einde(st, 'infiltranten'); return st.fase; }
    nieuweRonde(st);
    return st.fase;
  }
  function einde(st, wie, blanco) {
    st.fase = 'klaar'; st.winnaar = wie;
    st.punten = st.spelers.map((s, i) => {
      if (wie === 'burgers') return s.rol === 'burger' ? PUNTEN.burger : 0;
      if (wie === 'blanco') return blanco.includes(i) ? PUNTEN.blanco : 0;
      return !s.uit && s.rol !== 'burger' ? PUNTEN[s.rol] : 0;
    });
  }
  /** Wie er gewonnen heeft, in woorden voor op het scherm. */
  function winnaarTekst(st) {
    if (st.winnaar === 'burgers') return 'De burgers winnen!';
    if (st.winnaar === 'blanco') return 'Blanco raadt het woord!';
    if (st.winnaar === 'infiltranten') {
      const inf = tel(st, 'infiltrant'), bl = tel(st, 'blanco');
      if (inf && bl) return 'De infiltranten en Blanco winnen!';
      if (bl) return bl > 1 ? "De Blanco's winnen!" : 'Blanco wint!';
      return inf > 1 ? 'De infiltranten winnen!' : 'De infiltrant wint!';
    }
    return '';
  }
  /** Tussenstand van een avond bijwerken: stand = { naam: punten }. Geeft de nieuwe stand terug. */
  function telOp(stand, st) {
    const uit = Object.assign({}, stand || {});
    st.spelers.forEach((s, i) => { uit[s.naam] = (uit[s.naam] || 0) + ((st.punten && st.punten[i]) || 0); });
    return uit;
  }
  /** Ranglijst van de avond, met gedeelde plekken. */
  function ranglijst(stand, namen) {
    const rij = (namen || Object.keys(stand || {})).map(naam => ({ naam, punten: (stand && stand[naam]) || 0 }))
      .sort((a, b) => b.punten - a.punten || a.naam.localeCompare(b.naam, 'nl'));
    let plek = 0;
    rij.forEach((x, k) => { if (k === 0 || x.punten !== rij[k - 1].punten) plek = k + 1; x.plek = plek; });
    return rij;
  }

  const API = { MIN_SPELERS, MAX_SPELERS, PUNTEN, ROL, DATA, maxTegen, aanbevolen, pakket, sleutel, eigenUit, paren, kaal, zelfdeWoord,
    schoonNamen, bezwaar, maak, meedoen, tel, kaart, gezien, nieuweRonde, naarStemmen, kiezer, stem, allesGestemd, telling, stemKlaar,
    schakelUit, verder, gok, tochGoed, naGok, controleer, winnaarTekst, telOp, ranglijst };
  root.INFILTRANT = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
