// reizen: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global addTickets, fotoKies, fotoLees, fsClose, fsOpen, importExcel, publishSoon, ticketCard, ticketsTab,
   widgetUitleg, zoekCodes -- namen uit de andere scripts van deze pagina */
/* exported QR_ICON, SOORT_KLEUR, findTicket, fs, lastPub, pngCache, pubT -- gebruikt door de andere scripts van deze pagina */
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, AREA = 'reizen';
const app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
D.recent('reizen');

const EMOJI = ['✈️', '🏝️', '🏔️', '🌴', '⛷️', '🏕️', '🚗', '🚆', '🏙️', '🥋', '🛳️', '🌍'];
const TEMPLATES = {
  basis: ['Paspoort of ID-kaart', 'Telefoon + oplader', 'Powerbank', 'Bankpas / creditcard', 'Medicijnen', 'Toilettas', 'Ondergoed en sokken', 'Pyjama', 'Oordopjes', 'Zonnebril'],
  zon: ['Zwemkleding', 'Zonnebrand', 'After sun', 'Snorkelset', 'Waterschoenen', 'Pet of hoed', 'Korte broeken', 'Slippers', 'Muggenspray', 'Strandlaken'],
  kou: ['Thermo-ondergoed', 'Muts', 'Handschoenen', 'Sjaal', 'Wollen sokken', 'Winterjas', 'Waterdichte schoenen', 'Fleece', 'Lippenbalsem', 'Handwarmers'],
  stad: ['Goede wandelschoenen', 'Dagrugzak', 'Regenjas of paraplu', 'Stekkeradapter', 'Plattegrond offline'],
  vliegen: ['Instapkaart', 'Vloeistoffen in zakje', 'Nekkussen', 'Koptelefoon', 'Pen (voor formulieren)']
};
const TPL_NAMES = { basis: 'Basis', zon: 'Zon & strand', kou: 'Kou & sneeuw', stad: 'Stedentrip', vliegen: 'Vliegen' };
const TODO = ['Reisverzekering checken', 'Online inchecken', 'Vervoer naar vliegveld regelen', 'Planten water / oppas', 'Geld wisselen of pinpas op wereld zetten'];

let data = { trips: [] };
let cur = null; // id van open reis
let deel = null; // delen met je partner via Samen (samen/deel.js)

// ---------------------------------------------------------------- opslag
async function load() { data = await D.secret.get(AREA, { trips: [] }); if (!data.trips) data.trips = []; data.trips.forEach(t => { if (!Array.isArray(t.tickets)) t.tickets = []; }); }
async function save() {
  try { await D.secret.set(AREA, data); if (deel) deel.push(); }
  catch (e) { if (e instanceof D.Locked) { toast('Op slot: ontgrendel eerst.'); start(); return; } toast('Opslaan lukte niet: ' + e.message); }
  publishSoon();
  // Samenvatting voor het overzicht (zonder documenten of codes)
  D.set('dash-reizen', data.trips.map(t => ({
    id: t.id, naam: t.naam, emoji: t.emoji, van: t.van, tot: t.tot,
    pack: [t.pak.filter(x => x.ok).length, t.pak.length], todo: [t.todo.filter(x => x.ok).length, t.todo.length], docs: t.docs.length, tickets: (t.tickets || []).length,
    ...deadlines(t)
  })));
}
const trip = id => data.trips.find(t => t.id === id);
/** Open taken met een uiterste datum: aantal te laat en de eerstvolgende (voor het overzicht). */
function deadlines(t) {
  const openReis = t.todo.filter(x => !x.ok && x.dl).sort((a, b) => a.dl < b.dl ? -1 : 1);
  const late = openReis.filter(x => D.date.days(x.dl) < 0).length;
  const nx = openReis.find(x => D.date.days(x.dl) >= 0);
  return { late, next: nx ? { t: nx.t, dl: nx.dl } : null };
}
const sorted = () => data.trips.slice().sort((a, b) => (a.van || '9') < (b.van || '9') ? -1 : 1);

// ---------------------------------------------------------------- weergave
function render() {
  const t = cur && trip(cur);
  $('#fab').hidden = !!t;
  $('#title').textContent = t ? t.naam : 'Reizen';
  t ? renderTrip(t) : renderList();
}

function whenText(t) {
  if (!t.van) return 'Nog geen datum';
  const a = D.date.nice(t.van, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  return t.tot && t.tot !== t.van ? a + ' – ' + D.date.nice(t.tot, { weekday: 'short', day: 'numeric', month: 'long' }) : a;
}

function renderList() {
  const today = D.date.today();
  const up = sorted().filter(t => !t.tot || t.tot >= today || !t.van);
  const past = sorted().filter(t => t.tot && t.tot < today).reverse();
  if (!data.trips.length) {
    app.innerHTML = `<div class="empty"><b>Nog geen reizen</b>Maak een reis aan en zet er je tickets, boekingscodes en paklijst in. Op het overzicht tel je dan af.<br><button class="btn" data-act="new" type="button">${icon('plus')}Reis toevoegen</button>
      <div class="btns xl"><button class="btn q" data-act="xlsx" type="button">${icon('upload')}Uit Excel laden</button><button class="btn q" data-act="xlsxtpl" type="button">${icon('file')}Invulbestand</button></div></div>`;
    return;
  }
  const row = t => {
    const d = D.date.days(t.van), dt = D.date.days(t.tot || t.van);
    const status = d == null ? '' : d > 0 ? `<span class="pill acc">${D.date.rel(d)}</span>` : dt >= 0 ? '<span class="pill acc">nu</span>' : '';
    const pk = t.pak.length ? ` · ${t.pak.filter(x => x.ok).length}/${t.pak.length} ingepakt` : '';
    return `<button class="row" data-open="${esc(t.id)}" type="button"><span class="ico">${esc(t.emoji || '✈️')}</span><span class="grow"><b>${esc(t.naam)}</b><span class="sub">${esc(whenText(t))}${pk}</span></span><span class="end">${status}</span></button>`;
  };
  const nx = Tickets.komend(data.trips)[0];
  app.innerHTML = (nx ? `<div class="sec"><h2>Eerstvolgende ticket</h2></div><div class="tk-next">${ticketCard(nx.t, nx.trip)}</div><div style="height:12px"></div>` : '') +
    (up.length ? `<div class="list">${up.map(row).join('')}</div>` : '<p class="muted">Geen komende reizen.</p>') +
    (past.length ? `<h2>Geweest <small>${past.length}</small></h2><div class="list past">${past.map(row).join('')}</div>` : '') +
    `<div class="btns xl"><button class="btn q" data-act="xlsx" type="button">${icon('upload')}Uit Excel laden</button><button class="btn q" data-act="xlsxtpl" type="button">${icon('file')}Invulbestand</button></div>
    <p class="muted small">Vul reizen, gegevens, paklijst en te-regelen in Excel in en laad ze hier in één keer. Bestaat een reis al (zelfde naam), dan wordt hij bijgewerkt met wat in het bestand staat. Ook te delen vanuit een andere app: Delen › W2 Apps.</p>`;
}

function checklist(list, kind) {
  return `<div class="card">${list.map((x, i) => `<div class="check${x.ok ? ' on' : ''}" data-tick="${kind}:${i}"><span class="box">${x.ok ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t">${esc(x.t)}</span><button class="x" data-del="${kind}:${i}" type="button" aria-label="Weghalen">${icon('x', 'width="16" height="16"')}</button></div>`).join('') || '<span class="muted small">Nog leeg.</span>'}
    <div class="addline"><input class="in" data-add="${kind}" placeholder="${kind === 'pak' ? 'Iets toevoegen aan de paklijst' : 'Iets om te regelen'}" enterkeyhint="done"><button class="btn q" data-addbtn="${kind}" type="button" aria-label="Toevoegen">${icon('plus')}</button></div></div>`;
}

function dlText(x) {
  if (!x.dl) return '';
  const d = D.date.days(x.dl), when = D.date.nice(x.dl, { weekday: 'short', day: 'numeric', month: 'short' });
  if (x.ok) return `<span class="dl">uiterlijk ${when}</span>`;
  const rel = d < 0 ? `${-d} ${d === -1 ? 'dag' : 'dagen'} te laat` : d === 0 ? 'vandaag' : d === 1 ? 'morgen' : `nog ${d} dagen`;
  return `<span class="dl${d < 0 ? ' late' : d <= 7 ? ' soon' : ''}">uiterlijk ${when} · ${rel}</span>`;
}
let showDone = false, tab = 'info';
/** Te regelen: open taken op datum (zonder datum achteraan), afgevinkte ingeklapt onderaan. */
function todoList(t) {
  const idx = t.todo.map((x, i) => i);
  const openReis = idx.filter(i => !t.todo[i].ok).sort((a, b) => (t.todo[a].dl || '9') < (t.todo[b].dl || '9') ? -1 : (t.todo[a].dl || '9') > (t.todo[b].dl || '9') ? 1 : a - b);
  const done = idx.filter(i => t.todo[i].ok);
  const row = i => { const x = t.todo[i]; return `<div class="check${x.ok ? ' on' : ''}"><span class="box" data-tick="todo:${i}" role="checkbox" aria-checked="${!!x.ok}">${x.ok ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t" data-todo="${i}"><b>${esc(x.t)}</b>${dlText(x)}${x.info && !x.ok ? `<span class="info">${esc(x.info)}</span>` : ''}</span></div>`; };
  return `<div class="card todo">${openReis.map(row).join('') || (t.todo.length ? '<span class="muted small">Alles geregeld.</span>' : '<span class="muted small">Nog leeg.</span>')}
    ${done.length ? `<div class="done-h" data-act="donetoggle">${showDone ? '▾' : '▸'} Geregeld (${done.length})</div>${showDone ? done.map(row).join('') : ''}` : ''}
    <div class="addline"><input class="in" data-add="todo" placeholder="Iets om te regelen" enterkeyhint="done"><button class="btn q" data-addbtn="todo" type="button" aria-label="Toevoegen">${icon('plus')}</button></div></div>`;
}
async function todoForm(t, i) {
  const x = t.todo[i];
  const r = await sheet('Te regelen', `
    <label class="f">Wat<input class="in" name="t" value="${esc(x.t)}"></label>
    <label class="f">Uiterlijk<input class="in" type="date" name="dl" value="${esc(x.dl || '')}"></label>
    <label class="f">Toelichting<textarea class="in" name="info" style="min-height:90px">${esc(x.info || '')}</textarea></label>
    <label class="f" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" name="ok"${x.ok ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--acc)">Geregeld</label>`,
  [{ label: 'Verwijderen', value: 'del', kind: 'danger' }, { label: 'Bewaren', value: 'ok', check: f => f.t.trim() ? '' : 'Vul in wat er geregeld moet worden.' }]).done;
  if (r.value === 'ok') Object.assign(x, { t: r.form.t.trim(), dl: r.form.dl || '', info: r.form.info.trim(), ok: !!r.form.ok });
  else if (r.value === 'del') t.todo.splice(i, 1);
  else return;
  await save(); render();
}

function renderTrip(t) {
  document.documentElement.style.setProperty('--toph', $('.top').offsetHeight + 'px');
  const pk = t.pak.filter(x => x.ok).length, openReis = t.todo.filter(x => !x.ok).length, late = deadlines(t).late;
  const tabs = [
    ['info', 'Overzicht', `<span class="n">${t.codes.length ? t.codes.length + ' gegevens' : '&nbsp;'}</span>`],
    ['tickets', 'Tickets', `<span class="n">${(n => n ? n + (n === 1 ? ' ticket' : ' tickets') : '&nbsp;')(t.tickets.filter(x => Tickets.komt(x, t)).length)}</span>`],
    ['todo', 'Regelen', `<span class="n${late ? ' late' : ''}">${late ? late + ' te laat' : openReis ? openReis + ' open' : t.todo.length ? 'klaar' : '&nbsp;'}</span>`],
    ['pak', 'Paklijst', `<span class="n">${t.pak.length ? pk + '/' + t.pak.length : '&nbsp;'}</span>`],
    ['plan', 'Planning', `<span class="n">${(n => n ? n + ' dagen' : '&nbsp;')((t.notities || '').split('\n').filter(l => /^(ma|di|wo|do|vr|za|zo)\.?\s+\d{1,2}\s+[a-z]{3,}\.?\s*[·:–-]/i.test(l.trim())).length)}</span>`]
  ];
  const seg = `<nav class="seg" role="tablist">${tabs.map(([k, l, n]) => `<button type="button" role="tab" data-tab="${k}" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}">${l}${n}</button>`).join('')}</nav>`;
  let body = '';
  if (tab === 'info') body = tripInfo(t);
  else if (tab === 'tickets') body = ticketsTab(t);
  else if (tab === 'todo') body = `<div class="sec"><h2>Te regelen <small>${t.todo.length ? (t.todo.length - openReis) + '/' + t.todo.length + ' geregeld' : ''}${late ? ` · <span class="late-n">${late} te laat</span>` : ''}</small></h2></div>${todoList(t)}`;
  else if (tab === 'pak') body = `<div class="sec"><h2>Paklijst <small>${t.pak.length ? pk + '/' + t.pak.length + ' ingepakt' : ''}</small></h2><button class="btn q" data-act="tpl" type="button">Lijst erbij</button></div>
    ${t.pak.length ? `<div class="bar"><i style="width:${Math.round(pk / t.pak.length * 100)}%"></i></div>` : ''}${checklist(t.pak, 'pak')}`;
  else body = `<div class="sec"><h2>Planning</h2><span class="btns" style="margin:0"><button class="btn q" data-act="foto" type="button">${icon('camera')}Foto</button><button class="btn q" data-act="notes" type="button">${icon('edit')}Bewerken</button></span></div>
    <div class="card">${t.notities ? planHtml(t) : '<span class="muted small">Dagplanning, adressen, telefoonnummers… Regels als "vr 5 feb · Husky-tocht" worden per dag getoond. Met <b>Foto</b> zet Claude een boeking of ophaalpunt er vanzelf in.</span>'}</div>`;
  app.innerHTML = (tab === 'info' ? heroHtml(t) : '') + seg + body;
}
function heroHtml(t) {
  const d = D.date.days(t.van), dt = D.date.days(t.tot || t.van);
  let count = '';
  if (d != null && d > 0) count = `<div class="count"><b>${d}</b><span>${d === 1 ? 'nachtje slapen' : 'nachtjes slapen'}</span></div>`;
  else if (d != null && dt >= 0) count = `<div class="count"><b>Dag ${1 - d}</b><span>van ${D.date.days(t.tot) - d + 1}</span></div>`;
  return `<div class="hero"><span class="em">${esc(t.emoji || '✈️')}</span><b>${esc(t.naam)}</b><span class="when">${esc(whenText(t))}${t.bestemming ? ' · ' + esc(t.bestemming) : ''}</span>${count}</div>`;
}
function tripInfo(t) {
  const tk = Tickets.sorteer(t.tickets.filter(x => Tickets.komt(x, t)), t)[0];
  const tkHtml = tk ? `<div class="sec"><h2>Eerstvolgende ticket</h2><button class="btn q" data-tab="tickets" type="button">Alle tickets</button></div><div class="tk-next">${ticketCard(tk, t)}</div>` : '';
  const next = t.todo.map((x, i) => i).filter(i => !t.todo[i].ok).sort((a, b) => (t.todo[a].dl || '9') < (t.todo[b].dl || '9') ? -1 : (t.todo[a].dl || '9') > (t.todo[b].dl || '9') ? 1 : a - b).slice(0, 3);
  const nOpen = t.todo.filter(x => !x.ok).length;
  return `${tkHtml}${next.length ? `<div class="sec"><h2>Eerst te doen</h2></div>
    <div class="card todo next">${next.map(i => { const x = t.todo[i]; return `<div class="check"><span class="box" data-tick="todo:${i}" role="checkbox" aria-checked="false"></span><span class="t" data-todo="${i}"><b>${esc(x.t)}</b>${dlText(x)}</span></div>`; }).join('')}
    ${nOpen > next.length ? `<button class="more" data-tab="todo" type="button">Alle ${nOpen} open taken →</button>` : ''}</div>` : ''}

    <button class="btn fotobtn" data-act="foto" type="button">${icon('camera')}Foto of screenshot lezen</button>
    <p class="muted small" style="margin:2px 0 0;text-align:center">Boeking, voucher of ophaalpunt: Claude zet het in Planning en Gegevens.</p>

    <div class="sec"><h2>Belangrijke gegevens</h2><button class="btn q" data-act="addcode" type="button">${icon('plus')}Toevoegen</button></div>
    <div class="card">${t.codes.map((c, i) => `<div class="code"><div class="kv"><span class="k">${esc(c.label)}</span><span class="v">${esc(c.waarde)}</span></div>${c.kaart ? `<button data-kaart="${i}" type="button" aria-label="Op de kaart" style="font-size:19px">📍</button>` : ''}<button data-copy="${i}" type="button" aria-label="Kopieer">${icon('copy')}</button><button data-codemenu="${i}" type="button" aria-label="Bewerken">${icon('more')}</button></div>`).join('') || '<span class="muted small">Vluchtnummer, boekingscode, adres van het hotel, huurauto…</span>'}</div>

    <div class="sec"><h2>Documenten <small>${t.docs.length || ''}</small></h2><button class="btn" data-act="adddoc" type="button">${icon('upload')}Toevoegen</button></div>
    ${t.docs.length ? '' : '<p class="muted small" style="margin:-6px 0 0">Tickets, instapkaarten, hotelboeking. Kies ze uit je Google Drive of telefoon; ze worden versleuteld bewaard en werken ook zonder internet.</p>'}
    <div class="list">${t.docs.map((f, i) => `<button class="row doc" data-doc="${i}" type="button"><span class="ico">${icon('file')}</span><span class="grow"><b>${esc(f.titel || f.name)}</b><span class="sub">${esc(f.soort || 'Document')} · ${UI.fmtSize(f.size || 0)}</span></span><span class="end" data-docmenu="${i}" role="button" aria-label="Meer">⋯</span></button>`).join('')}</div>

    <div class="btns" style="margin-top:22px"><button class="btn q" data-act="edit" type="button">${icon('edit')}Reis bewerken</button><button class="btn danger" data-act="delete" type="button">${icon('trash')}Verwijderen</button></div>`;
}

/* Planning: notities netjes tonen. "vr 5 feb · tekst" = een dag (vandaag gemarkeerd), HOOFDLETTERS = kopje. */
const MON = { jan: 0, feb: 1, mrt: 2, maa: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, dec: 11 };
function dayDate(t, dd, mon) {
  const m = MON[mon.slice(0, 3).toLowerCase()];
  if (m == null) return '';
  const y0 = +(t.van || D.date.today()).slice(0, 4);
  for (const y of [y0, y0 + 1]) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    if (!t.van || (iso >= t.van && iso <= (t.tot || t.van))) return iso;
  }
  return '';
}
function planHtml(t) {
  const out = [];
  for (const raw of t.notities.split('\n')) {
    const line = raw.trim();
    if (!line) { out.push('<div class="gap"></div>'); continue; }
    const m = /^(ma|di|wo|do|vr|za|zo)\.?\s+(\d{1,2})\s+([a-z]{3,})\.?\s*[·:–-]\s*(.+)$/i.exec(line);
    if (m) {
      const iso = dayDate(t, +m[2], m[3]), rel = iso ? D.date.days(iso) : null;
      let rest = m[4], head = '';
      const c = /^([^:·]{2,40}):\s+(.+)$/.exec(rest);
      if (c) { head = c[1]; rest = c[2]; }
      const parts = rest.split(/\s+·\s+/).map(x => x.trim()).filter(Boolean);
      out.push(`<div class="day${rel === 0 ? ' today' : rel != null && rel < 0 ? ' past' : ''}"><div class="dt"><small>${rel === 0 ? 'nu' : esc(m[1])}</small><b>${+m[2]}</b><span>${esc(m[3].slice(0, 3))}</span></div>
        <div class="tx">${head ? `<b>${esc(head)}</b>` : ''}${parts.length > 1 ? `<ul>${parts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<div>${esc(parts[0] || '')}</div>`}</div></div>`);
    } else if (/^[^a-z]{4,}$/.test(line) && /[A-Z]/.test(line)) out.push(`<h3>${esc(line)}</h3>`);
    else out.push(`<p>${esc(line)}</p>`);
  }
  return `<div class="plan">${out.join('').replace(/^(<div class="gap"><\/div>)+|(<div class="gap"><\/div>)+$/g, '')}</div>`;
}

// ---------------------------------------------------------------- formulieren
function tripForm(t) {
  t = t || {};
  const em = t.emoji || '✈️';
  const tplBoxes = t.id ? '' : `<div><div class="muted small" style="font-weight:600;margin-bottom:6px">Paklijst om mee te beginnen</div><div class="tpl">${Object.keys(TEMPLATES).map(k => `<label><input type="checkbox" name="tpl_${k}" ${k === 'basis' ? 'checked' : ''}>${TPL_NAMES[k]}</label>`).join('')}</div></div>`;
  const s = sheet(t.id ? 'Reis bewerken' : 'Nieuwe reis', `
    <label class="f">Naam<input class="in" name="naam" value="${esc(t.naam || '')}" placeholder="Bijv. Bonaire" autocomplete="off"></label>
    <div class="emojis">${EMOJI.map(e => `<button type="button" data-em="${e}" class="${e === em ? 'on' : ''}">${e}</button>`).join('')}</div>
    <input type="hidden" name="emoji" value="${em}">
    <label class="f">Bestemming (optioneel)<input class="in" name="bestemming" value="${esc(t.bestemming || '')}" placeholder="Bijv. Kralendijk"></label>
    <div class="grid2"><label class="f">Vertrek<input class="in" type="date" name="van" value="${esc(t.van || '')}"></label><label class="f">Terug<input class="in" type="date" name="tot" value="${esc(t.tot || '')}"></label></div>
    ${tplBoxes}`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: t.id ? 'Bewaren' : 'Aanmaken', value: 'ok', check: f => !f.naam.trim() ? 'Geef de reis een naam.' : (f.van && f.tot && f.tot < f.van ? 'Terug ligt vóór vertrek.' : '') }], { focus: !t.id });
  s.el.addEventListener('click', e => {
    const b = e.target.closest('[data-em]'); if (!b) return;
    UI.$$('[data-em]', s.el).forEach(x => x.classList.toggle('on', x === b));
    $('[name=emoji]', s.el).value = b.dataset.em;
  });
  return s.done;
}

async function newTrip() {
  const r = await tripForm();
  if (r.value !== 'ok') return;
  const f = r.form;
  const pak = [];
  Object.keys(TEMPLATES).forEach(k => { if (f['tpl_' + k]) TEMPLATES[k].forEach(x => pak.includes(x) || pak.push(x)); });
  const t = { id: D.uid(), naam: f.naam.trim(), emoji: f.emoji, bestemming: f.bestemming.trim(), van: f.van, tot: f.tot || f.van, notities: '', docs: [], codes: [], tickets: [],
    pak: pak.map(x => ({ t: x, ok: false })), todo: TODO.map(x => ({ t: x, ok: false })), made: Date.now() };
  data.trips.push(t);
  await save();
  openReis(t.id);
  return t;
}

function openReis(id) { cur = id; tab = 'info'; history.replaceState(null, '', id ? '#' + id : '#'); window.scrollTo(0, 0); render(); }
window.UIback = () => { if (fsClose()) return true; if (cur && tab !== 'info') { setTab('info'); return true; } if (cur) { openReis(null); return true; } return false; };
function setTab(k) {
  tab = k; render();
  const seg = $('.seg'); if (seg && window.scrollY > seg.offsetTop) window.scrollTo(0, Math.max(0, seg.offsetTop - 8));
}
$('#back').addEventListener('click', e => { if (cur) { e.preventDefault(); openReis(null); } });

// ---------------------------------------------------------------- acties
let pickFor = null;
$('#pick').addEventListener('change', async e => {
  const t = trip(pickFor), list = Array.from(e.target.files || []);
  e.target.value = '';
  if (!t || !list.length) return;
  addDocs(t, list);
});
async function addDocs(t, list) {
  toast(list.length > 1 ? `${list.length} bestanden bewaren…` : 'Bewaren…', 8000);
  const nieuw = [], passen = [];
  try {
    for (const file of list) {
      if (file.size > 25 * 1048576) { toast(file.name + ' is groter dan 25 MB, overgeslagen.'); continue; }
      const f = await D.files.put(AREA, file);
      f.titel = file.name.replace(/\.[^.]+$/, '');
      f.soort = guessKind(file.name);
      t.docs.push(f);
      nieuw.push(f);
      // Wallet-bestand: meteen een ticket van maken
      if (/\.pkpass$/i.test(file.name) || /pkpass/.test(file.type || '')) {
        try { passen.push(await Tickets.readPkpass(await file.arrayBuffer(), { doc: f.id, ref: t.van })); }
        catch (e) { toast(file.name + ': ' + e.message, 5000); }
      }
    }
    await save();
    toast('Bewaard');
  } catch (err) { toast(err instanceof D.Locked ? 'Op slot: ontgrendel eerst.' : 'Bewaren lukte niet: ' + err.message); render(); return; }
  if (passen.length) {
    const n = addTickets(t, passen);
    await save();
    toast(n ? (n === 1 ? 'Ticket toegevoegd' : n + ' tickets toegevoegd') : 'Dit ticket stond er al');
    if (n) { tab = 'tickets'; }
  }
  render();
  // Tickets en instapkaarten: codes zoeken in de nieuwe pdf's en afbeeldingen
  const scan = nieuw.filter(f => scanbaar(f));
  if (scan.length && W2.herken.kanTicket()) await zoekCodes(t, scan, true);
}

// Delen naar W2: Reizen geopend met #gedeeld. Bestanden → documenten van een reis; alleen tekst → bij Planning.
async function fromShare() {
  const s = await W2.shared.ready();
  if (!s) return;
  let files = W2.shared.files();
  // Excel (Reizen-bestand): meteen laden, zonder te vragen bij welke reis.
  const excel = files.filter(isExcel);
  if (excel.length) {
    W2.shared.clear();
    for (const f of excel) await importExcel(f);
    files = files.filter(f => !isExcel(f));
    if (!files.length) return;
  }
  const text = [s.subject && !(s.text || '').includes(s.subject) ? s.subject : '', s.text || ''].filter(Boolean).join('\n').trim();
  if (!files.length && !text) { W2.shared.clear(); toast('Er zat niets bruikbaars bij.'); return; }
  const now = D.date.today();
  const list = data.trips.slice().sort((a, b) => ((a.tot || a.van) < now) - ((b.tot || b.van) < now) || (a.van < b.van ? -1 : 1));
  const wat = files.length ? `${files.length} bestand${files.length === 1 ? '' : 'en'} (${files.map(f => f.name).join(', ')})` : 'de tekst (bij Planning)';
  const sh = sheet('Bij welke reis?', `<div class="muted small">${esc(wat)}</div>
    <div class="list">${list.map(t => `<button class="row" type="button" data-t="${esc(t.id)}"><span class="ico">${esc(t.emoji || '✈️')}</span><span class="grow"><b>${esc(t.naam)}</b><span class="sub">${esc(whenText(t))}</span></span></button>`).join('')}
    <button class="row" type="button" data-t="nieuw"><span class="ico">${icon('plus')}</span><span class="grow"><b>Nieuwe reis</b></span></button></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) sh.close(b.dataset.t); });
  const r = await sh.done;
  if (!r.value) { W2.shared.clear(); return; }
  const t = r.value === 'nieuw' ? await newTrip() : trip(r.value);
  if (!t) { W2.shared.clear(); return; }
  W2.shared.clear();
  openReis(t.id);
  // Foto of screenshot: laten lezen (planning, ophaalpunt) of gewoon als document
  if (files.length && files.every(f => /^image\//.test(f.type || '')) && ReisFoto.klaar()) {
    const k = await sheet(files.length > 1 ? files.length + " foto's" : 'Foto', `<div class="muted">Wil je dat Claude ${files.length > 1 ? 'ze leest' : 'hem leest'} en in de reis zet (Planning, ophaalpunt, boekingscode), of alleen bewaren bij Documenten?</div>`,
      [{ label: 'Alleen bewaren', value: 'doc', kind: 'q' }, { label: 'Laten lezen', value: 'lees' }]).done;
    if (k.value === 'lees') { for (const f of files) await fotoLees(t, f); return; }
    if (!k.value) return;
  }
  if (files.length) await addDocs(t, files);
  else {
    t.notities = ((t.notities || '').replace(/\s+$/, '') + (t.notities ? '\n\n' : '') + text).slice(0, 20000);
    await save();
    setTab('plan');
    toast('Bij Planning gezet');
  }
}
function isExcel(f) {
  return /\.xlsx?$/i.test(f.name || '') || /spreadsheetml|ms-excel/.test(f.type || '');
}
function guessKind(n) {
  n = n.toLowerCase();
  if (/board|instap|ticket|e-?ticket|vlucht|flight|klm|tui|transavia|corendon|sas|norwegian/.test(n)) return 'Vlucht';
  if (/hotel|booking|airbnb|resort|apartment|accommodat|verblijf/.test(n)) return 'Verblijf';
  if (/huur|rental|car|auto|hertz|avis|sixt/.test(n)) return 'Huurauto';
  if (/verzeker|insurance|polis/.test(n)) return 'Verzekering';
  return 'Document';
}

app.addEventListener('click', async e => {
  const el = e.target.closest('[data-act],[data-open],[data-doc],[data-docmenu],[data-tick],[data-del],[data-addbtn],[data-copy],[data-kaart],[data-codemenu],[data-todo],[data-tab],[data-ticket]');
  if (!el) return;
  const t = cur && trip(cur);
  const ds = el.dataset;
  if (ds.open) return openReis(ds.open);
  if (ds.tab) return setTab(ds.tab);
  if (ds.act === 'new') return newTrip();
  if (ds.act === 'xlsx') { $('#pickx').click(); return; }
  if (ds.act === 'xlsxtpl') return saveTemplate();
  if (ds.ticket) return fsOpen(ds.ticket, t);
  if (!t) return;
  if (ds.docmenu != null) { e.stopPropagation(); return docMenu(t, +ds.docmenu); }
  if (ds.doc != null) return openDoc(t, +ds.doc);
  if (ds.tick) {
    if (e.target.closest('[data-del]')) return;
    const [k, i] = ds.tick.split(':'); t[k][+i].ok = !t[k][+i].ok; await save(); return render();
  }
  if (ds.del) { const [k, i] = ds.del.split(':'); t[k].splice(+i, 1); await save(); return render(); }
  if (ds.addbtn) return addItem(t, ds.addbtn);
  if (ds.todo != null) return todoForm(t, +ds.todo);
  if (ds.copy != null) { copy(t.codes[+ds.copy].waarde); return; }
  if (ds.kaart != null) { const url = ReisFoto.kaartLink(t.codes[+ds.kaart].kaart); if (!W2.openLink(url)) window.open(url, '_blank'); return; }
  if (ds.codemenu != null) return codeForm(t, +ds.codemenu);
  return reisActie(t, ds.act);
});
/** Een gedeeld document openen; staat het hier nog niet, dan eerst ophalen. */
async function openDoc(t, i) {
  const f = t.docs[i];
  try { await D.files.open(AREA, f); }
  catch (err) {
    if (err instanceof D.Locked) { toast('Op slot: ontgrendel eerst.'); return; }
    // Gedeeld document dat hier nog niet binnen is: nu ophalen en opnieuw openen
    if (deel && deel.active) {
      toast('Document ophalen…', 8000);
      try { if (await deel.fetchFile({ id: f.id, put: b64 => D.files.putRaw(AREA, f.id, b64) })) { await D.files.open(AREA, f); toast('Geopend'); return; } } catch (e2) { window.W2 && W2.stil && W2.stil(e2, 'bestand'); }
      toast('Dit document is nog niet binnen. Staat het apparaat dat het toevoegde online?'); return;
    }
    toast('Openen lukte niet: ' + err.message);
  }
}

/** De knoppen van een geopende reis (data-act). */
/** Bestand kiezen voor deze reis (document of ticket). */
function kiesVoorReis(t) { pickFor = t.id; $('#pick').click(); }
/** Knoppen (data-act) op een reis. */
const REIS_ACTIE = {
  edit: t => reisBewerk(t),
  donetoggle: () => { showDone = !showDone; return render(); },
  adddoc: kiesVoorReis,
  addcode: t => codeForm(t, -1),
  foto: t => fotoKies(t),
  addticket: kiesVoorReis,
  scandocs: t => zoekCodes(t, t.docs.filter(scanbaar), false),
  widget: () => widgetUitleg(),
  tpl: t => lijstErbij(t),
  notes: t => notitiesForm(t),
  delete: t => reisWeg(t)
};
async function reisActie(t, act) {
  const doe = Object.prototype.hasOwnProperty.call(REIS_ACTIE, act) ? REIS_ACTIE[act] : null;
  if (doe) return doe(t);
}

async function reisBewerk(t) {
  const r = await tripForm(t);
  if (r.value !== 'ok') return;
  Object.assign(t, { naam: r.form.naam.trim(), emoji: r.form.emoji, bestemming: r.form.bestemming.trim(), van: r.form.van, tot: r.form.tot || r.form.van });
  await save(); return render();
}
async function lijstErbij(t) {
  const r = await sheet('Lijst erbij', `<div class="tpl">${Object.keys(TEMPLATES).map(k => `<label><input type="checkbox" name="tpl_${k}">${TPL_NAMES[k]}</label>`).join('')}</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  Object.keys(TEMPLATES).forEach(k => { if (r.form['tpl_' + k]) TEMPLATES[k].forEach(x => t.pak.some(p => p.t === x) || t.pak.push({ t: x, ok: false })); });
  await save(); return render();
}
async function notitiesForm(t) {
  const r = await sheet('Planning en notities', `<textarea class="in" name="n" style="min-height:220px">${esc(t.notities || '')}</textarea>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  t.notities = r.form.n; await save(); return render();
}
async function reisWeg(t) {
  if (!(await bevestig(`<b>${esc(t.naam)}</b> verwijderen, met alle ${t.docs.length} documenten?`, 'Verwijderen', true))) return;
  for (const f of t.docs) { try { await D.files.del(AREA, f.id); } catch (err) { window.W2 && W2.stil && W2.stil(err, 'bestand'); } }
  data.trips = data.trips.filter(x => x !== t);
  await save(); return openReis(null);
}
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.add) return;
  const t = cur && trip(cur); if (t) addItem(t, e.target.dataset.add);
});
async function addItem(t, kind) {
  const inp = $(`[data-add="${kind}"]`);
  const v = inp.value.trim(); if (!v) return;
  t[kind].push({ t: v, ok: false });
  await save(); render();
  const again = $(`[data-add="${kind}"]`); again && again.focus();
}
function copy(text) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Gekopieerd'), () => toast(text));
}

async function docMenu(t, i) {
  const f = t.docs[i];
  const kinds = ['Vlucht', 'Verblijf', 'Huurauto', 'Verzekering', 'Excursie', 'Document'];
  const r = await sheet(f.titel || f.name, `
    <label class="f">Naam<input class="in" name="titel" value="${esc(f.titel || f.name)}"></label>
    <label class="f">Soort<select class="in" name="soort">${kinds.map(k => `<option ${k === (f.soort || 'Document') ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <span class="muted small">${esc(f.name)} · ${UI.fmtSize(f.size || 0)}</span>`,
  [{ label: 'Verwijderen', value: 'del', kind: 'danger' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value === 'ok') { f.titel = r.form.titel.trim() || f.name; f.soort = r.form.soort; await save(); render(); }
  if (r.value === 'del' && await bevestig(`<b>${esc(f.titel || f.name)}</b> verwijderen?`, 'Verwijderen', true)) await docWeg(t, i, f);
}
async function docWeg(t, i, f) {
  try { await D.files.del(AREA, f.id); } catch (err) { window.W2 && W2.stil && W2.stil(err, 'bestand'); }
  t.docs.splice(i, 1); await save(); render();
}

async function codeForm(t, i) {
  const c = i >= 0 ? t.codes[i] : { label: '', waarde: '' };
  const sug = ['Vluchtnummer heen', 'Vluchtnummer terug', 'Boekingscode', 'Hotel', 'Adres', 'Huurauto', 'Telefoon'];
  const r = await sheet(i >= 0 ? 'Gegeven bewerken' : 'Gegeven toevoegen', `
    <label class="f">Wat<input class="in" name="label" list="sug" value="${esc(c.label)}" placeholder="Bijv. Boekingscode"><datalist id="sug">${sug.map(x => `<option value="${x}">`).join('')}</datalist></label>
    <label class="f">Waarde<input class="in" name="waarde" value="${esc(c.waarde)}" placeholder="Bijv. KL1234 of ABC12D" autocomplete="off"></label>`,
  (i >= 0 ? [{ label: 'Verwijderen', value: 'del', kind: 'danger' }] : [{ label: 'Annuleren', value: null, kind: 'q' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => !f.label.trim() || !f.waarde.trim() ? 'Vul beide in.' : '' }]), { focus: true }).done;
  if (r.value === 'ok') { const n = { label: r.form.label.trim(), waarde: r.form.waarde.trim() }; i >= 0 ? (t.codes[i] = Object.assign({}, c, n)) : t.codes.push(n); }
  else if (r.value === 'del') t.codes.splice(i, 1);
  else return;
  await save(); render();
}

$('#fab').onclick = newTrip;

// ---------------------------------------------------------------- tickets (wallet)
const SOORT_KLEUR = { Vlucht: '#1f5fbf', Trein: '#9a7400', Bus: '#2e7d32', Boot: '#00838f', Evenement: '#8e24aa', Verblijf: '#6d4c41', Huurauto: '#c62828', Excursie: '#e65100', Ticket: '#455a64' };
const QR_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h2v2h-2zm2 2h2v2h-2zm2-2h2v2h-2zm2 2h2v2h-2zm-6 2h2v2h-2zm4 0h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2z"/></svg>';
const scanbaar = f => /^(application\/pdf|image\/)/.test(f.mime || D.mimeOf(f.name) || '') && (f.size || 0) <= 15 * 1048576;
const findTicket = id => { for (const trip of data.trips) { const t = (trip.tickets || []).find(x => x.id === id); if (t) return { t, trip }; } return null; };





// Widget: komende tickets met hun code als plaatje doorgeven aan de app (native 12)
let pubT = 0, lastPub = '';
const pngCache = new Map();

// Ticket over het hele scherm: wit, groot, volle helderheid; vegen of ‹ › voor het volgende
let fs = null;



$('#pickx').addEventListener('change', async e => {
  const file = (e.target.files || [])[0];
  e.target.value = '';
  if (file) await importExcel(file);
});


async function saveTemplate() {
  try {
    const res = await fetch('invulbestand-reizen.xlsx');
    if (!res.ok) throw new Error('invulbestand niet gevonden');
    const st = await D.saveAs('Reizen invulbestand.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', await D.toB64(await res.blob()));
    if (st === 'ok') toast('Invulbestand bewaard. Vul het in en kies daarna "Uit Excel laden".', 5000);
  } catch (err) { toast('Bewaren lukte niet: ' + err.message); }
}

// ---------------------------------------------------------------- slot-knop
function lockBtn() {
  const b = $('#lockbtn');
  if (!D.lock.available()) return;
  const st = D.lock.status();
  b.hidden = false;
  const on = !!st.areas[AREA];
  b.innerHTML = icon(on ? 'lock' : 'unlock');
  b.style.color = on ? 'var(--acc)' : 'var(--muted)';
  b.onclick = async () => {
    if (st.can === 'none') return toast('Stel eerst een schermvergrendeling in op je telefoon.');
    if (!(await bevestig(on ? 'Slot van Reizen <b>uitzetten</b>?' : 'Reizen <b>op slot</b> zetten? Je opent ze dan met je vingerafdruk of pincode.', on ? 'Uitzetten' : 'Op slot'))) return;
    const r = await D.lock.set(AREA, !on);
    toast(r.ok ? (on ? 'Slot staat uit' : 'Reizen zit op slot') : 'Niet gelukt');
    lockBtn();
  };
}

// ---------------------------------------------------------------- start
function start() {
  if (UI.outdated(app)) return;
  UI.gate(app, AREA, 'Reizen', async () => {
    try { await load(); } catch (e) { if (e instanceof D.Locked) return start(); app.innerHTML = `<div class="notice">Lezen lukte niet: ${esc(e.message)}</div>`; return; }
    lockBtn();
    koppelDeel();
    publishSoon();
    const h = location.hash.slice(1);
    if (h === 'nieuw') { history.replaceState(null, '', '#'); render(); newTrip(); }
    else if (h === 'gedeeld') { history.replaceState(null, '', '#'); openReis(null); fromShare(); }
    else openReis(h && trip(h) ? h : null);
  });
}
// ---------------------------------------------------------------- delen met je partner (Samen)
/** Wat van een reis gedeeld wordt: alles, behalve de uitsnede (foto) van tickets waarvan de code zelf te tekenen is,
    en hele grote uitsnedes. Die maken een reis te groot voor de database (max. 1 MB per reis). */
function deelKopie(t) {
  if (!(t.tickets || []).some(x => x.crop)) return t;
  return Object.assign({}, t, { tickets: t.tickets.map(x => x.crop && (Tickets.kanTekenen(x) || x.crop.length > 150000) ? Object.assign({}, x, { crop: '' }) : x) });
}
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'reizen',
    lees: async () => Object.fromEntries(data.trips.map(t => [t.id, deelKopie(t)])),
    // Nieuwe stand van de ander: objecten op hun plek bijwerken, zodat een open venster zijn reis niet kwijtraakt
    schrijf: async map => {
      const old = Object.fromEntries(data.trips.map(t => [t.id, t]));
      // Uitsnedes van tickets gaan niet mee (te groot); die van dit apparaat bewaren
      const crops = {};
      data.trips.forEach(t => (t.tickets || []).forEach(x => { if (x.crop) crops[x.id] = x.crop; }));
      data.trips = Object.entries(map).map(([id, o]) => {
        const nu = JSON.parse(JSON.stringify(o)), t = old[id];
        (nu.tickets || []).forEach(x => { if (!x.crop && crops[x.id]) x.crop = crops[x.id]; });
        if (!t) return nu;
        Object.keys(t).forEach(k => delete t[k]);
        return Object.assign(t, nu);
      });
      data.trips.forEach(t => { if (!Array.isArray(t.tickets)) t.tickets = []; });
      await save();
      if (cur && !trip(cur)) openReis(null); else render();
    },
    bestanden: t => (t.docs || []).map(f => ({ id: f.id, naam: f.name, mime: f.mime, get: () => D.files.get(AREA, f.id), put: b64 => D.files.putRaw(AREA, f.id, b64) }))
  });
  W2Deel.badge();
}

start();
