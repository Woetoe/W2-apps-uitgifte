// Biljart: het menu, richten en stoten, de computer, en spelen met twee telefoons.
(function () {
  'use strict';
  const B = window.BIL, app = document.getElementById('app'), $ = id => document.getElementById(id), H = window.W2Spel, esc = H.esc, KEY = 'w2-biljart';
  const O = H.lees(KEY, { soort: 'pool', niveau: 'makkelijk', doel: 10, lijn: true, geluid: true, tril: true, spel: null, gezien: false }), bewaar = () => H.bewaar(KEY, O);
  const SOORT = { pool: ['🎱', 'Pool', 'Speel je zeven ballen weg en dan de 8'], libre: ['🔴', 'Libre', 'Raak met jouw bal allebei de andere'], drie: ['🟡', 'Driebanden', 'Eerst drie banden, dan de tweede bal'] }, NIV = { makkelijk: 'Makkelijk', normaal: 'Normaal', sterk: 'Sterk' };
  const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const tone = H.toon({ aan: () => O.geluid, vol: 0.12, aanzet: 0.002 }), buzz = H.tril(() => O.tril);
  // P = het potje: { id, stand: cpu | samen | net, namen, S (engine), niveau }
  let P = null, T = null, view = 'thuis', hoek = 0, trek = 0, eff = [0, 0], anim = null, raf = 0, denk = 0, blad = '', zinT = 0, ziet = null, legt = null, laatst = 0, stuurT = 0, klaarGemeld = '';
  const ik = () => (P.stand === 'net' ? D.ik() : 0), mijnBeurt = () => P && !P.S.uit && !anim && (P.stand === 'samen' || P.S.beurt === ik()) && (P.stand !== 'net' || D.verbonden());

  // ---------------------------------------------------------------- twee telefoons
  const D = window.W2Duo('biljart', {
    sleutel: 'w2-biljart-net', bezig: s => !s.P.S.uit,
    nieuw: namen => ({ P: { id: 'n' + Date.now().toString(36), stand: 'net', namen, S: B.nieuw(O.soort, { zaad: 1 + Math.floor(Math.random() * 1e6), doel: O.doel, begin: Math.random() < 0.5 ? 0 : 1 }) } }),
    actie(s, p, a) { const S = s.P.S; if (a.k !== 'stoot' || S.uit || S.beurt !== p || a.nr !== S.n || !a.uit || !Array.isArray(a.uit.ballen)) return false; verwerk(s.P, a); return true; },
    stand(s, vorige) {
      if (view === 'thuis') return; const nieuw = !vorige || !P || P.id !== s.P.id, was = P && !nieuw ? P.S.n : -1; if (nieuw || view !== 'spel') { P = kopie(s.P); if (P.S.uit) klaarGemeld = P.id; open(); return; }
      if (s.P.S.n > was) { P = kopie(s.P); speelAf(P.S.n === was + 1 ? P.schot : null); } hud();
    },
    ander(s, m) { if (m && m.h != null && P && P.S.beurt !== ik() && !anim) { hoek = +m.h || 0; if (m.l && P.S.hand) B.leg(P.S, +m.l[0], +m.l[1]); } },
    teken() { if (view === 'lobby') lobby(); else netStatus(); }
  });
  const kopie = x => JSON.parse(JSON.stringify(x));
  /** Een stoot in het potje verwerken en onthouden, zodat ook de andere telefoon hem kan laten zien. */
  function verwerk(p, a) { const S = p.S; if (a.leg) B.leg(S, a.leg[0], a.leg[1]); p.schot = { voor: S.ballen, st: a.st, wit: B.witVan(S) }; B.na(S, a.uit); }

  // ---------------------------------------------------------------- menu
  const seg = (k, l) => `<div class="seg">${l.map(([w, t]) => `<button data-a="zet" data-k="${k}" data-w="${w}" class="${String(O[k]) === String(w) ? 'aan' : ''}">${t}</button>`).join('')}</div>`;
  function thuis() {
    stop(); view = 'thuis'; P = null; const s = O.spel;
    app.innerHTML = `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Spellen</button></div><h1>Biljart</h1><p class="muted">Aan de tafel in de lounge. Richten met je vinger, de balk rechts naar beneden trekken en loslaten.</p>
      ${s && !s.S.uit ? `<button class="choice" data-a="verder"><span class="em">▶️</span><span><b>Verder spelen</b><small>${SOORT[s.S.soort][1]} tegen ${esc(s.namen[1])}</small></span></button>` : ''}
      <div><div class="lab">Wat speel je?</div>${seg('soort', Object.keys(SOORT).map(k => [k, SOORT[k][0] + ' ' + SOORT[k][1]]))}<p class="muted small" style="margin-top:6px">${SOORT[O.soort][2]}.</p></div>
      ${O.soort === 'pool' ? '' : `<div><div class="lab">Tot hoeveel punten?</div>${seg('doel', [[5, '5'], [10, '10'], [20, '20'], [40, '40']])}</div>`}
      <div><div class="lab">Computer</div>${seg('niveau', Object.entries(NIV))}</div>
      <button class="btn" data-a="cpu">Tegen de computer</button>
      <button class="choice" data-a="lobby"><span class="em">📱</span><span><b>Met twee telefoons</b><small>Dichtbij of via internet</small></span></button>
      <button class="choice" data-a="samen"><span class="em">🤝</span><span><b>Samen op één telefoon</b><small>Om de beurt</small></span></button>
      <button class="btn quiet" data-a="uitleg">Spelregels</button>${window.W2Potje ? window.W2Potje.regel('biljart') : ''}</div><div id="blad"></div>`;
  }
  function lobby() { const t = document.activeElement; if (t && t.id === 'ng-name' && D.net.status === 'idle') return; app.innerHTML = `<div class="wrap"><div><button class="back" data-a="thuis">${TERUG} Biljart</button></div><h2>Met twee telefoons</h2>${D.net.lobbyHTML(SOORT[O.soort][1] + (O.soort === 'pool' ? '' : ' tot ' + O.doel))}</div>`; }
  const start = (stand, namen) => { P = { id: 'b' + Date.now().toString(36), stand, namen, niveau: O.niveau, S: B.nieuw(O.soort, { zaad: 1 + Math.floor(Math.random() * 1e6), doel: +O.doel, begin: 0 }) }; O.spel = P; bewaar(); open(); };

  // ---------------------------------------------------------------- het spel
  function open() {
    view = 'spel'; anim = null; trek = 0; eff = [0, 0]; blad = O.gezien ? '' : 'uitleg'; clearTimeout(denk);
    app.innerHTML = `<div class="spel"><canvas id="cv"></canvas><div class="boven"><div class="sp" id="sp0"></div><div class="sp" id="sp1"></div><button class="kn" data-a="menu" aria-label="Menu">☰</button></div><div class="zin" id="zin" style="opacity:0"></div><div class="netst" id="netst" hidden></div></div><div id="blad"></div>`;
    hud(); T = window.BILTeken($('cv')); T.maat(P.S.soort); vingers(); richtGoed(); toonBlad(); if (window.W2) W2.awake(true); cancelAnimationFrame(raf); laatst = performance.now(); raf = requestAnimationFrame(lus); netStatus(); straksCpu(); if (P.S.uit) toonEinde();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; clearTimeout(denk); anim = null; if (window.W2Beurt) W2Beurt.toon(null); if (window.W2) W2.awake(false); }
  const naam = p => (P.stand === 'net' && p === ik() ? 'Jij' : P.namen[p]);
  function hud() {
    if (view !== 'spel') return; const S = anim ? anim.oud : P.S;
    if (window.W2Beurt) W2Beurt.toon(S.uit || (P.stand === 'net' && !D.verbonden()) ? null : { p: S.beurt, ik: P.stand === 'samen' ? null : ik(), naam: P.namen[S.beurt], cpu: P.stand === 'cpu' && S.beurt === 1, mensen: P.stand !== 'cpu', spel: P.id });
    [0, 1].forEach(p => { const g = B.mijnGroep(S, p), el = $('sp' + p); if (!el) return; el.className = 'sp' + (S.beurt === p && !S.uit ? ' aan' : ''); const rest = g ? S.ballen.filter(b => !b.uit && B.groepVan(b.n) === g).map(b => b.n) : []; el.innerHTML = `<b>${esc(naam(p))}</b><small>${S.soort === 'pool' ? (g ? (rest.length ? rest.map(n => `<i class="bl" style="background:${n > 8 ? `linear-gradient(#f7f1e2 24%,${window.BILTeken.kleur('pool', n)} 24% 76%,#f7f1e2 76%)` : window.BILTeken.kleur('pool', n)}"></i>`).join('') : 'nu de 8 🎱') : 'nog geen soort') : `<i class="bl" style="background:${window.BILTeken.kleur(S.soort, p)}"></i> <span class="pt">${S.punten[p]}</span> van ${S.doel}`}</small>`; });
  }
  function zin(t, lang) { const z = $('zin'); if (!z) return; z.textContent = t; z.style.top = (T.boven() + 14) + 'px'; z.style.opacity = 1; zinT = lang || 2.4; }
  /** Meteen naar een logische bal wijzen. */
  function richtGoed() { const S = P.S, w = S.ballen.find(b => b.n === B.witVan(S)); if (!w || w.uit) return; let best = null; for (const b of S.ballen) { if (b.uit || b === w || (S.soort === 'pool' && !B.magEerst(S, b.n))) continue; const d = (b.x - w.x) * (b.x - w.x) + (b.y - w.y) * (b.y - w.y); if (!best || d < best.d) best = { d, b }; } if (best) hoek = Math.atan2(best.b.y - w.y, best.b.x - w.x); }
  function stoot(st, leg) {
    const S = P.S; if (leg) B.leg(S, leg[0], leg[1]); const w = S.ballen.find(b => b.n === 0), u = B.speel(S.soort, S.ballen, st, B.witVan(S)); delete u.log.klik; const a = { k: 'stoot', nr: S.n, st, uit: u, leg: S.hand ? [w.x, w.y] : null };
    if (P.stand === 'net') { D.doe(a); if (D.ik() === 1) { const oud = kopie(S); verwerk(P, a); speelAf(P.schot, oud); } return; }
    const oud = kopie(S); verwerk(P, a); O.spel = P.S.uit ? null : P; bewaar(); speelAf(P.schot, oud);
  }
  /** Laat de stoot zien; daarna geldt de nieuwe stand. */
  function speelAf(schot, oud) {
    trek = 0; eff = [0, 0]; if (!schot) { anim = null; na(); return; }
    const o = oud || kopie(P.S); o.ballen = schot.voor; if (!oud) { o.beurt = P.S.uit ? P.S.beurt : o.beurt; } anim = { sim: B.sim(P.S.soort, schot.voor, schot.st, schot.wit), oud: o, klik: 0, t: 0, rest: 0 }; hoek = Math.atan2(schot.st.dy, schot.st.dx); tone(190, 0.05, 'triangle', 0.06 + schot.st.k * 0.2); buzz(12); hud();
  }
  function na() {
    const S = P.S; hud(); eff = [0, 0]; if (S.uit) { toonEinde(); return; } if (S.zin) zin(S.zinP != null && /^speelt/.test(S.zin) ? (naam(S.zinP) === 'Jij' ? S.zin.replace('speelt', 'Jij speelt') : naam(S.zinP) + ' ' + S.zin) : S.zin + (S.hand && S.n ? (P.S.beurt === ik() && P.stand !== 'samen' ? '. Leg de witte bal waar je wilt' : '') : ''), 3.4); richtGoed(); straksCpu();
  }
  function straksCpu() { clearTimeout(denk); if (!P || P.stand !== 'cpu' || P.S.uit || P.S.beurt !== 1) return; denk = setTimeout(() => { if (blad || !P || view !== 'spel') { straksCpu(); return; } const k = B.kies(P.S, P.niveau); if (k.leg) B.leg(P.S, k.leg[0], k.leg[1]); const doel = Math.atan2(k.st.dy, k.st.dx), van = hoek; let i = 0; const stap = () => { if (view !== 'spel' || !P || P.S.beurt !== 1) return; i++; const v = Math.atan2(Math.sin(doel - van), Math.cos(doel - van)); hoek = van + v * Math.min(1, i / 22); trek = i > 26 ? k.st.k * Math.min(1, (i - 26) / 14) : 0; if (i < 46) denk = setTimeout(stap, 22); else { trek = 0; stoot(k.st, null); } }; stap(); }, 500); }
  function toonEinde() { const w = P.S.uit.w; if (klaarGemeld !== P.id) { klaarGemeld = P.id; const wij = P.stand === 'samen' || w === ik(); [523, 659, 784].forEach((f, i) => tone(wij ? f : f / 2, 0.22, 'triangle', 0.12, i * 0.13)); if (P.stand === 'cpu' && window.W2Potje) W2Potje.klaar('biljart', w === 0 ? 'w' : 'v', { moeilijk: P.niveau === 'sterk', id: P.id }); } blad = 'einde'; toonBlad(); }
  function lus(t) {
    raf = requestAnimationFrame(lus); const dt = Math.min(0.05, (t - laatst) / 1000); laatst = t; if (!P || !T) return; if (zinT > 0 && (zinT -= dt) <= 0) $('zin').style.opacity = 0;
    if (anim) { const s = anim.sim; anim.t += dt; anim.rest += dt * (anim.t > 7 ? 2 : 1.15); while (anim.rest >= B.DT && s.stap()) anim.rest -= B.DT; const kl = s.log.klik; for (let i = anim.klik; i < kl.length && i < anim.klik + 4; i++) { const v = Math.abs(kl[i]); if (v > 0.02) tone(kl[i] > 0 ? 1500 + v * 900 : 240, kl[i] > 0 ? 0.025 : 0.06, kl[i] > 0 ? 'square' : 'sine', 0.02 + v * 0.09); } anim.klik = kl.length; const inn = s.log.in.length; if (inn > (anim.inn || 0)) { anim.inn = inn; tone(110, 0.16, 'triangle', 0.2); buzz(20); } if (s.klaar) { anim = null; na(); } }
    const S = P.S, mag = mijnBeurt() && !blad, toon = !anim && !S.uit, dx = Math.cos(hoek), dy = Math.sin(hoek);
    T.teken({ ballen: anim ? anim.sim.B : S.ballen, wit: B.witVan(S), richt: toon ? { dx, dy } : null, straal: toon ? B.richt(S, dx, dy) : null, lijn: O.lijn ? 26 : 0, trek, hand: toon && S.hand && mijnBeurt(), effect: eff, mij: toon && (mag || (P.stand === 'net' ? S.beurt === ik() : P.stand === 'samen' || S.beurt === 0)) });
    if (mag && P.stand === 'net' && (stuurT += dt) > 0.35) { stuurT = 0; const w = S.ballen.find(b => b.n === 0), m = { h: Math.round(hoek * 1000) / 1000 }; if (S.hand) m.l = [w.x, w.y]; const k = JSON.stringify(m); if (k !== ziet) { ziet = k; D.los(m); } }
  }

  // ---------------------------------------------------------------- vingers
  function vingers() {
    const cv = $('cv'); let g = null; const hk = (e, w) => { const p = T.naarTafel(e.clientX, e.clientY); return Math.atan2(p[1] - w.y, p[0] - w.x); };
    cv.addEventListener('pointerdown', e => {
      if (g || !mijnBeurt() || blad) return; const b = T.balk(), k = T.knop, S = P.S, w = S.ballen.find(x => x.n === B.witVan(S)); if ((e.clientX - k.x) * (e.clientX - k.x) + (e.clientY - k.y) * (e.clientY - k.y) < 1100) { blad = 'effect'; toonBlad(); return; }
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* kan niet: dan zonder */ }
      if (e.clientX > b.x - 14 && e.clientX < b.x + b.b + 24 && e.clientY > b.y - 20 && e.clientY < b.y + b.h + 20) { g = { s: 'kracht', y: e.clientY, id: e.pointerId }; return; }
      const p = T.naarScherm(w.x, w.y); if (S.hand && Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 32) { g = { s: 'leg', id: e.pointerId, dx: p[0] - e.clientX, dy: p[1] - e.clientY }; return; }
      g = { s: 'richt', id: e.pointerId, a: hk(e, w), x: e.clientX, y: e.clientY, ver: false };
    });
    cv.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return; const S = P.S, w = S.ballen.find(x => x.n === B.witVan(S));
      if (g.s === 'kracht') { const n = Math.max(0, Math.min(1, (e.clientY - g.y) / (T.balk().h - 40))); if (Math.floor(n * 12) !== Math.floor(trek * 12)) buzz(4); trek = n; }
      else if (g.s === 'leg') { const p = T.naarTafel(e.clientX + g.dx, e.clientY + g.dy); if (!B.leg(S, p[0], p[1])) { const q = B.zoekPlek(S, Math.max(3, Math.min(251, p[0])), Math.max(3, Math.min(124, p[1]))); B.leg(S, q[0], q[1]); } }
      else { if (!g.ver && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7) return; g.ver = true; const a = hk(e, w), d = Math.atan2(Math.sin(a - g.a), Math.cos(a - g.a)); g.a = a; hoek += d * (Math.abs(d) < 0.012 ? 0.45 : 1); }
    });
    const los = e => { if (!g || e.pointerId !== g.id) return; const s = g; g = null; if (e.type === 'pointercancel') { trek = 0; return; } const w = P.S.ballen.find(x => x.n === B.witVan(P.S)); if (s.s === 'richt' && !s.ver) hoek = hk(e, w); if (s.s === 'leg') richtGoed(); if (s.s === 'kracht') { const k = trek; trek = 0; if (k > 0.04 && mijnBeurt()) stoot({ dx: Math.cos(hoek), dy: Math.sin(hoek), k, ex: eff[0], ey: eff[1] }); } };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); cv.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------------------------------------------------------------- bladen
  const regels = so => ({ pool: '<ul><li>De eerste bal die je wegspeelt bepaalt jouw soort: heel (1 t/m 7) of half (9 t/m 15).</li><li>Speel je er een van jezelf weg, dan mag je door.</li><li>Zijn al je ballen weg, dan speel je de 8. Gaat die er eerder in, dan verlies je.</li><li>Fout: niets raken, eerst een bal van de ander raken, geen band na het raken, of de witte bal in de zak. De ander mag de witte bal dan neerleggen waar hij wil.</li></ul>', libre: '<ul><li>Jij hebt je eigen witte of gele bal. Raak daarmee allebei de andere ballen: dat is een carambole en één punt.</li><li>Lukt het, dan mag je nog een keer.</li><li>Wie het eerst het afgesproken aantal punten heeft, wint.</li></ul>', drie: '<ul><li>Net als libre, maar je bal moet minstens drie keer een band raken vóór hij de tweede bal raakt.</li><li>Lukt het, dan mag je nog een keer.</li></ul>' })[so];
  function toonBlad() {
    const b = $('blad'); if (!b) return; if (!blad) { b.innerHTML = ''; return; } let h = ''; const so = P ? P.S.soort : O.soort;
    if (blad === 'uitleg') h = `<h2>${SOORT[so][0]} ${SOORT[so][1]}</h2>${regels(so)}<p class="muted small"><b>Stoten:</b> tik of sleep op de tafel om te richten. Trek de balk rechts naar beneden en laat los. Terugduwen is niet stoten. Met de witte bal onder de balk kies je waar je raakt: boven loopt door, onder komt terug, opzij geeft effect.</p><button class="btn" data-a="dicht">${P ? 'Spelen' : 'Oké'}</button>`;
    else if (blad === 'effect') h = `<h2>Waar raak je de bal?</h2><div class="keu" id="keu"><i id="stip"></i></div><p class="muted small" style="text-align:center">Boven: loopt door. Onder: komt terug. Links en rechts: effect via de band.</p><div class="btnrow"><button class="btn quiet" data-a="midden">Midden</button><button class="btn" data-a="dicht">Klaar</button></div>`;
    else if (blad === 'menu') h = `<h2>Menu</h2><button class="btn" data-a="dicht">Verder spelen</button><button class="btn quiet" data-a="lijn">${O.lijn ? '✓ ' : ''}Richtlijn van de geraakte bal</button><button class="btn quiet" data-a="geluid">${O.geluid ? '🔊 Geluid staat aan' : '🔇 Geluid staat uit'}</button><button class="btn quiet" data-a="uitleg">Spelregels</button><button class="btn quiet" data-a="${P.stand === 'net' ? 'netweg' : 'thuis'}">${P.stand === 'net' ? 'Verbinding verbreken en stoppen' : 'Bewaren en stoppen'}</button>`;
    else { const S = P.S, w = S.uit.w, jij = naam(w) === 'Jij' || (P.stand === 'cpu' && w === 0); h = `<div style="font-size:44px;text-align:center;line-height:1">${jij || P.stand === 'samen' ? '🏆' : '🎱'}</div><h2 style="text-align:center">${jij ? 'Gewonnen!' : esc(P.namen[w]) + ' wint'}</h2>${S.uit.r ? `<p class="muted" style="text-align:center">${S.uit.r}</p>` : ''}<div class="stand"><span></span><b>${esc(naam(0))}</b><b>${esc(naam(1))}</b>${S.soort === 'pool' ? '' : `<span>Punten</span><b>${S.punten[0]}</b><b>${S.punten[1]}</b>`}<span>Beste serie</span><b>${S.beste[0]}</b><b>${S.beste[1]}</b></div><div class="btnrow"><button class="btn quiet" data-a="${P.stand === 'net' ? 'netweg' : 'thuis'}">Menu</button><button class="btn" data-a="weer">Nog een keer</button></div>`; }
    b.innerHTML = `<div class="scrim"><div class="sheet" role="dialog">${h}</div></div>`; if (blad === 'effect') keuBlad();
  }
  function keuBlad() { const k = $('keu'), stip = $('stip'), zet = () => { stip.style.left = 50 + eff[0] * 34 + '%'; stip.style.top = 50 - eff[1] * 34 + '%'; }; zet(); const ga = e => { if (e.type === 'pointermove' && !e.buttons) return; const r = k.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width - 0.5) / 0.34, y = -((e.clientY - r.top) / r.height - 0.5) / 0.34; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } eff = [Math.abs(x) < 0.1 ? 0 : x, Math.abs(y) < 0.1 ? 0 : y]; zet(); }; k.addEventListener('pointerdown', ga); k.addEventListener('pointermove', ga); }
  function netStatus() { const e = $('netst'); if (!e || !P || P.stand !== 'net') return; const weg = !D.verbonden(); e.hidden = !weg || !!P.S.uit; e.innerHTML = weg ? `<b>Verbinding met ${esc(D.ander())} kwijt</b><button class="btn" data-a="netweer">Opnieuw verbinden</button>` : ''; }

  const KNOP = {
    exit() { W2.terug('../index.html#spellen'); }, thuis() { if (P && P.stand !== 'net' && !P.S.uit) { O.spel = P; bewaar(); } if (view === 'lobby') D.net.stopSearching(); blad = ''; thuis(); }, zet(b) { const k = b.dataset.k; O[k] = k === 'doel' ? +b.dataset.w : b.dataset.w; bewaar(); const y = scrollY; thuis(); scrollTo(0, y); },
    cpu() { start('cpu', [D.net.name() || 'Jij', 'Computer']); }, samen() { start('samen', [D.net.name() || 'Speler 1', 'Speler 2']); }, verder() { P = O.spel; open(); },
    lobby() { view = 'lobby'; if (D.verbonden() && D.stand) { P = kopie(D.stand.P); if (P.S.uit) D.opnieuw(); else open(); return; } lobby(); }, uitleg() { blad = 'uitleg'; toonBlad(); }, dicht() { if (blad === 'uitleg' && P) { O.gezien = true; bewaar(); } blad = ''; toonBlad(); if (P && P.S.uit) toonEinde(); }, menu() { blad = 'menu'; toonBlad(); },
    midden() { eff = [0, 0]; toonBlad(); }, lijn() { O.lijn = !O.lijn; bewaar(); toonBlad(); }, geluid() { O.geluid = !O.geluid; bewaar(); toonBlad(); },
    weer() { blad = ''; if (P.stand === 'net') { D.opnieuw(); return; } start(P.stand, P.namen); }, netweg() { D.weg(); blad = ''; thuis(); }, netweer() { D.net.reconnect(); view = 'lobby'; lobby(); }
  };
  document.body.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) { if (e.target.classList.contains('scrim') && blad !== 'einde') KNOP.dicht(); return; } if (view === 'lobby' && D.net.handleClick(b)) return; if (!b.disabled && KNOP[b.dataset.a]) KNOP[b.dataset.a](b); });
  document.body.addEventListener('input', e => { if (view === 'lobby') D.net.handleInput(e); });
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (view === 'spel' && T) T.maat(P.S.soort); }, 90); });
  window.__w2back = () => { if (blad === 'einde') { KNOP[P.stand === 'net' ? 'netweg' : 'thuis'](); return true; } if (blad) { KNOP.dicht(); return true; } if (view === 'spel') { KNOP.menu(); return true; } if (view === 'lobby') { KNOP.thuis(); return true; } return false; };
  window.__biljart = { P: () => P, T: () => T, bezig: () => !!anim, stoot };
  // uit de Arcadehal van het kasteel: meteen de lobby, die verbindt vanzelf (netgame.js)
  if (window.W2 && W2.net && W2.net.lobbyTicket && W2.net.lobbyTicket()) KNOP.lobby(); else thuis();
})();
