// bier: Inzicht, per gerecht en per bier (uit pagina.js; wordt ervóór geladen).
/* global $, BB, BD, S, TESSA, data, ervId, esc, icon, ied, iedereen, instNu, iz, izSave, kennisNu, komma, meedoen, nu, save,
   smaakChips, stijlNaam, stuurIedereen, stuurOordeel, toast -- namen uit de andere scripts van deze pagina */
/* exported izOordeel, izZoekKnop, renderInzicht -- gebruikt door pagina.js */
function izGerecht(naam) {
  const auto = S.gerechtUitTekst(naam, BD.GERECHTEN), m = S.metGeleerd(data.geleerd, naam, auto, ied());
  return { naam, p: m.bron ? m.p : auto.p, sleutel: S.gerechtSleutel(naam), basis: m.basis || auto.gevonden[0] || '', zeker: auto.zeker };
}
function izScore(b, g) {
  return S.kies([{ naam: b.naam, stijl: b.stijl, profiel: b.profiel }], g.p, instNu(), 'restaurant', null, { ervaring: data.ervaring, gerecht: { sleutel: g.sleutel, basis: g.basis }, iedereen: ied() }).alle[0].s;
}
/** Wat anderen en Tessa van deze combinatie vonden. */
function izWie(bierNaam, g) {
  const nb = S.norm(bierNaam);
  const e = ((iedereen && iedereen.e) || []).filter(x => x.gerecht === g.sleutel && S.norm(x.bier) === nb);
  const t = Object.values(kennisNu.e || {}).find(x => x.gerecht === g.sleutel && S.norm(x.bier) === nb);
  const mijn = data.ervaring[ervId(bierNaam, g.sleutel)];
  return { plus: e.filter(x => x.oordeel > 0).length, min: e.filter(x => x.oordeel < 0).length, tessa: t ? t.oordeel : 0, mijn: mijn ? mijn.oordeel : 0 };
}
const izBieren = () => {
  const m = new Map();
  data.kast.forEach(k => { if (k.profiel) m.set(S.norm(k.naam), { naam: k.naam, stijl: k.stijl, profiel: k.profiel, bron: 'voorraad' }); });
  BD.BIEREN.forEach(b => { if (!m.has(S.norm(b.naam))) m.set(S.norm(b.naam), { naam: b.naam, stijl: b.stijl, profiel: S.bierP(BD.profielVan(b)), bron: b.tessa ? 'tessa' : 'lijst' }); });
  return [...m.values()];
};
function izRij(id, titel, sub, s, w) {
  const kl = s.ko.length ? 'l-ko' : 'l-' + s.label.id;
  const teken = (w.tessa ? (w.tessa > 0 ? ' ✔👍' : ' ✔👎') : '') + (w.plus || w.min ? ` 👥${w.plus ? w.plus + '👍' : ''}${w.min ? w.min + '👎' : ''}` : '') + (w.mijn ? (w.mijn > 0 ? ' · jij 👍' : ' · jij 👎') : '');
  return `<div class="iz-rij" data-iz="${esc(id)}"><div><b>${esc(titel)}</b><small>${esc(sub)}${esc(teken)}</small></div>
    <div class="bar"><i style="width:${s.totaal}%"></i></div><em class="${kl}">${s.totaal}</em></div>`;
}
/** Inzicht: wie er wat van vond (knock-outs, Tessa, anderen). */
function izWieTekst(s, w) {
  return `${s.ko.length ? '✗ ' + esc(s.ko.join(' · ')) + '<br>' : ''}${w.tessa ? `✔ ${TESSA} vindt dat het ${w.tessa > 0 ? 'past' : 'niet past'}. ` : ''}${w.plus || w.min ? `👥 Anderen: ${w.plus}× 👍, ${w.min}× 👎.` : 'Nog niemand anders gaf hier een oordeel over.'}`;
}
const izSmaken = p => S.SMAKEN.filter(x => p[x]).map(x => S.SMAAK[x].naam.toLowerCase() + ' ' + p[x]).join(', ');
const izAromas = p => (Object.keys(p.aroma || {}).length ? ' · ' + Object.keys(p.aroma).map(a => S.AROMA[a] ? S.AROMA[a].naam.toLowerCase() : a).join(', ') : '');
function izDetail(id, b, g, s, w) {
  if (iz.open !== id) return '';
  const p = b.profiel || {};
  return `<div class="iz-open">
    <div class="iz-wie">${izWieTekst(s, w)}</div>
    <div class="delen">${s.delen.map(d => `<span>${esc(d.naam)}</span><div class="bar"><i style="width:${d.max ? Math.round(d.punten / d.max * 100) : 0}%"></i></div><em>${komma(d.punten)}/${d.max}</em>`).join('')}</div>
    <details class="why"><summary>Waarom zo?</summary>${s.delen.map(d => `<h4>${esc(d.naam)}</h4><ul>${d.uitleg.map(u => `<li>${esc(u)}</li>`).join('')}</ul>`).join('')}</details>
    <div class="muted small" style="margin-top:6px"><b>${esc(b.naam)}</b>: ${komma(p.abv || 0)}% · body ${p.body} · koolzuur ${p.koolzuur} · ${izSmaken(p) || 'geen uitgesproken smaak'}${izAromas(p)}</div>
    <div class="muted small"><b>${esc(g.naam)}</b>: intensiteit ${g.p.i} · ${izSmaken(g.p)}</div>
    ${izDuim(b, g, w)}
  </div>`;
}
function izDuim(b, g, w) {
  return `<div class="iz-duim"><span>Ben je het eens? Past ${esc(b.naam)} bij ${esc(g.naam)}?</span>
      <button type="button" class="${w.mijn > 0 ? 'on' : ''}" data-izo="1" data-izb="${esc(b.naam)}" data-izs="${esc(b.stijl || '')}" data-izg="${esc(g.naam)}">👍</button>
      <button type="button" class="${w.mijn < 0 ? 'on' : ''}" data-izo="-1" data-izb="${esc(b.naam)}" data-izs="${esc(b.stijl || '')}" data-izg="${esc(g.naam)}">👎</button></div>`;
}
/** Inzicht per gerecht: welke biertypes en bekende bieren het best en het minst passen. */
function izPerGerecht() {
  if (!iz.gerecht && (nu.naam || nu.tekst)) iz.gerecht = nu.naam || nu.tekst;
  let h = `<div class="card"><div class="gq"><input class="in" id="iz-g" list="gerechten" placeholder="Kies of typ een gerecht" value="${esc(iz.gerecht)}" autocomplete="off" enterkeyhint="go"><button class="btn" type="button" data-izzoek="g">${icon('search')}</button></div>
      <div class="muted small" style="margin-top:8px">Zie welke bieren de app het best en het minst vindt passen, en waarom. Niet eens? Tik op een bier en geef 👍 of 👎; dat telt voor jou en gaat als voorstel naar ${TESSA}.</div></div>`;
  if (iz.gerecht) h += izGerechtLijsten(izGerecht(iz.gerecht));
  return h;
}
function izGerechtLijsten(g) {
  const stijlen = BD.STIJLEN.map(st => ({ b: { naam: st.naam, stijl: st.id, profiel: S.bierP(st.p) } })).map(x => Object.assign(x, { s: izScore(x.b, g), w: izWie(x.b.naam, g) })).sort((a, c) => c.s.totaal - a.s.totaal);
  const bieren = izBieren().map(b => ({ b })).map(x => Object.assign(x, { s: izScore(x.b, g), w: izWie(x.b.naam, g) })).sort((a, c) => c.s.totaal - a.s.totaal);
  const lijst = (xs, pre) => xs.map(x => { const id = pre + S.norm(x.b.naam); return izRij(id, x.b.naam, pre === 's:' ? (BD.STIJL[x.b.stijl] || {}).kort || '' : `${stijlNaam(x.b.stijl)} · ${komma(x.b.profiel.abv)}%`, x.s, x.w) + izDetail(id, x.b, g, x.s, x.w); }).join('');
  return `<div class="card"><b>${esc(g.naam)}</b><div class="prof">${smaakChips(g.p)}</div><div class="muted small" style="margin-top:6px">Intensiteit ${g.p.i} van 5${g.zeker ? '' : ' · niet herkend, profiel geschat'}</div></div>
        <h2>Biertypes die het best passen</h2><div class="card">${lijst(stijlen.slice(0, 8), 's:')}</div>
        <h2>Bekende bieren die het best passen</h2><div class="card">${lijst(bieren.slice(0, 8), 'b:')}</div>
        <h2>Past het minst</h2><div class="card">${lijst(stijlen.slice(-5).reverse(), 's:')}</div>`;
}
/** Inzicht per bier: het smaakprofiel en bij welke gerechten het best en het minst past. */
function izPerBier() {
  const bieren = izBieren();
  let h = `<div class="card"><div class="gq"><input class="in" id="iz-b" list="iz-bierlijst" placeholder="Kies of typ een bier of bierstijl" value="${esc(iz.bier)}" autocomplete="off" enterkeyhint="go"><button class="btn" type="button" data-izzoek="b">${icon('search')}</button></div>
      <datalist id="iz-bierlijst">${bieren.map(b => `<option value="${esc(b.naam)}">`).join('')}${BD.STIJLEN.map(st => `<option value="${esc(st.naam)}">`).join('')}</datalist>
      <div class="muted small" style="margin-top:8px">Zie het smaakprofiel van een bier en bij welke gerechten het volgens de app het best en het minst past.</div></div>`;
  if (iz.bier) h += izBierDeel(bieren);
  return h;
}
/** Het bier waar je naar zocht: uit de voorraad of de lijst, een stijl, of herkend uit wat je typte. */
function izVindBier(bieren) {
  let b = bieren.find(x => S.norm(x.naam) === S.norm(iz.bier));
  if (!b) { const st = BD.STIJLEN.find(x => S.norm(x.naam) === S.norm(iz.bier)); if (st) b = { naam: st.naam, stijl: st.id, profiel: S.bierP(st.p), bron: 'stijl' }; }
  if (!b) { const r = S.bierUitRegel(iz.bier, BD.BIEREN, BD.STIJLEN); if (r) b = { naam: iz.bier, stijl: r.stijl, profiel: r.profiel, bron: 'stijl' }; }
  return b;
}
function izBierDeel(bieren) {
  const b = izVindBier(bieren);
  if (!b) return `<div class="empty"><b>Dit bier ken ik niet</b>Typ een bierstijl erbij (bv. "IPA" of "tripel"), of zet het bier in je voorraad met een foto.</div>`;
  const p = b.profiel, t = BB.bierVanTessa(kennisNu, b);
  const gs = BD.GERECHTEN.map(gr => izGerecht(gr.naam)).map(g => ({ g, s: izScore(b, g), w: izWie(b.naam, g) })).sort((a, c) => c.s.totaal - a.s.totaal);
  const lijst = xs => xs.map(x => { const id = 'g:' + x.g.sleutel; return izRij(id, x.g.naam, `intensiteit ${x.g.p.i}`, x.s, x.w) + izDetail(id, b, x.g, x.s, x.w); }).join('');
  return `<div class="card"><b>${esc(b.naam)}</b><div class="muted small">${esc(stijlNaam(b.stijl))}${t ? ` · ✔ profiel van ${TESSA}` : b.bron === 'voorraad' ? ' · uit je voorraad' : ''}</div>
          <div class="iz-prof"><div><b>${komma(p.abv)}%</b>alcohol</div><div><b>${p.body}</b>body (1–5)</div><div><b>${p.koolzuur}</b>koolzuur (1–5)</div></div>
          <div class="prof">${smaakChips(p)}</div>
          ${Object.keys(p.aroma || {}).length ? `<div class="kens">${Object.entries(p.aroma).map(([a, n]) => `<span class="pill">${esc(S.AROMA[a] ? S.AROMA[a].naam : a)} ${'●'.repeat(n)}</span>`).join('')}</div>` : ''}</div>
          <h2>Past het best bij</h2><div class="card">${lijst(gs.slice(0, 8))}</div>
          <h2>Past het minst bij</h2><div class="card">${lijst(gs.slice(-5).reverse())}</div>`;
}
function renderInzicht() {
  const host = $('#t-inzicht');
  const kop = `<div class="seg" id="iz-modus"><button type="button" data-izm="gerecht" class="${iz.modus === 'gerecht' ? 'on' : ''}">🍽️ Per gerecht</button><button type="button" data-izm="bier" class="${iz.modus === 'bier' ? 'on' : ''}">🍺 Per bier</button></div>`;
  const h = kop + (iz.modus === 'gerecht' ? izPerGerecht() : izPerBier());
  host.innerHTML = h;
  const zoek = w => { const v = $(w === 'g' ? '#iz-g' : '#iz-b', host).value.trim(); if (w === 'g') iz.gerecht = v; else iz.bier = v; iz.open = ''; izSave(); renderInzicht(); };
  ['#iz-g', '#iz-b'].forEach(sel => { const el = $(sel, host); if (!el) return; el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); zoek(sel === '#iz-g' ? 'g' : 'b'); } }); el.addEventListener('change', () => zoek(sel === '#iz-g' ? 'g' : 'b')); });
}

function izZoekKnop(w) {
  const v = $(w === 'g' ? '#iz-g' : '#iz-b').value.trim();
  if (w === 'g') iz.gerecht = v; else iz.bier = v;
  iz.open = ''; izSave(); return renderInzicht();
}
/** Inzicht: 👍/👎 bij een combinatie (nog eens tikken haalt het weg). */
function izOordeel(o) {
  const g = izGerecht(o.dataset.izg), bier = o.dataset.izb, v = +o.dataset.izo, id = ervId(bier, g.sleutel);
  if (data.ervaring[id] && data.ervaring[id].oordeel === v) { delete data.ervaring[id]; stuurIedereen('e', id, null); toast('Oordeel weggehaald.'); }
  else {
    data.ervaring[id] = { id, bier, stijl: o.dataset.izs || '', gerecht: g.sleutel, gerechtNaam: g.naam, basis: g.basis, oordeel: v, t: Date.now() };
    stuurOordeel(data.ervaring[id]);
    toast(`${v > 0 ? '👍' : '👎'} Onthouden. Telt nu voor jou${meedoen() ? `; ${TESSA} beslist of het voor iedereen telt` : ''}.`, 3500);
  }
  save(); return renderInzicht();
}
