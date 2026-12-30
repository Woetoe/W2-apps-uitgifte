// recepten: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, app = $('#app');
// Elke wijziging in de opslag gaat ook naar je partner (als Samen gekoppeld is), via samen/deel.js
let deel = null;
const deelWrap = o => Object.assign({}, o, ...['put', 'del', 'putMany', 'clear'].map(m => ({ [m]: (...a) => o[m](...a).then(r => { if (deel) deel.push(); return r; }) })));
const db = deelWrap(D.idb('w2-recepten')), fotos = deelWrap(D.idb('w2-recepten-foto'));
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('upload');
$('#menu').innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
D.recent('recepten');

let all = [], q = '', boek = '', favOnly = false, limit = 150, cur = null, servings = null;
const strike = new Set();

async function load() { all = (await db.all()) || []; all.sort((a, b) => a.titel.localeCompare(b.titel, 'nl')); }
const byId = id => all.find(r => r.id === id);

// ---------------------------------------------------------------- hoeveelheden omrekenen
// dezelfde rekenregels als de boodschappenlijst (samen/boodschappen.js)
const { num, fmt, scaleText, QTY } = window.Boodschappen;
function scale(line, f) {
  if (f === 1) return esc(line);
  const m = QTY.exec(line);
  if (!m) return esc(line);
  const a = num(m[1]); if (!isFinite(a)) return esc(line);
  let s = fmt(a * f);
  if (m[3]) { const b = num(m[3]); if (isFinite(b)) s += '–' + fmt(b * f); }
  return `<b>${esc(s)}</b>` + esc(line.slice(m[0].length));
}

// ---------------------------------------------------------------- lijst
function render() {
  const r = cur && byId(cur);
  $('#fab').hidden = !!r || !all.length;
  $('#title').textContent = r ? '' : 'Recepten';
  r ? renderRecipe(r) : renderList();
}
function filtered() {
  let l = all;
  if (boek) l = l.filter(r => r.boek === boek);
  if (favOnly) l = l.filter(r => r.fav);
  if (q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    l = l.filter(r => { const h = (r.titel + ' ' + r.ingr.join(' ') + ' ' + (r.boek || '')).toLowerCase(); return words.every(w => h.includes(w)); });
    const t = q.toLowerCase();
    l = l.slice().sort((a, b) => (b.titel.toLowerCase().includes(t)) - (a.titel.toLowerCase().includes(t)));
  }
  return l;
}
async function renderList() {
  if (!all.length) {
    app.innerHTML = `<div class="empty"><b>Nog geen recepten</b>Kies je Word-bestanden (.docx) uit je Google Drive of telefoon. De app haalt de recepten eruit; alles blijft op je telefoon.<br><button class="btn" data-act="import" type="button">${icon('upload')}Word-bestanden kiezen</button>
      <button class="btn q" data-act="url" type="button" style="margin-top:10px">${icon('link')}Van een website</button>
      <p class="small" style="margin-top:14px">Of <a href="#" data-act="new">typ zelf een recept</a>.</p></div>`;
    return;
  }
  const books = Array.from(new Set(all.map(r => r.boek).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'nl'));
  const list = filtered();
  app.innerHTML = `
    <div class="search">${icon('search')}<input class="in" id="q" type="search" placeholder="Zoek op naam of ingrediënt" value="${esc(q)}" enterkeyhint="search"></div>
    <div class="chips"><button type="button" data-fav class="${favOnly ? 'on' : ''}">${icon('star')}Favorieten</button>${books.length > 1 ? `<button type="button" data-b="" class="${!boek ? 'on' : ''}">Alles</button>` + books.map(b => `<button type="button" data-b="${esc(b)}" class="${b === boek ? 'on' : ''}">${esc(b)}</button>`).join('') : ''}</div>
    <div class="muted small">${list.length} recept${list.length === 1 ? '' : 'en'}</div>
    <div class="list" id="list">${list.slice(0, limit).map(row).join('')}</div>
    ${list.length > limit ? `<div class="more"><button class="btn q" data-act="more" type="button">Meer laten zien (${list.length - limit})</button></div>` : ''}`;
  const qi = $('#q');
  qi.oninput = () => { q = qi.value; limit = 150; const pos = qi.selectionStart; renderList(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  thumbs();
}
const row = r => `<button class="row rc" data-r="${esc(r.id)}" type="button"><span class="ico" data-thumb="${r.heeftFoto ? r.id : ''}">${r.heeftFoto ? '' : '🍲'}</span><span class="grow"><b>${r.fav ? '★ ' : ''}${esc(r.titel)}</b><span class="sub">${[r.boek, r.personen ? r.personen + ' pers.' : '', r.tijd ? r.tijd + ' min' : '', r.ingr.length ? r.ingr.length + ' ingrediënten' : ''].filter(Boolean).map(esc).join(' · ')}</span></span></button>`;
// Fotootjes pas laden als ze in beeld komen
let io = null;
function thumbs() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const src = await fotos.get(e.target.dataset.thumb);
    if (src) e.target.innerHTML = `<img src="${esc(src)}" alt="">`;
  }), { rootMargin: '200px' });
  $$('[data-thumb]').forEach(el => el.dataset.thumb && io.observe(el));
}

// ---------------------------------------------------------------- recept
async function renderRecipe(r) {
  const base = r.personen || null;
  const n = servings || base;
  const f = base && n ? n / base : 1;
  const foto = r.heeftFoto ? await fotos.get(r.id) : '';
  app.innerHTML = `
    ${foto ? `<img class="photo" src="${esc(foto)}" alt="">` : ''}
    <h2 class="rtitle sel">${esc(r.titel)}</h2>
    <div class="meta">${r.boek ? `<span class="pill">${esc(r.boek)}</span>` : ''}${r.tijd ? `<span class="pill">${icon('timer', 'width="14" height="14"')}${r.tijd} min</span>` : ''}</div>
    ${r.bron ? `<div><button class="bron" data-act="bron" type="button">${icon('open')}Bron: ${esc(WebRecept.host(r.bron) || r.bron)}</button></div>` : ''}
    <div class="btns"><button class="btn" data-act="cook" type="button" ${r.stappen.length ? '' : 'disabled'}>${icon('play')}Kookmodus</button><button class="btn q" data-act="fav" type="button" aria-label="Favoriet" style="flex:0 0 56px;color:${r.fav ? 'var(--acc)' : ''}">${icon('star', r.fav ? 'fill="currentColor"' : '')}</button><button class="btn q" data-act="edit" type="button" aria-label="Bewerken" style="flex:0 0 56px">${icon('edit')}</button></div>
    ${r.intro && r.intro.length ? `<p class="muted sel" style="margin:0;white-space:pre-wrap">${esc(r.intro.join('\n'))}</p>` : ''}
    ${r.ingr.length ? `<h2>Ingrediënten</h2>
      ${base ? `<div class="serv"><b>Voor ${n} ${n === 1 ? 'persoon' : 'personen'}</b><button data-act="min" type="button" aria-label="Minder">${icon('minus')}</button><span class="n">${n}</span><button data-act="plus" type="button" aria-label="Meer">${icon('plus')}</button></div>` : ''}
      <button class="btn q wide" data-act="shop" type="button" style="margin-bottom:10px">${icon('plus')}Op de boodschappenlijst</button>
      <div class="btns" style="margin-bottom:10px"><button class="btn q" data-act="bier" type="button">🍺 Bier hierbij</button><button class="btn q" data-act="smaak" type="button">🧂 Smaakmatrix</button></div>
      <div class="card ing">${r.ingr.map((x, i) => `<div class="check${strike.has(i) ? ' on' : ''}" data-ing="${i}"><span class="box">${strike.has(i) ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t">${scale(x, f)}</span></div>`).join('')}</div>` : ''}
    ${r.stappen.length ? `<h2>Bereiding</h2><ol class="steps sel">${r.stappen.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>` : ''}
    ${r.tips && r.tips.length ? `<h2>Tips</h2><div class="tips sel">${esc(r.tips.join('\n'))}</div>` : ''}
    <h2>Notities</h2>
    <div class="nts">${notities(r).map(n => `<div class="nt"><p class="sel">${esc(n.tekst)}<small>${esc(ntDatum(n.op))}${n.door ? ' · ' + esc(n.door) : ''}</small></p><button type="button" data-act="ntdel" data-nt="${esc(n.id)}" aria-label="Notitie weghalen">×</button></div>`).join('') || '<div class="muted small">Nog geen notities. Schrijf op wat je de volgende keer anders doet; je ziet het hier terug als je het weer maakt.</div>'}</div>
    <textarea class="in" id="nt" maxlength="1000" placeholder="Bv. minder rode kool, meer pinda's"></textarea>
    <button class="btn q wide" data-act="notitie" type="button" style="margin-top:8px">📝 Notitie bewaren</button>
    <button class="btn danger wide" data-act="del" type="button" style="margin-top:16px">${icon('trash')}Recept verwijderen</button>`;
}

// Eigen notities bij een recept: r.notities = [{id, op (ISO), door (naam), tekst}]. Gaan mee met het recept naar wie het deelt;
// oudere app-versies laten het veld gewoon staan.
const notities = r => (Array.isArray(r.notities) ? r.notities : []).filter(n => n && n.tekst).slice().sort((a, b) => String(b.op).localeCompare(String(a.op)));
const ntDatum = iso => { try { return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
const mijnNaam = () => (window.Samen && Samen.cfg && Samen.cfg.me && Samen.cfg.me.naam) || D.get('samen-naam', '') || '';

function openRecept(id) { cur = id; servings = null; strike.clear(); history.replaceState(null, '', id ? '#' + id : '#'); window.scrollTo(0, 0); render(); }
window.UIback = () => { if ($('#cook').classList.contains('on')) { closeCook(); return true; } if (cur) { openRecept(null); return true; } return false; };
$('#back').addEventListener('click', e => { if (cur) { e.preventDefault(); openRecept(null); } });

/** Per waarde van act: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  import() { return [$('#pick').click()]; },
  new({ e }) { e.preventDefault(); return [edit(null)]; },
  url() { return [urlSheet()]; },
  bron({ r }) { if (!W2.openLink(r.bron)) toast('Openen lukte niet'); return []; },
  more() { limit += 300; return [renderList()]; },
  min({ r }) { servings = Math.max(1, (servings || r.personen) - 1); return [renderRecipe(r)]; },
  plus({ r }) { servings = Math.min(60, (servings || r.personen) + 1); return [renderRecipe(r)]; },
  async fav({ r }) { r.fav = !r.fav; await db.put(r.id, r); return [renderRecipe(r)]; },
  edit({ r }) { return [edit(r)]; },
  bier({ r }) { location.href = W2Brug.naarBier(r.titel, r.ingr); return []; },
  smaak({ r }) {
    const ids = W2Brug.ids(Smaak, r.titel, r.ingr);
    if (ids.length) location.href = W2Brug.naarSmaak(ids, r.titel); else toast('De Smaakmatrix herkent geen ingrediënten in dit recept.', 3500);
    return [];
  },
  async notitie({ r }) {
    const tekst = ($('#nt').value || '').trim();
    if (!tekst) { toast('Schrijf eerst je notitie.'); $('#nt').focus(); return []; }
    r.notities = (Array.isArray(r.notities) ? r.notities : []).concat({ id: D.uid(), op: new Date().toISOString(), door: mijnNaam(), tekst: tekst.slice(0, 1000) });
    await db.put(r.id, r);
    toast('Notitie bewaard.');
    return [renderRecipe(r)];
  },
  async ntdel({ ds, r }) {
    if (!(await bevestig('Deze notitie weghalen?', 'Weghalen', true))) return [];
    r.notities = (r.notities || []).filter(n => n.id !== ds.nt);
    await db.put(r.id, r);
    return [renderRecipe(r)];
  },
  cook({ r }) { return [startCook(r)]; },
  shop({ r }) { return [toShopping(r)]; },
  async del({ r }) {
    if (!(await bevestig(`<b>${esc(r.titel)}</b> verwijderen?`, 'Verwijderen', true))) return [];
    await db.del(r.id);
    await fotos.del(r.id);
    all = all.filter(x => x !== r);
    return [openRecept(null)];
  }
};

app.addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-r],[data-b],[data-fav],[data-ing]');
  if (!t) return;
  const ds = t.dataset, r = cur && byId(cur);
  if (ds.r) return openRecept(ds.r);
  if (ds.b != null && !cur) { boek = ds.b; limit = 150; return renderList(); }
  if (ds.fav != null && !cur) { favOnly = !favOnly; return renderList(); }
  if (ds.ing != null) { const i = +ds.ing; strike.has(i) ? strike.delete(i) : strike.add(i); return renderRecipe(r); }
  const act = ds.act;
  const knop = typeof act === 'string' && Object.prototype.hasOwnProperty.call(KNOP, act) ? KNOP[act] : null;
  if (knop) {
    let uit = knop({ ds, e, r });
    if (uit instanceof Promise) uit = await uit;
    if (uit) return uit[0];
  }
});

// ---------------------------------------------------------------- naar de boodschappenlijst (Samen)
async function toShopping(r) {
  const B = window.Boodschappen, S = window.Samen;
  if (!S || !S.cfg) {
    const res = await sheet('Boodschappenlijst', `<div class="muted">De boodschappenlijst staat in <b style="color:var(--text)">Samen</b>, de lijstjes die je deelt. Zet Samen eerst aan (ook als je hem alleen voor jezelf gebruikt); daarna kun je ingrediënten er met één tik op zetten.</div>`,
      [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar Samen', value: 'go' }]).done;
    if (res.value === 'go') location.href = '../samen/index.html';
    return;
  }
  const lists = B.lists();
  if (!lists.length) return toast('Er is nog geen boodschappenlijst in Samen. Maak er daar een.');
  const base = r.personen || null, n = servings || base, f = base && n ? n / base : 1;
  const lines = r.ingr.map((x, i) => ({ i, orig: scaleText(x, f), t: B.fromRecipe(scaleText(x, f)) })).filter(x => x.t);
  const pick = new Set(lines.filter(x => !strike.has(x.i) && !B.isStaple(x.t)).map(x => x.i));
  const sh = sheet('Op de boodschappenlijst', `
    ${lists.length > 1 ? `<label class="f">Lijst<select class="in" name="lijst">${lists.map(l => `<option value="${esc(l.id)}">${esc((l.emoji || '') + ' ' + l.naam)}</option>`).join('')}</select></label>` : `<div class="muted small">Op ${esc((lists[0].emoji || '') + ' ' + lists[0].naam)}${n ? ` · voor ${n} ${n === 1 ? 'persoon' : 'personen'}` : ''}</div>`}
    <div class="card ing" id="shop">${lines.map(x => `<div class="check pick${pick.has(x.i) ? ' on' : ''}" data-pi="${x.i}"><span class="box">${pick.has(x.i) ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t">${esc(x.t)}${x.t !== x.orig ? `<span class="muted small" style="display:block">${esc(x.orig)}</span>` : ''}</span></div>`).join('')}</div>
    <div class="muted small">Zout, peper, olie en wat je al afvinkte staan uit. Tik om aan of uit te zetten.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Erop zetten', value: 'ok' }]);
  sh.el.addEventListener('click', e => {
    const c = e.target.closest('[data-pi]'); if (!c) return;
    const i = +c.dataset.pi, on = !pick.has(i);
    on ? pick.add(i) : pick.delete(i);
    c.classList.toggle('on', on);
    c.querySelector('.box').innerHTML = on ? icon('check', 'width="16" height="16" stroke-width="3"') : '';
  });
  const res = await sh.done;
  if (res.value !== 'ok') return;
  const lijst = lists.length > 1 ? (res.form.lijst || lists[0].id) : lists[0].id;
  const L = lists.find(l => l.id === lijst) || lists[0];
  try { await S.start(); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
  const out = B.addLines(L.id, lines.filter(x => pick.has(x.i)).map(x => x.t), 'Voor ' + r.titel);
  toast(out.added ? `${out.added} ${out.added === 1 ? 'ding' : 'dingen'} op ${(L.emoji || '') + ' ' + L.naam}${out.dup ? ` (${out.dup} stond${out.dup === 1 ? '' : 'en'} er al op)` : ''}` : 'Alles stond er al op.', 3500);
}

// ---------------------------------------------------------------- zelf maken / bewerken
async function edit(r, extra) {
  const isNew = !r;
  r = r || Object.assign({ titel: '', boek: 'Eigen recepten', personen: 4, tijd: '', ingr: [], stappen: [], tips: [], intro: [] }, extra || {});
  const res = await sheet(isNew ? 'Nieuw recept' : 'Recept bewerken', `
    <label class="f">Naam<input class="in" name="titel" value="${esc(r.titel)}"></label>
    <div class="grid2"><label class="f">Personen<input class="in" name="personen" type="number" inputmode="numeric" value="${r.personen || ''}"></label><label class="f">Tijd (min)<input class="in" name="tijd" type="number" inputmode="numeric" value="${r.tijd || ''}"></label></div>
    <label class="f">Categorie<input class="in" name="boek" value="${esc(r.boek || '')}" list="boeken"><datalist id="boeken">${Array.from(new Set(all.map(x => x.boek).filter(Boolean))).map(b => `<option value="${esc(b)}">`).join('')}</datalist></label>
    <label class="f">Ingrediënten (één per regel)<textarea class="in" name="ingr" style="min-height:160px">${esc(r.ingr.join('\n'))}</textarea></label>
    <label class="f">Bereiding (elke stap op een eigen regel)<textarea class="in" name="stappen" style="min-height:200px">${esc(r.stappen.join('\n'))}</textarea></label>
    <label class="f">Tips<textarea class="in" name="tips">${esc((r.tips || []).join('\n'))}</textarea></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.titel.trim() ? '' : 'Geef het recept een naam.' }], { focus: isNew }).done;
  if (res.value !== 'ok') return;
  const f = res.form, lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  Object.assign(r, { titel: f.titel.trim(), boek: f.boek.trim(), personen: +f.personen || null, tijd: +f.tijd || null, ingr: lines(f.ingr), stappen: lines(f.stappen), tips: lines(f.tips) });
  if (isNew) { r.id = D.uid(); r.added = Date.now(); all.push(r); all.sort((a, b) => a.titel.localeCompare(b.titel, 'nl')); }
  await db.put(r.id, r);
  isNew ? openRecept(r.id) : render();
}

// ---------------------------------------------------------------- importeren
$('#fab').onclick = () => $('#pick').click();
$('#pick').addEventListener('change', async e => {
  const files = Array.from(e.target.files || []);
  e.target.value = '';
  if (files.length) importFiles(files);
});
async function parseAll(files, mode, photos) {
  const out = [], errs = [];
  for (let i = 0; i < files.length; i++) {
    toast(`Lezen ${i + 1} van ${files.length}: ${files[i].name}`, 60000);
    try { out.push({ file: files[i], recipes: await Docx.parse(files[i], { mode, photos }) }); }
    catch (err) { errs.push(files[i].name + ': ' + err.message); }
  }
  toast('Klaar met lezen', 1200);
  return { out, errs };
}
async function importFiles(files) {
  let mode = 'auto', photos = true;
  let { out, errs } = await parseAll(files, mode, photos);
  for (;;) {
    const total = out.reduce((s, x) => s + x.recipes.length, 0);
    const s = sheet(`${total} recept${total === 1 ? '' : 'en'} gevonden`, `
      <div class="prev">${out.map(x => `<div class="f"><b>${esc(x.file.name)}: ${x.recipes.length}</b><span>${x.recipes.slice(0, 6).map(r => esc(r.titel) + (r.ingr.length ? '' : ' (geen ingrediënten herkend)')).join(' · ')}${x.recipes.length > 6 ? ' …' : ''}</span></div>`).join('')}
      ${errs.map(m => `<div class="notice">${esc(m)}</div>`).join('')}</div>
      <div class="toggle"><div class="grow"><b>Elk bestand is één recept</b><div class="muted small">Aanzetten als de recepten verkeerd geknipt zijn.</div></div><button type="button" class="sw ${mode === 'one' ? 'on' : ''}" data-sw="mode" aria-label="Elk bestand is één recept"></button></div>
      <div class="toggle"><div class="grow"><b>Foto's meenemen</b><div class="muted small">Eerste foto per recept, verkleind.</div></div><button type="button" class="sw ${photos ? 'on' : ''}" data-sw="photos" aria-label="Foto's meenemen"></button></div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: `Importeren`, value: 'ok' }]);
    s.el.addEventListener('click', e => {
      const b = e.target.closest('[data-sw]'); if (!b) return;
      if (b.dataset.sw === 'mode') mode = mode === 'one' ? 'auto' : 'one'; else photos = !photos;
      s.close('again');
    });
    const r = await s.done;
    if (r.value === 'again') { ({ out, errs } = await parseAll(files, mode, photos)); continue; }
    if (r.value !== 'ok') return;
    break;
  }
  // Bewaren; hetzelfde recept uit hetzelfde boek wordt bijgewerkt in plaats van dubbel gezet.
  const key = r => (r.boek + '|' + r.titel).toLowerCase();
  const have = new Map(all.map(r => [key(r), r]));
  const rows = [], pics = [];
  let added = 0, updated = 0;
  out.forEach(x => x.recipes.forEach(r => {
    const old = have.get(key(r));
    const id = old ? old.id : D.uid();
    const foto = r.foto; delete r.foto;
    const rec = Object.assign({}, r, { id, fav: old ? old.fav : false, added: old ? old.added : Date.now(), heeftFoto: !!foto || !!(old && old.heeftFoto) });
    if (foto) pics.push([id, foto]);
    rows.push([id, rec]);
    old ? updated++ : added++;
    have.set(key(rec), rec);
  }));
  toast('Bewaren…', 20000);
  for (let i = 0; i < rows.length; i += 200) await db.putMany(rows.slice(i, i + 200));
  for (let i = 0; i < pics.length; i += 50) await fotos.putMany(pics.slice(i, i + 50));
  await load();
  toast(`${added} nieuw${updated ? ', ' + updated + ' bijgewerkt' : ''}`);
  openRecept(null);
}

// ---------------------------------------------------------------- recept van een website
// De pagina wordt via de app zelf opgehaald (W2.page, native 11) en hier gelezen (web.js); er gaat niets van jou mee.
async function urlSheet(pre) {
  const r = await sheet('Recept van een website', `
    <label class="f">Link naar het recept<input class="in" name="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://…" value="${esc(pre || '')}"></label>
    <div class="muted small">Tip: in Chrome of een andere app kun je ook op <b style="color:var(--text)">Delen</b> tikken en <b style="color:var(--text)">W2 Apps</b> kiezen.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Ophalen', value: 'ok', check: f => WebRecept.findUrl(f.url) ? '' : 'Plak een link die begint met https://' }], { focus: !pre }).done;
  if (r.value === 'ok') importUrl(WebRecept.findUrl(r.form.url));
}

/** Plaatje (base64) verkleinen tot een jpeg van max. 900 px, net als bij de Word-import. */
async function shrink(b64, type) {
  try {
    const bin = atob(b64), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([a], { type: type || 'image/jpeg' }));
    if (bmp.width < 120 || bmp.height < 120) return '';
    const s = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .74);
  } catch (e) { return ''; }
}

/** Ophalen of lezen mislukt: uitleg, met de keuze om het recept zelf te typen. */
async function zelfTypen(url, titel, html) {
  const k = await sheet(titel, html, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Zelf typen', value: 'new' }]).done;
  if (k.value === 'new') edit(null, { bron: url });
}
/** Foto van de website ophalen en verkleinen ('' als het niet lukt of er geen is). */
async function webFoto(fotoUrl) {
  if (!fotoUrl) return '';
  toast('Foto ophalen…', 30000);
  const p = await W2.page.get(fotoUrl, true);
  return p.status && p.status < 400 && p.b64 ? shrink(p.b64, p.type) : '';
}
/** Blad met het gevonden recept: naam, categorie en of de foto mee moet. */
function webReceptBlad(rec, foto, old, bron, books) {
  return sheet(old ? 'Recept bijwerken' : 'Recept gevonden', `
    ${foto ? `<img src="${esc(foto)}" alt="" style="width:100%;border-radius:14px;aspect-ratio:16/10;object-fit:cover">` : ''}
    <label class="f">Naam<input class="in" name="titel" value="${esc(rec.titel)}"></label>
    <div class="muted small">${[rec.personen ? rec.personen + ' pers.' : '', rec.tijd ? rec.tijd + ' min' : '', rec.ingr.length + ' ingrediënten', rec.stappen.length + ' stappen', 'van ' + WebRecept.host(bron)].filter(Boolean).map(esc).join(' · ')}</div>
    <label class="f">Categorie<input class="in" name="boek" value="${esc(old ? old.boek || '' : 'Van internet')}" list="boeken2"><datalist id="boeken2">${books.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label>
    ${foto ? `<div class="toggle"><div class="grow"><b>Foto meenemen</b></div><button type="button" class="sw on" data-sw="foto" aria-label="Foto meenemen"></button></div>` : ''}
    ${old ? '<div class="muted small">Dit recept had je al; het wordt bijgewerkt (favoriet blijft).</div>' : ''}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: old ? 'Bijwerken' : 'Bewaren', value: 'ok', check: f => f.titel.trim() ? '' : 'Geef het recept een naam.' }]);
}
async function importUrl(url) {
  if (!W2.page.available()) {
    return toast(W2.inApp ? 'Hiervoor is de nieuwe app-versie nodig: Instellingen › Updates.' : 'Een recept van een website ophalen kan alleen in de app op je telefoon.', 5000);
  }
  toast('Recept ophalen bij ' + (WebRecept.host(url) || 'de website') + '…', 45000);
  const res = await W2.page.get(url);
  if (!res.status || res.status >= 400 || res.body == null) {
    toast('');
    const why = !res.status ? (res.fout || 'onbekende fout') : res.status === 403 || res.status === 429 ? 'de website laat de app niet binnen' : res.status === 404 ? 'de pagina bestaat niet' : 'fout ' + res.status;
    return zelfTypen(url, 'Ophalen lukte niet', `<div class="muted">${esc(WebRecept.host(url))}: ${esc(why)}.</div>`);
  }
  let rec;
  try { rec = WebRecept.parse(res.body, res.url || url); }
  catch (e) {
    toast('');
    return zelfTypen(url, 'Geen recept gevonden', `<div class="muted">${esc(e.message)}</div>`);
  }
  const foto = await webFoto(rec.fotoUrl);
  toast('');
  const bron = rec.bron || url;
  const old = all.find(x => x.bron && x.bron === bron);
  const books = Array.from(new Set(all.map(x => x.boek).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'nl'));
  let withPhoto = !!foto;
  const sh = webReceptBlad(rec, foto, old, bron, books);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-sw=foto]'); if (b) { withPhoto = !withPhoto; b.classList.toggle('on', withPhoto); } });
  const r = await sh.done;
  if (r.value !== 'ok') return;
  delete rec.fotoUrl;
  const id = old ? old.id : D.uid();
  const out = Object.assign({}, rec, { id, titel: r.form.titel.trim(), boek: r.form.boek.trim() || 'Van internet', bron, fav: old ? old.fav : false, added: old ? old.added : Date.now(),
    heeftFoto: (withPhoto && !!foto) || !!(old && old.heeftFoto && !withPhoto) });
  if (withPhoto && foto) await fotos.put(id, foto);
  await db.put(id, out);
  await load();
  toast(old ? 'Bijgewerkt' : 'Bewaard');
  openRecept(id);
}

// Delen naar W2: Recepten geopend met #gedeeld (vanaf de pagina delen/). Link → website; Word-bestanden → importeren.
async function fromShare() {
  const s = await W2.shared.ready();
  if (!s) return false;
  const url = WebRecept.findUrl(s.text) || WebRecept.findUrl(s.subject);
  const docx = (s.files || []).filter(f => !f.fout && /\.docx$/i.test(f.naam || '')).map(f => W2.shared.file(f.i)).filter(Boolean);
  W2.shared.clear();
  if (docx.length) { importFiles(docx); return true; }
  if (url) { importUrl(url); return true; }
  toast('Er zat geen link of Word-bestand bij.');
  return false;
}

// ---------------------------------------------------------------- menu
$('#menu').onclick = async () => {
  const books = Array.from(new Set(all.map(r => r.boek).filter(Boolean)));
  const s = sheet('Recepten', `<div class="list">
    <button class="row" data-m="import" type="button"><span class="ico">${icon('upload')}</span><span class="grow"><b>Word-bestanden importeren</b><span class="sub">.docx uit Drive of je telefoon</span></span></button>
    <button class="row" data-m="url" type="button"><span class="ico">${icon('link')}</span><span class="grow"><b>Recept van een website</b><span class="sub">Plak een link, bv. van Allerhande of Leukerecepten</span></span></button>
    <button class="row" data-m="lijst" type="button"><span class="ico">🛒</span><span class="grow"><b>Recept naar lijst</b><span class="sub">Meer recepten, één boodschappenlijst</span></span></button>
    <button class="row" data-m="new" type="button"><span class="ico">${icon('edit')}</span><span class="grow"><b>Zelf een recept typen</b></span></button>
    ${books.length ? `<button class="row" data-m="delbook" type="button"><span class="ico">${icon('trash')}</span><span class="grow"><b>Een categorie weghalen</b><span class="sub">Bijvoorbeeld na een mislukte import</span></span></button>` : ''}
  </div>`, []);
  s.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    s.close(b.dataset.m);
  });
  const r = await s.done;
  if (r.value === 'import') $('#pick').click();
  if (r.value === 'new') edit(null);
  if (r.value === 'lijst') location.href = 'lijst.html';
  if (r.value === 'url') urlSheet();
  if (r.value === 'delbook') {
    const c = await sheet('Categorie weghalen', `<label class="f">Welke?<select class="in" name="b">${books.map(b => `<option>${esc(b)}</option>`).join('')}</select></label>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Weghalen', value: 'ok', kind: 'danger' }]).done;
    if (c.value !== 'ok') return;
    const gone = all.filter(x => x.boek === c.form.b);
    if (!(await bevestig(`Alle <b>${gone.length}</b> recepten uit <b>${esc(c.form.b)}</b> verwijderen?`, 'Verwijderen', true))) return;
    for (const x of gone) { await db.del(x.id); await fotos.del(x.id); }
    all = all.filter(x => x.boek !== c.form.b); boek = ''; openRecept(null);
  }
};

// ---------------------------------------------------------------- kookmodus
let C = null;
function startCook(r) {
  const base = r.personen, f = base && servings ? servings / base : 1;
  const pages = [];
  if (r.ingr.length) pages.push({ ing: true, html: `<ul>${r.ingr.map(x => `<li>${scale(x, f)}</li>`).join('')}</ul>` });
  r.stappen.forEach(s => pages.push({ html: esc(s), timers: timersIn(s) }));
  C = { r, pages, i: 0, timers: C ? C.timers : [] };
  $('#c-title').textContent = r.titel;
  $('#cook').classList.add('on');
  W2.awake(true);
  $('#c-close').innerHTML = icon('x');
  showPage();
}
function timersIn(s) {
  const out = [], rx = /(\d+)(?:\s*(?:-|–|à|tot)\s*(\d+))?\s*(minuten|minuut|min\b|uur|seconden|sec\b)/gi;
  let m;
  while ((m = rx.exec(s))) {
    const v = +(m[2] || m[1]), u = m[3].toLowerCase();
    const sec = u.startsWith('u') ? v * 3600 : u.startsWith('s') ? v : v * 60;
    if (sec >= 10 && sec <= 6 * 3600) out.push({ label: m[0], sec });
  }
  return out;
}
function showPage() {
  const p = C.pages[C.i], steps = C.pages.filter(x => !x.ing).length, stepNo = C.pages.slice(0, C.i + 1).filter(x => !x.ing).length;
  $('#c-no').textContent = p.ing ? 'Eerst klaarzetten' : `Stap ${stepNo} van ${steps}`;
  $('#c-txt').innerHTML = p.html;
  $('#c-prog').style.width = ((C.i + 1) / C.pages.length * 100) + '%';
  $('#c-prev').disabled = C.i === 0;
  $('#c-next').textContent = C.i === C.pages.length - 1 ? 'Klaar' : 'Volgende';
  drawTimers();
}
function drawTimers() {
  if (!C) return;
  const p = C.pages[C.i];
  const running = C.timers.filter(t => t.end);
  const here = (p.timers || []).filter(t => !running.some(r => r.label === t.label && r.page === C.i));
  $('#c-timers').innerHTML = running.map((t, k) => {
    const left = Math.round((t.end - Date.now()) / 1000);
    return `<button type="button" class="${left <= 0 ? 'done' : 'run'}" data-tr="${k}">${icon('timer')}${left <= 0 ? 'Tijd!' : fmtT(left)}</button>`;
  }).join('') + here.map((t, k) => `<button type="button" data-ts="${k}">${icon('timer')}${esc(t.label)}</button>`).join('');
}
const fmtT = s => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0');
$('#c-timers').addEventListener('click', e => {
  const s = e.target.closest('[data-ts]'), r = e.target.closest('[data-tr]');
  if (s) { const t = C.pages[C.i].timers[+s.dataset.ts]; C.timers.push({ label: t.label, page: C.i, end: Date.now() + t.sec * 1000, rang: false }); drawTimers(); toast('Timer loopt: ' + t.label); }
  if (r) { const k = +r.dataset.tr, t = C.timers.filter(x => x.end)[k]; t.end = 0; C.timers = C.timers.filter(x => x.end); drawTimers(); }
});
let ac = null;
function alarm() {
  try { navigator.vibrate && navigator.vibrate([500, 200, 500, 200, 500]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  try {
    ac = ac || new AudioContext();
    [0, .35, .7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .32); });
  } catch (e) { /* geluid kan niet: niet erg */ }
}
setInterval(() => {
  if (!C || !C.timers.length) return;
  C.timers.forEach(t => { if (t.end && !t.rang && t.end <= Date.now()) { t.rang = true; alarm(); toast('⏰ ' + t.label + ' is om'); } });
  if ($('#cook').classList.contains('on')) drawTimers();
}, 500);
$('#c-prev').onclick = () => { if (C.i > 0) { C.i--; showPage(); } };
$('#c-next').onclick = () => { if (C.i < C.pages.length - 1) { C.i++; showPage(); } else closeCook(); };
function closeCook() { $('#cook').classList.remove('on'); W2.awake(false); }
$('#c-close').onclick = closeCook;

// ---------------------------------------------------------------- delen met je partner (Samen)
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'recepten',
    lees: async () => Object.fromEntries(((await db.all()) || []).map(r => [r.id, r])),
    schrijf: async (map, changed) => {
      for (const id of changed) {
        if (map[id]) await db.put(id, map[id]);
        else { await db.del(id); await fotos.del(id); }
      }
      await load();
      if (cur && !byId(cur)) openRecept(null); else render();
    },
    bestanden: r => r.heeftFoto ? [{ id: 'foto-' + r.id, naam: r.titel, mime: 'image/jpeg', get: async () => (await fotos.get(r.id)) || '', put: v => fotos.put(r.id, v) }] : [],
    bestandBinnen: id => { if (cur && 'foto-' + cur === id) render(); }
  });
  W2Deel.badge();
}

// ---------------------------------------------------------------- start
(async () => {
  try { await load(); } catch (e) { app.innerHTML = `<div class="notice">Recepten lezen lukte niet: ${esc(e.message)}</div>`; return; }
  koppelDeel();
  const h = location.hash.slice(1);
  if (h === 'gedeeld') { openRecept(null); fromShare(); return; }
  if (h === 'website') { openRecept(null); urlSheet(); return; }
  openRecept(h && byId(h) ? h : null);
})();
