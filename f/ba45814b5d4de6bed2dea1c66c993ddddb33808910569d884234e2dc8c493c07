// samen: de bladen van de pagina (lijst maken of aanpassen, item aanpassen, uitnodigen, instellingen). Uit pagina.js;
// wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken.
/* global $, $$, CATS, D, GROEP, S, WOORDEN, av, bevestig, cap, codeSheet, esc, guessCat, icon, itemsVan, leden, lijsten, me, naamVan,
   parseQty, remember, renderHome, renderLijst, route, sheet, toast, view -- namen uit pagina.js (zelfde pagina, gedeelde scope) */
/* exported lijstSheet, itemSheet, inviteSheet, settingsSheet, oudeLijsten, oudKlik -- gebruikt door pagina.js */

const KLEUREN = ['#5ee07a', '#4d8dff', '#ff7eb6', '#ffc83d', '#ff8a3d', '#a76bdc', '#2ec4b6', '#ff6b6b'];
const EMOJI = ['🛒', '✅', '🏠', '🎁', '🧳', '🍽️', '🎉', '📝', '🧹', '🐾', '🌱', '💡'];
const SOORTEN = { boodschappen: 'Boodschappen', todo: 'To-do', lijst: 'Gewone lijst' };
const anderen = () => { const n = leden().filter(x => x.id !== me().id).map(x => x.naam); return n.length === 1 ? n[0] : 'iemand anders'; };

// ---------------------------------------------------------------- een lijst maken of aanpassen
function lijstSheet(l) {
  const nieuw = !l;
  l = l || { naam: '', soort: 'boodschappen', emoji: '🛒', kleur: KLEUREN[lijsten().length % KLEUREN.length] };
  const sh = sheet(nieuw ? 'Nieuwe lijst' : 'Lijst aanpassen', `
    <label class="f">Naam<input class="in" name="naam" value="${esc(l.naam)}" maxlength="40" placeholder="bv. Albert Heijn, Klusjes, Cadeaus"></label>
    <div class="f" style="display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--muted);font-weight:600">Soort<div class="seg" id="soort">${Object.entries(SOORTEN).map(([k, v]) => `<button type="button" data-v="${k}" class="${k === l.soort ? 'on' : ''}">${v}</button>`).join('')}</div></div>
      <div class="muted small" id="soortuitleg"></div>
    <div class="f" id="woordrij" style="display:${l.soort === 'lijst' ? 'flex' : 'none'};flex-direction:column;gap:6px;font-size:14px;color:var(--muted);font-weight:600">Wat er op de lijst staat, heet<div class="seg" id="woord">${Object.entries(WOORDEN).map(([k, v]) => `<button type="button" data-w="${k}" class="${k === (l.woord || '') ? 'on' : ''}">${v[0]}</button>`).join('')}</div></div>
    <div class="emojis" id="emo">${EMOJI.map(e => `<button type="button" class="${e === l.emoji ? 'on' : ''}">${e}</button>`).join('')}</div>
    <div class="colors" id="col">${KLEUREN.map(c => `<button type="button" style="background:${c}" data-c="${c}" class="${c === l.kleur ? 'on' : ''}" aria-label="kleur"></button>`).join('')}</div>
    ${GROEP ? '' : `<div class="f" style="display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--muted);font-weight:600">Staat op het startscherm bij<div class="seg" id="kopje">${Object.entries(W2Tegels.KOPJES).map(([k, v]) => `<button type="button" data-g="${k}" class="${k === W2Tegels.groepVan(l) ? 'on' : ''}">${esc(v)}</button>`).join('')}</div></div>`}
    ${nieuw ? '' : meldRij(l)}`,
  lijstKnoppen(nieuw), { focus: nieuw });
  const st = { soort: l.soort, emoji: l.emoji, kleur: l.kleur, woord: l.woord || '', groep: l.groep || '' };
  const uitleg = { boodschappen: 'Op winkelvolgorde gesorteerd, afvinken gaat naar het mandje.', todo: 'Met wie het doet en wanneer het af moet.', lijst: 'Gewoon een lijstje om af te vinken.' };
  const setU = () => { const u = $('#soortuitleg', sh.el); if (u) u.textContent = uitleg[st.soort] + (!nieuw && st.soort !== l.soort ? ' De items gaan mee' + (st.soort === 'boodschappen' ? ' en komen op hun afdeling.' : '.') : ''); };
  setU();
  sh.el.addEventListener('click', e => {
    const s = e.target.closest('#soort [data-v]');
    if (s) { st.soort = s.dataset.v; $$('#soort button', sh.el).forEach(b => b.classList.toggle('on', b === s)); setU(); $('#woordrij', sh.el).style.display = st.soort === 'lijst' ? 'flex' : 'none';
      const n = $('[name=naam]', sh.el); if (!n.value.trim()) { st.emoji = { boodschappen: '🛒', todo: '✅', lijst: '📝' }[st.soort]; $$('#emo button', sh.el).forEach(b => b.classList.toggle('on', b.textContent === st.emoji)); } }
    const w = e.target.closest('#woord [data-w]');
    if (w) { st.woord = w.dataset.w; $$('#woord button', sh.el).forEach(b => b.classList.toggle('on', b === w)); }
    const kg = e.target.closest('#kopje [data-g]');
    if (kg) { st.groep = kg.dataset.g; $$('#kopje button', sh.el).forEach(b => b.classList.toggle('on', b === kg)); }
    const em = e.target.closest('#emo button');
    if (em) { st.emoji = em.textContent; $$('#emo button', sh.el).forEach(b => b.classList.toggle('on', b === em)); }
    const c = e.target.closest('#col [data-c]');
    if (c) { st.kleur = c.dataset.c; $$('#col button', sh.el).forEach(b => b.classList.toggle('on', b === c)); }
    const lm = e.target.closest('#l-meld');
    if (lm) { const aan = !lm.classList.contains('on'); lm.classList.toggle('on', aan); S.zetStil(l.id, !aan); toast(aan ? 'Meldingen voor deze lijst staan aan.' : 'Geen meldingen meer voor deze lijst.'); }
  });
  sh.done.then(async r => {
    if (r.value === 'ok') bewaarLijst(l, nieuw, st, r.form.naam.trim());
    else if (r.value === 'del') await verwijderLijst(l);
  });
}
/** Meldingen voor één lijst aan of uit (alleen als meldingen op deze telefoon kunnen). */
function meldRij(l) {
  if (!S.watching && !S.webPushAan) return '';
  return `<div class="toggle"><div class="grow"><b>🔔 Meldingen voor deze lijst</b><span class="muted small">Alleen op deze telefoon.</span></div><button type="button" class="sw ${S.stil().includes(l.id) ? '' : 'on'}" id="l-meld" aria-label="Meldingen voor deze lijst"></button></div>`;
}
const lijstKnoppen = nieuw => [...(nieuw ? [] : [{ label: 'Verwijderen', value: 'del', kind: 'danger' }]), { label: 'Annuleren', value: null, kind: 'q' },
  { label: nieuw ? 'Maken' : 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef de lijst een naam.' }];
const lijstOpen = id => !!view && view.kind === 'lijst' && view.id === id;
/** Nieuwe lijst maken (achteraan) of de bestaande bijwerken (andere soort: de items gaan mee). */
function bewaarLijst(l, nieuw, st, naam) {
  if (nieuw) { nieuweLijst(st, naam); return; }
  const anders = st.soort !== l.soort;
  if (anders) zetSoortOm(l, st.soort);
  const woord = st.soort === 'lijst' && (st.woord || l.woord) ? { woord: st.woord } : {};
  S.update('lijsten', l.id, Object.assign({ naam, emoji: st.emoji, kleur: st.kleur }, anders ? { soort: st.soort } : {}, woord, st.groep ? { groep: st.groep } : {}));
  if (anders && lijstOpen(l.id)) renderLijst(true);
}
/** Nieuwe lijst achteraan, en meteen openen. */
function nieuweLijst(st, naam) {
  const id = D.uid();
  const pos = lijsten().reduce((m, x) => Math.max(m, x.pos || 0), 0) + 1;
  S.put('lijsten', id, Object.assign({ naam, soort: st.soort, emoji: st.emoji, kleur: st.kleur, pos, door: me().id, gemaakt: Date.now() }, st.soort === 'lijst' && st.woord ? { woord: st.woord } : {}, st.groep ? { groep: st.groep } : {}));
  location.hash = 'l=' + id;
}
/** Oude lijsten (Vriezer, Voorraadkast) die nu in de Voorraadkast horen: opruimen, eerst overzetten, of toch laten staan. */
function oudeLijsten(ls) {
  if (GROEP) return '';   // de Voorraadkast hoort bij je eerste Samen
  const o = ls.map(l => ({ l, s: W2Tegels.oud(l, D.get(W2Tegels.HOUDEN, [])) })).filter(x => x.s);
  if (!o.length) return '';
  const nog = o.some(x => x.s === 'nog'), los = l => l.open - (l.over || 0);
  const tekst = (l, st) => st === 'nog' ? `${los(l)} van de ${l.open} nog niet overgenomen.` : !l.open ? 'Leeg, mag weg.' : l.open === 1 ? 'Het ene ding erop is al overgenomen, de lijst mag weg.' : `Alle ${l.open} dingen zijn al overgenomen, de lijst mag weg.`;
  return `<div class="card acc" id="oud"><b>${o.length === 1 ? 'Deze lijst hoort' : 'Deze lijsten horen'} nu in de Voorraadkast</b>
    ${nog ? '<div class="muted small" style="margin:4px 0 10px">Open de Voorraadkast en wacht een paar tellen: hij neemt alles vanzelf over. Kom daarna hier terug om op te ruimen.</div><a class="btn wide" href="../voorraad/index.html">Voorraadkast openen</a>' : ''}
    ${o.map(({ l, s: st }) => `<div style="margin-top:14px"><b>${esc(l.emoji || '')} ${esc(l.naam)}</b><div class="muted small">${tekst(l, st)}</div>
    <div class="btns" style="margin-top:8px">${st === 'over' ? `<button class="btn" type="button" data-oud="weg" data-id="${esc(l.id)}">Opruimen</button>` : ''}<button class="btn q" type="button" data-oud="houden" data-id="${esc(l.id)}">Laten staan</button></div></div>`).join('')}</div>`;
}
async function oudKlik(b) {
  const id = b.dataset.id, l = Object.assign({ id }, S.data.lijsten[id]);
  if (b.dataset.oud === 'houden') { D.set(W2Tegels.HOUDEN, [...new Set(D.get(W2Tegels.HOUDEN, []).concat(id))]); renderHome(); return; }
  if (await verwijderLijst(l)) { renderHome(); toast(`“${l.naam}” is opgeruimd.`); }
}
/** Lijst met alles erop weghalen, na een vraag. Geeft true als hij echt weg is. */
async function verwijderLijst(l) {
  const n = itemsVan(l.id).length;
  if (!await bevestig(`Lijst “${esc(l.naam)}” verwijderen${n ? ` met ${n} item${n === 1 ? '' : 's'}` : ''}? Hij verdwijnt ook bij de ander.`, 'Verwijderen', true)) return false;
  itemsVan(l.id).forEach(i => S.del('items', i.id));
  S.del('lijsten', l.id);
  location.hash = '';
  return true;
}

// Andere soort voor een bestaande lijst: de items gaan mee. Naar boodschappen: "10 kilo pangas" wordt
// tekst + aantal en krijgt een afdeling. Van boodschappen af: het aantal gaat weer vooraan in de tekst.
function zetSoortOm(l, soort) {
  itemsVan(l.id).forEach(i => {
    if (soort === 'boodschappen') {
      const q = parseQty(i.tekst || '');
      const tekst = cap(q.tekst);
      S.update('items', i.id, { tekst, aantal: i.aantal || q.aantal, cat: i.cat || guessCat(tekst) });
    } else if (l.soort === 'boodschappen' && i.aantal) {
      S.update('items', i.id, { tekst: i.aantal + ' ' + i.tekst, aantal: '' });
    }
  });
}

// ---------------------------------------------------------------- één item aanpassen
function itemSheet(l, id) {
  const i = S.data.items[id]; if (!i) return;
  const m = leden();
  let wie = i.wie || '';
  const sh = sheet(l.soort === 'todo' ? 'Taak' : 'Item', `
    <label class="f">${l.soort === 'boodschappen' ? 'Wat' : 'Omschrijving'}<input class="in" name="tekst" value="${esc(i.tekst)}" maxlength="120"></label>
    ${l.soort === 'boodschappen' ? boodschapVelden(i) : ''}
    ${l.soort === 'todo' ? taakVelden(i, m, wie) : ''}
    <label class="f">Notitie<textarea class="in" name="notitie" rows="2" maxlength="500" placeholder="${l.soort === 'boodschappen' ? 'bv. merk, de grote pot' : 'Details'}">${esc(i.notitie || '')}</textarea></label>
    <div class="muted small">${toegevoegdDoor(i)}</div>`,
  [{ label: icon('trash'), value: 'del', kind: 'danger' }, { label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.tekst.trim() ? '' : 'Vul iets in.' }]);
  sh.el.addEventListener('click', e => {
    const b = e.target.closest('#wie [data-v]');
    if (b) { wie = b.dataset.v; $$('#wie button', sh.el).forEach(x => x.classList.toggle('on', x === b)); }
  });
  $('.btns [data-i="0"]', sh.el).setAttribute('aria-label', 'Verwijderen');
  $('.btns [data-i="0"]', sh.el).style.flex = '0 0 56px';
  sh.done.then(r => {
    if (r.value === 'del') { S.del('items', id); toast(`“${i.tekst}” verwijderd`); return; }
    if (r.value !== 'ok' || !S.data.items[id]) return;
    S.update('items', id, itemWijziging(l, i, r.form, wie));
  });
}
/** Hoeveel, afdeling en status van een boodschap. */
function boodschapVelden(i) {
  return `<div class="grid2"><label class="f">Hoeveel<input class="in" name="aantal" value="${esc(i.aantal || '')}" placeholder="bv. 2 of 500 g" maxlength="20"></label>
      <label class="f">Afdeling<select class="in" name="cat">${CATS.map(c => `<option value="${esc(c.id)}" ${c.id === (i.cat || 'overig') ? 'selected' : ''}>${esc(c.emoji)} ${esc(c.naam)}</option>`).join('')}</select></label></div>
      <label class="f">Status<select class="in" name="status">${[['nodig', 'Nodig'], ['potentieel', 'Potentieel (voorstel)'], ['bijna', 'Bijna op (onderaan)'], ['nietnodig', 'Niet nodig']].map(([k, v]) => `<option value="${k}" ${(i.ok ? '' : i.status || 'nodig') === k ? 'selected' : ''}>${v}</option>`).join('')}${i.ok ? '<option value="" selected>Gekocht (in het mandje)</option>' : ''}</select></label>`;
}
/** Wie, wanneer af en herhalen van een taak. */
function taakVelden(i, m, wie) {
  return `${m.length > 1 ? `<div class="f" style="display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--muted);font-weight:600">Wie<div class="seg" id="wie"><button type="button" data-v="" class="${!wie ? 'on' : ''}">—</button>${m.map(x => `<button type="button" data-v="${esc(x.id)}" class="${wie === x.id ? 'on' : ''}">${x.id === me().id ? 'Ik' : esc(x.naam)}</button>`).join('')}<button type="button" data-v="samen" class="${wie === 'samen' ? 'on' : ''}">Samen</button></div></div>` : ''}
      <label class="f">Wanneer af<input class="in" type="date" name="datum" value="${esc(i.datum || '')}"></label>
      <label class="f">Herhalen<select class="in" name="herhaal"><option value="">Niet herhalen</option>${Herhaal.SOORTEN.map(([k, v]) => `<option value="${k}" ${i.herhaal === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
}
const toegevoegdDoor = i => `Toegevoegd door ${esc(naamVan(i.door))}${i.gemaakt ? ', ' + new Date(i.gemaakt).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}${i.ok && i.okDoor ? ` · afgevinkt door ${esc(naamVan(i.okDoor))}` : ''}`;
/** Wat er in het blad veranderd is, als wijziging voor het item. */
function itemWijziging(l, i, f, wie) {
  const p = { tekst: cap(f.tekst.trim()), notitie: f.notitie.trim() };
  if (l.soort === 'boodschappen') boodschapWijziging(p, i, f);
  if (l.soort === 'todo') taakWijziging(p, i, f, wie);
  return p;
}
function boodschapWijziging(p, i, f) {
  p.aantal = f.aantal.trim(); p.cat = f.cat; if (f.cat !== i.cat) remember(p.tekst, f.cat);
  if (f.status && f.status !== (i.status || 'nodig')) { p.status = f.status; if (f.status === 'nietnodig') p.stOp = Date.now(); }
}
function taakWijziging(p, i, f, wie) {
  p.datum = f.datum || ''; p.wie = wie; p.herhaal = f.herhaal || '';
  if (!p.herhaal) return;
  if (!p.datum) p.datum = Herhaal.start(p.herhaal, D.date.today());
  if (p.herhaal !== i.herhaal || p.datum !== i.datum) p.anker = p.datum;   // nieuwe reeks: dag van de maand vanaf hier
  if (i.ok) { p.ok = false; p.okDoor = ''; p.okOp = 0; }
}

// ---------------------------------------------------------------- uitnodigen en instellingen
function inviteSheet() {
  // Twee berichten: eerst de uitleg, dan alleen de code (die kan de ander dan in één keer kopiëren).
  const code = S.prettyCode(S.cfg.code);
  const sh = sheet('Uitnodigen', `
    <div class="muted">Je stuurt twee berichten: eerst de uitleg (met de download-link en de link voor iPhone of laptop), daarna alleen de code. Die kan de ander dan in één keer kopiëren.</div>
    <div class="code">${esc(code)}</div>
    <button class="btn wide" type="button" id="i-1">1. Uitleg sturen</button>
    <button class="btn q wide" type="button" id="i-2" style="margin-top:8px">2. Code sturen</button>
    <div class="muted small" id="i-tip" style="margin-top:8px"></div>
    <div class="muted small">Iedereen met deze code kan ${GROEP ? 'de lijsten en kosten van deze groep' : 'jullie lijsten'} zien en aanpassen. Deel hem dus alleen met wie mee mag doen. <a href="#" id="i-kopie">Alleen de code kopiëren</a></div>`,
  [{ label: 'Klaar', value: null }]);
  const b1 = sh.el.querySelector('#i-1'), b2 = sh.el.querySelector('#i-2'), tip = sh.el.querySelector('#i-tip');
  const meld = (r, wat) => {
    if (r === 'klembord') toast(`${wat} gekopieerd. Plak het in WhatsApp.`);
    else if (!r) toast('Sturen lukte niet. Neem de code over.');
  };
  b1.onclick = async () => {
    // De code alvast op het klembord: na het eerste bericht kun je hem in WhatsApp meteen plakken als tweede bericht.
    await W2.copy(code);
    const r = await W2.sendText(S.inviteIntro());
    meld(r, 'Uitleg');
    if (r) {
      b1.classList.add('q'); b2.classList.remove('q');
      tip.textContent = r === 'klembord' ? '' : 'Stuur nu de code: tik op 2, of plak hem in hetzelfde gesprek (hij staat al op je klembord).';
    }
  };
  b2.onclick = async () => { meld(await W2.sendText(code), 'Code'); };
  sh.el.querySelector('#i-kopie').onclick = async e => {
    e.preventDefault();
    toast(await W2.copy(code) ? 'Code gekopieerd.' : 'Kopiëren lukte niet. Neem de code over.');
  };
}

/** De knoppen voor meldingen in het instellingenblad: pushberichten in de browser, of meldingen van de app. */
function meldingKnoppen(sh) {
  const wp = sh.el.querySelector('#s-wpush');
  if (wp) wp.addEventListener('click', async () => {
    const want = !wp.classList.contains('on');
    const r = await S.webPush(want);
    wp.classList.toggle('on', want && r === 'ok');
    if (r === 'beginscherm') toast('Zet W2 Apps eerst op je beginscherm (Delen › Zet op beginscherm), open het van daar en zet dit dan aan.', 7000);
    else if (r === 'geweigerd') toast('Zonder toestemming voor meldingen kan het niet. Zet meldingen aan voor W2 Apps in de instellingen van je telefoon.', 6000);
    else if (r !== 'ok') toast('Aanzetten lukte niet. Probeer het later nog eens.', 4000);
    else if (want) toast('Je krijgt een melding als ' + anderen() + ' iets toevoegt.', 4000);
  });
  const nt = sh.el.querySelector('#s-notif');
  if (nt) nt.addEventListener('click', async () => {
    const want = !nt.classList.contains('on');
    if (want) {
      const st = await W2.notify.ask();
      if (st !== 'ok') { toast(st === 'blocked' || st === 'off' ? 'Meldingen staan uit voor W2 Apps. Zet ze aan in het scherm dat net openging en probeer opnieuw.' : 'Zonder toestemming voor meldingen kan het niet.', 5000); return; }
    }
    const r = await S.setWatch(want);
    nt.classList.toggle('on', want && r === 'ok');
    if (want) toast(r === 'ok' ? 'Je krijgt een melding als ' + anderen() + ' iets toevoegt.' : 'Aanzetten lukte niet (' + r + ').', 4000);
  });
}

/** Meldingen in het instellingenblad: van de app, met web-push, of uitleg waarom het hier niet kan. */
function meldingBlok() {
  if (S.canWatch()) return `<div class="toggle"><div class="grow"><b>Meldingen</b><span class="muted small">Als ${esc(anderen())} iets op een lijst zet. De app kijkt ongeveer elk kwartier; ligt je telefoon lang stil, dan soms later.</span></div><button type="button" class="sw ${S.watching ? 'on' : ''}" id="s-notif" aria-label="Meldingen"></button></div>`;
  if (GROEP) return `<div class="muted small">Meldingen als de ander iets toevoegt zijn er alleen voor je eerste Samen.</div>`;
  if (W2.inApp) return `<div class="muted small">Meldingen als de ander iets toevoegt: werkt vanaf de nieuwe app-versie (Instellingen › Updates).</div>`;
  if (S.webPushKan()) return `<div class="toggle"><div class="grow"><b>Meldingen</b><span class="muted small">Als ${esc(anderen())} iets op een lijst zet. ${S.isIos() && !S.opBeginscherm() ? 'Op de iPhone werkt dit alleen als je W2 Apps opent vanaf je beginscherm (Delen › Zet op beginscherm).' : 'Per lijst uit te zetten bij Lijst aanpassen.'}</span></div><button type="button" class="sw ${S.webPushAan ? 'on' : ''}" id="s-wpush" aria-label="Meldingen"></button></div>`;
  return `<div class="muted small">Meldingen als de ander iets toevoegt: deze browser kan dat niet. Op de iPhone: zet W2 Apps op je beginscherm (Delen › Zet op beginscherm) en open het van daar.</div>`;
}
/** Deze groep weghalen of je eerste Samen ontkoppelen (na een vraag). */
async function ontkoppel() {
  if (GROEP) {
    if (!await bevestig(`Groep “${esc(S.naam)}” weghalen? De lijsten en kosten verdwijnen van deze telefoon, maar blijven bij de ander. Met de code kun je later weer meedoen.`, 'Weghalen', true)) return;
    S.weg(GROEP); location.href = 'index.html'; return;
  }
  if (!await bevestig('Ontkoppelen? De lijsten verdwijnen van deze telefoon, maar blijven bij de ander. Met de code kun je later weer koppelen.', 'Ontkoppelen', true)) return;
  S.leave(); location.hash = ''; route();
}
/** Naam en kleur, en (bij een extra groep) naam en icoon van de groep bewaren. */
function bewaarInstellingen(form, kleur, gr) {
  const naam = (form.naam || '').trim() || me().naam;
  if (naam !== me().naam || kleur !== me().kleur) { S.setMe({ naam, kleur }); D.set('samen-naam', naam); }
  if (gr && groepAnders(form, gr)) { S.hernoemGroep(GROEP, form.gnaam, (form.gemoji || '').trim()); route(); }
}
const groepAnders = (form, gr) => (form.gnaam || '').trim() !== gr.naam || (form.gemoji || '').trim() !== gr.emoji;
function settingsSheet() {
  const m = leden();
  const gr = GROEP ? S.groepen().find(g => g.slot === GROEP) || {} : null;
  const sh = sheet(GROEP ? S.naam : 'Samen', `
    <button class="btn wide" type="button" id="s-inv">Iemand uitnodigen</button>
    <button class="btn q wide" type="button" id="s-code">🔑 Code invoeren (meedoen bij iemand anders)</button>
    ${gr ? `<div class="grid2" style="grid-template-columns:72px 1fr"><label class="f">Icoon<input class="in" name="gemoji" value="${esc(gr.emoji || '🍻')}" maxlength="4" style="text-align:center;font-size:22px"></label><label class="f">Naam van de groep<input class="in" name="gnaam" value="${esc(gr.naam || '')}" maxlength="30"></label></div>` : ''}
    <div class="card" style="padding:4px 14px">${m.map(x => `<div class="mrow">${av(x.id)}<b>${esc(x.naam)}${x.id === me().id ? ' <span class="muted small">(jij)</span>' : ''}</b></div>`).join('')}</div>
    <label class="f">Jouw naam<input class="in" name="naam" value="${esc(me().naam)}" maxlength="24"></label>
    <div class="colors" id="mycol">${KLEUREN.map(c => `<button type="button" style="background:${c}" data-c="${c}" class="${c === me().kleur ? 'on' : ''}" aria-label="kleur"></button>`).join('')}</div>
    ${meldingBlok()}
    <div class="muted small">Database: ${esc(S.cfg.url.replace('https://', ''))} · <a href="#" id="s-rules">database-regels kopiëren</a></div>
    <button class="btn danger wide" type="button" id="s-leave">${GROEP ? 'Groep weghalen van deze telefoon' : 'Ontkoppelen op deze telefoon'}</button>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]);
  let kleur = me().kleur;
  const ru = sh.el.querySelector('#s-rules');
  if (ru) ru.addEventListener('click', async e => {
    e.preventDefault();
    toast(await W2.copyRules() ? 'Gekopieerd. Plak ze in Firebase › Realtime Database › Regels en kies Publiceren.' : 'Kopiëren lukte niet.', 6000);
  });
  meldingKnoppen(sh);
  sh.el.addEventListener('click', async e => {
    const c = e.target.closest('#mycol [data-c]');
    if (c) { kleur = c.dataset.c; $$('#mycol button', sh.el).forEach(b => b.classList.toggle('on', b === c)); }
    if (e.target.closest('#s-inv')) { sh.close(null); setTimeout(inviteSheet, 250); }
    if (e.target.closest('#s-code')) { sh.close(null); setTimeout(() => codeSheet(), 250); }
    if (e.target.closest('#s-leave')) { sh.close(null); await ontkoppel(); }
  });
  sh.done.then(r => { if (r.value === 'ok') bewaarInstellingen(r.form, kleur, gr); });
}
