// Arcadeduel: drie snelle spellen tegen elkaar (IJshockey, Blokkenduel, Python-duel). Menu, rondes, tekenen en verbinding.
// De rondestand (wie heeft hoeveel punten) loopt via W2Duo: de host houdt hem bij. Het bewegen zelf gaat met losse berichten:
//  - IJshockey: de telefoon van wie de puck op zijn helft heeft rekent hem uit en geeft hem door bij de middenlijn. Zo voelt je eigen slag altijd direct.
//  - Blokkenduel: ieder rekent zijn eigen put uit en stuurt grijze rijen en een klein plaatje.
//  - Python-duel: de host rekent beide slangen uit, de ander stuurt alleen zijn richting.
(function () {
  'use strict';
  const HK = window.W2DuelHockey, PY = window.W2DuelPython, BL = window.W2DuelBlokken, H = window.W2Spel, esc = H.esc;
  const app = document.getElementById('app'), $ = id => document.getElementById(id), KEY = 'w2-duel', NETKEY = 'w2-duel-net';
  const SPEL = {
    hockey: { e: '🏒', naam: 'IJshockey', kort: 'Schuif de puck in het doel van de ander', doel: 5, wat: 'doelpunten', een: true,
      uitleg: ['Sleep je stok met je vinger. Je blijft op je eigen helft.', 'Wie het eerst 5 doelpunten maakt, wint.', 'Samen op één telefoon: leg hem plat, ieder aan een kant.'] },
    blokken: { e: '🧱', naam: 'Blokkenduel', kort: 'Volle rijen sturen grijze rijen naar de ander', doel: 2, wat: 'rondes', een: false,
      uitleg: ['Ieder speelt Blokkenval in zijn eigen put.', 'Twee rijen tegelijk stuurt 1 grijze rij naar de ander, drie rijen 2 en vier rijen 4.', 'De rode balk naast je put laat zien wat er aankomt. Maak snel zelf rijen, dan streep je het weg.', 'Zit je put vol, dan is de ronde voor de ander. Wie er 2 wint, wint het duel.'] },
    python: { e: '🐍', naam: 'Python-duel', kort: 'Twee slangen in één veld: snijd de ander af', doel: 3, wat: 'rondes', een: true,
      uitleg: ['Veeg om te sturen.', 'Raak je de rand, jezelf of de ander, dan is de ronde voor de ander.', 'Appels maken je langer: meer muur om de ander mee in te sluiten.', 'Wie er 3 wint, wint het duel. Samen op één telefoon: ieder veegt op zijn eigen helft van het scherm.'] }
  };
  const NIV = { makkelijk: 'Makkelijk', normaal: 'Normaal', sterk: 'Sterk' }, KL = ['#47c8ff', '#ff7a6b'];
  const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const O = H.lees(KEY, { spel: 'hockey', niveau: 'normaal', geluid: true, tril: true }), bewaar = () => H.bewaar(KEY, O);
  if (!SPEL[O.spel]) O.spel = 'hockey';
  const tone = H.toon({ aan: () => O.geluid, vol: 0.1, aanzet: 0.003 }), buzz = H.tril(() => O.tril);

  // R = de ronde: { spel, stand: cpu | samen | net, id, namen, score, ronde, fase: 'speel' | 'tussen' | 'uit', winnaar, laatste }
  let R = null, L = null, view = 'thuis', blad = '', raf = 0, vorigT = 0, wacht = 0, gemeld = '', c = null, cv = null, W = 0, HH = 0;
  // L = wat er nu beweegt in deze ronde (alleen op deze telefoon)
  const mij = () => (R && R.stand === 'net' ? D.ik() : 0), draai = () => R.stand === 'net' && D.ik() === 1;
  const zaad = () => 1 + Math.floor(Math.random() * 1e9);

  // ---------------------------------------------------------------- rondes (één rekenaar: deze telefoon, of de host)
  const nieuwR = (stand, namen) => ({ spel: O.spel, stand, id: 'd' + Date.now().toString(36), namen, score: [0, 0], ronde: 1, fase: 'speel', winnaar: null, laatste: null, zaad: zaad(), begin: 0 });
  /** Punt voor wie (0 of 1, 2 = niemand). Geeft false als deze ronde al klaar was. */
  function punt(r, ronde, wie) {
    if (r.fase !== 'speel' || r.ronde !== ronde) return false;
    r.laatste = wie; if (wie < 2) { r.score[wie]++; r.begin = 1 - wie; }
    r.fase = wie < 2 && r.score[wie] >= SPEL[r.spel].doel ? 'uit' : 'tussen'; if (r.fase === 'uit') r.winnaar = wie;
    return true;
  }
  const volgende = r => { r.ronde++; r.fase = 'speel'; r.zaad = zaad(); };
  const D = window.W2Duo('duel', {
    sleutel: NETKEY, bezig: s => !!s.R && s.R.fase !== 'uit',
    nieuw: namen => ({ R: nieuwR('net', namen) }),
    actie(s, p, a) { return a.k === 'punt' && (a.wie === 0 || a.wie === 1 || a.wie === 2) ? punt(s.R, a.r, a.wie) : false; },
    stand(s) {
      if (view === 'thuis') return;
      const oud = R; R = JSON.parse(JSON.stringify(s.R));
      if (view !== 'spel' || !oud || oud.id !== R.id) { blad = ''; open(); return; }
      if (oud.ronde !== R.ronde) beginRonde(); else if (oud.fase !== R.fase) naPunt();
      hud();
    },
    ander(s, m) { if (R && L && m && m.r === R.ronde) bericht(m); },
    teken() { if (view === 'lobby') lobby(); else if (view === 'spel') hud(); }
  });
  /** Een punt melden: op deze telefoon meteen, met twee telefoons via de host. */
  function meld(wie) {
    if (L.klaar) return; L.klaar = true;
    if (R.stand === 'net') { D.doe({ k: 'punt', r: R.ronde, wie }); return; }
    punt(R, R.ronde, wie); naPunt(); hud();
  }
  function naPunt() {
    if (R.fase === 'speel') return;
    L.klaar = true; const w = R.laatste, goed = R.stand === 'samen' || w === mij();
    if (w === 2) tone(220, 0.25, 'triangle'); else [523, 659, 784].forEach((f, i) => tone(goed ? f : f * 0.6, 0.18, 'triangle', 0.12, i * 0.1));
    buzz(goed ? [30, 40, 30] : 80);
    if (R.fase === 'uit') { einde(); return; }
    clearTimeout(wacht);
    wacht = setTimeout(() => {
      if (view !== 'spel' || !R || R.fase !== 'tussen') return;
      if (R.stand !== 'net') { volgende(R); beginRonde(); hud(); } else if (D.ik() === 0 && D.stand) { volgende(D.stand.R); R = JSON.parse(JSON.stringify(D.stand.R)); D.deel(); beginRonde(); hud(); }
    }, 1900);
  }
  function einde() {
    if (gemeld !== R.id) {
      gemeld = R.id;
      if (R.stand !== 'samen' && window.W2Potje) W2Potje.klaar('duel', R.winnaar === mij() ? 'w' : 'v', { moeilijk: R.stand === 'cpu' && O.niveau === 'sterk', id: R.id });
    }
    setTimeout(() => { if (view === 'spel' && R && R.fase === 'uit') { blad = 'einde'; toonBlad(); } }, 900);
  }

  // ---------------------------------------------------------------- een ronde klaarzetten
  function beginRonde() {
    L = { start: performance.now() + 2600, tel: 4, t: 0, klaar: R.fase !== 'speel', stuurT: 0, laatst: performance.now() };
    if (R.spel === 'hockey') Object.assign(L, { S: HK.nieuw(R.begin), baas: R.begin === 1 ? 1 : 0, nr: 0, doel: [null, null], ander: null, vonk: [] });
    else if (R.spel === 'python') Object.assign(L, { S: PY.nieuw(R.zaad), stapT: 0, beeld: null });
    else Object.assign(L, { S: BL.nieuw(R.zaad), Z: R.stand === 'cpu' ? BL.nieuw(R.zaad) : null, C: { t: 0 }, tikT: 0, ziet: '', zietstraf: 0, stuurde: '', strafIn: 0 });
    inv = leegInv();
  }
  const leegInv = () => ({ l: false, r: false, u: false, d: false, a: false, b: false, druk: {} });
  let inv = leegInv();

  // ---------------------------------------------------------------- losse berichten van de ander
  function bericht(m) {
    L.laatst = performance.now();
    if (R.spel === 'hockey' && Array.isArray(m.m)) {
      L.ander = [+m.m[0], +m.m[1]];
      if (Array.isArray(m.p) && m.n >= L.nr) {
        L.nr = m.n; L.baas = m.b === 1 ? 1 : 0; const q = L.S.puck; [q.x, q.y, q.vx, q.vy] = m.p.map(Number);
      }
    } else if (R.spel === 'blokken') {
      if (m.s > 0) L.S.straf += Math.min(8, m.s | 0);
      if (typeof m.b === 'string') { L.ziet = m.b; L.zietstraf = +m.w || 0; }
    } else if (R.spel === 'python') {
      if (m.d && D.ik() === 0) PY.stuur(L.S, 1, m.d);
      if (m.g && D.ik() === 1) { L.beeld = PY.uitpak(m.g); if (L.beeld.ev.includes('eet')) sEet(); }
    }
  }
  const sEet = () => tone(700, 0.07, 'square', 0.05, 0, 1100);

  // ---------------------------------------------------------------- elke tik
  function tikHockey(dt, t) {
    const S = L.S, ik = mij(), net = R.stand === 'net';
    for (const p of [0, 1]) if (L.doel[p]) {
      // de stok glijdt snel naar je vinger; niet springen, dan vliegt de puck niet door de stok heen
      const k = S.stok[p], dx = L.doel[p][0] - k.x, dy = L.doel[p][1] - k.y, l = Math.sqrt(dx * dx + dy * dy), m = Math.min(l, 1100 * dt); if (l > 0.01) HK.schuif(S, p, k.x + dx / l * m, k.y + dy / l * m, dt); else HK.schuif(S, p, k.x, k.y, dt);
    } else HK.schuif(S, p, S.stok[p].x, S.stok[p].y, dt);
    if (R.stand === 'cpu') HK.computerStap(S, O.niveau, t / 1000, dt);
    if (net && L.ander) { const k = S.stok[1 - ik], f = Math.min(1, dt * 18); HK.schuif(S, 1 - ik, k.x + (L.ander[0] - k.x) * f, k.y + (L.ander[1] - k.y) * f, dt); }
    const u = HK.stap(S, dt);
    if (S.ev.includes('tik')) { tone(520, 0.05, 'square', 0.07); if (net ? L.baas === ik : true) buzz(12); L.vonk.push({ x: S.puck.x, y: S.puck.y, t: 1 }); } else if (S.ev.includes('wand')) tone(240, 0.04, 'triangle', 0.07);
    if (!net) { if (u >= 0) meld(u); return; }
    if (L.baas === ik) {
      if (u >= 0) { meld(u); return; }
      if (HK.helft(S.puck.y) !== ik) { L.baas = 1 - ik; L.nr++; stuurHockey(true); }   // over de middenlijn: nu rekent de ander
    } else {
      if (u >= 0) { const q = S.puck; q.x = Math.max(HK.PUCK, Math.min(HK.B - HK.PUCK, q.x)); q.y = u === 0 ? -HK.PUCK : HK.H + HK.PUCK; q.vx = q.vy = 0; }   // de ander beslist of het een doelpunt is
      // al even niets gehoord terwijl er wel verbinding is: de host pakt de puck terug
      if (ik === 0 && t - L.laatst > 4000) { L.nr += 10; L.baas = 0; Object.assign(S, { puck: HK.nieuw(0).puck }); L.laatst = t; }
    }
    if ((L.stuurT += dt) > 0.05) { L.stuurT = 0; stuurHockey(L.baas === ik); }
  }
  function stuurHockey(metPuck) {
    const k = L.S.stok[mij()], q = L.S.puck, r1 = v => Math.round(v * 10) / 10, m = { r: R.ronde, m: [r1(k.x), r1(k.y)] };
    if (metPuck) { m.p = [r1(q.x), r1(q.y), r1(q.vx), r1(q.vy)]; m.n = L.nr; m.b = L.baas; }
    D.los(m);
  }
  function tikPython(dt) {
    if (R.stand === 'net' && D.ik() === 1) return;
    const S = L.S; if (S.uit !== null) return;
    L.stapT += dt * 1000; if (L.stapT < PY.tempo(S)) return; L.stapT = 0;
    if (R.stand === 'cpu') PY.computer(S, 1, O.niveau);
    PY.stap(S); if (S.ev.includes('eet')) sEet();
    if (R.stand === 'net') D.los({ r: R.ronde, g: PY.pak(S) });
    if (S.uit !== null) meld(S.uit);
  }
  function tikBlokken(dt) {
    const S = L.S, net = R.stand === 'net'; L.tikT += Math.min(dt, 0.1) * 60;
    while (L.tikT >= 1 && !L.klaar) {
      L.tikT--; const weg = BL.stap(S, inv); inv.druk = {}; if (S.ev.length) geluidBlok(S.ev);
      if (net) { if (weg) D.los({ r: R.ronde, s: weg }); } else { L.Z.straf += weg; S.straf += BL.computerStap(L.Z, L.C, O.niveau); }
      if (S.over) { L.S.uit = true; meld(1 - mij()); } else if (L.Z && L.Z.over) meld(0);
    }
    if (net && (L.stuurT += dt) > 0.25) { L.stuurT = 0; const b = BL.pak(S), k = b + S.straf; if (k !== L.stuurde) { L.stuurde = k; D.los({ r: R.ronde, b, w: S.straf }); } }
  }
  function geluidBlok(ev) { if (ev.includes('bonus')) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.06, i * 0.06)); else if (ev.includes('lijn')) tone(660, 0.12, 'square', 0.06, 0, 990); else if (ev.includes('straf')) { tone(120, 0.2, 'sawtooth', 0.08); buzz(40); } else if (ev.includes('tik')) tone(180, 0.04, 'triangle', 0.08); }
  const TIK = { hockey: tikHockey, python: tikPython, blokken: tikBlokken };
  function lus(t) {
    raf = requestAnimationFrame(lus); if (!R || !L || view !== 'spel') return;
    const dt = Math.min(0.05, (t - vorigT) / 1000); vorigT = t;
    const los = R.stand === 'net' && !D.verbonden(), stil = los || (blad && blad !== 'einde' && R.stand !== 'net');
    if (stil) { L.start += dt * 1000; L.laatst = t; } else if (t >= L.start && !L.klaar) TIK[R.spel](dt, t);
    aftellen(t); teken(t);
  }
  /** 3, 2, 1 in beeld, met een tikje. */
  function aftellen(t) {
    const n = L.klaar ? 0 : Math.ceil((L.start - t) / 800); if (n === L.tel) return; L.tel = n;
    if (n > 0 && n <= 3) tone(440, 0.09, 'square', 0.06); else if (n === 0 && !L.klaar) tone(880, 0.2, 'square', 0.06);
    hud();
  }

  // ---------------------------------------------------------------- tekenen
  function maat() { cv = $('cv'); if (!cv) return; const dpr = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; HH = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr); c = cv.getContext('2d'); c.scale(dpr, dpr); }
  const veld = (b, h) => { const s = Math.min(W / b, HH / h); return { s, x: (W - b * s) / 2, y: (HH - h * s) / 2 }; };
  /** Van scherm naar veld; speler 1 op een eigen telefoon ziet het veld omgedraaid, zodat je altijd onderaan speelt. */
  function naarVeld(e, b, h) { const r = cv.getBoundingClientRect(), v = veld(b, h), x = (e.clientX - r.left - v.x) / v.s, y = (e.clientY - r.top - v.y) / v.s; return draai() ? [b - x, h - y] : [x, y]; }
  function zetVeld(b, h) { const v = veld(b, h); c.translate(v.x, v.y); c.scale(v.s, v.s); if (draai()) { c.translate(b, h); c.rotate(Math.PI); } }
  const rond = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function tekenHockey() {
    const S = L.S, B = HK.B, h = HK.H; zetVeld(B, h);
    c.fillStyle = '#101a3a'; c.beginPath(); c.roundRect(0, 0, B, h, 14); c.fill();
    c.fillStyle = 'rgba(71,200,255,.07)'; c.fillRect(0, h / 2, B, h / 2); c.fillStyle = 'rgba(255,122,107,.07)'; c.fillRect(0, 0, B, h / 2);
    c.lineWidth = 2; c.strokeStyle = '#ffffff40'; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(B, h / 2); c.moveTo(B / 2 + 30, h / 2); c.arc(B / 2, h / 2, 30, 0, 7); c.stroke();
    [[h, KL[0], Math.PI], [0, KL[1], 0]].forEach(([y, k, a]) => { c.strokeStyle = k + '66'; c.beginPath(); c.arc(B / 2, y, HK.DOEL / 2, a, a + Math.PI); c.stroke(); });
    c.strokeStyle = '#8fa6ff'; c.lineWidth = 3; c.beginPath(); c.roundRect(1.5, 1.5, B - 3, h - 3, 13); c.stroke();
    c.lineWidth = 6; [[h - 1, KL[0]], [1, KL[1]]].forEach(([y, k]) => { c.strokeStyle = k; c.beginPath(); c.moveTo(B / 2 - HK.DOEL / 2, y); c.lineTo(B / 2 + HK.DOEL / 2, y); c.stroke(); });
    L.vonk = L.vonk.filter(v => (v.t -= 0.06) > 0); for (const v of L.vonk) { c.strokeStyle = `rgba(255,255,255,${v.t * 0.6})`; c.lineWidth = 2; c.beginPath(); c.arc(v.x, v.y, HK.PUCK + (1 - v.t) * 20, 0, 7); c.stroke(); }
    S.stok.forEach((k, p) => { rond(k.x, k.y + 1.5, HK.STOK, '#0006'); rond(k.x, k.y, HK.STOK, KL[p]); rond(k.x, k.y, HK.STOK * 0.72, '#0004'); rond(k.x, k.y, HK.STOK * 0.45, KL[p]); });
    rond(S.puck.x, S.puck.y + 1.5, HK.PUCK, '#0007'); rond(S.puck.x, S.puck.y, HK.PUCK, '#ffd23f'); rond(S.puck.x, S.puck.y, HK.PUCK * 0.6, '#f0b400');
  }
  function tekenPython() {
    const S = L.beeld || L.S, B = PY.B, h = PY.H; zetVeld(B, h);
    c.fillStyle = '#0b1424'; c.fillRect(0, 0, B, h); c.fillStyle = '#101c31'; for (let y = 0; y < h; y++) for (let x = y % 2; x < B; x += 2) c.fillRect(x, y, 1, 1);
    c.strokeStyle = '#8fa6ff'; c.lineWidth = 0.2; c.strokeRect(0.1, 0.1, B - 0.2, h - 0.2);
    for (const a of S.appels) { rond(a[0] + 0.5, a[1] + 0.55, 0.38, '#ff3b5b'); rond(a[0] + 0.4, a[1] + 0.42, 0.1, '#ffd0d8'); }
    S.slang.forEach((l, p) => {
      c.lineCap = c.lineJoin = 'round'; c.lineWidth = 0.78; c.strokeStyle = KL[p]; c.beginPath(); l.forEach((q, i) => (i ? c.lineTo(q[0] + 0.5, q[1] + 0.5) : c.moveTo(q[0] + 0.5, q[1] + 0.5))); c.stroke();
      const k = l[0]; rond(k[0] + 0.5, k[1] + 0.5, 0.5, '#fff'); rond(k[0] + 0.5, k[1] + 0.5, 0.36, KL[p]);
    });
  }
  function put(b, x, y, z, kant) {   // een klein bord als tekst (200 tekens)
    c.fillStyle = '#10101e'; c.fillRect(x, y, z * 10, z * 20); c.strokeStyle = kant; c.lineWidth = 2; c.strokeRect(x - 1, y - 1, z * 10 + 2, z * 20 + 2);
    for (let i = 0; i < b.length; i++) if (b[i] !== '.') { c.fillStyle = BL.spel._kleur(b[i]); c.fillRect(x + (i % 10) * z, y + Math.floor(i / 10) * z, z - 0.5, z - 0.5); }
  }
  const strafBalk = (n, x, y, z, br) => { c.fillStyle = '#ffffff14'; c.fillRect(x, y, br, z * 20); if (n) { c.fillStyle = '#ff3b5b'; const m = Math.min(20, n); c.fillRect(x, y + (20 - m) * z, br, m * z); } };
  let doek = null;
  function tekenBlokken() {
    // links jouw put, rechts het volgende blok en klein de put van de ander
    const S = L.S, sp = BL.spel, pb = sp.b - 44, z = pb / 10, klein = Math.max(6, Math.min(10, W * 0.022)), rechts = klein * 10 + 22, s = Math.min((W - rechts - 14) / pb, HH / sp.h), x0 = 12, y0 = (HH - sp.h * s) / 2;
    if (!doek) { doek = document.createElement('canvas'); doek.width = sp.b; doek.height = sp.h; }
    sp.teken(doek.getContext('2d'), S); c.imageSmoothingEnabled = false; c.drawImage(doek, 0, 0, pb, sp.h, x0, y0, pb * s, sp.h * s); c.strokeStyle = KL[mij()]; c.lineWidth = 2; c.strokeRect(x0 - 1, y0 - 1, pb * s + 2, sp.h * s + 2);
    strafBalk(S.straf, 2, y0, z * s, 7);
    const b = L.Z ? BL.pak(L.Z) : L.ziet, x1 = x0 + pb * s + 18, v = klein * 10 / 40, y1 = y0 + 40 * v + 44; c.drawImage(doek, pb + 4, 0, 40, 40, x1, y0, 40 * v, 40 * v);
    c.fillStyle = KL[1 - mij()]; c.font = '700 13px Figtree,system-ui,sans-serif'; c.textAlign = 'left'; c.fillText(String(R.namen[1 - mij()]).slice(0, 12), x1, y1 - 9);
    put(b, x1, y1, klein, KL[1 - mij()]); strafBalk(L.Z ? L.Z.straf : L.zietstraf, x1 - 9, y1, klein, 5);
  }
  const TEKEN = { hockey: tekenHockey, python: tekenPython, blokken: tekenBlokken };
  function teken() { if (!c) return; c.clearRect(0, 0, W, HH); c.save(); TEKEN[R.spel](); c.restore(); }

  // ---------------------------------------------------------------- schermen
  const seg = (k, l) => `<div class="seg">${l.map(([w, t]) => `<button data-a="zet" data-k="${k}" data-w="${w}" class="${O[k] === w ? 'aan' : ''}">${t}</button>`).join('')}</div>`;
  function thuis() {
    stop(); view = 'thuis'; R = null; const sp = SPEL[O.spel];
    app.innerHTML = `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Terug</button></div><h1>Arcadeduel</h1><p class="muted">De duelkasten uit de Arcadehal: kort, snel en tegen elkaar.</p>
      <div class="keuze">${Object.entries(SPEL).map(([k, x]) => `<button data-a="zet" data-k="spel" data-w="${k}" class="${O.spel === k ? 'aan' : ''}" aria-pressed="${O.spel === k}"><span class="em">${x.e}</span><span><b>${x.naam}</b><small>${x.kort}</small></span></button>`).join('')}</div>
      <button class="btn" data-a="lobby">📱📱 Met twee telefoons</button>
      ${sp.een ? '<button class="btn quiet" data-a="samen">🤝 Samen op één telefoon</button>' : ''}
      <button class="btn quiet" data-a="cpu">🤖 Tegen de computer</button>
      <div><div class="lab">Computer</div>${seg('niveau', Object.entries(NIV))}</div>
      <button class="btn quiet" data-a="uitleg">Zo werkt ${sp.naam}</button></div><div id="blad"></div>`;
    toonBlad();
  }
  function lobby() {
    const t = document.activeElement; if (t && t.id === 'ng-name' && D.net.status === 'idle') return;
    app.innerHTML = `<div class="wrap"><div><button class="back" data-a="thuis">${TERUG} Arcadeduel</button></div><h2>Met twee telefoons</h2>${D.net.lobbyHTML(SPEL[O.spel].naam)}</div>`;
  }
  function naarLobby() {
    // een duel dat nog liep, maar in een ander spel: dan begint er een nieuw
    try { const s = D.net.load(); if (s && s.R && s.R.spel !== O.spel) localStorage.removeItem(NETKEY); } catch (e) { /* kapotte opslag: niet erg */ }
    view = 'lobby'; lobby();
  }
  function open() {
    view = 'spel'; clearTimeout(wacht);
    app.innerHTML = `<div class="spel"><div class="boven"><div class="sp" id="sp0"></div><div class="sp" id="sp1"></div><button class="kn" data-a="menu" aria-label="Menu">☰</button></div>
      <div class="podium"><canvas id="cv" data-spel="${R.spel}"></canvas><div class="over" id="over"></div></div>
      ${R.spel === 'blokken' ? '<div class="tast">' + [['l', '◀', 'links'], ['r', '▶', 'rechts'], ['a', '⟳', 'draai'], ['d', '▼', 'sneller'], ['b', '⤓', 'val']].map(([k, t, n]) => `<button data-t="${k}" aria-label="${n}">${t}<small>${n}</small></button>`).join('') + '</div>' : ''}</div><div id="blad"></div>`;
    maat(); beginRonde(); vingers(); hud(); toonBlad(); if (window.W2) W2.awake(true);
    cancelAnimationFrame(raf); vorigT = performance.now(); raf = requestAnimationFrame(lus); if (R.fase !== 'speel') naPunt();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; clearTimeout(wacht); L = null; c = null; if (window.W2) W2.awake(false); }
  const start = (stand, namen) => { blad = ''; R = nieuwR(stand, namen); open(); };
  const naam = p => (R.stand !== 'samen' && p === mij() ? 'Jij' : R.namen[p]);
  function hud() {
    if (view !== 'spel' || !R || !L) return;
    // jij staat altijd links
    [mij(), 1 - mij()].forEach((p, i) => { const el = $('sp' + i); if (el) { el.style.setProperty('--k', KL[p]); el.innerHTML = `<b>${esc(naam(p))}</b><i>${R.score[p]}</i>`; } });
    const o = $('over'); if (!o) return; const los = R.stand === 'net' && !D.verbonden();
    let h = '';
    if (los) h = `<span>De verbinding met ${esc(D.ander())} is weg. Het duel wacht.</span><button class="btn" data-a="opnieuwnet">Opnieuw verbinden</button>`;
    else if (R.fase === 'tussen' || R.fase === 'uit') h = R.laatste === 2 ? '<b>Gelijk!</b><span>Allebei tegelijk, deze ronde telt niet</span>' : `<b style="color:${KL[R.laatste]}">${R.stand !== 'samen' && R.laatste === mij() ? 'Punt voor jou!' : 'Punt voor ' + esc(R.namen[R.laatste])}</b>`;
    else if (L.tel > 3) h = `<span>${SPEL[R.spel].e} ${SPEL[R.spel].naam}</span><span>Wie het eerst ${SPEL[R.spel].doel} ${SPEL[R.spel].wat} heeft</span>`;
    else if (L.tel > 0) h = `<b>${L.tel}</b>${R.ronde === 1 && R.stand !== 'samen' ? `<span>Jij bent ${mij() ? 'rood' : 'blauw'}${R.spel === 'blokken' ? '' : ' en speelt onderaan'}</span>` : ''}`;
    if (o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = h; }
  }
  function toonBlad() {
    const b = $('blad'); if (!b) return; if (!blad) { b.innerHTML = ''; return; }
    const sp = SPEL[R ? R.spel : O.spel], net = R && R.stand === 'net'; let h;
    if (blad === 'uitleg') h = `<h2>${sp.e} ${sp.naam}</h2><ul>${sp.uitleg.map(x => `<li>${x}</li>`).join('')}</ul><button class="btn" data-a="dicht">Oké</button>`;
    else if (blad === 'menu') h = `<h2>Menu</h2>${net ? '<p class="muted small">Het duel loopt door terwijl dit open staat.</p>' : ''}<button class="btn" data-a="dicht">Verder spelen</button><button class="btn quiet" data-a="geluid">${O.geluid ? '🔊 Geluid staat aan' : '🔇 Geluid staat uit'}</button><button class="btn quiet" data-a="uitleg">Zo werkt het</button><button class="btn quiet" data-a="${net ? 'netweg' : 'thuis'}">${net ? 'Verbinding verbreken en stoppen' : 'Stoppen'}</button>`;
    else { const w = R.winnaar, wij = R.stand !== 'samen' && w === mij(); h = `<div style="font-size:46px;text-align:center;line-height:1">${wij || R.stand === 'samen' ? '🏆' : sp.e}</div><h2 style="text-align:center">${wij ? 'Jij wint!' : esc(R.namen[w]) + ' wint'}</h2><p class="muted" style="text-align:center">${sp.naam}: ${R.score[mij()]} – ${R.score[1 - mij()]}</p><div class="btnrow"><button class="btn quiet" data-a="${net ? 'netweg' : 'thuis'}">Stoppen</button><button class="btn" data-a="weer">Nog een keer</button></div>`; }
    b.innerHTML = `<div class="scrim"><div class="sheet">${h}</div></div>`;
  }

  // ---------------------------------------------------------------- vingers en toetsen
  function druk(k, aan) { if (aan && !inv[k]) inv.druk[k] = true; inv[k] = aan; }
  /** Python: welke slang stuur je met deze vinger, en welke kant is dat in het veld (omgedraaid bij speler 1 op eigen telefoon)? */
  function stuur(k, p) {
    if (!L || L.klaar || !k) return; if (draai()) k = { l: 'r', r: 'l', u: 'd', d: 'u' }[k];
    if (R.stand === 'net' && D.ik() === 1) D.los({ r: R.ronde, d: k }); else PY.stuur(L.S, p, k);
  }
  function vingers() {
    const veeg = new Map(), pod = cv.parentElement;
    const hockey = (id, e) => { const q = naarVeld(e, HK.B, HK.H); if (!veeg.has(id)) veeg.set(id, { p: R.stand === 'samen' ? HK.helft(q[1]) : mij() }); const v = veeg.get(id); L.doel[v.p] = [q[0], q[1] - (v.p === 0 ? 6 : -6)]; };
    pod.addEventListener('pointerdown', e => {
      if (!L || e.target.closest('button')) return; try { pod.setPointerCapture(e.pointerId); } catch (x) { /* kan niet: dan zonder */ }
      if (R.spel === 'hockey') { hockey(e.pointerId, e); return; }
      const r = cv.getBoundingClientRect(); veeg.set(e.pointerId, { x: e.clientX, y: e.clientY, p: R.stand === 'samen' && e.clientY < r.top + r.height / 2 ? 1 : R.stand === 'samen' ? 0 : mij() });
    });
    pod.addEventListener('pointermove', e => {
      const v = veeg.get(e.pointerId); if (!v || !L) return; if (R.spel === 'hockey') { hockey(e.pointerId, e); return; }
      const dx = e.clientX - v.x, dy = e.clientY - v.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; v.x = e.clientX; v.y = e.clientY;
      const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); if (R.spel === 'python') stuur(k, v.p);
    });
    const los = e => { const v = veeg.get(e.pointerId); veeg.delete(e.pointerId); if (v && L && R.spel === 'hockey') L.doel[v.p] = null; }; pod.addEventListener('pointerup', los); pod.addEventListener('pointercancel', los);
    app.querySelectorAll('[data-t]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* kan niet: dan zonder */ } b.classList.add('in'); druk(b.dataset.t, true); });
      const op = () => { b.classList.remove('in'); druk(b.dataset.t, false); }; b.addEventListener('pointerup', op); b.addEventListener('pointercancel', op);
    });
    app.querySelector('.spel').addEventListener('contextmenu', e => e.preventDefault());
  }
  const TOETS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }, TOETS2 = { a: 'l', d: 'r', w: 'u', s: 'd' };
  document.addEventListener('keydown', e => {
    if (view !== 'spel' || !R || !L || e.repeat && R.spel !== 'blokken') return; const k = TOETS[e.key], k2 = TOETS2[e.key.toLowerCase()];
    if (R.spel === 'python') { if (k) stuur(k, mij()); else if (k2) stuur(k2, R.stand === 'samen' ? 1 : mij()); else return; } else if (R.spel === 'blokken') { if (e.repeat) { e.preventDefault(); return; } if (k === 'u') inv.druk.a = true; else if (e.key === ' ') inv.druk.b = true; else if (k) druk(k, true); else return; } else return;
    e.preventDefault();
  });
  document.addEventListener('keyup', e => { const k = TOETS[e.key]; if (k && k !== 'u') druk(k, false); });

  const KNOP = {
    exit() { W2.terug('../index.html#spellen'); }, thuis() { blad = ''; D.weg(); thuis(); }, lobby() { naarLobby(); },
    cpu() { start('cpu', [D.net.name() || 'Jij', 'Computer']); }, samen() { start('samen', ['Blauw', 'Rood']); },
    zet(b) { O[b.dataset.k] = b.dataset.w; bewaar(); const y = document.scrollingElement.scrollTop; thuis(); document.scrollingElement.scrollTop = y; },
    menu() { blad = 'menu'; toonBlad(); }, uitleg() { blad = 'uitleg'; toonBlad(); }, dicht() { blad = ''; toonBlad(); }, geluid() { O.geluid = !O.geluid; bewaar(); toonBlad(); },
    netweg() { blad = ''; D.weg(); thuis(); }, opnieuwnet() { D.net.reconnect(); },
    weer() { blad = ''; toonBlad(); if (R.stand === 'net') D.opnieuw(); else { const n = R.namen, s = R.stand; start(s, n); } }
  };
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (D.net.handleClick(b)) return; const f = Object.prototype.hasOwnProperty.call(KNOP, b.dataset.a) && KNOP[b.dataset.a]; if (f) f(b); });
  app.addEventListener('input', e => { D.net.handleInput(e); });
  addEventListener('resize', () => { if (view === 'spel') maat(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && view === 'spel' && R && R.stand !== 'net' && R.fase === 'speel' && !blad) { blad = 'menu'; toonBlad(); } });

  // Uit de Arcadehal (of een tafel in een kamer): meteen het goede spel, en de lobby verbindt vanzelf. Anders: #hockey, #blokken of #python kiest alvast.
  const kaartje = window.W2 && W2.net && W2.net.lobbyTicket && W2.net.lobbyTicket(), wens = (kaartje && kaartje.kies) || location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(SPEL, wens)) { O.spel = wens; bewaar(); }
  if (kaartje || D.net.status === 'connected') naarLobby(); else thuis();
  window.__duel = { R: () => R, L: () => L, D };
})();
