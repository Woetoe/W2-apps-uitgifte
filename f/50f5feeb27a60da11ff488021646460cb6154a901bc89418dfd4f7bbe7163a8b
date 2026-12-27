// molrat: het script van de pagina (stond eerder in index.html).
'use strict';
const MR = window.Molrat, app = document.getElementById('app');
const KEY = 'w2-molrat';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
opslag.gehaald = opslag.gehaald || 0;
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
let view = 'menu', S = null, wapen = 'wortel', hoek = -Math.PI / 4, kracht = 0.6, doel = null, cam = 0, schaal = 1, cv = null, ctx = null, grondC = null, grondCtx = null, img = null;
let loopt = 0, laatst = 0, raf = 0, effecten = [], cpuPlan = null, cpuT = 0, gid = '', gemeld = false, blad = null, sleep = null, camHand = 0;

// ------------------------------------------------------------------ menu
function vMenu() {
  return `<div class="wrap">
    <div class="top" style="padding:0"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:32px">🐀 Mollenoorlog</h1>
    <p class="muted">Jouw molratten tegen die van de computer, om de beurt. Mik met je vinger, kies je wapen en schiet. De grond gaat kapot waar het ontploft, en molratten kunnen graven.</p>
    <h3 style="font-size:18px">Levels</h3>
    <div class="levels">${MR.LEVELS.map((L, i) => `<button data-a="level" data-l="${i}" ${i > opslag.gehaald ? 'disabled' : ''} class="${i < opslag.gehaald ? 'gehaald' : ''}"><b>${i + 1}. ${L.naam} ${i < opslag.gehaald ? '✅' : i > opslag.gehaald ? '🔒' : ''}</b><span>${L.jij} tegen ${L.zij}${L.baas ? ' met de baas' : ''}${L.wind ? ', wind' : ''}${L.g ? ', weinig zwaartekracht' : ''}</span></button>`).join('')}</div>
    <button class="choice" data-a="samen"><b>👥 Samen op één telefoon</b><br><span class="muted" style="font-size:14px">Twee spelers om de beurt, op een willekeurig level</span></button>
    <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>◀ ▶ lopen en ⤴ springen. Je hebt 40 seconden per beurt.</li>
      <li>Sleep over het veld om te mikken: de richting is de hoek, hoe verder je sleept hoe harder.</li>
      <li>Kies je wapen met 🎒 en druk op 🔥 Vuur. Na één schot is de ander.</li>
      <li>Met twee vingers (of ↔) kijk je rond over het veld.</li>
      <li>Kasteelpunten: elk potje telt mee, een level winnen levert meer op (vanaf level 7 dubbel).</li></ul></div>
  </div>`;
}

// ------------------------------------------------------------------ spel starten
function start(level, samen) {
  if (S && S.fase !== 'klaar' && !S.samen && !gemeld && S.beurt > 1 && window.W2Potje) window.W2Potje.klaar('molrat', 'o', { id: gid, moeilijk: S.level >= 6 });
  S = MR.nieuw({ level, seed: (Math.random() * 2 ** 32) >>> 0, tweeMensen: samen });
  S.samen = !!samen; gid = 'r' + Date.now().toString(36); gemeld = false;
  wapen = 'wortel'; hoek = -Math.PI / 4; kracht = 0.6; doel = null; effecten = []; cpuPlan = null;
  view = 'spel'; bouwGrond(); render(); camOp(S.ratten[S.actief].x, true);
  cancelAnimationFrame(raf); laatst = performance.now(); raf = requestAnimationFrame(tik);
}
function bouwGrond() {
  grondC = document.createElement('canvas'); grondC.width = MR.W; grondC.height = MR.H; grondCtx = grondC.getContext('2d');
  img = grondCtx.createImageData(MR.W, MR.H);
  verfGrond(0, 0, MR.W - 1, MR.H - 1);
}
function verfGrond(x0, y0, x1, y1) {
  const T = MR.THEMA[S.L.thema], kl = T.grond.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const m = S.m, d = img.data, W = MR.W;
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const i = y * W + x, o = i * 4;
    if (!m[i]) { d[o + 3] = 0; continue; }
    // diepte onder de rand: bovenste paar pixels gras, daaronder aarde met spikkels
    let diep = 0; while (diep < 7 && y - diep - 1 >= 0 && m[i - (diep + 1) * W]) diep++;
    const c = diep < 5 ? kl[0] : ((x * 7 + y * 13) % 17 < 3 ? kl[2] : kl[1]), z = ((x * 31 + y * 17) % 9) - 4;
    d[o] = c[0] + z; d[o + 1] = c[1] + z; d[o + 2] = c[2] + z; d[o + 3] = 255;
  }
  grondCtx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}

// ------------------------------------------------------------------ camera
function zicht() { return cv ? cv.width / schaal : MR.W; }
function camOp(x, meteen) { const doelCam = Math.max(0, Math.min(MR.W - zicht(), x - zicht() / 2)); cam = meteen ? doelCam : cam + (doelCam - cam) * 0.08; }
const naarWereld = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: cam + (cx - r.left) * (cv.width / r.width) / schaal, y: (cy - r.top) * (cv.height / r.height) / schaal }; };

// ------------------------------------------------------------------ lus
function aanZet() { return S && S.fase === 'beweeg' && (S.team === 0 || S.samen); }
function tik(nu) {
  const dt = Math.min(0.05, (nu - laatst) / 1000); laatst = nu;
  if (!S || view !== 'spel') return;
  const rat = S.ratten[S.actief];
  if (loopt && aanZet()) MR.loop(S, rat, loopt, dt);
  // computer
  if (S.fase === 'beweeg' && S.team === 1 && !S.samen) {
    cpuT += dt;
    if (!cpuPlan && cpuT > 0.7) { cpuPlan = MR.computer(S); wapen = cpuPlan.wapen; }
    if (cpuPlan) { hoek += (cpuPlan.hoek - hoek) * 0.12; kracht += (cpuPlan.kracht - kracht) * 0.12; }
    if (cpuPlan && cpuT > 1.9) { MR.vuur(S, cpuPlan.wapen, cpuPlan.hoek, cpuPlan.kracht, cpuPlan.doel); cpuPlan = null; }
  } else cpuT = 0;
  const voorFase = S.fase, voorBeurt = S.beurt;
  MR.stap(S, dt);
  verwerkLog();
  if (S.beurt !== voorBeurt) { wapen = S.ammo[S.team].wortel ? 'wortel' : 'knol'; doel = null; render(); }
  if (S.fase === 'klaar' && voorFase !== 'klaar') einde();
  // camera: kogel volgen, anders de actieve molrat (tenzij je net zelf rondkeek)
  const p = S.proj[0];
  if (performance.now() - camHand > 2500) camOp(p ? p.x : S.ratten[S.actief].x);
  teken();
  const t = document.getElementById('klok'); if (t) t.textContent = S.fase === 'beweeg' ? Math.ceil(S.tijd) + 's' : '';
  raf = requestAnimationFrame(tik);
}
function verwerkLog() {
  let gaten = false;
  for (const g of S.gaten.splice(0)) { verfGrond(g[0], g[1], g[2], g[3]); gaten = true; }
  for (const e of S.log.splice(0)) {
    if (e.e === 'boem') { effecten.push({ s: 'boem', x: e.x, y: e.y, r: e.r, t: 0 }); try { navigator.vibrate && navigator.vibrate(40); } catch (x) { /* trillen kan niet op dit toestel: niet erg */ } }
    if (e.e === 'schade') effecten.push({ s: 'tekst', x: e.x, y: e.y - 20, tekst: '-' + e.n, t: 0, kl: S.ratten[e.id].team ? '#4aa3ff' : '#ff5a6a' });
    if (e.e === 'plons') effecten.push({ s: 'plons', x: e.x, y: e.y, t: 0 });
    if (e.e === 'dood') effecten.push({ s: 'tekst', x: e.x, y: e.y - 30, tekst: '🪦 ' + S.ratten[e.id].naam, t: 0, kl: '#fff' });
  }
  return gaten;
}
function einde() {
  render();
  if (gemeld) return; gemeld = true;
  if (!S.samen) {
    if (S.uitslag === 'w' && S.level >= opslag.gehaald) { opslag.gehaald = Math.min(MR.LEVELS.length, S.level + 1); bewaar(); }
    if (window.W2Potje) window.W2Potje.klaar('molrat', S.uitslag, { id: gid, moeilijk: S.level >= 6 });
  }
}

// ------------------------------------------------------------------ tekenen
function teken() {
  if (!cv || !grondC) return;
  const T = MR.THEMA[S.L.thema], c = ctx, Wz = zicht();
  c.setTransform(1, 0, 0, 1, 0, 0);
  const lucht = c.createLinearGradient(0, 0, 0, cv.height); lucht.addColorStop(0, T.lucht[0]); lucht.addColorStop(1, T.lucht[1]);
  c.fillStyle = lucht; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(schaal, 0, 0, schaal, -cam * schaal, 0);
  // heuvels op de achtergrond
  c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.moveTo(cam, MR.H);
  for (let x = cam; x <= cam + Wz + 20; x += 20) c.lineTo(x, MR.H * 0.45 + 40 * Math.sin(x * 0.004 + 1) + 20 * Math.sin(x * 0.011));
  c.lineTo(cam + Wz + 20, MR.H); c.fill();
  c.drawImage(grondC, 0, 0);
  // water
  c.fillStyle = T.water; c.globalAlpha = 0.85;
  c.beginPath(); c.moveTo(cam, MR.H);
  for (let x = cam; x <= cam + Wz + 10; x += 10) c.lineTo(x, S.waterY + 3 * Math.sin(x * 0.05 + S.t * 3));
  c.lineTo(cam + Wz + 10, MR.H); c.fill(); c.globalAlpha = 1;
  // kaas
  for (const mi of S.mijnen) { c.font = '16px system-ui'; c.textAlign = 'center'; c.fillText(mi.tik >= 0 && Math.floor(S.t * 8) % 2 ? '💥' : '🧀', mi.x, mi.y + 6); }
  // molratten
  for (const q of S.ratten) if (!q.dood) tekenRat(q);
  tekenMikken(c);
  tekenKogels(c);
  tekenEffecten(c);
  // wind
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (S.wind) { const wx = cv.width / 2; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(wx - 80, 8, 160, 18); c.fillStyle = '#fff'; c.fillRect(wx, 12, S.wind * 14, 10); c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText('wind', wx, 40); }
  // minikaart
  const mk = cv.width * 0.28, mh = mk * MR.H / MR.W; c.globalAlpha = 0.85; c.drawImage(grondC, cv.width - mk - 8, 8, mk, mh); c.globalAlpha = 1;
  c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(cv.width - mk - 8 + cam / MR.W * mk, 8, Wz / MR.W * mk, mh);
  for (const q of S.ratten) if (!q.dood) { c.fillStyle = q.team ? '#4aa3ff' : '#ff5a6a'; c.fillRect(cv.width - mk - 8 + q.x / MR.W * mk - 2, 8 + q.y / MR.H * mh - 2, 4, 4); }
}

/** Richtlijn of vizier van het gekozen wapen, en het pijltje boven de rat die aan de beurt is. */
function tekenMikken(c) {
  const rat = S.ratten[S.actief];
  if (S.fase === 'beweeg' && rat && !rat.dood) {
    const Wp = MR.WAPENS[wapen];
    if (Wp.doel) { if (doel) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(doel.x, doel.y, 14, 0, 7); c.moveTo(doel.x - 20, doel.y); c.lineTo(doel.x + 20, doel.y); c.moveTo(doel.x, doel.y - 20); c.lineTo(doel.x, doel.y + 20); c.stroke(); } }
    else if (!Wp.zwiep && !Wp.mijn) {
      const len = Wp.graaf ? 80 : 30 + 70 * kracht;
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.setLineDash([6, 6]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(rat.x, rat.y - 2); c.lineTo(rat.x + Math.cos(hoek) * len, rat.y - 2 + Math.sin(hoek) * len); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(rat.x + Math.cos(hoek) * len, rat.y - 2 + Math.sin(hoek) * len, 5, 0, 7); c.fill();
    }
    // pijltje boven de actieve
    c.fillStyle = '#fff'; c.beginPath(); const by = rat.y - 40 + 3 * Math.sin(S.t * 6); c.moveTo(rat.x - 6, by); c.lineTo(rat.x + 6, by); c.lineTo(rat.x, by + 8); c.fill();
  }
}

/** Wortels, eieren en knollen in de lucht, met de lont erboven. */
function tekenKogels(c) {
  for (const p of S.proj) {
    c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx));
    if (p.w === 'wortel') { c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-7, -4); c.lineTo(-7, 4); c.fill(); c.fillStyle = '#3fa34d'; c.fillRect(-11, -3, 4, 6); }
    else if (p.w === 'ei') { c.fillStyle = '#f6efe0'; c.beginPath(); c.ellipse(0, 0, 6, 4.5, 0, 0, 7); c.fill(); }
    else { c.fillStyle = p.w === 'knol' ? '#c7a0d8' : '#7ec850'; c.beginPath(); c.arc(0, 0, p.w === 'knol' ? 6 : 4, 0, 7); c.fill(); }
    c.restore();
    if (p.lont) { c.fillStyle = '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(Math.max(0, Math.ceil(p.lont - p.t)), p.x, p.y - 10); }
  }
}

/** Ontploffingen, plonzen en zwevende teksten (en weg als ze klaar zijn). */
function tekenEffecten(c) {
  for (let i = effecten.length - 1; i >= 0; i--) {
    const e = effecten[i]; e.t += 1 / 60;
    if (e.s === 'boem') { const f = e.t / 0.45; c.fillStyle = `rgba(255,${160 - 100 * f | 0},40,${1 - f})`; c.beginPath(); c.arc(e.x, e.y, e.r * (0.6 + f), 0, 7); c.fill(); if (f > 1) effecten.splice(i, 1); }
    else if (e.s === 'plons') { c.strokeStyle = `rgba(255,255,255,${1 - e.t})`; c.beginPath(); c.arc(e.x, e.y, 6 + 30 * e.t, Math.PI, 0); c.stroke(); if (e.t > 1) effecten.splice(i, 1); }
    else { c.fillStyle = e.kl; c.globalAlpha = Math.max(0, 1 - e.t / 1.6); c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.fillText(e.tekst, e.x, e.y - e.t * 25); c.globalAlpha = 1; if (e.t > 1.6) effecten.splice(i, 1); }
  }
}
function tekenRat(q) {
  const c = ctx, k = q.kijk, kl = q.team ? '#4aa3ff' : '#ff5a6a', g = q.baas ? 1.6 : 1;
  c.save(); c.translate(q.x, q.y); c.scale(k * g, g);
  c.fillStyle = '#f2b8a8'; c.beginPath(); c.ellipse(0, 1, 9, 7, 0, 0, 7); c.fill();           // lijf (naakte molrat: roze)
  c.strokeStyle = '#d99484'; c.lineWidth = 1; for (const y of [-2, 1, 4]) { c.beginPath(); c.arc(0, y, 7, 0.2, 1.2); c.stroke(); }
  c.fillStyle = '#f2b8a8'; c.beginPath(); c.ellipse(7, -3, 5, 4.5, 0, 0, 7); c.fill();         // kop
  c.fillStyle = '#fff8e0'; c.fillRect(10.5, -1, 1.6, 3.2); c.fillRect(12.3, -1, 1.6, 3.2);      // tanden
  c.fillStyle = '#222'; c.beginPath(); c.arc(8, -5, 1, 0, 7); c.fill();
  c.fillStyle = kl; c.fillRect(3, -8, 8, 2.4);                                                    // hoofdband
  if (q.baas) { c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(3, -8); c.lineTo(4, -13); c.lineTo(6.5, -10); c.lineTo(9, -13); c.lineTo(10, -8); c.fill(); }
  c.fillStyle = '#e0a090'; c.fillRect(-6, 6, 3, 3); c.fillRect(3, 6, 3, 3);
  c.strokeStyle = '#e0a090'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 2); c.quadraticCurveTo(-14, 0, -13, -5); c.stroke();
  c.restore();
  // naam en leven
  c.font = 'bold 10px system-ui'; c.textAlign = 'center';
  const y = q.y - 16 * g - 6;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(q.x - 22, y - 10, 44, 20);
  c.fillStyle = kl; c.fillText(q.naam, q.x, y - 1);
  c.fillStyle = '#333'; c.fillRect(q.x - 18, y + 3, 36, 4); c.fillStyle = q.hp / q.max > 0.35 ? '#6fd16a' : '#e2553f'; c.fillRect(q.x - 18, y + 3, 36 * q.hp / q.max, 4);
}

// ------------------------------------------------------------------ scherm
function vSpel() {
  const rat = S.ratten[S.actief], jij = S.team === 0, Wp = MR.WAPENS[wapen], a = S.ammo[S.team];
  const teamNaam = S.samen ? (jij ? 'Speler 1' : 'Speler 2') : jij ? 'Jij' : 'Computer';
  const klaar = S.fase === 'klaar';
  return `<div class="wrap spelwrap">
    <div class="top"><button class="back" data-a="menu">${IC.back} ${S.samen ? 'Samen' : (S.level + 1) + '. ' + S.L.naam}</button><span id="klok" class="muted" style="font-weight:800"></span></div>
    <canvas id="cv"></canvas>
    <div class="hud"><span class="beurt" style="background:${jij ? 'var(--jij)' : 'var(--zij)'}">${teamNaam}: ${rat ? rat.naam : ''}</span><span>❤️ ${MR.levend(S, 0).reduce((x, q) => x + q.hp, 0)} · 💙 ${MR.levend(S, 1).reduce((x, q) => x + q.hp, 0)}</span></div>
    ${klaar ? '' : aanZet() ? `
    <div class="tip">${Wp.e} ${Wp.naam}${a[wapen] > 0 ? ' (' + a[wapen] + '×)' : ''}: ${Wp.doel ? (doel ? 'doel gekozen, druk op Vuur.' : 'tik op het veld waar het heen moet.') : Wp.zwiep || Wp.mijn ? 'kijk de goede kant op en druk op Vuur.' : 'sleep over het veld om te mikken.'}</div>
    <div class="bed">
      <button data-l="-1" aria-label="links">◀</button><button data-l="1" aria-label="rechts">▶</button>
      <button data-a="spring">⤴ Spring</button><button data-a="wapens">🎒 ${Wp.e}</button>
      <button data-a="kijk" aria-label="rondkijken">↔ Kijk</button><button data-a="beurt">⏭ Pas</button>
      <button class="vuur" data-a="vuur" ${Wp.doel && !doel ? 'disabled' : ''}>🔥 Vuur</button>
    </div>` : `<div class="tip">${S.fase === 'beweeg' ? 'De computer denkt na…' : ''}</div>`}
  </div>${blad ? blad() : ''}`;
}
function bladWapens() {
  const a = S.ammo[S.team];
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>🎒 Wapens</h2>
    <div class="wapens">${Object.entries(MR.WAPENS).filter(([k]) => k in a).map(([k, w]) => `<button data-w="${k}" class="${k === wapen ? 'aan' : ''}" ${a[k] ? '' : 'disabled'}><span>${w.e}</span>${w.naam}${a[k] > 0 ? ' ×' + a[k] : ''}</button>`).join('')}</div>
    <p class="uitleg" style="margin:0">${MR.WAPENS[wapen].uitleg}</p>
    <button class="btn" data-a="dicht">Klaar</button></div></div>`;
}
/** Kop van het eindblad: wie er won (samen), of hoe het potje afliep. */
function eindTitel(w) {
  if (S.samen) return S.uitslag === 'g' ? 'Gelijkspel!' : (w ? 'Speler 1' : 'Speler 2') + ' wint!';
  if (w) return S.level === MR.LEVELS.length - 1 ? '👑 Koning Mol is verslagen!' : '🎉 Gewonnen!';
  return S.uitslag === 'g' ? 'Gelijkspel' : '💀 Verloren';
}
function bladEinde() {
  const w = S.uitslag === 'w';
  const tekst = eindTitel(w);
  return `<div class="scrim"><div class="blad uitslag"><h2>${tekst}</h2>
    <p class="muted">${S.samen ? '' : w ? (S.level + 1 < MR.LEVELS.length ? 'Level ' + (S.level + 2) + ' is open.' : 'Je hebt alle levels gehaald!') : 'Probeer het nog eens.'}</p>
    <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button>${!S.samen && w && S.level + 1 < MR.LEVELS.length ? `<button class="btn" data-a="level" data-l="${S.level + 1}">Volgend level</button>` : `<button class="btn" data-a="opnieuw">Nog een keer</button>`}</div></div></div>`;
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'spel' || !S || S.fase === 'klaar') return null;
  return { p: S.team, ik: S.samen ? null : 0, naam: S.samen ? 'Speler ' + (S.team + 1) : 'Computer', cpu: !S.samen && S.team === 1, mensen: !!S.samen, spel: gid };
}
function render() {
  if (view !== 'spel' || !S) { cancelAnimationFrame(raf); cv = null; app.innerHTML = vMenu(); window.W2Beurt.toon(null); return; }
  if (S.fase === 'klaar') blad = bladEinde;
  else if (blad === bladEinde) blad = null;
  app.innerHTML = vSpel();
  window.W2Beurt.toon(beurtNu());
  cv = document.getElementById('cv'); ctx = cv.getContext('2d');
  const br = cv.getBoundingClientRect().width, hoog = Math.min(window.innerHeight * 0.58, 520), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.height = hoog + 'px'; cv.width = Math.round(br * dpr); cv.height = Math.round(hoog * dpr);
  schaal = cv.height / MR.H;
  teken();
}

// ------------------------------------------------------------------ bediening
let vingers = new Map();
app.addEventListener('pointerdown', e => {
  const l = e.target.closest('[data-l]');
  if (l) { loopt = +l.dataset.l; e.preventDefault(); return; }
  if (e.target.id !== 'cv' || !S) return;
  vingers.set(e.pointerId, e.clientX);
  if (vingers.size > 1 || (sleep && sleep.kijk)) { sleep = { kijk: true, x: e.clientX, cam }; camHand = performance.now(); return; }
  sleep = { x: e.clientX, y: e.clientY };
  mik(e);
});
app.addEventListener('pointermove', e => {
  if (!sleep || e.target.id !== 'cv') return;
  if (sleep.kijk) { cam = Math.max(0, Math.min(MR.W - zicht(), sleep.cam - (e.clientX - sleep.x) * (cv.width / cv.getBoundingClientRect().width) / schaal)); camHand = performance.now(); return; }
  mik(e);
});
const los = e => { loopt = 0; vingers.delete(e.pointerId); if (!vingers.size && sleep && !sleep.kijkVast) sleep = null; };
app.addEventListener('pointerup', los); app.addEventListener('pointercancel', los);
function mik(e) {
  if (!aanZet()) return;
  const p = naarWereld(e.clientX, e.clientY), rat = S.ratten[S.actief], Wp = MR.WAPENS[wapen];
  if (Wp.doel) { doel = { x: Math.round(p.x), y: Math.round(p.y) }; const b = app.querySelector('[data-a="vuur"]'); if (b) b.disabled = false; return; }
  const dx = p.x - rat.x, dy = p.y - rat.y;
  if (Math.hypot(dx, dy) < 6) return;
  hoek = Math.atan2(dy, dx); kracht = Math.max(0.1, Math.min(1, Math.hypot(dx, dy) / 160));
  rat.kijk = dx < 0 ? -1 : 1;
}
app.addEventListener('click', e => {
  const w = e.target.closest('[data-w]'); if (w) { wapen = w.dataset.w; doel = null; render(); return; }
  const a = e.target.closest('[data-a]');
  if (!a) return;
  if (a.dataset.a === 'dicht' && e.target.closest('[data-stop]') && !e.target.closest('button')) return;
  switch (a.dataset.a) {
    case 'exit': W2.terug('../index.html#spellen'); return;
    case 'level': blad = null; start(+a.dataset.l, false); return;
    case 'samen': blad = null; start(Math.floor(Math.random() * MR.LEVELS.length), true); return;
    case 'opnieuw': blad = null; start(S.samen ? Math.floor(Math.random() * MR.LEVELS.length) : S.level, S.samen); return;
    case 'menu': if (S && S.fase !== 'klaar' && !S.samen && !gemeld && S.beurt > 1 && window.W2Potje) { gemeld = true; window.W2Potje.klaar('molrat', 'o', { id: gid, moeilijk: S.level >= 6 }); } blad = null; view = 'menu'; render(); return;
    case 'spring': if (aanZet()) MR.spring(S, S.ratten[S.actief]); return;
    case 'wapens': blad = bladWapens; render(); return;
    case 'dicht': blad = null; render(); return;
    case 'kijk': sleep = { kijk: true, kijkVast: true, x: 0, cam }; camHand = performance.now() + 4000; a.style.background = 'var(--accent)'; setTimeout(() => { if (sleep && sleep.kijkVast) sleep = null; }, 5000); return;
    case 'beurt': if (aanZet()) { S.fase = 'vlucht'; S.na = 0; render(); } return;
    case 'vuur': if (aanZet() && MR.vuur(S, wapen, hoek, kracht, doel)) { if (!S.ammo[S.team][wapen]) wapen = 'wortel'; doel = null; render(); } return;
  }
});
window.addEventListener('resize', () => { if (view === 'spel') render(); });
window.__w2back = function () { if (blad && blad !== bladEinde) { blad = null; render(); return true; } if (view !== 'menu') { view = 'menu'; render(); return true; } return false; };
render();
