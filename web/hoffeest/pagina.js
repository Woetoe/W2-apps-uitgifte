/* W2 Apps — Hoffeest: het partyspel van W2 TV. Eén tot vier spelers met een controller (of de afstandsbediening), aangevuld met computers.
   Spelregels: spel.js en borden.js. Minispellen: minispellen.js. Tekenen: teken.js. tools/web/tv.js geeft tijdens het spel elke controller los door (hoffeestPad). */
(function () {
  'use strict';
  const W = window.HOFSPEL, K = window.HOFMINI, D = window.HOFTEKEN, H = window.W2Spel, TV = window.W2TV, $ = id => document.getElementById(id), app = $('app'), over = $('over'), cv = $('cv'), KEY = 'w2-hoffeest', SPEL = KEY + '-spel';
  const V = H.lees(KEY, { mensen: 2, kar: [0, 1, 2, 3], bord: 0, rondes: 8, slim: 0.6, vul: true, extra: true, geluid: true, muziek: true }), bewaar = () => H.bewaar(KEY, V), tone = H.toon({ aan: () => V.geluid, vol: 0.1, aanzet: 0.008 }), esc = H.esc;
  const T = D.maak(1.5), stem = H.toon({ aan: () => V.muziek, vol: 0.03, aanzet: 0.02 }), SOORT = { allen: 'Ieder voor zich', twee: 'Twee tegen twee', een: 'Eén tegen drie' };
  let S = null, M = null, view = 'menu', scene = '', pauze = false, last = 0, tijd = 0, los = null, plek = [], ev = null, keus = 0, klaar = [], bot = 0, uitk = null, rest = 0;

  // ---------------------------------------------------------------- invoer: controllers en toetsen
  const padIn = {}, kb = new Set(), was = [], KN = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', Enter: 'A', ' ': 'A' }, LEEG = { x: 0, y: 0, a: false };
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected !== false && p.buttons.length > 9).length;
  let nPads = 0;
  /** Speler p: zijn eigen controller. De afstandsbediening hoort bij de eerste speler zonder controller, en anders bij speler 1. */
  function inv(p) { const i = (p < nPads && padIn[p]) || LEEG; if (p !== (nPads >= V.mensen ? 0 : nPads)) return i; const x = kb.has('R') - kb.has('L'), y = kb.has('D') - kb.has('U'); return { x: x || i.x, y: y || i.y, a: kb.has('A') || i.a }; }
  /** Net ingedrukt: { a, r } per mens. Wat bij een nieuw scherm nog ingedrukt was, telt niet. */
  function net(p) { const i = inv(p), w = was[p] || { a: true, r: 9 }, m = Math.max(Math.abs(i.x), Math.abs(i.y)), r = m > 0.55 ? (Math.abs(i.x) > Math.abs(i.y) ? (i.x > 0 ? 1 : 3) : i.y > 0 ? 2 : 0) : -1; was[p] = { a: i.a, r }; return { a: i.a && !w.a, r: r === w.r ? -1 : w.r === 9 ? -1 : r, i }; }
  const vers = () => { was.length = 0; };
  window.hoffeestPad = (nr, i) => { padIn[nr] = i; }; window.hoffeestLoopt = () => view === 'spel' && !pauze;
  const toets = neer => e => { const k = KN[e.key]; if (!k || !window.hoffeestLoopt()) return; e.preventDefault(); if (neer) kb.add(k); else kb.delete(k); }; addEventListener('keydown', toets(true)); addEventListener('keyup', toets(false));
  const stilleggen = () => { kb.clear(); Object.keys(padIn).forEach(k => delete padIn[k]); vers(); };

  // ---------------------------------------------------------------- geluid
  const KLANK = { spring: [[330, 0.12, 'sine', 0.06, 0, 520]], zoef: [[200, 0.14, 'sawtooth', 0.03]], punt: [[880, 0.09, 'triangle', 0.1]], kroon: [[660, 0.1, 'triangle', 0.12], [990, 0.2, 'triangle', 0.12, 0.09]], fout: [[190, 0.2, 'square', 0.05]], af: [[300, 0.1, 'square', 0.06], [150, 0.3, 'square', 0.06, 0.09]], bots: [[120, 0.1, 'square', 0.08]], tik: [[520, 0.04, 'triangle', 0.06]], krak: [[1400, 0.02, 'square', 0.015]], knal: [[80, 0.25, 'sawtooth', 0.09]], alarm: [[740, 0.1, 'square', 0.06], [740, 0.12, 'square', 0.06, 0.14]] };
  const klank = k => (KLANK[k] || []).forEach(a => tone(...a));
  /** Een eigen deuntje: vier akkoorden, telkens een beetje anders gespeeld. Sneller in de minispellen. */
  const AK = { bord: [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], mini: [[294, 349, 440], [262, 330, 392], [233, 294, 349], [220, 277, 330]] }; let maat = 0, muziekT = 0;
  function muziek() { if (view !== 'spel' || pauze || !V.muziek) return; const mini = scene === 'mini', tel = mini ? 0.17 : 0.24; if (tijd < muziekT) return; muziekT = tijd + tel * 8; const a = AK[mini ? 'mini' : 'bord'][maat++ % 4]; for (let i = 0; i < 8; i++) { if (i % 4 === 0) stem(a[0] / 2, tel * 1.8, 'triangle', 0.05, i * tel); if (i % 2 || Math.random() < 0.6) stem(a[Math.floor(Math.random() * 3)] * (Math.random() < 0.4 ? 2 : 1), tel * 0.9, 'triangle', 0.022, i * tel); } }

  // ---------------------------------------------------------------- spelers
  function spelers() { const n = V.vul || V.mensen < 2 ? 4 : V.mensen, bezet = V.kar.slice(0, V.mensen), l = []; for (let i = 0; i < n; i++) { let k = V.kar[i]; if (i >= V.mensen) { if (bezet.includes(k)) k = D.GASTEN.findIndex((g, j) => !bezet.includes(j)); bezet.push(k); } l.push({ kar: k, mens: i < V.mensen, naam: D.GASTEN[k][0].replace(/^\S+ /, '') }); } return l; }
  const wieIs = i => S ? S.sp[i] : los.sp[i], alle = () => (S || los).sp;

  // ---------------------------------------------------------------- het bord
  const vakVan = n => W.BORDEN[S.bord].vak[n];
  function doel(i) { const v = vakVan(S.sp[i].plek), zelf = S.sp.map((s, j) => j).filter(j => S.sp[j].plek === S.sp[i].plek), n = zelf.length, k = zelf.indexOf(i); return n < 2 ? [v.x, v.y] : [v.x + (k - (n - 1) / 2) * 19, v.y + (k % 2 ? 5 : -3)]; }
  function kaart(i) {
    const s = S.sp[i], c = T.c, y = 20 + i * 112, aan = S.beurt === i && scene === 'bord'; c.fillStyle = '#1b1430e6'; T.vlak(18, y, 184, 102, 18); c.fillStyle = D.KLEUR[i]; T.vlak(18, y, aan ? 14 : 7, 102, 4); if (aan) { c.strokeStyle = D.KLEUR[i]; c.lineWidth = 4; c.beginPath(); c.roundRect(18, y, 184, 102, 18); c.stroke(); }
    T.gast(s.kar, i, 64, y + 94, 0.84, 1, 0); c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '800 18px "Bricolage Grotesque",sans-serif'; c.fillText(s.naam, 102, y + 25); T.em('👑', 113, y + 45, 20); T.em('🪙', 113, y + 70, 18); c.font = '800 21px "Bricolage Grotesque",sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffc933'; c.fillText(s.kr, 130, y + 52); c.fillStyle = '#fff'; c.fillText(s.d, 130, y + 77); s.spul.forEach((k, j) => T.em(W.SPUL[k][0], 178, y + 24 + j * 27, 21)); if (s.stroop) T.em('🍯', 38, y + 22, 22); if (!s.mens) { c.font = '600 12px Figtree,sans-serif'; c.fillStyle = '#cdbfe6'; c.fillText('computer', 102, y + 94); }
  }
  function tekenBord() {
    const c = T.c, B = W.BORDEN[S.bord]; D.bord(T, B); const k = vakVan(S.kroon), v = S.fase === 'vraag' && S.vraag; c.strokeStyle = '#ffc933'; c.lineWidth = 5; c.beginPath(); c.arc(k.x, k.y, 24 + Math.sin(tijd * 4) * 3, 0, 7); c.stroke();
    if (v) v.opties.forEach((o, i) => { if (o.plek === undefined) return; const p = vakVan(o.plek); c.strokeStyle = i === keus ? '#fff' : '#ffffff77'; c.lineWidth = i === keus ? 7 : 3; c.beginPath(); c.arc(p.x, p.y, i === keus ? 25 + Math.sin(tijd * 9) * 3 : 22, 0, 7); c.stroke(); });
    S.sp.map((s, i) => i).sort((a, b) => plek[a].y - plek[b].y || (a === S.beurt) - (b === S.beurt)).forEach(i => { const p = plek[i], s = S.sp[i]; if (i === S.beurt) { c.strokeStyle = D.KLEUR[i]; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y + 4, 24, 12, 0, 0, 7); c.stroke(); } c.fillStyle = '#0005'; T.ovaal(p.x, p.y + 4, 15, 6); T.gast(s.kar, i, p.x, p.y + 6 - p.hup, 0.78, p.kant, p.loopt ? 1 + Math.floor(tijd * 9) % 2 : 0); });
    T.em('👑', k.x, k.y - 34 + Math.sin(tijd * 3) * 4, 32); S.sp.forEach((s, i) => kaart(i)); c.fillStyle = '#1b1430e6'; T.vlak(18, 470, 184, 48, 16); T.tekst(`Ronde ${S.ronde} van ${S.rondes}`, 110, 501, 21, W.slot(S) ? '#ffc933' : '#fff', true);
    if (ev && ev.soort === 'gooi') { const p = plek[S.beurt], rolt = ev.t < 0.75, n = ev.worp.length; ev.worp.forEach((w, j) => { const x = p.x + (j - (n - 1) / 2) * 66, y = Math.max(44, p.y - 104 - (rolt ? Math.abs(Math.sin(ev.t * 16)) * 12 : 0)); c.save(); c.translate(x, y); if (rolt) c.rotate(Math.sin(ev.t * 22 + j) * 0.3); c.fillStyle = '#0005'; T.vlak(-28, -24, 56, 56, 13); c.fillStyle = '#fff9ee'; T.vlak(-28, -28, 56, 56, 13); T.tekst(String(rolt ? 1 + Math.floor(ev.t * 24 + j * 3) % 8 : w), 0, 14, 40, '#7b2f73', true); c.restore(); }); } else if (S.over > 0 && S.staat !== 'land') { const p = plek[S.beurt]; T.tekst(String(S.over), p.x, p.y - 82, 30, '#ffc933'); }
  }
  function schuif(dt) { S.sp.forEach((s, i) => { const [x, y] = doel(i), p = plek[i] = plek[i] || { x, y, hup: 0, kant: 1 }, d = Math.hypot(x - p.x, y - p.y), v = Math.max(230, d * 5) * dt; p.loopt = d > 2; if (Math.abs(x - p.x) > 3) p.kant = Math.sign(x - p.x); if (d <= v) { p.x = x; p.y = y; } else { p.x += (x - p.x) / d * v; p.y += (y - p.y) / d * v; } p.hup = p.loopt ? Math.abs(Math.sin(tijd * 13)) * 8 : 0; }); }

  const DUUR = { ronde: 2.1, gooi: 1.35, stap: 0.27, meld: 2.1, rad: 2.9, kroon: 3 };
  function toonEvent(e) {
    ev = Object.assign({ t: 0, duur: DUUR[e.soort] }, e); const k = { ronde: 'kroon', stap: 'tik', kroon: 'kroon', gooi: 'zoef', meld: e.slecht ? 'fout' : 'punt', rad: 'tik' }[e.soort]; klank(k); if (e.kroon) klank('alarm'); if (e.soort === 'stap' || e.soort === 'gooi') { over.innerHTML = ''; return; }
    over.innerHTML = `<div class="meld"><i>${e.soort === 'ronde' ? '🎺' : e.soort === 'rad' ? '🎡' : e.em || ''}</i><b>${esc(e.soort === 'rad' ? 'Het rad draait…' : e.tekst)}</b>${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</div>`;
  }
  function toonVraag() {
    const v = S.vraag, s = S.sp[v.p], n = v.opties.length, getal = v.soort === 'getal', kol = getal ? 8 : n < 2 ? 1 : n === 2 ? 2 : n === 4 ? 2 : 3; keus = Math.max(0, v.opties.findIndex(o => !o.uit)); bot = s.mens ? 0 : 0.95; vers();
    over.innerHTML = `<div class="vraag ${plek[v.p].y > 270 ? 'bovenin' : 'onderin'} ${getal ? 'getal' : ''} ${n < 2 ? 'smal' : ''}" style="--k:${D.KLEUR[v.p]};--n:${kol}"><h2><span>${esc(v.soort === 'beurt' ? v.kop : s.naam + ': ' + v.kop)}</span><small>${esc(v.tekst)}</small></h2><div class="keuzes">${v.opties.map(o => `<div class="keus ${o.uit ? 'uit' : ''}">${o.em ? `<i>${o.em}</i>` : ''}<span><b>${esc(o.naam)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></div>`).join('')}</div></div>`; licht();
  }
  const licht = () => over.querySelectorAll('.keus').forEach((e, i) => e.classList.toggle('aan', i === keus));
  function kiesRichting(r) {
    const v = S.vraag, d = [[0, -1], [1, 0], [0, 1], [-1, 0]][r], hier = vakVan(S.sp[v.p].plek), oud = keus, n = v.opties.length;
    if (v.soort === 'splitsing') { let q = -9; v.opties.forEach((o, i) => { const p = vakVan(o.plek), l = Math.hypot(p.x - hier.x, p.y - hier.y), z = ((p.x - hier.x) * d[0] + (p.y - hier.y) * d[1]) / l; if (z > q) { q = z; keus = i; } }); } else { const kol = +over.querySelector('.vraag').style.getPropertyValue('--n'); let k = keus; do k += d[0] + d[1] * kol; while (v.opties[k] && v.opties[k].uit); if (d[0] && Math.floor(k / kol) !== Math.floor(keus / kol)) k = -1; if (d[1] > 0 && k >= n && Math.floor(keus / kol) < Math.floor((n - 1) / kol)) k = n - 1; if (v.opties[k] && !v.opties[k].uit) keus = k; }
    if (oud !== keus) { klank('tik'); licht(); }
  }
  function bordStap(dt) {
    schuif(dt); const mens = S.sp.map((s, i) => i).filter(i => S.sp[i].mens);
    if (ev) { const voor = ev.t; ev.t += dt; if (ev.soort === 'rad' && voor < 1.2 && ev.t >= 1.2) { over.innerHTML = `<div class="meld"><i>${ev.em}</i><b>${esc(ev.tekst)}</b></div>`; klank('kroon'); } if (ev.soort === 'gooi' && voor < 0.75 && ev.t >= 0.75) klank('punt'); const druk = mens.map(net).some(n => n.a); if (ev.soort !== 'stap' && ev.soort !== 'gooi' && druk && ev.t > 0.5) ev.t = ev.duur; if (ev.t < ev.duur) return; ev = null; over.innerHTML = ''; if (S.fase === 'auto') { volgende(); return; } }
    if (S.fase === 'vraag') { const s = S.sp[S.vraag.p]; if (!over.firstChild) { toonVraag(); if (S.vraag.soort === 'beurt') H.bewaar(SPEL, S); } if (!s.mens) { bot -= dt; if (bot <= 0) antwoord(W.bot(S)); else { const id = bot < 0.55 && bot + dt >= 0.55 ? W.bot(S) : null; if (id) { S.vraag.bot = id; keus = S.vraag.opties.findIndex(o => o.id === id); licht(); } } return; } const n = net(S.vraag.p); if (n.r >= 0) kiesRichting(n.r); if (n.a) antwoord(S.vraag.opties[keus].id); return; }
    volgende();
  }
  function antwoord(id) { const v = S.vraag; if (v.bot) id = v.bot; if (!W.antwoord(S, id)) return; klank('punt'); over.innerHTML = ''; na(); }
  function volgende() { W.verder(S); na(); }
  function na() { if (S.gebeurt) toonEvent(S.gebeurt); else if (S.fase === 'mini') intro(S.mini); else if (S.fase === 'einde') einde(); }

  // ---------------------------------------------------------------- een minispel
  function intro(m) {
    const l = m.wie.map(i => alle()[i]); M = K.maak(m.id, { mens: l.map(s => s.mens), teams: m.teams, slim: V.slim }); T.wie = m.wie.map((i, j) => ({ kar: l[j].kar, kleur: i, naam: l[j].naam })); T.teams = !!m.teams; T.leeg(); T.t = 0; if (S) H.bewaar(SPEL, S);
    if (!M.sp.some(s => s.mens)) { while (!M.klaar) K.stap(M, 1 / 60, []); naMini(); return; }   // een duel tussen twee computers hoef je niet uit te zitten
    scene = 'intro'; klaar = M.sp.map(s => !s.mens); vers(); klank('kroon'); toonIntro();
  }
  function toonIntro() {
    const m = K.op(M.id), t = M.teams; over.innerHTML = `<div class="intro"><i>${m.em}</i><h2>${m.naam}<small>${S && S.mini.duel ? `Duel om ${S.mini.inzet} dukaten` : SOORT[m.soort]}</small></h2><p>${m.uitleg}</p><p class="knop">${m.knoppen}</p><div class="klaar">${M.sp.map((s, i) => i).sort((a, b) => (t ? t[a] - t[b] : 0)).map(i => `<span class="${klaar[i] ? 'ja' : ''}" style="--k:${t ? D.TEAM[t[i]] : T.kleur(i)}">${esc(T.wie[i].naam)}<small>${!M.sp[i].mens ? 'computer' : klaar[i] ? 'Klaar!' : 'Druk op ✕ of OK'}</small></span>`).join('')}</div></div>`;
  }
  const wie = i => (S ? S.mini : los.mini).wie[i];
  function miniStap(dt) {
    if (scene === 'intro') { let d = false; M.sp.forEach((s, i) => { if (s.mens && net(wie(i)).a && !klaar[i]) { klaar[i] = d = true; klank('punt'); } }); if (d) toonIntro(); if (klaar.every(Boolean)) { scene = 'tel'; rest = 3; over.innerHTML = '<div class="tel">3</div>'; } return; }
    if (scene === 'tel') { const v = Math.ceil(rest); rest -= dt; const n = Math.ceil(rest); if (n !== v) { over.innerHTML = n > 0 ? `<div class="tel">${n}</div>` : ''; klank(n > 0 ? 'tik' : 'kroon'); } if (rest <= 0) { scene = 'mini'; muziekT = 0; M.sp.forEach(s => { s.hield = true; }); } return; }
    if (scene === 'mini') { const i = M.sp.map((s, j) => (s.mens ? inv(wie(j)) : LEEG)); M.klank.length = 0; K.stap(M, dt, i); T.t = M.t; new Set(M.klank).forEach(klank); if (M.klaar) { scene = 'uit'; rest = 1.3; over.innerHTML = '<div class="tel">Klaar!</div>'; klank('alarm'); } return; }
    if (scene === 'uit') { rest -= dt; if (rest <= 0) naMini(); return; }
    rest -= dt; const druk = alle().map((s, i) => i).filter(i => alle()[i].mens).map(net).some(n => n.a); if ((druk && rest < uitk - 0.7) || rest <= 0) klaarMini();
  }
  function naMini() {
    const w = K.waarden(M), m = S ? S.mini : los.mini; if (S) W.uitslag(S, w); else m.rang = w.map(x => w.filter(y => y > x).length); const gelijk = m.rang.every(r => !r); scene = 'na'; rest = uitk = 9; vers(); klank('kroon');
    over.innerHTML = `<div class="uitkomst"><h2>${gelijk ? 'Gelijkspel!' : esc(m.wie.filter((x, i) => !m.rang[i]).map(i => wieIs(i).naam).join(' en ')) + (m.rang.filter(r => !r).length > 1 ? ' winnen!' : ' wint!')}</h2>${m.wie.map((x, i) => i).sort((a, b) => m.rang[a] - m.rang[b]).map(i => `<div style="--k:${D.KLEUR[m.wie[i]]}"><b>${m.rang[i] + 1}</b><span>${esc(wieIs(m.wie[i]).naam)}</span>${m.prijs ? `<span style="flex:none">${m.prijs[i] > 0 ? '+' : ''}${m.prijs[i]} 🪙</span>` : ''}</div>`).join('')}<p>Druk op ✕ of OK om door te gaan</p></div>`;
  }
  function klaarMini() { over.innerHTML = ''; T.leeg(); vers(); if (!S) { losMenu(); return; } M = null; scene = 'bord'; volgende(); }
  function tekenMini() {
    const c = T.c, m = K.op(M.id); m.teken(M, T, c); M.fx.forEach(f => { c.globalAlpha = Math.min(1, f.t * 2); if (f.em) T.em(f.em, f.x, f.y - (0.9 - f.t) * 34, 34); if (f.tekst) T.tekst(f.tekst, f.x, f.y - 16 - (0.9 - f.t) * 40, 28); c.globalAlpha = 1; }); if (scene === 'intro') { c.fillStyle = '#150e2466'; c.fillRect(0, 0, 960, 540); return; }
    const X = [22, 196, 604, 778]; M.sp.forEach((s, i) => { const x = M.n < 3 ? X[i ? 3 : 0] : X[i], w = T.wie[i]; c.globalAlpha = s.af ? 0.5 : 1; c.fillStyle = '#1b1430e0'; T.vlak(x, 14, 160, 56, 15); c.fillStyle = M.teams ? D.TEAM[s.team] : D.KLEUR[w.kleur]; T.vlak(x, 14, 8, 56, 4); T.gast(w.kar, w.kleur, x + 34, 68, 0.52, 1, 0); c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 15px Figtree,sans-serif'; c.fillText(w.naam, x + 62, 35); c.font = '800 19px "Bricolage Grotesque",sans-serif'; c.fillStyle = '#ffc933'; const t = m.cijfer ? m.cijfer(M, s) : s.af ? 'eruit' : ''; c.fillText(String(t), x + 62, 58, 94); c.globalAlpha = 1; });
    const r = Math.ceil(M.tijd - M.t); if (!['tel', 'hand', 'klok'].includes(M.id)) { c.fillStyle = '#1b1430e0'; T.vlak(430, 14, 100, 56, 28); T.tekst(String(Math.max(0, r)), 480, 54, 36, r <= 5 ? '#ff8d7a' : '#fff', true); }
  }

  // ---------------------------------------------------------------- de lus
  let traag = 0, telF = 0;
  function maat_() { cv.width = 960 * T.schaal; cv.height = 540 * T.schaal; T.c = cv.getContext('2d'); }
  function ronde(t) {
    if (view !== 'spel') return; requestAnimationFrame(ronde); const ms = t - (last || t), dt = Math.min(0.05, ms / 1000); last = t; if (pauze) return; nPads = pads(); tijd += dt; muziek();
    if (ms > 24) traag++; if (++telF >= 90) { if (traag > 40 && T.schaal > 1) { T.schaal = 1; T.leeg(); maat_(); } traag = telF = 0; }   // een trage tv krijgt een iets minder scherp beeld, maar wel vloeiend
    if (scene === 'bord') bordStap(dt); else { const n = dt > 0.02 ? 2 : 1; for (let i = 0; i < n && M && scene !== 'bord' && view === 'spel'; i++) miniStap(dt / n); }
    if (view !== 'spel') return; T.c.setTransform(T.schaal, 0, 0, T.schaal, 0, 0); if (scene === 'bord') tekenBord(); else if (M) tekenMini();
  }
  function begin(sc) { view = 'spel'; scene = sc; pauze = false; last = 0; ev = null; app.innerHTML = ''; over.innerHTML = ''; $('blad').innerHTML = ''; cv.hidden = false; T.schaal = 1.5; T.leeg(); maat_(); stilleggen(); muziekT = 0; W2.awake(true); requestAnimationFrame(ronde); }

  // ---------------------------------------------------------------- schermen
  const blad = h => { $('blad').innerHTML = h ? `<div class="scrim"><div class="sheet" role="dialog">${h}</div></div>` : ''; };
  const pop = (kar, i) => `<canvas data-pop="${kar},${i}"></canvas>`, vulPop = () => document.querySelectorAll('canvas[data-pop]').forEach(c => { const [k, i] = c.dataset.pop.split(','), p = D.gast(+k, D.KLEUR[+i], 0); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); });
  const weg = () => { view = 'menu'; cv.hidden = true; over.innerHTML = ''; blad(''); M = null; };
  const bewaard = () => { const s = H.lees(SPEL, {}); return s.v === 1 && s.sp ? s : null; };
  function menu() {
    weg(); S = los = null; const b = bewaard(); app.innerHTML = `<div class="start"><div class="links"><button class="back" data-a="exit">‹ W2 TV</button><h1>Hoffeest</h1><p>Dobbel over het bord, verzamel kronen en versla elkaar in ${K.LIJST.length} minispellen. Voor één tot vier spelers met een controller.</p><div class="rij">${b ? `<button class="btn" data-a="verder" data-tv-eerst>Verder: ronde ${b.ronde} van ${b.rondes}</button>` : ''}<button class="btn ${b ? 'quiet' : ''}" data-a="opzet" ${b ? '' : 'data-tv-eerst'}>Nieuw feest</button><button class="btn quiet" data-a="los">Losse minispellen</button></div></div><div class="optocht">${[6, 0, 2, 5, 3, 7].map((k, i) => pop(k, i % 4)).join('')}</div></div>`; vulPop();
  }
  const seg = (k, l) => `<div class="seg">${l.map(([v, n]) => `<button data-a="zet" data-k="${k}" data-v="${v}" id="z-${k}-${String(v).replace('.', '')}" class="${String(V[k]) === String(v) ? 'aan' : ''}">${n}</button>`).join('')}</div>`;
  const padTekst = () => { const n = pads(), nodig = V.mensen; return n >= nodig ? `🎮 ${n === 1 ? 'Je controller doet' : n + ' controllers doen'} het.` : n === nodig - 1 ? `🎮 ${n} ${n === 1 ? 'controller' : 'controllers'} gevonden. Speler ${nodig} speelt met de afstandsbediening. Toch een controller? Druk er even op een knop.` : `🎮 ${n} ${n === 1 ? 'controller' : 'controllers'} gevonden, je hebt er minstens ${nodig - 1} nodig. Druk op elke controller even op een knop.`; };
  function gasten() { const l = spelers(); return `<div class="gasten">${[0, 1, 2, 3].map(i => { const s = l[i]; return s ? `<button data-a="kar" data-i="${i}" id="g-${i}" style="--k:${D.KLEUR[i]}" ${s.mens ? '' : 'disabled'}>${pop(s.kar, i)}<span><b>${D.GASTEN[s.kar][0]}</b><small>${s.mens ? 'Speler ' + (i + 1) + '<br>tik voor een ander' : 'computer'}</small></span></button>` : `<button class="uit" disabled style="--k:#555"><span><small>Doet niet mee</small></span></button>`; }).join('')}</div>`; }
  function opzet() {
    weg(); view = 'opzet'; app.innerHTML = `<div class="vel"><header><button class="back" data-a="menu">‹ Terug</button><h1>Wie komt er op het feest?</h1>${seg('mensen', [[1, '1'], [2, '2'], [3, '3'], [4, '4 spelers']])}</header>${gasten()}<p class="kop">Waar?</p><div class="borden">${W.BORDEN.map((b, i) => `<button data-a="zet" data-k="bord" data-v="${i}" id="z-bord-${i}" class="${V.bord === i ? 'aan' : ''}" style="--k:${b.kleur}"><b>${b.em} ${b.naam}</b><small>${b.uitleg}</small></button>`).join('')}</div>
      <div class="opties"><div><p class="kop">Hoe lang?</p>${seg('rondes', [[5, '5 rondes'], [8, '8'], [12, '12']])}</div><div><p class="kop">Computers</p>${seg('slim', [[0.25, 'Rustig'], [0.6, 'Gewoon'], [0.95, 'Pittig']])}</div><div><p class="kop">Aanvullen tot vier</p>${seg('vul', [[true, 'Ja'], [false, 'Nee']])}</div><div><p class="kop">Bonuskronen</p>${seg('extra', [[true, 'Ja'], [false, 'Nee']])}</div></div><div class="onder"><p id="pads">${padTekst()}</p><button class="btn" data-a="start" id="start" data-tv-eerst>Het feest begint!</button></div></div>`; vulPop();
  }
  function losMenu() {
    weg(); view = 'los'; S = null; const n = spelers().length; app.innerHTML = `<div class="vel"><header><button class="back" data-a="menu">‹ Terug</button><h1>Losse minispellen</h1>${seg('mensen', [[1, '1'], [2, '2'], [3, '3'], [4, '4 spelers']])}</header><div class="minis">${K.LIJST.map((m, i) => `<button data-a="speelLos" data-i="${i}" id="m-${m.id}" ${n < 4 && m.soort !== 'allen' ? 'disabled style="opacity:.4"' : ''} ${i === (los ? los.i : 0) ? 'data-tv-eerst' : ''}><span>${m.em}</span><b>${m.naam}</b><small>${SOORT[m.soort]}</small></button>`).join('')}</div></div>`;
  }
  function genoeg() { nPads = pads(); if (V.mensen <= nPads + 1) return true; blad(`<h2>Nog niet genoeg controllers</h2><p>${padTekst()}</p><p>Koppelen doe je op je tv bij Instellingen › Afstandsbedieningen en accessoires.</p><div class="rij"><button class="btn" data-a="dicht" data-tv-eerst>Oké</button></div>`); return false; }
  function einde() {
    H.bewaar(SPEL, {}); const E = S.eind, w = S.sp[E.volgorde[0]], hg = [150, 122, 98, 80]; view = 'klaar'; [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.16)); T.c.setTransform(T.schaal, 0, 0, T.schaal, 0, 0); tekenBord();
    blad(`<h2>🎉 ${esc(w.naam)} wint het Hoffeest!</h2><div class="podium" style="margin-top:84px">${E.volgorde.map((i, r) => `<div style="--k:${D.KLEUR[i]};height:${hg[r]}px">${pop(S.sp[i].kar, i)}${r + 1}. ${esc(S.sp[i].naam)}<small>👑 ${S.sp[i].kr} · 🪙 ${S.sp[i].d}</small></div>`).join('')}</div><p>${E.bonus.map(b => `<b>${b.naam}</b>: ${b.wie.map(i => esc(S.sp[i].naam)).join(' en ')} ${b.wie.length > 1 ? b.wat.replace('won ', 'wonnen ').replace('verdiende', 'verdienden').replace('beleefde', 'beleefden') : b.wat}`).join('<br>') || 'Zonder bonuskronen.'}</p>${E.bonus.length ? '<p><small>Elke titel is een extra kroon, die telt al mee.</small></p>' : ''}<div class="rij"><button class="btn" data-a="start" data-tv-eerst>Nog een feest</button><button class="btn quiet" data-a="menu">Klaar</button></div>`); vulPop();
  }
  function stop(waarom) { pauze = true; stilleggen(); blad(`<h2>${waarom || 'Pauze'}</h2><div class="rij"><button class="btn" data-a="door" data-tv-eerst>Verder spelen</button><button class="btn quiet" data-a="aanuit" data-k="muziek">Muziek ${V.muziek ? 'uit' : 'aan'}</button><button class="btn quiet" data-a="aanuit" data-k="geluid">Geluid ${V.geluid ? 'uit' : 'aan'}</button><button class="btn quiet" data-a="menu">Stoppen</button></div>${S ? '<p>Stop je, dan kun je later verder waar je was.</p>' : ''}`); }
  const KNOP = {
    exit() { if (TV) TV.terug(); else W2.terug('../index.html'); }, menu, opzet, los: losMenu, dicht() { blad(''); }, door() { blad(''); pauze = false; last = 0; stilleggen(); }, aanuit(b) { V[b.dataset.k] = !V[b.dataset.k]; bewaar(); stop(); },
    zet(b) { const k = b.dataset.k, v = b.dataset.v; V[k] = v === 'true' ? true : v === 'false' ? false : +v; bewaar(); klank('tik'); if (view === 'los') losMenu(); else opzet(); },
    kar(b) { const i = +b.dataset.i, bezet = V.kar.filter((k, j) => j !== i && j < V.mensen); do V.kar[i] = (V.kar[i] + 1) % D.GASTEN.length; while (bezet.includes(V.kar[i])); bewaar(); klank('tik'); opzet(); },
    start() { if (!genoeg()) return; S = W.nieuw({ bord: V.bord, rondes: V.rondes, extra: V.extra, spelers: spelers() }); plek = []; begin('bord'); }, verder() { const s = bewaard(); V.mensen = s.sp.filter(x => x.mens).length; if (!genoeg()) return; S = s; plek = []; begin('bord'); if (S.fase === 'mini') intro(S.mini); else if (S.gebeurt) toonEvent(S.gebeurt); },
    speelLos(b) { if (!genoeg()) return; const m = K.LIJST[+b.dataset.i], sp = spelers(), n = sp.length; los = { i: +b.dataset.i, sp, mini: { id: m.id, wie: sp.map((s, i) => i), teams: m.soort === 'allen' ? null : W.verdeelTeams(n, m.soort, Math.random) } }; S = null; begin('intro'); intro(los.mini); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) KNOP[b.dataset.a](b); });
  addEventListener('blur', () => { if (window.hoffeestLoopt()) stop(); }); addEventListener('gamepaddisconnected', () => { if (window.hoffeestLoopt()) stop('Een controller is weg'); });
  setInterval(() => { const p = $('pads'); if (p) { const t = padTekst(); if (p.textContent !== t) p.textContent = t; } }, 700);
  // het podium is 960 × 540 en vult het scherm. Niet innerWidth: in de tv-app telt die mee wat buiten beeld steekt, en dan wordt alles te groot
  const pas = () => { const d = document.documentElement, b = d.clientWidth, h = d.clientHeight, k = Math.min(b / 960, h / 540); $('podium').style.transform = `translate(${(b - 960 * k) / 2}px,${(h - 540 * k) / 2}px) scale(${k})`; }; addEventListener('resize', pas); pas();
  window.__w2back = () => { if (view === 'spel') { if (pauze) KNOP.door(); else stop(); return true; } if (view === 'menu') return false; if ($('blad').innerHTML && view !== 'klaar') blad(''); else menu(); return true; };
  window.__hoffeest = { S: () => S, M: () => M, V, scene: () => scene, inv }; menu();
})();
