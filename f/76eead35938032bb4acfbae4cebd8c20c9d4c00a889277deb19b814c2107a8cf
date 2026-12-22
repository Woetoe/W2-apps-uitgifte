/* W2 Apps — Voorraadkast: alles wat er in huis is, gedeeld via Samen (één voorraad per huishouden).

   Dit bestand is de gedeelde kern. Het wordt gebruikt door:
   - voorraad/index.html: de voorraad zelf (home met meldingen, vijf hoofdcategorieën, gerechten, boodschappen);
   - weekmenu/index.html: afboeken wat je kookte, "al in huis" bij de boodschappen, opmaken wat bijna over de datum is;
   - bier/index.html: de bieren in de voorraad (Bierkeuze kiest daaruit).
   Laden ná voorraad/kennis.js (vaste kennis: categorieën, bewaaradvies, synoniemen, vervangers).

   Item: { id, naam, merk, cat (afdeling van de boodschappenlijst of 'bier'),
           plek: vriezer | koelkast | kast (= berging voedsel) | drank | overig, sub (subcategorie),
           aantal (0 = op: grijs, blijft staan tot je hem weghaalt), hoeveelheid ('1 l'),
           in ('JJJJ-MM-DD' invoerdatum; in de vriezer: datum van invriezen of bereiden), gebruikt (laatst iets mee gedaan),
           tht ('JJJJ-MM-DD' of ''), ds ('tgt' of 'tht': soort datum), open ('JJJJ-MM-DD' geopend), thtDicht (datum van de dichte verpakking),
           zelf (zelfgemaakt, vriezer), herinner (vriezer: volgende herinnering), min (minimumvoorraad), notitie,
           nagekeken (THT voorbij maar nagekeken), vast (altijd in huis), bier: {stijl, bierId, profiel}, t, door }

   Opslag op dit apparaat: W2D 'voorraad' = {items, inst, logs}. Gedeeld via Samen als soort 'voorraad':
   'i:<id>' per item, 'inst' (instellingen voor iedereen) en 'g:<apparaat>' (geschiedenis van dat apparaat).

   Het rekenwerk staat los, zodat het in Node te testen is. */
(function (root) {
  const K = typeof module === 'object' && module.exports ? require('./kennis.js') : root.VoorraadKennis;

  // ---------------------------------------------------------------- vaste lijsten
  const PLEKKEN = K.HOOFD;
  const PLEK = Object.fromEntries(PLEKKEN.map(p => [p.id, p]));
  // Afdelingen zoals op de boodschappenlijst (samen/boodschappen.js), plus bier.
  const CATS = ['groente', 'brood', 'zuivel', 'vlees', 'voorraad', 'snacks', 'diepvries', 'drinken', 'bier', 'huishouden', 'verzorging', 'overig'];
  const CAT_EMOJI = { groente: '🥦', brood: '🍞', zuivel: '🧀', vlees: '🥩', voorraad: '🥫', snacks: '🍪', diepvries: '🧊', drinken: '🥤', bier: '🍺', huishouden: '🧻', verzorging: '🧴', overig: '📦' };
  const CAT_NAAM = { groente: 'Groente & fruit', brood: 'Brood', zuivel: 'Zuivel & eieren', vlees: 'Vlees, vis & vega', voorraad: 'Houdbaar', snacks: 'Snacks & snoep', diepvries: 'Diepvries', drinken: 'Drinken', bier: 'Bier', huishouden: 'Huishouden', verzorging: 'Verzorging', overig: 'Overig' };
  const SUBS = K.SUBS, SUB = K.SUB;
  /** Waar iets meestal staat als niemand het zegt. */
  function plekVoor(cat, naam) {
    if (cat === 'zuivel' || cat === 'vlees') return 'koelkast';
    if (cat === 'diepvries') return 'vriezer';
    if (cat === 'bier' || cat === 'drinken') return 'drank';
    if (cat === 'huishouden' || cat === 'verzorging') return 'overig';
    if (cat === 'groente') {   // fruit, aardappelen en uien in de kast, de rest in de koelkast
      const n = ' ' + N(naam) + ' ';
      return SUBS.kast.some(s => (s.id === 'fruit' || s.id === 'knol') && s.re.test(n)) ? 'kast' : 'koelkast';
    }
    return 'kast';
  }
  const subVoor = (naam, plek, cat) => K.subVoor(naam, plek, cat);
  const subVan = it => SUB[(it.plek || 'kast') + '/' + it.sub] || SUB[(it.plek || 'kast') + '/overig'] || (SUBS[it.plek] || SUBS.kast)[0];

  // ---------------------------------------------------------------- tekst
  const N = K.N;
  const cap = s => { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  // Woorden die niets zeggen over wát het is.
  const LEEG = new Set(['de', 'het', 'een', 'van', 'met', 'en', 'of', 'in', 'voor', 'vers', 'verse', 'gram', 'stuk', 'stuks', 'pak', 'zak', 'blik', 'pot', 'fles',
    'flessen', 'liter', 'ml', 'kg', 'g', 'gr', 'cl', 'l', 'x', 'bio', 'biologisch', 'biologische', 'naturel', 'grote', 'groot', 'klein', 'kleine', 'middel', 'mini',
    'extra', 'vomar', 'ah', 'jumbo', 'lidl', 'aldi', 'huismerk', 'per', 'los', 'naar', 'smaak', 'gesneden', 'gehakte', 'gesnipperd', 'fijngesneden', 'geraspt', 'geraspte']);
  /** Stam van een woord: meervoud en verkleinwoord eraf (tomaten → tomaat is te moeilijk, tomaten → tomat is goed genoeg om te vergelijken). */
  function stam(w) {
    if (w.length > 5 && /tjes$/.test(w)) return w.slice(0, -4);
    if (w.length > 4 && /jes$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /en$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && /[^s]s$/.test(w)) w = w.slice(0, -1);
    // tomaat/tomat, uien/ui: dubbele klinker gelijk trekken
    return w.replace(/([aeou])\1/g, '$1');
  }
  const woorden = s => N(s).split(' ').filter(w => w.length >= 2 && !LEEG.has(w) && !/^\d/.test(w)).map(stam).filter(w => w.length >= 2);

  // Woorden die zeggen hoe iets is (kleur, herkomst, smaak), niet wát het is. Alleen daarop telt een product niet als
  // hetzelfde: "rode pesto" is geen "rode kool". Hebben beide een kenmerk en verschillen die, dan is het een ander product
  // ("witte wijn" is geen "rode wijn", "chinese kool" geen "rode kool"); dezelfde productgroep (GROEPEN) gaat daar nog voor.
  const KENMERK = new Set(['rode', 'rood', 'witte', 'wit', 'gele', 'geel', 'groene', 'groen', 'zwarte', 'zwart', 'bruine', 'bruin', 'oranje', 'paarse', 'paars',
    'roze', 'blauwe', 'zoete', 'zoet', 'zure', 'zuur', 'pittige', 'pittig', 'milde', 'mild', 'gerookte', 'gerookt', 'gedroogde', 'gedroogd', 'gezouten', 'ongezouten',
    'chinese', 'italiaanse', 'griekse', 'japanse', 'thaise', 'mexicaanse', 'spaanse', 'franse', 'hollandse', 'indische', 'oosterse', 'instant']);
  // Producten waar de rest van de naam een smaak is: "Instant ramen kip" is ramen, geen kip; "Paprikachips" zijn geen paprika.
  const DRAGER = new Set(['ramen', 'noedels', 'noodles', 'mie', 'chips', 'soep', 'bouillon', 'saus', 'smaak', 'kruidenmix']);
  const DRAGER_ACHTER = /(soep|saus?|bouillon|chips?|smaak)$/;   // ook als laatste deel van een samengesteld woord (tomatensoep, pastasaus)
  function delen(s) {
    const w = N(s).split(' ').filter(x => x.length >= 2 && !LEEG.has(x) && !/^\d/.test(x));
    let kern = w.filter(x => !KENMERK.has(x));
    if (kern.some(x => DRAGER.has(x))) kern = kern.filter(x => DRAGER.has(x));
    return { kern: kern.map(stam).filter(x => x.length >= 2), kenmerk: w.filter(x => KENMERK.has(x)) };
  }

  // Korte woorden die in recepten vaak alleen staan ("kip", "ui"): alleen deze vormen tellen.
  const KORT = { kip: /^kip(filet|dij|pendij|gehakt|haas|schnitzel|stuk|reep|pen|poot|drumstick|vleugel)/, ui: /^(ui|uien|rode ?ui|uitje)$/, ei: /^(ei|eier|eiers)$/, vis: /^vis(filet|stick)/ };
  /** Hoe goed een product bij een stuk tekst past (0 = niet). "Rundergehakt" past bij "gehakt", "Halfvolle melk" bij "melk". */
  function past(naam, tekst) {
    const da = delen(naam), db = delen(tekst);
    const a = da.kern, b = db.kern;
    if (!a.length || !b.length) return 0;
    if (da.kenmerk.length && db.kenmerk.length && !da.kenmerk.some(k => db.kenmerk.includes(k))) return 0;
    let best = 0;
    for (const x of a) for (const y of b) best = Math.max(best, woordScore(x, y));
    return best >= 4 ? best : 0;
  }
  /** Hoe goed twee kernwoorden op elkaar lijken (0 = niet). */
  function woordScore(x, y) {
    if (x === y) return x.length + 2;
    const kort = Math.min(x.length, y.length);
    if (kort >= 4 && (x.endsWith(y) || y.endsWith(x))) return kort;   // rundergehakt ~ gehakt
    if (kort >= 5 && beginGelijk(x, y)) return kort - 1;   // kipfilet ~ kipfiletreepjes (niet: tomaten ~ tomatensoep)
    return kortPast(x, y) || kortPast(y, x) ? 4 : 0;   // kip ~ kipfilet, ui ~ uien
  }
  const beginGelijk = (x, y) => (x.startsWith(y) || y.startsWith(x)) && !DRAGER_ACHTER.test(x.length > y.length ? x : y);
  const kortPast = (x, y) => !!(KORT[x] && KORT[x].test(y));
  /** Het product in de kast dat het best bij de tekst past (ingrediënt, boodschap), of null. */
  function zoek(items, tekst, opts) {
    opts = opts || {};
    let best = null, bs = 0;
    for (const it of items || []) {
      if (teltNiet(it, opts) || (opts.zonderBier && it.cat === 'bier')) continue;
      const s = past(it.naam, tekst);
      if (beter(s, bs, it, best)) { best = it; bs = s; }
    }
    return best;
  }
  /** Past dit product (score s) beter dan het beste tot nu toe? Bij gelijke stand: eerst wat het eerst over de datum gaat. */
  const beter = (s, bs, it, best) => s > bs || (!!s && s === bs && tht(it) < tht(best));
  const tht = it => (it && it.tht) || '9999-12-31';
  /** Doet dit product niet mee bij het zoeken (op, of weggefilterd)? */
  const teltNiet = (it, opts) => (!opts.ookOp && !(it.aantal > 0)) || !!(opts.zonder && opts.zonder(it));

  // ---------------------------------------------------------------- slimmer zoeken: synoniemen, vervangers, typfouten
  /** De productgroep waar een tekst het duidelijkst bij hoort (index in K.GROEPEN), of -1. Bij twijfel (gelijke stand) geen. */
  const groepCache = new Map();
  function groepVan(tekst) {
    const key = N(tekst);
    if (groepCache.has(key)) return groepCache.get(key);
    let best = -1, bs = 0, gelijk = false;
    K.GROEPEN.forEach((g, i) => {
      let s = 0;
      for (const m of g) { if (N(m) === key) { s = 99; break; } s = Math.max(s, past(m, tekst)); }
      if (s > bs) { best = i; bs = s; gelijk = false; } else if (s && s === bs) gelijk = true;
    });
    const out = bs >= 6 && !gelijk ? best : -1;
    if (groepCache.size > 2000) groepCache.clear();
    groepCache.set(key, out);
    return out;
  }
  /** Zelfde product (met synoniemen): de score van past(), maar 0 als ze duidelijk bij een andere productgroep horen
      ("Jonge kaas" is geen "parmezaanse kaas"). Hoort de een bij een groep waar de ander ook in staat, dan telt het. */
  function zelfdeProduct(naam, tekst) {
    const ga = groepVan(naam), gb = groepVan(tekst);
    const p = past(naam, tekst);
    if (ga >= 0 && gb >= 0) return ga === gb ? Math.max(p, 7) : 0;
    return p;
  }
  /** Beste product in de voorraad voor een tekst, met synoniemen. */
  function zoekSlim(items, tekst, opts) {
    opts = opts || {};
    let best = null, bs = 0;
    for (const it of items || []) {
      if (teltNiet(it, opts)) continue;
      const s = zelfdeProduct(it.naam, tekst);
      if (s > bs || (s && s === bs && tht(it) < tht(best))) { best = it; bs = s; }
    }
    return best;
  }
  const lijkt = (naam, tekst) => zelfdeProduct(naam, tekst) > 0;
  /** Vervangers voor wat gevraagd wordt: [{item, soort: 'gelijk'|'aanpassen', tip, voor}] (beste eerst). */
  function vervangersVoor(items, tekst, opts) {
    opts = opts || {};
    const out = [], gezien = new Set();
    for (const [gevraagd, vervangers, soort, tip] of K.VERVANGERS) {
      if (!gevraagd.some(g => lijkt(g, tekst))) continue;
      for (const v of vervangers) {
        const it = zoekSlim(items, v, opts);
        if (!it || gezien.has(it.id)) continue;
        // Is het eigenlijk hetzelfde product? Dan is het geen vervanger.
        if (lijkt(it.naam, tekst)) continue;
        gezien.add(it.id);
        out.push({ item: it, soort, tip, voor: v });
      }
    }
    return out.sort((a, b) => (a.soort === 'gelijk' ? 0 : 1) - (b.soort === 'gelijk' ? 0 : 1));
  }
  // ---------------------------------------------------------------- soorten (rode kool → kool, tagliatelle → pasta)
  // Wat het huishouden zelf aanpaste (inst.soorten: genormaliseerde naam → soort-id, of '-' = geen soort). In de app vult
  // het browserdeel hieronder dit vanzelf met de gedeelde instellingen; in tests geef je opts.soorten mee.
  let eigenSoorten = () => ({});
  /** Soort van een naam: [soort-id] of ''. Eerst wat het huishouden koos, anders het woord dat het eerst in de naam staat
      ("Instant ramen kip" → noedels, "Witte bonen in tomatensaus" → bonen). */
  function soortVan(naam, eigen) {
    const n = N(naam);
    if (!n) return '';
    const e = eigen || eigenSoorten() || {};
    if (Object.prototype.hasOwnProperty.call(e, n)) return e[n] === '-' ? '' : (K.SOORT[e[n]] ? e[n] : '');
    return eersteSoort(n);
  }
  /** De soort waarvan het woord het eerst in de (genormaliseerde) naam staat; bij gelijke plek het langste woord. */
  function eersteSoort(n) {
    let best = '', pos = 1e9, len = 0;
    for (const s of K.SOORTEN) {
      const m = s.re.exec(n);
      if (!m) continue;
      const p = m.index + m[1].length, l = m[2].length;
      if (p < pos || (p === pos && l > len)) { best = s.id; pos = p; len = l; }
    }
    return best;
  }
  /** Soort van een product: wat bij het product zelf gekozen is ('-' = geen), anders zoals soortVan. */
  const soortVanItem = (it, eigen) => it && it.soort ? (it.soort === '-' ? '' : (K.SOORT[it.soort] ? it.soort : '')) : soortVan(it && it.naam, eigen);
  /** Woorden in een naam die de app niet kent maar die bijna een bekend woord zijn: [{woord, bedoel}] ("tagiliatelle" → tagliatelle). */
  function spelling(naam) {
    const uit = [];
    for (const w of N(naam).split(' ')) {
      if (w.length < 4 || K.WOORDEN.includes(w) || LEEG.has(w) || KENMERK.has(w)) continue;
      const best = bijnaWoord(w);
      if (best) uit.push({ woord: w, bedoel: best });
    }
    return uit;
  }
  /** Het bekende woord dat met een typfout of twee op w lijkt ('' = geen). */
  function bijnaWoord(w) {
    let best = '', bd = 9;
    for (const k of K.WOORDEN) { if (Math.abs(k.length - w.length) > 2) continue; const d = afstand(w, k); if (d < bd) { bd = d; best = k; } }
    return best && bd <= (w.length >= 8 ? 2 : 1) ? best : '';
  }

  /** Een ingrediënt naast de voorraad leggen: aanwezig, synoniem, vervanger (ook: zelfde soort) of ontbreekt. */
  function vergelijk(items, tekst, opts) {
    opts = opts || {};
    const direct = zoekSlim(items, tekst, opts);
    if (direct) {
      const syn = past(direct.naam, tekst) === 0;
      return { status: syn ? 'synoniem' : 'aanwezig', item: direct, gelijk: true, tip: syn ? 'Zelfde product, andere naam' : '' };
    }
    const v = vervangersVoor(items, tekst, opts)[0];
    if (v) return { status: 'vervanger', item: v.item, gelijk: v.soort === 'gelijk', tip: v.tip };
    // Niets bekends: een product van dezelfde soort (rode kool voor chinese kool, fusilli voor tagliatelle).
    return zelfdeSoort(items, tekst, opts) || { status: 'ontbreekt', item: null, gelijk: false, tip: '' };
  }
  /** Een product van dezelfde soort (vroegste datum eerst) als vervanger, of null. */
  function zelfdeSoort(items, tekst, opts) {
    const sv = soortVan(tekst, opts.soorten);
    if (!sv) return null;
    let best = null;
    for (const it of items || []) {
      if (teltNiet(it, opts)) continue;
      if (soortVanItem(it, opts.soorten) === sv && (!best || tht(it) < tht(best))) best = it;
    }
    return best ? { status: 'vervanger', item: best, gelijk: false, soort: sv, tip: `Zelfde soort (${K.SOORT[sv].naam.toLowerCase()}): smaak of bereiding kan iets anders zijn.` } : null;
  }
  /** Afstand tussen twee woorden (met omgedraaide letters als één fout: "mlek" ~ "melk"). */
  function afstand(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = cel(d, a, b, i, j);
    return d[a.length][b.length];
  }
  /** Eén vakje van de afstandstabel: weglaten, toevoegen, vervangen of twee letters omdraaien. */
  function cel(d, a, b, i, j) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    const v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    return i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? Math.min(v, d[i - 2][j - 2] + 1) : v;
  }
  const mag = w => w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0;
  /** Lijkt de zoekopdracht op de naam, met een typfout per woord? */
  function typfout(naam, q) {
    const a = N(naam).split(' ').filter(Boolean), b = N(q).split(' ').filter(w => w.length >= 3);
    if (!b.length) return false;
    return b.every(w => a.some(x => x === w || (mag(w) && afstand(x, w) <= mag(w)) || (x.length > w.length + 2 && mag(w) && afstand(x.slice(0, w.length), w) <= 1 && w.length >= 5) || (x.startsWith(w) && w.length >= 3)));
  }
  /** "Wat heb ik in huis?": zoek in alle categorieën. Geeft {exact: [item], vergelijkbaar: [{item, tip, soort}]}.
      Vergelijkbare producten alleen als er niets echts gevonden is (op = niet gevonden). */
  function zoekAlles(items, q) {
    const qn = N(q);
    if (!qn) return { exact: [], vergelijkbaar: [] };
    const sc = scores(items || [], q, qn);
    sc.sort((a, b) => (b.it.aantal > 0) - (a.it.aantal > 0) || b.s - a.s || a.it.naam.localeCompare(b.it.naam, 'nl'));
    const exact = sc.map(x => x.it);
    if (exact.some(it => it.aantal > 0)) return { exact, vergelijkbaar: [] };
    const verg = vervangersVoor(items, q).map(v => ({ item: v.item, tip: v.tip, soort: v.soort }));
    return { exact, vergelijkbaar: verg.slice(0, 5) };
  }

  /** De producten die bij de zoekvraag passen, met hun score. Typfouten alleen als er niets beters is ("brood" is geen "Spa rood"). */
  function scores(items, q, qn) {
    const sc = items.map(it => ({ it, s: zoekScore(it, q, qn) })).filter(x => x.s);
    return sc.length ? sc : items.filter(it => typfout(it.naam + ' ' + (it.merk || ''), q)).map(it => ({ it, s: 6 }));
  }
  /** Hoe goed een product bij een zoekvraag past: in naam/merk/notitie (10), zelfde product (8), zelfde groep (7). */
  function zoekScore(it, q, qn) {
    const hooi = N([it.naam, it.merk || '', it.notitie || ''].join(' '));
    if (hooi.includes(qn)) return 10;
    if (past(it.naam, q)) return 8;
    return groepVan(q) >= 0 && groepVan(q) === groepVan(it.naam) ? 7 : 0;
  }

  // ---------------------------------------------------------------- datums
  const pad = n => String(n).padStart(2, '0');
  const isoVan = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const plusDagen = (iso, n) => { const d = parse(iso); d.setDate(d.getDate() + n); return isoVan(d); };
  const plusMaanden = (iso, n) => { const d = parse(iso), dag = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(dag, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return isoVan(d); };
  const dagenTot = (iso, vandaag) => { const a = parse(iso), b = parse(vandaag); return a && b ? Math.round((a - b) / 864e5) : null; };
  const vroegste = (a, b) => !a ? b || '' : !b ? a : a < b ? a : b;
  /** 'over' (voorbij), 'vandaag', 'bijna' (binnen 3 dagen), 'ok' of '' (geen datum). */
  function status(it, vandaag) {
    if (!it.tht) return '';
    const d = dagenTot(it.tht, vandaag);
    return d == null ? '' : d < 0 ? 'over' : d === 0 ? 'vandaag' : d <= 3 ? 'bijna' : 'ok';
  }
  /** Een datum zoals mensen hem typen of zoals hij op een verpakking staat → 'JJJJ-MM-DD' (of ''). */
  function leesDatum(s, vandaag) {
    s = String(s || '').trim();
    if (!s) return '';
    const delen = datumDelen(s, vandaag);
    if (!delen) return '';
    const [y, mo, d] = delen;
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    const dt = new Date(y, mo - 1, d);
    if (dt.getMonth() !== mo - 1) return '';
    return isoVan(dt);
  }

  /** [jaar, maand, dag] uit '2026-12-24', '24-12-2026', '24/12/26' of '24.12' (zonder jaar: het eerstvolgende), of null. */
  function datumDelen(s, vandaag) {
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (m) return [+m[1], +m[2], +m[3]];
    m = /^(\d{1,2})[-/. ](\d{1,2})(?:[-/. ](\d{2,4}))?$/.exec(s);
    if (!m) return null;
    const d = +m[1], mo = +m[2];
    if (m[3]) return [+m[3] < 100 ? +m[3] + 2000 : +m[3], mo, d];
    const t = parse(vandaag);
    let y = t.getFullYear();
    if ((new Date(y, mo - 1, d) - t) / 864e5 < -60) y++;
    return [y, mo, d];
  }

  // ---------------------------------------------------------------- regels per categorie
  const VRIES_MAANDEN = 2;          // diepvries: na 2 maanden vragen wat ermee moet
  const BROOD_DAGEN = 4;            // vers brood: 4 dagen
  const LANG_DAGEN = 182;           // berging voedsel: een half jaar niets mee gedaan
  /** Vers brood (niet afbakbrood, crackers, wraps …): 4 dagen houdbaar vanaf de invoer. */
  const versBrood = it => (it.plek || 'kast') === 'kast' && it.sub === 'brood' && !/\b(afbak|afbakbrood|afbakbroodjes|beschuit|crackers?|knackebrod|wraps?|tortillas?|pita|naan|toast|ontbijtkoek|croutons|paneermeel)\b/.test(' ' + N(it.naam) + ' ');
  const vriesHerinner = it => it.herinner || (it.in ? plusMaanden(it.in, VRIES_MAANDEN) : '');
  const datumSoort = it => it.ds || (K.isTgt(it.naam, it.sub) && it.plek !== 'vriezer' ? 'tgt' : 'tht');
  /** Een half jaar niets mee gedaan (alleen berging voedsel, niet wat snel bederft). */
  function langStil(it, vandaag) {
    if ((it.plek || 'kast') !== 'kast' || !(it.aantal > 0) || ['brood', 'fruit', 'knol'].includes(it.sub)) return 0;
    const sinds = it.gebruikt || it.in;
    const d = sinds ? -dagenTot(sinds, vandaag) : 0;
    return d >= LANG_DAGEN ? d : 0;
  }
  const maandenTekst = d => { const m = Math.max(1, Math.round(d / 30.4)); return m === 1 ? '1 maand' : m + ' maanden'; };

  /** Hoe het ervoor staat (kleur en tekst van de kaart, volgorde op de homepage).
      kleur: groen (niets te doen), oranje (binnenkort), rood (nu aandacht), grijs (op).
      prio: 1 vandaag over de datum · 2 morgen · 3 al over de datum · 4 gebruiksregels (vriezer, half jaar) · 5 onder minimum · 6 binnenkort · 9 niets. */
  function toestand(it, vandaag) {
    if (!(it.aantal > 0)) return { kleur: 'grijs', soort: 'op', tekst: 'Op', prio: 99 };
    const opDatum = it.tht ? datumToestand(it, vandaag) : null;
    if (opDatum) return opDatum;
    if (it.plek === 'vriezer') {
      const lang = vriesToestand(it, vandaag);
      if (lang) return lang;
    }
    return regelToestand(it, vandaag);
  }
  /** Over de datum, vandaag of morgen (null = nog niet zo dichtbij). */
  function datumToestand(it, vandaag) {
    const d = dagenTot(it.tht, vandaag), tgt = datumSoort(it) === 'tgt';
    if (d < 0) {
      if (!tgt && it.nagekeken && dagenTot(it.nagekeken, vandaag) > -7) return { kleur: 'oranje', soort: 'nagekeken', tekst: 'Over de THT, nagekeken', prio: 8, dagen: d };
      return { kleur: 'rood', soort: 'over', tekst: overTekst(d, tgt), prio: 3, dagen: d, tgt };
    }
    if (d === 0) return { kleur: 'rood', soort: 'vandaag', tekst: it.open ? 'Geopend: vandaag opmaken' : 'Vandaag gebruiken', prio: 1, dagen: d, tgt };
    if (d === 1) return { kleur: 'rood', soort: 'morgen', tekst: 'Morgen over de datum', prio: 2, dagen: d, tgt };
    return null;
  }
  function overTekst(d, tgt) {
    if (tgt) return d === -1 ? 'Gisteren verlopen: niet meer eten' : `${-d} dagen verlopen: niet meer eten`;
    return d === -1 ? 'Sinds gisteren over de THT' : `${-d} dagen over de THT`;
  }
  /** Ligt al lang in de vriezer (null = nog niet). */
  function vriesToestand(it, vandaag) {
    const h = vriesHerinner(it);
    if (!h || dagenTot(h, vandaag) > 0) return null;
    const d = it.in ? -dagenTot(it.in, vandaag) : 0;
    return { kleur: 'rood', soort: 'vriezer', tekst: `Al ${maandenTekst(d)} ingevroren`, prio: 4, dagen: d };
  }
  /** Lang niet gebruikt, onder het minimum, binnenkort over de datum, of alles goed. */
  function regelToestand(it, vandaag) {
    const stil = langStil(it, vandaag);
    if (stil) return { kleur: 'rood', soort: 'lang', tekst: `Al ${maandenTekst(stil)} niet gebruikt`, prio: 4, dagen: stil };
    if (+it.min > 0 && it.aantal < +it.min) return { kleur: 'oranje', soort: 'min', tekst: `Bijna op (minimaal ${it.min})`, prio: 5 };
    if (it.tht) {
      const d = dagenTot(it.tht, vandaag);
      if (d <= 3) return { kleur: 'oranje', soort: 'bijna', tekst: `Nog ${d} dagen`, prio: 6, dagen: d };
    }
    return { kleur: 'groen', soort: 'ok', tekst: it.open ? 'Geopend' : 'Op voorraad', prio: 9 };
  }
  /** Wat aandacht nodig heeft, in de volgorde van de homepage: vandaag, morgen, al over, gebruiksregels, onder minimum, binnenkort. */
  function aandacht(items, vandaag) {
    const volg = x => x.item.plek === 'vriezer' ? vriesHerinner(x.item) || '9' : x.t.soort === 'lang' ? (x.item.gebruikt || x.item.in || '9') : tht(x.item);
    return (items || []).map(it => ({ item: it, t: toestand(it, vandaag) })).filter(x => x.t.prio <= 6)
      .sort((a, b) => a.t.prio - b.t.prio || (volg(a) < volg(b) ? -1 : volg(a) > volg(b) ? 1 : a.item.naam.localeCompare(b.item.naam, 'nl')));
  }
  /** Samenvatting voor het Overzicht van de app (W2D 'dash-voorraad'). */
  function samenvatting(items, vandaag) {
    const a = aandacht(items, vandaag).filter(x => x.t.prio <= 4);
    const n = s => a.filter(x => x.t.soort === s).length;
    return { vandaag: n('vandaag'), morgen: n('morgen'), over: n('over'), regels: n('vriezer') + n('lang'), totaal: a.length,
      eerst: a.slice(0, 3).map(x => ({ naam: x.item.naam, tekst: x.t.tekst, plek: x.item.plek })), t: Date.now() };
  }
  /** Automatische voorstellen voor de boodschappenlijst: [{key, tekst, status: 'potentieel'|'bijna', reden}]. */
  function lijstVoorstellen(items, vandaag) {
    const out = [], gezien = new Set();
    for (const it of items || []) {
      const v = voorstel(it, vandaag);
      if (v && !gezien.has(v.key)) { gezien.add(v.key); out.push(v); }
    }
    return out;
  }
  /** Het voorstel voor één product: oud vers brood of onder het minimum (null = niets). */
  function voorstel(it, vandaag) {
    if (versBrood(it) && it.aantal > 0 && it.tht && dagenTot(it.tht, vandaag) <= 0) return { key: 'brood:' + N(it.naam) + ':' + it.tht, tekst: it.naam, status: 'potentieel', reden: 'Vers brood is na 4 dagen aan vervanging toe' };
    if (!(+it.min > 0 && it.aantal < +it.min)) return null;
    const nog = it.aantal > 0;
    return { key: 'min:' + N(it.naam), tekst: it.naam, status: nog ? 'bijna' : 'potentieel', reden: nog ? `Nog ${it.aantal}, minimaal ${it.min}` : `Op (minimaal ${it.min})` };
  }
  /** Vaste id voor een voorstel op de boodschappenlijst: dezelfde op elke telefoon, dus nooit dubbel. */
  function voorstelId(key) {
    let h1 = 5381, h2 = 52711;
    for (let i = 0; i < key.length; i++) { const c = key.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; }
    return 'vk' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }

  // ---------------------------------------------------------------- de kast veranderen (alles op een kopie)
  const kopie = o => JSON.parse(JSON.stringify(o));
  const zelfde = (a, b) => N(a.naam) === N(b.naam) && (a.plek || 'kast') === (b.plek || 'kast') && !a.open && !b.open && zelfdeVries(a, b);
  /** In de vriezer telt ook de invriesdatum en of het zelfgemaakt is. */
  const zelfdeVries = (a, b) => a.plek !== 'vriezer' || ((a.in || '') === (b.in || '') && !!a.zelf === !!b.zelf);

  /** Een item van vóór december 2026 (of van een andere telefoon) netjes maken: plek, subcategorie, invoerdatum. */
  function normaal(it, vandaag) {
    const x = Object.assign({}, it);
    x.plek = goedePlek(x);
    if (!x.sub || !SUB[x.plek + '/' + x.sub]) x.sub = subVoor(x.naam, x.plek, x.cat);
    if (!x.in) x.in = x.t ? isoVan(new Date(x.t)) : vandaag;
    if (typeof x.aantal !== 'number' || !(x.aantal >= 0)) x.aantal = Math.max(0, Math.round(+x.aantal || 0));
    return x;
  }
  /** De plek van een oud item. Vroeger was er één "kast": drank en huishoudspullen hebben nu een eigen berging. */
  const NAAR_BERGING = { bier: 'drank', drinken: 'drank', huishouden: 'overig', verzorging: 'overig' };
  function goedePlek(x) {
    const plek = PLEK[x.plek] ? x.plek : plekVoor(x.cat, x.naam);
    return plek === 'kast' && NAAR_BERGING[x.cat] ? NAAR_BERGING[x.cat] : plek;
  }
  const isNormaal = it => !!(PLEK[it.plek] && it.sub && SUB[it.plek + '/' + it.sub] && it.in && typeof it.aantal === 'number' &&
    !(it.plek === 'kast' && ['bier', 'drinken', 'huishouden', 'verzorging'].includes(it.cat)));

  /** Nieuwe producten erbij. Hetzelfde product op dezelfde plek telt op (vroegste houdbaarheid blijft). Geeft {items, nieuw, bij, log}. */
  function erbij(items, nieuwe, opts) {
    opts = opts || {};
    const vandaag = opts.vandaag || isoVan(new Date());
    const out = kopie(items || []);
    let nieuw = 0, bij = 0;
    const log = [];
    for (const raw of nieuwe || []) {
      const n = schoon(raw, vandaag);
      if (!n) continue;
      if (zetErbij(out, n, vandaag, opts)) bij++; else nieuw++;
      log.push({ a: 'erbij', n: n.naam, x: n.aantal, p: n.plek });
    }
    return { items: out, nieuw, bij, log };
  }
  /** Eén schoon product in de kast: optellen bij hetzelfde product (true) of als nieuw product (false). */
  function zetErbij(out, n, vandaag, opts) {
    if (!n.in) n.in = vandaag;
    const al = out.find(x => zelfde(x, n));
    if (al) { voegBij(al, n, vandaag, opts); return true; }
    out.push(Object.assign(n, { id: n.id || nieuweId(opts), t: opts.t || Date.now() }, opts.door ? { door: opts.door } : {}));
    return false;
  }
  const nieuweId = opts => (opts.uid ? opts.uid() : 'v' + Math.random().toString(36).slice(2, 10));
  /** Product n telt op bij wat er al staat (al); de vroegste houdbaarheid blijft. Was het op, dan begint het opnieuw. */
  function voegBij(al, n, vandaag, opts) {
    const wasOp = !(al.aantal > 0);
    al.aantal = Math.min(999, (wasOp ? 0 : al.aantal || 0) + n.aantal);
    if (wasOp) { delete al.tht; delete al.nagekeken; al.in = n.in; delete al.opOp; }
    if (n.tht && (!al.tht || n.tht < al.tht)) al.tht = n.tht;
    vulAan(al, n);
    al.gebruikt = vandaag;
    al.t = opts.t || Date.now(); if (opts.door) al.door = opts.door;
  }
  /** Wat het bestaande product nog niet had, overnemen van het nieuwe. */
  function vulAan(al, n) {
    if (!al.hoeveelheid && n.hoeveelheid) al.hoeveelheid = n.hoeveelheid;
    if (n.bier && !al.bier) al.bier = n.bier;
    if (n.vast) al.vast = true;
    if (n.min && !al.min) al.min = n.min;
  }
  /** Eén product netjes maken (van Claude, van de bon, getypt). Geeft null als er geen naam is. */
  function schoon(p, vandaag) {
    if (!p) return null;
    const naam = cap(String(p.naam || '').replace(/\s+/g, ' ').slice(0, 60));
    if (!naam) return null;
    const cat = CATS.includes(p.cat) ? p.cat : 'overig';
    const plek = PLEK[p.plek] ? p.plek : plekVoor(cat, naam);
    const out = { naam, cat, plek, aantal: Math.max(1, Math.min(99, Math.round(+p.aantal || 1))) };
    out.sub = p.sub && SUB[plek + '/' + p.sub] ? p.sub : subVoor(naam, plek, cat);
    schoonTekst(p, out);
    schoonDatum(p, vandaag, out, plek);
    schoonExtra(p, out, cat, plek);
    return out;
  }
  /** Id, hoeveelheid en merk van een product (deel van schoon). */
  function schoonTekst(p, out) {
    if (p.id) out.id = String(p.id);
    if (p.hoeveelheid) out.hoeveelheid = String(p.hoeveelheid).slice(0, 20);
    if (p.merk) out.merk = String(p.merk).slice(0, 40);
  }
  /** Houdbaarheid en invoerdatum van een product (deel van schoon). */
  function schoonDatum(p, vandaag, out, plek) {
    let t = opgegevenTht(p, vandaag);
    const inDag = p.in ? leesDatum(p.in, vandaag || isoVan(new Date())) : '';
    if (inDag) out.in = inDag;
    // Vers brood: 4 dagen vanaf de invoer, als er niets op staat.
    if (!t && vandaag && versBrood(out)) t = plusDagen(out.in || vandaag, BROOD_DAGEN);
    // In de vriezer telt de invriesdatum, niet de datum op de verpakking.
    if (t && plek !== 'vriezer') out.tht = t;
  }
  /** De houdbaarheid zoals opgegeven (datum, of een aantal dagen); een datum die al lang voorbij is of absurd ver weg telt niet. */
  function opgegevenTht(p, vandaag) {
    const t = gelezenTht(p, vandaag);
    const dagen = +p.houdbaar_dagen;
    if (!t && vandaag && dagen > 0 && dagen <= 400) return plusDagen(vandaag, Math.round(dagen));
    return t;
  }
  /** De datum die op het product staat, als die te geloven is ('' = geen). */
  function gelezenTht(p, vandaag) {
    const t = p.tht ? leesDatum(p.tht, vandaag || isoVan(new Date())) : '';
    if (!t || !vandaag) return t;
    const d = dagenTot(t, vandaag);
    return d < -30 || d > 3 * 366 ? '' : t;
  }
  /** De overige velden van een product (deel van schoon). */
  function schoonExtra(p, out, cat, plek) {
    if (p.ds === 'tgt' || p.ds === 'tht') out.ds = p.ds;
    if (plek === 'vriezer' && p.zelf) out.zelf = true;
    if (+p.min > 0) out.min = Math.min(99, Math.round(+p.min));
    if (p.notitie) out.notitie = String(p.notitie).slice(0, 200);
    if (p.vast) out.vast = true;
    schoonBier(p, out, cat);
  }
  /** Bierkaart, bierstijl en alcohol (alleen bij bier). */
  function schoonBier(p, out, cat) {
    if (p.bier && typeof p.bier === 'object') out.bier = kopie(p.bier);
    if (cat !== 'bier') return;
    if (BIERSTIJLEN.includes(p.bierstijl)) out.bierstijl = p.bierstijl;
    if (+p.alcohol >= 0 && +p.alcohol <= 20 && p.alcohol !== '' && p.alcohol != null) out.alcohol = Math.round(+p.alcohol * 10) / 10;
  }
  /** Aantal veranderen (−1, +1). Op = grijs (aantal 0), tot je hem weghaalt. Geeft {items, item, op}. */
  function tel(items, id, d, vandaag) {
    const out = kopie(items || []);
    const it = out.find(x => x.id === id);
    if (!it) return { items: out, item: null, op: false };
    const was = it.aantal || 0;
    it.aantal = Math.max(0, was + d);
    it.t = Date.now();
    if (vandaag) it.gebruikt = vandaag;
    if (it.aantal > 0) return { items: out, item: it, op: false };
    if (vandaag) it.opOp = vandaag;
    delete it.nagekeken;
    // Een geopende verpakking die op is, of iets dat al op was: helemaal weg.
    const weg = it.open || was === 0;
    return { items: weg ? out.filter(x => x !== it) : out, item: it, op: true };
  }
  /** Eén stuk openen. Bij meer stuks gaat er één apart (alleen dat pak krijgt "geopend"); de rest blijft dicht.
      dagen = hoe lang het na openen goed blijft (null = maakt niet uit). De datum van de dichte verpakking blijft leidend als die eerder is.
      Geeft {items, item (het geopende stuk)}. */
  function openen(items, id, opts) {
    opts = opts || {};
    const vandaag = opts.vandaag || isoVan(new Date());
    const out = kopie(items || []);
    const it = out.find(x => x.id === id);
    if (!it || !(it.aantal > 0)) return { items: out, item: null };
    const doel = it.aantal > 1 && !it.open ? losStuk(out, it, opts) : it;
    maakOpen(doel, vandaag, opts);
    return { items: out, item: doel };
  }
  /** Het stuk dat open gaat: datum van openen, nieuwe houdbaarheid en eventueel een andere plek. */
  function maakOpen(doel, vandaag, opts) {
    doel.open = vandaag;
    if (!doel.thtDicht && doel.tht) doel.thtDicht = doel.tht;
    if (opts.dagen != null && opts.dagen >= 0) doel.tht = vroegste(doel.thtDicht || '', plusDagen(vandaag, Math.round(opts.dagen)));
    if (opts.plek && PLEK[opts.plek] && opts.plek !== doel.plek) { doel.plek = opts.plek; doel.sub = subVoor(doel.naam, doel.plek, doel.cat); }
    doel.gebruikt = vandaag; doel.t = Date.now();
    if (opts.door) doel.door = opts.door;
  }
  /** Eén stuk van een product apart zetten (zonder 'altijd in huis' en minimum). */
  function losStuk(out, it, opts) {
    it.aantal -= 1; it.t = Date.now();
    const doel = Object.assign(kopie(it), { id: nieuweId(opts), aantal: 1 });
    delete doel.vast; delete doel.min;
    out.push(doel);
    return doel;
  }
  /** Invriezen (wat bijna over de datum gaat, of een restje): naar de vriezer met vandaag als invriesdatum. */
  function invriezen(items, id, opts) {
    opts = opts || {};
    const vandaag = opts.vandaag || isoVan(new Date());
    const out = kopie(items || []);
    const it = out.find(x => x.id === id);
    if (!it || !(it.aantal > 0)) return { items: out, item: null };
    const n = Math.max(1, Math.min(it.aantal, opts.aantal || it.aantal));
    let doel = it;
    if (n < it.aantal) { it.aantal -= n; doel = Object.assign(kopie(it), { id: opts.uid ? opts.uid() : 'v' + Math.random().toString(36).slice(2, 10), aantal: n }); out.push(doel); }
    Object.assign(doel, { plek: 'vriezer', in: vandaag, gebruikt: vandaag, t: Date.now() });
    doel.sub = subVoor(doel.naam, 'vriezer', doel.cat);
    ['tht', 'thtDicht', 'open', 'nagekeken', 'herinner', 'ds'].forEach(k => delete doel[k]);
    if (opts.zelf) doel.zelf = true;
    return { items: out, item: doel };
  }

  // ---------------------------------------------------------------- afboeken na het koken
  // Wat je meestal niet in één keer opmaakt: staat erbij, maar niet aangevinkt.
  const RESTJE = /^(zout|peper|olie|olijfolie|zonnebloemolie|azijn|suiker|bloem|boter|roomboter|margarine|sojasaus|ketjap|mosterd|ketchup|mayonaise|sambal|kerrie|paprikapoeder|kruiden|bouillon|bouillonblokje|bouillonblokjes|honing|knoflook|tomatenpuree)$/;
  /** Ingrediënten van een recept naast de kast leggen. Geeft [{item, regel, aan}] (elk product één keer). */
  function afboekVoorstel(items, regels) {
    const out = [], gezien = new Set();
    for (const r of regels || []) {
      const it = zoek(items, r, { zonderBier: true });
      if (!it || gezien.has(it.id)) continue;
      gezien.add(it.id);
      out.push({ item: it, regel: r, aan: !RESTJE.test(N(it.naam)) });
    }
    return out;
  }
  /** Dagen uit het weekmenu (laatste 3 dagen, vandaag pas vanaf 19 uur) waarvan nog niet is afgeboekt. dagen = {datum: m}. */
  function teAfboeken(dagen, vandaag, uur) {
    return Object.entries(dagen || {}).filter(([d, m]) => {
      const n = dagenTot(d, vandaag);
      if (n == null || n < -3 || n > 0 || (n === 0 && uur < 19)) return false;
      return m && (m.opt || m.recept) && !m.afgeboekt;
    }).map(([d]) => d).sort();
  }

  // ---------------------------------------------------------------- wat je ermee doet
  /** Wat binnenkort over de datum gaat (status over/vandaag/bijna), vroegste eerst. */
  const bijnaOp = (items, vandaag) => (items || []).filter(it => it.aantal > 0 && ['over', 'vandaag', 'bijna'].includes(status(it, vandaag))).sort((a, b) => tht(a) < tht(b) ? -1 : 1);
  /** Herinneringen voor de app (W2.publish('herinneringen-voorraad')): de dag voordat iets over de datum gaat, en de dag dat iets 2 maanden in de vriezer ligt. */
  function herinneringen(items, vandaag) {
    const uit = (items || []).filter(it => it.aantal > 0 && it.tht && it.cat !== 'bier').map(it => {
      const d = dagenTot(it.tht, vandaag);
      if (d == null || d < 0 || d > 30) return null;
      const datum = d >= 1 ? plusDagen(it.tht, -1) : vandaag;
      return { id: 'vk-' + it.id + '-' + it.tht, titel: `${CAT_EMOJI[it.cat] || '📦'} ${it.naam}`, tekst: d >= 1 ? 'Morgen over de datum: maak hem vandaag op' : 'Vandaag over de datum', datum, open: 'voorraad/index.html' };
    }).filter(Boolean);
    (items || []).filter(it => it.aantal > 0 && it.plek === 'vriezer').forEach(it => {
      const h = vriesHerinner(it), d = h ? dagenTot(h, vandaag) : null;
      if (d == null || d < 0 || d > 60) return;
      uit.push({ id: 'vk-vr-' + it.id + '-' + h, titel: `🧊 ${it.naam}`, tekst: 'Ligt al 2 maanden in de vriezer. Eten, weggooien of langer bewaren?', datum: h, open: 'voorraad/index.html' });
    });
    return uit;
  }
  // ---------------------------------------------------------------- claimen voor een gerecht (Weekmenu, F3)
  /* Item.claim = { door (Samen-lid), naam, gerecht, dag ('JJJJ-MM-DD'), aantal }. Wie een gerecht plant, pakt de
     ingrediënten die hij ervoor gebruikt: de ander ziet een slotje en die producten tellen bij hem niet meer mee voor
     Gerechten en de voorstellen. Een claim vervalt vanzelf twee dagen na de dag van het gerecht, en bij afboeken. */
  /** De claim van een item als hij nog geldt, anders null. */
  function claimVan(it, vandaag) {
    const c = it && it.claim;
    if (!c || typeof c !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(c.dag || '')) return null;
    if (vandaag && dagenTot(c.dag, vandaag) < -1) return null;
    return c;
  }
  /** Door een ander geclaimd (ik = mijn Samen-lid-id; zonder Samen telt een claim van "niemand" als van mij). */
  const claimAnder = (it, vandaag, ik) => { const c = claimVan(it, vandaag); return !!c && (c.door || '') !== (ik || ''); };
  /** Claimen: ids → items met een claim (wat al van een ander is blijft van de ander, tenzij overnemen). Geeft { items, gepakt, bezet }. */
  function claimen(items, ids, wie, opts) {
    opts = opts || {};
    const out = kopie(items || []), gepakt = [], bezet = [];
    for (const id of ids || []) {
      const it = out.find(x => x.id === id);
      if (!it || !(it.aantal > 0)) continue;
      if (claimAnder(it, opts.vandaag, wie.door) && !opts.overnemen) { bezet.push(it); continue; }
      it.claim = nieuweClaim(it, wie, opts);
      it.t = Date.now();
      gepakt.push(it);
    }
    return { items: out, gepakt, bezet };
  }
  function nieuweClaim(it, wie, opts) {
    return { door: wie.door || '', naam: String(wie.naam || '').slice(0, 30), gerecht: String(opts.gerecht || '').slice(0, 80), dag: opts.dag, aantal: Math.max(1, Math.min(it.aantal, +((opts.aantal || {})[it.id]) || 1)) };
  }
  /** Claims van één gerecht (of van één item) weghalen. */
  function ontclaimen(items, filter) {
    const out = kopie(items || []);
    let n = 0;
    for (const it of out) if (it.claim && filter(it.claim, it)) { delete it.claim; it.t = Date.now(); n++; }
    return { items: out, n };
  }

  /** Voor het weekmenu: wat er in huis is, met de termen die het weekmenu herkent en het aantal dagen tot de datum. */
  const voorWeekmenu = (items, vandaag, termen, ik) => (items || []).filter(it => it.aantal > 0 && !claimAnder(it, vandaag, ik) && it.cat !== 'bier' && it.cat !== 'huishouden' && it.cat !== 'verzorging' && it.plek !== 'drank' && it.plek !== 'overig')
    .map(it => ({ n: it.naam, termen: termen(it.naam), dagen: it.tht ? dagenTot(it.tht, vandaag) : null })).filter(x => x.termen.length);

  const { lijstNaarPlek, uitSamenLijst, inzicht } =
    (typeof module === 'object' && module.exports ? require('./kast-lijst.js') : root.W2VoorraadLijst)({ N, cap, CATS, plekVoor, subVoor, isoVan, dagenTot, plusDagen });

  // ---------------------------------------------------------------- Claude: foto → producten
  // Bierstijlen van Bierkeuze (bier/data.js, STIJLEN); een test bewaakt dat ze gelijk blijven.
  const BIERSTIJLEN = ['pils', 'helles', 'lichtlager', 'witbier', 'weizen', 'dunkelweizen', 'blond', 'tripel', 'goudenstrong', 'dubbel', 'quadrupel', 'bok', 'saison', 'ipa', 'neipa', 'sessionipa', 'dipa', 'paleale', 'amber', 'brownale', 'marzen', 'dunkel', 'schwarzbier', 'altbier', 'rauchbier', 'porter', 'stout', 'milkstout', 'oatmealstout', 'imperialstout', 'barleywine', 'scotchale', 'winterbier', 'kriek', 'oudekriek', 'framboise', 'fruitbier', 'geuze', 'vlaamsrood', 'gose', 'berliner', 'sour', 'radler', 'alcoholvrij', 'alcoholvrijweizen', 'honingbier', 'chili', 'mexlager'];
  const { MODELLEN, TOOL, verzoek, verzoekTekst, offUrl, eanGoed, offProduct, antwoord, foutTekst } =
    (typeof module === 'object' && module.exports ? require('./kast-claude.js') : root.W2VoorraadClaude)({ CATS, BIERSTIJLEN, schoon, cap, plekVoor });

  /** Een soort onthouden voor een naam (voor het hele huishouden): nieuwe inst. soort '' = weer vanzelf, '-' = geen soort. */
  function soortLeren(inst, naam, soort) {
    const n = N(naam), uit = Object.assign({}, inst || {});
    const m = Object.assign({}, uit.soorten || {});
    if (!n) return uit;
    if (!soort) delete m[n]; else m[n] = soort;
    uit.soorten = m;
    return uit;
  }

  /** Controlescherm na een foto of inspreken: − mag tot 0 (dan doet de regel niet mee), + tot 99. */
  function stapHerkend(aantal, d) { return Math.max(0, Math.min(99, (Math.round(+aantal) || 0) + (+d || 0))); }

  const api = {
    K, BIERSTIJLEN, stapHerkend, verzoekTekst, PLEKKEN, PLEK, SUBS, SUB, subVan, subVoor, CATS, CAT_EMOJI, CAT_NAAM, MODELLEN, plekVoor, N, woorden, past, zoek, status, leesDatum,
    dagenTot, plusDagen, plusMaanden, isoVan, erbij, schoon, tel, openen, invriezen, normaal, isNormaal, afboekVoorstel, teAfboeken, bijnaOp, herinneringen, voorWeekmenu, claimVan, claimAnder, claimen, ontclaimen,
    TOOL, verzoek, antwoord, foutTekst, RESTJE, toestand, aandacht, samenvatting, lijstVoorstellen, voorstelId, versBrood, vriesHerinner, datumSoort, langStil,
    VRIES_MAANDEN, BROOD_DAGEN, LANG_DAGEN, groepVan, zelfdeProduct, zoekSlim, vervangersVoor, vergelijk, afstand, typfout, zoekAlles, inzicht,
    offUrl, eanGoed, offProduct, lijstNaarPlek, uitSamenLijst, naOpenen: K.naOpenen, naOpenenKoel: K.naOpenenKoel,
    SOORTEN: K.SOORTEN, SOORT: K.SOORT, soortVan, soortVanItem, spelling, soortLeren
  };

  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // In de app / browser: de opslag op dit apparaat, het delen via Samen en Claude staan in kast-app.js
  // (laden direct na dit bestand). Dat bestand krijgt hier de kern mee.
  root.W2VoorraadKern = { api, kopie, zetEigenSoorten: f => { eigenSoorten = f; } };
})(typeof window !== 'undefined' ? window : this);
