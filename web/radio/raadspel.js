// radio: het scherm van Raad de hit (de regels staan in raad.js). Zet zelf steeds een andere zender op en wacht tot die
// doorgeeft welk liedje er speelt; is het geen liedje (reclame, nieuws), dan gaat hij stil door naar de volgende.
'use strict';
/* global W2Raad, W2Zenders, W2Potje, zetZender, zorgWifi, thuis */
/* exported raadSpel */
function raadSpel(host, klaar) {
  const { esc, toast } = UI, R = W2Raad, ZOEK_MS = 9000;
  const st = { ronde: 0, punten: 0, goed: 0, gehad: [], zenders: [], id: 'rh' + Date.now().toString(36) };
  let lied = null, v = null, stap = '', t0 = 0, klok = 0, wacht = 0, weg = false, zoekt = false;
  const kandidaten = W2Zenders.ZENDERS.filter(z => z.raad);
  function volgendeZender() {
    if (!st.zenders.length) st.zenders = kandidaten.map(z => z.id).sort(() => Math.random() - .5);
    return st.zenders.shift();
  }
  function kop() { return `<div class="kop"><span>Liedje ${Math.min(st.ronde + 1, R.AANTAL)} van ${R.AANTAL}</span><span>${st.punten} punten</span></div>`; }
  let pogingen = 0;
  function zoek() {
    if (weg) return;
    zoekt = true; lied = null; stap = ''; clearInterval(klok); clearTimeout(wacht);
    if (pogingen++ > 14) { stop('Er speelt nu op te veel zenders reclame of nieuws. Probeer het zo nog eens.'); return; }
    host.innerHTML = kop() + '<div class="draai stil"></div><p class="v">Even een zender zoeken…</p><p class="muted small" style="text-align:center;margin:0">Reclame en nieuws slaan we over.</p>';
    const uit = zetZender(volgendeZender());
    if (uit !== 'ok') { weg = true; if (uit === 'wifi') zorgWifi(); klaar(); return; }
    wacht = setTimeout(zoek, ZOEK_MS);
  }
  function hoor(s) {
    if (weg || !zoekt) return;
    if (s.s === 'uit' || s.s === 'fout') { if (s.reden === 'wifi') { weg = true; zorgWifi(); klaar(); } else { clearTimeout(wacht); wacht = setTimeout(zoek, 600); } return; }
    if (s.s !== 'speelt') return;
    const l = R.lees(s.titel, (W2Zenders.ZENDERS[W2Zenders.plek(s.id)] || {}).omgekeerd);
    if (!l || st.gehad.includes(R.plat(l.titel))) return;
    zoekt = false; pogingen = 0; clearTimeout(wacht); lied = l; st.gehad.push(R.plat(l.titel)); v = R.vraag(l);
    vraag('artiest');
  }
  function vraag(welke) {
    stap = welke; t0 = Date.now();
    host.innerHTML = `${kop()}<div class="tijd"><i></i></div><div class="draai"></div><p class="v">${welke === 'artiest' ? 'Wie hoor je?' : 'En hoe heet het liedje?'}</p>
      <div class="keuze">${v[welke].map((x, i) => `<button type="button" data-k="${i}">${esc(x)}</button>`).join('')}</div>${welke === 'artiest' ? '<button class="btn q" type="button" data-over>Praatje of reclame? Ander liedje</button>' : ''}`;
    const balk = host.querySelector('.tijd i');
    clearInterval(klok);
    klok = setInterval(() => { const d = (Date.now() - t0) / 1000; balk.style.width = Math.max(0, 100 - d / R.SECONDEN * 100) + '%'; if (d >= R.SECONDEN) antwoord(-1); }, 100);
  }
  function antwoord(i) {
    if (!stap) return;
    clearInterval(klok);
    const juist = lied[stap], ok = i >= 0 && v[stap][i] === juist, p = ok ? R.punten((Date.now() - t0) / 1000) : 0, was = stap;
    stap = ''; st.punten += p; if (ok) st.goed++;
    host.querySelectorAll('[data-k]').forEach(b => { b.disabled = true; const x = v[was][+b.dataset.k]; if (x === juist) b.classList.add('goed'); else if (+b.dataset.k === i) b.classList.add('fout'); });
    host.querySelector('.kop span:last-child').textContent = st.punten + ' punten' + (p ? ' (+' + p + ')' : '');
    if (navigator.vibrate) navigator.vibrate(ok ? 30 : [60, 40, 60]);
    wacht = setTimeout(() => {
      if (weg) return;
      if (was === 'artiest') { vraag('titel'); return; }
      st.ronde++;
      const laatste = st.ronde >= R.AANTAL;
      host.innerHTML = `<div class="draai"></div><p class="v">${esc(lied.titel)}</p><p class="muted" style="text-align:center;margin:0">${esc(lied.artiest)}</p><button class="btn wide" type="button" data-door>${laatste ? 'Naar de uitslag' : 'Volgend liedje'}</button>`;
    }, was === 'artiest' ? 1100 : 1300);
  }
  function einde() {
    const D = W2D, best = +D.get('raad-best', 0) || 0, rec = st.punten > best;
    if (rec) D.set('raad-best', st.punten);
    W2Potje.klaar('raadhit', st.punten >= R.WINST ? 'w' : 'v', { id: st.id });
    host.innerHTML = `<div class="card uit"><div class="groot">${st.punten}</div><p style="margin:6px 0">${esc(R.oordeel(st.punten))}<br><span class="muted">${st.goed} van de ${R.AANTAL * 2} goed · ${rec ? 'nieuw record!' : 'je record is ' + best}</span></p></div>
      <div class="btns"><button class="btn" type="button" data-weer>Nog een keer</button><button class="btn q" type="button" data-klaar>Klaar</button></div>`;
  }
  function stop(tekst) { weg = true; clearInterval(klok); clearTimeout(wacht); if (tekst) toast(tekst); klaar(); }
  host.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k != null) antwoord(+b.dataset.k);
    else if ('over' in b.dataset) { stap = ''; pogingen = 0; zoek(); } else if ('door' in b.dataset) { if (st.ronde >= R.AANTAL) einde(); else zoek(); } else if ('weer' in b.dataset) { sluit(); thuis('raad'); } else if ('klaar' in b.dataset) stop();
  };
  function sluit() { weg = true; clearInterval(klok); clearTimeout(wacht); host.onclick = null; }
  zoek();
  return { hoor, sluit };
}
