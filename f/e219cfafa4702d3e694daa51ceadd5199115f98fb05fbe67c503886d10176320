/* W2 Apps — Kasteelkeuken: tekenen en besturen. Speler 1: pijltjes en OK (of controller 1). Speler 2: w a s d en e (controller 2, tools/web/tv.js). */
(function () {
  'use strict';
  const K = window.KEUKEN, H = window.W2Spel, TV = window.W2TV, app = document.getElementById('app'), $ = id => document.getElementById(id), KEY = 'w2-kasteelkeuken', C = 56, OX = 116, OY = 104;
  const V = H.lees(KEY, { spelers: 2, best: {}, geluid: true }), bewaar = () => H.bewaar(KEY, V), tone = H.toon({ aan: () => V.geluid, vol: 0.1, aanzet: 0.01 });
  const KLEUR = ['#ffd23f', '#5fb0ff'], KN = { ArrowUp: [0, 'U'], ArrowDown: [0, 'D'], ArrowLeft: [0, 'L'], ArrowRight: [0, 'R'], Enter: [0, 'A'], ' ': [0, 'A'], w: [1, 'U'], s: [1, 'D'], a: [1, 'L'], d: [1, 'R'], e: [1, 'A'] };
  let G = null, view = 'menu', in_ = [new Set(), new Set()], last = 0, pauze = false, ctx = null, vloer = null;
  const ster = (nr, n) => (V.best[n + '-' + nr] ? K.sterren(nr, V.best[n + '-' + nr], n) : 0), open = nr => nr === 0 || ster(nr - 1, 1) > 0 || ster(nr - 1, 2) > 0;

  // ---------------------------------------------------------------- tekenen
  const plaatjes = {};
  /** Emoji één keer tekenen en daarna kopiëren: dat scheelt een tv veel werk. */
  function em(e, x, y, m, dof) { const s = e + m; let p = plaatjes[s]; if (!p) { p = plaatjes[s] = document.createElement('canvas'); p.width = p.height = Math.ceil(m * 1.5); const c = p.getContext('2d'); c.font = m + 'px system-ui,"Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, p.width / 2, p.height / 2 + m * 0.06); } if (dof) ctx.globalAlpha = dof; ctx.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2)); ctx.globalAlpha = 1; }
  function vlak(c, x, y, w, h, r, k) { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  const VAK = { '#': '#8b6a4a', S: '#b98d5e', V: '#3a3540', B: '#7a5d86', X: '#2f7a55', P: '#5a5560' };
  /** De keuken zelf verandert niet tijdens een dienst: één keer tekenen. */
  function maakVloer() {
    vloer = document.createElement('canvas'); vloer.width = 960; vloer.height = 540; const c = vloer.getContext('2d'); c.fillStyle = '#1b1420'; c.fillRect(0, 0, 960, 540); const oud = ctx; ctx = c;
    for (let y = 0; y < K.H; y++) for (let x = 0; x < K.B; x++) {
      const v = G.kaart[y][x], X = OX + x * C, Y = OY + y * C; if (v === '.') { c.fillStyle = (x + y) % 2 ? '#d9c9a8' : '#cdbb97'; c.fillRect(X, Y, C, C); continue; }
      const kist = K.KIST[v]; vlak(c, X, Y + 4, C, C - 4, 6, '#0005'); vlak(c, X + 1, Y, C - 2, C - 8, 7, kist ? '#a5763f' : VAK[v] || VAK['#']); c.fillStyle = '#ffffff22'; c.fillRect(X + 6, Y + 3, C - 12, 3);
      if (kist) { vlak(c, X + 7, Y + 7, C - 14, C - 22, 5, '#6d4b22'); em(K.DING[kist][0], X + C / 2, Y + 22, 28); }
      if (v === 'S') { vlak(c, X + 8, Y + 9, C - 16, C - 26, 6, '#e8cf9c'); em('🔪', X + C - 13, Y + 14, 15); }
      if (v === 'V') { c.strokeStyle = '#ff7a3d'; c.lineWidth = 3; c.beginPath(); c.arc(X + C / 2, Y + 24, 18, 0, 7); c.stroke(); }
      if (v === 'B') { for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#d9d4e4' : '#fff'; c.beginPath(); c.ellipse(X + C / 2, Y + 30 - i * 5, 18, 10, 0, 0, 7); c.fill(); } }
      if (v === 'P') em('🗑️', X + C / 2, Y + 24, 28); if (v === 'X') em('🛎️', X + C / 2, Y + 23, 26);
    } ctx = oud;
  }
  function deel(d, x, y, m) { const [t, s] = d.split(':'); if (s === 'b') { ctx.fillStyle = '#a34d12'; ctx.beginPath(); ctx.arc(x, y, m * 0.6, 0, 7); ctx.fill(); } em(K.DING[t][0], x, y, m, s === 'x' ? 0.25 : 1); if (s === 'g') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - m * 0.45, y - m * 0.35); ctx.lineTo(x + m * 0.3, y + m * 0.4); ctx.moveTo(x - m * 0.1, y - m * 0.5); ctx.lineTo(x + m * 0.5, y + m * 0.15); ctx.stroke(); } }
  function ding(d, x, y, m) {
    if (d.t !== 'bord') { if (d.s === 'x') { ctx.fillStyle = '#16121a'; ctx.beginPath(); ctx.arc(x, y, m * 0.55, 0, 7); ctx.fill(); em('💨', x, y - 4, m * 0.7); } else deel(d.t + ':' + d.s, x, y, m); return; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, m * 0.78, 0, 7); ctx.fill(); ctx.strokeStyle = '#b9b2c9'; ctx.lineWidth = 2; ctx.stroke(); const n = d.op.length; d.op.forEach((o, i) => { const h = i / n * 6.283 - 1.57, r = n > 1 ? m * 0.36 : 0; deel(o, x + Math.cos(h) * r, y + Math.sin(h) * r, m * (n > 1 ? 0.52 : 0.8)); });
  }
  function balk(x, y, f, k) { vlak(ctx, x - 20, y, 40, 8, 4, '#000b'); if (f > 0) vlak(ctx, x - 18, y + 2, 36 * Math.min(1, f), 4, 2, k); }
  function bonnen() {
    G.bon.forEach((b, i) => { const g = K.GERECHT[b.g], x = 24 + i * 152, f = b.t / b.van; vlak(ctx, x, 12, 144, 80, 10, f < 0.25 ? '#ffd9cf' : '#fff8e6'); ctx.fillStyle = '#2b2018'; ctx.font = '700 15px Figtree,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(g[0], x + 10, 31); g[1].forEach((d, j) => deel(d, x + 26 + j * 42, 56, 25)); ctx.fillStyle = '#0002'; ctx.fillRect(x + 8, 80, 128, 6); ctx.fillStyle = f < 0.25 ? '#c4372b' : f < 0.5 ? '#d08a1a' : '#2f8a55'; ctx.fillRect(x + 8, 80, 128 * f, 6); });
    ctx.textAlign = 'right'; ctx.fillStyle = G.t < 20 ? '#ff9d8a' : '#fff'; ctx.font = '800 32px "Bricolage Grotesque",sans-serif'; ctx.fillText(Math.floor(G.t / 60) + ':' + String(Math.floor(G.t % 60)).padStart(2, '0'), 936, 44); ctx.fillStyle = '#ffc861'; ctx.font = '800 24px "Bricolage Grotesque",sans-serif'; ctx.fillText(G.punten, 936, 76);
  }
  function teken(t) {
    ctx.drawImage(vloer, 0, 0);
    for (const k of Object.keys(G.op)) { const x = OX + (k % K.B + 0.5) * C, y = OY + (Math.floor(k / K.B)) * C + 22; ding(G.op[k], x, y, 26); if (G.snij[k]) balk(x, y + 18, G.snij[k] / K.SNIJ, '#5ee06a'); }
    for (const k of Object.keys(G.pan)) { const p = G.pan[k], x = OX + (k % K.B + 0.5) * C, y = OY + Math.floor(k / K.B) * C + 24, br = (p.t - K.BAK) / G.brand; ctx.fillStyle = '#17141c'; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill(); ding({ t: p.d.t, s: br >= 1 ? 'x' : br >= 0 ? 'b' : 'g' }, x, y, 24); if (br < 0) balk(x, y + 20, p.t / K.BAK, '#5ee06a'); else if (br < 1) { balk(x, y + 20, br, '#ff6b4a'); if (br > 0.45 && Math.floor(t / 200) % 2) em('⚠️', x + 16, y - 18, 20); } }
    G.sp.slice().sort((a, b) => a.y - b.y).forEach(s => {
      const i = G.sp.indexOf(s), x = OX + s.x * C, y = OY + s.y * C, hup = s.liep ? Math.abs(Math.sin(s.liep * 11)) * 4 : 0, v = K.voor(G, s); if (v) { ctx.strokeStyle = KLEUR[i]; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(OX + v[0] * C + 2, OY + v[1] * C + 1, C - 4, C - 9, 7); ctx.stroke(); }
      ctx.fillStyle = '#0004'; ctx.beginPath(); ctx.ellipse(x, y + 17, 17, 7, 0, 0, 7); ctx.fill(); vlak(ctx, x - 15, y - 14 - hup, 30, 32, 13, KLEUR[i]); vlak(ctx, x - 9, y + 1 - hup, 18, 15, 5, '#fff'); ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, y - 17 - hup, 13, 0, 7); ctx.fill();
      vlak(ctx, x - 11, y - 33 - hup, 22, 10, 4, '#fff'); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 7, y - 35 - hup, 7, 0, 7); ctx.arc(x + 7, y - 35 - hup, 7, 0, 7); ctx.arc(x, y - 39 - hup, 8, 0, 7); ctx.fill();
      if (s.dy >= 0) { ctx.fillStyle = '#2b2018'; ctx.beginPath(); ctx.arc(x - 5 + s.dx * 4, y - 17 - hup, 2, 0, 7); ctx.arc(x + 5 + s.dx * 4, y - 17 - hup, 2, 0, 7); ctx.fill(); }
      if (s.hand) ding(s.hand, x + s.dx * 17, y + (s.dy < 0 ? -8 : 6) - hup, 24); if (s.bezig && Math.floor(t / 130) % 2) em('🔪', x + s.dx * 20, y - 14 + s.dy * 14, 20);
    });
    G.meld.forEach(m => { ctx.globalAlpha = Math.min(1, m.t * 2); ctx.textAlign = 'center'; ctx.font = '800 20px "Bricolage Grotesque",sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#1b1420'; const x = Math.min(880, OX + (m.x + 0.5) * C), y = OY + m.y * C - (1.2 - m.t) * 24 + 12; ctx.strokeText(m.tekst, x, y); ctx.fillStyle = m.soort === 'goed' || m.soort === 'pan' ? '#a6f0b6' : '#ffb3a3'; ctx.fillText(m.tekst, x, y); ctx.globalAlpha = 1; });
    bonnen();
  }
  const GELUID = { goed: [660, 880], pan: [880], brand: [160], fout: [200, 150] };
  function ronde(t) {
    if (view !== 'spel') return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (!pauze) { const was = G.meld.slice(); K.stap(G, dt, in_.map(s => ({ x: s.has('R') - s.has('L'), y: s.has('D') - s.has('U'), a: s.has('A') }))); G.meld.filter(m => !was.includes(m)).forEach(m => GELUID[m.soort].forEach((f, i) => tone(f, 0.15, 'triangle', 0.12, i * 0.09))); G.sp.forEach(s => { if (s.net) { tone(s.net > 0 ? 420 : 190, 0.05, 'square', 0.04); s.net = 0; } }); teken(t); if (G.klaar) { einde(); return; } }
    requestAnimationFrame(ronde);
  }

  // ---------------------------------------------------------------- schermen
  const st = n => '⭐'.repeat(n) + '<span class="dof">' + '⭐'.repeat(3 - n) + '</span>', blad = h => { const b = $('blad'); b.innerHTML = h ? `<div class="scrim"><div class="sheet" role="dialog">${h}</div></div>` : ''; };
  function menu() {
    view = 'menu'; const n = V.spelers; app.innerHTML = `<div class="wrap"><header><button class="back" data-a="exit">‹ W2 TV</button><h1>🍳 Kasteelkeuken</h1><div class="seg"><button data-a="sp" data-n="1" class="${n === 1 ? 'aan' : ''}">Alleen</button><button data-a="sp" data-n="2" class="${n === 2 ? 'aan' : ''}">Met z’n tweeën</button></div></header>
      <p class="lead">De koning heeft honger. Haal spullen uit de kisten, snijd, bak, doe alles op één bord en breng het naar de bel.</p>
      <div class="levels">${K.LEVEL.map((l, i) => `<button data-a="speel" data-i="${i}" ${open(i) ? '' : 'disabled'} ${open(i) && !(open(i + 1) && K.LEVEL[i + 1]) ? 'data-tv-eerst' : ''}><b>${i + 1}. ${l.naam}</b><small>${open(i) ? l.uitleg : 'Haal eerst een ster in de vorige keuken.'}</small><span>${open(i) ? st(ster(i, n)) : '🔒'}</span></button>`).join('')}</div>
      <div class="hoe"><p><b>Lopen</b> stick of pijltjes</p><p><b>✕ of OK</b> pakken, neerleggen, uitgeven</p><p><b>Snijden</b> met lege handen voor de plank staan</p></div></div><div id="blad"></div>`;
  }
  function speel(i) {
    G = K.nieuw(i, V.spelers); view = 'spel'; pauze = true; last = 0; in_ = [new Set(), new Set()]; app.innerHTML = '<canvas id="cv" width="960" height="540"></canvas><div id="blad"></div>'; ctx = $('cv').getContext('2d'); maakVloer(); teken(0); W2.awake(true);
    const l = G.L, g = l.menu.map(m => `<div class="recept"><b>${K.GERECHT[m][0]}</b><span>${K.GERECHT[m][1].map(d => { const [t, s] = d.split(':'); return K.DING[t][0] + ' ' + { r: 'zo', g: 'snijden', b: 'snijden en bakken' }[s]; }).join('<br>')}</span></div>`).join(''); const doel = d => Math.ceil(d * (V.spelers === 1 ? K.ALLEEN : 1));
    blad(`<h2>${l.naam}</h2><p>${l.uitleg}</p><div class="recepten">${g}</div><p class="muted">⭐ ${doel(l.doel[0])} · ⭐⭐ ${doel(l.doel[1])} · ⭐⭐⭐ ${doel(l.doel[2])} punten</p><div class="rij"><button class="btn" data-a="start" data-tv-eerst>Schort om, beginnen!</button><button class="btn quiet" data-a="menu">Terug</button></div>`); requestAnimationFrame(ronde);
  }
  function einde() {
    const s = K.sterren(G.nr, G.punten, G.n), k = G.n + '-' + G.nr, record = G.punten > (V.best[k] || 0); if (record) { V.best[k] = G.punten; bewaar(); } [523, 659, 784].slice(0, Math.max(1, s)).forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.15));
    blad(`<div class="reus">${st(s)}</div><h2>${s ? 'De koning is tevreden!' : 'De koning heeft nog honger'}</h2><p><b>${G.punten} punten</b>, ${G.goed} ${G.goed === 1 ? 'gerecht' : 'gerechten'} uitgegeven, ${G.mis} keer mis.${record && G.punten ? ' Een nieuw record!' : ''}</p><div class="rij">${s && K.LEVEL[G.nr + 1] ? `<button class="btn" data-a="speel" data-i="${G.nr + 1}" data-tv-eerst>Volgende keuken</button>` : ''}<button class="btn ${s && K.LEVEL[G.nr + 1] ? 'quiet' : ''}" data-a="speel" data-i="${G.nr}">Nog een keer</button><button class="btn quiet" data-a="menu">Alle keukens</button></div>`); view = 'klaar';
  }
  function stop() { pauze = true; in_ = [new Set(), new Set()]; blad('<h2>Pauze</h2><div class="rij"><button class="btn" data-a="start" data-tv-eerst>Verder koken</button><button class="btn quiet" data-a="menu">Stoppen</button></div>'); }
  const KNOP = { exit() { if (TV) TV.terug(); else W2.terug('../index.html'); }, sp(b) { V.spelers = +b.dataset.n; bewaar(); menu(); }, speel(b) { speel(+b.dataset.i); }, start() { blad(''); pauze = false; last = 0; in_ = [new Set(), new Set()]; }, menu };
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) KNOP[b.dataset.a](b); });
  const toets = neer => e => { const k = KN[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k || view !== 'spel' || pauze) return; e.preventDefault(); const p = G.n === 1 ? 0 : k[0]; if (neer) in_[p].add(k[1]); else in_[p].delete(k[1]); };
  addEventListener('keydown', toets(true)); addEventListener('keyup', toets(false)); addEventListener('blur', () => { if (view === 'spel' && !pauze) stop(); });
  /** Voor tv.js: lopen er nu spelers rond? */
  window.keukenLoopt = () => view === 'spel' && !pauze;
  window.__w2back = () => { if (view === 'menu') return false; if (view === 'spel' && !pauze) stop(); else menu(); return true; };
  window.__keuken = { G: () => G, V }; menu();
})();
