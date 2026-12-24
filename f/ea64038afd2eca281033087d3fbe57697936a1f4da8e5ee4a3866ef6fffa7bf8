/* Vrije Trap — het lopende spel: vegen, de trap afspelen (met slow motion), effecten en tekenen.
   De spelvorm (Eindeloos, Toernooi, Training) zit in pagina.js en komt binnen als haken H:
     H.level() → level van de volgende trap, H.keuze() → vaste keuzes (Training) of {}, H.herhaal() → zelfde trap nog eens,
     H.hulp() → hulplijn tonen, H.stand() → HTML voor de kop, H.uitslag(sim, trap) → extra regel bij de uitslag,
     H.na() → HTML voor een blad (einde ronde/spel) of false, H.hint() → tekst onderin, H.gezien() → het zoveelste schot.
   window.VrijeTrapSpel = { start(H), stop(), pauze(ja), nieuweTrap(zelfde), blad(html), staat() }. */
(function (root) {
  'use strict';
  const V = root.VrijeTrap, T = root.VrijeTrapTeken, S = root.VrijeTrapGeluid;
  const rustig = root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = id => document.getElementById(id);
  const PAST = { goal: ['goal'], redding: ['redding'], muur: ['muur'], paal: ['paal', 'lat'], mis: ['naast'] };
  let sp = null, H = null, cv = null, g = null, vorig = 0, ronde = 0;

  // ---------------------------------------------------------------- opzetten
  function start(haken) {
    stop();
    H = haken; cv = document.querySelector('#veld canvas'); g = cv.getContext('2d');
    sp = { trap: null, cam: null, fond: null, sim: null, laatste: null, tp: 0, evI: 0, fase: 'mik', veeg: null, banner: 0, aan: true, pauze: false,
      E: { vonk: [], flits: 0, tril: 0, bol: null }, w: 0, h: 0, dpr: 1, voorbeeld: null, nieuwVoorbeeld: false, kmu: 0 };
    cv.onpointerdown = drukNeer; cv.onpointermove = beweegVinger; cv.onpointerup = laatLos; cv.onpointercancel = () => { sp.veeg = null; };
    root.addEventListener('resize', maat); document.addEventListener('visibilitychange', verstopt);
    maat(); S.fluit(); nieuweTrap(false); vorig = 0; ronde++; const r = ronde; requestAnimationFrame(t => lus(t, r));
  }
  function stop() {
    if (!sp) return;
    sp.aan = false; sp = null;
    root.removeEventListener('resize', maat); document.removeEventListener('visibilitychange', verstopt);
  }
  function verstopt() { if (document.hidden && sp && !sp.pauze) pauze(true); }
  function maat() {
    const r = cv.parentNode.getBoundingClientRect();
    sp.w = r.width; sp.h = r.height; sp.dpr = Math.min(2.5, root.devicePixelRatio || 1);
    cv.width = Math.round(sp.w * sp.dpr); cv.height = Math.round(sp.h * sp.dpr);
    if (sp.trap) zetCamera();
  }
  /** Camera achter de bal en de achtergrond (stadion en veld) één keer tekenen. */
  function zetCamera() {
    sp.cam = V.camera(sp.trap, sp.w, sp.h);
    sp.fond = document.createElement('canvas'); sp.fond.width = cv.width; sp.fond.height = cv.height;
    const f = sp.fond.getContext('2d'); f.scale(sp.dpr, sp.dpr); T.achtergrond(f, sp.cam, sp.trap);
  }
  function nieuweTrap(zelfde) {
    if (!(zelfde && sp.trap)) sp.trap = V.nieuweTrap((Math.random() * 2 ** 32) >>> 0, H.level(), H.keuze());
    zetCamera();
    sp.laatste = sp.sim || sp.laatste; sp.sim = null; sp.tp = 0; sp.fase = 'mik'; sp.veeg = null; sp.voorbeeld = null; sp.banner = 0;
    sp.E.bol = null; sp.E.vonk = [];
    el('banner').className = ''; toonStand(); toonInfo(); toonHint();
  }
  function toonStand() { el('stand').innerHTML = H.stand(); }
  function toonInfo() {
    const w = sp.trap.wind, k = Math.hypot(w.x, w.z), c = sp.cam;
    el('afstand').textContent = '📏 ' + Math.round(sp.trap.afstand) + ' m' + (sp.trap.muur ? ' · muur van ' + sp.trap.muur.mannen.length : '');
    const hoek = Math.atan2(-(w.x * c.fw.x + w.z * c.fw.z), w.x * c.rt.x + w.z * c.rt.z) * 180 / Math.PI;
    el('wind').innerHTML = k < 0.3 ? '🍃 Geen wind' : `💨 Wind ${k.toFixed(1).replace('.', ',')} m/s <span id="windpijl" style="transform:rotate(${hoek.toFixed(0)}deg)">➜</span>`;
  }
  function toonHint() {
    const h = el('hint'), t = sp.fase === 'mik' ? H.hint() : '';
    h.innerHTML = t; h.style.opacity = t ? 1 : 0;
  }
  function blad(html) {
    const b = el('blad');
    if (html) el('banner').className = '';
    b.hidden = !html; b.innerHTML = html ? `<div class="kaart">${html}</div>` : '';
  }
  function pauze(ja) {
    if (!sp || sp.fase === 'blad') return;
    sp.pauze = ja; sp.veeg = null;
    blad(ja ? '<h2>Pauze</h2><button class="btn" data-a="verderSpelen">Verder spelen</button><button class="btn quiet" data-a="opnieuw">Opnieuw beginnen</button><button class="btn quiet" data-a="menu">Menu</button>' : '');
  }

  // ---------------------------------------------------------------- vegen en schieten
  const punt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() / 1000 }; };
  /** Waar je op mikt: de bal plus de veeg (zo hoef je niet precies op de bal te beginnen). */
  function mikpunt() {
    const p = sp.veeg.p, a = p[0], z = p[p.length - 1], b = sp.cam.zie(sp.trap.bal.x, V.R, sp.trap.bal.z);
    return { sx: b[0] + z.x - a.x, sy: b[1] + z.y - a.y };
  }
  function drukNeer(e) {
    if (sp.pauze) return;
    if (sp.fase === 'uitslag' && performance.now() - sp.banner > 600) { volgende(); return; }
    if (sp.fase !== 'mik') return;
    try { cv.setPointerCapture(e.pointerId); } catch (f) { /* oude browser: niet erg */ }
    sp.veeg = { p: [punt(e)] };
  }
  function beweegVinger(e) {
    if (!sp.veeg || sp.fase !== 'mik') return;
    sp.veeg.p.push(punt(e));
    if (sp.veeg.p.length > 120) sp.veeg.p.splice(1, 1);
    sp.nieuwVoorbeeld = true;
  }
  function laatLos(e) {
    if (!sp.veeg || sp.fase !== 'mik') return;
    sp.veeg.p.push(punt(e));
    const info = V.veeg(sp.veeg.p, sp.h);
    if (info.geldig) schiet(info); else sp.veeg = null;
  }
  function schotUitVeeg(info) {
    const m = mikpunt(), d = sp.cam.doelvlak(m.sx, m.sy);
    return V.schot(sp.trap, { x: d.x, y: d.y, v: info.snelheid, boog: info.boog });
  }
  function schiet(info) {
    const s = schotUitVeeg(info);
    sp.sim = V.simuleer(sp.trap, s); sp.tp = 0; sp.evI = 0; sp.fase = 'vlucht'; sp.veeg = null; sp.voorbeeld = null;
    sp.kmu = Math.round(s.v * 3.6);
    S.trap(); S.tril(15); toonHint(); H.gezien();
  }
  /** Training: de baan die de bal nu zou nemen (zonder keeper), als stippellijn. */
  function voorbeeld() {
    if (!sp.nieuwVoorbeeld || !sp.veeg || !H.hulp()) return;
    sp.nieuwVoorbeeld = false;
    const info = V.veeg(sp.veeg.p, sp.h);
    if (!info.geldig) { sp.voorbeeld = null; return; }
    const sim = V.simuleer(sp.trap, schotUitVeeg(info), { zonderKeeper: true });
    const eind = sim.ev.length ? sim.ev[0].t + 0.05 : sim.duur;
    sp.voorbeeld = sim.beelden.filter(b => b.t <= eind && b.z < 2);
  }

  // ---------------------------------------------------------------- afspelen
  /** Bal, keeper en muur op tijdstip tp (tussen twee opgeslagen beelden in). */
  function stand(tp) {
    const B = sp.sim.beelden, i = Math.min(B.length - 2, Math.max(0, Math.floor(tp * 120))), a = B[i], b = B[i + 1], f = Math.max(0, Math.min(1, (tp - a.t) / (b.t - a.t || 1)));
    const L = (p, q) => p + (q - p) * f;
    return { x: L(a.x, b.x), y: L(a.y, b.y), z: L(a.z, b.z), r: L(a.r, b.r), j: L(a.j, b.j), k: a.k && b.k ? a.k.map((v, n) => L(v, b.k[n])) : a.k };
  }
  /** Slow motion en inzoomen bij een bijzonder doelpunt (kruising, paal-in, veel effect). */
  function tempo() {
    const s = sp.sim;
    if (!s || !s.mooi || !s.kruis || rustig) return { snel: 1, zoom: 1 };
    const u = (sp.tp - (s.kruis.t - 0.5)) / 0.85;
    if (u < 0) return { snel: 1, zoom: 1 };
    if (u > 1) return { snel: 1, zoom: 1 + Math.max(0, 0.45 * (1 - (sp.tp - s.kruis.t - 0.35) * 2.5)) };
    return { snel: 0.3, zoom: 1 + 0.45 * Math.min(1, u * 4) };
  }
  function gebeurtenissen() {
    const ev = sp.sim.ev;
    while (sp.evI < ev.length && ev[sp.evI].t <= sp.tp) {
      const e = ev[sp.evI++];
      effect(e);
      if (!sp.banner && PAST[sp.sim.uitslag].includes(e.soort)) uitslag(e);
    }
    if (!sp.banner && sp.tp >= sp.sim.duur) uitslag(null);
  }
  function effect(e) {
    const E = sp.E, s = e.soort;
    if (s === 'paal' || s === 'lat') { S.paal(); S.tril(60); E.tril = 0.5; }
    if (s === 'muur') { S.plof(); S.tril(30); }
    if (s === 'redding') { S.handen(); S.tril(40); }
    if (s === 'naast') S.oei();
    if (s === 'goal') { S.goal(); S.tril([40, 40, 90]); E.flits = 1; vonken(); }
  }
  function vonken() {
    if (rustig) return;
    const kl = ['#ffd23f', '#ffffff', '#3fcf6e', '#ff5a5a', '#6fb7ff'];
    for (let i = 0; i < 90; i++) sp.E.vonk.push({ x: Math.random() * sp.w, y: -10 - Math.random() * sp.h * 0.3, vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 160, a: Math.random() * 6, c: kl[i % kl.length], t: 3 });
  }
  /** Titel en uitleg bij de uitslag (e = de gebeurtenis die hem besliste, of null). */
  const TEKST = {
    goal: sim => ({ titel: sim.mooi ? 'WERELDGOAL!' : 'DOELPUNT!', kleur: '#ffd23f', extra: [sim.kruising && 'In de kruising!', sim.effect && 'Wat een krul!', sim.viaPaal && 'Via de paal!'].filter(Boolean) }),
    redding: (sim, e) => ({ titel: 'Redding!', kleur: '#ffffff', extra: [e && e.vast ? 'De keeper pakt hem' : 'Getikt door de keeper'] }),
    paal: (sim, e) => ({ titel: e && e.soort === 'lat' ? 'Lat!' : 'Paal!', kleur: '#ffb3b3', extra: ['Zo dichtbij…'] }),
    muur: () => ({ titel: 'In de muur', kleur: '#ffb3b3', extra: ['Hoger, of eromheen krullen'] }),
    mis: (sim, e) => (sim.kort ? { titel: 'Te zacht', kleur: '#ffb3b3', extra: ['Veeg sneller voor een harder schot'] } : { titel: e && e.y > V.DOEL.h ? 'Over!' : 'Naast!', kleur: '#ffb3b3', extra: [] })
  };
  const uitslagTekst = (sim, e) => TEKST[sim.uitslag](sim, e);
  function uitslag(e) {
    sp.banner = performance.now();
    const t = uitslagTekst(sp.sim, e), erbij = H.uitslag(sp.sim, sp.trap);
    const regel = t.extra.concat(erbij ? [erbij] : [], sp.sim.uitslag === 'goal' ? [sp.kmu + ' km/u'] : []).join(' · ');
    el('banner').innerHTML = `<b style="color:${t.kleur}">${esc(t.titel)}</b>${regel ? `<span>${esc(regel)}</span>` : ''}`;
    el('banner').className = 'aan';
    toonStand();
  }
  function verder(dt) {
    if (sp.fase !== 'vlucht' && sp.fase !== 'uitslag') return;
    sp.tp = Math.min(sp.sim.duur, sp.tp + dt * tempo().snel);
    gebeurtenissen();
    if (sp.banner) sp.fase = 'uitslag';
    if (sp.fase === 'uitslag' && sp.tp >= sp.sim.duur && performance.now() - sp.banner > (sp.sim.mooi ? 2600 : 1900)) volgende();
  }
  function volgende() {
    if (sp.fase !== 'uitslag') return;
    const html = H.na();
    if (html) { sp.fase = 'blad'; blad(html); return; }
    nieuweTrap(H.herhaal());
  }

  // ---------------------------------------------------------------- tekenen
  function teken(nu) {
    const c = sp.cam, E = sp.E, tm = tempo();
    g.setTransform(sp.dpr, 0, 0, sp.dpr, 0, 0);
    g.save();
    if (tm.zoom > 1.001) {
      const p = c.zie(sp.sim.kruis.x, sp.sim.kruis.y, 0), m = [(p[0] + c.w / 2) / 2, (p[1] + c.h * 0.45) / 2];
      g.translate(m[0], m[1]); g.scale(tm.zoom, tm.zoom); g.translate(-m[0], -m[1]);
    }
    if (E.tril > 0) g.translate((Math.random() - 0.5) * 6 * E.tril, (Math.random() - 0.5) * 4 * E.tril);
    g.drawImage(sp.fond, 0, 0, sp.w, sp.h);
    const st = huidig(nu);
    T.scene(g, c, { trap: sp.trap, b: st, k: st.k, j: st.j, bol: E.bol, tril: E.tril * 3, t: nu / 1000 });
    if (sp.sim) spoor();
    g.restore();
    if (sp.voorbeeld) hulplijn();
    if (sp.veeg && sp.fase === 'mik') mikken();
    effecten();
  }
  function huidig(nu) {
    if (sp.sim) { const st = stand(sp.tp); netBol(st); return st; }
    const kp = sp.trap.keeper, z = Math.sin(nu / 600) * 0.12;
    return { x: sp.trap.bal.x, y: V.R, z: sp.trap.bal.z, r: 0, j: 0, k: kp ? [kp.x + z, 0, kp.x + z, V.KEEPER.hoofd] : null };
  }
  /** Het net bolt waar de bal erin vliegt en veert na. */
  function netBol(st) {
    const E = sp.E;
    if (sp.sim.uitslag === 'goal' && !E.bol && st.z > 1.05) { E.bol = { x: st.x, y: Math.max(0.3, st.y), t: sp.tp, a: 0 }; S.net(); }
    if (E.bol) { const u = sp.tp - E.bol.t; E.bol.a = 0.5 * Math.exp(-2.6 * u) * Math.cos(9 * u); }
  }
  /** Een vervagend spoor achter de bal. */
  function spoor() {
    const c = sp.cam, B = sp.sim.beelden, tot = Math.floor(sp.tp * 120), van = Math.max(0, tot - 26);
    g.lineCap = 'round';
    for (let i = van + 1; i <= tot && i < B.length; i++) {
      const a = c.zie(B[i - 1].x, B[i - 1].y, B[i - 1].z), b = c.zie(B[i].x, B[i].y, B[i].z);
      if (a[2] < 0.5 || b[2] < 0.5) continue;
      g.strokeStyle = `rgba(255,255,255,${0.35 * (i - van) / 26})`; g.lineWidth = Math.max(1, c.f * 0.12 / b[2]);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
  }
  function hulplijn() {
    const c = sp.cam;
    g.fillStyle = 'rgba(255,240,160,.85)';
    sp.voorbeeld.forEach((b, i) => {
      if (i % 6) return;
      const p = c.zie(b.x, b.y, b.z);
      if (p[2] > 0.5) { g.beginPath(); g.arc(p[0], p[1], Math.max(1.5, c.f * 0.05 / p[2]), 0, 7); g.fill(); }
    });
  }
  /** De veeg als gloeiende lijn, het vizier waar je op mikt en of er effect op zit. */
  function mikken() {
    const p = sp.veeg.p;
    if (p.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [b, k] of [[14, 'rgba(255,210,63,.25)'], [5, 'rgba(255,255,255,.9)']]) {
      g.strokeStyle = k; g.lineWidth = b; g.beginPath(); g.moveTo(p[0].x, p[0].y); p.forEach(q => g.lineTo(q.x, q.y)); g.stroke();
    }
    const m = mikpunt(), info = V.veeg(p, sp.h), x = m.sx, y = m.sy;
    g.strokeStyle = '#ffd23f'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(x, y, 13, 0, 7);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.moveTo(x + dx * 6, y + dy * 6); g.lineTo(x + dx * 20, y + dy * 20); }
    g.stroke();
    const w = info.geldig ? V.effectUitBoog(info.boog) : 0;
    if (w) { g.font = '800 14px Figtree,system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.fillText(w < 0 ? '↶ effect' : 'effect ↷', x, y - 28); }
  }
  function effecten() {
    const E = sp.E;
    if (E.flits > 0) { g.fillStyle = `rgba(255,255,235,${E.flits * 0.35})`; g.fillRect(0, 0, sp.w, sp.h); }
    for (const v of E.vonk) { g.save(); g.translate(v.x, v.y); g.rotate(v.a); g.fillStyle = v.c; g.globalAlpha = Math.min(1, v.t); g.fillRect(-4, -2.5, 8, 5); g.restore(); }
  }
  function beweeg(dt) {
    const E = sp.E;
    E.flits = Math.max(0, E.flits - dt * 2.5); E.tril = Math.max(0, E.tril - dt * 1.4);
    for (const v of E.vonk) { v.t -= dt; v.x += v.vx * dt; v.y += v.vy * dt; v.a += dt * 5; v.vx *= 0.99; }
    E.vonk = E.vonk.filter(v => v.t > 0 && v.y < sp.h + 20);
  }
  function lus(nu, r) {
    if (!sp || !sp.aan || r !== ronde) return;
    const dt = Math.min(0.05, (nu - vorig) / 1000 || 0); vorig = nu;
    if (!sp.pauze) { verder(dt); beweeg(dt); voorbeeld(); }
    teken(nu);
    requestAnimationFrame(t => lus(t, r));
  }

  root.VrijeTrapSpel = { start, stop, pauze, nieuweTrap, blad, staat: () => sp, toonStand };
})(typeof window !== 'undefined' ? window : globalThis);
