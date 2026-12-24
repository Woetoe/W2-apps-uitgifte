// gereedschap: het menu en het openen en sluiten van de hulpjes (#timer opent meteen de timer).
'use strict';
const app = $('#app'), GROEPEN = ['Tijd', 'Rekenen en tellen', 'Meten'], THUIS = $('#back').getAttribute('href');
$('#back').innerHTML = icon('back');
D.recent('gereedschap');
let nu = '', stop = null;
const sym = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function sluitNu() { const s = stop; stop = null; if (s) s(); ['onclick', 'oninput', 'onchange', 'onpointerdown', 'onpointermove'].forEach(k => { app[k] = null; }); }
function toon(id) {
  sluitNu(); nu = GS[id] ? id : ''; scrollTo(0, 0);
  $('#title').textContent = nu ? GS[nu].naam : 'Gereedschap'; $('#back').setAttribute('href', nu ? '#' : THUIS);
  if (nu) { stop = GS[nu].open(app, () => { location.hash = ''; }) || null; return; }
  app.innerHTML = GROEPEN.map(g => `<h2>${g}</h2><div class="gr">${Object.entries(GS).filter(([, x]) => x.groep === g).map(([k, x]) => `<button type="button" data-g="${k}">${sym(x.pad)}<span>${esc(x.naam)}</span></button>`).join('')}</div>`).join('');
  app.onclick = e => { const b = e.target.closest('[data-g]'); if (b) location.hash = b.dataset.g; };
}
window.UIback = () => { if (stop && stop.terug && stop.terug()) return true; if (!nu) return false; location.hash = ''; return true; };
$('#back').addEventListener('click', e => { if (nu) { e.preventDefault(); location.hash = ''; } });
addEventListener('hashchange', () => toon(location.hash.slice(1)));
addEventListener('pagehide', sluitNu);
toon(location.hash.slice(1));
