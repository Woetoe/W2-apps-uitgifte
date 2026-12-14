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
  const MODELLEN = [
    { id: 'claude-sonnet-5-5', naam: 'Nauwkeurig (Sonnet)', uitleg: 'Leest ook de afkortingen op een kassabon goed. ± 1–2 cent per foto.' },
    { id: 'claude-haiku-5-5', naam: 'Snel en goedkoop (Haiku)', uitleg: 'Minder dan een tiende cent per foto, maar mist vaker iets op een bon.' }
  ];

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
    for (const x of a) for (const y of b) {
      let s = 0;
      if (x === y) s = x.length + 2;
      else if (x.length >= 4 && y.length >= 4 && (x.endsWith(y) || y.endsWith(x))) s = Math.min(x.length, y.length);   // rundergehakt ~ gehakt
      else if (x.length >= 5 && y.length >= 5 && (x.startsWith(y) || y.startsWith(x)) && !DRAGER_ACHTER.test(x.length > y.length ? x : y)) s = Math.min(x.length, y.length) - 1;   // kipfilet ~ kipfiletreepjes (niet: tomaten ~ tomatensoep)
      else if (KORT[x] && KORT[x].test(y) || KORT[y] && KORT[y].test(x)) s = 4;   // kip ~ kipfilet, ui ~ uien
      if (s > best) best = s;
    }
    return best >= 4 ? best : 0;
  }
  /** Het product in de kast dat het best bij de tekst past (ingrediënt, boodschap), of null. */
  function zoek(items, tekst, opts) {
    opts = opts || {};
    let best = null, bs = 0;
    for (const it of items || []) {
      if (!opts.ookOp && !(it.aantal > 0)) continue;
      if (opts.zonderBier && it.cat === 'bier') continue;
      const s = past(it.naam, tekst);
      // Bij gelijke stand: eerst wat het eerst over de datum gaat.
      if (s > bs || (s && s === bs && tht(it) < tht(best))) { best = it; bs = s; }
    }
    return best;
  }
  const tht = it => (it && it.tht) || '9999-12-31';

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
      if (!opts.ookOp && !(it.aantal > 0)) continue;
      if (opts.zonder && opts.zonder(it)) continue;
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
      let best = '', bd = 9;
      for (const k of K.WOORDEN) { if (Math.abs(k.length - w.length) > 2) continue; const d = afstand(w, k); if (d < bd) { bd = d; best = k; } }
      if (best && bd <= (w.length >= 8 ? 2 : 1)) uit.push({ woord: w, bedoel: best });
    }
    return uit;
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
    const sv = soortVan(tekst, opts.soorten);
    if (sv) {
      let best = null;
      for (const it of items || []) {
        if (!opts.ookOp && !(it.aantal > 0)) continue;
        if (opts.zonder && opts.zonder(it)) continue;
        if (soortVanItem(it, opts.soorten) === sv && (!best || tht(it) < tht(best))) best = it;
      }
      if (best) return { status: 'vervanger', item: best, gelijk: false, soort: sv, tip: `Zelfde soort (${K.SOORT[sv].naam.toLowerCase()}): smaak of bereiding kan iets anders zijn.` };
    }
    return { status: 'ontbreekt', item: null, gelijk: false, tip: '' };
  }
  /** Afstand tussen twee woorden (met omgedraaide letters als één fout: "mlek" ~ "melk"). */
  function afstand(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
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
    const sc = [];
    for (const it of items || []) {
      const hooi = N([it.naam, it.merk || '', it.notitie || ''].join(' '));
      let s = 0;
      if (hooi.includes(qn)) s = 10;
      else if (past(it.naam, q)) s = 8;
      else if (groepVan(q) >= 0 && groepVan(q) === groepVan(it.naam)) s = 7;
      if (s) sc.push({ it, s });
    }
    // Typfouten alleen als er niets beters is ("brood" is geen "Spa rood")
    if (!sc.length) for (const it of items || []) if (typfout(it.naam + ' ' + (it.merk || ''), q)) sc.push({ it, s: 6 });
    sc.sort((a, b) => (b.it.aantal > 0) - (a.it.aantal > 0) || b.s - a.s || a.it.naam.localeCompare(b.it.naam, 'nl'));
    const exact = sc.map(x => x.it);
    if (exact.some(it => it.aantal > 0)) return { exact, vergelijkbaar: [] };
    const verg = vervangersVoor(items, q).map(v => ({ item: v.item, tip: v.tip, soort: v.soort }));
    return { exact, vergelijkbaar: verg.slice(0, 5) };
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
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    let y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})[-/. ](\d{1,2})(?:[-/. ](\d{2,4}))?$/.exec(s))) {
      d = +m[1]; mo = +m[2]; y = m[3] ? +m[3] : null;
      if (y != null && y < 100) y += 2000;
      if (y == null) {   // zonder jaar: het eerstvolgende
        const t = parse(vandaag); y = t.getFullYear();
        const kand = new Date(y, mo - 1, d);
        if ((kand - t) / 864e5 < -60) y++;
      }
    } else return '';
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    const dt = new Date(y, mo - 1, d);
    if (dt.getMonth() !== mo - 1) return '';
    return isoVan(dt);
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
    if (it.tht) {
      const d = dagenTot(it.tht, vandaag), tgt = datumSoort(it) === 'tgt';
      if (d < 0) {
        if (!tgt && it.nagekeken && dagenTot(it.nagekeken, vandaag) > -7) return { kleur: 'oranje', soort: 'nagekeken', tekst: 'Over de THT, nagekeken', prio: 8, dagen: d };
        return { kleur: 'rood', soort: 'over', tekst: tgt ? (d === -1 ? 'Gisteren verlopen: niet meer eten' : `${-d} dagen verlopen: niet meer eten`) : (d === -1 ? 'Sinds gisteren over de THT' : `${-d} dagen over de THT`), prio: 3, dagen: d, tgt };
      }
      if (d === 0) return { kleur: 'rood', soort: 'vandaag', tekst: it.open ? 'Geopend: vandaag opmaken' : 'Vandaag gebruiken', prio: 1, dagen: d, tgt };
      if (d === 1) return { kleur: 'rood', soort: 'morgen', tekst: 'Morgen over de datum', prio: 2, dagen: d, tgt };
    }
    if (it.plek === 'vriezer') {
      const h = vriesHerinner(it);
      if (h && dagenTot(h, vandaag) <= 0) {
        const d = it.in ? -dagenTot(it.in, vandaag) : 0;
        return { kleur: 'rood', soort: 'vriezer', tekst: `Al ${maandenTekst(d)} ingevroren`, prio: 4, dagen: d };
      }
    }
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
      if (versBrood(it) && it.aantal > 0 && it.tht && dagenTot(it.tht, vandaag) <= 0) {
        const key = 'brood:' + N(it.naam) + ':' + it.tht;
        if (!gezien.has(key)) { gezien.add(key); out.push({ key, tekst: it.naam, status: 'potentieel', reden: 'Vers brood is na 4 dagen aan vervanging toe' }); }
      } else if (+it.min > 0 && it.aantal < +it.min) {
        const key = 'min:' + N(it.naam);
        if (!gezien.has(key)) { gezien.add(key); out.push({ key, tekst: it.naam, status: it.aantal > 0 ? 'bijna' : 'potentieel', reden: it.aantal > 0 ? `Nog ${it.aantal}, minimaal ${it.min}` : `Op (minimaal ${it.min})` }); }
      }
    }
    return out;
  }
  /** Vaste id voor een voorstel op de boodschappenlijst: dezelfde op elke telefoon, dus nooit dubbel. */
  function voorstelId(key) {
    let h1 = 5381, h2 = 52711;
    for (let i = 0; i < key.length; i++) { const c = key.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; }
    return 'vk' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }

  // ---------------------------------------------------------------- de kast veranderen (alles op een kopie)
  const kopie = o => JSON.parse(JSON.stringify(o));
  const zelfde = (a, b) => N(a.naam) === N(b.naam) && (a.plek || 'kast') === (b.plek || 'kast') && !a.open && !b.open &&
    (a.plek !== 'vriezer' || ((a.in || '') === (b.in || '') && !!a.zelf === !!b.zelf));

  /** Een item van vóór december 2026 (of van een andere telefoon) netjes maken: plek, subcategorie, invoerdatum. */
  function normaal(it, vandaag) {
    const x = Object.assign({}, it);
    if (!PLEK[x.plek]) x.plek = plekVoor(x.cat, x.naam);
    // Vroeger was er één "kast": drank en huishoudspullen hebben nu een eigen berging.
    if (x.plek === 'kast' && (x.cat === 'bier' || x.cat === 'drinken')) x.plek = 'drank';
    if (x.plek === 'kast' && (x.cat === 'huishouden' || x.cat === 'verzorging')) x.plek = 'overig';
    if (!x.sub || !SUB[x.plek + '/' + x.sub]) x.sub = subVoor(x.naam, x.plek, x.cat);
    if (!x.in) x.in = x.t ? isoVan(new Date(x.t)) : vandaag;
    if (typeof x.aantal !== 'number' || !(x.aantal >= 0)) x.aantal = Math.max(0, Math.round(+x.aantal || 0));
    return x;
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
      if (!n.in) n.in = vandaag;
      const al = out.find(x => zelfde(x, n));
      if (al) {
        const wasOp = !(al.aantal > 0);
        al.aantal = Math.min(999, (wasOp ? 0 : al.aantal || 0) + n.aantal);
        if (wasOp) { delete al.tht; delete al.nagekeken; al.in = n.in; delete al.opOp; }
        if (n.tht && (!al.tht || n.tht < al.tht)) al.tht = n.tht;
        if (!al.hoeveelheid && n.hoeveelheid) al.hoeveelheid = n.hoeveelheid;
        if (n.bier && !al.bier) al.bier = n.bier;
        if (n.vast) al.vast = true;
        if (n.min && !al.min) al.min = n.min;
        al.gebruikt = vandaag;
        al.t = opts.t || Date.now(); if (opts.door) al.door = opts.door;
        bij++;
      } else {
        out.push(Object.assign(n, { id: n.id || (opts.uid ? opts.uid() : 'v' + Math.random().toString(36).slice(2, 10)), t: opts.t || Date.now() }, opts.door ? { door: opts.door } : {}));
        nieuw++;
      }
      log.push({ a: 'erbij', n: n.naam, x: n.aantal, p: n.plek });
    }
    return { items: out, nieuw, bij, log };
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
    if (p.id) out.id = String(p.id);
    if (p.hoeveelheid) out.hoeveelheid = String(p.hoeveelheid).slice(0, 20);
    if (p.merk) out.merk = String(p.merk).slice(0, 40);
    let t = p.tht ? leesDatum(p.tht, vandaag || isoVan(new Date())) : '';
    // Een datum die al lang voorbij is of absurd ver weg: liever geen datum.
    if (t && vandaag) { const d = dagenTot(t, vandaag); if (d < -30 || d > 3 * 366) t = ''; }
    if (!t && vandaag && +p.houdbaar_dagen > 0 && +p.houdbaar_dagen <= 400) t = plusDagen(vandaag, Math.round(+p.houdbaar_dagen));
    if (p.in && leesDatum(p.in, vandaag || isoVan(new Date()))) out.in = leesDatum(p.in, vandaag || isoVan(new Date()));
    // Vers brood: 4 dagen vanaf de invoer, als er niets op staat.
    if (!t && vandaag && versBrood(out)) t = plusDagen(out.in || vandaag, BROOD_DAGEN);
    // In de vriezer telt de invriesdatum, niet de datum op de verpakking.
    if (t && plek !== 'vriezer') out.tht = t;
    if (p.ds === 'tgt' || p.ds === 'tht') out.ds = p.ds;
    if (plek === 'vriezer' && p.zelf) out.zelf = true;
    if (+p.min > 0) out.min = Math.min(99, Math.round(+p.min));
    if (p.notitie) out.notitie = String(p.notitie).slice(0, 200);
    if (p.vast) out.vast = true;
    if (p.bier && typeof p.bier === 'object') out.bier = kopie(p.bier);
    if (cat === 'bier' && BIERSTIJLEN.includes(p.bierstijl)) out.bierstijl = p.bierstijl;
    if (cat === 'bier' && +p.alcohol >= 0 && +p.alcohol <= 20 && p.alcohol !== '' && p.alcohol != null) out.alcohol = Math.round(+p.alcohol * 10) / 10;
    return out;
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
    let doel = it;
    if (it.aantal > 1 && !it.open) {
      it.aantal -= 1; it.t = Date.now();
      doel = Object.assign(kopie(it), { id: opts.uid ? opts.uid() : 'v' + Math.random().toString(36).slice(2, 10), aantal: 1 });
      delete doel.vast; delete doel.min;
      out.push(doel);
    }
    doel.open = vandaag;
    if (!doel.thtDicht && doel.tht) doel.thtDicht = doel.tht;
    if (opts.dagen != null && opts.dagen >= 0) doel.tht = vroegste(doel.thtDicht || '', plusDagen(vandaag, Math.round(opts.dagen)));
    if (opts.plek && PLEK[opts.plek] && opts.plek !== doel.plek) { doel.plek = opts.plek; doel.sub = subVoor(doel.naam, doel.plek, doel.cat); }
    doel.gebruikt = vandaag; doel.t = Date.now();
    if (opts.door) doel.door = opts.door;
    return { items: out, item: doel };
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
      it.claim = { door: wie.door || '', naam: String(wie.naam || '').slice(0, 30), gerecht: String(opts.gerecht || '').slice(0, 80), dag: opts.dag, aantal: Math.max(1, Math.min(it.aantal, +((opts.aantal || {})[id]) || 1)) };
      it.t = Date.now();
      gepakt.push(it);
    }
    return { items: out, gepakt, bezet };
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

  // ---------------------------------------------------------------- eenmalig overzetten: gewone Samen-lijsten "Vriezer" / "Voorraadkast"
  /** Welke Samen-lijst zet je over, en naar welke plek ('' = de plek die bij het product past)? null = niet overzetten. */
  function lijstNaarPlek(naam) {
    const n = N(naam);
    if (/^(de )?(vriezer|diepvries|vriezer inhoud|in de vriezer)$/.test(n)) return 'vriezer';
    if (/^(de )?(voorraadkast|voorraad|voorraadlijst)$/.test(n)) return '';
    return null;
  }
  /** Items van zo'n lijst → voorraaditems met een vaste id ('sl' + id van het lijstitem): op twee telefoons tegelijk komt er nooit iets dubbel.
      Alleen wat open staat (niet afgevinkt), en niet wat al in de voorraad staat. Invoerdatum = de dag dat het op de lijst kwam. */
  function uitSamenLijst(lijstItems, bestaande, plek, vandaag) {
    const al = new Set((bestaande || []).filter(it => it.aantal > 0).map(it => N(it.naam)));
    const ids = new Set((bestaande || []).map(it => it.id));
    const uit = [];
    for (const i of lijstItems || []) {
      if (!i || i.ok || i.status === 'nietnodig' || !String(i.tekst || '').trim()) continue;
      const id = 'sl' + String(i.id).replace(/[^A-Za-z0-9_-]/g, '');
      const naam = cap(String(i.tekst).trim().replace(/\s+/g, ' ').slice(0, 60));
      if (ids.has(id) || al.has(N(naam))) continue;
      const a = String(i.aantal || '').trim(), getal = /^\d+\s*x?$/i.test(a) ? parseInt(a, 10) : null;
      const cat0 = CATS.includes(i.cat) ? i.cat : 'overig';
      const waar = plek || plekVoor(cat0, naam);
      const cat = waar === 'vriezer' ? 'diepvries' : cat0;
      const inDag = i.gemaakt ? isoVan(new Date(i.gemaakt)) : vandaag;
      const it = { id, naam, cat, plek: waar, sub: subVoor(naam, waar, cat0), aantal: getal > 0 ? Math.min(999, getal) : 1, in: inDag > vandaag ? vandaag : inDag, gebruikt: vandaag, t: Date.now() };
      if (a && !getal) it.hoeveelheid = a.slice(0, 20);
      if (i.notitie) it.notitie = String(i.notitie).slice(0, 200);
      if (waar === 'vriezer' && it.sub === 'maaltijd') it.zelf = true;
      al.add(N(naam)); ids.add(id);
      uit.push(it);
    }
    return uit;
  }

  // ---------------------------------------------------------------- geschiedenis (wat raakt op, wat wordt vergeten)
  /** logs = {apparaat: [{d, a: 'erbij'|'op'|'weg'|'open', n, x, p}]}. Geeft inzicht voor de pagina Inzicht. */
  function inzicht(logs, items, vandaag) {
    const alle = [].concat(...Object.values(logs || {}).map(l => Array.isArray(l) ? l : [])).filter(e => e && e.d && e.n && dagenTot(e.d, vandaag) >= -365);
    const per = new Map();
    for (const e of alle) {
      const k = N(e.n);
      if (!per.has(k)) per.set(k, { naam: e.n, erbij: [], op: 0, weg: 0, open: 0 });
      const p = per.get(k);
      if (e.a === 'erbij') p.erbij.push(e.d); else if (e.a === 'op') p.op++; else if (e.a === 'weg') p.weg++; else if (e.a === 'open') p.open++;
    }
    const rij = [...per.values()];
    rij.forEach(p => {
      p.erbij.sort();
      const dagen = [...new Set(p.erbij)];
      p.keer = dagen.length;
      p.interval = dagen.length >= 2 ? Math.max(1, Math.round(dagenTot(dagen[dagen.length - 1], dagen[0]) / (dagen.length - 1))) : null;
      p.laatst = dagen[dagen.length - 1] || '';
      p.volgende = p.interval && p.laatst ? plusDagen(p.laatst, p.interval) : '';
    });
    const nu = new Set((items || []).filter(it => it.aantal > 0).map(it => N(it.naam)));
    const totOp = rij.reduce((s, p) => s + p.op, 0), totWeg = rij.reduce((s, p) => s + p.weg, 0);
    return {
      vaakOp: rij.filter(p => p.op >= 2).sort((a, b) => b.op - a.op).slice(0, 8),
      vergeten: rij.filter(p => p.weg >= 1).sort((a, b) => b.weg - a.weg).slice(0, 8),
      vast: rij.filter(p => p.keer >= 3).sort((a, b) => b.keer - a.keer).slice(0, 10),
      binnenkort: rij.filter(p => p.volgende && p.keer >= 3 && !nu.has(N(p.naam)) && dagenTot(p.volgende, vandaag) <= 3).sort((a, b) => a.volgende < b.volgende ? -1 : 1).slice(0, 8),
      zelden: (items || []).filter(it => it.aantal > 0 && it.plek !== 'overig' && it.plek !== 'drank').map(it => ({ item: it, dagen: -dagenTot(it.gebruikt || it.in || vandaag, vandaag) }))
        .filter(x => x.dagen >= 60).sort((a, b) => b.dagen - a.dagen).slice(0, 8),
      opgemaakt: totOp, weggegooid: totWeg, events: alle.length
    };
  }

  // ---------------------------------------------------------------- streepjescode → product (Open Food Facts)
  const offUrl = ean => 'https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(ean) + '.json?fields=product_name,product_name_nl,generic_name_nl,brands,quantity,categories_tags';
  const eanGoed = s => /^\d{8}$|^\d{12,14}$/.test(String(s || '').trim());
  /** Antwoord van Open Food Facts → {naam, merk, hoeveelheid, cat, plek} of null. */
  function offProduct(body) {
    let j = body;
    if (typeof body === 'string') { try { j = JSON.parse(body); } catch (e) { return null; } }
    if (!j || j.status === 0 || !j.product) return null;
    const p = j.product;
    const naam = String(p.product_name_nl || p.generic_name_nl || p.product_name || '').trim();
    if (!naam) return null;
    const tags = (p.categories_tags || []).join(' ');
    const has = re => re.test(tags);
    let cat = 'overig';
    if (has(/beers?\b|bieren/)) cat = 'bier';
    else if (has(/wines|spirits|liqueurs|alcoholic|beverages|drinks|waters|sodas|juices/)) cat = 'drinken';
    else if (has(/frozen/)) cat = 'diepvries';
    else if (has(/dairies|dairy|cheeses|milks|yogurts|eggs|butters|creams/)) cat = 'zuivel';
    else if (has(/meats|fishes|seafood|poultry|sausages|hams/)) cat = 'vlees';
    else if (has(/breads|viennoiseries/)) cat = 'brood';
    else if (has(/snacks|chips|biscuits|chocolates|candies|confectioneries|sweets/)) cat = 'snacks';
    else if (has(/fruits|vegetables|fresh/)) cat = 'groente';
    else if (has(/cleaning|household|detergents/)) cat = 'huishouden';
    else if (has(/hygiene|cosmetics|toiletries/)) cat = 'verzorging';
    else if (has(/pastas|rices|cereals|canned|sauces|condiments|spices|oils|groceries|coffees|teas|plant-based-foods/)) cat = 'voorraad';
    const merk = String(p.brands || '').split(',')[0].trim();
    return { naam: cap(naam).slice(0, 60), merk: merk.slice(0, 40), hoeveelheid: String(p.quantity || '').slice(0, 20), cat, plek: plekVoor(cat, naam) };
  }

  // ---------------------------------------------------------------- Claude: foto → producten
  // Bierstijlen van Bierkeuze (bier/data.js, STIJLEN); een test bewaakt dat ze gelijk blijven.
  const BIERSTIJLEN = ['pils', 'helles', 'lichtlager', 'witbier', 'weizen', 'dunkelweizen', 'blond', 'tripel', 'goudenstrong', 'dubbel', 'quadrupel', 'bok', 'saison', 'ipa', 'neipa', 'sessionipa', 'dipa', 'paleale', 'amber', 'brownale', 'marzen', 'dunkel', 'schwarzbier', 'altbier', 'rauchbier', 'porter', 'stout', 'milkstout', 'oatmealstout', 'imperialstout', 'barleywine', 'scotchale', 'winterbier', 'kriek', 'oudekriek', 'framboise', 'fruitbier', 'geuze', 'vlaamsrood', 'gose', 'berliner', 'sour', 'radler', 'alcoholvrij', 'alcoholvrijweizen', 'honingbier', 'chili', 'mexlager'];
  const TOOL = {
    name: 'voorraad',
    description: 'De producten op de foto, om in de voorraadkast te zetten.',
    input_schema: {
      type: 'object',
      properties: {
        soort: { type: 'string', enum: ['kast', 'koelkast', 'vriezer', 'bon', 'product', 'anders'], description: 'Wat staat er op de foto: een kast, koelkast of vriezer, een kassabon, een paar losse producten, of iets anders.' },
        winkel: { type: 'string', description: 'Bij een kassabon: de winkel.' },
        producten: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              naam: { type: 'string', description: 'Gewone Nederlandse productnaam zoals op een boodschappenlijst: soort zonder merk ("Halfvolle melk", "Penne", "Kipfilet", "Gepelde tomaten"). Bij bier juist de biernaam ("Duvel", "Hertog Jan Pilsener").' },
              merk: { type: 'string' },
              aantal: { type: 'integer', description: 'Aantal verpakkingen of losse stuks (minstens 1).' },
              hoeveelheid: { type: 'string', description: 'Inhoud per stuk als die te zien is: "1 l", "500 g", "6 x 33 cl".' },
              cat: { type: 'string', enum: CATS, description: 'Afdeling: groente (ook fruit en verse kruiden), brood, zuivel (ook eieren), vlees (ook vis, vleeswaren, tofu), voorraad (houdbaar: pasta, rijst, blik, potten, sauzen, kruiden), snacks, diepvries, drinken (geen bier), bier, huishouden, verzorging, overig.' },
              plek: { type: 'string', enum: ['kast', 'koelkast', 'vriezer', 'drank', 'overig'], description: 'Waar het hoort: koelkast, vriezer, kast (houdbaar eten: voorraadkast), drank (bier, wijn, sterke drank, fris buiten de koelkast) of overig (schoonmaak, hygiëne, huishouden).' },
              tht: { type: 'string', description: 'Houdbaarheidsdatum als die echt leesbaar is, als JJJJ-MM-DD. Niet raden.' },
              houdbaar_dagen: { type: 'integer', description: 'Alleen als er geen datum te lezen is én het bederfelijk is (vers, gekoeld): hoeveel dagen vanaf vandaag het ongeveer goed blijft op die plek. Weglaten voor houdbare producten.' },
              bonregel: { type: 'string', description: 'Bij een kassabon: de regel precies zoals hij op de bon staat.' },
              bierstijl: { type: 'string', enum: BIERSTIJLEN, description: 'Alleen bij bier: de bierstijl die het best past (pils, witbier, weizen, blond, tripel, dubbel, quadrupel, ipa, stout, kriek…).' },
              alcohol: { type: 'number', description: 'Alleen bij bier: het alcoholpercentage als dat op het etiket staat of je het zeker weet.' },
              zeker: { type: 'number', description: 'Hoe zeker je bent dat dit klopt, 0 tot 1.' }
            },
            required: ['naam', 'aantal', 'cat', 'plek']
          }
        }
      },
      required: ['soort', 'producten']
    }
  };
  const HINT = {
    kast: 'een foto van een kast of plank met voorraad', koelkast: 'een foto van (een deel van) de koelkast', vriezer: 'een foto van de vriezer of een vriezerla',
    bon: 'een foto van een kassabon (meestal van de Vomar)', product: 'een foto van een of een paar losse producten'
  };
  /** De vraag aan Claude (body voor POST /v1/messages). b64 = jpeg zonder "data:"-kop. */
  function verzoek(b64, opts) {
    opts = opts || {};
    const soort = HINT[opts.soort] ? `Het is ${HINT[opts.soort]}.` : 'Bepaal zelf wat voor foto het is.';
    const tekst = [
      `Vandaag is het ${opts.vandaag}. ${soort}`,
      'Zet alle producten die je herkent in de voorraadkast met de tool "voorraad". Regels:',
      '- Kassabon: elke gekochte regel is een product; vertaal afkortingen naar een gewone naam (bv. "VOM HALFV MELK 1L" → Halfvolle melk, 1 l). "2 x" of een aantal vooraan = aantal. Sla over: statiegeld, tasjes, kortingen, bonus/spaaracties, totalen, betaalregels. Bij gewogen producten is het aantal 1 met het gewicht als hoeveelheid.',
      '- Kast, koelkast of vriezer: alleen wat je echt ziet; tel zichtbare verpakkingen van hetzelfde product bij elkaar op. Raad niet naar wat er achter staat. Half opgemaakt telt als 1.',
      '- Houdbaarheid: een datum alleen als je hem echt kunt lezen. Anders bij verse/gekoelde producten een schatting in houdbaar_dagen (ongeopend), bij houdbare producten niets.',
      '- Bier: cat "bier", naam = de biernaam van het etiket, bierstijl = de stijl die het best past, alcohol als het op het etiket staat.',
      '- Plek: wat gekoeld moet in de koelkast, diepvries in de vriezer, houdbaar eten in de kast, bier/wijn/sterke drank/fris in drank (behalve als het in de koelkast staat), schoonmaak en verzorging in overig.',
      '- Namen in het Nederlands, kort, met hoofdletter, zonder merk (behalve bier).',
      'Staat er niets op dat in een voorraadkast hoort, geef dan een lege lijst.'
    ].join('\n');
    return {
      model: opts.model || MODELLEN[0].id,
      max_tokens: 4096,
      tools: [TOOL],
      tool_choice: { type: 'tool', name: 'voorraad' },
      messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }, { type: 'text', text: tekst }] }]
    };
  }
  /** De vraag aan Claude voor wat iemand insprak ("zes Hertog Jan in de koelkast en twee pakken melk"). */
  function verzoekTekst(tekst, opts) {
    opts = opts || {};
    const t = [
      `Vandaag is het ${opts.vandaag}. Iemand sprak dit in voor de voorraadkast (spraakherkenning, dus soms een woord verkeerd verstaan):`,
      '«' + String(tekst || '').slice(0, 2000) + '»',
      'Zet alles wat erbij komt in de voorraadkast met de tool "voorraad" (soort "anders"). Regels:',
      '- Aantallen uit de tekst ("zes", "een paar" = 2, "een krat" bier = 24 flesjes, "een sixpack" = 6). Geen aantal = 1.',
      '- Zegt iemand waar het staat (koelkast, vriezer, kast, drank, overig), gebruik dat als plek; anders waar het normaal hoort.',
      '- Verbeter duidelijke verspreekfouten van de spraakherkenning in productnamen (bv. "hartog jan" → Hertog Jan Pilsener).',
      '- Wat op is of weg moet hoort er niet in. Namen in het Nederlands, kort, met hoofdletter, zonder merk (behalve bier, met bierstijl).',
      '- Houdbaarheid: alleen een datum als die genoemd wordt; anders bij verse producten houdbaar_dagen.'
    ].join('\n');
    return {
      model: opts.model || MODELLEN[0].id, max_tokens: 2048, tools: [TOOL], tool_choice: { type: 'tool', name: 'voorraad' },
      messages: [{ role: 'user', content: [{ type: 'text', text: t }] }]
    };
  }
  /** Antwoord van Claude → {soort, winkel, producten (schoon), ruw}. Gooit een Error met een Nederlandse uitleg als het misging. */
  function antwoord(status, body, vandaag) {
    let j = body;
    if (typeof body === 'string') { try { j = JSON.parse(body); } catch (e) { j = null; } }
    if (status !== 200 || !j || j.type === 'error') throw new Error(foutTekst(status, j));
    const blok = (j.content || []).find(b => b.type === 'tool_use' && b.name === 'voorraad');
    if (!blok || !blok.input) throw new Error('Claude gaf geen lijst terug. Probeer het nog eens.');
    const inp = blok.input;
    const producten = (Array.isArray(inp.producten) ? inp.producten : []).map(p => {
      const s = schoon(p, vandaag);
      if (!s) return null;
      if (p.merk) s.merk = String(p.merk).slice(0, 40);
      if (p.bonregel) s.bonregel = String(p.bonregel).slice(0, 80);
      s.zeker = Math.max(0, Math.min(1, p.zeker == null ? 0.8 : +p.zeker || 0));
      return s;
    }).filter(Boolean);
    return { soort: String(inp.soort || ''), winkel: String(inp.winkel || ''), producten, onvolledig: j.stop_reason === 'max_tokens', tokens: j.usage || null };
  }
  function foutTekst(status, j) {
    const e = (j && j.error) || {}, msg = String(e.message || '');
    if (status === 0) return 'Geen verbinding met Claude. Heb je internet?';
    if (status === 401 || e.type === 'authentication_error') return 'De API-sleutel klopt niet. Kijk hem na in de instellingen (tandwiel).';
    if (/credit balance|billing|purchase credits/i.test(msg)) return 'Er staat geen tegoed meer op je Claude-account. Vul het aan op console.anthropic.com › Billing.';
    if (status === 403 || e.type === 'permission_error') return 'Deze sleutel mag dit model niet gebruiken. Kies een ander model of maak een nieuwe sleutel.';
    if (status === 413 || e.type === 'request_too_large') return 'De foto is te groot. Probeer het met een kleinere foto.';
    if (status === 429 || e.type === 'rate_limit_error') return 'Even te veel tegelijk (of je maandlimiet is bereikt). Probeer het zo opnieuw.';
    if (status === 529 || e.type === 'overloaded_error') return 'Claude is even erg druk. Probeer het over een minuutje opnieuw.';
    if (status === 404 || e.type === 'not_found_error') return 'Dat model bestaat niet (meer). Kies een ander model in de instellingen.';
    return 'Claude gaf een fout' + (status ? ' (' + status + ')' : '') + (msg ? ': ' + msg : '') + '.';
  }

  /** Een soort onthouden voor een naam (voor het hele huishouden): nieuwe inst. soort '' = weer vanzelf, '-' = geen soort. */
  function soortLeren(inst, naam, soort) {
    const n = N(naam), uit = Object.assign({}, inst || {});
    const m = Object.assign({}, uit.soorten || {});
    if (!n) return uit;
    if (!soort) delete m[n]; else m[n] = soort;
    uit.soorten = m;
    return uit;
  }

  const api = {
    K, BIERSTIJLEN, verzoekTekst, PLEKKEN, PLEK, SUBS, SUB, subVan, subVoor, CATS, CAT_EMOJI, CAT_NAAM, MODELLEN, plekVoor, N, woorden, past, zoek, status, leesDatum,
    dagenTot, plusDagen, plusMaanden, isoVan, erbij, schoon, tel, openen, invriezen, normaal, isNormaal, afboekVoorstel, teAfboeken, bijnaOp, herinneringen, voorWeekmenu, claimVan, claimAnder, claimen, ontclaimen,
    TOOL, verzoek, antwoord, foutTekst, RESTJE, toestand, aandacht, samenvatting, lijstVoorstellen, voorstelId, versBrood, vriesHerinner, datumSoort, langStil,
    VRIES_MAANDEN, BROOD_DAGEN, LANG_DAGEN, groepVan, zelfdeProduct, zoekSlim, vervangersVoor, vergelijk, afstand, typfout, zoekAlles, inzicht,
    offUrl, eanGoed, offProduct, lijstNaarPlek, uitSamenLijst, naOpenen: K.naOpenen, naOpenenKoel: K.naOpenenKoel,
    SOORTEN: K.SOORTEN, SOORT: K.SOORT, soortVan, soortVanItem, spelling, soortLeren
  };

  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de app / browser
  const D = root.W2D;
  const KEY = 'voorraad';
  const vandaag = () => D.date.today();
  function lees() {
    const d = Object.assign({ items: [], inst: {}, logs: {} }, D.get(KEY, null) || {});
    d.logs = d.logs || {};
    if (!d.items.every(isNormaal)) d.items = d.items.map(it => normaal(it, vandaag()));
    return d;
  }
  let data = lees(), deel = null;
  eigenSoorten = () => (data.inst && data.inst.soorten) || {};
  const luisteraars = new Set();
  const meldt = () => luisteraars.forEach(f => { try { f(data); } catch (e) { console.error(e); } });
  const door = () => (root.Samen && Samen.cfg && Samen.cfg.me ? Samen.cfg.me.id : '');
  // Eigen naam voor de geschiedenis van dit apparaat (elk apparaat schrijft alleen zijn eigen stukje: nooit ruzie).
  const apparaat = (() => { let a = D.get('voorraad-apparaat', ''); if (!a) { a = D.uid(); D.set('voorraad-apparaat', a); } return a; })();

  function bewaar(items, inst) {
    if (items) data.items = items.map(it => isNormaal(it) ? it : normaal(it, vandaag()));
    if (inst) data.inst = inst;
    D.set(KEY, data);
    if (deel) deel.push();
    publiceer();
    meldt();
  }
  /** Iets in de geschiedenis zetten (a: 'erbij' | 'op' | 'weg' | 'open'). */
  function logboek(regels) {
    if (!regels || !regels.length) return;
    const l = (data.logs[apparaat] || []).concat(regels.map(r => Object.assign({ d: vandaag() }, r))).slice(-400);
    data.logs[apparaat] = l;
  }
  function publiceer() {
    if (root.W2 && W2.publish) {
      const h = herinneringen(data.items, vandaag()), sig = JSON.stringify(h);
      if (sig !== publiceer.laatst) { publiceer.laatst = sig; W2.publish('herinneringen-voorraad', h); }
    }
    try { D.set('dash-voorraad', samenvatting(data.items, vandaag())); } catch (e) {}
  }

  /** Delen via Samen aanzetten (één keer per pagina). onChange(data) bij elke verandering, ook van de ander. */
  function koppel(onChange) {
    if (onChange) luisteraars.add(onChange);
    if (deel || !root.W2Deel) return;
    deel = W2Deel.koppel({
      kind: 'voorraad',
      lees: async () => Object.fromEntries([...data.items.map(it => ['i:' + it.id, it]), ['inst', Object.assign({ id: 'inst' }, data.inst)],
        ...Object.entries(data.logs).map(([a, l]) => ['g:' + a, { id: 'g:' + a, l }])]),
      schrijf: async map => {
        const items = Object.entries(map).filter(([k]) => k.startsWith('i:')).map(([, v]) => kopie(v));
        const inst = map.inst ? kopie(map.inst) : {}; delete inst.id;
        const logs = {};
        Object.entries(map).filter(([k]) => k.startsWith('g:')).forEach(([k, v]) => { if (v && Array.isArray(v.l)) logs[k.slice(2)] = v.l; });
        if (data.logs[apparaat] && !logs[apparaat]) logs[apparaat] = data.logs[apparaat];
        const schoon = items.map(it => isNormaal(it) ? it : normaal(it, vandaag()));
        const anders = schoon.some((it, i) => it !== items[i]);
        data.items = schoon; data.inst = inst; data.logs = logs;
        D.set(KEY, data);
        if (anders && deel) setTimeout(() => deel.push(), 0);   // oude items (van een telefoon die nog niet bijgewerkt is) netjes terugsturen
        publiceer();
        meldt();
      }
    });
  }

  /** Bieren uit de oude voorraad van Bierkeuze (van voor november 2026) erin zetten, met hetzelfde id:
      zo komt niets dubbel als beide telefoons dit doen. Geeft true als er oude voorraad was. */
  function verhuisBier(oud) {
    if (!oud || !oud.length) return false;
    const al = new Set(data.items.map(it => it.id));
    const nieuw = oud.filter(k => k && k.id && !al.has(k.id) && (k.aantal || 0) > 0).map(k => ({
      id: k.id, naam: k.naam, cat: 'bier', plek: 'drank', aantal: k.aantal,
      bier: Object.assign({ stijl: k.stijl || '', profiel: k.profiel || null }, k.bierId ? { bierId: k.bierId } : {}), t: Date.now()
    }));
    if (nieuw.length) bewaar(data.items.concat(nieuw));
    return true;
  }
  (function () {   // meteen bij het laden, op welke pagina ook
    const b = D.get('bier', null);
    if (b && b.kast && b.kast.length && verhuisBier(b.kast)) { b.kast = []; D.set('bier', b); }
  })();

  // Claude via W2AI (ai.js): code van Wouter of eigen sleutel.
  const W = () => root.W2AI;
  async function vraag(body) {
    if (!W()) throw new Error('Claude is op deze pagina niet beschikbaar.');
    const r = await W().post(body);
    if (r.status !== 200) { let j = null; try { j = JSON.parse(r.txt); } catch (e) {} throw new Error(W().foutTekst(r.status, j, r.viaCode)); }
    return antwoord(r.status, r.txt, vandaag());
  }
  const ai = {
    get: () => W() ? W().get() : { key: '', model: MODELLEN[0].id, code: '' },
    set: v => W() && W().set(v),
    klaar: () => !!(W() && W().klaar()),
    instellen: uitleg => W() ? W().instellen(uitleg) : false,
    /** Foto (data-URL, jpeg) laten lezen. Geeft {soort, winkel, producten, …}; gooit een Error met uitleg. */
    herken: (dataUrl, soort) => vraag(verzoek(String(dataUrl).replace(/^data:[^,]*,/, ''), { soort, vandaag: vandaag(), model: ai.get().model })),
    /** Ingesproken tekst laten omzetten in producten. */
    herkenTekst: tekst => vraag(verzoekTekst(tekst, { vandaag: vandaag(), model: ai.get().model }))
  };

  // Let op: getters met defineProperties, niet in Object.assign (dat zou ze één keer uitlezen en vastzetten).
  const VO = Object.defineProperties({}, {
    data: { get: () => data, enumerable: true },
    items: { get: () => data.items, enumerable: true },
    inst: { get: () => data.inst, enumerable: true },
    logs: { get: () => data.logs, enumerable: true }
  });
  root.Voorraad = Object.assign(VO, api, {
    vandaag, door, bewaar, koppel, publiceer, ai, verhuisBier, logboek, apparaat,
    /** Nieuwe producten erbij en bewaren. */
    voegToe(nieuwe) { const r = erbij(data.items, nieuwe, { vandaag: vandaag(), uid: D.uid, door: door() }); logboek(r.log); bewaar(r.items); return r; },
    /** −1/+1 en bewaren. Geeft {item, op}. */
    tel(id, d) {
      const r = tel(data.items, id, d, vandaag());
      if (r.item) { if (d < 0) logboek([{ a: r.op ? 'op' : 'min', n: r.item.naam, x: -d, p: r.item.plek }]); bewaar(r.items); }
      return r;
    },
    /** Eén stuk openen (met het aantal dagen dat het daarna goed blijft, of null). */
    open(id, dagen, plek) { const r = openen(data.items, id, { vandaag: vandaag(), dagen, plek, uid: D.uid, door: door() }); if (r.item) { logboek([{ a: 'open', n: r.item.naam, x: 1, p: r.item.plek }]); bewaar(r.items); } return r; },
    /** Naar de vriezer. */
    vries(id, aantal) { const r = invriezen(data.items, id, { vandaag: vandaag(), aantal, uid: D.uid }); if (r.item) bewaar(r.items); return r; },
    /** Weggooien (telt als vergeten in de geschiedenis) of helemaal weghalen. */
    weg(id, gegooid) {
      const it = data.items.find(x => x.id === id);
      if (!it) return;
      if (gegooid && it.aantal > 0) logboek([{ a: 'weg', n: it.naam, x: it.aantal, p: it.plek }]);
      bewaar(data.items.filter(x => x.id !== id));
    },
    /** Eén item vervangen (bewerken) of weghalen (null). */
    zet(id, item) {
      const items = data.items.filter(x => x.id !== id);
      if (item) items.push(Object.assign(kopie(item), { id, t: Date.now(), door: door() }));
      bewaar(items);
    },
    /** Een paar velden van een item veranderen. */
    pas(id, velden) {
      const it = data.items.find(x => x.id === id);
      if (!it) return null;
      const nieuw = Object.assign(kopie(it), velden, { t: Date.now(), door: door() });
      Object.keys(velden).forEach(k => { if (velden[k] === undefined || velden[k] === null || velden[k] === '') delete nieuw[k]; });
      bewaar(data.items.map(x => x.id === id ? nieuw : x));
      return nieuw;
    },
    zoek: (tekst, opts) => zoek(data.items, tekst, opts),
    /** Mijn Samen-lid (id en naam), voor claims. */
    ik() { const me = root.Samen && Samen.cfg && Samen.cfg.me; return { door: me ? me.id : '', naam: me ? me.naam || '' : '' }; },
    /** Ingrediënten pakken voor een gerecht (zie claimen). */
    claim(ids, opts) { const r = claimen(data.items, ids, root.Voorraad.ik(), Object.assign({ vandaag: vandaag() }, opts)); if (r.gepakt.length) bewaar(r.items); return r; },
    /** Claims weghalen: van een gerecht ({ gerecht, dag }) of van één item ({ id }). */
    ontclaim(w) {
      const r = ontclaimen(data.items, (c, it) => (w.id ? it.id === w.id : c.gerecht === w.gerecht && c.dag === w.dag && (c.door || '') === root.Voorraad.ik().door));
      if (r.n) bewaar(r.items);
      return r.n;
    },
    /** Opnieuw van de opslag lezen (een andere pagina kan de kast veranderd hebben). */
    herlaad() { data = lees(); return data; }
  });
})(typeof window !== 'undefined' ? window : this);
