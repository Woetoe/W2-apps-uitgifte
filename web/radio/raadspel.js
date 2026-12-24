// radio: het scherm van Raad de hit (de regels staan in raad.js). Zet zelf steeds een andere zender op en wacht tot die
// doorgeeft welk liedje er speelt; is het geen liedje (reclame, nieuws), dan gaat hij stil door naar de volgende.
'use strict';
/* global W2Zenderkeuze, W2Raad, W2Zenders, W2Potje, zetZender, zorgWifi, thuis */
/* exported raadSpel */
function raadSpel(host, klaar) {
  const { esc, toast } = UI, R = W2Raad, ZOEK_MS = W2.radio.app() ? 9000 : 12000;
  const st = { ronde: 0, punten: 0, goed: 0, gehad: [], id: 'rh' + Date.now().toString(36) };
  let lied = null, v = null, stap = '', t0 = 0, klok = 0, wacht = 0, weg = false, zoekt = false;
  const K = W2Zenderkeuze, rij = K.maakRij(K.nu('raadhit')); let zender = '', begonnen = 0;
  function kop() { return `<div class="kop"><span>Liedje ${Math.min(st.ronde + 1, R.AANTAL)} van ${R.AANTAL}</span><span>${st.punten} punten</span></div>`; }
  const MAX_MS = 5 * 60000;
  const volgende = () => { rij.geenLiedje(zender, Date.now()); zoek(); };   // hier is nu geen liedje
  function zoek() {
    if (weg) return;
    zoekt = true; lied = null; stap = ''; clearInterval(klok); clearTimeout(wacht);
    begonnen = begonnen || Date.now();
    if (Date.now() - begonnen > MAX_MS) { stop('Er is nu geen liedje te vinden. Kies wat meer zenders, of probeer het zo nog eens.'); return; }
    const was = zender; zender = rij.volgende(Date.now());
    host.innerHTML = kop() + '<div class="draai stil"></div><p class="v">' + (rij.enige ? 'Wachten op een liedje…' : 'Even een zender zoeken…') + '</p><p class="muted small" style="text-align:center;margin:0">' + (rij.enige ? 'Je hebt één zender gekozen, dus we wachten tot daar een nieuw liedje begint.' : (was && was !== zender && !st.net ? 'Op ' + esc(K.naam(was)) + ' is nu geen liedje. ' : '') + 'We proberen ' + esc(K.naam(zender)) + '.') + (K.rondHeelUur(new Date()) ? '<br>Rond het hele uur is er vaker nieuws en reclame.' : '') + '</p>';
    st.net = false;
    if (rij.enige && was && W2.radio.stand().s === 'speelt') { hoor(W2.radio.stand()); if (zoekt) wacht = setTimeout(zoek, 20000); return; }
    const uit = zetZender(zender);
    if (uit !== 'ok') { weg = true; if (uit === 'wifi') zorgWifi(); klaar(); return; }
    wacht = setTimeout(volgende, ZOEK_MS);
  }
  function hoor(s) {
    if (weg || !zoekt) return;
    if (s.s === 'uit' || s.s === 'fout') { if (s.reden === 'wifi') { weg = true; zorgWifi(); klaar(); } else { clearTimeout(wacht); wacht = setTimeout(volgende, 600); } return; }
    if (s.s !== 'speelt') return;
    const l = R.lees(s.titel, (W2Zenders.ZENDERS[W2Zenders.plek(s.id)] || {}).omgekeerd);
    if (!l || st.gehad.includes(R.plat(l.titel))) return;
    zoekt = false; begonnen = 0; st.net = true; clearTimeout(wacht); lied = l; st.gehad.push(R.plat(l.titel)); v = R.vraag(l);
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
    else if ('over' in b.dataset) { stap = ''; st.net = false; volgende(); } else if ('door' in b.dataset) { if (st.ronde >= R.AANTAL) einde(); else zoek(); } else if ('weer' in b.dataset) { sluit(); thuis('raad'); } else if ('klaar' in b.dataset) stop();
  };
  function sluit() { weg = true; clearInterval(klok); clearTimeout(wacht); host.onclick = null; }
  zoek();
  return { hoor, sluit };
}
