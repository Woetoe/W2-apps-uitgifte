// schuiver: het script van de pagina (stond eerder in index.html).
(function () {
  'use strict';
  const S = window.W2Schuiver, T = window.W2Beeld3D, $ = id => document.getElementById(id);
  const KEY = 'w2-schuiver';
  const van = new URLSearchParams(location.search).get('van');
  let s = null;
  $('terug').onclick = () => { bewaar(); W2.terug(van === 'kasteel' ? '../kasteel/index.html#taverne' : '../index.html#spellen'); };
  window.__w2back = () => { if (sluitBlad()) return true; bewaar(); return false; };
  window.__schuiver = { klaar: false };

  let instel = {};
  try { instel = JSON.parse(localStorage.getItem(KEY + '-instel') || '{}') || {}; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }
  const bewaarInstel = () => { try { localStorage.setItem(KEY + '-instel', JSON.stringify(instel)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
  function bewaar() { if (!s) return; try { localStorage.setItem(KEY, JSON.stringify(S.bewaar(s))); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } }
  const heeftSpeler = () => { try { const p = JSON.parse(localStorage.getItem('w2-speler') || 'null'); return !!(p && String(p.naam || '').trim().length >= 2); } catch (e) { return false; } };

  // ------------------------------------------------------------------ geluid (zelf gemaakt, niets van buiten)
  // Munt op munt of op metaal: een paar 'onzuivere' boventonen die snel wegsterven, plus een heel kort tikje ruis.
  // Hoe harder de klap, hoe luider en voller. Fiches klinken als plastic: lager en korter.
  let AC = null, uit = null, ruis = null, stemmen = 0;
  const geluidAan = () => instel.geluid !== false;
  function ac() {
    if (!geluidAan()) return null;
    try {
      if (!AC) {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        uit = AC.createDynamicsCompressor(); uit.threshold.value = -16; uit.ratio.value = 6; uit.connect(AC.destination);
        ruis = AC.createBuffer(1, AC.sampleRate * 0.08, AC.sampleRate);
        const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      }
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function klank(f, delen, duur, vol, kort) {
    const a = ac(); if (!a || stemmen > 26) return;
    const t = a.currentTime + 0.002, g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    g.connect(uit); stemmen++;
    for (const [r, v] of delen) {
      const o = a.createOscillator(), og = a.createGain();
      o.type = 'sine'; o.frequency.value = f * r; og.gain.value = v;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + duur * (v > .5 ? 1 : .6) + 0.02);
    }
    if (kort) {
      const n = a.createBufferSource(), ng = a.createGain(), hp = a.createBiquadFilter();
      n.buffer = ruis; hp.type = 'highpass'; hp.frequency.value = kort; ng.gain.value = vol * 0.9;
      n.connect(hp); hp.connect(ng); ng.connect(uit); n.start(t); n.stop(t + 0.05);
    }
    setTimeout(() => { stemmen--; }, duur * 1000 + 60);
  }
  const METAAL = [[1, 1], [2.32, .55], [4.25, .32], [6.63, .18]];
  const PLASTIC = [[1, 1], [1.9, .35]];
  let klankT = 0, klankN = 0;
  /** Een botsing uit de natuurkunde laten horen (alleen de hardste paar per moment). */
  function botsGeluid(e) {
    const nu = performance.now();
    if (nu - klankT > 90) { klankT = nu; klankN = 0; }
    if (++klankN > 5) return;
    const k = Math.min(1, e.kracht / (e.k === 'f' ? 420 : 160));
    if (e.k === 'f') return klank(520 + Math.random() * 260, PLASTIC, 0.09 + k * 0.06, 0.05 + k * 0.22, 1800);
    if (e.pin) return klank(3400 + Math.random() * 1300, METAAL, 0.12 + k * 0.1, 0.02 + k * 0.08, 5000);
    if (e.vilt) return klank(1500 + Math.random() * 700, METAAL, 0.08 + k * 0.12, 0.025 + k * 0.12, 2500);
    klank(2300 + Math.random() * 1400, METAAL, 0.1 + k * 0.22, 0.025 + k * 0.16, 4000);
  }
  const ching = () => { klank(2637, METAAL, .35, .09, 5000); setTimeout(() => klank(3520, METAAL, .4, .07), 70); };
  function toon(f, duur, vol, soort) {
    const a = ac(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = soort || 'triangle'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
      o.connect(g); g.connect(uit); o.start(t); o.stop(t + duur + .02);
    } catch (e) { /* geluid kan niet: niet erg */ }
  }
  const fanfare = () => [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => toon(f, .22, .08, 'square'), i * 110));
  const zoemer = () => { for (let i = 0; i < 4; i++) setTimeout(() => toon(110, .22, .12, 'sawtooth'), i * 260); };
  const bonk = () => { klank(180, [[1, 1], [2.7, .4]], .25, .3, 600); };
  function geluidKnop() { $('geluid').textContent = geluidAan() ? '🔊' : '🔇'; $('geluid').setAttribute('aria-label', geluidAan() ? 'Geluid uit' : 'Geluid aan'); }
  geluidKnop();
  $('geluid').onclick = () => { instel.geluid = !geluidAan(); bewaarInstel(); geluidKnop(); if (geluidAan()) ching(); };

  // ------------------------------------------------------------------ plaatjes voor de munten, fiches en de kast
  function doek(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function tex(c, herhaal) {
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (herhaal) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    return t;
  }
  function grijs(c) { const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  /** Een kroontje (pad) rond (x, y) met breedte w. */
  function kroon(g, x, y, w) {
    const h = w * .62;
    g.beginPath();
    g.moveTo(x - w / 2, y + h / 2); g.lineTo(x - w / 2, y - h * .2); g.lineTo(x - w / 4, y + h * .08); g.lineTo(x, y - h / 2);
    g.lineTo(x + w / 4, y + h * .08); g.lineTo(x + w / 2, y - h * .2); g.lineTo(x + w / 2, y + h / 2); g.closePath();
  }
  // munt: vlak met W2-stempel (kleur + hoogte voor het reliëf), rand met kartels
  const muntVlak = doek(512, 512, (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c * .8, c * .7, 10, c, c, c); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.6, '#efc449'); gr.addColorStop(1, '#c9971f');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#a4760e'; g.lineWidth = 14; g.beginPath(); g.arc(c, c, c - 22, 0, 7); g.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillStyle = '#b8870f'; g.beginPath(); g.arc(c + Math.cos(a) * (c - 46), c + Math.sin(a) * (c - 46), 5, 0, 7); g.fill(); }
    g.fillStyle = '#b8870f'; g.font = '900 210px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W2', c, c + 18);
    kroon(g, c, c - 130, 120); g.fill();
  });
  const muntHoogte = doek(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c - 22, 0, 7); g.stroke();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * (c - 46), c + Math.sin(a) * (c - 46), 5, 0, 7); g.fill(); }
    g.font = '900 210px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W2', c, c + 18);
    kroon(g, c, c - 130, 120); g.fill();
    g.fillStyle = '#000'; g.fillRect(0, 0, 4, 4);
  });
  const muntRand = doek(256, 16, (g, w, h) => { g.fillStyle = '#d9a72c'; g.fillRect(0, 0, w, h); g.fillStyle = '#8c6408'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 2, h); });
  const muntRandH = doek(256, 16, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 2, h); });
  const FICHE_KLEUR = { 1: ['#5a22b8', '#d6b8ff'], 2: ['#1550c4', '#a8ccff'], 5: ['#b81e1e', '#ffd24a'] };
  function ficheVlak(w) {
    const [k, k2] = FICHE_KLEUR[w];
    return doek(512, 512, (g, n) => {
      const c = n / 2;
      g.fillStyle = k; g.fillRect(0, 0, n, n);
      // randvlakjes zoals bij een casinofiche, daarbinnen een verdiept vlak met een groot getal (van ver te lezen)
      for (let i = 0; i < 8; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(c, c, c - 4, i / 8 * Math.PI * 2 - .16, i / 8 * Math.PI * 2 + .16); g.arc(c, c, c - 54, i / 8 * Math.PI * 2 + .16, i / 8 * Math.PI * 2 - .16, true); g.fill(); }
      g.strokeStyle = k2; g.lineWidth = 12; g.beginPath(); g.arc(c, c, c - 68, 0, 7); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(c, c, c - 76, 0, 7); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 330px "Bricolage Grotesque", system-ui, sans-serif';
      g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = 'rgba(20,8,40,.55)'; g.strokeText(String(w), c, c + 26);
      g.fillStyle = '#ffffff'; g.fillText(String(w), c, c + 26);
      g.fillStyle = k2; kroon(g, c, c - 140, 64); g.fill();
    });
  }
  function ficheRand(w) {
    const [k] = FICHE_KLEUR[w];
    return doek(512, 32, (g, n, h) => { g.fillStyle = k; g.fillRect(0, 0, n, h); g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) g.fillRect(i * n / 8 + 10, 0, 28, h); });
  }
  const tafelDoek = doek(512, 512, (g, n) => {
    // gepolijst metaal met fijne poetsstreepjes en een paar oude krasjes
    g.fillStyle = '#9aa3b2'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) { const y = Math.random() * n, x = Math.random() * n; g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,46,60'},${Math.random() * .06})`; g.fillRect(x, y, 30 + Math.random() * 120, 1); }
  });
  const bordDoek = doek(512, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a4d'); gr.addColorStop(1, '#130c26'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(242,194,48,.16)'; g.lineWidth = 2;
    for (let i = -h; i < w; i += 36) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
    g.fillStyle = 'rgba(242,194,48,.22)'; kroon(g, w / 2, h * .5, 220); g.fill();
  });
  const bordNaam = doek(1024, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a2f86'); gr.addColorStop(1, '#22143f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2c230'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd24a'; g.font = '900 92px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff9d00'; g.shadowBlur = 18; g.fillText('KROONSCHUIVER', w / 2, h / 2 + 6);
  });
  const tiltBord = doek(256, 96, (g, w, h) => { g.fillStyle = '#2a0b0b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4d4d'; g.font = '900 70px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TILT', w / 2, h / 2 + 4); });
  const bonusBord = doek(256, 64, (g, w, h) => { g.fillStyle = '#6a2fd6'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, 26) : g.rect(4, 4, w - 8, h - 8); g.fill(); g.fillStyle = '#fff'; g.font = '900 46px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BONUS', w / 2, h / 2 + 2); });

  // ------------------------------------------------------------------ de 3D-kast
  const cv = $('cv');
  let R3, scene, cam, muntenM, ficheM = {}, schuifG, gatG, gatLicht, muurG = [], spookM, lampjes, lampKleur = [], tiltM, valLicht;
  const mat4 = new T.Matrix4(), v3 = new T.Vector3(), q4 = new T.Quaternion(), een = new T.Vector3(1, 1, 1);
  const kleurTmp = new T.Color();

  function bouwBeeld() {
    R3 = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R3.setPixelRatio(Math.min(2.5, window.devicePixelRatio || 1));
    R3.outputColorSpace = T.SRGBColorSpace;
    R3.toneMapping = T.ACESFilmicToneMapping; R3.toneMappingExposure = 1.05;
    R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    scene.background = new T.Color('#0b0816');
    const pm = new T.PMREMGenerator(R3);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    cam = new T.PerspectiveCamera(36, 1, 1, 300);

    // licht: zacht van boven, één lamp met schaduw schuin van voren, warme lampjes in de kast
    scene.add(new T.HemisphereLight('#fff2dc', '#2a1846', 0.55));
    const zon = new T.DirectionalLight('#fff6e6', 2.1);
    zon.position.set(-14, 60, 46); zon.target.position.set(0, 0, 20);
    zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048);
    Object.assign(zon.shadow.camera, { left: -24, right: 24, top: 34, bottom: -30, near: 10, far: 130 });
    zon.shadow.bias = -0.0004; zon.shadow.normalBias = 0.02;
    scene.add(zon, zon.target);
    for (const x of [-11, 11]) { const p = new T.PointLight('#ffd9a0', 120, 60, 2); p.position.set(x, 30, 12); scene.add(p); }

    const metaal = new T.MeshStandardMaterial({ color: '#c3c9d4', metalness: 0.9, roughness: 0.28, map: tex(tafelDoek, true) });
    metaal.map.repeat.set(1, 2);
    const goud = new T.MeshStandardMaterial({ color: '#f2c230', metalness: 1, roughness: 0.25 });
    const paars = new T.MeshStandardMaterial({ color: '#3d2470', metalness: 0.2, roughness: 0.55 });
    const donker = new T.MeshStandardMaterial({ color: '#0a0712', roughness: 0.9 });
    const glas = new T.MeshPhysicalMaterial({ color: '#cfe6ff', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.12, envMapIntensity: 1.4, depthWrite: false, side: T.DoubleSide });
    const doos = (w, h, d, m, x, y, z, schaduw) => { const g = new T.Mesh(new T.BoxGeometry(w, h, d), m); g.position.set(x, y, z); if (schaduw !== false) { g.receiveShadow = true; g.castShadow = !!schaduw; } scene.add(g); return g; };

    // tafel (gepolijst metaal) en voorrand (goud); daaronder de opvangbak
    doos(S.W, 1, S.L + 4, metaal, 0, -0.5, S.L / 2 - 2);
    doos(S.W + 2, 0.5, 0.5, goud, 0, -0.26, S.L + 0.25, true);
    doos(S.W + 6, 1, 10, donker, 0, -8, S.L + 6, false);
    // zijwanden: glas met een gouden rail; het laatste stuk zonder muurtje is open
    const dicht = S.L - S.GAT_LANG;
    for (const sx of [-1, 1]) {
      doos(0.3, 6, dicht + 2, glas, sx * (S.HW + 0.15), 3, dicht / 2 - 1, false);
      doos(0.5, 0.5, dicht + 2, goud, sx * (S.HW + 0.25), 6, dicht / 2 - 1, true);
      doos(3, 7, S.L + 8, paars, sx * (S.HW + 1.8), 0.5, S.L / 2 - 2, false);   // kastwand
      doos(0.6, 0.6, S.L + 8, goud, sx * (S.HW + 0.6), 4.3, S.L / 2 - 2, false);
      const m = doos(0.3, 3, S.GAT_LANG, new T.MeshStandardMaterial({ color: '#5ab8f0', emissive: '#2a7fd0', emissiveIntensity: 0.9, transparent: true, opacity: 0.55, roughness: .2 }), sx * (S.HW + 0.15), 1.5, S.L - S.GAT_LANG / 2, false);
      m.visible = false; muurG.push(m);
    }
    // de schuif: paars gelakt blok met een verchroomde bovenplaat en een gouden voorkant
    schuifG = new T.Group();
    const blok = new T.Mesh(new T.BoxGeometry(S.W, S.PH, S.PD), paars); blok.castShadow = blok.receiveShadow = true;
    const plaat = new T.Mesh(new T.BoxGeometry(S.W, 0.12, S.PD), metaal); plaat.position.y = S.PH / 2 - 0.05; plaat.receiveShadow = true;
    const voor = new T.Mesh(new T.BoxGeometry(S.W, 0.5, 0.3), goud); voor.position.set(0, S.PH / 2 - 0.25, S.PD / 2 - 0.1); voor.castShadow = true;
    const voor2 = new T.Mesh(new T.BoxGeometry(S.W, 0.4, 0.3), goud); voor2.position.set(0, -S.PH / 2 + 0.3, S.PD / 2 - 0.1);
    schuifG.add(blok, plaat, voor, voor2); scene.add(schuifG);
    // achterwand met het pinnenbord: donkerpaars met een kroon, gouden pinnen, glas ervoor, naambord erboven
    const bordH = S.BORD_BOVEN + 2 - S.PH;
    const bordM = new T.MeshStandardMaterial({ map: tex(bordDoek), roughness: 0.6, metalness: 0.1 });
    doos(S.W, bordH, 0.6, bordM, 0, S.PH + bordH / 2, S.WZ - 0.3);
    doos(S.W + 1, 0.6, 1.4, goud, 0, S.BORD_ONDER - 0.3, S.WZ + 0.2, true).scale.set(1, 1, 0.6);
    const glasBord = doos(S.W, S.BORD_BOVEN + 3 - S.BORD_ONDER, 0.08, glas, 0, (S.BORD_ONDER + S.BORD_BOVEN + 3) / 2, S.WZ + S.SLEUF + 0.15, false);
    glasBord.renderOrder = 5;
    doos(S.W + 1, 0.5, S.SLEUF + 0.8, goud, 0, S.BORD_ONDER + 0.25 + 0.01, S.WZ + S.SLEUF / 2, true).position.y = S.BORD_ONDER - 0.05;
    const pinG = new T.CylinderGeometry(S.PIN_R, S.PIN_R, S.SLEUF + 0.5, 12); pinG.rotateX(Math.PI / 2);
    const pinnen = new T.InstancedMesh(pinG, goud, S.PINNEN.length);
    S.PINNEN.forEach(([x, y], i) => { mat4.makeTranslation(x, y, S.WZ + S.SLEUF / 2 + 0.15); pinnen.setMatrixAt(i, mat4); });
    pinnen.castShadow = true; scene.add(pinnen);
    const kop = new T.InstancedMesh(new T.SphereGeometry(0.34, 12, 8), goud, S.PINNEN.length);
    S.PINNEN.forEach(([x, y], i) => { mat4.makeTranslation(x, y, S.WZ + S.SLEUF + 0.45); kop.setMatrixAt(i, mat4); }); scene.add(kop);
    const naam = new T.Mesh(new T.PlaneGeometry(S.W + 2, 5), new T.MeshBasicMaterial({ map: tex(bordNaam) }));
    naam.position.set(0, S.BORD_BOVEN + 4.6, S.WZ + 0.4); scene.add(naam);
    tiltM = new T.Mesh(new T.PlaneGeometry(6, 2.1), new T.MeshBasicMaterial({ map: tex(tiltBord), color: '#553333' }));
    // voorkant van de kast onder de voorrand: daar vallen je winsten in, met het TILT-lampje in het midden
    doos(S.W + 6.6, 3.6, 0.8, paars, 0, -2.8, S.L + 5.8, false);
    doos(S.W + 6.6, 0.5, 1, goud, 0, -0.85, S.L + 5.8, true);
    doos(6.6, 2.5, 0.2, goud, 0, -2.9, S.L + 6.25, false);
    tiltM.position.set(0, -2.9, S.L + 6.4); scene.add(tiltM);
    // bonusgat: paars gloeiend poortje onderin het bord, met een eigen lampje
    gatG = new T.Group();
    const ring = new T.Mesh(new T.TorusGeometry(S.GAT_W / 2, 0.22, 10, 32), new T.MeshStandardMaterial({ color: '#c79bff', emissive: '#8a4dff', emissiveIntensity: 2.2, roughness: .3 }));
    ring.scale.set(1, 0.42, 1); ring.rotation.x = Math.PI / 2;
    const bordje = new T.Mesh(new T.PlaneGeometry(4, 1), new T.MeshBasicMaterial({ map: tex(bonusBord), transparent: true, depthWrite: false }));
    bordje.position.set(0, 2.85, S.SLEUF / 2 + 0.3);
    gatLicht = new T.PointLight('#a66bff', 40, 12, 2); gatLicht.position.set(0, 0, 2);
    // een paars verlicht venster op de achterwand met twee paaltjes: zo zie je het poortje van ver
    const venster = new T.Mesh(new T.PlaneGeometry(S.GAT_W, 2.4), new T.MeshBasicMaterial({ color: '#8f4dff', transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false }));
    venster.position.set(0, 0.9, -S.SLEUF / 2 + 0.02);
    const paalM = new T.MeshStandardMaterial({ color: '#d9bfff', emissive: '#9a5cff', emissiveIntensity: 1.6, roughness: .3 });
    const palen = [-1, 1].map(k => { const m = new T.Mesh(new T.BoxGeometry(0.28, 2.6, S.SLEUF + 0.3), paalM); m.position.set(k * (S.GAT_W / 2 + 0.14), 1, 0.1); return m; });
    gatG.add(ring, venster, ...palen, bordje, gatLicht); gatG.position.set(0, S.GAT_Y, S.WZ + S.SLEUF / 2); scene.add(gatG);
    // lampjes rondom (lopen rond bij winst)
    const lp = [];
    for (let i = 0; i <= 12; i++) { const z = -1 + i * (S.L + 1) / 12; lp.push([-S.HW - 1.8, 4.4, z], [S.HW + 1.8, 4.4, z]); }
    for (let i = 0; i <= 10; i++) lp.push([-S.HW + i * S.W / 10, S.BORD_BOVEN + 7.4, S.WZ + 0.5]);
    lampjes = new T.InstancedMesh(new T.SphereGeometry(0.42, 12, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), lp.length);
    lp.forEach((p, i) => { mat4.makeTranslation(p[0], p[1], p[2]); lampjes.setMatrixAt(i, mat4); lampjes.setColorAt(i, kleurTmp.set('#ffcf6a')); lampKleur.push(i); });
    scene.add(lampjes);
    // valLicht: een lampje dat met een vallende fiche meegaat
    valLicht = new T.PointLight('#ffe08a', 0, 14, 2); scene.add(valLicht);

    // munten: één InstancedMesh (rand, boven, onder); W2-stempel met reliëf
    const muntG = new T.CylinderGeometry(S.R.m, S.R.m, S.H.m, 40, 1);
    const randT = tex(muntRand, true), randH = grijs(muntRandH); randH.wrapS = randT.wrapS = T.RepeatWrapping; randT.repeat.set(4, 1); randH.repeat.set(4, 1);
    const randM = new T.MeshStandardMaterial({ color: '#ffffff', map: randT, bumpMap: randH, bumpScale: 0.6, metalness: 1, roughness: 0.32 });
    const vlakM = new T.MeshStandardMaterial({ color: '#ffffff', map: tex(muntVlak), bumpMap: grijs(muntHoogte), bumpScale: 1.4, metalness: 1, roughness: 0.27 });
    muntenM = new T.InstancedMesh(muntG, [randM, vlakM, vlakM], 700);
    muntenM.instanceMatrix.setUsage(T.DynamicDrawUsage); muntenM.castShadow = muntenM.receiveShadow = true; muntenM.count = 0; muntenM.frustumCulled = false;
    scene.add(muntenM);
    // fiches: per waarde een eigen kleur en getal
    const ficheG = new T.CylinderGeometry(S.R.f, S.R.f, S.H.f, 48, 1);
    for (const w of [1, 2, 5]) {
      const rm = new T.MeshPhysicalMaterial({ map: tex(ficheRand(w)), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.55 });
      const vm = new T.MeshPhysicalMaterial({ map: tex(ficheVlak(w)), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.2, envMapIntensity: 0.55 });
      const m = new T.InstancedMesh(ficheG, [rm, vm, vm], 60);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.count = 0; m.frustumCulled = false;
      scene.add(m); ficheM[w] = m;
    }
    // de munt in je hand: boven in het bord, waar hij erin gaat
    spookM = new T.Mesh(muntG, [new T.MeshStandardMaterial({ color: '#f2c230', metalness: 1, roughness: .3, transparent: true, opacity: .55 }), new T.MeshStandardMaterial({ map: tex(muntVlak), metalness: 1, roughness: .3, transparent: true, opacity: .55 })]);
    spookM.geometry = muntG; spookM.material = [spookM.material[0], spookM.material[1], spookM.material[1]];
    spookM.rotation.x = Math.PI / 2; spookM.position.set(0, S.BORD_BOVEN + 0.6, S.WZ + S.SLEUF / 2); scene.add(spookM);
  }

  // camera: schuin van voren, zoals je voor een kast in de hal staat; past de hele kast in beeld
  let bw = 0, bh = 0;
  // De camera staat zo dat precies de hele kast in beeld is (van het naambord tot net voorbij de voorrand),
  // wat de verhouding van het scherm ook is: we schuiven en zoomen tot alle hoekpunten erin passen.
  const KIJK_HOEK = +(window.__kijkHoek || 30), KIJK_FOV = +(window.__kijkFov || 30);
  let hoeken = null;
  function maat() {
    bw = cv.clientWidth || 360;
    bh = Math.round(Math.max(bw * 1.12, Math.min(bw * 1.42, window.innerHeight - 196)));
    cv.style.height = bh + 'px';
    if (!R3) return;
    R3.setSize(bw, bh, false);
    cam.aspect = bw / bh; cam.fov = KIJK_FOV; cam.updateProjectionMatrix();
    if (!hoeken) {
      const top = S.BORD_BOVEN + 7.9, kw = S.HW + 3.3;
      hoeken = [[-kw, -0.6, S.L + 6.3], [kw, -0.6, S.L + 6.3], [-kw, -4.6, S.L + 6.3], [kw, -4.6, S.L + 6.3], [-S.HW - 1, top, S.WZ], [S.HW + 1, top, S.WZ], [-kw, 4.5, -1], [kw, 4.5, -1]].map(p => new T.Vector3(p[0], p[1], p[2]));
    }
    const a = T.MathUtils.degToRad(KIJK_HOEK), richting = new T.Vector3(0, Math.sin(a), Math.cos(a));
    const kijk = new T.Vector3(0, 10, 22), p = new T.Vector3();
    let afstand = 80;
    for (let i = 0; i < 40; i++) {
      cam.position.copy(kijk).addScaledVector(richting, afstand); cam.lookAt(kijk); cam.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const h of hoeken) { p.copy(h).project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      // midden: kijkpunt omhoog/omlaag langs de 'boven'-richting van de camera; passen: afstand
      const up = new T.Vector3(0, Math.cos(a), -Math.sin(a));
      kijk.addScaledVector(up, (y0 + y1) / 2 * afstand * Math.tan(T.MathUtils.degToRad(cam.fov / 2)));
      const vul = Math.max((x1 - x0) / 2 / 0.985, (y1 - y0) / 2 / 0.985);
      afstand *= 0.5 + 0.5 * vul;
    }
    cam.position.copy(kijk).addScaledVector(richting, afstand); cam.lookAt(kijk);
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', maat);

  /** Plek op het scherm (px vanaf links) → x in het bord, bovenin. */
  function naarX(px) {
    const a = new T.Vector3(-S.HW, S.BORD_BOVEN, S.WZ + S.SLEUF / 2).project(cam), b = new T.Vector3(S.HW, S.BORD_BOVEN, S.WZ + S.SLEUF / 2).project(cam);
    const sxA = (a.x + 1) / 2 * bw, sxB = (b.x + 1) / 2 * bw;
    return -S.HW + (px - sxA) / (sxB - sxA) * S.W;
  }

  let lampFeest = 0, valFiche = null;
  function teken(tijd) {
    // munten en fiches op hun plek
    let n = 0; const nf = { 1: 0, 2: 0, 5: 0 };
    valFiche = null;
    S.elk(s, (st, p, q) => {
      v3.set(p.x, p.y, p.z); q4.set(q.x, q.y, q.z, q.w); mat4.compose(v3, q4, een);
      if (st.k === 'm') { if (n < 700) muntenM.setMatrixAt(n++, mat4); }
      else { const m = ficheM[st.w] || ficheM[1]; const i = nf[st.w] || 0; if (i < 60) { m.setMatrixAt(i, mat4); nf[st.w] = i + 1; } if (p.y > 3.2 && !valFiche) valFiche = p; }
    });
    muntenM.count = n; muntenM.instanceMatrix.needsUpdate = true;
    for (const w of [1, 2, 5]) { ficheM[w].count = nf[w]; ficheM[w].instanceMatrix.needsUpdate = true; }
    // schuif, bonusgat, muurtjes
    const sp = s.schuifL.translation(); schuifG.position.set(sp.x, sp.y, sp.z);
    gatG.position.x = S.gat(s.t);
    gatLicht.intensity = 30 + 18 * Math.sin(tijd / 140);
    const muur = S.muurAan(s); for (const m of muurG) m.visible = muur;
    // een fiche die valt krijgt een lampje mee
    if (valFiche) { valLicht.position.set(valFiche.x, valFiche.y + 2.5, valFiche.z + 1); valLicht.intensity = Math.min(60, valLicht.intensity + 6); }
    else valLicht.intensity *= 0.9;
    // lampjes: rustig knipperen, rondlopen bij winst, rood bij TILT
    const tilt = S.tiltAan(s);
    for (let i = 0; i < lampKleur.length; i++) {
      let k;
      if (tilt) k = kleurTmp.set(Math.floor(tijd / 300) % 2 ? '#4a1010' : '#ff3030');
      else if (lampFeest > tijd) k = kleurTmp.set(((i + Math.floor(tijd / 70)) % 4) === 0 ? '#ffffff' : ((i + Math.floor(tijd / 70)) % 4) === 1 ? '#ffd24a' : '#7a4dd0');
      else { const a = 0.55 + 0.45 * Math.sin(tijd / 600 + i * 0.7); k = kleurTmp.setRGB(1 * a, 0.78 * a, 0.36 * a); }
      lampjes.setColorAt(i, k);
    }
    lampjes.instanceColor.needsUpdate = true;
    tiltM.material.color.set(tilt ? (Math.floor(tijd / 250) % 2 ? '#ffffff' : '#ff6060') : '#553333');
    // munt in je hand
    spookM.visible = !tilt && s.munten > 0;
    if (mikX != null) spookM.position.x = mikX;
    spookM.position.y = S.BORD_BOVEN + 0.9 + (houd ? 0 : Math.sin(tijd / 320) * 0.15);
    R3.render(scene, cam);
  }

  // ------------------------------------------------------------------ stand en meldingen
  function stand() {
    S.bij(s);
    $('munten').textContent = '🪙 ' + s.munten;
    const v = S.volgende(s);
    $('muntsub').textContent = v ? 'nieuwe over ' + Math.floor(v / 60000) + ':' + String(Math.floor(v / 1000) % 60).padStart(2, '0') : 'speelmunten';
    $('vandaag').textContent = '👑 ' + s.gewonnenDag;
    $('vandaagsub').textContent = s.kronenDag >= S.KROON_MAX_DAG ? 'punten vandaag (max)' : 'punten vandaag';
    $('totaal').textContent = s.totaal.kronen;
    const k = [];
    if (S.tiltAan(s)) k.push(`<span class="tilt">TILT · nog ${Math.ceil(s.tilt - s.t)} s</span>`);
    if (S.muurAan(s)) k.push(`<span>🧱 muurtjes ${Math.ceil(s.kracht.muur - s.t)} s</span>`);
    if (s.kracht.actief || s.kracht.duw) k.push(`<span>💪 grote duw ×${s.kracht.duw + (s.kracht.actief ? 1 : 0)}</span>`);
    $('krachten').innerHTML = k.join('');
    const leeg = $('leeg');
    const lt = leegTekst();
    leeg.hidden = !lt;
    if (lt) { leeg.className = 'leeg'; leeg.innerHTML = lt; }
  }
  /** Melding onder het spel: geen munten meer, of punten zonder speler (leeg = geen melding). */
  function leegTekst() {
    if (!s.munten) return `<span style="font-size:24px">⏳</span><span>Even geen munten meer. Elke 2 minuten krijg je er één bij (tot ${S.START}), of wacht tot de schuif nog wat over de rand duwt.</span>`;
    if (!heeftSpeler() && s.totaal.kronen) return `<span style="font-size:24px">🏰</span><span>Je punten worden bewaard. Maak in Royal Lounge Castle je speler (naam + avatar), dan tellen ze als kasteelpunten.</span>`;
    return '';
  }
  let meldT = 0;
  function meld(html, ms, rood) {
    const m = $('melding'); m.innerHTML = html; m.classList.add('aan'); m.classList.toggle('rood', !!rood);
    clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('aan'), ms || 1400);
  }
  const BONUSTEKST = { kroon: ['👑 Fiche!', 'er valt een fiche op tafel'], regen: ['🪙 Muntenregen!', S.BONUS && '8 munten gratis door het bord'], muur: ['🧱 Muurtjes!', '30 s niets over de zijkant'], duw: ['💪 Grote duw!', 'de schuif gaat 6 keer verder'] };
  const punt = w => w === 1 ? '1 kasteelpunt' : w + ' kasteelpunten';

  // ------------------------------------------------------------------ gooien: tikken of vasthouden
  let houd = null, laatsteGooi = 0, mikX = 0;
  function gooiOp(px) {
    const nu = performance.now();
    if (nu - laatsteGooi < 260) return;
    laatsteGooi = nu;
    const x = Math.max(-S.HW + S.R.m, Math.min(S.HW - S.R.m, naarX(px)));
    mikX = x;
    const u = S.gooi(s, x);
    if (!u.ok) { if (u.tilt) meld('TILT<small>de kast staat even stil</small>', 1200, true); stand(); return; }
    klank(1900, METAAL, .12, .05, 4000);
    if (u.fiche) meld(`👑<small>er valt een fiche van ${punt(u.fiche)} op tafel</small>`, 1500);
    stand();
  }
  cv.addEventListener('pointerdown', e => {
    if (!s) return;
    e.preventDefault();
    vraagBeweging();
    const r = cv.getBoundingClientRect();
    houd = { id: e.pointerId, x: e.clientX - r.left };
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* oude WebView: niet erg */ }
    gooiOp(houd.x);
  });
  cv.addEventListener('pointermove', e => { if (houd && e.pointerId === houd.id) { const r = cv.getBoundingClientRect(); houd.x = e.clientX - r.left; mikX = Math.max(-S.HW + S.R.m, Math.min(S.HW - S.R.m, naarX(houd.x))); } });
  const los = e => { if (houd && (!e || e.pointerId === houd.id)) houd = null; };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); cv.addEventListener('lostpointercapture', los);

  // ------------------------------------------------------------------ tik tegen de kast (schudden of de knop)
  function tikTegen(sterk) {
    if (!s) return;
    const u = S.tik(s, sterk);
    if (!u.ok) { if (u.tilt) meld('TILT<small>de kast staat even stil</small>', 1200, true); return; }
    bonk();
    const k = $('kastje'); k.classList.remove('schud'); void k.offsetWidth; k.classList.add('schud');
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
    if (u.tilt) { zoemer(); meld('TILT!<small>te vaak geschud: de kast staat ' + S.TILT_DUUR + ' s stil</small>', 2600, true); try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
    stand();
  }
  $('tik').onclick = () => tikTegen(0.8);
  let bewegingGevraagd = false, schudT = 0;
  function vraagBeweging() {
    // iPhone: schudden mag pas na toestemming (en alleen na een tik van jezelf)
    if (bewegingGevraagd) return; bewegingGevraagd = true;
    try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().catch(() => {}); } catch (e) { /* toestemming vragen kan hier niet: niet erg */ }
  }
  addEventListener('devicemotion', e => {
    const a = e.acceleration;
    let m = 0;
    if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z);
    else if (e.accelerationIncludingGravity && e.accelerationIncludingGravity.x != null) { const g = e.accelerationIncludingGravity; m = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81); }
    const nu = performance.now();
    if (m > 13 && nu - schudT > 600) { schudT = nu; tikTegen(Math.min(1, m / 25)); }
  });

  // ------------------------------------------------------------------ lus
  let vorig = 0, standT = 0, bewaarT = 0;
  function lus(t) {
    const dt = vorig ? Math.min(0.1, (t - vorig) / 1000) : 0; vorig = t;
    if (houd && t - laatsteGooi > 330) gooiOp(houd.x);
    for (const e of S.stap(s, dt)) {
      if (e.e === 'bots') { botsGeluid(e); continue; }
      if (e.e === 'bonus') {
        const b = BONUSTEKST[e.soort];
        meld(`${b[0]}<small>${e.soort === 'kroon' && e.w ? 'een fiche van ' + punt(e.w) + ' valt op tafel' : b[1]}</small>`, 1700);
        fanfare(); lampFeest = t + 1500;
        try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (x) { /* trillen kan niet op dit toestel: niet erg */ }
        stand(); continue;
      }
      if (e.e === 'win' && e.k === 'm') { ching(); lampFeest = Math.max(lampFeest, t + 400); }
      if (e.e === 'win' && e.k === 'f') {
        fanfare(); lampFeest = t + 2600;
        meld(`+${e.w} 🏰<small>fiche gewonnen: ${punt(e.w)}!</small>`, 2000);
        try { navigator.vibrate && navigator.vibrate([60, 50, 120]); } catch (x) { /* trillen kan niet op dit toestel: niet erg */ }
        // kasteelpunten: één per punt op de fiche, elk één keer (zonder internet of speler wachten ze en gaan ze later mee)
        if (window.W2Doe) for (const k of S.kroonSleutels(e.id, e.w)) W2Doe.verdien('kroon', k).catch(() => {});
        bewaar();
      }
      if (e.e === 'weg' && e.k === 'f') meld('↩️<small>fiche over de zijkant: hij komt terug</small>', 1300);
    }
    teken(t);
    if (t - standT > 500) { standT = t; stand(); }
    if (t - bewaarT > 3000) { bewaarT = t; bewaar(); }
    requestAnimationFrame(lus);
  }

  // ------------------------------------------------------------------ uitleg
  let blad = null;
  function sluitBlad() { if (!blad) return false; blad.forEach(x => x.remove()); blad = null; return true; }
  function uitleg() {
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    const el = document.createElement('div'); el.className = 'sheet';
    el.innerHTML = `<h2>👑 Kroonschuiver</h2>
      <ul>
        <li>Tik op de plek waar je je munt in het <b>pinnenbord</b> wilt gooien. <b>Houd vast</b> om door te gooien. De munt ketst langs de pinnen en valt op de bovenplaat.</li>
        <li>De <b>schuif</b> gaat heen en weer: de achterwand veegt munten van de bovenplaat op de tafel, en de voorkant duwt de tafel naar de rand. Wat over de <b>voorrand</b> valt is van jou; over de <b>zijkant</b> is weg.</li>
        <li><b>Munten</b> die je wint gaan terug in je bakje. Zakt je bakje onder de ${S.START}, dan krijg je er elke 2 minuten één bij.</li>
        <li><b>Fiches</b> zijn kasteelpunten voor Royal Lounge Castle: <b style="color:#c9a6ff">paars = 1</b>, <b style="color:#9ec4ff">blauw = 2</b>, <b style="color:#ff8a8a">rood = 5</b> punten. Elke ${S.KROON_ELKE} munten valt er een fiche van bovenaf tussen de munten. Een fiche die over de zijkant valt, komt terug.</li>
        <li><b>Bonusgat:</b> valt je munt onderin het bord door het paarse poortje, dan krijg je een fiche, een muntenregen, muurtjes (30 s niets over de zijkant) of een grote duw.</li>
        <li><b>Schud je telefoon</b> (of tik op 👊) om tegen de kast te tikken: alles springt een beetje op. Maar ${S.TILT_AANTAL} keer binnen ${S.TILT_BINNEN} s is <b>TILT</b>: dan staat de kast ${S.TILT_DUUR} s stil.</li>
        <li>Hooguit ${S.KROON_MAX_DAG} punten aan nieuwe fiches per dag; wat op tafel ligt blijft liggen, ook als je de app sluit.</li>
      </ul>
      <button class="btn" type="button">Spelen!</button>`;
    document.body.append(scrim, el);
    blad = [scrim, el];
    scrim.onclick = sluitBlad; el.querySelector('.btn').onclick = sluitBlad;
  }
  $('uitleg').onclick = uitleg;

  // ------------------------------------------------------------------ aanzetten
  function fout(tekst) { $('laden').innerHTML = `<div><div style="font-size:34px">🛠️</div>${tekst}</div>`; }
  maat();
  (async () => {
    if (!T || !S.klaar) return fout('De kast kon niet laden. Probeer de app opnieuw te openen.');
    try { await S.klaar(); }
    catch (e) { return fout('Deze browser is te oud voor de 3D-kast. Werk je telefoon of browser bij en probeer het opnieuw.'); }
    try { s = S.laad(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { s = S.nieuw(); }
    S.bij(s);
    try { bouwBeeld(); } catch (e) { return fout('Deze telefoon kan geen 3D tekenen (WebGL staat uit). Probeer de app opnieuw te openen.'); }
    maat();
    mikX = 0;
    $('laden').remove();
    setInterval(() => {}, 1 << 30);
    addEventListener('pagehide', bewaar);
    document.addEventListener('visibilitychange', () => { if (document.hidden) bewaar(); else { S.bij(s); vorig = 0; } });
    stand();
    window.__schuiver = { klaar: true, s: () => s, gooi: x => S.gooi(s, x), tik: () => tikTegen(0.8), bewaar, teken: () => teken(performance.now()), cam: () => cam, drie: () => ({ scene, muntenM, ficheM, R3 }) };
    if (!instel.uitleg3d) { instel.uitleg3d = 1; bewaarInstel(); uitleg(); }
    requestAnimationFrame(lus);
  })();
})();
