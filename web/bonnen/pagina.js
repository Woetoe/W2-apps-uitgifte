// bonnen: het script van de pagina. De regels staan in bonnen.js, het delen in ../w2lijst.js.
'use strict';
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI, D = W2D, B = window.Bonnen, app = $('#app');
let zoek = '';
const L = W2Lijst({ kind: 'bonnen', fotos: 'w2-bonnen-foto', schoon: { b: B.bon }, teken: () => render() });
const eur = x => x.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' }), dag = d => D.date.nice(d, { day: 'numeric', month: 'short', year: 'numeric' }), LEEG = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
$('#fab').innerHTML = icon('plus');
function zin(b) {
  const s = B.stand(b, D.date.today()), n = (x, t) => (x === 0 ? t + ' tot en met vandaag' : `${t} nog ${x} ${x === 1 ? 'dag' : 'dagen'}`);
  return [s.ruil != null && s.ruil >= 0 ? n(s.ruil, 'Ruilen') : '', s.garantie == null ? '' : s.garantie < 0 ? 'Garantie voorbij' : s.garantie <= 60 ? n(s.garantie, 'Garantie') : 'Garantie tot ' + dag(B.garantieTot(b))].filter(Boolean).join(' · ');
}
function render() {
  const nu = D.date.today(), alle = L.soort('b'), q = zoek.toLowerCase(), l = alle.filter(b => !q || [b.naam, b.winkel, b.notitie].join(' ').toLowerCase().includes(q)).sort((a, b) => (B.stand(b, nu).let ? 1 : 0) - (B.stand(a, nu).let ? 1 : 0) || (b.datum || '').localeCompare(a.datum || '') || b.t - a.t);
  const had = document.activeElement && document.activeElement.id === 'zk';
  app.innerHTML = alle.length ? `${alle.length > 5 || zoek ? `<input class="in" id="zk" type="search" placeholder="Zoek op wat of waar" value="${esc(zoek)}" aria-label="Zoeken">` : ''}<div class="list">${l.map(b => `<button class="row${B.stand(b, nu).let ? ' let' : ''}" type="button" data-id="${esc(b.id)}"><span class="ico bon">${b.foto ? `<img data-ph="${esc(b.foto)}" alt="" src="${LEEG}">` : '🧾'}</span><span class="grow"><b>${esc(b.naam)}</b><span class="sub">${[b.winkel, b.datum && dag(b.datum)].filter(Boolean).map(esc).join(' · ')}</span><span class="sub gar">${esc(zin(b))}</span></span>${b.bedrag ? `<span class="end num">${eur(b.bedrag)}</span>` : ''}</button>`).join('')}</div>${l.length ? '' : '<div class="empty">Niets gevonden met die woorden.</div>'}`
    : '<div class="empty"><b>Nooit meer een bon kwijt</b>Maak een foto van de bon. De app onthoudt tot wanneer je kunt ruilen en tot wanneer de garantie loopt, en waarschuwt je op tijd.<br><button class="btn" type="button" data-nieuw>Eerste bon</button></div>';
  if (had) { const v = $('#zk'); v.focus(); v.setSelectionRange(zoek.length, zoek.length); }
  L.plaatjes(); if (!L.GROEP) W2.publish('herinneringen-bonnen', B.herinneringen(alle, nu));
}
async function nieuw() {
  const foto = await new Promise(ok => { const s = sheet('Bon erbij', '<button class="btn wide" type="button" data-f>📷 Foto van de bon</button>', [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Zonder foto', value: 'leeg', kind: 'q' }]); let bezig = false;
    s.el.querySelector('[data-f]').onclick = () => { bezig = true; W2Lijst.kiesFoto(1500).then(p => { if (p) ok(p); }); s.close('foto'); }; s.done.then(r => { if (!bezig) ok(r.value === 'leeg' ? '' : null); }); });
  if (foto == null) return; let gelezen = {};
  if (foto && window.W2AI && W2AI.klaar()) { toast('De bon wordt gelezen…', 60000); try { gelezen = B.uitFoto(await W2AI.tool({ tool: B.TOOL, tekst: B.vraag(D.date.today()), foto, max_tokens: 600 }), D.date.today()); toast(gelezen.naam || gelezen.winkel ? 'Gelezen. Kijk even of het klopt.' : 'Niet goed te lezen. Vul het zelf in.'); } catch (e) { toast(e.message, 5000); } }
  form(Object.assign({ datum: D.date.today(), ruil: 0, garantie: 24 }, gelezen), foto, true);
}
async function form(b, foto, n) {
  const kies = (naam, l, v) => `<select class="in" name="${naam}">${(l.some(x => x[0] === v) ? l : l.concat([[v, naam === 'ruil' ? v + ' dagen' : v + ' maanden']])).map(([x, t]) => `<option value="${x}" ${x === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const s = sheet(n ? 'Klopt dit?' : 'Aanpassen', `<div data-foto>${foto ? `<img class="gfoto" alt="De bon" src="${esc(foto)}">` : b.foto ? `<img class="gfoto" alt="De bon" data-ph="${esc(b.foto)}" src="${LEEG}">` : ''}</div>${foto || b.foto ? '' : '<button class="btn q" type="button" data-f>📷 Foto erbij</button>'}
    <label class="f">Wat heb je gekocht?<input class="in" name="naam" maxlength="80" value="${esc(b.naam || '')}" placeholder="Stofzuiger"></label><div class="grid2"><label class="f">Winkel<input class="in" name="winkel" maxlength="60" value="${esc(b.winkel || '')}"></label><label class="f">Bedrag<input class="in" name="bedrag" inputmode="decimal" value="${b.bedrag ? String(b.bedrag).replace('.', ',') : ''}" placeholder="0,00"></label></div>
    <label class="f">Gekocht op<input class="in" type="date" name="datum" max="${D.date.today()}" value="${esc(b.datum || '')}"></label><div class="grid2"><label class="f">Ruilen<span></span>${kies('ruil', [[0, 'Weet ik niet'], [8, '8 dagen'], [14, '14 dagen'], [30, '30 dagen'], [60, '60 dagen'], [100, '100 dagen']], b.ruil || 0)}</label><label class="f">Garantie<span></span>${kies('garantie', [[0, 'Geen'], [6, 'Half jaar'], [12, '1 jaar'], [24, '2 jaar'], [36, '3 jaar'], [60, '5 jaar'], [120, '10 jaar']], b.garantie || 0)}</label></div><label class="f">Notitie<input class="in" name="notitie" maxlength="400" value="${esc(b.notitie || '')}"></label>`,
  [{ label: n ? 'Annuleren' : 'Verwijderen', value: n ? null : 'weg', kind: n ? 'q' : 'danger' }, { label: 'Bewaren', value: 'ok', check: f => (!f.naam.trim() ? 'Vul in wat je gekocht hebt.' : f.bedrag.trim() && Number.isNaN(B.getal(f.bedrag)) ? 'Het bedrag klopt niet.' : (+f.ruil || +f.garantie) && !f.datum ? 'Vul de datum in, anders kan de app niet rekenen.' : '') }]);
  L.plaatjes(); const k = s.el.querySelector('[data-f]'); if (k) k.onclick = async () => { const p = await W2Lijst.kiesFoto(1500); if (p) { foto = p; s.el.querySelector('[data-foto]').innerHTML = `<img class="gfoto" alt="De bon" src="${esc(p)}">`; } };
  const r = await s.done; if (r.value === 'weg') { if (await bevestig(`De bon van <b>${esc(b.naam)}</b> weggooien?`, 'Weggooien', true)) L.weg('b:' + b.id); return; }
  if (r.value !== 'ok') return; const id = b.id || D.uid(), x = Object.assign({}, b, r.form, { id, t: b.t || Date.now() }); if (foto) { x.foto = D.uid(); await L.fotos.put(x.foto, foto); }
  L.zet('b:' + id, x); if (n && B.garantieTot(L.data['b:' + id]) && W2.notify.available() && W2.notify.status() === 'ask') W2.notify.ask();
}
async function bekijk(b) {
  const s = sheet(b.naam, `${b.foto ? `<img class="gfoto" alt="De bon" data-ph="${esc(b.foto)}" src="${LEEG}">` : ''}<div class="info">${[['Winkel', b.winkel], ['Bedrag', b.bedrag ? eur(b.bedrag) : ''], ['Gekocht', b.datum && dag(b.datum)], ['Ruilen tot', B.ruilTot(b) && dag(B.ruilTot(b))], ['Garantie tot', B.garantieTot(b) && dag(B.garantieTot(b))], ['Notitie', b.notitie]].filter(x => x[1]).map(x => `<div><span>${x[0]}</span><span>${esc(x[1])}</span></div>`).join('')}</div>`, [{ label: 'Aanpassen', value: 'pas', kind: 'q' }, { label: 'Sluiten', value: null }]);
  L.plaatjes(); if ((await s.done).value === 'pas') form(b, '', false);
}
$('#fab').onclick = nieuw;
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('nieuw' in b.dataset) nieuw(); else if (b.dataset.id && L.data['b:' + b.dataset.id]) bekijk(L.data['b:' + b.dataset.id]); });
app.addEventListener('input', e => { if (e.target.id === 'zk') { zoek = e.target.value; render(); } });
L.start();
