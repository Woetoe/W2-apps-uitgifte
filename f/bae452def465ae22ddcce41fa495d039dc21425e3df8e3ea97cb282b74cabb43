// judo: het examenschema op het scherm (rekenen gebeurt in schema.js). Alleen functies; ze draaien pas als pagina.js geladen is.
/* global data, save, render, delen, st, keyOf, sheet, esc, $, $$, icon, toast, bevestig, D, prog, techDelen, herbereken, STATUS, view, termStand */
/* exported schemaKaart, schemaMaak, weekBlad, weekVink, planNu */

const planInfo = () => ({ vandaag: D.date.today(), examen: data.examen.datum || '', programma: data.programma });
/** De week van nu uit het schema, of null als er geen (kloppend) schema is. */
const planNu = () => data.plan ? JudoSchema.dezeWeek(data.plan, D.date.today()) : null;
const namen = () => { const m = new Map(); techDelen().forEach(d => d.items.forEach(it => m.set(keyOf(d.id, it.n), { d, it }))); return m; };

function schemaMaak() {
  const items = [].concat(...techDelen().map(d => d.items.map(it => { const k = keyOf(d.id, it.n); return { k, blok: d.blok, s: st(k) }; })));
  data.plan = JudoSchema.maak({ ...planInfo(), items });
  save(); render();
  toast(`Schema van ${data.plan.weken.length} ${data.plan.weken.length === 1 ? 'week' : 'weken'} staat klaar.`);
}

const weekTitel = w => `${D.date.nice(w.ma, { day: 'numeric', month: 'short' })} – ${D.date.nice(JudoSchema.plus(w.ma, 6), { day: 'numeric', month: 'short' })}`;
function weekItems(w, m) {
  const blok = b => w.k.filter(k => m.has(k) && m.get(k).d.blok === b);
  return ['tachi', 'ne', 'kata'].map(b => { const l = blok(b); return l.length ? `<h4>${JudoEisen.BLOKKEN[b]}</h4>${l.map(k => { const x = m.get(k); return `<button type="button" class="check${w.af[k] ? ' on' : ''}" data-wk="${esc(w.ma)}|${esc(k)}"><span class="box">${w.af[k] ? icon('check') : ''}</span><span class="t">${esc(x.it.n)}<small>${esc(data.keuze[k] || x.d.naam)}</small></span></button>`; }).join('')}` : ''; }).join('');
}

function schemaKaart() {
  const info = planInfo();
  if (!data.plan) {
    return `<div class="card acc"><b class="kop">Schema naar je examen</b><div class="muted small">De app verdeelt alles wat nog niet zit over de weken tot je ${esc(prog().naam)}: staand, grond en kata door elkaar. Eerst leren, dan verdiepen, dan proefexamens.${info.examen ? '' : ' Zonder examendatum wordt het een schema van 12 weken.'}</div>
      <div class="btns" style="margin-top:10px">${info.examen ? '' : '<button class="btn q" data-act="exam" type="button">Examendatum</button>'}<button class="btn" data-act="plan" type="button">Maak mijn schema</button></div></div>`;
  }
  const w = planNu(), m = namen(), ok = JudoSchema.klopt(data.plan, info);
  const waarschuwing = ok ? '' : `<div class="notice">Je schema hoort bij een andere dan of examendatum, of is afgelopen. <button class="linkje" data-act="plan" type="button">Maak een nieuw schema</button></div>`;
  return waarschuwing + (w ? dezeWeekKaart(w, m) : '') + komendeWeken(m);
}
function dezeWeekKaart(w, m) {
  const f = JudoSchema.FASEN[w.fase], i = data.plan.weken.indexOf(w), l = w.k.filter(k => m.has(k)), af = l.filter(k => w.af[k]).length;
  return `<div class="card plan"><div class="rij"><b class="kop grow">${f.emoji} Week ${i + 1} van ${data.plan.weken.length} · ${f.naam}</b><span class="muted small">${af}/${l.length}</span></div>
    <div class="muted small">${f.uitleg}</div><div class="bar" style="margin:10px 0 4px"><i style="width:${l.length ? af / l.length * 100 : 0}%"></i></div>
    ${weekItems(w, m) || '<p class="muted small">Niets gepland. Voeg zelf iets toe, of herhaal wat je lekker vindt.</p>'}
    <div class="btns" style="margin-top:12px"><button class="btn q" data-week="${esc(w.ma)}" type="button">${icon('edit')}Aanpassen</button>${w.fase === 'examen' ? '<button class="btn" data-act="proef" type="button">🎯 Proefexamen</button>' : '<button class="btn" data-termen="1" type="button">Termen oefenen</button>'}</div></div>`;
}
function komendeWeken(m) {
  const nu = D.date.today(), l = data.plan.weken.filter(w => w.ma > nu);
  return `<div class="part${data.open.weken ? ' open' : ''}"><div class="hd" data-toggle="weken"><div class="grow"><b>Volgende weken</b></div><span class="cnt">${l.length}</span></div><div class="body">
    ${l.map(w => { const f = JudoSchema.FASEN[w.fase], n = w.k.filter(k => m.has(k)); return `<button type="button" class="wkr" data-week="${esc(w.ma)}"><span class="wd">${esc(weekTitel(w))}<small>${f.emoji} ${f.naam}</small></span><span class="grow">${esc(n.map(k => m.get(k).it.n).join(', ') || 'Vrij')}</span></button>`; }).join('') || '<p class="uit">Dit is de laatste week.</p>'}
    <div class="btns" style="margin-top:10px"><button class="btn q" data-act="planopnieuw" type="button">${icon('refresh')}Opnieuw verdelen</button><button class="btn danger" data-act="planweg" type="button">Schema weg</button></div></div></div>`;
}

/** Afvinken in de weekkaart: geldt als geoefend, en haalt een techniek van "nog niet" naar "oefenen". */
function weekVink(v) {
  const i = v.indexOf('|'), w = data.plan.weken.find(x => x.ma === v.slice(0, i)), k = v.slice(i + 1);
  if (!w) return;
  if (w.af[k]) { delete w.af[k]; if (data.los[k] === D.date.today()) delete data.los[k]; }
  else { w.af[k] = 1; data.los[k] = D.date.today(); if (!st(k)) data.status[k] = 1; }
  herbereken(); save(); render();
}

/** Zelf kiezen wat er in een week staat. */
async function weekBlad(ma) {
  const w = data.plan.weken.find(x => x.ma === ma), sel = new Set(w.k);
  const b = sheet('Week van ' + weekTitel(w), `<input class="in" id="wz" placeholder="Zoeken, bv. uchi-mata"><div class="pick hoog">${techDelen().map(d => `<div data-grp><h4>${esc(d.naam)}</h4><div class="chips">${d.items.map(it => { const k = keyOf(d.id, it.n); return `<button type="button" class="chip${sel.has(k) ? ' on' : ''}" data-k="${esc(k)}" data-z="${esc((it.n + ' ' + d.naam).toLowerCase())}">${esc(it.n)}</button>`; }).join('')}</div></div>`).join('')}</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }], { focus: false });
  b.el.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (c) { const k = c.dataset.k; if (!sel.delete(k)) sel.add(k); c.classList.toggle('on', sel.has(k)); } });
  $('#wz', b.el).addEventListener('input', e => zoekChips(b.el, e.target.value));
  if ((await b.done).value !== 'ok') return;
  w.k = [...sel];
  Object.keys(w.af).forEach(k => { if (!sel.has(k)) delete w.af[k]; });
  save(); render();
}
function zoekChips(el, q) {
  q = q.trim().toLowerCase();
  $$('[data-z]', el).forEach(c => { c.hidden = !!q && !c.dataset.z.includes(q); });
  $$('[data-grp]', el).forEach(g => { g.hidden = !$$('[data-z]', g).some(c => !c.hidden); });
}
