// voorraad: cocktails, boodschappen, inzicht en instellingen (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, B, D, G, V, bevestig, cocktailLijst: writable, esc, icon, leden, lijsten, opDeLijst, overgezet: writable, render,
   sheet, toast, today -- namen uit de andere scripts van deze pagina */
/* exported boodschapToevoegen, boodschappenTelling, cocktailSheet, instellingen, inzichtSheet,
   renderBoodschappen, renderCocktails, syncLijst, zetLijstenOver -- gebruikt door de andere scripts van deze pagina */
function renderCocktails() {
  const av = D.get('voorraad-cocktail-av', false);
  const c = G.cocktails(V.items, { alcoholvrij: av });
  cocktailLijst = [];
  const blok = (kop, l, uitleg) => l.length ? `<h2>${kop}<small>${l.length}</small></h2>${uitleg ? `<div class="muted small">${uitleg}</div>` : ''}` + l.map(x => { cocktailLijst.push(x); const i = cocktailLijst.length - 1; return `<div class="rk" data-ck="${i}"><b>${esc(x.c.emoji)} ${esc(x.c.naam)}</b><div class="meta">${esc(x.c.ingr.join(', '))}</div>${x.k.ontbreekt.length ? `<span class="pill2 oranje">Nog nodig: ${esc(x.k.ontbreekt.join(', '))}</span>` : x.k.vervangers ? `<span class="pill2 oranje">Met ${esc(x.k.regels.filter(r => r.status === 'vervanger').map(r => r.item.naam + ' i.p.v. ' + r.naam).join(', '))}</span>` : '<span class="pill2 groen">Alles in huis</span>'}</div>`; }).join('') : '';
  let h = `<div class="chips"><button class="chip${av ? ' on' : ''}" type="button" data-av>🧃 Alleen alcoholvrij</button></div>`;
  const drank = V.items.filter(it => it.plek === 'drank' && it.aantal > 0);
  if (!drank.length) h += `<div class="empty"><b>Nog geen drank in de voorraad</b>Zet je flessen in Berging drank (wodka, rum, gin, sap, tonic…), dan stelt de app cocktails voor.</div>`;
  h += blok('🍸 Kan nu', c.kan, '') + blok('🔄 Met een vervanger', c.alternatief, 'Met iets vergelijkbaars uit de voorraad; de smaak is net anders.') + blok('🛒 Nog 1 of 2 dingen nodig', c.bijna, '');
  if (drank.length && !c.kan.length && !c.alternatief.length && !c.bijna.length) h += `<div class="empty"><b>Geen cocktail gevonden</b>Met wat er nu is, kent de app geen cocktail. Een fles wodka, rum of gin met wat sap of tonic opent al veel deuren.</div>`;
  $('#gbody').innerHTML = h;
  const b = $('[data-av]'); if (b) b.onclick = () => { D.set('voorraad-cocktail-av', !av); renderCocktails(); };
}
async function cocktailSheet(x) {
  if (!x) return;
  const r = await sheet(`${esc(x.c.emoji)} ${x.c.naam}`, `<div class="ing">${x.k.regels.map(y => `<div class="ir"><b>${esc(y.naam)}</b><span class="s ${y.status}">${y.status === 'ontbreekt' ? 'Niet in huis' : y.status === 'vervanger' ? 'Vervanger' : 'In huis'}</span>${y.item && V.N(y.item.naam) !== V.N(y.naam) ? `<div class="d">In huis: ${esc(y.item.naam)}${y.tip ? ' · ' + esc(y.tip) : ''}</div>` : ''}</div>`).join('')}</div>
    <div class="card"><b>Zo maak je hem</b><div class="muted" style="margin-top:4px">${esc(x.c.bereiding)}</div></div>
    ${x.c.alcoholvrij ? '' : '<div class="muted small">Geniet met mate. Geen 18, geen alcohol.</div>'}`,
  [{ label: 'Sluiten', value: null, kind: 'q' }].concat(x.k.ontbreekt.length ? [{ label: 'Ontbrekende op de lijst', value: 'lijst' }] : [])).done;
  if (r.value === 'lijst') opDeLijst(x.k.ontbreekt.map(B.cap), x.c.naam);
}
// ================================================================ BOODSCHAPPEN
function lijstItems() {
  const l = lijsten()[0];
  if (!l) return { l: null, items: [] };
  return { l, items: Object.entries(Samen.data.items || {}).map(([id, i]) => Object.assign({ id }, i)).filter(i => i.lijst === l.id) };
}
function boodschappenTelling() {
  const { l, items } = lijstItems();
  const open = items.filter(i => !i.ok && i.status !== 'nietnodig');
  return { lijst: !!l, open: open.length, voorstel: open.filter(i => i.status === 'potentieel').length, bijna: open.filter(i => i.status === 'bijna').length };
}
const naarSamen = (kop, tekst) => `<div class="empty"><b>${kop}</b>${tekst}</div><a class="btn wide" href="../samen/index.html">Naar Samen</a>`;
function boRegel(i) {
  if (i.reden && !i.ok) return `<span>🥫 ${esc(i.reden)}</span>`;
  return i.notitie ? `<span>${esc(i.notitie)}</span>` : '';
}
function boKnoppen(i) {
  if (i.status === 'potentieel' && !i.ok) return `<span class="st2"><button type="button" class="ja" data-st="nodig">Nodig</button><button type="button" data-st="nietnodig" aria-label="Niet nodig">✕</button></span>`;
  return i.status === 'nietnodig' ? `<span class="st2"><button type="button" data-st="nodig">Toch nodig</button></span>` : '';
}
/** Eén regel van de boodschappenlijst: afvinken, en bij een voorstel Nodig of Niet nodig. */
function boRij(i) {
  return `<div class="bi${i.ok ? ' ok' : ''}" data-b="${esc(i.id)}"><span class="box">${i.ok ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><div class="tx"><b>${esc((i.aantal ? i.aantal + ' ' : '') + i.tekst)}${i.status === 'bijna' && !i.ok ? ' <span class="muted">(bijna)</span>' : ''}</b>${boRegel(i)}</div>
    ${boKnoppen(i)}</div>`;
}
function renderBoodschappen() {
  if (!window.Samen || !Samen.cfg) { $('#v-boodschappen').innerHTML = naarSamen('Deel eerst met je huishouden', 'De boodschappenlijst is gedeeld via Samen. Koppel daar met je huisgenoten, dan zien jullie allemaal dezelfde lijst en voorraad.'); return; }
  const { l, items } = lijstItems();
  if (!l) { $('#v-boodschappen').innerHTML = naarSamen('Nog geen boodschappenlijst', 'Maak in Samen een boodschappenlijst; voorstellen uit de voorraad komen er vanzelf op.'); return; }
  $('#v-boodschappen').innerHTML = boodschappenHtml(l, items);
  const add = () => { const v = $('#bo-in').value.trim(); if (!v) return; B.addLines(l.id, v.split(/\n|,(?=\s*\D)/).map(x => x.trim()).filter(Boolean), ''); $('#bo-in').value = ''; };
  $('#bo-go').onclick = add;
  $('#bo-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
}
/** De boodschappenlijst: voorstellen, nodig, bijna, gekocht en niet nodig. */
function boodschappenHtml(l, items) {
  const open = items.filter(i => !i.ok && i.status !== 'nietnodig');
  const pot = open.filter(i => i.status === 'potentieel'), bijna = open.filter(i => i.status === 'bijna'), nodig = open.filter(i => i.status !== 'potentieel' && i.status !== 'bijna');
  const done = items.filter(i => i.ok).sort((a, b) => (b.okOp || 0) - (a.okOp || 0));
  const af = items.filter(i => !i.ok && i.status === 'nietnodig');
  let h = `<div class="kop2" style="--k:#ff7eb6"><span class="e">${esc(l.emoji || '🛒')}</span><div class="grow"><b>${esc(l.naam)}</b><span>${open.length} te halen${pot.length ? ` · ${pot.length} ${pot.length === 1 ? 'voorstel' : 'voorstellen'}` : ''} · gedeeld met het huishouden</span></div><a class="btn q" href="../samen/index.html#l=${esc(l.id)}" style="flex:none">Hele lijst</a></div>
    <div class="zoekbalk" style="position:static;padding:0"><input class="in" id="bo-in" placeholder="Iets op de lijst zetten" style="padding-left:14px" enterkeyhint="done"><button class="btn" type="button" id="bo-go" style="flex:none">${icon('plus')}</button></div>`;
  if (pot.length) h += `<h2>💡 Potentieel<small>voorstel van de voorraad</small></h2><div class="items">${pot.map(boRij).join('')}</div>`;
  h += `<h2>🛒 Nodig<small>${nodig.length}</small></h2>` + (nodig.length ? `<div class="items">${nodig.sort((a, b) => a.tekst.localeCompare(b.tekst, 'nl')).map(boRij).join('')}</div>` : `<div class="muted small">Niets nodig.</div>`);
  if (bijna.length) h += `<h2>⏳ Bijna<small>halen als het in de aanbieding is</small></h2><div class="items">${bijna.map(boRij).join('')}</div>`;
  if (done.length) h += `<h2>🧺 Gekocht<small>${done.length}</small></h2><button class="btn wide" type="button" id="bo-vk">📦 In de voorraad zetten</button><div class="items">${done.slice(0, 30).map(boRij).join('')}</div>`;
  if (af.length) h += `<details><summary class="muted small" style="cursor:pointer;margin-top:8px">Niet nodig (${af.length})</summary><div class="items" style="margin-top:8px">${af.map(boRij).join('')}</div></details>`;
  h += `<div class="legend" style="margin-top:6px"><span>💡 Potentieel: de app stelt het voor</span><span>🛒 Nodig: iemand heeft het nodig</span><span>⏳ Bijna: bijna op</span><span>🧺 Gekocht</span><span>✕ Niet nodig: afgewezen</span></div>`;
  return h;
}
async function boodschapToevoegen() {
  const l = lijsten()[0];
  if (!l) return toast('Maak eerst een boodschappenlijst in Samen.');
  const r = await sheet('Op de boodschappenlijst', `<label class="f">Wat? Eén per regel<textarea class="in" name="t" rows="3" placeholder="2 melk&#10;brood"></textarea></label>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Erop', value: 'ok' }], { focus: true }).done;
  if (r.value === 'ok' && r.form.t.trim()) B.addLines(l.id, r.form.t.split(/\n+/).map(x => x.trim()).filter(Boolean), '');
}
/** Voorstellen uit de voorraad op de boodschappenlijst zetten (vers brood na 4 dagen, onder het minimum).
    Vaste id per voorstel: twee telefoons tegelijk maken nooit een dubbele. Pas als de lijst helemaal binnen is. */
/** Samen is aan en helemaal binnen. */
const samenBinnen = () => window.Samen && Samen.cfg && Samen.status && Samen.status.synced;
const alOpLijst = (items, l, tekst) => Object.values(items).find(i => i.lijst === l.id && !i.ok && i.status !== 'nietnodig' && V.N(i.tekst) === V.N(tekst));
/** Een voorstel dat niet meer geldt: weer op voorraad, of al twee weken afgewezen. */
function voorstelVerlopen(i) {
  if (i.status === 'potentieel' || i.status === 'bijna') return true;   // weer op voorraad
  return i.status === 'nietnodig' && Date.now() - (i.stOp || 0) > 14 * 864e5;
}
function syncLijst() {
  if (!samenBinnen()) return;
  const l = lijsten()[0];
  if (!l) return;
  const items = Samen.data.items || {};
  const ids = voorstellenErop(items, l, V.lijstVoorstellen(V.items, today()));
  for (const [id, i] of Object.entries(items)) {
    if (!i.vk || i.ok) continue;
    if (!ids.has(id) && voorstelVerlopen(i)) Samen.del('items', id);
  }
}
/** De voorstellen die er nog niet op staan op de lijst zetten; geeft de ids van alle voorstellen. */
function voorstellenErop(items, l, want) {
  const ids = new Set();
  for (const v of want) {
    const id = V.voorstelId(v.key); ids.add(id);
    if (items[id]) continue;   // staat er al (of was er al: gekocht, afgewezen)
    if (alOpLijst(items, l, v.tekst)) continue;
    Samen.put('items', id, { lijst: l.id, tekst: v.tekst, aantal: '', cat: B.guessCat(v.tekst), ok: false, door: Samen.cfg.me.id, gemaakt: Date.now(), status: v.status, reden: v.reden, vk: v.key });
  }
  return ids;
}
function zetLijstenOver() {
  if (overgezet || !samenBinnen()) return;
  overgezet = true;
  const items = Samen.data.items || {};
  const nieuw = [], gemerkt = [], namen = [];
  Object.entries(Samen.data.lijsten || {}).forEach(([lid, l]) => {
    const plek2 = V.lijstNaarPlek(l.naam);
    if (plek2 === null) return;
    const its = Object.entries(items).filter(([, i]) => i.lijst === lid && !i.inVoorraad && !i.ok).map(([id, i]) => Object.assign({ id }, i));
    if (!its.length) return;
    const mee = V.uitSamenLijst(its, V.items.concat(nieuw), plek2, today());
    nieuw.push(...mee);
    its.forEach(i => gemerkt.push(i.id));
    namen.push(l.naam);
  });
  if (!gemerkt.length) return;
  gemerkt.forEach(id => Samen.update('items', id, { inVoorraad: today() }));
  if (nieuw.length) {
    V.logboek(nieuw.map(it => ({ a: 'erbij', n: it.naam, x: it.aantal, p: it.plek })));
    V.bewaar(V.items.concat(nieuw));
  }
  toast(overgezetTekst(nieuw, namen), 6000);
}
function overgezetTekst(nieuw, namen) {
  const lijst = namen.map(n => '“' + n + '”').join(' en ');
  return nieuw.length ? `${nieuw.length} ${nieuw.length === 1 ? 'product' : 'producten'} van de lijst ${lijst} staan nu in de voorraad. De oude lijst mag weg.` : `Alles van ${lijst} stond al in de voorraad. De oude lijst mag weg.`;
}
// ================================================================ INZICHT (geschiedenis)
function inzichtSheet() {
  const z = V.inzicht(V.logs, V.items, today());
  const blok = (kop, l, f) => l.length ? `<b>${kop}</b><table class="t">${l.map(f).join('')}</table>` : '';
  sheet('📊 Inzicht', `
    ${!z.events ? '<div class="muted">Nog weinig te zien. Hoe meer je bijhoudt (erbij, op, weggegooid), hoe beter de app voorspelt wat er op raakt.</div>' : ''}
    <div class="som"><div><b>${z.opgemaakt}</b><span>keer opgemaakt (laatste jaar)</span></div><div><b>${z.weggegooid}</b><span>keer weggegooid</span></div></div>
    ${blok('🔮 Raakt waarschijnlijk binnenkort op', z.binnenkort, p => `<tr><td>${esc(p.naam)}</td><td>meestal elke ${p.interval} dagen · ${esc(D.date.rel(V.dagenTot(p.volgende, today())))}</td></tr>`)}
    ${z.binnenkort.length ? `<button class="btn q" type="button" data-z="lijst">🛒 Deze op de lijst als “bijna”</button>` : ''}
    ${blok('🔁 Vaak op', z.vaakOp, p => `<tr><td>${esc(p.naam)}</td><td>${p.op}× op</td></tr>`)}
    ${blok('🗑️ Vaak vergeten (weggegooid)', z.vergeten, p => `<tr><td>${esc(p.naam)}</td><td>${p.weg}× weggegooid</td></tr>`)}
    ${blok('🛒 Koop je steeds opnieuw', z.vast, p => `<tr><td>${esc(p.naam)}</td><td>${p.keer}× gekocht${p.interval ? ', elke ± ' + p.interval + ' d' : ''}</td></tr>`)}
    ${blok('🕸️ Zelden gebruikt', z.zelden, x => `<tr><td>${esc(x.item.naam)}</td><td>${x.dagen} dagen niets mee gedaan</td></tr>`)}`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]).el.addEventListener('click', async e => {
    if (!e.target.closest('[data-z]')) return;
    const l = lijsten()[0]; if (!l) return toast('Maak eerst een boodschappenlijst in Samen.');
    z.binnenkort.forEach(p => { const id = V.voorstelId('voorspel:' + V.N(p.naam) + ':' + p.volgende); if (!Samen.data.items[id]) Samen.put('items', id, { lijst: l.id, tekst: p.naam, aantal: '', cat: B.guessCat(p.naam), ok: false, door: Samen.cfg.me.id, gemaakt: Date.now(), status: 'bijna', reden: 'Raakt meestal rond deze tijd op' }); });
    toast('Staat onderaan de lijst bij “bijna”.');
  });
}
// ================================================================ HUISHOUDEN EN INSTELLINGEN
async function instellingen() {
  const stand = V.inst.opLijst || 'vragen', bron = window.W2AI ? W2AI.bron() : '';
  const lid = leden();
  const s = sheet('Huishouden en instellingen', `
    <b>👥 Huishouden</b>
    <div class="muted small">${huishoudenTekst(lid)}</div>
    <a class="btn q" href="../samen/index.html">${samenAan() ? 'Huisgenoten uitnodigen of beheren' : 'Samen instellen'}</a>
    <b style="margin-top:8px">Claude (foto's, inspreken en gerechten)</b>
    <div class="muted small">${CLAUDE_BRON.get(bron) || 'Staat uit op deze telefoon.'}</div>
    <button class="btn q" type="button" data-x="claude">${bron ? 'Claude instellen' : 'Claude aanzetten'}</button>
    <b style="margin-top:8px">Als iets op is</b>
    <select class="in" name="opLijst">${OP_LIJST.map(([v, t]) => `<option value="${v}"${stand === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <div class="muted small">Geldt voor iedereen met wie je de voorraad deelt.</div>
    <b style="margin-top:8px">Over de datums</b>
    <div class="muted small"><b>THT</b> (ten minste houdbaar tot): na de datum vaak nog goed, kijk, ruik en proef. <b>TGT</b> (te gebruiken tot): na de datum niet meer eten. Het advies na openen komt uit de Bewaarwijzer van het Voedingscentrum; is de datum op de verpakking eerder, dan blijft die gelden. Herinneringen (2 maanden vriezer, half jaar niet gebruikt) zijn geheugensteuntjes, geen garantie dat iets nog goed is.</div>
    <button class="btn q" type="button" data-x="grijs">Alles wat op is weghalen (${V.items.filter(it => !(it.aantal > 0)).length})</button>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]);
  s.el.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) s.close(x.dataset.x); });
  const r = await s.done;
  if (r.value === 'claude') { await V.ai.instellen(); return render(); }
  if (r.value === 'grijs') return grijsWeg();
  if (r.value !== 'ok') return;
  if (r.form.opLijst !== stand) V.bewaar(null, Object.assign({}, V.inst, { opLijst: r.form.opLijst }));
  render();
}
const samenAan = () => window.Samen && Samen.cfg;
function huishoudenTekst(lid) {
  if (!samenAan()) return 'De voorraad staat nu alleen op deze telefoon. Koppel in Samen met je huisgenoten om één gedeelde voorraad te hebben.';
  return lid.length > 1 ? `Jullie delen één voorraad: ${esc(lid.map(m => m.naam).join(', '))}. Wat de een toevoegt, aanpast of afvinkt, ziet de ander meteen.` : 'Je deelt via Samen, maar er is nog niemand gekoppeld. Nodig je huisgenoten uit in Samen.';
}
const CLAUDE_BRON = new Map([['code', 'Aan, via de code van Wouter.'], ['sleutel', 'Aan, met je eigen API-sleutel.']]);
const OP_LIJST = [['vragen', 'Vragen of het op de boodschappenlijst moet'], ['altijd', 'Altijd meteen op de boodschappenlijst'], ['nooit', 'Niets doen (behalve bij "vast in huis")']];
async function grijsWeg() {
  if (await bevestig('Alle grijze (opgemaakte) producten weghalen? Vaste producten blijven bewaard als “vast in huis”.', 'Weghalen')) V.bewaar(V.items.filter(it => it.aantal > 0));
}
