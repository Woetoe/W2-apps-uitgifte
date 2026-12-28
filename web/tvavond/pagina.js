/* W2 Apps — Tv-avond: het scherm om de onderdelen heen. De tv maakt een kamer met een code; telefoons doen één keer mee en blijven
   zitten als jullie iets anders kiezen. De tv (of, bij Proeverij en Wat kijken we?, de telefoon die het maakte) houdt de echte stand bij.
   Adres: #<onderdeel> opent dat onderdeel, ?mee=CODE is de QR-code van de tv. */
(function () {
  'use strict';
  const T = window.TVK, M = window.TVM, TV = window.W2TV, H = window.W2Spel, D = window.W2D, esc = H.esc, app = document.getElementById('app'), $ = id => document.getElementById(id), KEY = 'w2-tvavond';
  const V = H.lees(KEY, { keuze: {}, stem: true, geluid: true, geheugen: {} }), bewaar = () => H.bewaar(KEY, V);
  const VOLG = ['quiz', 'veiling', 'wie', 'proeverij', 'kraken', 'kijken'], tone = H.toon({ aan: () => V.geluid, vol: 0.12, aanzet: 0.01 }), buzz = H.tril(() => true);
  let view = TV ? 'opties' : 'thuis', wat = M[location.hash.slice(1)] ? location.hash.slice(1) : '', S = null, K = null, inv = {}, eind = 0, pauze = 0, sinds = 0, blad = null, vorig = -1, html = '', wachtT = 0, teller = 0, spelNr = '';
  if (TV && !wat) view = 'kies';
  const G = window.W2Groep('tvavond', { get naam() { return TV ? 'de Tv-avond' : wat === 'kijken' ? 'Filmscore bij Samen kiezen' : 'Bierkeuze of Wijnkelder bij Blind proeven'; }, max: 12, onChange: teken, view: (s, p) => (s && s.m ? pak(p) : { m: null }), onAct(p, a) { zet(p, a); }, onState: ontvang, onAway: weg, onBack: weg });
  const host = () => G.role === 'host', mod = () => (S ? M[S.m] : K && K.m ? M[K.m] : null), over = () => (S && S.tot ? Math.max(0, S.tot - (pauze || Date.now())) : 0);

  // ---------------------------------------------------------------- het spel (alleen op het toestel dat de kamer maakte)
  const pak = p => ({ m: S.m, n: S.n, id: spelNr, over: over(), klok: !!S.tot, duur: S.duur, pauze: !!pauze, k: M[S.m].kijk(S, p) });
  function stuur() { G.publish(S); const p = G.hostPlek(); ontvang(pak(p < 0 ? null : p)); }
  function wegLijst() { if (S) S.weg = G.seats.map((s, i) => (s.away ? i : -1)).filter(i => i >= 0); }
  function weg() { if (!S) return; wegLijst(); if (!pauze) M[S.m].check(S, Date.now()); stuur(); }
  function zet(p, a) { if (!S || pauze) return; wegLijst(); let anders = false; try { anders = M[S.m].act(S, p, a, Date.now()); } catch (e) { if (window.W2 && W2.stil) W2.stil(e, 'tvavond'); } if (anders) stuur(); }
  function begin() {
    const m = M[wat]; if (G.seats.length < m.min) return; G.seats = G.seats.filter(s => !s.away); spelNr = Date.now().toString(36); inv = {}; pauze = 0;
    if (wat === 'kijken') V.geheugen.kijklijst = (D.get('film', null) || {}).lijst || [];
    S = m.nieuw(G.seats.map(s => s.name), keuzes(m), Math.random, Date.now(), V.geheugen); delete V.geheugen.kijklijst; bewaar(); view = 'spel'; vorig = -1; W2.awake(true); G.start(S); stuur();
  }
  setInterval(() => {
    if (S && !pauze && S.tot && Date.now() >= S.tot) { wegLijst(); if (M[S.m].tijd(S, Date.now())) stuur(); }
    const b = $('tijd'), k = document.querySelector('[data-klok]'); if (!K || (!b && !k)) return;
    const o = K.klok ? Math.max(0, (K.pauze ? K.over : eind - Date.now()) / 1000) : 0; if (b) b.style.transform = `scaleX(${K.duur ? Math.min(1, o / K.duur) : 0})`; if (k) k.textContent = Math.floor(o / 60) + ':' + String(Math.floor(o % 60)).padStart(2, '0');
    const s = Math.ceil(o); if (host() && s <= 5 && s > 0 && s !== teller) { teller = s; tone(440, 0.05, 'square', 0.05); }
  }, 120);
  function zeg(t) { if (!V.stem || !t || !TV) return; if (window.W2TVApp && W2TVApp.zeg) W2TVApp.zeg(t); else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; speechSynthesis.speak(u); } }
  function klaarMelden() {
    if (S.gemeld) return; S.gemeld = true; const m = M[S.m]; if (m.bewaar && window.TVUitslag) window.TVUitslag.bewaar(D, m.bewaar(S, D.date.today()));
  }
  /** Nieuwe stand: van de tv (telefoon) of van mezelf (tv). */
  function ontvang(x) {
    if (!x || !x.m) { K = null; if (!host()) { view = 'mee'; inv = {}; } teken(); return; }
    K = x; eind = Date.now() + x.over; view = 'spel';
    if (x.id + x.n !== vorig) {
      vorig = x.id + x.n; inv = {}; sinds = performance.now(); teller = 0; if (S && S.klaar) klaarMelden(); if (host()) zeg(M[x.m].zeg(x.k)); geluid(x); W2.awake(true); teken(); scrollTo(0, 0); return;
    }
    teken();
  }
  function geluid(x) {
    const f = x.k.fase; if (f === 'klaar') { [523, 659, 784, 1047].forEach((t, i) => tone(t, 0.3, 'triangle', 0.12, i * 0.14)); return; }
    if (host()) tone(/^(antwoord|waarde|uitslag|buit|match)$/.test(f) ? 784 : f === 'onthul' ? 520 : 600, 0.14, 'triangle', 0.09); else if (x.k.ik != null && (f === 'druk' ? x.k.aan === x.k.ik : f === 'match')) buzz([60, 40, 60]);
  }

  // ---------------------------------------------------------------- wat de onderdelen mogen gebruiken om te tekenen
  const kl = i => G.kleur(i), knopDoor = (t, zacht) => `<div class="onder"><button class="btn ${zacht ? 'quiet' : ''}" data-a="door" data-tv-eerst>${t}</button></div>`;
  function X(tv) {
    const k = K.k;
    return {
      esc, kl, balk: K.klok ? '<div class="balk"><i id="tijd"></i></div>' : '', bezig: d => Math.max(0, Math.min(d, d - K.over / 1000)).toFixed(1), door: (t, zacht) => (tv ? knopDoor(t, zacht) : ''), inv: (n, std) => (inv[n] == null ? (std == null ? '' : String(std)) : inv[n]),
      wacht: l => `<div class="wacht">${k.sp.map((n, p) => `<span class="${l.includes(p) ? 'ja' : ''}" style="--c:${kl(p)}">${l.includes(p) ? '✓ ' : ''}${esc(n)}</span>`).join('')}</div>`,
      rang: (r, klein) => `<div class="rang ${klein ? 'klein' : ''}">${r.slice(0, klein ? 6 : 12).map(s => `<div><span class="pl">${s.nr}</span><span class="g" style="color:${kl(s.p)}">${esc(s.naam)}</span><b>${s.punten}</b></div>`).join('')}</div>`,
      podium: (r, wie) => `<div class="podium">${[1, 0, 2].map(i => (r[i] ? `<div class="p${r[i].nr}" style="--c:${kl(r[i].p)}"><b>${esc(r[i].naam)}</b><span>${r[i].punten} ${wie}</span><i>${r[i].nr}</i></div>` : '')).join('')}</div>${r.length > 3 ? `<div class="chips">${r.slice(3).map(s => `<span class="chip" style="--c:${kl(s.p)}">${s.nr}. ${esc(s.naam)} <b>${s.punten}</b></span>`).join('')}</div>` : ''}${einde()}`,
      einde, klaar: t => `<div class="uitslag wacht1"><b>✓</b><span>${t}</span></div><p class="midden muted">Wachten op de rest.</p>`,
      mijnPlek: k2 => { const m = k2.rang && k2.rang.find(x => x.p === k2.ik); return m ? `<div class="plek"><span>Jouw plek</span><b>${m.nr}<small> van ${k2.rang.length}</small></b><span>${m.punten} punten</span></div>` : ''; }
    };
  }
  const einde = () => (host() ? `<div class="onder rij"><button class="btn" data-a="opnieuw" data-tv-eerst>Nog een keer</button>${TV ? '<button class="btn quiet" data-a="anders">Iets anders spelen</button>' : '<button class="btn quiet" data-a="weg">Stoppen</button>'}</div>` : '');
  /** Maakte een telefoon de kamer (geen tv), dan staat het grote scherm op de telefoon zodra er niets in te vullen is. */
  function telHost() {
    const m = mod(), groot = /^(onthul|klaar|match|op)$/.test(K.k.fase), x = X(true), deel = groot ? m.tv(Object.assign({}, K.k), x) : m.tel(K.k, X(false)); if (groot) return `<div class="mini">${deel}</div>`;
    let d = ''; m.tv(m.kijk(S, null), Object.assign({}, x, { door: (t, z) => { d = knopDoor(t, z); return ''; } })); return deel + d;
  }

  // ---------------------------------------------------------------- schermen
  const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const kop = (t, a) => `<div><button class="back" data-a="${a}">${TERUG} ${t}</button></div>`;
  function keuzes(m) { const k = V.keuze[m.id] || {}, uit = {}; m.opties.forEach(o => { uit[o.k] = o.w.some(w => w[0] === k[o.k]) ? k[o.k] : o.std; }); return uit; }
  const optieHTML = m => { const k = keuzes(m); return m.opties.map((o, i) => `<div><div class="lab">${o.naam}</div><div class="seg">${o.w.map((w, j) => `<button data-a="optie" data-i="${i}" data-j="${j}" class="${k[o.k] === w[0] ? 'aan' : ''}" ${k[o.k] === w[0] ? 'aria-pressed="true"' : ''}>${w[1]}</button>`).join('')}</div></div>`).join(''); };
  const tekort = m => Math.max(0, m.min - G.seats.length), beginKnop = m => { const t = tekort(m); return `<button class="btn" data-a="begin" data-tv-eerst ${t ? 'disabled' : ''}>${t ? `Nog ${t} ${t === 1 ? 'telefoon' : 'telefoons'} nodig` : `Beginnen met ${G.seats.length}`}</button>`; };
  function kamer() {
    const c = W2.net.code();
    return `<aside class="kamer"><b class="kl">Doe mee met je telefoon</b><div id="tvqr"></div><p>Scan de code met je camera.</p><div class="tvcode">${c ? c.slice(0, 3) + ' ' + c.slice(3) : '…'}</div><div class="spelers">${G.seats.map((s, i) => `<span style="background:${kl(i)}">${esc(s.name)}</span>`).join('') || '<small class="muted">Nog niemand</small>'}</div>${G.err ? `<p class="err">${esc(G.err)}</p><button class="btn quiet" data-gp="advertise">Opnieuw</button>` : ''}</aside>`;
  }
  const SCHERM = {
    kies: () => `<div class="tweeluik">${kamer()}<section>${kop('W2 TV', 'uit')}<h1>Wat gaan we doen?</h1><div class="tegels">${VOLG.map(id => { const m = M[id]; return `<button data-a="kies" data-id="${id}" style="--k:${m.kleur}"><span class="em">${m.em}</span><b>${m.naam}</b><small>${m.kort}</small></button>`; }).join('')}</div></section></div>`,
    opties: () => { const m = M[wat]; return `<div class="tweeluik">${kamer()}<section>${kop('W2 TV', 'uit')}<h1>${m.em} ${m.naam}</h1><p class="lead">${m.kort}.</p>${optieHTML(m)}<div class="rij">${beginKnop(m)}<button class="btn quiet" data-a="anders">Iets anders</button><button class="btn quiet klein" data-a="stem">${V.stem ? '🔊 Stem aan' : '🔇 Stem uit'}</button></div></section></div>`; },
    thuis: () => { const m = M[wat] && M[wat].mobiel ? M[wat] : null; return m ? `${kop('Terug', 'exit')}<div class="reus midden">${m.em}</div><h1 class="midden">${m.naam}</h1><p class="midden muted">${m.kort}. Ieder op de eigen telefoon.</p><button class="btn" data-a="maak">Ik begin</button><button class="btn quiet" data-a="mee">Meedoen met een ander</button><p class="midden muted small">Heb je W2 TV? Daar staat dit ook, groot in beeld.</p>` : `${kop('Terug', 'exit')}<div class="reus midden">📺</div><h1 class="midden">Tv-avond</h1><p class="midden muted">De tv is het grote scherm, je telefoon je geheime scherm.</p><button class="btn" data-a="mee">Meedoen</button>`; },
    maak: () => { const m = M[wat]; return `${kop('Terug', 'uitmaak')}<h2>${m.em} ${m.naam}</h2>${G.hostHTML({ min: m.min })}${optieHTML(m)}${beginKnop(m)}`; },
    mee: () => (G.status === 'connected' ? `<div class="reus midden">📺</div><h1 class="midden">Je doet mee!</h1><p class="midden muted">Kijk naar de tv. Je hoeft niets te doen tot het begint.</p>${G.lobby ? `<div class="wacht">${G.lobby.seats.map((s, i) => `<span class="ja" style="--c:${kl(i)}">${esc(s.name)}</span>`).join('')}</div>` : ''}<button class="btn quiet onder" data-a="uitmee">Stoppen</button>` : wachtT ? `<div class="reus midden">⏳</div><h2 class="midden">Er is net een spel bezig</h2><p class="midden muted">Laat dit scherm open. Zodra het klaar is, doe je vanzelf mee.</p><button class="btn quiet onder" data-a="uitmee">Stoppen</button>` : `${kop('Terug', 'uitmee')}<h2>Meedoen</h2>${G.joinHTML()}`),
    spel: () => { if (!K) return SCHERM.mee(); const m = mod(); if (TV) return m.tv(K.k, X(true)); if (host()) return telHost(); return `${K.pauze ? '<p class="pauze">Even pauze</p>' : ''}${m.tel(K.k, X(false))}`; }
  };
  function teken() {
    if (!host() && G.role === 'join') { if (view === 'thuis') view = 'mee'; bezet(); }
    const m = mod(), kleur = view === 'spel' && m ? m.kleur : M[wat] ? M[wat].kleur : '#4b2a7c'; document.documentElement.style.setProperty('--gloed', kleur);
    const nw = `<div class="wrap ${TV ? 'groot' : 'tel'} s-${view} ${view === 'spel' && K ? 'm-' + K.m + ' f-' + K.k.fase : ''}">${SCHERM[view]()}${G.lostHTML()}</div>${blad ? `<div class="scrim"><div class="sheet" role="dialog">${blad}</div></div>` : ''}`;
    if (nw === html && app.firstChild) return; html = nw;
    const a = document.activeElement, veld = a && a.dataset && (a.dataset.inv ? `[data-inv="${a.dataset.inv}"]` : a.dataset.gpIn ? `[data-gp-in="${a.dataset.gpIn}"]` : ''), pos = veld && a.tagName === 'INPUT' ? a.selectionStart : null;
    app.innerHTML = nw; const n = veld && app.querySelector(veld); if (n) { n.focus({ preventScroll: true }); if (pos != null) try { n.setSelectionRange(pos, pos); } catch (e) { /* geen cursorplek in dit veld */ } }
    if (TV && $('tvqr') && W2.net.code()) TV.qr($('tvqr'), 'tvavond', W2.net.code()); if (S && K && K.k.fase === 'match') cijfers();
  }
  /** Er is al een spel bezig: blijf vanzelf proberen tot het klaar is. */
  function bezet() {
    if (!/al begonnen|vol\.|niet meer open|bezig/i.test(G.err || '') || wachtT || !mee) return;
    wachtT = setTimeout(() => { wachtT = 0; if (G.role === 'join' && G.status !== 'connected') { kaartje(); G.openJoin(); G.search(); } }, 7000);
  }
  /** Cijfers van de match ophalen zoals Filmscore dat doet (alleen als die hier een sleutel of code heeft). */
  async function cijfers() {
    const el = $('cijfers'), F = window.FILM; if (!el || el.children.length || !F || el.dataset.b) return; el.dataset.b = 1;
    const f = D.get('film', null) || {}, code = window.W2AI && W2AI.leesCode && W2AI.leesCode((W2AI.get() || {}).code), q = 't=' + encodeURIComponent(el.dataset.film) + (el.dataset.jaar ? '&y=' + encodeURIComponent(el.dataset.jaar) : ''); if (!code && !f.sleutel) return;
    try { const r = code ? await fetch(W2AI.proxyUrl(code.sub) + '/film?' + q, { headers: { 'x-w2-code': code.code } }) : await fetch('https://www.omdbapi.com/?apikey=' + encodeURIComponent(f.sleutel) + '&' + q); const j = await r.json(); if (!r.ok || j.Response === 'False') return; const c = F.cijfers(j), e2 = $('cijfers'); if (e2 && e2.dataset.film === el.dataset.film) e2.innerHTML = `${c.imdb != null ? `<span class="chip">IMDb <b>${String(c.imdb).replace('.', ',')}</b></span>` : ''}${c.rt != null ? `<span class="chip">Rotten Tomatoes <b>${c.rt}%</b></span>` : ''}${j.Runtime && j.Runtime !== 'N/A' ? `<span class="chip">${esc(j.Runtime)}</span>` : ''}`; } catch (e) { if (W2.stil) W2.stil(e, 'filmcijfers'); }
  }
  function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

  // ---------------------------------------------------------------- knoppen
  const veld = n => { const e = app.querySelector(`[data-inv="${n}"]`); return e ? e.value.trim() : String(inv[n] == null ? '' : inv[n]); };
  const getal = s => { const t = String(s).replace(/\s/g, ''); if (!t) return NaN; return +(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(',', '.')); };
  function vul(x) { if (Array.isArray(x)) return x.map(vul); if (x === '#ms') return Math.round(performance.now() - sinds); if (typeof x === 'string' && x[0] === '#') return getal(veld(x.slice(1))); if (typeof x === 'string' && x[0] === '$') return veld(x.slice(1)); return x; }
  function doe(b) {
    const o = JSON.parse(b.dataset.z), a = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, vul(v)])), plat = Object.values(a).flat();
    if (plat.some(v => v === '' || (typeof v === 'number' && Number.isNaN(v))) || (a.namen && new Set(a.namen.map(n => n.toLowerCase())).size < a.namen.length)) { toast(b.dataset.moet || 'Vul eerst iets in.'); return; }
    buzz(12); tone(520, 0.05, 'triangle', 0.06); if ('t' in a) inv = {}; G.act(a);
  }
  const ss = k => { try { return sessionStorage.getItem(k); } catch (e) { return ''; } };
  const doorWeg = () => { S = null; K = null; pauze = 0; blad = null; if (window.W2TVApp == null && window.speechSynthesis) speechSynthesis.cancel(); };
  /** Terug naar de kamer: iedereen blijft verbonden en er kunnen weer telefoons bij. */
  function kamerOpen(v) { doorWeg(); G.publish({ m: null }); G.state = null; G.started = false; G.seats = G.seats.filter(s => !s.away); G.advertise(); G.lobbyChanged(); view = v; teken(); }
  function kaartje() { try { localStorage.setItem('w2-lobby', JSON.stringify({ spel: 'tvavond', rol: 'join', code: mee, multi: true, at: Date.now() })); localStorage.setItem('w2-inet-join', mee); sessionStorage.setItem('w2-tvavond-mee', mee); } catch (e) { /* zonder opslag typ je de code zelf */ } }
  const KNOP = {
    exit() { W2.terug('../index.html'); }, uit() { G.leave(); TV.terug(); }, kies(b) { wat = b.dataset.id; view = 'opties'; teken(); }, anders() { if (S) kamerOpen('kies'); else { view = 'kies'; teken(); } }, opnieuw() { kamerOpen(TV ? 'opties' : 'maak'); },
    optie(b) { const m = M[wat], o = m.opties[+b.dataset.i]; V.keuze[wat] = Object.assign({}, V.keuze[wat], { [o.k]: o.w[+b.dataset.j][0] }); bewaar(); teken(); }, stem() { V.stem = !V.stem; bewaar(); teken(); }, begin,
    door() { if (S && !pauze) { wegLijst(); if (M[S.m].door(S, Date.now())) stuur(); } }, kiesdit() { if (S && M[S.m].klaar) { M[S.m].klaar(S, Date.now()); stuur(); } },
    maak() { view = 'maak'; G.openHost({ name: G.myName() || 'Ik' }); }, uitmaak() { G.leave(); view = 'thuis'; teken(); }, mee() { view = 'mee'; G.openJoin(); }, uitmee() { clearTimeout(wachtT); wachtT = 0; mee = ''; try { sessionStorage.removeItem('w2-tvavond-mee'); } catch (e) { /* niets te vergeten */ } G.leave(); K = null; view = 'thuis'; teken(); },
    stop() { if (host() && S && S.tot) pauze = Date.now(); blad = `<h2>${host() ? 'Stoppen?' : 'Weggaan?'}</h2><p>${host() ? 'Het spel stopt dan voor iedereen.' : 'De rest speelt door.'}</p><div class="rij"><button class="btn quiet" data-a="nee" data-tv-eerst>Doorspelen</button><button class="btn" data-a="weg">${host() ? 'Stoppen' : 'Weggaan'}</button></div>`; if (host()) stuur(); teken(); },
    nee() { blad = null; if (S && pauze) { S.tot += Date.now() - pauze; pauze = 0; stuur(); } teken(); }, weg() { if (TV) kamerOpen('opties'); else { G.leave(); doorWeg(); view = 'thuis'; teken(); } }
  };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-a],[data-gp],[data-z],[data-plus],[data-wissel]'); if (!b || b.disabled || G.handleClick(b)) return;
    if (b.dataset.z) doe(b); else if (b.dataset.plus) { const k = b.dataset.plus, x = parseFloat(inv[k] == null ? b.dataset.std || 0 : inv[k]) + +b.dataset.n; inv[k] = String(Math.max(+(b.dataset.min || 0), Math.min(b.dataset.max ? +b.dataset.max : Infinity, x))); buzz(8); teken(); }
    else if (b.dataset.wissel) { const k = b.dataset.wissel, l = String(inv[k] == null ? b.dataset.std || '' : inv[k]).split('|').filter(Boolean), w = b.dataset.w; inv[k] = (l.includes(w) ? l.filter(x => x !== w) : l.concat(w).slice(-4)).join('|'); teken(); } else if (KNOP[b.dataset.a]) KNOP[b.dataset.a](b);
  });
  app.addEventListener('input', e => { if (e.target.dataset.inv) inv[e.target.dataset.inv] = e.target.value; else G.handleInput(e); });
  app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = app.querySelector('.btn[data-z],[data-gp=search]'); if (b) b.click(); } });
  // vegen bij Wat kijken we?
  let v0 = null; const kaartEl = () => app.querySelector('[data-veeg] .boven');
  app.addEventListener('pointerdown', e => { const s = e.target.closest('[data-veeg]'); if (s) { v0 = { x: e.clientX, d: 0 }; if (s.setPointerCapture) s.setPointerCapture(e.pointerId); } });
  app.addEventListener('pointermove', e => { if (!v0) return; v0.d = e.clientX - v0.x; const k = kaartEl(); if (k) { k.style.transform = `translateX(${v0.d}px) rotate(${v0.d / 18}deg)`; k.style.setProperty('--ja', Math.max(0, Math.min(1, v0.d / 110))); k.style.setProperty('--nee', Math.max(0, Math.min(1, -v0.d / 110))); } });
  const los = () => { if (!v0) return; const d = v0.d, k = kaartEl(); v0 = null; if (Math.abs(d) > 80) { const b = app.querySelector(`[data-kant="${d > 0 ? 'r' : 'l'}"]`); if (b) b.click(); } else if (k) { k.style.transform = ''; k.style.setProperty('--ja', 0); k.style.setProperty('--nee', 0); } };
  app.addEventListener('pointerup', los); app.addEventListener('pointercancel', los);
  window.__w2back = () => {
    if (blad) { KNOP.nee(); return true; } if (view === 'spel' && K) { KNOP[K.k.fase === 'klaar' ? 'weg' : 'stop'](); return true; }
    if (view === 'mee') { KNOP.uitmee(); return true; } if (view === 'maak') { KNOP.uitmaak(); return true; } if (host()) G.leave(); return false;
  };
  window.__tvavond = { S: () => S, K: () => K, G, M };
  // de pagina opnieuw geladen (telefoon op slot, per ongeluk vernieuwd): met dezelfde code terug naar je eigen plek
  let mee = TV ? '' : (/[?&]mee=([A-HJ-NP-Z2-9]{6})(&|$)/.exec(location.search) || [])[1] || (TV ? '' : ss('w2-tvavond-mee') || '');
  if (TV) G.openHost(null); else if (mee) { kaartje(); history.replaceState(null, '', location.pathname); KNOP.mee(); if (G.myName().trim()) G.search(); }
  teken();
})();
