/* W2 Apps — indeling van de Spellen-tab (19 december 2026).
   De spellen staan in groepen met een kopje (Feest, Bord, Kaart & dobbel, Actie, Voor jezelf, Puzzels, Elke dag),
   met bovenaan filterknopjes per groep en ⭐ Favorieten. Onder "Filter" kun je op labels filteren: alleen, met z'n
   tweeën, groep, samen op één telefoon, meer telefoons, tegen de computer en zonder internet (alles wat je aantikt
   moet kloppen). Elk spel heeft één vaste groep; een favoriet staat bij "Alles" bovenaan, bij zijn groep in die groep.
   Keuzes en favorieten staan alleen op dit apparaat (W2D 'spellen-indeling').
   Werkt in de app (index.html) en in de webversie (tools/web/index.html), samen met startkeuze.js (✎ Aanpassen).
   Nieuw spel? Zet het in SPELLEN hieronder (tests/spelindeling.test.js controleert dat elke tegel erin staat).
   In node te testen. */
(function (root) {
  'use strict';
  const SLEUTEL = 'spellen-indeling';

  const GROEPEN = [
    { id: 'feest', em: '🎉', naam: 'Feest', uitleg: 'Met een groep, samen in de kamer' },
    { id: 'bord', em: '🧠', naam: 'Bord', uitleg: 'Denken en schuiven op een bord' },
    { id: 'kaart', em: '🃏', naam: 'Kaart & dobbel', uitleg: 'Kaarten, stenen en dobbelstenen' },
    { id: 'actie', em: '🕹️', naam: 'Actie', uitleg: 'Snel, tegen elkaar of samen' },
    { id: 'solo', em: '👤', naam: 'Voor jezelf', uitleg: 'Alleen spelen, met levels en records' },
    { id: 'puzzel', em: '🧩', naam: 'Puzzels', uitleg: 'Rustig nadenken, in je eentje' },
    { id: 'dag', em: '📅', naam: 'Elke dag', uitleg: 'Elke dag iets nieuws' }
  ];
  const OVERIG = { id: 'overig', em: '🎲', naam: 'Overig', uitleg: 'Nog niet ingedeeld' };

  /* Per spel (map in www/): g = groep, s = [minste, meeste spelers], m = hoe:
     p = tegen de computer, e = samen op één telefoon, n = met meer telefoons. */
  const SPELLEN = {
    explosie: { g: 'feest', s: [2, 16], m: 'e' },
    infiltrant: { g: 'feest', s: [3, 20], m: 'e' },
    jaarband: { g: 'feest', s: [1, 8], m: 'e' },
    legtuit: { g: 'feest', s: [4, 20], m: 'e' },
    tekenen: { g: 'feest', s: [2, 8], m: 'en' },
    ontsnap: { g: 'feest', s: [2, 2], m: 'n' },
    pubquiz: { g: 'feest', s: [1, 16], m: 'n' },
    weerwolven: { g: 'feest', s: [5, 12], m: 'n' },
    vingerspel: { g: 'feest', s: [2, 10], m: 'e' },
    kronkel: { g: 'feest', s: [1, 8], m: 'pn' },

    schaken: { g: 'bord', s: [1, 2], m: 'pen' },
    dammen: { g: 'bord', s: [1, 2], m: 'pen' },
    halma: { g: 'bord', s: [1, 6], m: 'pen' },
    backgammon: { g: 'bord', s: [1, 2], m: 'pen' },
    barricade: { g: 'bord', s: [1, 4], m: 'pen' },
    biljart: { g: 'bord', s: [1, 2], m: 'pen' },
    slagveld: { g: 'bord', s: [1, 2], m: 'pn' },
    zeeslag: { g: 'bord', s: [1, 2], m: 'pen' },

    pesten: { g: 'kaart', s: [1, 8], m: 'pen' },
    klaverjassen: { g: 'kaart', s: [1, 4], m: 'pn' },
    tegelrummy: { g: 'kaart', s: [1, 4], m: 'pen' },
    woordbord: { g: 'kaart', s: [1, 4], m: 'pen' },
    vijfworp: { g: 'kaart', s: [1, 6], m: 'pen' },
    kudde: { g: 'kaart', s: [1, 6], m: 'pen' },
    tegeltje: { g: 'kaart', s: [1, 4], m: 'pn' },
    werelden: { g: 'kaart', s: [1, 5], m: 'pe' },

    dampoe: { g: 'actie', s: [1, 4], m: 'pen' },
    duel: { g: 'actie', s: [1, 2], m: 'pen' },
    pressure: { g: 'actie', s: [1, 2], m: 'n' },
    molrat: { g: 'actie', s: [1, 2], m: 'pe' },

    kunstkamer: { g: 'solo', s: [1, 1], m: '' },
    retro: { g: 'solo', s: [1, 1], m: '' },
    schuiver: { g: 'solo', s: [1, 1], m: '' },
    slangen: { g: 'solo', s: [1, 1], m: '' },
    legioen: { g: 'solo', s: [1, 1], m: 'p' },
    hofkaarten: { g: 'kaart', s: [1, 1], m: 'p' },
    bolwerk: { g: 'solo', s: [1, 1], m: '' },
    kroonrijk: { g: 'solo', s: [1, 2], m: 'pn' },
    kogels: { g: 'solo', s: [1, 1], m: '' },
    vrijetrap: { g: 'solo', s: [1, 1], m: '' },
    mokum: { g: 'solo', s: [1, 6], m: 'n' },
    kleurboek: { g: 'solo', s: [1, 1], m: '' },
    artis: { g: 'solo', s: [1, 1], m: '' },

    sudoku: { g: 'puzzel', s: [1, 1], m: '' },
    moordoku: { g: 'puzzel', s: [1, 1], m: '' },
    mijnenveger: { g: 'puzzel', s: [1, 1], m: '' },
    patience: { g: 'puzzel', s: [1, 1], m: '' },
    spider: { g: 'puzzel', s: [1, 1], m: '' },
    freecell: { g: 'puzzel', s: [1, 1], m: '' },
    tripeaks: { g: 'puzzel', s: [1, 1], m: '' },
    rovers: { g: 'puzzel', s: [1, 1], m: '' },
    raadhit: { g: 'solo', s: [1, 1], m: '' },

    dagwoord: { g: 'dag', s: [1, 1], m: '' },
    wereldprik: { g: 'dag', s: [1, 1], m: '' },
    raadwoord: { g: 'dag', s: [1, 1], m: '' },
    wistjedat: { g: 'dag', s: [1, 1], m: '' }
  };

  const LABELS = [
    { id: 'alleen', em: '👤', naam: 'Alleen' },
    { id: 'twee', em: '👥', naam: "Met z'n tweeën" },
    { id: 'groep', em: '👨‍👩‍👧', naam: 'Groep (3+)' },
    { id: 'een', em: '📱', naam: 'Samen op één telefoon' },
    { id: 'meer', em: '📱📱', naam: 'Meer telefoons' },
    { id: 'pc', em: '🤖', naam: 'Tegen de computer' },
    { id: 'offline', em: '✈️', naam: 'Zonder internet' }
  ];

  /** Klopt dit label voor dit spel? app = in de Android-app (daar werken meer telefoons ook zonder internet). */
  /** Wat elk label vraagt van een spel (min/max spelers en manieren: e = één telefoon, n = meer telefoons, p = computer). */
  const LABEL_EIS = {
    alleen: (min) => min === 1,
    twee: (min, max) => min <= 2 && max >= 2,
    groep: (min, max) => max >= 3,
    een: (min, max, m) => m.includes('e'),
    meer: (min, max, m) => m.includes('n'),
    pc: (min, max, m) => m.includes('p'),
    // Zonder internet: alleen spelen, tegen de computer of op één telefoon gaat overal; meer telefoons alleen in de app (dichtbij)
    offline: (min, max, m, app) => min === 1 || m.includes('p') || m.includes('e') || Boolean(app && m.includes('n')),
  };
  function heeft(sp, label, app) {
    if (!sp || !Object.prototype.hasOwnProperty.call(LABEL_EIS, label)) return false;
    const [min, max] = sp.s, m = sp.m || '';
    return LABEL_EIS[label](min, max, m, app);
  }
  /** Alle aangetikte labels moeten kloppen. Zonder internet mét twee of een groep: dan moet samen spelen ook zonder
      internet gaan (op één telefoon, of in de app met meer telefoons dichtbij). */
  function past(sp, labels, app) {
    const L = labels || [];
    if (!L.every(l => heeft(sp, l, app))) return false;
    if (L.includes('offline') && (L.includes('twee') || L.includes('groep'))) {
      const m = (sp && sp.m) || '';
      return m.includes('e') || (app && m.includes('n'));
    }
    return true;
  }

  /** Waar een spel komt te staan en of je het ziet. kies = 'alles' | 'fav' | groep-id. */
  function plek(key, st, app) {
    const sp = SPELLEN[key];
    const g = sp ? sp.g : 'overig';
    const fav = (st.fav || []).includes(key);
    const bak = fav && (st.kies === 'alles' || st.kies === 'fav') ? 'fav' : g;
    const groepOk = st.kies === 'alles' || (st.kies === 'fav' ? fav : st.kies === g);
    return { bak, zien: groepOk && past(sp || { s: [1, 99], m: 'pen' }, st.labels, app) };
  }
  /** Favoriet aan of uit; nieuwe achteraan. */
  function ster(fav, key) {
    const f = (fav || []).filter(k => k !== key);
    if (f.length === (fav || []).length) f.push(key);
    return f;
  }
  /** Bewaarde stand, met nette standaardwaarden (oude of kapotte stand mag niets breken). */
  function stand(x) {
    const ids = ['alles', 'fav'].concat(GROEPEN.map(g => g.id), 'overig');
    const o = x && typeof x === 'object' ? x : {};
    return {
      kies: ids.includes(o.kies) ? o.kies : 'alles',
      labels: Array.isArray(o.labels) ? o.labels.filter(l => LABELS.some(L => L.id === l)) : [],
      fav: Array.isArray(o.fav) ? o.fav.filter(k => typeof k === 'string') : []
    };
  }
  /** Korte labels op de tegel. */
  function plaatjes(sp) {
    if (!sp) return [];
    const [min, max] = sp.s, m = sp.m || '', uit = [];
    uit.push(max === 1 ? ['👤', 'alleen', 'Alleen'] : ['👥', min === max ? String(min) : `${min}–${max}`, `${min === max ? min : min + ' tot ' + max} spelers`]);
    if (m.includes('p')) uit.push(['🤖', '', 'Tegen de computer']);
    if (m.includes('e')) uit.push(['📱', '', 'Samen op één telefoon']);
    if (m.includes('n')) uit.push(['📱📱', '', 'Met meer telefoons']);
    return uit;
  }

  const api = { SLEUTEL, GROEPEN, SPELLEN, LABELS, heeft, past, plek, ster, stand, plaatjes };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de pagina
  const doc = root.document;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const get = () => { try { return stand(root.W2D ? W2D.get(SLEUTEL, null) : JSON.parse(localStorage.getItem('w2d-' + SLEUTEL) || 'null')); } catch (e) { return stand(null); } };
  const zet = v => { try { if (root.W2D) W2D.set(SLEUTEL, v); else localStorage.setItem('w2d-' + SLEUTEL, JSON.stringify(v)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } };

  const css = doc.createElement('style');
  css.textContent = `
.si-balk{display:flex;gap:8px;overflow-x:auto;margin:2px -16px 0;padding:2px 16px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.si-balk::-webkit-scrollbar{display:none}
.si-chip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line,#30344a);background:var(--panel,#1d202c);color:var(--text,#f2efe8);font:700 15px/1 var(--f-display,system-ui);cursor:pointer;white-space:nowrap}
.si-chip.aan{background:#4fd1a5;border-color:#4fd1a5;color:#0b2a20}
.si-chip .n{font-size:12px;opacity:.75;font-weight:800}
.si-chip.si-f{border-style:dashed}
.si-chip.si-f.vol{border-style:solid;border-color:#ffd166;color:#ffd166}
.si-labels{display:flex;flex-wrap:wrap;gap:8px;padding:12px;border-radius:18px;background:var(--panel,#1d202c);border:1px solid var(--line,#30344a)}
.si-labels[hidden]{display:none}
.si-labels p{flex-basis:100%;margin:0 0 2px;color:var(--muted,#a3a6b9);font-size:13px}
.si-labels .si-chip{min-height:36px;font-size:14px;background:transparent}
.si-labels .si-chip.aan{background:#4fd1a5}
.si-labels .si-wis{border:0;background:none;color:#ff8a8f;font:700 14px system-ui;padding:6px 4px;cursor:pointer;margin-left:auto}
.si-tel{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-2px 2px 0;color:var(--muted,#a3a6b9);font-size:14px}
.si-tel .si-chip{min-height:36px;font-size:14px}
.si-tip{margin:0 2px;color:var(--muted,#a3a6b9);font-size:13px}
.si-groep{display:flex;flex-direction:column;gap:12px}
.si-groep h3{margin:10px 2px 0;font:800 19px/1.2 var(--f-display,system-ui);display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.si-groep h3 small{font:500 13px var(--f-body,system-ui);color:var(--muted,#a3a6b9)}
.panel:not(.sk-bewerk) .si-uit{display:none!important}
.panel:not(.sk-bewerk) .si-groep:not(:has(a.tile:not(.sk-uit):not(.si-uit))){display:none}
.panel.sk-bewerk .si-groep:not(:has(a.tile:not(.sk-uit))){display:none}
.si-leeg{text-align:center;color:var(--muted,#a3a6b9);padding:18px 12px;font-size:15px}
.si-leeg b{display:block;color:var(--text,#fff);font-size:18px;margin-bottom:4px}
.si-leeg button{margin-top:10px;padding:10px 18px;border-radius:999px;border:0;background:#4fd1a5;color:#0b2a20;font:700 15px var(--f-display,system-ui);cursor:pointer}
.si-groep a.tile{padding-right:48px}
.si-groep .sk-leeg{display:none!important}
.si-ster{position:absolute;top:6px;right:6px;z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.28);color:#fff;font:400 22px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.si-ster.aan{color:#ffd166;background:rgba(0,0,0,.4)}
.panel.sk-bewerk .si-ster{display:none}
.tile span.si-lab{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;opacity:1;font-size:12px}
.tile span.si-lab i{font-style:normal;font-weight:700;padding:3px 7px;border-radius:999px;background:rgba(255,255,255,.12);line-height:1.2}`;
  doc.head.appendChild(css);

  /** Lijn of emoji bij een groep, wat bij de gekozen symbolen past (indeling.js). */
  const icoon = (id, em) => (root.W2Indeling && root.W2Indeling.PAD['g-' + id] ? root.W2Indeling.groepIcoon(id, em) : esc(em));
  const sleutel = el => (el.getAttribute('href') || '').split('/')[0];

  function koppel(opts) {
    const p = doc.getElementById((opts && opts.paneel) || 'p-spellen');
    if (!p || p.querySelector('.si-balk')) return;
    const app = !!root.W2Native;
    const oud = p.querySelector(':scope > .tiles');
    if (!oud) return;
    const tegels = Array.from(oud.querySelectorAll(':scope > a.tile'));
    // Volgorde binnen een groep: zoals in SPELLEN hierboven; onbekende spellen achteraan in de volgorde van het startscherm
    const orde = Object.keys(SPELLEN);
    const volg = new Map(tegels.map((t, i) => { const j = orde.indexOf(sleutel(t)); return [t, j < 0 ? 1000 + i : j]; }));
    let st = get();

    // Bovenbalk, labels, teller, tip
    const balk = doc.createElement('div'); balk.className = 'si-balk'; balk.setAttribute('role', 'toolbar'); balk.setAttribute('aria-label', 'Spellen filteren');
    const labels = doc.createElement('div'); labels.className = 'si-labels'; labels.hidden = true;
    const tel = doc.createElement('div'); tel.className = 'si-tel';
    tel.innerHTML = '<span aria-live="polite"></span><button type="button" class="si-chip si-f" data-filter aria-expanded="false">⚙︎ Filter</button>';
    const telTekst = tel.querySelector('span'), fknop = tel.querySelector('[data-filter]');
    const tip = doc.createElement('p'); tip.className = 'si-tip'; tip.textContent = 'Tip: houd een spel ingedrukt en tik op ☆ om het bovenaan bij je favorieten te zetten.';
    const leeg = doc.createElement('div'); leeg.className = 'si-leeg'; leeg.hidden = true;
    oud.before(balk, tel, labels, tip);

    // Een vak per groep (favorieten eerst)
    const bakken = {};
    const maakGroep = g => {
      const w = doc.createElement('div'); w.className = 'si-groep'; w.dataset.g = g.id;
      w.innerHTML = `<h3>${icoon(g.id, g.em)} ${esc(g.naam)} <small>${esc(g.uitleg)}</small></h3><div class="tiles"></div>`;
      bakken[g.id] = w.querySelector('.tiles');
      return w;
    };
    const groepen = [{ id: 'fav', em: '⭐', naam: 'Mijn favorieten', uitleg: 'Jouw spellen bovenaan' }].concat(GROEPEN, OVERIG).map(maakGroep);
    oud.before(...groepen, leeg);

    // Ster en labels op elke tegel
    tegels.forEach(t => {
      const k = sleutel(t), tekst = t.querySelector(':scope > div');
      const lab = plaatjes(SPELLEN[k]);
      if (tekst && lab.length && !tekst.querySelector('.si-lab')) {
        const s = doc.createElement('span'); s.className = 'si-lab';
        s.innerHTML = lab.map(([em, t2, titel]) => `<i title="${esc(titel)}" aria-label="${esc(titel)}">${esc(em)}${t2 ? ' ' + esc(t2) : ''}</i>`).join('');
        tekst.appendChild(s);
      }
      const b = doc.createElement('button'); b.type = 'button'; b.className = 'si-ster'; b.dataset.k = k;
      t.appendChild(b);
    });
    oud.remove();

    const naamVan = id => id === 'alles' ? 'Alles' : id === 'fav' ? 'Favorieten' : ((GROEPEN.find(g => g.id === id) || OVERIG).naam);
    function tekenBalk() {
      const aantal = g => tegels.filter(t => (SPELLEN[sleutel(t)] || { g: 'overig' }).g === g && !t.classList.contains('sk-uit')).length;
      const knop = (id, em, nm, n) => `<button type="button" class="si-chip${st.kies === id ? ' aan' : ''}" data-kies="${id}" aria-pressed="${st.kies === id}">${em ? icoon(id, em) + ' ' : ''}${esc(nm)}${n != null ? ` <span class="n">${n}</span>` : ''}</button>`;
      const heeftOverig = tegels.some(t => !SPELLEN[sleutel(t)]);
      balk.innerHTML = knop('alles', '', 'Alles') + knop('fav', '⭐', 'Favorieten', st.fav.filter(k => tegels.some(t => sleutel(t) === k)).length)
        + GROEPEN.map(g => knop(g.id, g.em, g.naam, aantal(g.id))).join('') + (heeftOverig ? knop('overig', OVERIG.em, OVERIG.naam, aantal('overig')) : '');
      fknop.classList.toggle('vol', st.labels.length > 0);
      fknop.setAttribute('aria-expanded', String(!labels.hidden));
      fknop.innerHTML = (labels.hidden ? '⚙︎ Filter' : '⚙︎ Filter ▴') + (st.labels.length ? ` <span class="n">${st.labels.length}</span>` : '');
      labels.innerHTML = '<p>Wat moet het spel kunnen? Alles wat je aantikt moet kloppen.</p>'
        + LABELS.map(l => `<button type="button" class="si-chip${st.labels.includes(l.id) ? ' aan' : ''}" data-label="${l.id}" aria-pressed="${st.labels.includes(l.id)}">${esc(l.em)} ${esc(l.naam)}</button>`).join('')
        + (st.labels.length ? '<button type="button" class="si-wis">Wissen</button>' : '');
    }
    function teken() {
      const fav = st.fav.filter(k => tegels.some(t => sleutel(t) === k));
      // Zet elke tegel in zijn vak: favorieten in jouw volgorde, de rest in de volgorde van het startscherm
      const lijst = tegels.slice().sort((a, b) => {
        const fa = fav.indexOf(sleutel(a)), fb = fav.indexOf(sleutel(b));
        if ((st.kies === 'alles' || st.kies === 'fav') && (fa >= 0 || fb >= 0)) return (fa < 0 ? 1e6 : fa) - (fb < 0 ? 1e6 : fb) || volg.get(a) - volg.get(b);
        return volg.get(a) - volg.get(b);
      });
      lijst.forEach(t => {
        const k = sleutel(t), w = plek(k, st, app);
        bakken[w.bak].appendChild(t);
        t.classList.toggle('si-uit', !w.zien);
        const b = t.querySelector(':scope > .si-ster'), aan = fav.includes(k);
        b.classList.toggle('aan', aan); b.textContent = aan ? '★' : '☆';
        b.setAttribute('aria-label', aan ? 'Uit je favorieten halen' : 'Bij je favorieten zetten');
        b.setAttribute('aria-pressed', String(aan));
      });
      tip.hidden = fav.length > 0 || st.kies !== 'alles';
      tekenBalk();
      telAf();
    }
    /** Uitleg als er niets te zien is. */
    function leegTekst() {
      if (st.kies === 'fav' && !st.fav.length) return '<b>Nog geen favorieten</b>Houd een spel ingedrukt en tik op ☆, dan staat het hier.<br><button type="button" data-kies="alles">Alle spellen</button>';
      if (st.kies === 'alles' && !st.labels.length) return '<b>Niets op dit scherm</b>Tik onderaan op + Toevoegen om te kiezen wat je hier wilt.';
      return '<b>Geen spellen met deze keuze</b>Haal een filter weg of kijk bij Alles.<br><button type="button" data-reset>Alles tonen</button>';
    }
    function telTekstVoor(n) {
      if (st.kies === 'alles' && !st.labels.length) return `${n} spellen`;
      const filter = st.labels.length ? ' · ' + st.labels.map(l => LABELS.find(L => L.id === l).em).join(' ') : '';
      return `${n} ${n === 1 ? 'spel' : 'spellen'} in ${naamVan(st.kies)}${filter}`;
    }
    function telAf() {
      const n = tegels.filter(t => !t.classList.contains('si-uit') && !t.classList.contains('sk-uit')).length;
      telTekst.textContent = telTekstVoor(n);
      if (n || p.classList.contains('sk-bewerk')) { leeg.hidden = true; return; }
      leeg.hidden = false;
      leeg.innerHTML = leegTekst();
    }
    const bewaar = () => { zet(st); teken(); };

    /** Tik op het sterretje: favoriet aan of uit (de sterren zie je bij ✎ Aanpassen). */
    function sterTik(e, s) {
      e.preventDefault(); e.stopPropagation();
      st.fav = ster(st.fav, s.dataset.k);
      if (root.W2 && W2.vibrate) W2.vibrate(12);
      bewaar();
    }
    function kiesTik(c) {
      st.kies = c.dataset.kies; bewaar();
      if (c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    function labelTik(l) {
      const id = l.dataset.label;
      st.labels = st.labels.includes(id) ? st.labels.filter(x => x !== id) : st.labels.concat(id);
      bewaar();
    }
    /** Knoppen in de balk en het filterpaneel; true als er een geraakt is. */
    function filterTik(e) {
      const c = e.target.closest('[data-kies]');
      if (c && (balk.contains(c) || leeg.contains(c))) { kiesTik(c); return true; }
      if (e.target.closest('[data-filter]')) { labels.hidden = !labels.hidden; tekenBalk(); return true; }
      const l = e.target.closest('[data-label]');
      if (l) { labelTik(l); return true; }
      return false;
    }
    p.addEventListener('click', e => {
      const s = e.target.closest('.si-ster');
      if (s && p.contains(s)) { sterTik(e, s); return; }
      if (filterTik(e)) return;
      if (e.target.closest('.si-wis')) { st.labels = []; bewaar(); return; }
      if (e.target.closest('[data-reset]')) { st.kies = 'alles'; st.labels = []; bewaar(); }
    }, true);
    // ✎ Aanpassen (startkeuze.js) zet klassen op tegels en paneel: teller en knopjes bijwerken
    if (root.MutationObserver) {
      let t = null;
      new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { tekenBalk(); telAf(); }, 30); })
        .observe(p, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    teken();
  }

  root.W2Spelindeling = Object.assign(api, { koppel });
})(typeof window !== 'undefined' ? window : globalThis);
