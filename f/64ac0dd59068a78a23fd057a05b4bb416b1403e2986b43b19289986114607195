// Takenlijst (Persoonlijk): de rekenregels, los te testen (tests/taken.test.js). In de pagina window.Taken.
//
// Opslag (W2D 'taken', alleen op deze telefoon):
//   { lijsten: [{id, naam, emoji}], items: [{id, lijst, titel, uitleg, uiterlijk:'YYYY-MM-DD'|'', klaar:'YYYY-MM-DD'|'', gemaakt}] }
//
// Inlezen kan uit:
//   - tekst (gedeeld of geplakt): elke regel een taak; een regel die eindigt op ":" is de naam van een lijst
//     voor de regels eronder ("S26 inrichten:"). Een datum aan het eind ("… voor 8-12" of "… (8-12-2026)") wordt de uiterste datum.
//   - Excel: tabblad "Taken" met Lijst | Taak | Uiterlijk | Klaar | Toelichting,
//     of het tabblad "Te regelen" uit een reizen-bestand (Reis wordt dan de lijst).
(function (root) {
  'use strict';

  const norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const dagen = (datum, vandaag) => Math.round((parse(datum) - parse(vandaag)) / 864e5);

  /** Leeg begin: één lijst "Algemeen". */
  function leeg() { return { lijsten: [{ id: 'algemeen', naam: 'Algemeen', emoji: '📥' }], items: [] }; }

  function heel(data) {
    data = data && typeof data === 'object' ? data : {};
    const out = { lijsten: Array.isArray(data.lijsten) ? data.lijsten.filter(l => l && l.id) : [], items: Array.isArray(data.items) ? data.items.filter(i => i && i.id) : [] };
    if (!out.lijsten.length) out.lijsten = leeg().lijsten;
    return out;
  }

  // Een passend icoon bij een nieuwe lijst (alleen als je er zelf geen kiest).
  const EMOJI = [[/^(💡\s*)?idee/, '💡'], [/pok[eé]mon|schilderij|kunst/, '🖼️'], [/laptop|tech|thinkpad|raspberry|computer/, '💻'], [/telefoon|s2\d|samsung|phone|gsm/, '📱'], [/w2|app\b|apps/, '🛠'], [/werk|klant|fuz|freelance/, '💼'], [/judo|dan\b|toernooi/, '🥋'],
    [/rai|examen|studie|cursus|garp/, '🎓'], [/reis|vakantie|bonaire|noorwegen|trip/, '✈️'], [/huis|klus|verhuis|tuin/, '🏠'], [/geld|belasting|verzeker|bank/, '💶'],
    [/auto|fiets/, '🚗'], [/gezond|sport|hardlop/, '🏃'], [/feest|verjaardag|cadeau/, '🎁']];
  function emojiVoor(naam) {
    const n = String(naam || '').toLowerCase();
    for (const [re, e] of EMOJI) if (re.test(n)) return e;
    return '📝';
  }

  /** Nieuwe lijst. Een lijst met ideeën ("Ideeën …") staat niet op het overzicht, alleen onder Lijsten. */
  function nieuweLijst(naam, uid, emoji) {
    naam = String(naam || '').trim().slice(0, 60);
    const l = { id: uid(), naam, emoji: emoji || emojiVoor(naam) };
    if (/^(💡\s*)?idee/i.test(naam)) l.overzicht = false;
    return l;
  }
  /** Taken die op het overzicht horen (lijst niet uitgezet). */
  function zichtbaar(data) {
    const uit = new Set(data.lijsten.filter(l => l.overzicht === false).map(l => l.id));
    return data.items.filter(i => !uit.has(i.lijst));
  }

  /** Eén regel tekst schoonmaken: opsommingstekens, vinkjes en nummers eraf. */
  function schoon(l) {
    return String(l || '')
      .replace(/^\s*(?:[-–•*·▪◦]|\[\s?[xX ]?\s?\]|[\uFE0F☐☑✅✔]+|\d{1,2}[.)])\s*/u, '')
      .replace(/\s+/g, ' ').trim();
  }
  const KLAAR_TEKEN = /^\s*(?:\[\s?[xX]\s?\]|[\uFE0F☑✅✔]+)/u;

  const MAANDEN = { jan: 1, feb: 2, maa: 3, mrt: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
  /** Datum aan het eind van een regel: "… voor 8-12", "… (8-12-2026)", "… uiterlijk 8 december". Geeft {titel, uiterlijk}. */
  /** Alleen een datum als hij duidelijk als datum bedoeld is: met "voor/uiterlijk/op", tussen haakjes,
      met een jaartal, of met de naam van de maand. Zo wordt "versie 1.2" geen 1 februari. */
  function datumTreffer(t) {
    const num = /\s*([([])?\s*(?:(voor|uiterlijk|op|deadline)\s+)?(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{4}|\d{2}))?\s*[)\]]?\s*$/i.exec(t);
    const woord = /\s*([([])?\s*(?:(voor|uiterlijk|op|deadline)\s+)?(\d{1,2})\s+([a-z]{3,})\.?(?:\s+(\d{4}))?\s*[)\]]?\s*$/i.exec(t);
    if (num && (num[1] || num[2] || num[5])) return num;
    if (woord && MAANDEN[woord[4].toLowerCase().slice(0, 3)]) return woord;
    return null;
  }
  /** Het jaar: zoals geschreven (twee cijfers = 20..), of zonder jaar de eerstvolgende keer dat die datum komt (of vandaag). */
  function jaarVoor(jaar, mnd, d, vandaag) {
    let y = jaar ? +jaar : 0;
    if (y && y < 100) y += 2000;
    if (y) return y;
    const v = parse(vandaag || iso(new Date()));
    y = v.getFullYear();
    if (new Date(y, mnd - 1, d) < v) y++;
    return y;
  }
  function datumUitRegel(regel, vandaag) {
    const t = String(regel);
    const geen = { titel: t.trim(), uiterlijk: '' };
    const hit = datumTreffer(t);
    if (!hit || hit.index === 0) return geen;
    const d = +hit[3];
    const mnd = /^\d+$/.test(hit[4]) ? +hit[4] : MAANDEN[hit[4].toLowerCase().slice(0, 3)];
    if (!mnd || mnd > 12 || d < 1 || d > 31) return geen;
    const dt = new Date(jaarVoor(hit[5], mnd, d, vandaag), mnd - 1, d);
    if (dt.getMonth() !== mnd - 1) return geen;
    return { titel: t.slice(0, hit.index).replace(/[\s,–-]+$/, '').trim(), uiterlijk: iso(dt) };
  }

  /** Tekst → [{lijst, titel, uiterlijk, klaar}] (lijst '' = de gekozen lijst). */
  function uitTekst(tekst, vandaag) {
    let lijst = '';
    const out = [];
    String(tekst || '').split(/\r?\n/).forEach(raw => {
      const r = String(raw).trim();
      if (!r) return;
      if (/:$/.test(r) && r.length <= 60 && !/^https?:/i.test(r)) { lijst = schoon(r.slice(0, -1)).replace(/^#+\s*/, ''); return; }
      const klaar = KLAAR_TEKEN.test(r);
      const s = schoon(r.replace(/^#+\s*/, ''));
      if (!s) return;
      const { titel, uiterlijk } = datumUitRegel(s, vandaag);
      if (titel) out.push({ lijst, titel: titel.slice(0, 160), uiterlijk, klaar, uitleg: '' });
    });
    return out;
  }

  const KOL = {
    lijst: ['lijst', 'project', 'categorie', 'reis', 'onderwerp', 'groep'],
    titel: ['taak', 'titel', 'wat', 'teregelen', 'actie', 'omschrijving', 'todo'],
    uiterlijk: ['uiterlijk', 'deadline', 'voor', 'wanneer', 'datum', 'einddatum', 'uiterstedatum'],
    klaar: ['klaar', 'gedaan', 'af', 'ok', 'status'],
    uitleg: ['toelichting', 'uitleg', 'notitie', 'notities', 'opmerking', 'hoe', 'waar']
  };
  const BLAD = ['taken', 'takenlijst', 'todo', 'todos', 'todolijst', 'mijntaken', 'teregelen', 'checklist'];

  /** Heeft dit Excel-bestand taken (en geen reizen)? Dan hoort het bij de takenlijst, niet bij Reizen. */
  function isTakenBestand(sheets) {
    const namen = (sheets || []).map(s => norm(s.name));
    return namen.some(n => ['taken', 'takenlijst', 'todo', 'todos', 'todolijst', 'mijntaken'].includes(n)) && !namen.includes('reizen');
  }

  /** Excel-tabbladen (XLSX.workbook) → {items, waarschuwingen}. X = {text, toDate, yes} uit reizen/xlsx.js. */
  /** De koprij (in de eerste 10 rijen) met in elk geval de kolom Taak. */
  function zoekKop(blad) {
    for (let r = 0; r < Math.min(blad.rows.length, 10); r++) {
      const cells = (blad.rows[r] || []).map(norm), map = {};
      Object.keys(KOL).forEach(k => { for (const a of KOL[k]) { const i = cells.indexOf(a); if (i >= 0 && !Object.values(map).includes(i)) { map[k] = i; break; } } });
      if (map.titel != null) return { r, map };
    }
    return null;
  }
  /** Eén rij als taak (null zonder titel); een onbegrepen datum geeft een waarschuwing. */
  function taakRij(blad, kop, r, X, waarschuwingen) {
    const row = blad.rows[r] || [];
    const cel = k => kop.map[k] == null ? null : row[kop.map[k]];
    const titel = X.text(cel('titel'));
    if (!titel) return null;
    let uiterlijk = X.toDate(cel('uiterlijk'));
    if (uiterlijk === null) { waarschuwingen.push(`${blad.name}, rij ${r + 1}: datum "${X.text(cel('uiterlijk'))}" niet begrepen, zonder datum gezet.`); uiterlijk = ''; }
    return { lijst: X.text(cel('lijst')), titel: titel.slice(0, 160), uiterlijk: uiterlijk || '', klaar: X.yes(cel('klaar')), uitleg: X.text(cel('uitleg')) };
  }
  function uitTabel(sheets, X) {
    const waarschuwingen = [];
    const bladen = (sheets || []).filter(s => BLAD.includes(norm(s.name)));
    // Eigen tabblad Taken gaat voor; anders "Te regelen" uit een reizen-bestand.
    bladen.sort((a, b) => (norm(a.name) === 'teregelen') - (norm(b.name) === 'teregelen'));
    const blad = bladen[0];
    if (!blad) return { items: [], waarschuwingen: ['Geen tabblad "Taken" gevonden.'] };
    const kop = zoekKop(blad);
    if (!kop) return { items: [], waarschuwingen: [`Tabblad "${blad.name}": kolom "Taak" niet gevonden.`] };
    const items = [];
    for (let r = kop.r + 1; r < blad.rows.length; r++) {
      const item = taakRij(blad, kop, r, X, waarschuwingen);
      if (item) items.push(item);
    }
    return { items, waarschuwingen };
  }

  /**
   * Taken toevoegen aan data. items: [{lijst (naam of ''), titel, uiterlijk, klaar, uitleg}].
   * standaard = id van de lijst voor taken zonder lijst. Dezelfde taak in dezelfde lijst komt er niet twee keer in;
   * wel worden datum en toelichting bijgewerkt, en wat in het bestand klaar is wordt afgevinkt.
   */
  /** Een taak die er al is aanvullen met datum, uitleg of klaar; true als er iets veranderde. */
  function bijwerken(al, x, vandaag) {
    let anders = false;
    if (x.uiterlijk && x.uiterlijk !== al.uiterlijk) { al.uiterlijk = x.uiterlijk; anders = true; }
    if (x.uitleg && x.uitleg !== al.uitleg) { al.uitleg = x.uitleg; anders = true; }
    if (x.klaar && !al.klaar) { al.klaar = vandaag; anders = true; }
    return anders;
  }
  function toevoegen(data, items, opt) {
    opt = opt || {};
    const uid = opt.uid || (() => Math.random().toString(36).slice(2, 10));
    const vandaag = opt.vandaag || iso(new Date());
    const standaard = opt.standaard && data.lijsten.some(l => l.id === opt.standaard) ? opt.standaard : data.lijsten[0].id;
    let nieuw = 0, bijgewerkt = 0, dubbel = 0;
    const nieuweLijsten = [];
    const lijstId = naam => {
      if (!naam) return standaard;
      let l = data.lijsten.find(x => norm(x.naam) === norm(naam));
      if (!l) { l = nieuweLijst(naam, uid); data.lijsten.push(l); nieuweLijsten.push(l.naam); }
      return l.id;
    };
    (items || []).forEach(x => {
      const lijst = lijstId(x.lijst);
      const al = data.items.find(i => i.lijst === lijst && norm(i.titel) === norm(x.titel));
      if (al) {
        bijwerken(al, x, vandaag) ? bijgewerkt++ : dubbel++;
        return;
      }
      data.items.push({ id: uid(), lijst, titel: x.titel, uitleg: x.uitleg || '', uiterlijk: x.uiterlijk || '', klaar: x.klaar ? vandaag : '', gemaakt: Date.now() });
      nieuw++;
    });
    return { nieuw, bijgewerkt, dubbel, nieuweLijsten };
  }

  /** Open taken ingedeeld op datum: te laat, vandaag, deze week (t/m 7 dagen), later, zonder datum. */
  function indelen(items, vandaag) {
    const g = { laat: [], vandaag: [], week: [], later: [], geen: [] };
    items.filter(i => !i.klaar).forEach(i => {
      if (!i.uiterlijk) return g.geen.push(i);
      const d = dagen(i.uiterlijk, vandaag);
      (d < 0 ? g.laat : d === 0 ? g.vandaag : d <= 7 ? g.week : g.later).push(i);
    });
    const opDatum = (a, b) => a.uiterlijk < b.uiterlijk ? -1 : a.uiterlijk > b.uiterlijk ? 1 : (a.gemaakt || 0) - (b.gemaakt || 0);
    Object.values(g).forEach(l => l.sort(opDatum));
    g.geen.sort((a, b) => (a.gemaakt || 0) - (b.gemaakt || 0));
    return g;
  }

  /** Samenvatting voor het overzicht en de herinneringen. */
  function samenvatting(data, vandaag) {
    const items = zichtbaar(data);
    const g = indelen(items, vandaag);
    const open = items.filter(i => !i.klaar).length;
    const eerst = g.laat.concat(g.vandaag, g.week)[0] || null;
    return {
      open, laat: g.laat.length, vandaag: g.vandaag.length, week: g.week.length,
      eerst: eerst ? { titel: eerst.titel, uiterlijk: eerst.uiterlijk } : null,
      herinneringen: data.items.filter(i => !i.klaar && i.uiterlijk && dagen(i.uiterlijk, vandaag) >= 0)
        .map(i => ({ id: 'taak-' + i.id, titel: '✅ ' + i.titel, tekst: 'Taak: vandaag uiterlijk', datum: i.uiterlijk, open: 'taken/index.html' }))
    };
  }

  const api = { leeg, heel, emojiVoor, nieuweLijst, zichtbaar, schoon, datumUitRegel, uitTekst, isTakenBestand, uitTabel, toevoegen, indelen, samenvatting, dagen, norm };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Taken = api;
})(typeof window !== 'undefined' ? window : this);
