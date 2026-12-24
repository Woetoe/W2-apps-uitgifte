// gereedschap: alles met tijd (schaaktimer, timer, stopwatch, intervaltimer, metronoom, wereldklok).
'use strict';

// ---------------------------------------------------------------- schaaktimer
GS.schaaktimer = { naam: 'Schaaktimer', groep: 'Spel en sport', pad: '<path d="M7 3h10M8 3c0 4 1.6 5 1.6 8L7 19h10l-2.6-8C14.4 8 16 7 16 3M6 21h12"/>', open(host) {
  const O = opslag('schaak', { min: 5, inc: 0 }); let c = O.lees(), stop = null, k = null, vol = null;
  const TEMPO = [[1, 0], [3, 2], [5, 0], [10, 0], [15, 10], [30, 0]];
  function kies() {
    host.innerHTML = `<h2>Hoeveel tijd per speler?</h2><div class="chips">${TEMPO.map(([m, i]) => `<button type="button" data-t="${m},${i}" class="${c.min === m && c.inc === i ? 'on' : ''}">${m} min${i ? ` + ${i} s` : ''}</button>`).join('')}</div>
      <div class="card">${plusMin('min', c.min + ' min', 'per speler')}<div style="height:10px"></div>${plusMin('inc', c.inc + ' s', 'erbij na elke zet')}</div>
      <button class="btn wide" type="button" data-start>Klok klaarzetten</button><p class="muted small mid" style="margin:0">Leg de telefoon tussen jullie in. Tik na je zet op je eigen helft.</p>`;
  }
  function begin() {
    k = R.schaak(c.min, c.inc);
    vol = document.createElement('div'); vol.className = 'vol schaak';
    vol.innerHTML = `<button type="button" class="kant om" data-k="1"></button><div class="midden"><button class="btn q" type="button" data-uit>Stoppen</button><button class="btn q" type="button" data-pauze>Pauze</button><button class="btn q" type="button" data-op>Opnieuw</button></div><button type="button" class="kant" data-k="0"></button>`;
    document.body.appendChild(vol); W2.awake(true);
    vol.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; const n = R.schaakDruk(k, +b.dataset.k, Date.now()); if (n !== k) { k = n; geluid.piep(700, .03, 0, .12); tril(15); } });
    vol.addEventListener('click', async e => {
      if (e.target.closest('[data-pauze]')) k = R.schaakPauze(k, Date.now());
      else if (e.target.closest('[data-uit]')) { if (k.beurt < 0 || k.af >= 0 || await vraag('Partij stoppen?', 'Stoppen')) weg(); }
      else if (e.target.closest('[data-op]') && (k.beurt < 0 || k.af >= 0 || await vraag('Klok opnieuw zetten?', 'Opnieuw'))) k = R.schaak(c.min, c.inc);
    });
    stop = elkeTik(teken);
  }
  async function vraag(t, ok) { const liep = k.beurt >= 0 && !k.pauze; if (liep) k = R.schaakPauze(k, Date.now()); const j = await bevestig(t, ok); if (!j && liep) k = R.schaakPauze(k, Date.now()); return j; }
  function teken(nu) {
    const was = k.af; k = R.schaakKijk(k, nu);
    if (was < 0 && k.af >= 0) { geluid.alarm(); tril([300, 100, 300]); }
    vol.querySelectorAll('.kant').forEach(b => {
      const i = +b.dataset.k, r = R.schaakRest(k, i, nu), t = r < 20000 && k.beurt >= 0 ? (r / 1000).toFixed(1).replace('.', ',') : R.klok(r, true);
      b.className = `kant${i ? ' om' : ''}${k.af === i ? ' af' : k.beurt === i && k.af < 0 && !k.pauze ? ' aan' : ''}`;
      const h = `<div class="mega">${t}</div><span>${k.af === i ? 'Tijd om' : k.af >= 0 ? 'Gewonnen' : k.beurt < 0 ? (i ? 'Zwart: tik om wit te laten beginnen' : 'Wit') : k.pauze ? 'Pauze' : k.zetten[i] + (k.zetten[i] === 1 ? ' zet' : ' zetten')}</span>`;
      if (b.innerHTML !== h) b.innerHTML = h;
    });
    vol.querySelector('[data-pauze]').textContent = k.pauze ? 'Verder' : 'Pauze';
  }
  function weg() { if (stop) stop(); stop = null; if (vol) vol.remove(); vol = null; W2.awake(false); }
  host.onclick = e => {
    const t = e.target.closest('[data-t]'), p = e.target.closest('[data-plus],[data-min]');
    if (t) { const [m, i] = t.dataset.t.split(',').map(Number); c = { min: m, inc: i }; }
    else if (p) { const id = p.dataset.plus || p.dataset.min, d = p.dataset.plus ? 1 : -1; c = Object.assign({}, c, { [id]: R.klem(c[id] + d, id === 'min' ? 1 : 0, id === 'min' ? 180 : 60) }); }
    else if (e.target.closest('[data-start]')) { begin(); return; } else return;
    O.zet(c); kies();
  };
  kies();
  return Object.assign(weg, { terug: () => { if (!vol) return false; vol.querySelector('[data-uit]').click(); return true; } });
} };

// ---------------------------------------------------------------- timer (meer tegelijk; loopt door als de app dicht is)
GS.timer = { naam: 'Timer', groep: 'Tijd', pad: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/>', open(host) {
  const O = opslag('timer', { l: [], ms: 300000 }); let s = O.lees(), piepT = 0;
  const loopt = t => t.eind > 0, over = (t, nu) => (loopt(t) ? t.eind - nu : t.rest), bewaar = () => O.zet(s);
  const alarmAan = t => W2.toestel.timerZet(t.id, t.eind + 1500, t.naam);
  async function erbij(ms, naam) {
    const t = { id: D.uid(), naam: naam || '', ms, eind: Date.now() + ms, rest: 0 };
    s.l.push(t); s.ms = ms; bewaar(); scherm();
    if (!W2.toestel.kan()) return;
    if (W2.notify && W2.notify.status && W2.notify.status() === 'ask') await W2.notify.ask();
    if (alarmAan(t) === 'fout') toast('Het alarm werkt alleen als de app open blijft.');
  }
  function scherm() {
    host.innerHTML = `<div class="list" id="tl">${s.l.map(t => `<div class="card" data-id="${esc(t.id)}"><div class="muted mid">${esc(t.naam || R.klok(t.ms))}</div><div class="mega" data-tijd></div><div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-pauze></button><button class="btn" type="button" data-weg>Stop</button></div></div>`).join('')}</div>
      <h2>${s.l.length ? 'Nog een timer' : 'Hoe lang?'}</h2><div class="chips">${[1, 3, 5, 8, 10, 15, 20, 30, 45, 60].map(m => `<button type="button" data-m="${m}">${m} min</button>`).join('')}</div>
      <button class="btn q wide" type="button" data-eigen>Eigen tijd en naam</button>
      <p class="muted small mid" style="margin:0">${W2.toestel.kan() ? 'Het alarm gaat ook af als de app dicht is.' : 'Houd deze pagina open, anders hoor je het alarm niet.'}</p>`;
    teken(Date.now());
  }
  function teken(nu) {
    let klaar = false;
    host.querySelectorAll('#tl [data-id]').forEach(el => {
      const t = s.l.find(x => x.id === el.dataset.id); if (!t) return;
      const r = over(t, nu), om = loopt(t) && r <= 0;
      if (om) { klaar = true; if (!t.gehoord) { t.gehoord = true; W2.toestel.timerWeg(t.id); bewaar(); } }
      el.classList.toggle('acc', om);
      el.querySelector('[data-tijd]').textContent = om ? (r < -60000 ? '−' + R.klok(-r) : '0:00') : R.klok(r, true);
      const p = el.querySelector('[data-pauze]'), w = om ? '+1 min' : loopt(t) ? 'Pauze' : 'Verder'; if (p.textContent !== w) p.textContent = w;
    });
    if (klaar && nu - piepT > 1400 && !document.hidden) { piepT = nu; geluid.alarm(); tril([200, 100, 200]); }
  }
  async function eigen() {
    const m = Math.floor(s.ms / 60000) % 60, u = Math.floor(s.ms / 3600000);
    const v = (n, l, w) => `<label class="f">${l}<input class="in num" name="${n}" inputmode="numeric" maxlength="2" value="${w}"></label>`;
    const ms = f => (+f.u * 3600 + +f.m * 60 + +f.s) * 1000;
    const r = await sheet('Eigen timer', `<label class="f">Naam<input class="in" name="naam" maxlength="40" placeholder="Pasta" autocomplete="off"></label><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">${v('u', 'Uren', u)}${v('m', 'Minuten', m)}${v('s', 'Seconden', Math.floor(s.ms / 1000) % 60)}</div>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Start', value: 'ok', check: f => (ms(f) >= 1000 && ms(f) <= 86400000 ? '' : 'Kies een tijd van 1 seconde tot 24 uur.') }]).done;
    if (r.value === 'ok') erbij(ms(r.form), r.form.naam.trim());
  }
  host.onclick = e => {
    const m = e.target.closest('[data-m]'), el = e.target.closest('[data-id]'), t = el && s.l.find(x => x.id === el.dataset.id), nu = Date.now();
    if (m) erbij(+m.dataset.m * 60000);
    else if (e.target.closest('[data-eigen]')) eigen();
    else if (t && e.target.closest('[data-weg]')) { s.l = s.l.filter(x => x !== t); W2.toestel.timerWeg(t.id); bewaar(); scherm(); }
    else if (t && e.target.closest('[data-pauze]')) {
      const r = over(t, nu); t.gehoord = false;
      if (loopt(t) && r > 0) { t.rest = r; t.eind = 0; W2.toestel.timerWeg(t.id); } else { t.eind = nu + (loopt(t) ? 60000 : t.rest); alarmAan(t); }
      bewaar(); teken(nu);
    }
  };
  scherm();
  return elkeTik(teken);
} };

// ---------------------------------------------------------------- stopwatch met rondes
GS.stopwatch = { naam: 'Stopwatch', groep: 'Tijd', pad: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14l3-3M12 6.5V3M9.5 3h5M18.5 7.5L20 6"/>', open(host) {
  const O = opslag('stopwatch', { sinds: 0, al: 0, rondes: [] }); let s = O.lees();
  const tijd = nu => s.al + (s.sinds ? nu - s.sinds : 0);
  function scherm() {
    const l = s.rondes, ms = l.map((t, i) => t - (i ? l[i - 1] : 0)), snel = Math.min(...ms), traag = Math.max(...ms);
    host.innerHTML = `<div class="mega" id="sw" style="font-size:clamp(48px,17vw,84px);padding:24px 0"></div><div class="btns"><button class="btn q" type="button" data-r>${s.sinds ? 'Ronde' : 'Wissen'}</button><button class="btn" type="button" data-s>${s.sinds ? 'Stop' : tijd(0) ? 'Verder' : 'Start'}</button></div>
      ${l.length ? `<div class="card">${ms.map((m, i) => `<div class="check" style="cursor:default"><span class="t">Ronde ${i + 1}${l.length > 1 && m === snel ? ' <span class="pill acc">snelst</span>' : l.length > 2 && m === traag ? ' <span class="pill">langzaamst</span>' : ''}</span><b class="num">${R.klokFijn(m)}</b></div>`).reverse().join('')}</div>` : ''}`;
    teken(Date.now());
  }
  const teken = nu => { $('#sw', host).textContent = R.klokFijn(tijd(nu)); };
  host.onclick = e => {
    const nu = Date.now();
    if (e.target.closest('[data-s]')) s = s.sinds ? Object.assign({}, s, { al: tijd(nu), sinds: 0 }) : Object.assign({}, s, { sinds: nu });
    else if (e.target.closest('[data-r]')) s = s.sinds ? Object.assign({}, s, { rondes: s.rondes.concat(tijd(nu)) }) : { sinds: 0, al: 0, rondes: [] };
    else return;
    tril(12); O.zet(s); W2.awake(!!s.sinds); scherm();
  };
  scherm(); W2.awake(!!s.sinds);
  const stop = elkeTik(teken);
  return () => { stop(); W2.awake(false); };
} };

// ---------------------------------------------------------------- intervaltimer
GS.interval = { naam: 'Intervaltimer', groep: 'Tijd', pad: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>', open(host) {
  const O = opslag('interval', { werk: 240, rust: 60, rondes: 5 }); let c = O.lees(), run = null, stop = null, vorigeS = -1, vorigeI = -1;
  const SOORT = { klaar: 'Maak je klaar', werk: 'Werk', rust: 'Rust' };
  const KEUS = [['Randori', 240, 60, 5], ['Ne-waza', 180, 30, 6], ['Tabata', 20, 10, 8], ['Kracht', 40, 80, 6]];
  function kies() {
    const tot = R.fases(c).reduce((a, f) => a + f.ms, 0);
    host.innerHTML = `<div class="chips">${KEUS.map(([n, w, r, x]) => `<button type="button" data-k="${w},${r},${x}" class="${c.werk === w && c.rust === r && c.rondes === x ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px">${plusMin('werk', R.klok(c.werk * 1000), 'werk')}${plusMin('rust', R.klok(c.rust * 1000), 'rust')}${plusMin('rondes', String(c.rondes), 'rondes')}</div>
      <button class="btn wide" type="button" data-start>Start (${R.klok(tot)} in totaal)</button>`;
  }
  function begin() {
    run = { l: R.fases(c), sinds: Date.now(), al: 0 }; vorigeI = -1; W2.awake(true);
    host.innerHTML = '<div class="fase" id="fs"></div><div class="btns"><button class="btn q" type="button" data-uit>Stoppen</button><button class="btn" type="button" data-pauze>Pauze</button></div><p class="muted mid" id="str" style="margin:0"></p>';
    stop = elkeTik(teken);
  }
  function teken(nu) {
    const x = R.interval(run.l, run.al + (run.sinds ? nu - run.sinds : 0));
    if (x.klaar) { geluid.alarm(); tril([400, 100, 400]); weg(); host.innerHTML = '<div class="fase werk"><b>Klaar! Goed gewerkt.</b></div><button class="btn wide" type="button" data-weer>Nog een keer</button>'; return; }
    const sec = Math.ceil(x.rest / 1000);
    if (x.i !== vorigeI) { if (vorigeI >= 0) { geluid.piep(x.fase.soort === 'werk' ? 1050 : 600, .5, 0, .3); tril(x.fase.soort === 'werk' ? [250] : [100, 80, 100]); } vorigeI = x.i; }
    else if (sec !== vorigeS && sec <= 3) geluid.piep(800, .09, 0, .22);
    if (sec === vorigeS && x.i === vorigeI && host.dataset.i === String(x.i)) return;
    vorigeS = sec; host.dataset.i = String(x.i);
    $('#fs', host).className = 'fase ' + x.fase.soort;
    $('#fs', host).innerHTML = `<b>${SOORT[x.fase.soort]}</b><div class="mega">${R.klok(x.rest, true)}</div><span>Ronde ${Math.max(1, x.fase.ronde)} van ${c.rondes}</span>`;
    const v = run.l[x.i + 1]; $('#str', host).textContent = v ? `Hierna: ${SOORT[v.soort].toLowerCase()}, ${R.klok(v.ms)}` : 'Laatste ronde';
  }
  function weg() { if (stop) stop(); stop = null; run = null; W2.awake(false); }
  host.onclick = e => {
    const k = e.target.closest('[data-k]'), p = e.target.closest('[data-plus],[data-min]');
    if (k) { const [werk, rust, rondes] = k.dataset.k.split(',').map(Number); c = { werk, rust, rondes }; }
    else if (p) {
      const id = p.dataset.plus || p.dataset.min, d = p.dataset.plus ? 1 : -1, st = id === 'rondes' ? 1 : c[id] + (d < 0 ? -1 : 0) >= 60 ? 15 : 5;
      c = Object.assign({}, c, { [id]: id === 'rondes' ? R.klem(c.rondes + d, 1, 50) : R.klem(c[id] + d * st, id === 'rust' ? 0 : 5, 3600) });
    }
    else if (e.target.closest('[data-start]')) return begin();
    else if (e.target.closest('[data-uit]')) { weg(); return kies(); }
    else if (e.target.closest('[data-weer]')) return kies();
    else if (e.target.closest('[data-pauze]')) { const nu = Date.now(); if (run.sinds) { run.al += nu - run.sinds; run.sinds = 0; } else run.sinds = nu; e.target.textContent = run.sinds ? 'Pauze' : 'Verder'; return; }
    else return;
    O.zet(c); kies();
  };
  kies();
  return weg;
} };

// ---------------------------------------------------------------- metronoom
GS.metronoom = { naam: 'Metronoom', groep: 'Tijd', pad: '<path d="M9 3h6l4 18H5zM12 15l6-9M7 15h10"/>', open(host) {
  const O = opslag('metronoom', { bpm: 100, maat: 4 }); let c = O.lees(), id = 0, volgende = 0, tel = 0, tikken = [], rij = [];
  const loopt = () => !!id;
  function scherm() {
    host.innerHTML = `<div class="maat" id="mt">${Array.from({ length: c.maat }, (_, i) => `<i class="${i ? '' : 'een'}"></i>`).join('')}</div><div><div class="mega" id="bpm">${c.bpm}</div><div class="muted mid">tellen per minuut</div></div>
      <input type="range" id="sl" min="30" max="260" value="${c.bpm}" aria-label="Tempo"><div class="btns"><button class="btn q" type="button" data-d="-1">−1</button><button class="btn q" type="button" data-tap>Tik het tempo</button><button class="btn q" type="button" data-d="1">+1</button></div>
      <button class="btn wide" type="button" data-s>${loopt() ? 'Stop' : 'Start'}</button><h2>Tellen per maat</h2>${kiesChips('maat', [1, 2, 3, 4, 5, 6, 8].map(n => [n, n]), c.maat)}`;
  }
  /** Tonen een stukje vooruit klaarzetten: zo blijft het ritme strak, ook als het scherm even hapert. */
  function vooruit() {
    const ac = geluid.klaar(); if (!ac) return;
    while (volgende < ac.currentTime + .15) { geluid.piep(tel % c.maat ? 800 : 1300, .035, volgende, .3); rij.push([volgende, tel % c.maat]); tel++; volgende += 60 / c.bpm; }
    while (rij.length && rij[0][0] <= ac.currentTime) { const n = rij.shift()[1]; $$('#mt i', host).forEach((el, i) => el.classList.toggle('nu', i === n)); }
  }
  function aan(ja) {
    clearInterval(id); id = 0; rij = [];
    if (ja) { const ac = geluid.klaar(); if (!ac) return toast('Geluid kan hier niet.'); volgende = ac.currentTime + .08; tel = 0; id = setInterval(vooruit, 25); }
    W2.awake(!!ja);
  }
  const zet = b => { c.bpm = R.klem(b, 30, 260); O.zet(c); $('#bpm', host).textContent = c.bpm; $('#sl', host).value = c.bpm; };
  host.oninput = e => { if (e.target.id === 'sl') zet(+e.target.value); };
  host.onclick = e => {
    const d = e.target.closest('[data-d]'), m = e.target.closest('[data-maat]');
    if (d) zet(c.bpm + +d.dataset.d);
    else if (m) { c.maat = +m.dataset.maat; tel = 0; O.zet(c); scherm(); }
    else if (e.target.closest('[data-s]')) { aan(!loopt()); scherm(); }
    else if (e.target.closest('[data-tap]')) { const nu = performance.now(); if (tikken.length && nu - tikken[tikken.length - 1] > 2200) tikken = []; tikken.push(nu); const b = R.tikTempo(tikken); if (b) zet(b); }
  };
  scherm();
  return () => aan(false);
} };

// ---------------------------------------------------------------- wereldklok
GS.wereldklok = { naam: 'Wereldklok', groep: 'Tijd', pad: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', open(host) {
  const O = opslag('wereldklok', { l: ['Bonaire', 'New York', 'Tokio'] }); let s = O.lees();
  const zone = n => (R.PLAATSEN.find(p => p[0] === n) || [])[1], hier = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function scherm() {
    const nu = Date.now(), h = R.zoneMin(hier, nu), f = (z, o) => new Intl.DateTimeFormat('nl-NL', Object.assign({ timeZone: z }, o)).format(nu), T = { hour: '2-digit', minute: '2-digit' }, DG = { weekday: 'long', day: 'numeric', month: 'long' };
    const l = s.l.filter(zone).map(n => ({ n, z: zone(n), m: R.zoneMin(zone(n), nu) - h })).sort((a, b) => a.m - b.m);
    host.innerHTML = `<div class="card mid"><div class="mega">${f(hier, T)}</div><div class="muted">Hier, ${f(hier, DG)}</div></div>
      <div class="list">${l.map(x => { const u = +f(x.z, { hour: '2-digit' }).replace(/\D/g, ''); return `<button class="row" type="button" data-n="${esc(x.n)}"><span class="ico">${u >= 7 && u < 20 ? '☀️' : '🌙'}</span><span class="grow"><b>${esc(x.n)}</b><span class="sub">${f(x.z, { weekday: 'long' })} · ${R.verschilTekst(x.m)}</span></span><b class="num" style="font:800 26px var(--f-display)">${f(x.z, T)}</b></button>`; }).join('')}</div>
      <button class="btn q wide" type="button" data-erbij>${icon('plus')}Plaats erbij</button>`;
  }
  host.onclick = async e => {
    const n = e.target.closest('[data-n]');
    if (n) { if (await bevestig(`<b>${esc(n.dataset.n)}</b> uit de wereldklok halen?`, 'Weghalen')) { s.l = s.l.filter(x => x !== n.dataset.n); O.zet(s); scherm(); } return; }
    if (!e.target.closest('[data-erbij]')) return;
    const sh = sheet('Welke plaats?', `<div class="chips">${R.PLAATSEN.filter(p => !s.l.includes(p[0])).map(p => `<button type="button" data-p="${esc(p[0])}">${esc(p[0])}</button>`).join('')}</div>`, []);
    sh.el.addEventListener('click', x => { const b = x.target.closest('[data-p]'); if (b) sh.close(b.dataset.p); });
    const p = (await sh.done).value; if (p) { s.l.push(p); O.zet(s); scherm(); }
  };
  scherm();
  let min = new Date().getMinutes();
  const id = setInterval(() => { const m = new Date().getMinutes(); if (m !== min) { min = m; scherm(); } }, 1000);
  return () => clearInterval(id);
} };
