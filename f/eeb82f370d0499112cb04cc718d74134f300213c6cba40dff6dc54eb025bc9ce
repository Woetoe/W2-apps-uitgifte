// fitness: trainingen, schema, voortgang, lichaam en instellingen (uit app.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, $$, absTekst, actief, bevestig, bezigId: writable, D, dagen, datum, DB, dtLocal, eigenSubs,
   eigenSubsSheet, esc, F, FM, hbars, icon, instel, inv, kg, KLEUR, koppelSpierVelden, krachtDelen, lijn, main,
   medBewaard, mets, minuten, nu, openScherm, pctHtml, periodeChips, progModus: writable, progRij, render, rirAan,
   schemas, scherm: writable, setTekst, sheet, SP, spierVelden, staaf, startSheet, subOk, tab: writable,
   techPills, thema, tijd, tipsKaart, toast, trainingRij, trs, uid, vanaf, vandaag, zetInstel, zetThema -- namen uit de andere scripts van deze pagina */
/* exported bezigId, instellingen, inzichten, lichaam, oefScherm, progressie, schemaScherm, scherm, tab,
   trainingen, weegUitAdres */
// ================================================================= TRAININGEN (historie en schema's)
function trainingen() {
  const alle = trs().reverse(), a = actief();
  let h = a ? `<button class="go" type="button" data-open-t="${esc(a.id)}"><span class="e">⏱️</span><span>Verder met ${esc(a.naam)}<small>Gestart ${tijd(a.start)}</small></span></button>` : `<button class="go" type="button" id="start"><span class="e">🏋️</span><span>Training starten</span></button>`;
  const sch = schemas();
  h += `<h2>Schema's <small>${sch.length}</small></h2><div class="list">${sch.map(x => `<button class="row" type="button" data-schema="${esc(x.id)}"><span class="ico">📋</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam + ' ' + o.sets + '×').join(' · ') || 'nog leeg'}</span></span></button>`).join('')}
      <button class="btn q wide" type="button" id="nieuwschema">${icon('plus')}Nieuw schema</button></div>`;
  h += `<h2>Historie <small>${alle.length} trainingen</small></h2>`;
  if (!alle.length) h += '<div class="empty"><b>Nog geen trainingen</b>Je volledige trainingsgeschiedenis komt hier, per maand.</div>';
  let mnd = '';
  alle.forEach(t => {
    const m = datum(t.start, { month: 'long', year: 'numeric' });
    if (m !== mnd) { const n = alle.filter(x => datum(x.start, { month: 'long', year: 'numeric' }) === m).length; h += `<div class="mh">${esc(m)} · ${n}</div>`; mnd = m; }
    h += trainingRij(t);
  });
  main.innerHTML = `<div class="list">${h}</div>`;
  main.oninput = null; main.onclick = null;
  const st = $('#start'); if (st) st.onclick = startSheet;
  $('#nieuwschema').onclick = () => { const id = uid(); DB.put('schemas', id, { naam: 'Nieuw schema', oefeningen: [] }); openScherm('schema', id); };
  $$('[data-schema]').forEach(b => { b.onclick = () => openScherm('schema', b.dataset.schema); });
}
/** Schema: een oefening aanpassen (naam, spiergroep, subcategorie, indirect, ROM en sets). Oude trainingen blijven zoals ze waren. */
async function schemaOefAanpassen(s, i, bewaarS) {
  const o = s.oefeningen[i];
  const sh = sheet('Oefening aanpassen', `<label class="f">Naam<input class="in" name="naam" maxlength="60" value="${esc(o.naam)}"></label><div id="sv">${spierVelden(o)}</div><label class="f">Sets<input class="in" name="sets" inputmode="numeric" value="${esc(o.sets)}"></label><p class="muted small" style="margin:0">Geldt voor dit schema vanaf je volgende training. Trainingen die je al deed blijven zoals ze waren.</p>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef een naam' }]);
  const extra = koppelSpierVelden(sh.el, o);
  const r = await sh.done; if (r.value !== 'ok') return;
  const xx = extra();
  const nw = F.pasSchemaOefAan(s, i, { naam: r.form.naam, spier: r.form.spier, sub: subOk(r.form.spier, r.form.sub), spier2: xx.spier2, rom: r.form.rom, romNote: r.form.romNote.trim(), lg: xx.lg, tijd: xx.tijd, sets: r.form.sets });
  s.oefeningen = nw.oefeningen;
  bewaarS(); toast('Oefening aangepast'); return render();
}
/** Schema: een oefening toevoegen; een bekende naam vult de spiergroep vanzelf in. */
async function schemaOefErbij(s, bewaarS) {
  const bekend = F.oefeningen(trs());
  const sh = sheet('Oefening in schema', `<label class="f">Naam<input class="in" name="naam" list="oefl2" autocomplete="off" maxlength="60"></label><datalist id="oefl2">${bekend.map(b => `<option value="${esc(b.naam)}">`).join('')}</datalist><div id="sv">${spierVelden({ rom: 'vol' })}</div><label class="f">Sets<input class="in" name="sets" inputmode="numeric" value="3"></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef een naam' }], { focus: true });
  const extra = koppelSpierVelden(sh.el, {});
  const ni = $('[name=naam]', sh.el);
  ni.addEventListener('change', () => { const k = bekend.find(b => F.sleutel(b.naam) === F.sleutel(ni.value)) || Object.assign({ rom: 'vol' }, F.gokSpier(ni.value)); $('#sv', sh.el).innerHTML = spierVelden(k); });
  const r = await sh.done; if (r.value !== 'ok') return;
  const xx = extra();
  s.oefeningen.push({ naam: r.form.naam.trim(), spier: r.form.spier, sub: subOk(r.form.spier, r.form.sub), spier2: xx.spier2.filter(g => g !== r.form.spier), rom: r.form.rom, romNote: r.form.romNote.trim(), lg: xx.lg, tijd: xx.tijd || undefined, sets: Math.min(12, Math.max(1, Math.round(F.num(r.form.sets)) || 3)) });
  bewaarS(); return render();
}
/** Starten met een schema; vandaag al getraind: de oefeningen komen bij die training. */
function schemaStarten(s, id) {
  const dag = F.trainingVanDag(trs(), nu());
  if (dag) {
    // vandaag al getraind: oefeningen erbij, één training per dag
    const x = Object.assign({}, dag); delete x.id;
    F.voegSchemaToe(x, s, uid, trs()); x.klaar = false;
    DB.put('trainingen', dag.id, x); bezigId = null;
    toast('Toegevoegd aan je training van vandaag');
    history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return openScherm('training', dag.id);
  }
  const nid = uid(); DB.put('trainingen', nid, Object.assign(F.nieuweTraining(s.naam, s, uid, nu()), { schema: id }));
  history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return openScherm('training', nid);
}
function schemaScherm(id) {
  const s = DB.get('schemas', id);
  if (!s) { scherm = null; return render(); }
  $('#titel').textContent = 'Schema';
  main.innerHTML = `<label class="f">Naam<input class="in" id="sn" value="${esc(s.naam)}" maxlength="40"></label>
      <div class="list">${(s.oefeningen || []).map((o, i) => `<div class="row" style="cursor:default"><span class="grow" data-pas="${i}" role="button" tabindex="0" title="Aanpassen" style="cursor:pointer"><b>${esc(o.naam)} <span class="muted small">✎</span></b><span class="sub">${esc(SP[o.spier] || 'geen spiergroep')}${o.sub ? ' · ' + esc(F.subNaam(o.sub, eigenSubs())) : ''}${(o.spier2 || []).length ? ' · ½ ' + o.spier2.map(g => SP[g]).join(', ') : ''}${o.rom && o.rom !== 'vol' ? ' · ' + o.rom + ' ROM' : ''}</span></span>
        <button class="ib2" type="button" data-s="${i}" data-d="-1">−</button><b style="min-width:34px;text-align:center">${o.sets}×</b><button class="ib2" type="button" data-s="${i}" data-d="1">+</button>
        <button class="ib2" type="button" data-up="${i}" ${i ? '' : 'disabled'}>↑</button><button class="ib2" type="button" data-x="${i}">${icon('x')}</button></div>`).join('')}</div>
      <button class="btn q wide" type="button" id="so">${icon('plus')}Oefening</button>
      <div class="btns"><button class="btn" type="button" id="sstart">🏋️ Start met dit schema</button></div>
      <button class="btn danger wide" type="button" id="sweg">${icon('trash')}Schema verwijderen</button>`;
  const bewaarS = () => DB.put('schemas', id, Object.assign({}, s, { id: undefined }));
  $('#sn').onchange = e => { s.naam = e.target.value.trim() || s.naam; bewaarS(); };
  main.oninput = null;
  main.onclick = async e => {
    const t = e.target, os = s.oefeningen;
    const d = t.closest('[data-d]'); if (d) { const o = os[+d.dataset.s]; o.sets = Math.min(12, Math.max(1, o.sets + +d.dataset.d)); bewaarS(); return render(); }
    const u = t.closest('[data-up]'); if (u) { const i = +u.dataset.up; [os[i - 1], os[i]] = [os[i], os[i - 1]]; bewaarS(); return render(); }
    const x = t.closest('[data-x]'); if (x) { os.splice(+x.dataset.x, 1); bewaarS(); return render(); }
    const pas = t.closest('[data-pas]'); if (pas) return schemaOefAanpassen(s, +pas.dataset.pas, bewaarS);
    if (t.closest('#so')) return schemaOefErbij(s, bewaarS);
    if (t.closest('#sstart')) return schemaStarten(s, id);
    if (t.closest('#sweg') && await bevestig(`Schema ${esc(s.naam)} verwijderen? Je trainingen blijven staan.`, 'Verwijderen', true)) { DB.del('schemas', id); history.back(); }
  };
}
// ================================================================= PROGRESSIE
/** Progressie per oefening: met groei, één keer gedaan, en alleen met andere ROM. */
function progOef(alle, m, v) {
  let h = '';
  const p = F.alleProgressie(alle, m, v);
  const meer = p.filter(x => x.n > 1), een = p.filter(x => x.n === 1);
  const rec = F.records(alle, m).huidig.oef;
  h += `<div class="card">${meer.length ? meer.map(progRij).join('') : '<div class="leeg">Doe een oefening minstens twee keer (volledige ROM) om groei te zien.</div>'}</div>`;
  if (een.length) h += `<div class="mh">Eén keer gedaan in deze periode</div><div class="card">${een.map(x => `<div class="prog" data-oef="${esc(x.naam)}"><div class="g"><b>${esc(x.naam)}</b><small>e1RM ${F.fmt(x.e1.naar, 1)} kg</small></div></div>`).join('')}</div>`;
  const nietVol = F.oefeningen(alle).filter(o => !rec[F.sleutel(o.naam)]);
  if (nietVol.length) h += `<div class="mh">Alleen met gedeeltelijke of aangepaste ROM</div><div class="card">${nietVol.map(o => `<div class="prog" data-oef="${esc(o.naam)}"><div class="g"><b>${esc(o.naam)}</b><small>telt niet voor progressie; historie bekijken</small></div></div>`).join('')}</div>`;
  return h;
}
/** Progressie per type training: volume door de tijd. */
function progType(alle, m, v) {
  const ty = F.perType(alle, m, v);
  return ty.map((x, i) => `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font:800 17px var(--f-display)">${esc(x.naam)}</b><span class="muted small">${x.n}×</span> ${pctHtml(x.pct)}</div>
      ${lijn([{ naam: 'Volume', kleur: KLEUR[i % KLEUR.length], punten: x.punten.map(p => ({ x: p.t, y: p.ton, t: datum(p.t) + ': ' + F.fmt(p.ton, 0) + ' kg · ' + p.sets + ' sets' + (p.duur ? ' · ' + minuten(p.duur) : '') })) }], { suffix: '', h: 150, titel: 'Volume ' + x.naam })}</div>`).join('') || '<div class="leeg">Geen trainingen in deze periode.</div>';
}
const PROG_MODUS = {
  oef: (alle, m, v) => progOef(alle, m, v), spier: (alle, m, v) => spierProgressie(v), type: (alle, m, v) => progType(alle, m, v),
  week: (alle, m, v) => weekProgressie(v),
};
function progModusHTML(alle, m, v) {
  return Object.prototype.hasOwnProperty.call(PROG_MODUS, progModus) ? PROG_MODUS[progModus](alle, m, v) : recordsLijst();
}
function progressie() {
  const v = vanaf(), alle = trs(), m = mets();
  let h = periodeChips() + `<div class="seg" id="pm">${[['oef', 'Oefening'], ['spier', 'Spieren'], ['type', 'Types'], ['week', 'Weken'], ['pr', 'Records']].map(([k, n]) => `<button type="button" data-m="${k}" class="${progModus === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (!alle.length) h += '<div class="empty"><b>Nog niets te tonen</b>Na je eerste trainingen zie je hier per oefening, spiergroep, type en week hoe je vooruitgaat.</div>';
  else h += progModusHTML(alle, m, v);
  main.innerHTML = h;
  main.oninput = null; main.onclick = null;
  $('#pm').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { progModus = b.dataset.m; render(); } };
  const ss = $('#spsel'); if (ss) ss.onchange = e => { D.set('fit-spier', e.target.value); render(); };
}
function spierProgressie(v) {
  const weken = F.perPeriode(trs(), mets(), 'week', v);
  const g = D.get('fit-spier', 'borst');
  const n = weken.length || 1;
  const rij = F.SPIEREN.map(([k, naam]) => {
    const s = weken.reduce((a, w) => { const x = w.perSpier[k]; if (x) { a.sets += x.sets; a.ind += x.ind; a.reps += x.reps; a.ton += x.ton; } a.f += w.freq[k] || 0; return a; }, { sets: 0, ind: 0, reps: 0, ton: 0, f: 0 });
    return { k, naam, sets: s.sets / n, ind: s.ind / 2 / n, reps: s.reps / n, ton: s.ton / n, f: s.f / n };
  }).filter(r => r.sets || r.ind);
  const deze = weken[weken.length - 1], vorige = weken[weken.length - 2];
  const vgl = (w, k) => w && w.perSpier[k] ? w.perSpier[k].sets + w.perSpier[k].ind / 2 : 0;
  let h = `<h2>Sets per week <small>gemiddeld, licht = indirect (½)</small></h2><div class="card">${rij.length ? hbars(rij.map(r => ({ label: r.naam, v: r.sets, ind: r.ind }))) : '<div class="leeg">Geen sets in deze periode.</div>'}</div>`;
  h += `<div class="card"><table class="tabel"><tr><th>Spiergroep</th><th class="r">Herh./wk</th><th class="r">kg/wk</th><th class="r">×/wk</th><th class="r">Sets nu / vorige wk</th></tr>${rij.map(r => `<tr><td>${esc(r.naam)}</td><td class="r">${F.fmt(r.reps, 0)}</td><td class="r">${F.fmt(r.ton, 0)}</td><td class="r">${F.fmt(r.f, 1)}</td><td class="r">${F.fmt(vgl(deze, r.k), 1)} / ${F.fmt(vgl(vorige, r.k), 1)}</td></tr>`).join('')}</table></div>`;
  h += `<h2>Per spiergroep door de tijd</h2><select class="in" id="spsel">${F.SPIEREN.map(([k, naam]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${naam}</option>`).join('')}</select>`;
  h += `<div class="card">${staaf(weken.map(w => ({ label: 'wk ' + F.weekNr(new Date(w.k).getTime()), waarde: w.perSpier[g] ? w.perSpier[g].sets : 0, deel: w.perSpier[g] ? w.perSpier[g].ind / 2 : 0, t: 'Week van ' + datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' }) + ': ' + F.fmt(w.perSpier[g] ? w.perSpier[g].sets : 0) + ' sets direct, ' + F.fmt(w.perSpier[g] ? w.perSpier[g].ind / 2 : 0, 1) + ' indirect' })), { titel: 'Sets per week' })}</div>`;
  const subs = F.subsVan(g, eigenSubs()).map(([k, naam]) => ({ k, naam, sets: weken.reduce((a, w) => a + (w.perSub[k] ? w.perSub[k].sets : 0), 0) / n }));
  const zonder = rij.find(r => r.k === g);
  const subTot = subs.reduce((a, x) => a + x.sets, 0);
  h += `<div class="card"><b>Subcategorieën ${esc(SP[g])}</b> <small class="muted">sets per week</small>${subs.some(x => x.sets) ? hbars(subs.map(x => ({ label: x.naam, v: x.sets }))) + (zonder && zonder.sets - subTot > 0.05 ? `<div class="muted small" style="margin-top:6px">${F.fmt(zonder.sets - subTot, 1)} sets per week zonder subcategorie.</div>` : '') : '<div class="leeg">Nog geen oefeningen met een subcategorie. Kies er een bij de oefening (⋯), dan zie je hier welke delen je traint.</div>'}</div>`;
  const oefs = F.oefeningen(trs()).filter(o => o.spier === g);
  const prog = oefs.map(o => F.progressie(trs(), mets(), o.naam, v)).filter(p => p && p.n > 1 && p.e1.pct != null);
  h += `<div class="card"><b>Beste prestaties ${esc(SP[g])}</b>${prog.length ? prog.map(progRij).join('') : '<div class="leeg">Nog geen oefening met groei in deze periode.</div>'}</div>`;
  return h;
}
function weekProgressie(v) {
  const weken = F.perPeriode(trs(), mets(), 'week', v), maanden = F.perPeriode(trs(), mets(), 'maand', v);
  const lw = weken[weken.length - 1], vw = weken[weken.length - 2], lm = maanden[maanden.length - 1], vm = maanden[maanden.length - 2];
  const vgl = (a, b, f, e) => `<div class="stat"><span>${e}</span><b>${a ? F.fmt(f(a), 0) : '–'}</b><small>${b ? 'was ' + F.fmt(f(b), 0) + ' · ' : ''}${a && b ? pctHtml(F.pct(f(b), f(a)), 0) : ''}</small></div>`;
  let h = `<h2>Laatste week vs de week ervoor</h2><div class="stats">${vgl(lw, vw, w => w.ton, 'Volume (kg)')}${vgl(lw, vw, w => w.sets, 'Sets')}${vgl(lw, vw, w => w.trainingen, 'Trainingen')}</div>`;
  h += `<h2>Laatste maand vs de maand ervoor</h2><div class="stats">${vgl(lm, vm, w => w.ton, 'Volume (kg)')}${vgl(lm, vm, w => w.sets, 'Sets')}${vgl(lm, vm, w => w.trainingen, 'Trainingen')}</div>`;
  const lbl = w => 'wk ' + F.weekNr(new Date(w.k).getTime());
  h += `<h2>Volume per week</h2><div class="card">${staaf(weken.map(w => ({ label: lbl(w), waarde: Math.round(w.ton), t: 'Week van ' + datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' }) + ': ' + F.fmt(w.ton, 0) + ' kg, ' + w.sets + ' sets, ' + w.trainingen + ' trainingen' })))}</div>`;
  h += `<h2>Sets en trainingen per week</h2><div class="card">${lijn([{ naam: 'Sets', punten: weken.map(w => ({ x: new Date(w.k).getTime(), y: w.sets, t: lbl(w) + ': ' + w.sets + ' sets' })) }, { naam: 'Herhalingen ÷ 10', kleur: 'var(--c2)', punten: weken.map(w => ({ x: new Date(w.k).getTime(), y: w.reps / 10, t: lbl(w) + ': ' + w.reps + ' herhalingen' })) }], { y0: 0 })}</div>`;
  const dagen = [0, 1, 2, 3, 4, 5, 6].map(d => weken.reduce((s, w) => s + (w.dagen[d] || 0), 0));
  const mx = Math.max(...dagen) || 1;
  h += `<h2>Verdeling over de week <small>sets per dag</small></h2><div class="card"><div class="weekdag">${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d, i) => `<div><span>${dagen[i] || ''}</span><i style="height:${dagen[i] / mx * 80}%"></i>${d}</div>`).join('')}</div></div>`;
  return h;
}
function recordsLijst() {
  const r = F.records(trs(), mets());
  const oef = Object.values(r.huidig.oef).sort((a, b) => a.naam.localeCompare(b.naam));
  let h = `<h2>Huidige records <small>volledige ROM</small></h2><div class="card"><table class="tabel"><tr><th>Oefening</th><th class="r">Zwaarst</th><th class="r">Echte max</th><th class="r">e1RM</th><th class="r">Volume</th></tr>${oef.map(o => `<tr data-oef="${esc(o.naam)}" style="cursor:pointer"><td>${esc(o.naam)}</td><td class="r">${kg(o.kg)}</td><td class="r">${o.max1 ? kg(o.max1) : '–'}</td><td class="r">${F.fmt(o.e1, 1)}</td><td class="r">${F.fmt(o.volOef, 0)}</td></tr>`).join('')}</table>
      <div class="muted small" style="margin-top:8px">Hoogste volume in één training: <b>${F.fmt(r.huidig.sessie || 0, 0)} kg</b> · in één week: <b>${F.fmt(r.huidig.week || 0, 0)} kg</b></div></div>`;
  const sp = Object.entries(r.huidig.spier).sort((a, b) => b[1] - a[1]);
  if (sp.length) h += `<h2>Beste per spiergroep <small>volume in één training</small></h2><div class="card">${hbars(sp.map(([g, v]) => ({ label: SP[g], v: v / 1000, suffix: ' t' })))}</div>`;
  h += `<h2>Alle verbeteringen <small>${r.events.length}</small></h2><div class="card pr-lijst">${r.events.slice().reverse().map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`).join('') || '<div class="leeg" style="border:0">Nog geen records verbeterd.</div>'}</div>`;
  return h;
}
// ---------------------------------------------------------------- één oefening
/** Bovenaan een oefening: groei in 1RM, gewicht, herhalingen, volume en relatieve kracht. */
function oefGroei(p, punten, tel) {
  if (p && p.n > 1) {
    let h = '';
    const kaart = (titel, x, eenheid, dec) => `<div class="stat"><span>${titel}</span><b>${pctHtml(x.pct)}</b><small>${x.van != null ? F.fmt(x.van, dec) + ' → ' + F.fmt(x.naar, dec) + ' ' + eenheid : ''}${x.abs != null ? ' (' + absTekst(x.abs, '', dec) + ')' : ''}</small></div>`;
    h += `<div class="stats s2">${kaart('Geschatte 1RM', p.e1, 'kg', 1)}${kaart('Zwaarste gewicht', p.kg, 'kg')}
        ${p.reps ? `<div class="stat"><span>Herhalingen bij ${F.fmt(p.reps.kg)} kg</span><b>${pctHtml(p.reps.pct, 0)}</b><small>${p.reps.van} → ${p.reps.naar} (${absTekst(p.reps.abs, '', 0)})</small></div>` : '<div class="stat"><span>Herhalingen bij zelfde gewicht</span><b>–</b><small>geen gelijk gewicht in begin en eind</small></div>'}
        ${kaart('Volume per training', p.ton, 'kg', 0)}${kaart('Relatieve kracht', p.rel, '× lichaamsgewicht', 2)}
        <div class="stat"><span>Trainingen</span><b>${p.n}</b><small>${datum(p.van, { day: 'numeric', month: 'short' })} – ${datum(p.tot, { day: 'numeric', month: 'short' })}</small></div></div>
        <p class="muted small" style="margin:0">${p.n >= 6 ? 'Begin = beste van je eerste twee trainingen in deze periode, nu = beste van je laatste twee' : 'Begin = je eerste training in deze periode, nu = je laatste'}. Alleen volledige ROM.</p>`;
    return h;
  }
  if (!tel.length) return `<div class="notice">${punten.length ? 'Deze oefening deed je in deze periode alleen met gedeeltelijke of aangepaste ROM: dat telt niet als krachtprogressie.' : 'Geen trainingen met deze oefening in deze periode.'}</div>`;
  return '';
}
/** Grafieken van een oefening: 1RM en zwaarste set, volume, relatieve kracht en RIR. */
function oefGrafieken(tel, rir) {
  let h = '';
  h += `<h2>Geschatte 1RM en zwaarste gewicht</h2><div class="card">${lijn([
      { naam: 'e1RM', punten: tel.filter(x => x.e1).map(x => ({ x: x.t, y: x.e1, t: datum(x.t) + ': e1RM ' + F.fmt(x.e1, 1) + ' kg' })) },
      { naam: 'Zwaarste set', kleur: 'var(--c2)', punten: tel.map(x => ({ x: x.t, y: x.topKg, t: datum(x.t) + ': zwaarst ' + kg(x.topKg) })) }], { suffix: '' })}</div>`;
  h += `<h2>Volume per training</h2><div class="card">${staaf(tel.map(x => ({ label: datum(x.t, { day: 'numeric', month: 'numeric' }), waarde: Math.round(x.ton), t: datum(x.t) + ': ' + F.fmt(x.ton, 0) + ' kg · ' + x.sets + ' sets · ' + x.reps + ' herh.' })))}</div>`;
  if (tel.some(x => x.rel)) h += `<h2>Relatieve kracht <small>e1RM ÷ lichaamsgewicht</small></h2><div class="card">${lijn([{ naam: 'Relatief', kleur: 'var(--c3)', punten: tel.filter(x => x.rel).map(x => ({ x: x.t, y: x.rel, t: datum(x.t) + ': ' + F.fmt(x.rel, 2) + '× (' + F.fmt(x.bw, 1) + ' kg)' })) }], { suffix: '×' })}</div>`;
  if (rir) { const rr = tel.map(x => { const vals = x.oef.flatMap(o => o.sets).map(s => s.rir).filter(z => z !== '' && z != null).map(Number); return vals.length ? { x: x.t, y: F.gem(vals) } : null; }).filter(Boolean); if (rr.length) h += `<h2>RIR door de tijd <small>gemiddeld per training</small></h2><div class="card">${lijn([{ naam: 'RIR', kleur: 'var(--c4)', punten: rr.map(q => ({ x: q.x, y: q.y, t: datum(q.x) + ': gem. RIR ' + F.fmt(q.y, 1) })) }], { y0: 0 })}</div>`; }
  return h;
}
/** De records van een oefening. */
/** Bij een tijdoefening: de langste tijd (per gewicht als er meer zijn). */
function tijdRecord(r) {
  return r.sec ? `<div class="card"><b>Langste tijd: ${F.tijdTekst(r.sec)}</b>${Object.keys(r.secs || {}).length > 1 ? `<div class="sets-ro">${Object.entries(r.secs).sort((a, b) => +b[0] - +a[0]).map(([k, n]) => `<span>${+k ? F.fmt(+k) + ' kg · ' : ''}${F.tijdTekst(n)}</span>`).join('')}</div>` : ''}</div>` : '';
}
function oefRecords(r, ev) {
  if (!r) return '';
  return `<h2>Records</h2><div class="stats"><div class="stat"><span>Zwaarst</span><b>${F.fmt(r.kg)}</b><small>kg</small></div><div class="stat"><span>Echte max</span><b>${r.max1 ? F.fmt(r.max1) : '–'}</b><small>${r.max1 ? 'kg × 1' : 'nog geen set van 1'}</small></div><div class="stat"><span>e1RM</span><b>${F.fmt(r.e1, 1)}</b><small>kg</small></div>
      <div class="stat"><span>Volume</span><b>${F.fmt(r.volOef, 0)}</b><small>kg in één training</small></div><div class="stat"><span>Meeste herh.</span><b>${r.repsSet || '–'}</b><small>in één set · ${r.repsOef || 0} per training</small></div><div class="stat"><span>Per kilo</span><b>${r.rel ? F.fmt(r.rel, 2) + '×' : '–'}</b><small>e1RM ÷ lichaamsgewicht</small></div></div>
      ${tijdRecord(r)}
      <div class="card"><b>Meeste herhalingen per gewicht</b><div class="sets-ro">${Object.entries(r.reps).sort((a, b) => +b[0] - +a[0]).map(([k, n]) => `<span>${F.fmt(+k)} kg × ${n}</span>`).join('')}</div></div>
      ${ev.length ? `<div class="card pr-lijst">${ev.slice().reverse().map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t)}</small></div>`).join('')}</div>` : ''}`;
}
/** Alle keren dat je de oefening deed, nieuwste eerst. */
function oefHistorie(h0, rir) {
  return `<h2>Volledige historie <small>${h0.length}×</small></h2><div class="list">${h0.slice().reverse().map(x => `<div class="oef" data-detail="${esc(x.id)}" style="cursor:pointer"><div class="kop"><b style="font-size:15px">${datum(x.t, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(x.training)}</b>${x.telt ? '' : `<span class="ok-badge">${x.rom} ROM</span>`}</div>
      <div class="sets-ro">${x.oef.flatMap(o => o.sets.filter(F.geldigeSet).map(s => `<span>${setTekst(o, s, F.last(o, s.kg, x.bw))}${rir && s.rir !== '' && s.rir != null ? ' <small>RIR ' + s.rir + '</small>' : ''}${techPills(s).length ? ' <small>' + esc(techPills(s).join(' · ')) + '</small>' : ''}</span>`)).join('')}</div>
      <div class="vb" style="margin-top:5px">${x.e1 ? 'e1RM ' + F.fmt(x.e1, 1) + ' kg · ' : ''}${F.fmt(x.ton, 0)} kg volume${x.oef[0].romNote ? ' · ' + esc(x.oef[0].romNote) : ''}${x.oef[0].notitie ? ' · 📝 ' + esc(x.oef[0].notitie) : ''}</div></div>`).join('')}</div>`;
}
function oefScherm(naam) {
  $('#titel').textContent = naam;
  const alle = trs(), m = mets(), v = vanaf();
  const h0 = F.historie(alle, m, naam);
  const p = F.progressie(alle, m, naam, v);
  const rec = F.records(alle, m);
  const r = rec.huidig.oef[F.sleutel(naam)];
  const ev = rec.events.filter(e => F.sleutel(e.oef || '') === F.sleutel(naam));
  const rir = rirAan();
  const punten = h0.filter(x => x.t >= v);
  const tel = punten.filter(x => x.telt);
  let h = periodeChips();
  h += oefGroei(p, punten, tel);
  if (tel.length) h += oefGrafieken(tel, rir);
  h += oefRecords(r, ev);
  h += oefHistorie(h0, rir);
  main.innerHTML = h;
  main.oninput = null; main.onclick = null;
}
// ================================================================= LICHAAM
/** Gewicht: nu, gemiddelde, de periode, grafiek en tabellen per week en maand. */
function gewichtHTML(m, inP, wk, mnd, laatst) {
  let h = '';
  const bwP = inP.length > 1 ? F.pct(inP[0].kg, inP[inP.length - 1].kg) : null;
  const w7 = m.filter(x => x.datum > nu() - 7 * F.DAG);
  h += `<div class="stats"><div class="stat"><span>Nu</span><b>${F.fmt(laatst.kg, 1)}</b><small>${datum(laatst.datum, { day: 'numeric', month: 'short' })}</small></div>
      <div class="stat"><span>Gem. 7 dagen</span><b>${w7.length ? F.fmt(F.gem(w7.map(x => x.kg)), 1) : '–'}</b><small>${w7.length} meting${w7.length === 1 ? '' : 'en'}</small></div>
      <div class="stat"><span>Periode</span><b>${pctHtml(bwP)}</b><small>${inP.length > 1 ? absTekst(inP[inP.length - 1].kg - inP[0].kg, 'kg', 1) : ''}</small></div></div>`;
  h += `<h2>Gewicht <small>stip = dagmeting, lijn = weekgemiddelde</small></h2><div class="card">${lijn([
      { naam: 'Dagmeting', kleur: 'var(--muted)', lijn: false, r: 3, punten: inP.map(x => ({ x: x.datum, y: x.kg, t: datum(x.datum) + ' ' + tijd(x.datum) + ': ' + F.fmt(x.kg, 1) + ' kg' })) },
      { naam: 'Weekgemiddelde', punten: wk.map(w => ({ x: w.t, y: w.kg, t: 'Week ' + F.weekNr(new Date(w.k).getTime()) + ': gem. ' + F.fmt(w.kg, 1) + ' kg (' + w.n + '×, ' + F.fmt(w.min, 1) + '–' + F.fmt(w.max, 1) + ')' })) }], { suffix: '', titel: 'Gewicht' })}</div>`;
  h += `<div class="card"><table class="tabel"><tr><th>Week</th><th class="r">Gem.</th><th class="r">Schommeling</th><th class="r">Verschil</th></tr>${wk.slice(-8).reverse().map((w, i, a) => `<tr><td>wk ${F.weekNr(new Date(w.k).getTime())} <span class="muted small">${datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' })}</span></td><td class="r"><b>${F.fmt(w.kg, 1)}</b></td><td class="r">${F.fmt(w.min, 1)}–${F.fmt(w.max, 1)}</td><td class="r">${a[i + 1] ? absTekst(w.kg - a[i + 1].kg, '', 1) : ''}</td></tr>`).join('')}</table></div>`;
  if (mnd.length > 1) h += `<div class="card"><table class="tabel"><tr><th>Maand</th><th class="r">Gemiddeld</th><th class="r">Metingen</th></tr>${mnd.slice().reverse().map(x => `<tr><td>${datum(new Date(x.k + '-01').getTime(), { month: 'long', year: 'numeric' })}</td><td class="r"><b>${F.fmt(x.kg, 1)}</b></td><td class="r">${x.n}</td></tr>`).join('')}</table></div>`;
  return h;
}
/** Kracht tegenover gewicht: hoeveel procent beide veranderden sinds het begin van de periode. */
function krachtTegenGewicht(inP, v) {
  const top = F.oefeningen(trs()).find(o => F.progressie(trs(), mets(), o.naam, v) && F.progressie(trs(), mets(), o.naam, v).n > 1);
  if (!(top && inP.length > 1)) return '';
  const p = F.progressie(trs(), mets(), top.naam, v), b0 = inP[0].kg, e0 = p.punten.find(x => x.e1).e1;
  return `<h2>Kracht tegenover gewicht <small>% sinds begin periode</small></h2><div class="card">${lijn([
      { naam: 'Lichaamsgewicht', kleur: 'var(--c2)', punten: inP.map(x => ({ x: x.datum, y: (x.kg / b0 - 1) * 100, t: datum(x.datum) + ': ' + F.pctTekst((x.kg / b0 - 1) * 100) + ' gewicht' })) },
      { naam: 'e1RM ' + top.naam, punten: p.punten.filter(x => x.e1).map(x => ({ x: x.t, y: (x.e1 / e0 - 1) * 100, t: datum(x.t) + ': ' + F.pctTekst((x.e1 / e0 - 1) * 100) + ' e1RM' })) }], { suffix: '%' })}</div>`;
}
/** Relatieve kracht, omvang en de lijst met alle metingen. */
function metingenRest(m, v) {
  let h = '';
  const rel = F.alleProgressie(trs(), mets(), 0).filter(p => p.rel.naar).slice(0, 8);
  if (rel.length) h += `<h2>Relatieve kracht nu <small>e1RM ÷ lichaamsgewicht</small></h2><div class="card">${hbars(rel.map(p => ({ label: p.naam, v: p.rel.naar, suffix: '×' })))}</div>`;
  const om = m.filter(x => ['taille', 'borst', 'arm', 'been', 'heup'].some(k => F.num(x[k]) > 0));
  if (om.length) {
    const ks = [['taille', 'Taille'], ['borst', 'Borst'], ['arm', 'Arm'], ['been', 'Been'], ['heup', 'Heup']].filter(([k]) => om.some(x => F.num(x[k]) > 0));
    h += `<h2>Omvang <small>cm</small></h2><div class="card">${lijn(ks.map(([k, n], i) => ({ naam: n, kleur: KLEUR[i % KLEUR.length], punten: om.filter(x => F.num(x[k]) > 0 && x.datum >= v).map(x => ({ x: x.datum, y: F.num(x[k]), t: datum(x.datum) + ': ' + n.toLowerCase() + ' ' + F.fmt(F.num(x[k]), 1) + ' cm' })) })), { legenda: true })}</div>`;
  }
  h += `<h2>Alle metingen</h2><div class="card"><table class="tabel">${m.slice().reverse().slice(0, 60).map(x => `<tr><td>${datum(x.datum)} <span class="muted small">${tijd(x.datum)}</span>${x.training ? ' <span class="muted small">· training</span>' : x.bron === 'weegschaal' ? ' <span class="muted small">· ⚖️ weegschaal</span>' : ''}</td><td class="r"><b>${F.fmt(x.kg, 1)} kg</b>${F.num(x.vet) ? `<br><small class="muted">vet ${F.fmt(F.num(x.vet), 1)}%</small>` : ''}${['taille', 'borst', 'arm', 'been', 'heup'].filter(k => F.num(x[k])).map(k => `<br><small class="muted">${k} ${F.fmt(F.num(x[k]), 1)}</small>`).join('')}</td><td class="r"><button class="ib2" type="button" data-mweg="${esc(x.id)}" aria-label="Verwijderen">${icon('trash')}</button></td></tr>`).join('')}</table></div>`;
  return h;
}
function lichaam() {
  const m = F.metingenOp(mets()), v = vanaf();
  const inP = m.filter(x => x.datum >= v);
  const wk = F.gewichtGemiddelden(inP, 'week'), mnd = F.gewichtGemiddelden(inP, 'maand');
  const laatst = m[m.length - 1];
  let h = `<div class="card acc"><b>Gewicht invoeren</b>
      <div class="grid2" style="margin-top:10px"><label class="f">Kilogram<input class="in" id="lkg" inputmode="decimal" placeholder="${laatst ? inv(laatst.kg) : 'bv. 82,4'}"></label><label class="f">Wanneer<input class="in" type="datetime-local" id="ldt" value="${dtLocal(nu())}"></label></div>
      <details style="margin-top:10px"><summary class="muted" style="cursor:pointer;font-weight:700">Omvang meten (optioneel, cm)</summary><div class="grid2" style="margin-top:10px">${[['taille', 'Taille'], ['borst', 'Borst'], ['arm', 'Arm'], ['been', 'Been'], ['heup', 'Heup']].map(([k, n]) => `<label class="f">${n}<input class="in" data-om="${k}" inputmode="decimal"></label>`).join('')}</div></details>
      <button class="btn wide" type="button" id="lsave" style="margin-top:12px">Opslaan</button>
      ${D.inApp ? '' : '<button class="btn q wide" type="button" id="lweeg" style="margin-top:8px">⚖️ Van je weegschaal (iPhone)</button>'}</div>`;
  h += periodeChips();
  if (!m.length) h += '<div class="empty"><b>Nog geen metingen</b>Vul hierboven je gewicht in, of bij een training onder Vóór de training.</div>';
  else h += gewichtHTML(m, inP, wk, mnd, laatst) + krachtTegenGewicht(inP, v) + metingenRest(m, v);
  main.innerHTML = h;
  main.oninput = null;
  main.onclick = async e => {
    const w = e.target.closest('[data-mweg]');
    if (w && await bevestig('Deze meting verwijderen?', 'Verwijderen', true)) { DB.del('metingen', w.dataset.mweg); }
    if (e.target.closest('#lweeg')) weegUitleg();
  };
  $('#lsave').onclick = () => {
    const k = F.num($('#lkg').value), t = new Date($('#ldt').value).getTime();
    const om = {}; $$('[data-om]').forEach(i => { const x = F.num(i.value); if (x > 0) om[i.dataset.om] = Math.round(x * 10) / 10; });
    if (!(k > 20 && k < 400)) return toast('Vul je gewicht in kilogram in, bv. 82,4');
    DB.put('metingen', uid(), Object.assign({ datum: isFinite(t) ? t : nu(), kg: Math.round(k * 10) / 10 }, om));
    toast('Opgeslagen');
  };
}
// ================================================================= INZICHTEN (verbanden, herstel, spierpijn)
function inzichten() {
  const v = vanaf(), alle = trs(), dg = dagen();
  let h = tipsKaart(true) + periodeChips();
  const vb = F.verbanden(alle, mets(), v, dg);
  if (!vb.length) h += '<div class="empty"><b>Nog geen inzichten</b>Na je eerste training verschijnen hier verbanden tussen kracht, volume, gewicht, vermoeidheid en spierpijn.</div>';
  h += vb.map(x => `<div class="card inz"><b>${esc(x.titel)}</b>${esc(x.tekst)}<small>Samenhang in jouw gegevens, geen oorzaak-gevolg. ${x.n ? 'Op basis van ' + x.n + ' gegeven' + (x.n === 1 ? '' : 's') + '.' : ''}</small></div>`).join('');
  const hs = F.herstel(alle, dg);
  const d1 = x => x != null ? F.fmt(x, 1) + ' d' : '–';
  h += `<h2>Herstel per spiergroep</h2><div class="card"><table class="tabel"><tr><th>Spiergroep</th><th class="r">Laatst</th><th class="r">Niet moe</th><th class="r">Gemiddeld</th><th class="r">Erg moe</th></tr>${hs.filter(x => x.laatst).map(x => `<tr><td>${esc(x.naam)}</td><td class="r">${Math.floor((nu() - x.laatst) / F.DAG)} d</td><td class="r">${d1(x.uitgerust)}</td><td class="r">${d1(x.gemiddeld)}</td><td class="r">${d1(x.moe)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Nog geen spiergroep getraind.</td></tr>'}</table>
      <div class="muted small" style="margin-top:8px">Gemiddeld aantal dagen sinds de vorige training van die spiergroep, op de dagen dat je bij de dagcheck geen, gemiddelde of veel vermoeidheid invulde.</div></div>`;
  const g = D.get('fit-pijn', 'borst');
  const pr = F.pijnReeks(alle, g, v, dg);
  const tip = (p, w, soort) => datum(p.t) + ': ' + F.STAND[w] + ' ' + soort;
  h += `<h2>Spierpijn en vermoeidheid door de tijd</h2><select class="in" id="pg">${F.SPIEREN.map(([k, n]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="card">${lijn([{ naam: 'Spierpijn', punten: pr.filter(p => p.pijn != null).map(p => ({ x: p.t, y: p.pijn, t: tip(p, p.pijn, 'spierpijn') })) }, { naam: 'Vermoeidheid', kleur: 'var(--c2)', streep: true, punten: pr.filter(p => p.moe != null).map(p => ({ x: p.t, y: p.moe, t: tip(p, p.moe, 'vermoeid') })) }], { y0: 0, legenda: true, leeg: 'Nog niets ingevuld voor ' + SP[g].toLowerCase() + '. Vul dagelijks de dagcheck in.' })}
      <div class="muted small">0 = geen, 1 = gemiddeld, 2 = veel</div></div>`;
  const hx = hs.find(x => x.spier === g);
  if (hx && hx.pijn.length) h += `<div class="card"><b>Spierpijn tegen dagen rust</b>${lijn([{ naam: 'Spierpijn', kleur: 'var(--c3)', lijn: false, punten: hx.pijn.map(p => ({ x: p.t, y: p.pijn, t: p.dagen + ' dagen na de vorige training: ' + F.STAND[p.pijn] })) }], { y0: 0 })}</div>`;
  const st = F.dagStaten(alle, dg), ks = Object.keys(st).sort().reverse().slice(0, 14);
  h += `<h2>Dagchecks <small>laatste 14</small></h2><button class="btn q wide" type="button" data-scherm="dag" data-id="${vandaag()}">🩺 Dagcheck van vandaag${DB.get('dagen', vandaag()) ? ' (ingevuld)' : ''}</button>
      <div class="card">${ks.length ? `<table class="tabel">${ks.map(k => { const x = st[k]; return `<tr data-scherm="dag" data-id="${k}" style="cursor:pointer"><td>${datum(F.dagMs(k))}${x.oud ? '<br><span class="muted small">uit training</span>' : ''}</td><td>${x.alg != null ? `<span class="pill ${x.alg === 2 ? 'warn' : x.alg === 1 ? '' : 'acc'}">${F.STAND[x.alg]} vermoeid</span> ` : ''}${F.SPIEREN.map(([gg, n]) => { const p = F.groepStand(x.pijn, gg), m2 = F.groepStand(x.moe, gg); return p || m2 ? `<span class="pill ${Math.max(p || 0, m2 || 0) === 2 ? 'warn' : ''}">${esc(n)}${p ? ' pijn ' + F.STAND[p] : ''}${m2 ? ' moe ' + F.STAND[m2] : ''}</span>` : ''; }).join(' ')}</td></tr>`; }).join('')}</table>` : '<div class="leeg">Nog geen dagchecks. Vul elke dag in waar je spierpijn hebt en hoe vermoeid je bent, ook op rustdagen.</div>'}</div>`;
  main.innerHTML = h;
  main.oninput = null; main.onclick = null;
  $('#pg').onchange = e => { D.set('fit-pijn', e.target.value); render(); };
}
// ================================================================= INSTELLINGEN
/** Hoe het met de opslag gaat: verbonden, geen internet, wachtende wijzigingen en de laatste keer. */
function opslagTekst(s) {
  const staat = { live: '✅ verbonden', offline: '📴 geen internet' }[s.status] || esc(s.msg || 'verbinden…');
  return staat + (s.wacht ? ' · ' + s.wacht + ' wijziging(en) wachten' : '') + (s.lastSync ? ' · laatst ' + tijd(s.lastSync) : '');
}
function instellingen() {
  const s = DB.status;
  const sh = sheet('Fitness-instellingen', `
      <div class="toggle"><span class="grow"><b>RIR invullen</b><br><small class="muted">Herhalingen over per set. Uit = elke set tot technisch falen (RIR 0).</small></span><button type="button" class="sw ${rirAan() ? 'on' : ''}" id="srir" aria-label="RIR"></button></div>
      <div class="toggle"><span class="grow"><b>Tips over je schema</b><br><small class="muted">Frequentie, sets per spiergroep, rust en balans.</small></span><button type="button" class="sw ${instel().tipsSchema ? 'on' : ''}" data-zet="tipsSchema" aria-label="Tips over je schema"></button></div>
      <div class="toggle"><span class="grow"><b>Tips over progressie</b><br><small class="muted">Stilstand, daling en wanneer je het gewicht kunt verhogen.</small></span><button type="button" class="sw ${instel().tipsProg ? 'on' : ''}" data-zet="tipsProg" aria-label="Tips over progressie"></button></div>
      <div class="toggle"><span class="grow"><b>Medailles delen met je Samen-groepen</b><br><small class="muted">Wie in je groepen zit, ziet welke medaille je haalde.</small></span><button type="button" class="sw ${instel().delenMed ? 'on' : ''}" data-zet="delenMed" aria-label="Medailles delen"></button></div>
      <div class="toggle"><span class="grow"><b>Krachtcijfers delen met je Samen-groepen</b><br><small class="muted">Voor de ranglijst bij Hoe sterk ben je? (bankdrukken, squat, deadlift …).</small></span><button type="button" class="sw ${instel().delenKracht ? 'on' : ''}" data-zet="delenKracht" aria-label="Krachtcijfers delen"></button></div>
      <label class="f">Geslacht <small class="muted">(voor de vergelijking met krachtstandaarden)</small><div class="seg" id="sgs">${[['man', 'Man'], ['vrouw', 'Vrouw']].map(([k, n]) => `<button type="button" data-gs="${k}" class="${instel().geslacht === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
      <button class="btn q wide" type="button" id="ssubs">Eigen subcategorieën</button>
      <label class="f">Weergave<div class="seg" id="sth">${[['auto', 'Automatisch'], ['donker', 'Donker'], ['licht', 'Licht']].map(([k, n]) => `<button type="button" data-t="${k}" class="${thema() === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
      <button class="btn q wide" type="button" id="sxls">${icon('download')}Exporteren naar Excel</button>
      <button class="btn q wide" type="button" id="simp">📋 Logboek plakken (importeren)</button>
      <button class="btn q wide" type="button" id="sweeg">⚖️ Weegschaal koppelen (iPhone)</button>
      <div class="card"><b>Jouw fitnesscode</b><p class="muted small" style="margin:4px 0 10px">Dit is je account. Alles staat versleuteld in je eigen database (Firebase); met deze code zie je hetzelfde in de webversie op je iPhone of laptop, of op een nieuwe telefoon. Deel hem met niemand.</p>
        <div class="codebox">${esc(DB.prettyCode(DB.code))}</div>
        <div class="btns"><button class="btn q" type="button" id="scopy">${icon('copy')}Kopiëren</button><button class="btn q" type="button" id="skoppel">Andere code</button></div>
        <div class="muted small" style="margin-top:8px">Opslag: ${opslagTekst(s)}</div></div>
      <details class="card"><summary>Hoe rekent de app?</summary><div class="small" style="line-height:1.55;margin-top:8px">
        <p><b>Geschatte 1RM</b> met de formule van Wathan (in vergelijkend onderzoek een van de nauwkeurigste): 1RM = gewicht × 100 ÷ (48,8 + 53,8 × e<sup>−0,075 × herhalingen</sup>). Met RIR aan tellen de herhalingen over mee. Alleen sets tot 12 herhalingen; 1 herhaling = het gewicht zelf.</p>
        <p><b>ROM:</b> alleen volledige ROM telt voor records, 1RM en progressie. Gedeeltelijke en aangepaste ROM zie je in de historie en tellen mee in je volume.</p>
        <p><b>Volume</b> = gewicht × herhalingen (drop-set-stappen tellen mee). Cheat en half reps tellen niet. Een indirect getrainde spiergroep krijgt een halve set. Sets op tijd (bv. plank) tellen als set, niet in volume of 1RM; daar is het record de langste tijd.</p>
        <p><b>Progressie:</b> begin = beste van je eerste training in de periode (vanaf 6 trainingen: de eerste twee), nu = beste van je laatste. Records: je eerste keer is de beginstand.</p>
        <p><b>Verbanden</b> zijn samenhang in jouw gegevens, geen oorzaak. Ze verschijnen vanaf het eerste datapunt, met het aantal erbij.</p>
        <p><b>Dagcheck:</b> één keer per dag, ook op rustdagen: spierpijn en vermoeidheid per spiergroep of subcategorie (geen, gemiddeld, veel). Meerdere sessies op één dag tellen als één training.</p>
        <p><b>Tips</b> volgen het gangbare onderzoek: per spiergroep ongeveer 2× per week en ±10–20 harde sets per week. Het blijven tips: jij beslist.</p>
        <p><b>Vergelijken:</b> krachtstandaarden van Strength Level (miljoenen gelogde lifts), per geslacht en lichaamsgewicht. 'Normale mens' = hun niveau Beginner (ongeveer iemand die niet traint maar de oefening goed kan doen), 'sporter' = de middelste van de mensen die trainen.</p></div></details>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', async e => {
    if (e.target.closest('#srir')) { const on = !rirAan(); DB.put('instel', 'cfg', Object.assign({}, instel(), { rir: on })); e.target.closest('#srir').classList.toggle('on', on); bezigId = null; render(); return; }
    const z = e.target.closest('[data-zet]'); if (z) { const k = z.dataset.zet, on = !instel()[k]; zetInstel({ [k]: on }); z.classList.toggle('on', on); if (k === 'delenKracht') { D.set('fit-kracht-gedeeld', ''); krachtDelen(true); } render(); return; }
    const gs = e.target.closest('[data-gs]'); if (gs) { zetInstel({ geslacht: gs.dataset.gs }); $$('#sgs [data-gs]', sh.el).forEach(b => b.classList.toggle('on', b === gs)); render(); return; }
    const t = e.target.closest('[data-t]'); if (t) { zetThema(t.dataset.t); $$('#sth [data-t]', sh.el).forEach(b => b.classList.toggle('on', b === t)); return; }
    if (e.target.closest('#scopy')) return kopieerCode();
    const k = e.target.closest('#ssubs, #sxls, #simp, #skoppel, #sweeg');
    if (k) { sh.close(null); return INSTEL_DOOR[k.id](); }
  });
}
/** Knoppen in de instellingen die het blad sluiten en iets anders openen. */
const INSTEL_DOOR = { ssubs: () => eigenSubsSheet(), sxls: () => exporteer(), simp: () => importeer(), skoppel: () => andereCode(), sweeg: () => weegUitleg() };

// ================================================================= WEEGSCHAAL (idee van Robin)
// Fitdays zet je gewicht in Apple Gezondheid; een webpagina kan daar niet bij. Een Opdracht op de iPhone wel: die opent
// fitness/index.html#gewicht=82.4 en dan zet Fitness het hier als meting neer (rekenwerk in weegschaal.js).
const WEB_FITNESS = 'https://woetoe.github.io/W2-apps-uitgifte/web/fitness/index.html';
/** Het adres van deze pagina in de webversie (zo klopt het altijd); in de app het vaste adres van de webversie. */
const weegAdres = () => (D.inApp ? WEB_FITNESS : location.href.split(/[?#]/)[0]) + '#gewicht=';
/** Bij het openen: staat er een gewicht in het adres? Dan opslaan, uit het adres halen en Lichaam laten zien. */
function weegUitAdres() {
  const W = window.FitWeeg, m = W && W.uitAdres(location.hash, location.search, nu());
  if (!m) return;
  history.replaceState(null, '', W.schoonAdres(location.pathname, location.search, '') + '#lichaam');
  tab = 'lichaam'; scherm = null;
  if (m.fout != null) { toast('⚖️ Geen geldig gewicht in de link ("' + String(m.fout).slice(0, 24) + '"). Kijk de Opdracht na (tandwiel › Weegschaal koppelen).', 6000); return; }
  // nieuwe browser zonder gegevens (de Opdracht opent Safari, niet de app op je beginscherm): eerst vragen
  if (!DB.cfg || (!trs().length && !mets().length)) { weegNieuw(m); return; }
  weegZet(m);
}
const weegTekst = m => F.fmt(m.kg, 1) + ' kg' + (m.vet != null ? ' (vet ' + F.fmt(m.vet, 1) + '%)' : '');
function weegZet(m) {
  const dag = F.dagKey(m.datum) === vandaag() ? '' : ' (' + datum(m.datum) + ')';
  const al = window.FitWeeg.dubbel(mets(), m);
  if (al) {
    if (m.vet != null && !F.num(al.vet)) DB.put('metingen', al.id, Object.assign({}, al, { vet: m.vet }));
    toast('⚖️ ' + F.fmt(m.kg, 1) + ' kg stond al bij je metingen' + (dag || ' van vandaag'), 4500);
    return;
  }
  DB.put('metingen', window.FitWeeg.meetId(m), Object.assign({ datum: m.datum, kg: m.kg, bron: 'weegschaal' }, m.vet != null ? { vet: m.vet } : {}));
  toast('⚖️ ' + weegTekst(m) + ' van je weegschaal opgeslagen' + dag, 4500);
}
async function weegNieuw(m) {
  const r = await sheet('⚖️ Gewicht van je weegschaal', `<div class="codebox">${esc(weegTekst(m))}</div>
      <p class="muted small" style="margin:10px 0 0">In deze browser staan nog geen Fitness-gegevens. Gebruik je Fitness al op je telefoon of als app op je beginscherm? Koppel dan eerst je fitnesscode (staat bij het tandwiel), anders komt dit gewicht in een nieuw, leeg account.</p>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Code koppelen', value: 'code', kind: 'q' }, { label: 'Opslaan', value: 'ok' }]).done;
  if (!r || !r.value) return;
  if (r.value === 'code' && !(await andereCode())) return weegNieuw(m);
  weegZet(m);
}
/** Uitleg: een Opdracht maken die het laatste gewicht uit Gezondheid naar Fitness stuurt. */
function weegUitleg() {
  const adres = weegAdres();
  const s = sheet('⚖️ Weegschaal koppelen (iPhone)', `
      ${D.inApp ? '<div class="notice">Dit is voor de <b>iPhone</b> (webversie in Safari). Op Android vul je je gewicht in bij Lichaam. Stuur Robin of wie het wil gebruiken het adres hieronder.</div>' : ''}
      <p class="muted small" style="margin:0">Je weegschaal-app (bv. Fitdays) zet je gewicht in Apple Gezondheid. Een webpagina kan Gezondheid niet lezen, een <b>Opdracht</b> wel: die stuurt je laatste gewicht met één tik naar Fitness.</p>
      <div class="card weeg"><b>Het adres voor de Opdracht</b><div class="adres" id="wadres">${esc(adres)}</div>
        <button class="btn q wide" type="button" id="wcopy">${icon('copy')}Adres kopiëren</button></div>
      <ol class="stappen">
        <li>Open de app <b>Opdrachten</b> (Shortcuts) en tik op <b>＋</b>.</li>
        <li>Voeg de actie <b>Zoek naar gezondheidsgegevens</b> toe (Find Health Samples). Kies <b>Gewicht</b>, sorteer op <b>Begindatum</b>, <b>Nieuwste eerst</b>, en zet <b>Limiet</b> aan op <b>1</b>.</li>
        <li>Voeg de actie <b>Open URL's</b> toe. Plak het adres hierboven en zet er direct achter de variabele <b>Gezondheidsgegevens</b>. Tik op die variabele en kies <b>Waarde</b>.</li>
        <li>Noem de opdracht bv. <b>Weegschaal</b> en tik op <b>Gereed</b>. Eerste keer: geef toestemming voor Gezondheid.</li>
      </ol>
      <div class="card"><b>Tip: één tik of vanzelf</b><div class="small" style="margin-top:4px;line-height:1.5">Zet hem op je beginscherm (tik op de naam bovenaan › <b>Zet op beginscherm</b>). Of laat hem vanzelf lopen: Opdrachten › <b>Automatisering</b> › ＋ › <b>App</b> › Fitdays › <b>Is gesloten</b> › <b>Voer direct uit</b> › kies Weegschaal. Dan opent Fitness na het wegen met je nieuwe gewicht.</div></div>
      <details class="card"><summary>Extra: datum en vetpercentage</summary><div class="small" style="margin-top:8px;line-height:1.5">
        <p style="margin:0 0 6px"><b>Datum</b> (aanrader bij een automatisering): zet achter de waarde <b>&amp;datum=</b> met de variabele Gezondheidsgegevens › <b>Begindatum</b> (datumnotatie ISO 8601). Dan komt een oude weging niet bij vandaag.</p>
        <p style="margin:0 0 6px"><b>Vetpercentage:</b> nog een actie Zoek naar gezondheidsgegevens met <b>Vetpercentage</b>, en in het adres <b>&amp;vet=</b> met die Waarde.</p>
        <p style="margin:0">Voorbeeld: <span class="adres-klein">…/fitness/index.html#gewicht=82,4&amp;vet=18,2&amp;datum=2026-12-27</span></p></div></details>
      <p class="muted small" style="margin:0">Twee keer hetzelfde gewicht op één dag telt als één meting. Gebruik je Fitness als app op je beginscherm? Een Opdracht opent Safari: zet daar één keer je fitnesscode (tandwiel › Andere code), dan zie je overal hetzelfde.</p>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]);
  $('#wcopy', s.el).onclick = async () => {
    try { await navigator.clipboard.writeText(adres); toast('Adres gekopieerd'); } catch (x) { toast('Houd het adres ingedrukt om te kopiëren'); }
  };
}
async function kopieerCode() {
  try { await navigator.clipboard.writeText(DB.prettyCode(DB.code)); toast('Code gekopieerd'); } catch (x) { toast('Houd de code ingedrukt om te kopiëren'); }
}
async function andereCode() {
  const r = await sheet('Code van een ander apparaat', `<p class="muted" style="margin:0">Plak de fitnesscode van je telefoon (Fitness › tandwiel). Daarna zie je hier dezelfde trainingen. Wat op dit apparaat stond onder de huidige code blijft in Firebase bewaard bij die code.</p><input class="in" name="code" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="off" autocapitalize="characters"><p class="muted small" style="margin:0">Huidige code: ${esc(DB.prettyCode(DB.code))}</p>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Koppelen', value: 'ok' }], { focus: true }).done;
  if (r.value !== 'ok') return false;
  try { toast('Bezig…', 8000); const n = await DB.koppel(r.form.code); toast(n + ' training' + (n === 1 ? '' : 'en') + ' gevonden'); bezigId = null; render(); return true; }
  catch (e) {
    if (e.leeg && await bevestig('Bij deze code staat nog niets. Toch deze code gebruiken (bv. om opnieuw te beginnen)?', 'Gebruiken')) { await DB.koppel(r.form.code, { leegMag: true }); render(); return true; }
    else if (!e.leeg) toast(e.message, 4000);
    return false;
  }
}
// Logboek uit je notities plakken (idee van Robin): eerst laten zien wat er herkend is, pas daarna bewaren.
const isKeuze = (r, w) => Boolean(r) && r.value === w;
const meer = (n, woord) => n + ' ' + woord + (n === 1 ? '' : 'en');
function importPeriode(g) {
  if (!g.trainingen.length) return '';
  const dj = { day: 'numeric', month: 'short', year: 'numeric' };
  return datum(F.dagMs(g.trainingen[0].dag), dj) + ' t/m ' + datum(F.dagMs(g.trainingen[g.trainingen.length - 1].dag), dj);
}
/** De namen die je in het overzicht veranderde: {oud: nieuw}. */
function hernoemd(namen, form) {
  const hernoem = {};
  namen.forEach(([n], i) => { const v = String((form || {})['n' + i] || '').trim(); if (v && v !== n) hernoem[n] = v.slice(0, 50); });
  return hernoem;
}
/** Wat er uit het geplakte logboek herkend is, met de namen van de oefeningen om aan te passen. */
function herkendHTML(g, proef, namen) {
  const sets = proef.trainingen.reduce((a, x) => a + x.t.oefeningen.reduce((b, o) => b + o.sets.length, 0), 0);
  const van = importPeriode(g);
  return `
      <div class="card" style="margin:0"><b>${proef.trainingen.length} training${proef.trainingen.length === 1 ? '' : 'en'}</b>${van ? ' · ' + esc(van) : ''} · ${sets} sets<br><b>${proef.metingen.length} meting${proef.metingen.length === 1 ? '' : 'en'}</b> (gewicht${proef.metingen.some(x => Object.keys(x.m).length > 2) ? ' en omvang' : ''})
        ${proef.dubbel.length ? `<br><span class="muted small">${proef.dubbel.length} dag(en) overgeslagen: daar heb je al een training.</span>` : ''}
        ${proef.zonderKg.length ? `<br><span class="muted small">${proef.zonderKg.length} meting(en) zonder gewicht overgeslagen (Fitness rekent met je gewicht).</span>` : ''}</div>
      ${namen.length ? `<p class="muted small" style="margin:10px 0 4px">Oefeningen: pas een naam aan als dat nodig is (bv. "Singles" → "Preacher curl single"). Twee keer dezelfde naam wordt één oefening.</p>
      <div class="list">${namen.map(([n, k], i) => `<label class="f" style="margin:0"><span class="muted small">${esc(n)} · ${k}×</span><input class="in" name="n${i}" value="${esc(n)}" autocomplete="off"></label>`).join('')}</div>` : ''}
      ${g.overgeslagen.length ? `<details class="card" style="margin-top:10px"><summary>Niet ingelezen (${g.overgeslagen.length} regels)</summary><div class="small muted" style="margin-top:6px;line-height:1.5;white-space:pre-wrap">${esc(g.overgeslagen.slice(0, 300).join('\n'))}${g.overgeslagen.length > 300 ? '\n…' : ''}</div></details>` : ''}`;
}
async function importeer(vorige) {
  const FI = window.FitImport; if (!FI) return toast('Importeren is er nog niet');
  const r1 = await sheet('Logboek plakken', `<p class="muted small" style="margin:0">Plak je trainingen uit je notities. Per oefening een regel met de naam, daaronder per keer een regel als <b>4/10 91,4: 7x91,3 - 6x91,3 - 13x71,3</b> (datum, je gewicht of ?, dan herhalingen x kg). Een kopje "Day 1" wordt de naam van de training, "dropset 5x50" hoort bij de set ervoor. Na een kopje <b>Measurements</b> lezen we metingen: een datum op een eigen regel, daaronder Weight, Waist, Chest, Arm, Thigh of Hip.</p>
      <textarea class="in" name="tekst" rows="10" placeholder="Day 1&#10;Incline bench&#10;4/10 91,4: 7x91,3 - 6x91,3&#10;11/10 ?: 8x91,3 - 6x91,3">${esc(vorige || '')}</textarea>
      <p class="muted small" style="margin:0">Je ziet eerst wat er herkend is. Dagen waarop je al een training hebt, worden overgeslagen.</p>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Lezen', value: 'ok' }], { focus: true }).done;
  if (!isKeuze(r1, 'ok')) return;
  const tekst = String(r1.form.tekst || '');
  const g = FI.lees(tekst, { nu: nu() });
  if (!g.trainingen.length && !g.metingen.length) { toast('Daar herkende ik niets in. Staat er een datum als 4/10 en sets als 7x91,3?', 4500); return importeer(tekst); }
  const proef = FI.maakKlaar(g, { Fit: F, bestaand: trs(), metBestaand: mets() });
  const namen = Object.entries(g.namen).sort((a, b) => b[1] - a[1]);
  const r2 = await sheet('Wat er herkend is', herkendHTML(g, proef, namen),
    [{ label: 'Terug', value: 'terug', kind: 'q' }, { label: 'Importeren', value: 'ok' }]).done;
  if (isKeuze(r2, 'terug')) return importeer(tekst);
  if (!isKeuze(r2, 'ok')) return;
  const k = FI.maakKlaar(g, { Fit: F, uid, hernoem: hernoemd(namen, r2.form), bestaand: trs(), metBestaand: mets() });
  k.trainingen.forEach(x => DB.put('trainingen', x.id, x.t));
  k.metingen.forEach(x => DB.put('metingen', x.id, x.m));
  toast(meer(k.trainingen.length, 'training') + ' en ' + meer(k.metingen.length, 'meting') + ' geïmporteerd', 4000);
  render();
}
async function exporteer() {
  if (!trs().length && !mets().length) return toast('Nog niets om te exporteren');
  try {
    const bladen = F.exportRijen(trs(), mets(), rirAan(), dagen());
    const bew = medBewaard(), med = [['Medaille', 'Soort', 'Wat', 'Behaald op']];
    FM.medailles(trs(), mets(), dagen(), { koppel: instel().koppel }).filter(m => m.heb).forEach(m => med.push([m.e + ' ' + m.naam, FM.SOORTEN[m.soort], m.uitleg, bew[m.id] ? new Date(bew[m.id]) : '']));
    bladen.push({ naam: 'Medailles', rijen: med });
    const u8 = XLSXW.maak(bladen);
    let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    const st = await D.saveAs('Fitness ' + F.dagKey(nu()) + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', btoa(s));
    if (st === 'ok') toast('Excel-bestand bewaard');
    else if (st === 'error') toast('Bewaren lukte niet', 4000);
  } catch (e) { toast('Exporteren lukte niet: ' + (e.message || e), 4000); }
}
