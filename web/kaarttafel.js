/* W2 Apps — de kaarttafel: één scherm voor kaartspellen die je alleen speelt (FreeCell, TriPeaks, Veertig Rovers).
   Met één hand te spelen: de stand bovenin, de kaarten laag op tafel, alle knoppen onderin bij je duim.
   Elke kaart is een vast blokje op het bord; na een zet krijgt hij een nieuwe plek en schuift hij er vanzelf heen (ook bij Terug).

   W2Kaarttafel.start({
     P,                regels: nieuw(seed, v), kloon, doe(s, z), zetten(s), tikZet(s, plek, n), hint(s), gewonnen(s), vast(s)
                       en voor slepen: los(s, plek), geldig(s, z), op(s, plek); om vanzelf af te ronden: vanzelf(s, true), schuif(s, z)
     sleutel, naam, em, zin, uitleg: [regels], standen: [{ v, naam, uitleg, moeilijk }],
     meld(uitslag, opties)       doorgeven aan W2Potje
     balk(s) → [links, rechts]   de stand bovenin
     trek(s) → { naam, n, kan }  de knop rechtsonder om een kaart te trekken (weglaten = geen stapel)
     plaats(s, m) → { kw, kh, fs, kaarten: [{ k, x, y, id, n, dicht, vast, s, fs, weg }], plekken: [{ id, x, y, s, t }] }
     uitslag(s) → tekst, beter(s, oud) → is dit een record, record(s) → wat bewaren, best(record) → tekst
   }) */
(function (root) {
  'use strict';
  const K = root.W2Kaart, SYM = ['♠', '♥', '♦', '♣'], W = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'V', 'H'];
  const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const IC = { menu: ic('M4 7h16 M4 12h16 M4 17h16'), nieuw: ic('M12 5v14 M5 12h14'), terug: ic('M15 5l-7 7 7 7'), undo: ic('M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3'), tip: ic('M9 18h6 M10 21.5h4 M9 15c-2-1.3-3.2-3.3-3.2-5.8a6.2 6.2 0 0 1 12.4 0c0 2.5-1.2 4.5-3.2 5.8z') };
  const klok = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
  const staand = () => !matchMedia('(orientation:landscape) and (max-height:640px)').matches;

  /** Rijen kaarten onder elkaar, met een bovenrij erboven. Alles ligt zo laag als kan, bij je duim; wordt een rij lang, dan schuift
      alles omhoog en daarna schuift alleen die rij in elkaar. Geeft { kw, kh, fs, top, x(kolom), y0, rij(T) → hoogtes }. */
  function rijen(tab, m, kol) {
    const gap = m.bw < 460 ? 2 : 6, st = m.bh > m.bw, vorm = st ? (kol > 8 ? 1.65 : 1.5) : 1.4;
    const kw = Math.min((m.bw - (kol - 1) * gap) / kol, m.bh * .27 / vorm, 92), kh = kw * vorm, fs = Math.min(38, kw * (kol > 8 ? .54 : .48));
    const stap = Math.min((m.bw - kw) / (kol - 1), kw * 1.18), x0 = (m.bw - stap * (kol - 1) - kw) / 2, tussen = 12;
    const open = Math.min(kh * .5, fs * 1.6), lang = Math.max(...tab.map(T => Math.max(0, T.length - 1) * open)) + kh, nodig = kh + tussen + lang + 4;
    const top = st ? Math.max(0, Math.min(m.bh * .2, m.bh - nodig)) : 0, y0 = top + kh + tussen, vrij = m.bh - y0 - kh - 4;
    return { kw, kh, fs, top, y0, x: t => x0 + t * stap, rij: T => { const o = T.length > 1 ? Math.min(open, vrij / (T.length - 1)) : open; return { o, y: i => y0 + i * o, fs: o < fs * 1.1 ? o / 1.05 : 0 }; } };
  }

  function start(C) {
    const P = C.P, app = document.getElementById('app'), $ = s => app.querySelector(s);
    const opslag = (() => { try { return JSON.parse(localStorage.getItem(C.sleutel) || '{}') || {}; } catch (e) { return {}; } })();
    const bewaar = () => { try { localStorage.setItem(C.sleutel, JSON.stringify(opslag)); } catch (e) { root.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
    let S = opslag.spel || null, view = S ? 'spel' : 'menu', terug = [], sel = null, tip = null, blad = '', t0 = Date.now() - ((S && S.duur) || 0);
    let M = null, els = new Map(), waar = new Map(), v = null, afrond = 0;
    const stand = x => C.standen.find(s => s.v === x) || C.standen[0];
    const nu = () => klok(S.klaarMee ? S.duur : Date.now() - t0);

    // ---------------------------------------------------------------- een potje
    function slaOp() { if (S && !S.klaarMee) S.duur = Date.now() - t0; opslag.spel = S && !S.klaarMee ? S : null; bewaar(); }
    const meld = uit => C.meld(uit, { id: S.id, moeilijk: !!stand(S.stand).moeilijk });
    /** Een begonnen potje dat je weglegt telt als gestopt; zat je vast, dan als verloren. */
    function weg() { stopAfrond(); if (S && !S.klaarMee && S.zetten > 3) meld(P.vast(S) ? 'v' : 'o'); }
    function begin(seed, x, id) {
      S = Object.assign(P.nieuw(seed, x), { seed, stand: x, id });
      terug = []; sel = tip = null; blad = ''; t0 = Date.now(); view = 'spel'; slaOp(); render(true);
    }
    const nieuw = x => { weg(); begin((Math.random() * 2 ** 31) >>> 0, x, 's' + Date.now().toString(36)); };
    function gewonnen() {
      S.duur = Date.now() - t0; S.klaarMee = true;
      const r = opslag.stand = opslag.stand || {}, oud = r[S.stand] || { n: 0 };
      S.record = !!oud.n && C.beter(S, oud);
      r[S.stand] = Object.assign(!oud.n || S.record ? C.record(S) : oud, { n: oud.n + 1 });
      blad = 'win'; meld('w'); tril([40, 60, 40, 60, 120]);
    }
    function naZet() {
      if (P.gewonnen(S)) gewonnen(); else if (P.vast(S)) blad = 'vast';
      slaOp(); teken();
    }
    function zet(z) {
      const voor = P.kloon(S);
      if (S.klaarMee || !P.doe(S, z)) return false;
      terug.push(voor); if (terug.length > 400) terug.shift();
      sel = tip = null; zeg(''); tril(8); naZet();
      if (!S.klaarMee && P.vanzelf) kanAf();
      return true;
    }
    /** Gaat de rest vanzelf naar de basis? Dan doet de tafel dat, kaart voor kaart. */
    function kanAf() {
      const t = P.kloon(S);
      for (let a = P.vanzelf(t, true); a; a = P.vanzelf(t, true)) P.schuif(t, a);
      if (!P.gewonnen(t)) return;
      afrond = setInterval(() => {
        const a = P.vanzelf(S, true);
        if (a) { P.schuif(S, a); if (P.gewonnen(S)) stopAfrond(); naZet(); } else stopAfrond();
      }, 75);
    }
    function stopAfrond() { clearInterval(afrond); afrond = 0; }

    // ---------------------------------------------------------------- het bord
    function kaartEl(k) {
      const e = document.createElement('div'), w = K.waarde(k), s = SYM[K.kleur(k)];
      e.dataset.k = k; e.setAttribute('role', 'button'); e.setAttribute('aria-label', W[w] + ' ' + s);
      e.innerHTML = `<span class="h ${w === 10 ? 'tien' : ''}"><b>${W[w]}</b><i>${s}</i></span><span class="m">${s}</span>`;
      return e;
    }
    const zetNeer = (e, p, dx, dy) => { e.style.transform = `translate3d(${p.x + (dx || 0)}px,${p.y + (dy || 0)}px,0) scale(${p.s || 1})`; };
    /** Welke plekken horen bij wat er gekozen of aangewezen is? */
    function merk() {
      const doel = sel ? P.zetten(S).filter(z => z.van === sel.van && z.n === sel.n).map(z => z.naar) : tip && tip.naar ? [tip.naar] : [];
      const erin = (x, p) => !!x && !x.trek && x.van === p.id && p.n <= x.n;
      return p => (erin(sel, p) ? 'sel ' : '') + (erin(tip, p) || (p.n === 1 && doel.includes(p.id)) ? 'hint' : '');
    }
    function tekenBord() {
      const f = $('.veld'), b = $('.bord'), kl = merk();
      M = C.plaats(S, { bw: f.clientWidth, bh: f.clientHeight, staand: staand() });
      b.style.cssText = `--kw:${M.kw}px;--kh:${M.kh}px;--fs:${M.fs}px`;
      b.querySelectorAll('.plek').forEach(e => e.remove());
      b.insertAdjacentHTML('afterbegin', M.plekken.map(p => `<div class="plek ${kl({ id: p.id, n: M.kaarten.some(k => k.id === p.id) ? 0 : 1 })}" data-p="${p.id}" style="transform:translate(${p.x}px,${p.y}px) scale(${p.s || 1})">${p.t || ''}</div>`).join(''));
      const was = waar; waar = new Map();
      M.kaarten.forEach((p, i) => {
        let e = els.get(p.k);
        if (!e) { e = kaartEl(p.k); els.set(p.k, e); b.appendChild(e); }
        waar.set(p.k, p); p.z = i + 1;
        const oud = was.get(p.k), bewogen = oud && (Math.abs(oud.x - p.x) > 1 || Math.abs(oud.y - p.y) > 1);
        e.className = `k ${K.rood(p.k) ? 'r' : ''} ${p.dicht ? 'dicht' : ''} ${p.vast ? 'vast' : ''} ${p.weg ? 'weg' : ''} ${kl(p)}`;
        e.style.setProperty('--fs', p.fs ? p.fs + 'px' : ''); if (!p.fs) e.style.removeProperty('--fs');
        zetNeer(e, p);
        // wie beweegt gaat boven de rest langs
        e.style.zIndex = bewogen ? 1000 + p.z : p.z;
        if (bewogen) setTimeout(() => { if (waar.get(p.k) === p) e.style.zIndex = p.z; }, 230);
      });
      for (const [k, e] of els) if (!waar.has(k)) { e.remove(); els.delete(k); }
    }
    function tekenRand() {
      const [l, r] = C.balk(S), uit = !!S.klaarMee, t = C.trek && C.trek(S);
      $('#links').textContent = l; $('#rechts').textContent = r; $('#tijd').textContent = nu();
      $('[data-a=terug]').disabled = !terug.length || uit; $('[data-a=tip]').disabled = uit;
      if (t) { const d = $('[data-a=trek]'); d.disabled = !t.kan || uit; d.classList.toggle('hint', !!tip && !!tip.trek); d.innerHTML = `<span class="st">${t.n ? '<i></i>'.repeat(Math.min(3, t.n)) : '<b style="font-size:26px">↻</b>'}</span>${t.naam}`; }
      $('#uit').innerHTML = blad ? BLAD[blad]() : '';
    }
    const teken = () => { tekenRand(); tekenBord(); };   // eerst de knoppen: die bepalen hoeveel ruimte er voor de kaarten is
    let zegT = 0;
    function zeg(t) { const e = $('#zeg'); if (!e) return; if (t) e.textContent = t; e.classList.toggle('aan', !!t); clearTimeout(zegT); if (t) zegT = setTimeout(() => e.classList.remove('aan'), 2600); }
    const onderop = (id, n) => M.kaarten.filter(p => p.id === id && p.n <= n);
    function schud(id, n) {
      for (const p of onderop(id, n)) { const e = els.get(p.k), t = e.style.transform; if (e.animate) e.animate([{ transform: t }, { transform: 'translateX(-5px) ' + t }, { transform: 'translateX(5px) ' + t }, { transform: t }], { duration: 220 }); }
    }

    // ---------------------------------------------------------------- vinger: slepen of tikken
    function neer(e) {
      if (!S || S.klaarMee || view !== 'spel' || v || afrond || blad || e.button > 0) return;
      const d = e.target.closest('.bord [data-k],.bord [data-p]'); if (!d) return;
      const p = d.dataset.k != null ? waar.get(+d.dataset.k) : { id: d.dataset.p, n: 0 };
      v = { pid: e.pointerId, id: p.id, n: p.n, pak: P.los ? Math.min(p.n, P.los(S, p.id)) : 0, x: e.clientX, y: e.clientY, sleept: false, naar: null };
      try { $('.bord').setPointerCapture(e.pointerId); } catch (x) { /* vinger is al weer weg */ }
    }
    /** De plek waar het gesleepte stapeltje het dichtst bij ligt en waar het ook mag. */
    function doelVan(dx, dy) {
      const k = onderop(v.id, v.pak)[0], x = k.x + dx, y = k.y + dy; let best = null, bd = M.kw * .95;
      if (Math.hypot(dx, dy) < M.kw * .3) return null;
      for (const z of P.zetten(S)) {
        if (z.van !== v.id || z.n !== v.pak) continue;
        const l = M.kaarten.filter(p => p.id === z.naar && p.n === 1)[0] || M.plekken.find(p => p.id === z.naar);
        const d = Math.hypot(l.x - x, Math.max(0, Math.abs(l.y - y) - M.kh * .8));
        if (d < bd) { bd = d; best = z.naar; }
      }
      return best;
    }
    function beweeg(e) {
      if (!v || e.pointerId !== v.pid || !v.pak) return;
      const dx = e.clientX - v.x, dy = e.clientY - v.y;
      if (!v.sleept) { if (Math.hypot(dx, dy) < 9) return; v.sleept = true; if (sel || tip) { sel = tip = null; teken(); } }
      for (const p of onderop(v.id, v.pak)) { const k = els.get(p.k); k.classList.add('los'); k.style.zIndex = 2000 + p.z; zetNeer(k, p, dx, dy); }
      const n = doelVan(dx, dy);
      if (n === v.naar) return;
      v.naar = n;
      app.querySelectorAll('.bord .doel').forEach(k => k.classList.remove('doel'));
      if (n) { const l = onderop(n, 1)[0]; (l ? els.get(l.k) : $(`.plek[data-p="${n}"]`)).classList.add('doel'); }
    }
    function laatLos(e) {
      if (!v || e.pointerId !== v.pid) return;
      const w = v; v = null;
      if (!w.sleept) { if (e.type === 'pointerup') tik(w.id, w.n); return; }
      for (const p of onderop(w.id, w.pak)) { const k = els.get(p.k); k.classList.remove('los'); void k.offsetWidth; }
      if (e.type === 'pointerup' && w.naar && zet({ van: w.id, n: w.pak, naar: w.naar })) return;
      teken();
    }
    /** Tik: meteen de beste zet. Weet de tafel het niet, dan lichten de plekken op waar het mag en kies je zelf. */
    function tik(id, n) {
      if (id === 'stapel') { KNOP.trek(); return; }
      if (sel && sel.van !== id && zet({ van: sel.van, n: sel.n, naar: id })) return;
      if (!n || (sel && sel.van === id)) { sel = tip = null; teken(); return; }
      const z = P.tikZet(S, id, n);
      if (z && zet(z)) return;
      tip = sel = null;
      const pak = P.los ? Math.min(n, P.los(S, id)) : 0;
      if (pak && P.zetten(S).some(x => x.van === id && x.n === pak)) { sel = { van: id, n: pak }; teken(); zeg('Tik op de plek waar hij heen moet'); return; }
      teken(); schud(id, pak || n); if (id[0] !== 'f') zeg(C.nee || 'Die kan nu nergens heen');
    }

    // ---------------------------------------------------------------- schermen
    const knop = (a, t, stil) => `<button class="btn ${stil ? 'quiet' : ''}" data-a="${a}">${t}</button>`;
    const onder = (h, p, k, door) => `<div class="onderblad" ${door ? 'data-a="door"' : ''}><div data-a="niets"><h2>${h}</h2><p>${p}</p>${k}</div></div>`;
    const BLAD = {
      vraag: () => onder('Nieuw potje?', 'Dit potje telt dan als gestopt.', knop('nog', 'Nieuw potje') + knop('over', 'Dit potje opnieuw', 1) + knop('door', 'Doorspelen', 1), 1),
      vast: () => onder('Je zit vast', C.vastTekst || 'Er kan geen kaart meer weg.', knop('terug', 'Zet terug') + knop('over', 'Dit potje opnieuw', 1) + knop('nog', 'Nieuw potje', 1)),
      win: () => onder('🎉 Gewonnen!', C.uitslag(S, nu()) + (S.record ? '. Nieuw record!' : ''), `<div class="btnrow">${knop('menu', 'Menu', 1)}${knop('nog', 'Nieuw potje')}</div>`),
    };
    function vMenu() {
      const st = opslag.stand || {}, pijl = '<span style="font-size:22px">›</span>';
      return `<div class="wrap"><div class="top"><button class="back" data-a="exit">${IC.terug} Spellen</button></div><h1 style="font-size:34px">${C.em} ${C.naam}</h1>
        <p class="muted" style="margin:0">${C.zin}</p>${C.regel()}
        <div class="niv">${S && !S.klaarMee ? `<button data-a="verder" style="border-color:var(--accent)"><span><b>Verder met je potje</b><br><span>${stand(S.stand).naam}, ${S.zetten} ${S.zetten === 1 ? 'zet' : 'zetten'} gedaan</span></span>${pijl}</button>` : ''}
          ${C.standen.map(x => `<button data-a="nieuw" data-n="${x.v}"><span><b>${x.naam}</b><br><span>${x.uitleg}${st[x.v] ? ` · ${st[x.v].n}× gewonnen, ${C.best(st[x.v])}` : ''}</span></span>${pijl}</button>`).join('')}</div>
        <div class="kaart uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">${C.uitleg.map(u => `<li>${u}</li>`).join('')}</ul></div></div>`;
    }
    const vSpel = () => `<div class="spel"><div class="standbalk"><span id="links"></span><span id="tijd"></span><span id="rechts"></span></div>
      <div class="veld"><div class="bord"></div><div id="zeg" role="status"></div></div>
      <div class="duim"><button data-a="menu">${IC.menu}Menu</button><button data-a="vraag">${IC.nieuw}Nieuw</button><button data-a="tip">${IC.tip}Tip</button><button data-a="terug">${IC.undo}Terug</button>${C.trek ? '<button data-a="trek"></button>' : ''}</div><div id="uit"></div></div>`;
    function render(delen) {
      const spel = view === 'spel' && S;
      document.body.classList.toggle('speelt', !!spel);
      app.innerHTML = spel ? vSpel() : vMenu(); els = new Map(); waar = new Map();
      if (!spel) return;
      const b = $('.bord'); b.classList.add('stil'); teken();
      if (delen) { for (const [k, e] of els) zetNeer(e, { x: M.kw * 4, y: $('.veld').clientHeight + 40, s: waar.get(k).s }); }
      void b.offsetWidth; b.classList.remove('stil');
      if (delen) for (const [k, e] of els) { const p = waar.get(k); e.style.transitionDelay = Math.min(p.z * 7, 420) + 'ms'; zetNeer(e, p); setTimeout(() => { e.style.transitionDelay = ''; }, 650); }
    }
    const KNOP = {
      exit() { slaOp(); W2.terug('../index.html#spellen'); },
      nieuw(a) { nieuw(+a.dataset.n); },
      nog() { nieuw(S.stand); },
      over() { stopAfrond(); begin(S.seed, S.stand, S.id); },
      vraag() { if (!S.klaarMee && !afrond) { blad = 'vraag'; tekenRand(); } },
      door() { blad = ''; tekenRand(); },
      niets() { /* tik op het blad zelf: niets doen */ },
      verder() { t0 = Date.now() - (S.duur || 0); view = 'spel'; blad = P.vast(S) ? 'vast' : ''; render(); },
      menu() { stopAfrond(); slaOp(); view = 'menu'; blad = ''; render(); },
      trek() { if (S.klaarMee || afrond || !C.trek) return; if (!zet({ trek: true })) zeg('De stapel is op'); },
      terug() { if (terug.length && !afrond) { S = terug.pop(); sel = tip = null; blad = ''; zeg(''); slaOp(); teken(); } },
      /** Eerste tik wijst de zet aan, nog een tik doet hem. */
      tip() {
        if (afrond) return;
        if (tip) { zet(tip); return; }
        sel = null; tip = P.hint(S); teken();
        zeg(!tip ? 'Niets nuttigs meer. Probeer Terug.' : tip.trek ? 'Trek een kaart' : 'Nog een keer Tip doet deze zet');
      }
    };
    app.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a); });
    app.addEventListener('pointerdown', neer); app.addEventListener('pointermove', beweeg); app.addEventListener('pointerup', laatLos); app.addEventListener('pointercancel', laatLos);
    window.addEventListener('resize', () => { if (view === 'spel' && S) { v = null; teken(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) slaOp(); else if (S && !S.klaarMee) t0 = Date.now() - (S.duur || 0); });
    setInterval(() => { const el = document.getElementById('tijd'); if (el && S && !S.klaarMee && !document.hidden) el.textContent = nu(); }, 1000);
    root.__w2back = () => { if (blad === 'vraag') { KNOP.door(); return true; } if (view !== 'menu') { KNOP.menu(); return true; } return false; };
    if (root.W2 && W2.draaien) W2.draaien(true);
    render();
    // een bewaard potje dat al vanzelf te winnen was (app weggezet tijdens het afronden)
    if (view === 'spel') { if (P.vast(S)) { blad = 'vast'; tekenRand(); } else if (P.vanzelf) kanAf(); }
    return { stand: () => S, zetStand(s) { stopAfrond(); S = Object.assign(S, s); blad = ''; teken(); }, zet };
  }
  root.W2Kaarttafel = { start, rijen, SYM };
})(window);
