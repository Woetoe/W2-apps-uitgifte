// weekmenu: samen met de Voorraadkast (pakken, afboeken, op de lijst). Uit pagina.js; wordt ervóór geladen.
/* global $, B, D, VINKJE, data, esc, offset, optVan, recOf, render, save, sheet, stilFout, toast, today -- namen uit pagina.js */
/* exported afboeken, pakken, renderKook */
const bevestig = UI.confirm;
// ---------------------------------------------------------------- voorraadkast: afboeken wat je kookte
/** Ingrediënten van het gerecht van dag d (met hoeveelheden als het recept in Recepten staat). */
function ingrVan(d) {
  const m = data.dagen[d], o = optVan(m);
  if (!o) return [];
  const r = o.rid && recOf(o.rid);
  if (r) return (r.ingr || []).map(x => B.parseQty(B.fromRecipe(x)).tekst).filter(Boolean);
  return (o.ingr || []).slice();
}
function renderKook() {
  const el = $('#kook'), V = window.Voorraad;
  const t = V && V.items.length ? V.teAfboeken(data.dagen, today(), new Date().getHours()) : [];
  el.hidden = !t.length || offset !== 0;
  if (el.hidden) return;
  const d = t[t.length - 1], o = optVan(data.dagen[d]), n = D.date.days(d);
  el.innerHTML = `<span style="font-size:26px">🍳</span><div class="grow"><b>${n === 0 ? 'Vanavond' : n === -1 ? 'Gisteren' : esc(D.date.nice(d, { weekday: 'long' }))}: ${esc(o ? o.titel : 'gekookt')}</b><span class="muted small">Gekookt? Haal uit de voorraadkast wat je gebruikte.</span></div>
    <button class="btn q" type="button" data-afb="${d}" style="flex:none">Afboeken</button>`;
}

// ---------------------------------------------------------------- voorraadkast: ingrediënten pakken voor een gerecht (F3)
/* Wat je aanvinkt krijgt in de Voorraadkast een slotje met jouw naam en het gerecht; bij de ander telt het dan niet
   meer mee voor Gerechten en de voorstellen. Bij afboeken gaat het eraf, en twee dagen na de dag vervalt het vanzelf. */
async function pakken(d) {
  const V = window.Voorraad, m = data.dagen[d], o = optVan(m);
  if (!V || !m || !o) return;
  V.herlaad();
  const ik = V.ik(), vd = today();
  const voorstel = V.afboekVoorstel(V.items.filter(it => it.aantal > 0), ingrVan(d).concat([o.titel]));
  const titel = `🧺 ${o.titel}`;
  if (!voorstel.length) {
    await sheet(titel, nietsInHuis(o), [{ label: 'OK', value: null }]).done;
    return;
  }
  const vanMij = it => { const c = V.claimVan(it, vd); return c && (c.door || '') === ik.door && c.gerecht === o.titel && c.dag === d; };
  const aan = new Set(voorstel.filter(x => vanMij(x.item) || (!V.claimVan(x.item, vd) && x.aan)).map(x => x.item.id));
  const over = new Set();   // van een ander, maar toch aangetikt: overnemen
  const tel = Object.fromEntries(voorstel.map(x => [x.item.id, vanMij(x.item) ? x.item.claim.aantal || 1 : 1]));
  const rij = x => {
    const c = V.claimVan(x.item, vd), on = aan.has(x.item.id);
    const wie = c && !vanMij(x.item) ? claimTekst(c, ik, on) : '';
    return `<div class="check pick${on ? ' on' : ''}" data-v="${esc(x.item.id)}"><span class="box">${on ? VINKJE() : ''}</span>
    <span class="t">${esc(x.item.naam)} <span class="muted small">(${x.item.aantal} in huis)</span>${wie ? `<br><span class="small" style="color:#ffb347">${wie}</span>` : ''}</span>
    ${PLUSMIN(tel[x.item.id])}</div>`;
  };
  const s = sheet(titel, `<div class="muted small">Vink aan wat je voor ${D.date.days(d) === 0 ? 'vanavond' : esc(D.date.nice(d, { weekday: 'long' }))} gebruikt. In de Voorraadkast krijgt het een slotje met je naam, zodat ${ik.door ? 'de rest van je huishouden' : 'iedereen'} ziet dat het al bestemd is. Bij Afboeken gaat het eraf.</div>
    <div class="card ing" id="pak">${voorstel.map(rij).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Pakken', value: 'ok' }]);
  s.el.addEventListener('click', e => {
    const row = e.target.closest('[data-v]'); if (!row) return;
    const id = row.dataset.v, x = voorstel.find(v => v.item.id === id), dt = e.target.closest('[data-dt]');
    const ander = V.claimVan(x.item, vd) && !vanMij(x.item);
    if (dt) { tel[id] = Math.max(1, Math.min(x.item.aantal, tel[id] + +dt.dataset.dt)); aan.add(id); if (ander) over.add(id); }
    else if (aan.has(id)) { aan.delete(id); over.delete(id); }
    else { aan.add(id); if (ander) over.add(id); }
    row.outerHTML = rij(x);
  });
  const r = await s.done;
  if (r.value === 'ok') pakKlaar(V, o, d, { aan, over, tel });
}
/** Er staat niets uit dit recept in de voorraadkast. */
const nietsInHuis = o => `<div>Er staat niets uit dit recept in de voorraadkast${o.rid && recOf(o.rid) ? '' : ' (van dit recept kent de app alleen de hoofdingrediënten)'}.</div>`;
/** − aantal + */
const PLUSMIN = n => `<span class="n" style="display:flex;align-items:center;gap:6px"><button class="btn q" style="min-height:34px;padding:0 10px" type="button" data-dt="-1">−</button><b>${n}</b><button class="btn q" style="min-height:34px;padding:0 10px" type="button" data-dt="1">+</button></span>`;
/** "🔒 Wouter: Lasagne" bij iets dat een ander al voor een gerecht pakte. */
const claimTekst = (c, ik, on) => `🔒 ${esc((c.door || '') === ik.door ? 'Jij' : c.naam || 'Iemand')}: ${esc(c.gerecht || 'een gerecht')}${on ? ' (je neemt het over)' : ''}`;
/** Eerst mijn oude claims voor dit gerecht weg, dan opnieuw wat aan staat (van een ander: overnemen). */
function pakKlaar(V, o, d, { aan, over, tel }) {
  V.ontclaim({ gerecht: o.titel, dag: d });
  const ids = [...aan];
  const g = V.claim(ids.filter(id => !over.has(id)), { gerecht: o.titel, dag: d, aantal: tel });
  const g2 = over.size ? V.claim([...over], { gerecht: o.titel, dag: d, aantal: tel, overnemen: true }) : { gepakt: [] };
  const n = g.gepakt.length + g2.gepakt.length;
  toast(n ? `${n} ${n === 1 ? 'ding' : 'dingen'} gepakt voor ${o.titel}.` : 'Niets gepakt.', 3000);
}
async function afboeken(d) {
  const V = window.Voorraad, m = data.dagen[d], o = optVan(m);
  if (!V || !m || !o) return;
  V.herlaad();
  const voorstel = V.afboekVoorstel(V.items, ingrVan(d).concat([o.titel]));
  const klaar = waarde => { m.afgeboekt = waarde; save(); render(); };
  const titel = `🍳 ${o.titel}`;
  if (!voorstel.length) {
    const r = await sheet(titel, nietsInHuis(o), [{ label: 'Later', value: null, kind: 'q' }, { label: 'OK, klaar', value: 'ok' }]).done;
    if (r.value === 'ok') klaar(true);
    return;
  }
  const mijnClaim = it => { const c = V.claimVan(it, today()); return c && (c.door || '') === V.ik().door && c.gerecht === o.titel && c.dag === d ? c : null; };
  const aan = new Set(voorstel.filter(x => x.aan || mijnClaim(x.item)).map(x => x.item.id));
  const tel = Object.fromEntries(voorstel.map(x => [x.item.id, mijnClaim(x.item) ? Math.min(x.item.aantal, mijnClaim(x.item).aantal || 1) : 1]));
  const rij = x => `<div class="check pick${aan.has(x.item.id) ? ' on' : ''}" data-v="${esc(x.item.id)}"><span class="box">${aan.has(x.item.id) ? VINKJE() : ''}</span>
    <span class="t">${esc(x.item.naam)} <span class="muted small">(${x.item.aantal} in huis${x.item.aantal - tel[x.item.id] <= 0 && aan.has(x.item.id) ? ', dan op' : ''})</span></span>
    ${PLUSMIN(tel[x.item.id])}</div>`;
  const s = sheet(titel, `<div class="muted small">Wat ${D.date.days(d) === 0 ? 'vanavond' : D.date.nice(d, { weekday: 'long' })} uit de voorraadkast ging. Aangevinkt gaat eraf (− en + voor hoeveel). Olie, kruiden en sauzen staan uit: die zijn meestal niet in één keer op.</div>
    <div class="card ing" id="afb">${voorstel.map(rij).join('')}</div>`,
  [{ label: 'Niet gekookt', value: 'nee', kind: 'q' }, { label: 'Afboeken', value: 'ok' }]);
  s.el.addEventListener('click', e => {
    const row = e.target.closest('[data-v]'); if (!row) return;
    const id = row.dataset.v, x = voorstel.find(v => v.item.id === id), dt = e.target.closest('[data-dt]');
    if (dt) { tel[id] = Math.max(1, Math.min(x.item.aantal, tel[id] + +dt.dataset.dt)); aan.add(id); }
    else aan.has(id) ? aan.delete(id) : aan.add(id);
    row.outerHTML = rij(x);
  });
  const r = await s.done;
  if (r.value === 'nee') return klaar('nee');
  if (r.value === 'ok') afboekKlaar(V, o, d, voorstel.filter(x => aan.has(x.item.id)), tel, klaar);
}
/** Wat aan staat eraf; wat daardoor op is, kan op de boodschappenlijst. */
function afboekKlaar(V, o, d, gekozen, tel, klaar) {
  const op = [];
  gekozen.forEach(x => { const u = V.tel(x.item.id, -tel[x.item.id]); if (u.op) op.push(u.item); });
  V.ontclaim({ gerecht: o.titel, dag: d });
  klaar(true);
  toast(`${gekozen.length} ${gekozen.length === 1 ? 'ding' : 'dingen'} uit de voorraadkast.${op.length ? ' Op: ' + op.map(i => i.naam).join(', ') + '.' : ''}`, 3500);
  if (op.length) opDeLijst(op);
}
/** Wat op is: op de boodschappenlijst (vast in huis en "altijd" meteen, anders vragen; "nooit" niet). */
async function opDeLijst(op) {
  const V = window.Voorraad, stand = V.inst.opLijst || 'vragen', vast = new Set(V.inst.vast || []);
  const lists = B.lists();
  if (!lists.length) return;
  const meteen = op.filter(i => i.vast || vast.has(V.N(i.naam)) || stand === 'altijd');
  const vraag = stand === 'vragen' ? op.filter(i => !meteen.includes(i)) : [];
  const zet = meteen.concat(await ookErop(vraag));
  if (!zet.length) return;
  try { await Samen.start(); } catch (e) { stilFout(e, 'verbinding'); }
  const out = B.addLines(lists[0].id, zet.map(i => i.naam), 'Voorraadkast');
  if (out.added) toast(`${zet.map(i => i.naam).join(', ')} op ${lists[0].naam}.`, 3000);
}

/** Vragen of wat op is ook op de lijst moet; geeft wat erop mag. */
async function ookErop(vraag) {
  if (!vraag.length) return [];
  const ok = await bevestig(`<b>${vraag.map(i => esc(i.naam)).join(', ')}</b> ${vraag.length === 1 ? 'is' : 'zijn'} op. Op de boodschappenlijst zetten?`, 'Op de lijst');
  return ok ? vraag : [];
}
