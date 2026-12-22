// weer: het script van de pagina (stond eerder in index.html).
const { esc, $, icon, sheet, toast } = UI;
const D = W2D, WE = window.W2Weer, app = $('#app');
$('#back').innerHTML = icon('back');
if (D.recent) D.recent('weer');
if (!(window.W2 && W2.inApp)) $('#back').href = '../index.html#samen';
const inApp = !!(window.W2 && W2.inApp);
let bezig = false, fout = '';

const opslag = () => WE.opslag(D);
const bewaar = o => D.set(WE.KEY, o);
const nieuwId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ------------------------------------------------------------------ plaatsen
function plekkenTekenen() {
  const o = opslag();
  $('#plekken').innerHTML = o.plaatsen.map((p, i) => `<button type="button" role="tab" data-p="${esc(p.id)}" class="${p.id === o.kies ? 'on' : ''}" aria-selected="${p.id === o.kies}">${i === 0 ? '⭐ ' : ''}${p.gps ? '📍 ' : ''}${esc(p.naam)}</button>`).join('')
    + `<button type="button" class="plus" data-plus="1">＋ Plaats</button>`;
}
$('#plekken').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.plus) return toevoegen();
  const o = opslag(); o.kies = b.dataset.p; bewaar(o);
  laad(false);
});
$('#plekknop').onclick = beheer;

async function mijnPlek(stil) {
  try {
    const pos = await WE.waarBenIk();
    const nm = await WE.plekNaam(pos.lat, pos.lon);
    const o = opslag();
    let p = o.plaatsen.find(x => x.gps);
    // ergens anders dan de vorige keer (meer dan ± 2 km): het oude weerbericht hoort niet meer bij deze plek
    if (p && (Math.abs(p.lat - pos.lat) > .02 || Math.abs(p.lon - pos.lon) > .02)) delete o.cache[p.id];
    if (p) Object.assign(p, { lat: pos.lat, lon: pos.lon, naam: nm.naam, land: nm.land });
    else { p = { id: nieuwId(), naam: nm.naam, land: nm.land, lat: pos.lat, lon: pos.lon, gps: true }; o.plaatsen.unshift(p); }
    if (!stil) o.kies = p.id;
    bewaar(o);
    return p;
  } catch (e) {
    if (!stil) toast(e.message === 'geweigerd' ? 'Geen toestemming voor je locatie. Zoek je plaats op naam.' : 'Je locatie lukte niet. Zoek je plaats op naam.');
    return null;
  }
}

function toevoegen() {
  const b = sheet('Plaats toevoegen', `<button class="btn" type="button" data-gps="1" style="width:100%">📍 Mijn locatie gebruiken</button>
    <form id="zk" style="display:flex;gap:8px" autocomplete="off"><input class="in" name="q" id="zq" type="search" enterkeyhint="search" placeholder="Plaats, bv. Venlo of Kralendijk" style="flex:1" aria-label="Zoek een plaats"><button class="btn q" type="submit">Zoek</button></form>
    <div class="res" id="zr"></div>`, [{ label: 'Sluiten', value: null, kind: 'q' }]);
  let res = [];
  b.el.addEventListener('click', async e => {
    if (e.target.closest('[data-gps]')) {
      e.target.closest('[data-gps]').textContent = '📍 Zoeken…';
      const p = await mijnPlek(false);
      b.close(); if (p) { toast('📍 ' + p.naam); laad(true); }
      return;
    }
    const k = e.target.closest('[data-r]'); if (!k) return;
    const r = res[+k.dataset.r], o = opslag();
    let p = o.plaatsen.find(x => !x.gps && Math.abs(x.lat - r.lat) < .01 && Math.abs(x.lon - r.lon) < .01);
    if (!p) { p = { id: nieuwId(), naam: r.naam, land: r.land, lat: r.lat, lon: r.lon }; o.plaatsen.push(p); }
    o.kies = p.id; bewaar(o); b.close(); laad(true);
  });
  b.el.querySelector('#zk').addEventListener('submit', async e => {
    e.preventDefault();
    const q = b.el.querySelector('#zq').value.trim(); if (q.length < 2) return;
    const zr = b.el.querySelector('#zr');
    zr.innerHTML = '<div class="laden"><i></i>Zoeken…</div>';
    try {
      res = await WE.zoek(q);
      zr.innerHTML = res.length ? res.map((r, i) => `<button class="row" type="button" data-r="${i}"><div class="grow"><b>${esc(r.naam)}</b><span class="sub">${esc(r.regio)}</span></div></button>`).join('') : '<p class="muted small" style="margin:0">Niets gevonden. Probeer een andere schrijfwijze.</p>';
    } catch (x) { zr.innerHTML = '<p class="muted small" style="margin:0">Zoeken lukte niet. Heb je internet?</p>'; }
  });
  setTimeout(() => { const i = b.el.querySelector('#zq'); if (i && !opslag().plaatsen.length) i.focus(); }, 300);
}

function beheer() {
  const o = opslag();
  if (!o.plaatsen.length) return toevoegen();
  const html = `<p class="muted small" style="margin:0">⭐ is je hoofdplaats: die staat op het overzicht, op de widget en bij Weerman Wim in het kasteel.</p>
    <div class="list">${o.plaatsen.map((p, i) => `<div class="row"><div class="grow"><b>${i === 0 ? '⭐ ' : ''}${p.gps ? '📍 ' : ''}${esc(p.naam)}</b><span class="sub">${p.gps ? 'Waar je bent (wordt bijgewerkt als je dit scherm opent)' : esc(p.land || '')}</span></div>
      ${i ? `<button class="btn q" type="button" data-hoofd="${esc(p.id)}" aria-label="Maak ${esc(p.naam)} hoofdplaats">⭐</button>` : ''}<button class="btn q" type="button" data-weg="${esc(p.id)}" aria-label="${esc(p.naam)} weghalen">✕</button></div>`).join('')}</div>`;
  const b = sheet('Plaatsen', html, [{ label: '＋ Plaats', value: 'plus', kind: 'q' }, { label: 'Klaar', value: null }]);
  b.el.addEventListener('click', e => {
    const h = e.target.closest('[data-hoofd]'), w = e.target.closest('[data-weg]');
    if (!h && !w) return;
    const o = opslag(), id = (h || w).dataset[h ? 'hoofd' : 'weg'], i = o.plaatsen.findIndex(p => p.id === id);
    if (i < 0) return;
    if (h) { o.plaatsen.unshift(o.plaatsen.splice(i, 1)[0]); toast('⭐ ' + o.plaatsen[0].naam + ' is je hoofdplaats'); }
    else { o.plaatsen.splice(i, 1); delete o.cache[id]; }
    bewaar(o); b.close(); laad(false);
    // de widget meteen naar de nieuwe hoofdplaats
    if (h || i === 0) { const hp = WE.hoofd(opslag()); if (hp) WE.haal(D, hp, true).catch(() => {}); }
  });
  b.done.then(r => { if (r.value === 'plus') toevoegen(); });
}

// ------------------------------------------------------------------ tekenen
const g = WE.graden;
function teken(p, w, t) {
  const o = opslag(), r = WE.regen(w), n = w.nu, d0 = w.dagen[0] || {};
  const nat = r.nu || ['regen', 'onweer'].includes(WE.soort(n.code));
  const oud = Date.now() - t > WE.VERS * 2;
  const bijgewerkt = new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const balken = r.balken.slice(0, 12);
  const uren = WE.komend(w, 25).slice(0, 25);
  const tijdVerschil = Math.round(((w.off || 0) + new Date().getTimezoneOffset() * 60) / 3600);
  app.innerHTML = `
    <div class="held ${n.dag ? '' : 'nacht'} ${nat ? 'nat' : ''}">
      <button class="ib ververs" id="ververs" type="button" aria-label="Opnieuw ophalen">${bezig ? '⏳' : '↻'}</button>
      <div class="sub">${p.gps ? '📍 ' : ''}${esc(p.naam)}${p.land ? ' · ' + esc(p.land) : ''} · ${oud ? '⚠️ ' : ''}bijgewerkt ${esc(bijgewerkt)}${tijdVerschil ? ` · daar is het ${esc(n.u)}` : ''}</div>
      <div class="r1"><div class="ico" aria-hidden="true">${WE.emoji(n.code, n.dag)}</div><div><div class="tmp">${g(n.temp)}</div><div class="wat">${esc(WE.tekst(n.code))}</div></div></div>
      <div class="sub">Voelt als ${g(n.gevoel)} · vandaag ${g(d0.min)} tot ${g(d0.max)}</div>
      <div class="feit"><span>💨 ${esc(n.richting)} ${n.bft} Bft${n.stoot >= 50 ? ' · stoten ' + n.stoot + ' km/u' : ''}</span><span>💧 ${n.vocht == null ? '–' : n.vocht + '%'}</span>${d0.mm ? `<span>☔ ${WE.fmtMm(d0.mm)} mm vandaag</span>` : ''}</div>
      ${fout ? `<div class="sub" style="color:#ffad5a">${esc(fout)}</div>` : ''}
    </div>

    <div class="card radar">
      <h3>☔ Regen de komende uren</h3>
      <div class="zin ${r.nu || r.van ? '' : 'droog'}">${esc(r.tekst)}</div>
      ${balken.length ? `<div class="balk" style="--n:${balken.length}" role="img" aria-label="Regen per kwartier">${balken.map(b => `<i class="${b.mm < .2 ? 'droog' : ''}" style="height:${Math.round(Math.max(.03, Math.min(1, b.mm / 6)) * 100)}%" title="${esc(b.u)}: ${WE.fmtMm(b.mm)} mm/u"></i>`).join('')}</div>
        <div class="as" style="--n:${balken.length}">${balken.map((b, i) => `<span>${i % 4 === 0 ? esc(b.u) : ''}</span>`).join('')}</div>
        <div class="legenda"><span>per kwartier</span><span>${r.max >= .2 ? 'hoogst ' + WE.fmtMm(r.max) + ' mm/u' : 'geen regen'}</span></div>` : ''}
    </div>

    <div class="card"><h3 class="kop3">Per uur</h3>
      <div class="uren">${uren.map((x, i) => `<div class="uur ${i === 0 ? 'nu' : ''}"><span>${i === 0 ? 'Nu' : esc(x.u.slice(0, 2))}</span><span class="e">${WE.emoji(x.code, x.dag)}</span><b>${g(x.temp)}</b><small>${x.kans >= 20 ? x.kans + '%' : ''}</small></div>`).join('')}</div>
    </div>

    <div class="card"><h3 class="kop3">Komende dagen</h3>
      <div>${w.dagen.slice(0, 8).map(x => `<div class="dag"><span class="n">${esc(WE.dagNaam(x.d, n.d))}</span><span class="e">${WE.emoji(x.code)}</span><span class="k">${x.kans >= 20 ? '☔ ' + x.kans + '%' + (x.mm >= .5 ? '<em>' + WE.fmtMm(x.mm) + ' mm</em>' : '') : ''}</span><span class="mm"><s>${g(x.min)}</s> ${g(x.max)}</span></div>`).join('')}</div>
    </div>

    <div class="zon"><div><span>Zon op</span><b>${esc(d0.op || '–')}</b></div><div><span>Zon onder</span><b>${esc(d0.onder || '–')}</b></div><div><span>UV</span><b>${d0.uv == null ? '–' : Math.round(d0.uv)}</b></div></div>

    <a class="wim" href="../kasteel/index.html#weerman"><span class="t">☂️</span><span><b>Vraag het Weerman Wim</b><span>Hij vertelt het weer in de Grote Hal van Royal Lounge Castle</span></span></a>

    ${inApp ? `<div class="card tip"><span class="t">📲</span><span><b>Weer op je startscherm</b><br>Houd je startscherm ingedrukt › <b>Widgets</b> › <b>W2 Apps</b> › <b>W2 · Weer</b>. Hij toont ${esc((WE.hoofd(o) || p).naam)} en ververst zich elk half uur; tik op het bolletje om meteen te verversen.</span></div>`
      : `<div class="card tip"><span class="t">📲</span><span><b>Snel het weer</b><br>Zet de webversie op je beginscherm: het weer van je ⭐ hoofdplaats staat dan bovenaan Samen.</span></div>`}
    <p class="bron">Weer van <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (voor Nederland het KNMI-model)</p>`;
  $('#ververs').onclick = () => laad(true);
}

async function laad(forceer) {
  plekkenTekenen();
  let o = opslag();
  if (!o.plaatsen.length) {
    app.innerHTML = `<div class="empty"><b>🌦️ Waar wil je het weer van weten?</b>Gebruik je locatie of zoek een plaats. Daarna zie je de regen van de komende uren, het weer per uur en de komende week.</div>
      <div class="btns"><button class="btn" type="button" id="gps">📍 Mijn locatie</button><button class="btn q" type="button" id="zoek">Plaats zoeken</button></div>`;
    $('#gps').onclick = async () => { $('#gps').textContent = '📍 Zoeken…'; const p = await mijnPlek(false); if (p) laad(true); else $('#gps').textContent = '📍 Mijn locatie'; };
    $('#zoek').onclick = toevoegen;
    return;
  }
  const p = WE.gekozen(o) || o.plaatsen[0], c = o.cache[p.id];
  fout = '';
  if (c) teken(p, c.w, c.t); else app.innerHTML = `<div class="laden"><i></i>Weer ophalen voor ${esc(p.naam)}…</div>`;
  if (!forceer && c && Date.now() - c.t < WE.VERS) { if (o.plaatsen[0].id === p.id && W2.vers) W2.vers('weer'); return; }
  bezig = true; if (c) teken(p, c.w, c.t);
  try { await WE.haal(D, p, true); }
  catch (e) { fout = navigator.onLine === false ? 'Geen internet: dit is het laatst bekende weer.' : 'Ophalen lukte niet. Probeer het zo nog eens.'; }
  bezig = false;
  o = opslag();
  const c2 = o.cache[p.id];
  if (WE.gekozen(o) && WE.gekozen(o).id !== p.id) return;   // intussen een andere plaats gekozen
  if (c2) teken(p, c2.w, c2.t);
  else app.innerHTML = `<div class="empty"><b>Geen weer</b>${esc(fout)}</div><div class="btns"><button class="btn" type="button" onclick="laad(true)">Opnieuw</button></div>`;
}

// Staat je hoofdplaats op "waar je bent": eerst stil je plek bijwerken (als je dat eerder goedkeurde)
(async () => {
  const o = opslag(), h = WE.hoofd(o);
  laad(false);
  if (h && h.gps) {
    const oud = { lat: h.lat, lon: h.lon };
    const p = await mijnPlek(true);
    if (p && (Math.abs(p.lat - oud.lat) > .02 || Math.abs(p.lon - oud.lon) > .02)) laad(true);
  }
})();
addEventListener('pageshow', e => { if (e.persisted) laad(false); });
