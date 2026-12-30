// samen: het script van de pagina (stond eerder in index.html). De bladen staan in pagina-bladen.js (ervóór geladen).
/* global inviteSheet, itemSheet, lijstSheet, settingsSheet -- uit pagina-bladen.js */
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, S = Samen, app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
$('#menu').innerHTML = icon('gear');
D.recent('samen');
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };

// Gewone lijst: wat staat erop? Per lijst te kiezen (veld 'woord'; oudere versies tonen gewoon "op de lijst").
// [telwoord, kort (onder het getal), leeg]
const WOORDEN = { '': ['op de lijst', 'op lijst', 'Lijst is leeg'], aanwezig: ['aanwezig', 'aanwezig', 'Niets meer aanwezig'], open: ['open', 'open', 'Alles af'], halen: ['te halen', 'te halen', 'Niets te halen'] };

// ---------------------------------------------------------------- boodschappen (gedeeld met Recepten: boodschappen.js)
const { CATS, guessCat, parseQty, cap, remember } = Boodschappen;


// ---------------------------------------------------------------- hulpjes
const me = () => S.cfg && S.cfg.me;
const leden = () => Object.entries(S.data.leden).map(([id, m]) => Object.assign({ id }, m)).sort((a, b) => (b.id === me().id) - (a.id === me().id) || (a.sinds || 0) - (b.sinds || 0));
const lid = id => S.data.leden[id];
const naamVan = id => id === me().id ? 'jij' : (lid(id) ? lid(id).naam : 'iemand');
const av = (id, cls) => { const m = lid(id) || {}; return `<span class="av ${cls || ''}" style="--c:${esc(m.kleur || '#888')}" title="${esc(m.naam || '')}">${esc((m.naam || '?').charAt(0).toUpperCase())}</span>`; };
const lijsten = () => Object.entries(S.data.lijsten).map(([id, l]) => Object.assign({ id }, l)).sort((a, b) => (a.pos || 0) - (b.pos || 0) || (a.gemaakt || 0) - (b.gemaakt || 0));
const itemsVan = lid_ => Object.entries(S.data.items).map(([id, it]) => Object.assign({ id }, it)).filter(i => i.lijst === lid_);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const weekend = () => { const d = new Date(); const add = (6 - d.getDay() + 7) % 7; d.setDate(d.getDate() + add); return iso(d); };
function dateLabel(s) {
  const n = D.date.days(s);
  if (n == null) return '';
  if (n < 0) return n === -1 ? 'gisteren' : `${-n} dagen te laat`;
  if (n <= 1) return D.date.rel(n);
  if (n < 7) return D.date.nice(s, { weekday: 'long' });
  return D.date.nice(s, { weekday: 'short', day: 'numeric', month: 'short' });
}

// ---------------------------------------------------------------- groepen
// Je eerste Samen en extra groepen (bv. met een maat): elk een eigen code en eigen lijsten.
const GROEP = S.slot;
const titel = () => GROEP ? `${(S.groepen().find(g => g.slot === GROEP) || {}).emoji || '🍻'} ${S.naam}` : 'Samen';
const groepHref = slot => slot ? 'index.html?r=' + encodeURIComponent(slot) : 'index.html';
function groepLabel(g) {
  if (g.slot) return (g.emoji || '🍻') + ' ' + g.naam;
  const r = S.ruimte(''), mij = r.cfg && r.cfg.me ? r.cfg.me.naam : '';
  const sm = D.get('dash-samen', null);
  const n = ((sm && sm.leden) || []).filter(x => x !== mij);
  return '👥 ' + (r.cfg && n.length ? n.join(' & ') : 'Samen');
}
function groepChips(force) {
  const gs = S.groepen();
  if (!force && gs.length < 2) return '';
  return `<div class="chips groepen">${gs.map(g => `<a class="chip ${g.slot === GROEP ? 'on' : ''}" href="${groepHref(g.slot)}">${esc(groepLabel(g))}</a>`).join('')}
    <button type="button" class="chip nw" data-act="nieuwegroep">+ Groep</button><button type="button" class="chip nw" data-act="code">🔑 Code invoeren</button></div>`;
}
function nieuweGroep() {
  const EMO = ['🍻', '⚽', '🥋', '🏖️', '🏔️', '🎮', '🏠', '🎉', '🚗', '🧳', '👪', '💼'];
  let emo = EMO[0];
  const sh = sheet('Nieuwe groep', `
    <div class="muted">Een eigen Samen met iemand anders, bijvoorbeeld een maat: lijstjes en kosten delen, met een eigen code. Wat je met anderen deelt, zien zij niet.</div>
    <label class="f">Naam van de groep<input class="in" name="naam" maxlength="30" placeholder="bv. Jeroen, Weekendje Ardennen"></label>
    <div class="emojis" id="gemo">${EMO.map(e => `<button type="button" class="${e === emo ? 'on' : ''}">${e}</button>`).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef de groep een naam.' }], { focus: true });
  sh.el.addEventListener('click', e => { const b = e.target.closest('#gemo button'); if (b) { emo = b.textContent; $$('#gemo button', sh.el).forEach(x => x.classList.toggle('on', x === b)); } });
  sh.done.then(r => {
    if (r.value !== 'ok') { if (location.hash === '#groep') location.hash = ''; return; }
    const slot = S.nieuweGroep(r.form.naam, emo);
    location.href = groepHref(slot);
  });
}
document.addEventListener('click', e => { if (e.target.closest('[data-act="nieuwegroep"]')) nieuweGroep(); if (e.target.closest('[data-act="code"]')) codeSheet(); });

// Meedoen met een code van iemand anders, ook als je Samen al met iemand deelt: dan wordt het vanzelf een eigen groep.
function codeSheet(pre) {
  const sh = sheet('Code invoeren', `
    <div class="muted">Kreeg je een uitnodiging voor W2 Apps (bv. via WhatsApp)? Plak de code of het hele bericht. Deel je Samen al met iemand, dan komt dit als eigen groep ernaast; daar zie je niets van elkaars andere lijsten.</div>
    <textarea class="in" name="code" rows="3" placeholder="ABCD-EFGH-JKLM-NPQR">${esc(pre || '')}</textarea>
    <button class="btn q wide" type="button" id="c-plak">${icon('copy')}Plakken uit klembord</button>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Meedoen', value: 'ok', check: f => S.parseInvite(f.code).code ? '' : 'Geen geldige code gevonden. Een code heeft 16 tekens, zoals ABCD-EFGH-JKLM-NPQR.' }], { focus: !pre });
  const pl = sh.el.querySelector('#c-plak');
  pl.onclick = async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { sh.el.querySelector('[name=code]').value = t; return; } } catch (e) { /* kopieren kan niet: niet erg */ }
    toast('Plakken lukte niet. Houd het vakje ingedrukt en kies Plakken.');
    sh.el.querySelector('[name=code]').focus();
  };
  sh.done.then(r => { if (r.value === 'ok') meedoen(r.form.code); });
}

async function meedoen(text) {
  const p = S.parseInvite(text);
  if (!p.code) { toast('Geen geldige code gevonden.'); return; }
  const al = S.bijCode(p.code);
  const extra = '#code=' + p.code + (p.url ? '&url=' + encodeURIComponent(p.url) : '');
  if (al != null) { toast('Daar doe je al aan mee.'); if (al !== GROEP) location.href = groepHref(al); return; }
  // Nog helemaal geen Samen? Dan wordt dit je eerste Samen.
  if (!S.ruimte('').cfg) {
    if (GROEP) { location.href = groepHref('') + extra; return; }
    history.replaceState(null, '', location.pathname + location.search + extra); route(); return;
  }
  let naam;
  toast('Even kijken bij deze code…');
  try { naam = await groepNaamBij(p); } catch (e) { toast(e.message, 5000); return; }
  const slot = S.nieuweGroep(naam, '🍻');
  location.href = groepHref(slot) + extra;
}

/** Naam voor een nieuwe groep: de namen van wie er al in zit (behalve jijzelf), anders "Groep". */
async function groepNaamBij(p) {
  const pv = await S.preview(p.url || S.DEFAULT_URL, p.code);
  const mij = ((me() && me().naam) || D.get('samen-naam', '') || '').toLowerCase();
  const n = pv.leden.map(m => m.naam).filter(x => x && x.toLowerCase() !== mij);
  return n.length ? n.slice(0, 3).join(' & ') : 'Groep';
}

// ---------------------------------------------------------------- status
function renderStatus() {
  const b = $('#st');
  if (!S.cfg) { b.hidden = true; return; }
  const st = S.status;
  b.hidden = false;
  b.className = 'st ' + st.status;
  const txt = st.status === 'live' ? (st.pending ? 'Versturen…' : 'Live')
    : st.status === 'offline' ? 'Offline' + (st.pending ? ' · ' + st.pending : '')
      : st.status === 'fout' ? 'Fout' : 'Verbinden…';
  b.innerHTML = `<i></i><span>${esc(txt)}</span>`;
  b.setAttribute('aria-label', txt);
}
$('#st').onclick = () => {
  const st = S.status;
  const last = st.lastSync ? new Date(st.lastSync).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : 'nog nooit';
  const msg = st.status === 'fout' ? st.msg
    : st.status === 'offline' ? `Geen internet. Je kunt gewoon doorgaan; ${st.pending ? st.pending + ' wijziging(en) gaan' : 'wijzigingen gaan'} mee zodra je weer online bent.`
      : st.status === 'live' ? `Alles is bij. Wijzigingen van de ander komen meteen binnen. Laatst bijgewerkt ${last}.`
        : `Bezig met verbinden… Laatst bijgewerkt ${last}.`;
  toast(msg, 4500);
};

// ---------------------------------------------------------------- routes
let view = null;          // {kind:'home'} | {kind:'lijst', id}
function route() {
  if (location.hash === '#groep') { history.replaceState(null, '', location.pathname + location.search); setTimeout(nieuweGroep, 50); }
  vanMeedoenLink();
  const next = volgendScherm();
  if (lijstVerlaten(next)) markSeen(view.id);
  view = next;
  if (view.kind !== 'setup') S.seen();
  $('#fab').hidden = view.kind !== 'home';
  $('#menu').hidden = view.kind === 'setup';
  $('#back').setAttribute('href', view.kind === 'lijst' ? '#' : '../index.html#samen');
  window.scrollTo(0, 0);
  if (view.kind === 'setup') renderSetup();
  else if (view.kind === 'home') renderHome();
  else renderLijst(true);
  renderStatus();
}
/** #meedoen=<bericht>: al Samen? Dan het code-blad; anders wordt het je eerste Samen (#code=…). */
function vanMeedoenLink() {
  const md = /^#meedoen=(.+)$/.exec(location.hash);
  if (!md) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (S.cfg || S.ruimte('').cfg) { setTimeout(() => codeSheet(decodeURIComponent(md[1])), 50); return; }
  const pi = S.parseInvite(decodeURIComponent(md[1]));
  if (pi.code) history.replaceState(null, '', location.pathname + location.search + '#code=' + pi.code + (pi.url ? '&url=' + encodeURIComponent(pi.url) : ''));
}
/** Welk scherm hoort bij het adres: koppelen, een lijst of het overzicht. */
function volgendScherm() {
  if (!S.cfg) return { kind: 'setup' };
  const m = /^#l=(.+)$/.exec(location.hash);
  return m && S.data.lijsten[m[1]] ? { kind: 'lijst', id: m[1] } : { kind: 'home' };
}
/** Ga je weg uit de lijst die nu open is? */
const lijstVerlaten = next => !!view && view.kind === 'lijst' && (next.kind !== 'lijst' || next.id !== view.id);
addEventListener('hashchange', route);
// Terug uit een lijst: naar waar je vandaan kwam (startscherm, weekmenu of dit overzicht). Een lijst is een eigen stap in de geschiedenis.
$('#back').addEventListener('click', e => { if (view && view.kind === 'lijst') { e.preventDefault(); W2.terug(GROEP ? groepHref(GROEP) : '../index.html#samen', true); } });
addEventListener('pagehide', () => { if (view && view.kind === 'lijst') markSeen(view.id); });

S.on(what => {
  renderStatus();
  if (what === 'data' && !document.hidden && view && view.kind !== 'setup') S.seen();   // live gezien: geen melding meer nodig
  if (what === 'status' || !view) return;
  if (view.kind === 'home') renderHome();
  else if (view.kind === 'lijst') { if (!S.data.lijsten[view.id]) { view = null; W2.terug(GROEP ? groepHref(GROEP) : '../index.html#samen', true); return; } renderLijst(false); }
});

// ---------------------------------------------------------------- welkom / koppelen
function renderSetup() {
  $('#title').textContent = titel();
  const needUrl = !S.DEFAULT_URL;
  app.innerHTML = `
    <div class="hero">
      <svg class="art" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="24" fill="#3a1630"/>
        <rect x="18" y="18" width="44" height="54" rx="9" fill="#ff7eb6" transform="rotate(-8 40 45)"/>
        <rect x="34" y="26" width="44" height="54" rx="9" fill="#fff3f8" transform="rotate(6 56 53)"/>
        <g transform="rotate(6 56 53)" stroke="#3a1630" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M42 40l3 3 6-6M42 54l3 3 6-6"/><path d="M57 40h13M57 54h13M42 68h28" stroke-width="3"/></g></svg>
      <b>${GROEP ? esc(S.naam) : 'Samen'}</b>
      <p>${GROEP ? 'Lijstjes en kosten delen in een eigen groep. Wie hier meedoet, ziet niets van je andere Samen.' : "Boodschappen en to-do's die je deelt. Wat de een erop zet, ziet de ander meteen."} Werkt ook zonder internet; het haalt later in.</p>
    </div>
    ${groepChips(false)}
    <label class="f">Jouw naam<input class="in" id="naam" autocomplete="given-name" placeholder="bv. Wouter" maxlength="24"></label>
    <div class="seg" id="mode"><button type="button" data-v="nieuw" class="on">Nieuw beginnen</button><button type="button" data-v="code">Ik heb een code</button></div>
    <div id="m-nieuw" class="card small muted">${GROEP ? `Je krijgt meteen een lijst <b style="color:var(--text)">✅ To-do's</b> en <b style="color:var(--text)">💶 Kosten delen</b>, plus een code om de ander uit te nodigen.` : `Je krijgt meteen een lijst <b style="color:var(--text)">🛒 Boodschappen</b> en <b style="color:var(--text)">✅ To-do's</b>, plus een code om de ander uit te nodigen.`}</div>
    <label class="f" id="m-code" hidden>Code of het hele uitnodigingsbericht<textarea class="in" id="code" rows="3" placeholder="ABCD-EFGH-JKLM-NPQR"></textarea></label>
    <label class="f" id="m-url" ${needUrl ? '' : 'hidden'}>Database-adres (Firebase)<input class="in" id="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://…firebasedatabase.app"></label>
    <div class="err" id="err" hidden></div>
    <button class="btn wide" id="go" type="button">Beginnen</button>
    ${GROEP ? '<button class="btn q wide" id="gweg" type="button" style="margin-top:8px">Deze groep toch niet</button>' : ''}`;
  const gw = $('#gweg'); if (gw) gw.onclick = () => { S.weg(GROEP); location.href = 'index.html'; };
  let mode = 'nieuw';
  $('#naam').value = (D.get('samen-naam', '') || '');
  $('#mode').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    mode = b.dataset.v;
    $$('#mode button').forEach(x => x.classList.toggle('on', x === b));
    $('#m-nieuw').hidden = mode !== 'nieuw';
    $('#m-code').hidden = mode !== 'code';
    $('#go').textContent = mode === 'nieuw' ? 'Beginnen' : 'Koppelen';
  };
  $('#code').addEventListener('input', () => {
    const p = S.parseInvite($('#code').value);
    if (p.url) { $('#url').value = p.url; $('#m-url').hidden = true; }
  });
  const fail = msg => { const e = $('#err'); e.textContent = msg; e.hidden = !msg; };
  vulCodeIn();
  $('#go').onclick = () => koppelKlik(mode, fail);
}
/** Komt van "Code invoeren": code staat al klaar; weten we je naam, dan meteen koppelen. */
function vulCodeIn() {
  const pre = /^#code=([^&]+)(?:&url=(.+))?$/.exec(location.hash);
  if (!pre) return;
  history.replaceState(null, '', location.pathname + location.search);
  $('#mode [data-v="code"]').click();
  $('#code').value = decodeURIComponent(pre[1]);
  if (pre[2]) { $('#url').value = decodeURIComponent(pre[2]); }
  if ($('#naam').value.trim()) setTimeout(() => $('#go').click(), 60);
  else setTimeout(() => $('#naam').focus(), 60);
}
const av0 = m => `<span class="av" style="--c:${esc(m.kleur || '#888')}">${esc((m.naam || '?').charAt(0).toUpperCase())}</span>`;
const chooseWho = (leden, naam) => sheet('Wie ben jij?', `<div class="muted">Ben je al lid (bijvoorbeeld op je telefoon) en koppel je nu een tweede apparaat? Kies dan je naam, dan tel je als één persoon.</div>
    <div class="list">${leden.map((m, i) => `<button class="row" type="button" data-m="${i}">${av0(m)}<div class="grow"><b>Ik ben ${esc(m.naam)}</b><div class="sub">Zelfde persoon, ander apparaat</div></div></button>`).join('')}
    <button class="row" type="button" data-m="new"><span class="av" style="--c:#8a8f98">+</span><div class="grow"><b>${naam ? 'Ik ben ' + esc(naam) + ' (nieuw)' : 'Iemand nieuw'}</b><div class="sub">Nog niet eerder gekoppeld</div></div></button></div>`, []);
/** Het blad "Wie ben jij?": geeft de index van het lid, 'new' of null (weggetikt). */
const kiesWie = (leden, naam) => new Promise(res => {
  const sh = chooseWho(leden, naam);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) sh.close(b.dataset.m); });
  sh.done.then(x => res(x.value));
});
// Kleur per persoon: de eerste die nog vrij is (niet roze/blauw per rol, want wie er meedoet kan iedereen zijn).
const PERSOON = ['#4d8dff', '#ffc83d', '#2ec4b6', '#a76bdc', '#ff8a3d', '#5ee07a', '#ff6b6b', '#ff7eb6'];
const vrij = leden => PERSOON.find(c => !(leden || []).some(m => String(m.kleur || '').toLowerCase() === c)) || PERSOON[(leden || []).length % PERSOON.length];
/** Code en database-adres uit het formulier, of null (met een melding). */
function koppelAdres(mode, fail) {
  let code = null, url = $('#url').value.trim() || S.DEFAULT_URL;
  if (mode === 'code') {
    const p = S.parseInvite($('#code').value);
    if (!p.code) { fail(p.badCode ? 'Die code bevat tekens die niet kunnen. Plak het bericht nog eens.' : 'Geen geldige code gevonden. Een code heeft 16 tekens, zoals ABCD-EFGH-JKLM-NPQR.'); return null; }
    code = p.code; url = p.url || url;
  }
  if (!S.urlOk(url)) { $('#m-url').hidden = false; fail(url ? 'Dat database-adres klopt niet. Het eindigt op firebasedatabase.app of firebaseio.com.' : 'Vul het database-adres in (van Firebase).'); return null; }
  return { code, url };
}
/** Meedoen met een code: kijken wie er al zijn, een vrije kleur kiezen en eventueel "Wie ben jij?". null = stoppen. */
async function kiesBijCode(url, code, naam, fail, reset) {
  const pv = await S.preview(url, code);
  const kleur = vrij(pv.leden);
  let als = null;
  if (!pv.lijsten && !pv.leden.length) {
    reset();
    if (!await bevestig('Bij deze code staan nog geen lijsten. Klopt de code? Je kunt toch koppelen als de ander net begonnen is en nog geen internet had.', 'Toch koppelen')) return null;
  } else if (pv.leden.length) {
    reset();
    const r = await kiesWie(pv.leden, naam);
    if (r == null) return null;
    if (r !== 'new') als = pv.leden[+r];
    else if (!naam) { fail('Vul je naam in, zodat de ander ziet wie wat heeft toegevoegd.'); $('#naam').focus(); return null; }
  }
  if (!als && !naam) { reset(); fail('Vul je naam in.'); $('#naam').focus(); return null; }
  return { kleur, als };
}
const klaarTekst = (mode, als) => mode === 'nieuw' ? 'Klaar! Nodig nu de ander uit.' : als ? `Gekoppeld als ${als.naam}` : 'Gekoppeld!';
/** Op "Beginnen" of "Koppelen" getikt. */
async function koppelKlik(mode, fail) {
  fail('');
  const naam = $('#naam').value.trim();
  if (!naam && mode === 'nieuw') { fail('Vul eerst je naam in, zodat de ander ziet wie wat heeft toegevoegd.'); $('#naam').focus(); return; }
  if (naam) D.set('samen-naam', naam);
  const adres = koppelAdres(mode, fail);
  if (!adres) return;
  const { code, url } = adres;
  const go = $('#go'), label = go.textContent;
  const reset = () => { go.disabled = false; go.textContent = label; };
  go.disabled = true; go.textContent = 'Even geduld…';
  let keuze = { kleur: PERSOON[0], als: null };
  try {
    if (mode === 'code') {
      keuze = await kiesBijCode(url, code, naam, fail, reset);
      if (!keuze) return;
      go.disabled = true; go.textContent = 'Even geduld…';
    }
    await S.setup({ url, code, naam, kleur: keuze.kleur, join: mode === 'code', check: mode !== 'code', als: keuze.als });
  } catch (e) { reset(); fail(e.message); return; }
  const als = keuze.als;
  toast(klaarTekst(mode, als));
  location.hash = '';
  route();
  if (mode === 'nieuw') setTimeout(inviteSheet, 600);
}

// ---------------------------------------------------------------- overzicht van lijsten
function renderHome() {
  $('#title').textContent = titel();
  const ls = lijsten(), m = leden(), sum = S.summary();
  const byId = Object.fromEntries(sum.lijsten.map(l => [l.id, l]));
  const alleen = m.length < 2;
  const vd = S.verdwenen && !S.verdwenen.keuze ? S.verdwenen : null;
  app.innerHTML = `${groepChips(true)}${vd ? `<div class="card acc" id="verdw"><b>Bijna alles is in één keer verdwenen</b><div class="muted small" style="margin:4px 0 10px">Bij iemand in jullie groep zijn ${vd.n} dingen tegelijk weggehaald (lijsten, recepten of andere gedeelde dingen). Op deze telefoon staat alles nog. Was dat de bedoeling?</div><div class="btns"><button class="btn" data-vd="terug" type="button">Alles terugzetten</button><button class="btn q" data-vd="weg" type="button">Ook hier weghalen</button></div></div>` : ''}
    <div class="who">${m.map(x => `${av(x.id)}<span class="nm">${esc(x.naam)}${x.id === me().id ? ' <span class="muted small">(jij)</span>' : ''}</span>`).join('')}</div>
    ${alleen ? `<div class="card acc"><b>Nog niemand gekoppeld</b><div class="muted small" style="margin:4px 0 10px">${GROEP ? 'Stuur de ander de code. Zodra die koppelt, zien jullie allebei dezelfde lijsten en kosten. Op een iPhone kan het ook, via de webversie.' : 'Stuur de ander de code. Zodra die koppelt, zien jullie allebei dezelfde lijsten.'}</div><button class="btn" id="inv" type="button">Uitnodigen</button></div>` : ''}
    ${oudeLijsten(sum.lijsten)}
${W2Tegels.kopjes(ls.map(l => Object.assign({ open: 0, klaar: 0, laat: 0, nieuw: 0 }, byId[l.id], l)), '../kosten/index.html' + (GROEP ? '?r=' + encodeURIComponent(GROEP) : ''))}
    ${ls.length ? '' : '<div class="empty"><b>Nog geen lijsten</b>Maak er een met de plusknop.</div>'}`;
  const inv = $('#inv'); if (inv) inv.onclick = inviteSheet;
}

$('#fab').onclick = () => lijstSheet(null);

// ---------------------------------------------------------------- één lijst
let fresh = new Set();        // nieuw van de ander sinds je de lijst voor het laatst zag
let justAdded = null;
let next = { wie: '', datum: '', herhaal: '' };   // to-do: geldt voor wat je hierna toevoegt
let showDone = false;
function markSeen(id) { const s = D.get(S.key('samen-seen'), {}) || {}; s[id] = Date.now(); D.set(S.key('samen-seen'), s); }

function renderLijst(first) {
  const l = Object.assign({ id: view.id }, S.data.lijsten[view.id]);
  document.documentElement.style.setProperty('--c', l.kleur || '#ff7eb6');
  $('#title').textContent = (l.emoji ? l.emoji + ' ' : '') + l.naam;
  if (first) bouwLijst(l);
  renderChips(l);
  renderItems(l);
}
/** Een lijst voor het eerst openen: wat nieuw is van de ander, en het invoerveld met keuzes. */
function bouwLijst(l) {
  const seen = (D.get(S.key('samen-seen'), {}) || {})[l.id] || 0;
  fresh = new Set(itemsVan(l.id).filter(i => i.door !== me().id && (i.gemaakt || 0) > seen).map(i => i.id));
  markSeen(l.id);
  next = { wie: '', datum: '', herhaal: '' }; showDone = false;
  const ph = l.soort === 'boodschappen' ? 'Wat moet er in huis?' : l.soort === 'todo' ? 'Nieuwe taak' : 'Toevoegen';
  const mic = UI.spraak && UI.spraak.kan();
  app.innerHTML = `<div class="add"><form id="addf" autocomplete="off"><input class="in" id="addin" placeholder="${ph}" enterkeyhint="done" maxlength="120" data-geen-spraak>${mic ? `<button class="btn q" type="button" id="addmic" aria-label="Inspreken">🎤</button>` : ''}<button class="btn" type="submit" aria-label="Toevoegen">${icon('plus')}</button></form><div class="chips" id="chips"></div>${l.soort === 'boodschappen' ? `<a class="linkbtn" href="../recepten/lijst.html" style="text-decoration:none;align-self:flex-start">🍲 Boodschappen uit recepten halen</a>` : ''}</div>
      <div id="body"></div>`;
  $('#addf').onsubmit = e => { e.preventDefault(); addItem(l, $('#addin').value); };
  if (mic) $('#addmic').onclick = () => inspreekLijst(l);
  $('#addin').addEventListener('input', () => renderChips(l));
  $('#addin').addEventListener('paste', e => plakLijst(l, e));
  $('#chips').addEventListener('click', e => onChip(l, e));
}

/** Een heel lijstje geplakt: elke regel een eigen item (anders plakt de telefoon alles achter elkaar). Links erin: naar Recept naar lijst. */
function plakLijst(l, e) {
  const t = (e.clipboardData && e.clipboardData.getData('text')) || '';
  const regels = t.split(/\r?\n/).map(x => x.replace(/^\s*(?:[-–•*☐☑✅]|\[[ x]?\])\s*/i, '').trim()).filter(x => x && !/:$/.test(x));
  if (regels.length < 2) return;
  e.preventDefault();
  const nieuw = regels.slice(0, 80).map(x => x.slice(0, 120));
  if (l.soort === 'boodschappen') {
    const uit = window.Boodschappen.addLines(l.id, nieuw);
    toast(`${uit.added} erbij${uit.dup ? `, ${uit.dup} stond${uit.dup === 1 ? '' : 'en'} er al op` : ''}.`, 3500);
  } else { nieuw.forEach(x => addItem(l, x)); toast(`${nieuw.length} erbij.`, 3000); }
}

/** Inspreken: boodschappen worden losse regels (met Claude als die aan staat, anders op komma's en "en"); bij andere lijsten één regel. */
async function inspreekLijst(l) {
  const r = await UI.spraak.luister(l.soort === 'boodschappen' ? 'Wat moet er in huis?' : 'Wat moet er gebeuren?');
  if (!r || !r.ok || !r.tekst) { spraakFout(r); return; }
  const regels = await regelsVan(l, r.tekst);
  if (!regels.length) return toast('Niets verstaan: «' + r.tekst + '»', 3500);
  regels.slice(0, 30).forEach(x => addItem(l, x));
  if (regels.length > 1) toast(`${regels.length} erbij: ${regels.join(', ')}`, 4000);
}

/** Wat de spraakherkenning misging (niet als je zelf annuleerde). */
function spraakFout(r) { if (r && r.fout && r.fout !== 'geannuleerd') toast(r.fout, 3500); }
/** Ingesproken tekst → regels: boodschappen met Claude (als die aan staat) of op komma's en "en"; anders één regel. */
async function regelsVan(l, tekst) {
  if (l.soort !== 'boodschappen' || !window.W2AI) return [tekst];
  if (!W2AI.klaar()) return W2AI.splitsRegels(tekst);
  toast('Even ordenen…', 15000);
  let regels;
  try { regels = await aiRegels(tekst); } catch (e) { regels = W2AI.splitsRegels(tekst); }
  toast('');
  return regels;
}
async function aiRegels(tekst) {
  const x = await W2AI.tool({ tool: W2AI.LIJST_TOOL, tekst: W2AI.lijstVraag(tekst), max_tokens: 1024, model: 'claude-haiku-5-5', timeout: 30000 });
  return (x.regels || []).map(g => ((+g.aantal > 1 ? g.aantal + ' ' : '') + String(g.tekst || '')).trim()).filter(Boolean);
}

/** Een boodschap: nieuw item, of null als hij er al op stond (dan bijgewerkt). */
function boodschapItem(l, raw) {
  const open = itemsVan(l.id).filter(i => !i.ok);
  const q = parseQty(raw);
  const tekst = cap(q.tekst);
  const dup = open.find(i => i.tekst.toLowerCase() === tekst.toLowerCase());
  if (dup) { alOpLijst(l, dup, q, tekst); return null; }
  const it = { lijst: l.id, tekst, aantal: q.aantal, cat: guessCat(tekst) };
  remember(tekst, it.cat);
  return it;
}
/** Stond er al op: aantal bijwerken. Een voorstel (of iets dat bijna op is, of afgewezen) dat je zelf intypt, is nu echt nodig. */
function alOpLijst(l, dup, q, tekst) {
  if (q.aantal && q.aantal !== dup.aantal) S.update('items', dup.id, { aantal: q.aantal });
  if (dup.status && dup.status !== 'nodig') { S.update('items', dup.id, { status: 'nodig' }); toast(`${tekst} staat nu op de lijst`); }
  else toast(`${tekst} staat er al op${dup.door !== me().id ? ' (van ' + naamVan(dup.door) + ')' : ''}`);
  $('#addin').value = ''; renderChips(l);
}
/** Een taak of lijstregel; bij to-do's met wie, datum en herhalen die al gekozen waren. */
function taakItem(l, raw) {
  const it = { lijst: l.id, tekst: cap(raw) };
  if (l.soort !== 'todo') return it;
  if (next.wie) it.wie = next.wie;
  if (next.datum) it.datum = next.datum;
  if (next.herhaal) { it.herhaal = next.herhaal; it.datum = it.datum || Herhaal.start(next.herhaal, D.date.today()); it.anker = it.datum; }
  return it;
}
function addItem(l, raw) {
  raw = (raw || '').trim();
  if (!raw) { $('#addin').focus(); return; }
  const it = l.soort === 'boodschappen' ? boodschapItem(l, raw) : taakItem(l, raw);
  if (!it) return;
  const id = D.uid();
  S.put('items', id, Object.assign(it, { ok: false, door: me().id, gemaakt: Date.now() }));
  justAdded = id;
  buzz();
  $('#addin').value = '';
  $('#addin').focus();
  renderChips(l);
}


function renderChips(l) {
  const host = $('#chips'); if (!host) return;
  if (l.soort === 'boodschappen') boodschapChips(l, host);
  else if (l.soort === 'todo') taakChips(host);
  else host.hidden = true;
  host.classList.toggle('wrap', l.soort === 'todo');
}
/** Hoe vaak en hoe kort geleden iets gekocht is (telt per week minder). */
const gewicht = (x, now) => x.n / (1 + (now - x.t) / 6048e5);
/** Voorstellen uit wat je eerder kocht (wat al open staat niet), passend bij wat je typt. */
function boodschapChips(l, host) {
  const q = ($('#addin').value || '').trim().toLowerCase();
  const open = new Set(itemsVan(l.id).filter(i => !i.ok).map(i => i.tekst.toLowerCase()));
  const h = Object.values(D.get('samen-hist', {}) || {}).filter(x => !open.has(x.tekst.toLowerCase()));
  const now = Date.now();
  const begint = x => (q ? +x.tekst.toLowerCase().startsWith(q) : 0);
  const list = (q ? h.filter(x => x.tekst.toLowerCase().includes(q) && x.tekst.toLowerCase() !== q) : h)
    .sort((a, b) => (begint(b) - begint(a)) || gewicht(b, now) - gewicht(a, now))
    .slice(0, 10);
  host.innerHTML = list.map(x => `<button type="button" class="chip sug" data-sug="${esc(x.tekst)}">+ <b>${esc(x.tekst)}</b></button>`).join('');
  host.hidden = !list.length;
}
/** To-do: voor wie, wanneer en herhalen (geldt voor wat je hierna toevoegt). */
function taakChips(host) {
  const m = leden();
  const wie = m.length > 1 ? m.map(x => `<button type="button" class="chip ${next.wie === x.id ? 'on' : ''}" data-wie="${esc(x.id)}" style="--c:${esc(x.kleur)}">${av(x.id)}${x.id === me().id ? 'Ik' : esc(x.naam)}</button>`).join('') +
    `<button type="button" class="chip ${next.wie === 'samen' ? 'on' : ''}" data-wie="samen">👥 Samen</button><span class="sep"></span>` : '';
  const opts = [['Vandaag', dayPlus(0)], ['Morgen', dayPlus(1)], ['Weekend', weekend()]];
  const custom = next.datum && !opts.some(o => o[1] === next.datum);
  host.innerHTML = wie + opts.map(([t, d]) => `<button type="button" class="chip ${next.datum === d ? 'on' : ''}" data-dat="${d}">${t}</button>`).join('') +
    `<button type="button" class="chip ${custom ? 'on' : ''}" data-dat="kies">📅 ${custom ? esc(dateLabel(next.datum)) : 'Datum'}</button>` +
    `<button type="button" class="chip ${next.herhaal ? 'on' : ''}" data-her="1">🔁 ${next.herhaal ? esc(Herhaal.NAAM[next.herhaal]) : 'Herhalen'}</button>`;
  host.hidden = false;
}

function onChip(l, e) {
  const s = e.target.closest('[data-sug]');
  if (s) { addItem(l, s.dataset.sug); return; }
  const w = e.target.closest('[data-wie]');
  if (w) { next.wie = next.wie === w.dataset.wie ? '' : w.dataset.wie; renderChips(l); return; }
  if (e.target.closest('[data-her]')) {
    herhaalSheet(next.herhaal).then(v => { if (v != null) { next.herhaal = v; renderChips(l); } });
    return;
  }
  const d = e.target.closest('[data-dat]');
  if (d) {
    if (d.dataset.dat === 'kies') {
      const sh = sheet('Wanneer?', `<input class="in" type="date" name="d" value="${esc(next.datum || dayPlus(0))}">`, [{ label: 'Geen datum', value: 'none', kind: 'q' }, { label: 'Kiezen', value: 'ok' }]);
      sh.done.then(r => { if (r.value === 'ok' && r.form.d) next.datum = r.form.d; else if (r.value === 'none') next.datum = ''; renderChips(l); });
      return;
    }
    next.datum = next.datum === d.dataset.dat ? '' : d.dataset.dat;
    renderChips(l);
  }
}

// Keuzeblad: hoe vaak? Geeft '' (niet herhalen), een soort, of null (annuleren).
function herhaalSheet(cur) {
  const sh = sheet('Herhalen', `<div class="muted small">Afvinken zet de taak meteen door naar de volgende keer. Te laat afgevinkt? Dan schuift hij naar de eerstvolgende keer.</div>
    <div class="list">${[['', 'Niet herhalen'], ...Herhaal.SOORTEN].map(([k, v]) => `<button class="row" type="button" data-h="${k}"><div class="grow"><b>${k ? '🔁 ' : ''}${esc(v)}</b></div>${k === (cur || '') ? icon('check') : ''}</button>`).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) sh.close(b.dataset.h); });
  return sh.done.then(r => (typeof r.value === 'string' ? r.value : null));
}

// Herhalende taak afvinken: datum door naar de volgende keer, met even de kans om het terug te draaien.
let undoEl = null, undoT = 0;
function vinkHerhaling(id, it) {
  const vandaag = D.date.today();
  const nieuw = Herhaal.volgende(it.datum, it.herhaal, vandaag, it.anker);
  const terug = { datum: it.datum || '', laatst: it.laatst || null };
  S.update('items', id, { datum: nieuw, laatst: { door: me().id, op: Date.now() } });
  if (undoEl) undoEl.remove();
  clearTimeout(undoT);
  undoEl = document.createElement('div');
  undoEl.className = 'undo';
  undoEl.setAttribute('role', 'status');
  undoEl.innerHTML = `<span>✔️ Gedaan. Volgende keer: ${esc(dateLabel(nieuw))}</span><button type="button">Ongedaan</button>`;
  undoEl.querySelector('button').onclick = () => { if (S.data.items[id]) S.update('items', id, terug); undoEl.remove(); undoEl = null; };
  document.body.appendChild(undoEl);
  undoT = setTimeout(() => { if (undoEl) { undoEl.remove(); undoEl = null; } }, 5000);
}

const VAN_EMOJI = { planten: '🪴', bier: '🍺', wijn: '🍷', drank: '🥃' };   // waar een regel vandaan komt (stroom.js)
/** Regeltje onder een item: datum, herhaling, wie, notitie, waarom op de lijst, en wie afvinkte of toevoegde. */
function itemMeta(i, l) {
  const meta = l.soort === 'todo' ? todoMeta(i) : [];
  if (i.notitie) meta.push(`<span>📝 ${esc(i.notitie.length > 40 ? i.notitie.slice(0, 40) + '…' : i.notitie)}</span>`);
  if (l.soort === 'boodschappen' && i.reden && !i.ok) meta.push(`<span class="vk">${VAN_EMOJI[i.van] || '🥫'} ${esc(i.reden)}</span>`);
  const wie = wieMeta(i, l);
  if (wie) meta.push(wie);
  return meta;
}
const afgevinktDoorAnder = (i, l) => !!i.okDoor && i.okDoor !== me().id && l.soort !== 'boodschappen';
/** Wie afvinkte, wie het de laatste keer deed (herhaaltaak) of wie het toevoegde ('' = niets). */
function wieMeta(i, l) {
  if (i.ok) return afgevinktDoorAnder(i, l) ? `<span>afgevinkt door ${esc(naamVan(i.okDoor))}</span>` : '';
  if (i.herhaal && i.laatst && i.laatst.op) return `<span>laatst: ${esc(naamVan(i.laatst.door))}, ${esc(new Date(i.laatst.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }))}</span>`;
  if (i.door && i.door !== me().id) return `<span>van ${esc(naamVan(i.door))}</span>`;
  return '';
}
/** To-do: datum, herhaling en voor wie. */
function todoMeta(i) {
  const meta = [];
  if (i.datum && !i.ok) meta.push(datumPill(i.datum));
  if (i.herhaal && Herhaal.KORT[i.herhaal]) meta.push(`<span>🔁 ${esc(Herhaal.KORT[i.herhaal])}</span>`);
  if (i.wie === 'samen') meta.push('<span>👥 samen</span>');
  else if (i.wie && lid(i.wie)) meta.push(`${av(i.wie, 's')}<span>${i.wie === me().id ? 'jij' : esc(lid(i.wie).naam)}</span>`);
  return meta;
}
/** De datum van een taak: rood als hij te laat is, anders vandaag of later. */
function datumPill(datum) {
  const n = D.date.days(datum);
  return `<span class="pill ${n < 0 ? 'late' : n === 0 ? 'today' : ''}">${esc(dateLabel(datum))}</span>`;
}
const itemKlas = (i, pot) => `${i.ok ? 'ok' : ''} ${pot ? 'pot' : ''} ${i.id === justAdded ? 'fresh' : ''}`;
const bijnaTag = i => i.status === 'bijna' && !i.ok ? ' <span class="muted">(bijna)</span>' : '';
function itemRow(i, l) {
  const meta = itemMeta(i, l);
  const pot = i.status === 'potentieel' && !i.ok;
  return `<div class="it ${itemKlas(i, pot)}" data-id="${esc(i.id)}" role="checkbox" aria-checked="${i.ok ? 'true' : 'false'}">
    <span class="box">${icon('check')}</span>
    <div class="tx"><b>${esc(i.tekst)}${bijnaTag(i)}</b>${meta.length ? `<div class="meta">${meta.join('')}</div>` : ''}</div>
    ${fresh.has(i.id) && !i.ok ? '<span class="dotnew" title="nieuw"></span>' : ''}
    ${pot ? `<span class="st2"><button type="button" class="ja" data-st="nodig">Nodig</button><button type="button" data-st="nietnodig" aria-label="Niet nodig">✕</button></span>` : ''}
    ${i.aantal ? `<span class="qty">${esc(i.aantal)}</span>` : ''}
    <button class="ed" type="button" data-ed="${esc(i.id)}" aria-label="Aanpassen">${icon('edit')}</button></div>`;
}

function renderItems(l) {
  const body = $('#body'); if (!body) return;
  const all = itemsVan(l.id);
  const open = all.filter(i => !i.ok && i.status !== 'nietnodig'), done = all.filter(i => i.ok).sort((a, b) => (b.okOp || 0) - (a.okOp || 0));
  body.innerHTML = l.soort === 'boodschappen' ? boodschapItems(l, open, done) : taakItems(l, open, done);
  justAdded = null;
}
/** Boodschappen: voorstellen, per afdeling, bijna op en het mandje. */
function boodschapItems(l, open, done) {
  let html = '';
  // Statussen: Potentieel (voorstel van de voorraad), Nodig (gewoon op de lijst), Gekocht (in het mandje), Niet nodig (afgewezen), Bijna (onderaan)
  const pot = open.filter(i => i.status === 'potentieel'), bijna = open.filter(i => i.status === 'bijna');
  const nodig = open.filter(i => i.status !== 'potentieel' && i.status !== 'bijna');
  if (pot.length) html += `<div class="grp vs"><span>💡</span>Voorgesteld door de voorraad</div><div class="items">${pot.map(i => itemRow(i, l)).join('')}</div>`;
  if (!open.length) html += `<div class="empty"><b>${done.length ? 'Alles in het mandje!' : 'Niets te halen'}</b>${done.length ? 'Klaar met boodschappen? Leeg het mandje.' : 'Typ hierboven wat er op moet. “2 melk” of “500 g gehakt” mag ook.'}</div>`;
  CATS.forEach(c => {
    const its = nodig.filter(i => (i.cat || 'overig') === c.id).sort((a, b) => a.tekst.localeCompare(b.tekst, 'nl'));
    if (!its.length) return;
    html += `<div class="grp"><span>${esc(c.emoji)}</span>${esc(c.naam)}</div><div class="items">${its.map(i => itemRow(i, l)).join('')}</div>`;
  });
  if (bijna.length) html += `<div class="grp"><span>⏳</span>Bijna op: halen als het in de aanbieding is</div><div class="items">${bijna.sort((a, b) => a.tekst.localeCompare(b.tekst, 'nl')).map(i => itemRow(i, l)).join('')}</div>`;
  if (done.length) html += `<div class="donehd"><b>🧺 In het mandje (${done.length})</b><button class="linkbtn" id="clear" type="button">Mandje leegmaken</button></div><div class="items">${done.map(i => itemRow(i, l)).join('')}</div>`;
  return html;
}
/** Past een open taak bij het gekozen filter (alles, voor mij, voor iemand anders, samen)? */
function inFilter(i, l) {
  if (l.soort !== 'todo' || filter === 'alles') return true;
  return filter === 'ik' ? (i.wie === me().id || i.wie === 'samen' || !i.wie) : i.wie === filter;
}
/** Filterknoppen boven een to-do-lijst (alleen als je met meer bent). */
function filterChips() {
  const fs = [['alles', 'Alles'], ['ik', 'Voor mij'], ...leden().filter(m => m.id !== me().id).map(m => [m.id, 'Voor ' + m.naam]), ['samen', 'Samen']];
  return `<div class="chips" id="filt">${fs.map(([k, v]) => `<button type="button" class="chip ${filter === k ? 'on' : ''}" data-f="${esc(k)}">${esc(v)}</button>`).join('')}</div>`;
}
/** To-do's per moment (te laat, vandaag, binnenkort, zonder datum); een gewone lijst in de volgorde van toevoegen. */
function taakGroepen(l, filt) {
  const t = D.date.today();
  if (l.soort !== 'todo') return [['', filt.sort((a, b) => (a.gemaakt || 0) - (b.gemaakt || 0))]];
  const opDatum = (a, b) => (a.datum < b.datum ? -1 : 1);
  return [
    ['⏰ Te laat', filt.filter(i => i.datum && i.datum < t).sort(opDatum)],
    ['📌 Vandaag', filt.filter(i => i.datum === t).sort(opDatum)],
    ['📅 Binnenkort', filt.filter(i => i.datum && i.datum > t).sort(opDatum)],
    ['💭 Zonder datum', filt.filter(i => !i.datum).sort((a, b) => (b.gemaakt || 0) - (a.gemaakt || 0))]
  ];
}
const leegTekst = (open, done) => `<div class="empty"><b>${open.length ? 'Niets voor dit filter' : done.length ? 'Alles af! 🎉' : 'Nog niets op de lijst'}</b>${open.length ? '' : 'Typ hierboven wat er moet gebeuren.'}</div>`;
/** Wat af is: kop met tonen/verbergen en opruimen, en (als het getoond wordt) de items. */
function klaarBlok(l, done) {
  if (!done.length) return '';
  const kop = `<div class="donehd"><b>✔️ Klaar (${done.length})</b><span><button class="linkbtn" id="toggleDone" type="button">${showDone ? 'Verbergen' : 'Tonen'}</button>${showDone ? '<button class="linkbtn" id="clear" type="button">Opruimen</button>' : ''}</span></div>`;
  return kop + (showDone ? `<div class="items">${done.slice(0, 50).map(i => itemRow(i, l)).join('')}</div>` : '');
}
/** To-do's en gewone lijsten. */
function taakItems(l, open, done) {
  let html = '';
  const filt = open.filter(i => inFilter(i, l));
  if (l.soort === 'todo' && leden().length > 1) html += filterChips();
  taakGroepen(l, filt).forEach(([k, its]) => {
    if (its.length) html += (k ? `<div class="grp">${k}</div>` : '') + `<div class="items">${its.map(i => itemRow(i, l)).join('')}</div>`;
  });
  if (!filt.length) html += leegTekst(open, done);
  return html + klaarBlok(l, done);
}
/** Voorstel van de voorraad: nodig of niet nodig. */
function kiesStatus(st) {
  const id = st.closest('.it[data-id]').dataset.id;
  if (!S.data.items[id]) return;
  buzz();
  S.update('items', id, st.dataset.st === 'nodig' ? { status: 'nodig' } : { status: 'nietnodig', stOp: Date.now() });
  toast(st.dataset.st === 'nodig' ? 'Staat op de lijst' : 'Niet nodig: de voorraad stelt hem niet meer voor');
}
/** Item afvinken (of weer aanzetten); een herhaaltaak schuift door naar de volgende keer. */
function vink(row, l) {
  const it = S.data.items[row.dataset.id]; if (!it) return;
  buzz();
  if (it.herhaal && !it.ok && l.soort === 'todo' && Herhaal.NAAM[it.herhaal]) { vinkHerhaling(row.dataset.id, it); return; }
  S.update('items', row.dataset.id, it.ok ? { ok: false, okDoor: '', okOp: 0 } : { ok: true, okDoor: me().id, okOp: Date.now() });
}
/** Afgevinkte items opruimen, of het mandje leegmaken (eventueel naar de voorraad). */
async function opruimen(l) {
  const done = itemsVan(l.id).filter(i => i.ok);
  if (l.soort === 'boodschappen') { await mandjeLeeg(done); return; }
  if (!await bevestig(`${done.length} afgevinkte taak${done.length === 1 ? '' : 'en'} opruimen? Ze verdwijnen ook bij de ander.`, 'Opruimen')) return;
  done.forEach(i => S.del('items', i.id));
  toast('Opgeruimd');
}
/** Het mandje leegmaken, eventueel eerst naar de voorraad. */
async function mandjeLeeg(done) {
  const r = await sheet('Mandje leegmaken', `<div>${done.length} item${done.length === 1 ? '' : 's'} uit het mandje halen? Ze verdwijnen ook bij de ander (en blijven als suggestie).</div>
      <div class="muted small">Met <b>In de voorraad</b> kies je eerst wat er in de voorraadkast gaat, met de plek en vandaag als invoerdatum.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Alleen leeg', value: 'leeg', kind: 'q' }, { label: 'In de voorraad', value: 'vk' }]).done;
  if (!r.value) return;
  if (r.value === 'vk') D.set('voorraad-mandje', done.map(i => ({ id: i.id, tekst: i.tekst, aantal: i.aantal || '', cat: i.cat || '' })));
  done.forEach(i => S.del('items', i.id));
  if (r.value === 'vk') { location.href = '../voorraad/index.html#mandje'; return; }
  toast('Mandje is leeg');
}
let filter = 'alles';

/** "Bijna alles is in één keer verdwenen": alles terugzetten, of (na nog een vraag) ook hier weghalen. */
async function kiesVerdwenen(vd) {
  const terug = vd.dataset.vd === 'terug';
  if (!terug && !(await bevestig('Ook hier weghalen? Alles wat bij de ander verdween, gaat dan ook van deze telefoon af. Dat kun je niet terugdraaien.', 'Weghalen', true))) return;
  S.kiesVerdwenen(terug ? 'terug' : 'weg');
  toast(terug ? 'Alles staat weer in de groep.' : 'Ook hier weggehaald.', 3500);
  renderHome();
}
app.addEventListener('click', async e => {
  const vd = e.target.closest('[data-vd]');
  if (vd) { await kiesVerdwenen(vd); return; }
  const oud = e.target.closest('[data-oud]');
  if (oud) { await oudKlik(oud); return; }
  if (view && view.kind === 'lijst') await lijstKlik(e);
});
/** Tik in een open lijst: aanpassen, voorstel kiezen, afvinken, filter, klaar tonen of opruimen. */
async function lijstKlik(e) {
  const l = Object.assign({ id: view.id }, S.data.lijsten[view.id]);
  const ed = e.target.closest('[data-ed]');
  if (ed) { itemSheet(l, ed.dataset.ed); return; }
  const st = e.target.closest('[data-st]');
  if (st) { kiesStatus(st); return; }
  const row = e.target.closest('.it[data-id]');
  if (row) { vink(row, l); return; }
  const f = e.target.closest('#filt [data-f]');
  if (f) { filter = f.dataset.f; renderItems(l); return; }
  if (e.target.closest('#toggleDone')) { showDone = !showDone; renderItems(l); return; }
  if (e.target.closest('#clear')) await opruimen(l);
}

// ---------------------------------------------------------------- instellingen
$('#menu').onclick = () => {
  if (view && view.kind === 'lijst') {
    const l = Object.assign({ id: view.id }, S.data.lijsten[view.id]);
    lijstSheet(l);
    return;
  }
  settingsSheet();
};

// ---------------------------------------------------------------- start
route();
if (S.cfg) S.start();
addEventListener('pagehide', () => { if (view && view.kind === 'lijst') markSeen(view.id); });
