// voorraad: wat je met een product doet (het actieblad, openen, uit de vriezer eten). Uit pagina.js; wordt ervóór geladen.
/* global $, V, WEEKMENU, aantalTekst, bijnaOpLijst, claimTekst, emojiVan, esc, formulier, isOp, maakGerecht, naGeopend, naar, nice,
   opDeLijst, sheet, subVan, toast, today -- namen uit de andere scripts van deze pagina */
/* exported actieSheet -- gebruikt door pagina.js */
// ---------------------------------------------------------------- wat je met een product doet
async function actieSheet(it) {
  if (!it) return;
  const t = V.toestand(it, today()), s = subVan(it), p = V.PLEK[it.plek];
  const eten = it.plek !== 'overig';
  const { info } = actieInfo({ it, p, s });
  const { k } = actieKnoppen({ eten, it, t });
  const sh = sheet(`${emojiVan(it)} ${it.naam}`, `
    <div class="pill2 ${t.kleur === 'groen' ? 'groen' : t.kleur === 'oranje' ? 'oranje' : t.kleur === 'rood' ? 'rood' : 'grijs'}">${esc(t.tekst)}</div>
    ${t.soort === 'over' ? `<div class="notice small">${t.tgt ? '<b>Te gebruiken tot (TGT) is voorbij.</b> Na deze datum is het niet meer veilig: niet meer eten.' : '<b>Ten minste houdbaar tot (THT) is voorbij.</b> Vaak nog goed: kijk, ruik en proef. Twijfel je, gooi het dan weg.'}</div>` : ''}
    ${t.soort === 'vriezer' ? `<div class="muted small">Ligt al ${esc(t.tekst.replace(/^Al /, '').replace(/ ingevroren$/, ''))} in de vriezer. Dit is een herinnering om het op te maken, geen garantie dat het nog goed of juist niet meer goed is.</div>` : ''}
    ${t.soort === 'lang' ? `<div class="muted small">Hier is een half jaar niets mee gedaan. Dat betekent niet dat het over de datum is${it.tht ? ' (de datum is ' + esc(nice(it.tht, true)) + ')' : ''}.</div>` : ''}
    <div class="info">${info.map(([a, b]) => `<div><span>${esc(a)}</span><span>${esc(String(b))}</span></div>`).join('')}</div>
    <div class="acties">${k.map(([a, l, kind, breed]) => `<button class="btn ${kind}${breed ? ' wide2' : ''}" type="button" data-x="${a}">${l}</button>`).join('')}</div>`, []);
  sh.el.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) sh.close(x.dataset.x); });
  const r = await sh.done;
  const a = r.value;
  return voorraadActie(it, a);
}
/** Actieblad: de regels met gegevens van het product. */
function actieInfo({ it, p, s }) {
  const info = [
    ['Plek', `${esc(p.emoji)} ${p.naam}${s ? ' · ' + s.naam : ''}`], ['Aantal', aantalTekst(it)],
    ...invoerRegels(it), ...datumRegels(it), soortRegel(it),
    +it.min > 0 ? ['Minimum', it.min] : null, it.gebruikt && it.plek === 'kast' ? ['Laatst gebruikt', nice(it.gebruikt, true)] : null,
    it.notitie ? ['Notitie', it.notitie] : null,
    claimTekst(it) ? ['Gepakt voor', claimTekst(it)] : null
  ].filter(Boolean);
  return { info };
}
/** Actieblad: invoer- of invriesdatum, en in de vriezer de herinnering. */
function invoerRegels(it) {
  if (it.plek !== 'vriezer') return [['Invoerdatum', nice(it.in, true)]];
  return [[it.zelf ? 'Bereid op' : 'Ingevroren op', nice(it.in, true)], it.aantal > 0 ? ['Herinnering', nice(V.vriesHerinner(it), true)] : null];
}
const thtLabel = it => (it.open ? 'Opmaken vóór' : V.datumSoort(it) === 'tgt' ? 'Te gebruiken tot (TGT)' : 'Ten minste houdbaar tot (THT)');
/** Actieblad: geopend, houdbaar tot, en de datum van de dichte verpakking. */
function datumRegels(it) {
  return [
    it.open ? ['Geopend op', nice(it.open)] : null,
    it.tht ? [thtLabel(it), nice(it.tht, true)] : null,
    it.thtDicht && it.thtDicht !== it.tht ? ['Datum dichte verpakking', nice(it.thtDicht, true)] : null
  ];
}
function soortRegel(it) {
  const s = V.soortVanItem(it);
  return s ? ['Soort', V.SOORT[s].emoji + ' ' + V.SOORT[s].naam] : null;
}
/** Actieblad: de eerste knoppen bij een product dat aandacht vraagt ([actie, label, soort, breed]). */
const TOESTAND_KNOPPEN = new Map([
  ['vriezer', [['eten', '🍽️ Eten', ''], ['weggooi', '🗑️ Weggooien', 'q'], ['verleng', '⏳ Nog 2 maanden', 'q', 1]]],
  ['lang', [['gebruik', '🍽️ Ik ga het gebruiken', ''], ['weggooi', '🗑️ Weggooien', 'q'], ['reset', '📅 Datum resetten', 'q', 1]]]
]);
function toestandKnoppen(t) {
  if (t.soort === 'over') return t.tgt ? [['weggooi', '🗑️ Weggooien', ''], ['opweg', '✔️ Was al op', 'q']] : [['nagekeken', '👃 Nagekeken, nog goed', ''], ['weggooi', '🗑️ Weggooien', 'q']];
  return TOESTAND_KNOPPEN.get(t.soort) || [];
}
const overTgt = t => t.soort === 'over' && t.tgt;
const OPEN_PLEK = ['koelkast', 'kast'];
const magRecept = (eten, it, t) => eten && it.plek !== 'drank' && ['vandaag', 'morgen', 'bijna', 'over', 'nagekeken', 'ok'].includes(t.soort) && !overTgt(t);
const magVriezen = (eten, it, t) => OPEN_PLEK.includes(it.plek) && eten && !overTgt(t) && it.sub !== 'kruiden';
/** Actieblad: recept zoeken, openen en invriezen. */
function bewaarKnoppen(eten, it, t) {
  const k = [];
  if (magRecept(eten, it, t)) k.push(['recept', '🍳 Recept zoeken', t.prio <= 2 ? '' : 'q']);
  if (!it.open && OPEN_PLEK.includes(it.plek)) k.push(['open', '🥫 Geopend', 'q']);
  if (magVriezen(eten, it, t)) k.push(['vries', '🧊 Invriezen', 'q']);
  return k;
}
/** Actieblad: op, bijna op en weggooien. */
function opKnoppen(t) {
  const k = [];
  // Op: "Op en weg" (niet opnieuw halen) of "Op, opnieuw halen" (meteen op de boodschappenlijst). Weggooien blijft apart: dat telt in Inzicht.
  if (!['vriezer', 'lang'].includes(t.soort) && !(t.soort === 'over')) k.push(['opweg', '✔️ Op en weg', 'q'], ['opnieuw', '🔁 Op, opnieuw halen', 'q']);
  if (t.soort !== 'vriezer') k.push(['bijnaop', '📉 Bijna op', 'q']);
  if (!['vriezer', 'lang', 'over'].includes(t.soort)) k.push(['weggooi', '🗑️ Weggooien', 'q']);
  return k;
}
/** Actieblad: welke knoppen er bij dit product horen ([actie, label, soort, breed]). */
function actieKnoppen({ eten, it, t }) {
  const k = it.aantal > 0 ? toestandKnoppen(t).concat(bewaarKnoppen(eten, it, t), opKnoppen(t))
    : [['plus', '+ Weer in huis', ''], ['weghalen', '✕ Helemaal weghalen', 'q']];
  if (V.claimVan(it, today())) k.push(['ontclaim', '🔓 Niet meer gepakt', 'q']);
  k.push(['lijst', '🛒 Op de lijst', 'q'], ['bewerk', '✏️ Bewerken', 'q']);
  return { k };
}
/** Wat er gebeurt na een keuze in het actieblad van een product. */
const VOORRAAD_ACTIES = new Map([
  ['bewerk', it => formulier(it)],
  ['ontclaim', it => { V.ontclaim({ id: it.id }); return toast(it.naam + ' is weer vrij voor iedereen.'); }],
  ['lijst', it => opDeLijst([it.naam])],
  ['plus', it => { V.tel(it.id, 1); return toast(it.naam + ' is weer in huis.'); }],
  ['weghalen', it => { V.weg(it.id); return toast(it.naam + ' is weggehaald.'); }],
  ['weggooi', it => { V.weg(it.id, true); return toast(`${it.naam} is weggegooid. Dat telt mee in Inzicht (vergeten producten).`, 3500); }],
  ['opweg', it => { V.tel(it.id, -(it.aantal || 1)); return toast(`${it.naam} is op.`); }],
  ['opnieuw', it => { V.tel(it.id, -(it.aantal || 1)); return opDeLijst([it.naam]); }],
  ['bijnaop', it => bijnaOpLijst(it)],
  ['nagekeken', it => { V.pas(it.id, { nagekeken: today() }); return toast('Genoteerd. Over een week vraagt de app het opnieuw.'); }],
  ['verleng', it => { V.pas(it.id, { herinner: V.plusMaanden(today(), V.VRIES_MAANDEN) }); return toast('Volgende herinnering over 2 maanden.'); }],
  ['gebruik', it => { V.pas(it.id, { gebruikt: today() }); return toast('Fijn! Het blijft in de voorraad tot het op is.'); }],
  ['reset', it => resetDatum(it)],
  ['recept', it => naar('gerechten', { gtab: 'voorstel', met: it.id })],
  ['open', it => openSheet(it)],
  ['vries', it => { const u = V.vries(it.id); if (u.item) { toast(`${it.naam} ligt in de vriezer (ingevroren ${nice(today())}).`, 3000); } }],
  ['eten', it => eetUitVriezer(it)]
]);
function voorraadActie(it, a) {
  const doe = a && VOORRAAD_ACTIES.get(a);
  if (doe) return doe(it);
}
async function resetDatum(it) {
  const r = await sheet('Datum resetten', `<div class="muted small">Het product is er nog en is bruikbaar. Zet een nieuwe houdbaarheidsdatum (of laat hem leeg).</div>
    <label class="f">Nieuwe houdbaarheidsdatum<input class="in" type="date" name="tht" value="${esc(it.tht || '')}"></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  V.pas(it.id, { tht: r.form.tht || '', gebruikt: today(), nagekeken: '' });
  toast('Datum is bijgewerkt.');
}
async function eetUitVriezer(it) {
  const u = V.tel(it.id, -1);
  const r = await sheet(`🍽️ ${it.naam}`, `<div>${it.aantal > 1 ? 'Eén' : 'Hij'} is uit de vriezer. Wat wil je?</div><div class="muted small">Ontdooi in de koelkast en eet het binnen 24 uur op.</div>`,
    [{ label: 'Klaar', value: null, kind: 'q' }].concat(WEEKMENU ? [{ label: 'Op het weekmenu', value: 'wm', kind: 'q' }] : [], [{ label: 'Gerecht voorstellen', value: 'ger' }])).done;
  if (u.op && r.value !== 'ger') await isOp(u.item);
  if (r.value === 'wm') { location.href = `${WEEKMENU}#plan=${encodeURIComponent('t:' + it.naam + '@' + today())}`; return; }
  if (r.value === 'ger') return naar('gerechten', { gtab: 'maak', met: '' }), setTimeout(() => maakGerecht(it.naam), 50);
}

// ---------------------------------------------------------------- product openen (per stuk, met veilig advies)
async function openSheet(it) {
  const zetKoel = it.plek === 'kast' && V.naOpenenKoel(it.naam);
  const plekNa = zetKoel ? 'koelkast' : it.plek;
  const adv = V.naOpenen(it.naam, plekNa, it.sub);
  const s = sheet('Product geopend', `
    <div class="info"><div><span>Product</span><span>${esc(it.naam)}</span></div><div><span>Datum geopend</span><span>vandaag</span></div>${it.aantal > 1 ? `<div><span>Aantal</span><span>1 van de ${it.aantal} (de rest blijft dicht)</span></div>` : ''}</div>
    ${openAdvies(adv, it)}
    ${zetKoel ? `<label class="toggle"><input type="checkbox" name="koel" checked> Na openen in de koelkast zetten</label>` : ''}
    <div id="zelf" hidden><label class="f">Zelf aantal dagen<input class="in" type="number" inputmode="numeric" min="0" max="60" name="dagen" value="${adv ? adv.dagen : ''}"></label>
      <div class="muted small" id="zelf-w"></div></div>
    <div class="muted small">Een herinnering is geen garantie: twijfel je, kijk, ruik en proef. Bij vlees en vis: bij twijfel weggooien.</div>`,
  [{ label: 'Zelf aanpassen', value: 'zelf', kind: 'q' }, { label: adv ? 'Accepteren' : 'Geopend', value: 'ok' }]);
  let zelf = false;
  s.el.addEventListener('input', e => zelfWaarschuw(e, adv, s));
  // Eerste tik op "Zelf aanpassen" toont het veld; daarna bewaart hij.
  s.el.addEventListener('click', e => {
    const b = e.target.closest('.btns > [data-i="0"]');
    if (b && !zelf) { e.stopImmediatePropagation(); zelf = true; $('#zelf', s.el).hidden = false; b.textContent = 'Bewaren'; $('[name=dagen]', s.el).focus(); }
  }, true);
  const r = await s.done;
  if (!r.value) return;
  const naar2 = zetKoel && r.form.koel ? 'koelkast' : '';
  naGeopend(V.open(it.id, openDagen(r, adv), naar2), naar2);
}
/** Openen: het advies van het Voedingscentrum (of: maakt niet uit). */
function openAdvies(adv, it) {
  const dichtt = it.tht || '';
  if (!adv) return `<div class="muted">Openen maakt voor dit product weinig uit: bewaar het droog en goed afgesloten. De datum op de verpakking blijft gelden.</div>`;
  return `<div class="voorstel"><span>Voorstel resterende houdbaarheid</span><b>${adv.dagen === 0 ? 'vandaag' : adv.dagen + ' ' + (adv.dagen === 1 ? 'dag' : 'dagen')}</b><span>${adv.algemeen ? 'Algemeen voorzichtig advies voor een gekoeld product. Staat er “na openen … dagen houdbaar” op de verpakking? Volg dat.' : 'Gebaseerd op het bewaaradvies van het Voedingscentrum voor ' + esc(adv.wat) + ' (in de koelkast op 4 °C).'}</span></div>
      ${dichtt && dichtt < V.plusDagen(today(), adv.dagen) ? `<div class="notice small">De datum op de verpakking (${esc(nice(dichtt, true))}) is eerder. Die blijft leidend.</div>` : ''}`;
}
function zelfWaarschuw(e, adv, s) {
  if (e.target.name !== 'dagen' || !adv) return;
  const n = +e.target.value;
  $('#zelf-w', s.el).textContent = n > adv.dagen ? `Let op: langer dan het advies (${adv.dagen} ${adv.dagen === 1 ? 'dag' : 'dagen'}). Jij beslist, maar de datum op de verpakking blijft het maximum.` : '';
}
/** Openen: het aantal dagen (advies, of zelf ingevuld tussen 0 en 60). */
function openDagen(r, adv) {
  const zelf = r.value === 'zelf' && r.form.dagen !== '' && r.form.dagen != null;
  if (zelf) return Math.max(0, Math.min(60, parseInt(r.form.dagen, 10) || 0));
  return adv ? adv.dagen : null;
}
