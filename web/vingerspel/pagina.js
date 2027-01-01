// vingerspel: het script van de pagina (stond eerder in index.html).
(() => {
  // ---------- settings ----------
  const LIMITS = { winners: [1, 9], groups: [2, 6] };
  const settings = { mode: 'winner', winners: 1, groups: 2, duration: 3, sound: true, vibrate: true };
  try {
    const saved = JSON.parse(localStorage.getItem('vingerspel') || 'null');
    if (saved && typeof saved === 'object') Object.assign(settings, saved);
  } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }
  const save = () => { try { localStorage.setItem('vingerspel', JSON.stringify(settings)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };

  // ---------- colors ----------
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const FINGER = ['#ff5d5d', '#ffb547', '#ffe14d', '#5ee07a', '#3fd0d4', '#4d8dff', '#9b6bff', '#ff6bd6', '#ff8a5c', '#b6f05a'].map(hex);
  const GROUP = ['#ff5d5d', '#4d8dff', '#ffe14d', '#5ee07a', '#ff6bd6', '#3fd0d4'].map(hex);
  const INK = '#12131a';
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  // ---------- fair randomness ----------
  function rand(n) {
    if (window.crypto && crypto.getRandomValues) {
      const buf = new Uint32Array(1), limit = Math.floor(0x100000000 / n) * n;
      let x; do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
      return x % n;
    }
    return Math.floor(Math.random() * n);
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- canvas ----------
  const stage = document.getElementById('stage');
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  // ---------- game state ----------
  const fingers = new Map();      // pointerId -> {x, y, color, born, weg}
  // Schuiven twee vingers over elkaar, dan ziet het scherm ze even als één: de ene vinger 'gaat los' en komt
  // daarna terug met een nieuw nummer. Zo'n vinger blijft meedoen (weg = sinds wanneer hij onzichtbaar en alleen is).
  const DICHTBIJ = 90;            // zo dicht bij een andere vinger telt loslaten als 'eroverheen'
  const TERUG = 150;              // zo ver van zijn oude plek mag hij weer opduiken
  const GEDULD = 400;             // ms wachten op een vinger die even wegvalt
  let state = 'idle';             // idle | count | result
  let countStart = 0, lastTick = -1;
  let result = null;              // {mode, at, items: Map, flood, endAt}

  const needed = () => settings.mode === 'winner' ? settings.winners + 1 : settings.mode === 'groups' ? settings.groups : 2;

  function nextColor() {
    const used = new Set([...fingers.values()].map(f => f.color));
    return FINGER.find(c => !used.has(c)) || FINGER[rand(FINGER.length)];
  }

  const afstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const bedekt = f => [...fingers.values()].some(g => g !== f && g.weg == null && afstand(f, g) < DICHTBIJ);

  // de verdwenen vinger die hier weer opduikt: geeft zijn nummer, of null
  function terugVan(plek) {
    let beste = null, d = TERUG;
    for (const [id, f] of fingers) if (f.weg != null && afstand(f, plek) < d) { beste = id; d = afstand(f, plek); }
    return beste;
  }

  // wie niet onder een andere vinger ligt en niet terugkomt, heeft echt losgelaten
  function ruimOp(now) {
    let echtLos = false;
    for (const [id, f] of [...fingers]) {
      if (f.weg == null) continue;
      if (bedekt(f)) f.weg = now;
      else if (now - f.weg > GEDULD) { fingers.delete(id); echtLos = true; }
    }
    if (echtLos) onChange();
  }

  function onChange() {
    if (state === 'result') {
      const allUp = [...result.items.values()].every(i => i.lifted);
      if (allUp && !result.endAt) result.endAt = performance.now();
      updateUI(); return;
    }
    if (fingers.size >= needed()) { state = 'count'; countStart = performance.now(); lastTick = -1; }
    else state = 'idle';
    updateUI();
  }

  function decide(now) {
    const ids = shuffle([...fingers.keys()]);
    const mode = settings.mode;
    const items = new Map();
    ids.forEach((id, i) => {
      const f = fingers.get(id);
      const it = { x: f.x, y: f.y, from: f.color, color: f.color, lifted: f.weg != null };
      if (mode === 'winner') it.win = i < settings.winners;
      if (mode === 'groups') { it.group = i % settings.groups; it.color = GROUP[it.group]; }
      if (mode === 'order') it.order = i + 1;
      items.set(id, it);
    });
    for (const [id, f] of [...fingers]) if (f.weg != null) fingers.delete(id);
    let flood = null;
    if (mode === 'winner' && settings.winners === 1) flood = [...items.values()].find(i => i.win);
    result = { mode, at: now, items, flood, endAt: null };
    state = 'result';
    chime(); buzz([40, 40, 110]);
    // kasteelpunten: een echte, afgeronde keuze telt als gespeeld potje (geen winnaar van deze telefoon)
    if (window.W2Potje) window.W2Potje.klaar('vingerspel', 'g', { id: window.W2Potje.nieuwId() });
    updateUI();
  }

  // ---------- input ----------
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    unlockAudio(); keepAwake();
    const oud = terugVan({ x: e.clientX, y: e.clientY });
    if (oud != null) {
      const f = fingers.get(oud);
      fingers.delete(oud);
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, color: f.color, born: f.born });
    } else fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, color: nextColor(), born: performance.now() });
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* oude WebView: niet erg */ }
    if (oud != null) return;      // dezelfde vinger: het aftellen loopt gewoon door
    if (state !== 'result') buzz(12);
    onChange();
  });
  stage.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    f.x = e.clientX; f.y = e.clientY;   // de uitslag zelf blijft staan: een ander kan hem niet wegschuiven of overnemen
  });
  const lift = e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    if (state === 'count' || (state === 'idle' && bedekt(f))) { f.weg = performance.now(); return; }
    fingers.delete(e.pointerId);
    if (result) { const it = result.items.get(e.pointerId); if (it) it.lifted = true; }
    onChange();
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  stage.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- sound, vibration, wake lock ----------
  let actx = null;
  function unlockAudio() {
    if (!settings.sound) return;
    try {
      if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) { /* geluid kan niet: niet erg */ }
  }
  function tone(freq, start, len, vol, type) {
    if (!actx || !settings.sound) return;
    try {
      const t = actx.currentTime + start, o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + 0.03);
    } catch (e) { /* geluid kan niet: niet erg */ }
  }
  const tick = () => tone(660, 0, 0.07, 0.05);
  const chime = () => { tone(784, 0, 0.2, 0.09, 'triangle'); tone(1175, 0.1, 0.35, 0.08, 'triangle'); };
  function buzz(p) { if (settings.vibrate && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } } }
  let wake = null;
  function keepAwake() {
    if (wake || !('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(l => { wake = l; l.addEventListener('release', () => { wake = null; }); }).catch(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && fingers.size) keepAwake(); });

  // ---------- drawing ----------
  const R = 40;
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function disc(x, y, r, c, alpha, label) {
    if (r <= 0.5 || alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = rgba(c, 0.16);
    ctx.beginPath(); ctx.arc(x, y, r * 1.55, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = Math.max(3, r * 0.13); ctx.strokeStyle = rgba(c, 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = rgba(c, 1);
    ctx.beginPath(); ctx.arc(x, y, r * 0.66, 0, Math.PI * 2); ctx.fill();
    if (label != null) {
      ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(r * 0.78)}px "Bricolage Grotesque", system-ui, sans-serif`;
      ctx.fillText(String(label), x, y + r * 0.04);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    ruimOp(now);

    if (state === 'count') {
      const el = (now - countStart) / 1000, d = settings.duration;
      const sec = Math.floor(el);
      if (sec !== lastTick && sec < d) { lastTick = sec; if (sec > 0) { tick(); buzz(10); } }
      if (el >= d && [...fingers.values()].every(f => f.weg == null || bedekt(f))) decide(now);
    }

    if (state === 'result' && result) {
      const fade = result.endAt ? 1 - ease((now - result.endAt) / 420) : 1;
      const t = (now - result.at);
      if (result.flood) {
        const k = reduce ? 1 : ease(t / 650);
        ctx.fillStyle = rgba(result.flood.color, 0.26 * fade);
        ctx.beginPath(); ctx.arc(result.flood.x, result.flood.y, Math.hypot(W, H) * k, 0, Math.PI * 2); ctx.fill();
      }
      const items = [...result.items.values()];
      if (result.mode === 'order') {
        const seq = items.slice().sort((a, b) => a.order - b.order);
        ctx.globalAlpha = 0.45 * fade * ease(t / 400);
        ctx.strokeStyle = '#f4f2ec'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 8]);
        ctx.beginPath(); seq.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      for (const it of items) {
        if (result.mode === 'winner') {
          if (it.win) disc(it.x, it.y, R * (1 + 0.38 * ease(t / 420)) * (1 + 0.03 * Math.sin(now / 180)), it.color, fade, null);
          else disc(it.x, it.y, R * (1 - ease(t / 340)), it.color, (1 - ease(t / 340)) * fade, null);
        } else if (result.mode === 'groups') {
          disc(it.x, it.y, R * (1 + 0.18 * ease(t / 400)), mix(it.from, it.color, ease(t / 320)), fade, it.group + 1);
        } else {
          disc(it.x, it.y, R * (1 + 0.18 * ease(t / 400)), it.color, fade, it.order);
        }
      }
      if (result.endAt && now - result.endAt > 440) {
        result = null; state = 'idle'; onChange();
      }
    } else {
      const counting = state === 'count';
      const p = counting ? Math.min(1, (now - countStart) / 1000 / settings.duration) : 0;
      for (const f of fingers.values()) {
        const grow = reduce ? 1 : ease((now - f.born) / 220);
        const pulse = reduce ? 1 : 1 + (counting ? 0.05 + 0.05 * p : 0.035) * Math.sin(now / (counting ? 110 - 50 * p : 320));
        const r = R * grow * pulse;
        disc(f.x, f.y, r, f.color, 1, null);
        if (counting) {
          const rr = R * 1.55 + 6;
          ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.strokeStyle = rgba(f.color, 0.18);
          ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = rgba(f.color, 0.95);
          ctx.beginPath(); ctx.arc(f.x, f.y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
          ctx.lineCap = 'butt';
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- UI ----------
  const $ = id => document.getElementById(id);
  const hint = $('hint'), hintTitle = $('hintTitle'), hintText = $('hintText'), dots = $('dots'), status = $('status');
  const vingers = n => `${n} ${n === 1 ? 'vinger' : 'vingers'}`;

  function modeLine() {
    if (settings.mode === 'winner') return settings.winners === 1 ? 'Kiest 1 winnaar' : `Kiest ${settings.winners} winnaars`;
    if (settings.mode === 'groups') return `Verdeelt in ${settings.groups} groepjes`;
    return 'Bepaalt wie begint en wie daarna';
  }

  function updateUI() {
    document.body.classList.toggle('playing', fingers.size > 0 || state === 'result');

    if (state === 'idle') {
      hint.style.opacity = 1;
      const none = fingers.size === 0;
      hintTitle.hidden = !none; dots.hidden = !none;
      hintText.textContent = none ? 'Leg allemaal een vinger op het scherm' : `Nog ${vingers(needed() - fingers.size)} nodig`;
    } else hint.style.opacity = 0;

    status.innerHTML = '';
    const add = (cls, text) => { const d = document.createElement('div'); d.className = cls; d.textContent = text; status.appendChild(d); return d; };
    if (state === 'result' && result) {
      if (result.mode === 'winner') add('title', settings.winners === 1 ? 'Gekozen!' : `${settings.winners} winnaars gekozen`);
      if (result.mode === 'order') add('title', 'Nummer 1 begint');
      if (result.mode === 'groups') {
        add('title', 'De groepjes staan');
        const counts = Array(settings.groups).fill(0);
        for (const it of result.items.values()) counts[it.group]++;
        const chips = document.createElement('div'); chips.className = 'chips';
        counts.forEach((n, g) => {
          const c = document.createElement('div'); c.className = 'chip';
          const dot = document.createElement('b'); dot.style.background = rgba(GROUP[g], 1);
          c.appendChild(dot); c.appendChild(document.createTextNode(`Groep ${g + 1} · ${n}`));
          chips.appendChild(c);
        });
        status.appendChild(chips);
      }
      add('sub', 'Laat allemaal los voor een nieuw rondje');
    } else if (state === 'count') {
      add('sub', 'Blijf liggen…');
    } else if (fingers.size === 0) {
      add('sub', `${modeLine()} · minstens ${needed()} spelers`);
    }
  }

  function renderBar() {
    for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-checked', String(b.dataset.mode === settings.mode));
    const key = settings.mode === 'winner' ? 'winners' : settings.mode === 'groups' ? 'groups' : null;
    $('stepper').hidden = !key;
    if (key) {
      $('stepLabel').textContent = key === 'winners' ? 'Winnaars' : 'Groepjes';
      $('stepVal').textContent = settings[key];
      $('minus').disabled = settings[key] <= LIMITS[key][0];
      $('plus').disabled = settings[key] >= LIMITS[key][1];
    }
    updateUI();
  }

  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { settings.mode = b.dataset.mode; save(); renderBar(); }));
  const step = d => {
    const key = settings.mode === 'winner' ? 'winners' : 'groups';
    settings[key] = Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], settings[key] + d));
    save(); renderBar();
  };
  $('minus').addEventListener('click', () => step(-1));
  $('plus').addEventListener('click', () => step(1));

  // settings sheet
  const sheet = $('sheet'), scrim = $('scrim');
  const dur = $('dur'), durVal = $('durVal'), snd = $('snd'), vib = $('vib');
  function openSheet() {
    dur.value = settings.duration; durVal.textContent = `${settings.duration} s`;
    snd.checked = settings.sound; vib.checked = settings.vibrate;
    sheet.hidden = false; scrim.hidden = false; $('closeSettings').focus();
  }
  function closeSheet() { sheet.hidden = true; scrim.hidden = true; $('openSettings').focus(); }
  $('openSettings').addEventListener('click', openSheet);
  $('closeSettings').addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });
  dur.addEventListener('input', () => { settings.duration = +dur.value; durVal.textContent = `${settings.duration} s`; save(); });
  snd.addEventListener('change', () => { settings.sound = snd.checked; save(); if (settings.sound) { unlockAudio(); tick(); } });
  vib.addEventListener('change', () => { settings.vibrate = vib.checked; save(); buzz(30); });

  renderBar();
})();
