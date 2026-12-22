// kasteel: huisdieren verzorgen en oppas regelen (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelDierBladen één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  /** De stukjes HTML van het dierblad (alleen esc en W nodig). */
  function dierHtml(esc, W) {
    const balk = (k, v, auto, i) => `<div class="tel" style="gap:8px"><span style="width:22px;text-align:center" title="${esc(W.zorgVan(i)[k].naam)}">${W.zorgVan(i)[k].emoji}</span><span style="flex:1;height:12px;border-radius:6px;background:var(--bg);border:1px solid var(--line);overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:${v > 60 ? 'var(--ok)' : v > 25 ? '#ffc83d' : 'var(--danger)'}"></i></span><b style="width:44px;text-align:right">${v}%</b>${auto ? '<span title="automaat">🤖</span>' : ''}</div>`;
    /** Uitleg onder de balken: waarom je (nog) niet kunt verzorgen, en of er een huisje nodig is. */
    function dierUitleg({ st, i, mijn, oppas, hier, baas, Z, huisNaam }) {
      let uitleg = '';
      const zonderHuis = Object.keys(Z).filter(k => !W.kanZorg(st, i, k));
      if (st.weg) uitleg = mijn ? `${esc(st.naam)} is na twee dagen zonder verzorging naar het dierenasiel gelopen. Ophalen kost 🪙 ${W.ASIEL}.` : `${esc(st.naam)} zit in het asiel.`;
      else if (!mijn && !oppas) uitleg = 'Dit is het huisdier van ' + esc(baas) + '. Verzorgen mag als ' + esc(baas) + ' je vraagt om op te passen.';
      else if (!hier) uitleg = mijn ? 'Verzorgen doe je in je kamer (of als hij met je meeloopt).' : 'Ga naar de kamer van ' + esc(baas) + ' om te verzorgen.';
      else if (st.verdrietig) uitleg = '😢 Hij is verdrietig en loopt niet meer mee. Geef hem snel aandacht!';
      if (!st.weg && (mijn || oppas) && zonderHuis.length) uitleg += (uitleg ? '<br>' : '') + `🏠 Voor ${zonderHuis.map(k => Z[k].emoji + ' ' + esc(Z[k].doe.toLowerCase())).join(' en ')} moet er een <b>${esc(huisNaam)}</b> in ${mijn ? 'je kamer' : 'de kamer van ' + esc(baas)} staan${mijn ? ' (winkel › Meubels)' : ''}. Meelopen doet hij gewoon.`;
      return uitleg;
    }
    /** Welke automaten (meubels) voor dit dier werken, per behoefte. */
    function automaatTip(Z, i) {
      const per = Object.keys(Z).map(k => { const ids = Object.keys(W.CAT).filter(m => W.CAT[m].soort === 'm' && W.automaatWerkt(m, k, i)); return ids.length ? Z[k].emoji + ' ' + ids.map(m => W.CAT[m].naam).join(' of ') : ''; }).filter(Boolean);
      return per.join(', ');
    }
    /** Tekening van een huisdier op een niveau (uit teken.js), of '' als dat niet lukt. */
    const dierImg = (i, niv, px, silhouet) => { const u = root.W2KasteelTeken.dierPlaatje && root.W2KasteelTeken.dierPlaatje(i, niv, px, silhouet); return u ? `<img src="${u}" alt="" width="${px}" height="${px}" style="flex:none">` : ''; };
    /** Het groeipad van een dier: 10 plaatjes (nog niet bereikt = alleen de vorm) en wat hij op het aangetikte niveau krijgt. */
    function groeipad(i, st, toon) {
      const n = toon || Math.min(10, st.niveau + 1), dagen = Math.max(0, (n - st.niveau - 1) * 5 + st.naarVolgend);
      const wat = n <= st.niveau ? '✅ Al bereikt' : `Nog ${dagen} dag${dagen === 1 ? '' : 'en'} verzorgen`;
      return `<div class="groeipad">${Array.from({ length: 10 }, (_, k) => k + 1).map(v => `<button type="button" data-niv="${v}" class="${v <= st.niveau ? 'ok' : ''}${v === n ? ' sel' : ''}" aria-label="Niveau ${v}: ${esc(W.evolutie(i, v))}">${dierImg(i, v, 46, v > st.niveau) || W.CAT[i].e}<small>${v}</small></button>`).join('')}</div>
      <p class="muted small" style="margin:0">🌱 <b>Niveau ${n}:</b> ${esc(W.evolutie(i, n))}${n === st.niveau ? ' (nu)' : ''} · ${st.niveau >= 10 && n === 10 ? 'Helemaal geëvolueerd!' : wat}</p>`;
    }
    /** Bovenkant van het dierblad: plaatje, naam, niveau, volgende evolutie en van wie hij is. */
    function dierKop(c, i, st, mijn, baas, oppas) {
      const niveau = st.niveau < 10 ? ` · nog ${st.naarVolgend} dag${st.naarVolgend === 1 ? '' : 'en'} verzorgen tot niveau ${st.niveau + 1}` : ' (hoogste!)';
      const evolutie = st.niveau < 10 ? 'Volgende evolutie: ' + esc(W.evolutie(i, st.niveau + 1).toLowerCase()) : 'Helemaal geëvolueerd: ' + esc(W.evolutie(i, 10).toLowerCase());
      const van = mijn ? '' : `<small>Van ${esc(baas)}${oppas ? ' · jij past op' + (oppas.p ? ` (🪙 ${oppas.p} per dag)` : '') : ''}</small>`;
      return `<div class="groot">${dierImg(i, st.niveau, 84) || `<div style="font-size:64px;line-height:1">${c.e}</div>`}<div><b>${esc(st.naam)} ${st.stemming}</b><small>${esc(c.naam)} · niveau ${st.niveau}${niveau}</small><small>✨ ${evolutie}</small>${van}</div></div>`;
    }
    /** Knoppen eten, spelen, wassen (of wat dit dier nodig heeft). */
    function zorgKnoppen(Z, st, i, mag, huisNaam) {
      return `<div class="spelers" style="gap:6px">${Object.entries(Z).map(([k, z]) => { const kan = mag && st[k] < W.VOL && W.kanZorg(st, i, k); return `<button class="btn ${kan ? '' : 'q'}" style="flex:1;min-height:52px;padding:4px;flex-direction:column;font-size:13px" type="button" data-zorg="${k}" ${kan ? '' : 'disabled'}><span style="font-size:22px">${z.emoji}</span>${!W.kanZorg(st, i, k) ? 'Eerst een ' + esc(huisNaam) : st[k] >= W.VOL ? 'Zit vol' : esc(z.doe)}</button>`; }).join('')}</div>`;
    }
    return { balk, dierUitleg, automaatTip, dierKop, groeipad, zorgKnoppen };
  }
  /** Je dier een naam geven. Geeft true als hij bewaard is. */
  async function dierNoemen(h, eig, i, c) {
    const { esc, N, regelsMelding, S, stand, U, W } = h;
    const huidig = stand(eig, i).naam === c.naam ? '' : stand(eig, i).naam;
    const r = await U.sheet('Hoe heet je ' + c.naam.toLowerCase() + '?', `<input class="in" name="n" maxlength="16" value="${esc(huidig)}" placeholder="${esc(c.naam)}">`, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bewaar', value: 'ok' }]).done;
    if (r.value !== 'ok') return false;
    const n = W.schoon(r.form.n, 16);
    ((S.dieren[eig] = S.dieren[eig] || {})[i] = S.dieren[eig][i] || {}).n = n;
    N.dierZet(eig, i, 'n', n).catch(x => { if (x.regels) regelsMelding(); });
    return true;
  }
  /** Je dier ophalen uit het asiel (kost punten). */
  async function asielOphalen(h, eig, i, teken) {
    const { esc, ik, laadAlles, N, regelsMelding, S, stand, toast, U, W } = h;
    if (S.mijn.punten < W.ASIEL) { toast('Je hebt ' + W.ASIEL + ' punten nodig'); return; }
    if (!(await U.confirm(`${esc(stand(eig, i).naam)} ophalen uit het asiel voor 🪙 ${W.ASIEL}?`, 'Ophalen'))) return;
    try {
      await N.asiel(ik.id, i);
      await Promise.all(['e', 's', 'w'].map(k => N.dierZorg(ik.id, i, k)));
      const r = (S.dieren[ik.id] = S.dieren[ik.id] || {})[i] = Object.assign({}, S.dieren[ik.id][i] || {}, { e: N.nu(), s: N.nu(), w: N.nu() });
      void r; await laadAlles(); toast('🐾 Welkom thuis!'); teken();
    } catch (x) { if (x.regels) regelsMelding(); else toast('Niet gelukt: geen internet?'); }
  }
  /** Eén keer eten, spelen of wassen geven: niveau, bonus of oppasloon, en alles bijwerken. */
  async function verzorg(h, eig, i, k) {
    const { bijMe, dierBij, herinner, ik, kamerDierenZetten, knopDieren, laadAlles, N, regelsMelding, S, stand, T, toast, vandaag, W, wolkVan, zegWaar, ZORGFX } = h;
    const d = vandaag();
    try {
      await N.dierZorg(eig, i, k);
      const rec = ((S.dieren[eig] = S.dieren[eig] || {})[i] = Object.assign({}, S.dieren[eig][i] || {}));
      rec[k] = N.nu();
      T.effect(eig, i, W.CAT[i].z ? W.zorgVan(i)[k].emoji : ZORGFX[k]);
      // eerste zorg van vandaag voor dit dier: een dag erbij (niveau)
      if (rec.l !== d) {
        const voor = stand(eig, i).niveau;
        rec.l = d; rec.x = (+rec.x | 0) + 1;
        N.dierZet(eig, i, 'l', d).catch(() => {}); N.dierZet(eig, i, 'x', rec.x).catch(() => {});
        if (stand(eig, i).niveau > voor) setTimeout(() => toast('⭐ ' + stand(eig, i).naam + ' is nu niveau ' + stand(eig, i).niveau + '!'), 600);
      }
      // één keer per dag: bonus voor de eigenaar of loon voor de oppas
      if (!((((S.alles && S.alles.zorg[eig]) || {})[d]) || {})[ik.id]) N.zorgLog(eig, d, ik.id, i).then(() => {
        const o = W.oppasVoor(ik.id, eig, i, S.oppas, d);
        toast(eig === ik.id ? `🪙 +${W.ZORG_BONUS} voor het verzorgen vandaag` : o && o.p ? `🪙 +${o.p} oppasloon van ${W.schoon(o.vn, 20)}` : 'Bedankt voor het oppassen!');
        laadAlles();
      }).catch(() => {});
      kamerDierenZetten();
      if (eig === ik.id) { T.speler(ik.id, { naam: ik.naam, av: ik.av, z: bijMe(), ik: true, dierWolk: wolkVan(ik.id, dierBij(bijMe())) }); zegWaar(); }
      knopDieren(); herinner();
    } catch (x) { if (x.regels) regelsMelding(); else toast('Niet gelukt: geen internet?'); }
  }
  function dierBlad(h, eig, i) {
    const { bijMe, dierBij, esc, gaNaar, herinner, ik, naamVan, S, stand, U, vandaag, W, balk, dierUitleg, automaatTip, dierKop, groeipad, zorgKnoppen } = h;
    const c = W.CAT[i]; if (!c) return;
    const b = U.sheet(null, '<div id="dierblad"></div>', [{ label: 'Sluiten', value: null, kind: 'q' }]);
    let bezig = false, toon = 0;   // toon: welk niveau van het groeipad is aangetikt (0 = het volgende)
    function teken() {
      const el = b.el.querySelector('#dierblad'); if (!el) return;
      const st = stand(eig, i), mijn = eig === ik.id, d = vandaag();
      const oppas = W.oppasVoor(ik.id, eig, i, S.oppas, d);
      const hier = S.zaalId === 'k-' + eig || (mijn && dierBij(bijMe()) === i);
      const mag = (mijn || oppas) && hier && !st.weg;
      const baas = mijn ? '' : naamVan(eig);
      const Z = W.zorgVan(i), huisNaam = c.huis ? W.CAT[c.huis].naam.toLowerCase() : '';
      const uitleg = dierUitleg({ st, i, mijn, oppas, hier, baas, Z, huisNaam });
      const autoTip = automaatTip(Z, i);
      el.innerHTML = `${dierKop(c, i, st, mijn, baas, oppas)}
        ${groeipad(i, st, toon)}
        ${st.weg ? '' : `<div style="display:flex;flex-direction:column;gap:6px">${Object.keys(Z).map(k => balk(k, st[k], st.auto[k], i)).join('')}</div>`}
        ${uitleg ? `<p class="muted small" style="margin:0">${uitleg}</p>` : ''}
        ${st.weg && mijn ? `<button class="btn wide" type="button" data-a="asiel">🏚️ Ophalen uit het asiel (🪙 ${W.ASIEL})</button>` : ''}
        ${!st.weg && (mijn || oppas) ? zorgKnoppen(Z, st, i, mag, huisNaam) : ''}
        ${!hier && (mijn || oppas) && !st.weg ? `<button class="btn q wide" type="button" data-a="kamer">🏠 Naar ${mijn ? 'mijn kamer' : 'de kamer van ' + esc(baas)}</button>` : ''}
        ${mijn ? `<div class="spelers" style="gap:6px"><button class="btn q" style="flex:1" type="button" data-a="naam">✏️ Naam</button><button class="btn q" style="flex:1" type="button" data-a="oppas">🧳 Oppas regelen</button></div>
          <p class="muted small" style="margin:0">Dagelijks verzorgen: 🪙 +${W.ZORG_BONUS} per dag. Op vakantie? Vraag iemand om op te passen, of zet een 🤖 automaat in je kamer (winkel › Meubels): dan zakt die behoefte nooit onder de ${W.AUTO_MIN}%.${autoTip ? ` Voor ${esc(c.naam.toLowerCase())}: ${esc(autoTip)}.` : ''}</p>` : ''}
        ${c.info ? `<p class="muted small" style="margin:0">${esc(c.info)}</p>` : ''}`;
      // het aangetikte (of volgende) niveau in beeld schuiven
      const gp = el.querySelector('.groeipad'), sel = gp && gp.querySelector('.sel');
      if (gp && sel) gp.scrollLeft = sel.offsetLeft - gp.offsetLeft - (gp.clientWidth - sel.offsetWidth) / 2;
    }
    b.el.addEventListener('click', async e => {
      const nv = e.target.closest('button[data-niv]');
      if (nv) { toon = +nv.dataset.niv; teken(); return; }
      const a = e.target.closest('button[data-a]'), z = e.target.closest('button[data-zorg]');
      if (a && a.dataset.a === 'kamer') { b.close(); gaNaar('k-' + eig, S.zaalId); return; }
      if (a && a.dataset.a === 'oppas') { b.close(); setTimeout(() => oppasRegelen(h, i), 230); return; }
      if (a && a.dataset.a === 'naam') { if (await dierNoemen(h, eig, i, c)) { teken(); herinner(); } return; }
      if (a && a.dataset.a === 'asiel') { await asielOphalen(h, eig, i, teken); return; }
      if (!z || z.disabled || bezig) return;
      bezig = true;
      await verzorg(h, eig, i, z.dataset.zorg);
      bezig = false;
      teken();
    });
    teken();
  }
  function dierenBlad(h) {
    const { esc, gaNaar, ik, laadAlles, mijnDieren, N, regelsMelding, S, stand, toast, U, vandaag, W } = h;
    const d = vandaag(), dieren = mijnDieren();
    const oppas = Object.entries(S.oppas).filter(([, o]) => o && (o.v === ik.id || o.n === ik.id) && o.tot >= d).sort((a, b) => (a[1].van < b[1].van ? -1 : 1));
    const vragen = oppas.filter(([, o]) => o.n === ik.id && W.ruilStatus(o) === 'o');
    const ikPas = oppas.filter(([, o]) => o.n === ik.id && W.ruilStatus(o) === 'j');
    const mijnAfspraken = oppas.filter(([, o]) => o.v === ik.id && /[oj]/.test(W.ruilStatus(o)));
    const datumNl = x => { const [, m, dd] = x.split('-'); return +dd + '-' + +m; };
    const per = o => `${datumNl(o.van)} t/m ${datumNl(o.tot)}${o.p ? ` · 🪙 ${o.p} per dag` : ' · gratis'}`;
    const dierNaam = o => W.CAT[o.d] ? (W.CAT[o.d].e + ' ' + (((S.dieren[o.v] || {})[o.d] || {}).n || W.CAT[o.d].naam)) : '?';
    const html = `
      ${dieren.length ? `<div class="lijst">${dieren.map(i => { const st = stand(ik.id, i); return `<div class="rij2"><div style="font-size:34px;width:44px;text-align:center">${W.CAT[i].e}</div><div class="t"><b>${esc(st.naam)} ${st.stemming}</b><small>${st.weg ? 'In het asiel' : Object.entries(W.zorgVan(i)).map(([k, z]) => `${z.emoji} ${st[k]}%`).join(' · ')} · niveau ${st.niveau}</small></div><button class="btn ${st.gem < 50 || st.verdrietig ? '' : 'q'}" type="button" data-dier="${i}">${st.weg ? 'Ophalen' : 'Verzorg'}</button></div>`; }).join('')}</div>`
      : `<p class="muted" style="margin:0">Je hebt nog geen huisdier. In de winkel (🐾 Huisdieren) koop je er een. Daarna moet je hem elke dag verzorgen: eten, spelen en wassen, net als een Tamagotchi.</p>`}
      ${vragen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Wil je oppassen?</h3>${vragen.map(([id, o]) => `<div class="ruil"><b>${esc(W.schoon(o.vn, 20))} gaat weg</b><div>${dierNaam(o)} · ${per(o)}</div><small class="muted">Je krijgt alleen betaald voor de dagen dat je echt verzorgt.</small><div class="acties"><button class="btn q" type="button" data-o="${id}" data-s="n">Nee</button><button class="btn" type="button" data-o="${id}" data-s="j">Ja, ik pas op</button></div></div>`).join('')}` : ''}
      ${ikPas.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Jij past op</h3>${ikPas.map(([, o]) => { const vd = o.van <= d; const klaar = !!((((S.alles && S.alles.zorg[o.v]) || {})[d]) || {})[ik.id]; return `<div class="ruil"><b>${dierNaam(o)} van ${esc(W.schoon(o.vn, 20))}</b><div>${per(o)}${vd ? (klaar ? ' · ✅ vandaag gedaan' : ' · vandaag nog doen!') : ' · begint later'}</div>${vd ? `<div class="acties"><button class="btn" type="button" data-ga="${o.v}">Ga erheen</button></div>` : ''}</div>`; }).join('')}` : ''}
      ${mijnAfspraken.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Jouw oppas</h3>${mijnAfspraken.map(([id, o]) => `<div class="ruil"><b>${dierNaam(o)} · ${esc(W.schoon(o.nn, 20))}</b><div>${per(o)} · ${W.ruilStatus(o) === 'j' ? '✅ afgesproken' : '⏳ wacht op antwoord'}</div>${W.ruilStatus(o) === 'o' ? `<div class="acties"><button class="btn q" type="button" data-o="${id}" data-s="w">Intrekken</button></div>` : ''}</div>`).join('')}` : ''}
      <p class="muted small" style="margin:0">Elke dag verzorgen = 🪙 +${W.ZORG_BONUS} en je dier gaat elke 5 dagen een niveau omhoog. Alles op 0, dan loopt hij niet meer mee; twee dagen zo, dan gaat hij naar het asiel. Op vakantie: regel een oppas of zet een 🤖 automaat in je kamer.</p>`;
    const b = U.sheet('🐾 Huisdieren', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', async e => {
      const di = e.target.closest('button[data-dier]'); if (di) { b.close(); setTimeout(() => dierBlad(h, ik.id, di.dataset.dier), 230); return; }
      const ga = e.target.closest('button[data-ga]'); if (ga) { b.close(); gaNaar('k-' + ga.dataset.ga, S.zaalId); return; }
      const k = e.target.closest('button[data-o]'); if (!k) return;
      k.disabled = true;
      try { await N.oppasAntwoord(k.dataset.o, k.dataset.s); await laadAlles(); toast(k.dataset.s === 'j' ? '🐾 Top! Je krijgt elke dag een herinnering.' : 'Doorgegeven'); b.close(); setTimeout(() => dierenBlad(h), 260); }
      catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast('Niet gelukt (al beantwoord, of geen internet)'); }
    });
  }
  async function oppasRegelen(h, i) {
    const { esc, ik, laadAlles, N, naamVan, regelsMelding, S, stand, toast, U, vandaag, W } = h;
    const pids = new Set([...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p)), ...Object.keys(S.bezit || {})]);
    pids.delete(ik.id);
    const mensen = [...pids].map(p => ({ p, n: naamVan(p) })).filter(x => x.n !== 'Iemand').sort((a, b) => (a.n < b.n ? -1 : 1));
    if (!mensen.length) { toast('Er is nog niemand anders in het kasteel'); return; }
    const d = vandaag(), st = stand(ik.id, i);
    const html = `<p style="margin:0">Wie past op <b>${esc(st.naam)}</b> ${W.CAT[i].e}? Diegene verzorgt hem in jouw kamer en krijgt alleen betaald voor de dagen dat hij of zij echt verzorgt.</p>
      <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Oppas<select class="in" name="n">${mensen.map(x => `<option value="${x.p}">${esc(x.n)}</option>`).join('')}</select></label>
      <div class="spelers" style="gap:8px"><label class="small muted" style="flex:1;display:flex;flex-direction:column;gap:4px;font-weight:700">Van<input class="in" type="date" name="van" value="${d}" min="${d}"></label><label class="small muted" style="flex:1;display:flex;flex-direction:column;gap:4px;font-weight:700">Tot en met<input class="in" type="date" name="tot" value="${W.dagPlus(d, 6)}" min="${d}"></label></div>
      <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Punten per dag (0–100)<input class="in" type="number" name="p" inputmode="numeric" min="0" max="100" value="10"></label>`;
    const r = await U.sheet('🧳 Oppas regelen', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Vraag het', value: 'ok' }]).done;
    if (r.value !== 'ok') return;
    const o = { v: ik.id, vn: ik.naam, n: r.form.n, nn: naamVan(r.form.n), d: i, p: Math.floor(+r.form.p || 0), van: r.form.van, tot: r.form.tot };
    const fout = W.oppasFout(o, d);
    if (fout) { toast(fout); return; }
    const dagen = Math.round((new Date(o.tot) - new Date(o.van)) / 864e5) + 1;
    if (o.p * dagen > S.mijn.punten) toast('Let op: je hebt nu 🪙 ' + S.mijn.punten + ', dat is niet genoeg voor alle ' + dagen + ' dagen. Zonder punten krijgt de oppas niks.');
    try { await N.oppas(W.nieuwId(14), o); await laadAlles(); toast('📨 Gevraagd aan ' + o.nn); }
    catch (x) { if (x.regels) regelsMelding(); else toast('Niet verstuurd: geen internet?'); }
  }
  root.W2KasteelDierBladen = function (k) {
    const h = Object.assign({}, k, dierHtml(k.esc, k.W));
    return { dierBlad: (eig, i) => dierBlad(h, eig, i), dierenBlad: () => dierenBlad(h) };
  };
})(window);
