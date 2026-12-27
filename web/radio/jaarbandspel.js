// radio: het scherm van Jaarband (de regels staan in jaarband.js). Zoekt zelf een zender met een liedje waarvan het jaar bekend is.
'use strict';
/* global W2Zenderkeuze, W2Jaarband, W2Raad, W2Zenders, W2Potje, zetZender, zorgWifi */
/* exported jaarbandSpel */
/** env: { start() → false als de pagina eerst opnieuw opengaat in de speler (browser), klaar(), meteen } */
function jaarbandSpel(host, env) {
  const { esc, toast, sheet } = UI, J = W2Jaarband, D = W2D, TOT = J.tot(), ZOEK_MS = W2.radio.app() ? 9000 : 12000;
  const K = W2Zenderkeuze, MAX_MS = 5 * 60000;
  let st = D.get('jaarband-spel', null), lied = null, gok = 1990, vast = 0, stoorder = -1, voor = '';
  let wacht = 0, weg = false, zoekt = false, bezig = false, zender = '', rij = null, begonnen = 0, reden = '', laatst = 0;
  let vorm = D.get('jaarband-vorm', 'solo'), doel = D.get('jaarband-doel', 7), namen = D.get('jaarband-namen', ['', '']);
  const bewaard = D.get('jaarband-jaren', {}), fout = D.get('jaarband-fout', []);
  const slaOp = () => D.set('jaarband-spel', st);
  const pct = j => (Math.max(J.VAN, Math.min(TOT, j)) - J.VAN) / (TOT - J.VAN) * 100;
  const teken = (html, zoekend) => { host.innerHTML = `<div class="jb${zoekend ? ' zoekt' : ''}">${html}</div>`; };
  const speler = () => st.spelers[st.beurt], n = x => `${x} ${x === 1 ? 'liedje' : 'liedjes'}`;

  // ---------------------------------------------------------------- onderdelen
  function kop(wie) {
    const p = st.spelers[wie == null ? st.beurt : wie];
    if (st.vorm === 'solo') return `<div class="kopje"><span>${n(J.aantal(p))} op je band</span><span role="img" aria-label="${st.buizen} van de ${J.BUIZEN} buizen">${[0, 1, 2].map(i => `<i class="buis${i < st.buizen ? ' aan' : ''}"></i>`).join('')}</span></div>`;
    return `<div class="kopje"><span>${wie == null ? '👉 ' : ''}<b>${esc(p.naam)}${wie == null ? ' is aan de beurt' : ''}</b> · ${J.aantal(p)} van ${st.doel}</span><span>⚡ ${p.stoor} ${p.stoor === 1 ? 'stoorzender' : 'stoorzenders'}</span></div>`;
  }
  function glas(band, naalden, draai) {
    let s = '';
    for (let j = J.VAN; j <= TOT; j += 2) s += `<i class="str${j % 10 ? '' : ' t'}" style="left:${pct(j)}%">${j % 10 ? '' : `<b>${j % 100 ? "'" + String(j).slice(2) : j}</b>`}</i>`;
    s += band.map(x => `<i class="st${x.start ? ' start' : ''}" style="left:${pct(x.jaar)}%"></i>`).join('');
    return `<div class="glas"><div class="schaal">${draai ? '<i class="vakje"></i>' : ''}${s}${naalden}</div>${draai ? `<input type="range" min="${J.VAN}" max="${TOT}" value="${gok}" aria-label="Jaar op de radioschaal">` : ''}</div>`;
  }
  const lijst = (band, nieuw) => `<ul class="band">${band.map(x => `<li${nieuw === x ? ' class="nw"' : ''}><b>${x.jaar}</b><span>${x.start ? '<span class="muted">Startjaar</span>' : esc(x.titel) + '<small>' + esc(x.artiest) + '</small>'}</span></li>`).join('')}</ul>`;
  const draaiknop = '<div class="knop"><button type="button" data-stap="-1" aria-label="Een jaar terug">−</button><div><span class="jaar"></span><span class="waar"></span></div><button type="button" data-stap="1" aria-label="Een jaar verder">+</button></div>';
  /** De naald verzetten zonder het scherm opnieuw te tekenen. */
  function zetNaald(j) {
    gok = Math.max(J.VAN, Math.min(TOT, Math.round(j)));
    const band = speler().band, v = J.vak(band, gok), q = s => host.querySelector(s), l = v.van == null ? 0 : pct(v.van), r = v.tot == null ? 100 : pct(v.tot);
    q('.naald.zelf').style.left = pct(gok) + '%'; q('.jaar').textContent = gok; q('.waar').textContent = J.vakTekst(band, gok);
    q('.vakje').style.left = l + '%'; q('.vakje').style.width = r - l + '%'; q('input[type=range]').value = gok;
    const b = q('[data-stoorklaar]'); if (b) { const zelfde = J.zelfdeVak(band, gok, vast); b.disabled = zelfde; b.textContent = zelfde ? 'Kies een andere plek' : 'Storen op ' + gok; }
  }

  // ---------------------------------------------------------------- beginscherm
  function begin() {
    const kan = st && st.fase !== 'einde', best = +D.get('jaarband-best', 0) || 0, samen = vorm === 'samen';
    teken(`<div class="kast">${glas([{ jaar: 1968 }, { jaar: 1987 }, { jaar: 2009 }], '<i class="naald" style="left:49%"></i>')}</div>
      <p>De radio speelt een liedje dat nu echt ergens te horen is. Draai de naald naar het jaar waarin het uitkwam, en vul je eigen band met jaren.</p>
      ${kan ? '<button class="btn wide" type="button" data-verderspelen>Verder met je potje</button>' : ''}
      <div class="seg"><button type="button" data-vorm="solo" class="${samen ? '' : 'on'}">Alleen</button><button type="button" data-vorm="samen" class="${samen ? 'on' : ''}">Samen</button></div>
      ${samen ? `<h2>Wie doen er mee?</h2>${namen.map((x, i) => `<div class="naam"><input type="text" maxlength="16" data-naam="${i}" value="${esc(x)}" placeholder="Speler ${i + 1}" aria-label="Naam van speler ${i + 1}">${namen.length > 2 ? `<button type="button" data-min="${i}" aria-label="Speler ${i + 1} weghalen">✕</button>` : ''}</div>`).join('')}
        ${namen.length < J.MAX_SPELERS ? '<button class="btn q" type="button" data-plus>Speler erbij</button>' : ''}
        <h2>Hoeveel liedjes om te winnen?</h2><div class="seg">${J.DOELEN.map(x => `<button type="button" data-doel="${x}" class="${x === doel ? 'on' : ''}">${x}</button>`).join('')}</div>` : `<p class="muted">Je hebt drie radiobuizen. Elke misser kost er een.${best ? ` Je record: ${n(best)}.` : ''}</p>${W2Potje.regel('jaarband')}`}
      ${K.html('jaarband')}
      <button class="btn wide${kan ? ' q' : ''}" type="button" data-start>${kan ? 'Nieuw potje' : 'Radio aan'}</button>
      <button class="btn q wide" type="button" data-uitleg>Uitleg</button>
      <p class="muted small">Alleen op wifi. Jaartallen komen uit een eigen lijst en van MusicBrainz.</p>`);
  }
  const uitleg = () => sheet('Zo speel je Jaarband', `<ul style="margin:0;padding-left:20px;line-height:1.5">
    <li>Je band begint met één jaar. Zet de naald op het jaar waarin je denkt dat het liedje uitkwam.</li>
    <li>Ligt het echte jaar tussen <b>dezelfde twee jaren</b> op je band, dan is het goed en komt het liedje erbij. De vakken worden dus steeds smaller.</li>
    <li><b>Zuiver</b>: hoogstens één jaar ernaast. Alleen krijg je dan een buis terug, samen krijg je een stoorzender.</li>
    <li>Zet je de naald precies op een jaar dat je al hebt, dan is alleen dat jaar goed.</li>
    <li><b>Samen</b>: de telefoon gaat rond. Denk je dat de ander fout zit? Zet dan een stoorzender in en kies een andere plek op zijn band. Heb jij het goed en hij niet, dan is het liedje voor jou.</li>
    <li>Aan het eind van een ronde wint wie genoeg liedjes heeft. Bij gelijke stand speel je door.</li>
    <li><b>Kasteelpunten</b>: elk potje telt mee voor Royal Lounge Castle. Alleen is ${J.WINST} of meer liedjes op je band een winst; samen telt het als gespeeld.</li></ul>`, [{ label: 'Duidelijk', value: null }]);
  function start() {
    namen = namen.map(x => x.trim()); D.set('jaarband-namen', namen);
    st = J.nieuw({ vorm, doel, namen: namen.map((x, i) => x || 'Speler ' + (i + 1)) }); slaOp();
    door();
  }
  /** (Verder) spelen. In een browser gaat de pagina eerst opnieuw open binnen de speler; daarna gaat het vanzelf door. */
  function door() { if (env.start() === false) return; rij = K.maakRij(K.nu('jaarband')); begonnen = 0; reden = ''; if (st.fase === 'uit') { J.verder(st); slaOp(); } if (st.fase === 'einde') einde(); else zoek(); }

  // ---------------------------------------------------------------- een liedje zoeken
  function zoek() {
    if (weg) return;
    clearTimeout(wacht); zoekt = true; bezig = false; lied = null; stoorder = -1; scrollTo(0, 0);
    begonnen = begonnen || Date.now();
    if (Date.now() - begonnen > MAX_MS) { zoekt = false; toast('Er is nu geen liedje te vinden. Kies wat meer zenders, of probeer het zo nog eens.'); begin(); return; }
    const was = zender; zender = rij.volgende(Date.now());
    teken(kop() + `<div class="kast">${glas(speler().band, '<i class="naald zwaai"></i>')}<div class="knop"><span></span><div><span class="jaar">····</span><span class="waar" role="status">${rij.enige ? 'Wachten op een liedje…' : esc(K.naam(zender)) + ' proberen…'}</span></div><span></span></div></div>
      <p class="muted small" style="text-align:center">${rij.enige ? 'Je hebt één zender gekozen, dus we wachten tot daar een nieuw liedje begint.' : reden || 'Reclame, nieuws en liedjes zonder bekend jaar slaan we over.'}${K.rondHeelUur(new Date()) ? '<br>Rond het hele uur is er vaker nieuws en reclame.' : ''}</p>${lijst(speler().band)}`, true);
    reden = '';
    if (rij.enige && was && W2.radio.stand().s === 'speelt') { hoor(W2.radio.stand()); if (zoekt && !bezig) wacht = setTimeout(zoek, 20000); return; }
    const uit = zetZender(zender);
    if (uit === 'wifi') { zoekt = false; zorgWifi(); begin(); return; }
    wacht = setTimeout(() => geenLiedje(), uit === 'ok' ? ZOEK_MS : 800);
  }
  /** Deze zender heeft nu niets voor ons: even laten rusten en de volgende proberen. */
  function geenLiedje(waarom) { reden = `${waarom || 'Geen liedje'} op ${esc(K.naam(zender))}.`; rij.geenLiedje(zender, Date.now()); zoek(); }
  /** De bron vraagt om hoogstens één verzoek per seconde. */
  async function haal(url) {
    const nog = laatst + 1100 - Date.now(); if (nog > 0) await new Promise(r => setTimeout(r, nog));
    laatst = Date.now();
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
    try { const r = await fetch(url, { signal: stop.signal }); if (!r.ok) throw new Error('jaartal ' + r.status); return await r.json(); } finally { clearTimeout(t); }
  }
  async function hoor(s) {
    if (weg || !zoekt || bezig || (s.id && s.id !== zender)) return;
    if (s.s === 'uit' || s.s === 'fout') { if (s.reden === 'wifi') { zoekt = false; clearTimeout(wacht); zorgWifi(); begin(); } else { clearTimeout(wacht); wacht = setTimeout(() => geenLiedje(), 600); } return; }
    if (s.s !== 'speelt') return;
    const l = W2Raad.lees(s.titel, (W2Zenders.ZENDERS[W2Zenders.plek(s.id)] || {}).omgekeerd);
    if (!l) return;
    const k = J.sleutel(l); if (st.gehad.includes(k) || fout.includes(k)) return;
    bezig = true; clearTimeout(wacht);
    const w = host.querySelector('.waar'); if (w) w.textContent = 'Jaar opzoeken…';
    let jaar = 0;
    try { jaar = await J.zoekJaar(l, { haal, bewaard, wacht: () => Promise.resolve() }); D.set('jaarband-jaren', bewaard); } catch (e) { W2.stil(e, 'jaartal opzoeken'); }
    if (weg || !bezig) return;
    bezig = false; st.gehad.push(k);
    if (!jaar) { if (rij.enige) { wacht = setTimeout(zoek, 20000); if (w) w.textContent = 'Jaar onbekend, wachten op het volgende liedje…'; } else geenLiedje('Een liedje zonder bekend jaar'); return; }
    zoekt = false; begonnen = 0; lied = { artiest: l.artiest, titel: l.titel, jaar }; slaOp(); draai();
  }

  // ---------------------------------------------------------------- draaien, storen, onthullen
  function draai() {
    teken(`${kop()}<div class="kast">${glas(speler().band, '<i class="naald zelf"></i>', true)}${draaiknop}</div>
      <button class="btn wide" type="button" data-vast>Vastzetten</button>
      <button class="btn q" type="button" data-over>Praatje of reclame? Ander liedje</button>${lijst(speler().band)}`);
    zetNaald(1990);
  }
  function vastgezet() {
    vast = gok; const wie = J.stoorders(st);
    if (!wie.length) { onthul(null); return; }
    teken(`${kop()}<div class="kast">${glas(speler().band, `<i class="naald" style="left:${pct(vast)}%"></i>`)}<div class="knop"><span></span><div><span class="jaar">${vast}</span><span class="waar">${J.vakTekst(speler().band, vast)}</span></div><span></span></div></div>
      <button class="btn wide" type="button" data-onthul>Laat het jaar zien</button>
      <h2>Denkt iemand dat dit fout is?</h2><div class="btns">${wie.map(i => `<button class="btn q" type="button" data-stoor="${i}">⚡ ${esc(st.spelers[i].naam)} stoort</button>`).join('')}</div>${lijst(speler().band)}`);
  }
  function storen(i) {
    stoorder = i;
    teken(`<div class="kopje"><span>⚡ ${esc(st.spelers[i].naam)} stoort</span><span>op de band van ${esc(speler().naam)}</span></div><div class="kast">${glas(speler().band, `<i class="naald ander" style="left:${pct(vast)}%"></i><i class="naald zelf"></i>`, true)}${draaiknop}</div>
      <button class="btn wide" type="button" data-stoorklaar></button><button class="btn q" type="button" data-terug>Toch niet storen</button>${lijst(speler().band)}`);
    zetNaald(vast);
  }
  function onthul(stoor) {
    voor = JSON.stringify(st);
    const wie = st.beurt, band = speler().band, u = J.onthul(st, lied, vast, stoor), p = st.spelers[wie], bij = u.naar >= 0 ? st.spelers[u.naar] : null, solo = st.vorm === 'solo'; slaOp();
    const s = stoor && st.spelers[stoor.wie].naam, extra = u.zuiver ? (solo ? ' Zuiver: de buizen gloeien weer op.' : ` Zuiver: ${p.naam} krijgt een stoorzender.`) : '';
    const tekst = (u.goed ? (solo ? 'Goed, op je band!' : `Goed! Voor de band van ${p.naam}.`) + (s ? ` ${s} stoorde voor niets.` : '') : bij ? `Gestoord! ${s} pakt het liedje af.` : u.zuiver ? 'Net in het verkeerde vak.' : solo ? 'Mis. Er springt een buis.' : 'Mis. Het liedje is weg.' + (s ? ` Ook ${s} zat ernaast.` : '')) + extra;
    if (navigator.vibrate) navigator.vibrate(u.goed ? 30 : [60, 40, 60]);
    const toonBand = bij || p, nieuw = bij && bij.band.find(x => x.jaar === lied.jaar && x.titel === lied.titel);
    teken(`${kop(wie)}<div class="uitslag"><span class="echt">${lied.jaar}</span><p class="l">${esc(lied.titel)}</p><p class="muted">${esc(lied.artiest)}</p></div>
      <div class="melding${u.goed ? ' ok' : ''}" role="status">${esc(tekst)}</div>
      <div class="kast">${glas(band, `<i class="naald" style="left:${pct(vast)}%"></i>${stoor ? `<i class="naald ander" style="left:${pct(stoor.gok)}%"></i>` : ''}<i class="naald echt" style="left:${pct(lied.jaar)}%"></i>`)}</div>
      <p class="muted small" style="text-align:center">Rood: gekozen (${vast})${stoor ? ` · blauw: gestoord (${stoor.gok})` : ''} · groen: het echte jaar</p>
      <button class="btn wide" type="button" data-door>${solo && st.buizen <= 0 ? 'Naar de uitslag' : 'Volgend liedje'}</button>
      <button class="btn q" type="button" data-kloptniet>Klopt dit jaar niet?</button>
      ${solo ? '' : `<h2>De band van ${esc(toonBand.naam)}</h2>`}${lijst(toonBand.band, nieuw)}`);
    scrollTo(0, 0);
  }
  /** Verkeerd jaartal: de beurt telt niet en dit liedje komt niet meer terug. */
  async function kloptNiet() {
    if (!await UI.confirm('Deze beurt overdoen met een ander liedje? Dit liedje komt dan niet meer terug.')) return;
    fout.push(J.sleutel(lied)); D.set('jaarband-fout', fout.slice(-300));
    st = JSON.parse(voor); st.fase = 'zoek'; slaOp(); zoek();
  }
  function einde() {
    slaOp();
    if (st.vorm === 'solo') {
      const p = st.spelers[0], a = J.aantal(p), best = +D.get('jaarband-best', 0) || 0;
      if (a > best) D.set('jaarband-best', a);
      W2Potje.klaar('jaarband', a >= J.WINST ? 'w' : 'v', { id: st.id });
      teken(`<div class="uitslag"><span class="echt">${a}</span><p class="l">${esc(J.oordeel(a))}</p><p class="muted">${a === 1 ? 'liedje' : 'liedjes'} op je band · ${a > best ? 'nieuw record!' : 'je record is ' + best}</p></div>
        <button class="btn wide" type="button" data-start>Nog een keer</button><button class="btn q" type="button" data-klaar>Klaar</button><h2>Jouw band</h2>${lijst(p.band)}`);
    } else {
      // samen op één telefoon: telt als gespeeld potje (de telefoon weet niet wie van de spelers jij bent)
      W2Potje.klaar('jaarband', 'g', { id: st.id });
      const w = st.spelers[st.winnaar];
      teken(`<div class="uitslag"><p class="muted">Na ${st.ronde} ${st.ronde === 1 ? 'ronde' : 'rondes'} wint</p><p class="l" style="font-size:44px;overflow-wrap:anywhere">${esc(w.naam)}</p></div>
        <div>${st.spelers.slice().sort((a, b) => J.aantal(b) - J.aantal(a)).map(p => `<div class="stand"><span>${esc(p.naam)}</span><b>${n(J.aantal(p))}</b></div>`).join('')}</div>
        <button class="btn wide" type="button" data-start>Nog een keer</button><button class="btn q" type="button" data-klaar>Klaar</button><h2>De band van ${esc(w.naam)}</h2>${lijst(w.band)}`);
    }
    scrollTo(0, 0);
  }

  host.oninput = e => { const t = e.target; if (t.type === 'range') zetNaald(+t.value); else if (t.dataset.naam != null) { namen[+t.dataset.naam] = t.value; D.set('jaarband-namen', namen); } };
  host.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (K.klik(b)) return;
    const d = b.dataset, is = k => k in d;
    if (is('stap')) zetNaald(gok + +d.stap);
    else if (is('vast')) vastgezet(); else if (is('onthul')) onthul(null); else if (is('stoor')) storen(+d.stoor);
    else if (is('stoorklaar')) onthul({ wie: stoorder, gok }); else if (is('terug')) { gok = vast; vastgezet(); }
    else if (is('over')) { begonnen = 0; geenLiedje('Reclame of een praatje'); } else if (is('kloptniet')) kloptNiet();
    else if (is('door')) { J.verder(st); slaOp(); if (st.fase === 'einde') einde(); else zoek(); }
    else if (is('verderspelen')) door(); else if (is('start')) start(); else if (is('uitleg')) uitleg(); else if (is('klaar')) env.klaar();
    else if (is('vorm')) { vorm = d.vorm; D.set('jaarband-vorm', vorm); begin(); } else if (is('doel')) { doel = +d.doel; D.set('jaarband-doel', doel); begin(); }
    else if (is('plus')) { namen.push(''); begin(); } else if (is('min')) { namen.splice(+d.min, 1); D.set('jaarband-namen', namen); begin(); }
  };
  document.body.classList.add('jbp');
  if (env.meteen && st && st.fase !== 'einde') door(); else begin();
  return { hoor, sluit() { weg = true; clearTimeout(wacht); host.onclick = null; host.oninput = null; document.body.classList.remove('jbp'); } };
}
