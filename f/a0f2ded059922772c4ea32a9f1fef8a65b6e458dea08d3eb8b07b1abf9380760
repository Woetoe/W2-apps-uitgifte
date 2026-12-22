// projecten: het script van de pagina (stond eerder in index.html).
// Projecten (Persoonlijk): alles waar je mee bezig bent, per levensgebied, met de volgende stap.
// Bijwerken kan hier zelf, met een W2-PROJECT-tekst van Claude (delen of plakken), en voor de ontwikkelaar ook
// automatisch vanuit Claude-sessies (ontwikkeling/projecten.dicht.js). Alles blijft op deze telefoon.
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, P = Projecten, app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
$('#menu').innerHTML = icon('more');
D.recent('projecten');

let data = P.heel(D.get('projecten', null));
let filter = '';   // id van een levensgebied, of '' = alles
const vandaag = () => D.date.today();
const save = () => { D.set('projecten', data); D.set('dash-projecten', P.samenvatting(data, vandaag())); W2.publish('herinneringen-projecten', P.herinneringen(data, vandaag())); };
const gebiedVan = id => data.gebieden.find(g => g.id === id) || data.gebieden[0];
const ST = P.STATUS;

// ---------------------------------------------------------------- weergave
function wanneer(p) {
  if (!p.deadline || p.status === 'klaar') return '';
  const d = P.dagen(p.deadline, vandaag());
  if (d < 0) return `<em class="laat">${-d} d te laat</em>`;
  if (d === 0) return '<em class="dl">vandaag</em>';
  return `<em class="dl">nog ${d} d</em>`;
}
function rij(p, metGebied) {
  const s = ST[p.status], g = gebiedVan(p.gebied);
  const sub = p.status === 'klaar' ? (p.klaarOp ? 'Afgerond ' + D.date.nice(p.klaarOp, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Afgerond')
    : p.volgende ? '→ ' + p.volgende : p.laatst ? '✓ ' + p.laatst : s.naam;
  return `<button class="row" type="button" data-p="${esc(p.id)}" style="--sc:${s.kleur}"><span class="ico">${s.emoji}</span>
    <span class="grow"><b>${esc(p.naam)}</b><span class="sub">${metGebied ? esc(g.emoji + ' ' + g.naam) + ' · ' : ''}${esc(sub)}</span></span>
    ${wanneer(p) || p.vraag ? `<span class="end">${p.vraag ? '<em class="vr">❓ vraag</em>' : ''}${wanneer(p)}</span>` : ''}</button>`;
}

function render() {
  const open = data.items.filter(p => p.status !== 'klaar');
  if (!data.items.length) {
    app.innerHTML = `<div class="empty"><b>Alles op één plek</b>Zet hier alles waar je mee bezig bent, per levensgebied, met de volgende stap. Zo zie je in één oogopslag wat loopt, wat wacht en wat stilstaat.
      <br><button class="btn" data-act="nieuw" type="button">${icon('plus')}Project toevoegen</button>
      <br><button class="btn q" data-act="plak" type="button">Status van Claude plakken</button></div>${hulpKort()}`;
    return;
  }
  const v = P.verder(data, vandaag());
  const stil = P.stil(data, vandaag());
  const aandacht = P.aandacht(data, vandaag());
  const max = Math.max(1, ...aandacht.map(a => a.akt));
  const tel = s => open.filter(p => p.status === s).length;
  const vr = P.vragen(data);
  app.innerHTML = `
    ${vr.map(p => `<div class="vraag"><b>❓ Vraag van Claude · ${esc(p.naam)}</b><p>${esc(p.vraag)}</p><button class="btn" type="button" data-vraag="${esc(p.id)}">Beantwoorden</button></div>`).join('')}
    <div class="stand" style="margin-top:${vr.length ? 14 : 0}px"><div><b>${tel('actief')}</b><span>🔥 actief</span></div><div><b>${tel('wacht')}</b><span>⏳ wacht</span></div><div><b>${tel('achter') + tel('idee')}</b><span>💤 later / 💡</span></div></div>
    ${stil.length ? `<div class="stil">${stil.map(p => `<div class="notice"><b>${esc(p.naam)}</b>: al ${-P.dagen(P.laatste(p), vandaag())} dagen niets gebeurd. Nog actief?
      <div class="knoppen"><button class="btn q" type="button" data-stil="ja" data-id="${esc(p.id)}">Ja, nog actief</button><button class="btn q" type="button" data-stil="achter" data-id="${esc(p.id)}">💤 Naar achtergrond</button></div></div>`).join('')}</div>` : ''}
    <div class="kop"><h2>Verder met</h2><span class="n">${v.length}</span></div>
    ${v.length ? `<div class="list">${v.map(p => rij(p, true)).join('')}</div>` : '<div class="leeg">Niets actief. Zet een project op 🔥 Actief om het hier te zien.</div>'}
    <div class="kop"><h2>Aandacht laatste 4 weken</h2></div>
    <div class="tegels">${aandacht.map(a => `<button class="tegel${filter === a.id ? ' on' : ''}" type="button" data-g="${esc(a.id)}" style="--p:${Math.round(6 + a.akt / max * 44)}%">
      <b>${esc(a.emoji)} ${esc(a.naam)}</b><span>${a.n} project${a.n === 1 ? '' : 'en'}${a.actief ? ` · ${a.actief} 🔥` : ''} · ${a.akt}× iets gedaan</span></button>`).join('')}</div>
    <div class="kop"><h2>${filter ? esc(gebiedVan(filter).emoji + ' ' + gebiedVan(filter).naam) : 'Per levensgebied'}</h2>${filter ? '<button class="pill" type="button" data-g="">Alles tonen</button>' : ''}</div>
    ${P.perGebied(data).filter(x => !filter || x.g.id === filter).map(x => `${filter ? '' : `<div class="gkop">${esc(x.g.emoji)} ${esc(x.g.naam)} <span>${x.items.length || ''}</span></div>`}
      ${x.items.length ? `<div class="list">${x.items.map(p => rij(p, false)).join('')}</div>` : `<div class="leeg">Nog niets. <a href="#" data-act="nieuw" data-gebied="${esc(x.g.id)}" style="color:var(--acc)">Project toevoegen</a></div>`}`).join('')}
    ${archief()}
    <div style="height:90px"></div>`;
}
function archief() {
  const a = P.afgerond(data).filter(p => !filter || p.gebied === filter);
  if (!a.length) return '';
  return `<details class="archief"><summary>✅ Afgerond (${a.length})</summary><div class="list">${a.map(p => rij(p, true)).join('')}</div></details>`;
}
function hulpKort() {
  return `<div class="card hulp" style="margin-top:14px"><b>Bijwerken met Claude</b><br>Zeg aan het eind van een chat <code>/w2-update</code>. Claude maakt dan een stukje tekst dat begint met <code>W2-PROJECT</code>. Kopieer het › Delen › W2 Apps, of plak het hier via ⋯ › Status van Claude plakken.</div>`;
}

// ---------------------------------------------------------------- project bekijken en bewerken
function statusKnoppen(huidig) {
  return `<div class="stat" id="stat">${P.VOLGORDE.map(s => `<button type="button" data-s="${s}" style="--sc:${ST[s].kleur}" class="${s === huidig ? 'on' : ''}">${ST[s].emoji} ${ST[s].naam}</button>`).join('')}</div><input type="hidden" name="status" value="${huidig}">`;
}
function gebiedKeuze(huidig) {
  return `<select class="in" name="gebied">${data.gebieden.map(g => `<option value="${esc(g.id)}"${g.id === huidig ? ' selected' : ''}>${esc(g.emoji + ' ' + g.naam)}</option>`).join('')}<option value="__nieuw">+ Nieuw levensgebied…</option></select>`;
}
/** Wanneer er voor het laatst iets aan dit project gedaan is (niets bij een nieuw project). */
function laatstGedaan(p) {
  if (!p.id || !p.act.length) return '';
  return `<div class="muted small" style="margin-top:10px">Laatst iets gedaan: ${esc(D.date.rel(P.dagen(P.laatste(p), vandaag())))}${p.key ? ' · ook bijgewerkt door Claude' : ''}</div>`;
}
function velden(p) {
  return `<label class="f">Naam<input class="in" name="naam" value="${esc(p.naam || '')}" maxlength="80" placeholder="Garage opruimen"></label>
    <label class="f" style="margin-top:10px">Levensgebied${gebiedKeuze(p.gebied)}</label>
    <div class="f" style="margin-top:10px;font-size:14px;color:var(--muted);font-weight:600">Status</div>${statusKnoppen(p.status || 'actief')}
    <label class="f" style="margin-top:10px">Volgende stap<input class="in" name="volgende" value="${esc(p.volgende || '')}" maxlength="200" placeholder="Rommel sorteren"></label>
    ${p.id ? `<button class="btn q stapknop" type="button" data-stap>${icon('check')}Deze stap is gedaan</button>` : ''}
    <label class="f" style="margin-top:10px">Laatst gezette stap<input class="in" name="laatst" value="${esc(p.laatst || '')}" maxlength="200" placeholder="Plan gemaakt"></label>
    <label class="f" style="margin-top:10px">Deadline (mag leeg)<input class="in" type="date" name="deadline" value="${esc(p.deadline || '')}"></label>
    <label class="f" style="margin-top:10px">Notitie<textarea class="in" name="notitie" maxlength="2000">${esc(p.notitie || '')}</textarea></label>
    ${laatstGedaan(p)}`;
}
function koppelStatus(el) {
  el.querySelector('#stat').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    el.querySelectorAll('#stat button').forEach(x => x.classList.toggle('on', x === b));
    el.querySelector('[name=status]').value = b.dataset.s;
  });
}
async function gebiedUitForm(f) {
  if (f.gebied !== '__nieuw') return f.gebied;
  const id = await nieuwGebied();
  return id || data.gebieden[0].id;
}

async function nieuwForm(gebied) {
  const sh = sheet('Nieuw project', velden({ gebied: gebied || (filter || data.gebieden[0].id), status: 'actief' }),
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.naam.trim() ? '' : 'Vul eerst een naam in' }], { focus: true });
  koppelStatus(sh.el);
  const r = await sh.done;
  if (r.value !== 'ok') return;
  const f = r.form;
  const p = P.nieuw(data, { naam: f.naam, gebied: await gebiedUitForm(f), status: f.status, volgende: f.volgende, laatst: f.laatst, deadline: f.deadline, notitie: f.notitie }, D.uid, vandaag());
  save(); render();
  toast(`${ST[p.status].emoji} ${p.naam} staat erin`);
}

/** Knoppen onderin het projectblad: wat er na het bewaren gebeurt. */
const VERVOLG = {
  klaar(p) { P.wijzig(p, { status: 'klaar' }, vandaag()); save(); render(); toast(`✅ ${p.naam} afgerond. Staat onder Afgerond.`, 3000); },
  terug(p) { P.wijzig(p, { status: 'actief' }, vandaag()); save(); render(); toast(`🔥 ${p.naam} is weer actief`); },
  stap(p) { save(); return stapGedaan(p); },
  vraag(p) { save(); return beantwoorden(p); }
};
async function projectSheet(p) {
  const knoppen = [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Vul een naam in' }];
  const sh = sheet(ST[p.status].emoji + ' ' + p.naam, (p.vraag ? `<div class="vraag" style="margin:0 0 12px"><b>❓ Vraag van Claude</b><p>${esc(p.vraag)}</p><button class="btn" type="button" data-x="vraag">Beantwoorden</button></div>` : '') + velden(p) + `<div class="btns" style="margin-top:14px">
      ${p.status === 'klaar' ? `<button class="btn q" type="button" data-x="terug">↩ Terughalen</button>` : `<button class="btn q" type="button" data-x="klaar">✅ Afvinken: klaar</button>`}
      <button class="btn danger" type="button" data-x="weg">${icon('trash')}Weg</button></div>`, knoppen);
  koppelStatus(sh.el);
  sh.el.addEventListener('click', e => {
    if (e.target.closest('[data-stap]')) sh.close('stap');
    const x = e.target.closest('[data-x]'); if (x) sh.close(x.dataset.x);
  });
  const r = await sh.done;
  if (!r.value) return;
  const f = r.form;
  if (r.value === 'weg') {
    if (!await bevestig(`<b>${esc(p.naam)}</b> helemaal weggooien? Afvinken als klaar bewaart hem in het archief.`, 'Weggooien', true)) return projectSheet(p);
    data.items = data.items.filter(x => x !== p); save(); render(); toast('Weggegooid'); return;
  }
  // Eerst wat je in het formulier veranderde bewaren (ook bij afvinken of stap gedaan)
  if (f.naam && f.naam.trim()) P.wijzig(p, { naam: f.naam, gebied: await gebiedUitForm(f), volgende: f.volgende, laatst: f.laatst, deadline: f.deadline, notitie: f.notitie, status: f.status }, vandaag());
  const vervolg = Object.prototype.hasOwnProperty.call(VERVOLG, r.value) ? VERVOLG[r.value] : null;
  if (vervolg) return vervolg(p);
  save(); render();
}

async function stapGedaan(p) {
  const r = await sheet('Stap gedaan 👍', `<div class="muted">✓ ${esc(p.volgende || p.laatst || 'Stap')}</div>
    <label class="f" style="margin-top:12px">Wat is de volgende stap?<input class="in" name="v" maxlength="200" placeholder="Mag leeg"></label>`,
  [{ label: 'Later', value: 'leeg', kind: 'q' }, { label: 'Bewaren', value: 'ok' }], { focus: true }).done;
  if (r.value === null) { render(); return; }
  P.stapGedaan(p, r.value === 'ok' ? r.form.v : '', vandaag());
  save(); render();
  toast('Bijgewerkt');
}

// Vraag van Claude beantwoorden: het antwoord gaat versleuteld via Feedback naar de wekelijkse verwerking (alleen Claude leest het).
async function beantwoorden(p) {
  const r = await sheet('❓ Vraag van Claude', `<div class="muted small">${esc(p.naam)}</div><div class="vraag" style="margin-top:8px"><p style="margin:0">${esc(p.vraag)}</p></div>
    <label class="f" style="margin-top:12px">Jouw antwoord<textarea class="in" name="a" maxlength="3000" style="min-height:120px"></textarea></label>
    <div class="muted small" style="margin-top:8px">Gaat versleuteld via Feedback naar Claude; alleen de wekelijkse verwerking kan het lezen.</div>`,
  [{ label: 'Later', value: null, kind: 'q' }, { label: 'Versturen', value: 'ok', check: f => f.a.trim() ? '' : 'Schrijf eerst een antwoord' }], { focus: true }).done;
  if (r.value !== 'ok') { render(); return; }
  const tekst = P.beantwoord(p, r.form.a, vandaag());
  save(); render();
  try {
    const res = await W2Feedback.nieuw(D, { soort: 'anders', onderdeel: 'projecten', tekst });
    toast(res.item && res.item.status === 'verstuurd' ? 'Antwoord verstuurd naar Claude' : 'Antwoord bewaard; het gaat vanzelf zodra het kan', 3500);
  } catch (e) { toast('Antwoord bewaard; het gaat later alsnog', 3500); }
}

// ---------------------------------------------------------------- levensgebieden
async function nieuwGebied() {
  const r = await sheet('Nieuw levensgebied', `<label class="f">Naam<input class="in" name="n" maxlength="40" placeholder="Sport"></label>
    <label class="f" style="margin-top:10px">Emoji (mag leeg)<input class="in" name="e" maxlength="4" placeholder="🏃"></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.n.trim() ? '' : 'Vul een naam in' }], { focus: true }).done;
  if (r.value !== 'ok') return '';
  const id = P.gebied(data, r.form.n);
  const g = gebiedVan(id);
  if (r.form.e.trim()) g.emoji = r.form.e.trim();
  save(); render();
  return id;
}
async function gebiedenBeheren() {
  const sh = sheet('Levensgebieden', `<div class="muted small">Tik om de naam of emoji te veranderen. Weggooien kan als er geen projecten in staan.</div>
    <div class="list" style="margin-top:10px">${data.gebieden.map(g => { const n = data.items.filter(p => p.gebied === g.id).length;
      return `<button class="row" type="button" data-g="${esc(g.id)}"><span class="ico">${esc(g.emoji)}</span><span class="grow"><b>${esc(g.naam)}</b><span class="sub">${n} project${n === 1 ? '' : 'en'}</span></span><span class="end">›</span></button>`; }).join('')}</div>`,
  [{ label: 'Klaar', value: null, kind: 'q' }, { label: '+ Nieuw', value: 'nieuw' }]);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) sh.close('g:' + b.dataset.g); });
  const r = await sh.done;
  if (r.value === 'nieuw') { await nieuwGebied(); return gebiedenBeheren(); }
  if (!r.value || !r.value.startsWith('g:')) return;
  const g = gebiedVan(r.value.slice(2));
  const n = data.items.filter(p => p.gebied === g.id).length;
  const r2 = await sheet(g.emoji + ' ' + g.naam, `<label class="f">Naam<input class="in" name="n" maxlength="40" value="${esc(g.naam)}"></label>
    <label class="f" style="margin-top:10px">Emoji<input class="in" name="e" maxlength="4" value="${esc(g.emoji)}"></label>`,
  [{ label: 'Terug', value: null, kind: 'q' }].concat(n || data.gebieden.length < 2 ? [] : [{ label: 'Weggooien', value: 'weg', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => f.n.trim() ? '' : 'Vul een naam in' }])).done;
  if (r2.value === 'ok') { g.naam = r2.form.n.trim().slice(0, 40); g.emoji = r2.form.e.trim() || g.emoji; save(); render(); }
  if (r2.value === 'weg') { data.gebieden = data.gebieden.filter(x => x !== g); if (filter === g.id) filter = ''; save(); render(); }
  return gebiedenBeheren();
}

// ---------------------------------------------------------------- status van Claude (tekst)
async function inlezen(tekst, bron) {
  const ups = P.uitTekst(tekst);
  if (!ups.length) { toast('Geen W2-PROJECT gevonden in deze tekst.', 3500); return false; }
  const regel = u => { const p = P.zoek(data, u);
    return `<div><b>${esc(u.naam || p && p.naam || u.id)}</b> <em>${p ? 'bijwerken' : 'nieuw'}${u.status ? ' · ' + ST[u.status].emoji + ' ' + ST[u.status].naam : ''}</em>${u.volgende ? `<br><em>→ ${esc(u.volgende)}</em>` : ''}${u.gezet ? `<br><em>✓ ${esc(u.gezet)}</em>` : ''}</div>`; };
  const r = await sheet('Status van Claude', `${bron ? `<div class="muted small">${esc(bron)}</div>` : ''}<div class="prevl" style="margin-top:8px">${ups.map(regel).join('')}</div>
    <div class="muted small" style="margin-top:10px">Wat je hier zelf hebt aangepast blijft staan; alleen status, stappen, deadline en notitie uit de tekst worden bijgewerkt.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verwerken', value: 'ok' }]).done;
  if (r.value !== 'ok') return false;
  const res = P.toepassen(data, ups, D.uid, { vandaag: vandaag() });
  save(); render();
  toast([res.nieuw.length ? `${res.nieuw.length} nieuw` : '', res.bijgewerkt.length ? `${res.bijgewerkt.length} bijgewerkt` : ''].filter(Boolean).join(', ') || 'Niets veranderd', 3000);
  return true;
}
async function plakken() {
  let tekst = '';
  try { tekst = await navigator.clipboard.readText(); } catch (e) { /* kopieren kan niet: niet erg */ }
  if (!P.isUpdate(tekst)) {
    const r = await sheet('Status van Claude plakken', `<div class="muted small">Plak de tekst die Claude maakte (begint met W2-PROJECT).</div><textarea class="in" name="t" style="margin-top:10px;min-height:160px"></textarea>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Lezen', value: 'ok' }], { focus: true }).done;
    if (r.value !== 'ok') return;
    tekst = r.form.t;
  }
  inlezen(tekst, 'Uit het klembord');
}
// Delen naar W2 › Projectstatus (projecten/index.html#gedeeld)
async function uitGedeeld() {
  if (!W2.shared || !W2.shared.available()) return;
  const info = await W2.shared.ready();
  if (!info) return;
  let tekst = info.text || '';
  for (const f of W2.shared.files()) { if (/\.(txt|md)$/i.test(f.name) || /^text\//.test(f.type)) { try { tekst += '\n' + await f.text(); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'bestand'); } } }
  const ok = await inlezen(tekst, 'Gedeeld naar W2 Apps');
  if (ok || !P.isUpdate(tekst)) W2.shared.clear();
}

async function menu() {
  const sh = sheet('Projecten', `<div class="list">
    <button class="row" type="button" data-m="plak"><span class="ico">📋</span><span class="grow"><b>Status van Claude plakken</b><span class="sub">Tekst die begint met W2-PROJECT</span></span></button>
    <button class="row" type="button" data-m="gebied"><span class="ico">➕</span><span class="grow"><b>Levensgebied toevoegen</b></span></button>
    <button class="row" type="button" data-m="beheer"><span class="ico">🗂</span><span class="grow"><b>Levensgebieden beheren</b><span class="sub">Naam, emoji, weggooien</span></span></button>
    <button class="row" type="button" data-m="hulp"><span class="ico">❔</span><span class="grow"><b>Hoe werkt bijwerken met Claude?</b></span></button></div>`, [{ label: 'Sluiten', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) sh.close(b.dataset.m); });
  const r = await sh.done;
  if (r.value === 'plak') plakken();
  if (r.value === 'gebied') nieuwGebied();
  if (r.value === 'beheer') gebiedenBeheren();
  if (r.value === 'hulp') sheet('Bijwerken met Claude', `<div class="hulp">
    <p><b>In elke chat:</b> zeg <code>/w2-update</code>. Claude zet onder zijn antwoord een blokje dat begint met <code>W2-PROJECT</code>. Kopieer het › Delen › W2 Apps (gaat vanzelf hierheen), of ⋯ › Status van Claude plakken.</p>
    <p><b>Vanzelf:</b> chats die bij je GitHub kunnen, zetten de stand zelf klaar. Met de ontwikkelaarscode op deze telefoon haalt de app die binnen een paar minuten op, ook zonder bijwerken.</p>
    <p><b>Vragen:</b> twijfelt Claude ergens over, dan staat er een ❓ vraag bij het project en krijg je een melding. Je antwoord gaat versleuteld via Feedback terug.</p>
    <p><b>Meldingen:</b> ook een week voor een deadline en op de dag zelf.</p>
    <p><b>Wat jij aanpast gaat voor:</b> heb je een veld zelf veranderd, dan laat een oudere update van Claude dat staan.</p>
    <p><b>Statussen:</b> 🔥 actief (geen maximum) · ⏳ wacht op iemand (bv. feedback) · 💤 achtergrond (begonnen, mag stilstaan) · 💡 idee · ✅ afgerond (archief, terug te halen). Staat iets 3 weken actief zonder dat er iets gebeurt, dan vraagt de app of het naar de achtergrond mag.</p></div>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]);
}

// ---------------------------------------------------------------- klikken
app.addEventListener('click', e => {
  const st = e.target.closest('[data-stil]');
  if (st) {
    const p = data.items.find(x => x.id === st.dataset.id); if (!p) return;
    if (st.dataset.stil === 'achter') { P.wijzig(p, { status: 'achter' }, vandaag()); toast(`💤 ${p.naam} staat op de achtergrond`); }
    else { p.stilGevraagd = vandaag(); }
    save(); render(); return;
  }
  const vb = e.target.closest('[data-vraag]');
  if (vb) { const p = data.items.find(x => x.id === vb.dataset.vraag); if (p) beantwoorden(p); return; }
  const pb = e.target.closest('[data-p]');
  if (pb) { const p = data.items.find(x => x.id === pb.dataset.p); if (p) projectSheet(p); return; }
  const g = e.target.closest('[data-g]');
  if (g) { filter = filter === g.dataset.g ? '' : g.dataset.g; render(); return; }
  const a = e.target.closest('[data-act]');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.act === 'nieuw') nieuwForm(a.dataset.gebied);
  if (a.dataset.act === 'plak') plakken();
});
$('#fab').onclick = () => nieuwForm();
$('#menu').onclick = () => menu();

const h = location.hash.slice(1);
if (h === 'nieuw') { history.replaceState(null, '', '#'); setTimeout(nieuwForm, 50); }
if (h === 'gedeeld') { history.replaceState(null, '', '#'); uitGedeeld(); }
if (h.startsWith('p=')) { const p = data.items.find(x => x.id === decodeURIComponent(h.slice(2))); history.replaceState(null, '', '#'); if (p) setTimeout(() => projectSheet(p), 50); }
save();
render();
// Updates uit Claude-sessies (alleen met de ontwikkelaarscode op deze telefoon)
P.vanClaude(D, window.W2Ontw, window.W2ProjectenDicht, W2.publish, { fetch: window.fetch.bind(window), sha256: P.sha256hex }).then(r => {
  if (!r || !(r.nieuw.length || r.bijgewerkt.length)) return;
  data = P.heel(D.get('projecten', null)); render();
  toast(`Claude: ${[r.nieuw.length ? r.nieuw.length + ' nieuw' : '', r.bijgewerkt.length ? r.bijgewerkt.length + ' bijgewerkt' : ''].filter(Boolean).join(', ')}`, 3500);
});
addEventListener('pageshow', e => { if (e.persisted) { data = P.heel(D.get('projecten', null)); render(); } });
