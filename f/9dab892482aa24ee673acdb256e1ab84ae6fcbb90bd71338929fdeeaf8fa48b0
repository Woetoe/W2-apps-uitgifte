/* W2 Apps — gedeelde kern van de Wijnkelder en de Drankkast (pakket 14 dec, voorstel 5).

   De Drankkast begon als kopie van de Wijnkelder; wat in beide precies hetzelfde werkt, staat nu hier,
   zodat een verbetering maar één keer gemaakt hoeft te worden. Wat verschilt (factoren, smaakprofiel,
   teksten, het veld waarmee een beoordeling bij een fles hoort) gaat als optie mee.

   W2Kelder.vandaag(), W2Kelder.kopie(o)
   W2Kelder.samen({ veld, data }) → { ik, mijnNaam, naamVan, verhuisIk }
   W2Kelder.beoordeel(fles, { Wn, veld, data, ik, mijnNaam, profiel, bijLabel, bijVoorbeeld, vertelVoorbeeld, ding, doe, bewaar, wacht })

   Laden ná w2ui.js (gebruikt UI.esc, $, icon, sheet, confirm, toast en UI.spraak). */
(function (root) {
  'use strict';
  const vandaag = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const kopie = o => JSON.parse(JSON.stringify(o));

  /** Wie ben ik in Samen (per persoon een eigen beoordeling). veld = 'wijn' of 'drank'; data() = de gegevens van de pagina. */
  function samen(opt) {
    const S = () => root.Samen && root.Samen.cfg ? root.Samen : null;
    const ik = () => (S() && root.Samen.cfg.me && root.Samen.cfg.me.id) || 'ik';
    const mijnNaam = () => (S() && root.Samen.cfg.me && root.Samen.cfg.me.naam) || 'Ik';
    function naamVan(b) {
      if (b.wie === ik()) return 'Jij';
      const l = S() && root.Samen.data.leden && root.Samen.data.leden[b.wie];
      return (l && l.naam) || b.naam || 'Iemand';
    }
    /** Beoordelingen van vóór Samen (wie = 'ik') horen bij jou zodra je gekoppeld bent. */
    function verhuisIk() {
      if (ik() === 'ik') return false;
      const data = opt.data(), V = opt.veld;
      let n = 0;
      data.beoord.forEach(b => { if (b.wie === 'ik' && !data.beoord.some(x => x[V] === b[V] && x.wie === ik())) { b.wie = ik(); b.naam = mijnNaam(); n++; } });
      data.beoord = data.beoord.filter(b => b.wie !== 'ik');
      return n > 0;
    }
    return { ik, mijnNaam, naamVan, verhuisIk };
  }

  /** Beoordelen-blad: sterren per factor, eindoordeel, smaakprofiel, aroma's, weer kopen, notitie en datum. */
    async function beoordeel(w, o) {
    const { esc, $, icon, sheet, confirm, toast } = root.UI;
    const Wn = o.Wn, VELD = o.veld, ik = o.ik, mijnNaam = o.mijnNaam;
    const oud = o.data().beoord.find(b => b[VELD] === w.id && b.wie === ik());
    const st = oud ? kopie(oud) : { f: {}, p: {}, aromas: [], eind: null, opnieuw: '', bij: '', notitie: '', datum: vandaag() };
    st.f = st.f || {}; st.p = st.p || {}; st.aromas = st.aromas || [];
    const mic = !!(UI.spraak && UI.spraak.kan()), ok = Wn.ai.klaar();
    const sterRij = (naam, v) => `<div class="str" data-ster="${naam}">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-i="${i}" class="${v >= i ? 'on' : v >= i - .5 ? 'half' : ''}">★</button>`).join('')}</div>`;
    const html = () => {
      const ber = Wn.berekend(st.f), tot = st.eind != null ? st.eind : ber;
      return `
        ${ok ? `<div class="btns" style="margin-bottom:6px">${mic ? `<button class="btn q" type="button" data-x="mic">🎤 Vertel wat je proeft</button>` : ''}<button class="btn q" type="button" data-x="notitie">✨ Uit notitie invullen</button></div>` : ''}
        ${Wn.FACTOREN.map(f => `<div class="fr"><div class="t"><b>${f.naam}</b><span>${f.vraag}</span></div>${sterRij(f.id, st.f[f.id] || 0)}</div>`).join('')}
        <div class="tot"><span class="groot">${tot != null ? '★ ' + Wn.komma(tot) : '–'}</span><div class="grow">${tot != null ? `≈ ${Wn.punten(tot)} punten (100-puntsschaal)<br>` : ''}${st.eind != null ? `Eigen eindoordeel${ber != null ? ` (berekend: ${Wn.komma(ber)})` : ''} · <button class="lnk" type="button" data-x="bereken" style="padding:0">berekenen</button>` : 'Berekend uit de factoren'}</div></div>
        <div class="fr"><div class="t"><b>Eindoordeel</b><span>Zelf kiezen, als je gevoel anders zegt</span></div>${sterRij('eind', st.eind || 0)}</div>
        <div class="sub2">Smaakprofiel</div>
        ${o.profiel(w, st.p).map(x => `<div class="fr"><div class="t"><b>${x.naam}</b><span>${x.l} – ${x.r}</span></div><div class="pk" data-prof="${esc(x.id)}">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-i="${i}" class="${st.p[x.id] === i ? 'on' : ''}">${i === 1 ? x.l : i === 5 ? x.r : i}</button>`).join('')}</div></div>`).join('')}
        <div class="sub2">Wat proef en ruik je?</div>
        <div class="chips" id="ar">${Wn.AROMAS.map(([k, t]) => `<button type="button" class="chip${st.aromas.includes(k) ? ' on' : ''}" data-ar="${k}">${t}</button>`).join('')}</div>
        <div class="sub2">Weer kopen?</div>
        <div class="seg k">${Object.entries({ ja: 'Ja', misschien: 'Misschien', nee: 'Nee' }).map(([k, t]) => `<button type="button" data-op="${k}" class="${st.opnieuw === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="f">${esc(o.bijLabel)}<input class="in" name="bij" value="${esc(st.bij || '')}" placeholder="${esc(o.bijVoorbeeld)}"></label>
        <label class="f">Notitie<textarea class="in" name="notitie" rows="3" placeholder="Wat viel je op?">${esc(st.notitie || '')}</textarea></label>
        <label class="f">Datum<input class="in" name="datum" type="date" value="${esc(st.datum || vandaag())}"></label>`;
    };
    const s = sheet(w.naam ? 'Beoordelen: ' + w.naam : 'Beoordelen', html(), [{ label: 'Annuleren', value: null, kind: 'q' }].concat(oud ? [{ label: icon('trash'), value: 'del', kind: 'danger' }] : []).concat([{ label: 'Bewaren', value: 'ok' }]));
    const body = $('.body', s.el);
    const velden = () => { ['bij', 'notitie', 'datum'].forEach(n => { const i = $(`[name=${n}]`, body); if (i) st[n] = i.value; }); };
    const teken = () => { const y = body.scrollTop; velden(); body.innerHTML = html(); body.scrollTop = y; };
    async function viaClaude(tekst) {
      if (!tekst || !tekst.trim()) return toast('Er is nog niets om in te vullen.');
      const v = o.wacht('Claude vult het in…', '«' + tekst.slice(0, 160) + '»');
      let res;
      try { res = await Wn.ai.proef(tekst, w); } catch (e) { if (!v.weg) { v.close('fout'); toast(e.message || String(e), 5000); } return; }
      if (v.weg) return;
      v.close();
      Object.assign(st.f, res.f); Object.assign(st.p, res.p);
      if (res.eind != null) st.eind = res.eind;
      st.aromas = [...new Set(st.aromas.concat(res.aromas))];
      if (res.opnieuw) st.opnieuw = res.opnieuw;
      if (res.bij && !st.bij) st.bij = res.bij;
      if (res.notitie) st.notitie = res.notitie;
      body.innerHTML = html();
      toast('Ingevuld. Kijk het even na.');
    }
    body.addEventListener('click', async e => {
      const x = e.target.closest('[data-x]');
      if (x) {
        velden();
        if (x.dataset.x === 'bereken') { st.eind = null; return teken(); }
        if (x.dataset.x === 'notitie') return viaClaude(st.notitie);
        if (x.dataset.x === 'mic') {
          const r = await UI.spraak.luister(o.vertelVoorbeeld);
          if (r && r.ok && r.tekst) return viaClaude(r.tekst);
          if (r && r.fout && r.fout !== 'geannuleerd') toast(r.fout);
          return;
        }
      }
      const ster = e.target.closest('[data-ster] [data-i]');
      if (ster) {
        const naam = ster.parentElement.dataset.ster, i = +ster.dataset.i, nu = naam === 'eind' ? st.eind : st.f[naam];
        // Nog eens op dezelfde ster = halve ster minder; op de halve = weg
        const v = nu === i ? i - .5 : nu === i - .5 ? null : i;
        if (naam === 'eind') st.eind = v; else if (v == null) delete st.f[naam]; else st.f[naam] = v;
        return teken();
      }
      const pk = e.target.closest('[data-prof] [data-i]');
      if (pk) { const id = pk.parentElement.dataset.prof, i = +pk.dataset.i; if (st.p[id] === i) delete st.p[id]; else st.p[id] = i; return teken(); }
      const ar = e.target.closest('[data-ar]');
      if (ar) { const k = ar.dataset.ar; st.aromas = st.aromas.includes(k) ? st.aromas.filter(a => a !== k) : st.aromas.concat(k); ar.classList.toggle('on'); return; }
      const op = e.target.closest('[data-op]');
      if (op) { st.opnieuw = st.opnieuw === op.dataset.op ? '' : op.dataset.op; return teken(); }
    });
    const r = await s.done;
    if (r.value === 'del') {
      if (!(await confirm('Je beoordeling van deze ' + o.ding + ' weghalen?', 'Weghalen', true))) return beoordeel(w, o);
      o.data().beoord = o.data().beoord.filter(b => b !== oud);
      return o.bewaar();
    }
    if (r.value !== 'ok') return;
    Object.assign(st, { bij: r.form.bij.trim().slice(0, 80), notitie: r.form.notitie.trim().slice(0, 600), datum: r.form.datum || vandaag() });
    if (Wn.score(st) == null && !st.notitie) return toast('Geef minstens één ster of schrijf een notitie.');
    const b = Object.assign(st, { [VELD]: w.id, wie: ik(), naam: mijnNaam(), t: Date.now() });
    o.data().beoord = o.data().beoord.filter(x => !(x[VELD] === w.id && x.wie === ik())).concat(b);
    if (w.wil) w.wil = false;   // geproefd = niet meer op de verlanglijst
    o.bewaar();
    const s2 = Wn.score(b);
    if (s2 != null) toast(`★ ${Wn.komma(s2)} · ≈ ${Wn.punten(s2)} punten`);
    window.W2Doe && W2Doe.verdien(o.doe, w.id);
  }

  root.W2Kelder = { vandaag, kopie, samen, beoordeel };
})(typeof window !== 'undefined' ? window : globalThis);
