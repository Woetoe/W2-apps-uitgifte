// radio: zenders kiezen, wat er nu speelt, delen in Samen, Raad de hit (raadspel.js) en Jaarband (jaarbandspel.js).
'use strict';
/* global W2Zenderkeuze, W2RadioWeb, W2Zenders, W2Raad, W2Potje, Samen, raadSpel, jaarbandSpel */
/* exported zetZender, zorgWifi, thuis */
const { esc, $, icon, toast, sheet } = UI, D = W2D, app = $('#app'), RADIO = W2.radio, THUIS = $('#back').getAttribute('href');
const HALF = 1800, HALF_MAX = 5;   // elk half uur luisteren telt als een gespeeld potje, hoogstens vijf per dag
const KAN = RADIO.app() || !!window.W2WEB;
$('#back').innerHTML = icon('back');
D.recent('radio');
const VAN_SPELLEN = location.hash === '#raad';   // via de tegel Raad de hit bij Spellen
const JAARBAND = /^#jaarband(speel)?$/.test(location.hash);   // via de tegel Jaarband; 'speel' = net binnen de speler geopend
const LIEDJES = () => RADIO.app() || W2RadioWeb.schil();   // weten we hier welk liedje er speelt?
let spel = null, stand = RADIO.stand();
const plan = (id, kort) => ({ zenders: W2Zenders.ZENDERS.map(({ id: i, naam, url }) => ({ id: i, naam, url })), i: W2Zenders.plek(id), kort: !!kort });
/** Een zender opzetten: 'ok', 'wifi', 'fout' of 'n/a'. */
function zetZender(id) { const r = RADIO.start(plan(id)); if (r === 'ok') D.set('radio-laatst', id); return r; }
const zorgWifi = () => sheet('Alleen op wifi', '<p style="margin:0">Radio luisteren kost per uur al gauw 60 MB van je bundel. Daarom speelt hij alleen als je op wifi zit.</p>', [{ label: 'Oké', value: null }]);
const beurt = z => `<span class="logo" style="background:${esc(z.kleur)};color:${esc(z.letter)}">${esc(({ r538: '538', npo2: '2', npo3: '3FM', sky: 'Sky', r10: '10', jaren80: "80's", jaren90: "90's", fout: 'Fout', dance: 'D', nl: 'NL', nl100: '100%', nonstop: 'Q∞', feest: '🎉', top40: '40', qmusic: 'Q' })[z.id] || z.naam[0])}</span>`;

/** Elk vol half uur van vandaag één keer melden; W2Potje houdt zelf de punten en het dagmaximum bij. */
function luisterpunten() {
  const n = Math.min(HALF_MAX, Math.floor((stand.vandaag || 0) / HALF)), was = D.get('radio-punten', null) || {}, al = was.dag === stand.dag ? was.n : 0;
  if (!stand.dag || n <= al) return;
  for (let i = al + 1; i <= n; i++) W2Potje.klaar('radio', 'g', { id: 'radio' + stand.dag.replace(/-/g, '') + i });
  D.set('radio-punten', { dag: stand.dag, n });
}
function kaartNu() {
  const z = W2Zenders.ZENDERS.find(x => x.id === stand.id), aan = ['speelt', 'laadt', 'pauze'].includes(stand.s);
  if (!aan || !z) {
    const l = W2Zenders.ZENDERS.find(x => x.id === D.get('radio-laatst', ''));
    return `<div class="nu">${l ? beurt(l) : '<span class="logo" style="background:#4a2f86">📻</span>'}<div class="t"><b>${l ? esc(l.naam) : 'Kies een zender'}</b><span>${stand.s === 'fout' ? 'Deze zender doet het even niet.' : stand.reden === 'wifi' ? 'Gestopt: je bent niet meer op wifi.' : 'Speelt door terwijl je de app gebruikt.'}</span></div>${l ? `<button class="btn" type="button" data-z="${esc(l.id)}" aria-label="Speel ${esc(l.naam)}">▶</button>` : ''}</div>`;
  }
  const min = Math.floor((stand.vandaag || 0) / 60);
  return `<div class="nu">${beurt(z)}<div class="t"><b>${esc(z.naam)}</b><span>${stand.s === 'speelt' ? '<i class="golf"><i></i><i></i><i></i></i>Live' : stand.s === 'laadt' ? 'Verbinden…' : 'Op pauze'}${min ? ' · vandaag ' + (min >= 60 ? Math.floor(min / 60) + ' u ' + min % 60 + ' min' : min + ' min') : ''}</span></div></div>
    <div class="btns"><button class="btn" type="button" data-c="${stand.s === 'pauze' ? 'verder' : 'pauze'}">${stand.s === 'pauze' ? 'Verder' : 'Pauze'}</button><button class="btn q" type="button" data-c="stop">Uit</button></div>
    ${RADIO.app() || z.bron ? '<button class="btn q wide" type="button" data-deel>Dit liedje op een Samen-lijst zetten</button>' : ''}`;
}
function raadKaart(open) {
  const best = +D.get('raad-best', 0) || 0;
  return `<div class="raad"><b>Raad de hit</b><p>Vijf liedjes die nu ergens live op de radio zijn. Wie hoor je, en hoe heet het?${best ? ' Je record: ' + best + '.' : ''} Haal je ${W2Raad.WINST} punten of meer, dan telt het als winst voor je kasteelpunten.</p>${W2Potje.regel('raadhit')}<button class="btn wide" type="button" data-raad>Spelen</button></div>${open ? W2Zenderkeuze.html('raadhit') : `<details><summary style="min-height:44px;padding:10px 0;font-weight:700">Zenders kiezen voor Raad de hit</summary>${W2Zenderkeuze.html('raadhit')}</details>`}`;
}
function toon() {
  if (spel) return;
  $('#title').textContent = 'Radio'; $('#back').setAttribute('href', THUIS);
  if (!KAN) { app.innerHTML = '<div class="empty"><b>Nog even bijwerken</b>De radio zit in de nieuwste versie van de app. Ga naar Instellingen › Updates en kom daarna terug.</div>'; return; }
  const blok = g => `<div class="zg">${W2Zenders.ZENDERS.filter(z => z.groep === g).map(z => `<button type="button" data-z="${esc(z.id)}" class="${stand.id === z.id && RADIO.aan() ? 'on' : ''}">${beurt(z)}<span>${esc(z.naam)}</span></button>`).join('')}</div>`;
  app.innerHTML = `<div id="nu">${kaartNu()}</div>
    <h2>Grote zenders</h2>${blok('groot')}
    <h2>Thema's</h2>${blok('thema')}
    ${raadKaart()}
    <a class="row" href="../jaarband/index.html"><span class="ico">🎚️</span><span class="grow"><b>Jaarband</b><span class="sub">Uit welk jaar komt dit liedje?</span></span></a>
    <p class="muted small" style="margin:0">Alleen op wifi. Elk half uur luisteren levert een kasteelpunt op, hoogstens ${HALF_MAX} per dag samen met je gespeelde potjes. Muziek van spellen en het kasteel zwijgt zolang de radio speelt. In je kasteelkamer kun je een zender op de jukebox zetten.</p>`;
}
function thuis(wat) {
  if (spel) { spel.sluit(); spel = null; }
  if (((VAN_SPELLEN && LIEDJES()) || JAARBAND) && KAN && wat !== 'raad') { W2.terug('../index.html#spellen', true); return; }
  app.onclick = klik; if (wat === 'raad') raad(); else { toon(); scrollTo(0, 0); } }
function raad() {
  if (!LIEDJES()) {   // browser: eerst de schil met de speler maken, daarin gaat het spel open
    const l = W2Zenderkeuze.nu('raadhit'), r = W2RadioWeb.start(plan(l[Math.floor(Math.random() * l.length)]), VAN_SPELLEN ? '#raad' : '#speel');
    if (r === 'wifi') zorgWifi();
    return;
  }
  $('#title').textContent = 'Raad de hit'; $('#back').setAttribute('href', '#'); scrollTo(0, 0);
  app.onclick = null;
  spel = { hoor() {}, sluit() {} };   // tijdens het opzetten komt er al bericht van de radio
  spel = raadSpel(app, () => { spel = null; thuis(); });
  if (spel) spel.hoor(RADIO.stand());
}
/** Jaarband. In een browser maakt de startknop eerst de schil met de speler; daarin gaat het bewaarde potje verder. */
function jaarband(meteen) {
  $('#title').textContent = 'Jaarband'; $('#back').setAttribute('href', '../index.html#spellen');
  document.title = 'Jaarband'; app.onclick = null;
  spel = { hoor() {}, sluit() {} };
  spel = jaarbandSpel(app, { meteen, klaar: () => thuis(), start() {
    if (LIEDJES()) return true;
    const l = W2Zenderkeuze.nu('jaarband');
    if (W2RadioWeb.start(plan(l[Math.floor(Math.random() * l.length)]), '#jaarbandspeel') === 'wifi') zorgWifi();
    return false;
  } });
}
/** Het liedje van nu op een gedeelde lijst zetten. */
async function deel() {
  const nu = RADIO.stand(), l = W2Raad.lees(nu.titel, (W2Zenders.ZENDERS[W2Zenders.plek(nu.id)] || {}).omgekeerd);
  if (!l) { toast('Er speelt nu geen liedje, of de zender geeft het niet door.'); return; }
  if (!window.Samen || !Samen.cfg) { toast('Koppel eerst Samen met iemand; dan kun je liedjes delen.'); return; }
  const me = Samen.cfg.me.id, NAAM = 'Liedjes van de radio';
  let lijst = Object.keys(Samen.data.lijsten).find(k => Samen.data.lijsten[k].naam === NAAM);
  if (!lijst) { lijst = D.uid(); Samen.put('lijsten', lijst, { naam: NAAM, soort: 'lijst', emoji: '🎵', kleur: '#c9437f', pos: Object.keys(Samen.data.lijsten).length + 1, door: me, gemaakt: Date.now() }); }
  const tekst = l.artiest + ' - ' + l.titel;
  if (Object.values(Samen.data.items).some(i => i.lijst === lijst && i.tekst === tekst)) { toast('Die staat er al op.'); return; }
  Samen.put('items', D.uid(), { lijst, tekst, aantal: '', cat: 'overig', ok: false, door: me, gemaakt: Date.now() });
  toast('Op de lijst "' + NAAM + '" gezet');   // de titel zelf niet: dat verklapt Raad de hit niet, en je hoort hem toch
}
function klik(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (W2Zenderkeuze.klik(b)) return;
  if (b.dataset.z) {
    const r = zetZender(b.dataset.z);
    if (r === 'wifi') zorgWifi(); else if (r !== 'ok') toast('De radio start nu niet. Probeer het zo nog eens.');
  } else if (b.dataset.c) RADIO.doe(b.dataset.c); else if ('deel' in b.dataset) deel(); else if ('raad' in b.dataset) raad();
}
W2.net.on(ev => {
  if (ev.type !== 'radio') return;
  try { stand = JSON.parse(ev.json); } catch (e) { return; }
  luisterpunten();
  if (spel) spel.hoor(stand); else toon();
});
window.UIback = () => { if (!spel) return false; thuis(); return true; };
$('#back').addEventListener('click', e => { if (spel) { e.preventDefault(); thuis(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { stand = RADIO.stand(); luisterpunten(); toon(); } });
luisterpunten();
if (KAN && JAARBAND) {
  const meteen = location.hash === '#jaarbandspeel' && LIEDJES();
  history.replaceState(null, '', location.pathname + '#jaarband');
  jaarband(meteen);
} else if (KAN && !RADIO.app() && LIEDJES() && /^#(raad|speel)$/.test(location.hash)) { if (!VAN_SPELLEN) history.replaceState(null, '', location.pathname); thuis('raad'); } else if (KAN && VAN_SPELLEN) {
  // via de tegel: eerst een startscherm, zodat er niet zomaar muziek begint (en in een browser mag geluid pas na een tik)
  app.onclick = klik; $('#title').textContent = 'Raad de hit'; $('#back').setAttribute('href', '../index.html#spellen'); app.innerHTML = raadKaart(true) + '<p class="muted small" style="margin:0">Alleen op wifi: je luistert echt naar de radio.</p>';
} else thuis();
if (window.Samen) Samen.start().catch(e => W2.stil && W2.stil(e, 'verbinding'));
