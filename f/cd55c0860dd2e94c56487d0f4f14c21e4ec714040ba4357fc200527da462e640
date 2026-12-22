// kasteel: de winkel en je spullen (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelWinkel één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  root.W2KasteelWinkel = function (k) {
    const { bewaarInstel, dierBlad, draagt, esc, ik, ikBijwerken, instel, kamerVan, laadAlles, N, plaatje,
            regelsMelding, S, stand, toast, U, W, zegWaar } = k;

    function winkelBlad(tab) {
      const wk = W.week(), zeld = W.zeldzaam(wk);
      const tabs = [['zeld', '⭐ Deze week'], ['m', '🪑 Meubels'], ['app', '📱 Apps'], ['a', '🦸 Avatar'], ['d', '🐾 Huisdieren']];
      const feest = Object.keys(W.CAT).filter(i => W.CAT[i].feest);
      // 📱 Apps: bij elk onderdeel van W2 Apps iets voor in je kamer (fitness, boekenkast, biertap …), gesorteerd op onderdeel
      const appNaam = i => (W.APPS[W.CAT[i].app] || [''])[0];
      const items = tab === 'zeld' ? zeld.concat(W.feestNu() ? feest : [])
        : tab === 'app' ? Object.keys(W.CAT).filter(i => W.CAT[i].app && W.TE_KOOP(i)).sort((a, b) => (W.CAT[a].app === 'fitness' ? -1 : 0) - (W.CAT[b].app === 'fitness' ? -1 : 0) || appNaam(a).localeCompare(appNaam(b), 'nl') || W.CAT[a].p - W.CAT[b].p)
        : Object.keys(W.CAT).filter(i => W.CAT[i].soort === tab && W.TE_KOOP(i) && (tab !== 'm' || !W.CAT[i].app || W.CAT[i].ook));
      const kaart = i => {
        const c = W.CAT[i], fout = W.magKopen(i, S.mijn, S.alles && S.alles.zeld, wk), heb = S.mijn.spullen[i] || 0;
        return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(c.naam)}</b>
        ${c.zeld ? `<small>Nog ${W.zeldOver(S.alles && S.alles.zeld, wk, i)} van ${W.ZELD_VOORRAAD} · ${esc(W.SOORT[c.soort])}</small>` : c.feest ? '<small>🪩 Alleen op de feestavond</small>' : ''}
        ${c.app && W.APPS[c.app] ? `<small>${W.APPS[c.app][1]} ${esc(W.APPS[c.app][0])}</small>` : ''}
        ${c.huis ? `<small>🏠 Heeft een ${esc(W.CAT[c.huis].naam.toLowerCase())} nodig</small>` : c.voor ? `<small>Alleen voor ${esc(c.voor.map(d => W.CAT[d].naam.toLowerCase()).join(', '))}</small>` : ''}
        <span class="prijs">🪙 ${c.p}</span>${heb ? `<small>Je hebt er ${heb}</small>` : ''}
        <button class="btn ${fout ? 'q' : ''}" type="button" data-koop="${i}">${!fout ? 'Koop' : /tekort/.test(fout) ? 'Te duur' : /Uitverkocht/.test(fout) ? 'Op' : /al een/.test(fout) ? 'Heb je al' : 'Koop'}</button></div>`;
      };
      const html = `<div class="tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      ${tab === 'zeld' ? `<p class="muted small" style="margin:0">Zeldzame spullen liggen maar één week in de winkel, van elk maar ${W.ZELD_VOORRAAD} stuks voor iedereen samen. Daarna kun je ze alleen nog krijgen door te ruilen. Maandag komt er iets nieuws.</p>
        <p class="muted small" style="margin:0">${W.feestNu() ? '🪩 Het is feestavond: de discobal en het feesthoedje liggen alleen vanavond in de winkel!' : '🪩 Op de feestavond (vrijdag vanaf 20:00) liggen hier ook de discobal en het feesthoedje.'}</p>` : ''}
      ${tab === 'app' ? '<p class="muted small" style="margin:0">Bij elk onderdeel van W2 Apps iets voor in je kamer, met bovenaan een complete fitnessruimte. Tik er in je kamer op en je gaat meteen naar dat onderdeel.</p>' : ''}
      <div class="waren">${items.map(kaart).join('')}</div>`;
      const b = U.sheet('🛒 Winkel · 🪙 ' + S.mijn.punten, html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.el.addEventListener('click', async e => {
        const t = e.target.closest('button[data-tab]');
        if (t) { instel.winkelTab = t.dataset.tab; bewaarInstel(); b.close(); setTimeout(() => winkelBlad(t.dataset.tab), 230); return; }
        const k = e.target.closest('button[data-koop]');
        if (!k) return;
        const i = k.dataset.koop, c = W.CAT[i];
        const fout = W.magKopen(i, S.mijn, S.alles && S.alles.zeld, wk);
        if (fout) { toast(fout); return; }
        if (!(await U.confirm(`<b>${esc(c.naam)}</b> kopen voor 🪙 ${c.p}?`, 'Koop'))) return;
        k.disabled = true;
        try {
          if (c.zeld) await N.zeldTel(wk, i, ik.id);
          await N.koop(ik.id, i, c.zeld ? wk : null);
          if (c.soort === 'd' && !((S.dieren[ik.id] || {})[i])) await N.dierNieuw(ik.id, i, '').catch(() => {});
          await laadAlles();
          toast('🎉 ' + c.naam + ' is van jou!' + (c.soort === 'm' ? ' Zet hem neer via Mijn kamer › Inrichten.' : c.huis && !W.heeftHuis(kamerVan(ik.id), i) ? ' Vergeet niet: hij heeft een ' + W.CAT[c.huis].naam.toLowerCase() + ' in je kamer nodig.' : ' Doe hem aan bij Spullen.'));
          b.close();
          if (c.soort !== 'm') setTimeout(spullenBlad, 300);
        } catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast(c.zeld ? 'Net te laat, of geen internet.' : 'Niet gelukt: geen internet?'); }
      });
    }
    function spullenBlad() {
      const heb = S.mijn.spullen, z = new Set(draagt().split(',').filter(Boolean));
      const soort = s => Object.keys(heb).filter(i => W.CAT[i].soort === s);
      const kaart = i => {
        const c = W.CAT[i], n = heb[i], aan = z.has(i);
        const st = c.soort === 'd' ? stand(ik.id, i) : null;
        if (st && st.verdrietig) return `<div class="waar"><div class="pl">${plaatje(i)}</div><b>${esc(st.naam)}</b><small>${st.weg ? '🏚️ In het asiel' : '😢 Te verdrietig om mee te lopen'}</small><button class="btn" type="button" data-zorg="${i}">${st.weg ? 'Ophalen' : 'Verzorgen'}</button></div>`;
        const knop = c.soort === 'm' ? `<small>${W.neergezet(S.alles && S.alles.kamers[ik.id], i)} van ${n} in je kamer</small>`
          : `<button class="btn ${aan ? '' : 'q'}" type="button" data-draag="${i}">${aan ? (c.soort === 'd' ? '✓ Loopt mee' : '✓ Aan') : (c.soort === 'd' ? 'Meenemen' : 'Aandoen')}</button>`;
        return `<div class="waar ${c.zeld ? 'zeld' : ''}"><div class="pl">${plaatje(i)}</div><b>${esc(st ? st.naam : c.naam)}${n > 1 ? ' ×' + n : ''}</b>${st ? `<small>${st.stemming} niveau ${st.niveau}</small>` : ''}${knop}</div>`;
      };
      const blok = (s, t) => soort(s).length ? `<h3 style="margin:4px 0 0;font:800 16px var(--f-display)">${t}</h3><div class="waren">${soort(s).map(kaart).join('')}</div>` : '';
      const leeg = !Object.keys(heb).length;
      const html = leeg ? `<p class="muted" style="margin:0">Je hebt nog niks. In de winkel koop je meubels, avatar-spullen en huisdieren met je punten (🪙 ${S.mijn.punten}).</p>`
        : `<p class="muted small" style="margin:0">Je kunt 2 avatar-spullen tegelijk dragen en 1 huisdier meenemen.</p>${blok('a', '🦸 Avatar-spullen')}${blok('d', '🐾 Huisdieren')}${blok('m', '🪑 Meubels')}`;
      const b = U.sheet('🎒 Mijn spullen', html, leeg ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar de winkel', value: 'winkel' }] : [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.done.then(r => { if (r.value === 'winkel') winkelBlad('m'); });
      b.el.addEventListener('click', e => {
        const zk = e.target.closest('button[data-zorg]'); if (zk) { b.close(); setTimeout(() => dierBlad(ik.id, zk.dataset.zorg), 230); return; }
        const k = e.target.closest('button[data-draag]'); if (!k) return;
        const i = k.dataset.draag, c = W.CAT[i];
        if (z.has(i)) z.delete(i);
        else {
          const zelfde = [...z].filter(x => W.CAT[x].soort === c.soort);
          if (c.soort === 'd') zelfde.forEach(x => z.delete(x));
          else if (zelfde.length >= 2) z.delete(zelfde[0]);
          z.add(i);
        }
        instel.z = [...z].join(','); bewaarInstel();
        ikBijwerken();
        zegWaar();
        b.close(); setTimeout(spullenBlad, 230);
      });
    }
    return { spullenBlad, winkelBlad };
  };
})(window);
