// kasteel: spelletjes aan tafel, ranglijsten, schatkist en het rad (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelSpel één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  async function rangBlad(k, tab) {
    const { avSvg, bewaarInstel, esc, ik, instel, laadAlles, S, U, W } = k;
    if (!S.alles) await laadAlles();
    const spelers = {};
    for (const spel of Object.values((S.alles && S.alles.h) || {})) for (const d of Object.keys(spel || {}).sort()) for (const [pid, v] of Object.entries(spel[d] || {})) if (v && v.naam) spelers[pid] = { naam: W.schoon(v.naam, 20), av: v.av };
    for (const [pid, rij] of Object.entries((S.alles && S.alles.pc) || {})) if (!spelers[pid] && /^[a-z0-9]{16}$/.test(pid)) { const v = Object.values(rij || {}).find(x => x && typeof x.n === 'string' && x.n); if (v) spelers[pid] = { naam: W.schoon(v.n, 20), av: '' }; }
    for (const [pid, o] of Object.entries(S.online)) if (o && o.n) spelers[pid] = { naam: W.schoon(o.n, 20), av: o.a };
    spelers[ik.id] = { naam: ik.naam, av: ik.a };
    const R = W.ranglijsten(S.alles || {}, spelers);
    const tabs = [['rijk', '🪙 Rijkst'], ['verzamel', '💎 Verzamelaar'], ['populair', '🚪 Populairste kamer'], ['ruil', '🤝 Ruilkoning'], ['reeks', '🔥 Winstreeks']];
    const een = { rijk: 'punten', verzamel: 'waarde aan spullen', populair: 'verschillende bezoekers', ruil: 'keer geruild', reeks: 'op rij gewonnen tegen de computer' };
    const lijst = R[tab].slice(0, 25);
    const html = `<div class="tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      <div class="lijst">${lijst.length ? lijst.map((x, n) => `<div class="rij2 ${x.pid === ik.id ? 'ik' : ''}"><div class="pk">${['🥇', '🥈', '🥉'][n] || n + 1}</div>${avSvg(x.av, 40)}<div class="t"><b>${esc(x.naam)}</b><small>${een[tab]}</small></div><div class="w">${x.w}</div></div>`).join('') : '<p class="muted" style="margin:0">Nog niemand.</p>'}</div>`;
    const b = U.sheet('🏆 Ranglijsten', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
    b.el.addEventListener('click', e => { const t = e.target.closest('button[data-tab]'); if (t) { instel.rangTab = t.dataset.tab; bewaarInstel(); b.close(); setTimeout(() => rangBlad(k, t.dataset.tab), 230); } });
  }
  // ---------------- schatkist
  async function schatkist(k) {
    const { ik, laadAlles, N, regelsMelding, S, toast, U, W } = k;
    const d = W.datum();
    if (!S.alles) await laadAlles();
    if (((S.alles && S.alles.schat[ik.id]) || {})[d]) { toast('🗝️ De kist is leeg. Morgen zit er weer iets in!'); return; }
    try {
      await N.schat(ik.id, d);
      const n = W.schatBuit(ik.id, d);
      await laadAlles();
      U.sheet(null, `<div style="text-align:center;font-size:64px">💰</div><p style="text-align:center;font:800 22px var(--f-display);margin:0">+${n} punten!</p><p class="muted" style="text-align:center;margin:0">Morgen zit er weer wat in de kist.</p>`, [{ label: 'Top', value: null }]);
      N.chat(S.zaalId, d, ik, '💰 Ik vond ' + n + ' punten in de schatkist!').catch(() => {});
    } catch (e) { if (e.regels) regelsMelding(); else toast('De kist klemt… geen internet?'); }
  }
  // ---------------- rad van fortuin (Kasteeltuin, 1× per dag)
  async function radDraai(k) {
    const { ik, laadAlles, N, regelsMelding, S, toast, U, W } = k;
    const d = W.datum();
    if (!S.alles) await laadAlles();
    const al = ((S.alles && S.alles.rad && S.alles.rad[ik.id]) || {})[d];
    const vak = W.radVak(ik.id, d), n = W.radBuit(ik.id, d), stap = 360 / W.RAD.length;
    const kleur = ['#c4373a', '#3c78c8', '#5bb04a', '#e0a020', '#9a4ac8', '#2aa0a0', '#d9a520', '#e06a2a'];
    const rand = W.RAD.map((p, i) => `${kleur[i % kleur.length]} ${i * stap}deg ${(i + 1) * stap}deg`).join(',');
    const vakken = W.RAD.map((p, i) => { const a = (i + .5) * stap; return `<span style="transform:translate(-50%,-50%) rotate(${a}deg) translateY(-78px)">${p}</span>`; }).join('');
    const html = `<div class="radpijl">🔻</div><div class="rad" id="radschijf" style="background:conic-gradient(${rand})">${vakken}</div>
      <p class="muted" id="radtekst" style="text-align:center;margin:10px 0 0">${al ? 'Je hebt vandaag al gedraaid (+' + n + '). Morgen weer!' : 'Elke dag één keer draaien.'}</p>`;
    const b = U.sheet('🎡 Rad van fortuin', html, al ? [{ label: 'Sluiten', value: null, kind: 'q' }] : [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Draai!', value: 'draai' }]);
    const schijf = b.el.querySelector('#radschijf');
    if (al) { schijf.style.transition = 'none'; schijf.style.transform = `rotate(${-(vak + .5) * stap}deg)`; }
    const r = await b.done;
    if (!r || r.value !== 'draai') return;
    try { await N.rad(ik.id, d); } catch (e) { if (e.regels) regelsMelding(); else toast('Het rad zit vast… geen internet?'); return; }
    await new Promise(r => setTimeout(r, 230));
    const c = U.sheet('🎡 Rad van fortuin', html.replace('Elke dag één keer draaien.', 'Draaien…'), [{ label: 'Top', value: null }]);
    const s2 = c.el.querySelector('#radschijf');
    requestAnimationFrame(() => requestAnimationFrame(() => { s2.style.transform = `rotate(${5 * 360 - (vak + .5) * stap}deg)`; }));
    setTimeout(() => { const t = c.el.querySelector('#radtekst'); if (t) t.innerHTML = `<b style="font:800 22px var(--f-display);color:var(--goud)">+${n} punten!</b>`; }, 3300);
    laadAlles();
    N.chat(S.zaalId, d, ik, '🎡 Ik draaide ' + n + ' punten aan het rad van fortuin!').catch(() => {});
  }
  /** Regel boven het bord: wie is aan de beurt, of wie won. */
  function tafelStatus(t, st, klaar, mijnBeurt, naamA, naamB) {
    if (!t.b) return 'Wacht op een tegenstander…';
    if (klaar) return st.uitslag === 3 ? 'Gelijkspel!' : (st.uitslag === 1 ? naamA : naamB) + ' wint! 🎉';
    return mijnBeurt ? '👉 Jij bent aan de beurt' : '⏳ ' + (st.beurt === 1 ? naamA : naamB) + ' is aan de beurt';
  }
  /** Knoppen onder het bord: meedoen, tegen de computer, meekijken, nog een potje. */
  function tafelKnoppen(t, mijn, klaar) {
    return `${!mijn && !t.b ? '<button class="btn wide" type="button" data-a="mee">Doe mee</button>' : ''}
        ${mijn === 1 && !t.b ? '<button class="btn q wide" type="button" data-a="robot">Speel tegen de computer (geen punten)</button>' : ''}
        ${!mijn && t.b ? '<p class="muted small" style="margin:0;text-align:center">Je kijkt mee.</p>' : ''}
        ${klaar && mijn ? '<button class="btn wide" type="button" data-a="nog">Nog een potje</button>' : ''}`;
  }
  /** De tafel als HTML: spelers, wie er aan de beurt is, het bord en de knoppen. */
  function tafelHtml(k, spel, t, mijn) {
    const { esc, W } = k;
    const SPEL = W.SPEL[spel];
    const st = W.bord(spel, t.z), tegen = t.b === 'computer';
    const naamA = W.schoon(t.an, 20) || '?', naamB = tegen ? '🤖 Kasteelrobot' : (t.b ? W.schoon(t.bn, 20) : '…');
    const klaar = !!st.uitslag, mijnBeurt = !klaar && mijn && st.beurt === mijn && !!t.b;
    const tekenA = spel === 'bke' ? '✕' : '🔴', tekenB = spel === 'bke' ? '◯' : '🟡';
    const status = tafelStatus(t, st, klaar, mijnBeurt, naamA, naamB);
    const vak = (v, n) => spel === 'bke' ? `<button type="button" data-z="${n}" class="${v ? 'r' + v : ''}">${v === 1 ? '✕' : v === 2 ? '◯' : ''}</button>` : `<button type="button" data-z="${n % SPEL.w}" class="${v ? 'r' + v : ''}" aria-label="kolom ${n % SPEL.w + 1}"></button>`;
    const html = `<div class="spelers"><div class="${!klaar && st.beurt === 1 ? 'beurt' : ''}">${tekenA} ${esc(naamA)}</div><div class="${!klaar && st.beurt === 2 ? 'beurt' : ''}">${tekenB} ${esc(naamB)}</div></div>
        <p class="wiebeurt ${mijnBeurt ? 'jij' : ''}">${esc(status)}</p>
        <div class="bord ${spel}">${st.b.map(vak).join('')}</div>
        ${tafelKnoppen(t, mijn, klaar)}
        <p class="muted small" style="margin:0">Win je van een ander, dan krijg je 🪙 ${W.POTJE} (max ${W.POTJES_PER_DAG} potjes per dag).</p>`;
    return { html, st, mijn, klaar, tegen };
  }
  /** Wat er op tafel komt na een knop: gaan zitten, meedoen, tegen de computer of nog een potje (niets = niets schrijven). */
  function tafelActie(x, t, spel, ik) {
    if (x === 'zit') return { s: spel, a: ik.id, an: ik.naam, b: '', bn: '', z: '' };
    if (x === 'mee') return Object.assign({}, t, { b: ik.id, bn: ik.naam, z: '' });
    if (x === 'robot') return Object.assign({}, t, { b: 'computer', bn: 'Kasteelrobot', z: '' });
    if (x === 'nog') return Object.assign({}, t, { z: '', a: t.b === 'computer' ? t.a : t.b, an: t.b === 'computer' ? t.an : t.bn, b: t.b === 'computer' ? 'computer' : t.a, bn: t.b === 'computer' ? t.bn : t.an });
    return null;
  }
  root.W2KasteelSpel = function (k) {
    const { ik, laadAlles, N, regelsMelding, toast, U, W } = k;
    // ---------------- spelletjes aan tafel
    function tafelBlad(id, spel) {
      const SPEL = W.SPEL[spel];
      let t = null, stop = null, gemeld = new Set(), robot = null;
      const b = U.sheet(SPEL.naam, '<div id="tafel">Tafel laden…</div>', [{ label: 'Sta op', value: null, kind: 'q' }]);
      const nuT = () => N.nu();
      const leeg = x => !x || !x.s || (nuT() - (+x.t || 0) > 10 * 60000);
      const zit = x => x && (x.a === ik.id ? 1 : x.b === ik.id ? 2 : 0);
      async function schrijf(v) { try { await N.tafel(id, v); } catch (e) { if (e.regels) regelsMelding(); else toast('Geen verbinding met de tafel'); } }
      function teken() {
        const el = b.el.querySelector('#tafel'); if (!el) return;
        if (leeg(t)) {
          el.innerHTML = `<p class="muted" style="margin:0">Er zit nog niemand aan deze tafel.</p><button class="btn wide" type="button" data-a="zit">Ga zitten</button>`;
          return;
        }
        const { html, st, mijn, klaar, tegen } = tafelHtml(k, spel, t, zit(t));
        el.innerHTML = html;
        naTeken(st, mijn, klaar, tegen);
      }
      function naTeken(st, mijn, klaar, tegen) {
        // winst melden (alleen tegen een mens, één keer per potje)
        if (klaar && mijn && st.uitslag === mijn && !tegen) {
          const sleutel = id + '/' + t.a + '/' + t.b + '/' + t.z;
          if (!gemeld.has(sleutel)) { gemeld.add(sleutel); N.potje(ik.id, W.datum(), spel).then(laadAlles).catch(() => {}); toast('🏆 Gewonnen! +' + W.POTJE); }
        }
        // de computer doet zijn zet op de telefoon van wie hem uitnodigde
        if (tegen && mijn === 1 && !klaar && st.beurt === 2 && !robot) {
          robot = setTimeout(() => { robot = null; const z = W.computerZet(spel, t.z); const nz = z >= 0 ? W.zet(spel, t.z, z) : null; if (nz) schrijf(Object.assign({}, t, { z: nz })); }, 700);
        }
      }
      b.el.addEventListener('click', e => {
        const a = e.target.closest('button[data-a]');
        if (a) {
          const nieuw = tafelActie(a.dataset.a, t, spel, ik);
          if (nieuw) schrijf(nieuw);
          return;
        }
        const v = e.target.closest('button[data-z]');
        if (!v || leeg(t)) return;
        const st = W.bord(spel, t.z), mijn = zit(t);
        if (!mijn || !t.b || st.uitslag || st.beurt !== mijn) { if (mijn && !st.uitslag) toast(t.b ? 'Wacht op je beurt' : 'Wacht op een tegenstander'); return; }
        const nz = W.zet(spel, t.z, +v.dataset.z);
        if (!nz) return;
        t = Object.assign({}, t, { z: nz }); teken();
        schrijf(t);
      });
      let was = 0;
      stop = N.volg('/kas/tafel/' + id, v => {
        t = v; teken();
        // even trillen als de ander net gezet heeft en jij weer mag
        const nu = !leeg(t) && t.b && zit(t) && W.bord(spel, t.z).beurt === zit(t) ? 1 : 0;
        if (nu && !was) try { navigator.vibrate && navigator.vibrate(40); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
        was = nu;
      });
      b.done.then(() => {
        if (stop) stop();
        clearTimeout(robot);
        // opstaan: haal jezelf van de tafel (zit er niemand meer, dan is hij leeg)
        if (t && zit(t)) {
          schrijf(t.a === ik.id ? (t.b && t.b !== 'computer' ? { s: spel, a: t.b, an: t.bn, b: '', bn: '', z: '' } : null) : Object.assign({}, t, { b: '', bn: '', z: '' }));
        }
      });
    }
    return { radDraai: () => radDraai(k), rangBlad: tab => rangBlad(k, tab), schatkist: () => schatkist(k), tafelBlad };
  };
})(window);
