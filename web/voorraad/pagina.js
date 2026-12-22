// voorraad: het script van de pagina (stond eerder in index.html).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global actieSheet, boodschapToevoegen, boodschappenTelling, cocktailSheet, fotoKiezen, inspreken, instellingen,
   inzichtSheet, lijstItems, receptKlik, renderBoodschappen, renderGerechten, renderOp,
   renderZoek, streepjescode, syncLijst, toonRecept, zetLijstenOver -- namen uit de andere scripts van deze pagina */
/* exported bijnaOpLijst, huidig, naGeopend, overgezet, pool, poolLaden, rsheet, sig -- gebruikt door de andere scripts van deze pagina */
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, V = Voorraad, B = Boodschappen, G = Gerecht;
$('#back').innerHTML = icon('back');
$('#inst').innerHTML = icon('gear');
$('#fab').innerHTML = icon('plus');
D.recent('voorraad');

const today = () => V.vandaag();
// Het Weekmenu zit alleen in de Android-app (niet in de webversie op iPhone/laptop): daar geen verwijzing naar.
const WEEKMENU = W2.inApp ? ['..', 'weekmenu', 'index.html'].join('/') : '';
let tab = D.get('voorraad-tab', 'home');
let plek = D.get('voorraad-plek', 'koelkast'); if (!V.PLEK[plek]) plek = 'koelkast';
let sub = '', q = '', gtab = 'voorstel', metId = '', flits = '';

// ---------------------------------------------------------------- hulpjes
const nice = (iso, jaar) => iso ? D.date.nice(iso, { day: 'numeric', month: 'short', year: jaar ? 'numeric' : undefined }) : '';
const KLEUR = { groen: 'var(--groen)', oranje: 'var(--oranje)', rood: 'var(--rood)', grijs: 'var(--grijs)' };
const subVan = it => V.subVan(it);
const emojiVan = it => it.cat === 'bier' ? '🍺' : (subVan(it) || {}).emoji || V.CAT_EMOJI[it.cat] || '📦';
const aantalTekst = it => {
  const h = it.hoeveelheid ? ' × ' + it.hoeveelheid : '';
  return it.aantal + (it.plek === 'drank' ? (it.cat === 'bier' ? ' flesjes' : it.aantal === 1 ? ' fles' : ' flessen') : it.aantal === 1 ? ' stuk' : ' stuks') + h;
};
const leden = () => window.Samen && Samen.cfg && Samen.data ? Object.values(Samen.data.leden || {}) : [];
/** Bier herkennen (naam → stijl en smaakprofiel uit Bierkeuze). */
function bierInfo(naam) {
  if (!window.BierScore || !window.BierData) return null;
  const g = BierScore.bierUitRegel(naam, BierData.BIEREN, BierData.STIJLEN);
  return g ? { stijl: g.stijl, bierId: g.bierId || '', profiel: g.profiel } : null;
}
/** Onbekend bier: de stijl die Claude erbij gaf (met het alcoholpercentage van het etiket). */
const claudeStijl = p => p.bierstijl && window.BierData && BierData.STIJL[p.bierstijl];
function bierVanClaude(p) {
  const prof = JSON.parse(JSON.stringify(BierData.STIJL[p.bierstijl].p));
  if (p.alcohol != null) prof.abv = p.alcohol;
  return { stijl: p.bierstijl, profiel: BierScore.bierP(prof), vanClaude: true };
}
function metBier(p) {
  if (p.cat !== 'bier' || p.bier) return p;
  let b = bierInfo(p.naam);
  if ((!b || !b.bierId) && claudeStijl(p)) b = bierVanClaude(p);
  else if (b && p.alcohol != null && b.profiel) b.profiel.abv = p.alcohol;
  delete p.bierstijl; delete p.alcohol;
  return Object.assign(p, { bier: b || { stijl: '', profiel: null } });
}
function catVan(t) {
  if (/\b(bier|pils|ipa|tripel|dubbel|duvel|heineken|amstel|grolsch|hertog jan|brand|jupiler|leffe|affligem|la chouffe|westmalle|polar|balashi)\b/i.test(t)) return 'bier';
  const c = B.guessCat(t);
  return V.CATS.includes(c) ? c : 'overig';
}
/** Afdeling op de boodschappenlijst bij een plek en subcategorie. */
function catVoor(naam, pl, sb) {
  if (pl === 'drank') return sb === 'bier' ? 'bier' : 'drinken';
  if (pl === 'overig') return sb === 'hygiene' ? 'verzorging' : 'huishouden';
  if (pl === 'vriezer') return 'diepvries';
  const c = catVan(naam);
  if (c !== 'overig' && c !== 'diepvries') return c;
  const s = V.SUB[pl + '/' + sb];
  return s ? s.cat : 'overig';
}
const isVast = naam => (V.inst.vast || []).includes(V.N(naam));
function rememberVast(it) {
  const inst = Object.assign({}, V.inst), v = new Set(inst.vast || []);
  v.add(V.N(it.naam)); inst.vast = [...v].slice(-200);
  V.bewaar(null, inst);
}
function nieuwProduct(p) {
  if (isVast(p.naam)) p.vast = true;
  return metBier(p);
}
function toegevoegd(r) {
  const t = [r.nieuw ? `${r.nieuw} nieuw` : '', r.bij ? `${r.bij} bijgeteld` : ''].filter(Boolean).join(', ');
  toast(t ? 'In de voorraad: ' + t + '.' : 'Niets toegevoegd.');
}
const lijsten = () => B.lists();
async function opDeLijst(namen, bron) {
  const lists = lijsten();
  if (!lists.length) { toast('Er is nog geen boodschappenlijst in Samen. Maak er een in Samen.', 4000); return false; }
  try { await Samen.start(); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
  const out = B.addLines(lists[0].id, namen, bron || 'Voorraadkast');
  toast(out.added ? `${out.added === 1 ? namen[0] + ' staat' : out.added + ' producten staan'} op ${lists[0].naam}.` : 'Stond al op de lijst.');
  return true;
}

/** "Bijna op": op de boodschappenlijst onderaan bij ⏳ Bijna (halen als het uitkomt), niet bij wat nu nodig is. */
async function bijnaOpLijst(it) {
  const lists = lijsten();
  if (!lists.length) { toast('Er is nog geen boodschappenlijst in Samen. Maak er een in Samen.', 4000); return false; }
  try { await Samen.start(); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
  const l = lists[0], n = V.N(it.naam);
  const al = Object.values((Samen.data && Samen.data.items) || {}).some(i => i.lijst === l.id && !i.ok && i.status !== 'nietnodig' && V.N(i.tekst) === n);
  if (al) { toast(`${it.naam} staat al op ${l.naam}.`); return true; }
  Samen.put('items', D.uid(), { lijst: l.id, tekst: it.naam, aantal: '', cat: B.guessCat(it.naam), ok: false, door: Samen.cfg.me.id, gemaakt: Date.now(), status: 'bijna', reden: 'Bijna op' });
  toast(`${it.naam} staat op ${l.naam} bij ⏳ Bijna op.`, 3000);
  return true;
}

/** Keuzes voor de soort: Vanzelf (met wat de app zou kiezen), alle soorten, Geen soort. gekozen = '' | soort-id | '-'. */
const geleerd = naam => { const m = V.inst.soorten || {}, n = V.N(naam || ''); return n && Object.prototype.hasOwnProperty.call(m, n) ? m[n] : ''; };
function soortOpties(naam, gekozen) {
  const auto = V.soortVan(naam || '', {}), a = auto && V.SOORT[auto];
  return `<option value=""${!gekozen ? ' selected' : ''}>Vanzelf${a ? ': ' + a.emoji + ' ' + esc(a.naam) : naam ? ' (geen soort herkend)' : ''}</option>` +
    V.SOORTEN.map(x => `<option value="${esc(x.id)}"${x.id === gekozen ? ' selected' : ''}>${esc(x.emoji)} ${esc(x.naam)}</option>`).join('') +
    `<option value="-"${gekozen === '-' ? ' selected' : ''}>Geen soort</option>`;
}
/** De gekozen soort voor deze naam onthouden voor het hele huishouden (en weer vergeten bij Vanzelf). */
function soortOnthouden(naam, soort) {
  const n = V.N(naam), al = V.inst.soorten || {};
  const nu = Object.prototype.hasOwnProperty.call(al, n) ? al[n] : '';
  if (!n || (soort || '') === nu) return;
  if (soort && soort === V.soortVan(naam, {}) && !nu) return;   // kiest wat de app al vanzelf zou kiezen: niets te leren
  V.bewaar(null, V.soortLeren(V.inst, naam, soort || ''));
}

// ---------------------------------------------------------------- tabbladen
function naar(t, opts) {
  opts = opts || {};
  tab = t; D.set('voorraad-tab', t);
  if (opts.plek) { plek = opts.plek; D.set('voorraad-plek', plek); sub = ''; }
  if (opts.gtab) gtab = opts.gtab;
  if (opts.met !== undefined) metId = opts.met;
  if (q && !opts.houdZoek) { q = ''; $('#zoek').value = ''; }
  render();
  window.scrollTo(0, 0);
}
$('#vt').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) naar(b.dataset.tab, b.dataset.tab === 'gerechten' ? { met: '' } : {}); });
window.UIback = () => { if (q) { q = ''; $('#zoek').value = ''; render(); return true; } if (tab !== 'home') { naar('home'); return true; } return false; };

function render() {
  const zoeken = !!q;
  ['home', 'voorraad', 'gerechten', 'boodschappen'].forEach(t => { $('#v-' + t).hidden = zoeken || t !== tab; });
  $('#v-zoek').hidden = !zoeken;
  $$('#vt [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#titel').textContent = { home: 'Voorraad', voorraad: V.PLEK[plek].naam, gerechten: 'Gerechten', boodschappen: 'Boodschappen' }[tab];
  $('#fab').hidden = tab === 'gerechten' || zoeken;
  const a = V.aandacht(V.items, today()).filter(x => x.t.prio <= 4).length;
  $('#dot-home').hidden = !a || tab === 'home'; $('#dot-home').textContent = a;
  const vs = voorstellenOpLijst().length;
  $('#dot-bo').hidden = !vs; $('#dot-bo').textContent = vs;
  if (zoeken) return renderZoek();
  ({ home: renderHome, voorraad: renderVoorraad, gerechten: renderGerechten, boodschappen: renderBoodschappen })[tab]();
}

// ================================================================ HOME
function groet() { const u = new Date().getHours(); return u < 6 ? 'Goedenacht' : u < 12 ? 'Goedemorgen' : u < 18 ? 'Goedemiddag' : 'Goedenavond'; }
function teKoken() {
  const wm = D.get('weekmenu', null);
  if (!wm || !wm.dagen || !WEEKMENU) return [];
  return V.teAfboeken(wm.dagen, today(), new Date().getHours()).map(d => ({ d, m: wm.dagen[d] }));
}
const MELDING = {
  vandaag: ['Vandaag gebruiken', 'rood', '⏰'], morgen: ['Bijna over datum', 'rood', '⚠️'], over: ['Over de datum', 'rood', '🚫'],
  vriezer: ['Lang in de vriezer', 'blauw', '🧊'], lang: ['Lang in voorraad', 'blauw', '🕸️'], min: ['Bijna op', 'oranje', '📉'], bijna: ['Binnenkort opmaken', 'oranje', '🕒']
};
function meldRij(x) {
  const it = x.item, p = V.PLEK[it.plek];
  return `<div class="mr" data-m="${esc(it.id)}" style="--k:${KLEUR[x.t.kleur]}"><span class="e">${emojiVan(it)}</span><div class="grow"><b>${esc(it.naam)}${it.aantal > 1 ? ` <span class="muted">(${it.aantal})</span>` : ''}</b><span>${esc(p.naam)} · ${esc(x.t.tekst)}</span></div><span class="act">${x.t.prio <= 4 ? 'Actie nodig' : 'Bekijk'}</span></div>`;
}
/** Home: met wie je de voorraad deelt. */
function deelTekst(lid) {
  if (lid.length > 1) return '👥 Gedeelde voorraad met ' + esc(lid.map(m => m.naam).filter(n => n !== (Samen.cfg.me || {}).naam).join(' & '));
  return window.Samen && Samen.cfg ? '👥 Gedeelde voorraad' : '📱 Alleen op deze telefoon';
}
function halloTekst(a) {
  if (a.filter(x => x.t.prio <= 4).length) return 'Dit zijn de producten die vandaag aandacht nodig hebben.';
  return a.length ? 'Niets dringends. Dit komt eraan:' : 'Alles is in orde: niets gaat over de datum.';
}
/** Home: gekookt volgens het Weekmenu? Dan afboeken. */
function homeKoken(t) {
  if (!t.length) return '';
  const x = t[t.length - 1], n = V.dagenTot(x.d, today()), wanneer = n === 0 ? 'Vanavond' : n === -1 ? 'Gisteren' : D.date.nice(x.d, { weekday: 'long' });
  return `<div class="card rust"><span class="e">🍳</span><div style="flex:1"><b>${esc(wanneer)}: ${esc(x.m.titel || x.m.tekst || 'gekookt')}</b><div class="muted small">Gekookt? Boek in het Weekmenu af wat je gebruikte.</div></div><a class="btn q" href="${WEEKMENU}#afboeken" style="flex:none">Afboeken</a></div>`;
}
function meldGroep([s, l]) {
  const [kop, kl, em] = MELDING[s];
  return `<div class="mk ${kl}">${em} ${esc(kop)}</div>` + l.slice(0, s === 'bijna' || s === 'min' ? 4 : 8).map(meldRij).join('') + (l.length > 8 ? `<button class="lnk" type="button" data-naar="voorraad">Nog ${l.length - 8} meer…</button>` : '');
}
const opmaakbaar = x => G.GEWICHT[x.t.soort] && !(x.t.soort === 'over' && x.t.tgt);
/** Home: de meldingen per soort, en "Wat moet er op?" als er iets op moet. */
function homeMeldingen(a, groepen) {
  if (!groepen.length) return '';
  return `<div class="meld">` + groepen.map(meldGroep).join('') + `</div>` +
    (a.some(opmaakbaar) ? `<button class="btn wide" type="button" data-wat>🍲 Wat moet er op? Recepten die dit opmaken</button>` : '');
}
function boTekst(bo) {
  if (!bo.lijst) return 'Nog geen gedeelde boodschappenlijst';
  if (!bo.open) return 'Niets te halen';
  return `${bo.open} ${bo.open === 1 ? 'product' : 'producten'}${bo.voorstel ? `, waaronder ${bo.voorstel} automatische ${bo.voorstel === 1 ? 'voorstel' : 'voorstellen'}` : ''}${bo.bijna ? ` · ${bo.bijna} bijna op` : ''}`;
}
function homeSnel(ok, mic) {
  return `<div class="card"><b>📸 Snel erin</b><div class="muted small" style="margin:4px 0 10px">${ok ? 'Foto van de kassabon, de koelkast of de kast: Claude zet erin wat erop staat.' : 'Typ, scan een streepjescode, of zet Claude aan voor foto’s van de kassabon.'}</div>
    <div class="acties"><button class="btn" type="button" data-f="foto">${icon('camera')}Foto</button>${mic ? `<button class="btn q" type="button" data-f="mic">🎤 Inspreken</button>` : `<button class="btn q" type="button" data-f="snel">⚡ Snel invoeren</button>`}
    <button class="btn q" type="button" data-f="code">▥ Streepjescode</button>${mic ? `<button class="btn q" type="button" data-f="snel">⚡ Snel invoeren</button>` : `<button class="btn q" type="button" data-f="lijst">🧺 Van de lijst</button>`}</div></div>`;
}
/** Home: een tegel per plek, met het aantal dat aandacht nodig heeft. */
function plekTegel(p) {
  const its = V.items.filter(it => it.plek === p.id && it.aantal > 0);
  const r = its.filter(it => V.toestand(it, today()).kleur === 'rood').length, o = its.filter(it => V.toestand(it, today()).kleur === 'oranje').length;
  return `<button class="teg" type="button" data-plek="${esc(p.id)}" style="--k:${esc(p.kleur)}">${r ? `<em>${r}</em>` : o ? `<em class="o">${o}</em>` : ''}<span class="e">${esc(p.emoji)}</span><b>${esc(p.naam)}</b><span>${its.length ? its.length + ' ' + (its.length === 1 ? 'product' : 'producten') : 'Leeg'}</span></button>`;
}
function renderHome() {
  const ok = V.ai.klaar(), mic = !!(W2.spraak && W2.spraak.kan());
  const a = V.aandacht(V.items, today());
  const lid = leden();
  const groepen = ['vandaag', 'morgen', 'over', 'vriezer', 'lang', 'min', 'bijna'].map(s => [s, a.filter(x => x.t.soort === s)]).filter(([, l]) => l.length);
  // Vriezer en "lang" samen onder één kop
  const t = teKoken();
  const bo = boodschappenTelling();
  let h = `<div class="card hello"><div class="hh">🏡 Mijn huishouden <span class="pill">${deelTekst(lid)}</span></div>
    <b class="g">${groet()}!</b><span class="muted">${halloTekst(a)}</span></div>`;
  h += homeKoken(t) + homeMeldingen(a, groepen);
  // Boodschappen
  h += `<div class="card bl" data-naar="boodschappen"><span class="e">🛒</span><div class="grow"><b>Boodschappenlijst</b><div class="muted small">${boTekst(bo)}</div></div><span class="cnt">${bo.open || ''}</span></div>`;
  // Toevoegen
  h += homeSnel(ok, mic);
  // Mijn voorraad
  h += `<h2>Mijn voorraad</h2><div class="tegels">` + V.PLEKKEN.map(plekTegel).join('') + `</div>`;
  h += `<div class="chips" style="margin-top:4px"><button class="chip" type="button" data-inzicht>📊 Inzicht: wat raakt op, wat wordt vergeten</button><button class="chip" type="button" data-cocktail>🍸 Cocktails</button></div>`;
  $('#v-home').innerHTML = h;
}
$('#v-home').addEventListener('click', e => {
  const m = e.target.closest('[data-m]'); if (m) return actieSheet(V.items.find(x => x.id === m.dataset.m));
  const n = e.target.closest('[data-naar]'); if (n) return naar(n.dataset.naar);
  const p = e.target.closest('[data-plek]'); if (p) return naar('voorraad', { plek: p.dataset.plek });
  if (e.target.closest('[data-wat]')) return naar('gerechten', { gtab: 'op', met: '' });
  if (e.target.closest('[data-inzicht]')) return inzichtSheet();
  if (e.target.closest('[data-cocktail]')) return naar('gerechten', { gtab: 'cocktail', met: '' });
  const f = e.target.closest('[data-f]'); if (f) return toevoegen(f.dataset.f);
});

// ================================================================ VOORRAAD (per hoofdcategorie)
/** "Marieke · pasta pesto (wo)" als iemand dit voor een gerecht pakte (Weekmenu), anders ''. */
function claimTekst(it) {
  const c = V.claimVan(it, today());
  if (!c) return '';
  const ik = V.ik().door, wie = (c.door || '') === ik ? 'Jij' : (c.naam || 'Iemand');
  const dag = c.dag === today() ? 'vandaag' : new Date(c.dag + 'T12:00').toLocaleDateString('nl-NL', { weekday: 'short' });
  return `${wie}${c.aantal > 1 ? ' (' + c.aantal + ')' : ''} · ${c.gerecht || 'een gerecht'} (${dag})`;
}
/** Kaart: de regels met datums en minimum. */
function kaartRegels(it) {
  const kv = [];
  if (it.plek === 'vriezer') {
    kv.push([it.zelf ? 'Bereid' : 'Ingevroren', nice(it.in, true)]);
    const hh = V.vriesHerinner(it); if (hh && it.aantal > 0) kv.push(['Herinnering', nice(hh)]);
  } else {
    kv.push(['Invoerdatum', nice(it.in)]);
    if (it.open) kv.push(['Geopend', nice(it.open)]);
    kv.push([it.open ? 'Opmaken vóór' : V.datumSoort(it) === 'tgt' ? 'Te gebruiken tot' : 'Best by date', it.tht ? nice(it.tht, V.dagenTot(it.tht, today()) > 300) : '–']);
  }
  if (+it.min > 0) kv.push(['Minimum', it.min]);
  return kv;
}
function kaartAantal(it) {
  return it.aantal > 0 ? `<div class="n"><button type="button" data-min="${esc(it.id)}" aria-label="Eén minder">−</button><b>${esc(aantalTekst(it))}</b><button type="button" data-plus="${esc(it.id)}" aria-label="Eén meer">+</button></div>`
    : `<div class="n"><button type="button" data-plus="${esc(it.id)}" aria-label="Weer gekocht" style="width:auto;padding:0 10px;font-size:14px;flex:1">+ Weer in huis</button></div><button class="x" type="button" data-weg="${esc(it.id)}" aria-label="Helemaal weghalen">✕</button>`;
}
function kaart(it) {
  const t = V.toestand(it, today()), s = subVan(it);
  const kv = kaartRegels(it);
  return `<div class="pk ${esc(t.kleur)}${flits === it.id ? ' flits' : ''}" data-id="${esc(it.id)}" style="--sk:${s ? s.kleur : 'var(--line)'}">
    <div class="r1"><span class="e">${emojiVan(it)}</span><span class="st">${esc(t.tekst)}</span></div>
    <b class="nm">${esc(it.naam)}${it.vast ? ' 📌' : ''}</b>
    ${it.merk ? `<span class="muted small">${esc(it.merk)}</span>` : ''}
    ${claimTekst(it) ? `<span class="claim small">🔒 ${esc(claimTekst(it))}</span>` : ''}
    ${kv.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><span>${esc(String(v))}</span></div>`).join('')}
    ${kaartAantal(it)}
  </div>`;
}
// Per plek: de knop rechts in de kop, de extra uitleg, en wat er staat als de plek leeg is.
const PLEK_EXTRA = new Map([
  ['vriezer', `<button class="btn q" type="button" data-zelf style="flex:none">🍲 Zelfgemaakt</button>`],
  ['drank', `<button class="btn q" type="button" data-cocktail style="flex:none">🍸 Cocktail</button>`]
]);
const PLEK_UITLEG = new Map([
  ['vriezer', '. Na 2 maanden vraagt de app wat ermee moet.'],
  ['overig', '. Stel een minimum in: onder het minimum komt het vanzelf op de lijst.'],
  ['kast', '. Vers brood 4 dagen; na een half jaar niet gebruikt vraagt de app wat ermee moet.'],
  ['koelkast', '. Markeer wat je opent: de app stelt voor hoe lang het daarna goed blijft.']
]);
const PLEK_LEEG = new Map([
  ['vriezer', 'Zet erin wat je invriest, met de datum. Bij zelfgemaakt eten de dag van bereiden.'],
  ['drank', 'Bier, wijn en sterke drank. Met wat er staat stelt de app cocktails voor.'],
  ['overig', 'Schoonmaakmiddelen, hygiëne en huishouden. Met een minimum weet je wanneer je moet inslaan.']
]);
const LEEG_ANDERS = 'Maak een foto van je kassabon of tik op de + om iets toe te voegen.';
function plekKnop(x) {
  const n = V.items.filter(it => it.plek === x.id && it.aantal > 0).length;
  return `<button class="cat2${x.id === plek ? ' on' : ''}" type="button" data-p="${esc(x.id)}" style="--k:${esc(x.kleur)}">${esc(x.emoji)} ${esc(x.naam)}${n ? ` <span class="n">${n}</span>` : ''}</button>`;
}
function subBalk(subs, alle) {
  return `<div class="subs"><button class="chip${!sub ? ' on' : ''}" type="button" data-s="">Alles</button>` + subs.map(s => `<button class="chip${sub === s.id ? ' on' : ''}" type="button" data-s="${esc(s.id)}">${esc(s.emoji)} ${esc(s.naam)} <span class="muted">${alle.filter(it => it.sub === s.id && it.aantal > 0).length || ''}</span></button>`).join('') + `</div>`;
}
/** Volgorde op een plek: eerst wat aandacht nodig heeft, dan op datum, dan op naam. */
const VOLG = { rood: 0, oranje: 1, groen: 2, grijs: 3 };
const thtOf = it => it.tht || '9';
function opVolgorde(a, b) {
  const ta = V.toestand(a, today()), tb = V.toestand(b, today());
  return VOLG[ta.kleur] - VOLG[tb.kleur] || ta.prio - tb.prio || (thtOf(a) < thtOf(b) ? -1 : thtOf(a) > thtOf(b) ? 1 : a.naam.localeCompare(b.naam, 'nl'));
}
/** De kaarten van een plek, per subcategorie (of alleen de gekozen subcategorie). */
function plekGroepen(alle) {
  const items = alle.filter(it => !sub || it.sub === sub);
  const groepen = (sub ? [V.SUB[plek + '/' + sub]] : V.SUBS[plek]).map(s => [s, items.filter(it => it.sub === s.id)]).filter(([, l]) => l.length);
  return groepen.map(([s, l]) => {
    l.sort(opVolgorde);
    return `<h2 style="color:${esc(s.kleur)}">${esc(s.emoji)} ${esc(s.naam)}<small>${l.filter(it => it.aantal > 0).length}</small></h2><div class="grid">${l.map(kaart).join('')}</div>`;
  }).join('') + `<div class="legend"><span><i style="background:var(--groen)"></i>op voorraad</span><span><i style="background:var(--oranje)"></i>binnenkort gebruiken</span><span><i style="background:var(--rood)"></i>nu aandacht</span><span><i style="background:var(--grijs)"></i>op</span></div>`;
}
/** Net geopend of toegevoegd: die kaart in beeld. */
function flitsInBeeld() {
  if (!flits) return;
  const el = $(`.pk[data-id="${CSS.escape(flits)}"]`); if (el) el.scrollIntoView({ block: 'center' });
  flits = '';
}
/** Na openen: de kaart laten oplichten, en naar de koelkast als het daarheen ging. */
function naGeopend(u, naar2) {
  if (!u.item) return;
  flits = u.item.id; toast(`Geopend${u.item.tht ? ': opmaken vóór ' + nice(u.item.tht) : ''}.`, 3000);
  if (tab === 'voorraad' && naar2) { plek = naar2; D.set('voorraad-plek', plek); }
  render();
}
function renderVoorraad() {
  const p = V.PLEK[plek];
  const alle = V.items.filter(it => it.plek === plek);
  const subs = V.SUBS[plek].filter(s => alle.some(it => it.sub === s.id));
  if (sub && !subs.some(s => s.id === sub)) sub = '';
  let h = `<div class="cats">` + V.PLEKKEN.map(plekKnop).join('') + `</div>`;
  h += `<div class="kop2" style="--k:${esc(p.kleur)}"><span class="e">${esc(p.emoji)}</span><div class="grow"><b>${esc(p.naam)}</b><span>${esc(p.uitleg)}${PLEK_UITLEG.get(plek) || ''}</span></div>${PLEK_EXTRA.get(plek) || ''}</div>`;
  if (subs.length > 1) h += subBalk(subs, alle);
  h += alle.length ? plekGroepen(alle) : `<div class="empty"><b>${esc(p.naam)} is nog leeg</b>${PLEK_LEEG.get(plek) || LEEG_ANDERS}</div>`;
  $('#v-voorraad').innerHTML = h;
  flitsInBeeld();
}
$('#v-voorraad').addEventListener('click', async e => {
  const c = e.target.closest('[data-p]'); if (c) { plek = c.dataset.p; sub = ''; D.set('voorraad-plek', plek); return render(); }
  const s = e.target.closest('[data-s]'); if (s) { sub = s.dataset.s; return renderVoorraad(); }
  if (e.target.closest('[data-zelf]')) return formulier(null, { plek: 'vriezer', zelf: true });
  if (e.target.closest('[data-cocktail]')) return naar('gerechten', { gtab: 'cocktail', met: '' });
  const w = e.target.closest('[data-weg]'); if (w) return kaartWeg(w.dataset.weg);
  const mi = e.target.closest('[data-min]'), pl = e.target.closest('[data-plus]');
  if (mi || pl) return kaartTel(mi, pl);
  const k = e.target.closest('.pk[data-id]'); if (k) actieSheet(V.items.find(x => x.id === k.dataset.id));
});
function kaartWeg(id) {
  const it = V.items.find(x => x.id === id); V.weg(id);
  return toast((it ? it.naam : 'Product') + ' is weggehaald.');
}
/** − of + op een kaart; is het daarna op, dan vragen wat ermee moet. */
async function kaartTel(mi, pl) {
  const id = (mi || pl).dataset[mi ? 'min' : 'plus'];
  const r = V.tel(id, pl ? 1 : -1);
  if (r.op) await isOp(r.item);
}

/** Iets is op: op de boodschappenlijst (vast in huis of instelling "altijd"), vragen, of niets. */
async function isOp(it) {
  const stand = V.inst.opLijst || 'vragen';
  const lists = lijsten();
  if (stand === 'nooit' && !it.vast) return toast(`${it.naam} is op.`);
  if (!lists.length) return toast(`${it.naam} is op.${geenLijstTip()}`, 3500);
  let ja = it.vast || isVast(it.naam) || stand === 'altijd';
  if (!ja) {
    ja = await opLijstVragen(it);
    if (ja === null) return;
  }
  if (ja) await opDeLijst([it.naam]);
  else toast(`${it.naam} is op.`);
}
const geenLijstTip = () => (window.Samen && Samen.cfg ? ' Maak in Samen een boodschappenlijst, dan kan hij er voortaan meteen op.' : '');
/** Vragen of iets dat op is op de lijst moet (true/false, null = blad weggeveegd). */
async function opLijstVragen(it) {
  const r = await sheet(null, `<div style="font-size:17px"><b>${esc(it.naam)}</b> is op. Op de boodschappenlijst zetten?</div>
      <label class="toggle"><input type="checkbox" name="vast"> Vast in huis houden: voortaan meteen op de lijst als hij op is</label>`,
  [{ label: 'Nee', value: 'nee', kind: 'q' }, { label: 'Op de lijst', value: 'ja' }]).done;
  if (r.value === null) return null;
  if (r.form.vast) { it.vast = true; rememberVast(it); }
  return r.value === 'ja';
}

// ---------------------------------------------------------------- toevoegen en bewerken (één formulier)
function subOpties(pl, gekozen) { return V.SUBS[pl].map(s => `<option value="${esc(s.id)}"${s.id === gekozen ? ' selected' : ''}>${esc(s.emoji)} ${esc(s.naam)}</option>`).join(''); }
async function formulier(it, vooraf) {
  const nieuw = !it;
  it = it || Object.assign({ naam: '', aantal: 1, plek: plek, in: today() }, vooraf || {});
  const s = sheet(nieuw ? 'Product toevoegen' : 'Bewerken', `
    <label class="f">Productnaam<input class="in" name="naam" value="${esc(it.naam)}" autocomplete="off" placeholder="bv. Pastasaus"></label>
    <div class="spel" id="f-spel"></div>
    <label class="f">Soort (voor recepten)<select class="in" name="soort">${soortOpties(it.naam, geleerd(it.naam))}</select></label>
    <div class="grid2"><div class="f">Aantal<div class="n2"><button type="button" data-d="-1" aria-label="Eén minder">−</button><input class="in" name="aantal" type="number" inputmode="numeric" min="0" max="999" value="${it.aantal}" style="text-align:center;min-width:0"><button type="button" data-d="1" aria-label="Eén meer">+</button></div></div>
      <label class="f">Inhoud<input class="in" name="hoeveelheid" value="${esc(it.hoeveelheid || '')}" placeholder="bv. 1 l"></label></div>
    ${plekVelden(it)}
    ${datumVelden(it)}
    <div class="muted small" id="f-uitleg"></div>
    ${formulierVoet(it)}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: nieuw ? 'Toevoegen' : 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef het product een naam.' }], { focus: nieuw });
  formulierLevend({ nieuw, s, vooraf });
  const r = await s.done;
  if (r.value !== 'ok') return;
  const { aantal, p } = formProduct({ it, nieuw, r });
  return productBewaren(it, p, nieuw, aantal);
}
/** Formulier: categorie en subcategorie. */
function plekVelden(it) {
  const pl = it.plek || 'kast';
  const subNu = it.sub || V.subVoor(it.naam || '', pl, it.cat);
  return `<div class="grid2"><label class="f">Categorie<select class="in" name="plek">${V.PLEKKEN.map(p => `<option value="${esc(p.id)}"${p.id === pl ? ' selected' : ''}>${esc(p.emoji)} ${esc(p.naam)}</option>`).join('')}</select></label>
      <label class="f">Subcategorie<select class="in" name="sub">${subOpties(pl, subNu)}</select></label></div>`;
}
/** Formulier: zelfgemaakt (vriezer), datums, soort datum en minimum. */
function datumVelden(it) {
  return `<div id="f-vries"><label class="toggle"><input type="checkbox" name="zelf"${it.zelf ? ' checked' : ''}> Zelfgemaakt</label></div>
    <div class="grid2"><label class="f"><span id="l-in">Invoerdatum</span><input class="in" type="date" name="in" value="${esc(it.in || today())}"></label>
      <label class="f" id="f-tht">Houdbaar tot<input class="in" name="tht" type="date" value="${esc(it.tht || '')}"></label></div>
    <div id="f-ds" class="grid2"><label class="f">Soort datum<select class="in" name="ds"><option value="">Vanzelf</option><option value="tht"${it.ds === 'tht' ? ' selected' : ''}>THT: ten minste houdbaar tot</option><option value="tgt"${it.ds === 'tgt' ? ' selected' : ''}>TGT: te gebruiken tot</option></select></label>
      <label class="f">Minimum in huis<input class="in" name="min" type="number" inputmode="numeric" min="0" max="99" value="${+it.min || ''}" placeholder="geen"></label></div>`;
}
/** Formulier: notitie, vast in huis, en wie het laatst iets veranderde. */
function formulierVoet(it) {
  return `<label class="f">Notitie<input class="in" name="notitie" value="${esc(it.notitie || '')}" placeholder="optioneel"></label>
    <label class="toggle"><input type="checkbox" name="vast"${it.vast || (it.naam && isVast(it.naam)) ? ' checked' : ''}> Vast in huis: als het op is meteen op de boodschappenlijst</label>
    ${it.cat === 'bier' ? `<div class="muted small">Smaakprofiel en stijl pas je aan in <a href="../bier/index.html#kast" style="color:var(--acc)">Bierkeuze</a>.</div>` : ''}
    ${bijgewerktDoor(it)}`;
}
function bijgewerktDoor(it) {
  const lid = it.door && window.Samen && Samen.data && Samen.data.leden && Samen.data.leden[it.door];
  return lid ? `<div class="muted small">Laatst bijgewerkt door ${esc(lid.naam)}.</div>` : '';
}
/** Formulier: spellingshulp, soort, vriezer-velden en de +/− knoppen laten meebewegen met wat je invult. */
function formulierLevend({ nieuw, s, vooraf }) {
  let subGekozen = !nieuw;
  // Spelling en soort: "Bedoel je tagliatelle?" en de soort die de app vanzelf kiest (aan te passen; dat onthoudt het huishouden).
  let soortAangeraakt = false;
  const spel = () => {
    const naam = $('[name=naam]', s.el).value, sel = $('[name=soort]', s.el), w = soortAangeraakt ? sel.value : geleerd(naam);
    sel.innerHTML = soortOpties(naam, w);
    const sp = V.spelling(naam);
    $('#f-spel', s.el).innerHTML = sp.length ? sp.map(x => `<button type="button" data-spel="${esc(x.woord)}" data-bedoel="${esc(x.bedoel)}">Bedoel je <b>${esc(x.bedoel)}</b>?</button>`).join('') : '';
  };
  spel();
  s.el.addEventListener('click', e => {
    const b = e.target.closest('[data-spel]');
    if (!b) return;
    const inp = $('[name=naam]', s.el);
    const woorden = inp.value.split(/(\s+)/).map(x => V.N(x) === b.dataset.spel ? (x.charAt(0) === x.charAt(0).toUpperCase() ? b.dataset.bedoel.charAt(0).toUpperCase() + b.dataset.bedoel.slice(1) : b.dataset.bedoel) : x);
    inp.value = woorden.join('');
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const bij = () => {
    const f = { plek: $('[name=plek]', s.el).value, zelf: $('[name=zelf]', s.el).checked, sub: $('[name=sub]', s.el).value };
    const vr = f.plek === 'vriezer';
    $('#f-vries', s.el).hidden = !vr;
    $('#f-tht', s.el).hidden = vr;
    $('#l-in', s.el).textContent = vr ? (f.zelf ? 'Datum van bereiding' : 'Datum van invriezen') : 'Invoerdatum';
    $('#f-uitleg', s.el).textContent = vr ? `Na ${V.VRIES_MAANDEN} maanden vraagt de app wat ermee moet (eten, weggooien of langer bewaren).` : f.plek === 'kast' && f.sub === 'brood' ? 'Vers brood: zonder datum geldt 4 dagen vanaf de invoer. Daarna komt het als voorstel op de boodschappenlijst.' : f.plek === 'overig' ? 'Komt het aantal onder het minimum, dan zet de app het op de boodschappenlijst bij “bijna op”.' : '';
  };
  bij();
  s.el.addEventListener('change', e => {
    if (e.target.name === 'plek') { const naam = $('[name=naam]', s.el).value; $('[name=sub]', s.el).innerHTML = subOpties(e.target.value, V.subVoor(naam, e.target.value, catVan(naam))); subGekozen = false; }
    if (e.target.name === 'sub') subGekozen = true;
    if (e.target.name === 'soort') soortAangeraakt = true;
    bij();
  });
  s.el.addEventListener('input', e => {
    if (e.target.name === 'naam') spel();
    if (e.target.name === 'naam' && !subGekozen) {
      const naam = e.target.value, c = catVan(naam);
      if (nieuw && !vooraf) { const pv = V.plekVoor(c, naam); if (pv !== $('[name=plek]', s.el).value && naam.length >= 3) { $('[name=plek]', s.el).value = pv; } }
      const p2 = $('[name=plek]', s.el).value;
      $('[name=sub]', s.el).innerHTML = subOpties(p2, V.subVoor(naam, p2, c)); bij();
    }
  });
  s.el.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { const i = $('[name=aantal]', s.el); i.value = Math.max(0, Math.min(999, (+i.value || 0) + +d.dataset.d)); } });
}
/** Formulier: van de ingevulde velden een product maken. */
const zelfdeSoortVan = (f, it, nieuw, naam) => !nieuw && f.plek === it.plek && f.sub === it.sub && V.N(naam) === V.N(it.naam);
function formProduct({ it, nieuw, r }) {
  const f = r.form, aantal = Math.max(0, Math.min(999, parseInt(f.aantal, 10) || 0));
  const naam = f.naam.trim();
  const zelfdeSoort = zelfdeSoortVan(f, it, nieuw, naam);
  const p = Object.assign({}, nieuw ? { merk: it.merk || '' } : it, {
    naam, aantal, plek: f.plek, sub: f.sub, cat: zelfdeSoort ? it.cat : catVoor(naam, f.plek, f.sub),
    hoeveelheid: f.hoeveelheid.trim(), in: f.in || today(), notitie: f.notitie.trim(), vast: !!f.vast, min: +f.min > 0 ? Math.min(99, +f.min) : 0
  });
  plekRegels(p, f, it, nieuw);
  ['hoeveelheid', 'notitie', 'tht', 'ds', 'min', 'merk'].forEach(x => { if (!p[x]) delete p[x]; });
  ['vast', 'zelf'].forEach(x => { if (!p[x]) delete p[x]; });
  if (p.cat === 'bier') metBier(p); else delete p.bier;
  delete p.soort;   // de soort staat per naam in de gedeelde instellingen (zo leert het hele huishouden mee)
  soortOnthouden(naam, f.soort);
  return { aantal, p };
}
/** Formulier: in de vriezer geen houdbaarheidsdatum, erbuiten geen vriezer-velden. */
function plekRegels(p, f, it, nieuw) {
  if (f.plek === 'vriezer') { p.zelf = !!f.zelf; delete p.tht; delete p.ds; delete p.open; delete p.thtDicht; if (!nieuw && it.plek !== 'vriezer') delete p.herinner; }
  else { p.tht = f.tht || ''; p.ds = f.ds || ''; delete p.zelf; delete p.herinner; }
  if (!nieuw && it.in !== p.in && p.plek === 'vriezer') delete p.herinner;
}
function nieuwBewaren(p, aantal) {
  if (!aantal) return toast('Aantal is 0: niets toegevoegd.');
  toegevoegd(V.voegToe([nieuwProduct(p)]));
  window.W2Doe && W2Doe.verdien('voorraad', (p.naam || '') + '|' + today());
  if (p.vast) rememberVast(p);
  if (tab === 'voorraad' && p.plek !== plek) { plek = p.plek; D.set('voorraad-plek', plek); render(); }
  return p;
}
/** Formulier: het product opslaan (nieuw of bijgewerkt) en zeggen wat er gebeurde. */
function productBewaren(it, p, nieuw, aantal) {
  if (nieuw) return nieuwBewaren(p, aantal);
  if (!aantal && it.aantal > 0) { V.zet(it.id, Object.assign(p, { aantal: 0, opOp: today() })); isOp(p); return p; }
  if (aantal !== it.aantal) p.gebruikt = today();
  V.zet(it.id, p);
  if (p.vast) rememberVast(p);
  return p;
}

// ---------------------------------------------------------------- toevoegen: kiezen hoe
$('#fab').onclick = () => toevoegen(tab === 'boodschappen' ? 'bo' : '');
const TOEVOEGEN = new Map([
  ['los', () => formulier(null, tab === 'voorraad' ? { plek } : null)],
  ['zelf', () => formulier(null, { plek: 'vriezer', zelf: true })],
  ['snel', () => snelInvoeren()],
  ['code', () => streepjescode()],
  ['mic', () => inspreken()],
  ['lijst', () => vanDeLijst()],
  ['foto', () => fotoKiezen()]
]);
async function toevoegen(hoe) {
  if (hoe === 'bo') return boodschapToevoegen();
  if (!hoe) hoe = await kiesHoe();
  const doe = hoe && TOEVOEGEN.get(hoe);
  if (doe) return doe();
}
function vanDeLijst() {
  const g = mandje().length ? mandje() : gekocht();
  if (!g.length) return toast('Er is de afgelopen dagen niets afgevinkt op de boodschappenlijst.', 3500);
  return uitLijst(g);
}
/** Toevoegen: kiezen hoe (één product, snel, foto, streepjescode, inspreken, van de lijst). */
async function kiesHoe() {
  const g = gekocht().length + mandje().length;
  const ks = sheet('Toevoegen', `<div class="acties">
      <button class="btn" type="button" data-x="los">✏️ Eén product</button><button class="btn q" type="button" data-x="snel">⚡ Snel invoeren</button>
      <button class="btn q" type="button" data-x="foto">📸 Foto of kassabon</button><button class="btn q" type="button" data-x="code">▥ Streepjescode</button>
      ${W2.spraak && W2.spraak.kan() ? `<button class="btn q" type="button" data-x="mic">🎤 Inspreken</button>` : ''}<button class="btn q" type="button" data-x="lijst">🧺 Gekocht van de lijst${g ? ` (${g})` : ''}</button>
      ${tab === 'voorraad' && plek === 'vriezer' ? `<button class="btn q wide2" type="button" data-x="zelf">🍲 Zelfgemaakt invriezen</button>` : ''}</div>`, [{ label: 'Sluiten', value: null, kind: 'q' }]);
  ks.el.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) ks.close(x.dataset.x); });
  return (await ks.done).value;
}

const snelAantal = (p, num, stuk, n) => (stuk && num > 0 ? num * (p.aantal ? 1 : n) : n);
/** Snel invoeren: van een regel ("2 melk") een product, op de gekozen of geraden plek. */
function snelProduct(regel, pl, n, dag) {
  const p = B.parseQty(regel), c = catVan(p.tekst), num = parseInt(p.aantal, 10), stuk = !p.aantal || /^\d+$/.test(p.aantal.trim());
  const waar = pl || V.plekVoor(c, p.tekst);
  return nieuwProduct({ naam: p.tekst, cat: waar === 'drank' && c !== 'bier' ? 'drinken' : c, plek: waar, aantal: snelAantal(p, num, stuk, n), hoeveelheid: stuk ? '' : p.aantal, tht: dag && waar !== 'vriezer' ? V.plusDagen(today(), +dag) : '' });
}
/** Snel invoeren: veel producten achter elkaar, zonder steeds een nieuw scherm. */
async function snelInvoeren() {
  let pl = tab === 'voorraad' ? plek : '', n = 1, dag = '';
  const gedaan = [];
  const s = sheet('⚡ Snel invoeren', `
    <div class="muted small">Typ een product en tik op Erbij (of Enter). Plek raadt de app, of kies hem. "2 melk" mag ook.</div>
    <input class="in" id="sn-naam" placeholder="bv. Halfvolle melk" autocomplete="off" enterkeyhint="next">
    <div class="chips" id="sn-plek"></div>
    <div class="grid2"><div class="f">Aantal<div class="n2"><button type="button" data-n="-1">−</button><b id="sn-n">1</b><button type="button" data-n="1">+</button></div></div>
      <div class="f">Houdbaar<div class="chips" id="sn-dag"></div></div></div>
    <button class="btn wide" type="button" id="sn-erbij">${icon('plus')}Erbij</button>
    <div class="snel" id="sn-lijst"></div>`, [{ label: 'Klaar', value: 'klaar' }], { focus: true });
  const tekenPlek = () => { $('#sn-plek', s.el).innerHTML = [['', '🪄 Vanzelf']].concat(V.PLEKKEN.map(p => [p.id, p.emoji + ' ' + p.naam])).map(([id, t]) => `<button type="button" class="chip${id === pl ? ' on' : ''}" data-pl="${id}">${esc(t)}</button>`).join(''); };
  const tekenDag = () => { $('#sn-dag', s.el).innerHTML = [['', 'geen'], ['3', '3 d'], ['7', '1 wk'], ['30', '1 mnd']].map(([id, t]) => `<button type="button" class="chip${id === dag ? ' on' : ''}" data-dag="${id}">${t}</button>`).join(''); };
  const tekenLijst = () => { $('#sn-lijst', s.el).innerHTML = gedaan.slice().reverse().map((g, i) => `<div><span>${esc(g.label)}</span><button class="lnk" type="button" data-undo="${gedaan.length - 1 - i}">Ongedaan</button></div>`).join(''); };
  tekenPlek(); tekenDag();
  const erbij = () => {
    const inp = $('#sn-naam', s.el), raw = inp.value.trim();
    if (!raw) return inp.focus();
    raw.split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(regel => {
      const prod = snelProduct(regel, pl, n, dag), waar = prod.plek;
      const voor = JSON.parse(JSON.stringify(V.items));
      const r = V.voegToe([prod]);
      gedaan.push({ label: `${prod.aantal}× ${V.N(prod.naam) ? prod.naam : ''} · ${esc(V.PLEK[waar].emoji)} ${V.PLEK[waar].naam}${r.bij ? ' (bijgeteld)' : ''}`, voor });
    });
    inp.value = ''; n = 1; $('#sn-n', s.el).textContent = '1'; tekenLijst(); inp.focus();
  };
  s.el.addEventListener('click', e => {
    const a = e.target.closest('[data-pl]'); if (a) { pl = a.dataset.pl; tekenPlek(); return; }
    const d = e.target.closest('[data-dag]'); if (d) { dag = d.dataset.dag; tekenDag(); return; }
    const m = e.target.closest('[data-n]'); if (m) { n = Math.max(1, Math.min(99, n + +m.dataset.n)); $('#sn-n', s.el).textContent = n; return; }
    if (e.target.closest('#sn-erbij')) return erbij();
    const u = e.target.closest('[data-undo]'); if (u) { const i = +u.dataset.undo; if (i === gedaan.length - 1) { V.bewaar(gedaan[i].voor); gedaan.pop(); tekenLijst(); toast('Ongedaan gemaakt.'); } else toast('Alleen de laatste kan ongedaan.'); }
  });
  $('#sn-naam', s.el).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); erbij(); } });
  await s.done;
  if (gedaan.length) toast(`${gedaan.length} ${gedaan.length === 1 ? 'product' : 'producten'} toegevoegd.`);
}

// ---------------------------------------------------------------- gekocht van de boodschappenlijst
function gekocht() {
  if (!window.Samen || !Samen.cfg) return [];
  const al = new Set(D.get('voorraad-gekocht', [])), ls = new Set(lijsten().map(l => l.id));
  return Object.entries(Samen.data.items || {}).map(([id, i]) => Object.assign({ id }, i))
    .filter(i => ls.has(i.lijst) && i.ok && i.okOp && Date.now() - i.okOp < 4 * 864e5 && !al.has(i.id))
    .sort((a, b) => b.okOp - a.okOp);
}
const mandje = () => D.get('voorraad-mandje', []) || [];
async function uitLijst(g) {
  const kies = new Set(g.map(i => i.id));
  const rij = i => { const c = i.cat === 'drinken' && catVan(i.tekst) === 'bier' ? 'bier' : V.CATS.includes(i.cat) ? i.cat : catVan(i.tekst); const pl = V.plekVoor(c, i.tekst); return `<div class="check pick${kies.has(i.id) ? ' on' : ''}" data-i="${esc(i.id)}"><span class="box">${kies.has(i.id) ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t">${esc((i.aantal ? i.aantal + ' ' : '') + i.tekst)} <span class="muted small">${esc(V.PLEK[pl].emoji)} ${esc(V.PLEK[pl].naam)}</span></span></div>`; };
  const s = sheet('Gekocht: in de voorraad', `<div class="muted small">Wat aan staat gaat de voorraad in, met vandaag als invoerdatum en de plek die erbij staat (aanpassen kan daarna).</div>
    <div class="card">${g.map(rij).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'In de voorraad', value: 'ok' }]);
  s.el.addEventListener('click', e => {
    // alleen de producten: de knoppen onderin het blad hebben ook een data-i (0 = Annuleren, 1 = In de voorraad)
    const c = e.target.closest('.pick[data-i]'); if (!c) return;
    const on = !kies.has(c.dataset.i); on ? kies.add(c.dataset.i) : kies.delete(c.dataset.i);
    c.outerHTML = rij(g.find(x => x.id === c.dataset.i));
  });
  const r = await s.done;
  D.set('voorraad-mandje', []);
  if (r.value !== 'ok') return;
  D.set('voorraad-gekocht', D.get('voorraad-gekocht', []).concat(g.map(i => i.id)).slice(-400));   // ook wat uit stond: niet opnieuw vragen
  const nieuwe = g.filter(i => kies.has(i.id)).map(i => {
    const cat = i.cat === 'drinken' && catVan(i.tekst) === 'bier' ? 'bier' : V.CATS.includes(i.cat) ? i.cat : catVan(i.tekst);
    const n = parseInt(i.aantal, 10), stuk = !i.aantal || /^\d+\s*x?$/.test(String(i.aantal).trim());
    return nieuwProduct({ naam: i.tekst, cat, plek: V.plekVoor(cat, i.tekst), aantal: stuk && n > 0 ? n : 1, hoeveelheid: stuk ? '' : i.aantal });
  });
  toegevoegd(V.voegToe(nieuwe));
}



$('#zoek').addEventListener('input', e => { q = e.target.value.trim(); render(); });
$('#v-zoek').addEventListener('click', e => {
  if (e.target.closest('[data-zlijst]')) return opDeLijst([B.cap(q)], 'Gezocht in de voorraad');
  const z = e.target.closest('[data-zid]');
  if (z) actieSheet(V.items.find(x => x.id === z.dataset.zid));
});

// ================================================================ GERECHTEN
let pool = null, poolLaden = null;
let cache = { sig: '', voorstel: null, op: null };
const sig = () => V.items.map(it => it.id + it.aantal + (it.tht || '') + (it.gebruikt || '')).join('|') + today() + metId;
let lijstNu = [];
/** Een recept naast de voorraad: wat er is, vervangers (zelf kiezen), wat ontbreekt. */
let huidig = null;
let rsheet = null;
$('#v-gerechten').addEventListener('click', async e => {
  const g = e.target.closest('[data-g]'); if (g) return kiesGtab(g.dataset.g);
  if (e.target.closest('[data-met]')) { metId = ''; cache.voorstel = null; return renderGerechten(); }
  const d = e.target.closest('[data-dagen]'); if (d) { D.set('voorraad-op-dagen', +d.dataset.dagen); cache.op = null; return renderOp(); }
  const v = receptOnder(e); if (v) return toonRecept(v.r);
  if (e.target.closest('[data-plan]')) return planNaarWeekmenu();
  if (e.target.closest('[data-extra]')) return extraOpLijst();
  const ck = e.target.closest('[data-ck]'); if (ck) return cocktailSheet(cocktailLijst[+ck.dataset.ck]);
  if (isReceptKlik(e)) return receptKlik(e);
});
function kiesGtab(t) {
  gtab = t; if (gtab !== 'voorstel') metId = '';
  return renderGerechten();
}
/** Het recept van de aangetikte kaart (niet als je op een vervanger tikte). */
function receptOnder(e) {
  const rk = e.target.closest('[data-rk]');
  return rk && !e.target.closest('[data-rx]') ? lijstNu[+rk.dataset.rk] : null;
}
const isReceptKlik = e => (e.target.closest('[data-rx]') && $('#maak-uit')) || e.target.closest('[data-kz]') || e.target.closest('[data-meer]');
/** "Wat moet er op?": het plan naar het Weekmenu (een recept per dag vanaf vandaag). */
function planNaarWeekmenu() {
  const plan = cache.op.plan.map((p, i) => p.r.id + '@' + V.plusDagen(today(), i)).join('|');
  location.href = `${WEEKMENU}#plan=${encodeURIComponent(plan)}`;
}
async function extraOpLijst() {
  const ex = cache.op.extra;
  if (await bevestig(`Deze op de boodschappenlijst zetten?<div class="muted small" style="margin-top:8px">${ex.map(esc).join('<br>')}</div>`, 'Op de lijst')) opDeLijst(ex, 'Wat moet er op?');
}

// ---------------------------------------------------------------- cocktails
let cocktailLijst = [];

const voorstellenOpLijst = () => lijstItems().items.filter(i => !i.ok && i.status === 'potentieel');
$('#v-boodschappen').addEventListener('click', e => {
  const st = e.target.closest('[data-st]');
  if (st) {
    const id = st.closest('[data-b]').dataset.b;
    Samen.update('items', id, st.dataset.st === 'nodig' ? { status: 'nodig' } : { status: 'nietnodig', stOp: Date.now() });
    return toast(st.dataset.st === 'nodig' ? 'Staat op de lijst als nodig.' : 'Niet nodig: wordt niet meer voorgesteld.');
  }
  if (e.target.closest('#bo-vk')) { const g = lijstItems().items.filter(i => i.ok); return uitLijst(g.filter(i => !(D.get('voorraad-gekocht', []) || []).includes(i.id)).length ? g.filter(i => !(D.get('voorraad-gekocht', []) || []).includes(i.id)) : g); }
  const b = e.target.closest('[data-b]');
  if (b) { const it = Samen.data.items[b.dataset.b]; if (!it) return; Samen.update('items', b.dataset.b, it.ok ? { ok: false, okDoor: '', okOp: 0 } : { ok: true, okDoor: Samen.cfg.me.id, okOp: Date.now() }); }
});


/** Eenmalig: wat op een gewone Samen-lijst "Vriezer" of "Voorraadkast" stond, naar de echte voorraad.
    Het lijstitem krijgt "inVoorraad" (gedeeld), zodat het nooit twee keer gebeurt, ook niet op de andere telefoon.
    Pas als Samen helemaal binnen is én de voorraad al gedeeld werd, zodat we zien wat de ander al overzette. */
let overgezet = false;


$('#inst').onclick = instellingen;

// ================================================================ start
let tekenT = null;
const herteken = () => { clearTimeout(tekenT); tekenT = setTimeout(() => { render(); syncLijst(); }, 60); };
V.koppel(herteken);
if (window.W2Deel) W2Deel.badge();
if (window.Samen && Samen.on) Samen.on(herteken);
V.publiceer();
render();
setTimeout(syncLijst, 1500);
// Eenmalig overzetten pas als de voorraad ook van de ander binnen is (een paar seconden na Samen)
(function wacht(n) { if (window.Samen && Samen.status && Samen.status.synced) setTimeout(zetLijstenOver, 4000); else if (n < 60) setTimeout(() => wacht(n + 1), 1000); })(0);
// Adressen achter het #: de pagina's, de lijsten, Wat moet er op? en Cocktails.
const VASTE_ROUTES = new Map([
  ['instellingen', () => instellingen()],
  ['mandje', () => { if (mandje().length) uitLijst(mandje()); }],
  ['gekocht', () => { const g = gekocht(); if (g.length) uitLijst(g); }],
  ...['home', 'voorraad', 'gerechten', 'boodschappen'].map(t => [t, () => naar(t)]),
  ['wat', () => naar('gerechten', { gtab: 'op', met: '' })],
  ['op', () => naar('gerechten', { gtab: 'op', met: '' })],
  ['cocktail', () => naar('gerechten', { gtab: 'cocktail', met: '' })]
]);
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return;
  history.replaceState(null, '', location.pathname);
  const vast = VASTE_ROUTES.get(h);
  if (vast) vast();
  else if (V.PLEK[h]) naar('voorraad', { plek: h });
  else if (h.startsWith('zoek=')) { q = h.slice(5); $('#zoek').value = q; render(); }
}
route();
window.addEventListener('hashchange', route);
addEventListener('pageshow', () => { V.herlaad(); render(); });
