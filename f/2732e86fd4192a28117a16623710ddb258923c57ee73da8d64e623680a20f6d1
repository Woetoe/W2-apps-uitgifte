// Ontsnap uit het kasteel: de schermen. Iedere telefoon laat alleen zijn eigen helft zien.
(function () {
  'use strict';
  const O = window.ONTS, T = window.ONTSTeken, H = window.W2Spel, esc = H.esc, app = document.getElementById('app'), KEY = 'w2-ontsnap';
  const V = H.lees(KEY, { lengte: 'kort', geluid: true, best: {} }), bewaar = () => H.bewaar(KEY, V), tone = H.toon({ aan: () => V.geluid, vol: 0.12, aanzet: 0.01 }), buzz = H.tril(() => V.geluid);
  const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>', GLOED = { slot: '#4a4f86', galerij: '#6d3b6f', kelder: '#3a3a52', boeken: '#6b4a2c', keuken: '#2f6b4a', toren: '#3a5c8c', raam: '#7a4a8c' };
  let view = 'thuis', verschil = 0, weg = new Set(), wegVoor = '', speelt = 0, fel = -1, felT = 0, stoppen = 0, gemeld = '';
  const nu = () => Date.now() + verschil, klokt = s => (s < 0 ? '-' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');
  const D = window.W2Duo('ontsnap', {
    sleutel: 'w2-ontsnap-net', bezig: s => !!s.S && !s.S.uit,
    nieuw: () => ({ nu: Date.now(), S: O.nieuw(V.lengte, 1 + Math.floor(Math.random() * 1e6), Date.now()) }),
    actie(s, p, a) { if (a.k === 'stop') { s.S.uit = { t: O.op(s.S, Date.now()), gestopt: true }; return true; } const ja = O.doe(s.S, p, a, Date.now()); s.nu = Date.now(); return ja; },
    stand(s, vorige) {
      if (D.ik() === 1) verschil = s.nu ? Math.min(6e8, s.nu - Date.now()) : 0; if (view === 'thuis') return; view = 'spel'; const l = s.S.laatst;
      if (vorige && l && l.nr !== gehoord) { gehoord = l.nr; if (l.u === 'fout') { tone(150, 0.3, 'sawtooth', 0.1); buzz([60, 40, 60]); toast('Dat klopt niet. ' + O.STRAF + ' seconden erbij'); app.classList.add('schud'); setTimeout(() => app.classList.remove('schud'), 400); } else if (l.u === 'goed') { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.1)); buzz(80); } else tone(520, 0.05, 'triangle', 0.05); }
      else if (l) gehoord = l.nr; teken();
    },
    teken() { if (view === 'lobby') lobby(); else if (view === 'spel') teken(); }
  });
  let gehoord = 0;
  function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
  const gloed = id => document.documentElement.style.setProperty('--gloed', GLOED[id] || '#4a4f86');

  // ---------------------------------------------------------------- menu en lobby
  function thuis() {
    view = 'thuis'; gloed(''); app.innerHTML = `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Spellen</button></div><div class="grootem" style="margin:0">🏰</div><h1 class="midden">Ontsnap uit het kasteel</h1>
      <p class="muted">Een escaperoom voor twee, ieder op zijn eigen telefoon. Jullie zien allebei iets anders. De enige manier om eruit te komen is praten: <b>niet bij elkaar kijken!</b> Zit je niet bij elkaar, bel dan.</p>
      <div><div class="lab">Hoe lang?</div><div class="seg">${Object.entries(O.LENGTE).map(([k, l]) => `<button data-a="lengte" data-w="${k}" class="${V.lengte === k ? 'aan' : ''}">${l.naam}: ${l.ids.length} kamers, ${l.min} minuten</button>`).join('')}</div>${V.best[V.lengte] ? `<p class="muted small" style="margin-top:6px">Jullie snelste: ${klokt(V.best[V.lengte])}</p>` : ''}</div>
      <button class="btn" data-a="lobby">Samen spelen</button><button class="btn quiet" data-a="geluid">${V.geluid ? '🔊 Geluid staat aan' : '🔇 Geluid staat uit'}</button>
      <div class="vlak"><b>Zo werkt het</b><p class="small muted">In elke kamer staat de een aan de knoppen en heeft de ander de aanwijzingen. Daarna wissel je. Een fout kost ${O.STRAF} seconden, een hint ${O.TIP}. De oplossingen zijn elke keer anders, dus je kunt het vaker spelen.</p></div></div>`;
  }
  function lobby() { const t = document.activeElement; if (t && t.id === 'ng-name' && D.net.status === 'idle') return; app.innerHTML = `<div class="wrap"><div><button class="back" data-a="thuis">${TERUG} Terug</button></div><h2>Samen spelen</h2>${D.net.lobbyHTML(O.LENGTE[V.lengte].naam.toLowerCase() + ', ' + O.LENGTE[V.lengte].ids.length + ' kamers')}</div>`; }

  // ---------------------------------------------------------------- het spel
  function teken() {
    if (!D.stand) return; const S = D.stand.S, ik = D.ik(), y = scrollY, K = O.kamer(S.ids[S.i]), rol = O.rol(S, ik); gloed(S.ids[S.i]); let h;
    if (S.uit) h = vEinde(S); else if (S.fase === 'verhaal') h = vVerhaal(S, K, rol); else { if (wegVoor !== S.i + '-' + S.zaad) { wegVoor = S.i + '-' + S.zaad; weg = new Set(); fel = -1; clearTimeout(felT); } h = vKop(S, K) + `<div class="doel">${K.id === 'toren' ? 'Jullie hebben allebei een klok en twee hendels.' : K.id === 'boeken' ? 'Jullie hebben allebei aanwijzingen. ' + (rol ? esc(D.ander()) + ' zet de boeken neer.' : 'Jij zet de boeken neer.') : rol ? 'Jij hebt de aanwijzingen. ' + esc(D.ander()) + ' staat aan de knoppen.' : 'Jij staat aan de knoppen. ' + esc(D.ander()) + ' heeft de aanwijzingen.'}</div>` + KAMER[K.id](S.d, rol) + (S.tipOpen[ik] ? `<div class="doel">💡 ${K.hint[rol]}</div>` : `<button class="btn quiet" data-a="tip">💡 Hint (kost ${O.TIP} seconden)</button>`); }
    app.innerHTML = `<div class="wrap">${h}${!D.verbonden() && !S.uit ? '<div class="weg-net"><span>Verbinding met ' + esc(D.ander()) + ' kwijt</span><button class="btn" data-a="netweer">Opnieuw</button></div>' : ''}</div>`; scrollTo(0, S.fase === 'verhaal' || S.uit ? 0 : y); klokje();
  }
  const vKop = (S, K) => `<div class="kop"><h2>${K.e} ${K.naam}</h2><span class="tijd" id="tijd"></span><button class="kn" data-a="stop" aria-label="Stoppen">✕</button></div><div class="stap">${S.ids.map((_, i) => `<i class="${i <= S.i ? 'aan' : ''}"></i>`).join('')}</div>`;
  const vVerhaal = (S, K, rol) => `${S.i ? '<p class="midden" style="color:var(--good);font-weight:800;margin-top:5vh">✓ Gelukt! De deur gaat open.</p>' : ''}<div class="grootem" ${S.i ? 'style="margin-top:0"' : ''}>${K.e}</div><h1 class="midden">${K.naam}</h1><p class="midden muted">Kamer ${S.i + 1} van ${S.ids.length}</p><p style="font-size:17px">${K.verhaal}</p><div class="doel">${K.id === 'toren' ? 'Jullie draaien allebei tegelijk.' : rol ? 'Jij krijgt de aanwijzingen.' : 'Jij staat aan de knoppen.'}</div><button class="btn" data-a="binnen">${S.i ? 'Naar binnen' : 'Beginnen, de klok gaat lopen'}</button>`;
  function vEinde(S) {
    const u = S.uit; if (u.gestopt) return `<div class="grootem">🚪</div><h1 class="midden">Gestopt</h1><p class="midden muted">Jullie kwamen tot kamer ${S.i + 1} van ${S.ids.length}.</p>${knoppen()}`; const n = O.sterren(S);
    if (gemeld !== S.zaad + '') { gemeld = S.zaad + ''; if (window.W2Potje) W2Potje.klaar('ontsnap', u.optijd ? 'w' : 'v', { id: ('ontsnap' + String(S.zaad).toLowerCase().replace(/[^a-z0-9]/g, '') + '00000000').slice(0, 24) }); if (!V.best[S.lengte] || u.t < V.best[S.lengte]) { V.best[S.lengte] = u.t; bewaar(); } }
    return `<div class="grootem">🎉</div><h1 class="midden">${u.optijd ? 'Jullie zijn vrij!' : 'Eruit, maar te laat'}</h1><div class="sterren">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div><p class="midden muted">${u.optijd ? 'De poort valt achter jullie dicht. Het Zwarte Hof staat er beteuterd bij.' : 'Het Zwarte Hof stond al bij de poort te wachten, met thee.'}</p><div class="vlak"><div class="stand"><span>Tijd, met straf</span><b>${klokt(u.t)}</b><span>Fouten</span><b>${S.fouten}</b><span>Hints</span><b>${S.tips}</b><span>Snelste tijd</span><b>${klokt(V.best[S.lengte])}</b></div></div><p class="small muted midden">Sterren: ontsnapt, op tijd, en hooguit twee fouten zonder hints.</p>${knoppen()}`;
  }
  const knoppen = () => '<div class="btnrow"><button class="btn quiet" data-a="klaar">Stoppen</button><button class="btn" data-a="weer">Nog een keer</button></div>';
  function klokje() { const e = document.getElementById('tijd'); if (!e || !D.stand) return; const o = O.over(D.stand.S, nu()); e.textContent = klokt(o); e.classList.toggle('krap', o < 60); }
  setInterval(klokje, 500);

  // ---------------------------------------------------------------- de kamers
  const KAMER = {
    slot: (d, rol) => (rol ? `<div class="perk"><div class="boekjes">${d.boek.map(n => `<div>${T.teken(n, '#4a3010')}${d.cijfer[n]}</div>`).join('')}</div></div><p class="muted small">Dit papier zegt welk cijfer bij welk teken hoort. ${esc(D.ander())} ziet er vier van op het slot.</p>` : `<div class="vlak"><div class="slot">${d.teken.map((n, i) => `<div>${T.teken(n)}<button data-d="wiel" data-i="${i}" data-r="1" aria-label="Hoger">▲</button><div class="cf">${d.wiel[i]}</div><button data-d="wiel" data-i="${i}" data-r="-1" aria-label="Lager">▼</button></div>`).join('')}</div></div><button class="btn" data-d="open">🗝️ Slot openen</button>`),
    galerij: (d, rol) => (rol ? `<div class="perk">${d.tips.map((t, i) => `<div class="rg"><span class="nr">${i + 1}</span><span>${O.zinKop(t)}</span></div>`).join('')}</div>` : `<div class="gal">${d.koppen.map((k, i) => `<button data-a="${stoppen === 100 + i ? '' : 'kop'}" data-i="${i}" class="${weg.has(i) ? 'weg' : ''}">${T.kop(k)}</button>`).join('')}</div><p class="muted small">Tik op een portret om het weg te strepen. Weet je zeker wie het is? Streep dan alle andere weg.</p><button class="btn" data-a="wijs" ${weg.size === 8 ? '' : 'disabled'}>Dit is de verrader</button>`),
    kelder: (d, rol) => (rol ? T.dool(d, true) + '<p class="muted small">Dikke lijnen zijn muren. Jij ziet niet waar de ander staat: vraag het.</p>' : T.dool(d, false) + '<div class="pijl"><span></span><button data-d="loop" data-r="0" aria-label="Omhoog">▲</button><span></span><button data-d="loop" data-r="3" aria-label="Links">◀</button><button data-d="loop" data-r="2" aria-label="Omlaag">▼</button><button data-d="loop" data-r="1" aria-label="Rechts">▶</button></div>'),
    boeken(d, rol) {
      const tips = `<div class="perk">${d.tips[rol].map(t => `<div class="rg"><span class="nr">✦</span><span>${O.zinBoek(t)}</span></div>`).join('')}</div>`; if (rol) return tips + '<p class="muted small">De ander heeft ook aanwijzingen. Alleen samen kloppen ze.</p>';
      const b = (i, a) => `<button class="boek ${T.BOEK[i][1] ? 'licht' : ''}" style="background:${T.BOEK[i][0]}" data-d="boek" data-i="${i}" aria-label="${a} ${O.KLEUREN[i]} boek">${['rood', 'blauw', 'groen', 'geel', 'wit', 'paars'][i]}</button>`;
      return tips + `<div class="vlak"><div class="plank">${[0, 1, 2, 3, 4].map(i => (d.rij[i] == null ? `<div class="leeg">${i + 1}</div>` : b(d.rij[i], 'Terugpakken:'))).join('')}</div><div class="plank">${d.boek.map(i => (d.rij.includes(i) ? '<span></span>' : b(i, 'Op de plank:'))).join('')}</div></div><button class="btn" data-d="klaar" ${d.rij.length === 5 ? '' : 'disabled'}>Zo staan ze goed</button>`;
    },
    keuken: (d, rol) => (rol ? `<div class="perk"><b>Het ontsnapdrankje</b>${d.regels.map((q, i) => `<div class="rg"><span class="nr">${i + 1}</span><span>${O.zinRegel(q)}<br><b>Ja:</b> ${T.SPUL[q[1]]} ${O.SPUL[q[1]]} &nbsp; <b>Nee:</b> ${T.SPUL[q[2]]} ${O.SPUL[q[2]]}</span></div>`).join('')}</div>` : `${T.keuken(d.zien)}<p class="midden" style="font-size:24px;min-height:34px">${d.rij.map(i => T.SPUL[i]).join(' ') || '<span class="muted small">Doe vier dingen in de ketel, in de goede volgorde</span>'}</p><div class="spul">${d.spul.map(i => `<button data-d="spul" data-i="${i}" ${d.rij.includes(i) ? 'disabled' : ''}><span class="em">${T.SPUL[i]}</span>${O.SPUL[i]}</button>`).join('')}</div>`),
    toren: (d, rol) => `${T.klok(d.klok[rol], d.doel[rol])}<p class="midden muted small">Dit is jouw klok. De wijzer moet naar de ster. ${esc(D.ander())} kan hem draaien.</p><div class="btnrow"><button class="btn" data-d="hendel">Klok van ${esc(D.ander())}<br><small>${d.stap[rol]} uur verder</small></button><button class="btn quiet" data-d="beide">Allebei de klokken<br><small>${d.beide[rol]} uur verder</small></button></div>`,
    raam(d, rol) {
      const st = `<p class="midden"><b>Ronde ${d.ronde + 1} van 3</b></p>`; if (rol) return st + `<div class="raam">${d.kleur.map((k, i) => `<div class="kl${k} ${fel === i ? 'fel' : ''}"></div>`).join('')}</div><button class="btn" data-a="licht">${felT ? 'Kijk goed…' : '🌙 Laat het maanlicht zien'}</button><p class="muted small">${d.liedjes[d.ronde].length} ruiten lichten een voor een op. Je mag zo vaak kijken als je wilt.</p>`;
      return st + `<div class="raam">${[0, 1, 2].map(r => [2, 1, 0].map(k => { const i = r * 3 + k; return `<button class="kl${d.kleur[i]}" data-d="ruit" data-i="${i}" aria-label="${['rood', 'blauw', 'geel'][d.kleur[i]]}"></button>`; }).join('')).join('')}</div><p class="midden" style="font-size:22px">${'🟢'.repeat(d.rij.length)}${'⚪'.repeat(d.liedjes[d.ronde].length - d.rij.length)}</p>`;
    }
  };
  /** Het maanlicht springt over de ruiten (alleen op de telefoon van de lezer). */
  function licht() { if (felT) return; const S = D.stand.S, l = S.d.liedjes[S.d.ronde], ronde = S.d.ronde; let i = 0; const uit = () => { fel = -1; teken2(); felT = setTimeout(aan, 180); }, aan = () => { if (D.stand.S !== S && (D.stand.S.ids[D.stand.S.i] !== 'raam' || D.stand.S.fase !== 'kamer' || D.stand.S.d.ronde !== ronde) || i >= l.length) { felT = 0; fel = -1; if (view === 'spel') teken(); return; } fel = l[i++]; tone(330 + fel * 55, 0.4, 'triangle', 0.1); teken2(); felT = setTimeout(uit, 620); }; felT = setTimeout(aan, 350); teken(); }
  function teken2() { document.querySelectorAll('.raam>div').forEach((e, i) => e.classList.toggle('fel', i === fel)); }

  const KNOP = {
    exit() { W2.terug('../index.html#spellen'); }, thuis() { if (D.net.status !== 'connected') D.net.stopSearching(); thuis(); }, lengte(b) { V.lengte = b.dataset.w; bewaar(); thuis(); }, geluid() { V.geluid = !V.geluid; bewaar(); thuis(); },
    lobby() { view = 'lobby'; if (window.W2) W2.awake(true); if (D.verbonden() && D.stand) { view = 'spel'; if (D.stand.S.uit) D.opnieuw(); else teken(); return; } lobby(); },
    binnen() { D.doe({ k: 'binnen' }); }, tip() { D.doe({ k: 'tip' }); }, kop(b) { const i = +b.dataset.i; if (weg.has(i)) weg.delete(i); else weg.add(i); teken(); }, wijs() { const i = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(x => !weg.has(x)); weg = new Set(); D.doe({ k: 'kop', i }); }, licht,
    stop(b) { if (stoppen < Date.now() - 3000) { stoppen = Date.now(); toast('Tik nog eens om voor jullie allebei te stoppen'); b.style.background = 'var(--warn)'; return; } stoppen = 0; D.doe({ k: 'stop' }); },
    weer() { D.opnieuw(); }, klaar() { D.weg(); if (window.W2) W2.awake(false); thuis(); }, netweer() { view = 'lobby'; D.net.reconnect(); lobby(); }
  };
  document.body.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-d]'); if (!b || b.disabled) return; if (view === 'lobby' && D.net.handleClick(b)) return; if (b.dataset.d) { const a = { k: b.dataset.d }; if (b.dataset.i != null) a.i = +b.dataset.i; if (b.dataset.r != null) { if (a.k === 'wiel') a.d = +b.dataset.r; else a.r = +b.dataset.r; } D.doe(a); return; } if (KNOP[b.dataset.a]) KNOP[b.dataset.a](b); });
  document.body.addEventListener('input', e => { if (view === 'lobby') D.net.handleInput(e); });
  window.__w2back = () => { if (view === 'spel' && D.stand && !D.stand.S.uit) { const b = app.querySelector('[data-a="stop"]'); if (b) { KNOP.stop(b); return true; } KNOP.klaar(); return true; } if (view !== 'thuis') { KNOP[view === 'spel' ? 'klaar' : 'thuis'](); return true; } return false; };
  window.__ontsnap = () => D; void speelt;
  thuis();
})();
