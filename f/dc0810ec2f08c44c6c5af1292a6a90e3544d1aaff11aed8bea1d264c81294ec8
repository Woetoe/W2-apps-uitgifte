// feedback: het script van de pagina (stond eerder in index.html).
// Inspreken: in de app en in browsers die het kunnen een knop; anders (iPhone) uitleg over de 🎤 van het toetsenbord.
(function () {
  const host = document.getElementById('spreek'), veld = document.getElementById('tekst');
  if (UI.spraak && UI.spraak.kan()) {
    host.innerHTML = '<button class="btn q wide" type="button">🎤 Inspreken in plaats van typen</button>';
    host.firstChild.onclick = async () => {
      const r = await UI.spraak.luister('Vertel maar…');
      if (r && r.ok && r.tekst) UI.spraak.invoegen(veld, r.tekst);
      else if (r && r.fout && r.fout !== 'geannuleerd') UI.toast(r.fout, 3500);
    };
  } else {
    host.innerHTML = '<div class="notice" style="margin-top:8px"><b>🎤 Liever inspreken?</b> Tik in het vak hierboven en dan op de microfoon van je toetsenbord (op een iPhone links of rechts onderin, naast de spatiebalk). Praat gewoon; de tekst komt vanzelf in het vak.</div>';
  }
})();
const { esc, $, $$, icon, toast } = UI;
const D = W2D, F = W2Feedback;
$('#back').innerHTML = icon('back');

// Onderdelen, ingedeeld zoals het startscherm; vanuit een pagina geopend (?van=weekmenu of de vorige pagina) staat die al gekozen.
// Typ je een paar letters, dan zie je alleen de onderdelen die zo beginnen (v → Voorraadkast, Vingerspel …).
const DELEN = [
  ['Algemeen', [['algemeen', 'De app in het algemeen'], ['overzicht', 'Overzicht (startscherm)'], ['instellingen', 'Instellingen, updates en back-up'], ['delen', 'Iets delen naar de app'], ['nieuw', 'Iets nieuws voor de app']]],
  ['Samen', [['samen', 'Samen: lijsten en to-do\'s'], ['reizen', 'Reizen en tickets'], ['recepten', 'Recepten'], ['receptlijst', 'Recept naar lijst'], ['weekmenu', 'Weekmenu'], ['voorraad', 'Voorraadkast (koelkast, vriezer, berging)'], ['kosten', 'Kosten delen'],
    ['bier', 'Bierkeuze'], ['wijn', 'Wijnkelder'], ['drank', 'Drankkast'], ['planten', 'Planten'], ['spullen', 'Spullen'], ['prikker', 'Prikker'], ['uiteten', 'Uit eten'], ['bonnen', 'Bonnetjes'], ['aftellen', 'Aftellen'], ['verzameling', 'Verzameling'], ['kasteel', 'Royal Lounge Castle']]],
  ['Persoonlijk', [['projecten', 'Projecten'], ['taken', 'Taken'], ['kluis', 'Kluis'], ['hardlopen', 'Hardlopen'], ['fitness', 'Fitness'], ['judo', 'Judo'], ['rai', 'RAI Quest'], ['abonnementen', 'Abonnementen'], ['huis', 'Huis'], ['jaar', 'Jouw jaar in W2'], ['film', 'Filmscore'], ['aandelen', 'Aandelen'], ['gereedschap', 'Gereedschap'], ['radio', 'Radio'], ['sportlive', 'Sport live']]],
  ['Spellen', [['backgammon', 'Backgammon'], ['schaken', 'Schaken'], ['halma', 'Chinees dammen'], ['dammen', 'Dammen'], ['woordbord', 'Woordbord'], ['kronkel', 'Kronkel'],
    ['tegelrummy', 'Tegelrummy'], ['klaverjassen', 'Klaverjassen'], ['zeeslag', 'Zeeslag'], ['legtuit', "Leg 't Uit"], ['explosie', 'Explosie'], ['infiltrant', 'Infiltrant'], ['hofkaarten', 'Aetherium'], ['kroonrijk', 'Kroonrijk'], ['biljart', 'Biljart'], ['duel', 'Arcadeduel'], ['ontsnap', 'Ontsnap'], ['pubquiz', 'Pubquiz'], ['spider', 'Spider'], ['freecell', 'FreeCell'], ['tripeaks', 'TriPeaks'], ['rovers', 'Veertig Rovers'], ['raadhit', 'Raad de hit'], ['jaarband', 'Jaarband'], ['kogels', 'Kroonkogels'], ['vrijetrap', 'Vrije Trap'], ['kleurboek', 'Eenhoorn kleurboek'], ['mokum', 'Mokum bij Nacht'], ['vingerspel', 'Vingerspel'],
    ['dampoe', 'Dampoe Wars'], ['pressure', 'High Pressure'], ['kunstkamer', 'Kunstkamer'], ['wereldprik', 'Wereldprik'], ['dagwoord', 'Woord van de dag'], ['kudde', 'Eenhoornkudde'], ['vijfworp', 'Vijfworp'], ['barricade', 'Barricade'], ['pesten', 'Pesten'],
    ['werelden', 'Verloren Werelden'], ['slangen', 'Snakemunch'], ['tegeltje', 'Tegeltjetegeltje'], ['tekenen', 'Teken & Raad'], ['weerwolven', 'Weerwolven der Royalen'], ['slagveld', 'Slagveld'],
    ['wistjedat', 'Wist je dat?'], ['raadwoord', 'Raad het woord'], ['artis', 'ARTIS-speurtocht'], ['vandaag', 'De Dagelijkse Dosis'], ['verbinding', 'Spelen met twee telefoons of via internet']]]
];
const ONDERDELEN = DELEN.flatMap(([, l]) => l);
const naamVan = id => (ONDERDELEN.find(o => o[0] === id) || [id, id])[1];
function vanWaar() {
  const q = new URLSearchParams(location.search).get('van');
  if (q) return q;
  try { const m = /\/([a-z]+)\/index\.html/.exec(new URL(document.referrer).pathname); if (m && m[1] !== 'feedback') return m[1]; } catch (e) { /* vreemde adresregel: overslaan */ }
  return 'algemeen';
}
const van = vanWaar();
$('#onderdeel').innerHTML = DELEN.map(([deel, l]) => `<optgroup label="${esc(deel)}">${l.map(([id, n]) => `<option value="${id}" ${id === van ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('');
if (!ONDERDELEN.some(o => o[0] === van)) $('#onderdeel').value = 'algemeen';
const kaal = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Onderdelen die beginnen met wat je typt ("v" → Voorraadkast, Vingerspel, Verzameling …). Vanaf 3 letters ook een woord verderop
    in de naam ("kast" → Voorraadkast, "dam" → Chinees dammen). */
function zoekOnderdeel(q) {
  q = kaal(q).trim();
  if (!q) return [];
  const begint = ([, n]) => kaal(n).startsWith(q);
  const ergens = ([, n]) => q.length >= 3 && (kaal(n).split(/[^a-z0-9]+/).some(w => w.startsWith(q)) || kaal(n).replace(/[^a-z0-9]+/g, '').includes(q));
  return ONDERDELEN.filter(begint).concat(ONDERDELEN.filter(o => !begint(o) && ergens(o)));
}
function toonKeus() {
  const q = $('#ondzoek').value, host = $('#ondkeus');
  if (!q.trim()) { host.hidden = true; host.innerHTML = ''; return; }
  const l = zoekOnderdeel(q);
  host.hidden = false;
  host.innerHTML = l.length ? l.map(([id, n]) => `<button type="button" data-ond="${id}" class="${id === $('#onderdeel').value ? 'on' : ''}">${esc(n)}</button>`).join('')
    : '<span class="geen muted">Niets gevonden. Kies hieronder, of neem "Iets nieuws voor de app".</span>';
  if (l.length) $('#onderdeel').value = l[0][0];
  $$('#ondkeus button').forEach(x => x.classList.toggle('on', x.dataset.ond === $('#onderdeel').value));
}
$('#ondzoek').addEventListener('input', toonKeus);
$('#ondkeus').onclick = e => { const b = e.target.closest('[data-ond]'); if (!b) return; $('#onderdeel').value = b.dataset.ond; $$('#ondkeus button').forEach(x => x.classList.toggle('on', x === b)); };
$('#onderdeel').addEventListener('change', () => { $('#ondzoek').value = ''; toonKeus(); });

let soort = 'idee';
$('#soort').innerHTML = Object.entries(F.SOORTEN).map(([k, t]) => `<button type="button" data-v="${k}" class="${k === soort ? 'on' : ''}">${t}</button>`).join('');
$('#soort').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; soort = b.dataset.v; $$('#soort button').forEach(x => x.classList.toggle('on', x === b)); };
$('#naam').value = D.get('feedback-naam', '') || D.get('samen-naam', '') || '';
const tel = () => { const n = $('#tekst').value.length; $('#tel').textContent = n > 3000 ? `${n} / 4000` : ''; };
$('#tekst').addEventListener('input', tel);

function apparaat() {
  const info = W2.inApp && W2.update && W2.update.available() ? W2.update.info() : {};
  return { versie: info.build ? '1.0.' + info.build : '', apparaat: (W2.inApp ? 'Android-app' : 'webversie') + ' · ' + String(navigator.userAgent || '').replace(/\s+/g, ' ').slice(0, 140) };
}

function datum(iso) { try { return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function renderEerder() {
  const l = (D.get(F.KEY, null) || { lijst: [] }).lijst;
  $('#eerder').innerHTML = l.length ? `<h2>Eerder gestuurd</h2>` + l.slice(0, 30).map(it => `<div class="fb"><div class="grow">
      <b>${esc(F.SOORTEN[it.soort] || it.soort)} · ${esc(naamVan(it.onderdeel))}</b><p>${esc(it.tekst)}</p><small>${esc(datum(it.op))}</small></div>
      <span class="st ${it.status === 'verstuurd' ? 'ok' : ''}">${it.status === 'verstuurd' ? 'Verstuurd' : 'Wacht'}</span></div>`).join('') : '';
}

$('#stuur').onclick = async () => {
  const tekst = $('#tekst').value.trim(), err = $('#err');
  err.hidden = true;
  if (tekst.length < 3) { err.textContent = 'Schrijf eerst wat je kwijt wilt.'; err.hidden = false; $('#tekst').focus(); return; }
  const naam = $('#naam').value.trim();
  D.set('feedback-naam', naam);
  const b = $('#stuur'); b.disabled = true; b.textContent = 'Versturen…';
  try {
    const r = await F.nieuw(D, Object.assign({ soort, onderdeel: $('#onderdeel').value, tekst, naam }, apparaat()));
    $('#tekst').value = ''; tel();
    toast(r.item.status === 'verstuurd' ? 'Verstuurd. Dank je!' : 'Bewaard. Het gaat vanzelf zodra het kan.', 3500);
  } catch (e) {
    toast('Bewaren lukte niet: ' + e.message, 5000);
  }
  b.disabled = false; b.textContent = 'Versturen';
  renderEerder();
};

renderEerder();
// Wat nog wacht alsnog versturen (bij openen en zodra er weer internet is).
const inhalen = () => F.inhalen(D).then(r => { if (r.verstuurd) { renderEerder(); toast(r.verstuurd === 1 ? 'Je eerdere feedback is nu ook verstuurd.' : `${r.verstuurd} eerdere berichten zijn nu ook verstuurd.`); } }).catch(() => {});
inhalen();
addEventListener('online', inhalen);
