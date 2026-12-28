/* W2 op tv: op je telefoon de tv laten inloggen met de code die op de tv staat, en weer uitloggen (www/account.js). */
(function () {
  'use strict';
  const app = document.getElementById('app'), A = window.W2Account.maak(), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DOWNLOAD = 'https://github.com/Woetoe/W2-apps-uitgifte/releases/latest/download/W2-TV.apk';
  let fout = '', klaar = false, bezig = false;
  const naam = () => { try { const s = JSON.parse(localStorage.getItem('w2-speler') || 'null'); return (s && s.naam) || localStorage.getItem('w2-name') || ''; } catch (e) { return ''; } };
  const tijd = t => new Date(t).toLocaleString('nl-NL', { weekday: 'short', hour: '2-digit', minute: '2-digit' });

  function teken() {
    const c = A.cfg(), mee = window.W2Account.schoon((/[?&]tv=([A-Za-z0-9]+)/.exec(location.search) || [])[1]);
    app.innerHTML = `${klaar ? '<div class="card"><h2>Je tv is ingelogd</h2><p>Je gegevens verschijnen over een paar tellen op de tv.</p></div>' : ''}
      <div class="card"><h2>${c ? 'Nog een tv inloggen' : 'Inloggen op je tv'}</h2>
        <ol><li>Open W2 TV op je tv en kies <b>Inloggen</b>.</li><li>Typ hier de code die op de tv staat.</li></ol>
        <input class="code" id="code" value="${esc(mee)}" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Code van de tv">
        ${fout ? `<p role="alert" style="color:#ff9d8a">${esc(fout)}</p>` : ''}
        <button class="btn" id="ok" type="button" ${bezig ? 'disabled' : ''}>${bezig ? 'Bezig…' : 'Tv inloggen'}</button>
        <p class="muted">Log alleen in op een tv die van jou is. Iedereen die de tv gebruikt, kan daar je lijsten, recepten en persoonlijke onderdelen zien.</p></div>
      ${c ? `<div class="card"><h2>Ingelogd op tv</h2><p>${c.laatst ? 'Laatst bijgewerkt: ' + tijd(c.laatst) : 'Nog niet bijgewerkt'}</p><button class="btn q" id="nu" type="button">Nu bijwerken</button><button class="btn q" id="uit" type="button">Overal uitloggen</button></div>` : ''}
      <div class="card" id="iptv"></div>
      <div class="card"><h2>Wat staat er op de tv?</h2><p>Je spellen met je voortgang, Samen en je persoonlijke onderdelen, versleuteld verstuurd. Verander je hetzelfde op je telefoon en op de tv, dan telt je telefoon.</p>
        <p>Je Kluis, reisdocumenten en foto's blijven op je telefoon.</p></div>
      <div class="card"><h2>Nog geen W2 TV?</h2><p>W2 TV werkt op een tv of Chromecast met Google TV.</p><a class="btn q" href="${DOWNLOAD}">W2 TV downloaden</a></div>`;
    tekenIptv();
    document.getElementById('ok').onclick = inloggen;
    const nu = document.getElementById('nu'), uit = document.getElementById('uit');
    if (nu) nu.onclick = () => { nu.disabled = true; A.sync().then(teken, misging); };
    if (uit) uit.onclick = async () => { if (await window.UI.confirm('Overal uitloggen? Je gegevens gaan van de tv af. Op je telefoon verandert er niets.', 'Uitloggen', true)) { uit.disabled = true; A.allesUit().then(() => { klaar = false; teken(); }, misging); } };
  }
  function misging(e) { fout = /Database|fetch|network/i.test(e.message) ? 'Dat lukte niet. Controleer je internet en probeer het opnieuw.' : e.message; bezig = false; teken(); }
  async function inloggen() {
    const v = document.getElementById('code').value; fout = ''; bezig = true; document.getElementById('ok').disabled = true;
    try { await A.keurGoed(v, naam()); klaar = true; bezig = false; history.replaceState(null, '', location.pathname); teken(); } catch (e) { misging(e); }
  }
  // ---- Tv kijken: de IPTV-link gaat met het account versleuteld mee naar de tv
  const I = window.W2Iptv; let los = false, ifout = '';
  const iptv = () => { try { return JSON.parse(localStorage.getItem(I.SLEUTEL)); } catch (e) { return null; } };
  function tekenIptv() {
    const c = iptv(); let host = ''; try { host = new URL(c.url).hostname; } catch (e) { host = ''; }
    document.getElementById('iptv').innerHTML = `<h2>Tv kijken</h2>${host ? `<p>✓ Je link staat erin (${esc(host)}).${A.cfg() ? ' Kies op de tv <b>Kijken</b>.' : ' Log hierboven je tv in, dan gaat hij mee.'}</p>` : '<p>Heb je een IPTV-abonnement? Zet je link erin en kijk je zenders in W2 TV.</p>'}
      ${los ? '<input class="in" id="i-server" type="url" placeholder="Server, bijv. http://voorbeeld.tv:8080" autocomplete="off" aria-label="Server"><input class="in" id="i-naam" placeholder="Gebruikersnaam" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Gebruikersnaam"><input class="in" id="i-ww" type="password" placeholder="Wachtwoord" autocomplete="off" aria-label="Wachtwoord">' : `<input class="in" id="i-link" type="url" placeholder="${host ? 'Nieuwe link plakken' : 'Plak je link (http…)'}" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="IPTV-link">`}
      ${ifout ? `<p role="alert" style="color:#ff9d8a">${esc(ifout)}</p>` : ''}
      <button class="btn" id="i-ok" type="button">Opslaan</button><button class="btn q" id="i-los" type="button">${los ? 'Ik heb een link' : 'Ik heb een server en wachtwoord'}</button>${host ? '<button class="btn q" id="i-weg" type="button">Link verwijderen</button>' : ''}
      <p class="muted">Je link gaat versleuteld naar je tv. Deel hem met niemand: meestal staat je wachtwoord erin.</p>`;
    const v = id => document.getElementById(id).value, klaarmaken = () => { tekenIptv(); if (A.cfg()) A.sync().catch(e => window.W2.stil(e, 'account')); };
    document.getElementById('i-los').onclick = () => { los = !los; ifout = ''; tekenIptv(); };
    document.getElementById('i-ok').onclick = () => {
      const u = los ? I.vanLos(v('i-server'), v('i-naam'), v('i-ww')) : I.link(v('i-link'));
      if (!u) { ifout = los ? 'Vul de server, je gebruikersnaam en je wachtwoord in.' : 'Dat is geen link. Hij begint met http:// of https://'; tekenIptv(); return; }
      localStorage.setItem(I.SLEUTEL, JSON.stringify({ url: u })); ifout = ''; los = false; klaarmaken(); window.UI.toast('Opgeslagen');
    };
    const weg = document.getElementById('i-weg');
    if (weg) weg.onclick = async () => { if (await window.UI.confirm('Je IPTV-link verwijderen, ook van je tv?', 'Verwijderen', true)) { localStorage.removeItem(I.SLEUTEL); klaarmaken(); } };
  }
  teken();
})();
