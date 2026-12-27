/* W2 Apps — Royal Lounge Castle: de Retrokelder in het kasteel (uit meer.js; wordt ervóór geladen).
   De kasten in de Arcadehal en de oude computer in je kamer, met de Kelderrecords. meer.js geeft met a de gedeelde stand mee. */
(function (root) {
  'use strict';
  /** Retrokelder: kasten in de Arcadehal en de oude computer in je kamer (uit W2KasteelMeer). Elke functie krijgt a mee:
      { ctx, esc, ik, N, ok, S, T, U, W }. */
  const ARC = {
    spellen(a) { return root.W2Arcade ? root.W2Arcade.SPELLEN : a.W.ARCADE.map(([id, naam]) => ({ id, naam, e: '🕹️' })); },
    getal: n => Math.floor(n || 0).toLocaleString('nl-NL'),
    async lees(a) {
      let d = null;
      try { d = await a.N.lees('/kas/arc'); } catch (e) { if (e && e.regels) a.ctx.regelsMelding(); return null; }
      const uit = {};
      for (const sp of ARC.spellen(a)) uit[sp.id] = ARC.rangUit(a, (d || {})[sp.id], a.ik.id);
      return uit;
    },
    // zelfde als rangUit in retro/score.js (een test bewaakt dat ze hetzelfde uitkomen)
    rangUit(a, rij, ikId) {
      const uit = [];
      for (const [pid, x] of Object.entries(rij || {})) {
        const sc = Math.floor(+(x && x.s));
        if (!a.ok(pid) || !Number.isFinite(sc) || sc <= 0 || sc > 99999999) continue;
        uit.push({ pid, naam: a.W.schoon(x.n, 20) || '?', s: sc, t: +x.t || 0, ik: pid === ikId });
      }
      return uit.sort((p, q) => q.s - p.s || p.t - q.t);
    },
    /** Naar de Retrokelder. Je plek (zaal, x, y) gaat mee, zodat anderen je hier zien spelen zolang je speelt. */
    naarRetro(a, spel) {
      const { ctx, ik, S, T } = a;
      try {
        const me = T.ik(), o = (S.online || {})[ik.id] || {};
        if (me && S.zaalId) localStorage.setItem('w2-kas-speelplek', JSON.stringify({ r: S.zaalId, x: Math.round(me.fx), y: Math.round(me.fy), a: String(o.a || ik.a || ''), z: String(o.z || ''), j: Number.isInteger(o.j) ? o.j : null, t: Date.now() }));
      } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); }   // zonder opslag zien anderen je niet spelen
      ctx.verlaat(); location.href = '../retro/index.html?van=kasteel' + (spel ? '#' + spel : '');
    },
    laden: '<p class="muted" style="margin:0">Laden…</p>',
    /** De Kelderrecords van één spel als HTML. */
    kastHtml(a, sp, l) {
      const { esc } = a, getal = ARC.getal;
      if (!l) return '<p class="muted" style="margin:0">Geen internet: de Kelderrecords kun je nu niet zien.</p>';
      if (!l.length) return `<p style="margin:0">Nog niemand heeft een record in ${esc(sp.naam)}. Word jij de eerste? Dat levert <b>5</b> kasteelpunten op.</p>`;
      const ikPlek = l.findIndex(x => x.ik);
      return `<p class="muted small" style="margin:0">Kelderrecords: de beste score van iedereen. Verbreek je het record van een ander, dan krijg je <b>15</b> kasteelpunten (eigen record verbeterd: 5).</p>
            <div class="lijst">${l.slice(0, 10).map((x, i) => `<div class="rij2 ${x.ik ? 'ik' : ''}"><div class="pk" style="font-size:18px;width:30px">${i === 0 ? '👑' : i + 1}</div><div class="t"><b>${esc(x.ik ? 'Jij' : x.naam)}</b></div><b style="font-variant-numeric:tabular-nums">${getal(x.s)}</b></div>`).join('')}</div>
            ${ikPlek >= 10 ? `<p class="muted small" style="margin:0">Jij staat ${ikPlek + 1}e met ${getal(l[ikPlek].s)}.</p>` : ''}`;
    },
    /** Tik op een kast in de Arcadehal: de Kelderrecords van dat spel en meteen spelen. */
    kastBlad(a, spel) {
      const sp = ARC.spellen(a).find(x => x.id === spel); if (!sp) return;
      const b = a.U.sheet(sp.e + ' ' + sp.naam, ARC.laden, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: '▶ Spelen', value: 'ga' }]);
      b.done.then(r => { if (r.value === 'ga') ARC.naarRetro(a, spel); });
      ARC.lees(a).then(alles => ARC.vervang(b, ARC.kastHtml(a, sp, alles ? alles[spel] : null)));
    },
    /** Eén regel per spel: de record van wie (of de beste van iedereen). */
    computerRij(a, sp, l, wie) {
      const { esc } = a;
      const i = wie ? l.findIndex(x => x.pid === wie) : 0, x = l[i];
      const rechts = x ? `<b style="font-variant-numeric:tabular-nums">${ARC.getal(x.s)}</b>` : '<span class="muted">–</span>';
      const onder = !x ? (wie ? 'nog geen record' : 'nog niemand') : wie ? (i === 0 ? '👑 Kelderrecord!' : (i + 1) + 'e van ' + l.length) : '👑 ' + esc(x.ik ? 'jij' : x.naam);
      return `<div class="rij2"><div class="pk" style="font-size:20px;width:30px">${sp.e}</div><div class="t"><b>${esc(sp.naam)}</b><small>${onder}</small></div>${rechts}</div>`;
    },
    /** Oude computer (of arcadekast) in iemands kamer: de records van de eigenaar. Elders: de Kelderrecords per spel. */
    computerBlad(a, m, eigenaar) {
      const { ctx, esc, ik, U, W } = a;
      const c = W.CAT[m.i], zelf = !eigenaar || eigenaar === ik.id;
      const titel = (m.i === 'retrocomputer' ? '🖥️ ' : '🕹️ ') + (eigenaar ? (zelf ? c.naam : c.naam + ' van ' + ctx.naamVan(eigenaar)) : c.naam);
      const b = U.sheet(titel, ARC.laden, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: zelf ? '▶ Aanzetten' : '▶ Zelf spelen', value: 'ga' }]);
      b.done.then(r => { if (r.value === 'ga') ARC.naarRetro(a); });
      ARC.lees(a).then(alles => {
        if (!alles) { ARC.vervang(b, '<p class="muted" style="margin:0">Geen internet: de records kun je nu niet zien.</p>'); return; }
        const wie = eigenaar || null;
        const rijen = ARC.spellen(a).map(sp => ARC.computerRij(a, sp, alles[sp.id] || [], wie)).join('');
        ARC.vervang(b, `<p class="muted small" style="margin:0">${wie ? (zelf ? 'Je records uit de Retrokelder. Bezoekers zien ze hier ook.' : 'De records van ' + esc(ctx.naamVan(wie)) + ' uit de Retrokelder.') : 'De Kelderrecords: de beste van iedereen per spel.'}</p><div class="lijst">${rijen}</div>`);
      });
    },
    /** Inhoud van een open blad vervangen (het blad opent meteen met "Laden…"). */
    vervang(b, html) {
      const el = b && b.el; if (!el) return;
      const doel = [...el.querySelectorAll('p.muted')].find(p => p.textContent === 'Laden…');
      if (doel) doel.outerHTML = html;
    }
  };
  root.W2KasteelArc = ARC;
})(typeof window !== 'undefined' ? window : globalThis);
