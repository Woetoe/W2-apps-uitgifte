// Kroonrijk: het menu, de knoppen en alles wat je met je vingers (of muis) doet.
'use strict';
(function () {
  const K = window.Kroonrijk, L = window.KLevels, C = window.KComputer, T = window.KTeken, G = window.KGeluid, GR = window.KGroepen, R = K.R;
  const app = document.getElementById('app'), $ = id => document.getElementById(id);
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this; };
  const KEY = 'w2-kroonrijk';
  const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
  opslag.levels = opslag.levels || {}; opslag.vrij = Object.assign({ maat: 'normaal', land: 'rivier', niveau: 'makkelijk', tegen: 1, volk: 'hof', weer: true }, opslag.vrij); opslag.tempo = opslag.tempo || 1;
  let opslagVol = false;
  const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); opslagVol = false; } catch (e) { if (!opslagVol && S) meld('Bewaren lukt niet: de opslag van je telefoon is vol', true); opslagVol = true; } };
  G.zet(opslag.stil !== true);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const klok = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const TEMPO = [1, 1.5, 2, 3];

  let ik = 0, net = false;   // welke speler ben je, en speel je tegen een andere telefoon?
  let S = null, kies = new Set(), pauze = false, blad = '', bouw = null, bouwMenu = false, kaderStand = false, vecht = true, sloop = 0, tunnel = false, deel = null;
  let raf = 0, laatst = 0, rest = 0, nu = 0, wijs = { x: 0, y: 0, t: 0, k: '#fff' }, kader = null, pings = [], meldT = 0, paneelT = 0, bewaarT = 0, paneelOud = '', idleNr = 0, tipOud = '';

  // ---------------------------------------------------------------- menu
  const gehaald = i => { const g = opslag.levels[i]; return !g ? null : typeof g === 'number' ? { t: g, s: 1 } : g; };
  const ster = n => '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i>';
  function vMenu() {
    const sp = opslag.spel ? K.laad(opslag.spel) : null, lv = sp && sp.lvl;
    return `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Spellen</button></div>
      <div class="held"><canvas id="held"></canvas><h1>Kroonrijk</h1></div>
      <p class="muted">Bouw van één slot een heel rijk. Laat je hofknechten verzamelen, leid een leger op en versla de Molratten en het Zwarte Hof.</p>
      ${sp ? `<button class="choice verder" data-a="verder"><span class="em">▶️</span><div><b>Verder spelen</b><span>${esc(lv.nr >= 0 ? L.LEVELS[lv.nr].naam : 'Los potje, ' + R.NIVEAU[lv.sterk].naam.toLowerCase())} · ${klok(sp.t / R.TIK)}</span></div></button>` : ''}
      <h3 class="kopster">Veldtocht <small>★ ${L.LEVELS.reduce((a, _, i) => a + (gehaald(i) ? gehaald(i).s : 0), 0)} van ${L.LEVELS.length * 3}</small></h3>
      ${L.LEVELS.map((l, i) => { const open = i === 0 || gehaald(i - 1) || gehaald(i), g = gehaald(i); return `<button class="choice" data-a="level" data-i="${i}" ${open ? '' : 'disabled'}><span class="em">${open ? l.e : '🔒'}</span><div><b>${i + 1}. ${esc(l.naam)}</b><span>${open ? 'Ongeveer ' + l.minuten + ' minuten' : 'Haal eerst level ' + i}</span></div>${g ? `<small class="ster">${ster(g.s)}<br>${klok(g.t)}</small>` : ''}</button>`; }).join('')}
      <h3>Tegen elkaar</h3><button class="choice" data-a="samen"><span class="em">📱</span><div><b>Met twee telefoons</b><span>${samen.bezig() ? 'Er staat nog een potje tegen ' + esc(samen.bezig().names.find(x => x !== W2Naam()) || 'de ander') : 'Dichtbij of via internet, allebei tegelijk'}</span></div></button>
      <h3>Los potje</h3>
      <div class="blok">${seg('volk', 'Jouw volk', ['hof', 'mol', 'zwart'].map(k => [k, R.VOLK[k].e + ' ' + R.VOLK[k].naam.replace(/^(De|Het) /, '')]))}<p class="uitleg">${R.VOLK[opslag.vrij.volk].plus} ${R.VOLK[opslag.vrij.volk].kracht.e} <b>${R.VOLK[opslag.vrij.volk].kracht.naam}</b> ${R.VOLK[opslag.vrij.volk].kracht.zin}.</p>${seg('niveau', 'Computer', Object.keys(R.NIVEAU).map(k => [k, R.NIVEAU[k].e + ' ' + R.NIVEAU[k].naam]))}<p class="uitleg">${R.NIVEAU[opslag.vrij.niveau].zin}.</p>
        ${seg('tegen', 'Tegenstanders', [[1, 'Eén'], [2, 'Twee']])}${seg('maat', 'Kaart', Object.keys(L.MATEN).map(k => [k, L.MATEN[k].naam]))}
        ${seg('land', 'Landschap', Object.keys(L.LAND).filter(k => +opslag.vrij.tegen === 1 || k === 'meren' || k === 'geen').map(k => [k, L.LAND[k].e + ' ' + L.LAND[k].naam]))}
        ${seg('weer', 'Dag, nacht en weer', [[true, '🌗 Aan'], [false, '☀️ Altijd dag']])}
        <button class="btn" data-a="vrij">Nieuw potje</button></div>
      <div class="blok uitleg"><b>Zo speel je</b><ul><li><b>Kiezen:</b> tik op iemand. Twee keer tikken kiest alle van dezelfde soort in beeld. Houd het veld even vast en sleep om een groep te kiezen.</li><li><b>Opdracht:</b> tik daarna op een boom, een vijand of een plek.</li><li><b>Kijken:</b> sleep over het veld, knijp om te zoomen, of tik op het kaartje.</li><li><b>Wie wint van wie:</b> hellebaardiers van ridders, ridders van schutters, gardisten van hellebaardiers en gebouwen. Later: kruisbogen van ridders en griffioenen, stormrammen van muren.</li><li><b>Held:</b> vanaf de Kasteeltijd roep je bij je slot één held op, met een eigen kracht. Met de gouden knop rechts kies je hem.</li><li><b>Muren:</b> kies 🧱 en sleep een rij. Tik daarna op 🚪 om er een poort in te zetten.</li><li><b>Geheimen:</b> zoek de schatkisten en de eenhoorn. De draak slaapt: maak hem alleen wakker met een groot leger.</li><li><b>Nacht en regen:</b> 's nachts zie je minder ver, in de regen schieten schutters slechter.</li><li><b>Bewaren</b> gaat vanzelf. Je kunt altijd stoppen en later verder.</li><li><b>Liggend</b> zie je het meest.</li></ul></div></div>`;
  }
  const seg = (k, naam, l) => `<div class="lab">${naam}</div><div class="seg">${l.map(([w, t]) => `<button data-a="zet" data-k="${k}" data-w="${w}" class="${String(opslag.vrij[k]) === String(w) ? 'aan' : ''}">${t}</button>`).join('')}</div>`;
  function heldPlaat() {
    const c = $('held'); if (!c) return; const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'), P = window.KPlaat; c.width = w * d; c.height = h * d; x.scale(d, d);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9a4f5'); g.addColorStop(0.45, '#f6d5b8'); g.addColorStop(0.46, '#8fbf5e'); g.addColorStop(1, '#6a9c44'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const zet = (p, a, b, s) => x.drawImage(p.c, a - p.ox * s, b - p.oy * s, p.b * s, p.h * s), m = w / 2;
    for (let i = 0; i < 16; i++) zet(P.natuur('t', i % 4), i * w / 15, 74 + (i * 37 % 9), 0.85); zet(P.gebouw('huis', 'hof'), m - 130, 66, 0.95); zet(P.gebouw('slot', 'hof'), m + 10, 52, 1.12); zet(P.gebouw('toren', 'hof'), m + 142, 104, 1);
    [['knecht', -150, 158, 0, 'h'], ['schutter', 55, 162, 3], ['hellebaardier', 90, 156, 0], ['gardist', 122, 164, 3], ['ridder', 165, 150, 1]].forEach(q => zet(P.mens(q[0], 'hof', q[3], q[4]), m + q[1], q[2] + 8, 1.25));
  }
  function menu() { samen.verlaat(); stop(); S = null; net = false; ik = 0; app.innerHTML = vMenu(); heldPlaat(); window.scrollTo(0, 0); if (window.W2) W2.awake(false); }

  // ---------------------------------------------------------------- een spel starten en bewaren
  function speel(staat, vers) {
    S = staat; kies = new Set(); bouw = null; bouwMenu = false; kaderStand = false; tunnel = false; blad = ''; pings = []; rest = 0; deel = null; paneelOud = ''; tipOud = ''; pauze = false;
    app.innerHTML = `<div class="spel"><canvas id="cv"></canvas><div class="boven"><div class="stof glas" id="stof"></div><div class="knoppen"><button class="kn glas" data-a="tempo" id="tempo" aria-label="Snelheid"></button><button class="kn glas" data-a="pauze" id="pauze" aria-label="Pauze">❚❚</button><button class="kn glas" data-a="spelmenu" aria-label="Menu">☰</button></div></div>
      <button class="doel glas" id="doel" data-a="doelen"></button><div class="melding glas" id="melding" role="status" hidden></div><div class="netst glas" id="netst" role="status" hidden></div>
      <div class="zij"><button class="kn glas held-kn" data-a="held" id="heldkn" aria-label="Je held" hidden></button><button class="kn glas" data-a="kader" id="kader" aria-label="Groep kiezen door te slepen">⬚</button><button class="kn glas" data-a="idle" id="idle" aria-label="Knecht zonder werk">🧺</button></div>
      <div class="onder"><canvas id="kaart" class="glas"></canvas><div class="mid"><div class="groepen" id="groepen" hidden><button class="glas" data-a="leger" id="leger">⚔️ Alles<b></b></button><button class="glas" data-a="helft" data-i="0" id="helft0">Helft 1<b></b></button><button class="glas" data-a="helft" data-i="1" id="helft1">Helft 2<b></b></button></div><div class="paneel glas" id="paneel"></div></div></div></div><div id="blad"></div>`;
    T.cam.z = innerWidth < 600 ? 0.95 : 1.1; T.begin(S, $('cv')); const k = $('kaart'); k.width = 352; k.height = 176; muis(); kaartMuis(k);
    const slot = S.e.find(e => e.p === ik && e.t === 'slot'); if (slot) T.naar(slot.x + 1.5, slot.y + 2.5);
    if (window.W2) W2.awake(true); hud(); paneel(true); if (vers) { blad = 'verhaal'; toonBlad(); }
    laatst = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(lus);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function bewaarSpel() { if (!S) return; if (net) { samen.bewaar(); return; } opslag.spel = S.uit ? null : K.bewaar(S); bewaar(); }
  function start(staat) {
    if (opslag.spel && opslag.potje && opslag.bezig && window.W2Potje) W2Potje.klaar('kroonrijk', 'o', { id: opslag.potje });   // een oud potje dat je laat liggen
    opslag.potje = 'k' + Date.now().toString(36); opslag.bezig = false; speel(staat, true); bewaarSpel();
  }

  // ---------------------------------------------------------------- de lus
  function lus(t) {
    raf = requestAnimationFrame(lus);
    const dt = Math.min(0.1, (t - laatst) / 1000); laatst = t; if (!S) return;
    const N = net && samen.N, loopt = N ? !S.uit && !N.pauze : !pauze && !blad && !S.uit; if (loopt) nu += dt;
    if (N) netLus(N, dt, loopt); else
    if (loopt) {
      rest += dt * R.TIK * opslag.tempo; let k = 0;
      while (rest >= 1 && k++ < 6) { rest--; T.voorStap(); K.tik(S); C.denk(S); L.regie(S); K.gebeurd(S).forEach(gebeurtenis); if (S.uit) { einde(); break; } }
      if (rest > 1) rest = 0;
      if (!opslag.bezig && S.t > 900) opslag.bezig = true;
      if ((bewaarT += dt) > 12) { bewaarT = 0; bewaarSpel(); }
    }
    if (wijs.t > 0) wijs.t -= dt; if (meldT > 0 && (meldT -= dt) <= 0) $('melding').hidden = true;
    pings = pings.filter(p => (p.t -= dt) > 0);
    T.teken({ a: loopt && !(N && N.wacht) ? Math.min(1, rest) : 1, dt, nu, kies, bouw, wijs, kader });
    if ((paneelT += dt) > 0.2) { paneelT = 0; for (const id of kies) if (!K.pak(S, id)) kies.delete(id); hud(); paneel(); T.kaartje($('kaart'), pings, nu); }
  }
  /** Met twee telefoons: alleen verder als de opdrachten van de ander er zijn; wie achterloopt haalt rustig in. */
  let droogT = 0, pauzeOud = '';
  function netLus(N, dt, loopt) {
    if (loopt) {
      const achter = N.achter(); droogT = N.wacht ? droogT + dt : 0;
      if (N.wacht && N.ik === 1 && achter < 2 && droogT < 0.6) { netStatus(N); return; }   // even sparen, dan hapert het niet
      rest += dt * R.TIK * samen.tempo() * (achter > 12 ? 4 : achter > 4 ? 1.5 : achter > 2 ? 1.12 : 1); let k = 0;
      while (rest >= 1 && k++ < 12) { T.voorStap(); if (!N.tik()) { rest = 0; break; } rest--; if (S.uit) { netEinde(); break; } }
      if (rest > 1) rest = 0; if ((bewaarT += dt) > 5) { bewaarT = 0; bewaarSpel(); }
    } else if (S.uit && !einddaan) netEinde();
    netStatus(N);
  }
  let einddaan = false;
  function netEinde() { if (einddaan) return; einddaan = true; samen.klaar(); G.speel(S.uit.w ? 'feest' : 'jammer'); blad = 'einde'; toonBlad(); }
  function netStatus(N) {
    const w = !samen.verbonden() || N.pauze || (N.wacht && droogT > 2); const t = S.uit || !w ? '' : samen.status(); if (t === pauzeOud) return; pauzeOud = t; const b = $('netst'); if (!b) return;
    b.hidden = !t; b.innerHTML = t ? `<b>${esc(t)}</b>${!samen.verbonden() ? '<button class="btn" data-a="netweer">Opnieuw verbinden</button>' : N.pauze ? '<button class="btn" data-a="pauze">▶ Verder</button>' : ''}` : ''; hud();
  }
  const samen = window.KSamen({ app, esc, terug: TERUG, naarMenu: () => menu(), fout(f) { meld(f); G.speel('nee'); }, opTik(l) { l.forEach(gebeurtenis); },
    speel(st, wie) { ik = wie; net = true; einddaan = false; droogT = 0; pauzeOud = ''; if (opslag.geluidNet == null) opslag.geluidNet = 1; speel(st, true); bewaarSpel(); }, nieuw(st) { S = st; T.wissel(S); } });
  const W2Naam = () => { try { return localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
  function meld(t, rood) { const m = $('melding'); if (!m) return; m.textContent = t; m.className = 'melding glas' + (rood ? ' rood' : ''); m.hidden = false; meldT = 2.6; }
  const HOOR = { slag: 'slag', schiet: 'pijl', hak: 'hak' };
  function gebeurtenis(e) {
    T.gebeurtenis(e);
    const ziet = i => { const o = K.pak(S, i); return o && K.zichtbaar(S, o); };
    if (HOOR[e.s]) { if (e.id ? ziet(e.id) : S._.zie[e.y * S.n + e.x]) G.speel(HOOR[e.s]); return; }
    if (e.s === 'klaar' && e.p === ik) { G.speel('klaar'); meld(R.GEBOUW[e.t].naam + ' is klaar'); }
    else if (e.s === 'nieuw' && e.p === ik) G.speel('nieuw');
    else if (e.s === 'alarm' && e.p === ik) { pings.push({ x: e.x, y: e.y, t: 5 }); G.speel('hoorn'); meld('⚠️ Je wordt aangevallen!', true); tril(80); }
    else if (e.s === 'golf') { pings.push({ x: e.x, y: e.y, t: 6 }); G.speel('hoorn'); meld(R.VOLK[S.sp[1].volk].e + ' ' + naamVan(1) + ' ' + zijn(1, 'komt', 'komen') + ' eraan!', true); }
    else if (e.s === 'kist') { if (e.p === ik) { G.speel('klaar'); meld('💰 Schatkist: ' + e.n + ' ' + R.STOF[e.r].naam); } }
    else if (e.s === 'tem') { if (e.p === ik) { G.speel('feest'); meld('🦄 De eenhoorn hoort nu bij jou'); } else meld('🦄 ' + naamVan(e.p) + ' ' + zijn(e.p, 'heeft', 'hebben') + ' de eenhoorn gevonden'); }
    else if (e.s === 'bevrijd') { G.speel('feest'); meld('🧙‍♀️ De Tovenares is vrij!'); }
    else if (e.s === 'buit') { G.speel('feest'); meld(e.p === ik ? '🐲 Draak verslagen! Zijn schat is van jou' : '🐲 ' + naamVan(e.p) + ' ' + zijn(e.p, 'heeft', 'hebben') + ' de draak verslagen'); }
    else if (e.s === 'tech' && e.p === ik) { G.speel('klaar'); meld(R.SMEDERIJ[e.t].e + ' ' + R.SMEDERIJ[e.t].naam + ' ' + 'II'.slice(0, e.n) + ' is klaar'); }
    else if (e.s === 'kracht') { if (S._.zie[Math.floor(e.y) * S.n + Math.floor(e.x)]) G.speel(e.t === 'koning' ? 'hoorn' : 'feest'); }
    else if (e.s === 'feest' && e.p === ik) { G.speel('feest'); meld('🎉 Feest! Iedereen werkt sneller'); }
    else if (e.s === 'spion') { if (e.p === ik) { G.speel('klaar'); meld('🕵️ Je spion stal ' + buit(e.buit)); } else if (e.van === ik) { G.speel('nee'); meld('🕵️ Een spion stal ' + buit(e.buit), true); } }
    else if (e.s === 'opduik' && e.p !== ik && S._.zie[Math.floor(e.y) * S.n + Math.floor(e.x)]) { pings.push({ x: e.x, y: e.y, t: 5 }); G.speel('hoorn'); meld('🕳️ Molratten komen uit de grond!', true); }
    else if (e.s === 'dood' && e.k === 'g' && e.zag) G.speel('plof');
    else if (e.s === 'tijdperk') { if (e.p === ik) { G.speel('feest'); meld('🏰 De ' + R.TIJDPERK[e.n].naam + ' is begonnen!'); } else meld(naamVan(e.p) + ' ' + zijn(e.p, 'is', 'zijn') + ' nu in de ' + R.TIJDPERK[e.n].naam); }
    else if (e.s === 'verslagen' && e.p !== ik && !net) meld(naamVan(e.p) + zijn(e.p, ' is', ' zijn') + ' verslagen!');
    else if (e.s === 'doel' && S.lvl.gedaan.some(x => !x)) { G.speel('klaar'); meld('✓ Gelukt! Door naar het volgende doel'); }
  }
  const zijn = (p, een, meer) => (!net && S.sp[p].volk === 'mol' ? meer : een), buit = b => ['v', 'h', 'g', 's'].filter(r => b[r]).map(r => b[r] + R.STOF[r].e).join(' ') || 'niets';
  const naamVan = p => (net && p < 2 && p !== ik ? samen.ander() : R.VOLK[S.sp[p].volk].naam);
  const tril = ms => { try { navigator.vibrate(ms); } catch (e) { /* trillen kan niet: niet erg */ } };
  function einde() {
    const w = S.uit.w, nr = S.lvl.nr, sec = Math.round(S.t / R.TIK);
    if (w && nr >= 0) { const g = gehaald(nr); opslag.levels[nr] = { t: g ? Math.min(g.t, sec) : sec, s: Math.max(g ? g.s : 0, L.sterren(S)) }; }
    if (window.W2Potje && S.sp.some((s, i) => i && !s.wild)) W2Potje.klaar('kroonrijk', w ? 'w' : 'v', { id: opslag.potje, moeilijk: nr >= 0 ? nr >= 7 : S.lvl.sterk === 'sterk' });
    opslag.spel = null; opslag.bezig = false; bewaar(); G.speel(w ? 'feest' : 'jammer'); blad = 'einde'; toonBlad();
  }

  // ---------------------------------------------------------------- bovenin en opzij
  const zetTekst = (el, t) => { if (el && el._oud !== t) { el._oud = t; el.innerHTML = t; } };
  function hud() {
    const sp = S.sp[ik], v = K.volk(S, ik), m = K.maxVolk(S, ik);
    zetTekst($('stof'), ['v', 'h', 'g', 's'].map(r => `<span title="${R.STOF[r].naam}">${R.STOF[r].e} ${sp[r]}</span>`).join('') + `<span class="${v >= m ? 'vol' : ''}">👥 ${v}/${m}</span>`);
    zetTekst($('tempo'), opslag.tempo + '×'); $('tempo').hidden = net; const pz = net ? !!(samen.N && samen.N.pauze) : pauze; zetTekst($('pauze'), pz ? '▶' : '❚❚'); $('pauze').classList.toggle('aan', pz); $('kader').classList.toggle('aan', kaderStand);
    const idle = werkloos().length; zetTekst($('idle'), '🧺' + (idle ? `<i>${idle}</i>` : '')); $('idle').style.opacity = idle ? 1 : 0.55;
    heldKnop(); groepKnoppen();
    const ds = L.doelenVan(S), i = S.lvl.gedaan.indexOf(false), d = ds[i]; if (d) { const lucht = K.regent(S) ? '<small>🌧️ Regen: schutters raken slechter</small>' : K.nacht(S) > 0.4 ? '<small>🌙 Nacht: je ziet minder ver</small>' : ''; const tip = S.lvl.nr >= 0 && !opslag.tipUit ? `<small>${esc(d.tip)}</small>` : ''; zetTekst($('doel'), `<b>🎯 ${esc(L.doelTekst(S, d))}</b>${tip}${lucht}`); if (tipOud !== String(i)) tipOud = String(i); }
  }
  function heldKnop() { const h = mijn(e => e.k === 'u' && R.EENHEID[e.t].held)[0], b = $('heldkn'); b.hidden = !h; if (!h) return; const rust = Math.max(0, Math.ceil(((h.kr || 0) - S.t) / R.TIK)); zetTekst(b, info(h).e + (rust ? '<i>' + rust + '</i>' : '')); b.classList.toggle('klaar', !rust); }
  /** Alles, Helft 1 en Helft 2: hoeveel erin zitten en welke nu gekozen is. */
  function groepKnoppen() {
    const l = legerVan(), d = deel = GR.bij(deel, l), n = d ? d.h.map(x => x.length) : [Math.ceil(l.length / 2), Math.floor(l.length / 2)];
    $('groepen').hidden = !l.length;
    [['leger', l.map(u => u.id), l.length], ['helft0', d ? d.h[0] : [], n[0]], ['helft1', d ? d.h[1] : [], n[1]]].forEach(([id, x, k], i) => { const b = $(id); zetTekst(b.lastChild, String(k)); b.classList.toggle('aan', GR.zelfde(kies, x)); b.hidden = i > 0 && l.length < 2; });
  }
  const mijn = t => S.e.filter(e => e.p === ik && t(e));
  const werkloos = () => mijn(e => e.t === 'knecht' && e.o.s === 'niets');
  const legerVan = () => mijn(K.soldaat).filter(e => !K.onder(e));

  // ---------------------------------------------------------------- het paneel onderin
  const prijs = p => Object.keys(p).map(r => p[r] + R.STOF[r].e).join(' ');
  const gekozen = () => [...kies].map(i => K.pak(S, i)).filter(Boolean);
  function paneel(dwing) { const h = vPaneel(); if (!dwing && h === paneelOud) return; paneelOud = h; const p = $('paneel'), l = p.querySelector('.rij'), x = l ? l.scrollLeft : 0; p.innerHTML = h; const n = p.querySelector('.rij'); if (n) n.scrollLeft = x; }
  const kop = (e, t, s, extra) => `<div class="pk"><span class="em">${e}</span><div class="t"><b>${t}</b><small>${s}</small></div>${extra || ''}</div>`;
  const act = (a, e, t, sub, o) => `<button class="act ${o && o.cls || ''}" data-a="${a}" ${o && o.d || ''}><span>${e}</span>${t}${sub ? `<em>${sub}</em>` : ''}</button>`;
  function vPaneel() {
    if (tunnel) return kop('🕳️', 'Waar komen ze boven?', 'Tik op een plek die je al gezien hebt') + `<div class="rij">${act('tunnelweg', '✕', 'Annuleren')}</div>`;
    if (bouw && bouw.rij) return kop('🧱', 'Muur bouwen', bouw.mag ? 'Sleep met één vinger een rij. Twee vingers: veld schuiven.' : esc(bouw.nee)) + `<div class="rij"><button class="act groot" data-a="bouwok" ${bouw.mag ? '' : 'disabled'}>🔨 ${bouw.aantal} ${bouw.aantal === 1 ? 'stuk' : 'stukken'} · ${prijs(bouw.prijs)}</button>${act('bouwweg', '✕', 'Annuleren')}</div>`;
    if (bouw) { const g = R.GEBOUW[bouw.t]; return kop(g.e, g.naam + ' neerzetten', bouw.mag ? 'Tik of sleep naar een andere plek' : esc(bouw.nee)) + `<div class="rij"><button class="act groot" data-a="bouwok" ${bouw.mag ? '' : 'disabled'}>🔨 Bouwen · ${prijs(g.p)}</button>${act('bouwweg', '✕', 'Annuleren')}</div>`; }
    const l = gekozen(); if (!l.length) return vLeeg();
    if (l.length === 1 && l[0].k === 'g') return l[0].p === ik ? vGebouw(l[0]) : kop(info(l[0]).e, info(l[0]).naam, esc(naamVan(l[0].p)) + ' · ❤️ ' + Math.ceil(l[0].hp));
    if (l[0].p !== ik) return kop(info(l[0]).e, info(l[0]).naam, esc(naamVan(l[0].p)) + ' · ❤️ ' + Math.ceil(l[0].hp) + '/' + info(l[0]).hp);
    return vMensen(l);
  }
  const info = K.info;
  function vLeeg() { const idle = werkloos().length; return kop('👑', R.TIJDPERK[S.sp[ik].tijdperk].naam, idle ? idle + (idle === 1 ? ' knecht heeft' : ' knechten hebben') + ' niets te doen' : 'Tik op iemand of op een gebouw') + `<div class="rij">${act('slot', '🏰', 'Naar je slot')}${idle ? act('idle', '🧺', 'Zonder werk') : ''}</div>`; }
  const BEZIG = { niets: 'Staat te wachten', ga: 'Onderweg', aga: 'Onderweg', val: 'Vecht', bouw: 'Bouwt', graaf: 'Onder de grond', akker: 'Werkt in de moestuin', breng: 'Brengt spullen weg' };
  function vMensen(l) {
    const knechten = l.filter(u => u.t === 'knecht'), tel = {}; l.forEach(u => { tel[u.t] = (tel[u.t] || 0) + 1; }); const een = l.length === 1 ? l[0] : null, soorten = Object.keys(tel);
    if (bouwMenu && knechten.length) return kop('🔨', 'Wat ga je bouwen?', 'Je hebt ' + prijs({ h: S.sp[ik].h, s: S.sp[ik].s }), `<button class="kn glas" data-a="bouwdicht" aria-label="Terug">✕</button>`) + `<div class="rij">${R.BOUWLIJST.map(t => { const g = R.GEBOUW[t], op = g.tijdperk <= S.sp[ik].tijdperk; return act('bouwkies', op ? g.e : '🔒', g.naam, op ? prijs(g.p) : R.TIJDPERK[g.tijdperk].naam, { cls: op && K.kanBetalen(S.sp[ik], g.p) ? '' : 'nee', d: `data-t="${t}"` }); }).join('')}</div>`;
    const sub = een ? (een.o.s === 'haal' ? 'Haalt ' + R.STOF[een.o.r].naam : BEZIG[een.o.s]) + (een.dn ? ' · draagt ' + een.dn + R.STOF[een.dr].e : '') + ' · ❤️ ' + Math.ceil(een.hp) + '/' + info(een).hp : soorten.map(t => tel[t] + R.EENHEID[t].e).join('  ');
    return kop(een ? info(een).e : knechten.length === l.length ? '🧑‍🌾' : '⚔️', een ? info(een).naam : l.length + ' gekozen', sub, `<button class="kn glas" data-a="los" aria-label="Niemand kiezen">✕</button>`)
      + `<div class="rij">${een ? krachtKnop(een) : ''}${knechten.length ? act('bouwmenu', '🔨', 'Bouwen') : ''}${knechten.length < l.length ? act('vecht', vecht ? '⚔️' : '🏃', vecht ? 'Vecht onderweg' : 'Loopt door', 'tik om te wisselen') : ''}${S.sp[ik].volk === 'mol' && l.some(K.soldaat) ? volkKnop() : ''}${soorten.length > 1 ? soorten.map(t => act('soort', R.EENHEID[t].e, 'Alleen ' + tel[t], '', { d: `data-t="${t}"` })).join('') : ''}${act('stil', '✋', 'Stop')}${een && !E1(een).held && !E1(een).vreedzaam ? sloopKnop() : ''}</div>`;
  }
  const E1 = u => R.EENHEID[u.t] || {}, wachten = t => Math.max(0, Math.ceil(((t || 0) - S.t) / R.TIK));
  function krachtKnop(u) { const k = E1(u).kracht, w = k && wachten(u.kr); return k ? act('kracht', k.e, k.naam, w ? 'nog ' + w + ' s' : 'gebruiken', { cls: w ? 'nee' : 'goud' }) : ''; }
  function volkKnop() { const k = R.VOLK[S.sp[ik].volk].kracht, w = wachten(S.sp[ik].vk); return act('volk', k.e, k.naam, w ? 'nog ' + w + ' s' : prijs(k.p), { cls: w || !K.kanBetalen(S.sp[ik], k.p) ? 'nee' : '' }); }
  const plaatVan = t => (t === 'tijdperk' ? R.TIJDPERK[Math.min(4, S.sp[ik].tijdperk + 1)] : R.SMEDERIJ[t] || R.EENHEID[t]).e;
  const sloopKnop = () => (sloop > nu ? act('sloop', '⚠️', 'Zeker weten?', 'tik nog eens') : act('sloop', '🗑️', 'Weghalen'));
  function vGebouw(g) {
    const i = info(g), sp = S.sp[ik], sub = g.af >= 0 ? 'In aanbouw · ' + Math.floor(g.af / (i.tijd * R.TIK) * 100) + '%' : g.rij[0] && g.rij[0].vol ? 'Geen plek: bouw een huis' : g.rij.length ? 'Bezig' : '❤️ ' + Math.ceil(g.hp) + '/' + i.hp + (i.maakt ? ' · tik op het veld: 🚩 verzamelpunt' : '');
    const w = g.rij.length ? `<div class="wacht">${g.rij.map((q, k) => { const it = K.item(S, ik, q.t), tot = it ? it.tijd : 1; return `<button data-a="weg" data-i="${k}" aria-label="Annuleren">${plaatVan(q.t)}${k === 0 ? `<i style="width:${Math.round(q.n / tot / 10 * 100)}%"></i>` : ''}</button>`; }).join('')}</div>` : '';
    let k = ''; if (g.af < 0) {
      for (const t of i.maakt || []) { const E = R.EENHEID[t]; if (E.held && (sp.tijdperk < 2 || !K.magHeld(S, ik))) continue; if (E.tijdperk > sp.tijdperk) { k += act('maak', '🔒', E.naam, R.TIJDPERK[E.tijdperk].naam, { cls: 'nee', d: `data-t="${t}"` }); continue; } if (E.held && !k.includes('data-a="tijdperk"')) k += tijdKnop(g) + volkSlot(); k += act('maak', E.e, E.naam, prijs(E.p), { cls: K.kanBetalen(sp, E.p) ? '' : 'nee', d: `data-t="${t}"` }); }
      if (g.t === 'slot' && !k.includes('data-a="volk"')) k += (k.includes('data-a="tijdperk"') ? '' : tijdKnop(g)) + volkSlot();
      if (i.smeedt) for (const t in R.SMEDERIJ) { const it = K.item(S, ik, t), n = sp.tech[t], druk = g.rij.some(q => q.t === t); k += act('smeed', R.SMEDERIJ[t].e, R.SMEDERIJ[t].naam + (it ? ' ' + 'II'.slice(0, n + 1) : ''), it ? (druk ? 'bezig' : prijs(it.p)) : '✓ klaar', { cls: it && !druk && K.kanBetalen(sp, it.p) ? '' : 'nee', d: `data-t="${t}"` }); }
      if (g.t === 'akker' && K.akkerVrij(S, g)) k += act('idleakker', '🧑‍🌾', 'Stuur een knecht');
    }
    if (g.t !== 'slot') k += sloopKnop();
    return kop(i.e, i.naam, g.af < 0 && !g.rij.length && !i.maakt && g.hp >= i.hp ? i.zin : sub, w) + `<div class="rij">${k}</div>`;
  }

  function tijdKnop(g) { const sp = S.sp[ik], N = R.TIJDPERK[sp.tijdperk + 1]; if (!N || g.rij.some(q => q.t === 'tijdperk')) return ''; return act('tijdperk', N.e, N.naam, prijs(N.p), { cls: K.kanBetalen(sp, N.p) && N.nodig.some(t => K.heeft(S, ik, t)) ? 'goud' : 'nee' }); }
  const volkSlot = () => (S.sp[ik].volk === 'mol' ? '' : volkKnop());

  // ---------------------------------------------------------------- bladen
  function toonBlad() {
    const b = $('blad'); if (!b) return; if (!blad) { b.innerHTML = ''; return; } const l = S.lvl.nr >= 0 ? L.LEVELS[S.lvl.nr] : null; let h = '';
    if (blad === 'verhaal') h = `<div class="em">${l ? l.e : '⚔️'}</div><h2 style="text-align:center">${esc(l ? l.naam : `${net ? 'Tegen ' + samen.ander() : 'Los potje'}`)}</h2><p>${esc(l ? l.verhaal : net ? 'Verover het slot van ' + samen.ander() + ' en bescherm je eigen slot. Het spel is al begonnen: zet eerst je knechten aan het werk. Pauze geldt voor jullie allebei.' : 'Verover het slot van de ander en bescherm je eigen slot. De computer speelt op ' + R.NIVEAU[S.lvl.sterk].naam.toLowerCase() + '. Ergens op de kaart liggen schatkisten, loopt een eenhoorn rond en slaapt een draak.')}</p>${doelen()}${l ? `<div class="sterren">${L.sterZinnen(l).map(z => `<span>★ ${z}</span>`).join('')}</div>` : ''}<button class="btn" data-a="dicht">Beginnen</button>`;
    else if (blad === 'doelen') h = `<h2>Doelen</h2>${doelen()}${l ? `<button class="btn quiet" data-a="tips">${opslag.tipUit ? 'Tips tonen' : 'Tips verbergen'}</button>` : ''}<button class="btn" data-a="dicht">Verder</button>`;
    else if (blad === 'menu' && net) h = `<h2>Menu</h2><p class="muted">Tegen ${esc(samen.ander())} · ${klok(S.t / R.TIK)} gespeeld. Het spel loopt door zolang dit openstaat.</p><button class="btn" data-a="dicht">Verder spelen</button><button class="btn quiet" data-a="geluid">${opslag.stil ? '🔇 Geluid staat uit' : '🔊 Geluid staat aan'}</button><button class="btn quiet" data-a="opgeven">🏳️ Opgeven</button>`;
    else if (blad === 'menu') h = `<h2>Pauze</h2><p class="muted">Je spel wordt vanzelf bewaard. ${klok(S.t / R.TIK)} gespeeld.</p><button class="btn" data-a="dicht">Verder spelen</button><button class="btn quiet" data-a="geluid">${opslag.stil ? '🔇 Geluid staat uit' : '🔊 Geluid staat aan'}</button><button class="btn quiet" data-a="opnieuw">↺ Opnieuw beginnen</button><button class="btn quiet" data-a="stoppen">Bewaren en naar het menu</button>`;
    else if (blad === 'opgeven') h = `<h2>Opgeven?</h2><p>${esc(samen.ander())} wint dan.</p><div class="btnrow"><button class="btn quiet" data-a="dicht">Nee</button><button class="btn" data-a="geefop">Ja, opgeven</button></div>`;
    else if (blad === 'opnieuw') h = `<h2>Opnieuw beginnen?</h2><p>Je bent dan alles van dit spel kwijt.</p><div class="btnrow"><button class="btn quiet" data-a="spelmenu">Nee</button><button class="btn" data-a="opnieuwja">Ja, opnieuw</button></div>`;
    else if (blad === 'einde') h = vEinde(l);
    b.innerHTML = `<div class="scrim"><div class="blad" role="dialog">${h}</div></div>`;
  }
  const doelen = () => `<div class="doelen">${L.doelenVan(S).map((d, i) => `<p>${S.lvl.gedaan[i] ? '✅' : '🎯'} ${esc(L.doelTekst(S, d))}</p>`).join('')}</div>`;
  function vEinde(l) {
    const w = S.uit.w, t = S.sp[ik].tel, verder = w && l && S.lvl.nr + 1 < L.LEVELS.length;
    return `<div class="em">${w ? '👑' : '🏚️'}</div><h2 style="text-align:center">${net ? esc(w ? 'Gewonnen van ' + samen.ander() + '!' : samen.ander() + ' heeft gewonnen') : w ? (l && S.lvl.nr === L.LEVELS.length - 1 ? 'De laatste kroon is van jou!' : 'Gewonnen!') : S.uit.zin || 'Je slot is gevallen'}</h2>${w && l ? `<div class="grootster">${ster(L.sterren(S))}</div><div class="sterren">${L.sterZinnen(l).map((z, i) => `<span class="${[true, S.t / R.TIK <= l.ster.tijd, t.weg <= l.ster.weg][i] ? '' : 'mis'}">★ ${z}</span>`).join('')}</div>` : ''}<div class="stand"><span>Gespeeld</span><b>${klok(S.t / R.TIK)}</b><span>Verzameld</span><b>${t.v + t.h + t.g + t.s}</b><span>Verslagen</span><b>${t.dood}</b><span>Verloren</span><b>${t.weg}</b></div>${w || net ? '' : `<p class="muted">Tip: ${S.uit.zin ? 'laat hem achter tot de weg echt vrij is, en stuur genezing of soldaten mee.' : 'bouw eerder een kazerne en zet een toren of muur bij je slot.'}</p>`}
      ${verder ? '<button class="btn" data-a="volgende">Volgend level</button>' : ''}<div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn ${verder ? 'quiet' : ''}" data-a="${net ? 'nogeens' : 'opnieuwja'}">${w || net ? 'Nog een keer' : 'Opnieuw proberen'}</button></div>`;
  }

  // ---------------------------------------------------------------- opdrachten geven
  const doe = c => { if (net) { if (S.uit || !samen.N) return false; samen.N.doe(c); return true; } const f = K.doe(S, ik, c); if (f) { meld(f); G.speel('nee'); } return !f; };
  const ids = f => gekozen().filter(u => u.k === 'u' && u.p === ik && (!f || f(u))).map(u => u.id);
  function wijzer(x, y, k) { wijs = { x, y, t: 0.5, k: k || '#fff2b8' }; }
  function kiesDit(l) { kies = new Set(l.map(e => e.id)); bouwMenu = false; sloop = 0; paneel(true); groepKnoppen(); }
    /** Wat ligt er onder de vinger? */
  function onder(sx, sy) {
    let best = null, bd = 1e9; const z = T.cam.z;
    for (const e of S.e) { if (e.k !== 'u' || !K.zichtbaar(S, e)) continue; const q = T.scherm(e.x, e.y), dx = q[0] - sx, dy = (q[1] - (e.t === 'draak' ? 26 : R.EENHEID[e.t].vliegt ? 32 : 16) * z) - sy, d = Math.sqrt(dx * dx + dy * dy * 0.6) - (e.t === 'draak' || e.t === 'koets' ? 14 * z : 0) + (e.p === ik ? 0 : -4); if (d < Math.max(20, 19 * z) && d < bd) { bd = d; best = e; } }
    if (best) return { e: best };
    for (const s of [0, 14, 28, 44]) { const [x, y] = T.wereld(sx, sy + s * z), tx = Math.floor(x), ty = Math.floor(y); if (tx < 0 || ty < 0 || tx >= S.n || ty >= S.n) continue; const i = ty * S.n + tx, g = K.pak(S, S._.geb[i]); if (g && S.gez[i] && (g.t !== 'akker' || s === 0) && (s < 30 || g.t === 'slot' || g.t === 'toren')) return { e: g }; if (S.rt[i] !== '.' && S.gez[i] && (s < 20 || S.rt[i] === 't')) return { b: [tx, ty] }; }
    const [x, y] = T.wereld(sx, sy); return { p: [Math.max(0.5, Math.min(S.n - 0.5, x)), Math.max(0.5, Math.min(S.n - 0.5, y))] };
  }
  let tikT = 0, tikSoort = '';
  function tikOp(sx, sy, rechts) {
    if (bouw) { if (!bouw.rij) zetBouw(sx, sy); return; }
    if (tunnel) { const p = T.wereld(sx, sy); if (doe({ c: 'volk', ids: ids(K.soldaat), x: p[0], y: p[1] })) { wijzer(p[0], p[1], '#c98f48'); G.speel('plof'); meld('🕳️ Ze zijn onderweg, onder de grond'); tunnel = false; kiesDit([]); } return; }
    const o = onder(sx, sy), wie = ids();
    if (o.e && o.e.k === 'u' && o.e.p === ik && !rechts) { const u = o.e; if (performance.now() - tikT < 380 && tikSoort === u.t) kiesDit(mijn(e => e.t === u.t && inBeeld(e))); else kiesDit([u]); tikT = performance.now(); tikSoort = u.t; G.speel('tik'); return; }
    if (wie.length && opdracht(o, wie)) { G.speel('ok'); return; }
    const g = gekozen()[0];
    if (!wie.length && g && g.k === 'g' && g.p === ik && g.af < 0 && info(g).maakt && !(o.e && o.e.k === 'g')) { const p = o.b ? [o.b[0] + 0.5, o.b[1] + 0.5] : o.p; if (p && doe({ c: 'rally', g: g.id, x: p[0], y: p[1] })) { wijzer(p[0], p[1]); G.speel('ok'); } return; }
    if (o.e) { kiesDit([o.e]); G.speel('tik'); }
  }
  /** Een opdracht aan wie gekozen is. Geeft false als de tik ergens anders voor bedoeld was. */
  function opdracht(o, wie) {
    if (o.e && o.e.p !== ik && o.e.k === 'u' && gekozen().every(u => E1(u).alleenGebouw)) { meld('Een stormram beukt alleen op gebouwen en muren'); return true; }
    const kn = ids(u => u.t === 'knecht'), so = ids(u => u.t !== 'knecht');
    if (o.e && o.e.p !== ik) { const m = K.midden(o.e); wijzer(m[0], m[1], '#ff7363'); return doe({ c: 'val', ids: wie, g: o.e.id }); }
    if (o.e && o.e.k === 'g') { const g = o.e, zin = g.af >= 0 || g.hp < info(g).hp || g.t === 'akker' || (info(g).breng && kn.some(i => K.pak(S, i).dn > 0)); if (!kn.length || !zin) return false; const m = K.midden(g); wijzer(m[0], m[1], '#8ee07a'); return doe({ c: 'help', ids: kn, g: g.id }); }
    if (o.b) { wijzer(o.b[0] + 0.5, o.b[1] + 0.5, '#8ee07a'); if (so.length) doe({ c: 'ga', ids: so, x: o.b[0] + 0.5, y: o.b[1] + 1.5, aanval: vecht }); return kn.length ? doe({ c: 'haal', ids: kn, x: o.b[0], y: o.b[1] }) : true; }
    if (o.p) { wijzer(o.p[0], o.p[1], so.length && vecht ? '#ffb35c' : '#fff2b8'); return doe({ c: 'ga', ids: wie, x: o.p[0], y: o.p[1], aanval: vecht && gekozen().some(K.soldaat) }); }
    return false;
  }
  const inBeeld = e => { const q = T.scherm(e.x, e.y); return q[0] > 0 && q[1] > 0 && q[0] < innerWidth && q[1] < innerHeight; };
  function kaderKlaar() {
    const [a, b, c, d] = [Math.min(kader[0], kader[2]), Math.min(kader[1], kader[3]), Math.max(kader[0], kader[2]), Math.max(kader[1], kader[3])]; kader = null; kaderStand = false;
    if (c - a < 8 && d - b < 8) { hud(); return; }
    let l = mijn(e => e.k === 'u').filter(e => { const q = T.scherm(e.x, e.y, 0.4); return q[0] > a && q[0] < c && q[1] > b && q[1] < d; });
    if (l.some(K.soldaat)) l = l.filter(K.soldaat);   // zitten er soldaten bij, dan bedoel je die
    if (l.length) { kiesDit(l); G.speel('tik'); } hud();
  }
  // bouwen
  function keurRij() { const G1 = R.GEBOUW.muur; let over = Math.floor(S.sp[ik].s / G1.p.s), n = 0; bouw.rij = K.lijn(bouw.x, bouw.y, bouw.x2, bouw.y2).map(([x, y]) => { const ok = !K.magBouwen(S, ik, 'muur', x, y) && over > 0; if (ok) { over--; n++; } return [x, y, ok]; }); bouw.aantal = n; bouw.prijs = { s: n * G1.p.s }; bouw.mag = n > 0; bouw.nee = S.sp[ik].s < G1.p.s ? 'Je hebt geen steen meer' : 'Sleep over een vrij stuk gras'; paneel(); }
  function rijPunt(sx, sy, begin) { const p = T.wereld(sx, sy), k = v => Math.max(1, Math.min(S.n - 2, Math.floor(v))); bouw.x2 = k(p[0]); bouw.y2 = k(p[1]); if (begin) { bouw.x = bouw.x2; bouw.y = bouw.y2; } keurRij(); }
  function beginBouw(t) { const m = T.wereld(innerWidth / 2, innerHeight * 0.42), w = R.GEBOUW[t].w; if (t === 'muur') { const v = dichtbij(t, Math.floor(m[0]), Math.floor(m[1])) || [Math.floor(m[0]), Math.floor(m[1])]; bouw = { t, x: v[0], y: v[1], x2: v[0], y2: v[1], rij: [] }; keurRij(); return; } bouw = { t, x: Math.round(m[0] - w / 2), y: Math.round(m[1] - w / 2) }; const eigenMuur = t === 'poort' && mijn(e => e.t === 'muur').map(e => [e.x, e.y, (e.x - m[0]) * (e.x - m[0]) + (e.y - m[1]) * (e.y - m[1])]).sort((a, b) => a[2] - b[2])[0]; const v = eigenMuur && eigenMuur[2] < 120 ? eigenMuur : dichtbij(t, bouw.x, bouw.y); if (v) { bouw.x = v[0]; bouw.y = v[1]; } keurBouw(); }
  function dichtbij(t, x, y) { let best = null, bd = 1e9; for (let b = y - 6; b <= y + 6; b++) for (let a = x - 6; a <= x + 6; a++) { const d = (a - x) * (a - x) + (b - y) * (b - y); if (d < bd && !K.magBouwen(S, ik, t, a, b)) { bd = d; best = [a, b]; } } return best; }
  function keurBouw() { const g = R.GEBOUW[bouw.t]; bouw.nee = K.magBouwen(S, ik, bouw.t, bouw.x, bouw.y) || (K.kanBetalen(S.sp[ik], g.p) ? '' : 'Nog niet genoeg: ' + prijs(g.p)); bouw.mag = !bouw.nee; paneel(); }
  function zetBouw(sx, sy) { const p = T.wereld(sx, sy), w = R.GEBOUW[bouw.t].w; bouw.x = Math.max(0, Math.min(S.n - w, Math.round(p[0] - w / 2))); bouw.y = Math.max(0, Math.min(S.n - w, Math.round(p[1] - w / 2))); keurBouw(); }

  // ---------------------------------------------------------------- vingers en muis
  function muis() {
    const cv = $('cv'), v = new Map(); let sleep = null, houd = 0, knijp = null;
    const af = () => { const p = [...v.values()]; return [Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2]; };
    cv.addEventListener('pointerdown', e => {
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* kan niet: dan zonder */ } v.set(e.pointerId, { x: e.clientX, y: e.clientY }); clearTimeout(houd);
      if (v.size === 2) { knijp = af(); sleep = null; kader = null; return; } if (v.size > 2) return;
      const m = e.pointerType === 'mouse'; sleep = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, ver: false, knop: e.button, kader: kaderStand || (m && e.button === 0 && !bouw && !tunnel), bouw: bouw && (bouw.rij || raaktBouw(e.clientX, e.clientY)) }; if (bouw && bouw.rij) sleep.rij = true;
      if (!m && !bouw && !kaderStand) houd = setTimeout(() => { if (sleep && !sleep.ver) { sleep.kader = true; kader = [sleep.x0, sleep.y0, sleep.x0, sleep.y0]; tril(15); } }, 330);
    });
    cv.addEventListener('pointermove', e => {
      const p = v.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (knijp && v.size === 2) { const a = af(); T.schuif(a[1] - knijp[1], a[2] - knijp[2]); T.zoom(a[0] / (knijp[0] || 1), a[1], a[2]); knijp = a; return; }
      if (!sleep) return; if (!sleep.ver && Math.hypot(e.clientX - sleep.x0, e.clientY - sleep.y0) < 9) return; if (!sleep.ver) { sleep.ver = true; clearTimeout(houd); }
      if (sleep.kader && sleep.knop === 0) kader = [sleep.x0, sleep.y0, e.clientX, e.clientY]; else if (sleep.rij) { if (bouw && bouw.rij) { if (!sleep.begon) { sleep.begon = true; rijPunt(sleep.x0, sleep.y0, true); } rijPunt(e.clientX, e.clientY); } } else if (sleep.bouw) zetBouw(e.clientX, e.clientY); else T.schuif(dx, dy);
    });
    const los = e => {
      const had = v.delete(e.pointerId); clearTimeout(houd); if (!had) return; if (knijp) { if (v.size < 2) { knijp = null; const r = [...v.values()][0]; sleep = r ? { x0: r.x, y0: r.y, ver: true, knop: 0 } : null; } return; }
      const s = sleep; sleep = null; if (!s || e.type === 'pointercancel') { kader = null; return; } if (kader && s.ver) { kaderKlaar(); return; } kader = null; if (!s.ver) tikOp(e.clientX, e.clientY, s.knop === 2);
    };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); T.zoom(Math.exp(-e.deltaY * 0.0014), e.clientX, e.clientY); }, { passive: false });
  }
  function raaktBouw(sx, sy) { const p = T.wereld(sx, sy), w = R.GEBOUW[bouw.t].w; return p[0] > bouw.x - 1.6 && p[1] > bouw.y - 1.6 && p[0] < bouw.x + w + 1 && p[1] < bouw.y + w + 1; }
  function kaartMuis(k) { let aan = false; const ga = e => { const r = k.getBoundingClientRect(), p = T.kaartPunt(k, e.clientX - r.left, e.clientY - r.top); T.naar(p[0], p[1]); T.kaartje(k, pings, nu); }; k.addEventListener('pointerdown', e => { aan = true; try { k.setPointerCapture(e.pointerId); } catch (x) { /* kan niet: dan zonder */ } ga(e); }); k.addEventListener('pointermove', e => { if (aan) ga(e); }); k.addEventListener('pointerup', () => { aan = false; }); k.addEventListener('pointercancel', () => { aan = false; }); }

  // ---------------------------------------------------------------- knoppen
  const naarEen = e => { const m = K.midden(e); T.naar(m[0], m[1]); };
  function sluitBlad() { blad = ''; toonBlad(); }
  function opnieuw() { const l = S.lvl; start(l.nr >= 0 ? L.maakLevel(l.nr) : L.maakVrij(l.vrij)); }
  const KNOP = {
    exit() { W2.terug('../index.html#spellen'); },
    zet(b) { const w = b.dataset.w; opslag.vrij[b.dataset.k] = b.dataset.k === 'tegen' ? +w : b.dataset.k === 'weer' ? w === 'true' : w; if (opslag.vrij.tegen === 2 && !['meren', 'geen'].includes(opslag.vrij.land)) opslag.vrij.land = 'meren'; bewaar(); const y = scrollY; app.innerHTML = vMenu(); heldPlaat(); window.scrollTo(0, y); },
    level(b) { if (opslag.spel && !zeker(b)) return; start(L.maakLevel(+b.dataset.i)); }, vrij(b) { if (opslag.spel && !zeker(b)) return; start(L.maakVrij(Object.assign({}, opslag.vrij, { zaad: Math.floor(Math.random() * 1e9) + 1 }))); },
    verder() { const s = K.laad(opslag.spel); if (s) { speel(s, false); pauze = true; hud(); meld('Tik op ▶ om verder te gaan'); } else { opslag.spel = null; menu(); } },
    menu, stoppen() { bewaarSpel(); menu(); }, samen() { samen.open(); }, netweer() { samen.weer(); }, geefop() { samen.N.doe({ c: 'geefop' }); blad = ''; toonBlad(); }, opgeven() { blad = 'opgeven'; toonBlad(); }, nogeens() { stop(); S = null; net = false; ik = 0; samen.nogEens(); }, opnieuwja: opnieuw, volgende() { start(L.maakLevel(S.lvl.nr + 1)); }, dicht: sluitBlad, tips() { opslag.tipUit = !opslag.tipUit; bewaar(); hud(); toonBlad(); },
    geluid() { opslag.stil = !opslag.stil; G.zet(!opslag.stil); bewaar(); toonBlad(); }, spelmenu() { blad = 'menu'; bewaarSpel(); toonBlad(); }, opnieuw() { blad = 'opnieuw'; toonBlad(); }, doelen() { blad = 'doelen'; toonBlad(); },
    pauze() { if (net) { samen.pauze(); hud(); return; } pauze = !pauze; hud(); if (pauze) meld('Pauze: kijk rustig rond en geef opdrachten'); }, tempo() { opslag.tempo = TEMPO[(TEMPO.indexOf(opslag.tempo) + 1) % TEMPO.length]; bewaar(); hud(); },
    kader() { kaderStand = !kaderStand; hud(); if (kaderStand) meld('Sleep een vak om een groep te kiezen'); }, slot() { const s = mijn(e => e.t === 'slot')[0]; if (s) { naarEen(s); kiesDit([s]); } },
    idle() { const l = werkloos(); if (!l.length) { meld('Iedereen is aan het werk'); return; } const u = l[idleNr++ % l.length]; naarEen(u); kiesDit([u]); G.speel('tik'); },
    leger() { const l = legerVan(); if (!l.length) { meld('Je hebt nog geen leger'); return; } const al = l.every(u => kies.has(u.id)); if (deel && !deel.heel) deel = null; kiesDit(l); if (al) naarEen(l[0]); G.speel('tik'); },
    helft(b) {
      const l = legerVan(); if (!l.length) return; const r = GR.helft(deel, l, kies, +b.dataset.i, u => T.scherm(u.x, u.y)[0]); deel = r.deel; if (!r.ids.length) { meld('In die helft zit niemand meer. Kies eerst Alles.'); return; }
      const al = GR.zelfde(kies, r.ids); kies = new Set(r.ids); kiesDit(gekozen()); if (al) naarEen(gekozen()[0]); G.speel('tik');
    },
    los() { kiesDit([]); }, vecht() { vecht = !vecht; paneel(true); }, soort(b) { kiesDit(gekozen().filter(u => u.t === b.dataset.t)); }, stil() { doe({ c: 'stil', ids: ids() }); },
    bouwmenu() { bouwMenu = true; paneel(true); }, bouwdicht() { bouwMenu = false; paneel(true); }, bouwkies(b) { const t = b.dataset.t, g = R.GEBOUW[t]; if (g.tijdperk > S.sp[ik].tijdperk) { meld('Dat kan pas in de ' + R.TIJDPERK[g.tijdperk].naam); return; } beginBouw(t); },
    bouwweg() { bouw = null; paneel(true); }, bouwok() { const b = bouw; if (!doe(b.rij ? { c: 'muur', ids: ids(u => u.t === 'knecht'), x: b.x, y: b.y, x2: b.x2, y2: b.y2 } : { c: 'bouw', ids: ids(u => u.t === 'knecht'), t: b.t, x: b.x, y: b.y })) { if (b.rij) keurRij(); else keurBouw(); return; } bouw = null; bouwMenu = false; G.speel('ok'); paneel(true); hud(); },
    held() { const h = mijn(e => e.k === 'u' && R.EENHEID[e.t].held)[0]; if (!h) return; if (kies.size === 1 && kies.has(h.id)) naarEen(h); kiesDit([h]); G.speel('tik'); }, kracht() { const u = gekozen()[0]; if (u) doe({ c: 'kracht', g: u.id }); paneel(true); hud(); },
    volk() { if (S.sp[ik].volk === 'mol') { const w = wachten(S.sp[ik].vk); if (w) { meld('Nog ' + w + ' seconden wachten'); return; } tunnel = true; paneel(true); return; } doe({ c: 'volk' }); paneel(true); hud(); }, tunnelweg() { tunnel = false; paneel(true); },
    smeed(b) { const g = gekozen()[0]; if (g && doe({ c: 'smeed', g: g.id, t: b.dataset.t })) G.speel('ok'); paneel(); hud(); },
    maak(b) { const g = gekozen()[0]; if (g && doe({ c: 'maak', g: g.id, t: b.dataset.t })) G.speel('tik'); paneel(); hud(); }, tijdperk() { const g = gekozen()[0]; if (g && doe({ c: 'tijdperk', g: g.id })) G.speel('ok'); paneel(); hud(); }, weg(b) { const g = gekozen()[0]; if (g) doe({ c: 'weg', g: g.id, i: +b.dataset.i }); paneel(); hud(); },
    idleakker() { const g = gekozen()[0], l = werkloos().concat(mijn(e => e.t === 'knecht' && e.o.s === 'haal')); if (!g || !l.length) { meld('Er is geen knecht vrij'); return; } doe({ c: 'help', ids: [l[0].id], g: g.id }); paneel(); },
    sloop() { const g = gekozen()[0]; if (!g) return; if (sloop > nu || (pauze && sloop)) { sloop = 0; doe({ c: 'sloop', g: g.id }); K.gebeurd(S).forEach(gebeurtenis); kiesDit([]); } else { sloop = nu + 3; paneel(true); } }
  };
  /** Er staat nog een spel: eerst laten bevestigen op de knop zelf. */
  function zeker(b) { if (b.dataset.zeker) return true; b.dataset.zeker = '1'; const s = b.querySelector('div span'); if (s) s.textContent = 'Je bewaarde spel verdwijnt. Tik nog eens om te beginnen.'; else b.textContent = 'Je bewaarde spel verdwijnt. Tik nog eens.'; return false; }
  document.body.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && !S && samen.klik(b)) return; if (b && !b.disabled && KNOP[b.dataset.a]) KNOP[b.dataset.a](b); });
  addEventListener('keydown', e => { if (!S || blad) return; const s = 40, k = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (k) { e.preventDefault(); T.schuif(k[0], k[1]); } else if (e.key === ' ') { e.preventDefault(); KNOP.pauze(); } else if (e.key === 'Escape') window.__w2back(); });
  document.body.addEventListener('input', e => { if (!S) samen.invoer(e); });
  let rsT = 0; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (S && $('cv')) T.maat(); else heldPlaat(); }, 80); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S && net && !S.uit) { bewaarSpel(); if (samen.N && !samen.N.pauze) samen.pauze(); } else if (document.hidden && S && !S.uit) { bewaarSpel(); pauze = true; hud(); } });
  addEventListener('pagehide', () => { if (S && !S.uit) bewaarSpel(); });
  window.__w2back = function () { if (!S) { if (samen.inLobby) { samen.dicht(); menu(); return true; } return false; } if (blad === 'einde') { menu(); return true; } if (blad) { sluitBlad(); return true; } if (tunnel) { KNOP.tunnelweg(); return true; } if (bouw) { KNOP.bouwweg(); return true; } if (bouwMenu) { KNOP.bouwdicht(); return true; } if (kies.size) { kiesDit([]); return true; } KNOP.spelmenu(); return true; };
  window.__kroonrijk = () => S; window.__kroonrijkScherm = (x, y) => T.scherm(x, y);
  menu();
  // uit de Arcadehal van het kasteel: meteen de lobby, die verbindt vanzelf (netgame.js)
  if (window.W2 && W2.net && W2.net.lobbyTicket && W2.net.lobbyTicket()) samen.open();
})();
