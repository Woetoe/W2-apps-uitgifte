/* W2 Apps — Royal Lounge Castle: de uitbreiding van december 2026.

   - Verdiepingen en de lift (kelder, begane grond, speelzaal, troonzaal + kamers, toren)
   - Speelzaal: aan een tafel wachten op een tegenstander; is de tafel vol, dan begint het spel via internet met een
     spelcode die beide telefoons al hebben (localStorage 'w2-lobby', opgepikt door w2.js en netgame.js)
   - Emotes (zwaaien, dansen …), vrienden en fluisteren, badges en titels
   - Judomat (je band, club en judo uit de judoplanner; training bijschrijven), boeken toevoegen via je boekenkast
   - Jukebox en sfeermuziek, het weetje van de dag en het thema van de week, de feestavond

   app.js roept window.W2KasteelMeer(ctx) aan met wat hij nodig heeft en krijgt de haakjes terug. */
(function (root) {
  'use strict';

  root.W2KasteelMeer = function (ctx) {
    const { S, T, N, W, U, ik, esc, toast, instel, bewaarInstel } = ctx;
    const SV = { '.sv': 'timestamp' };
    const $ = id => document.getElementById(id);
    const ok = p => /^[a-z0-9]{16}$/.test(p || '');
    const W2D_ = () => root.W2D;

    // ================================================================== muziek
    const MZ = root.W2KasteelMuziek ? root.W2KasteelMuziek.maak() : null;
    const geluidAan = () => instel.geluid !== false;
    function stijlVoor(id) {
      if (id === 'troon' && W.feestNu()) return 'feest';
      if (id === 'arcade') return 'arcade';
      if (id === 'taverne' && S.taverneNummer != null) return root.W2KasteelMuziek.NUMMERS[S.taverneNummer] || 'taverne';
      if (String(id).startsWith('k-')) {
        const k = S.kamer || {}, jb = W.neergezet(k, 'jukebox') > 0;
        return jb ? (root.W2KasteelMuziek.NUMMERS[+k.j | 0] || 'kamer') : 'rustig';
      }
      return id;
    }
    function muziekBij() { if (MZ && S.zaalId) MZ.speel(stijlVoor(S.zaalId)); }
    function geluidKnop() { const b = $('geluid'); if (b) { b.textContent = geluidAan() ? '🔊' : '🔇'; b.setAttribute('aria-label', geluidAan() ? 'Geluid uit' : 'Geluid aan'); } }
    if (MZ) {
      MZ.aan(geluidAan());
      document.addEventListener('pointerdown', () => MZ.wek(), { passive: true });
      document.addEventListener('visibilitychange', () => MZ.pauze(document.hidden));
    }
    if ($('geluid')) {
      geluidKnop();
      $('geluid').onclick = () => { instel.geluid = !geluidAan(); bewaarInstel(); if (MZ) { MZ.aan(geluidAan()); muziekBij(); MZ.wek(); } geluidKnop(); toast(geluidAan() ? '🔊 Muziek aan' : '🔇 Muziek uit'); };
    }
    function jukeboxBlad() {
      const NR = root.W2KasteelMuziek.NUMMERS, ST = root.W2KasteelMuziek.STIJLEN;
      const eigen = S.zaalId === 'k-' + ik.id, taverne = S.zaalId === 'taverne';
      const nu = eigen ? (+((S.kamer || {}).j) | 0) : taverne ? S.taverneNummer : null;
      const html = `<div class="lijst">${NR.map((s, i) => `<div class="rij2 ${nu === i ? 'ik' : ''}"><div class="pk" style="font-size:22px;width:34px">${['🎷', '🪩', '🏰', '👾', '🌙'][i] || '🎵'}</div><div class="t"><b>${esc(ST[s].naam)}</b></div><button class="btn q" type="button" data-nr="${i}">${nu === i ? 'Speelt' : 'Kies'}</button></div>`).join('')}</div>
        <p class="muted small" style="margin:0">${eigen ? 'Bezoekers horen dit nummer ook in je kamer.' : taverne ? 'Alleen jij hoort wat je kiest; de anderen kiezen zelf.' : 'Dit is de jukebox van iemand anders: luister maar mee.'}${geluidAan() ? '' : ' Je muziek staat uit (🔇 bovenin).'}</p>`;
      if (!eigen && !taverne) { U.sheet('🎵 Jukebox', html.replace(/<button[^>]*>[^<]*<\/button>/g, ''), [{ label: 'Sluiten', value: null, kind: 'q' }]); return; }
      const b = U.sheet('🎵 Jukebox', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.el.addEventListener('click', async e => {
        const k = e.target.closest('button[data-nr]'); if (!k) return;
        const i = +k.dataset.nr;
        if (taverne) { S.taverneNummer = i; muziekBij(); b.close(); toast('🎵 ' + ST[NR[i]].naam); return; }
        const kamer = Object.assign({}, S.kamer || {}, { j: i });
        try { await N.kamer(ik.id, kamer); S.kamer = kamer; if (S.alles) S.alles.kamers[ik.id] = kamer; muziekBij(); b.close(); toast('🎵 ' + ST[NR[i]].naam); }
        catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet bewaard: geen internet?'); }
      });
    }

    // ================================================================== meubels bij de onderdelen van de app
    /** Tik op bv. de halterbank of de biertap: wat het is, en (als je wilt) meteen naar dat onderdeel van W2 Apps. */
    function appBlad(m, eigenaar) {
      const c = W.CAT[m.i], a = W.APPS[c.app]; if (!a) return;
      const zelf = !eigenaar || eigenaar === ik.id;
      const html = `<div style="display:flex;gap:12px;align-items:center"><span style="font-size:40px">${a[1]}</span><div><b style="font:800 18px var(--f-display)">${esc(c.naam)}</b><small class="muted" style="display:block">Hoort bij ${esc(a[0])}</small></div></div>
        ${c.zin ? `<p style="margin:0">${esc(c.zin)}</p>` : ''}
        <p class="muted small" style="margin:0">${zelf ? 'Tik op de knop en je gaat meteen naar ' + esc(a[0]) + '. Terug in het kasteel kom je via Spellen › Royal Lounge Castle.' : esc(ctx.naamVan(eigenaar)) + ' heeft dit in de kamer staan. Zelf ook gebruiken? Ga naar ' + esc(a[0]) + '.'}</p>`;
      const bw = c.app === 'bolwerk' ? bwBlok(zelf ? ik.id : eigenaar, zelf) : '';
      U.sheet(a[1] + ' ' + c.naam, html + bw, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar ' + a[0], value: 'ga' }]).done.then(r => {
        if (r.value !== 'ga') return;
        ctx.verlaat();
        location.href = '../' + c.app + '/index.html';
      });
    }

    // ================================================================== Retrokelder: kasten in de Arcadehal, de oude computer in je kamer
    const AR = () => root.W2Arcade;
    const arcSpellen = () => (AR() ? AR().SPELLEN : W.ARCADE.map(([id, naam]) => ({ id, naam, e: '🕹️' })));
    const getal = n => Math.floor(n || 0).toLocaleString('nl-NL');
    async function arcLees() {
      let d = null;
      try { d = await N.lees('/kas/arc'); } catch (e) { if (e && e.regels) ctx.regelsMelding(); return null; }
      const uit = {};
      for (const sp of arcSpellen()) uit[sp.id] = arcRangUit((d || {})[sp.id], ik.id);
      return uit;
    }
    // zelfde als rangUit in retro/score.js (een test bewaakt dat ze hetzelfde uitkomen)
    function arcRangUit(rij, ikId) {
      const uit = [];
      for (const [pid, x] of Object.entries(rij || {})) {
        const sc = Math.floor(+(x && x.s));
        if (!ok(pid) || !Number.isFinite(sc) || sc <= 0 || sc > 99999999) continue;
        uit.push({ pid, naam: W.schoon(x.n, 20) || '?', s: sc, t: +x.t || 0, ik: pid === ikId });
      }
      return uit.sort((a, b) => b.s - a.s || a.t - b.t);
    }
    /** Naar de Retrokelder. Je plek (zaal, x, y) gaat mee, zodat anderen je hier zien spelen zolang je speelt. */
    const naarRetro = spel => {
      try {
        const me = T.ik(), o = (S.online || {})[ik.id] || {};
        if (me && S.zaalId) localStorage.setItem('w2-kas-speelplek', JSON.stringify({ r: S.zaalId, x: Math.round(me.fx), y: Math.round(me.fy), a: String(o.a || ik.a || ''), z: String(o.z || ''), j: Number.isInteger(o.j) ? o.j : null, t: Date.now() }));
      } catch (e) {}
      ctx.verlaat(); location.href = '../retro/index.html?van=kasteel' + (spel ? '#' + spel : '');
    };
    const laden = '<p class="muted" style="margin:0">Laden…</p>';
    /** Tik op een kast in de Arcadehal: de Kelderrecords van dat spel en meteen spelen. */
    function arcKastBlad(spel) {
      const sp = arcSpellen().find(x => x.id === spel); if (!sp) return;
      const b = U.sheet(sp.e + ' ' + sp.naam, laden, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: '▶ Spelen', value: 'ga' }]);
      b.done.then(r => { if (r.value === 'ga') naarRetro(spel); });
      arcLees().then(alles => {
        const l = alles ? alles[spel] : null, ikPlek = l ? l.findIndex(x => x.ik) : -1;
        const html = !l ? '<p class="muted" style="margin:0">Geen internet: de Kelderrecords kun je nu niet zien.</p>'
          : !l.length ? `<p style="margin:0">Nog niemand heeft een record in ${esc(sp.naam)}. Word jij de eerste? Dat levert <b>5</b> kasteelpunten op.</p>`
          : `<p class="muted small" style="margin:0">Kelderrecords: de beste score van iedereen. Verbreek je het record van een ander, dan krijg je <b>15</b> kasteelpunten (eigen record verbeterd: 5).</p>
            <div class="lijst">${l.slice(0, 10).map((x, i) => `<div class="rij2 ${x.ik ? 'ik' : ''}"><div class="pk" style="font-size:18px;width:30px">${i === 0 ? '👑' : i + 1}</div><div class="t"><b>${esc(x.ik ? 'Jij' : x.naam)}</b></div><b style="font-variant-numeric:tabular-nums">${getal(x.s)}</b></div>`).join('')}</div>
            ${ikPlek >= 10 ? `<p class="muted small" style="margin:0">Jij staat ${ikPlek + 1}e met ${getal(l[ikPlek].s)}.</p>` : ''}`;
        vervang(b, html);
      });
    }
    /** Oude computer (of arcadekast) in iemands kamer: de records van de eigenaar. Elders: de Kelderrecords per spel. */
    function arcComputerBlad(m, eigenaar) {
      const c = W.CAT[m.i], zelf = !eigenaar || eigenaar === ik.id;
      const titel = (m.i === 'retrocomputer' ? '🖥️ ' : '🕹️ ') + (eigenaar ? (zelf ? c.naam : c.naam + ' van ' + ctx.naamVan(eigenaar)) : c.naam);
      const b = U.sheet(titel, laden, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: zelf ? '▶ Aanzetten' : '▶ Zelf spelen', value: 'ga' }]);
      b.done.then(r => { if (r.value === 'ga') naarRetro(); });
      arcLees().then(alles => {
        if (!alles) { vervang(b, '<p class="muted" style="margin:0">Geen internet: de records kun je nu niet zien.</p>'); return; }
        const wie = eigenaar || null;
        const rijen = arcSpellen().map(sp => {
          const l = alles[sp.id] || [], i = wie ? l.findIndex(x => x.pid === wie) : 0, x = l[i];
          const rechts = x ? `<b style="font-variant-numeric:tabular-nums">${getal(x.s)}</b>` : '<span class="muted">–</span>';
          const onder = !x ? (wie ? 'nog geen record' : 'nog niemand') : wie ? (i === 0 ? '👑 Kelderrecord!' : (i + 1) + 'e van ' + l.length) : '👑 ' + esc(x.ik ? 'jij' : x.naam);
          return `<div class="rij2"><div class="pk" style="font-size:20px;width:30px">${sp.e}</div><div class="t"><b>${esc(sp.naam)}</b><small>${onder}</small></div>${rechts}</div>`;
        }).join('');
        vervang(b, `<p class="muted small" style="margin:0">${wie ? (zelf ? 'Je records uit de Retrokelder. Bezoekers zien ze hier ook.' : 'De records van ' + esc(ctx.naamVan(wie)) + ' uit de Retrokelder.') : 'De Kelderrecords: de beste van iedereen per spel.'}</p><div class="lijst">${rijen}</div>`);
      });
    }
    /** Inhoud van een open blad vervangen (het blad opent meteen met "Laden…"). */
    function vervang(b, html) {
      const el = b && b.el; if (!el) return;
      const doel = [...el.querySelectorAll('p.muted')].find(p => p.textContent === 'Laden…');
      if (doel) doel.outerHTML = html;
    }

    // ================================================================== verdiepingen en lift
    function liftBlad(viaLift) {
      const tel = {};
      for (const o of Object.values(S.online)) if (ctx.isOnline(o)) tel[o.r] = (tel[o.r] || 0) + 1;
      const wachten = Object.values(L.boom || {}).filter(l => W.lobbyStand(l, N.nu()) === 'wacht').length;
      const sub = { vleugel: 'een deur naar ieders kamer', tuin: 'boter-kaas-en-eieren', taverne: 'vier op een rij', kerker: 'schatkist + vier op een rij', arcade: 'een kast per Retrokelder-spel en de Kelderrecords', speelzaal: 'wachten op een tegenstander voor een spel', toren: 'uitzicht, erebord en prijzenkast', troon: W.feestNu() ? '🪩 nu feestavond!' : 'feestavond op vrijdag vanaf 20:00' };
      const rij = id => {
        const t = ctx.zaalTitel(id);
        return `<div class="rij2 ${id === S.zaalId ? 'ik' : ''}"><div class="pk" style="font-size:24px;width:34px">${t.split(' ')[0]}</div><div class="t"><b>${esc(t.replace(/^\S+ /, ''))}</b><small>${tel[id] || 0} online${sub[id] ? ' · ' + sub[id] : ''}${id === 'speelzaal' && wachten ? ' · ' + wachten + ' wacht' : ''}</small></div>${id === S.zaalId ? '<small class="muted">hier</small>' : `<button class="btn q" data-z="${id}" type="button">Ga</button>`}</div>`;
      };
      const hier = W.verdiepingVan(S.zaalId);
      const html = W.VERDIEPING.map(v => `<h4 style="margin:4px 0 -2px;font:800 14px var(--f-display);color:${v.n === hier ? 'var(--acc)' : 'var(--muted)'}">${v.n === hier ? '▶ ' : ''}${esc(v.naam)}</h4><div class="lijst">${v.zalen.map(rij).join('')}</div>`).join('')
        + `<div class="lijst" style="margin-top:6px">${S.zaalId === 'k-' + ik.id ? '' : `<div class="rij2"><div class="pk" style="font-size:24px;width:34px">🏠</div><div class="t"><b>Mijn kamer</b><small>Richt hem in met je spullen</small></div><button class="btn q" data-z="k-${ik.id}" type="button">Ga</button></div>`}</div>`;
      const b = U.sheet(viaLift ? '🛗 Lift · kies een verdieping' : '🏰 Royal Lounge Castle', html, viaLift ? [{ label: 'Sluiten', value: null, kind: 'q' }] : [{ label: '💬 Feedback', value: 'feedback', kind: 'q' }, { label: 'Sluiten', value: null, kind: 'q' }]);
      b.done.then(r => { if (r && r.value === 'feedback' && ctx.naarFeedback) ctx.naarFeedback(); });
      b.el.addEventListener('click', e => {
        const k = e.target.closest('button[data-z]'); if (k) { b.close(); ctx.gaNaar(k.dataset.z, viaLift || W.verdiepingVan(k.dataset.z) !== hier ? 'lift' : S.zaalId); if (viaLift) toast('🛗 Ding!'); return; }
        if (e.target.closest('button[data-vl]')) { b.close(); ctx.kamersBlad(); }
      });
    }

    // ================================================================== speelzaal: wachten aan een tafel
    const L = { boom: {}, stop: null, mijn: null, gestart: new Set(), blad: null, ververs: null };
    function lobbyVolg(aan) {
      if (aan && !L.stop) L.stop = N.volg('/kas/lob', b => { L.boom = b || {}; lobbyBijwerken(); });
      if (!aan && L.stop) { L.stop(); L.stop = null; L.boom = {}; }
    }
    const lob = spel => L.boom[spel] || null;
    const zitAan = (l, pid) => !!l && (l.a === pid || l.b === pid);
    function lobbyBijwerken() {
      const nu = N.nu();
      if (S.zaal && S.zaalId === 'speelzaal') for (const m of S.zaal.meubels) {
        const spel = m.extra && m.extra.lobby; if (!spel) continue;
        const l = lob(spel), st = W.lobbyStand(l, nu), G = W.LOBBY[spel];
        T.label(m.slot, G.e + ' ' + G.naam + (st === 'wacht' ? ' · 1 wacht' : st === 'vol' ? ' · start!' : st === 'gestart' ? ' · bezig' : ''));
      }
      // eigen plek kwijt (iemand anders ging erop zitten of het verliep)?
      if (L.mijn) { const l = lob(L.mijn); if (!zitAan(l, ik.id) || W.lobbyStand(l, nu) === 'leeg') L.mijn = null; }
      // vol en ik zit erbij: aftellen en dan naar het spel
      for (const [spel, l] of Object.entries(L.boom)) {
        if (!W.LOBBY[spel] || W.lobbyStand(l, nu) !== 'vol' || !zitAan(l, ik.id) || L.gestart.has(l.c)) continue;
        L.gestart.add(l.c);
        aftellen(spel, l);
      }
      if (L.blad && L.blad.teken) L.blad.teken();
    }
    function aftellen(spel, l) {
      const G = W.LOBBY[spel], tegen = l.a === ik.id ? l.bn : l.an;
      let n = Math.round(W.LOBBY_START / 1000);
      const tel = () => { toast(G.e + ' ' + G.naam + ' tegen ' + W.schoon(tegen, 20) + ' begint over ' + n + '…'); n--; };
      tel();
      const klok = setInterval(() => { if (n > 0) tel(); }, 1000);
      try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {}
      setTimeout(async () => {
        clearInterval(klok);
        // wie als eerste zat maakt het spel; die zet de tafel op "gestart"
        if (l.a === ik.id) await N.lob(spel, Object.assign({}, l, { g: SV })).catch(() => {});
        try {
          localStorage.setItem('w2-lobby', JSON.stringify({ spel, rol: l.a === ik.id ? 'host' : 'join', code: l.c, at: Date.now(), naam: ik.naam }));
          if (!localStorage.getItem('w2-name')) localStorage.setItem('w2-name', ik.naam);
        } catch (e) {}
        L.mijn = null;
        ctx.verlaat();
        location.href = '../' + spel + '/index.html';
      }, W.LOBBY_START);
    }
    /** Op de kruk naast de tafel gaan zitten (eerste of tweede kruk). */
    function naarKruk(spel, tweede) {
      const t = S.zaal && S.zaal.meubels.find(m => m.extra && m.extra.lobby === spel); if (!t) return;
      const kr = S.zaal.meubels.filter(m => m.i === 'kruk' && Math.abs(m.x - t.x) <= 1 && Math.abs(m.y - t.y) <= 1);
      const k = kr[tweede ? 1 : 0] || kr[0];
      if (k) ctx.loopNaar(k.x, k.y);
    }
    async function opstaan(stil) {
      const spel = L.mijn; if (!spel) return;
      L.mijn = null;
      const l = lob(spel); if (!zitAan(l, ik.id) || W.lobbyStand(l, N.nu()) !== 'wacht' && W.lobbyStand(l, N.nu()) !== 'vol') return;
      const rest = l.a === ik.id ? (l.b ? { s: spel, a: l.b, an: l.bn, b: '', bn: '', c: l.c } : null) : Object.assign({}, l, { b: '', bn: '' });
      if (rest) delete rest.g;
      try { await N.lob(spel, rest); if (!stil) toast('Je bent opgestaan'); } catch (e) {}
    }
    function lobbyBlad(spel) {
      const G = W.LOBBY[spel];
      const b = U.sheet(G.e + ' ' + G.naam, '<div id="lobby"></div>', [{ label: 'Sluiten', value: null, kind: 'q' }]);
      const teken = () => {
        const el = b.el.querySelector('#lobby'); if (!el) return;
        const l = lob(spel), st = W.lobbyStand(l, N.nu()), mijn = zitAan(l, ik.id);
        const persoon = (pid, n) => `<div class="rij2 ${pid === ik.id ? 'ik' : ''}"><div class="pk" style="font-size:22px;width:30px">🪑</div><div class="t"><b>${esc(W.schoon(n, 20))}${pid === ik.id ? ' (jij)' : ''}</b><small>${pid === (l && l.a) ? 'maakt het spel' : 'doet mee'}</small></div></div>`;
        el.innerHTML = `${st === 'leeg' ? `<p class="muted" style="margin:0">Er wacht nog niemand. Ga zitten: je kunt gewoon blijven rondlopen in de speelzaal. Komt er iemand bij, dan begint ${esc(G.naam)} vanzelf via internet.</p><button class="btn wide" type="button" data-l="zit">Ga zitten en wacht</button>`
          : st === 'gestart' ? `<p class="muted" style="margin:0">Hier wordt net gespeeld door ${esc(W.schoon(l.an, 20))} en ${esc(W.schoon(l.bn, 20))}.</p>`
          : `<div class="lijst">${persoon(l.a, l.an)}${l.b ? persoon(l.b, l.bn) : `<div class="rij2"><div class="pk" style="font-size:22px;width:30px">🪑</div><div class="t"><b class="muted">Vrije plek</b><small>wacht op een tegenstander…</small></div></div>`}</div>
            ${!mijn && st === 'wacht' ? '<button class="btn wide" type="button" data-l="mee">Doe mee</button>' : ''}
            ${mijn && st === 'wacht' ? '<button class="btn q wide" type="button" data-l="op">Sta op</button>' : ''}
            ${st === 'vol' ? '<p style="margin:0;text-align:center;font-weight:800">Het spel begint zo! 🎉</p>' : ''}`}
          <p class="muted small" style="margin:0">Je speelt via internet met een spelcode die jullie allebei al hebben. Na het spel kom je terug via Spellen › Royal Lounge Castle.</p>`;
      };
      L.blad = { teken };
      teken();
      b.el.addEventListener('click', async e => {
        const k = e.target.closest('button[data-l]'); if (!k) return;
        const l = lob(spel), a = k.dataset.l;
        try {
          if (a === 'zit') {
            if (L.mijn && L.mijn !== spel) await opstaan(true);
            await N.lob(spel, { s: spel, a: ik.id, an: ik.naam, b: '', bn: '', c: W.lobbyCode() });
            L.mijn = spel; naarKruk(spel, false); toast('🪑 Je wacht aan de tafel van ' + G.naam);
          }
          if (a === 'mee' && l) {
            if (L.mijn && L.mijn !== spel) await opstaan(true);
            const nieuw = Object.assign({}, l, { b: ik.id, bn: ik.naam }); delete nieuw.g;
            await N.lob(spel, nieuw);
            L.mijn = spel; naarKruk(spel, true);
          }
          if (a === 'op') await opstaan();
        } catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet gelukt: geen internet?'); }
      });
      b.done.then(() => { L.blad = null; });
    }
    // zolang je wacht: af en toe laten weten dat je er nog bent (anders verloopt de tafel na 10 minuten)
    setInterval(() => {
      if (!L.mijn || document.hidden) return;
      const l = lob(L.mijn);
      if (zitAan(l, ik.id) && W.lobbyStand(l, N.nu()) === 'wacht' && l.a === ik.id) { const n = Object.assign({}, l); delete n.g; N.lob(L.mijn, n).catch(() => {}); }
    }, 60000);
    root.addEventListener('pagehide', () => { if (L.mijn) opstaan(true); });

    // ================================================================== speltafel in een kamer (bv. Vijfworp aan de reuzendobbelstenen)
    // /kas/klob/<kamer>/<spel>: wie als eerste zit maakt het spel; bij een groepsspel begint die zodra er minstens twee zitten,
    // bij een spel voor twee begint het vanzelf als beide stoelen bezet zijn. Daarna gaat iedereen aan tafel met dezelfde spelcode.
    // Geen eigen live-verbinding (een browser houdt er per server maar een paar open; de zaal gebruikt ze al):
    // even kijken in de database, elke 2,5 s zolang je aan tafel zit of het blad open hebt, anders elke 15 s.
    const KL = { kamer: null, boom: {}, klok: null, mijn: null, gestart: new Set(), blad: null, bezig: false, laatst: 0 };
    async function kamerTafelLees() {
      const kamer = KL.kamer; if (!kamer || KL.bezig) return;
      KL.bezig = true;
      try { const b = await N.lees('/kas/klob/' + kamer); if (KL.kamer === kamer) { KL.boom = b || {}; KL.laatst = Date.now(); kamerTafelBijwerken(); } }
      catch (x) {} finally { KL.bezig = false; }
    }
    function kamerTafelVolg(kamer) {
      if (KL.kamer !== kamer) { KL.boom = {}; KL.laatst = 0; }
      KL.kamer = kamer;
      if (!kamer) { clearInterval(KL.klok); KL.klok = null; return; }
      if (!KL.klok) KL.klok = setInterval(() => {
        if (!KL.kamer || document.hidden) return;
        const snel = KL.blad || KL.mijn;
        if (snel || Date.now() - KL.laatst > 15000) kamerTafelLees();
      }, 2500);
      kamerTafelLees();
    }
    const klob = spel => KL.boom[spel] || null;
    const zitKamer = (l, pid) => W.kamerZitters(l).some(z => z.p === pid);
    function kamerTafelMeubel(spel) { return S.zaal && S.zaal.meubels.find(m => W.CAT[m.i] && W.CAT[m.i].app === spel); }
    function kamerTafelBijwerken() {
      const nu = N.nu();
      if (S.zaal && KL.kamer && S.zaalId === 'k-' + KL.kamer) for (const spel of Object.keys(W.KAMERSPEL)) {
        const m = kamerTafelMeubel(spel); if (!m) continue;
        const l = klob(spel), K = W.KAMERSPEL[spel], st = W.kamerStand(l, nu, K.max), n = W.kamerZitters(l).length;
        T.label(m.slot, st === 'wacht' || st === 'vol' ? '🪑 ' + n + (K.groep ? '' : '/' + K.max) : st === 'gestart' ? '🎲 bezig' : '');
      }
      if (KL.mijn) { const l = klob(KL.mijn); if (!zitKamer(l, ik.id) || W.kamerStand(l, nu, W.KAMERSPEL[KL.mijn].max) === 'leeg') KL.mijn = null; }
      // gestart en ik zit erbij: aftellen en dan naar het spel
      for (const [spel, l] of Object.entries(KL.boom)) {
        if (!W.KAMERSPEL[spel] || !l || !l.g || !l.c || KL.gestart.has(l.c) || !zitKamer(l, ik.id)) continue;
        if (W.kamerStand(l, nu, W.KAMERSPEL[spel].max) !== 'gestart') continue;
        KL.gestart.add(l.c);
        kamerAftellen(spel, l);
      }
      // twee stoelen bezet bij een spel voor twee: wie als eerste zat start het
      for (const [spel, l] of Object.entries(KL.boom)) {
        const K = W.KAMERSPEL[spel];
        if (K && !K.groep && l && l.a === ik.id && W.kamerStand(l, nu, K.max) === 'vol') kamerStart(spel);
      }
      if (KL.blad && KL.blad.teken) KL.blad.teken();
    }
    async function kamerStart(spel) {
      const l = klob(spel); if (!l || l.a !== ik.id || l.g) return;
      const n = W.kamerZitters(l).length; if (n < 2) return;
      try { await N.klob(KL.kamer, spel, Object.assign({}, l, { n, g: SV })); kamerTafelLees(); }
      catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet gelukt: geen internet?'); }
    }
    function kamerAftellen(spel, l) {
      const naam = (W.APPS[spel] || [spel])[0], e = (W.APPS[spel] || ['', '🎲'])[1];
      const anderen = W.kamerZitters(l).filter(z => z.p !== ik.id).map(z => W.schoon(z.n, 20));
      let n = Math.round(W.LOBBY_START / 1000);
      const tel = () => { toast(e + ' ' + naam + (anderen.length ? ' met ' + anderen.join(', ') : '') + ' begint over ' + n + '…'); n--; };
      tel();
      const klok = setInterval(() => { if (n > 0) tel(); }, 1000);
      try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (x) {}
      if (KL.blad && KL.blad.sluit) KL.blad.sluit();
      setTimeout(() => {
        clearInterval(klok);
        const groep = !!W.KAMERSPEL[spel].groep;
        try {
          localStorage.setItem('w2-lobby', JSON.stringify({ spel, rol: l.a === ik.id ? 'host' : 'join', code: l.c, at: Date.now(), naam: ik.naam, multi: groep, n: +l.n || W.kamerZitters(l).length }));
          if (!localStorage.getItem('w2-name')) localStorage.setItem('w2-name', ik.naam);
        } catch (x) {}
        KL.mijn = null;
        ctx.verlaat();
        location.href = '../' + spel + '/index.html?van=kasteel';
      }, W.LOBBY_START);
    }
    async function kamerOpstaan(stil) {
      const spel = KL.mijn; if (!spel || !KL.kamer) return;
      KL.mijn = null;
      const l = klob(spel); if (!zitKamer(l, ik.id) || l.g) return;
      const rest = W.kamerZitters(l).filter(z => z.p !== ik.id);
      const nieuw = rest.length ? { s: spel, a: rest[0].p, an: rest[0].n, m: Object.fromEntries(rest.slice(1).map(z => [z.p, z.n])), c: l.c } : null;
      try { await N.klob(KL.kamer, spel, nieuw); if (!stil) toast('Je bent opgestaan'); } catch (x) {}
    }
    function kamerTafelBlad(m, eigenaar) {
      const spel = W.CAT[m.i].app, K = W.KAMERSPEL[spel], A = W.APPS[spel] || [spel, '🎲'], kamer = eigenaar || ik.id;
      if (KL.kamer !== kamer) kamerTafelVolg(kamer);
      const b = U.sheet(A[1] + ' ' + W.CAT[m.i].naam, '<div id="ktafel"></div>', [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Alleen spelen', value: 'ga', kind: 'q' }]);
      const teken = () => {
        const el = b.el.querySelector('#ktafel'); if (!el) return;
        const l = klob(spel), st = W.kamerStand(l, N.nu(), K.max), zit = W.kamerZitters(st === 'leeg' ? null : l), mijn = zit.some(z => z.p === ik.id);
        const rij = (z, i) => `<div class="rij2 ${z.p === ik.id ? 'ik' : ''}"><div class="pk" style="font-size:22px;width:30px">🪑</div><div class="t"><b>${esc(W.schoon(z.n, 20))}${z.p === ik.id ? ' (jij)' : ''}</b><small>${i === 0 ? 'maakt het spel' : 'doet mee'}</small></div></div>`;
        el.innerHTML = st === 'gestart'
          ? `<p class="muted" style="margin:0">Hier wordt net ${esc(A[0])} gespeeld door ${zit.map(z => esc(W.schoon(z.n, 20))).join(', ')}.</p>`
          : `${zit.length ? `<div class="lijst">${zit.map(rij).join('')}</div>` : `<p class="muted" style="margin:0">Er zit nog niemand aan tafel. Ga zitten en wacht: wie in deze kamer is, kan aanschuiven. ${K.groep ? 'Zitten er minstens twee, dan begint wie als eerste zat het spel (tot ' + K.max + ' spelers).' : 'Zitten jullie met z\'n tweeën, dan begint het vanzelf.'}</p>`}
            ${!mijn && zit.length < K.max ? `<button class="btn wide" type="button" data-k="zit">${zit.length ? 'Schuif aan' : 'Ga zitten'}</button>` : ''}
            ${!mijn && zit.length >= K.max ? '<p class="muted" style="margin:0">De tafel zit vol.</p>' : ''}
            ${mijn && K.groep && zit[0].p === ik.id ? `<button class="btn wide" type="button" data-k="start" ${zit.length >= 2 ? '' : 'disabled'}>${zit.length >= 2 ? 'Begin met ' + zit.length + ' spelers' : 'Wacht op een tweede speler…'}</button>` : ''}
            ${mijn && K.groep && zit[0].p !== ik.id ? `<p style="margin:0;text-align:center;font-weight:700">Wachten tot ${esc(W.schoon(zit[0].n, 20))} begint…</p>` : ''}
            ${mijn ? '<button class="btn q wide" type="button" data-k="op">Sta op</button>' : ''}
            <p class="muted small" style="margin:0">Jullie spelen elk op je eigen telefoon, via internet met een spelcode die jullie al hebben. Terug in het kasteel via Spellen › Royal Lounge Castle.</p>`;
      };
      KL.blad = { teken, sluit: () => b.close() };
      teken();
      b.el.addEventListener('click', async e => {
        const k = e.target.closest('button[data-k]'); if (!k) return;
        const l = klob(spel), st = W.kamerStand(l, N.nu(), K.max), a = k.dataset.k;
        try {
          if (a === 'zit') {
            if (KL.mijn && KL.mijn !== spel) await kamerOpstaan(true);
            if (L.mijn) await opstaan(true);
            if (st === 'leeg') await N.klob(kamer, spel, { s: spel, a: ik.id, an: W.schoon(ik.naam, 20), c: W.lobbyCode() });
            else {
              const m2 = Object.assign({}, l.m || {}); m2[ik.id] = W.schoon(ik.naam, 20);
              const nieuw = Object.assign({}, l, { m: m2 }); delete nieuw.g; delete nieuw.n;
              await N.klob(kamer, spel, nieuw);
            }
            KL.mijn = spel; toast('🪑 Je zit aan tafel');
          }
          if (a === 'start') await kamerStart(spel);
          if (a === 'op') await kamerOpstaan();
          kamerTafelLees();
        } catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet gelukt: geen internet?'); }
      });
      b.done.then(r => {
        if (KL.blad && KL.blad.teken === teken) KL.blad = null;
        if (r && r.value === 'ga') { kamerOpstaan(true); ctx.verlaat(); location.href = '../' + spel + '/index.html'; }
      });
    }
    // zolang je wacht en het spel maakt: af en toe laten weten dat je er nog bent (anders verloopt de tafel na 10 minuten)
    setInterval(() => {
      if (!KL.mijn || !KL.kamer || document.hidden) return;
      const l = klob(KL.mijn);
      if (l && l.a === ik.id && !l.g) { const n = Object.assign({}, l); delete n.n; N.klob(KL.kamer, KL.mijn, n).catch(() => {}); }
    }, 60000);
    root.addEventListener('pagehide', () => { if (KL.mijn) kamerOpstaan(true); });

    // ================================================================== emotes
    function emoteNu() {
      const e = S.emote; if (!e) return '';
      const d = W.EMOTE[e.id]; if (!d) return '';
      return d.duur && Date.now() - e.at > d.duur * 1000 ? '' : e.id;
    }
    function zetEmote(id) {
      S.emote = id ? { id, at: Date.now() } : null;
      ctx.ikBijwerken();
      ctx.zegWaar();
      const d = W.EMOTE[id];
      if (d && d.duur) setTimeout(() => { if (S.emote && S.emote.id === id && Date.now() - S.emote.at >= d.duur * 1000 - 50) { S.emote = null; ctx.ikBijwerken(); ctx.zegWaar(); } }, d.duur * 1000);
    }
    function emoteBlad() {
      const html = `<div class="waren" style="grid-template-columns:repeat(4,1fr)">${Object.entries(W.EMOTE).filter(([, d]) => d.menu !== false).map(([id, d]) => `<button class="waar" type="button" data-e="${id}" style="cursor:pointer;color:var(--text)"><div style="font-size:34px">${d.e}</div><small>${esc(d.naam)}</small></button>`).join('')}</div>
        <p class="muted small" style="margin:0">Iedereen in de zaal ziet het (en hoort een scheetje, als zijn geluid aan staat). Dansen, zitten en slapen duren tot je weer gaat lopen.</p>`;
      const b = U.sheet('😀 Doe iets', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.el.addEventListener('click', e => { const k = e.target.closest('[data-e]'); if (!k) return; b.close(); zetEmote(k.dataset.e); });
    }
    if ($('emoteknop')) $('emoteknop').onclick = emoteBlad;
    // geluid bij een emote (scheetje: elke keer een van vijf), alleen als je muziek/geluid aan staat
    if (T.bijEmote) T.bijEmote((s, e) => { const d = W.EMOTE[e]; if (d && d.geluid && MZ && geluidAan()) MZ.geluid(d.geluid); });

    // ================================================================== vrienden en fluisteren
    S.vrienden = new Set(instel.vrienden || []);
    async function laadVrienden() {
      try { const v = await N.lees('/kas/vriend/' + ik.id); S.vrienden = new Set(Object.keys(v || {}).filter(ok)); instel.vrienden = [...S.vrienden]; bewaarInstel(); } catch (e) {}
    }
    laadVrienden();
    async function vriendWissel(pid) {
      const aan = !S.vrienden.has(pid);
      try { await N.vriend(ik.id, pid, aan); if (aan) S.vrienden.add(pid); else S.vrienden.delete(pid); instel.vrienden = [...S.vrienden]; bewaarInstel(); toast(aan ? '⭐ ' + ctx.naamVan(pid) + ' is nu je vriend' : 'Niet meer bij je vrienden'); }
      catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet gelukt: geen internet?'); }
    }
    let wasOnline = null;
    /** Een vriend komt online: even melden. */
    function onlineVeranderd() {
      const nu = new Set(Object.entries(S.online).filter(([p, o]) => ok(p) && p !== ik.id && ctx.isOnline(o)).map(([p]) => p));
      if (wasOnline) for (const p of nu) if (!wasOnline.has(p) && S.vrienden.has(p)) toast('⭐ ' + ctx.naamVan(p) + ' is online · ' + ctx.zaalTitel(S.online[p].r).replace(/^\S+ /, ''));
      wasOnline = nu;
    }
    function fluisterBlad(pid) {
      const naam = ctx.naamVan(pid), o = S.online[pid];
      if (!ctx.isOnline(o) || o.r !== S.zaalId) { toast('Fluisteren kan alleen als jullie in dezelfde zaal zijn'); return; }
      U.sheet('🤫 Fluister naar ' + naam, `<input class="in" name="m" maxlength="120" placeholder="Alleen ${esc(naam)} ziet dit" autocomplete="off">
        <p class="muted small" style="margin:0">Anderen in de zaal zien je bericht niet. Het blijft wel gewone kasteelchat: zet er niets geheims in.</p>`,
      [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Fluister', value: 'ok', check: f => W.chatSchoon(f.m) ? '' : 'Typ eerst iets.' }], { focus: true }).done.then(r => {
        if (r.value !== 'ok') return;
        const tekst = W.chatSchoon(r.form.m);
        S.gezegd = S.gezegd.concat(tekst).slice(-10);
        T.zeg(ik.id, '🤫 ' + tekst);
        S.log.push({ n: 'Jij → ' + naam, m: '🤫 ' + tekst, ik: true }); ctx.tekenLog();
        N.chat(S.zaalId, W.datum(), ik, tekst, pid).catch(e => { if (e.regels) ctx.regelsMelding(); else toast('Niet verstuurd: geen internet?'); });
      });
    }
    /** Chatbericht: gefluisterd aan een ander → niet laten zien. Geeft null (overslaan) of { tekst, gefluisterd }. */
    function chatFilter(b) {
      if (!b.v) return { gefluisterd: false };
      if (b.v !== ik.id && b.p !== ik.id) return null;
      if (b.p === ik.id) return null;   // eigen gefluister staat al in de log
      return { gefluisterd: true };
    }

    // ================================================================== badges en titels
    // titel: alleen als je de badge echt hebt (uitrekenen kost wat, dus één keer per lading gegevens)
    let titelMemo = { alles: null, t: null, uit: '' };
    function titelNu() {
      const t = instel.titel;
      if (!t || !W.titelOk(t) || !S.alles) return '';
      if (titelMemo.alles !== S.alles || titelMemo.t !== t) titelMemo = { alles: S.alles, t, uit: W.badges(ik.id, S.alles, { feest: !!instel.feest }).some(b => b.heb && b.titel === t) ? t : '' };
      return titelMemo.uit;
    }
    /** Welke fitnessmedailles iemand haalde (uit /kas/doe; namen uit fitness/meer.js). */
    function fitBlok(pid, zelf) {
      const l = W.fitMedailles(pid, S.alles);
      if (!l.length) return '';
      const cat = {}; ((window.FitMeer && window.FitMeer.MEDAILLES) || []).forEach(m => { cat[m.id] = m; });
      const dat = t => t ? new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }) : '';
      return `<h3 style="margin:16px 0 6px">🏋️ Fitnessmedailles <small class="muted">${l.length}</small></h3>
        <p class="muted small" style="margin:0 0 8px">${zelf ? 'Jouw medailles uit Fitness, nieuwste eerst.' : 'Medailles die ' + esc(ctx.naamVan(pid)) + ' haalde in Fitness.'} Elke medaille is 1 kasteelpunt.</p>
        <div class="waren">${l.map(x => { const m = cat[x.m]; return `<div class="waar"><div class="pl" style="font-size:34px;height:48px;width:48px">${m ? m.e : '🏅'}</div><b>${esc(m ? m.naam : 'Medaille')}</b><small>${esc(m ? m.uitleg : 'Behaald in Fitness')}</small><small style="color:var(--goud)">${dat(x.t)}</small></div>`; }).join('')}</div>`;
    }
    /** Medailles uit Bolwerk: per kaart 🥉🥈🥇 (uit /kas/doe; namen uit bolwerk/engine.js als die geladen is). */
    // [kaart-index, naam] in de volgorde van het Bolwerk-menu (20 kaarten sinds 19 dec 2026)
    const BW_KAARTEN = [[0, 'Het Weiland'], [1, 'De Molenbeek'], [10, 'Het Zonnestrand'], [2, 'Het Dennenbos'], [11, 'De Herfstheuvels'], [3, 'De Kruising'], [12, 'De Eilanden'], [4, 'De Rivierdelta'], [5, 'Het Moeras'], [14, 'De Wolkenpas'], [6, 'De Sneeuwpas'], [15, 'De IJsmeren'], [7, 'Twee Bruggen'], [13, 'De Drie Poorten'], [16, 'Het Nachtbos'], [17, 'De Oude Ruïne'], [8, 'De Woestijnvesting'], [18, 'De Vulkaan'], [9, 'De Drakenkloof'], [19, 'De Drakenburcht']];
    function bwBlok(pid, zelf) {
      const med = S.alles ? W.bwMedailles(pid, S.alles) : {}, n = Object.keys(med).length;
      if (!S.alles) return '<p class="muted small" style="margin:8px 0 0">Medailles laden lukt nu niet. Geen internet?</p>';
      const E = { m: '🥉', n: '🥈', z: '🥇', l: '💎' };
      return `<h3 style="margin:16px 0 6px">🏯 Bolwerk-medailles <small class="muted">${n} van ${BW_KAARTEN.length * 4}</small></h3>
        ${n ? '' : `<p class="muted small" style="margin:0 0 8px">${zelf ? 'Nog geen medailles. Haal alle golven op een kaart en je medaille komt hier te staan.' : esc(ctx.naamVan(pid)) + ' heeft nog geen medailles in Bolwerk.'}</p>`}
        <div style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-size:14px">${BW_KAARTEN.map(([i, k], nr) => `<span>${nr + 1}. ${esc(k)}</span><span style="letter-spacing:2px">${['m', 'n', 'z', 'l'].map(m => med[i + '-' + m] ? E[m] : `<span style="opacity:.25;filter:grayscale(1)">${E[m]}</span>`).join('')}</span>`).join('')}</div>`;
    }
    async function badgeBlad(pid) {
      await ctx.laadVlot();
      if (!S.alles) { toast('Kan de badges nu niet ophalen. Geen internet?'); return; }
      const zelf = pid === ik.id, lijst = W.badges(pid, S.alles, { feest: zelf && !!instel.feest });
      const heb = lijst.filter(b => b.heb), titel = zelf ? titelNu() : '';
      const html = `<p class="muted small" style="margin:0">${zelf ? heb.length + ' van ' + lijst.length + ' badges. Elke badge geeft een titel die je onder je naam kunt zetten.' : esc(ctx.naamVan(pid)) + ' heeft ' + heb.length + ' van ' + lijst.length + ' badges.'}</p>
        <div class="waren">${lijst.map(b => `<div class="waar" style="${b.heb ? '' : 'opacity:.55'}"><div class="pl" style="font-size:38px;height:52px;width:52px">${b.heb ? b.e : '🔒'}</div><b>${esc(b.naam)}</b><small>${esc(b.uitleg)}</small>${b.heb ? `<small style="color:var(--goud)">Titel: ${esc(b.titel)}</small>` : `<small>${b.nu} / ${b.doel}</small>`}${zelf && b.heb ? `<button class="btn ${titel === b.titel ? '' : 'q'}" type="button" data-ti="${esc(b.titel)}">${titel === b.titel ? '✓ Onder je naam' : 'Zet onder je naam'}</button>` : ''}</div>`).join('')}</div>`;
      const fit = fitBlok(pid, zelf) + (Object.keys(W.bwMedailles(pid, S.alles)).length ? bwBlok(pid, zelf) : '');
      const b = U.sheet('🏅 Badges' + (zelf ? '' : ' van ' + ctx.naamVan(pid)), html + fit, zelf && titel ? [{ label: 'Titel weghalen', value: 'weg', kind: 'q' }, { label: 'Sluiten', value: null }] : [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.done.then(r => { if (r.value === 'weg') { instel.titel = ''; bewaarInstel(); ctx.ikBijwerken(); ctx.zegWaar(); toast('Titel weggehaald'); } });
      b.el.addEventListener('click', e => {
        const k = e.target.closest('button[data-ti]'); if (!k) return;
        instel.titel = k.dataset.ti; bewaarInstel(); titelMemo.alles = null; ctx.ikBijwerken(); ctx.zegWaar();
        toast('🏅 Je titel: ' + k.dataset.ti); b.close();
      });
    }

    // ================================================================== judomat
    const PROG = { dan1: 'de 1e dan', dan2: 'de 2e dan', dan3: 'de 3e dan' };
    function judoPlanner() { const D = W2D_(); return D ? D.get('judo', null) : null; }
    function judoDeel() { const jd = judoPlanner(); return jd ? W.judoTekst(jd, Date.now(), PROG[jd.programma] || PROG.dan2) : ''; }
    /** Je band en (als je dat wilt) wat je in de judoplanner doet: bijwerken zodra er iets veranderd is. */
    async function judoBijwerken() {
      if (!S.judo || !instel.judoDelen) return;
      const x = judoDeel();
      if (x === (S.judo.x || '')) return;
      const v = { b: +S.judo.b | 0, c: S.judo.c || '', f: S.judo.f || '', x };
      try { await N.judo(ik.id, v); S.judo = v; } catch (e) {}
    }
    (async () => {
      try { S.judo = await N.lees('/kas/judo/' + ik.id); } catch (e) { S.judo = null; }
      if (S.judo && Number.isInteger(+S.judo.b)) { instel.band = +S.judo.b; bewaarInstel(); ctx.ikBijwerken(); }
      judoBijwerken();
    })();
    const band = (b, groot) => { const d = W.bandVan(b); if (!d) return ''; const h = groot ? 22 : 12; return `<span style="display:inline-block;width:${groot ? 120 : 60}px;height:${h}px;border-radius:4px;border:1px solid rgba(255,255,255,.35);background:${d.k2 ? `repeating-linear-gradient(90deg,${d.k} 0 12px,${d.k2} 12px 24px)` : d.k};vertical-align:middle"></span>`; };
    async function judoBlad(pid) {
      const zelf = pid === ik.id;
      let j = null;
      try { j = await N.lees('/kas/judo/' + pid); } catch (e) { if (e.regels) return ctx.regelsMelding(); return toast('Geen internet?'); }
      if (zelf) S.judo = j;
      const naam = zelf ? 'Jij' : ctx.naamVan(pid);
      const d = j && W.bandVan(j.b);
      const html = d ? `<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start">${band(j.b, true)}<b style="font:800 20px var(--f-display)">${esc(d.naam)}</b>
          ${j.c ? `<span>🏯 ${esc(W.schoon(j.c, 40))}</span>` : ''}${j.f ? `<span>💥 Favoriete techniek: <b>${esc(W.schoon(j.f, 40))}</b></span>` : ''}${j.x ? `<span class="muted">${esc(W.schoon(j.x, 300))}</span>` : ''}</div>
          ${zelf ? '<p class="muted small" style="margin:6px 0 0">Ga op je mat staan: dan draag je een judopak met jouw band.</p>' : ''}`
        : `<p class="muted" style="margin:0">${zelf ? 'Zet hier je band, club en favoriete techniek. Bezoekers zien het als ze op je mat tikken, en op de mat draag je een judopak met jouw band.' : esc(naam) + ' heeft nog niets over judo ingevuld.'}</p>`;
      const knoppen = zelf ? [{ label: d ? '✏️ Aanpassen' : '✏️ Invullen', value: 'pas', kind: 'q' }, { label: '🥋 Training bijschrijven', value: 'train' }] : [{ label: 'Sluiten', value: null, kind: 'q' }];
      U.sheet('🥋 Judo' + (zelf ? '' : ' · ' + naam), html, knoppen).done.then(r => {
        if (r.value === 'pas') judoAanpassen(j);
        if (r.value === 'train') trainingBlad();
      });
    }
    function judoAanpassen(j) {
      j = j || {};
      const html = `<label class="muted small" style="font-weight:700">Band<select class="in" name="b">${W.BANDEN.map((b, i) => `<option value="${i}" ${+j.b === i ? 'selected' : ''}>${esc(b.naam)}</option>`).join('')}</select></label>
        <label class="muted small" style="font-weight:700">Club<input class="in" name="c" maxlength="40" value="${esc(j.c || '')}" placeholder="Bijvoorbeeld Judo Club Zuid"></label>
        <label class="muted small" style="font-weight:700">Favoriete techniek<input class="in" name="f" maxlength="40" value="${esc(j.f || '')}" placeholder="Bijvoorbeeld uchi-mata"></label>
        <label style="display:flex;gap:10px;align-items:flex-start;font-size:14px"><input type="checkbox" name="x" ${instel.judoDelen ? 'checked' : ''} style="margin-top:3px"><span>Laat ook zien wat ik in de judoplanner doe: waarvoor ik train, hoe vaak deze maand en mijn wedstrijdpunten. Nooit je notities.</span></label>`;
      U.sheet('🥋 Mijn judo', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bewaar', value: 'ok' }]).done.then(async r => {
        if (r.value !== 'ok') return;
        instel.judoDelen = !!r.form.x; instel.band = +r.form.b | 0; bewaarInstel();
        const v = { b: instel.band, c: W.schoon(r.form.c, 40), f: W.schoon(r.form.f, 40), x: instel.judoDelen ? judoDeel() : '' };
        try { await N.judo(ik.id, v); S.judo = v; ctx.ikBijwerken(); ctx.zegWaar(); toast('🥋 Bewaard'); } catch (x) { if (x.regels) ctx.regelsMelding(); else toast('Niet bewaard: geen internet?'); }
      });
    }
    /** Andersom: vanaf de judomat een training in de judoplanner zetten. */
    function trainingBlad() {
      const D = W2D_(); if (!D) { toast('De judoplanner is hier niet beschikbaar'); return; }
      const SOORT = { training: '🥋 Training', randori: '🤼 Randori', kata: '📐 Kata', wedstrijd: '🏆 Wedstrijd' };
      let soort = 'training';
      const html = `<div class="tabs" id="soort">${Object.entries(SOORT).map(([k, t]) => `<button type="button" data-s="${k}" aria-pressed="${k === soort}">${t}</button>`).join('')}</div>
        <label class="muted small" style="font-weight:700">Hoe lang (minuten)<input class="in" name="duur" type="number" inputmode="numeric" min="5" max="600" value="90"></label>
        <label class="muted small" style="font-weight:700">Notitie (mag leeg)<input class="in" name="notitie" maxlength="200" placeholder="Bijvoorbeeld: veel ne-waza"></label>
        <p class="muted small" style="margin:0">Komt in je judoplanner bij vandaag (Persoonlijk › Judo) en levert kasteelpunten op.</p>`;
      const b = U.sheet('🥋 Training bijschrijven', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bijschrijven', value: 'ok' }]);
      b.el.addEventListener('click', e => { const k = e.target.closest('[data-s]'); if (!k) return; soort = k.dataset.s; b.el.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === k)); });
      b.done.then(r => {
        if (r.value !== 'ok') return;
        const jd = Object.assign({ programma: 'dan2', examen: { datum: '', punten: 0 }, status: {}, notities: {}, geoefend: {}, extra: {}, weg: {}, rooster: [], doel: 2, log: [], open: {} }, D.get('judo', null) || {});
        const l = { id: D.uid(), datum: W.datum(), duur: Math.max(5, Math.min(600, +r.form.duur || 90)), soort, gevoel: 3, items: [], notitie: W.schoon(r.form.notitie, 200) || 'Bijgeschreven op de judomat in het kasteel' };
        jd.log = (jd.log || []).concat(l);
        D.set('judo', jd);
        if (root.W2Doe) root.W2Doe.verdien('training', l.id).catch(() => {});
        toast('🥋 Bijgeschreven in je judoplanner');
        judoBijwerken();
      });
    }

    // ================================================================== boeken toevoegen via je boekenkast
    const haal = async url => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('fout'); return await r.json(); } finally { clearTimeout(t); } };
    function boekData() { const D = W2D_(); return Object.assign({ lijst: [], recent: [], cache: {}, kast: true }, (D && D.get('boek', null)) || {}); }
    function boekZet(b, actie) {
      const D = W2D_(); if (!D) return;
      const data = boekData();
      let l = data.lijst.find(x => x.id === b.id);
      if (!l) { l = { id: b.id, titel: b.titel, auteur: b.auteur, jaar: b.jaar, cover: b.cover, s: b.s }; data.lijst.push(l); }
      l.t = Date.now();
      if (actie === 'lees') l.status = 'lees';
      if (actie === 'gelezen') { l.status = 'gelezen'; l.wanneer = Date.now(); }
      if (actie === 'fav') { if (!l.status) { l.status = 'gelezen'; l.wanneer = Date.now(); } l.fav = true; }
      data.cache[b.id] = { t: Date.now(), d: b };
      D.set('boek', data);
      if ((actie === 'gelezen' || actie === 'fav') && root.W2Doe) root.W2Doe.verdien('boek', b.id).catch(() => {});
      ctx.mediaBijwerken();
      toast(actie === 'lees' ? '📚 Op je leeslijst (Boekenscore)' : actie === 'fav' ? '★ Bij je favorieten (Boekenscore)' : '📖 Bij Gelezen (Boekenscore)');
    }
    function boekToevoegen() {
      const B = root.BOEK;
      if (!B) { toast('Boekenscore is hier niet beschikbaar'); return; }
      let gevonden = [];
      const b = U.sheet('📚 Boek in je kast zetten', `<form id="bzoek" style="display:flex;gap:8px"><input class="in" name="q" style="flex:1" maxlength="120" placeholder="Titel, schrijver of ISBN" autocomplete="off"><button class="btn" type="submit">Zoek</button></form><div id="bres"></div>
        <p class="muted small" style="margin:0">Wat je hier toevoegt staat ook in Boekenscore. Bezoekers zien in je kast alleen je favorieten en je leeslijst.</p>`, [{ label: 'Klaar', value: null, kind: 'q' }], { focus: true });
      const res = b.el.querySelector('#bres');
      b.el.querySelector('#bzoek').addEventListener('submit', async e => {
        e.preventDefault();
        const q = W.schoon(e.target.q.value, 120); if (!q) return;
        res.innerHTML = '<p class="muted">Zoeken…</p>';
        const isbn = q.replace(/[^0-9Xx]/g, ''), vraag = /^(97[89])?\d{9}[\dXx]$/.test(isbn) && isbn.length >= 10 ? isbn : q;
        const [ol, gb] = await Promise.allSettled([haal(B.olUrl(vraag)), haal(B.gbUrl(vraag === isbn ? 'isbn:' + isbn : q))]);
        gevonden = B.samenvoegen(ol.status === 'fulfilled' ? ol.value.docs : [], gb.status === 'fulfilled' ? gb.value.items : []).slice(0, 6);
        if (!gevonden.length) { res.innerHTML = `<p class="muted">${ol.status === 'rejected' && gb.status === 'rejected' ? 'Kon de boekensites niet bereiken. Geen internet?' : 'Niets gevonden. Probeer de schrijver erbij.'}</p>`; return; }
        const data = boekData();
        res.innerHTML = `<div class="lijst">${gevonden.map((x, i) => { const l = data.lijst.find(y => y.id === x.id); return `<div class="rij2" style="flex-wrap:wrap"><div class="t" style="min-width:60%"><b>${esc(x.titel)}</b><small>${esc([x.auteur, x.jaar].filter(Boolean).join(' · '))}${l ? ' · staat al in Boekenscore' : ''}</small></div><div style="display:flex;gap:6px;width:100%"><button class="btn q" type="button" data-b="${i}" data-a="lees" style="flex:1">＋ Leeslijst</button><button class="btn q" type="button" data-b="${i}" data-a="gelezen" style="flex:1">📖 Gelezen</button><button class="btn q" type="button" data-b="${i}" data-a="fav" style="flex:1">★</button></div></div>`; }).join('')}</div>`;
      });
      res.addEventListener('click', e => { const k = e.target.closest('button[data-b]'); if (!k) return; const x = gevonden[+k.dataset.b]; if (x) { boekZet(x, k.dataset.a); k.textContent = '✓'; } });
    }

    // ================================================================== weetje van de dag, uitzicht
    function weetjeBlad() {
      const E = root.WJD;
      const th = W.themaVanDatum(new Date());
      if (!E) { toast('Thema van de week: ' + th.id); return; }
      const w = E.weetjeVan(E.vandaag());
      const html = `<div style="display:flex;gap:10px;align-items:center"><span style="font-size:40px">${w.thema.emoji}</span><div><small class="muted">Thema van de week</small><b style="display:block;font:800 18px var(--f-display)">${esc(w.thema.naam)}</b></div></div>
        <div class="ruil"><b>${esc(w.t)}</b> <small class="muted">(${esc(w.j)})</small><div>${esc(w.w)}</div><div class="muted small">Vertel het zo: “${esc(w.v)}”</div></div>
        <p class="muted small" style="margin:0">Het hele kasteel is deze week aangekleed in dit thema.</p>`;
      U.sheet('💡 Wist je dat?', html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Alle weetjes', value: 'ga' }]).done.then(r => { if (r.value === 'ga') { ctx.verlaat(); location.href = '../wistjedat/index.html'; } });
    }
    function uitzichtBlad() {
      const per = {};
      for (const [p, o] of Object.entries(S.online)) if (ok(p) && ctx.isOnline(o)) (per[o.r] = per[o.r] || []).push(p === ik.id ? 'jij' : W.schoon(o.n, 20));
      const html = `<p class="muted" style="margin:0">Door de telescoop zie je het hele kasteel. ${W.feestNu() ? '🪩 In de Troonzaal is het feest!' : ''}</p>
        ${W.VERDIEPING.map(v => `<h4 style="margin:4px 0 -2px;font:800 14px var(--f-display);color:var(--muted)">${esc(v.naam)}</h4>${v.zalen.map(z => `<div class="rij2"><div class="t"><b>${esc(ctx.zaalTitel(z))}</b><small>${per[z] ? esc(per[z].join(', ')) : 'leeg'}</small></div></div>`).join('')}`).join('')}
        ${Object.keys(per).filter(z => z.startsWith('k-')).length ? `<h4 style="margin:4px 0 -2px;font:800 14px var(--f-display);color:var(--muted)">In de kamers</h4>${Object.keys(per).filter(z => z.startsWith('k-')).map(z => `<div class="rij2"><div class="t"><b>${esc(ctx.zaalTitel(z, S.alles && S.alles.kamers[z.slice(2)]))}</b><small>${esc(per[z].join(', '))}</small></div></div>`).join('')}` : ''}`;
      U.sheet('🔭 Uitzicht', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    }

    // ================================================================== Weerman Wim (weer/weer.js)
    const WR = () => root.W2Weer;
    /** Het weer van je hoofdplaats; ververst het als het ouder is dan een kwartier (stil, zonder te wachten). */
    function weerNu(vers) {
      const D = W2D_(); if (!WR() || !D) return Promise.resolve(null);
      const l = WR().laatste(D);
      if (!l) return Promise.resolve(null);
      if (l.w && (!l.oud || !vers || navigator.onLine === false)) return Promise.resolve(l);
      return WR().haal(D, l.p).then(() => WR().laatste(D)).catch(() => l.w ? l : null);
    }
    /** Bordje boven Wim en het weer in de tuin. */
    function weerInZaal(id) {
      if (!WR()) return;
      const l = W2D_() && WR().laatste(W2D_());
      const zet = l => {
        if (S.zaalId !== id) return;
        T.weer(id === 'tuin' && l && l.w ? WR().tuin(l.w) : '');
        const wim = S.zaal && S.zaal.meubels.find(m => m.i === 'weerman');
        if (wim) T.label(wim.slot, l && l.w ? 'Weerman Wim · ' + WR().bordje(l.w) : '🌦️ Weerman Wim');
      };
      zet(l);
      if (l && l.oud) weerNu(true).then(zet);
    }
    async function weerBlad() {
      const E = WR();
      if (!E) { toast('Wim is even weg'); return; }
      let l = W2D_() ? E.laatste(W2D_()) : null;
      if (!l) {
        U.sheet('🌦️ Weerman Wim', `<div class="ruil"><b>Hé ${esc(W.schoon(ik.naam, 20))}!</b><div>Ik wil je best vertellen wat voor weer het wordt, maar ik weet nog niet waar je bent. Kies je plaats in Weer, dan kom ik je hier alles vertellen.</div></div>`,
          [{ label: 'Later', value: null, kind: 'q' }, { label: '📍 Plaats kiezen', value: 'kies' }]).done.then(r => { if (r.value === 'kies') { ctx.verlaat(); location.href = '../weer/index.html'; } });
        return;
      }
      if (!l.w || l.oud) { toast('🌦️ Wim kijkt even op zijn radar…'); l = await weerNu(true); }
      if (!l || !l.w) { toast('Wim kan zijn radar niet bereiken. Geen internet?'); return; }
      const z = E.verhaal(l.w, l.p.naam), r = E.regen(l.w), uren = E.komend(l.w, 7).slice(1, 7);
      const html = `<div style="display:flex;gap:12px;align-items:flex-start">
          <div style="flex:none;width:64px;height:64px;border-radius:16px;background:#2a6fb0;display:grid;place-items:center;font-size:40px">${E.emoji(l.w.nu.code, l.w.nu.dag)}</div>
          <div class="ruil" style="flex:1;margin:0;position:relative"><b>Weerman Wim</b>${z.map(x => `<div style="margin-top:4px">${esc(x)}</div>`).join('')}</div></div>
        ${r.balken.length ? `<div style="display:flex;gap:2px;align-items:flex-end;height:34px;padding:0 4px;border-bottom:1px solid var(--line)" aria-label="Regen per kwartier">${r.balken.slice(0, 12).map(b => `<i style="flex:1;border-radius:3px 3px 0 0;background:${b.mm < .2 ? 'var(--line)' : '#5ab8f0'};height:${Math.round(Math.max(.06, Math.min(1, b.mm / 6)) * 100)}%"></i>`).join('')}</div>
          <div class="muted small" style="display:flex;justify-content:space-between;margin-top:-4px"><span>${esc(r.balken[0].u)}</span><span>regen per kwartier</span><span>${esc(r.balken[Math.min(11, r.balken.length - 1)].u)}</span></div>` : ''}
        <div style="display:flex;gap:6px;overflow-x:auto">${uren.map(x => `<div style="flex:none;min-width:50px;text-align:center;border-radius:12px;background:var(--panel2);padding:6px 4px;font-size:13px"><div class="muted">${esc(x.u.slice(0, 2))}u</div><div style="font-size:22px">${E.emoji(x.code, x.dag)}</div><b>${esc(E.graden(x.temp))}</b></div>`).join('')}</div>
        <button class="btn" type="button" data-wim="spreek" style="width:100%">🔊 Laat Wim het vertellen</button>`;
      const b = U.sheet('🌦️ Het weer in ' + l.p.naam, html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Hele weerbericht', value: 'pagina' }]);
      b.el.addEventListener('click', e => {
        const k = e.target.closest('[data-wim]'); if (!k) return;
        if (E.spreek(z.join(' '))) toast('🔊 Wim vertelt…'); else toast('Voorlezen kan hier niet');
      });
      b.done.then(x => { E.zwijg(); if (x.value === 'pagina') { ctx.verlaat(); location.href = '../weer/index.html'; } });
    }
    // Vanaf de pagina Weer ("Vraag het Weerman Wim"): meteen naar Wim lopen
    let naarWim = /^#weerman$/.test(location.hash || '');

    // ================================================================== feestavond
    let feestWas = W.feestNu();
    function feestCheck() {
      const nu = W.feestNu();
      T.feest(nu && S.zaalId === 'troon');
      if (nu && S.zaalId === 'troon' && !instel.feest) { instel.feest = 1; bewaarInstel(); toast('🪩 Badge: Feestbeest!'); }
      if (nu && instel.feestMelding !== W.datum()) { instel.feestMelding = W.datum(); bewaarInstel(); toast('🪩 Het is feestavond in de Troonzaal! Gewonnen potjes tellen dubbel.'); }
      if (nu !== feestWas) { feestWas = nu; ctx.vernieuwZaal(); muziekBij(); }
    }
    setInterval(() => { if (!document.hidden) feestCheck(); }, 30000);

    // ================================================================== haakjes voor app.js
    return {
      /** Net binnen in een zaal. */
      binnen(id) {
        lobbyVolg(id === 'speelzaal');
        const kmr = String(id || '').startsWith('k-') ? String(id).slice(2) : null;
        if (KL.mijn && KL.kamer !== kmr) kamerOpstaan(true);
        kamerTafelVolg(ok(kmr) ? kmr : null);
        if (id !== 'speelzaal' && L.mijn) opstaan(true);
        T.labelsWeg();
        if (id === 'speelzaal') lobbyBijwerken();
        muziekBij();
        feestCheck();
        weerInZaal(id);
        if (id === 'taverne') { const ks = S.zaal && S.zaal.meubels.find(m => m.i === 'kroonschuiver'); if (ks) T.label(ks.slot, '👑 Kroonschuiver'); }
        if (id === 'hal' && !naarWim && !instel.wimNieuw && instel.intro && root.W2Weer) {
          instel.wimNieuw = 1; bewaarInstel();
          setTimeout(() => toast('🌦️ Nieuw: Weerman Wim staat in de Grote Hal. Tik op hem en hij vertelt het weer!', 5000), 1500);
        }
        if ((id === 'hal' || id === 'kerker') && instel.schuiverNieuw && !instel.arcadeNieuw && instel.intro) {
          instel.arcadeNieuw = 1; bewaarInstel();
          setTimeout(() => toast('🕹️ Nieuw in de kelder: de Arcadehal! Achter de Kerker staat een kast per Retrokelder-spel.', 5000), id === 'hal' ? 9000 : 1500);
        }
        if ((id === 'hal' || id === 'taverne') && !instel.schuiverNieuw && instel.intro) {
          instel.schuiverNieuw = 1; bewaarInstel();
          setTimeout(() => toast('👑 Nieuw in de Taverne: de Kroonschuiver! Elke kroon die je eraf duwt is een kasteelpunt.', 5000), id === 'hal' ? 7500 : 1500);
        }
        if (naarWim && id === 'hal') {
          naarWim = false; instel.wimNieuw = 1; bewaarInstel();
          try { history.replaceState(null, '', location.pathname); } catch (e) {}
          const wim = S.zaal && S.zaal.meubels.find(m => m.i === 'weerman');
          if (wim) setTimeout(() => ctx.loopNaast(wim, weerBlad), 600);
        }
      },
      /** Tik op een meubel: true = afgehandeld. */
      meubel(m) {
        const x = m.extra || {}, zaal = S.zaalId || '', eig = zaal.startsWith('k-') ? zaal.slice(2) : null;
        if (x.lobby) { ctx.loopNaast(m, () => lobbyBlad(x.lobby)); return true; }
        if (m.i === 'lift') { ctx.loopNaast(m, () => liftBlad(true)); return true; }
        if (x.actie === 'weetje' || x.thema) { ctx.loopNaast(m, weetjeBlad); return true; }
        if (x.actie === 'rang') { ctx.loopNaast(m, () => ctx.rangBlad(instel.rangTab || 'rijk')); return true; }
        if (x.actie === 'arcade' && x.spel) { ctx.loopNaast(m, () => arcKastBlad(x.spel)); return true; }
        if (x.actie === 'arcrang') { ctx.loopNaast(m, () => arcComputerBlad({ i: 'arcade' }, null)); return true; }
        if (m.i === 'retrocomputer' || m.i === 'arcade') { ctx.loopNaast(m, () => arcComputerBlad(m, eig)); return true; }
        if (x.actie === 'badges') { ctx.loopNaast(m, () => badgeBlad(ik.id)); return true; }
        if (x.actie === 'uitzicht') { ctx.loopNaast(m, uitzichtBlad); return true; }
        if (x.actie === 'weer' || m.i === 'weerman') { ctx.loopNaast(m, weerBlad); return true; }
        if (x.actie === 'schuiver' || m.i === 'kroonschuiver') { ctx.loopNaast(m, () => { ctx.verlaat(); location.href = '../schuiver/index.html?van=kasteel'; }); return true; }
        if (m.i === 'discobal') { toast('🪩 Feest! Potjes tellen vanavond dubbel.'); return true; }
        if (m.i === 'jukebox') { ctx.loopNaast(m, jukeboxBlad); return true; }
        if (W.CAT[m.i] && W.KAMERSPEL[W.CAT[m.i].app] && eig) { ctx.loopNaast(m, () => kamerTafelBlad(m, eig)); return true; }
        if (W.CAT[m.i] && W.CAT[m.i].app && !W.CAT[m.i].ook) { ctx.loopNaast(m, () => appBlad(m, eig)); return true; }
        if (m.i === 'ezel') { ctx.loopNaast(m, () => appBlad(m, eig)); return true; }
        return false;
      },
      /** Tik op een platte tegel (bv. een judomat). */
      plat(p) {
        const zaal = S.zaalId || '', eig = zaal.startsWith('k-') ? zaal.slice(2) : null;
        if (p.i === 'judomat') { judoBlad(eig || ik.id); return true; }
        const c = W.CAT[p.i];
        if (c && c.app && !c.ook) { appBlad(p, eig); return true; }
        return false;
      },
      deur(letter) { if (W.DEUR[letter] === 'lift') { liftBlad(true); return true; } return false; },
      kamerTafel: kamerTafelBlad, liftBlad, weerBlad, emoteBlad, badgeBlad, fluisterBlad, vriendWissel, boekToevoegen, judoBlad, chatFilter, onlineVeranderd, muziekBij,
      /** Extra velden voor /kas/on. */
      aanwezig: () => ({ e: emoteNu(), ti: titelNu(), j: Number.isInteger(instel.band) && S.judo ? instel.band : undefined }),
      /** Voor je eigen poppetje. */
      ikExtra: () => ({ e: emoteNu(), ti: titelNu(), j: Number.isInteger(instel.band) && S.judo ? instel.band : undefined }),
      ikLoopt() { if (S.emote && !W.EMOTE[S.emote.id].duur) { S.emote = null; ctx.zegWaar(); } },
      judoBijwerken,
      isVriend: p => S.vrienden.has(p)
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
