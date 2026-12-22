// kasteel: je kamer inrichten (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelInrichten één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  root.W2KasteelInrichten = function (k) {
    const { $, esc, ik, mediaBijwerken, N, regelsMelding, S, T, toast, U, vrij, W, Z, zaalTitel } = k;

    function kamerKopie() { const k = S.kamer || {}, uit = { n: typeof k.n === 'string' ? k.n : '', v: +k.v | 0, mu: +k.mu | 0, m: Object.assign({}, k.m || {}) }; if (Number.isInteger(k.j)) uit.j = k.j; return uit; }
    function startInrichten() {
      S.inricht = { kamer: kamerKopie(), spook: null };
      T.camera.volg(false);
      tekenInricht();
    }
    function stopInrichten(stil) {
      S.inricht = null; T.spook(null); T.camera.volg(true);
      if (S.zaal && S.zaalId) { S.zaal = Z(S.zaalId, S.kamer); T.vernieuw(S.zaal); }
      $('inricht').hidden = true; $('chatform').hidden = false;
      $('k-kamer').innerHTML = S.zaalId === 'k-' + ik.id ? '🛠️<small>Inrichten</small>' : '🏠<small>Kamer</small>';
      if (!stil) toast('Je kamer is bewaard');
    }
    function tekenInricht() {
      const R = S.inricht, el = $('inricht');
      $('chatform').hidden = true; el.hidden = false;
      $('k-kamer').innerHTML = '✅<small>Klaar</small>';
      if (R.spook) {
        const c = W.CAT[R.spook.i];
        spookPlekken();
        el.innerHTML = `<h4><span>${esc(c.naam)} neerzetten</span><small class="muted">${R.spook.goed ? '✅ past hier' : '❌ past hier niet'}</small></h4>
        <p class="muted small" style="margin:0">Kies zelf de plek: tik op een groene stip, sleep het meubel met je vinger, of schuif het met de pijltjes.</p>
        <div class="acties pijlen"><button class="btn q" type="button" data-a="pijl" data-d="-1,0" aria-label="Naar linksboven">↖</button><button class="btn q" type="button" data-a="pijl" data-d="0,-1" aria-label="Naar rechtsboven">↗</button><button class="btn q" type="button" data-a="pijl" data-d="0,1" aria-label="Naar linksonder">↙</button><button class="btn q" type="button" data-a="pijl" data-d="1,0" aria-label="Naar rechtsonder">↘</button></div>
        <div class="acties"><button class="btn q" type="button" data-a="weg">${R.spook.slot ? 'Opbergen' : 'Annuleer'}</button><button class="btn q" type="button" data-a="draai">↻ Draai</button><button class="btn" type="button" data-a="zet" ${R.spook.goed ? '' : 'disabled'}>Zet neer</button></div>`;
      } else {
        const meubels = Object.keys(S.mijn.spullen).filter(i => W.CAT[i].soort === 'm');
        const groot = W.kamerGroot(S.mijn), uP = W.CAT.kameruitbreiding.p;
        el.innerHTML = `<h4><span>🛠️ Inrichten</span><button class="btn q" type="button" data-a="instel" style="min-height:34px;padding:4px 10px;font-size:13px">Naam, vloer en muur</button></h4>
        ${groot ? '' : `<button class="btn q" type="button" data-a="groter" style="min-height:34px;padding:4px 10px;font-size:13px;align-self:flex-start">📐 Kamer uitbreiden naar 11×11 (🪙 ${uP})</button>`}
        ${meubels.length ? `<div class="rij">${meubels.map(i => `<button class="ding" type="button" data-i="${i}" ${vrij(i) > 0 ? '' : 'disabled'}><img src="${window.W2KasteelTeken.voorbeeld(i, 56)}" alt="">${esc(W.CAT[i].naam)}<span class="muted">${vrij(i)} over</span></button>`).join('')}</div>`
          : `<p class="muted small" style="margin:0">Nog geen meubels. Koop ze in de winkel 🛒</p>`}
        <p class="muted small" style="margin:0">Tik op een meubel in je kamer om het te verplaatsen, draaien of op te bergen.</p>`;
      }
    }
    function zetSpook(r) {
      const R = S.inricht; if (!R || !R.spook || !r) return;
      const x = r.soort === 'tegel' ? r.x : r.soort === 'meubel' ? r.m.x : null;
      const y = r.soort === 'tegel' ? r.y : r.soort === 'meubel' ? r.m.y : null;
      if (x == null) return;
      zetSpookOp(x, y);
    }
    /** Meubel dat je neerzet naar tegel (x, y) verplaatsen (binnen de kamer); stil = tijdens slepen het paneel niet opnieuw tekenen. */
    function zetSpookOp(x, y, stil) {
      const R = S.inricht; if (!R || !R.spook) return;
      const [w, d] = W.maat(R.spook);
      x = Math.max(0, Math.min(S.zaal.w - w, x)); y = Math.max(0, Math.min(S.zaal.h - d, y));
      if (R.spook.x === x && R.spook.y === y && stil) return;
      R.spook.x = x; R.spook.y = y; R.spook.goed = W.pastHier(S.zaal, R.spook, R.spook.slot);
      T.spook(R.spook);
      if (!stil || R.spook.goed !== R.laatsteGoed) { R.laatsteGoed = R.spook.goed; tekenInricht(); }
    }
    /** Alle plekken waar het meubel (zo gedraaid) past: daar komt een groene stip. */
    function spookPlekken() {
      const R = S.inricht; if (!R || !R.spook) return;
      const l = [];
      for (let y = 0; y < S.zaal.h; y++) for (let x = 0; x < S.zaal.w; x++) if (W.pastHier(S.zaal, Object.assign({}, R.spook, { x, y }), R.spook.slot)) l.push([x, y]);
      R.spook.plekken = l;
    }
    function tikInrichten(r) {
      const R = S.inricht;
      if (R.spook) { zetSpook(r); return; }
      const m = r.soort === 'meubel' ? r.m : r.soort === 'tegel' && r.plat ? r.plat : null;
      if (!m) return;
      // oppakken: het meubel verdwijnt even uit de kamer en wordt het spook
      R.spook = { i: m.i, x: m.x, y: m.y, r: m.r, slot: m.slot, goed: true };
      const k = Object.assign({}, R.kamer.m); delete k[m.slot];
      S.zaal = Z(S.zaalId, Object.assign({}, R.kamer, { m: k })); T.vernieuw(S.zaal);
      T.spook(R.spook); tekenInricht();
    }
    async function bewaarKamer() {
      const R = S.inricht;
      S.kamer = R.kamer;
      S.zaal = Z(S.zaalId, R.kamer); T.vernieuw(S.zaal);
      if (S.alles) S.alles.kamers[ik.id] = R.kamer;
      try { await N.kamer(ik.id, R.kamer); if (S.alles) { S.alles.kamers[ik.id] = R.kamer; mediaBijwerken(); } } catch (e) { if (e.regels) regelsMelding(); else toast('Niet bewaard: geen internet?'); }
    }
    function kamerInstel() {
      const R = S.inricht, k = R.kamer;
      const html = `<label class="f" style="display:flex;flex-direction:column;gap:6px;font-weight:700;color:var(--muted);font-size:14px">Naam van je kamer<input class="in" name="n" maxlength="30" value="${esc(k.n)}" placeholder="Kamer van ${esc(ik.naam)}"></label>
      <div><div class="muted small" style="font-weight:700;margin-bottom:6px">Vloer</div><div class="tabs" id="vl">${W.KAMER_VLOER.map((v, i) => `<button type="button" data-v="${i}" aria-pressed="${k.v === i}">${{ hout: '🪵 Hout', steen: '🪨 Steen', marmer: '🤍 Marmer', gras: '🌱 Gras', tegel: '♟️ Schaakbord', tapijt: '🟥 Tapijt', kerker: '🌑 Kerker', ijs: '🧊 IJs' }[v]}</button>`).join('')}</div></div>
      <div><div class="muted small" style="font-weight:700;margin-bottom:6px">Muur</div><div class="kleuren" id="mu">${W.KAMER_MUUR.map((c, i) => `<button type="button" data-m="${i}" aria-pressed="${k.mu === i}" style="background:${c}" aria-label="Kleur ${i + 1}"></button>`).join('')}</div></div>`;
      const b = U.sheet('Mijn kamer', html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Bewaar', value: 'ok' }]);
      let v = k.v, mu = k.mu;
      b.el.addEventListener('click', e => {
        const a = e.target.closest('[data-v]'); if (a) { v = +a.dataset.v; b.el.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === a)); }
        const m = e.target.closest('[data-m]'); if (m) { mu = +m.dataset.m; b.el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === m)); }
      });
      b.done.then(async r => {
        if (r.value !== 'ok') return;
        k.n = W.schoon(r.form.n, 30); k.v = v; k.mu = mu;
        await bewaarKamer();
        $('zaaltekst').textContent = zaalTitel(S.zaalId, S.kamer);
      });
    }
    return { bewaarKamer, kamerInstel, startInrichten, stopInrichten, tekenInricht, tikInrichten, zetSpookOp };
  };
})(window);
