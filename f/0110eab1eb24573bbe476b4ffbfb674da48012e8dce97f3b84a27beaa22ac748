/* W2 Apps — spellen aan één tafel: alles wat om het spel zelf heen zit (28 december 2026). Gebruikt door Barricade en Pesten.
   Startscherm, tegen de computer, samen op één telefoon, met meer telefoons (w2groep.js), instellingen, bewaren, de computer
   laten spelen en de uitslag. Laden na w2groep.js en w2beurt.js; de opmaak staat in w2tafel.css.

   W2Tafel({
     spel, naam, pre,            // map van het spel, naam, voorvoegsel voor de opslag
     max, cpus: [1, 2, 3],       // meeste spelers; keuze voor het aantal computers
     titel, onder, plaatje,      // startscherm: titel (HTML), één regel uitleg, tekening (svg)
     regels,                     // spelregels (HTML)
     standaard: {},              // extra instellingen met hun beginwaarde
     opties: [[sleutel, titel, uitleg]],   // schakelaars bij Instellingen
     maak(spelers, S, oud),      // nieuw potje; oud = het vorige potje aan dezelfde tafel (of null)
     doe(M, p, a),               // zet uitvoeren, true als het mocht. M.seq gaat omhoog en M.laatste.n is nieuw als er iets te zien is
     computer(M, p, level),      // zet van de computer
     vanzelf(M),                 // zet die niemand hoeft te doen (of null)
     kijk(M, p),                 // wat speler p mag zien (alleen bij geheime dingen)
     wacht(T),                   // hoe lang wachten tot de volgende zet van de computer (ms)
     scherm(T), stand(M),        // het spel tekenen (HTML); korte tekst bij Doorgaan
     naZet(T, l),                // geluid, meldingen en beweging na M.laatste (l), nadat er getekend is
     knoppen(T),                 // eigen knoppen { naam({ el }) } bij data-a
     uitslag(T),                 // regels onder de uitslag: [[naam, rechts, winnaar?]]
     balk(T),                    // extra velden voor w2beurt.js, bv. { doe, stil }
     beurt(o), meld(M, level)    // W2Beurt.toon en W2Spel.meldPotje van het spel zelf
   })
   T = { M, S, ui, G, isCpu(p), ik(), aanZet(), act(a), render(), toast(t), tone, buzz, esc }. Geeft T terug. */
(function () {
  'use strict';
  const { esc, toon, tril, metFocus, veilig, spelerKnoppen, groepKnoppen, groepKlik, lees, bewaar } = window.W2Spel;
  const LEVELS = { easy: 'Makkelijk', normal: 'Normaal', strong: 'Sterk' };
  const lijn = (d, extra) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/>${extra || ''}</svg>`;
  const IC = {
    back: lijn('M15 5l-7 7 7 7'), gear: lijn('M4 7h10M18 7h2M4 17h4M12 17h8', '<circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>'),
    menu: lijn('M5 12h.01M12 12h.01M19 12h.01').replace('stroke-width="2"', 'stroke-width="4"'),
    cpu: lijn('M8 7h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM12 7V4M9 12h.01M15 12h.01M9.5 15.5h5'),
    one: lijn('M9.5 3h5a2.5 2.5 0 0 1 2.5 2.5v13a2.5 2.5 0 0 1-2.5 2.5h-5a2.5 2.5 0 0 1-2.5-2.5v-13a2.5 2.5 0 0 1 2.5-2.5zM3.5 9v6M20.5 9v6'),
    host: lijn('M10 6h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM5 9a9 9 0 0 0 0 8M19 9a9 9 0 0 1 0 8'),
    join: lijn('M4.5 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM15.5 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z')
  };
  const dicht = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;

  /** De schermen buiten het spel. T is de tafel, o de beschrijving van het spel. */
  const SCHERM = {
    home(T, o) {
      const { S, G } = T, kan = G.available();
      const soort = (m, ic, titel, onder) => {
        const g = T.bewaard(m), loopt = g && !g.over && g.gid;
        return `<button class="choice" data-a="${loopt ? 'resume' : m === 'cpu' ? 'new' : 'local'}" data-m="${m}"><span class="ic">${ic}</span><span><b>${titel}</b><span>${onder}</span></span></button>
          ${loopt ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="${m}">Doorgaan · ${esc(o.stand(g))}</button><button class="btn quiet" data-a="${m === 'cpu' ? 'new' : 'local'}">Nieuw</button></div>` : ''}`;
      };
      return `<div class="wrap"><div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
        <div class="hero"><div><h1>${o.titel}</h1><p class="muted">${o.onder}</p></div>${o.plaatje}</div>
        <div class="choices">${window.W2Potje ? window.W2Potje.regel(o.spel) : ''}
          ${soort('cpu', IC.cpu, 'Tegen de computer', `${S.cpus === 1 ? 'Eén computer' : S.cpus + ' computers'} · ${LEVELS[S.level].toLowerCase()} · aanpassen bij het tandwiel`)}
          ${soort('local', IC.one, 'Samen op één telefoon', `2 tot ${o.max} spelers`)}
          <button class="choice" data-a="host" ${kan ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Spel maken</b><span>${kan ? `Tot ${o.max} telefoons; lege plekken kan de computer spelen` : 'Werkt alleen in de app of met internet'}</span></span></button>
          <button class="choice" data-a="join" ${kan ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Meedoen</b><span>Bij iemand die een spel maakte</span></span></button>
          <button class="btn quiet" data-a="rules">Spelregels</button></div></div>`;
    },
    kop: (o, h) => `<div class="top"><button class="back" data-a="home">${IC.back} ${esc(o.naam)}</button></div><h1>${h}</h1>`,
    local(T, o) {
      const L = T.S.local, vol = L.length >= o.max ? 'disabled' : '';
      const rij = (p, i) => `<div class="prow">${p.type === 'cpu' ? `<b>Computer · ${LEVELS[p.level || T.S.level].toLowerCase()}</b><button data-a="lvl" data-i="${i}">Niveau</button>`
        : `<input data-in="pname" data-i="${i}" value="${esc(p.name)}" maxlength="14" aria-label="Naam van speler ${i + 1}">`}${L.length > 2 ? `<button data-a="pdel" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`;
      return `<div class="wrap">${SCHERM.kop(o, 'Wie doen er mee?')}<div class="players">${L.map(rij).join('')}</div>
        <div class="btnrow"><button class="btn quiet" data-a="padd" ${vol}>+ Speler</button><button class="btn quiet" data-a="pcpu" ${vol}>+ Computer</button></div>
        <button class="btn" data-a="startlocal">Beginnen</button></div>`;
    },
    host(T, o) {
      const { G, S } = T;
      return `<div class="wrap">${SCHERM.kop(o, 'Spel maken')}
        ${G.hostHTML({ seatNote: s => (s.type === 'cpu' ? 'computer · ' + LEVELS[s.level || S.level].toLowerCase() : s.host ? 'jij' : 'doet mee') })}
        <button class="btn quiet" data-a="addcpu" ${G.seats.length >= o.max ? 'disabled' : ''}>+ Computer erbij</button>
        <button class="btn" data-a="hoststart" ${G.seats.length >= 2 ? '' : 'disabled'}>Beginnen</button></div>`;
    },
    join: (T, o) => `<div class="wrap">${SCHERM.kop(o, 'Meedoen')}${T.G.joinHTML()}</div>`,
    game: (T, o) => o.scherm(T)
  };
  const BLAD = {
    settings(T, o) {
      const { S } = T;
      const seg = (k, l) => `<div class="seg">${l.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</div>`;
      const tog = ([k, t, d]) => `<div class="row"><div><b>${t}</b>${d ? `<div class="d">${d}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${k}" aria-pressed="${!!S[k]}" aria-label="${t}"></button></div>`;
      return `<div class="sheet-head"><h2>Instellingen</h2>${dicht('Klaar')}</div>
        <div class="group"><span class="t">Computer</span>${seg('level', Object.entries(LEVELS))}</div>
        <div class="group"><span class="t">Aantal computers</span>${seg('cpus', o.cpus.map(n => [n, n]))}</div>
        <div class="group">${o.opties.map(tog).join('')}${o.opties.length ? '<p class="note">Andere regels gelden vanaf het volgende potje.</p>' : ''}${tog(['sound', 'Geluid'])}${tog(['vibrate', 'Trillen'])}</div>`;
    },
    menu(T) {
      return `<div class="sheet-head"><h2>Menu</h2>${dicht('Sluiten')}</div><div class="list"><button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="settings">Instellingen</button>
        ${T.M && T.M.mode === 'net' ? '<button class="btn quiet" data-a="home">Spel verlaten</button>' : '<button class="btn quiet" data-a="again">Opnieuw beginnen</button>'}</div>`;
    },
    rules: (T, o) => `<div class="sheet-head"><h2>Spelregels</h2>${dicht('Sluiten')}</div><div class="rules">${o.regels}</div>`,
    result(T, o) {
      const { M, G } = T;
      if (!M || !M.over) return '';
      const jij = M.mode !== 'local' && M.winnaar === T.ik();
      return `<div class="result"><h2>${jij ? 'Gewonnen!' : esc(M.spelers[M.winnaar].name) + ' wint!'}</h2><div class="rank">${o.uitslag(T).map(([n, r, w]) => `<div class="${w ? 'w' : ''}"><span>${esc(n)}</span><span>${r}</span></div>`).join('')}</div></div>
        <div class="list">${M.mode !== 'net' || G.role === 'host' ? '<button class="btn" data-a="again">Nog een potje</button>' : '<p class="muted" style="text-align:center">Wie het spel maakte, kan een nieuw potje beginnen.</p>'}<button class="btn quiet" data-a="close">Tafel bekijken</button></div>`;
    }
  };

  /** De knoppen die elk spel aan tafel heeft. */
  function knoppen(T, o, K) {
    const { S, ui } = T;
    return Object.assign({}, spelerKnoppen(S, K.bewaarS, LEVELS), groepKnoppen({ G: T.G, S, naar: v => { T.view = v; }, hostStart: K.hostStart }), {
      exit() { window.W2.terug('../index.html#spellen'); return []; },
      home() { K.naarHuis(); },
      settings() { ui.sheet = 'settings'; }, rules() { ui.sheet = 'rules'; }, menu() { ui.sheet = 'menu'; }, close() { ui.sheet = null; },
      showresult() { ui.sheet = 'result'; },
      set({ el }) { S[el.dataset.k] = el.dataset.k === 'cpus' ? +el.dataset.v : el.dataset.v; K.bewaarS(); },
      tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; K.bewaarS(); },
      new() { K.startCpu(); return []; },
      local() { T.view = 'local'; },
      startlocal() { K.startLocal(); return []; },
      resume({ el }) { K.verder(el.dataset.m); return []; },
      again() { K.nogEen(); return []; }
    }, o.knoppen(T));
  }

  window.W2Tafel = function (o) {
    const app = document.getElementById('app'), SKEY = o.pre + '-settings', GKEY = m => o.pre + '-game-' + m;
    const S = lees(SKEY, Object.assign({ level: 'normal', cpus: o.cpus[o.cpus.length > 2 ? 2 : 0], sound: true, vibrate: true, local: null }, o.standaard));
    if (!Array.isArray(S.local) || S.local.length < 2) S.local = [{ name: 'Speler 1', type: 'human' }, { name: 'Speler 2', type: 'human' }];
    const ui = { sheet: null, n: 0 };
    let klok = null, eindKlok = null;
    const T = { M: null, S, ui, view: 'home', esc, tone: toon({ aan: () => S.sound, vol: 0.09, aanzet: 0.006 }), buzz: tril(() => S.vibrate), IC };
    const bewaarS = () => bewaar(SKEY, S);
    T.bewaard = m => { try { return JSON.parse(localStorage.getItem(GKEY(m)) || 'null'); } catch (e) { return null; } };
    T.toast = (t, ms) => { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 1900); };

    const G = T.G = window.W2Groep(o.spel, {
      naam: o.naam, max: o.max, view: o.kijk,
      onChange: () => render(),
      onAct(p, a) { if (!T.M || !a || a.gid !== T.M.gid || !doe(p, a)) G.publish(T.M); },
      onAway(p) { if (T.M) { T.M.spelers[p].away = true; klaar(); } },
      onBack(p) { if (T.M) { T.M.spelers[p].away = false; T.M.seq++; klaar(); } },
      onState(s) {
        const nieuw = !T.M || T.M.gid !== s.gid;
        T.M = s; T.view = 'game';
        if (nieuw) { ui.sheet = null; ui.n = 0; schoon(); }
        render(); gevolgen();
      }
    });
    const schoon = () => { clearTimeout(eindKlok); for (const k of Object.keys(ui)) if (k !== 'sheet' && k !== 'n') delete ui[k]; };
    const leider = () => T.M.mode !== 'net' || G.role === 'host';
    T.isCpu = p => T.M.spelers[p].type === 'cpu' || (T.M.mode === 'net' && !!T.M.spelers[p].away);
    const mensen = () => T.M.spelers.map((s, i) => i).filter(i => T.M.spelers[i].type === 'human');
    /** Samen op één telefoon, met minstens twee mensen? */
    T.samen = () => T.M.mode === 'local' && mensen().length > 1;
    /** Welke speler bedient deze telefoon nu? (-1: niemand) */
    T.ik = () => {
      if (T.M.mode === 'net') return G.myIndex();
      if (T.samen()) return T.M.over ? T.M.winnaar : T.isCpu(T.M.beurt) ? -1 : T.M.beurt;
      return mensen().length ? mensen()[0] : -1;
    };
    T.aanZet = () => !!T.M && !T.M.over && T.M.beurt === T.ik() && !T.isCpu(T.M.beurt);

    /** Na elke verandering: bewaren of doorsturen, tekenen, en kijken of de computer moet. */
    function klaar() {
      if (T.M.mode === 'net') { if (G.role === 'host') G.publish(T.M); } else bewaar(GKEY(T.M.mode), T.M);
      render(); gevolgen(); plan();
    }
    function doe(p, a) {
      if (!T.M || !o.doe(T.M, p, a)) return false;
      klaar();
      return true;
    }
    T.act = a => {
      if (!T.aanZet()) return;
      if (T.M.mode === 'net' && G.role === 'join') { G.act(Object.assign({ gid: T.M.gid }, a)); return; }
      doe(T.M.beurt, a);
    };
    /** Geluid en beweging bij wat er net gebeurde, op elke telefoon één keer. */
    function gevolgen() {
      const l = T.M && T.M.laatste;
      if (l && l.n !== ui.n) { ui.n = l.n; veilig(() => o.naZet(T, l), 'na de zet'); }
      if (T.M && T.M.over && ui.eind !== T.M.gid) {
        ui.eind = T.M.gid;
        eindKlok = setTimeout(() => { if (T.view === 'game' && T.M && T.M.over) { ui.sheet = 'result'; render(); } }, 1300);
      }
    }
    function plan() {
      clearTimeout(klok);
      if (!T.M || T.view !== 'game' || T.M.over || !leider()) return;
      const p = T.M.beurt, { gid, seq } = T.M, zelf = o.vanzelf && o.vanzelf(T.M);
      if (!zelf && !T.isCpu(p)) return;
      klok = setTimeout(() => {
        if (!T.M || T.M.gid !== gid || T.M.seq !== seq || T.view !== 'game') return;
        doe(p, zelf || o.computer(T.M, p, T.M.spelers[p].level || 'normal'));
      }, o.wacht(T));
    }
    function begin(spelers, mode, oud) {
      const M = o.maak(spelers, S, oud);
      M.mode = mode;
      T.M = M; T.view = 'game'; ui.sheet = null; ui.n = 0; schoon();
      if (mode === 'net' && !G.started) G.start(M);
      klaar();
    }
    const nummer = sp => { const c = sp.filter(p => p.type === 'cpu'); c.forEach((p, i) => { p.name = c.length === 1 ? 'Computer' : 'Computer ' + (i + 1); }); return sp; };
    const K = {
      bewaarS,
      startCpu(oud) { begin(nummer([{ name: G.myName() || 'Jij', type: 'human' }].concat(Array.from({ length: S.cpus }, () => ({ type: 'cpu', level: S.level })))), 'cpu', oud || null); },
      startLocal() { begin(nummer(S.local.map((p, i) => (p.type === 'cpu' ? { type: 'cpu', level: p.level || S.level } : { name: (p.name || '').trim() || 'Speler ' + (i + 1), type: 'human' }))), 'local', null); },
      hostStart() { begin(G.seats.map(s => ({ name: s.name, type: s.type, level: s.level || S.level, away: !!s.away })), 'net', null); },
      nogEen() {
        const oud = T.M;
        if (!oud) return;
        if (oud.mode === 'cpu' && oud.spelers.length !== S.cpus + 1) { K.startCpu(); return; }
        const sp = oud.spelers.map(s => { const x = Object.assign({}, s); delete x.huis; if (oud.mode === 'cpu' && x.type === 'cpu') x.level = S.level; return x; });
        begin(sp, oud.mode, oud.over ? oud : null);
      },
      verder(m) {
        const g = T.bewaard(m);
        if (!g) return;
        T.M = g; T.view = 'game'; schoon(); ui.sheet = null; ui.n = g.laatste ? g.laatste.n : 0;
        render(); gevolgen(); plan();
      },
      naarHuis() {
        if (G.role) G.leave();
        clearTimeout(klok); clearTimeout(eindKlok);
        T.view = 'home'; ui.sheet = null; T.M = null;
      }
    };
    /** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
    function beurtNu() {
      const M = T.M;
      if (T.view !== 'game' || !M || M.over || G.lostHost) return null;
      const p = M.beurt;
      return Object.assign({ p, ik: T.samen() ? null : T.ik(), naam: M.spelers[p].name, cpu: T.isCpu(p), mensen: M.mode === 'net' || T.samen(), spel: M.gid }, o.balk ? o.balk(T) : {});
    }
    function render() {
      if (T.M) veilig(() => o.meld(T.M, S.level), 'scores bijwerken');
      const view = T.view === 'game' && !T.M ? 'home' : T.view, sc = document.querySelector('.sheet'), top = sc ? sc.scrollTop : 0;
      let html = SCHERM[view](T, o);
      const inh = ui.sheet && BLAD[ui.sheet] ? BLAD[ui.sheet](T, o) : '';
      if (inh) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inh}</div></div>`;
      metFocus(app, html);
      const ns = document.querySelector('.sheet'); if (ns) ns.scrollTop = top;
      o.beurt(beurtNu());
    }
    T.render = render;

    groepKlik(app, { G, ui, render, KNOP: knoppen(T, o, K) });
    app.addEventListener('input', e => {
      if (G.handleInput(e)) return;
      if (e.target.dataset.in === 'pname') { S.local[+e.target.dataset.i].name = e.target.value; bewaarS(); }
    });
    window.__w2back = () => {
      if (ui.sheet) { ui.sheet = null; render(); return true; }
      if (T.view !== 'home') { K.naarHuis(); render(); return true; }
      return false;
    };
    render();
    return T;
  };
})();
