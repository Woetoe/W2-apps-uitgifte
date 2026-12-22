/* W2 Apps — gedeelde kern van de Wijnkelder en de Drankkast (pakket 14 dec, voorstel 5).

   De Drankkast begon als kopie van de Wijnkelder; wat in beide precies hetzelfde werkt, staat nu hier,
   zodat een verbetering maar één keer gemaakt hoeft te worden. Wat verschilt (factoren, smaakprofiel,
   teksten, het veld waarmee een beoordeling bij een fles hoort) gaat als optie mee.

   W2Kelder.vandaag(), W2Kelder.kopie(o)
   W2Kelder.samen({ veld, data }) → { ik, mijnNaam, naamVan, verhuisIk }
   W2Kelder.pickFoto(camera), W2Kelder.wacht(tekst, sub, img)
   W2Kelder.deelConfig(o), W2Kelder.instellingen(titel, intro, o), W2Kelder.knoppen(o), W2Kelder.klikFles(e, w, KNOP)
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
    const { $, icon, sheet } = root.UI;
    const oud = o.data().beoord.find(b => b[o.veld] === w.id && b.wie === o.ik());
    const st = beginStand(oud);
    const opties = { mic: !!(UI.spraak && UI.spraak.kan()), ok: o.Wn.ai.klaar() };
    const html = () => beoordeelHtml(w, o, st, opties);
    const s = sheet(w.naam ? 'Beoordelen: ' + w.naam : 'Beoordelen', html(), [{ label: 'Annuleren', value: null, kind: 'q' }].concat(oud ? [{ label: icon('trash'), value: 'del', kind: 'danger' }] : []).concat([{ label: 'Bewaren', value: 'ok' }]));
    const body = $('.body', s.el);
    const blad = { w, o, st, body, html };
    body.addEventListener('click', e => klikBeoordeel(e, blad));
    const r = await s.done;
    if (r.value === 'del') return beoordelingWeg(w, o, oud);
    if (r.value === 'ok') bewaarBeoordeling(w, o, st, r.form);
  }
  /** Begin van het blad: je eigen beoordeling, of een lege. */
  function beginStand(oud) {
    const st = oud ? kopie(oud) : { f: {}, p: {}, aromas: [], eind: null, opnieuw: '', bij: '', notitie: '', datum: vandaag() };
    st.f = st.f || {}; st.p = st.p || {}; st.aromas = st.aromas || [];
    return st;
  }
  const sterRij = (naam, v) => `<div class="str" data-ster="${naam}">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-i="${i}" class="${v >= i ? 'on' : v >= i - .5 ? 'half' : ''}">★</button>`).join('')}</div>`;
  /** Knoppen bovenaan om Claude het blad te laten invullen (alleen als Claude aan staat). */
  function claudeKnoppen(opties) {
    if (!opties.ok) return '';
    return `<div class="btns" style="margin-bottom:6px">${opties.mic ? `<button class="btn q" type="button" data-x="mic">🎤 Vertel wat je proeft</button>` : ''}<button class="btn q" type="button" data-x="notitie">✨ Uit notitie invullen</button></div>`;
  }
  /** Het totaal: eigen eindoordeel of berekend uit de factoren, met de 100-puntsschaal. */
  function totaalHtml(Wn, st) {
    const ber = Wn.berekend(st.f), tot = st.eind != null ? st.eind : ber;
    const uitleg = st.eind != null ? `Eigen eindoordeel${ber != null ? ` (berekend: ${Wn.komma(ber)})` : ''} · <button class="lnk" type="button" data-x="bereken" style="padding:0">berekenen</button>` : 'Berekend uit de factoren';
    return `<div class="tot"><span class="groot">${tot != null ? '★ ' + Wn.komma(tot) : '–'}</span><div class="grow">${tot != null ? `≈ ${Wn.punten(tot)} punten (100-puntsschaal)<br>` : ''}${uitleg}</div></div>`;
  }
  const profielKnop = (x, st, i) => `<button type="button" data-i="${i}" class="${st.p[x.id] === i ? 'on' : ''}">${i === 1 ? x.l : i === 5 ? x.r : i}</button>`;
  function beoordeelHtml(w, o, st, opties) {
    const { esc } = root.UI, Wn = o.Wn;
    return `
        ${claudeKnoppen(opties)}
        ${Wn.FACTOREN.map(f => `<div class="fr"><div class="t"><b>${f.naam}</b><span>${f.vraag}</span></div>${sterRij(f.id, st.f[f.id] || 0)}</div>`).join('')}
        ${totaalHtml(Wn, st)}
        <div class="fr"><div class="t"><b>Eindoordeel</b><span>Zelf kiezen, als je gevoel anders zegt</span></div>${sterRij('eind', st.eind || 0)}</div>
        <div class="sub2">Smaakprofiel</div>
        ${o.profiel(w, st.p).map(x => `<div class="fr"><div class="t"><b>${x.naam}</b><span>${x.l} – ${x.r}</span></div><div class="pk" data-prof="${esc(x.id)}">${[1, 2, 3, 4, 5].map(i => profielKnop(x, st, i)).join('')}</div></div>`).join('')}
        <div class="sub2">Wat proef en ruik je?</div>
        <div class="chips" id="ar">${Wn.AROMAS.map(([k, t]) => `<button type="button" class="chip${st.aromas.includes(k) ? ' on' : ''}" data-ar="${k}">${t}</button>`).join('')}</div>
        <div class="sub2">Weer kopen?</div>
        <div class="seg k">${Object.entries({ ja: 'Ja', misschien: 'Misschien', nee: 'Nee' }).map(([k, t]) => `<button type="button" data-op="${k}" class="${st.opnieuw === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="f">${esc(o.bijLabel)}<input class="in" name="bij" value="${esc(st.bij || '')}" placeholder="${esc(o.bijVoorbeeld)}"></label>
        <label class="f">Notitie<textarea class="in" name="notitie" rows="3" placeholder="Wat viel je op?">${esc(st.notitie || '')}</textarea></label>
        <label class="f">Datum<input class="in" name="datum" type="date" value="${esc(st.datum || vandaag())}"></label>`;
  }
  /** Wat er in de tekstvakken staat bewaren voordat het blad opnieuw getekend wordt. */
  function leesVelden(blad) {
    ['bij', 'notitie', 'datum'].forEach(n => { const i = root.UI.$(`[name=${n}]`, blad.body); if (i) blad.st[n] = i.value; });
  }
  function tekenBlad(blad) {
    const y = blad.body.scrollTop; leesVelden(blad); blad.body.innerHTML = blad.html(); blad.body.scrollTop = y;
  }
  /** Wat Claude uit de proefnotitie haalde in het blad zetten (bestaande tekst bij "gedronken bij" blijft staan). */
  function neemProef(st, res) {
    Object.assign(st.f, res.f); Object.assign(st.p, res.p);
    if (res.eind != null) st.eind = res.eind;
    st.aromas = [...new Set(st.aromas.concat(res.aromas))];
    if (res.opnieuw) st.opnieuw = res.opnieuw;
    if (res.bij && !st.bij) st.bij = res.bij;
    if (res.notitie) st.notitie = res.notitie;
  }
  async function proefViaClaude(tekst, blad) {
    const { toast } = root.UI;
    if (!tekst || !tekst.trim()) return toast('Er is nog niets om in te vullen.');
    const v = blad.o.wacht('Claude vult het in…', '«' + tekst.slice(0, 160) + '»');
    let res;
    try { res = await blad.o.Wn.ai.proef(tekst, blad.w); } catch (e) { if (!v.weg) { v.close('fout'); toast(e.message || String(e), 5000); } return; }
    if (v.weg) return;
    v.close();
    neemProef(blad.st, res);
    blad.body.innerHTML = blad.html();
    toast('Ingevuld. Kijk het even na.');
  }
  /** Knoppen bovenin het blad: berekenen, uit notitie invullen, inspreken. */
  async function klikX(x, blad) {
    leesVelden(blad);
    if (x.dataset.x === 'bereken') { blad.st.eind = null; return tekenBlad(blad); }
    if (x.dataset.x === 'notitie') return proefViaClaude(blad.st.notitie, blad);
    if (x.dataset.x !== 'mic') return;
    const r = await UI.spraak.luister(blad.o.vertelVoorbeeld);
    if (r && r.ok && r.tekst) return proefViaClaude(r.tekst, blad);
    if (r && r.fout && r.fout !== 'geannuleerd') root.UI.toast(r.fout);
  }
  /** Tik op een ster: nog eens op dezelfde ster = halve ster minder; op de halve = weg. */
  function klikSter(ster, st) {
    const naam = ster.parentElement.dataset.ster, i = +ster.dataset.i, nu = naam === 'eind' ? st.eind : st.f[naam];
    const v = nu === i ? i - .5 : nu === i - .5 ? null : i;
    if (naam === 'eind') st.eind = v; else if (v == null) delete st.f[naam]; else st.f[naam] = v;
  }
  async function klikBeoordeel(e, blad) {
    const st = blad.st, x = e.target.closest('[data-x]');
    if (x) return klikX(x, blad);
    const ster = e.target.closest('[data-ster] [data-i]');
    if (ster) { klikSter(ster, st); return tekenBlad(blad); }
    const pk = e.target.closest('[data-prof] [data-i]');
    if (pk) { const id = pk.parentElement.dataset.prof, i = +pk.dataset.i; if (st.p[id] === i) delete st.p[id]; else st.p[id] = i; return tekenBlad(blad); }
    const ar = e.target.closest('[data-ar]');
    if (ar) { const k = ar.dataset.ar; st.aromas = st.aromas.includes(k) ? st.aromas.filter(a => a !== k) : st.aromas.concat(k); ar.classList.toggle('on'); return; }
    const op = e.target.closest('[data-op]');
    if (op) { st.opnieuw = st.opnieuw === op.dataset.op ? '' : op.dataset.op; return tekenBlad(blad); }
  }
  async function beoordelingWeg(w, o, oud) {
    if (!(await root.UI.confirm('Je beoordeling van deze ' + o.ding + ' weghalen?', 'Weghalen', true))) return beoordeel(w, o);
    o.data().beoord = o.data().beoord.filter(b => b !== oud);
    return o.bewaar();
  }
  function bewaarBeoordeling(w, o, st, form) {
    const { toast } = root.UI, Wn = o.Wn, VELD = o.veld, ik = o.ik;
    Object.assign(st, { bij: form.bij.trim().slice(0, 80), notitie: form.notitie.trim().slice(0, 600), datum: form.datum || vandaag() });
    if (Wn.score(st) == null && !st.notitie) return toast('Geef minstens één ster of schrijf een notitie.');
    const b = Object.assign(st, { [VELD]: w.id, wie: ik(), naam: o.mijnNaam(), t: Date.now() });
    o.data().beoord = o.data().beoord.filter(x => !(x[VELD] === w.id && x.wie === ik())).concat(b);
    if (w.wil) w.wil = false;   // geproefd = niet meer op de verlanglijst
    o.bewaar();
    const s2 = Wn.score(b);
    if (s2 != null) toast(`★ ${Wn.komma(s2)} · ≈ ${Wn.punten(s2)} punten`);
    if (window.W2Doe) W2Doe.verdien(o.doe, w.id);
  }

  // ---------------------------------------------------------------- foto en wachten
  /** Foto uit de galerij of van de camera: { groot (voor Claude), klein (voor in de app) } of null. */
  function pickFoto(camera) {
    const { $, toast } = root.UI;
    return new Promise(res => {
      const inp = $('#file');
      inp.value = '';
      if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
      inp.onchange = async () => {
        const f = inp.files[0];
        if (!f) return res(null);
        try {
          const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(f));
          const maak = (max, kw) => {
            const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
            c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
            const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
            return c.toDataURL('image/jpeg', kw);
          };
          // Claude kijkt naar hooguit ± 1568 pixels; voor in de app is 720 genoeg (± 60 kB, gaat mee met Samen).
          res({ groot: maak(1568, .85), klein: maak(720, .72) });
        } catch (e) { toast('Deze foto kon niet gelezen worden.'); res(null); }
      };
      inp.click();
    });
  }
  /** Wachtblad terwijl Claude bezig is. Geeft {close(), weg (true als de gebruiker op Stoppen tikte)} */
  function wacht(tekst, sub, img) {
    const { esc, sheet } = root.UI;
    const w = sheet(null, `<div class="wacht">${img ? `<img src="${esc(img)}" alt="">` : ''}<div class="spin"></div><div><b>${esc(tekst)}</b>${sub ? `<div class="muted small">${esc(sub)}</div>` : ''}</div></div>`, [{ label: 'Stoppen', value: null, kind: 'q' }]);
    let weg = false; w.done.then(() => { weg = true; });
    return { close: v => w.close(v || 'ok'), get weg() { return weg; } };
  }

  /** Delen via Samen (W2Deel.koppel): flessen als "w:<id>", beoordelingen als "b:<fles>:<wie>" (los, zodat twee mensen
      tegelijk kunnen beoordelen). o = { kind, lijst ('wijnen'|'dranken'), veld ('wijn'|'drank'), fotoId ('wn-'|'dr-'), data(), fotos, na(), hydrate() } */
  function deelConfig(o) {
    const L = o.lijst, V = o.veld;
    return {
      kind: o.kind,
      lees: async () => Object.fromEntries([
        ...o.data()[L].map(w => ['w:' + w.id, w]),
        ...o.data().beoord.map(b => ['b:' + b[V] + ':' + b.wie, b])
      ]),
      schrijf: async (map, changed) => {
        const data = o.data();
        const oud = new Map(data[L].map(w => [w.id, w]));
        data[L] = Object.entries(map).filter(([k, v]) => k.startsWith('w:') && v).map(([k, v]) => Object.assign(kopie(v), { id: k.slice(2) }));
        data.beoord = Object.entries(map).filter(([k, v]) => k.startsWith('b:') && v).map(([, v]) => kopie(v));
        for (const k of changed) {
          if (!k.startsWith('w:')) continue;
          const w = oud.get(k.slice(2)), n = map[k];
          if (w && w.foto && (!n || n.foto !== w.foto)) o.fotos.del(w.foto).catch(() => {});
        }
        o.na();
      },
      bestanden: x => x && x.foto && !x[V] ? [{ id: o.fotoId + x.foto, naam: x.naam, mime: 'image/jpeg', get: async () => (await o.fotos.get(x.foto)) || '', put: v => o.fotos.put(x.foto, v) }] : [],
      bestandBinnen: () => o.hydrate()
    };
  }

  /** Blad onder het tandwieltje: wat je ziet, wat Claude kost, en Claude instellen. */
  async function instellingen(titel, intro, o) {
    const r = await root.UI.sheet(titel, `${intro}<div class="muted small">Je beoordeling is van jou; met Samen zie je ook die van de anderen. Foto's en opgezochte informatie worden gedeeld.</div>
    <div class="muted small">Claude: etiket lezen ± 1 cent, opzoeken op internet ± 5 cent (telt als één of twee vragen van je daglimiet).</div>`,
    [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Claude instellen', value: 'ai' }]).done;
    if (r.value === 'ai') { await o.Wn.ai.instellen(o.aiTekst); o.render(); }
  }

  /** Knoppen (data-a) die in de Wijnkelder en de Drankkast hetzelfde doen. Geeft [waarde] terug om te stoppen.
      o = { Wn, aiTekst, render, viaFoto, viaNaam, beoordeel, zoekOp, tel, bewaar, bewerk, titel, S, data(), lijst, veld, fotos, sluit() } */
  function knoppen(o) {
    return {
      foto() { return [o.viaFoto()]; },
      naam() { return [o.viaNaam()]; },
      async claude() {
        if (await o.Wn.ai.instellen(o.aiTekst)) o.render();
        return [];
      },
      beoordeel({ w }) { return [o.beoordeel(w)]; },
      zoek({ w }) { return [o.zoekOp(w.id)]; },
      min({ w }) { return [o.tel(w, -1)]; },
      plus({ w }) { return [o.tel(w, 1)]; },
      wil({ w }) { w.wil = !w.wil; w.t = Date.now(); return [o.bewaar()]; },
      bewerk({ w }) { return [o.bewerk(w)]; },
      async weg({ w }) {
        if (!(await root.UI.confirm(`<b>${o.titel(w)}</b> verwijderen, met alle beoordelingen?${o.S() ? ' Ook bij de anderen in Samen.' : ''}`, 'Verwijderen', true))) return [];
        const data = o.data();
        data[o.lijst] = data[o.lijst].filter(x => x !== w);
        data.beoord = data.beoord.filter(b => b[o.veld] !== w.id);
        if (w.foto) o.fotos.del(w.foto).catch(() => {});
        o.sluit();
        return [o.bewaar()];
      }
    };
  }

  /** Klik op een opengeklapte fles: links naar ratings en bronnen, en anders de knop uit de tabel. */
  /** Link uit de ratings of bronnen openen. */
  function openUit(lijst, i) {
    const x = lijst[i];
    if (x && !root.W2.openLink(x.url)) root.UI.toast('Openen lukte niet.');
  }
  const knopVoor = (KNOP, act) => typeof act === 'string' && Object.prototype.hasOwnProperty.call(KNOP, act) ? KNOP[act] : null;
  async function klikFles(e, w, KNOP) {
    const u = e.target.closest('[data-url]');
    if (u && w) { openUit(w.info.ratings, +u.dataset.url); return undefined; }
    const br = e.target.closest('[data-bron]');
    if (br && w) { openUit(w.info.bronnen, +br.dataset.bron); return undefined; }
    const a = e.target.closest('[data-a]');
    const knop = a ? knopVoor(KNOP, a.dataset.a) : null;
    if (!knop) return undefined;
    let gevolg = knop({ w });
    if (gevolg instanceof Promise) gevolg = await gevolg;
    return gevolg ? gevolg[0] : undefined;
  }

  root.W2Kelder = { vandaag, kopie, samen, beoordeel, pickFoto, wacht, deelConfig, instellingen, knoppen, klikFles };
})(typeof window !== 'undefined' ? window : globalThis);
