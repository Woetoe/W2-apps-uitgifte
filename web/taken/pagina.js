// taken: het script van de pagina (stond eerder in index.html).
// Takenlijst (Persoonlijk): je eigen taken in lijsten, op datum ingedeeld, en wat je nog moet doen voor W2 Apps
// (dat komt uit Ontwikkeling; afvinken hier is afvinken daar). Alles blijft op deze telefoon.
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, T = Taken, app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
D.recent('taken');

let data = T.heel(D.get('taken', null));
let view = 'overzicht', openLijst = '';   // open = id van de lijst die je bekijkt ('w2' = voor de app)
const vandaag = () => D.date.today();
const save = () => { D.set('taken', data); publish(); };
const lijst = id => data.lijsten.find(l => l.id === id) || data.lijsten[0];

// ---------------------------------------------------------------- W2 Apps (uit Ontwikkeling)
const OG = 'ontwikkeling';
function og() { return Object.assign({ klaar: {}, eigen: [], ideeen: [] }, D.get(OG, null) || {}); }
function w2Taken() {
  if (!window.W2Taken) return [];
  const s = og();
  return W2Taken.taken.map(t => ({ id: t.id, titel: t.titel, uitleg: t.uitleg || '', groep: t.groep, link: t.link ? t.link.replace(/^\.\.\//, '../') : '', klaar: !!s.klaar[t.id] }))
    .concat(s.eigen.map(t => ({ id: t.id, titel: t.titel, uitleg: t.uitleg || '', groep: 'Eigen taken', klaar: !!t.klaar, eigen: true })));
}
function w2Toggle(id) {
  const s = og(), e = s.eigen.find(x => x.id === id);
  if (e) e.klaar = !e.klaar;
  else if (s.klaar[id]) delete s.klaar[id]; else s.klaar[id] = vandaag();
  D.set(OG, s);
  D.set('dash-ontwikkeling', { open: w2Taken().filter(t => !t.klaar).length });
}

// ---------------------------------------------------------------- weergave
function wanneer(i) {
  if (!i.uiterlijk) return '';
  const d = T.dagen(i.uiterlijk, vandaag());
  if (i.klaar) return `<span>${esc(D.date.nice(i.uiterlijk, { day: 'numeric', month: 'short' }))}</span>`;
  if (d < 0) return `<span class="laat">${-d === 1 ? 'gisteren' : -d + ' dagen te laat'}</span>`;
  if (d === 0) return '<span class="nu">vandaag</span>';
  if (d === 1) return '<span class="nu">morgen</span>';
  return `<span>${esc(D.date.nice(i.uiterlijk, d <= 7 ? { weekday: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }))}</span>`;
}
function rij(i, metLijst) {
  if (i.bron) return bronRij(i);
  const l = lijst(i.lijst);
  const meta = [metLijst ? `<span>${esc(l.emoji)} ${esc(l.naam)}</span>` : '', wanneer(i), i.uitleg ? `<span class="info">${icon('file', 'width="13" height="13"')} toelichting</span>` : ''].filter(Boolean).join('');
  return `<div class="check${i.klaar ? ' on' : ''}" data-id="${esc(i.id)}"><span class="box" data-tog role="checkbox" aria-checked="${!!i.klaar}" aria-label="Afvinken">${i.klaar ? icon('check', 'width="16" height="16"') : ''}</span>
    <span class="t"><b>${esc(i.titel)}</b>${meta ? `<small>${meta}</small>` : ''}</span></div>`;
}
function w2Rij(t) {
  return `<div class="check${t.klaar ? ' on' : ''}" data-w2="${esc(t.id)}"><span class="box" data-tog role="checkbox" aria-checked="${t.klaar}" aria-label="Afvinken">${t.klaar ? icon('check', 'width="16" height="16"') : ''}</span>
    <span class="t"><b>${esc(t.titel)}</b><small><span>${esc(t.groep)}</span></small></span></div>`;
}
// ---------------------------------------------------------------- uit andere onderdelen (bronnen.js): Samen, Bonnetjes, Abonnementen, Judo, Planten
const TB = window.W2TakenBron, SM = () => (window.Samen && Samen.cfg ? Samen : null);
const uitBronnen = () => TB.lijst(TB.gegevens(D, SM()), vandaag());
function bronRij(i) {
  return `<div class="check" data-bron="${esc(i.id)}"><span class="box" data-tog role="checkbox" aria-checked="false" aria-label="Afvinken"></span>
    <span class="t"><b>${esc(i.titel)}</b><small><span>${esc(i.emoji)} ${esc(i.bron)}</span>${wanneer(i)}</small></span></div>`;
}
async function bronSheet(i) {
  const r = await sheet(i.titel, `<div class="muted">${esc(i.emoji)} Uit ${esc(i.bron)}${i.uiterlijk ? ' · uiterlijk ' + esc(D.date.nice(i.uiterlijk, { weekday: 'long', day: 'numeric', month: 'long' })) : ''}</div><div class="uitleg">${linkjes(i.uitleg)}</div>`,
    [{ label: 'Openen', value: 'open', kind: 'q' }, { label: icon('check') + 'Klaar', value: 'tog' }]).done;
  if (r.value === 'open') location.href = i.open;
  if (r.value === 'tog') bronKlaar(i);
}
/** Afvinken op de plek waar het vandaan komt; bij een bon, abonnement of reis alleen hier onthouden dat het gebeurd is. */
function bronKlaar(i) {
  if (i.wat === 'samen') samenKlaar(i.ref);
  else if (i.wat === 'judo') {
    const j = D.get('judo', null), dj = D.get('dash-judo', null);
    if (j) { j.status = Object.assign({}, j.status, { [i.ref]: 2 }); D.set('judo', j); }
    if (dj) D.set('dash-judo', Object.assign({}, dj, { regel: (dj.regel || []).filter(x => x.k !== i.ref) }));
  } else TB.klaar(D, i.id, vandaag());
  render(); toast(i.wat === 'samen' ? 'Afgevinkt, ook in Samen' : 'Afgevinkt', 1800);
  if (window.W2Doe) W2Doe.verdien('taak', i.id);
}
function samenKlaar(id) {
  const S = SM(), it = S && S.data.items[id];
  if (!it) return;
  if (it.herhaal && Herhaal.NAAM[it.herhaal]) S.update('items', id, { datum: Herhaal.volgende(it.datum, it.herhaal, vandaag(), it.anker), laatst: { door: S.cfg.me.id, op: Date.now() } });
  else S.update('items', id, { ok: true, okDoor: S.cfg.me.id, okOp: Date.now() });
}
const kop = (titel, n, cls) => `<div class="kop ${cls || ''}"><h2>${titel}</h2><span class="n">${n}</span></div>`;

function renderOverzicht() {
  const zicht = T.zichtbaar(data).concat(uitBronnen());
  const g = T.indelen(zicht, vandaag());
  const w2 = w2Taken().filter(t => !t.klaar);
  const eigenOpen = zicht.filter(i => !i.klaar).length;
  const verborgen = data.lijsten.filter(l => l.overzicht === false).map(l => ({ l, n: telling(l.id).open })).filter(x => x.n);
  if (!eigenOpen && !w2.length && !verborgen.length) {
    app.innerHTML = `<div class="empty"><b>Niets te doen 🎉</b>Zet hier wat je nog moet regelen. Met een datum komt het vanzelf bovenaan als het eraan komt, en krijg je die dag een melding.
      <br><button class="btn" data-act="nieuw" type="button">${icon('plus')}Taak toevoegen</button></div>${hulp()}`;
    return;
  }
  const blok = (titel, l, cls) => l.length ? kop(titel, l.length, cls) + `<div class="card">${l.map(i => rij(i, true)).join('')}</div>` : '';
  app.innerHTML = `
    <div class="stand"><div class="${g.laat.length ? 'r' : ''}"><b>${g.laat.length}</b><span>te laat</span></div><div class="${g.vandaag.length ? 'a' : ''}"><b>${g.vandaag.length}</b><span>vandaag</span></div><div><b>${eigenOpen}</b><span>open</span></div></div>
    ${blok('⚠️ Te laat', g.laat, 'laat')}${blok('Vandaag', g.vandaag)}${blok('Deze week', g.week)}${blok('Later', g.later)}${blok('Zonder datum', g.geen)}
    ${verborgen.length ? `<div class="list" style="margin-top:14px">${verborgen.map(x => `<button class="row" data-lijst="${esc(x.l.id)}" type="button"><span class="ico">${esc(x.l.emoji || '📝')}</span><span class="grow"><b>${esc(x.l.naam)}</b><span class="sub">${x.n} open · niet in het overzicht</span></span><span class="end">›</span></button>`).join('')}</div>` : ''}
    ${w2.length ? kop('🛠 Voor W2 Apps', w2.length) + `<div class="card">${w2.slice(0, 3).map(w2Rij).join('')}${w2.length > 3 ? `<button class="meer" data-lijst="w2" type="button">Alle ${w2.length} ›</button>` : ''}</div>` : ''}`;
}

function telling(id) {
  const items = data.items.filter(i => i.lijst === id && !i.klaar);
  const laat = items.filter(i => i.uiterlijk && T.dagen(i.uiterlijk, vandaag()) < 0).length;
  return { open: items.length, laat };
}
function renderLijsten() {
  const w2 = w2Taken().filter(t => !t.klaar).length;
  app.innerHTML = `<div class="list">${data.lijsten.map(l => {
    const c = telling(l.id);
    return `<button class="row" data-lijst="${esc(l.id)}" type="button"><span class="ico">${esc(l.emoji || '📝')}</span><span class="grow"><b>${esc(l.naam)}</b>
      <span class="sub">${c.open ? c.open + ' open' : 'Alles af'}${c.laat ? ` · <span style="color:var(--danger)">${c.laat} te laat</span>` : ''}${l.overzicht === false ? ' · niet in het overzicht' : ''}</span></span><span class="end">›</span></button>`;
  }).join('')}
    ${window.W2Taken ? `<button class="row" data-lijst="w2" type="button"><span class="ico">🛠</span><span class="grow"><b>W2 Apps</b><span class="sub">${w2 ? w2 + ' open' : 'Alles af'} · na nieuwe versies zelf te doen</span></span><span class="end">›</span></button>` : ''}</div>
    <div class="tools"><button class="btn q" data-act="lijst" type="button">${icon('plus')}Lijst</button><button class="btn q" data-act="plak" type="button">${icon('copy')}Tekst plakken</button><button class="btn q" data-act="bestand" type="button">${icon('upload')}Bestand inlezen</button></div>
    ${hulp()}`;
}
const hulp = () => `<p class="muted small" style="margin-top:16px">Taken erin zetten kan ook vanuit een andere app: deel tekst, een .txt of een Excel-bestand met een tabblad <b>Taken</b> (Lijst | Taak | Uiterlijk | Klaar | Toelichting) › Delen › W2 Apps › Op mijn takenlijst.</p>`;

function renderLijst() {
  if (openLijst === 'w2' && !window.W2Taken) { go('lijsten'); return; }
  if (openLijst === 'w2') {
    const all = w2Taken(), o = all.filter(t => !t.klaar), k = all.filter(t => t.klaar);
    const groepen = [...new Set(o.map(t => t.groep))];
    app.innerHTML = `<div class="lhd"><span class="em">🛠</span><h2>W2 Apps</h2><a class="ib2" href="../ontwikkeling/index.html" aria-label="Naar Ontwikkeling">${icon('open')}</a></div>
      <p class="muted small">Wat je na een nieuwe versie zelf nog moet doen. Afvinken hier telt ook op de pagina Ontwikkeling.</p>
      ${groepen.map(gr => kop(esc(gr), o.filter(t => t.groep === gr).length) + `<div class="card">${o.filter(t => t.groep === gr).map(w2Rij).join('')}</div>`).join('')}
      ${!o.length ? '<div class="empty"><b>Alles gedaan 🎉</b>Na een nieuwe versie komt hier weer wat bij.</div>' : ''}
      ${k.length ? `<details class="klaar"><summary>Afgevinkt (${k.length})</summary><div class="card">${k.map(w2Rij).join('')}</div></details>` : ''}`;
    return;
  }
  const l = lijst(openLijst);
  const items = data.items.filter(i => i.lijst === l.id);
  const g = T.indelen(items, vandaag());
  const o = g.laat.concat(g.vandaag, g.week, g.later, g.geen), k = items.filter(i => i.klaar).sort((a, b) => (b.klaar > a.klaar ? 1 : -1));
  app.innerHTML = `<div class="lhd"><span class="em">${esc(l.emoji || '📝')}</span><h2>${esc(l.naam)}</h2><button class="ib2" data-act="lijstmenu" type="button" aria-label="Lijst aanpassen">${icon('more')}</button></div>
    ${o.length ? `<div class="card" style="margin-top:12px">${o.map(i => rij(i, false)).join('')}</div>`
      : `<div class="empty" style="margin-top:12px"><b>${k.length ? 'Alles af 🎉' : 'Nog leeg'}</b>Tik op + om een taak toe te voegen.</div>`}
    ${k.length ? `<details class="klaar"><summary>Afgevinkt (${k.length})</summary><div class="card">${k.map(i => rij(i, false)).join('')}</div></details>` : ''}`;
}

function render() {
  $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  $('#fab').hidden = openLijst === 'w2';
  $('#micfab').hidden = openLijst === 'w2' || !(UI.spraak && UI.spraak.kan());
  if (openLijst) renderLijst(); else if (view === 'lijsten') renderLijsten(); else renderOverzicht();
}
function go(v, l) {
  view = v; openLijst = l || '';
  history.replaceState(null, '', openLijst ? '#l=' + encodeURIComponent(openLijst) : view === 'lijsten' ? '#lijsten' : '#');
  window.scrollTo(0, 0);
  render();
}
// Terug (Android-knop of pijltje): uit een lijst eerst terug naar Lijsten.
const backEl = $('#back');
backEl.addEventListener('click', e => { if (openLijst) { e.preventDefault(); go('lijsten'); } });
window.UIback = () => { if (openLijst) { go('lijsten'); return true; } return false; };

// ---------------------------------------------------------------- taken
function lijstKeuze(sel) {
  return `<select class="in" name="lijst">${data.lijsten.map(l => `<option value="${esc(l.id)}" ${l.id === sel ? 'selected' : ''}>${esc(l.emoji)} ${esc(l.naam)}</option>`).join('')}<option value="__nieuw">＋ Nieuwe lijst…</option></select>`;
}
async function nieuweLijst(naam) {
  if (!naam) {
    const r = await sheet('Nieuwe lijst', `<div class="grid2" style="grid-template-columns:72px 1fr"><label class="f">Icoon<input class="in" name="emoji" maxlength="4" placeholder="📝" style="text-align:center;font-size:22px"></label><label class="f">Naam<input class="in" name="naam" placeholder="Bv. Werk, Verhuizing, S26"></label></div>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Maken', value: 'ok', check: f => !f.naam.trim() ? 'Geef de lijst een naam.' : '' }], { focus: true }).done;
    if (r.value !== 'ok') return null;
    naam = r.form.naam.trim();
    const l = T.nieuweLijst(naam, D.uid, r.form.emoji.trim());
    data.lijsten.push(l); save();
    return l.id;
  }
  const l = T.nieuweLijst(naam, D.uid);
  data.lijsten.push(l); save();
  return l.id;
}

async function taakForm(i) {
  const isNew = !i;
  i = i || { titel: '', uitleg: '', uiterlijk: '', lijst: openLijst && openLijst !== 'w2' ? openLijst : data.lijsten[0].id };
  const r = await sheet(isNew ? 'Nieuwe taak' : 'Taak bewerken', `
    <label class="f">Wat moet er gebeuren?<input class="in" name="titel" value="${esc(i.titel)}" placeholder="Bv. RAI-examen boeken"></label>
    <div class="grid2"><label class="f">Lijst${lijstKeuze(i.lijst)}</label><label class="f">Uiterlijk (optioneel)<input class="in" type="date" name="uiterlijk" value="${esc(i.uiterlijk || '')}"></label></div>
    <label class="f">Toelichting (optioneel)<textarea class="in" name="uitleg" placeholder="Bv. waar je moet tikken, een link of telefoonnummer">${esc(i.uitleg || '')}</textarea></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: isNew ? 'Toevoegen' : 'Bewaren', value: 'ok', check: f => !f.titel.trim() ? 'Vul in wat er moet gebeuren.' : '' }], { focus: isNew }).done;
  if (r.value !== 'ok') return;
  let l = r.form.lijst;
  if (l === '__nieuw') { l = await nieuweLijst(); if (!l) return; }
  Object.assign(i, { titel: r.form.titel.trim().slice(0, 160), uitleg: r.form.uitleg.trim(), uiterlijk: r.form.uiterlijk || '', lijst: l });
  if (isNew) { i.id = D.uid(); i.klaar = ''; i.gemaakt = Date.now(); data.items.push(i); }
  save(); render();
  if (isNew) {
    toast(`Op ${lijst(l).emoji} ${lijst(l).naam}`);
    if (i.uiterlijk && W2.notify && W2.notify.available() && W2.notify.status() !== 'ok') W2.notify.ask();
  }
}

function toggle(i) {
  i.klaar = i.klaar ? '' : vandaag();
  try { navigator.vibrate && navigator.vibrate(15); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  save(); render();
  if (i.klaar) { toast('Afgevinkt', 1500); window.W2Doe && W2Doe.verdien('taak', i.id); }
}

async function taakSheet(i) {
  const l = lijst(i.lijst);
  const r = await sheet(i.titel, `<div class="muted">${esc(l.emoji)} ${esc(l.naam)}${i.uiterlijk ? ' · uiterlijk ' + esc(D.date.nice(i.uiterlijk, { weekday: 'long', day: 'numeric', month: 'long' })) : ''}${i.klaar ? ' · afgevinkt ' + esc(D.date.nice(i.klaar, { day: 'numeric', month: 'short' })) : ''}</div>
    ${i.uitleg ? `<div class="uitleg">${linkjes(i.uitleg)}</div>` : ''}`,
  [{ label: icon('trash'), value: 'del', kind: 'danger' }, { label: 'Bewerken', value: 'edit', kind: 'q' }, { label: i.klaar ? 'Terugzetten' : icon('check') + 'Klaar', value: 'tog' }]).done;
  if (r.value === 'tog') return toggle(i);
  if (r.value === 'edit') return taakForm(i);
  if (r.value === 'del' && await bevestig(`<b>${esc(i.titel)}</b> verwijderen?`, 'Verwijderen', true)) { data.items = data.items.filter(x => x !== i); save(); render(); }
}
// Links in een toelichting aanklikbaar maken.
const linkjes = s => esc(s).replace(/https?:\/\/[^\s<]+/g, u => '<a href="' + u + '" target="_blank" rel="noopener" style="color:var(--acc)">' + u + '</a>');

async function w2Sheet(t) {
  const r = await sheet(t.titel, `<div class="muted">🛠 W2 Apps · ${esc(t.groep)}</div>${t.uitleg ? `<div class="uitleg">${linkjes(t.uitleg)}</div>` : ''}`,
    [{ label: 'Sluiten', value: null, kind: 'q' }].concat(t.link && !t.klaar ? [{ label: 'Open', value: 'open', kind: 'q' }] : [], [{ label: t.klaar ? 'Terugzetten' : icon('check') + 'Klaar', value: 'tog' }])).done;
  if (r.value === 'open') { location.href = t.link; return; }
  if (r.value === 'tog') { w2Toggle(t.id); render(); }
}

async function lijstMenu() {
  const l = lijst(openLijst);
  const k = data.items.filter(i => i.lijst === l.id && i.klaar).length;
  const r = await sheet(l.emoji + ' ' + l.naam, `<div class="grid2" style="grid-template-columns:72px 1fr"><label class="f">Icoon<input class="in" name="emoji" value="${esc(l.emoji || '📝')}" maxlength="4" style="text-align:center;font-size:22px"></label><label class="f">Naam<input class="in" name="naam" value="${esc(l.naam)}"></label></div>
    <label class="check pick${l.overzicht === false ? '' : ' on'}" style="border:0"><input type="checkbox" name="ov" ${l.overzicht === false ? '' : 'checked'} style="width:22px;height:22px;accent-color:var(--acc)"><span class="t">Op het overzicht tonen<small>Uit voor bv. ideeën: die staan dan alleen onder Lijsten.</small></span></label>
    ${k ? `<button class="btn q wide" data-x="wis" type="button">${icon('check')}Afgevinkte weghalen (${k})</button>` : ''}`,
  (data.lijsten.length > 1 ? [{ label: icon('trash'), value: 'del', kind: 'danger' }] : []).concat([{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() ? 'Geef de lijst een naam.' : '' }]));
  r.el.addEventListener('click', e => { if (e.target.closest('[data-x="wis"]')) r.close('wis'); });
  const v = await r.done;
  if (v.value === 'ok') { l.naam = v.form.naam.trim().slice(0, 60); l.emoji = v.form.emoji.trim() || '📝'; if (v.form.ov) delete l.overzicht; else l.overzicht = false; save(); render(); }
  if (v.value === 'wis') { data.items = data.items.filter(i => !(i.lijst === l.id && i.klaar)); save(); render(); }
  if (v.value === 'del') {
    const n = data.items.filter(i => i.lijst === l.id).length;
    if (!(await bevestig(`<b>${esc(l.naam)}</b> verwijderen${n ? ` met ${n} ${n === 1 ? 'taak' : 'taken'}` : ''}?`, 'Verwijderen', true))) return;
    data.items = data.items.filter(i => i.lijst !== l.id);
    data.lijsten = data.lijsten.filter(x => x !== l);
    save(); go('lijsten');
  }
}

// ---------------------------------------------------------------- inlezen (plakken, bestand, Delen naar W2)
async function inlezen(items, waarschuwingen, bron) {
  if (!items.length) { toast((waarschuwingen && waarschuwingen[0]) || 'Geen taken gevonden.', 4000); return false; }
  const zonder = items.filter(x => !x.lijst).length;
  const namen = [...new Set(items.map(x => x.lijst).filter(Boolean))];
  const r = await sheet(`${items.length} ${items.length === 1 ? 'taak' : 'taken'} inlezen`, `
    ${bron ? `<div class="muted small">${esc(bron)}</div>` : ''}
    <div class="prevl">${items.slice(0, 60).map(x => `<div>${x.klaar ? '✓ ' : ''}${esc(x.titel)}${x.uiterlijk ? ` <em>· ${esc(D.date.nice(x.uiterlijk, { day: 'numeric', month: 'short' }))}</em>` : ''}${x.lijst ? ` <em>· ${esc(x.lijst)}</em>` : ''}</div>`).join('')}${items.length > 60 ? `<div><em>en nog ${items.length - 60}…</em></div>` : ''}</div>
    ${namen.length ? `<div class="muted small">Lijsten: ${namen.map(esc).join(', ')} (nieuwe lijsten worden gemaakt).</div>` : ''}
    ${zonder ? `<label class="f">${namen.length ? 'Taken zonder lijst op' : 'Op welke lijst?'}${lijstKeuze(openLijst && openLijst !== 'w2' ? openLijst : data.lijsten[0].id)}</label>` : ''}
    ${(waarschuwingen || []).length ? `<div class="notice">${waarschuwingen.slice(0, 4).map(esc).join('<br>')}</div>` : ''}
    <div class="muted small">Staat een taak er al, dan worden alleen de datum en toelichting bijgewerkt.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok' }]).done;
  if (r.value !== 'ok') return false;
  let standaard = r.form.lijst;
  if (standaard === '__nieuw') { standaard = await nieuweLijst(); if (!standaard) return false; }
  const uit = T.toevoegen(data, items, { uid: D.uid, vandaag: vandaag(), standaard });
  save();
  toast([uit.nieuw ? `${uit.nieuw} toegevoegd` : '', uit.bijgewerkt ? `${uit.bijgewerkt} bijgewerkt` : '', uit.dubbel ? `${uit.dubbel} stond${uit.dubbel === 1 ? '' : 'en'} er al` : ''].filter(Boolean).join(', ') || 'Niets veranderd.', 3500);
  const doel = uit.nieuweLijsten.length === 1 ? data.lijsten.find(l => l.naam === uit.nieuweLijsten[0]) : (!namen.length ? lijst(standaard) : null);
  doel ? go('lijsten', doel.id) : go('overzicht');
  return true;
}

async function plakken() {
  const r = await sheet('Tekst plakken', `<label class="f">Elke regel een taak. Een regel die eindigt op <b>:</b> is de naam van een lijst. Een datum aan het eind (bv. "voor 8-12") wordt de uiterste datum.<textarea class="in" name="t" style="min-height:40vh" placeholder="S26 inrichten:&#10;Software bijwerken voor 1-12&#10;Batterijbescherming aan"></textarea></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => !f.t.trim() ? 'Plak eerst je tekst.' : '' }], { focus: true }).done;
  if (r.value === 'ok') inlezen(T.uitTekst(r.form.t, vandaag()), [], '');
}

async function uitBestand(f) {
  const naam = f.name || 'bestand';
  try {
    if (/\.xlsx$/i.test(naam) || /spreadsheetml/.test(f.type || '')) {
      const sheets = await XLSX.workbook(await f.arrayBuffer());
      const r = T.uitTabel(sheets, XLSX);
      return { items: r.items, waarschuwingen: r.waarschuwingen };
    }
    if (/\.(txt|md|csv)$/i.test(naam) || /^text\//.test(f.type || '')) return { items: T.uitTekst(await f.text(), vandaag()), waarschuwingen: [] };
    return { items: [], waarschuwingen: ['Dit bestand kan de takenlijst niet lezen. Gebruik een Excel-bestand (.xlsx) of tekst (.txt).'] };
  } catch (e) {
    return { items: [], waarschuwingen: [e.message || 'Het bestand kon niet gelezen worden.'] };
  }
}
$('#bestand').onchange = async e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const r = await uitBestand(f);
  inlezen(r.items, r.waarschuwingen, f.name);
};

// Delen naar W2 › Op mijn takenlijst (taken/index.html#gedeeld)
async function uitGedeeld() {
  if (!W2.shared || !W2.shared.available()) return;
  let info = await W2.shared.ready();
  if (!info) return;
  let items = [], waarschuwingen = [], bron = '';
  const files = W2.shared.files();
  if (files.length) {
    for (const f of files) { const r = await uitBestand(f); items = items.concat(r.items); waarschuwingen = waarschuwingen.concat(r.waarschuwingen); }
    bron = files.map(f => f.name).join(', ');
  } else if (info.text) items = T.uitTekst(info.text, vandaag());
  const gelukt = await inlezen(items, waarschuwingen, bron);
  if (gelukt || !items.length) W2.shared.clear();
}

// ---------------------------------------------------------------- klikken
app.addEventListener('click', e => {
  const tog = e.target.closest('[data-tog]');
  const w = e.target.closest('[data-w2]');
  if (w) { const t = w2Taken().find(x => x.id === w.dataset.w2); if (!t) return; if (tog) { w2Toggle(t.id); try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* trillen kan niet op dit toestel: niet erg */ } render(); } else w2Sheet(t); return; }
  const br = e.target.closest('[data-bron]');
  if (br) { const i = uitBronnen().find(x => x.id === br.dataset.bron); if (i) tog ? bronKlaar(i) : bronSheet(i); return; }
  const it = e.target.closest('[data-id]');
  if (it) { const i = data.items.find(x => x.id === it.dataset.id); if (!i) return; tog ? toggle(i) : taakSheet(i); return; }
  const l = e.target.closest('[data-lijst]');
  if (l) return go('lijsten', l.dataset.lijst);
  const a = e.target.closest('[data-act]');
  if (!a) return;
  if (a.dataset.act === 'nieuw') taakForm();
  if (a.dataset.act === 'lijst') nieuweLijst().then(id => id && go('lijsten', id));
  if (a.dataset.act === 'plak') plakken();
  if (a.dataset.act === 'bestand') $('#bestand').click();
  if (a.dataset.act === 'lijstmenu') lijstMenu();
});
$('#seg').onclick = e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); };
$('#fab').onclick = () => taakForm();
$('#micfab').onclick = () => inspreekTaken();
/** Inspreken: "vrijdag tandarts bellen en voor 8 december paspoort verlengen" → taken met datum (met Claude als die aan staat). */
async function inspreekTaken() {
  const r = await UI.spraak.luister('Wat moet er gebeuren? Bv. vrijdag tandarts bellen');
  if (!r || !r.ok || !r.tekst) { if (r && r.fout && r.fout !== 'geannuleerd') toast(r.fout, 3500); return; }
  let items = null;
  if (window.W2AI && W2AI.klaar()) {
    toast('Even ordenen…', 15000);
    try {
      const x = await W2AI.tool({ tool: W2AI.TAKEN_TOOL, tekst: W2AI.takenVraag(r.tekst, vandaag(), data.lijsten.map(l => l.naam)), model: 'claude-haiku-5-5', max_tokens: 1024, timeout: 30000 });
      items = (x.taken || []).map(t => ({ lijst: String(t.lijst || '').slice(0, 60), titel: String(t.titel || '').trim().slice(0, 160), uiterlijk: /^\d{4}-\d{2}-\d{2}$/.test(t.uiterlijk || '') ? t.uiterlijk : '', klaar: false, uitleg: String(t.uitleg || '').slice(0, 500) })).filter(t => t.titel);
    } catch (e) { toast(e.message || String(e), 4000); }
    toast('');
  }
  if (!items || !items.length) items = T.uitTekst(r.tekst.charAt(0).toUpperCase() + r.tekst.slice(1), vandaag());
  // Zonder lijst in de tekst: op de lijst die open staat
  if (openLijst && openLijst !== 'w2') { const l = lijst(openLijst); if (l) items.forEach(x => { if (!x.lijst) x.lijst = l.naam; }); }
  inlezen(items, [], '🎤 «' + r.tekst + '»');
}

// Overzicht (startscherm) en meldingen op de uiterste dag
function publish() {
  const s = T.samenvatting(data, vandaag());
  D.set('dash-taken', { open: s.open, laat: s.laat, vandaag: s.vandaag, week: s.week, eerst: s.eerst });
  W2.publish('herinneringen-taken', s.herinneringen);
}

const h = location.hash.slice(1);
if (h.startsWith('l=')) { view = 'lijsten'; openLijst = decodeURIComponent(h.slice(2)); if (openLijst !== 'w2' && !data.lijsten.some(l => l.id === openLijst)) openLijst = ''; }
else if (h === 'lijsten') view = 'lijsten';
else if (h === 'nieuw') { history.replaceState(null, '', '#'); setTimeout(taakForm, 50); }
if (h === 'gedeeld') { history.replaceState(null, '', '#'); uitGedeeld(); }
publish();
render();
// Samen op de achtergrond bijwerken, zodat to-do's op jouw naam kloppen (en afvinken meteen bij de ander aankomt)
let bronT = null;
if (SM()) { Samen.on(w => { if (w === 'data') { clearTimeout(bronT); bronT = setTimeout(() => { if (!openLijst && view === 'overzicht') render(); }, 300); } }); Samen.start(); }
// 🛠 W2 Apps alleen voor de ontwikkelaar (met code op deze telefoon)
W2Ontw.laad().then(t => { if (t) render(); });
addEventListener('pageshow', e => { if (e.persisted) render(); });
