// kasteel: schaakbord en bank in je kamer (uit app.js; wordt ervóór geladen).
// app.js roept W2KasteelSchaak één keer aan en geeft de gedeelde namen van de pagina mee.
(function (root) {
  'use strict';
  const linkOpen = url => { if (!(window.W2 && W2.openLink && W2.openLink(url))) window.open(url, '_blank', 'noopener'); };
  /** Hoe lang geleden iemand online was, in gewone taal. */
  function geleden(sec) {
    if (!sec) return '';
    const m = Math.max(0, Math.round((Date.now() / 1000 - sec) / 60));
    return m < 5 ? 'net online' : m < 60 ? m + ' min geleden online' : m < 1440 ? Math.round(m / 60) + ' uur geleden online' : Math.round(m / 1440) + ' dagen geleden online';
  }
  root.W2KasteelSchaak = function (k) {
    const { esc, ik, mediaNu, mediaZet, N, regelsMelding, S, toast, U, verlaat, W, zaalTitel } = k;

    // ------------------------------------------------------------------ schaaktafel: Chess.com
    // Chess.com laat apps alleen lezen (geen uitdagingen of vriendschapsverzoeken versturen). Daarom: naam, ratings en
    // wanneer laatst online, plus knoppen die Chess.com openen met de uitdaging of het profiel klaar.
    async function ccInfo(u) {
      const L = W.ccLinks(u), haal = url => fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
      const [prof, stats] = await Promise.all([haal(L.api), haal(L.api + '/stats')]);
      return { prof, ratings: W.ccRatings(stats) };
    }
    async function schaakBlad(pid) {
      const zelf = pid === ik.id;
      let cc = null;
      try { cc = await N.lees('/kas/cc/' + pid); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
      const u = cc && W.ccNaam(cc.u);
      if (zelf) return schaakZelf(u);
      const wie = zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
      if (!u) {
        U.sheet('♟️ Schaaktafel', `<p class="muted" style="margin:0">Hier staat nog geen Chess.com-account bij. Wil je samen schaken? Speel in W2 (Spellen › Schaken, via internet) of vraag om de naam op Chess.com.</p>`,
          [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Schaken in W2', value: 'w2' }]).done.then(r => { if (r.value === 'w2') { verlaat(); location.href = '../schaken/index.html'; } });
        return;
      }
      const b = U.sheet('♟️ ' + wie, `<div id="ccinfo"><p class="muted" style="margin:0">Chess.com: <b>${esc(u)}</b> · gegevens ophalen…</p></div>
      <p class="muted small" style="margin:8px 0 0">Uitdagen opent Chess.com met de uitdaging klaar. Is ${esc(u)} niet online, kies dan een Daily-partij: die blijft staan tot hij of zij accepteert. Vrienden worden doe je op het profiel.</p>`,
        [{ label: 'Profiel', value: 'profiel', kind: 'q' }, { label: '♟️ Uitdagen', value: 'uitdagen' }]);
      b.done.then(r => { const L = W.ccLinks(u); if (r.value === 'uitdagen') linkOpen(L.uitdagen); if (r.value === 'profiel') linkOpen(L.profiel); });
      const info = await ccInfo(u), el = b.el && b.el.querySelector('#ccinfo');
      if (!el) return;
      if (!info.prof) { el.innerHTML = `<p class="muted" style="margin:0">Chess.com: <b>${esc(u)}</b> (kon de gegevens niet ophalen)</p>`; return; }
      el.innerHTML = `<p style="margin:0"><b>${esc(info.prof.username || u)}</b>${info.prof.title ? ' · ' + esc(info.prof.title) : ''}<br><small class="muted">${esc(geleden(info.prof.last_online))}</small></p>
      ${info.ratings.length ? `<div class="opsom" style="margin-top:8px">${info.ratings.map(r => `<span>${r.soort}</span><span>${r.rating}</span>`).join('')}</div>` : ''}`;
    }
    async function schaakZelf(u) {
      const r = await U.sheet('♟️ Jouw schaaktafel', `<p class="muted" style="margin:0 0 8px">Zet hier je Chess.com-naam. Wie jouw schaaktafel aantikt, ziet je naam, ratings en wanneer je online was, en kan je met één tik uitdagen op Chess.com.</p>
      <input class="in" name="u" maxlength="60" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Chess.com-gebruikersnaam" value="${esc(u || '')}">`,
        [{ label: u ? 'Weghalen' : 'Annuleer', value: u ? 'weg' : null, kind: 'q' }, { label: 'Bewaar', value: 'ok', check: f => W.ccNaam(f.u) ? '' : 'Vul je gebruikersnaam van Chess.com in (3–25 tekens).' }]).done;
      if (r.value === 'weg') { try { await N.cc(ik.id, null); toast('Chess.com-naam weggehaald'); } catch (e) { toast('Niet gelukt: geen internet?'); } return; }
      if (r.value !== 'ok') return;
      const naam = W.ccNaam(r.form.u);
      const info = await ccInfo(naam);
      if (!info.prof && !(await U.confirm('Chess.com kent <b>' + esc(naam) + '</b> niet (of is niet bereikbaar). Toch bewaren?', 'Bewaren'))) return;
      try { await N.cc(ik.id, naam); toast('♟️ Bewaard: ' + naam); } catch (e) { if (e.regels) regelsMelding(); else toast('Niet bewaard: geen internet?'); }
    }
    async function bankBlad(pid) {
      const zelf = pid === ik.id;
      let l = null;
      try { l = await N.lees('/kas/media/' + pid + '/bank'); } catch (e) { if (e.regels) return regelsMelding(); return toast('Geen internet?'); }
      if (zelf) { const nu = mediaNu('bank'); if (nu !== ((l && l.l) || '')) mediaZet('bank', nu); l = { l: nu }; }
      const rijen = W.bankLees(l && l.l);
      const naam = zelf ? 'jouw kamer' : zaalTitel('k-' + pid, S.kamer).replace(/^\S+ /, '');
      const html = `<style>.mrij{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#333)}.mrij div{flex:1;min-width:0}.mrij b{display:block}.mrij em{font-style:normal;font-weight:800;color:#ffd84a;white-space:nowrap}.mrij small{color:var(--muted,#aaa)}</style>
      ${rijen.length ? `<h3 style="margin:0;font:800 16px var(--f-display)">💪 Zwaarste gewicht</h3>${rijen.map(r => `<div class="mrij"><div><b>${esc(r[0])}</b></div><em>${String(r[1]).replace('.', ',')} kg</em>${r[2] ? `<small>× ${r[2]}</small>` : ''}</div>`).join('')}`
        : `<p class="muted" style="margin:0">${zelf ? 'Nog niets op de halterbank. Log trainingen in Fitness, dan zien bezoekers hier per oefening je zwaarste gewicht.' : 'Hier staat nog niets op de halterbank.'}</p>`}
      <p class="muted small" style="margin:6px 0 0">${zelf ? 'Uit Fitness: per oefening het zwaarste gewicht dat je echt tilde (alleen volledige herhalingen), met hoe vaak. Niet geschat. Wil je het niet laten zien? Berg de halterbank op.' : 'Echt getild, uit Fitness: het zwaarste gewicht per oefening en hoe vaak.'}</p>`;
      const kn = zelf ? [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar Fitness', value: 'ga' }] : [{ label: 'Sluiten', value: null, kind: 'q' }];
      U.sheet('🏋️ Halterbank · ' + naam, html, kn).done.then(r => { if (r.value === 'ga') { verlaat(); location.href = '../fitness/index.html'; } });
    }
    return { bankBlad, schaakBlad };
  };
})(window);
