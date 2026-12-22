// fitness: dagkaart, tips, medailles en vergelijken (uit app.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, ACHTER, bevestig, D, dagen, dagModus: writable, datum, DB, eigenSubs, esc, F, FG, FM, icon, instel,
   kg, main, medBewaard, medLijst, mets, nu, openScherm, dagcheckTekst, render, scherm, sheet, SP, tipsOpties,
   toast, trs, typen, uid, vandaag, VOOR, zetInstel -- namen uit de andere scripts van deze pagina */
/* exported dagKaart, dagScherm, eigenSubsSheet, medailleKaart, medailleScherm, tipsKaart, tipsScherm,
   vergelijkScherm */
function dagKaart(d) {
  const vd = vandaag(), echt = DB.get('dagen', vd);
  const sub = echt ? dagcheckTekst(echt, 'Algemeen') || 'Niets aan de hand' : 'Waar heb je spierpijn, hoe vermoeid ben je? Ook op rustdagen.';
  return `<h2>Dagcheck <small>${echt ? 'vandaag ingevuld' : 'nog niet ingevuld'}</small></h2>
      <button class="row ${echt ? '' : 'accrow'}" type="button" data-scherm="dag" data-id="${vd}"><span class="ico">🩺</span><span class="grow"><b>${echt ? 'Dagcheck van vandaag' : 'Dagcheck invullen'}</b><span class="sub">${esc(sub)}</span></span></button>
      ${echt ? '' : laatsteDag(d)}`;
}
/** Zonder dagcheck van vandaag: wanneer de laatste was, en waar je toen spierpijn had. */
function laatsteDag(d) {
  if (!d || d.vandaag) return '';
  return `<div class="muted small" style="margin:4px 4px 0">Laatste: ${datum(F.dagMs(d.datum))}${d.pijn.length ? ' · spierpijn ' + esc(d.pijn.map(x => x.naam).join(', ')) : ''}</div>`;
}
function tipsKaart(groot) {
  const o = tipsOpties();
  if (!o.schema && !o.prog) return '';
  const t = FM.tips(trs(), mets(), dagen(), o);
  if (!t.length) return groot ? '' : '';
  const n = groot ? 3 : 2;
  return `<h2>Tips <small>${t.length}</small></h2><div class="card tips">${t.slice(0, n).map(x => `<div class="tip-r e${x.ernst}"><span>${x.e}</span><div><b>${esc(x.titel)}</b>${esc(x.tekst)}</div></div>`).join('')}
      ${t.length > n || groot ? `<button class="btn q wide" type="button" data-scherm="tips" data-id="1" style="margin-top:8px">Alle tips${t.length > n ? ' (' + t.length + ')' : ''} en instellingen</button>` : ''}</div>`;
}
function tipsScherm() {
  $('#titel').textContent = 'Tips';
  const o = tipsOpties();
  const t = FM.tips(trs(), mets(), dagen(), Object.assign({}, o, { schema: true, prog: true }));
  const blok = (soort, titel, aan, sleutel) => {
    const l = t.filter(x => x.soort === soort);
    return `<div class="toggle" style="margin-top:14px"><span class="grow"><b>${titel}</b></span><button type="button" class="sw ${aan ? 'on' : ''}" data-zet="${sleutel}" aria-label="${titel}"></button></div>
        ${aan ? (l.length ? `<div class="card tips">${l.map(x => `<div class="tip-r e${x.ernst}"><span>${x.e}</span><div><b>${esc(x.titel)}</b>${esc(x.tekst)}</div></div>`).join('')}</div>` : '<div class="leeg">Geen tips: hier ziet het er goed uit.</div>') : '<div class="muted small">Uitgezet.</div>'}`;
  };
  main.innerHTML = `<p class="muted" style="margin:0">Tips uit je eigen trainingen, op basis van het gangbare onderzoek naar spiergroei en herstel. Het blijven tips: jij beslist.</p>
      ${blok('schema', 'Over je schema: frequentie, sets, rust en balans', o.schema, 'tipsSchema')}
      ${blok('prog', 'Over progressie: stilstand, daling en gewicht verhogen', o.prog, 'tipsProg')}
      <details class="card" style="margin-top:14px"><summary>Waar komen de tips vandaan?</summary><div class="small" style="line-height:1.55;margin-top:8px">
        <p>Per spiergroep ongeveer 2× per week trainen geeft meer groei dan 1× bij hetzelfde aantal sets (Schoenfeld e.a., 2016). Rond de 10–20 harde sets per week per spiergroep is een goed bereik; daarboven levert het weinig extra op (Schoenfeld e.a., 2017). Tussen zware trainingen van dezelfde spiergroep is ±48 uur meestal genoeg herstel.</p>
        <p>Gewicht verhogen: haal je twee keer op rij 12 of meer herhalingen op je zwaarste gewicht, dan stelt de app 2,5–5% meer voor. Stilstand: drie trainingen geen hogere geschatte 1RM bij gelijk volume. Daling: je laatste twee trainingen meer dan 5% onder je beste van kort daarvoor.</p></div></details>`;
  main.oninput = null;
  main.onclick = e => { const z = e.target.closest('[data-zet]'); if (z) { zetInstel({ [z.dataset.zet]: !instel()[z.dataset.zet] }); render(); } };
}
function figuur(regio, map, titel) {
  const romp = `<circle cx="100" cy="26" r="16" class="huid"/><rect x="93" y="40" width="14" height="10" class="huid"/>
      <path class="huid" d="M76,240 L94,240 L92,312 L80,312 Z M124,240 L106,240 L108,312 L120,312 Z"/><circle cx="52" cy="166" r="7" class="huid"/><circle cx="148" cy="166" r="7" class="huid"/>`;
  return `<figure class="lijf"><svg viewBox="40 0 120 320" role="img" aria-label="${esc(titel)}">${romp}${regio.map(([g, d]) => { const v = F.groepStand(map, g); return `<path class="zone z${v == null ? 'x' : v}" data-zone="${g}" d="${d}"><title>${esc(SP[g])}</title></path>`; }).join('')}</svg><figcaption>${esc(titel)}</figcaption></figure>`;
}
function dagScherm(datumKey) {
  const dk = /^\d{4}-\d\d-\d\d$/.test(datumKey) ? datumKey : vandaag();
  const t = F.dagMs(dk);
  const dc = Object.assign({ datum: dk, pijn: {}, moe: {}, alg: null }, DB.get('dagen', dk) || {});
  delete dc.id;
  $('#titel').textContent = 'Dagcheck';
  const map = dagModus === 'pijn' ? dc.pijn : dc.moe;
  const eerder = F.dagKey(t - F.DAG), later = F.dagKey(t + F.DAG);
  const trainDag = trs().filter(x => F.dagKey(x.start) === dk);
  main.innerHTML = `<div class="datumnav"><button class="ib2" type="button" data-naar="${eerder}" aria-label="Vorige dag">‹</button><b>${dk === vandaag() ? 'Vandaag' : datum(t, { weekday: 'long', day: 'numeric', month: 'long' })}</b><button class="ib2" type="button" data-naar="${later}" ${later > vandaag() ? 'disabled' : ''} aria-label="Volgende dag">›</button></div>
      ${trainDag.length ? `<div class="muted small" style="text-align:center">Getraind: ${esc(trainDag.map(x => x.naam).join(', '))}</div>` : '<div class="muted small" style="text-align:center">Rustdag</div>'}
      <div class="card"><b>Algemeen: hoe vermoeid ben je?</b><div class="seg" id="dalg" style="margin-top:8px">${F.STAND.map((n, i) => `<button type="button" data-alg="${i}" class="${dc.alg === i ? 'on' : ''}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div></div>
      <div class="seg" id="dmod">${[['pijn', '😣 Spierpijn'], ['moe', '🔋 Vermoeidheid']].map(([k, n]) => `<button type="button" data-mod="${k}" class="${dagModus === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="lijven">${figuur(VOOR, map, 'Voorkant')}${figuur(ACHTER, map, 'Achterkant')}</div>
      <div class="legenda"><span><i class="zx"></i>niet ingevuld</span><span><i class="z0"></i>geen</span><span><i class="z1"></i>gemiddeld</span><span><i class="z2"></i>veel</span></div>
      <p class="muted small" style="text-align:center;margin:4px 0 10px">Tik op een spier voor ${dagModus === 'pijn' ? 'spierpijn' : 'vermoeidheid'}, en zoom in op de subcategorieën (bv. lats of onderkant borst).</p>
      <div class="chips">${F.SPIEREN.map(([g, n]) => { const p = F.groepStand(dc.pijn, g), m2 = F.groepStand(dc.moe, g); return `<button type="button" class="chip ${(dagModus === 'pijn' ? p : m2) === 2 ? 'moe' : (dagModus === 'pijn' ? p : m2) === 1 ? 'mid' : (dagModus === 'pijn' ? p : m2) === 0 ? 'uit' : ''}" data-zone="${g}">${esc(n)}</button>`; }).join('')}</div>
      <div class="btns"><button class="btn q" type="button" id="dgoed">👍 Niets aan de hand</button>${DB.get('dagen', dk) ? `<button class="btn danger" type="button" id="dweg">${icon('trash')}Wissen</button>` : ''}</div>`;
  const bewaarDag = () => { const x = Object.assign({}, dc, { t: nu() }); if (x.alg == null) delete x.alg; DB.put('dagen', dk, x); };
  main.oninput = null;
  main.onclick = async e => {
    const n2 = e.target.closest('[data-naar]'); if (n2) { scherm.id = n2.dataset.naar; history.replaceState(null, '', '#dag=' + n2.dataset.naar); return render(); }
    const a = e.target.closest('[data-alg]'); if (a) { const v = +a.dataset.alg; dc.alg = dc.alg === v ? null : v; bewaarDag(); return render(); }
    const md = e.target.closest('[data-mod]'); if (md) { dagModus = md.dataset.mod; return render(); }
    const z = e.target.closest('[data-zone]'); if (z) return zoneSheet(dk, z.dataset.zone);
    if (e.target.closest('#dgoed')) { dc.alg = 0; dc.pijn = {}; dc.moe = {}; bewaarDag(); toast('Dagcheck bewaard'); setTimeout(medailleCheck, 800); return render(); }
    if (e.target.closest('#dweg') && await bevestig('Dagcheck van deze dag wissen?', 'Wissen', true)) { DB.del('dagen', dk); render(); }
  };
}
function zoneSheet(dk, g) {
  const dc = Object.assign({ datum: dk, pijn: {}, moe: {}, alg: null }, DB.get('dagen', dk) || {}); delete dc.id;
  const rijen = [[g, 'Hele spiergroep']].concat(F.subsVan(g, eigenSubs()));
  const sectie = (soort, titel) => `<div class="mh" style="margin-top:6px">${titel}</div>${rijen.map(([k, n]) => { const v = (dc[soort] || {})[k]; return `<div class="zrij"><span>${esc(n)}</span><div class="seg mini">${F.STAND.map((s, i) => `<button type="button" data-s="${soort}" data-k="${esc(k)}" data-v="${i}" class="${v === i ? 'on z' + i : ''}">${s}</button>`).join('')}</div></div>`; }).join('')}`;
  const teken = () => sectie('pijn', '😣 Spierpijn') + sectie('moe', '🔋 Vermoeidheid');
  const sh = sheet(SP[g], `<div id="zs">${teken()}</div><p class="muted small" style="margin:6px 0 0">Nog een keer tikken haalt het weg. Een subcategorie telt mee voor de hele spiergroep.</p>`, [{ label: 'Klaar', value: 1 }]);
  sh.el.addEventListener('click', e => {
    const b = e.target.closest('[data-s][data-k]'); if (!b) return;
    const soort = b.dataset.s, k = b.dataset.k, v = +b.dataset.v;
    dc[soort] = Object.assign({}, dc[soort] || {});
    if (dc[soort][k] === v) delete dc[soort][k]; else dc[soort][k] = v;
    const x = Object.assign({}, dc, { t: nu() }); if (x.alg == null) delete x.alg;
    DB.put('dagen', dk, x);
    $('#zs', sh.el).innerHTML = teken();
  });
  sh.done.then(() => { render(); setTimeout(medailleCheck, 800); });
}
function eigenSubsSheet() {
  const eigen = JSON.parse(JSON.stringify(eigenSubs()));
  const teken = () => F.SPIEREN.map(([g, n]) => `<div class="mh">${esc(n)}</div><div class="chips" style="margin:6px 0">${(F.SUBS[g] || []).map(([, x]) => `<span class="chip" style="opacity:.7">${esc(x)}</span>`).join('')}${(eigen[g] || []).map(([k, x]) => `<button type="button" class="chip on" data-weg="${g}|${esc(k)}">${esc(x)} ✕</button>`).join('')}<button type="button" class="chip" data-bij="${g}">＋</button></div>`).join('');
  const sh = sheet('Eigen subcategorieën', `<p class="muted small" style="margin:0 0 8px">De vaste lijst staat erin; voeg per spiergroep je eigen toe. Ze verschijnen bij oefeningen en in de dagcheck.</p><div id="es">${teken()}</div>`, [{ label: 'Klaar', value: 1 }]);
  sh.el.addEventListener('click', async e => {
    const w = e.target.closest('[data-weg]');
    if (w) { const [g, k] = w.dataset.weg.split('|'); eigen[g] = (eigen[g] || []).filter(x => x[0] !== k); zetInstel({ subs: eigen }); $('#es', sh.el).innerHTML = teken(); return; }
    const b = e.target.closest('[data-bij]'); if (!b) return;
    const g = b.dataset.bij;
    const r = await sheet('Subcategorie bij ' + SP[g], '<input class="in" name="n" maxlength="40" placeholder="bv. Onderkant lats">', [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.n.trim() ? '' : 'Geef een naam' }], { focus: true }).done;
    if (r.value !== 'ok') return;
    eigen[g] = (eigen[g] || []).concat([['e-' + uid().slice(-8).toLowerCase().replace(/[^a-z0-9]/g, 'x'), r.form.n.trim()]]);
    zetInstel({ subs: eigen }); $('#es', sh.el).innerHTML = teken();
  });
}
// ---------------------------------------------------------------- feestje (records, medailles)
const snipper = kleur => `<i style="left:${Math.random() * 100}%;background:${kleur};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.4).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`;
const feestRegel = (r, label) => `<div>${esc(r)}${label ? `<small>${esc(label)}</small>` : ''}</div>`;
const naarKnop = o => (o.naar ? `<button class="btn q" type="button" data-f="naar">${esc(o.knop || 'Bekijken')}</button>` : '');
function feest(emoji, titel, regels, o) {
  o = o || {};
  const kl = ['#ff6a3d', '#ffc83d', '#4fd18b', '#5b9bff', '#c58cff', '#ff5d8f'];
  const conf = Array.from({ length: o.kort ? 26 : 60 }, (_, i) => snipper(kl[i % kl.length])).join('');
  const el = document.createElement('div');
  el.className = 'feest' + (o.kort ? ' kort' : '');
  el.innerHTML = `<div class="conf">${conf}</div><div class="fkaart" role="dialog" aria-label="${esc(titel)}"><div class="fe">${emoji}</div><b>${esc(titel)}</b>${o.intro ? `<p class="muted small" style="margin:6px 0 0">${esc(o.intro)}</p>` : ''}
      <div class="fl">${regels.map((r, i) => feestRegel(r, (o.labels || [])[i])).join('')}</div>${o.html || ''}
      <div class="btns" style="margin-top:12px">${naarKnop(o)}<button class="btn" type="button" data-f="ok">Top!</button></div></div>`;
  document.body.appendChild(el);
  const weg = () => { el.classList.add('weg'); setTimeout(() => el.remove(), 250); };
  el.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { weg(); if (f.dataset.f === 'naar') openScherm(o.naar, '1'); } else if (e.target === el) weg(); });
  if (o.kort) setTimeout(() => { if (el.isConnected) weg(); }, 4200);
  try { navigator.vibrate && navigator.vibrate([60, 40, 60, 40, 140]); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
}
/** Nieuw behaalde medailles: bewaren, kasteelpunten, delen met je Samen-groepen en een feestje. */
function medailleCheck() {
  if (typen || !medailleKlaar(DB.status)) return;
  const bew = medBewaard(), nieuw = FM.nieuweMedailles(medLijst(), bew);
  if (nieuw.length) {
    const eersteKeer = !Object.keys(bew).length && nieuw.length > 3;
    nieuw.forEach(medailleBewaren);
    medailleFeest(nieuw, eersteKeer);
  }
  krachtDelen();
}
/** Pas medailles uitdelen als alles binnen is (of offline, na een eerdere keer bijwerken). */
const medailleKlaar = st => Boolean(st) && Boolean(st.synced || (st.status === 'offline' && st.lastSync));
/** Een nieuwe medaille bewaren, een kasteelpunt geven en (als je dat wilt) delen met je groepen. */
function medailleBewaren(m) {
  DB.put('medailles', m.id, { t: nu() });
  try { window.W2Doe && W2Doe.verdien('medaille', m.id, instel().delenMed ? { m: m.id } : undefined).catch(() => {}); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'scores bijwerken'); }
  if (instel().delenMed && FG && FG.aan()) FG.medaille({ id: m.id, e: m.e, naam: m.naam, op: nu() }).catch(() => {});
}
function medailleFeest(nieuw, eersteKeer) {
  const een = nieuw.length === 1;
  const regels = nieuw.slice(0, 8).map(m => m.e + ' ' + m.naam + ': ' + m.uitleg);
  if (nieuw.length > 8) regels.push('… en nog ' + (nieuw.length - 8) + ' meer');
  feest(een ? nieuw[0].e : '🏅', een ? 'Medaille: ' + nieuw[0].naam : nieuw.length + ' nieuwe medailles!', regels,
    { naar: 'medailles', knop: 'Alle medailles', intro: eersteKeer ? 'Met je trainingen tot nu toe heb je deze al verdiend. Elke medaille geeft 1 kasteelpunt.' : 'Elke medaille: +1 kasteelpunt 🏰' });
}
function medailleKaart() {
  const l = medLijst(), bew = medBewaard(), heb = l.filter(m => m.heb);
  const laatst = heb.filter(m => bew[m.id]).sort((a, b) => bew[b.id] - bew[a.id]).slice(0, 4);
  const bijna = l.filter(m => !m.heb && !m.verborgen && m.nu > 0).sort((a, b) => b.nu / b.doel - a.nu / a.doel)[0];
  return `<h2>Medailles <small>${heb.length} van ${l.length}</small></h2><button class="row medrow" type="button" data-scherm="medailles" data-id="1"><span class="grow">
      <span class="medmini">${(laatst.length ? laatst : heb.slice(-4)).map(m => `<i title="${esc(m.naam)}">${m.e}</i>`).join('') || '<i style="opacity:.4">🏅</i>'}</span>
      ${bijna ? `<span class="sub">Bijna: ${esc(bijna.naam)} (${F.fmt(bijna.nu, 0)} van ${F.fmt(bijna.doel, 0)})<span class="balk"><i style="width:${Math.round(bijna.nu / bijna.doel * 100)}%"></i></span></span>` : '<span class="sub">Bekijk alle medailles</span>'}</span></button>`;
}
function medailleScherm() {
  $('#titel').textContent = 'Medailles';
  const l = medLijst(), bew = medBewaard(), heb = l.filter(m => m.heb).length;
  let h = `<div class="stats"><div class="stat"><span>Behaald</span><b>${heb}</b><small>van ${l.length}</small></div><div class="stat"><span>Kasteelpunten</span><b>${heb}</b><small>uit medailles</small></div><div class="stat"><span>Verborgen</span><b>${l.filter(m => m.verborgen && m.heb).length}/${l.filter(m => m.verborgen).length}</b><small>gevonden</small></div></div>`;
  h += `<div id="medgroep"></div>`;
  Object.entries(FM.SOORTEN).forEach(([s, naam]) => {
    const ms = l.filter(m => m.soort === s);
    h += `<h2>${esc(naam)} <small>${ms.filter(m => m.heb).length} van ${ms.length}</small></h2><div class="medgrid">${ms.map(m => {
        if (m.verborgen && !m.heb) return `<div class="med nee"><span class="me">❓</span><b>Verborgen</b><small>Ontdek hem zelf</small></div>`;
        return `<div class="med ${m.heb ? 'ja' : 'nee'}"><span class="me">${m.e}</span><b>${esc(m.naam)}</b><small>${esc(m.uitleg)}</small>${m.heb ? `<em>${bew[m.id] ? datum(bew[m.id], { day: 'numeric', month: 'short', year: 'numeric' }) : 'behaald'}</em>` : m.doel > 1 ? `<span class="balk"><i style="width:${Math.round(m.nu / m.doel * 100)}%"></i></span><em>${F.fmt(m.nu, 0)} / ${F.fmt(m.doel, 0)}</em>` : ''}</div>`;
      }).join('')}</div>`;
  });
  h += `<p class="muted small">Elke medaille geeft 1 kasteelpunt in Royal Lounge Castle (met een speler: naam en avatar) en telt mee voor de badges Sporter, Atleet, Krachtpatser en Olympiër. In het kasteel ziet iedereen welke medailles je haalde (bij je badges).</p>`;
  main.innerHTML = h;
  main.oninput = null; main.onclick = null;
  if (FG && FG.aan()) {
    const box = $('#medgroep');
    box.innerHTML = '<div class="muted small">Medailles uit je Samen-groepen ophalen…</div>';
    FG.medailles().then(lijst => {
      if (!box.isConnected) return;
      const anderen = lijst.filter(x => !x.ik).slice(0, 12);
      box.innerHTML = `<h2>In je Samen-groepen</h2><div class="card pr-lijst">${anderen.length ? anderen.map(x => `<div>${esc(x.e || '🏅')} <b>${esc(x.wie)}</b> haalde ${esc(x.naam)}<small>${datum(x.op || x.t)} · ${esc(x.groep)}</small></div>`).join('') : '<div class="leeg" style="border:0">Nog niemand anders in je groepen heeft een medaille gedeeld.</div>'}</div>`;
    }).catch(() => { if (box.isConnected) box.innerHTML = ''; });
  }
}
// ---------------------------------------------------------------- hoe sterk ben je?
function krachtLifts() {
  const v = FM.vergelijk(trs(), mets(), { geslacht: instel().geslacht, koppel: instel().koppel, nu: nu() });
  const l = {};
  v.forEach(x => { if (x.e1 && x.rel) l[x.lift] = { e1: Math.round(x.e1 * 10) / 10, max: x.max || 0, rel: Math.round(x.rel * 1000) / 1000 }; });
  return l;
}
/** Krachtcijfers delen met je Samen-groepen (alleen als je dat aanzette, en alleen als ze veranderd zijn). */
function krachtDelen(meteen) {
  if (!FG || !FG.aan()) return;
  const aan = !!instel().delenKracht;
  const l = aan ? krachtLifts() : {}, tekst = JSON.stringify([l, instel().geslacht]);
  if (D.get('fit-kracht-gedeeld', '') === tekst && !meteen) return;
  if (!aan && !D.get('fit-kracht-gedeeld', '')) return;
  FG.kracht(l, instel().geslacht).then(n => { if (n) D.set('fit-kracht-gedeeld', tekst); }).catch(() => {});
}
/** De cijfers en de niveaubalk van één lift. */
function liftCijfers(x, std, pos, wie) {
  return `<div class="stats s2" style="margin-top:8px"><div class="stat"><span>Geschatte 1RM${x.oud ? ' (ouder dan 3 mnd)' : ''}</span><b>${x.e1 ? kg(x.e1) : '–'}</b><small>${x.plekE1 ? 'sterker dan ±' + x.plekE1.pct + '% van wie traint · ' + esc(x.plekE1.niveau) : ''}</small></div>
      <div class="stat"><span>Echte max</span><b>${x.max ? kg(x.max) : '–'}</b><small>${x.plekMax ? 'sterker dan ±' + x.plekMax.pct + '% · ' + esc(x.plekMax.niveau) : 'nog geen set van 1 herhaling'}</small></div></div>
      <div class="niveaubalk">${std.map((s, i) => `<span class="nv" style="left:${pos(s)}%"><i></i><small>${['B', 'N', 'G', 'A', 'E'][i]}</small></span>`).join('')}
        <span class="mk normaal" style="left:${pos(x.normaal)}%" title="Normale mens">🚶</span><span class="mk sporter" style="left:${pos(x.sporter)}%" title="Sporter">🏃</span>
        ${x.e1 ? `<span class="mk jij" style="left:${pos(x.e1)}%" title="Jij (geschat)">⭐</span>` : ''}${x.max ? `<span class="mk max" style="left:${pos(x.max)}%" title="Jij (echte max)">🔺</span>` : ''}</div>
      <div class="small" style="margin-top:8px;line-height:1.5">${x.e1 ? `Je geschatte 1RM is <b>${F.fmt(x.xNormaal, 1)}×</b> die van een normale ${wie} (${kg(x.normaal)}) en <b>${F.fmt(x.xSporter, 2)}×</b> die van een gemiddelde sporter (${kg(x.sporter)}).` : ''} ${x.rel ? `Dat is ${F.fmt(x.rel, 2)}× je lichaamsgewicht.` : ''}</div>`;
}
/** Eén lift bij Hoe sterk ben je?: je 1RM en echte max, met de niveaus en de vergelijking. */
function liftKaart(x, wie) {
  let h = '';
  const std = x.std, max = std ? std[4] * 1.12 : 1, pos = kgw => Math.max(0, Math.min(100, kgw / max * 100));
  h += `<div class="card vgl"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font:800 17px var(--f-display)">${esc(x.liftNaam)}</b><button class="chip" type="button" data-koppel="${x.lift}">${x.oef ? esc(x.oef) : 'Kies oefening'}</button></div>`;
  if (!x.oef) h += `<div class="muted small" style="margin-top:6px">Nog geen oefening herkend (bv. ‘${esc(FM.LIFT[x.lift].voorbeeld)}’). Tik op Kies oefening om er zelf een te koppelen.</div>`;
  else if (!x.e1 && !x.max) h += `<div class="muted small" style="margin-top:6px">Nog geen set tot 12 herhalingen met volledige ROM.</div>`;
  if (x.std && (x.e1 || x.max)) h += liftCijfers(x, std, pos, wie);
  return h + `</div>`;
}
/** Kiezen welke van je oefeningen bij een lift hoort (bv. welke bankdrukken is). */
function koppelSheet(lift) {
  const oefs = F.oefeningen(trs());
  const sh = sheet('Welke oefening is ' + FM.LIFT[lift].naam + '?', `<div class="list">${oefs.map(o => `<button class="row" type="button" data-o="${esc(o.naam)}"><span class="grow"><b>${esc(o.naam)}</b><span class="sub">${o.n}× gedaan</span></span></button>`).join('') || '<div class="leeg">Nog geen oefeningen.</div>'}<button class="row" type="button" data-o=""><span class="grow"><b>Automatisch herkennen</b></span></button></div>`, [{ label: 'Annuleren', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', ev => { const b = ev.target.closest('[data-o]'); if (!b) return; const kp = Object.assign({}, instel().koppel); if (b.dataset.o) kp[lift] = b.dataset.o; else delete kp[lift]; zetInstel({ koppel: kp }); sh.close(null); render(); });
}
/** De ranglijst met je Samen-groepen (per kilo lichaamsgewicht). */
function toonRang(ins) {
  const box = $('#w2rang');
  box.innerHTML = '<div class="muted small">Ophalen…</div>';
  FG.krachten().then(deel => {
    if (!box.isConnected) return;
    if (!ins.delenKracht) deel = deel.filter(p => !p.ik).concat([{ naam: 'Jij', ik: true, geslacht: ins.geslacht, lifts: krachtLifts() }]);
    const lifts = FM.LIFTS.filter(l => FM.ranglijst(deel, l.id).length > 1);
    box.innerHTML = (ins.delenKracht ? '' : `<div class="notice">Je eigen cijfers zie alleen jij hier. <button class="btn q" type="button" id="rdeel" style="margin-top:8px">Mijn cijfers delen met mijn groepen</button></div>`) +
      (lifts.length ? lifts.map(l => `<div class="card"><b>${esc(l.naam)}</b> <small class="muted">e1RM per kilo lichaamsgewicht</small><table class="tabel" style="margin-top:6px">${FM.ranglijst(deel, l.id).map((p, i) => `<tr${p.ik ? ' style="font-weight:800"' : ''}><td>${i + 1}. ${esc(p.naam)}${p.geslacht === 'vrouw' ? ' ♀' : ''}</td><td class="r">${F.fmt(p.rel, 2)}×</td><td class="r">${F.fmt(p.e1, 1)} kg</td><td class="r">${p.max ? 'max ' + F.fmt(p.max) : ''}</td></tr>`).join('')}</table></div>`).join('')
        : '<div class="leeg">Nog niemand anders in je groepen deelt krachtcijfers. Zet het aan in Fitness › tandwiel › Krachtcijfers delen.</div>');
  }).catch(() => { if (box.isConnected) box.innerHTML = '<div class="leeg">Ophalen lukte niet. Geen internet?</div>'; });
}
/** Eerst vragen met welk geslacht je je wilt vergelijken. */
function geslachtVraag() {
  main.innerHTML = `<div class="card"><b>Eerst één vraag</b><p class="muted" style="margin:6px 0 10px">Krachtstandaarden verschillen per geslacht. Met welke wil je je vergelijken?</p><div class="seg">${[['man', 'Man'], ['vrouw', 'Vrouw']].map(([k, n]) => `<button type="button" data-gs="${k}">${n}</button>`).join('')}</div></div>`;
  main.onclick = e => { const b = e.target.closest('[data-gs]'); if (b) { zetInstel({ geslacht: b.dataset.gs }); render(); } };
}
const groepenAan = () => Boolean(FG && FG.aan());
function vergelijkScherm() {
  $('#titel').textContent = 'Hoe sterk ben je?';
  const ins = instel();
  if (!ins.geslacht) return geslachtVraag();
  const v = FM.vergelijk(trs(), mets(), { geslacht: ins.geslacht, koppel: ins.koppel, nu: nu() });
  const bw = v[0] ? v[0].bw : 0, wie = ins.geslacht === 'vrouw' ? 'vrouw' : 'man';
  let h = `<p class="muted" style="margin:0">Vergeleken met ${wie === 'vrouw' ? 'vrouwen' : 'mannen'} van ${bw ? F.fmt(bw, 1) + ' kg' : 'jouw gewicht'}. <b>Normale mens</b> = iemand die niet traint maar de oefening goed kan doen; <b>sporter</b> = de middelste van de mensen die trainen.</p>`;
  if (!bw) h += `<div class="notice">Vul eerst je lichaamsgewicht in (Lichaam), dan kan de app je vergelijken.</div>`;
  v.forEach(x => { h += liftKaart(x, wie); });
  h += `<div class="legenda" style="justify-content:flex-start"><span>🚶 normale mens</span><span>🏃 sporter</span><span>⭐ jij, geschat</span><span>🔺 jij, echte max</span><span>B N G A E = beginner … elite</span></div>`;
  h += `<h2>Met je Samen-groepen</h2><div id="w2rang">${groepenAan() ? '' : '<div class="leeg">Zit je in een Samen-groep, dan zie je hier een ranglijst met de mensen uit je groepen (per kilo lichaamsgewicht).</div>'}</div>`;
  h += `<p class="muted small">Bron krachtstandaarden: Strength Level (strengthlevel.com), per geslacht en lichaamsgewicht, opgehaald december 2026. De geschatte 1RM is je beste van de laatste 3 maanden (formule van Wathan, volledige ROM); de echte max is je zwaarste set van 1 herhaling.</p>`;
  main.innerHTML = h;
  main.oninput = null;
  main.onclick = async e => {
    const k = e.target.closest('[data-koppel]');
    if (k) return koppelSheet(k.dataset.koppel);
    if (e.target.closest('#rdeel')) { zetInstel({ delenKracht: true }); D.set('fit-kracht-gedeeld', ''); krachtDelen(true); toast('Je krachtcijfers gaan naar je Samen-groepen'); setTimeout(render, 1500); }
  };
  if (groepenAan()) toonRang(ins);
}
