/* W2 Apps op de tv. web.js zet dit bestand op elke pagina die vanaf tv.html geopend is (sessionStorage w2-tv).
   - bediening met de pijltjes, OK en Terug van een afstandsbediening: er is altijd precies één knop gekozen;
   - spellen tekenen hun scherm steeds opnieuw: daarna wordt dezelfde knop weer gekozen (of de hoofdknop);
   - controllers (PS5, Xbox …), twee tegelijk. In spellen met toetsen (TOETSEN) zijn stick en kruis de pijltjes en is ✕ de
     actieknop; controller 2 bestuurt speler 2 waar dat kan. Overal anders beweegt de linkerstick een aanwijzer en is ✕
     een vinger: tikken, vasthouden en slepen. Kruis = van knop naar knop, ○ en Options = Terug, L2/R2 en L1/R1 = scrollen,
     rechterstick = altijd de aanwijzer. In het kasteel loop je met de linkerstick en doet ✕ iets met wat naast je staat;
   - zonder controller: houd OK even vast, dan bewegen de pijltjes de aanwijzer;
   - W2TV.terug() wordt door de tv-app (tv/) aangeroepen bij de knop Terug. false = de app mag dicht. */
(function () {
  'use strict';
  const HIER = document.currentScript && document.currentScript.src, START = /\/tv\.html$/.test(location.pathname);
  const WEB = 'https://woetoe.github.io/W2-apps-uitgifte/web/';
  const KIES = 'button,a[href],input,select,textarea,[role=button],[tabindex="0"]';
  // Van boven naar beneden: ligt er een blad open, dan kies je alleen daarin.
  const LAGEN = ['.w2n-back', '.scrim', '.scrim~.sheet', '.blad', '#laag'];
  // Deze namen dienen soms ook voor iets gewoons op de pagina: ze tellen alleen als ze het hele scherm bedekken.
  const VOL = '.overlay,.onderblad,.uitslag,.cover,.full,.feest,.fs,.vol,.welkom,.rit';
  const bedekt = el => { const r = el.getBoundingClientRect(); return getComputedStyle(el).position === 'fixed' && r.width > innerWidth * 0.9 && r.height > innerHeight * 0.9; };
  const APP = window.W2TVApp || null;   // de tv-app: maakt van de aanwijzer echte vingertikken
  // vanzelf: de knop is niet door de kijker gekozen; komt er een hoofdknop bij ("Beginnen"), dan springt de keuze daarheen
  let vorige = null, plan = 0, vanzelf = false;

  // De gewone startpagina van de webversie hoort niet op de tv: daar is tv.html voor.
  if (/\/web\/(index\.html)?$/.test(location.pathname) && HIER) { location.replace(new URL('tv.html', HIER).href); return; }
  document.documentElement.classList.add('tv');
  if (/\/(kronkel|dampoe|pressure)\//.test(location.pathname)) document.documentElement.classList.add('tv-toets');   // knoppen op het scherm zijn hier overbodig
  const st = document.createElement('style');
  st.textContent = `
    html.tv{scrollbar-width:none}html.tv ::-webkit-scrollbar{display:none}html.tv *{cursor:none}
    html.tv :focus{outline:4px solid #fff!important;outline-offset:3px}
    html.tv svg :focus{outline:none!important}
    html.tv #boot .sla{visibility:hidden}
    html.tv .wrap,html.tv .page{max-width:860px!important}
    html.tv-wijs :focus{outline-color:transparent!important}
    #tv-wijzer{position:fixed;left:0;top:0;width:26px;height:26px;margin:-3px 0 0 -3px;z-index:2147483647;pointer-events:none;filter:drop-shadow(0 2px 3px #000a)}
    #tv-wijzer[hidden]{display:none}#tv-wijzer.neer path{fill:#ffc83d}
    html.tv .carts{grid-template-columns:repeat(4,1fr)}
    html.tv #pad,html.tv-toets .ctl,html.tv .tast{display:none!important}
    #tv-mee{position:fixed;right:28px;top:50%;transform:translateY(-50%);width:176px;padding:14px;border-radius:20px;background:#fff;color:#1c1428;text-align:center;font:600 14px/1.25 Figtree,system-ui,sans-serif;z-index:60}
    #tv-mee div{width:148px;height:148px}#tv-mee svg{width:100%;height:100%;display:block}#tv-mee b{display:block;font:800 25px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.04em;margin:6px 0 2px}
    html.tv .wrap:has(>.bar)>.pl{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    html.tv-mee .wrap{max-width:640px!important;margin-left:48px!important}`;
  document.head.appendChild(st);
  /* Bordspellen: het bord links, de rest (spelers, stand, knoppen) ernaast, zodat alles op een tv past.
     Per spel: het bord (een kind van .wrap) en zijn breedte op een scherm van 540 hoog. */
  const BORDEN = {
    schaken: ['.boardwrap', 450], dammen: ['.boardwrap', 450], backgammon: ['.case', 342], halma: ['#board', 510], zeeslag: ['.sea', 450], slagveld: ['.board', 450], woordbord: ['.boardbox', 450],
    sudoku: ['.raster', 474], moordoku: ['.plan', 474], mijnenveger: ['.veld', 474], tegeltje: ['.bord', 490], legioen: ['#route', 600], werelden: ['.blad', 590], schuiver: ['.kastje', 424], klaverjassen: ['.table', 560], slangen: ['#kuil', 590], vijfworp: ['.sc', 470], barricade: ['.bordvak', 360], pesten: ['.table', 420]
  };
  const bordVan = BORDEN[(location.pathname.match(/\/([a-z0-9]+)\/(?:index\.html)?$/) || [])[1]];
  if (bordVan) {
    const [B, w] = bordVan, W = `html.tv .wrap:has(>${B})`;
    st.textContent += `${W}{max-width:900px!important;min-height:0!important;display:grid!important;grid-template-columns:${w}px minmax(0,1fr);grid-template-rows:repeat(18,min-content) 1fr;column-gap:26px;row-gap:9px;align-items:start;padding-top:26px!important;padding-bottom:20px!important}
      ${W}>*{grid-column:2;min-width:0;margin-top:0;margin-bottom:0}${W}>${B}{grid-column:1;grid-row:1/span 19;width:${w}px!important;max-width:none!important;align-self:start}
      html.tv .wrap:has(>.table)>.hand{grid-column:1;grid-row:19;align-self:end}html.tv .wrap:has(>.table)>.table{grid-row:1/span 18;align-self:start}`;
  }

  const zichtbaar = el => { const r = el.getBoundingClientRect(); return !el.disabled && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[inert]'); };
  function laag() {
    for (const s of LAGEN) for (const el of [...document.querySelectorAll(s)].reverse()) if ([...el.querySelectorAll(KIES)].some(zichtbaar)) return el;
    for (const el of [...document.querySelectorAll(VOL)].reverse()) if (bedekt(el) && [...el.querySelectorAll(KIES)].some(zichtbaar)) return el;
    return document.body;
  }
  const knoppen = () => [...laag().querySelectorAll(KIES)].filter(zichtbaar);
  /** Waaraan een knop te herkennen is nadat het scherm opnieuw getekend is. */
  const merk = el => el.id || JSON.stringify([el.tagName, el.dataset, el.dataset && Object.keys(el.dataset).length ? '' : el.textContent]);
  // ---- spellen die toetsen kennen: wanneer ze lopen, en welke toets bij ✕ en □ hoort (en voor speler 2)
  const MAP = (location.pathname.match(/\/([a-z0-9]+)\/(?:index\.html)?$/) || [])[1] || '';
  /* `view` en `run` zijn variabelen van de spelpagina zelf */
  const zicht = v => { try { return view === v; } catch (e) { return false; } }; // eslint-disable-line no-undef
  const kunst = () => { try { return !!run && !run.over && /^(sluip|schuif|kluis|gang)$/.test(run.mode); } catch (e) { return false; } }; // eslint-disable-line no-undef
  const PIJL = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'], WASD = ['w', 'd', 's', 'a'];
  const TOETSEN = {
    retro: { loopt: () => !!document.querySelector('#spel #cv'), een: ['Enter', 'x'] },
    kronkel: { loopt: () => zicht('game'), een: ['Enter', ''], twee: ['', ''] },
    dampoe: { loopt: () => zicht('game'), een: ['Enter', ''], twee: ['e', ''] },
    pressure: { loopt: () => zicht('game'), een: [' ', ''] },
    duel: { loopt: () => { const c = document.getElementById('cv'); return !!c && c.dataset.spel !== 'ijshockey'; }, een: [' ', 'ArrowUp'], twee: ['', ''] },
    kunstkamer: { loopt: () => zicht('play') && kunst(), een: [' ', ''] },
    kasteelkeuken: { loopt: () => !!(window.keukenLoopt && window.keukenLoopt()), een: ['Enter', ''], twee: ['e', ''] },
    // Mokum leest de controller zelf (sturen, gas, rem)
    mokum: { loopt: () => !!(window.mokumLoopt && window.mokumLoopt()), los: () => {} },
    // hoffeest: tot vier controllers, elk los naar de pagina (ook half ingedrukte sticks)
    hoffeest: { loopt: () => !!(window.hoffeestLoopt && window.hoffeestLoopt()), los: (nr, i) => window.hoffeestPad(nr, i) }
  };
  /** Speelt er een spel met toetsen zonder open blad, dan zijn de pijltjes van het spel. */
  /** Rondlopen met de linkerstick (kasteel): de pagina zet daarvoor zelf W2Loop neer. */
  const loper = () => (window.W2Loop && laag() === document.body ? window.W2Loop : null);
  let loopt = false;
  const spelBezig = () => { const t = TOETSEN[MAP]; return !!t && t.loopt() && laag() === document.body; };

  const TERUGKNOP = el => el.matches('.back,#back,[data-a=exit],[data-a=terug],[data-a=home],[aria-label=Terug],[aria-label=Menu]') || !!el.closest('.top') || /^(opgeven|stoppen|zet terug|ranglijst)/i.test(el.textContent.trim());
  function kies(el) {
    if (!el) return;
    vorige = merk(el);
    el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect();   // al goed in beeld: niet schuiven
    if (r.top < 70 || r.bottom > innerHeight - 50 || r.left < 20 || r.right > innerWidth - 20) el.scrollIntoView({ block: r.height > innerHeight - 160 ? 'start' : 'center', inline: 'center' });
  }
  /** Is er niets (zichtbaars) gekozen: dezelfde knop als net, anders de hoofdknop. */
  function herstel() {
    plan = 0;
    if (wijs.aan) return;
    if (loopt && !loper()) loopt = false;
    if (loopt || spelBezig()) { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); return; }
    const l = knoppen(), nu = document.activeElement;
    const hoofd = l.find(el => el.matches('[data-tv-eerst]')) || l.find(el => el.matches('.btn:not(.quiet)'));
    if (!l.length || (l.includes(nu) && !(vanzelf && hoofd))) return;
    const zelfde = vanzelf ? null : l.find(el => merk(el) === vorige);
    if (!zelfde) vanzelf = true;
    const doel = zelfde || hoofd || l.find(el => !TERUGKNOP(el) && el.getBoundingClientRect().width > 240) || l.find(el => !TERUGKNOP(el)) || (document.querySelector('.w2b:not([hidden])') ? null : l[0]);
    if (doel && doel !== nu) kies(doel);
  }
  const straks = () => { if (!plan) plan = requestAnimationFrame(herstel); };

  /** De dichtstbijzijnde knop in een richting; recht vooruit telt zwaarder dan schuin. */
  function buur(van, dx, dy) {
    const a = van.getBoundingClientRect(); let beste = null, score = Infinity;
    for (const el of knoppen()) {
      if (el === van) continue;
      const b = el.getBoundingClientRect();
      const voor = dx ? dx * ((b.left + b.right) - (a.left + a.right)) / 2 : dy * ((b.top + b.bottom) - (a.top + a.bottom)) / 2;
      const gat = dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
      if (voor <= 1 || gat < -8) continue;
      const opzij = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      const midden = dx ? Math.abs((b.top + b.bottom) - (a.top + a.bottom)) / 2 : Math.abs((b.left + b.right) - (a.left + a.right)) / 2;
      const s = Math.max(0, gat) + opzij * 4 + midden * 0.3;
      if (s < score) { score = s; beste = el; }
    }
    return beste;
  }

  function terug() {
    if (typeof window.__w2back === 'function' && window.__w2back()) { straks(); return true; }
    if (START || !HIER) return false;
    location.replace(new URL('tv.html', HIER).href);
    return true;
  }

  // ---------------------------------------------------------------- aanwijzer
  const wijs = { aan: false, x: innerWidth / 2, y: innerHeight / 2, neer: false, el: null };
  function wijsTeken() {
    if (!wijs.el) { wijs.el = document.createElement('div'); wijs.el.id = 'tv-wijzer'; wijs.el.innerHTML = '<svg viewBox="0 0 26 26" width="26" height="26"><path d="M3 3l7 19 3-8 8-3z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>'; document.documentElement.appendChild(wijs.el); }
    wijs.el.hidden = !wijs.aan; wijs.el.classList.toggle('neer', wijs.neer); wijs.el.style.transform = `translate(${wijs.x}px,${wijs.y}px)`;
    document.documentElement.classList.toggle('tv-wijs', wijs.aan);
  }
  function wijsAan(aan) { if (wijs.aan === aan) return; if (!aan && wijs.neer) tik(1); wijs.aan = aan; wijsTeken(); if (!aan) straks(); }
  function schuif(dx, dy) {
    if (!wijs.aan) { const f = document.activeElement; if (f && f !== document.body) { const r = f.getBoundingClientRect(); if (r.width) { wijs.x = r.left + r.width / 2; wijs.y = r.top + r.height / 2; } } wijsAan(true); }
    wijs.x = Math.max(1, Math.min(innerWidth - 2, wijs.x + dx)); wijs.y = Math.max(1, Math.min(innerHeight - 2, wijs.y + dy));
    if (wijs.neer) tik(2); wijsTeken();
  }
  /** Vinger op het scherm: 0 = neer, 1 = los, 2 = verschuiven. In de tv-app een echte aanraking, in een browser nagedaan. */
  function tik(wat) {
    if (wat === 0) wijs.neer = true; if (wat === 1) wijs.neer = false;
    if (APP && APP.tik) APP.tik(wat, wijs.x / innerWidth, wijs.y / innerHeight); else namaak(wat);
    if (wijs.el) wijsTeken();
  }
  const VINGER = 77; let raak = null, vast = null, van = null;
  if (!(APP && APP.tik)) {
    const P = Element.prototype, zet = P.setPointerCapture, los = P.releasePointerCapture, heeft = P.hasPointerCapture;
    P.setPointerCapture = function (id) { if (id === VINGER) vast = this; else zet.call(this, id); };
    P.releasePointerCapture = function (id) { if (id === VINGER) vast = null; else los.call(this, id); };
    P.hasPointerCapture = function (id) { return id === VINGER ? vast === this : heeft.call(this, id); };
  }
  function namaak(wat) {
    const onder = document.elementFromPoint(wijs.x, wijs.y) || document.body, doel = wat === 0 ? onder : vast || (wat === 1 ? raak : onder) || onder;
    const o = { bubbles: true, cancelable: true, composed: true, view: window, clientX: wijs.x, clientY: wijs.y, pointerId: VINGER, pointerType: 'touch', isPrimary: true, button: wat === 2 ? -1 : 0, buttons: wat === 1 ? 0 : 1, width: 20, height: 20 };
    doel.dispatchEvent(new PointerEvent(['pointerdown', 'pointerup', 'pointermove'][wat], o));
    if (wat === 0) { raak = onder; van = [wijs.x, wijs.y]; }
    if (wat === 1) { if (raak && van && Math.hypot(wijs.x - van[0], wijs.y - van[1]) < 12 && (raak.contains(onder) || onder.contains(raak))) { if (raak.closest('input,textarea,select')) raak.focus(); raak.dispatchEvent(new MouseEvent('click', o)); } vast = raak = van = null; }
  }
  /** Scrollen: wat onder de aanwijzer (of de gekozen knop) ligt, anders de pagina. */
  function scroll(dy) {
    let el = wijs.aan ? document.elementFromPoint(wijs.x, wijs.y) : document.activeElement;
    while (el && el !== document.body && !(el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
    (el && el !== document.body ? el : document.scrollingElement).scrollBy(0, dy);
  }

  // ---------------------------------------------------------------- knoppen
  const RICHTING = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function loop(dx, dy) { const nu = document.activeElement; if (!knoppen().includes(nu)) { herstel(); return; } const b = buur(nu, dx, dy); if (b) { vanzelf = false; kies(b); } else scroll(dy * 120); }
  function druk() {
    const nu = document.activeElement; if (!knoppen().includes(nu)) { herstel(); return; }
    // staat de keuze alleen op Terug omdat er even niets anders is (laden, zoeken), dan mag een druk te veel je er niet uit gooien
    if (vanzelf && nu.matches('.back,#back,[data-a=exit],[data-a=terug],[data-a=home],[aria-label=Terug]')) { vanzelf = false; return; }
    vanzelf = false; vorige = merk(nu);
    if (APP && APP.tik && nu.matches('input,textarea,select')) { const r = nu.getBoundingClientRect(); wijs.x = r.left + r.width / 2; wijs.y = r.top + r.height / 2; tik(0); setTimeout(() => tik(1), 60); return; }   // opent het toetsenbord
    nu.click();
  }
  function achteruit() { if (wijs.aan) { wijsAan(false); return true; } return terug(); }

  let okNeer = 0, okHield = false, stap = 0;
  window.addEventListener('keydown', e => {
    if (e.vanPad) return;
    if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) achteruit(); return; }
    const r = RICHTING[e.key], ok = e.key === 'Enter', nu = document.activeElement, tekst = nu && /^(INPUT|TEXTAREA)$/.test(nu.tagName) && !/^(checkbox|radio|button|range)$/.test(nu.type);
    if (!r && !ok) return;
    if (wijs.aan) { e.preventDefault(); e.stopImmediatePropagation(); if (r) { stap = e.repeat ? Math.min(34, stap + 3) : 8; schuif(r[0] * stap, r[1] * stap); } else if (!e.repeat) tik(0); return; }
    if (spelBezig()) return;
    if (tekst && (ok || r[0])) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (r) { loop(r[0], r[1]); return; }
    if (!e.repeat) { okNeer = Date.now(); okHield = false; } else if (okNeer && !okHield && Date.now() - okNeer > 650) { okHield = true; schuif(0, 0); }
  }, true);
  window.addEventListener('keyup', e => {
    if (e.vanPad || e.key !== 'Enter') return;
    if (wijs.aan && !okHield) { if (wijs.neer) tik(1); e.stopImmediatePropagation(); } else if (okNeer && !okHield) { e.stopImmediatePropagation(); druk(); }
    okNeer = 0; okHield = false;
  }, true);

  // ---------------------------------------------------------------- controllers
  const pads = {};
  function toets(k, neer) { if (!k) return; const e = new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true }); e.vanPad = true; (document.activeElement || document.body).dispatchEvent(e); }
  const dood = v => (Math.abs(v || 0) < 0.22 ? 0 : (v - Math.sign(v) * 0.22) / 0.78);
  /** Zorgt dat precies deze toetsen van deze controller ingedrukt zijn. */
  function houd(m, nieuw) { for (const k of m.toets) if (!nieuw.has(k)) toets(k, false); for (const k of nieuw) if (!m.toets.has(k)) toets(k, true); m.toets = nieuw; }
  function lees(p, nr, dt, t) {
    const m = pads[p.index] = pads[p.index] || { was: [], toets: new Set(), herhaal: 0 };
    const in_ = i => !!(p.buttons[i] && p.buttons[i].pressed), net = i => in_(i) && !m.was[i], af = i => !in_(i) && m.was[i];
    const lx = dood(p.axes[0]), ly = dood(p.axes[1]), rx = dood(p.axes[2]), ry = dood(p.axes[3]), spel = spelBezig(), cf = TOETSEN[MAP], wandel = !wijs.neer && loper();
    if (m.eerste === undefined) { m.eerste = false; m.was = p.buttons.map(b => b.pressed); return; }   // wat bij het openen nog ingedrukt was telt niet
    if (net(1) || net(9)) { houd(m, new Set()); achteruit(); m.was = p.buttons.map(b => b.pressed); return; }
    if (spel && cf.los) {
      if (wijs.aan) wijsAan(false);
      houd(m, new Set()); cf.los(nr, { x: in_(15) - in_(14) || lx, y: in_(13) - in_(12) || ly, a: in_(0) }); m.was = p.buttons.map(b => b.pressed); return;
    }
    if (wandel && (lx || ly)) {
      if (!loopt || wijs.aan) { loopt = true; if (wijs.aan) wijsAan(false); herstel(); }
      if (t > m.herhaal) { m.herhaal = t + 120; wandel.stap(lx, ly); }
    }
    const wx = spel || wandel ? rx : lx || rx, wy = spel || wandel ? ry : ly || ry;
    if (wx || wy) schuif(wx * Math.abs(wx) * 0.85 * dt, wy * Math.abs(wy) * 0.85 * dt);
    if (spel && (lx || ly || in_(12) || in_(13) || in_(14) || in_(15)) && wijs.aan && !wijs.neer) wijsAan(false);
    if (spel && !wijs.aan) {
      const twee = nr === 1 && cf.twee, ri = twee ? WASD : PIJL, k = twee ? cf.twee : cf.een, n = new Set();
      const schuin = Math.abs(lx) > Math.abs(ly);
      if (in_(12) || (!schuin && ly < -0.25)) n.add(ri[0]); if (in_(15) || (schuin && lx > 0.25)) n.add(ri[1]);
      if (in_(13) || (!schuin && ly > 0.25)) n.add(ri[2]); if (in_(14) || (schuin && lx < -0.25)) n.add(ri[3]);
      if (in_(0) && k[0]) n.add(k[0]); if (in_(2) && k[1]) n.add(k[1]);
      houd(m, n);
    } else {
      houd(m, new Set());
      if (wijs.aan) { if (net(0)) tik(0); if (af(0) && wijs.neer) tik(1); } else if (net(0)) { if (loopt && wandel) wandel.doe(); else druk(); }
      const r = in_(12) ? [0, -1] : in_(13) ? [0, 1] : in_(14) ? [-1, 0] : in_(15) ? [1, 0] : null;
      if (r) { loopt = false; const eerst = [12, 13, 14, 15].some(net); if (eerst || t > m.herhaal) { m.herhaal = t + (eerst ? 380 : 120); if (wijs.aan && !wijs.neer) wijsAan(false); loop(r[0], r[1]); } }
      const s = (p.buttons[7] ? p.buttons[7].value : 0) - (p.buttons[6] ? p.buttons[6].value : 0); if (Math.abs(s) > 0.1) scroll(s * dt * 1.1);
      if (net(5)) scroll(innerHeight * 0.8); if (net(4)) scroll(-innerHeight * 0.8);
    }
    m.was = p.buttons.map(b => b.pressed);
  }
  let vorigeT = 0, lopend = false;
  function ronde(t) {
    const l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected !== false && p.buttons.length > 9);
    if (!l.length && vorigeT) { for (const i of Object.keys(pads)) { houd(pads[i], new Set()); delete pads[i]; } lopend = false; vorigeT = 0; return; }
    if (l.length && !vorigeT && APP && APP.controller) APP.controller();   // vanaf nu doet de app zelf niets meer met de knoppen
    const dt = Math.min(50, t - (vorigeT || t)); vorigeT = t;
    l.forEach((p, i) => lees(p, i, dt, t));
    requestAnimationFrame(ronde);
  }
  const wek = () => { if (!lopend) { lopend = true; requestAnimationFrame(ronde); } };
  window.addEventListener('gamepadconnected', wek);
  // Op een volgende pagina komt "gamepadconnected" pas na een druk op een knop: af en toe zelf kijken.
  setInterval(() => { if (!lopend && navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) wek(); }, 500);

  document.addEventListener('focusin', e => { if (e.target !== document.body) vorige = merk(e.target); });
  const begin = () => { new MutationObserver(straks).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'disabled'] }); straks(); };
  if (document.body) begin(); else document.addEventListener('DOMContentLoaded', begin);
  window.addEventListener('pageshow', straks);

  /** Tekent de QR-code waarmee een telefoon meteen in de goede wachtkamer komt. */
  function qr(el, spel, code, twee) {
    const zet = () => {
      try { el.innerHTML = window.BWIP.qrcode({ bcid: 'qrcode', text: WEB + spel + '/index.html?' + (spel === 'tv' ? 'tv=' : 'mee=') + code + (twee ? '&twee=1' : ''), scale: 2, backgroundcolor: 'FFFFFF', paddingwidth: 8, paddingheight: 8 }, window.BWIP.drawingSVG()); } catch (e) { el.remove(); }
    };
    if (window.BWIP) { zet(); return; }
    const s = document.createElement('script');
    s.src = new URL('reizen/bwip.js', HIER).href; s.onload = zet; s.onerror = () => el.remove();
    document.head.appendChild(s);
  }

  /** Wachtkamer van een spel met telefoons: code en QR rechts in beeld (de Pubquiz heeft een eigen scherm). */
  function meedoen() {
    const N = window.W2 && window.W2.net, code = MAP && !/^(pubquiz|tvavond|huisscherm)$/.test(MAP) && N && N.code && document.querySelector('[data-w2net="code"]') ? N.code() : '', el = document.getElementById('tv-mee');
    document.documentElement.classList.toggle('tv-mee', !!code);
    if (!code) { if (el) el.remove(); return; }
    if (el && el.dataset.c === code) return;
    const n = el || document.documentElement.appendChild(document.createElement('aside'));
    n.id = 'tv-mee'; n.dataset.c = code; n.innerHTML = `Scan om mee te doen<div></div><b>${code.slice(0, 3)} ${code.slice(3)}</b>of kies op je telefoon Meedoen › Via internet`;
    qr(n.querySelector('div'), MAP, code, !(N.groep && N.groep()));
  }
  setInterval(meedoen, 700);

  window.W2TV = { terug: achteruit, qr, wijs, webadres: 'woetoe.github.io/W2-apps-uitgifte/web' };
})();
