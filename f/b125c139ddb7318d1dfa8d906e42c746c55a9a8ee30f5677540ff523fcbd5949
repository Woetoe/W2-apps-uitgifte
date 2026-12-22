// bier: beheer van de gedeelde smaakkennis en het profiel (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, BB, BD, besluitBezig: writable, cfg, D, data, DB, directVoorIedereen, esc, kennisNu, laadKennis,
   liveRng, mengInst, mijnSleutel, renderScoring, rng, S, save, sheet, stuurIedereen, TESSA, toast, toon,
   wachtNu: writable -- namen uit de andere scripts van deze pagina */
/* exported aromaRegels, beheerInstellen, kennisKaart, profielSheet, renderBeheer */
async function aromaRegels(id) {
  const c = cfg(), a = S.AROMA[id];
  const br = new Set(c.bruggen[id] || []), bo = new Set(c.botsingen[id] || []);
  const chips = () => S.KENMERKEN.map(([k, n]) => `<button type="button" class="chip${br.has(k) ? ' on' : bo.has(k) ? ' rood' : ''}" data-k="${k}">${br.has(k) ? '✓ ' : bo.has(k) ? '✗ ' : ''}${esc(n)}</button>`).join('');
  const s = sheet(a.naam, `<div class="muted small">${esc(a.vb)} · ${esc(a.wiel)} op het biersmaakwiel. Tik om te wisselen: ✓ past bij → ✗ botst met → niets.</div><div class="chips" id="ak">${chips()}</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Opslaan', value: 'ok' }]);
  $('#ak', s.el).addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k;
    if (br.has(k)) { br.delete(k); bo.add(k); } else if (bo.has(k)) bo.delete(k); else br.add(k);
    $('#ak', s.el).innerHTML = chips();
  });
  if ((await s.done).value !== 'ok') return;
  data.inst.bruggen = Object.assign({}, data.inst.bruggen || {}, { [id]: [...br] });
  data.inst.botsingen = Object.assign({}, data.inst.botsingen || {}, { [id]: [...bo] });
  scoringGewijzigd(); renderScoring();
}
function isBeheerder() { const m = mijnSleutel(); return !!(m && m.pub && m.priv && BB.BEHEER.sleutel && m.pub === BB.BEHEER.sleutel); }
/** Besluit ondertekenen en publiceren (met wachtrij als er geen internet is). */
async function publiceer(d) {
  if (!isBeheerder()) return false;
  const w = D.get('bier-beheer-wacht', []) || [];
  w.push(await BB.onderteken(mijnSleutel().priv, d));
  D.set('bier-beheer-wacht', w);
  // meteen zelf meetellen
  const raw = (D.get('bier-iedereen', null) || {}).raw || {};
  raw.k = Object.assign({}, raw.k || {}, { ['lokaal-' + d.tt]: w[w.length - 1] });
  D.set('bier-iedereen', Object.assign({}, D.get('bier-iedereen', null) || {}, { raw }));
  await laadKennis(raw);
  verstuurBesluiten();
  return true;
}
async function verstuurBesluiten() {
  if (besluitBezig || navigator.onLine === false) return;
  besluitBezig = true;
  try {
    let w = D.get('bier-beheer-wacht', []) || [];
    while (w.length) {
      const e = w[0], id = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      let ok = false;
      try {
        const r = await fetch(`${DB}/b/k/${id}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: e.d, s: e.s, t: { '.sv': 'timestamp' } }) });
        ok = r.ok;
        if (r.status === 401) { toast('De database-regels voor het beheer staan er nog niet. Laat Wouter ze plakken.', 5000); break; }
      } catch (x) { break; }
      if (!ok) break;
      w = (D.get('bier-beheer-wacht', []) || []).filter(x => x.s !== e.s);
      D.set('bier-beheer-wacht', w);
    }
  } finally { besluitBezig = false; }
}
/** Scoring aangepast: bewaren, en als voorstel naar Tessa (of, als zij het zelf is, meteen officieel). */
function scoringGewijzigd() {
  save();
  if (isBeheerder() && directVoorIedereen()) { publiceer(BB.scoringOfficieel(mengInst(kennisNu.scoring, data.inst))); return; }
  stuurIedereen('s', '', Object.keys(data.inst || {}).length ? BB.naarVoorstelScoring(data.inst) : null);
}
/** Kaartje op de scoringpagina: wie de kennis beheert, en voor Tessa de ingang naar het beheer. */
function kennisKaart() {
  const raw = (D.get('bier-iedereen', null) || {}).raw;
  const wacht = isBeheerder() ? BB.wachtrij(raw, kennisNu).length : 0;
  const m = mijnSleutel();
  return `<div class="card"><b>✔ Kennis van ${TESSA}</b>
    <p class="muted small" style="margin:6px 0 0">${TESSA} is onze bierkenner: wat zij goedkeurt geldt voor iedereen en gaat boven de standaard van de app en boven Claude. Jouw aanpassingen, 👍/👎 en feedback tellen meteen voor jou en gaan als voorstel naar haar.
    ${BB.BEHEER.sleutel ? ` Nu goedgekeurd: ${kennisNu.aantal} ${kennisNu.aantal === 1 ? 'onderdeel' : 'onderdelen'}.` : ` ${TESSA} stelt dit nog in.`}</p>
    ${isBeheerder() ? `<button class="btn wide" type="button" id="beheer-open" style="margin-top:10px">Beheer openen${wacht ? ` (${wacht} ${wacht === 1 ? 'voorstel' : 'voorstellen'})` : ''}</button>`
      : `<button class="lnk" type="button" id="beheer-ik" style="font-size:14px">${m && m.pub ? `Ik ben ${TESSA}: status van mijn sleutel` : `Ik ben ${TESSA}: beheer instellen`}</button>`}</div>`;
}
/** Tessa: sleutel maken, de code naar Wouter sturen, reservekopie of terugzetten. */
async function beheerInstellen() {
  const m = mijnSleutel();
  if (!m || !m.pub) {
    const r = await sheet(`Beheer voor ${TESSA}`, `<div class="muted">Hiermee wordt deze telefoon de enige die voorstellen van anderen kan goedkeuren. Er wordt een geheime sleutel gemaakt die alleen op deze telefoon staat. Daarna stuur je één code naar Wouter; hij zet die in de app.</div>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Sleutel maken', value: 'ok' }]).done;
    if (r.value !== 'ok') return;
    try { D.set('bier-beheer', await BB.maakSleutel()); } catch (e) { return toast('Dat lukte niet op deze telefoon: ' + (e.message || e), 5000); }
  }
  const k = mijnSleutel(), actief = isBeheerder();
  const code = 'W2BEHEER:' + k.pub;
  const s = sheet(actief ? 'Je bent beheerder ✔' : 'Stuur deze code naar Wouter', `
    ${actief ? `<div class="muted">Je sleutel werkt. Je ziet het beheer op de scoringpagina.</div>` : BB.BEHEER.sleutel ? `<div class="notice">In de app staat een andere sleutel. Is dit een nieuwe telefoon? Zet je reservekopie terug, of stuur Wouter deze nieuwe code.</div>` : `<div class="muted">Stuur deze code naar Wouter. Zodra hij de app bijwerkt, kun je goedkeuren.</div>`}
    <textarea class="in" readonly rows="4" style="font-size:12px;word-break:break-all" data-geen-spraak>${esc(code)}</textarea>
    <div class="btns">${actief ? '' : `<button class="btn" type="button" data-x="stuur">Code sturen</button>`}<button class="btn q" type="button" data-x="kopie">Reservekopie</button><button class="btn q" type="button" data-x="terug">Terugzetten</button></div>
    <div class="muted small">Reservekopie: bewaar die goed (bv. in je wachtwoordkluis). Zonder kun je op een nieuwe telefoon niet meer goedkeuren. Deel hem met niemand.</div>`,
  [{ label: 'Sluiten', value: null, kind: 'q' }]);
  s.el.addEventListener('click', async e => {
    const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'stuur') await codeSturen(code);
    if (x.dataset.x === 'kopie') await reserveKopie();
    if (x.dataset.x === 'terug') await reserveTerug(s);
  });
  await s.done;
  renderScoring();
}
/** De beheerderscode naar Wouter: delen in de app, anders kopiëren. */
async function codeSturen(code) {
  const t = `Hoi Wouter, dit is mijn beheerderscode voor Bierkeuze:\n${code}`;
  if (window.W2Native && W2Native.shareText && W2Native.shareText(t)) return;
  try { await navigator.clipboard.writeText(t); toast('Gekopieerd. Plak het in een bericht aan Wouter.'); } catch (er) { toast('Kopieer de code hierboven en stuur hem naar Wouter.'); }
}
async function reserveKopie() {
  const t = 'W2BEHEER-RESERVE:' + btoa(JSON.stringify(mijnSleutel()));
  try { await navigator.clipboard.writeText(t); toast('Reservekopie gekopieerd. Bewaar hem veilig.', 4000); } catch (er) { toast('Kopiëren lukte niet.'); }
}
/** Een reservekopie van de sleutel terugzetten (s = het sleutelblad, dat dan dichtgaat). */
async function reserveTerug(s) {
  const r = await sheet('Reservekopie terugzetten', `<textarea class="in" name="t" rows="4" placeholder="W2BEHEER-RESERVE:…" data-geen-spraak></textarea>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Terugzetten', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  try {
    const j = JSON.parse(atob(r.form.t.trim().replace(/^W2BEHEER-RESERVE:/, '')));
    if (!j.pub || !j.priv) throw new Error('leeg');
    D.set('bier-beheer', j); s.close(null); toast(isBeheerder() ? 'Teruggezet. Je bent weer beheerder.' : 'Teruggezet.'); renderScoring();
  } catch (er) { toast('Dit is geen geldige reservekopie.', 3500); }
}
function renderBeheer() {
  if (!isBeheerder()) return toon('score');
  const raw = (D.get('bier-iedereen', null) || {}).raw;
  wachtNu = BB.wachtrij(raw, kennisNu);
  const L = kennisNu.langs, open = (D.get('bier-beheer-wacht', []) || []).length;
  $('#t-beheer').innerHTML = `
    <div class="card"><b>Hoi ${TESSA} 👋</b><p class="muted small" style="margin:6px 0 0">Wat jij goedkeurt geldt voor iedereen. Wat je afwijst, telt alleen voor degene die het voorstelde.${open ? ` (${open} ${open === 1 ? 'besluit wacht' : 'besluiten wachten'} op internet.)` : ''}</p></div>
    <h2>Wat moet langs jou?</h2>
    <div class="card">${Object.entries(BB.SOORTEN).map(([k, n]) => `<div class="toggle"><div class="grow"><b>${esc(n)}</b><div class="muted small">${L[k] ? 'Telt pas voor iedereen als jij het goedkeurt' : 'Telt meteen voor iedereen (zonder jou)'}</div></div><button type="button" class="sw${L[k] ? ' on' : ''}" data-langs="${k}" aria-label="${esc(n)}"></button></div>`).join('')}
      <div class="toggle"><div class="grow"><b>Mijn eigen aanpassingen gelden meteen voor iedereen</b><div class="muted small">Als jij in Bierkeuze een gerecht, bier, 👍/👎 of de scoring aanpast</div></div><button type="button" class="sw${directVoorIedereen() ? ' on' : ''}" id="bh-direct" aria-label="Meteen voor iedereen"></button></div></div>
    <h2>Voorstellen (${wachtNu.length})</h2>
    ${wachtNu.length ? wachtNu.map(voorstelKaart).join('') : '<div class="empty"><b>Niets te beoordelen</b>Als iemand iets aanpast, 👍/👎 geeft of feedback inspreekt, komt het hier.</div>'}
    <button class="btn q wide" type="button" id="bh-ververs">Bijwerken</button>
    <button class="lnk" type="button" id="bh-sleutel" style="font-size:14px">Mijn sleutel (reservekopie)</button>`;
}
// ---------------------------------------------------------------- één voorstel in het beheer
const bhGerechtNaam = sl => sl.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
const bhDelta = d => Object.entries(d || {}).map(([k, v]) => `${k === 'i' ? 'intensiteit' : k} ${v > 0 ? '+' : '−'}${Math.abs(v)}`).join(', ');
const bhProfiel = p => p ? [`${String(p.abv).replace('.', ',')}%`, `body ${p.body}`, `bitter ${p.bitter}`, `zoet ${p.zoet}`, `zuur ${p.zuur}`, `koolzuur ${p.koolzuur}`].join(' · ') + (Object.keys(p.aroma || {}).length ? ' · ' + Object.keys(p.aroma).map(a => S.AROMA[a] ? S.AROMA[a].naam.toLowerCase() : a).join(', ') : '') : '';
const BH_KOP = { g: '🍽️ Gerecht', e: '🍺 Bier bij gerecht', bier: '🏷️ Bierprofiel', scoring: '⚖️ Scoring', notitie: '💬 Feedback' };
const bhGoedkeuren = i => `<button class="btn" type="button" data-ok="${i}">✔ Goedkeuren</button><button class="btn q" type="button" data-af="${i}">✗ Afwijzen</button>`;
const bhGoedAanpassen = i => `<button class="btn" type="button" data-ok="${i}">✔ Goed</button><button class="btn q" type="button" data-pas="${i}">Aanpassen</button><button class="btn q" type="button" data-af="${i}">✗</button>`;
/** Wat een voorgestelde scoring anders doet dan de huidige standaard. */
function scoringVerschil(inst) {
  const c = S.config(mengInst(kennisNu.scoring, inst)), std = S.config(kennisNu.scoring);
  const vers = [];
  Object.keys(c.max).forEach(k => { if (c.max[k] !== std.max[k]) vers.push(`${k} ${c.max[k]}`); });
  Object.keys(c.drempel).forEach(k => { if (c.drempel[k] !== std.drempel[k]) vers.push(`drempel ${k} ${c.drempel[k]}`); });
  Object.keys(c.zeshoek).forEach(k => { if (c.zeshoek[k] !== std.zeshoek[k]) vers.push(`${k.replace('|', '×')} ${c.zeshoek[k]}`); });
  return vers.join(' · ') || 'aroma-regels of knock-outs anders';
}
/** Per soort voorstel: de tekst en de knoppen. */
const VOORSTEL_SOORT = new Map([
  ['g', (x, i) => ({ body: `<b>${esc(bhGerechtNaam(x.sleutel))}</b><span>${x.basis ? esc(x.basis) + ' · ' : ''}${esc(bhDelta(x.d) || 'zelfde smaken')}${x.kp.length ? ' · +' + esc(x.kp.map(S.kenNaam).join(', +')) : ''}${x.km.length ? ' · −' + esc(x.km.map(S.kenNaam).join(', −')) : ''}</span>`, knoppen: bhGoedAanpassen(i) })],
  ['e', (x, i) => ({ body: `<b>${esc(x.bier)} bij ${esc(x.gnaam || bhGerechtNaam(x.gerecht))}</b><span>${x.plus ? x.plus + '× 👍 ' : ''}${x.min ? x.min + '× 👎' : ''}</span>${x.notities.map(n => `<span>«${esc(n)}»</span>`).join('')}`,
    knoppen: `<button class="btn" type="button" data-o="1" data-i="${i}">👍 Past</button><button class="btn" type="button" data-o="-1" data-i="${i}">👎 Past niet</button><button class="btn q" type="button" data-af="${i}">✗</button>` })],
  ['bier', (x, i) => ({ body: `<b>${esc(x.naam)}${x.nieuw ? ' <span class="pill">nieuw</span>' : ''}</b><span>${esc((BD.STIJL[x.stijl] || {}).naam || x.stijl)} · ${esc(bhProfiel(x.profiel))}</span>`, knoppen: bhGoedAanpassen(i) })],
  ['scoring', (x, i) => ({ body: `<b>Andere scoring van een groep</b><span>${esc(scoringVerschil(x.inst))}</span>`, knoppen: bhGoedkeuren(i) })],
  ['notitie', (x, i) => ({ body: `<b>«${esc(x.tekst)}»</b><span>${esc([x.bier, x.gerecht].filter(Boolean).join(' · '))}</span>`, knoppen: `<button class="btn q" type="button" data-ok="${i}">✔ Gelezen</button>` })]
]);
function voorstelKaart(x, i) {
  const soort = VOORSTEL_SOORT.get(x.soort);
  const { body, knoppen } = soort ? soort(x, i) : { body: '', knoppen: bhGoedkeuren(i) };
  return `<div class="card bh"><div class="muted small">${BH_KOP[x.soort]} · ${x.n > 1 ? x.n + ' telefoons · ' : ''}${esc(new Date(x.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }))}</div><div class="bh-t">${body}</div><div class="btns">${knoppen}</div></div>`;
}
/** Smaakprofiel van een gerecht instellen (voor het beheer). Geeft het profiel of null. */
async function profielSheet(naam, p) {
  const ken = new Set(p.ken);
  const s = sheet(naam, `${rng('i', 'Intensiteit', p.i, 1, 5)}
    ${S.SMAKEN.map(x => rng(x, S.SMAAK[x].naam, p[x], 0, 5)).join('')}
    <div class="chips" id="kens">${S.KENMERKEN.map(([id, n]) => `<button type="button" class="chip${ken.has(id) ? ' on' : ''}" data-k="${id}">${esc(n)}</button>`).join('')}${S.AROMAS.map(a => `<button type="button" class="chip${ken.has(a.id) ? ' on' : ''}" data-k="${esc(a.id)}">${esc(a.naam)}</button>`).join('')}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Goedkeuren', value: 'ok' }]);
  liveRng(s.el);
  $('#kens', s.el).addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; const k = c.dataset.k; if (ken.has(k)) ken.delete(k); else ken.add(k); c.classList.toggle('on', ken.has(k)); });
  const r = await s.done;
  if (r.value !== 'ok') return null;
  const f = r.form;
  return S.gerechtP({ i: +f.i, zoet: +f.zoet, zuur: +f.zuur, zout: +f.zout, pikant: +f.pikant, vet: +f.vet, bitter: +f.bitter, ken: [...ken] });
}
