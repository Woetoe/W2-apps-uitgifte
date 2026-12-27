// planten: het script van de pagina. Rekenwerk in planten.js, dialogen in bladen.js, plattegrond in kaart.js.
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, P = window.Planten, B = window.W2PlantBlad, K = window.W2Kelder;
$('#back').innerHTML = icon('back');
$('#inst').innerHTML = '<span aria-hidden="true" style="font-size:21px">🔔</span>';
$('#fab').innerHTML = icon('camera');
D.recent('planten');

const KEY = 'planten', HER = 'planten-herinnering';
const fotos = D.idb('w2-planten-foto');
let data = P.leegData(D.get(KEY, null));
let tab = D.get('planten-tab', 'water'), openId = null, verdieping = 0, bewerkKaart = false, deel = null, gevraagd = false;
const app = $('#app');

// ---------------------------------------------------------------- hulpjes
const S = () => window.Samen && Samen.cfg ? Samen : null;
const { ik, mijnNaam } = K.samen({ veld: 'plant', data: () => ({ beoord: [] }) });
const mij = () => ({ id: ik(), naam: mijnNaam() });
const vandaag = () => D.date.today();
const weer = () => window.W2Weer ? P.weerVan(W2Weer.laatste(D), vandaag()) : null;
const plant = id => data.planten.find(p => p.id === id);
const kamerVan = p => data.kamers.find(k => k.id === p.kamer);
const status = p => P.waterStatus(data, p, vandaag(), weer());
const datumNl = d => D.date.nice(d, { weekday: 'short', day: 'numeric', month: 'short' });
const cap = s => s[0].toUpperCase() + s.slice(1);

function bewaar() {
  D.set(KEY, data);
  if (deel) deel.push();
  P.bijwerken();
  render();
}
/** Alleen het gewijzigde moment noteren op de plant (Samen ziet dan dat hij veranderd is). */
const raak = p => { p.t = Date.now(); };

function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel({
    kind: 'planten',
    lees: async () => P.naarStukjes(data),
    schrijf: async map => {
      const oud = data.planten;
      data = P.uitStukjes(map);
      const inGebruik = new Set(data.planten.map(p => p.foto));
      oud.forEach(p => { if (p.foto && !inGebruik.has(p.foto)) fotos.del(p.foto).catch(() => {}); });
      if (openId && !plant(openId)) openId = null;
      D.set(KEY, data); P.bijwerken(); render(); vraagHerinnering();
    },
    bestanden: x => x && x.foto && x.zorg ? [{ id: 'pl-' + x.foto, naam: x.naam, mime: 'image/jpeg', get: async () => (await fotos.get(x.foto)) || '', put: v => fotos.put(x.foto, v) }] : [],
    bestandBinnen: () => hydrate()
  });
  W2Deel.badge();
}
const plaatje = (p, cls) => p.foto ? `<img class="${cls || ''}" data-ph="${esc(p.foto)}" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">` : esc(p.emoji || '🪴');
async function hydrate() {
  for (const img of $$('img[data-ph]')) { const v = await fotos.get(img.dataset.ph).catch(() => null); if (v) img.src = v; }
}

// ---------------------------------------------------------------- tekenen: de drie tabbladen
function render() {
  const p = openId && plant(openId);
  $('#fab').hidden = !!p || !data.planten.length;
  $('#titel').textContent = p ? p.naam : 'Planten';
  if (p) app.innerHTML = plantHtml(p);
  else {
    app.innerHTML = (data.planten.length || data.kamers.length ? `<div class="seg" id="tabs">${[['water', 'Water'], ['planten', 'Per kamer'], ['huis', 'Plattegrond']].map(([id, t]) => `<button type="button" data-tab="${id}" class="${tab === id ? 'on' : ''}">${t}</button>`).join('')}</div>` : '') +
      (tab === 'huis' ? huisHtml() : !data.planten.length ? leegHtml() : tab === 'planten' ? kamersHtml() : waterHtml());
    if (tab === 'huis') koppelKaart();
  }
  hydrate();
}
function leegHtml() {
  return `<div class="empty"><b>Welke planten heb je?</b>${P.ai.klaar() ? 'Maak een foto. Claude herkent de plant, jij zegt waar hij staat, en de app rekent uit wanneer hij water nodig heeft.' : 'Zet Claude aan om planten op een foto te herkennen, of zoek je plant zelf op naam.'}
    <div class="btns"><button class="btn q" type="button" data-a="zoek">${icon('search')}Op naam</button><button class="btn" type="button" data-a="foto">${icon('camera')}Foto</button></div></div>`;
}
function wanneerTekst(s) {
  if (s.regen) return 'Regen geeft vandaag water';
  if (s.onbekend) return 'Voel of de aarde droog is';
  if (s.over < 0) return `Had ${-s.over === 1 ? 'gisteren' : -s.over + ' dagen geleden'} water nodig`;
  return s.over === 0 ? 'Vandaag water' : cap(D.date.rel(s.over)) + ' water';
}
function rij(p, s) {
  const k = kamerVan(p), nu = s.over <= 0;
  return `<div class="row" data-p="${esc(p.id)}"><div class="ico">${plaatje(p)}</div><div class="grow"><b>${esc(p.naam)}</b><span class="sub${nu ? ' nu' : ''}">${esc(wanneerTekst(s))}</span>${k ? `<span class="sub">${esc(k.naam)}</span>` : ''}</div>
    ${nu ? `<button type="button" class="drup" data-water="${esc(p.id)}" aria-label="${esc(p.naam)} heeft water gekregen">💧</button>` : ''}</div>`;
}
const metStatus = l => l.map(p => [p, status(p)]).sort((a, b) => a[1].datum.localeCompare(b[1].datum) || a[0].naam.localeCompare(b[0].naam, 'nl'));
function waterHtml() {
  const alle = metStatus(data.planten), nu = alle.filter(x => x[1].over <= 0), straks = alle.filter(x => x[1].over > 0);
  const mest = data.planten.filter(p => { const m = P.mestStatus(data, p, vandaag()); return m && m.over <= 0; });
  return `${reisKaart()}${nu.length ? `<h2>Nu water <small>${nu.length}</small></h2><div class="list">${nu.map(x => rij(...x)).join('')}</div>${nu.length > 1 ? `<button class="btn q wide" type="button" data-a="alles">💧 Alles heeft water gehad</button>` : ''}` : '<div class="card acc"><b>Alles heeft genoeg water</b></div>'}
    ${voedingTip(mest)}
    ${straks.length ? `<h2>Straks</h2><div class="list">${straks.map(x => rij(...x)).join('')}</div>` : ''}${herinnerKaart()}${agendaKaart()}`;
}
/** Ga je op reis (Reizen)? Wie water nodig heeft voor vertrek, en wie het niet redt zonder oppas. */
const reisDag = d => D.date.nice(d, { weekday: 'short', day: 'numeric', month: 'short' });
function reisKaart() {
  const r = P.reisNu(D.get('dash-reizen', []), vandaag()); if (!r || !data.planten.length) return '';
  const v = P.vakantie(data, r, vandaag(), weer()), weg = r.van < vandaag(), n = l => esc(l.map(x => x.p.naam).join(', '));
  if (!v.vooraf.length && !v.oppas.length) return `<div class="card"><b>${esc(r.emoji || '✈️')} ${esc(r.naam)}</b><div class="muted">Al je planten redden het tot je terug bent.</div></div>`;
  return `<div class="card acc"><b>${esc(r.emoji || '✈️')} ${weg ? 'Terwijl jullie weg zijn' : 'Voor je weggaat'}: ${esc(r.naam)}</b>
    ${weg ? '' : `<div style="margin-top:6px">💧 Geef ${v.vooraf.length + v.oppas.length === data.planten.length ? 'al je planten' : n(v.vooraf.concat(v.oppas))} water op ${esc(reisDag(r.van))}, vlak voor je gaat.</div>`}
    ${v.oppas.length ? `<div style="margin-top:6px">🧑‍🌾 ${v.oppas.length === 1 ? 'Deze redt' : 'Deze redden'} het niet tot ${esc(reisDag(r.tot))}: ${n(v.oppas)}.</div><div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-a="oppas">Briefje voor de oppas</button></div>` : v.vooraf.length ? '<div class="muted small" style="margin-top:6px">Daarna redden ze het tot je terug bent.</div>' : ''}</div>`;
}
/** Voeding: wie nu of binnen drie dagen, en of er nog plantenvoeding in huis is (doorstroom naar Boodschappen). */
function voedingTip(mest) {
  const straks = P.mestBinnen(data, vandaag(), 3).filter(x => x.over > 0);
  if (!mest.length && !straks.length) return '';
  const st = S() && window.W2Stroom ? W2Stroom.stand(Samen, P.VOEDING.key) : { s: '' };
  return `<div class="card"><b>🧪 Voeding</b>${mest.length ? `<div class="muted">Doe bij de volgende keer plantenvoeding in het water voor ${esc(mest.map(p => p.naam).join(', '))}.</div>` : ''}
    ${straks.length ? `<div class="muted">${esc(cap(D.date.rel(straks[0].over)))}: ${esc(straks.map(x => x.p.naam).join(', '))}.</div>` : ''}${voedingStand(st)}</div>`;
}
function voedingStand(st) {
  if (st.s === 'lijst') return `<a class="regel" style="padding-bottom:0;text-decoration:none;color:inherit" href="../samen/index.html#l=${encodeURIComponent(st.id)}"><div class="grow">🛒 Plantenvoeding staat op ${esc(st.lijst)}</div><span class="muted">›</span></a>`;
  return st.lijst ? '<div class="regel" style="padding-bottom:0"><div class="grow muted small">Fles leeg?</div><button class="btn q" type="button" data-a="voedingop">Op de lijst</button></div>' : '';
}
function herinnerKaart() {
  const h = D.get(HER, null), t = P.instelling(h);
  const tekst = { dag: `Eén melding per dag, rond ${t.tijd}`, week: `Vaste waterdag, rond ${t.tijd}`, plant: 'Een melding per plant', uit: 'Je krijgt geen meldingen' }[t.modus] || 'Nog niet ingesteld';
  return `<div class="card"><div class="regel" style="padding:0"><div class="grow"><b>🔔 Jouw herinnering</b><div class="muted small">${esc(tekst)}</div></div><button class="btn q" type="button" data-a="herinner">Instellen</button></div></div>`;
}
/** Agenda en widget: alleen in de Android-app (native 25). */
function agendaKaart() {
  if (!window.W2 || !W2.notify || !W2.notify.available()) return '';
  if (!W2.agenda.available()) return '<div class="card"><b>📅 Agenda en widget</b><div class="muted small">Installeer de nieuwe app-versie om je planten in je agenda en op je startscherm te zetten.</div></div>';
  const a = (D.get(HER, null) || {}).agenda, mag = W2.agenda.status() === 'ok';
  return `<div class="card"><div class="regel" style="padding-top:0"><div class="grow"><b>📅 In je agenda</b><div class="muted small">${a ? (mag ? `Gekoppeld aan ${esc(a.naam)}` : 'De app mag niet meer in je agenda') : 'Niet gekoppeld'}</div></div><button class="btn q" type="button" data-a="agenda">${a ? 'Wijzigen' : 'Koppelen'}</button></div>
    <div class="regel" style="padding-bottom:0"><div class="grow"><b>📱 Widget</b><div class="muted small">Op je startscherm zien wie water nodig heeft</div></div><button class="btn q" type="button" data-a="widget">Toevoegen</button></div></div>`;
}
function kamersHtml() {
  const groepen = data.kamers.map(k => [k, data.planten.filter(p => p.kamer === k.id)]).concat([[null, data.planten.filter(p => !kamerVan(p))]]).filter(([k, l]) => k || l.length);
  return groepen.map(([k, l]) => `<h2>${k ? `${esc(k.emoji || '')} ${esc(k.naam)}` : 'Zonder kamer'} <small>${l.length}</small></h2>
    ${l.length ? `<div class="list">${metStatus(l).map(x => rij(...x)).join('')}</div>` : '<div class="muted small" style="padding-top:8px">Nog geen planten</div>'}
    ${k ? `<button class="lnk" type="button" data-kbewerk="${esc(k.id)}">${k.buiten ? 'Buiten' : (k.ramen || []).length ? 'Ramen: ' + esc(k.ramen.map(r => P.RAMEN[r]).join(', ')) : 'Ramen invullen'}</button>` : ''}`).join('') + '<button class="btn q wide" type="button" data-a="kamer">Kamer toevoegen</button>';
}

// ---------------------------------------------------------------- tekenen: plattegrond
function huisHtml() {
  const lagen = [...new Set(data.kamers.map(k => k.v || 0))].sort();
  if (!lagen.includes(verdieping)) verdieping = lagen[0] || 0;
  if (!data.kamers.length) return `<div class="empty"><b>Teken je huis</b>Voeg je kamers toe en sleep ze op hun plek. Daarna sleep je elke plant naar waar hij staat. De app ziet dan zelf hoe ver hij van het raam is.<div><button class="btn" type="button" data-a="kamer">Eerste kamer</button></div></div>`;
  const los = data.planten.filter(p => !kamerVan(p));
  return `${lagen.length > 1 ? `<div class="seg" id="lagen">${lagen.map(v => `<button type="button" data-laag="${v}" class="${v === verdieping ? 'on' : ''}">${v ? v + 'e' : 'Begane grond'}</button>`).join('')}</div>` : ''}
    <div class="muted small">${bewerkKaart ? 'Sleep een kamer naar zijn plek. Trek aan het hoekje om hem groter te maken. Eén vakje is een meter.' : 'Sleep een plant naar waar hij staat. Tik erop om hem te openen.'}</div>
    ${window.W2PlantKaart.html(kaartOpt())}
    <div class="btns"><button class="btn q" type="button" data-a="kamer">Kamer toevoegen</button><button class="btn${bewerkKaart ? '' : ' q'}" type="button" data-a="bewerkkaart">${bewerkKaart ? 'Klaar' : 'Kamers aanpassen'}</button></div>
    <label class="f">Welke kant van de tekening is het noorden?<select class="in" id="noord">${['Boven', 'Rechts', 'Onder', 'Links'].map((t, i) => `<option value="${i}"${i === data.huis.noord ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    ${los.length ? `<div class="card"><b>Nog geen kamer</b><div class="muted">${esc(los.map(p => p.naam).join(', '))}. Open de plant en kies zijn plek.</div></div>` : ''}`;
}
function kaartOpt() {
  return {
    data: () => data, v: verdieping, bewerk: bewerkKaart, dorst: new Set(data.planten.filter(p => status(p).over <= 0).map(p => p.id)), foto: p => plaatje(p),
    openPlant: toon, openKamer: id => { if (bewerkKaart) kamerBlad(id); },
    klaar(p) { bewaar(); if (p) { const n = P.lichtVan(p); toast(`${p.naam}: ${n ? P.LICHT[Math.round(n)].toLowerCase() : 'plek bewaard'}. Water om de ${dagen(status(p).dagen)}.`, 3500); } }
  };
}
function koppelKaart() { const el = $('#kaart'); if (el) window.W2PlantKaart.koppel(el, kaartOpt()); }
const dagen = n => n === 1 ? 'dag' : n + ' dagen';

// ---------------------------------------------------------------- tekenen: één plant
function plantHtml(p) {
  const k = kamerVan(p), s = status(p), z = p.zorg;
  return `<div class="card hero">${p.foto ? plaatje(p, 'foto') : ''}<h2>${esc(p.naam)}</h2><div class="muted">${esc(p.soort)}${p.latijn ? ` · <i>${esc(p.latijn)}</i>` : ''}</div>${k ? `<div class="muted">📍 ${esc(k.naam)}${p.raam && p.raam !== 'geen' && !k.buiten ? `, raam op het ${esc(P.RAMEN[p.raam])}` : ''}</div>` : ''}</div>
    ${waterKaart(p, s)}${lichtKaart(p)}${voedingKaart(p)}${misKaart(p)}${gifKaart(z)}
    ${z.tip || z.plek || z.sproei ? `<div class="card"><h3>Goed om te weten</h3>${z.plek ? `<div>${esc(z.plek)}</div>` : ''}${z.tip ? `<div style="margin-top:6px">${esc(z.tip)}</div>` : ''}${z.sproei ? `<div style="margin-top:6px">${z.sproei === 2 ? 'Sproei hem graag een paar keer per week.' : 'Af en toe sproeien vindt hij fijn.'}</div>` : ''}${z.bron === 'claude' ? '<div class="muted small" style="margin-top:8px">Deze verzorging komt van Claude en is niet nagekeken.</div>' : z.bron === 'zelf' ? '<div class="muted small" style="margin-top:8px">Deze soort kent de app niet. Er wordt gerekend met een gemiddelde kamerplant.</div>' : ''}</div>` : ''}
    ${historieHtml(p)}
    <div class="btns"><button class="btn q" type="button" data-a="plek">Plek en pot</button><button class="btn q" type="button" data-a="nieuwefoto">${icon('camera')}Foto</button><button class="btn danger" type="button" data-a="weg" aria-label="Plant verwijderen">${icon('trash')}</button></div>`;
}
function waterKaart(p, s) {
  const redenen = s.redenen.map(r => `<div class="reden"><span>${esc(r.t)}</span><span>${esc(r.effect)}</span></div>`).join('');
  return `<div class="card acc"><div class="nu-groot">${esc(wanneerTekst(s))}</div><div class="muted">${s.laatst ? `Laatste keer: ${esc(datumNl(s.laatst.d))}${s.laatst.wie !== ik() ? ` door ${esc(s.laatst.naam || 'iemand anders')}` : ''}` : 'Nog niet bijgehouden'}</div>
    <div style="margin:10px 0">${esc(P.DROOG[p.zorg.droog])}. ${P.hoeveel(p) ? `Reken op ongeveer ${esc(P.hoeveel(p))}, of g` : 'G'}iet tot er water onderuit loopt en gooi na een kwartier weg wat in de sierpot staat.</div>
    <div class="btns"><button class="btn" type="button" data-water="${esc(p.id)}">💧 Water gegeven</button></div>
    ${s.over <= 0 ? `<div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-a="nat">Nog nat</button><button class="btn q" type="button" data-a="droog">Was kurkdroog</button></div>` : ''}
    <details style="margin-top:12px"><summary>Nu om de ${dagen(s.dagen)}. Waarom?</summary><div style="margin-top:8px"><div class="reden"><span>Deze soort, in deze tijd van het jaar</span><span>om de ${dagen(s.basis)}</span></div>${redenen}</div></details></div>`;
}
function lichtKaart(p) {
  const n = P.lichtVan(p), o = P.lichtOordeel(p), [a, b] = p.zorg.licht, k = kamerVan(p);
  const beter = o && o !== 'goed' ? P.beterePlek(p, data.kamers) : [];
  const tekst = { goed: 'Hij staat hier goed.', donker: 'Dit is donkerder dan hij graag heeft. Hij groeit langzamer en krijgt daarom minder vaak water.', licht: 'Dit is lichter dan hij graag heeft. Let op verbrande plekken; hij krijgt vaker water.' }[o] || 'Vul zijn plek in, dan rekent de app het licht mee.';
  return `<div class="card"><h3>☀️ Licht</h3>${tekst}
    <div class="meter4" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i >= a && i <= b ? 'past' : ''}"></i>`).join('')}</div>${n != null ? `<div class="lichtpunt" aria-hidden="true"><b style="left:${((n - 1) * 25 + 12.5).toFixed(1)}%">▲</b></div>` : ''}
    <div class="schaal"><span>donker</span><span>halfschaduw</span><span>licht</span><span>volle zon</span></div>
    <div class="muted small" style="margin-top:8px">Groen is wat hij fijn vindt.${n != null ? ' Het pijltje is waar hij nu staat.' : ''}</div>
    ${beter.length ? `<div style="margin-top:10px"><b>Betere plek:</b> ${beter.map(x => `${esc(x.kamer.naam)}, ${esc(P.AFSTAND[x.afstand].toLowerCase())} bij het raam op het ${esc(P.RAMEN[x.raam])}`).join('; of ')}.</div>` : o && o !== 'goed' && k && !(k.ramen || []).length ? '<div class="muted small" style="margin-top:8px">Vul bij je kamers in waar de ramen zitten, dan zoekt de app een betere plek.</div>' : ''}</div>`;
}
function voedingKaart(p) {
  const m = P.mestStatus(data, p, vandaag()), v = P.verpotStatus(data, p, vandaag()), vl = P.laatste(data, p.id, 'verpot');
  const wanneer = x => x.over <= 0 ? 'Nu een goed moment' : cap(D.date.rel(x.over));
  return `<div class="card"><h3>🧪 Voeding en verpotten</h3>
    <div class="regel"><div class="grow"><b>Voeding</b><div class="muted small">${m ? `${esc(wanneer(m))}. Van maart tot en met september om de ${m.weken} weken.` : 'Heeft hij niet nodig.'}</div></div>${m ? '<button class="btn q" type="button" data-a="mest">Gegeven</button>' : ''}</div>
    <div class="regel"><div class="grow"><b>Verpotten</b><div class="muted small">${v ? `${esc(wanneer(v))}. Laatste keer: ${esc(D.date.nice(vl.d, { month: 'long', year: 'numeric' }))}.` : `Om de ${p.zorg.verpot} jaar, in het voorjaar.`}</div></div><button class="btn q" type="button" data-a="verpot">Verpot</button></div></div>`;
}
function gifKaart(z) {
  const g = z.gif || {}, vak = (naam, n) => `<div class="g${n == null ? '' : n}"><b aria-hidden="true">${n == null ? '?' : n === 2 ? '☠️' : n === 1 ? '⚠️' : '✓'}</b>${naam}<br>${n == null ? 'onbekend' : esc(P.GIF[n])}</div>`;
  const iets = [g.kind, g.kat, g.hond].some(n => n == null || n > 0);
  return `<div class="card"><h3>Giftig?</h3><div class="gif">${vak('Kinderen', g.kind)}${vak('Katten', g.kat)}${vak('Honden', g.hond)}</div>
    <div class="muted small" style="margin-top:10px">${z.bron === 'claude' ? 'Dit komt van Claude en is niet nagekeken. Zoek het na als je kinderen of huisdieren hebt. ' : 'Dit geldt alleen als de herkenning klopt. '}${iets ? 'Heeft een kind ervan gegeten? Bel de huisarts, of 112 bij ernstige klachten. Bij een huisdier: bel de dierenarts.' : ''}</div></div>`;
}
function misKaart(p) {
  const x = p.diag;
  return `<div class="card"><h3>🔎 Wat is er mis?</h3>${x ? `<div class="muted small">${esc(datumNl(x.d))}</div><b>${esc(x.gezond ? 'Ziet er gezond uit' : x.kop)}</b>${x.zeker < 0.6 ? ' <span class="pill warn">Claude twijfelt</span>' : ''}<div style="margin-top:6px">${esc(x.uitleg)}</div>
      ${x.doen.length ? `<ol class="doen">${x.doen.map(d => `<li>${esc(d)}</li>`).join('')}</ol>` : ''}${x.nakijken ? `<div class="muted small">Zelf nakijken: ${esc(x.nakijken)}</div>` : ''}${x.besmettelijk ? '<div class="notice" style="margin-top:8px">Zet hem voorlopig apart van je andere planten.</div>' : ''}
      ${x.water !== 'gelijk' && !x.toegepast ? `<button class="btn q wide" type="button" data-a="advies" style="margin-top:10px">Voortaan ${x.water === 'minder' ? 'minder' : 'vaker'} water geven</button>` : ''}` : '<div class="muted">Gele, bruine of slappe bladeren, of beestjes? Maak een foto en Claude kijkt mee.</div>'}
    <button class="btn q wide" type="button" data-a="${P.ai.klaar() ? 'mis' : 'claude'}" style="margin-top:10px">${P.ai.klaar() ? icon('camera') + (x ? 'Nieuwe foto' : 'Foto maken') : 'Claude aanzetten'}</button></div>`;
}
function historieHtml(p) {
  const alles = data.beurten.filter(b => b.plant === p.id).flatMap(b => ['water', 'mest', 'verpot'].flatMap(w => (b[w] || []).map(d => ({ d, w, b })))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 12);
  if (!alles.length) return '';
  const T = { water: '💧 Water', mest: '🧪 Voeding', verpot: '🪴 Verpot' };
  return `<details class="card"><summary>Geschiedenis</summary>${alles.map(x => `<div class="regel"><div class="grow">${T[x.w]}<div class="muted small">${esc(datumNl(x.d))}${x.b.wie !== ik() ? ' · ' + esc(x.b.naam || '') : ''}</div></div>${x.b.wie === ik() ? `<button class="ib" type="button" data-ongedaan="${x.w}" data-d="${esc(x.d)}" aria-label="Weghalen">${icon('x')}</button>` : ''}</div>`).join('')}</details>`;
}

// ---------------------------------------------------------------- plant toevoegen
async function viaFoto() {
  if (!P.ai.klaar() && !(await claudeAan())) return viaNaam();
  const kies = await sheet('Plant scannen', '<div>Zet één plant in beeld, met de bladeren en de hele pot goed zichtbaar. Leg een pen of klantenkaart naast de pot, dan schat Claude de potmaat beter.</div>', [{ label: icon('image') + 'Galerij', value: 'gal', kind: 'q' }, { label: icon('camera') + 'Camera', value: 'cam' }]).done;
  if (!kies.value) return;
  const f = await K.pickFoto(kies.value === 'cam');
  if (!f) return;
  const r = await vraagClaude('Claude bekijkt je plant…', f.klein, () => P.ai.herken(f.groot));
  if (r === null) return;   // gestopt
  if (!r || !r.isPlant) { if (r) toast('Claude ziet geen plant op de foto. Zoek hem op naam.', 4500); return viaNaam(f); }
  const keus = await B.herkend(r, f.klein);
  if (!keus) return;
  if (keus === 'zoek') return viaNaam(f);
  if (keus.andere) return metNaam(keus.andere.naam, keus.andere.latijn, f);
  return plaatsNieuw(keus, f);
}
/** Vraag aan Claude met een wachtblad. Geeft het antwoord, null als je stopte, of false bij een fout (melding getoond). */
async function vraagClaude(tekst, img, doe) {
  const v = K.wacht(tekst, 'Meestal een paar seconden', img);
  try { const r = await doe(); if (v.weg) return null; v.close(); return r; }
  catch (e) { if (v.weg) return null; v.close('fout'); toast(e.message || String(e), 5000); return false; }
}
async function claudeAan() {
  const r = await sheet('Planten herkennen', '<div>Om een plant op een foto te herkennen moet Claude aan staan. Je kunt de plant ook zelf op naam zoeken.</div>', [{ label: 'Op naam', value: null, kind: 'q' }, { label: 'Claude aanzetten', value: 'ai' }]).done;
  return r.value === 'ai' && await P.ai.instellen() && P.ai.klaar();
}
async function viaNaam(f) {
  const r = await B.zoekSoort('');
  if (!r) return;
  const s = r.id && P.SOORTEN.find(x => x.id === r.id);
  if (s) return plaatsNieuw({ soort: s.naam, latijn: s.latijn, emoji: s.emoji, zorg: P.zorgVan(s) }, f);
  return metNaam(r.naam, '', f);
}
/** Een naam buiten de herkenning om: eerst onze lijst, dan Claude, anders een gemiddelde kamerplant. */
async function metNaam(naam, latijn, f) {
  const s = P.soortBij(naam, latijn);
  if (s) return plaatsNieuw({ soort: s.naam, latijn: s.latijn, emoji: s.emoji, zorg: P.zorgVan(s) }, f);
  let r = false;
  if (P.ai.klaar()) r = await vraagClaude('Claude zoekt de verzorging…', '', () => P.ai.opNaam(latijn ? `${naam} (${latijn})` : naam));
  if (r === null) return;
  if (r && r.isPlant) return plaatsNieuw(r, f);
  return plaatsNieuw({ soort: naam, latijn: latijn || '', emoji: '🪴', zorg: JSON.parse(JSON.stringify(P.ONBEKEND)) }, f);
}
function vrijeNaam(soort) {
  let n = soort, i = 2;
  while (data.planten.some(p => p.naam === n)) n = `${soort} ${i++}`;
  return n;
}
async function plaatsNieuw(r, f) {
  const p = { id: D.uid(), naam: vrijeNaam(r.soort), soort: r.soort, latijn: r.latijn || '', emoji: r.emoji || '🪴', zorg: r.zorg, sinds: vandaag(), corr: 1, kamer: D.get('planten-kamer', '') };
  const k = kamerVan(p);
  if (k && (k.ramen || []).length) p.raam = k.ramen[0];
  if (r.pot) { p.pot = r.pot.cm; p.terra = r.pot.terra; }
  const b = await B.plek(p, data, true, r.pot);
  if (!b) return;
  if (f) { p.foto = D.uid(); await fotos.put(p.foto, f.klein); }
  data.planten.push(p);
  zetPlek(p, b);
  if (b.laatst !== '?') P.gedaan(data, p.id, 'water', P.plus(vandaag(), -b.laatst), mij());
  openId = p.id;
  bewaar(); scrollTo(0, 0);
  vraagHerinnering();
}
function nieuweKamer(v) {
  const maat = { w: 6, h: 6 }, laag = v.v || 0;
  const k = Object.assign({ id: D.uid(), ramen: [], v: laag, t: Date.now() }, maat, P.vrijePlek(data.kamers, laag, maat.w, maat.h), v);
  data.kamers.push(k);
  return k;
}
/** Wat in het blad Plek en pot gekozen is op de plant zetten; de plattegrond schuift mee. */
function zetPlek(p, b) {
  const v = b.velden, anders = v.kamer !== p.kamer || v.raam !== p.raam || v.afstand !== p.afstand || b.nieuweKamer;
  if (b.nieuweKamer) v.kamer = nieuweKamer({ naam: b.nieuweKamer, emoji: B.kamerEmoji(b.nieuweKamer), buiten: /balkon|tuin|terras/i.test(b.nieuweKamer) }).id;
  Object.assign(p, v);
  if (!p.licht) delete p.licht;
  const k = kamerVan(p);
  if (k && P.KANT.includes(p.raam) && !(k.ramen || []).includes(p.raam) && !k.buiten) { k.ramen = (k.ramen || []).concat(p.raam); k.t = Date.now(); }
  if (k && (anders || p.rx == null)) Object.assign(p, P.plekBij(k, p.raam, p.afstand, data.huis.noord, data.planten.filter(x => x.kamer === k.id && x !== p).length));
  D.set('planten-kamer', p.kamer);
  raak(p);
}

// ---------------------------------------------------------------- kamers
async function kamerBlad(id) {
  const k = id ? data.kamers.find(x => x.id === id) : null;
  const r = await B.kamer(k || { v: verdieping }, !k);
  if (!r) return;
  if (r === 'weg') { data.kamers = data.kamers.filter(x => x !== k); data.planten.forEach(p => { if (p.kamer === k.id) { p.kamer = ''; raak(p); } }); }
  else if (k) {
    if ((k.v || 0) !== r.v) Object.assign(k, P.vrijePlek(data.kamers.filter(x => x !== k), r.v, k.w, k.h));
    Object.assign(k, r, { t: Date.now() });
  } else { nieuweKamer(r); verdieping = r.v; }
  bewaar();
}

// ---------------------------------------------------------------- herinneringen (ieder voor zich, op dit toestel)
async function herinner() {
  const h = await B.herinnering(D.get(HER, null), data.planten);
  if (!h) return;
  const was = D.get(HER, null);
  if (was && was.agenda) h.agenda = was.agenda;
  D.set(HER, h);
  P.bijwerken(); render();
  if (h.modus === 'uit') return;
  if (!(window.W2 && W2.notify && W2.notify.available())) return toast('Meldingen werken alleen in de Android-app. Hier zie je wel altijd wat er water moet.', 5000);
  const st = await W2.notify.ask();
  toast(st === 'ok' ? 'Je krijgt een melding als er water nodig is.' : 'Meldingen staan nog uit voor W2 Apps. Zet ze aan in de instellingen van je telefoon.', 4500);
}
/** Koppelen aan een agenda op de telefoon (Google, Samsung …): toestemming, agenda kiezen, meteen invullen. */
async function agendaKoppel() {
  const st = await W2.agenda.vraag();
  if (st !== 'ok') return toast('W2 Apps mag nog niet in je agenda. Zet Agenda aan bij de rechten van de app.', 5000);
  const lijst = W2.agenda.lijst(), her = D.get(HER, null) || {};
  if (!lijst.length) return toast('Er staat geen agenda op deze telefoon waar W2 Apps in mag schrijven.', 5000);
  const k = await B.agenda(lijst, her.agenda);
  if (!k) return;
  const nieuw = Object.assign({}, D.get(HER, null) || {});
  if (k === 'uit') { delete nieuw.agenda; W2.agenda.zet('', []); } else nieuw.agenda = k;
  D.set(HER, nieuw);
  P.bijwerken(); render();
  toast(k === 'uit' ? 'Ontkoppeld. De komende afspraken zijn weggehaald.' : `Je planten staan nu in ${k.naam}.`, 4000);
}
function widgetErbij() {
  P.bijwerken();
  if (W2.agenda.widget('planten') !== 'ok') toast('Houd een lege plek op je startscherm ingedrukt, kies Widgets, W2 Apps, en sleep "W2 · Planten" erop.', 7000);
}
/** De eerste keer dat iemand Planten opent (en er planten zijn): zelf kiezen hoe je herinnerd wilt worden. */
function vraagHerinnering() {
  if (gevraagd) return;
  setTimeout(() => {   // even wachten: een blad dat net dichtgaat is dan echt weg
    if (gevraagd || !data.planten.length || (D.get(HER, null) || {}).modus || document.querySelector('.sheet')) return;
    gevraagd = true;
    herinner();
  }, 500);
}

// ---------------------------------------------------------------- doen
function water(id) {
  const p = plant(id);
  if (!p) return;
  P.gedaan(data, id, 'water', vandaag(), mij());
  bewaar();
  toast(`${p.naam}: volgende keer ${datumNl(status(p).datum)}.`);
}
async function wegDoen(p) {
  if (!(await bevestig(`<b>${esc(p.naam)}</b> verwijderen?${S() ? ' Ook bij de anderen in Samen.' : ''}`, 'Verwijderen', true))) return;
  data.planten = data.planten.filter(x => x !== p);
  data.beurten = data.beurten.filter(b => b.plant !== p.id);
  if (p.foto) fotos.del(p.foto).catch(() => {});
  openId = null; bewaar();
}
async function misFoto(p) {
  const w = await B.mis(p);
  if (!w) return;
  const f = await K.pickFoto(w.camera);
  if (!f) return;
  const r = await vraagClaude('Claude kijkt wat er mis is…', f.klein, () => P.ai.mis(data, p, vandaag(), f.groot, w.klacht));
  const nu = plant(p.id);   // Samen kan de gegevens intussen vernieuwd hebben
  if (!r || !nu) return;
  nu.diag = r; raak(nu); bewaar();
}
async function nieuweFoto(p) {
  const kies = !P.ai.klaar() ? 'foto' : (await sheet('Nieuwe foto', '<div>Claude kan op de foto ook schatten hoe groot de pot is (± 1 cent). Zet de hele pot in beeld en leg er een pen of klantenkaart naast.</div>', [{ label: 'Alleen foto', value: 'foto', kind: 'q' }, { label: 'Foto en potmaat', value: 'pot' }]).done).value;
  if (!kies) return;
  const f = await K.pickFoto(false), nu = plant(p.id);
  if (!f || !nu) return;
  const oud = nu.foto; nu.foto = D.uid(); await fotos.put(nu.foto, f.klein); if (oud) fotos.del(oud).catch(() => {});
  raak(nu); bewaar();
  if (kies === 'pot') await potMeten(p.id, f);
}
async function potMeten(id, f) {
  const g = await vraagClaude('Claude schat de pot…', f.klein, async () => (await P.ai.pot(plant(id), f.groot)) || 'niets');
  if (!g) return;
  if (g === 'niets') return toast('De pot is niet goed te zien op deze foto.', 4000);
  if (!(await B.potOver(g, (plant(id) || {}).pot))) return;
  const p = plant(id);   // Samen kan de gegevens intussen vernieuwd hebben
  if (!p) return;
  p.pot = g.cm; p.terra = g.terra; raak(p); bewaar();
  toast(`${p.naam}: water om de ${dagen(status(p).dagen)}, ongeveer ${P.hoeveel(p)}.`, 4000);
}
async function plekBlad(p) {
  const b = await B.plek(p, data, false), nu = plant(p.id);
  if (b && nu) { zetPlek(nu, b); bewaar(); }
}
const toon = id => { openId = id; render(); scrollTo(0, 0); };
const DOE = {
  foto: () => viaFoto(), zoek: () => viaNaam(), kamer: () => kamerBlad(null), herinner, agenda: agendaKoppel, widget: widgetErbij,
  claude: async () => { if (await P.ai.instellen()) render(); },
  bewerkkaart() { bewerkKaart = !bewerkKaart; render(); },
  async alles() {
    const nu = data.planten.filter(p => status(p).over <= 0);
    if (!(await bevestig(`Hebben alle ${nu.length} planten water gehad?`, 'Ja, allemaal'))) return;
    nu.forEach(p => P.gedaan(data, p.id, 'water', vandaag(), mij())); bewaar();
  },
  nat(p) { const n = P.nogNat(data, p, vandaag(), mij()); raak(p); bewaar(); toast(`Kijk over ${dagen(n)} nog eens. Voortaan wacht de app iets langer.`, 4000); },
  droog(p) { P.wasDroog(p); raak(p); P.gedaan(data, p.id, 'water', vandaag(), mij()); bewaar(); toast('Genoteerd als water gegeven. Voortaan iets eerder.', 4000); },
  advies(p) { p.corr = Math.round(Math.max(0.5, Math.min(2, (p.corr || 1) * (p.diag.water === 'minder' ? 1.25 : 0.8))) * 100) / 100; p.diag.toegepast = true; raak(p); bewaar(); toast(`Nu om de ${dagen(status(p).dagen)} water.`); },
  mest(p) { P.gedaan(data, p.id, 'mest', vandaag(), mij()); bewaar(); },
  verpot(p) { P.gedaan(data, p.id, 'verpot', vandaag(), mij()); bewaar(); toast('Verpot. De eerste zes weken heeft hij geen voeding nodig.', 4000); },
  async oppas() {
    const r = P.reisNu(D.get('dash-reizen', []), vandaag()); if (!r) return;
    if (await W2.sendText(P.oppasBrief(data, r, P.vakantie(data, r, vandaag(), weer()), reisDag)) === 'klembord') toast('Gekopieerd. Plak het in een bericht aan je oppas.', 3500);
  },
  voedingop() {
    const ok = window.W2Stroom && W2Stroom.isOp(Samen, P.voedingWens(P.mestBinnen(data, vandaag(), 3)), vandaag());
    render(); toast(ok ? 'Plantenvoeding staat op de boodschappenlijst.' : 'Even geen verbinding met Samen. Probeer het zo nog eens.', 3500);
  },
  mis: misFoto, plek: plekBlad, nieuwefoto: nieuweFoto, weg: wegDoen
};
app.addEventListener('click', e => {
  const op = s => e.target.closest(s);
  const w = op('[data-water]');
  if (w) return water(w.dataset.water);
  const o = op('[data-ongedaan]');
  if (o && openId) { P.ongedaan(data, openId, o.dataset.ongedaan, o.dataset.d, mij()); return bewaar(); }
  const t = op('[data-tab]');
  if (t) { tab = t.dataset.tab; D.set('planten-tab', tab); return render(); }
  const l = op('[data-laag]');
  if (l) { verdieping = +l.dataset.laag; return render(); }
  const kb = op('[data-kbewerk]');
  if (kb) return kamerBlad(kb.dataset.kbewerk);
  const a = op('[data-a]');
  if (a && Object.prototype.hasOwnProperty.call(DOE, a.dataset.a)) return DOE[a.dataset.a](openId ? plant(openId) : undefined);
  const r = op('.row[data-p]');
  if (r) toon(r.dataset.p);
});
app.addEventListener('change', e => { if (e.target.id === 'noord') { data.huis.noord = +e.target.value; bewaar(); } });
$('#fab').onclick = viaFoto;
$('#inst').onclick = herinner;
const terug = () => { if (!openId) return false; openId = null; render(); return true; };
window.UIback = terug;
$('#back').addEventListener('click', e => { if (terug()) e.preventDefault(); });

// ---------------------------------------------------------------- start
if (P.verhuisIk(data, mij())) D.set(KEY, data);
/** Vanaf de widget: #plant=… opent een plant, #water=… noteert meteen dat hij water kreeg. */
function vanWidget() {
  const m = /^#(plant|water)=([A-Za-z0-9_-]{1,60})$/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', location.pathname);   // opnieuw laden mag niet nog een keer water noteren
  if (!plant(m[2])) return;
  openId = m[2]; render(); scrollTo(0, 0);
  if (m[1] === 'water') water(m[2]);
}
window.addEventListener('hashchange', vanWidget);
render();
P.bijwerken();
koppelDeel();
// Doorstroom: zodra de stand van de ander binnen is (en bij elke wijziging) kijken of er iets op de boodschappenlijst moet
let stroomT = null, stroomWas = '';
function stroom() {
  const l = W2Stroom.nodig(Samen, P.boodschappen(data, vandaag()), vandaag()), nu = W2Stroom.stand(Samen, P.VOEDING.key).s;
  if (nu !== stroomWas) { stroomWas = nu; render(); }   // alleen als er iets veranderde: niet midden in het slepen op de plattegrond
  if (l.length) toast(`🛒 ${l.join(' en ')} op de boodschappenlijst gezet`, 3500);
}
if (S() && window.W2Stroom) Samen.on(w => { if (w === 'data' || w === 'sync') { clearTimeout(stroomT); stroomT = setTimeout(stroom, 600); } });
vanWidget();
vraagHerinnering();
// Vers weer meerekenen als er een plaats gekozen is
if (window.W2Weer) { const l = W2Weer.laatste(D); if (l && l.oud && navigator.onLine !== false) W2Weer.haal(D, l.p).then(() => { P.bijwerken(); if (!document.querySelector('.sheet')) render(); }).catch(() => {}); }
