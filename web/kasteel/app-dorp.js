/* W2 Apps — Royal Lounge Castle: het dorp op de pagina (straten, dorpsbord, je huis veranderen, paard en wagen).
   Rekenregels in dorp.js, tekenen in teken-dorp.js. window.W2KasteelDorpApp(d) → { zaalOpts, straatVan, resolve, … }. */
(function (root) {
  'use strict';
  const stil = (e, waar) => { if (root.W2 && root.W2.stil) root.W2.stil(e, waar); };

  root.W2KasteelDorpApp = function (d) {
    const { $, S, W, N, T, U, ik, esc, toast, isOnline, naamVan, gaNaar, laadAlles, regelsMelding, isVriend } = d;
    const D = root.W2KasteelDorp, DT = root.W2KasteelDorpTeken;

    // ---------------- wie woont waar
    /** Iedereen die ooit een kamer had of in het kasteel was; jij en de mooiste kamers eerst (dat bepaalt alleen de eerste uitgifte). */
    function bewoners() {
      const k = (S.alles && S.alles.kamers) || {}, n = p => Object.keys((k[p] || {}).m || {}).length;
      return [...new Set([ik.id, ...Object.keys(k), ...Object.keys(S.online)])].filter(p => /^[a-z0-9]{16}$/.test(p)).sort((a, b) => n(b) - n(a) || (a < b ? -1 : 1));
    }
    const bekend = {};   // vergeven nummers die deze telefoon al zag (een vergeven nummer verandert nooit)
    const nrs = () => D.nummers(Object.assign({}, S.alles && S.alles.huisnr, bekend), bewoners());
    const namen = () => (S.alles && S.alles.straat) || {};
    const straatNaam = n => D.naamVanStraat(n, namen());
    const straatVan = pid => { const nr = nrs().van[pid]; return nr ? D.straatVan(nr) : 1; };
    const naam = pid => { const n = naamVan(pid); if (n !== 'Iemand') return n; const k = ((S.alles && S.alles.kamers) || {})[pid] || {}; return k.n ? W.kamerNaam(k) : 'Onbekende buur'; };
    const thuis = pid => isOnline(S.online[pid]) && S.online[pid].r === 'k-' + pid;
    const code = pid => { const h = ((S.alles && S.alles.huis) || {})[pid]; return h && D.codeOk(h.g) ? h.g : D.codeVan(pid); };
    const huizen = n => D.straatHuizen(nrs(), n).map(h => (h.p ? { p: h.p, naam: naam(h.p), g: code(h.p), ik: h.p === ik.id, thuis: thuis(h.p), vr: isVriend(h.p) } : {}));

    /** Nieuwe huisnummers vastleggen. Eerst kijken wat er nu echt vergeven is; is iemand anders toch net eerder, dan nog eens. */
    let bezig = false, straks = null;
    const nieuwe = () => nrs().nieuw.filter(([, p]) => S.online[p] || (S.alles.kamers || {})[p]).slice(0, 40);
    async function uitgeven() {
      if (bezig || !S.alles || !S.alles.huisnrOk || !nieuwe().length) return;
      bezig = true;
      for (let poging = 0; poging < 3; poging++) {
        try {
          Object.assign(bekend, (await N.lees('/kas/huisnr')) || {});
          for (const [nr, p] of nieuwe()) { await N.huisNr(nr, p); bekend['n' + nr] = p; }
          break;
        } catch (e) { stil(e, 'huisnummers'); }
      }
      bezig = false; bijwerken();
      if (nieuwe().length) { clearTimeout(straks); straks = setTimeout(uitgeven, 2000); }   // intussen kwam er iemand bij (vaak jij zelf)
    }

    // ---------------- straat bijwerken en de balk
    let sleutel = '';
    function bijwerken() {
      const n = D.straatId(S.zaalId); if (!n) return;
      const k = JSON.stringify([huizen(n), namen(), D.straten(nrs())]);
      if (k !== sleutel) { sleutel = k; S.zaal = d.Z(S.zaalId); T.vernieuw(S.zaal); }
      balk();
    }
    function balk() {
      const n = D.straatId(S.zaalId), kamer = String(S.zaalId || '').startsWith('k-'), el = $('dorpbalk');
      el.hidden = !n && !kamer || !!S.inricht;
      // alles staat bovenin: onderin lagen de knoppen over de huizen zodra de chat of de pijltjes open waren
      let midden = '';
      if (n) {
        $('zaaltekst').textContent = '🏘️ Het dorp';
        const m = Math.max(n, D.straten(nrs()));
        midden = `<button type="button" data-dorp="vorige" aria-label="Vorige straat"${n > 1 ? '' : ' disabled'}>‹</button><button type="button" class="nm" data-dorp="bord"><span><i>📋 </i>${esc(straatNaam(n))}</span><small>straat ${n} van ${m}</small></button><button type="button" data-dorp="volgende" aria-label="Volgende straat"${n < m ? '' : ' disabled'}>›</button>`;
      }
      el.innerHTML = midden + `<button type="button" class="kl" data-dorp="koets" aria-label="Naar het kasteel">🏰<small>Kasteel</small></button>${n || S.zaalId === 'k-' + ik.id ? '<button type="button" class="kl" data-dorp="huis" aria-label="Mijn huis veranderen">🎨<small>Mijn huis</small></button>' : ''}`;
    }
    const naarStraat = n => gaNaar('d-' + n, S.zaalId);
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-dorp]'); if (!b || b.disabled) return;
      const n = D.straatId(S.zaalId), wat = b.dataset.dorp;
      if (wat === 'vorige') naarStraat(n - 1);
      if (wat === 'volgende') naarStraat(n + 1);
      if (wat === 'bord') dorpBlad();
      if (wat === 'koets') koets('hal');
      if (wat === 'huis') huisBlad();
      if (wat === 'naam') naamBlad();
    });
    /** 'dorp' (of de oude Gastenvleugel) → jouw eigen straat. */
    async function resolve() { if (!S.alles) await laadAlles(); return 'd-' + straatVan(ik.id); }
    /** Naar de voordeur van iemand. */
    const naarHuis = pid => gaNaar('d-' + straatVan(pid), 'k-' + pid);

    // ---------------- paard en wagen
    let rijdt = false;
    function koets(doel) {
      if (rijdt) return; rijdt = true;
      const el = $('rit'), naarDorp = doel !== 'hal', stilstaan = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<div class="heuvels"></div><span class="van">${naarDorp ? '🏰' : '🏘️'}</span><span class="naar">${naarDorp ? '🏘️' : '🏰'}</span><img alt="" src="${root.W2KasteelTeken.voorbeeld('koets', 150)}"><b>${naarDorp ? 'Op naar het dorp!' : 'Op naar het kasteel!'}</b>`;
      el.hidden = false;
      let klaar = false;
      const eind = () => { if (klaar) return; klaar = true; el.onclick = null; Promise.resolve(gaNaar(doel, 'koets')).catch(e => stil(e, 'koets')).finally(() => { el.hidden = true; rijdt = false; }); };
      el.onclick = eind;
      setTimeout(eind, stilstaan ? 0 : 1500);
    }

    // ---------------- dorpsbord: iedereen op naam, met zoeken
    function dorpBlad() {
      const w = nrs(), l = Object.entries(w.wie).map(([nr, p]) => ({ nr: +nr, p, n: naam(p) })).sort((a, b) => (b.p === ik.id) - (a.p === ik.id) || a.n.localeCompare(b.n, 'nl'));
      const rij = x => `<div class="rij2 ${x.p === ik.id ? 'ik' : ''}" data-n="${esc(x.n.toLowerCase())}"><div class="huisnr">${x.nr}</div><div class="t"><b>${isVriend(x.p) ? '⭐ ' : ''}${esc(x.n)}${x.p === ik.id ? ' (jij)' : ''}</b><small>${esc(straatNaam(D.straatVan(x.nr)))} ${x.nr}${thuis(x.p) ? ' · 🟢 thuis' : isOnline(S.online[x.p]) ? ' · in het kasteel of dorp' : ''}</small></div><button class="btn q" data-h="${x.p}" type="button">Ga</button></div>`;
      const html = `<input class="in" id="dorpzoek" type="search" placeholder="Zoek een naam…" autocomplete="off" aria-label="Zoek een naam">${naamKnop()}<div class="lijst">${l.map(rij).join('')}</div><p class="muted small" id="dorpleeg" hidden>Niemand gevonden met die naam.</p><p class="muted small" style="margin:0">Je krijgt een vast huisnummer. Komt er iemand bij, dan krijgt die de eerstvolgende vrije kavel.</p>`;
      const b = U.sheet(`🏘️ Het dorp · ${l.length} ${l.length === 1 ? 'bewoner' : 'bewoners'}`, html, [{ label: 'Sluiten', value: null, kind: 'q' }]);
      const zoek = b.el.querySelector('#dorpzoek');
      zoek.addEventListener('input', () => { const q = zoek.value.trim().toLowerCase(); let n = 0; b.el.querySelectorAll('[data-n]').forEach(r => { const ok = r.dataset.n.includes(q); r.hidden = !ok; r.style.display = ok ? '' : 'none'; n += ok; }); b.el.querySelector('#dorpleeg').hidden = n > 0; });
      b.el.addEventListener('click', e => { if (e.target.closest('[data-straatnaam]')) { b.close(); setTimeout(naamBlad, 230); return; } const k = e.target.closest('button[data-h]'); if (k) { b.close(); naarHuis(k.dataset.h); } });
    }

    // ---------------- de naam van je straat: wie er woont, mag hem veranderen
    /** Knop in het dorpsbord: de naam van je eigen straat. */
    const naamKnop = () => { const nr = nrs().van[ik.id]; return nr ? `<button type="button" class="btn q" data-straatnaam>✏️ Naam van jouw straat veranderen (${esc(straatNaam(D.straatVan(nr)))})</button>` : ''; };
    function naamBlad() {
      const nr = nrs().van[ik.id]; if (!nr) return null;
      const n = D.straatVan(nr), nu = namen()['d-' + n], vast = D.straatNaam(n);
      const b = U.sheet('✏️ Jouw straat', `<label class="f">Hoe heet jullie straat?<input class="in" name="n" maxlength="24" value="${esc(straatNaam(n))}" autocomplete="off"></label><p class="muted small" style="margin:0">Iedereen die in deze straat woont, mag de naam veranderen, en iedereen in het kasteel ziet hem.${nu && nu.p ? ` De naam van nu is van ${esc(naam(nu.p))}.` : ''} Leeg laten geeft weer ${esc(vast)}.</p>`,
        [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Ophangen', value: 'ok' }]);
      b.done.then(async r => {
        if (!r || r.value !== 'ok') return;
        const ruw = String((r.form || {}).n || '').trim(), nieuw = ruw ? D.schoneNaam(ruw) : vast;
        if (!nieuw) { toast('Kies een naam van minstens 2 letters.'); return; }
        if (nieuw === straatNaam(n)) return;
        for (let i = 1; i <= D.straten(nrs()); i++) if (i !== n && straatNaam(i).toLowerCase() === nieuw.toLowerCase()) { toast('Er is al een straat die zo heet.'); return; }
        try { await N.straat(n, ik.id, nr, nieuw); if (S.alles) S.alles.straat = Object.assign({}, S.alles.straat, { ['d-' + n]: { n: nieuw, p: ik.id } }); toast('🪧 Het nieuwe straatbord hangt!'); bijwerken(); }
        catch (e) { if (e.regels) regelsMelding(); else toast('Opslaan lukt niet. Geen internet?'); }
      });
      return b;
    }

    // ---------------- je huis veranderen
    function huisBlad() {
      let c = code(ik.id), deel = 'vorm';
      const nr = nrs().van[ik.id], html = `<canvas id="huisvb" style="width:100%;height:230px;border-radius:16px;display:block" aria-label="Voorbeeld van je huis"></canvas><div class="tabs" id="huisdelen"></div><div class="huiskeus" id="huiskeus"></div><button type="button" class="btn q" data-dobbel>🎲 Verras me</button>`;
      const b = U.sheet(`🎨 Mijn huis${nr ? ' · ' + straatNaam(D.straatVan(nr)) + ' ' + nr : ''}`, html, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Zo wil ik het', value: 'ok' }]);
      const q = s => b.el.querySelector(s);
      const teken = () => {
        const h = D.huisLees(c), o = D.HUIS.find(x => x.k === deel);
        DT.voorbeeld(q('#huisvb'), c, true);
        q('#huisdelen').innerHTML = D.HUIS.map(x => `<button type="button" data-deel="${x.k}" aria-pressed="${x.k === deel}">${esc(x.naam)}</button>`).join('');
        q('#huiskeus').innerHTML = o.l.map(([n, kl], i) => `<button type="button" data-kies="${i}" aria-pressed="${h[deel] === i}">${typeof kl === 'string' && kl ? `<i style="background:${kl}"></i>` : ''}${esc(n)}</button>`).join('');
      };
      b.el.addEventListener('click', e => {
        const x = e.target.closest('[data-deel]'), y = e.target.closest('[data-kies]'), z = e.target.closest('[data-dobbel]');
        if (x) { deel = x.dataset.deel; teken(); }
        if (y) { c = D.zetKeuze(c, deel, +y.dataset.kies); teken(); }
        if (z) { c = D.willekeurig(); teken(); }
      });
      requestAnimationFrame(teken);
      b.done.then(async r => {
        if (!r || r.value !== 'ok') return;
        try { await N.huis(ik.id, c); if (S.alles) { S.alles.huis = Object.assign({}, S.alles.huis, { [ik.id]: { g: c } }); } toast('🏠 Je huis is verbouwd!'); bijwerken(); }
        catch (e) { if (e.regels) regelsMelding(); else toast('Opslaan lukt niet. Geen internet?'); }
      });
      return b;
    }

    // chat open, pijltjes aan of de telefoon gedraaid: de straat past zich aan de ruimte aan die overblijft
    if (root.ResizeObserver) { const o = new root.ResizeObserver(() => { if (D.straatId(S.zaalId)) T.pasStraat(); }); o.observe($('onder')); o.observe($('dorpbalk')); }

    /** De straten hiernaast, voor de borden op de dwarsstraat. */
    const buren = (z, n) => { if (n > 1) z.vorige = { n: n - 1, naam: straatNaam(n - 1) }; if (n < D.straten(nrs())) z.volgende = { n: n + 1, naam: straatNaam(n + 1) }; return z; };
    return { buren, straatNaam, naamBlad, huizen, straatVan, resolve, naarHuis, koets, dorpBlad, huisBlad, bijwerken, balk, uitgeven, nrs };
  };
})(window);
