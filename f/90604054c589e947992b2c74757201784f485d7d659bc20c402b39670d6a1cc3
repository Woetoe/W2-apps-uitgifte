// Projecten (Persoonlijk): de rekenregels, los te testen (tests/projecten.test.js). In de pagina window.Projecten.
//
// Opslag (W2D 'projecten', alleen op deze telefoon):
//   { gebieden: [{id, naam, emoji}],
//     items: [{id, key?, naam, gebied, status, volgende, laatst, deadline:'YYYY-MM-DD'|'', notitie, act:['YYYY-MM-DD'],
//              gemaakt, klaarOp:'YYYY-MM-DD'|'', hand:{veld: ms}, stilGevraagd:'YYYY-MM-DD'|'',
//              vraag:'', vraagOp:'YYYY-MM-DD'|''}],   // vraag van Claude die nog een antwoord nodig heeft
//     toegepast: {sleutel: true} }   // updates van Claude die al verwerkt zijn
//
// Updates komen op twee manieren binnen (zelfde vorm: {id?, naam, gebied, status?, gezet?, volgende?, deadline?, notitie?, vraag?, op}):
//   - tekst die Claude in een chat maakt (/w2-update) en die je deelt naar W2 Apps of plakt: blokken die beginnen met
//     een regel "W2-PROJECT", daaronder "Sleutel: waarde"-regels;
//   - tools/ontwikkeling/projecten.js (Claude-sessies met GitHub), versleuteld in www/ontwikkeling/projecten.dicht.js,
//     alleen te openen met de ontwikkelaarscode.
// Wat je in de app zelf aanpast, gaat voor: een veld dat je ná het moment van een update hebt veranderd, laat die update staan.
(function (root) {
  'use strict';

  const norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const dagen = (datum, vandaag) => Math.round((parse(datum) - parse(vandaag)) / 864e5);

  const STATUS = {
    actief: { naam: 'Actief', emoji: '🔥', kleur: '#ff7a59' },
    wacht: { naam: 'Wacht op iemand', emoji: '⏳', kleur: '#f2b53a' },
    achter: { naam: 'Achtergrond', emoji: '💤', kleur: '#8a93a6' },
    idee: { naam: 'Idee', emoji: '💡', kleur: '#7cb7ff' },
    klaar: { naam: 'Afgerond', emoji: '✅', kleur: '#2fbf71' }
  };
  const VOLGORDE = ['actief', 'wacht', 'achter', 'idee', 'klaar'];
  const STIL_NA = 21;        // dagen zonder iets voordat een actief project de vraag "nog actief?" krijgt
  const AANDACHT = 28;       // venster voor "aandacht laatste 4 weken"

  const STANDAARD = [['W2 Apps', '🛠'], ['Studie', '🎓'], ['Judo', '🥋'], ['Werk / FuZ', '💼'], ['Thuis', '🏠'], ['Geld', '💶'], ['Reizen', '✈️']];
  const EMOJI = [[/w2|app\b|apps|code/, '🛠'], [/studie|examen|rai|cursus|leren/, '🎓'], [/judo|dan\b|toernooi/, '🥋'], [/werk|fuz|klant|freelance|ing\b/, '💼'],
    [/thuis|huis|wonen|klus/, '🏠'], [/geld|financ|belasting|bank/, '💶'], [/reis|vakantie/, '✈️'], [/sport|hardlop|fitness|gezond/, '🏃'],
    [/familie|vriend|relatie|samen/, '❤️'], [/hobby|muziek|kunst|pokemon/, '🎨'], [/auto|fiets/, '🚗']];
  function emojiVoor(naam) {
    const n = String(naam || '').toLowerCase();
    for (const [re, e] of EMOJI) if (re.test(n)) return e;
    return '📁';
  }
  const idVan = naam => norm(naam).slice(0, 40) || 'gebied';

  /** Begin: de standaard levensgebieden, nog geen projecten. */
  function leeg() { return { gebieden: STANDAARD.map(([naam, emoji]) => ({ id: idVan(naam), naam, emoji })), items: [], toegepast: {} }; }

  function heel(data) {
    data = data && typeof data === 'object' ? data : {};
    const out = {
      gebieden: Array.isArray(data.gebieden) ? data.gebieden.filter(g => g && g.id && g.naam) : [],
      items: Array.isArray(data.items) ? data.items.filter(i => i && i.id && i.naam) : [],
      toegepast: data.toegepast && typeof data.toegepast === 'object' ? data.toegepast : {}
    };
    if (!out.gebieden.length) out.gebieden = leeg().gebieden;
    out.items.forEach(i => {
      if (!STATUS[i.status]) i.status = 'actief';
      if (!out.gebieden.some(g => g.id === i.gebied)) i.gebied = out.gebieden[0].id;
      i.act = Array.isArray(i.act) ? i.act : [];
      i.hand = i.hand && typeof i.hand === 'object' ? i.hand : {};
      ['volgende', 'laatst', 'deadline', 'notitie', 'klaarOp', 'vraag', 'vraagOp'].forEach(k => { if (typeof i[k] !== 'string') i[k] = ''; });
    });
    return out;
  }

  /** Levensgebied op naam zoeken of maken. Geeft het id. */
  function gebied(data, naam) {
    naam = String(naam || '').trim().slice(0, 40);
    if (!naam) return data.gebieden[0].id;
    const n = norm(naam);
    const g = data.gebieden.find(x => norm(x.naam) === n || x.id === n) ||
      data.gebieden.find(x => n.length >= 3 && (norm(x.naam).startsWith(n) || n.startsWith(norm(x.naam))));
    if (g) return g.id;
    let id = idVan(naam), k = 2;
    while (data.gebieden.some(x => x.id === id)) id = idVan(naam) + k++;
    data.gebieden.push({ id, naam, emoji: emojiVoor(naam) });
    return id;
  }

  /** Iets gedaan aan dit project op deze dag (voor "aandacht"). */
  function actief(p, dag) {
    if (!p.act.includes(dag)) p.act.push(dag);
    p.act.sort();
    if (p.act.length > 120) p.act = p.act.slice(-120);
  }
  const laatste = p => p.act.length ? p.act[p.act.length - 1] : (p.gemaakt ? iso(new Date(p.gemaakt)) : '');

  /** Nieuw project. */
  function nieuw(data, velden, uid, vandaag) {
    const p = {
      id: uid(), naam: String(velden.naam || '').trim().slice(0, 80), gebied: gebied(data, velden.gebiedNaam) ,
      status: STATUS[velden.status] ? velden.status : 'actief', volgende: String(velden.volgende || '').trim().slice(0, 200),
      laatst: String(velden.laatst || '').trim().slice(0, 200), deadline: geldigeDatum(velden.deadline), notitie: String(velden.notitie || '').slice(0, 2000),
      act: [], gemaakt: Date.now(), klaarOp: '', hand: {}, stilGevraagd: ''
    };
    if (velden.gebied && data.gebieden.some(g => g.id === velden.gebied)) p.gebied = velden.gebied;
    if (velden.key) p.key = String(velden.key);
    if (p.status === 'klaar') p.klaarOp = vandaag;
    actief(p, vandaag);
    data.items.push(p);
    return p;
  }

  /** Nette waarde voor een veld; undefined als het niet mag (onbekende status). */
  function veldWaarde(k, v) {
    if (k === 'deadline') return geldigeDatum(v);
    if (k === 'status') return STATUS[v] ? v : undefined;
    return String(v == null ? '' : v).trim();
  }
  /** Zelf aangepast in de app: velden zetten en onthouden dat jij dit deed (gaat voor latere updates van vóór nu). */
  function wijzig(p, velden, vandaag, nu) {
    nu = nu || Date.now();
    let iets = false;
    for (const k of ['naam', 'gebied', 'status', 'volgende', 'laatst', 'deadline', 'notitie']) {
      if (!(k in velden)) continue;
      const v = veldWaarde(k, velden[k]);
      if (v === undefined || p[k] === v) continue;
      if (k === 'status') zetStatus(p, v, vandaag);
      else p[k] = v;
      p.hand[k] = nu;
      iets = true;
    }
    if (iets) actief(p, vandaag);
    return iets;
  }
  function zetStatus(p, s, vandaag) {
    if (s === 'klaar' && p.status !== 'klaar') p.klaarOp = vandaag;
    if (s !== 'klaar') p.klaarOp = '';
    if (s !== 'actief') p.stilGevraagd = '';
    p.status = s;
  }

  /** Volgende stap gedaan: die wordt de laatst gezette stap; de nieuwe volgende stap mag leeg. */
  function stapGedaan(p, nieuweStap, vandaag, nu) {
    return wijzig(p, { laatst: p.volgende || p.laatst, volgende: nieuweStap || '' }, vandaag, nu);
  }

  // ---------------------------------------------------------------- updates (van Claude)

  const VELD = {
    id: 'id', sleutel: 'id', project: 'naam', naam: 'naam', titel: 'naam', gebied: 'gebied', levensgebied: 'gebied',
    status: 'status', stand: 'status', gezet: 'gezet', gedaan: 'gezet', laatstestap: 'gezet', laatstgezet: 'gezet', laatst: 'gezet',
    volgende: 'volgende', volgendestap: 'volgende', next: 'volgende', deadline: 'deadline', uiterlijk: 'deadline', datum: 'deadline',
    notitie: 'notitie', opmerking: 'notitie', toelichting: 'notitie', vraag: 'vraag', vraagvanclaude: 'vraag'
  };

  /** Status uit gewone taal: "Bezig", "wacht op feedback", "achtergrond", "af"… */
  function statusUit(t) {
    const n = norm(t);
    if (!n) return '';
    if (STATUS[n]) return n;
    if (/^(actief|bezig|loopt|nu|focus|aan)/.test(n)) return 'actief';
    if (/^(wacht|feedback|geblokkeerd)/.test(n)) return 'wacht';
    if (/^(achter|stil|sluimer|pauze|gepauzeerd|geparkeerd|later|ligtstil)/.test(n)) return 'achter';
    if (/^(idee|nognietbegonnen|ooit)/.test(n)) return 'idee';
    if (/^(klaar|afgerond|af$|gedaan|voltooid|done)/.test(n)) return 'klaar';
    return '';
  }

  const MAANDEN = { jan: 1, feb: 2, maa: 3, mrt: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
  /** Datum als 2027-04-03, 3-4-2027 of 3 april 2027 → 'YYYY-MM-DD'; "geen"/leeg → ''. */
  function geldigeDatum(t) {
    const s = String(t == null ? '' : t).trim().toLowerCase();
    if (!s || /^(geen|-|nvt|n\.v\.t\.)$/.test(s)) return '';
    let y, m, d, r;
    if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) [y, m, d] = [+r[1], +r[2], +r[3]];
    else if ((r = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s))) [d, m, y] = [+r[1], +r[2], +r[3]];
    else if ((r = /^(\d{1,2})\s+([a-z]{3,})\.?\s+(\d{4})$/.exec(s)) && MAANDEN[r[2].slice(0, 3)]) [d, m, y] = [+r[1], MAANDEN[r[2].slice(0, 3)], +r[3]];
    else return '';
    const dt = new Date(y, m - 1, d);
    return dt.getMonth() === m - 1 && dt.getDate() === d ? iso(dt) : '';
  }

  /** Tekst met "W2-PROJECT"-blokken → [{naam, gebied, status, gezet, volgende, deadline, notitie, id}]. */
  function uitTekst(tekst) {
    const out = [];
    let cur = null;
    String(tekst || '').split(/\r?\n/).forEach(raw => {
      const r = raw.replace(/^[\s>*•-]+/, '').replace(/\*\*/g, '').trim();
      if (/^w2[\s-]?project\b/i.test(r)) { cur = {}; out.push(cur); return; }
      if (!cur) return;
      const m = /^([A-Za-zÀ-ÿ /]+?)\s*[:=]\s*(.*)$/.exec(r);
      if (!m) return;
      const k = VELD[norm(m[1])];
      if (!k) return;
      const v = m[2].trim();
      if (k === 'status') { const s = statusUit(v); if (s) cur.status = s; }
      else if (k === 'deadline') cur.deadline = geldigeDatum(v);
      else cur[k] = v.slice(0, k === 'notitie' || k === 'vraag' ? 2000 : 200);
    });
    return out.filter(u => u.naam || u.id);
  }
  /** Staat er een W2-PROJECT-blok in deze tekst? */
  const isUpdate = t => /(^|\n)\s*[>*•-]*\s*\**w2[\s-]?project\b/i.test(String(t || ''));

  /** Project bij een update zoeken: op sleutel, dan op naam (ook in het archief). */
  function zoek(data, u) {
    if (u.id) { const p = data.items.find(x => x.key === u.id || x.id === u.id); if (p) return p; }
    const n = norm(u.naam);
    return n ? data.items.find(x => norm(x.naam) === n) : null;
  }

  /** Eén update op een bestaand project: alleen velden die je daarna niet zelf aanpaste. Geeft true als er iets veranderde. */
  function werkBij(data, p, u, op, dag) {
    const mag = k => !(p.hand[k] > op);
    if (u.id && !p.key) p.key = u.id;
    let iets = false;
    for (const f of WERK_BIJ) if (f(p, u, mag, dag, data)) iets = true;
    return iets;
  }
  /** Eén stap van werkBij per veld; geeft true als het veld veranderde. */
  const tekstVeld = (veld, uit, max) => (p, u, mag) => {
    if (u[uit] == null || !mag(veld) || p[veld] === u[uit]) return false;
    p[veld] = String(u[uit]).slice(0, max); return true;
  };
  const WERK_BIJ = [
    (p, u, mag, dag) => {
      if (!(u.status && STATUS[u.status] && mag('status') && p.status !== u.status)) return false;
      zetStatus(p, u.status, dag); return true;
    },
    tekstVeld('laatst', 'gezet', 200),
    tekstVeld('volgende', 'volgende', 200),
    (p, u, mag) => {
      if (u.deadline == null || !mag('deadline')) return false;
      const d = geldigeDatum(u.deadline); if (d === p.deadline) return false;
      p.deadline = d; return true;
    },
    tekstVeld('notitie', 'notitie', 2000),
    (p, u, mag, dag, data) => {
      if (!(u.gebied && mag('gebied') && !p.hand.gebied)) return false;
      const g = gebied(data, u.gebied); if (g === p.gebied) return false;
      p.gebied = g; return true;
    },
    (p, u, mag, dag) => {
      if (u.vraag == null || p.vraag === String(u.vraag).trim()) return false;
      p.vraag = String(u.vraag).trim().slice(0, 2000); p.vraagOp = p.vraag ? dag : ''; return true;
    },
  ];

  /**
   * Updates verwerken. opts.vandaag = 'YYYY-MM-DD', opts.nu = ms.
   * Een update met u.op (ISO-tijd) wordt maar één keer verwerkt (data.toegepast) en verandert geen veld dat je daarna zelf aanpaste.
   * Geeft { nieuw: [namen], bijgewerkt: [namen] }.
   */
  function toepassen(data, updates, uid, opts) {
    opts = opts || {};
    const vandaag = opts.vandaag || iso(new Date()), nu = opts.nu || Date.now();
    const res = { nieuw: [], bijgewerkt: [] };
    for (const u of updates || []) {
      if (u && (u.naam || u.id)) eenKeer(data, u, uid, res, vandaag, nu);
    }
    return res;
  }
  /** Een update met een tijd (u.op) wordt maar één keer verwerkt; dit is zijn sleutel daarvoor ('' zonder tijd). */
  const updateSleutel = u => (u.op ? (u.id || norm(u.naam)) + '@' + u.op : '');
  /** Update toepassen als hij nog niet verwerkt is, en onthouden dat hij verwerkt is. */
  function eenKeer(data, u, uid, res, vandaag, nu) {
    const sl = updateSleutel(u);
    if (sl && data.toegepast[sl]) return;
    if (eenUpdate(data, u, uid, res, vandaag, nu) && sl) data.toegepast[sl] = true;
  }
  /** Eén update toepassen (nieuw project of bijwerken). Geeft false als hij niet bruikbaar is. */
  function eenUpdate(data, u, uid, res, vandaag, nu) {
    const op = u.op ? Date.parse(u.op) || nu : nu;
    const dag = u.op && /^\d{4}-\d{2}-\d{2}/.test(u.op) ? u.op.slice(0, 10) : vandaag;
    let p = zoek(data, u);
    if (p) {
      const iets = werkBij(data, p, u, op, dag);
      actief(p, dag);
      if (iets) res.bijgewerkt.push(p.naam);
      return true;
    }
    if (!u.naam) return false;
    p = nieuw(data, { naam: u.naam, gebiedNaam: u.gebied, status: u.status || 'actief', volgende: u.volgende, laatst: u.gezet, deadline: u.deadline, notitie: u.notitie, key: u.id }, uid, dag);
    if (u.vraag) { p.vraag = String(u.vraag).trim().slice(0, 2000); p.vraagOp = dag; }
    res.nieuw.push(p.naam);
    return true;
  }

  // ---------------------------------------------------------------- weergave

  /** Projecten waar je nu mee verder kunt: actief, of met een deadline (niet afgerond). Deadline eerst, dan wat het laatst aandacht kreeg. */
  function verder(data) {
    return data.items.filter(p => p.status === 'actief' || (p.deadline && p.status !== 'klaar'))
      .sort((a, b) => (a.deadline ? 0 : 1) - (b.deadline ? 0 : 1) || (a.deadline && b.deadline ? (a.deadline < b.deadline ? -1 : 1) : 0) ||
        (laatste(b) > laatste(a) ? 1 : laatste(b) < laatste(a) ? -1 : 0));
  }

  /** Actieve projecten zonder iets in de laatste 3 weken (en niet net al gevraagd). */
  function stil(data, vandaag) {
    return data.items.filter(p => p.status === 'actief' && laatste(p) && -dagen(laatste(p), vandaag) >= STIL_NA &&
      !(p.stilGevraagd && -dagen(p.stilGevraagd, vandaag) < STIL_NA));
  }

  /** Aandacht per levensgebied: aantal dagen met iets gedaan in de laatste 4 weken (alle projecten samen). */
  function aandacht(data, vandaag) {
    return data.gebieden.map(g => {
      const items = data.items.filter(p => p.gebied === g.id);
      const akt = items.reduce((s, p) => s + p.act.filter(d => { const n = -dagen(d, vandaag); return n >= 0 && n < AANDACHT; }).length, 0);
      return { id: g.id, naam: g.naam, emoji: g.emoji, n: items.filter(p => p.status !== 'klaar').length, actief: items.filter(p => p.status === 'actief').length, akt };
    });
  }

  /** Per levensgebied de lopende projecten, op status gesorteerd. */
  function perGebied(data) {
    return data.gebieden.map(g => ({ g, items: data.items.filter(p => p.gebied === g.id && p.status !== 'klaar')
      .sort((a, b) => VOLGORDE.indexOf(a.status) - VOLGORDE.indexOf(b.status) || a.naam.localeCompare(b.naam, 'nl')) }));
  }
  const afgerond = data => data.items.filter(p => p.status === 'klaar').sort((a, b) => (b.klaarOp || '') > (a.klaarOp || '') ? 1 : -1);

  /** Projecten met een open vraag van Claude, oudste eerst. */
  const vragen = data => data.items.filter(p => p.vraag && p.status !== 'klaar').sort((a, b) => (a.vraagOp || '') < (b.vraagOp || '') ? -1 : 1);

  /** Antwoord gegeven: de vraag is weg; geeft de tekst voor Feedback (gaat versleuteld naar de wekelijkse verwerking). */
  function beantwoord(p, antwoord, vandaag) {
    const tekst = `Antwoord op vraag van Claude bij project "${p.naam}"${p.key ? ` (id ${p.key})` : ''}:\nVraag: ${p.vraag}\nAntwoord: ${String(antwoord || '').trim()}`;
    p.vraag = ''; p.vraagOp = '';
    actief(p, vandaag);
    return tekst;
  }

  /**
   * Meldingen voor de app (W2.publish('herinneringen-projecten'), native ReminderJob):
   * een vraag van Claude op de dag dat hij binnenkwam, een deadline een week van tevoren en op de dag zelf.
   */
  const openProject = id => 'projecten/index.html#p=' + String(id).replace(/[^A-Za-z0-9_-]/g, '');
  /** Meldingen voor de deadline: een week van tevoren (als dat nog kan) en op de dag zelf. */
  function deadlineMeldingen(p, vandaag, out) {
    // Vaste datums: de app meldt pas als de dag er is (en elke melding maar één keer).
    const d = dagen(p.deadline, vandaag);
    if (d < 0) return;
    const erna = p.volgende ? ' · → ' + p.volgende : '';
    if (d >= 2) {
      const pd = parse(p.deadline), week = iso(new Date(pd.getFullYear(), pd.getMonth(), pd.getDate() - 7));   // op de kalender, ook rond de zomertijd
      out.push({ id: 'pj-dl7-' + p.id + '-' + p.deadline, titel: '🧭 ' + p.naam, tekst: (d > 7 ? 'Deadline over een week' : `Deadline over ${d} dagen`) + erna, datum: week < vandaag ? vandaag : week, open: openProject(p.id) });
    }
    out.push({ id: 'pj-dl0-' + p.id + '-' + p.deadline, titel: '🧭 ' + p.naam, tekst: 'Deadline is vandaag' + erna, datum: p.deadline, open: openProject(p.id) });
  }
  function herinneringen(data, vandaag) {
    const out = [];
    for (const p of data.items) {
      if (p.status === 'klaar') continue;
      if (p.vraag) out.push({ id: 'pj-vraag-' + p.id, titel: '❓ Vraag van Claude: ' + p.naam, tekst: p.vraag.slice(0, 140), datum: p.vraagOp || vandaag, open: openProject(p.id) });
      if (p.deadline) deadlineMeldingen(p, vandaag, out);
    }
    return out;
  }

  /** Samenvatting voor het overzicht op het startscherm (W2D 'dash-projecten'). */
  function samenvatting(data, vandaag) {
    const g = id => data.gebieden.find(x => x.id === id) || { emoji: '📁', naam: '' };
    const v = verder(data, vandaag);
    return {
      verder: v.slice(0, 5).map(p => ({ id: p.id, naam: p.naam, emoji: g(p.gebied).emoji, gebied: g(p.gebied).naam, status: p.status, volgende: p.volgende, dl: p.deadline ? dagen(p.deadline, vandaag) : null })),
      meer: Math.max(0, v.length - 5),
      gebieden: aandacht(data, vandaag).filter(x => x.n || x.akt),
      stil: stil(data, vandaag).length,
      wacht: data.items.filter(p => p.status === 'wacht').length,
      vragen: vragen(data).map(p => ({ id: p.id, naam: p.naam })),
      open: data.items.filter(p => p.status !== 'klaar').length
    };
  }

  // Waar de app-updates staan (openbaar uitgifterepo). Daar staat dezelfde versleutelde projecten.dicht.js als f/<sha256>.
  const BRON = 'https://raw.githubusercontent.com/Woetoe/W2-apps-uitgifte/main/';
  const BESTAND = 'ontwikkeling/projecten.dicht.js';
  const ELKE = 15 * 60 * 1000;   // hooguit eens per kwartier online kijken

  /**
   * Nieuwste versleutelde projectstand rechtstreeks uit het uitgifterepo, zonder dat je de app hoeft bij te werken.
   * Veilig: alleen wat met de ontwikkelaarscode versleuteld is, gaat open (AES-GCM controleert dat), en de sha256 moet kloppen.
   */
  async function nieuwsteBlob(fetchFn, base, sha256) {
    base = base || BRON;
    const m = await (await fetchFn(base + 'manifest.json?t=' + Date.now(), { cache: 'no-store' })).json();
    const f = m && m.files && m.files[BESTAND];
    if (!f || !/^[0-9a-f]{64}$/.test(f.h)) return null;
    const r = await fetchFn(base + 'f/' + f.h);
    if (!r.ok) return null;
    const t = await r.text();
    if (sha256 && (await sha256(t)) !== f.h) return null;
    return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
  }

  /**
   * Updates van Claude verwerken, alleen met de ontwikkelaarscode: eerst wat in de app zit (www/ontwikkeling/projecten.dicht.js),
   * dan (opts.online) de nieuwste stand uit het uitgifterepo, zodat een update van Claude binnen een paar minuten
   * binnen is zonder bijwerken. Wordt aangeroepen door de pagina en door het startscherm. Geeft {nieuw, bijgewerkt} of null.
   */
  async function vanClaude(D, Ontw, blob, publish, opts) {
    const code = D && D.get('ontwikkelaar', '');
    if (!code || !Ontw) return null;
    const updates = await updatesVan(D, Ontw, code, blob, opts || {});
    if (!updates.length) return blob ? { nieuw: [], bijgewerkt: [] } : null;
    const data = heel(D.get('projecten', null));
    const r = opVolgorde(D, data, updates);
    if (r.nieuw.length || r.bijgewerkt.length || nieuwToegepast(D, data)) bewaar(D, data, publish);
    return r;
  }
  const losseId = () => Math.random().toString(36).slice(2, 12);
  /** Updates op tijdsvolgorde toepassen. */
  function opVolgorde(D, data, updates) {
    updates.sort((a, b) => String(a.op || '') < String(b.op || '') ? -1 : 1);
    return toepassen(data, updates, D.uid || losseId, { vandaag: D.date.today() });
  }
  /** Projecten bewaren, met de samenvatting voor het startscherm en de meldingen. */
  function bewaar(D, data, publish) {
    D.set('projecten', data);
    D.set('dash-projecten', samenvatting(data, D.date.today()));
    if (publish) publish('herinneringen-projecten', herinneringen(data, D.date.today()));
  }
  /** Zijn er updates als verwerkt gemarkeerd sinds de bewaarde stand? */
  const nieuwToegepast = (D, data) => Object.keys(data.toegepast).length !== Object.keys((D.get('projecten', null) || {}).toegepast || {}).length;
  const stilFout = e => globalThis.W2 && W2.stil && W2.stil(e, 'gegevens');
  /** Alle updates: uit de app, en (hooguit eens per kwartier) de nieuwste online. */
  async function updatesVan(D, Ontw, code, blob, opts) {
    const updates = [];
    const lees = async b => { if (!b) return; try { const x = await Ontw.open(b, code); if (x && Array.isArray(x.updates)) updates.push(...x.updates); } catch (e) { stilFout(e); } };
    await lees(blob);
    if (opts.fetch && Date.now() - (D.get('projecten-online', 0) || 0) > ELKE) {
      try { await lees(await nieuwsteBlob(opts.fetch, opts.base, opts.sha256)); D.set('projecten-online', Date.now()); } catch (e) { stilFout(e); }
    }
    return updates;
  }

  /** sha256 van tekst als hex (WebCrypto). */
  async function sha256hex(t) {
    const C = (typeof crypto !== 'undefined' && crypto.subtle) ? crypto : globalThis.crypto;
    const h = await C.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, '0')).join('');
  }

  const api = { STATUS, VOLGORDE, STIL_NA, AANDACHT, STANDAARD, norm, iso, dagen, leeg, heel, gebied, emojiVoor, nieuw, wijzig, stapGedaan, zetStatus,
    statusUit, geldigeDatum, uitTekst, isUpdate, zoek, toepassen, verder, stil, aandacht, perGebied, afgerond, samenvatting, laatste, actief, vanClaude,
    vragen, beantwoord, herinneringen, nieuwsteBlob, BRON, BESTAND, sha256hex };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Projecten = api;
})(typeof window !== 'undefined' ? window : globalThis);
