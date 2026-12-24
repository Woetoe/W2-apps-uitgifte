// abonnementen: het script van de pagina. Het rekenwerk staat in abo.js.
'use strict';
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI, D = W2D, A = window.Abo, app = $('#app');
$('#back').innerHTML = icon('back'); $('#fab').innerHTML = icon('plus'); D.recent('abonnementen');
let data = { l: ((D.get('abonnementen', null) || {}).l || []).map(A.abo).filter(Boolean) };
const eur = x => x.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' }), dag = d => D.date.nice(d, { day: 'numeric', month: 'short', year: 'numeric' }), nu = () => D.date.today();
function bewaar() { D.set('abonnementen', data); W2.publish('herinneringen-abonnementen', A.herinneringen(data.l, nu())); render(); }
function sub(a) { const o = A.opzegVoor(a, nu()), v = A.volgende(a, nu()), od = o ? D.date.days(o) : null; return a.stop ? (A.loopt(a, nu()) ? 'Opgezegd, loopt tot ' : 'Gestopt op ') + dag(a.stop) : od != null && od <= 60 ? `<span class="let">Opzeggen kan tot en met ${esc(dag(o))}</span>` : v ? 'Volgende betaling ' + esc(dag(v)) : esc(A.GROEPEN[a.groep][0]); }
const rij = a => `<button class="row${A.loopt(a, nu()) ? '' : ' uit'}" type="button" data-id="${esc(a.id)}"><span class="ico">${A.GROEPEN[a.groep][1]}</span><span class="grow"><b>${esc(a.naam)}</b><span class="sub">${sub(a)}</span></span><span class="end num"><b>${eur(a.bedrag / a.met)}</b>${A.PER[a.per][0]}</span></button>`;
function render() {
  if (!data.l.length) { app.innerHTML = '<div class="empty"><b>Wat loopt er allemaal?</b>Zet je abonnementen erin. Je ziet wat ze samen kosten en krijgt een seintje voordat je moet opzeggen. Dit blijft op je eigen telefoon.<br><button class="btn" type="button" data-nieuw>Eerste abonnement</button></div>'; return; }
  const s = A.samen(data.l, nu()), aan = data.l.filter(a => A.loopt(a, nu())).sort((a, b) => A.perJaar(b) - A.perJaar(a)), uit = data.l.filter(a => !A.loopt(a, nu())), top = s.groepen.length ? s.groepen[0][1] : 1;
  app.innerHTML = `<div class="card acc" style="text-align:center"><div class="mega">${eur(s.maand)}</div><div class="muted">per maand, dat is ${eur(s.jaar)} per jaar</div></div>
    ${s.groepen.length > 1 ? `<div class="card balk">${s.groepen.map(([k, x]) => `<div><span>${A.GROEPEN[k][1]} ${A.GROEPEN[k][0]}</span><b class="num">${eur(x)}</b><i style="width:${Math.max(2, x / top * 100).toFixed(1)}%"></i></div>`).join('')}</div>` : ''}<div class="list">${aan.map(rij).join('')}</div>${uit.length ? `<h2>Gestopt</h2><div class="list">${uit.map(rij).join('')}</div>` : ''}`;
}
async function form(a) {
  const n = !a; a = a || { per: 'maand', groep: 'kijk', met: 1, opzeg: 30, dag: nu() }; const op = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  const r = await sheet(n ? 'Abonnement erbij' : 'Aanpassen', `<label class="f">Naam<input class="in" name="naam" maxlength="60" value="${esc(a.naam || '')}" placeholder="Streamingdienst"></label><div class="grid2"><label class="f">Bedrag<input class="in" name="bedrag" inputmode="decimal" value="${a.bedrag != null ? String(a.bedrag).replace('.', ',') : ''}" placeholder="0,00"></label><label class="f">Hoe vaak?<select class="in" name="per">${op(Object.entries(A.PER).map(([k, x]) => [k, x[0]]), a.per)}</select></label></div>
    <label class="f">Soort<select class="in" name="groep">${op(Object.entries(A.GROEPEN).map(([k, x]) => [k, x[1] + ' ' + x[0]]), a.groep)}</select></label><label class="f">Met hoeveel mensen deel je het?<input class="in" name="met" inputmode="numeric" value="${a.met}"></label><label class="f">Datum van een betaling (mag leeg)<input class="in" type="date" name="dag" value="${esc(a.dag || '')}"></label>
    <div class="grid2"><label class="f">Contract tot (mag leeg)<input class="in" type="date" name="tot" value="${esc(a.tot || '')}"></label><label class="f">Opzegtermijn<select class="in" name="opzeg">${op([[0, 'Geen'], [14, '14 dagen'], [30, '1 maand'], [60, '2 maanden'], [90, '3 maanden']], a.opzeg)}</select></label></div><label class="f">Notitie<input class="in" name="notitie" maxlength="300" value="${esc(a.notitie || '')}" placeholder="Klantnummer, hoe opzeggen"></label>`,
  [{ label: n ? 'Annuleren' : 'Verwijderen', value: n ? null : 'weg', kind: n ? 'q' : 'danger' }, { label: 'Bewaren', value: 'ok', check: f => (!f.naam.trim() ? 'Vul de naam in.' : !/^\d+([.,]\d{1,2})?$/.test(f.bedrag.trim()) ? 'Vul het bedrag in, zoals 12,99.' : !(+f.met >= 1 && +f.met <= 20) ? 'Vul bij mensen een getal in van 1 tot 20.' : '') }]).done;
  if (r.value === 'weg') { if (await bevestig(`<b>${esc(a.naam)}</b> helemaal weghalen?`, 'Weghalen', true)) { data.l = data.l.filter(x => x.id !== a.id); bewaar(); } return; }
  if (r.value !== 'ok') return; const x = A.abo(Object.assign({}, a, r.form, { id: a.id || D.uid(), bedrag: r.form.bedrag.trim().replace(',', '.') })); data.l = data.l.filter(y => y.id !== x.id).concat(x); bewaar();
  if (x.tot && W2.notify.available() && W2.notify.status() === 'ask') W2.notify.ask();
}
async function bekijk(a) {
  const o = A.opzegVoor(a, nu()), v = A.volgende(a, nu());
  const r = await sheet(a.naam, `<div class="info">${[['Kost', `${eur(a.bedrag)} ${A.PER[a.per][0]}`], ['Jouw deel per jaar', eur(A.perJaar(a))], ['Gedeeld met', a.met > 1 ? a.met + ' mensen samen' : ''], ['Volgende betaling', v && dag(v)], ['Contract tot', a.tot && dag(a.tot)], ['Opzeggen kan tot en met', o && dag(o)], ['Opgezegd per', a.stop && dag(a.stop)], ['Notitie', a.notitie]].filter(x => x[1]).map(x => `<div><span>${x[0]}</span><span>${esc(x[1])}</span></div>`).join('')}</div>`, [{ label: 'Aanpassen', value: 'pas', kind: 'q' }, { label: a.stop ? 'Loopt weer' : 'Opgezegd', value: 'stop' }]).done;
  if (r.value === 'pas') { form(a); return; } if (r.value !== 'stop') return;
  if (a.stop) a.stop = ''; else { const q = await sheet('Tot wanneer loopt het nog?', `<label class="f">Laatste dag<input class="in" type="date" name="d" value="${esc(a.tot || v || nu())}"></label>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => (f.d ? '' : 'Kies een datum.') }]).done; if (q.value !== 'ok') return; a.stop = q.form.d; toast(`Scheelt ${eur(A.perJaar(a))} per jaar`); }
  bewaar();
}
$('#fab').onclick = () => form(null);
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('nieuw' in b.dataset) form(null); else { const a = data.l.find(x => x.id === b.dataset.id); if (a) bekijk(a); } });
render(); W2.publish('herinneringen-abonnementen', A.herinneringen(data.l, nu()));
