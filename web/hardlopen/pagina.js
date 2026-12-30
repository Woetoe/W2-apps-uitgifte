// hardlopen: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, app = $('#app');
$('#back').innerHTML = icon('back');
D.recent('hardlopen');

// ---------------------------------------------------------------- schema's
// Eigen opbouwschema: elke week drie keer dezelfde training; steeds langer hardlopen, korter wandelen.
const START5 = [
  { run: 60, walk: 90, n: 8 }, { run: 90, walk: 90, n: 7 }, { run: 120, walk: 90, n: 6 }, { run: 180, walk: 90, n: 5 },
  { run: 240, walk: 90, n: 4 }, { run: 300, walk: 90, n: 4 }, { run: 420, walk: 60, n: 3 }, { run: 720, walk: 60, n: 2 }, { run: 1800, walk: 0, n: 1 }
];
const VERDER = [ // 5 naar 10 km: langer achter elkaar
  { run: 1500, walk: 0, n: 1 }, { run: 900, walk: 60, n: 2 }, { run: 1800, walk: 0, n: 1 }, { run: 1200, walk: 60, n: 2 },
  { run: 2100, walk: 0, n: 1 }, { run: 1500, walk: 60, n: 2 }, { run: 2400, walk: 0, n: 1 }, { run: 2700, walk: 0, n: 1 }, { run: 3300, walk: 0, n: 1 }
];
const SCHEMAS = { start5: { naam: 'Van 0 naar 5 km', weken: START5, warm: 300, cool: 300 }, verder: { naam: 'Van 5 naar 10 km', weken: VERDER, warm: 300, cool: 300 } };

let data = D.get('hardlopen', null) || {};
data = Object.assign({ doel: 3, log: [], schema: 'start5', voortgang: { start5: 0, verder: 0 }, vrij: { warm: 5, n: 6, run: 120, walk: 60, cool: 5 } }, data);
const save = () => D.set('hardlopen', data);
let view = { '#log': 'log', '#horloge': 'log', '#stats': 'stats' }[location.hash] || 'train';
let runId = null, runMet = '', runTerug = 'log', trend = 'tempo';   // het scherm van één run, en waarmee je vergelijkt
const horlogeUitleg = location.hash === '#horloge';   // vanuit de toestemming van Health Connect: "waarom?"

const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const dur = s => s >= 60 ? (s % 60 ? (s / 60).toString().replace('.', ',') : s / 60) + ' min' : s + ' sec';

function build(w, warm, cool) {
  const p = [];
  if (warm) p.push({ k: 'warm', s: warm });
  for (let i = 0; i < w.n; i++) { p.push({ k: 'run', s: w.run, i: i + 1, n: w.n }); if (w.walk && i < w.n - 1) p.push({ k: 'walk', s: w.walk }); }
  if (cool) p.push({ k: 'cool', s: cool });
  return p;
}
function describe(w) { return w.n > 1 ? `${w.n}× ${dur(w.run)} hardlopen${w.walk ? ', ' + dur(w.walk) + ' wandelen' : ''}` : `${dur(w.run)} achter elkaar hardlopen`; }

function setView(v) { view = v; $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); history.replaceState(null, '', v === 'log' || v === 'stats' ? '#' + v : '#'); render(); }
$('#seg').onclick = e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); };
function render() {
  W2RunSchermen.schoon(); if (kaart) { kaart.stop(); kaart = null; }
  const r = view === 'run' && data.log.find(x => x.id === runId);
  if (r) { app.innerHTML = W2RunSchermen.run(data.log, r, runMet, hartMax()); kaartNeer(r); }
  else if (view === 'stats') app.innerHTML = W2RunSchermen.statistiek(data.log, trend, hartMax(), Date.now());
  else if (view === 'train') renderTrain();
  else renderLog();
}
// ---------------------------------------------------------------- de kaart met je route
let kaart = null, kleur = 'tempo';
function kaartNeer(r) {
  const el = $('#kaart'); if (!el) return;
  const kan = $$('#kaartseg [data-kleur]').map(b => b.dataset.kleur), soort = kan.includes(kleur) || !kan.length ? kleur : kan[0];
  $$('#kaartseg [data-kleur]').forEach(b => b.classList.toggle('on', b.dataset.kleur === soort));
  const route = W2RunRoute.lees(r.id), v = W2RunRoute.verf(r, route, soort);
  kaart = W2RunKaart(el.querySelector('canvas'), { stukken: v.stukken, km: W2RunRoute.kilometers(route, r.km) });
  $('#kaartleg').innerHTML = `${v.van ? `<div class="kleurleg"><span>${v.van}</span><i></i><span>${v.tot}</span></div>` : ''}<p class="muted small" style="margin:8px 0 0">${soort === 'slag' ? 'Samen = hoeveel meter je per hartslag aflegt. Rood kostte je de minste moeite per meter, blauw de meeste. ' : ''}Langs de gps-route gemeten: ongeveer <b>${(route.m / 1000).toFixed(2).replace('.', ',')} km</b>. Strava meet zo; je horloge kan anders tellen.</p>`;
}
/** De kaart schermvullend: slepen en met twee vingers zoomen. */
function kaartGroot() {
  const r = data.log.find(x => x.id === runId); if (!r || !W2RunRoute.heeft(r.id)) return;
  const el = document.createElement('div'), soort = ($('#kaartseg .on') || { dataset: { kleur } }).dataset.kleur, route = W2RunRoute.lees(r.id);
  el.className = 'kaartvol'; el.innerHTML = '<canvas aria-label="Kaart met je route"></canvas><button type="button" class="ib" aria-label="Sluiten">✕</button><small class="bron">© OpenMapTiles, © OpenStreetMap</small>';
  document.body.appendChild(el);
  const k = W2RunKaart(el.querySelector('canvas'), { stukken: W2RunRoute.verf(r, route, soort).stukken, km: W2RunRoute.kilometers(route, r.km), slepen: true });
  const weg = () => { k.stop(); el.remove(); removeEventListener('keydown', toets); }, toets = e => { if (e.key === 'Escape') weg(); };
  el.querySelector('button').onclick = weg; addEventListener('keydown', toets);
}
/** Eén route ophalen en bewaren. vragen = het toestemmingsscherm van Android mag open. */
async function routeHalen(r, vragen) {
  const uit = await W2.horloge.route(r.horloge, vragen);
  if (uit.ok && W2RunRoute.bewaar(r.id, uit.punten, r.van)) return '';
  return uit.ok ? 'geen' : uit.fout || 'fout';
}
async function routeKnop() {
  const r = data.log.find(x => x.id === runId); if (!r) return;
  const fout = await routeHalen(r, true);
  if (fout) return toast({ nee: 'Geen toestemming gegeven. Je kunt het opnieuw proberen.', vraag: 'Geef W2 Apps in Health Connect toestemming voor trainingsroutes.', geen: 'Bij deze run zit geen route.', weg: 'Deze run staat niet meer in Health Connect.', vol: 'De opslag van de app is vol.', 'kan-niet': 'Installeer eerst de nieuwe app-versie (Instellingen › Updates).' }[fout] || 'Route ophalen lukte niet.');
  if (view === 'run') render();
  routesHalen();   // gaf je toestemming voor alles, dan meteen de rest
}
/** Met toestemming voor alle routes: de routes die nog ontbreken, één voor één. Stopt bij de eerste die niet mag. */
let routesBezig = false;
async function routesHalen() {
  if (routesBezig || !horlogeKoppeld()) return;
  routesBezig = true;
  try {
    for (const r of data.log.filter(x => x.horloge && x.gps && !W2RunRoute.heeft(x.id) && x.van > Date.now() - 30 * 864e5).sort((a, b) => b.van - a.van)) {
      const fout = await routeHalen(r, false);
      if (fout === 'vraag' || fout === 'kan-niet' || fout === 'vol') break;
      if (!fout && view === 'run' && runId === r.id) render();
    }
  } finally { routesBezig = false; }
}

/** Zelf ingevuld, anders de hoogste die je horloge ooit mat. */
const hartMax = () => data.hartMax || W2RunStats.hoogsteHart(data.log);
function openRun(id) { runTerug = view === 'run' ? runTerug : view; runId = id; runMet = ''; view = 'run'; render(); scrollTo(0, 0); }
function sluitRun() { runId = null; setView(runTerug); }
async function vraagHartMax() {
  const r = await sheet('Maximale hartslag', `<label class="f">Slagen per minuut<input class="in" name="h" type="number" inputmode="numeric" min="120" max="230" value="${hartMax() || ''}"></label><p class="muted small">Leeg laten: dan rekent de app met de hoogste hartslag die je horloge ooit mat. Vaak staat hij ook in de app van je horloge.</p>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  const h = Math.round(+r.form.h || 0);
  if (h && (h < 120 || h > 230)) return toast('Vul een hartslag tussen 120 en 230 in.');
  data.hartMax = h; save(); render();
}

function renderTrain() {
  const sc = SCHEMAS[data.schema], done = data.voortgang[data.schema] || 0, total = sc.weken.length * 3;
  const wk = Math.min(Math.floor(done / 3), sc.weken.length - 1), w = sc.weken[wk];
  const finished = done >= total;
  const v = data.vrij;
  app.innerHTML = `
    <div class="next"><small>${esc(sc.naam)} · ${finished ? 'klaar!' : `week ${wk + 1} · training ${done % 3 + 1} van 3`}</small>
      <b>${finished ? 'Schema afgerond 🎉' : describe(w)}</b>
      <span>${finished ? 'Kies een volgend schema of loop vrij.' : `Met ${sc.warm / 60} min wandelen vooraf en ${sc.cool / 60} min uitlopen · ${Math.round((sc.warm + sc.cool + w.n * w.run + (w.n - 1) * w.walk) / 60)} min totaal`}</span>
      <div class="weeks">${sc.weken.map((_, i) => `<i class="${done >= (i + 1) * 3 ? 'd' : done > i * 3 ? 'h' : ''}"></i>`).join('')}</div>
      ${finished ? '' : `<button class="btn wide" data-act="go" type="button">${icon('play')}Start training</button>`}
    </div>
    <div class="btns"><button class="btn q" data-act="schema" type="button">Ander schema</button>${done ? '<button class="btn q" data-act="back1" type="button">Training terug</button>' : ''}</div>
    <h2>Vrije intervaltraining</h2>
    <div class="card"><div class="grid2">
      <label class="f">Rondes<input class="in" type="number" inputmode="numeric" min="1" max="40" data-v="n" value="${v.n}"></label>
      <label class="f">Warming-up (min)<input class="in" type="number" inputmode="numeric" min="0" max="30" data-v="warm" value="${v.warm}"></label>
      <label class="f">Hardlopen (sec)<input class="in" type="number" inputmode="numeric" min="10" max="3600" step="10" data-v="run" value="${v.run}"></label>
      <label class="f">Wandelen (sec)<input class="in" type="number" inputmode="numeric" min="0" max="600" step="10" data-v="walk" value="${v.walk}"></label>
      <label class="f">Uitlopen (min)<input class="in" type="number" inputmode="numeric" min="0" max="30" data-v="cool" value="${v.cool}"></label>
    </div><button class="btn wide q" data-act="free" type="button" style="margin-top:12px">${icon('play')}Start vrije training</button></div>
    <button class="btn q wide" data-act="watch" type="button">${icon('timer')}Gewoon lopen met stopwatch</button>
    ${NR ? `<div class="card"><div class="toggle"><div class="grow"><b>Gesproken aanwijzingen</b><span class="muted small">Bij elke wissel zegt de telefoon wat er komt ("Hardlopen, ronde 2 van 6"), ook met het scherm uit en naast je muziek.</span></div><button type="button" class="sw ${data.spraak !== false ? 'on' : ''}" data-act="spraak" aria-label="Gesproken aanwijzingen"></button></div></div>` : ''}`;
}

function weekStart(ds) { const d = D.date.parse(ds), dow = (d.getDay() + 6) % 7; return new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow); }
function renderLog() {
  const log = data.log.slice().sort((a, b) => a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : (b.t || 0) - (a.t || 0));
  const thisWeek = weekStart(D.date.today());
  const week = log.filter(r => weekStart(r.datum) >= thisWeek);
  const km = week.reduce((s, r) => s + (+r.km || 0), 0);
  const allKm = log.reduce((s, r) => s + (+r.km || 0), 0);
  let html = `<div class="stat"><div><b>${week.length}/${data.doel}</b><span>runs deze week</span></div><div><b>${km.toFixed(1).replace('.', ',')}</b><span>km deze week</span></div><div><b>${allKm.toFixed(0)}</b><span>km totaal</span></div></div>
    <div class="btns"><button class="btn" data-act="add" type="button">${icon('plus')}Run toevoegen</button><button class="btn q" data-act="goal" type="button">Weekdoel: ${data.doel}×</button></div>${horlogeKaart()}`;
  if (!log.length) html += `<div class="empty"><b>Nog geen runs</b>Na elke training vraagt de app of je hem wilt bewaren. Je kunt ook zelf een run toevoegen.</div>`;
  let lastWk = '';
  log.forEach(r => {
    const ws = weekStart(r.datum), key = ws.toISOString();
    if (key !== lastWk) {
      lastWk = key;
      const inW = log.filter(x => weekStart(x.datum).getTime() === ws.getTime());
      html += `<div class="wk"><span>Week van ${ws.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</span><span>${inW.length}× · ${inW.reduce((s, x) => s + (+x.km || 0), 0).toFixed(1).replace('.', ',')} km</span></div>`;
    }
    const pace = r.km && r.min ? mmss(r.min * 60 / r.km) + ' /km' : '';
    html += `<button class="row log" data-run="${r.id}" type="button"><span class="ico">${['', '😫', '😕', '🙂', '😄', '🤩'][r.gevoel || 0] || '🏃'}</span><span class="grow"><b>${r.km ? String(r.km).replace('.', ',') + ' km' : esc(r.training || 'Run')}${r.min ? ' · ' + mmss(r.min * 60) : ''}</b><span class="sub">${esc(D.date.nice(r.datum, { weekday: 'short', day: 'numeric', month: 'short' }))}${pace ? ' · ' + pace : ''}${r.hart ? ' · ❤️ ' + r.hart : ''}${r.km && r.training ? ' · ' + esc(r.training) : ''}${r.notitie ? ' · ' + esc(r.notitie) : ''}</span></span></button>`;
  });
  app.innerHTML = html;
}

app.addEventListener('pointerdown', W2RunSchermen.wijs);
app.addEventListener('pointermove', W2RunSchermen.wijs);
app.addEventListener('change', e => {
  if (e.target.matches('[data-met]')) { runMet = e.target.value; const y = scrollY; render(); scrollTo(0, y); return; }
  const k = e.target.dataset.v; if (!k) return;
  const n = Math.max(0, Math.round(+e.target.value || 0));
  data.vrij[k] = n; save();
});
app.addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-run],[data-trend],[data-kleur]'); if (!t) return;
  if (t.dataset.run) return openRun(t.dataset.run);
  if (t.dataset.kleur) { kleur = t.dataset.kleur; if (kaart) kaart.stop(); kaartNeer(data.log.find(r => r.id === runId)); return; }
  if (t.dataset.trend) { trend = t.dataset.trend; const y = scrollY; render(); scrollTo(0, y); return; }
  const sc = SCHEMAS[data.schema];
  switch (t.dataset.act) {
    case 'go': {
      const done = data.voortgang[data.schema] || 0, wk = Math.floor(done / 3);
      return startRun(build(sc.weken[wk], sc.warm, sc.cool), `${sc.naam} · week ${wk + 1}.${done % 3 + 1}`, () => { data.voortgang[data.schema] = done + 1; save(); });
    }
    case 'free': {
      const v = data.vrij;
      if (!v.n || !v.run) return toast('Vul rondes en hardlooptijd in.');
      return startRun(build({ run: v.run, walk: v.walk, n: v.n }, v.warm * 60, v.cool * 60), 'Vrije intervaltraining');
    }
    case 'watch': return startRun([{ k: 'run', s: 0 }], 'Stopwatch');
    case 'schema': {
      const r = sheet('Schema kiezen', `<div class="list">${Object.entries(SCHEMAS).map(([k, s]) => `<button class="row" data-s="${k}" type="button"><span class="ico">${k === data.schema ? '✅' : '🏃'}</span><span class="grow"><b>${s.naam}</b><span class="sub">${s.weken.length} weken, 3× per week · ${Math.min(data.voortgang[k] || 0, s.weken.length * 3)}/${s.weken.length * 3} gedaan</span></span></button>`).join('')}</div>`, [{ label: 'Opnieuw beginnen met dit schema', value: 'reset', kind: 'q' }]);
      r.el.addEventListener('click', e2 => { const b = e2.target.closest('[data-s]'); if (b) { data.schema = b.dataset.s; save(); r.close(null); render(); } });
      const res = await r.done;
      if (res.value === 'reset' && await bevestig(`<b>${SCHEMAS[data.schema].naam}</b> opnieuw beginnen bij week 1?`, 'Opnieuw')) { data.voortgang[data.schema] = 0; save(); render(); }
      return;
    }
    case 'spraak': data.spraak = data.spraak === false; save(); t.classList.toggle('on', data.spraak); return;
    case 'back1': data.voortgang[data.schema] = Math.max(0, (data.voortgang[data.schema] || 0) - 1); save(); return render();
    case 'add': return runForm(null);
    case 'terug': return sluitRun();
    case 'wijzig': return runForm(data.log.find(r => r.id === runId));
    case 'hartmax': return vraagHartMax();
    case 'route': return routeKnop();
    case 'kaartgroot': return kaartGroot();
    case 'horlogebeheer': return W2.horloge.beheer();
    case 'horloge': return horlogeAan();
    case 'horlogenu': return horlogeHalen(true);
    case 'horlogeuit': return horlogeUit();
    case 'goal': {
      const r = await sheet('Weekdoel', `<label class="f">Hoe vaak per week wil je lopen?<input class="in" name="d" type="number" inputmode="numeric" min="1" max="14" value="${data.doel}"></label>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
      if (r.value === 'ok' && +r.form.d >= 1) { data.doel = Math.min(14, Math.round(+r.form.d)); save(); render(); }
    }
  }
});

// ---------------------------------------------------------------- Garmin en Fitbit (native 21): runs uit Health Connect
const horlogeStatus = () => (W2.horloge ? W2.horloge.status() : 'kan-niet');
const horlogeKoppeld = () => !!(data.horloge && data.horloge.aan) && horlogeStatus() === 'ok';
let horlogeBezig = false;
function horlogeKaart() {
  if (horlogeStatus() === 'kan-niet') return '';
  if (!horlogeKoppeld()) return `<div class="card"><b>⌚ Hardloophorloge</b><p class="muted small" style="margin:4px 0 12px">Heb je een Garmin of Fitbit? Je runs komen dan vanzelf in dit logboek, met afstand, tijd en hartslag.</p><button class="btn wide q" data-act="horloge" type="button">Horloge koppelen</button></div>`;
  const g = data.horloge;
  const regel = horlogeBezig ? 'Bezig met ophalen…' : g.fout ? 'Ophalen lukte niet: ' + g.fout
    : g.leeg ? `Nog niets gevonden. Staat Health Connect aan in ${HORLOGES[g.merk].app}?`
      : 'Laatst gekeken: ' + new Date(g.op).toLocaleString('nl-NL', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  return `<div class="card"><b>⌚ ${esc(g.merk)} gekoppeld</b><p class="muted small" style="margin:4px 0 12px">${esc(regel)}</p>${g.mag && !g.mag.hart ? '<p class="small" style="margin:0 0 12px">⚠️ Hartslag staat voor W2 Apps uit in Health Connect. Zet hem aan en tik op Nu ophalen.</p><button class="btn wide q" data-act="horlogebeheer" type="button" style="margin-bottom:10px">Health Connect openen</button>' : ''}<div class="btns"><button class="btn q" data-act="horlogenu" type="button">Nu ophalen</button><button class="btn q" data-act="horlogeuit" type="button">Ontkoppelen</button></div></div>`;
}
const HORLOGES = {
  Garmin: { app: 'Garmin Connect', waar: 'Open <b>Garmin Connect</b> en zet in de instellingen het delen met <b>Health Connect</b> aan.' },
  Fitbit: { app: 'de Fitbit-app', waar: 'Open de <b>Fitbit-app</b> (heet nu Google Health) en zet bij Connections › Partner apps het delen met <b>Health Connect</b> aan.' }
};
const HORLOGE_PRIVE = '<p class="muted small">W2 Apps leest alleen de hardlooprondes van het horloge dat je koppelt, van de laatste 30 dagen. Ze blijven op deze telefoon en komen alleen mee in je eigen back-up. Bekijk je een kaart, dan haalt de app dat stukje kaart op bij OpenFreeMap; je route zelf gaat er niet heen. De app schrijft niets terug.</p>';
/** Eerst kiezen: het een of het ander. Geeft 'Garmin', 'Fitbit' of null. */
async function kiesHorloge() {
  const s = sheet('Welk horloge heb je?', `<div class="list">${Object.keys(HORLOGES).map(m => `<button class="row" data-merk="${m}" type="button"><span class="ico">⌚</span><span class="grow"><b>${m}</b></span></button>`).join('')}</div>`, [{ label: 'Annuleren', value: null, kind: 'q' }]);
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-merk]'); if (b) s.close(b.dataset.merk); });
  return (await s.done).value;
}
async function horlogeAan() {
  const merk = await kiesHorloge();
  if (!merk) return;
  const r = await sheet(merk + ' koppelen', `<ol class="stap"><li>${HORLOGES[merk].waar} Dat hoeft maar één keer.</li>
    <li>Tik hieronder op Verder en geef W2 Apps toestemming voor <b>alles in de lijst</b>. Wat je uitzet, zie je niet terug in je statistieken.</li>
    <li>Loop met je horloge zoals altijd. Zodra ${HORLOGES[merk].app} de run heeft, staat hij hier als je Hardlopen opent.</li></ol>${HORLOGE_PRIVE}`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  const st = await W2.horloge.vraag();
  if (st !== 'ok') {
    // Twee keer geweigerd: dan vraagt Android het niet meer en kan het alleen nog in Health Connect zelf.
    if (await bevestig('Zonder toestemming voor Training kan de app je runs niet lezen. Health Connect openen om het alsnog aan te zetten?', 'Openen')) W2.horloge.beheer();
    return;
  }
  data.horloge = Object.assign({ gezien: {}, sinds: D.date.today() }, data.horloge, { aan: true, merk, fout: '' });
  save();
  return horlogeHalen(true);
}
async function horlogeUit() {
  if (!await bevestig(`${data.horloge.merk} ontkoppelen? De runs die er al staan blijven in je logboek. Daarna kun je ook een ander horloge koppelen.`, 'Ontkoppelen')) return;
  data.horloge.aan = false; save(); render();
}
/** Nieuwe runs ophalen. zelf = de gebruiker vroeg erom (dan ook zeggen dat er niets nieuws is). */
async function horlogeHalen(zelf) {
  if (horlogeBezig || !horlogeKoppeld()) return;
  const g = data.horloge;
  horlogeBezig = true;
  if (view === 'log') render();
  const telt = W2.horloge.versie();   // telt de app voortaan beter (of tikte je op Nu ophalen), dan alle runs van de laatste 30 dagen opnieuw
  const uit = await W2.horloge.runs(g.merk, W2Horloge.bekend(data.log, g.gezien, Date.now(), zelf || telt > (g.telt || 1)));
  horlogeBezig = false;
  g.fout = uit && uit.ok ? '' : (uit && uit.fout) || 'geen antwoord';
  let nieuw = [], aangevuld = 0;
  if (!g.fout) {
    g.op = Date.now(); g.telt = telt; g.mag = uit.mag || null;
    g.leeg = !uit.aantal;
    const klaar = W2Horloge.verwerk(data.log, g.gezien, uit.runs, D.uid); nieuw = klaar.nieuw; aangevuld = klaar.aangevuld;
    W2Horloge.opruimen(g.gezien, Date.now());
    // Kasteelpunten alleen voor runs vanaf de dag van het koppelen, niet voor de oude die in één keer binnenkomen.
    if (window.W2Doe) nieuw.filter(r => r.datum >= g.sinds).forEach(r => W2Doe.verdien('run', r.id));
  }
  save();
  if (view === 'log' || (view === 'stats' && nieuw.length)) render();
  if (nieuw.length) toast(nieuw.length === 1 ? 'Nieuwe run van je horloge staat in het logboek. Tik erop voor je statistieken.' : `${nieuw.length} runs van je horloge staan in het logboek.`);
  else if (zelf) toast(g.fout ? 'Ophalen lukte niet.' : aangevuld ? `${aangevuld} ${aangevuld === 1 ? 'run' : 'runs'} bijgewerkt.` : 'Geen nieuwe runs.');
  if (!g.fout) routesHalen();
}

async function runForm(r, preset) {
  const isNew = !r;
  r = r || Object.assign({ datum: D.date.today(), km: '', min: '', gevoel: 0, notitie: '', training: '' }, preset || {});
  const s = sheet(isNew ? (preset ? 'Goed gedaan! Bewaren?' : 'Run toevoegen') : 'Run', `
    <div class="grid2"><label class="f">Datum<input class="in" type="date" name="datum" value="${esc(r.datum)}"></label><label class="f">Afstand (km)<input class="in" name="km" type="text" inputmode="decimal" value="${r.km ? String(r.km).replace('.', ',') : ''}" placeholder="bv. 5,2"></label></div>
    <label class="f">Tijd (minuten)<input class="in" name="min" type="text" inputmode="decimal" value="${r.min ? String(Math.round(r.min * 10) / 10).replace('.', ',') : ''}"></label>
    <div><div class="muted small" style="font-weight:600;margin-bottom:6px">Hoe ging het?</div><div class="feel">${['😫', '😕', '🙂', '😄', '🤩'].map((f, i) => `<button type="button" data-g="${i + 1}" class="${r.gevoel === i + 1 ? 'on' : ''}">${f}</button>`).join('')}</div></div>
    ${r.horloge ? `<p class="muted small">⌚ Van je ${esc(r.bron || 'horloge')}${r.hart ? ` · hartslag gemiddeld ${r.hart}, hoogste ${r.hartMax}` : ''}. Zegt ${esc(r.bron || 'je horloge')} of Strava een andere afstand? Vul hier in wat klopt; dat blijft staan.</p>` : ''}
    <input type="hidden" name="gevoel" value="${r.gevoel || 0}">
    <label class="f">Notitie<input class="in" name="notitie" value="${esc(r.notitie || '')}" placeholder="Route, weer, hoe voelde het"></label>`,
  (isNew ? [{ label: preset ? 'Niet bewaren' : 'Annuleren', value: null, kind: 'q' }] : [{ label: icon('trash'), value: 'del', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok' }]));
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('[data-g]', s.el).forEach(x => x.classList.toggle('on', x === b)); $('[name=gevoel]', s.el).value = b.dataset.g; });
  const res = await s.done;
  if (res.value === 'del') { if (await bevestig('Deze run verwijderen?', 'Verwijderen', true)) { data.log = data.log.filter(x => x !== r); W2RunRoute.weg(r.id); save(); if (view === 'run') sluitRun(); else render(); } return; }
  if (res.value !== 'ok') return;
  const f = res.form, num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
  Object.assign(r, { datum: f.datum || D.date.today(), km: num(f.km), min: num(f.min), gevoel: +f.gevoel || 0, notitie: f.notitie.trim() });
  const alVanHorloge = isNew && W2Horloge.bijHorloge(data.log, r);   // het horloge was eerder: één run, niet twee
  if (isNew && !alVanHorloge) { r.id = D.uid(); r.t = Date.now(); data.log.push(r); window.W2Doe && W2Doe.verdien('run', r.id); }
  save(); if (view !== 'log' && isNew) setView('log'); else render();
}

// ---------------------------------------------------------------- lopen
let ac = null;
function beep(freq, ms, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .5, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + ms / 1000 + .05);
  } catch (e) { /* geluid kan niet: niet erg */ }
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
const NAMES = { warm: 'Wandelen', run: 'Hardlopen', walk: 'Wandelen', cool: 'Uitlopen' };
const SUBS = { warm: 'Rustig warm worden', walk: 'Op adem komen', cool: 'Rustig uitwandelen' };

// Vanaf native 8 loopt de klok in de app zelf (dienst met melding): piepjes, trillen en spraak gaan door met het
// scherm uit. Deze pagina toont dan alleen de stand. Zonder die dienst (browser, oude app) telt de pagina zelf.
const NR = window.W2Native && W2Native.runStart ? W2Native : null;
const nState = () => { try { return JSON.parse(NR.runState()); } catch (e) { return { state: 'idle' }; } };
const SAY = { warm: 'Wandelen. Rustig warm worden.', walk: 'Wandelen', cool: 'Uitlopen. Rustig uitwandelen.' };

let R = null;
/** In de app: de loop aan de telefoon geven, zodat piepjes en melding doorlopen met het scherm uit. */
function startNative(phases, name, onDone, watch) {
  const plan = { id: R.id, name, watch, speak: data.spraak !== false,
    phases: phases.map(p => ({ k: p.k, s: p.s, label: watch ? 'Lopen' : NAMES[p.k],
      sub: p.k === 'run' && p.n > 1 ? `Ronde ${p.i} van ${p.n}` : (SUBS[p.k] || ''),
      say: p.k === 'run' ? (p.n > 1 ? `Hardlopen. Ronde ${p.i} van ${p.n}.` : 'Hardlopen!') : SAY[p.k] })) };
  D.set('hardlopen-actief', { id: R.id, name, phases, schema: onDone ? data.schema : null });
  NR.runStart(JSON.stringify(plan));
}
function startRun(phases, name, onDone, resume) {
  const watch = phases.length === 1 && phases[0].s === 0;
  const total = phases.reduce((s, p) => s + p.s, 0);
  R = { phases, name, onDone, watch, total, i: 0, elapsed: 0, last: performance.now(), paused: false, beeped: -1, native: !!NR, id: resume ? resume.id : D.uid() };
  if (NR && !resume) startNative(phases, name, onDone, watch);
  $('#r-hint').textContent = NR ? 'Het scherm mag uit: piepjes, trillen en de melding lopen door.' : 'Laat het scherm aan: met het scherm uit hoor je de piepjes niet.';
  if (!NR) W2.awake(true);
  $('#r-name').textContent = name;
  $('#r-segs').innerHTML = watch ? '' : phases.map(p => `<i class="${p.k === 'run' ? 'r' : ''}" style="--w:${p.s}"><b></b></i>`).join('');
  $('#run').classList.add('on');
  $('#r-stop').innerHTML = icon('x') + 'Stop';
  $('#r-skip').innerHTML = watch ? icon('check') + 'Klaar' : 'Volgende';
  if (!NR) { beep(880, 180); buzz(200); }
  setPP(); phaseChanged(); tick();
  R.timer = setInterval(tick, 200);
}
function setPP() { $('#r-pp').innerHTML = R.paused ? icon('play') + 'Verder' : icon('pause') + 'Pauze'; }
function phaseStart(i) { return R.phases.slice(0, i).reduce((s, p) => s + p.s, 0); }
function phaseChanged() {
  const p = R.phases[R.i];
  $('#run').className = 'on p-' + p.k;
  $('#r-phase').textContent = R.watch ? 'Lopen' : NAMES[p.k];
  $('#r-sub').textContent = p.k === 'run' && p.n > 1 ? `Ronde ${p.i} van ${p.n}` : (SUBS[p.k] || '');
  const nx = R.phases[R.i + 1];
  $('#r-next').textContent = nx ? 'Hierna: ' + NAMES[nx.k].toLowerCase() + ' ' + dur(nx.s) : R.watch ? '' : 'Laatste stuk!';
}
function nativeTick() {
  const st = nState();
  if (st.state === 'done') return finish(true, true);
  if (st.state !== 'running' || st.id !== R.id) return finish(false, true);
  R.elapsed = st.elapsed; R.paused = st.paused; setPP();
  if (R.watch) { $('#r-clock').textContent = mmss(R.elapsed); $('#r-el').textContent = mmss(R.elapsed); $('#r-left').textContent = ''; return; }
  if (st.phase !== R.i) { R.i = st.phase; phaseChanged(); }
  draw();
}
function tick() {
  if (!R) return;
  if (R.native) return nativeTick();
  const now = performance.now();
  if (!R.paused) R.elapsed += (now - R.last) / 1000;
  R.last = now;
  if (R.watch) { $('#r-clock').textContent = mmss(R.elapsed); $('#r-el').textContent = mmss(R.elapsed); $('#r-left').textContent = ''; return; }
  // Naar de juiste fase (ook als de telefoon even sliep)
  let changed = false;
  while (R.i < R.phases.length && R.elapsed >= phaseStart(R.i + 1)) { R.i++; changed = true; }
  if (R.i >= R.phases.length) return finish(true);
  if (changed) {
    phaseChanged();
    const k = R.phases[R.i].k;
    if (k === 'run') { beep(988, 220); setTimeout(() => beep(1319, 320), 240); buzz([300, 120, 300]); }
    else { beep(660, 420); buzz([600]); }
  }
  const left = phaseStart(R.i + 1) - R.elapsed;
  const sec = Math.ceil(left);
  if (sec <= 3 && sec >= 1 && R.beeped !== R.i * 10 + sec && !R.paused) { R.beeped = R.i * 10 + sec; beep(520, 120, .35); }
  draw();
}
function draw() {
  const left = phaseStart(R.i + 1) - R.elapsed;
  $('#r-clock').textContent = mmss(left);
  $('#r-el').textContent = mmss(R.elapsed);
  $('#r-left').textContent = '-' + mmss(R.total - R.elapsed);
  $$('#r-segs b').forEach((b, i) => { const s = phaseStart(i); b.style.width = Math.max(0, Math.min(1, (R.elapsed - s) / R.phases[i].s)) * 100 + '%'; });
}
async function finish(completed, fromNative) {
  if (!R) return;
  clearInterval(R.timer);
  const r = R; R = null;
  if (r.native) {
    if (!fromNative) NR.runCmd('stop');
    const st = nState();
    if (st.id === r.id && st.elapsed) r.elapsed = st.elapsed;
    NR.runClear();
  } else W2.awake(false);
  D.set('hardlopen-actief', null);
  $('#run').classList.remove('on');
  if (completed) { if (!r.native) { beep(784, 160); setTimeout(() => beep(988, 160), 180); setTimeout(() => beep(1319, 400), 360); buzz([200, 100, 200, 100, 500]); } if (r.onDone) r.onDone(); }
  render();
  if (r.elapsed < 60) return;
  runForm(null, { van: Date.now() - Math.round(r.elapsed * 1000), min: Math.round(r.elapsed / 6) / 10, training: r.name });
}
const setPaused = on => { if (!R) return; if (R.native) NR.runCmd(on ? 'pause' : 'resume'); R.paused = on; R.last = performance.now(); setPP(); };
$('#r-pp').onclick = () => { if (R) setPaused(!R.paused); };
$('#r-skip').onclick = () => {
  if (!R) return;
  if (R.watch) return finish(true);
  if (R.native) { NR.runCmd('skip'); setTimeout(tick, 120); return; }
  R.elapsed = phaseStart(R.i + 1); tick();
};
$('#r-stop').onclick = async () => {
  if (!R) return;
  const was = R.paused; setPaused(true);
  if (await bevestig('Training stoppen?', 'Stoppen', true)) finish(false);
  else if (R) setPaused(was);
};
window.UIback = () => { if (R) { $('#r-stop').click(); return true; } if (view === 'run') { sluitRun(); return true; } return false; };

setView(view);
if (horlogeUitleg) sheet('Je horloge en je gegevens', HORLOGE_PRIVE, [{ label: 'Oké', value: null }]);
horlogeHalen(false);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !R) horlogeHalen(false); });

// Training liep al (app opnieuw geopend, bv. via de melding): het scherm weer oppakken.
(function resumeRun() {
  if (!NR) return;
  const st = nState(), a = D.get('hardlopen-actief', null);
  if (!a || st.id !== a.id || (st.state !== 'running' && st.state !== 'done')) { if (st.state !== 'running') NR.runClear(); return; }
  const onDone = a.schema ? () => { data.voortgang[a.schema] = (data.voortgang[a.schema] || 0) + 1; save(); } : null;
  startRun(a.phases, a.name, onDone, { id: a.id });
})();
