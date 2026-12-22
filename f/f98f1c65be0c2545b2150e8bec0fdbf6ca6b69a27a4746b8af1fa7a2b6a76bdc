// kasteel: ruilen met andere spelers (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelRuilen één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  /** Een ruil voorstellen aan speler pid: kiezen wat je geeft en wat je terug wilt. */
  async function ruilMaken(k, pid) {
    const { bezVan, esc, ik, laadVlot, N, naamVan, regelsMelding, S, toast, U, W } = k;
    await laadVlot();
    if (!S.alles) { toast('Kan de spullen nu niet ophalen. Geen internet?'); return; }
    const zij = bezVan(pid);
    const naam = naamVan(pid);
    const keuze = { g: {}, w: {} };
    const kolom = (k, bez) => {
      const ids = Object.keys(bez.spullen).filter(i => W.CAT[i] && W.CAT[i].soort !== 'u');
      return ids.length ? ids.map(i => `<div class="tel"><span class="nm">${W.CAT[i].e || '🪑'} ${esc(W.CAT[i].naam)} <small class="muted">(${bez.spullen[i]})</small></span><button type="button" data-k="${k}" data-i="${i}" data-d="-1">−</button><b id="t-${k}-${i}">0</b><button type="button" data-k="${k}" data-i="${i}" data-d="1">+</button></div>`).join('') : '<small class="muted">Geen spullen</small>';
    };
    const html = `<div class="ruilk"><div class="kol"><h4>Jij geeft</h4>${kolom('g', S.mijn)}<label class="small muted">Punten (max ${S.mijn.punten})<input class="in" name="gp" type="number" inputmode="numeric" min="0" max="${S.mijn.punten}" value="0"></label></div>
      <div class="kol"><h4>${esc(naam)} geeft</h4>${kolom('w', zij)}<label class="small muted">Punten (max ${zij.punten})<input class="in" name="wp" type="number" inputmode="numeric" min="0" max="${zij.punten}" value="0"></label></div></div>
      <p class="muted small" style="margin:0">${esc(naam)} krijgt je voorstel en kan het accepteren of weigeren. Pas dan wordt er geruild.</p>`;
    const b = U.sheet('🔄 Ruilen met ' + naam, html, [{ label: 'Annuleer', value: null, kind: 'q' }, { label: 'Stuur voorstel', value: 'ok' }]);
    b.el.addEventListener('click', e => {
      const k = e.target.closest('button[data-k]'); if (!k) return;
      const kant = k.dataset.k, i = k.dataset.i, max = (kant === 'g' ? S.mijn : zij).spullen[i] || 0;
      keuze[kant][i] = Math.max(0, Math.min(max, (keuze[kant][i] || 0) + +k.dataset.d));
      b.el.querySelector('#t-' + kant + '-' + i).textContent = keuze[kant][i];
    });
    const r = await b.done;
    if (r.value !== 'ok') return;
    const lijst = o => Object.entries(o).flatMap(([i, n]) => Array(n).fill(i)).join(',');
    const voorstel = { v: ik.id, vn: ik.naam, n: pid, nn: naam, gi: lijst(keuze.g), gp: Math.max(0, Math.floor(+r.form.gp || 0)), wi: lijst(keuze.w), wp: Math.max(0, Math.floor(+r.form.wp || 0)) };
    const fout = W.ruilFout(voorstel, S.mijn, zij);
    if (fout) { toast(fout); return; }
    try { await N.ruil(W.nieuwId(14), voorstel); toast('📨 Voorstel verstuurd naar ' + naam); N.chat(S.zaalId, W.datum(), ik, '🔄 Ik heb ' + naam + ' een ruil voorgesteld!').catch(() => {}); }
    catch (x) { if (x.regels) regelsMelding(); else toast('Niet verstuurd: geen internet?'); }
  }
  root.W2KasteelRuilen = function (k) {
    const { $, bewaarInstel, bezVan, esc, ik, instel, isOnline, laadAlles, N, naamVan, regelsMelding, S,
            toast, U, W } = k;

    const ruilTekst = (lijst, p) => {
      const tel = {}; W.lijstUit(lijst).forEach(i => { tel[i] = (tel[i] || 0) + 1; });
      const d = Object.entries(tel).map(([i, n]) => (W.CAT[i].e || '🪑') + ' ' + W.CAT[i].naam + (n > 1 ? ' ×' + n : ''));
      if (p) d.push('🪙 ' + p);
      return d.length ? d.map(esc).join(', ') : '<span class="muted">niets</span>';
    };
    function ruilenBlad() {
      const alle = Object.entries(S.ruilen).filter(([, r]) => r && (r.v === ik.id || r.n === ik.id)).sort((a, b) => (+b[1].t || 0) - (+a[1].t || 0));
      const binnen = alle.filter(([, r]) => r.n === ik.id && W.ruilStatus(r) === 'o');
      const uit = alle.filter(([, r]) => r.v === ik.id && W.ruilStatus(r) === 'o');
      const klaar = alle.filter(([, r]) => W.ruilStatus(r) !== 'o').slice(0, 10);
      binnen.forEach(([id]) => S.ruilGezien.add(id)); instel.ruilGezien = [...S.ruilGezien].slice(-200); bewaarInstel();
      $('k-ruil').innerHTML = '🔄<small>Ruilen</small>';
      const ok = S.bezit && S.bezit.__ruilOk;
      const html = `
      ${binnen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Voor jou</h3>${binnen.map(([id, r]) => `<div class="ruil"><b>${esc(W.schoon(r.vn, 20))} wil ruilen</b><div>Jij krijgt: ${ruilTekst(r.gi, r.gp)}</div><div>Jij geeft: ${ruilTekst(r.wi, r.wp)}</div><div class="acties"><button class="btn q" type="button" data-r="${id}" data-s="n">Nee</button><button class="btn" type="button" data-r="${id}" data-s="j">Accepteer</button></div></div>`).join('')}` : ''}
      ${uit.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Wacht op antwoord</h3>${uit.map(([id, r]) => `<div class="ruil"><b>Aan ${esc(W.schoon(r.nn, 20))}</b><div>Jij geeft: ${ruilTekst(r.gi, r.gp)}</div><div>Jij krijgt: ${ruilTekst(r.wi, r.wp)}</div><div class="acties"><button class="btn q" type="button" data-r="${id}" data-s="w">Intrekken</button></div></div>`).join('')}` : ''}
      ${klaar.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">Eerder</h3>${klaar.map(([id, r]) => { const s = W.ruilStatus(r); const ander = r.v === ik.id ? r.nn : r.vn; return `<div class="ruil"><div>${s === 'j' ? (ok && !ok.has(id) ? '⚠️ Ging niet door (spullen of punten waren al weg)' : '✅ Geruild') : s === 'n' ? '❌ Geweigerd' : '↩️ Ingetrokken'} · ${esc(W.schoon(ander, 20))}</div><small class="muted">Gaf: ${ruilTekst(r.v === ik.id ? r.gi : r.wi, r.v === ik.id ? r.gp : r.wp)} · Kreeg: ${ruilTekst(r.v === ik.id ? r.wi : r.gi, r.v === ik.id ? r.wp : r.gp)}</small></div>`; }).join('')}` : ''}
      ${!alle.length ? '<p class="muted" style="margin:0">Nog geen ruilen. Tik op iemand in het kasteel (of bij Online) en kies Ruilen.</p>' : ''}`;
      const b = U.sheet('🔄 Ruilen', html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Nieuwe ruil', value: 'nieuw' }]);
      b.done.then(r => { if (r.value === 'nieuw') kiesRuilMaat(); });
      b.el.addEventListener('click', async e => {
        const k = e.target.closest('button[data-r]'); if (!k) return;
        const id = k.dataset.r, s = k.dataset.s, r = S.ruilen[id];
        k.disabled = true;
        try {
          if (s === 'j') {
            await laadAlles();
            const fout = W.ruilFout(r, bezVan(r.v), S.mijn);
            if (fout) { toast(fout); k.disabled = false; return; }
          }
          await N.ruilAntwoord(id, s);
          if (s === 'j') { await laadAlles(); toast('🤝 Geruild!'); }
          b.close(); setTimeout(ruilenBlad, 260);
        } catch (x) { k.disabled = false; if (x.regels) regelsMelding(); else toast('Niet gelukt (al beantwoord, of geen internet)'); }
      });
    }
    function kiesRuilMaat() {
      const pids = new Set([...Object.keys(S.online).filter(p => /^[a-z0-9]{16}$/.test(p)), ...Object.keys(S.bezit || {})]);
      pids.delete(ik.id);
      const lijst = [...pids].map(p => ({ p, n: naamVan(p), on: isOnline(S.online[p]) })).filter(x => x.n !== 'Iemand').sort((a, b) => b.on - a.on || (a.n < b.n ? -1 : 1));
      const html = lijst.length ? `<div class="lijst">${lijst.map(x => `<div class="rij2"><div class="pk">${x.on ? '🟢' : '⚪'}</div><div class="t"><b>${esc(x.n)}</b></div><button class="btn q" type="button" data-p="${x.p}">Kies</button></div>`).join('')}</div>` : '<p class="muted" style="margin:0">Er is nog niemand om mee te ruilen.</p>';
      const b = U.sheet('Ruilen met wie?', html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
      b.el.addEventListener('click', e => { const knop = e.target.closest('button[data-p]'); if (knop) { b.close(); setTimeout(() => ruilMaken(k, knop.dataset.p), 230); } });
    }
    return { ruilenBlad, ruilMaken: pid => ruilMaken(k, pid) };
  };
})(window);
